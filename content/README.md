# Extra content for date idea pages

`content/dn/<n>.html` holds the extended part of the page for date idea *n*
(intro line, checklists, interactive cards, final ritual). It is not published
by itself: the page generator puts it into `public/dn/<n>-<code>/index.html`.

File layout: the intro paragraph (`<p class="lead-w">…</p>`) first, then a line
`<!-- sections -->`, then the `<section class="idea-card">` blocks.
Interactive parts use `public/assets/dn-extra.css` and `public/assets/dn-extra.js`.
Never link one date page to another.

Page styles live in `public/assets/dn-extra.css` (see DESIGN.md, "Date idea pages"). The generated page's
`<style>` holds only its background photo: `.bg{background-image:url(/assets/img/dn/bg-<n>-<slug>.webp)}`.
