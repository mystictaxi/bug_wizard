> Mirror of the live design bible: https://claude.ai/artifact/MEEKwCREYSZ6uGy1sLmz2U. Edit the live doc, not this file.

# BUG WIZARD — Design Bible

Nov 29, 2026 · @Gage

## Pitch & pillars

Bug Wizard is a top-down survivors-like: a masked, mystical exterminator with a flamethrower clears giant, gross bugs out of an ancient castle keep overrun by an evil infestation.

- **Hook:** the big bugs look insane, and the game is beautiful and atmospheric for the genre, with quiet moments and real exploration.
- **Detective work:** infestations hide under furniture. Reading clues and searching rooms is half the game.
- **The castle is a weapon:** fire spreads, barrels blow, fireplaces scare bugs off, water and chasms shape fights.
- **Authored bosses:** every level ends in a hand-built boss encounter, set against the repeating infestation zones.

**Tone rules**

- No relief moment, ever. Clearing a level gets no lights coming back on and no cheering.
- Bugs are scary and gross, never cute or sympathetic.
- Grim and quiet over loud and celebratory.

## Look & sound

Link to the Past 3/4 oblique pixel art lit like Animal Well: deep blacks, a mostly blue palette, orange for fire, pink for danger.

- **Castle:** big ashlar stone walls of graded heights (chamber, bridge, arena, outer), tall masonry archways, flagstone floors, columns, balconies with stairs, chasms where walls sink into darkness.
- **Column rule:** columns never stand in a vertical line. Rows always zigzag, so no column overlaps the one below and they never merge into one long band.
- **Lighting:** dark by default. Your torch, the flamethrower, sconces and lit fireplaces light walls, floors and columns dynamically with a warm amber tint.
- **See-through:** walls in front of the player dither away in a soft circle; edges keep their color.
- **One light model for everything that stands up** (walls, columns, banisters, furniture, the supply station): the same darkness veil and flame warmth from `wallLight` at the piece's own foot and height (`propTone` for direct draws). Materials that aren't the walls' blue stone (wood, iron, cloth) take a cold blue cast that flame warmth burns off.
- **Rim light, like the player:** every prop goes through `rimLight`: a one-pixel rim in the light's colour on the edges that face the strongest light, and a dark silhouette when the light is behind it. A multi-tile piece is lit as one shape (no seams). New props must call it; don't hand-roll shading.
- **Projection (every prop, every builder):** Link to the Past oblique. The camera faces due north, square on; ground and height both draw 1:1 (a tile of depth = a tile on screen, a tile of height = a tile up). So:
    - A prop's top shows at its real depth, lifted by its height: a crate 11 deep and 9 high shows an 11-row lid above a 9-row front.
    - Round things are round: a barrel head, a column's foot and tiers, a chandelier ring, a round shadow or puddle is a circle (`TOP_DEPTH = 1`), never a flat oval.
    - You see tops and south faces; never north faces, and east/west faces only as edges. Nothing is tilted toward the light or the camera; light does the modelling.
    - Things on a wall are seen straight on; what sticks out shows its top, at real depth, below where it leaves the wall. A window: its reveal floor shows inside the opening, narrowing back to the glass; its sill stone projects out below the opening with a lit top, a front face and a shadow on the wall.
    - Characters (the player, bugs) are sprites with their own conventions and keep their flat contact shadows.
- **Scale (people first):** the player is an average person, about 1.75 m, drawn 23 art px tall (1.45 tiles). So **1 tile ≈ 1.2 m and 1 art px ≈ 7.5 cm**. Every new prop is checked against this table before it ships:

| Thing | Real size | Tiles | Art px (16 a tile) |
| --- | --- | --- | --- |
| Player | 1.75 m tall | 1.45 | 23 |
| Chair (high-backed, drawn big to read beside the player): seat / back | 50 cm / 1.25 m | 0.45 / 1.05 | 7 / 17 |
| Loot chest (supply / whip drops): wide x high | 1.8 m x 50 cm | 1.5 x 0.45 | 24 x 7 |
| Table / altar top | 75 cm / 1 m | 0.6 / 0.8 | 10 / 13 |
| Barrel | 90 cm tall, 75 cm across | 0.75 / 0.6 | 11 / 10 |
| Crate | 70 cm | 0.6 | 9 |
| Pew back, bed | 95 cm, 50 cm | 0.8, 0.4 | 12, 6 |
| Fireplace mantel | 2.3 m | 1.8 | 29 |
| Sconce, painting, window sill | 1.6–2 m up | 1.3–1.7 | 20–26 |
| Doorways | 4–6.5 m: built for drama, two to four people tall | 3.2–5.2 | |
| Walls: chamber / hall / arena / outer | 5.5 / 6.5 / 8 / 9 m | 4.4 / 5.4 / 6.4 / 7.2 | |
| Columns | 0.75–1.1 m across | 0.6–0.9 | |

- **Depth rule (3/4 view):** a thing on the ground is drawn in the wall pass at its own row, so walls behind it go under it and walls in front cover it. A point inside a wall tile stands on that wall's south face, in front of it. Queue things with `depthQueue`; don't add one-off "draw over the wall" patches.
- **South walls (3/4 view):** a room's south wall is cut low (a curb you see over) unless it is also the north wall of floor directly south of it; only then does it stand full height (it's that room's back wall, with its windows and dressing). Door posts, corners and stubs follow their run (no lone tall stubs). While the player is anywhere in the room north of a full-height south wall, that whole wall (doorway arches included) thins to about 40%; the dithered hole still opens where the player stands right behind a wall.
- **Furniture rule (every new piece):** furniture is solid-2 `furn` tiles drawn by `drawFurn` (one `FT` id, `fdir` facing), so it gets `propTone`/`rimLight`, contact shadow, burn/scorch/ash and the player-occlusion pass for free. Furniture in the two rows just south of the player (columns ±1) covers him via `withFrontFurn`; never hand-draw a piece outside that path. Pieces that can't burn (iron, stone) get guards in `heatUp`/`startBurn`. Burnable pieces burn as one piece (smoulder spreads, then a shared burn). Chairs are only placed with a table, facing it (`cdir`: a few knocked over or askew); no random scatter. Matching parts reuse existing art (railings use `drawRail`). Every new piece is added as a studio subject (`PROPK`/`FK`, `tools/studio/build.py`).
- **Runner rule (long rugs):** the grand rooms each get one long runner (`RUNNERS`, laid by `layRunners`): the entrance hall, the great hall and the chapel. It starts at the threshold of the room's main door (entrance hall: the front door; great hall: its front doors; chapel: the west door), runs along the room's axis centred on that door, and stops a tile short of whatever stands in its way. Every runner is the great hall's width, 5 tiles (`RUNNER_W`); in the great hall and chapel that fills the aisle between the table lines and the pews. Its pattern scales to that width. Each room has its own pattern: entrance hall, faded madder field with an indigo border of heraldic shields; great hall, oxblood field with indigo-and-gold medallions sized to the field; chapel, dusk violet field with a wine border and crosses whose heads point to the altar. Old and trampled: faded dye, a worn lane down the middle, dirt tracked in at the door end, grime, stains with tide marks, damp creeping in (chapel and great hall), torn holes worn to the warp round their edges, bitten edges, a corner torn away, frayed fringe with threads missing. Flat on the floor: lit by the floor's light layer, with cloth's cold cast (burnt off by flame warmth), a contact-shadow ring and a flat `rimLight` (rim on the outer edges facing the light, no silhouette). Walkable and never a cover: flame scorches it (the char only builds up) but it never burns away. **A room with a runner has no small rugs**: no `Rg` rugs and no rug decoys there. Studio subjects: `runhub`, `rungreat`, `runnave`.
- **Spill rule:** a sprite wider than its body (flame tongues) is hidden only by what stands in front of its body: a wall run across its column or a flight's masonry it is behind. Its tongues beside a pier or a flight's edge stay in front.
- **Flame on a wall:** the stream splashes against the face it hits, spreading and climbing it.
- **Furniture:** old, worn and muted, fitting the palette; nothing overly bright.
- **Fire:** pixel-art flame sprites, the same style for the flamethrower and anything burning.
- **Exterminator:** medieval protective suit, mask, tank on the back, flamethrower; animated like ALttP Link.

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
- Bugs squeal and chitter. Ceiling drips bloop quietly. Footsteps are audible.

## The castle's story

Vibe: dark fantasy in the spirit of Angel's Egg and Vampire Hunter D: ancient beauty in decay, silence, religious imagery, aristocratic decadence, a lone professional hired by people too poor to fix it themselves.

- **The lord:** the castle belonged to one of the old Nobility, a lord who ruled the valley for centuries and stopped being human long ago. The villages paid him tithes in coin and in people. No one alive has seen him.
- **Older than its stone:** each age built over the last. At the bottom, under the cisterns and catacombs, lies what was there before the castle: something vast and very powerful (a god, perhaps, or a beast), half sunk in black water and held asleep against its will. The first builders raised a chapel over its head; a later Noble built the great hall directly over its heart, its high table above it.
- **The infestation:** the sleeper's dreams are corrupting the castle and the land around it, and the bugs are those dreams made flesh. The rot spreading outward from the great hall like roots is the dream seeping up through the stone.
- **The goal:** make your way down (cellars, well, cisterns, catacombs) to the sleeper and wake it. Burning bugs only treats the symptom.
- **The great hall:** the servants barricaded the doors on the lord, his court and his guests, mid-banquet.
- **Survivors:** the lord's human servants, still keeping the castle out of habit and fear. Some hide; some have stopped making sense.
- **The client:** the villages below pool coin to hire a hunter. Nobody is grateful; they want it gone. (The pay could be the lord's own tithe coins.)
- **You:** a mystical exterminator, masked against the spores. Gruff and no-nonsense: not interested in anything but killing bugs and getting paid. Not a wizard.
- **How it's told:** the game has little narrative. Now and then the player learns a nugget about the setup; the exterminator never goes looking for meaning.

**What it means for layouts**

- The plan is laid over the sleeper: the castle's main axis follows its spine, the great hall over the heart, the chapel over the head at the axis's other end; wings follow its limbs or ribs.
- Each age builds differently: the oldest stone (round, massive) at the centre and deepest, Noble-era gothic outside it. Where ages meet, odd jogs are explained and shown.
- Voids are deliberate: flooded courts, dry fountains, drops into the dark water, seen through arches.

**Open (on purpose, for now):** whether the lord is gone or still inside (a later boss, or only a presence: portraits, an empty throne, a coffin upstairs); what the sleeper is (god, beast, something older); who or what holds it asleep, and why; what waking it does; how the story is told (only through rooms, paintings and remains, or survivors' lines too).

## Core loop & controls

Each level is an authored layout, procedurally filled from a seed, with 4 hidden infestations (a per-level knob, roughly 3–5) and one boss. Find the cracks, clear their zones, then face the boss.

1. Explore rooms, follow stray bugs and drone cues.
2. Burn or bomb big furniture to uncover the crack.
3. Survive the zone's swarm script and kill what's left.
4. Restock at the supply area by the exit, then move on.
5. Level boss. The last level holds the biggest, craziest boss.

The seed stays until you beat or abandon the level.

**Controls (phone first)**

- Drag anywhere to move (WASD on keyboard). The flamethrower auto-aims at the nearest visible bug.
- Bottom bar, left to right: Bomb (gold), Detonate (red), Siphon (teal), Burn (orange, hold to fire where you face).
- The sword swings automatically at close range and when you're out of fuel.

**Modes**

- Flamethrower: the main mode and current focus.
- Candlelit: on hold. Hard mode with sword plus magic shield or a long sword, and only a candle for light.
- Watch the bot: the test bot plays a saved seed, or a new one on request.

## Systems

**Covers and search**

- Every crack starts hidden under a big bed, grand table or rug. Each room has 2–3 such objects; only one hides the crack.
- Clues: a few bugs slip out now and then. Decoys leak strays too, and strays crawl under decoys.
- Burning or bombing the cover is the only way to wake a zone. Fire can reveal one by accident.
- A reveal only triggers once the crack is on screen.
- About half the decoys hide loot: bombs, fuel, armor, rarely a siphon or shield rune.
- Rugs are walkable; beds and tables block.

**Infestation zones**

- Script: 8 beats about 10 s apart, opening with a Swarm and ending with a Finale. The middle 6 are drawn from Ring (wasps), Locusts, Brutes, Walls, Grubs and Mixed packs.
- A minimum swarm keeps topping up. Leaving pauses the script; 25 s away resets it.
- Cleanup: kill what's left. Stragglers scatter when 4 or fewer remain for 14 s.
- Planned: each zone debuts a new bug variety in its finale.

**Resources**

- Fuel drives the flamethrower. 8 bombs. 2 siphons per run, returned when their zone clears.
- The supply area refills fuel, armor and bombs without limit. Crates level the flamethrower and add bombs.
- Armor soaks every hit first, big or small; only what's left over reaches your health.
- Armor upgrades are found on the way to the boss: by the centipede you should have about double the starting armor. The boss test starts you with double armor to match.

**Hazards and help**

- Spores eat armor (siphons neutralize them). Acid eats armor and boils into fumes. Slick slime is ice; sticky slime glues.
- The fireproof cloak ignores fire for about 4 s, then burns; it cools in about 3 s.
- Lit fireplaces scare crawling bugs off.
- Survivors follow you to the exit; centipedes hunt them first.
- Shield runes give 12 s of invulnerability. Rainbow bugs heal you fully.

## Bestiary

Fifteen bug types are in the game. The sprite sheet lives on the Bug Wizard Bestiary page.

| Bug | Class | Size (against the player; approximate, from in-game sizes) | What it does |
| --- | --- | --- | --- |
| Slick mite | Small | Knee-high, dog-sized (~60 cm long) | Common mite; leaves slick ice slime |
| Big mite | Small | Thigh-high (~80 cm long) | Tougher mite; wide slick puddle, may drop fuel |
| Sticky grub | Small | Shin-high (~60 cm) | Glue slime that slows and sticks you |
| Slug | Small | Ankle-high, 1 m long | Slow; glue slime trail |
| Fume tick | Small | Knee-high (~50 cm) | Bursts into fumes when it dies |
| Pill bug | Small | Knee-high; a 60 cm ball rolled up | Curls when hit, rolls through everything |
| Millipede | Small | Ankle-high, 1 m long | Climbs walls; immune until it drops back down |
| Ember moth | Small | Wingspan ~50 cm | Drawn to light; bursts into flame. Roams alone, never part of a zone swarm |
| Locust | Event | ~40 cm | Swarms that sweep across the room |
| Wasp | Event | ~40 cm, at head height | Ring that spirals in, then circles and dives |
| Rhino beetle | Big | Waist-high, 1.2 m long (the big one ~2 m) | Charges in straight lines |
| Centipede | Big | Body as wide as a person is tall; many people long | Cages you with its body, hunts survivors |
| Daddy long legs | Big | Body chest-high; legs span ~3.5 m | Lives in webs, spits webs that freeze you |
| Skull beetle | Big | Waist-high, ~1.3 m long | Telegraphs a line, then strikes along it |
| Bombardier | Big | Waist-high, ~1 m long | Sprays a cone of toxic fumes |

### Enemy readability

- **Health bars:** a normal enemy (rhino beetle, centipede, spider, bombardier) shows no bar until it has taken damage. Queens and bosses always show theirs.
- **Charge warning (rhino beetle):** a red lane over every tile of the charge, solid along the run. It thins out in an ordered dither across the last tile it will reach, so you can read where the charge stops, and its long edges dither out too.
- **Bugs in grass:** an enemy in tall grass is drawn in depth like the player, never pasted on top of the grass. The grass on and just in front of it lies down and leans away, and tall plants bend aside, so its back shows.
- **Courtyard lineup:** only bugs that read outdoors: moths in the air and roaming rhino beetles (up to 2 near you). Small crawlers stay indoors; they vanish in the grass.

### Courtyard atmosphere

- Wind: a steady breeze plus frequent hard gusts (a calm of about 4–12 s, then a gust that holds a few seconds). Leaves and a few faint spores drift across the air and race in a gust; gusts lift fallen leaves.
- Mist pools in the hollows, thickest in the deepest, and swirls slowly, faster in a gust.
- Each tree throws a dark, dappled canopy shade on the grass around its trunk. No god rays or moonbeams.

Fleas exist in the code but are switched off.

## Game structure

A campaign through one castle with roguelite levels: permanent progress is the castle and your gear; everything inside a run resets.

- **Permanent:** mask and suit upgrades, levels beaten, story and bestiary.
- **Per run:** flamethrower level, bombs, upgrade picks, loot. Dying restarts only that level.
- **Upgrade picks:** frequent choose-1-of-3 picks (crates, zone clears, big kills) for genre-style build-crafting.
- **Research:** kills and samples feed research at the supply station, unlocking tools, starting loadouts and bestiary entries. Start small.
- **Contracts:** beaten levels become repeatable jobs with modifiers (darker, wetter, new bug mix, time limit) that feed research.
- **Later:** an optional full-castle expedition that chains every level with nothing persisting.

**Castle structure: hub and expeditions**

- The entrance hall is the castle's permanent hub (supply station, research). Each run ventures into an area and returns you to the entrance.
- The castle is a wheel too: the hall on the rim, areas as spokes, the heart at the center.
- Areas open other areas. Example: you can't reach the gardens from the ground floor at first; upstairs, a window lets you climb down into the gardens, where a door opens back onto the ground floor and loops you to the entrance.
- The hub must never feel like a safe home: strays, a faint drone, and more rot each time you return.
- Areas (draft): entrance hall and ground floor, upper keep, the courtyard (the gardens area), the flooded cisterns, then the catacombs.
- The courtyard is quiet and eerily beautiful: a breather, never a celebration, and still not fully safe.
- The courtyard well leads down into the flooded cisterns, which lead to the catacombs. From the catacombs, a stairwell climbs back up into the ground-floor chapel and loops you to the hub. That stairwell is sealed when you first visit the chapel from the ground floor.
- The courtyard has its own door back to the ground floor (opened from the courtyard side).
- The courtyard must also be cleared of an infestation, but breaks the recipe: no rooms to search. The courtyard starts quiet and eerily still; activating something transforms the gardens into chaos. The infestation has grown over the well, so the well stays hidden until the courtyard is cleared. A huge egg sac covers the well. Setting it on fire bursts the eggs open in waves of bugs, and eventually a boss bug climbs up out of the well and must be killed. Killing it reveals the well.

## Level design

Each level's layout (castle map, areas, rooms and connections) is authored. The rooms are procedurally filled with objects.

- **Zone clears:** the lights never come back on when a zone clears.
- **Quiet areas:** every level has areas and rooms that are relatively safe and quiet. A random bug can still wander in.
- **Bosses, not queens:** the "hidden queen" from early notes is now the level boss.
- **Themes:** each level is its own theme (e.g. the keep, the gardens, the kitchen). One level-design template has to fit every theme, so rules stay theme-agnostic.
- **Zone count:** 4 zones per level to start, down from 6, with longer scripts (about 12 beats) that escalate through bug variety and hazards. Zone count is a per-level knob; tune with bot runs.
- **Design for the view:** in the 3/4 view the north walls face the camera, so most major entrances and set dressing go on north walls where players can see them.

**Principles**

1. **Dread before action.** Most of a level is exploring and searching; fights erupt out of quiet.
2. **The space tells you something.** Strays, sounds, husks and scratches are clues; rooms exist to be read.
3. **Never safe, only quieter.** Quiet rooms lower pressure but never promise safety.
4. **The castle fights with you.** Every fight space offers something to exploit: fire, barrels, water, chasms, a scare source.
5. **Deeper, not wider.** Rot builds toward the boss: more spores, webs and burnable egg sacs. The boss lair is overgrown like the toxic jungle in Nausicaä.
6. **Procedural but readable.** Generator rules hold, so players learn the patterns.
7. **Authored spaces, living contents.** Layouts are designed to be memorable; the seeded fill, bugs, light and the castle reacting keep each visit different.

**Boss gate: mask and suit upgrades**

- Each zone clear yields one part toward that level's mask upgrade.
- Soft gate: you can enter the boss lair early, but the spores wear you down fast.
- Upgrades happen back at the supply station.
- Each level upgrades both mask and suit, so the exterminator looks different after every stage and is fully kitted out by the end.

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
- **Never hidden or hiding:** none in the lee of a tall wall to the south; none covering a doorway, hearth or stair to the north; doorways, the start and the supply station stay clear.
- **Style follows the room:** fluted round drums (great hall), ashlar piers (entrance hall), clustered shafts (chapel), timber posts (kitchen and household), rough masonry (guard wing), cobble rubble (yard), pilasters (halls).
- **Look:** lit like the walls, per light and by direction (lit side and dark side); round drums darken at their edges and catch a highlight; tops fade out so the cap is never seen; contact shadows hug the foot. Round drums stand on a wide stepped base (plinth, tori, scotia, fillet) with curved courses and rounded flute ends, and look old: cracks, chipped rings, grime. All stone columns share the walls' muted grey-navy (not bright blue) and their age: texel speckle, chipped patches, damp grime rising from the floor, stains, hairline cracks, nicked edges. Columns built against a side wall sit flush on it.
- **Ruin (off for now; `BROKEN_COLS`, was 0.2):** some columns snapped: a stump with a jagged, visible break. The fallen part lies beside it as a section of that same column (its own diameter), solid, on clear floor with a free tile round it and not behind a tall wall. Where it can't fit, only small chips lie round the stump, never a little piece beside a big column.

**Level layout rules (every builder)**

Knobs live in `LAYOUT` in `index.html`; the authored map is checked and fixed by `fitLayout` before it's built, and wall pieces are placed by `placeDecor`.

- **Hall length:** 10–30 tiles. A hall's length is the longest walk between two of its doorways through its own floor (arches over a drop don't count).
- **Too short → stretch:** the builder cuts across the short hall and pushes everything on the far side outward (rooms, doors, stairs, piles, hand-placed furniture via `L1.map`). Halls crossing the cut along the push stretch with it; nothing else may stretch, and nothing that moves may land on or against something that stays. The map grows if it needs to.
- **Too long → break it:** a straight run past 30 needs openings, a bend or a room along it; the builder flags runs that don't have them.
- **Openings along a wall stay even:** after a stretch, arches along a hall wall are re-spaced, each centred in an equal share of the wall.
- **Walls in front of a hall stay low:** a wall within a couple of rows south of a hall's floor is drawn low (you see its top), like the hall's own south wall, so it never stands over the hall in the 3/4 view.
- **Wall dressing:** blank north walls (the faces you see) get one piece per 10–12 tiles of plain wall, centred exactly (off the tile grid if need be) in equal shares of each run. A run is measured between the edges you see: the room's corner, a fireplace's mantel (¼ tile past its tiles), a doorway's jamb sconces (about ½ tile out), a pilaster. E.g. a window beside a fireplace sits midway between the mantel's outer edge and the corner. Runs under 6 tiles get nothing; a piece needs a tile of wall either side in its share. Pieces the same distance from the room's axis are a pair: same kind, mirrored.
- **What goes where:** outer walls get tall gothic windows, 4 tiles wide (the walls' ashlar is 2 tiles a block): a tall pointed recess cut into the wall's own stone, seen square on; at its back two tall lights with cusped heads filling the recess up to its spring, a heavy mullion between them, a big quatrefoil in the head, a low transom. Dark smoked glass in large leaded panes catches the flame (glints pane by pane, broken up like old wavy glass, stronger while firing; lit sconces and fireplaces glint too). Moonlight comes in faintly: a cold sheen in the glass and a faint cold light on the floor in front. The recess floor shows from above inside; a sill stone projects below it, mossy with the rot. Inside walls get what the room would have had: niches, sconces and banners in halls; shields, niches, sconces and banners in the guard wing; tapestries, niches, icons and sconces in the chapel; paintings, niches and sconces in the house; tapestries, niches, banners and paintings in the entrance and great halls.
- **Paintings:** dark images (portraits, a storm over the castle, gatherings of figures; icons in the chapel) in carved gilt frames (corner cartouches, a shell crest, beading). 3 tiles wide; huge (5 tiles) in the arena-grade rooms. Some hang crooked from their nail.
- **Stone ornament:** niches (a pointed recess with a shelf you look down onto, holding an urn, a worn saint, or cobwebs) are part of the rotation. After the main pieces, any 3.5+ tiles of bare wall left between a piece and the next piece or the run's end gets a gargoyle centred in it, so long walls and halls never run blank.
- **Gargoyles:** carved out of the wall itself: drawn only as light and shade laid over the wall's own stone (its colour, joints and lighting show through; no cold cast, no rim light), shaded by slope toward the light with deep dark mouths and eyes, edges melting into the wall, a soft shadow cast away from the light, aged like the walls. The field inside the frame is chiselled deep: a solid dark hollow behind the figure (no wall showing through), its reveal lit on the side facing the light, the figure's shadow on its back. Its frame's peak sits on the wall's ornament line (`wallPeak`), level with the peaks of the niches on the same wall. Each sits in a carved pointed-arch frame in low relief (a fillet inside, leaf crockets, a trefoil finial, a sill, scrolls at the feet). Two kinds (`GARG`), always in pairs: taken outside in along a wall, the two outermost are a pair, then the next two, and so on; a pair is two faces or two figures of the same design, mirrored to face each other, and dripping or dry together; successive pairs alternate faces and figures: crouching figures on a corbel, hunched and bony, never round or cute (folded wings, long arms, clawed feet gripping the corbel's edge, the head sunk between the shoulders with a heavy scowling brow, deep sockets, a hooked nose, a gaping mouth; chisel marks on the stone): a horned screamer, one clutching its face, a beast with a streaming mane, a hooded one with its tongue out, one hiding its eyes, a crested maw and big menacing faces, the same height as the figures, each in an oval frame of its own instead of the arch, the same width and height as the arch (a ring with a fillet inside, leaves all round, a trefoil at the top and a leafy keystone hanging under it; no corbel), the face stretched tall to fill it (scowling brows slanting to the nose, sunken eyes, snarling fanged mouths): a screamer, a bat-eared demon, a horned demon, a fanged beast (hands do not read at this size). Figures never drip or stain. About two in three pairs of faces leak, stained prominently: a broad dark tide mark widening and fading down the wall below the mouth, a wet lip and chin, and a few irregular dribbles of different lengths running from the mouth over the stone and down the wall, each ending in a bead (never one straight stream); drops fall from the mouth at irregular intervals, now and then two close together (`dripSpots`), splashing on a damp patch.
- **Banners and shields:** banners are woven like the runners (the runner weave, red palettes only, since dark fields vanish under the cold cast), 2 tiles wide, darker than a rug, aged and frayed, with a swallowtail hem. Shields are heater shields over two crossed spears, 2 tiles wide, domed by their shading, worn like the walls.
- **Blend with the stone:** pieces sit in the walls' value and colour; nothing stands out. They follow the one light model: the darkness veil and flame warmth from `wallLight` at the piece's own height; cloth, wood, iron and paint take the cold blue cast that flame warmth burns off (so they read blue until firelight reaches them); every piece but the openings cut into the wall goes through `rimLight` as one shape.
- **Aged:** every piece is painted once into a cached image and aged there: grime blotches, drip stains, dust, chips; with the rot, torn hems, holes, broken panes, slashed and peeling canvas, mould, beheaded saints.
- **Never hidden:** no piece on a wall a column stands in front of, above a stair or raised floor, or on a wall too low to read.
- **Sconces:** most are burnt out; in the outer ring about half the pairs still burn low and give a small warm light.

**Room template**

The generator knows room roles and slots; each theme fills the slots with its own art.

Slots every room exposes: covers (blocking or walkable), a scare source (fireplace or theme equivalent), light sources, a hazard feature (burnable, explosive, water, chasm), and elevation (wall grade, balconies, drops).

| Role | Per level | Notes |
| --- | --- | --- |
| Entry | 1 | Quiet; sets the mood |
| Search room with crack | 4 | One per zone; medium to big, room for the swarm |
| Search room, decoys only | 3–4 | Looks identical to crack rooms; may hold loot; can be small and tight |
| Quiet room | 2–3 | Scare source, environmental storytelling, the odd stray |
| Payoff room | 1 | Opt-in risk for a reward |
| Boss approach | 1–2 | Builds dread: drone shift, husks, shed skin |
| Supply and exit | 1 | Restock and mask/suit upgrades |
| Boss arena | 1 | Authored |
| Connectors | as needed | Halls, stairs, bridges; occasional ambush |

About 14–16 rooms plus connectors; counts are guesses until bot runs check them against the 15–25 min target. Search rooms vary by size and shape (square, long gallery, split level), not just covers.

Open: should a quiet room ever sit next to a crack room, or would that read as relief?

**Level 1: arrival at the castle (in progress)**

- You enter through the front door into a huge, grand entrance hall. The opening should feel dramatic and cinematic.
- The hall is a hub: several ways lead off it, and you choose which to take.
- The hub can have stray bugs but is never overtly dangerous.
- The boss lair is not visible from the hub; it sits deeper in.
- The grand-hall opening is Level 1 only; other levels open differently.
- Levels are generally a spoked wheel with the lair at the center. You can find the lair early by heading the right way, but without the upgrades you won't last.
- Ground floor only; bedchambers and upper floors are saved for later.
- Rim (outer ranges): entrance hall with supply station (hub, front); kitchen wing (kitchen, pantry, larder, scullery); guard wing (guardroom, armory, barracks); household wing (servants' hall, laundry, storerooms); chapel (chapel, sacristy, side chapels). Each of the 4 wings beyond the hall holds one crack.
- Layout: kitchen wing (front left) and guard wing (front right) beside the entrance hall, with lighter rot; household wing behind the kitchens and chapel behind the guard wing, with heavier rot. A back corridor joins the household wing and chapel, so the rim loops all the way around. Two spokes reach the great hall: the kitchen service passage and a door off the back corridor. The great hall's front doors face the entrance hall, but the castle's people barricaded them with furniture and beams, so you must find another way in; you hear things behind them. When the boss dies in the great hall, it stumbles into the doors and knocks them open, strewing the furniture about. The opening becomes a permanent route back to the hub. Open: whether to nudge players toward the front wings first.
- Center (lair): the great hall, the banquet hall at the heart of the ground floor, now the nest. Rot spreads from it into every wing.
- Doors seen but not usable yet: the courtyard door (barred from the courtyard side) and the chapel crypt stair (sealed; opened later from the catacombs).
- Entrance hall layout: the barricaded great hall entrance is on the north wall, flanked by two grand stairwells leading up to Level 2; side doors lead to the wings. The stairwells are open from the start, but the spores up there are too thick. Clearing Level 1's zones and boss earns the upgrade that lets you go upstairs.
- The back corridor looks out over the courtyard through arches or windows on its north wall, but you can't get out to it: there's a long drop to the garden below.
- Kitchen and household wings both have doors down to the courtyard, and both start blocked. The kitchen door is barricaded with a few things from the outside, so you can unbarricade it from the courtyard side; it becomes the courtyard's way back to the ground floor. From the ground-floor side it must read clearly as blocked from beyond, not just locked. The household door is barricaded with furniture and stays blocked forever.

## Bosses & levels

Every level ends with its own authored boss. The final level has the biggest, craziest one.

- **Today:** one zone per level hides a "Big One" (giant rhino beetle or centipede) that must die to clear it.
- **Direction:** bosses become set-piece encounters in their own arena, using the castle (traps, fire walls, chandeliers, barrels) instead of pure damage.
- **Lineup:** Level 1 is the centipede. Later levels to decide: rhino beetle, one new boss, then the final boss.

**Level 1 boss: the centipede in the great hall**

You walk into its dining room. Once it surfaces the centipede never lets up: it is always coming for you, and the hall itself is the weapon.

- **Quiet entry:** you come in at the high table end. Large egg sacs sit in the four corners. Burning one lures the centipede up from underground, and it rages straight at you.
- **Lanes:** the wooden banquet tables cut the hall into three lanes. The centipede ploughs straight through them; tables split, dishes and chairs fly, and the pieces burn. They give no cover: it can see you through them.
- **Relentless:** it basically never loses sight of you. Only walls block its view, and even then it paths around them to reach you. Burning it doesn't make it back off; it squeals and roars in pain and keeps coming.
- **Its mouth:** getting too close to its mouth hurts whether it's lunging or not. Linger there and it grabs you and flings you across the hall, toward the open middle. **Cornered:** push into its body (not the head) for a moment and you squeeze under it and out the other side. If it has you trapped in a corner for a moment, it grabs you and throws you over its body toward the middle of the hall.
- **Chandeliers:** six, two over each lane. Each hangs from a rope tied to a wall bracket (the middle lane's to the table ends). Aim your flame at the rope by hand (autofire never burns it); it burns through in under a second and the chandelier drops on whatever is below. If it lands on you, you die.
- **Hits:** a direct hit cracks off a piece of armor and stuns it (head longest and worth most, then middle, then tail). A miss just smashes on the floor; its candles gutter out after a moment (no spreading fire).
- **Killing it:** flame and sword only hurt exposed flesh. Each cracked spot holds a third of its life: fresh flesh is bright pink, darkens as you burn it, and once that third is gone it turns charcoal grey and keeps smoking; it takes no more damage, so you have to crack open a fresh one. You know a spot is spent because the centipede writhes and shakes its head, screaming like it never has before, then rages round the hall (faster, lunging more often). After the third spot it collapses, stunned for good. Walk up to its head to finish it: it rears back, smashes through the front doors and dies (the eye-stab cutscene comes later). A chandelier that lands on an already-open spot cracks the nearest armoured piece under it instead. If all six chandeliers are down and it still lives, burnt spots take damage again, so the fight never dead-ends.
- **Millipedes, nothing else:** waves of millipedes stalk you the whole fight. Every 40–60 seconds a small group breaks off and rushes to a spot on the wall to lay a new sac; only that group ignores you while laying (6–8 seconds), so you can burn them mid-lay to stop it. Once a sac is laid, all millipedes come for you.
- **Egg sacs as tools:** burning a sac scatters the millipedes for about 15 seconds. Millipedes come out of the hall's walls around you.
- **Ending:** the fight plays in the north two-thirds of the hall. Collapsed, it waits for you; at its head you stab it in the eye (cutscene to come) and in its death throes it crashes through the barricade into the front doors, opening the permanent route to the entrance hall. The lights stay out.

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

- **Live build:** the Wizard Exterminator Prototype artifact, now titled Bug Wizard.
- **Debug hooks:** open the game with `#dbg` for the `DBG` helpers (gen seed, teleports, spawns).
- **Test bot:** embedded in the game (`window.startBot`, reading `window.__ENV`). It plays full levels: searches covers, siphons, kites, bombs, resupplies, escorts survivors.
- **Harness:** `bot/mkbot.py` builds a headless copy and `bot/run.py <seed> <minutes>` runs a level fast in Chromium, logging clears, deaths and damage sources.
- **Repo:** the code is packaged for GitHub; coding work moves to Claude Code on that repo.

Latest bot results: about 6 of 9 seeds won before covers. Since covers, some zones stall in cleanup and never close.

## Backlog

Top priority is the zone stall: some zones never finish, which blocks full-level testing.

**Now**

- [x] Fix zones that never close (about 100 bugs linger forever in cleanup)
- [x] Rename the game to Bug Wizard in the title, start screen and artifact name

**Level 1: play complete, start to finish**

From a Dec 1 audit: two bot runs (seeds 5 and 11) cleared all four wings in 9–11 min, then died to the centipede within about 90 s. Open decisions: what follows Level 1, what a death restarts, and whether mask/suit upgrades are needed before Level 1 counts as complete.

- [ ] Level-complete flow after the boss: grim tally, then the next step (hub or an end card). Today Level 1 never ends.
- [ ] Boss finish as written: it rears back, smashes through the front doors and dies (the throes code exists but never runs); eye-stab cutscene. Today walking up kills it instantly and the barricade vanishes.
- [ ] Make the boss beatable: tune the fight and the bot's boss play.
- [ ] Death and restart: decide whether a death restarts the level or the great hall.
- [ ] Remove relief moments: gold ZONE CLEARED, CENTIPEDE DOWN and THE BIG ONE IS DEAD banners, points pops, Paid in full stamp, best payout, win sound, job/invoice framing.
- [ ] Zone-part drops toward the mask/suit upgrade, upgrades at the supply station, new exterminator look.
- [ ] Spore soft gate on the great hall, replacing the boss-test top-up on entry.
- [ ] Rot spreading from the lair: heavier spores, webs and sacs in the back wings.
- [ ] Dramatic front-door arrival.
- [ ] Title and title card still say Wizard Exterminator; rename to Bug Wizard.
- [ ] Remove test modes from the title card (Watch, Boss test, Explore).
- [ ] Action bar order: Bomb, Detonate, Siphon, Burn.
- [ ] HUD zone count shows x/5 (counts the boss); show the 4 cracks.
- [ ] Missing rooms: kitchen pantry; real side chapels.
- [ ] Zone scripts: about 12 escalating beats, a new bug debut in each finale, no Big One spawns in the wings.
- [ ] Siphons as decoy loot.
- [ ] Sound behind the barricaded and sealed great-hall doors.
- [ ] Update the walk test (bot/l1walk.py) for the sealed great hall.
- [ ] Remove dead code: tipped-table cover, B.lure, the if(false) millipede block.

**Next**

- [ ] New bug debut in each zone's finale; start levels with a small base roster
- [ ] Pick the boss lineup and design the first authored boss encounter
- [ ] Mask and suit upgrade: zone-part drops, spore soft gate on the boss lair, upgrade at the supply station, per-level exterminator look
- [ ] Research meta-progression at the supply station (small first set of unlocks)
- [ ] Contracts: replay beaten levels with modifiers
- [x] Boss arena traps: chandelier pin, barrel lines, fire walls
- [ ] Grim level-clear moment (silence, lingering presence, tally)

**Later**

- [ ] Upgrade picks (choose 1 of 3) after zones or crates
- [ ] Rooms with a payoff and a cost (fuel caches, survivors, tougher nests)
- [ ] New bug species: a bloated burster, a mantis that blocks flame
- [ ] Candlelit mode balance (fewer bugs, cheaper candle hits)
- [ ] Castle environments beyond the keep (gardens, flooded dungeon)
- [ ] Co-op
- [ ] Update the in-game rules text: wasps, 8 bombs, covers, Burn button
- [ ] Save and load system

**Known issues**

- [x] A dotted circle shows around the player near the start area
- [ ] Bot gets stuck now and then around closets, stairs and platforms
- [ ] Wasp sprite reads very small
