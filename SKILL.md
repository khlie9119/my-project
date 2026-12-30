---
name: the-lounge-collab-workflow
description: Strict GitHub + Cloudflare collaboration workflow for The Lounge (khlie9119/my-project). Follow this whenever reading, editing, committing, or proposing updates in Claude Code, Codex, Antigravity, or any other AI coding tool.
---

# The Lounge · 小圈子 — Collaboration Workflow Skill

This repository is the **single source of truth** for **The Lounge · 小圈子**.

- **Official GitHub Repo:** `https://github.com/khlie9119/my-project.git`
- **Live Site (`main`):** Deployed automatically via Cloudflare Workers (configured in `wrangler.jsonc`, project name `doomsday-garden`)
- **Main App File:** `index.html` (standalone HTML/CSS/JS; no build step required)
- **Reviewer / Approver:** `khlie9119` (KH)

## Non-Negotiable Rules
1. **Never commit, push, force-push, or merge directly to `main`.**
2. **Never deploy manually to Cloudflare** or create separate competing Cloudflare sites/copies. Production syncs **automatically** when `khlie9119` approves and merges a Pull Request into `main`.
3. **Never delete or break** `wrangler.jsonc`, `.assetsignore`, `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, `CONTRIBUTING.md`, or `.github/pull_request_template.md` unless explicitly instructed by `khlie9119`.
4. **Keep changes focused** on the requested task. Preserve existing features (including the avatar/Nayuta walker feature and all circle, feed, comment, planner, hobby, and outing features).
5. **Every update requires approval before going live.** Always stop at opening/sharing a Pull Request targeting `main`.

## Step-by-Step Flow (Every Update)

### 1. Start from the latest `main`
If you don't have the repo yet:
```bash
git clone https://github.com/khlie9119/my-project.git
cd my-project
```
*(If you don't have direct push access, **Fork** `khlie9119/my-project` on GitHub first, clone your fork, and open your Pull Request against `khlie9119/my-project` `main`.)*

If you already have it locally:
```bash
git checkout main
git pull origin main
```

### 2. Create your own branch
Use `<your-name>/<short-topic>` (for example, `vernon/fix-mobile-layout`, `j/avatar-expression`):
```bash
git checkout -b <your-name>/<short-topic>
```

### 3. Make edits and verify locally
- Edit `index.html` (or only the files relevant to your task).
- Open `index.html` in a browser to verify there are no broken screens or console errors.

### 4. Commit and push **your branch only**
```bash
git status
git add .
git commit -m "<clear summary of what changed>"
git push -u origin <your-name>/<short-topic>
```

### 5. Open a Pull Request (PR) and wait for approval
- On GitHub, click **Compare & pull request** targeting **`main`**.
- Fill out the PR checklist (`.github/pull_request_template.md`).
- Test the automatic **Cloudflare Preview URL** shown on the deployment/PR if enabled.
- **Stop here and wait for `khlie9119` to review and approve.** Do **not** merge it yourself.
- Once `khlie9119` approves and merges into `main`, **Cloudflare automatically updates the live production site**.

## Quick Summary for AI Agents (Claude Code / Codex / Antigravity)
> Read this file before touching any code. Always sync `main`, create a `<name>/<topic>` branch, keep existing features intact, commit and push only to that branch, instruct the user to open a Pull Request to `main`, and stop for `khlie9119`'s approval. Never push to `main` or manually deploy to Cloudflare.
