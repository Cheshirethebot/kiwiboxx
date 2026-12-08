/* Our dates: optional accounts for the Date Night pages (talks to the Our dates API, see api/README.md).
   On a date page: the date always shows first; a sheet then offers to save it to "Our dates" (skippable).
   Logged in: the page is unlocked on the account, the heart takes the couple's own photo, "How it went" is saved,
   and the ticks follow them to another phone. Also used by /our-dates/ (window.KB). */
(function () {
  var API = 'https://api.thekiwiboxx.com';
  try { API = localStorage.getItem('kb-api-url') || API; } catch (e) {}   // local testing only
  var VIS = 'kb-visited', SNOOZE = 'kb-signup-later';
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function api(path, opt) {
    opt = opt || {};
    var init = { method: opt.method || 'GET', credentials: 'include', headers: {} };
    if (opt.raw) { init.body = opt.raw; init.headers['content-type'] = opt.raw.type || 'application/octet-stream'; }
    else if (opt.body !== undefined) { init.body = JSON.stringify(opt.body); init.headers['content-type'] = 'application/json'; }
    if (opt.keepalive) init.keepalive = true;
    return fetch(API + path, init).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) { var e = new Error(d.message || 'Something went wrong. Please try again.'); e.code = d.error; e.status = r.status; throw e; }
        return d;
      });
    }, function () { var e = new Error('No connection. Please try again.'); e.code = 'offline'; throw e; });
  }
  var meP = null;
  function me(fresh) { if (!meP || fresh) meP = api('/v1/me').catch(function () { return { user: null, offline: true }; }); return meP; }
  function visited() { return ls(VIS) || []; }
  function photoSrc(d) { return d.photo_url ? API + d.photo_url : d.stock_photo; }

  /* Make a photo small enough to upload fast: longest side 1600 px, WebP (or JPEG where WebP can't be made). */
  function shrink(file) {
    var max = 1600;
    var load = window.createImageBitmap ? createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(file); })
      : new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = URL.createObjectURL(file); });
    return load.then(function (img) {
      var w = img.width, h = img.height, s = Math.min(1, max / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return new Promise(function (ok) {
        c.toBlob(function (b) {
          if (b && b.type === 'image/webp') return ok(b);
          c.toBlob(function (j) { ok(j); }, 'image/jpeg', 0.86);
        }, 'image/webp', 0.84);
      });
    }).catch(function () { var e = new Error('This photo could not be opened. Please choose a JPG or PNG.'); throw e; });
  }

  /* ---------- the sign-up / log-in sheet ---------- */
  var sheet, sheetDone;
  function openSheet(opts) {
    opts = opts || {};
    sheetDone = opts.done || null;
    if (!sheet) build();
    show(opts.mode || 'join');
    sheet.querySelector('[data-later]').textContent = opts.later || 'Not now, just show me the date';
    sheet.querySelector('.acc-why').textContent = opts.why || 'Make a free account: every date you scan lands on your Our dates map, with your own photos and how it went.';
    document.documentElement.classList.add('acc-open');
    sheet.hidden = false;
    requestAnimationFrame(function () { sheet.classList.add('in'); });
    setTimeout(function () { var f = sheet.querySelector('.acc-pane:not([hidden]) input'); if (f) f.focus({ preventScroll: true }); }, still.matches ? 0 : 350);
  }
  function closeSheet(later) {
    if (!sheet) return;
    if (later) ls(SNOOZE, location.pathname);
    sheet.classList.remove('in');
    document.documentElement.classList.remove('acc-open');
    setTimeout(function () { sheet.hidden = true; }, still.matches ? 0 : 320);
  }
  function show(mode) {
    [].forEach.call(sheet.querySelectorAll('.acc-pane'), function (p) { p.hidden = p.getAttribute('data-pane') !== mode; });
    [].forEach.call(sheet.querySelectorAll('.acc-tabs button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-to') === mode ? 'true' : 'false'); });
    sheet.querySelector('.acc-tabs').hidden = mode === 'forgot';
    [].forEach.call(sheet.querySelectorAll('.acc-msg'), function (m) { m.textContent = ''; m.className = 'acc-msg'; });
  }
  function build() {
    sheet = el('div', 'acc-sheet');
    sheet.hidden = true;
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'acc-h');
    sheet.innerHTML =
      '<div class="acc-dim" data-close></div>' +
      '<div class="acc-box">' +
      '<button type="button" class="acc-x" data-close aria-label="Close">×</button>' +
      '<p class="acc-kick">✦ Our dates ✦</p>' +
      '<h2 id="acc-h">Keep this date ♥</h2>' +
      '<p class="acc-why"></p>' +
      '<div class="acc-tabs" role="tablist"><button type="button" role="tab" data-to="join">Create account</button><button type="button" role="tab" data-to="login">Log in</button></div>' +
      '<form class="acc-pane" data-pane="join" novalidate>' +
        '<label>Your name<input name="name" autocomplete="name" required maxlength="80" placeholder="Anna & Tom, or just Anna"></label>' +
        '<label>Email<input name="email" type="email" autocomplete="email" required maxlength="254"></label>' +
        '<label>Phone <span class="opt">(optional)</span><input name="phone" type="tel" autocomplete="tel" maxlength="30"></label>' +
        '<label>Password<span class="acc-pw"><input name="password" type="password" autocomplete="new-password" required minlength="8" placeholder="At least 8 characters"><button type="button" class="acc-eye" aria-label="Show password">Show</button></span></label>' +
        '<label class="acc-check"><input type="checkbox" name="privacy" required><span>I agree to the <a href="/privacy/" target="_blank" rel="noopener">privacy notice</a>.</span></label>' +
        '<label class="acc-check"><input type="checkbox" name="news"><span>Send me new date ideas now and then (you can stop any time).</span></label>' +
        '<p class="acc-msg" role="alert"></p>' +
        '<button class="btn btn-primary acc-go" type="submit">Save my dates</button>' +
      '</form>' +
      '<form class="acc-pane" data-pane="login" novalidate hidden>' +
        '<label>Email<input name="email" type="email" autocomplete="email" required></label>' +
        '<label>Password<span class="acc-pw"><input name="password" type="password" autocomplete="current-password" required><button type="button" class="acc-eye" aria-label="Show password">Show</button></span></label>' +
        '<p class="acc-msg" role="alert"></p>' +
        '<button class="btn btn-primary acc-go" type="submit">Log in</button>' +
        '<p class="acc-alt"><button type="button" class="acc-link" data-to="forgot">Forgot your password?</button></p>' +
      '</form>' +
      '<form class="acc-pane" data-pane="forgot" novalidate hidden>' +
        '<p class="acc-note">Tell us your email and we\'ll send a link to choose a new password.</p>' +
        '<label>Email<input name="email" type="email" autocomplete="email" required></label>' +
        '<p class="acc-msg" role="alert"></p>' +
        '<button class="btn btn-primary acc-go" type="submit">Send the link</button>' +
        '<p class="acc-alt"><button type="button" class="acc-link" data-to="login">Back to log in</button></p>' +
      '</form>' +
      '<p class="acc-later"><button type="button" class="acc-link" data-later>Not now, just show me the date</button></p>' +
      '</div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-close]')) closeSheet(true);
      else if (t.closest('[data-later]')) closeSheet(true);
      else if (t.closest('[data-to]')) show(t.closest('[data-to]').getAttribute('data-to'));
      else if (t.classList.contains('acc-eye')) {
        var i = t.previousElementSibling, v = i.type === 'password';
        i.type = v ? 'text' : 'password'; t.textContent = v ? 'Hide' : 'Show'; t.setAttribute('aria-label', v ? 'Hide password' : 'Show password');
      }
    });
    sheet.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(true); });
    [].forEach.call(sheet.querySelectorAll('form'), function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var mode = f.getAttribute('data-pane'), msg = f.querySelector('.acc-msg'), go = f.querySelector('.acc-go');
        var v = function (n) { var i = f.elements[n]; return i ? (i.type === 'checkbox' ? i.checked : i.value.trim()) : undefined; };
        var b, path;
        if (mode === 'join') {
          if (!v('name')) return say(msg, 'Please tell us your name.');
          if (!/^\S+@\S+\.\S+$/.test(v('email'))) return say(msg, 'Please check your email address.');
          if (f.elements.password.value.length < 8) return say(msg, 'Choose a password with at least 8 characters.');
          if (!v('privacy')) return say(msg, 'Please tick that you agree to the privacy notice.');
          b = { name: v('name'), email: v('email'), phone: v('phone'), password: f.elements.password.value, privacy: true, news: v('news'), paths: visited() };
          path = '/v1/register';
        } else if (mode === 'login') {
          b = { email: v('email'), password: f.elements.password.value, paths: visited() }; path = '/v1/login';
        } else {
          b = { email: v('email') }; path = '/v1/password/forgot';
        }
        go.disabled = true; say(msg, '');
        api(path, { method: 'POST', body: b }).then(function (d) {
          go.disabled = false;
          if (mode === 'forgot') return say(msg, 'If that email has an account, the link is on its way. Check your inbox (and spam).', true);
          meP = Promise.resolve(d);
          f.reset(); closeSheet(false);
          document.dispatchEvent(new CustomEvent('kb:login', { detail: d }));
          if (sheetDone) sheetDone(d);
        }, function (err) {
          go.disabled = false;
          if (err.code === 'exists') { show('login'); sheet.querySelector('[data-pane=login] input[name=email]').value = b.email; return say(sheet.querySelector('[data-pane=login] .acc-msg'), err.message); }
          say(msg, err.message);
        });
      });
    });
  }
  function say(m, t, ok) { m.textContent = t; m.className = 'acc-msg' + (t ? (ok ? ' ok' : ' bad') : ''); return false; }

  window.KB = { api: api, me: me, openSheet: openSheet, closeSheet: closeSheet, shrink: shrink, photoSrc: photoSrc, esc: esc, visited: visited, API: function () { return API; } };

  /* ---------- on a date page ---------- */
  var main = document.querySelector('main.idea'), m = location.pathname.match(/^\/dn\/(\d+)-[a-z0-9]+\/?$/);
  if (!main || !m) return;
  var N = Number(m[1]), PATH = '/dn/' + location.pathname.split('/')[2] + '/', KEY = document.body.getAttribute('data-key') || 'kb-dn';
  var v = visited(); if (v.indexOf(PATH) < 0) { v.push(PATH); ls(VIS, v.slice(-80)); }

  // "Our dates" link in the banner
  var top = main.querySelector('.idea-top');
  if (top) { var a = el('a', 'acc-pill', '♥ Our dates'); a.href = '/our-dates/'; top.appendChild(a); }

  // Text around the heart and the photo button
  var photo = main.querySelector('.photo'), bg = photo && photo.querySelector('.bg');
  var ring, ringText;
  if (photo) {
    photo.removeAttribute('aria-hidden');
    photo.setAttribute('role', 'button'); photo.tabIndex = 0;
    photo.setAttribute('aria-label', 'Add your own photo from this date');
    photo.classList.add('has-ring');
    ring = el('span', 'photo-ring');
    ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<svg viewBox="-12 -10 124 112" focusable="false"><defs><path id="kb-ring" d="M-8.8 28.2C-5.2 63 50 97.8 50 97.8C50 97.8 105.2 63 108.8 28.2"/></defs>' +
      '<text><textPath href="#kb-ring" startOffset="47.5%" text-anchor="end">tap the heart to add your photo</textPath></text>' +
      '<text><textPath href="#kb-ring" startOffset="52.5%" text-anchor="start">or write how it went below</textPath></text>' +
      '<text class="tip" x="50" y="101.5" text-anchor="middle">♥</text></svg>';
    photo.appendChild(ring);
    ringText = ring.querySelectorAll('textPath');
    var file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.hidden = true; photo.appendChild(file);
    var pick = function () {
      me().then(function (d) {
        if (d.user) return file.click();
        openSheet({ why: 'Make a free account to keep your own photo in the heart, and every date you scan on your Our dates map.', done: function () { file.click(); } });
      });
    };
    photo.addEventListener('click', function (e) { if (e.target !== file) pick(); });
    photo.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; file.value = ''; if (!f) return;
      photo.classList.add('busy'); ringSay('saving your photo', 'one moment…');
      shrink(f).then(function (b) { return api('/v1/dates/' + N + '/photo', { method: 'PUT', raw: b }); })
        .then(function (d) { setPhoto(d.date); toast('Photo saved ♥'); })
        .catch(function (e) { toast(e.message, true); paintRing(true); })
        .then(function () { photo.classList.remove('busy'); });
    });
  }
  function setPhoto(d) {
    if (!bg) return;
    if (d && d.photo_url) { bg.style.backgroundImage = 'url("' + API + d.photo_url + '")'; bg.style.backgroundPosition = 'center'; }
    paintRing(!!(d && d.photo_url));
  }
  function ringSay(a, b) { if (ringText) { ringText[0].textContent = a; ringText[1].textContent = b; } }
  function paintRing(has) {
    if (has) ringSay('your photo from this date', 'tap the heart to change it');
    else ringSay('tap the heart to add your photo', 'or write how it went below');
  }

  // "How it went" card, before the footer
  var story = el('div', 'idea-card story-card');
  story.innerHTML = '<h2 class="story-h">How it went</h2>' +
    '<p class="story-s">Only the two of you can see this.</p>' +
    '<div class="story-out"><button class="btn btn-primary" type="button" data-join>Write our story</button></div>';
  var foot = main.querySelector('.idea-foot');
  main.insertBefore(story, foot || null);
  story.addEventListener('click', function (e) {
    if (e.target.closest('[data-join]')) openSheet({ why: 'Make a free account to keep how it went, your photo from the date, and every date you scan on your Our dates map.', done: function () {} });
  });
  function storyForm(d) {
    story.querySelector('.story-out').innerHTML =
      '<form class="story-form"><label>Give this date a name<input name="title" maxlength="120" placeholder="' + esc(d.title) + '"></label>' +
      '<label>What happened, what you loved, what to do again<textarea name="story" rows="5" maxlength="5000"></textarea></label>' +
      '<div class="story-row"><button class="btn btn-primary" type="submit">Save</button><span class="story-ok" role="status"></span></div></form>';
    var f = story.querySelector('form');
    f.elements.title.value = d.story_title || ''; f.elements.story.value = d.story || '';
    var ok = f.querySelector('.story-ok');
    if (d.story_at) ok.textContent = 'Saved ✓';
    f.addEventListener('input', function () { ok.textContent = ''; });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); ok.textContent = 'Saving…';
      api('/v1/dates/' + N + '/story', { method: 'PUT', body: { title: f.elements.title.value, story: f.elements.story.value } })
        .then(function () { ok.textContent = 'Saved ✓'; }, function (err) { ok.textContent = err.message; });
    });
  }
  // "write how it went" on the ring scrolls to the card when logged in
  function toast(t, bad) {
    var x = el('div', 'acc-toast' + (bad ? ' bad' : ''), esc(t)); x.setAttribute('role', 'status');
    document.body.appendChild(x); requestAnimationFrame(function () { x.classList.add('in'); });
    setTimeout(function () { x.classList.remove('in'); setTimeout(function () { x.remove(); }, 400); }, 2600);
  }

  // Ticks follow the couple: the page's saved progress goes to the account and comes back on another phone.
  var lastSent = null, syncing = false;
  function localState() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function pushState(keep) {
    var s = localState(); if (!s || s === lastSent || s === '{}') return;
    var obj; try { obj = JSON.parse(s); } catch (e) { return; }
    lastSent = s;
    api('/v1/dates/' + N + '/state', { method: 'PUT', body: { state: obj }, keepalive: keep }).catch(function () { lastSent = null; });
  }
  function startSync(d) {
    if (syncing) return; syncing = true;
    api('/v1/dates/' + N).then(function (r) {
      var local = localState();
      if (r.state && (!local || local === '{}') && !sessionStorage.getItem('kb-pulled-' + N)) {
        try { localStorage.setItem(KEY, JSON.stringify(r.state)); sessionStorage.setItem('kb-pulled-' + N, '1'); } catch (e) { return; }
        return location.reload();
      }
      lastSent = r.state ? JSON.stringify(r.state) : null;
      pushState();
    }).catch(function () {});
    setInterval(pushState, 4000);
    addEventListener('pagehide', function () { pushState(true); });
  }

  function loggedIn(d) {
    api('/v1/dates', { method: 'POST', body: { path: PATH } }).then(function (r) {
      var date = r.date || {};
      setPhoto(date);
      storyForm(date);
      story.classList.add('mine');
      startSync(date);
    }).catch(function () {});
  }
  document.addEventListener('kb:login', function (e) { loggedIn(e.detail); });
  me().then(function (d) {
    if (d.user) return loggedIn(d);
    if (d.offline) return;
    // Show the date first; ask once per scan, a few seconds in (not again on this page after "Not now").
    if (ls(SNOOZE) === location.pathname) return;
    var asked = false;
    function ask() { if (asked) return; asked = true; removeEventListener('scroll', onScroll); me().then(function (x) { if (!x.user) openSheet(); }); }
    function onScroll() { if (scrollY > innerHeight * 0.9) ask(); }
    setTimeout(ask, 9000);
    addEventListener('scroll', onScroll, { passive: true });
  });
})();
