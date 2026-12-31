'use strict';
/* Emberfall — the journal. What a commission stands at is always worked out from the world, never stored:
   offered, done in the field, ready to report, paid. Notes keep the day and the hour. */

const Journal = (() => {
  let tab = 'work';
  /* one line, once: the same words are never written twice for the same adventure */
  function note(text, kind = '') { if (!G || !text) return; if (G.journal.some(n => n.m === G.module && n.x === text)) return; G.journal.push({ t: G.time, m: G.module, x: text, k: kind }); }
  function cleared(b) { const l = b.list.find(m => MONSTERS[m.id].leader); if (l) note(MONSTERS[l.id].name + ' is dead.', 'deed'); }

  /* 'ready' to report · 'lost' done, but the thing itself is not with the company · 'active' · 'paid' */
  function state(q) {
    if (G.quests[q] === 'done') return 'paid'; if (G.quests[q] !== 'active') return ''; if (Campaign.accomplished(q)) return 'ready';
    return QUESTS[q].needItem && G.flags['q:' + q] ? 'lost' : 'active';
  }
  const RANK = { ready: 0, lost: 1, active: 1, paid: 2 }, WORD = { ready: 'ready to report', lost: 'something is missing', active: 'in hand', paid: 'paid' };
  function entry(q, m) {
    const Q = QUESTS[q], s = state(q), hall = (m.names && m.names.hall) || SERVICES.hall.name, giver = (m.names && m.names.giver) || 'the giver', needs = Q.needItem && itemOf(Q.needItem);
    return el('div.quest', { cls: s === 'ready' ? 'ready' : s === 'paid' ? 'done' : null, 'data-quest': q }, el('h3', Q.name, ' ', el('span.tag', { cls: Q.side ? 'mute' : 'gold' }, Q.side ? 'side work' : 'main'), el('span.tag', { cls: s === 'ready' ? 'good' : s === 'lost' ? 'bad' : 'mute' }, WORD[s])),
      el('p', Q.goal), s === 'paid' ? null : el('blockquote', '“' + Q.offer + '”'), Q.lead && s === 'active' ? el('p.mute', Q.lead) : null,
      s === 'ready' ? el('p.good', 'Report to ' + giver + ' at ' + hall + ' for ' + gp(Q.gold) + '.') : s === 'lost' ? el('p.bad', cap(needs ? itemName(Q.needItem) : 'What was found') + ' is not with the company any more. Bring it back before you report.') : s === 'active' ? el('p.gold.small', 'Pays ' + gp(Q.gold) + ', at ' + hall + '.') : el('p.small', gp(Q.gold) + ' paid.'));
  }
  function work() {
    const ids = [G.module, ...new Set([...Object.keys(G.quests)].map(q => Object.keys(MODULES).find(m => Campaign.questsOf(m).includes(q))).filter(m => m && m !== G.module))], out = [];
    for (const id of ids) {
      if (!own(MODULES, id)) continue; const m = MODULES[id], l = Campaign.questsOf(id).filter(q => state(q)).sort((a, b) => RANK[state(a)] - RANK[state(b)] || (!!QUESTS[a].side) - (!!QUESTS[b].side)), paid = m.quests.filter(q => G.quests[q] === 'done').length;
      const list = l.length ? l.map(q => entry(q, m)) : [el('p.mute', id === G.module ? 'No work taken on yet. ' + ((m.names && m.names.giver) || 'Somebody') + ' at ' + ((m.names && m.names.hall) || SERVICES.hall.name) + ' would know of some.' : 'Nothing was taken on.')], head = (m.code ? m.code + ' ' : '') + m.name + ': ' + (G.done.includes(id) ? 'complete' : paid + ' of ' + m.quests.length + ' main commissions paid');
      out.push(id === G.module ? el('section', el('h4', head), list) : el('details', el('summary', head), list));
    }
    return out;
  }
  const TONE = { offer: 'gold', deed: 'good', report: 'good', finish: 'gold', rumor: 'mute' };
  function notes() {
    const l = G.journal.map((n, i) => ({ ...n, i })).sort((a, b) => b.t - a.t || b.i - a.i), out = []; let day = 0; if (!l.length) return [el('p.mute', 'Nothing written yet.')];
    for (const n of l) { const d = Clock.day(n.t); if (d !== day) { day = d; out.push(el('h3', { style: 'margin-top:.8rem' }, 'Day ' + d)); } const code = n.m !== G.module && own(MODULES, n.m) ? MODULES[n.m].code || MODULES[n.m].name : ''; out.push(el('p', el('span.num.mute', Clock.hhmm(n.t) + ' '), code ? el('span.tag.mute', code) : null, ' ', el('span', { cls: own(TONE, n.k) || null }, String(n.x)))); }
    return out;
  }
  function open(which) {
    if (which) tab = which;
    const d = UI.open({ title: 'Journal', panel: 'journal', width: '44rem', cancel: null, focus: 'close', keys: { j: x => x.close(null) }, body: d => [UI.seg([['work', 'Commissions'], ['notes', 'Notes']], tab, v => { tab = v; d.render(); d.body.scrollTop = 0; }, { key: 'tab', name: 'Journal' }), el('div', { style: 'margin-top:.7rem' }, tab === 'work' ? work() : notes())], actions: [{ label: 'Close', act: 'ok', key: 'close', value: null }] });
    return d.result;
  }
  return { note, cleared, state, open };
})();
