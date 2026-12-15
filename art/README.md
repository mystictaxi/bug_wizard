# Sprite sheets

Hand-editable sheets for creatures that used to be built from parts in code. The build puts each one into the game where the code says
`/*@PNG art/<file>.png@*/` (as a data: URL), and `sprSheet` (`src/creatures/sprite-sheet.js`) reads it back into the grid the lighting uses.

## Painting rules

- Paint only with the key colours (the swatch strip under the last row). Each key colour is one material and one tone: its lit top or its
  shadowed side, at full light. Black is the outline. The game relights every pixel from that: darker away from flames, the side away from
  the light a step down, a warm rim on the black outline toward a flame. So never paint light, rims or shading into the sheet yourself.
- A pixel that is not a key colour is read as the nearest one. Transparent (alpha under 128) is empty.
- Rows are the five drawn facings, top to bottom: S, SE, E, NE, N. SW, W and NW are the game mirroring SE, E and NE.
- Every cell is the same size; the creature's feet stay where they are in the cell (the game anchors the cell, not the drawing).
- Eyes keep their own colour (green #39ff14, or red #ff0830 for the dragonfly) and get the eye glow from the game; don't paint a halo.

## Sheets

| file | creature | cell | columns |
|---|---|---|---|
| `dfly.png` | dragonfly (`src/creatures/bugs/dragonfly.js`) | 40 x 40 | wings level, up, down, bite wind-up, bite strike |
| `sala.png` | giant salamander (`src/creatures/salamander.js`) | 68 x 80 | still, step A, step B, bite wind-up, bite, tail curled right, whip right, tail curled left, whip left |

Each sheet was baked from its old parts model (`node tools/art/bake-sala.js`, `bake-dfly.js`, after `python3 build.py`). Running one again
overwrites any hand edits. Check a sheet in the game with `node tools/capture/capture.js tools/capture/recipes/salamander-sheet.json`.
