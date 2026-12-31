'use strict';
/* Emberfall — direction pads for thumbs. One finger owns a pad at a time; the hold lives in UI.Hold, so
   lifting, sliding off, losing the pointer or anything opening stops it wherever the buttons went. */

const NavPad = (() => {
  const ORDER = ['off', 'right', 'left', 'both'], WORD = { off: 'off', right: 'right', left: 'left', both: 'both sides' }, KEY = 'emberfall.navpad';
  const LOCAL = ['left', 'forward', 'right', 'sideleft', 'back', 'sideright'], WILD = ['nw', 'n', 'ne', 'w', 'visit', 'e', 'sw', 's', 'se'];
  let mode = 'off', box = null, owner = null, shown = '';
  function init() {
    const v = Store.get(KEY); mode = ORDER.includes(v) ? v : UI.isTouch() ? 'right' : 'off'; box = UI.$('pads');
    box.addEventListener('pointerdown', down); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) box.addEventListener(t, e => { if (owner && e.pointerId === owner.id) release(); });
    box.addEventListener('pointermove', e => { if (!owner || e.pointerId !== owner.id) return; const r = owner.r; if (e.clientX < r.left - 6 || e.clientX > r.right + 6 || e.clientY < r.top - 6 || e.clientY > r.bottom + 6) release(); });
    /* the tap already acted: the click a browser sends after it must not act again. A click from the keyboard has no detail. */
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); if (e.detail === 0) UI.invoke(b.dataset.pad, { tap: true }); });
    box.addEventListener('contextmenu', e => e.preventDefault()); UI.onTurnover.push(release); draw();
  }
  function down(e) {
    const b = e.target.closest('button'); if (!b || owner || (e.pointerType === 'mouse' && e.button !== 0)) return; e.preventDefault(); const c = UI.command(b.dataset.pad); if (!c) return;
    owner = { id: e.pointerId, b, r: b.getBoundingClientRect() }; b.classList.add('held'); try { box.setPointerCapture(e.pointerId); } catch (err) { /* the pointer has already gone */ }
    if (c.hold) UI.Hold.start('pad', c); else UI.press(c, { tap: true });
  }
  function release() { if (!owner) return; const o = owner; owner = null; o.b.classList.remove('held'); UI.Hold.stop('pad'); try { if (box.hasPointerCapture(o.id)) box.releasePointerCapture(o.id); } catch (err) { /* already released */ } }
  /* Off, right, left, both, and round again. Kept on this device, apart from any save. */
  function cycle() { mode = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length]; Store.set(KEY, mode); shown = ''; draw(); UI.refreshBar(); }
  function draw() {
    if (!box) return; const wild = !!(X && X.wild), sig = mode + (wild ? 'w' : 'l'); if (sig === shown) return; shown = sig; release(); UI.wipe(box); if (mode === 'off') return;
    for (const side of mode === 'both' ? ['left', 'right'] : [mode]) box.append(el('div.pad', { cls: side, role: 'group', 'aria-label': 'Directions, ' + side }, (wild ? WILD : LOCAL).map(id => { const c = UI.commands.find(q => q.id === id && q.in.includes(wild ? 'wild' : 'local')); return el('button', { 'data-pad': id, 'aria-label': c ? UI.textOf(c.label) : id }, icon(c ? UI.textOf(c.icon) : id)); })));
  }
  return { init, cycle, draw, label: () => WORD[mode], get mode() { return mode; } };
})();
