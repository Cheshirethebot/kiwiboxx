/* Product gallery: swipe/scroll between photos, arrows, counter, thumbnails, arrow keys. */
(function () {
  var gal = document.querySelector('[data-gal]');
  if (!gal) return;
  var wrap = gal.parentNode, count = wrap.querySelector('.gcount');
  var thumbs = document.querySelectorAll('.thumbs button');
  var n = gal.children.length;
  function idx() { return Math.round(gal.scrollLeft / gal.clientWidth); }
  function go(i) { i = Math.max(0, Math.min(n - 1, i)); gal.scrollTo({ left: i * gal.clientWidth, behavior: 'smooth' }); }
  function sync() {
    var i = idx();
    if (count) count.textContent = (i + 1) + ' / ' + n;
    thumbs.forEach(function (t, k) { if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
  }
  var timer; gal.addEventListener('scroll', function () { clearTimeout(timer); timer = setTimeout(sync, 60); });
  wrap.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () { go(idx() + Number(b.getAttribute('data-step'))); });
  });
  thumbs.forEach(function (t) { t.addEventListener('click', function () { go(Number(t.getAttribute('data-i'))); }); });
  gal.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowRight') { ev.preventDefault(); go(idx() + 1); }
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(idx() - 1); }
  });
})();
