/* shadcn/ui components in vanilla JS. Everything is driven by data attributes and event delegation,
   so it works on any page. Documented live at /reference/components/. */
(function () {
  var d = document, root = d.documentElement;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var P = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    laptop: '<rect width="18" height="12" x="3" y="4" rx="2"/><path d="M2 20h20"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    panel: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
    keyboard: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/>',
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    list: '<path d="M3 12h.01M3 18h.01M3 6h.01M8 12h13M8 18h13M8 6h13"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    calendar: '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    updown: '<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>',
    cmd: '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"/>'
  };
  function ic(n, cls) { return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>'; }
  window.shadcn = { icon: ic };

  /* ---------- Sonner (toast) ---------- */
  var toaster;
  window.toast = function (title, o) {
    o = o || {};
    if (!toaster) { toaster = el('div', 'toaster'); toaster.setAttribute('role', 'status'); toaster.setAttribute('aria-live', 'polite'); d.body.appendChild(toaster); }
    var t = el('div', 'toast ' + (o.type || ''));
    t.innerHTML = (o.type === 'success' ? ic('check') : o.type === 'error' ? ic('warn') : '') + '<div class="grow"><b>' + esc(title) + '</b>' + (o.description ? '<small>' + esc(o.description) + '</small>' : '') + '</div>';
    if (o.action) { var b = el('button', 'btn btn-outline btn-sm', esc(o.action.label)); b.onclick = function () { o.action.onClick && o.action.onClick(); close(); }; t.appendChild(b); }
    function close() { t.classList.add('out'); setTimeout(function () { t.remove(); }, 200); }
    toaster.appendChild(t); setTimeout(close, o.duration || 3200);
  };

  /* ---------- Tooltip ---------- */
  var tip = null;
  function showTip(t) {
    var text = t.getAttribute('data-tooltip'); if (!text) return; hideTip();
    tip = el('div', 'tooltip', esc(text)); tip.setAttribute('role', 'tooltip'); d.body.appendChild(tip);
    var r = t.getBoundingClientRect(), side = t.getAttribute('data-side') || 'bottom';
    var x = r.left + r.width / 2 - tip.offsetWidth / 2, y = side === 'top' ? r.top - tip.offsetHeight - 6 : r.bottom + 6;
    if (side === 'bottom' && y + tip.offsetHeight > innerHeight - 4) y = r.top - tip.offsetHeight - 6;
    tip.style.left = Math.max(6, Math.min(x, innerWidth - tip.offsetWidth - 6)) + 'px'; tip.style.top = y + 'px';
  }
  function hideTip() { if (tip) { tip.remove(); tip = null; } }
  d.addEventListener('mouseover', function (e) { var t = e.target.closest && e.target.closest('[data-tooltip]'); if (t) showTip(t); });
  d.addEventListener('mouseout', function (e) { if (e.target.closest && e.target.closest('[data-tooltip]')) hideTip(); });
  d.addEventListener('focusin', function (e) { var t = e.target.closest && e.target.closest('[data-tooltip]'); if (t && t.matches(':focus-visible')) showTip(t); });
  d.addEventListener('focusout', hideTip);
  d.addEventListener('scroll', hideTip, true);

  /* ---------- Popover, Dropdown menu, Hover card, Context menu, Menubar, Navigation menu ---------- */
  var cur = null, hoverTimer = null;
  function place(pop, rect, o) {
    pop.hidden = false; o = o || {};
    var pw = pop.offsetWidth, ph = pop.offsetHeight, side = o.side || 'bottom', al = o.align || 'start', gap = 6, x, y;
    if (side === 'right') { x = rect.right + gap; y = rect.top; }
    else if (side === 'top') { y = rect.top - ph - gap; }
    else { y = rect.bottom + gap; }
    if (side !== 'right') x = al === 'end' ? rect.right - pw : al === 'center' ? rect.left + rect.width / 2 - pw / 2 : rect.left;
    if (side === 'bottom' && y + ph > innerHeight - 8 && rect.top - ph - gap > 8) y = rect.top - ph - gap;
    pop.style.left = Math.max(8, Math.min(x, innerWidth - pw - 8)) + 'px';
    pop.style.top = Math.max(8, Math.min(y, innerHeight - ph - 8)) + 'px';
  }
  function openPop(pop, trg, o) {
    if (cur && cur.pop !== pop) closePop();
    o = o || {};
    var rect = o.rect || trg.getBoundingClientRect();
    place(pop, rect, { side: trg && trg.getAttribute && trg.getAttribute('data-side'), align: trg && trg.getAttribute && trg.getAttribute('data-align') });
    cur = { pop: pop, trg: trg };
    if (trg && trg.setAttribute) trg.setAttribute('aria-expanded', 'true');
    if (pop.getAttribute('role') === 'menu') { var f = $('[role=menuitem]:not([aria-disabled=true])', pop); if (f && o.focus !== false) f.focus(); }
    var inp = $('input,textarea', pop); if (inp && pop.hasAttribute('data-autofocus')) inp.focus();
  }
  function closePop(refocus) {
    if (!cur) return;
    cur.pop.hidden = true;
    if (cur.trg && cur.trg.setAttribute) { cur.trg.setAttribute('aria-expanded', 'false'); if (refocus) cur.trg.focus(); }
    cur = null;
  }
  window.shadcnPopover = { open: openPop, close: closePop };
  function popFor(t) { return d.getElementById(t.getAttribute('data-pop')); }
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-pop]');
    if (t && !t.hasAttribute('data-hover')) {
      var pop = popFor(t); if (!pop) return;
      if (cur && cur.pop === pop) closePop(); else openPop(pop, t);
      return;
    }
    if (cur && !e.target.closest('.pop')) closePop();
    else if (cur && e.target.closest('.menu-item,[role=menuitem]') && cur.pop.hasAttribute('data-menu')) closePop(true);
  });
  d.addEventListener('keydown', function (e) {
    if (!cur) return;
    if (e.key === 'Escape') { closePop(true); return; }
    var items = $$('[role=menuitem]:not([aria-disabled=true])', cur.pop);
    if (cur.pop.getAttribute('role') === 'menu' && items.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault(); var i = items.indexOf(d.activeElement);
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    }
  });
  addEventListener('resize', function () { closePop(); });
  /* hover (hover card, navigation menu) */
  function hoverOpen(t) { clearTimeout(hoverTimer); var pop = popFor(t); if (!pop) return; hoverTimer = setTimeout(function () { openPop(pop, t, { focus: false }); }, 200); }
  function hoverClose() { clearTimeout(hoverTimer); hoverTimer = setTimeout(function () { if (cur && cur.pop.hasAttribute('data-hover-pop')) closePop(); }, 180); }
  d.addEventListener('mouseover', function (e) {
    var t = e.target.closest && e.target.closest('[data-pop][data-hover]');
    if (t) { hoverOpen(t); return; }
    if (e.target.closest && e.target.closest('.pop[data-hover-pop]')) clearTimeout(hoverTimer);
    var mb = e.target.closest && e.target.closest('.menubar>button[data-pop]');   /* menubar: moving across switches menus */
    if (mb && cur && cur.trg !== mb && cur.trg.parentNode === mb.parentNode) openPop(popFor(mb), mb);
  });
  d.addEventListener('mouseout', function (e) {
    if (e.target.closest && (e.target.closest('[data-pop][data-hover]') || e.target.closest('.pop[data-hover-pop]'))) hoverClose();
  });
  /* context menu */
  d.addEventListener('contextmenu', function (e) {
    var t = e.target.closest && e.target.closest('[data-ctx]'); if (!t) return;
    var pop = d.getElementById(t.getAttribute('data-ctx')); if (!pop) return;
    e.preventDefault();
    openPop(pop, null, { rect: { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY, width: 0, height: 0 } });
  });

  /* ---------- Dialog, Alert dialog, Sheet, Drawer ---------- */
  d.addEventListener('click', function (e) {
    var o = e.target.closest('[data-dialog]');
    if (o) { var dl = d.getElementById(o.getAttribute('data-dialog')); if (dl && dl.showModal) { closePop(); dl.showModal(); } return; }
    var c = e.target.closest('[data-close]');
    if (c) { var p = c.closest('dialog'); if (p) p.close(); return; }
    if (e.target.tagName === 'DIALOG' && !e.target.hasAttribute('data-strict')) e.target.close();
  });

  /* ---------- Tabs ---------- */
  function selectTab(root, id) {
    $$('.tabs-trigger', root).forEach(function (b) { var on = b.getAttribute('data-tab') === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    $$('.tabs-content', root).forEach(function (p) { p.hidden = p.getAttribute('data-tab') !== id; });
  }
  $$('[data-tabs]').forEach(function (r) {
    var first = $('.tabs-trigger', r); if (first) selectTab(r, (r.getAttribute('data-default')) || first.getAttribute('data-tab'));
    $$('.tabs-list', r).forEach(function (l) { l.setAttribute('role', 'tablist'); });
  });
  d.addEventListener('click', function (e) { var b = e.target.closest('.tabs-trigger'); if (b) selectTab(b.closest('[data-tabs]'), b.getAttribute('data-tab')); });
  d.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('.tabs-trigger'); if (!b || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    var all = $$('.tabs-trigger', b.closest('.tabs-list')), i = all.indexOf(b), n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length];
    n.focus(); n.click();
  });

  /* ---------- Collapsible ---------- */
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-collapsible-trigger]'); if (!t) return;
    var c = t.closest('[data-collapsible]'), open = c.getAttribute('data-state') !== 'open';
    c.setAttribute('data-state', open ? 'open' : 'closed'); t.setAttribute('aria-expanded', open);
  });

  /* ---------- Toggle, Toggle group ---------- */
  d.addEventListener('click', function (e) {
    var t = e.target.closest('.toggle'); if (!t) return;
    var g = t.closest('.toggle-group');
    if (g && g.getAttribute('data-type') === 'single') {
      var was = t.getAttribute('aria-pressed') === 'true';
      $$('.toggle', g).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      t.setAttribute('aria-pressed', was && g.hasAttribute('data-deselect') ? 'false' : 'true');
    } else t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true');
    if (g) g.dispatchEvent(new CustomEvent('change', { detail: $$('.toggle[aria-pressed=true]', g).map(function (x) { return x.getAttribute('data-value'); }) }));
  });

  /* ---------- Slider, Switch demo hooks ---------- */
  function fill(s) { s.style.setProperty('--v', ((s.value - s.min) / (s.max - s.min) * 100) + '%'); var o = s.getAttribute('data-out'); if (o && $(o)) $(o).textContent = s.value; }
  $$('.slider').forEach(function (s) { fill(s); s.addEventListener('input', function () { fill(s); }); });
  d.addEventListener('change', function (e) { var s = e.target; if (s.matches && s.matches('[data-demo-switch]')) toast(s.checked ? 'Notifications on' : 'Notifications off', { type: 'success' }); });
  /* OTP: move focus between boxes */
  $$('.otp').forEach(function (o) {
    var ins = $$('input', o);
    ins.forEach(function (inp, i) {
      inp.setAttribute('maxlength', 1); inp.setAttribute('inputmode', 'numeric');
      inp.addEventListener('input', function () { if (inp.value && ins[i + 1]) ins[i + 1].focus(); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
      inp.addEventListener('paste', function (e) { var t = (e.clipboardData.getData('text') || '').replace(/\D/g, ''); if (!t) return; e.preventDefault(); ins.forEach(function (x, k) { x.value = t[k] || ''; }); });
    });
  });

  /* ---------- Calendar and date picker ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function iso(y, m, dd) { return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(dd).padStart(2, '0'); }
  function Calendar(box) {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth(), sel = box.getAttribute('data-selected') || '';
    var marks = (box.getAttribute('data-marks') || '').split(',').filter(Boolean);
    function draw() {
      var first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), prev = new Date(y, m, 0).getDate();
      var h = '<div class="cal-head"><button type="button" class="btn btn-outline btn-icon btn-sm" data-cal="-1" aria-label="Previous month">' + ic('left') + '</button><b>' + MONTHS[m] + ' ' + y + '</b><button type="button" class="btn btn-outline btn-icon btn-sm" data-cal="1" aria-label="Next month">' + ic('right') + '</button></div><div class="cal-grid">';
      ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach(function (w) { h += '<span>' + w + '</span>'; });
      for (var i = 0; i < 42; i++) {
        var n = i - lead + 1, cls = '', dy = n, mm = m, yy = y;
        if (n < 1) { dy = prev + n; mm = m - 1; cls = 'out'; } else if (n > days) { dy = n - days; mm = m + 1; cls = 'out'; }
        if (mm < 0) { mm = 11; yy = y - 1; } if (mm > 11) { mm = 0; yy = y + 1; }
        var s = iso(yy, mm, dy);
        if (s === iso(now.getFullYear(), now.getMonth(), now.getDate())) cls += ' today';
        if (s === sel) cls += ' sel'; if (marks.indexOf(s) > -1) cls += ' mark';
        h += '<button type="button" class="' + cls + '" data-date="' + s + '">' + dy + '</button>';
      }
      box.innerHTML = h + '</div>';
    }
    box.addEventListener('click', function (e) {
      var n = e.target.closest('[data-cal]'), b = e.target.closest('[data-date]');
      if (n) { m += +n.getAttribute('data-cal'); if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } draw(); }
      else if (b) { sel = b.getAttribute('data-date'); box.setAttribute('data-selected', sel); draw(); box.dispatchEvent(new CustomEvent('select', { detail: sel, bubbles: true })); }
    });
    draw();
  }
  $$('[data-calendar]').forEach(Calendar);
  d.addEventListener('select', function (e) {
    var b = e.target.closest && e.target.closest('[data-datepicker-cal]'); if (!b) return;
    var btn = $(b.getAttribute('data-datepicker-cal')); if (btn) { btn.querySelector('span').textContent = new Date(e.detail + 'T00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); }
    closePop(true);
  });

  /* ---------- Carousel ---------- */
  $$('.carousel').forEach(function (c) {
    var tr = $('.carousel-track', c);
    $$('[data-carousel]', c).forEach(function (b) { b.addEventListener('click', function () { tr.scrollBy({ left: tr.clientWidth * +b.getAttribute('data-carousel'), behavior: 'smooth' }); }); });
  });

  /* ---------- Resizable ---------- */
  $$('.resizable').forEach(function (r) {
    var h = $('.resizable-handle', r), p = $('.panel', r);
    h.addEventListener('pointerdown', function (e) {
      h.setPointerCapture(e.pointerId); h.classList.add('drag');
      function mv(ev) { var b = r.getBoundingClientRect(), pct = Math.max(15, Math.min(85, (ev.clientX - b.left) / b.width * 100)); p.style.flexBasis = pct + '%'; }
      function up() { h.classList.remove('drag'); h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); }
      h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up);
    });
  });

  /* ---------- Command ---------- */
  function Command(box, cfg) {
    box.classList.add('command');
    box.innerHTML = '<div class="command-input">' + ic('search') + '<input type="text" role="combobox" aria-expanded="true" placeholder="' + esc(cfg.placeholder || 'Type a command or search...') + '" autocomplete="off" spellcheck="false"></div><div class="command-list" role="listbox"></div>' + (cfg.footer ? '<div class="command-foot">' + cfg.footer + '</div>' : '');
    var input = $('input', box), list = $('.command-list', box), shown = [], sel = 0;
    function render() {
      var q = input.value.trim().toLowerCase(), words = q ? q.split(/\s+/) : [], html = '', n = 0; shown = [];
      (typeof cfg.groups === 'function' ? cfg.groups() : cfg.groups).forEach(function (g) {
        var rows = [];
        g.items.forEach(function (it) {
          var hay = (it.title + ' ' + (it.sub || '') + ' ' + (it.keywords || '')).toLowerCase(), ok = true, score = 0;
          words.forEach(function (w) { var k = hay.indexOf(w); if (k < 0) ok = false; else score += it.title.toLowerCase().indexOf(w) > -1 ? 10 : 1; });
          if (ok) rows.push({ it: it, score: score });
        });
        if (words.length) rows.sort(function (a, b) { return b.score - a.score; });
        rows = rows.slice(0, cfg.limit || 8); if (!rows.length) return;
        html += '<div class="command-group" role="group"><h4>' + esc(g.heading) + '</h4>';
        rows.forEach(function (r) {
          var it = r.it, sn = it.snippet ? it.snippet(words) : it.sub;
          html += '<div class="command-item" role="option" data-i="' + n + '" aria-selected="false">' + (it.icon ? ic(it.icon) : '') + '<span class="cmd-text"><b>' + esc(it.title) + '</b>' + (sn ? '<small>' + esc(sn) + '</small>' : '') + '</span>' + (it.kbd ? '<kbd class="kbd">' + esc(it.kbd) + '</kbd>' : '') + '</div>';
          shown.push(it); n++;
        });
        html += '</div>';
      });
      list.innerHTML = html || '<div class="command-empty">No results found.</div>'; sel = 0; mark();
    }
    function mark() { $$('.command-item', list).forEach(function (x, i) { x.setAttribute('aria-selected', i === sel); if (i === sel) x.scrollIntoView({ block: 'nearest' }); }); }
    function run(i) { var it = shown[i]; if (it && cfg.onRun) cfg.onRun(it); }
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      else if (e.key === 'Home') { sel = 0; mark(); } else if (e.key === 'End') { sel = shown.length - 1; mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    });
    list.addEventListener('mousemove', function (e) { var x = e.target.closest('.command-item'); if (x && +x.getAttribute('data-i') !== sel) { sel = +x.getAttribute('data-i'); mark(); } });
    list.addEventListener('click', function (e) { var x = e.target.closest('.command-item'); if (x) run(+x.getAttribute('data-i')); });
    render();
    return { focus: function () { input.focus(); input.select(); }, reset: function () { input.value = ''; render(); }, render: render };
  }
  window.shadcnCommand = Command;

  /* ---------- Theme (Dropdown menu: Light / Dark / System) ---------- */
  var mq = matchMedia('(prefers-color-scheme:dark)');
  function applyTheme(t) {
    var eff = t === 'system' ? (mq.matches ? 'dark' : 'light') : t;
    root.setAttribute('data-theme', eff); set('theme', t); markTheme(t);
  }
  function markTheme(t) { $$('#theme-menu [data-theme-set]').forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute('data-theme-set') === t); }); }
  mq.addEventListener && mq.addEventListener('change', function () { if ((get('theme') || 'system') === 'system') applyTheme('system'); });
  var themeBtn = $('#theme');
  if (themeBtn) {
    var menu = el('div', 'pop'); menu.id = 'theme-menu'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('data-menu', '');
    menu.innerHTML = [['light', 'sun', 'Light'], ['dark', 'moon', 'Dark'], ['system', 'laptop', 'System']].map(function (x) {
      return '<button type="button" role="menuitem" class="menu-item" data-theme-set="' + x[0] + '">' + ic(x[1]) + x[2] + '</button>'; }).join('');
    d.body.appendChild(menu);
    themeBtn.setAttribute('data-pop', 'theme-menu'); themeBtn.setAttribute('data-align', 'end'); themeBtn.setAttribute('aria-haspopup', 'menu'); themeBtn.setAttribute('aria-expanded', 'false'); themeBtn.setAttribute('data-tooltip', 'Theme');
    themeBtn.removeAttribute('title');
    menu.addEventListener('click', function (e) { var b = e.target.closest('[data-theme-set]'); if (b) applyTheme(b.getAttribute('data-theme-set')); });
    markTheme(get('theme') || 'system');
  }

  /* ---------- Command palette (Cmd/Ctrl+K, or the search box in the top bar) ---------- */
  var pal = el('dialog', 'palette'); pal.id = 'palette'; pal.setAttribute('aria-label', 'Search the notes'); d.body.appendChild(pal);
  var pages = null, cmd = null;
  var GROUP = [['/day-', 'Lab notes', 'file'], ['/cheatsheets', 'Cheatsheets', 'file'], ['/reference', 'Reference', 'file']];
  function pageItems() {
    var by = { 'Lab notes': [], 'Cheatsheets': [], 'Reference': [], 'Notes': [] };
    (pages || []).forEach(function (p) {
      var g = 'Notes'; GROUP.forEach(function (x) { if (p.url.indexOf(x[0]) === 0) g = x[1]; });
      by[g].push({ title: p.title, sub: p.url, keywords: p.text, icon: 'file', href: p.url, snippet: function (w) {
        if (!w.length) return g; var t = p.text.toLowerCase(), k = t.indexOf(w[0]); if (k < 0) return g; var from = Math.max(0, k - 30); return (from ? '...' : '') + p.text.substr(from, 90) + '...'; } });
    });
    return ['Lab notes', 'Cheatsheets', 'Reference', 'Notes'].filter(function (g) { return by[g].length; }).map(function (g) { return { heading: g, items: by[g] }; });
  }
  function actions() {
    return { heading: 'Actions', items: [
      { title: 'Light theme', icon: 'sun', run: function () { applyTheme('light'); } },
      { title: 'Dark theme', icon: 'moon', run: function () { applyTheme('dark'); } },
      { title: 'System theme', icon: 'laptop', run: function () { applyTheme('system'); } },
      { title: 'Toggle sidebar', icon: 'panel', kbd: 'Ctrl B', run: function () { var b = $('#trigger'); if (b) b.click(); } },
      { title: 'Copy link to this page', icon: 'link', run: function () { navigator.clipboard.writeText(location.href).then(function () { toast('Link copied', { type: 'success' }); }); } },
      { title: 'Keyboard shortcuts', icon: 'keyboard', kbd: '?', run: function () { var s = d.getElementById('shortcuts'); if (s) s.showModal(); } },
      { title: 'Open the GitHub repo', icon: 'github', href: 'https://github.com/deepmonapara9/DevOPS' }
    ] };
  }
  function openPalette() {
    if (!cmd) {
      cmd = Command(pal, {
        placeholder: 'Search notes, commands, errors...', limit: 7,
        footer: '<span><kbd class="kbd">&uarr;</kbd> <kbd class="kbd">&darr;</kbd> to move</span><span><kbd class="kbd">Enter</kbd> to open</span><span><kbd class="kbd">Esc</kbd> to close</span>',
        groups: function () { return pages ? pageItems().concat([actions()]) : [{ heading: 'Loading', items: [] }, actions()]; },
        onRun: function (it) { pal.close(); if (it.run) it.run(); else if (it.href) { if (/^https?:/.test(it.href)) window.open(it.href, '_blank', 'noopener'); else location.href = it.href; } }
      });
      fetch('/search.json').then(function (r) { return r.json(); }).then(function (j) { pages = j; cmd.render(); }).catch(function () { pages = []; cmd.render(); });
    }
    cmd.reset(); pal.showModal(); cmd.focus();
  }
  d.addEventListener('click', function (e) { if (e.target.closest('[data-palette]')) openPalette(); });
  d.addEventListener('keydown', function (e) {
    var inField = /INPUT|TEXTAREA|SELECT/.test(d.activeElement && d.activeElement.tagName) || (d.activeElement && d.activeElement.isContentEditable);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (pal.open) pal.close(); else openPalette(); }
    else if (e.key === '/' && !inField && !pal.open) { e.preventDefault(); openPalette(); }
    else if (e.key === '?' && !inField) { var s = d.getElementById('shortcuts'); if (s && !s.open) s.showModal(); }
  });

  /* keyboard shortcuts dialog */
  var sh = el('dialog', 'dialog'); sh.id = 'shortcuts';
  sh.innerHTML = '<div class="dialog-body"><div class="dialog-header"><h2 class="dialog-title">Keyboard shortcuts</h2><p class="dialog-desc">Move around the notes without the mouse.</p></div>' +
    [['Search and commands', '<kbd class="kbd">Ctrl</kbd> <kbd class="kbd">K</kbd>'], ['Search (quick)', '<kbd class="kbd">/</kbd>'], ['Toggle sidebar', '<kbd class="kbd">Ctrl</kbd> <kbd class="kbd">B</kbd>'], ['This help', '<kbd class="kbd">?</kbd>'], ['Close any panel', '<kbd class="kbd">Esc</kbd>']].map(function (r) {
      return '<div class="item"><span class="sp">' + r[0] + '</span><span>' + r[1] + '</span></div>'; }).join('') +
    '<div class="dialog-footer"><button type="button" class="btn btn-outline" data-close>Close</button></div></div>';
  d.body.appendChild(sh);

  /* ---------- Mobile "On this page" sheet ---------- */
  var tocLinks = $$('#toc-list a');
  if (tocLinks.length) {
    var tb = el('button', 'icon-btn toc-btn', ic('list')); tb.type = 'button'; tb.setAttribute('aria-label', 'On this page'); tb.setAttribute('data-tooltip', 'On this page'); tb.setAttribute('data-dialog', 'toc-sheet');
    var th = $('#theme'); if (th) th.parentNode.insertBefore(tb, th);
    var ts = el('dialog', 'sheet'); ts.id = 'toc-sheet'; ts.setAttribute('data-side', 'right');
    ts.innerHTML = '<div class="sheet-body"><div class="dialog-header"><h2 class="dialog-title">On this page</h2></div><nav class="toc-sheet-list">' + tocLinks.map(function (a) { return '<a class="menu-item" href="' + a.getAttribute('href') + '" data-close style="padding-left:' + (a.classList.contains('l3') ? '1.5rem' : '.5rem') + '">' + esc(a.textContent) + '</a>'; }).join('') + '</nav></div>';
    d.body.appendChild(ts);
  }

  /* ---------- Alert (markdown admonitions), Badge (status cells), Data table ---------- */
  $$('.admonition').forEach(function (a) {
    var t = $('.admonition-title', a), warn = /warning|danger/.test(a.className);
    if (!t) { t = el('p', 'admonition-title', 'Note'); a.insertBefore(t, a.firstChild); }
    t.innerHTML = ic(warn ? 'warn' : 'info') + esc(t.textContent);
  });
  var BADGE = { 'Done': 'badge-success', 'Practised': 'badge-success', 'Learned': 'badge-secondary', 'In progress': 'badge-warn', 'To do': 'badge-outline', 'Upcoming': 'badge-outline', 'Not started': 'badge-outline' };
  $$('article table').forEach(function (t) {
    if (t.parentNode.classList.contains('table-wrap')) return;
    var wrap = el('div', 'table-wrap'); t.parentNode.insertBefore(wrap, t); wrap.appendChild(t);
    var body = $('tbody', t); if (!body) return;
    var rows = $$('tr', body), heads = $$('thead th', t), dayCol = -1;
    rows.forEach(function (r, i) { r._i = i; $$('td', r).forEach(function (td) { var v = td.textContent.trim(); if (BADGE[v] && !td.children.length) td.innerHTML = '<span class="badge ' + BADGE[v] + '">' + esc(v) + '</span>'; }); });
    heads.forEach(function (th, c) {
      if (th.textContent.trim() === 'Day') dayCol = c;
      th.setAttribute('data-sort', c);
      th.addEventListener('click', function () {
        var dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : th.getAttribute('aria-sort') === 'descending' ? 'none' : 'ascending';
        heads.forEach(function (h) { h.removeAttribute('aria-sort'); }); if (dir !== 'none') th.setAttribute('aria-sort', dir);
        var arr = rows.slice().sort(function (a, b) {
          if (dir === 'none') return a._i - b._i;
          var x = a.cells[c].textContent.trim(), y = b.cells[c].textContent.trim(), nx = parseFloat(x), ny = parseFloat(y);
          var r = (!isNaN(nx) && !isNaN(ny) && String(nx) === x && String(ny) === y) ? nx - ny : x.localeCompare(y, undefined, { numeric: true });
          return dir === 'ascending' ? r : -r;
        });
        arr.forEach(function (r) { body.appendChild(r); });
      });
    });
    if (rows.length < 8) return;
    var tools = el('div', 'table-tools'), q = el('input', 'input'); q.type = 'search'; q.placeholder = 'Filter rows...'; q.setAttribute('aria-label', 'Filter rows'); tools.appendChild(q);
    var day = '', count = el('span', 'table-count');
    if (dayCol > -1) {
      var vals = []; rows.forEach(function (r) { var v = r.cells[dayCol].textContent.trim(); if (vals.indexOf(v) < 0) vals.push(v); }); vals.sort();
      var g = el('div', 'toggle-group'); g.setAttribute('data-type', 'single'); g.setAttribute('data-deselect', '');
      g.innerHTML = vals.map(function (v) { return '<button type="button" class="toggle toggle-outline" aria-pressed="false" data-value="' + esc(v) + '">Day ' + esc(v) + '</button>'; }).join('');
      g.addEventListener('change', function (e) { day = e.detail[0] || ''; apply(); }); tools.appendChild(g);
    }
    tools.appendChild(count); wrap.parentNode.insertBefore(tools, wrap);
    function apply() {
      var s = q.value.trim().toLowerCase(), n = 0;
      rows.forEach(function (r) { var ok = (!s || r.textContent.toLowerCase().indexOf(s) > -1) && (!day || r.cells[dayCol].textContent.trim() === day); r.hidden = !ok; if (ok) n++; });
      count.textContent = n + ' of ' + rows.length + ' rows';
    }
    q.addEventListener('input', apply); apply();
  });

  /* ---------- Checkbox + Progress: learning trackers ---------- */
  $$('[data-tracker]').forEach(function (box) {
    var key = 'tracker:' + box.getAttribute('data-tracker'), saved = {}; try { saved = JSON.parse(get(key) || '{}'); } catch (e) {}
    var boxes = $$('input[type=checkbox]', box), bar = $('.progress', box), label = $('[data-count]', box);
    boxes.forEach(function (c) { var id = c.getAttribute('data-id'); if (id in saved) c.checked = !!saved[id]; });
    function update() {
      var n = boxes.filter(function (c) { return c.checked; }).length, pct = Math.round(n / boxes.length * 100);
      if (bar) { bar.style.setProperty('--v', pct + '%'); bar.setAttribute('aria-valuenow', pct); } if (label) label.textContent = n + ' of ' + boxes.length + ' done (' + pct + '%)';
    }
    box.addEventListener('change', function () { var o = {}; boxes.forEach(function (c) { o[c.getAttribute('data-id')] = c.checked; }); set(key, JSON.stringify(o)); update(); });
    update();
  });

  /* ---------- Hover card previews on internal links ---------- */
  var lp = el('div', 'pop pad'); lp.id = 'link-preview'; lp.hidden = true; lp.setAttribute('data-hover-pop', ''); d.body.appendChild(lp);
  var idx = null;
  function loadIdx(cb) { if (idx) return cb(); fetch('/search.json').then(function (r) { return r.json(); }).then(function (j) { idx = j; cb(); }).catch(function () { idx = []; }); }
  var lpTimer = null;
  d.addEventListener('mouseover', function (e) {
    var a = e.target.closest && e.target.closest('article a[href^="/"]');
    if (!a || /^\/assets/.test(a.getAttribute('href'))) return;
    clearTimeout(lpTimer);
    lpTimer = setTimeout(function () {
      loadIdx(function () {
        var h = a.getAttribute('href').split('#')[0], p = null; (idx || []).forEach(function (x) { if (x.url === h) p = x; });
        if (!p) return;
        lp.innerHTML = '<div class="hc-title">' + esc(p.title) + '</div><div class="hc-text">' + esc(p.text.slice(0, 150)) + '...</div>';
        a.setAttribute('data-pop', 'link-preview'); openPop(lp, a, { focus: false });
      });
    }, 350);
  });
  d.addEventListener('mouseout', function (e) {
    var a = e.target.closest && e.target.closest('article a[href^="/"]');
    if (a) { clearTimeout(lpTimer); clearTimeout(hoverTimer); hoverTimer = setTimeout(function () { if (cur && cur.pop === lp) closePop(); }, 180); }
  });

  /* ---------- Copy buttons give feedback with a toast ---------- */
  d.addEventListener('click', function (e) { if (e.target.closest('.copy')) toast('Copied to clipboard', { type: 'success', duration: 1800 }); });

  /* ---------- Form demo with validation ---------- */
  d.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('[data-demo-form]'); if (!f) return;
    e.preventDefault();
    var em = $('input[type=email]', f), err = $('.field-error', f), ok = em && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value);
    em.setAttribute('aria-invalid', !ok); err.hidden = ok;
    if (ok) toast('Subscribed', { type: 'success', description: em.value }); else em.focus();
  });
})();
