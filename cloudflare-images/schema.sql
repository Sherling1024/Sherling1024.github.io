CREATE TABLE IF NOT EXISTS pageviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pageviews_day ON pageviews(day);
CREATE INDEX IF NOT EXISTS idx_pageviews_day_path ON pageviews(day, path);
CREATE TABLE IF NOT EXISTS visitors (
  day TEXT NOT NULL,
  visitor TEXT NOT NULL,
  path TEXT NOT NULL,
  ts INTEGER NOT NULL,
  PRIMARY KEY (day, visitor, path)
);
CREATE INDEX IF NOT EXISTS idx_visitors_day_path ON visitors(day, path);

-- 匿名访客画像（v3.22）：由浏览器 localStorage 的随机 vid 区分访客；
-- 只存 Cloudflare 边缘推导的地区与 UA 归类，不存原始 IP / 完整 User-Agent。
CREATE TABLE IF NOT EXISTS visitor_profiles (
  vid TEXT PRIMARY KEY,
  first_seen INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  visits INTEGER NOT NULL DEFAULT 0,
  country TEXT NOT NULL DEFAULT '',
  region TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  browser TEXT NOT NULL DEFAULT '',
  os TEXT NOT NULL DEFAULT '',
  device TEXT NOT NULL DEFAULT '',
  last_path TEXT NOT NULL DEFAULT '',
  last_day TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_visitor_profiles_last_seen ON visitor_profiles(last_seen DESC);
CREATE TABLE IF NOT EXISTS visitor_hits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vid TEXT NOT NULL,
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_visitor_hits_vid_ts ON visitor_hits(vid, ts DESC);
CREATE INDEX IF NOT EXISTS idx_visitor_hits_ts ON visitor_hits(ts DESC);

-- 签名点赞（v4.7）：每人每天对每条签名最多一赞；不存原始 IP / UA。
CREATE TABLE IF NOT EXISTS signature_likes (
  sig_id TEXT NOT NULL,
  day TEXT NOT NULL,
  visitor TEXT NOT NULL,
  ts INTEGER NOT NULL,
  PRIMARY KEY (sig_id, day, visitor)
);
CREATE INDEX IF NOT EXISTS idx_signature_likes_sig ON signature_likes(sig_id);

-- 计划 07 学习作答（v4.2）：只存答案与 AI 批改结果，原始 IP/UA 不落库。
CREATE TABLE IF NOT EXISTS study_attempts (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL,
  answer TEXT NOT NULL,
  grade TEXT,
  model TEXT,
  created_at INTEGER NOT NULL,
  graded_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_study_attempts_item_created ON study_attempts(item_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_study_attempts_created ON study_attempts(created_at DESC);

-- 最近浏览（v4.3）：站主用 token 跨设备记为 owner；普通访客用 localStorage 随机 vid。
CREATE TABLE IF NOT EXISTS recent_visits (
  identity TEXT NOT NULL,
  path TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL,
  PRIMARY KEY (identity, path)
);
CREATE INDEX IF NOT EXISTS idx_recent_visits_identity_ts ON recent_visits(identity, ts DESC);

-- 计划 03 / 05 组内访问（v4.4）：独立访问码只存哈希；状态只存 D1，二进制存私有 R2。
CREATE TABLE IF NOT EXISTS group_tokens (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'read' CHECK(role IN ('read', 'write')),
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS group_docs (
  name TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL
);

-- 旅行日志（v4.9）：公开粗层写 GitHub（src/data/travel-log.json）；
-- 私密细层只存 D1，仅站主与持独立访问码的人可读。
CREATE TABLE IF NOT EXISTS travel_tokens (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS travel_logs (
  id TEXT PRIMARY KEY,
  ts INTEGER NOT NULL,
  lat REAL NOT NULL,
  lon REAL NOT NULL,
  accuracy REAL NOT NULL DEFAULT 0,
  address TEXT NOT NULL DEFAULT '',
  province TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  district TEXT NOT NULL DEFAULT '',
  road TEXT NOT NULL DEFAULT '',
  poi TEXT NOT NULL DEFAULT '',
  public_place TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT '',
  images TEXT NOT NULL DEFAULT '[]'
);
CREATE INDEX IF NOT EXISTS idx_travel_logs_ts ON travel_logs(ts DESC);
