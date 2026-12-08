# Extra content for date idea pages

`content/dn/<n>.html` holds the extended part of the page for date idea *n*
(intro line, checklists, interactive cards, final ritual). It is not published
by itself: the page generator puts it into `public/dn/<n>-<code>/index.html`.

File layout: the intro paragraph (`<p class="lead-w">…</p>`) first, then a line
`<!-- sections -->`, then the `<section class="idea-card">` blocks.
Interactive parts use `public/assets/dn-extra.css` and `public/assets/dn-extra.js`.
Never link one date page to another.

Page styles live in `public/assets/dn-extra.css` (see DESIGN.md, "Date idea pages"). The generated page's
`<style>` holds only its photo: `.bg{background-image:url(/assets/img/dn/photo-<n>-<slug>.webp)}`. The photo sits in a heart under the banner; the `<section class="idea-card">` blocks become the numbered steps (the script builds them, so write each as a plain section with an `<h2>` title and a short first sentence that says what to do).

One step per moment of the evening: if two parts happen at the same time (a timer and a bingo card, ratings while
eating, tips for the activity), put them in one section with a lead `<p class="muted">` and an `<h3 class="sub">` per part.
