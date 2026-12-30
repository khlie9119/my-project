# AI Agent Workflow Rules

When making ANY changes to this repository (`https://github.com/khlie9119/my-project.git`), strictly follow these rules:

1. **Never commit or push directly to `main`.** `main` is always the latest approved version and matches what is live on Cloudflare.
2. **Always sync with the latest `main` before starting:**
   ```bash
   git checkout main && git pull origin main
   ```
3. **Create a new branch named `<your-name>/<short-topic>`** (for example, `kh/fix-login` or `vernon/chat-ui`):
   ```bash
   git checkout -b <your-name>/<short-topic>
   ```
4. **Keep changes focused on the requested task.** Do not overwrite unrelated files, reset history, or delete existing features unless explicitly asked.
5. **Do not manually deploy to Cloudflare.** Production deploys automatically when a Pull Request is merged into `main`.
6. **Commit with a clear message and push your branch only:**
   ```bash
   git add .
   git commit -m "<short summary of change>"
   git push -u origin <your-name>/<short-topic>
   ```
7. **Tell the user to open a Pull Request (PR) targeting `main`**, check the Cloudflare Preview URL, and wait for review approval before merging.
