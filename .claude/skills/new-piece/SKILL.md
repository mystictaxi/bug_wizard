---
name: new-piece
description: Required procedure for creating or redesigning any object, prop, furniture, decoration, wall piece, creature, bug, enemy or boss in BUG WIZARD. Load before designing or drawing anything new, and before changing how an existing piece or creature looks.
---

# New object or creature: build it by the design bible

Do every step, in order. Don't draw anything until steps 1 and 2 are done.

## 1. Read the rules (every time, not from memory)
Read the live design bible (https://claude.ai/artifact/MEEKwCREYSZ6uGy1sLmz2U). If you can't reach it, read the mirror
`docs/BUG WIZARD - Design Bible.md` and say it may be behind. Always read:
- **Look & sound**, in full: light model, rim light, projection, scale table, depth rule, spill rule.
- **Level 1 style checklist** (or the checklist for the level the piece is in).
- Tone rules (no relief or celebration; creatures are menacing, never cute).

Then read the sections for the kind of piece:
- **Furniture/props:** Proportion rule, Furniture rule, Runner rule (rugs), Projection.
- **Wall pieces (windows, decor, pilasters, columns):** Columns and supports, Level layout rules, plus the wall rhythm rule in CLAUDE.md.
- **Creatures:** Bestiary (size against the player, class, behaviour), Enemy readability, and Bosses & levels for bosses.

## 2. Study what is already there
Find the closest existing pieces in `src/` (look them up in `MAP.md`) (for objects: walls, columns, furniture, fireplace; for creatures: one of the
same class) and match their palette, pixel scale, outline weight, `wallLight`/`propTone`, `rimLight`, aging and contact shadow.
Reuse matching art. Never hand-roll shading.

## 3. Build it
- Furniture: solid-2 `furn` with an `FT` id drawn by `drawFurn`. Use `withFrontFurn`, burn guards for iron/stone, and chairs only with a table, facing it.
- Columns: `placeSupports` only. Wall dressing: `placeDecor` (`evenRow`/`fitN`). L1 coordinates go through `L1.map`.
- Things on the ground go in `depthQueue` at their own row.
- Size it by the bible's **Proportion rule**: against the player as drawn (a chibi, 31 px to the hood's point, 22 px across), by his landmarks (knee 4, waist 8-9, shoulder 12, eyes 19), not in metres. Body-sized things are as long as he is tall and as wide as he is; the dead get his big skull and short limbs; when in doubt, broader and lower. Round tops are round (`TOP_DEPTH`).
- Add a `STUDIO_SUBJECTS` entry (and a `studioSubject` branch if the kind needs one).
- Register it as a piece (`piece('<id>',{...})`) and give its list an `INSP_SRC` line in `src/debug/inspect.js` so `I`/`K` name it.
  `python3 build.py` fails (pieces audit) until both are done; run `node tools/audit/pieces.js --studio` after adding the studio subject.
- Run the `node --check` step from CLAUDE.md.

## 4. Check before showing
- In the studio (`index.html#studio&subj=<key>`), at 1280x800, take screenshots in the dark, beside a flame, and with the flame behind it, from several facings.
- In game, look at it from several angles: approaching, standing on it, beside it, below it. Look for floating pieces, gaps, seams and layering mistakes with the player and flames.
- Go through every checklist item (palette, light, rim light, age, grounding, consistency, reads at its size) and fix any that fail.
- Proportions: a screenshot with the player beside, behind and in front of it; its heights and widths match his landmarks (Proportion rule).
- Creatures: also check the bot (`bot/run.py`) if behaviour changed.

## 5. Publish the studio
Follow the studio review rule in CLAUDE.md (`python3 tools/studio/build.py <subject> ...`, then publish to the existing studio artifact).

In your reply, list which bible sections you followed and confirm the checklist passed. Keep it brief.
