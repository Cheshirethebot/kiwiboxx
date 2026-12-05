# thekiwiboxx.com: rules for Claude

Website for the Kiwiboxx brand. Kyrylo owns the website (owner's decision, 5 Dec 2026): he decides on and
merges his own changes (pages, sections, design, copy, translations) without the owner's review.

## Kept with the owner (Vitaliy): send him the PR first, merge after he says yes
- Product claims: "best", ratings, reviews, rankings, health or safety statements.
- Opening the site to search engines: `public/robots.txt`, removing `noindex`, the launch.
- Anything touching the server, hosting, DNS or Caddy (see Hosting below).
- New QR prefixes or anything printed on products (printed URLs are permanent).
- Hosting and data-processing facts in Datenschutz/Privacy (provider, server location, logs, transfers):
  they must match the signed agreement with Logivault LLC.

## Hosting (fixed, do not change)
- Pushing to `main` publishes the `public/` folder to https://thekiwiboxx.com within ~2 minutes
  (the server pulls this repo; static files only, nothing here runs on the server).
- Only `public/` is published. `public/index.html` must exist or the commit is skipped.
  Dot-files are never published. Check what is live at `/_deploy.json`.
- Static site: HTML, CSS, JS, images. If a framework or build step is added, its build output
  is committed into `public/` (no server-side code, no Node server).
- This repo is public: never commit secrets, API keys or customer data. Anything needing a key
  (forms, emails) posts to an n8n webhook the owner provides.
- The server serves `public/404.html` for missing pages.

## Printed QR codes (most important)
- Date Night Ideas book: idea *n* → `https://thekiwiboxx.com/dn/<n>/` → file `public/dn/<n>/index.html`.
- A `/dn/<n>/` without its own page shows `public/dn/index.html` (server rule), never a 404.
  Keep that page friendly and generic.
- Printed URLs are permanent: never rename, move or delete `public/dn/<n>/` pages or `public/dn/index.html`.
  New products get a new prefix agreed with the owner.
- QR codes: `python3 tools/make_qr.py <from> <to>`; never use a third-party redirecting QR service.

## Pages
- Mobile first: visitors arrive by scanning with a phone. Fast, light pages; compress images (WebP/AVIF, < 200 KB each).
- Idea pages start from `templates/idea.html`. Keep `<meta name="robots" content="noindex">` on idea pages
  unless the owner asks otherwise. `public/robots.txt` blocks crawlers until the owner launches the main site.
- Use relative or root-relative links (`/dn/3/`), never hard-coded hosts or localhost.
- Kiwiboxx sells on Amazon: don't put claims on the site (health, "best", reviews) the owner hasn't approved.
