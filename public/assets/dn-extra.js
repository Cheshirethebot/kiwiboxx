/* Interactive parts of date idea pages (/dn/). Progress is kept on this phone only (localStorage). */
(function () {
  var KEY = document.body.getAttribute('data-key') || 'kb-dn';
  var st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { st = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function items(el) { try { return JSON.parse(el.getAttribute('data-items')); } catch (e) { return []; } }
  function q(el, s) { return el.querySelector(s); }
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
      bar.lastChild.textContent = n + ' of ' + boxes.length + ' ready';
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
    var tpl = box.getAttribute('data-score') || '{s} of {n}';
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
      num.textContent = (box.getAttribute('data-label') || 'Moment') + ' ' + (s.pos + 1) + ' of ' + Q.length;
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
      num.textContent = 'Question ' + (pos + 1) + ' of ' + Q.length;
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
        var b = q(li, '.btn'); b.textContent = done[i] ? 'Done ✓' : 'Mark as done';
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
    var t = q(box, '.t-time'), start = q(box, '.t-start'), done = box.getAttribute('data-done') || 'Time is up';
    var bar = document.createElement('div'); bar.className = 't-bar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>';
    t.parentNode.insertBefore(bar, t.nextSibling);
    function fmt(s) { var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = ('0' + (s % 60)).slice(-2); return h ? h + ':' + ('0' + m).slice(-2) + ':' + x : m + ':' + x; }
    function show() { t.textContent = left > 0 ? fmt(left) : done; box.classList.toggle('t-over', left <= 0); box.style.setProperty('--p', (total - left) / total); }
    function stop() { clearInterval(iv); iv = null; start.textContent = left < total && left > 0 ? 'Continue' : 'Start'; }
    start.addEventListener('click', function () {
      if (iv) { stop(); return; }
      if (left <= 0) left = total;
      start.textContent = 'Pause';
      iv = setInterval(function () { left--; show(); if (left <= 0) { stop(); try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} } }, 1000);
      show();
    });
    q(box, '.t-reset').addEventListener('click', function () { stop(); left = total; show(); start.textContent = 'Start'; });
    show();
  });

  /* Draw: random card from a pile, no repeats until the pile is empty */
  [].forEach.call(document.querySelectorAll('.draw[data-id]'), function (box) {
    var id = box.getAttribute('data-id'), Q = items(box), s = st[id] || { used: [], cur: -1 };
    var card = q(box, '.qcard'), left = q(box, '.left'), btn = q(box, '.draw-btn');
    function render(anim) {
      var txt = s.cur < 0 ? (box.getAttribute('data-empty') || 'Tap the button to draw a card') : Q[s.cur];
      if (anim) swap(card, txt); else card.textContent = txt;
      if (anim) setTimeout(function () { card.classList.toggle('face-down', s.cur < 0); }, 200); else card.classList.toggle('face-down', s.cur < 0);
      var n = Q.length - s.used.length;
      left.textContent = n + (n === 1 ? ' card' : ' cards') + ' left in the pile';
      btn.textContent = n ? (s.cur < 0 ? 'Draw a card' : 'Draw the next card') : 'Shuffle the pile again';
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
     Each step is closed at first and shows its number, title and a one-line preview; one step is open at a time;
     "Done, next step" ticks it off and opens the next. Which steps are done is kept on this phone. */
  (function () {
    var secs = [].slice.call(document.querySelectorAll('main.idea > section.idea-card'));
    if (!secs.length) return;
    var sk = 'steps', s = st[sk] || { done: [], open: 0 };
    var n = secs.length;
    var intro = document.createElement('div');
    intro.className = 'steps-intro';
    intro.innerHTML = '<p class="si-t">Your date in ' + n + ' steps</p><p class="si-s">Open one at a time, from top to bottom. Tap a step to see it.</p><div class="si-bar" role="group" aria-label="Steps"><span class="si-glide" aria-hidden="true"></span></div>';
    secs[0].parentNode.insertBefore(intro, secs[0]);
    var bar = intro.querySelector('.si-bar'), glide = bar.firstChild, dots = [];
    var still = matchMedia('(prefers-reduced-motion: reduce)');
    function go(sec) { setTimeout(function () { sec.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' }); }, 80); }
    secs.forEach(function (sec, i) {
      var h = sec.querySelector('h2');
      var d = document.createElement('button'); d.type = 'button'; d.className = 'si-dot';
      d.setAttribute('aria-label', 'Step ' + (i + 1) + (h ? ': ' + h.textContent.trim() : ''));
      d.addEventListener('click', function () { s.open = i; save2(); paint(); go(sec); });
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
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'step-tog';
      btn.setAttribute('aria-controls', body.id);
      btn.innerHTML = '<span class="st-when">' + (i === 0 ? 'Step 1 · start here' : i === n - 1 ? 'Step ' + n + ' · last step' : 'Step ' + (i + 1) + ' of ' + n) + '</span>' +
        '<span class="st-title"></span><span class="st-hint"></span><span class="st-chev" aria-hidden="true"></span>';
      btn.querySelector('.st-title').textContent = h.textContent;
      btn.querySelector('.st-hint').textContent = hint;
      h.textContent = ''; h.appendChild(btn);
      var next = document.createElement('div'); next.className = 'step-next';
      next.innerHTML = '<button type="button" class="btn btn-ghost">' + (i < n - 1 ? 'Done, open step ' + (i + 2) : 'Done, that was our date ♥') + '</button>';
      inner.appendChild(next);
      btn.addEventListener('click', function () { s.open = s.open === i ? -1 : i; save2(); paint(); });
      next.firstChild.addEventListener('click', function () {
        s.done[i] = true; s.open = i < n - 1 ? i + 1 : -1; save2(); paint();
        go(secs[i < n - 1 ? i + 1 : i]);
      });
    });
    document.body.classList.add('has-steps');
    function save2() { st[sk] = s; save(); }
    function paint() {
      var all = true;
      secs.forEach(function (sec, i) {
        var open = s.open === i;
        sec.classList.toggle('is-open', open); sec.classList.toggle('is-done', !!s.done[i]);
        var b = sec.querySelector('.step-tog'); if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
        var body = sec.querySelector('.step-body'); if (body) body.inert = !open;
        dots[i].className = 'si-dot' + (s.done[i] ? ' on' : '') + (open ? ' cur' : '');
        dots[i].setAttribute('aria-current', open ? 'step' : 'false');
        if (!s.done[i]) all = false;
      });
      intro.classList.toggle('all', all);
      place();
      intro.querySelector('.si-s').textContent = all ? 'All done. We hope it was a lovely evening ♥' : 'Open one at a time, from top to bottom. Tap a step to see it.';
    }
    /* The crimson outline glides to the open step's dot (and hides when every step is closed). */
    function place() {
      var d = dots[s.open];
      glide.classList.toggle('off', !d);
      if (!d) return;
      glide.style.width = d.offsetWidth + 'px';
      glide.style.transform = 'translateX(' + d.offsetLeft + 'px)';
    }
    glide.classList.add('still');
    paint();
    requestAnimationFrame(function () { requestAnimationFrame(function () { glide.classList.remove('still'); }); });
    addEventListener('resize', function () { glide.classList.add('still'); place(); requestAnimationFrame(function () { glide.classList.remove('still'); }); });
  })();
})();
