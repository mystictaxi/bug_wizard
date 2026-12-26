# BUG WIZARD: notes for Claude

Read this only. Details, history and the long checklists are in `docs/rules-detail.md`: open the matching section only when the task touches it (art, levels, enemies, combat, UI, story, bot, tools).

## Hard rules
- No AI traces: no Claude/AI/co-author/session/"Generated with" lines in commits, PRs, code, comments, file names or in-game text. Plain commit messages, no dated or owner attributions.
- Tilt is the default view; all new art and maps must work tilted first. Fixes go in the shared renderer, never per map.
- No hacks or one-off fixes: fix things the general way, so it carries to every map.
- Chibi proportions always (dragons excepted: they are lean): short stubby limbs, never a stretched arm or limb to solve a pose (move the prop toward the body instead); sized to the player (31 art px tall, 22 across, 16 px tile). Every new character, creature or building goes in the studio (`#studio`) beside the player; Gage views it there.
- Every object has an interesting outline that is easy to place at a glance in pixels (a pot, a jug, a goblet). A plain square, or a thing that needs explaining, is not worth drawing.
- Bug and creature legs are 1 px wide. Bug eyes solid pixels.
- Enemy frames: walk = idle, step, idle, other step; attacks 2 frames; no ground shadow (salamander is the template); attached limbs snap between set poses on the same beat, never swing smoothly. One creature template, creature stats in `data/creatures.json`, `threats()` entry in the bot.
- Every boss: ties in the core stones without being fiddly; no hidden or forced order (what it does shows the player what to do); built so its art is cheap to redo (as few body views as possible, turning shown by a shadow, jointed parts that can be painted as one sheet). The green dragon is the model.
- Maps are built on latest main behind their own title-screen button, via hooks and `levels/` JSON; no map-specific branches in shared files; reuse shared terrain templates.
- One light on every map (`flameInk`, `OUT_POOL`): light brightens a surface in proportion and never lays colour on it. The ground keeps its own colour on every map, indoors and out: the torch lays only the flame's faint warmth on it (`OUT_POOL`), so moss stays green and earth brown; never a teal or blue tint on the floor (Gage, Dec 26: the old "teal indoors" rule was a misunderstanding). Black (mortar, outlines, joints, holes) stays black beside any fire. Wall tops take no light on any map, and a passage's side walls never draw over him. A room set to Well lit (the editor's room panel; `"light":"lit"` on a region) has no dark ring or shadows (`src/render/room-light.js`). No per-map strengths, tints or exemptions; never `'lighter'` on a surface, only on the flames themselves.
- Even widths, so everything can be centred: every wall piece, fireplace and piece of decor or furniture is an even number of tiles across (a single one-tile thing, such as a wall torch, chair or barrel, goes in a mirrored pair), and so is every room. The editor makes new rooms even and Check names odd ones.
- Talking is face to face: the talk prompt and Action work only while he faces the character (`talkFacing` in `src/player/act.js`); every new talker uses it.
- Dialogue and cutscenes pause play only: every ambient effect (wind, leaves, mist, dust, rain, embers, music and outdoor sound) keeps running. `ambTick` in `src/core/update.js`; a new ambient effect goes there.
- One system on every map, and the forest's way wins where maps differ: survival rules (`survOn`), mist (`src/fx/forest-mist.js`), torches lit or cold door by door (`tor`), stray bugs outdoors only.
- World art sits on the tile grid (16 px tiles, 8-way runs, rounded organic edges).
- NES palette, nothing white.
- No screenshots, GIFs, previews or bot runs unless Gage asks.

## Code and push
- Edit `src/` and run `python3 build.py`; never edit `index.html`. Levels are JSON.
- Merge latest main before building and before pushing.
- Game-wide in the same push: a system or gameplay change must work the same on every map and mode. Before pushing, check that none of castle, abbey, forest, arena, upgrade room, test hall, studio, editor maps or editor play switches it off, pins its numbers or still uses an old copy; move any that do onto the shared one.
- `python3 tools/check.py --fast` must pass before pushing (full run only if map/terrain changed).
- Push the playable change to main and the session branch first, then republish `index.html` to the artifact "Bug Wizard" (slug `dad93dfe-b15f-4b90-bc5d-e4849e2d3760`, never a new one), give the link; bot work comes after.
- Bot is one brain everywhere: new creature = a `threats()` entry; new terrain/hazard = a candidate in `brCands` + a branch in `brDo`.
- Load the `new-piece` skill before designing any new or changed object, creature or boss.
- Wide freestanding things (buildings, cliffs, landmarks; never rocks or trees) open a see-through circle round him in tilt that leaves a faint ghost and outline; thin things may hide him (`docs/rules-detail.md`, Level and map 16). Editor maps come in through `tools/import-map.py`.
- Wall rhythm rule, studio review rule (`python3 tools/studio/build.py <subject>`, publish to the studio artifact) and node --check step: see `docs/rules-detail.md`.
- Find things via `MAP.md`. Brief replies.
