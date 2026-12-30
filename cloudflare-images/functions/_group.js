// Shared helpers for the group-only plan 03 / plan 05 APIs.
import { ORIGIN_RE, corsHeaders, json, actorFor, bearerToken } from "./_lib.js";

export const METHODS = "GET, POST, PUT, OPTIONS";

export function preflight(request) {
  return new Response(null, { status: 204, headers: corsHeaders(request, METHODS) });
}

export async function authenticate(request, env, needWrite = false) {
  const origin = request.headers.get("Origin") || "";
  if (!ORIGIN_RE.test(origin)) return { error: json({ error: "origin not allowed" }, 403, request, METHODS) };
  const actor = await actorFor(request, env);
  if (!actor) return { error: json({ error: "需要有效的组内访问码" }, 401, request, METHODS) };
  if (needWrite && actor.role === "read") {
    return { error: json({ error: "当前访问码为只读" }, 403, request, METHODS) };
  }
  return { actor, token: bearerToken(request) };
}

export function reply(data, status, request) {
  return json(data, status, request, METHODS);
}

export async function readDoc(env, name) {
  const row = await env.ANALYTICS
    .prepare("SELECT content, version, updated_at FROM group_docs WHERE name = ?")
    .bind(name)
    .first();
  if (!row) return { data: null, version: 0, updatedAt: 0 };
  let data = null;
  try { data = JSON.parse(row.content); } catch { data = null; }
  return { data, version: Number(row.version) || 0, updatedAt: Number(row.updated_at) || 0 };
}

export async function writeDoc(env, name, data, version) {
  const now = Date.now();
  const content = JSON.stringify(data);
  const current = await env.ANALYTICS
    .prepare("SELECT version FROM group_docs WHERE name = ?")
    .bind(name)
    .first();
  if (!current) {
    await env.ANALYTICS
      .prepare("INSERT INTO group_docs (name, content, version, updated_at) VALUES (?, ?, 1, ?)")
      .bind(name, content, now)
      .run();
    return { ok: true, version: 1, updatedAt: now };
  }
  const expected = Number(version) || 0;
  if (Number(current.version) !== expected) return { ok: false, version: Number(current.version) || 0 };
  const result = await env.ANALYTICS
    .prepare("UPDATE group_docs SET content = ?, version = version + 1, updated_at = ? WHERE name = ? AND version = ?")
    .bind(content, now, name, expected)
    .run();
  if (!result.meta || !result.meta.changes) return { ok: false, version: Number(current.version) || 0 };
  return { ok: true, version: expected + 1, updatedAt: now };
}
