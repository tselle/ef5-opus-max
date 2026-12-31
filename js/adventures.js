'use strict';
/* Emberfall — fifty adventures for levels 1 to 20, built once at load, always the same.
   The stories below are written by hand: who, where, why and what was lost. Everything else about an
   adventure (floors, town, region, bands, treasure, rumors) is drawn from streams seeded by its number,
   so a save always finds the same doors and the same people behind them. The result is five campaign
   records, band-1 to band-5, in the same shape as an imported file. */

/* ---------- what a company of level 9, 13 or 17 has gathered ---------- */
Object.assign(KITS, {
  9: {
    gp: 2000,
    F: { eq: { melee: 'spec:2', armor: 'plate1', shield: 'shield2', missile: 'heavyxbow1', ring1: 'ring_prot1', cloak: 'cloak_prot1', belt: 'belt_brawler' }, inv: ['silver_dagger', 'p_superheal', 'p_extraheal', 'p_heroism'] },
    P: { eq: { melee: 'broadsword2', armor: 'plate1', shield: 'shield2', neck: 'amulet_vigor', ring1: 'ring_prot2' }, inv: ['mace1', 'p_superheal', 'p_antivenom', 'ward_undead'] },
    R: { eq: { melee: 'longsword2', armor: 'studded2', missile: 'longbow1', cloak: 'cloak_prot2', boots: 'boots_elven', ring1: 'ring_free' }, inv: ['silver_longsword', 'p_superheal', 'p_extraheal'] },
    M: { eq: { melee: 'staff2', missile: 'dart1', cloak: 'cloak_prot2', gloves: 'bracers4', ring1: 'ring_prot1' }, inv: ['wand_fire#10', 'scroll:conecold', 'scroll:stoneskin', 'scroll:dispel', 'p_superheal'] },
    C: { eq: { melee: 'mace2', missile: 'sling1', armor: 'plate1', shield: 'shield2', ring1: 'ring_prot1' }, inv: ['staff_healing#8', 'p_superheal', 'p_antivenom', 'scroll:raisedead'] },
    T: { eq: { melee: 'shortsword2', missile: 'sling2', armor: 'leather2', boots: 'boots_elven', cloak: 'cloak_elven', gloves: 'gloves_thief', ring1: 'ring_prot2' }, inv: ['silver_shortsword', 'p_superheal', 'p_invisible', 'p_invisible'] },
  },
  13: {
    gp: 6000,
    F: { eq: { melee: 'spec:3', armor: 'plate2', shield: 'shield2', missile: 'heavyxbow1', ring1: 'ring_prot2', cloak: 'cloak_prot2', belt: 'belt_hill', charm: 'luckstone' }, inv: ['longsword2', 'p_superheal', 'p_superheal', 'p_haste', 'p_stoneskin'] },
    P: { eq: { melee: 'broadsword2', armor: 'field1', shield: 'shield2', neck: 'amulet_vigor', ring1: 'ring_prot2', cloak: 'cloak_prot2', gloves: 'gauntlets_ogre' }, inv: ['mace2', 'p_superheal', 'p_superheal', 'ward_demon'] },
    R: { eq: { melee: 'emberbrand', armor: 'elvenchain', missile: 'longbow2', cloak: 'cloak_prot2', boots: 'boots_elven', ring1: 'ring_free', gloves: 'gauntlets_ogre' }, inv: ['longsword2', 'p_superheal', 'p_superheal', 'p_haste'] },
    M: { eq: { melee: 'starfall_staff', missile: 'dart2', cloak: 'cloak_blur', gloves: 'bracers4', ring1: 'ring_prot2', ring2: 'ring_wizard1' }, inv: ['wand_lightning#10', 'wand_frost#8', 'scroll:chain', 'scroll:stoneskin', 'p_superheal'] },
    C: { eq: { melee: 'mace2', missile: 'sling2', armor: 'plate2', shield: 'shield2', ring1: 'ring_prot2', neck: 'amulet_life', gloves: 'gauntlets_ogre' }, inv: ['staff_healing#12', 'scroll:raisedead', 'scroll:heal', 'p_superheal'] },
    T: { eq: { melee: 'quicksilver', missile: 'sling2', armor: 'elvenchain', boots: 'boots_elven', cloak: 'cloak_elven', gloves: 'gloves_cat', ring1: 'ring_prot2', charm: 'luckstone' }, inv: ['serpenttooth', 'p_superheal', 'p_superheal', 'p_invisible'] },
  },
  17: {
    gp: 12000,
    F: { eq: { melee: 'spec:4', armor: 'field2', shield: 'shield3', missile: 'gatebreaker', ring1: 'ring_prot3', ring2: 'ring_free', cloak: 'cloak_prot2', belt: 'belt_frost', neck: 'amulet_life' }, inv: ['longsword2', 'p_superheal', 'p_superheal', 'p_superheal', 'p_haste', 'p_stoneskin'] },
    P: { eq: { melee: 'oathkeeper', armor: 'field2', shield: 'shield3', neck: 'amulet_life', ring1: 'ring_prot3', cloak: 'cloak_prot2', belt: 'belt_hill' }, inv: ['mace2', 'p_superheal', 'p_superheal', 'ward_devil', 'p_haste'] },
    R: { eq: { melee: 'emberbrand', armor: 'elvenchain', missile: 'heartseeker', cloak: 'cloak_prot3', boots: 'boots_mire', ring1: 'ring_prot2', belt: 'belt_hill', neck: 'amulet_life' }, inv: ['longsword2', 'p_superheal', 'p_superheal', 'p_haste'] },
    M: { eq: { melee: 'starfall_staff', missile: 'dart2', cloak: 'robe_magi', gloves: 'bracers2', ring1: 'ring_prot3', ring2: 'ring_wizard2', charm: 'iron_star' }, inv: ['staff_power#12', 'wand_frost#10', 'scroll:delayed', 'scroll:stoneskin', 'p_superheal', 'p_superheal'] },
    C: { eq: { melee: 'brannocs_mace', missile: 'giantfeller', armor: 'plate3', shield: 'shield3', ring1: 'ring_prot2', neck: 'amulet_life', gloves: 'gauntlets_ogre', cloak: 'cloak_prot2' }, inv: ['staff_healing#15', 'scroll:resurrection', 'scroll:heal', 'p_superheal'] },
    T: { eq: { melee: 'quicksilver', missile: 'giantfeller', armor: 'nightskin', boots: 'boots_elven', cloak: 'cloak_elven', gloves: 'gloves_cat', ring1: 'ring_prot3', ring2: 'ring_unseen', charm: 'luckstone', neck: 'amulet_life' }, inv: ['serpenttooth', 'p_superheal', 'p_superheal', 'p_invisible', 'p_invisible'] },
  },
});

const Adventures = (() => {
  /* ---------- the fifty stories ----------
     [theme, place, title, giver, way in, name of the way in, floors, hook, why, end, foes, lost things]
     way in: 'under' the town, or 'out' in the country.   foe: [name, kind, mark, lore, on meeting]
     lost thing: [name, description, asking for it, getting it back] */
  const TALES = [
    /* ===== levels 1–4 ===== */
    ['vermin', 'Crowstead', 'Othys the Many-Legged', 'Reeve Ansel Pook', 'under', 'The Winter Granary', ['The Granary Caves'],
      'Crowstead keeps its winter grain in the caves under the hill. Something down there has been eating it, and then the cats, and lately the watchmen.',
      'He went in with a lantern and a broom. That is how sure we were that it was rats. Whatever it is, the children have given it a name, Othys, and it answers to it.',
      'They sweep the caves out with new brooms. By the first frost the bins are full, and there is a cat asleep on every one of them.',
      [['Othys the Many-Legged', 'tunnelcentipede', 'a pale stripe down the back', 'Eleven feet of it, and every foot has two feet.', 'The grain shifts, all along one side of the cave, as if somebody were drawing a rope through it. The rope has a face.']],
      [['The Miller’s Weight', 'A brass pound weight with a thumb-mark worn in it.', 'The miller left the town weight down there. Without it nobody can agree what a pound is, and it is getting ugly.', 'A pound is a pound again. You have no idea how much shouting you just stopped.']]],
    ['fungus', 'Mosswick', 'The Quiet Under Mosswick', 'Alderman Hesper Loam', 'under', 'The Old Ice House', ['The Ice House Caves'],
      'Nobody in Mosswick has raised their voice for a month. Nobody has wanted to. There is something growing under the ice house, and it likes things quiet.',
      'I know that I ought to be worried. I can remember worrying. Go down and cut it out, would you, before I stop minding that I do not mind.',
      'The first quarrel breaks out at breakfast, over a spoon. By noon the whole street is at it, and people are weeping with relief.',
      [['Old Grey Stipe', 'fungusman', 'a ring of little bells grown into the cap', 'It has been listening to Mosswick for sixty years and has finally thought of a reply.', 'Every cap in the cavern tilts the same way. In the middle something tall takes a long breath, which is a thing mushrooms do not do.']],
      [['The Dinner Bell', 'A hand bell with the clapper wrapped in moss.', 'If you see the inn’s dinner bell, bring it up. We used to come when it rang. I would like to see if we still do.', 'Listen to that. Half the town just looked up. Half! Ring it again.']]],
    ['beasts', 'Hallow Down', 'The Grey Lady of Hallow Down', 'Huntmaster Corbel Rudd', 'out', 'The Lady’s Den', ['The Lady’s Den'],
      'Eleven ewes, two dogs and a bishop’s mule, and never a sound in the night. On Hallow Down they call her the Grey Lady, and they have stopped saying it outdoors.',
      'I have hunted this down for forty years and I have seen her once. She was sitting on my own gatepost, looking in at the supper.',
      'They hang the skin in the church, because nobody can think where else would be respectful. That night people leave their shutters open, just to hear the owls.',
      [['The Grey Lady', 'mountainlion', 'one torn ear', 'She has never been hungry. That is what frightens the shepherds.', 'There is a ledge above you. There has been somebody on it for some time.']],
      [['The Bishop’s Saddle Bell', 'Silver, with a saint on it, and tooth marks on the saint.', 'The bishop wants his mule back. I have explained. He will settle for the bell.', 'Tooth marks and all. He will dine out on it for years. Here.']]],
    ['bandits', 'Cutter’s Ford', 'The Toll at Cutter’s Ford', 'Old Josse the Ferryman', 'out', 'The Old Customs House', ['The Customs House Cellars'],
      'There has never been a toll at Cutter’s Ford. Now there is, and a very polite young woman to collect it, and last week the carter who would not pay was found sitting upright on the ferry with his boots on the wrong feet.',
      'She took off her hat to me. She asked after my knees. Then she told me what my own ferry would cost me by the month. I want her out of that house.',
      'The ferryman runs the first boat across for nothing, and then the second, and then remembers himself and puts his hand out. Everybody cheers.',
      [['Jessamy Fair-Toll', 'duelist', 'a plum-colored coat', 'She was a customs clerk. The forms are all in order.', '“You will want a receipt,” says the young woman in the plum-colored coat, getting up, and she has two blades out before the chair has finished falling.']],
      [['The Ferryman’s Horn', 'A cow horn bound in copper, with a notch for every flood.', 'They took the old ferry horn. It is no use to anybody who is not a ferry.', 'Stand back, I am going to blow it. There. Well, it always did sound like that.']]],
    ['goblinoid', 'Pottersby', 'The Ladle War', 'Innkeeper Tam Barley', 'out', 'The Old Quarry', ['The Quarry Workings', 'The Great Kitchen'],
      'First the goblins took every spoon in Pottersby. Then the pans. Then the cook from the Blue Boar, who has sent word that she is being treated well and that they are out of salt.',
      'She writes a very good letter, my wife. She says the big one wants a wedding breakfast for two hundred. She does not say who is being married.',
      'The cook comes home on her own feet with a cartload of pans and the beginnings of a temper. She says the goblins were not bad boys, on the whole. She says the stove was excellent.',
      [['Sergeant Grikk', 'hobsergeant', 'a colander for a visor', 'He drilled them with broomsticks, and then with pikes, and they have stopped laughing at him.', '“Kitchen party, present ladles!” Nobody has ladles any more. They have axes.'],
        ['Ugmold the Host', 'orcchampion', 'an apron over the mail', 'He dined at a lord’s table once, under it, and has been planning the return invitation ever since.', 'A table forty feet long, laid for a feast, every spoon in the county shining on it. At the head Ugmold ties his apron, and looks to see whether you have brought anything.']],
      [['The Blue Boar Salt-Pig', 'A wooden salt-box in the shape of its name. Still half full.', 'If you find our salt-pig, it was my mother’s. It is blue. You will know it.', 'Half full! They were being careful with it. Do you know, I could almost like them for that.']]],
    ['swamp', 'Eelwater', 'The Reeds at Eelwater', 'Headwoman Nessa Weir', 'out', 'The Sunken Causeway', ['The Sunken Causeway', 'The Reed Temple'],
      'The river people and the reed people have kept the same truce since anyone’s grandmother. In spring the reed people stopped answering. In summer the eel-traps started coming up with boots in them.',
      'We had a word, us and them. You knock on a post, twice, and they knock back. I knocked all night. In the morning something knocked back three times.',
      'On the last evening somebody knocks twice on the landing post. Everybody looks at everybody. Then, out in the reeds, very shy, something knocks back.',
      [['Old Mudjaw', 'crocodile', 'a harpoon grown into the shoulder', 'The reed folk feed him first, so that he will still be there when they need him.', 'That is not a causeway stone. The causeway stones do not blink.'],
        ['Ssarith Three-Knock', 'lizardpriest', 'a necklace of door-knockers', 'She broke the truce because the water told her to. It was not the water.', 'She is standing waist-deep in the black pool with her back to you, knocking on the altar. Something under it is knocking back.']],
      [['The Truce Post', 'The carved top of a mooring post: two hands, clasped.', 'They sawed the top off the truce post. It has two hands on it, shaking. I would like it back up where people can see it.', 'Somebody hold the ladder. There. A bit to the left. There.']]],
    ['lycanthrope', 'Larkfold', 'The Harvest Moon at Larkfold', 'Father Odo Lamb', 'under', 'The Tithe Barn', ['Under the Tithe Barn', 'The Moon Cellar'],
      'Every harvest moon somebody in Larkfold is torn open in the stubble, and every morning after the whole village has breakfast together and counts. This year they counted, and there was one too many.',
      'I baptized every soul in this place. I stood in front of them on Sunday and I could not tell you which. Buy silver. Then go down, and see who looks up.',
      'At the next full moon they all sit up together in the tithe barn, with every lamp in the village lit, and nobody changes into anything. Around midnight somebody starts to sing.',
      [['Master Nibbs', 'wererat', 'a churchwarden’s chain', 'He takes the collection, and has been taking it for years.', 'The man at the ledger does not look up until he has finished the column. His ears have already turned toward you.'],
        ['Hob Garrow', 'werewolf', 'a farmer’s neckerchief', 'Best scythe in the county. He has tried, he says, to keep it to strangers.', '“I asked them to lock me in,” says Hob Garrow. “They said, Hob, don’t be daft.” The buttons are coming off his shirt, one at a time.']],
      [['The Harvest Cup', 'Pewter, two-handed, with every reaper’s name scratched round the foot.', 'The harvest cup has gone, and it has every name on it. I would like to see if any have been crossed out.', 'None crossed out. Three added. Well. That is worth knowing.']]],
    ['undead', 'Orrinsgate', 'The Sexton’s Third Door', 'Canon Philippa Thole', 'under', 'St. Orrin’s Lychgate', ['The Lower Churchyard', 'The Bell Crypt', 'Behind the Third Door'],
      'There are two doors in the crypt of St. Orrin’s. The sexton was found in front of the third.',
      'My predecessor left me a letter, to be opened if the bell rang by itself. It says, “Do not ring it back.” We rang it back. I am so sorry.',
      'The mason closes the third door with his own hands, and sets a stone in front of it, and on the stone he carves nothing at all, which everyone agrees is best.',
      [['The Sexton', 'barrowguard', 'a spade worn to a crescent', 'He was tidy in life. He has come back to finish the rows.', 'He has dug forty graves down here, all the same size, all open, and he looks at each of you in turn to see which is yours.'],
        ['Dame Hollis the Ringer', 'ghast', 'a bell-rope round the neck', 'She rang for weddings. Nobody has been able to get the rope off her.', 'The rope goes up into the dark. Every time she pulls on it, something above you breathes in.'],
        ['Sir Aumery the Unburied', 'graveknight', 'a broken lance through the breastplate', 'They built the door to keep him from coming home. He only ever wanted to come home.', 'He stands when you come in, as a knight should. He has been holding the door shut from this side, with his back, and now he has stopped.']],
      [['St. Orrin’s Clapper', 'The iron tongue of a bell, wrapped in an altar cloth.', 'Somebody must have given the bell its clapper back. We took it out for a reason. Bring it to me and I will lose it properly.', 'Into the river with it, tonight, and I shall not tell you which bridge.']]],
    ['goblinoid', 'Rookhithe', 'The Rattlebone Warrens', 'Captain Maud Sturrock', 'out', 'The Rattlebone Warrens', ['The Upper Warrens', 'The Drum Halls', 'The Chief’s Midden'],
      'Three tribes have stopped fighting each other, which has never happened before. Rookhithe is the only thing they can all see from the front door.',
      'I was a soldier and I know what a quiet hill means. It means somebody over there has learned to wait. Go and teach him something else.',
      'By midsummer the three tribes are at one another’s throats again, and the watch on the wall at Rookhithe listens to it of an evening, the way other towns listen to nightingales.',
      [['Nan Rattlebones', 'goblinwitch', 'a skirt of finger bones', 'She told the chief he would never be beaten by a soldier. She neglected to mention the rest of you.', '“There,” says the little old goblin to her bowl of bones, very pleased. “I said there would be people.”'],
        ['Urzog Red-Hand', 'orcshaman', 'one hand dyed to the elbow', 'Every drum in the hill beats to his heart. He has been practicing being angry.', 'The drums stop. In the quiet Urzog holds up his red hand and shuts it, and all the drummers reach for something else.'],
        ['Chief Mogg Twice-King', 'halfogre', 'two crowns, one on top of the other', 'He beat two kings in one afternoon, and wears both of them.', 'He has had a chair made of shields, and he has to get out of it sideways. He does not hurry. The crowns clink.']],
      [['The Rookhithe Colors', 'A blue flag with a black rook on it, stuffed down a drainpipe.', 'They got our colors off the gate. I know it is only a cloth. Bring me the cloth.', 'It wants washing. No. No, do you know, I do not think it does.']]],
    ['undead', 'Blackmere', 'The Ossuary of Blackmere', 'Prioress Agnes Loy', 'under', 'The Plague Chapel', ['The Plague Chapel', 'The Counting Galleries', 'The Choir of Teeth', 'The Drowned Stair', 'The Ossuary'],
      'In the plague year Blackmere put its dead in the quarry, nine thousand of them, and a clerk wrote down every name. Now somebody is calling the roll.',
      'They answer, you understand. He reads out a name and something down there says “Here.” Last night he started on the living.',
      'You leave the book open on the lectern at the last page, because it turns out there is a last page. In the morning the town goes down in its best clothes and reads the names aloud, all nine thousand, and nobody answers. It takes until dark.',
      [['Brother Tally', 'ghast', 'ink to the elbows', 'The clerk’s assistant. He was always hungry, even then.', 'He is checking skulls against a list, and licks his thumb to turn the page, and it is not a page.'],
        ['The Choirmistress', 'wight', 'a cracked bell worn as a crown', 'She was walled in with the choir, to keep them calm.', 'They have been arranged by height. She lifts one white hand for silence, and gets it, and then points at you for the solo.'],
        ['Captain Drown', 'graveknight', 'river weed in the visor', 'He held the stair against the sick, as ordered, until the water came up behind him.', 'Black water to the knee, and a man in armor standing in it like a post. The water does not move when he does.'],
        ['The Clerk of Blackmere', 'wraith', 'a ledger chained to the wrist', 'Nobody remembers his name. It is the only one he did not write down.', 'The lamp is burning and the pen is moving. There is a robe, and a sleeve, and no hand in the sleeve. It stops, and finds your place on the page.']],
      [['The First Ledger', 'The names begin in a good clear hand. By the middle they are only marks.', 'There were two ledgers. The first one is only names. I would like it for the church.', 'There is my grandmother’s mother. And her five. Thank you. I will sit with this a while.'],
        ['The Plague Doctor’s Case', 'Little drawers, all empty but one, and a dried rose in that one.', 'The doctor went down with them, at the end. He had a case of drawers. He was the only one who never locked his door.', 'A rose. He would have said it was for the smell.']]],

    /* ===== levels 5–8 ===== */
    ['vermin', 'Silkford', 'Mother Silk', 'Merchant Edwy Crane', 'under', 'The Silk Sheds', ['Under the Silk Sheds'],
      'The silk of Silkford has never been finer. The weavers will not say where they are getting it, and there are fewer weavers every week.',
      'I sold it. I sold forty bolts of it and I never asked. Then I found a buckle woven into one. It was my brother’s buckle.',
      'They burn the bolts in the square, all of them, and it takes a long time, because the stuff does not want to burn. After that Silkford goes back to wool, which itches, and nobody complains.',
      [['Mother Silk', 'broodmother', 'a back full of white eggs', 'She does not hunt. She accepts deliveries.', 'White sheets hang from the roof in perfect folds, hundreds of them, and behind the last one something very large is folding another.']],
      [['The Master Weaver’s Shuttle', 'Boxwood, worn to the shape of one hand.', 'Our master weaver had a boxwood shuttle. If you find it, I would like to give it to his girl.', 'She has the same hands. I will wait a year or two before I tell her where it was.']]],
    ['beasts', 'Harlfell', 'The Ghost of Harlfell', 'Headman Torvald Harl', 'out', 'The Bone Caves', ['The Bone Caves'],
      'It takes one from the village each winter, on the same night, and has done since before there was a village. This year it has not waited for winter.',
      'My grandfather left a lamb out for it. His grandfather left something else. I would rather not go back to the old way, so here is the purse.',
      'On the night, the whole village sits up with the doors unbarred. Nothing comes. Toward morning an old man goes out to the post where they used to tie the lamb, and pulls it up, and burns it for firewood.',
      [['The Ghost', 'sabretooth', 'ice in the fur', 'White, silent, and in no doubt whatever about who owns the valley.', 'Nothing moves in the cave, and nothing moves, and then a part of the ice opens its eyes.']],
      [['The Winter Bell', 'A sheep bell cast with a date three hundred years gone.', 'There was a bell on the first lamb. My family has always been ashamed about that lamb. I should like to bury the bell.', 'It still rings. Poor little thing. Excuse me a moment.']]],
    ['menagerie', 'Tarn Abbas', 'The Bull of Tarn Abbas', 'Gamekeeper Wat Ollery', 'under', 'The Duke’s Folly', ['The Under-Maze'],
      'The old duke built a maze under his garden and put something in the middle for his guests to find. The duke is dead, the garden is a sheep pasture, and the something has found the way out.',
      'We used to lower a cow on Thursdays. Nobody ever wrote down why. Then we got a sensible new steward.',
      'They fill in the shaft with the duke’s own statues, and plant a hedge over it, and children run about in that. There is nothing in the middle but a bench.',
      [['The Duke’s Bull', 'minotaur', 'a gilded ring and a broken horn', 'It was bred for a joke, and has been waiting a hundred years for somebody to laugh.', 'The passages all bend the same way, and at the middle there is a sunken court and a silk cushion, large, worn flat. It gets up off the cushion.']],
      [['The Duke’s Thread', 'A ball of scarlet silk on an ivory spindle.', 'There was a ball of red thread, for the guests. None of them ever brought it back. I suppose that tells you something.', 'There is a stain on the last yard. I shall just snip that off.']]],
    ['wizard', 'Inkerby', 'Corvane the Expelled', 'Widow Joan Tibb', 'out', 'Corvane’s Folly', ['The Folly'],
      'The college would not have him back, so he has built his own. There are eleven pupils. None of them applied.',
      'My Tom could not add up, and now he writes to say he has learned to be a door. He says it is very interesting. He says to use the knocker.',
      'It takes the college a fortnight to turn everybody back. Young Tom is a little stiff about the hinges, and cannot be made to stay shut, but his mother says he always was a talker.',
      [['Corvane the Expelled', 'battlemage', 'a scorched diploma pinned to the robe', 'He was right about the east wing. He would like that minuted.', 'He does not stop writing on the board. “Late,” says Corvane. “Sit anywhere.” All the chairs turn round to look at you.']],
      [['The College Register', 'Names in gold leaf. One has been scratched out so hard that the page is torn.', 'The college asks for its register. They are quite anxious about it. It seems it is not only a list.', 'They sent a man with gloves and a lead box for it. He thanked you from behind a door.']]],
    ['lycanthrope', 'Hogsback', 'The Hogsback Moon', 'Alderman Rafe Hogg', 'out', 'The Charcoal Pits', ['The Charcoal Pits', 'The Moon Stair'],
      'Hogsback married its daughters into the hill families, for peace. It was a good peace. Nobody thought to ask what the hill families were at the full moon.',
      'My girl writes that she is very happy, and that I must not come on the fourteenth. I have looked at the almanac. I would like somebody to go on the fourteenth.',
      'Some of the hill families come down in the spring, the ones who were never asked, and sit at the back of the church on the fourteenth with the doors locked and their hands held. It is not a cure. But there is a place to sit.',
      [['Big Hal Tusker', 'wereboar', 'gold caps on the tusks', 'Head of the family, and very proud of the ham.', '“Family only,” says Big Hal, and wipes his hands on the tablecloth, and there is a great deal more of him by the time he stands up.'],
        ['The Grandfather', 'loupgarou', 'a wedding suit two hundred years old', 'All the hill families are descended from him. He has been to every wedding.', 'The oldest thing in the room is sitting at the head of the stair in its good clothes. “Which of you,” it says, “is with the bride?”']],
      [['The Peace Ring', 'Two bands of iron twisted into one.', 'There was a ring made for the peace. Iron, both families’ iron. I would like to know if they still have it.', 'They kept it oiled. Well, there you are. People are not all one thing.']]],
    ['swamp', 'Sallowmere', 'Mother Sallow’s Water', 'Goodwife Elinor Marsh', 'out', 'The Sunk Village', ['The Sunk Village', 'Under the Mill'],
      'There was a village where the mere is. It is still there. On still days you can see the smoke from the chimneys, coming up through the water.',
      'My husband rowed out to look. He waved to me. He climbed over the side as if there were stairs.',
      'The mere goes down a foot a day, all that summer, and the roofs come up one by one, with the doors shut and the tables laid. By autumn there is somebody living in the mill again. She says that it is only a little damp.',
      [['Khesset Drowned-King', 'lizardking', 'a crown of pike jaws', 'He rents the upper street. He pays in husbands.', 'The main street, under a ceiling of green water, and a procession coming down it toward you, with a king in the middle and no music.'],
        ['Mother Sallow', 'boghag', 'pondweed to the waist', 'The village would not let her use the well. That was all it was, at the beginning.', '“Come in, come in, wipe your feet,” says the old woman by the millrace. “You’ll have had a wet walk.” There is a place laid for each of you, with your name on it.']],
      [['The Well-Bucket', 'Oak, iron-bound, with SALLOWMERE burned into the side.', 'They say it began over a well. If there is a bucket, bring me the bucket. I think somebody had better say sorry.', 'I took it out in the boat and let it down, full, and said what I had to say. I feel a fool. I also feel better.']]],
    ['frozen', 'Last Lantern', 'The Last Lantern Expedition', 'Quartermaster Ilse Brandt', 'out', 'The Blue Crevasse', ['The Blue Crevasse', 'The House of Drifts'],
      'Thirty went up to find the top of the glacier. They have come back. They stand outside the town at night in a row, and do not come in, and do not leave footprints.',
      'They are not hurting anyone. They only look at the windows. But the one at the end is my captain, and he is waiting for orders, and somebody up there is still giving them.',
      'You read them the order on the ice, the way she wrote it: stand down, well done, go home. One after another the lanterns go out. In the morning there are thirty sets of footprints, and they all lead up.',
      [['Captain Ferrow', 'frostwight', 'a compass frozen open', 'He got them to the top. It was the way down he had not planned.', 'He has pitched a tidy camp in the ice, and salutes you, and says in a perfectly ordinary voice that it will not be long now.'],
        ['Ysolt of the Drifts', 'snowwitch', 'icicles for rings', 'She was only lonely, and the mountain is a bad teacher.', 'A white house with white furniture, and thirty chairs, and a lady in one of them. “No, do sit,” she says. “I have been making such an effort.”']],
      [['The Expedition Journal', 'The last forty pages are the same sentence.', 'The captain kept a journal. I do not want to read it. I want to be the one who decides that nobody does.', 'Into the stove. There. It burns blue. Isn’t that strange.']]],
    ['giants', 'Broadstep', 'The Stairs of Broadstep', 'Bailiff Humphrey Stile', 'out', 'The Giant Stair', ['The First Stair', 'The Pantry', 'The High Hall'],
      'There are steps cut in the cliff above Broadstep, each one as high as a man. Everyone said they were very old. Then somebody swept them.',
      'They have been very civil. They take a cow, they leave a stone. We have got quite a wall. But last Tuesday they took a cow and the boy on it, and they left two stones.',
      'The boy is found in a cheese-loft the size of a church, fat as butter, and furious at being rescued. The wall is still there. It is a very good wall. People have started to lean on it.',
      [['The Blue Chamberlain', 'ogremagus', 'a chain of office', 'He does the accounts, and he has been cooking those too.', 'A blue man in a silk robe, ten feet tall, looks at you over his spectacles and marks something down. “And these are from the village?” he says. “Put them with the turnips.”'],
        ['Grum-and-Moll', 'ettin', 'two hats', 'They have not agreed about anything in thirty years, except lunch.', '“Burglars,” says the left head. “Guests,” says the right. They look at each other for the first time in a year, and pick up a club apiece.'],
        ['Thudd Stepmaker', 'hillgiant', 'a mason’s apron', 'He cut the stairs himself, one every spring, and he is nearly at the bottom.', 'There is a chisel as long as a boat, and behind it a giant in an apron, considering the place where the next step ought to go. You are standing on it.']],
      [['The Boy’s Whistle', 'Elder wood, two notes, one of them flat.', 'The lad had a whistle. His mother thinks that if you blow it he will come.', 'She blew it in the yard. He came out shouting that he was busy. I have never seen anyone cry like that and laugh at once.']]],
    ['demons', 'Penitence', 'The Wells of Penitence', 'Prior Anselm Gray', 'under', 'The Confessors’ Well', ['The First Well', 'The Second Well', 'The Dry Well'],
      'Pilgrims come to Penitence to drop their sins down the well. It is very deep and very old, and after six hundred years something at the bottom has had enough to eat.',
      'I have leaned over that well every morning of my life and told it things. This morning it told me some back. In my voice.',
      'They put a roof on the well, and a lock on the roof, and the pilgrims come anyway. Nowadays they tell it to each other, over soup. It seems to do as well.',
      [['Whisperkin', 'gutterfiend', 'a mouth in each palm', 'It began as somebody’s small lie about a horse.', 'It is squatting under the drip with its hands cupped, catching words. It has been doing you, and it is quite good.'],
        ['The Echo', 'apefiend', 'eyes that arrive a moment after the face', 'A crime of passion, the brothers think, from about the second century.', 'Something in the dark says, in your own voice, exactly what you were about to say. Then it is behind you.'],
        ['Old Regret', 'carrionfiend', 'feathers like burned paper', 'It has eaten every sorry ever dropped down there, and hardly one of them was meant.', 'It is huge, and sodden, and dancing, very slowly, with its eyes shut, to something a long way up that might be bells.']],
      [['The Abbot’s Confession', 'A clay tablet, sealed with lead. It is heavier than clay.', 'There is one confession the brothers want back unread. It belonged to the abbot who dug the well. We have argued about it for six hundred years.', 'Unopened. Good. We voted, you know. It was very close.']]],
    ['dragon', 'Cinderford', 'The Hoard of Cinderwing', 'Burgess Colm Ashby', 'out', 'The Smoking Stair', ['The Smoking Stair', 'The Hatchery', 'The Wyvern Loft', 'The Oath Hall', 'Cinderwing’s Bed'],
      'Every noble house in the valley has a daughter in the dragon’s service. They send back very good wages. They do not send back the daughters.',
      'I had a letter. It says she has taken an oath and is perfectly content and I am not to worry, and it is her handwriting. It is only that she never in her life could spell content.',
      'The mountain smokes for a week and then leaves off. Cinderford divides the hoard by lot, and for one whole afternoon everybody in the valley is rich, and by evening they are quarreling about the price of a goose. It is wonderful to hear.',
      [['The Hatchmaster', 'drakeguard', 'an egg in a sling across the chest', 'He turns them every four hours. He has not slept through since the spring.', '“Hush,” hisses the thing in the leather apron. Behind him eleven eggs are rocking, gently, in the warm sand.'],
        ['Skathe', 'wyvern', 'a falcon’s hood, thrown back', 'She will only come to the one whistle, and her handler has swallowed it.', 'The roof is open to the sky, and the roof is occupied.'],
        ['Dame Verrault the Sworn', 'scaledknight', 'a red scale riveted over the heart', 'She came to kill it, nine years ago. It asked her what she was paid.', 'Her visor is up. She looks at you the way people look at old letters. “I took that road as well,” says Dame Verrault. Then the visor comes down.'],
        ['Cinderwing', 'youngred', 'a collar of melted crowns', 'Young, vain, and growing at the rate of a village a month.', 'Gold runs downhill like gravel, and goes on running, because the hill is getting up.']],
      [['The Valley Charter', 'Vellum, singed, with nine seals. One of them is a claw.', 'There is a charter. Our grandfathers signed it. If it says what I think it says, I want to see it burned.', 'It says exactly what I thought. Hand me the candle.'],
        ['The Goose-Girl’s Shoe', 'One wooden shoe, very small, kept among the crowns.', 'My sister went the first year. She kept geese. She would have been nobody, to them. She had wooden shoes.', 'She must have put it there herself. In the middle of all that. So that somebody would know.']]],

    /* ===== levels 9–12 ===== */
    ['beasts', 'Tuskholm', 'Old Broken-Tusk', 'Councilor Britta Woolgar', 'out', 'The Bull’s Winter Hall', ['The Bull’s Winter Hall'],
      'The herd comes through Tuskholm every autumn, by a road older than the town. The town has always opened its gates and stood well back. This year the old bull stopped in the market, and looked round, and stayed angry.',
      'We built a wool-hall on the road. It was only the edge of the road. I was on the council. I voted for it.',
      'They pull the wool-hall down and leave the road wide. In the autumn the herd goes through at dusk, very slowly, and a young bull stops in the market, and looks round, and goes on.',
      [['Old Broken-Tusk', 'mammoth', 'one tusk snapped short and capped with ice', 'He has buried his whole generation, and visits them.', 'A hall of ribs, each one taller than a door. In the middle he is standing quite still with his trunk on a skull, and he does not want company.']],
      [['The Drover’s Map', 'Birch bark, burned with a hot wire. The town is not on it.', 'The first drovers had a map of the herd road. If we had read it we would not have put a wall across it.', 'There is the road. There is us, look, where it says Keep Off.']]],
    ['swamp', 'Low Marrow', 'The Voice at Low Marrow', 'Old Hannah Leat', 'under', 'The Eel Cellars', ['The Drowned Cellars'],
      'In Low Marrow they have all had the same dream, and it was a very good one. They have begun digging where it told them to.',
      'I am not digging. I am deaf, you see. I watch them go down with their shovels, smiling, all in step, and I would give a great deal to know what they can hear.',
      'They come up one at a time, blinking, with mud to the elbows, and look at their hands. Nobody can remember the tune. An old deaf woman makes forty cups of tea.',
      [['The Voice', 'deepdreamer', 'three red eyes, one above the other', 'It was here before the sea left. It has been asking the sea to come back.', 'The water is as clear as air and goes down a very long way. Partway down, three eyes open, one above another. You have had this dream.']],
      [['The Deaf Woman’s Slate', 'A child’s slate. It says WHAT DOES IT SAY, over and over, worn into the stone.', 'I wrote to it, on a slate, and let it down on a string. I would like to know if it wrote back.', 'It did. One word. No, I do not think I will tell you.']]],
    ['elemental', 'Kilnhaven', 'The Brass Guest', 'Guildmaster Potto Clay', 'under', 'The Great Kiln', ['Under the Great Kiln'],
      'A potter in Kilnhaven dug up a brass bottle and rubbed it clean, which is what anybody would have done. He had three wishes. He has one left, and the town would like a word with him about the other two.',
      'He wished never to be cold again. Well, he is not. None of us are. The candles have run off the table and it is the middle of winter.',
      'The last wish, it turns out, was for somebody like you. The snow comes in all at once, that evening, through every open window, and people stand in it in their shirts with their mouths open.',
      [['Azharan, the Brass Guest', 'efreeti', 'a stopper on a chain round his neck', 'A thousand years in a bottle, and he counted.', '“I have done nothing,” says the burning man, very reasonably, “that I was not asked to.” Then he sees what you have in your hands, and smiles, and gets up.']],
      [['The Brass Bottle', 'Empty. The stopper is bent, from the inside.', 'Bring me the bottle. I do not want it rubbed. I want it at the bottom of the harbor with something heavy in it.', 'I have had it filled with lead. Nobody is to rub the lead, either.']]],
    ['menagerie', 'Ambrose Park', 'Sir Ambrose’s Last Acquisition', 'Under-Keeper Silas Moth', 'under', 'The Heated Stables', ['The Lower Menagerie'],
      'Sir Ambrose collected beasts, one of each. The catalogue runs to four hundred pages and breaks off in the middle of a word.',
      'I was his under-keeper. The word is Chim. I told him it was not a matter of three separate cages.',
      'The heirs sell what can be sold, and let go what can be let go. The under-keeper keeps one small owl. He says that it is for the company. It has, if you look closely, a good many teeth.',
      [['The Last Acquisition', 'chimera', 'a brass label riveted to one ear', 'Number 412. The goat does the planning.', 'Three bowls, three collars, three name-plates. One animal. It has broken into the tack room and is eating Sir Ambrose’s saddle, two heads at a time, while the third one looks at you.']],
      [['The Unfinished Catalogue', 'Four hundred pages of excellent engravings and one blot.', 'The family wants the catalogue. There is a good deal of money in it, if somebody can finish the last entry.', 'I have written in the end of the word. It seemed only right. He did love a complete set.']]],
    ['underdark', 'Deepwell', 'The Road Under Deepwell', 'Water-Bailiff Edda Sluice', 'under', 'The Dry Shaft', ['The Toll Galleries', 'The Lightless Market'],
      'When the well went dry they sent a man down to dig. He broke through into a street. It had lamps, and a gutter, and somebody was sweeping it.',
      'They sent up a bill. For the water. Eleven hundred years of it. It is itemized.',
      'There is water in the well again, cold and tasting faintly of pennies. They have put an iron grating over it. Now and then a very small coin comes up in the bucket, and they put it in a jar, in case.',
      [['Thane Ulfgrim Paid-in-Full', 'greythane', 'a ledger at his belt in place of a purse', 'He has never forgiven a debt or, as far as anyone knows, a remark.', '“Deepwell,” says the grey thane, running his thumb down the column. “Here we are. Arrears.” He shuts the book, and the whole gallery stands up.'],
        ['Matron Vaeleth', 'darkelfpriestess', 'silver bells that do not ring', 'She owns the water, the market and her daughters, and would sell any of them.', 'She has a little table and a little silver teapot, and a whip laid beside the sugar. “You are the ones who came about the bill,” says Matron Vaeleth. “How refreshing.”']],
      [['The First Bucket', 'A leather bucket, stiff as wood, from the day the well was dug.', 'They say the man who dug our well made a bargain, and left his bucket as a pledge. If we had the bucket, we would not owe.', 'That is our mark on it. Paid. Write that down, somebody. Paid.']]],
    ['devils', 'Waxham', 'The Small Print at Waxham', 'Mayor Crispin Dole', 'under', 'The Notary’s House', ['The Waiting Room', 'The Signing Floor'],
      'Everybody in Waxham is doing very well. The harvest, the babies, the card games. It is only when you ask them to sign the visitors’ book that they go pale.',
      'It was a very short contract. I read all of it. I have since learned that there was writing on the edge of the paper.',
      'The contracts go up all together, four hundred of them, with a noise like somebody tearing a very long sheet. That year the harvest is middling, and there is colic, and old Perrin loses nine hands running and has never been so happy.',
      [['The Usher', 'chaindevil', 'a chain for every appointment', 'It has been asked to keep people waiting, and it is good at its work.', 'A room with chairs round the walls and someone sitting in every chair, and they are all chained, and there are some chairs left.'],
        ['The Assessor', 'icedevil', 'a stamp where one hand should be', 'It does not hate you. It has merely arrived at a figure.', 'A high desk made of ice. It goes on writing for some time. “You will find,” says the Assessor, not looking up, “that you have already agreed to this.”']],
      [['The Pen', 'A steel nib, always wet. It is not ink.', 'There was one pen. We all used the same pen. I would like to see it broken.', 'Give it here. There. It squealed. Did you hear it squeal? Good.']]],
    ['giants', 'Highcroft', 'The Game on Highcroft Ridge', 'Vicar Honoria Peale', 'out', 'The Skittle Field', ['The Gaming Floor', 'The Hall of Long Arms'],
      'On summer evenings the giants on the ridge play skittles. It used to look like weather. This year they have run out of skittles and begun on the church.',
      'They came down very politely to ask if the steeple was being used. I said, on Sundays. They said they would have it back by Sunday.',
      'The steeple is found in a meadow two miles off, hardly chipped, and it takes sixty oxen to bring it home. It leans a little now. On summer evenings the whole of Highcroft sits out under it and listens to nothing at all.',
      [['One-Eyed Barnaby', 'cyclops', 'a monocle made from a ship’s lantern', 'He never misses to the left.', 'He has a row of boulders laid out in order of size and is holding one up to the light, to see how it will run.'],
        ['Old Father Scree', 'stonegiant', 'lichen to the shoulders', 'He remembers when the ridge was flat. He thinks that it was better.', 'You took him for the end wall. He has been leaning there for some time, watching the game. “Noisy,” he says, of you, and reaches up for a piece of the roof.']],
      [['The Weathercock', 'A copper cockerel, bent at the neck, looking surprised.', 'If the steeple is gone, it is gone. But the weathercock was my father’s work, and he was very proud of the tail.', 'Look at that tail. He did every feather. The neck will straighten.']]],
    ['undead', 'Vesper', 'The Long Supper at Vesper', 'Goodman Piers Hathersage', 'under', 'The Count’s Cellars', ['The Servants’ Hall', 'The Cold Gallery', 'The Count’s Table'],
      'The Count of Vesper gives a dinner every night. The invitations are very beautiful, and nobody has ever been known to refuse one, or to describe the meal.',
      'He came to my daughter’s wedding. He danced with her. He was charming. In the morning she had forgotten my name, and today there is a card on the mat with hers on it.',
      'They open all the shutters of the great house, one after another, and the sun goes down the length of that table for the first time in two hundred years. It is a very fine table. There was never anything on it but the one glass.',
      [['Abbot Fennimore', 'ghost', 'a napkin tucked in his collar', 'He came to say grace, and was asked to stay.', 'A fat sad ghost at the end of the servants’ table. “I did say it,” he tells you. “I said it and said it.” The cold comes off him like a draft under a door.'],
        ['Sir Corvath the Footman', 'blackknight', 'white gloves over the gauntlets', 'He swore to serve the house, whatever came of it. This is what came of it.', 'He takes your names at the gallery door, gravely, and announces them to the empty hall. Then he draws, because you are not on the list.'],
        ['Count Aldemar', 'vampire', 'a flower in his buttonhole, dead since the last reign', 'He has excellent manners and has kept them much longer than was natural.', 'Twenty chairs, twenty candles, one glass. “At last,” says Count Aldemar, rising, and he really is so pleased. “I had almost given up on the soup.”']],
      [['The Guest Book', 'Two hundred years of signatures, and no one has written anything under Remarks.', 'He makes them sign a book. I would like to know whose names are in it. I think a lot of people would.', 'There must be a thousand. We will have to send letters. I suppose that is what I am for, now.']]],
    ['dragon', 'Glasswater', 'Three Dragons of Glasswater', 'Harbormaster Linnea Frith', 'out', 'The Mirror Caves', ['The Mirror Caves', 'The Counting Bed', 'The White Gallery'],
      'Three dragons have taken one mountain and divided it into floors. They do not care for one another. The town of Glasswater is on the shared side, like a staircase.',
      'The blue one wants singers. The red one wants gold. The white one has not said. We get on with the first two. It is the third one we send people to ask.',
      'The mountain is quiet on every floor. In the spring a singer comes down, hoarse, with a hundred others behind her, and the town stands in the road and is sung to, very badly, until it gets dark.',
      [['Aurumel the Listener', 'youngblue', 'a cage of songbirds hung from one horn', 'It keeps a choir. It has never once clapped.', 'The cavern hums. A hundred voices are holding one note, and above them on a shelf of glass the blue dragon has its eyes shut, and lifts a claw at you to wait.'],
        ['Brannigar Coin-Belly', 'youngred', 'coins stuck between the scales', 'It counts by lying down.', 'It has rolled in its money until it glitters like a fish. “Mine,” says Brannigar, before you have said anything at all.'],
        ['Hushmere', 'whitedragon', 'eyes frosted over', 'It has arranged its visitors by the expressions on their faces.', 'They are all here, in the ice, in rows: the ones who were sent to ask. There is a space at the end of the front row. Hushmere is looking at your face, and trying to decide.']],
      [['The Singer’s Comb', 'Horn, with a verse scratched along the back.', 'My sister was the first one it took. She never went anywhere without her comb. She sang while she used it. It drove us all mad.', 'That is the verse. That is the very one. Oh, I hated that song.']]],
    ['demons', 'Saint Morrow', 'The Tower That Goes Down', 'Dean Lucian Quill', 'under', 'The Fallen Spire', ['The Belfry', 'The Upside-Down Nave', 'The Red Refectory', 'The Unmaking Floor', 'The Bottom of the Tower'],
      'The spire of Saint Morrow fell in one night, and did not land. It is still falling. You can go in at the top and walk down.',
      'The bell is still ringing. That is how we know how far it has got. It is fainter every night, and last night, I could swear to you, something rang back.',
      'When the last of them is gone the tower stops, with a jolt that is felt in three counties. It is a hole now, very deep, with a stair in it and daylight at the top. Saint Morrow has put a rail round it and a box for donations.',
      [['The Verger', 'clawfiend', 'a ring of keys through one claw', 'It has the keys to everything, and has had them since before there were doors.', 'The pews are on the ceiling. It is going along them with a snuffer in one hand, putting the candles out, and it has three more arms, and none of them is busy.'],
        ['Sister Six-Blades', 'bladefiend', 'a wimple of black iron', 'She is said to have been a very good cook.', 'A long red room with a long red table. She uncoils from the far end of it, and lays for you: knife, knife, knife, knife, knife, knife.'],
        ['What the Choir Was', 'chaosspawn', 'too many wings, none of them finished', 'It was going to be something wonderful, and somebody lost their place.', 'It has a face when you are not looking at it. It has a great many when you are. It is trying to say good evening.'],
        ['Morrow’s Shadow', 'flametyrant', 'a bell for a crown', 'The saint cast it out. He never did say where.', 'At the bottom of the tower there is a bell the size of a house, and something black is standing inside it, up to the waist in fire. It puts out one hand, and stops the ringing.', { hd: 13, thac0: 7, traits: { need: 1, magicResist: 45 }, cast: { lvl: 11, type: 'M', list: { fear: 1, dispel: 1, fireball: 1 } } }]],
      [['The Saint’s Left Hand', 'Silver, hollow, with the first two fingers raised.', 'We have his right hand in the treasury. It is holding up two fingers. We have always wondered what the left one was doing.', 'Two as well. So that is four. Or a blessing. The brothers are going to argue about this for a century.'],
        ['The Builder’s Plumb Line', 'Lead, on a silk cord. It hangs a little to one side.', 'The builder swore to his last breath that the tower was straight. He had a plumb line. I would like to clear his name.', 'Not one hair off. It was the world that was leaning. I shall have that put on his stone.']]],

    /* ===== levels 13–16 ===== */
    ['beasts', 'Hobsvale', 'The Thunder at Hobsvale', 'Farmer Ned Hobb', 'out', 'The Old Valley', ['The Fern Caverns'],
      'There is a valley behind the valley, where it never got round to being winter. The wall of rock between came down in the spring. Hobsvale has lost its cattle, its bull, and the barn they were in.',
      'It looked in at my window. One eye. It was as big as the window. I have been a brave man all my life and I got under the bed.',
      'They find the egg a month later, as big as a font, quite cold. The council votes on it. It is in the church now, with a rope round it, and on cold nights somebody always seems to have left a blanket over it.',
      [['The Thunder', 'tyrantlizard', 'a collar of old scars', 'It has been king of that valley since before there was anyone to call it one.', 'The puddles at your feet shiver, and are still, and shiver. Then the ferns open, a good deal higher up than you were looking.']],
      [['The Barn Latch', 'Iron, bent double by something that was not trying.', 'I would like the latch off my barn. I know that is foolish. It is only that I made it.', 'Look at that. Bent like a hairpin. I shall hang it over the new one. As a warning to latches.']]],
    ['elemental', 'Stillharbor', 'The Storm That Stayed', 'Keeper Abel Marrack', 'out', 'The Broken Light', ['Under the Lighthouse'],
      'The storm came in on a Tuesday, eleven years ago, and has not gone. It goes round and round the lighthouse. It has, the fishermen say, the sound of somebody looking for something.',
      'I had the light lit, I swear to you, and I saw the ship, and she struck all the same. There was a woman on the deck with her arms up. The storm was hers. Nobody ever told it that she was dead.',
      'The wind drops at four in the afternoon. People come out of their houses and stand on the quay and do not know what to do with their hats. The sea is quite flat, and very blue, and a long way off there is another sail.',
      [['The Storm That Stayed', 'tempest', 'a woman’s blue scarf, going round and round in it', 'It was a sailor’s luck once, and obeyed her. It is still waiting to be told.', 'The stair ends in the open air, under the ground, where there should not be any. Round and round the old lamp goes the whole of that Tuesday.']],
      [['The Ship’s Bell', 'Bronze, green, marked CONSTANCE.', 'I have had her name on my mind for eleven years. If you find the bell, do not ring it in there.', 'Constance. I shall ring it once, at four, and then I think I shall move inland.']]],
    ['menagerie', 'Amberley', 'The Question at Amberley', 'Goodwife Sabine Orrery', 'out', 'The Sand House', ['The Sand House'],
      'It sits across the only road to Amberley and asks one question. Nobody who got it wrong has come back, and nobody who got it right will say what it was.',
      'My husband got it right. He came home and sat down, and he has not said one word since. I would like to hear the thing myself. After that I would like it dead.',
      'With its last breath it tells you the answer. You look at one another. You agree, on the road back, not to mention it, and you never do; but for years afterward, now and then, one of you will be looking at the fire, and laugh.',
      [['The Question', 'sphinx', 'a gilded collar with the answer on the inside', 'She knows that you do not know. It is all the company she has.', '“Good evening,” says the Question. “I will only ask this once.” And she asks it, and the worst of it is that you nearly know.']],
      [['The Silent Man’s Hat', 'A good brown felt. He put it down to think, and forgot it.', 'He left his hat. He was so careful of that hat. He will not say so, but I have seen him feel for it.', 'He put it on. He went out and looked at the beans. He said, “Dry.” One word! I could have kissed you.']]],
    ['frozen', 'Whitemarch', 'The Glacier’s Son', 'Stonewarden Inga Fell', 'out', 'The Ice Door', ['Inside the Glacier'],
      'The glacier moves a yard a year. Since midwinter it has moved nine miles, and it has hands.',
      'We are a sensible people. We do not say it is coming for anything. But we built the town from stone we cut out of it, four hundred years ago, and it stops each night and feels about in the snow, as if it were counting.',
      'It stops a mile short of the wall, and by summer it has gone to a lake, so clear that you can see the pebbles. At the bottom there is a great rough shape, lying down. The children say it looks comfortable.',
      [['The Glacier’s Son', 'icecolossus', 'a town’s worth of cut marks down one side', 'Something was quarried out of it once. It would like it back.', 'The wall of ice has a flaw in it, shaped like a man. The flaw takes a step.']],
      [['The First Stone', 'A squared block no bigger than a loaf. It never quite melts.', 'There was a first stone cut. The mason carried it back and left it up there, out of manners. If we could show that, I think I would sleep.', 'He said sorry. Look, he cut it right into the face. Four hundred years ago. It just could not read.']]],
    ['wizard', 'Ismerholt', 'Ismere the Uninterrupted', 'Schoolmistress Dilys Ward', 'out', 'The Tower of Ismere', ['The Lower Library', 'The Upper Study'],
      'There is a notice on the tower at Ismerholt. It says DO NOT DISTURB. It was put up in the reign of the last king but four, and for nine miles round nothing has been disturbed. The birds are still in the air.',
      'My grandmother went up to ask about a noise. I can see her from the lane. She has her hand up to knock. She is younger than I am.',
      'All at once, for nine miles round, everything goes on. Nine miles of birds. An old, old woman finishes knocking on a door, looks at her hand, and turns round to find a whole family she has never met, all talking at once.',
      [['Doctor Pell, Her Secretary', 'conjurer', 'a quill behind each ear', 'He has been told to say that she is out. He has been saying it for a hundred and ten years.', '“She is not at home,” says Doctor Pell, shutting a door behind him that was a wall, “to anyone,” and the circle under your feet lights up.'],
        ['Ismere the Uninterrupted', 'archmage', 'a candle that has not burned down', 'She is on the last line. She has been on the last line for some time.', 'She holds up one finger, without turning her head. It is clearly the finger she has been holding up since the last king but four. Then, very slowly, she puts down the pen.']],
      [['The Notice', 'Brass, four screws. DO NOT DISTURB.', 'I want that notice. I want it for our bedroom door. I have seven children.', 'I put it up. They came straight in to ask what it said.']]],
    ['underdark', 'Nethergate', 'Eleven Eyes Under Nethergate', 'Gate-Captain Roderic Stane', 'under', 'The Iron Gate', ['The Spider Stair', 'The Gallery of Regards'],
      'Nethergate guards a gate that nobody has come out of in three hundred years. On the first of the month somebody knocked, and asked, in good plain speech, to be protected from what was behind them.',
      'You will understand my position. I have kept that gate all my life against the dark elves. I have now got nineteen of them in my guardroom, crying.',
      'The gate stands open for the whole of one day. Then both sides shut it together, very politely, and this time there is a bolt on each side, and somebody to talk to through the keyhole.',
      [['Lady Ilvaine, Last of Her House', 'darkelfpriestess', 'a small extra eye in the forehead', 'There were forty in her house. She chose to be the one who was useful.', 'She does not turn round. “It sees you,” she says. “It sees through me. That is all I am for.” When she does turn there is a small extra eye, open, in the middle of her forehead.'],
        ['The Regard', 'manyeyedorb', 'eleven stalks, one of them blind', 'It believes that a thing it is not looking at does not exist, and it is trying to be fair to everybody.', 'The gallery is lined with statues, all shielding their faces. At the end of it the dark has a great many eyes, and one by one they finish with what they were doing and come round to you.']],
      [['The Gate-Captain’s Eye', 'Glass, blue, and quite unable to see.', 'The captain before me had a glass eye. He swore that it was the reason he got out alive. He went back for his sergeant, the second time.', 'He always said he would leave it to me. I told him I had no use for it. Do you know, I think I might.']]],
    ['demons', 'Red Vigil', 'The Red Vigil', 'Sir Lambert of the Vigil', 'under', 'The Vigil Keep', ['The Broken Wards', 'The Burning Court'],
      'For four hundred years the knights of the Red Vigil have stood in a ring, day and night, hands joined, around a hole in the floor. Last month there was a wedding, and somebody let go.',
      'It was me. My brother was being married. It was a quarter of an hour. I thought, what could happen in a quarter of an hour.',
      'They take hands again, what is left of them, and stand, out of habit, round nothing at all. After a while the youngest of them starts to giggle. After a while they all let go.',
      [['Lady Threnody', 'bladefiend', 'six wedding rings', 'One from each of the knights who held on longest.', 'She has set out the wedding breakfast just as it was, and all the guests. She claps six hands for quiet. “Speeches,” says Lady Threnody.'],
        ['The Quarter-Hour', 'flametyrant', 'a broken hourglass on a chain', 'It waited four hundred years for fifteen minutes. It has not wasted any.', 'The hole in the floor is the only light. It climbs out of it, hand over hand, as though up a rope of fire, and stretches, and looks round the ring for the gap. The gap is you.']],
      [['The Groom’s Glove', 'White kid, with a scorch in the shape of a hand.', 'My brother had on white gloves. He did not let go. He never let go of anybody. If there is a glove I would like to have it.', 'That is the print of my hand. That is where I was holding it. Thank you. I will be all right in a minute.']]],
    ['giants', 'Jarlsfall', 'The Cloud Stair', 'Jarl Sigrun Ironpenny', 'out', 'The Foot of the Cloud Stair', ['The Frost Hall', 'The Forge Hall', 'The Hall Above the Weather'],
      'The giants have had a war, and finished it, and had a feast. Now they are bored. A frost giant, a fire giant and a cloud giant have wagered on which of them can flatten the most towns by midsummer, and Jarlsfall is worth double.',
      'They sent a herald. He was quite apologetic. He read us the odds. We are at seven to two.',
      'Jarlsfall has put the scoreboard up in the market. It is forty feet tall and made of slate, and they keep the price of turnips on it. The last column, in a different hand, says PAID.',
      [['Hrodvar Ninefold', 'frostgiant', 'nine icicles in his beard, one for each town', 'He names the icicles after the towns. The children help.', 'He is asleep at a table as long as a street, with his cheek in the ale. One eye opens. “Jarlsfall?” says Hrodvar, and begins, hopefully, to grin.'],
        ['Sootmother Angrit', 'firegiant', 'a crown of horseshoes', 'She does not care about the wager. She has not been able to turn down work since she was a girl.', 'The hammer does not stop for you. It lands, and lands, and then she holds up what she has been making, glowing, to see how it looks against you.'],
        ['Lord Aurelian of the High Table', 'cloudgiant', 'a cape made out of somebody’s sails', 'It was his idea. He finds that he is rarely thanked.', 'A hall with no walls, and weather going by underneath. He sets down a very small silver town beside eight others. “I do hope,” says Lord Aurelian, “that you have not come about the rules.”']],
      [['The Betting Slate', 'As big as a tea-tray, with the odds chalked on it.', 'I want to see that slate. My mother bet on us, you know. She put her ring on it. Seven to two.', 'Here she is. One ring. Paid out, by rights. I shall tell her that she is owed three and a half, and watch her face.']]],
    ['devils', 'Gallowmont', 'The Assize Below Gallowmont', 'Magistrate Cordelia Assheton', 'under', 'The Old Courthouse', ['The Cells', 'The Kennel Stair', 'The High Bench'],
      'Gallowmont hanged an innocent man. It was eighty years ago, and everybody who knew is dead. The court has been reconvened to hear the appeal, and is calling the grandchildren.',
      'I got my summons on Monday, very properly served. I have read the old case. We have not got a leg to stand on.',
      'The stone is set up outside the courthouse, where the gallows was. It has the man’s name on it, and the word Innocent, and under that, smaller, all of theirs. Nobody asked them to. It took three meetings.',
      [['The Bailiff Below', 'icedevil', 'a writ nailed to the breastplate', 'It has never lost a prisoner. It has sometimes lost count.', '“All rise,” says the Bailiff. Everyone in the cells is already standing. They have not been allowed to do anything else.'],
        ['The Dog on the Stair', 'gatehound', 'three collars, and GUILTY on every one', 'One head for the witnesses, one for the jury, and one for luck.', 'Three heads lie on three paws on the landing, asleep. One opens an eye, and nudges the next.'],
        ['His Honor Below', 'pitlord', 'a full-bottomed wig of smoke', 'He was the only one who read the evidence at the time. He enjoyed it very much.', '“Grandchildren of the jury,” says the thing on the bench, looking over its spectacles, and everything behind it is wings. “How very good of you to be represented.”']],
      [['The Black Cap', 'A square of black silk, much folded.', 'There was a black cap. My grandfather wore it. I want it out of that place, and I want it burned, and I want to do it myself.', 'It would not catch. I have sewn it into a pincushion. My wife says that is worse, for it.']]],
    ['dragon', 'Four Kings', 'The Parliament of Scales', 'Lord Secretary Hugh Montfort', 'out', 'The Speaker’s Stair', ['The Lobby', 'The White Bench', 'The Black Bench', 'The Green Bench', 'The Speaker’s Chair'],
      'Four dragons who loathe each other have met, for the first time in a thousand years, to discuss a matter of common concern. The matter is people.',
      'They let us send an observer. He came back with the minutes. There is a motion before the house. It is quite short. It has been carried, and they are only arguing now about who gets the coast.',
      'The motion, it is found, cannot be put into effect, the house being short of a quorum. At Four Kings they have kept the minute-book. It is read aloud every year on the day, and at the end everyone says “The noes have it,” and goes in to dinner.',
      [['The Member for the Ice', 'whitedragon', 'a face powdered with frost', 'It seconds things. It has not had an idea since the glaciers.', 'It is asleep. It has been asleep for most of the session. The cold rolls down off it in waves, and somebody’s notes are frozen to the floor.'],
        ['The Member for the Mire', 'blackdragon', 'one horn hung with drowned lamps', 'It is against everything, and patiently.', 'The bench is under water, and so is the Member. Only the eyes are above it. “Point of order,” they say.'],
        ['The Member for the Wood', 'greendragon', 'ivy grown up one side', 'It has told the exact truth to each of the others, separately.', '“I am so glad you have come,” says the Member for the Wood, and moves over, to make room. “I was the one who voted against.” It is perfectly true.'],
        ['Madam Speaker', 'bluedragon', 'a mace of fused glass', 'She had the motion drafted before she sent the invitations.', 'A hall like the inside of a bell, and sand on the floor, turned to glass where she has had to call for order. “The house,” says Madam Speaker, “does not recognize you,” and the air goes tight.']],
      [['The Minute-Book', 'A folio in four different claws. The last entry reads: CARRIED.', 'I want those minutes. If we get through this, I want it written down that they meant it, and who voted.', 'There. It is all in here. The green one abstained. It says so in red.'],
        ['The Observer’s Spectacles', 'One lens cracked. He could not see without them.', 'Our observer got home without his spectacles. He says he is glad. He says that he will wait a while before he looks at anything.', 'He has put them on. He has gone to the window. I think he is just looking at the road.']]],

    /* ===== levels 17–20 ===== */
    ['giants', 'Thunder Reach', 'The Grief of Ysanthe', 'Boatwright Denzil Carne', 'out', 'The Sea Stair', ['The Drowned Hall'],
      'It has rained on Thunder Reach for two hundred days. The river is in the streets, and the sea is in the river. High up in the cloud, if you listen, somebody is crying.',
      'She had a son. He came down to look at our boats. He was only the height of a mast. Some of the lads had harpoons, and had never seen one, and were frightened. I was one of the lads.',
      'On the two hundred and first day there is a hole in the cloud the size of a coin, and then of a field. They have built him a stone, out on the point, as tall as a mast. Every boat that goes out lowers its flag to it. It still rains there, sometimes, just on the stone.',
      [['Ysanthe', 'stormgiant', 'a toy boat on a cord at her neck', 'She used to make the good weather for the whole coast. It was a hobby.', 'The hall is full of little boats, hundreds of them, very carefully made. She has one in her lap. She looks at your hands, to see what you are carrying, and the sky comes into the room.']],
      [['The Smallest Harpoon', 'Rusty. Somebody has tried to file the barb off.', 'It was mine. I threw it in after. If it has come back up to her, she ought not to have to look at it.', 'I have taken it out to the point. I have put it under the stone. You can hear her, out there. It is quieter.']]],
    ['underdark', 'Crownless', 'The Worm That Wears the Crown', 'Chancellor Ottoline Grave', 'under', 'The Vacant Palace', ['The Royal Burrow'],
      'When the last king died without an heir, a wit put the crown on a cave-worm. That was two hundred years ago. It has had eleven chancellors, and has signed, in its fashion, four hundred laws.',
      'I have served it for thirty years. It has never been a bad king. But it has been growing, and it has begun to want to meet the people.',
      'There is a week of national mourning. It is quite sincere. After it they hold an election, for which nobody has the forms, and by some oversight elect the woman who sweeps the square. She is said to be doing very well.',
      [['His Majesty', 'hollowking', 'the crown of Crownless, sunk into the hide', 'Long may he reign: eighty-four feet, at the last measuring.', 'A red carpet goes down into the dark. It is, you notice, moving. “Kneel,” whispers the chancellor’s clerk, behind you, from a habit of years, and the carpet lifts up its head.']],
      [['The Great Seal', 'A lump of wax with a very large bite in it.', 'It has the Great Seal. It ate it, I think, but things do tend to stay down there. We cannot pass so much as a budget.', 'It still makes an impression. I have sealed a law to say that we may wash it.']]],
    ['dragon', 'Lampless', 'The Dragon Who Hoards the Dark', 'Lamplighter Jonas Wick', 'out', 'The Black Mouth', ['The Hoard of Shadows'],
      'First it was the cellars of Lampless that got darker. Then the alleys. At noon today a cloud passed over the square, and when it had gone by the shadow was still missing from the church.',
      'It takes them off people. You do not feel it. Then you stand in the sun and there is nothing at your feet, and by the end of the week you have stopped minding about anything. My wife is at the window. She has been there since Thursday.',
      'The shadows come home at sunset, long and blue, running down the lanes like dogs. People stand still for them. That night in Lampless they put out every lamp, and it is an ordinary dark, with an owl in it.',
      [['Umbrage', 'gloomdragon', 'stolen shadows draped along its wings', 'It has eleven thousand of them. It knows each by the feet.', 'Your lamp shows you the floor, and your hands, and each other. It does not show you the thing that is between you and the wall, because that is the thing it is shining on.']],
      [['The Church’s Shadow', 'Folded in a bolt, like black silk. It weighs nothing, and is cold.', 'The church has no shadow. We can all see it. Nobody likes to go in. If it has it folded up somewhere, bring it back folded, and we will hang it.', 'A bit further round. There. It has come out facing east, but I do not think that anyone will mind.']]],
    ['wizard', 'Ironfold', 'The Engine at Ironfold', 'Foundry-Master Greta Lode', 'under', 'The Sealed Foundry', ['The Engine Hall'],
      'The wizard of Ironfold built a servant to guard his door, and told it: let nothing leave. Then he died. It is a very literal machine, and it has been making the door bigger.',
      'It came through the wall on Sunday and stood itself across the road, and went in again to think. We are inside its door now, the whole town. Nobody has left. Two tried.',
      'It takes forty men with levers to move it, and they only get it as far as the green. The children climb on it. Somebody has scratched on the great iron chest, under the maker’s name: OFF DUTY.',
      [['The Doorkeeper', 'irongolem', 'a brass plate reading LET NOTHING LEAVE', 'It has never once been thanked, and has not noticed.', 'It is standing in the doorway. It has always been standing in the doorway. The head comes round with a noise like a mill starting. You came in. That was allowed.']],
      [['The Wizard’s Last Order', 'A slip of paper: Let nothing leave EXCEPT, and then a burn.', 'There must have been more to that order. He was a careful man. He always had lists.', 'Except! It says Except! Poor old fellow. I expect he only wanted his lunch sent in.']]],
    ['demons', 'Ashgate', 'The Door in Ashgate', 'Postmistress Una Grieve', 'under', 'The House at Number Nine', ['Number Nine', 'The Other Side of Number Nine'],
      'There is a house in Ashgate with a door on the landing that was not on the plans. It opens inward. The family who lived there have been seen since, at the upper windows, waving, in the wrong order.',
      'My key fits it. That is what I cannot get past. I have lived across the road all my life and never been in that house, and I put my own front-door key in that lock, and it turned.',
      'You pull it shut behind you, and when you look there is a wall there, with a picture on it of some boats. The house is let by the spring. The new people say it is very quiet, and that the landing is cold, and they have hung a coat on the place.',
      [['The Tenant', 'bladefiend', 'a different face for each pair of hands', 'It has been living there on the family’s behalf.', 'Breakfast is laid for five. It is at the head of the table, being all of them, one after another, and it is getting quicker.'],
        ['The Landlord', 'flametyrant', 'a ring of every front-door key in Ashgate', 'He owns the freehold. It was a much older town.', 'The landing goes on, and gets wider, and there are other doors along it, hundreds, every one a different front door, and every one is open. “I was just coming,” says the Landlord, “to see about the rent.”']],
      [['The Second Key', 'It is cut to fit a door that somebody knows very well.', 'He has a key to my house. I know he has. I can hear it in the lock at night, just resting there.', 'I have thrown them both in the river, his and mine. I sleep with the door wide open. It is lovely.']]],
    ['devils', 'Hale Cross', 'The Inquisitor of Hale Cross', 'Sister Benedicta Coyle', 'under', 'The House of Questions', ['The Paper Stacks', 'The Last Question'],
      'A stranger came to Hale Cross to find out who had stolen a candlestick. That was in the spring. He has found out a very great deal since then, and there is hardly anyone left who has not confessed.',
      'I confessed to it. I have never seen the candlestick. He was so patient, and it was such a relief, and then he said: and what else?',
      'They burn his papers in the market, unread; it takes four days. On the second evening the baker walks up to the mayor in front of everyone and says he took the candlestick. It was ugly, he says. There is a silence. Then the whole town begins to laugh.',
      [['The Warden of the Stacks', 'pitlord', 'a robe stitched from affidavits', 'He files them by what people were most ashamed of.', 'Shelves to the roof, and every box has a name on it. He is sitting on a ladder with his wings folded out of the way, reading, and chuckling. He puts a ribbon in to mark the place.'],
        ['The Inquisitor', 'inquisitor', 'a brass face, quite kind', 'He does not hurt anybody. He merely goes on asking.', '“Sit down,” says the Inquisitor, and there is a chair for each of you, and a glass of water. “You are not in any trouble. I only want to know,” and the brass face leans forward, really interested, “whose idea it was.”']],
      [['The Candlestick', 'Silver plate, and remarkably ugly.', 'Find the candlestick. I do not care who took it. I want to put it on a table in the middle of the square and have everybody look at it.', 'That is it? We did all that, over that? Put it where people can see it.']]],
    ['undead', 'Swansfield', 'The Field That Got Up', 'Colonel Everard Swann', 'out', 'The Battlefield', ['The Trenches', 'The Dark Under the Field'],
      'Two armies met at Swansfield, and neither one has ever been told who won. On the anniversary they got up, all of them together, in one piece, to settle it.',
      'It has got both flags. That is what is so dreadful. It has one in each hand, and it keeps looking from one to the other. And something under the hill is moving its arms.',
      'At the end you tell it that it was a draw. You do not know that. But there is a long sort of sigh, across the whole valley, and forty thousand men lie down. The barley on that field comes up very tall, the next year, and nobody can bring themselves to cut it.',
      [['Both Armies', 'bonecolossus', 'a flag in each hand', 'Forty thousand men, and for once they are all pulling the same way.', 'The wall of the trench is made of helmets. It goes on being made of helmets as it stands up, and up, with the mud running off it.'],
        ['What They Fought Over', 'nightwalker', 'the shape of a hill, standing up', 'There was a hill here. Everybody wanted it. Nobody asked what it was.', 'There is a hole in the dark, darker, and it has shoulders. Every lamp you have leans away from it.']],
      [['The Undelivered Letter', 'Sealed, in a dead rider’s glove.', 'There was a rider sent, at the end, with a letter. He was my great-great-something. He never got there. The family does not talk about it.', 'So they did give in. They were giving in all the while. Which side was it? No. No, do not tell me.']]],
    ['giants', 'Pillar Hill', 'The Titan Who Put It Down', 'Surveyor Theodora Plumb', 'out', 'The Fallen Pillar', ['The Chain Works', 'The Hall of Small Thrones', 'The Top of the Pillar'],
      'There were four of them, at the corners, holding up the sky. It has always been a story. Then, last month, one corner came down by about a foot.',
      'I have checked my figures. The horizon is not level. And there is somebody sitting on Pillar Hill, with his arms round his knees, who was not there before.',
      'The sky is propped, for the present, with the largest pine in the kingdom and a quantity of wedges. The surveyor goes up twice a day to look at her spirit level. A subscription has been got up. People are being very generous.',
      [['Master Smith Ogrun', 'firegiant', 'a chain over the shoulder with nothing on the end', 'He is making a chain to hold it up with. He has not thought about what to hang the chain from.', 'Every link is the size of a cottage. He is on the last of them. “Hold that end,” says Master Smith Ogrun, without looking round, and then he looks round.'],
        ['The Lady of the Small Thrones', 'cloudgiant', 'a crown for every finger', 'She moved in when the view improved.', 'She has a king on each knee, little ones, stuffed. “More visitors,” she tells them. “Sit up straight.”'],
        ['The One Who Put It Down', 'titan', 'hollows worn in both shoulders', 'He held it for nine thousand years. He only wanted to scratch his nose.', 'He is sitting with his arms round his knees, looking at the sky, which is very close. “I know,” he says. “I know. I am going to pick it up again. I just want one day.” He has said it every day for a month. He gets to his feet.']],
      [['The Surveyor’s Level', 'Brass and glass. The bubble will not come to the middle.', 'They took my level off me, up there. I must have it back. I have got to know whether it is getting worse.', 'A hair better. Definitely a hair. I shall have to write to somebody.']]],
    ['dragon', 'Sunder', 'The Red Weight of Sunder', 'Treasurer Winifred Stamp', 'out', 'The Gilded Gate', ['The Tax Caverns', 'The Glass Desert', 'The Weighing Room'],
      'It does not burn towns. It taxes them. The assessment comes each spring, correct to the penny, and Sunder has paid it for three hundred years. This spring it says: everything.',
      'I have the receipts. Three hundred years of receipts. My mother kept this box, and hers did. It never cheated us, not once. I do not understand what we did.',
      'They weigh it out, what is left, on the dragon’s own scales, and pay back nine counties to the penny. It takes until the following autumn. At the end there is one copper over. They nail it up above the door of the town hall, and nobody is taxed in Sunder for a year and a day.',
      [['The Collector', 'greendragon', 'a satchel with a brass lock', 'It is very sorry about all this. It says so in writing.', '“You will have brought the papers,” says the Collector, from among the pines that are growing, somehow, down here. “No? Oh, dear.” It does sound sorry.'],
        ['The Auditor', 'bluedragon', 'sand in every fold', 'It found the mistake. It was three hundred years old, and in the town’s favor.', 'A desert, under the ground, with the sand fused into tables, and a column of figures going across it for a mile. “There,” says the Auditor, with a claw on one number, and nothing like mercy in its face at all.'],
        ['Morgrave the Exact', 'reddragon', 'a pair of scales for a collar', 'It knows to a grain what it is owed. It has never once wondered who decided.', 'One great gold pan is heaped to the roof, and the other is empty, and it is curled around the beam with its chin on its claws, quite patient. It looks at you. It is wondering what you weigh.']],
      [['The First Receipt', 'Three hundred years old. For one goose.', 'There is a receipt missing. The very first. If I knew what it was we paid, I think that I would know what it was we bought.', 'One goose. “For leaving the children alone.” Well. Then it has been worth it.']]],
    ['undead', 'Greycross', 'The Crypt of Zuloon', 'Archivist Eleanor Finch', 'under', 'The Grey Cross', ['The Lych Stair', 'The Oath Gallery', 'The Red Bedchamber', 'The Wyrm’s Grave', 'The Crypt of Zuloon'],
      'Zuloon wrote that death was only a matter of correct procedure, and eight hundred years ago he shut himself up under Greycross to prove it. Last month the town received, by the ordinary post, a finished copy.',
      'It is four volumes. It is very clear. I have read it twice, and I cannot find the mistake, and there are people reading it in the taverns now, and looking at their own hands. You must go down and find the mistake.',
      'There was a mistake. It was in the first line, where it said that somebody would want to. The copies are pulped. In the evening the company sits on the steps of the grey cross in the last of the sun, with their boots off, not saying much, all of them getting older, minute by minute, and not minding it at all.',
      [['Sir Halloran the Forsworn', 'blackknight', 'a broken vow on the breastplate, in his own hand', 'He swore to guard Zuloon until death, and was the first to see the difficulty.', 'He is kneeling at a rail with nobody beside him. He gets up as though he had been asked to dance. “I did promise,” says Sir Halloran.'],
        ['The Red Duchess', 'vampirelord', 'a train forty feet long, and wet', 'She was the patron of the work. She lives on the interest.', 'Every mirror in the bedchamber has a cloth over it. She turns from the last one. “Am I there?” the Red Duchess asks you, quite simply. “You must tell me. Nobody ever tells me.”'],
        ['Oskarrion, Volume Three', 'bonedragon', 'writing cut into every bone', 'It is the proof of the third theorem. It still has its hoard, and has lost the reason.', 'It is an illustration. It takes you a moment to see that, from the numbers inked along the ribs. Then something green turns a page behind its eyes.'],
        ['Zuloon', 'lich', 'spectacles with nothing behind them', 'He gave up breath, sleep, love and lunch, and has never had so much time, and has used it all on the index.', '“You will have questions,” says Zuloon, and caps his pen. The crypt is lined to the roof with books, and they are all the same book. “Most people’s first question is whether it hurts.”']],
      [['Volume Four, Annotated', 'Somebody has written in the margins, in pencil: But why?', 'There was a student of his. She wrote in the margins. I should like to see her copy. I think that she might have been getting somewhere.', 'But why. But why. On every page! She got all the way to the end, and never let him off once.'],
        ['The Embalmer’s Lunch', 'A tin box. A heel of bread, an apple core, and a note with a heart on it.', 'They found the embalmers’ lockers, years ago, and one was never opened. I am a sentimental old fool. I just want to know that somebody down there had a life.', 'It has got a heart on it. Look. “Do not be late.” Eight hundred years. I do hope that he was not late.']]],
  ];

  /* ---------- the ways in, in the order of the stories: what you see before you go down ---------- */
  const WAYS = [
    'A low brick front let into the hill, with a loading hatch, a broken chain and a line of brooms leaning by the door.',
    'Straw, sawdust and a thick oak door. Everybody who comes out of it shuts it very gently.',
    'A cleft in the down, with a path to it that no shepherd made. The turf is quite clean of bones. She takes them inside.',
    'Four square stories over the ford, with a new-painted sign: ALL TRAFFIC. There is a queue rope, and nobody in the queue.',
    'A chalk quarry with a kitchen chimney coming up out of the turf. It smells, wonderfully, of onions.',
    'A line of flat stones going out into the reeds and down. The last few are under the water, and swept.',
    'The biggest roof in the village, thatched to the ground. Inside, behind the last of the hay, there is a stair.',
    'A roofed gate where the bearers used to rest the coffin. Beside it somebody has propped open the crypt with a spade.',
    'A bald hill with nine holes in it and a drum going somewhere inside, not quite as fast as your heart.',
    'A long low chapel with no windows. Over the door, in good clear letters, is the number nine thousand.',
    'Six long sheds with the shutters nailed up. The gaps between the boards have been mended, from the inside, in white.',
    'A black slot at the head of the valley, breathing. In front of it is an old post with a ring in it.',
    'A garden temple with a painted ceiling and no floor. Steps go down round the inside of the hole, for ladies, with a handrail.',
    'It looks like four towers that met by accident. A brass plate on the door says ENROLMENT CLOSED.',
    'Turf mounds, smoking a little, in a clearing where nothing grows. The ladder going down has been worn by something other than boots.',
    'A church spire sticking up out of the mere with a rowing boat tied to it. Inside the spire there are stairs, and air.',
    'The ice has split from top to bottom, and it is blue in there, and lit, a long way down, by lanterns.',
    'Forty steps up a cliff, each as high as your chin. The lowest one has a doormat.',
    'A round well-house with a worn stone lip. Along the inside runs a stair just wide enough for one person with something to confess.',
    'A road goes up to a hole in the mountain, and the road is good, and well kept, and has a warm wind blowing down it.',
    'A hall the size of a harbor, roofed with ribs and snow. The door has never been shut, because nobody has ever been able to.',
    'Forty cellar steps with wet footprints on them, all going down, and all in step.',
    'A brick kiln as tall as a church. The iron door is standing open, and the bricks round it have run like candle wax.',
    'A very handsome stable with steam pipes, and a stair behind the last stall marked KEEPERS.',
    'A dry well with a new ladder. At the bottom somebody has broken through into a street.',
    'A tall clean house with a brass plate and a boot-scraper. The door says WALK IN, and it is quite difficult not to.',
    'A meadow with a groove worn down the middle a yard deep, and boulders lying about in it, and a hole in the hill at the end.',
    'A gravel drive, a great many dead roses, and one lit window. The kitchen door is on the latch.',
    'A cliff so smooth that you can see yourselves coming. The three cave mouths are one above another, like floors.',
    'A round hole in the square, with a rail, and in the hole the top of a church spire, a very long way down, with its bell going.',
    'The rock has come down, and behind it there is a warm wet green light, and ferns, and something breathing.',
    'Half a lighthouse. The storm goes round it like a dog round a chair, and the door at the bottom is banging.',
    'The road runs into a sand-colored house with no windows and out the other side. Somebody has laid a very clean mat.',
    'A crack in the glacier the height of a tower, with fresh edges, and in the edges, if you look, the marks of old chisels.',
    'A tall thin tower in the middle of nine miles of nothing happening. There is a bee in the air by the door. It has been there for a century.',
    'An iron gate in the living rock, thirty feet high, with a small neat wicket in it and a bell-pull. The bell-pull is wet.',
    'A round red keep with no roof. Forty pairs of gauntlets are lying on the floor of it, in a ring, with one gap.',
    'The first step is a cloud. It has been trodden hard. It holds.',
    'The new courthouse is across the road. This is the old one. There is a light on in the cells.',
    'A flight of steps for something that does not use steps, in white marble, with a rope across it and a sign: MEMBERS ONLY.',
    'Rain runs down a stair cut for legs three times as long as yours. In every puddle there is a paper boat.',
    'Gilt gates, an empty sentry box, and a hole in the ballroom floor with a red carpet running down into it.',
    'There is a hollow in the hills that the sun shines on and does not reach. At the bottom of it is a darker place.',
    'A foundry with the doors welded shut. There is a hole beside them, in the shape of something that wanted to go out and look.',
    'A narrow house in a row of narrow houses. The family at the upstairs window are waving. There are more of them than there were.',
    'A plain grey house with a bench outside, and people sitting on the bench, waiting to be asked in.',
    'Barley, very quiet, over a long low swell of ground. In the middle of it a flight of trench steps goes down, revetted with shields.',
    'A white stone drum as wide as a village lies on its side on the hill. There is a way in where it broke.',
    'Two gates of beaten gold, and a slot in the left one, polished by three hundred years of envelopes.',
    'A grey stone cross with its arms worn short, and in the steps of it a small iron door. A neat card says OPEN.',
  ];

  /* ---------- the moment of meeting, by kind ---------- */
  const MEET = dict();
  for (const [ids, ...lines] of [
    ['giantrat direrat', 'The heap of rags in the corner has eyes in it, a good many, and they are all the same red.', 'Something runs over your boot. It has come to see whether you are food, and has gone back to tell the others.', 'The wall is moving. It is not the wall. It is what is coming down it.'],
    ['ratking', 'A knot of tails as thick as a cable, with a rat on every end of it, and they all turn round at once.'],
    ['centipede tunnelcentipede', 'What you took for roots are legs. They begin to move, from one end to the other, like oars.', 'There is a dry clicking, all the way along the wall, at the height of your knees.'],
    ['gravecrawler', 'It is white, and soft, and as long as a cart, and it has a beard of feelers, and they are all pointing at you.', 'Something damp brushes your ear and goes over it carefully, twice, the way a blind man does.'],
    ['giantbat', 'The ceiling lets go.', 'The roof is hung with folded umbrellas. One of them opens.'],
    ['stirge', 'Something settles on your neck as lightly as a hat. It has a very long nose.', 'What you took for dead leaves are hanging the wrong way up, and they are thirsty.'],
    ['firebeetle', 'A red glow is coming along the floor at the height of your ankles, in no hurry, on a great many feet.'],
    ['soldierant', 'They come in step. There is one lane for going and one for coming back, and you are standing in both of them.'],
    ['stagbeetle', 'A thing like a chest of drawers with antlers backs out of the wall and is annoyed to find you there.'],
    ['giantwasp', 'The humming has been going on for some time. What has just happened is that it has stopped.'],
    ['bigspider giantspider', 'A thread touches your face. Somewhere above you, somebody has felt it too.', 'There is one web across the whole place, and you have put your hand on it.', 'There are bundles hung along the roof, neat as laundry. One of them still has its hat on.'],
    ['huntsman', 'There is no web. There is only a sort of patter, very quick, going round behind you.'],
    ['spiderkin', 'As far down as the waist it is a person, and not a happy one. After that there are too many legs.'],
    ['broodmother', 'She is the size of a hay cart, and she has been knitting.'],
    ['scorpion', 'One of the rocks puts up its tail.'],
    ['giantmantis', 'It is green and very tall, with its hands folded, as if it were waiting for you to begin.'],
    ['wererat', 'They are only men, eating with their fingers. Then one of them scratches behind his ear with his foot.'],
    ['wolf direwolf', 'No growling. That is how you know that they have done this before.', 'Grey shapes get up, and stretch, and move a little apart from one another.', 'There are eyes, low down, and then more of them, off to the side, where you had not been looking.'],
    ['worg', 'The biggest one turns its head and says something to the others. It is not a growl. It is a word.'],
    ['winterwolf', 'A white wolf as big as a pony yawns at you, and the puddle in front of it freezes.'],
    ['mountainlion', 'There is a ledge, and a tail hanging down from it, and the end of the tail is twitching.'],
    ['boar', 'It has been rooting in the dirt, and it looks up at you like a landlord.'],
    ['brownbear', 'A bear. It had been asleep. It had been having a lovely time.'],
    ['strixbear', 'It has the shoulders of a bear, and the face of an owl, and the manners of neither.'],
    ['plaguebear', 'You have been walking round it for some time. You thought that it was a snowbank. It was awake.'],
    ['giantadder', 'The coil of rope by your foot is drawing itself in, a loop at a time.'],
    ['constrictor', 'That is not a pillar. Pillars do not breathe in.'],
    ['sabretooth', 'It is lying down with its chin on its paws and its teeth on either side of them, watching you come.'],
    ['griffon', 'It mantles over the thing it is eating, and looks at you along its beak, first with one eye and then with the other.'],
    ['rhinoceros', 'It cannot see you. It heard you, though, and it has put its head down on general principles.'],
    ['mammoth', 'The dust is jumping on the floor. Then the wall in front of you turns round and has tusks.'],
    ['tyrantlizard', 'The breathing is coming from above your heads. So is the head.'],
    ['hornback', 'It has been standing so still that there are birds on it. The birds leave.'],
    ['roc', 'It shifts on its nest, and the wind of it knocks you back a step. The nest is made of ships.'],
    ['shrieker', 'A ring of tall pale mushrooms, and as the light touches them they all begin to scream.'],
    ['sporeling', 'They come up to about your knee. They hold hands. They have made a line across the floor.'],
    ['fungusman', 'They were kneeling, and you thought that they were part of the floor. They get up without using their hands.'],
    ['funguselder', 'It is very old, and has to turn its whole body to look at you, and all the small ones turn with it.'],
    ['stranglevine', 'The creepers have been cleared back from the way through. No. They have drawn back.'],
    ['bogshambler', 'The heap of weed in the middle of the floor has shoulders.'],
    ['blightoak', 'There is a tree growing down here in the dark, with no leaves on it. It has moved since you came in.'],
    ['cutpurse brigand outlawarcher', 'There is a fire, and cards, and a lot of other people’s luggage. Somebody says a word, and they all get up.', '“Evening,” says a man sitting on a barrel, quite friendly, and cocks his head, and you hear them moving in behind him.', 'Someone has been keeping watch through a hole in a blanket. The blanket comes down.'],
    ['berserker', 'He is chewing the edge of his shield and humming. When he sees you he smiles all over his face.'],
    ['brigandcaptain', 'A man with a good coat on looks up from dividing the money and asks who let you in.'],
    ['sellsword', '“Nothing personal,” says one of them, and sets down his soup.'],
    ['hedgewizard', 'A thin man in a home-made hat points at you, and says it wrong, and turns back a page.'],
    ['apprentice', '“You are not supposed to be here,” says a young man with burned eyebrows, delighted. “I am allowed to use the blue ones on you.”'],
    ['battlemage', 'He has chalked the floor already. You can see where he expects you to stand.'],
    ['conjurer', 'He looks you over, and nods, and begins to read out a guest list.'],
    ['archmage', 'She looks at you over her book the way you would look at a draft.'],
    ['blackpriest', 'There is a service going on. It sounds nearly right. Then you listen to the words.'],
    ['duelist', 'She salutes, and it is a very good salute, and you are still looking at it when she arrives.'],
    ['wardog', 'The chains run out along the floor, and go tight, and then, one after another, go slack.'],
    ['cultist', 'Grey robes, all in a ring, with their backs to you. They finish the verse before they turn round.'],
    ['acolyte', 'They are feeding a fire with something out of a book, and they have the sort of eyes that have been doing it for days.'],
    ['kobold koboldguard', 'There is a yapping, and a scramble, and a line of pan lids goes up, very nearly together.', 'Something throws a rock at you, and says something rude, and turns out to have brought its family.'],
    ['goblin goblinsniper', 'You hear a giggle, and somebody saying “Shh,” and a good many people trying to.', 'Small yellow eyes, and a smell of burned hair, and a voice counting you out loud and getting it right.'],
    ['wolfrider', 'They come round the corner two at a time, and the wolves are laughing and the goblins are holding on.'],
    ['goblinwitch', 'A very small old woman tips a cup of bones out on the floor and looks at them, and looks at you, and cackles.'],
    ['hobgoblin', '“Form up,” somebody says, without raising his voice, and they do.', 'Boots, in step. They have seen you, and it has not altered the step at all.'],
    ['hobsergeant', '“Well, well,” says the sergeant, tucking his stick under his arm. “Visitors. On your feet, you lot.”'],
    ['orc orcchampion', 'They are quarreling over a boot. They stop. They have thought of something that they all agree on.', 'It smells of wet iron and old mutton in here, and the snoring has just left off.'],
    ['skullsplitter', 'They have been sharpening things. They hold them up to the light, and look past them, at you.'],
    ['orcshaman', 'He has drawn a circle in something, and is dancing round it on one leg, and he does not like an audience.'],
    ['gnoll', 'Somebody tells a joke in the dark, in a language that is mostly teeth, and they all laugh, and come out to you still laughing.'],
    ['bugbear', 'You heard nothing. You want that understood. There was a door, and nobody behind it, and then there was.'],
    ['ogre halfogre', 'It is trying to get the lid off a barrel by looking at it. It looks at you instead, and brightens.', 'It has a stool, and a lamp, and something on a spit, and it had been so looking forward to a quiet evening.'],
    ['frogling', 'It all goes quiet at once. You count to three.', 'Ripples, and in every ripple a pair of bulging gold eyes.'],
    ['lizardman', 'They stand up out of the wet without splashing, and taste the air where you are.', 'They had been lying so flat along the bank that you had been counting them as mud.'],
    ['lizardpriest', 'He is singing to something in the water, and beating time with a femur.'],
    ['lizardking', 'He sits very upright, as things do that have been carved, and lets his court do the hissing.'],
    ['giantleech', 'There is something soft on the back of your knee. It has been there for some time.'],
    ['crocodile', 'The log has knees.'],
    ['drowned', 'They are standing on the bottom, looking up. One of them has started to climb.'],
    ['boghag', '“Oh, you poor wet things,” says the old woman, and reaches for the good knife.'],
    ['corpsecandle', 'There is a small warm light a little way ahead, and it bobs, just the way a lantern does when somebody is holding it.'],
    ['hydra5 hydra8', 'One head comes round the corner, very sly. Then its brothers.', 'They were asleep in a heap. They wake one at a time, and each one wakes the next by biting it.'],
    ['troll', 'It picks something off its own arm, and eats it, and the arm mends. It has noticed you.', 'Long green hands come over the edge, and take hold, and after a while the rest of it follows them.'],
    ['moonstruck', 'It is the people from the village. They are down on all fours, and one of them is crying, and none of them will stop.'],
    ['werewolf', 'He asks you to go away. He asks twice, and by the second time his voice has changed.', 'Clothes, neatly folded, in a row on the bench. Then the owners of the clothes.'],
    ['wereboar', 'He is a very big man with a very small patience, and it has run out, and his shirt has gone with it.'],
    ['weretiger', 'She lies along the beam with one hand hanging down, and lets you get quite close before she yawns.'],
    ['werebear', 'He has his back to you, and is so large, and so tired. “I did ask them not to send anyone else,” he says.'],
    ['loupgarou', 'There is nobody left under this one to ask.'],
    ['skeleton', 'They were lying in a heap. They sort themselves out, politely, passing one another the odd piece.', 'Bones, standing in ranks, with the dust still on them. The dust falls off.', 'Something rattles, like dice in a cup, and goes on rattling until it is standing up.'],
    ['bonearcher', 'Bowstrings creak, all down the far wall. Nobody down there is holding his breath.'],
    ['zombie', 'They are walking into the wall, over and over, quite gently. One of them turns round.', 'Somebody has left the washing-up of a whole village standing in the dark. It shuffles.'],
    ['ghoul', 'They are at supper. They look up with their mouths full, and move along to make room.', 'You can hear cracking, and sucking, and somebody asking somebody to pass something.'],
    ['ghast', 'The smell comes round the corner by itself and takes hold of your collar.'],
    ['shadow', 'There are more shadows on the wall than there are of you.', 'Your lamp goes low. The dark at the edges of it comes in for a better look.'],
    ['barrowguard graveknight', 'Old iron, rank on rank, standing at attention. The one in front turns its head, and all the dust comes off it.', 'They have been posted here for a very long time, and at last there is something to challenge.'],
    ['wight', 'It does not get up. It simply is not lying down any longer, and it is holding out its hand.', 'Cold comes off it like the cold off a cellar, and it knows the way to each of you.'],
    ['wraith spectre', 'A cloak on a hook. There is no hook.', 'The candles go blue, and lie over flat, and something stoops in under the arch without touching the floor.'],
    ['mummy', 'The bandages are quite clean. Somebody has been seeing to them. Then you see that it is doing it itself.', 'It smells of cedar and pepper in here, very faintly, and then it stops being faint.'],
    ['mummylord', 'He raises both arms. All the lamps come up with them, one after another, down the whole length of the room.'],
    ['banshee', 'Somebody is weeping. You would like to help. Every hair on your body is asking you not to.'],
    ['ghost', 'It is sitting with its head in its hands, and it can see that you can see it, and that has upset it.'],
    ['vampire vampirelord', '“Do come in,” he says, and you notice that you already have.', 'There is a mirror on the wall behind him, and you, and the chair, and nobody in the chair.'],
    ['blackknight', 'He has been standing with both hands on the hilt for so long that they have rusted there. They come away with a crack.'],
    ['emptyarmor', 'A suit of armor steps down off its stand and shuts its own visor.', 'Six suits of armor along the wall, and dust on only some of them.'],
    ['fleshgolem', 'It is too tall for its trousers and somebody has sewn it together in a hurry. “Sorry,” it says. “Sorry. Sorry.”'],
    ['shriekingskull', 'There is a pile of bone dust, and a skull on top with jewels for eyes, and it lifts, quite slowly, to the height of your own.'],
    ['lich', 'He finishes the sentence, and sands it, and only then does he look up, with what he has instead of eyes.'],
    ['nightwalker', 'You thought that was the end of the room. It is wearing the end of the room.'],
    ['bonecolossus', 'The bones on the floor are all rolling the same way.'],
    ['bonedragon', 'It is laid out on the gold like a drawing of a dragon. Then the ribs fill, though there is nothing to fill them with.'],
    ['cockatrice', 'A scrawny sort of chicken steps out from behind a very good statue of a fox.'],
    ['basilisk', 'There are statues all down the hall, with their hands up. Something low and heavy is walking about between them on a great many feet.'],
    ['manticore', 'It has an old man’s face and a mouth much too wide for it. “I like the thin ones,” it says. “They run.”'],
    ['chimera', 'The lion sees you, and tells the dragon. The goat had already seen you.'],
    ['brassbull', 'Sparks, down at the far end, and a noise like a smithy clearing its throat. The horns are red hot at the tips.'],
    ['medusa', '“Please do not look round,” says a voice just behind you, quite kindly. “I get so few visitors who last.”'],
    ['minotaur', 'You have been past this corner before. This time there is somebody leaning on it.'],
    ['harpy', 'Someone is singing, and it is so beautiful, and your feet have already started.'],
    ['wyvern', 'It is hanging upside down like a bat, with its wings round it, and one yellow eye open, following you across the floor.'],
    ['stormcrawler', 'Your hair is standing up. Blue light runs along the roof, and twelve legs come after it.'],
    ['landshark', 'The floor goes up in a line, like a mole’s run, and the line has turned toward you.'],
    ['clearcube', 'The floor here is spotless. A sword, a boot and a skeleton are hanging in the middle of the air, not touching anything.'],
    ['falsechest', 'It is a very handsome chest. The lock is wet.'],
    ['sphinx', '“Before you do anything else,” says the large calm face, “I should like to ask you something.”'],
    ['gorgemaw', 'The gravel begins to run toward the middle of the floor, and down.'],
    ['flyingblade', 'The sword comes off the wall by itself, and salutes, and waits until you are ready.'],
    ['stonegolem', 'What you took for the pillar has put its foot out.'],
    ['irongolem', 'Iron, twelve feet of it, and red behind the eyes. The floor has been worn hollow where it stands.'],
    ['stalker', 'A door opens, and nobody comes in, and then the door is shut again carefully behind them.'],
    ['spellblade', 'He has a sword in one hand and in the other something blue that he is rolling along his knuckles, like a coin.'],
    ['iceimp', 'Icicles, all along the arch, and behind each one a small blue face, about to let go of it.'],
    ['yeti', 'White fur, and long arms, and a look of great astonishment that anybody else should be here.'],
    ['frostwight', 'They are sitting round a dead fire with frost on their eyelids. They have kept you a place.'],
    ['snowwitch', 'She has made a man out of snow, and is giving him your nose.'],
    ['rimeworm', 'The ice is steaming. Something very long and very hot is coming up underneath it.'],
    ['icecolossus', 'The ice wall has knuckles.'],
    ['frostrevenant', 'They are still marching on the spot, to keep warm. The one with the drum has seen you.'],
    ['ogremagus', '“We have not been introduced,” says a very large, very blue person, putting down his cup.'],
    ['ettin', '“You ate the last one,” one head is saying. “Then we shall need another,” says the other one, and they both look up.'],
    ['hillgiant', 'He is counting on his fingers and has got stuck. He looks at you. He looks at his fingers. “More,” he says, pleased.'],
    ['cyclops', 'The eye is as big as a cartwheel, and it was shut, and now it is not.'],
    ['stonegiant', 'You were admiring the statues. They were being polite, and letting you.'],
    ['frostgiant', 'He knocks the ice off his beard with one finger, so as to be able to laugh properly.'],
    ['firegiant', 'He takes the sword out of the fire and looks down the length of it, and it happens to be pointing at you.'],
    ['cloudgiant', 'He sniffs. “Mutton,” he says, in a pained voice. “And onions. On a Thursday.”'],
    ['stormgiant', 'The air has gone the color of slate, and there is a face in it, a long way up, and it has been listening to you.'],
    ['titan', 'He is sitting down, and his head is where the roof ought to be.'],
    ['spite', 'It is sitting on your shoulder. It says that the others have been talking about you.'],
    ['gutterfiend', 'They come out of the drain, one after another, each of them treading on the last, and they are all apologizing.'],
    ['maw', 'It is a mouth. It bounces.'],
    ['bonefiend', 'It is standing with its back to you, red and wet, and hanging something up to dry that has a face on it.'],
    ['temptress', 'She says your name. She says it exactly the way that person used to.'],
    ['apefiend', 'You turn round because you heard it, and it is not there, and then you hear it again.'],
    ['carrionfiend', 'It is waltzing, by itself, with its wings held up out of the dirt, and it bows to you, and holds out a claw.'],
    ['clawfiend', 'Two of its arms are folded. It is with the other two that it beckons.'],
    ['bladefiend', 'She draws them one at a time, so that you can count.'],
    ['flametyrant', 'The far end of the room catches fire, and gets to its feet, and has wings.'],
    ['chaosspawn', 'It is a horse, nearly. It is nearly your mother. It is trying so hard.'],
    ['imp', '“Name?” says something with a quill, about the size of a cat. “Reason for visit? And who is your next of kin?”'],
    ['hellhound', 'It smells as if somebody had struck a match. Two coals open, and then two more.'],
    ['glaivedevil', 'They ground their pikes together, one crash, and their beards all turn to look at you.'],
    ['fallenherald', 'She lifts the trumpet, and lowers it again. “I am supposed to say Fear Not,” she says. “I am not going to say it.”'],
    ['nightmare', 'You hear hooves, a long way off, on stone. There is no stone. It is not a long way off.'],
    ['chaindevil', 'The chains are hanging down all through the room like a bead curtain, and there is no draft, and they are swaying.'],
    ['horneddevil', 'He looks you up and down like a sergeant with a poor lot of recruits, and uncoils his whip.'],
    ['icedevil', 'It turns its whole head to look at you, as an insect does, and puts a small cross on a list.'],
    ['pitlord', '“Do sit,” he says, very low, and something very large behind the wall sits down.'],
    ['gatehound', 'Three noses go up. Three tongues come out. One of the heads, the left, is wagging the tail.'],
    ['inquisitor', '“We may as well begin,” says the kind brass face, “with why you have come armed.”'],
    ['dragoncultist', 'They have cut the shape of wings into the backs of their coats. They kneel, not to you, and get up with swords.'],
    ['drakeguard', 'They are counting coins into stacks. The stacks are very even. You have made one of them lose count.'],
    ['firedrake', 'It rears up, and spreads its wings, and does everything a dragon would. It is about the size of a cow.'],
    ['scaledknight', 'The visor has teeth, and there is an oath on the shield in very small writing, and all of it is about you.'],
    ['youngwhite whitedragon', 'The snowdrift at the end of the room opens a pale blue eye.'],
    ['youngblack blackdragon', 'Two eyes in the black water, a yard apart, and then not even a ripple.'],
    ['youngblue bluedragon', 'The air tastes of pennies. A long blue head comes down out of the dark, and tilts, to hear you better.'],
    ['youngred reddragon', 'The gold slides. It had been asleep under it, all but the nose.'],
    ['greendragon', '“How brave,” says somebody, warmly, from among the pillars. “How very nearly in time.”'],
    ['gloomdragon', 'The dark in the corner is darker than the rest, and it has folded its hands.'],
    ['emberling', 'The fire hops out of the grate, and looks about for something to try.', 'Sparks, all over the floor, and every one of them has a face.'],
    ['salamander', 'It is lying in the coals up to its elbows, beating out a spearhead, and it does not put down the hammer.'],
    ['fireelemental', 'Every lamp in the place leans toward the far end of the room, and what is there leans back.'],
    ['waterelemental', 'The pool stands up.'],
    ['earthelemental', 'The wall takes a step, and it is not the wall that is behind it.'],
    ['airelemental', 'Every door in the place slams, one after another, coming this way.'],
    ['djinni', 'He pours up out of the floor with his arms folded. “No,” he says. “Before you ask. No.”'],
    ['efreeti', 'He is made mostly of smoke below the belt, and has on a great deal of jewelry, and he has been insulted by experts.'],
    ['magmacolossus', 'The floor glows, and splits, and it climbs up out of the split and stands there dripping.'],
    ['tempest', 'The wind drops. All the dust in the room is hanging in the air, waiting, and it has a shape.'],
    ['greydwarf', 'They have made themselves the size of the doors, to save you the trouble of looking for another way.', 'Hammers, and no singing. When you come in the hammers stop.'],
    ['greythane', '“Surface folk,” says a flat grey voice. “Write down what they are standing on. They will be charged for it.”'],
    ['darkelf', 'Someone sighs, up in the roof, as you might at a dull play, and there is a small click.', 'They do not trouble to hide. They look at you, and then at one another, and one of them pays another a coin.'],
    ['darkelfmage', 'He is making a sketch of you. He has already done the insides.'],
    ['darkelfpriestess', 'She does not look round. She holds up one finger, and all along the wall her daughters stop breathing.'],
    ['mindleech', 'You have a headache, and it is somebody else’s, and it is coming nearer.'],
    ['deepdreamer', 'You find that you have walked to the edge of the water, all of you, and are taking off your boots.'],
    ['hookbeast', 'Tap, tap, tap, on the other side of the rock. Then the rock falls in.'],
    ['tunnelhulk', 'It came through the wall a moment ago. It has four eyes, and you have made up your mind not to look at any of them, and it is very difficult.'],
    ['manyeyedorb', 'A great round shape comes up over the edge like a moon, and opens, and opens, and opens.'],
    ['greyooze', 'The wet patch on the floor has an edge, and the edge has reached your boot.'],
    ['blackpudding', 'It has eaten the rug, and the table, and the legs of the chairs, and is wondering what to do about the walls.'],
    ['hollowking', 'The floor goes past, and past, and past, and it is wearing a crown.'],
    ['merchant pilgrim caravanguard', 'There are people on the road, and they have seen you, and are deciding what sort of people you are.'],
  ]) for (const id of ids.split(' ')) MEET[id] = lines;

  /* ---------- the look and voice of each theme ----------
     walls: [wall, floor] by depth.   rooms: [name, dress, ceiling, text].   halls: rooms fit for somebody in charge.
     chests: [prop, text].   talk: what people say about it.   lose: the last thing you see. */
  const THEMES = {
    vermin: {
      walls: [['cave', 'dirt'], ['cave', 'rock']], arena: 'cave', land: ['vale', 'downs'], ground: 'T',
      rooms: [
        ['The Sacking Floor', 'stores', 11, 'Grain sacks, stacked and labeled, and every one of them has been opened neatly at the bottom corner.'],
        ['The Husk Heap', 'bones', 12, 'It crunches. It is not leaves. It is wing cases, ankle-deep, and very pretty colors.'],
        ['The Hanging Larder', 'web', 14, 'Things in white parcels, hung up out of the damp. Somebody has been careful to leave them room to breathe.'],
        ['The Nursery', 'web', 12, 'Eggs, in rows, about the size of a loaf. They are quite warm. A few of them have been opened, from inside.'],
        ['The Cat’s Last Stand', 'den', 10, 'A very great many scratches, all in one corner, and all of them facing out.'],
        ['The Dripping Room', 'pool', 14, 'Water comes down one wall and all the small tracks in the dust go to it and come back.'],
        ['The Chewed Gallery', 'stores', 12, 'The pit props have been gnawed to the shape of an hourglass. It would be as well not to sneeze.'],
        ['The Long Crawl', 'den', 9, 'The roof has been worn smooth, by backs.'],
      ],
      halls: [['The Great Bin', 'stores', 20, 'A cavern filled to the knee with somebody’s winter, and a path worn through the middle of it.'], ['The Weaving Hall', 'web', 24, 'White, from wall to wall and up into the dark. It is all one piece of work.'], ['The Queen’s Gallery', 'web', 22, 'All the threads in the place come here, and end in one chair-shaped hollow.']],
      chests: [['sacks', 'The sack has money sewn into the seam. The mice had found it, and left it. They only wanted the sack.'], ['bones', 'Somebody came down here with a good pack and a bad map. He is not using either.']],
      talk: ['Antivenom. Buy it before, not after. After, you will not be able to work the cork.', 'It is not the big ones. It is that there are always more of the small ones behind them.', 'If you hear nothing at all down there, look up.'],
      lose: ['It is quiet again in the dark, except for a very great many small feet.', 'Somebody wraps you up, quite gently, and hangs you with the others.'],
    },
    fungus: {
      walls: [['cave', 'dirt']], arena: 'cave', land: ['fen', 'wildwood'], ground: 'T',
      rooms: [
        ['The Bell Jar Room', 'grove', 13, 'Caps as wide as tables, and under each one it is raining, very finely, up.'],
        ['The Soft Stair', 'grove', 12, 'The steps are under there somewhere. Your boots make no noise at all.'],
        ['The Ice Racks', 'stores', 11, 'Blocks of last winter’s ice in straw. Something pale has grown through the middle of each.'],
        ['The Congregation', 'grove', 14, 'Forty stalks, all of a height, all leaning the same way. There is one space in the back row.'],
        ['The Yellow Room', 'grove', 11, 'Do not breathe in. There now. You were going to.'],
        ['The Digesting Floor', 'pit', 12, 'It was a cow. You can still see how it was meant to go.'],
      ],
      halls: [['The Quiet Hall', 'grove', 26, 'One mushroom, as big as a church, and all the rest of it sitting round the edge, waiting to be told.']],
      chests: [['crate', 'Something has grown over the lid, as soft as a hand. It lets go when you ask it.'], ['bones', 'A man in a good coat, sitting down. He has violets coming out of his cuffs. He would not have minded your having the purse.']],
      talk: ['Hold your breath when they puff. My cousin did not. He is ever so happy.', 'If something down there starts screaming, it is not hurt. It is calling the others.', 'Fire. Fire does it. But stand back, because the dust goes up as well.'],
      lose: ['It does not hurt. That is the strange part. It is very soft, and it is nice to be quiet.'],
    },
    beasts: {
      walls: [['cave', 'rock'], ['cave', 'dirt']], arena: 'cave', land: ['downs', 'highland', 'wildwood', 'redland'], ground: 'T',
      rooms: [
        ['The Bone Porch', 'bones', 14, 'They have been cracked for the marrow and then put on one side. It is almost tidy.'],
        ['The Scratching Post', 'cavern', 16, 'One pillar of rock, with grooves in it as deep as your hand, up to twice your height.'],
        ['The Warm Hollow', 'den', 12, 'Bracken, trodden round and round into a bed. It is still warm. It is still very warm.'],
        ['The Spring', 'pool', 15, 'Clean water, coming up through gravel, and in the mud beside it one print, that you could take a bath in.'],
        ['The Larder', 'bones', 12, 'It has been hung. By something that knows how long to hang it.'],
        ['The Painted Cave', 'cavern', 16, 'Somebody has drawn deer on the wall, and men with spears, and something else, very large, with the men lying down.'],
        ['The Fallen Roof', 'cavern', 20, 'Daylight comes in, a long way up, and stands on the floor in a circle. There is grass in the circle.'],
        ['The Old Camp', 'camp', 13, 'A ring of stones, a kettle, four bedrolls. They had got as far as making the tea.'],
        ['The Rubbing Stone', 'den', 13, 'The corner is polished like a church pew, at the height of your chest, and there is hair on it.'],
        ['The Milk Teeth', 'den', 12, 'Small ones, dozens of them, in a heap. So it has been a nursery as well.'],
      ],
      halls: [['The Winter Hall', 'bones', 30, 'The roof goes up out of the light. All round the walls the skulls have been set facing in.'], ['The Ledges', 'cavern', 26, 'Shelves of rock, one above another, each with a hollow worn in it the size of somebody lying down.'], ['The Stamping Ground', 'cavern', 28, 'Bare earth, packed as hard as brick, by weight.'], ['The Green Cavern', 'grove', 34, 'Ferns, as tall as steeples, and steam, and the light the color of a pond.']],
      chests: [['bones', 'A hunter. He got one arrow in. He had it all planned out in a little notebook, and the plan was good.'], ['sacks', 'A shepherd’s satchel, chewed at the strap. Whatever it was it did not care for coin.'], ['chest', 'A tinker’s box, on its side, with the pony’s harness still tied to it. The harness has been bitten through.']],
      talk: ['Never run. You will want to. Never run.', 'It does not hate us. I think I should mind it less if it did.', 'My father used to say that if the birds stop, you have already been seen.'],
      lose: ['It eats what it needs, and covers the rest with leaves, for later.', 'In the morning there are birds, and nothing on the hill to say that anyone was there.'],
    },
    bandits: {
      walls: [['brick', 'flag']], arena: 'dungeon', land: ['vale'], ground: '=',
      rooms: [
        ['The Counting Room', 'office', 11, 'Ledgers, scales, and a notice that says ALL FRUIT MUST BE DECLARED.'],
        ['The Bonded Store', 'stores', 12, 'Other people’s barrels, with other people’s names on them, and new names chalked over those.'],
        ['The Bunk Room', 'barracks', 10, 'Twelve cots and a great deal of washing. Somebody is knitting a very long scarf.'],
        ['The Card Table', 'camp', 11, 'The hands have been put down face up. You can see who was cheating. It was everyone.'],
        ['The Seizure Shelf', 'stores', 10, 'Umbrellas. A birdcage. One wooden leg, with a ticket on it.'],
        ['The Water Gate', 'pool', 14, 'A boat-stair, a chain, and a skiff with a clean set of oars. They had thought about leaving in a hurry.'],
      ],
      halls: [['The Long Room', 'hall', 18, 'A customs hall, with a counter down one side and a brass bell on it: PLEASE RING.']],
      chests: [['coffer', 'Ten stacks, neatly tied, with a receipt under each. They really did mean to give out receipts.'], ['crate', 'Marked MACHINE PARTS. It is brandy, and under the brandy, wrapped in a stocking, somebody’s share.']],
      talk: ['They are ever so polite. That is what I cannot forgive.', 'Half of them used to be the customs men. It was not a large change.', 'There is a way in by the water. There always is, in a customs house.'],
      lose: ['Somebody goes through your pockets, humming, and writes it all down.'],
    },
    goblinoid: {
      walls: [['mine', 'dirt'], ['mine', 'gravel'], ['cave', 'dirt']], arena: 'cave', land: ['highland', 'vale', 'moor'], ground: 'n',
      rooms: [
        ['The Spoon Store', 'stores', 10, 'Spoons, by size, on nails, all the way to the ceiling. There is a ladder for the teaspoons.'],
        ['The Drum Gallery', 'barracks', 13, 'Drums made of barrels, and drums made of drums, and one made of something that you would rather not turn over.'],
        ['The Cook-Pots', 'camp', 12, 'Nine pots on nine fires. The smell is a good deal better than you wanted it to be.'],
        ['The Kennels', 'kennel', 11, 'Straw, chains, a gnawed saddle, and a chalked list of whose turn it is.'],
        ['The Sleeping Shelves', 'barracks', 9, 'Bunks cut in the rock six high, each about as long as a cupboard. There are a lot of small boots.'],
        ['The Wall of Insults', 'den', 11, 'Three tribes have been writing on this wall for a year. The spelling is getting better. So are the insults.'],
        ['The Armory, So Called', 'armory', 11, 'Rakes. Fire-irons. A weather vane. Two very good swords, being used as a towel rail.'],
        ['The Fighting Pit', 'pit', 14, 'A ring of benches round a hole with sand in it. The sand has been raked, out of respect.'],
        ['The Mushroom Beds', 'grove', 10, 'Somebody down here is a keen gardener. There are little labels.'],
        ['The Prisoners’ Corner', 'den', 10, 'A cage, a bucket, and forty-one days scratched on the wall. On the forty-second there is a drawing of a cake.'],
        ['The Midden', 'bones', 14, 'You can read the whole history of the tribe here, from the bottom up, if you hold your nose.'],
        ['The Crooked Stair', 'shaft', 14, 'Somebody started this from the top and somebody else from the bottom, and they had words in the middle.'],
      ],
      halls: [['The Great Kitchen', 'camp', 20, 'Six fires, two hundred hooks, and a table that has been a barn door, a church door, and a gate.'], ['The Chief’s Hall', 'throne', 22, 'Banners, all stolen, and all hung upside down so that nobody can say that they were copied.'], ['The Drum Hall', 'hall', 20, 'The floor hums under your boots, even now, as if it had not been told to stop.'], ['The Muster Cave', 'barracks', 20, 'Three tribes’ worth of footprints, and three lines drawn on the floor that nobody was to cross.'], ['The Seat of Shields', 'throne', 24, 'Every shield they ever took has been hammered into one chair. You can still read some of the mottoes.']],
      chests: [['sacks', 'A sack with KEEP OF marked on it. It is mostly buttons, but not all of it is.'], ['crate', 'They have hidden it under the washing, and nobody has done the washing for some time.'], ['chest', 'A stolen strongbox. They never did get it open. They have been using it as a step.']],
      talk: ['They have started saluting each other. I did not care for that at all.', 'Kill the one who is shouting. The rest go off like a dropped tray.', 'If there is a shaman, get to him first. I had a brother who got to him second.', 'Goblins do not like dogs, cold iron or being laughed at.'],
      lose: ['They have your boots off before you have stopped breathing. They have been needing boots.', 'There is a very great noise of drums, and then you are part of the feast.'],
    },
    swamp: {
      walls: [['stone', 'mud'], ['cave', 'mud'], ['stone', 'flag']], arena: 'swamp', land: ['fen'], ground: '%',
      rooms: [
        ['The Drowned Parlor', 'pool', 12, 'A sofa, a clock and a fern, under two feet of brown water. The clock is going.'],
        ['The Eel Traps', 'stores', 11, 'Wicker, hung in rows from the roof. Some of them are a good deal too large for eels.'],
        ['The Root Hall', 'grove', 13, 'The trees overhead have come down to see. You have to turn sideways to get between their feet.'],
        ['The Reed Beds', 'grove', 12, 'Rushes, growing in the dark, quite white. They rustle, and there is no wind.'],
        ['The Mud Font', 'shrine', 14, 'A stone basin that was here before the water was. Small handprints go all round the rim, in clay.'],
        ['The Silted Stair', 'pool', 13, 'It went somewhere once. Now there is a kind of brown shelf, and boots sticking out of it.'],
        ['The Lamp Shelf', 'shrine', 11, 'Forty little lamps, burning something that spits. Nobody could have lit them more than an hour ago.'],
        ['The Skinning Floor', 'den', 12, 'Racks, scrapers, a drain. Crocodile, mostly.'],
        ['The Leech Pool', 'pool', 12, 'It looks like a carpet, and moves like a carpet that somebody is under.'],
        ['The Tidemarks', 'pool', 14, 'Lines on the wall, with dates. The last one is over your head, and it is wet.'],
      ],
      halls: [['The Reed Temple', 'shrine', 22, 'Pillars bound with rushes, black water between them, and at the end an altar that was a mooring stone.'], ['The Sunken Court', 'pool', 24, 'Rows of seats go down into the water, and the best ones are at the bottom.'], ['The Weeping Hall', 'pool', 26, 'It rains in here. There is a roof, and it is quite sound, and it rains.']],
      chests: [['coffer', 'It has been under water for a long time and has got to like it. You have to argue with the lid.'], ['bones', 'He tied his purse to his ankle before he went in, so that they would know him. Nobody came to look.'], ['sacks', 'An oilskin bag, stitched up tight, by somebody who knew just what sort of place he was in.']],
      talk: ['If you see a light out there, you do not see a light out there.', 'Salt on the leeches. Do not pull.', 'The old people of the reeds were kings once. They have not forgotten it. They have not forgotten anything.'],
      lose: ['The water closes over, and is brown, and after a time there is not even a ring.', 'You find that you can breathe after all. You wish you had not found it out.'],
    },
    lycanthrope: {
      walls: [['stonewall', 'dirt'], ['cave', 'rock']], arena: 'cave', land: ['downs', 'wildwood'], ground: 'T',
      rooms: [
        ['The Changing Room', 'barracks', 10, 'Pegs, with names over them, and a good suit of clothes on every peg.'],
        ['The Locked Pens', 'kennel', 11, 'Iron doors as thick as your wrist. All of the bolts are on the inside.'],
        ['The Almanacs', 'library', 11, 'Two hundred years of them, on one shelf, with the same twelve nights ringed in red in each.'],
        ['The Hide Cellar', 'den', 12, 'Skins, hung up by the feet. They are all very like the one next to them. They all have buttons.'],
        ['The Second Best Table', 'hall', 13, 'Laid for twenty, with good linen, and no knives.'],
        ['The Howling Well', 'pool', 16, 'It goes straight up to the sky, and on clear nights the moon comes down it and stands on the floor.'],
        ['The Mirror Turned Round', 'office', 11, 'A dressing table, and a mirror with its face to the wall. There are scratches down the back.'],
        ['The Wolfsbane Bed', 'grove', 11, 'Someone has been trying to grow the cure. It comes up black.'],
      ],
      halls: [['The Moon Cellar', 'ravencourt', 20, 'There is a hole in the roof, cut exactly round, and the moss under it has been worn away in a ring.'], ['The Family Table', 'greathall', 20, 'Portraits, all the way down. The further back you go, the more teeth.'], ['The Bride’s Stair', 'hall', 22, 'White ribbon on the banisters, two hundred years of it, one on top of another.']],
      chests: [['coffer', 'A christening mug, a child’s shoes, and a lot of money. TO BE GIVEN TO THEM IF I DO NOT, says the label.'], ['chest', 'Everything silver in the village is in here, wrapped up very carefully in wool so that nobody need touch it.']],
      talk: ['Silver. Everyone will tell you silver. They are all quite right.', 'Look at the hands. The hair grows in the palm.', 'If one of them has bitten you, go to the temple. Do not go home first.'],
      lose: ['On the next full moon there are more of them. You could swear that you knew the walk.'],
    },
    undead: {
      walls: [['crypt', 'flag'], ['crypt', 'slab'], ['stone', 'slab'], ['barrow', 'dirt'], ['marble', 'marble']], arena: 'crypt', land: ['moor', 'heath', 'vale'], ground: 'n',
      rooms: [
        ['The Loculi', 'crypt', 12, 'Shelves for the dead, five high. Every one of them has been slept in lately.'],
        ['The Mourners’ Bench', 'crypt', 12, 'A stone seat, worn in two places, side by side. One hollow is a good deal deeper.'],
        ['The Washing Slab', 'laboratory', 11, 'A table with a groove round the edge and a drain at the foot. The sponge is damp.'],
        ['The Ossuary Wall', 'bones', 13, 'Thighbones, stacked like cordwood, with a frieze of skulls. One skull has been put in the right way up, and it is smiling.'],
        ['The Flower Store', 'stores', 10, 'Wreaths, hundreds, all dead, all in the same handwriting: SORRY.'],
        ['The Candle Chapel', 'shrine', 16, 'Tallow, a yard deep, running down the steps like a white river, and one flame still going at the top of it.'],
        ['The Broken Tombs', 'crypt', 13, 'The lids have been pushed off. You look for the marks of crowbars, and find them, on the undersides.'],
        ['The Effigies', 'statues', 14, 'Lords and ladies in alabaster, lying side by side with their hands together. One lady has turned her back.'],
        ['The Shroud Loom', 'office', 11, 'Yard upon yard of it, plain white, and the shuttle is still swinging.'],
        ['The Paupers’ Row', 'bones', 10, 'No names here. Somebody has gone along it with a bit of chalk, and written GOOD MORNING over each.'],
        ['The Cold Font', 'shrine', 15, 'There is ice on it, and in the ice a small paper boat.'],
        ['The Vestry', 'office', 12, 'Black robes on hooks. When you go past they swing out a little, the way that clothes will.'],
        ['The Whispering Arch', 'crypt', 14, 'If you stand at one end you can hear what is said at the other. Somebody at the other end is saying your names.'],
        ['The Bricked Alcoves', 'crypt', 11, 'Six niches, five of them walled up. In the sixth there is a trowel, and some mortar, not quite dry.'],
        ['The Last Meal', 'hall', 13, 'A table laid for a wake. The ham has gone to dust and somebody has carved the dust.'],
        ['The Book of Hours', 'library', 13, 'One huge book, on a chain, open at today.'],
        ['The Bone Stair', 'bones', 15, 'You had taken it for ivory.'],
        ['The Quiet Ward', 'barracks', 12, 'Two rows of cots, with the sheets drawn up. You do not lift any of the sheets, and one of them sighs.'],
      ],
      halls: [['The Hall of Sleepers', 'crypt', 22, 'Every tomb has a face on the lid, and every face has its eyes open.'], ['The Black Chancel', 'shrine', 26, 'Rows of kneeling-stools, worn, and an altar with its back to them.'], ['The Procession', 'procession', 20, 'They are carved the whole length of both walls, walking in. There are none walking out.'], ['The King’s Rest', 'kingstable', 24, 'A bier, seven steps up, with room beside it for a sword, a wife and a dog.'], ['The Bone Choir', 'bones', 24, 'Stalls made of ribs, and every seat is taken.'], ['The Reading Room', 'library', 26, 'Shelves up into the dark, a ladder on wheels, and one green lamp.'], ['The Sealed Vault', 'sanctum', 22, 'They used eleven seals. You can see that somebody has been very patient with them, from the inside.'], ['The Mirrored Bedchamber', 'throne', 24, 'Silk, dust, forty covered mirrors, and a bed with a lid.']],
      chests: [['tomb', 'The lid grinds. He was buried with his money, and he has his arms round it, and he does not seem to mind much now.'], ['coffer', 'A collecting box, for the upkeep of the graves. It is full. Nobody has been in to empty it.'], ['bones', 'He came down with a rope, a lamp and a sack, and got as far as filling the sack.'], ['coffer', 'An embalmer’s chest, with trays. The top tray is spoons and hooks. The bottom one is what he took for his trouble.'], ['tomb', 'It is a child’s coffin, full of gold. Somebody has thought that nobody would have the heart to look.'], ['altar', 'Offerings, a century of them, in a drawer behind the altar cloth.']],
      talk: ['Bones break. They do not cut. Take something with a head on it.', 'A priest is worth three swords down there. I say that as a man who sells swords.', 'What the old ones touch, they keep. I knew a man who went down forty and came up sixty.', 'They cannot abide being told to go away by somebody who means it.', 'Salt over the sill. It does nothing. It makes you feel better.'],
      lose: ['Somebody folds your hands for you, and puts you in the row.', 'You get up again. You had not meant to. Everyone moves along to make a space.', 'There is a place with your name on it. The mason must have started some time ago.'],
    },
    menagerie: {
      walls: [['brick', 'flag'], ['keep', 'slab']], arena: 'dungeon', land: ['downs', 'redland', 'vale'], ground: 'n',
      rooms: [
        ['The Feeding Passage', 'kennel', 12, 'Hatches, at floor level, each with a number and the word TUESDAYS.'],
        ['The Aviary', 'kennel', 24, 'Gilt bars, forty feet of perch, and feathers. Some of the feathers are as long as you are.'],
        ['The Statue Garden', 'statues', 14, 'Such good work. You can see every eyelash. You can see where he had started to put up his hand.'],
        ['The Straw Store', 'stores', 12, 'Bales, and buckets, and a slate: NO. 7 DID NOT CARE FOR THE GOAT.'],
        ['The Egg Room', 'laboratory', 11, 'Racks of them, under lamps, with labels. One of the labels only says, How?'],
        ['The Broken Cages', 'kennel', 13, 'The bars have been bent outward, in a perfectly regular sort of way, one after another, by something with time on its hands.'],
        ['The Taxidermist’s Bench', 'laboratory', 11, 'Glass eyes, sorted by size, in a tray. The tray goes up to dinner plates.'],
        ['The Viewing Gallery', 'hall', 16, 'Velvet chairs, a rail, a sign that asks you not to tap. The glass is out.'],
      ],
      halls: [['The Sunken Court', 'pit', 24, 'A round pit with seats all round it, for ladies and gentlemen. There is a door in the bottom, and it is open.'], ['The Heart of the Maze', 'statues', 20, 'All the passages come out here. There is a sundial. There is no sun.'], ['The Great Cage', 'kennel', 28, 'Bars as thick as trees, and the lock has been licked until it shines.']],
      chests: [['crate', 'It says THIS SIDE UP and LIVE and DO NOT. It is empty except for the keeper’s wages, that he never came back for.'], ['coffer', 'The entrance money, in little stacks, for a whole summer’s worth of visitors.'], ['bones', 'He is wearing a keeper’s cap. He has the keys to everything, and money in his pocket, and one hand.']],
      talk: ['If it has not got a name for what it is, that is the one to worry about.', 'Do not look some of them in the eye. No, I do not know which. That is my point.', 'He bred them for show. He never thought what they would do with the evenings.'],
      lose: ['There is a cage with a clean floor, and a card on it, and they have spelled your name right.'],
    },
    wizard: {
      walls: [['keep', 'slab'], ['brick', 'slab']], arena: 'keep', land: ['highland', 'heath', 'redland'], ground: 'n',
      rooms: [
        ['The Lecture Room', 'library', 16, 'Benches, a blackboard, and a problem on the blackboard. Someone has solved it. Something has eaten the second row.'],
        ['The Jars', 'laboratory', 11, 'They follow you with their eyes. You had hoped it was the light.'],
        ['The Quill Store', 'stores', 10, 'Pens, writing, by themselves, at a long desk. They are all writing HELP, but it may be an exercise.'],
        ['The Summoning Floor', 'sanctum', 16, 'Circles, inside circles, in five colors of chalk. One of them has a footprint across the line.'],
        ['The Library, Reserved', 'library', 18, 'The books are chained to the shelves. The shelves are chained to the wall. The wall is looking at you.'],
        ['The Glass-Blower’s', 'forge', 12, 'Retorts, coils, a furnace, and one small bottle, stoppered, that is sobbing.'],
        ['The Robing Room', 'barracks', 11, 'Eleven pegs, eleven hats. The hats turn to see who it is.'],
        ['The Failed Experiments', 'laboratory', 12, 'He has kept them all. They are quite tame. One of them is a chair, and it is afraid of you.'],
        ['The Orrery', 'forge', 22, 'Brass planets on brass arms, going round with a noise like breathing. There is one more than there should be.'],
      ],
      halls: [['The Upper Study', 'library', 24, 'A desk, a lamp, a window that looks out on somewhere else, and forty years of cups of tea.'], ['The Great Laboratory', 'laboratory', 24, 'Everything in here is bubbling except for the clock, which is running.'], ['The Engine Hall', 'forge', 28, 'Wheels three times your height, and all of them turning, and nothing that they seem to be turning for.']],
      chests: [['chest', 'It asks you for the password. You say that you do not know it. It sighs, and opens. Nobody ever knows it.'], ['coffer', 'A travelling case with a false bottom, and under that another, and under that a note: WELL DONE.'], ['crate', 'Laboratory supplies. Mostly sand. He seems to have been cheated for years.']],
      talk: ['Do not touch anything that is glowing. Do not touch anything that has just stopped.', 'If he starts to say something long, hit him. It is not rude. Well, it is.', 'Some of what he has guarding the place was never alive, so it is no good being nice to it.'],
      lose: ['You wake up as something useful. It is very interesting. It is dark, and somebody keeps pulling out your drawers.'],
    },
    frozen: {
      walls: [['ice', 'snow'], ['ice', 'ice']], arena: 'glacier', land: ['frost'], ground: 'n',
      rooms: [
        ['The Blue Gallery', 'frost', 16, 'Light comes through the ice from a long way off, and in it, like flies in amber, there are birds.'],
        ['The Hanging Tents', 'camp', 13, 'A tidy camp. The stew is in the pot with the spoon standing up in it. It has been like that for a year.'],
        ['The Creaking Floor', 'frost', 15, 'You can see down through it. You wish that you could not.'],
        ['The Whale’s Rib', 'bones', 16, 'Nobody can say how it came here. The sea is two hundred miles away.'],
        ['The Lantern Row', 'frost', 13, 'Thirty lanterns on thirty hooks. They have been filled and trimmed, and none of them is warm.'],
        ['The Larder of the Drifts', 'stores', 12, 'Meat, on hooks, furred with white. It is quite fresh. It will always be quite fresh.'],
        ['The Snow Dolls', 'statues', 12, 'Somebody has made a family out of snow, with buttons, and gone on adding to it.'],
        ['The Singing Crack', 'frost', 20, 'The whole glacier leans on this one place, and it hums, on one note, very low, in your teeth.'],
      ],
      halls: [['The White Parlor', 'frost', 20, 'Chairs of ice, a table of ice, a tea-set of ice, and a real cake.'], ['The Glacier’s Heart', 'frost', 32, 'A dome as clear as a lens, and the weight of ten thousand winters sitting quietly on top of it.']],
      chests: [['crate', 'Expedition stores. TINNED PEACHES, it says, and it is, and under the peaches is the pay chest.'], ['bones', 'He is sitting against the wall with his hood up. He has written a letter, and has put his savings in with it.']],
      talk: ['If you start to feel warm, wake somebody up.', 'Fire. Take all the fire that you can carry.', 'The cold does not hurt them. I do not know why anyone would expect it to.'],
      lose: ['It stops being cold. It is really very comfortable. Somebody hangs up a lantern for you.'],
    },
    giants: {
      walls: [['stone', 'slab'], ['keep', 'slab'], ['stone', 'flag'], ['marble', 'marble']], arena: 'keep', land: ['highland', 'heath', 'downs'], ground: 'n',
      rooms: [
        ['The Boot Room', 'greathall', 20, 'One pair of boots. You could stable a horse in the left one. Somebody has.'],
        ['The Bread Oven', 'forge', 22, 'It is cold now. There is half a loaf on the slab, and it takes you a while to walk round it.'],
        ['The Mouse Hole', 'den', 11, 'You have come in, you realize, by the mouse hole.'],
        ['The Stool', 'greathall', 24, 'A three-legged stool. You go under it as you would go under a bridge.'],
        ['The Cheese Loft', 'stores', 22, 'Cheeses as big as mill wheels, on racks. One has a door cut in it, and a small neat bed inside.'],
        ['The Knucklebones', 'pit', 20, 'They were having a game, and got up in the middle. The dice are carved out of anvils.'],
        ['The Coat Hooks', 'armory', 24, 'A cloak hangs from a hook up there, and where it touches the floor it is thicker than your arm.'],
        ['The Thimble Shelf', 'stores', 20, 'Church bells, eleven of them, in order of size. Someone has been using them for sewing.'],
        ['The Pillow', 'barracks', 22, 'It is stuffed with haystacks. There is a dent in it that you could lose a cow in. There is a cow in it.'],
        ['The Milestones', 'cavern', 20, 'Milestones from every road in the kingdom, set out in a circle round the hearth, for the children to sit on.'],
        ['The Spilled Salt', 'stores', 20, 'A white dune, right across the floor. You leave footprints.'],
        ['The Draughts Board', 'hall', 22, 'The squares are flagstones, black and white. The pieces are millstones. White is winning.'],
      ],
      halls: [['The High Table', 'greathall', 38, 'You can walk about underneath it. The crumbs are up to your knee.'], ['The Forge Floor', 'forge', 36, 'An anvil as big as a barn, and the hammer that goes with it, and the heat like a hand on your chest.'], ['The Long Hearth', 'greathall', 38, 'Whole trees are burning in the grate, with the birds’ nests still in them.'], ['The Bowling Green', 'cavern', 38, 'A hall a hundred paces long, worn down the middle, with a rack of boulders at the near end.'], ['The Empty Plinths', 'statues', 38, 'There were four of them once. You can see where the feet went.'], ['The Weather Room', 'throne', 40, 'There is no roof. There is a cloud, about the size of a table, that seems to have been left on.']],
      chests: [['chest', 'It is a giant’s snuffbox. Between you, you get the lid up.'], ['sacks', 'A purse, the size of a sleeping bag, and what is left in the corners of it.'], ['bones', 'A knight, in very good armor, a good deal flatter than he was. The money has been pressed into one piece.'], ['crate', 'Somebody’s whole wagon has been put on a shelf, with the driver’s strongbox still under the seat, as an ornament.']],
      talk: ['You do not fight one. You fight his ankles, and hope.', 'Spread out. If you all stand together it is only the one boulder.', 'They are not stupid. They are just a long way up, and it takes a while for things to get there.'],
      lose: ['Somebody picks you up, between finger and thumb, and puts you on the windowsill, with the others.', 'He says that he is sorry, he did not see you there. Perhaps he even is.'],
    },
    demons: {
      walls: [['basalt', 'ash'], ['basalt', 'rock'], ['abyss', 'ash'], ['abyss', 'slab']], arena: 'cinder', land: ['ash', 'redland', 'moor'], ground: 'n',
      rooms: [
        ['The Room Upside Down', 'abbey', 18, 'The candles are on the floor, burning downward. You feel that you ought to be holding on to something.'],
        ['The Red Larder', 'stores', 13, 'Hooks, and a smell of cloves. You decide, all together, that it is pork.'],
        ['The Wall of Mouths', 'cult', 14, 'They are only carvings. They are all saying the same word, a letter at a time, down the whole length of the wall.'],
        ['The Choir Practice', 'cult', 16, 'Nobody is here. The singing goes on, and stops while they turn the page, and goes on.'],
        ['The Burned Nursery', 'burned', 12, 'A rocking horse. It is rocking. It has been painted a very cheerful red, quite recently, and it is not paint.'],
        ['The Hanging Doors', 'gate', 16, 'Doors, dozens, on chains from the roof, with no walls round them. One of them has a light under it.'],
        ['The Confession Box', 'office', 12, 'There is somebody in the other half. You can hear them listening.'],
        ['The Warm Floor', 'forge', 13, 'It gives a little under your boots. It has a pulse.'],
        ['The Tar Pit', 'pit', 16, 'Something down there blows a bubble, and the bubble says “Oh, thank goodness.”'],
        ['The Collection', 'statues', 14, 'Shoes. One of each pair. They have been put in order of how fast the owner was going.'],
        ['The Long Joke', 'cult', 12, 'It has been written on the walls in one line that goes round and round and down. You do not read to the end. One of you does, and will not say.'],
        ['The Ash Garden', 'burned', 15, 'Black roses, made of paper-thin iron. They turn toward you as sunflowers do.'],
      ],
      halls: [['The Pit of Morning', 'pit', 28, 'A red light comes up out of the floor, just like dawn, and it is the only thing in here that is not beautiful by accident.'], ['The Banquet', 'greathall', 26, 'It has been laid with every care. The chairs have straps.'], ['The Unmade Room', 'sanctum', 28, 'The corners have not been finished. You can see where the walls run out.'], ['The Court of Knives', 'cult', 26, 'They hang from the roof, points down, hundreds of them, tinkling, and every one is clean.'], ['The Iron Garden', 'burned', 28, 'Gravel, raked in circles, round something that has been sitting in the middle.']],
      chests: [['altar', 'It is full of wedding rings. There is some money as well, at the bottom, as if by way of apology.'], ['coffer', 'The lid says DO NOT, and you do, and nothing happens, and that is somehow worse.'], ['bones', 'A paladin, on his knees, with his back to the wall. He had put his purse out beside him, as you might for the milkman.'], ['chest', 'It screams when you open it. Then it stops, and says, in a small voice, “Take it, then.”']],
      talk: ['Whatever it offers you, it is already yours. That is how they do it.', 'Plain steel only tickles them. You will want it blessed, or better.', 'If it uses your mother’s voice, it is not your mother. I know that you know that. You will not know it then.', 'They hate each other a good deal more than they hate you. It has never been the slightest use.'],
      lose: ['It says your name. It has it right, now, and it will not be giving it back.', 'There is laughing, and then there is a bell, and then you are asked to join in.'],
    },
    devils: {
      walls: [['marble', 'marble'], ['basalt', 'marble'], ['abyss', 'marble']], arena: 'cinder', land: ['ash', 'redland'], ground: 'n',
      rooms: [
        ['The Waiting Room', 'office', 14, 'Rows of chairs, and a dispenser with a paper number in it. Your number is four hundred million and six. They are serving nine.'],
        ['The Filing Hall', 'library', 18, 'Cabinets to the ceiling, and it is all in order, and there is a drawer with your name on it, and it is not empty.'],
        ['The Stamp Room', 'office', 13, 'Nine thousand rubber stamps. Eight thousand, nine hundred and ninety-nine of them say REFUSED.'],
        ['The Oath Stones', 'statues', 15, 'Everybody who ever signed is carved here, very small, holding up the next one.'],
        ['The Kennels, Third Class', 'kennel', 14, 'The straw is clean, and the brass is polished. The bones have been put in the bin marked BONES.'],
        ['The Drill Floor', 'barracks', 18, 'White lines on the marble, and every footprint in the ash is inside one.'],
        ['The Penalty Clause', 'cult', 14, 'Something is being done in here to somebody who left before the end of his notice. He nods to you.'],
        ['The Gift Shop', 'stores', 12, 'Little snow globes. In each of them there is a house, and if you shake it the lights come on.'],
      ],
      halls: [['The Court of Small Print', 'throne', 28, 'Every inch of the walls is covered in writing too fine to read, and you have the feeling you have already agreed to it.'], ['The Tribunal', 'throne', 30, 'A bench so high that you cannot see who is behind it. There is a dock, and it has been measured for you.'], ['The Parade Hall', 'gate', 28, 'Nine banners, nine braziers, and nine empty places in the front rank.'], ['The Archive of Questions', 'library', 28, 'Boxes and boxes, tied in red tape. The labels are all names, and under every name the one word: WHY.']],
      chests: [['coffer', 'Petty cash. It is all there. There is a note of the interest.'], ['chest', 'Unclaimed property. You sign for it. You do not see any way out of signing for it.'], ['altar', 'Bribes, set out with cards: refused, refused, refused, noted, refused.']],
      talk: ['Do not sign anything. Do not say “of course.” Do not say “I promise.”', 'They keep their word. It is a dreadful thing to see it done.', 'Silver will do some of them, and the rest want something with a spell on it.'],
      lose: ['It is all quite in order. You are asked to take a seat, and a number.'],
    },
    elemental: {
      walls: [['basalt', 'rock'], ['cave', 'rock']], arena: 'cave', land: ['redland', 'heath'], ground: 'n',
      rooms: [
        ['The Salt Room', 'cavern', 14, 'White crystals, as clear as windows. There is a fly in one of them, older than the hills.'],
        ['The Bellows', 'forge', 16, 'The hill breathes in, and all of your cloaks go forward. The hill breathes out.'],
        ['The Broken Pots', 'stores', 12, 'Shards, waist-deep, and every one has half a face on it. They are glad to see you, on one side.'],
        ['The Glass Beach', 'cavern', 14, 'The sand has melted, and set again, in the shape of waves.'],
        ['The Dripping Fire', 'forge', 16, 'It comes down the wall as slowly as honey, and hisses when it gets to the floor, and goes on burning.'],
        ['The Four Winds', 'gate', 18, 'There are four doorways, and a gale is coming in through every one of them. It does not seem to go out.'],
        ['The Shipwreck', 'burned', 18, 'It is under a hill and forty miles from the sea. The lamp in the cabin is lit.'],
      ],
      halls: [['The Heart of the Kiln', 'forge', 26, 'Bricks, white hot, and in the middle of them a carpet, and some cushions, and a hookah, going.'], ['The Eye', 'cavern', 34, 'The wind goes round the walls so fast you could lean on it. In the middle there is no wind at all, and a lamp.']],
      chests: [['crate', 'Potter’s stock, packed in straw. One of the pots rattles.'], ['coffer', 'The lock has melted, and the lid has not, and there is a knack to it.']],
      talk: ['It is not wicked. It is weather. You do not have to like it any better for that.', 'Fight fire with nearly anything else.', 'Ordinary iron goes straight through some of them, and comes out the other side warm.'],
      lose: ['You are blown out like candles, all together, and the smoke goes up in one line.'],
    },
    underdark: {
      walls: [['cave', 'rock'], ['basalt', 'slab'], ['stone', 'slab']], arena: 'cave', land: ['highland', 'moor'], ground: 'n',
      rooms: [
        ['The Lightless Street', 'causeway', 16, 'House fronts, a gutter, and lamps that give out dark. You bump into a horse trough.'],
        ['The Slave Weighing', 'office', 13, 'Scales, a ledger, a stool. In the ledger there is a column for sighs.'],
        ['The Mushroom Market', 'grove', 14, 'Stalls, with awnings, and no idea why they need awnings. Prices are by weight, and you do not know the units.'],
        ['The Spider Stable', 'web', 16, 'Saddles, with eight straps apiece. The mounts are upstairs, on the ceiling.'],
        ['The Grudge Wall', 'library', 14, 'Every wrong since the world began, cut small, in rows. The last entry is about a door that was left open. It was you.'],
        ['The Silent Bells', 'shrine', 18, 'They have been ringing for a thousand years, on a note only the bats can hear. The bats have left.'],
        ['The Blind Fish', 'pool', 14, 'They come to the edge when they hear you, white as candles, and all of them open their mouths.'],
        ['The Bottomless Drop', 'shaft', 24, 'You let a stone go. You wait. You talk about other things. After a while there is a very small sound.'],
        ['The Poison Garden', 'grove', 13, 'Beds of it, neatly edged, and a wrought-iron seat, for looking at the view.'],
      ],
      halls: [['The Matron’s Parlor', 'web', 24, 'Black silk, black glass, and one white cup.'], ['The Gallery of Regards', 'statues', 26, 'It is a very long room, and everyone in it has turned to stone while trying to hide behind someone else.'], ['The Royal Burrow', 'throne', 34, 'Red carpet, gold ropes, and walls that have been polished smooth by something going round and round.'], ['The Thane’s Counting-House', 'armory', 20, 'Coin, in columns, like a forest of small trees, and between the trees a desk.']],
      chests: [['coffer', 'It is locked in four ways, and then somebody has scratched HA on it, in Dwarvish.'], ['bones', 'A surface man, a peddler. He had walked for eleven years, by the notches on his stick, and nearly got up.'], ['chest', 'Black lacquer, a spider on the lid. It is only a very good drawing. You did jump.']],
      talk: ['They can see you a long way before you can see them. Put the lamp out, or put it on a pole.', 'They will offer you a bargain. It will be a good one. That is how you will know.', 'I would sooner meet ten of the grey ones than one of the pretty ones.'],
      lose: ['Somebody enters you in a book, under Assets, and then, after looking at you again, under Repairs.'],
    },
    dragon: {
      walls: [['cave', 'rock'], ['basalt', 'rock'], ['stone', 'slab'], ['cave', 'gravel'], ['marble', 'slab']], arena: 'cave', land: ['redland', 'highland', 'ash', 'moor'], ground: 'n',
      rooms: [
        ['The Doormat', 'bones', 16, 'Shields, laid flat, hundreds of them, for something to wipe its feet on.'],
        ['The Cold Hearths', 'camp', 14, 'Eleven camps, one on top of the other. Everyone who ever came up here stopped in this place to be brave.'],
        ['The Petition Box', 'office', 13, 'A box, with a slot. It is full of letters. They all begin, May It Please You.'],
        ['The Melted Knights', 'statues', 16, 'You had taken them for a row of candlesticks.'],
        ['The Oath Stone', 'shrine', 16, 'A slab, with a claw mark across it a foot deep, and hundreds of small handprints set round the edge.'],
        ['The Egg Sand', 'den', 18, 'Black sand, warm as bread. There are hollows in it, and somebody has been turning what was in the hollows.'],
        ['The Shed Skin', 'cavern', 20, 'It lies right across the cavern like a dropped sail. You can walk down the inside of a leg.'],
        ['The Servants’ Hall', 'hall', 14, 'Long tables, tin plates, a rota. BRASS on Mondays, SILVER on Tuesdays. All the rest of the week it is GOLD.'],
        ['The Bad Pennies', 'hoard', 15, 'A heap of coin, thrown out in a corner. They are forgeries. It could tell.'],
        ['The Bell Rope', 'kennel', 18, 'It runs up into the roof. There is a card on it: IN THE EVENT OF HEROES.'],
        ['The Smoke Hole', 'cavern', 24, 'A shaft, going up to a coin of sky. The walls of it are as black and as smooth as a gun.'],
        ['The Portrait Gallery', 'ravencourt', 18, 'Kings, in gilt frames, in the order in which they were eaten.'],
      ],
      halls: [['The First Bed', 'hoard', 30, 'Gold, in a drift, with a hollow in the middle worn by something turning round three times before it lay down.'], ['The Treasury Floor', 'hoard', 34, 'You had thought that you knew what a lot of money looked like.'], ['The Roost', 'cavern', 34, 'The end of the cave is open to the air, and to a very long drop, and the floor is white with droppings and bones.'], ['The Audience Cave', 'throne', 32, 'There is a line on the floor, where people are to kneel, and it is scorched up to exactly that line.'], ['The Glass Floor', 'hoard', 32, 'The sand has been struck so often that it is one sheet, and you can see yourselves in it, and something above you.'], ['The Hall of Scales', 'throne', 32, 'It is lined with them, from floor to roof, like tiles. They are all from the same animal.']],
      chests: [['chest', 'Somebody else’s crown jewels, still in the box, with the packing slip.'], ['coffer', 'The housekeeping. It keeps its small change apart. Its small change is your idea of a fortune.'], ['bones', 'He is inside his armor, and the armor is all in one piece now. There is a satchel under him that hardly got singed.'], ['sacks', 'Tribute, not yet unpacked. The label says FROM THE GRATEFUL PEOPLE OF, and then somebody could not go on.']],
      talk: ['Do not all stand together. I cannot put it any plainer than that.', 'It will talk to you. It likes to talk. Do not get interested.', 'It knows what it has got, to the penny. If you take so much as a spoon, it will wake up.', 'Everyone who tells you how to kill one has never seen one.'],
      lose: ['It turns round three times on what is left of you, and settles, and sighs.', 'There is a bright light, and then there is a row of candlesticks.'],
    },
  };

  /* rooms that could be under anywhere; the last few suit caves as well */
  const ANYROOMS = [
    ['The Turnstile', 'gate', 12, 'One person at a time, says the notice. It counts you. It gets a different number.'],
    ['The Umbrella Stand', 'stores', 11, 'Spears, halberds, a banner, and one umbrella. They have been left by people who meant to come back for them.'],
    ['The Half-Door', 'office', 11, 'There is a counter, and a bell. You ring the bell. You all look at the one who rang the bell.'],
    ['The Long Echo', 'cavern', 16, 'You say something, and a moment later you hear it again, a little better expressed.'],
    ['The Old Well-Head', 'pool', 14, 'A round of worn stone. Pennies wink at the bottom of it, and so does something else.'],
    ['The Lamp Room', 'stores', 11, 'Hooks, wicks, a barrel of oil, and a list of who took a lamp and who brought it back.'],
    ['The Broken Bridge', 'causeway', 18, 'Somebody has put a plank across. Somebody has written ONE AT A TIME on the plank.'],
    ['The Workmen’s Hut', 'camp', 10, 'The people who built this place left their boots by the stove. It is a very old stove.'],
    ['The Dead Garden', 'grove', 13, 'Tubs of earth, and sticks in the earth, and a small label on each of the sticks, saying what it would have been.'],
    ['The Cloakroom', 'barracks', 11, 'Coats, two hundred years of them, by date. The newest one is still wet.'],
    ['The Crossed-Out Map', 'office', 12, 'A plan of the whole place, cut in the wall, and somebody has been over it with a chisel, removing one room.'],
    ['The Blocked Arch', 'causeway', 14, 'Bricks, and behind the bricks, very quietly, somebody taking out bricks.'],
    ['The Drip', 'pool', 13, 'It has been falling on that one stone for a thousand years, and it has very nearly made its point.'],
    ['The Lost Property', 'stores', 12, 'Gloves, mostly. One glass eye. A wedding dress, folded in paper, never worn.'],
    ['The Chimney', 'cavern', 20, 'A draft goes up it with a noise like somebody blowing across a jug. A long way above there is a star.'],
    ['The Resting Place', 'camp', 12, 'A dry corner, a ring of old ash, and scratched above it: GOOD FOR ONE NIGHT.'],
  ];
  const SECRETS = [
    ['chest', 'A dry little closet, and a box, and forty years of somebody’s small dishonesties.'],
    ['coffer', 'The builders left themselves a cupboard. They always do. In it is what they had not told the owner about.'],
    ['chest', 'Somebody shut himself in here with everything that he valued. There is no sign of him. He must have thought of something better.'],
    ['sacks', 'It was walled up in a hurry, with the trowel still in the sack.'],
    ['coffer', 'There is a chair, a candle and a locked box. It is the only cozy place that you have seen all day.'],
    ['chest', 'The dust in here has never been walked on. You are almost sorry.'],
    ['coffer', 'A priest’s hole. The priest got away, but he was made to travel light.'],
    ['crate', 'Three bottles of something very good, long since turned, and behind the bottles what they were there to hide.'],
    ['chest', 'FOR EMERGENCIES, says the lid. You talk it over, and decide that this is one.'],
    ['coffer', 'It is a very small room to have such a very good lock.'],
  ];

  /* ---------- towns, people and places ---------- */
  const TOWNS = [
    'a town with one good street and a long memory', 'a small gray place that people pass through on the way to somewhere with a view', 'a town that grew up round a well and has never got over it',
    'a tidy town, with window boxes, and the shutters behind the window boxes closed', 'a hill town, all steps, where the dogs have strong back legs', 'a market town that has not had a market since the spring',
    'forty chimneys, a duck pond and an opinion about its neighbors', 'a town where everybody nods to you, and then goes in and bolts the door', 'a proud town, with a wall, and washing on the wall',
    'a place with nine roads into it and, lately, nobody coming in by any of them', 'a brick town in a stone country, and rather pleased with itself', 'a town that you can smell, on a good day, by its bread',
    'an old town, with worn steps, and wet cobbles, and a clock that is right about the weather', 'a town of weavers and arguers', 'a town of slate and rain, and very good soup',
    'a crossroads that somebody once put a roof on', 'a town that has burned down twice, and has buckets', 'a prosperous town, or was until harvest',
  ];
  const INN = ['Patient Heron', 'Crooked Ladle', 'Blind Magistrate', 'Copper Pillow', 'Second Candle', 'Idle Drover', 'Honest Goose', 'Sleeping Bishop', 'Barefoot Pilgrim', 'Moulting Swan', 'Lucky Widow', 'Upright Mole', 'Reluctant Badger', 'Borrowed Bed', 'Grateful Trout', 'Painted Cartwheel', 'Wool Nightcap', 'Quiet Bell', 'Thirsty Hare', 'Last Dry Room', 'Folded Letter', 'Warm Brick', 'Two Slippers', 'Lamplit Owl', 'Good Night'];
  const TAVERN = ['Leaking Boot', 'Merry Undertaker', 'Pickled Pike', 'Third Barrel', 'Bent Penny', 'One-Eyed Fiddler', 'Singing Bucket', 'Broken Stool', 'Whistling Oyster', 'Fat Friar', 'Lost Elbow', 'Sulking Parrot', 'Hammered Thumb', 'Wrong Hat', 'Empty Purse', 'Black Cork', 'Dancing Ram', 'Loose Tongue', 'Hangman’s Day Off', 'Foaming Dog', 'Paid Bill', 'Bishop’s Nephew', 'Burned Pie', 'Low Beam', 'Fourth Wall'];
  const SURNAMES = ['Brack', 'Ollen', 'Tarrow', 'Sedge', 'Marl', 'Hobday', 'Crake', 'Winnow', 'Thrale', 'Stobb', 'Garth', 'Lorne', 'Kettering', 'Underhay', 'Ames', 'Birk', 'Cobb', 'Dunnock', 'Eave', 'Farrow', 'Gadd', 'Inch', 'Jessop', 'Kyte', 'Lusk', 'Mabb', 'Nettle', 'Oake', 'Purslow', 'Rooke', 'Sallis', 'Tupper', 'Uffley', 'Vetch', 'Whin', 'Yarrow', 'Bodkin', 'Spurling', 'Tansy', 'Wragg'];
  const RANKS = ['Sergeant', 'Old', 'Corporal', 'Captain', 'Master', 'Dame', 'Ensign', 'Aunt', 'Drill-Master', 'Lame'];
  const SAINTS = ['Orla', 'Tobit', 'Wenna', 'Aldous', 'Perpetua', 'Cuthman', 'Ivo', 'Sidwell', 'Hilary', 'Osyth', 'Brannoc', 'Piran', 'Morwenna', 'Neot', 'Frideswide', 'Crispin', 'Ursel', 'Swithun', 'Kew', 'Blaise'];
  const CHAPELS = ['the Dawn', 'the Lamp', 'the Open Hand', 'the First Snow', 'the Good Shepherd', 'the Three Bells', 'the Mended Cup'];
  const HALLS = ['The Moot Hall', 'The Town Hall', 'The Assembly Rooms', 'The Tithe House', 'The Long House', 'The Guildhall', 'The Old Exchange', 'The Council House', 'The Clerk’s Office', 'The Meeting House'];
  const YARDS = ['The Drill Yard', 'The Practice Ring', 'The Butts', 'The Tiltyard', 'The Sawdust Ring', 'The Long Shed'];
  const BOARDS = [
    'A board with notices nailed to it. LOST, ONE COW. FOUND, ONE COW. The dates are a week apart, and somebody has written, It is not the same cow.',
    'A horse trough, and a small girl sitting on it. “Are you them?” she says. She looks at you all in turn. “All right,” she says.',
    'The town stocks. They are empty. The seat has been polished by use, and somebody has left a cushion.',
    'A statue of the founder, pointing. He used to point at the hall. Somebody has turned him round to point at the inn.',
    'A dog falls in beside you, walks you as far as the well, sits down, and will not go one step farther north.',
    'An old man is sweeping the street. He sweeps round your feet. “Mind how you go,” he says. “I shall only have to do it again.”',
    'Every door that you pass has a sprig of something nailed to it. The sprigs are fresh, and the nails are not.',
    'A market stall, with nobody at it. There is a tin with a slot, and a card: HONESTY. The tin is chained down.',
    'The town clock says ten past four. It is not. There is a wreath on the ladder.',
    'A window opens over your heads, and somebody says, “That is never all of them.” The window shuts.',
  ];
  const ROADS = [
    'The road goes south, with grass down the middle of it. There are other towns down there, with other people’s troubles.',
    'A milestone. The number has been scratched out, and somebody has cut TOO FAR.',
    'The south road. A carter coming up it lifts his hat to you, looks past you, and turns his cart round.',
    'From here you can see three days’ walk, and a storm at the far end of it. The road goes straight there.',
    'A gate across the road, with a bar, and a hut, and no one in the hut. They have left the kettle on.',
    'The road forks. The signpost has two arms, and they are both pointing the same way.',
    'A bench, facing south. Somebody has cut a row of names in the back of it, and the dates that they left.',
  ];
  const SHRINES = [
    ['The Leaning Saint', 'A saint in a niche, worn as smooth as soap, leaning out a little, as if to hear you better.'],
    ['The Nine Steps', 'Nine steps go up a bank to nothing at all. You sit on the top one. It is very quiet, and you sleep.'],
    ['The Bell in the Tree', 'A tree has grown round a chapel bell. When the wind blows you can hear it, a long way in.'],
    ['The Dry Spring', 'There is a cup on a chain and a stone bowl. The bowl was dry when you got here.'],
    ['The Pilgrims’ Wall', 'Thousands of small stones, each put there by someone, each with a thumbprint of whitewash.'],
    ['The Lamp on the Hill', 'A lamp in an iron cage. Nobody has ever been seen to fill it, and people have sat up.'],
    ['The Stone Table', 'A slab on four stones, with bread on it. The bread is fresh. You leave something in its place.'],
    ['The Listening Post', 'An oak post with a hand carved in it, held up for silence. The birds stop, too.'],
    ['The Hermit’s Roof', 'Four posts and a good roof. The hermit has gone to heaven, says a card. PLEASE WIPE YOUR FEET.'],
    ['The Blue Door', 'A door, by itself, in a field, painted blue. On the other side of it is the same field. You feel better.'],
    ['The Mothers’ Cairn', 'White pebbles, and small shoes. No one could be unkind here. Nothing has been.'],
    ['The Broken Chapel', 'Three walls and a window. The evening comes in through the glass, and lies on the floor in colors.'],
    ['The Old Oak of Oaths', 'Ribbons in the branches. Every one is a promise, and the tree has kept its side.'],
    ['The Stone Boat', 'A boat, cut from a single rock, a hundred miles from the sea, for a saint who was never wrong before.'],
    ['The Warm Stone', 'It is only a stone. Snow does not lie on it. You put your backs against it, all in a row.'],
    ['The Beehive Cell', 'One round room, with a hole in the roof for the prayers to go out by, and the bees to come in.'],
    ['The Tall Friend', 'A standing stone with a face so worn that it is only an expression. It is a kind one.'],
    ['The Candle Cave', 'A thousand stubs of candle, and one alight. There is always one alight. You light the next.'],
    ['The Ferryman’s Rest', 'The saint who carried the river across the people, says the stone. You think they got that the wrong way round.'],
    ['The White Hart', 'He is cut in the turf of the hill, a hundred feet long, and someone still comes out and weeds him.'],
    ['The Quiet Yard', 'Graves, very old, and all of them of old people. You had not thought how restful that would be.'],
    ['The Sundial', 'It tells the right time at night. It has never been explained. The grass round it is soft.'],
    ['The Little Door', 'A shrine as high as your knee, with a door in it. There is a light on inside. You knock, and leave it at that.'],
    ['The Rain Stone', 'It is raining everywhere except here.'],
    ['The Empty Plinth', 'She got down off it, the story goes, to help someone, and has not come back yet. They keep it dusted.'],
  ];
  const HEALERS = [
    ['Goody Tansy’s Cottage', 'Herbs, cats, a kettle. “That will want stitching,” says Goody Tansy, before you are through the gate.'],
    ['The Bonesetter’s Yard', 'He used to do horses. “Same thing,” he says, and rolls his sleeves up. “You bite less.”'],
    ['The Beekeeper', 'He puts honey on everything. It works on everything. He does not know why either.'],
    ['Sister Marrow’s Hut', 'She was with the army for twenty years. “Boots off,” she says. “All of you. Now, then.”'],
    ['The Goat-Woman', 'You are made to drink something. It is warm. You do not ask, and the goat does not say.'],
    ['The Quiet Brothers', 'Three monks, a clean bed and no conversation at all. It is what you needed.'],
    ['The Leech Pond', 'An old man in waders looks you over. “No charge,” he says. “They could do with the exercise.”'],
    ['The Midwife’s House', '“Is anyone having a baby?” she says. “No? Then sit down, and do not fuss.”'],
    ['Doctor Gripe, Retired', 'He says he has retired. He says it all the time he is washing his hands.'],
    ['The Charcoal-Burner’s Wife', 'She has a salve for burns, and a salve for bites, and a look for people who go looking for either.'],
    ['The Moss Witch', '“Everyone says witch,” she says, tying the knot with her teeth. “Nobody ever says thank you.”'],
    ['The Shepherd’s Bothy', 'There is a fire, a dog, and a tin box with a red cross on it, that has been used a good deal.'],
    ['The Salt Baths', 'Steam comes up through the rocks. You go in groaning, and come out pink.'],
    ['The Tooth-Puller’s Cart', '“While you are here,” he says to one of you, thoughtfully, when he has done the rest.'],
    ['Old Nan Fennel', 'She has buried four husbands, and never, she says, lost a patient.'],
    ['The Hedge-School', 'Eleven children recite the bones of the hand while their teacher sets yours.'],
    ['The Hermit of the Ditch', 'He lives in a ditch. It is a remarkably clean ditch. He has very gentle hands.'],
    ['The Weaver’s Loft', 'She sews you up in green thread. It is all she has. It is very neat.'],
    ['The Soup Kitchen', '“First soup,” says a large man in an apron. “Then we shall see what is left that is wrong with you.”'],
    ['The Apple Doctor', 'An orchard, and a man on a ladder. “One a day,” he says, and then he sees you. “Good heavens. Six.”'],
    ['The Old Surgeon', 'He is quite blind. He says that it never was the eyes that did it.'],
    ['The Widow at the Mill', 'She has kept a bed made up ever since the war, for anybody’s son.'],
    ['The Mud Man', 'He packs you in it up to the neck, and lights his pipe, and tells you about his brother.'],
    ['The Lavender Field', 'Two sisters, and a table under a tree. They finish each other’s bandages.'],
    ['The Stillroom', 'Rows of blue bottles, and a girl of about twelve who tells you that her mother is out, and does it perfectly herself.'],
  ];
  const HAMLETS = [
    ['Nether Wick', 'Nine houses and a pump. The pump has a queue, and the queue has views.'], ['Dry Bottom', 'It is neither. It has explained this so many times.'],
    ['Little Hope', 'It is named after a girl. She is eighty now, and sells eggs.'], ['Upper Sill', 'There is no Lower Sill. There is a ledge, and a long drop, and a railing.'],
    ['Crumb', 'Four farms and a bakery. The smell comes out along the road to fetch you.'], ['Hob’s Elbow', 'It is where the road bends. A cart comes off it about once a week, and they live on that.'],
    ['Thimble', 'You could pick it up. Everyone comes out, all eleven, to look at you.'], ['Mickle Barrow', 'They do not farm the round field. They mow it, once a year, and leave the hay.'],
    ['Long Acre', 'One street, one cow, and a bench where the men sit to watch for things to disapprove of.'], ['Pigeon End', 'A tall white dovecote with a very small village in its shade.'],
    ['Stony Tarrant', 'They grow stones. They lift a crop of them every spring. The walls are magnificent.'], ['Fallowby', 'Half the doors have a chalk mark on them. The other half have a new coat of paint.'],
    ['Candle Green', 'They make candles. In every window there is one burning, and it is noon.'], ['Kettlewick', 'A smith, a chapel, and a pond, and a long tale about how the smith got into the pond.'],
    ['Three Chimneys', 'There are four. They have been meaning to do something about it.'], ['Mudwell', 'It is well named, and well drained, and will thank you to use the plank.'],
    ['Sparrow Hatch', 'Under every roof there is a row of nests, and under every row of nests there is a hat.'], ['Old Gate', 'There is a gate. There is no wall. They shut it every night, and feel a good deal safer.'],
    ['Wether Down', 'Sheep, and people who look a little like sheep, and a very fine cheese.'], ['Hen’s Cross', 'It was a saint’s once, but the letters wore off, and one has to call it something.'],
    ['Barley Hatch', 'The last house has been empty since spring. They have kept the garden up.'], ['Tall Trees', 'They cut them down to build the houses. They are still a bit sorry.'],
    ['Clatterby', 'Tinkers wintered here once, and stayed. You could hear it from the ridge.'], ['Nine Elms', 'Eight, and a stump with a lantern on it, so that nobody will be confused.'],
    ['Lower Quiet', 'They talk in whispers. It is nothing sinister, they whisper. They have just got the baby off.'],
  ];
  /* lairs: [who might live there, icon, ground, name, what you see, afterward] */
  const LAIRS = [
    ['beast', 'cave', 'cave', 'The Bone Hollow', 'A hollow under a bank, with a path worn to it, and no birds anywhere near.', 'The hollow is empty. A thrush has moved into the bank.'],
    ['beast', 'cave', 'cave', 'The Dripping Cave', 'A low cave behind a curtain of water. The mud in front has been trodden by a great many feet, all bare.', 'The water comes down, and nothing comes out.'],
    ['beast', 'ruin', 'forest', 'The Fallen Barn', 'A barn on its knees in the nettles. Something has been in and out by the hayloft.', 'The nettles have started on the doorway.'],
    ['beast', 'cave', 'forest', 'The Lightning Oak', 'An oak split to the root, and a great dark den in the split. It smells like a wet dog and an old war.', 'Somebody has hung a horseshoe in the split.'],
    ['beast', 'cave', 'hills', 'The Gully', 'A crack in the hill with ribs at the bottom. Sheep, chiefly. Chiefly.', 'Rain has washed the gully out. It is just a gully.'],
    ['beast', 'ruin', 'plains', 'The Dead Orchard', 'Forty apple trees, dead in their rows, and the long grass moving in between them, against the wind.', 'One of the trees has a green twig on it.'],
    ['beast', 'cave', 'hills', 'The High Ledge', 'A ledge with a good view of the road. Too good. There is a drift of hooves under it.', 'A pair of ravens has the ledge now, and is improving it.'],
    ['beast', 'ruin', 'swamp', 'The Sunk Cart', 'A cart, up to its axles, with the shafts in the air. Whatever ate the horse has not gone far.', 'The cart has gone down another foot.'],
    ['beast', 'cave', 'cave', 'The Old Quarry Hole', 'The quarrymen left it in the middle of a shift. The picks are still standing in the face.', 'Somebody has come back for the picks.'],
    ['folk', 'camp', 'forest', 'The Smoky Clearing', 'Tents, a cook-fire, and a line of washing that has been stolen from at least three sorts of people.', 'Ash, tent pegs, and a sock.'],
    ['folk', 'tower', 'keep', 'The Broken Watchtower', 'It was put here to keep a lookout for the sort of people who are now living in it.', 'The tower is empty, and the view is as good as ever.'],
    ['folk', 'camp', 'hills', 'The Palisade', 'Sharpened stakes, a ditch, and a gate made from a wagon. They have put a flowerpot by the gate.', 'The stakes have gone for somebody’s fence. The flowerpot has been left.'],
    ['folk', 'ruin', 'keep', 'The Roofless Inn', 'THE TRAVELER’S JOY, says the sign, by one hinge. There is a light in the cellar.', 'The sign has come down. Somebody has taken it for the wood.'],
    ['folk', 'cave', 'cave', 'The Lookout Rocks', 'Rocks, and a rag on a stick. As you watch, the rag is taken down.', 'The stick is still there, with nobody’s rag on it.'],
    ['folk', 'ruin', 'keep', 'The Old Granary', 'Stone, square and windowless. It was a very good place to keep grain, and is a very good place to keep other things.', 'They are putting grain in it again.'],
    ['folk', 'camp', 'plains', 'The Wagon Ring', 'Nine wagons in a ring, none of them with the same name on the side. Somebody is playing a mouth organ, badly.', 'The owners have been for their wagons. There are two left over.'],
    ['folk', 'tower', 'keep', 'The Signal House', 'A stone hut with a beacon on the roof. It has been lit on the wrong nights lately, for the wrong ships.', 'The beacon has been swept out, and laid ready.'],
    ['folk', 'camp', 'swamp', 'The Stilt Huts', 'Huts on poles over the brown water, and every ladder pulled up but one.', 'The herons have taken the poles.'],
    ['dead', 'ruin', 'crypt', 'The Lonely Grave', 'One grave, by itself, a good way from the road, with an iron cage on it. The cage was to keep something in.', 'Somebody has put flowers through the bars.'],
    ['dead', 'ruin', 'barrow', 'The Low Barrow', 'A long green mound. The turf has been folded back at one end, neatly, like a bed.', 'The turf has been put back, and has taken.'],
    ['dead', 'ruin', 'crypt', 'The Drowned Church', 'The tower leans, the nave is a pond, and there are lights in the pond.', 'It is only water, and the reflection of a tower.'],
    ['dead', 'ruin', 'plains', 'The Gallows Field', 'Three posts and a crossbeam. It is not the ropes that you do not like. It is that they are empty.', 'Somebody has cut the posts down and planted beans.'],
    ['dead', 'tower', 'crypt', 'The Plague House', 'A red cross on the door, and the door nailed up. The nails have been pushed out from the back.', 'It has been limed, and shut, and prayed over, and the cross has been painted out.'],
    ['dead', 'ruin', 'forest', 'The Lost Patrol', 'Helmets on sticks, all in a line, along an old ditch. They look toward you as you come up.', 'You took the helmets down. It seemed right.'],
    ['any', 'ruin', 'keep', 'The Folly', 'Some lord’s joke: half a castle, built that way. Something has not seen the joke, and has moved in.', 'It is half a castle again, and only that.'],
    ['any', 'cave', 'cave', 'The Whistling Hole', 'Wind goes in, and whistles, and today there is something in there whistling back.', 'It whistles. It is quite tuneless now, which is a relief.'],
    ['any', 'ruin', 'hills', 'The Stone Circle', 'Eleven stones. The grass inside is black, and there are fresh tracks going in, and none out.', 'The grass is coming through, a thin, astonished sort of green.'],
    ['any', 'ruin', 'keep', 'The Burned Mill', 'The wheel still turns. There is nothing on the other end of it. There is something upstairs.', 'The miller’s son has been to look at the roof, and thinks that it could be done by spring.'],
    ['any', 'cave', 'cave', 'The Sinkhole', 'The field fell in on a Sunday. A ladder has been put down it, and has been pulled in.', 'They have fenced it, and put up a sign, and children throw things in.'],
    ['any', 'tower', 'keep', 'The Leaning Tower', 'It leans over the road, as if it were reading your map. There are gnawed things under the window.', 'The tower leans, and looks out of its windows at nothing in particular.'],
    ['any', 'ruin', 'forest', 'The Hunting Lodge', 'Antlers over the door. Somebody has added to the collection, and it is not all deer.', 'You have taken down the ones that were not deer.'],
    ['any', 'cave', 'swamp', 'The Black Pool', 'It has no bottom, they say, and no fish, and no reason for the wet marks that go up the bank and away.', 'There are midges over the pool. It is the most ordinary thing that you have ever seen.'],
  ];
  const WITS = new Set(['goblin', 'orc', 'kobold', 'gnoll', 'giant', 'witch', 'human', 'bandit', 'elf', 'dwarf', 'lizard']);

  /* kinds that will stand in the same room without eating one another */
  const COMPANY = [
    'giantrat direrat ratking wererat', 'centipede tunnelcentipede gravecrawler', 'bigspider giantspider huntsman spiderkin broodmother', 'wolf worg direwolf winterwolf', 'soldierant stagbeetle firebeetle',
    'goblin goblinsniper wolfrider goblinwitch worg wardog bugbear', 'hobgoblin hobsergeant wardog goblin', 'orc orcchampion orcshaman ogre halfogre skullsplitter', 'kobold koboldguard firedrake', 'gnoll worg',
    'cutpurse brigand outlawarcher brigandcaptain berserker wardog duelist sellsword hedgewizard battlemage', 'cultist acolyte blackpriest imp spite', 'lizardman lizardpriest lizardking crocodile hydra5', 'frogling giantleech crocodile', 'drowned zombie boghag bogshambler', 'troll ogre bogshambler',
    'skeleton bonearcher zombie barrowguard graveknight ghoul ghast wight emptyarmor blackknight mummy mummylord', 'shadow wraith spectre ghost banshee wight vampire blackknight', 'vampire vampirelord spectre nightmare graveknight', 'bonecolossus graveknight skeleton', 'lich mummylord blackknight fleshgolem shriekingskull', 'gatehound hellhound nightmare',
    'fungusman funguselder shrieker sporeling stranglevine', 'moonstruck wolf worg direwolf werewolf loupgarou', 'moonstruck wereboar boar', 'moonstruck weretiger', 'werebear brownbear',
    'apprentice hedgewizard battlemage conjurer archmage spellblade imp flyingblade emptyarmor gargoyle fleshgolem stonegolem irongolem stalker ravenguard sellsword djinni',
    'frostrevenant frostwight skeleton', 'snowwitch iceimp winterwolf icecolossus yeti', 'frostgiant winterwolf yeti', 'youngwhite whitedragon iceimp', 'halfogre ogre ogremagus troll ettin hillgiant', 'cyclops hillgiant', 'stonegiant earthelemental stonegolem', 'firegiant hellhound salamander magmacolossus', 'cloudgiant griffon ogremagus', 'stormgiant airelemental waterelemental', 'titan stonegiant irongolem',
    'dragoncultist scaledknight drakeguard firedrake cultist', 'kobold koboldguard drakeguard', 'youngred youngblue youngblack youngwhite drakeguard dragoncultist scaledknight', 'reddragon bluedragon greendragon blackdragon whitedragon drakeguard scaledknight', 'bonedragon graveknight dragoncultist', 'gloomdragon shadow spectre',
    'spite gutterfiend maw bonefiend temptress apefiend carrionfiend clawfiend bladefiend chaosspawn flametyrant cultist acolyte emberling gargoyle', 'imp hellhound glaivedevil fallenherald nightmare chaindevil horneddevil icedevil gatehound pitlord inquisitor cultist efreeti',
    'fireelemental emberling salamander efreeti magmacolossus', 'airelemental tempest djinni stalker stormcrawler waterelemental', 'greydwarf greythane tunnelhulk', 'darkelf darkelfmage darkelfpriestess spiderkin giantspider broodmother', 'mindleech darkelf hookbeast', 'deepdreamer drowned chaosspawn', 'brassbull stonegolem gargoyle', 'harpy manticore',
  ].map(s => s.split(' '));
  const friendsOf = id => new Set(COMPANY.filter(g => g.includes(id)).flat().filter(x => x !== id));

  /* who stands beside each named leader, in the order of the stories; '' means alone */
  const GUARDS = [
    ['centipede'], ['sporeling'], [''], ['brigand'], ['hobgoblin goblin', 'orc'], ['frogling', 'lizardman'], ['giantrat direrat', 'wolf'], ['skeleton zombie', 'ghoul', 'barrowguard skeleton'], ['goblin wolfrider', 'orc', 'orcchampion orc'], ['ghoul zombie', 'zombie', 'drowned', 'shadow wight'],
    ['giantspider'], ['sabretooth'], ['gargoyle'], ['apprentice emptyarmor'], ['boar moonstruck', 'werewolf direwolf'], ['lizardman lizardpriest', 'drowned bogshambler'], ['frostrevenant', 'yeti iceimp'], ['ogre', 'ogre', 'halfogre ogre'], ['spite', 'gutterfiend maw', 'bonefiend'], ['dragoncultist firedrake', 'dragoncultist', 'dragoncultist drakeguard', 'drakeguard'],
    ['mammoth'], ['drowned'], ['salamander emberling'], ['strixbear'], ['greydwarf', 'darkelf darkelfmage'], ['glaivedevil imp', 'glaivedevil imp'], ['hillgiant', 'stonegiant'], ['spectre wraith', 'graveknight wight', 'vampire spectre'], ['harpy', 'firedrake drakeguard', 'frostwight'], ['gutterfiend apefiend', 'bonefiend', 'maw carrionfiend', 'clawfiend emberling'],
    ['tyrantlizard'], ['airelemental'], ['brassbull'], ['winterwolf'], ['stalker emptyarmor', 'stonegolem'], ['darkelfmage spiderkin', 'tunnelhulk'], ['apefiend bonefiend', 'clawfiend'], ['frostgiant winterwolf', 'hellhound', 'cloudgiant'], ['horneddevil', 'hellhound', 'icedevil glaivedevil'], ['youngwhite', 'lizardking', 'drakeguard', 'scaledknight'],
    ['waterelemental'], ['gorgemaw'], ['spectre shadow'], ['stonegolem'], ['apefiend carrionfiend', 'clawfiend'], ['horneddevil', 'icedevil'], ['graveknight', 'spectre'], ['firegiant', 'cloudgiant', 'stonegiant'], ['scaledknight', 'youngblue', 'youngred'], ['blackknight', 'vampire', 'graveknight', 'mummylord blackknight'],
  ];
  /* what else is abroad, by the kind of ground */
  const FAUNA = {
    '.': 'wolf boar giantwasp direwolf griffon landshark manticore wyvern chimera hillgiant tyrantlizard roc',
    T: 'wolf bigspider boar stirge centipede giantspider strixbear brownbear stagbeetle giantmantis troll weretiger blightoak hornback tyrantlizard',
    n: 'mountainlion goblin orc kobold ogre harpy griffon troll wyvern ettin manticore chimera cyclops stonegiant hillgiant youngred roc',
    '%': 'frogling stirge giantleech crocodile lizardman giantadder hydra5 bogshambler troll constrictor hydra8 youngblack blackpudding waterelemental',
    '=': 'brigand cutpurse sellsword orc hobgoblin brigandcaptain duelist ogre battlemage spellblade hillgiant cloudgiant',
  };

  /* ---------- small words ---------- */
  const lower = s => s.replace(/^The /, 'the ');
  const an = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
  const at = name => {
    if (/^(Under|Behind|Inside|Beneath) /.test(name)) return name[0].toLowerCase() + name.slice(1);
    const n = lower(name);
    if (/^(the )?(Top|Bottom|Foot) /.test(n)) return 'at ' + n;
    return (/(Stair|Floor|Bench|Chair|Side of Number Nine)$/.test(n) ? 'on ' : 'in ') + n;
  };
  const sentence = s => s[0].toUpperCase() + s.slice(1);
  const NUMBER = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const WAY8 = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
  const toward = (dx, dy) => WAY8[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
  const miles = (dx, dy) => Math.round(Math.max(Math.abs(dx), Math.abs(dy)) + .4 * Math.min(Math.abs(dx), Math.abs(dy)));
  /* a pool dealt out without repeats until it runs dry */
  const dealer = (rng, list) => { let left = []; return ok => { if (!left.length) left = rng.shuffle(list); const i = ok ? left.findIndex(ok) : 0; return left.splice(i < 0 ? 0 : i, 1)[0]; }; };

  /* ---------- how much of a fight something is ----------
     Roughly its hit dice, raised for whatever makes it worse than its hit dice. */
  const threatOf = dict();
  function threat(id) {
    if (threatOf[id]) return threatOf[id];
    const m = MONSTERS[id], t = m.traits || {}, hd = Math.floor(m.hd) + (m.hd % 1) * 10 / 4.5; let k = 1;
    if (t.poison) k += t.poison.k === 'die' ? .22 : .1;
    if (t.paralyze || t.grab || t.hug) k += .12;
    if (t.drain) k += .12 * t.drain;
    if (t.breath) k += .2;
    if (t.gaze || t.petrify) k += .3;
    if (t.regen) k += .1;
    if (t.need) k += .07 * (t.need === 'silver' ? 1 : t.need);
    if (t.magicResist) k += t.magicResist / 170; if (m.ac < 1) k += (1 - m.ac) * .045;
    if (t.half || t.web || t.stench || t.fear) k += .06;
    if (m.atk.length > 2) k += .1;
    if (m.cast) k += (m.cast.type === 'M' && m.cast.lvl >= 8 ? .06 : .035) * m.cast.lvl;
    return threatOf[id] = Math.max(m.weight || .4, (m.hd < 1 ? m.hd : hd) * k);
  }
  const budgetAt = L => L <= 4 ? 2.4 * L : L <= 8 ? 9.6 + 3.4 * (L - 4) : 23.2 + 6.4 * (L - 8);
  /* small things come in rough numbers; heavy ones are counted */
  const some = (n, heavy) => n <= 1 ? 1 : heavy ? n : n === 2 ? '1d3' : n === 3 ? '1d3+1' : n <= 5 ? '1d3+' + (n - 2) : '1d4+' + (n - 2);
  /* room for the largest roster this list can roll, judged by the floor its bodies cover; the full solver
     (Space.formation) is run over every generated room by the checks */
  function fits(mons, w, h, extra = 0) {
    let area = 0, big = 0;
    for (const [id, n] of mons) { const r = Space.body(MONSTERS[id]).r; area += Dice.max(n) * (2 * r + 2.2) * (2 * r + 2.2); big = Math.max(big, r); }
    return big * 2 + 1.5 <= Math.min(w, h) * TILE_FT && area <= (w * h - extra) * 100 * (big >= 7 ? .48 : .56);
  }
  const headroom = mons => Math.max(...mons.map(m => Space.body(MONSTERS[m[0]]).h));
  const STAY = new Set('shrieker sporeling stranglevine clearcube falsechest emptyarmor flyingblade gargoyle stonegolem irongolem fleshgolem blightoak broodmother ratking deepdreamer hollowking icecolossus bonecolossus nightwalker sphinx titan archmage lich inquisitor pitlord vampirelord shriekingskull mummylord ghost funguselder barrowguard'.split(' '));
  /* these are somebody in particular. They turn up by name, or beside one who has a name, never by chance. */
  const SINGULAR = new Set('whitedragon blackdragon greendragon bluedragon reddragon bonedragon gloomdragon archmage lich vampirelord pitlord inquisitor flametyrant titan stormgiant hollowking nightwalker manyeyedorb lizardking deepdreamer loupgarou'.split(' '));
  const OUTSIDERS = { undead: ['frostwight', 'frostrevenant'] };
  const poolOf = theme => THEME_POOL[theme].filter(id => !SINGULAR.has(id) && !(OUTSIDERS[theme] || []).includes(id));
  const roams = id => !STAY.has(id) && MONSTERS[id].mv >= 6 && !(MONSTERS[id].traits || {}).still && !MONSTERS[id].leader;

  /* one or two kinds of creature worth `budget`, from `pool`, that would keep company and fit the place */
  /* nothing a party of this level could have no answer to: plain steel at first, +1 from the fourth level, +2 from the ninth.
     Silver can always be bought, and the first floor of a silver story has some lying in it. */
  const answer = (id, L) => { const n = (MONSTERS[id].traits || {}).need; return !n || n === 'silver' || n <= (L < 4 ? 0 : L < 9 ? 1 : L < 13 ? 2 : 3); };
  function band(rng, { pool, budget, used, L = 20, w = 5, h = 5, tall = 99, most = 8, solo = false }) {
    pool = pool.filter(id => answer(id, L)); const fit = id => { const b = Space.body(MONSTERS[id]); return b.h <= tall && b.r * 2 + 1.5 <= Math.min(w, h) * TILE_FT; };
    const list = pool.filter(id => fit(id) && threat(id) <= budget * 1.12 && threat(id) * most >= budget * .5);
    const all = list.length ? list : pool.filter(id => fit(id) && threat(id) <= budget * 1.7).sort((a, b) => threat(b) - threat(a)).slice(0, 2);
    if (!all.length) return null;
    const lead = rng.weighted(all, id => Math.exp(-(Math.log(threat(id) / (budget * .33)) ** 2) / 1.2) / (1 + 3 * (used.get(id) || 0)));
    const mons = [], friends = friendsOf(lead), others = all.concat(pool.filter(id => fit(id) && threat(id) < budget * .5)).filter((id, i, a) => friends.has(id) && a.indexOf(id) === i);
    const second = !solo && others.length && rng.chance(.55) ? rng.weighted(others, id => 1 / (1 + 2 * (used.get(id) || 0)) / (1 + Math.abs(Math.log(threat(id) / (budget * .2))))) : null;
    let n = clamp(Math.round(budget * (second ? .62 : 1) / threat(lead)), 1, second ? 5 : most);
    let k = second ? clamp(Math.round((budget - n * threat(lead)) / threat(second)), 1, 5) : 0;
    for (;;) {
      mons.length = 0; mons.push([lead, some(n, threat(lead) > budget * .3)]); if (k) mons.push([second, some(k, threat(second) > budget * .3)]);
      if (fits(mons, w, h) || (n === 1 && !k)) break;
      if (k > 1 && k >= n - 1) k--; else if (n > 1) n--; else k--;
    }
    for (const m of mons) used.set(m[0], (used.get(m[0]) || 0) + 1);
    return mons;
  }
  /* the named one and whoever stands beside them */
  function court(rng, boss, guards, budget, w, h, used) {
    const mons = [[boss, 1]]; let left = budget - threat(boss) * 1.2;
    const kinds = guards ? guards.split(' ') : [];
    kinds.forEach((id, i) => {
      if (i && left < threat(id) * .8) return;
      let n = clamp(Math.round(left * (kinds.length > 1 && !i ? .62 : 1) / threat(id)), 1, i ? 4 : 6);
      const heavy = threat(id) > budget * .22;
      while (n > 1 && !fits([...mons, [id, some(n, heavy)]], w, h)) n--;
      if (!fits([...mons, [id, some(n, heavy)]], w, h)) return;
      mons.push([id, some(n, heavy)]); left -= n * threat(id); used.set(id, (used.get(id) || 0) + 1);
    });
    return mons;
  }

  /* ---------- a dungeon floor ----------
     Twelve places for rooms, four across and three down. Some run together into halls, some are only a
     turning in a corridor. A random walk joins them all; a few extra doors make loops. */
  const GW = 25, GH = 19, COLS = [1, 7, 13, 19], ROWS = [1, 7, 13], CAVES = new Set(['cave', 'mine', 'barrow', 'ice', 'hedge']);
  const inside = (u, x, y) => x >= u.x && y >= u.y && x < u.x + u.w && y < u.y + u.h;
  const cellAt = (g, x, y) => (g[y] === undefined || g[y][x] === undefined ? '#' : g[y][x]);
  const isFloor = c => c !== '#' && c !== 'S' && c !== '<' && c !== '>' && c !== 'G';

  function plan(rng, want, cave) {
    const slot = Array(12).fill(null), units = [], add = (kind, c, r, cw, rh) => { const u = { kind, c, r, cw, rh, links: [] }; for (let j = 0; j < rh; j++) for (let i = 0; i < cw; i++) slot[(r + j) * 4 + c + i] = u; units.push(u); };
    for (const [cw, rh] of want) {
      const spots = [];
      for (let r = 0; r + rh <= 3; r++) for (let c = 0; c + cw <= 4; c++) { let free = true; for (let j = 0; j < rh; j++) for (let i = 0; i < cw; i++) if (slot[(r + j) * 4 + c + i]) free = false; if (free) spots.push([c, r]); }
      if (!spots.length) return null;
      const s = rng.pick(spots); add('hall', s[0], s[1], cw, rh);
    }
    for (let i = 0; i < 12; i++) if (!slot[i]) add('room', i % 4, (i / 4) | 0, 1, 1);
    const single = rng.shuffle(units.filter(u => u.kind === 'room')); let bends = Math.min(rng.int(4), units.length - 8);
    while (bends-- > 0) single.pop().kind = 'bend';
    for (const u of units) {
      const x = COLS[u.c], y = ROWS[u.r], W = COLS[u.c + u.cw - 1] + 5 - x, H = ROWS[u.r + u.rh - 1] + 5 - y;
      if (u.kind === 'bend') Object.assign(u, { x: x + 2, y: y + 2, w: 1, h: 1 });
      else if (u.kind === 'hall') Object.assign(u, { x, y, w: W, h: H });
      else {
        const size = () => rng.weighted([3, 4, 5], n => [0, 0, 0, .22, .33, .45][n]);
        const w = size(), h = Math.max(size(), w === 3 ? 4 : 3), ox = w === 5 ? 0 : w === 4 ? rng.int(2) : rng.int(3), oy = h === 5 ? 0 : h === 4 ? rng.int(2) : rng.int(3);
        Object.assign(u, { x: x + ox, y: y + oy, w, h });
      }
    }
    /* every pair of neighbors, then a random walk, then a few loops */
    const pairs = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) for (const [dc, dr] of [[1, 0], [0, 1]]) {
      if (c + dc > 3 || r + dr > 2) continue;
      const a = slot[r * 4 + c], b = slot[(r + dr) * 4 + c + dc]; if (a === b) continue;
      const p = pairs.find(q => q.a === a && q.b === b); (p || pairs[pairs.push({ a, b, ways: [], on: false }) - 1]).ways.push([c, r, dc]);
    }
    const seen = new Set([units[0]]), stack = [units[0]];
    while (stack.length) {
      const u = stack[stack.length - 1], next = pairs.filter(p => (p.a === u && !seen.has(p.b)) || (p.b === u && !seen.has(p.a)));
      if (!next.length) { stack.pop(); continue; }
      const p = rng.pick(next), v = p.a === u ? p.b : p.a; p.on = true; seen.add(v); stack.push(v);
    }
    for (const p of pairs) if (!p.on && rng.chance(.24)) p.on = true;
    for (let again = true; again;) { again = false; for (const u of units) if (u.kind === 'bend' && !u.gone) { const mine = pairs.filter(p => p.on && (p.a === u || p.b === u)); if (mine.length < 2) { mine.forEach(p => { p.on = false; }); u.gone = again = true; } } }
    const live = units.filter(u => !u.gone), rooms = live.filter(u => u.kind !== 'bend');
    if (rooms.length < 7) return null;

    const g = Array.from({ length: GH }, () => Array(GW).fill('#')), mouths = new Set();
    for (const u of live) for (let y = u.y; y < u.y + u.h; y++) for (let x = u.x; x < u.x + u.w; x++) g[y][x] = '.';
    const run = p => {
      const [c, r, across] = p.way || (p.way = rng.pick(p.ways)), { a, b } = p, cells = [];
      if (across) { const lo = Math.max(a.y, b.y, ROWS[r]), hi = Math.min(a.y + a.h, b.y + b.h, ROWS[r] + 5) - 1, y = rng.range(lo, hi); for (let x = a.x + a.w; x < b.x; x++) cells.push([x, y]); }
      else { const lo = Math.max(a.x, b.x, COLS[c]), hi = Math.min(a.x + a.w, b.x + b.w, COLS[c] + 5) - 1, x = rng.range(lo, hi); for (let y = a.y + a.h; y < b.y; y++) cells.push([x, y]); }
      return cells;
    };
    const halls = [];
    for (const p of pairs) if (p.on) {
      const cells = run(p), n = cells.length, open = cave ? .3 : .1;
      for (const [x, y] of cells) { g[y][x] = '.'; mouths.add(x + ',' + y); halls.push([x, y]); }
      const da = p.a.kind !== 'bend' && !rng.chance(open), db = p.b.kind !== 'bend' && !rng.chance(open + .25);
      if (da) g[cells[0][1]][cells[0][0]] = 'D';
      if (db && (n >= 3 || !da)) g[cells[n - 1][1]][cells[n - 1][0]] = 'D';
      p.a.links.push(p.b); p.b.links.push(p.a);
    }
    /* rough corners where the rock was never squared */
    if (cave) for (const u of rooms) for (const [cx, cy, ox, oy] of [[u.x, u.y, -1, -1], [u.x + u.w - 1, u.y, 1, -1], [u.x, u.y + u.h - 1, -1, 1], [u.x + u.w - 1, u.y + u.h - 1, 1, 1]]) {
      if (Math.min(u.w, u.h) < 4 || !rng.chance(.62)) continue;
      const shut = (x, y) => cellAt(g, x + ox, y) === '#' && cellAt(g, x, y + oy) === '#';
      if (cellAt(g, cx + ox, cy) === '#' && cellAt(g, cx, cy + oy) === '#') {
        g[cy][cx] = '#';
        if (u.w >= 5 && rng.chance(.5) && cellAt(g, cx - ox, cy + oy) === '#' && shut(cx, cy)) g[cy][cx - ox] = '#';
      }
    }
    return { g, rooms, bends: live.filter(u => u.kind === 'bend'), pairs, mouths, halls, run };
  }

  /* walking distance over floor and doors */
  function distances(g, x, y) {
    const d = new Map([[y * 100 + x, 0]]), q = [[x, y]];
    while (q.length) { const [cx, cy] = q.shift(), n = d.get(cy * 100 + cx) + 1; for (const [ox, oy] of DIRS) { const X = cx + ox, Y = cy + oy, k = Y * 100 + X; if (!d.has(k) && isFloor(cellAt(g, X, Y))) { d.set(k, n); q.push([X, Y]); } } }
    return d;
  }
  /* a square of solid wall with exactly one open side, for a stair or a gate */
  function niches(g, u, clear) {
    const out = [], test = (x, y, dir) => {
      const [ox, oy] = DIRS[dir], sx = oy ? 1 : 0, sy = ox ? 1 : 0;
      if (cellAt(g, x, y) !== '#' || g[y] === undefined || g[y][x] === undefined || g[y + oy][x + ox] !== '.') return;
      for (const [i, j] of [[sx, sy], [-sx, -sy], [-ox, -oy], [sx - ox, sy - oy], [-sx - ox, -sy - oy]]) if (cellAt(g, x + i, y + j) !== '#') return;
      if (clear && !clear(x, y)) return;
      out.push({ x, y, ax: x + ox, ay: y + oy, dir });
    };
    for (let x = u.x; x < u.x + u.w; x++) { test(x, u.y - 1, 2); test(x, u.y + u.h, 0); }
    for (let y = u.y; y < u.y + u.h; y++) { test(u.x - 1, y, 1); test(u.x + u.w, y, 3); }
    return out;
  }

  function dungeon(o) {
    const { theme, T, L, rng, dark, boss, guards, last, deal, used, said, up } = o, [wall, floor] = T.walls[o.depth % T.walls.length], cave = CAVES.has(wall);
    const bossBudget = budgetAt(L) * (1.18 + .05 * o.size);
    let want = [], court0 = null;
    if (boss) {
      /* the smallest hall that holds the whole court; a named villain never receives in a closet */
      for (const s of rng.chance(.5) ? [[2, 1], [1, 2], [2, 2]] : [[1, 2], [2, 1], [2, 2]]) {
        const w = s[0] * 6 - 1, h = s[1] * 6 - 1, m = court(rng, boss, guards, bossBudget, w, h, new Map());
        court0 = m; want = [s];
        if (m.length > 1 || !guards) break;
      }
      for (const [id] of court0) used.set(id, (used.get(id) || 0) + 1);
    }
    if (rng.chance(boss ? .35 : .8)) want.push(rng.chance(.5) ? [2, 1] : [1, 2]);

    for (let tries = 0; tries < 400; tries++) {
      const p = plan(rng, want, cave); if (!p) continue;
      const { g, rooms } = p, den = boss ? rooms[0] : null, mid = den || rng.pick(rooms), far = distances(g, mid.x + (mid.w >> 1), mid.y + (mid.h >> 1));
      const from = u => far.get((u.y + (u.h >> 1)) * 100 + u.x + (u.w >> 1)) || 0;
      const doors = rooms.filter(u => u !== den && niches(g, u).length).sort((a, b) => from(b) - from(a));
      if (doors.length < 3) continue;
      const entry = rng.pick(doors.slice(0, den ? 2 : 4)), way = rng.pick(niches(g, entry));
      const steps = distances(g, way.ax, way.ay), reach = u => steps.get((u.y + (u.h >> 1)) * 100 + u.x + (u.w >> 1));
      if (rooms.some(u => reach(u) === undefined) || (den && reach(den) < 12)) continue;
      g[way.y][way.x] = up;
      let down = null;
      if (!last) {
        const deep = rooms.filter(u => u !== entry && reach(u) >= 10 && niches(g, u).length).sort((a, b) => reach(b) - reach(a));
        const pickAt = den && rng.chance(.4) && deep.includes(den) ? den : rng.pick(deep.filter(u => u !== den).slice(0, 3)) || deep[0];
        if (!pickAt) continue;
        down = rng.pick(niches(g, pickAt)); g[down.y][down.x] = '>'; pickAt.stair = true;
      }

      /* ---------- who and what is where ---------- */
      const ev = {}, traps = {}, letters = 'abcdefghijklmnopqrstuvwxyz'.split(''), taken = new Set([way.ay * 100 + way.ax]); if (down) taken.add(down.ay * 100 + down.ax);
      const mouth = (x, y) => DIRS.some(([i, j]) => p.mouths.has((x + i) + ',' + (y + j)) || '<>GDS'.includes(cellAt(g, x + i, y + j)));
      const cells = u => { const out = []; for (let y = u.y; y < u.y + u.h; y++) for (let x = u.x; x < u.x + u.w; x++) if (g[y][x] === '.' && !taken.has(y * 100 + x)) out.push([x, y]); return out; };
      const gates = u => { const out = []; for (let y = u.y - 1; y <= u.y + u.h; y++) for (let x = u.x - 1; x <= u.x + u.w; x++) if (!inside(u, x, y) && (p.mouths.has(x + ',' + y) || '<>G'.includes(cellAt(g, x, y)))) out.push([x, y]); return out; };
      const put = (cell, e) => { const k = letters.shift(); g[cell[1]][cell[0]] = k; taken.add(cell[1] * 100 + cell[0]); ev[k] = e; return k; };
      const stand = (u, deep) => {
        const near = gates(u), edge = (x, y) => Math.min(x - u.x, y - u.y, u.x + u.w - 1 - x, u.y + u.h - 1 - y), roomy = Math.min(u.w, u.h) >= 5 ? 2 : 1;
        const list = cells(u).filter(([x, y]) => edge(x, y) >= Math.min(roomy, (Math.min(u.w, u.h) - 1) >> 1) && !mouth(x, y));
        if (!list.length) return null;
        const away = ([x, y]) => Math.min(...near.map(q => Math.hypot(q[0] - x, q[1] - y)), 99);
        return list.map(c => [c, Math.min(away(c), deep ? 9 : 3.4) + rng() * .6]).sort((a, b) => b[1] - a[1])[0][0];
      };
      const nook = u => {
        const list = cells(u).filter(([x, y]) => !mouth(x, y)).map(c => [c, DIRS.filter(([i, j]) => cellAt(g, c[0] + i, c[1] + j) === '#').length * 2 + rng()]).filter(c => c[1] >= 2);
        return list.length ? list.sort((a, b) => b[1] - a[1])[0][0] : null;
      };
      const order = rooms.filter(u => u !== entry).sort((a, b) => reach(a) - reach(b));
      const say = mons => {
        for (const [id] of mons) for (const line of rng.shuffle(MEET[id] || [])) if (!said.has(line)) { said.add(line); return line; }
        return deal.again();
      };
      const theirGold = mons => mons.some(m => MONSTERS[m[0]].gold) && rng.chance(.7) ? Math.round(rng.range(5, 11) * Math.pow(L, 1.25) / 5) * 5 : 0;
      const fight = (u, mons, text, extra) => {
        const cell = stand(u, !!extra); if (!cell) return null;
        const gold = theirGold(mons), e = Object.assign({ t: 'enc', mons, text }, gold && { gold }, extra);
        if (!extra && mons.some(m => (MONSTERS[m[0]].traits || {}).ambush) && rng.chance(.6)) e.hidden = true;
        return put(cell, e);
      };
      const free = [];
      const chest = (u, kind, more, guard) => {
        const cell = nook(u); if (!cell) return null;
        const loot = Treasure.roll(rng, L, kind), [prop, text] = deal.chest(), e = { t: 'chest', gold: loot.gold, items: loot.items, prop, text };
        if (guard) e.guard = guard;
        if (rng.chance(kind === 'hoard' ? .5 : .33)) e.trap = rng.pick(cave ? ['dart', 'stones', 'gas'] : ['dart', 'blade', 'gas', 'rune', 'spear']);
        if (more) { e.items = [more.item].concat(e.items); e.quest = more.quest; e.text = text + ' ' + more.text; }
        const key = put(cell, e); if (!guard) free.push(key); return key;
      };
      let ok = true; const fights = [];
      if (den) { const k = fight(den, court0, o.tale[4], { quest: o.quest }); if (!k) continue; den.fight = k; fights.push(den); chest(den, 'hoard', null, k) || (ok = false); }
      const plain = rng.shuffle(order.filter(u => u !== den && !u.stair || (u !== den && rng.chance(.4)))), howMany = rng.range(4, 6) - (den ? 1 : 0);
      for (const u of plain) {
        if (fights.length >= howMany + (den ? 1 : 0)) break;
        const area = u.w * u.h, mons = band(rng, { pool: T.pool, budget: budgetAt(L) * (.86 + .28 * rng()), used, L, w: u.w, h: u.h, most: area < 13 ? 4 : area < 20 ? 6 : 8 });
        if (!mons) continue;
        const k = fight(u, mons, say(mons)); if (k) { u.fight = k; fights.push(u); }
      }
      if (fights.length < 4) ok = false;
      const guarded = rng.shuffle(fights.filter(u => u !== den)), idle = rng.shuffle(order.filter(u => !u.fight && !u.stair));
      let chests = den ? 1 : 0; const wantChests = rng.range(2, 4);
      for (const lost of o.lost) { const u = guarded.shift(); if (!u || !chest(u, 'chest', lost, u.fight)) ok = false; else { chests++; lost.room = u; } }
      for (const u of [idle.shift(), guarded.shift(), idle.shift(), guarded.shift()]) if (u && chests < wantChests && chest(u, 'chest', null, u.fight)) chests++;
      if (!ok || chests < 2) { for (const l of o.lost) delete l.room; continue; }

      /* ---------- what is behind the walls and under the floor (a stream of its own) ---------- */
      const spots = [];
      for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) if (g[y][x] === '#') for (let d = 0; d < 4; d++) {
        const [ox, oy] = DIRS[d], fx = x - ox, fy = y - oy, cx = x + ox, cy = y + oy, sx = oy ? 1 : 0, sy = ox ? 1 : 0;
        if (cellAt(g, fx, fy) !== '.' || taken.has(fy * 100 + fx) || cx < 1 || cy < 1 || cx > GW - 2 || cy > GH - 2) continue;
        let solid = cellAt(g, x + sx, y + sy) === '#' && cellAt(g, x - sx, y - sy) === '#';
        for (let j = -1; j <= 1 && solid; j++) for (let i = -1; i <= 1; i++) if (!(cx + i === x && cy + j === y) && cellAt(g, cx + i, cy + j) !== '#') { solid = false; break; }
        if (solid && !inside(entry, fx, fy)) spots.push({ x, y, cx, cy, fx, fy, d });
      }
      const hid = [];
      for (const s of dark.shuffle(spots)) {
        if (hid.length >= (dark.chance(.5) ? 2 : 1) || hid.some(q => Math.abs(q.x - s.x) + Math.abs(q.y - s.y) < 7)) continue;
        const first = !hid.length, loot = Treasure.roll(dark, L, first ? 'cache' : 'chest'), [prop, text] = deal.secret();
        g[s.y][s.x] = 'S'; put([s.cx, s.cy], { t: 'chest', gold: loot.gold, items: loot.items, prop, text }); hid.push(s);
      }
      if (!hid.length || dark.chance(.4)) for (const q of dark.shuffle(p.pairs.filter(q => !q.on && !q.a.gone && !q.b.gone && q.a.kind !== 'bend' && q.b.kind !== 'bend'))) {
        const line = p.run(q), n = line.length, along = q.way[2] ? [0, 1] : [1, 0];
        if (n > 4 || line.some(([x, y]) => g[y][x] !== '#' || cellAt(g, x + along[0], y + along[1]) !== '#' || cellAt(g, x - along[0], y - along[1]) !== '#')) continue;
        const a = q.way[2] ? [line[0][0] - 1, line[0][1]] : [line[0][0], line[0][1] - 1], b = q.way[2] ? [line[n - 1][0] + 1, line[0][1]] : [line[0][0], line[n - 1][1] + 1];
        if (g[a[1]][a[0]] !== '.' || g[b[1]][b[0]] !== '.') continue;
        line.forEach(([x, y], i) => { g[y][x] = i === 0 || i === n - 1 ? 'S' : '.'; }); hid.push({ x: line[0][0], y: line[0][1], fx: a[0], fy: a[1], link: true }); break;
      }
      if (!hid.length || chests + hid.filter(q => !q.link).length < 3) { for (const l of o.lost) delete l.room; continue; }
      const kinds = cave ? ['pit', 'stones', 'gas', 'pit'] : ['pit', 'spear', 'dart', 'blade', 'rune', 'gas'], laid = [], good = ([x, y]) => g[y][x] === '.' && !taken.has(y * 100 + x) && Math.hypot(x - way.x, y - way.y) > 3 && (!down || Math.hypot(x - down.x, y - down.y) > 2.5) && !hid.some(h => Math.abs(h.x - x) + Math.abs(h.y - y) < 3) && !laid.some(q => Math.hypot(q[0] - x, q[1] - y) < 5);
      const walk = dark.shuffle(p.halls.concat(p.bends.map(u => [u.x, u.y]))), open = dark.shuffle(order.flatMap(cells)), n = dark.range(2, 3);
      for (const c of walk.concat(open)) { if (laid.length >= n) break; if (good(c)) { laid.push(c); traps[c[0] + ',' + c[1]] = dark.pick(L < 5 ? kinds.filter(k => k !== 'rune') : kinds); } }
      if (laid.length < 2) continue;

      /* ---------- names, ceilings and pillars ---------- */
      const list = [], tallest = u => u.fight ? headroom(ev[u.fight].mons) : 0, named = rng.shuffle(order.filter(u => u !== den)).sort((a, b) => (a.fight ? 1 : 0) - (b.fight ? 1 : 0)).slice(0, o.size > 2 ? 3 : 4);
      for (const u of rooms) {
        const rec = { x: u.x, y: u.y, w: u.w, h: u.h };
        const big = u.w > 5 || u.h > 5, r = u === den ? deal.hall() : u === entry || named.includes(u) ? deal.room() : null;
        if (r) Object.assign(rec, { name: r[0], dress: r[1], ceil: r[2], text: r[3] }); else Object.assign(rec, { dress: rng.pick(T.plain), ceil: big ? 16 : 10 + rng.int(4) });
        const roof = Math.ceil(tallest(u) + 1.5); if (roof > rec.ceil) rec.ceil = roof;
        list.push(rec);
        const wide = u.fight ? Math.max(...ev[u.fight].mons.map(m => Space.body(MONSTERS[m[0]]).r)) : 0;
        if (!cave && big && u.w >= 5 && u.h >= 5 && wide < 3.4 && rng.chance(.75)) {
          const xs = u.w > 5 ? [u.x + 2, u.x + u.w - 3].concat(u.h > 5 ? [] : [u.x + (u.w >> 1)]) : [u.x + 1, u.x + 3], ys = u.h > 5 ? [u.y + 2, u.y + u.h - 3].concat(u.w > 5 ? [] : [u.y + (u.h >> 1)]) : [u.y + 1, u.y + 3];
          for (const y of ys) for (const x of xs) if (g[y][x] === '.' && !taken.has(y * 100 + x) && !traps[x + ',' + y] && !mouth(x, y) && !DIRS.some(([i, j]) => /[a-z]/.test(cellAt(g, x + i, y + j)))) g[y][x] = '#';
        }
      }
      const map = { name: o.name, wall, floor, arena: T.arena, lvl: L, grid: g.map(r => r.join('')) };
      map.traps = traps;
      const light = T.roam, roamers = light.filter(id => Space.body(MONSTERS[id]).h <= 9.4), table = [];
      for (let i = 0; i < 3; i++) { const m = band(rng, { pool: roamers.length > 2 ? roamers : light, budget: budgetAt(L) * .58, used, L, w: 3, h: 3, most: 4, solo: i > 0 }); if (m && !table.some(t => t.mons[0][0] === m[0][0])) table.push({ w: 3 - i, mons: m }); }
      if (table.length) map.wander = { p: .01, table };
      map.rooms = list; map.ev = ev;
      const h = hid[0], where = rooms.find(u => inside(u, h.fx, h.fy)), rec = where && list[rooms.indexOf(where)];
      return { map, way, down, free, hint: { side: ['north', 'east', 'south', 'west'][h.link ? 0 : h.d], room: rec && rec.name, link: h.link }, boss: den, center: [mid.x + (mid.w >> 1), mid.y + (mid.h >> 1)] };
    }
    throw new Error('no floor plan for ' + o.name);
  }

  /* ---------- a town ----------
     The street runs up from the south gate. Doors open south, so that a sign can be read as you come. */
  function town(rng, o) {
    const W = o.small ? rng.pick([19, 21]) : 25, H = o.small ? 15 : 17, cx = W >> 1, g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? '#' : ',')));
    const need = o.small ? ['temple', 'store', 'inn', 'hall', 'training'] : ['hall', 'inn', 'tavern', 'armory', 'temple', 'training', 'apothecary'], locs = {}, doors = {};
    const fill = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = c; };
    const rowsAt = o.small ? [4, 9] : [4, 8];
    fill(cx - 1, 3, 3, H - 4, '.'); fill(1, 3, W - 2, 1, '.'); for (const y of rowsAt) fill(1, y + 3, W - 2, 1, '.');
    if (!o.small) { fill(1, 3, 1, rowsAt[1] + 1, '.'); fill(W - 2, 3, 1, rowsAt[1] + 1, '.'); }
    /* the building at the head of the street */
    const half = rng.pick([3, 4]), mat = rng.pick(['B', 'H']); fill(cx - half, 1, half * 2 + 1, 2, mat);
    let digit = 1; const names = rng.shuffle(need), order = [];
    if (o.under) g[2][cx] = '>'; else { const s = rng.pick(['hall', 'temple']); names.splice(names.indexOf(s), 1); order.push([s, cx, 2]); }
    /* plots down both sides, filled at random, with a spare house or a green where one is left */
    const plots = [];
    for (const y of rowsAt) for (const [x0, x1] of o.small ? [[1, cx - 2], [cx + 2, W - 2]] : [[2, cx - 2], [cx + 2, W - 3]]) {
      let x = x0; const room = x1 - x0 + 1, cut = [];
      if (room >= 7) { const a = rng.range(3, Math.min(5, room - 4)), b = rng.range(3, Math.min(5, room - a - 1)); cut.push([x, a]); cut.push([x1 - b + 1, b]); }
      else if (room >= 3) { const a = Math.min(5, room); cut.push([rng.chance(.5) ? x : x1 - a + 1, a]); }
      for (const [px, pw] of cut) plots.push([px, y, pw]);
    }
    if (o.small && plots.length < need.length + 1) return town(rng, o);
    rng.shuffle(plots).forEach(([x, y, w], i) => {
      const c = rng.pick(['H', 'B']); fill(x, y, w, 3, c);
      if (names[i]) order.push([names[i], x + (w === 4 ? rng.range(1, 2) : w >> 1), y + 2]);
    });
    if (order.length !== need.length) return town(rng, o);
    for (const [s, x, y] of rng.shuffle(order)) { g[y][x] = String(digit); locs[digit] = s; doors[s] = [x, y]; digit++; }
    /* a fountain in the wide part, and trees that stand clear of every path */
    const fy = o.small ? H - 3 : 13; if (!o.small || rng.chance(.7)) { if (!o.small) { fill(2, 12, W - 4, 1, ','); fill(2, 13, W - 4, 1, ','); fill(cx - 2, 12, 5, 3, '.'); } g[fy][cx] = 'F'; }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === ',' && rng.chance(.17) && !DIRS.some(([i, j]) => /[.\dG>]/.test(g[y + j][x + i]))) g[y][x] = 'T';
    g[H - 1][cx] = 'G';
    const by = H - 2 - (o.small ? 2 : 1), side = rng.pick([-1, 1]), spot = g[by][cx + side] === '.' ? [cx + side, by] : [cx + side, by - 1];
    g[spot[1]][spot[0]] = 'a';
    const lm = { x: cx - half, y: 1, w: half * 2 + 1, h: 2 };
    if (o.under) Object.assign(lm, { name: o.wayName, ceil: rng.range(20, 28), dress: 'landmark', text: o.wayText }); else Object.assign(lm, { ceil: rng.range(20, 26), dress: 'landmark' });
    const map = { name: o.place, outdoor: true, safe: true, wall: o.wall, floor: o.floor, arena: 'street', start: { x: cx, y: H - 2, dir: 0 }, grid: g.map(r => r.join('')), locs, rooms: [lm], ev: { a: { t: 'text', text: o.board } } };
    const where = s => { const [x, y] = doors[s]; return y === 2 ? 'at the head of the street' : (x < cx ? 'on the west side' : 'on the east side') + (y < 8 ? ', near the top of the street' : ', not far from the gate'); };
    return { map, cx, where };
  }

  /* ---------- a region ---------- */
  const SEA = new Set(['Stillharbor', 'Glasswater', 'Thunder Reach', 'Eelwater', 'Sallowmere', 'Blackmere']);
  const GROUND = { vale: '.T.n.T', downs: 'n.n.T.', heath: 'n.%.n', highland: 'nnTn.', moor: '%n%.n', frost: 'nTn.n', ash: 'n.n.%', fen: '%%T%.%', wildwood: 'TTTnT%', redland: 'n.nn.' };
  function noise(rng, scale) {
    const v = Array.from({ length: 1600 }, () => rng()), k = (x, y) => v[(y % 40) * 40 + (x % 40)];
    return (x, y) => { x /= scale; y /= scale; const i = x | 0, j = y | 0, a = x - i, b = y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b); return (k(i, j) * (1 - u) + k(i + 1, j) * u) * (1 - w) + (k(i, j + 1) * (1 - u) + k(i + 1, j + 1) * u) * w; };
  }
  function trace(points, visit) {
    for (let k = 1; k < points.length; k++) {
      let [x, y] = points[k - 1]; const [X, Y] = points[k]; visit(x, y);
      while (x !== X || y !== Y) { if (Math.abs(X - x) >= Math.abs(Y - y)) x += Math.sign(X - x); else y += Math.sign(Y - y); visit(x, y); }
    }
  }
  function region(rng, o) {
    const [W, H] = [[28, 20], [32, 22], [36, 24], [40, 26]][o.size - 1], g = Array.from({ length: H }, () => Array(W).fill('.')), edge = noise(rng, 1.4), blot = noise(rng, 2.1), on = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, y, W - 1 - x, H - 1 - y) + (edge(x, y) - .5) * 2.8; if (e < 1 || !on(x, y)) g[y][x] = '^'; else if (e < 2.4) g[y][x] = 'n'; }
    const patch = (c, x0, y0, rx, ry) => { for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (!'^~=+'.includes(g[y][x]) && Math.hypot((x - x0) / rx, (y - y0) / ry) + (blot(x + x0, y + y0) - .5) * .8 < 1) g[y][x] = c; };
    const kinds = GROUND[o.land], blots = 5 + o.size * 2;
    for (let i = 0; i < blots; i++) patch(kinds[rng.int(kinds.length)], rng.range(2, W - 3), rng.range(2, H - 3), 2 + rng() * 3.6, 1.6 + rng() * 2.4);
    if (rng.chance(.6)) patch('^', rng.range(5, W - 6), rng.range(8, H - 6), 1.4 + rng(), 1 + rng() * .7);

    const home = [rng.range(Math.round(W * .36), Math.round(W * .64)), rng.range(4, 5)], road = [clamp(home[0] + rng.range(-7, 7), 5, W - 6), H - 2];
    /* the river wanders from one side to the other, somewhere below the town */
    const top = home[1] + 4, low = H - 6, river = []; let ry = rng.range(top + 1, low - 1);
    for (let x = 0; x < W + 3; x += rng.range(3, 4)) { river.push([Math.min(x, W - 1), ry]); ry = clamp(ry + rng.range(-2, 2), top, low); }
    river.push([W - 1, river[river.length - 1][1]]); trace(river, (x, y) => { g[y][x] = '~'; });
    if (o.sea) { const left = rng.chance(.5), sy = river[left ? 0 : river.length - 1][1]; for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((left ? x : W - 1 - x) / (W * .2), (y - sy) / 4.2) + (blot(x, y) - .5) * .4; if (d < 1) g[y][x] = '~'; } }
    const pave = (x, y) => { if (!on(x, y) && y !== H - 1) return; const c = g[y][x]; g[y][x] = c === '~' || c === '+' ? '+' : '='; };
    const bends = [home.slice()]; { const n = 4; for (let i = 1; i < n; i++) bends.push([clamp(Math.round(home[0] + (road[0] - home[0]) * i / n) + rng.range(-2, 2), 3, W - 4), Math.round(home[1] + (road[1] - home[1]) * i / n)]); bends.push(road); }
    trace(bends, pave);

    const sites = {}, placed = [], letters = ['A', 'B', 'E', 'J', 'K'];
    const put = (k, x, y, rec) => { sites[k] = rec; placed.push([k, x, y]); };
    put('H', home[0], home[1], { name: o.place, icon: o.small ? 'village' : 'town', home: true, text: o.homeText });
    put('R', road[0], road[1], { name: o.roadName, icon: 'road', road: true, text: o.roadText });
    const find = (score, gap = 5) => {
      let best = null, top = -Infinity;
      for (let i = 0; i < 90; i++) { const x = rng.range(3, W - 4), y = rng.range(3, H - 4), c = g[y][x]; if ('^~=+'.includes(c)) continue; const near = Math.min(...placed.map(p => Math.hypot(p[1] - x, p[2] - y))); if (near < gap) continue; const s = score(x, y, c) + rng() * 2.5; if (s > top) { top = s; best = [x, y]; } }
      return best || (gap > 2 ? find(score, gap - 1) : null);
    };
    const nearRoad = (x, y) => { let d = 99; for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if ('=+'.includes(g[j][i])) d = Math.min(d, Math.hypot(i - x, j - y)); return d; };
    const spur = (x, y) => { let best = null, d = 99; for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if ('=+'.includes(g[j][i])) { const q = Math.hypot(i - x, j - y); if (q < d) { d = q; best = [i, j]; } } if (best) trace([best, [x, y]], pave); };
    const fromHome = (x, y) => Math.hypot(x - home[0], y - home[1]), lairSites = [];
    if (o.enter) { const c = find((x, y) => Math.min(fromHome(x, y), W * .55)); put('D', c[0], c[1], o.enter); if (rng.chance(.7)) spur(c[0], c[1]); }
    if (o.hamlet) { const c = find((x, y) => -Math.abs(nearRoad(x, y) - 3) * 1.5 - Math.abs(fromHome(x, y) - H * .5) * .3); spur(c[0], c[1]); put('V', c[0], c[1], o.hamlet); }
    { const c = find((x, y) => -Math.abs(fromHome(x, y) - 9) * .5); put('S', c[0], c[1], o.shrine); }
    { const c = find((x, y) => -Math.abs(fromHome(x, y) - 7) * .4); put('C', c[0], c[1], o.healer); }
    for (const l of o.lairs) { const c = find((x, y) => Math.min(fromHome(x, y), W * .4) * .6); const k = letters.shift(); const c0 = g[c[1]][c[0]]; if ('.n'.includes(c0) && o.ground !== '=') patch(o.ground, c[0], c[1], 2.4, 2); l.site.fight.arena = l.arena; put(k, c[0], c[1], l.site); lairSites.push([k, c[0], c[1], l]); }
    for (const [k, x, y] of placed) { g[y][x] = k; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (on(x + i, y + j) && g[y + j][x + i] === '^') g[y + j][x + i] = 'n'; }

    /* every place must be reachable on foot; where one is not, somebody builds a road to it */
    const flood = () => { const seen = new Set([home[1] * 100 + home[0]]), q = [home]; while (q.length) { const [x, y] = q.pop(); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j, c = g[Y] && g[Y][X]; if (!c || c === '^' || c === '~' || seen.has(Y * 100 + X)) continue; seen.add(Y * 100 + X); q.push([X, Y]); } } return seen; };
    for (let n = 0; n < 12; n++) {
      const seen = flood(), lost = placed.find(p => !seen.has(p[2] * 100 + p[1])); if (!lost) break;
      let best = null, d = 1e9; for (const k of seen) { const x = k % 100, y = (k / 100) | 0, q = Math.hypot(x - lost[1], y - lost[2]); if (q < d) { d = q; best = [x, y]; } }
      trace([best, [lost[1], lost[2]]], (x, y) => { const c = g[y][x]; if (c === '~') g[y][x] = '+'; else if (c === '^') g[y][x] = '='; });
      if (n === 11) throw new Error('no road to ' + lost[0]);
    }
    /* what walks here */
    const enc = {}, share = budgetAt(o.L) * .6;
    for (const c of ['.', 'T', 'n', '%', '=']) {
      const used = new Map(), list = [], wild = FAUNA[c].split(' '), their = o.roam;
      const add = (pool, w, extra) => { const m = pool.length && band(rng, { pool, budget: share * (.8 + .4 * rng()), used, L: o.L, w: 8, h: 8, most: 7 }); if (!m || list.some(e => e.mons[0][0] === m[0][0])) return; const e = { w, mons: m }, h = MONSTERS[m[0][0]], tags = h.tags || []; if (tags.includes('undead') || tags.includes('demon') || /bat|stirge|wisp|shadow/.test((h.fig.like || '')) || h.name.includes('Werewolf')) e.night = true; else if (c === '=' && !tags.includes('beast') && m.some(q => WITS.has((MONSTERS[q[0]].tags || [])[0]))) e.toll = true; else if (tags.some(t => t === 'giant' || t === 'lizard' || t === 'dwarf' || t === 'elf')) e.pass = true; list.push(Object.assign(e, extra)); };
      add(c === '=' && their.some(id => (MONSTERS[id].tags || []).some(t => WITS.has(t))) ? their.filter(id => (MONSTERS[id].tags || []).some(t => WITS.has(t))) : their, 3); add(wild, 3); add(their, 2); add(wild, 2);
      if (c === '=') { list.push({ w: 3, mons: [['merchant', 1], ['caravanguard', o.L < 5 ? 1 : '1d2+1']], day: true }, { w: 2, mons: [['pilgrim', '1d3+1']], day: true }); } else if (c === '.') list.push({ w: 2, mons: [['merchant', 1], ['caravanguard', 1]], day: true });
      enc[c] = list;
    }
    const pos = Object.fromEntries(placed.map(([k, x, y]) => [k, [x, y]]));
    const way = k => { const dx = pos[k][0] - home[0], dy = pos[k][1] - home[1]; return NUMBER[clamp(miles(dx, dy), 2, 12)] === undefined ? '' : (miles(dx, dy) <= 12 ? NUMBER[Math.max(2, miles(dx, dy))] : 'a good dozen') + ' miles ' + toward(dx, dy); };
    return { map: { name: o.name, overland: true, colors: o.land, encRate: .8, grid: g.map(r => r.join('')), sites, enc }, pos, way, lairs: lairSites };
  }

  /* ---------- putting an adventure together ---------- */
  const PLAIN = {
    vermin: 'web bones den stores', fungus: 'grove den pit', beasts: 'bones den cavern', bandits: 'stores barracks camp office', goblinoid: 'barracks camp den stores', swamp: 'pool grove den', lycanthrope: 'den barracks kennel',
    undead: 'crypt bones crypt shrine', menagerie: 'kennel stores laboratory', wizard: 'library laboratory office stores', frozen: 'frost camp frost', giants: 'greathall stores armory', demons: 'cult burned bones', devils: 'office barracks statues',
    elemental: 'cavern forge burned', underdark: 'causeway grove web armory', dragon: 'bones camp hoard cavern',
  };
  for (const k in THEMES) { THEMES[k].plain = PLAIN[k].split(' '); THEMES[k].pool = poolOf(k); THEMES[k].roam = THEMES[k].pool.filter(roams); }
  const AGAIN = [
    'You know what they are this time. It does not make it any better.', 'More of them. The others must have told them about you.', 'They have heard you coming. They have had time to choose where to stand.',
    'These ones had been asleep.', 'There is just time to think that you had thought that was the last of them.', 'You come round the corner, and so do they.', 'It had been so quiet in here, up to now.',
    'Somebody drops something. It is not one of you.', 'They were on their way to see what all the noise was.', 'For a moment nobody moves at all. It is almost polite.', 'You see them. They see you. Everyone looks at the door.',
  ];
  const NEXT = [
    (foe, where, lore) => `So that is one thing. The other is ${lower(foe)}, ${where}. ${lore}`,
    (foe, where, lore) => `You had better sit down. There is more of it. ${sentence(where)} there is ${lower(foe)}. ${lore}`,
    (foe, where, lore) => `I did not like to say so before. There is somebody worse, and the name is ${lower(foe)}. ${lore} You will want to look ${where}.`,
    (foe, where, lore) => `My people have been listening at the top of the stairs. It is always the same name that they hear: ${foe}. ${lore} Go and look ${where}, would you?`,
    (foe, where, lore) => `I have asked too much of you already. I am going to ask again. ${foe}, ${where}. ${lore}`,
    (foe, where, lore) => `Eat something first. Then I want to talk to you about ${lower(foe)}. ${lore} ${sentence(where)}, they say, if you can get so far.`,
  ];
  const DONE = [
    'You did it. I can see that you did, you all look dreadful. Sit. Count that, and then go and lie down.', 'So it can be done. I had not been sure, you know. I had only been saying that I was sure.',
    'I shall tell them in the square. No, you had better come with me. They will want to look at you.', 'That is one. I have drawn a line through it. I had been looking forward to drawing that line.',
    'Good. I mean it. Good. I am no hand at this sort of thing. Here.', 'I heard it from the baker before you were through the gate. Here is what you were promised.',
    'Is that its blood, or yours? Never mind. Not on the good chair.', 'I keep thinking that I shall hear that noise again. I expect that it takes a while to stop listening.',
    'The council said that nobody would come back. I took the other side of that bet. This is your share.', 'Well done. Look at that: my hands have stopped shaking. It is the first time since the spring.',
  ];
  const LASTLY = [
    'It is over, then. I had a speech. I have lost it. Here: this is yours, and so is anything in this town that you care to point at.', 'All of it? Truly? Let me sit down. Do not mind me, it is only that I have not slept.',
    'They are ringing the bell. I did not tell them to. Go out on the step, for goodness’ sake, and let them see you.', 'I put the money to one side on the first day, so as not to be tempted to hope. There. I was never so glad to lose a thing.',
    'People will ask me what you were like. I have been thinking what I should say. I think I shall say, tired.', 'I am going home now, to sleep in my own bed with the window open. You cannot think what that means. Well. Perhaps you can.',
  ];
  const LAIRTALK = [
    (n, w) => `Keep away from ${n}, ${w} of town. Or do not, if you are that sort.`, (n, w) => `I lost a good pony by ${n}. That is ${w} of here. I should like it looked into.`, (n, w) => `My wife will not let the children go past ${n}. It is ${w}. The children are forty.`,
    (n, w) => `There is something living at ${n}, ${w} of here, and it is not paying rent.`, (n, w) => `Do you know ${n}? It is ${w}. No? Keep it that way. Or take a lot of friends.`, (n, w) => `The carter goes round by the long road now, on account of ${n}, ${w} of here. He will not say what he saw.`,
  ];
  const HEALTALK = [(n, w) => `If you are hurt, go to ${n}, ${w} of here. Nobody there will ask you for money.`, (n, w) => `I had a leg like a bolster, and they put it right at ${n}. It is ${w}.`, (n, w) => `They are good people at ${n}, ${w} of here. Take them some eggs, if you have eggs.`, (n, w) => `Do not let the barber near that. Go to ${n}, ${w} of here.`];
  const RESTTALK = [(n, w) => `You can sleep safely at ${n}. It is ${w}. Nothing goes there that means any harm.`, (n, w) => `My gran always said to stop at ${n}, ${w} of here, and say thank you. She never said who to.`, (n, w) => `If you are caught out after dark, make for ${n}. It is ${w}. I could not tell you why it works.`];
  const BEDTALK = [(n, w) => `${n} is ${w} of here. There is a bed there, and a roof on it, mostly.`, (n, w) => `They will put you up at ${n}, ${w} of here. Say something nice about the soup.`, (n, w) => `My sister married into ${n}. It is ${w}. She says that the beds are better there.`];
  const SECRETTALK = [
    (where, side, room) => `There is a draft ${where}, on the ${side} side${room ? ` of ${room}` : ' of one of the rooms'}, where there is no door. My cousin felt it.`,
    (where, side, room) => `My grandfather laid stone ${where}. He used to say that he had left himself a cupboard${room ? `, off ${room}, on the ${side}` : `, on a ${side} wall`}.`,
    (where, side, room) => `Tap the walls ${where}. I will not say any more than that. Well. ${sentence(room || 'one of the rooms')}. The ${side} side.`,
    (where, side, room) => `Somebody was seen going in ${where}, and coming out with a bag, and nobody ever found where he had been. ${sentence(side)} side${room ? ` of ${room}` : ''}, they thought.`,
  ];
  const TELL = [n => `“You will be wanting ${n},” somebody tells you, and draws it in the dust.`, n => `Somebody takes you by the sleeve, and points out the way to ${n}, and will not come with you.`, n => `Before you go they mark ${n} on your map, with a small skull.`, n => `A boy offers to show you ${n}, from a long way off, for a copper.`];
  const LOSTLEAD = [w => `It will be ${w}, if it is anywhere. Somebody down there will be sitting on it.`, w => `The last that anybody saw of it was ${w}. Look underneath things.`, w => `It is ${w}, as far as I know. They keep whatever they like the look of.`, w => `Somebody dropped it ${w}, running. I would not think any the less of you for running, either.`];
  const PLURAL = /(Caves|Pits|Warrens|Stables|Sheds|Cellars|Workings|Rocks|Huts)$/, is = n => PLURAL.test(n) ? 'are' : 'is';
  const CACHES = [
    'Under a flat stone there is a bag, and in the bag there is the reason that they had been so careful of the stone.', 'It is all in an old saddlebag, along with somebody’s letters. You take the letters, too, to post.',
    'They had buried it, and planted a thistle on top. It was the only thistle in a straight line.', 'A strongbox, with the lock already broken. You are not the first to steal this.',
    'It is up in the rafters, where nobody looks, except for people like you.', 'There is a loose board. There is always a loose board.', 'They had been keeping it in a boot. It is a big boot.', 'It has been sorted into piles, and one of the piles is all buttons.',
  ];
  const WATCHED = ['The one on watch is looking the wrong way.', 'They have not seen you. They are arguing about whose turn it is.', 'Nobody is on watch. Either they are fools, or nothing has ever come here before.', 'One of them lifts its head, and listens, and puts it down again.', 'They have a good view of the road, and no view at all of you.', 'They look settled. They look, you would say, as though they had eaten.'];

  /* what the town has noticed about the creatures that are really down there */
  function warnings(ids) {
    const out = [], did = new Set(), say = (key, score, text) => { if (!did.has(key)) { did.add(key); out.push([score, text]); } };
    for (const id of ids) {
      const m = MONSTERS[id], t = m.traits || {}, one = m.leader ? m.name : an(m.name.toLowerCase()), many = m.leader ? m.name : pluralName(m.name).toLowerCase();
      if (t.need === 'silver') say('silver', 9, `Steel will not do for ${one}. Silver will, or anything with a spell on it.`);
      else if (t.need >= 2) say('need2', 10, `A blade with one small blessing on it only annoys ${one}. Find a better one, or let the wizard do it.`);
      else if (t.need === 1) say('need1', 9, `Do not go down there with nothing but plain iron. It goes straight through ${one}, or straight off.`);
      if (t.poison && t.poison.k === 'die') say('venom', 8, `Antivenom. For ${m.leader ? 'the likes of ' : ''}${many}. And have it in your hand, not at the bottom of the bag.`);
      if (t.paralyze) say('hold', 7, `Whatever else you do, do not let ${one} touch you. You will hear it all, and not be able to lift a finger.`);
      if (t.drain) say('drain', 9, `What ${one} takes off you is years. I do not mean that as a figure of speech. The temple can sometimes get them back.`);
      if (t.regen) say('regen', 7, `Cut ${one} and it closes up again. ${/troll/i.test(m.name) ? 'Burn it.' : 'Do it quickly, or do not start.'}`);
      if (t.breath) say('breath', 8, `There is something in there that breathes ${{ fire: 'fire', cold: 'frost', acid: 'acid', lightning: 'lightning', poison: 'poison', death: 'death', petrify: 'stone', stun: 'a noise like the end of the world' }[t.breath.type] || 'at you'}. Do not, for any reason, stand in a row.`);
      if (t.gaze || t.petrify) say('gaze', 8, `Nobody has ever been able to describe ${one} to me. That ought to tell you something. Do not look.`);
      if (t.half === 'blunt') say('blunt', 5, `Bones do not mind a sword. Take a mace to ${many}. Take two.`);
      if (t.web) say('web', 3, 'Take torches, for the webs. And look up now and then.');
      if (t.magicResist >= 30) say('resist', 6, `I saw a wizard throw everything that he had at ${one}. It brushed its sleeve.`);
      if (t.rust) say('rust', 5, 'If something down there wants to lick your armor, do not let it.');
      if (t.swallow) say('swallow', 6, `If ${one} gets you down in one, keep hold of your knife. That is all the advice I have.`);
    }
    return out.sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }

  /* ---------- what is for sale, by band ---------- */
  const unique = list => [...new Set(list)];
  function shopsFor(t) {
    const steel = SHOPS.armory.concat(['silver_longsword', 'silver_shortsword', 'silver_mace', 'silver_longbow', 'hide', 'padded', 'bronzeplate', 'plate']).concat(t > 2 ? ['field', 'handxbow'] : []).concat(t > 3 ? ['full'] : []);
    const fine = Treasure.sellable(['sword', 'weapon', 'armor'], Math.max(1, t - 2), t - 1), worn = Treasure.sellable(['worn', 'ring'], 1, t - 1), shelf = Treasure.sellable(['potion', 'device', 'scroll'], 1, t);
    const top = [1, 3, 5, 7, 9][t - 1], scrolls = SPELL_IDS.filter(id => { const l = SPELLS[id].lvl; return l <= top && l > top - 4 && (spellWhere(id) !== 'camp' || id === 'knock'); }).map(id => 'scroll:' + id);
    const charge = id => ITEMS[id].t === 'd' ? id + '#' + ITEMS[id].charges : id;
    return { armory: unique(steel.concat(fine, worn)), apothecary: unique(['p_heal', 'p_antivenom', 'p_extraheal'].concat(shelf.map(charge), scrolls)) };
  }
  const shops = [null, { store: SHOPS.village, armory: SHOPS.armory, apothecary: SHOPS.apothecary }, shopsFor(2), shopsFor(3), shopsFor(4), shopsFor(5)];
  const COUNTRY = [
    ['dagger', 'staff', 'sling', 'handaxe', 'spear', 'leather', 'shield', 'p_heal', 'p_antivenom'], ['silver_dagger', 'silver_spear', 'shortbow', 'studded', 'shield', 'p_heal', 'p_extraheal', 'p_antivenom'],
    ['silver_dagger', 'silver_mace', 'longbow', 'chain', 'shield', 'p_heal', 'p_extraheal', 'p_antivenom', 'p_heroism'], ['silver_longbow', 'silver_longsword', 'banded', 'p_extraheal', 'p_superheal', 'p_antivenom', 'p_heroism'],
    ['silver_longbow', 'silver_longsword', 'plate', 'p_extraheal', 'p_superheal', 'p_antivenom', 'p_haste'],
  ];
  const STARTS = [1, 5, 9, 13, 17], FUNDS = [40, 450, 1080, 1870, 2800], BEDS = [1, 3, 5, 8, 12];
  const SIZES = [null, { size: 'Small', length: 'About an hour', span: 1, steps: [0] }, { size: 'Medium', length: 'About two hours', span: 2, steps: [0, 1] }, { size: 'Large', length: 'Three to four hours', span: 2, steps: [0, 1, 2] }, { size: 'Huge', length: 'Six hours or more', span: 3, steps: [0, 1, 1, 2, 3] }];
  const BANDS = [
    ['Lanterns and Cellars', 'Ten first jobs. Small places, with something wrong underneath them.'], ['The Long Roads', 'Ten errands for people who have learned to walk in step, and to buy silver.'],
    ['Deep Water', 'Ten troubles that have been there for a long time, and have been waiting for somebody like you.'], ['High Places', 'Ten quarrels with things that do not usually notice people.'], ['The Last of the Light', 'Ten endings. Bring everything.'],
  ];
  const STREETS = { undead: ['stonewall', 'cobble'], devils: ['stonewall', 'slab'], demons: ['stonewall', 'cobble'], frozen: ['palisade', 'snow'], giants: ['stonewall', 'cobble'], swamp: ['palisade', 'plank'], beasts: ['palisade', 'dirt'], fungus: ['palisade', 'dirt'], vermin: ['palisade', 'cobble'] };
  function regionName(place, land) {
    if (/\b(Down|Hill|Ford|Park|Reach|Cross|Vigil|Reach|Abbas|Kings)$/.test(place)) return 'The Country round ' + place;
    return { vale: `${place} Vale`, downs: `The ${place} Downs`, heath: `${place} Heath`, highland: `The ${place} Fells`, moor: `${place} Moor`, frost: `The ${place} Snows`, ash: `The ${place} Barrens`, fen: `The ${place} Fens`, wildwood: `${place} Forest`, redland: `The Red Hills of ${place}` }[land];
  }

  const names = seeded(40961), inn = dealer(names, INN), tavern = dealer(names, TAVERN), surname = dealer(names, SURNAMES), rank = dealer(names, RANKS), saint = dealer(names, SAINTS), chapel = dealer(names, CHAPELS), hallOf = dealer(names, HALLS), yard = dealer(names, YARDS), townOf = dealer(names, TOWNS), board = dealer(names, BOARDS), roadText = dealer(names, ROADS), shrineOf = dealer(names, SHRINES), healerOf = dealer(names, HEALERS), hamletOf = dealer(names, HAMLETS), lairOf = dealer(names, LAIRS), doneOf = dealer(names, DONE), lastly = dealer(names, LASTLY), nextOf = dealer(names, NEXT), cacheOf = dealer(names, CACHES), watched = dealer(names, WATCHED), lairTalkOf = dealer(names, LAIRTALK), healTalkOf = dealer(names, HEALTALK), restTalkOf = dealer(names, RESTTALK), bedTalkOf = dealer(names, BEDTALK), secretTalkOf = dealer(names, SECRETTALK), tellOf = dealer(names, TELL), lostLeadOf = dealer(names, LOSTLEAD);
  const smith = [s => `${s}’s Forge`, s => `${s} and Daughter, Armorers`, () => 'The Cold Anvil', s => `${s}’s Ironmongery`, () => 'The Sharp End', s => `The ${s} Smithy`], druggist = [s => `${s}’s Drops and Powders`, () => 'The Green Bottle', s => `${s}, Apothecary`, () => 'The Leech and Lily', s => `Widow ${s}’s Remedies`, () => 'The Little Drawers'], grocer = [s => `${s}’s Stores`, s => `${s}’s Everything`, s => `${s} and Sons, Sundries`];
  const smithOf = dealer(names, smith), druggistOf = dealer(names, druggist), grocerOf = dealer(names, grocer);

  function adventure(t, i, out) {
    const n = (t - 1) * 10 + i - 1, [theme, place, title, giver, wayIn, wayName, floors, hook, why, end, foes, things] = TALES[n], T = THEMES[theme], size = i <= 4 ? 1 : i <= 7 ? 2 : i <= 9 ? 3 : 4, S = SIZES[size], s = STARTS[t - 1];
    const id = `adv${t}_${i}`, seed = 7919 * t + 104729 * i + 31 * theme.length, rng = seeded(seed), wild = seeded(seed + 15485863), dark = seeded(seed + 32452843), under = wayIn === 'under', small = t === 1 && size === 1;
    const homeId = id + '_home', wildId = id + '_wild', floorId = k => `${id}_f${k + 1}`, used = new Map(), said = new Set();
    const rooms = dealer(rng, T.rooms.concat(CAVES.has(T.walls[0][0]) ? ANYROOMS.filter(r => r[1] !== 'office' && r[1] !== 'barracks') : ANYROOMS)), themed = dealer(rng, T.rooms); let dealt = 0; const seenRooms = new Set();
    const deal = {
      again: dealer(rng, AGAIN), hall: dealer(rng, T.halls), secret: dealer(dark, SECRETS),
      chest: (() => { const own = dealer(rng, T.chests.concat([['chest', 'It is not even locked. That is what makes you look at it twice.'], ['crate', 'It has been opened before, and nailed shut again by someone in a better temper.'], ['coffer', 'It is heavier than it looks, and it rattles.'], ['sacks', 'Under the sacking there is another sack, and it chinks.'], ['chest', 'Iron-bound, and bolted to the floor. Somebody has been at the bolts with their teeth.'], ['crate', 'It has been addressed, and stamped, and never sent.'], ['coffer', 'You find it by falling over it.'], ['sacks', 'Old clothes, and in the pocket of the oldest coat what somebody had been saving.'], ['chest', 'There is a key in it. It is a good minute before anybody thinks to turn it.'], ['chest', 'It is wedged under a broken table, holding up the table.'], ['coffer', 'The lining has come away at one corner, and there is more behind the lining than in the box.'], ['crate', 'Somebody has written HEAVY on it, and underneath, in another hand, VERY.'], ['bones', 'He had got his hand in before the lid came down. You open it more carefully.']])); return () => own(); })(),
      room: () => { for (let k = 0; k < 40; k++) { const r = (dealt++ % 4 < 3 ? themed : rooms)(); if (!seenRooms.has(r[0])) { seenRooms.add(r[0]); return r; } } return null; },
    };

    /* the named ones */
    const first = size === 4 ? 1 : 0, bosses = foes.map(([name, kind, mark, lore, , less], k) => {
      const base = MONSTERS[kind], m = JSON.parse(JSON.stringify(base)), bid = `${id}_foe${k + 1}`;
      delete m.themes; delete m.weight;
      Object.assign(m, { name, lore, hp: Math.round(Dice.max(base.hp) * [1, 1, 1.25, 1.6, 2][t - 1]), ml: Math.max(16, base.ml), leader: true, xp: base.xp * 2 }); m.fig.marks = [mark];
      if (less) { const { traits, ...rest } = less; Object.assign(m, rest); Object.assign(m.traits, traits); m.hp = Math.round(m.hd * 8 * [1, 1, 1.25, 1.6, 2][t - 1]); }
      MONSTERS[bid] = m; threatOf[bid] = threat(kind); used.set(kind, 1);
      return bid;
    });
    const quests = foes.map((_, k) => `${id}_q${k + 1}`), sides = things.map((_, k) => `${id}_s${k + 1}`);
    const lostAt = things.length > 1 ? [1 + rng.int(2), 3 + rng.int(2)] : [rng.int(floors.length)];
    things.forEach(([name, desc], k) => { ITEMS[`${id}_lost${k + 1}`] = { name, t: 'q', price: 0, desc }; });

    /* the floors, from the top down */
    const built = floors.map((name, k) => {
      const b = k - first, has = b >= 0 && b < foes.length;
      return dungeon({
        name, theme, T, depth: k, L: Math.min(20, s + S.steps[k]), rng, dark, size, deal, used, said, last: k === floors.length - 1, up: k === 0 && !under ? 'G' : '<',
        boss: has ? bosses[b] : null, guards: has ? GUARDS[n][b] : '', tale: has ? foes[b] : null, quest: has ? quests[b] : null,
        lost: things.map((q, j) => ({ item: `${id}_lost${j + 1}`, quest: sides[j], text: `Under everything else is ${lower(q[0])}. ${q[1]}`, at: lostAt[j] })).filter(l => l.at === k),
      });
    });

    /* the town, and the country round it */
    const [wallT, floorT] = STREETS[theme] || ['townwall', 'cobble'], street = town(rng, { small, under, place, wayName, wayText: WAYS[n], wall: small ? 'palisade' : wallT, floor: floorT, board: board() });
    const who = surname(), svc = { place, giver, trainer: `${rank()} ${who}`, inn: 'The ' + inn(), hall: hallOf(), temple: names.chance(.6) ? `The Chapel of St. ${saint()}` : `The Chapel of ${chapel()}`, training: names.chance(.5) ? `${who}’s Yard` : yard() };
    if (small) svc.store = grocerOf()(surname()); else Object.assign(svc, { armory: smithOf()(surname()), tavern: 'The ' + tavern(), apothecary: druggistOf()(surname()) });
    const landKind = wild.pick(T.land), L = s, hamlet = hamletOf(), shrine = shrineOf(), healer = healerOf(), lairs = [], lairUsed = new Map();
    for (let k = 0, most = [0, 2, 3, 3, 4][size]; k < most; k++) {
      const level = Math.min(20, L + (k > 1 ? 1 : 0)), pool = T.roam.concat(k % 2 ? FAUNA[T.ground].split(' ') : []), mons = band(wild, { pool: unique(pool), budget: budgetAt(level) * 1.02, used: lairUsed, L: level, w: 7, h: 7, most: 7 }), m = MONSTERS[mons[0][0]], tags = m.tags || [];
      const sort = tags.includes('undead') ? 'dead' : tags.some(x => WITS.has(x)) ? 'folk' : tags.some(x => /demon|devil|elemental|construct|dragon/.test(x)) ? 'any' : 'beast';
      const [, icon, arena, name, text, after] = lairOf(l => l[0] === sort && !lairs.some(q => q.site.name === l[3])), loot = Treasure.roll(wild, level, 'chest'), hoard = Treasure.roll(wild, level, 'cache'), line = wild.pick(MEET[mons[0][0]] || AGAIN);
      const count = mons.map(([mid, c], j) => { const top = Dice.max(c), low = Dice.min(c); return top === 1 ? an(MONSTERS[mid].name) : `${low === top ? NUMBER[top] : `${NUMBER[low]} to ${NUMBER[top]}`} ${pluralName(MONSTERS[mid].name)}`; });
      lairs.push({ arena, site: { name, icon, fight: { mons, arena, gold: loot.gold, items: loot.items, text: `${text} ${line}`, scout: `${sentence(listText(count))}, as near as you can tell. ${watched()}` }, cache: { gold: hoard.gold, items: hoard.items, text: cacheOf() }, after } });
    }
    const land = region(wild, {
      size, L: s + (size > 2 ? 1 : 0), land: landKind, ground: T.ground, sea: SEA.has(place), small, place, name: regionName(place, landKind), roam: T.roam, lairs,
      homeText: `${sentence(townOf(x => x))}.`, roadName: 'The South Road', roadText: roadText(),
      hamlet: size > 1 ? { name: hamlet[0], icon: 'hamlet', hamlet: true, bed: BEDS[t - 1], shop: COUNTRY[t - 1], text: hamlet[1] } : null,
      shrine: { name: shrine[0], icon: 'menhir', holy: true, xp: Math.round(25 * Math.pow(s, 1.6) / 5) * 5, text: shrine[1] }, healer: { name: healer[0], icon: 'cottage', heal: true, text: healer[1] },
      enter: under ? null : { name: wayName, icon: /House|Folly|Tower|Light|Courthouse|Gate/.test(wayName) ? 'tower' : /Den|Caves|Pits|Crevasse|Mouth|Valley|Warrens|Quarry|Stair|Hall|Door/.test(wayName) ? 'cave' : 'ruin', enter: [floorId(0), built[0].way.ax, built[0].way.ay, built[0].way.dir], text: WAYS[n] },
    });
    /* somebody in the country knows where the nearest lair is */
    const teller = land.map.sites.V || land.map.sites.C, [ak] = land.lairs[0]; teller.reveal = [wildId, ak];
    teller.text += ' ' + tellOf()(lower(land.map.sites[ak].name));

    /* stairs and gates, both ways */
    const home = street.map; home.exit = [wildId, land.pos.H[0], land.pos.H[1]];
    if (under) home.stairs = { '>': [floorId(0), built[0].way.ax, built[0].way.ay, built[0].way.dir] };
    built.forEach((f, k) => {
      const st = {};
      if (k) st['<'] = [floorId(k - 1), built[k - 1].down.ax, built[k - 1].down.ay, built[k - 1].down.dir]; else if (under) st['<'] = [homeId, street.cx, 3, 2]; else f.map.exit = [wildId, land.pos.D[0], land.pos.D[1]];
      if (f.down) st['>'] = [floorId(k + 1), built[k + 1].way.ax, built[k + 1].way.ay, built[k + 1].way.dir];
      if (Object.keys(st).length) f.map.stairs = st;
      out.maps[floorId(k)] = f.map;
    });
    /* something down here shrugs off plain steel, and the party has nothing else yet: somebody thought of it before they did */
    const early = built.filter(f => f.map.lvl < 3).flatMap(f => Object.values(f.map.ev).flatMap(e => e.mons || [])).some(m => (MONSTERS[m[0]].traits || {}).need === 'silver'); let silvered = null;
    if (early) {
      const f = built[0], ev = f.map.ev, k = f.free[0] || Object.keys(ev).filter(l => ev[l].t === 'chest').sort((a, b) => (ev[a].quest ? 1 : 0) - (ev[b].quest ? 1 : 0))[0], e = ev[k]; e.items = ['silver_longsword', 'silver_mace'].concat(e.items); delete e.trap;
      e.text += ' Beside it, rolled up in a blanket, are a sword and a mace, both edged with silver. Whoever left them there had the right idea, and no luck.'; silvered = `There is silver put by ${at(floors[0])}, a sword and a mace. They went down with somebody who knew what he was about. He did not come up, so they will be there still.`;
    }
    out.maps[homeId] = home; out.maps[wildId] = land.map;

    /* the work, and what it pays */
    const goldAt = l => Math.round(150 * Math.pow(l, 1.35) / 10) * 10, 
      /* a main deed is worth, to each of them, this much of the way from one level to the next */
      share = [.5, .4, .3, .3, .3][t - 1], xpAt = l => Math.round(4 * share * (XP_TABLE.F[Math.min(l, 19)] - XP_TABLE.F[Math.min(l, 19) - 1]) / 20) * 20;
    const wayLead = under ? `${wayName} ${is(wayName)} at the north end of town.` : `${wayName} ${is(wayName)} ${land.way('D')} of here. The south gate leads out to the country.`;
    foes.forEach(([name, kind, , lore], k) => {
      const f = built[k + first], floor = floors[k + first], tags = MONSTERS[kind].tags || [], l = f.map.lvl, final = k === foes.length - 1;
      const verb = tags.includes('undead') ? [`Lay ${lower(name)} to rest`, ''] : tags.some(x => /demon|devil/.test(x)) ? [`Destroy ${lower(name)}`, ''] : tags.some(x => /construct|elemental/.test(x)) ? [`Stop ${lower(name)}`, ''] : [`Kill ${lower(name)}`, ''];
      const from = f.way, dir = toward(f.center[0] - from.x, f.center[1] - from.y), q = {
        name, goal: `${verb[0]} ${at(floor)}.`, lead: `${k === 0 ? wayLead + ' ' : ''}${k + first === 0 ? 'Once you are in' : 'From the stairs down ' + (/^in |^on |^at /.test(at(floor)) ? 'to ' + at(floor).slice(3) : at(floor))}, keep to the ${dir}.`,
        offer: k === 0 ? why : nextOf()(name, at(floor), lore), done: final ? lastly() : doneOf(), gold: goldAt(l), xp: xpAt(l),
      };
      if (k === 0 && !under) q.reveal = [wildId, 'D'];
      out.quests[quests[k]] = q;
    });
    things.forEach(([name, , ask, thanks], k) => {
      const f = built[lostAt[k]], l = f.map.lvl, many = /(Spectacles|Colors)$/.test(name);
      out.quests[sides[k]] = { name, side: true, goal: `Find ${lower(name)} ${at(floors[lostAt[k]])}, and bring ${many ? 'them' : 'it'} back.`, lead: many ? `They will be ${at(floors[lostAt[k]])}, if they are anywhere. Look underneath things.` : lostLeadOf()(at(floors[lostAt[k]])), offer: ask, done: thanks, needItem: `${id}_lost${k + 1}`, gold: Math.round(goldAt(l) * .35 / 10) * 10, xp: Math.round(xpAt(l) * .3 / 20) * 20 };
    });

    /* what people say */
    const met = unique(built.flatMap(f => Object.values(f.map.ev).flatMap(e => (e.mons || []).map(m => m[0]))).sort((a, b) => threat(b) - threat(a))), hint = built.find(f => f.hint.room) || built[0], hk = built.indexOf(hint);
    const secret = hint.hint.link ? `There is a wall ${at(floors[hk])} that somebody bricked up${hint.hint.room ? `, off ${lower(hint.hint.room)}` : ''}. My father said that it was only one brick thick.` : secretTalkOf()(at(floors[hk]), hint.hint.side, hint.hint.room && lower(hint.hint.room));
    const lairTalk = land.lairs.map(([k]) => lairTalkOf()(lower(land.map.sites[k].name), land.way(k))), kind = [healTalkOf()(lower(healer[0]), land.way('C')), restTalkOf()(lower(shrine[0]), land.way('S'))];
    if (size > 1) kind.push(bedTalkOf()(hamlet[0], land.way('V')));
    const rumors = unique(rng.shuffle(T.talk).slice(0, 3).concat(warnings(met).slice(0, 3), rng.shuffle(lairTalk).slice(0, 1), rng.shuffle(kind).slice(0, 1), secret, silvered || []));
    land.map.gossip = unique(kind.concat(lairTalk, rng.shuffle(T.talk).slice(0, 2), warnings(met).slice(0, 2)));
    const firstLine = hook.match(/^.{40,150}?[.!?](?= |$)/);
    out.modules[id] = {
      code: `T${t}-${String(i).padStart(2, '0')}`, name: title, lvl: s, levels: [s, Math.min(20, s + S.span)], diff: size, size: S.size, length: S.length, hub: homeId, maps: [homeId, ...floors.map((_, k) => floorId(k)), wildId], gold: FUNDS[t - 1], next: null,
      quests, side: sides, final: quests[quests.length - 1], names: svc, rumors, blurb: firstLine ? firstLine[0] : hook, intro: `${hook} ${place} is ${land.map.sites.H.text[0].toLowerCase() + land.map.sites.H.text.slice(1)} The one to ask for is ${giver}.`,
      hint: `${svc.hall} is ${street.where('hall')}. ${wayLead}`, victory: end, lose: rng.pick(T.lose), shops: small ? { store: SHOPS.village } : { armory: shops[t].armory, apothecary: shops[t].apothecary },
    };
    out.order.push(id);
  }

  const bands = BANDS.map(([title, blurb], k) => {
    const t = k + 1, out = { format: 'emberfall-exchange', formatVersion: 1, kind: 'campaign', id: 'band-' + t, version: '4', title, author: 'Emberfall', blurb, order: [], modules: {}, maps: {}, quests: {} };
    for (let i = 1; i <= 10; i++) adventure(t, i, out);
    out.order.forEach((id, i) => { out.modules[id].next = i < 9 ? out.order[i + 1] : t < 5 ? `adv${t + 1}_1` : null; });
    return out;
  });
  SAGA.modules.coldharrow.shops = { armory: shops[2].armory, apothecary: shops[2].apothecary };
  SAGA.modules.ravenmoor.shops = { armory: shops[2].armory, apothecary: shops[2].apothecary };
  return { bands, shops, threat, budgetAt };
})();
