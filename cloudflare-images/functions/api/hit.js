import { corsHeaders, json, shanghaiDay } from "../_lib.js";

const MAX_PATH = 300;
const VID_RE = /^[a-f0-9]{16,32}$/;

function empty(request, status = 204) {
  return new Response(null, { status, headers: corsHeaders(request, "POST, OPTIONS") });
}

function clean(value, max = 80) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max);
}

function parseUa(ua) {
  ua = ua || "";
  let os = "未知系统";
  if (/HarmonyOS|OpenHarmony/i.test(ua)) os = "HarmonyOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Windows NT/i.test(ua)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";
  let browser = "其他浏览器";
  if (/MicroMessenger/i.test(ua)) browser = "微信";
  else if (/MQQBrowser|QQ\//i.test(ua)) browser = "QQ 浏览器";
  else if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\//i.test(ua)) browser = "Opera";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Chrome\//i.test(ua) || /CriOS\//i.test(ua)) browser = "Chrome";
  else if (/Safari\//i.test(ua)) browser = "Safari";
  const device = /iPad|Tablet/i.test(ua) ? "平板" : /Mobile|iPhone|iPod|Android/i.test(ua) ? "手机" : "电脑";
  return { browser, os, device };
}

export async function onRequestOptions({ request }) {
  return empty(request);
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  // 只统计线上主站；本地预览/局域网/Tailscale 与脚本测试（无 Origin）不计入
  if (origin !== "https://sherling1024.github.io") return empty(request);
  const ua = request.headers.get("User-Agent") || "";
  if (/HeadlessChrome|HeadlessEdg/i.test(ua)) return empty(request);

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
  const day = shanghaiDay();
  const raw = `${day}|${ip}|${ua}|${env.HIT_SALT || "sherling-analytics-v1"}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const visitor = [...new Uint8Array(digest)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
  const vid = VID_RE.test(String(data.vid || "").toLowerCase()) ? String(data.vid).toLowerCase() : visitor;
  const ts = Date.now();

  const cf = request.cf || {};
  const country = clean(cf.country, 8);
  const region = clean(cf.region, 80);
  const city = clean(cf.city, 80);
  const { browser, os, device } = parseUa(ua);

  try {
    await env.ANALYTICS.batch([
      env.ANALYTICS.prepare("INSERT INTO pageviews (day, path, ts) VALUES (?, ?, ?)").bind(day, path, ts),
      env.ANALYTICS.prepare("INSERT OR IGNORE INTO visitors (day, visitor, path, ts) VALUES (?, ?, ?, ?)").bind(day, visitor, path, ts),
      env.ANALYTICS.prepare(
        `INSERT INTO visitor_profiles
          (vid, first_seen, last_seen, visits, country, region, city, browser, os, device, last_path, last_day)
         VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(vid) DO UPDATE SET
           last_seen = excluded.last_seen,
           visits = visitor_profiles.visits + 1,
           country = CASE WHEN excluded.country <> '' THEN excluded.country ELSE visitor_profiles.country END,
           region = CASE WHEN excluded.region <> '' THEN excluded.region ELSE visitor_profiles.region END,
           city = CASE WHEN excluded.city <> '' THEN excluded.city ELSE visitor_profiles.city END,
           browser = excluded.browser,
           os = excluded.os,
           device = excluded.device,
           last_path = excluded.last_path,
           last_day = excluded.last_day`
      ).bind(vid, ts, ts, country, region, city, browser, os, device, path, day),
      env.ANALYTICS.prepare("INSERT INTO visitor_hits (vid, day, path, ts) VALUES (?, ?, ?, ?)").bind(vid, day, path, ts),
    ]);
  } catch (e) {
    return json({ error: "storage error" }, 500, request);
  }
  return empty(request);
}
