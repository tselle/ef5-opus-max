'use strict';
/* Emberfall — the survey map: the corner map and the large one, drawn from what has been explored and
   nothing else. Pointing at a square names it. A secret door is a wall here until it is found. */

const Survey = (() => {
  const BIG_W = 1840, BIG_H = 1100, SERVICE = { inn: '#e3a94a', tavern: '#cf7c3a', armory: '#9fb0c4', store: '#b99a6b', apothecary: '#7fb069', temple: '#f0e3b4', hall: '#7d9fd8', training: '#cc6a5a' };
  let cv = null, g = null, dirty = true, last = '', view = null, sheet = null;
  function attach(c) {
    cv = c; g = c.getContext('2d'); const b = UI.$('minibox');
    b.addEventListener('mousedown', e => e.preventDefault()); b.addEventListener('click', () => { if (!UI.deep && Game.free()) open(); });
    b.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; UI.setText(UI.$('minitip'), under(e, cv, view)); }); b.addEventListener('pointerleave', () => UI.setText(UI.$('minitip'), ''));
  }
  const touch = () => { dirty = true; }, enter = () => { dirty = true; last = ''; view = null; };
  const seen = (x, y) => { const s = own(G.seen, X.id); return !!s && x >= 0 && y >= 0 && x < X.w && y < X.h && s[y * X.w + x] === '1'; };
  const wallish = c => c === undefined || c === '#' || c === 'S';

  /* what a square is called, from what the company knows */
  function name(x, y) {
    if (!seen(x, y)) return 'Unexplored'; const c = X.at(x, y), d = X.def, at = x + ',' + y, b = Watch.marks().find(q => q.x === x && q.y === y), pile = Company.ground(G, X.id, at), chest = X.things.find(t => t.kind === 'chest' && t.cx === x && t.cy === y);
    if (x === G.x && y === G.y) return 'You are here, facing ' + DIR_NAMES[G.dir]; if (b) return cap(Watch.names(b)); if (chest) return 'Something unopened'; if (pile.length) return 'Left here: ' + Company.names(pile); if (G.flags['trap:' + X.id + ':' + at] === 'found') return cap(TRAPS[d.traps[at]].name) + ', marked';
    if (c >= '1' && c <= '9') return Campaign.serviceName(d.locs[c]); if (c === 'G') return 'The gate, to ' + (d.exit && MAPS[d.exit[0]] ? MAPS[d.exit[0]].name : 'somewhere'); if (c === '<' || c === '>') { const s = d.stairs && d.stairs[c]; return 'Stairs ' + (c === '<' ? 'up' : 'down') + (s && MAPS[s[0]] ? ' to ' + MAPS[s[0]].name : ''); }
    if (c === 'D') return 'A door'; if (c === 'L') return 'A locked door'; if (c === 'T') return 'A tree'; if (c === 'F') return 'A fountain'; if (c === 'H' || c === 'B') { const r = roomOf(x, y); return r || (c === 'H' ? 'A timber house' : 'A brick house'); } if (wallish(c)) return 'Wall';
    return roomOf(x, y) || (d.outdoor ? (c === ',' ? 'Grass' : 'Street') : 'Floor');
  }
  const roomOf = (x, y) => { const r = (X.def.rooms || []).find(q => q && x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h); return r && r.name; };

  /* ---------- the plan of a town or a floor ---------- */
  function plan(g, W, H, o) {
    const big = !!o.big, w = X.w, h = X.h, fitC = Math.min(W / w, H / h), cell = big ? Math.floor(Math.min((W - 40) / w, (H - 40) / h)) : fitC < 11 ? 13 : Math.floor(fitC);
    let ox = Math.round((W - cell * w) / 2), oy = Math.round((H - cell * h) / 2); if (cell * w > W) ox = Math.round(clamp(W / 2 - (G.x + .5) * cell, W - cell * w, 0)); if (cell * h > H) oy = Math.round(clamp(H / 2 - (G.y + .5) * cell, H - cell * h, 0));
    const u = cell / 20, out = !!X.def.outdoor, S = (x, y) => [ox + x * cell, oy + y * cell], snow = X.def.floor === 'snow';
    g.fillStyle = '#12141b'; g.fillRect(0, 0, W, H);
    const floor = out ? (snow ? '#8d98a5' : '#5b5243') : '#4a4a55', grass = snow ? '#a7b2bc' : '#3f4f31', solid = '#23252f';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!seen(x, y)) continue; const c = X.at(x, y), [X0, Y0] = S(x, y);
      if (wallish(c) || c === 'L' || c === 'D' && 0) { g.fillStyle = c === 'L' ? floor : solid; g.fillRect(X0, Y0, cell, cell); }
      else if (c === 'H' || c === 'B') { g.fillStyle = c === 'H' ? '#6a4a34' : '#6d4038'; g.fillRect(X0, Y0, cell, cell); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = Math.max(1, u); g.beginPath(); for (let k = 1; k < 3; k++) { g.moveTo(X0, Y0 + cell * k / 3); g.lineTo(X0 + cell, Y0 + cell * k / 3); } g.stroke(); }
      else { g.fillStyle = c === ',' || c === 'T' ? grass : floor; g.fillRect(X0, Y0, cell, cell); if (!out) { g.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.022)' : 'rgba(0,0,0,.05)'; g.fillRect(X0, Y0, cell, cell); } }
    }
    /* one clean edge wherever open ground meets something solid */
    g.strokeStyle = out ? '#c0ae86' : '#b8ab8a'; g.lineWidth = Math.max(1.4, 1.7 * u); g.lineCap = 'square'; g.beginPath(); const open = c => c !== undefined && !wallish(c) && !'HB'.includes(c) && !(c >= '1' && c <= '9') && c !== 'G';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!seen(x, y) || !open(X.at(x, y))) continue; const [a, b] = S(x, y); if (!open(X.at(x, y - 1))) { g.moveTo(a, b); g.lineTo(a + cell, b); } if (!open(X.at(x + 1, y))) { g.moveTo(a + cell, b); g.lineTo(a + cell, b + cell); } if (!open(X.at(x, y + 1))) { g.moveTo(a, b + cell); g.lineTo(a + cell, b + cell); } if (!open(X.at(x - 1, y))) { g.moveTo(a, b); g.lineTo(a, b + cell); } } g.stroke();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (seen(x, y)) { const c = X.at(x, y), [a, b] = S(x, y); mark(g, c, a, b, cell, x, y); }
    for (const at in X.def.traps || {}) { if (G.flags['trap:' + X.id + ':' + at] !== 'found') continue; const [x, y] = at.split(',').map(Number), [a, b] = S(x, y); cross(g, a + cell / 2, b + cell / 2, cell * .26); }
    for (const t of X.things) { if (!seen(t.cx, t.cy)) continue; const [a, b] = S(t.cx, t.cy); if (t.kind === 'chest') box(g, a + cell / 2, b + cell / 2, cell * .3); else if (t.kind === 'pile') loot(g, a + cell / 2, b + cell / 2, cell * .22); }
    for (const b of Watch.marks()) if (seen(b.x, b.y)) { const [p, q] = S(b.x, b.y); diamond(g, p + cell / 2, q + cell / 2, cell * .34); }
    const [px, py] = S(G.x, G.y); arrow(g, px + cell / 2, py + cell / 2, cell * (big ? .42 : .46), G.dir);
    const V = { cell, ox, oy, W, H, em: o.em || 1, at: (mx, my) => [Math.floor((mx - ox) / cell), Math.floor((my - oy) / cell)], name };
    if (big) labels(g, V); const cr = big ? Math.max(26, 12 * V.em) : 23; compass(g, W - cr * 1.7, cr * 1.9, cr); return V;
  }
  /* ----- signs shared by both maps and the legend ----- */
  function mark(g, c, a, b, s, x, y) {
    const m = s / 2; if (c === 'D' || c === 'L') { const across = wallish(X.at(x - 1, y)) || wallish(X.at(x + 1, y)) || X.at(x - 1, y) === 'L'; door(g, a + m, b + m, s, across, c === 'L'); }
    else if (c === '<' || c === '>') stairs(g, a + m, b + m, s, c === '<'); else if (c === 'G') gate(g, a, b, s); else if (c === 'T') { g.fillStyle = X.def.floor === 'snow' ? '#4f6a5c' : '#5f7f3f'; g.beginPath(); g.arc(a + m, b + m, s * .34, 0, 7); g.fill(); } else if (c === 'F') { g.fillStyle = '#6f9cbf'; g.beginPath(); g.arc(a + m, b + m, s * .36, 0, 7); g.fill(); g.strokeStyle = '#d5cdb8'; g.lineWidth = Math.max(1, s * .08); g.stroke(); }
    else if (c >= '1' && c <= '9') service(g, a, b, s, X.def.locs[c]);
  }
  function door(g, x, y, s, across, locked) { g.fillStyle = locked ? '#c0452c' : '#a5743d'; const l = s * .86, t = s * .26; g.fillRect(x - (across ? l : t) / 2, y - (across ? t : l) / 2, across ? l : t, across ? t : l); if (locked) { g.fillStyle = '#ffe2a0'; g.beginPath(); g.arc(x, y, Math.max(1.4, s * .09), 0, 7); g.fill(); } }
  function stairs(g, x, y, s, up) { g.strokeStyle = '#f0e3b4'; g.lineWidth = Math.max(1.3, s * .09); g.lineCap = 'butt'; g.beginPath(); for (let i = 0; i < 4; i++) { const l = s * (.16 + (up ? 3 - i : i) * .075), Y = y + s * (i - 1.5) * .17; g.moveTo(x - l, Y); g.lineTo(x + l, Y); } g.stroke(); }
  function gate(g, a, b, s) { g.fillStyle = '#8a7a58'; g.fillRect(a, b, s, s); g.strokeStyle = '#1b1c22'; g.lineWidth = Math.max(1, s * .08); g.beginPath(); for (let i = 1; i < 4; i++) { g.moveTo(a + s * i / 4, b + s * .1); g.lineTo(a + s * i / 4, b + s * .9); } g.moveTo(a + s * .08, b + s / 2); g.lineTo(a + s * .92, b + s / 2); g.stroke(); }
  function service(g, a, b, s, k) { g.fillStyle = own(SERVICE, k) || '#c9c2ad'; g.fillRect(a + s * .08, b + s * .08, s * .84, s * .84); g.fillStyle = '#191a20'; g.font = '700 ' + Math.round(s * .62) + 'px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((SERVICES[k] ? k : '?')[0].toUpperCase(), a + s / 2, b + s * .54); }
  function diamond(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.fillStyle = '#e0452c'; g.fill(); g.strokeStyle = '#2a0d08'; g.lineWidth = Math.max(1, r * .22); g.stroke(); }
  function box(g, x, y, r) { g.fillStyle = '#e3b54a'; g.fillRect(x - r, y - r * .7, r * 2, r * 1.5); g.strokeStyle = '#4a3310'; g.lineWidth = Math.max(1, r * .2); g.strokeRect(x - r, y - r * .7, r * 2, r * 1.5); g.beginPath(); g.moveTo(x - r, y - r * .1); g.lineTo(x + r, y - r * .1); g.stroke(); }
  function loot(g, x, y, r) { g.fillStyle = '#ef8fb4'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#4a1f30'; g.lineWidth = Math.max(1, r * .25); g.stroke(); }
  function cross(g, x, y, r) { g.lineCap = 'round'; for (const [c, w] of [['#1a0c08', .75], ['#ff8a5a', .38]]) { g.strokeStyle = c; g.lineWidth = r * w; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke(); } }
  function arrow(g, x, y, r, dir) { g.save(); g.translate(x, y); g.rotate(dir * Math.PI / 2); g.beginPath(); g.moveTo(0, -r); g.lineTo(r * .74, r * .78); g.lineTo(0, r * .36); g.lineTo(-r * .74, r * .78); g.closePath(); g.fillStyle = '#ffe08a'; g.strokeStyle = '#1a1408'; g.lineWidth = Math.max(1.4, r * .2); g.lineJoin = 'round'; g.stroke(); g.fill(); g.restore(); }
  function compass(g, x, y, r) { g.save(); g.translate(x, y); g.fillStyle = 'rgba(18,20,27,.72)'; g.beginPath(); g.arc(0, 0, r * 1.25, 0, 7); g.fill(); g.fillStyle = '#e3b54a'; g.beginPath(); g.moveTo(0, -r * .5); g.lineTo(r * .3, r * .62); g.lineTo(0, r * .36); g.lineTo(-r * .3, r * .62); g.closePath(); g.fill(); g.font = '700 ' + Math.round(r * .62) + 'px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 0, -r * .82); g.restore(); }

  /* names set where they cover nothing: each tries a few places and gives up rather than overlap */
  function labels(g, V) {
    const taken = [], want = [], add = (x, y, t, k) => want.push({ x: V.ox + (x + .5) * V.cell, y: V.oy + (y + .5) * V.cell, t, k });
    for (let y = 0; y < X.h; y++) for (let x = 0; x < X.w; x++) { if (!seen(x, y)) continue; const c = X.at(x, y); if (c >= '1' && c <= '9') add(x, y, Campaign.serviceName(X.def.locs[c]), 1); else if (c === 'G' && X.def.exit && MAPS[X.def.exit[0]]) add(x, y, 'To ' + MAPS[X.def.exit[0]].name, 1); else if ((c === '<' || c === '>') && X.def.stairs && X.def.stairs[c] && MAPS[X.def.stairs[c][0]]) add(x, y, 'To ' + MAPS[X.def.stairs[c][0]].name, 1); }
    for (const r of X.def.rooms || []) { if (!r || !r.name) continue; let n = 0; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (seen(x, y) && !Space.solid(X.at(x, y))) n++; if (n > 1 || (X.def.outdoor && seen(r.x + (r.w >> 1), r.y + r.h - 1))) add(r.x + r.w / 2 - .5, r.y + (X.def.outdoor ? 0 : r.h / 2 - .5), r.name, 0); }
    taken.push({ x: V.ox + G.x * V.cell, y: V.oy + G.y * V.cell, w: V.cell, h: V.cell }); g.textBaseline = 'middle'; g.textAlign = 'center';
    for (const l of want.sort((a, b) => b.k - a.k)) {
      const size = Math.max(21, Math.round(10.5 * (V.em || 1))); g.font = (l.k ? '600 ' : 'italic ') + size + 'px Georgia, serif'; const w = g.measureText(l.t).width + size / 2, h = size * 1.24, c = V.cell, u = h * .58; let put = null;
      for (const [dx, dy] of l.k ? [[0, -c * .5 - u], [0, c * .5 + u], [c * .6 + w / 2, 0], [-c * .6 - w / 2, 0], [w / 2, -c * .5 - u], [-w / 2, -c * .5 - u], [0, -c - u * 1.3], [0, c + u * 1.3]] : [[0, 0], [0, -c], [0, c], [0, -c * 1.8], [0, c * 1.8]]) { const x = clamp(l.x + dx, w / 2 + 4, V.W - w / 2 - 4), y = clamp(l.y + dy, h * .6, V.H - h * .6), r = { x: x - w / 2, y: y - h / 2, w, h }; if (taken.some(q => r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h)) continue; put = { x, y, r }; break; }
      if (!put) continue; taken.push(put.r); g.fillStyle = 'rgba(14,15,20,.76)'; g.fillRect(put.r.x, put.r.y, w, h); g.fillStyle = l.k ? '#f3ead2' : '#cdbf9a'; g.fillText(l.t, put.x, put.y + 1);
    }
  }

  /* ---------- the corner map ---------- */
  function draw(force) {
    if (!G || !X || !cv || Combat.active) return; const sig = X.id + ',' + G.x + ',' + G.y + ',' + G.dir + ',' + Watch.live().length; if (!force && !dirty && sig === last) return; dirty = false; last = sig;
    view = X.wild ? Over.survey(g, cv.width, cv.height, {}) : plan(g, cv.width, cv.height, {}); NavPad.draw();
  }
  function under(e, c, V) { if (!V) return ''; const r = c.getBoundingClientRect(), k = Math.min(r.width / c.width, r.height / c.height), x = (e.clientX - r.left - (r.width - c.width * k) / 2) / k, y = (e.clientY - r.top - (r.height - c.height * k) / 2) / k, [a, b] = V.at(x, y); if (a < 0 || b < 0 || a >= X.w || b >= X.h) return ''; return V.name(a, b); }

  const LEGEND = [['You', (g, s) => arrow(g, s / 2, s / 2, s * .42, 0)], ['Service', (g, s) => service(g, 0, 0, s, 'inn')], ['Door', (g, s) => door(g, s / 2, s / 2, s, true, false)], ['Locked', (g, s) => door(g, s / 2, s / 2, s, true, true)], ['Stairs', (g, s) => stairs(g, s / 2, s / 2, s, false)], ['Gate', (g, s) => gate(g, 0, 0, s)], ['Unopened', (g, s) => box(g, s / 2, s / 2, s * .34)], ['Foes seen', (g, s) => diamond(g, s / 2, s / 2, s * .4)], ['Known trap', (g, s) => cross(g, s / 2, s / 2, s * .28)], ['Left gear', (g, s) => loot(g, s / 2, s / 2, s * .3)]];
  const legend = list => el('div.legend', list.map(([t, f]) => { const c = el('canvas', { width: 32, height: 32, 'aria-hidden': 'true' }); f(c.getContext('2d'), 32); return el('span', c, t); }));
  function open() {
    const c = el('canvas.mapbig', { width: BIG_W, height: BIG_H, role: 'img', 'aria-label': 'Map of ' + X.def.name }), ask = (UI.isTouch() ? 'Tap' : 'Point at') + ' a square to name it.', tip = el('p.mute', { role: 'status', style: 'min-height:1.4em' }, ask), here = X; let V = null, em = 0;
    const say = e => UI.setText(tip, under(e, c, V) || ask); c.addEventListener('pointermove', say); c.addEventListener('pointerdown', say);
    sheet = UI.open({ title: X.def.name, panel: 'map', width: '88rem', cancel: null, focus: 'close', keys: { m: d => d.close(null) }, body: [c, tip, legend(X.wild ? Over.LEGEND : LEGEND)], actions: [{ label: 'Close', act: 'ok', key: 'close', value: null }] });
    /* the picture keeps its size; the lettering grows on a small screen, so that it can still be read */
    const paint = () => { if (X !== here || !c.isConnected) return; const r = c.getBoundingClientRect(), e = 1 / (Math.min(r.width / BIG_W, r.height / BIG_H) || 1); if (Math.abs(e - em) < em * .04) return; em = e; V = (X.wild ? Over.survey : plan)(c.getContext('2d'), BIG_W, BIG_H, { big: true, em }); };
    paint(); new ResizeObserver(paint).observe(c); return sheet.result;
  }
  return { attach, enter, touch, draw, open, compass, diamond, loot, arrow, name, seen };
})();
