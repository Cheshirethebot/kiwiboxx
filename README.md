# thekiwiboxx.com

Website for **Kiwiboxx**. First job: the pages behind the QR codes printed under the scratch fields
of the *Date Night Ideas* book. Each QR code opens a page with more ways to make that date better.

## How publishing works

```
you push to main  ──►  server checks this repo every 2 min  ──►  copies public/  ──►  https://thekiwiboxx.com
```

- **Only the `public/` folder is published**, as plain static files (HTML, CSS, JS, images, fonts).
  Nothing in this repo is ever run on the server. If you use a build tool, commit its output into `public/`.
- A push to `main` is live within about 2 minutes. Check what is live:
  **https://thekiwiboxx.com/_deploy.json** (shows the commit id).
- `public/index.html` must always exist. A commit without it is not published (the old version stays up).
- Files and folders starting with a dot are never published.
- You never need access to the server. HTTPS, the domain and `www` → apex redirect are handled there.
- This repo is **public**. Never commit passwords, API keys or customer data. Forms or anything that
  needs a key go through the owner's n8n webhooks (ask the owner).

## QR codes: URL rules (printed, so they can never change)

| What | URL |
|---|---|
| Date night idea number *n* | `https://thekiwiboxx.com/dn/<n>-<code>/` (e.g. `/dn/12-k7mq9x/`) |
| Idea page file | `public/dn/<n>-<code>/index.html` |
| Any other address under `/dn/` | the server shows `public/dn/index.html` instead of a 404 |

- `<code>` is 6 random characters, so nobody can reach a date by changing the number in the address:
  each date is a surprise and opens only from its own QR code. Make a new idea page with
  `python3 tools/new_idea.py <n>` (creates the folder with a fresh code from `templates/idea.html`).
- Never link idea pages to each other or from other pages, and keep them `noindex`.
- Note: this repo is public, so the folder names (and codes) can be seen on GitHub.

- Numbers match the idea numbers printed in the book. Plain numbers, no leading zeros.
- **Once printed, a URL must keep working forever.** Never rename or remove a `dn/<n>-<code>/` page;
  change its content instead. If a future book or edition needs codes, give it its own prefix
  (e.g. `/dn2/<n>-<code>/`), agree it with the owner first, and add its fallback page the same way.
- Make QR codes with `tools/make_qr.py` (below), not a QR website: online generators often
  wrap the link in their own redirect that can expire.

```bash
pip install "qrcode[pil]"
python3 tools/make_qr.py 1 60          # SVG + PNG for every idea page 1..60 that exists, into qr-out/
```

Test a code by scanning it with a phone before it goes to print.

## Idea pages

Start from `templates/idea.html`. Each idea page should work great on a phone (that is where
everyone lands from the QR), load fast, and keep `noindex` unless the owner decides the ideas
should be found on Google.

## Working with Claude Code

`CLAUDE.md` holds these rules for Claude. Open the repo in Claude Code and ask for what you need.
`.claude/skills/kiwiboxx-website/` is the working routine (design direction, OpenArt visuals, SEO,
checks before a push); Claude Code loads it by itself when you work in this repo.

## Run locally

```bash
cd public && python3 -m http.server 8080    # then open http://localhost:8080
```
