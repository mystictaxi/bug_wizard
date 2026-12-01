# BUG WIZARD — Backlog

Sources: the Design Bible's Backlog section and the "Standing out on Steam" Build Checklist (both as of 2026-12-01).
Ticked against `index.html` and the git log on 2026-12-01. Notes in *italics* say what exists for items that are only partly done.

## Design bible

Top priority is the zone stall: some zones never finish, which blocks full-level testing.

**Now**

- [ ] Fix zones that never close (about 100 bugs linger forever in cleanup)
  *Partial: a zone in cleanup with ≤4 bugs left for 14 s now force-clears ("THE STRAGGLERS SCATTER"); large lingering groups are not handled.*
- [ ] Rename the game to Bug Wizard in the title, start screen and artifact name
  *Ticked in the design bible, but `<title>` still reads "Wizard Exterminator Prototype" and the start screen h1 "Wizard Exterminator".*
- [ ] Update the in-game rules text: wasps, 8 bombs, covers, Burn button
  *The start screen has no rules text at all.*

**Next**

- [ ] New bug debut in each zone's finale; start levels with a small base roster
- [ ] Pick the boss lineup and design the first authored boss encounter
  *Partial: Level 1 centipede encounter is built (great hall, egg sacs, chandeliers, cracked armour, rage, death charge); later bosses still undecided.*
- [ ] Mask and suit upgrade: zone-part drops, spore soft gate on the boss lair, upgrade at the supply station, per-level exterminator look
  *Only the gas-masked look and an armor upgrade drop exist.*
- [ ] Research meta-progression at the supply station (small first set of unlocks)
- [ ] Contracts: replay beaten levels with modifiers
- [ ] Boss arena traps: chandelier pin, barrel lines, fire walls
  *Partial: chandelier drops (crack armour, stun, damage) are in; explosive barrels exist in levels but not as boss-arena lines; no fire walls.*
- [ ] Grim level-clear moment (silence, lingering presence, tally)
  *Level 1 stays playable after the boss dies; no clear moment yet.*

**Later**

- [ ] Upgrade picks (choose 1 of 3) after zones or crates
- [ ] Rooms with a payoff and a cost (fuel caches, survivors, tougher nests)
- [ ] New bug species: a bloated burster, a mantis that blocks flame
- [ ] Candlelit mode balance (fewer bugs, cheaper candle hits)
- [ ] Castle environments beyond the keep (gardens, flooded dungeon)
- [ ] Co-op

**Known issues**

- [ ] A dotted circle shows around the player near the start area
  *Still there: the starting salt ring (`salt`, 9 s life) is drawn as a dashed circle.*
- [ ] Bot gets stuck now and then around closets, stairs and platforms
- [ ] Wasp sprite reads very small

## Steam build checklist

**Story and structure**

- [x] One playable character — the masked exterminator, no roster of unlocks
- [ ] Light story: an ancient castle overrun by an evil infestation; you've been called to stop it
- [ ] Path to the heart of the infestation, where you figure out how to end it
- [ ] Castle split into distinct areas: the keep, the gardens, the flooded dungeon, more to come
- [ ] Each area has its own bugs, its own hidden queen and its own bit of lore
- [ ] Story told in fragments through the environment, not cutscenes
- [ ] Small mystery: who called you, and what's at the heart of the castle

**Big bugs (the hook)**

- [ ] Big bugs look insane — this is the main selling point
- [ ] Each queen gets a set-piece reveal (bursting from a wall, uncoiling across the room)
  *Partial: the Level 1 centipede climbs out of a jagged floor crack.*
- [ ] Unforgettable silhouettes; bugs read by silhouette and motion, not color
- [ ] Animation sells it: many legs moving independently, twitchy, unnatural motion
- [ ] Wet slime sheen catching the rim light
- [ ] Scary and gross, never sympathetic

**Exploration and quiet moments**

- [x] Pacing loop: explore → find the threat → erupt → quiet again
- [ ] Crack-hunting is the tense quiet phase: scratching in walls, falling dust, a leg poking through
- [ ] Hand-built rooms with memorable landmarks (collapsed chapel, drowned throne room, overgrown greenhouse)
- [ ] Environmental storytelling: husks, eggs on the ceiling, knights cocooned in silk
  *Partial: corner webs hold cocoons and skeletons; skeletons lie in varied poses; rotting feast in the great hall.*
- [ ] Small secrets: hidden rooms, notes from those who failed before, shrines with buffs
- [ ] Clearing a zone changes it: lights return, swarm sound stops, music comes back
- [ ] Some rooms are just beautiful and safe (moonlit garden, harmless fireflies)

**Atmosphere, art and sound**

- [x] Link to the Past 3/4 view castle with full elevation, tall cathedral walls, columns, stairs
- [x] Animal Well-style lighting: deep blacks, mostly blue, rim light only where light hits
- [ ] Crisp pixel art, no dither; pixel-art fire
- [ ] Tense, dark, quiet castle that erupts — contrast with noisy genre peers
- [ ] Sound is half the horror: skittering, clicking, chitin scraping stone

**Standing out on Steam**

- [ ] Trailer opens on a big bug reveal
- [ ] Capsule art: tiny exterminator lit by his own flame, something huge in the dark
- [ ] Lead marketing with the castle, the lighting and the bugs — not "wizard" or "swarm"
- [ ] Find one memeable, clippable moment (a bug behavior, how the exterminator moves)
- [ ] Price and polish that beat expectations

**Later: co-op**

- [ ] Ship a strong single-player game first
- [ ] Add co-op after: a second exterminator joins the job

**Name**

- [x] Pick a final name — avoiding "swarm" and "vermin"; Insectar or a castle name are front-runners
  *Picked: Bug Wizard.*
