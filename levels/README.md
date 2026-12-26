# Levels

Each level's layout is a JSON file here. `python3 build.py` puts each one into the game where the code says `/*@JSON levels/<file>@*/`,
so editing a file and rebuilding changes the level. Keys starting with `_` (like `_notes`) are notes for people and never reach the game.
This is the format the level editor will read and write (`levelIn` in `src/levels/level-format.js` hands it to the builder).

| file | what | in the code |
|---|---|---|
| `level1.json` | Level 1, the castle ground floor (the main game) | `L1MAIN` |
| `level1-approach.json` | outside the castle up to the great doors (played once) | `L1AP` |
| `forest.json` | the forest test: old trees under the moon, ringed by a treeline (`#forest`) | `L1FO` |
| `crags.json` | the crags test: the forest's rules on rocky terraces that wind down to a deep pond, with their own art (`#crags`) | `L1CG` |
| `crypt.json` | the flooded crypt test: a maze of narrow flooded passages, new for each seed (`#crypt`; `cryptLayout` carves its area and writes the regions back) | `L1CR` |
| `level1-swarm.json` | the swarm test room | `L1SW` |
| `pub.json` | the pub, the opening scene (`#pub`) | `L1PUB` |
| `studio-boards.json` | a plain room the studio stands the board wall in (`STUDIO_ROOMS`); not a map of the game | `STUDIO_ROOMS` |
| `studio-stage.json` | the studio's bare stage, one empty room (`STUDIO_ROOMS`); not a map of the game | `STUDIO_ROOMS` |
| `edges.json` | what stands at a floor's edge (wall, later treeline, bank) and how tall, by what it touches; any level | `EDGES` |
| `layout-rules.json` | hall lengths and wall dressing for every builder (design bible: Level layout rules) | `LAYOUT` |

## A level file

Coordinates are tiles, `x` east and `y` south, from the map's top-left corner. Rectangles are `[x, y, w, h]`.

- `W`, `H`: the map's size in tiles.
- `start`: where the player starts `[x, y]`; `supply`: where the supply camp stands.
- `regions`: one entry per room (indoors) or area (outdoors): `{id, name, kind, grade, role, wing, rot, out, floor, rects}`
  - `id` a short name used everywhere (messages, the inspect card); `name` what it's called on screen
  - `kind` `room` or `hall`; `grade` the wall height (`chamber`, `bridge`, `arena`, `outer`)
  - `role` what the builder fills it with (`entry`, `arena`, `connector`, `quiet`, `search`, `approach`, ...)
  - `wing` which wing it belongs to (`hub`, `center`, `kitchen`, `household`, `guard`, `chapel`, `rim`, ...)
  - `rot` how far the infestation has rotted it: 0 none to 3 the heart
  - `out` 1 for outdoors (the moon lights it; walls and void nearest to it count as outside too); left out, indoors. One map can mix both
  - `floor` its floor pattern: `flag`, `run`, `brick`, `dirt`, `plank`, `drain`, `checker`, `tile`, `cobble`, `inlaid`, `nave`, `turf`,
    `path`, and the forest's `litter` (fallen leaves), `mud`, `water` (shallow) (`FLOORK`); the forest's grounds meet others raggedly, never on a tile's straight edge; left out, chambers get flagstones and the rest laid stone. Each pattern picks its own tile variants (cracks, wear), so painting it is enough
  - `light` `lit`: well lit from wall to wall. `sanctuary` 1: he puts his sword and staff away on the way in and takes them out on the way out, and no enemy goes in or spawns there (`src/player/sanctuary.js`)
  - `rects` the floor, as one or more rectangles (overlapping ones make L-shapes and octagons)
  - `algae` (the crypt) `full`: scummed over from wall to wall; `edge`: a ragged fringe along the walls. The crypt's whole floor is ankle-deep water
- `deep` (the crypt): knee-deep sinks, `[[x, y, w, h], ...]`; none placed today (owner took them out, Dec 10), still read if listed
- `ground`: floor painted over the regions, `[floor, x, y, w, h]`, applied in order (the last on top): a path across a lawn, a checker patch in a hall
- `doors`: `[x, y, width, horizontal, state, message]`. `horizontal` is 1 for a door in a north/south wall. `state`: `open`, `arch`,
  `barred`, `barricade`, `sealed`, `spores`, `front`, `gate`; `message` optionally replaces the line shown when you bump into it.
  A wooden door hung in the arch (the door template, `wdPlace`): `wood` (Action opens it), `locked` (rattles, says "Locked."; burn it),
  `iron` (bound in iron, barred on its north side: won't burn and says so; opens from the north). Horizontal doorways only.
  Optional 7th entry, options: `{"flat": 1}` makes a flat-topped doorway (a lintel, no arch). `{"low": 1}` makes a low doorway, about half as high (2.6 tiles, still head room), arched or flat. A door hung in a doorway takes its shape: as tall as the opening, arched or flat.
- `stairs`: `[x, y, w, h, direction, state]` (`up`/`down`; `sealed`, `spores`).
- `grand`: the grand stairs beside the great hall (platforms, flights, banisters, landings); see `_notes`.
- `piles`: furniture piled against a door: `[door x, door y, [[x, y, length], ...]]`.
- `drop`: drops to a floor far below (none today).
- `grow`, `edge` (level 1): how nest-room candidates grow for the swarm: `[id, wider, taller]`, or `[id, side, tiles]` for a wall moved out.
- `walls` (optional): the map's kind of inside wall, a key of `WALL_KIND` (`src/props/wall/board_wall.js`): `boards`, an old wooden house's; left out, the castle's stone.
- `bar`, `frontH` (approach): an invisible fence keeping you to the middle, and the height of the castle's front wall.

- `paint` (maps made in the map editor, `#editor`): the forest is laid out from painted areas instead of one rectangle (`src/outdoors/painted.js`):
  `z` the areas, one letter a tile over the whole map, run-length coded (`.` the wood's wall, `w` woods, `c` clearing, `p` pond; `w12` is twelve woods tiles),
  `lines` `[{k, p}]` a `trail` or `stream` drawn through the points `p` (tile centres), `seed` the fill's seed (the same map fills the same way every time).
  `fill` the trees, boulders and bones the last fill laid (written by the editor): they stay put while the map is painted, and new ones come only on newly painted woods. Leave it out to have the map laid out afresh from its seed.
  `edits` the editor's hand edits, applied after the fill: `del` `[[k, x, y], ...]` takes out the tree (`t`) or boulder (`r`) the fill laid there, `add` `[{k, x, y, v}, ...]` puts one in (`v` its look).
  `play.swarm` `[{x, y, z}]` swarm nests, their backs to the north; `z` 0 to 2, how hard they fight (`src/outdoors/painted-nest.js`).
  `play.boss` `[{x, y, w, h, k, m}]` boss triggers: stepping on these tiles brings on the boss `k` once, with Worb walked to his mark `m` `{x, y}` first (`src/bosses/boss-intro.js`).
  The editor's Export gives the whole file; its forest region is the map less 6 tiles of wall all round.
- `paint.inn` (maps made as New map indoors): an interior instead of a forest. `src/world/interior.js` turns it into regions, doors and pieces and says what each field holds;
  the room tiles are the painted layer `L.rm` (room number, 1 up). `rooms` and halls, `doors` (a `to` and `at` on an outer one lead to another map), `stairs` (`a` the foot, `b` the head),
  `things` (furniture and wall pieces, `lit` 0 cold; `fill` 1 put in by Furnish), `cols` (columns). A `rug` thing has a `pat`: `madder`, `oxblood`, `wine`, or the `id` of a pattern in `paint.assets.rugs` `[{id, name, img}]` (a small picture that repeats, loaded in the editor). `age`, `cob` and `flood` are the map's, and a room can have its own; a room's `light` and `sanctuary` are a region's.
  `floors` are bands stacked down the map, `fh` tiles each with 12 of rock between, joined only by stairs. Furnish lays rooms out by their `use` (`src/world/interior-furnish.js`). `look` 1 gives the map the lights switch (U, `src/ui/lights-switch.js`).

Walls aren't listed either: every tile next to a region's floor is an edge, and `edges.json` says what stands there.

Furniture, decorations, columns and nests aren't listed: the builder lays them out by the room's `role` and the design bible's rules
(`placeSupports`, `placeDecor`, `layRunners`). Moving a room or a door is enough; they follow.

After editing a level, rebuild, then check it plays: `python3 bot/l1walk.py` (walks every wing and blocker) and a bot run.

## maps/ (maps made in the map editor)
Each `maps/<name>/` is a map handed in from the editor: `map.json` with its pictures beside it as PNG files. Take one in with
`python3 tools/import-map.py <project folder | zip | map.json>`: it copies it here, builds (build.py puts it in with its own title
button, src/ui/play-maps.js) and checks it (tools/check/maps.js, then check.py --fast). Nothing else is edited by hand.
