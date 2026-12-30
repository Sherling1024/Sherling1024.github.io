// Protected plan 03 attachment ciphertexts (uploaded encrypted by the browser).
import { preflight, authenticate, reply } from "../../../_group.js";
import { binaryResponse } from "../../../_lib.js";

const PATH_RE = /^files\/[0-9a-f]{32}\.bin$/;
const MAX_BYTES = 50 * 1024 * 1024;

export const onRequestOptions = ({ request }) => preflight(request);

export async function onRequestGet({ request, env }) {
  const auth = await authenticate(request, env);
  if (auth.error) return auth.error;
  const path = new URL(request.url).searchParams.get("path") || "";
  if (!PATH_RE.test(path)) return reply({ error: "bad path" }, 400, request);
  const object = await env.IMAGES.get(`group/plan03/${path}`);
  if (!object) return reply({ error: "not found" }, 404, request);
  const headers = new Headers({
    "Content-Type": "application/octet-stream",
    "Content-Length": String(object.size),
    "ETag": object.httpEtag,
    "Cache-Control": "private, no-store",
  });
  return binaryResponse(object.body, 200, headers, request);
}

async function upload(request, env) {
  const auth = await authenticate(request, env, true);
  if (auth.error) return auth.error;
  const path = new URL(request.url).searchParams.get("path") || "";
  if (!PATH_RE.test(path)) return reply({ error: "bad path" }, 400, request);
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > MAX_BYTES) return reply({ error: "too large" }, 413, request);
  const bytes = await request.arrayBuffer();
  if (!bytes.byteLength) return reply({ error: "empty" }, 400, request);
  if (bytes.byteLength > MAX_BYTES) return reply({ error: "too large" }, 413, request);
  await env.IMAGES.put(`group/plan03/${path}`, bytes, { httpMetadata: { contentType: "application/octet-stream" } });
  return reply({ ok: true, path, size: bytes.byteLength }, 200, request);
}

export const onRequestPost = (ctx) => upload(ctx.request, ctx.env);
export const onRequestPut = (ctx) => upload(ctx.request, ctx.env);
export async function onRequest() {
  return new Response("Method Not Allowed", { status: 405 });
}
