# Project Handoff — 男人们的秘密花园 (`khlie9119/my-project`)

> Read `AGENTS.md` (or `CLAUDE.md` / `SKILL.md`) first, then use this file for current status and next steps.

## 1. Repository & Account Rules
- **Remote repo:** `https://github.com/khlie9119/my-project.git` (public)
- **Local folder:** `C:\Users\lieli\Documents\my-project`
- **Git identity (LOCAL ONLY):** Always keep `--local` `user.name` as `khlie9119` and `user.email` as `lierencekh@gmail.com`. Do **not** modify `--global` git config or mix with any work/company Git account.
- **Branch workflow:** Always work on a feature branch (`kh/<topic>`) off `main`, open a Pull Request, wait for Cloudflare Preview check (`Workers Builds: doomsday-garden`) to pass, then merge to `main`. `main` is protected by a classic branch protection rule (PR required, 1 approval, required status check).
- **Working across 2 PCs:** Pull/fetch before editing; commit & push before switching computers.

## 2. Current State (as of 2026-12-30)
- **Live baseline (merged to `main` via PR #1):**
  - Rebranded `The Lounge` -> `男人们的秘密花园`, hero eyebrow -> `你安心的避风港`.
  - Cyber-Lounge dark neon-glass theme (`#060b16` base, radial auroras, micro-grid, glassmorphic cards, floating pill dock tabs, signal-card feed stripes, circular glowing avatars).
  - Replaced broken `/nayuta.png` on Jason (`DEV`) with an inline neon-framed SVG emblem.
  - Mature glamorous lady walker (`女神的休闲时光`) with 6 scenes (`badminton`, `food`, `fish`, `sleep`, `tea`, `chess`) and periodic winking.
  - Cartoon avatar customizer (`hairStyle`, `accessory`, `expression`, colors) + photo upload with automatic `256x256` square center crop (`cropAvatarPhoto()`).
  - Cloudflare Workers config (`wrangler.jsonc`) with `"previews": {}` so PR preview builds pass.
- **Current feature branch (`kh/cloudflare-d1-sync` — committed locally, ready to push & PR):**
  - `src/worker.js`: Cloudflare Worker API (`/api/status`, `/api/state` `GET`/`PUT`), auto-creates D1 table on first request, optimistic concurrency (`409` conflict response), 1.8 MB payload limit, optional secret `LOUNGE_PASSCODE` (`x-lounge-passcode` header).
  - `schema.sql`: D1 table schema (`lounge_state`).
  - `wrangler.jsonc`: Configured `"main": "src/worker.js"`, `"assets.binding": "ASSETS"`, `"assets.run_worker_first": ["/api/*"]`, keeping `"previews": {}`. Deliberately omits hardcoded `database_id` so PR Preview builds do not fail before D1 is bound.
  - `.assetsignore`: Excludes `.git`, `.github`, `.claude`, docs, `wrangler.jsonc`, `.assetsignore`, `schema.sql`, `src`, and `HANDOFF.md`.
  - `index.html`: Added topbar cloud sync pill (`云端同步` / `本地模式` / `输入暗号` / `同步中` / `待重试`), 12s auto-polling + focus sync, debounced `PUT /api/state` on save, conflict merge (preserving each device's own `currentMemberId`, `activeTab`, `language`), and optional passcode modal. Falls back cleanly to `localStorage` when opened via `file://` or when D1 is not bound.

## 3. Historical V1 Cloud Sync Setup (superseded by V2 release notes)
1. **Push & merge `kh/cloudflare-d1-sync`:**
   - Push via GitHub Desktop (`Publish branch`) or terminal (`git push -u origin kh/cloudflare-d1-sync`).
   - Open PR to `main`, verify `Workers Builds: doomsday-garden` passes, then merge.
   - *(Note: Node.js was not installed on this PC during editing, so check JS/Worker syntax in Cloudflare build logs or after installing Node.js.)*
2. **Bind Cloudflare D1 Database (one-time setup):**
   - In Cloudflare Dashboard: **Storage & Databases -> D1 SQL Database -> Create database** (e.g., `lounge-db`).
   - In **Workers & Pages -> `doomsday-garden` -> Settings -> Bindings -> Add -> D1 database**:
     - Variable name: **`DB`** (exact name expected by `src/worker.js`)
     - Database: `lounge-db`
   - Redeploy / visit the site. `/api/status` auto-creates `lounge_state` on first hit, and the topbar pill turns green (**云端同步**).
3. **(Recommended) Set Circle Passcode:**
   - In **`doomsday-garden` -> Settings -> Variables and Secrets -> Add**:
     - Type: **Secret**
     - Name: **`LOUNGE_PASSCODE`**
     - Value: private passcode shared only with friends.
   - Friends enter it once per device to unlock shared cloud sync.

## 4. Key Architecture Notes for AI Agents
- Keep all existing features intact when editing `index.html` (avoid deleting unrelated CSS/JS blocks).
- `src/worker.js` serves `/api/*` first; everything else falls through to `env.ASSETS.fetch(request)`.
- Do **not** add a fake or placeholder `database_id` to `wrangler.jsonc` — it breaks Cloudflare PR preview builds.
- Never commit secrets, passwords, or passcodes into the repo.

## 5. Garden V2 (feature branch; owner approved for PR, awaiting merge)
- New entry point: `index.html`, `garden.css`, `garden.js`. CSS clubhouse, device-time scene + optional rain ambience, animated customizable avatars, rotating NPC, weekly collapsible updates, tree hole, crew, planner, hobby list, games, and capsule archive.
- Existing v1 source preserved exactly in `src/legacy.html` (excluded from static assets by existing .assetsignore). Existing `lounge_state` remains unchanged; V2 provides authenticated read-only legacy access via GET /api/state; the UI does not display old status posts/comments. V1 whole-state PUT is disabled to prevent bypassing identity or new limits. Local-only v1 data is not migrated automatically.
- D1 schema is additive: `garden_*` tables auto-created only after configuration on first authentication/API request. No remote migration executed. Preserve the verified production DB binding and isolate Preview settings.
- Before approving a production merge, configure Worker **Secrets** (not plain text): `LOUNGE_MEMBER_PINS` (JSON object mapping joey, kh, vernon, jason, min, chad, yang, mel to eight unique temporary six-digit **strings**) and `LOUNGE_AUTH_KEY` (random ≥32-character key). Set equivalent **separate test secrets and test D1** for PR preview; never point preview at production state. Do not commit any real PIN or key. Old LOUNGE_PASSCODE is not used by V2.
- Auth is checked on every private API using hashed random session cookies (HttpOnly, Secure in HTTPS, SameSite=Strict, 30 days). Login rate limits use 15-minute buckets. Mutations also check Origin. PINs are low entropy; do not reuse personal PINs and rotate if shared. First login requires setting a personal six-digit PIN; initial PIN is disabled after that and the new PIN is stored as a salted HMAC using the Worker secret. PIN changes invalidate other sessions. KH alone can issue an eight-digit one-time recovery code (30 minutes), redeeming it invalidates previous credentials and sessions and requires the user to choose a new PIN. Never log real secrets or reset codes. If KH is locked out and has no signed-in device, a separately reviewed Cloudflare operator recovery is required.
- New posts: per Malaysia day, 3 regular posts per member, one image ≤350k encoded bytes, 300 characters; the homepage groups current Malaysia calendar-week posts in expandable member cards. anonymous text only, once per Malaysia ISO week via secret-derived HMAC, no author returned or stored. A Worker operator with the HMAC key and DB can correlate weekly tokens; anonymity is against fellow members, not a guarantee against infrastructure operators. Do not rotate the HMAC key casually mid-week. Anonymous posts are not included in permanent memories. The archive has a 30-day cutoff (logical filter, never destructive deletion), explicit name/content search and 20-item server-side pagination. Dashboard metadata excludes photo bytes; authenticated photo requests occur only when the card is opened or archive is viewed, with per-session browser-memory caching. Whole-dashboard polling every 60s only while visible/recently active; game-only state every 5s while an active unfinished tank board is open. No per-card expansion API request except images.
- Games: shared, two-player, turn-based tank duel using optimistic D1 updates; fishing/racing/badminton are single-device mini games (not real-time multiplayer). Presence is a 90-second heartbeat, not a guarantee a member is actively looking. Demo mode is separate localStorage only, starts empty (no fabricated posts, comments, moods or online members), and has no real login or sync. Production starts empty and uses only real authenticated updates.
- Local dev harness: run `node src/tests/dev-server.mjs` from repository root (Node 24); uses ephemeral Node SQLite D1 adapter and randomly generated local-only PINs. This is not a Cloudflare runtime or an actual D1 integration test.

### Release readiness (2027-01-03)
- PR #4, `kh/secret-garden-v2` → `main`: Cloudflare preview built successfully. The actual deployed preview login screen, empty dashboard and archive were inspected using isolated local demo mode; real D1-backed production login was not yet tested.
- KH approved release in ChatGPT. A later read-only inspection of Production Settings showed **no runtime secrets and no connected D1 binding** (only static ASSETS). An earlier dashboard-added DB binding was absent after the next Git-integrated main deployment. This is a required runtime setup, not a code build failure.
- Do not attach the production database to an old V1 worker without protecting its legacy API. Deploy the approved V2 via PR merge with the verified top-level D1 configuration and the two encrypted V2 runtime secrets. Confirm GET /api/status reports cloud=true and authReady=true; do not use real member credentials to seed fabricated posts. Keep preview config isolated. Recheck bindings and auth readiness after future Git-triggered deploys.
- UI and API testing in Preview remains recommended before inviting all eight members.

### Production runtime preparation (owner authorized, 2027-01-03)
- Cloudflare D1 inventory confirmed the existing `doomsday` database (24.58 kB at inspection). Preserve it; no new database or manual data edits.
- `wrangler.jsonc` now declares the verified real production D1 binding `DB` at the top level. This avoids the earlier dashboard-only binding being removed on the next Git deployment. `previews: {}` remains intact; previews do not inherit production storage and stay demo-only until separately configured with a test DB. See https://developers.cloudflare.com/workers/previews/configuration/.
- The two required runtime variables were saved as encrypted Production-only Cloudflare Secrets through the owner-authorized dashboard setup. No values are committed; previews do not use production credentials.
- The production release still proceeds by PR #4 merge and Cloudflare Git-triggered build. After deploy, confirm the public health endpoint reports V2 and authReady=true before distributing member-specific temporary PINs.
