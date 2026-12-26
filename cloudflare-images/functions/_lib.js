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
