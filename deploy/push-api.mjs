// Publish the current git HEAD tree to GitHub through the REST API.
// Use when github.com:443 is unreachable but api.github.com works.
// It uploads every tracked file, rebuilds the tree, creates a commit whose
// parent is the remote head, and moves refs/heads/main.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import https from "node:https";

const TOKEN = process.env.GH_TOKEN;
const REPO = process.argv[2];
const MESSAGE = process.argv[3] || "update site";
const BRANCH = "main";
if (!TOKEN || !REPO) { console.error("usage: push-api.mjs <owner/repo> <message>"); process.exit(2); }

function api(method, path, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = https.request({
      host: "api.github.com",
      path,
      method,
      headers: {
        "User-Agent": "dsh-deploy",
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${TOKEN}`,
        ...(payload ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) } : {}),
      },
    }, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        let json = null;
        try { json = data ? JSON.parse(data) : null; } catch { json = data; }
        if (res.statusCode >= 400) reject(new Error(`${method} ${path} -> ${res.statusCode} ${data}`));
        else resolve(json);
      });
    });
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

// The sandbox blocks spawning git from here, so the caller may pre-compute the
// tracked-file list and identity (see push-api.ps1 / ops_bash).
const filesFile = process.env.FILES_FILE;
const files = filesFile
  ? fs.readFileSync(filesFile, "utf8").split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
  : git("ls-files").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
console.log(`tracked files: ${files.length}`);

const blobs = [];
for (const path of files) {
  const buf = fs.readFileSync(path);
  const blob = await api("POST", `/repos/${REPO}/git/blobs`, {
    content: buf.toString("base64"),
    encoding: "base64",
  });
  blobs.push({ path, mode: fs.statSync(path).mode & 0o111 ? "100755" : "100644", type: "blob", sha: blob.sha });
}

const remoteHead = await api("GET", `/repos/${REPO}/git/ref/heads/${BRANCH}`);
const parent = remoteHead.object.sha;

// 防覆盖：远端如果比上次同步时更新（比如手机上改过「现在」），必须停下，
// 否则用本地旧树整树覆盖会把别人的提交冲掉。
const BASE_FILE = ".git/api-base";
let base = "";
try { base = fs.readFileSync(BASE_FILE, "utf8").trim(); } catch {}
if (base && base !== parent) {
  console.error(`远端已有新提交（${base.slice(0, 7)} → ${parent.slice(0, 7)}），可能来自手机端；已停止，避免覆盖。`);
  console.error("等 github.com 可访问时先 git fetch && git rebase origin/main，再重推。");
  process.exit(4);
}
if (!base && process.env.LOCAL_TREE && process.env.LOCAL_TREE !== (await api("GET", `/repos/${REPO}/git/commits/${parent}`)).tree.sha) {
  console.error("本地没有同步基线且本地树与远端不同，已停止，避免覆盖远端改动。");
  process.exit(4);
}
const tree = await api("POST", `/repos/${REPO}/git/trees`, { tree: blobs });
console.log(`tree ${tree.sha} (local ${process.env.LOCAL_TREE || "?"})`);

const name = process.env.GH_NAME || git("config", "user.name");
const email = process.env.GH_EMAIL || git("config", "user.email");
const date = new Date().toISOString().replace("Z", "+08:00"); // local offset

const commit = await api("POST", `/repos/${REPO}/git/commits`, {
  message: MESSAGE,
  tree: tree.sha,
  parents: [parent],
  author: { name, email, date },
  committer: { name, email, date },
});
console.log(`commit ${commit.sha}`);

await api("PATCH", `/repos/${REPO}/git/refs/heads/${BRANCH}`, { sha: commit.sha, force: false });
console.log(`ref ${BRANCH} -> ${commit.sha} (was ${parent})`);
fs.writeFileSync(BASE_FILE, commit.sha);
console.log(`base ${BASE_FILE} -> ${commit.sha.slice(0, 7)}`);
