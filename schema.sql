-- Cloudflare D1 schema for 男人们的秘密花园 (doomsday-garden)
CREATE TABLE IF NOT EXISTS lounge_state (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL
);

-- Garden v2: additive tables only. Existing lounge_state is retained unchanged.
CREATE TABLE IF NOT EXISTS garden_sessions (token TEXT PRIMARY KEY, member TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS garden_credentials (member TEXT PRIMARY KEY, salt TEXT NOT NULL, pin_hash TEXT NOT NULL, updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS garden_pending_sessions (token TEXT PRIMARY KEY, kind TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS garden_reset_codes (member TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS garden_attempts (key TEXT PRIMARY KEY, bucket INTEGER NOT NULL, count INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS garden_profiles (member TEXT PRIMARY KEY, data TEXT NOT NULL, seen INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS garden_posts (id TEXT PRIMARY KEY, author TEXT, anon_key TEXT UNIQUE, day TEXT NOT NULL, text TEXT NOT NULL, mood TEXT NOT NULL, image TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS garden_posts_author_day ON garden_posts(author,day);
CREATE INDEX IF NOT EXISTS garden_posts_at ON garden_posts(at);
CREATE TABLE IF NOT EXISTS garden_comments (id TEXT PRIMARY KEY, post TEXT NOT NULL, author TEXT NOT NULL, text TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS garden_comments_post ON garden_comments(post);
CREATE TABLE IF NOT EXISTS garden_reactions (post TEXT NOT NULL, member TEXT NOT NULL, emoji TEXT NOT NULL, PRIMARY KEY(post,member,emoji));
CREATE TABLE IF NOT EXISTS garden_events (id TEXT PRIMARY KEY, author TEXT NOT NULL, title TEXT NOT NULL, date TEXT NOT NULL, kind TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS garden_rsvp (event TEXT NOT NULL, member TEXT NOT NULL, PRIMARY KEY(event,member));
CREATE TABLE IF NOT EXISTS garden_availability (member TEXT NOT NULL, date TEXT NOT NULL, PRIMARY KEY(member,date));
CREATE TABLE IF NOT EXISTS garden_memories (id TEXT PRIMARY KEY, author TEXT NOT NULL, text TEXT NOT NULL, image TEXT NOT NULL, opens TEXT NOT NULL, at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS garden_games (id TEXT PRIMARY KEY, host TEXT NOT NULL, guest TEXT, state TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, at INTEGER NOT NULL);
