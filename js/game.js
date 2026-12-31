'use strict';
/* Emberfall — the campaign state G, the exploration runtime X, saving and loading, entering maps, steps
   and what follows them, locks, traps, chests, camp and inn, the title, input, and starting up. */

let G = null; // the saved journey: a small overlay on definitions rebuilt at every start
let X = null; // the map now being walked: modified cells, the prepared scene, bands, the lock on input

const Game = (() => {
  const $ = UI.$, SLOTS = ['auto', '1', '2', '3'], KEY = 'emberfall.save.', STEP = 170, TURN = 140;
  let savedAt = 0, saveTrouble = false;

  /* ================= saving ================= */
  const stamp = ts => { const d = new Date(ts), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const refsOf = g => [...g.roster.flatMap(c => [...Object.values(c.eq).filter(Boolean), ...c.inv]), ...Object.values(g.ground || {}).flatMap(m => Object.values(m).flat())];
  function snapshot() {
    const m = MODULES[G.module], ts = Date.now(), lead = Company.leader();
    G.version = 3; G.defs = { items: Exchange.strayItems(refsOf(G)) };
    G.meta = { leader: lead ? lead.name : 'Nobody', where: MAPS[G.map].name, when: Clock.text(G.time), saved: stamp(ts), ts, mod: (m.code ? m.code + ' ' : '') + m.name, lvl: Company.level() };
    return copyOf(G);
  }
  /* '' when kept, or the reason it was not */
  function save(slot) {
    if (!G) return 'There is no journey to save.'; if (Combat.active) return 'Not in the middle of a fight.';
    const g = snapshot(), why = Store.set(KEY + slot, JSON.stringify(g)); if (!why) { savedAt = g.meta.ts; saveTrouble = false; }
    return why ? 'Not saved. ' + why : '';
  }
  /* a failed autosave says so once and play goes on */
  function autosave() { const why = save('auto'); if (why && !saveTrouble) { saveTrouble = true; UI.log(why + ' Export the journey from the Menu to keep it.', 'bad'); } return !why; }
  const lastSaveText = () => (savedAt ? 'Last saved ' + stamp(savedAt) + '.' : 'This journey has not been saved yet.');

  /* fills what an older save did not have. Throws when it is not a save at all. */
  function mend(g) {
    if (!g || typeof g !== 'object' || !Array.isArray(g.roster) || !Array.isArray(g.party)) throw new Error('not a save');
    if (!g.module) g.module = 'hollow'; if (!Array.isArray(g.done)) g.done = g.won ? [g.module] : [];
    for (const k of ['flags', 'mods', 'seen', 'quests', 'ground', 'bestiary', 'rumors', 'packs']) if (!g[k] || typeof g[k] !== 'object' || Array.isArray(g[k])) g[k] = {};
    if (!Array.isArray(g.journal)) g.journal = []; if (!g.defs || typeof g.defs !== 'object') g.defs = { items: {} };
    for (const k of ['gold', 'time', 'march', 'x', 'y', 'dir']) if (!Number.isFinite(g[k])) g[k] = k === 'time' ? 480 : 0; g.dir = ((Math.round(g.dir) % 4) + 4) % 4; g.won = !!g.won;
    if (!Number.isFinite(g.seed)) g.seed = Math.floor(Math.random() * 4294967296); // who lives where: see Watch.resident
    g.roster = g.roster.filter(c => c && typeof c === 'object' && own(RACES, c.race) && own(CLASSES, c.cls));
    for (const c of g.roster) {
      c.eq = c.eq && typeof c.eq === 'object' ? c.eq : {}; for (const s of HERO_SLOTS) if (c.eq[s] === undefined) c.eq[s] = null;
      for (const k of ['inv', 'book']) if (!Array.isArray(c[k])) c[k] = []; for (const k of ['prep', 'mem', 'fx']) if (!c[k] || typeof c[k] !== 'object') c[k] = {};
      c.lvl = clamp(Math.round(+c.lvl) || 1, 1, 20); c.xp = +c.xp || 0; c.maxhp = Math.max(1, +c.maxhp || 1); if (!Number.isFinite(c.hp)) c.hp = c.maxhp; if (!c.id) c.id = 'c' + Math.random().toString(36).slice(2, 9); if (!c.uid) c.uid = Rules.uid(); if (c.poison === undefined) c.poison = null;
    }
    g.party = g.party.filter((id, i, a) => a.indexOf(id) === i && g.roster.some(c => c.id === id)).slice(0, 6);
    if (!g.party.length && g.roster.length) g.party = [g.roster[0].id]; if (!g.roster.length) throw new Error('nobody in it');
    return g;
  }
  /* why this journey cannot go on here, or '' */
  function trouble(g) {
    for (const id in g.packs) { const c = CAMPAIGNS.get(id); if (!c || c.removed) return 'It was played in the campaign “' + ((g.packNames || {})[id] || id) + '”, which is not in the library any more.'; if (Exchange.printOf(c) !== g.packs[id]) return 'It was played in “' + c.title + '”, and the library now holds a different version of it.'; }
    if (!own(MODULES, g.module)) return 'Its adventure, “' + g.module + '”, is not here.'; if (!own(MAPS, g.map)) return 'Its map, “' + g.map + '”, is not here.'; return '';
  }
  function slots() {
    return SLOTS.map(slot => {
      const raw = Store.get(KEY + slot); if (raw == null) return { slot };
      try { const g = mend(JSON.parse(raw)), m = g.meta || {}; return { slot, game: g, problem: trouble(g), meta: { leader: String(m.leader || g.roster[0].name), where: String(m.where || g.map || ''), when: String(m.when || Clock.text(g.time)), saved: String(m.saved || ''), ts: +m.ts || 0, mod: String(m.mod || ''), lvl: +m.lvl || Company.level(g) } }; }
      catch (e) { return { slot, error: 'cannot be read' }; }
    });
  }
  const newest = () => slots().filter(s => s.game).sort((a, b) => b.meta.ts - a.meta.ts)[0] || null;
  /* '' or a reason. Nothing changes until the save has passed. */
  function load(slot) { const s = slots().find(q => q.slot === String(slot)); if (!s || !s.game) return s && s.error ? 'That save cannot be read.' : 'That slot is empty.'; if (s.problem) return s.problem; resume(s.game); savedAt = s.meta.ts; return ''; }
  /* takes up a journey exactly where it was left */
  function resume(g) {
    mend(g); Exchange.restoreItems(g.defs); G = g; X = null; UI.closeAll();
    const m = MAPS[G.map]; if (!Exchange.canStand(m, G.x, G.y)) { const h = MODULES[G.module].hub, s = MAPS[h].start; G.map = h; G.x = s.x; G.y = s.y; G.dir = s.dir || 0; }
    UI.screen('game'); UI.clearLog(); enter({ load: true }); UI.log(Clock.text(G.time) + '. ' + MAPS[G.map].name + '.', 'dim'); refresh();
    if (!Company.able().length) fallen();
  }

  /* ================= entering a map ================= */
  const mode = m => { if (m === 'battle') stageNote(''); $('game').dataset.mode = m; }; // a battle writes its own line where the place was named
  function enter(o = {}) {
    const id = G.map, def = MAPS[id]; UI.turnover();
    if (def.overland) { X = { id, def, wild: true, w: def.grid[0].length, h: def.grid.length, flow: false, prev: null, bands: [], things: [] }; mode('wild'); View3D.clear(); Over.enter(o); }
    else {
      const w = def.grid[0].length, h = def.grid.length, cells = def.grid.map(r => [...r]), mods = own(G.mods, id) || {};
      for (const k in mods) { const [x, y] = k.split(',').map(Number); if (cells[y] && cells[y][x] !== undefined) cells[y][x] = mods[k]; }
      const at = (x, y) => (cells[y] === undefined ? undefined : cells[y][x]);
      X = { id, def, w, h, cells, at, find: k => find(cells, k), wild: false, flow: false, moving: false, next: null, prev: null, bands: [], things: [], listened: new Set(), bucket: -1, scene: null, room: -1 };
      mode('local'); gather(); scene(); Watch.muster(); X.room = roomAt(); reveal(); paint();
    }
    Survey.enter(); refresh();
  }
  function find(cells, k) { for (let y = 0; y < cells.length; y++) { const x = cells[y].indexOf(k); if (x >= 0) return { x, y }; } return null; }
  /* chests still shut, and whatever has been left lying about */
  function gather() {
    const t = X.things = [], seat = (x, y) => { let best = [0, 1], far = -1; for (const [a, b] of DIRS) { let n = 0; while (n < 6 && !Space.solid(X.at(x + a * (n + 1), y + b * (n + 1)))) n++; if (n > far) { far = n; best = [a, b]; } } return best; };
    for (const k in X.def.ev || {}) { const e = X.def.ev[k]; if (e.t !== 'chest' || G.flags[X.id + ':' + k]) continue; const p = X.find(k); if (!p) continue; const [fx, fy] = seat(p.x, p.y); t.push({ kind: 'chest', key: k, cx: p.x, cy: p.y, x: p.x + .5, y: p.y + .5, prop: Props.has(e.prop) ? e.prop : 'chest', fx, fy, seed: hashText(X.id + k) % 97, mid: 1 }); }
    const g = own(G.ground, X.id) || {}; for (const at in g) { const [x, y] = at.split(',').map(Number); t.push({ kind: 'pile', cx: x, cy: y, x: x + .5 + .18, y: y + .5 + .14, prop: 'sacks', fx: 0, fy: 1, seed: 3, mid: 1 }); }
    for (const at in X.def.traps || {}) { const s = G.flags['trap:' + X.id + ':' + at]; if (s !== 'found') continue; const [x, y] = at.split(',').map(Number); t.push({ kind: 'trap', cx: x, cy: y, x: x + .5, y: y + .5, prop: 'warning', fx: 0, fy: 1, seed: 1, mid: 1 }); }
  }
  /* the painted world: rebuilt when a square changes or the light has moved on a quarter of an hour */
  function scene(force) { const b = Math.floor(G.time / 15); if (!force && X.scene && (b === X.bucket || !X.def.outdoor)) return X.scene; X.bucket = b; const swing = X.scene && X.scene.swing; X.scene = Scene.build(X.def, { id: X.id, at: X.at, time: G.time }); if (swing) for (const [i, v] of swing) X.scene.swing.set(i, v); return X.scene; }
  function setCell(x, y, c) { X.cells[y][x] = c; (G.mods[X.id] || (G.mods[X.id] = {}))[x + ',' + y] = c; scene(true); Survey.touch(); }

  /* the eye rises a little for something tall and near, so its head stays in the picture */
  function cam() {
    let hz = .47; for (const b of Watch.live()) if (!b.hidden) for (const m of b.list) { const [dx, dy] = DIRS[G.dir], ax = m.x - G.x - .5, ay = m.y - G.y - .5, d = ax * dx + ay * dy + View3D.BACK, h = Space.body(MONSTERS[m.id]).h; if (h < 8.5 || d < .8 || d > 6 || Math.abs(ax * -dy + ay * dx) > d) continue; if (!Space.sight((x, y) => Space.opaque(X.at(x, y)), G.x + .5, G.y + .5, m.x, m.y)) continue; hz = Math.max(hz, Math.min(.76, .95 * (h - EYE_FT) / (10 * d) + .05)); }
    return { x: G.x, y: G.y, a: View3D.dirAngle(G.dir), hz };
  }
  const actors = () => [...Watch.actors(), ...X.things.filter(t => !(t.cx === G.x && t.cy === G.y && t.kind !== 'chest'))];
  function paint() { if (!X) return; if (X.wild) { Over.paint(); return; } View3D.show(scene(), cam(), actors()); }

  /* ================= what the company knows of the map ================= */
  function reveal() {
    const w = X.w, h = X.h, old = own(G.seen, X.id), s = old && old.length === w * h ? [...old] : Array(w * h).fill('0'); let fresh = false;
    const mark = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (s[i] !== '1') { s[i] = '1'; fresh = true; } };
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (i && j && Space.opaque(X.at(G.x + i, G.y)) && Space.opaque(X.at(G.x, G.y + j))) continue; mark(G.x + i, G.y + j); }
    const [dx, dy] = DIRS[G.dir]; for (let n = 1; n <= 7; n++) { const x = G.x + dx * n, y = G.y + dy * n; mark(x, y); mark(x - dy, y + dx); mark(x + dy, y - dx); if (Space.opaque(X.at(x, y))) break; }
    if (fresh || !old) { G.seen[X.id] = s.join(''); Survey.touch(); }
  }
  const roomAt = (x = G.x, y = G.y) => { const l = X.def.rooms; if (!Array.isArray(l)) return -1; const inside = r => r && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h; if (!X.def.outdoor) return l.findIndex(inside); return l.findIndex(r => r && x >= r.x - 1 && x <= r.x + r.w && y >= r.y + r.h && y <= r.y + r.h + 1); };

  /* ================= the line above the view ================= */
  function thing(x, y) {
    const c = X.at(x, y), d = X.def, t = X.things.find(q => q.cx === x && q.cy === y), b = Watch.on(x, y);
    if (b) return Watch.names(b); if (t && t.kind === 'chest') return 'something to open'; if (t && t.kind === 'pile') return 'gear left lying'; if (t && t.kind === 'trap') return 'a trap you know of';
    if (c >= '1' && c <= '9') return Campaign.serviceName(d.locs[c]); if (c === 'G') return 'the gate'; if (c === 'D') return 'a door'; if (c === 'L') return 'a locked door';
    if (c === '<' || c === '>') { const s = d.stairs && d.stairs[c]; return 'stairs ' + (c === '<' ? 'up' : 'down') + (s && MAPS[s[0]] ? ' to ' + MAPS[s[0]].name : ''); }
    return c === 'F' ? 'a fountain' : c === 'T' ? 'a tree' : c === 'H' || c === 'B' ? 'a house' : c === '#' || c === 'S' || c === undefined ? 'a wall' : '';
  }
  function ahead() {
    const [dx, dy] = DIRS[G.dir]; for (let n = 1; n <= 7; n++) { const x = G.x + dx * n, y = G.y + dy * n, t = thing(x, y), b = Watch.on(x, y), ft = b && Watch.feet(b); if (ft) return cap(t) + ', ' + ft + ' feet'; if (t && !(t === 'a wall' && n > 3)) return cap(t) + (n === 1 ? ' ahead' : ', ' + n * TILE_FT + ' feet'); if (Space.opaque(X.at(x, y))) break; } return 'Open ahead';
  }
  function hud() {
    if (!G || !X) return; const r = !X.wild && X.def.rooms && X.def.rooms[roomAt()], under = Company.ground();
    UI.setText($('hudplace'), X.def.name); UI.setText($('hudtime'), Clock.text(G.time)); UI.setText($('hudgold'), gp(G.gold));
    const h = $('hudahead'); if (X.wild) UI.setText(h, Over.describe()); else { const rest = '. ' + ahead() + '.' + (r && r.name ? ' ' + r.name + '.' : '') + (under.length ? ' ' + countText(under.length, 'thing') + ' at your feet.' : ''); if (h.textContent !== 'Facing ' + DIR_NAMES[G.dir] + rest) { UI.wipe(h); h.append(el('span.fine2', 'Facing '), el('span.way', DIR_NAMES[G.dir]), rest); } }
  }
  function refresh() { if (!G || UI.at !== 'game') return; hud(); Drawer.draw(); UI.bar(); Survey.draw(); if (!Combat.active) UI.hint(hintText()); }
  const hintText = () => (!X ? '' : X.wild ? Over.hint() : X.def.safe ? 'Walk into a door to go in.' : 'Search finds hidden doors and traps. Camp heals slowly.');
  let noteTimer = 0; const stageNote = t => { UI.setText($('stagenote'), t || ''); clearTimeout(noteTimer); if (t) noteTimer = setTimeout(() => UI.setText($('stagenote'), ''), 2600); };

  /* ================= walking ================= */
  const TURNS = { left: 3, right: 1 }, WAY = { forward: 0, sideright: 1, back: 2, sideleft: 3 };
  const free = () => !!X && !X.flow && !X.moving && !UI.deep && UI.at === 'game' && !Combat.active;
  /* one order at a time. A tap during the glide waits its turn, one deep; a held key never queues. */
  function move(kind, how = {}) {
    if (!X || X.wild || X.flow || Combat.active) return; if (X.moving) { if (how.tap || how.button) X.next = kind; return; }
    if (kind in TURNS) turn(TURNS[kind]); else step(kind);
  }
  function turn(k) { const me = X; G.dir = (G.dir + k) % 4; me.moving = true; reveal(); hud(); Survey.draw(); View3D.go(cam(), TURN, { actors: actors(), then: () => { if (X !== me) return; me.moving = false; after(async () => { await Watch.look({ moved: false }); }); } }); }
  function step(kind) {
    const me = X, dir = (G.dir + WAY[kind]) % 4, [dx, dy] = DIRS[dir], x = G.x + dx, y = G.y + dy, c = X.at(x, y);
    if (kind === 'forward') { if (c >= '1' && c <= '9') { flow(() => Town.visit(X.def.locs[c])); return; } if (c === 'G') { flow(gate); return; } if (c === 'L') { flow(() => lock(x, y)); return; } }
    if (Space.solid(c)) { UI.hint(c === 'L' ? 'Locked. Face it to try the lock.' : c >= '1' && c <= '9' || c === 'G' ? 'Face it to go in.' : c === 'T' ? 'A tree is in the way.' : c === 'F' ? 'The fountain is in the way.' : 'Solid.', 'mute'); return; }
    const b = Watch.on(x, y); if (b) { flow(() => Watch.contact(b)); return; }
    const from = X.at(G.x, G.y), doors = [], i = (p, q) => q * X.w + p; if (c === 'D') doors.push([i(x, y), 0, 1, dir]); if (from === 'D') doors.push([i(G.x, G.y), 1, 0, dir]);
    X.prev = { x: G.x, y: G.y, dir: G.dir }; G.x = x; G.y = y; me.moving = true; hud();
    View3D.go(cam(), STEP, { doors, actors: actors(), then: () => { if (X !== me) return; me.moving = false; after(() => arrive({ step: true })); } });
  }
  /* quietly, the way they came: no roll of any kind */
  function stepBack() { return new Promise(done => { const p = X.prev, me = X; if (!p) { done(); return; } const doors = [], i = (a, b) => b * X.w + a; if (X.at(p.x, p.y) === 'D') doors.push([i(p.x, p.y), 0, 1, 0]); if (X.at(G.x, G.y) === 'D') doors.push([i(G.x, G.y), 1, 0, 0]); G.x = p.x; G.y = p.y; X.prev = null; pass(1); View3D.go(cam(), STEP + 60, { doors, actors: actors(), then: () => { if (X === me) { reveal(); refresh(); } done(); } }); }); }
  /* runs what follows a move, then the one order that was waiting, or the direction still held */
  async function after(f) {
    const me = X; await flow(f); if (X !== me || !free()) { if (me) me.next = null; return; }
    const n = me.next, h = UI.Hold.live(); me.next = null; if (n) move(n, { tap: true }); else if (h && h.hold) move(h.id, { held: true });
  }
  /* while something is being told or decided nothing else may start */
  async function flow(f) { const me = X; if (!me || me.flow) return; me.flow = true; UI.bar(); try { await f(); } finally { me.flow = false; if (X === me || X) refresh(); } }

  /* minutes pass: venom and spells are settled and told */
  function pass(min, o) { for (const [t, k] of Company.passTime(min, o)) UI.log(t, k); }

  /* ================= arriving on a square ================= */
  async function arrive() {
    const me = X; pass(1); if (await downCheck()) return; reveal(); if (scene() && X.def.outdoor && X.bucket !== me.shown) { me.shown = X.bucket; paint(); } hud(); Survey.draw();
    notice(); const c = X.at(G.x, G.y);
    if (c === '<' || c === '>') { const s = X.def.stairs && X.def.stairs[c]; if (s) { changeMap(s[0], s[1], s[2], s[3]); return; } }
    if (await floorTrap()) return; if (X !== me) return;
    room(); if (await pile()) return;
    if (await Watch.look({ moved: true })) return; if (X !== me) return;
    if (await event(c)) return; if (X !== me) return;
    Watch.listen(); await wander(me);
  }
  /* the sharp-eyed see a seam in the stone as they pass */
  function notice() {
    const who = Company.able().filter(c => c.race === 'elf' || c.race === 'halfelf'); if (!who.length) return;
    for (const [dx, dy] of DIRS) { const x = G.x + dx, y = G.y + dy; if (X.at(x, y) !== 'S') continue; const h = who.find(() => Dice.d(6) === 1); if (h) { UI.log(h.name + ' stops, and runs a thumb down a crack in the wall. A hidden door.', 'good'); setCell(x, y, 'D'); paint(); } }
  }
  /* the words for a room, the first time */
  function room() {
    const i = roomAt(); if (i === X.room) return; X.room = i; if (i < 0) { stageNote(''); return; } const r = X.def.rooms[i], f = 'room:' + X.id + ':' + i; if (r.name && !X.def.outdoor) stageNote(r.name); if (r.text && !G.flags[f]) { G.flags[f] = 1; UI.log(r.text, 'dim'); }
  }
  async function pile() {
    const g = Company.ground(); if (!g.length) return false; const who = Company.able()[0]; if (!who) return false;
    const v = await UI.ask('Something you left', listText(g.map(itemName)) + '.', [{ id: 'take', label: 'Take everything', note: who.name + ' carries it.', primary: true, icon: 'bag' }, { id: 'leave', label: 'Leave it', note: 'It will still be here.' }], { cancel: 'leave' });
    if (v === 'take') takeAll(who); return false;
  }
  function takeAll(who = Company.able()[0]) { const g = Company.ground().slice(); if (!g.length || !who) return; who.inv.push(...g); delete G.ground[G.map][G.x + ',' + G.y]; if (!Object.keys(G.ground[G.map]).length) delete G.ground[G.map]; UI.log(who.name + ' takes ' + listText(g.map(itemName)) + '.'); groundChanged(); }
  function groundChanged() { if (!X) return; if (X.wild) { Survey.touch(); hud(); UI.bar(); Survey.draw(); Over.paint(); return; } gather(); if (!UI.deep) paint(); Survey.touch(); hud(); UI.bar(); if (UI.deep) UI.top().result.then(() => { if (X && !X.wild && free()) paint(); }); }

  /* ----- finding things: gold, gear and deeds, once ----- */
  function gain(e, o = {}) {
    const lines = [], gold = e.gold || 0, items = (e.items || []).filter(itemOf);
    if (gold) { G.gold += gold; const l = Company.living(), each = l.length ? Math.floor(gold / l.length) : 0; const got = each && !o.noXp ? Company.xpEach(each) : null; lines.push(gp(gold) + (got ? ', and ' + Company.shares(got) : '')); }
    if (items.length) { const c = Company.carry(items); lines.push((c ? c.name : 'Somebody') + ' takes ' + Company.names(items)); }
    if (e.quest) Campaign.deed(e.quest); return lines;
  }
  async function event(c) {
    if (!(c >= 'a' && c <= 'z')) return false; const e = own(X.def.ev || {}, c), f = X.id + ':' + c; if (!e || G.flags[f]) return false;
    if (e.t === 'text') { G.flags[f] = 1; const l = gain(e); if (e.text) UI.log(e.text, ''); l.forEach(t => UI.log(t + '.', 'good')); if (e.items || e.quest || e.gold) autosave(); refresh(); await UI.say(X.def.rooms && X.def.rooms[roomAt()] ? X.def.rooms[roomAt()].name || 'Here' : 'Here', [e.text || '', ...l.map(t => el('p.good', t + '.'))]); return true; }
    if (e.t === 'chest') return chest(c, e, f); return false;
  }
  const WORD = { chest: 'A chest', coffer: 'A coffer', crate: 'A crate', sacks: 'Sacks', bones: 'Bones', tomb: 'A tomb', altar: 'An altar', throne: 'A throne' };
  async function chest(k, e, f) {
    const tf = 'trap:' + X.id + ':' + k, title = own(WORD, e.prop) || 'Something to open';
    for (;;) {
      const t = Company.able().filter(c => c.cls === 'T').sort((a, b) => Rules.skills(b).ft - Rules.skills(a).ft)[0], tried = t && G.flags['check:' + X.id + ':' + k + ':' + t.uid] >= t.lvl, state = G.flags[tf];
      const v = await UI.ask(title, [e.text || '', state === 'found' ? el('p.bad', 'It is trapped: a ' + TRAPS[e.trap].name + '.') : null].filter(Boolean), [{ id: 'open', label: 'Open it', primary: true, icon: 'bag' }, t && state !== 'off' ? { id: 'check', label: (state === 'found' ? 'Have ' + t.name + ' try to disarm it' : 'Have ' + t.name + ' look it over'), note: 'Find/Remove Traps ' + Rules.skills(t).ft + '%. Ten minutes.', why: tried ? t.name + ' has done what can be done, at this level.' : '', icon: 'search' } : null, { id: 'leave', label: 'Leave it' }], { cancel: 'leave' });
      if (v === 'leave') return true;
      if (v === 'check') { const need = Rules.skills(t).ft, r = Dice.d(100), mark = 'check:' + X.id + ':' + k + ':' + t.uid; pass(10); if (state === 'found') { G.flags[mark] = t.lvl; if (r <= need) { G.flags[tf] = 'off'; UI.log(t.name + ' eases the catch and the trap is dead (rolled ' + r + ', needed ' + need + ' or less).', 'good'); } else UI.log(t.name + ' cannot shift it (rolled ' + r + ', needed ' + need + ' or less).', 'bad'); } else if (e.trap && r <= need) { G.flags[tf] = 'found'; UI.log(t.name + ' finds a ' + TRAPS[e.trap].name + ' in the lid (rolled ' + r + ', needed ' + need + ' or less).', 'good'); } else { G.flags[mark] = t.lvl; UI.log(t.name + ' finds nothing wrong with it' + (r > need ? ', and does not look sure' : '') + '.', 'dim'); } if (await downCheck()) return true; hud(); continue; }
      const g = Watch.guards(k, G.x, G.y); if (g) { UI.log('A hand on the lid, and they come.', 'bad'); const me = X; await Watch.meet(g, {}); if (X !== me || !G || Watch.live().includes(g)) return true; if (G.x + ',' + G.y !== spotOf(k)) return true; }
      if (e.trap && G.flags[tf] !== 'off') { G.flags[tf] = 'off'; await spring(e.trap, 'The ' + title.replace(/^(A|An) /, '').toLowerCase() + ' was trapped. '); if (await downCheck()) return true; }
      G.flags[f] = 1; const l = gain(e); gather(); paint(); Survey.touch(); autosave(); refresh(); UI.log(title + ' opened: ' + (listText(l) || 'nothing at all') + '.', 'good');
      await UI.say(title, l.length ? l.map(q => el('p.good', cap(q) + '.')) : 'Empty.', { ok: 'Good' }); return true;
    }
  }
  const spotOf = k => { const p = X.find(k); return p ? p.x + ',' + p.y : ''; };

  /* ----- traps ----- */
  const mapLevel = () => X.def.lvl || MODULES[G.module].lvl;
  async function spring(kind, lead = '') {
    const T = TRAPS[kind] || TRAPS.dart, lvl = mapLevel(), able = Company.living(), dice = Math.max(1, Math.round(lvl / (T.hit === 'all' ? 3 : 2))) + 'd6', who = T.hit === 'all' ? able : T.hit === 'front' ? [Company.leader()] : [Dice.pick(Company.able().length ? Company.able() : able)], lines = [], full = Dice.roll(dice);
    for (const c of who.filter(Boolean)) {
      let n = full, s = ''; if (T.save !== undefined) { const need = clamp(Rules.save(c, T.save, { poison: T.element === 'poison', element: T.element }).need, 2, 20), r = Dice.d(20); if (r >= need) { n = Math.floor(n / 2); s = ', half for a save (' + r + ' against ' + need + ')'; } else s = ' (save ' + r + ' against ' + need + ')'; }
      const w = Rules.worn(c); if (T.element === 'fire' && w.fireproof || T.element === 'poison' && w.noPoison) { n = T.element === 'poison' ? 0 : Math.floor(n / 2); s += ', warded'; }
      const t = Company.hurt(c, n); lines.push(c.name + ' takes ' + n + s + '.' + (t ? ' ' + t : ''));
    }
    UI.log(lead + T.text, 'bad'); lines.forEach(t => UI.log(t, 'bad')); refresh(); await UI.say(cap(T.name), [lead + T.text, ...lines.map(t => el('p.bad', t))]);
  }
  async function floorTrap() {
    const at = G.x + ',' + G.y, kind = own(X.def.traps || {}, at), f = 'trap:' + X.id + ':' + at, s = G.flags[f]; if (!kind || s === 'off') return false; if (s === 'found') { UI.log('You step round the ' + TRAPS[kind].name + '.', 'dim'); return false; }
    const t = Company.able().filter(c => c.cls === 'T').sort((a, b) => Rules.skills(b).ft - Rules.skills(a).ft)[0]; if (t) { const need = Rules.skills(t).ft, r = Dice.d(100); if (r <= need) { G.flags[f] = 'found'; UI.log(t.name + ' throws out an arm. A ' + TRAPS[kind].name + ', just there (rolled ' + r + ', needed ' + need + ' or less). It is marked now.', 'good'); gather(); paint(); Survey.touch(); return false; } }
    G.flags[f] = 'off'; Survey.touch(); await spring(kind); return downCheck();
  }
  /* nobody left standing: the end of this company, unless somebody can still get up */
  async function downCheck() { if (Company.able().length) return false; await fallen(); return true; }

  /* ----- search ----- */
  async function search() {
    await flow(async () => {
      pass(10); if (await downCheck()) return; let found = 0; const able = Company.able(), cells = [[0, 0], ...DIRS].map(([a, b]) => [G.x + a, G.y + b]);
      for (const [x, y] of cells) {
        if (X.at(x, y) === 'S') { const h = able.find(c => Dice.d(6) <= (c.race === 'elf' || c.race === 'halfelf' ? 2 : 1)); if (h) { found++; UI.log(h.name + ' finds a hidden door to the ' + DIR_NAMES[DIRS.findIndex(d => d[0] === x - G.x && d[1] === y - G.y)] + '.', 'good'); setCell(x, y, 'D'); } }
        const at = x + ',' + y, kind = own(X.def.traps || {}, at), f = 'trap:' + X.id + ':' + at; if (!kind || G.flags[f] === 'off') continue;
        if (!G.flags[f]) { const h = able.find(c => (c.cls === 'T' && Dice.d(100) <= Rules.skills(c).ft) || Dice.d(6) <= (c.race === 'dwarf' ? 3 : c.race === 'gnome' ? 2 : 1)); if (!h) continue; found++; G.flags[f] = 'found'; UI.log(h.name + ' finds a ' + TRAPS[kind].name + (x === G.x && y === G.y ? ' underfoot' : ' to the ' + DIR_NAMES[DIRS.findIndex(d => d[0] === x - G.x && d[1] === y - G.y)]) + '. It is marked, and can be stepped round.', 'good'); }
        const t = able.filter(c => c.cls === 'T').sort((a, b) => Rules.skills(b).ft - Rules.skills(a).ft)[0], mark = 'disarm:' + X.id + ':' + at + ':' + (t && t.uid); if (t && !(G.flags[mark] >= t.lvl)) { const need = Rules.skills(t).ft, r = Dice.d(100); G.flags[mark] = t.lvl; if (r <= need) { G.flags[f] = 'off'; UI.log(t.name + ' takes the ' + TRAPS[kind].name + ' apart (rolled ' + r + ', needed ' + need + ' or less).', 'good'); } else UI.log(t.name + ' cannot disarm it (rolled ' + r + ', needed ' + need + ' or less).', 'dim'); }
      }
      if (!found) UI.log('Ten minutes with fingers in the cracks. Nothing.', 'dim'); gather(); paint(); reveal(); Survey.touch();
    });
  }

  /* ----- a locked door ----- */
  async function lock(x, y) {
    const text = X.def.lockText || 'The door is locked.', me = X, id = X.id + ':' + x + ',' + y;
    const open = t => { setCell(x, y, 'D'); UI.log(t, 'good'); paint(); refresh(); };
    for (;;) {
      const key = X.def.keyItem && Company.carries(X.def.keyItem), t = Company.able().filter(c => c.cls === 'T').sort((a, b) => Rules.skills(b).ol - Rules.skills(a).ol)[0], strong = Company.able().sort((a, b) => Rules.strOf(b).doors - Rules.strOf(a).doors)[0], mage = Company.able().find(c => Company.copies(c, 'knock')), scroll = Company.able().find(c => c.inv.includes('scroll:knock') && Rules.canUse(c, 'scroll:knock') === true), tried = t && G.flags['pick:' + id + ':' + t.uid] >= t.lvl;
      const v = await UI.ask('A locked door', text, [key ? { id: 'key', label: 'Use ' + itemName(X.def.keyItem), note: key.name + ' has it.', primary: true } : null, t ? { id: 'pick', label: t.name + ' picks the lock', note: 'Open Locks ' + Rules.skills(t).ol + '%. Ten minutes.', why: tried ? t.name + ' has had a try at this one already. Another needs another level.' : '' } : null, strong ? { id: 'force', label: strong.name + ' forces it', note: Rules.strOf(strong).doors + ' or less on a d20. Ten minutes, and noisy.' } : null, mage ? { id: 'knock', label: mage.name + ' casts Knock', note: 'Spends the ready copy. ' + Company.copies(mage, 'knock') + ' ready.' } : null, scroll ? { id: 'scroll', label: scroll.name + ' reads a scroll of Knock', note: 'Spends the scroll.' } : null, { id: 'leave', label: 'Leave it' }], { cancel: 'leave', main: key ? undefined : null, panel: 'lock' });
      if (v === 'leave') return;
      if (v === 'key') { open(cap(itemName(X.def.keyItem)) + ' turns. The door is open.'); return; }
      if (v === 'knock' || v === 'scroll') { const c = v === 'knock' ? mage : scroll; UI.log(c.name + ' knocks once, on nothing. The bolt draws itself.', 'magic'); await Rites.knock(x, y); if (X !== me) return;
        /* the spell is spent and the door opened in one go, so nothing can come between the two */
        if (v === 'knock') { if (!--c.mem.knock) delete c.mem.knock; } else c.inv.splice(c.inv.indexOf('scroll:knock'), 1); open('The door is open.'); return; }
      pass(10); if (await downCheck()) return;
      if (v === 'pick') { const need = Rules.skills(t).ol, r = Dice.d(100); G.flags['pick:' + id + ':' + t.uid] = t.lvl; if (r <= need) { open(t.name + ' has it open (rolled ' + r + ', needed ' + need + ' or less).'); return; } UI.log(t.name + ' cannot find the pins (rolled ' + r + ', needed ' + need + ' or less).', 'bad'); hud(); continue; }
      const need = Rules.strOf(strong).doors, r = Dice.d(20); if (r <= need) { open(strong.name + ' puts a shoulder to it and the frame gives (rolled ' + r + ', needed ' + need + ' or less).'); return; }
      UI.log(strong.name + ' bounces off (rolled ' + r + ', needed ' + need + ' or less). That was loud.', 'bad'); hud(); if (X.def.wander && Dice.chance(.25)) { await prowl('Somebody heard that.'); return; } if (X !== me) return;
    }
  }

  /* ----- wandering bands ----- */
  function drawFrom(table, fits) { const l = (table || []).filter(q => q && Array.isArray(q.mons) && q.mons.every(([m]) => own(MONSTERS, m)) && (!fits || fits(q))); let t = l.reduce((s, q) => s + (+q.w || 1), 0) * Dice.random(); for (const q of l) { t -= +q.w || 1; if (t <= 0) return q; } return l[l.length - 1] || null; }
  async function prowl(line) {
    const tried = new Set(); for (let i = 0; i < 6; i++) { const q = drawFrom(X.def.wander && X.def.wander.table, z => !tried.has(z)); if (!q) return false; tried.add(q); const b = Watch.wander(q.mons); if (!b) continue; X.bands.push(b); hud(); if (line) UI.log(line, 'bad'); paint(); const s = Watch.surprise(b); await battle(b, { adv: s.us && !s.them ? 'them' : s.them && !s.us ? 'us' : null, wander: true }); return true; }
    return false;
  }
  async function wander(me) { const w = X.def.wander; if (!w || !(w.p > 0) || Dice.random() >= w.p) return; if (X === me) await prowl(''); }

  /* ================= battle, from here and back ================= */
  /* b: a band {key, ev, list} · o: { adv: 'us' | 'them' | null, hidden: hero id, met, ambush, wander } */
  async function battle(b, o = {}) {
    const me = X, e = b.ev || {}; Bestiary.meet(b.list.map(m => m.id));
    if (o.met && e.text && !o.told) UI.log(e.text); // the moment they look round
    if (!o.met) await UI.ask(o.ambush ? 'Ambush' : o.wander ? 'Company' : o.adv === 'us' ? 'You are on them' : 'They have seen you', [e.text && !o.wander ? el('p.pre', e.text) : null, el('p', cap(Watch.names(b)) + '.'), o.adv === 'them' ? el('p.bad', 'You are caught out. They have the first round.') : o.adv === 'us' ? el('p.good', 'You have the first round.') : null].filter(Boolean), [{ id: 'fight', label: 'Fight', primary: true, icon: 'sword' }], { art: Bestiary.cards(b.list), clear: true, required: true, panel: 'encounter', safe: 'ok' });
    mode('battle'); const r = await Combat.start({ foes: b.list, arena: e.arena || X.def.arena, night: X.def.outdoor && Clock.night(G.time), adv: o.adv, hidden: o.hidden, gold: e.gold || 0, items: e.items || [], place: X.def.name }); if (!r) return null;
    if (r.result === 'lose') { await fallen(); return r; }
    mode('local'); UI.turnover();
    if (r.result === 'win') { Watch.clear(b); if (e.quest) Campaign.deed(e.quest); if (b.key && !(e.t === 'enc' && o.wander)) Journal.cleared(b); gather(); }
    else { b.shy = true; b.alert = true; b.calm = false; if (!b.key) X.bands = X.bands.filter(q => q !== b); if (X.prev && !Watch.on(X.prev.x, X.prev.y)) { G.x = X.prev.x; G.y = X.prev.y; X.prev = null; } }
    reveal(); paint(); refresh(); if (r.result === 'win' && b.key) autosave(); void me; return r;
  }
  async function fallen() {
    if (UI.at !== 'game') return; const m = MODULES[G.module]; Combat.stop();
    for (;;) { const any = slots().some(s => s.game); const v = await UI.ask('The company has fallen', m.lose || 'Nobody comes back.', [{ id: 'load', label: 'Load a save', icon: 'load', why: any ? '' : 'There is no save to load.' }, { id: 'title', label: 'Return to the title', icon: 'quit' }], { required: true, main: null, panel: 'fallen' }); if (v === 'title') { title(); return; } await Desk.load(); if (!G || Company.able().length) return; }
  }

  /* ================= doors out ================= */
  async function gate() {
    const e = X.def.exit; if (!e || !MAPS[e[0]]) return UI.say('The gate', 'Barred, and nobody about to unbar it.');
    const safe = X.def.safe, v = await UI.ask('The gate', (safe ? 'Beyond it is ' : 'Outside is ') + MAPS[e[0]].name + '. It is ' + Clock.hhmm(G.time) + (Clock.night(G.time) ? ', and dark. Fewer things to see you, and more of them looking.' : '.'), [{ id: 'go', label: 'Leave', primary: true, icon: 'travel' }, { id: 'stay', label: 'Stay' }], { cancel: 'stay', focus: 'stay', panel: 'gate', width: '27rem' });
    if (v === 'go') changeMap(e[0], e[1], e[2], 2);
  }
  function changeMap(id, x, y, dir) {
    const first = !own(G.seen, id), from = X && X.def.name; G.map = id; G.x = x; G.y = y; if (Number.isInteger(dir)) G.dir = dir; enter({ from });
    const d = MAPS[id], told = UI.$('log').lastElementChild; if (!told || told.textContent !== d.name + '.') UI.log(d.name + '.', 'head'); if (first && !d.safe) Journal.note('Entered ' + d.name + ' for the first time.', 'place'); const i = X.room; if (i >= 0 && !d.outdoor && d.rooms) { X.room = -1; room(); } autosave(); refresh();
  }

  /* ================= title ================= */
  function title() {
    G = null; X = null; Combat.stop(); UI.closeAll(); View3D.clear(); stageNote(''); UI.screen('title'); const n = newest(), any = slots().some(s => s.game), box = UI.wipe($('titlemenu')), add = (label, act, run, o = {}) => box.append(UI.button(label, run, { act, ...o }));
    add('New Game', 'new-game', () => Campaign.chooser(), { primary: true }); add('Continue', 'continue', () => { const s = newest(); if (!s) return; if (s.problem) Desk.stuck(s); else { const why = load(s.slot); if (why) setNote(why); } }, { disabled: !n, note: n ? n.meta.leader + ', ' + n.meta.where + ', ' + n.meta.when : 'No journey yet' });
    add('Load Game', 'load', () => Desk.load(), { disabled: !any }); add('Library', 'library', () => Library.show()); add('How to Play', 'help', () => Desk.help());
    const p = Exchange.problems.length, bad = slots().filter(s => s.error).length; setNote(p ? countText(p, 'stored campaign') + ' could not be opened. The Library says why.' : bad ? countText(bad, 'save') + ' could not be read.' + (any ? ' The rest are fine.' : '') : ''); box.querySelector('button').focus({ preventScroll: true }); embers();
  }
  const setNote = t => UI.setText($('titlenote'), t);
  /* embers drift up while the title is showing, and only then */
  function embers() {
    const c = $('embers'), g = c.getContext('2d'); let w, h, last = 0; const calm = UI.calm(), size = () => { w = c.width = innerWidth; h = c.height = innerHeight; }; size(); const L = Array.from({ length: calm ? 26 : 70 }, () => ({ x: whim(), y: whim(), v: .02 + whim() * .05, r: .6 + whim() * 1.9, s: whim() * 9 }));
    const draw = t => { if (UI.at !== 'title') return; if (w !== innerWidth || h !== innerHeight) size(); const dt = Math.min(.1, (t - last) / 1000 || 0); last = t; g.clearRect(0, 0, w, h); for (const p of L) { if (!calm) { p.y -= p.v * dt; p.x += Math.sin(t / 1400 + p.s) * dt * .012; if (p.y < -.03) { p.y = 1.03; p.x = whim(); } } const a = clamp(p.y * 1.2, 0, .9) * (.6 + .4 * Math.sin(t / 260 + p.s)); g.fillStyle = 'rgba(255,' + (120 + p.s * 10 | 0) + ',50,' + a.toFixed(3) + ')'; g.beginPath(); g.arc(p.x * w, p.y * h, p.r, 0, 7); g.fill(); } if (!calm) requestAnimationFrame(draw); }; requestAnimationFrame(draw);
  }

  const inTown = () => !!G && !!X && !X.wild && !!MAPS[G.map].safe;
  const whereText = () => (X && X.wild ? X.def.name + ', ' + Over.describe() : MAPS[G.map].name + ', facing ' + DIR_NAMES[G.dir]);

  /* ================= commands: keys, buttons, pads and Help all read these ================= */
  function commands() {
    const still = () => (free() ? true : 'In a moment.'), walk = (id, label, icon, keys, help) => ({ id, label, icon, keys, in: ['local'], hold: true, run: how => move(id, how), help });
    /* a key pressed during the short glide of a step still counts, once the step has landed */
    const soon = f => () => { if (free()) { f(); return; } const me = X; if (me && me.moving) { const t = setInterval(() => { if (X !== me || UI.deep) { clearInterval(t); return; } if (free()) { clearInterval(t); f(); } else if (!me.moving) clearInterval(t); }, 20); } };
    const pane = (id, label, icon, key, f, help) => ({ id, label, icon, keys: [key], in: ['local', 'wild'], bar: true, run: soon(f), help });
    UI.define([
      walk('forward', 'Forward', 'forward', ['w', 'arrowup'], 'Into a service door or a gate, goes in'), walk('back', 'Back', 'back', ['s', 'arrowdown']), walk('left', 'Turn left', 'left', ['a', 'arrowleft'], 'A quarter turn; takes no time'), walk('right', 'Turn right', 'right', ['d', 'arrowright'], 'A quarter turn; takes no time'), walk('sideleft', 'Sidestep left', 'sideleft', ['q']), walk('sideright', 'Sidestep right', 'sideright', ['e']),
      { id: 'search', label: 'Search', icon: 'search', keys: ['f'], in: ['local'], bar: true, show: () => !MAPS[G.map].safe, run: soon(search), help: 'Ten minutes looking for hidden doors and traps on the squares around you' },
      { id: 'pickup', label: 'Pick up', icon: 'bag', keys: ['g'], in: ['local', 'wild'], bar: true, show: () => !!X && Company.ground().length > 0, can: still, run: () => flow(pile), help: 'Take what lies on this square' },
      { id: 'camp', label: 'Camp', icon: 'camp', keys: ['r'], in: ['local', 'wild'], bar: true, run: soon(() => flow(() => Camp.open())), help: 'Choose a rest. In town, the inn' },
      { ...pane('party', 'Party', 'party', 'p', () => {}, 'Show or hide the company'), run: () => Drawer.toggle() }, pane('map', 'Map', 'map', 'm', () => Survey.open(), 'Everything explored so far'), pane('journal', 'Journal', 'journal', 'j', () => Journal.open(), 'Commissions and notes'), pane('bestiary', 'Bestiary', 'bestiary', 'b', () => Bestiary.open(), 'What you have met'), pane('menu', 'Menu', 'menu', 'escape', () => Desk.menu(), 'Save, load, travel, export, help'),
      ...[1, 2, 3, 4, 5, 6].map(n => ({ id: 'hero' + n, name: 'Hero ' + n, label: 'Hero ' + n, icon: 'status', keys: [String(n)], in: ['local', 'wild', 'battle'], show: () => !!G && !!Company.party()[n - 1], run: () => { if (Combat.active || free()) Sheet.open(Company.party()[n - 1].id); } })),
    ]);
  }

  return { enter, save, load, slots, newest, resume, mend, trouble, snapshot, autosave, lastSaveText, title, paint, scene, cam, hud, refresh, move, stepBack, flow, pass, gain, battle, fallen, changeMap, setCell, gather, groundChanged, takeAll, inTown, whereText, mode, free, stageNote, drawFrom, prowl, downCheck, search, roomAt, reveal, mapLevel, commands, get savedAt() { return savedAt; } };
})();

/* ==================================================================================================
   Camp: one loop for inn, dungeon and wilderness. Nothing here sleeps until it has been asked twice.
   ================================================================================================== */
const Camp = (() => {
  const CURES = ['curelight', 'cureserious', 'curecritical', 'heal'], MOST = { curelight: 8, cureserious: 17, curecritical: 27, heal: 999 };
  const wounded = () => Company.living().filter(c => c.hp < c.maxhp);
  /* where the company would sleep, and what that means */
  function site() {
    if (Game.inTown()) return { kind: 'inn', name: Campaign.serviceName('inn'), each: 1, cost: G.party.length, limit: 60, risk: 0 };
    if (X.wild) { const s = Over.refuge(); if (s && s.bed) return { kind: 'inn', name: s.name, each: s.bed, cost: s.bed * G.party.length, limit: 60, risk: 0, barn: true }; return { kind: 'wild', name: s ? s.name : 'the open country', cost: 0, limit: 14, risk: s ? 0 : Over.risk(480), refuge: !!s }; }
    return { kind: 'field', name: MAPS[G.map].name, cost: 0, limit: 14, risk: X.def.wander ? .35 : 0 };
  }
  const why = s => (!Company.able().length ? 'Nobody is fit to keep watch.' : s.cost > G.gold ? 'A night is ' + gp(s.cost) + ' and the company has ' + gp(G.gold) + '.' : '');
  const until = s => (s.kind === 'inn' ? (Clock.day(G.time) * DAY + 420) - G.time : 480); // the next morning at seven, or eight hours

  /* ready cures: the worst hurt is seen to first, with the largest that is not wasted; one that is refused is not tried again */
  function tend(log) {
    const refused = new Set();
    for (let guard = 0; guard < 200; guard++) {
      const t = wounded().sort((a, b) => (b.maxhp - b.hp) - (a.maxhp - a.hp))[0]; if (!t) return;
      const need = t.maxhp - t.hp, can = []; for (const c of Company.able()) for (const id of CURES) if (Company.copies(c, id) && !refused.has(c.id + id)) can.push({ c, id }); if (!can.length) return;
      const fit = can.filter(q => MOST[q.id] <= need).sort((a, b) => MOST[b.id] - MOST[a.id])[0] || can.sort((a, b) => MOST[a.id] - MOST[b.id])[0], r = Company.cast(fit.c, fit.id, t);
      if (!r.ok) { refused.add(fit.c.id + fit.id); continue; } log.casts++; log.hp += r.healed; UI.log(r.text, r.failed ? 'bad' : '');
    }
  }
  /* one attempt. Returns 'done', 'broken' or 'short'. */
  function attempt(s, log) {
    if (why(s)) return 'short';
    if (s.risk && Dice.random() < s.risk) { Game.pass(60 * Dice.d(6)); return 'broken'; }
    const min = until(s); if (s.kind === 'inn') { G.gold -= s.cost; log.cost += s.cost; }
    Game.pass(min); log.min += min; log.rests++;
    for (const c of Company.party()) {
      if (c.dead) { c.mem = {}; continue; } const was = c.hp, regen = Rules.worn(c).regen > 0;
      Company.mend(c, s.kind === 'inn' ? 3 : 1 + (regen ? 10 : 0)); log.hp += c.hp - was; c.layUsed = false; c.fx = {}; Rules.autofill(c); Rules.ready(c);
    }
    G.march = 0; return 'done';
  }
  const report = (s, log, stop) => [log.rests ? 'Rested ' + (log.rests === 1 ? 'once' : log.rests + ' times') + ' (' + spell(log.min) + ')' : 'No rest completed', log.cost ? gp(log.cost) + ' paid' : '', log.casts ? countText(log.casts, 'cure') + ' cast' : '', countText(log.hp, 'hit point') + ' recovered'].filter(Boolean).join(', ') + '. ' + stop;
  const spell = min => { const all = Math.round(min / 60), d = Math.floor(all / 24), h = all % 24; return [d ? countText(d, 'day') : '', h ? countText(h, 'hour') : ''].filter(Boolean).join(' ') || 'no time'; };
  /* one rest at a time, for as long as this place is the one being played: a night that ends in defeat never gets to say it is over */
  let busy = null; const resting = () => !!X && busy === X;
  async function rest(loop, d) {
    if (resting()) return; const me = busy = X;
    try {
      const s = site(), log = { rests: 0, min: 0, cost: 0, casts: 0, hp: 0 }; let stop = '', broken = false;
      for (;;) {
        const no = why(site()); if (no) { stop = no; break; }
        if (loop) tend(log); const r = attempt(site(), log); if (r === 'broken') { broken = true; stop = 'Disturbed.'; break; } if (!Company.able().length) { stop = 'Nobody is left standing.'; break; }
        const well = Company.party().some(c => c.dead) ? 'The living are well.' : 'Everybody is well.'; if (!loop) { stop = wounded().length ? 'Some wounds are left.' : well; break; } if (!wounded().length) { stop = well; break; } if (log.rests >= s.limit) { stop = 'That is as long as anyone can lie still.'; break; }
      }
      const text = report(s, log, stop); UI.log(text, broken ? 'bad' : 'good'); if (log.rests && (s.kind === 'inn' || s.kind === 'wild' || loop || s.kind === 'field')) Game.autosave();
      if (d && !d.closed) d.close('rested'); Game.refresh(); if (!X.wild) Game.paint(); else Over.paint();
      if (await Game.downCheck()) return;
      if (broken) { UI.log(s.kind === 'wild' ? 'Something is moving beyond the firelight.' : 'You are shaken awake.', 'bad'); if (s.kind === 'wild') await Over.encounter({ camp: true }); else await Game.prowl(''); return; }
      await UI.say(s.kind === 'inn' ? s.name : 'Camp', [text, el('p.mute', Clock.text(G.time) + '. ' + (s.kind === 'inn' ? gp(G.gold) + ' left.' : '')), ...Company.party().map(c => el('p.small', c.name + ': ' + (c.dead ? 'dead' : c.hp + ' of ' + c.maxhp + ' hp' + (Object.keys(c.mem).length ? ', ' + countText(Object.values(c.mem).reduce((a, b) => a + b, 0), 'spell') + ' ready' : ''))))], { panel: 'rested' });
    } finally { if (busy === me) busy = null; }
  }

  /* what a rest would take and give, before anything is spent */
  function facts(s) {
    const cures = Company.able().flatMap(c => CURES.filter(id => Company.copies(c, id)).map(id => Company.copies(c, id) + ' ' + SPELLS[id].name + ' (' + c.name.split(' ')[0] + ')')), danger = s.kind === 'inn' ? 'None. The door has a bolt.' : s.risk ? Math.round(s.risk * 100) + '% that something finds you, each time' : s.refuge ? 'None. Nothing bad happens here.' : 'None that you know of';
    return UI.facts([['Time', s.kind === 'inn' ? 'Until 07:00, ' + spell(until(s)) : 'Eight hours'], ['Price', s.cost ? gp(s.cost) + ' a night, ' + gp(s.each) + ' for each marcher. You have ' + gp(G.gold) : 'Nothing'], ['Danger', danger], ['Healing', (s.kind === 'inn' ? '3 hit points' : '1 hit point') + ' to each of the living, and spells made ready'], ['Until healed', cures.length ? 'Casts first: ' + listText(cures) : 'No cures are ready to cast first. Sleep alone will do it']]);
  }
  function open(o = {}) {
    if (Game.inTown() && !o.inn) { const has = Object.values(X.def.locs || {}).includes('inn'); return has ? UI.ask('Rest', 'Nobody camps in the street here. ' + Campaign.serviceName('inn') + ' has beds.', [{ id: 'go', label: 'Go to the inn', icon: 'bed', primary: true }, { id: 'no', label: 'Not now' }], { cancel: 'no', panel: 'rest', focus: 'no' }).then(v => (v === 'go' ? inn() : null)) : UI.say('Rest', 'There is no inn here.'); }
    after = null; const s = site(), no = why(s), d = UI.open({ title: s.barn ? 'Beds at ' + s.name : 'Make camp', panel: 'rest', width: '32rem', cancel: null, focus: 'cancel', safe: 'cancel', body: d => [el('p.mute', { style: 'margin-bottom:.5rem' }, s.barn ? 'Clean straw over the stable, soup, and a door with a bar on it.' : s.kind === 'wild' && !s.refuge ? 'A fire, a hedge at your back, and somebody awake.' : s.refuge ? s.name + ' is a safe place to sleep.' : 'Blankets on stone, and one of you sitting up with the lantern.'), facts(s)], actions: d => acts(s, no, () => d).concat([{ label: 'Cancel', act: 'cancel', value: null }]) });
    return d.result.then(() => after); // the report, or whatever woke them, belongs to the same stretch of time
  }
  const acts = (s, no, d) => [{ label: 'Rest once', act: 'rest-once', icon: 'bed', why: no, run: () => go(false, d()) }, { label: 'Rest until healed', act: 'rest-until', icon: 'hands', why: no || (wounded().length ? '' : 'Nobody living is hurt.'), run: () => go(true, d()) }];
  let after = null; const go = (loop, d) => { if (resting()) return; after = rest(loop, d); };
  /* the inn: beds, companions, saving. Nobody leaves it without someone who can walk. */
  async function inn() {
    for (;;) {
      after = null; const s = site(), stuck = () => (Company.able().length ? '' : 'Somebody in the company must be able to stand first. See Companions.');
      const d = UI.open({ title: s.name, panel: 'rest', width: '36rem', focus: 'cancel', safe: 'cancel', cancel: x => { const n = stuck(); if (n) UI.note(x, n); else x.close(null); }, body: d => [el('p.mute', { style: 'margin-bottom:.5rem' }, SERVICES.inn.blurb), facts(site()), el('div.options', { style: 'margin-top:.8rem' }, [{ label: 'Companions', note: 'Change who marches, take on somebody new, bring heroes from a file, send them home in one.', act: 'companions', icon: 'party', value: 'party' }, { label: 'Save', note: Game.lastSaveText(), act: 'save', icon: 'save', value: 'save' }].map(a => UI.actionButton(d, a)))], actions: d => acts(site(), why(site()), () => d).concat([{ label: 'Leave', act: 'cancel', why: stuck(), value: null }]) });
      const v = await d.result; if (v === 'party') { await Roster.atInn(); continue; } if (v === 'save') { await Desk.save(); continue; } if (v === 'rested') { await after; if (!G) return; continue; } return;
    }
  }
  return { open, inn, rest, site, tend, attempt, wounded, get busy() { return resting(); } };
})();

/* ==================================================================================================
   Starting up, and the hooks an outside checker may use. They read, import and export; nothing here
   changes a rule, a roll or a reward.
   ================================================================================================== */
window.Emberfall = {
  formatVersion: 1,
  state: () => (G ? copyOf(G) : null),
  inspect: text => Exchange.inspect(text),
  importText: (text, options) => Exchange.importText(text, options || {}),
  exportHeroes: ids => { const l = !ids ? (G ? Company.party() : Campaign.guests) : [].concat(ids).map(id => (G ? G.roster : []).concat(Campaign.guests).find(c => c.id === id || c.uid === id)).filter(Boolean); return Exchange.heroesFile(l); },
  exportCampaign: id => Exchange.exportCampaign(id),
  exportSave: slot => { if (slot == null || slot === '') return G ? Exchange.saveFile(Game.snapshot()) : null; const s = Game.slots().find(q => q.slot === String(slot)); return s && s.game ? Exchange.saveFile(s.game) : null; },
  campaigns: () => Exchange.campaigns().map(c => ({ id: c.id, title: c.title, builtIn: c.builtIn, print: c.print })),
};

document.addEventListener('DOMContentLoaded', () => {
  Library.init(); Exchange.loadLibrary();
  UI.setContext(() => (Combat.active ? Combat.context : X ? (X.flow ? 'told' : X.wild ? 'wild' : 'local') : 'none'));
  Game.commands(); Over.commands(); Combat.commands();
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), heed = () => { View3D.still = calm.matches; }; heed(); if (calm.addEventListener) calm.addEventListener('change', heed);
  View3D.attach(UI.$('stage')); Over.attach(UI.$('overCanvas')); Combat.attach(UI.$('combatCanvas')); Survey.attach(UI.$('minimap')); Drawer.init(); NavPad.init();
  UI.$('hudparty').addEventListener('click', () => { if (G && !UI.deep) Drawer.toggle(); });
  addEventListener('beforeunload', () => UI.letGo());
  Game.title();
});
