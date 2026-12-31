'use strict';
/* Emberfall — files in, files out.
   Checks, installs, imports and exports heroes, campaigns and saved games in the exchange format,
   version 1. Built-in adventures go through the same installer as a file from a stranger.
   Nothing here touches the page; storage is reached only through Store, which never throws. */

const Store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  /* '' when it worked, or the reason it did not */
  set(k, v) {
    try { localStorage.setItem(k, v); return ''; } catch (e) {
      return e && /quota/i.test(e.name + ' ' + e.message) ? 'This browser’s storage is full.' : 'This browser is not letting the game store anything.';
    }
  },
  remove(k) { try { localStorage.removeItem(k); } catch (e) { /* nothing was stored, so nothing is left */ } },
  keys(prefix) { try { const out = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k !== null && k.startsWith(prefix)) out.push(k); } return out.sort(); } catch (e) { return []; } },
};

const Exchange = (() => {
  const FORMAT = 'emberfall-exchange', VERSION = 1, MAX_BYTES = 5 * 1024 * 1024, MADE_BY = 'Emberfall 4', PACK = 'emberfall.pack.', LIMIT = 40;
  const ID = /^[A-Za-z][A-Za-z0-9_]{0,39}$/, CAMPAIGN_ID = /^[a-z0-9][a-z0-9-]{1,39}$/, UID = /^[A-Za-z0-9-]{4,60}$/;
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

  /* ---------- fingerprints ---------- */
  const canonical = v => Array.isArray(v) ? '[' + v.map(canonical).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}'
    : JSON.stringify(v);
  function fingerprint(v) {
    const s = canonical(v); let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(16).padStart(8, '0');
  }
  const campaignPrint = f => fingerprint({ order: f.order, modules: f.modules, maps: f.maps, quests: f.quests, defs: f.defs });
  const same = (a, b) => canonical(a) === canonical(b);

  /* ---------- the shapes ----------
     field: type, with ! for required. A field that is not listed is unknown: kept in the file, ignored in play. */
  const text = v => typeof v === 'string' && v.length <= 6000, whole = (lo, hi) => v => Number.isInteger(v) && v >= lo && v <= hi, listOf = f => v => Array.isArray(v) && v.every(f);
  const TYPES = {
    text: [text, 'text'], name: [v => text(v) && v.trim() !== '' && v.length <= 160, 'a name'], texts: [listOf(text), 'a list of texts'], bool: [v => typeof v === 'boolean', 'true or false'],
    num: [Number.isFinite, 'a number'], int: [Number.isInteger, 'a whole number'], count: [whole(0, 1e9), 'a whole number, 0 or more'], some: [whole(1, 999), 'a whole number from 1 up'], dice: [v => Dice.valid(v), 'dice such as 2d6+1, or a whole number'], dices: [listOf(v => Dice.valid(v)), 'a list of dice'],
    list: [Array.isArray, 'a list'], obj: [isObj, 'an object'], any: [() => true, ''], level: [whole(1, 20), 'a level from 1 to 20'], range: [v => listOf(whole(0, 99))(v) && v.length === 3, 'three distances, [short, medium, long]'], size: [v => ['S', 'M', 'L', 'H', 'G'].includes(v), 'S, M, L, H or G'],
    bed: [v => typeof v === 'boolean' || whole(0, 1e6)(v), 'true, or a price'], shop: [v => typeof v === 'boolean' || text(v) || listOf(text)(v), 'true, or a list of items'], dir: [whole(0, 3), 'a direction from 0 to 3'], pct: [v => Number.isFinite(v) && v >= 0 && v <= 1, 'a chance from 0 to 1'],
  };
  const shape = s => s.split(' ').map(f => { const [k, t] = f.split(':'); return { k, t: t.replace('!', ''), must: t.endsWith('!') }; });
  const SHAPES = {
    item: shape('name:name! t:text! price:num! desc:text base:text dmg:dice dmgL:dice speed:num bonus:int two:bool large:bool blunt:bool silver:bool thrown:bool rof:num range:range ac:int light:bool mv:num fx:obj slot:text use:obj charges:some ward:text stat:text only:text vs:obj slay:obj extra:list special:text'),
    monster: shape('name:name! hd:num! hp:dice! ac:int! mv:num! thac0:int! atk:dices! size:size! ml:int! xp:count! fig:obj! gold:dice tags:texts lore:text leader:bool ranged:obj cast:obj traits:obj'),
    fig: shape('shape:text! tall:num! like:text colors:obj gear:texts marks:texts hover:num'),
    module: shape('code:text! name:name! lvl:level! levels:list! diff:int! size:text! length:text! hub:text! maps:list! gold:count! next:any quests:list! side:list! final:text! names:obj! rumors:texts! blurb:text! intro:text! hint:text! victory:text! lose:text! shops:obj'),
    quest: shape('name:name! goal:text! offer:text! done:text! gold:count! xp:count! lead:text side:bool needItem:text reveal:list'),
    map: shape('name:name! grid:list! outdoor:bool safe:bool wall:text floor:text arena:text lvl:num start:obj locs:obj ev:obj stairs:obj exit:list keyItem:text lockText:text traps:obj rooms:any wander:obj'),
    region: shape('name:name! overland:bool! grid:list! sites:obj! enc:obj encRate:num colors:any safe:bool lvl:num arena:text'),
    event: shape('t:text! text:text gold:dice items:list quest:text mons:list hidden:bool sight:num surprise:num arena:text guard:text trap:text prop:text'),
    site: shape('name:name! icon:text text:text home:bool road:bool enter:list needQuest:text needText:text fight:obj cache:obj holy:bool xp:count heal:bool hamlet:bool bed:bed shop:shop reveal:list after:text done:text'),
    fight: shape('mons:list! arena:text gold:dice items:list quest:text text:text scout:text'),
    cache: shape('gold:dice items:list text:text quest:text'),
    encounter: shape('w:num! mons:list! night:bool day:bool toll:any pass:any'),
    hero: shape('uid:any name:text! race:text! cls:text! align:text! color:any str:int! strx:any dex:int! con:int! int:int! wis:int! cha:int! spec:any foe:any lvl:level! xp:num! maxhp:num! eq:obj! inv:list! book:any prep:any dead:bool look:any'),
  };
  const FIELDS = Object.fromEntries(Object.entries(SHAPES).map(([k, v]) => [k, v.map(f => f.k)]));
  const TRAITS = { poison: 'obj', paralyze: 'dice', grab: 'dice', hug: 'dice', aura: 'dice', drain: 'num', weaken: 'num', regen: 'num', ambush: 'num', magicResist: 'num', need: 'any', half: 'text', immune: 'texts', vulnerable: 'texts', breath: 'obj', gaze: 'obj', undead: 'num', petrify: 'any', rust: 'any', fear: 'any', stench: 'any', fly: 'any', web: 'any', swallow: 'any', charge: 'any', blink: 'any', invisible: 'any', slow: 'any', still: 'any', slowTouch: 'any' };
  const ITEM_KINDS = { w: 'a melee weapon', r: 'a missile weapon', a: 'armor', s: 'a shield', g: 'a ring', m: 'something worn', p: 'a potion', d: 'a charged device', x: 'a warding scroll', k: 'an ability book', v: 'a valuable', q: 'a quest item' };
  const ITEM_NEEDS = { w: ['base', 'dmg', 'dmgL', 'speed'], r: ['base', 'dmg', 'dmgL', 'speed', 'rof', 'range'], a: ['base', 'ac'], g: ['fx'], m: ['slot', 'fx'], p: ['use'], d: ['use', 'charges'], x: ['ward'], k: ['stat'] };
  const WORN_SLOTS = ['cloak', 'boots', 'gloves', 'belt', 'neck', 'charm'], BODY = ['humanoid', 'quadruped', 'centipede', 'spider', 'insect', 'bird', 'plant', 'blob', 'cube', 'serpent', 'worm', 'orb', 'hydra', 'dragon', 'elemental', 'object'];
  const LOCAL = /^[#HBTF.,DLS<>Ga-z1-9]$/, GROUND = /^[\^~.=+Tn%A-Z]$/;

  const pickFields = (rec, kind) => { const out = {}; for (const k of FIELDS[kind]) if (own(rec, k) !== undefined) out[k] = rec[k]; return out; };
  const cleanItem = it => pickFields(it, 'item');
  const cleanMonster = m => { const out = pickFields(m, 'monster'); if (isObj(out.fig)) out.fig = pickFields(out.fig, 'fig'); return out; };
  const cleanMap = m => { const out = pickFields(m, m.overland ? 'region' : 'map'); return out; };

  /* ---------- checking ---------- */
  class Report {
    constructor() { this.errors = []; this.notes = []; }
    err(path, msg) { if (this.errors.length < LIMIT) this.errors.push(path ? path + ': ' + msg : msg); }
    note(path, msg) { if (this.notes.length < LIMIT) this.notes.push(path ? path + ': ' + msg : msg); }
    /* the listed fields of one record; true when it can be looked at more closely */
    fields(rec, kind, path) {
      if (!isObj(rec)) { this.err(path, 'should be an object'); return false; }
      let ok = true;
      for (const { k, t, must } of SHAPES[kind]) {
        const v = own(rec, k);
        if (v === undefined || (v === null && !must)) { if (must) { this.err(path + '.' + k, 'is missing'); ok = false; } } else if (!TYPES[t][0](v)) { this.err(path + '.' + k, 'should be ' + TYPES[t][1]); ok = false; }
      }
      for (const k of Object.keys(rec)) if (!FIELDS[kind].includes(k)) this.note(path + '.' + k, 'unknown field, ignored');
      return ok;
    }
  }
  /* keys that could reach a prototype, and nesting no honest file needs */
  function poisoned(v, depth = 0, path = '') {
    if (depth > 24) return (path || 'file') + ': nested too deeply';
    if (v && typeof v === 'object') for (const k of Object.keys(v)) {
      const here = Array.isArray(v) ? `${path}[${k}]` : path ? path + '.' + k : k;
      if (k === '__proto__' || k === 'prototype' || k === 'constructor') return here + ': this key is not allowed';
      const bad = poisoned(v[k], depth + 1, here); if (bad) return bad;
    }
    return '';
  }

  function checkItem(R, it, path) {
    if (!R.fields(it, 'item', path)) return;
    if (!own(ITEM_KINDS, it.t)) return R.err(path + '.t', `unknown kind of item "${it.t}"`);
    for (const k of ITEM_NEEDS[it.t] || []) if (own(it, k) === undefined) R.err(path + '.' + k, `is missing; ${ITEM_KINDS[it.t]} needs it`);
    if (it.price < 0) R.err(path + '.price', 'should not be below zero');
    if ('wra'.includes(it.t) && typeof it.base === 'string' && !(CORE_ITEMS.has(it.base) && (ITEMS[it.base].t === it.t || (it.t !== 'a' && ITEMS[it.base].t !== 'a')))) R.err(path + '.base', `"${it.base}" is not a core ${it.t === 'a' ? 'armor' : 'weapon'}`);
    if (it.t === 'm' && typeof it.slot === 'string' && !WORN_SLOTS.includes(it.slot)) R.err(path + '.slot', `unknown slot "${it.slot}"`);
    if (it.t === 'k' && typeof it.stat === 'string' && !ABILITIES.includes(it.stat)) R.err(path + '.stat', `unknown ability "${it.stat}"`);
    if (isObj(it.use)) {
      const u = it.use;
      if (!['heal', 'antidote', 'buff', 'cast'].includes(u.k)) R.err(path + '.use.k', `unknown use "${String(u.k)}"`);
      else if (u.k === 'heal' && !Dice.valid(u.dice)) R.err(path + '.use.dice', 'should be dice such as 2d4+2');
      else if (u.k === 'buff' && !['strength', 'haste', 'heroism', 'invisible', 'fireproof', 'stoneskin'].includes(u.fx)) R.err(path + '.use.fx', `unknown effect "${String(u.fx)}"`);
      else if (u.k === 'cast') { if (!Array.isArray(u.spells) || !u.spells.length) R.err(path + '.use.spells', 'should be a list of spells'); else u.spells.forEach((s, i) => { if (typeof s !== 'string' || !SPELLS[s]) R.err(`${path}.use.spells[${i}]`, `unknown spell "${String(s)}"`); }); if (!whole(1, 40)(u.lvl)) R.err(path + '.use.lvl', 'should be the caster level it works at'); }
    }
    for (const k of ['vs', 'slay']) if (isObj(it[k])) for (const t of Object.keys(it[k])) if (!Number.isFinite(it[k][t])) R.err(`${path}.${k}.${t}`, 'should be a number');
    if (it.extra && !(it.extra.length === 2 && Dice.valid(it.extra[0]) && typeof it.extra[1] === 'string')) R.err(path + '.extra', 'should be [dice, element]');
    if (it.special && !['vorpal', 'disrupt', 'leech'].includes(it.special)) R.note(path + '.special', `unknown power "${it.special}", ignored`);
  }
  function checkMonster(R, m, path) {
    if (!R.fields(m, 'monster', path)) return;
    if (m.hd < 0 || m.hd > 99) R.err(path + '.hd', 'should be from 0 to 99');
    if (Dice.max(m.hp) < 1) R.err(path + '.hp', 'should be at least 1');
    if (R.fields(m.fig, 'fig', path + '.fig')) {
      if (!BODY.includes(m.fig.shape)) R.note(path + '.fig.shape', `unknown shape "${m.fig.shape}", drawn as a plain figure`);
      if (!(m.fig.tall > 0 && m.fig.tall <= 200)) R.err(path + '.fig.tall', 'should be a height in feet');
    }
    if (isObj(m.cast)) {
      if (!whole(1, 40)(m.cast.lvl)) R.err(path + '.cast.lvl', 'should be a caster level');
      if (m.cast.type !== 'M' && m.cast.type !== 'C') R.err(path + '.cast.type', 'should be "M" or "C"');
      if (!isObj(m.cast.list)) R.err(path + '.cast.list', 'should be {spell: times}'); else for (const s of Object.keys(m.cast.list)) { if (!SPELLS[s]) R.err(`${path}.cast.list.${s}`, `unknown spell "${s}"`); else if (!whole(0, 99)(m.cast.list[s])) R.err(`${path}.cast.list.${s}`, 'should be how many times'); }
    }
    if (isObj(m.ranged)) { if (!Dice.valid(m.ranged.dmg)) R.err(path + '.ranged.dmg', 'should be dice'); if (!TYPES.range[0](m.ranged.range)) R.err(path + '.ranged.range', 'should be ' + TYPES.range[1]); }
    if (isObj(m.traits)) for (const k of Object.keys(m.traits)) {
      const t = own(TRAITS, k), v = m.traits[k];
      if (!t) R.note(`${path}.traits.${k}`, 'unknown trait, ignored'); else if (!TYPES[t][0](v)) R.err(`${path}.traits.${k}`, 'should be ' + TYPES[t][1]);
      else if (k === 'poison' && !['die', 'para', 'hurt'].includes(v.k)) R.err(`${path}.traits.poison.k`, 'should be "die", "para" or "hurt"');
      else if (k === 'breath' && (typeof v.type !== 'string' || (v.dmg !== undefined && !Dice.valid(v.dmg)))) R.err(`${path}.traits.breath`, 'should name a type, and its damage as dice');
    }
  }
  /* definitions carried by the file; a core item redefined is ignored */
  function checkDefs(R, defs) {
    const D = { items: {}, monsters: {} };
    if (defs === undefined || defs === null) return D;
    if (!isObj(defs)) { R.err('defs', 'should be an object'); return D; }
    for (const [kind, check] of [['items', checkItem], ['monsters', checkMonster]]) {
      const set = own(defs, kind); if (set === undefined || set === null) continue;
      if (!isObj(set)) { R.err('defs.' + kind, 'should be an object'); continue; }
      for (const id of Object.keys(set)) {
        const path = `defs.${kind}.${id}`;
        if (!ID.test(id)) { R.err(path, 'an ID is 1 to 40 letters, digits or underscores, starting with a letter'); continue; }
        if (kind === 'items' && CORE_ITEMS.has(id)) { R.note(path, 'the core list already has this item, and the core one is used'); continue; }
        check(R, set[id], path); if (isObj(set[id])) D[kind][id] = set[id];
      }
    }
    return D;
  }
  /* an item reference inside a file: core, a spell scroll, or defined in the file itself */
  function checkRef(R, D, ref, path) {
    if (typeof ref !== 'string') { R.err(path, 'should be an item, such as "longsword"'); return null; }
    const p = parseRef(ref);
    if (p.scroll !== undefined) { if (!SPELLS[p.scroll]) { R.err(path, `unknown spell "${p.scroll}"`); return null; } return { t: 'scroll' }; }
    const def = CORE_ITEMS.has(p.id) ? ITEMS[p.id] : own(D.items, p.id);
    if (!def) { R.err(path, `unknown item "${p.id}"` + (ITEMS[p.id] ? '; it is not in the core list, so the file must define it under defs.items' : '')); return null; }
    if ('n' in p && !(def.t === 'd' && whole(0, 999)(p.n))) { R.err(path, `"${ref}": only a charged device counts its charges, as in wand_fire#7`); return null; }
    return def;
  }

  /* ---------- campaigns ---------- */
  const cellOf = (map, x, y) => (Array.isArray(map.grid) && typeof map.grid[y] === 'string' ? map.grid[y][x] : undefined);
  const canStand = (map, x, y) => { const c = cellOf(map, x, y); return c !== undefined && (map.overland ? !'^~'.includes(c) : /[.,<>Da-z]/.test(c)); };
  function checkCampaign(R, f) {
    const D = checkDefs(R, f.defs);
    if (typeof f.id !== 'string' || !CAMPAIGN_ID.test(f.id)) R.err('id', 'a campaign ID is 2 to 40 small letters, digits or hyphens');
    if (!TYPES.name[0](f.title)) R.err('title', 'is missing');
    for (const k of ['modules', 'maps', 'quests']) if (!isObj(f[k])) R.err(k, f[k] === undefined ? 'is missing' : 'should be an object');
    if (!Array.isArray(f.order)) R.err('order', f.order === undefined ? 'is missing' : 'should be a list');
    if (R.errors.length && (!isObj(f.modules) || !isObj(f.maps) || !isObj(f.quests) || !Array.isArray(f.order))) return D;
    const { modules, maps, quests, order } = f;
    for (const k of ['modules', 'maps', 'quests']) for (const id of Object.keys(f[k])) if (!ID.test(id)) R.err(`${k}.${id}`, 'an ID is 1 to 40 letters, digits or underscores, starting with a letter');
    if (order.length < 1 || order.length > 20) R.err('order', 'a campaign holds 1 to 20 adventures');
    order.forEach((id, i) => { if (typeof id !== 'string' || !own(modules, id)) R.err(`order[${i}]`, `unknown adventure "${String(id)}"`); else if (order.indexOf(id) !== i) R.err(`order[${i}]`, `"${id}" is listed twice`); });
    for (const id of Object.keys(modules)) if (!order.includes(id)) R.err('modules.' + id, 'is not in the order list');

    const ref = (r, path) => checkRef(R, D, r, path), refs = (list, path) => { if (list !== undefined && list !== null && Array.isArray(list)) list.forEach((r, i) => ref(r, `${path}[${i}]`)); };
    const quest = (id, path) => { if (id !== undefined && id !== null && !own(quests, id)) R.err(path, `unknown commission "${String(id)}"`); };
    const mons = (list, path) => {
      if (!Array.isArray(list)) return;
      if (!list.length) R.err(path, 'should name at least one creature');
      list.forEach((m, i) => {
        const p = `${path}[${i}]`;
        if (!Array.isArray(m) || m.length < 2 || typeof m[0] !== 'string') return R.err(p, 'should be [creature, how many]');
        if (!own(D.monsters, m[0])) R.err(p, `unknown monster "${m[0]}"` + (MONSTERS[m[0]] ? '; the file must define it under defs.monsters' : ''));
        if (!Dice.valid(m[1]) || Dice.max(m[1]) < 1) R.err(p, 'how many should be a number or dice such as 1d4+1'); else if (Dice.max(m[1]) > 60) R.err(p, 'is more than 60 creatures');
      });
    };
    /* [map, x, y, dir]: a place to arrive at */
    const arrive = (to, path) => {
      if (!Array.isArray(to) || typeof to[0] !== 'string' || !Number.isInteger(to[1]) || !Number.isInteger(to[2]) || (to[3] !== undefined && !TYPES.dir[0](to[3]))) return R.err(path, 'should be [map, x, y, dir]');
      const m = own(maps, to[0]); if (!m) return R.err(path, `unknown map "${to[0]}"`);
      if (!canStand(m, to[1], to[2])) { const c = cellOf(m, to[1], to[2]); R.err(path, `arrives at ${to[1]},${to[2]} on ${to[0]}, which is ${c === undefined ? 'off the map' : `not a square one can stand on ("${c}")`}`); }
    };
    const reveal = (r, path) => { if (r === undefined || r === null || !Array.isArray(r)) return; const m = own(maps, r[0]); if (!m || !m.overland) R.err(path, `unknown region "${String(r[0])}"`); else if (typeof r[1] !== 'string' || !own(m.sites || {}, r[1])) R.err(path, `${r[0]} has no place "${String(r[1])}"`); };

    for (const id of Object.keys(maps)) {
      const m = maps[id], path = 'maps.' + id, over = isObj(m) && m.overland === true;
      if (!R.fields(m, over ? 'region' : 'map', path)) continue;
      const g = m.grid;
      if (g.length < 5 || g.length > 64) { R.err(path + '.grid', 'should have 5 to 64 rows'); continue; }
      if (!g.every(r => typeof r === 'string')) { R.err(path + '.grid', 'every row should be text'); continue; }
      const w = g[0].length; let fine = true;
      if (w < 5 || w > 64) { R.err(path + '.grid', 'rows should be 5 to 64 squares wide'); continue; }
      g.forEach((r, y) => { if (r.length !== w) { R.err(`${path}.grid[${y}]`, `has ${r.length} squares where the first row has ${w}`); fine = false; } });
      if (!fine) continue;
      const seen = new Map(), ok = over ? GROUND : LOCAL;
      g.forEach((r, y) => { for (let x = 0; x < w; x++) { const c = r[x]; if (!ok.test(c)) R.err(`${path}.grid[${y}]`, `unknown square "${c}" at column ${x}`); seen.set(c, (seen.get(c) || 0) + 1); } });
      if (over) {
        for (const c of seen.keys()) if (/[A-Z]/.test(c) && c !== 'T' && !own(m.sites, c)) R.err(path + '.sites', `the map has a place "${c}" with no record`);
        for (const k of Object.keys(m.sites)) {
          const s = m.sites[k], p = `${path}.sites.${k}`;
          if (!/^[A-SU-Z]$/.test(k)) { R.err(p, 'a place is one capital letter other than T'); continue; }
          if (!seen.has(k)) R.err(p, 'is not on the map');
          if (!R.fields(s, 'site', p)) continue;
          if (s.enter) arrive(s.enter, p + '.enter');
          quest(s.needQuest, p + '.needQuest'); quest(s.done, p + '.done'); reveal(s.reveal, p + '.reveal');
          if (s.fight && R.fields(s.fight, 'fight', p + '.fight')) { mons(s.fight.mons, p + '.fight.mons'); refs(s.fight.items, p + '.fight.items'); quest(s.fight.quest, p + '.fight.quest'); }
          if (s.cache && R.fields(s.cache, 'cache', p + '.cache')) { refs(s.cache.items, p + '.cache.items'); quest(s.cache.quest, p + '.cache.quest'); }
          if (Array.isArray(s.shop)) refs(s.shop, p + '.shop');
        }
        if (isObj(m.enc)) for (const c of Object.keys(m.enc)) {
          if (!Array.isArray(m.enc[c])) { R.err(`${path}.enc.${c}`, 'should be a list'); continue; }
          if (!'.=+Tn%'.includes(c)) R.note(`${path}.enc.${c}`, 'nobody walks on that ground');
          m.enc[c].forEach((e, i) => { const p = `${path}.enc.${c}[${i}]`; if (R.fields(e, 'encounter', p)) mons(e.mons, p + '.mons'); });
        }
        continue;
      }
      const ev = m.ev || {}, locs = m.locs || {}, stairs = m.stairs || {};
      for (const c of seen.keys()) {
        if (/[a-z]/.test(c) && !own(ev, c)) R.err(path + '.ev', `the map has a letter "${c}" with no event`);
        if (/[1-9]/.test(c) && !own(locs, c)) R.err(path + '.locs', `the map has a door "${c}" with no service`);
        if ((c === '<' || c === '>') && !own(stairs, c)) R.err(path + '.stairs', `the map has a stair "${c}" that leads nowhere`);
        if ((c === '<' || c === '>') && seen.get(c) > 1) R.err(path + '.grid', `has more than one "${c}"`);
        if (c === 'G' && !m.exit) R.err(path + '.exit', 'the map has a gate that leads nowhere');
      }
      for (const k of Object.keys(locs)) { if (!/^[1-9]$/.test(k) || !seen.has(k)) R.err(`${path}.locs.${k}`, 'is not a door on the map'); if (!SERVICE_IDS.includes(locs[k])) R.err(`${path}.locs.${k}`, `unknown service "${String(locs[k])}"`); }
      for (const k of Object.keys(stairs)) { if (k !== '<' && k !== '>') R.err(`${path}.stairs.${k}`, 'a stair is "<" or ">"'); else if (!seen.has(k)) R.err(`${path}.stairs.${k}`, 'is not on the map'); arrive(stairs[k], `${path}.stairs.${k}`); }
      if (m.exit) arrive(m.exit, path + '.exit');
      if (m.start) { if (!Number.isInteger(m.start.x) || !Number.isInteger(m.start.y) || (m.start.dir !== undefined && !TYPES.dir[0](m.start.dir))) R.err(path + '.start', 'should be {x, y, dir}'); else if (!canStand(m, m.start.x, m.start.y)) R.err(path + '.start', `${m.start.x},${m.start.y} is not a square one can stand on`); }
      if (m.keyItem) ref(m.keyItem, path + '.keyItem');
      if (m.traps) for (const k of Object.keys(m.traps)) { const q = /^(\d{1,2}),(\d{1,2})$/.exec(k), c = q && cellOf(m, +q[1], +q[2]); if (!q || c === undefined || !/[.,Da-z]/.test(c)) R.err(`${path}.traps.${k}`, 'is not a square of open floor'); if (typeof m.traps[k] !== 'string' || !own(TRAPS, m.traps[k])) R.err(`${path}.traps.${k}`, `unknown trap "${String(m.traps[k])}"`); }
      if (m.wander) { const t = m.wander.table; if (!TYPES.pct[0](m.wander.p)) R.err(path + '.wander.p', 'should be ' + TYPES.pct[1]); if (!Array.isArray(t)) R.err(path + '.wander.table', 'should be a list'); else t.forEach((e, i) => { const p = `${path}.wander.table[${i}]`; if (R.fields(e, 'encounter', p)) mons(e.mons, p + '.mons'); }); }
      for (const k of Object.keys(ev)) {
        const e = ev[k], p = `${path}.ev.${k}`;
        if (!/^[a-z]$/.test(k)) { R.err(p, 'an event is one small letter'); continue; }
        if (!seen.has(k)) R.err(p, 'is not on the map');
        if (!R.fields(e, 'event', p)) continue;
        if (!['enc', 'chest', 'text'].includes(e.t)) { R.err(p + '.t', `unknown kind of event "${e.t}"`); continue; }
        if (e.t === 'enc' && !Array.isArray(e.mons)) R.err(p + '.mons', 'is missing');
        if (e.t === 'text' && typeof e.text !== 'string') R.err(p + '.text', 'is missing');
        mons(e.mons, p + '.mons'); refs(e.items, p + '.items'); quest(e.quest, p + '.quest');
        if (e.guard && !(own(ev, e.guard) && ev[e.guard].t === 'enc')) R.err(p + '.guard', `"${e.guard}" is not a fight on this map`);
        if (e.trap && !own(TRAPS, e.trap)) R.err(p + '.trap', `unknown trap "${e.trap}"`);
      }
    }
    for (const id of Object.keys(quests)) {
      const q = quests[id], path = 'quests.' + id; if (!R.fields(q, 'quest', path)) continue;
      if (q.needItem) { const it = ref(q.needItem, path + '.needItem'); if (it && it.t !== 'q') R.note(path + '.needItem', 'is not a quest item, so it can be sold or lost'); }
      reveal(q.reveal, path + '.reveal');
    }
    for (const id of Object.keys(modules)) {
      const m = modules[id], path = 'modules.' + id; if (!R.fields(m, 'module', path)) continue;
      const hub = own(maps, m.hub);
      if (!hub) R.err(path + '.hub', `unknown map "${m.hub}"`); else if (hub.overland) R.err(path + '.hub', 'should be a town, not a region'); else { if (!hub.start) R.err(`maps.${m.hub}.start`, 'is missing; an adventure begins here'); if (!hub.safe) R.note(`maps.${m.hub}`, 'the hub is not marked safe, so nobody can rest or travel from it'); if (!Object.values(hub.locs || {}).includes('hall')) R.err(`maps.${m.hub}.locs`, 'has no hall, so nobody can give out or pay for work'); }
      m.maps.forEach((k, i) => { if (typeof k !== 'string' || !own(maps, k)) R.err(`${path}.maps[${i}]`, `unknown map "${String(k)}"`); }); if (hub && !m.maps.includes(m.hub)) R.err(path + '.maps', 'does not list the hub');
      m.quests.forEach((k, i) => quest(k === null ? 'null' : k, `${path}.quests[${i}]`)); m.side.forEach((k, i) => quest(k === null ? 'null' : k, `${path}.side[${i}]`));
      if (!m.quests.length) R.err(path + '.quests', 'should name at least one commission'); else if (m.final !== m.quests[m.quests.length - 1]) R.err(path + '.final', 'should be the last of quests');
      if (m.levels.length !== 2 || !m.levels.every(whole(1, 20)) || m.levels[0] > m.levels[1]) R.err(path + '.levels', 'should be [lowest, highest]');
      if (m.diff < 1 || m.diff > 4) R.err(path + '.diff', 'should be from 1 to 4');
      if (m.next !== null && m.next !== undefined && !own(modules, m.next)) R.err(path + '.next', `"${String(m.next)}" is not an adventure in this file`);
      for (const k of ['place', 'giver', 'trainer']) if (own(m.names, k) !== undefined && typeof m.names[k] !== 'string') R.err(`${path}.names.${k}`, 'should be text'); else if (!own(m.names, k)) R.note(`${path}.names.${k}`, 'is missing, so a plain name is used');
      if (m.shops) for (const k of Object.keys(m.shops)) { if (!Array.isArray(m.shops[k])) R.err(`${path}.shops.${k}`, 'should be a list'); else refs(m.shops[k], `${path}.shops.${k}`); }
    }
    if (!R.errors.length) for (const id of order) finishable(R, f, id);
    return D;
  }
  /* Can the main work be done from the hub? Doors open, locks give, secrets are found; stairs, gates and places
     are taken, and a barred place opens once its commission's deed has been reached. */
  function finishable(R, f, mid) {
    const { maps, quests } = f, m = f.modules[mid], hub = maps[m.hub], been = new Map(), queue = [], events = new Set(), services = new Set(), barred = [];
    const visit = (id, x, y) => { let s = been.get(id); if (!s) been.set(id, s = new Set()); const k = y * 100 + x; if (!s.has(k)) { s.add(k); queue.push([id, x, y]); } };
    const go = to => visit(to[0], to[1], to[2]);
    const deed = q => { const need = quests[q].needItem; for (const key of events) { const [id, k, part] = key.split(':'), rec = part ? maps[id].sites[k][part] : maps[id].ev[k]; if (rec.guard && !events.has(id + ':' + rec.guard)) continue; if (rec.quest === q || (need && (rec.items || []).some(r => parseRef(r).id === need))) return true; } return false; };
    visit(m.hub, hub.start.x, hub.start.y);
    for (;;) {
      while (queue.length) {
        const [id, x, y] = queue.pop(), map = maps[id], c = cellOf(map, x, y);
        if (map.overland) {
          const s = own(map.sites, c);
          if (s) { if (s.fight) events.add(`${id}:${c}:fight`); if (s.cache) events.add(`${id}:${c}:cache`); if (s.enter) { if (s.needQuest) barred.push(s); else go(s.enter); } if (s.home) visit(m.hub, hub.start.x, hub.start.y); }
          for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const n = cellOf(map, x + i, y + j); if (n !== undefined && n !== '^' && n !== '~') visit(id, x + i, y + j); }
          continue;
        }
        if (/[a-z]/.test(c)) events.add(id + ':' + c);
        if (c === '<' || c === '>') go(map.stairs[c]);
        for (const [i, j] of DIRS) { const n = cellOf(map, x + i, y + j); if (n === undefined || '#HBTF'.includes(n)) continue; if (n === 'G') go(map.exit); else if (/[1-9]/.test(n)) { if (id === m.hub) services.add(map.locs[n]); } else visit(id, x + i, y + j); }
      }
      const open = barred.findIndex(s => deed(s.needQuest)); if (open < 0) break;
      go(barred.splice(open, 1)[0].enter);
    }
    if (!services.has('hall')) R.err(`modules.${mid}.hub`, 'the hall cannot be reached from the start, so nobody can give out or pay for work');
    m.quests.forEach((q, i) => { if (!deed(q)) R.err(`modules.${mid}.quests[${i}]`, `"${q}" cannot be completed: nothing that settles it can be reached from the hub`); });
    m.side.forEach((q, i) => { if (!deed(q)) R.note(`modules.${mid}.side[${i}]`, `"${q}" cannot be completed from the hub`); });
  }

  /* ---------- heroes ---------- */
  function checkHeroes(R, f) {
    const D = checkDefs(R, f.defs), out = [], uids = new Set();
    if (!Array.isArray(f.heroes) || f.heroes.length < 1 || f.heroes.length > 6) { R.err('heroes', 'should be a list of one to six heroes'); return { D, heroes: out }; }
    f.heroes.forEach((h, i) => { const r = checkHero(R, D, h, `heroes[${i}]`, uids); if (r) out.push(r); });
    return { D, heroes: out };
  }
  const HP_DIE = cls => CLASSES[cls].die;
  function checkHero(R, D, h, path, uids) {
    const before = R.errors.length;
    if (!R.fields(h, 'hero', path)) return null;
    const who = `${path} (${h.name})`, r = {};
    if (h.name.length < 1 || h.name.length > 40 || !h.name.trim()) R.err(path + '.name', 'should be 1 to 40 characters');
    if (!own(RACES, h.race)) R.err(path + '.race', `unknown race "${h.race}"`);
    if (!own(CLASSES, h.cls)) R.err(path + '.cls', `unknown class "${h.cls}"`);
    if (!own(ALIGNS, h.align)) R.err(path + '.align', `unknown alignment "${h.align}"`);
    if (R.errors.length > before) return null;
    if (!Rules.legalClass(h.race, h.cls)) R.err(path, `${RACES[h.race].name} ${CLASSES[h.cls].name.toLowerCase()}: that race cannot take that class`);
    if (!Rules.legalAlign(h.cls, h.align)) R.err(path, `a ${CLASSES[h.cls].name.toLowerCase()} cannot be ${ALIGNS[h.align]}`);
    for (const k of ABILITIES) if (h[k] < 3 || h[k] > 19) R.err(`${path}.${k}`, 'should be from 3 to 19');
    if (h.maxhp < 1 || h.xp < 0) R.err(path + (h.maxhp < 1 ? '.maxhp' : '.xp'), 'is too low');
    /* what can be put right, is, and said */
    r.uid = typeof h.uid === 'string' && UID.test(h.uid) && !uids.has(h.uid) ? h.uid : Rules.uid();
    if (r.uid !== h.uid) R.note(who, h.uid === undefined ? 'had no identity of its own and has been given one' : 'has been given a new identity'); uids.add(r.uid);
    for (const k of ['name', 'race', 'cls', 'align']) r[k] = h[k];
    r.color = /^#[0-9a-fA-F]{6}$/.test(h.color) ? h.color : '#8a8f98'; if (r.color !== h.color) R.note(who, 'had no usable color');
    for (const k of ABILITIES) r[k] = h[k];
    r.strx = whole(0, 100)(h.strx) ? h.strx : 0; if (h.strx !== undefined && r.strx !== h.strx) R.note(who, 'exceptional strength was out of range');
    if (h.cls === 'F') { r.spec = SPEC_WEAPONS.includes(h.spec) ? h.spec : 'longsword'; if (r.spec !== h.spec) R.note(who, 'had no weapon of choice, and now has the long sword'); } else if (h.spec !== undefined && h.spec !== null) r.spec = h.spec;
    if (h.cls === 'R') { r.foe = typeof h.foe === 'string' && own(RANGER_FOES, h.foe) ? h.foe : 'goblin'; if (r.foe !== h.foe) R.note(who, 'had no chosen enemy, and now has goblins'); } else if (h.foe !== undefined && h.foe !== null) r.foe = h.foe;
    r.lvl = h.lvl;
    const lo = xpFor(h.cls, h.lvl), hi = h.lvl >= 19 ? Infinity : xpFor(h.cls, h.lvl + 2) - 1; r.xp = clamp(Math.floor(h.xp), lo, hi);
    if (r.xp !== h.xp) R.note(who, `experience of ${commas(h.xp)} does not belong to level ${h.lvl}, and is now ${commas(r.xp)}`);
    r.maxhp = clamp(Math.floor(h.maxhp), 1, h.lvl * (HP_DIE(h.cls) + 5)); if (r.maxhp !== h.maxhp) R.note(who, `${h.maxhp} hit points is more than anyone of level ${h.lvl} has, and is now ${r.maxhp}`);
    /* gear, tried on against a stand-in so that the real registry is not touched */
    const temp = [], shadow = ref => { const p = parseRef(ref); if (p.scroll !== undefined || CORE_ITEMS.has(p.id)) return ref; const k = '~/' + p.id; if (!ITEMS[k]) { ITEMS[k] = D.items[p.id]; temp.push(k); } return '~/' + ref; };
    r.eq = {}; r.inv = [];
    try {
      const wearer = { ...h, eq: {}, inv: [] }, spare = [];
      for (const s of Object.keys(h.eq)) {
        const ref = h.eq[s]; if (ref === null || ref === undefined || ref === '') continue;
        const def = checkRef(R, D, ref, `${path}.eq.${s}`); if (!def) continue;
        if (def.t === 'q') { R.note(who, `${def.name} belongs to its adventure and stays behind`); continue; }
        const can = Rules.canUse(wearer, shadow(ref));
        if (!HERO_SLOTS.includes(s) || !Rules.slotsFor(shadow(ref)).includes(s)) { spare.push(ref); R.note(who, `${def.name || 'an item'} does not go there, and is in the pack`); } else if (can !== true) { spare.push(ref); R.note(who, `cannot use ${def.name || 'an item'}, so it is in the pack`); } else r.eq[s] = ref;
      }
      if (r.eq.shield && r.eq.melee) { const w = itemOf(shadow(r.eq.melee)); if (w && w.two) { spare.push(r.eq.shield); delete r.eq.shield; R.note(who, 'needs both hands for that weapon, so the shield is in the pack'); } }
      h.inv.forEach((ref, i) => { const def = checkRef(R, D, ref, `${path}.inv[${i}]`); if (!def) return; if (def.t === 'q') R.note(who, `${def.name} belongs to its adventure and stays behind`); else r.inv.push(ref); });
      r.inv.push(...spare);
    } finally { for (const k of temp) delete ITEMS[k]; }
    r.book = []; r.prep = {};
    if (h.book !== undefined && h.book !== null) { if (!Array.isArray(h.book)) R.err(path + '.book', 'should be a list of spells'); else h.book.forEach((s, i) => { if (typeof s !== 'string' || !SPELLS[s]) R.err(`${path}.book[${i}]`, `unknown spell "${String(s)}"`); else if (SPELLS[s].type !== 'M') R.note(who, `${SPELLS[s].name} is not a wizard’s spell, and is left out of the book`); else if (!r.book.includes(s)) r.book.push(s); }); }
    if (h.prep !== undefined && h.prep !== null) { if (!isObj(h.prep)) R.err(path + '.prep', 'should be {spell: copies}'); else for (const s of Object.keys(h.prep)) { if (!SPELLS[s]) R.err(`${path}.prep.${s}`, `unknown spell "${s}"`); else if (!whole(0, 99)(h.prep[s])) R.err(`${path}.prep.${s}`, 'should be how many copies'); else r.prep[s] = h.prep[s]; } }
    if (h.dead) r.dead = true;
    if (h.look !== undefined) r.look = h.look;
    return R.errors.length > before ? null : r;
  }

  /* ---------- saved games ---------- */
  function checkSave(R, f) {
    const g = f.game, bad = (p, m) => R.err('game' + p, m), D = { items: {}, monsters: {} };
    if (!isObj(g)) { R.err('game', g === undefined ? 'is missing' : 'should be an object'); return { D }; }
    if (typeof g.module !== 'string') bad('.module', 'is missing');
    if (typeof g.map !== 'string') bad('.map', 'is missing');
    for (const k of ['x', 'y', 'time', 'gold']) if (!Number.isFinite(g[k])) bad('.' + k, 'should be a number');
    if (!Array.isArray(g.roster) || !g.roster.length) bad('.roster', 'should be a list of heroes');
    if (!Array.isArray(g.party) || !g.party.length) bad('.party', 'should be a list');
    for (const k of ['flags', 'mods', 'seen', 'quests', 'ground', 'bestiary', 'rumors']) if (g[k] !== undefined && !isObj(g[k])) bad('.' + k, 'should be an object');
    if (g.journal !== undefined && !Array.isArray(g.journal)) bad('.journal', 'should be a list');
    if (R.errors.length) return { D };
    g.roster.forEach((h, i) => { const p = `.roster[${i}]`; if (!isObj(h) || typeof h.id !== 'string' || typeof h.name !== 'string' || !own(CLASSES, h.cls) || !own(RACES, h.race) || !Number.isInteger(h.lvl) || !Number.isFinite(h.hp) || !Number.isFinite(h.maxhp) || !isObj(h.eq) || !Array.isArray(h.inv)) bad(p, 'is not a hero this game can read'); });
    g.party.forEach((id, i) => { if (!g.roster.some(h => isObj(h) && h.id === id)) bad(`.party[${i}]`, `"${String(id)}" is not in the roster`); });
    const own1 = isObj(f.defs) && isObj(f.defs.items) ? f.defs.items : {}, mine = isObj(g.defs) && isObj(g.defs.items) ? g.defs.items : {};
    for (const set of [own1, mine]) for (const id of Object.keys(set)) { const T = new Report(); checkItem(T, set[id], 'defs.items.' + id); if (T.errors.length) T.errors.forEach(e => R.err('', e)); else D.items[id] = set[id]; }
    /* the campaigns it was made on */
    const needs = Array.isArray(f.needs) ? f.needs : [], packs = Array.isArray(f.campaigns) ? f.campaigns : [], install1 = [];
    if (!needs.length) R.err('needs', 'should list the campaigns this journey was made on');
    needs.forEach((n, i) => {
      if (!isObj(n) || typeof n.id !== 'string') return R.err(`needs[${i}]`, 'should be {id, title, print}');
      const have = CAMPAIGNS.get(n.id), called = typeof n.title === 'string' ? `“${n.title}”` : `"${n.id}"`;
      if (have) { if (n.print && printOf(have) !== n.print) R.err(`needs[${i}]`, `this journey was made on a different version of ${called} from the one in this game`); return; }
      const k = packs.findIndex(p => isObj(p) && p.id === n.id); if (k < 0) return R.err(`needs[${i}]`, `this journey needs the campaign ${called}, which is not in this game or in the file`);
      const T = new Report(); const bad1 = poisoned(packs[k]); if (bad1) T.err('', bad1); else checkCampaign(T, packs[k]); T.errors.slice(0, 5).forEach(e => R.err(`campaigns[${k}]`, e));
      if (!T.errors.length && n.print && campaignPrint(packs[k]) !== n.print) R.err(`campaigns[${k}]`, `is not the version of ${called} that this journey was made on`);
      if (!T.errors.length) install1.push(packs[k]);
    });
    if (!R.errors.length) {
      const [cid, plain] = split(g.map), pack = cid && install1.find(p => p.id === cid), map = pack ? own(pack.maps, plain) : MAPS[g.map];
      if (!map) bad('.map', `unknown map "${g.map}"`); else if (!canStand(map, g.x, g.y) && !/[LS]/.test(cellOf(map, g.x, g.y) || '')) bad('', `the company stands at ${g.x},${g.y}, which is not open ground on ${map.name}`);
      const [mc, mp] = split(g.module), mpack = mc && install1.find(p => p.id === mc); if (!(mpack ? own(mpack.modules, mp) : MODULES[g.module])) bad('.module', `unknown adventure "${g.module}"`);
    }
    return { D, install: install1 };
  }
  const split = id => { const k = String(id).indexOf('/'); return k < 0 ? ['', String(id)] : [id.slice(0, k), id.slice(k + 1)]; };

  /* ---------- one look at a file, changing nothing ---------- */
  /* the one that is here already with the same content, under its own name or beside it as a copy */
  const twinOf = (id, print) => [...CAMPAIGNS.values()].find(c => (c.id === id || (c.id.startsWith(id + '-') && /^\d+$/.test(c.id.slice(id.length + 1)))) && printOf(c) === print);
  /* a file nobody foresaw is refused like any other: it must never stop the game */
  function check(input) {
    try { return examine(input); } catch (e) { return { ok: false, kind: null, errors: ['This file cannot be read to the end: something in it is not in the shape the game expects.'], notes: [], summary: null }; }
  }
  function examine(input) {
    const R = new Report(), out = { ok: false, kind: null, errors: R.errors, notes: R.notes, summary: null };
    let f = input;
    if (typeof input === 'string') {
      if (!input.trim()) { R.err('', 'The file is empty.'); return out; }
      if (input.length > MAX_BYTES || (input.length > MAX_BYTES / 3 && new TextEncoder().encode(input).length > MAX_BYTES)) { R.err('', 'The file is larger than 5 MB.'); return out; }
      try { f = JSON.parse(input.charCodeAt(0) === 0xFEFF ? input.slice(1) : input); } catch (e) { R.err('', /^\s*[[{]/.test(input) ? 'The file is damaged or incomplete: it is not whole JSON. ' + String(e.message).slice(0, 160) : 'This is not an Emberfall file.'); return out; }
    }
    if (!isObj(f) || f.format !== FORMAT) { R.err('', 'This is not an Emberfall file.'); return out; }
    if (!Number.isInteger(f.formatVersion) || f.formatVersion < 1) { R.err('formatVersion', 'is missing'); return out; }
    if (f.formatVersion > VERSION) { R.err('', `This file was made by a newer game (format ${f.formatVersion}). This one reads format ${VERSION}.`); return out; }
    if (!['heroes', 'campaign', 'save'].includes(f.kind)) { R.err('kind', `unknown kind of file "${String(f.kind)}"`); return out; }
    out.kind = f.kind;
    const bad = poisoned(f); if (bad) { R.err('', bad); return out; }
    let plan;
    if (f.kind === 'heroes') { plan = checkHeroes(R, f); out.summary = { heroes: plan.heroes.map(h => ({ uid: h.uid, name: h.name, race: h.race, cls: h.cls, align: h.align, lvl: h.lvl, dead: !!h.dead, color: h.color, maxhp: h.maxhp, gear: Object.values(h.eq).map(r => refName(plan.D, r)) })) }; }
    else if (f.kind === 'campaign') {
      plan = { D: checkCampaign(R, f) };
      if (!R.errors.length) {
        const print = campaignPrint(f), twin = twinOf(f.id, print), have = twin || CAMPAIGNS.get(f.id);
        out.summary = { id: f.id, title: f.title, author: text(f.author) ? f.author : '', version: text(f.version) ? f.version : '', blurb: text(f.blurb) ? f.blurb : '', print, status: !have || (have.removed && twin) ? 'new' : twin ? 'same' : 'different', builtIn: !!(have && have.builtIn),
          adventures: f.order.map(id => { const m = f.modules[id]; return { id, code: m.code, name: m.name, lvl: m.lvl, levels: m.levels, size: m.size }; }), counts: { adventures: f.order.length, maps: Object.keys(f.maps).length, quests: Object.keys(f.quests).length, items: Object.keys(plan.D.items).length, monsters: Object.keys(plan.D.monsters).length } };
      }
    } else {
      plan = checkSave(R, f);
      const g = isObj(f.game) ? f.game : {}, m = isObj(g.meta) ? g.meta : {};
      out.summary = { leader: m.leader, where: m.where, when: m.when, adventure: m.mod, gold: g.gold, party: Array.isArray(g.party) && Array.isArray(g.roster) ? g.party.map(id => g.roster.find(h => isObj(h) && h.id === id)).filter(Boolean).map(h => ({ name: String(h.name), cls: h.cls, race: h.race, lvl: h.lvl, dead: !!h.dead, color: h.color })) : [], needs: Array.isArray(f.needs) ? f.needs.filter(isObj).map(n => ({ id: n.id, title: n.title })) : [] };
    }
    out.ok = !R.errors.length; out.file = f; out.plan = plan;
    return out;
  }
  const refName = (D, ref) => { const p = parseRef(ref); if (p.scroll !== undefined) return itemName(ref); const it = CORE_ITEMS.has(p.id) ? ITEMS[p.id] : own(D.items, p.id); return it ? it.name + ('n' in p ? ` (${p.n})` : '') : p.id; };
  const inspect = input => { const c = check(input); return { ok: c.ok, kind: c.kind, errors: c.errors, notes: c.notes, summary: c.summary }; };

  /* ---------- installing ----------
     Built-in records keep their plain IDs; an imported campaign's become <campaign>/<id>. A definition the game
     already has under the plain ID is used as it is, except quest items, which always belong to their campaign. */
  function install(f, { id = f.id, builtIn = false } = {}) {
    const P = builtIn ? '' : id + '/', D = isObj(f.defs) ? f.defs : {}, items = isObj(D.items) ? D.items : {}, beasts = isObj(D.monsters) ? D.monsters : {}, cacheI = new Map(), cacheM = new Map();
    const item = k => { if (!P || CORE_ITEMS.has(k) || !own(items, k)) return k; if (!cacheI.has(k)) cacheI.set(k, items[k].t !== 'q' && ITEMS[k] && same(cleanItem(ITEMS[k]), cleanItem(items[k])) ? k : P + k); return cacheI.get(k); };
    const beast = k => { if (!P || !own(beasts, k)) return k; if (!cacheM.has(k)) cacheM.set(k, MONSTERS[k] && same(cleanMonster(MONSTERS[k]), cleanMonster(beasts[k])) ? k : P + k); return cacheM.get(k); };
    const ref = r => { if (typeof r !== 'string' || r.startsWith('scroll:')) return r; const h = r.indexOf('#'); return h < 0 ? item(r) : item(r.slice(0, h)) + r.slice(h); };
    const mons = l => l.map(m => [beast(m[0]), m[1]]), to = a => [P + a[0], ...a.slice(1)], table = l => l.map(e => ({ ...e, mons: mons(e.mons) }));
    const loot = e => { const o = { ...e }; if (o.items) o.items = o.items.map(ref); if (o.mons) o.mons = mons(o.mons); if (o.quest) o.quest = P + o.quest; return o; };
    const each = (set, fn) => { const o = {}; for (const k of Object.keys(set)) o[k] = fn(set[k], k); return o; };
    if (P) { for (const k of Object.keys(items)) if (!CORE_ITEMS.has(k) && item(k) !== k) ITEMS[item(k)] = copyOf(items[k]); for (const k of Object.keys(beasts)) if (beast(k) !== k) MONSTERS[beast(k)] = copyOf(beasts[k]); }
    for (const k of Object.keys(f.maps)) {
      const m = { ...f.maps[k], id: P + k };
      if (m.stairs) m.stairs = each(m.stairs, to); if (m.exit) m.exit = to(m.exit); if (m.keyItem) m.keyItem = ref(m.keyItem);
      if (m.ev) m.ev = each(m.ev, loot); if (m.wander) m.wander = { ...m.wander, table: table(m.wander.table) }; if (m.enc) m.enc = each(m.enc, table);
      if (m.sites) m.sites = each(m.sites, s => { const o = { ...s }; if (o.enter) o.enter = to(o.enter); if (o.reveal) o.reveal = to(o.reveal); if (o.needQuest) o.needQuest = P + o.needQuest; if (o.done) o.done = P + o.done; if (o.fight) o.fight = loot(o.fight); if (o.cache) o.cache = loot(o.cache); if (Array.isArray(o.shop)) o.shop = o.shop.map(ref); return o; });
      MAPS[P + k] = m;
    }
    for (const k of Object.keys(f.quests)) { const q = { ...f.quests[k] }; if (q.needItem) q.needItem = ref(q.needItem); if (q.reveal) q.reveal = to(q.reveal); QUESTS[P + k] = q; }
    for (const k of f.order) {
      const m = { ...f.modules[k], id: P + k, campaign: id }; m.hub = P + m.hub; m.maps = m.maps.map(x => P + x); m.next = m.next ? P + m.next : null; m.quests = m.quests.map(x => P + x); m.side = m.side.map(x => P + x); m.final = P + m.final;
      if (m.shops) m.shops = each(m.shops, l => l.map(ref)); MODULES[P + k] = m;
    }
    CAMPAIGNS.set(id, { id, title: f.title, blurb: f.blurb || '', author: f.author || '', version: f.version || '', builtIn, order: f.order.map(k => P + k), file: f, print: '' });
    return id;
  }
  function uninstall(id) {
    const c = CAMPAIGNS.get(id); if (!c || c.builtIn) return;
    for (const set of [MODULES, MAPS, QUESTS, ITEMS, MONSTERS]) for (const k of Object.keys(set)) if (k.startsWith(id + '/')) delete set[k];
    CAMPAIGNS.delete(id);
  }

  /* ---------- writing files ---------- */
  const envelope = kind => ({ format: FORMAT, formatVersion: VERSION, kind, exported: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), madeBy: MADE_BY });
  /* every record a built-in campaign leans on, gathered from the places that can name one */
  function gather(modules, maps, quests) {
    const items = new Set(), beasts = new Set(), ref = r => { const p = parseRef(r); if (p && p.id && !CORE_ITEMS.has(p.id) && ITEMS[p.id]) items.add(p.id); }, mons = l => (l || []).forEach(m => beasts.add(m[0])), loot = e => { if (!e) return; (e.items || []).forEach(ref); mons(e.mons); };
    for (const m of modules) for (const l of Object.values(m.shops || {})) l.forEach(ref);
    for (const m of maps) { if (m.keyItem) ref(m.keyItem); Object.values(m.ev || {}).forEach(loot); (m.wander ? m.wander.table : []).forEach(loot); Object.values(m.enc || {}).forEach(l => l.forEach(loot)); for (const s of Object.values(m.sites || {})) { loot(s.fight); loot(s.cache); if (Array.isArray(s.shop)) s.shop.forEach(ref); } }
    for (const q of quests) if (q.needItem) ref(q.needItem);
    const out = { items: {}, monsters: {} }; for (const k of [...items].sort()) out.items[k] = cleanItem(ITEMS[k]); for (const k of [...beasts].sort()) out.monsters[k] = cleanMonster(MONSTERS[k]);
    return out;
  }
  function exportCampaign(id) {
    const c = CAMPAIGNS.get(id); if (!c) return null;
    if (!c.builtIn) return { ...copyOf(c.file), id };
    const f = c.file, modules = {}, maps = {}, quests = {};
    for (const k of f.order) { modules[k] = pickFields(f.modules[k], 'module'); if (!own(f.modules, modules[k].next)) modules[k].next = null; }
    for (const k of Object.keys(f.maps)) { maps[k] = cleanMap(f.maps[k]); if (maps[k].sites) maps[k].sites = Object.fromEntries(Object.entries(maps[k].sites).map(([s, r]) => [s, pickFields(r, 'site')])); }
    for (const k of Object.keys(f.quests)) quests[k] = pickFields(f.quests[k], 'quest');
    return copyOf({ ...envelope('campaign'), id: c.id, version: c.version, title: c.title, author: c.author, blurb: c.blurb, order: f.order, modules, maps, quests, defs: gather(Object.values(modules), Object.values(maps), Object.values(quests)) });
  }
  const printOf = c => c.print || (c.print = campaignPrint(c.builtIn ? exportCampaign(c.id) : c.file));

  /* heroes leave with everything they carry and the definition of anything unusual */
  function packer() {
    const defs = {}, given = new Map();
    return { defs, ref(r) {
      if (r.startsWith('scroll:')) return r;
      const h = r.indexOf('#'), id = h < 0 ? r : r.slice(0, h), tail = h < 0 ? '' : r.slice(h);
      if (CORE_ITEMS.has(id) || !ITEMS[id]) return r;
      if (!given.has(id)) { const base = split(id)[1], rec = cleanItem(ITEMS[id]); let k = base, n = 2; while (CORE_ITEMS.has(k) || (own(defs, k) && !same(defs[k], rec))) k = base.slice(0, 36) + '_' + n++; defs[k] = copyOf(rec); given.set(id, k); }
      return given.get(id) + tail;
    } };
  }
  function heroRecord(c, pack) {
    const r = { uid: c.uid, name: c.name, race: c.race, cls: c.cls, align: c.align, color: c.color, str: c.str, strx: c.strx || 0 };
    for (const k of ABILITIES.slice(1)) r[k] = c[k];
    if (c.spec) r.spec = c.spec; if (c.foe) r.foe = c.foe;
    Object.assign(r, { lvl: c.lvl, xp: c.xp, maxhp: c.maxhp, eq: {}, inv: [] });
    for (const s of HERO_SLOTS) if (c.eq[s] && itemOf(c.eq[s]) && !isQuestItem(c.eq[s])) r.eq[s] = pack.ref(c.eq[s]);
    for (const i of c.inv) if (itemOf(i) && !isQuestItem(i)) r.inv.push(pack.ref(i));
    r.book = (c.book || []).slice(); r.prep = { ...(c.prep || {}) };
    if (c.dead) r.dead = true; if (c.look !== undefined) r.look = copyOf(c.look);
    return r;
  }
  function heroesFile(list) {
    const pack = packer(), heroes = list.map(c => heroRecord(c, pack)), f = envelope('heroes');
    if (Object.keys(pack.defs).length) f.defs = { items: pack.defs };
    f.heroes = heroes; return f;
  }
  /* checked heroes become playing heroes: unusual gear is registered under its own fingerprint */
  function adopt(plan) {
    const names = new Map(), ref = r => {
      if (r.startsWith('scroll:')) return r; const h = r.indexOf('#'), k = h < 0 ? r : r.slice(0, h), tail = h < 0 ? '' : r.slice(h);
      if (CORE_ITEMS.has(k)) return r;
      if (!names.has(k)) { const def = plan.D.items[k], clean = cleanItem(def); if (ITEMS[k] && ITEMS[k].t !== 'q' && same(cleanItem(ITEMS[k]), clean)) names.set(k, k); else { const id = `x${fingerprint(def)}/${k}`; ITEMS[id] = copyOf(clean); names.set(k, id); } }
      return names.get(k) + tail;
    };
    return plan.heroes.map(h => { const eq = {}; for (const s in h.eq) eq[s] = ref(h.eq[s]); const c = Rules.makeHero({ ...h, eq, inv: h.inv.map(ref) }); c.book = h.book.slice(); c.prep = { ...h.prep }; if (h.spec) c.spec = h.spec; if (h.foe) c.foe = h.foe; Rules.refresh(c, false); return c; });
  }
  /* definitions a journey must keep for itself: anything carried or lying about that is not built in */
  function strayItems(refs) { const out = {}; for (const r of refs) { const p = parseRef(r); if (p && p.id && p.id.includes('/') && ITEMS[p.id]) out[p.id] = cleanItem(ITEMS[p.id]); } return out; }
  function restoreItems(defs) { const set = defs && isObj(defs.items) ? defs.items : {}; for (const k of Object.keys(set)) if (!ITEMS[k] && k.includes('/')) ITEMS[k] = copyOf(set[k]); }
  function saveFile(game) {
    const ids = Object.keys(game.packs || {}), f = envelope('save'), needs = [], packs = [];
    for (const id of ids) { const c = CAMPAIGNS.get(id); needs.push({ id, title: c ? c.title : id, print: game.packs[id] }); if (c && !c.builtIn) packs.push(exportCampaign(id)); }
    const defs = {}; for (const [k, v] of Object.entries((game.defs && game.defs.items) || {})) if (/^x[0-9a-f]{8}\//.test(k)) defs[k] = v;
    return { ...f, needs, campaigns: packs, defs: { items: defs }, game: copyOf(game) };
  }

  /* ---------- the library ---------- */
  const problems = [];
  const freeId = id => { for (let n = 2; ; n++) { const k = id.slice(0, 40 - String(n).length - 1) + '-' + n; if (!CAMPAIGNS.has(k)) return k; } };
  /* what the running game adds: who is at the inn, what is being played. A page fills these in. */
  const host = { uses: () => false, heroes: null, save: null };
  function bringCampaign(c, conflict) {
    const f = c.file, have = CAMPAIGNS.get(f.id), no = msg => ({ ok: false, kind: 'campaign', ids: [], errors: [msg], notes: c.notes }), yes = (ids, ...notes) => ({ ok: true, kind: 'campaign', ids, errors: [], notes: c.notes.concat(notes) });
    let id = f.id, old = null;
    if (have) {
      const twin = twinOf(f.id, campaignPrint(f));
      if (twin && twin.removed) { const why = Store.set(PACK + twin.id, JSON.stringify({ ...f, id: twin.id })); if (why) return no(why + ' The campaign was not added.'); twin.removed = false; return yes([twin.id], `“${twin.title}” is back in the library.`); }
      if (twin && !(twin.builtIn && conflict === 'copy')) return yes([twin.id], `“${twin.title}” is already here, and it is the same. Nothing was changed.`);
      if (conflict === 'copy') id = freeId(f.id);
      else if (conflict !== 'replace') return yes([], `A different “${have.title}” is already here. It was left as it is.`);
      else if (have.builtIn) return no('A campaign that came with the game cannot be replaced. Keep both instead.');
      else if (host.uses(id)) return no(`The journey in progress is being played on “${have.title}”. Keep both, or replace it from the title screen.`);
      else old = Store.get(PACK + id);
    }
    const why = Store.set(PACK + id, JSON.stringify({ ...f, id }));
    if (why) { if (old !== null) Store.set(PACK + id, old); return no(why + ' The campaign was not added.'); }
    if (have && id === f.id) uninstall(id);
    install({ ...f, id }, { id });
    return yes([id], ...(id === f.id ? [] : [`Added beside the other as “${f.title}” (${id}).`]));
  }
  /* A game in progress keeps its campaign until it ends; the library lets go of it at once. */
  function removeCampaign(id) { const c = CAMPAIGNS.get(id); if (!c || c.builtIn) return false; Store.remove(PACK + id); if (host.uses(id)) c.removed = true; else uninstall(id); return true; }
  function loadLibrary() {
    problems.length = 0;
    for (const key of Store.keys(PACK)) {
      const id = key.slice(PACK.length), c = check(Store.get(key) || '');
      if (c.ok && c.kind === 'campaign' && !CAMPAIGNS.has(id) && CAMPAIGN_ID.test(id)) install({ ...c.file, id }, { id });
      else problems.push({ id, key, title: c.file && text(c.file.title) ? c.file.title : id, reasons: c.ok ? [CAMPAIGNS.has(id) ? 'Another campaign is using that name.' : 'It is not a campaign.'] : c.errors.slice() });
    }
    return problems;
  }
  async function importText(input, { conflict = 'skip', slot } = {}) {
    const c = check(input), no = errors => ({ ok: false, kind: c.kind, ids: [], errors, notes: c.notes });
    if (!c.ok) return no(c.errors);
    if (c.kind === 'campaign') return bringCampaign(c, conflict);
    if (c.kind === 'heroes') return host.heroes ? host.heroes(c, conflict) : no(['There is nowhere for heroes to go just now.']);
    return host.save ? host.save(c, slot, conflict) : no(['A journey cannot be opened just now.']);
  }
  const campaigns = () => [...CAMPAIGNS.values()].filter(c => !c.removed).map(c => ({ id: c.id, title: c.title, builtIn: c.builtIn, print: printOf(c) }));
  const slug = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'emberfall';
  const fileName = f => slug(f.kind === 'heroes' ? (f.heroes.length === 1 ? f.heroes[0].name : (f.heroes[0] || {}).name + ' company') : f.kind === 'campaign' ? f.title : ((f.game && f.game.meta && f.game.meta.leader) || 'journey') + ' journey') + '.' + f.kind + '.json';

  /* the saga and the five bands, by the same door as everybody else */
  for (const f of [SAGA, ...Adventures.bands]) install(f, { builtIn: true });

  return { FORMAT, VERSION, MAX_BYTES, PACK, canonical, fingerprint, campaignPrint, check, inspect, install, uninstall, exportCampaign, printOf, heroesFile, heroRecord, adopt, strayItems, restoreItems, saveFile, importText, bringCampaign, removeCampaign, loadLibrary, problems, campaigns, freeId, host, fileName, slug, split, canStand, cellOf, cleanItem, cleanMonster, same };
})();
/* the short name the other files use for putting a campaign in */
const installCampaign = (file, o) => Exchange.install(file, o);
