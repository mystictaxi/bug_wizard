# BUG WIZARD

Top-down survivors-like: a masked exterminator burns giant bugs out of a dark castle keep.
The game ships as one self-contained file, `index.html` (canvas 2D + WebAudio, no dependencies). Open it in a browser.
It is built from `src/` with `python3 build.py`; don't edit `index.html` by hand. `MAP.md` lists every source file and what it declares.

- `index.html#dbg` enables the `DBG` debug helpers (seed gen, teleports, spawns).
- `index.html#l1` loads the authored Level 1 ground floor instead of the seeded procedural keep: one hidden crack per wing (kitchen, guardroom, servants' hall, chapel) under a bed/table/rug, decoy covers with loot in every search room, spiders in webs, strays, crates and swarm events. Clearing all four wings opens the great hall's two spoke doors; burn an egg sac inside to wake the centipede boss (the hall seals behind you and tops you up to the boss-test kit). Killing it opens the barricaded front doors to the entrance hall; the level stays playable afterwards. For a bot run on it, set `window.L1FORCE=1` before `DBG.gen(seed)`. The layout is data: `levels/level1.json` (see `levels/README.md`).
- In play, `I` inspects (pause, hover/click anything to see its piece id, file and room; `U` there turns unlit on, to see everything at full light) and `K` labels every piece on screen (`#labels` in the link turns it on).
- "Watch the bot" on the start screen lets the built-in test bot play a level.

## Test bot

The bot's source is `bot/bot.js`. The build pulls it into `index.html` (inside `window.startBot`, via `src/debug/bot-hook.js`) and reads the game through `window.__ENV`.

```
pip install playwright && playwright install chromium
python3 build.py                # after editing src/ or bot/bot.js: rebuild index.html
python3 bot/mkbot.py            # build bot/headless.html (headless stepping + damage logging)
python3 bot/run.py 7 30         # play seed 7 for up to 30 game minutes, fast
python3 bot/dmg.py '<DMG json>' # map damage sources printed by run.py to code
python3 bot/l1walk.py           # walk test for the #l1 map: every wing, rim loop, both great-hall ways, every blocker
```

`run.py` prints progress lines (zones cleared, hp, armor, fuel, mode), the bot's event log, and damage sources.
