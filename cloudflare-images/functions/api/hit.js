import { ORIGIN_RE, corsHeaders, json, shanghaiDay } from "../_lib.js";

const MAX_PATH = 300;

function empty(request, status = 204) {
  return new Response(null, { status, headers: corsHeaders(request, "POST, OPTIONS") });
}

export async function onRequestOptions({ request }) {
  return empty(request);
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  // 只统计线上主站；本地预览/局域网/Tailscale 与脚本测试（无 Origin）不计入
  if (origin !== "https://sherling1024.github.io") return empty(request);

  let data;
  try {
    const text = await request.text();
    data = JSON.parse(text || "{}");
  } catch {
    return json({ error: "bad json" }, 400, request);
  }

  let path = typeof data.path === "string" ? data.path : "";
  path = path.split("?")[0].split("#")[0].trim();
  if (!path.startsWith("/") || path.length > MAX_PATH) return json({ error: "bad path" }, 400, request);
  // 后台/管理页面不计入访问统计
  if (/^\/(stats|settings|write)(\/|$)/.test(path)) return empty(request);

  const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
  const ua = request.headers.get("User-Agent") || "";
  const day = shanghaiDay();
  const raw = `${day}|${ip}|${ua}|${env.HIT_SALT || "sherling-analytics-v1"}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const visitor = [...new Uint8Array(digest)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
  const ts = Date.now();

  try {
    await env.ANALYTICS.batch([
      env.ANALYTICS.prepare("INSERT INTO pageviews (day, path, ts) VALUES (?, ?, ?)").bind(day, path, ts),
      env.ANALYTICS.prepare("INSERT OR IGNORE INTO visitors (day, visitor, path, ts) VALUES (?, ?, ?, ?)").bind(day, visitor, path, ts),
    ]);
  } catch (e) {
    return json({ error: "storage error" }, 500, request);
  }
  return empty(request);
}
