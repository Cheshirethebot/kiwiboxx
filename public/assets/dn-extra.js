/* Interactive parts of date idea pages (/dn/). Progress is kept on this phone only (localStorage). */
(function () {
  var KEY = document.body.getAttribute('data-key') || 'kb-dn';
  var st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { st = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function items(el) { try { return JSON.parse(el.getAttribute('data-items')); } catch (e) { return []; } }
  function q(el, s) { return el.querySelector(s); }
  function swap(card, text) {
    card.classList.add('swap');
    setTimeout(function () { card.textContent = text; card.classList.remove('swap'); }, 180);
  }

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
    function render(anim) {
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
      num.textContent = 'Moment ' + (s.pos + 1) + ' of ' + Q.length;
      if (anim) swap(card, Q[s.pos]); else card.textContent = Q[s.pos];
      q(box, '.back').disabled = s.pos === 0;
    }
    function answer(v) { s.res[s.pos] = v; s.pos++; st[id] = s; save(); render(true); }
    q(box, '.same').addEventListener('click', function () { answer(1); });
    q(box, '.diff').addEventListener('click', function () { answer(0); });
    q(box, '.back').addEventListener('click', function () { if (s.pos > 0) { s.pos--; st[id] = s; save(); render(true); } });
    q(box, '.again').addEventListener('click', function () { s = { pos: 0, res: [] }; st[id] = s; save(); render(true); });
    render(false);
  });

  /* Question flipper: simple deck of questions with Back / Next */
  [].forEach.call(document.querySelectorAll('.flip[data-id]'), function (box) {
    var id = box.getAttribute('data-id'), Q = items(box), pos = st[id] || 0;
    var card = q(box, '.qcard'), num = q(box, '.qnum'), back = q(box, '.back'), next = q(box, '.next');
    function render(anim) {
      num.textContent = 'Question ' + (pos + 1) + ' of ' + Q.length;
      if (anim) swap(card, Q[pos]); else card.textContent = Q[pos];
      back.disabled = pos === 0; next.disabled = pos === Q.length - 1;
    }
    back.addEventListener('click', function () { if (pos > 0) { pos--; st[id] = pos; save(); render(true); } });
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
        var b = q(li, '.btn'); b.textContent = done[i] ? 'Done ✓ (tap to undo)' : 'Mission done ✓';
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
})();
