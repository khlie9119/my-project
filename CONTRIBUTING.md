# How We Work on This Project

One rule: **`main` is always the latest approved version (and what is live on Cloudflare).**

Repository: `https://github.com/khlie9119/my-project.git`

## Every time you make an update
1. Pull the latest code from `main`:
   ```bash
   git checkout main
   git pull origin main
   ```
2. Create your own branch:
   ```bash
   git checkout -b yourname/short-topic
   ```
3. Make your edits (and test locally), then commit and push your branch:
   ```bash
   git add .
   git commit -m "Describe your change"
   git push -u origin yourname/short-topic
   ```
4. On GitHub, open a **Pull Request (PR)** targeting **`main`**.
5. Check the **Cloudflare Preview URL** generated for the PR to verify everything works.
6. Wait for **review approval**. Once approved and merged into `main`, Cloudflare automatically deploys the updated live site.

## Do not
- Do **not** push directly to `main`.
- Do **not** manually upload/re-host separate copies to Cloudflare.
- Do **not** overwrite unrelated files without coordinating first.
