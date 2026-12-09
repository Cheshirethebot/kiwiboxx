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

The QR pages belong to the Date Night Scratch Cards, so they follow that product's design (box, printed cards,
Amazon listing images in `public/assets/img/p/dnsc-*`), not the kiwi-green site look. The kiwi mark stays at the top.

All 52 pages share `public/assets/dn-extra.css` (layout, panels and every interactive part) and
`dn-extra.js`. A page's own `<style>` only sets its photo: `.bg{background-image:url(/assets/img/dn/photo-<n>-<slug>.webp)}`
(page 1 also keeps its candle). Don't copy shared rules back into a page.
The links to `site.css`, `dn-extra.css` and `dn-extra.js` carry `?v=<date>`: after changing one of those files, raise
the date on every `/dn/` page and in `templates/idea.html`, or phones keep their saved old copy.

**Page layout** (top to bottom, like the listing's main image):
1. Crimson banner with rounded bottom: kiwi mark, the handwritten line "✦ Date night idea #n ✦", the title in
   cream Oswald capitals, the lead line in Kalam.
2. The date's photo in a cream-rimmed heart, overlapping the banner.
3. Cream card: the idea text and the four date facts (time, budget, location, intensity).
4. "Your date in N steps": the sections, closed at first, numbered hearts, one open at a time (below).
5. The page background is listing pink with a faint heart pattern (`bg-pattern.webp`), never a photo.

**Steps (built by `dn-extra.js` from each `section.idea-card`)**
- Each section becomes one step: a button showing "Step 1 · start here" / "Step 2 of 5" / "Step 5 · last step",
  the section title and a one-line hint (its first sentence). Content stays in the HTML, so pages still work without JS.
- Step 1 is open on a first visit. Scrolling down opens each step that isn't done yet once its title reaches the upper
  half of the screen; scrolling up never opens or closes anything. Tapping a step title opens or folds it; tapping one
  of the bars under "Your date in N steps" opens that step and scrolls to it. "Done, open step N" ticks the step
  (the heart turns into ✓), folds it and opens the next.
- Motion: opening and folding slide the height in JavaScript (Web Animations, works on older iPhones too), then the
  content fades and drops in; step cards below the screen rise in as they come into view. The crimson outline glides
  to the current step's bar; done bars fill crimson from the left. All of it is off with "reduce motion".
- One step = one moment of the evening. Things done at the same time (a timer and a bingo card, rating while
  eating, questions between songs, tips for the activity) are one step: a step title, a one-line lead that says what to
  do, then each part under a small dashed-line heading (`<h3 class="sub">`, the first one `sub first`). 2–4 steps per date.
- Open, current and done steps are remembered per page in localStorage (same key as the page's other progress).
- Classes are `is-open` / `is-cur` / `is-done` (page 1's own script already uses `.done`).

**Photos** (OpenArt project "Kiwiboxx website", folder "Date pages", model Nano Banana 2, 4:5):
- One per date, made for its scene: a bright, warm lifestyle photo like the listing, a real-looking couple,
  a few pink and crimson accents, no text, logos or brands. The prompt pattern is in `tools/dn-photo-prompt.txt`.
- WebP, 900 px wide, under 200 KB, named `photo-<n>-<slug>.webp`.

**Colours** (sampled from the listing):

| Token | Hex | Role |
|---|---|---|
| `--dn-red` | `#e6003d` | Crimson: headings, main buttons, ticks, timer, scores |
| `--dn-red-dark` | `#c00033` | Hover / pressed |
| `--dn-pink` | `#f2a3c1` | Listing pink: card pile, hearts, small accents |
| `--dn-blush` | `#fde3ec` | Ticked rows, finished missions |
| `--dn-cream` | `#fbf5e8` | Card stock: question cards, text on crimson |
| `--dn-ink` | `#2a1216` | Body text |
| `--dn-soft` | `#74505a` | Secondary text |

**Type** (two web fonts here only, self-hosted in `public/assets/fonts/`, Latin subset, ~49 KB, OFL licences beside them):
- **Oswald** (`--display`): condensed capitals for the h1, section headings, buttons and big numbers, like
  "DATE NIGHT IDEAS" on the listing. Closest free match; the listing's own face is a contrast condensed sans.
- **Kalam** (`--script`): the handwritten line, like "for a perfect time together": the line above the title,
  date-fact labels (time, budget, location, intensity, as on the printed card), field labels, hints and
  "all done" messages. Never for long text.
- Body text stays on the system rounded stack.

**Shapes and parts**
- Cards: solid cream (`--dn-cream`) on the pink background, radius 28. Inside: `--paper` rows with a `--rim` hairline.
- Step numbers sit in crimson hearts (the listing's numbered hearts), because the sections run in the order of
  the evening. The intro card (a `div`) has none.
- Buttons: crimson pill with cream capitals (main), cream pill with crimson outline (second), handwritten text link
  for small actions (Back, Reset, Play again) inside `<p class="hint">`.
- Checklist (`ul.check`): crimson tick boxes, ticked row turns `--dn-blush`, progress bar ("2 of 4 ready") added by the script.
- Card decks (`.qcard`): cream card with crimson inner frame, pink heart in the corner and a pink/crimson pile
  underneath. Next slides the card left, Back right. A draw pile shows the crimson heart-pattern card back until the first draw.
- Sparkles (✦) only beside the line above the title. Motion only answers a tap and respects `prefers-reduced-motion`.

## Our dates (accounts, `/our-dates/`)

Optional free account for couples using the Date Night pages (service in `api/`, browser side `public/assets/account.js`,
styles at the end of `dn-extra.css`).
- **The date always shows first.** About 9 seconds in, or after scrolling a screen, a cream sheet slides up from the
  bottom ("Keep this date ♥"): Create account (name, email, optional phone, password, privacy tick, optional newsletter
  tick, never pre-ticked) or Log in. "Not now, just show me the date" closes it; it asks again on the next scanned date.
- **Heart photo**: handwritten crimson text runs around the lower edges of the heart ("tap the heart to add your photo ·
  or write how it went below", a small ♥ at the tip). Tapping the heart picks a photo (shrunk to 1600 px WebP/JPEG in
  the browser, then uploaded); logged out, it opens the sheet first. With their photo: "your photo from this date ·
  tap the heart to change it".
- **How it went**: cream card after the steps, a title and a text, "Only the two of you can see this."
- **"♥ Our dates" pill** top right in the banner.
- **Date map** (`/our-dates/`): 52 hearts in a grid (4 across on phones, 5 from 480 px). Scanned dates show their photo
  (theirs, else ours), number badge and title (their own title if they gave one); locked ones are scratch-silver hearts
  with only the number. Account card: email, newsletter tick, log out, delete everything (password).
- Ticks and progress follow the couple to another phone (saved to the account every few seconds while open).

## German site (kiwiboxx.de)

Same design and files; German text. Interface words in `dn-extra.js`, `account.js` and `our-dates.js` switch to German
when the page has `<html lang="de">` (dictionaries `L`/`G` at the top of each file; the accounts service's English error
messages are shown in German by their code). Couples address each other with "ihr"/"du", the partner is "dein Schatz".
Keep button words short in German too (the timer's reset button says "Reset").
