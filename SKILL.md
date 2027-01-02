---
name: the-lounge-collab-workflow
description: Strict GitHub Fork/PR + Cloudflare Workers/D1 collaboration workflow for 男人们的秘密花园 (khlie9119/my-project). Read and follow this whenever editing, reviewing, committing, or proposing updates in Claude Code, Codex, Antigravity, Cursor, or any other AI coding tool.
---

# 男人们的秘密花园 (The Lounge) — Collaboration Workflow Skill

This repository is the **single source of truth** for **男人们的秘密花园** (`khlie9119/my-project`).

- **Upstream GitHub Repo:** `https://github.com/khlie9119/my-project` (public)
- **Live Site (`main`):** `https://doomsday-garden.lierencekh.workers.dev/` (auto-deployed via Cloudflare Workers project `doomsday-garden`)
- **Frontend Entry:** `index.html` (standalone HTML/CSS/JS; no build step required)
- **Backend API & DB:** `src/worker.js` (`/api/*`) + `schema.sql` (Cloudflare D1 binding name: `DB`)
- **Reviewer / Approver:** `khlie9119` (KH)

---

## 1. Non-Negotiable Rules
1. **Never commit, push, force-push, or merge directly to `main`.** `main` is protected by branch protection rules (PR required, approval required, required Cloudflare check).
2. **Fork + Feature Branch + PR workflow for contributors.** If you do not have direct push access (or are a friend contributing), work only inside your **own Fork** and a dedicated feature branch named `<your-name>/<short-topic>` (e.g., `jason/add-emoji-picker`, `vernon/fix-mobile-layout`).
3. **Never manually deploy to Cloudflare** or create competing Cloudflare copies. Production updates **automatically** when `khlie9119` approves and merges a Pull Request into `main`.
4. **Never commit secrets.** This is a **public** repository — never hardcode or commit passwords, circle passcodes (`LOUNGE_PASSCODE`), API keys, tokens, or private emails.
5. **Never delete or break** `wrangler.jsonc`, `.assetsignore`, `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, `HANDOFF.md`, `CONTRIBUTING.md`, or `.github/pull_request_template.md` unless explicitly instructed by `khlie9119`.
6. **Always stop at opening/sharing a Pull Request targeting `main`** and wait for `khlie9119`'s review and approval.

---

## 2. Cloudflare Workers & D1 Red Lines
- **Keep `wrangler.jsonc` intact:** preserve `"previews": {}`, `"main": "src/worker.js"`, `"assets.binding": "ASSETS"`, and `"assets.run_worker_first": ["/api/*"]`.
- **Never add a fake or placeholder `database_id` to `wrangler.jsonc`** — it breaks Cloudflare PR preview builds.
- **Keep the D1 binding variable name as `DB`** (`src/worker.js` expects `env.DB`). The verified real production D1 binding is declared at the top level of `wrangler.jsonc` (owner-approved V2). Preserve it; never substitute a guessed ID. Keep Preview isolated (currently empty `previews: {}`, demo-only); add only a separate test database with explicit owner approval.
- **Preserve graceful `localStorage` fallback** in `index.html` when opened directly via `file://` or when D1 is not bound.

---

## 3. Preserve Existing Features & Style
When modifying `index.html`, keep all existing features and design language intact unless explicitly asked to change them:
- **Theme & layout:** Cyber-Lounge dark neon-glass theme (`#060b16` base, radial auroras, micro-grid, glassmorphic cards, floating pill dock tabs), responsive on both **mobile and desktop**.
- **Bilingual convention:** keep Chinese / English labels consistent with `tr(zh, en)`.
- **Core features:** `男人们的秘密花园` branding, circle/feed/comments/planner/hobby/outing features, cartoon avatar customizer + `256x256` photo auto-crop (`cropAvatarPhoto()`), inline neon-framed SVG emblem, 6-scene glamorous lady walker (`女神的休闲时光`), topbar cloud sync pill, passcode unlock modal, and optimistic conflict merge (`currentMemberId`, `activeTab`, `language` stay device-local).

---

## 4. Step-by-Step Workflow (Every Update)

### Step 1: Read rules & sync latest upstream `main`
Before making ANY edit, read `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, and `HANDOFF.md` (if present).

If you haven't cloned yet (recommended **Fork** flow for friends):
1. Open `https://github.com/khlie9119/my-project` and click **Fork**.
2. Clone **your fork** locally:
   ```bash
   git clone https://github.com/<your-github-username>/my-project.git
   cd my-project
   git remote add upstream https://github.com/khlie9119/my-project.git
   ```

Sync latest `main` before starting:
```bash
git checkout main
git pull upstream main   # or: git pull origin main (if working directly on owner's repo)
```

### Step 2: Create a feature branch
```bash
git checkout -b <your-name>/<short-topic>
```

### Step 3: Edit focused files & self-check
- Keep changes focused on the user's request; avoid deleting unrelated CSS/JS blocks.
- Verify `index.html` opens cleanly in a browser with no broken layout or console errors.
- Check JS / Worker syntax locally if Node.js or `wrangler` is installed; if not installed, state clearly that syntax verification should be confirmed in Cloudflare build logs.

### Step 4: Commit & push your branch ONLY
Confirm the user approves the changes, then:
```bash
git status
git add .
git commit -m "<clear summary of what changed>"
git push -u origin <your-name>/<short-topic>
```

### Step 5: Hand off for Pull Request & approval
After pushing, give the user:
1. A short summary of **which files and features changed**.
2. The exact **Pull Request (PR) target**:
   - **Base repository / branch:** `khlie9119/my-project` → `main`
   - **Head repository / branch:** your fork → `<your-name>/<short-topic>`
   - Fill out `.github/pull_request_template.md`.
3. A reminder to wait for the Cloudflare check **`Workers Builds: doomsday-garden`** to turn green (`✓`) and test the **Preview URL**, then **stop and wait for `khlie9119` to review, approve, and merge**. Once merged, Cloudflare automatically updates `https://doomsday-garden.lierencekh.workers.dev/`.

---

## Quick Prompt for Friends
> 先读取仓库里的 `SKILL.md`（和 `AGENTS.md` / `HANDOFF.md`），严格按里面的 Fork + 分支 + PR 规则和 Cloudflare D1 红线，协助我修改「男人们的秘密花园」。
