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

-- Reviews, ratings and complaints (category criteria in scores, reviewer context in ctx)
CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, item TEXT NOT NULL, kind TEXT NOT NULL, stars INTEGER, scores TEXT, body TEXT NOT NULL, name TEXT, role TEXT, status TEXT NOT NULL DEFAULT 'shown', flags TEXT, helpful INTEGER DEFAULT 0, reply TEXT, ip_hash TEXT, created TEXT NOT NULL, cat TEXT, ctx TEXT);
CREATE INDEX IF NOT EXISTS reviews_cat ON reviews(cat, status);
CREATE INDEX IF NOT EXISTS reviews_item ON reviews(item, status);
-- Anonymous first-visit answers, kept as monthly totals
CREATE TABLE IF NOT EXISTS intake (id INTEGER PRIMARY KEY AUTOINCREMENT, month TEXT NOT NULL, who TEXT, wants TEXT, cats TEXT, budget TEXT, lang TEXT, city_tier TEXT, created TEXT NOT NULL);
-- Brands shoppers suggest, read by a person before anything is added
CREATE TABLE IF NOT EXISTS suggestions (id INTEGER PRIMARY KEY AUTOINCREMENT, brand TEXT, url TEXT, why TEXT, ip_hash TEXT, status TEXT DEFAULT 'new', created TEXT, more TEXT, email TEXT, phone TEXT); -- more: a brand's own answers; email and phone are sealed
-- Brand appeals. contact is optional and deleted when the appeal is closed ("Done" on the desk).
CREATE TABLE IF NOT EXISTS appeals (id INTEGER PRIMARY KEY AUTOINCREMENT, url TEXT, what TEXT, contact TEXT, ip_hash TEXT, status TEXT DEFAULT 'new', outcome TEXT, created TEXT);
-- Daily per-connection limit for brand-pages lookups (scrambled, changes daily)
CREATE TABLE IF NOT EXISTS ratelimit (day TEXT, ip TEXT, n INTEGER DEFAULT 0, PRIMARY KEY (day, ip));
-- Brand site verification for replies: one row per (site, device key); only the key's hash is stored
CREATE TABLE IF NOT EXISTS verify (code TEXT PRIMARY KEY, host TEXT NOT NULL, owner TEXT NOT NULL, verified INTEGER DEFAULT 0, created TEXT, checked TEXT);
CREATE INDEX IF NOT EXISTS verify_host ON verify(host, owner);
-- Accounts: no password. Email and phone are sealed when the engine has its key; eh is a scrambled email, only for finding the account at sign-in.
CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, kind TEXT NOT NULL, name TEXT, site TEXT, code_hash TEXT NOT NULL, created TEXT NOT NULL, seen TEXT, email TEXT, phone TEXT, news INTEGER DEFAULT 0, staff INTEGER DEFAULT 0, eh TEXT, verified INTEGER DEFAULT 0);
CREATE UNIQUE INDEX IF NOT EXISTS accounts_code ON accounts(code_hash);
CREATE INDEX IF NOT EXISTS accounts_eh ON accounts(eh);
-- One-time sign-in codes, scrambled, kept an hour at most
CREATE TABLE IF NOT EXISTS otps (eh TEXT PRIMARY KEY, code TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, proof TEXT);
CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, account TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_account ON sessions(account);
-- How many of the free checks a device has used (a scrambled random ID, not the person)
CREATE TABLE IF NOT EXISTS freeuse (device TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, day TEXT);

-- Creators who add themselves, brands' briefs, and who is interested. Contact details stay in accounts and are never listed.
CREATE TABLE IF NOT EXISTS creators (account TEXT PRIMARY KEY, handle TEXT NOT NULL, platform TEXT NOT NULL, cats TEXT, city TEXT, langs TEXT, band TEXT, takes TEXT, rate INTEGER, about TEXT, code TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS briefs (id INTEGER PRIMARY KEY AUTOINCREMENT, account TEXT NOT NULL, brand TEXT NOT NULL, site TEXT NOT NULL, title TEXT NOT NULL, need TEXT NOT NULL, cat TEXT, city TEXT, lang TEXT, pay TEXT NOT NULL, amount INTEGER, until TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS interest (brief INTEGER NOT NULL, creator TEXT NOT NULL, note TEXT, created TEXT NOT NULL, PRIMARY KEY (brief, creator));

-- The maker desk: workshops that add themselves, what brands need made, and the terms workshops answer with.
CREATE TABLE IF NOT EXISTS workshops (account TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, link TEXT NOT NULL, crafts TEXT, city TEXT, moq TEXT, lead INTEGER, sample INTEGER, licence TEXT, about TEXT, code TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS jobs (id INTEGER PRIMARY KEY AUTOINCREMENT, account TEXT NOT NULL, brand TEXT NOT NULL, site TEXT NOT NULL, title TEXT NOT NULL, need TEXT NOT NULL, craft TEXT NOT NULL, qty TEXT NOT NULL, budget INTEGER, by_date TEXT, named INTEGER NOT NULL DEFAULT 0, until TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS quotes (job INTEGER NOT NULL, workshop TEXT NOT NULL, moq TEXT NOT NULL, lead INTEGER NOT NULL, sample INTEGER NOT NULL, price INTEGER, note TEXT, created TEXT NOT NULL, PRIMARY KEY (job, workshop));
-- The help desk: private reports followed with a code, and the support group.
CREATE TABLE IF NOT EXISTS tickets (code TEXT PRIMARY KEY, kind TEXT NOT NULL, about TEXT, status TEXT NOT NULL DEFAULT 'open', created TEXT NOT NULL, touched TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS ticketnotes (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, side TEXT NOT NULL, text TEXT NOT NULL, created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS asks (id INTEGER PRIMARY KEY AUTOINCREMENT, account TEXT NOT NULL, name TEXT, role TEXT, topic TEXT NOT NULL, title TEXT NOT NULL, text TEXT NOT NULL, helped INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'live', created TEXT NOT NULL, touched TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS replies (id INTEGER PRIMARY KEY AUTOINCREMENT, ask INTEGER NOT NULL, account TEXT NOT NULL, name TEXT, role TEXT, text TEXT NOT NULL, helped INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'live', created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS marks (account TEXT NOT NULL, item TEXT NOT NULL, kind TEXT NOT NULL, PRIMARY KEY (account, item, kind));
CREATE INDEX IF NOT EXISTS ticketnotes_code ON ticketnotes(code);
CREATE INDEX IF NOT EXISTS replies_ask ON replies(ask);
-- "I'd buy this here" in the Zeroing app: a number for each thing and country. Nothing about the person.
CREATE TABLE IF NOT EXISTS wants (item TEXT NOT NULL, country TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, last TEXT, PRIMARY KEY (item, country));
-- Lists people share by name, and things people check (a product page and a number, never who checked it).
CREATE TABLE IF NOT EXISTS plists (id TEXT PRIMARY KEY, account TEXT NOT NULL, by TEXT, title TEXT NOT NULL, note TEXT, items TEXT NOT NULL, follows INTEGER NOT NULL DEFAULT 0, reports INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'live', created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS checked (k TEXT PRIMARY KEY, url TEXT NOT NULL, name TEXT NOT NULL, brand TEXT, price INTEGER, image TEXT, told TEXT, n INTEGER NOT NULL DEFAULT 1, first TEXT, last TEXT);
-- Things makers add themselves. data is their latest version; up is the version people see, kept while a change waits; out is "sold out".
CREATE TABLE IF NOT EXISTS listings (id TEXT PRIMARY KEY, account TEXT NOT NULL, brand TEXT, url TEXT, data TEXT NOT NULL, proven INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'draft', note TEXT, created TEXT NOT NULL, updated TEXT NOT NULL, up TEXT, out INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS listings_who ON listings(account);
CREATE TABLE IF NOT EXISTS shots (id TEXT PRIMARY KEY, account TEXT NOT NULL, type TEXT NOT NULL, data BLOB NOT NULL, created TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS shots_who ON shots(account);
-- What people tell us from the app, kept a year at most. An email only when they want an answer.
CREATE TABLE IF NOT EXISTS tells (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, body TEXT NOT NULL, email TEXT, page TEXT, country TEXT, created TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0);
-- The team's desk (src/desk.js): who opened a contact, hid a review or said yes to a listing, and when. A maker's own price changes are here too.
CREATE TABLE IF NOT EXISTS logbook (id INTEGER PRIMARY KEY AUTOINCREMENT, who TEXT NOT NULL, did TEXT NOT NULL, item TEXT NOT NULL, note TEXT, created TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS logbook_item ON logbook(item, did);
CREATE TABLE IF NOT EXISTS deskstate (k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS bought (account TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, back TEXT, warr TEXT, back_sent TEXT, warr_sent TEXT, updated TEXT NOT NULL, PRIMARY KEY (account, id));
