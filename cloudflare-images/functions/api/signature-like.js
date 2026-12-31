import { ORIGIN_RE, corsHeaders, json, shanghaiDay, sha256Hex } from "../_lib.js";

const SIG_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

function headers(request, methods) {
  return corsHeaders(request, methods);
}

async function visitorFor(request, env) {
  const day = shanghaiDay();
  const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
  const ua = request.headers.get("User-Agent") || "";
  const raw = `${day}|${ip}|${ua}|${env.HIT_SALT || "sherling-analytics-v1"}`;
  const digest = await sha256Hex(raw);
  return { day, visitor: digest.slice(0, 32) };
}

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: headers(request, "GET, POST, OPTIONS") });
}

export async function onRequestGet({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  if (!ORIGIN_RE.test(origin)) return json({ error: "origin not allowed" }, 403, request);
  if (!env.ANALYTICS) return json({ error: "storage not configured" }, 500, request);
  const { day, visitor } = await visitorFor(request, env);
  try {
    const counts = {};
    const all = await env.ANALYTICS.prepare(
      "SELECT sig_id, COUNT(*) AS count FROM signature_likes GROUP BY sig_id"
    ).all();
    for (const row of all.results || []) counts[row.sig_id] = Number(row.count || 0);
    const liked = {};
    const mine = await env.ANALYTICS.prepare(
      "SELECT sig_id FROM signature_likes WHERE day = ? AND visitor = ?"
    ).bind(day, visitor).all();
    for (const row of mine.results || []) liked[row.sig_id] = true;
    return json({ counts, liked }, 200, request);
  } catch {
    return json({ error: "storage error" }, 500, request);
  }
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  if (!ORIGIN_RE.test(origin)) return json({ error: "origin not allowed" }, 403, request);
  if (!env.ANALYTICS) return json({ error: "storage not configured" }, 500, request);
  if (/HeadlessChrome|HeadlessEdg/i.test(request.headers.get("User-Agent") || "")) {
    return json({ error: "not allowed" }, 403, request);
  }
  let data;
  try {
    data = JSON.parse((await request.text()) || "{}");
  } catch {
    return json({ error: "bad json" }, 400, request);
  }
  const at = typeof data && typeof data.at === "string" ? data.at.trim() : "";
  if (!at || at.length > 50 || !SIG_RE.test(at)) return json({ error: "bad signature" }, 400, request);
  try {
    const { day, visitor } = await visitorFor(request, env);
    await env.ANALYTICS.prepare(
      "INSERT OR IGNORE INTO signature_likes (sig_id, day, visitor, ts) VALUES (?, ?, ?, ?)"
    ).bind(at, day, visitor, Date.now()).run();
    const row = await env.ANALYTICS.prepare(
      "SELECT COUNT(*) AS count FROM signature_likes WHERE sig_id = ?"
    ).bind(at).first();
    return json({ at, count: Number(row && row.count || 0), liked: true }, 200, request);
  } catch {
    return json({ error: "storage error" }, 500, request);
  }
}
