// Private travel-log layer: D1 only. Public coarse entries live in the repo's
// src/data/travel-log.json and are fetched/written by the page.
import {
  authenticateTravel,
  travelPreflight,
  travelReply,
  clampText,
  cleanImages,
} from "../_travel.js";

function rowToItem(row) {
  let images = [];
  try { images = JSON.parse(row.images || "[]"); } catch { images = []; }
  return {
    id: row.id,
    ts: row.ts,
    lat: row.lat,
    lon: row.lon,
    accuracy: row.accuracy,
    address: row.address,
    province: row.province,
    city: row.city,
    district: row.district,
    road: row.road,
    poi: row.poi,
    publicPlace: row.public_place,
    source: row.source,
    images: Array.isArray(images) ? images : [],
  };
}

function validId(value) {
  return /^[A-Za-z0-9_-]{4,80}$/.test(String(value || ""));
}

function cleanBody(body) {
  const lat = Number(body.lat), lon = Number(body.lon);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return null;
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) return null;
  const ts = Number.isFinite(Number(body.ts)) ? Math.round(Number(body.ts)) : Date.now();
  const accuracy = Number.isFinite(Number(body.accuracy)) ? Math.max(0, Number(body.accuracy)) : 0;
  return {
    id: String(body.id || ""),
    ts,
    lat,
    lon,
    accuracy,
    address: clampText(body.address, 300),
    province: clampText(body.province, 80),
    city: clampText(body.city, 80),
    district: clampText(body.district, 80),
    road: clampText(body.road, 120),
    poi: clampText(body.poi, 160),
    publicPlace: clampText(body.publicPlace, 200),
    source: clampText(body.source, 24),
    images: cleanImages(body.images),
  };
}

export async function onRequest({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  if (request.method === "OPTIONS") return travelPreflight(request);
  const auth = await authenticateTravel(request, env, request.method !== "GET");
  if (auth.error) return auth.error;
  if (!origin) return travelReply({ error: "origin not allowed" }, 403, request);

  const db = env.ANALYTICS;

  if (request.method === "GET") {
    const { results } = await db
      .prepare("SELECT * FROM travel_logs ORDER BY ts DESC LIMIT 400")
      .all();
    return travelReply({ items: (results || []).map(rowToItem) }, 200, request);
  }

  if (request.method === "POST") {
    let body;
    try { body = await request.json(); } catch { body = null; }
    const item = body && cleanBody(body);
    if (!item || !validId(item.id)) return travelReply({ error: "无效的日志数据" }, 400, request);
    const exists = await db.prepare("SELECT id FROM travel_logs WHERE id = ?").bind(item.id).first();
    if (exists) return travelReply({ error: "日志已存在" }, 409, request);
    await db.prepare(
      "INSERT INTO travel_logs (id, ts, lat, lon, accuracy, address, province, city, district, road, poi, public_place, source, images) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)"
    ).bind(
      item.id, item.ts, item.lat, item.lon, item.accuracy, item.address,
      item.province, item.city, item.district, item.road, item.poi,
      item.publicPlace, item.source, JSON.stringify(item.images)
    ).run();
    return travelReply({ ok: true, item }, 200, request);
  }

  if (request.method === "PATCH") {
    let body;
    try { body = await request.json(); } catch { body = null; }
    if (!body || !validId(body.id)) return travelReply({ error: "无效的日志" }, 400, request);
    const row = await db.prepare("SELECT * FROM travel_logs WHERE id = ?").bind(body.id).first();
    if (!row) return travelReply({ error: "日志不存在" }, 404, request);
    const current = rowToItem(row);
    const added = cleanImages([body.image]);
    if (added.length) current.images = cleanImages([...current.images, ...added]);
    await db.prepare("UPDATE travel_logs SET images = ? WHERE id = ?")
      .bind(JSON.stringify(current.images), body.id).run();
    return travelReply({ ok: true, item: current }, 200, request);
  }

  return travelReply({ error: "method not allowed" }, 405, request);
}
