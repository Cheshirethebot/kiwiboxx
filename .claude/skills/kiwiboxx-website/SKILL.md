---
name: kiwiboxx-website
description: How to build, change and publish thekiwiboxx.com (this repo). Use for any page, design, image, copy or SEO work on the Kiwiboxx website, including the Date Night QR pages under /dn/.
---

# Kiwiboxx website: how we work

Read `CLAUDE.md` first: hosting, the permanent QR URLs and the no-secrets rule are fixed and override anything here.

## 1. Before building a page
- **Design direction first.** If `DESIGN.md` does not exist yet, make one before the first new page
  (colors with their roles, type scale, spacing, radius, buttons, cards; light only is fine).
  Use the Website Design plugin (`/design-system`) if it is installed; otherwise write it by hand.
  Every page then uses the same tokens from one shared stylesheet, `public/assets/site.css`.
- **Mobile first.** Most visitors scan a QR code with a phone. Design at 375 px wide, then check 768 and 1280.
- **Copy.** Short, warm, playful, in plain English. No claims the owner has not approved
  (no "best", ratings, reviews, health or safety promises). Ask the owner when unsure.

## 2. Visuals with OpenArt
- Generate images with the OpenArt connector. Save the project/folder as **Kiwiboxx website** so the owner can find them.
- Prompts: real couples or objects in warm, natural light, cozy date-night mood; no text inside the image
  (text goes in HTML), no logos or brands other than Kiwiboxx, no recognizable real people or characters.
- Download the chosen image, convert to **WebP** (AVIF optional), max 1600 px wide for hero images,
  800 px for cards, **under 200 KB each**, and save it in `public/assets/img/` with a descriptive name
  (`date-night-picnic-hero.webp`, not `image1.webp`).
- Every `<img>` gets `width`, `height`, a real `alt` text and `loading="lazy"` (except the first hero image).

## 3. SEO (the main site; idea pages under /dn/ stay `noindex`)
- One `<h1>` per page, a unique `<title>` (≤ 60 chars) and `<meta name="description">` (≤ 155 chars).
- `<link rel="canonical">` with the full `https://thekiwiboxx.com/...` URL; Open Graph title, description and image.
- Clean URLs as folders: `public/<slug>/index.html` → `/<slug>/`. Lowercase, hyphens.
- `robots.txt` blocks crawlers until the owner says the site launches. At launch: update `robots.txt`,
  add `public/sitemap.xml`, remove `noindex` from the main pages (not from `/dn/`).
- JSON-LD: `Organization` on the home page; `Product` only with facts the owner gave (no invented ratings or prices).
- Use the SearchFit SEO plugin (`/seo-check`) on a page before it goes live, if installed.

## 4. Check before every push
1. `cd public && python3 -m http.server 8080` and open the changed pages (phone width too).
2. No broken links or missing images; the page loads fast (no huge images or heavy scripts).
3. Nothing outside `public/` is needed at runtime; no secrets, keys or customer data anywhere.
4. Printed URLs still work: every existing `public/dn/<n>/index.html` and `public/dn/index.html` is still there.

## 5. Publish
- Small fixes: commit to `main` → live in ~2 minutes. Check https://thekiwiboxx.com/_deploy.json shows your commit.
- Bigger changes (new design, new sections, translations): work on a branch, open a pull request,
  run the checks above, then Kyrylo merges it himself. No owner review needed.
- Owner approval first (send him the PR link, merge after he says yes) only for: product claims
  (best, ratings, reviews, health or safety), `robots.txt` / `noindex` / the launch, anything on the
  server or hosting, new QR prefixes or anything printed, and hosting facts in Datenschutz/Privacy.
- Commit messages say what changed for a visitor ("Add date-night picnic idea page"), not "update".
