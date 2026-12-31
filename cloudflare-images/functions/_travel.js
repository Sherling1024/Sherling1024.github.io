// Shared helpers for the private travel-log layer (D1 + private R2 prefix).
// Access: site-owner GitHub token (read/write), or a separate `tl_` access
// code stored only as a SHA-256 hash in travel_tokens (read-only).
import { ORIGIN_RE, corsHeaders, bearerToken, sha256Hex, canPush } from "./_lib.js";

export const TRAVEL_METHODS = "GET, POST, PATCH, OPTIONS";

export function travelCors(request) {
  return corsHeaders(request, TRAVEL_METHODS);
}

export function travelPreflight(request) {
  return new Response(null, { status: 204, headers: travelCors(request) });
}

export function travelReply(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...travelCors(request),
    },
  });
}

function travelJson(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...travelCors(request),
    },
  });
}

// Returns { role: "owner" | "guest", name, token } or { error: Response }.
export async function authenticateTravel(request, env, needOwner = false) {
  const origin = request.headers.get("Origin") || "";
  if (!ORIGIN_RE.test(origin)) return { error: travelJson({ error: "origin not allowed" }, 403, request) };
  if (!env.ANALYTICS) return { error: travelJson({ error: "storage error" }, 500, request) };
  const token = bearerToken(request);
  if (!token) return { error: travelJson({ error: "需要私密访问码或站主 token" }, 401, request) };
  if (token.startsWith("tl_")) {
    try {
      const hash = await sha256Hex(token);
      const row = await env.ANALYTICS
        .prepare("SELECT id, name FROM travel_tokens WHERE token_hash = ? AND active = 1")
        .bind(hash)
        .first();
      if (row) {
        if (needOwner) return { error: travelJson({ error: "当前访问码只能查看" }, 403, request) };
        return { role: "guest", name: row.name || "访客", token };
      }
    } catch { /* fall through */ }
    return { error: travelJson({ error: "访问码无效" }, 401, request) };
  }
  if (await canPush(token)) return { role: "owner", name: "站主", token };
  return { error: travelJson({ error: "访问码或站主 token 无效" }, 401, request) };
}

export function clampText(value, max) {
  return String(value == null ? "" : value).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

export function cleanImages(value, max = 40) {
  const list = Array.isArray(value) ? value : [];
  const out = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const key = String(item.key || "");
    if (!/^travel-private\/[A-Za-z0-9._-]+\.(jpe?g|png|webp)$/i.test(key)) continue;
    out.push({
      key,
      name: clampText(item.name || key.split("/").pop(), 120),
      ts: Number.isFinite(Number(item.ts)) ? Math.round(Number(item.ts)) : Date.now(),
    });
    if (out.length >= max) break;
  }
  return out;
}
