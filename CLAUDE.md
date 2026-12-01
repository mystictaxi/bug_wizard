# BUG WIZARD: notes for Claude

- Game = `index.html`, one big minified-style script. Edit with exact-string replacements; after edits run
  `node --check` on the extracted script: `python3 -c "import re;s=open('index.html').read();open('/tmp/g.js','w').write(re.findall(r'<script>(.*?)</script>',s,re.S)[-1])" && node --check /tmp/g.js`
- Verify visual changes with a Playwright screenshot at a desktop viewport (1280x800; desktop is the preferred target, not phone), and gameplay changes with the bot (`bot/run.py`).
- Before showing a visual change, check that it makes physical sense in the 3/4 view: walk the spot from several angles (approach, standing on it, beside it, below it), and look for floating pieces, gaps, overlaps, things drawn on the wrong side of something, and heights that don't match neighbouring walls. Also check how it layers with the player and the flames (in front of / behind, nothing clipping through), that it takes light from nearby flames and torches like the walls do, that its colours sit in the existing palette, and that matching parts (e.g. two flights of the same stair) share one look. Change only what was asked; ask if the request is unclear.
- Bot source lives in `bot/bot.js`; always re-embed with `bot/embed.py` after changing it.
- The design bible (tone, systems, bestiary, backlog) is the BUG WIZARD Design Bible doc. Tone rule: no relief/celebration moments.
- The owner prefers brief replies.
- Columns/supports: always placed by `placeSupports` (any builder, any room); follow the rules in the design bible's "Columns and supports" section (square footprints, sized to the room, centred on the room/fireplace axis or their wall gap, never overlapping in 3/4, lit per light, faded tops ; broken columns are off: `BROKEN_COLS=0`).
- Layout rules (hall lengths, wall dressing): `LAYOUT`, `fitLayout`, `placeDecor`; follow the design bible's "Level layout rules". Hand-placed L1 coordinates go through `L1.map` so they follow a stretch.
- Projection: every prop follows the design bible's "Projection" rule (1:1 oblique, tops at real depth, round things round: `TOP_DEPTH`).
