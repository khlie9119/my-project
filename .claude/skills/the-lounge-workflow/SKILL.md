---
name: the-lounge-workflow
description: Use this skill whenever working on 男人们的秘密花园 (khlie9119/my-project) to sync upstream main, create a feature branch on your fork, protect Cloudflare Workers/D1 config, preserve existing features, push the branch only, and stop for khlie9119's PR approval.
---

# 男人们的秘密花园 (The Lounge) Collaboration Workflow

Read and strictly follow **`SKILL.md`**, **`AGENTS.md`**, and **`HANDOFF.md`** before making any edits to `https://github.com/khlie9119/my-project`.

## Non-Negotiable Rules
1. **Never commit, push, force-push, or merge directly to `main`.**
2. **Fork + Feature Branch + PR:** Friends/contributors work on their own Fork and a `<your-name>/<short-topic>` branch off latest upstream `main`.
3. **Never deploy manually to Cloudflare** or create separate copies. Production (`https://doomsday-garden.lierencekh.workers.dev/`) auto-deploys when `khlie9119` merges an approved PR into `main`.
4. **Never commit secrets** (passwords, `LOUNGE_PASSCODE`, API keys, tokens, private emails).
5. **Cloudflare Workers & D1 red lines:**
   - Keep `wrangler.jsonc` intact (`"previews": {}`, `"main": "src/worker.js"`, `"assets.binding": "ASSETS"`, `"run_worker_first": ["/api/*"]`).
   - Do **not** add a fake or placeholder `database_id` to `wrangler.jsonc`.
   - Keep D1 binding variable name as `DB` and preserve `localStorage` fallback when D1 is unbound or opened via `file://`.
6. **Preserve existing features & theme:** Cyber-Lounge dark neon-glass theme (mobile + desktop), bilingual `tr(zh, en)`, avatar customizer + `256x256` photo auto-crop, inline SVG emblem, 6-scene lady walker (`女神的休闲时光`), cloud sync pill, passcode modal, and conflict merge.

## Exact Sequence
1. Sync latest `main`: `git checkout main && git pull upstream main` (or `origin main` for the repo owner).
2. Create branch: `git checkout -b <your-name>/<short-topic>`.
3. Edit only requested files, verify syntax (or note if Node.js is unavailable) and preview `index.html` in a browser.
4. After user confirms, commit and push **your branch only**:
   ```bash
   git status
   git add .
   git commit -m "<clear summary of change>"
   git push -u origin <your-name>/<short-topic>
   ```
5. Hand off with: (a) summary of changed files/features, (b) PR target (`base: khlie9119/my-project main`, `head: <fork branch>`), and (c) reminder to wait for `Workers Builds: doomsday-garden` green check, Preview URL test, and `khlie9119`'s approval before merge.
