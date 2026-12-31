// Private travel-log images live under the `travel-private/` R2 prefix and are
// only readable through this authenticated endpoint (never via `/img/`).
import { authenticateTravel, travelPreflight, travelReply } from "../_travel.js";

const TYPES = {
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

function cleanName(value) {
  return String(value || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 120);
}

function extFor(type) {
  const t = String(type || "").toLowerCase();
  if (t.includes("webp")) return "webp";
  if (t.includes("png")) return "png";
  if (t.includes("jpeg") || t.includes("jpg")) return "jpg";
  return "";
}

export async function onRequest({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  if (request.method === "OPTIONS") return travelPreflight(request);
  if (!origin) return travelReply({ error: "origin not allowed" }, 403, request);
  const auth = await authenticateTravel(request, env, false);
  if (auth.error) return auth.error;
  if (!env.IMAGES) return travelReply({ error: "storage error" }, 500, request);

  if (request.method === "GET") {
    const url = new URL(request.url);
    const key = url.searchParams.get("key") || "";
    if (!/^travel-private\/[A-Za-z0-9._-]+\.(jpe?g|png|webp)$/i.test(key)) {
      return travelReply({ error: "invalid key" }, 400, request);
    }
    const obj = await env.IMAGES.get(key);
    if (!obj) return travelReply({ error: "not found" }, 404, request);
    return new Response(obj.body, {
      status: 200,
      headers: {
        "Content-Type": obj.httpMetadata?.contentType || "image/webp",
        "Cache-Control": "private, max-age=300",
        "Content-Disposition": "inline",
      },
    });
  }

  if (request.method === "POST") {
    if (auth.role !== "owner") return travelReply({ error: "当前访问码只能查看" }, 403, request);
    const type = extFor(request.headers.get("Content-Type"));
    if (!type) return travelReply({ error: "仅支持 webp/jpeg/png" }, 400, request);
    const bytes = await request.arrayBuffer();
    if (!bytes || bytes.byteLength > 5 * 1024 * 1024) {
      return travelReply({ error: "图片过大" }, 413, request);
    }
    const rand = crypto.getRandomValues(new Uint8Array(4));
    const suffix = [...rand].map((b) => b.toString(16).padStart(2, "0")).join("");
    const key = `travel-private/${Date.now()}-${suffix}.${type}`;
    const contentType = TYPES[type];
    await env.IMAGES.put(key, bytes, { httpMetadata: { contentType } });
    return travelReply({ ok: true, key, name: cleanName(request.headers.get("X-File-Name") || key.split("/").pop()) }, 200, request);
  }

  return travelReply({ error: "method not allowed" }, 405, request);
}
