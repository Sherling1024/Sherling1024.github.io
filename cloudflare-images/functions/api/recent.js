// 最近浏览：站主（有效 GitHub token）跨设备记为 owner；普通访客用本地随机 vid。
import { ORIGIN_RE, corsHeaders, json, canPush } from "../_lib.js";

const METHODS = "GET, POST, OPTIONS";
const VID_RE = /^[a-f0-9]{16,32}$/;
const PATH_RE = /^\/(?!stats(?:\/|$)|settings(?:\/|$)|write(?:\/|$)|api(?:\/|$)|\/|rss\.xml$|sw\.js$)/;

function clean(value, max = 120) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max);
}

function empty(request, status = 204) {
  return new Response(null, { status, headers: corsHeaders(request, METHODS) });
}

async function identityFor(token, vid) {
  if (token && (await canPush(token))) return "owner";
  if (VID_RE.test(vid)) return "v:" + vid;
  return "";
}

export async function onRequestOptions({ request }) {
  return empty(request);
}

export async function onRequest({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  if (!ORIGIN_RE.test(origin)) return json({ error: "origin not allowed" }, 403, request);
  if (/HeadlessChrome|HeadlessEdg/i.test(request.headers.get("User-Agent") || "")) return empty(request);
  const method = request.method;
  if (method !== "GET" && method !== "POST") {
    return new Response("Method Not Allowed", { status: 405, headers: corsHeaders(request, METHODS) });
  }
  if (!env.ANALYTICS) return json({ error: "storage error" }, 500, request);

  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  const url = new URL(request.url);
  let body = null;
  if (method === "POST") {
    try { body = JSON.parse((await request.text()) || "{}"); } catch { return json({ error: "bad json" }, 400, request); }
  }
  const rawVid = method === "GET" ? url.searchParams.get("vid") : body && body.vid;
  const vid = typeof rawVid === "string" ? rawVid.trim().toLowerCase() : "";
  const identity = await identityFor(token, vid);
  const owner = identity === "owner";

  if (method === "GET") {
    if (!identity) {
      return new Response(JSON.stringify({ items: [], owner: false }), {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders(request, METHODS) },
      });
    }
    const requested = Number(url.searchParams.get("limit") || 5);
    const limit = Math.max(1, Math.min(8, Number.isFinite(requested) ? Math.floor(requested) : 5));
    try {
      const { results } = await env.ANALYTICS
        .prepare("SELECT path, title, ts FROM recent_visits WHERE identity = ? ORDER BY ts DESC LIMIT ?")
        .bind(identity, limit)
        .all();
      return new Response(JSON.stringify({ items: results || [], owner }), {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders(request, METHODS) },
      });
    } catch {
      return json({ error: "storage error" }, 500, request);
    }
  }

  if (!identity) return empty(request);
  let path = typeof body.path === "string" ? body.path : "";
  path = path.split("?")[0].split("#")[0].trim();
  if (!path.startsWith("/") || path.length > 300 || !PATH_RE.test(path)) return empty(request);
  const title = clean(body.title, 120) || path;
  const ts = Date.now();
  try {
    await env.ANALYTICS.batch([
      env.ANALYTICS.prepare(
        `INSERT INTO recent_visits (identity, path, title, ts) VALUES (?, ?, ?, ?)
         ON CONFLICT(identity, path) DO UPDATE SET title = excluded.title, ts = excluded.ts`
      ).bind(identity, path, title, ts),
      env.ANALYTICS.prepare(
        "DELETE FROM recent_visits WHERE identity = ? AND path NOT IN (SELECT path FROM recent_visits WHERE identity = ? ORDER BY ts DESC LIMIT 30)"
      ).bind(identity, identity),
    ]);
  } catch {
    return json({ error: "storage error" }, 500, request);
  }
  return empty(request);
}
