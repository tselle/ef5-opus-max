# Emberfall: The Emberwild Saga

A single-player, party-based fantasy role-playing game in the style of the "gold box" computer games of the late 1980s. Lead up to six adventurers through towns and dungeons in first person, across the wilderness on a painted map, and into battle on a tactical board.

This is an unofficial, non-commercial fan project. It is not a licensed or endorsed product of any tabletop or computer-game publisher.

## Starting

Open `index.html` in a recent Chrome, Edge, Firefox or Safari. There is nothing to install, and it works without a network connection.

To play from a phone or another computer on your own network, run this in the game's folder and open the address of your computer, port 8000, on the other device:

```
python3 -m http.server 8000
```

The folder can also be put on any web host, in any subfolder.

## Your first hour

1. Choose **New Game**, then **The Cellars of Thornwick**, then **Assemble the Company**.
2. Add the six ready-made heroes, or make your own, and choose **Begin**.
3. Walk to the Elder's Longhouse, across the green on the right, and hear what the village needs.
4. Spend your 40 gold pieces at the store. Something to throw or shoot for everybody is a good start. A healing potion costs 50, so that comes later.
5. The brewery cellar is at the top of the street. Go down, look before you leap, and come back up when you are hurt.
6. The inn heals you and readies spells. Back at the longhouse you are paid, and somebody will know where you are needed next.

## What there is to play

| Tab | Adventures | Levels |
|---|---|---|
| The Emberwild Saga | 4, hand-written, best played in order | 1–7 |
| Lanterns and Cellars | 10 | 1–4 |
| The Long Roads | 10 | 5–8 |
| Deep Water | 10 | 9–12 |
| High Places | 10 | 13–16 |
| The Last of the Light | 10 | 17–20 |

Any adventure can be your first. A new company that starts at a high level is trained and equipped for it. A company that travels to a harder adventure is trained up to its starting level, and nobody is ever made weaker. Travel takes fourteen days, and you can always go back: every door, chest and deed stays as you left it.

## Controls

Every command is also a button on the screen, with its key beside it. The same lists are in the game under **Menu → How to play**.

### Walking about

| Key | Does |
|---|---|
| `W` or `↑` | Step forward. Into a door with a sign or a gate, goes in |
| `S` or `↓` | Step back |
| `A` or `←`, `D` or `→` | Turn left, turn right. Takes no time |
| `Q`, `E` | Step sideways |
| `F` | Search the squares around you for hidden doors and traps. Ten minutes |
| `G` | Pick up what lies on this square |
| `R` | Camp, or the inn when you are in town |
| `P` | Show or hide the company |
| `M`, `J`, `B` | Map, Journal, Bestiary. The same key closes them |
| `1` to `6` | Open that hero's sheet. On a sheet, these and `←` `→` go to another hero |
| `Esc` | Menu: save, load, travel, export, help |

Hold a direction to keep going. Let go and you stop.

### In the wilderness

`W` `A` `S` `D` or the arrows go north, west, south and east. `Q` `E` `Z` `C` take the corners. `Enter` or `Space` visits the place you are standing at. You can also click or tap the land to take one step that way.

### In battle

| Key | Does |
|---|---|
| `W` `A` `S` `D` or arrows | Move a square, or strike whoever stands there |
| `X` | Aim an attack, near or far |
| `C` | Cast a spell |
| `U` | Use a potion, scroll, ward or device |
| `B` | Bandage somebody down beside you |
| `T`, `L`, `H` | Turn undead, lay on hands, hide, for those who can |
| `F` | Flee, from the edge of the board |
| `Q` | Let the company fight with weapons by itself. Press again to take over |
| `Space` or `Enter` | End this hero's turn |
| `P` | Show or hide the company |
| `+` `-` `0` | Closer, farther, whole board |

While you choose a target, the direction keys move the aim, `Tab` goes to the next target, `Shift`+`Tab` to the one before, `Enter` confirms and `Esc` or a right click cancels. Cancelling costs nothing.

You can also click or tap: a blue square to move there, a foe to attack it. When you aim by touch, the first tap shows who would be caught and a second tap on the same square confirms. Drag to pan.

**Speed.** The button in the corner of the board changes between normal, fast and instant. It changes only what you see. The dice, the results and the rewards are the same at every speed. If your system asks for reduced motion, the game leaves out the movement that is only decoration.

### Touch

Everything can be played by touch, upright or sideways. **Menu → Touch controls** puts a direction pad on the left, on the right, or on both sides. The game remembers your choice. A finger held on a pad keeps you walking, and lifting it anywhere stops you.

### Keyboard focus

`Tab` and `Shift`+`Tab` move between the buttons on the screen. While a dialog is open they stay inside it. `Enter` or `Space` presses the button that has the outline. `Esc` cancels wherever cancelling is possible. Where it is not, such as a meeting on the road, you have to choose. The keys for walking and fighting do nothing while a dialog is open, so you can type a name without walking off.

## Resting and healing

`R` opens the choices and shows the time, the price and the danger. Nothing happens until you pick one.

| | Inn, in town | Camp, anywhere else |
|---|---|---|
| Each rest gives | 3 hit points to everybody alive | 1 hit point to everybody alive |
| Takes | Until 07:00 the next day | Eight hours |
| Costs | 1 gold piece for each of you | Nothing |
| Danger | None | Something may find you, except in a place of refuge |

- **Rest once** is a single rest and casts nothing.
- **Rest until healed** first casts the healing spells that are ready, then rests, and repeats. It stops when everybody is whole, when the money runs out, when you are disturbed, or after 14 camps or 60 nights.
- A completed rest also readies spells and Lay on Hands. An interrupted one gives nothing.
- Healing spells, and a few others such as Armor and Strength, can be cast from a hero's sheet between fights. Potions work there too. Knock is offered at locked doors.
- The temple heals, draws poison and can raise the dead, for a price.

## Things worth knowing

- **Lower armor class is better.** To hit, roll a twenty-sided die and meet the number shown. The log tells you what was rolled and what was needed.
- **Look before you fight.** Most groups stand where they are until they notice you. If they have not seen you, you can attack first, back away, wait, or send the thief ahead.
- **Down is not dead.** A hero at 0 hit points is out of the fight and loses one more each round until somebody bandages them. At −10 they are dead. When you win, everybody still breathing is bandaged for you.
- **Spells are chosen, then rested for.** Pick copies on the hero's sheet. They become ready after a completed rest. Changing your mind does nothing until the next one.
- **Skeletons do not mind blades.** Bring something heavy. Some creatures can only be hurt by silver or by enchanted weapons, and the log says so when it happens.
- **Experience is not a level.** Go to a training yard when the company panel says somebody is ready. It costs 100 gold pieces for each level they already have.
- **Most experience comes from finished commissions.** Go back to the hall when the journal says something is ready to report.
- **A lost level can be won back.** Somebody who has had a level drained is left just short of it, so the next bit of experience makes them ready to train again.

## Saving, and when something goes wrong

- The game saves itself when you arrive somewhere, win a fight, find something, finish a rest or are paid. It does not save in the middle of a battle.
- **Menu → Save** has three slots of your own. **Continue** on the title screen opens the newest save, whichever it is.
- If your company falls, load the last save or go back to the title. Losing a battle never changes a save.
- **Saves live in this browser, on this device.** Clearing the browser's data deletes them, and a private window forgets them when it closes. To keep a journey safe or move it, use **Menu → Export**.
- If the browser refuses to store anything, the game says so and you can go on playing. Export the journey before you close the page.

## Files: heroes, campaigns and journeys

The **Library** on the title screen takes in any Emberfall file. Choose one, drop it on the page, or paste its text. You are shown what is in it first, and nothing changes until you agree. If a file cannot be used, the game says why and leaves everything as it was.

- **Heroes** go home with everything they wear and carry, but without gold or quest items. Export one from their sheet, or the whole company from the menu or the inn. They can join any new company, or arrive at the inn of any safe town.
- **Campaigns** appear as their own tab, ready to play. Every campaign can be exported, including the ones that came with the game. That is also the easiest way to see how one is written, if you want to make your own. If you make a mistake, the game names the exact place in the file.
- **Journeys** are saved games. The file brings along any imported campaign it needs.

## License

MIT. See `LICENSE`.
