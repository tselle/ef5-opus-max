'use strict';
/* Emberfall — rules of play.
   Dice, races, classes, saving throws, spell slots, thief skills, creation and advancement.
   Nothing here draws, listens or stores. Every number is worked out from the hero record and
   what that hero is wearing at the moment of asking, so a sheet can never go stale. */

/* ---------- small helpers shared by every script ---------- */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const own = (o, k) => (o != null && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
const signed = n => (n < 0 ? '−' + -n : '+' + n);
const copyOf = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const dict = () => Object.create(null);
const commas = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const listText = (a, joiner = 'and') => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + joiner + ' ' + a[a.length - 1]);
const countText = (n, word, many) => n + ' ' + (n === 1 ? word : many || word + 's');
const withArticle = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
function pluralName(name) {
  if (/(?:sheep|folk|men|kin|brood|swarm|spawn)$/i.test(name)) return name;
  if (/ of | the /.test(name)) return name.replace(/^(\S+)/, w => pluralName(w));
  if (/man$/.test(name)) return name.slice(0, -2) + 'en';
  if (/wolf$/i.test(name)) return name.slice(0, -1) + 'ves';
  if (/(?:thief|leaf)$/i.test(name)) return name.slice(0, -1) + 'ves';
  if (/[^aeiou]y$/.test(name)) return name.slice(0, -1) + 'ies';
  if (/(?:s|x|ch|sh)$/.test(name)) return name + 'es';
  if (/mouse$/i.test(name)) return name.slice(0, -5) + 'mice';
  return name + 's';
}

/* ---------- dice ---------- */
/* Play rolls go through Dice; content generation uses its own seeded streams (seeded()).
   Checks can pin the source with Dice.use(fn). */
const Dice = (() => {
  let source = Math.random;
  const parse = v => {
    if (typeof v === 'number') return Number.isInteger(v) ? { n: 0, s: 0, k: v } : null;
    if (typeof v !== 'string') return null;
    if (/^\d{1,6}$/.test(v)) return { n: 0, s: 0, k: +v };
    const m = /^(\d{1,2})d(\d{1,3})(?:([+-])(\d{1,4}))?$/.exec(v);
    if (!m) return null;
    const n = +m[1], s = +m[2];
    if (n < 1 || n > 99 || s < 1 || s > 100) return null;
    return { n, s, k: m[3] ? (m[3] === '-' ? -m[4] : +m[4]) : 0 };
  };
  const api = {
    use(fn) { source = fn || Math.random; },
    random: () => source(),
    d: n => 1 + Math.floor(source() * n),
    chance: p => source() < p,
    pick: a => a[Math.floor(source() * a.length)],
    parse,
    valid: v => parse(v) !== null,
    roll(v, rng) {
      const p = parse(v); if (!p) return 0;
      let t = p.k; const r = rng || source;
      for (let i = 0; i < p.n; i++) t += 1 + Math.floor(r() * p.s);
      return Math.max(0, t);
    },
    max: v => { const p = parse(v); return p ? Math.max(0, p.n * p.s + p.k) : 0; },
    min: v => { const p = parse(v); return p ? Math.max(0, p.n + p.k) : 0; },
    avg: v => { const p = parse(v); return p ? Math.max(0, p.n * (p.s + 1) / 2 + p.k) : 0; },
    /* n copies of the same dice, as text: times('1d6+1', 2) = '2d6+2' */
    times(v, m) {
      const p = parse(v); if (!p) return v;
      if (!p.n) return p.k * m;
      const k = p.k * m; return p.n * m + 'd' + p.s + (k ? (k > 0 ? '+' : '') + k : '');
    },
  };
  return api;
})();

/* Mulberry32: the fixed 32-bit generator behind all generated content and all decoration. */
function seeded(seed) {
  let a = seed | 0;
  const r = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = n => Math.floor(r() * n);
  r.range = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  r.chance = p => r() < p;
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.shuffle = arr => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  r.weighted = (arr, w) => { let t = 0; for (const x of arr) t += w(x); let k = r() * t; for (const x of arr) { k -= w(x); if (k < 0) return x; } return arr[arr.length - 1]; };
  return r;
}
/* Embers, motes, sparks and dust: small change that no rule ever looks at, kept apart from the dice. */
const whim = seeded(90210);
function hashText(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }

/* ---------- physical space ----------
   One local square is ten feet. Bodies are measured in feet; places on a map in squares, centers at .5.
   Generation, the watch, the viewport and the checks all ask this one solver where a band stands. */
const TILE_FT = 10, EYE_FT = 5.5;
const Space = (() => {
  /* floor a posed body covers (a radius), as a share of its height; long low things cover more of it */
  const GIRTH = { humanoid: .345, quadruped: .9, centipede: 2.1, spider: 1.21, insect: 1.2, bird: .8, plant: .62, blob: .88, cube: .7, serpent: .66, worm: 1.12, orb: .56, hydra: .88, dragon: .78, elemental: .55, object: .74 };
  const LIKE = { rat: 1.96, crocodile: 3.4, basilisk: 1.68, elephant: .95, rhino: .97, lion: 1.02, bear: .92, owlbear: .72, horse: .72, wolfrider: .7, landshark: .97, chimera: .96, bull: 1, manticore: .7, crawler: 1.68, tyrantlizard: .82, spiderkin: .8, mantis: .72, scorpion: 1.45, stagbeetle: 1.46, ant: .95, wasp: .95, bladewoman: .69, salamander: .42, vine: 1.05,
    treant: .41, cerberus: .88, wisp: .6, bat: .76, stirge: .8, aboleth: 1.34, hawk: 1.32, golem: .4, eyes: .58, sword: .22, earth: .44, magma: .45, dwarf: .46, minotaur: .4, ogre: .38, orc: .37, hulk: .38, ape: .37, troll: .36, shambler: .36, giant: .37, bugbear: .35 };
  const LONG = ['spear', 'halberd', 'twohander', 'trident', 'staff'];
  function body(m) {
    const f = (m && m.fig) || {}, tall = clamp(+f.tall || 6, .3, 60), gear = Array.isArray(f.gear) ? f.gear : [];
    let k = (typeof f.like === 'string' && own(LIKE, f.like)) || own(GIRTH, f.shape) || .27;
    if (f.shape === 'humanoid') { if (gear.includes('wings')) k *= 1.42; if (gear.some(g => LONG.includes(g))) k *= 1.06; if (gear.includes('shield')) k *= 1.04; }
    if (f.shape === 'dragon' && f.like === 'crawler') k = 1.3;
    const hover = clamp(+f.hover || 0, 0, 30);
    return { r: Math.max(.7, tall * k), h: tall * (gear.some(g => LONG.includes(g)) ? 1.2 : gear.some(g => g === 'horns' || g === 'crown' || g === 'hat' || g === 'kettle' || g === 'wings' || g === 'helm') ? 1.11 : 1.04) + hover, tall, hover };
  }
  /* what stops a foot, and what stops an eye, on a local map */
  const solid = ch => ch === undefined || '#HBTFSLG'.includes(ch) || (ch >= '1' && ch <= '9');
  const opaque = ch => ch === undefined || '#HBSLDG'.includes(ch) || (ch >= '1' && ch <= '9');

  /* a straight look from one point to another. The squares at either end never block it, so a doorway can be
     looked out of; a gap where only two corners touch is no gap. */
  function sight(blocks, ax, ay, bx, by) {
    let x = Math.floor(ax), y = Math.floor(ay);
    const X = Math.floor(bx), Y = Math.floor(by), dx = bx - ax, dy = by - ay, sx = Math.sign(dx), sy = Math.sign(dy);
    const tdx = sx ? Math.abs(1 / dx) : Infinity, tdy = sy ? Math.abs(1 / dy) : Infinity;
    let tx = sx ? (sx > 0 ? x + 1 - ax : ax - x) * tdx : Infinity, ty = sy ? (sy > 0 ? y + 1 - ay : ay - y) * tdy : Infinity;
    for (let n = 0; n < 500 && (x !== X || y !== Y); n++) {
      if (Math.abs(tx - ty) < 1e-6) {
        if (blocks(x + sx, y) && blocks(x, y + sy)) return false;
        x += sx; y += sy; tx += tdx; ty += tdy;
      } else if (tx < ty) { x += sx; tx += tdx; } else { y += sy; ty += tdy; }
      if (x === X && y === Y) return true;
      if (blocks(x, y)) return false;
    }
    return true;
  }

  const rectGap = (px, py, cx, cy) => Math.hypot(Math.max(cx - px, 0, px - cx - 1), Math.max(cy - py, 0, py - cy - 1));
  /* Where each member of a band stands. open(x, y): a body may stand here. pass(x, y): feet may cross it (a door).
     bodies: [{r}] in feet, the leader first. keep: circles to stay out of, [{x, y, r}] in squares.
     view: where somebody stands to look at them; then they spread rather than hide behind each other, and the
     short ones (bodies: [{r, h}]) come forward. Returns [{x, y}] in the same order, or null when they cannot all
     fit without touching. */
  function formation({ open, pass, at, bodies, seed = 1, reach = 5, keep = [], view = null }) {
    const key = (x, y) => y * 1000 + x, steps = new Map([[key(at.x, at.y), 0]]), cells = [], q = [[at.x, at.y]];
    if (!open(at.x, at.y)) return null;
    while (q.length) {
      const [x, y] = q.shift(), d = steps.get(key(x, y));
      if (open(x, y)) cells.push([x, y, d]);
      if (d >= reach) continue;
      for (const [ox, oy] of DIRS) { const k = key(x + ox, y + oy); if (!steps.has(k) && (open(x + ox, y + oy) || (pass && pass(x + ox, y + oy)))) { steps.set(k, d + 1); q.push([x + ox, y + oy]); } }
    }
    const inside = new Set(cells.map(c => key(c[0], c[1]))), walls = [], seen = new Set();
    for (const [x, y] of cells) for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const k = key(x + ox, y + oy); if (!inside.has(k) && !seen.has(k)) { seen.add(k); walls.push([x + ox, y + oy]); } }
    const rng = seeded(seed), cx = at.x + .5, cy = at.y + .5, pts = [], N = 5;
    for (const [x, y] of cells) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const px = x + (i + .5) / N, py = y + (j + .5) / N; let gap = 9;
      for (const w of walls) { const g = rectGap(px, py, w[0], w[1]); if (g < gap) gap = g; }
      for (const k of keep) gap = Math.min(gap, Math.hypot(px - k.x, py - k.y) - k.r);
      pts.push({ x: px, y: py, gap, d: Math.hypot(px - cx, py - cy), j: rng() });
    }
    const mean = bodies.reduce((n, b) => n + (b.h || 6), 0) / (bodies.length || 1), far = view ? Math.hypot(cx - view.x, cy - view.y) : 0;
    const hidden = (p, i, put) => {
      const z = Math.max(.5, Math.hypot(p.x - view.x, p.y - view.y)), a = Math.atan2(p.x - view.x, view.y - p.y), w = r[i] / z, tall = (bodies[i].h || 6) / mean - 1; let n = 0;
      for (const o of put) { const v = o.r / Math.max(.5, Math.hypot(o.x - view.x, o.y - view.y)); n = Math.max(n, Math.min(1, (w + v - Math.abs(a - Math.atan2(o.x - view.x, view.y - o.y))) / (2 * Math.min(w, v)))); }
      return n * 1.5 + (tall > 0 ? Math.max(0, far + .4 - z) * Math.min(1, tall) : Math.max(0, z - far + .4) * -tall);
    };
    const r = bodies.map(b => b.r / TILE_FT), first = bodies.map((_, i) => i), bySize = first.slice().sort((a, b) => r[b] - r[a] || a - b);
    for (const [space, order] of [[.16, first], [.08, bySize], [.03, bySize], [0, bySize]]) {
      const put = []; let ok = true;
      for (const i of order) {
        let best = null, cost = Infinity;
        for (const p of pts) {
          if (p.gap < r[i]) continue;
          let c = p.d + p.j * .45 + (p.gap < r[i] + .1 ? .2 : 0);
          if (c >= cost) continue;
          if (view) { c += hidden(p, i, put); if (c >= cost) continue; }
          let clear = true;
          for (const o of put) if (Math.hypot(o.x - p.x, o.y - p.y) < o.r + r[i] + space) { clear = false; break; }
          if (clear) { best = p; cost = c; }
        }
        if (!best) { ok = false; break; }
        put.push({ i, x: best.x, y: best.y, r: r[i] });
      }
      if (ok) { const out = []; for (const p of put) out[p.i] = { x: p.x, y: p.y }; return out; }
    }
    return null;
  }
  /* the largest roster a list like [['orc','1d4+2'], …] can produce */
  const largest = mons => mons.flatMap(([id, n]) => Array.from({ length: Dice.max(n) }, () => MONSTERS[id]));
  return { body, solid, opaque, sight, formation, largest };
})();

/* ---------- compass and time ---------- */
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const DIR_NAMES = ['north', 'east', 'south', 'west'];
const DAY = 1440;
const Clock = {
  day: t => 1 + Math.floor(t / DAY),
  hour: t => (t % DAY) / 60,
  hhmm: t => { const m = Math.floor(t % DAY); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
  text: t => 'Day ' + Clock.day(t) + ', ' + Clock.hhmm(t),
  night: t => { const h = Clock.hour(t); return h < 5.5 || h >= 20; },
  /* 0 at night, 1 in full day, with an hour or so of dusk and dawn between */
  daylight: t => { const h = Clock.hour(t); return clamp(Math.min((h - 4.8) / 1.7, (20.7 - h) / 1.7), 0, 1); },
};

/* ---------- races, classes, alignments ---------- */
const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const ABILITY_NAMES = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' };
const RACES = {
  human: { name: 'Human', classes: 'FPRMCT', adj: {}, mv: 12, min: [3, 3, 3, 3, 3, 3], max: [18, 18, 18, 18, 18, 18], tall: 5.9, traits: ['Any class, and no ceiling on any of them.'] },
  dwarf: { name: 'Dwarf', classes: 'FCT', adj: { con: 1, cha: -1 }, mv: 10, min: [8, 3, 11, 3, 3, 3], max: [18, 17, 18, 18, 18, 17], tall: 4.3, small: true, traits: ['Hardy: a Constitution bonus on saves against spells, wands and poison.', '+1 to hit orcs and goblin-kind.', 'Giants, ogres and trolls take −4 to hit.', 'Notices floor traps and stonework others miss.'] },
  elf: { name: 'Elf', classes: 'FRMCT', adj: { dex: 1, con: -1 }, mv: 12, min: [3, 6, 7, 8, 3, 8], max: [18, 18, 18, 18, 18, 18], tall: 5.4, traits: ['+1 to hit with bows and with long or short swords.', '90% proof against sleep and charm; ghouls cannot paralyze an elf.', 'Notices secret doors in passing.', 'Moves unheard in light armor.'] },
  gnome: { name: 'Gnome', classes: 'FCT', adj: { int: 1, wis: -1 }, mv: 10, min: [6, 3, 8, 6, 3, 3], max: [18, 18, 18, 18, 18, 18], tall: 3.6, small: true, traits: ['A Constitution bonus on saves against spells and wands.', '+1 to hit kobolds and goblin-kind.', 'Giants, ogres and trolls take −4 to hit.'] },
  halfelf: { name: 'Half-elf', classes: 'FRMCT', adj: {}, mv: 12, min: [3, 6, 6, 4, 3, 3], max: [18, 18, 18, 18, 18, 18], tall: 5.7, traits: ['30% proof against sleep and charm.', 'Notices secret doors in passing.'] },
  halfling: { name: 'Halfling', classes: 'FCT', adj: { dex: 1, str: -1 }, mv: 10, min: [7, 7, 10, 6, 3, 3], max: [18, 18, 18, 18, 17, 18], tall: 3.4, small: true, traits: ['+1 to hit with slings and thrown weapons.', 'A Constitution bonus on saves against spells, wands and poison.', 'Moves unheard in light armor.'] },
};
const CLASSES = {
  F: { name: 'Fighter', group: 'warrior', die: 10, min: { str: 9 }, prime: ['str'], gold: '5d4', aligns: 'LG NG CG LN TN CN LE NE CE', blurb: 'Trained to one family of weapon: +1 to hit, +2 damage and an extra half attack each round with it.' },
  P: { name: 'Paladin', group: 'warrior', die: 10, min: { str: 12, con: 9, wis: 13, cha: 17 }, prime: ['str', 'cha'], gold: '5d4', aligns: 'LG', races: ['human'], blurb: 'Human and lawful good only. +2 on every save, a healing touch once a day, and a presence that throws off evil foes.' },
  R: { name: 'Ranger', group: 'warrior', die: 10, min: { str: 13, dex: 13, con: 14, wis: 14 }, prime: ['str', 'dex', 'wis'], gold: '5d4', aligns: 'LG NG CG', blurb: 'Good only. Knows one enemy too well: +4 to hit and bonus damage against it. Strikes with both hands in light armor.' },
  M: { name: 'Mage', group: 'mage', die: 4, min: { int: 9 }, prime: ['int'], gold: '1d4+1', aligns: 'LG NG CG LN TN CN LE NE CE', blurb: 'Frail, unarmored, and by the middle of the story the most dangerous person in any room.' },
  C: { name: 'Cleric', group: 'priest', die: 8, min: { wis: 9 }, prime: ['wis'], gold: '3d6', aligns: 'LG NG CG LN TN CN LE NE CE', blurb: 'Armor, a blunt weapon and the prayers that keep the others standing. Turns the undead.' },
  T: { name: 'Thief', group: 'rogue', die: 6, min: { dex: 9 }, prime: ['dex'], gold: '2d6', aligns: 'NG CG LN TN CN LE NE CE', blurb: 'Not lawful good. Locks, traps, soft feet, sharp ears, and a knife in the back.' },
};
const ALIGNS = { LG: 'Lawful Good', NG: 'Neutral Good', CG: 'Chaotic Good', LN: 'Lawful Neutral', TN: 'True Neutral', CN: 'Chaotic Neutral', LE: 'Lawful Evil', NE: 'Neutral Evil', CE: 'Chaotic Evil' };
const RANGER_FOES = { goblin: 'Goblin-kind', orc: 'Orcs', kobold: 'Kobolds', undead: 'The undead', giant: 'Giant-kin', troll: 'Trolls' };
const SPEC_WEAPONS = ['longsword', 'broadsword', 'shortsword', 'bastardsword', 'twohander', 'scimitar', 'dagger', 'handaxe', 'battleaxe', 'mace', 'morningstar', 'warhammer', 'flail', 'spear', 'halberd', 'club', 'staff'];
const THIEF_WEAPONS = 'club dagger dart handxbow shortbow sling broadsword longsword shortsword staff throwdagger'.split(' ');
const MAGE_WEAPONS = 'dagger staff dart sling'.split(' ');
const SKILL_NAMES = { ol: 'Open Locks', ft: 'Find/Remove Traps', ms: 'Move Silently', hs: 'Hide in Shadows', hn: 'Hear Noise' };
const SAVE_NAMES = ['Paralysis / Poison / Death', 'Rod / Staff / Wand', 'Petrification / Polymorph', 'Breath Weapon', 'Spell'];
const SAVE_SHORT = ['death', 'wands', 'petrification', 'breath', 'spells'];
const HERO_SLOTS = ['melee', 'missile', 'armor', 'shield', 'ring1', 'ring2', 'cloak', 'boots', 'gloves', 'belt', 'neck', 'charm'];
const SLOT_NAMES = { melee: 'Melee weapon', missile: 'Missile weapon', armor: 'Armor', shield: 'Shield', ring1: 'Ring, left hand', ring2: 'Ring, right hand', cloak: 'Cloak', boots: 'Boots', gloves: 'Gloves', belt: 'Belt', neck: 'Neck', charm: 'Charm' };
const HERO_COLORS = ['#3f6fb5', '#b3303a', '#3f8a4e', '#8a5cc2', '#c98a2b', '#2f8f94', '#a34d7c', '#6d7583', '#7a5230', '#c9c2ad'];

/* ---------- printed tables ---------- */
const XP_TABLE = {
  F: [0, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 750000, 1000000, 1250000, 1500000, 1750000, 2000000, 2250000, 2500000, 2750000, 3000000],
  P: [0, 2250, 4500, 9000, 18000, 36000, 75000, 150000, 300000, 600000, 900000, 1200000, 1500000, 1800000, 2100000, 2400000, 2700000, 3000000, 3300000, 3600000],
  M: [0, 2500, 5000, 10000, 20000, 40000, 60000, 90000, 135000, 250000, 375000, 750000, 1125000, 1500000, 1875000, 2250000, 2625000, 3000000, 3375000, 3750000],
  C: [0, 1500, 3000, 6000, 13000, 27500, 55000, 110000, 225000, 450000, 675000, 900000, 1125000, 1350000, 1575000, 1800000, 2025000, 2250000, 2475000, 2700000],
  T: [0, 1250, 2500, 5000, 10000, 20000, 40000, 70000, 110000, 160000, 220000, 440000, 660000, 880000, 1100000, 1320000, 1540000, 1760000, 1980000, 2200000],
};
XP_TABLE.R = XP_TABLE.P;
const SLOT_TABLE = {
  M: '1 2 21 32 421 422 4321 4332 43321 44322 44433 444441 555442 5554421 5555521 55555321 55555332 555553321 555553331 555554332'.split(' '),
  C: '1 2 21 32 331 332 3321 3332 44321 44332 544321 655322 666422 6665321 6666421 7776431 7777532 8888642 9988642 9998752'.split(' '),
  P: ['', '', '', '', '', '', '', '', ...'1 2 21 22 221 321 3211 3321 3331 3331 3332 3333'.split(' ')],
};
/* rows are [highest level or HD in the row, five targets] */
const SAVE_TABLE = {
  warrior: [[0, 16, 18, 17, 20, 19], [2, 14, 16, 15, 17, 17], [4, 13, 15, 14, 16, 16], [6, 11, 13, 12, 13, 14], [8, 10, 12, 11, 12, 13], [10, 8, 10, 9, 9, 11], [12, 7, 9, 8, 8, 10], [14, 5, 7, 6, 5, 8], [16, 4, 6, 5, 4, 7], [99, 3, 5, 4, 4, 6]],
  priest: [[3, 10, 14, 13, 16, 15], [6, 9, 13, 12, 15, 14], [9, 7, 11, 10, 13, 12], [12, 6, 10, 9, 12, 11], [15, 5, 9, 8, 11, 10], [18, 4, 8, 7, 10, 9], [99, 2, 6, 5, 8, 7]],
  rogue: [[4, 13, 14, 12, 16, 15], [8, 12, 12, 11, 15, 13], [12, 11, 10, 10, 14, 11], [16, 10, 8, 9, 13, 9], [99, 9, 6, 8, 12, 7]],
  mage: [[5, 14, 11, 13, 15, 12], [10, 13, 9, 11, 13, 10], [15, 11, 7, 9, 11, 8], [99, 10, 5, 7, 9, 6]],
};
const PALADIN_SPELLS = 'curelight bless protevil magicstone slowpoison resist aid prayer removepara vestment cureblind cureserious neutralize freeaction protevil10'.split(' ');

/* ---------- ability score tables ---------- */
/* exceptional strength is ordered between 18 and 19 */
const strRank = (s, x = 0) => s + (s === 18 ? clamp(x, 0, 100) / 101 : 0);
function strRow(s, x = 0) { // hit, damage, open doors (d20 or less)
  if (s <= 3) return { hit: -3, dmg: -1, doors: 2 };
  if (s <= 5) return { hit: -2, dmg: -1, doors: 3 };
  if (s <= 7) return { hit: -1, dmg: 0, doors: 4 };
  if (s <= 9) return { hit: 0, dmg: 0, doors: 5 };
  if (s <= 11) return { hit: 0, dmg: 0, doors: 6 };
  if (s <= 13) return { hit: 0, dmg: 0, doors: 7 };
  if (s <= 15) return { hit: 0, dmg: 0, doors: 8 };
  if (s === 16) return { hit: 0, dmg: 1, doors: 9 };
  if (s === 17) return { hit: 1, dmg: 1, doors: 10 };
  if (s === 18) {
    if (!x) return { hit: 1, dmg: 2, doors: 11 };
    if (x <= 50) return { hit: 1, dmg: 3, doors: 12 };
    if (x <= 75) return { hit: 2, dmg: 3, doors: 13 };
    if (x <= 90) return { hit: 2, dmg: 4, doors: 14 };
    if (x < 100) return { hit: 2, dmg: 5, doors: 15 };
    return { hit: 3, dmg: 6, doors: 16 };
  }
  return [{ hit: 3, dmg: 7, doors: 16 }, { hit: 3, dmg: 8, doors: 17 }, { hit: 4, dmg: 9, doors: 17 }, { hit: 4, dmg: 10, doors: 18 }, { hit: 5, dmg: 11, doors: 18 }, { hit: 6, dmg: 12, doors: 19 }, { hit: 7, dmg: 14, doors: 19 }][clamp(s, 19, 25) - 19];
}
const DEX_HIT = [, -6, -4, -3, -2, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5];
const DEX_AC = [, 5, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, -1, -2, -3, -4, -4, -4, -5, -5, -5, -6, -6];
const CON_HP = [, -3, -2, -2, -1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 5, 6, 6, 6, 7, 7];
const CON_RAISE = [, 25, 30, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 92, 94, 96, 98, 100, 100, 100, 100, 100, 100, 100, 100];
const INT_LEARN = [, 0, 0, 0, 0, 0, 0, 0, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 85, 95, 96, 97, 98, 99, 100, 100];
const WIS_MIND = [, -6, -4, -3, -2, -1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4];
const WIS_FAIL = [, 80, 60, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5];
const CHA_REACT = [, -7, -6, -5, -4, -3, -2, -1, 0, 0, 0, 0, 0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
const score = (table, v) => table[clamp(Math.round(v) || 1, 1, 25)] || 0;

/* ---------- traps ---------- */
/* hit: front = whoever leads, one = someone at random, all = everybody. save: index of the throw for half. */
const TRAPS = {
  pit: { name: 'covered pit', hit: 'front', text: 'The floor folds away.' },
  spear: { name: 'spear trap', hit: 'front', text: 'A spear slams out of the wall.' },
  dart: { name: 'dart trap', hit: 'one', text: 'Something clicks. A dart whistles out of the dark.' },
  blade: { name: 'swinging blade', hit: 'one', text: 'A blade sweeps across at chest height.' },
  stones: { name: 'falling stones', hit: 'all', save: 3, text: 'The roof lets go.' },
  rune: { name: 'fire rune', hit: 'all', save: 3, element: 'fire', text: 'A mark on the floor goes white, then everything does.' },
  gas: { name: 'gas vent', hit: 'all', save: 0, element: 'poison', text: 'A hiss, and a smell like pears and rust.' },
};
const TRAP_IDS = Object.keys(TRAPS);

/* ---------- turning the undead ---------- */
const TURN_ROW = [20, 19, 16, 13, 10, 7, 4, 'T', 'T', 'D', 'D'];
/* what a priest of this level needs on a d20 against undead of this rank: a number, 'T' turned, 'D' destroyed, or null */
function turnNeed(rank, level) {
  if (level < 1) return null;
  const col = level < 10 ? level - 1 : level < 12 ? 9 : level < 14 ? 10 : 11;
  const i = 4 + col - (clamp(rank, 1, 13) - 1);
  return i < 0 ? null : i >= TURN_ROW.length ? 'D' : TURN_ROW[i];
}

/* ---------- experience ---------- */
const xpFor = (cls, lvl) => (lvl <= 1 ? 0 : lvl > 20 ? Infinity : XP_TABLE[cls][lvl - 1]);
/* one short of the threshold two levels up: nobody skips training twice */
const xpCeiling = c => (c.lvl + 2 > 20 ? Infinity : xpFor(c.cls, c.lvl + 2) - 1);

const Rules = (() => {
  const warrior = c => CLASSES[c.cls].group === 'warrior';

  /* ----- what is worn ----- */
  const SWITCHES = ['haste', 'freeAction', 'invisible', 'noPoison', 'noDrain', 'noFear', 'noGaze', 'noParalysis', 'fireproof', 'coldproof', 'stormproof'];
  function worn(c) {
    const w = { ac: 0, save: 0, baseAc: null, str: null, dexAdd: 0, dexSet: 0, hit: 0, dmg: 0, missileAc: 0, regen: 0, magicResist: 0, mirror: 0, doubleSlots: [], skill: {} };
    let ringAc = 0, ringSave = 0;
    for (const slot of HERO_SLOTS) {
      const ref = c.eq && c.eq[slot]; if (!ref) continue;
      const it = itemOf(ref); if (!it || !it.fx || typeof it.fx !== 'object') continue;
      const f = it.fx, ring = it.t === 'g';
      if (ring) { ringAc = Math.max(ringAc, +f.ac || 0); ringSave = Math.max(ringSave, +f.save || 0); }
      else { w.ac += +f.ac || 0; w.save += +f.save || 0; }
      if (typeof f.baseAc === 'number') w.baseAc = w.baseAc == null ? f.baseAc : Math.min(w.baseAc, f.baseAc);
      if (Array.isArray(f.str) && (!w.str || strRank(f.str[0], f.str[1]) > strRank(w.str[0], w.str[1]))) w.str = [f.str[0], f.str[1] || 0];
      if (typeof f.dex === 'number') { if (f.dex > 8) w.dexSet = Math.max(w.dexSet, f.dex); else w.dexAdd += f.dex; }
      w.hit += +f.hit || 0; w.dmg += +f.dmg || 0; w.missileAc += +f.missileAc || 0; w.regen += +f.regen || 0;
      w.magicResist = Math.max(w.magicResist, +f.magicResist || 0);
      w.mirror = Math.max(w.mirror, f.mirror === true ? 2 : +f.mirror || 0);
      if (Array.isArray(f.doubleSlots)) for (const l of f.doubleSlots) if (!w.doubleSlots.includes(l)) w.doubleSlots.push(l);
      if (f.skill && typeof f.skill === 'object') for (const k in SKILL_NAMES) if (f.skill[k]) w.skill[k] = (w.skill[k] || 0) + (+f.skill[k] || 0);
      for (const s of SWITCHES) if (f[s]) w[s] = true;
    }
    w.ac += ringAc; w.save += ringSave;
    return w;
  }

  /* ----- abilities after gear and spells ----- */
  function strOf(c, w = worn(c)) {
    let s = c.str, x = c.str === 18 && warrior(c) ? c.strx || 0 : 0;
    const f = c.fx && c.fx.str;
    if (f && strRank(f.str, f.strx) > strRank(s, x)) { s = f.str; x = f.strx || 0; }
    if (w.str && strRank(w.str[0], w.str[1]) > strRank(s, x)) { s = w.str[0]; x = w.str[1] || 0; }
    return { str: s, strx: x, ...strRow(s, x), text: s === 18 && x ? '18/' + (x === 100 ? '00' : String(x).padStart(2, '0')) : String(s) };
  }
  const dexOf = (c, w = worn(c)) => Math.max(Math.min(c.dex + w.dexAdd, 25), w.dexSet);
  const conHp = c => { const b = score(CON_HP, c.con); return warrior(c) ? b : Math.min(b, 2); };
  const scoreText = (c, k) => (k === 'str' ? (c.str === 18 && c.strx ? '18/' + (c.strx === 100 ? '00' : String(c.strx).padStart(2, '0')) : String(c.str)) : String(c[k]));

  /* ----- armor class ----- */
  /* opts.base lets a battle effect offer a better base; opts.missile asks for the value against missiles */
  function acOf(c, opts = {}) {
    const w = opts.worn || worn(c), it = c.eq.armor && itemOf(c.eq.armor), sh = c.eq.shield && itemOf(c.eq.shield), two = c.eq.melee && itemOf(c.eq.melee);
    let base = 10;
    if (it && typeof it.ac === 'number') base = Math.min(base, it.ac - (it.bonus || 0));
    if (w.baseAc != null) base = Math.min(base, w.baseAc);
    if (c.fx && c.fx.armor > 0) base = Math.min(base, 6);
    if (opts.base != null) base = Math.min(base, opts.base);
    let ac = base - w.ac;
    if (sh && !(two && two.two)) ac -= 1 + (sh.bonus || 0);
    if (!opts.flat) ac += score(DEX_AC, dexOf(c, w));
    if (opts.missile) ac -= w.missileAc;
    return ac;
  }
  function mvOf(c, w = worn(c)) {
    const it = c.eq.armor && itemOf(c.eq.armor);
    const mv = Math.max(3, RACES[c.race].mv - ((it && it.mv) || 0));
    return w.haste ? mv * 2 : mv;
  }

  /* ----- attack numbers ----- */
  function thac0(cls, lvl) {
    const n = lvl - 1, g = CLASSES[cls].group;
    return g === 'warrior' ? Math.max(1, 20 - n) : g === 'priest' ? 20 - 2 * Math.floor(n / 3) : g === 'rogue' ? 20 - Math.floor(n / 2) : 20 - Math.floor(n / 3);
  }
  const FIST = { name: 'Fists', t: 'w', price: 0, base: 'fist', dmg: '1d2', dmgL: '1d2', speed: 1 };
  /* half attacks: 2 = one a round, 3 = three in two rounds, and so on */
  const attacksIn = (half, round) => Math.floor(half / 2) + (half % 2 && round % 2 === 0 ? 1 : 0);
  const attackText = half => (half % 2 ? half + '/2' : String(half / 2));
  function racialHit(c, it, missile) {
    const b = it.base;
    if (c.race === 'elf' && (['longsword', 'shortsword', 'longbow', 'shortbow'].includes(b))) return 1;
    if (c.race === 'halfling' && missile && (b === 'sling' || it.thrown)) return 1;
    return 0;
  }
  function melee(c, w = worn(c)) {
    const it = (c.eq.melee && itemOf(c.eq.melee)) || FIST, s = strOf(c, w), spec = c.cls === 'F' && c.spec === it.base && it !== FIST;
    const parts = [];
    if (s.hit) parts.push(['Strength', s.hit]);
    if (it.bonus) parts.push(['weapon', it.bonus]);
    if (spec) parts.push(['specialist', 1]);
    const rh = racialHit(c, it, false); if (rh) parts.push([RACES[c.race].name, rh]);
    if (w.hit) parts.push(['gear', w.hit]);
    let half = warrior(c) ? (c.lvl >= 13 ? 4 : c.lvl >= 7 ? 3 : 2) : 2;
    if (spec) half++;
    return { ref: c.eq.melee || null, item: it, base: it.base, hit: parts.reduce((t, p) => t + p[1], 0), parts, dmg: s.dmg + (it.bonus || 0) + (spec ? 2 : 0) + w.dmg, strDmg: s.dmg, dice: it.dmg || '1d6', diceL: it.dmgL || it.dmg || '1d6', half, speed: it.speed == null ? 5 : it.speed, spec, melee: true };
  }
  /* the ranger's second blade: light or no armor, one weapon, no shield */
  function offhand(c) {
    if (c.cls !== 'R') return { ok: false };
    const a = c.eq.armor && itemOf(c.eq.armor), m = c.eq.melee && itemOf(c.eq.melee);
    if (a && !a.light) return { ok: false, why: 'needs light armor or none' };
    if (!m) return { ok: false, why: 'needs a weapon in hand' };
    if (m.two) return { ok: false, why: 'needs a one-handed weapon' };
    if (c.eq.shield) return { ok: false, why: 'needs the shield hand free' };
    return { ok: true };
  }
  function missile(c, w = worn(c)) {
    let it = c.eq.missile && itemOf(c.eq.missile), ref = c.eq.missile, thrown = false;
    if (!it) { // a melee weapon made for throwing comes back to the hand
      const m = c.eq.melee && itemOf(c.eq.melee);
      if (!m || !m.thrown) return null;
      it = m; ref = c.eq.melee; thrown = true;
    }
    const parts = [], dh = score(DEX_HIT, dexOf(c, w));
    if (dh) parts.push(['Dexterity', dh]);
    if (it.bonus) parts.push(['weapon', it.bonus]);
    const rh = racialHit(c, it, true); if (rh) parts.push([RACES[c.race].name, rh]);
    if (w.hit) parts.push(['gear', w.hit]);
    return { ref, item: it, base: it.base, hit: parts.reduce((t, p) => t + p[1], 0), parts, dmg: (it.bonus || 0) + w.dmg, strDmg: 0, dice: it.dmg || '1d6', diceL: it.dmgL || it.dmg || '1d6', half: 2 * (it.rof || 1), rof: it.rof || 1, range: Array.isArray(it.range) ? it.range : thrown ? [1, 2, 3] : [2, 4, 6], speed: it.speed == null ? 5 : it.speed, melee: false };
  }
  const backstabMult = lvl => (lvl >= 13 ? 5 : lvl >= 9 ? 4 : lvl >= 5 ? 3 : 2);
  const turnLevel = c => (c.cls === 'C' ? c.lvl : c.cls === 'P' && c.lvl >= 3 ? c.lvl - 2 : 0);

  /* ----- saving throws ----- */
  const row = (g, lvl) => SAVE_TABLE[g].find(r => lvl <= r[0]).slice(1);
  const conSave = c => Math.floor(c.con / 3.5);
  /* i: index of the throw. how: { poison, mind, element } describes what is being resisted. */
  function save(c, i, how = {}, w = worn(c)) {
    const need = row(CLASSES[c.cls].group, c.lvl)[i], parts = [];
    if (c.cls === 'P') parts.push(['paladin', 2]);
    if (w.save) parts.push(['gear', w.save]);
    const r = c.race, stout = r === 'dwarf' || r === 'gnome' || r === 'halfling';
    if (stout && (i === 1 || i === 4)) parts.push([RACES[r].name, conSave(c)]);
    if (how.poison && (r === 'dwarf' || r === 'halfling')) parts.push([RACES[r].name, conSave(c)]);
    if (how.mind) { const m = score(WIS_MIND, c.wis); if (m) parts.push(['Wisdom', m]); }
    if ((how.element === 'fire' && w.fireproof) || (how.element === 'cold' && w.coldproof) || (how.element === 'lightning' && w.stormproof)) parts.push(['ward', 4]);
    const bonus = parts.reduce((t, p) => t + p[1], 0);
    return { base: need, bonus, need: need - bonus, parts };
  }
  const monsterSaves = hd => row('warrior', hd < 1 ? 0 : Math.max(1, Math.floor(hd)));

  /* ----- thief skills ----- */
  const SKILL_BASE = { ol: [30, 5], ft: [25, 5], ms: [30, 5], hs: [25, 5], hn: [20, 4] };
  const SKILL_RACE = { dwarf: { ol: 10, ft: 15 }, elf: { ol: -5, ms: 5, hs: 10, hn: 5 }, gnome: { ol: 5, ft: 10, ms: 5, hs: 5, hn: 10 }, halfelf: { hs: 5 }, halfling: { ol: 5, ft: 5, ms: 10, hs: 15, hn: 5 }, human: {} };
  function skillDex(d) {
    if (d <= 9) return { ol: -10, ft: -10, ms: -20, hs: -10 };
    if (d === 10) return { ol: -5, ft: -10, ms: -15, hs: -5 };
    if (d === 11) return { ft: -5, ms: -10 };
    if (d === 12) return { ms: -5 };
    if (d < 16) return {};
    return { 16: { ol: 5 }, 17: { ol: 10, ms: 5, hs: 5 }, 18: { ol: 15, ft: 5, ms: 10, hs: 10 } }[d] || { ol: 20, ft: 10, ms: 15, hs: 15 };
  }
  function skills(c, w = worn(c)) {
    if (c.cls !== 'T') return null;
    const dex = skillDex(dexOf(c, w)), race = SKILL_RACE[c.race] || {}, a = c.eq.armor && itemOf(c.eq.armor), out = {};
    const stiff = a && a.base !== 'leather' ? { ol: -10, ms: -10, hs: -20 } : {};
    for (const k in SKILL_BASE) out[k] = clamp(SKILL_BASE[k][0] + SKILL_BASE[k][1] * (c.lvl - 1) + (dex[k] || 0) + (race[k] || 0) + (stiff[k] || 0) + (w.skill[k] || 0), 1, 95);
    return out;
  }

  /* ----- spells ----- */
  const spellType = c => (c.cls === 'M' ? 'M' : c.cls === 'C' || (c.cls === 'P' && c.lvl >= 9) ? 'C' : null);
  const casterLevel = c => (c.cls === 'P' ? (c.lvl >= 9 ? clamp(c.lvl - 8, 1, 9) : 0) : c.cls === 'M' || c.cls === 'C' ? c.lvl : 0);
  /* slots by spell level: slots(c)[0] is 1st level */
  function slots(c, w = worn(c)) {
    const t = SLOT_TABLE[c.cls]; if (!t) return [];
    const s = [...(t[c.lvl - 1] || '')].map(Number);
    if (c.cls === 'C') [[13, 0], [14, 0], [15, 1], [16, 1], [17, 2], [18, 3]].forEach(([wis, l]) => { if (c.wis >= wis && s[l]) s[l]++; });
    if (c.cls === 'M') for (const l of w.doubleSlots) if (s[l - 1]) s[l - 1] *= 2;
    return s;
  }
  function knows(c, id) {
    const sp = SPELLS[id]; if (!sp) return false;
    if (c.cls === 'M') return (c.book || []).includes(id);
    if (sp.type !== 'C') return false;
    return c.cls === 'C' || (c.cls === 'P' && PALADIN_SPELLS.includes(id));
  }
  function knownAt(c, level) { return SPELL_IDS.filter(id => SPELLS[id].lvl === level && knows(c, id)); }
  const chosenAt = (c, level, bag = 'prep') => Object.keys(c[bag] || {}).reduce((t, id) => t + (SPELLS[id] && SPELLS[id].lvl === level ? c[bag][id] : 0), 0);
  const FILL = {
    M: [['sleep', 'magicmissile', 'magicmissile', 'shield', 'burninghands', 'colorspray'], ['web', 'mirror', 'acidarrow', 'stinking', 'invisibility', 'scare'], ['fireball', 'haste', 'lightning', 'slow', 'holdperson', 'dispel'], ['icestorm', 'stoneskin', 'fear'], ['conecold', 'cloudkill', 'holdmonster'], ['chain', 'disintegrate', 'deathspell', 'fleshstone'], ['delayed', 'finger', 'pwstun'], ['incendiary', 'pwblind'], ['meteor', 'pwkill']],
    C: [['curelight', 'curelight', 'bless', 'command', 'magicstone', 'curelight', 'protevil'], ['holdpersonc', 'aid', 'slowpoison', 'silence', 'resist'], ['prayer', 'dispelc', 'removepara', 'cureblind', 'vestment'], ['cureserious', 'cureserious', 'neutralize', 'protevil10', 'freeaction'], ['curecritical', 'raisedead', 'flamestrike', 'dispelevil'], ['heal', 'bladebarrier', 'heal'], ['holyword', 'resurrection', 'destruction']],
  };
  /* trims choices that no longer fit, then fills what is empty with sensible defaults */
  function autofill(c, w = worn(c)) {
    const s = slots(c, w), prep = c.prep || (c.prep = {});
    for (const id of Object.keys(prep)) if (!SPELLS[id] || !s[SPELLS[id].lvl - 1] || !(prep[id] > 0) || !knows(c, id)) delete prep[id];
    s.forEach((n, i) => {
      const lvl = i + 1; let used = chosenAt(c, lvl);
      for (const id of Object.keys(prep).reverse()) while (used > n && SPELLS[id].lvl === lvl && prep[id]) { prep[id]--; used--; if (!prep[id]) delete prep[id]; }
      const list = (FILL[c.cls === 'M' ? 'M' : 'C'][i] || []).filter(id => knows(c, id)), any = list.length ? list : knownAt(c, lvl);
      for (let k = used; k < n && any.length; k++) { const id = any[k % any.length]; prep[id] = (prep[id] || 0) + 1; }
    });
    return prep;
  }
  /* a completed rest: chosen copies become ready copies */
  function ready(c) { const m = {}; if (!c.dead) for (const id in c.prep) if (c.prep[id] > 0) m[id] = c.prep[id]; c.mem = m; return m; }
  /* after a level is lost: neither list may exceed what is left */
  function trimSpells(c) {
    const s = slots(c);
    for (const bag of ['prep', 'mem']) for (const id of Object.keys(c[bag] || {})) {
      const l = SPELLS[id] ? SPELLS[id].lvl : 99;
      while (c[bag][id] > 0 && chosenAt(c, l, bag) > (s[l - 1] || 0)) c[bag][id]--;
      if (!(c[bag][id] > 0)) delete c[bag][id];
    }
  }
  const prayerFail = c => (c.cls === 'C' && c.wis < 13 ? score(WIS_FAIL, c.wis) : 0);
  const learnChance = c => score(INT_LEARN, c.int);
  const topSpellLevel = c => slots(c, { doubleSlots: [] }).length;
  const unknownFor = c => (c.cls !== 'M' ? [] : SPELL_IDS.filter(id => SPELLS[id].type === 'M' && SPELLS[id].lvl <= topSpellLevel(c) && !(c.book || []).includes(id)));

  /* ----- who may use what: true, or the reason why not ----- */
  function canUse(c, ref) {
    const it = typeof ref === 'string' ? itemOf(ref) : ref; if (!it) return 'nobody knows what this is';
    const cn = CLASSES[c.cls].name.toLowerCase() + 's';
    if (typeof it.only === 'string' && !it.only.includes(c.cls)) return 'only for ' + listText([...it.only].filter(x => CLASSES[x]).map(x => CLASSES[x].name.toLowerCase() + 's'));
    if (it.t === 'w' || it.t === 'r') {
      if (it.large && RACES[c.race].small) return 'too big for ' + withArticle(RACES[c.race].name.toLowerCase());
      if (c.cls === 'C' && !(it.blunt || (ITEMS[it.base] && ITEMS[it.base].blunt))) return 'clerics use blunt weapons';
      if (c.cls === 'M' && !MAGE_WEAPONS.includes(it.base)) return 'mages use dagger, staff, darts or sling';
      if (c.cls === 'T' && !THIEF_WEAPONS.includes(it.base)) return 'not a thief’s weapon';
    }
    if (it.t === 'a') { if (c.cls === 'M') return 'mages cannot cast in armor'; if (c.cls === 'T' && !it.light) return 'thieves wear light armor'; }
    if (it.t === 's' && !'FPRC'.includes(c.cls)) return cn + ' do not use shields';
    if (it.t === 'scroll') {
      const sp = SPELLS[it.spell];
      if (sp.type === 'M' && c.cls !== 'M') return 'a wizard spell';
      if (sp.type === 'C' && !(c.cls === 'C' || (c.cls === 'P' && c.lvl >= 9 && PALADIN_SPELLS.includes(it.spell)))) return 'a priest’s prayer';
    }
    return true;
  }
  /* slots an item can go in */
  function slotsFor(ref) {
    const it = typeof ref === 'string' ? itemOf(ref) : ref; if (!it) return [];
    return it.t === 'w' ? ['melee'] : it.t === 'r' ? ['missile'] : it.t === 'a' ? ['armor'] : it.t === 's' ? ['shield'] : it.t === 'g' ? ['ring1', 'ring2'] : it.t === 'm' && HERO_SLOTS.includes(it.slot) ? [it.slot] : [];
  }
  /* takes pack item i and wears it; whatever it replaces goes back in the pack. Returns true or a reason. */
  function equip(c, i, wanted) {
    const ref = c.inv[i], it = itemOf(ref), ok = canUse(c, ref);
    if (ok !== true) return cap(ok) + '.';
    const s = slotsFor(ref); if (!s.length) return 'That cannot be worn or wielded.';
    if (it.t === 's' && c.eq.melee && (itemOf(c.eq.melee) || {}).two) return 'Both hands are on the ' + itemOf(c.eq.melee).name + '.';
    const slot = wanted && s.includes(wanted) ? wanted : s.find(k => !c.eq[k]) || s[0];
    c.inv.splice(i, 1);
    if (c.eq[slot]) c.inv.push(c.eq[slot]);
    c.eq[slot] = ref;
    if (slot === 'melee' && it.two && c.eq.shield) { c.inv.push(c.eq.shield); c.eq.shield = null; }
    return true;
  }
  function unequip(c, slot) { if (!c.eq[slot]) return false; c.inv.push(c.eq[slot]); c.eq[slot] = null; return true; }

  /* ----- condition ----- */
  const living = c => !c.dead;
  const able = c => !c.dead && c.hp > 0;
  const condition = c => (c.dead ? (c.lost ? 'lost' : 'dead') : c.hp <= 0 ? 'unconscious' : c.poison ? 'poisoned' : c.hp < c.maxhp ? 'wounded' : 'well');

  /* ----- experience and levels ----- */
  const primeBonus = c => CLASSES[c.cls].prime.every(k => c[k] >= 16);
  function award(c, amount) {
    if (c.dead || !(amount > 0)) return 0;
    const before = c.xp, gain = Math.floor(amount) + (primeBonus(c) ? Math.floor(Math.floor(amount) / 10) : 0);
    c.xp = Math.max(before, Math.min(before + gain, xpCeiling(c)));
    return c.xp - before;
  }
  const canTrain = c => !c.dead && c.lvl < 20 && c.xp >= xpFor(c.cls, c.lvl + 1);
  const trainCost = c => 100 * c.lvl;
  function hpGain(c, lvl) {
    const g = CLASSES[c.cls].group, last = g === 'warrior' || g === 'priest' ? 9 : 10;
    if (lvl > last) return { warrior: 3, priest: 2, rogue: 2, mage: 1 }[g];
    return Math.max(1, Dice.d(CLASSES[c.cls].die) + conHp(c));
  }
  function levelUp(c) {
    c.lvl++;
    const gain = hpGain(c, c.lvl);
    c.maxhp += gain; if (!c.dead) c.hp += gain;
    if (c.xp < xpFor(c.cls, c.lvl)) c.xp = xpFor(c.cls, c.lvl);
    return gain;
  }
  /* trained up to a level without fee; a mage picks up one new spell for each level gained */
  function trainTo(c, lvl) {
    let n = 0;
    while (c.lvl < lvl && c.lvl < 20) { levelUp(c); n++; if (c.cls === 'M') { const s = bestUnknown(c); if (s) c.book.push(s); } }
    return n;
  }
  function bestUnknown(c) {
    const u = unknownFor(c); if (!u.length) return null;
    const top = Math.max(...u.map(id => SPELLS[id].lvl));
    /* the newest level first, then whatever the defaults favor below it */
    for (let l = top; l > 0; l--) {
      const have = (c.book || []).filter(id => SPELLS[id].lvl === l).length;
      const want = FILL.M[l - 1].filter(id => u.includes(id));
      if (want.length && (have < 2 || l === 1)) return want[0];
    }
    return u.sort((a, b) => SPELLS[b].lvl - SPELLS[a].lvl)[0];
  }
  /* n levels drained; a first-level hero has nothing left to give. What was learned is not quite gone:
     one more lesson and the trainer can put the last of them back */
  function drain(c, n = 1) {
    let lost = 0;
    for (; n > 0; n--) {
      if (c.lvl <= 1) { c.hp = Math.min(c.hp, -10); c.dead = true; lost++; break; }
      const each = Math.max(1, Math.round(c.maxhp / c.lvl));
      c.lvl--; lost++;
      c.maxhp = Math.max(c.lvl, c.maxhp - each); c.hp = Math.min(c.hp - each, c.maxhp);
      c.xp = xpFor(c.cls, c.lvl + 1) - 1;
    }
    trimSpells(c);
    return lost;
  }

  /* ----- making heroes ----- */
  const NAMES = {
    human: ['Corwin Hale', 'Maren Ashdown', 'Tobias Reeve', 'Isolde Marsh', 'Garrick Stone', 'Wenna Fairfax', 'Edric Vane', 'Rosamund Pike', 'Hal Underwood', 'Ysmay Croft'],
    dwarf: ['Durgan Ironbrow', 'Hilda Flintarm', 'Thrain Coalhand', 'Brunna Deepdelve', 'Kazrik Anvilsong', 'Dagna Redbraid', 'Orsik Hammerfell', 'Helga Stoutheart'],
    elf: ['Caelen Moonbrook', 'Ithiel Dawnwhisper', 'Saeris Longmeadow', 'Aravel Nightleaf', 'Thalion Silverbough', 'Nimue Evenfall', 'Laerin Swiftwater', 'Elaria Thornsong'],
    gnome: ['Fizzwick Tumbledown', 'Nilla Copperkettle', 'Bimble Gearlock', 'Orla Quillfeather', 'Wizzle Underhill', 'Tansy Brightbutton', 'Pock Lanternjaw', 'Dimble Rootcellar'],
    halfelf: ['Rowan Vale', 'Sylvie Marsh', 'Tamsin Greenhollow', 'Aldous Fenn', 'Merrin Starling', 'Joss Hartwood', 'Linnet Ashgrove', 'Perrin Lark'],
    halfling: ['Milo Greenbottle', 'Rosie Thistledown', 'Tolly Barrowby', 'Daisy Applecart', 'Hob Tealeaf', 'Pansy Underbough', 'Wat Smallburrow', 'Clover Hayward'],
  };
  const suggestName = (race, not) => { const l = NAMES[race].filter(n => n !== not); return Dice.pick(l); };
  function racesFor(cls) { return Object.keys(RACES).filter(r => RACES[r].classes.includes(cls)); }
  const legalClass = (race, cls) => !!(RACES[race] && CLASSES[cls] && RACES[race].classes.includes(cls));
  const legalAlign = (cls, al) => !!(CLASSES[cls] && ALIGNS[al] && CLASSES[cls].aligns.split(' ').includes(al));
  const roll4d6 = () => { const r = [Dice.d(6), Dice.d(6), Dice.d(6), Dice.d(6)].sort((a, b) => a - b); return r[1] + r[2] + r[3]; };
  /* scores rolled in order; tried again until race and class are both content, with a floor if luck never turns */
  function rollScores(race, cls) {
    const R = RACES[race], need = CLASSES[cls].min; let s;
    for (let n = 0; n < 400; n++) {
      const raw = ABILITIES.map(roll4d6);
      s = {}; ABILITIES.forEach((k, i) => { s[k] = clamp(raw[i] + (R.adj[k] || 0), 3, 19); });
      if (raw.every((v, i) => v >= R.min[i] && v <= R.max[i]) && ABILITIES.every(k => s[k] >= (need[k] || 3))) return exceptional(s, cls);
    }
    ABILITIES.forEach((k, i) => { s[k] = clamp(Math.max(s[k], need[k] || 3, R.min[i] + (R.adj[k] || 0)), 3, R.max[i] + Math.max(0, R.adj[k] || 0)); });
    return exceptional(s, cls);
  }
  function exceptional(s, cls) { s.strx = s.str === 18 && CLASSES[cls].group === 'warrior' ? Dice.d(100) : 0; return s; }
  const firstHp = c => Math.max(1, CLASSES[c.cls].die + conHp(c));
  function uid() { let s = ''; for (let i = 0; i < 16; i++) s += 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]; return 'h-' + s; }
  /* fills in everything a playing hero needs around a bare record */
  function makeHero(r) {
    const c = { id: r.id || 'c' + Math.random().toString(36).slice(2, 9), uid: r.uid || uid(), name: r.name, race: r.race, cls: r.cls, align: r.align, color: r.color || HERO_COLORS[0] };
    for (const k of ABILITIES) c[k] = r[k];
    c.strx = r.strx || 0;
    if (r.cls === 'F') c.spec = r.spec || 'longsword';
    if (r.cls === 'R') c.foe = r.foe || 'goblin';
    c.lvl = r.lvl || 1; c.xp = r.xp || 0; c.maxhp = r.maxhp || firstHp(c); c.hp = r.hp == null ? c.maxhp : r.hp;
    c.eq = {}; for (const s of HERO_SLOTS) c.eq[s] = (r.eq && r.eq[s]) || null;
    c.inv = (r.inv || []).slice(); c.book = (r.book || (r.cls === 'M' ? ['magicmissile', 'sleep', 'armor', 'burninghands', 'shield'] : [])).slice();
    c.prep = { ...(r.prep || {}) }; c.mem = { ...(r.mem || {}) }; c.fx = {}; c.poison = null; c.layUsed = false;
    if (r.look) c.look = r.look;
    if (r.dead) { c.dead = true; c.hp = -10; }
    return c;
  }
  /* rested, healed and ready. The dead stay dead. */
  function refresh(c, fill = true) {
    c.fx = {}; c.poison = null; c.layUsed = false;
    if (c.dead) { c.mem = {}; return c; }
    c.hp = c.maxhp;
    if (fill) autofill(c);
    ready(c); trimSpells(c);
    return c;
  }

  /* ----- one place that gathers the numbers for the sheet, the drawer and the board ----- */
  function sheet(c) {
    const w = worn(c), m = melee(c, w), r = missile(c, w), s = strOf(c, w);
    return { worn: w, str: s, dex: dexOf(c, w), ac: acOf(c, { worn: w }), acMissile: acOf(c, { worn: w, missile: true }), acFlat: acOf(c, { worn: w, flat: true }), thac0: thac0(c.cls, c.lvl), melee: m, missile: r, off: offhand(c), mv: mvOf(c, w), saves: [0, 1, 2, 3, 4].map(i => save(c, i, {}, w)), skills: skills(c, w), slots: slots(c, w), turn: turnLevel(c), casterLevel: casterLevel(c) };
  }

  return { warrior, worn, strOf, dexOf, conHp, scoreText, acOf, mvOf, thac0, FIST, attacksIn, attackText, melee, offhand, missile, backstabMult, turnLevel, save, monsterSaves, conSave, skills, spellType, casterLevel, slots, knows, knownAt, chosenAt, autofill, ready, trimSpells, prayerFail, learnChance, topSpellLevel, unknownFor, bestUnknown, canUse, slotsFor, equip, unequip, living, able, condition, primeBonus, award, canTrain, trainCost, levelUp, trainTo, drain, suggestName, racesFor, legalClass, legalAlign, rollScores, firstHp, uid, makeHero, refresh, sheet };
})();
