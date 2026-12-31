'use strict';
/* Emberfall — the interface: element builder, icons, dialogs, one command registry for keys, buttons,
   pads and Help, held input, the log and heads-up line, the party drawer, sheets, company creation,
   services, shops, help and slots. Text from the game or from files is always set as text, never HTML. */

const UI = (() => {
  const $ = id => document.getElementById(id);

  /* ---------- building elements ---------- */
  /* el('button.primary', { onclick: f }, 'text', node, [more]) — strings become text nodes */
  function el(spec, attrs, ...kids) {
    const [tag, ...cls] = spec.split('.'), n = document.createElement(tag || 'div');
    if (cls.length) n.className = cls.join(' ');
    if (attrs != null && (typeof attrs !== 'object' || attrs.nodeType || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    if (n.tagName === 'BUTTON') n.type = 'button';
    for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'text') n.textContent = v;
      else if (k === 'cls') n.className += (n.className ? ' ' : '') + v;
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'hidden' || k === 'width' || k === 'height') n[k] = v;
      else if (k === 'style') n.style.cssText = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    put(n, kids);
    return n;
  }
  function put(n, kids) { for (const k of kids) { if (k == null || k === false || k === '') continue; if (Array.isArray(k)) put(n, k); else n.append(k.nodeType ? k : String(k)); } return n; }
  const wipe = n => { while (n.firstChild) n.removeChild(n.firstChild); return n; };
  const setText = (n, t) => { if (n.textContent !== t) n.textContent = t; };
  const gp = n => commas(n) + ' gp';

  /* ---------- icons: vector paths on a 24-unit square ---------- */
  const ICONS = {
    forward: 'M12 20V5M5.5 11.5 12 5l6.5 6.5', back: 'M12 4v15M5.5 12.5 12 19l6.5-6.5', left: 'M20 19v-5a6 6 0 0 0-6-6H5M9.5 3.5 5 8l4.5 4.5', right: 'M4 19v-5a6 6 0 0 1 6-6h9M14.5 3.5 19 8l-4.5 4.5', sideleft: 'M20 12H5M11 6l-6 6 6 6M20 6v12', sideright: 'M4 12h15M13 6l6 6-6 6M4 6v12',
    n: 'M12 20V5M6 11l6-6 6 6', s: 'M12 4v15M6 13l6 6 6-6', w: 'M20 12H5M11 6l-6 6 6 6', e: 'M4 12h15M13 6l6 6-6 6', nw: 'M18 18 7 7M7 15V7h8', ne: 'M6 18 17 7M9 7h8v8', sw: 'M18 6 7 17M7 9v8h8', se: 'M6 6l11 11M17 9v8H9',
    search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21', camp: 'M3 20h18M12 4 4 20M12 4l8 16M12 12l-3.5 8M12 12l3.5 8', party: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16.5 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM2.5 20c0-4 2.5-6 5.500-6s5.500 2 5.500 6M15 14c3.500-.500 6.500 1.500 6.500 6', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', journal: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6', bestiary: 'M6 9c-3-1-3-5-1-6 1 2 2 3 4 3h6c2 0 3-1 4-3 2 1 2 5-1 6v4c0 5-3 8-6 8s-6-3-6-8zM9.500 12h.01M14.500 12h.01M10 17h4', menu: 'M4 6h16M4 12h16M4 18h16', visit: 'M4 20V10l8-6 8 6v10M10 20v-6h4v6',
    bag: 'M7 9h10l2 11H5zM9 9V7a3 3 0 0 1 6 0v2', sword: 'M20 4 9 15M20 4h-4L7.500 12.500M20 4v4l-8.500 8.500M6 13l5 5M8.500 15.500 4 20', bow: 'M6 3c9 1 14 6 15 15M6 3l15 15M4 20 14 10M4 20v-4M4 20h4', spell: 'M12 3l2.200 6.200L20 12l-5.800 2.800L12 21l-2.200-6.200L4 12l5.800-2.800z', turn: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2', hands: 'M12 20s-7-4.500-7-10a3.500 3.500 0 0 1 7-1 3.500 3.500 0 0 1 7 1c0 5.500-7 10-7 10zM12 11v5M9.500 13.500h5', hide: 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM4 4l16 16', item: 'M10 3h4M11 3v5l-5 9a3 3 0 0 0 3 4h6a3 3 0 0 0 3-4l-5-9V3M8 14h8', bandage: 'M8 4h8v16H8zM8 9h8M8 15h8M12 10.500v3M10.500 12h3', flee: 'M13 4a1.500 1.500 0 1 0 0-.01M8 21l3-6-2.500-3 1-5 4 1 2 3h3M11 15l4 2v4M6 11l2-3', auto: 'M12 4a8 8 0 1 0 8 8M20 4v5h-5M10 9l5 3-5 3z', end: 'M6 4h12M6 20h12M7 4c0 5 4 6 4 8s-4 3-4 8M17 4c0 5-4 6-4 8s4 3 4 8', ok: 'M4.500 12.500 10 18 20 6.500', next: 'M5 5l7 7-7 7M12 5l7 7-7 7', cancel: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', speed: 'M4 18a9 9 0 1 1 16 0M12 14l4-5', stop: 'M7 7h10v10H7z', save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', load: 'M4 19V6h6l2 2h8v11zM12 11v5M9.500 13.500 12 16l2.500-2.500', out: 'M12 15V4M8 8l4-4 4 4M4 14v6h16v-6', in: 'M12 4v11M8 11l4 4 4-4M4 14v6h16v-6', help: 'M9 9a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.200-1.500 2.400M12 18h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', quit: 'M14 4h5v16h-5M4 12h11M10 7l5 5-5 5', travel: 'M5 20c0-7 14-6 14-13M5 20a1.500 1.500 0 1 0 0-.01M19 7a2 2 0 1 0 0-.01', pad: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', bed: 'M3 19v-9M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-8v5M6.500 12.500a1.500 1.500 0 1 0 0-.01', coin: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v8M9.500 10h4a1.500 1.500 0 0 1 0 3h-3', status: 'M4 5h16v14H4zM8 9h8M8 13h5', book: 'M4 5c4-1 6 0 8 1.500C14 5 16 4 20 5v14c-4-1-6 0-8 1.500C10 19 8 18 4 19zM12 6.500V20',
  };
  const SVG = 'http://www.w3.org/2000/svg';
  function icon(name) {
    const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', own(ICONS, name) ? ICONS[name] : ICONS.status); s.append(p);
    return s;
  }

  /* ---------- context: whatever owns the keyboard at the moment ----------
     Every change of owner takes a new number. A key or finger pressed under an old number is stale
     until it is lifted, so nothing held can act in a place it was not pressed for. */
  let ctx = 1, place = 1, screenName = '';
  function turnover() { ctx++; Hold.stop(); for (const f of onTurnover) f(); return ctx; }
  const onTurnover = [];

  function screen(name) {
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === name);
    screenName = name; place++; turnover();
    document.title = name === 'game' ? 'Emberfall' : 'Emberfall: The Emberwild Saga';
  }
  const isTouch = () => matchMedia('(pointer: coarse)').matches;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- dialogs ---------- */
  const stack = [];
  let seq = 0;
  const top = () => stack[stack.length - 1] || null;
  const FOCUSABLE = 'button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],summary,[tabindex="0"]';
  const seen = n => n.getClientRects().length > 0 && getComputedStyle(n).visibility !== 'hidden';
  const focusables = box => [...box.querySelectorAll(FOCUSABLE)].filter(seen);
  const markOf = n => (n && n !== document.body ? (n.dataset && n.dataset.key ? '[data-key="' + CSS.escape(n.dataset.key) + '"]' : n.dataset && n.dataset.cmd ? '[data-cmd="' + CSS.escape(n.dataset.cmd) + '"]' : n.id ? '#' + CSS.escape(n.id) : null) : null);
  function focusOn(n) { if (!n) return false; n.focus({ preventScroll: true }); if (n.scrollIntoView && document.activeElement === n) n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return document.activeElement === n; }

  /* o: { title, body, actions, panel, hero, width, clear, focus, safe, cancel, keys, onClose, cls }
     focus: what is focused first · safe: what Enter does away from any control · cancel: the result of
     Esc and × (leave it out and neither does anything) */
  function open(o) {
    const d = { o, id: ++seq, closed: false, back: markOf(document.activeElement), state: o.state || {} };
    d.result = new Promise(r => { d.settle = r; });
    const titleId = 'dlg' + d.id;
    d.title = el('h2', { id: titleId }, typeof o.title === 'function' ? o.title(d) : o.title || '');
    d.x = 'cancel' in o ? el('button.quiet.sq', { 'aria-label': 'Close', title: 'Close (Esc)', 'data-key': 'x', onclick: () => cancel(d) }, icon('cancel')) : null;
    d.head = el('header', d.title, o.tools || null, d.x);
    d.body = el('div.body'); d.foot = el('footer');
    d.box = el('div.box', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId, style: o.width ? '--w:' + o.width : null }, d.head, d.body, d.foot);
    d.root = el('div.modal', { cls: (o.clear ? 'clear ' : '') + (o.cls || '') }, d.box);
    d.close = v => close(d, v); d.render = () => render(d); d.cancel = () => cancel(d);
    if (o.panel) d.root.dataset.panel = o.panel;
    if (o.hero) d.root.dataset.hero = o.hero;
    const under = top(); if (under) under.root.inert = true;
    $('app').inert = true;
    stack.push(d); $('modals').append(d.root);
    place++; turnover(); fill(d); firstFocus(d);
    return d;
  }
  function fill(d) {
    const o = d.o, b = typeof o.body === 'function' ? o.body(d) : o.body, acts = typeof o.actions === 'function' ? o.actions(d) : o.actions;
    wipe(d.body); put(d.body, [b].flat().map(x => (typeof x === 'string' ? el('p.pre', x) : x)));
    wipe(d.foot); for (const a of acts || []) if (a) d.foot.append(actionButton(d, a));
    if (typeof o.title === 'function') setText(d.title, o.title(d));
  }
  function render(d) {
    if (d.closed) return;
    const m = d.box.contains(document.activeElement) ? markOf(document.activeElement) : null, y = d.body.scrollTop, inner = [...d.body.querySelectorAll('[data-scroll]')].map(n => [n.dataset.scroll, n.scrollTop]);
    fill(d); d.body.scrollTop = y;
    for (const [k, t] of inner) { const n = d.body.querySelector('[data-scroll="' + CSS.escape(k) + '"]'); if (n) n.scrollTop = t; }
    if (d === top()) { const n = m && d.box.querySelector(m); if (n && !n.disabled) n.focus({ preventScroll: true }); else if (!d.box.contains(document.activeElement)) { firstFocus(d); d.body.scrollTop = y; } }
  }
  /* one kind of button everywhere: a refusal stays focusable and says why, on the row itself where there is room for it */
  function actionButton(d, a) {
    const off = a.why && a.why !== true;
    const b = el('button', { cls: [a.primary && 'primary', a.danger && 'danger', a.quiet && 'quiet', a.tiny && 'tiny', off && 'off'].filter(Boolean).join(' ') || null, 'data-act': a.act, 'data-key': a.key || a.act || a.label, 'aria-disabled': off ? 'true' : null, title: off ? a.why : a.title, disabled: a.disabled, 'aria-pressed': a.pressed == null ? null : String(a.pressed), 'aria-label': a.name },
      a.icon ? icon(a.icon) : null, a.icon && a.label ? ' ' : null, a.note || (off && a.row) ? el('span', el('span', a.label), a.note ? el('small', a.note) : null, off ? el('small.why', a.why) : null) : a.label);
    b.addEventListener('click', e => {
      if (d && (d.closed || d !== top())) return;
      if (off) { note(d, a.why); return; }
      if (a.run) a.run(d, e); else if (d) close(d, a.value === undefined ? a.act : a.value);
    });
    return b;
  }
  const button = (label, run, o = {}) => actionButton(null, { label, run, ...o });
  /* a short line of result or refusal inside a dialog */
  function note(d, text, cls = 'bad') {
    if (!d) { hint(text, cls); return; }
    let n = d.box.querySelector('.dnote'); if (!n) { n = el('p.dnote', { role: 'status', style: 'padding:.4rem .95rem;border-top:1px solid var(--edge)' }); d.box.insertBefore(n, d.foot); }
    n.className = 'dnote ' + cls; n.textContent = text;
  }
  function firstFocus(d) {
    let f = d.o.focus; if (typeof f === 'function') f = f(d);
    let n = typeof f === 'string' ? d.box.querySelector('[data-key="' + CSS.escape(f) + '"],[data-act="' + CSS.escape(f) + '"]') : f;
    if (f === 'question' || !n) { if (f === 'question' || !focusables(d.box).length) { d.box.tabIndex = -1; n = d.box; } else n = focusables(d.body)[0] || focusables(d.box)[0]; }
    n.focus({ preventScroll: true }); d.body.scrollTop = 0;
    if (n !== d.box && d.body.contains(n)) { const r = n.getBoundingClientRect(), b = d.body.getBoundingClientRect(); if (r.bottom > b.bottom || r.top < b.top) n.scrollIntoView({ block: 'nearest' }); }
  }
  function close(d, v) {
    if (d.closed) return; d.closed = true;
    const i = stack.indexOf(d); if (i >= 0) stack.splice(i, 1);
    /* anything opened above goes with it */
    while (stack.length > i && i >= 0) { const x = stack.pop(); x.closed = true; x.root.remove(); }
    d.root.remove(); place++; turnover();
    const under = top();
    if (under) under.root.inert = false; else $('app').inert = false;
    if (d.o.onClose) d.o.onClose(v, d);
    restoreFocus(d, under);
    d.settle(v);
  }
  function restoreFocus(d, under) {
    if (top() !== under) return;
    const within = under ? under.box : $('app'), n = d.back && within.querySelector(d.back);
    if (n && !n.disabled && seen(n)) n.focus({ preventScroll: true });
    else if (under) firstFocusKeepScroll(under);
    else if (screenName === 'game') $('stage').focus({ preventScroll: true });
  }
  function firstFocusKeepScroll(d) { const y = d.body.scrollTop; firstFocus(d); d.body.scrollTop = y; }
  function cancel(d) {
    if (d.closed || d !== top() || !('cancel' in d.o)) return;
    const c = d.o.cancel; if (typeof c === 'function') c(d); else close(d, c);
  }
  /* load, quit, battle: every open dialog goes, and nothing waiting on one ever hears back */
  function closeAll() { while (stack.length) { const d = stack.pop(); d.closed = true; d.root.remove(); } $('app').inert = false; place++; turnover(); }

  /* a message: one button. art is an optional node shown above the text */
  function say(title, text, o = {}) {
    return open({ title, width: o.width, clear: o.clear, panel: o.panel, cls: o.cls, body: d => [o.art || null, ...[text].flat().map(t => (t && t.nodeType ? t : el('p.pre', { cls: o.tone || null }, t || '')))], actions: [{ label: o.ok || 'Continue', act: 'ok', primary: true, value: true }], focus: 'ok', safe: 'ok', cancel: true, onClose: o.onClose }).result;
  }
  /* a choice. options: [{ id, label, note, primary, danger, why, icon }]. o.cancel is the id Esc gives. */
  function ask(title, text, options, o = {}) {
    options = options.filter(Boolean);
    const main = options.find(x => x.primary) || (o.main === null ? null : options[0]);
    const body = d => [o.art || null, ...[text].flat().filter(Boolean).map(t => (t.nodeType ? t : el('p.pre', t))), el('div.options', { style: text && text.length ? 'margin-top:.8rem' : null }, options.map(x => actionButton(d, { ...x, row: true, act: x.act || (x === main ? 'ok' : x.id), key: x.id, value: x.id })))];
    return open({ title, width: o.width, clear: o.clear, panel: o.panel, cls: o.cls, body, focus: o.focus || (o.required ? 'question' : options.find(x => !x.why)?.id), safe: o.safe, ...('cancel' in o ? { cancel: o.cancel } : {}) }).result;
  }
  /* names a consequence; the harmless answer is focused and is what Enter and Esc give */
  function confirm(title, text, yes, no = 'Cancel', o = {}) {
    return open({ title, width: o.width || '27rem', panel: o.panel, body: [text].flat().map(t => (t.nodeType ? t : el('p.pre', t))), actions: [{ label: no, act: 'cancel', value: false }, { label: yes, act: o.act || 'confirm', value: true, danger: true }], focus: 'cancel', safe: 'cancel', cancel: false }).result;
  }

  /* ---------- commands: one list for keys, buttons, pads and Help ----------
     { id, label, icon, keys, in: [contexts], hold, bar, primary, show(), can() → true or a reason, run(how), help } */
  const commands = [];
  const define = list => { for (const c of list) { const i = commands.findIndex(x => x.id === c.id && x.in.join() === c.in.join()); if (i >= 0) commands[i] = c; else commands.push(c); } };
  const KEYNAME = { ' ': 'Space', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', enter: 'Enter', escape: 'Esc', tab: 'Tab' };
  const keyName = k => (k === '+' ? '+' : KEYNAME[k] || k.toUpperCase());
  let contextOf = () => 'none';
  const context = () => (stack.length ? 'dialog' : screenName !== 'game' ? 'screen' : contextOf());
  const inContext = (c, where) => c.in.includes(where) && (!c.show || c.show());
  const command = (id, where = context()) => commands.find(c => c.id === id && inContext(c, where));
  const textOf = v => (typeof v === 'function' ? v() : v);
  function press(c, how = {}) {
    if (!c) return false;
    const ok = c.can ? c.can() : true;
    if (ok !== true) { if (!how.held) hint(ok, 'bad'); return false; }
    c.run(how); return true;
  }
  /* what a button, pad or outside caller does */
  const invoke = (id, how) => press(command(id), how);

  /* ----- holding a direction ----- */
  const Hold = (() => {
    let cur = null;
    function start(src, c) {
      stop();
      const me = cur = { src, c, t: performance.now(), ctx };
      press(c, { tap: true });
      if (cur !== me) return;
      const again = () => { if (cur !== me) return; if (ctx !== me.ctx || !inContext(c, context())) { stop(); return; } press(c, { held: true }); if (cur === me) me.timer = setTimeout(again, 60); };
      me.timer = setTimeout(again, 220);
    }
    function stop(src) { if (!cur || (src !== undefined && cur.src !== src)) return; clearTimeout(cur.timer); const h = cur; cur = null; for (const f of ended) f(h); }
    const ended = [];
    return { start, stop, ended, live: () => (cur && cur.ctx === ctx && performance.now() - cur.t >= 220 ? cur.c : null), get on() { return !!cur; } };
  })();

  /* ----- the keyboard ----- */
  const down = new Map();
  const isField = n => !!n && (n.tagName === 'TEXTAREA' || n.tagName === 'SELECT' || n.isContentEditable || (n.tagName === 'INPUT' && !['checkbox', 'radio', 'button'].includes(n.type)));
  const isControl = n => !!n && n !== document.body && (isField(n) || ['BUTTON', 'A', 'SUMMARY', 'INPUT'].includes(n.tagName));
  function onKeyDown(e) {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.ctrlKey || e.metaKey || e.altKey) { Hold.stop(); return; }
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase(), code = e.code || key;
    if (!e.repeat) down.set(code, ctx);
    const stale = down.get(code) !== ctx, held = e.repeat, go = key === 'enter' || key === ' ', d = top();
    if (go && isControl(e.target) && !isField(e.target)) { if (held || stale) e.preventDefault(); return; }
    if (d) { dialogKey(e, key, d, held || stale); return; }
    if (key === 'tab' && context() !== 'aim') { tabOn(e); return; }
    if (isField(e.target)) return;
    const where = context(); if (where === 'screen') return;
    const c = commands.find(x => x.keys && x.keys.includes(key) && inContext(x, where));
    if (!c) { if (key === 'tab' && where === 'aim') e.preventDefault(); return; }
    e.preventDefault();
    if (c.hold) { if (!held) Hold.start('key:' + code, c); return; }
    if (held || stale) return;
    press(c, { shift: e.shiftKey, key });
  }
  /* Safari’s Tab passes over buttons unless its owner has said otherwise, so the focus is moved by hand, in the page’s own order.
     Past either end of a screen the key is left to the browser. */
  function tabOn(e) {
    const root = $(screenName), at = document.activeElement; if (!root) return;
    const f = focusables(root), i = f.indexOf(at), back = e.shiftKey, near = at && at !== document.body && root.contains(at);
    const n = i >= 0 ? f[i + (back ? -1 : 1)] : near ? (back ? f.filter(x => at.compareDocumentPosition(x) & 2).pop() : f.find(x => at.compareDocumentPosition(x) & 4)) : back ? null : f[0];
    if (n && focusOn(n)) e.preventDefault();
  }
  function dialogKey(e, key, d, old) {
    if (key === 'escape') { e.preventDefault(); if (!old) cancel(d); return; }
    if (key === 'tab') {
      const f = focusables(d.box); if (!f.length) { e.preventDefault(); return; }
      const i = f.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i < 0 || i === f.length - 1 ? 0 : i + 1);
      e.preventDefault(); focusOn(f[n]); return;
    }
    if (isField(e.target)) return;
    const k = d.o.keys && d.o.keys[key];
    if (k) { e.preventDefault(); if (!old) k(d, e); return; }
    if (key === 'enter' && !old && d.o.safe) { const b = d.box.querySelector('[data-act="' + CSS.escape(d.o.safe) + '"],[data-key="' + CSS.escape(d.o.safe) + '"]'); if (b && !b.disabled) { e.preventDefault(); b.click(); } }
  }
  function onKeyUp(e) { const code = e.code || e.key.toLowerCase(); if (down.get(code) !== ctx && down.has(code) && e.key === ' ' && isControl(e.target)) e.preventDefault(); down.delete(code); Hold.stop('key:' + code); }
  function letGo() { down.clear(); Hold.stop(); }

  /* ----- fingers and the mouse: a click belongs to the place it was pressed in -----
     When a dialog or screen opens under a finger, the browser would hand the click of that finger to
     whatever button lies there now. Clicks made by the keyboard have no detail and are judged above. */
  const presses = new Map();
  function onPointerDown(e) { presses.delete(e.pointerId); presses.set(e.pointerId, place); if (presses.size > 12) presses.delete(presses.keys().next().value); }
  function onClick(e) {
    if (!e.detail || !presses.size) return; const was = presses.has(e.pointerId) ? presses.get(e.pointerId) : [...presses.values()].pop();
    if (was !== place) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    /* Safari gives a clicked button no focus, and then nobody can say where a dialog was opened from */
    const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled && document.activeElement !== b) b.focus({ preventScroll: true });
  }

  /* ----- the command bar ----- */
  let barSig = '', barWhere = '';
  function bar() {
    if (screenName !== 'game') return;
    const where = contextOf(); if (where === 'told') return; // while something is being told the bar stays as it was
    let list = commands.filter(c => c.bar && inContext(c, where)); const early = !list.length && where === 'resolve' && !['battle', 'aim', 'resolve'].includes(barWhere); if (early) list = commands.filter(c => c.bar && inContext(c, 'battle')); // a fight opens with its own buttons, not the road's
    const rows = list.map(c => { if (early) return { c, label: textOf(c.label), why: 'In a moment.', short: '' }; const ok = c.can ? c.can() : true; return { c, label: textOf(c.label), why: ok === true ? '' : ok, short: ok === true ? '' : (c.brief && c.brief()) || '' }; });
    if (!rows.length && where === 'resolve') { $('cmdbar').classList.add('idle'); barSig = ''; return; } $('cmdbar').classList.toggle('idle', early); // others are acting: the same buttons wait, dimmed
    const sig = where + '|' + rows.map(r => r.c.id + ':' + r.label + ':' + r.why).join('|'); if (sig === barSig) return;
    const box = $('cmdbar'), focus = box.contains(document.activeElement) ? document.activeElement.dataset.cmd : null;
    barSig = early ? '' : sig; barWhere = early ? 'battle' : where; wipe(box);
    for (const { c, label, why, short } of rows) {
      const b = el('button', { 'data-cmd': c.id, cls: [textOf(c.primary) && !why && 'primary', why && 'off'].filter(Boolean).join(' ') || null, 'aria-disabled': why ? 'true' : null, 'aria-label': label + (why ? ': ' + why : ''), title: why || (c.help || label) + (c.keys ? ' (' + keyName(c.keys[0]) + ')' : '') }, icon(textOf(c.icon)), el('span.t', label), c.keys ? el('kbd', keyName(c.keys[0])) : null);
      b.addEventListener('mousedown', e => e.preventDefault());
      b.addEventListener('click', () => { if (stack.length || contextOf() !== barWhere) return; press(c, { button: true }); });
      box.append(b);
    }
    if (focus) { const n = box.querySelector('[data-cmd="' + CSS.escape(focus) + '"]'); (n || $('stage')).focus({ preventScroll: true }); }
  }

  /* ----- log, hint, toast ----- */
  const LOG_MAX = 250;
  function log(text, cls = '') {
    if (!text) return;
    const box = $('log'), low = box.scrollHeight - box.scrollTop - box.clientHeight < 48;
    box.append(el('p', { cls: cls || null }, text));
    while (box.childElementCount > LOG_MAX) box.firstElementChild.remove();
    if (low) box.scrollTop = box.scrollHeight;
  }
  const clearLog = () => wipe($('log'));
  let hintTimer = 0, hintBase = '', hintAt = -9e9;
  /* with a class, a message that gives way to the standing hint after a while; a soft one never talks over it */
  function hint(text, cls = '', soft = false) { const h = $('cmdhint'); if (soft && performance.now() - hintAt < 1800) { hintBase = text || ''; return; } clearTimeout(hintTimer); hintAt = cls ? performance.now() : -9e9; if (cls) { h.className = cls; setText(h, text || ''); hintTimer = setTimeout(() => { h.className = ''; setText(h, hintBase); }, 4200); } else { hintBase = text || ''; h.className = ''; setText(h, hintBase); } }
  let toastTimer = 0;
  function toast(text) { const t = $('toast'); t.textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.textContent = ''; }, 5200); }

  /* ----- faces: portraits drawn once per look, a few at a time ----- */
  const faces = new Map(), waiting = [];
  let facing = false;
  function face(fig, w, h, o = {}) {
    const c = el('canvas', { role: 'img', 'aria-label': o.name || 'Portrait' }), dpr = Math.min(2, window.devicePixelRatio || 1), key = Likeness.keyOf(fig) + '|' + w + 'x' + h + '|' + dpr + '|' + (o.dead ? 1 : 0) + (o.whole ? 'w' : '') + (o.yaw || '');
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const old = faces.get(key);
    if (old) { faces.delete(key); faces.set(key, old); c.getContext('2d').drawImage(old, 0, 0); return c; }
    waiting.push({ c, fig, w, h, o, dpr, key }); if (!facing) { facing = true; setTimeout(drawFaces, 0); }
    return c;
  }
  function drawFaces() {
    const t = performance.now();
    while (waiting.length && performance.now() - t < 28) {
      const q = waiting.shift(); let art = faces.get(q.key);
      if (!art) { art = document.createElement('canvas'); Likeness.portrait(art, q.fig, { w: q.w, h: q.h, dpr: q.dpr, whole: q.o.whole, yaw: q.o.yaw, dead: q.o.dead }); faces.set(q.key, art); if (faces.size > 90) faces.delete(faces.keys().next().value); }
      const g = q.c.getContext('2d'); g.clearRect(0, 0, q.c.width, q.c.height); g.drawImage(art, 0, 0, q.c.width, q.c.height);
    }
    if (waiting.length) setTimeout(drawFaces, 0); else facing = false;
  }
  const heroFace = (c, w, h, o = {}) => face(figForChar(c), w, h, { dead: c.dead, name: c.name, ...o });

  /* ----- a row of toggle buttons ----- */
  function seg(items, value, pick, o = {}) {
    return el('div.seg', { role: 'group', 'aria-label': o.name }, items.map(it => { const [v, label, why] = Array.isArray(it) ? it : [it, it]; return el('button.tiny', { 'aria-pressed': String(v === value), disabled: !!why, title: why || null, 'data-key': (o.key || 'seg') + ':' + v, onclick: () => pick(v) }, label); }));
  }
  const facts = rows => el('table.facts', el('tbody', rows.filter(Boolean).map(r => el('tr', el('th', { scope: 'row' }, r[0]), el('td', r.slice(1))))));

  addEventListener('keydown', onKeyDown); addEventListener('keyup', onKeyUp); addEventListener('blur', letGo);
  document.addEventListener('pointerdown', onPointerDown, true); document.addEventListener('click', onClick, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });

  return { $, el, put, wipe, setText, gp, icon, ICONS, screen, get at() { return screenName; }, isTouch, calm, open, close, closeAll, say, ask, confirm, note, button, actionButton, top, get deep() { return stack.length; }, focusables, define, commands, command, press, invoke, keyName, textOf, context, setContext: f => { contextOf = f; }, turnover, onTurnover, get turn() { return ctx; }, Hold, letGo, bar, refreshBar: () => { barSig = ''; bar(); }, log, clearLog, hint, toast, face, heroFace, seg, facts };
})();

/* ================= three spells cast away from a battle, and what the eye is given for them ================= */
const Rites = (() => {
  const { $, el } = UI, TAU = Math.PI * 2, fine = () => Math.min(2, devicePixelRatio || 1);
  const part = (t, a, b) => { const q = clamp((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
  /* frame after frame for ms, then gone. It ends once, whatever has become of the page meanwhile */
  const run = (cv, ms, draw, whole = cv) => new Promise(ok => {
    const t0 = performance.now(); let over = false, tm = 0;
    const end = () => { if (over) return; over = true; clearTimeout(tm); whole.remove(); ok(); };
    const step = () => { if (over) return; const t = (performance.now() - t0) / ms; if (t >= 1 || !cv.isConnected) { end(); return; } draw(t); requestAnimationFrame(step); };
    tm = setTimeout(end, ms + 400); draw(0); requestAnimationFrame(step);
  });
  function glow(g, x, y, r, c, a) { if (!(a > .004) || !(r > 0)) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }

  /* Knock: the lock of the door ahead turns over, and its bolt draws back. Drawn in feet, from the middle of the lock */
  async function knock(x, y) {
    const view = $('view3d'), dx = x - G.x, dy = y - G.y; if (UI.calm() || Math.abs(dx) + Math.abs(dy) !== 1) return;
    const p = View3D.where(x + .5 - dx * .37 - dy * .171, y + .5 - dy * .37 + dx * .171, 3.74); if (!p || !p.inside) return;
    const w = view.clientWidth, h = view.clientHeight, k = fine(), cv = el('canvas.rite', { 'aria-hidden': 'true', style: `width:${w}px;height:${h}px` }), g = cv.getContext('2d'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); view.after(cv);
    await run(cv, 1000, t => {
      const a = part(t, 0, .1) * (1 - part(t, .88, 1)), turn = part(t, .2, .52), back = part(t, .5, .8), end = 1.62 - back * 1.05;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k * p.scale, 0, 0, k * p.scale, p.x * k, p.y * k); g.globalAlpha = a;
      /* the wood goes thin as gauze round the works */
      const gauze = g.createRadialGradient(.5, 0, .1, .5, 0, 1.6); gauze.addColorStop(0, 'rgba(8,10,18,.72)'); gauze.addColorStop(1, 'rgba(8,10,18,0)'); g.fillStyle = gauze; g.fillRect(-1.2, -1.7, 3.4, 3.4);
      g.fillStyle = 'rgba(4,5,9,.9)'; g.fillRect(1.1, -.2, .62, .4);
      const iron = g.createLinearGradient(0, -.15, 0, .15); iron.addColorStop(0, '#dfe6ee'); iron.addColorStop(.45, '#98a4b2'); iron.addColorStop(1, '#4a5260'); g.fillStyle = iron; g.fillRect(.2, -.145, end - .2, .29); g.fillStyle = 'rgba(20,24,32,.55)'; for (const q of [.55, .72]) g.fillRect(end - q, -.145, .035, .29);
      g.fillStyle = '#6e7580'; for (const q of [.5, .92]) g.fillRect(q, -.23, .09, .46);
      glow(g, 0, 0, .5 + .6 * part(t, .05, .3), '120,175,255', .5);
      const brass = g.createRadialGradient(-.12, -.14, .04, 0, 0, .46); brass.addColorStop(0, '#e9c878'); brass.addColorStop(.6, '#b0822f'); brass.addColorStop(1, '#6d4a18'); g.fillStyle = brass; g.beginPath(); g.arc(0, 0, .43, 0, TAU); g.fill(); g.strokeStyle = '#4c3310'; g.lineWidth = .035; g.stroke();
      g.save(); g.rotate(turn * Math.PI / 2); g.strokeStyle = 'rgba(90,60,20,.8)'; g.lineWidth = .025; g.beginPath(); g.arc(0, 0, .29, 0, TAU); g.stroke(); g.fillStyle = `rgb(${Math.round(150 + 90 * turn)},${Math.round(200 + 40 * turn)},255)`; g.beginPath(); g.arc(0, -.06, .085, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-.035, -.04); g.lineTo(.035, -.04); g.lineTo(.062, .2); g.lineTo(-.062, .2); g.closePath(); g.fill(); g.restore();
      glow(g, 0, 0, .3, '150,205,255', .35 + .35 * turn); if (t > .5) glow(g, end, 0, .42, '190,220,255', .4 * Math.sin(Math.PI * part(t, .5, .84)));
      const q = part(t, .04, .4); if (q < 1) { g.strokeStyle = `rgba(180,215,255,${.75 * (1 - q)})`; g.lineWidth = .05; g.beginPath(); g.arc(0, 0, .3 + q * 1.15, 0, TAU); g.stroke(); }
    });
  }

  /* Raise Dead is a faint pulse; Resurrection the whole figure, first as light and then as somebody.
     Both play over the sheet or the temple’s window, where the real result already stands */
  function wake(d, id, c) {
    if (!(id === 'raisedead' || id === 'resurrection') || UI.calm() || !d.box.isConnected) return Promise.resolve();
    for (const n of d.box.querySelectorAll(':scope > .rite')) n.remove();
    const k = fine(), whole = id === 'resurrection', w = 210, h = whole ? 300 : 246, W = Math.round(w * k), H = Math.round(h * k), fig = figForChar(c), back = !c.dead, cv = el('canvas', { style: `width:${w}px;height:${h}px` }), g = cv.getContext('2d'), sheet = f => { const q = document.createElement('canvas'); q.width = W; q.height = H; f(q, q.getContext('2d')); return q; };
    cv.width = W; cv.height = H; let draw;
    if (whole) {
      const sp = Likeness.sprite(fig, { yaw: .4, pitch: .04, s: H * .82 / Math.max(3, fig.tall || 6), light: Sculpt.LIGHTS.portrait, lit: 'rite' }), foot = H * .93, X = W / 2 - sp.ox, Y = foot - sp.oy, body = sheet((q, b) => b.drawImage(Sculpt.canvasOf(sp), X, Y)), tall = H * .88;
      const light = sheet((q, b) => { b.drawImage(body, 0, 0); b.globalCompositeOperation = 'source-in'; const f = b.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#fffaf0'); f.addColorStop(1, '#ffd88c'); b.fillStyle = f; b.fillRect(0, 0, W, H); });
      draw = t => {
        const rise = part(t, .08, .5), flesh = part(t, .55, .82), y = foot - rise * tall; g.globalAlpha = 1; g.clearRect(0, 0, W, H); const bg = g.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, H * .62); bg.addColorStop(0, '#2a2618'); bg.addColorStop(1, '#0b0b10'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
        glow(g, W / 2, H * .55, H * .55, '255,214,130', .34 * part(t, .05, .4) * (1 - .6 * flesh));
        if (flesh > 0) { g.globalAlpha = flesh; g.drawImage(body, 0, 0); }
        g.save(); g.beginPath(); g.rect(0, y, W, H - y); g.clip(); g.globalAlpha = 1 - flesh; g.shadowColor = 'rgba(255,220,140,.95)'; g.shadowBlur = 16 * k; g.drawImage(light, 0, 0); g.restore(); g.globalAlpha = 1;
        if (rise > 0 && rise < 1) glow(g, W / 2, y, W * .42, '255,240,200', .5);
      };
    } else {
      const grey = sheet(q => Likeness.portrait(q, fig, { w, h, dpr: k, dead: true })), live = sheet(q => Likeness.portrait(q, fig, { w, h, dpr: k })), veil = sheet(() => {}), v = veil.getContext('2d'), cx = W / 2, cy = H * .9, beat = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * Math.sqrt((t - a) / (b - a))));
      draw = t => {
        const one = beat(t, .1, .42), two = back ? beat(t, .4, .78) : 0, life = back ? Math.max(.3 * one, .7 * two, .92 * part(t, .52, .84)) : .24 * one; g.globalAlpha = 1; g.drawImage(grey, 0, 0);
        if (life > .01) { const r = H * (.3 + 1.05 * Math.max(part(t, .1, .5) * .5, back ? part(t, .42, .84) : 0)), m = v.createRadialGradient(cx, cy, r * .35, cx, cy, r); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); v.globalCompositeOperation = 'copy'; v.drawImage(live, 0, 0); v.globalCompositeOperation = 'destination-in'; v.fillStyle = m; v.fillRect(0, 0, W, H); g.globalAlpha = life; g.drawImage(veil, 0, 0); g.globalAlpha = 1; }
        for (const [q, a, b] of [[one, .1, .42], [two, .4, .78]]) if (q > 0) { const s = part(t, a, b); glow(g, cx, cy, H * (.16 + .5 * s), '255,206,140', .42 * q); g.strokeStyle = `rgba(255,224,176,${.38 * (1 - s)})`; g.lineWidth = 1.6 * k; g.beginPath(); g.arc(cx, cy, H * (.1 + .62 * s), 0, TAU); g.stroke(); }
        if (!back) { g.fillStyle = `rgba(7,8,12,${.62 * part(t, .4, .9)})`; g.fillRect(0, 0, W, H); }
      };
    }
    const host = el('div.rite', { 'aria-hidden': 'true' }, cv), show = t => { host.style.opacity = String(part(t, 0, .09) * (1 - part(t, .9, 1))); draw(t); }; d.box.append(host);
    return run(cv, whole ? 1900 : 1450, show, host);
  }
  return { knock, wake };
})();
const el = UI.el, icon = UI.icon, gp = UI.gp;

/* ==================================================================================================
   Drawer: the company down the left edge. Rebuilt member by member, and only when something shown changed.
   ================================================================================================== */
const Drawer = (() => {
  let open = false; const sigs = new Map();
  const box = () => UI.$('party');
  const classLine = c => 'Level ' + c.lvl + ' ' + RACES[c.race].name.toLowerCase() + ' ' + CLASSES[c.cls].name.toLowerCase();
  /* hit points as shown: in a battle, only what has already been seen to happen */
  const shown = c => (typeof Combat !== 'undefined' && Combat.active ? Combat.shown(c) : null) || { hp: c.hp, dead: !!c.dead, tags: null, loan: 0 };
  const health = (hp, max, dead) => (dead ? 'dead' : hp <= 0 ? 'down' : hp <= max / 4 ? 'low' : hp < max ? 'hurt' : '');
  function tags(c, v) {
    const t = [], add = (x, cls) => t.push([x, cls]);
    if (v.dead) add(c.lost ? 'beyond recall' : 'dead', 'bad'); else if (v.hp <= 0) add('unconscious', 'bad');
    if (v.tags) { for (const x of v.tags) add(x, 'magic'); return t; }
    if (c.dead) return t;
    if (c.poison) add('poisoned', 'bad'); if (c.fx.blind) add('blinded', 'bad');
    if (c.fx.armor > 0) add('Armor ' + c.fx.armor, 'magic'); if (c.fx.str && G && c.fx.str.until > G.time) add('Strength ' + Rules.strOf(c).text, 'magic');
    return t;
  }
  function pips(c) {
    const s = Rules.slots(c), out = [];
    s.forEach((n, i) => { const r = Rules.chosenAt(c, i + 1, 'mem'), all = Math.max(n, r); if (all) out.push(el('span.spips', { title: 'Level ' + (i + 1) + ' spells: ' + r + ' ready of ' + all }, (i + 1) + ' ', Array.from({ length: Math.min(all, 9) }, (_, k) => el('i.spip', { cls: k < r ? 'on' : null })))); });
    if (c.cls === 'P') out.push(el('span.spips.gold', { title: 'Lay on Hands: ' + (c.layUsed ? 'spent until a completed rest' : 'ready') }, c.layUsed ? '♡ Hands spent' : '♥ Hands ready'));
    return out;
  }
  function restores(c) {
    if (c.dead) return ''; const o = [], need = Object.keys(c.prep || {}).reduce((t, id) => t + Math.max(0, c.prep[id] - (c.mem[id] || 0)), 0);
    if (need) o.push(countText(need, 'spell')); if (c.layUsed) o.push('Lay on Hands'); if (c.hp < c.maxhp) o.push('some health'); if (c.fx.blind) o.push('sight');
    return o.length ? 'A rest restores ' + listText(o) + '.' : '';
  }
  function member(c, i, sig) {
    const v = shown(c), pct = n => clamp(n / c.maxhp * 100, 0, 100) + '%', acText = 'AC ' + Rules.acOf(c), up = Rules.canTrain(c);
    return el('button.member', { 'data-key': 'hero:' + c.id, 'data-sig': sig, cls: v.dead ? 'dead' : null, 'aria-label': (i + 1) + ', ' + c.name + ', ' + classLine(c) + ', ' + Math.max(v.hp, v.dead ? -10 : -9) + ' of ' + c.maxhp + ' hit points, ' + acText, onclick: () => Sheet.open(c.id) },
      UI.heroFace(c, 58, 70), el('div', el('span.nm', (i + 1) + ' ' + c.name), up ? el('span.tag.gold', '▲ can train') : null), el('div.sub2', classLine(c)),
      el('div.bar', { cls: health(v.hp, c.maxhp, v.dead) }, el('b', { style: 'width:' + pct(Math.max(0, v.hp)) }), v.loan ? el('i', { style: 'left:' + pct(Math.max(0, v.hp)) + ';width:' + pct(v.loan) }) : null),
      el('div.small.num', (v.dead ? 'dead' : v.hp + (v.loan ? '+' + v.loan : '') + '/' + c.maxhp + ' hp') + ' · ' + acText + ' · MV ' + Rules.mvOf(c)),
      el('div', pips(c), tags(c, v).map(([t, k]) => el('span.tag', { cls: k }, t)), restores(c) ? el('div.small.mute', restores(c)) : null));
  }
  function draw() {
    const p = Company.party(), n = box(), btn = UI.$('hudparty');
    drawPips(p); btn.setAttribute('aria-expanded', String(open)); n.hidden = !open; if (!open) return;
    const want = p.map((c, i) => { const v = shown(c); return i + c.id + Likeness.keyOf(figForChar(c)) + [c.name, c.lvl, v.hp, v.loan, c.maxhp, v.dead, c.lost, c.layUsed, Rules.canTrain(c), Rules.acOf(c), Rules.mvOf(c), JSON.stringify([c.mem, c.prep, c.fx, c.poison && 1, v.tags])].join('~'); });
    p.forEach((c, i) => { const old = n.children[i]; if (old && old.dataset.sig === want[i]) return; const m = member(c, i, want[i]), f = old === document.activeElement; if (old) old.replaceWith(m); else n.append(m); if (f) m.focus({ preventScroll: true }); });
    while (n.children.length > p.length) n.lastChild.remove();
  }
  let pipSig = '';
  function drawPips(p) {
    const rows = p.map(c => { const v = shown(c); return [health(v.hp, c.maxhp, v.dead), Math.round(clamp(v.hp / c.maxhp, 0, 1) * 18), c.name, v.dead ? 'dead' : v.hp + '/' + c.maxhp]; }), sig = JSON.stringify(rows); if (sig === pipSig) return; pipSig = sig;
    const h = UI.wipe(UI.$('hudpips')); for (const r of rows) h.append(el('i', { cls: r[0] || null, title: r[2] + ' ' + r[3] }, el('b', { style: 'height:' + r[1] + 'px' })));
    UI.$('hudparty').setAttribute('aria-label', 'Party. ' + rows.map(r => r[2] + ' ' + r[3]).join(', '));
  }
  function toggle(v) { open = v === undefined ? !open : !!v; Store.set('emberfall.party', open ? '1' : '0'); draw(); }
  function init() { open = Store.get('emberfall.party') === '1'; }
  return { draw, toggle, init, classLine, get open() { return open; } };
})();

/* ==================================================================================================
   Sheet: everything about one hero, and everything that can be done with their gear and spells here
   ================================================================================================== */
const Sheet = (() => {
  const conText = c => { const b = Rules.conHp(c); return (b ? signed(b) + ' hp a level' : 'no change to hit points') + ', ' + score(CON_RAISE, c.con) + '% to survive raising'; };
  function abilityNotes(c, S) {
    const s = S.str, dexAc = -score(DEX_AC, S.dex), dexHit = score(DEX_HIT, S.dex), mind = score(WIS_MIND, c.wis), o = {};
    o.str = [s.text, signed(s.hit) + ' to hit, ' + signed(s.dmg) + ' damage in melee, forces doors on ' + s.doors + ' or less'];
    o.dex = [String(S.dex), (dexHit ? signed(dexHit) + ' with missiles' : 'no change to missiles') + ', ' + (dexAc ? signed(dexAc) + ' armor' : 'no change to armor')];
    o.con = [String(c.con), conText(c)];
    o.int = [String(c.int), c.cls === 'M' ? Rules.learnChance(c) + '% to learn a spell from a scroll' : 'reads well enough'];
    o.wis = [String(c.wis), (mind ? signed(mind) + ' on saves against the mind' : 'no change to saves') + (c.cls === 'C' ? (Rules.prayerFail(c) ? ', prayers fail ' + Rules.prayerFail(c) + '% of the time' : ', prayers do not fail') : '')];
    o.cha = [String(c.cha), signed(score(CHA_REACT, c.cha)) + ' when parleying'];
    return o;
  }
  /* class and race features, with this hero's own numbers */
  function features(c, S) {
    const f = [], w = S.melee, name = c.name.split(' ')[0];
    if (c.cls === 'F') f.push(c.spec ? 'Specialist with the ' + (ITEMS[c.spec] || { name: c.spec }).name.toLowerCase() + ': +1 to hit, +2 damage and an extra half attack. ' + (w.spec ? 'In hand now, and counted above.' : 'Not in hand now.') : '');
    if (c.cls === 'P') { f.push('Lay on Hands: ' + 2 * c.lvl + ' hit points to self or a neighbor, in battle, once per completed rest. ' + (c.layUsed ? 'Spent.' : 'Ready.') + ' Battle only.', '+2 on every save, counted below.', 'Evil foes within reach are −1 to hit.'); f.push(c.lvl >= 3 ? 'Turns the undead as a cleric of level ' + S.turn + '.' : 'Will turn the undead from level 3.'); f.push(c.lvl >= 9 ? 'Prays as a cleric of level ' + S.casterLevel + ', from a short list.' : 'Will learn a few prayers at level 9.'); }
    if (c.cls === 'R') { f.push('Sworn against ' + (RANGER_FOES[c.foe] || c.foe).toLowerCase() + ': +4 to hit and +' + c.lvl + ' melee damage.', S.off.ok ? 'Second blade: one more strike each round, 1d6' + (S.str.dmg ? signed(S.str.dmg) : '') + '. The gear worn allows it.' : 'Second blade: not now, ' + S.off.why + '.', 'Helps the company avoid surprise and evade off the road.'); }
    if (c.cls === 'C') f.push('Turns the undead as a cleric of level ' + S.turn + ': skeletons ' + turnText(turnNeed(1, S.turn)) + ', ghouls ' + turnText(turnNeed(3, S.turn)) + ', wights ' + turnText(turnNeed(5, S.turn)) + '.');
    if (c.cls === 'M') f.push('Casts at level ' + c.lvl + ' from a book of ' + countText(c.book.length, 'spell') + '. A blow before the spell is finished ruins it.');
    if (c.cls === 'T') { f.push('Backstab: +4 to hit and ' + Rules.backstabMult(c.lvl) + '× weapon damage from hiding, or with a companion straight across.'); f.push(Object.keys(SKILL_NAMES).map(k => SKILL_NAMES[k] + ' ' + S.skills[k] + '%').join(' · ')); }
    f.push(...RACES[c.race].traits); if (['dwarf', 'gnome', 'halfling'].includes(c.race)) f.push(name + '’s Constitution adds ' + signed(Rules.conSave(c)) + ' to those saves.');
    if (Rules.primeBonus(c)) f.push('Every prime requisite is 16 or better: +10% experience.');
    if (S.worn.regen) f.push('Gear restores ' + S.worn.regen + ' hit points a round in battle.');
    return f.filter(Boolean);
  }
  const turnText = n => (n === null ? 'not at all' : n === 'T' ? 'always' : n === 'D' ? 'destroyed' : 'on ' + n + '+');
  const attackLine = (m, w) => m.item.name + ': THAC0 ' + (w - m.hit) + ' (' + signed(m.hit) + ' to hit), ' + plusDice(m.dice, m.dmg) + ' against S and M, ' + plusDice(m.diceL, m.dmg) + ' against L and up';
  const plusDice = (d, n) => { const p = Dice.parse(d); if (!p) return d; const k = (p.k || 0) + n; return p.n ? p.n + 'd' + p.s + (k ? signed(k) : '') : String(k); };

  /* o.list: heroes the arrows walk through · o.mode: play, battle (read only) or roster */
  function open(id, o = {}) {
    const mode = o.mode || (Combat.active ? 'battle' : UI.at === 'game' ? 'play' : 'roster'), list = () => (o.list ? o.list() : Company.party()), st = { id, msg: null };
    if (UI.top() && UI.top().o.panel === 'sheet') return UI.top();
    const cur = () => list().find(c => c.id === st.id) || Company.hero(st.id) || list()[0];
    const go = n => { const l = list(); if (!l.length) return; show(l[(n + l.length) % l.length]); };
    const show = c => { if (!c || c.id === st.id) return; st.id = c.id; st.msg = null; const n = d.box.querySelector('.dnote'); if (n) n.remove(); d.root.dataset.hero = c.id; d.render(); d.body.scrollTop = 0; };
    const step = k => go(list().findIndex(c => c.id === st.id) + k);
    const keys = { arrowleft: () => step(-1), arrowright: () => step(1) }; for (let i = 1; i <= 6; i++) keys[i] = () => show(list()[i - 1]);
    const d = UI.open({ title: d => cur().name, panel: 'sheet', hero: id, width: '62rem', cancel: null, focus: 'close', state: st, keys, onClose: () => { if (o.onClose) o.onClose(); else if (UI.at === 'game') Game.refresh(); }, body: d => body(cur(), mode, d, st), actions: d => { const c = cur(), p = mode !== 'battle' && G && G.party.includes(c.id) ? G.party.indexOf(c.id) : -1; return [{ label: 'Previous', icon: 'left', act: 'prev', quiet: true, run: () => step(-1) }, { label: 'Next', icon: 'right', act: 'next', quiet: true, run: () => step(1) }, p >= 0 ? { label: 'Move earlier', act: 'earlier', why: p === 0 ? c.name + ' already leads.' : '', run: () => move(c, -1, d) } : null, p >= 0 ? { label: 'Move later', act: 'later', why: p === G.party.length - 1 ? c.name + ' is already last.' : '', run: () => move(c, 1, d) } : null, { label: 'Export', icon: 'out', act: 'export', run: () => Library.saveHeroes([c]) }, { label: 'Close', act: 'close', key: 'close', primary: true, value: null }]; } });
    return d;
  }
  function move(c, k, d) { const p = G.party, i = p.indexOf(c.id), j = i + k; if (j < 0 || j >= p.length) return; [p[i], p[j]] = [p[j], p[i]]; tell(d, { ok: true, text: c.name + ' now marches ' + ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][j] + '.' }); }
  /* the result of anything done on the sheet: shown on the sheet, kept in the log */
  function tell(d, r, cls) {
    d.state.msg = [r.ok ? r.text : r.why, r.ok ? cls || (r.failed || r.learned === false ? 'bad' : 'good') : 'bad'];
    if (r.ok && r.text && UI.at === 'game') UI.log(r.text, d.state.msg[1] === 'good' ? '' : d.state.msg[1]);
    d.render(); d.body.scrollTop = Math.min(d.body.scrollTop, d.body.scrollHeight);
    if (UI.at === 'game') { Drawer.draw(); }
    UI.note(d, d.state.msg[0], d.state.msg[1]);
  }

  function body(c, mode, d, st) {
    const S = Rules.sheet(c), notes = abilityNotes(c, S), live = mode !== 'battle', head = document.createElement('div'), next = c.lvl >= 20 ? null : xpFor(c.cls, c.lvl + 1), cond = Rules.condition(c);
    const left = el('div', UI.face(figForChar(c), 240, 300, { name: c.name, dead: c.dead }), el('p', { style: 'margin-top:.5rem' }, 'Level ' + c.lvl + ' ' + RACES[c.race].name + ' ' + CLASSES[c.cls].name), el('p.mute', ALIGNS[c.align]),
      el('p', { cls: cond === 'well' ? 'good' : 'bad' }, cond === 'lost' ? 'Dead, and beyond ordinary recall' : cap(cond)), el('p.num', 'Experience ' + commas(c.xp) + (next ? ' of ' + commas(next) : '')), Rules.canTrain(c) ? el('p.gold', 'Ready to train') : null,
      drawerTags(c));
    left.firstChild.classList.add('big');
    const melee = S.melee, rng = S.missile;
    const right = el('div',
      el('section', el('h3', 'Abilities'), UI.facts(ABILITIES.map(k => [ABILITY_NAMES[k], el('b.num', notes[k][0]), ' ', el('span.mute', notes[k][1])]))),
      el('section', el('h3', 'In a fight'), UI.facts([
        ['Hit points', el('b.num', c.hp + ' of ' + c.maxhp)], ['Armor class', el('b.num', String(S.ac)), ' ', el('span.mute', (S.acMissile !== S.ac ? S.acMissile + ' against missiles, ' : '') + S.acFlat + ' without footwork')], ['THAC0', el('b.num', String(S.thac0))],
        ['Melee', attackLine(melee, S.thac0) + '. ' + Rules.attackText(melee.half) + ' a round'], rng ? ['Missile', attackLine(rng, S.thac0) + '. ' + Rules.attackText(rng.half) + ' a round, to ' + rng.range[2] * 3 + ' squares'] : null,
        ['Movement', S.mv + ' (' + Math.ceil(S.mv / 2) + ' squares a round)'], ['Saves', SAVE_NAMES.map((n, i) => n + ' ' + clamp(S.saves[i].need, 2, 20) + '+').join(' · ')]])),
      el('section', el('h3', 'Class and people'), el('ul', { style: 'margin:0;padding-left:1.1rem' }, features(c, S).map(t => el('li', t)))),
      worn(c, live, d), pack(c, mode, d), mode === 'play' ? here(c, d) : null, spells(c, S, mode, d));
    return [el('div.sheet', left, right)];
  }
  const drawerTags = c => [c.poison ? el('span.tag.bad', 'poisoned') : null, c.fx.blind ? el('span.tag.bad', 'blinded') : null, c.fx.armor > 0 ? el('span.tag.magic', 'Armor, ' + c.fx.armor + ' left') : null, c.fx.str && G && c.fx.str.until > G.time ? el('span.tag.magic', 'Strength until ' + Clock.hhmm(c.fx.str.until)) : null];
  const itemFacts = ref => { const it = itemOf(ref); const f = Treasure.facts(ref).join(', '); return [f ? f[0].toUpperCase() + f.slice(1) : '', it.desc].filter(Boolean).join('. ').replace(/\.\./g, '.'); };

  function worn(c, live, d) {
    return el('section', el('h3', 'Worn and wielded'), el('div.list', HERO_SLOTS.map(s => { const r = c.eq[s]; if (!r) return null; return el('div.item', el('div', el('span.mute', SLOT_NAMES[s] + ': '), itemName(r)), live ? el('div.acts', UI.actionButton(d, { label: 'Remove', tiny: true, key: 'off:' + s, run: () => { Rules.unequip(c, s); tell(d, { ok: true, text: c.name + ' puts ' + itemName(r) + ' in the pack.' }); } })) : null, el('div.d', itemFacts(r))); }).filter(Boolean)), HERO_SLOTS.every(s => !c.eq[s]) ? el('p.mute', 'Nothing. Fists only.') : null);
  }
  function pack(c, mode, d) {
    const rows = [], seen = new Map(); c.inv.forEach((r, i) => { if (seen.has(r)) { seen.get(r).n++; return; } const x = { r, i, n: 1 }; seen.set(r, x); rows.push(x); });
    return el('section', el('h3', 'Pack'), rows.length ? el('div.list', rows.map(({ r, i, n }) => {
      const it = itemOf(r); if (!it) return el('div.item', el('div', 'An unknown thing'));
      const slots = Rules.slotsFor(r), ok = Rules.canUse(c, r), u = mode === 'play' ? Company.useOf(c, r) : null, acts = [];
      if (mode !== 'battle') {
        if (slots.length) acts.push({ label: it.t === 'w' || it.t === 'r' ? 'Wield' : 'Wear', key: 'eq:' + r, why: ok !== true ? cap(ok) + '.' : c.dead ? c.name + ' is dead.' : '', run: () => { const t = Rules.equip(c, i); tell(d, t === true ? { ok: true, text: c.name + (it.t === 'w' || it.t === 'r' ? ' takes up ' : ' puts on ') + itemName(r) + '.' } : { ok: false, why: t }); } });
        if (u) { acts.push({ label: u.verb, key: 'use:' + r, why: u.why, run: () => use(c, i, d, u) }); if (u.learn != null) acts.push({ label: 'Learn', key: 'learn:' + r, why: u.learn, run: () => tell(d, Company.learn(c, i)) }); }
        if (G && G.party.length > 1 && G.party.includes(c.id)) acts.push({ label: 'Give', key: 'give:' + r, run: () => give(c, i, d) });
        if (mode === 'play' && it.t !== 'q') acts.push({ label: 'Drop', key: 'drop:' + r, quiet: true, run: () => { tell(d, Company.drop(c, i)); Game.groundChanged(); } });
      }
      return el('div.item', el('div', itemName(r) + (n > 1 ? ' ×' + n : ''), it.t === 'q' ? el('span.tag.gold', 'commission') : null, slots.length && ok !== true ? el('span.small.bad', ' ' + ok) : null), el('div.acts', acts.map(a => UI.actionButton(d, { tiny: true, ...a }))), el('div.d', itemFacts(r)));
    })) : el('p.mute', 'Empty.'));
  }
  function here(c, d) {
    const pile = Company.ground(); if (!pile.length) return null;
    return el('section', el('h3', 'On this square'), el('div.list', pile.map((r, i) => el('div.item', el('div', itemName(r)), el('div.acts', UI.actionButton(d, { label: 'Take', tiny: true, key: 'take:' + r, why: Rules.able(c) ? '' : c.name + ' cannot pick anything up.', run: () => { tell(d, Company.take(c, i)); Game.groundChanged(); } })), el('div.d', itemFacts(r))))));
  }
  function spells(c, S, mode, d) {
    const slots = S.slots; if (!slots.length) return null;
    const total = Object.keys(c.mem).length;
    return el('section', el('h3', c.cls === 'M' ? 'Spellbook' : 'Prayers'), el('p.small.mute', 'Chosen copies are what the next completed rest makes ready. Changing them now changes nothing until then.' + (total ? '' : ' Nothing is ready now.')),
      slots.map((n, i) => {
        const lvl = i + 1, used = Rules.chosenAt(c, lvl), known = Rules.knownAt(c, lvl); if (!known.length) return null;
        return el('details', { open: i < 2 || used < n || known.some(id => c.mem[id]) }, el('summary', 'Level ' + lvl + ': ' + used + ' of ' + n + ' chosen, ' + Rules.chosenAt(c, lvl, 'mem') + ' ready'), el('div.list', known.map(id => {
          const sp = SPELLS[id], k = c.prep[id] || 0, r = c.mem[id] || 0, w = spellWhere(id), acts = [];
          if (mode !== 'battle' && !c.dead) acts.push(el('span.stepper', UI.actionButton(d, { icon: 'minus', name: 'One fewer ' + sp.name, tiny: true, key: 'less:' + id, why: k ? '' : 'None is chosen.', run: () => { if (k > 1) c.prep[id] = k - 1; else delete c.prep[id]; d.render(); } }), el('b.num', { 'aria-label': k + ' chosen' }, String(k)), UI.actionButton(d, { icon: 'plus', name: 'One more ' + sp.name, tiny: true, key: 'more:' + id, why: used < n ? '' : 'All ' + n + ' places of this level are chosen.', run: () => { c.prep[id] = k + 1; d.render(); } })));
          else acts.push(el('span.small', 'chosen ' + k));
          if (mode === 'play' && usableOnSheet(id)) acts.push(UI.actionButton(d, { label: 'Cast', tiny: true, key: 'cast:' + id, why: !Rules.able(c) ? c.name + ' is in no state to cast.' : !r ? 'No copy is ready.' : Company.whyNotSpell(id), run: () => castOn(c, id, d) }));
          return el('div.item', el('div', el('span.magic', sp.name), ' ', el('span.small', { cls: r ? 'good' : 'mute' }, r ? r + ' ready' : 'none ready')), el('div.acts', acts), el('div.d', SPELL_WHERE_TEXT[w] + '. ' + sp.desc));
        })));
      }));
  }

  const toOf = t => t.name + ', ' + (t.dead ? (t.lost ? 'beyond ordinary recall' : 'dead') : t.hp + ' of ' + t.maxhp + ' hp') + (t.poison ? ', poisoned' : '') + (t.fx && t.fx.blind ? ', blinded' : '');
  const whom = (title, list) => UI.ask(title, 'On whom?', list.map(t => ({ id: t.id, label: t.name, note: toOf(t).slice(t.name.length + 2) })), { cancel: null, width: '24rem' });
  const stays = (id, h) => (id === 'raisedead' && h.dead ? 'bad' : undefined); // called, and did not come
  async function castOn(c, id, d) { const t = await whom(SPELLS[id].name, Company.targets(id)); if (!t) return; const h = Company.hero(t), r = Company.cast(c, id, h); tell(d, r, stays(id, h)); if (r.ok && !r.failed) Rites.wake(d, id, h); }
  async function use(c, i, d, u) {
    const ref = c.inv[i], it = itemOf(ref); let spell = it.spell;
    if (u.kind === 'book') { if (await UI.confirm(it.name, 'It can be read once. ' + ABILITY_NAMES[it.stat] + ' ' + Rules.scoreText(c, it.stat) + ' becomes ' + Math.min(18, c[it.stat] + 1) + ' for ' + c.name + '.', 'Read it', 'Keep it', { act: 'ok' })) tell(d, Company.useItem(c, i)); return; }
    if (u.kind === 'device') { spell = u.spells.length > 1 ? await UI.ask(it.name, countText(chargesOf(ref), 'charge') + ' left. Which power?', u.spells.map(s => ({ id: s, label: SPELLS[s].name, note: SPELLS[s].desc, why: Company.whyNotSpell(s) })), { cancel: null }) : u.spells[0]; if (!spell) return; }
    const t = await whom(it.name, Company.useTargets(ref, spell)); if (!t) return; const h = Company.hero(t), r = Company.useItem(c, i, h, spell); tell(d, r, stays(r.spell, h)); if (r.ok && r.spell) Rites.wake(d, r.spell, h);
  }
  async function give(c, i, d) {
    const ref = c.inv[i], v = await UI.ask('Give ' + itemName(ref), 'To whom?', Company.party().filter(t => t !== c).map(t => { const ok = Rules.canUse(t, ref); return { id: t.id, label: t.name, note: Drawer.classLine(t) + (Rules.slotsFor(ref).length ? ok === true ? ', can use it' : ', cannot use it: ' + ok : '') }; }), { cancel: null, width: '24rem' });
    if (!v) return; const t = Company.hero(v); c.inv.splice(i, 1); t.inv.push(ref); tell(d, { ok: true, text: c.name + ' gives ' + itemName(ref) + ' to ' + t.name + '.' });
  }
  return { open, features, abilityNotes, itemFacts, attackLine };
})();

/* ==================================================================================================
   Roster: making heroes, and choosing who marches. The assembly screen and the inn share the lists.
   ================================================================================================== */
const Roster = (() => {
  const gearLine = c => listText(['melee', 'missile', 'armor', 'shield'].filter(s => c.eq[s]).map(s => itemName(c.eq[s]))) || 'no gear yet';
  function card(c, acts, i) {
    return el('div.herocard', { 'data-hero-card': c.id }, UI.heroFace(c, 72, 88), el('div', el('h3', (i >= 0 ? i + 1 + ' ' : '') + c.name), el('div.small', Drawer.classLine(c) + ', ' + ALIGNS[c.align].toLowerCase()), el('div.small.num', (c.dead ? 'dead' : c.hp + '/' + c.maxhp + ' hp') + ' · AC ' + Rules.acOf(c) + ' · THAC0 ' + Rules.thac0(c.cls, c.lvl)), el('div.abil.num', ABILITIES.map(k => el('span', k.toUpperCase() + ' ', el('b', Rules.scoreText(c, k))))), el('div.small.mute', gearLine(c))), el('div.acts', acts));
  }
  /* d: the dialog the lists sit in, or null on the assembly screen */
  function lists(again, d) {
    const act = (label, run, o = {}) => UI.actionButton(d, { label, run, tiny: true, ...o }), full = G.party.length >= 6, p = Company.party(), w = Company.waiting();
    const swap = (i, k) => { [G.party[i], G.party[i + k]] = [G.party[i + k], G.party[i]]; again(); };
    return el('div.split',
      el('section', el('h3', 'Your company, ' + p.length + ' of 6'), el('p.small.mute', 'The first three who can stand fight in front, the rest behind.'), el('div.herolist', { style: 'margin-top:.4rem' }, p.map((c, i) => card(c, [act('Earlier', () => swap(i, -1), { key: 'up:' + c.id, why: i ? '' : c.name + ' already leads.' }), act('Later', () => swap(i, 1), { key: 'dn:' + c.id, why: i < p.length - 1 ? '' : c.name + ' is already last.' }), act('Sheet', () => Sheet.open(c.id, { list: () => Company.party(), mode: 'roster', onClose: again }), { key: 'sh:' + c.id }), act('Stay behind', () => { G.party.splice(G.party.indexOf(c.id), 1); again(); }, { key: 'rm:' + c.id, act: 'remove' })], i)), p.length ? null : el('p.mute', 'Nobody yet. Add somebody from the waiting list.'))),
      el('section', el('h3', 'Waiting, ' + w.length), el('p.small.mute', full ? 'The company is full: six at most.' : 'Ready to join.'), el('div.herolist', { style: 'margin-top:.4rem' }, w.map(c => card(c, [act('Add', () => { if (G.party.length < 6 && !G.party.includes(c.id)) G.party.push(c.id); again(); }, { key: 'add:' + c.id, act: 'add', disabled: full, primary: !full }), act('Sheet', () => Sheet.open(c.id, { list: () => Company.waiting(), mode: 'roster', onClose: again }), { key: 'sh:' + c.id }), act('Export', () => Library.saveHeroes([c]), { key: 'ex:' + c.id }), act('Delete', async () => { if (await UI.confirm('Delete ' + c.name + '?', c.name + ' and everything in the pack will be gone from this game. Export first to keep a copy.', 'Delete', 'Keep')) { const i = G.roster.indexOf(c); if (i >= 0) G.roster.splice(i, 1); if (c.purse) G.gold = Math.max(0, G.gold - c.purse); again(); } }, { key: 'del:' + c.id, danger: true })], -1)), w.length ? null : el('p.mute', 'Nobody is waiting. New heroes can be made or brought from a file.'))));
  }
  function show() {
    const page = UI.$('assembly'), m = MODULES[G.module], old = page.querySelector('.pagebody'), y = old ? old.scrollTop : 0, k = page.contains(document.activeElement) ? document.activeElement.dataset.key : null; UI.wipe(page);
    const none = !G.party.length, noAble = !Company.able().length;
    page.append(el('div.pagehead', el('h2', 'Assemble Your Company'), el('span.gold', { id: 'funds' }, gp(G.gold)), UI.button('Back', () => { G = null; Campaign.chooser({ keep: true }); }, { act: 'back' })),
      el('div.pagebody', el('p.mute', { style: 'margin-bottom:.7rem' }, m.name + ', ' + Campaign.levelsText(m).toLowerCase() + '. ' + (Campaign.schooling() || 'Everybody waiting here can march as they stand.')), lists(show, null)),
      el('div.pagefoot', UI.button('Create a hero', () => create(show), { act: 'create', icon: 'plus' }), UI.button('Import', () => Library.pick({ kind: 'heroes' }), { act: 'import', icon: 'in' }), UI.button('Export company', () => Library.saveHeroes(Company.party()), { act: 'export', icon: 'out', why: none ? 'Nobody is in the company.' : '' }), el('span.grow'), UI.button('Begin', () => Campaign.begin(), { act: 'begin', key: 'begin', primary: true, disabled: none || noAble, title: none ? 'Add at least one hero' : noAble ? 'Somebody must be able to stand' : null })));
    if (UI.at !== 'assembly') UI.screen('assembly');
    page.querySelector('.pagebody').scrollTop = y;
    const n = k && page.querySelector('[data-key="' + CSS.escape(k) + '"]'); if (n && !n.disabled) n.focus({ preventScroll: true });
  }
  /* at an inn: nobody leaves until somebody can stand */
  function atInn() {
    const d = UI.open({ title: 'Companions', panel: 'roster', width: '64rem', body: d => [lists(() => d.render(), d)], focus: 'done', onClose: () => Game.refresh(), cancel: d => { if (Company.able().length) d.close(true); else UI.note(d, 'Somebody in the company must be able to stand.'); },
      actions: d => [{ label: 'Create a hero', act: 'create', icon: 'plus', run: () => create(() => d.render()) }, { label: 'Import', act: 'import', icon: 'in', run: () => Library.pick({ kind: 'heroes', then: () => d.render() }) }, { label: 'Export company', act: 'export', icon: 'out', why: G.party.length ? '' : 'Nobody is in the company.', run: () => Library.saveHeroes(Company.party()) }, { label: 'Done', act: 'ok', key: 'done', primary: true, value: true, why: Company.able().length ? '' : 'Somebody in the company must be able to stand.' }] });
    return d.result;
  }

  /* ---------- a new hero ---------- */
  function create(then) {
    const lvl = MODULES[G.module].lvl, h = { race: 'human', cls: 'F', align: 'NG', color: Dice.pick(HERO_COLORS), spec: 'longsword', foe: 'goblin', name: '' };
    const roll = () => { Object.assign(h, Rules.rollScores(h.race, h.cls)); }; roll(); h.name = Rules.suggestName(h.race);
    let suggested = h.name;
    const fix = () => { const al = CLASSES[h.cls].aligns.split(' '); if (!al.includes(h.align)) h.align = al.includes('NG') ? 'NG' : al[0]; if (h.cls === 'F' && Rules.canUse({ ...h, eq: {} }, h.spec) !== true) h.spec = 'longsword'; if (h.name === suggested) { suggested = h.name = Rules.suggestName(h.race, h.name); } };
    const d = UI.open({ title: 'A new hero', width: '54rem', panel: 'create', cancel: null, focus: 'name', body: d => {
      const rec = { ...h, eq: starter(h) }, c = Rules.makeHero({ ...rec, id: 'preview', uid: 'preview' }), S = Rules.sheet(c), notes = Sheet.abilityNotes(c, S);
      const name = el('input', { type: 'text', maxlength: 20, value: h.name, 'data-key': 'name', 'aria-label': 'Name', autocomplete: 'off', spellcheck: 'false', oninput: e => { h.name = e.target.value; d.foot.querySelector('[data-act="ok"]').disabled = !h.name.trim(); } });
      const pick = (k, v) => { const was = h[k]; h[k] = v; if (k === 'race' && !Rules.legalClass(v, h.cls)) h.cls = 'F'; if ((k === 'race' || k === 'cls') && was !== v) roll(); if (k === 'race' || k === 'cls') fix(); d.render(); };
      return [el('div.create', el('div',
        el('div.field', el('span', 'Name, up to 20 letters'), el('div.row', el('div.grow', name), UI.actionButton(d, { label: 'Suggest', key: 'suggest', run: () => { suggested = h.name = Rules.suggestName(h.race, h.name); d.render(); } }))),
        el('div.field', el('span', 'People'), UI.seg(Object.keys(RACES).map(r => [r, RACES[r].name]), h.race, v => pick('race', v), { key: 'race', name: 'People' })),
        el('div.field', el('span', 'Class'), UI.seg(Object.keys(CLASSES).map(k => [k, CLASSES[k].name, Rules.legalClass(h.race, k) ? '' : 'Not open to ' + withArticle(RACES[h.race].name.toLowerCase())]), h.cls, v => pick('cls', v), { key: 'cls', name: 'Class' }), el('p.small.mute', { style: 'margin-top:.3rem' }, CLASSES[h.cls].blurb)),
        el('div.field', el('span', 'Alignment'), UI.seg(Object.keys(ALIGNS).map(a => [a, ALIGNS[a], Rules.legalAlign(h.cls, a) ? '' : 'Not for ' + withArticle(CLASSES[h.cls].name.toLowerCase())]), h.align, v => pick('align', v), { key: 'al', name: 'Alignment' })),
        h.cls === 'F' ? el('div.field', el('span', 'Specialist weapon'), UI.seg(SPEC_WEAPONS.map(w => [w, ITEMS[w].name, Rules.canUse(c, w) === true ? '' : cap(Rules.canUse(c, w))]), h.spec, v => pick('spec', v), { key: 'spec', name: 'Specialist weapon' })) : null,
        h.cls === 'R' ? el('div.field', el('span', 'Sworn enemy'), UI.seg(Object.keys(RANGER_FOES).map(f => [f, RANGER_FOES[f]]), h.foe, v => pick('foe', v), { key: 'foe', name: 'Sworn enemy' })) : null,
        el('div.field', el('span', 'Color'), el('div.swatches', HERO_COLORS.map((x, i) => el('button', { style: 'background:' + x, 'aria-label': 'Color ' + (i + 1), 'aria-pressed': String(h.color === x), 'data-key': 'col:' + i, onclick: () => pick('color', x) }))))),
      el('div', UI.face(figForChar(c), 240, 300, { name: h.name || 'New hero' }), UI.facts(ABILITIES.map(k => [k.toUpperCase(), el('b.num', { title: notes[k][1] }, Rules.scoreText(c, k)), ' ', el('span.small.mute', notes[k][1])])), el('p.num', { style: 'margin:.4rem 0' }, c.maxhp + ' hp at level 1 · AC ' + S.acFlat + (S.ac !== S.acFlat ? ', ' + S.ac + ' on their feet' : '')), UI.actionButton(d, { label: 'Roll again', key: 'reroll', icon: 'auto', run: () => { roll(); d.render(); } }), lvl > 1 ? el('p.small.mute', { style: 'margin-top:.4rem' }, 'Will be trained to level ' + lvl + ' and equipped to match.') : el('p.small.mute', { style: 'margin-top:.4rem' }, 'Brings ' + CLASSES[h.cls].gold + ' × 10 gp to the common purse and buys gear in town.')))];
    }, actions: d => [{ label: 'Cancel', act: 'cancel', value: null }, { label: 'Create', act: 'ok', primary: true, disabled: !h.name.trim(), run: () => { const name = h.name.trim().replace(/\s+/g, ' ').slice(0, 20); if (!name) { UI.note(d, 'A hero needs a name.'); return; }
      const rec = { ...h, name }; if (h.cls !== 'F') delete rec.spec; if (h.cls !== 'R') delete rec.foe; const c = Campaign.recruit(rec, lvl); G.roster.push(c); G.gold += c.purse; d.close(c); if (UI.at === 'game') UI.log(name + ' joins the waiting list with ' + gp(c.purse) + '.', 'good'); then(); } }] });
    return d;
  }
  const starter = () => ({});
  return { lists, show, atInn, create };
})();

/* ==================================================================================================
   Town: what is behind each service door
   ================================================================================================== */
const Town = (() => {
  const visit = kind => (own(DOORS, kind) ? DOORS[kind](kind) : UI.say(Campaign.serviceName(kind), 'Shut. There is a note on the door in a hand nobody can read.'));
  const blurb = k => (SERVICES[k] ? SERVICES[k].blurb : '');

  /* ----- buying and selling ----- */
  function shop(kind, o = {}) {
    const stock = o.stock || Campaign.stock(kind), title = o.title || Campaign.serviceName(kind), st = { buyer: (Company.able()[0] || Company.leader()).id, tab: 'buy' };
    const buyer = () => Company.hero(st.buyer);
    const buy = (ref, d) => {
      const c = buyer(), it = itemOf(ref), price = it.price; if (G.gold < price) { UI.note(d, 'The company has ' + gp(G.gold) + '. That is ' + gp(price) + '.'); return; }
      G.gold -= price; c.inv.push(ref); let worn = '';
      const slot = Rules.slotsFor(ref).find(s => !c.eq[s]); if (slot && !c.dead && Rules.canUse(c, ref) === true && Rules.equip(c, c.inv.length - 1, slot) === true) worn = it.t === 'w' || it.t === 'r' ? ' and takes it in hand' : ' and puts it on';
      const t = c.name + ' buys ' + itemName(ref) + ' for ' + gp(price) + worn + '.'; UI.log(t); d.render(); UI.note(d, t, 'good');
    };
    const sell = (i, d) => { const c = buyer(), ref = c.inv[i], price = sellPrice(ref); c.inv.splice(i, 1); G.gold += price; const t = c.name + ' sells ' + itemName(ref) + ' for ' + gp(price) + '.'; UI.log(t); d.render(); UI.note(d, t, 'good'); };
    const row = (name, sub, facts, act) => el('div.item', el('div', name, ' ', sub), el('div.acts', act), el('div.d', facts));
    const d = UI.open({ title, width: '46rem', panel: 'shop', cancel: null, focus: 'leave', onClose: () => Game.refresh(), tools: null, body: d => {
      const c = buyer(), who = UI.seg(Company.party().map(h => [h.id, h.name.split(' ')[0]]), st.buyer, v => { st.buyer = v; d.render(); }, { key: 'who', name: 'For whom' }), usable = r => { const ok = Rules.canUse(c, r), s = Rules.slotsFor(r).length || itemOf(r).t === 'scroll'; return s ? el('span.small', { cls: ok === true ? 'good' : 'bad' }, ok === true ? c.name.split(' ')[0] + ' can use it' : ok) : null; };
      const seen = new Set(), pack = c.inv.map((r, i) => [r, i]).filter(([r]) => !isQuestItem(r) && itemOf(r) && !seen.has(r) && seen.add(r));
      return [el('p.mute', blurb(kind)), el('div.row', { style: 'margin:.5rem 0' }, who, el('span.grow'), el('b.gold', { 'data-funds': G.gold }, gp(G.gold))), UI.seg([['buy', 'Buy'], ['sell', 'Sell from ' + c.name.split(' ')[0] + '’s pack']], st.tab, v => { st.tab = v; d.render(); }, { key: 'tab', name: 'Buy or sell' }),
        el('div.list', { style: 'margin-top:.6rem' }, st.tab === 'buy' ? stock.map(r => row(itemName(r), usable(r), Sheet.itemFacts(r), UI.actionButton(d, { label: 'Buy, ' + gp(itemOf(r).price), tiny: true, key: 'buy:' + r, why: G.gold < itemOf(r).price ? 'The company has only ' + gp(G.gold) + '.' : '', run: () => buy(r, d) })))
          : pack.length ? pack.map(([r, i]) => { const n = c.inv.filter(x => x === r).length; return row(itemName(r) + (n > 1 ? ' ×' + n : ''), null, Sheet.itemFacts(r), UI.actionButton(d, { label: 'Sell, ' + gp(sellPrice(r)), tiny: true, key: 'sell:' + r, why: sellPrice(r) ? '' : 'Nobody will pay for that.', run: () => sell(i, d) })); }) : el('p.mute', 'Nothing in the pack to sell. Take worn gear off first, on the sheet.'))];
    }, actions: [{ label: 'Leave', act: 'ok', key: 'leave', value: null }] });
    return d.result;
  }

  /* ----- the temple ----- */
  function temple() {
    const price = { cure: 20, serious: 60, poison: 80, raise: 400 };
    const pay = (cost, d, f, then) => { if (G.gold < cost) { UI.note(d, 'That is ' + gp(cost) + ', and the company has ' + gp(G.gold) + '.'); return; } G.gold -= cost; const t = f(), sad = then && then() ? 'bad' : ''; UI.log(t, sad); d.render(); UI.note(d, t, sad || 'good'); };
    const d = UI.open({ title: Campaign.serviceName('temple'), width: '38rem', panel: 'temple', cancel: null, focus: 'leave', onClose: () => Game.refresh(), body: d => {
      const rows = [], poor = n => (G.gold < n ? 'The company has only ' + gp(G.gold) + '.' : '');
      for (const c of Company.party()) {
        const acts = [], add = (label, cost, run, then) => acts.push(UI.actionButton(d, { label: label + ', ' + gp(cost), tiny: true, key: label + c.id, why: poor(cost), run: () => pay(cost, d, run, then) }));
        if (c.dead) { if (!c.lost) add('Raise Dead', price.raise, () => Company.effect('raisedead', c, 9), () => { Rites.wake(d, 'raisedead', c); return c.dead; }); else acts.push(el('span.small.mute', 'Beyond ordinary recall. Only a resurrection would reach them.')); }
        else { if (c.hp < c.maxhp) { add('Cure Light Wounds', price.cure, () => Company.effect('curelight', c, 5)); add('Cure Serious Wounds', price.serious, () => Company.effect('cureserious', c, 9)); } if (c.poison) add('Neutralize Poison', price.poison, () => Company.effect('neutralize', c, 9)); }
        rows.push(el('div.item', el('div', c.name, ' ', el('span.small', { cls: c.dead || c.hp < c.maxhp ? 'bad' : 'good' }, c.dead ? 'dead, Constitution ' + c.con + ' (' + score(CON_RAISE, c.con) + '% to return)' : c.hp + ' of ' + c.maxhp + ' hp' + (c.poison ? ', poisoned' : ''))), el('div.acts', acts.length ? acts : el('span.small.mute', 'needs nothing'))));
      }
      return [el('p.mute', blurb('temple')), el('p.gold', { style: 'margin:.5rem 0' }, gp(G.gold)), el('div.list', rows)];
    }, actions: [{ label: 'Leave', act: 'ok', key: 'leave', value: null }] });
    return d.result;
  }

  /* ----- the tavern: a round for the room, and something overheard ----- */
  function tavern() {
    const m = Campaign.mod(), all = m.rumors || [], key = G.module; let line = null;
    const d = UI.open({ title: Campaign.serviceName('tavern'), width: '32rem', panel: 'tavern', cancel: null, onClose: () => Game.refresh(), focus: 'round', body: d => [el('p.mute', blurb('tavern')), line ? el('blockquote', { style: 'margin:.7rem 0 0;font-style:italic' }, '“' + line + '”') : el('p', 'A round for the room is 2 gp. People talk to whoever is paying.'), el('p.gold', { style: 'margin-top:.6rem' }, gp(G.gold))],
      actions: d => [{ label: 'Leave', act: 'leave', value: null }, { label: line ? 'Another round, 2 gp' : 'Buy a round, 2 gp', act: 'ok', key: 'round', primary: true, icon: 'coin', why: G.gold < 2 ? 'The company has only ' + gp(G.gold) + '.' : !all.length ? 'Nobody here has anything to say.' : '', run: () => { G.gold -= 2; line = hear(key, all); d.render(); } }] });
    return d.result;
  }
  /* rumors come round in order, so every one is heard before any is heard twice */
  function hear(key, all) { const n = (G.rumors || (G.rumors = {}))[key] || 0, t = all[n % all.length]; G.rumors[key] = n + 1; UI.log('Overheard: ' + t); Journal.note('Overheard: “' + t + '”', 'rumor'); return t; }

  /* ----- paid training ----- */
  function training() {
    const m = Campaign.mod(), who = (m.names && m.names.trainer) || 'The trainer';
    const train = async (c, d) => {
      const cost = Rules.trainCost(c); if (G.gold < cost || !Rules.canTrain(c)) return; let spell = null;
      G.gold -= cost; const was = c.maxhp, gain = Rules.levelUp(c);
      if (c.cls === 'M') { const list = Rules.unknownFor(c).sort((a, b) => SPELLS[b].lvl - SPELLS[a].lvl); if (list.length) { spell = await UI.ask(c.name + ' reaches level ' + c.lvl, 'One new spell goes into the book. Which?', list.map(id => ({ id, label: SPELLS[id].name, note: 'Level ' + SPELLS[id].lvl + '. ' + SPELLS[id].desc })), { required: true, width: '36rem', focus: list[0] }); c.book.push(spell); } }
      Rules.autofill(c); const t = c.name + ' reaches level ' + c.lvl + ': ' + signed(gain) + ' hit points' + (spell ? ', and learns ' + SPELLS[spell].name : '') + '.'; UI.log(t, 'good'); Game.autosave(); d.render(); UI.note(d, t, 'good');
    };
    const d = UI.open({ title: Campaign.serviceName('training'), width: '38rem', panel: 'training', cancel: null, focus: 'leave', onClose: () => Game.refresh(), body: d => [el('p.mute', blurb('training')), el('p', { style: 'margin-top:.4rem' }, who + ' charges 100 gp for each level already held.'), el('p.gold', { style: 'margin:.5rem 0' }, gp(G.gold)), el('div.list', Company.party().map(c => { const up = Rules.canTrain(c), cost = Rules.trainCost(c), next = c.lvl < 20 ? xpFor(c.cls, c.lvl + 1) : 0;
      return el('div.item', el('div', c.name, el('span.small.mute', ' ' + Drawer.classLine(c))), el('div.acts', up ? UI.actionButton(d, { label: 'Train, ' + gp(cost), tiny: true, primary: G.gold >= cost, key: 'train:' + c.id, why: G.gold < cost ? 'The company has only ' + gp(G.gold) + '.' : '', run: () => train(c, d) }) : el('span.small.mute', c.dead ? 'dead' : next ? commas(Math.max(0, next - c.xp)) + ' experience to go' : 'as far as training goes'))); }))], actions: [{ label: 'Leave', act: 'ok', key: 'leave', value: null }] });
    return d.result;
  }

  const DOORS = { inn: () => Camp.inn(), tavern, armory: shop, store: shop, apothecary: shop, temple, hall: () => Campaign.hall(), training };
  return { visit, shop, hear };
})();

/* ==================================================================================================
   Desk: the menu, save slots, export and Help
   ================================================================================================== */
const Desk = (() => {
  function menu() {
    const safe = Game.inTown(), go = f => d => { d.close(); f(); };
    const d = UI.open({ title: 'Menu', panel: 'menu', width: '34rem', cancel: null, focus: 'resume', body: d => [el('p.mute', { style: 'margin-bottom:.7rem' }, Game.whereText() + '. ' + Clock.text(G.time) + '.'), el('div.menugrid', [
      { label: 'Resume', act: 'resume', icon: 'forward', primary: true, value: null }, { label: 'Map', act: 'map', icon: 'map', run: go(() => Survey.open()) }, { label: 'Journal', act: 'journal', icon: 'journal', run: go(() => Journal.open()) }, { label: 'Bestiary', act: 'bestiary', icon: 'bestiary', run: go(() => Bestiary.open()) },
      { label: 'Touch controls: ' + NavPad.label(), act: 'pads', icon: 'pad', run: () => { NavPad.cycle(); d.render(); } }, { label: 'Save', act: 'save', icon: 'save', run: go(() => save()) }, { label: 'Load', act: 'load', icon: 'load', run: go(() => load()) },
      safe ? { label: 'Campaign', act: 'campaign', icon: 'travel', run: go(() => Campaign.road()) } : null, { label: 'Export', act: 'export', icon: 'out', run: go(() => exports()) }, { label: 'How to play', act: 'help', icon: 'help', run: go(() => help()) }, { label: 'Quit to title', act: 'quit', icon: 'quit', run: () => quit() },
    ].filter(Boolean).map(a => UI.actionButton(d, a))), safe ? null : el('p.small.mute', { style: 'margin-top:.7rem' }, 'The road to other adventures starts in a safe town.')] });
    return d;
  }
  async function quit() { if (await UI.confirm('Quit to the title?', 'Anything since the last save will be lost. ' + Game.lastSaveText(), 'Quit', 'Stay')) Game.title(); }

  const slotName = s => (s === 'auto' ? 'Autosave' : 'Slot ' + s);
  function slotRow(s, d, acts) { return el('div.item', { 'data-slot': s.slot }, el('div', el('b', slotName(s.slot)), s.meta ? [' ', el('span', s.meta.leader + ', level ' + s.meta.lvl)] : el('span.mute', s.error ? ' ' + s.error : ' empty')), el('div.acts', acts), s.meta ? el('div.d', [s.meta.mod, s.meta.where, s.meta.when, 'saved ' + s.meta.saved].filter(Boolean).join(' · ')) : null, s.problem ? el('div.d.bad', s.problem) : null); }
  function save() {
    const d = UI.open({ title: 'Save', panel: 'save', width: '40rem', cancel: null, focus: 'slot:1', body: d => [el('div.list', Game.slots().filter(s => s.slot !== 'auto').map(s => slotRow(s, d, [UI.actionButton(d, { label: s.meta || s.error ? 'Overwrite' : 'Save here', tiny: true, act: 'slot-' + s.slot, key: 'slot:' + s.slot, run: async () => {
      if ((s.meta || s.error) && !await UI.confirm('Overwrite slot ' + s.slot + '?', (s.meta ? s.meta.leader + ', ' + s.meta.where + ', ' + s.meta.when : 'What is there cannot be read. It') + ' will be gone.', 'Overwrite', 'Keep it')) return;
      const why = Game.save(s.slot); d.render(); UI.note(d, why || 'Saved in slot ' + s.slot + '.', why ? 'bad' : 'good'); } }), s.meta ? UI.actionButton(d, { label: 'Export', tiny: true, act: 'export-' + s.slot, run: () => Library.saveGame(s.slot) }) : null]))), el('p.small.mute', { style: 'margin-top:.6rem' }, 'Saves live in this browser, on this device. Export one to keep a copy or move it.')], actions: [{ label: 'Close', act: 'ok', key: 'close', value: null }] });
    return d.result;
  }
  function load() {
    const d = UI.open({ title: 'Load', panel: 'load', width: '40rem', cancel: null, body: d => [el('div.list', Game.slots().map(s => slotRow(s, d, [s.meta && !s.error ? UI.actionButton(d, { label: 'Load', tiny: true, primary: !s.problem, act: 'slot-' + s.slot, key: 'slot:' + s.slot, run: async () => {
      if (s.problem) { await stuck(s); return; }
      if (UI.at === 'game' && G && Company.able().length && !await UI.confirm('Load ' + slotName(s.slot).toLowerCase() + '?', 'Anything since the last save will be lost.', 'Load', 'Stay')) return;
      const why = Game.load(s.slot); if (why) UI.note(d, why); } }) : null, s.meta ? UI.actionButton(d, { label: 'Export', tiny: true, act: 'export-' + s.slot, run: () => Library.saveGame(s.slot) }) : null])))], actions: [{ label: 'Import a save', act: 'import', icon: 'in', run: () => Library.pick({ kind: 'save' }) }, { label: 'Close', act: 'ok', key: 'close', value: null }] });
    return d.result;
  }
  /* a journey whose campaign has gone or changed: say which, keep the save, offer its heroes another road */
  async function stuck(s) {
    const v = await UI.ask('This journey cannot go on', [el('p', s.problem), el('p', 'The save is kept as it is. Its heroes can still take another road.')], [{ id: 'heroes', label: 'Bring its heroes into another adventure', primary: true }, { id: 'back', label: 'Leave it' }], { cancel: 'back', focus: 'back' });
    if (v === 'heroes') { UI.closeAll(); Library.guestsFrom(s.game); }
  }
  function exports() {
    const c = Campaign.owner(G.module), go = f => d => { d.close(); f(); };
    const d = UI.open({ title: 'Export', panel: 'export', width: '32rem', cancel: null, body: d => [el('p.mute', { style: 'margin-bottom:.7rem' }, 'Files you can keep, move to another device, or give away. Nothing in the game changes.'), el('div.options', [{ label: 'The company', note: listText(Company.party().map(h => h.name)) + ', with what they wear and carry.', act: 'ok', run: go(() => Library.saveHeroes(Company.party())) }, { label: 'This campaign', note: c ? c.title : '', act: 'campaign', why: c ? '' : 'It is not in the library.', run: go(() => Library.saveCampaign(c.id)) }, { label: 'This journey', note: 'A save file: the company, the world as you have left it, and any campaign it needs.', act: 'journey', run: go(() => Library.saveGame()) }].map(a => UI.actionButton(d, a)))], actions: [{ label: 'Close', act: 'close', value: null }] });
    return d.result;
  }

  /* ----- Help is written from the same command list the keys use ----- */
  const LOOK = { local: 'First person', wild: 'Wilderness', battle: 'Battle', aim: 'Aiming', resolve: 'While others act' };
  function keyTable(where) {
    const rows = [], seen = new Set();
    for (const c of UI.commands) if (c.in.includes(where) && c.keys && !seen.has(c.id)) { seen.add(c.id); rows.push(el('tr', el('th', { scope: 'row' }, c.keys.map((k, i) => [i ? ' ' : null, el('kbd', UI.keyName(k))])), el('td', (typeof c.label === 'string' ? c.label : c.name || c.id) + (c.help ? '. ' + c.help : '')))); }
    return el('table.facts', el('tbody', rows));
  }
  function help() {
    const S = (t, ...b) => el('details', el('summary', t), b.map(x => (typeof x === 'string' ? el('p', { style: 'margin:.35rem 0' }, x) : x)));
    const d = UI.open({ title: 'How to play', panel: 'help', width: '46rem', cancel: null, focus: 'close', actions: [{ label: 'Close', act: 'ok', key: 'close', primary: true, value: null }], body: d => [
      el('p', 'You lead up to six adventurers. Take work at the hall, buy what you need, find the trouble, and come back to be paid, rested and trained.'),
      el('details', { open: true }, el('summary', 'Walking about'), el('p', 'A step takes a minute; turning takes none. Walk into a door with a sign beside it to go in, and into a gate to leave town. Hold a direction to keep going. Letting go stops you.'), keyTable('local')),
      S('In the wilderness', 'North is up. A step is a mile: half an hour on grass for a company at movement 10, half that on a road, twice it in woods and hills, three times in fen. After ten hours the company is weary and slower. Click or tap to take one step that way.', keyTable('wild')),
      S('Battle', 'Each round everybody rolls to see who goes first; low goes first. On your turn, move, then attack or do one other thing. Blue squares can be reached. Click a foe to strike or shoot. Attacking ends your movement. Leaving the reach of a foe who can still fight gives it a free blow.', 'An attack is a twenty-sided die: roll the number the log shows, or better. Lower armor class is harder to hit. The log says whether you missed, the target saved, or the weapon could not hurt it.', 'At 0 hit points a hero falls, and bleeds one more each round until bandaged by somebody beside them. At −10 they are dead. After a victory everybody still breathing is bandaged for you.', keyTable('battle'), el('h4', { style: 'margin-top:.6rem' }, 'Aiming'), keyTable('aim'), el('p', 'With a mouse, point to see who would be caught, and click to confirm; a right click cancels. With a finger, the first tap shows it and a second on the same square confirms. Drag to pan. The buttons in the corner zoom, fit the board and change the speed: normal, fast or instant. Speed changes only what you see, never what happens.')),
      S('Surprise and stealth', 'Most groups stand where they are until they notice you. If you see one that has not seen you, you may attack with a free round, back away, hold still, or send a thief to creep up. Every step closer is another chance to be heard. Some lie hidden. Thieves listen at doors as you reach them.'),
      S('Spells', 'A caster chooses copies on the sheet. A completed rest makes the chosen copies ready. Casting spends a ready copy. Changing a choice does nothing until the next rest. A caster who is hit before acting in a round cannot cast that round. Knock is for locked doors.', 'Mages learn spells from scrolls, once per scroll, and one more each time they train.'),
      S('Rest and wounds', 'R makes camp, or goes to the inn in town. An inn restores 3 hit points a night for 1 gp each; a camp restores 1 in eight hours, and something may find you. Rest once is a single night. Rest until healed spends ready cures first, then sleeps, and goes on until everybody is whole, the money runs out or you are disturbed. A completed rest also readies spells and Lay on Hands.'),
      S('Training', 'Experience makes a hero ready to train; the drawer says so. The training yard charges 100 gp for each level already held. Nobody can gain two levels without training.'),
      S('Campaigns and files', 'In a safe town, Menu then Campaign leads to other adventures. Everything you leave behind stays as it was. The Library on the title screen imports campaigns, heroes and saves, and Export makes files of them, to move between devices or give away. Drop a file anywhere on the page to look inside it first.'),
      S('If something goes wrong', 'The game saves itself when you arrive, clear a room, find something, rest or are paid. Continue takes you to the newest save. Three slots are yours. If the browser will not store saves, export the journey to a file instead. Losing a battle never touches a save.'),
      S('Keyboard and focus', 'Tab moves between buttons, Enter or Space presses the one in focus. In a dialog Esc cancels where cancelling is possible; where it is not, choose. On a hero’s sheet, 1 to 6 or ← and → go to another hero. M, J and B close what they opened. Touch pads can be shown on either side, or both, from the Menu.')] });
    return d.result;
  }
  return { menu, save, load, exports, help, stuck, quit, slotName };
})();
