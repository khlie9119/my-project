# AI Agent Workflow Rules (The Lounge · 小圈子)

Before making ANY changes to this repository (`https://github.com/khlie9119/my-project.git`), read **`SKILL.md`** and strictly follow these rules:

1. **Never commit, push, force-push, or merge directly to `main`.** `main` is always the latest approved version and auto-deploys to Cloudflare Workers (`doomsday-garden`).
2. **Always sync with the latest `main` before starting:**
   ```bash
   git checkout main && git pull origin main
   ```
3. **Create a new branch named `<your-name>/<short-topic>`** (for example, `vernon/fix-layout` or `j/avatar-update`):
   ```bash
   git checkout -b <your-name>/<short-topic>
   ```
4. **Keep changes focused and preserve existing features.** Do not overwrite unrelated files, remove the existing avatar/Nayuta walker feature, or modify `wrangler.jsonc` / `.assetsignore` unless explicitly asked.
5. **Do not manually deploy to Cloudflare** or create separate Cloudflare copies. Production deploys automatically when `khlie9119` approves and merges a Pull Request into `main`.
6. **Commit with a clear message and push your branch only:**
   ```bash
   git add .
   git commit -m "<short summary of change>"
   git push -u origin <your-name>/<short-topic>
   ```
7. **Tell the user to open a Pull Request (PR) targeting `main`**, check the Cloudflare Preview URL if enabled, and **wait for `khlie9119`'s approval** before merging.
