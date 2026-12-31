'use strict';
/* Emberfall — the company and the campaign: who marches, what they carry, casting and items away from
   battle, the passing of time; new and carried companies, kits, town services and stock, commissions
   given and paid at the hall, travel between adventures and their endings. */

/* ==================================================================================================
   Company: everything done to heroes outside a battle. No drawing here; results come back as text.
   ================================================================================================== */
const Company = (() => {
  const hero = (id, g = G) => (g ? g.roster.find(c => c.id === id) : null) || null;
  const party = (g = G) => (g ? g.party.map(id => hero(id, g)).filter(Boolean) : []);
  const able = (g = G) => party(g).filter(Rules.able);
  const living = (g = G) => party(g).filter(Rules.living);
  const waiting = (g = G) => g.roster.filter(c => !g.party.includes(c.id));
  const leader = (g = G) => able(g)[0] || living(g)[0] || party(g)[0] || null;
  /* the rounded average level of those still breathing */
  const level = (g = G) => { const l = living(g), p = l.length ? l : party(g); return p.length ? Math.round(p.reduce((t, c) => t + c.lvl, 0) / p.length) : 1; };
  const carries = (id, g = G) => party(g).find(c => c.inv.some(r => parseRef(r).id === id)) || null;
  const slowest = (g = G) => { const a = able(g); return a.length ? Math.min(...a.map(c => Rules.mvOf(c))) : 6; };

  /* things found go to the first who can carry them. Returns the hero, or null if nobody lives. */
  function carry(refs) { const c = able()[0] || living()[0] || party()[0]; if (c) for (const r of refs) c.inv.push(r); return c || null; }
  const names = refs => { const n = new Map(); for (const r of refs) { const t = itemName(r); n.set(t, (n.get(t) || 0) + 1); } return listText([...n].map(([t, k]) => (k > 1 ? t + ' ×' + k : t))); };
  /* the same amount to every living member of the company, each with their own bonus and ceiling */
  function xpEach(n) { const got = living().map(c => [c, Rules.award(c, n)]); return got; }
  /* what each of them really got: a calling that suits them earns a tenth more, and one who must train first may get less */
  function shares(got) { const by = new Map(); for (const [c, n] of got) by.set(n, (by.get(n) || []).concat(c.name.split(' ')[0])); const l = [...by].sort((a, b) => b[1].length - a[1].length); return l.length ? commas(l[0][0]) + ' experience' + (got.length > 1 ? ' each' : '') + (l.length > 1 ? ' (' + l.slice(1).map(([n, w]) => commas(n) + ' for ' + listText(w)).join(', ') + ')' : '') : 'nobody to learn from it'; }
  const readyToTrain = () => party().filter(Rules.canTrain);

  /* ---------- wounds, venom, clocks ---------- */
  /* harm outside a battle. Nobody bleeds out while a companion can stand: they are bandaged at 0. */
  function hurt(c, n) {
    if (c.dead) return '';
    c.hp -= n;
    if (c.fx && c.fx.armor > 0) { c.fx.armor -= n; if (c.fx.armor <= 0) delete c.fx.armor; }
    if (c.hp <= -10) { die(c); return c.name + ' is dead.'; }
    if (c.hp <= 0) { if (able().length) { c.hp = 0; c.stable = true; return c.name + ' goes down, and is bandaged.'; } return c.name + ' goes down.'; }
    return '';
  }
  function die(c) { c.dead = true; c.hp = Math.min(c.hp, -10); c.fx = {}; c.poison = null; c.mem = {}; delete c.stable; }
  const mend = (c, n) => { const was = c.hp; c.hp = Math.min(c.maxhp, c.hp + Math.max(0, n)); if (c.hp > 0) delete c.stable; return c.hp - was; };

  /* minutes go by. Venom that comes due is settled first, in order. Returns lines worth telling. */
  function passTime(min, o = {}) {
    const end = G.time + min, out = [], due = G.roster.filter(c => c.poison && !c.dead && c.poison.at <= end).sort((a, b) => a.poison.at - b.poison.at);
    for (const c of due) {
      const p = c.poison; c.poison = null;
      if (p.k === 'hurt') { const n = Dice.roll(p.dmg || '2d6'), t = hurt(c, n); out.push(['The venom of ' + (p.by || 'the bite') + ' burns through ' + c.name + ' for ' + n + '.' + (t ? ' ' + t : ''), 'bad']); }
      else { die(c); out.push(['The venom of ' + (p.by || 'the bite') + ' reaches ' + c.name + '’s heart. ' + c.name + ' is dead.', 'bad']); }
    }
    G.time = end; if (o.march) G.march += min;
    for (const c of G.roster) {
      const s = c.fx && c.fx.str; if (s && s.until <= G.time) { delete c.fx.str; if (G.party.includes(c.id)) out.push([c.name + '’s borrowed strength fades.', 'dim']); }
    }
    return out;
  }

  /* ---------- spells away from battle ---------- */
  /* why this spell cannot be cast here on anybody; '' when it can */
  function whyNotSpell(id) {
    const w = spellWhere(id);
    if (w === 'battle') return 'Battle only.';
    if (w === 'door') return 'Only at a locked door.';
    return targets(id).length ? '' : { raisedead: 'Nobody here is dead and within ordinary recall.', resurrection: 'Nobody here is dead.', slowpoison: 'Nobody is poisoned.', neutralize: 'Nobody is poisoned.', cureblind: 'Nobody is blinded.', armor: 'Everybody has a field already.', strength: 'Nobody would gain by it.' }[id] || 'Nobody is hurt.';
  }
  const hurtNow = c => !c.dead && c.hp < c.maxhp;
  function targets(id) {
    const p = party();
    switch (id) {
      case 'raisedead': return p.filter(c => c.dead && !c.lost);
      case 'resurrection': return p.filter(c => c.dead);
      case 'slowpoison': case 'neutralize': return p.filter(c => !c.dead && c.poison);
      case 'cureblind': return p.filter(c => !c.dead && c.fx.blind);
      case 'armor': return p.filter(c => !c.dead && !(c.fx.armor > 0));
      case 'strength': return p.filter(c => !c.dead && !(c.fx.str && c.fx.str.until > G.time));
      case 'heal': return p.filter(c => hurtNow(c) || (!c.dead && (c.poison || c.fx.blind)));
      default: return p.filter(hurtNow);
    }
  }
  /* a stronger arm for an hour a level: warriors run on into the percentiles, others stop at 18 */
  function strengthen(c, lvl) {
    const n = Dice.d({ warrior: 8, priest: 6, rogue: 6, mage: 4 }[CLASSES[c.cls].group]);
    let s = c.str, x = s === 18 && Rules.warrior(c) ? c.strx || 0 : 0;
    for (let i = 0; i < n; i++) { if (s < 18) s++; else if (Rules.warrior(c)) x = Math.min(100, x + 10); }
    return { str: Math.max(s, c.str), strx: x, until: G.time + 60 * lvl };
  }
  /* what the spell does to t. Shared by memory, scrolls, devices and the temple. */
  function effect(id, t, lvl) {
    switch (id) {
      case 'curelight': case 'cureserious': case 'curecritical': { const n = mend(t, Dice.roll(SPELLS[id].heals)); return t.name + ' recovers ' + n + '.'; }
      case 'heal': { const n = mend(t, Math.max(0, t.maxhp - t.hp - Dice.d(4))); t.poison = null; delete t.fx.blind; return t.name + ' recovers ' + n + ', and is clear of venom and blindness.'; }
      case 'armor': t.fx.armor = 8 + lvl; return 'A pale field settles on ' + t.name + '.';
      case 'strength': { t.fx.str = strengthen(t, lvl); return t.name + ' stands straighter: Strength ' + Rules.strOf(t).text + ' for ' + countText(lvl, 'hour') + '.'; }
      case 'slowpoison': t.poison.at += 60 * lvl; return 'The venom in ' + t.name + ' is held for ' + countText(lvl, 'hour') + '.';
      case 'neutralize': t.poison = null; return 'The venom leaves ' + t.name + '.';
      case 'cureblind': delete t.fx.blind; return t.name + ' blinks, and sees.';
      case 'raisedead': {
        const need = score(CON_RAISE, t.con), r = Dice.d(100);
        if (r > need) { t.lost = true; return t.name + ' does not come back (rolled ' + r + ', needed ' + need + ' or less). The spirit is beyond ordinary recall now.'; }
        t.dead = false; t.con = Math.max(1, t.con - 1); t.hp = 1; t.fx = {}; t.poison = null; return t.name + ' draws a breath (rolled ' + r + ' against ' + need + '). One hit point, and Constitution ' + t.con + '.';
      }
      case 'resurrection': t.dead = false; delete t.lost; t.hp = t.maxhp; t.fx = {}; t.poison = null; return t.name + ' sits up, whole, and asks what day it is.';
    }
    return '';
  }
  const copies = (c, id) => (c.mem && c.mem[id]) || 0;
  /* casts a ready copy. Everything is checked again before it is spent. { ok, why } or { ok, text, failed, healed } */
  function cast(c, id, t) {
    if (!Rules.able(c)) return { ok: false, why: c.name + ' is in no state to cast.' };
    if (!copies(c, id)) return { ok: false, why: 'No copy of ' + SPELLS[id].name + ' is ready.' };
    const why = usableOnSheet(id) ? whyNotSpell(id) : onlyWhere(id); if (why) return { ok: false, why };
    if (!t || !targets(id).includes(t)) return { ok: false, why: SPELLS[id].name + ' would do nothing there.' };
    if (!--c.mem[id]) delete c.mem[id];
    const fail = SPELLS[id].type === 'C' ? Rules.prayerFail(c) : 0, r = fail ? Dice.d(100) : 100;
    if (fail && r <= fail) return { ok: true, failed: true, healed: 0, text: c.name + '’s prayer goes unanswered (rolled ' + r + ', fails on ' + fail + ' or less). The copy is spent.' };
    const was = t.dead ? 0 : t.hp, text = c.name + ' casts ' + SPELLS[id].name + '. ' + effect(id, t, Rules.casterLevel(c));
    return { ok: true, text, healed: Math.max(0, t.hp - was), spell: id };
  }

  /* ---------- using things from a pack ---------- */
  /* what can be done with it here: { verb, why, spells } */
  function useOf(c, ref) {
    const it = itemOf(ref); if (!it) return null;
    if (it.t === 'p') {
      if (it.use.k === 'heal') return { verb: 'Drink', kind: 'heal', why: party().some(hurtNow) ? '' : 'Nobody is hurt.' };
      if (it.use.k === 'antidote') return { verb: 'Drink', kind: 'antidote', why: targets('neutralize').length ? '' : 'Nobody is poisoned.' };
      return { verb: 'Drink', why: 'It lasts one fight. Drink it in battle.' };
    }
    if (it.t === 'k') return { verb: 'Read', kind: 'book', why: !Rules.able(c) ? c.name + ' cannot read just now.' : c[it.stat] >= 18 ? ABILITY_NAMES[it.stat] + ' is as high as a book can take it.' : '' };
    if (it.t === 'x') return { verb: 'Read', why: 'A ward is read in battle.' };
    if (it.t === 'scroll') {
      const ok = Rules.canUse(c, ref), w = whyNotSpell(it.spell);
      return { verb: 'Read', kind: 'scroll', why: !Rules.able(c) ? c.name + ' cannot read just now.' : ok !== true ? cap(ok) + '.' : w, learn: c.cls === 'M' && SPELLS[it.spell].type === 'M' ? learnWhy(c, it.spell) : null };
    }
    if (it.t === 'd') {
      if (it.use.k !== 'cast' || !it.use.camp) return { verb: 'Use', why: 'It answers only in battle.' };
      const ok = Rules.canUse(c, ref), fit = it.use.spells.filter(s => usableOnSheet(s) && !whyNotSpell(s));
      return { verb: 'Use', kind: 'device', spells: it.use.spells.filter(usableOnSheet), why: !Rules.able(c) ? c.name + ' cannot use it just now.' : ok !== true ? cap(ok) + '.' : fit.length ? '' : 'It has nothing to mend.' };
    }
    return null;
  }
  const learnWhy = (c, id) => (c.book.includes(id) ? 'Already in the book.' : SPELLS[id].lvl > Rules.topSpellLevel(c) ? 'Too deep: a spell of level ' + SPELLS[id].lvl + '.' : !Rules.able(c) ? c.name + ' cannot study just now.' : '');
  function useTargets(ref, spell) { const it = itemOf(ref); return it.t === 'p' ? (it.use.k === 'heal' ? party().filter(hurtNow) : targets('neutralize')) : targets(spell || it.spell); }
  function useItem(c, i, t, spell) {
    const ref = c.inv[i], it = itemOf(ref), u = it && useOf(c, ref);
    if (!u) return { ok: false, why: 'That cannot be used.' };
    if (u.why) return { ok: false, why: u.why };
    if (u.kind === 'book') { c.inv.splice(i, 1); c[it.stat] = Math.min(18, c[it.stat] + 1); return { ok: true, text: c.name + ' reads ' + it.name + ' to the last page. ' + ABILITY_NAMES[it.stat] + ' is ' + Rules.scoreText(c, it.stat) + '. The ink fades.' }; }
    if (!t || !useTargets(ref, spell).includes(t)) return { ok: false, why: 'It would do nothing there.' };
    if (u.kind === 'heal') { c.inv.splice(i, 1); const n = mend(t, Dice.roll(it.use.dice)); return { ok: true, healed: n, text: (t === c ? c.name + ' drinks ' : c.name + ' gives ' + t.name + ' ') + it.name + '. ' + t.name + ' recovers ' + n + '.' }; }
    if (u.kind === 'antidote') { c.inv.splice(i, 1); t.poison = null; return { ok: true, text: t.name + ' drinks ' + it.name + '. The venom is gone.' }; }
    const id = it.t === 'scroll' ? it.spell : spell; if (it.t === 'd' && !u.spells.includes(id)) return { ok: false, why: 'It has no such power.' };
    if (it.t === 'scroll') c.inv.splice(i, 1); else { const left = spendCharge(ref); if (left) c.inv[i] = left; else c.inv.splice(i, 1); }
    const was = t.dead ? 0 : t.hp, lvl = it.t === 'scroll' ? Math.max(Rules.casterLevel(c), SPELLS[id].lvl * 2 - 1) : it.use.lvl || 8, text = c.name + (it.t === 'scroll' ? ' reads the scroll of ' : ' raises ' + it.name + ': ') + SPELLS[id].name + '. ' + effect(id, t, lvl);
    return { ok: true, healed: Math.max(0, t.hp - was), text, spell: id };
  }
  /* one chance to copy a wizard scroll into the book. The scroll is used up either way, but never for a spell already known. */
  function learn(c, i) {
    const it = itemOf(c.inv[i]); if (!it || it.t !== 'scroll' || c.cls !== 'M' || SPELLS[it.spell].type !== 'M') return { ok: false, why: 'Only a mage can copy a wizard’s scroll.' };
    const why = learnWhy(c, it.spell); if (why) return { ok: false, why };
    const need = Rules.learnChance(c), r = Dice.d(100); c.inv.splice(i, 1);
    if (r > need) return { ok: true, learned: false, text: 'The writing slides off ' + c.name + '’s mind (rolled ' + r + ', needed ' + need + ' or less). The scroll is blank.' };
    c.book.push(it.spell); return { ok: true, learned: true, text: c.name + ' copies ' + SPELLS[it.spell].name + ' into the book (rolled ' + r + ', needed ' + need + ' or less).' };
  }

  /* ---------- the ground is part of the world ---------- */
  const spot = () => G.x + ',' + G.y;
  const ground = (g = G, map = g.map, at = g.x + ',' + g.y) => (g.ground && g.ground[map] && g.ground[map][at]) || [];
  function drop(c, i) {
    const ref = c.inv[i]; if (ref === undefined) return { ok: false, why: 'Nothing there.' };
    if (isQuestItem(ref)) return { ok: false, why: 'Somebody is waiting for that.' };
    c.inv.splice(i, 1); const m = (G.ground || (G.ground = {}))[G.map] || (G.ground[G.map] = {}); (m[spot()] || (m[spot()] = [])).push(ref);
    return { ok: true, text: c.name + ' puts down ' + itemName(ref) + '.' };
  }
  function take(c, i) {
    const pile = ground(), ref = pile[i]; if (ref === undefined) return { ok: false, why: 'Nothing there.' };
    pile.splice(i, 1); if (!pile.length) { delete G.ground[G.map][spot()]; if (!Object.keys(G.ground[G.map]).length) delete G.ground[G.map]; }
    c.inv.push(ref); return { ok: true, text: c.name + ' picks up ' + itemName(ref) + '.' };
  }

  return { hero, party, able, living, waiting, leader, level, carries, slowest, carry, names, xpEach, shares, readyToTrain, hurt, die, mend, passTime, whyNotSpell, targets, strengthen, effect, copies, cast, useOf, useTargets, useItem, learn, ground, drop, take };
})();

/* ==================================================================================================
   Campaign: companies made and carried, towns, the hall, travel and endings
   ================================================================================================== */
const Campaign = (() => {
  const DIFF = ['', 'Easy', 'Standard', 'Hard', 'Deadly'];
  const mod = (id = G.module) => MODULES[id];
  function stats(id) {
    const m = MODULES[id], s = { areas: m.maps.length, fights: 0, chests: 0, sites: 0, quests: m.quests.length + (m.side || []).length };
    for (const k of m.maps) { const map = MAPS[k]; for (const e of Object.values(map.ev || {})) { if (e.t === 'enc') s.fights++; else if (e.t === 'chest') s.chests++; } s.sites += Object.keys(map.sites || {}).length; }
    return s;
  }
  const levelsText = m => { const [a, b] = m.levels || [m.lvl, m.lvl]; return a === b ? 'Level ' + a : 'Levels ' + a + '–' + b; };
  const owner = id => CAMPAIGNS.get(MODULES[id].campaign);

  /* ---------- making a company ---------- */
  const blank = (id, more = {}) => ({ version: 3, module: id, done: [], won: false, roster: [], party: [], gold: 0, map: MODULES[id].hub, x: 0, y: 0, dir: 0, time: 480, march: 0, flags: {}, mods: {}, seen: {}, quests: {}, ground: {}, journal: [], bestiary: {}, rumors: {}, defs: { items: {} }, packs: {}, seed: Math.floor(Dice.random() * 4294967296), ...more });
  const kitFor = lvl => { const k = KIT_LEVELS.filter(l => l <= lvl).pop(); return k ? KITS[k] : null; };
  /* the gear a company has gathered by this level. Everything is checked against the wearer. */
  function outfit(c, lvl) {
    const kit = kitFor(lvl); if (!kit) return 0;
    const mine = ref => { const m = /^spec:(\d)$/.exec(ref); return m ? Treasure.specWeapon(c.spec || 'longsword', +m[1]) : ref; }, set = kit[c.cls];
    for (const slot in set.eq) {
      const ref = mine(set.eq[slot]); if (Rules.canUse(c, ref) !== true) { if (!c.eq[slot] && slot === 'missile') c.eq[slot] = 'sling'; continue; }
      if (slot === 'shield' && c.eq.melee && itemOf(c.eq.melee).two) continue;
      c.eq[slot] = ref; if (slot === 'melee' && itemOf(ref).two) c.eq.shield = null;
    }
    if (!c.eq.melee) c.eq.melee = ['longsword', 'mace', 'shortsword', 'staff', 'dagger'].find(r => Rules.canUse(c, r) === true);
    c.inv.push(...set.inv.map(mine)); return kit.gp;
  }
  function pregens(lvl) {
    return PREGENS.map(p => { const c = Rules.makeHero(copyOf(p)); c.stock = 1; if (lvl > 1) { const old = c.inv; c.inv = []; Rules.trainTo(c, lvl); outfit(c, lvl); if (!kitFor(lvl)) c.inv = old; } Rules.refresh(c, lvl > 1); return c; });
  }
  /* a hero just rolled: trained and equipped to stand beside the others, with coin for the pool */
  function recruit(rec, lvl) {
    const c = Rules.makeHero(rec); let coin = Dice.roll(CLASSES[c.cls].gold) * 10;
    if (lvl > 1) { Rules.trainTo(c, lvl); coin += outfit(c, lvl); }
    Rules.refresh(c); c.purse = coin; return c;
  }
  /* the ready-made six step aside for an older self out of a file */
  const twin = (c, p) => !!p.stock && c.name === p.name && c.race === p.race && c.cls === p.cls;
  let guests = []; // heroes brought in at the title, waiting for the next new game
  function fresh(id) {
    const m = MODULES[id], g = blank(id, { gold: m.gold }), own = guests.map(c => copyOf(c));
    schooled = raise(g, own); g.roster = [...own, ...pregens(m.lvl).filter(p => !own.some(c => twin(c, p)))]; g.party = own.slice(0, 6).map(c => c.id);
    arrive(g, id); touch(g, id); return g;
  }
  /* a company out of a saved game, into another adventure. The slot itself is never written here. */
  function bring(old, id) {
    const o = copyOf(old), g = blank(id, { roster: o.roster, party: o.party, gold: o.gold, time: o.time, done: o.done || [], flags: o.flags || {}, quests: o.quests || {}, mods: o.mods || {}, seen: o.seen || {}, packs: o.packs || {}, defs: o.defs || { items: {} } });
    if (Number.isFinite(o.seed)) g.seed = o.seed; for (const c of g.roster) Rules.refresh(c);
    schooled = raise(g, g.roster); g.won = g.done.includes(id); arrive(g, id); touch(g, id); return g;
  }
  function arrive(g, id) { const m = MODULES[id], s = MAPS[m.hub].start; g.module = id; g.map = m.hub; g.x = s.x; g.y = s.y; g.dir = s.dir || 0; g.march = 0; }
  /* remembers which edition of a campaign this journey has walked in */
  function touch(g, id) { const c = owner(id); if (c) { (g.packs || (g.packs = {}))[c.id] = Exchange.printOf(c); (g.packNames || (g.packNames = {}))[c.id] = c.title; } }
  /* anyone below the level an adventure starts at is trained up to it: who, and from what */
  let schooled = [];
  function raise(g, list) { const l = MODULES[g.module].lvl, up = []; for (const c of list) if (!c.dead && c.lvl < l) { up.push({ id: c.id, name: c.name, from: c.lvl }); Rules.trainTo(c, l); Rules.refresh(c); } return up; }
  /* the same, in words, for the page where the company is put together */
  function schooling() { const l = mod().lvl, up = schooled.filter(u => Company.hero(u.id)); return !up.length ? '' : up.length === 1 ? up[0].name + ' was trained from level ' + up[0].from + ' to ' + l + ', where this adventure starts.' : listText(up.map(u => u.name)) + ' were trained up to level ' + l + ', where this adventure starts.'; }

  function begin() {
    const m = mod(), up = schooled.filter(u => G.party.includes(u.id)).concat(raise(G, Company.party())).map(u => u.name); schooled = [];
    for (const c of G.roster) { delete c.purse; if (G.party.includes(c.id)) delete c.stock; }
    guests = [];
    G.won = G.done.includes(G.module); arrive(G, G.module);
    UI.screen('game'); UI.clearLog();
    Game.enter({ fresh: true });
    UI.log(m.name, 'head'); if (up.length) UI.log(listText(up) + ' ' + (up.length > 1 ? 'have' : 'has') + ' trained up to level ' + m.lvl + ' on the way.', 'good');
    UI.log(m.hint || '', ''); Journal.note('The company comes to ' + placeName() + '.', 'arrive');
    Game.autosave(); return UI.say(m.name, m.intro || m.blurb || '', { ok: 'Set forth', width: '36rem' });
  }
  const placeName = () => { const m = mod(); return (m.names && m.names.place) || MAPS[m.hub].name; };

  /* ---------- the services of a town ---------- */
  const serviceName = k => { const n = mod().names || {}; return own(n, k) && typeof n[k] === 'string' ? n[k] : SERVICES[k] ? SERVICES[k].name : 'A closed door'; };
  const CORE_KIND = { armory: it => 'wras'.includes(it.t) && it.price <= 200, apothecary: it => it.t === 'p', store: it => 'wrasp'.includes(it.t) && it.price <= 100 };
  function stock(kind) {
    const s = mod().shops, l = s && own(s, kind) && Array.isArray(s[kind]) ? s[kind] : [...CORE_ITEMS].filter(id => CORE_KIND[kind] && CORE_KIND[kind](ITEMS[id]));
    return l.filter(r => itemOf(r));
  }

  /* ---------- commissions ---------- */
  const questsOf = id => [...MODULES[id].quests, ...(MODULES[id].side || [])];
  const have = q => QUESTS[q].needItem && Company.carries(QUESTS[q].needItem);
  /* done in the field: a commission with a thing to bring back needs the thing itself */
  const accomplished = q => (QUESTS[q].needItem ? !!have(q) : !!G.flags['q:' + q]);
  const reward = q => Math.max(5, 5 * Math.round(QUESTS[q].xp * .25 / 5));
  function deed(q) {
    if (!QUESTS[q] || G.flags['q:' + q]) return;
    G.flags['q:' + q] = 1;
    if (G.quests[q] !== 'done') Journal.note(G.quests[q] ? 'Done in the field: ' + QUESTS[q].name + '. It can be reported.' : 'Something is settled that somebody will want to hear about: ' + QUESTS[q].goal, 'deed');
  }
  const nextMain = () => { for (const q of mod().quests) { if (G.quests[q] === 'done') continue; return G.quests[q] ? null : q; } return null; };
  function pay(q) {
    const Q = QUESTS[q]; if (G.quests[q] === 'done') return null;
    if (Q.needItem) { const c = have(q); if (!c) return null; c.inv.splice(c.inv.findIndex(r => parseRef(r).id === Q.needItem), 1); }
    G.quests[q] = 'done'; G.gold += Q.gold; const xp = reward(q), got = Company.xpEach(xp);
    Journal.note('Reported: ' + Q.name + '. ' + gp(Q.gold) + ' and ' + Company.shares(got) + '.', 'report');
    UI.log('Commission paid: ' + Q.name + '. ' + gp(Q.gold) + ', ' + Company.shares(got) + '.', 'good');
    return { gold: Q.gold, xp, got };
  }
  function offer(q) {
    const Q = QUESTS[q]; G.quests[q] = 'active';
    Journal.note((Q.side ? 'Side work taken on: ' : 'Commission taken on: ') + Q.name + '. ' + Q.goal, 'offer');
    if (Q.reveal && MAPS[Q.reveal[0]]) Over.reveal(Q.reveal[0], Q.reveal[1]);
    UI.log((Q.side ? 'New side work: ' : 'New commission: ') + Q.goal, 'gold');
  }
  /* everything said at one visit: finished work first with the last commission last, then what comes next */
  async function hall() {
    const m = mod(), giver = (m.names && m.names.giver) || 'The giver', title = serviceName('hall'), art = null; let said = 0;
    for (let guard = 0; guard < 40; guard++) {
      const ripe = questsOf(G.module).filter(q => G.quests[q] === 'active' && accomplished(q)).sort((a, b) => (a === m.final) - (b === m.final) || (!!QUESTS[b].side) - (!!QUESTS[a].side));
      if (ripe.length) {
        const q = ripe[0], Q = QUESTS[q], p = pay(q); if (!p) break;
        said++; Game.refresh(); Game.autosave(); const train = Company.readyToTrain();
        await UI.say(Q.name, [el('blockquote.pre', { style: 'margin:0 0 .7rem;font-style:italic' }, '“' + Q.done + '”'), el('p.gold', gp(p.gold) + ' to the company, and ' + Company.shares(p.got) + '.'), train.length ? el('p.good', listText(train.map(c => c.name)) + (train.length > 1 ? ' are' : ' is') + ' ready to train.') : null].filter(Boolean), { art });
        if (q === m.final) { await finish(); return; }
        continue;
      }
      const main = nextMain(), side = (m.side || []).find(q => !G.quests[q]), q = main || side; if (!q) break;
      const Q = QUESTS[q]; offer(q); said++; Game.refresh();
      const early = accomplished(q);
      await UI.say(Q.name, [el('p.mute', giver + (Q.side ? ' has something else on their mind.' : ' has work for you.')), el('blockquote.pre', { style: 'margin:.5rem 0;font-style:italic' }, '“' + Q.offer + '”'), el('p', el('b', 'Goal: '), Q.goal), Q.lead ? el('p.mute', Q.lead) : null, el('p.gold', gp(Q.gold) + (Q.side ? ' · side work' : '')), early ? el('p.good', 'You have already seen to it.') : null].filter(Boolean), { ok: early ? 'Tell them' : 'We will see to it' });
      Game.autosave();
    }
    if (!said) {
      const open = questsOf(G.module).filter(q => G.quests[q] === 'active');
      await UI.say(title, open.length ? [el('p', giver + ' looks up, sees nothing in your hands, and waits.'), ...open.map(q => el('p', el('b', QUESTS[q].name + ': '), QUESTS[q].goal, QUESTS[q].needItem && G.flags['q:' + q] && !have(q) ? el('span.bad', ' What you found is not with the company any more.') : null))] : giver + ' has no more work, only thanks, and a chair by the fire if you want it.', { ok: 'Leave' });
    }
    Game.refresh();
  }
  async function finish() {
    const m = mod(); G.won = true; if (!G.done.includes(G.module)) G.done.push(G.module);
    Journal.note('The adventure is complete: ' + m.name + '.', 'finish'); UI.log(m.name + ' is complete.', 'gold'); Game.autosave();
    const next = m.next && MODULES[m.next] && !G.done.includes(m.next) ? m.next : null;
    if (!next) { await UI.say(m.name, [el('p.pre', m.victory || 'It is done.'), el('p.gold', 'The adventure is complete.' + (G.module === owner(G.module).order[owner(G.module).order.length - 1] ? ' ' + owner(G.module).title + ' ends here. The road does not: the Campaign menu has other places that need you.' : ''))], { width: '36rem' }); return; }
    const n = MODULES[next], go = await UI.ask(m.name, [el('p.pre', m.victory || 'It is done.'), el('p.gold', 'The adventure is complete. Next on the road: ' + n.name + ' (' + levelsText(n).toLowerCase() + ').')], [{ id: 'go', label: 'Set out', note: n.name + '. Fourteen days on the road, healed and ready on arrival.', primary: true, icon: 'travel' }, { id: 'stay', label: 'Stay', note: 'Nothing here is closed to you. The Campaign menu offers the road again.' }], { cancel: 'stay', width: '36rem', focus: 'go' });
    if (go === 'go') await travel(next);
  }

  /* ---------- from one adventure to another, keeping everything ---------- */
  async function travel(id) {
    const from = mod().name, m = MODULES[id], known = G.done.includes(id) || G.journal.some(n => n.m === id);
    G.time = (Clock.day(G.time) + 14 - 1) * DAY + 480;
    for (const c of G.roster) if (!c.dead) Rules.refresh(c);
    arrive(G, id); touch(G, id); const up = raise(G, G.roster).map(u => u.name); G.won = G.done.includes(id);
    UI.closeAll(); Game.enter({ travel: true }); UI.log('Fourteen days on the road from ' + from + '.', 'dim'); UI.log(m.name, 'head');
    if (up.length) UI.log(listText(up) + ' trained on the way, to level ' + m.lvl + '.', 'good');
    if (m.hint) UI.log(m.hint);
    Journal.note('The company comes to ' + placeName() + '.', 'arrive'); Game.autosave(); Game.refresh();
    if (!known) await UI.say(m.name, m.intro || m.blurb || '', { ok: 'Set forth', width: '36rem' });
  }

  /* ---------- choosing: cards shared by a new game and the road ---------- */
  function card(id, o = {}) {
    const m = MODULES[id], s = stats(id), done = o.done && o.done.includes(id), lvl = o.level;
    const pips = el('span.pipsrow', { role: 'img', 'aria-label': 'Difficulty ' + m.diff + ' of 4' }, [1, 2, 3, 4].map(i => el('i.pip', { cls: i <= m.diff ? 'on' : null })));
    const warn = lvl == null ? null : lvl < m.lvl ? 'Your company averages level ' + lvl + '. The living will be trained to level ' + m.lvl + ' on the way.' : lvl > (m.levels ? m.levels[1] : m.lvl) + 1 ? 'Your company averages level ' + lvl + '. This will not trouble them much.' : '';
    return el('button.card', { 'data-module': id, 'data-key': 'mod:' + id, 'aria-pressed': String(!!o.on), onclick: o.pick ? () => o.pick(id) : null },
      el('div', el('span.code', m.code || ''), ' ', done ? el('span.donemark', '✓ completed') : o.known && !o.here ? el('span.mute', 'unfinished') : null, o.here ? [done ? ' · ' : null, el('span.gold', 'you are here')] : null), el('h3', m.name),
      el('div.facts', levelsText(m) + ' · ' + DIFF[clamp(m.diff, 1, 4)] + ' ', pips, ' · ' + (m.size || '') + (m.length ? ' · ' + m.length : '')), el('p', m.blurb || ''),
      el('div.facts', [countText(s.areas, 'area'), countText(s.fights, 'set battle'), countText(s.sites, 'wilderness site'), countText(s.chests, 'chest'), countText(s.quests, 'commission')].join(' · ')), warn ? el('div.small.bad', warn) : null);
  }
  let pickCamp = null, pickMod = null, source = 'new', slot = null;
  const tabNote = c => { const l = c.order.map(id => MODULES[id].lvl), h = c.order.map(id => (MODULES[id].levels || [0, MODULES[id].lvl])[1]); return (c.builtIn ? '' : 'imported · ') + 'levels ' + Math.min(...l) + '–' + Math.max(...h); };
  function tabs(value, pick) {
    return el('div.tabs', { role: 'tablist', 'aria-label': 'Campaigns' }, [...CAMPAIGNS.values()].filter(c => !c.removed).map(c => el('button', { role: 'tab', 'aria-selected': String(c.id === value), 'data-campaign': c.id, 'data-key': 'tab:' + c.id, onclick: () => pick(c.id) }, c.title, el('small', tabNote(c)))));
  }
  function chooser(o = {}) {
    if (o.campaign && CAMPAIGNS.get(o.campaign)) { pickCamp = o.campaign; pickMod = null; }
    const usable = [...CAMPAIGNS.values()].filter(c => !c.removed); let c = CAMPAIGNS.get(pickCamp); if (!c || c.removed) { c = usable[0]; pickCamp = c.id; pickMod = null; }
    if (!pickMod || !c.order.includes(pickMod)) pickMod = c.order[0];
    if (source === 'guests' && !guests.length) source = 'new'; if (source === 'new' && guests.length && !o.keep) source = 'guests';
    const strip = UI.$('campaign').querySelector('.tabs'), along = strip ? strip.scrollLeft : 0, page = UI.wipe(UI.$('campaign')), again = () => { const y = page.querySelector('.pagebody').scrollTop, k = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null; chooser({ keep: true }); page.querySelector('.pagebody').scrollTop = y; const n = k && page.querySelector('[data-key="' + CSS.escape(k) + '"]'); if (n) n.focus({ preventScroll: true }); };
    const slots = Game.slots().filter(s => s.game), from = slots.find(s => s.slot === slot);
    page.append(
      el('div.pagehead', el('h2', 'Choose an Adventure'), UI.button('Import campaign', () => Library.pick(), { icon: 'in', act: 'import' }), UI.button('Back', () => Game.title(), { act: 'back' })),
      tabs(pickCamp, id => { pickCamp = id; pickMod = null; again(); }),
      el('div.pagebody', el('div.row', { style: 'margin-bottom:.8rem' }, el('p.grow', c.blurb || '', c.author ? el('span.mute', ' By ' + c.author + '.') : null, c.builtIn ? null : [' ', el('span.tag.gold', 'imported')]), UI.button('Export', () => Library.saveCampaign(c.id), { tiny: true, icon: 'out', act: 'export' }), c.builtIn ? null : UI.button('Remove', () => Library.remove(c.id), { tiny: true, danger: true, act: 'remove' })),
        el('div.cards', c.order.map(id => card(id, { on: id === pickMod, done: from && source === 'slot' ? from.game.done : null, level: from && source === 'slot' ? Company.level(from.game) : null, pick: x => { pickMod = x; again(); } })))),
      el('div.pagefoot', el('div.grow', el('span.mute.small', 'Company: '), UI.seg([['new', 'New company'], guests.length ? ['guests', guests.length + ' from a file'] : null, ['slot', from ? 'From ' + (from.slot === 'auto' ? 'the autosave' : 'slot ' + from.slot) : 'From a save…', slots.length ? '' : 'No saved game to bring one from'], ['file', 'Heroes from a file…']].filter(Boolean), source, v => { if (v === 'file') Library.pick({ kind: 'heroes' }); else if (v === 'slot') pickSlot(slots, again); else { source = v; again(); } }, { key: 'src', name: 'Company' })),
        UI.button('Assemble the Company', () => assemble(), { primary: true, act: 'assemble' })));
    if (UI.at !== 'campaign') UI.screen('campaign');
    /* the tab in use stays in sight when there are more than the screen is wide */
    const row = page.querySelector('.tabs'), on = row.querySelector('[aria-selected=true]'); row.scrollLeft = along; if (on) { const l = on.offsetLeft - row.offsetLeft, r = l + on.offsetWidth; if (l < row.scrollLeft + 12) row.scrollLeft = l - 40; else if (r > row.scrollLeft + row.clientWidth - 12) row.scrollLeft = r - row.clientWidth + 40; }
  }
  async function pickSlot(slots, again) {
    const v = await UI.ask('Bring a company from which save?', 'The saved game itself is not changed.', slots.map(s => ({ id: s.slot, label: (s.slot === 'auto' ? 'Autosave' : 'Slot ' + s.slot) + ': ' + (s.meta.leader || 'the company'), note: s.meta.where + ', ' + s.meta.when + ', level ' + s.meta.lvl, why: s.problem || '' })), { cancel: null });
    if (v) { slot = v; source = 'slot'; again(); }
  }
  function assemble() {
    if (source === 'slot') { const s = Game.slots().find(x => x.slot === slot && x.game && !x.problem); if (!s) { UI.toast('That save cannot be read any more.'); return; } G = bring(s.game, pickMod); Exchange.restoreItems(G.defs); }
    else { if (source === 'new') { const keep = guests; guests = []; G = fresh(pickMod); guests = keep; } else G = fresh(pickMod); }
    Roster.show();
  }

  /* the road, from a safe town */
  async function road() {
    let camp = MODULES[G.module].campaign, choice = null;
    const d = UI.open({ title: 'Campaign', width: '60rem', panel: 'campaign', cancel: null, focus: 'mod:' + G.module, body: d => [tabs(camp, id => { camp = id; choice = null; d.render(); }), el('div.cards', { style: 'margin-top:.8rem' }, CAMPAIGNS.get(camp).order.map(id => card(id, { on: id === choice, done: G.done, here: id === G.module, known: G.journal.some(n => n.m === id), level: Company.level(), pick: x => { choice = x; d.render(); } })))],
      actions: d => [{ label: 'Stay', act: 'cancel', value: null }, { label: 'Set out', act: 'ok', primary: true, icon: 'travel', why: !choice ? 'Pick a place to go.' : choice === G.module ? 'You are already there.' : '', run: () => d.close(choice) }] });
    const id = await d.result; if (!id) return;
    const m = mod(), left = m.quests.some(q => G.quests[q] !== 'done');
    if (!await UI.confirm('Set out for ' + ((MODULES[id].names || {}).place || MODULES[id].name) + '?', (left ? m.name + ' is not finished. It will keep: every door, chest and deed stays as you leave it, and you can come back. ' : '') + 'The journey takes fourteen days. The living arrive healed and rested.', 'Set out', 'Stay', { act: 'ok' })) return;
    await travel(id);
  }

  return { DIFF, mod, stats, levelsText, owner, blank, twin, pregens, recruit, fresh, bring, raise, schooling, begin, arrive, touch, placeName, serviceName, stock, questsOf, accomplished, have, reward, deed, nextMain, pay, offer, hall, finish, travel, card, tabs, chooser, road, get guests() { return guests; }, set guests(v) { guests = v; }, useGuests: () => { source = 'guests'; } };
})();
