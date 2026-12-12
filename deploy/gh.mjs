// Minimal GitHub API helper for deploys. Auth via env GH_TOKEN (never printed).
import https from "node:https";

const TOKEN = process.env.GH_TOKEN;
if (!TOKEN) { console.error("missing GH_TOKEN"); process.exit(1); }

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
        resolve({ status: res.statusCode, json });
      });
    });
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

const [cmd, ...args] = process.argv.slice(2);
const out = (o) => console.log(JSON.stringify(o, null, 2));

switch (cmd) {
  case "api": {
    const [method, path, bodyRaw] = args;
    const r = await api((method || "GET").toUpperCase(), path, bodyRaw ? JSON.parse(bodyRaw) : undefined);
    out(r);
    break;
  }
  case "whoami": {
    const r = await api("GET", "/user");
    out({ status: r.status, login: r.json?.login, plan: r.json?.plan?.name });
    break;
  }
  case "repos": {
    const r = await api("GET", "/user/repos?per_page=100&affiliation=owner");
    out(r.json.map((x) => ({ name: x.name, private: x.private, pages: x.has_pages, default: x.default_branch })));
    break;
  }
  case "repo": {
    const r = await api("GET", `/repos/${args[0]}`);
    out({ status: r.status, full: r.json?.full_name, private: r.json?.private, pages: r.json?.has_pages, default: r.json?.default_branch });
    break;
  }
  case "create": {
    // create <name> [private]
    const r = await api("POST", "/user/repos", { name: args[0], private: args[1] === "private", auto_init: false });
    out({ status: r.status, full: r.json?.full_name, message: r.json?.message });
    break;
  }
  case "pages": {
    // pages <owner/repo>  -> current pages config / or enable
    const r = await api("GET", `/repos/${args[0]}/pages`);
    out({ status: r.status, json: r.json });
    break;
  }
  case "commit": {
    const r = await api("GET", `/repos/${args[0]}/commits/main`);
    out({ status: r.status, sha: r.json?.sha?.slice(0, 7), date: r.json?.commit?.committer?.date });
    break;
  }
  case "tag": {
    // tag <owner/repo> <tag-name> <sha>  -> 建 tag ref（指向指定 commit）
    const r = await api("POST", `/repos/${args[0]}/git/refs`, { ref: `refs/tags/${args[1]}`, sha: args[2] });
    out({ status: r.status, ref: r.json?.ref, sha: r.json?.object?.sha?.slice(0, 7), message: r.json?.message });
    break;
  }
  case "untag": {
    // untag <owner/repo> <tag-name>  -> 删 tag ref（重新打 tag 前用）
    const r = await api("DELETE", `/repos/${args[0]}/git/refs/tags/${args[1]}`);
    out({ status: r.status, message: r.json?.message });
    break;
  }
  case "runs": {
    const r = await api("GET", `/repos/${args[0]}/actions/runs?per_page=5`);
    out((r.json?.workflow_runs || []).map((x) => ({ name: x.name, status: x.status, conclusion: x.conclusion, created: x.created_at })));
    break;
  }
  case "pages-workflow": {
    const r = await api("POST", `/repos/${args[0]}/pages`, { build_type: "workflow" });
    out({ status: r.status, html_url: r.json?.html_url, build_type: r.json?.build_type, message: r.json?.message });
    break;
  }
  case "pages-set": {
    // pages-set <owner/repo> workflow|legacy
    const r = await api("PUT", `/repos/${args[0]}/pages`, { build_type: args[1] });
    out({ status: r.status, build_type: r.json?.build_type, message: r.json?.message });
    break;
  }
  case "run-workflow": {
    // run-workflow <owner/repo> <workflow-file> <ref>
    const r = await api("POST", `/repos/${args[0]}/actions/workflows/${args[1]}/dispatches`, { ref: args[2] || "main" });
    out({ status: r.status, message: r.json?.message });
    break;
  }
  case "pages-enable": {
    // pages-enable <owner/repo> <branch> <path>
    const r = await api("POST", `/repos/${args[0]}/pages`, { source: { branch: args[1] || "main", path: args[2] || "/" } });
    out({ status: r.status, json: r.json });
    break;
  }
  case "pages-build": {
    const r = await api("POST", `/repos/${args[0]}/pages/builds`);
    out({ status: r.status, json: r.json });
    break;
  }
  case "pages-status": {
    const r = await api("GET", `/repos/${args[0]}/pages`);
    out({ status: r.status, html_url: r.json?.html_url, status: r.json?.status, cname: r.json?.cname });
    break;
  }
  default:
    console.error(`unknown cmd: ${cmd}`);
    process.exit(2);
}
