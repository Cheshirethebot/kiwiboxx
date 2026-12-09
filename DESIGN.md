# Kiwiboxx design system

## Brand layer (Dec 2026) — applies to the main pages

Home, product, legal pages load `public/assets/brand.css` after `site.css`. The QR date pages under `/dn/`
and `/de/dn/` keep `site.css` only (their look is unchanged).

- **Look:** sky and rolling green hills (`/assets/img/brand/hills.webp`, 800 px version for phones), the kiwi
  mascot (`kiwi.webp`, mirrored `kiwi-flip.webp`, pink blush added), a spiky yellow sun (inline SVG) and the round
  "Kiwi BOXX" logo (`logo.webp`, header size `logo-160.webp`). Taken from the owner's mockups (9 Dec 2026).
- **Colors:** `--forest #003c19` (logo circle, dark buttons, footer, headline outline), `--sun #ffd400` (headlines,
  main buttons, sun), `--sun-soft #fff3b0`, `--sky-pale #e9f4fd`, `--grass #31894b` (eyebrows), `--cream #fff9ea`
  (page), `--love #e0134f` (Date Night product red, used for small chips only).
- **Type:** headings in **Corben 700** (`--display`, rounded retro serif like the mockup); hero headline yellow with a
  2 px forest outline and a 5 px forest drop shadow. Body in **Nunito** 700/800 (`--font`). Both self-hosted
  woff2 in `/assets/fonts/` (OFL), ~65 KB in total; QR pages do not load them.
- **Hero:** phone — two kiwis facing each other at the top corners, sun between them, logo, centered headline, product
  box below; from 800 px — one big kiwi on the left, sun top right, left-aligned headline; from 1100 px the product box
  stands on the right.
- **Home pages** are generated: edit the copy in `tools/build_home.py`, then run it (writes `public/index.html` and
  `public/de/index.html`). Date Night Scratch Cards lead both pages; kiwiboxx.de adds a "Mehr von Kiwiboxx" grid.

---


One shared stylesheet: `public/assets/site.css`. Every page uses its tokens; don't hard-code new colors.
Built on the look of the existing placeholder and `/dn/` pages (kiwi mark, cream, leaf green), so the
QR pages and the main site feel like one brand. Light theme only.

## Colors

| Token | Hex | Role |
|---|---|---|
| `--ink` | `#21301f` | Main text, dark buttons, footer text |
| `--soft` | `#5d6858` | Secondary text (passes 4.5:1 on cream and white) |
| `--leaf` | `#4f7a2c` | Brand green: links, primary buttons, tags |
| `--leaf-dark` | `#3b5d1f` | Hover for leaf, big green panels |
| `--kiwi` | `#8cbf3f` | Kiwi flesh: accents, highlights, button on dark green |
| `--kiwi-pale` | `#eaf3d9` | Tag backgrounds, soft panels |
| `--skin` | `#6b4a2b` | Kiwi skin brown: the mark's rim, rare accent |
| `--cream` | `#fbf7ee` | Page background |
| `--white` | `#ffffff` | Cards and alternating sections |
| `--line` | `#e4dfd2` | Borders and dividers |

Per-product card tints (image placeholders and product accents only):
date night `--leaf`, couples 18+ `#a8463d`, beer & jerky `--kiwi`, BierEins `#e8a93a`, birthday `--ink`.

## Type

- Font: system rounded stack, `ui-rounded, "Segoe UI", system-ui, -apple-system, sans-serif`
  (no web-font download: pages stay fast for QR visitors).
- Scale (mobile → desktop with `clamp`):
  - Display / h1: 36 → 64 px, weight 800, line-height 1.05, tracking -0.02em
  - h2: 28 → 44 px, weight 800, line-height 1.1
  - h3: 20 → 22 px, weight 700
  - Body: 17 px, line-height 1.6; lead text 18 → 20 px
  - Small / labels: 13–14 px; tags uppercase, weight 600, tracking 0.04em

## Spacing & shape

- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96 px. Sections: 64 px vertical on mobile, 96 px from 768 px.
- Content width: max 1160 px, side padding 20 px (mobile) / 32 px (≥ 768 px).
- Radius: tags and buttons 999 px (pills), cards 24 px, inner images 16 px, big panels 32 px.
- No shadows by default; cards separate by background (white on cream or cream on white).

## Components

- **Button** (`.btn`): pill, min height 48 px (touch target), 600 weight.
  `.btn-primary` leaf on white text · `.btn-dark` ink · `.btn-ghost` white with `--line` border ·
  `.btn-kiwi` kiwi on ink text (for dark green panels).
- **Tag** (`.tag`): pill, `--kiwi-pale` background, `--leaf` text, uppercase small.
- **Product card** (`.card`): image (4:3, radius 16), tag line, h3, one-sentence description, store buttons
  (Amazon.de / Amazon.com — only stores where the product is listed).
- **Feature** (`.feature`): 2 px ink top rule, line icon (stroke, `--leaf`), h3, short text.
- **CTA panel** (`.panel`): `--leaf-dark` background, white heading, store buttons.

## Copy rules

Short, warm, playful, plain English. No claims the owner hasn't approved: no "best", "bestseller",
ratings, reviews, delivery promises, health or safety promises.

## Images

From OpenArt (project "Kiwiboxx website"), WebP, < 200 KB, hero ≤ 1600 px, cards ≤ 800 px wide,
no text or other brands in the image. Until real images exist, cards show a tinted placeholder with
the kiwi mark.

## Markets

Two sites, no switch between them: thekiwiboxx.com (US, Amazon.com products) and kiwiboxx.de (Germany,
Amazon.de products). See CLAUDE.md, "Markets". German copy uses "du" on product pages; legal pages use "Sie".
The QR fallback `/dn/` is bilingual.
