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
