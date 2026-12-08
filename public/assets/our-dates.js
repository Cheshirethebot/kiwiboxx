/* /our-dates/: the couple's date map. Unlocked dates (scanned while logged in, or before signing up on this phone)
   show their photo and title and open the date page; the others are numbered, scratch-silver hearts until scanned. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var who = $('.od-who'), out = $('.od-out'), map = $('.od-map'), acc = $('.od-acc'), grid = $('.od-grid');

  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (o) KB.openSheet({ mode: o.getAttribute('data-open'), later: 'Close',
      why: 'Every date card you scratch and scan lights up on your map, with your own photos and how it went.' });
    if (e.target.closest('[data-logout]')) KB.api('/v1/logout', { method: 'POST', body: {} }).then(function () { location.reload(); });
  });
  document.addEventListener('kb:login', function (e) { paint(e.detail); });

  $('.od-news input').addEventListener('change', function (e) {
    KB.api('/v1/me', { method: 'PATCH', body: { news: e.target.checked } }).catch(function () { e.target.checked = !e.target.checked; });
  });
  $('.od-del form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, ok = f.querySelector('.story-ok');
    if (!confirmDelete()) return;
    ok.textContent = 'Deleting…';
    KB.api('/v1/me', { method: 'DELETE', body: { password: f.elements.password.value } })
      .then(function () { try { localStorage.removeItem('kb-visited'); } catch (x) {} location.reload(); }, function (err) { ok.textContent = err.message; });
  });
  function confirmDelete() { return true; }   // the password + "Delete everything" button are the confirmation

  function tile(n, d) {
    var li = document.createElement('li');
    if (!d) {
      li.className = 'od-tile locked';
      li.innerHTML = '<span class="od-heart"><span class="od-num">' + n + '</span></span>';
      li.setAttribute('aria-label', 'Date ' + n + ', not scanned yet');
      return li;
    }
    li.className = 'od-tile' + (d.photo_url ? ' own' : '') + (d.story ? ' told' : '');
    var a = document.createElement('a'); a.href = d.path;
    var img = KB.photoSrc(d);
    a.innerHTML = '<span class="od-heart"><span class="od-img"' + (img ? ' style="background-image:url(\'' + KB.esc(img) + '\')"' : '') + '></span><span class="od-num">' + n + '</span></span>' +
      '<span class="od-t">' + KB.esc(d.story_title || d.title) + '</span>' +
      (d.story ? '<span class="od-note">♥ our story</span>' : '');
    li.appendChild(a);
    return li;
  }

  function paint(d) {
    if (!d || !d.user) {
      out.hidden = false; who.hidden = map.hidden = acc.hidden = true;
      return;
    }
    out.hidden = true; who.hidden = map.hidden = acc.hidden = false;
    var total = d.total || 52, got = {};
    d.dates.forEach(function (x) { got[x.n] = x; });
    $('.od-hi').textContent = 'Hi ' + d.user.name + ' ♥';
    $('.od-count strong').textContent = d.dates.length + ' of ' + total;
    $('.od-count span').textContent = d.dates.length === 1 ? ' date unlocked' : ' dates unlocked';
    $('.od-bar i').style.width = Math.round(100 * d.dates.length / total) + '%';
    $('.od-mail').textContent = d.user.email + (d.user.phone ? ' · ' + d.user.phone : '');
    $('.od-news input').checked = !!d.user.news;
    grid.innerHTML = '';
    for (var n = 1; n <= total; n++) grid.appendChild(tile(n, got[n]));
  }
  KB.me().then(function (d) {
    if (d.offline) { out.hidden = false; out.querySelector('p').textContent = 'We can\'t reach your dates right now. Please check your connection and try again.'; return; }
    paint(d);
  });
})();
