// Plan 03 weekly report state, stored privately in D1 and readable only by
// group access codes or the site owner's GitHub token.
import { METHODS, preflight, authenticate, reply, readDoc, writeDoc } from "../../_group.js";

const NAME = "plan03";

export const onRequestOptions = ({ request }) => preflight(request);

export async function onRequestGet({ request, env }) {
  const auth = await authenticate(request, env);
  if (auth.error) return auth.error;
  if (!env.ANALYTICS) return reply({ error: "storage error" }, 500, request);
  try {
    const doc = await readDoc(env, NAME);
    return reply(doc, 200, request);
  } catch {
    return reply({ error: "storage error" }, 500, request);
  }
}

export async function onRequestPut({ request, env }) {
  const auth = await authenticate(request, env, true);
  if (auth.error) return auth.error;
  if (!env.ANALYTICS) return reply({ error: "storage error" }, 500, request);
  let body;
  try { body = await request.json(); } catch { return reply({ error: "bad json" }, 400, request); }
  if (!body || typeof body.data !== "object" || body.data === null) return reply({ error: "bad data" }, 400, request);
  const text = JSON.stringify(body.data);
  if (text.length > 3 * 1024 * 1024) return reply({ error: "data too large" }, 413, request);
  try {
    const result = await writeDoc(env, NAME, body.data, Number(body.version) || 0);
    if (!result.ok) {
      const doc = await readDoc(env, NAME);
      return reply({ error: "conflict", ...doc }, 409, request);
    }
    return reply({ ok: true, version: result.version, updatedAt: result.updatedAt }, 200, request);
  } catch {
    return reply({ error: "storage error" }, 500, request);
  }
}

export async function onRequest() {
  return new Response("Method Not Allowed", { status: 405, headers: { Allow: METHODS } });
}
