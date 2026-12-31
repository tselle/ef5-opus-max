'use strict';
/* Emberfall — the library: files in and out. Every import is looked at first, shown, and asked about; the
   same functions stand behind the buttons and the hooks in game.js. */

const Library = (() => {
  let input = null, want = {};
  const HOLD = 'emberfall.save.';

  /* ================= what the exchange needs to know about the game that is running ================= */
  Exchange.host.uses = id => !!(G && G.packs && own(G.packs, id));
  /* where heroes go: the title keeps them for the next new game, the assembly and a safe town's inn take them in */
  function room() {
    if (!G) return { list: () => Campaign.guests, title: true }; if (UI.at === 'assembly') return { list: () => G.roster, assembly: true };
    if (Combat.active) return { no: 'Not in the middle of a fight.' }; if (!Game.inTown()) return { no: 'Heroes join at the inn of a safe town, or while a company is being assembled.' }; return { list: () => G.roster, inn: true };
  }
  Exchange.host.heroes = (c, conflict) => {
    const at = room(), notes = c.notes.slice(), ids = []; if (at.no) return { ok: false, kind: 'heroes', ids, errors: [at.no], notes };
    const list = at.list(), lvl = at.title ? 1 : MODULES[G.module].lvl;
    for (const h of Exchange.adopt(c.plan)) {
      const i = list.findIndex(q => q.uid === h.uid); while (list.some(q => q.id === h.id)) h.id = 'c' + Math.random().toString(36).slice(2, 9);
      if (i >= 0 && conflict !== 'copy' && conflict !== 'replace') { notes.push(h.name + ' is already here, and was left as they are.'); continue; }
      if (i >= 0 && conflict === 'copy') { h.uid = Rules.uid(); notes.push(h.name + ' was added beside the other as a copy.'); }
      if (at.assembly) { const own1 = Campaign.guests.findIndex(q => q.uid === h.uid), raw = copyOf(h); if (own1 >= 0) Campaign.guests[own1] = raw; else Campaign.guests.push(raw); }
      if (!h.dead && h.lvl < lvl) { const from = h.lvl; Rules.trainTo(h, lvl); Rules.refresh(h); notes.push(h.name + ' was trained from level ' + from + ' to ' + lvl + ', where this adventure starts.'); }
      if (i >= 0 && conflict === 'replace') { h.id = list[i].id; list[i] = h; notes.push(h.name + ' took the place of the one who was here.'); } else { const twin = at.title ? -1 : list.findIndex(q => Campaign.twin(h, q) && !G.party.includes(q.id)); if (twin >= 0) list.splice(twin, 1); list.push(h); }
      ids.push(h.id);
    }
    if (at.title && ids.length) Campaign.useGuests(); if (UI.at === 'assembly') Roster.show(); else if (at.inn) Game.refresh();
    return { ok: true, kind: 'heroes', ids, errors: [], notes };
  };
  Exchange.host.save = (c, slot, conflict) => {
    const notes = c.notes.slice(), no = t => ({ ok: false, kind: 'save', ids: [], errors: [t], notes }), g = copyOf(c.file.game); if (Combat.active) return no('Not in the middle of a fight.');
    try { Game.mend(g); } catch (e) { return no('The journey in this file cannot be read.'); } g.defs = { items: { ...((g.defs && g.defs.items) || {}), ...c.plan.D.items } };
    if (slot != null) { slot = String(slot); if (!['1', '2', '3'].includes(slot)) return no('There is no slot ' + slot + '.'); if (Store.get(HOLD + slot) != null && conflict !== 'replace') return no('Slot ' + slot + ' already holds a journey. It was left as it is.'); }
    /* its campaigns first; if the journey itself then fails, they go again and nothing is left half done */
    const added = []; for (const p of c.plan.install || []) { const why = Store.set(Exchange.PACK + p.id, JSON.stringify(p)); if (why) { added.forEach(id => Exchange.removeCampaign(id)); return no(why + ' Nothing was added.'); } Exchange.install(p, { id: p.id }); added.push(p.id); notes.push('“' + p.title + '” came with it, and is in the library now.'); }
    if (slot != null) { const why = Store.set(HOLD + slot, JSON.stringify(g)); if (why) { added.forEach(id => Exchange.removeCampaign(id)); return no(why + ' Nothing was added.'); } if (UI.at === 'title') Game.title(); return { ok: true, kind: 'save', ids: [slot], errors: [], notes }; }
    Game.resume(g); return { ok: true, kind: 'save', ids: [], errors: [], notes };
  };

  /* ================= files in ================= */
  function init() {
    input = el('input', { type: 'file', accept: '.json,application/json,text/plain', hidden: true, 'aria-label': 'Choose an Emberfall file' }); document.body.append(input);
    input.addEventListener('change', () => { const f = input.files[0]; input.value = ''; if (f) read(f); });
    const files = e => e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files'); let deep = 0;
    addEventListener('dragenter', e => { if (files(e)) { deep++; document.body.classList.add('dropping'); } }); addEventListener('dragleave', e => { if (files(e) && --deep <= 0) { deep = 0; document.body.classList.remove('dropping'); } }); addEventListener('dragover', e => { if (files(e)) e.preventDefault(); });
    addEventListener('drop', e => { if (!files(e)) return; e.preventDefault(); deep = 0; document.body.classList.remove('dropping'); const f = e.dataTransfer.files[0]; if (!f) return; if (Combat.active) { UI.toast('Finish the fight first.'); return; } want = {}; read(f); });
  }
  /* o.kind only words the title; any Emberfall file is accepted anywhere */
  function pick(o = {}) {
    want = o; const word = { heroes: 'Bring in heroes', save: 'Import a journey' }[o.kind] || 'Import a file', area = el('textarea', { 'aria-label': 'Paste the text of an Emberfall file', placeholder: 'Or paste the text of a file here', 'data-key': 'paste', spellcheck: 'false' });
    const d = UI.open({ title: word, panel: 'import', width: '34rem', cancel: null, focus: 'choose', body: [el('p', 'Choose a file, drop one anywhere on the page, or paste its text. It is looked at first and nothing changes until you agree.'), el('div.row', { style: 'margin:.7rem 0' }, UI.button('Choose a file', () => input.click(), { key: 'choose', act: 'choose', primary: true, icon: 'load' })), area], actions: [{ label: 'Cancel', act: 'cancel', value: null }, { label: 'Look at the text', act: 'ok', run: () => { if (!area.value.trim()) { UI.note(d, 'There is no text yet.'); return; } look(area.value); } }] });
    return d.result;
  }
  function read(f) { if (f.size > Exchange.MAX_BYTES) { refuse(['The file is larger than 5 MB.'], f.name); return; } const r = new FileReader(); r.onload = () => look(String(r.result), f.name); r.onerror = () => refuse(['The file could not be read.'], f.name); r.readAsText(f); }
  /* reasons in words; the exact path is part of each, for whoever wrote the file by hand */
  function refuse(errors, name, more) { return UI.open({ title: 'This file cannot be used', width: '40rem', panel: 'refused', cancel: null, focus: 'ok', body: [name ? el('p.mute', name) : null, el('p', errors.length > 1 ? countText(errors.length, 'reason') + ':' : 'The reason:'), el('ul', { style: 'margin:.4rem 0;padding-left:1.2rem' }, errors.map(e => el('li', e))), more || null, el('p.mute', 'Nothing was changed.')], actions: [{ label: 'Close', act: 'ok', primary: true, value: null }] }).result; }
  const notesOf = l => (l && l.length ? el('details', { open: l.length < 5 }, el('summary', countText(l.length, 'note')), el('ul', { style: 'margin:.2rem 0;padding-left:1.2rem' }, l.map(t => el('li.small', t)))) : null);
  const badge = h => ({ uid: h.uid, id: h.uid, name: h.name, race: h.race, cls: h.cls, color: h.color, eq: h.eq || {} });

  async function look(text, name) {
    const c = Exchange.check(text); if (!c.ok) { await refuse(c.errors, name, c.kind === 'save' ? rescue(c) : null); return; }
    if (c.kind === 'heroes') return heroes(c, text); if (c.kind === 'campaign') return campaign(c, text); return journey(c, text);
  }
  function told(r) { if (!r.ok) return refuse(r.errors); const d = UI.top(); if (d && d.o.panel === 'import') d.close(null); if (want.then) want.then(); return null; }
  async function heroes(c, text) {
    const at = room(), S = c.summary, clash = at.no ? [] : S.heroes.filter(h => at.list().some(q => q.uid === h.uid)), where = at.no || (at.title ? 'They will be the company offered for the next new game.' : 'They will join the waiting list.');
    const body = [el('div.herolist', S.heroes.map((h, i) => el('div.herocard', UI.heroFace({ ...badge(c.plan.heroes[i]), eq: lend(c.plan, i) }, 72, 88, { dead: h.dead }), el('div', el('h3', h.name), el('div.small', 'Level ' + h.lvl + ' ' + RACES[h.race].name.toLowerCase() + ' ' + CLASSES[h.cls].name.toLowerCase() + ', ' + ALIGNS[h.align].toLowerCase() + (h.dead ? ', dead' : '')), el('div.small.num', h.maxhp + ' hp'), el('div.small.mute', h.gear.length ? listText(h.gear) : 'no gear'))))), notesOf(c.notes), el('p', { cls: at.no ? 'bad' : null, style: 'margin-top:.6rem' }, where), clash.length ? el('p.gold', listText(clash.map(h => h.name)) + (clash.length > 1 ? ' are' : ' is') + ' here already.') : null];
    const v = await UI.open({ title: S.heroes.length === 1 ? S.heroes[0].name : countText(S.heroes.length, 'hero', 'heroes'), panel: 'preview', width: '44rem', cancel: null, body, actions: [{ label: 'Cancel', act: 'cancel', value: null }].concat(at.no ? [] : clash.length ? [{ label: 'Skip those already here', act: 'skip', value: 'skip' }, { label: 'Add as copies', act: 'copy', value: 'copy' }, { label: 'Replace', act: 'replace', danger: true, value: 'replace' }] : [{ label: 'Bring them in', act: 'ok', primary: true, value: 'skip' }]), focus: clash.length || at.no ? 'cancel' : 'ok' }).result;
    if (!v) return; const r = await Exchange.importText(text, { conflict: v }); if (told(r)) return;
    if (at.title && r.ids.length) { UI.closeAll(); Campaign.chooser(); } await UI.say(r.ids.length ? 'They are here' : 'Nothing changed', [r.ids.length ? countText(r.ids.length, 'hero', 'heroes') + (at.title ? ' will be offered with the next adventure. Pick one.' : ' joined the waiting list.') : 'Everybody in the file was here already.', notesOf(r.notes)].filter(Boolean));
  }
  /* gear for a portrait before anything has been registered */
  function lend(plan, i) { const eq = {}; for (const s in plan.heroes[i].eq) { const r = plan.heroes[i].eq[s]; if (itemOf(r)) eq[s] = r; } return eq; }
  async function campaign(c, text) {
    const S = c.summary, facts = [S.author ? el('p.mute', 'By ' + S.author + (S.version ? ', version ' + S.version : '')) : S.version ? el('p.mute', 'Version ' + S.version) : null, S.blurb ? el('p', S.blurb) : null, el('p.num', [countText(S.counts.adventures, 'adventure'), countText(S.counts.maps, 'map'), countText(S.counts.quests, 'commission'), countText(S.counts.items, 'own item'), countText(S.counts.monsters, 'own creature')].join(' · ')), el('div.list', S.adventures.slice(0, 20).map(a => el('div.item', el('div', el('span.gold', a.code + ' '), a.name), el('div.small.mute', a.levels ? 'levels ' + a.levels[0] + '–' + a.levels[1] : 'level ' + a.lvl)))), notesOf(c.notes), el('p.small.mute', 'Fingerprint ' + S.print)];
    if (S.status === 'same') { const v = await UI.open({ title: S.title, panel: 'preview', width: '40rem', cancel: null, focus: 'ok', body: [...facts, el('p.good', 'It is already here, and it is the same.')], actions: [S.builtIn ? { label: 'Add a separate copy', act: 'copy', value: 'copy' } : null, { label: 'Close', act: 'ok', primary: true, value: null }] }).result; if (!v) { return; } return added(await Exchange.importText(text, { conflict: 'copy' })); }
    const other = S.status === 'different', v = await UI.open({ title: S.title, panel: 'preview', width: '40rem', cancel: null, focus: other ? 'cancel' : 'ok', body: [...facts, other ? el('p.gold', 'A campaign with this name is here already, with other content.') : null], actions: [{ label: 'Cancel', act: 'cancel', value: null }].concat(other ? [{ label: 'Keep both', act: 'copy', value: 'copy', primary: true }, { label: 'Replace', act: 'replace', danger: true, value: 'replace', why: S.builtIn ? 'A campaign that came with the game cannot be replaced.' : '' }] : [{ label: 'Add to the library', act: 'ok', primary: true, value: 'skip' }]) }).result;
    if (!v) return; if (v === 'replace') { const used = users(S.id); if (used.length && !await UI.confirm('Replace “' + S.title + '”?', listText(used) + (used.length > 1 ? ' were' : ' was') + ' played on the one that is here, and cannot go on with another. Keep both instead to be safe.', 'Replace', 'Cancel')) return; }
    return added(await Exchange.importText(text, { conflict: v }));
  }
  async function added(r) {
    if (!r.ok) { await refuse(r.errors); return; } const d = UI.top(); if (d && d.o.panel === 'import') d.close(null); const id = r.ids[0], c = CAMPAIGNS.get(id);
    if (UI.at === 'campaign') Campaign.chooser({ campaign: id, keep: true }); else if (UI.at === 'library') show();
    await UI.say(c ? c.title : 'Done', ['It has its own tab when you choose an adventure, and in the Campaign menu of a safe town.', notesOf(r.notes)].filter(Boolean));
  }
  async function journey(c, text) {
    const S = c.summary, v = await UI.open({ title: 'A journey', panel: 'preview', width: '40rem', cancel: null, focus: 'cancel', body: [el('h3', S.leader || 'The company'), el('p', [S.adventure, S.where, S.when].filter(Boolean).join(' · ')), el('p.num', gp(S.gold || 0)), el('div.list', S.party.map(h => el('div.item', el('div', h.name), el('div.small.mute', 'level ' + h.lvl + ' ' + (RACES[h.race] ? RACES[h.race].name.toLowerCase() + ' ' : '') + CLASSES[h.cls].name.toLowerCase() + (h.dead ? ', dead' : ''))))), c.plan.install && c.plan.install.length ? el('p.gold', 'It brings “' + listText(c.plan.install.map(p => p.title)) + '”, which will be added to the library.') : null, notesOf(c.notes), G && UI.at === 'game' ? el('p.bad', 'Playing it now leaves the journey in progress. ' + Game.lastSaveText()) : null], actions: [{ label: 'Cancel', act: 'cancel', value: null }, ...['1', '2', '3'].map(s => ({ label: 'Put in slot ' + s, act: 'slot-' + s, value: s })), { label: 'Play now', act: 'ok', primary: true, value: 'now' }] }).result;
    if (!v) return; if (v === 'now') { const r = await Exchange.importText(text, {}); if (!r.ok) await refuse(r.errors); else UI.log('The journey from the file goes on.', 'good'); return; }
    const full = Store.get(HOLD + v) != null; if (full && !await UI.confirm('Overwrite slot ' + v + '?', 'What is in slot ' + v + ' will be gone.', 'Overwrite', 'Keep it')) return;
    const r = await Exchange.importText(text, { slot: v, conflict: full ? 'replace' : 'skip' }); if (!r.ok) { await refuse(r.errors); return; } const d = UI.top(); if (d && d.o.panel === 'import') d.close(null); const l = UI.top(); if (l && l.o.panel === 'load') l.render(); await UI.say('Slot ' + v, ['The journey is in slot ' + v + '. Load Game takes it up.', notesOf(r.notes)].filter(Boolean));
  }
  /* a journey this game cannot follow still has a company in it */
  function rescue(c) { const g = c.file && c.file.game; if (!g || !Array.isArray(g.roster) || !Array.isArray(g.party)) return null; return el('div.row', { style: 'margin:.6rem 0' }, UI.button('Bring only its heroes', () => { UI.closeAll(); guestsFrom(g, c.plan && c.plan.D); }, { act: 'heroes' })); }
  /* the company of a stranded journey, by the ordinary door: written as a heroes file, checked, and brought in */
  async function guestsFrom(old, D) {
    const g = copyOf(old); try { Game.mend(g); } catch (e) { refuse(['Nobody in it can be read.']); return; } Exchange.restoreItems({ items: { ...((g.defs || {}).items || {}), ...((D && D.items) || {}) } });
    const l = g.party.map(id => g.roster.find(c => c.id === id)).filter(Boolean), file = Exchange.heroesFile(l); if (G && UI.at === 'game' && !Game.inTown()) Game.title(); await look(JSON.stringify(file));
  }

  /* ================= files out ================= */
  function saveFile(f) {
    const text = JSON.stringify(f, null, 1), name = Exchange.fileName(f); let note = 'Saving ' + name + '.';
    const down = () => { try { const url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = el('a', { href: url, download: name, hidden: true }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); return true; } catch (e) { return false; } };
    const area = el('textarea', { readonly: true, 'aria-label': 'The text of the file', 'data-key': 'text' }); area.value = text; const box = el('div', { hidden: true, style: 'margin-top:.6rem' }, el('p.small.mute', 'Select all of this and copy it.'), area);
    const d = UI.open({ title: name, panel: 'exported', width: '34rem', cancel: null, focus: 'ok', body: [el('p', { 'data-key': 'said' }, 'Nothing in the game has changed.'), el('p.small.mute', commas(Math.ceil(text.length / 1024)) + ' KB of text. A file moves between devices, or to somebody else.'), box], actions: [{ label: 'Copy text', act: 'copy', run: async () => { let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = false; } if (ok) UI.note(d, 'Copied.', 'good'); else { box.hidden = false; area.focus(); area.select(); UI.note(d, 'The browser would not copy it. The text is here to select.'); } } }, { label: 'Save file', act: 'download', run: () => UI.note(d, down() ? note : 'The browser would not save it. Copy the text instead.', 'good') }, { label: 'Done', act: 'ok', primary: true, value: null }] });
    if (down()) UI.note(d, note, 'good'); return d.result;
  }
  const saveHeroes = l => saveFile(Exchange.heroesFile(l));
  const saveCampaign = id => saveFile(Exchange.exportCampaign(id));
  function saveGame(slot) { const f = window.Emberfall.exportSave(slot); if (!f) { UI.toast('That slot cannot be exported.'); return null; } return saveFile(f); }

  /* ================= the screen ================= */
  /* the saves that were played on a campaign */
  const users = id => Game.slots().filter(s => s.game && own(s.game.packs, id)).map(s => (s.slot === 'auto' ? 'The autosave' : 'Slot ' + s.slot) + ' (' + s.meta.leader + ', ' + s.meta.where + ')');
  async function remove(id) {
    const c = CAMPAIGNS.get(id); if (!c || c.builtIn) return; const used = users(id);
    if (!await UI.confirm('Remove “' + c.title + '”?', (used.length ? listText(used) + (used.length > 1 ? ' need it and will not open' : ' needs it and will not open') + ' without it. ' : 'No save needs it. ') + (Exchange.host.uses(id) ? 'The journey in progress keeps it until it ends. ' : '') + 'Export it first to keep a copy.', 'Remove', 'Keep')) return;
    Exchange.removeCampaign(id); if (UI.at === 'library') show(); else if (UI.at === 'campaign') Campaign.chooser({ keep: true });
  }
  function show() {
    const page = UI.wipe(UI.$('library')), all = [...CAMPAIGNS.values()].filter(c => !c.removed), mine = all.filter(c => !c.builtIn), size = id => Math.ceil((Store.get(Exchange.PACK + id) || '').length / 1024);
    const card = c => { const p = c.order.map(id => Campaign.stats(id)), sum = k => p.reduce((t, s) => t + s[k], 0); return el('div.item', { 'data-campaign-card': c.id }, el('div', el('b', c.title), c.author ? el('span.mute', ' by ' + c.author) : null, c.version ? el('span.small.mute', ' ' + c.version) : null), el('div.acts', UI.button('Export', () => saveCampaign(c.id), { tiny: true, icon: 'out', act: 'export', key: 'exp:' + c.id }), c.builtIn ? null : UI.button('Remove', () => remove(c.id), { tiny: true, danger: true, act: 'remove', key: 'rem:' + c.id })), el('div.d', [countText(c.order.length, 'adventure'), countText(sum('areas'), 'map'), countText(sum('fights'), 'set battle'), countText(sum('quests'), 'commission'), c.builtIn ? 'built in' : commas(size(c.id)) + ' KB'].join(' · ') + '. ' + (c.blurb || ''))); };
    const area = el('textarea', { 'aria-label': 'Paste the text of an Emberfall file', placeholder: 'Paste the text of a file here, or drop a file anywhere on this page', spellcheck: 'false', 'data-key': 'paste' }), bad = Exchange.problems;
    page.append(el('div.pagehead', el('h2', 'Library'), UI.button('Import a file', () => { want = {}; input.click(); }, { act: 'import', key: 'import', primary: true, icon: 'in' }), UI.button('Back', () => Game.title(), { act: 'back', key: 'back' })),
      el('div.pagebody', el('p.mute', 'Campaigns, heroes and journeys as files. Anything brought in is shown first, and changes nothing until you agree.'),
        bad.length ? el('section', { style: 'margin-top:1rem' }, el('h3', 'Could not be opened'), el('div.list', bad.map(p => el('div.item', el('div', el('b', p.title)), el('div.acts', UI.button('Remove', async () => { if (await UI.confirm('Remove “' + p.title + '”?', 'The stored file will be gone.', 'Remove', 'Keep')) { Store.remove(p.key); Exchange.problems.splice(Exchange.problems.indexOf(p), 1); show(); } }, { tiny: true, danger: true, act: 'remove', key: 'bad:' + p.id })), el('div.d.bad', p.reasons.slice(0, 4).map(t => el('div', t)), p.reasons.length > 4 ? el('div', 'And ' + countText(p.reasons.length - 4, 'more reason') + '.') : null))))) : null,
        el('section', { style: 'margin-top:1rem' }, el('h3', 'Yours'), mine.length ? el('div.list', mine.map(card)) : el('p.mute', 'Nothing imported yet.')), el('section', { style: 'margin-top:1rem' }, el('h3', 'Paste or drop'), area, el('div.row.end', { style: 'margin-top:.4rem' }, UI.button('Look at the text', () => { if (!area.value.trim()) { UI.toast('There is no text yet.'); return; } want = {}; look(area.value); }, { act: 'look', key: 'look' }))),
        el('section', { style: 'margin-top:1rem' }, el('h3', 'Came with the game'), el('div.list', all.filter(c => c.builtIn).map(card)))));
    if (UI.at !== 'library') UI.screen('library');
  }
  return { init, pick, look, show, remove, users, guestsFrom, saveHeroes, saveCampaign, saveGame };
})();
