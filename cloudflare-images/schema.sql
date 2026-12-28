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
