// Plan 07 study answers: private D1 storage for the site owner.
// Every request needs the owner's GitHub token; no raw IP or UA is stored.
import { ORIGIN_RE, corsHeaders, json, canPush } from "../_lib.js";

const METHODS = "GET, POST, OPTIONS";
const MAX_ANSWER = 4000;
const ITEM_RE = /^[A-Za-z0-9_.-]{1,80}$/;
const ATTEMPT_RE = /^[A-Za-z0-9_.-]{1,80}$/;

function serialize(row) {
  if (!row) return null;
  let grade = null;
  if (row.grade) {
    try { grade = JSON.parse(row.grade); } catch { grade = null; }
  }
  return {
    id: row.id,
    itemId: row.item_id,
    answer: row.answer,
    grade,
    model: row.model || "",
    createdAt: row.created_at,
    gradedAt: row.graded_at || null,
  };
}

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: corsHeaders(request, METHODS) });
}

export async function onRequest({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  if (!ORIGIN_RE.test(origin)) return json({ error: "origin not allowed" }, 403, request);
  const method = request.method;
  if (method !== "GET" && method !== "POST") {
    return new Response("Method Not Allowed", { status: 405, headers: corsHeaders(request, METHODS) });
  }

  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ error: "需要 GitHub token" }, 401, request);
  if (!(await canPush(token))) return json({ error: "GitHub token 无效或没有写入权限" }, 401, request);
  if (!env.ANALYTICS) return json({ error: "学习作答存储未配置" }, 500, request);

  if (method === "GET") {
    const url = new URL(request.url);
    const itemId = (url.searchParams.get("itemId") || "").trim();
    if (itemId && !ITEM_RE.test(itemId)) return json({ error: "主题 ID 不合法" }, 400, request);
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit")) || 100));
    const statement = itemId
      ? env.ANALYTICS.prepare("SELECT * FROM study_attempts WHERE item_id = ? ORDER BY created_at DESC LIMIT ?").bind(itemId, limit)
      : env.ANALYTICS.prepare("SELECT * FROM study_attempts ORDER BY created_at DESC LIMIT ?").bind(limit);
    const { results } = await statement.all();
    return json({ attempts: (results || []).map(serialize) }, 200, request);
  }

  let body;
  try { body = await request.json(); } catch { body = null; }
  const itemId = body && typeof body.itemId === "string" ? body.itemId.trim() : "";
  const answer = body && typeof body.answer === "string" ? body.answer.trim() : "";
  if (!ITEM_RE.test(itemId)) return json({ error: "主题 ID 不合法" }, 400, request);
  if (!answer) return json({ error: "先写一点答案" }, 400, request);
  if (answer.length > MAX_ANSWER) return json({ error: `答案不能超过 ${MAX_ANSWER} 字` }, 413, request);

  const id = "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  await env.ANALYTICS
    .prepare("INSERT INTO study_attempts (id, item_id, answer, created_at) VALUES (?, ?, ?, ?)")
    .bind(id, itemId, answer, Date.now())
    .run();
  const row = await env.ANALYTICS.prepare("SELECT * FROM study_attempts WHERE id = ?").bind(id).first();
  return json({ attempt: serialize(row) }, 201, request);
}
