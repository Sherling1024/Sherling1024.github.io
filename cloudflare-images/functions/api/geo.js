// 网络定位兜底：数据来自 Cloudflare 边缘节点对请求 IP 的粗略地理信息，不存储。
import { ORIGIN_RE, corsHeaders } from "../_lib.js";

const METHODS = "GET, OPTIONS";

function reply(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders(request, METHODS),
    },
  });
}

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: corsHeaders(request, METHODS) });
}

export async function onRequest({ request }) {
  const origin = request.headers.get("Origin") || "";
  if (!ORIGIN_RE.test(origin)) return reply({ error: "origin not allowed" }, 403, request);
  if (request.method !== "GET") return reply({ error: "method not allowed" }, 405, request);
  const cf = request.cf || {};
  const lat = Number(cf.latitude);
  const lon = Number(cf.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return reply({ error: "unavailable" }, 503, request);
  return reply({
    lat,
    lon,
    city: cf.city || "",
    region: cf.region || "",
    country: cf.country || "",
    source: "ip",
  }, 200, request);
}
