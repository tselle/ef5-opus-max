'use strict';
/* Emberfall — the watch: every group standing on a map, one by one. Who is in it, where each stands,
   who can see whom, who is surprised, what is heard through a door, and what guards a chest.
   Counts, faces and places are settled once when the company comes in, and carried into battle. */

const Watch = (() => {
  const GLIMPSE = 9.5, NOTICE = 6.5, SPRING = 1.5;
  const flagOf = (map, k) => map + ':' + k;
  const cleared = k => !!G.flags[flagOf(G.map, k)];

  /* ---------- one creature, one likeness ----------
     The kind settles shape, gear and markings; the seed only height, shade, hair and the way it stands. */
  function likeness(id, seed) {
    const m = MONSTERS[id], f = m.fig || { shape: 'object', tall: 5 }, r = seeded(seed), alone = !!m.leader, k = alone ? 1 : 1 + (r() - .5) * .08, colors = {};
    for (const c in f.colors || {}) { const v = Sculpt.rgb(f.colors[c]), s = alone ? 1 : .8 + r() * .4, w = alone ? 0 : (r() - .5) * .16; colors[c] = [clamp(v[0] * s * (1 + w), 0, 1), clamp(v[1] * s, 0, 1), clamp(v[2] * s * (1 - w), 0, 1)]; }
    return { ...f, tall: (+f.tall || 6) * k, colors, id, seed: alone ? hashText(id) % 9973 : seed % 9973 };
  }
  const member = (id, seed) => { const m = MONSTERS[id], fig = likeness(id, seed), b = Space.body(m); return { id, fig, r: b.r * fig.tall / (b.tall || fig.tall), x: 0, y: 0, fx: 0, fy: 1 }; };
  /* rolls the numbers once: [['orc', '1d4+2'], …] → members, leaders first */
  function roster(mons, seed, rng) {
    const out = []; let n = 0;
    for (const [id, dice] of mons) { if (!own(MONSTERS, id)) continue; const k = Math.max(1, Dice.roll(dice, rng)); for (let i = 0; i < k; i++) out.push(member(id, seed * 31 + n++ * 7919)); }
    return out.sort((a, b) => (MONSTERS[b.id].leader ? 1 : 0) - (MONSTERS[a.id].leader ? 1 : 0));
  }
  /* whoever lives in a place is settled for the whole journey: go away, save, load, come back, and the same ones are there */
  const resident = (mons, id) => { const s = hashText(G.seed + '/' + id); return roster(mons, s, seeded(s)); };
  const openAt = (x, y) => { const c = X.at(x, y); return c !== undefined && !Space.solid(c) && c !== 'D' && c !== '<' && c !== '>'; };
  const passAt = (x, y) => X.at(x, y) === 'D';
  /* furniture, chests and the company itself are kept clear of */
  const keepOut = o => [...X.scene.props.filter(p => !p.air && !p.frame).map(p => ({ x: p.x, y: p.y, r: Math.min(.55, (p.wide || 2) / 20) })), ...X.things.map(t => ({ x: t.x, y: t.y, r: .16 })), { x: G.x + .5, y: G.y + .5, r: o && o.clear || .75 }];
  function place(list, at, seed, o = {}) {
    const bodies = list.map(m => ({ r: m.r })), keep = keepOut(o), open = o.open || openAt; let f = null;
    for (const t of [{ keep }, { keep: keep.slice(-1) }, { keep: keep.slice(-1), pass: passAt, reach: 9 }, { pass: passAt, reach: 14 }]) { f = Space.formation({ open, at, bodies, seed, ...t }); if (f) break; }
    if (!f) return false;
    list.forEach((m, i) => { m.x = f[i].x; m.y = f[i].y; }); return true;
  }
  const face = (m, x, y) => { const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy) || 1; m.fx = dx / d; m.fy = dy / d; };

  /* ---------- everybody on this map ---------- */
  function muster() {
    X.bands = [];
    for (const k in X.def.ev || {}) {
      const e = X.def.ev[k]; if (e.t !== 'enc' || cleared(k)) continue; const at = X.find(k); if (!at) continue;
      const seed = hashText(G.map + k), list = resident(e.mons, flagOf(G.map, k)); if (!list.length) continue;
      if (!place(list, at, seed)) list.forEach((m, i) => { m.x = at.x + .5 + (i % 3 - 1) * .3; m.y = at.y + .5 + ((i / 3 | 0) - 1) * .3; });
      /* at ease they look toward the way in, or at each other */
      const r = seeded(seed), door = nearestDoor(at); list.forEach((m, i) => { const a = i === 0 && door ? Math.atan2(door.y + .5 - m.y, door.x + .5 - m.x) : r() < .5 && list.length > 1 ? Math.atan2(at.y + .5 - m.y, at.x + .5 - m.x) + (r() - .5) : r() * 6.283; m.fx = Math.cos(a); m.fy = Math.sin(a); });
      X.bands.push({ key: k, ev: e, x: at.x, y: at.y, list, hidden: !!e.hidden, calm: false, alert: false, shy: false });
    }
  }
  function nearestDoor(at) { let best = null, d = 99; for (let y = 0; y < X.h; y++) for (let x = 0; x < X.w; x++) if ('D<>'.includes(X.at(x, y))) { const q = Math.hypot(x - at.x, y - at.y); if (q < d) { d = q; best = { x, y }; } } return best; }
  const band = k => X.bands.find(b => b.key === k) || null;
  const live = () => X.bands || [];
  const blocks = (x, y) => Space.opaque(X.at(x, y));
  /* the nearest member with a clear look at the point */
  function nearest(b, x, y) { let best = null; for (const m of b.list) { const d = Math.hypot(m.x - x, m.y - y); if ((!best || d < best.d) && Space.sight(blocks, x, y, m.x, m.y)) best = { d, m }; } return best; }
  const here = () => [G.x + .5, G.y + .5];
  /* the band standing on a square, if any: its anchor, or the ground one of its members needs */
  function on(x, y) { for (const b of live()) { if (b.hidden) continue; if (b.x === x && b.y === y) return b; for (const m of b.list) if (Math.hypot(m.x - x - .5, m.y - y - .5) < m.r / TILE_FT + .3) return b; } return null; }
  /* how far off its nearest figure in sight is, to the nearest five feet */
  const feet = b => { const [x, y] = here(), n = nearest(b, x, y); return n ? Math.max(5, Math.round(n.d * TILE_FT / 5) * 5) : 0; };
  const names = b => { const n = new Map(); for (const m of b.list) n.set(m.id, (n.get(m.id) || 0) + 1); return listText([...n].map(([id, k]) => (MONSTERS[id].leader && k === 1 ? MONSTERS[id].name : countText(k, MONSTERS[id].name.toLowerCase(), pluralName(MONSTERS[id].name).toLowerCase())))); };

  /* ---------- noticing ---------- */
  const lightArmor = c => { const a = c.eq.armor && itemOf(c.eq.armor); return !a || !!a.light; };
  const quiet = () => Company.able().some(c => (c.race === 'elf' || c.race === 'halfling') && lightArmor(c)) && Company.able().every(lightArmor) ? 2 : Company.able().some(c => (c.race === 'elf' || c.race === 'halfling') && lightArmor(c)) ? 1 : 0;
  const ranger = () => Company.able().some(c => c.cls === 'R');
  const ambusher = b => Math.max(0, ...b.list.map(m => (MONSTERS[m.id].traits || {}).ambush || 0));
  /* a d6 for each side. us: the company is caught out. them: the group is. */
  function surprise(b) {
    const heard = b.key && G.flags['heard:' + flagOf(G.map, b.key)] ? 1 : 0;
    const usAt = clamp(2 - (ranger() ? 1 : 0) + ambusher(b) + (b.hidden ? 2 : 0) - heard, 0, 5), themAt = b.hidden || b.alert ? 0 : clamp(2 + quiet() + heard + (+b.ev.surprise || 0), 0, 5);
    const u = Dice.d(6), t = Dice.d(6); return { us: u <= usAt, them: t <= themAt, u, t, usAt, themAt };
  }
  const inView = m => { const [dx, dy] = DIRS[G.dir], ax = m.x - G.x - .5, ay = m.y - G.y - .5, f = ax * dx + ay * dy; return f > -.2 && Math.abs(ax * -dy + ay * dx) <= f * 1.15 + .8; };
  function sighted(b) {
    const f = 'seen:' + flagOf(G.map, b.key); if (!b.key || b.glimpsed) return; b.glimpsed = true;
    if (!G.flags[f]) { G.flags[f] = 1; Survey.touch(); }
    for (const id of new Set(b.list.map(m => m.id))) Bestiary.sight(id);
  }
  /* after a step, a turn or an opened door. Returns true when something was settled here. */
  async function look(o = {}) {
    const [x, y] = here(), near = live().map(b => ({ b, n: nearest(b, x, y) })).filter(q => q.n).sort((p, q) => p.n.d - q.n.d);
    for (const b of live()) if (b.shy) { const q = near.find(z => z.b === b); if (!q || q.n.d > GLIMPSE) b.shy = false; }
    for (const { b, n } of near) {
      if (b.shy) continue;
      if (b.hidden) { if (n.d <= SPRING) { await meet(b, { sprung: true }); return true; } continue; }
      const range = +b.ev.sight || NOTICE;
      if (n.d <= range) {
        if (b.calm) { if (!o.moved) continue; if (await again(b, n)) return true; continue; }
        const s = surprise(b);
        if (s.them && !s.us) { b.calm = true; turnTo(b, false); sighted(b); if (await offer(b, n, o)) return true; continue; }
        await meet(b, { us: s.us && !s.them }); return true;
      }
      if (n.d <= GLIMPSE && !b.glimpsed && inView(n.m)) { sighted(b); UI.log('Ahead, not yet aware of you: ' + names(b) + '.', 'gold'); }
    }
    return false;
  }
  /* still unnoticed, and moving: every step is another chance to be heard */
  async function again(b, n) {
    const at = clamp(3 - quiet() + (n.d < 3 ? 1 : 0), 1, 5), r = Dice.d(6);
    if (r <= at) { b.calm = false; UI.log('A foot scrapes. They look round.', 'bad'); await meet(b, {}); return true; }
    UI.log('They have still not seen you.', 'dim'); return false;
  }
  /* What a group is about when it has noticed nobody. An encounter's own words will do if they only describe a scene. Speech, the company itself
     or a word of sudden change means that they tell the moment of discovery: those are kept for that moment, and a line for the kind of creature stands in. */
  const NOTICED = /[“”"]|\b(you(rs?)?|then|now|had been|just|suddenly|at last|starts?|started|begins?|stops?|stopped|opens?|wakes?|turns?|turning|looks?|looking|watching|gets?|getting|gets? up|all of them stand|steps?|moves|moving|shifts?|shuffles?|comes?|coming|goes|climb\w*|drops?|lets?|puts?|takes?|raises|lifts?|holds? up|rises?|rears|slides?|splits?|leaves?|sort|falls?|lowers?|creaks?|rattles?|beckons|bows|salute|draws?|reach(es)?|jumps?|unbuckled|let go|left off|leans?|leaning|blinks?|whispering|visor|audience|company|patience|noise|quiet)\b/i;
  const AT_EASE = [
    ['wolf dog hound cerberus', 'Asleep in a heap, with one leg running.'], ['snake', 'Coiled, and so still that it might be rope.'], ['bat stirge', 'Hung up by the heels, and folded.'],
    ['lizardman frogman', 'Low talk, mostly hissing, and something being mended.'], ['dragon', 'Asleep, or giving a good account of it. The breath comes and goes like a tide in a cave.'],
    ['undead', 'Quite still, and facing nothing in particular.'], ['demon', 'Bored, by the sound of it, and picking a quarrel with the wall.'], ['devil', 'Reading something over, and in no hurry.'],
    ['vermin', 'Busy with something small that has stopped moving.'], ['ooze', 'Spreading a little, and drawing back, and spreading.'], ['plant', 'Swaying a little, though there is no wind.'],
    ['construct gargoyle', 'Standing exactly as left, with dust on the shoulders.'], ['kobold', 'Small voices, and an argument about whose turn it is.'], ['goblin', 'An argument, in whispers, about who was on watch.'],
    ['orc', 'Eating, and loud about it.'], ['gnoll', 'Eating, and laughing with full mouths.'], ['troll', 'Bones being cracked, one after another, with great attention.'], ['giant', 'A back like a hillside, and some humming.'],
    ['lycanthrope', 'Pacing, up and back, and not looking this way.'], ['elemental', 'Turning slowly on the spot, as a whirlpool does.'], ['elf', 'Low voices, very civil, and nobody meaning a word of it.'],
    ['dwarf', 'Something being counted, twice, under the breath.'], ['witch', 'Low voices, and something being stirred.'], ['animal', 'Dozing, or eating, and upwind.'], ['human', 'Talk in low voices, and backs half turned.'],
    ['reptile magical', 'A meal going on, and no table manners.']].map(([k, t]) => [k.split(' '), t]);
  const candid = b => !!b.ev.text && !NOTICED.test(b.ev.text);
  function atEase(b) {
    if (candid(b)) return b.ev.text; const kinds = new Set(b.list.flatMap(m => { const q = MONSTERS[m.id]; return [q.fig && q.fig.like, ...(q.tags || [])]; }));
    const s = AT_EASE.find(([keys]) => keys.some(k => kinds.has(k))); return s ? s[1] : 'Occupied, and looking the other way.';
  }
  const sneak = () => Company.able().filter(c => c.cls === 'T').sort((a, b) => Rules.skills(b).ms - Rules.skills(a).ms)[0] || null;
  async function offer(b, n, o) {
    const t = sneak(), sk = t && Rules.skills(t), back = o.moved && X.prev && !on(X.prev.x, X.prev.y);
    const v = await UI.ask('They have not seen you', [el('p.pre', atEase(b)), el('p', cap(names(b)) + ', about ' + feet(b) + ' feet away.')].filter(Boolean), [
      { id: 'attack', label: 'Attack', note: 'A free round before they can answer.', primary: true, icon: 'sword' },
      t ? { id: 'creep', label: 'Send ' + t.name.split(' ')[0] + ' creeping up', note: 'Move Silently ' + sk.ms + '%, Hide in Shadows ' + sk.hs + '%.', icon: 'hide' } : null,
      back ? { id: 'back', label: 'Back away', note: 'The way you came, quietly.', icon: 'back' } : null,
      { id: 'hold', label: 'Hold still', note: 'Each further step risks being heard.', icon: 'stop' }], { art: Bestiary.cards(b.list), clear: true, panel: 'watch', focus: 'attack', cancel: 'hold' });
    const told = candid(b); if (v === 'attack') { await Game.battle(b, { adv: 'us', met: true, told }); return true; }
    if (v === 'creep') {
      const r = Dice.d(100), ok = r <= sk.ms;
      if (!ok) { UI.log(t.name + ' turns a loose stone (rolled ' + r + ', needed ' + sk.ms + ' or less).', 'bad'); b.calm = false; turnTo(b, true); Game.paint(); await Game.battle(b, { met: true, told }); return true; }
      const h = Dice.d(100), hid = h <= sk.hs; UI.log(t.name + ' goes forward without a sound (rolled ' + r + ', needed ' + sk.ms + ' or less)' + (hid ? ' and into the shadows behind them (rolled ' + h + ', needed ' + sk.hs + ' or less).' : ', but finds no shadow to hide in (rolled ' + h + ', needed ' + sk.hs + ' or less).'), 'good');
      await Game.battle(b, { adv: 'us', hidden: hid ? t.id : null, met: true, told }); return true;
    }
    if (v === 'back') { await Game.stepBack(); UI.log('You go back the way you came. Nobody stirs.', 'dim'); return true; }
    UI.log('You stand very still.', 'dim'); return false;
  }

  /* ---------- meeting them ---------- */
  function turnTo(b, aware) { if (aware) { b.alert = true; b.list.forEach(m => face(m, G.x + .5, G.y + .5)); } }
  /* the company faces the nearest of them before anything is said */
  function faceBand(b) {
    const [x, y] = here(), n = nearest(b, x, y) || { m: b.list[0] }, dx = n.m.x - x, dy = n.m.y - y, d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
    if (!inView(n.m) && d !== G.dir) { G.dir = d; Game.hud(); }
  }
  async function meet(b, o = {}) {
    const ambush = b.hidden; b.hidden = false; b.calm = false; faceBand(b); turnTo(b, true); sighted(b);
    Game.paint(); let adv = o.us ? 'them' : null;
    if (ambush) { const s = surprise({ ...b, hidden: true }); adv = s.us ? 'them' : null; }
    await Game.battle(b, { adv, ambush, contact: o.contact });
  }
  /* walked right up to them */
  const contact = async b => { if (b.calm) { await Game.battle(b, { adv: 'us' }); return; } const s = b.shy ? { us: false, them: false } : surprise(b); b.shy = false; if (s.them && !s.us) { faceBand(b); sighted(b); await Game.battle(b, { adv: 'us' }); return; } await meet(b, { us: s.us && !s.them, contact: true }); };
  function clear(b) { X.bands = X.bands.filter(q => q !== b); if (b.key) G.flags[flagOf(G.map, b.key)] = 1; }
  /* a live group named as its guard, or one near enough to see hands on the lid */
  function guards(k, x, y) {
    const e = X.def.ev[k], named = e && e.guard && band(e.guard); if (named) return named;
    let best = null; for (const b of live()) { const n = nearest(b, x + .5, y + .5); if (n && n.d <= (b.hidden ? SPRING * 2 : NOTICE) && (!best || n.d < best.d)) best = { b, d: n.d }; } return best && best.b;
  }

  /* ---------- a band that comes along the passage ---------- */
  /* finds them room in plain view, straight ahead if it can. Returns null when there is none. */
  function wander(mons) {
    const seed = Dice.random() * 1e6 | 0, list = roster(mons, seed), sees = (x, y) => openAt(x, y) && Space.sight(blocks, G.x + .5, G.y + .5, x + .5, y + .5) && !on(x, y); if (!list.length) return null;
    const need = Math.max(...list.map(m => Space.body(MONSTERS[m.id]).h));
    for (const t of [0, 1, 3, 2]) { const d = (G.dir + t) % 4, [dx, dy] = DIRS[d], [px, py] = [-dy, dx];
      const front = (x, y) => { const f = (x - G.x) * dx + (y - G.y) * dy, s = Math.abs((x - G.x) * px + (y - G.y) * py); return f >= 1 && f <= 6 && s <= f + 1 && sees(x, y); };
      for (const f of [3, 4, 2, 5]) for (const s of [0, 1, -1]) { const x = G.x + dx * f + px * s, y = G.y + dy * f + py * s; if (!front(x, y)) continue; if (!X.def.outdoor && X.scene.ceil[y * X.w + x] < need) continue; if (place(list, { x, y }, seed, { open: front, clear: 1.1 })) { G.dir = d; const b = { key: null, ev: {}, x, y, list, hidden: false, calm: false, alert: false }; turnTo(b, true); return b; } }
    }
    return null;
  }

  /* ---------- ears ---------- */
  const SOUNDS = [['dragon', 'a slow bellows, in and out, and something that might be coins sliding'], ['undead', 'a dry shuffling, and no breathing at all'], ['demon', 'someone laughing at nothing, then stopping'], ['devil', 'someone laughing at nothing, then stopping'], ['spider', 'a whisper like silk pulled over stone'], ['vermin', 'a scratching with too many feet in it'], ['ooze', 'something wet, unhurried'], ['plant', 'something wet, unhurried'], ['construct', 'stone moving on stone, once'], ['kobold', 'small voices, quarrelling'], ['goblin', 'voices arguing over whose turn it is'], ['orc', 'rough voices, and a whetstone'], ['gnoll', 'a yapping sort of laughter'], ['giant', 'a tread that shakes grit from the lintel'], ['troll', 'somebody cracking bones, and humming'], ['lycanthrope', 'claws on flagstone, pacing'], ['elemental', 'a roaring with no fire in it'], ['beast', 'something large, breathing through its nose'], ['witch', 'a woman singing, very low'], ['human', 'men talking quietly']];
  function clue(b) { const tags = new Set(b.list.flatMap(m => MONSTERS[m.id].tags || [])); const s = SOUNDS.find(q => tags.has(q[0])); return s ? s[1] : 'something moving about'; }
  /* a thief beside a closed door, once for each door on each visit */
  function listen() {
    const t = Company.able().filter(c => c.cls === 'T').sort((a, b) => Rules.skills(b).hn - Rules.skills(a).hn)[0]; if (!t) return;
    DIRS.forEach(([dx, dy]) => {
      const x = G.x + dx, y = G.y + dy, c = X.at(x, y), id = x + ',' + y; if ((c !== 'D' && c !== 'L') || X.listened.has(id)) return; X.listened.add(id);
      const need = Rules.skills(t).hn, r = Dice.d(100); if (r > need) return;
      const seen = new Set([id]), q = [[x, y, 0]]; seen.add(G.x + ',' + G.y);
      while (q.length) { const [a, b, d] = q.shift(); if (d > 9) continue; for (const [p, z] of DIRS) { const u = a + p, v = b + z, k = u + ',' + v, w = X.at(u, v); if (seen.has(k) || w === undefined || Space.opaque(w)) continue; seen.add(k); q.push([u, v, d + 1]); } }
      const b = live().find(n => n.list.some(m => seen.has(Math.floor(m.x) + ',' + Math.floor(m.y)))); if (!b || b.glimpsed) return;
      const f = 'heard:' + flagOf(G.map, b.key); if (!G.flags[f]) G.flags[f] = 1;
      UI.log(t.name + ' listens at the door to the ' + DIR_NAMES[DIRS.findIndex(z => z[0] === dx && z[1] === dy)] + ': ' + clue(b) + '.', 'gold');
    });
  }

  /* everybody the eye could meet, for the painter */
  const actors = () => live().filter(b => !b.hidden).flatMap(b => b.list.map(m => ({ fig: m.fig, x: m.x, y: m.y, fx: m.fx, fy: m.fy, r: m.r, band: b })));
  const marks = () => live().filter(b => b.key && !b.hidden && G.flags['seen:' + flagOf(G.map, b.key)]);
  return { muster, look, contact, meet, clear, band, on, guards, wander, listen, actors, marks, names, feet, roster, resident, member, likeness, nearest, live, place, face, turnTo, faceBand, sighted, surprise, clue, inView, GLIMPSE, NOTICE };
})();
