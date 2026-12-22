/* Gesti al tocco (NM): cerchio da trascinare per confermare, trascinare sul numero, firma col dito,
   tirare giù per aggiornare, scorrere di lato tra le schede. Un solo file, senza librerie: si può copiare così in altre app.
   Su iPhone la vibrazione non esiste per le pagine web: al suo posto un lampo e un piccolo movimento (lampo()). */
(function () {
  'use strict';
  var CSS = '' +
    /* lampo e piccolo movimento (al posto della vibrazione) */
    '@keyframes gt-fl{0%{filter:brightness(1.9)}100%{filter:none}}@keyframes gt-nu{0%{transform:translateY(0)}30%{transform:translateY(3px)}100%{transform:translateY(0)}}' +
    '.gt-flash{animation:gt-fl .35s,gt-nu .25s}' +
    /* cerchio da trascinare */
    '.gt-sl{position:relative;height:56px;border-radius:28px;background:var(--card-2,#1A3150);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;margin:6px 0;outline:none}' +
    '.gt-sl:focus-visible{box-shadow:0 0 0 2px var(--accent,#2EC4B6)}' +
    '.gt-sl-f{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--accent-bg,rgba(46,196,182,.15))}' +
    '.gt-sl.danger .gt-sl-f{background:var(--late-bg,rgba(255,107,94,.17))}' +
    '.gt-sl-t{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-left:44px;font-size:.92rem;color:var(--muted,#93A8C2);pointer-events:none;white-space:nowrap}' +
    '.gt-sl-k{position:absolute;left:4px;top:4px;width:48px;height:48px;border-radius:50%;background:var(--accent,#2EC4B6);color:var(--accent-ink,#03201D);display:flex;align-items:center;justify-content:center;touch-action:none;cursor:grab}' +
    '.gt-sl.danger .gt-sl-k{background:var(--late,#FF6B5E);color:#fff}' +
    '.gt-sl.ok .gt-sl-k{background:var(--ok,#4ADE9B);color:#03201D}' +
    '.gt-sl-k svg{width:22px;height:22px}' +
    /* numero da trascinare con + e - accanto */
    '.gt-num{display:flex;align-items:stretch;gap:6px}.gt-num input{flex:1;min-width:0;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.gt-num input.gt-drag{background:var(--card-2,#1A3150);box-shadow:0 0 0 2px var(--accent,#2EC4B6)}' +
    '.gt-num button{flex:0 0 40px;border:0;border-radius:10px;background:var(--card-2,#1A3150);color:var(--ink,#fff);font-size:1.3rem;line-height:1;padding:0}' +
    '.gt-num.sm button{flex-basis:30px;font-size:1.1rem}' +
    /* firma */
    '.gt-fi{width:100%;height:150px;background:#f4f7fa;border-radius:12px;touch-action:none;display:block}' +
    '.gt-fi-bar{display:flex;gap:10px;align-items:center;margin-top:6px}' +
    /* tira giù */
    '.gt-ptr{position:fixed;left:0;right:0;top:0;z-index:60;display:flex;justify-content:center;pointer-events:none;transform:translateY(-60px);padding-top:env(safe-area-inset-top,0)}' +
    '.gt-ptr span{margin-top:10px;background:var(--card,#11223A);color:var(--ink,#fff);border:1px solid var(--line,#26405c);padding:8px 16px;border-radius:20px;font-size:.88rem;box-shadow:0 4px 14px rgba(0,0,0,.4)}' +
    'body{overscroll-behavior-y:contain}' +
    /* entrata di lato tra le schede */
    '@keyframes gt-il{from{opacity:.2;transform:translateX(28px)}to{opacity:1;transform:none}}@keyframes gt-ir{from{opacity:.2;transform:translateX(-28px)}to{opacity:1;transform:none}}' +
    '.gt-in-l{animation:gt-il .22s ease-out}.gt-in-r{animation:gt-ir .22s ease-out}' +
    /* scorri la riga, riordino, spunta trascinando, foto */
    '.gt-rs{touch-action:pan-y}.gt-rs.gt-rs-d{transition:none;position:relative;z-index:1}' +
    '.gt-h{flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:var(--muted,#93A8C2);touch-action:none;user-select:none;-webkit-user-select:none;border:0;background:none;font-size:1.3rem;cursor:grab}' +
    '.gt-up{position:relative;z-index:3;background:var(--card-2,#1A3150);box-shadow:0 8px 20px rgba(0,0,0,.5);transition:none!important}' +
    '.gt-mv{transition:transform .16s}' +
    '.gt-cb{flex:none;touch-action:none}.gt-pr{background:var(--accent-bg,rgba(46,196,182,.15))}' +
    '.gt-num button{-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;touch-action:manipulation}' +
    '@media (prefers-reduced-motion:reduce){.gt-flash,.gt-in-l,.gt-in-r,.gt-mv{animation:none;transition:none}}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function lampo(el) {
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) { }
    if (!el) return; el.classList.remove('gt-flash'); void el.offsetWidth; el.classList.add('gt-flash');
    setTimeout(function () { el.classList.remove('gt-flash'); }, 450);
  }

  /* ---------- cerchio da trascinare fino in fondo ---------- */
  function slider(host, label, danger, onDone) {
    host.innerHTML = '<div class="gt-sl' + (danger ? ' danger' : '') + '" role="button" tabindex="0" aria-label="' + label + '. Trascina il cerchio fino in fondo, oppure premi Invio."><div class="gt-sl-f"></div><div class="gt-sl-t">' + label + '</div><div class="gt-sl-k">' + ARROW + '</div></div>';
    var s = host.firstChild, k = s.querySelector('.gt-sl-k'), f = s.querySelector('.gt-sl-f'), x0 = null, max = 0, done = false;
    function fin() { if (done) return; done = true; k.style.transition = 'left .15s'; k.style.left = (4 + max) + 'px'; f.style.width = '100%'; s.classList.add('ok'); lampo(s); setTimeout(function () { onDone(host); }, 120); setTimeout(function () { done = false; s.classList.remove('ok'); k.style.transition = 'left .25s'; k.style.left = '4px'; f.style.width = '0'; }, 900); }
    function set(px) { px = Math.max(0, Math.min(max, px)); k.style.left = (4 + px) + 'px'; f.style.width = (px + 28) + 'px'; }
    k.addEventListener('pointerdown', function (e) { if (done) return; x0 = e.clientX; max = Math.max(0, s.clientWidth - k.offsetWidth - 8); k.style.transition = 'none'; try { k.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); });
    k.addEventListener('pointermove', function (e) { if (x0 == null) return; set(e.clientX - x0); });
    function end() { if (x0 == null) return; var cur = parseFloat(k.style.left || '4') - 4; x0 = null; if (max > 0 && cur >= max * 0.9) fin(); else { k.style.transition = 'left .2s'; k.style.left = '4px'; f.style.width = '0'; } }
    k.addEventListener('pointerup', end); k.addEventListener('pointercancel', end);
    s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); max = Math.max(0, s.clientWidth - k.offsetWidth - 8); fin(); } });
    return s;
  }
  // cerca i segnaposto <div data-gt-slide="Scorri per…" data-gt-danger="1" data-gt-ev="nome"> e li trasforma in cerchi
  function bind(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-gt-slide]'), function (h) {
      if (h._gt) return; h._gt = 1;
      slider(h, h.getAttribute('data-gt-slide'), h.hasAttribute('data-gt-danger'), function () { h.dispatchEvent(new CustomEvent('gtdone', { bubbles: true, detail: h.getAttribute('data-gt-ev') })); });
    });
  }

  /* ---------- trascinare sul numero ---------- */
  function dec(v, step) { var s = String(Math.round(v * 100) / 100); return step % 1 ? s.replace('.', ',') : s.replace('.', ','); }
  function parse(t) { var n = parseFloat(String(t).replace(',', '.')); return isNaN(n) ? null : n; }
  function num(inp, step, min, max, small) {
    if (inp._gt) return; inp._gt = 1;
    var box = document.createElement('span'); box.className = 'gt-num' + (small ? ' sm' : '');
    var mn = document.createElement('button'), pl = document.createElement('button');
    mn.type = pl.type = 'button'; mn.textContent = '\u2212'; pl.textContent = '+'; mn.setAttribute('aria-label', 'Meno'); pl.setAttribute('aria-label', 'Più');
    inp.parentNode.insertBefore(box, inp); box.appendChild(mn); box.appendChild(inp); box.appendChild(pl);
    var top = Math.max(max, parse(inp.value) || 0); // un valore già salvato più alto del massimo non viene tagliato
    function put(v) { v = Math.max(min, Math.min(top, v)); inp.value = dec(v, step); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    function cur() { var n = parse(inp.value); return n == null ? 0 : n; }
    // tocco = un passo; tenendo premuto ripete, e dopo un po' accelera (x5, x10) solo dove il massimo è almeno 100
    function hold(b, dir) {
      var t = null, iv = null, n = 0, held = false;
      function stop() { clearTimeout(t); clearTimeout(iv); t = iv = null; if (held) { lampo(inp); setTimeout(function () { held = false; }, 60); } }
      b.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        stop(); held = false; n = 0;
        t = setTimeout(function () {
          held = true;
          (function loop() { var m = top >= 100 ? (n > 20 ? 10 : n > 8 ? 5 : 1) : 1; put(cur() + dir * step * m); n++; iv = setTimeout(loop, n > 20 ? 60 : n > 8 ? 90 : 170); })();
        }, 400);
      });
      ['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach(function (ev) { b.addEventListener(ev, stop); });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      b.addEventListener('click', function (e) { if (held) { e.preventDefault(); return; } put(cur() + dir * step); lampo(inp); });
    }
    hold(mn, -1); hold(pl, 1);
    var y0 = null, v0 = 0, drag = false, px = 0;
    inp.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; y0 = e.clientY; px = e.clientX; v0 = cur(); drag = false; });
    inp.addEventListener('pointermove', function (e) {
      if (y0 == null) return;
      var dy = y0 - e.clientY;
      if (!drag) { if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(e.clientX - px)) return; drag = true; try { inp.setPointerCapture(e.pointerId); } catch (er) { } inp.blur(); inp.classList.add('gt-drag'); }
      e.preventDefault();
      var n = Math.round(dy / 14); put(v0 + n * step);
    });
    function end() { if (drag) { inp.classList.remove('gt-drag'); lampo(inp); } y0 = null; drag = false; }
    inp.addEventListener('pointerup', end); inp.addEventListener('pointercancel', end);
    inp.addEventListener('click', function (e) { if (drag) e.preventDefault(); });
  }
  // map: {selettore: [passo, minimo, massimo, piccolo]}; guarda anche le righe aggiunte dopo
  function numScan(root, map) {
    function run() { Object.keys(map).forEach(function (sel) { var m = map[sel]; Array.prototype.forEach.call(root.querySelectorAll(sel), function (i) { if (i.tagName === 'INPUT' && !i.disabled) num(i, m[0], m[1], m[2], m[3]); }); }); }
    run();
    if (window.MutationObserver) { var mo = new MutationObserver(function () { if (!root.isConnected) { mo.disconnect(); return; } run(); }); mo.observe(root, { childList: true, subtree: true }); }
  }

  /* ---------- firma col dito (immagine piccola, trasparente) ---------- */
  function firma(host, initial, onChange) {
    host.innerHTML = '<canvas class="gt-fi" width="480" height="150" aria-label="Firma: disegna con il dito"></canvas><div class="gt-fi-bar"><button type="button" class="btn sec gt-fi-c">Cancella firma</button><span class="cap gt-fi-o"></span></div>';
    var c = host.querySelector('canvas'), g = c.getContext('2d'), on = false, has = false, changed = false, o = host.querySelector('.gt-fi-o');
    g.lineWidth = 3.5; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#0b2540';
    if (initial) { var im = new Image(); im.onload = function () { g.drawImage(im, 0, 0, c.width, c.height); has = true; o.textContent = 'Firma salvata'; }; im.src = initial; }
    function p(e) { var b = c.getBoundingClientRect(); return [(e.clientX - b.left) * c.width / b.width, (e.clientY - b.top) * c.height / b.height]; }
    c.addEventListener('pointerdown', function (e) { on = true; try { c.setPointerCapture(e.pointerId); } catch (er) { } var q = p(e); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] + .1, q[1] + .1); g.stroke(); has = changed = true; e.preventDefault(); });
    c.addEventListener('pointermove', function (e) { if (!on) return; var q = p(e); g.lineTo(q[0], q[1]); g.stroke(); o.textContent = 'Firma acquisita'; if (onChange) onChange(); });
    c.addEventListener('pointerup', function () { on = false; }); c.addEventListener('pointercancel', function () { on = false; });
    host.querySelector('.gt-fi-c').addEventListener('click', function () { g.clearRect(0, 0, c.width, c.height); has = false; changed = true; o.textContent = ''; if (onChange) onChange(); });
    return { isEmpty: function () { return !has; }, changed: function () { return changed; }, data: function () { return has ? c.toDataURL('image/png') : ''; } };
  }

  /* ---------- tira giù per aggiornare ---------- */
  function pull(opt) {
    var ind = document.createElement('div'); ind.className = 'gt-ptr'; ind.innerHTML = '<span></span>'; document.body.appendChild(ind);
    var tx = ind.firstChild, y0 = null, x0 = 0, d = 0, busy = false, active = false;
    function show(px, txt) { ind.style.transition = 'none'; ind.style.transform = 'translateY(' + (px - 60) + 'px)'; tx.textContent = txt; }
    function hide() { ind.style.transition = 'transform .25s'; ind.style.transform = 'translateY(-60px)'; }
    document.addEventListener('touchstart', function (e) {
      if (busy || e.touches.length !== 1 || (window.scrollY || document.documentElement.scrollTop) > 0 || !opt.canStart(e.target)) { y0 = null; return; }
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; d = 0; active = false;
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (y0 == null) return;
      var t = e.touches[0], dy = t.clientY - y0;
      if (!active) { if (dy < 10 || Math.abs(t.clientX - x0) > dy) { if (dy < -6 || Math.abs(t.clientX - x0) > 16) y0 = null; return; } active = true; }
      if ((window.scrollY || 0) > 0) { y0 = null; hide(); return; }
      d = Math.min(90, dy * 0.5); show(d, d >= 45 ? 'Rilascia per aggiornare' : 'Tira giù per aggiornare');
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    function end() {
      if (y0 == null || !active) { y0 = null; return; }
      var go = d >= 45; y0 = null; active = false;
      if (!go) { hide(); return; }
      busy = true; show(45, 'Aggiorno…'); lampo(tx);
      Promise.resolve().then(function () { return opt.onRefresh(); }).catch(function () { }).then(function () {
        var n = new Date(); show(45, 'Aggiornato alle ' + ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2));
        setTimeout(function () { hide(); busy = false; }, 900);
      });
    }
    document.addEventListener('touchend', end); document.addEventListener('touchcancel', function () { y0 = null; hide(); });
  }

  /* ---------- scorrere di lato tra le schede ---------- */
  function swipe(opt) {
    var x0 = null, y0 = 0, t0 = 0;
    document.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1 || !opt.canStart(e.target, e.touches[0])) { x0 = null; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now();
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (x0 == null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.55 || Date.now() - t0 > 800) return;
      if (dx < 0) opt.onLeft(); else opt.onRight();
    }, { passive: true });
  }
  function slideIn(el, dir) { if (!el) return; var c = dir === 'l' ? 'gt-in-l' : 'gt-in-r'; el.classList.remove('gt-in-l', 'gt-in-r'); void el.offsetWidth; el.classList.add(c); setTimeout(function () { el.classList.remove(c); }, 300); }


  /* ---------- scorri la riga a destra: Fatto (apre la conferma di sempre) ---------- */
  // opt: sel (righe), ok(riga) -> vero se la riga ha un'azione Fatto, onRight(riga). Solo a destra, solo al rilascio.
  function rowSwipe(opt) {
    var st = document.createElement('style'); st.textContent = opt.sel + '{touch-action:pan-y}'; document.head.appendChild(st);
    var row = null, x0 = 0, y0 = 0, dx = 0, lock = 0, pid = null, sg = opt.dir === 'l' ? -1 : 1; // sg: +1 scorri a destra, -1 a sinistra
    function reset(r) { if (!r) return; r.classList.remove('gt-rs-d'); r.style.transition = 'transform .18s,box-shadow .18s'; r.style.transform = ''; r.style.boxShadow = ''; setTimeout(function () { r.style.transition = ''; }, 220); }
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) { row = null; return; }
      var r = e.target.closest && e.target.closest(opt.sel);
      if (!r || e.clientX < 28 || e.clientX > window.innerWidth - 28 || r.closest('[data-gt-noswipe]') || (opt.ok && !opt.ok(r)) || (opt.skip && opt.skip(e.target))) { row = null; return; }
      row = r; x0 = e.clientX; y0 = e.clientY; dx = 0; lock = 0; pid = e.pointerId;
    });
    document.addEventListener('pointermove', function (e) {
      if (!row || e.pointerId !== pid) return;
      var x = (e.clientX - x0) * sg, y = e.clientY - y0;
      if (!lock) {
        if (Math.abs(y) > 10) { lock = -1; return; }
        if (x > 12 && x > Math.abs(y) * 1.8) { lock = 1; row.classList.add('gt-rs-d'); try { row.setPointerCapture(e.pointerId); } catch (er) { } } else return;
      }
      if (lock !== 1) return;
      dx = Math.max(0, Math.min(150, x)); row.style.transform = 'translateX(' + (dx * sg) + 'px)';
      row.style.boxShadow = (sg > 0 ? '-150px' : '150px') + ' 0 0 ' + (opt.color || 'var(--ok,#4ADE9B)');
      e.preventDefault();
    }, { passive: false });
    function end(e) {
      if (!row) return; var r = row, go = lock === 1 && dx >= 90 && !lpFired, moved = dx > 12; row = null; lock = 0;
      reset(r);
      // il clic che segue il rilascio non deve aprire la scheda della riga
      var kill = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
      if (moved) r.addEventListener('click', kill, true);
      setTimeout(function () { r.removeEventListener('click', kill, true); if (go) { lampo(r); (opt.onRight || opt.onLeft)(r); } }, go ? 140 : 400);
    }
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  }

  /* ---------- tocco lungo (barca, «+») ---------- */
  // opt: sel, ok(el), onLong(el). 450 ms con il dito fermo; si annulla se muove >10 px, scorre la pagina, secondo dito, touchcancel.
  // Dopo il gesto i clic su tutto il documento si ignorano finché non passano 500 ms dal rilascio (il foglio si apre sotto il dito).
  var lpFired = false, lpSup = false, lpSupT = 0;
  function longPress(opt) {
    var st = document.createElement('style'); st.textContent = opt.sel + '{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:pan-y}'; document.head.appendChild(st);
    var el = null, x0 = 0, y0 = 0, pid = null, tm = 0, armed = false;
    function cancel() { clearTimeout(tm); tm = 0; armed = false; el = null; pid = null; }
    function sup() { lpSup = true; clearTimeout(lpSupT); }
    document.addEventListener('pointerdown', function (e) {
      lpFired = false; // ogni nuovo tocco riparte da zero: il blocco dello scorri-riga vale solo per il tocco lungo in corso
      if (armed && e.pointerId !== pid) { cancel(); return; } // secondo dito
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var t = e.target.closest && e.target.closest(opt.sel);
      if (!t || e.clientX < 28 || e.clientX > window.innerWidth - 28 || (opt.ok && !opt.ok(t)) || (opt.skip && opt.skip(e.target))) return;
      el = t; x0 = e.clientX; y0 = e.clientY; pid = e.pointerId; armed = true;
      tm = setTimeout(function () {
        if (!armed || !el) return; var t2 = el; armed = false; lpFired = true; sup(); lampo(t2); opt.onLong(t2);
      }, 450);
    });
    document.addEventListener('pointermove', function (e) { if (armed && e.pointerId === pid && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
    window.addEventListener('scroll', function () { if (armed) cancel(); }, true);
    function up(e) { if (armed && e.pointerId === pid) cancel(); if (lpSup) { clearTimeout(lpSupT); lpSupT = setTimeout(function () { lpSup = false; lpFired = false; }, 500); } }
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', function (e) { if (armed && e.pointerId === pid) cancel(); up(e); });
    document.addEventListener('touchcancel', cancel);
    document.addEventListener('click', function (e) { if (lpSup) { e.stopPropagation(); e.preventDefault(); } }, true);
    document.addEventListener('contextmenu', function (e) { if (armed || lpSup) e.preventDefault(); }, true);
  }

  /* ---------- pizzico a due dita (Calendario) ---------- */
  // opt: sel, ok(el), onOut() (dita che si allargano), onIn() (dita che si stringono). Una volta per gesto, nessun clic al rilascio.
  function pinch(opt) {
    var st = document.createElement('style'); st.textContent = opt.sel + '{touch-action:pan-y}'; document.head.appendChild(st);
    var pts = {}, d0 = 0, done = false, host = null;
    function dist() { var k = Object.keys(pts); if (k.length < 2) return 0; var a = pts[k[0]], b = pts[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
    document.addEventListener('pointerdown', function (e) {
      var t = e.target.closest && e.target.closest(opt.sel); if (!t || (opt.ok && !opt.ok(t))) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY }; host = t;
      if (Object.keys(pts).length === 2) { d0 = dist(); done = false; }
    }, true);
    document.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pts).length !== 2 || done || !d0) return;
      var r = dist() / d0;
      if (r > 1.4) { done = true; opt.onOut(); } else if (r < 0.7) { done = true; opt.onIn(); }
    });
    function up(e) {
      if (!pts[e.pointerId]) return; var wasTwo = Object.keys(pts).length >= 2; delete pts[e.pointerId];
      if (wasTwo && done) { var kill = function (ev) { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', kill, true); setTimeout(function () { document.removeEventListener('click', kill, true); }, 450); }
    }
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    document.addEventListener('gesturestart', function (e) { if (e.target.closest && e.target.closest(opt.sel)) e.preventDefault(); });
  }

  /* ---------- riordina trascinando la maniglia ---------- */
  // opt: handle (selettore maniglia), row (selettore riga), onMove(da, a, riga). Solo dalla maniglia, salva al rilascio.
  function reorder(opt) {
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var hd = e.target.closest && e.target.closest(opt.handle); if (!hd) return;
      var r = hd.closest(opt.row), host = r && r.parentNode; if (!host) return;
      e.preventDefault(); e.stopPropagation();
      var rows = Array.prototype.filter.call(host.children, function (c) { return c.matches(opt.row); });
      var i = rows.indexOf(r), to = i, y0 = e.clientY, sy = window.scrollY, last = e.clientY, raf = 0;
      var hh = rows.length > 1 ? Math.abs(rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().top) : r.offsetHeight;
      r.classList.add('gt-up'); rows.forEach(function (x) { if (x !== r) x.classList.add('gt-mv'); });
      try { hd.setPointerCapture(e.pointerId); } catch (er) { }
      function layout() {
        var d = last - y0 + (window.scrollY - sy); r.style.transform = 'translateY(' + d + 'px)';
        to = Math.max(0, Math.min(rows.length - 1, Math.round(i + d / hh)));
        rows.forEach(function (x, k) { if (x === r) return; var m = 0; if (i < to && k > i && k <= to) m = -hh; if (i > to && k < i && k >= to) m = hh; x.style.transform = m ? 'translateY(' + m + 'px)' : ''; });
      }
      function tick() { var h = window.innerHeight, sp = last < 70 ? -10 : last > h - 70 ? 10 : 0; if (sp) { window.scrollBy(0, sp); layout(); } raf = requestAnimationFrame(tick); }
      raf = requestAnimationFrame(tick);
      function mv(ev) { last = ev.clientY; layout(); }
      function up() {
        cancelAnimationFrame(raf); hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', cn);
        rows.forEach(function (x) { x.classList.remove('gt-mv', 'gt-up'); x.style.transform = ''; });
        if (to !== i) { host.insertBefore(r, to > i ? rows[to].nextSibling : rows[to]); lampo(r); opt.onMove(i, to, r); }
      }
      function cn() { cancelAnimationFrame(raf); hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', cn); rows.forEach(function (x) { x.classList.remove('gt-mv', 'gt-up'); x.style.transform = ''; }); }
      hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', cn);
    });
  }

  /* ---------- spunta trascinando ---------- */
  // opt: row (selettore riga), box (selettore del quadratino), index(riga) -> numero, get(riga) -> spuntata?, onRange(da, a, valore). Parte dal quadratino o dopo 250 ms di pressione sulla riga.
  function dragCheck(opt) {
    var rows = null, start = -1, val = true, moved = false, pend = null, armed = false, pid = null, y0 = 0, host = null;
    function list() { return Array.prototype.slice.call(host.querySelectorAll(opt.row)); }
    function at(e) { var el = document.elementFromPoint(e.clientX, e.clientY), r = el && el.closest && el.closest(opt.row); return r && host.contains(r) ? rows.indexOf(r) : -1; }
    function paint(a, b) { rows.forEach(function (r, k) { r.classList.toggle('gt-pr', k >= a && k <= b); }); }
    function clear() { clearTimeout(pend); pend = null; if (rows) rows.forEach(function (r) { r.classList.remove('gt-pr'); }); }
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var r = e.target.closest && e.target.closest(opt.row); if (!r || r.closest('[data-gt-noswipe]')) return;
      host = r.parentNode; rows = list(); start = rows.indexOf(r); moved = false; armed = false; pid = e.pointerId; y0 = e.clientY; val = !opt.get(r);
      if (e.target.closest(opt.box)) { armed = true; }
      else pend = setTimeout(function () { armed = true; lampo(r); }, 250);
    });
    document.addEventListener('pointermove', function (e) {
      if (start < 0 || e.pointerId !== pid) return;
      if (!armed) { if (Math.abs(e.clientY - y0) > 10) { clearTimeout(pend); start = -1; } return; } // ha iniziato a scorrere: niente spunte
      e.preventDefault();
      var i = at(e); if (i < 0) return; if (i !== start) moved = true; if (moved) paint(Math.min(start, i), Math.max(start, i));
    }, { passive: false });
    function end(e) {
      if (start < 0) return; clearTimeout(pend); var s = start; start = -1;
      if (armed && moved) { var i = at(e); if (i < 0) i = s; var a = Math.min(s, i), b = Math.max(s, i); clear(); lampo(host); opt.onRange(a, b, val); e.preventDefault && e.preventDefault(); var kill = function (ev) { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', kill, { capture: true, once: true }); setTimeout(function () { document.removeEventListener('click', kill, true); }, 350); }
      else clear();
    }
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', function () { start = -1; clear(); });
  }

  /* ---------- foto a schermo intero: di lato = altra foto, giù = chiudi ---------- */
  // lb = elemento a schermo intero; opt: count, onStep(+1/-1), onClose(). Ferma gli altri gesti (aggiorna, schede) finché la foto è aperta.
  function photo(lb, opt) {
    var x0 = 0, y0 = 0, dx = 0, dy = 0, mode = 0, on = false;
    var pts = {}, sc = 1, tx = 0, ty = 0, d0 = 0, s0 = 1, pinch = false, pan = null;
    var img = function () { return lb.querySelector('img'); };
    function clampPan() { var im = img(); if (!im) return; var mx = Math.max(0, (im.offsetWidth * sc - window.innerWidth) / 2 + 60), my = Math.max(0, (im.offsetHeight * sc - window.innerHeight) / 2 + 60); tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty)); }
    function ap() { var im = img(); if (!im) return; clampPan(); lb.classList.toggle('gt-zoom', sc > 1.05); im.style.transformOrigin = 'center'; im.style.transform = sc === 1 && !tx && !ty ? '' : 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')'; }
    function reset() { sc = 1; tx = ty = 0; pinch = false; pan = null; ap(); }
    lb._gtZoom = reset; // chiamata quando cambia la foto
    ['touchstart', 'touchmove', 'touchend'].forEach(function (ev) { lb.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
    lb.style.touchAction = 'none';
    lb.addEventListener('gesturestart', function (e) { e.preventDefault(); }); // Safari: niente zoom della pagina
    function dist() { var k = Object.keys(pts); if (k.length < 2) return 0; var a = pts[k[0]], b = pts[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
    lb.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.acts')) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { lb.setPointerCapture(e.pointerId); } catch (er) { }
      var n = Object.keys(pts).length;
      if (n === 2) { pinch = true; on = false; mode = 0; d0 = dist(); s0 = sc; var im = img(); if (im) im.style.transition = 'none'; return; }
      if (sc > 1) { pan = { x: e.clientX, y: e.clientY, tx: tx, ty: ty }; var im2 = img(); if (im2) im2.style.transition = 'none'; return; }
      on = true; mode = 0; x0 = e.clientX; y0 = e.clientY; dx = dy = 0;
    });
    lb.addEventListener('pointermove', function (e) {
      if (pts[e.pointerId]) pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (pinch && Object.keys(pts).length >= 2) { var d = dist(); if (d0 > 0) { sc = Math.max(1, Math.min(4, s0 * d / d0)); ap(); } return; }
      if (pan && sc > 1) { tx = pan.tx + (e.clientX - pan.x); ty = pan.ty + (e.clientY - pan.y); ap(); return; }
      if (!on) return; var x = e.clientX - x0, y = e.clientY - y0, im = img(); if (!im) return;
      if (!mode) { if (Math.abs(x) < 10 && Math.abs(y) < 10) return; mode = Math.abs(x) > Math.abs(y) ? 1 : 2; im.style.transition = 'none'; }
      if (mode === 1 && opt.count > 1) { dx = x; im.style.transform = 'translateX(' + dx + 'px)'; }
      else if (mode === 2) { dy = Math.max(0, y); im.style.transform = 'translateY(' + dy + 'px)'; im.style.opacity = String(1 - Math.min(.6, dy / 400)); }
    });
    function end(e) {
      var wasMulti = pinch || pan; delete pts[e.pointerId];
      if (pinch) { if (Object.keys(pts).length < 2) { pinch = false; var im0 = img(); if (im0) im0.style.transition = 'transform .18s'; if (sc < 1.05) reset(); else { pan = null; var r = Object.keys(pts)[0]; if (r) pan = { x: pts[r].x, y: pts[r].y, tx: tx, ty: ty }; } } }
      if (wasMulti) { if (!Object.keys(pts).length) { pan = null; var k = function (ev) { ev.stopPropagation(); ev.preventDefault(); }; lb.addEventListener('click', k, { capture: true, once: true }); setTimeout(function () { lb.removeEventListener('click', k, true); }, 350); } return; }
      if (!on) return; on = false; var im = img(), m = mode; mode = 0; if (!im) return;
      im.style.transition = 'transform .18s,opacity .18s';
      if (m === 2 && dy > 110) { opt.onClose(); return; }
      im.style.transform = ''; im.style.opacity = '';
      if (m === 1 && opt.count > 1 && Math.abs(dx) > 80) opt.onStep(dx < 0 ? 1 : -1);
      if (m) { var kill = function (ev) { ev.stopPropagation(); }; lb.addEventListener('click', kill, { capture: true, once: true }); setTimeout(function () { lb.removeEventListener('click', kill, true); }, 300); }
    }
    // doppio tocco sull'immagine: zoom 2,5x sul punto toccato, ancora = 1x. Non subito dopo un pizzico.
    var tap = null, lastPinch = 0;
    lb.addEventListener('dblclick', function (e) { e.preventDefault(); });
    lb.addEventListener('pointerdown', function (e) { if (Object.keys(pts).length >= 2) lastPinch = Date.now(); });
    lb.addEventListener('pointerup', function (e) {
      var im = img(); if (!im || document.elementFromPoint(e.clientX, e.clientY) !== im || e.pointerType === 'mouse' && e.button !== 0) { tap = null; return; } // (il dito è catturato dalla lightbox: si guarda cosa c'è sotto)
      var now = Date.now();
      if (Date.now() - lastPinch < 450 || pinch) { tap = null; return; }
      if (tap && now - tap.t < 300 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 24) {
        tap = null; var px = e.clientX, py = e.clientY;
        setTimeout(function () { // dopo il gestore di rilascio normale, che rimette a posto la foto
          var i3 = img(); if (!i3) return; i3.style.transition = 'transform .25s';
          if (sc > 1) { reset(); } else {
            var r = i3.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
            sc = 2.5; tx = (px - cx) * (1 - sc); ty = (py - cy) * (1 - sc); ap();
          }
          setTimeout(function () { var i2 = img(); if (i2) i2.style.transition = ''; }, 300);
        }, 0);
      } else tap = { t: now, x: e.clientX, y: e.clientY };
    });
    lb.addEventListener('pointerup', end); lb.addEventListener('pointercancel', end);
    // un tocco sullo sfondo con la foto ingrandita non chiude: prima si torna a 1x
    lb.addEventListener('click', function (e) { if (sc > 1 && e.target === lb) { e.stopPropagation(); reset(); } }, true);
  }

  // Tira giù la barra del foglio per chiuderlo: solo dalla barra in alto, oltre 110 px, e solo se nel modulo non c'è niente di scritto.
  function sheetDrag(head, opt) {
    var sheet = head.closest('.sheet'), id = null, y0 = 0, x0 = 0, dy = 0, on = false, dead = false;
    if (!sheet || head._gtSD) return; head._gtSD = 1;
    head.style.touchAction = 'none';
    function back() { sheet.style.transition = 'transform .2s'; sheet.style.transform = ''; setTimeout(function () { sheet.style.transition = ''; }, 220); }
    head.addEventListener('pointerdown', function (e) {
      if (id !== null || e.target.closest('button,a,input,select,textarea')) return;
      if (opt.blocked && opt.blocked()) return;
      id = e.pointerId; y0 = e.clientY; x0 = e.clientX; dy = 0; on = false; dead = false;
      try { head.setPointerCapture(id); } catch (x) {}
    });
    head.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id || dead) return;
      var ddy = e.clientY - y0, ddx = e.clientX - x0;
      if (!on) { if (Math.abs(ddy) < 10 && Math.abs(ddx) < 10) return; if (ddy <= 0 || Math.abs(ddx) > ddy) { dead = true; return; } on = true; }
      dy = Math.max(0, ddy); sheet.style.transition = 'none'; sheet.style.transform = 'translateY(' + dy + 'px)';
    });
    function end(e) {
      if (e.pointerId !== id) return; id = null;
      try { head.releasePointerCapture(e.pointerId); } catch (x) {}
      if (!on) return;
      var kill = function (ev) { ev.stopPropagation(); ev.preventDefault(); }; head.addEventListener('click', kill, true); setTimeout(function () { head.removeEventListener('click', kill, true); }, 400);
      if (e.type === 'pointerup' && dy > 110) {
        if (opt.canClose && !opt.canClose()) { back(); if (opt.onDirty) opt.onDirty(); return; }
        opt.onClose();
      } else back();
    }
    head.addEventListener('pointerup', end); head.addEventListener('pointercancel', end);
  }
  window.GT = { pinch: pinch, longPress: longPress, sheetDrag: sheetDrag, rowSwipe: rowSwipe, reorder: reorder, dragCheck: dragCheck, photo: photo, slider: slider, bind: bind, num: num, numScan: numScan, firma: firma, pull: pull, swipe: swipe, slideIn: slideIn, lampo: lampo };
})();
