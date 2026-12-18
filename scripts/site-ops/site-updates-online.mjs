import { mkdir, readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";

const REPO = "Sherling1024/Sherling1024.github.io";
const FILE = "src/data/site-updates.json";
const RAW_URL = `https://raw.githubusercontent.com/${REPO}/main/${FILE}`;
const API_URL = `https://api.github.com/repos/${REPO}/contents/${FILE}`;
const STATE_DIR = path.resolve(".site-ops");
const STATE_FILE = path.join(STATE_DIR, "state.json");
const cmd = process.argv[2] || "status";
const rest = process.argv.slice(3);

async function getState() {
  try {
    return JSON.parse(await readFile(STATE_FILE, "utf8"));
  } catch {
    return { items: {} };
  }
}

async function saveState(state) {
  await mkdir(STATE_DIR, { recursive: true });
  await writeFile(STATE_FILE, JSON.stringify(state, null, 2) + "\n", "utf8");
}

async function getRemote() {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${RAW_URL}?t=${Date.now()}`, {
        headers: { "Cache-Control": "no-cache" },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data.items)) throw new Error("缺少 items 数组");
      return data;
    } catch (err) {
      lastError = err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw new Error(`读取线上 site-updates.json 失败: ${lastError?.message || lastError}`);
}

function githubToken() {
  let token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
  if (token) return token;
  try {
    const out = execFileSync("git", ["credential", "fill"], {
      input: "protocol=https\nhost=github.com\n\n",
      encoding: "utf8",
      timeout: 10000,
      stdio: ["pipe", "pipe", "ignore"],
    });
    token = out.split(/\r?\n/).find((l) => l.startsWith("password="))?.slice("password=".length) || "";
  } catch {
    token = "";
  }
  return token;
}

function pendingItems(data) {
  return data.items
    .filter((i) => !i.archivedAt)
    .sort((a, b) => String(b.ts || b.date || "").localeCompare(String(a.ts || a.date || "")));
}

function ghHeaders(token) {
  return {
    "Authorization": `Bearer ${token}`,
    "Accept": "application/vnd.github+json",
    "Content-Type": "application/json",
    "User-Agent": "sherling-site-ops",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

async function getRemoteFile(token) {
  const res = await fetch(`${API_URL}?ref=main`, { headers: ghHeaders(token), signal: AbortSignal.timeout(20000) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`读取 GitHub Contents API 失败: HTTP ${res.status} ${json.message || ""}`);
  const text = Buffer.from(String(json.content || "").replace(/\s/g, ""), "base64").toString("utf8");
  return { sha: json.sha, data: JSON.parse(text) };
}

async function putRemoteFile(token, data, message, sha) {
  const content = Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8").toString("base64");
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(API_URL, {
        method: "PUT",
        headers: ghHeaders(token),
        body: JSON.stringify({ message, content, sha, branch: "main" }),
        signal: AbortSignal.timeout(30000),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) return json;
      if (res.status === 409 && attempt < 3) {
        const fresh = await getRemoteFile(token);
        data = fresh.data;
        sha = fresh.sha;
        continue;
      }
      throw new Error(`写入 GitHub Contents API 失败: HTTP ${res.status} ${json.message || ""}`);
    } catch (err) {
      if (attempt >= 3) throw err;
    }
  }
}

async function main() {
  const state = await getState();
  state.items ||= {};

  if (cmd === "claim") {
    const data = await getRemote();
    const item = pendingItems(data).find((i) => !state.items[i.id] || state.items[i.id].status === "new");
    if (!item) {
      console.log(JSON.stringify({ none: true, pending: pendingItems(data).length }));
      return;
    }
    state.items[item.id] = { status: "in_progress", claimedAt: new Date().toISOString(), title: String(item.text || "").split("\n")[0].slice(0, 120) };
    await saveState(state);
    console.log(JSON.stringify({ none: false, item, state: state.items[item.id] }));
    return;
  }

  if (cmd === "await") {
    const id = rest[0];
    const note = rest.slice(1).join(" ");
    if (!id) throw new Error("用法: site-updates-online.mjs await <id> [note]");
    state.items[id] = { ...(state.items[id] || {}), status: "awaiting_review", notedAt: new Date().toISOString(), note };
    await saveState(state);
    console.log(JSON.stringify({ ok: true, id, status: "awaiting_review" }));
    return;
  }

  if (cmd === "reset") {
    const id = rest[0];
    if (!id) throw new Error("用法: site-updates-online.mjs reset <id>");
    delete state.items[id];
    await saveState(state);
    console.log(JSON.stringify({ ok: true, id, status: "new" }));
    return;
  }

  if (cmd === "list") {
    const data = await getRemote();
    console.log(JSON.stringify({
      pending: pendingItems(data).map((i) => ({ id: i.id, date: i.date, text: i.text, state: state.items[i.id]?.status || "new" })),
      state: state.items,
    }, null, 2));
    return;
  }

  if (cmd === "archive") {
    const id = rest[0];
    if (!id) throw new Error("用法: site-updates-online.mjs archive <id>");
    const token = githubToken();
    if (!token) throw new Error("拿不到 GitHub token：请确认 git 凭据或设置 GH_TOKEN。");
    let { sha, data } = await getRemoteFile(token);
    let item = data.items.find((i) => i.id === id);
    if (!item) throw new Error("线上找不到条目: " + id);
    if (item.archivedAt) {
      state.items[id] = { ...(state.items[id] || {}), status: "done", archivedAt: item.archivedAt };
      await saveState(state);
      console.log(JSON.stringify({ ok: true, id, archivedAt: item.archivedAt, already: true }));
      return;
    }
    item.archivedAt = new Date().toISOString();
    let result;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        result = await putRemoteFile(token, data, `site-updates: 存档 ${id}`, sha);
        break;
      } catch (err) {
        if (attempt >= 3) throw err;
        const fresh = await getRemoteFile(token);
        sha = fresh.sha;
        data = fresh.data;
        item = data.items.find((i) => i.id === id);
        if (!item) throw new Error("线上找不到条目: " + id);
        if (item.archivedAt) {
          result = { content: null, already: true };
          break;
        }
        item.archivedAt = new Date().toISOString();
      }
    }
    state.items[id] = { ...(state.items[id] || {}), status: "done", archivedAt: item.archivedAt };
    await saveState(state);
    console.log(JSON.stringify({ ok: true, id, archivedAt: item.archivedAt, commit: result?.commit?.sha || null }));
    return;
  }

  if (cmd === "status") {
    console.log(JSON.stringify({ state: state.items, stateFile: STATE_FILE }, null, 2));
    return;
  }

  throw new Error("未知命令: " + cmd + "（可用: claim | await <id> [note] | reset <id> | list | archive <id> | status）");
}

main().catch((err) => {
  console.error(err.message || String(err));
  process.exit(1);
});
