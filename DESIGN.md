# Kiwiboxx design system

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

## Languages

Two versions, switched with the `EN`/`DE` button in the header (`.lang`):

| English | German |
|---|---|
| `/` | `/de/` |
| `/imprint/` | `/impressum/` (legally binding) |
| `/privacy/` | `/datenschutz/` (legally binding) |

- Every page links its counterpart with `<link rel="alternate" hreflang>`; change both versions together.
- `assets/lang.js` remembers the visitor's choice (local storage) and sends German-language browsers
  that open `/` for the first time to `/de/`.
- German copy uses "du" on product pages; legal pages use "Sie".
- The QR fallback `/dn/` is bilingual, because the German and English book editions share the same QR URLs.

## Product pages

| English | German |
|---|---|
| `/products/<slug>/` | `/de/produkte/<slug>/` |

Slugs: `date-night-scratch-cards`, `kamasutra-scratch-cards`, `beer-jerky-gift-bag`, `biereins-card-game`, `birthday-gift-bag`.

Layout: breadcrumb → gallery (main image + thumbnails, `assets/product.js`) beside name, Amazon title, lead,
Amazon buttons and the listing bullets → description + details box → A+ images ("From the brand") → other products.
Texts come from the Amazon listings (keyword lists left out). Images live in `assets/img/p/` (WebP, < 200 KB).
Images follow the Amazon listing (the Beer & Jerky set shows the snack brands it contains); explicit Kamasutra images are left out or blurred.
Home page cards link to the product page (the whole card is clickable; store buttons stay separate).

## Date idea pages (/dn/)

All 52 pages share `public/assets/dn-extra.css` (layout, panels and every interactive part) and
`dn-extra.js`. A page's own `<style>` only sets its background photo: `.bg{background-image:url(...)}`
(page 1 also keeps its candle). Don't copy shared rules back into a page.

- **Panels**: blush glass (`--glass`) over the photo, radius 28, blur 20. Inside a panel, rows, cards and
  fields are `--paper` with a `--rim` hairline.
- **Steps**: every `section.idea-card` gets a numbered badge before its first `h2`, because the sections run
  in the order of the evening. The intro card (a `div`) has none.
- **Labels**: sentence case, no uppercase tracking on these pages.
- **Buttons**: one main action per row in `.btn-primary`; the alternative in `.btn-ghost`; small actions
  (Back, Reset, Play again) go in `<p class="hint">` and render as quiet text buttons.
- **Checklist** (`ul.check`): custom 28 px tick boxes; the row turns `--kiwi-pale` when ticked; a progress bar
  ("2 of 4 ready") is added above the list by the script.
- **Card decks** (`.qcard`): styled like the printed scratch card, with an inner frame and a small pile underneath.
  Next slides the card left, Back slides it right. A draw pile shows a green kiwi-seed card back until the first draw.
- **Colors added for these pages**: `--rose #c4485f` (hearts, "different" answers), `--paper #fffdf9`.
- Motion only answers a tap and respects `prefers-reduced-motion`.

