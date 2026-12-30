export const REPO = "Sherling1024/Sherling1024.github.io";
export const ORIGIN_RE = /^(https:\/\/sherling1024\.github\.io|https:\/\/sherling-images\.pages\.dev|http:\/\/(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}))(:\d+)?$/;

export function corsHeaders(request, methods = "POST, OPTIONS") {
  const origin = request.headers.get("Origin") || "";
  const headers = {
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-File-Name",
    "Access-Control-Allow-Methods": methods,
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (ORIGIN_RE.test(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

export function json(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(request) },
  });
}

export async function canPush(token) {
  if (!token) return false;
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "sherling-images",
      },
    });
    if (!res.ok) return false;
    const data = await res.json();
    const p = data.permissions || {};
    return !!(p.push || p.admin || p.maintain);
  } catch {
    return false;
  }
}

export function shanghaiDay(ts = Date.now()) {
  return new Date(ts + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

const encoder = new TextEncoder();

export function bearerToken(request) {
  const auth = request.headers.get("Authorization") || "";
  return auth.replace(/^Bearer\s+/i, "").trim();
}

export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Returns { role, name, kind } for a group access code or a site-owner GitHub token.
export async function actorFor(request, env) {
  const token = bearerToken(request);
  if (!token) return null;
  if (token.startsWith("sg_")) {
    if (!env.ANALYTICS) return null;
    try {
      const hash = await sha256Hex(token);
      const row = await env.ANALYTICS
        .prepare("SELECT id, name, role FROM group_tokens WHERE token_hash = ? AND active = 1")
        .bind(hash)
        .first();
      if (!row) return null;
      return { role: row.role === "write" ? "write" : "read", name: row.name || "组内成员", kind: "group" };
    } catch {
      return null;
    }
  }
  if (await canPush(token)) return { role: "owner", name: "站主", kind: "github" };
  return null;
}

export function binaryResponse(body, status, headers, request) {
  const out = new Headers(headers || {});
  const cors = corsHeaders(request, "GET, POST, PUT, OPTIONS");
  for (const [key, value] of Object.entries(cors)) out.set(key, value);
  return new Response(body, { status, headers: out });
}
