---
name: the-lounge-workflow
description: Use this skill whenever working on The Lounge (khlie9119/my-project) to pull the latest main, create a feature branch, preserve existing features, push the branch, and stop for khlie9119's PR approval before Cloudflare auto-deploys.
---

# The Lounge Collaboration Workflow

Always follow this exact sequence when making any change to `https://github.com/khlie9119/my-project.git`:

1. **Ensure you are inside the repo** (clone `https://github.com/khlie9119/my-project.git` if needed; if the user lacks direct push access, have them fork first).
2. **Sync the latest `main`:**
   ```bash
   git checkout main
   git pull origin main
   ```
3. **Create a new branch** named `<name>/<short-topic>` (e.g. `vernon/fix-layout`, `j/avatar-update`):
   ```bash
   git checkout -b <name>/<short-topic>
   ```
4. **Make only the requested edits** (primarily in `index.html`). Do **not** remove existing features (such as the avatar/Nayuta walker) or modify `wrangler.jsonc`, `.assetsignore`, `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, or `.claude/skills/the-lounge-workflow/SKILL.md` unless `khlie9119` explicitly asks.
5. **Never commit, push, or merge directly to `main`,** and **never deploy manually to Cloudflare.**
6. **Commit and push the feature branch only:**
   ```bash
   git add .
   git commit -m "<short summary of change>"
   git push -u origin <name>/<short-topic>
   ```
7. **Stop and hand off:** tell the user to open a **Pull Request (PR)** targeting `main` and wait for **`khlie9119`** to review and approve. Once merged into `main`, Cloudflare Workers (`doomsday-garden`) deploys automatically.
