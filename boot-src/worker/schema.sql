-- Boot by Zeroing: the anonymous learning database (Cloudflare D1, free tier).
-- Only runs a founder chose to share. No names, emails or phone numbers are ever stored.
CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY,
  created TEXT NOT NULL,
  domain TEXT,            -- the brand's public website domain, e.g. example.in
  category TEXT,          -- e.g. skincare, apparel, food
  city_tier TEXT,         -- metro, tier 2, tier 3, rural, online-only
  goal TEXT,              -- the 90-day goal the founder picked
  high_findings INTEGER,  -- how many high-risk findings the check returned
  medium_findings INTEGER,
  claim_types TEXT,       -- which kinds of claims were flagged, separated by |
  keyword_seed TEXT,      -- the seed word the founder searched
  delete_token TEXT NOT NULL  -- lets the founder delete this row any time
);
CREATE INDEX IF NOT EXISTS runs_category ON runs(category);

-- Anonymous usage counts: which tool ran and its overall result, per day. Nothing else.
CREATE TABLE IF NOT EXISTS usage (
  day TEXT NOT NULL,      -- YYYY-MM-DD
  tool TEXT NOT NULL,     -- product, check, read, keywords, compare
  result TEXT NOT NULL,   -- e.g. strong, unclear, not_yet, no_fit, ok, error
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, tool, result)
);
