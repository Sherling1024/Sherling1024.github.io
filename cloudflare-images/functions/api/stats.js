import { canPush, corsHeaders, json, shanghaiDay } from "../_lib.js";

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: corsHeaders(request, "GET, OPTIONS") });
}

export async function onRequestGet({ request, env }) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ error: "需要 GitHub token" }, 401, request);
  if (!(await canPush(token))) return json({ error: "GitHub token 无效或没有写入权限" }, 401, request);

  const url = new URL(request.url);
  let days = Number(url.searchParams.get("days") || 7);
  if (!Number.isFinite(days)) days = 7;
  days = Math.max(1, Math.min(31, Math.floor(days)));
  const today = shanghaiDay();
  const startMs = Date.parse(today + "T00:00:00Z") - (days - 1) * 86400000;
  const dates = Array.from({ length: days }, (_, i) => new Date(startMs + i * 86400000).toISOString().slice(0, 10));
  const start = dates[0];

  try {
    const [pvRes, uvRes, pagesRes] = await env.ANALYTICS.batch([
      env.ANALYTICS.prepare("SELECT day, COUNT(*) AS pv FROM pageviews WHERE day >= ? GROUP BY day").bind(start),
      env.ANALYTICS.prepare("SELECT day, COUNT(DISTINCT visitor) AS uv FROM visitors WHERE day >= ? GROUP BY day").bind(start),
      env.ANALYTICS.prepare("SELECT path, COUNT(*) AS pv FROM pageviews WHERE day >= ? GROUP BY path ORDER BY pv DESC LIMIT 30").bind(start),
    ]);
    const pvMap = Object.fromEntries((pvRes.results || []).map((r) => [r.day, Number(r.pv) || 0]));
    const uvMap = Object.fromEntries((uvRes.results || []).map((r) => [r.day, Number(r.uv) || 0]));
    const list = dates.map((d) => ({ date: d, pv: pvMap[d] || 0, uv: uvMap[d] || 0 }));
    const totalPv = list.reduce((s, x) => s + x.pv, 0);
    const totalUvDays = list.reduce((s, x) => s + x.uv, 0);
    return new Response(JSON.stringify({
      today: { date: today, pv: pvMap[today] || 0, uv: uvMap[today] || 0 },
      days: list,
      pages: pagesRes.results || [],
      period: { days, pv: totalPv, uvSum: totalUvDays },
    }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders(request, "GET, OPTIONS") },
    });
  } catch (e) {
    return json({ error: "storage error" }, 500, request);
  }
}
