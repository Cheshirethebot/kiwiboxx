/* Product page gallery: thumbnails swap the large image. */
(function () {
  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var main = g.querySelector('[data-gallery-main]');
    g.querySelectorAll('.pg-thumb').forEach(function (b) {
      b.addEventListener('click', function () {
        main.src = b.getAttribute('data-src');
        g.querySelectorAll('.pg-thumb').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
  });
})();
