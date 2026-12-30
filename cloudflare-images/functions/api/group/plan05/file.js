// Protected plan 05 files (currently the raw32 conversion notes).
import { preflight, authenticate, reply } from "../../../_group.js";
import { binaryResponse } from "../../../_lib.js";

const NAME_RE = /^[A-Za-z0-9._-]+\.md$/i;
const MAX_BYTES = 2 * 1024 * 1024;

export const onRequestOptions = ({ request }) => preflight(request);

export async function onRequestGet({ request, env }) {
  const auth = await authenticate(request, env);
  if (auth.error) return auth.error;
  const url = new URL(request.url);
  const name = url.searchParams.get("name") || "";
  if (!NAME_RE.test(name)) return reply({ error: "bad name" }, 400, request);
  const object = await env.IMAGES.get(`group/plan05/files/${name}`);
  if (!object) return reply({ error: "not found" }, 404, request);
  const headers = new Headers({
    "Content-Type": "text/markdown; charset=utf-8",
    "Content-Length": String(object.size),
    "ETag": object.httpEtag,
    "Cache-Control": "private, no-store",
    "Content-Disposition": `${url.searchParams.has("download") ? "attachment" : "inline"}; filename="${name}"`,
  });
  return binaryResponse(object.body, 200, headers, request);
}

async function upload(request, env) {
  const auth = await authenticate(request, env, true);
  if (auth.error) return auth.error;
  const url = new URL(request.url);
  const name = (request.headers.get("X-File-Name") || url.searchParams.get("name") || "").trim();
  if (!NAME_RE.test(name)) return reply({ error: "bad name" }, 400, request);
  const bytes = await request.arrayBuffer();
  if (!bytes.byteLength) return reply({ error: "empty" }, 400, request);
  if (bytes.byteLength > MAX_BYTES) return reply({ error: "too large" }, 413, request);
  await env.IMAGES.put(`group/plan05/files/${name}`, bytes, { httpMetadata: { contentType: "text/markdown; charset=utf-8" } });
  return reply({ ok: true, name, size: bytes.byteLength }, 200, request);
}

export const onRequestPost = (ctx) => upload(ctx.request, ctx.env);
export const onRequestPut = (ctx) => upload(ctx.request, ctx.env);
export async function onRequest() {
  return new Response("Method Not Allowed", { status: 405 });
}
