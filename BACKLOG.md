# POISON WORLD backlog (working copy)

The design bible's Backlog section is the master list. This file tracks the work in the repo as it goes.

## Pub opening and encounters (`#pub`)

The game's first scene and first encounter, behind `#pub` while it settles. The bot, `#l1`, the swarm room and procedural mode never start it.

Done
- The pub (`L1PUB`): one plank-floored room with a low hearth, a counter, tables, two drinkers with their backs to us, and candles that light the room. The door leads out to the approach (then Level 1); hp carries over. Nothing crawls in here.
- Joryn sits unmasked, smoking a pipe, with his respirator and tank on the table. A local walks over from the counter and talks to him. At the end he masks up, stands and walks out.
- Talk box (`#talk` canvas):
  - Black bar across the bottom, 5x7 all-caps bitmap font, one light colour, a 1-px rule, a framed low-res portrait.
  - Text types out; a tap finishes the line, the next tap moves on. Shows PRESS ANY KEY (PC) or TAP (phone).
  - The strike button is always there (X on PC). Skip with Esc or the SKIP control.
- Dialogue: one data block (`TALK`) with a tense flag per line and a temper per speaker. Every line is a marked `[PH]` placeholder until it is written.
- Encounter (the talk is full screen: their portrait, standing, waist up, lit by the candles and the hearth's rim, against the room's nearest wall with a dithered vignette; Joryn small in the box):
  - Their attack can come any time, mid-sentence too. It builds first (their pulse climbs), then the hand drifts to the knife (pulse flat), a pink glint, the swing: block in the window.
  - A block at nothing (or too early) leaves him open: they may lunge at once, unblockable, from the harsh deck (`decks.opened`).
  - Bluffs: a nervous hand that never strikes. Block at one = block at nothing; strike at one = he started it (they can block). Leaving it alone builds Intuition.
  - A good block: sparks, maybe a disarm, then a counter (ATTACK flashes). Striking while the hand is still drifting (read it, got there first) draws the strong deck (`decks.caught`).
  - ATTACK (X) any time: a first-person sword swing; they may block. Every landed blow is a card draw: MISS, GRAZE, WOUND, FATAL (decks in `ENC.decks`).
  - After an exchange: TALK, THREATEN (with the upper hand: beg and bargain, turn helpful, or defy), LEAVE (they may go for him as he gets up).
  - Their nameplate (top left of the portrait): name and their pulse. Intuition clears its noise and lag and tells a real build-up from a bluff.
  - Losing: he wakes slumped by the door, hurt, and something has been taken (placeholder entry in `bw_stats.taken`). No cocoon rooms.
  - Killing the local is allowed; the scene then ends.
- Stats: Intimidation, Ruthlessness, Composure, Intuition (starts at 0), kills and masks. Earned by actions, saved in `bw_stats`, never reset on death; `#wipestats` clears them. Every tunable lives in `ENC`.
- `#dbg`: stats and odds line, R replays the scene, H forces the local's temper high (`#hot` does the same). `PUBDBG` has start/hot/stats/state/act/step.
- Studio subjects: `pubjoryn`, `pubslump`, `publocal`, `pubdrinker`, `pubkit`.

To do
- Write the real lines (every `[PH]`) and name the thing that gets taken.
- Make the pub the real start once it is signed off (today it is `#pub` only).
- Phone: check the block timing feels fair with touch latency.
- A setup screen before the Intro: the player places Joryn's starting stats (Intimidation, Ruthlessness, Composure, Intuition).
- Call it out (CALL IT, C): right on a real tell, an insult otherwise. Outcome of a right call still to decide.
- Phone: fill the black band above the portrait (extend the wall up).

Flags for the bible
- Dialogue look: the bible says a small low-res portrait in a thin frame; the talk is now a full-screen portrait with Joryn small in the box. Update the bible's section.
- Text colour: the bible's NES night palette has no off-white that reads well on black at this size. The box uses `#b8c0d0` (the palette's lightest cool grey). Confirm or pick another.
- Pixel scale: the portrait and the box text are drawn at screen pixels (crisp), not at the game's low-res pixel scale, so they look sharper than the world under the CRT pass.
- The castle: the bible calls it a ruin. Joryn's placeholder line only says he is "going out to the castle nearby"; the real line should not call it intact.

## Supply cart and Level 1 economy (`#cart`)

Level 1 and the Courtyard test are played with the cart (`CARTM`); Explore and Boss test have neither the cart nor a station. In the Courtyard (no nests) loot-carrying thieves just vanish, and a bust drops the parts beside the wreck (no other rooms). The fixed supply station is retired everywhere (`SUP_GONE`). `#wipe` / `window.WIPEUP` clears the saved upgrades.

Done
- Pushable supply cart in place of the fixed station. It is iron (`CARTC`), so your flame can't set it alight:
  - Grab it by walking into the handles from behind.
  - Burn, Bomb, Siphon, a sword swing, or 0.6 s standing still lets go.
  - Pushing is slower than walking (`CART_SPEED`).
  - It parks anywhere it fits and is solid when parked.
  - Studio subject `cart`: parked, rolling, cart armor, wrecked.
- Cart menu (E on keyboard, or the cart button in the bottom bar, which shows only beside the cart):
  - The exterminator turns to the cart, what he carries banks itself, tanks and armor top up, then a fade to black. The world is paused while it is open.
  - Three figures stand lit out of the dark by a warm rim light from behind: the exterminator, the cart, weapons. Tap one (or ←/→) to open its lane; ↑/↓ and Enter or 1–9 buy; Esc goes back, then closes.
  - Lanes: exterminator (armor I–III, mask filter), cart (cart armor), weapons (reach, width, heat in any order; build a bomb from 3 salvage).
  - Every tier shows on its figure: shoulder plates, breastplate, gorget/tassets/greaves; the filter drum on the mask; riveted plates on the cart and its load growing with the bank; a longer barrel, a flared bell, a hot coil and a bigger pilot flame; the bombs hang on a strap beside it.
  - Buying is a short muted hammer strike with sparks over the figure. No banners, numbers or win sounds.
  - Figure art is placeholder, one entry per tier in `FIG_ART`; rim lighting is done per pixel in `figSprite`. Phone: figures scale to the width, lane buttons are 52 px tall.
  - The old list menu is gone.
- Materials:
  - Chitin from kills: 1 in 10 small bugs (1 in 5 in a finale), 3–5 from a big bug (beetle, spider, centipede).
  - Salvage from 3–6 fixed spots per room, a decoy's loot (4) and loot crates.
  - Walk-over pickup with a short pull. Drops stay dark until light reaches them.
  - Strays carry single drops off.
- Carry limit: full speed up to 30, slower past it (down to 60%), and the satchel on the exterminator grows.
- Permanent upgrades are saved (`bw_up`), and costs climb.
  - Flame reach, width and heat each replace part of the old kill-count flame level.
  - Armor plates show on the exterminator per tier.
  - The filter canister shows on the mask.
- Removed in cart mode:
  - survivors-style picks and kill-count flame levels
  - periodic crates and free bomb refills
  - the gold zone-clear banner and burst
- Three infestation zones before the boss, picked at random from kitchen, guardroom, nave and servants' hall. The mask filter takes 3 parts, one per zone.
- A cleared zone pays a haul (27 chitin and 24 salvage in stacks, so three zones pay what four did), plus that nest's stash, plus a mask part.
- Swarm ramp by zones cleared (`RAMP`):
  - more beats and bigger waves each zone
  - three steps now: the on-screen cap goes 120, 180, 250
- Armor I–III, flame upgrades and cart armor cost 36/75/120, 15/30/60 and 30 chitin, plus salvage.
- Busted cart: OFF for now (rebuilding was a chore): `theftTick` no longer calls `cartBust`; thieves only steal and the hawk still warns. The bust/rebuild code stays (its parts are never dragged into a room with a live crack or the boss's) for if it comes back.
- Cracks: pure black, drawn after the light layer (no torch warmth or haze on them), with pairs of red eyes blinking in the dark.
- Fliers (moths) indoors go in the wall pass at their own row, so a wall behind them no longer covers them.
- Theft:
  - The cart counts as unattended when it is off-screen or in another room.
  - Danger at the parking spot (`cartDanger`, `DNG`) sets how fast the unattended clock runs: 0 by a lit fireplace (fully safe, moths too); ×0.7 by a sconce, door torch or altar, ×1.25 in the dark; ×2 within 8 tiles of an open crack or nest, ×1.25 within 14; ×12 (almost at once) next to a woken crack, by the lair, in the great hall before the boss dies, or with 10+ bugs around it.
  - The bird (`birdArt`, `birdTick`): a pale hawk (buff back, cream streaked breast, thin barred tail, yellow feet) on the cart's lantern post, the exterminator's only friend, light enough to read in the dark. About 60 cm at the wizard's scale (8 art px perched). Perched it faces the nearest bug within 7 tiles (else looks this way and that) and now and then rouses, flicking its wings half open. In flight it is drawn per the Projection rule: its plan view (`birdFlyArt`, grid `BIRDFLY`), turned to its heading, wingbeats lifting the wings up the screen, its silhouette as the floor shadow. When thieves are at the cart it mantles and shrieks; you hear it from other rooms (louder near, panned toward it). It sits on the cart figure in the menu too, and the studio's cart has a 'Robbed (the bird)' action.
  - Guarding (`birdGuard`): while you're away it drops on one thief at a time within 5.5 tiles, pins it and strikes; three strikes knock it back and it returns to its crack with nothing. Two or more at once and it's overwhelmed: it wheels in a tight circle over the cart and calls for you while they take stacks. In a 6-min unattended test the cart lasted 115 s before busting (67 s without it).
  - Parts are now placed only where you can walk to and back (`tField(x,y,1)`: no slipping under furniture or through cracks); the hawk leads on the same field.
  - Leading (`birdLead`): when the cart is busted the hawk leaves the wreck, flies to you and keeps about 3 tiles ahead on the walkable path to the nearest part (back to the wreck while you carry one), lands beside the part when you reach it, and gives a soft call every few seconds while you're far off. It returns to the post when the cart is rebuilt.
  - At about 20 s of that clock, thieves come out of the walls and drag single stacks to the nearest crack. Kill one and its stack drops; you hear them. They come whether or not the cart is loaded: with nothing to take, a thief pulls at the cart for 4 s instead, and five of those bust it (`CART_GNAW`, `CART_WEAR`). Cart armor: each thief pries for 3 s before it gets a load out (`CART_PRY`), and it takes ten gnawings, not five.
  - While it's in trouble and off-screen, an edge arrow marked CART points to it: amber most of the way to the thieves, pulsing red while they're at it (`cartAlert`). The minimap always shows the cart (same colours); busted, an X at the wreck and dots for its parts.
  - At about 100 s (200 s with cart armor), or once half the bank is gone, the cart is busted. The loot goes to the nest's stash. Two wheels and the frame are dragged into nearby rooms: two are webbed, one is guarded.
  - A web burns off, or you can tear it off by hand in about 3 s. Carry each part back to the wreck to rebuild.
    - Clearing a zone returns its stash.
- Death (`cartDeath`, `deathTick`, `DIE_T`):
  - He sinks to his knees, the bugs pile over him (`drawDeathPile`), fade to black. No fanfare.
  - Away from a swarm: you wake beside the cart (the entrance hall if it is busted) with "I must have dropped my pack…". The pack lies where you fell and strays pick it away a unit at a time.
  - In an active swarm (standing in a woken zone's room; `swarmAt`):
    - the swarm withdraws and the crack goes quiet (`restNest`, `n.rearm`): no scouts; step back within 3.2 tiles of it and the zone wakes again, its script from the start
    - your pack and the whole bank go to that nest's stash; the cart stays where it was, intact and empty
    - you wake wrapped in the wing's cocoon room (`P.cocoon`) and hold Burn to burn out; while wrapped the world is paused (no bugs, no theft clock)
    - clear that zone without dying to get it all back; die to it again first and what it took before is gone for good (`n.dlost`)
    - dying to the boss is not a swarm death: the boss resets fully and you wake at the cart, so a retry costs time, not the bank (as a swarm death the bot lost every boss attempt's bank and bombs and never won in 45 min on seeds 5 and 7)
  - Upgrades, bombs and cleared zones always stay.
- Cocoon rooms (`cocoonRooms`, `COCR`): one per wing, its quiet room: Scullery (kitchen), Laundry (household), Guard post (guard), and a new Sacristy off the chapel nave's north wall. Rot over the floor, silk in the corners, the dead wrapped and dumped: a heap in the north corner away from the doors (`COC_HEAP`), a smaller one by the far side wall (`COC_HEAP2`), and a ragged line standing against the rest of the north wall, leaning; you wake wrapped in that line (no gap to give you away). All drawn through `supDrawPiece` (wall light, cold cast, rim light) in the wall pass at their row, you included; other remains are cleared from under a heap. Studio: `cocoonroom`, `sacristy`; Player actions Dying and Wrapped.
- Great hall:
  - The spoke doors are open from the start.
  - Spores at the doors and through the hall drain armor and then HP until the mask filter is built (4 parts).
- Boss: the dying centipede leaves the key. The key opens the garden lobby's doors onto a placeholder end card.
- Bot (`bot/run.py seed mins '{"l1":1}'`; `{"cart":1}` also wipes the saved upgrades first):
  - pushes the cart to each next zone and parks it by a fireplace there, lighting it, or else at the safest spot 11+ tiles from the crack (lowest `cartDanger`); for the boss, outside the great hall
  - watching, it opens the cart menu like a player (fade, pick the figure, buy, close); headless, it calls `cartDo`
  - goes back and burns thieves at the cart between zones
  - shops in order: armor I, reach, armor II, width, cart armor, heat, armor III
  - builds bombs from spare salvage and banks a heavy load
  - builds the mask, rebuilds a busted cart, fetches the dropped pack
  - after a swarm death: burns out of the cocoon and walks back up to the quiet crack to wake it again
  - goes back for mask parts left at cleared cracks (it used to leave them past its 14-tile pickup range and never get the mask: a dead end before the boss)
  - refilling: only heads for a cart stand it can reach and that counts as at the cart; gives up on a stand after 20 s and tries another; ends the trip as soon as it's full, wherever it is
  - after a bust, with only the boss left and the next buy out of reach: burns strays for loot (up to 5 min) instead of idling
  - logs `no path: <mode> to (x,y) from (x,y)` and stuck refills, so stalls can be traced
  - known: on seeds 7 and 11 (main too) it reaches the boss but dies there 13+ times and doesn't finish in 45 min; seed 5 sometimes kites a zone for 30 min
  - fights the boss, takes the key to the garden doors
  - takes the cart's handles from behind: walks round to a spot behind them (the parked cart is solid in its paths), then straight in along its facing
  - strays near it while working the cart (the flame doesn't fire while holding it): lets go and stands till everything in reach is burnt; away from the cart it keeps walking and lets the flame fire
  - leaves chitin and salvage alone past the carry limit; on a cart run it only picks up what's within 3 tiles

Deviations from the brief (flagged)
- Balance pass (Dec 2026): with the death rework in, seeds 5 and 7 had dropped 694 and 512 chitin by the boss (1.9x and 1.4x the 366 the seven upgrades cost), most of it from kills in the big late zones; salvage 146 to 154 against 95 for upgrades plus bombs. Small-bug chitin is now about 1 in 17 (1 in 8 in a finale) in the first zone, thinning as before, and the haul 20 chitin: on those seeds about 1.3x and 1.0x. The brief's 1 in 10 can't hold at these swarm sizes. Salvage left as is (bombs take the slack).
- Bad-spot tells (floor twitch, falling dust, a guttering lantern) from the original brief were replaced earlier by the hawk's warning, and the bible now names only the hawk. Not re-added; say if you want them back.
- Chitin (earlier): at 1 in 10 small bugs, the ramped swarms (~4000 bugs over the four wings) paid about 3× the upgrade costs. The fix has two parts:
  - Chitin prices are ×3 (armor 36/75/120, flame 15/30/60, cart armor 30).
  - The drop rate thins as the swarms grow: 1 in 10 in the first wing, then about 1 in 19, 1 in 27 and 1 in 27 (finales double it). Seed 5 spawned 215, 595, 1302 and 1947 bugs per wing.
  - The first upgrade is still affordable after one wing.
- Even so, two seed-5 runs earned about 1.8× the chitin cost (kills about 480–650, big bugs about 95, hauls 110 against 366 to spend), with 200–330 left in the bank at the end. The drop rate or prices need another pass by hand.
- Salvage runs over cost (spots, hauls and decoys come to about 150 against 95). Bombs at 3 salvage each soak up the rest.
- Webs on wreck parts can be torn off by hand. Otherwise a player out of fuel with a busted cart is stuck for good.
- Armor tiers also take 15% per tier off heavy hits (1+ damage), in cart mode only. Without it the bot almost never beat the centipede.
- The boss is still hard: in a boss-only test with every upgrade, the bot won 1 of 2. In a full run it retries after each death (the boss resets).

Open
- Thief art is reused mites and moths. A dedicated thief look (pale, long-legged) would read better.
- Wreck parts in rooms have simple art. Give them the light, rim and grime pass, and add them to the studio.
- The cart has 8 facings and turns on you, not on its wheels: you stay put and it swings round in front of you (a set turn rate, slower standing still); you are locked to its handles. It has no legs: set down, it tips onto its front edge, handles up, and lifts level when you take hold. Parked with its handles against a wall, press into it from any open side for a moment and it swings round, handles to you (`cartTurnRound`); the bot does the same, and burns furniture that hems the cart in. The bot's pushing was written for the old turning circle and hasn't been rerun since (bot runs are paused).
- The garden end card is a placeholder.
- The spore gate has no haze art beyond the mold/spore field. Give it the stairwell-style pink haze.
- Phone frame rate through the fourth zone: see the latest bench notes in the commit log.
- Boss test has no cart and no station now, so it has nowhere to refill.

## Kill streak and streak mods (`KS`, zone fights only)
- Kills in a row during a zone fight build a streak (`KS.n`); a lull over 2.5 s drops it about a step every 1.5 s; dying resets it and the mods. Each step makes the flame reach further (+0.25 tiles, up to 9 steps). Step L needs 12+24+…+12L kills (12, 36, 72 … 540).
- Every 3rd step, three mods appear as coloured orbs with a dark icon (no text, `MODICON`, `drawMod`) and drift among the bugs like a shooter's power-ups (`modDrift`); touch one to take it, the others go. One offer at a time. Mods last until the zone is cleared: fork (V flame), back jet (a second jet behind you), fire bombs (a pot lobbed ahead every 2.2 s, burst ring, no burning floor), flame wave (a ring of fire rolls out every 3.5 s and throws bugs back), fire trail (burning ground behind you; it doesn't hurt you).
- HUD: dim `×N` and the mods held, after the fuel bar. Zones are long for it (`RAMP` beats 18/22/27: 3 to 4.5 min).
- Over the carry limit: a small note low on the screen, "Over-encumbered: drop off or spend at the cart", when you go over and every 30 s after while away from the cart.
- To do: studio subject for the mods; bible entry; tune zone length and step sizes against real play (the bot clears slower with the long zones).
- [x] Territory (Dec 4): `buildTerr` BFS from the zone cracks gives every floor tile an owner (`TERR`/`TERRD`); strays (`updScouts`, no longer grow with clears), spiders (`f.terr`), chasm bugs, thieves (`spawnThief`, `cartDanger` 0 on cleared ground), lair covers and zone events (`EVNEST`) belong to a crack; `terrClear` on `killNest` kills its strays/spiders and repaints its minimap ground from red to blue.
- [x] Zone arc (Dec 4): `arcInit`/`arcTick`/`arcBeat` replace the shuffled wave script in cart mode: chaos (mixed flood) → forming (`formOrbit`, loose `formSweep`) → patterns (`formRing`, `formPulse`, `arcSpiral`, cross sweeps) → finale (spiral + pulse per bar + `formLunge` on the off-beat), 152-170 beats, ~95-108 s; drum sfx `drum`/`drum2`/`tick`; free-swarm refill scaled down by phase (`ARC_WANT`); formation bugs (`m.form`, `formStep`) hold a beat, stay in the zone room (`inRoom`), burrow at the end.
- [x] Rhino beetle mini boss: big 2, hp 130+60/zone, climbs out beside the crack, `rhinoSprite` pixel sprite (16 facings, 4 frames), bar always shown, plough radius scales with size; 1 per zone at the end of forming, a second at the finale from zone 2.
- [x] INFESTATION CLEARED banner on a zone clear (owner's exception to the no-relief rule).
- [x] Swarm view: V or #schem (`drawSchem`), zoom -/=, O empties the zone room (`schOpen`).
- [x] Nests replace cracks (`NESTB`, `nestClear`, `nestWebs`, `nestArt`): cleared middle (no columns/cover, furniture shoved out), web ring to burn through, trickle then guards, lighting it wakes the swarm and burns all webs, life bar 170 with slow regen, phases by life, FIND THE NESTS.
- [x] Swarm test mode (`SWARMFORCE`, `swarmDrop`): title buttons Swarm test / Watch · Swarm test drop you or the bot in a random live nest room, swarm starts at once; next room 5 s after a clear; death restarts. Replaces Watch · Level 1 and the courtyard buttons for now. Touch buttons View (top/game) and Empty (room) on the bar in this mode.
- [ ] Bot: on some seeds it parks the cart in another wing and keeps leaving the zone (zone restarts after 25 s away).
- [ ] Shrink common spiders (webs unchanged); big spider as a mini boss.
