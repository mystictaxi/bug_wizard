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
| `roll.png` | eyeball roller (`src/creatures/eye-roller.js`) | 44 x 40 | staring, eye shut, roll 1, 2, 3 (eye red #ff0830) |
| `mount.png` | beetle mount (`src/creatures/beetle-mount.js`) | 80 x 84 | still, step, other step, pincers open, snapped shut (the pincers' roots key #130c0a, a near twin of the shell's shadow) |
| `wiz.png` | the wizard, the new player on trial (`src/player/wizard.js`), 8 rows: E, SE, S, SW, W, NW, N, NE, none mirrored (the torch stays in his left hand) | 64 x 56 | idle; walk 1-8 (the exterminator's foot lifts, bob and hem); cast wind-up, cast; sword out (torch in the pack's ring); sword-out walk 1-8. The last column is him looking up, standing (`python3 tools/art/draft-wizard-look.py`, run after draft-wizard.py; `wiz-bare.png` has it last too). The sword itself is the exterminator's blade, drawn by the game. The orange ball (#d06a50) is the torch: the game puts its flame and its light wherever those pixels are in a frame. Drafted by `python3 tools/art/draft-wizard.py` from Gage's drawing `wizard-design.png` |
| `wiz-pipe.png` | the wizard sitting with his pipe (`src/player/pipe.js`), one row, facing us; the pipe's ember is #b8401c | 64 x 56 | pipe at his mouth, breathing out; the same two without the torch. Drafted by `python3 tools/art/draft-wizard-pipe.py` |
| `ghop.png` | grasshopper (`src/creatures/bugs/grasshopper.js`) | 48 x 40 | idle, step, other step, crouch, leap; then the same five for the small one |

Each sheet was baked from its old parts model (`node tools/art/bake-sala.js`, `bake-dfly.js`, or `node tools/art/bake.js roll|mount|ghop`, after `python3 build.py`; `bake.js <name> --check` compares a sheet with the code cell for cell).
The grasshopper's sheet is its finished pixels, not a lit grid: the game tints its key colours (`ghopTone`), so paint it only in its six swatch colours. Running one again
overwrites any hand edits. Check a sheet in the game with `node tools/capture/capture.js tools/capture/recipes/salamander-sheet.json`.
