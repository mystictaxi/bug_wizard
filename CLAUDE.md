# BUG WIZARD: notes for Claude

- Game = `index.html`, one big minified-style script. Edit with exact-string replacements; after edits run
  `node --check` on the extracted script: `python3 -c "import re;s=open('index.html').read();open('/tmp/g.js','w').write(re.findall(r'<script>(.*?)</script>',s,re.S)[-1])" && node --check /tmp/g.js`
- Verify visual changes with a Playwright screenshot at a desktop viewport (1280x800; desktop is the preferred target, not phone), and gameplay changes with the bot (`bot/run.py`).
- Bot source lives in `bot/bot.js`; always re-embed with `bot/embed.py` after changing it.
- The design bible (tone, systems, bestiary, backlog) is the BUG WIZARD Design Bible doc. Tone rule: no relief/celebration moments.
- The owner prefers brief replies.
