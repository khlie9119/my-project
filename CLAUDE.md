# CLAUDE.md

Before making ANY change in this repository, read and strictly follow **`SKILL.md`** and **`AGENTS.md`**.

Key reminders:
- **Single source of truth:** `main` → auto-deploys to Cloudflare Workers (`doomsday-garden`).
- **Never commit, push, or merge directly to `main`.**
- Always sync latest `main`, create a branch `<your-name>/<short-topic>`, push **that branch only**, and tell the user to open a Pull Request targeting `main` for **`khlie9119`** to approve.
- Never manually deploy to Cloudflare or modify `wrangler.jsonc` / `.assetsignore` unless explicitly asked.
