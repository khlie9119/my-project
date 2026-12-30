# How We Work on The Lounge · 小圈子

One rule: **`main` is always the latest approved version — and auto-deploys to Cloudflare.**

- **Repository:** `https://github.com/khlie9119/my-project.git`
- **Live Site:** Cloudflare Workers (`doomsday-garden`, synced automatically from `main`)
- **AI Tool Guide (Claude Code, Codex, Antigravity):** [`SKILL.md`](./SKILL.md)

## Every time you make an update
1. Pull the latest code from `main`:
   ```bash
   git checkout main
   git pull origin main
   ```
   *(If you don't have direct push access, **Fork** `khlie9119/my-project` on GitHub first and open your PR from your fork into `khlie9119/my-project` `main`.)*
2. Create your own branch:
   ```bash
   git checkout -b yourname/short-topic
   ```
3. Make your edits in `index.html` (and test locally in your browser), then commit and push **your branch only**:
   ```bash
   git add .
   git commit -m "Describe your change"
   git push -u origin yourname/short-topic
   ```
4. On GitHub, open a **Pull Request (PR)** targeting **`main`**.
5. Check the **Cloudflare Preview URL** if enabled.
6. Wait for **`khlie9119`** to review and approve. Once merged into `main`, Cloudflare automatically updates the live production site.

## Do not
- Do **not** push or merge directly to `main`.
- Do **not** manually upload/re-host separate copies to Cloudflare.
- Do **not** overwrite unrelated features or edit `wrangler.jsonc` / `.assetsignore` without coordinating first.
