'use strict';
/* Emberfall — base data.
   The core list of Appendix A.3 (items and spells every build shares), the saga's forty creatures,
   the six ready-made heroes, shop lists, and the content of E1: Emberfall, the Hollow Vaults,
   the Emberwild and the Bloodmane watchtower. Definitions only; rules live elsewhere. */

/* Registries have no prototype, so a name out of a stranger's file can never reach Object.prototype. */
const ITEMS = dict(), MONSTERS = dict(), SPELLS = dict(), MODULES = dict(), MAPS = dict(), QUESTS = dict();
const CAMPAIGNS = new Map();
const CORE_ITEMS = new Set();

/* ---------- item references: "longsword", "scroll:fireball", "wand_fire#7" ---------- */
const SCROLL_PRICE = [0, 60, 150, 350, 700, 1200, 2000, 3200, 5000, 8000];
const SCROLLS = dict();
function parseRef(ref) {
  if (typeof ref !== 'string') return null;
  if (ref.startsWith('scroll:')) return { scroll: ref.slice(7) };
  const h = ref.indexOf('#');
  return h < 0 ? { id: ref } : { id: ref.slice(0, h), n: parseInt(ref.slice(h + 1), 10) };
}
function itemOf(ref) {
  const p = parseRef(ref); if (!p) return null;
  if (p.scroll !== undefined) {
    const sp = SPELLS[p.scroll]; if (!sp) return null;
    return SCROLLS[p.scroll] || (SCROLLS[p.scroll] = { name: 'Scroll of ' + sp.name, t: 'scroll', spell: p.scroll, price: SCROLL_PRICE[sp.lvl], desc: (sp.type === 'M' ? 'A wizard spell' : 'A priest’s prayer') + ' of the ' + ORDINAL[sp.lvl] + ' level, good for one reading. ' + sp.desc });
  }
  return ITEMS[p.id] || null;
}
const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'];
const chargesOf = ref => { const p = parseRef(ref), it = itemOf(ref); return it && it.t === 'd' ? (p.n === undefined || Number.isNaN(p.n) ? it.charges || 1 : p.n) : null; };
const itemName = ref => { const it = itemOf(ref); if (!it) return 'an unknown thing'; const n = chargesOf(ref); return it.name + (n == null ? '' : ' (' + n + ')'); };
const isQuestItem = ref => { const it = itemOf(ref); return !!it && it.t === 'q'; };
/* the same device with one charge fewer, or null when it is spent */
const spendCharge = ref => { const n = chargesOf(ref) - 1; return n > 0 ? parseRef(ref).id + '#' + n : null; };
const sellPrice = ref => { const it = itemOf(ref); if (!it || it.t === 'q') return 0; let p = it.price || 0; if (it.t === 'd' && it.charges) p = p * Math.min(1, chargesOf(ref) / it.charges); return it.t === 'v' ? Math.floor(p) : Math.floor(p / 2); };

/* ---------- core weapons ---------- */
(() => {
  const F = { two: 'two', large: 'large', blunt: 'blunt', thrown: 'thrown' };
  const add = (id, name, price, dmg, dmgL, speed, flags, desc, rof, range) => {
    const it = { name, t: range ? 'r' : 'w', price, base: id, dmg, dmgL, speed, desc };
    if (range) { it.rof = rof; it.range = range; }
    for (const f of flags.split(' ')) if (F[f]) it[f] = true;
    ITEMS[id] = it; CORE_ITEMS.add(id);
  };
  add('longsword', 'Long Sword', 15, '1d8', '1d12', 5, '', 'Three feet of good steel. Worse news the larger the thing in front of it.');
  add('broadsword', 'Broad Sword', 10, '2d4', '1d6+1', 5, '', 'A wide blade with a basket hilt; steady rather than showy.');
  add('shortsword', 'Short Sword', 10, '1d6', '1d8', 3, '', 'Quick, close work.');
  add('bastardsword', 'Bastard Sword', 25, '2d4', '2d8', 8, 'two', 'A hand and a half of grip and a great deal of blade.');
  add('twohander', 'Two-Handed Sword', 50, '1d10', '3d6', 10, 'two large', 'As tall as a man. Slow to arrive, hard to argue with.');
  add('scimitar', 'Scimitar', 15, '1d8', '1d8', 5, '', 'A curved cutting blade from the southern roads.');
  add('dagger', 'Dagger', 2, '1d4', '1d3', 2, '', 'Everyone should carry one.');
  add('handaxe', 'Hand Axe', 1, '1d6', '1d4', 4, '', 'Splits kindling, and other things.');
  add('battleaxe', 'Battle Axe', 5, '1d8', '1d8', 7, '', 'A bearded head on an ash haft.');
  add('mace', 'Mace', 8, '1d6+1', '1d6', 7, 'blunt', 'Flanged iron. Skeletons do not care for it.');
  add('morningstar', 'Morning Star', 10, '2d4', '1d6+1', 7, 'blunt', 'A spiked ball on a stout handle.');
  add('warhammer', 'War Hammer', 2, '1d4+1', '1d4', 4, 'blunt', 'A smith’s tool with a soldier’s balance.');
  add('flail', 'Flail', 15, '1d6+1', '2d4', 7, 'blunt', 'A short chain with bad intentions.');
  add('spear', 'Spear', 1, '1d6', '1d8', 6, '', 'The oldest answer to a charge.');
  add('halberd', 'Halberd', 10, '1d10', '2d6', 9, 'two large', 'Axe, hook and spike at the end of six feet of pole.');
  add('club', 'Club', 1, '1d6', '1d3', 4, 'blunt', 'A length of oak with a heavy end.');
  add('staff', 'Quarterstaff', 1, '1d6', '1d6', 4, 'two blunt', 'Iron-shod. A walking stick with opinions.');
  add('dart', 'Darts', 5, '1d3', '1d2', 2, 'thrown', 'A roll of weighted darts, thrown three at a time.', 3, [1, 2, 4]);
  add('sling', 'Sling', 1, '1d4+1', '1d6+1', 6, 'blunt', 'A strap and a pouch of lead shot.', 1, [4, 8, 16]);
  add('shortbow', 'Short Bow', 30, '1d6', '1d6', 7, 'two', 'Two arrows in the time it takes to regret one.', 2, [5, 10, 15]);
  add('longbow', 'Long Bow', 75, '1d8', '1d8', 8, 'two large', 'Six feet of yew. Reaches farther than anything you want to meet.', 2, [7, 14, 21]);
  add('lightxbow', 'Light Crossbow', 35, '1d6+1', '1d8+1', 7, 'two', 'Cocked with a lever. One bolt a round.', 1, [6, 12, 18]);
  add('heavyxbow', 'Heavy Crossbow', 50, '1d8+1', '1d10+1', 10, 'two large', 'Cocked with a windlass and a foot. One heavy bolt a round.', 1, [8, 16, 24]);
  add('handxbow', 'Hand Crossbow', 300, '1d3', '1d2', 5, '', 'A clockmaker’s notion of a weapon. Fits under a cloak.', 2, [2, 4, 6]);
  add('javelin', 'Javelins', 3, '1d6', '1d6', 4, 'thrown', 'A sheaf of light throwing spears.', 1, [2, 4, 6]);
  add('throwaxe', 'Throwing Axes', 5, '1d6', '1d4', 4, 'thrown', 'A brace of small axes, balanced to turn once.', 1, [1, 2, 3]);
  add('throwdagger', 'Throwing Knives', 5, '1d4', '1d3', 2, 'thrown', 'A bandolier of flat knives.', 2, [1, 2, 3]);

  const silver = (id, base, name, price, desc) => { ITEMS[id] = { ...ITEMS[base], name, price, silver: true, desc }; CORE_ITEMS.add(id); };
  silver('silver_longsword', 'longsword', 'Silvered Long Sword', 90, 'Silver laid along both edges, for things that shrug off steel.');
  silver('silver_shortsword', 'shortsword', 'Silvered Short Sword', 70, 'A soldier’s blade with a silver edge.');
  silver('silver_dagger', 'dagger', 'Silver Dagger', 25, 'Soft metal, sharp purpose.');
  silver('silver_mace', 'mace', 'Silver-Headed Mace', 85, 'Silver flanges over an iron core.');
  silver('silver_spear', 'spear', 'Silver-Tipped Spear', 40, 'A silver leaf on an ash shaft.');
  silver('silver_warhammer', 'warhammer', 'Silvered War Hammer', 60, 'The face is silver, the weight is not.');
  silver('silver_dart', 'dart', 'Silver Darts', 40, 'A roll of darts with silver points.');
  silver('silver_longbow', 'longbow', 'Long Bow with Silver Shafts', 180, 'A yew bow and a quiver of silver-headed arrows.');

  /* ---------- core armor ---------- */
  const armor = (id, name, ac, price, light, mv, desc) => { const it = { name, t: 'a', price, base: id, ac, desc }; if (light) it.light = true; if (mv) it.mv = mv; ITEMS[id] = it; CORE_ITEMS.add(id); };
  armor('padded', 'Padded Armor', 8, 4, true, 0, 'Quilted linen. Better than a shirt.');
  armor('leather', 'Leather Armor', 8, 5, true, 0, 'Boiled leather over chest and shoulders; quiet and light.');
  armor('studded', 'Studded Leather', 7, 20, true, 0, 'Soft leather set with close rivets.');
  armor('ring', 'Ring Mail', 7, 100, false, 0, 'Iron rings sewn flat on a leather coat.');
  armor('hide', 'Hide Armor', 6, 15, false, 0, 'Several animals’ worth of thick hide.');
  armor('scale', 'Scale Mail', 6, 120, false, 0, 'Overlapping scales on a leather backing.');
  armor('brigandine', 'Brigandine', 6, 110, false, 0, 'Small plates riveted between two layers of canvas.');
  armor('chain', 'Chain Mail', 5, 75, false, 0, 'A long shirt of linked rings over a padded coat.');
  armor('splint', 'Splint Mail', 4, 80, false, 2, 'Vertical strips riveted to leather. Cheap for what it stops.');
  armor('banded', 'Banded Mail', 4, 200, false, 2, 'Horizontal bands over mail and padding.');
  armor('bronzeplate', 'Bronze Plate Mail', 4, 400, false, 2, 'Old-fashioned plates, worn bright.');
  armor('plate', 'Plate Mail', 3, 600, false, 2, 'Plates over mail, strapped where it matters.');
  armor('field', 'Field Plate', 2, 2000, false, 3, 'Fitted plate for the few who can pay an armorer to measure them.');
  armor('full', 'Full Plate', 1, 5000, false, 3, 'A second skin of interlocking steel.');
  ITEMS.shield = { name: 'Shield', t: 's', price: 7, desc: 'Boards, hide and an iron rim. One point of armor class.' }; CORE_ITEMS.add('shield');

  /* ---------- core potions ---------- */
  ITEMS.p_heal = { name: 'Potion of Healing', t: 'p', price: 50, use: { k: 'heal', dice: '2d4+2' }, desc: 'Heals 2d4+2. Tastes of iron and honey.' };
  ITEMS.p_extraheal = { name: 'Potion of Extra Healing', t: 'p', price: 200, use: { k: 'heal', dice: '3d8+3' }, desc: 'Heals 3d8+3. The honey is stronger; so is the iron.' };
  ITEMS.p_antivenom = { name: 'Antivenom', t: 'p', price: 60, use: { k: 'antidote' }, desc: 'Clears any poison from the blood.' };
  for (const id of ['p_heal', 'p_extraheal', 'p_antivenom']) CORE_ITEMS.add(id);
})();

/* ---------- valuables, books and the saga's own things ---------- */
Object.assign(ITEMS, {
  gem_agate: { name: 'Banded Agate', t: 'v', price: 10, desc: 'Pretty, common, and easy to sell.' },
  gem_blood: { name: 'Bloodstone', t: 'v', price: 50, desc: 'Dark green, flecked with red.' },
  gem_amber: { name: 'Honey Amber', t: 'v', price: 100, desc: 'A gnat has been waiting inside it for a very long time.' },
  gem_garnet: { name: 'Fine Garnet', t: 'v', price: 250, desc: 'The red of a coal just before it goes out.' },
  gem_pearl: { name: 'Black Pearl', t: 'v', price: 500, desc: 'Heavier than it looks.' },
  gem_emerald: { name: 'Emerald', t: 'v', price: 1000, desc: 'Deep, clear and worth a farm.' },
  gem_diamond: { name: 'Star Diamond', t: 'v', price: 3000, desc: 'Six points of light, whichever way you turn it.' },
  jew_comb: { name: 'Silver Comb', t: 'v', price: 75, desc: 'Two teeth missing. Somebody loved it anyway.' },
  jew_torc: { name: 'Twisted Gold Torc', t: 'v', price: 300, desc: 'Made for a thicker neck than yours.' },
  jew_chalice: { name: 'Jeweled Chalice', t: 'v', price: 750, desc: 'It has been used, though not lately, and not for wine.' },
  jew_circlet: { name: 'Sapphire Circlet', t: 'v', price: 1500, desc: 'A small crown for a small kingdom.' },
  jew_mask: { name: 'Golden Death Mask', t: 'v', price: 4000, desc: 'The face is calm. Whoever wore it was not consulted.' },

  /* E0 */
  cellarKey: { name: 'Brass Cellar Key', t: 'q', price: 0, desc: 'Stamped with a tankard. The kobolds have been keeping it on a string.' },
  widowRing: { name: 'Widow Marrow’s Ring', t: 'q', price: 0, desc: 'A thin gold band, worn almost through. “Always, T.” is cut inside it.' },
  /* E1 */
  ironKey: { name: 'Iron Vault Key', t: 'q', price: 0, desc: 'Long as a hand and cold as a well. The ogre used it for his teeth.' },
  reliquary: { name: 'The Dawn Reliquary', t: 'q', price: 0, desc: 'A sun of beaten gold no bigger than a loaf. It is warm on the side that faces east.' },
  redfang_axe: { name: 'Redfang’s Cleaver', t: 'w', price: 1400, base: 'battleaxe', dmg: '1d8', dmgL: '1d8', speed: 7, bonus: 1, vs: { goblin: 3 }, desc: 'A battle axe +1, +3 against goblin-kind. He won it from a cousin.' },
  ashen_ring: { name: 'Malvek’s Ember Ring', t: 'g', price: 2500, fx: { ac: 1, save: 1, fireproof: true }, desc: '+1 to armor class and saves, and proof against fire. It smells of snuffed candles.' },
  /* E2 */
  tallyBook: { name: 'Foreman’s Tally Book', t: 'q', price: 0, desc: 'Forty names down the margin. The last entry in every row is the same day.' },
  king_seal: { name: 'Seal of the Iron King', t: 'v', price: 350, desc: 'A signet as wide as a plum. The crest is a crown with no face under it.' },
  kingsblade: { name: 'Coldwake, the King’s Blade', t: 'w', price: 4200, base: 'longsword', dmg: '1d8', dmgL: '1d12', speed: 5, bonus: 2, vs: { undead: 3 }, extra: ['1d4', 'cold'], desc: 'A long sword +2, +3 against the undead, with 1d4 of cold in every cut.' },
  /* E3 */
  patrolBadges: { name: 'Twelve Patrol Badges', t: 'q', price: 0, desc: 'Tin ravens on a loop of wire, twelve of them. One is bitten through.' },
  gnash_tooth: { name: 'Gnashrot’s Tooth', t: 'm', slot: 'neck', price: 3200, fx: { regen: 1 }, desc: 'On a cord around the neck it closes one point of wound each round, and itches.' },
  raven_mantle: { name: 'The Raven Mantle', t: 'm', slot: 'cloak', price: 5200, fx: { ac: 2, save: 2, noFear: true }, desc: '+2 to armor class and saves, and no fear while it is worn. The feathers move without wind.' },
});

/* ---------- spells ----------
   tgt: foe (one enemy) · touch (adjacent enemy, needs a hit) · ally (friend, by reach) · self · group (allies near the caster)
        area (a point) · cone and line (a direction) · around (centered on the caster) · dead · door
   range is in squares of ten feet: [base, per level]. friends: an area that does not spare your own side. */
(() => {
  const add = (type, lvl, id, name, tgt, range, desc, more) => { SPELLS[id] = { id, name, type, lvl, tgt, range: Array.isArray(range) ? range : [range, 0], desc, ...more }; };
  const M = (...a) => add('M', ...a), C = (...a) => add('C', ...a);
  M(1, 'magicmissile', 'Magic Missile', 'foe', [6, 1], 'Darts of force that cannot miss: one per two levels, five at most, 1d4+1 each. Shield stops them.');
  M(1, 'sleep', 'Sleep', 'area', 9, 'Puts 2d4 hit dice of creatures to sleep, weakest first, friends included. Nothing above 4 hit dice, and never the undead. A blow wakes them.', { r: 1.5, friends: true });
  M(1, 'burninghands', 'Burning Hands', 'cone', 1, 'A fan of flame for 1d3 plus 2 per level, 20 at most. Save for half.', { len: 1.5, friends: true, dur: 'at once' });
  M(1, 'armor', 'Armor', 'ally', 1, 'A field worth armor class 6 to someone wearing less. It fails after absorbing 8 points plus one per level.', { sheet: true });
  M(1, 'shield', 'Shield', 'self', 0, 'An unseen disk: armor class 4 against blows and 2 against missiles, and magic missiles stop dead.');
  M(1, 'colorspray', 'Color Spray', 'cone', 2, 'A wedge of clashing color takes 1d6 creatures: the weak fall senseless, the middling go blind, the strong are stunned a round.', { len: 2.6, friends: true });
  M(1, 'spook', 'Spook', 'foe', 3, 'Wears the face of what one creature fears most. Save or flee for 1d4+2 rounds.');
  M(2, 'stinking', 'Stinking Cloud', 'area', [4, 0], 'A rank green bank that lingers. Anyone inside saves each round or can only stagger out, retching.', { r: 1.5, friends: true, dur: '1 round a level' });
  M(2, 'mirror', 'Mirror Image', 'self', 0, 'Two to eight likenesses that move as you move. Each blow may break one instead of you.');
  M(2, 'strength', 'Strength', 'ally', 1, 'Adds 1d8 to a warrior’s Strength, 1d6 to a priest’s or thief’s, 1d4 to a mage’s, for an hour a level.', { sheet: true });
  M(2, 'knock', 'Knock', 'door', 0, 'Opens one locked door, politely.', { door: true });
  M(2, 'web', 'Web', 'area', [3, .5], 'Sticky strands from wall to wall. Save or be stuck fast; the strong tear free sooner. Fire clears it.', { r: 1.5, friends: true, dur: '2 rounds a level' });
  M(2, 'acidarrow', 'Acid Arrow', 'foe', 18, 'Needs a hit. 2d4 acid, and 2d4 again each round after: one round for every three levels.');
  M(2, 'invisibility', 'Invisibility', 'ally', 1, 'Unseen until they strike or cast.');
  M(2, 'blindness', 'Blindness', 'foe', [3, 1], 'Save or go blind: −4 to hit, and easier to hit by the same.');
  M(2, 'scare', 'Scare', 'area', [3, 1], 'Creatures under 6 hit dice save or run for 1d4 rounds plus one per level.', { r: 1.5 });
  M(3, 'fireball', 'Fireball', 'area', 12, '1d6 fire per level, 10d6 at most, to everyone in the blast, friends included. Save for half.', { r: 2.3, friends: true });
  M(3, 'lightning', 'Lightning Bolt', 'line', 8, '1d6 per level, 10d6 at most, to everything on the line until something solid stops it. Save for half.', { len: 8, friends: true });
  M(3, 'haste', 'Haste', 'group', 4, 'Your side, one for each level: twice the movement and twice the blows, for 3 rounds plus one a level.', { r: 4 });
  M(3, 'holdperson', 'Hold Person', 'area', 12, 'Up to four people or person-sized humanoids are held rigid, two rounds a level. Save to resist.', { r: 1.5 });
  M(3, 'slow', 'Slow', 'area', [9, 1], 'One enemy per level at half movement and half blows. Undoes haste. Save at −4.', { r: 2 });
  M(3, 'dispel', 'Dispel Magic', 'area', 12, 'Unravels magic on whoever stands there, friend or foe, and clears clouds, webs and blades.', { r: 1.5, friends: true });
  M(3, 'vampiric', 'Vampiric Touch', 'touch', 1, '1d6 for every two levels, 6d6 at most, and what they lose you borrow.');
  M(4, 'icestorm', 'Ice Storm', 'area', [5, 1], '3d10 of falling ice, no save.', { r: 2, friends: true });
  M(4, 'stoneskin', 'Stoneskin', 'ally', 1, 'The next 1d4 blows, plus one per two levels, do nothing at all.');
  M(4, 'fear', 'Fear', 'cone', 6, 'A cone of plain terror. Save or run, one round a level.', { len: 6 });
  M(5, 'conecold', 'Cone of Cold', 'cone', [1, .4], '1d4+1 cold per level in a widening front. Save for half.', { len: 5, friends: true });
  M(5, 'holdmonster', 'Hold Monster', 'area', [4, .5], 'Up to four living creatures of any kind are held, one round a level. Save to resist.', { r: 1.5 });
  M(5, 'cloudkill', 'Cloudkill', 'area', 4, 'A low yellow bank that rolls away from you. The weak simply die in it, the middling save or die, the rest take 1d10 a round.', { r: 1.9, friends: true, dur: '1 round a level' });
  M(6, 'chain', 'Chain Lightning', 'foe', [6, .5], '1d6 per level, 12d6 at most, then leaps to the next enemy with a die fewer each time. Save for half.');
  M(6, 'disintegrate', 'Disintegrate', 'foe', 8, 'Save or be dust.');
  M(6, 'fleshstone', 'Flesh to Stone', 'foe', [4, .5], 'Save or be a statue.');
  M(6, 'deathspell', 'Death Spell', 'area', [4, .5], 'Snuffs 4d20 hit dice of living creatures, weakest first. Nothing with 9 hit dice or more. No save.', { r: 2.5 });
  M(7, 'delayed', 'Delayed Blast Fireball', 'area', [10, 1], 'A white seed, then 1d6+1 fire per level, 20 dice at most. Save for half. Friends burn too.', { r: 2.3, friends: true });
  M(7, 'finger', 'Finger of Death', 'foe', 6, 'Save or die. Those who save take 2d8+1.');
  M(7, 'pwstun', 'Power Word Stun', 'foe', [3, .25], 'No save. Up to 30 hit points: stunned 4d4 rounds; to 60, 2d4; to 90, 1d4.');
  M(8, 'incendiary', 'Incendiary Cloud', 'area', 5, 'Smoke, then fire inside the smoke: 1d4 per two levels, then per level, then per two again. Save for half.', { r: 2, friends: true, dur: '3 rounds' });
  M(8, 'pwblind', 'Power Word Blind', 'area', [3, .25], 'No save. Blinds enemies of 100 hit points or less, the frailer the longer.', { r: 1.5 });
  M(9, 'meteor', 'Meteor Swarm', 'area', [6, .5], 'Four burning stones, each 10d4 where it lands and half that around it. Save for half.', { r: 2.6, friends: true });
  M(9, 'pwkill', 'Power Word Kill', 'foe', [3, .25], 'No save. One creature with 60 hit points or fewer dies.');

  C(1, 'curelight', 'Cure Light Wounds', 'ally', 1, 'Heals 1d8.', { sheet: true, heals: '1d8' });
  C(1, 'bless', 'Bless', 'group', 5, 'Your side is +1 to hit and steadier against fear, for six rounds.', { r: 5 });
  C(1, 'protevil', 'Protection From Evil', 'ally', 1, 'Evil things are −2 to hit one friend, who saves against them at +2. Three rounds a level.');
  C(1, 'command', 'Command', 'foe', 3, 'One word: “Down.” A round lost. Clever or powerful creatures may save.');
  C(1, 'causelight', 'Cause Light Wounds', 'touch', 1, 'Needs a hit. 1d8 harm.');
  C(1, 'magicstone', 'Magical Stone', 'foe', 5, 'Three charmed pebbles, each needing a hit, 1d4 apiece and double to the undead. They count as +1.');
  C(2, 'holdpersonc', 'Hold Person', 'area', 12, 'Up to four people or person-sized humanoids are held rigid, two rounds a level. Save to resist.', { r: 1.5 });
  C(2, 'aid', 'Aid', 'ally', 1, 'Bless for one friend, and 1d8 hit points on loan until the fight is done.');
  C(2, 'slowpoison', 'Slow Poison', 'ally', 1, 'Holds a poison where it is for an hour a level.', { sheet: true });
  C(2, 'silence', 'Silence 15′ Radius', 'area', 12, 'A pocket of no sound at all. Nobody inside can cast. Two rounds a level.', { r: 1.5, friends: true, dur: '2 rounds a level' });
  C(2, 'resist', 'Resist Fire/Cold', 'ally', 1, 'Fire and cold do half to one friend, who saves against them at +3.');
  C(3, 'prayer', 'Prayer', 'around', 0, 'Within thirty feet your side is +1 to hit, damage and saves, and theirs is −1.', { r: 3.2 });
  C(3, 'dispelc', 'Dispel Magic', 'area', 6, 'Unravels magic on whoever stands there, friend or foe, and clears clouds, webs and blades.', { r: 1.5, friends: true });
  C(3, 'removepara', 'Remove Paralysis', 'area', [2, 1], 'Frees up to four friends from holding, paralysis and slowness.', { r: 1.5, allies: true });
  C(3, 'vestment', 'Magical Vestment', 'self', 0, 'Your clothes turn blows: armor class 5, better by one for every three levels past fifth.');
  C(3, 'causeblind', 'Cause Blindness', 'touch', 1, 'Needs a hit. Save or go blind.');
  C(3, 'cureblind', 'Cure Blindness', 'ally', 1, 'Opens blinded eyes.', { sheet: true });
  C(4, 'cureserious', 'Cure Serious Wounds', 'ally', 1, 'Heals 2d8+1.', { sheet: true, heals: '2d8+1' });
  C(4, 'neutralize', 'Neutralize Poison', 'ally', 1, 'Clears any poison.', { sheet: true });
  C(4, 'causeserious', 'Cause Serious Wounds', 'touch', 1, 'Needs a hit. 2d8+1 harm.');
  C(4, 'freeaction', 'Free Action', 'ally', 1, 'Holding, webs, slowness and paralysis slide off one friend for the rest of the fight.');
  C(4, 'protevil10', 'Protection From Evil 10′ Radius', 'around', 0, 'A circle that walks with you. Friends inside have Protection From Evil.', { r: 1.5 });
  C(5, 'curecritical', 'Cure Critical Wounds', 'ally', 1, 'Heals 3d8+3.', { sheet: true, heals: '3d8+3' });
  C(5, 'flamestrike', 'Flame Strike', 'area', 6, 'A column of fire from straight overhead, 6d8. Save for half.', { r: 1, friends: true });
  C(5, 'causecritical', 'Cause Critical Wounds', 'touch', 1, 'Needs a hit. 3d8+3 harm.');
  C(5, 'slayliving', 'Slay Living', 'touch', 1, 'Needs a hit. Save or die; those who save take 2d6+9.');
  C(5, 'dispelevil', 'Dispel Evil', 'touch', 1, 'Needs a hit. A summoned, undead or fiendish thing saves or is sent out of the world.');
  C(5, 'raisedead', 'Raise Dead', 'dead', 0, 'Calls back the dead, if their constitution bears it: 1 hit point, and one Constitution the poorer.', { sheet: true, camp: true });
  C(6, 'heal', 'Heal', 'ally', 1, 'Restores all but 1d4 hit points and clears poison, blindness and weakness.', { sheet: true });
  C(6, 'bladebarrier', 'Blade Barrier', 'area', 3, 'A wheel of whirling blades: 8d8 to anything caught in it when it opens or caught there after. Save for half.', { r: 1.5, friends: true, dur: '3 rounds a level' });
  C(6, 'harm', 'Harm', 'touch', 1, 'Needs a hit. Leaves 1d4 hit points, whatever there was before.');
  C(7, 'holyword', 'Holy Word', 'around', 0, 'Evil within thirty feet: under 4 hit dice dies, to 8 is held, to 12 is slowed, above that staggers a round.', { r: 3.2 });
  C(7, 'destruction', 'Destruction', 'touch', 1, 'Needs a hit. Save or be gone; those who save take 8d6.');
  C(7, 'resurrection', 'Resurrection', 'dead', 0, 'Restores anyone, even a spirit beyond ordinary recall, whole and at full strength.', { sheet: true, camp: true });
})();
const SPELL_IDS = Object.keys(SPELLS);
/* where each spell may be used; the sheet, doors, battle, auto-rest and previews all ask this one table */
const SHEET_AND_BATTLE = 'curelight cureserious curecritical heal armor strength slowpoison neutralize cureblind'.split(' ');
const SHEET_ONLY = ['raisedead', 'resurrection'];
const DOOR_ONLY = ['knock'];
const spellWhere = id => (SHEET_ONLY.includes(id) ? 'camp' : DOOR_ONLY.includes(id) ? 'door' : SHEET_AND_BATTLE.includes(id) ? 'both' : 'battle');
const SPELL_WHERE_TEXT = { camp: 'Out of battle', door: 'At a locked door', both: 'Battle or sheet', battle: 'Battle only' };
const onlyWhere = id => ({ camp: 'Only out of battle.', door: 'Only at a locked door.', both: 'Only in battle or on the sheet.', battle: 'Only in battle.' })[spellWhere(id)]; // the same, as a refusal
const usableInBattle = id => { const w = spellWhere(id); return w === 'battle' || w === 'both'; };
const usableOnSheet = id => { const w = spellWhere(id); return w === 'camp' || w === 'both'; };

/* ---------- creatures ---------- */
/* 4.3 is 4d8+3; 0.5 is 1d4 */
const hdParts = hd => (hd < 1 ? { n: 0, k: 0 } : { n: Math.floor(hd + 1e-6), k: Math.round((hd - Math.floor(hd + 1e-6)) * 10) });
const hdDice = hd => { const p = hdParts(hd); return p.n ? p.n + 'd8' + (p.k ? '+' + p.k : '') : '1d4'; };
const thac0ForHd = hd => (hd < 1 ? 20 : Math.max(3, 19 - 2 * Math.floor((Math.floor(hd) - 1) / 2)));
const XP_BY_HD = [[.99, 7], [1, 15], [1.9, 35], [2, 35], [2.9, 65], [3, 65], [3.9, 120], [4, 120], [4.9, 175], [5, 175], [5.9, 270], [6, 270], [6.9, 420], [7, 420], [7.9, 650], [8, 650], [8.9, 975], [9, 975], [10.9, 1400], [12.9, 2000]];
/* each special counts as a further step up the table */
function xpForHd(hd, specials = 0) {
  let i = XP_BY_HD.findIndex(r => hd <= r[0] + 1e-6); if (i < 0) i = XP_BY_HD.length + (Math.floor(hd) - 13);
  const top = XP_BY_HD.length; const at = k => (k < top ? XP_BY_HD[k][1] : 3000 + 1000 * (k - top));
  let steps = specials; while (steps-- > 0) { const v = at(i); do i++; while (at(i) === v); }
  return at(i);
}
const SPECIAL_TRAITS = 'poison paralyze grab hug aura drain weaken regen magicResist need breath gaze petrify rust fear stench web swallow blink invisible'.split(' ');
const specialsOf = m => { const t = m.traits || {}; let n = SPECIAL_TRAITS.filter(k => t[k]).length; if (m.cast) n += m.cast.lvl >= 7 ? 2 : 1; if ((m.atk || []).length >= 3) n++; if (t.breath && t.breath.dmg && Dice.avg(t.breath.dmg) > 20) n++; return n; };
/* fills in what follows from hit dice, leaving anything stated alone */
function creature(id, m) {
  const r = { name: m.name, hd: m.hd, hp: m.hp || hdDice(m.hd), ac: m.ac, mv: m.mv, thac0: m.thac0 || thac0ForHd(m.hd), atk: m.atk, size: m.size || 'M', ml: m.ml, xp: 0 };
  r.xp = m.xp || xpForHd(m.hd, specialsOf(m));
  for (const k of ['gold', 'tags', 'lore', 'leader', 'ranged', 'cast', 'traits', 'fig']) if (m[k] !== undefined) r[k] = m[k];
  if (!r.tags) r.tags = [];
  MONSTERS[id] = r; return r;
}
const BONELESS = ['sleep', 'charm', 'hold', 'poison', 'cold', 'death'];

creature('giantrat', { name: 'Giant Rat', hd: .5, ac: 7, mv: 12, atk: ['1d3'], size: 'S', ml: 6, tags: ['animal', 'vermin'], lore: 'They come for the grain and stay for whoever comes to stop them.', fig: { shape: 'quadruped', like: 'rat', tall: 1.2, colors: { main: '#5b4c40', second: '#a98a7c' } } });
creature('centipede', { name: 'Giant Centipede', hd: .5, hp: '1d4', ac: 9, mv: 15, atk: ['1d2'], size: 'S', ml: 7, xp: 35, tags: ['vermin', 'insect'], traits: { poison: { k: 'hurt', dmg: '1d6', mod: 4 } }, lore: 'As long as an arm. The bite is nothing; the hour after it is something.', fig: { shape: 'centipede', tall: .7, colors: { main: '#7a3b1e', second: '#d08a3a' } } });
creature('kobold', { name: 'Kobold', hd: .5, ac: 7, mv: 6, atk: ['1d4'], size: 'S', ml: 8, gold: '1d6', tags: ['kobold', 'evil'], lore: 'Small, scaled and organized. The last part is the problem.', fig: { shape: 'humanoid', like: 'kobold', tall: 3, colors: { main: '#8a4b34', second: '#4c4034' }, gear: ['spear', 'rags'] } });
creature('koboldguard', { name: 'Kettle Guard', hd: 1, ac: 6, mv: 6, atk: ['1d6'], size: 'S', ml: 10, gold: '2d6', tags: ['kobold', 'evil'], lore: 'Skarrik’s own. They have pan lids, and they have practiced with them.', fig: { shape: 'humanoid', like: 'kobold', tall: 3.3, colors: { main: '#93503a', second: '#5d5a52' }, gear: ['shortsword', 'panlid', 'cap'] } });
creature('skarrik', { name: 'Skarrik Kettle-Crown', hd: 2, hp: 15, ac: 5, mv: 9, thac0: 18, atk: ['1d6+1'], size: 'S', ml: 13, xp: 120, gold: '6d10', leader: true, tags: ['kobold', 'evil'], lore: 'King of three cellars and a drain. The kettle is dented where someone disagreed.', fig: { shape: 'humanoid', like: 'kobold', tall: 3.8, colors: { main: '#a2452c', second: '#6d2430' }, gear: ['mace', 'cloak', 'kettle'], marks: ['a dented kettle for a crown', 'a torn ear'] } });
creature('firebeetle', { name: 'Fire Beetle', hd: 1.2, ac: 4, mv: 12, atk: ['2d4'], size: 'S', ml: 7, tags: ['vermin', 'insect'], lore: 'Two red lamps over its eyes that go on glowing for days after it does not.', fig: { shape: 'insect', like: 'firebeetle', tall: 1.7, colors: { main: '#2b2320', second: '#ff6a2a' } } });
creature('wolf', { name: 'Wolf', hd: 2.2, ac: 7, mv: 18, atk: ['1d4+1'], size: 'M', ml: 10, tags: ['animal'], lore: 'One you see. Count the ones you do not.', fig: { shape: 'quadruped', like: 'wolf', tall: 3.1, colors: { main: '#6d6a66', second: '#c4bcb0' } } });
creature('goblin', { name: 'Goblin', hd: 1, hp: '1d8-1', ac: 6, mv: 6, thac0: 20, atk: ['1d6'], size: 'S', ml: 10, xp: 15, gold: '2d6', tags: ['goblin', 'evil'], lore: 'Brave in numbers, and they can count.', fig: { shape: 'humanoid', like: 'goblin', tall: 3.8, colors: { main: '#7d8a3f', second: '#5a4630' }, gear: ['scimitar', 'leather'] } });
creature('hobgoblin', { name: 'Hobgoblin', hd: 1.1, ac: 5, mv: 9, atk: ['1d8'], size: 'M', ml: 12, xp: 35, gold: '3d6', tags: ['goblin', 'evil'], ranged: { name: 'short bow', dmg: '1d6', range: [5, 10, 15], rof: 1 }, lore: 'Drilled, armored and proud of it. They keep their ranks when they break.', fig: { shape: 'humanoid', like: 'hobgoblin', tall: 6.4, colors: { main: '#a5552e', second: '#4a2e2a' }, gear: ['longsword', 'shield', 'scale', 'helm'] } });
creature('orc', { name: 'Orc', hd: 1, ac: 6, mv: 9, atk: ['1d8'], size: 'M', ml: 12, xp: 15, gold: '2d8', tags: ['orc', 'evil'], lore: 'Grey-green, heavy in the jaw, and never short of a grievance.', fig: { shape: 'humanoid', like: 'orc', tall: 6, colors: { main: '#6f7f5d', second: '#4d3a2b' }, gear: ['battleaxe', 'hide'] } });
creature('redfang', { name: 'Redfang', hd: 4, hp: 29, ac: 4, mv: 9, thac0: 16, atk: ['1d8+3'], size: 'M', ml: 15, xp: 420, gold: '1d6', leader: true, tags: ['goblin', 'evil'], lore: 'A hobgoblin who took the Vaults with nine warriors and a rumor. He files the one tooth and dyes it.', fig: { shape: 'humanoid', like: 'hobgoblin', tall: 6.8, colors: { main: '#b1482a', second: '#5c1f20' }, gear: ['battleaxe', 'plate', 'cloak', 'horns'], marks: ['one red tusk', 'a scar across one eye'] } });
creature('skeleton', { name: 'Skeleton', hd: 1, ac: 7, mv: 12, atk: ['1d6'], size: 'M', ml: 20, xp: 65, tags: ['undead', 'evil'], traits: { undead: 1, half: 'blunt', immune: BONELESS }, lore: 'An edge slides between the ribs and finds nobody home. Bring something heavy.', fig: { shape: 'humanoid', like: 'skeleton', tall: 5.7, colors: { main: '#d6cdb2', second: '#4d4335' }, gear: ['shortsword', 'shield'] } });
creature('zombie', { name: 'Zombie', hd: 2, ac: 8, mv: 6, atk: ['1d8'], size: 'M', ml: 20, xp: 65, tags: ['undead', 'evil'], traits: { undead: 2, slow: true, immune: BONELESS }, lore: 'Always last to move. It has nowhere else to be.', fig: { shape: 'humanoid', like: 'zombie', tall: 5.8, colors: { main: '#8c9778', second: '#4b4437' }, gear: ['rags'] } });
creature('ghoul', { name: 'Ghoul', hd: 2, ac: 6, mv: 9, atk: ['1d3', '1d3', '1d6'], size: 'M', ml: 12, xp: 175, tags: ['undead', 'evil'], traits: { undead: 3, paralyze: '1d6+2', immune: ['sleep', 'charm'] }, lore: 'The nails are what stop you. Elves, for some reason, they do not stop.', fig: { shape: 'humanoid', like: 'ghoul', tall: 5.6, colors: { main: '#a7a78d', second: '#3d3a31' }, gear: ['claws', 'rags'] } });
creature('shadow', { name: 'Shadow', hd: 3.3, ac: 7, mv: 12, atk: ['1d4+1'], size: 'M', ml: 18, xp: 420, tags: ['undead', 'evil'], traits: { undead: 4, weaken: 1, need: 1, immune: ['sleep', 'charm', 'hold', 'cold', 'poison', 'death'] }, lore: 'Yours stays behind you. This one does not. Ordinary steel goes through it.', fig: { shape: 'humanoid', like: 'shadow', tall: 6, colors: { main: '#1a1b26', second: '#4a4f78' }, hover: .3 } });
creature('cultist', { name: 'Ashen Cultist', hd: 1, ac: 8, mv: 12, atk: ['1d6'], size: 'M', ml: 12, xp: 35, gold: '2d6', tags: ['human', 'evil'], lore: 'Grey robes, grey thumbprint on the brow, and very little doubt.', fig: { shape: 'humanoid', like: 'cultist', tall: 5.8, colors: { main: '#c9a486', second: '#5a5752' }, gear: ['dagger', 'robe', 'hood'] } });
creature('acolyte', { name: 'Ember Acolyte', hd: 3, ac: 6, mv: 12, atk: ['1d6+1'], size: 'M', ml: 13, xp: 175, gold: '4d6', tags: ['human', 'evil'], cast: { lvl: 3, type: 'C', list: { holdpersonc: 1, causelight: 2, curelight: 1 } }, lore: 'They keep the fire that Malvek feeds. Do not let one finish a sentence.', fig: { shape: 'humanoid', like: 'priest', tall: 5.9, colors: { main: '#c39a7a', second: '#7c2f22' }, gear: ['mace', 'robe', 'hood'] } });
creature('malvek', { name: 'Malvek the Ashen', hd: 6, hp: 33, ac: 4, mv: 12, thac0: 17, atk: ['1d6+1'], size: 'M', ml: 16, xp: 975, gold: '10d10', leader: true, tags: ['human', 'evil'], cast: { lvl: 5, type: 'M', list: { magicmissile: 2, mirror: 1, scare: 1, web: 1, lightning: 1 } }, traits: { immune: ['fear'], magicResist: 10 }, lore: 'He burned the abbey as a novice. He says it was cold. The burns never healed, and he has stopped asking them to.', fig: { shape: 'humanoid', like: 'mage', tall: 6.3, colors: { main: '#a59a90', second: '#6b221a' }, gear: ['staff', 'robe', 'hood', 'cloak'], marks: ['embers under the skin'] } });
creature('ogre', { name: 'Ogre', hd: 4.1, ac: 5, mv: 9, atk: ['1d10+2'], size: 'L', ml: 12, xp: 270, gold: '6d10', tags: ['giant', 'evil'], lore: 'Nine feet of appetite. It will not hurry, and it will not stop.', fig: { shape: 'humanoid', like: 'ogre', tall: 9.2, colors: { main: '#a07a52', second: '#5b4330' }, gear: ['club', 'furs'] } });
creature('bigspider', { name: 'Hollow Spider', hd: 2.2, ac: 6, mv: 9, atk: ['1d6'], size: 'M', ml: 8, xp: 175, tags: ['vermin', 'insect'], traits: { poison: { k: 'hurt', dmg: '2d6', mod: 2 }, web: true, ambush: 1 }, lore: 'It hangs quite still and thinks of nothing but the thread.', fig: { shape: 'spider', tall: 3.2, colors: { main: '#3b322c', second: '#9a8c6a' } } });
creature('brigand', { name: 'Brigand', hd: 1, ac: 7, mv: 12, atk: ['1d8'], size: 'M', ml: 11, xp: 35, gold: '3d6', tags: ['human', 'evil'], ranged: { name: 'light crossbow', dmg: '1d6+1', range: [6, 12, 18], rof: 1 }, lore: 'Soldiers once, some of them. The pay stopped and the habits did not.', fig: { shape: 'humanoid', like: 'bandit', tall: 5.9, colors: { main: '#c79a75', second: '#54452f' }, gear: ['longsword', 'leather', 'cap'] } });
creature('brigandcaptain', { name: 'Brigand Captain', hd: 3, ac: 4, mv: 12, thac0: 17, atk: ['1d8+2'], size: 'M', ml: 14, xp: 120, gold: '6d10', leader: true, tags: ['human', 'evil'], lore: 'Keeps a ledger, and is in it.', fig: { shape: 'humanoid', like: 'bandit', tall: 6.1, colors: { main: '#b98a68', second: '#6d2b2b' }, gear: ['broadsword', 'chain', 'cloak', 'hat'] } });
creature('gnoll', { name: 'Bloodmane Gnoll', hd: 2, ac: 5, mv: 9, atk: ['2d4'], size: 'L', ml: 11, xp: 65, gold: '2d10', tags: ['gnoll', 'evil'], lore: 'Seven feet of hyena with a halberd and a sense of humor.', fig: { shape: 'humanoid', like: 'gnoll', tall: 7.4, colors: { main: '#a5804c', second: '#59331f' }, gear: ['halberd', 'hide'] } });
creature('packlord', { name: 'Bloodmane Packlord', hd: 5, hp: 36, ac: 3, mv: 9, thac0: 15, atk: ['2d4+4'], size: 'L', ml: 15, xp: 650, gold: '1d100', leader: true, tags: ['gnoll', 'evil'], lore: 'The mane is his own. The red in it is not.', fig: { shape: 'humanoid', like: 'gnoll', tall: 8.1, colors: { main: '#8d5f35', second: '#7a1c1c' }, gear: ['halberd', 'chain', 'cloak'], marks: ['a mane stiff with red clay', 'a broken fang'] } });
creature('stirge', { name: 'Stirge', hd: 1.1, ac: 8, mv: 18, thac0: 17, atk: ['1d3'], size: 'S', ml: 8, xp: 175, tags: ['animal', 'vermin'], traits: { fly: true, grab: '1d4' }, lore: 'A hand’s breadth of wing and a long hollow beak. Once it is in, it stays in.', fig: { shape: 'bird', like: 'stirge', tall: 1.3, hover: 4.5, colors: { main: '#7c4a3a', second: '#c08a5a' } } });
creature('bugbear', { name: 'Bugbear', hd: 3.1, ac: 5, mv: 9, atk: ['2d4'], size: 'L', ml: 13, xp: 120, gold: '4d10', tags: ['goblin', 'evil'], traits: { ambush: 1 }, lore: 'Goblin-kind grown large and lazy, and quieter than anything that size should be.', fig: { shape: 'humanoid', like: 'bugbear', tall: 7.2, colors: { main: '#8a5a34', second: '#4a3a2c' }, gear: ['morningstar', 'hide'] } });
creature('skullsplitter', { name: 'Skullsplitter Orc', hd: 2, ac: 5, mv: 9, atk: ['1d8+1'], size: 'M', ml: 13, xp: 65, gold: '3d10', tags: ['orc', 'evil'], ranged: { name: 'throwing axe', dmg: '1d6', range: [1, 2, 3], rof: 1 }, lore: 'They took the Deepcut in one night and have been mining it badly ever since.', fig: { shape: 'humanoid', like: 'orc', tall: 6.2, colors: { main: '#5f7358', second: '#463b37' }, gear: ['battleaxe', 'scale', 'helm'] } });
creature('gorrak', { name: 'Gorrak Skullsplitter', hd: 6, hp: 46, ac: 2, mv: 9, thac0: 13, atk: ['1d10+4', '1d10+4'], size: 'M', ml: 16, xp: 975, gold: '2d100', leader: true, tags: ['orc', 'evil'], traits: { immune: ['fear'] }, lore: 'He carries a miner’s maul, and a list of the people who told him it was too heavy.', fig: { shape: 'humanoid', like: 'orc', tall: 6.9, colors: { main: '#50634b', second: '#3a3336' }, gear: ['maul', 'plate', 'horns'], marks: ['a split and rivet-mended skull-cap'] } });
creature('wight', { name: 'Barrow Wight', hd: 4.3, ac: 5, mv: 12, atk: ['1d4'], size: 'M', ml: 16, xp: 975, tags: ['undead', 'evil'], traits: { undead: 5, drain: 1, need: 'silver', immune: BONELESS }, lore: 'What it touches it takes, and what it takes is years. Silver hurts it, or an enchantment.', fig: { shape: 'humanoid', like: 'wight', tall: 6, colors: { main: '#8f9da3', second: '#2f3a44' }, gear: ['claws', 'rags', 'cap'] } });
creature('barrowguard', { name: 'Barrow Guard', hd: 3, ac: 4, mv: 9, atk: ['1d8+1'], size: 'M', ml: 20, xp: 175, tags: ['undead', 'evil'], traits: { undead: 3, half: 'blunt', immune: BONELESS }, lore: 'They were walled in standing. They are still at attention.', fig: { shape: 'humanoid', like: 'skeleton', tall: 6, colors: { main: '#b9bda9', second: '#5b6a5e' }, gear: ['spear', 'shield', 'bronze', 'helm'] } });
creature('ironking', { name: 'The Iron King', hd: 8, hp: 56, ac: 1, mv: 9, thac0: 12, atk: ['2d6+5'], size: 'M', ml: 20, xp: 2000, gold: '3d100', leader: true, tags: ['undead', 'evil'], traits: { undead: 8, drain: 1, need: 'silver', immune: BONELESS, fear: true }, lore: 'He asked to be buried with everything he owned, and his household heard him.', fig: { shape: 'humanoid', like: 'wight', tall: 7, colors: { main: '#7f8f9a', second: '#27303c' }, gear: ['longsword', 'plate', 'crown', 'cloak'], marks: ['a crown rusted to the bone', 'cold light where his eyes were'] } });
creature('troll', { name: 'Moor Troll', hd: 6.6, ac: 4, mv: 12, atk: ['1d4+4', '1d4+4', '2d6'], size: 'L', ml: 14, xp: 1400, gold: '5d10', tags: ['troll', 'giant', 'evil'], traits: { regen: 3, vulnerable: ['fire', 'acid'] }, lore: 'Cut it and it closes. Only fire and acid make an argument it remembers.', fig: { shape: 'humanoid', like: 'troll', tall: 9.4, colors: { main: '#5d7352', second: '#2f3a2c' }, gear: ['claws'] } });
creature('gnashrot', { name: 'Gnashrot', hd: 8, hp: 58, ac: 3, mv: 12, thac0: 12, atk: ['1d6+5', '1d6+5', '2d8'], size: 'L', ml: 16, xp: 2000, gold: '2d100', leader: true, tags: ['troll', 'giant', 'evil'], traits: { regen: 4, vulnerable: ['fire', 'acid'] }, lore: 'The toll on the causeway is an arm. He has grown several of his own.', fig: { shape: 'humanoid', like: 'troll', tall: 10.6, colors: { main: '#6b6f45', second: '#3a3323' }, gear: ['claws', 'chains'], marks: ['a mossy back', 'one arm longer than the other'] } });
creature('grull', { name: 'Grull', hd: 10, hp: 72, ac: 3, mv: 12, thac0: 11, atk: ['2d6+7'], size: 'H', ml: 15, xp: 2000, gold: '3d100', leader: true, tags: ['giant', 'evil'], ranged: { name: 'boulder', dmg: '2d8+2', range: [2, 5, 9], rof: 1 }, lore: 'He came for the winter and found that lords have tables. He keeps the millstone so people know what happened to the mill.', fig: { shape: 'humanoid', like: 'giant', tall: 13.5, colors: { main: '#a2663f', second: '#46302a' }, gear: ['club', 'furs', 'helm'], marks: ['a millstone on a chain'] } });
creature('hellhound', { name: 'Hell Hound', hd: 5, ac: 4, mv: 12, atk: ['1d10'], size: 'M', ml: 13, xp: 420, tags: ['fire', 'evil'], traits: { immune: ['fire'], breath: { type: 'fire', dmg: '2d6', shape: 'cone', len: 1.5, save: 3, uses: 2, name: 'gout of flame' } }, lore: 'Rust-red, coal-eyed, and it smells like a struck match.', fig: { shape: 'quadruped', like: 'hound', tall: 3.8, colors: { main: '#5b2018', second: '#ff7a2a' }, marks: ['embers between the teeth'] } });
creature('gargoyle', { name: 'Gargoyle', hd: 4.4, ac: 5, mv: 9, atk: ['1d3', '1d3', '1d6', '1d4'], size: 'M', ml: 12, xp: 650, tags: ['evil'], traits: { need: 1, fly: true }, lore: 'Do not count the statues on the way in. Count them on the way out. Plain steel only chips it.', fig: { shape: 'humanoid', like: 'gargoyle', tall: 6, colors: { main: '#6f7478', second: '#4a4e55' }, gear: ['claws', 'wings', 'horns'] } });
creature('ravenwitch', { name: 'Raven Witch', hd: 4, ac: 6, mv: 12, atk: ['1d4+1'], size: 'M', ml: 13, xp: 420, gold: '5d10', tags: ['human', 'evil', 'witch'], cast: { lvl: 5, type: 'M', list: { magicmissile: 2, blindness: 1, stinking: 1, sleep: 1 } }, lore: 'She was twelve when the Queen taught her the first word. She has not needed many others.', fig: { shape: 'humanoid', like: 'witch', tall: 5.6, colors: { main: '#c4ab98', second: '#23252f' }, gear: ['staff', 'robe', 'feathers'] } });
creature('vharra', { name: 'Vharra, the Witch-Queen', hd: 10, hp: 64, ac: 1, mv: 12, thac0: 13, atk: ['1d6+3', '1d6+3'], size: 'M', ml: 18, xp: 4000, gold: '5d100', leader: true, tags: ['human', 'evil', 'witch'], cast: { lvl: 10, type: 'M', list: { magicmissile: 2, mirror: 1, holdperson: 1, lightning: 1, fear: 1, icestorm: 1, conecold: 1 } }, traits: { magicResist: 20, immune: ['fear', 'charm'] }, lore: 'She does not rule the moor. She has an arrangement with it.', fig: { shape: 'humanoid', like: 'witch', tall: 6.4, colors: { main: '#cdb8a8', second: '#1a1b28' }, gear: ['staff', 'robe', 'feathers', 'crown', 'cloak'], marks: ['a crown of black antler', 'one white eye'] } });
creature('worg', { name: 'Worg', hd: 3.3, ac: 6, mv: 18, atk: ['2d4'], size: 'M', ml: 12, xp: 120, tags: ['animal', 'evil'], lore: 'A wolf that has learned to hold a grudge.', fig: { shape: 'quadruped', like: 'wolf', tall: 4.2, colors: { main: '#3a3836', second: '#7c756c' }, marks: ['a notched ear'] } });
creature('ravenguard', { name: 'Raven Guard', hd: 3, ac: 4, mv: 9, thac0: 17, atk: ['1d8+1'], size: 'M', ml: 14, xp: 65, gold: '4d10', tags: ['human', 'evil'], ranged: { name: 'long bow', dmg: '1d8', range: [7, 14, 21], rof: 1 }, lore: 'The lord’s men, once. They changed the badge and kept the keep.', fig: { shape: 'humanoid', like: 'soldier', tall: 6, colors: { main: '#c4977a', second: '#2b2c36' }, gear: ['longsword', 'shield', 'chain', 'helm', 'cloak'] } });

/* ---------- shop lists ---------- */
const SHOPS = {
  /* the village store: a bit of everything, nothing grand */
  village: ['dagger', 'club', 'staff', 'handaxe', 'shortsword', 'mace', 'warhammer', 'spear', 'battleaxe', 'longsword', 'sling', 'dart', 'shortbow', 'javelin', 'throwdagger', 'silver_dagger', 'padded', 'leather', 'studded', 'hide', 'chain', 'shield', 'p_heal', 'p_antivenom'],
  armory: ['dagger', 'shortsword', 'longsword', 'broadsword', 'scimitar', 'bastardsword', 'twohander', 'handaxe', 'battleaxe', 'mace', 'morningstar', 'warhammer', 'flail', 'spear', 'halberd', 'club', 'staff', 'sling', 'dart', 'shortbow', 'longbow', 'lightxbow', 'heavyxbow', 'javelin', 'throwaxe', 'throwdagger', 'silver_dagger', 'silver_dart', 'silver_spear', 'silver_warhammer', 'leather', 'studded', 'ring', 'scale', 'brigandine', 'chain', 'splint', 'banded', 'shield'],
  apothecary: ['p_heal', 'p_antivenom', 'p_extraheal', 'scroll:curelight', 'scroll:bless', 'scroll:magicmissile', 'scroll:colorspray', 'scroll:shield', 'scroll:sleep'],
};

/* ---------- six heroes who are already at the inn ---------- */
/* kit: what each has gained by the time a company starts at level 3, 5, 9, 13 or 17 (see Campaign) */
const PREGENS = [
  { id: 'aldric', name: 'Aldric Thorne', race: 'human', cls: 'F', align: 'NG', color: '#3f6fb5', str: 17, strx: 0, dex: 13, con: 16, int: 10, wis: 11, cha: 13, spec: 'longsword', maxhp: 12, eq: { melee: 'longsword', armor: 'chain', shield: 'shield' }, inv: ['dagger'], note: 'A captain’s son who gave the commission back.' },
  { id: 'seraphine', name: 'Seraphine Vale', race: 'human', cls: 'P', align: 'LG', color: '#d9b44a', str: 16, strx: 0, dex: 10, con: 13, int: 10, wis: 14, cha: 17, maxhp: 10, eq: { melee: 'broadsword', armor: 'chain', shield: 'shield' }, inv: [], note: 'Sworn at nineteen. Has regretted several things since, but not that.' },
  { id: 'borin', name: 'Borin Stonehand', race: 'dwarf', cls: 'C', align: 'LG', color: '#a5482f', str: 15, strx: 0, dex: 9, con: 16, int: 11, wis: 16, cha: 10, maxhp: 10, eq: { melee: 'mace', missile: 'sling', armor: 'chain', shield: 'shield' }, inv: [], prep: { curelight: 2, bless: 1 }, note: 'Prays the way other dwarves swear.' },
  { id: 'lyra', name: 'Lyra Windwhisper', race: 'halfelf', cls: 'R', align: 'CG', color: '#3f8a4e', str: 15, strx: 0, dex: 16, con: 14, int: 12, wis: 14, cha: 12, foe: 'goblin', maxhp: 10, eq: { melee: 'longsword', missile: 'longbow', armor: 'studded' }, inv: ['dagger'], note: 'Goblins took the farm. She has been taking it back since.' },
  { id: 'pip', name: 'Pip Quickfinger', race: 'halfling', cls: 'T', align: 'NG', color: '#8a5cc2', str: 11, strx: 0, dex: 18, con: 14, int: 13, wis: 10, cha: 14, maxhp: 6, eq: { melee: 'shortsword', missile: 'sling', armor: 'leather' }, inv: ['dagger'], note: 'Has never stolen anything that was being properly looked after.' },
  { id: 'elowen', name: 'Elowen Starfall', race: 'elf', cls: 'M', align: 'CG', color: '#2f8f94', str: 9, strx: 0, dex: 17, con: 12, int: 17, wis: 12, cha: 13, maxhp: 4, eq: { melee: 'staff', missile: 'dart' }, inv: ['dagger'], book: ['magicmissile', 'sleep', 'armor', 'burninghands', 'shield'], prep: { magicmissile: 1 }, note: 'Left the college before the college could decide.' },
];

/* ---------- E1: The Hollow Vaults ---------- */
const E1 = {
  module: {
    code: 'E1', name: 'The Hollow Vaults', lvl: 1, levels: [1, 3], diff: 2, size: 'Large', length: 'Several hours', hub: 'town', maps: ['town', 'crypt1', 'crypt2', 'wild', 'tower'], gold: 60, next: 'coldharrow',
    quests: ['redfang', 'reliquary', 'malvek'], side: ['gnolls'], final: 'malvek',
    names: { place: 'Emberfall', giver: 'Reeve Halda', trainer: 'Old Sergeant Voss', inn: 'The Drowsy Lantern', armory: 'Ironhand Outfitters', tavern: 'The Gilded Tankard', apothecary: 'The Gilded Mortar', temple: 'Chapel of the Dawn', hall: 'Emberfall Town Hall', training: 'The Drill Hall' },
    rumors: [
      'The chieftain in the Vaults has nine hobgoblins and one tooth he is proud of.',
      'An ogre moved into the old brewhouse under the abbey. It picks its teeth with a key as long as your hand.',
      'There is a draft in the undercroft barracks, on the east wall, where there is no door. My cousin felt it.',
      'Bones do not mind a sword. Take a mace down there. Take two.',
      'Ghouls freeze a man where he stands. Elves they cannot, and nobody has asked them why.',
      'The Bloodmanes have the old watchtower, north and east past Hask’s farm. They have been seen carrying someone.',
      'If you are poor, talk to the hermit. If you are hurt, talk to him first.',
      'They pray at the Dawnstones at sunrise. Something there answers, if you have come on foot.',
      'I would not walk behind the chandler’s after dark. Come to that, I would not walk behind it now.',
    ],
    blurb: 'The abbey over Emberfall burned forty years ago. This spring the bells underneath it started ringing.',
    intro: 'Emberfall sits in the crook of a dead abbey, and lately the dead have been restless about it. Cattle gone, a caravan gone, lights in the undercroft. Reeve Halda has put the last of the harvest money in a box and set the box on her desk where people can see it.',
    hint: 'The Town Hall is on the north side of the square, the door to the right of the street. The abbey stair is straight up the road, past the fountain.',
    victory: 'The fire under the abbey goes out like any other fire: smoke, then a smell, then nothing. In the morning the sun comes through the broken window and lies on the floor of the sanctum, and for the first time in forty years there is somebody there to see it. Halda opens the box. She has counted it twice, and she has added something.',
    lose: 'The bells rang all night. In the morning Emberfall began to load its carts.',
  },
  quests: {
    redfang: { name: 'The Red Tooth', goal: 'Kill Redfang, the hobgoblin chieftain, in the Abbey Undercroft.', lead: 'The abbey stair is at the north end of the street. His hall is in the southwest corner of the first level.', offer: 'He has taken two farms and a grain cart, and he sends the horses back so that we will know. His name is Redfang. I want to stop knowing his name.', done: 'Then that is a door I can take the chairs away from. Here. And the farms will send something, if you let them.', gold: 250, xp: 750 },
    reliquary: { name: 'The Dawn Reliquary', goal: 'Bring the Dawn Reliquary up from the second level of the Vaults.', lead: 'The brothers kept it in the shrine on the west side of the lower level. An ogre has the key to the stair. Some of what walks down there does not mind plain steel. See to the watchtower first, if you are still new to this.', offer: 'When the abbey burned the brothers carried one thing down instead of up. It is about so big, and it is gold, and I do not care about the gold. People here were named under it. Bring it home.', done: 'Oh. Oh, it is warm. I had forgotten that. I thought I had made that up.', needItem: 'reliquary', gold: 400, xp: 4800 },
    malvek: { name: 'The Ashen Man', goal: 'End Malvek the Ashen and his circle in the sanctum under the abbey.', lead: 'South of the ghoul shrine, past a door that is warmer than it should be.', offer: 'There was a novice called Malvek who did not come up the stairs that night. We put his name on the stone with the rest. I think now we should not have. Go down and finish it, and I will have the mason in.', done: 'I will tell the mason to leave the name. He was one of ours, before. But I will have him add a date.', gold: 700, xp: 8000 },
    gnolls: { name: 'Tamsin Hask', side: true, goal: 'Rescue Tamsin Hask: kill the Bloodmane Packlord in the watchtower on the Emberwild.', lead: 'The watchtower stands northeast of Emberfall, beyond the Hask farm.', offer: 'And there is the Hask girl. Fourteen. The Bloodmanes took her with the sheep, and her father has stopped coming into town because he cannot stand the way we look at him. The watchtower, he thinks.', done: 'She walked into the square on her own feet, you know. Told the baker he had got old. Here, this is from her father. He would not say how much it was, so I counted it.', reveal: ['wild', 'B'], gold: 200, xp: 2400 },
  },
  maps: {
    town: {
      name: 'Emberfall', outdoor: true, safe: true, wall: 'townwall', floor: 'cobble', arena: 'street', start: { x: 12, y: 19, dir: 0 },
      grid: [
        '#########################',
        '#,T,,,,,BBBB>BBBB,,,,,T,#',
        '#,,,,T,,BBBB.BBBB,,T,,,,#',
        '#,,,,,,,,,,...,,,,,,,,,,#',
        '#.......................#',
        '#.HHHH.BBBB...HHHH.BBBB.#',
        '#.HHHH.BBBB...HHHH.BBBB.#',
        '#.H1HH.B2BB...HH3H.BB4B.#',
        '#.......................#',
        '#.,,,,,,,,.....,,,,,,,,.#',
        '#.,,T,,,,...F...,,,,T,,.#',
        '#.,,,,,,,,.....,,,,,,,,.#',
        '#.......................#',
        '#.BBBB.HHHH...BBBBHHHHH.#',
        '#.BBBB.HHHH...BBBBbHHHH.#',
        '#.B5BB.H6HH...B7BBaHHHH.#',
        '#.......................#',
        '#,,,,,,,,,,...,,,,,,,,,,#',
        '#,T,,,,,,,,...,,,,,,,,T,#',
        '#,,,,,,,,,,...,,,,,,,,,,#',
        '############G############',
      ],
      locs: { 1: 'inn', 2: 'armory', 3: 'hall', 4: 'temple', 5: 'apothecary', 6: 'tavern', 7: 'training' },
      stairs: { '>': ['crypt1', 12, 3, 2] }, exit: ['wild', 22, 16],
      rooms: [{ x: 8, y: 1, w: 9, h: 2, name: 'Ruined Abbey of the Dawn', ceil: 30, dress: 'abbey' }],
      ev: {
        a: { t: 'enc', hidden: true, mons: [['brigand', '1d2+2']], gold: 15, arena: 'street', text: 'The alley goes nowhere. The men who step into it behind you knew that already.' },
        b: { t: 'chest', guard: 'a', gold: 20, items: ['p_heal', 'gem_agate'], prop: 'crate', text: 'A packing crate behind the chandler’s, with other people’s purses in it.' },
      },
    },
    crypt1: {
      name: 'Abbey Undercroft', wall: 'crypt', floor: 'flag', arena: 'crypt', lvl: 1,
      grid: [
        '#########################',
        '#.....#.........#.......#',
        '#.....#....<....#.......#',
        '#..a..D.........D...h...#',
        '#.....#.........#.......#',
        '###D########D########D###',
        '#.....######.######.....#',
        '#.....#.........###..b..#',
        '#..c..D.........###.....#',
        '#.....#....d....###..m..#',
        '#..i..#.........S..######',
        '#######.........#.l######',
        '##########.##############',
        '#.......#...#...........#',
        '#.......D...D...........#',
        '#...e...#...#.....f.....#',
        '#.......#.n.#...........#',
        '#..j....##L##.......k...#',
        '##########.##############',
        '#########.>.#############',
        '#########################',
      ],
      stairs: { '<': ['town', 12, 2, 2], '>': ['crypt2', 10, 3, 2] },
      keyItem: 'ironKey', lockText: 'An iron grille over a stair going down. The lock is older than the grille.',
      traps: { '12,6': 'spear', '21,6': 'dart', '10,12': 'stones' },
      wander: { p: .012, table: [{ w: 4, mons: [['goblin', '1d3+1']] }, { w: 3, mons: [['giantrat', '2d4']] }, { w: 2, mons: [['skeleton', '1d3']] }, { w: 1, mons: [['stirge', '1d2']] }] },
      rooms: [
        { x: 7, y: 1, w: 9, h: 4, name: 'The Porter’s Stair', ceil: 14, dress: 'crypt', text: 'Niches line the walls at shoulder height. Most of them are still occupied.' },
        { x: 7, y: 7, w: 9, h: 5, name: 'The Long Refectory', ceil: 20, dress: 'barracks', text: 'Paired ribs carry the roof. Bedrolls where the tables were.' },
        { x: 1, y: 13, w: 7, h: 5, name: 'Redfang’s Hall', ceil: 18, dress: 'hall', text: 'A chapter room, once. Somebody has hung antlers over the saint.' },
        { x: 19, y: 6, w: 5, h: 4, name: 'The Brewhouse', ceil: 14, dress: 'den' },
        { x: 13, y: 13, w: 11, h: 5, name: 'The Ossuary', ceil: 16, dress: 'bones' },
      ],
      ev: {
        a: { t: 'enc', mons: [['goblin', '1d4+3']], gold: 18, text: 'A guard post: a barrel for a table, a fire in a font, and a card game that everybody seems to be losing.' },
        b: { t: 'enc', mons: [['ogre', 1], ['goblin', '1d3']], gold: 60, items: ['ironKey'], text: 'It is sitting among the old brewing coppers with a goblin on either side to fetch things. It is sucking, thoughtfully, on a long iron key.' },
        c: { t: 'enc', mons: [['skeleton', '1d4+2']], text: 'Stone beds, head to the wall, and the brothers getting up out of them.' },
        d: { t: 'enc', mons: [['hobgoblin', '1d3+3']], gold: 40, text: 'Bedrolls in two straight lines, shields hung on the pillars, and the boots set out underneath by size.' },
        e: { t: 'enc', mons: [['redfang', 1], ['hobgoblin', '1d2+2'], ['goblin', '1d3+1']], gold: 120, items: ['redfang_axe', 'p_heal'], quest: 'redfang', text: 'The abbot’s chair has antlers wired to it. The thing in the chair has one long tooth, and the tooth is red.' },
        f: { t: 'enc', hidden: true, mons: [['stirge', '1d3+3']], text: 'The bones on the high shelves rustle, and then the shelves are full of wings.' },
        h: { t: 'chest', gold: 45, items: ['gem_blood', 'scroll:sleep'], trap: 'dart', prop: 'coffer', text: 'The abbey’s poor box, bolted to the floor. Someone has been at the lock and not enjoyed it.' },
        i: { t: 'chest', gold: 25, items: ['silver_mace'], guard: 'c', prop: 'tomb', text: 'The sixth bed has a lid. Under it, wrapped in altar cloth, something the brothers did not want buried with anyone in particular.' },
        j: { t: 'chest', gold: 110, items: ['p_extraheal', 'gem_amber', 'jew_comb'], guard: 'e', trap: 'blade', prop: 'chest', text: 'Redfang’s strongbox. Two farms and a grain cart come to less than you would think.' },
        k: { t: 'chest', gold: 30, items: ['p_antivenom', 'scroll:bless'], prop: 'sacks', text: 'A sexton’s bag under a heap of finger bones.' },
        l: { t: 'chest', gold: 60, items: ['shield1', 'p_heal', 'p_heal'], prop: 'chest', text: 'A closet behind the wall, dry as paper. The abbey guard kept one good shield back.' },
        m: { t: 'chest', gold: 40, items: ['gem_blood', 'handaxe'], guard: 'b', prop: 'sacks', text: 'The ogre’s sack: boots, mostly. A few of them are empty.' },
        n: { t: 'text', text: 'The passage ends at a grille. Warm air comes up through it, and with the air, very faintly, singing.' },
      },
    },
    crypt2: {
      name: 'The Hollow Vaults', wall: 'stone', floor: 'slab', arena: 'sanctum', lvl: 3,
      grid: [
        '#########################',
        '#.......#...#...........#',
        '#.......#.<.#...........#',
        '#...a...D...D.....c.....#',
        '#.......#...#...........#',
        '#.......##.##........i..#',
        '##########.##############',
        '#.......#...#...........#',
        '#.......D...D...........#',
        '#...b...#...#.....d.....#',
        '#.......#...#...........#',
        '#..g....#.f.#......j....#',
        '####S####...#############',
        '#.....####D##############',
        '#..k..#.................#',
        '#.....#.................#',
        '#######.................#',
        '#######........e........#',
        '#######.................#',
        '#######........l........#',
        '#########################',
      ],
      stairs: { '<': ['crypt1', 10, 18, 0] },
      traps: { '10,6': 'gas', '6,8': 'pit', '14,8': 'rune' },
      wander: { p: .012, table: [{ w: 4, mons: [['zombie', '1d3+1']] }, { w: 3, mons: [['skeleton', '2d3']] }, { w: 2, mons: [['cultist', '1d3+1']] }, { w: 1, mons: [['ghoul', '1d2']] }] },
      rooms: [
        { x: 1, y: 1, w: 7, h: 5, name: 'The Laundry', ceil: 13, dress: 'stores' },
        { x: 13, y: 1, w: 11, h: 5, name: 'The Scriptorium', ceil: 18, dress: 'library', text: 'Desks in rows. The pages have been burned and the desks have not.' },
        { x: 1, y: 7, w: 7, h: 5, name: 'The Dawn Shrine', ceil: 20, dress: 'shrine', text: 'A gold sun on the west wall, scratched all over at the height of a crouching man.' },
        { x: 13, y: 7, w: 11, h: 5, name: 'The Novices’ Hall', ceil: 16, dress: 'cult' },
        { x: 7, y: 14, w: 17, h: 6, name: 'The Sanctum', ceil: 30, dress: 'sanctum', text: 'The floor stops. Embers come up out of the gap, past the broken sun window, and go on up out of sight.' },
      ],
      ev: {
        a: { t: 'enc', mons: [['zombie', '1d4+3']], text: 'They were folding linen when the smoke came down. They are still folding it.' },
        b: { t: 'enc', mons: [['ghoul', '1d2+2']], gold: 35, text: 'They are crouched under the gold sun, close together, with their backs to the door. All of them are chewing.' },
        c: { t: 'enc', mons: [['shadow', '1d2+1']], text: 'Your light goes into this room and does not come back. Then part of the dark stands up from a desk.' },
        d: { t: 'enc', mons: [['cultist', '1d4+4'], ['acolyte', 1]], gold: 60, text: 'Grey robes in rows, on their knees. The one in front turns round. He looks pleased.' },
        e: { t: 'enc', mons: [['malvek', 1], ['acolyte', 1], ['cultist', '1d3+2']], gold: 250, items: ['ashen_ring', 'scroll:lightning'], quest: 'malvek', text: 'He stands at the lip with the light coming up under his face. “You have come down,” says Malvek. “Nobody comes down.” Behind him the embers begin to rise faster.' },
        f: { t: 'enc', hidden: true, mons: [['skeleton', '2d3+2']], text: 'The niches on either side empty themselves into the passage.' },
        g: { t: 'chest', gold: 30, items: ['reliquary', 'p_heal'], guard: 'b', quest: 'reliquary', prop: 'altar', text: 'In the hollow behind the sun, wrapped in a novice’s spare shirt.' },
        i: { t: 'chest', gold: 70, items: ['scroll:web', 'scroll:holdpersonc', 'gem_garnet'], trap: 'rune', prop: 'coffer', text: 'The librarian’s own coffer. A mark is drawn across the lid in something that was not ink.' },
        j: { t: 'chest', gold: 55, items: ['p_extraheal', 'cloak_prot1'], guard: 'd', prop: 'chest', text: 'The vestment press. One of the cloaks is older than the cult, and better made.' },
        k: { t: 'chest', gold: 90, items: ['mace1', 'gem_amber', 'p_heal'], prop: 'tomb', text: 'The abbot’s tomb. He has been keeping his mace very carefully.' },
        l: { t: 'chest', gold: 220, items: ['jew_chalice', 'p_extraheal', 'scroll:fireball'], guard: 'e', trap: 'rune', prop: 'chest', text: 'Everything that burned slowest: the plate, the jewels, and one book he could not bring himself to feed to it.' },
      },
    },
    tower: {
      name: 'Bloodmane Watchtower', wall: 'keep', floor: 'flag', arena: 'keep', lvl: 2,
      grid: [
        '###################',
        '#.....#.....#.....#',
        '#..e..D..c..D..f..#',
        '#.....#.....#.....#',
        '#########D#########',
        '#.................#',
        '#........b........#',
        '#.................#',
        '#########D#########',
        '#.................#',
        '#........a........#',
        '#.................#',
        '#..g..............#',
        '#.................#',
        '#########G#########',
      ],
      exit: ['wild', 34, 8],
      traps: { '9,7': 'stones' },
      rooms: [
        { x: 1, y: 9, w: 17, h: 5, name: 'The Bailey', ceil: 24, dress: 'camp' },
        { x: 1, y: 5, w: 17, h: 3, name: 'The Guard Hall', ceil: 16, dress: 'barracks' },
        { x: 7, y: 1, w: 5, h: 3, name: 'The Beacon Room', ceil: 18, dress: 'den', text: 'The beacon is cold. There are sheepskins on it, and on the sheepskins a girl with a chain on her ankle, who holds up one finger: wait.' },
      ],
      ev: {
        a: { t: 'enc', mons: [['gnoll', '1d2+2']], gold: 30, text: 'Gnolls, around a fire, around a sheep. When one of them laughs, they all have to.' },
        b: { t: 'enc', mons: [['gnoll', '1d2+1'], ['wolf', '1d2+1']], gold: 25, text: 'Chains run from the pillars to the collars, and the collars are being unbuckled.' },
        c: { t: 'enc', mons: [['packlord', 1], ['gnoll', 2]], gold: 140, items: ['p_extraheal', 'spear1'], quest: 'gnolls', text: 'He gets up from beside the cold beacon and shakes out a mane stiff with red clay. Behind him a girl wraps the slack of her chain around her fist.' },
        e: { t: 'chest', gold: 50, items: ['p_heal', 'gem_blood'], prop: 'sacks', text: 'Wool sacks. The coins are in the third one.' },
        f: { t: 'chest', gold: 80, items: ['boots_elven', 'scroll:strength'], guard: 'c', trap: 'dart', prop: 'chest', text: 'The old signal-master’s sea chest. He had small feet and good boots.' },
        g: { t: 'chest', gold: 15, items: ['longbow', 'p_antivenom'], prop: 'crate', text: 'A watch locker. The bow has been oiled by someone who did not expect to be gone long.' },
      },
    },
    wild: {
      name: 'The Emberwild', overland: true, colors: 'heath', encRate: 1,
      grid: [
        '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
        '^nnnnnnnn^^^^^^^^nnnnn^^^^^^nnnnn^^n^^nnnn^^^^^^',
        '^n..TTn.TTnnnnnnnn....nnnTTn...nnnnnnnnn..nnnn^^',
        '^^nTTTTTTTT..nnnnn......TTTT..nnnnnnnn.......n^^',
        '^^n.TTTTTTTTnnnnnn....TTTTTTTTnnnnnnnn........^^',
        '^^nTTTTTTTTTnnnnnn...TTTTTTTTTnnnnnnnnTTTTT..n^^',
        '^nnTTTTSTTTTT.nnnn...TTTTTTTT....nnnTTTTTTT..n^^',
        '^nnT.TTTTTTT...........TTTTT........TTTTTTTTnnn^',
        '^^nTTTTTTTTT............TTT.......B.TTTTTTTnn^^^',
        '~~~~.TTTTTT..........................TTTTT.nn^^^',
        '^^n~~~~TT.T.D.............................nnnn^~',
        '^^n...~.......T...........................~~~~~~',
        '^^n...~~....TTTT...........F..........~~~~~nnnn^',
        '^^n....~~...TTTTT.........==.........~~T..nnnnn^',
        '^n......~~...TTTT......====.........~~TTTTnnnn^^',
        '^nnn.....~~...........==...........~~TTTTTnnnn^^',
        '^^n.......~~..........E.........~~~~TTTTTTTTTT^^',
        '^n.........~~~........==.......~~.TTCTTTTTTTTTn^',
        '^^nn.........~~........=......~~...TTTTTTTTTTT^^',
        '^^n...........~~~~.....==....~~.....TTTTTTTTTT^^',
        '^^n..............~~.....=..~~~...K..TTTTTTTT.nn^',
        '^n..%%%.%%%%......~~~~~~+~~~........T....TT.nnn^',
        '^nn%%%%%%%%%............=.....................^^',
        '^%%%%%%%%%%.............==............nnnn....^^',
        '^%%%%%%%%%%......M...======...nnn....nnnnnnnnn^^',
        '^^%%%A%%%%%%.....=====....==.nnnnn.nnnnnnnnnnn^^',
        '^%%%%%%%%%%%...............==nnnnnnnnnnnnnnnnn^^',
        '^%%%%%%%%%%....TTTTTTT......==nnnnnnnnnnnnnnnnn^',
        '^n.%%%%%%%%n...TTTTTTT..nn...===nnnnnnnnnnn...^^',
        '^nnnnn%%%n..nn.TTTTTT.nnn...nnn=nnn.nnn^n.nnn.^^',
        '^n^^^^^n^^nnn^nn^^T^^n^^nnn^^^nPnn^n^^^^^n^^^n^^',
        '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
      ],
      sites: {
        E: { name: 'Emberfall', icon: 'town', home: true, text: 'Slate roofs in the crook of a burned abbey.' },
        M: { name: 'Millbrook', icon: 'hamlet', hamlet: true, bed: 1, shop: ['dagger', 'staff', 'sling', 'handaxe', 'leather', 'shield', 'p_heal', 'p_antivenom'], text: 'A mill, nine houses and a pond with opinions about dogs.' },
        B: { name: 'Bloodmane Watchtower', icon: 'tower', enter: ['tower', 9, 13, 0], text: 'The old signal tower. Something has been hung from the beacon arm, and the crows are arguing over it.', after: 'The beacon arm is bare. Somebody has already started taking the good stone.' },
        C: { name: 'Brigand Camp', icon: 'camp', fight: { mons: [['brigandcaptain', 1], ['brigand', '1d4+3']], arena: 'forest', gold: 85, items: ['p_heal', 'chain1'], text: 'Tents pitched in a hollow where the road cannot see them. The road is what they are for.', scout: 'Six or so and a captain in good mail. The crossbows are stacked, not strung.' }, cache: { gold: 40, items: ['gem_agate'], text: 'Under the captain’s cot, his ledger and what he had not yet written in it.' }, after: 'Tent pegs and a cold fire.' },
        A: { name: 'Hermit’s Cottage', icon: 'cottage', heal: true, text: 'A reed roof on stilts. The hermit looks at your boots, then your bandages, then sighs and puts a pot on.' },
        D: { name: 'The Dawnstones', icon: 'menhir', holy: true, xp: 50, text: 'Nine grey stones in a ring, and a tenth lying down. Where the sun gets between them the grass is a different green.' },
        S: { name: 'Spider Hollow', icon: 'cave', fight: { mons: [['bigspider', '1d3+2']], arena: 'forest', gold: 30, items: ['p_antivenom', 'cloak_elven'], text: 'The trees here are wrapped to the crown. Some of the bundles hanging in them have boots.', scout: 'Four or five, high up. The big one is over the path.' }, after: 'Grey rags of web, and birds beginning to come back.' },
        F: { name: 'Hask Farmstead', icon: 'farm', reveal: ['wild', 'B'], text: 'A man is mending a wall that does not need it. “East and north,” says Hask. “The tower. I got as far as the ditch.” He goes back to the wall.', after: 'There is washing on the line, and a girl’s voice telling a sheep what she thinks of it.', done: 'gnolls' },
        K: { name: 'The Drowned Chapel', icon: 'ruin', fight: { mons: [['zombie', '1d3+2'], ['ghoul', 1]], arena: 'swamp', gold: 45, items: ['scroll:prayer', 'jew_comb'], text: 'The river moved. The chapel did not. Something inside is still ringing the bell, slowly, under the water.', scout: 'Three or four slow ones. One that is not slow.' }, after: 'The bell has stopped. Reeds have started on the nave.' },
        P: { name: 'Greywater Pass', icon: 'pass', road: true, text: 'The road goes up between two shoulders of rock toward the hill country and Coldharrow. It will still be there when Emberfall is finished with you.' },
      },
      enc: {
        '.': [{ w: 4, mons: [['wolf', '1d3+1']] }, { w: 3, mons: [['goblin', '1d4+3']] }, { w: 2, mons: [['brigand', '1d3+2']], toll: true }, { w: 2, mons: [['merchant', 1], ['caravanguard', 2]], day: true }, { w: 2, mons: [['skeleton', '1d4+2']], night: true }],
        T: [{ w: 3, mons: [['bigspider', '1d2']] }, { w: 3, mons: [['wolf', '1d4+1']] }, { w: 3, mons: [['goblin', '1d6+3']] }, { w: 1, mons: [['ogre', 1]] }],
        n: [{ w: 3, mons: [['gnoll', '1d2+1']] }, { w: 3, mons: [['orc', '1d4+2']], pass: true }, { w: 1, mons: [['ogre', 1]] }, { w: 2, mons: [['stirge', '1d3+1']], night: true }],
        '%': [{ w: 3, mons: [['zombie', '1d4']] }, { w: 3, mons: [['stirge', '1d4']] }, { w: 2, mons: [['centipede', '1d4+1']] }, { w: 1, mons: [['ghoul', '1d2']], night: true }],
        '=': [{ w: 3, mons: [['brigand', '1d4+1']], toll: true }, { w: 3, mons: [['merchant', 1], ['caravanguard', 2]], day: true }, { w: 2, mons: [['pilgrim', '1d3+1']], day: true }, { w: 2, mons: [['wolf', '1d3+1']], night: true }],
      },
    },
  },
};
