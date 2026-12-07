> Mirror of the live design bible: https://claude.ai/artifact/MEEKwCREYSZ6uGy1sLmz2U. Edit the live doc, not this file.

# POISON WORLD — Design Bible

*The game was called Bug Wizard until December 2026; it is now Poison World.*

Nov 29, 2026 · @Gage

## Pitch & pillars

Poison World is a top-down survivors-like: a masked wizard-exterminator with a flamethrower clears giant, gross bugs out of an ancient castle keep overrun by an evil infestation.

- **Hook:** the big bugs look insane, and the game is beautiful and atmospheric for the genre, with quiet moments and real exploration.
- **Detective work:** infestations hide under furniture. Reading clues and searching rooms is half the game.
- **The castle is a weapon:** fire spreads, barrels blow, fireplaces scare bugs off, water and chasms shape fights.
- **Authored bosses:** every level ends in a hand-built boss encounter, set against the repeating infestation zones.

**Tone rules**

- No relief moment, ever. Clearing a level gets no lights coming back on and no cheering. One exception, the owner's call (Dec 4): clearing an infestation zone gets a big INFESTATION CLEARED banner, as loud as the zone-found one.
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
- **Depth rule (3/4 view):** a thing on the ground is drawn in the wall pass at its own row, so walls behind it go under it and walls in front cover it. A point inside a wall tile stands on that wall's south face, in front of it. Queue things with `depthQueue`; don't add one-off "draw over the wall" patches.
- **South walls (3/4 view):** a room's south wall is cut low (a curb you see over) unless it is also the north wall of floor directly south of it; only then does it stand full height (it's that room's back wall, with its windows and dressing). Door posts, corners and stubs follow their run (no lone tall stubs). While the player is anywhere in the room north of a full-height south wall, that whole wall (doorway arches included) thins to about 40%; the dithered hole still opens where the player stands right behind a wall.
- **Furniture rule (every new piece):** furniture is solid-2 `furn` tiles drawn by `drawFurn` (one `FT` id, `fdir` facing), so it gets `propTone`/`rimLight`, contact shadow, burn/scorch/ash and the player-occlusion pass for free. Furniture in the two rows just south of the player (columns ±1) covers him via `withFrontFurn`; never hand-draw a piece outside that path. Pieces that can't burn (iron, stone) get guards in `heatUp`/`startBurn`. Burnable pieces burn as one piece (smoulder spreads, then a shared burn). Chairs are only placed with a table, facing it (`cdir`: a few knocked over or askew); no random scatter. Matching parts reuse existing art (railings use `drawRail`). Every new piece is added as a studio subject (`PROPK`/`FK`, `tools/studio/build.py`).
- **Spill rule:** a sprite wider than its body (flame tongues) is hidden only by what stands in front of its body: a wall run across its column or a flight's masonry it is behind. Its tongues beside a pier or a flight's edge stay in front.
- **Flame on a wall:** the stream splashes against the face it hits, spreading and climbing it.
- **Furniture:** old, worn and muted, fitting the palette; nothing overly bright.
- **Fire:** pixel-art flame sprites, the same style for the flamethrower and anything burning. Smoke is a cool grey (`ASH_SC`, the flame's `sc`), never brown, so it reads on the blue floor and against the brown nests. It leaves from above the flames' tops (burning pieces and the stream's tip), and over a nest it is drawn in front of the heap (Dec 5).
- **Exterminator:** medieval protective suit, mask, tank on the back, flamethrower; animated like ALttP Link.

**Projection (every prop, every builder)**

Link to the Past oblique: the camera faces due north, square on, and ground and height both draw 1:1 (a tile of depth = a tile on screen, a tile of height = a tile up). One knob in code: `TOP_DEPTH = 1`.

- **Tops at real depth:** a prop's top shows at its real depth, lifted by its height. A crate 11 deep and 9 high shows an 11-row lid above a 9-row front.
- **Round things are round:** a barrel head, a column's foot and tiers, a chandelier ring, a round shadow or puddle is a circle, never a flat oval.
- **Faces you see:** tops and south faces only; never north faces; east and west faces only as edges. Nothing is tilted toward the light or the camera; light does the modelling.
- **On a wall:** seen straight on; what sticks out shows its top at real depth, below where it leaves the wall. A window shows its reveal floor inside the opening, narrowing back to the glass, and its sill stone projecting out below the opening (lit top, front face, shadow on the wall).
- **Characters** (the wizard, bugs) are sprites with their own conventions and keep their flat contact shadows. Anything in flight (the cart's hawk) shows its plan view, as the tops-at-real-depth rule gives, turned to its heading: wings spread at their true span, lifted up the screen by their height on each beat, with its own silhouette as the floor shadow. Perched or standing, it is a side-on sprite at true scale.

**Scale (people first)**

The wizard is an average person, about 1.75 m, drawn 23 art px tall (1.45 tiles). So 1 tile is about 1.2 m and 1 art px about 7.5 cm. Every new prop is checked against this table before it ships.

| Thing | Real size | Tiles | Art px (16 a tile) |
| --- | --- | --- | --- |
| Wizard | 1.75 m tall | 1.45 | 23 |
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

Bug sizes against the wizard are in the Bestiary.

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

## Core loop & controls

Each level is an authored layout, procedurally filled from a seed, with 3 hidden infestations (a per-level knob, roughly 3–5) and one boss. Find the cracks, clear their zones, then face the boss.

1. Explore rooms, follow stray bugs and drone cues.
2. Burn or bomb big furniture to uncover the crack.
3. Survive the zone's swarm script and kill what's left.
4. Bank loot and restock at the cart, then move on.
5. Level boss. The last level holds the biggest, craziest boss.

The seed stays until you beat or abandon the level.

**Controls (phone first)**

- Drag anywhere to move (WASD on keyboard). The flamethrower auto-aims at the nearest visible bug. It takes the nest too, by the rule the test bot proved: the nearest bit of a found nest in reach once fewer than 3 of bug-weight are within 1.6 tiles of you (big bugs weigh more), or fewer than 7 when the nest is close to growing back (`NEST_AIM_NEAR`, `NEST_AIM_CROWD`, `NEST_AIM_URG`, Dec 5). The stream visibly lands on the heap: it runs on about a tile into the nest's footprint (its sloping sides reach past the drawn heap; `NEST_SINK`, less when firing from below) and splashes there, and fire, sparks and smoke on the heap are drawn in front of it. Your job is to stay at reach and keep bugs off you. The test bot uses the same auto-aim (no hand-aiming at the heap), and when it holds Burn it fires the way it walks, like a phone player. A second mode without auto-aim is planned; the game is designed to auto-aim for now.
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
- **Territory (Dec 4):** every floor tile belongs to the zone crack nearest by walking. Every bug outside a zone fight belongs to a crack's ground: strays (thicker near the crack), web spiders, pit bugs, cart thieves, and the locust and ant-ring events of a zone. Clear a zone and its ground goes silent for good: its strays and spiders die with it, nothing spawns there again, strays that drift in are gone once out of sight, and a cart parked there is safe from thieves. The minimap tints live ground dull red; cleared ground goes back to blue. The castle gets quieter as you go; the cracks left keep getting nastier (the ramp). Clearing the castle is the goal.
- Burning or bombing the cover is the only way to wake a zone. Fire can reveal one by accident.
- A reveal only triggers once the crack is on screen.
- The crack reads as a hole: pure black (drawn after the light layer, so no torch warmth or haze on it) with pairs of red eyes blinking in it.
- About half the decoys hide loot: salvage, bombs, armor, rarely a siphon or shield rune.
- Rugs are walkable; beds and tables block.

**Infestation zones**

- Script: 8 beats about 10 s apart, opening with a Swarm and ending with a Finale. The middle 6 are drawn from Ring (wasps), Locusts, Brutes, Walls, Grubs and Mixed packs.
- A minimum swarm keeps topping up. Leaving pauses the script; 25 s away resets it.
- Cleanup: kill what's left. Stragglers scatter when 4 or fewer remain for 14 s.
- Planned: each zone debuts a new bug variety in its finale.

**Killing spree (Dec 5).** Every kill in a row counts on a counter tucked in the bottom-right corner of the screen (drawn at `SPREE_SC` = 0.72 so it clears the boss and nest life bars, phone width included). Three seconds with no kill ends the spree; a small bar under the number shows the time left. Sprees of 100, 250, 500, 1000, then every 500 more, each drop a free bonus orb near you: never an upgrade, only a small top-up of what you're shortest of (+1 health, +1 armor, or +1 bomb; `BONUS`). Bonus orbs don't replace the streak's pick-one offers, and the offers don't sweep them away (`SP`, `spreeKill`, `spreeBonus`, `spreeHud`). Under the `Nest n/3` line, a small total shows the bugs killed since you last died; death (and a new run) puts it back to 0. It is your score: when you die it shows centred on screen through the death fade (the number, then 'bugs killed'; `deathScore`).

**Procedural nests (Dec 5).** Nests are not hand-scripted. Each level has its own nest setup, and every level runs the same formula over it (`NP_LEVELS`, `nestProc`).
- **The setup (per level):** its shapes in tiers (level 1: tier 0 rings, pulses, orbits, sweeps, spirals, lunges; tier 1 closing shapes: pincer, snake, box, turnstile; tier 2 room-fillers: vortex, eruption, march, clock hand), its nest-1 beat template for each of the three waves (cycle length, shape slots, pack slots), pack kinds by tier (rammers; rammers and helm bugs), the wave-3 opening dance by nest (spiral, then turnstile), and rhino beetles by nest (from nest 3). A new level starts fresh with its own setup.
- **The formula (every level):** nest 1 plays the template. Each later nest takes the nest before's slots and swaps a share of them for the tier it unlocks (a quarter in wave 1, half in waves 2 and 3; `NP_NEW`); past the last tier it draws from all of them. Swaps are seeded by the nest's number, so a nest plays the same each run. A new slot rotates through its tier's shapes cycle to cycle. New shapes come in in order: in the nest that unlocks them, wave w uses only the first w/3 of them, rounded up.
- **Readability rules:** only one room-filler out at a time; busy (tier 1+) shapes out at once are capped at 2 + nest/2 rounded up (3 in nests 2 and 3; `NP_HEAVY`); a shape counts as out while 4 or more of its bugs are left (`NP_LIVE`). A shape due past a cap is a rest beat (it doesn't come); a room-filler due while another is out becomes a closing shape if there's room. Lunges are 2 bugs in every nest. One box at a time (a second box due is a rest beat), and a box never closes faster than 3.2 s (a helm box 4.5 s) however fast the beat (`BOX_T`, `HBOX_T`).
- **Ramps with the nest number:** tempo (`A.per`), pack size (+1 every 3 nests), the wave-3 dance, rhino beetles. Rainbow bugs in a nest fight come only at set moments, never at random (the roaming rainbow timer waits until the fight is over): a 1 in 3 chance halfway through (start of wave 2; `NP_RAINBOW`), and always when the nest is burned.
- **Burning a nest (Dec 5):** its rhino beetles die with it (no drop of their own), and every burned nest leaves a rainbow bug (a full heal) on the floor in front of it (`nestBurn`). The burned heap stays where it stood and stays solid: you walk around it, not through it (`killNest`). A rhino beetle you kill yourself leaves 3 small health orbs (+1 health each; `BEETLE_HP_DROP`), not a rainbow bug.
- Bot check (no upgrades, 6 runs each): procedural nest 2 matches the old hand-made one (median about 3 minutes); nest 1 is unchanged.

**Nest hit feedback (Dec 5).** While your flame is on a nest it sears: flame licks and dark smoke rise from the spot the flame is hitting, it sizzles, and the nest glows hot orange round that spot only (a radial glow about a tile and a half across, flickering, clipped to the nest's own shape; `SEAR_R`), fading over a third of a second once the flame leaves. The nest life bar jolts and its end flares fire-bright while you burn it (`nestSear`, `SEAR_DT`, `SEAR_HOT`, `NEST_P.hot`, `nestBar`).

**Chase life (Dec 5).** In a nest fight, a loose bug (one not in a formation, not a nest guard, not a flier) that has followed you about 5 to 8 seconds without getting within 1.6 tiles of you digs back into the floor and is gone: a hole and a burst of dirt, no kill, no score, no streak. Helm bugs and rammers get 7 to 10 seconds. Helm bugs are capped too: at most 3 loose ones (`HELM_LOOSE`); a helm pack only tops up to that, and when a helm box closes, every helm past the cap goes straight back down. Time spent close to you winds the clock back. This stops the slow writhing piles that trail you through a fight, so every bug on screen is a threat (`CHASE_NEAR`, `CHASE_LIFE`, `m.cT`/`m.cL`). When a formation finishes (a ring or pincer closes, an orbit, snake, vortex or helm box runs its time), every bug still in it digs straight back down (a hole and a burst of dirt, no kill), instead of turning loose (`formDone`, Dec 5). Formation bugs die in one hit from any flame, fireball or flame wave, so you plow through a formation without counting hit points; helm bugs (shield), rammers, hoppers and pill bugs keep their own rules (`oneHit`, `ONEHIT_SKIP`, Dec 5).

**Nest signatures (Dec 5).** Each castle nest builds on the last; which shapes play when is now set by the procedural nest formula above (`nestProc`), and this paragraph describes the shapes themselves. Nest 1: rings, pulses, orbits, sweeps, spirals, lunges, the spiral dance opening its last wave; no rammers or hoppers (they first appear in nest 2). Nest 2 adds pincers (two closing arcs) and the box (a closing square with one gap; in nest 3 it is often a wall of helm bugs with their shields turned in: 4 a side, two wide gaps on opposite sides, a slower close that stops about 2 tiles from you, so you can always step out and burn their backs; `HBOX_N`, `HBOX_GAP`). Nest 2 also has the snake (a line that steers after you) and the turnstile (four arms turning round the nest); single-file lines are mites, never millipedes, spaced about 1.25 tiles apart so no two touch and each reads as its own bug (`LINE_KIND`, `LINE_GAP`). **Look variety (all three nests):** about 45% of formation millipedes are drawn as other bugs (mites, big mites, acid and sticky bugs) while keeping the millipede's stats and behaviour exactly (`SKIN_P`, `SKINS`, `skinView`: look only). Nest 3 adds the vortex (two counter-turning rings), eruptions (a checker of holes that burst into pulses), marches (staggered sweep lines), the clock hand (a bar sweeping round the nest), helm bugs and the rhino beetle at the start of its second wave.

**Spiders keep out of nest rooms (Dec 5).** No spider ever steps into a room that holds a nest, whether wandering, roaming to a new web or chasing you (`nestRoomSet`).

**Swarm test picks a nest (Dec 5).** The title's Swarm test and Watch · Swarm test each offer Nest 1, Nest 2 and Nest 3: the bare room's nest runs that nest's script and bug mix (`SWARMZ`, read by `rampScript`). Every start (and every restart after a death) begins with no upgrades (`stkReset` in `swarmRoomInit`). Bot runs: `bot/run.py seed mins '{"swarm":N}'`.

**Survivors off (Dec 5).** Survivors are switched off for now (`FOLK_ON=0`): one caused a glitch. The studio subject still works.

**Nest found (Dec 5).** The first time a nest comes on screen the game holds: the camera pans to it, NEST FOUND shows in the middle of the screen with the nest just below it, the camera pans back to you and play resumes (`nestSpot`/`nestCineTick`). A nest can't be hurt or woken before its cutscene has played (or during it). Until it wakes, a nest is never still: millipedes pour out of its base, run a short loop on the floor and slip back in (`scurSpawn`/`scurTick`; harmless, up to 9 at a time). When the nest wakes they join the fight.

**On-screen text (Dec 5).** Text is for big events only. **Rule:** big-event text (banners and the floating feed alike) always shows the same way: centred on screen, one line plus an optional sub-line, in the one event element (`updEvt`); never pinned to the player or the top of the screen. Floating text is whitelisted (`TXT_BIG`: boss downs, survivors, story lines). There is no chandelier hint, no swarm phase banners ("THEY ARE FORMING UP" etc.), no millipede gather/scatter text, and no "THE NEST STIRS".

**One-button bombs, no siphons (Dec 5).** Placing bombs and then pressing Detonate broke the fight's flow, so Bomb is now one press: the bomb goes off at once where you stand, same blast as before (`BOMB_R` 2.05 tiles, burns furniture, kills small bugs, hurts big ones and nests). It can't hurt you, so the skill is timing: wait until the swarm is packed round you. A short 0.4 s lockout stops one tap spending two (`dropBomb`, `bombT`). No traps and no remote blasts: to bomb a nest or a big bug you stand beside it. Bombs stay a scarce find (hidden in furniture). The Detonate button and the E key are gone. Siphons are gone too: no button, no R key, no siphon pickups or spore-sucking. Older notes below that mention Detonate or siphons are out of date.

**No fuel (Dec 5).** The flame never runs dry: no fuel meter, no fuel drops or refills (`P.fuel` stays full). Bombs are the resource to find instead: a bundle of two lies in about half the rooms away from the nests and the cart (`bombCaches`, `BOMB_ROOM`, `BOMB_MAX`), and decoys that hid fuel now hide bombs. The HUD's job line reads `Nest n/3` (the nest you're on; the boss nest isn't counted). The "I must have dropped my pack" line is gone. Older notes below that mention fuel are out of date.

**No camp, no cart (Dec 5)**

- The cart and the nest doors' rubble are switched off (`NOCART`, `CHOKES_ON=0`); the cart notes below are parked, not deleted. The camp is gone too (`SUPOFF`): no supply station, no resupply; armor and bombs are found, the flame never runs dry.
- Death anywhere in the castle wakes you wrapped in a cocoon, standing in the line of the dead in the cocoon room nearest where you fell (`cocoonSpot`, `COC_ROOM`: scullery, laundry, guard post, sacristy); hold Burn to burn your way out. A nest you died to heals fully and goes quiet.
- Streak upgrades from a nest fight stay with you between fights, through every nest, until you die; death takes them all. The kill streak itself still resets after each fight, so each fight can offer more.
- **Upgrades (Dec 5):** no shop and no permanent upgrades; every upgrade is a pickup and every one stacks (up to 5 levels each). Two offers a nest fight, three orbs, take one: at streak levels 3 and 7 in the first nest, 4 and 8 in the second, 5 and 9 in the third (`STK_OFFERS`; later nests swarm thicker and build the streak faster, so this keeps the offers about as far apart). The run builds toward an absurd exterminator, and all of it is fragile.
  - Fork: n+1 streams fanned out. Back jet: n jets fanned behind. Ember ring: 2+n embers, wider. Flame wave: faster and further each level. Fire trail: lasts longer, burns harder. Long stream: +.45 tiles of reach a level. Armor plate: +1 armor (max and current) a level.
  - The HUD lists what you carry, with levels, so you always see what's at stake.
  - Icons (Dec 5): upgrades are round orbs; top-ups (health, armor, bombs, from sprees or found in furniture) are the thing itself: a heart, a shield, a bomb with a lit fuse, same outline and hover as the orbs, so you tell them apart at a glance (`drawOrb`, `drawTopUp`, `TOPUP`). Every future upgrade keeps the round orb.
  - Death takes every upgrade for good (plates come off); there is no pack to go back for (Dec 5). Bug parts and salvage are gone (no drops, no counter).

**The cart (mobile camp, parked)**

- **Cart redesign (Dec 4):** the cart is where you make permanent armor upgrades between nest fights, your checkpoint (death wakes you beside it) and where you save and load. Thieves are off for now (`THIEVES=0`); the hawk is untouched (bird mechanics on hold). The theft and busted notes below are parked.
- **Nest rooms: rubble chokes (Dec 4):** every doorway into a nest room is choked with fallen wall ashlar (`FT.RUBBLE`, stone-table palette, drawn as a height field at its row, lit and rimmed like other stone furniture). One tile is left as the way in: a squeeze gap (slow to pass, the cart never fits) or, in a north or south wall of 3+ tiles, a fallen lintel across the gap that you duck under. Wake the nest and the gaps fill with a rumble (anyone in a gap is shoved into the room): no way in or out. Kill the nest and, a beat later, the rubble falls away with a boom and the doorways stand open. Studio: `choke_gap`, `choke_duck`.
- **No spiders in swarm fights (Dec 4):** spiders broke the flow of a nest fight: they're out of the brute pool, the nest never spawns one, and web spiders never make a home in a nest room. The swarm test room is bigger, 66 x 56 tiles (was 52 x 46), for more room to move.
- **Bigger nest rooms (Dec 4):** the four nest-room candidates grow for the swarm (`L1MAIN.grow`/`edge`, applied in `fitLayout`, so hand-placed coordinates follow through `L1.map`): guardroom 28x22 -> 38x28, chapel nave 46x23 -> 46x33, kitchen 24x22 -> 24x25 (stretches that push the castle apart; a stretch is refused if the room would touch another room with no wall between, which once merged the kitchen with the west tower and let the cart in), servants' hall 30x21 -> 33x35 (its north and west walls moved out into empty ground; the barricaded door goes with them). The nest's clear zone scales with the room (radius = half the short side less 3, at least 7.5): furniture goes back to the walls.
- **Goggles (Dec 4):** the exterminator's goggle lenses are yellow (`#ffe14a`), not teal: teal sat too close to the bugs' green eyes.
- **Nest fight rules (Dec 4):** fuel never runs out inside an awake nest room. Die there and you wake at the cart; the nest heals fully and goes quiet, the gaps reopen, your pack lies where you fell (go back in for it), and the streak upgrades reset. The cart's bank is never lost to a nest.
- Your supplies live in a cart you push around. It replaces the fixed supply station. Let go of it to fight, and park it so you're never far from supplies.
- It's your crafting bench: bank loot, buy permanent upgrades, build bombs, refill tanks. Cart menu: the exterminator opens the cart and we fade to black, where three figures stand lit out of the dark: the exterminator (armor, mask, satchel), the cart (its own upgrades) and weapons (the flamethrower and bombs). Pick one to open its upgrade lane. Every upgrade shows on its figure, so you see what it does; each tier is one clear, chunky visible change. Buying plays a quick, muted hammer strike with orange sparks over the figure, under a second: labour, not reward. Controls: walk into its handle from behind to grab it automatically; any action (Burn, Bomb, Siphon, a sword swing) or standing still a moment lets go; a cart button shows in the bottom bar only beside the cart and opens its menu (E on keyboard). Pushing is slower than walking; cart speed becomes an upgrade later. The cart can't climb stairs: find another route, or park it and go up without it. Some areas force you to leave it behind; in others you find a clever way to hoist it up. Cart upgrade: a spiked front, so you can ram bugs as you push.
- Unattended means you've left the room or it's off-screen. Parked by a lit fireplace, the cart is fully safe (moths don't touch it). Elsewhere, the closer you park to danger, the sooner thieves come and the faster it busts: dark rooms, active cracks and nests are bad; next to a swarm or the boss lair they go for it almost immediately; sconces slow it. The cart's bird warns you when it is being robbed (see The bird). The cart is precious cargo. Later idea, rare encounters: human scavengers still living in the castle, which is why some candles and hearths are lit. You hear footsteps instead of skittering and someone is at your cart. You can't tell which kind they are until it's too late: some warily trade, some are just strange, some are very dangerous. Keep that tension; they never feel like rescue, and they never pull focus from the bugs. You randomly come across their camps and choose whether to loot them, with a terse in-world prompt (e.g. "Someone's been sleeping here. Take their things?") and no warning of consequences. Camps hold normal stuff, sometimes rare items or collectibles (what collectibles are is still open). Looting can have consequences: the scavenger comes after you, then or later, to hurt you or rob your cart. If it's busted and you die, you wake at the entrance hall: your pack lies where you fell and the cart pieces stay where they were dragged.
- **The bird:** a pale hawk rides the cart's lantern post: the exterminator's only friend. It is the cart's warning, its guard and, when the cart is torn apart, your guide back to it.
  - **Look:** buff back, cream streaked breast, a thin barred tail, yellow cere and feet, a hooked dark beak, dark eye. Light enough to read in the dark, but muted to sit in the palette. True to scale: about 60 cm, 8 art px perched (side-on sprite, like the wizard). Drawn as part of the cart (or as its own cart piece when off the post), so it takes the shared light model, rim and cold cast.
  - **Perched:** it faces the nearest bug within about 7 tiles and keeps its eye on it; with none about it looks this way and that. Now and then it rouses, flicking its wings half open, then settles.
  - **Warning:** when thieves are at the cart it mantles (wings thrown up and back) and lets out shrill chirps you hear from other rooms, louder near and panned toward the cart.
  - **Guarding:** while you're away it drops on one thief at a time (coming for the cart or gnawing at it), pins it and strikes; three strikes and the bug turns back to its crack empty-handed. It can only fight one: with two or more at the cart it is overwhelmed, wheels in a tight circle over the cart and calls for you while they take what they came for.
  - **Leading:** when the cart is busted it leaves the wreck, flies to you and keeps a few tiles ahead on the walkable path to the nearest part (back to the wreck while you carry one). It lands beside the part, on the far side from you, once you reach it, and gives a soft call every few seconds while you're far off. It returns to the post when the cart is rebuilt. Parts are only ever dragged where you can walk to and back.
  - **In flight:** drawn by the Projection rule: tops at real depth, so a hawk on the wing is its own plan view (broad wings, wrist forward, fingered dark tips, fanned barred tail), turned to its heading; each wingbeat lifts the wings by their height and up the screen by as much. Its floor shadow is the same silhouette.
  - **Menu:** it also sits on the cart figure in the cart menu, drawn chunkier to read at that scale.
- Theft: after about 45 s unattended, thieves come out of the walls, each dragging one stack of banked loot toward the nearest crack. You hear skittering and clattering goods. Kill a thief before it reaches the crack and the loot drops where it dies. Cart armor slows the prying.
- Busted (off for now: rebuilding was a chore; thieves only steal and the hawk still warns): after about 3 min unattended, or once half the loot is gone, the swarm takes everything and tears the cart apart. Wheels and frame are dragged into nearby rooms (never a room with a live crack, nor the boss's), webbed or guarded; gather them to rebuild it. Not a game over.
- Stolen loot piles up in a nest by its crack; clearing that zone returns it.
- The timers don't pause during zone fights: park before you open a crack.

**Materials and carrying**

- Bug parts (chitin first) drop from kills. Salvage (nails, iron fittings, lamp oil, a little silver) comes two ways, kept simple: some lies hidden around the rooms in fixed spots (for now), and some sits under decoy covers and is left in the ashes when you burn them. Fire never destroys salvage.
- Small bugs drop rarely (about 1 in 10), big bugs always drop a handful, finale waves drop more.
- Walk over drops to take them (short pull, no screen-wide magnet). Drops stay put, but strays can carry them off.
- Drops sit dark until light reaches them; any light (torch, flame, sconce, fireplace) makes them glint.
- Carry limit: full speed up to the limit, slowed only past it. The satchel is upgradeable.
- Dying drops what you carry where you fell (strays slowly pick it away); banked loot is safe.

**Upgrades (permanent)**

- Upgrades carry over; the game is a linear campaign. A one-off survivors mode may come later. Future hardcore campaign mode: dying ends the run; if the cart is destroyed the run goes on, but with no more upgrades or refills, and you hold out on what you have.
- Everything can be upgraded (armor, weapons and tanks, cart, satchel, bomb cap), so by the end you are a bug-killing machine. The castle escalates with you (tougher bugs, immunities, heavier rot), so it's never safe.
- Big upgrades happen only at the cart. In the field, fuels found in the castle give temporary boosts (longer or wider flame); about 3 fuels, each visibly distinct.
- Weapons (from Level 2): flamethrower, acid thrower, fumigator, switched on the fly, each with its own tank. Fire refills slowly on its own; acid (from venom sacs) and fumigant (mixed at the cart) stay scarce. The fumigator is a utility: gas a crack or nest to lure or flush bugs out, then burn or melt them. Some later bugs are immune to fire.
- Bombs are built at the cart from salvage. Start with 3; carry cap 8, upgradeable; no free refills.

**Level 1 economy**

- Fire only, two materials: chitin and salvage. Acid, fumigant and cart traps arrive in Level 2.
- Seven upgrades before the centipede: armor ×3 (each about a third, so double by the boss), flamethrower ×3 (reach, width, damage, each visible on the flame), cart armor ×1. No satchel upgrade in Level 1.
- Costs climb; the first is affordable after one wing. Chitin pays mostly for armor, salvage for the flamethrower and cart; top tiers need both. A careful player finds about 20% more than the seven cost.
- Swarms ramp by zones cleared, not by wing: the first zone you open is about a third of today's swarm; the third (the last before the boss) totals about triple today's, spread over more and bigger waves (the on-screen cap rises only modestly). Each level restarts the ramp a notch higher.
- Zone clears are the main payday: a big guaranteed haul of permanent-upgrade materials (never temporary boosts). Field pickups and salvage top it up. For now the haul is meant to push you over your carry limit, so the walk back to the cart after a clear is slow and tense.

**Resources**

- Each weapon has its own tank; fire refills slowly on its own. Bombs are built at the cart (start with 3). 2 siphons per run, returned when their zone clears.
- The cart refills tanks and armor and builds bombs (see The cart). Crates hold materials and bombs.
- Armor soaks every hit first, big or small; only what's left over reaches your health.
- Armor upgrades are found on the way to the boss: by the centipede you should have about double the starting armor. The boss test starts you with double armor to match.

**Hazards and help**

- Spores eat armor (siphons neutralize them). Acid eats armor and boils into fumes. Slick slime is ice; sticky slime glues.
- The fireproof cloak ignores fire for about 4 s, then burns; it cools in about 3 s.
- Lit fireplaces scare crawling bugs off.
- Survivors follow you to the exit; centipedes hunt them first.
- Shield runes give 12 s of invulnerability. Rainbow bugs heal you fully.

## Bestiary

Fifteen bug types are in the game. The sprite sheet lives on the Poison World Bestiary page.

| Bug | Class | Size against the wizard (approximate) | What it does |
| --- | --- | --- | --- |
| Slick mite | Small | Knee-high, dog-sized (\~60 cm long) | Common mite; leaves slick ice slime |
| Big mite | Small | Thigh-high (\~80 cm long) | Tougher mite; wide slick puddle, may drop fuel |
| Sticky grub | Small | Shin-high (\~60 cm) | Glue slime that slows and sticks you |
| Slug | Small | Ankle-high, 1 m long | Slow; glue slime trail |
| Fume tick | Small | Knee-high (\~50 cm) | Bursts into fumes when it dies |
| Pill bug | Small | Knee-high; a 60 cm ball rolled up | Curls when hit, rolls through everything |
| Millipede | Small | Ankle-high, 1 m long | Climbs walls; immune until it drops back down |
| Ram bug | Small | Thigh-high (\~80 cm long); squat dark back, a broad dull-bone shield over its head | Nest waves: closes in, rears for half a second (a pink lane shows its line), then butts straight through. Half a point of damage but knocks you about 3 tiles. Its shield shrugs off flame while it rears and charges; burn it while it stalks or rests |
| Helm bug | Small | Knee-high (\~70 cm); a flared grey-steel shield over head and fore half, a soft ribbed dull-brown back | Nest 3 only: turns slowly toward you (`HELM_TURN`) and walks in; flame on the shield glances off in sparks (`tink`), no damage. Burn its back: circle it, or make it turn. 7 hp, bites for 1 |
| Hopper | Small | Knee-high (\~60 cm); humped body, big jumping thighs | Nest waves: crouches, then leaps up to 4.4 tiles at you in one high arc, over anything (a ring of bugs included), and bites where it lands. A few come up outside each ring and leap in over it |
| Ember moth | Small | Wingspan \~50 cm | Drawn to light; bursts into flame |
| Locust | Event | \~40 cm | Swarms that sweep across the room |
| Wasp | Event | \~40 cm, at head height | Ring that spirals in, then circles and dives |
| Rhino beetle | Big | Mini boss (Dec 4): twice its old size, about 2.4 m long (the big one about 3 m); a top-down pixel sprite like the mites, ridged wing cases, a dull bone horn; always shows its health bar | Charges in straight lines |
| Centipede | Big | Body as wide as a person is tall; many people long | Cages you with its body, hunts survivors |
| Daddy long legs | Big | Body chest-high; legs span \~3.5 m | Lives in webs, spits webs that freeze you |
| Skull beetle | Big | Waist-high, \~1.3 m long | Telegraphs a line, then strikes along it |
| Bombardier | Big | Waist-high, \~1 m long | Sprays a cone of toxic fumes |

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

The in-game Bestiary (pause menu) lists every kind you've killed with a portrait, its size and what to know about it (`BEST` in `index.html`); keep its notes in step with this table and the code.

## Game structure

A campaign through one castle with roguelite levels: permanent progress is the castle and your gear; everything inside a run resets.

- **Permanent:** every cart upgrade (armor, weapons, cart, satchel, bomb cap), mask and suit, levels beaten, story and bestiary.
- **Per run:** carried loot, bombs, temporary fuel boosts. Death: you wake at the cart, with a quiet fade and no fanfare. Dying in a swarm (an active zone's room) instead wakes you wrapped in that wing's cocoon room: the game holds still until you burn yourself free, then you find your way back. Your pack and everything banked in the cart go to that crack's nest; the cart stays where it was, intact and empty. The crack goes quiet until you step back within a few tiles of it, then the zone starts again from its first wave. Clear it and you get all of it back; die to it again first and it is gone for good. Cleared zones stay cleared; banked loot and upgrades are kept; a zone you died in resets its script; the boss resets fully. What you carried drops where you died: go back for it, but strays slowly pick it away.
- **No mid-fight level-ups:** big upgrades happen only at the cart; fuels give temporary boosts in the field.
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
- **Nests (Dec 4):** each zone room holds a big bug nest in a cleared middle ("FIND THE NESTS"): a shabby heap of silk-wound sacs like a spider's egg sac, about 5 tiles wide and 4 tall, built up from the floor: half-built lumps and muck round its foot, a ragged patch of matted silk and litter (bone, husks, chewed wood) over the floor round it, guy lines of silk down to the floor, burrow mouths with red eyes and a tunnel at its foot. The clearing (radius about 7.5 tiles) is kept free of columns, cover and furniture; whatever stood there is shoved outward to the room's edges (chairs knocked over, the chapel's pews pushed into clumps, some left in their rows), as if the bugs cleared room for it. Its heap is solid (7 tiles wide, 3 deep), and a dense band of blocking webs about 3 tiles deep (with silk knots) wraps the whole heap, so you burn your way in. Dormant, a few bugs trickle out now and then; the closer you get the more come out to guard it. Setting it alight wakes it: every web in the room burns away at once and the swarm arc starts, all coming to defend it. It has a life bar (210, along the bottom of the screen while you fight it) that refills slowly unless you keep up the pressure; its arc phases move on as its life drops, and from the first phase rings close on you, pulses burst from the heap and lunges cut across, more often as it burns, and burning it to nothing ends the zone in a burst (a low husk is left). Walk away and it rests: life refills, webs regrow.
- **Nest flood (Dec 4):** setting a nest alight unleashes the swarm from every side at once: for 12 s (`FLOOD_T`) about 120 bugs (`FLOOD_K`) push up through the floor all round you, out of the walls and out of the heap, and run straight at you, fastest in the first 3 s, with the drum hammering and the floor shaking. No shapes yet. Then most of the loose ones run back into the heap (`nestRegroup`), THEY ARE FORMING UP, and the formations start (phase 1 at the earliest, later if its life is already lower).
- **Burrow holes (Dec 4):** bugs never pop in on open floor. The floor breaks open into a round hole (`holeAt`: ragged lip of broken flagstone and dirt in the floor's grey-navy, black throat with the far inner wall showing, crumbs and hairline cracks round it, lit by the floor's light veil) and each bug climbs out of it (`digOut`/`digStep`), a few from one hole in a queue, the part still underground clipped out. A climbing bug neither moves nor bites. Flood bugs mostly share a few holes, packs come out of one, orbit clusters out of one each, formation bugs out of their own just behind their slot. Holes fill back in with loose dirt and fade. Wall and heap spawns still come out of the wall foot and the heap.
- **No hiding in corners (Dec 4):** in a nest fight, staying pressed to the walls (two walls within 2.5 tiles, or one within 1.2) for 2.5 s (`HUG_T`) cracks the stone: bugs shove out of the wall foot all round you every 0.3 s, and 1.2 s later (`HUG_HEAVE`) a mass of them heaves up at your back and throws you out toward the nest (a ram's knock, little damage). `cornerTick`.
- **Rhino beetle reward (Dec 5):** killing the rhino beetle (the mini boss) leaves 3 small health orbs (+1 health each); it no longer leaves a rainbow bug. Burning its nest kills it with no drop.
- **Nest wave pacing (Dec 4):** the rhino beetle comes only in the third nest, after the flood and the first wave (start of phase 2, Dec 5), and it is fast (`MINI_STEP` .17, `MINI_AIM` .8, `MINI_REST` 1.1, `MINI_V` 23); halfway through the waves (start of phase 2) there is a 1 in 3 chance a rainbow bug turns up 6 to 10 tiles away (Dec 5; see Procedural nests). Rings mix their bugs again (`RING_MIX`: mostly millipedes, plus big mites, mites, acid and sticky bugs); every other shape stays millipedes.
- **Bug eyes are green (Dec 4):** the eye glints of infestation bugs in the dark are acid green, so they stand out from the fire's orange.
- **Nest life bar (Dec 4):** shown for the whole fight wherever you are in it; while the nest grows back the bar flashes and "THE NEST IS REGENERATING ▲" pulses over it. The nest's eyes are green like the bugs'.
- **Nest light (Dec 4):** the nest's own pink glow no longer drives its rim or backlight (`lightVec` skips it), so it isn't edged in red; each sac takes the light that reaches it (`nestForm`: warm on the side facing the light, falling to shadow on the far side), so the heap reads round, not flat.
- **Nest fight eased (Dec 4):** waves scale gentler (`NEST_CNT` .75/.85/.95/1.05, `NEST_SPD` .9/1/1.1/1.2), the flood is smaller (`FLOOD_K` 1.7), the nest waits 3.5 s before it regenerates and regrows slower (`NEST_REGEN` .003); the final wave's spiral is thinner, one lunge and one ram pack less often; the rhino beetle winds up longer and hits for 1; rings carry no acid bugs (burnt acid boils into gas). The bot now clears the nest in about 3 runs out of 5.
- **Rhino beetle life (Dec 4):** 40 (+20 a zone), down from 130.
- **Ember ring replaces Fire bombs (Dec 4):** the streak mod `orbit`: three big coals circle you (1.55 tiles out) and burn the bugs they touch; quiet, no blasts or shake, works whether or not you're firing. Each lights the floor round it.
- **Upgrade offers (Dec 4):** an offer at streak levels 2, 4, 6, 8 and 9 (`STK_OFFER`), so all five mods can be running by the top of a fight; they all stack and stay till the fight ends.
- **Upgrade orbs** float up 5.5 to 7.5 tiles from you and hover 4.5 to 8 tiles out (was 3 to 5, drifting in to 5.5).
- **Music follows the waves:** the combat music's tempo rises with the nest's phase like its drum (`MUS_K` 1, 1.1, 1.22, 1.36), from the end of the flood.
- **Swarm room (Dec 4):** the title's swarm test (play/watch) runs in its own bare room (`L1SW`, `SWR`): one 52x46 hall, a nest in the middle, no cart, no furniture, no columns; you start 6 tiles south of the nest, fuel never runs out, death restarts it and a clear starts the next round. It is where nest fights get tuned before the castle rooms change again.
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

- Each zone clear yields one part toward that level's mask upgrade (three parts on level 1, one per zone).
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
- **Never in a nest's clearing:** no supports inside a nest's cleared circle (plus a margin), in any room.
- **Never hidden or hiding:** none in the lee of a tall wall to the south; none covering a doorway, hearth or stair to the north; doorways, the start and the supply station stay clear.
- **Style follows the room:** fluted round drums (great hall), ashlar piers (entrance hall), clustered shafts (chapel), timber posts (kitchen and household), rough masonry (guard wing), cobble rubble (yard), pilasters (halls).
- **Look:** lit like the walls, per light and by direction (lit side and dark side); round drums darken at their edges and catch a highlight; tops fade out so the cap is never seen; contact shadows hug the foot. Round drums stand on a wide stepped base (plinth, tori, scotia, fillet) with curved courses and rounded flute ends, and look old: cracks, chipped rings, grime. All stone columns share the walls' muted grey-navy (not bright blue) and their age: texel speckle, chipped patches, damp grime rising from the floor, stains, hairline cracks, nicked edges. Columns built against a side wall sit flush on it.
- **Ruin (off for now; `BROKEN_COLS`, was 0.2):** some columns snapped: a stump with a jagged, visible break. The fallen part lies beside it as a section of that same column (its own diameter), solid, on clear floor with a free tile round it and not behind a tall wall. Where it can't fit, only small chips lie round the stump, never a little piece beside a big column.
- **Wall columns stand half a tile out:** hall pilasters are drawn half a tile deep and block only that half (their tile stays floor; you and the bugs slide off the half they fill, flames stop at it). Side-wall pilasters only stand against full-height wall: a low stretch breaks the run like an opening. On east–west runs they are centred on the run of wall itself (corner or doorway to corner or doorway).
- **Gallery columns are engaged half-columns:** fluted round drums like the great hall's, half sunk in the wall, half a tile out, about 1.6 tiles wide, round to walk round. Other halls keep flat pilasters.
- **Wall column tops:** a column against a wall stays solid up to that wall's top edge (its own wall's height), then fades out over one tile above it. No rim light on a faded top (it would read as a lit edge), so every column top fades dark.
- **See-through circle:** the dithered circle round you only appears behind columns drawn wider than one tile, and only when you're right behind the shaft, not beside it.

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
| Search room with crack | 3 | One per zone; medium to big, room for the swarm |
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

- You enter through the front door into a huge, grand entrance hall. The opening should feel dramatic and cinematic.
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
- Cocoon rooms (one per wing, its quiet room; where a swarm death wakes you): the Scullery (kitchen wing), the Laundry (household wing), the Guard post (guard wing) and a Sacristy off the chapel nave's north wall, by the choir. Each is there from the start: rot over the floor, silk in the corners, the castle's dead wrapped and dumped: a heap in a north corner, a smaller heap by the far side wall, and a ragged line of others left standing against the rest of the north wall, propped and leaning. You wake wrapped in that line, one of them, so you don't stand out. All of it lit like any prop (cold cast on the silk, rim light).
- Entrance hall layout: the barricaded great hall entrance is on the north wall, flanked by two grand stairwells to the upper keep; side doors lead to the wings. The stairwells are open but choked with spores too thick to climb. You first reach the upper keep from the courtyard, and later find you can come back down the grand stairwells into the hub.
- The ground floor is raised above the ground: you reach the front door by one big flight of front steps. Inside, a small balcony straight off the end of the guard post's passage is the one place you step outside and see the land below, with the chapel's south windows across the gap, before going back in.
- The way off the entrance hall must impress on a first visit: each side door leads, by a short hall, into an octagonal tower room (a statue, braziers, banners) where the route turns into the wing.
- The back corridor looks out over the courtyard through arches or windows on its north wall, but you can't get out to it: there's a long drop to the garden below.
- The kitchen wing has no door to the courtyard. The household wing's courtyard door is barricaded with furniture and stays blocked forever. The garden lobby's big doors are the only way between the ground floor and the courtyard.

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

- **Live build:** the Wizard Exterminator Prototype artifact, later Bug Wizard; the game is now called Poison World.
- **Debug hooks:** open the game with `#dbg` for the `DBG` helpers (gen seed, teleports, spawns).
- **Test bot:** embedded in the game (`window.startBot`, reading `window.__ENV`). It plays full levels: searches covers, kites, bombs, resupplies, escorts survivors.
- **Harness:** `bot/mkbot.py` builds a headless copy and `bot/run.py <seed> <minutes>` runs a level fast in Chromium, logging clears, deaths and damage sources.
- **Performance (Dec 5):** target 60 fps (16 ms a frame) on phone and PC in a full swarm fight. Nothing about performance shows on the game screen; it is measured offline. `node tools/perf/swarm.js <pc|phone> [cpuThrottle]` runs a nest swarm fight and prints fps and timings. First findings: update is cheap (2 to 4 ms); draw is most of the frame, mostly the scene re-lit every frame (walls, floor, lights), and a swarm adds about a third on top (the bug layer's pixel threshold, per-bug light and rim). Done (Dec 5): vector bugs (mite, big mite, sticky, acid, pill, slug) are drawn once per size, facing (16) and step (4) into hard-edged sprites (`vecSpr`, `VSPR`); bug shadows are one path; bug rims, silhouettes, millipede dark outlines and lit eyes are grouped by shade into a few fills and strokes; bugs keep apart through a grid (`SEPG`), not by checking every pair; each wall face keeps its own light buffer and half the faces are re-lit each frame (`shadeWall.fc`). In a 180-bug swarm that cut path fills from 860 to 120 a frame, strokes from 740 to 300, saves from 430 to 190 and pixel uploads from 50 to 32. `node tools/perf/bench.js [file] [pc|phone]` compares draw and update ms. Rule: anything drawn per bug is a cached sprite or goes in a shared path; nothing does pair checks over every bug. Sound counts too: the bug skitter (up to 30 a second in a nest fight) plays one of 8 clips baked at start (`skitterBake`), not 8 to 16 new audio nodes a call; building that many nodes stalled the game for 30 to 70 ms at a time in nest fights. Any sound that fires many times a second is baked once and played as a single source. Stress test (Dec 5): `node tools/perf/stress.js <pc|phone> [cpuThrottle] [kinds]` keeps N bugs on screen (up to the game's cap, `MAXM` 760) and prints the mean update and draw ms for each N; a bug now costs about 0.05 ms, so the room itself is most of the frame. Still scenery is drawn once and reused: the floor's still parts (tiles, stairs, contact shadows, chancel, sills, window pools) come from one layer a margin bigger than the view (`floorCached`), rebuilt when the view leaves it or a tile under it changes; each furniture tile and bone pile is recorded once and replayed as an image (`drawFurnBase` → `FSPR`, `boneSpr`), its rim light a separate mask drawn at this frame's light, and anything that moves (candles, flies, embers, a pushed chair, a burning door) stays live. That took a swarm frame from about 4,300 rect fills to 2,600. Rule: new still scenery is drawn into a cached layer or sprite, never re-drawn piece by piece each frame; cached art snaps to whole screen pixels. Speed test (Dec 5): the title screen's Speed test (PC or Phone, the same test labelled by device) runs 32 s of scripted fight in level 1 at the first nest on the real frame loop (the wizard can't be hurt and sweeps the flame; bugs are topped up to 0, 50, 100, 200, 300, 400, 550 and 700, 4 s each) and ends on a results card: bugs on screen, average fps, the worst 5% of frames, whether each count holds 60 (average 57+ and worst 5% no slower than 20 ms) and up to how many bugs it holds 60; Copy results puts it in text to send (`benchStart`, `benchTick`, `benchEnd`).
- **Repo:** the code is packaged for GitHub; coding work moves to Claude Code on that repo.

Latest bot results: about 6 of 9 seeds won before covers. Since covers, some zones stall in cleanup and never close.

## Backlog

- **Bomb and sword upgrades (Dec 5, planned):** two new upgrade lines beside the flame ones, round orbs like the rest. Bomb upgrades: the icon is a little bomb (ideas: wider blast, harder hit, carry more, a second blast). Sword upgrades, for up-close fighting: the icon is a little sword (ideas: wider swing, faster swing, harder hit, knockback). Not built yet.
- **Weapon types, then more upgrades (Dec 4):** with five upgrades a fight, the pool of five runs dry. First settle the weapon types (ideas: a blade thrower, an acid weapon, beside the flamethrower), then design upgrades per weapon so each fight has more to pick from.

Top priority is the zone stall: some zones never finish, which blocks full-level testing.

**Now**

- [x] Fix zones that never close (about 100 bugs linger forever in cleanup)
- [x] Rename the game to Bug Wizard in the title, start screen and artifact name

**Level 1: play complete, start to finish**

From a Dec 1 audit: two bot runs (seeds 5 and 11) cleared all four wings in 9–11 min, then died to the centipede within about 90 s. Open decisions: what follows Level 1, what a death restarts, and whether mask/suit upgrades are needed before Level 1 counts as complete.

- [ ] Level-complete flow after the boss: grim tally, then the next step (hub or an end card). Today Level 1 never ends.
- [ ] Boss finish as written: it rears back, smashes through the front doors and dies (the throes code exists but never runs); eye-stab cutscene. Today walking up kills it instantly and the barricade vanishes.
- [ ] Make the boss beatable: tune the fight and the bot's boss play.
- [ ] Death and restart: respawn at the cart, keep clears and banked loot, carried loot drops and is slowly picked away (see Game structure).
- [ ] Remove relief moments: gold ZONE CLEARED, CENTIPEDE DOWN and THE BIG ONE IS DEAD banners, points pops, Paid in full stamp, best payout, win sound, job/invoice framing.
- [ ] Zone-part drops toward the mask/suit upgrade, upgrades at the supply station, new exterminator look.
- [ ] Spore soft gate on the great hall, replacing the boss-test top-up on entry.
- [ ] Rot spreading from the lair: heavier spores, webs and sacs in the back wings.
- [ ] Dramatic front-door arrival.
- [ ] Rename the game artifact (still titled Bug Wizard) to Poison World at the next publish.
- [ ] Remove test modes from the title card (Watch, Boss test, Explore).
- [x] Action bar order: Bomb, Burn (Detonate and Siphon removed Dec 5).
- [ ] HUD zone count shows x/5 (counts the boss); show the 4 cracks.
- [ ] Missing rooms: kitchen pantry; real side chapels.
- [ ] Zone scripts: about 12 escalating beats, a new bug debut in each finale, no Big One spawns in the wings.
- [ ] ~~Siphons as decoy loot.~~ Siphons removed (Dec 5).
- [ ] Sound behind the barricaded and sealed great-hall doors.
- [ ] Update the walk test (bot/l1walk.py) for the sealed great hall.
- [ ] Remove dead code: tipped-table cover, B.lure, the if(false) millipede block.

**Cart and upgrade economy**

- [ ] Cart: push it, let go to fight, replaces the supply station; banking and crafting at the cart
- [ ] Theft and busted cart: thieves, nest stash by the crack, scattered webbed pieces, rebuild
- [ ] Materials: chitin drops, fixed salvage spots, drops revealed by light, carry limit with over-limit slow
- [ ] Level 1 upgrades: armor ×3, flamethrower ×3, cart armor ×1; bombs built at the cart
- [ ] Swarm ramp by zones cleared (first ≈ ⅓ of today, fourth ≈ 3× today over more waves); stress-test bug counts on phone
- [ ] Remove survivors-style upgrade picks
- [ ] Later levels: acid thrower, fumigator, per-weapon tanks, cart traps, fire-immune bugs

**Next**

- [ ] New bug debut in each zone's finale; start levels with a small base roster
- [ ] Pick the boss lineup and design the first authored boss encounter
- [x] Mask and suit upgrade: zone-part drops, spore soft gate on the boss lair, upgrade at the supply station, per-level exterminator look
- [ ] Research meta-progression at the supply station (small first set of unlocks)
- [ ] Contracts: replay beaten levels with modifiers
- [x] Boss arena traps: chandelier pin, barrel lines, fire walls
- [ ] Grim level-clear moment (silence, lingering presence, tally)

**Exploration between fights (Dec 5)**

Searching the castle between nest fights should pay: in power for the next fight, in lasting changes to the castle, in knowledge, and in dread.

- [x] **Hidden upgrade orbs (Dec 5):** one or two a run (`orbCaches`), in dead-end rooms off the nest fights (one doorway; stores, pantry, larder, armory, barracks, captain's room; never a nest, cocoon or start room). The orb is hidden inside a burnable piece of furniture in the room (wood or cloth: a bed, shelf, rack...; not stone, iron, a rug or a cover), the one farthest from the door; nothing shows until the piece burns away, then the orb rises out of its ashes. A room off a north or south doorway may also have that doorway webbed over (burn it; a web in a side wall stands edge-on and reads as a line). No rubble seals. The orb (`cache:1`, `hid` = its piece) is one level of a streak upgrade from the whole pool (another if that one is maxed); it doesn't drift, the fight offers don't clear it and an untaken one stays through death; death takes the level like any other upgrade. Burning furniture promises nothing: bomb pickups hide the same way (`bombCaches`: a pair in a random burnable piece in about half the rooms, dead-end rooms included, never the start, a nest or cocoon room or near a nest; none lie in the open), most pieces hold nothing, and once you carry 3 upgrade levels a hidden upgrade is less likely to still be one when its piece burns (`cacheOdds`: 60%, 10% less per level after, never under 20%; otherwise bombs or nothing, half and half). The test bot plays blind like a player (Dec 5): it knows only what it has seen (line of sight, about 10 tiles), knows it is looking for three nests and then the boss, and explores (nearest unseen floor it can walk to) until it sees each; between fights it burns webs and burnable furniture it can see, not knowing what they hide. Finding the boss (after the nests) is still to check.
- [x] **Lighting the castle (Dec 5):** the jamb sconces are now iron wall torches (the owner's reference: a forged caged torch): a twisted dark-iron shaft on a diamond plate riveted to the wall, topped by a round cage of bars ending in spikes, 7 art px across and drawn at real depth (Projection: its top ring is a circle 7 rows deep and you look down into its mouth; its back bars and spikes stand higher than its front ones, so the spikes make a crown), its cage about 2 m up (`sconceZ`). Forged iron, almost black (`SC_IRON`): it takes only a quarter of the flame warmth, a light cold cast and a lighter rim, so it stays near black in any light. A jamb whose wall runs on south has no face and gets no torch; a hit on a heap or barricade standing under a torch counts (the flame licks up it). The test bot lights cold torches it passes between fights and opens hidden rooms (burns the web, then the piece the orb is hidden in). Its foot sits about 0.7 m above the floor. Lit, the fire burns inside the cage and rises out of its crown, with the front bars over it (`c.fr`). They stand one each side of every north-wall door that isn't an arch or the front doors (`scons`, built per level). Cold, the cage is dark with a charred rag's end in it. They're all cold except in the room you start in (`scInit`). Play your stream on or past one for about two thirds of a second (`SC_HEAT` hits; any flame passing within about a tile in front of it counts, so you don't have to stand in one exact spot, Dec 5) and it catches (`lightSconce`, a soft whump, sparks, nearby strays scatter). It burns for good, and its fire stays in sight even when you're behind its wall and the face goes dark (the iron goes black, the fire and a soft glow show, Dec 5): the cage glows between its bars, the fire (the pilot light's flame sprite) rises out of it, the wall round it warms, and it lights the floor round the door (`SC_R` = 4.5 tiles, clipped to the room). No stray is born within its light (`litNear` in `updScouts`), wall bugs don't drop into it, crawling strays skirt it (`litSrc`, with the fireplaces) and moths circle it. A nest fight's bugs ignore a door's torch. Fireplaces already worked this way and keep doing so. Studio subject `sconce` (Wall torch (door)): Lit, Cold. In a 2-min test, strays spent 6.1% of their time inside a torch's radius with the torches cold and 0.3% with them lit.
- [x] **Bestiary in the pause menu (Dec 5; replaces specimens):** the pause menu has a Bestiary page listing every kind of bug you've killed, kept between runs (`bestNote`, localStorage `wx_best`; nothing counted while watching the bot or in the studio). Each entry: a portrait (the bug's real art from the studio, baked by `tools/bestiary/portraits.js` + `embed.py` into `BEST_ART`; re-bake after changing a bug's look), its name, how many you've killed, its size, and what to know about it (`BEST`: head immune to fire, curls up, climbs walls...). Unkilled kinds don't show; the header counts kinds found out of all. No fanfare when a new one goes in.
- [ ] **Dread beats:** unrewarded moments between fights, rare and never repeated in a run. Something huge drags itself behind a wall (the plaster bulges, dust falls). You glimpse the centipede through a grate or under a door. Every candle in a room gutters at once. Scratching follows you down a hall and stops when you stop. No text and no pickup: they exist only to sell "dread before action".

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
