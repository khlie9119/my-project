# 男人们的秘密花园 · The Lounge

A private clubhouse for eight friends. 不必天天见面，不必事事回应；生活再忙，这里永远有你的位置。

- **Production:** https://doomsday-garden.lierencekh.workers.dev/
- **Source of truth:** approved `main` branch, automatically deployed by Cloudflare Workers Builds.
- **Access:** eight fixed accounts, no public registration. First login requires a temporary six-digit PIN and mandatory personal PIN setup. KH can issue an expiring, single-use recovery code.

## V2 features
- Responsive animated clubhouse, customizable avatars, daylight/night and rain ambience.
- One collapsible card per member for current Malaysia calendar-week updates; up to three standard posts per member per day, one image each.
- A weekly anonymous text post, reactions and comments.
- 30-day logical archive with explicit name/content search and pagination; time capsules.
- Presence, hobby list, outing planner and lightweight games, including two-player turn-based tanks.
- Empty on first use: no fabricated statuses, comments or online friends.

## Project structure
| Path | Purpose |
| --- | --- |
| `index.html`, `garden.css`, `garden.js` | Static client; no build step |
| `src/worker.js` | Authenticated API, sessions, post limits, D1 access |
| `schema.sql` | Additive database schema; existing legacy data is retained |
| `src/legacy.html` | Historical V1 source; excluded from deployed assets |
| `src/tests/` | Local Node/SQLite adapter and smoke tests |
| `wrangler.jsonc`, `.assetsignore` | Worker/asset/preview configuration; preserve these |

## Setup and tests
Open `index.html` locally to use isolated demo mode. With Node 24:

```sh
node --check garden.js
node --check src/worker.js
node src/tests/api-test.mjs
node src/tests/render-smoke.mjs
node src/tests/dev-server.mjs
```

The dev server uses an ephemeral in-memory database with randomly generated test-only PINs. Production binds the existing `doomsday` D1 database as `DB` in Wrangler configuration, plus Worker runtime Secrets `LOUNGE_MEMBER_PINS` and `LOUNGE_AUTH_KEY`. Keep all values outside Git; the empty `previews` block intentionally leaves previews in local demonstration mode unless an isolated test database and test-only credentials are configured. Production starts with no fake posts and fails closed if credentials or DB are missing.

## Contribution workflow
Follow [SKILL.md](./SKILL.md), [AGENTS.md](./AGENTS.md), [CONTRIBUTING.md](./CONTRIBUTING.md) and [HANDOFF.md](./HANDOFF.md). Contributors use a fork and feature branch; owner uses a feature branch. PR to `main`, confirm the Cloudflare Workers Builds status and test Preview, then KH approves the merge. Never directly push to main or manually deploy code.
