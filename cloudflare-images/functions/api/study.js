// Server-side fallback for the plan 07 (近场学习) JSON file.
// Some mobile networks cannot reach api.github.com from the browser; this
// endpoint forwards the same GitHub Contents API calls from Cloudflare using
// the visitor's own GitHub token (which must have push access to the site repo).
import { REPO, ORIGIN_RE, corsHeaders, json, canPush } from "../_lib.js";

const PATH = "src/data/nearlink-study.json";
const METHODS = "GET, PUT, OPTIONS";

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: corsHeaders(request, METHODS) });
}

export async function onRequest({ request }) {
  const origin = request.headers.get("Origin") || "";
  if (!ORIGIN_RE.test(origin)) return json({ error: "origin not allowed" }, 403, request);
  const method = request.method;
  if (method !== "GET" && method !== "PUT") {
    return new Response("Method Not Allowed", { status: 405, headers: corsHeaders(request, METHODS) });
  }

  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ error: "需要 GitHub token" }, 401, request);
  if (!(await canPush(token))) return json({ error: "GitHub token 无效或没有写入权限" }, 401, request);

  const target = `https://api.github.com/repos/${REPO}/contents/${PATH}`;
  const baseHeaders = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "sherling-images",
  };

  if (method === "GET") {
    let res;
    try {
      res = await fetch(target + "?ref=main&t=" + Date.now(), { headers: baseHeaders });
    } catch {
      return json({ error: "连接 GitHub 失败，请稍后重试" }, 502, request);
    }
    const data = await res.json().catch(() => ({}));
    return json(data, res.status, request);
  }

  let body;
  try { body = await request.json(); } catch { body = null; }
  if (!body || typeof body.message !== "string" || typeof body.content !== "string" || (body.sha !== undefined && typeof body.sha !== "string")) {
    return json({ error: "请求格式错误" }, 400, request);
  }
  const payload = { message: body.message, content: body.content, branch: "main" };
  if (body.sha) payload.sha = body.sha;
  let res;
  try {
    res = await fetch(target, {
      method: "PUT",
      headers: { ...baseHeaders, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    return json({ error: "连接 GitHub 失败，请稍后重试" }, 502, request);
  }
  const data = await res.json().catch(() => ({}));
  return json(data, res.status, request);
}
