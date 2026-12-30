-- Cloudflare D1 schema for 男人们的秘密花园 (doomsday-garden)
CREATE TABLE IF NOT EXISTS lounge_state (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL
);
