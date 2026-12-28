import { canPush, corsHeaders } from "../_lib.js";

const VID_RE = /^[a-f0-9]{16,32}$/;

function send(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders(request, "GET, OPTIONS"),
    },
  });
}

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: corsHeaders(request, "GET, OPTIONS") });
}

export async function onRequestGet({ request, env }) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token) return send({ error: "需要 GitHub token" }, 401, request);
  if (!(await canPush(token))) return send({ error: "GitHub token 无效或没有写入权限" }, 401, request);

  const url = new URL(request.url);
  const vid = (url.searchParams.get("vid") || "").trim().toLowerCase();

  try {
    if (vid) {
      if (!VID_RE.test(vid)) return send({ error: "bad vid" }, 400, request);
      const [profileRes, hitsRes] = await env.ANALYTICS.batch([
        env.ANALYTICS.prepare(
          "SELECT vid, first_seen, last_seen, visits, country, region, city, browser, os, device, last_path FROM visitor_profiles WHERE vid = ?"
        ).bind(vid),
        env.ANALYTICS.prepare("SELECT day, path, ts FROM visitor_hits WHERE vid = ? ORDER BY ts DESC LIMIT 60").bind(vid),
      ]);
      const profile = (profileRes.results || [])[0] || null;
      if (!profile) return send({ error: "访客不存在" }, 404, request);
      return send({ profile, hits: hitsRes.results || [] }, 200, request);
    }

    let limit = Number(url.searchParams.get("limit") || 100);
    if (!Number.isFinite(limit)) limit = 100;
    limit = Math.max(1, Math.min(200, Math.floor(limit)));
    const [listRes, totalRes] = await env.ANALYTICS.batch([
      env.ANALYTICS.prepare(
        "SELECT vid, first_seen, last_seen, visits, country, region, city, browser, os, device, last_path FROM visitor_profiles ORDER BY last_seen DESC LIMIT ?"
      ).bind(limit),
      env.ANALYTICS.prepare("SELECT COUNT(*) AS n FROM visitor_profiles"),
    ]);
    const total = Number((totalRes.results || [])[0]?.n || 0);
    return send({ visitors: listRes.results || [], total }, 200, request);
  } catch (e) {
    return send({ error: "storage error" }, 500, request);
  }
}
