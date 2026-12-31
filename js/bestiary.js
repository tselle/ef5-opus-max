'use strict';
/* Emberfall — the bestiary: empty at the start. Seeing a creature gives its picture and what people say of it;
   fighting one gives its numbers. */

const Bestiary = (() => {
  const book = () => G.bestiary || (G.bestiary = {});
  const known = id => own(book(), id) || null;
  function sight(id) { if (!own(MONSTERS, id) || known(id)) return false; book()[id] = { seen: G.time, fought: 0, slain: 0 }; return true; }
  const meet = ids => { for (const id of new Set(ids)) sight(id); };
  function fought(ids) { for (const id of new Set(ids)) { sight(id); if (known(id)) known(id).fought++; } }
  function slain(ids) { for (const id of ids) if (known(id)) known(id).slain++; }
  const SIZE = { S: 'small', M: 'man-sized', L: 'large', H: 'huge', G: 'gigantic' };
  const figure = id => ({ ...MONSTERS[id].fig, id, seed: hashText(id) % 9973 });

  /* one card for each kind in a group: how many, what, and whether it is new to the company */
  function cards(list) {
    const n = new Map(); for (const m of list) n.set(m.id, (n.get(m.id) || 0) + 1);
    return el('div.foes', [...n].map(([id, k]) => { const M = MONSTERS[id], fresh = !known(id) || !known(id).fought; return el('div.foe', { 'data-foe': id }, UI.face(list.find(m => m.id === id).fig || figure(id), 104, 118, { name: M.name }), fresh ? el('span.new', 'New') : null, el('span.cnt', '×' + k), el('div', M.name)); }));
  }

  /* everything special about it, in words, from the same record the battle reads */
  const LIST = l => listText(l.map(t => ({ sleep: 'sleep', charm: 'charm', hold: 'holding', fear: 'fear', poison: 'poison', death: 'death magic', fire: 'fire', cold: 'cold', lightning: 'lightning', acid: 'acid' }[t] || t)));
  const SHAPE = { cone: 'a cone', line: 'a line', burst: 'all around it' };
  function specials(m) {
    const t = m.traits || {}, o = [], n = v => (typeof v === 'number' || /^\d+$/.test(v) ? String(v) : v);
    if (t.poison) o.push(t.poison.k === 'die' ? 'Its poison kills, unless saved against; it takes a while to reach the heart' : t.poison.k === 'para' ? 'Its poison stiffens the limbs for ' + n(t.poison.dmg || '1d6') + ' rounds, unless saved against' : 'Its poison burns for ' + n(t.poison.dmg || '2d6') + ' more, some minutes later, unless saved against');
    if (t.paralyze) o.push('Its touch paralyzes for ' + n(t.paralyze) + ' rounds'); if (t.grab) o.push('Holds on, and does ' + n(t.grab) + ' a round to whoever it has'); if (t.hug) o.push('Crushes for ' + n(t.hug) + ' more when both claws land'); if (t.aura) o.push('Harms everybody beside it for ' + n(t.aura) + ' a round');
    if (t.drain) o.push('Its touch takes ' + countText(t.drain, 'level')); if (t.weaken) o.push('Its touch takes ' + countText(t.weaken, 'point') + ' of Strength for the rest of the fight'); if (t.regen) o.push('Regrows ' + t.regen + ' hit points a round. Fire and acid stop it');
    if (t.breath) o.push(cap(t.breath.name || 'breath') + ': ' + (t.breath.dmg ? n(t.breath.dmg) + ' ' + (t.breath.type === 'death' ? '' : t.breath.type) + ' damage' : 'turns flesh to stone') + ' to ' + SHAPE[t.breath.shape] + ', ' + countText(t.breath.uses || 1, 'time'));
    if (t.gaze) o.push({ death: 'Its gaze kills', petrify: 'Its gaze turns flesh to stone', charm: 'Its gaze holds the mind', fear: 'Its gaze makes heroes run' }[t.gaze.k] + ', unless saved against'); if (t.petrify) o.push('Its touch turns flesh to stone, unless saved against'); if (t.rust) o.push('Its touch rusts metal armor to nothing'); if (t.fear) o.push('The sight of it makes the faint-hearted run'); if (t.stench) o.push('The smell of it makes a hero −1 to hit unless saved against'); if (t.web) o.push('Throws webs'); if (t.swallow) o.push('Swallows whole on a natural 20: 2d6 a round inside, until it is cut open'); if (t.charge) o.push('Charges for double damage from a distance'); if (t.blink) o.push('Blinks away from half the blows aimed at it'); if (t.invisible) o.push('Unseen until it strikes'); if (t.slowTouch) o.push('Its touch slows'); if (t.ambush) o.push('Good at not being noticed');
    if (t.fly) o.push('Flies'); if (t.slow) o.push('Always acts last'); if (t.still) o.push('Never moves from its place');
    if (t.need) o.push(t.need === 'silver' ? 'Only silver or enchanted weapons hurt it' : 'Only weapons of +' + t.need + ' or better hurt it'); if (t.half) o.push(t.half === 'blunt' ? 'Edges and points do half damage' : 'Every weapon does half damage'); if (t.magicResist) o.push(t.magicResist + '% proof against magic'); if (t.immune && t.immune.length) o.push('Immune to ' + LIST(t.immune)); if (t.vulnerable && t.vulnerable.length) o.push('Weak to ' + LIST(t.vulnerable)); if (t.undead) o.push('Undead, turned at rank ' + t.undead);
    if (m.cast) o.push('Casts as a ' + (m.cast.type === 'C' ? 'priest' : 'wizard') + ' of level ' + m.cast.lvl + ': ' + listText(Object.keys(m.cast.list).filter(s => SPELLS[s]).map(s => SPELLS[s].name)));
    return o;
  }
  const morale = ml => (ml >= 20 ? 'never breaks' : ml >= 17 ? 'fanatic' : ml >= 15 ? 'steady to the end' : ml >= 13 ? 'steady' : ml >= 11 ? 'fair' : ml >= 8 ? 'shaky' : 'runs at a shout');
  function stats(m) {
    const p = hdParts(m.hd); return UI.facts([['Hit dice', p.n ? p.n + (p.k ? '+' + p.k : '') : 'less than one'], ['Armor class', String(m.ac)], ['THAC0', String(m.thac0)], ['Movement', m.mv + (m.traits && m.traits.fly ? ', flying' : '')], ['Attacks', countText(m.atk.length, 'attack') + ': ' + m.atk.join(', ')], m.ranged ? ['At a distance', m.ranged.name + ', ' + m.ranged.dmg + (m.ranged.rof > 1 ? ', ' + m.ranged.rof + ' a round' : '') + ', to ' + m.ranged.range[2] * 3 + ' squares'] : null, ['Morale', m.ml + ', ' + morale(m.ml)], ['Experience', commas(m.xp)], ['Special', specials(m).length ? specials(m).join('. ') + '.' : 'Nothing out of the ordinary']]);
  }
  let pick = null, find = '';
  function open(id) {
    if (id) pick = id; const total = Object.keys(MONSTERS).length;
    const d = UI.open({ title: 'Bestiary', panel: 'bestiary', width: '56rem', cancel: null, focus: 'close', keys: { b: x => x.close(null) }, actions: [{ label: 'Close', act: 'ok', key: 'close', value: null }], body: d => {
      const ids = Object.keys(book()).filter(k => own(MONSTERS, k)).sort((a, b) => MONSTERS[a].name.localeCompare(MONSTERS[b].name)), q = find.trim().toLowerCase(), show = ids.filter(k => !q || MONSTERS[k].name.toLowerCase().includes(q)); if (!pick || !show.includes(pick)) pick = show[0] || null;
      const head = el('p.mute', ids.length + ' of ' + total + ' known.'); if (!ids.length) return [head, el('p', { style: 'margin-top:.5rem' }, 'Empty so far. What you see goes in with its picture. What you fight goes in with its numbers.')];
      const box = el('input', { type: 'text', value: find, placeholder: 'Find by name', 'aria-label': 'Find by name', 'data-key': 'find', oninput: e => { find = e.target.value; const p = e.target.selectionStart; d.render(); const n = d.box.querySelector('[data-key="find"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } } });
      return [head, el('div.beasts', { style: 'margin-top:.6rem' }, el('div', ids.length > 9 ? box : null, el('div.pick.list', { 'data-scroll': 'pick', style: 'margin-top:.4rem' }, show.map(k => el('button', { 'data-key': 'b:' + k, 'aria-pressed': String(k === pick), style: 'text-align:left' + (k === pick ? ';border-color:var(--gold)' : ''), onclick: () => { pick = k; d.render(); } }, MONSTERS[k].name)))), pick ? page(pick) : el('p.mute', 'No name like that.'))];
    } });
    return d.result;
  }
  function page(id) {
    const m = MONSTERS[id], b = known(id), art = UI.face(figure(id), 220, 250, { name: m.name, whole: true });
    return el('div', el('div.row', { style: 'align-items:flex-start' }, art, el('div.grow', el('h3', m.name), el('p.mute', cap(SIZE[m.size] || 'odd-sized') + (m.tags && m.tags.length ? ' · ' + m.tags.map(t => String(t).replace(/_/g, ' ')).join(', ') : '')), el('p.small.mute', 'First seen on day ' + Clock.day(b.seen) + '. ' + (b.fought ? 'Fought ' + countText(b.fought, 'time') + ', ' + b.slain + ' slain.' : 'Not yet fought.')), el('p', { style: 'margin-top:.6rem' }, m.lore || ''))), el('div', { style: 'margin-top:.7rem' }, b.fought ? stats(m) : el('p.mute', 'Its numbers go in after a fight.')));
  }
  return { sight, meet, fought, slain, known, cards, specials, open, figure };
})();
