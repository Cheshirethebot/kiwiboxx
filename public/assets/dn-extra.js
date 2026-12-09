/* Interactive parts of date idea pages (/dn/). Progress is kept on this phone only (localStorage). */
(function () {
  var KEY = document.body.getAttribute('data-key') || 'kb-dn';
  var st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { st = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function items(el) { try { return JSON.parse(el.getAttribute('data-items')); } catch (e) { return []; } }
  function q(el, s) { return el.querySelector(s); }
  /* German pages (kiwiboxx.de, <html lang="de">) get the interface words in German. */
  var DE = /^de/.test(document.documentElement.lang || '');
  var L = { ' of ': ' von ', ' ready': ' erledigt', '{s} of {n}': '{s} von {n}', 'Moment': 'Moment', 'Question': 'Frage',
    'Done ✓': 'Erledigt ✓', 'Mark as done': 'Als erledigt markieren', 'Time is up': 'Die Zeit ist um', 'Continue': 'Weiter',
    'Start': 'Start', 'Pause': 'Pause', 'Tap the button to draw a card': 'Tippe auf den Button, um eine Karte zu ziehen',
    ' card': ' Karte', ' cards': ' Karten', ' left in the pile': ' im Stapel', 'Draw a card': 'Karte ziehen',
    'Draw the next card': 'Nächste Karte ziehen', 'Shuffle the pile again': 'Stapel neu mischen', 'Your date in ': 'Euer Date in ',
    ' steps': ' Schritten', 'Steps': 'Schritte', 'Step ': 'Schritt ', 'Step 1 · start here': 'Schritt 1 · hier geht\'s los',
    ' · last step': ' · letzter Schritt', 'Done, open step ': 'Erledigt, Schritt ', 'Done, that was our date ♥': 'Erledigt, das war unser Date ♥',
    'All done. We hope it was a lovely evening ♥': 'Alles erledigt. Wir hoffen, es war ein schöner Abend ♥',
    'Go from top to bottom: the next step opens as you scroll. Tap a bar to jump.': 'Geht von oben nach unten: Der nächste Schritt öffnet sich beim Scrollen. Tippt auf einen Balken, um zu springen.' };
  function T(x) { return DE && L[x] != null ? L[x] : x; }
  /* Card change: the old card slides away (left for forward, right for back), the new one comes in. */
  function swap(card, text, back) {
    var c = back ? 'out-back' : 'out';
    card.classList.add(c);
    setTimeout(function () { card.textContent = text; card.classList.remove(c); }, 200);
  }

  /* Checklist progress: segments + "2 of 4 ready" above every checklist */
  [].forEach.call(document.querySelectorAll('ul.check'), function (ul) {
    var boxes = ul.querySelectorAll('input'), bar = document.createElement('div'), segs = '';
    [].forEach.call(boxes, function () { segs += '<i></i>'; });
    bar.className = 'check-bar'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<span class="segs">' + segs + '</span><span class="cnt"></span>';
    ul.parentNode.insertBefore(bar, ul);
    function paint() {
      var n = 0;
      [].forEach.call(boxes, function (b, i) { bar.firstChild.children[i].className = b.checked ? 'on' : ''; if (b.checked) n++; });
      bar.lastChild.textContent = n + T(' of ') + boxes.length + T(' ready');
    }
    ul.addEventListener('change', paint);
    setTimeout(paint, 0);
  });

  /* Checklists: <ul class="check" data-id="…"> inside a section with <p class="ready"> */
  [].forEach.call(document.querySelectorAll('.check[data-id]'), function (ul) {
    var id = ul.getAttribute('data-id'), boxes = ul.querySelectorAll('input'), sec = ul.closest('section');
    var saved = st[id] || [];
    function upd() {
      var all = true;
      [].forEach.call(boxes, function (b, i) { saved[i] = b.checked; if (!b.checked) all = false; });
      sec.classList.toggle('check-done', all);
    }
    [].forEach.call(boxes, function (b, i) {
      b.checked = !!saved[i];
      b.addEventListener('change', function () { upd(); st[id] = saved; save(); });
    });
    upd();
  });

  /* Compare deck: both write an answer, reveal, then tap Same / Different. Score at the end. */
  [].forEach.call(document.querySelectorAll('.compare[data-id]'), function (box) {
    var id = box.getAttribute('data-id'), Q = items(box), s = st[id] || { pos: 0, res: [] };
    var card = q(box, '.qcard'), num = q(box, '.qnum'), dots = q(box, '.dots');
    var tpl = box.getAttribute('data-score') || T('{s} of {n}');
    Q.forEach(function () { dots.appendChild(document.createElement('i')); });
    function render(anim, back) {
      box.classList.toggle('finished', s.pos >= Q.length);
      [].forEach.call(dots.children, function (d, i) {
        d.className = (s.res[i] === 1 ? 'same' : s.res[i] === 0 ? 'diff' : '') + (i === s.pos ? ' cur' : '');
      });
      if (s.pos >= Q.length) {
        var same = s.res.filter(function (r) { return r === 1; }).length;
        q(box, '.score-n').textContent = same + ' / ' + Q.length;
        q(box, '.score-t').textContent = tpl.replace('{s}', same).replace('{n}', Q.length).replace('{d}', Q.length - same);
        return;
      }
      num.textContent = (box.getAttribute('data-label') || T('Moment')) + ' ' + (s.pos + 1) + T(' of ') + Q.length;
      if (anim) swap(card, Q[s.pos], back); else card.textContent = Q[s.pos];
      q(box, '.back').disabled = s.pos === 0;
    }
    function answer(v) { s.res[s.pos] = v; s.pos++; st[id] = s; save(); render(true); }
    q(box, '.same').addEventListener('click', function () { answer(1); });
    q(box, '.diff').addEventListener('click', function () { answer(0); });
    q(box, '.back').addEventListener('click', function () { if (s.pos > 0) { s.pos--; st[id] = s; save(); render(true, true); } });
    q(box, '.again').addEventListener('click', function () { s = { pos: 0, res: [] }; st[id] = s; save(); render(true); });
    render(false);
  });

  /* Question flipper: simple deck of questions with Back / Next */
  [].forEach.call(document.querySelectorAll('.flip[data-id]'), function (box) {
    var id = box.getAttribute('data-id'), Q = items(box), pos = st[id] || 0;
    var card = q(box, '.qcard'), num = q(box, '.qnum'), back = q(box, '.back'), next = q(box, '.next');
    function render(anim, bk) {
      num.textContent = T('Question') + ' ' + (pos + 1) + T(' of ') + Q.length;
      if (anim) swap(card, Q[pos], bk); else card.textContent = Q[pos];
      back.disabled = pos === 0; next.disabled = pos === Q.length - 1;
    }
    back.addEventListener('click', function () { if (pos > 0) { pos--; st[id] = pos; save(); render(true, true); } });
    next.addEventListener('click', function () { if (pos < Q.length - 1) { pos++; st[id] = pos; save(); render(true); } });
    render(false);
  });

  /* Missions: each <li> has a .btn that marks it done (tap again to undo) */
  [].forEach.call(document.querySelectorAll('.missions[data-id]'), function (ol) {
    var id = ol.getAttribute('data-id'), lis = ol.querySelectorAll('li'), done = st[id] || [];
    var sec = ol.closest('section');
    function upd() {
      var all = true;
      [].forEach.call(lis, function (li, i) {
        li.classList.toggle('done', !!done[i]);
        var b = q(li, '.btn'); b.textContent = done[i] ? T('Done ✓') : T('Mark as done');
        b.setAttribute('aria-pressed', done[i] ? 'true' : 'false');
        if (!done[i]) all = false;
      });
      sec.classList.toggle('missions-done', all);
    }
    [].forEach.call(lis, function (li, i) {
      q(li, '.btn').addEventListener('click', function () { done[i] = !done[i]; st[id] = done; save(); upd(); });
    });
    upd();
  });

  /* Timer: <div class="timer-box" data-id data-secs="180"> with .t-time .t-start .t-reset */
  [].forEach.call(document.querySelectorAll('.timer-box[data-id]'), function (box) {
    var total = +box.getAttribute('data-secs') || 60, left = total, iv = null;
    var t = q(box, '.t-time'), start = q(box, '.t-start'), done = box.getAttribute('data-done') || T('Time is up');
    var bar = document.createElement('div'); bar.className = 't-bar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>';
    t.parentNode.insertBefore(bar, t.nextSibling);
    function fmt(s) { var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = ('0' + (s % 60)).slice(-2); return h ? h + ':' + ('0' + m).slice(-2) + ':' + x : m + ':' + x; }
    function show() { t.textContent = left > 0 ? fmt(left) : done; box.classList.toggle('t-over', left <= 0); box.style.setProperty('--p', (total - left) / total); }
    function stop() { clearInterval(iv); iv = null; start.textContent = left < total && left > 0 ? T('Continue') : T('Start'); }
    start.addEventListener('click', function () {
      if (iv) { stop(); return; }
      if (left <= 0) left = total;
      start.textContent = T('Pause');
      iv = setInterval(function () { left--; show(); if (left <= 0) { stop(); try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} } }, 1000);
      show();
    });
    q(box, '.t-reset').addEventListener('click', function () { stop(); left = total; show(); start.textContent = T('Start'); });
    show();
  });

  /* Draw: random card from a pile, no repeats until the pile is empty */
  [].forEach.call(document.querySelectorAll('.draw[data-id]'), function (box) {
    var id = box.getAttribute('data-id'), Q = items(box), s = st[id] || { used: [], cur: -1 };
    var card = q(box, '.qcard'), left = q(box, '.left'), btn = q(box, '.draw-btn');
    function render(anim) {
      var txt = s.cur < 0 ? (box.getAttribute('data-empty') || T('Tap the button to draw a card')) : Q[s.cur];
      if (anim) swap(card, txt); else card.textContent = txt;
      if (anim) setTimeout(function () { card.classList.toggle('face-down', s.cur < 0); }, 200); else card.classList.toggle('face-down', s.cur < 0);
      var n = Q.length - s.used.length;
      left.textContent = n + (n === 1 ? T(' card') : T(' cards')) + T(' left in the pile');
      btn.textContent = n ? (s.cur < 0 ? T('Draw a card') : T('Draw the next card')) : T('Shuffle the pile again');
    }
    btn.addEventListener('click', function () {
      if (s.used.length >= Q.length) { s = { used: [], cur: -1 }; }
      else {
        var free = Q.map(function (_, i) { return i; }).filter(function (i) { return s.used.indexOf(i) < 0; });
        s.cur = free[Math.floor(Math.random() * free.length)]; s.used.push(s.cur);
      }
      st[id] = s; save(); render(true);
    });
    render(false);
  });

  /* Score: two players, editable names, +1 / −1 */
  [].forEach.call(document.querySelectorAll('.score-box[data-id]'), function (box) {
    var id = box.getAttribute('data-id'), s = st[id] || { n: ['', ''], p: [0, 0] };
    var cols = box.querySelectorAll('.sc');
    function render() {
      [].forEach.call(cols, function (c, i) { q(c, '.sc-n').textContent = s.p[i]; });
      var lead = s.p[0] === s.p[1] ? -1 : (s.p[0] > s.p[1] ? 0 : 1);
      [].forEach.call(cols, function (c, i) { c.classList.toggle('lead', i === lead); });
    }
    [].forEach.call(cols, function (c, i) {
      var inp = q(c, 'input'); inp.value = s.n[i] || '';
      inp.addEventListener('input', function () { s.n[i] = inp.value; st[id] = s; save(); });
      q(c, '.plus').addEventListener('click', function () { s.p[i]++; st[id] = s; save(); render(); });
      q(c, '.minus').addEventListener('click', function () { if (s.p[i] > 0) s.p[i]--; st[id] = s; save(); render(); });
    });
    q(box, '.sc-reset').addEventListener('click', function () { s.p = [0, 0]; st[id] = s; save(); render(); });
    render();
  });

  /* Bingo: 3x3 grid, tap to mark, message on a full line */
  [].forEach.call(document.querySelectorAll('.bingo[data-id]'), function (box) {
    var id = box.getAttribute('data-id'), Q = items(box), on = st[id] || [];
    var grid = q(box, '.bg-grid'), L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    Q.forEach(function (txt, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = txt;
      b.addEventListener('click', function () { on[i] = !on[i]; st[id] = on; save(); upd(); });
      grid.appendChild(b);
    });
    function upd() {
      [].forEach.call(grid.children, function (b, i) { b.classList.toggle('on', !!on[i]); b.setAttribute('aria-pressed', on[i] ? 'true' : 'false'); });
      var win = L.some(function (l) { return l.every(function (i) { return on[i]; }); });
      var full = Q.every(function (_, i) { return on[i]; });
      box.classList.toggle('bingo-line', win && !full); box.classList.toggle('bingo-full', full);
    }
    upd();
  });

  /* Rate: rows with an optional name field and 1–5 hearts */
  [].forEach.call(document.querySelectorAll('.rate[data-id]'), function (box) {
    var id = box.getAttribute('data-id'), s = st[id] || { n: [], r: [] };
    [].forEach.call(box.querySelectorAll('.rt'), function (row, i) {
      var inp = q(row, 'input'), hs = row.querySelectorAll('.h');
      if (inp) { inp.value = s.n[i] || ''; inp.addEventListener('input', function () { s.n[i] = inp.value; st[id] = s; save(); }); }
      function paint() { [].forEach.call(hs, function (h, k) { h.classList.toggle('on', k < (s.r[i] || 0)); h.setAttribute('aria-pressed', k < (s.r[i] || 0) ? 'true' : 'false'); }); }
      [].forEach.call(hs, function (h, k) { h.addEventListener('click', function () { s.r[i] = s.r[i] === k + 1 ? 0 : k + 1; st[id] = s; save(); paint(); }); });
      paint();
    });
  });

  /* Write: text boxes kept on this phone */
  [].forEach.call(document.querySelectorAll('.write[data-id]'), function (box) {
    var id = box.getAttribute('data-id'), s = st[id] || [];
    [].forEach.call(box.querySelectorAll('textarea'), function (ta, i) {
      ta.value = s[i] || '';
      ta.addEventListener('input', function () { s[i] = ta.value; st[id] = s; save(); });
    });
  });

  /* Coin: pick one of two outcomes at random */
  [].forEach.call(document.querySelectorAll('.coin[data-id]'), function (box) {
    var Q = items(box), out = q(box, '.coin-out'), btn = q(box, '.coin-btn');
    btn.addEventListener('click', function () {
      out.classList.add('spin'); out.textContent = '…';
      setTimeout(function () { out.classList.remove('spin'); out.textContent = Q[Math.floor(Math.random() * Q.length)]; }, 600);
    });
  });

  /* Steps: the sections after the date description become one evening in order.
     Each step is closed at first and shows its number, title and a one-line preview. Tapping a step (or its bar
     at the top) opens it; scrolling down opens the next steps as they come up; "Done, open step N" ticks the step
     off, folds it and opens the next. Opening and closing slide (height animated in JS, so every browser shows it).
     Which steps are open and done is kept on this phone. */
  (function () {
    var secs = [].slice.call(document.querySelectorAll('main.idea > section.idea-card'));
    if (!secs.length) return;
    var sk = 'steps2', s = st[sk] || {};   // 'steps2': steps were combined on 8 Dec 2026, so older saved positions no longer match
    if (!s.done) s.done = [];
    if (!s.opened) s.opened = typeof s.open === 'number' && s.open >= 0 ? [s.open] : (s.open === -1 ? [] : [0]);
    if (typeof s.cur !== 'number') s.cur = s.opened.length ? s.opened[s.opened.length - 1] : -1;
    delete s.open;
    var n = secs.length, bodies = [], inners = [];
    var still = matchMedia('(prefers-reduced-motion: reduce)');
    var EASE = 'cubic-bezier(.2,.85,.25,1)';
    var intro = document.createElement('div');
    intro.className = 'steps-intro';
    intro.innerHTML = '<p class="si-t">' + T('Your date in ') + n + T(' steps') + '</p><p class="si-s"></p><div class="si-bar" role="group" aria-label="' + T('Steps') + '"><span class="si-glide" aria-hidden="true"></span></div>';
    secs[0].parentNode.insertBefore(intro, secs[0]);
    var bar = intro.querySelector('.si-bar'), glide = bar.firstChild, dots = [];
    function isOpen(i) { return s.opened.indexOf(i) >= 0; }
    function go(sec, wait) { setTimeout(function () { sec.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' }); }, wait || 80); }

    secs.forEach(function (sec, i) {
      var h = sec.querySelector('h2');
      var d = document.createElement('button'); d.type = 'button'; d.className = 'si-dot';
      d.setAttribute('aria-label', T('Step ') + (i + 1) + (h ? ': ' + h.textContent.trim() : ''));
      d.addEventListener('click', function () { open(i); go(sec, still.matches ? 0 : 120); });
      bar.appendChild(d); dots.push(d);
    });
    secs.forEach(function (sec, i) {
      var h = sec.querySelector('h2'); if (!h) return;
      var prev = sec.querySelector(':scope > p');
      var hint = prev ? prev.textContent.trim() : '';
      if (hint.length > 70) hint = hint.slice(0, 68).replace(/\s+\S*$/, '') + '…';
      var body = document.createElement('div'); body.className = 'step-body'; body.id = 'step-b' + i;
      var inner = document.createElement('div'); inner.className = 'step-inner';
      while (h.nextSibling) inner.appendChild(h.nextSibling);
      body.appendChild(inner); sec.appendChild(body);
      bodies[i] = body; inners[i] = inner;
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'step-tog';
      btn.setAttribute('aria-controls', body.id);
      btn.innerHTML = '<span class="st-when">' + (i === 0 ? T('Step 1 · start here') : i === n - 1 ? T('Step ') + n + T(' · last step') : T('Step ') + (i + 1) + T(' of ') + n) + '</span>' +
        '<span class="st-title"></span><span class="st-hint"></span><span class="st-chev" aria-hidden="true"></span>';
      btn.querySelector('.st-title').textContent = h.textContent;
      btn.querySelector('.st-hint').textContent = hint;
      h.textContent = ''; h.appendChild(btn);
      var next = document.createElement('div'); next.className = 'step-next';
      next.innerHTML = '<button type="button" class="btn btn-ghost">' + (i < n - 1 ? T('Done, open step ') + (i + 2) + (DE ? ' öffnen' : '') : T('Done, that was our date ♥')) + '</button>';
      inner.appendChild(next);
      btn.addEventListener('click', function () { if (isOpen(i)) close(i); else open(i); });
      next.firstChild.addEventListener('click', function () {
        s.done[i] = true;
        close(i);
        if (i < n - 1) { open(i + 1); go(secs[i + 1], still.matches ? 0 : 200); }
        else { s.cur = -1; save2(); paint(); go(secs[i], 200); }
      });
    });
    document.body.classList.add('has-steps');
    function save2() { st[sk] = s; save(); }

    /* Height slides from 0 to the content (or back), then the content fades and drops in. */
    function animateBody(i, opening) {
      var body = bodies[i], inner = inners[i]; if (!body || still.matches || !body.animate) return;
      var h = inner.scrollHeight;
      body.getAnimations().forEach(function (a) { a.cancel(); });
      body.animate(opening ? [{ height: '0px' }, { height: h + 'px' }] : [{ height: h + 'px' }, { height: '0px' }],
        { duration: Math.min(620, 260 + h * 0.35), easing: EASE });
      if (opening) inner.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }],
        { duration: 380, delay: 90, easing: 'ease-out', fill: 'backwards' });
    }
    function open(i) {
      if (!isOpen(i)) { s.opened.push(i); s.cur = i; save2(); paint(); animateBody(i, true); }
      else { s.cur = i; save2(); paint(); }
    }
    function close(i) {
      if (!isOpen(i)) return;
      s.opened = s.opened.filter(function (x) { return x !== i; });
      if (s.cur === i) s.cur = s.opened.length ? s.opened[s.opened.length - 1] : -1;
      save2(); paint(); animateBody(i, false);
    }
    function paint() {
      var all = true;
      secs.forEach(function (sec, i) {
        var o = isOpen(i);
        sec.classList.toggle('is-open', o); sec.classList.toggle('is-done', !!s.done[i]); sec.classList.toggle('is-cur', s.cur === i);
        var b = sec.querySelector('.step-tog'); if (b) b.setAttribute('aria-expanded', o ? 'true' : 'false');
        if (bodies[i]) bodies[i].inert = !o;
        dots[i].className = 'si-dot' + (s.done[i] ? ' on' : '') + (s.cur === i ? ' cur' : '');
        dots[i].setAttribute('aria-current', s.cur === i ? 'step' : 'false');
        if (!s.done[i]) all = false;
      });
      intro.classList.toggle('all', all);
      place();
      intro.querySelector('.si-s').textContent = all ? T('All done. We hope it was a lovely evening ♥') : T('Go from top to bottom: the next step opens as you scroll. Tap a bar to jump.');
    }
    /* The crimson outline glides to the current step's bar (and hides when no step is open). */
    function place() {
      var d = dots[s.cur];
      glide.classList.toggle('off', !d);
      if (!d) return;
      glide.style.width = d.offsetWidth + 'px';
      glide.style.transform = 'translateX(' + d.offsetLeft + 'px)';
    }
    glide.classList.add('still');
    paint();
    requestAnimationFrame(function () { requestAnimationFrame(function () { glide.classList.remove('still'); }); });
    addEventListener('resize', function () { glide.classList.add('still'); place(); requestAnimationFrame(function () { glide.classList.remove('still'); }); });

    /* Scrolling down: each step card rises in as it comes up, and a closed step that isn't done yet opens
       by itself once its title reaches the upper part of the screen. Scrolling up never opens or closes anything. */
    if (!('IntersectionObserver' in window)) return;
    var lastY = scrollY, down = false;
    addEventListener('scroll', function () { down = scrollY > lastY; lastY = scrollY; }, { passive: true });
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        if (still.matches || !e.target.animate || e.boundingClientRect.top < innerHeight * 0.5) return;
        e.target.animate([{ opacity: 0, transform: 'translateY(26px) scale(.98)' }, { opacity: 1, transform: 'none' }],
          { duration: 520, easing: EASE });
      });
    }, { threshold: 0.05 });
    var reach = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = secs.indexOf(e.target);
        if (!e.isIntersecting || !down || isOpen(i) || s.done[i]) return;
        open(i);
      });
    }, { rootMargin: '0px 0px -45% 0px', threshold: 0 });
    secs.forEach(function (sec) {
      if (sec.getBoundingClientRect().top > innerHeight) seen.observe(sec);
      reach.observe(sec);
    });
  })();
})();
