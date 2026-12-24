> Mirror of the live design bible: https://claude.ai/artifact/MEEKwCREYSZ6uGy1sLmz2U. Edit the live doc, not this file.

# POISON POND — Design Bible

Nov 29, 2026 · @Gage

## Pitch & pillars

Scope change (Dec 10): the game is now POISON POND, a small, finishable experience, the owner's first completed game. It is mysterious, with minimal narrative. Joryn and Zwen are out, saved for a bigger adventure later. Worb the wizard (Dec 10, owner's drawing): an old hunched wizard, big bald dome with wrinkles, long hair narrow at the temples widening over his shoulders, little pointed ears, long brow wisps arching up and out, squinting eyes, a beard to his knees in the palest periwinkle (never white), a purple robe pooling on the floor over his feet, both hands round balls of one size, one on the beard and the other gripping a tall gnarled walnut staff at the waist (after the owner's close-up: a bar slanting up from a junction to a corner, an arm hanging down on the left with a knob, a spur off the junction, a teal orb floating free inside; below, a lightning kink with a free spur). Colours muted (pulled toward grey). Worb as the player (Dec 10; opt-in with #worb, the masked exterminator is the default player again, at normal speed; Worb walks slower): front, back and two side views (facing right: staff in his near hand, seen edge on, held close; facing left: staff in his far hand, behind him, the near arm hanging free in its sleeve; cloak moves as cloth frame by frame, the side train drags no farther than it does from the back; long sleeve; ear showing; no nose); the fire leaves the orb atop his staff; the pooled hem curves toward us, never flat. Two tones a material. A pixel grid at the player's scale, lit in palette steps with a rim toward the light, none along the pooled hem (`creatures/npcs/worb.js`, studio subject `worb`). Front view only. He stands two tiles from the start of the forest, solid, layered by depth with the player. Everything below is the larger plan this grew from; it stays for reference until the smaller plan replaces it. Before that: Poison World (title chosen Dec 5; formerly Cursed Nest and Bug Wizard) was a top-down survivors-like: Joryn, a masked wizard-exterminator with a magic sword crosses a poisoned world to an ancient castle keep overrun by giant, gross bugs.

- **Hook:** the big bugs look insane, and the game is beautiful and atmospheric for the genre, with quiet moments and real exploration.
- **Detective work:** infestations hide under furniture. Reading clues and searching rooms is half the game.
- **The castle is a weapon:** fire spreads, barrels blow, fireplaces scare bugs off, water and chasms shape fights.
- **Authored bosses:** every level ends in a hand-built boss encounter, set against the repeating infestation zones.

**Tone rules**

- No relief moment, ever. Clearing a level gets no lights coming back on and no cheering. One exception, the owner's call (Dec 4): clearing an infestation zone gets a big INFESTATION CLEARED banner, as loud as the zone-found one.
- Bugs, and every other creature the poison has changed, are scary and gross, never cute or sympathetic.
- Grim and quiet over loud and celebratory.

## Story & world

A small story in a big ruined world: the exterminator finds what he came for, and it's unclear whether it changes anything.

**Direction change (Dec 6)**

- **More medieval fantasy.** The game leans further into medieval fantasy.
- **The magic sword replaces the flamethrower.** The mechanics stay virtually the same: the sword shoots projectiles, and flame is one of its forms, with room for others later. Older notes that say flamethrower, stream or tank now mean the sword's flame.
- **Beyond the castle.** More of the game happens outside and in other environments along the way, each with its own enemies: beasts and other creatures changed by the poison. The castle is where the bugs are. Fights stay mostly survivors-style swarms, mixed with other set-ups and the one-on-one fights with people.
- **Visions.** A being reaches Joryn through visions tied to the sword. It stays unnamed and may come back through the game. Open: what triggers a vision.
- **The mount.** Joryn rides a strange fantasy mount, a weird alien horse, across the wastes. It can't go all the way to the castle (the poison is too thick), so he lets it go and goes on foot.
- **No dog.** The dog is cut.
- **Upgrades and sword forms.** Upgrades still come out of combat, as now. What changes is the sword's form (flame and others), possibly granted by the visions; how is still open.
- **Outdoor swarms.** Some swarm fights happen outside. The open ground gives room to experiment with bigger swarm formations.

* **Joryn:** the masked exterminator is named Joryn. He is both wizard and exterminator: in this world magic is a mix of old technology and the unknown, as in Gene Wolfe.
* **Who he is to others:** like Vampire Hunter D, a quiet stranger and a bit of a fish out of water. The story may hint he has a reputation, but it doesn't matter much.
* **His look:** when we meet him he is almost a ghoul: a skull-like face, thinning hair, a decaying body, a very ragged cloak and an air respirator.
* **At death's door:** the poison of the world has nearly taken him. The sword comes to him near the end of his road (Dec 6), and he asks why now. The story is a race to reach the sleeping being before he dies.
* **His decline:** his body can get worse as the game goes on, told through written story beats, not a real timer.

- **Setting:** medieval fantasy long after society collapsed. Post-apocalyptic like Gene Wolfe's Book of the New Sun, not The Last of Us: the fall is ancient history, and people live among ruins they no longer understand.
- **Poison World:** the poison reaches far beyond the castle. The world has adapted to it for generations, yet is still slowly losing to it.
- **The bugs:** a product of something gone wrong.
- **The mission:** finding the source is Joryn's mission, given by the sword's vision: awaken the thing at the source of the world's poison, the sleeping being in the castle.
- **The heart:** what he finds is not what he expected. A being kept asleep against its will; the poison emanates from its corrupted energy.
- **Not saving the world:** no grand fix. The ending stays ambiguous about whether anything changes.

**Masks and sanctuaries**

- A poison mist hangs in the air. Outdoors, everyone wears gas masks and protective gear.
- Sanctuaries, the pub among others, are the only places people take their masks off, Joryn included. In the castle it's always mask on. Sanctuaries are safe only from bugs and the poison, not from people.
- Keep sanctuaries muted and tired, not cosy, so they never read as relief.

**Opening: the grave and the fallen sword (Dec 6)**

- Old, poisoned Joryn, in his ragged cloak, rides his mount across a toxic but beautiful wasteland.
- He stops at a grave, gets down and lays flowers on it. We never say whose grave it is.
- During his quiet moment there's a loud noise. He looks up; a short cutscene shows something glowing like a comet soar across the sky and crash nearby.
- He gets back on the mount and the player takes control: ride across the landscape to see what crashed.
- At the crater he climbs down. At its centre lies a magic sword, fallen from the sky.
- He touches it and a vision comes: pick up the sword and use it to awaken the thing that is the cause of the world's poison. Wording still being worked out.
- Joryn answers out loud: why me, why now, when I'm almost at the end of my road? The vision doesn't answer. The game begins: an old man with a magic sword and a mission to find the thing hidden in the castle.

**The pub (later)**: no longer the opening. It may come back as a stop on the ride out to the castle; the scene below would play there.

- Joryn sits at a table smoking a pipe, maybe with a drink.
- A local who doesn't recognize him comes over and asks him questions.
- Joryn says he's about to head out to the castle nearby. What he tells the local is what the player is about to do.

**Travel: the road to the castle**

- After the crater, Joryn rides on through the outer world toward the castle (maybe stopping at the pub). Where the poison gets too thick he lets the mount go and continues on foot.
- Very overgrown, with spores and mist in the air, but quiet.
- A few poisoned creatures introduce combat; mechanics are breadcrumbed along the way until he reaches the castle.

**The castle: a labyrinth of ruins**

- The castle is the bugs' domain and the way to the heart. Superseded (Dec 6): it is no longer most of the game; more of it now happens outside and in other environments.
- It should feel far more ruined than the current build: chunks missing, so you break outside and then find your way back in.
- The route winds through the broken remnant: inside, out through gaps, back in, down into flooded crypts, out into the courtyard, and on.
- It ends at the heart of the castle, where Joryn finds the sleeping being.
- This changes the Level 1 layout (currently an intact ground floor); layout to be worked out later.

**People: scavengers, not knights**

- What sets the game apart from Dark Souls and other dark fantasy is the look and theme: no knights, no knight armour.
- Everyone is a scavenger: ragtag, with hints of modernity mixed into the dark fantasy.
- In the ruins you may run into people shacked up in the castle: mutated people, scavengers, drifters and thieves.
- An older era of knights is long gone. Fragments of knight armour turn up as scrap (a knight's helmet worn with a trench coat), but you never see a full knight.
- Later idea, rare encounters: you hear footsteps instead of skittering. You can't tell what kind they are until it's too late: some warily trade, some are just strange, some are very dangerous. They never feel like rescue and never pull focus from the bugs. You come across their camps and choose whether to loot them, with a terse in-world prompt ("Someone's been sleeping here. Take their things?") and no warning of consequences; the scavenger may come after you, then or later.

**Never say where or when**

- The game never states the region, whether this is Earth, or the year.
- Leave hints only (a rusted sign, a worn coin) so players can theorise; never confirm.

**How the story is told**

- Through talking to scavengers, the sword's visions and the environment.
- All of it is minimal.

**Dialogue look (Dec 6)**

- Text sits in a black box across the bottom of the screen, in the style of early-80s Apple II adventure games: a chunky, blocky ALL CAPS pixel font.
- The speaker shows as a small low-res pixel portrait in a thin frame, like Game Boy Color / C64 character faces.
- Text box and portraits use a limited palette, like an NES-era night scene: black, deep blues and teals, dull purples, one muted skin tone.

**Encounters with people: RPG-lite (Dec 6)**

- **Strike any time:** during any conversation, anywhere (the pub included), Joryn can attack the person. A strike button is always visible in the text box.
- **They can strike too:** each person has a temper. On tense lines they may attack, with odds of their temper minus Joryn's intimidation.
- **Quick-time block:** when they attack, it plays as a quick cutscene. A clear tell (e.g. a pink flash) gives a split second to block. A good block opens a counter that can kill or disarm them; a failed block costs a heavy hit, then a short exchange of strike, block and counter until one falls or they run.
- **Losing:** Joryn wakes slumped somewhere nearby, hurt, and they have taken something from him (e.g. a key item), so he may want to track them down. Cocoon rooms are only for deaths to bugs.
- **Sanctuaries only keep out bugs:** they're safe from bugs and the poison, which is why masks come off, but not from people. Fights can happen in the pub.

**Stats**

Three stats decide how conversations go. They come from Joryn's actions, not XP, and never reset, like masks.

- **Intimidation:** rises with his decay, each mask and every person he kills. Higher means people are less likely to attack, and some hand things over.
- **Ruthlessness:** rises when he kills, robs camps or strikes first; falls when he trades or spares people. Higher makes his strikes deadlier, but some traders won't deal with him.
- **Composure:** rises when he blocks attacks and holds his ground. Higher gives an earlier tell and a wider block window.

**Open questions**

- Who holds the being asleep, and why?
- What does he do when he finds it: wake it, or not?
- What exactly went wrong to make the bugs?

## Look & sound

Link to the Past 3/4 oblique pixel art lit like Animal Well: deep blacks, a mostly blue palette, orange for fire, pink for danger.

- **Castle:** big ashlar stone walls of graded heights (chamber, bridge, arena, outer), tall masonry archways, flagstone floors, columns, balconies with stairs, chasms where walls sink into darkness.
- **Column rule:** columns never stand in a vertical line. Rows always zigzag, so no column overlaps the one below and they never merge into one long band.
- **Lighting:** dark by default. Your torch, the flamethrower, sconces and lit fireplaces light walls, floors and columns dynamically with a warm amber tint.
- **See-through:** walls in front of the player dither away in a soft circle; edges keep their color.
- **One light on every map:** One light on every map (`flameInk`, `TORCH_POOL`): light brightens a surface in proportion and never lays colour on it. The arena is the reference: floor by him teal, then purple, then the dark. Black (mortar, outlines, joints, holes) stays black beside any fire. A room set to Well lit (the editor's room panel; `"light":"lit"` on a region) has no dark ring or shadows (`src/render/room-light.js`). No per-map strengths, tints or exemptions; never `'lighter'` on a surface, only on the flames themselves.
- **One light model for everything that stands up** (walls, columns, banisters, furniture, the supply station): the same darkness veil and flame warmth from `wallLight` at the piece's own foot and height (`propTone` for direct draws). Materials that aren't the walls' blue stone (wood, iron, cloth) take a cold blue cast that flame warmth burns off.
- **Rim light, like the player:** every prop goes through `rimLight`: a one-pixel rim in the light's colour on the edges that face the strongest light, and a dark silhouette when the light is behind it. A multi-tile piece is lit as one shape (no seams). New props must call it; don't hand-roll shading. **Standard, never asked for (Dec 6):** every standing object, prop, wall piece, column and creature gets the rim from the day it's added, indoors and out, without the owner asking. It must: (1) be warm, from the flames only (torch, sconces, fires): outdoors the moon and cold glows (moths) are left out of the rim's colour and direction, or they wash it grey (`noMoon`); (2) show from every side you can see the piece from: the line-of-sight test samples several points round its foot, never one ray to its middle, which passes through the piece itself when you stand beside it (`supSeen`); (3) run the full height of the lit edge, with any cut-off line (a faded top, the base) worked out in screen space every frame, never cached with the art, or it drifts as the camera moves; (4) stop at the foot: no rim round the bottom curve where a piece meets the ground, nor up a faded top, and never end abruptly: it dithers out (Bayer steps) over about a tile and a half before the cut-off; (4b) come from the side or behind only: as the light comes round to the front of a piece the rim fades away (a light in front lights the face, not the edges), so standing in front of a column with the torch gives no rim; (5) be visible at game size on a phone: check it in a screenshot next to the flame, from both sides and in front, before showing. Exceptions stay as written: no rim on things carved into the wall (gargoyles, great doors) or on faded tops.
- **Depth rule (3/4 view):** a thing on the ground is drawn in the wall pass at its own row, so walls behind it go under it and walls in front cover it. A point inside a wall tile stands on that wall's south face, in front of it. Queue things with `depthQueue`; don't add one-off "draw over the wall" patches.
- **South walls (3/4 view):** a room's south wall is cut low (a curb you see over) unless it is also the north wall of floor directly south of it; only then does it stand full height (it's that room's back wall, with its windows and dressing). Door posts, corners and stubs follow their run (no lone tall stubs). While the player is anywhere in the room north of a full-height south wall, that whole wall (doorway arches included) thins to about 40%; the dithered hole still opens where the player stands right behind a wall.
- **Furniture rule (every new piece):** furniture is solid-2 `furn` tiles drawn by `drawFurn` (one `FT` id, `fdir` facing), so it gets `propTone`/`rimLight`, contact shadow, burn/scorch/ash and the player-occlusion pass for free. Furniture in the two rows just south of the player (columns ±1) covers him via `withFrontFurn`; never hand-draw a piece outside that path. Pieces that can't burn (iron, stone) get guards in `heatUp`/`startBurn`. Burnable pieces burn as one piece (smoulder spreads, then a shared burn). Chairs are only placed with a table, facing it (`cdir`: a few knocked over or askew); no random scatter. Matching parts reuse existing art (railings use `drawRail`). Every new piece is added as a studio subject (`PROPK`/`FK`, `tools/studio/build.py`).
- **Spill rule:** a sprite wider than its body (flame tongues) is hidden only by what stands in front of its body: a wall run across its column or a flight's masonry it is behind. Its tongues beside a pier or a flight's edge stay in front.
- **Flame on a wall:** the stream splashes against the face it hits, spreading and climbing it.
- **Furniture:** old, worn and muted, fitting the palette; nothing overly bright.
- **Fire:** pixel-art flame sprites, the same style for the flamethrower and anything burning. Smoke is a cool grey (ASH\_SC, the flame's sc), never brown, so it reads on the blue floor and against the brown nests. It leaves from above the flames' tops (burning pieces and the stream's tip), and over a nest it is drawn in front of the heap (Dec 5).
- **Exterminator:** ragged cloak, mask, the magic sword (Dec 6; was a protective suit, tank and flamethrower); animated like ALttP Link.

**NES look (`nes.html`, Dec 7–8)**

The NES look is the game's default look (Dec 8): `index.html` opens in it (NES with CRT), and the look button still cycles CRT, NES with CRT, NES and normal. These rules hold for every piece drawn in it.

- **Palette:** every art pixel is mapped to a colour family and a light step in the palette shader (`RETRO.np`). Fire keeps its own full orange spectrum, and every bug's eyes are exempt: one really bright neon green (#39ff14), whatever the light, dark or torch (Dec 9); water striders' eyes are bright red (#ff1430) so they stand out on the green scum. Life bars (HUD hearts, boss and bug bars) are the same bright red, also exempt from the palette.
- **Exempt from the palette:** upgrades, top-ups and rainbow bugs keep their own colours (keep-mask, `nesKeep`).
- **Chandeliers:** off in the NES build (`chandInit` places none). They don't suit the palette.
- **Black joints:** the lines between stones, bricks and floor slabs, and the cracks in them, stay black whatever the light. Flame light never fills them.
- **Torchlight edge:** the torch's light breaks up in an ordered dither fixed to the world, stepping down to black. It never ends in a hard edge.
- **Rim light:** colour `#d06a50`. It fades in and out with the light through a world-fixed dither and never switches on or off. It only shows when the light is near the piece, and only on the side facing the light. This holds for every object, not only columns. Outdoor pieces test the light at floor points round their foot (`o.lvp`).
- **Columns:** an unlit column stays black. A column with the torch near its foot gets a gentler light ramp, so its flutes and mouldings read, and the lift falls off with distance from the torch, so it never glows (`nesTall`, tall-thing mask). Its rim never floats beside black stone. Half and short supports get the same treatment. Its rim starts about 6 tiles from the torch and dithers up to full by about 3 tiles, so it fades in and out as you walk, never popping on within a tile. A torch in front and to one side still rims that side of the shaft; only light dead in front keeps it off (Dec 8).
- **Railings and doors:** a railing is rim-lit as one piece, with no rim at the joints between its tiles. The great doors get a dithered rim on the meeting edge of their leaves.
- **Player:** the goggles are always black.
- **Webs:** a strand is drawn solid where it is opaque and dithered only where it is faint, so webs stay easy to see.
- **Mist:** drawn with a Bayer dither fixed to the world, thinning toward the edge of the torchlight. It fades out in a soft circle about 3.6 tiles across round the player, indoors and outdoors (`mistStir`), except in the forest: its poison mist keeps its yellow right round you, so the ground never changes colour as you walk into it (Dec 9). It doesn't swirl or move aside.
- **Furniture outline:** every piece of furniture has a one-pixel black outline against the floor (furniture mask, `FMK`).
- **Wood:** wooden furniture has its own four-step dark walnut ramp: `#241814`, `#3f2b23`, `#51392d` and `#674b3b`, plus black. It brightens only gently near the torch. Iron and stone pieces stay grey, and rugs are unchanged.
- **Things on tables:** each object on a table is marked apart in the furniture mask and has its own one-pixel black outline against the wood. Warm objects (bread, mugs, coins, candles) use a gold ramp (`#54331a`, `#8b5625`, `#c48d44`, `#e7c478`). Plates, tankards and other metal use a light periwinkle ramp (`#18316a`, `#4d5596`, `#7880c9`, `#a2a8e8`). Green things stay green. All of them still shade down away from the torch.
- **Never white (Dec 8, every piece):** nothing in the game is white. Anything light takes a light colour from the palette: light blue, light purple or light teal, or pale gold if warm. The shader's last step turns any near-white pixel that slips through into one of these. Menu and event text follow the same rule.
- **Black is never lit (Dec 8):** black detail in an object's own art (outlines, seams, holes, specks) stays black whatever the light. Only the rim light may sit on an outline. Done for furniture (from the furniture mask's unlit colours) and nests; stone joints already follow it. The lights' warm glow (torch, flame, burning floor) brightens in proportion (color-dodge) and never adds light on top, so the floor's joints stay black even round a big fire.
- **Nests:** each nest is marked apart in the furniture mask. It gets its own seven-step umber-to-fire ramp (`#1e1410`, `#33221a`, `#4e3424`, `#6e4a2e`, `#8b5832`, `#bc763c`, plus black) that follows the art's own light closely, so the torch-lit side goes orange. It has no outline and no rim along its foot or low flanks, so it grows out of the floor, and it skips the stone-joint rule. No mist within about six tiles of a live nest. Its tunnel, burrows and seams stay black; the bugs' eyes in them still show. The player standing behind a see-through nest keeps his own colours.
- **Bugs:** solid black bodies with a black outline, thin and soft-edged parts included (a soft dark shadow is not body). The only light on them is a little torch rim on the edge facing the flame, only where there is open space beyond it (no rim in the gaps between a millipede's segments, none round a backlit outline). Their eyes are solid bright green pixels only, with no glow or halo round them, both on the bug and in the eyes-in-the-dark overlay, so they stay sharp.
- **Floors (each region's `floor` in its level file):** halls keep their laid stone. The kitchen and its side rooms (pantry, larder, scullery) are checkerboard. The big rooms are cobblestone: entrance hall, great hall, garden lobby, servants' hall, chapel, guardroom and guard post. Smaller rooms keep their own floors. Stone outside is the same castle blue as inside: the approach's cobbled path matches the floors and columns (Dec 8; it was the shrine's purple).

**Projection (every prop, every builder)**

Link to the Past oblique: the camera faces due north, square on, and ground and height both draw 1:1 (a tile of depth = a tile on screen, a tile of height = a tile up). One knob in code: `TOP_DEPTH = 1`.

- **Tops at real depth:** a prop's top shows at its real depth, lifted by its height. A crate 11 deep and 9 high shows an 11-row lid above a 9-row front.
- **Round things are round:** a barrel head, a column's foot and tiers, a chandelier ring, a round shadow or puddle is a circle, never a flat oval.
- **Faces you see:** tops and south faces only; never north faces; east and west faces only as edges. Nothing is tilted toward the light or the camera; light does the modelling.
- **On a wall:** seen straight on; what sticks out shows its top at real depth, below where it leaves the wall. A window shows its reveal floor inside the opening, narrowing back to the glass, and its sill stone projecting out below the opening (lit top, front face, shadow on the wall).
- **Characters** (the exterminator, bugs) are sprites with their own conventions and keep their flat contact shadows.

**Scale (people first)**

The exterminator is an average person, about 1.75 m, drawn 23 art px tall (1.45 tiles). So 1 tile is about 1.2 m and 1 art px about 7.5 cm. Every new prop is checked against this table before it ships.

| Thing | Real size | Tiles | Art px (16 a tile) |
| --- | --- | --- | --- |
| Exterminator | 1.75 m tall | 1.45 | 23 |
| Chair: seat / back | 45 cm / 95 cm | 0.4 / 0.8 | 6 / 13 |
| Table / altar top | 75 cm / 1 m | 0.6 / 0.8 | 10 / 13 |
| Barrel | 90 cm tall, 75 cm across | 0.75 / 0.6 | 11 / 10 |
| Crate | 70 cm | 0.6 | 9 |
| Pew back / bed | 95 cm / 50 cm | 0.8 / 0.4 | 12 / 6 |
| Fireplace mantel | 2.3 m | 1.8 | 29 |
| Sconce, painting, window sill | 1.6–2 m up | 1.3–1.7 | 20–26 |
| Doorways | 4–6.5 m: built for drama, two to four people tall | 3.2–5.2 |  |
| Walls: chamber / hall / arena / outer | 5.5 / 6.5 / 8 / 9 m | 4.4 / 5.4 / 6.4 / 7.2 |  |
| Columns | 0.75–1.1 m across | 0.6–0.9 |  |

Bug sizes against the exterminator are in the Bestiary.

**Proportion rule (every prop, owner, Dec 10): measure against the player as drawn, not in metres**

The player is a chibi: 31 art px from his feet to the hood's point, about 22 px across the body (the torch aside), his head and hood the top 19 px. Everyone else (ghouls, folk) is drawn on the same grid. A prop sized in real metres beside him reads too thin and too tall, so every prop is sized to him. The scale table above gives sizes for real people; where it disagrees with this rule, this rule wins.

| His landmark | Art px above the floor | Props that reach it |
| --- | --- | --- |
| Knee | 4 | Seats, benches, a bed's top, low steps |
| Waist | 8 to 9 | Tables, altars, sarcophagi, biers, counters |
| Shoulder | 12 | Crates, barrels, shelf tops he reaches |
| Eyes | 19 | The top of anything he looks over |
| Hood's point | 31 | A door's handle height is his waist; only walls, doorways and columns go past him (built for drama) |

- **Body-sized things fit a body like his:** a bed, coffin, sarcophagus, bier or a body lying down is about as long as he is tall (28 to 31 px) and at least as wide as he is (22 to 24 px), never narrower. So it is 2 tiles wide, not 1.
- **The dead are drawn in his proportions:** skeletons and corpses get a big skull and a short body and limbs (`ch`, as the forest's), never small life-size bones. Effigies carved on tombs have his big head too.
- **Things in the hand are chunky:** a cup or candle is 2 to 4 px across, a book 4 to 5; no detail finer than his own.
- **Width before height:** when in doubt, make a prop broader and lower. His squat shape sets the look, and a tall thin prop beside him reads as a door.
- **Check:** before showing a prop, screenshot him standing beside it, behind it and in front of it at 1280x800, and compare its heights and widths with this table.
- Applied in the crypt (Dec 10): the sarcophagi (2x2 tiles, 24 wide, 28 long, waist-high) and the chambers' bones. Level 1's furniture predates this rule and is still sized in metres.

**Level 1 style checklist** (every new object or decoration in level 1 must pass all of it before it ships; review it before designing; each future level gets its own):

- **Palette:** stone is the walls' muted grey-navy (e.g. `#1b2050` body, `#262d68` lit edge, `#0b0e26` shadow edge), never bright blue. Wood, iron, cloth and bone are dark, desaturated and old. Orange/amber only from fire, pink/red only for danger. Nothing brighter or more saturated than its neighbours.
- **Light:** dark by default; lit only by the shared model (`wallLight` at the piece's own foot and height, `propTone` for direct draws), per light and by direction. Non-stone materials take the cold blue cast that flame warmth burns off. Unlit, it sinks into the dark like the walls.
- **Rim light:** drawn through `rimLight` as one shape: a one-pixel rim in the light's colour on edges facing the strongest light, a dark silhouette when the light is behind it.
- **Age:** looks as old as the walls: grime rising from the floor, stains, chips, nicked edges, hairline cracks (stone via `ageStone`; other materials the equivalent wear). No clean, new or shiny surfaces.
- **Grounding:** a contact shadow at the foot; sits in the depth queue at its own row (depth and spill rules above); no floating, gaps or seams in the 3/4 view.
- **Consistency:** matching pieces share one look; same pixel scale and outline weight as existing props.
- **Carved in the wall:** ornament cut into the wall's own stone (gargoyles and their frames) is drawn only as light and shade over the wall, never with its own colour: no cold cast, no rim light. Anything cut deep is a solid dark hollow, never showing the wall through.
- **Reads at its size:** at a few pixels, bold shapes, dark hollows and cast shadows read; fine detail (hands, fingers, thin tongues) does not, so leave it out. Creatures and carvings look menacing, never round or cute.
- **Check before showing:** screenshot it in the dark, beside a flame, and with the flame behind it.

**Audio**

- A proximity drone builds as you near an infested room, holds steady inside it until the crack is found, and shifts slowly so it never repeats.
- Combat music: six themes, one per zone.
- Bugs squeal and chitter. Ceiling drips bloop quietly. Footsteps are audible: the wizard's own are quiet, muffled pads, like soft soles on stone, with no thump, no click and barely any echo (Dec 6). In shallow water a step is a soft slosh and two or three low, round swamp bloops, an octave down and clearly audible (Dec 10).
- No flicker (Dec 10): the light a character sprite takes from fluttering flames is eased over time, and each shade step and the warm/cold rim only change once clearly past their line, so the sprite never jumps between steps frame to frame.

## Core loop & controls

Each level is an authored layout, procedurally filled from a seed, with 3 hidden infestations (a per-level knob, roughly 3–5) and one boss. Find the cracks, clear their zones, then face the boss.

1. Explore rooms, follow stray bugs and drone cues.
2. Burn or bomb big furniture to uncover the crack.
3. Survive the zone's swarm script and kill what's left.
4. Level boss. The last level holds the biggest, craziest boss.

The seed stays until you beat or abandon the level.

**Controls (phone first)**

- Drag anywhere to move (WASD on keyboard). The flamethrower auto-aims at the nearest visible bug. It takes the nest too, by the rule the test bot proved: the nearest bit of a found nest in reach once fewer than 3 of bug-weight are within 1.6 tiles of you (big bugs weigh more), or fewer than 7 when the nest is close to growing back (NEST\_AIM\_NEAR, NEST\_AIM\_CROWD, NEST\_AIM\_URG, Dec 5). The stream visibly lands on the heap: it runs on about a tile into the nest's footprint (its sloping sides reach past the drawn heap; NEST\_SINK, less when firing from below) and splashes there, and fire, sparks and smoke on the heap are drawn in front of it. Your job is to stay at reach and keep bugs off you. The test bot uses the same auto-aim (no hand-aiming at the heap), and when it holds Burn it fires the way it walks, like a phone player. A second mode without auto-aim is planned; the game is designed to auto-aim for now.
- Bottom bar, left to right: Bomb (gold), Burn (orange, hold to fire where you face). Bomb is one press: it goes off where you stand (Space on keyboard). No Detonate, no Siphon (Dec 5).
- The sword swings automatically at close range and when you're out of fuel.

**Modes**

- Flamethrower: the main mode and current focus.
- Candlelit: on hold. Hard mode with sword plus magic shield or a long sword, and only a candle for light.
- Watch the bot: the test bot plays a saved seed, or a new one on request.

## Systems

**Covers and search**

- Every crack starts hidden under something that belongs in its room and is big enough to cover a hole in the floor (at least 3 tiles by 3, a big rug's footprint): a prep or butcher's table in the kitchen, a trestle table in the servants' hall, the mess table, a weapon rack or a crate stack in the guardroom, a draped bier or a prayer rug in the chapel, a salting table in the larder, crate stacks in the stores, the captain's bed, table or chest. If a room lacks such things, give it some. Each room has 2–3 such objects; only one hides the crack.
- Clues: a few bugs slip out now and then. Decoys leak strays too, and strays crawl under decoys.
- **Territory (Dec 4):** every floor tile belongs to the zone crack nearest by walking. Every bug outside a zone fight belongs to a crack's ground: strays (thicker near the crack), web spiders, pit bugs, and the locust and ant-ring events of a zone. Clear a zone and its ground goes silent for good: its strays and spiders die with it, nothing spawns there again, strays that drift in are gone once out of sight. The minimap tints live ground dull red; cleared ground goes back to blue. The castle gets quieter as you go; the cracks left keep getting nastier (the ramp). Clearing the castle is the goal.
- Burning or bombing the cover is the only way to wake a zone. Fire can reveal one by accident.
- A reveal only triggers once the crack is on screen. The crack reads as a hole: pure black (drawn after the light layer, so no torch warmth or haze on it) with pairs of red eyes blinking in it.
- About half the decoys hide loot: salvage, bombs, fuel, armor, rarely a siphon or shield rune.
- Rugs are walkable; beds and tables block.

**Infestation zones**

- Script: 8 beats about 10 s apart, opening with a Swarm and ending with a Finale. The middle 6 are drawn from Ring (wasps), Locusts, Brutes, Walls, Grubs and Mixed packs.
- A minimum swarm keeps topping up. Leaving pauses the script; 25 s away resets it.
- Cleanup: kill what's left. Stragglers scatter when 4 or fewer remain for 14 s.
- Planned: each zone debuts a new bug variety in its finale.

**Resources**

- Armor soaks every hit first, big or small; only what's left over reaches your health.
- Armor upgrades are found on the way to the boss: by the centipede you should have about double the starting armor. The boss test starts you with double armor to match.
- Weapons (from Level 2): flamethrower, acid thrower, fumigator, switched on the fly. The fumigator is a utility: gas a crack or nest to lure or flush bugs out, then burn or melt them. Some later bugs are immune to fire.

**Hazards and help**

- Spores eat armor (siphons neutralize them). Acid eats armor and boils into fumes. Slick slime is ice; sticky slime glues.
- The fireproof cloak ignores fire for about 4 s, then burns; it cools in about 3 s.
- Lit fireplaces scare crawling bugs off.
- Survivors follow you to the exit; centipedes hunt them first.
- Shield runes give 12 s of invulnerability. Rainbow bugs heal you fully.

## Castle run (Dec 5)

**Killing spree (Dec 5).** Every kill in a row counts on a counter tucked in the bottom-right corner of the screen (drawn at `SPREE_SC` = 0.72 so it clears the boss and nest life bars, phone width included). Three seconds with no kill ends the spree; a small bar under the number shows the time left. Sprees of 100, 250, 500, 1000, then every 500 more, each drop a free bonus orb near you: never an upgrade, only a small top-up of what you're shortest of (+1 health, +1 armor, or +1 bomb; `BONUS`). Bonus orbs don't replace the streak's pick-one offers, and the offers don't sweep them away (`SP`, `spreeKill`, `spreeBonus`, `spreeHud`). Under the `Nest n/3` line, a small total shows the bugs killed since you last died; death (and a new run) puts it back to 0. It is your score: when you die it shows centred on screen through the death fade (the number, then 'bugs killed'; `deathScore`).

**Procedural nests (Dec 5).** Nests are not hand-scripted. Each level has its own nest setup, and every level runs the same formula over it (`NP_LEVELS`, `nestProc`).

- **The setup (per level):** its shapes in tiers (level 1: tier 0 rings, pulses, orbits, sweeps, spirals, lunges; tier 1 closing shapes: pincer, snake, box, turnstile; tier 2 room-fillers: vortex, eruption, march, clock hand), its nest-1 beat template for each of the three waves (cycle length, shape slots, pack slots), pack kinds by tier (rammers; rammers and helm bugs), the wave-3 opening dance by nest (spiral, then turnstile), and rhino beetles by nest (from nest 3). A new level starts fresh with its own setup.
- **The formula (every level):** nest 1 plays the template. Each later nest takes the nest before's slots and swaps a share of them for the tier it unlocks (a quarter in wave 1, half in waves 2 and 3; `NP_NEW`); past the last tier it draws from all of them. Swaps are seeded by the nest's number, so a nest plays the same each run. A new slot rotates through its tier's shapes cycle to cycle. New shapes come in in order: in the nest that unlocks them, wave w uses only the first w/3 of them, rounded up.
- **Readability rules:** only one room-filler out at a time; busy (tier 1+) shapes out at once are capped at 2 + nest/2 rounded up (3 in nests 2 and 3; `NP_HEAVY`); a shape counts as out while 4 or more of its bugs are left (`NP_LIVE`). A shape due past a cap is a rest beat (it doesn't come); a room-filler due while another is out becomes a closing shape if there's room. Lunges are 2 bugs in every nest. One box at a time (a second box due is a rest beat), and a box never closes faster than 3.2 s (a helm box 4.5 s) however fast the beat (BOX\_T, HBOX\_T).
- **Ramps with the nest number:** tempo (`A.per`), pack size (+1 every 3 nests), the wave-3 dance, rhino beetles. Rainbow bugs in a nest fight come only at set moments, never at random (the roaming rainbow timer waits until the fight is over): a 1 in 3 chance halfway through (start of wave 2; NP\_RAINBOW), and always when the nest is burned.
- **Burning a nest (Dec 5):** its rhino beetles die with it (no drop of their own), and every burned nest leaves a rainbow bug (a full heal) on the floor in front of it (`nestBurn`). The burned heap stays where it stood and stays solid: you walk around it, not through it (killNest). A rhino beetle you kill yourself leaves 3 small health orbs (+1 health each; BEETLE\_HP\_DROP), not a rainbow bug.
- Bot check (no upgrades, 6 runs each): procedural nest 2 matches the old hand-made one (median about 3 minutes); nest 1 is unchanged.

**Nest hit feedback (Dec 5).** While your flame is on a nest it sears: flame licks and dark smoke rise from the spot the flame is hitting, it sizzles, and the nest glows hot orange round that spot only (a radial glow about a tile and a half across, flickering, clipped to the nest's own shape; SEAR\_R), fading over a third of a second once the flame leaves. The nest life bar jolts and its end flares fire-bright while you burn it (`nestSear`, `SEAR_DT`, `SEAR_HOT`, `NEST_P.hot`, `nestBar`).

**Chase life (Dec 5).** In a nest fight, a loose bug (one not in a formation, not a nest guard, not a flier) that has followed you about 5 to 8 seconds without getting within 1.6 tiles of you digs back into the floor and is gone: a hole and a burst of dirt, no kill, no score, no streak. Helm bugs and rammers get 7 to 10 seconds. Helm bugs are capped too: at most 3 loose ones (HELM\_LOOSE); a helm pack only tops up to that, and when a helm box closes, every helm past the cap goes straight back down. Time spent close to you winds the clock back. This stops the slow writhing piles that trail you through a fight, so every bug on screen is a threat (`CHASE_NEAR`, `CHASE_LIFE`, `m.cT`/`m.cL`). When a formation finishes (a ring or pincer closes, an orbit, snake, vortex or helm box runs its time), every bug still in it digs straight back down (a hole and a burst of dirt, no kill) instead of turning loose (formDone, Dec 5). Formation bugs die in one hit from any flame, fireball or flame wave, so you plow through a formation without counting hit points; helm bugs (shield), rammers, hoppers and pill bugs keep their own rules (oneHit, ONEHIT\_SKIP, Dec 5).

**Nest signatures (Dec 5).** Each castle nest builds on the last; which shapes play when is now set by the procedural nest formula (Procedural nests, nestProc), and this paragraph describes the shapes themselves (formerly `arcBeat`, by `A.z`). Nest 1: rings, pulses, orbits, sweeps, the spiral dance at the end; no rammers or hoppers (they first appear in nest 2). Nest 2 adds pincers (two closing arcs), the box (a closing square with one gap; in nest 3 it is often a wall of helm bugs with their shields turned in: 4 a side, two wide gaps on opposite sides, a slower close that stops about 2 tiles from you, so you can always step out and burn their backs; `HBOX_N`, `HBOX_GAP`), the snake (a line that steers after you) and the turnstile (four arms turning round the nest). Single-file lines are mites, never millipedes, spaced about 1.25 tiles apart so no two touch and each reads as its own bug (`LINE_KIND`, `LINE_GAP`). Nest 3 adds the vortex (two counter-turning rings), eruptions (a checker of holes that burst into pulses), marches (staggered sweep lines), the clock hand (a bar sweeping round the nest), helm bugs and the rhino beetle at the start of its second wave. **Look variety (all three nests):** about 45% of formation millipedes are drawn as other bugs (mites, big mites, acid and sticky bugs) while keeping the millipede's stats and behaviour exactly (`SKIN_P`, `SKINS`, `skinView`: look only).

**Spiders keep out of nest rooms (Dec 5).** No spider ever steps into a room that holds a nest, whether wandering, roaming to a new web or chasing you (`nestRoomSet`).

**Swarm test picks a nest (Dec 5).** The title's Swarm test and Watch · Swarm test each offer Nest 1, Nest 2 and Nest 3: the bare room's nest runs that nest's script and bug mix (`SWARMZ`, read by `rampScript`). Every start (and every restart after a death) begins with no upgrades (`stkReset` in `swarmRoomInit`). Bot runs: `bot/run.py seed mins '{"swarm":N}'`.

**Survivors off (Dec 5).** Survivors are switched off for now (`FOLK_ON=0`): one caused a glitch. The studio subject still works.

**Nest found (Dec 5).** The first time a nest comes on screen the game holds: the camera pans to it, NEST FOUND shows in the middle of the screen with the nest just below it, the camera pans back to you and play resumes (`nestSpot`/`nestCineTick`). A nest can't be hurt or woken before its cutscene has played (or during it). Until it wakes, a nest is never still: millipedes pour out of its base, run a short loop on the floor and slip back in (`scurSpawn`/`scurTick`; harmless, up to 9 at a time). When the nest wakes they join the fight.

**On-screen text (Dec 5).** Text is for big events only. **Rule:** big-event text (banners and the floating feed alike) always shows the same way: centred on screen, one line plus an optional sub-line, in the one event element (`updEvt`); never pinned to the player or the top of the screen. Floating text is whitelisted (`TXT_BIG`: boss downs, survivors, story lines). There is no chandelier hint, no swarm phase banners ("THEY ARE FORMING UP" etc.), no millipede gather/scatter text, and no "THE NEST STIRS".

**One-button bombs, no siphons (Dec 5).** Placing bombs and then pressing Detonate broke the fight's flow, so Bomb is now one press: the bomb goes off at once where you stand, same blast as before (`BOMB_R` 2.05 tiles, burns furniture, kills small bugs, hurts big ones and nests). It can't hurt you, so the skill is timing: wait until the swarm is packed round you. A short 0.4 s lockout stops one tap spending two (`dropBomb`, `bombT`). No traps and no remote blasts: to bomb a nest or a big bug you stand beside it. Bombs stay a scarce find (hidden in furniture). The Detonate button and the E key are gone. Siphons are gone too: no button, no R key, no siphon pickups or spore-sucking. Older notes below that mention Detonate or siphons are out of date.

**No fuel (Dec 5).** The flame never runs dry: no fuel meter, no fuel drops or refills (`P.fuel` stays full). Bombs are the resource to find instead: a bundle of two lies in about half the rooms away from the nests (`bombCaches`, `BOMB_ROOM`, `BOMB_MAX`), and decoys that hid fuel now hide bombs. The HUD's job line reads `Nest n/3` (the nest you're on; the boss nest isn't counted). The "I must have dropped my pack" line is gone. Older notes that mention fuel are out of date.

**No camp (Dec 5)**

- The nest doors' rubble is switched off (`CHOKES_ON=0`). The camp is gone too (`SUPOFF`): no supply station, no resupply; armor and bombs are found, the flame never runs dry.
- Death anywhere in the castle wakes you wrapped in a cocoon, standing in the line of the dead in the cocoon room nearest where you fell (`cocoonSpot`, `COC_ROOM`: scullery, laundry, guard post, sacristy); waggle the movement stick (or keys) back and forth to wriggle out: each swing the other way tears the silk, about six swings frees you, and it knits back slowly if you stop (Dec 6; Burn no longer frees you). A nest you died to heals fully and goes quiet.
- Streak upgrades from a nest fight stay with you between fights, through every nest, until you die; death takes them all. The kill streak itself still resets after each fight, so each fight can offer more.
- **Upgrades (Dec 5):** no shop and no permanent upgrades; every upgrade is a pickup and every one stacks (up to 5 levels each). Two offers a nest fight, three orbs, take one: at streak levels 3 and 7 in the first nest, 4 and 8 in the second, 5 and 9 in the third (STK\_OFFERS; later nests swarm thicker and build the streak faster, so this keeps the offers about as far apart). The run builds toward an absurd exterminator, and all of it is fragile. Fork: n+1 streams fanned out. Back jet: n jets fanned behind. Ember ring: 2+n embers, wider. Flame wave: faster and further each level. Fire trail: lasts longer, burns harder. Long stream: +.45 tiles of reach a level. Armor plate: +1 armor (max and current) a level. The HUD lists what you carry, with levels. Icons (Dec 5): upgrades are round orbs; top-ups (health, armor, bombs, from sprees or found in furniture) are the thing itself: a heart, a shield, a bomb with a lit fuse, same outline and hover as the orbs, so you tell them apart at a glance. Both glow (a soft pulsing halo in the item's colour) and are drawn after everything else, walls, furniture, bugs and flames included, so nothing ever hides one (Dec 6; drawOrb, drawTopUp, drawPicks, TOPUP). Every future upgrade keeps the round orb. Death takes every upgrade for good (plates come off); there is no pack to go back for. Bug parts and salvage are gone: none lie on the floor or drop from anything, and there is no carry limit or over-carry slowdown (Dec 6).
- **Nest wave pacing:** the rhino beetle comes only in the third nest, after the flood and the first wave (start of phase 2), and it is fast (`MINI_STEP` .17, `MINI_AIM` .8, `MINI_REST` 1.1, `MINI_V` 23); halfway through the waves there is a 1 in 3 chance a rainbow bug turns up 6 to 10 tiles away (Dec 5; see Procedural nests). Killing the rhino beetle leaves 3 small health orbs (+1 health each), not a rainbow bug; burning its nest kills it with no drop. Rings mix their bugs (`RING_MIX`: mostly millipedes, plus big mites, mites, acid and sticky bugs); every other shape stays millipedes, except nest 3's box (helm bugs).

## Bestiary

Seventeen bug types are in the game. The sprite sheet lives on the Poison World Bestiary page.

| Bug | Class | Size against the exterminator (approximate) | What it does |
| --- | --- | --- | --- |
| Slick mite | Small | Knee-high, dog-sized (\~60 cm long) | Common mite; leaves slick ice slime |
| Big mite | Small | Thigh-high (\~80 cm long) | Tougher mite; wide slick puddle, may drop fuel |
| Sticky grub | Small | Shin-high (\~60 cm) | Glue slime that slows and sticks you |
| Slug | Small | Ankle-high, 1 m long | Slow; glue slime trail |
| Fume tick | Small | Knee-high (\~50 cm) | Bursts into fumes when it dies |
| Pill bug | Small | Knee-high; a 60 cm ball rolled up | Curls when hit, rolls through everything |
| Millipede | Small | Ankle-high, 1 m long | Climbs walls; immune until it drops back down |
| Ram bug | Small | Thigh-high (\~80 cm long); squat dark back, a broad dull-bone shield over its head | Nest waves: closes in, rears for half a second (a pink lane shows its line), then butts straight through. Half a point of damage but knocks you about 3 tiles. Its shield shrugs off flame while it rears and charges; burn it while it stalks or rests |
| Helm bug | Small | Knee-high (\~70 cm); a flared grey-steel shield over head and fore half, a soft ribbed dull-brown back | Nest 3 only: turns slowly toward you (HELM\_TURN) and walks in; flame on the shield glances off in sparks (tink), no damage. Burn its back: circle it, or make it turn. 7 hp, bites for 1. Nest 3's box formation is a wall of them, shields turned in. |
| Hopper | Small | Knee-high (\~60 cm); humped body, big jumping thighs | Nest waves: crouches, then leaps up to 4.4 tiles at you in one high arc, over anything (a ring of bugs included), and bites where it lands. A few come up outside each ring and leap in over it |
| Ember moth | Small | Wingspan \~50 cm | Drawn to light; bursts into flame |
| Water strider | Small | Body \~50 cm long, legs spanning \~1.2 m; flat on the water | Forest swamp only. Skates on the scum: rests, then rows off (a small ring from each oar) and glides to a stop. Darts away when you wade close, picking open water along the bank, never bumping into the shore. Harmless. Black body, green eyes, torch rim on the side facing the flame |
| Ghoul (undead) | Small | Chibi: about the player's height, a big skull hung low | Crypt only. Rises from the water in groups of 3 to 4 round you, shuffles slowly, lunges and grabs; bites until you shake free (see The flooded crypt) |
| Locust | Event | \~40 cm | Swarms that sweep across the room |
| Wasp | Event | \~40 cm, at head height | Ring that spirals in, then circles and dives |
| Rhino beetle | Big | Mini boss (Dec 4): twice its old size, about 2.4 m long (the big one about 3 m); a top-down pixel sprite like the mites, ridged wing cases, a dull bone horn; always shows its health bar | Charges in straight lines; an insect chirp (two quick trains of clicks) warns as each charge starts |
| Centipede | Big | Body as wide as a person is tall; many people long | Cages you with its body, hunts survivors |
| Daddy long legs | Big | Body chest-high; legs span \~3.5 m | Lives in webs, spits webs that freeze you; 14 life (Dec 6: half what it was) |
| Skull beetle | Big | Waist-high, \~1.3 m long | Telegraphs a line, then strikes along it |
| Bombardier | Big | Waist-high, \~1 m long | Sprays a cone of toxic fumes |
| Big water strider | Big | Body \~90 cm long with a long stabbing beak, legs spanning \~2 m, two pixels thick | One for every 3 small striders (the swamp: 7 small, 2 big; a bigger pond gets more of both). Hunts you while you wade within \~6 tiles: rows in, stops and rears with its forelegs up while a pink lane on the water shows its line, then lunges and stabs for 1 and backs off. 24 hp, with a health bar half a normal enemy's once it's hurt. Auto-aim and the auto sword take it like any foe. A good dodger: as your blade or flame reaches it, it darts off sideways and takes nothing, and for a quarter second after each dodge nothing touches it (it can dodge again about half a second later). Mid-lunge it can't dodge but is too quick for the flame, so only the blade meets it; for a moment after it stabs you, both hurt it. It takes the flame half as well as other foes (flashes pink). Darting, it ploughs a wide lane through the scum; it splats when it dies. The big ones are placed first, so the swamp always has them |

### Enemy readability

- **Flame hit flash** (owner, Dec 11): every enemy the flame is on flashes orange (the flame's own colour), strong and weak by turns, for as long as the jet is on it: bugs, millipedes, ghouls, beetles, spiders, bombardiers, centipedes, big water striders (only a hit that lands, not one it dodges) (`fhTint`/`flameLit`, `src/fx/flame-hit.js`; the jet marks what it touches). Cut to the creature's own pixels, never its shadow. Other hits keep their own flash.
- **Health bars:** a normal enemy (rhino beetle, centipede, spider, bombardier) shows no bar until it has taken damage. Queens and bosses always show theirs.
- **Charge warning (rhino beetle):** a pink dotted line on the ground, like the big strider's lane: 2x2-pixel dashes from its horn to the player (or, if the player is past it, the last tile the charge will reach), thinning to single pixels at the end, drawn over the grass so it always reads. One bug to a tile: a beetle never walks, aims or charges into another beetle's tile (a twice-size one holds its neighbouring tiles too, so two never overlap on screen); a charge stops short of another beetle. No dotted square on its next step (Dec 9).
- **Bugs in grass:** an enemy in tall grass is drawn in depth like the player, never pasted on top of the grass. The grass on and just in front of it lies down and leans away, and tall plants bend aside, so its back shows.
- **Courtyard lineup:** only bugs that read outdoors: moths in the air and roaming rhino beetles (up to 2 near you). Small crawlers stay indoors; they vanish in the grass.

### Courtyard atmosphere

- Wind: a steady breeze plus frequent hard gusts (a calm of about 4–12 s, then a gust that holds a few seconds). Leaves and a few faint spores drift across the air and race in a gust; gusts lift fallen leaves.
- Mist pools in the hollows, thickest in the deepest, and swirls slowly, faster in a gust.
- Each tree throws a dark, dappled canopy shade on the grass around its trunk. No god rays or moonbeams.

Fleas exist in the code but are switched off. The in-game Bestiary (pause menu) lists every kind you've killed with a portrait, its size and what to know about it (BEST in index.html); keep its notes in step with this table and the code.

## Game structure

A campaign through one castle with roguelite levels: permanent progress is the castle and your gear; everything inside a run resets.

- **Research:** kills and samples feed research at the supply station, unlocking tools, starting loadouts and bestiary entries. Start small.
- **Contracts:** beaten levels become repeatable jobs with modifiers (darker, wetter, new bug mix, time limit) that feed research.
- **Later:** an optional full-castle expedition that chains every level with nothing persisting.

**Castle structure: hub and expeditions**

- The entrance hall is the castle's permanent hub (supply station, research). Each run ventures into an area and returns you to the entrance.
- The castle is a wheel too: the hall on the rim, areas as spokes, the heart at the center.
- Areas open other areas. Example: the courtyard is reachable only through the garden lobby's big doors, opened with the key the centipede spits up. From the courtyard a route climbs into the upper keep, and the grand stairwells bring you back down to the hub.
- The hub must never feel like a safe home: strays, a faint drone, and more rot each time you return.
- Areas (draft): Level 1 the entrance hall and ground floor, Level 2 the courtyard (the gardens area), then the upper keep, the flooded cisterns, then the catacombs.
- The courtyard is quiet and eerily beautiful: a breather, never a celebration, and still not fully safe.
- Pending, may change: the courtyard well leads down into the flooded cisterns, which lead to the catacombs. From the catacombs, a stairwell climbs back up into the ground-floor chapel and loops you to the hub. That stairwell is sealed when you first visit the chapel from the ground floor.
- The courtyard's only link to the ground floor is the garden lobby's big doors.
- Pending, may change (the well and its egg sac): the courtyard must also be cleared of an infestation, but breaks the recipe: no rooms to search. The courtyard starts quiet and eerily still; activating something transforms the gardens into chaos. The infestation has grown over the well, so the well stays hidden until the courtyard is cleared. A huge egg sac covers the well. Setting it on fire bursts the eggs open in waves of bugs, and eventually a boss bug climbs up out of the well and must be killed. Killing it reveals the well.

## Level design

Each level's layout (castle map, areas, rooms and connections) is authored. The rooms are procedurally filled with objects.

- **Zone clears:** the lights never come back on when a zone clears.
- **Quiet areas:** every level has areas and rooms that are relatively safe and quiet. A random bug can still wander in.
- **Bosses, not queens:** the "hidden queen" from early notes is now the level boss.
- **Themes:** each level is its own theme (e.g. the keep, the gardens, the kitchen). One level-design template has to fit every theme, so rules stay theme-agnostic.
- **Zone count:** 3 zones before the boss (level 1: picked at random each run from the kitchen, guardroom, chapel nave and servants' hall), down from 4 and before that 6, each a 90 to 120 s arc on a drum beat (Dec 4): it opens in a messy flood of every kind of little bug; then the swarm forms up (loose clumps wheeling round you, ragged lines); then holds shapes (rings closing in with gaps, spirals and gapped pulses bursting from the nest, lines sweeping the room); and the finale is a dance on the beat: a spinning spiral, a pulse every bar with its gap turning, and lunges on the off-beat. The drum is a slow heartbeat in the chaos, every other beat while they form up, every beat after, with an off-beat tick in the finale. Formation bugs hold still for a beat where they come up, so the shape reads before it moves; shapes stay inside the zone room, and when a zone ends its formations burrow away. A rhino beetle mini boss comes out beside the nest near the end of the forming-up (and a second at the finale from zone 2). Clearing a zone shows a big INFESTATION CLEARED banner. Swarm view (V, or #schem): the game from above with nothing on top (walls as lines, things as grey blocks, bugs as dots coloured by formation), for working on the swarm alone; O there empties the zone room. Swarm test (title screen, play or watch the bot): drops you straight into a random live nest room with the swarm already up; the next room follows a clear, death restarts; on touch, View and Empty buttons stand in for V and O. Zone count is a per-level knob; tune with bot runs.
- **Nests (Dec 4):** each zone room holds a big bug nest in a cleared middle ("FIND THE NESTS"): a shabby heap of silk-wound sacs like a spider's egg sac, about 5 tiles wide and 4 tall, built up from the floor: half-built lumps and muck round its foot, a ragged patch of matted silk and litter (bone, husks, chewed wood) over the floor round it, guy lines of silk down to the floor, burrow mouths with red eyes and a tunnel at its foot. The clearing (radius about 7.5 tiles) is kept free of columns, cover and furniture; whatever stood there is shoved outward to the room's edges (chairs knocked over, the chapel's pews pushed into clumps, some left in their rows), as if the bugs cleared room for it. Its heap is solid (7 tiles wide, 3 deep); no web surrounds it (owner, Dec 6), so you walk straight up to it and set it alight. Dormant, a few bugs trickle out now and then; the closer you get the more come out to guard it. Setting it alight wakes it: the swarm arc starts, all coming to defend it. It has a life bar (210, along the bottom of the screen while you fight it) that refills slowly unless you keep up the pressure; its arc phases move on as its life drops, and from the first phase rings close on you, pulses burst from the heap and lunges cut across, more often as it burns, and burning it to nothing ends the zone in a burst (a low husk is left). Walk away and it rests: life refills.

  **Indoor mist (Dec 6):** the approach's grey-green miasma comes inside too. Thin, see-through banks float slowly over every floor in the castle, each wandering on its own and turning back at walls (`imBuild`, `imStep`). In a nest's room it gathers thick in the corners (seven dense banks a corner), each bank drifting round its corner; right round the nest only a light haze lingers. Clear a nest and the mist round it slowly fades out, over about half a minute. Upgrades and top-ups never land on or near a nest: they appear at least 2.5 tiles clear of the heap as drawn (its footprint and its height), only on floor you can walk to, and as they drift they are pushed away from the heap and never drift onto it (nestGap, byNest, modDrift). Level 1's webs hang from the start, but their spiders only come out once the first nest burns (never popping in where you can see). It is drawn exactly like the approach's mist: the same rows of soft round puffs, the same dither (mistDither, shared with gDrawMist), strength and flame warmth; indoors there is no wind, only a slow roll. It shows only where you can see the floor, and it is lit and warmed by the flames, never the moon. The spore haze that blocks the stairs is the same grey-green.
- **Nest flood (Dec 4):** setting a nest alight unleashes the swarm from every side at once. For 12 seconds about 120 bugs push up through the floor all round you, out of the walls and out of the heap, and run straight at you, fastest in the first 3 seconds, with the drum hammering and the floor shaking. No shapes yet. Then most of the loose ones run back into the heap, THEY ARE FORMING UP, and the formations start.
- **Swarm room (Dec 4):** the title's swarm test (play/watch) runs in its own bare room: one 52x46 hall with a nest in the middle and no furniture or columns. You start 6 tiles south of the nest and fuel never runs out. Death restarts the room and a clear starts the next round. Nest fights get tuned here before the castle rooms change again.
- **Design for the view:** in the 3/4 view the north walls face the camera, so most major entrances and set dressing go on north walls where players can see them.

**Principles**

1. **Dread before action.** Most of a level is exploring and searching; fights erupt out of quiet.
2. **The space tells you something.** Strays, sounds, husks and scratches are clues; rooms exist to be read.
3. **Never safe, only quieter.** Quiet rooms lower pressure but never promise safety.
4. **The castle fights with you.** Every fight space offers something to exploit: fire, barrels, water, chasms, a scare source.
5. **Deeper, not wider.** Rot builds toward the boss: more spores, webs and burnable egg sacs. The boss lair is overgrown like the toxic jungle in Nausicaä.
6. **Procedural but readable.** Generator rules hold, so players learn the patterns.
7. **Authored spaces, living contents.** Layouts are designed to be memorable; the seeded fill, bugs, light and the castle reacting keep each visit different.

**Boss gate: mask and suit upgrades (older; zone-part drops are superseded by Masks below)**

- Each zone clear yields one part toward that level's mask upgrade (three parts on level 1, one per zone).
- Soft gate: you can enter the boss lair early, but the spores wear you down fast.
- Upgrades happen back at the supply station.
- Each level upgrades both mask and suit, so the exterminator looks different after every stage and is fully kitted out by the end.

**Masks (Dec 5)**

The mask makes the title playable: the toxic landscape is a main theme.

- **Filter timer:** outside, Joryn's filter slowly runs down, so lingering costs and he is always pushing to the next shelter. When it runs out he starts taking damage.
- **New masks, not upgrades:** Joryn changes masks. Different environments need different masks, and each new mask opens a kind of place he couldn't survive before, rewarding trips back to old places. A mask is permanent and outlasts death. His silhouette changes as he gets them.
- **Earned from people:** masks come from other people. You trade for one, or kill someone for it.
- **Key items, not currency:** no inventory grid or money. Joryn finds a handful of named things (e.g. a lighter, old medicine), and each trader wants one specific item.
- **Open:** which items exist and where they're found; who holds each mask; which environments need which mask.

**Layout philosophy: the place, then the infestation**

Every room's position must be explained by how the place was built or by where the rot spread.

- **The place as it was:** rooms connect the way the real space would have worked, whatever the theme.
- **What the infestation did:** the boss lair is the heart; rot spreads outward like roots, and cracks sit along the spread.
- **Rings:** outer (entry, supply by the exit; mostly intact), middle (search rooms and cracks; nesting), inner (boss approach and lair; Nausicaä-style overgrowth).
- **The loop:** push in, walk back out to the supply station to upgrade, then go in for the boss.
- **Generator:** the layout is authored with the theme's logic and the lair placed; the generator fills each room with objects, spreads rot outward from the lair, then places cracks and decoys along the spread.

**Columns and supports (every builder, every room)**

Placed by one planner (`placeSupports` in `index.html`) that every level builder calls, so generated rooms follow the same rules as Level 1.

- **Footprints are square:** 1×1 columns and posts, up to 2×2–4×4 floor supports. Shafts can be square or round.
- **By room size:** big floor supports only in big halls (arena grade); mid-sized rooms get 1×1 freestanding posts; small rooms get none. Halls get pilasters built against the walls so the route stays open (pairs facing each other on north–south runs, on the north wall on east–west runs).
- **Laid out to suit the room:** long halls get two lines of supports (nave and aisles, or against the walls if the floor is taken); wide halls get one symmetric line clear of the door-to-door axis; squarish halls get four on the quarter lines; mid rooms get posts on the third lines.
- **Centred:** freestanding columns mirror around the room's axis, which is the fireplace's centre when the room has one near the middle, else the floor's centre. Wall columns sit dead centre of the gap they stand in (between arches, doors, ends); when a 1-wide column can't, it goes 2×2.
- **Never overlap in the 3/4 view:** either a clear tile between them side by side, or the lower one's full drawn height plus one tile between them north to south. A clear tile ring round every support.
- **Never in a nest's clearing:** no supports inside a nest's cleared circle (plus a margin), in any room.
- **Never hidden or hiding:** none in the lee of a tall wall to the south; none covering a doorway, hearth or stair to the north; doorways, the start and the supply station stay clear.
- **Style follows the room:** fluted round drums (great hall), ashlar piers (entrance hall), clustered shafts (chapel), timber posts (kitchen and household), rough masonry (guard wing), cobble rubble (yard), pilasters (halls).
- **Look:** lit like the walls, per light and by direction (lit side and dark side); round drums darken at their edges and catch a highlight; tops fade out so the cap is never seen (outdoors excepted: the approach avenue keeps its original pairs, each column one of three: whole and tallest, with a round capital built from the base's own tiers upside down, wider than the shaft, its top a half-depth oval (owner's call: the full-depth disc read as a plate seen from above) with a faint skylight on the top face, a lit front lip and a shadow under the overhang; snapped just under the capital, nearly as tall; or a low stump with a standing shard and chips. All cracked, with small nicks off the edges, never deep bites); flutes run right down to the base; flutes, ring joints and cracks stay black under any light, which is what makes the shaft read round; contact shadows hug the foot. Round drums stand on a wide stepped base (plinth, tori, scotia, fillet) with curved courses and rounded flute ends, and look old: cracks, chipped rings, grime. All stone columns share the walls' muted grey-navy (not bright blue) and their age: texel speckle, chipped patches, damp grime rising from the floor, stains, hairline cracks, nicked edges. Columns built against a side wall sit flush on it.
- **Ruin (off for now; `BROKEN_COLS`, was 0.2):** some columns snapped: a stump with a jagged, visible break. The fallen part lies beside it as a section of that same column (its own diameter), solid, on clear floor with a free tile round it and not behind a tall wall. Where it can't fit, only small chips lie round the stump, never a little piece beside a big column.
- **Wall columns stand half a tile out:** hall pilasters are drawn half a tile deep and block only that half (their tile stays floor; you and the bugs slide off the half they fill, flames stop at it). Side-wall pilasters only stand against full-height wall: a low stretch breaks the run like an opening. On east–west runs they are centred on the run of wall itself (corner or doorway to corner or doorway).
- **Gallery columns are engaged half-columns:** fluted round drums like the great hall's, half sunk in the wall, half a tile out, about 1.6 tiles wide, round to walk round. Other halls keep flat pilasters.
- **Wall column tops:** a column against a wall stays solid up to that wall's top edge (its own wall's height), then fades out over one tile above it. No rim light on a faded top (it would read as a lit edge), so every column top fades dark.
- **See-through circle:** the dithered circle round you only appears behind columns drawn wider than one tile, and only when you're right behind the shaft, not beside it. It thins only the shaft (never its shadow on the ground) and is fully clear at its heart, so you show whole. Every see-through circle (walls, columns, statues, trees) keeps a one-pixel outline of what you're behind, so its shape always reads: walls and columns in the lit edge colour, props their own edge pixels (silRing).

**Level layout rules (every builder)**

Knobs live in `LAYOUT` in `index.html`; the authored map is checked and fixed by `fitLayout` before it's built, and wall pieces are placed by `placeDecor`.

- **Hall length:** 10–30 tiles. A hall's length is the longest walk between two of its doorways through its own floor (arches over a drop don't count).
- **Too short → stretch:** the builder cuts across the short hall and pushes everything on the far side outward (rooms, doors, stairs, piles, hand-placed furniture via `L1.map`). Halls crossing the cut along the push stretch with it; nothing else may, and nothing that moves may land on or against something that stays. The map grows if it needs to.
- **Too long → break it:** a straight run past 30 needs openings, a bend or a room along it; the builder flags runs that don't have them.
- **Openings along a wall stay even:** after a stretch, arches along a hall wall are re-spaced, each centred in an equal share of the wall.
- **Walls in front of a hall stay low:** a wall within a couple of rows south of a hall's floor is drawn low (you see its top), like the hall's own south wall.
- **Wall dressing:** blank north walls get one piece per 10–12 tiles of plain wall, centred exactly (off the tile grid if need be) in equal shares of each run. A run is measured between the edges you see: the room's corner, a fireplace's mantel (¼ tile past its tiles), a doorway's jamb sconces (about ½ tile out), a pilaster. Runs under 6 tiles get nothing; a piece needs a tile of wall either side in its share. Pieces the same distance from the room's axis are a pair: same kind, mirrored.
- **What goes where:** outer walls get tall gothic windows, 4 tiles wide (the walls' ashlar is 2 tiles a block): a tall pointed recess cut into the wall's own stone, seen square on; at its back two tall lights with cusped heads filling the recess up to its spring, a heavy mullion between them, a big quatrefoil in the head, a low transom. Dark smoked glass in large leaded panes catches the flame (glints pane by pane, broken up like old wavy glass, stronger while firing; lit sconces and fireplaces glint too). Moonlight comes in faintly: a cold sheen in the glass and a faint cold light on the floor in front. The recess floor shows from above inside; a sill stone projects below it, mossy with the rot. Inside walls get what the room would have had: niches, sconces and banners in halls; shields, niches, sconces and banners in the guard wing; tapestries, niches, icons and sconces in the chapel; paintings, niches and sconces in the house; tapestries, niches, banners and paintings in the entrance and great halls.
- **Paintings:** dark images (portraits, a storm over the castle, gatherings of figures; icons in the chapel) in carved gilt frames (corner cartouches, a shell crest, beading). 3 tiles wide; huge (5 tiles) in arena-grade rooms. Some hang crooked.
- **Stone ornament:** niches (a pointed recess with a shelf you look down onto, holding an urn, a worn saint, or cobwebs) are part of the rotation. After the main pieces, any 3.5+ tiles of bare wall left between a piece and the next piece or the run's end gets a gargoyle centred in it, so long walls and halls never run blank.
- **Gargoyles:** carved out of the wall itself: drawn only as light and shade laid over the wall's own stone (its colour, joints and lighting show through; no cold cast, no rim light), shaded by slope toward the light with deep dark mouths and eyes, edges melting into the wall, a soft shadow cast away from the light, aged like the walls. The field inside the frame is chiselled deep: a solid dark hollow behind the figure (no wall showing through), its reveal lit on the side facing the light, the figure's shadow on its back. Its frame's peak sits on the wall's ornament line (`wallPeak`), level with the peaks of the niches on the same wall. Each sits in a carved pointed-arch frame in low relief (a fillet inside, leaf crockets, a trefoil finial, a sill, scrolls at the feet). Two kinds (`GARG`), always in pairs: taken outside in along a wall, the two outermost are a pair, then the next two, and so on; a pair is two faces or two figures of the same design, mirrored to face each other, and dripping or dry together; successive pairs alternate faces and figures: crouching figures on a corbel, hunched and bony, never round or cute (folded wings, long arms, clawed feet gripping the corbel's edge, the head sunk between the shoulders with a heavy scowling brow, deep sockets, a hooked nose, a gaping mouth; chisel marks on the stone): a horned screamer, one clutching its face, a beast with a streaming mane, a hooded one with its tongue out, one hiding its eyes, a crested maw and big menacing faces, the same height as the figures, each in an oval frame of its own instead of the arch, the same width and height as the arch (a ring with a fillet inside, leaves all round, a trefoil at the top and a leafy keystone hanging under it; no corbel), the face stretched tall to fill it (scowling brows slanting to the nose, sunken eyes, snarling fanged mouths): a screamer, a bat-eared demon, a horned demon, a fanged beast (hands do not read at this size). Figures never drip or stain. About two in three pairs of faces leak, stained prominently: a broad dark tide mark widening and fading down the wall below the mouth, a wet lip and chin, and a few irregular dribbles of different lengths running from the mouth over the stone and down the wall, each ending in a bead (never one straight stream); drops fall from the mouth at irregular intervals, now and then two close together (`dripSpots`), splashing on a damp patch.
- **Banners and shields:** banners are woven like the runners (the runner weave, red palettes only, since dark fields vanish under the cold cast), 2 tiles wide, darker than a rug, aged and frayed, with a swallowtail hem. Shields are heater shields over two crossed spears, 2 tiles wide, domed by their shading, worn like the walls.
- **Blend with the stone:** pieces sit in the walls' value and colour and follow the one light model and rim light; cloth, wood, iron and paint read blue until firelight reaches them.
- **Aged:** grime, drip stains, dust, chips; with the rot, torn hems, holes, broken panes, slashed and peeling canvas, mould, beheaded saints.
- **Never hidden:** no piece on a wall a column stands in front of, above a stair or raised floor, or on a wall too low to read.
- **Sconces:** the doors' wall torches start cold (bar the room you start in) and you light them with your flame, for good (see Lighting the castle in the Backlog); free-standing wall sconces are off.
- **Even widths:** Even widths, so everything can be centred: every wall piece, fireplace and piece of decor or furniture is an even number of tiles across (a single one-tile thing, such as a wall torch, chair or barrel, goes in a mirrored pair), and so is every room. The editor makes new rooms even and Check names odd ones.
- **Wall rhythm (windows, wall pieces and wall columns together):** a wall's pieces are laid out against each other, never one at a time. Columns go first, centred on the run of wall; then the pieces in each stretch get the same gap between every neighbour and at the stretch's ends, measured between the edges you see (a window's recess, not its slot; a column's shaft).
- **Galleries:** each stretch between columns (or corner and column) gets one set of three windows, a tile of wall between them, the set centred in the stretch.
- **Chapel windows follow the walls, not the piers:** each run of chapel wall gets as many windows as fit with at least a tile between them, evenly spaced; a pier may stand in front of one (the one exception to "Never hidden").

**Rooms and hallways (every builder)**

- **Breathing room:** rooms are never scrunched together. Between groups of rooms it is always room, then hallway (10–30 tiles), then room, so every big room leads through a choke point. The hub sits at least one hallway away from every wing.
- **Rooms that belong together** (a kitchen and its pantry, larder and scullery; a guardroom and its barracks and captain's room) may open straight into each other.
- **Never in a row:** rooms attached to one room go on different sides of its perimeter, not lined up side by side along one wall.
- **Satellites:** any other separate room is a satellite of a hallway, its door on the hallway. Not every small room needs its own passage.
- **Centred on the passage:** a room that a passage leads straight into, or that sits on a main axis, is centred on that axis, doors included (e.g. the garden lobby and vestibule on the great hall's centre line). Side rooms and side doors don't need to be.
- **Asymmetric:** the plan is never a mirror image. Wings differ in shape and reach, and routes wind round the centre with hallways of different lengths and bends.
- **Long runs get a room:** a long corridor is broken by a room in its middle (the garden lobby splits the back corridor), not just by openings.

* **Matching pieces match:** paired features (the two tower rooms off the entrance hall, a pair of stairs, twin doors) are the same size and shape. Nobody builds a castle with odd twins. A set piece built as a whole is symmetric as a whole: the entrance hall, the halls to its two tower rooms and the towers themselves mirror exactly about its axis (equal hall lengths too). The asymmetry lives beyond the set pieces, in the wings.
* **Grand rooms hide the working castle:** a guest in the entrance hall never sees into a working room (guardroom, kitchen, stores). The way out of a grand room dog-legs through a transitional room (e.g. a tower room) that opens only onto the hallways either side of it; the wings' rooms open off the hallways beyond.

**Room template**

The generator knows room roles and slots; each theme fills the slots with its own art.

Slots every room exposes: covers (blocking or walkable), a scare source (fireplace or theme equivalent), light sources, a hazard feature (burnable, explosive, water, chasm), and elevation (wall grade, balconies, drops).

| Role | Per level | Notes |
| --- | --- | --- |
| Entry | 1 | Quiet; sets the mood |
| Search room with crack | 4 | One per zone; medium to big, room for the swarm |
| Search room, decoys only | 3–4 | Looks identical to nest rooms; may hold loot; can be small and tight |
| Quiet room | 2–3 | Scare source, environmental storytelling, the odd stray |
| Payoff room | 1 | Opt-in risk for a reward |
| Boss approach | 1–2 | Builds dread: drone shift, husks, shed skin |
| Supply and exit | 1 | Restock and mask/suit upgrades |
| Boss arena | 1 | Authored |
| Connectors | as needed | Halls, stairs, bridges; occasional ambush |

About 14–16 rooms plus connectors; counts are guesses until bot runs check them against the 15–25 min target. Search rooms vary by size and shape (square, long gallery, split level), not just covers.

Open: should a quiet room ever sit next to a nest room, or would that read as relief?

**Level 1: arrival at the castle (in progress)**

- You enter through the front door into a huge, grand entrance hall. The opening should feel dramatic and cinematic. The approach (Dec 6): a new game starts outside, on the last stretch of the road, a worn path winding north through overgrown castle grounds (the courtyard's garden builder: grass, mist, moon, standing stones; no trees, no statues) to a paved forecourt and the front steps up to the castle's raised ground floor: grand and long abandoned, a broad terrace (25 wide, room to walk round the statues) at the doors over a wide flight of eighteen steps, stone balustrades in the hall stairs' look. No rubble anywhere outside (owner, Dec 6): the balustrades run whole; one corner of the terrace has collapsed. The treads are cracked and chipped (no holes), with moss in their joints, dead leaves and weeds up through the cracks, heavier at the sides than up the trodden middle (apWear). An avenue of whole 3x3 fluted columns lines the path to the steps (placeSupports, never overlapping in 3/4). The front wall stands on a plinth (a ledge and two courses), damp and grimed at its foot with moss in the joints (apFoot); thick tall weeds crowd it, and ivy in the grass's own colours, lit like the grass, climbs it in patches (G.ivy, gIvyArt); its windows are lifted to the raised floor; no gargoyles on the front. Two lit sconces by the doors are drawn after the wall (draw.late). The grounds are fenced by an invisible wall (no outer or south walls drawn). The great doors are very tall and closed (L1AP, APM; door state gate): walk into them and they swing open, a short fade, and you stand inside the entrance hall while the front doors swing shut behind you with a boom; your health, armor, bombs and kill count come with you. From then on every new game starts inside (bw\_inside) and the front doors never open again. Outdoor bugs: only a few moths (four at most), put down once across the grounds when you arrive (none in sight of the start), left to drift; they never come for you; no centipede, no beetles (apScatter). The great doors (drawGreatDoors): ancient oak leaves, split and rotting at the foot, long iron strap hinges with scroll ends and nails, no handles, set back in a three-step stone portal that shades them; lit by the shared model per column and height, cold cast on wood and iron, no rim (cut in the wall). The east leaf stands open on its hinge in true oblique perspective (narrowed by cos, its foot climbing by sin toward the free edge), the hall floor and a wedge of moonlight showing beyond; walking into the doors draws you into that gap and you slip through (gateGap). Two lightable wall sconces flank the doors a tile out from the jambs, hung high (zz) and cold at first. Two great hooded statues flank the doors on the terrace, both broken (one headless at the neck, one snapped slantwise through the chest; S.brk). Two of the avenue's columns are snapped, far apart (not a pair, not one behind the other). The terrace stays bare of weeds in the middle. Mist (a little thicker outside; never so thick you lose sight of yourself): about 210 low banks spread over the whole grounds, a muted sickly grey-green, each a row of soft round puffs that slowly swell and drift with the wind (never spinning or smeared), warmed by flame. All outdoor mist is dithered: each bank's puffs are summed, then every screen pixel is either mist at one faint strength or clear, by a 4x4 ordered pattern counted in whole screen pixels (art-pixel cells band, since an art pixel is not a whole number of screen pixels) and locked to the camera's whole-pixel scroll, so it never swims or stretches (gDrawMist). At the doors: 7 patchy banks like the rest, drifting with the wind across the front steps and round again, fading in and out at the ends of their run, which is no wider than the steps (G.mdz). They are drawn after the doors, so they hang in front of the wall's foot instead of being cut off by the doors; they are thinner than the open-ground banks and never cross the columns or bushes beside the steps. Standing stones: half broken angular blocks with flat faces and lit arrises, half worn round boulders; the tall ones come as a thin slab, a narrow pillar, a wedge with a sheared top or a squat block; in the walls' blue-grey, spotted all over with round pale grey-green lichen rosettes, a few bigger ones muted yellow-green (gRockArt). Stones and bushes never get the see-through circle, however tall (owner, Dec 6); outdoors only the avenue columns do. Grass never shows through a column: a tuft that is lifted onto the see-through layer is redrawn under the column there too, and only the grass right behind the drawn shaft is hidden (never bare dirt beside it). You start between the last pair of columns. Sound outdoors (approach and courtyard): no hall reverb; a wind that rises and falls with the gusts bending the grass (WIND.g) and now and then dies to near quiet; now and then a bug out in the grass, panned and never close, a dry rasping chirr or a skitter (ambOut, chirr). Death outside wakes you at the start of the road. Title: The approach replays it; #approach opens it directly; studio subject gate.
- The hall is a hub: several ways lead off it, and you choose which to take.
- The hub can have stray bugs but is never overtly dangerous.
- The boss lair is not visible from the hub; it sits deeper in.
- The grand-hall opening is Level 1 only; other levels open differently.
- Levels are generally a spoked wheel with the lair at the center. You can find the lair early by heading the right way, but without the upgrades you won't last.
- Ground floor only; bedchambers and upper floors are saved for later.
- Rim (outer ranges): entrance hall with supply station (hub, front); kitchen wing (kitchen, pantry, larder, scullery); guard wing (guardroom, armory, barracks); household wing (servants' hall, laundry, storerooms); chapel (a single room: a long nave running east–west, apse to the east, stained glass along both long walls: the north wall seen from inside, the south wall seen from the balcony). Each of the 4 wings beyond the hall holds one crack.
- Layout: kitchen wing (front left) and guard wing (front right) beside the entrance hall, with lighter rot; household wing behind the kitchens and chapel behind the guard wing, with heavier rot. A back corridor joins the household wing and chapel, so the rim loops all the way around. Two spokes reach the great hall: the kitchen service passage and a door off the back corridor. The great hall's front doors face the entrance hall, but the castle's people barricaded them with furniture and beams, so you must find another way in; you hear things behind them. When the boss dies in the great hall, it stumbles into the doors and knocks them open, strewing the furniture about. The opening becomes a permanent route back to the hub. Open: whether to nudge players toward the front wings first.
- Center (lair): the great hall, the banquet hall at the heart of the ground floor, now the nest. Rot spreads from it into every wing.
- Doors seen but not usable yet: the garden lobby's big doors to the courtyard (locked; the centipede swallowed the key) and the chapel crypt stair (sealed; opened later from the catacombs).

  Cocoon rooms (one per wing, its quiet room; where a swarm death wakes you): the Scullery (kitchen wing), the Laundry (household wing), the Guard post (guard wing) and a Sacristy off the chapel nave's north wall, by the choir. Each is there from the start: rot over the floor, silk in the corners, the castle's dead wrapped and dumped: a heap in a north corner, a smaller heap by the far side wall, and a ragged line of others left standing against the rest of the north wall, propped and leaning. You wake wrapped in that line, one of them, so you don't stand out. All of it lit like any prop (cold cast on the silk, rim light).
- Entrance hall layout: the barricaded great hall entrance is on the north wall, flanked by two grand stairwells to the upper keep; side doors lead to the wings. The stairwells are open but choked with spores too thick to climb. You first reach the upper keep from the courtyard, and later find you can come back down the grand stairwells into the hub.
- The ground floor is raised above the ground: you reach the front door by one big flight of front steps. Inside, a small balcony straight off the end of the guard post's passage is the one place you step outside and see the land below, with the chapel's south windows across the gap, before going back in.
- The way off the entrance hall must impress on a first visit: each side door leads, by a short hall, into an octagonal tower room (a statue, braziers, banners) where the route turns into the wing.
- The back corridor looks out over the courtyard through arches or windows on its north wall, but you can't get out to it: there's a long drop to the garden below.
- The kitchen wing has no door to the courtyard. The household wing's courtyard door is barricaded with furniture and stays blocked forever. The garden lobby's big doors are the only way between the ground floor and the courtyard.

**Forest (outdoor map, Dec 9)**

A dark poisoned wood under the moon: tall bare trunks, rock terraces, ponds and one big central swamp. Code: `src/outdoors/` (garden-setup, pools, grass), `src/world/ledges.js`, `src/creatures/bugs/water_strider.js`; bot: `bot/run.py 9 1 '{"forest":1}'`.

- **Ground:** black earth with a few faint specks of dirt (dim blue, now and then a lighter one, matching the grass's torchlit blue), only in a rough circle about 3.5 tiles round the player, thinning toward its ragged edge, each speck on the ground's art-pixel grid so the screen filter never makes it blink; nothing bigger.
- **Shelf fungus and spores:** about a quarter of the wood's own trunks carry one cluster of orange shelf fungus (one sprite: three brackets stacked out of the bark, tops at real depth with a paler lip, a dark gill line under each), on one side only, never both, mirrored for the west side, low on the trunk set against the bark you can see. The nests' muted umber-to-orange ramp, never fire bright; lit and rimmed with the trunk. Each fungus trunk breathes the castle's spores: the spore map held up round it (gone by 3.5 tiles, under the cough line), its motes drawn as whole art pixels in pale blue-lilac, never green (bright green is the bugs' eyes) (owner, Dec 9).
- **Leaves on the wind:** leaves drop out of the unseen crowns here and there (sparse: about 4 on screen, landed ones included, up to about 10 in a gust) and ride the gusts the way the grass leans (the same wind field); a flurry when a gust hits. Two sprites only, flipping as a leaf tumbles (a 4-px blade face on, thin edge on), in the border canopy's dull greens. A leaf lands within about 6 s, lies flat about 4 s (a gust may lift it again), then fades out in an ordered dither (owner, Dec 9).
- **Bug spawns:** the wood's bugs are born spread out: a new moth never within 6 tiles of another live bug, a new rhino beetle never within 8 (owner, Dec 9).
- **Flamethrower light (NES look):** the jet lifts the dark steadily round the flame but casts no coloured glow disc on the ground, and the torch does not flicker wider while firing. The player's own light holds steady while firing too (its warm glow used to jump in strength as the radius flickered, flashing a disc round the player). The stream is drawn in art pixels on the ground's grid with hard colour steps (no dither between bands), so it reads as stepped sprite fire.
- **Rhino beetles:** drop no armour upgrade when killed.
- **Forest boulders:** never two in the same rows within 22 tiles, and never two within 14 tiles of each other in any direction (no columns of rocks).
- **Leaf litter:** round every trunk it lies thin (about half the old density) and thins out past its edge in three steps (the same leaves, fewer of them: `litter1-3`), and only the thinnest steps reach onto the trail, so it never ends in a hard line.
- **Water striders wake:** they lie completely still on the water (no rowing, no dodging) until you set foot in their pond; then they wake and move for good.
- **Ledges under the creep:** a cliff column whose lip, face or foot is under the wood's edge isn't drawn, so it doesn't block either (no invisible walls). Where the creep starts the face doesn't stop dead: it goes out in the ordered black dither over about 2 tiles before the creep and 1.5 into it.
- **No deer:** the outdoor maps have no deer (removed, Dec 10).
- **Canopy, north:** no leaves or limbs along the north edge; the top wall is just the bare trunks (the sides and south keep theirs).
- **Rounded corners:** every forest corner is a quarter circle (`FOR_CR`, 6 tiles) inside where the two creeping edges meet: solid like the creep, the canopy's dark follows it, you slide along the arc (`G.edgeC`); a corner the trail runs through stays as it is. The wall's trunks follow the arc, a tile out like the north row, so the top wall runs unbroken into the side walls; the south corners have no trunks (only the canopy's treetops), so nothing stands in front of you there.
- **Trees:** trunks only, no boughs or bushes, as tall as the tallest columns (8.6 tiles) and fading out at the top. Each leans, bends and tapers, with burls, knots and bark scars, in mixed sizes. Trees never overlap (their visible boxes keep clear), no two share a tile row within sight, and the treeline staggers. No see-through circle behind a tree.
- **Dead tops:** the wood's own trees no longer fade out at the top (it didn't read in the dark). Each ends deliberately: half are broken off high up (a tall snag: a jagged splintered top in pale torn wood, a crack zigzagging down from the break, one forking limb and a snapped stub; **never a hole, cut disc or ring in a tree's top**, owner's rule), half taper to a dead point with three or four bare limbs, one or two snapped short. No torch rim on the thin point and limbs, but the moon rim runs right up to the top and along the limbs. The trunks in the edge wall keep the fade (`T.dt`, Dec 9).
- **Forest wall:** the walkable edge is never a box: on each side the wood creeps in 0-3 tiles in a slow wander with the odd bulge (solid, like the margin), never where the trail meets the edge; the canopy follows it (`G.edgeD`). Past that edge the forest is ringed by a canopy, never bare black: gnarled limbs reaching in over the edge on all four sides (hanging down on the north, across on the sides, up from the treetops on the south), twisting and forking, with a one-pixel moon rim on the top and side edges of every limb and on leaf tops, with sparse clusters of small leaves, going out in an ordered black dither away from the scene (whole for half a tile past the edge, gone by about 2.4 tiles). Not lush. Darkens a little away from the torch; no more than half a tile of leaves over walkable ground. Drawn over every layer (`src/outdoors/forest-canopy.js`). Under it, one row of the forest's trunks on the north (standing on the creeping edge, black behind), two staggered rows on the west and east (`G.edgeT`); no trunks on the south (Dec 9). The wall's trunks and the canopy take no fire rim, only the moon rim. Nothing goes past the wall: a ledge's rock stops where the wood's creep begins (no column drawn over it). Whatever else runs past the edge (roots, the wall's trunks) goes out in the same ordered black dither (from a quarter tile past the edge, black by 2.5 tiles), never a hard cut. Collision along the creeping edge is smooth: the creep tiles aren't tile-solid; the player is pushed out along the normal of the interpolated edge line (`pushForestEdge`), so they slide along it and never catch on a step.
- **Skeletons:** the castle's bones (`boneSprite`, `ch`: the wizard's proportions, a big 7x6 skull on a body and limbs 0.6 the castle's length) in four poses: sprawled, face down and curled in the grass, and slumped against a boulder's foot (up to two). Turf cut short round each so the grass doesn't bury them. Castle bone colours, no rim (a pixel thin, the rim would drown them), pale in the torchlight and fading out past it (`G.skel`, `gDrawSkel`, Dec 9).
- **Tree light and collision:** a trunk is round: from behind (you north of it) it is lit and seen from its back, never a black shape on black that still blocks you; it turns see-through only when you stand behind the trunk itself. a moon rim from behind on the trunk's sides, shown only inside the torchlight; no torch rim on the roots. The moon rim and the torch rim never stack: on the side facing the torch only the torch rim shows (it sits a pixel inside), elsewhere only the moon rim, so every edge is one pixel. Moon-rim pixels snap to whole canvas pixels (the canvas is lower-res than the page; a rim on a fraction of one blurred over two). Dead tops are moonlit right up to the break and along the limbs (Dec 9). Collision is the trunk's width only (its foot row and the row behind), not the roots; standing on the roots in front, you draw in front of the tree.
- **Ledges:** jagged rock terraces 1 or 2 tiles high. You drop off with a hop, straight or diagonally, and sideways where the lip jogs a row; ordinary drops never hurt. The lip holds you: walk into it and you stop with your feet on its edge, before your body hangs over the face (pebbles trickle over); keep pushing for about half a second to go over, so nobody falls off by accident; a knock still throws you off. The lip never jogs more rows than its face is tall, so every step in it shows rock (no invisible walls). It holds each row at least 3 tiles before it steps again (4 on the tall cliff), so it never zigzags into notches the player can't fit in; at least 4 clear tiles lie between one ledge's foot and the next ledge's lip. A ledge's foot stays at least 8 rows above the wood's south edge, clear of where you start (a ledge through the start had you on its lip from the first step), and no face is drawn where its lip, face or foot is under the edge, so every face you see has ground you can reach in front of it. No stretch of cliff is under 10 tiles: a gap that would leave a shorter stub runs on to the end instead, root steps keep 10 tiles from the ends and the trail. One tall cliff, 5 tiles, stands on the upper terrace in the north-east (east of the trail, one unbroken wall; its west end climbs diagonally to the north edge; root steps near its east end on a flat stretch whose top opens onto walkable ground, never into the creep, go up it; the upper terrace sits about a third of the way down so the cliff has a top to walk on); jumping off it takes all your armour (a test, Dec 9). Where the art tapers a face down beside a gap to under half its height, the way is open there too, so the rock you see and the rock that stops you agree. and go up only through a gap. Small bugs climb slowly; ram bugs and rhino beetles can't.
- **Gaps in a ledge:** every way up is an open break 4 tiles wide in the tiles, so it reads at least 3 tiles clear to the eye, with no stair art and no rubble spilling into it. The cliff tapers into it in a wide, gradual S-curve that never eats into those 3 clear tiles. No grass or weeds grow in a gap or in the two rows either side of it, so the break reads clear.
- **Ledge grass:** tops grassed right to the crag edge, short turf only on the top row so nothing tall stands over the rock. The foot is bare right under the face, then short tufts fade back in over about 7 rows (the ledge's moon shadow). Nothing straddles an edge: no tree, pond, rock or log on the lip, face or foot, and no tree in front of a face.
- **Ground:** grass in clumps, each blade its own column with a gap (black root, dark blue, dark green tips), five wind poses; grass covers the player only when rooted below his feet. No ferns, bushes or fallen logs. Boulders with green lichen; like the trees, no two stand side by side (feet within 3 rows of each other and within 22 tiles across). A thin chartreuse poison mist with a faint glow, always that yellow: in the NES look its pixels are marked in the keep mask so torchlight, warmth or dark never turn it green. Footsteps: a soft grass sound off stone; a soft slosh in water.
- **Ponds:** round, wobbly ovals, never straight shores. Dark water with the torch reflected under the torch, mirrored trunks, and wading rings dropped where you step that spread and fade. A ring of green scum along the shore parts in your wake and drifts back. Nothing grows in the water but a few reeds at the edge. No bug spawns in a pond.
- **No chest drops:** the random supply chests that drop round you elsewhere never come in the forest.
- **Pond banks:** the far bank is thick with grass and weeds; the side banks get turf, sprigs and reeds; the near bank gets short turf only, so nothing blocks the view of the water.
- **Trees at ponds:** a pond under about 30 tiles of water is a pool and has no trees. A bigger pond gets about 3 trees for the swamp's size, scaled by area, standing only on its far (north) shore and breaking its edge. Never on the near shore, never out in the water, no trunk ripples, no drip spots on the water.
- **The swamp:** one really big pond (up to radius 7.5: about 41 tiles across and 17 deep), a long oval twice as wide as deep, as near the forest's middle as the ledges and trail allow; the two cliff lines stand far apart (about a fifth of the way in from the top and bottom) to leave it room, scummed over from shore to shore. Water striders live on it (Bestiary): 7 small and one big for every 3 small; a bigger pond gets more of both. The scum only parts while a strider darts. No two striders ever overlap; one that runs into another stops and looks for another way.
- **Wading:** the player sinks gradually as he walks into a pond and rises as he leaves. Everything below the waterline is hidden, both copies of the sprite, and the cut edge gets no outline or torch rim.

### The flooded crypt (Dec 10, test map: title button "Crypt", `#crypt`)

- Narrow stone passages under the castle, not open ground: a maze new for each seed (passages 4 to 5 tiles wide (owner: at least 4), square junctions, a few burial chambers), with loops so it is a warren, not a tree. Walls between passages are thick enough that a wall's face never hides the passage beyond it.
- The whole floor is flooded, ankle deep: a dark sheen over the flagstones, a wet line at every wall's foot, a faint ripple just inside it, rings from your feet, and your torch glinting on the ripples with its reflection below you (the forest pond's techniques).
- Algae: some passages are scummed over from wall to wall, the rest only fringed along the walls. Wading stirs it; it drifts back. Every living thing that wades does the same (owner, Dec 10: any living moving creature, from now on): you, the ghouls, any bug or survivor on its feet in the water stirs the scum into a trail behind it and leaves rings, more as it moves (`cryWaders`). Where a scummed passage meets a fringed one the scum thins out through a dither over a few tiles, never a hard line.
- The vault weeps everywhere: drips (as the castle's) about one per ten tiles of floor, each landing as a small ring and crown on the water, their plinks often.
- Ankle deep already covers the boots (the waterline as the forest's ponds). No warm red cast from the torch on the crypt's walls. Only a passage's north wall stands full height, and only where no floor lies behind it as far back as it is tall; every other wall stays low so it never hides you (the castle's 3/4 rule). A passage's side walls are drawn under him, never over. The wall tops take no light: they stay black, and nothing (his torch held out over one) shows through them. Sound: a long, heavy vault reverb on every sound. The torch burns steady here (no jitter), so shadow edges don't flicker on the low walls. Wading rings start outside his body, never under him like boots.
- No knee-deep sinks (owner, Dec 10: taken out); the water is ankle deep everywhere. Where the undead rise from (held; mash to break) is still to decide.
- **Ghouls** (owner, Dec 10; piece `ghoul`, studio subject `ghoul`): drowned dead, chibi like everything (a big bare skull hanging low between sloping shoulders, hollow eyes, a gaping mouth of teeth, long stringy black hair, skeletal arms and legs, the rags of a shroud furred green with algae and tendrils of it hanging off; muted, never neon). They lie under the water in ambushes (up to 6, each 3 or 4 ghouls spread round a spot 3 to 4.5 tiles out, at least 16 tiles from the start and from each other); a bubble ring now and then is the only sign. Step within 3.4 tiles of the spot and the whole group rises round you, from different directions, a little out of step (a quarter to half a second apart), silently (only rings). They shuffle after you real slow (0.4 tiles a second), groaning; within 2.4 tiles one rears for a moment and lunges quickly; if it reaches you it grabs you. Held, you can't move or fire and it bites (1 damage every 1.1 s) until you shake the stick back and forth (6 sharp swings, any direction: a swing counts from wherever you were last holding) to tear free; it stumbles back. A ghoul that isn't lunging keeps a short way off you (never overlaps you). The first grab of a run shows GRABBED. 15 hp (halved, Dec 11); a bomb takes 12 (radius 2.5 tiles), throws it back up to a tile and staggers it, and one holding you lets go (Dec 11); the flame burns them; one sinks back into the water when it dies. Lit as Worb is (hard steps, rim toward the light), but your torch reaches them its full way out, not just its pool on the floor (owner: they stayed dark until you were right on them), as long as nothing stands between you; cut at the waterline as the player is.
- **Watch · Crypt** (title button; bot run `python3 bot/run.py 7 3 '{"crypt":1}'`): the bot wades every passage and fights ghouls by dodge and punish (the lunge outreaches the first flame): it stands turned to a ghoul and lets it come, sidesteps the lunge it winds up, then walks in and burns it while it recovers; one target held at a time and every switch held a moment, so it never twitches between closing in and backing off. It shakes free when grabbed and goes round again once it has seen it all.
- **Where it lives** (for work on the crypt): layout `levels/crypt.json` and `src/levels/crypt.js` (`cryptLayout`, `cryptWater`); water, algae, rings and wakes `src/render/crypt-water.js` (`cryWaders`, `cryptWaterDraw`); ghouls `src/creatures/undead/ghoul.js` (art grids in `GHOUL.v`, `ghoulPlace`, `ghoulUpdate`, `ghoulHeld`); the crypt's light rules in `src/render/crt-shader.js` (wall tops) and `lights.js`; test with `#crypt` or the title buttons Crypt / Watch · Crypt; the studio subjects are `ghoul` (idle, walk, rise, grab, bite) and `crypt_water`. Still open: more crypt creatures, the bestiary page for the ghoul, more chamber dressing (wall niches for the dead), and how the crypt joins the castle (the chapel's sealed crypt stair).
- **Crypt wall** (owner, Dec 10; piece `crypt_wall`, studio subject `crypt_wall`): the crypt has its own wall set, older than the castle's ashlar: small rubble-coursed blocks in courses of uneven height (6 to 10 px), worn round at the corners, chipped, cracked, stained in streaks where the vault weeps down them, in the castle's own stone tone (old by its shape and wear, never by being darker) with black joints. Algae climbs every face from the waterline, messy (owner: higher, messier): a ragged mat about a tile up, its edge jumping column to column, torn gaps and holes in it, mixed shades of the water's algae greens, fraying out upward; runs climbing the joints well above it, and rough blotches on the stone higher up, a drip trailing down from some. The stone darkens with damp two tiles up from the water. The wall-end piers are built of the same stone with the same algae. Drawn on the face before the walls' light, so it takes the same light and veil (`src/props/wall/crypt_wall.js`).
- **Columns at the wall ends** (owner, Dec 10): wherever a wall of the maze ends at an opening (every outside corner of the rock, where a passage meets a junction or a chamber), a square ashlar pier (`pier`) is inset into the wall's end, taking the corner tile's place, so the way through is framed like a doorway and no passage gets narrower. Never taller than its wall (owner): it stands as tall as the wall it ends, so at the low crypt walls it is a short pier, its top level with the wall's; none at the corners of a tall face (a block's south face that stays full height): a short box in front of it made no sense (owner, Dec 10), so the face just ends; lit and rimmed as the castle's, a dark silhouette with a rim when your torch is behind it (`cryptCols`, `src/levels/crypt.js`).
- **Flooded halls** (owner, Dec 10: bigger rooms in the maze, ghoul swarms in them, upgrades, columns to weave round): two per seed, each a 3x2 or 2x3 block of junctions opened into one room (23 x 15 or 14 x 25), away from the start and never touching another room; scummed over with algae from wall to wall. Two lines of free-standing crypt piers along the hall's length, 6 tiles apart and 4 clear of the walls, as tall as the hall's tall north wall (owner: not short, and few), tops fading as every column's. Walk in and the dead rise round you in three waves (5, then 7, then 9; `CRY_WAVES`), each wave when the last is down; clear the hall and three upgrade orbs rise from the water, take one (`stkOffer`, the nest fights' offer). Ambushes keep out of the halls. Every upgrade hurts ghouls now (ember ring, flame wave, fire trail, fireball burst, as well as the jets). Code: `cryptLayout` (`put`), `cryptCols`, `crySwarmTick` in `src/levels/crypt.js`; the bot takes the orbs (`crypt-mod`).
- **Stone chests** (owner, Dec 10: upgrades hidden in chests round the maze; stone, since it's a crypt): up to five a seed, in the maze's junctions (dead ends first), 14+ tiles from the start and from each other, set against a junction's closed side. A coffer two tiles across and one deep (22 px wide, 9 high: knee to waist), the sarcophagi's blue-grey stone, a sunk panel and rosette on its front, wet and algae-grimed at the foot; it never burns. Each hides one upgrade orb. Walk into it and you shove the lid off: it stays open (black inside, lid tipped over the east end) and the orb rises on your side. Code: `src/props/furniture/chest.js` (`chest`, `FT.CHEST`/`FT.CHESTO`), `cryptChests`/`cryptChestOrbs`/`cryptChestTick` in `src/levels/crypt.js`.
- **Burial chambers** (Dec 10): each chamber (14 x 15 tiles) holds stone sarcophagi (piece `sarcophagus`, `FT.SARC`, studio subject `sarcophagus`: sealed / lid shoved aside / lid broken) in two rows of two (three chambers a seed) (now and then one missing), heads to the north, on the chamber's axes, leaving a lane 4 tiles wide down the middle and 3 round the walls. Sized by the Proportion rule: 2x2 tiles, a chest 24 px wide and 28 long, waist-high to the player (9 px with its lid) on a low plinth, its lid carved with its dead in low relief in his proportions (big head, eyes shut hollows, a broad short shroud; light and shade only); the walls' blue stone, wet and grimed up from the water, scum at the waterline, no cold cast, never burns. Most stand open, black inside with water standing in them (the dead got out). Skeletons in the player's proportions (big skull, short body, as the forest's) lie about in the water, 4 to 6 a chamber (`cryptDress`, `src/levels/crypt.js`).
- First pass of the environment had no bugs or undead; the ghouls are the first creatures here. Pieces: `crypt_water` (studio: scummed passage); the level file keeps `algae` per region (and still reads `deep` sinks if a level lists any), so an editor reads it like any other level.

## Bosses & levels

Every level ends with its own authored boss. The final level has the biggest, craziest one.

- **Today:** one zone per level hides a "Big One" (giant rhino beetle or centipede) that must die to clear it.
- **Direction:** bosses become set-piece encounters in their own arena, using the castle (traps, fire walls, chandeliers, barrels) instead of pure damage.
- **Lineup:** Level 1 is the centipede. Level 2 is the courtyard; its boss is pending. Later levels to decide: rhino beetle, one new boss, then the final boss.

**Level 1 boss: the centipede in the great hall**

You walk into its dining room. Once it surfaces the centipede never lets up: it is always coming for you, and the hall itself is the weapon.

- **Quiet entry:** you come in at the high table end. Large egg sacs sit in the four corners. Burning one lures the centipede up from underground, and it rages straight at you.
- **Lanes:** the wooden banquet tables cut the hall into three lanes. The centipede ploughs straight through them; tables split, dishes and chairs fly, and the pieces burn. They give no cover: it can see you through them.
- **Relentless:** it basically never loses sight of you. Only walls block its view, and even then it paths around them to reach you. Burning it doesn't make it back off; it squeals and roars in pain and keeps coming.
- **Its mouth:** getting too close to its mouth hurts whether it's lunging or not. Linger there and it grabs you and flings you across the hall, toward the open middle. **Cornered:** push into its body (not the head) for a moment and you squeeze under it and out the other side. If it has you trapped in a corner for a moment, it grabs you and throws you over its body toward the middle of the hall.
- **Chandeliers:** six, two over each lane. Each hangs from a rope tied to a wall bracket (the middle lane's to the table ends). Aim your flame at the rope by hand (autofire never burns it); it burns through in about 1.3 seconds, the chandelier lurches down with a crack and hangs for half a second, then drops on whatever is below (about 2 seconds from rope to floor, so the body has time to come in under it after the head passes). If it lands on you, you die.
- **Hits:** a hit on the body cracks off a piece of armor and stuns it (middle longer and worth more than the tail). The head is heavy plate and never cracks: a chandelier on it glances off, stuns it briefly and is wasted. The frame is wide, so a drop cracks the nearest armored body piece it lands across, even one a little off-centre. A miss just smashes on the floor; its candles gutter out after a moment (no spreading fire).
- **Killing it:** flame and sword only hurt exposed flesh. Each cracked spot holds a third of its life: fresh flesh is bright pink, darkens as you burn it, and once that third is gone it turns charcoal grey and keeps smoking; it takes no more damage, so you have to crack open a fresh one. You know a spot is spent because the centipede writhes and shakes its head, screaming like it never has before, then rages round the hall (faster, lunging more often). After the third spot it collapses, stunned for good. Walk up to its head to finish it: it rears back, smashes through the front doors and dies (the eye-stab cutscene comes later). A chandelier that lands on an already-open spot cracks the nearest armoured piece under it instead. If all six chandeliers are down and it still lives, burnt spots take damage again, so the fight never dead-ends.
- **Millipedes, nothing else:** waves of millipedes stalk you the whole fight. Every 40–60 seconds a small group breaks off and rushes to a spot on the wall to lay a new sac; only that group ignores you while laying (6–8 seconds), so you can burn them mid-lay to stop it. Once a sac is laid, all millipedes come for you.
- **Egg sacs as tools:** burning a sac scatters the millipedes for about 15 seconds. Millipedes come out of the hall's walls around you.
- **Ending:** the fight plays in the north two-thirds of the hall. Collapsed, it waits for you; at its head you stab it in the eye (cutscene to come) and in its death throes it crashes through the barricade into the front doors, opening the permanent route to the entrance hall. Dying, it spits up the key it swallowed: the key to the garden lobby's big doors and the courtyard. The lights stay out.

**Pacing targets**

| Part | Time |
| --- | --- |
| Zones: search, reveal, clear | 10–15 min |
| Boss encounter | 5–8 min |
| Whole level | 15–25 min |
| Final level | about 30 min |

For reference, a Vampire Survivors stage runs 30 minutes, scripted minute by minute.

## Tech & tooling

The whole game is one self-contained HTML file: canvas 2D, WebAudio and no dependencies.

- **Live build:** the Wizard Exterminator Prototype artifact, now titled Bug Wizard (to be renamed Poison World).
- **Debug hooks:** open the game with `#dbg` for the `DBG` helpers (gen seed, teleports, spawns).
- **Test bot:** embedded in the game (`window.startBot`, reading `window.__ENV`). It plays full levels: searches covers, kites, bombs, resupplies, escorts survivors.
- **Harness:** `bot/mkbot.py` builds a headless copy and `bot/run.py <seed> <minutes>` runs a level fast in Chromium, logging clears, deaths and damage sources.
- **Performance (Dec 5):** target 60 fps (16 ms a frame) on phone and PC in a full swarm fight. `node tools/perf/swarm.js <pc|phone> [cpuThrottle]` runs a nest swarm fight and prints fps and timings. First findings: update is cheap (2 to 4 ms); draw is most of the frame, mostly the scene re-lit every frame (walls, floor, lights), and a swarm adds about a third on top (the bug layer's pixel threshold, per-bug light and rim). Done (Dec 5): vector bugs (mite, big mite, sticky, acid, pill, slug) are drawn once per size, facing (16) and step (4) into hard-edged sprites (vecSpr, VSPR); bug shadows are one path; bug rims, silhouettes, millipede dark outlines and lit eyes are grouped by shade into a few fills and strokes; bugs keep apart through a grid (SEPG), not by checking every pair; each wall face keeps its own light buffer and half the faces are re-lit each frame (shadeWall.fc). In a 180-bug swarm that cut path fills from 860 to 120 a frame, strokes from 740 to 300, saves from 430 to 190 and pixel uploads from 50 to 32. node tools/perf/bench.js \[file\] \[pc|phone\] compares draw and update ms. Rule: anything drawn per bug is a cached sprite or goes in a shared path; nothing does pair checks over every bug. Sound counts too: the bug skitter (up to 30 a second in a nest fight) plays one of 8 clips baked at start (skitterBake), not 8 to 16 new audio nodes a call; building that many nodes stalled the game for 30 to 70 ms at a time in nest fights. Any sound that fires many times a second is baked once and played as a single source. Stress test (Dec 5): node tools/perf/stress.js \<pc|phone> \[cpuThrottle\] \[kinds\] keeps N bugs on screen (up to the game's cap, MAXM 760) and prints the mean update and draw ms for each N; a bug now costs about 0.05 ms, so the room itself is most of the frame. Still scenery is drawn once and reused: the floor's still parts (tiles, stairs, contact shadows, chancel, sills, window pools) come from one layer a margin bigger than the view (floorCached), rebuilt when the view leaves it or a tile under it changes; each furniture tile and bone pile is recorded once and replayed as an image (drawFurnBase → FSPR, boneSpr), its rim light a separate mask drawn at this frame's light, and anything that moves (candles, flies, embers, a pushed chair, a burning door) stays live. That took a swarm frame from about 4,300 rect fills to 2,600. Rule: new still scenery is drawn into a cached layer or sprite, never re-drawn piece by piece each frame; cached art snaps to whole screen pixels. Speed test (Dec 5): the title screen's Speed test (PC or Phone, the same test labelled by device) runs 32 s of scripted fight in level 1 at the first nest on the real frame loop (the wizard can't be hurt and sweeps the flame; bugs are topped up to 0, 50, 100, 200, 300, 400, 550 and 700, 4 s each) and ends on a results card: bugs on screen, average fps, the worst 5% of frames, whether each count holds 60 (average 57+ and worst 5% no slower than 20 ms) and up to how many bugs it holds 60; Copy results puts it in text to send (benchStart, benchTick, benchEnd).
- **Repo:** the code is packaged for GitHub; coding work happens on that repo.
- **Everything findable (Dec 10):** every placed thing is a piece with one id, named by inspect (`I` hover/pin, `K` labels) and shown in the studio. The build enforces it: a pieces audit loads each map and fails if any list of objects can't be named, or a piece has no studio subject (unless no map places it). Forest pieces: `forest_tree`, `treeline`, `boulder`, `pool` (water and algae), `water_strider`, `skeleton`, `weeds`, `ledge`; grounds: `statue`, `ivy`, `bush`. Every new environment (the crypt first) follows this from its first build.

Latest bot results: about 6 of 9 seeds won before covers. Since covers, some zones stall in cleanup and never close.

## Backlog

- **Bomb and sword upgrades (Dec 5, planned):** two new upgrade lines beside the flame ones, round orbs like the rest. Bomb upgrades: the icon is a little bomb (ideas: wider blast, harder hit, carry more, a second blast). Sword upgrades, for up-close fighting: the icon is a little sword (ideas: wider swing, faster swing, harder hit, knockback). Not built yet.

Top priority is the zone stall: some zones never finish, which blocks full-level testing.

**Now**

- [x] Fix zones that never close (about 100 bugs linger forever in cleanup)
- [ ] Rename the game to Poison World in the title, start screen and artifact name

**Level 1: play complete, start to finish**

From a Dec 1 audit: two bot runs (seeds 5 and 11) cleared all four wings in 9–11 min, then died to the centipede within about 90 s. Open decisions: what follows Level 1, what a death restarts, and whether mask/suit upgrades are needed before Level 1 counts as complete.

- [ ] Level-complete flow after the boss: grim tally, then the next step (hub or an end card). Today Level 1 never ends.
- [ ] Boss finish as written: it rears back, smashes through the front doors and dies (the throes code exists but never runs); eye-stab cutscene. Today walking up kills it instantly and the barricade vanishes.
- [ ] Make the boss beatable: tune the fight and the bot's boss play.
- [ ] Remove relief moments: gold ZONE CLEARED, CENTIPEDE DOWN and THE BIG ONE IS DEAD banners, points pops, Paid in full stamp, best payout, win sound, job/invoice framing.
- [ ] Zone-part drops toward the mask/suit upgrade, upgrades at the supply station, new exterminator look.
- [ ] Spore soft gate on the great hall, replacing the boss-test top-up on entry.
- [ ] Rot spreading from the lair: heavier spores, webs and sacs in the back wings.
- [ ] Dramatic front-door arrival.
- [ ] Title and title card still say Wizard Exterminator; rename to Poison World.
- [ ] Remove test modes from the title card (Watch, Boss test, Explore).
- [ ] Action bar order: Bomb, Burn (Detonate and Siphon removed Dec 5).
- [ ] HUD zone count shows x/5 (counts the boss); show the 4 cracks.
- [ ] Missing rooms: kitchen pantry; real side chapels.
- [ ] Zone scripts: about 12 escalating beats, a new bug debut in each finale, no Big One spawns in the wings.
- [ ] Siphons as decoy loot. Siphons removed (Dec 5).
- [ ] Sound behind the barricaded and sealed great-hall doors.
- [ ] Update the walk test (bot/l1walk.py) for the sealed great hall.
- [ ] Remove dead code: tipped-table cover, B.lure, the if(false) millipede block.

**Next**

- [ ] New bug debut in each zone's finale; start levels with a small base roster
- [ ] Pick the boss lineup and design the first authored boss encounter
- [x] Mask and suit upgrade: zone-part drops, spore soft gate on the boss lair, upgrade at the supply station, per-level exterminator look
- [ ] Research meta-progression at the supply station (small first set of unlocks)
- [ ] Contracts: replay beaten levels with modifiers
- [x] Boss arena traps: chandelier pin, barrel lines, fire walls
- [ ] Grim level-clear moment (silence, lingering presence, tally)

* [ ] Rework the castle layout into a labyrinth of ruins (outside gaps, flooded crypts, courtyard) leading down to the sleeping being; replaces the intact Level 1 ground floor
* [ ] Build the opening (the grave, the comet, the ride to the crater, the sword and its vision) and the ride to the castle, letting the mount go; the pub may come later as a stop (see Story & world)
* [ ] Replace the flamethrower with the magic sword: same mechanics, flame as its first projectile form; art, HUD and text (Dec 6)
* [ ] Design the environments beyond the castle and their poisoned creatures (Dec 6)

**Exploration between fights (Dec 5)**

Searching the castle between nest fights should pay: in power for the next fight, in lasting changes to the castle, in knowledge, and in dread.

- [x] **Hidden upgrade orbs:** (Dec 5): one or two a run (\`orbCaches\`), in dead-end rooms off the nest fights (one doorway; stores, pantry, larder, armory, barracks, captain's room; never a nest, cocoon or start room). The orb is hidden inside a burnable piece of furniture in the room (wood or cloth: a bed, shelf, rack...; not stone, iron, a rug or a cover), the one farthest from the door; nothing shows until the piece burns away, then the orb rises out of its ashes. A room off a north or south doorway may also have that doorway webbed over (burn it; a web in a side wall stands edge-on and reads as a line). No rubble seals. The orb (\`cache:1\`, \`hid\` = its piece) is one level of a streak upgrade from the whole pool (another if that one is maxed). It doesn't drift, the fight offers don't clear it and an untaken one stays through death; death takes the level like any other upgrade. Burning furniture promises nothing: bomb pickups hide the same way (\`bombCaches\`: a pair in a random burnable piece in about half the rooms, dead-end rooms included, never the start, a nest or cocoon room or near a nest; none lie in the open), most pieces hold nothing, and once you carry 3 upgrade levels a hidden upgrade is less likely to still be one when its piece burns (\`cacheOdds\`: 60%, 10% less per level after, never under 20%; otherwise bombs or nothing, half and half). The test bot plays blind like a player (Dec 5): it knows only what it has seen (line of sight, about 10 tiles), knows it is looking for three nests and then the boss, and explores (nearest unseen floor it can walk to) until it sees each; between fights it burns webs and burnable furniture it can see, not knowing what they hide. Finding the boss (after the nests) is still to check.
- [x] **Bestiary in the pause menu (Dec 5; replaces specimens):** the pause menu has a Bestiary page listing every kind of bug you've killed, kept between runs (bestNote, localStorage wx\_best; nothing counted while watching the bot or in the studio). Each entry: a portrait (the bug's real art from the studio, baked by tools/bestiary/portraits.js + embed.py into BEST\_ART; re-bake after changing a bug's look), its name, how many you've killed, its size, and what to know about it (BEST: head immune to fire, curls up, climbs walls...). Unkilled kinds don't show; the header counts kinds found out of all. No fanfare when a new one goes in.
- [ ] **Dread beats:** unrewarded moments between fights, rare and never repeated in a run. Something huge drags itself behind a wall (the plaster bulges, dust falls). You glimpse the centipede through a grate or under a door. Every candle in a room gutters at once. Scratching follows you down a hall and stops when you stop. No text and no pickup: they exist only to sell "dread before action".
- [x] **Lighting the castle (Dec 5):** the jamb sconces are iron wall torches (the owner's reference: a forged caged torch): a twisted shaft on a diamond plate riveted to the wall, topped by a round cage of bars ending in spikes, 7 art px across, drawn at real depth (Projection: its top ring is a circle 7 rows deep and you look down into its mouth; its back bars and spikes stand higher than the front ones, so the spikes make a crown). Cage about 2 m up, foot about 0.7 m above the floor (`sconceZ`). Forged iron, almost black (`SC_IRON`): it takes a quarter of the flame warmth, a light cold cast and a lighter rim, so it stays near black in any light. A jamb whose wall runs on south has no face and gets no torch; a hit on a heap or barricade standing under a torch counts (the flame licks up it). The test bot lights cold torches it passes between fights and opens hidden rooms (burns the web, then the piece the orb is hidden in).
  - Where: one each side of every north-wall door that isn't an arch or the front doors (`scons`, built per level).
  - Cold: a dark cage with a charred rag's end in it. All start cold except in the room you start in (`scInit`).
  - Lighting: play your stream on or past one for about two thirds of a second (any flame passing within about a tile in front of it counts, so you don't have to stand in one exact spot, Dec 5) (`SC_HEAT` hits) and it catches (`lightSconce`: a soft whump, sparks, nearby strays scatter). No banner, no text. It burns for good, and its fire stays in sight even when you're behind its wall and the face goes dark: the iron goes black, the fire and a soft glow show (Dec 5).
  - Lit: the cage glows between its bars, the fire rises out of its mouth behind the front bars (`c.fr`), the wall round it warms, and it lights the floor round the door (`SC_R` = 4.5 tiles, clipped to the room).
  - Bugs: no stray is born in its light (`litNear` in `updScouts`), wall bugs don't drop into it, crawling strays skirt it (`litSrc`, with the fireplaces) and moths circle it. A nest fight's bugs ignore a door's torch. Fireplaces already worked this way.
  - Studio subject `sconce` (Wall torch (door)): Lit, Cold. In a 2-min test, strays spent 6.1% of their time inside a torch's light with the torches cold and 0.3% with them lit.

**Later**

- [ ] Rooms with a payoff and a cost (fuel caches, survivors, tougher nests)
- [ ] New bug species: a bloated burster, a mantis that blocks flame
- [ ] Candlelit mode balance (fewer bugs, cheaper candle hits)
- [ ] Castle environments beyond the keep (gardens, flooded dungeon)
- [ ] Co-op
- [ ] Update the in-game rules text: wasps, 8 bombs, covers, Burn button
- [ ] Save and load system

**Known issues**

- [x] A dotted circle shows around the player near the start area
- [x] Bot gets stuck now and then around closets, stairs and platforms
- [ ] Wasp sprite reads very small
