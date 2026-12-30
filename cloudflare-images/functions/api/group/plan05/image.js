// Protected plan 05 images (stored under a private R2 prefix).
import { preflight, authenticate, reply } from "../../../_group.js";
import { binaryResponse } from "../../../_lib.js";

const NAME_RE = /^[A-Za-z0-9._-]+\.(jpe?g|png|webp)$/i;
const MAX_BYTES = 50 * 1024 * 1024;

export const onRequestOptions = ({ request }) => preflight(request);

export async function onRequestGet({ request, env }) {
  const auth = await authenticate(request, env);
  if (auth.error) return auth.error;
  const name = new URL(request.url).searchParams.get("name") || "";
  if (!NAME_RE.test(name)) return reply({ error: "bad name" }, 400, request);
  const object = await env.IMAGES.get(`group/plan05/images/${name}`);
  if (!object) return reply({ error: "not found" }, 404, request);
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.get("Content-Type")) {
    headers.set("Content-Type", /\.png$/i.test(name) ? "image/png" : /\.webp$/i.test(name) ? "image/webp" : "image/jpeg");
  }
  headers.set("Content-Length", String(object.size));
  headers.set("ETag", object.httpEtag);
  headers.set("Cache-Control", "private, max-age=300");
  headers.set("Content-Disposition", `inline; filename="${name}"`);
  return binaryResponse(object.body, 200, headers, request);
}

async function upload(request, env) {
  const auth = await authenticate(request, env, true);
  if (auth.error) return auth.error;
  const url = new URL(request.url);
  const name = (request.headers.get("X-File-Name") || url.searchParams.get("name") || "").trim();
  if (!NAME_RE.test(name)) return reply({ error: "bad name" }, 400, request);
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > MAX_BYTES) return reply({ error: "too large" }, 413, request);
  const bytes = await request.arrayBuffer();
  if (!bytes.byteLength) return reply({ error: "empty" }, 400, request);
  if (bytes.byteLength > MAX_BYTES) return reply({ error: "too large" }, 413, request);
  const type = /\.png$/i.test(name) ? "image/png" : /\.webp$/i.test(name) ? "image/webp" : "image/jpeg";
  await env.IMAGES.put(`group/plan05/images/${name}`, bytes, { httpMetadata: { contentType: type } });
  return reply({ ok: true, name, size: bytes.byteLength }, 200, request);
}

export const onRequestPost = (ctx) => upload(ctx.request, ctx.env);
export const onRequestPut = (ctx) => upload(ctx.request, ctx.env);
export async function onRequest() {
  return new Response("Method Not Allowed", { status: 405 });
}
