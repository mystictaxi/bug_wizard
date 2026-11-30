# BUG WIZARD: notes for Claude

- Game = `index.html`, one big minified-style script. Edit with exact-string replacements; after edits run
  `node --check` on the extracted script: `python3 -c "import re;s=open('index.html').read();open('/tmp/g.js','w').write(re.findall(r'<script>(.*?)</script>',s,re.S)[-1])" && node --check /tmp/g.js`
- Verify visual changes with a Playwright screenshot at a desktop viewport (1280x800; desktop is the preferred target, not phone), and gameplay changes with the bot (`bot/run.py`).
- Before showing a visual change, check that it makes physical sense in the 3/4 view: walk the spot from several angles (approach, standing on it, beside it, below it), and look for floating pieces, gaps, overlaps, things drawn on the wrong side of something, and heights that don't match neighbouring walls. Change only what was asked; ask if the request is unclear.
- Bot source lives in `bot/bot.js`; always re-embed with `bot/embed.py` after changing it.
- The design bible (tone, systems, bestiary, backlog) is the BUG WIZARD Design Bible doc. Tone rule: no relief/celebration moments.
- The owner prefers brief replies.
