/* Language choice: remember the language a visitor picks, and send German-speaking first-time
   visitors of the English home page to /de/. Nothing leaves the browser. */
(function () {
  var KEY = 'kb-lang';
  function save(l) { try { localStorage.setItem(KEY, l); } catch (e) {} }
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () { save(a.getAttribute('data-lang')); });
  });
  var html = document.documentElement;
  if (html.getAttribute('data-home') === 'en' && !saved()) {
    var fromHere = document.referrer && document.referrer.indexOf(location.host) !== -1;
    var langs = navigator.languages || [navigator.language || ''];
    if (!fromHere && /^de\b/i.test(langs[0] || '')) location.replace('/de/' + location.hash);
  }
})();
