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

## 3. Next Steps to Finish Cloud Sync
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
