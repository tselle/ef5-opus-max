'use strict';
/* Emberfall — enchanted goods, what they do when worn, and what lies in chests.
   Treasure.roll(rng, characterLevel, kind) gives the same {gold, items} for the same seed.
   Rarity lives in Treasure.meta, apart from the item records, which hold only what the exchange format knows. */
const Treasure = (() => {
  const meta = dict();          // id -> {tier, w (weight), cat}
  const family = dict();        // core weapon -> its enchanted versions, weakest first
  const put = (id, tier, w, cat, rec) => { ITEMS[id] = rec; meta[id] = { tier, w, cat }; };
  const SWORDS = ['longsword', 'broadsword', 'shortsword', 'bastardsword', 'twohander', 'scimitar'];

  /* ---------- weapons ---------- */
  const PLUS_PRICE = [0, 800, 2600, 6500, 13000, 24000];
  function weapon(id, base, bonus, tier, w, name, desc, more) {
    const { name: _n, price: _p, desc: _d, ...b } = ITEMS[base];
    const it = { name, t: b.t, price: 0, ...b, bonus, ...more, desc };
    if (!it.price) it.price = PLUS_PRICE[bonus] + ITEMS[base].price;
    put(id, tier, w, SWORDS.includes(base) ? 'sword' : 'weapon', it);
    (family[base] || (family[base] = [])).push(id);
  }
  const plain = (n, tier, w, rows) => { for (const [base, flavor] of rows) weapon(base + n, base, n, tier, w, ITEMS[base].name + ' +' + n, flavor + ' +' + n + ' to hit and damage.'); };
  plain(1, 1, 10, [
    ['longsword', 'A plain blade with a line of tiny script along the fuller. It says “Mind the edge.”'],
    ['broadsword', 'The basket hilt fits whatever hand is put in it.'],
    ['shortsword', 'It comes out of the scabbard a little before you pull.'],
    ['bastardsword', 'Balanced so well that people keep trying to use it with one hand.'],
    ['twohander', 'Six feet long and somehow never in the way on stairs.'],
    ['scimitar', 'The curve has been watered with silver thread.'],
    ['dagger', 'Never needs sharpening. Never quite lies flat on a table, either.'],
    ['handaxe', 'The head has not come loose in any owner’s lifetime, and there have been several.'],
    ['battleaxe', 'Two ravens are cut into the cheeks. They are never facing the same way twice.'],
    ['mace', 'The flanges ring when you walk past a graveyard.'],
    ['morningstar', 'Someone filed one spike short, so that it would be honest.'],
    ['warhammer', 'A smith made it as a joke for a soldier. The soldier did not laugh, and kept it.'],
    ['flail', 'The chain never tangles, whatever you do with it.'],
    ['spear', 'The ash was cut on a good day and remembers it.'],
    ['halberd', 'From the guard of a city that is not there now.'],
    ['club', 'Bog oak, black right through, and heavier than it looks.'],
    ['staff', 'It is always the right length. People have measured.'],
  ]);
  plain(2, 2, 7, [
    ['longsword', 'Moon-pale steel. It hums a note just under hearing when the hand is steady.'],
    ['broadsword', 'A captain’s sword. The nicks close overnight.'],
    ['shortsword', 'Light as a promise.'],
    ['bastardsword', 'The pommel is a clenched fist, and warm.'],
    ['twohander', 'It wants a wide room and generally gets one.'],
    ['scimitar', 'It sings on the way round. The tune is a cheerful one.'],
    ['dagger', 'The point is so fine that you cannot see where it stops.'],
    ['handaxe', 'Dwarf work. The maker’s mark is a raised eyebrow.'],
    ['battleaxe', 'Lands where you were looking, not where you were swinging.'],
    ['mace', 'The head is a closed bud of iron.'],
    ['morningstar', 'Heavy in the hand and heavier at the other end.'],
    ['warhammer', 'It leaves a small neat sun on whatever it strikes.'],
    ['flail', 'Threshed grain for a hundred years before anyone thought of it.'],
    ['spear', 'The leaf is black glass that will not chip.'],
    ['halberd', 'A dragon’s tooth serves it for a spike.'],
    ['club', 'Cut from a gallows. It has a low opinion of everyone.'],
    ['staff', 'Seven rings of iron, and each one knows a different word for no.'],
  ]);
  const W = weapon;
  W('moonwake', 'longsword', 2, 2, 4, 'Moonwake', 'A silver long sword +2, +4 against shape-changers. It was made for one man’s brother.', { silver: true, vs: { lycanthrope: 4 }, price: 3800 });
  W('nettle', 'shortsword', 2, 2, 5, 'Nettle', 'A short sword +2, +4 against vermin. Spiders remember it.', { vs: { vermin: 4 }, price: 3200 });
  W('serpenttooth', 'dagger', 2, 3, 5, 'Serpent’s Tooth', 'A dagger +2 that weeps acid: 1d6 more in every wound.', { extra: ['1d6', 'acid'], price: 5200 });
  W('emberbrand', 'longsword', 3, 3, 5, 'Emberbrand', 'A long sword +3 with a coal for a heart: 1d6 of fire in every cut.', { extra: ['1d6', 'fire'], price: 9500 });
  W('stormfront', 'broadsword', 3, 3, 5, 'Stormfront', 'A broad sword +3. The air goes tight around it, and each cut lets 1d6 of lightning go.', { extra: ['1d6', 'lightning'], price: 9500 });
  W('quicksilver', 'shortsword', 3, 3, 5, 'Quicksilver', 'A short sword +3 that weighs nothing at all. Whoever holds it is seldom second.', { speed: 0, price: 8200 });
  W('kneecapper', 'handaxe', 3, 3, 6, 'Kneecapper', 'A hand axe +3 made by small people for a large problem: double damage to giant-kin.', { slay: { giant: 2 }, price: 8800 });
  W('trollsplitter', 'battleaxe', 3, 3, 5, 'Trollsplitter', 'A battle axe +3 that burns as it bites, 1d6 more, and trolls take double.', { extra: ['1d6', 'fire'], slay: { troll: 2 }, price: 10500 });
  W('homing_hammer', 'warhammer', 3, 3, 5, 'The Homing Hammer', 'A war hammer +3. Throw it, and it comes back slightly offended.', { thrown: true, price: 8600 });
  W('gatewarden', 'halberd', 3, 3, 5, 'Gatewarden', 'A halberd +3, +5 against giant-kin. It held a bridge once with nobody attached to it.', { vs: { giant: 5 }, price: 8400 });
  W('blackthorn', 'club', 3, 3, 6, 'Old Blackthorn', 'A club +3 with a green twig still growing out of the grip. It does double damage to trolls, for reasons of its own.', { slay: { troll: 2 }, price: 7400 });
  W('starfall_staff', 'staff', 3, 3, 6, 'Starfall Staff', 'A quarterstaff +3 shod with sky-iron. Every blow lets out 1d4 of lightning.', { extra: ['1d4', 'lightning'], price: 7800 });
  W('dawnedge', 'bastardsword', 3, 4, 4, 'Dawnedge', 'A bastard sword +3, +5 against the undead, with 1d6 of clean fire along the edge.', { vs: { undead: 5 }, extra: ['1d6', 'fire'], price: 14500 });
  W('wyrmsorrow', 'twohander', 3, 4, 4, 'Wyrmsorrow', 'A two-handed sword +3 that does triple damage to dragons. There are eleven notches and room for more.', { slay: { dragon: 3 }, price: 15000 });
  W('duskdrinker', 'scimitar', 3, 4, 3, 'Duskdrinker', 'A scimitar +3 that gives back half the harm it does. Do not leave it alone with anyone.', { special: 'leech', price: 16000 });
  W('brannocs_mace', 'mace', 3, 4, 4, 'The Mace of St. Brannoc', 'A mace +3. The undead it strikes must save or come apart.', { special: 'disrupt', price: 15500 });
  W('bishops_argument', 'morningstar', 3, 4, 4, 'The Bishop’s Argument', 'A morning star +3, +5 against demons and devils. It has never lost one.', { vs: { demon: 5, devil: 5 }, price: 13500 });
  W('dawn_censer', 'flail', 3, 4, 4, 'The Dawn Censer', 'A flail +3 that swings burning incense: 1d6 of fire, and +5 against the undead.', { vs: { undead: 5 }, extra: ['1d6', 'fire'], price: 14500 });
  W('drakespear', 'spear', 3, 4, 4, 'Drakespear', 'A spear +3 that does double damage to dragons. The shaft is scorched for half its length.', { slay: { dragon: 2 }, price: 12500 });
  W('oathkeeper', 'broadsword', 4, 4, 3, 'Oathkeeper', 'A broad sword +4, +5 against anything evil. It will only be drawn by a paladin.', { vs: { evil: 5 }, only: 'P', price: 22000 });
  W('nightneedle', 'dagger', 4, 5, 4, 'Nightneedle', 'A dagger +4, thin as a rumor. It takes back half the harm it does.', { special: 'leech', price: 21000 });
  W('grudge', 'battleaxe', 4, 5, 4, 'Grudge', 'A battle axe +4, +5 against giant-kin, orcs and goblin-kind. The list is engraved and is still being added to.', { vs: { giant: 5, orc: 5, goblin: 5 }, price: 19000 });
  W('thunderhead', 'warhammer', 4, 5, 4, 'Thunderhead', 'A war hammer +4. Every blow arrives with 1d10 of lightning and, a moment later, the noise.', { extra: ['1d10', 'lightning'], price: 22000 });
  W('crescent', 'scimitar', 4, 5, 4, 'Crescent of the Wind Lord', 'A scimitar +4 with a gale folded into it: 1d8 of lightning in every cut.', { extra: ['1d8', 'lightning'], price: 21000 });
  W('greatwinter', 'twohander', 4, 5, 3, 'Greatwinter', 'A two-handed sword +4 that leaves frost on the air behind it, and 1d10 of cold in the wound.', { extra: ['1d10', 'cold'], price: 24000 });
  W('worldroot', 'staff', 5, 5, 3, 'Worldroot', 'A quarterstaff +5, still faintly in leaf. Set it in the ground and the ground pays attention.', { price: 25000 });
  W('last_word', 'longsword', 4, 5, 2, 'The Last Word', 'A long sword +4. When a stroke is perfect it takes the head off anything that has one.', { special: 'vorpal', price: 40000 });
  W('kingmaker', 'longsword', 5, 5, 2, 'Kingmaker', 'A long sword +5. Four dynasties date themselves from the day somebody picked it up.', { price: 32000 });

  W('shortbow1', 'shortbow', 1, 1, 8, 'Short Bow +1', 'Horn and sinew. The arrows leave it straighter than they went in. +1 to hit and damage.');
  W('longbow1', 'longbow', 1, 1, 7, 'Long Bow +1', 'Yew from a churchyard. +1 to hit and damage.');
  W('lightxbow1', 'lightxbow', 1, 1, 6, 'Light Crossbow +1', 'The trigger is a little brass fox. +1 to hit and damage.');
  W('heavyxbow1', 'heavyxbow', 1, 2, 6, 'Heavy Crossbow +1', 'The windlass turns with two fingers. +1 to hit and damage.');
  W('sling1', 'sling', 1, 1, 8, 'Sling +1', 'Braided from somebody’s red hair. +1 to hit and damage.');
  W('dart1', 'dart', 1, 1, 8, 'Darts +1', 'They are back in the roll by the time you want them again. +1 to hit and damage.');
  W('javelin_storm', 'javelin', 1, 2, 6, 'Storm Javelins', 'Javelins +1 that go in with 1d6 of lightning and a smell of rain.', { extra: ['1d6', 'lightning'], price: 2400 });
  W('shortbow2', 'shortbow', 2, 2, 6, 'Short Bow +2', 'It was strung once, four hundred years ago. +2 to hit and damage.');
  W('longbow2', 'longbow', 2, 3, 6, 'Long Bow +2', 'White wood that does not warp in any weather. +2 to hit and damage.');
  W('sling2', 'sling', 2, 2, 6, 'Sling +2', 'The stone is already moving when you let go. +2 to hit and damage.');
  W('dart2', 'dart', 2, 3, 6, 'Darts +2', 'Fletched with something’s eyelashes. +2 to hit and damage.');
  W('throwaxe2', 'throwaxe', 2, 2, 5, 'Throwing Axes +2', 'They turn exactly once, at any distance. +2 to hit and damage.');
  W('throwdagger2', 'throwdagger', 2, 3, 5, 'Throwing Knives +2', 'Eight knives. You will always count seven. +2 to hit and damage.');
  W('handxbow2', 'handxbow', 2, 3, 5, 'Hand Crossbow +2', 'It folds flat and makes no more noise than a latch. +2 to hit and damage.');
  W('gatebreaker', 'heavyxbow', 3, 4, 4, 'Gatebreaker', 'A heavy crossbow +3 that does double damage to things made rather than born.', { slay: { construct: 2 }, price: 11500 });
  W('heartseeker', 'longbow', 3, 4, 4, 'Heartseeker', 'A long bow +3 whose arrows lean, very slightly, in flight. 1d6 of fire goes with each.', { extra: ['1d6', 'fire'], price: 14500 });
  W('giantfeller', 'sling', 3, 4, 5, 'Giantfeller', 'A sling +3 that does double damage to giant-kin. It is a very old story.', { slay: { giant: 2 }, price: 9500 });
  W('falling_stars', 'dart', 4, 5, 4, 'Falling Stars', 'Darts +4, each trailing a line of light and 1d4 of fire.', { extra: ['1d4', 'fire'], price: 17000 });

  /* ---------- armor and shields ---------- */
  const PLUS_ARMOR = [0, 900, 2800, 7000, 14000, 24000];
  function armor(id, base, bonus, tier, w, name, desc, more) {
    const b = ITEMS[base], it = { name, t: b.t, price: 0, ...(base === 'shield' ? {} : { base, ac: b.ac }), bonus };
    if (b.light) it.light = true; if (b.mv) it.mv = b.mv;
    Object.assign(it, more, { desc });
    if (!it.price) it.price = PLUS_ARMOR[bonus] + b.price;
    put(id, tier, w, 'armor', it);
  }
  const A = armor;
  A('leather1', 'leather', 1, 1, 8, 'Leather Armor +1', 'Supple as a glove, and it does not creak.');
  A('leather2', 'leather', 2, 2, 6, 'Leather Armor +2', 'Boiled in oil and moonlight, if you believe the seller.');
  A('nightskin', 'leather', 4, 4, 4, 'Nightskin', 'Leather armor +4, so black that people walk into you.');
  A('studded1', 'studded', 1, 1, 8, 'Studded Leather +1', 'Every rivet is stamped with a tiny face, eyes shut.');
  A('studded2', 'studded', 2, 2, 6, 'Studded Leather +2', 'Every rivet is stamped with a tiny face. The eyes are open on this one.');
  A('bearhide', 'hide', 2, 2, 5, 'Winter-Bear Hide', 'Hide armor +2 from a white bear that did not give it up easily.');
  A('scale1', 'scale', 1, 1, 7, 'Scale Mail +1', 'Laid like fish scales, and as quick to shed water.');
  A('brigandine1', 'brigandine', 1, 1, 7, 'Brigandine +1', 'Red velvet outside. The plates inside have never moved.');
  A('chain1', 'chain', 1, 1, 8, 'Chain Mail +1', 'Each ring was closed by the same hand, and the hand was not in a hurry.');
  A('splint1', 'splint', 1, 1, 6, 'Splint Mail +1', 'Somebody has oiled this every night for three generations.');
  A('banded1', 'banded', 1, 1, 6, 'Banded Mail +1', 'It settles onto the shoulders by itself.');
  A('chain2', 'chain', 2, 2, 6, 'Chain Mail +2', 'It pours like water and rings like one small bell.');
  A('elvenchain', 'chain', 1, 3, 4, 'Elven Chain', 'Chain mail +1 as fine as wool. It is light enough for a thief to work in.', { light: true, price: 5200 });
  A('banded2', 'banded', 2, 2, 6, 'Banded Mail +2', 'The bands are engraved with a very long list of the people it has saved.');
  A('bronzeplate2', 'bronzeplate', 2, 3, 4, 'The Hoplite’s Bronze', 'Bronze plate +2, green in the seams, from an army that marched under the hill.');
  A('plate1', 'plate', 1, 2, 6, 'Plate Mail +1', 'The dents polish out.');
  A('plate2', 'plate', 2, 3, 6, 'Plate Mail +2', 'A tournament suit that has seen a great deal that was not a tournament.');
  A('dragonscale', 'scale', 4, 4, 3, 'Dragonscale', 'Scale mail +4, each scale the size of a palm, red as a door.', { price: 18000 });
  A('plate3', 'plate', 3, 4, 5, 'Plate Mail +3', 'It has a voice, but it only ever says “left” and “down”, and it is always right.');
  A('field1', 'field', 1, 3, 5, 'Field Plate +1', 'Made for one man. It has forgiven everyone since.');
  A('field2', 'field', 2, 4, 4, 'Field Plate +2', 'Blued steel with a river inlaid down the breast. The river moves.');
  A('full1', 'full', 1, 4, 4, 'Full Plate +1', 'It closes like a door and opens only from inside.');
  A('kingsplate', 'full', 3, 5, 3, 'The King’s Harness', 'Full plate +3. There is room in it for one large man and his opinion of himself.');
  A('shield1', 'shield', 1, 1, 9, 'Shield +1', 'It turns toward a blow by itself, a very little.');
  A('shield2', 'shield', 2, 2, 7, 'Shield +2', 'It has a face on it. The face looks worried in good time.');
  A('shield3', 'shield', 3, 4, 5, 'Shield +3', 'A hundred names are scratched inside the rim. All of them grew old.');
  A('lastwall', 'shield', 5, 5, 3, 'The Last Wall', 'A shield +5 made from the door of a city that did not fall.');

  /* ---------- rings and worn things ---------- */
  const R = (id, tier, w, price, name, desc, fx, only) => put(id, tier, w, 'ring', { name, t: 'g', price, fx, ...(only ? { only } : {}), desc });
  R('ring_prot1', 1, 9, 1200, 'Ring of Protection +1', '+1 to armor class and saves.', { ac: 1, save: 1 });
  R('ring_prot2', 2, 7, 3400, 'Ring of Protection +2', '+2 to armor class and saves.', { ac: 2, save: 2 });
  R('ring_prot3', 4, 5, 9000, 'Ring of Protection +3', '+3 to armor class and saves.', { ac: 3, save: 3 });
  R('ring_free', 2, 5, 3000, 'Ring of Free Action', 'Webs, holding, slowness and paralysis slide off the wearer.', { freeAction: true });
  R('ring_ember', 2, 5, 2800, 'Ring of the Salamander', 'Proof against fire: half harm, and +4 on the save.', { fireproof: true });
  R('ring_hearth', 2, 5, 2800, 'Ring of the Hearth', 'Proof against cold: half harm, and +4 on the save.', { coldproof: true });
  R('ring_storm', 3, 5, 3200, 'Ring of the Lightning-Struck', 'Proof against lightning: half harm, and +4 on the save.', { stormproof: true });
  R('ring_regen', 4, 3, 14000, 'Ring of Regeneration', 'Closes one point of wound a round, and ten more at every rest in the field.', { regen: 1 });
  R('ring_unseen', 3, 4, 7500, 'Ring of the Unseen Guest', 'The wearer begins every fight invisible, until they strike or cast.', { invisible: true });
  R('ring_wizard1', 3, 4, 6000, 'Ring of Wizardry, First Circle', 'Doubles a mage’s first-level spells.', { doubleSlots: [1] }, 'M');
  R('ring_wizard2', 4, 3, 11000, 'Ring of Wizardry, Second Circle', 'Doubles a mage’s second-level spells.', { doubleSlots: [2] }, 'M');
  R('ring_wizard3', 5, 3, 22000, 'Ring of Wizardry, Third Circle', 'Doubles a mage’s third-level spells.', { doubleSlots: [3] }, 'M');
  R('ring_refusal', 5, 3, 18000, 'Ring of Refusal', 'One spell in four simply does not take.', { magicResist: 25 });

  const Wn = (id, slot, tier, w, price, name, desc, fx, only) => put(id, tier, w, 'worn', { name, t: 'm', slot, price, fx, ...(only ? { only } : {}), desc });
  Wn('cloak_prot1', 'cloak', 1, 9, 1100, 'Cloak of Protection +1', '+1 to armor class and saves.', { ac: 1, save: 1 });
  Wn('cloak_prot2', 'cloak', 2, 6, 3200, 'Cloak of Protection +2', '+2 to armor class and saves.', { ac: 2, save: 2 });
  Wn('cloak_prot3', 'cloak', 4, 5, 8500, 'Cloak of Protection +3', '+3 to armor class and saves.', { ac: 3, save: 3 });
  Wn('cloak_elven', 'cloak', 1, 6, 1500, 'Elven Cloak', 'The color of wherever you are. A thief hides 25% better in it.', { skill: { hs: 25 } });
  Wn('cloak_blur', 'cloak', 3, 4, 7000, 'The Cloak of Second Glances', 'You are not quite where you seem: +2 to armor class, and 2 more against missiles.', { ac: 2, missileAc: 2 });
  Wn('robe_magi', 'cloak', 5, 3, 26000, 'Robe of the High College', 'For mages: armor class 4 or better, +2 on saves, and one spell in five does not take.', { baseAc: 4, save: 2, magicResist: 20 }, 'M');
  Wn('boots_elven', 'boots', 1, 7, 1500, 'Elven Boots', 'They do not make a sound, not even when you take them off. A thief moves 25% more silently.', { skill: { ms: 25 } });
  Wn('boots_winter', 'boots', 2, 5, 2400, 'Winterstride Boots', 'Fur to the knee. Proof against cold: half harm, and +4 on the save.', { coldproof: true });
  Wn('boots_speed', 'boots', 4, 3, 16000, 'Boots of the Long Hare', 'Twice the ground and twice the blows, all day.', { haste: true });
  Wn('boots_mire', 'boots', 3, 4, 5200, 'Mirewalker Boots', 'Nothing holds them: webs, holding and slowness let go. +1 to armor class.', { freeAction: true, ac: 1 });
  Wn('bracers6', 'gloves', 1, 8, 1300, 'Bracers of Defense, AC 6', 'Whoever wears them is never worse than armor class 6.', { baseAc: 6 });
  Wn('bracers4', 'gloves', 3, 6, 5500, 'Bracers of Defense, AC 4', 'Whoever wears them is never worse than armor class 4.', { baseAc: 4 });
  Wn('bracers2', 'gloves', 5, 4, 15000, 'Bracers of Defense, AC 2', 'Whoever wears them is never worse than armor class 2.', { baseAc: 2 });
  Wn('gauntlets_ogre', 'gloves', 2, 5, 5000, 'Ogre-Hide Gauntlets', 'Strength 18/00 for as long as they are on. The knuckles are still hairy.', { str: [18, 100] });
  Wn('gloves_cat', 'gloves', 3, 5, 5200, 'Cat-Skin Gloves', 'Two points of Dexterity, and a tendency to push cups off tables.', { dex: 2 });
  Wn('gloves_thief', 'gloves', 2, 5, 2600, 'The Quiet Gentleman’s Gloves', 'Fifteen percent better with locks and with traps.', { skill: { ol: 15, ft: 15 } }, 'T');
  Wn('gloves_duel', 'gloves', 4, 4, 9000, 'Gloves of the Sure Hand', '+2 to hit with anything.', { hit: 2 });
  Wn('belt_hill', 'belt', 3, 5, 9000, 'Hill Giant’s Belt', 'Strength 19. It goes round you twice.', { str: [19] });
  Wn('belt_frost', 'belt', 4, 4, 16000, 'Frost Giant’s Belt', 'Strength 21, and the buckle is always cold.', { str: [21] });
  Wn('belt_storm', 'belt', 5, 3, 28000, 'Storm Giant’s Belt', 'Strength 23. Doors open when you clear your throat.', { str: [23] });
  Wn('belt_brawler', 'belt', 2, 5, 3000, 'The Brawler’s Belt', '+2 damage with every blow.', { dmg: 2 });
  Wn('amulet_vigor', 'neck', 2, 6, 2600, 'Amulet of Vigor', '+1 on saves, and fear does not find the wearer.', { save: 1, noFear: true });
  Wn('amulet_life', 'neck', 3, 5, 6500, 'Amulet of the Shut Door', 'Nothing can drain the wearer’s years.', { noDrain: true });
  Wn('amulet_venom', 'neck', 2, 6, 2400, 'Viper-Bone Amulet', 'Poison does not take.', { noPoison: true });
  Wn('scarab', 'neck', 4, 4, 9500, 'The Lapis Scarab', '+3 on every save.', { save: 3 });
  Wn('heartstone', 'neck', 5, 2, 24000, 'The Heartstone', 'It beats. Two points of wound close every round.', { regen: 2 });
  Wn('luckstone', 'charm', 2, 5, 3600, 'Luckstone', 'A grey pebble with a hole in it. +1 to hit and +1 on saves.', { hit: 1, save: 1 });
  Wn('smoked_lenses', 'charm', 2, 5, 2800, 'Smoked Lenses', 'No gaze can reach you through them.', { noGaze: true });
  Wn('knotted_cord', 'charm', 2, 5, 2600, 'Knotted Cord', 'Seven knots. The wearer cannot be paralyzed.', { noParalysis: true });
  Wn('hand_mirror', 'charm', 4, 4, 8000, 'The Lady’s Hand Mirror', 'Three of your reflections step out of it at the start of every fight.', { mirror: 3 });
  Wn('iron_star', 'charm', 3, 5, 5000, 'Iron Star', 'It hangs in the air by your ear and gets in the way of things. +1 to armor class, and 2 more against missiles.', { ac: 1, missileAc: 2 });

  /* ---------- potions, wards, devices, books ---------- */
  const P = (id, tier, w, price, name, desc, use) => put(id, tier, w, 'potion', { name, t: 'p', price, use, desc });
  P('p_superheal', 2, 8, 450, 'Potion of Superior Healing', 'Heals 6d8+6. You can feel your fingernails growing.', { k: 'heal', dice: '6d8+6' });
  P('p_strength', 1, 6, 250, 'Potion of Ogre Strength', 'Strength 18/00 until the fight is over.', { k: 'buff', fx: 'strength' });
  P('p_invisible', 1, 6, 250, 'Potion of Invisibility', 'Unseen until you strike or cast.', { k: 'buff', fx: 'invisible' });
  P('p_fire', 1, 6, 200, 'Potion of Fire Resistance', 'Fire does half harm for the length of a fight, and you save against it at +4.', { k: 'buff', fx: 'fireproof' });
  P('p_heroism', 1, 6, 300, 'Potion of Heroism', '+2 to hit and ten hit points on loan, until the fight is over.', { k: 'buff', fx: 'heroism' });
  P('p_haste', 2, 5, 400, 'Potion of Speed', 'Twice the movement and twice the blows, for one fight.', { k: 'buff', fx: 'haste' });
  P('p_stoneskin', 3, 5, 700, 'Potion of Stoneskin', 'The next several blows do nothing at all.', { k: 'buff', fx: 'stoneskin' });

  const X = (tag, tier, w, price, who) => put('ward_' + tag, tier, w, 'scroll', { name: 'Ward Against ' + cap(who), t: 'x', price, ward: tag, desc: 'Read aloud in battle: for the rest of the fight ' + who + ' are −4 to hit your side, and your side saves against them at +4.' });
  X('undead', 1, 6, 400, 'the undead'); X('giant', 2, 5, 600, 'giants'); X('elemental', 3, 4, 700, 'elementals'); X('demon', 3, 4, 900, 'demons'); X('devil', 3, 4, 900, 'devils'); X('dragon', 3, 4, 1200, 'dragons');

  const D = (id, tier, w, price, charges, name, desc, spells, lvl, more) => put(id, tier, w, 'device', { name, t: 'd', price, charges, use: { k: 'cast', spells, lvl, ...more }, desc });
  D('wand_missiles', 1, 8, 2500, 20, 'Wand of Missiles', 'Magic Missile, as cast by a fifth-level mage: three darts.', ['magicmissile'], 5);
  D('wand_slumber', 1, 6, 1800, 12, 'Wand of Slumber', 'Sleep, as cast by a fifth-level mage.', ['sleep'], 5);
  D('wand_frost', 2, 6, 5500, 12, 'Wand of Frost', 'Ice Storm or Cone of Cold, as cast by an eighth-level mage.', ['icestorm', 'conecold'], 8);
  D('wand_fire', 2, 6, 5500, 12, 'Wand of Fire', 'Burning Hands or Fireball, as cast by an eighth-level mage.', ['burninghands', 'fireball'], 8);
  D('wand_fear', 2, 5, 3200, 10, 'Wand of Fear', 'Fear, as cast by a seventh-level mage.', ['fear'], 7);
  D('wand_lightning', 3, 6, 6500, 12, 'Wand of Lightning', 'Lightning Bolt, as cast by a tenth-level mage.', ['lightning'], 10);
  D('wand_holding', 3, 5, 6000, 10, 'Wand of Holding', 'Hold Monster, as cast by a tenth-level mage.', ['holdmonster'], 10);
  D('wand_wonder', 3, 4, 5000, 15, 'Wand of Wonder', 'It chooses. Nobody has ever found out how.', ['fireball', 'lightning', 'slow', 'web', 'haste', 'stinking', 'blindness', 'icestorm', 'magicmissile', 'colorspray'], 9, { random: true });
  D('staff_healing', 2, 4, 6000, 15, 'Staff of Healing', 'Cure Light, Cure Serious or Neutralize Poison, as cast by a ninth-level priest. It works at camp as well as in battle.', ['curelight', 'cureserious', 'neutralize'], 9, { camp: true });
  D('staff_power', 4, 3, 16000, 20, 'Staff of Power', 'Magic Missile, Lightning Bolt, Fireball or Cone of Cold, as cast by a twelfth-level mage.', ['magicmissile', 'lightning', 'fireball', 'conecold'], 12);
  D('rod_unmaking', 4, 4, 9000, 10, 'Rod of Unmaking', 'Dispel Magic or Disintegrate, as cast by a fourteenth-level mage.', ['dispel', 'disintegrate'], 14);
  D('blade_orrery', 5, 3, 14000, 8, 'The Blade Orrery', 'A brass toy of little knives going round. Blade Barrier or Flame Strike, as cast by a fifteenth-level priest.', ['bladebarrier', 'flamestrike'], 15);
  D('rod_resurrection', 5, 1, 30000, 4, 'Rod of Resurrection', 'Raise Dead or Resurrection, at camp. The dead come back slightly surprised.', ['raisedead', 'resurrection'], 18, { camp: true });

  const K = (stat, name, desc) => put('book_' + stat, 3, 1, 'book', { name, t: 'k', price: 15000, stat, desc: desc + ' Read once: one more point of ' + ABILITY_NAMES[stat] + ', to 18 at most.' });
  K('str', 'Manual of the Broad Back', 'Two hundred pages of lifting things.');
  K('dex', 'The Juggler’s Breviary', 'It is easier to read if you throw it.');
  K('con', 'The Long Winter Regimen', 'Cold baths, chiefly.');
  K('int', 'A Primer of Clear Thought', 'Each page is shorter than the last.');
  K('wis', 'Conversations with a Well', 'The well has most of the good lines.');
  K('cha', 'On Being Liked', 'Annotated throughout by someone who was.');

  /* ---------- what an item does, in words ---------- */
  const TAG_NAMES = { goblin: 'goblin-kind', orc: 'orcs', kobold: 'kobolds', gnoll: 'gnolls', undead: 'the undead', giant: 'giant-kin', troll: 'trolls', dragon: 'dragons', demon: 'demons', devil: 'devils', lycanthrope: 'shape-changers', vermin: 'vermin', insect: 'insects', animal: 'animals', evil: 'evil creatures', construct: 'made things', elemental: 'elementals', human: 'people', plant: 'plants', reptile: 'reptiles', magical: 'magical beasts', ooze: 'oozes', fire: 'fire creatures', cold: 'cold creatures', witch: 'witches', elf: 'elves', dwarf: 'dwarves' };
  const tagName = t => TAG_NAMES[t] || String(t) + ' creatures';
  const TIMES = { 2: 'double', 3: 'triple', 4: 'four times the' };
  const SPECIAL_TEXT = { vorpal: 'a natural 20 takes the head off', disrupt: 'the undead it strikes save or are destroyed', leech: 'gives back half the harm it does' };
  const BUFF_TEXT = { strength: 'Strength 18/00 for one battle', haste: 'double movement and attacks for one battle', heroism: '+2 to hit and 10 hit points on loan', invisible: 'unseen until you strike or cast', fireproof: 'half harm from fire for one battle', stoneskin: 'the next several blows do nothing' };
  function fxFacts(f) {
    const o = [];
    if (!f || typeof f !== 'object') return o;
    if (f.ac && f.ac === f.save) o.push(signed(f.ac) + ' to armor class and saves');
    else { if (f.ac) o.push(signed(f.ac) + ' to armor class'); if (f.save) o.push(signed(f.save) + ' on saves'); }
    if (f.missileAc) o.push(signed(f.missileAc) + ' to armor class against missiles');
    if (f.baseAc != null) o.push('armor class ' + f.baseAc + ' or better');
    if (Array.isArray(f.str)) o.push('Strength ' + (f.str[0] === 18 && f.str[1] ? '18/' + (f.str[1] === 100 ? '00' : String(f.str[1]).padStart(2, '0')) : f.str[0]));
    if (f.dex) o.push(f.dex > 8 ? 'Dexterity ' + f.dex : signed(f.dex) + ' Dexterity');
    if (f.hit) o.push(signed(f.hit) + ' to hit'); if (f.dmg) o.push(signed(f.dmg) + ' damage');
    if (f.regen) o.push('heals ' + f.regen + ' a round');
    if (f.magicResist) o.push(f.magicResist + '% magic resistance');
    if (f.mirror) o.push(countText(f.mirror === true ? 2 : f.mirror, 'mirror image') + ' at the start of a battle');
    if (Array.isArray(f.doubleSlots)) o.push('doubles wizard spells of level ' + listText(f.doubleSlots.map(String)));
    if (f.skill && typeof f.skill === 'object') for (const k in SKILL_NAMES) if (f.skill[k]) o.push(SKILL_NAMES[k] + ' ' + signed(f.skill[k]) + '%');
    for (const [k, t] of [['haste', 'double movement and attacks'], ['freeAction', 'free action'], ['invisible', 'begins battles unseen'], ['noPoison', 'proof against poison'], ['noDrain', 'proof against level drain'], ['noFear', 'proof against fear'], ['noGaze', 'proof against gazes'], ['noParalysis', 'proof against paralysis'], ['fireproof', 'half harm from fire'], ['coldproof', 'half harm from cold'], ['stormproof', 'half harm from lightning']]) if (f[k]) o.push(t);
    return o;
  }
  const plusDice = (v, n) => { const p = Dice.parse(v); if (!p) return String(v); const k = p.k + n; return p.n ? p.n + 'd' + p.s + (k ? (k > 0 ? '+' : '−') + Math.abs(k) : '') : String(k); };
  /* a short list of plain facts; every number comes from the record the rules use */
  function facts(ref) {
    const it = typeof ref === 'string' ? itemOf(ref) : ref, o = []; if (!it) return o;
    const b = it.bonus || 0;
    if (it.t === 'w' || it.t === 'r') {
      o.push(plusDice(it.dmg, b) + ' damage' + (it.dmgL && it.dmgL !== it.dmg ? ', ' + plusDice(it.dmgL, b) + ' to large' : ''));
      if (b) o.push(signed(b) + ' to hit');
      if (it.t === 'r') { o.push(countText(it.rof || 1, 'shot') + ' a round'); if (Array.isArray(it.range)) o.push('range ' + it.range.map(r => r * 30).join('/') + ' ft'); }
      if (it.two) o.push('two hands'); if (it.blunt) o.push('blunt'); if (it.silver) o.push('silver');
      if (it.thrown) o.push(it.t === 'w' ? 'can be thrown' : 'thrown');
      if (it.speed != null) o.push('speed ' + it.speed);
    }
    if (it.t === 'a') { o.push('armor class ' + (it.ac - b)); if (it.light) o.push('light'); if (it.mv) o.push('slows by ' + it.mv); }
    if (it.t === 's') o.push('armor class better by ' + (1 + b));
    for (const t in it.vs || {}) o.push(signed(it.vs[t]) + ' against ' + tagName(t));
    for (const t in it.slay || {}) o.push((TIMES[it.slay[t]] || it.slay[t] + '×') + ' damage to ' + tagName(t));
    if (Array.isArray(it.extra)) o.push(it.extra[0] + ' ' + it.extra[1]);
    if (it.special) o.push(SPECIAL_TEXT[it.special] || String(it.special));
    o.push(...fxFacts(it.fx));
    if (it.t === 'p' || it.t === 'd') {
      const u = it.use || {};
      if (u.k === 'heal') o.push('heals ' + u.dice); if (u.k === 'antidote') o.push('cures poison');
      if (u.k === 'buff') o.push(BUFF_TEXT[u.fx] || String(u.fx));
      if (u.k === 'cast') o.push((u.random ? 'one at random of ' : '') + listText((u.spells || []).map(s => (SPELLS[s] || { name: s }).name), 'or') + ', cast at level ' + u.lvl + (u.camp ? '; also at camp' : ''));
    }
    if (it.t === 'scroll') { const s = SPELLS[it.spell]; o.push((s.type === 'M' ? 'wizard' : 'priest') + ' spell, level ' + s.lvl, SPELL_WHERE_TEXT[spellWhere(it.spell)].toLowerCase()); }
    if (it.t === 'd') { const n = chargesOf(ref); o.push(countText(n == null ? it.charges || 1 : n, 'charge')); }
    if (it.t === 'x') o.push('wards the company against ' + tagName(it.ward) + ' for one battle');
    if (it.t === 'k') o.push('one more point of ' + (ABILITY_NAMES[it.stat] || it.stat) + ', to 18');
    if (it.t === 'v') o.push('sells for its full worth');
    if (typeof it.only === 'string') o.push('only for ' + listText([...it.only].filter(x => CLASSES[x]).map(x => CLASSES[x].name.toLowerCase() + 's')));
    return o;
  }

  /* the best enchanted weapon of a family at this bonus or less; its silvered form when there is none */
  function specWeapon(base, n) {
    let best = null;
    for (const id of family[base] || []) { const it = ITEMS[id]; if (it.bonus <= n && !it.only && !it.special && meta[id].w > 2 && (!best || it.bonus > ITEMS[best].bonus)) best = id; }
    return best || (ITEMS['silver_' + base] ? 'silver_' + base : base);
  }

  /* ---------- what lies in chests ---------- */
  const CATS = [['potion', 20], ['scroll', 15], ['ring', 5], ['device', 5], ['worn', 15], ['armor', 15], ['sword', 11], ['weapon', 14]];
  const CORE_POTIONS = [['p_heal', 14, 1], ['p_extraheal', 10, 2], ['p_antivenom', 6, 1]];
  const VALUABLES = ['gem_agate', 'gem_blood', 'jew_comb', 'gem_amber', 'gem_garnet', 'jew_torc', 'gem_pearl', 'jew_chalice', 'gem_emerald', 'jew_circlet', 'gem_diamond', 'jew_mask'];
  const tierFor = level => clamp(Math.ceil(level / 4), 1, 5);
  const byCat = dict();
  for (const id in meta) (byCat[meta[id].cat] || (byCat[meta[id].cat] = [])).push(id);
  /* the newest tier counts most; what a company outgrew long ago hardly turns up */
  const fresh = (tier, top) => [1, .5, .13, .04, .02][top - tier] || 0;
  function spellScroll(rng, tier) {
    const top = Math.min(9, tier * 2 - 1), ids = SPELL_IDS.filter(id => { const l = SPELLS[id].lvl; return l <= top && l > top - 4 && spellWhere(id) !== 'camp'; });
    return 'scroll:' + rng.weighted(ids, id => SPELLS[id].lvl);
  }
  function pick(rng, tier, cat) {
    if (cat === 'potion') {
      const pool = CORE_POTIONS.concat(byCat.potion.map(id => [id, meta[id].w, meta[id].tier])).filter(p => p[2] <= tier);
      return rng.weighted(pool, p => p[1])[0];
    }
    if (cat === 'scroll' && rng.chance(.72)) return spellScroll(rng, tier);
    const pool = byCat[cat].filter(id => meta[id].tier <= tier);
    if (!pool.length) return pick(rng, tier, 'potion');
    const id = rng.weighted(pool, i => meta[i].w * fresh(meta[i].tier, tier));
    return ITEMS[id].t === 'd' ? id + '#' + Math.max(1, Math.round(ITEMS[id].charges * (.4 + rng() * .6))) : id;
  }
  /* one roll on the magic table: category first, then a weighted entry at or below the tier */
  function magic(rng, tier) {
    if (rng.chance(.02) && tier >= 3) return rng.pick(byCat.book);
    return pick(rng, tier, rng.weighted(CATS, c => c[1])[0]);
  }
  function valuable(rng, level, scale) {
    const want = 14 * Math.pow(level, 1.35) * scale, ids = VALUABLES.filter(id => ITEMS[id].price <= Math.max(50, want * 2.2));
    return rng.weighted(ids, id => 1 / (1 + Math.abs(Math.log(ITEMS[id].price / want))));
  }
  function roll(rng, level, kind) {
    const tier = tierFor(level), mult = kind === 'hoard' ? 6 : kind === 'cache' ? 2 : 1, items = [];
    const gold = Math.max(5, Math.round(25 * Math.pow(level, 1.45) * (.6 + rng() * .8) * mult / 5) * 5);
    if (kind === 'hoard') {
      const n = 2 + rng.int(2);
      for (let i = 0; i < n; i++) { let id; for (let k = 0; k < 4; k++) { id = magic(rng, i === 0 && rng.chance(.4) ? Math.min(5, tier + 1) : tier); if (!items.includes(id)) break; } items.push(id); }
      items.push(pick(rng, tier, 'potion')); if (rng.chance(.5)) items.push(pick(rng, tier, 'potion'));
      items.push(valuable(rng, level, 3));
    } else if (kind === 'cache') {
      items.push(magic(rng, tier));
      if (rng.chance(.5)) items.push(pick(rng, tier, 'potion'));
      if (rng.chance(.5)) items.push(valuable(rng, level, 1.5));
    } else {
      if (rng.chance(.55)) items.push(pick(rng, tier, rng.chance(.65) ? 'potion' : 'scroll'));
      if (rng.chance(.3)) items.push(valuable(rng, level, 1));
      if (rng.chance(.12)) items.push(magic(rng, tier));
    }
    return { gold, items };
  }

  /* what shops may carry from the enchanted lists: nothing rare, no books, not the Rod */
  const sellable = (cats, lo, hi) => cats.flatMap(cat => byCat[cat]).filter(id => { const m = meta[id]; return m.tier >= lo && m.tier <= hi && m.w >= 4 && !ITEMS[id].only && id !== 'rod_resurrection'; });

  return { meta, roll, magic, pick, tierFor, facts, fxFacts, tagName, specWeapon, sellable, SPECIAL_TEXT };
})();
