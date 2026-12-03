# Sprite sheets

Still furniture (no flame, flies or water moving on it) as a transparent PNG you can redraw by hand.

1. Open `index.html#sprites`. **Download sheet** (the art, 1 px per art pixel), **Download guide** (same size: cell boxes, footprints in orange, names; put it on a layer) and, if you like, **Download layout** (which cell is which).
2. Redraw cells in any editor. Keep each piece inside its cell; the orange box is the floor it stands on.
3. **Load edited sheet** on the same page: every changed cell replaces that piece (all pieces of that kind, size, facing and theme). It is kept in this browser; **Play** to try it. Light, rim light, burns and embers still go on top.
4. To make it part of the game for everyone: `node tools/sprites/bake.js edited.png [layout.json]` writes the changed cells into `index.html`.

The pieces on the sheet are `SPR_CAT` in `index.html`; `node tools/sprites/scan.js` lists what generated levels contain (and which are animated).
`shot.js` / `ingame.js` / `ev.js` are checks (page screenshot; an edited sheet in Level 1). `cap_*` is scratch.
