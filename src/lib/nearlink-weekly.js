// 星闪组会周报：加密与数据工具（浏览器 / Node 通用，无 DOM 依赖）。

export const PBKDF2_ITERATIONS = 210000;
const AAD = "sherling-nearlink-weekly:v1";
const FILE_AAD = "sherling-nearlink-weekly-file:v1";
export const MAX_ATTACHMENT_BYTES = 50 * 1024 * 1024;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function randomBytes(length) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

export function toBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function fromBase64(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function deriveKey(token, salt, iterations = PBKDF2_ITERATIONS) {
  const base = await crypto.subtle.importKey(
    "raw",
    encoder.encode(token),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: typeof salt === "string" ? fromBase64(salt) : salt,
      iterations,
      hash: "SHA-256",
    },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function sealState(data, key, salt, iterations = PBKDF2_ITERATIONS) {
  const iv = randomBytes(12);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(AAD) },
    key,
    encoder.encode(JSON.stringify(data)),
  );
  return {
    v: 1,
    alg: "PBKDF2-SHA256/AES-256-GCM",
    iter: iterations,
    salt: typeof salt === "string" ? salt : toBase64(salt),
    iv: toBase64(iv),
    ct: toBase64(new Uint8Array(ciphertext)),
  };
}

export async function openEnvelope(envelope, key) {
  const plain = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: fromBase64(envelope.iv),
      additionalData: encoder.encode(AAD),
    },
    key,
    fromBase64(envelope.ct),
  );
  return JSON.parse(decoder.decode(plain));
}

// 附件用随机密钥单独加密；密钥、文件名、路径都保存在已加密的周报状态里。
export async function sealAttachment(bytes) {
  const rawKey = randomBytes(32);
  const iv = randomBytes(12);
  const key = await crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(FILE_AAD) },
    key,
    bytes,
  );
  return {
    key: toBase64(rawKey),
    iv: toBase64(iv),
    bytes: new Uint8Array(ciphertext),
  };
}

export async function openAttachment(bytes, attachment) {
  const key = await crypto.subtle.importKey(
    "raw",
    fromBase64(attachment.key),
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  const plain = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: fromBase64(attachment.iv),
      additionalData: encoder.encode(FILE_AAD),
    },
    key,
    bytes,
  );
  return new Uint8Array(plain);
}

function normalizeAttachment(value) {
  if (!value || typeof value !== "object") return null;
  const name = String(value.name || "");
  const path = String(value.path || "");
  const key = String(value.key || "");
  const iv = String(value.iv || "");
  if (!name || !path || !key || !iv) return null;
  return {
    name,
    path,
    size: Number(value.size) || 0,
    key,
    iv,
    uploadedAt: Number(value.uploadedAt) || 0,
  };
}

function blankEntry() {
  return {
    progress: "",
    blockers: "",
    next: "",
    reported: false,
    attachment: null,
    archivedAt: 0,
    updatedAt: 0,
  };
}

// 星闪随记：独立于站内「随想」，只存在加密周报状态里。删除用 deleted 墓碑保留，避免合并时复活。
function normalizeNote(value) {
  if (!value || typeof value !== "object") return null;
  const id = String(value.id || "").trim();
  if (!id) return null;
  const deleted = !!value.deleted;
  const text = String(value.text || "");
  if (!deleted && !text.trim()) return null;
  const createdAt = Number(value.createdAt) || 0;
  const updatedAt = Number(value.updatedAt) || createdAt;
  const week = /^\d{4}-\d{2}-\d{2}$/.test(String(value.week || "")) ? String(value.week) : "";
  const archivedAt = Number(value.archivedAt) || 0;
  return deleted
    ? { id, text: "", createdAt, updatedAt, week, archivedAt, deleted: true }
    : { id, text, createdAt, updatedAt, week, archivedAt };
}

function normalizeNotes(value) {
  const map = new Map();
  if (Array.isArray(value)) {
    for (const item of value) {
      const note = normalizeNote(item);
      if (!note) continue;
      const prev = map.get(note.id);
      if (!prev || note.updatedAt >= prev.updatedAt) map.set(note.id, note);
    }
  }
  return [...map.values()].sort(
    (a, b) => (b.createdAt || 0) - (a.createdAt || 0) || (b.updatedAt || 0) - (a.updatedAt || 0),
  );
}

export function normalizeState(raw) {
  const source = raw && typeof raw === "object" && raw.entries && typeof raw.entries === "object"
    ? raw.entries
    : {};
  const entries = {};
  for (const [key, value] of Object.entries(source)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !value || typeof value !== "object") continue;
    entries[key] = {
      progress: String(value.progress || ""),
      blockers: String(value.blockers || ""),
      next: String(value.next || ""),
      reported: !!value.reported,
      attachment: normalizeAttachment(value.attachment),
      archivedAt: Number(value.archivedAt) || 0,
      updatedAt: Number(value.updatedAt) || 0,
    };
  }
  return { entries, notes: normalizeNotes(raw && raw.notes) };
}

export function mergeStates(local, remote) {
  const a = normalizeState(local);
  const b = normalizeState(remote);
  const entries = {};
  const keys = new Set([...Object.keys(a.entries), ...Object.keys(b.entries)]);
  for (const key of keys) {
    const x = a.entries[key];
    const y = b.entries[key];
    if (!x) entries[key] = y;
    else if (!y) entries[key] = x;
    else entries[key] = (x.updatedAt || 0) >= (y.updatedAt || 0) ? x : y;
  }
  const notes = new Map();
  for (const note of [...a.notes, ...b.notes]) {
    const prev = notes.get(note.id);
    if (!prev || note.updatedAt >= prev.updatedAt) notes.set(note.id, note);
  }
  return {
    entries,
    notes: [...notes.values()].sort(
      (a2, b2) => (b2.createdAt || 0) - (a2.createdAt || 0) || (b2.updatedAt || 0) - (a2.updatedAt || 0),
    ),
  };
}

export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// 下一次（或今天尚未结束的）组会日期：周三 15:00/15:30 开始，约 40 分钟；
// 过期点按站主选定规则：组会当天周三 23:59 之后算下一周。
export function weekKey(now = new Date()) {
  const day = now.getDay(); // 0 = 周日
  const wednesday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  wednesday.setDate(wednesday.getDate() + ((3 - day + 7) % 7));
  const cutoff = new Date(wednesday);
  cutoff.setHours(23, 59, 59, 999);
  if (now > cutoff) wednesday.setDate(wednesday.getDate() + 7);
  return dateKey(wednesday);
}

export function isWeekExpired(key, now = new Date()) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(key || "")) && String(key) < weekKey(now);
}

export function formatMeetingDate(key, withWeekday = true) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key || "");
  if (!match) return key || "";
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const weekday = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][date.getDay()];
  return `${date.getMonth() + 1}月${date.getDate()}日${withWeekday ? "（" + weekday + "）" : ""}`;
}

export { blankEntry };
