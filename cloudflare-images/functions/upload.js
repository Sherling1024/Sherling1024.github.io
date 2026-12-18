// Uploads an original travel photo to the private R2 bucket.
// Access is tied to the same GitHub token used by the main site: the token
// must have push access to the site repository.

const REPO = "Sherling1024/Sherling1024.github.io";
const MAX_BYTES = 50 * 1024 * 1024;
const NAME_RE = /^[A-Za-z0-9._-]+\.(jpe?g|png|webp)$/i;
const ORIGIN_RE = /^(https:\/\/sherling1024\.github\.io|http:\/\/(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}))(:\d+)?$/;

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const headers = {
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-File-Name",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (ORIGIN_RE.test(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(request) },
  });
}

async function canPush(token) {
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

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ error: "需要 GitHub token" }, 401, request);
  if (!(await canPush(token))) return json({ error: "GitHub token 无效或没有写入权限" }, 401, request);

  const name = (request.headers.get("X-File-Name") || "").trim();
  if (!NAME_RE.test(name)) return json({ error: "文件名或格式不支持" }, 400, request);

  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > MAX_BYTES) return json({ error: "图片超过 50 MB" }, 413, request);
  const bytes = await request.arrayBuffer();
  if (!bytes.byteLength) return json({ error: "空文件" }, 400, request);
  if (bytes.byteLength > MAX_BYTES) return json({ error: "图片超过 50 MB" }, 413, request);

  const type = /\.png$/i.test(name)
    ? "image/png"
    : /\.webp$/i.test(name)
      ? "image/webp"
      : "image/jpeg";
  await env.IMAGES.put(`originals/${name}`, bytes, { httpMetadata: { contentType: type } });
  return json({ ok: true, name, size: bytes.byteLength }, 200, request);
}
