# BUG WIZARD: notes for Claude

## Checklists (check before building and before pushing)

Mirrors the bible's Checklists tab (its first tab). Which apply: any character, creature, prop, building or tile → Art; a map, region, room or terrain → Level + Art; an enemy or boss → Enemies + Art + Combat; weapons, boosts, gear, pickups, fuel → Combat (+ UI if it shows in the HUD); HUD, menus, title, banners → UI; story, lines, any in-game words → Story; every change → Code and push.

**Art** (characters, creatures, props, buildings, tiles)
1. Size to the player, not to metres: 31 art px tall (hood tip to boot sole, about 2 tiles; 16 art px a tile), 22 across the body (about 32 with the flamethrower); knee 4, waist 8-9, shoulder 12, eyes 19. Chibi: big head, short body. People and creatures use his proportions; body-sized things are as long as he is tall.
2. Buildings at true scale to him: doors he walks through with head room, rooms he could move in (Worb's hut came out too small).
3. NES palette: every pixel on a palette colour and light step; muted, pulled toward grey; nothing white (light blue, purple, teal or pale gold); black detail never lit. Only fire, bug eyes (#39ff14), strider eyes, life bars and upgrades keep their own colours.
4. Two tones a material plus a black outline, on a pixel grid at the player's scale, in hard steps; no smooth gradients, no hand-rolled shading.
5. Flat 2D sprites in 8 facings (5 drawn, 3 mirrored), animated frame by frame; never a smooth 3D-looking turn.
6. Light like the walls: `wallLight`/`propTone` (cold cast off stone), warm `rimLight` from flames only, contact shadow (never under enemies: Enemies 3a). No object glows (no halos on pickups or props); only real flames and glow fungi give light. The exceptions: ember moths and the magic candle's blue flame get a two-step halo of flat pixels (Dec 14 evening; the flame's body is `MOTH_BLUE`; `src/render/eye-glow.js`; check with `tools/capture/recipes/moth-glow.json`). Creature eyes never glow (Dec 16: the halo ran a bug's two eyes into one green blob); they stay solid bright pixels, red eyes in `EYE_RED`. Moths fly: outdoors they draw over the grass. Stone in firelight never turns purple or pink: walls and stone wall pieces stay on their blue ramp, peak at the wall bricks' blue, dark stays black (palette pass, `src/render/crt-shader.js`; check with `tools/capture/recipes/stone-firelight.json`).
7. 3/4 view: 1:1 oblique, tops at real depth (`TOP_DEPTH`), round things round; layered with the player by depth, nothing floating or clipping.
8. Organic shapes: rounded path and forest corners, wandering edges, jogging ledges; no holes in tree tops.
9. Reuse first: the game's water, algae, mist, ledge rock, boulders, ground and furniture art; recolour, don't remake.
10. Review beside the player: every new character, creature or building gets a `tools/capture` sheet with it standing next to him (copy `tools/capture/recipes/beside-player.json`): front, side, back, dark and near a flame, CRT on and off. Push with the sheet attached.
11. Wall dressing is a short list (Dec 14): the urn niche, two gargoyles (one figure, one mask), the banner and the shield, plus windows and wall torches; each chibi with a black outline (`decoArt` OUTL) and flat colours set mid-step in the palette (red with next to no blue or green, no purple, or the stone rule turns it blue). Every window is the one tall window (w 4, one fixed height, clear whole or broken, or stained); a wall under 7 tiles (`WIN_H`) gets none, never a squeezed or squat one; stained glass has both lights alike, flat pieces in black leads, on its own layer (`c.gl`) so flame warmth never shifts it. Review with `tools/capture/recipes/wall-decor-kept.json` and `windows-abbey.json`.
12. Fire effects are four flat colours (Dec 14): stream, burning things, torches, bomb blasts, splashes, sparks and the fire boosts all use only `FIRE4` (`src/fx/flame-stream.js`: red, orange, amber, pale hot yellow; bright, never white), hard pixels on the art grid, no dither, see-through blending, soft glow or screen flash. No blue, at any flame level; the one blue flame is the magic candle's (magic, not fire: Dec 14). Review with `tools/capture/recipes/fire-effects.json`.

**Level and map**
1. The forest's rules are the base for every level (bible: Level building rules).
2. Reuse the game's water, algae, mist, ledge rock (`ldgArt`), boulders and ground; recolour.
3. No boxes: edges wander 0-3 tiles, corners rounded (6-tile quarter circle), shores with sunk stones, anything past an edge dithers to black.
4. Ledges: see the Ledges rule below (10-tile stretches, 3-tile holds, jog ≤ face height, 4 clear tiles, 8 rows off the south edge); hop off any lip, low banks climbable.
5. A face stands on its path's edge with water starting at its foot; falls only where water above reaches the lip.
6. No two boulders within 14 tiles; trees never overlap; leaf litter thins out gradually. Grass, weeds and plants always thin out gradually too, never ending in a straight line (Dec 16): every outdoor map runs `gFeather` (`src/outdoors/garden-setup.js`, knobs `FEATHER`) last, so anything that lays plants in a box or a row gets a ragged, fading edge; spots kept bare on purpose go in its keep list. Check with `tools/capture/recipes/grass-fade.json`.
7. No invisible walls: anything that blocks is drawn. Nothing glows in the dark unless meant to.
8. Spaces have a point: dread before action, rooms that tell you something, something to exploit in every fight space.
9. Regions blend: where one region meets the next (forest into bog), ground, plants, water and light change gradually, never a sudden shift.
10. Layouts are JSON in `levels/`; a new map gets a title-screen button, a `MAPS` line in the pieces audit, and bot goals. Push straight away with a capture sheet.
11. Doors: every door that opens is the door template (`wdPlace`, `src/world/wood-doors.js`; level JSON doorway state `wood`/`locked`): one leaf up to two tiles wide, two leaves when wider (automatic), Action arrow, opening animation, locked ones rattle and must be burnt; wood in the place's colours (`WD_PAL`); the bot opens or burns it (`doorStep`). A door that won't give says why in one short line at the bottom when you try it (`sayWhy`): "Locked.", "Barred from the other side.", iron-bound ones "Bound in iron. It won't burn." (state `iron`, `d.iron`). A door takes its doorway's shape (`wdFit`): as tall as the opening, arched under an arch, flat under a lintel (doorway options `{"flat":1}`, `{"low":1}` for a low doorway about half as high); never a flat-topped door in an arched doorway.
12. Interiors start south: every interior and dungeon starts at its south end, player facing north, and is played northward, whichever way its overworld door faces. Entry (once the overworld exists): all but the player and the door fade to black, he turns north as the door opens, then the interior fades in.
13. Crumbling stone (Dec 14): anything a bomb breaks open (a cracked wall hiding a way on, fallen masonry blocking the route, a crumbling statue) is the crumbling template (`crumAdd`, `src/world/crumble.js`; level JSON `"crumble"`, kinds `wall`/`heap`), with its one tell: just cracks (no hole): a thin crack with a pale lip stepping down through the mortar and across bricks, with a branch (`CRUM.V` 0), grit at the foot, dust now and then. Fire does nothing to it; nothing hangs on a crumbling wall; a broken one stays broken. Review with `tools/capture/recipes/crumble-beside-player.json`.

**Enemies and bosses**
1. Gross, scary, a little goofy; bosses needn't be animals; fresh ideas over genre staples.
2. Flat 2D, 8 facings (5 drawn, 3 mirrored), sized to the player, reviewed beside him (Art 10).
3. Few frames (Dec 14): common enemies (not bosses) get as little animation as possible; the giant salamander is the template (`SL_WALK`, `src/creatures/salamander.js`). Walk: idle, step, idle, other step (the idle is the in-between pose, the steps exaggerated opposite extremes). Attacks: 2 frames, wind-up and strike. Anything else as lean. Every enemy follows it, the existing ones included (Dec 14).
3a. No ground shadow (Dec 14): enemies and bosses cast no shadow on the ground (no contact shadow, blob or oval under them); their body shading stays. One exception: a boss on the wing (the bog's great dragonfly) casts a flat shadow under it, black dithered (every other pixel, no outline), so you see where it is and where it's coming from, and it is drawn bigger the higher it flies (Dec 14).
3b. A sprite sheet once approved (Dec 14): an enemy may be built in code while its look is worked out; once the owner approves it, its frames are baked to a PNG sheet in `art/` (key colours the game relights: `sprSheet`, `src/creatures/sprite-sheet.js`; rules in `art/README.md`; `art/sala.png` is the first) and edited by hand from then on.
4. Bugs: solid black bodies, black outline, small torch rim only; eyes solid #39ff14 pixels, no glow (Dec 16) (striders red-eyed with dark grey bodies `#4e4e56`, abbey and forest alike). Dragonflies are the exception: red eyes, blue body, pale lavender wings; giant salamanders black and blue with green eyes. Other creatures lit in palette steps like Worb and the ghouls.
5. No life bar on a normal enemy until hurt; queens and bosses always (bright red). Warnings draw over grass; enemies in grass are drawn in depth.
6. One bug to a tile; enemies never pass through each other. Big enemies show a fire splash where the flame connects. Grabs are escaped by wiggling the stick, never by waiting.
7. One bot: a `threats()` entry, no per-map fighting branch; the bot only knows what it has seen.
8. Keep the kind name (bestiary save key); add a studio subject, an inspect source, and a Bestiary entry in the bible.

**Combat, weapons and pickups**
1. Two weapons, one in hand (Tab / Weapon button); auto-attack follows it; bombs are the only other tool.
2. Boosts (orbs): held while you take no damage, the first hit starts every held boost's 30 s (`BOOST_T`) and it then runs out; retaking refills and adds a level up to 5, death ends all; from offers and chests; no killing spree.
3. Gear: permanent, survives death, one upgrade per thing found once, at most one per dungeon, a visible change found with a big moment.
4. The magic candle is the only checkpoint (it was incense): one candle at a time (Dec 14; was up to three); set it down from the pause panel (confirm on a candle; never with Action), on safe ground (no mud, water, webs or enemies near), pick it back up; three respawns a candle (three lengths of wax, burning down one each), then spent; its flame is real and lights the floor; Urnala the witch makes them and gives you one free whenever you visit with none on you, or find candles in the wild; death returns you to it, gear kept, boosts lost, and the map resets: every common enemy back where it began and every boost lying in the map back in place (bosses stay as they are; none comes back within a candle's clear ground of where you wake: `src/player/death-reset.js`); with none down, back to where the area's title card came up.
5. Carry limits: bombs cap at 5 (for now), 1 s cooldown between throws (`BOMB_CD`; panel bombs go dark and refill from the bottom, the phone's Bomb button dims); planks one at a time in both arms, no fighting while holding one (drop it first); no grid, no money: gear is worn, key items are a handful of named things.
5a. Poison, no armour (Dec 14): armour is gone (life 12). The purple poison bar is always on screen and fills very slowly, never annoying (Dec 16: forest air ~110 min to full), by area, wading toxic water and gas, slowed by the better mask (air) and the wading boots (water) (`POIS`, `src/player/poison.js`); full, it eats a point of life every 6 s. Cure kits (found, up to 3 carried, used from the pause panel) empty it; death empties it. A new area or hazard gets its rate in `POIS`; the bot picks up kits it sees and uses one when the bar is full.
6. Fuel: flame drains it, sword uses none; refills drop in fights, canisters at random spots; no gimmick loops.
7. Pickups don't glow (toned like props); no currency, salvage or junk; webs always trap until burnt or cut.
8. Simple over clever. Test every case yourself (every facing, keys and mouse, each weapon) before handing back.

**UI and HUD**
1. 4:3 view on desktop (Dec 14): 16 tiles high, about 21 across, HUD in side panels a gap off the view (`HUD_GAP` 20, the same as between the map and the item grid) (playing, the corner shows only MENU; look, sound and speed live in the pause menu with resume, bestiary and main menu, Dec 14) (on a wide screen or TV, plain black past them: `HUD_W`, `HUDX`, `viewRect`); phone: full-width square, HUD above/below.
2. Everything lives in the side panels, no pack page: left = everything equipped and all stats, top to bottom: life, poison bar, the two weapons (the one in hand in a gold frame, the other dark blue, no backing), fuel (greys out, still full-length, while the sword is in hand), bombs (blue), the magic candle (one at a time, `CND.max` 1: a gold chamberstick with a blue magic flame, lit while set down; in the world it is the same gold chamberstick, melting shorter with each death, no segments; and beside it three little boxes with a gold square for each length of wax left; each death takes one), gear worn, boost bars; right = under the map, the item grid (9 boxes, 3 by 3: cure kits, key items). Pause hands control to the panels (a cursor; the name shows below the view; confirm swaps a weapon, sets a magic candle down or picks a burning one up); phone: the strips above/below.
3. No score, no weapon-progress bar.
4. Every Action arrow stands centred over the thing it works, just above its top (`actTarget`, Dec 14).
4b. Text for big events only (`TXT_BIG`, `showBanner`), below the player, never over the action. The one small exception: a shut way you try says why it won't give (`sayWhy`).
5. Area titles: each area gets a small title card ("Abandoned Village") once you've properly stepped in, shown like big-event text; where it came up is the respawn point when no magic candle is down.
6. Never white (light blue, purple, teal or pale gold). Life bars bright red; boost bars drain in their colour.
7. Every new map gets a title-screen button. Check at 1280×800 and on a phone, CRT on and off, in a capture sheet.
8a. Chunky NES text (Dec 14): every word on screen (what people say, the name under the view, menus, panel labels, the corner toggles, cutscene talk) is the chunky pixel capitals (`tBig`, `src/ui/bitmap-font.js`: the 5x7 face doubled to two-pixel strokes, black outline over the world), never a system font, big enough to read at a glance; NPC lines in a dark boxed bubble (`npcSay`). Panel icons (weapons, bombs, magic candles) drawn big. Review with `tools/capture/recipes/text-npc.json`, `text-menu.json`, `text-ride.json` (+ `-phone`).
8. Minimap shows water and ledges: every map's pools, ponds and flooded floor (deep a step darker, the bog's toxic pools green) and its ledges (cliff faces, a raised floor's drop) in stone grey, as you explore. New kinds of water or ledge go in `mmCol` (`src/render/draw.js`); check with the `minimap-<map>` capture recipes.
8b. One minimap frame (Dec 16): the minimap's box is the same fixed square on every map (`mmB`, `src/core/setup.js`); each map is scaled to fit and centred inside it, black round it, never a frame that grows or shrinks with the map. Check with the `minimap-frame-<map>` capture recipes (+ `-phone`).

**Story and text**
1. Grim and quiet; no relief or celebration (only exception: the INFESTATION CLEARED banner).
2. Mysterious, minimal narrative. Never name the region, Earth or the year; hints only, never confirm.
3. Few words on screen; fresh ideas over tropes; nothing in game text about how it was made.

**Code and push**
1. Edit `src/` and build; never `index.html`. Levels are JSON.
2. Pull the latest main right before building, pushing or republishing.
3. The pieces audit passes; refactors are checked pixel for pixel (`tools/regress`).
4. Capture sheet for visual changes; every case tested by hand for gameplay; a bot run when fighting logic changed.
5. Push to main and the session branch when the checks pass, republish the game page, give the link.
6. No AI traces (see below). Update the bible when a new rule is agreed, dated by the owner's local date.
7. The bot keeps up in the same push: a new enemy gets its `threats()` entry; a new hazard, obstacle or terrain rule in a map gets priced into the bot's paths (`field`/`bfs` costs) or a goal for it (burn it, cross it, avoid it), only once seen; then a short bot run on that map (`bot/run.py`).

- **Code layout:** the game's source is `src/` (about 100 files by subject: `core/`, `render/`, `props/`, `creatures/`, `bosses/`,
  `levels/`, `zones/`, `cart/`, `outdoors/`, `pub/`, `studio/` ...). `python3 build.py` joins them in `src/files.txt` order into
  `index.html` (and its copy `nes.html`), runs `node --check`, and rewrites `MAP.md`. **Never edit `index.html` by hand** (a hook
  blocks it); edit `src/` and build. `src/page.html` holds the markup and styles.
- **Finding things:** look the name up in `MAP.md` (every file and what it declares), then open that file. Files share one scope,
  so order in `src/files.txt` matters for `const`/`let`; a new file goes in the list next to what it uses.
- **Levels are data:** each layout (rooms, doors, stairs, start) is a JSON file in `levels/` (`levels/README.md` has the format);
  the build puts it in where the code says `/*@JSON levels/<file>@*/`. Change a level by editing its JSON, not the code. Keep notes in `_notes`. Regions carry their floor and `out` (outdoors); walls come from `levels/edges.json`.
- **Pieces:** every placeable thing is a piece with one id, used everywhere (file name, studio subject, design bible): `PIECES` in
  `src/pieces.js`, listed in `MAP.md`. Furniture lives in `src/props/furniture/<id>.js` as `piece('<id>',{kind,ft,label,studio,art})`;
  a new furniture type = an `FT` entry, one such file (added to `src/files.txt`) and a studio subject named after the id.
  The piece's `art` is its look (code-drawn today; a sprite can take its place later).
  Wall pieces: `src/props/wall/`, doorway fills: `src/props/doors/`, bugs: `src/creatures/bugs/`. Pieces still drawn by shared code
  (columns, hearths, rubble, the crawler mites, bosses, player) say where in `drawnBy`. Creatures keep the game's own kind names
  (`bug:'slick'`: `m.kind`, studio subject, bestiary save key); don't rename those.
- **Inspect / labels (debug):** in play, `I` pauses and lets the mouse point: hover names a thing, click pins a card (id, file, tile, room,
  studio link); `U` while inspecting turns unlit on/off (full light: no darkness, flame warmth, cold cast, rim or column shading); `K` (or `#labels`) writes every piece's id over it. The owner may refer to things this way ("`pew` @ 34,12 in chapel").
  Code: `src/debug/inspect.js` (`inspItems` lists what's nameable; a new list of world objects gets an `INSP_SRC` line, or `INSP_FX` if it is an effect).
- **Pieces audit (enforced by the build):** `build.py` runs `tools/audit/pieces.js` on L1, the approach, the courtyard and the forest, and fails if a map
  places a list of objects inspect can't name, or a piece has no studio subject (`nostudio:'why'` only when no map places it). After adding or changing a
  studio subject run `node tools/audit/pieces.js --studio` (slow: checks every scene subject finds its example). A new map is added to its `MAPS`.
- **Refactor check:** a change meant to look and play the same is checked pixel for pixel: `HTML='git show HEAD:index.html' node tools/regress/shoot.js before`,
  `node tools/regress/shoot.js after`, `node tools/regress/compare.js before after` (`diffimg.js` shows where), plus a bot run.
- **Screenshots for review: `tools/capture`** (README there). Write a recipe (map, look, window of tiles, rows × columns of set-up code) and send its sheet: fixed scenes, frozen time, every cell the same size and framing, labelled. Don't hand-roll Playwright crops for the owner.
- Verify visual changes with a Playwright screenshot at a desktop viewport (1280x800; desktop is the preferred target, not phone), and gameplay changes with the bot (`bot/run.py`).
- Before showing a visual change, check that it makes physical sense in the 3/4 view: walk the spot from several angles (approach, standing on it, beside it, below it), and look for floating pieces, gaps, overlaps, things drawn on the wrong side of something, and heights that don't match neighbouring walls. Also check how it layers with the player and the flames (in front of / behind, nothing clipping through), that it takes light from nearby flames and torches like the walls do, that its colours sit in the existing palette, and that matching parts (e.g. two flights of the same stair) share one look. Change only what was asked; ask if the request is unclear.
- **New objects and creatures:** always load the `new-piece` skill (`.claude/skills/new-piece/SKILL.md`) before designing or drawing any new or changed object, prop, furniture, wall piece, creature, bug or boss. A `UserPromptSubmit` hook (`.claude/hooks/new-piece-reminder.py`) reminds you when a request sounds like one.
- **Level style rule (mandatory, every new object/decoration):** before designing or drawing anything new, re-read the
  design bible's "Look & sound" section and its "Level 1 style checklist", and look at how existing pieces in the same level
  are drawn in `index.html` (walls, columns, furniture, fireplace). The new piece must match that level's palette, light
  model (`wallLight`/`propTone`, cold cast on non-stone), rim light (`rimLight`), aging (`ageStone`-style grime, chips,
  cracks; furniture worn and muted) and contact shadows, with no hand-rolled shading. Check every item on the checklist
  in a screenshot (dark, near a flame, flame behind it) before showing it; the owner should never have to ask for these.
  Only level 1 exists today; each future level gets its own checklist.
- Studio: `index.html#studio` (or `#studio&subj=chair&anim=idle&ang=90`): empty stage with a subject picker, facing, action, zoom, background, ambient, two movable lights, torch, pause, Save PNG. Use it to check any character, creature or object from every angle and under different light. Subjects are one table, `STUDIO_SUBJECTS` in `index.html` (`key:[label, kind, opts]`); a new piece of furniture is one entry (`furn` with its `FT` name and footprint), wall pieces, doors and fireplaces are `scene` subjects (the studio loads real level 1 and frames the first example); other kinds may need a branch in `studioSubject`. `python3 tools/studio/build.py --list` lists them.
- **Studio review rule (every change to a character, creature or object):** run `python3 tools/studio/build.py <subject> [action] [facing]`. It writes a tiny `tools/studio/build/studio.html` (just the opening subject) and `engine.js` (the game), and says whether the engine changed since the last publish. Publish `studio.html` to the studio artifact, https://claude.ai/artifact/6Ge3iVYzsh9xZMaohkYaNe (as `url`; never a new artifact). Only if it says the engine CHANGED, also pass `files={"engine.js": "tools/studio/build/engine.js"}` (list the artifact's files first), then run `build.py --published` and commit `tools/studio/engine.sha`. Then `open` the artifact. The page is small, so reading it before a publish is cheap.
- **Bot priorities (every map, in order):** 1) stay alive (dodge, break grabs, out of water and mud, bomb when swarmed); 2) the map's goal once seen (the monastery head, Worb's hut, the boss); 3) fight only what's in the way: a boss, anything about to reach it, or something quick closing in (`inWay`, `engage(...,way)`); slow ones further off are walked past, burned only in reach; minor ones (dragonflies) never chased; 4) pickups, chests, doors and stashes it has seen; 5) explore. Level 1's zones are the exception: clearing them is the goal.
- **Bot brain (one for every map, Dec 16):** the bot plays as a player does, the same way on every map (forest, bog, bog tower, abbey, highlands, anything new); no map gets its own routine or route. It knows only what it has seen. It cuts the map into places (a level's rooms and halls as drawn, open ground in blocks of about a screen: `brPlaces`), holds one goal till done or plainly stuck (`brChoose`), walks into each place and looks round it, burns what might hide something, tries every door and ladder, opens chests, talks to people, burns thorn bushes, bombs crumbling stone, and takes a way out to another map only once this side is looked round (`BR_EXIT`; never back the way it came while a boss is alive). A boss once seen is the goal (the bog tower: `towerStep`, its own moves). Staying alive comes first everywhere (`footStep`: mud and pools; `dodge`; `brMeet` decides fight-or-walk-on once per brush). **A new kind of thing in a new region = one candidate in `brCands` + one branch in `brDo`, never a per-map branch.** `bot/run.py` prints the time in each place of every map walked; `{"old":1}` runs the old monastery way to compare. Level 1's old test levels (nests, cart, centipede, swarm) keep the old code.
- Bot source lives in `bot/bot.js`; the build pulls it in (`src/debug/bot-hook.js`), so just rebuild after changing it. **One bot everywhere (owner):**
  fighting is the shared core (`threats()` traits, `dodge`, `bombRule`, `engage`); a new creature gets a `threats()` entry, a new map only its goals. Never a separate fighting branch per map.
- The design bible (tone, systems, bestiary, backlog) is the BUG WIZARD Design Bible doc. Tone rule: no relief/celebration moments.
- The owner prefers brief replies.
- **No AI traces (owner):** the game and repo must not show AI involvement. No co-author, session or "Generated with" lines in commits or PRs; no mention of Claude/AI in code, comments, file names, in-game text or commit messages. Write new comments and commit messages plainly, as the developer would (no "(owner)" / "owner, Dec 11" attributions).
- **Launch checklist (going public):** keep this repo private and publish from a fresh repo with one squashed commit (no history,
  signed as mystictaxi); leave out `CLAUDE.md`, `.claude/` and any notes or tooling meant only for development; ship `release/index.html`
  from `python3 tools/release/build.py` (comments stripped; checks nothing says Claude/Anthropic) rather than `index.html`; host the game
  on our own site or itch.io, not claude.ai links; check the store's AI disclosure rules (Steam asks) before submitting.
- **New maps:** every new map gets a button at the top of the title screen (`#modes` in `src/page.html`, handler in `src/ui/bestiary-ui.js`) so the owner can try it without typing a URL.
- **Auto-push rule (standing permission from the owner):** when a task is done and tests out OK (`node --check`, bot run for
  gameplay, screenshots for visuals), commit and push straight to `main` (as well as the session branch) without asking.
  Don't push if anything fails; say what failed instead. **Every push to main:** republish `index.html` to the game artifact
  "Bug Wizard" (slug `dad93dfe-b15f-4b90-bc5d-e4849e2d3760`, https://claude.ai/artifact/U2Qwcmx2ggKgnEnJVDDgP9; never a new
  artifact) and give the owner the game link in the reply.
- Columns/supports: always placed by `placeSupports` (any builder, any room); follow the rules in the design bible's "Columns and supports" section (square footprints, sized to the room, centred on the room/fireplace axis or their wall gap, never overlapping in 3/4, lit per light, faded tops ; broken columns are off: `BROKEN_COLS=0`).
- **Wall rhythm rule (every wall piece: windows, decor, pilasters):** lay a wall's pieces out against each other, never one at a time. Pilasters are
  centred on the run of wall itself (corner/doorway to corner/doorway), then the windows/decor in each stretch get the same gap between every
  neighbour's visible edge and at the stretch's ends (`evenRow`/`fitN` in `placeDecor`). Check the spacing in a screenshot. The chapel's windows
  follow its walls and ignore the piers (a pier may stand in front of a window). Galleries only: each stretch between pilasters (or corner and
  pilaster) gets one set of three windows, a tile of visible wall between them, the set centred in the stretch. Gallery columns are engaged
  half-columns (fluted, round, half sunk in the wall, half a tile out, `S.eng`/`S.ww`), not flat pilasters.
- Layout rules (hall lengths, wall dressing): `LAYOUT` (`levels/layout-rules.json`), `fitLayout`, `placeDecor`; follow the design bible's "Level layout rules". Hand-placed L1 coordinates go through `L1.map` so they follow a stretch.
- **Proportions (owner):** every prop is sized to the player as drawn (chibi: 31 px tall, 22 across; knee 4, waist 8-9, shoulder 12, eyes 19), not in metres: the bible's "Proportion rule". Body-sized things (beds, coffins, biers, the dead) as long as he is tall and as wide as he is; skeletons in his proportions (`ch`); broader and lower when in doubt. Check with him standing beside it.
- Projection: every prop follows the design bible's "Projection" rule (1:1 oblique, tops at real depth, round things round: `TOP_DEPTH`).
- Furniture: follow the design bible's "Furniture rule" (solid-2 `furn` via `drawFurn`, covered by `withFrontFurn` when just south of the player, burn guards for iron/stone, chairs only with a table and facing it, reuse matching art, add a studio subject).
- On-screen text: big events only (`TXT_BIG`, `showBanner`), and it always shows the same way, below the player and never over the action (`updEvt`); no new text for small happenings.
- Runners (long rugs): follow the design bible's "Runner rule" (`RUNNERS`/`layRunners`; one per grand room from its main door; a room with a runner has no small rugs; scorch, never burn away).
- CRT look is the default (WebGL pass over the game canvas, `retroFx`; tap 'look' or L toggles, `#nocrt` opens without it). Judge art changes both with it and with `#nocrt`.
- **Trees: no holes in the tops, ever** (owner, repeated). A broken tree ends in a jagged splintered top with a crack down the trunk and a branch or two; never a cut disc, ring or hollow seen from above.
- **Forest (owner):** corners always rounded (`FOR_CR`/`G.edgeC`); no two boulders within 14 tiles (no columns of rocks); leaf litter thins out gradually, never a hard edge; nothing that blocks may be undrawn (no invisible colliders); the north wall is bare trunks (no canopy leaves/limbs); no deer; striders stay still until you step in their pond.
- **Level building rules (owner, every level):** the forest's rules are the base for every new level; read the bible's "Level building rules" and
  check a level against it before showing it. Reuse the game's water, algae, mist, ledge rock (`ldgArt`), boulders and ground (recolour, don't
  remake). Ledges jog (never straight) and can be hopped off; a low bank one step above water can be climbed back up. A face stands on the edge
  of its path with the water starting at its foot. Falls only where water above reaches the lip, never out of a path. Shores get stones sunk
  in the water. Nothing glows in the dark unless meant to. Push visual changes straight away with previews attached.
- **Ledges: every stretch of cliff is at least 10 tiles long** (owner); a lip never jogs more rows than its face is tall (no invisible walls). At least 4 clear tiles between one ledge's foot and the next ledge's lip; a lip holds each row at least 3 tiles before stepping again (no notches the player can't fit in). Ledges keep well clear of the forest's south edge and the start (a ledge's foot at least 8 rows above the edge); no face is drawn where its lip, face or foot is under the edge.
