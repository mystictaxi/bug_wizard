# BUG WIZARD — Design Bible

Snapshot: Nov 29, 2026. The live version is the BUG WIZARD — Design Bible doc.

## Pitch & pillars

Bug Wizard is a top-down survivors-like: a masked wizard-exterminator with a flamethrower clears giant, gross bugs out of an ancient castle keep overrun by an evil infestation.

- **Hook:** the big bugs look insane, and the game is beautiful and atmospheric for the genre, with quiet moments and real exploration.
- **Detective work:** infestations hide under furniture. Reading clues and searching rooms is half the game.
- **The castle is a weapon:** fire spreads, barrels blow, fireplaces scare bugs off, water and chasms shape fights.
- **Authored bosses:** every level ends in a hand-built boss encounter, set against the repeating infestation zones.

**Tone rules**

- No relief moment, ever. Clearing a level gets no lights coming back on and no cheering.
- Bugs are scary and gross, never cute or sympathetic.
- Grim and quiet over loud and celebratory.

## Look & sound

Link to the Past 3/4 oblique pixel art lit like Animal Well: deep blacks, a mostly blue palette, orange for fire, pink for danger.

- **Castle:** big ashlar stone walls of graded heights (chamber, bridge, arena, outer), tall masonry archways, flagstone floors, columns, balconies with stairs, chasms where walls sink into darkness.
- **Lighting:** dark by default. Your torch, the flamethrower, sconces and lit fireplaces light walls, floors and columns dynamically with a warm amber tint.
- **See-through:** walls in front of the player dither away in a soft circle; edges keep their color.
- **Furniture:** old, worn and muted, fitting the palette; nothing overly bright.
- **Fire:** pixel-art flame sprites, the same style for the flamethrower and anything burning.
- **Exterminator:** medieval protective suit, mask, tank on the back, flamethrower; animated like ALttP Link.

**Audio**

- A proximity drone builds as you near an infested room, holds steady inside it until the crack is found, and shifts slowly so it never repeats.
- Combat music: six themes, one per zone.
- Bugs squeal and chitter. Ceiling drips bloop quietly. Footsteps are audible.

## Core loop & controls

Each level is a seeded procedural keep with 6 hidden infestations and one boss. Find the cracks, clear their zones, then face the boss.

1. Explore rooms, follow stray bugs and drone cues.
2. Burn or bomb big furniture to uncover the crack.
3. Survive the zone's swarm script and kill what's left.
4. Restock at the supply area by the exit, then move on.
5. Level boss. The last level holds the biggest, craziest boss.

The seed stays until you beat or abandon the level.

**Controls (phone first)**

- Drag anywhere to move (WASD on keyboard). The flamethrower auto-aims at the nearest visible bug.
- Bottom bar, left to right: Bomb (gold), Detonate (red), Siphon (teal), Burn (orange, hold to fire where you face).
- The sword swings automatically at close range and when you're out of fuel.

**Modes**

- Flamethrower: the main mode and current focus.
- Candlelit: on hold. Hard mode with sword plus magic shield or a long sword, and only a candle for light.
- Watch the bot: the test bot plays a saved seed, or a new one on request.

## Systems

**Covers and search**

- Every crack starts hidden under a big bed, grand table or rug. Each room has 2–3 such objects; only one hides the crack.
- Clues: a few bugs slip out now and then. Decoys leak strays too, and strays crawl under decoys.
- Burning or bombing the cover is the only way to wake a zone. Fire can reveal one by accident.
- A reveal only triggers once the crack is on screen.
- About half the decoys hide loot: bombs, fuel, armor, rarely a siphon or shield rune.
- Rugs are walkable; beds and tables block.

**Infestation zones**

- Script: 8 beats about 10 s apart, opening with a Swarm and ending with a Finale. The middle 6 are drawn from Ring (wasps), Locusts, Brutes, Walls, Grubs and Mixed packs.
- A minimum swarm keeps topping up. Leaving pauses the script; 25 s away resets it.
- Cleanup: kill what's left. Stragglers scatter when 4 or fewer remain for 14 s.
- Planned: each zone debuts a new bug variety in its finale.

**Resources**

- Fuel drives the flamethrower. 8 bombs. 2 siphons per run, returned when their zone clears.
- The supply area refills fuel, armor and bombs without limit. Crates level the flamethrower and add bombs.

**Hazards and help**

- Spores eat armor (siphons neutralize them). Acid eats armor and boils into fumes. Slick slime is ice; sticky slime glues.
- The fireproof cloak ignores fire for about 4 s, then burns; it cools in about 3 s.
- Lit fireplaces scare crawling bugs off.
- Survivors follow you to the exit; centipedes hunt them first.
- Shield runes give 12 s of invulnerability. Rainbow bugs heal you fully.

## Bestiary

Fifteen bug types are in the game. See the bestiary sprite sheet.

| Bug | Class | What it does |
| --- | --- | --- |
| Slick mite | Small | Common mite; leaves slick ice slime |
| Big mite | Small | Tougher mite; wide slick puddle, may drop fuel |
| Sticky grub | Small | Glue slime that slows and sticks you |
| Slug | Small | Slow; glue slime trail |
| Fume tick | Small | Bursts into fumes when it dies |
| Pill bug | Small | Curls when hit, rolls through everything |
| Millipede | Small | Climbs walls; immune until it drops back down |
| Ember moth | Small | Drawn to light; bursts into flame |
| Locust | Event | Swarms that sweep across the room |
| Wasp | Event | Ring that spirals in, then circles and dives |
| Rhino beetle | Big | Charges in straight lines |
| Centipede | Big | Cages you with its body, hunts survivors |
| Daddy long legs | Big | Lives in webs, spits webs that freeze you |
| Skull beetle | Big | Telegraphs a line, then strikes along it |
| Bombardier | Big | Sprays a cone of toxic fumes |

Fleas exist in the code but are switched off.

## Bosses & levels

Every level ends with its own authored boss. The final level has the biggest, craziest one.

- **Today:** one zone per level hides a "Big One" (giant rhino beetle or centipede) that must die to clear it.
- **Direction:** bosses become set-piece encounters in their own arena, using the castle (traps, fire walls, chandeliers, barrels) instead of pure damage.
- **Lineup:** to decide. Candidates: rhino beetle, centipede, one new boss, then the final boss.

**Pacing targets**

| Part | Time |
| --- | --- |
| Zones: search, reveal, clear | 10–15 min |
| Boss encounter | 5–8 min |
| Whole level | 15–25 min |
| Final level | about 30 min |

For reference, a Vampire Survivors stage runs 30 minutes, scripted minute by minute.

## Tech & tooling

The whole game is one self-contained HTML file: canvas 2D, WebAudio and no dependencies.

- **Repo:** github.com/mystictaxi/bug_wizard (`index.html` + `bot/`).
- **Live build:** the Wizard Exterminator Prototype artifact. Its title still says Wizard Exterminator.
- **Debug hooks:** open the game with `#dbg` for the `DBG` helpers (gen seed, teleports, spawns).
- **Test bot:** embedded in the game (`window.startBot`, reading `window.__ENV`). It plays full levels: searches covers, siphons, kites, bombs, resupplies, escorts survivors.
- **Harness:** `bot/mkbot.py` builds a headless copy and `bot/run.py <seed> <minutes>` runs a level fast in Chromium, logging clears, deaths and damage sources.

Latest bot results: about 6 of 9 seeds won before covers. Since covers, some zones stall in cleanup and never close.

## Backlog

Top priority is the zone stall: some zones never finish, which blocks full-level testing.

**Now**

- [ ] Fix zones that never close (about 100 bugs linger forever in cleanup)
- [ ] Rename the game to Bug Wizard in the title, start screen and artifact name
- [ ] Update the in-game rules text: wasps, 8 bombs, covers, Burn button

**Next**

- [ ] New bug debut in each zone's finale; start levels with a small base roster
- [ ] Pick the boss lineup and design the first authored boss encounter
- [ ] Boss arena traps: chandelier pin, barrel lines, fire walls
- [ ] Grim level-clear moment (silence, lingering presence, tally)

**Later**

- [ ] Upgrade picks (choose 1 of 3) after zones or crates
- [ ] Rooms with a payoff and a cost (fuel caches, survivors, tougher nests)
- [ ] New bug species: a bloated burster, a mantis that blocks flame
- [ ] Candlelit mode balance (fewer bugs, cheaper candle hits)
- [ ] Castle environments beyond the keep (gardens, flooded dungeon)
- [ ] Co-op

**Known issues**

- [ ] A dotted circle shows around the player near the start area
- [ ] Bot gets stuck now and then around closets, stairs and platforms
- [ ] Wasp sprite reads very small
