# thekiwiboxx.com: rules for Claude

Website for the Kiwiboxx brand. Kyrylo owns the website (owner's decision, 5 Dec 2026) and decides on and
merges every change himself, without the owner's OK: pages, design, copy, translations, product claims,
`robots.txt` / `noindex` and the launch, new QR prefixes and legal pages. He is responsible for them.

Things to keep right (Kyrylo's responsibility):
- Product claims ("best", ratings, reviews, health or safety) must be true and allowed by Amazon's rules.
- Printed URLs are permanent (see below): a printed QR code can never be changed.
- Hosting facts in Datenschutz/Privacy (provider, server location, logs, transfers) must match the
  signed agreement with Logivault LLC; the server itself is run by Logivault (no access needed from this repo).

## Hosting (fixed, do not change)
- Pushing to `main` publishes the `public/` folder to https://thekiwiboxx.com within ~2 minutes
  (the server pulls this repo; static files only, nothing here runs on the server).
- **German site: https://kiwiboxx.de** (owner, 9 Dec 2026). The German pages live in `public/de/` and are served at the root
  of kiwiboxx.de (`public/de/dn/5-abc123/` = kiwiboxx.de/dn/5-abc123/); shared files (`/assets/`, `/impressum/`,
  `/datenschutz/`) come from `public/`. Inside `public/de/` link without the `/de` prefix (`/produkte/...`, `/dn/`);
  link the other language with its full address (`https://thekiwiboxx.com/...`, `https://kiwiboxx.de/...`). German pages
  carry a one-line script that sends visitors from thekiwiboxx.com/de/... to kiwiboxx.de. kiwiboxx.de is served by
  Logivault's Linux server (it pulls this repo every 2 minutes too); German 404: `public/de/404.html`.
- Only `public/` is published. `public/index.html` must exist or the commit is skipped.
  Dot-files are never published. Check what is live at `/_deploy.json`.
- Static site: HTML, CSS, JS, images. If a framework or build step is added, its build output
  is committed into `public/` (no server-side code, no Node server).
- One exception, kept apart: `api/` is the "Our dates" accounts service (api.thekiwiboxx.com; owner, 8 Dec 2026).
  It is never published with the site; it runs as its own container with its own database and photo folder, so it
  can move hosts on its own (see `api/README.md`). Pages talk to it only through `public/assets/account.js`.
  After adding a date page, run `python3 tools/make_dates_manifest.py` so the service accepts it.
- This repo is public: never commit secrets, API keys or customer data. Anything needing a key
  (forms, emails) posts to an n8n webhook Logivault provides.
- The server serves `public/404.html` for missing pages.

## Printed QR codes (most important)
- German Date Night cards (separate German QR codes, Kyrylo): idea *n* → `https://kiwiboxx.de/dn/<n>-<code>/` → file
  `public/de/dn/<n>-<code>/index.html` (own codes, different from the English ones), fallback `public/de/dn/index.html`,
  short links `https://go.kiwiboxx.de/<n>-<code>` from `qr/redirects-de.csv`. Every rule below applies to them too.
  After adding or renaming a German page, run `python3 tools/make_dates_manifest.py` (accounts) as well.
- Kamasutra cards (German market, Kyrylo, 23 Dec 2026): card *n* → `https://kiwiboxx.de/ks/<n>-<code>/` → file
  `public/de/ks/<n>-<code>/index.html` (video page, `video.mp4` + `poster.webp` beside it), fallback `public/de/ks/index.html`,
  short links `https://go.kiwiboxx.de/ks<n>-<code>` in `qr/redirects-de.csv` (the `ks` keeps them apart from the German Date
  Night codes). No scratch layer on these cards: the QR is printed openly. Every rule below applies to them too.
- Date Night Ideas book: idea *n* → `https://thekiwiboxx.com/dn/<n>-<code>/` → file `public/dn/<n>-<code>/index.html`,
  `<code>` = 6 random characters (Kyrylo's decision, 5 Dec 2026): every date is a surprise and must open only
  from its own QR code, never by guessing or changing the number. New pages: `python3 tools/new_idea.py <n>`.
- Never link idea pages to each other, from the fallback or from any other page; keep them `noindex`.
  Only exception: the logged-in "Our dates" map (`/our-dates/`, German `/unsere-dates/`) links to the dates that couple has scanned itself,
  built in the browser from their account; no static page lists or links date addresses.
- Any other address under `/dn/` shows `public/dn/index.html` (server rule), never a 404.
  Keep that page friendly and generic (it must not list or hint at other dates).
- Printed URLs are permanent: never rename, move or delete `public/dn/<n>-<code>/` pages or `public/dn/index.html`.
  New products get a new prefix (Kyrylo decides).
- Printed QR codes point to the short link `https://go.thekiwiboxx.com/<n>-<code>`, never straight to the page
  (Kyrylo's decision, 6 Dec 2026): codes must keep working if the website moves. The table `qr/redirects.csv`
  (see `qr/README.md`) sends each code to its page; printed codes stay in it for good. If the site moves,
  only the table changes. thekiwiboxx.com must always be renewed.
- QR codes: add the row to `qr/redirects.csv`, then `python3 tools/make_qr.py <from> <to> --ecc H --upper`
  (codes go under the scratch-off layer); never use a third-party redirecting QR service.

## Markets (owner's decision, 9 Dec 2026)
- **thekiwiboxx.com is the US site**: only products sold on Amazon.com (today: Date Night Scratch Cards, US edition),
  with Amazon.com links only. **kiwiboxx.de is the German site**: only products sold on Amazon.de (today: Date-Ideen
  für Paare, Kamasutra Rubbelkarten, Bier & Jerky Geschenkbeutel, BierEins, Geburtstags-Geschenkbeutel), Amazon.de links only.
- No region or language switch (no DE/EN button in the header, no automatic redirect by browser language): each site shows
  its own market. A product joins a site only when it is live on that market's Amazon.
- The sites do not link to each other (no visible links). hreflang pairs only for pages that exist on both sites
  (home pages, Date Night product page).
- Old English URLs of Germany-only products (`/products/<slug>/`) are kept as noindex redirect pages to kiwiboxx.de.

## Pages
- Mobile first: visitors arrive by scanning with a phone. Fast, light pages; compress images (WebP/AVIF, < 200 KB each).
- Idea pages start from `templates/idea.html`. Keep `<meta name="robots" content="noindex">` on idea pages
  unless Kyrylo decides otherwise. `public/robots.txt` blocks crawlers until Kyrylo launches the main site.
- Use relative or root-relative links (`/assets/site.css`), never hard-coded hosts or localhost.
- Kiwiboxx sells on Amazon: only claims that are true and allowed by Amazon's rules (Kyrylo decides).
