# Code map (written by build.py; do not edit)

Where things live in `src/`. Search a name here, then open the file. Level layouts are data in `levels/` (`levels/README.md`).

## Pieces

Every placeable thing, by id (`PIECES` in `src/pieces.js`). Studio: `index.html#studio&subj=<subject>`.

| id | kind | label | file | studio |
|---|---|---|---|---|
| `bell_rope` | prop | Bell rope (the abbey\ | `levels/crypt-bell.js` | `bell_rope` |
| `flotsam` | prop | Flotsam (boards, bowls and books afloat on the monastery\ | `levels/crypt-flotsam.js` | `flotsam` |
| `rubble` | furn RUBBLE | Rubble (choke) | `zones/nests.js` | `choke_gap`, `choke_duck` |
| `rug` | prop | Rug (any size; its own pattern, or one loaded in the map editor) | `props/rugs.js` | `rug`, `rug_oxblood`, `rug_wine`, `rug_long` |
| `magic_candle` | prop | Magic candle (set down by the player: the checkpoint he wakes at) | `player/candle.js` | `magic_candle` |
| `mana_bottle` | pickup | Mana bottle | `props/pickups.js` | `mana_bottle` |
| `boost_orb` | pickup | Boost orb | `props/pickups.js` | `boost_orb` |
| `bomb_pickup` | pickup | Bombs | `props/pickups.js` | `bomb_pickup` |
| `shield_pickup` | pickup | Shield (a few seconds unhurt; the castle\ | `props/pickups.js` | `shield_pickup` |
| `cure_kit` | pickup | Tonic (takes a little exhaustion off; up to 3 carried) | `props/pickups.js` | `cure_kit` |
| `writing_desk` | furn DESK | Writing desk (scriptorium) | `props/furniture/writing_desk.js` | `writing_desk` |
| `table` | furn TABLE | Table | `props/furniture/table.js` | `table`, `table_long`, `table_kitchen`, `table_bare` |
| `chair` | furn CHAIR | Chair | `props/furniture/chair.js` | `chair`, `chair_down` |
| `barrel` | furn BARREL | Barrel | `props/furniture/barrel.js` | `barrel` |
| `crate` | furn CRATE | Crate | `props/furniture/crate.js` | `crate` |
| `chest` | furn CHEST | Chest (stone; monastery side rooms) | `props/furniture/chest.js` | `chest` |
| `bier` | furn BIER | Bier (chapel) | `props/furniture/bier.js` | `bier` |
| `monk_statue` | furn STATUE | Monk statue (monastery) | `props/furniture/monk_statue.js` | `monk_statue` |
| `sheeted_heap` | furn HEAP | Dust-sheeted heap | `props/furniture/sheeted_heap.js` | `sheeted_heap` |
| `bread_oven` | furn OVEN | Bread oven | `props/furniture/bread_oven.js` | `bread_oven` |
| `cauldron` | furn CAULD | Cauldron | `props/furniture/cauldron.js` | `cauldron` |
| `chopping_block` | furn BLOCK | Chopping block | `props/furniture/chopping_block.js` | `chopping_block` |
| `flour_sacks` | furn SACK | Flour sacks | `props/furniture/flour_sacks.js` | `flour_sacks` |
| `candle_stand` | furn CANDST | Candle stand (chapel) | `props/furniture/candle_stand.js` | `candle_stand` |
| `pew` | furn PEW | Pew | `props/furniture/pew.js` | `pew` |
| `bed` | cover BED | Bed | `props/furniture/bed.js` | `bed`, `bed_wide` |
| `bookcase` | furn BOOKCASE | Bookcase (against a wall) | `props/furniture/bookcase.js` | `bookcase` |
| `book_stack` | furn BSTACK | Book stack (free-standing) | `props/furniture/bookcase.js` | `book_stack` |
| `nightstand` | furn NSTAND | Nightstand (dormitory) | `props/furniture/nightstand.js` | `nightstand` |
| `bone_heap` | cover BHEAP | Bone heap (maze corner) | `props/furniture/bone_heap.js` | `bone_heap` |
| `weapon_rack` | furn RACK | Weapon rack | `props/furniture/weapon_rack.js` | `weapon_rack` |
| `door_wood` | furn DOOR | Wooden door (Action opens it; locked ones burn) | `props/furniture/door_wood.js` | `door_wood` |
| `ladder` | prop | Ladder (Action climbs to the floor above; wood burns) | `world/ladders.js` | `ladder` |
| `stair_steps` | prop STEPS | Stairs up (interiors: walk on to climb) | `props/furniture/stair_steps.js` | `stair_steps` |
| `crumble` | prop | Crumbling stone (a bomb breaks it open; fire does nothing) | `world/crumble.js` | `crumble` |
| `fountain` | furn FOUNT | Fountain | `props/furniture/fountain.js` | `fountain` |
| `high_altar` | cover HALTAR | High altar (monastery) | `props/furniture/high_altar.js` | `high_altar` |
| `window` | wall window | Window | `props/wall/window.js` | `win_clear`, `win_stained` |
| `niche` | wall niche | Niche | `props/wall/niche.js` | `niche` |
| `gargoyle` | wall gargoyle | Gargoyle | `props/wall/gargoyle.js` | `gargoyle` |
| `sconce` | wall sconce | Wall torch | `props/wall/sconce.js` | `sconce` |
| `banner` | wall banner | Banner | `props/wall/banner.js` | `banner` |
| `shield` | wall shield | Shield (wall) | `props/wall/shield.js` | `shield` |
| `crypt_wall` | terrain | Monastery wall (aged; algae up from the water) | `props/wall/crypt_wall.js` | `crypt_wall` |
| `board_wall` | edge | Board wall (the abandoned house, inside) | `props/wall/board_wall.js` | `board_wall` |
| `door_arch` | door [arch] | Doorway (arch) | `props/doors/door_arch.js` | — |
| `door_barricade` | door [barricade] | Door (barricaded) | `props/doors/door_barricade.js` | `door_barricade` |
| `door_barred` | door [barred,front] | Door (barred / front door) | `props/doors/door_barred.js` | `door_barred`, `door_front` |
| `door_gate` | door [gate] | Great doors | `props/doors/door_gate.js` | `door_gate` |
| `door_sealed` | door [sealed] | Door (sealed) | `props/doors/door_sealed.js` | `door_sealed` |
| `door_spores` | door [spores] | Door (spore gate) | `props/doors/door_spores.js` | — |
| `castle_wall` | edge castle_wall | Castle wall | `props/edges/castle_wall.js` | `castle_wall` |
| `hearth` | hearth | Fireplace | `props/hearths.js` | `hearth` |
| `hearth_kitchen` | hearth | Walk-in hearth (kitchen) | `props/hearths.js` | `hearth_kitchen` |
| `column_fluted` | column fluted | Column (fluted) | `props/columns.js` | `column_fluted`, `col_gallery` |
| `column_pier` | column pier | Column (pier) | `props/columns.js` | `column_pier` |
| `column_pilaster` | column pilaster | Column (pilaster) | `props/columns.js` | `column_pilaster`, `col_wall`, `col_side` |
| `building` | terrain | Building (map editor kit) | `outdoors/painted-buildings.js` | `building` |
| `boulder` | prop | Boulder | `outdoors/garden-art.js` | `boulder` |
| `bush` | prop | Bush | `outdoors/garden-art.js` | — |
| `statue` | prop | Statue (grounds) | `outdoors/garden-art.js` | `statue` |
| `ivy` | prop | Ivy (castle foot) | `outdoors/garden-draw.js` | `ivy` |
| `weeds` | prop | Wild plants (weeds, foxgloves, thistles) | `outdoors/garden-draw.js` | `weeds` |
| `skeleton` | prop | Skeleton (forest) | `outdoors/garden-draw.js` | `skeleton` |
| `treetops` | prop | Treetops (forest edge, sides and south) | `outdoors/forest-edge.js` | `treetops` |
| `pool` | terrain | Pool (water and algae) | `outdoors/pools.js` | `pool` |
| `stream` | terrain | Poison stream (deep channel, fords, falls) | `outdoors/streams.js` | `stream` |
| `crypt_water` | terrain | Monastery water (ankle deep; algae scum or fringe) | `render/crypt-water.js` | `crypt_water` |
| `water_strider` | bug strider | Water strider | `creatures/bugs/water_strider.js` | `strider` |
| `ledge` | terrain | Ledge | `world/ledges.js` | `ledge` |
| `fallen_log` | prop | Fallen log | `outdoors/props/fallen_log.js` | — |
| `forest_tree` | prop | Forest tree | `outdoors/props/forest_tree.js` | `forest_tree` |
| `treeline` | edge treeline | Treeline (forest edge) | `outdoors/props/forest_tree.js` | `treeline` |
| `rest_stump` | prop | Stump to sit on | `outdoors/seats.js` | `rest_stump` |
| `rest_rock` | prop | Low rock to sit on | `outdoors/seats.js` | `rest_rock` |
| `worb_hut` | prop | Worb's hut (bog: walk up to it for the wading boots) | `outdoors/crags.js` | `worb_hut` |
| `drawbridge` | terrain | Drawbridge | `outdoors/drawbridge.js` | `drawbridge`, `drawbridge_ns` |
| `thorn_bush` | prop | Thorn bush (bog: blocks the way, burns) | `outdoors/bog.js` | `thorn_bush` |
| `ruined_hut` | prop | Abandoned hut (bog: half fallen in, mana and a boost inside) | `outdoors/bog.js` | `ruined_hut` |
| `boardwalk` | terrain | Boardwalk (bog: planks on cross-boards; raised over pools; the turtle\ | `outdoors/bog.js` | `boardwalk` |
| `ring_stone` | terrain | Ring stone (bog: a flat stone in the turtle\ | `outdoors/bog.js` | `ring_stone` |
| `bog_mud` | terrain | Soft mud (bog: sinks you without the wading boots; keeps your tracks) | `outdoors/bog.js` | `bog_mud` |
| `loose_plank` | prop | Loose plank (bog: carry it, lay it any way you face) | `outdoors/bog.js` | `loose_plank` |
| `helm_bug` | bug helm | Helm bug | `creatures/bugs/helm_bug.js` | `helm` |
| `ram_bug` | bug ram | Ram bug | `creatures/bugs/ram_bug.js` | `ram` |
| `hopper` | bug flea | Hopper | `creatures/bugs/hopper.js` | `flea` |
| `pill_bug` | bug pill | Pill bug | `creatures/bugs/pill_bug.js` | `pill` |
| `slime_slug` | bug slug | Slime slug | `creatures/bugs/slime_slug.js` | `slug` |
| `locust` | bug locust | Locust | `creatures/bugs/locust.js` | `locust` |
| `ant` | bug ant | Ant | `creatures/bugs/ant.js` | `wasp` |
| `ember_moth` | bug moth | Ember moth | `creatures/bugs/ember_moth.js` | `moth` |
| `millipede` | bug milli | Millipede | `creatures/bugs/millipede.js` | `milli` |
| `forest_centipede` | bug | Forest centipede | `creatures/bugs/forest-centipede.js` | `gmilli` |
| `grasshopper` | bug ghop | Grasshopper | `creatures/bugs/grasshopper.js` | `ghop` |
| `rhino_beetle` | boss beetle | Rhino beetle | `creatures/bosses/rhino_beetle.js` | `beetle` |
| `mite` | bug slick | Mite | `creatures/shared.js` | `slick` |
| `big_mite` | bug big | Big mite | `creatures/shared.js` | `big` |
| `sticky_grub` | bug sticky | Sticky grub | `creatures/shared.js` | `sticky` |
| `fume_tick` | bug acid | Fume tick | `creatures/shared.js` | `acid` |
| `wasp` | bug wasp | Wasp | `creatures/shared.js` | `wasp` |
| `spider` | boss spider | Spider | `creatures/shared.js` | `spider` |
| `bombardier` | boss bomber | Bombardier | `creatures/shared.js` | `bomber` |
| `skull_crab` | boss skull | Skull crab | `creatures/shared.js` | `skull` |
| `centipede` | boss centipede | Centipede | `creatures/shared.js` | `centipede` |
| `player` | char | Player (the exterminator) | `creatures/shared.js` | `player`, `pigplayer` |
| `survivor` | char | Survivor | `creatures/shared.js` | `survivor` |
| `worb` | char | Worb the wizard | `creatures/npcs/worb.js` | `worb` |
| `ghoul` | creature ghoul | Ghoul (monastery undead) | `creatures/undead/ghoul.js` | `ghoul` |
| `wizard` | char | Wizard (the player) | `player/wizard.js` | `wizard`, `wizard_bare` |
| `wizard_shield` | char | Wizard with the shield | `player/shield.js` | `wizard_shield` |
| `wizard_pipe` | char | Wizard smoking his pipe | `player/pipe.js` | `wizard_pipe` |
| `dragonfly` | bug dfly |  | `creatures/bugs/dragonfly.js` | — |
| `eye_bat` | creature ebat | Eye bat | `creatures/eye_bat.js` | `hecked in tools/capture (eye-bat-fountain.json); flies as a dragonfly (dflie`, `at:1` |
| `dragonfly_boss` | boss dfb |  | `creatures/bugs/dragonfly-boss.js` | — |
| `bog_tower` | prop |  | `outdoors/bog-tower.js` | — |
| `old_fountain` | prop | Old fountain (forest, on the old road) | `outdoors/old-fountain.js` | `oo big for the studio stage: checked in tools/capture (old-fountain-*.json` |
| `salamander` | creature sala |  | `creatures/salamander.js` | — |
| `eyeball_roller` | creature roll |  | `creatures/eye-roller.js` | — |
| `homunculus` | creature | Homunculus (clay and root, limbs on circle joints) | `creatures/limbs.js` | `homunculus` |
| `prototype` | creature proto | Prototype creature (made from a picture) | `creatures/proto.js` | `ade from a picture in the monster aren`, `here it stands beside the playe` |
| `skull_chain` | creature skull_chain | Skull chain (monastery boss), one head | `creatures/undead/skull-chain.js` | `skull_chain` |
| `larva` | bug milli | Larva (the monastery head\ | `creatures/undead/skull-chain.js` | — |
| `snail_cart` | prop | Snail cart (the ride in) | `pub/cart-ride.js` | — |

## Files

| file | lines | declares |
|---|---|---|
| `core/setup.js` | 63 | SLOWUP, NTR0, STQ, STUDIO, cv, ov, MM_SHOW, FL_COL, BOSSES, splats, bossPool, DIRS, THEMES, VW, state, booms, keys, resize, rnd, angDiff, isSolid, fidx, dirTo, PTS, LABEL, award, showBanner, feed, updEvt, EVT_COL, EVTD, evtDraw, TXT_BIG, sayWhy, txt, burst, target, shuffle |
| `pieces.js` | 26 | PIECES, piece, FURN_ART, pieceArt |
| `creatures/creature-hooks.js` | 65 | CR, CRK, kindP, STP, studioP, CRO, crOrd, foeP, bogFoes, bogFoeLive, bogFoeAt, hurtBogFoe, foeImm, foeShrug, bogFoeR, bogFoeStrike, foesPlace, bogFoePlace, bogFoeUpdate, bogFoeQueue, CR_LAY, bogFoeJet, bogFoeChill, bogFoeBomb |
| `creatures/territory.js` | 9 | TERR_PAD, terrSet, terrWander |
| `creatures/wander.js` | 43 | WAN, WANK, wanSame, wanRead, wanKind, wanBorn, wanOf, wanClear, wanRound, wanLine, wanStep |
| `data/piece-files.js` | 2 | PIECE_FILES |
| `audio/sfx.js` | 232 | AC, unlockEl, unlockAudio, audioInit, wetSend, setMute, noise, drag, hiss, skitterBake, skitter, tone, bigFlap, ROAR_DRIVE, gvox, GAP, sfxAt, voiceVol, voiceTick, dragonVoice, sfxEcho, sfx |
| `world/textures.js` | 34 | FLOORT, buildWallTex, wallTexCol, buildFloor, dripSpots, FT, seedRng, newSeed |
| `world/floors-doors.js` | 115 | FLOORK, CBS, cobTex, cobSlabs, cobEdge, WILDG, floorTex, drawFloorMarks, mkGhost, ghostCut, drawSideDoor, drawLowDoor, wildTex |
| `bosses/centipede-fight.js` | 301 | BF, BC, bfDoors, bfGate, bfSealIn, bfInit, bfCine, nestCine, nestSpot, nestCineTick, scurSpawn, scurTick, bfTailOff, bfLight, bfLip, bfOff, drawBossBody, bfSees, bfFling, bfWreck, bfMilli, bfPop, bfDrop, l1Explore, bfOpenFront, bfBreakOut, bossBrain, bfAgony, bfDown, bfToss, bfLanding, bfMouthPt, bfGrabTick, bfFlyTick, bfHoleOpen, bfHoleIn, bfHolePush, bfDish, drawBossFloor, bfBar, CH_BURN, chandLit, chandKill, chandTick, drawChandFloor, chandHz, chandPulleys, drawChandAir, drawBossAir |
| `props/chairs-balcony.js` | 64 | chairMv, chairOpen, bumpChair, balcR, drawBalcFloor, drawBalcView, withFrontFurn, chairTick |
| `levels/level-format.js` | 12 | EDGES, edgeRule, outAt, outMask, levelIn |
| `levels/layout-rules.js` | 81 | CRACK_CAM, GRADE, L1MSG, LAYOUT, hallLen, fitLayout, tryStretch, L1MAIN |
| `levels/l1-layout-data.js` | 23 | L1FO, L1AP, AP_FALLEN, AP_RAILS, abFront, apCX, apRails, L1SW, L1UP, L1, apIn, cellRect |
| `levels/crypt.js` | 243 | L1CR, CRY_G, cryptLayout, cryptChests, J0start, cryptAbbey, cryptRooms, cryptChapelBug, cryptAbbeyOrbs, cryptChestOrbs, cryptChestTick, CRY_BONES, cryptBones, cryptDress, cryptWalls, CRY_TALLW, cryptWater, cryptCols, cryptHalls, CRY_WAVES, crySwarmTick, wetD, COB, cryptCobwebs, cryptDecorMirror |
| `levels/crypt-bell.js` | 167 | BELL, cryptHorde, cryptBellAt, cryptBellNear, cryptRing, cryptFieldStep, cryptHordeStep, cryptBellQueue, cryptBellDraw, cryptSecretSet, cryptSecretTick, cryptLiftAt, chCine, cryptChurchTick, cryptChurchWake, cryptInChurch, cryptAltarField, cryptWade, cryptLeash, cryptHordeGround, cryptHordeRefill, MZR, cryptHeadFound, cryptMazeRise, cryptStir, chCineTick, bwCine, cryptWallCine, bwCineTick, cineEye, BTOLL, CHW, cryptSouthTick, cryptInChurchOrDoor, cryptSouthVeil, cryptSouthA, cryptTollTick, cryptAltarQueue, cryptAltar1 |
| `levels/crypt-flotsam.js` | 80 | FLOT, FLOT_K, cryptFlotLay, wetAt, cryptFlotSpill, cryptFlotTick, flotPhys, cryptFlotQueue, cryptFlotDead, cryptFlotDraw |
| `world/supports-planner.js` | 86 | TOP_DEPTH, BROKEN_COLS, placeSupports, dc |
| `props/wall-decor.js` | 139 | WTORCH, wallPeak, GBODY, gHead, GARG, placeDecor, decoFlame, drawDeco, winGlint |
| `props/sconces-decor-art.js` | 34 | SCT, sconceZ, SC_R, scons, scInit, lightSconce, litSrc, litNear, decoArt |
| `levels/l1-build.js` | 176 | genL1, genL10, l1Spores, l1Tick |
| `world/stairs-rails.js` | 40 | FLIGHT_RISE, l1Lift, l1Lift0, drawRail, drawRail0, drawL1Flights |
| `fx/elements.js` | 84 | VEIN_N, ELEM, elOn, EL_KEYS, elChips, elFoes, elJag, elFork, elHits, elStrike |
| `fx/flame-stream.js` | 154 | FJ, FIRE4, fjHash, fjN, fanOut, fjLane, flameBeat, nozCarry, JET_W, fjReset, fjStep, FJ_TIP, fjRender, WZF_W, wizFlameHeat, ORB_LICKS, orbFront, orbLicks, wizFlame, torchFire, fjDraw, FJ_CARD |
| `fx/staff-orb.js` | 12 | ORB_R, orbImg, staffBall, staffOrb |
| `fx/kill-pop.js` | 10 | KPOP, killPop, foeKillCheck |
| `fx/flame-hit.js` | 21 | FH_HOLD, flameLit, fhInk, fhKeep, fhTint |
| `fx/flame-splash.js` | 19 | FLS, flSplash, flSplashQueue, drawFlSplash, flSplashOne |
| `fx/dizzy.js` | 7 | DZY, dizzyQueue, dizzyDraw |
| `fx/frozen.js` | 22 | FRZ, frzLump, frozenDraw, frozenHim |
| `render/depth-pass.js` | 28 | depthRow, depthQueue, occl, depthSpill, depthDrawRows, depthDrawRows0 |
| `levels/l1-draw-extras.js` | 14 | drawL1RaisedFire, l1Contact, drawL1Haze, drawFrontTile |
| `props/great-doors.js` | 54 | gateGap, drawGreatDoors, drawDoorSt |
| `world/movement-fields.js` | 41 | PBODY, canStep, heightBlock, heightBlock0, buildFieldH, steerH, buildField, steer, pushRect, pushHalf, pushSolidM, pushWater, pushSolid, gInMap, EDGE_S, pushForestEdge |
| `core/reset.js` | 32 | reset, swordR, updBtns |
| `world/floor-hazards.js` | 34 | SLICK_ONLY, BURST_RATE, POPD, puff, paint, flow, boil, ignite, webCount, burnWeb, updateFloor, hazard |
| `creatures/small-bugs-spawn.js` | 32 | waveKind, specialKind, pickMix, mBody, bugStat, spreadSpawn, spawnSmall, addSplat, splatter, milliBody |
| `debug/fps-meter.js` | 13 | PFM, pfm, pfmBox, pfmShow |
| `debug/perf-report.js` | 24 | PR, prState, prSecond, prSend, prDb |
| `debug/bot-hook.js` | 977 | st, log, D, DRG_OPEN, stepOK, field, bfs, BFS_TOX, bogW, footLine, BW_D, bwStep, boardPt, BOG_MUD, bfsTox, goTo, reach, pd, swd, canHit, pathLen, threats, bugs, HGAS, sporeAt, flameClear, walkable, wallGap, steer, fight, nestFight, nestBox, isNest, nestApproach, gasOut, dodge, aimAt, burnNear, folkInLine, bombRule, pickWeapon, INWAY_BOSS, inWay, engage, GEAR_HOLD, gearWant, gearTick, frostIn, DRB, drgF, drgAt, segD, drgRisk, drgFree, drgAng, drgRound, drgMove, drgFlame, drgSwing, dragonStep, drgHem, drgDuck, drgOut, drgFar, DRG_FACE, drgStill, home, survive, coverReach, bombCover, bossReady, footStep, bushSpot, bushDo, ears, cueStep, bellStep, wallStep, headStep, doorStep, crumStep, hordeMask, kmap, look, slitStep, towerStep, vis, sawT, kd, spot, known, hallFound, frontier, exploreStep, patrolStep, rainbowStep, pickStep, CNDB, cndBoss, cndStep, BR, brainMap, BR_BLK, brPlaces, BR_HIDE, brAt, brHidden, brRim, brPiece, brOpen, brLeft, brHold, holdTick, brTick, brCands, BR_EXIT, brSpot, brUrgent, BR_WAIT, brStill, brChoose, brName, brSet, brFolk, brTalk, brEscort, brDo, chestStep, brMeet, brPass, brStep, want0, sealOpen, sealStand, pathLen, explore |
| `debug/dbg-helpers.js` | 1 | — |
| `debug/inspect.js` | 137 | INSPECT, inspArtBox, inspTree, INSP_SRC, INSP_FX, INSP_PICK, inspList, INSP, inspIdx, inspRoom, inspItems, inspPick, inspPick0, inspEl, inspCard, inspFrame, setUnlit, setInspect |
| `debug/wall-debug.js` | 33 | WALLDBG, wallDbgDraw |
| `combat/streak-mods-pickups.js` | 115 | smash, KS, MODS, stkAt, MOD, layBoost, modGive, boostTick, stkFight, stkReset, stkKill, SP, spreeTick, stkOffer, SPREE_SC, spreeHud, stkTick, modTick, modDraw, modDrift, MODICON, LITP, litPick, drawTopUp, drawOrb, boostHud |
| `combat/mana.js` | 27 | MANA, survOn, manaOn, manaBurn, manaTick, manaKillDrop, manaFloor, manaFloor0, manaCans |
| `creatures/small-bugs-kill.js` | 13 | MDIE, mDieVis, killMite, curl |
| `combat/damage.js` | 31 | spawnBoss, bossCount, hurtBeetle, hurtCent, hurtFoe, chipT, hurtPlayer, HITK, hitNear, hitKnock |
| `creatures/survivors.js` | 58 | LINES, pick, say, FOLK_ON, placeFolk, hurtFolk, killFolk, updateFolk, ABS, abSurvivor, abSay, abNear, abTalk, abTick |
| `creatures/daddy-long-legs.js` | 16 | LEGA, legFoot, initLegs, updLegs |
| `zones/spawning.js` | 25 | roomAt, zoneRoom, inZone, flankPos, HUG_EVERY, wallsBy, cornerTick, rainbowNear, wallSpawn, spawnPack, NEST_SINK, nestAtTile |
| `zones/nests.js` | 104 | nestClear, nestChokes, chokeSeal, chokeClear, chokeOpen, chokeTick, rubbleBlocks, RUBC, drawRubble, drawRubbleFloor, drawLintel, chokeOver, nestWebsBurn, CHOKES_ON, NESTB, nestHpPh, nestBurn, nestGuard, wake, hurtNest, SEAR_DT, nestSear, killNest, HIVE_T, swarmLocusts, antRing, updEvents |
| `world/dust-scouts.js` | 61 | DUST_N, dustSpot, updDust, scoutT, TERR, buildTerr, stoneStep, wetTile, terrN, terrLive, terrClear, foWild, cyKind, apCentT, apScatter, FOREST_GAP, cyBeetles, updScouts, updChasms, updWallBugs, FO_RBW, forestRainbows |
| `render/sight.js` | 22 | lightLv, sightClr, TRUNK_SH, sightClr0, faceSeen, pushRoundCols, rimDith, supSeen, DARK_RIM, SEEN, losClear, onScreen |
| `render/room-light.js` | 14 | ROOML, IN_LIGHT, roomLits, roomLitAt, roomLitV, roomLitSee, roomLitFill |
| `render/cine-light.js` | 24 | CINEL, CEYE, cinePoly, cineHold, cineOn, cineOff, cineEase, CBAR, cineBars, cineEyeSet |
| `render/tilt-cam.js` | 92 | TILT, tiltPre, tdist, tiltPad, ctxWipe, tiltPost, tiltBegin, tiltRow, tiltEnd, tiltDone, tiltPt, TSKY, tiltSkyArt, tiltSky, tiltSeg, tiltOwn, tiltLay |
| `render/perf-budget.js` | 24 | PB, pbFrame, pbAmb, pbBugs, pbCost |
| `render/tilt-free.js` | 187 | TFL, tfYaw, tfTick, tfMilli, sprFoot, tfBegin, tiltCards, tiltStrip, tfBarsAt, tfBarsKeep, tfBarsQueue, tfFit, tfFitBox, tfHaze, tfReach, tfAdd, tfGardenRow, tfTreeBox, tfWarm, tfDrops, tfQueue, tfHim, tfQueueL1, tfEnd, tfEdgeS, tfSkip, tfAir, tfTuft, bayPat |
| `render/tilt-gl.js` | 388 | TGL, tglOk, tglInit, tglAtlasMake, tglTargets, tglOut, tglQuad, tglDim, tglLay, tglHeights, tglFolTex, tglFolMask, tglFace, tglWoodTex, tglWallTex, tglMarginE, tglPosP, tglPos, tglRimSubs, tglFillSub, tglSub, tglSeeCover, tglElev, tglElev0, TGL_N4, tvb, tglCC, tglCCGet, tglShelf, tglRing, tglUpA, tglFit, tglFitOn, tglFitOff, tglEnd, tglBack, tglCanopy, tglFount, tglShadow |
| `render/tilt-box.js` | 48 | FBOX, boxParts, furnSink, boxView, boxPush, boxGrid, boxCover, boxTile, boxFaces |
| `world/covers.js` | 16 | coverPut, clearCrackAsh, revealCover, coverEdge, coverLoose, coverLift |
| `props/rugs.js` | 120 | RUG_BI, RUNNER_W, rugPut, layRunners, RUNPAL, runPix, RUG_SRC, rugSrc, rugCanon, rugAge, rugArt, RUNB |
| `props/furniture-burning.js` | 40 | drawCover, drawCoverM, drawCover0, pieceOf, SMOULDER_STEP, heatUp, startBurn, lightTile, blowBarrel, updFurn |
| `audio/music.js` | 99 | MUS, MTHEMES, musInit, musChain, mBell, mThump, mNote, mKick, mHit, musCue, updMusic, updateNests |
| `player/actions.js` | 76 | dropBait, BOMB_R, explode, lightHearth, drawGlints, chopHits, chopTick, SW_DUR, swingPose, swordTick, swordBlow, swapWeapon, grantWhip |
| `bosses/beetle.js` | 63 | bSpan, beetleAt, CHARGE_TILES, MINI_AIM, lane, RB, wrapA, bFree, bMove, bTurn, bLineClear, beetleTick |
| `bosses/centipede.js` | 72 | barC, newSeg, onCent, pushCent, centTiles, region, layoutCent, steerCent, centGrow, CUT_PAL, drawCutFx, drawSwordFx, recoil, onBeat, centBody |
| `levels/great-hall-gate.js` | 6 | GATE, gateInit |
| `levels/intro-approach.js` | 40 | INN, castleInside, AMB, ambOut, ambBug, chirr, enterCastle, entryTick, gateTick, endCard |
| `zones/zone-arc.js` | 164 | RAMP_, NEST_PER, ARC_WANT, arcInit, arcWantK, arcTick, arcBeat, NP_LEVELS, npLevel, npRng, NP_CACHE, npSlots, npPick, nestProc, RAM_MAX, ramClear, HELM_TURN, helmPack, helmBlock, helmStep, ramStep, ramHit, FLEA_JUMP, fleaStep, ramPack, FLOOD_T, nestFlood, nestRegroup, SKIN_P, skinView, trailStep, burrow, DIG_OPEN, holeAt, digOut, digStep, holeR, holeClip, HSPR, drawHole, BEETLE_HP_DROP, zoneRect, inRoom, RAMP, rampScript, nestIn, nestZ, zoneW, playReset, keyPick, drawKey, keyDrop |
| `zones/nest-lane.js` | 94 | LANE, nestTop, nestLane, nestSpotN, nestKeep, mouthBug, laneSend, laneTick, laneV, laneGaps, rowBugs, rowSlots, mouthPuff, formRow, formMarch, formVee, formSlant, formChecker, formShields, formClump, rayBug, formFan, arcSpray, formSnake, snakeAt, formPincer, formWiper, formDive, pourBug, lanePour, laneLeave, lanePast, formStep |
| `player/death.js` | 25 | deathT, DIE_T, swarmAt, deathTick, restNest, nestRoomSet, BSNAP, bossSnap, bossReset |
| `player/death-reset.js` | 19 | RS, rsCopy, RS_LISTS, rsSnap, rsWake |
| `player/candle.js` | 77 | CND, CNDL, cndOn, cndReset, cndGround, cndFoeNear, cndWhy, cndCan, cndNear, cndPlant, cndTake, cndDeath, cndWake, cndTick, CND_K, CND_DISH, cndH, cndArt, cndFlame, cndDraw, cndQueue, cndIcon, cndPanel |
| `player/exhaustion.js` | 52 | TIRE, tireOn, tireAdd, tirePace, tireArea, tireWade, tirePoison, tireTick, tireTell, POIS_FLASH, poisFlashOn, tireTonic, tireTake, tireScatter, TIRE_COL, tireBarCol, tireName, tirePanel, tonicName, tireKitsRow |
| `core/update.js` | 133 | fxTick, ambTick, talkTick, update |
| `core/update-player.js` | 24 | angW, updFloor, updGait |
| `creatures/creatures-update.js` | 96 | updMites, updFoes, updCents |
| `creatures/crowd.js` | 29 | CROWD, crowdBodies, crowdLong, crowdApart, crowdHold |
| `fx/flame-jets.js` | 19 | JET_CARRY, jetRun |
| `fx/foe-flame.js` | 17 | foeJets, FFL, foeFlame, foeBlast, foeJetZ, foeJetHit, foeFlameLights |
| `fx/fire-balls.js` | 27 | foeBalls, ballShot, ballDrop, ballHurts, foeBallTick, foeBallLights, foeBallHeat, ballPuff, ballMark, foeBallQueue |
| `fx/core-bombs.js` | 82 | domes, DOME, coreBombReset, crT, crHold, coreBomb, domeAt, domeSnuff, FBM, fireBomb, throwOk, fireBombTick, fireRingHeat, fireRingLights, coreBombTick, domeRime, domeShell, domeStage, domeFloor, domeQueue |
| `render/draw-helpers.js` | 17 | X, legs, drawFireOverWalls, wadeRing, ringY, wadeCut, pWaterY |
| `render/cam-zoom.js` | 48 | ZOOM, zoomSet, zoomBlit, zoomCurve, zoomOutSet, zoomTick, camSnap, zoomPt, tiltUnder, VIEW, HUD_W, viewRect, viewPanels, zoomOut |
| `render/boss-cam.js` | 31 | BCM, bcmH, bcmFit, bcmLean, bcmFind, bossCam, bcmWide, bossCamOff |
| `fx/webs.js` | 75 | webWall, webSnap, webHash, webOn, webBuild, webCheck, drawWebs |
| `render/floor-texture.js` | 34 | drawChancel, drawFloorTex |
| `debug/swarm-view.js` | 35 | SCHEM, SCH_COL, schOpen, drawSchem |
| `render/floor-cache.js` | 62 | FLC, floorStatic, apWear, apRailQueue, apStub, floorHash, FLC_CH, floorChunk, floorCached |
| `ui/nes-hud.js` | 18 | NESF, nesText, nesStatus, HUD_COLW |
| `ui/inv-panel.js` | 85 | INV, ICO, invIcon, invReg, invGear, invKeys, WEAP_DIM, invWeap, invWeapons, invRight, invGearLeft, invPhone, invMenuRow, invCursor, invDim, invName, invMove, invAct, invOpen, invClose, invKey, invAt, invPress, invDrag, invDrop, invHit, invMenuN, toggleFS, hudCorner |
| `player/gear.js` | 98 | GEAR, roomDark, GEAR_SLOT, GEAR_IT, gearRing, gearReset, gearHas, gearGive, gearKit, gearStart, gearWorn, gearOn, gearMod, gearList, gearShut, gearSwap, gearFree, gearAct, gearCycle, gearFlick, gearUp, GEAR_ST, gearIcon, gearBox, gearPage, gearWorb |
| `player/sanctuary.js` | 52 | SANC, IN_SANC, sancs, sancK, sancIn, sancStart, sancMap, sancDoor, sancWant, sancTick, handPut, SANC_UP, sancBlade, sancStaff, sancEach, sancKeep, sancOut, sancRoam |
| `render/draw.js` | 284 | drawPickOrb, MMC, mmWin, mmCol, draw, drawPart, tfSkipPart |
| `render/draw-player.js` | 259 | WIZ_SHORT, HERO, heroSet, plWade, plFacing, plTurn, drawPlayerLit, wd |
| `fx/bomb-blast.js` | 8 | drawBoom |
| `render/draw-world.js` | 114 | drawSolids, drawRims, drawDoorways, drawClosets, drawWallFront, furnStands, furnDark, furnRim |
| `render/draw-creatures.js` | 65 | drawDrops, drawManaBottle, drawCents, drawSpiders, drawFoes, drawNests, crack |
| `ui/hud-draw.js` | 34 | bossBarBox, drawFoeBars, drawBossBars, drawHud |
| `render/light-model.js` | 82 | visPoly, isWall, UNLIT, FLAME_G, flameInk, rimHeat, propTone, toneOver, lightVec, RIMB, wallLight, shadeWall, shadeWallG, warmAt, shadeAt, behind |
| `props/loot-crate.js` | 16 | drawLootCrate |
| `props/lit-piece.js` | 22 | litPiece |
| `zones/nest-bar.js` | 4 | nestBar |
| `props/pickups.js` | 7 | — |
| `props/tables.js` | 32 | WD, TBL_TOPS, tblTop, TSP_PAL, tblSpr, TSP, TBLIT, tblHash, tblItem, tblSlot, tblCandles |
| `props/furniture-shove.js` | 73 | SHOVE_FT, SHOVE, FSH, fshInit, fseedOf, ftopOf, shovable, shovePiece, shoveOcc, shoveDest, movePiece, tblShake, furnPush, shoveProbe, furnAt, fieldPS, buildFieldS, steerS, tblFallTick, tblBreak, tblCols, drawTblBits, drawTblFall |
| `props/furniture-bodies.js` | 124 | BODY_FT, BODY, bodies, bodyInit, bodyOf, B_ARR, bodyFrom, bodyOnGrid, bodyRender, bodyBox, boxLocal, boxWorld, inBox, boxCircle, bodyStamp, bodyFits, bodyArm, bodyShoveOut, bodyPush, bodyCrowd, bodyTick, bodyItems, bodyIgnite, pushBody, pushBodyBox, bodyAtPt, leanOn, bodyQueue, bodyStand, boxSouthAt, bodyFront, drawBody, bodyBlit, drawBody0 |
| `render/tint-cache.js` | 6 | HURT_RED, MUC |
| `props/furniture-draw.js` | 53 | FRIM, furnG, furnRec, drawFurnBase, WET_CUT, ALG_STRIP, algStrip, wetAlgae, wetDraw, drawFurn, drawFurnBase0, drawBurn |
| `props/furniture/writing_desk.js` | 14 | — |
| `props/furniture/table.js` | 14 | — |
| `props/furniture/chair.js` | 16 | — |
| `props/furniture/barrel.js` | 7 | — |
| `props/furniture/crate.js` | 7 | — |
| `props/furniture/chest.js` | 24 | — |
| `props/furniture/bier.js` | 10 | — |
| `props/furniture/monk_statue.js` | 33 | — |
| `props/furniture/sheeted_heap.js` | 38 | — |
| `props/furniture/bread_oven.js` | 11 | — |
| `props/furniture/cauldron.js` | 7 | — |
| `props/furniture/chopping_block.js` | 7 | — |
| `props/furniture/flour_sacks.js` | 7 | — |
| `props/furniture/candle_stand.js` | 9 | — |
| `props/furniture/pew.js` | 14 | — |
| `props/furniture/bed.js` | 12 | — |
| `props/furniture/bookcase.js` | 30 | BKC, bookRow |
| `props/furniture/nightstand.js` | 14 | — |
| `props/furniture/bone_heap.js` | 7 | — |
| `props/furniture/weapon_rack.js` | 5 | — |
| `props/furniture/door_wood.js` | 4 | — |
| `world/wood-doors.js` | 161 | WDR, WD_ALG, WD_PAL, WDOORS, wdPal, wdIdx, wdPlace, wdAdopt, wdOf, wdWhole, wdNear, wdBarred, WD_SAY, wdOpen, wdAng, wdFade, WD_B4, wdLeaf, dwOpenH, dwArch, wdFit, wdDark, wdArchTop, wdArchDraw, wdFillDraw, wdDraw, wdDraw0, wdWet, wdWetDraw, wdQueue |
| `world/door-travel.js` | 47 | DTR, DTR_MAP, DTR_MAPS, dtrGo, dtrLeaveNear, dtrLeave, dtrTurn, dtrTick, dtrCam, dtrPainted, dtrGoSwap, dtrDrop, dtrJump, dtrSwap, dtrOver |
| `world/world-keep.js` | 24 | WK, WK_SKIP, wkScan, wkDiff, wkKey, wkSave, wkLoad, wkForce, wkPrebuild, wkReset |
| `world/ladders.js` | 98 | LAD, LADS, ladReset, ladFade, ladFoot, ladHatch, LAD_SAY, ladTarget, ladGo, ladPin, ladDone, ladJet, ladTick, ladLights, ladPal, ladArt, ladDraw, ladFlames, LADP, ladLit, ladHatchArt, ladHatchDraw, ladHole, ladQueue, ladNes |
| `props/furniture/stair_steps.js` | 15 | STEP, stairArt, stairQueue |
| `world/interior.js` | 163 | INM, IN_WALLS, INK, IN_CLOTH, inOf, inRects, IN_FLIGHT, inOldKinds, inFloorAt, inCompile, inRoomAt, inWallOk, inHearths, inStep, inStairs, inThings, inColK, inCols, inDecor, inDressed, IN_COLD, candHeat, altarHeat, inWater, inCobwebs, inHs, inWoodF, inFloor, inWallWear, INST, stairTick, stairGo, stairPin, stairArrive, inNewDoc, inDemo, inCheck |
| `world/interior-furnish.js` | 49 | IN_USE, IN_FIRES, inFurnish |
| `world/crumble.js` | 77 | CRUM, CRUMS, crumReset, crumAdd, crumBomb, crumBreak, crumH, crumTell, crumGrit, crumFace, crumHeapArt, crumHeapDraw, crumFootDraw, crumBitsDraw, crumQueue |
| `props/furniture/fountain.js` | 26 | — |
| `props/furniture/high_altar.js` | 20 | — |
| `props/wall/window.js` | 56 | — |
| `props/wall/niche.js` | 14 | — |
| `props/wall/gargoyle.js` | 70 | — |
| `props/wall/sconce.js` | 24 | — |
| `props/wall/banner.js` | 18 | — |
| `props/wall/shield.js` | 19 | — |
| `props/wall/crypt_wall.js` | 70 | CRYWT, buildCryptWallTex, cryWallTex, CRY_ALG, cryAlgaeRun, AB_ALG, abbeyAlgae, CRY_STAMP, cryStamp, cryptFoot, CRY_GRIME, cryptMazeWall, cryptGrime, cryGrimeArt |
| `props/wall/board_wall.js` | 29 | WALL_KIND, wallKind, WOODK, woodKeep, BOARDT, boardWallTex |
| `props/doors/door_arch.js` | 9 | — |
| `props/doors/door_barricade.js` | 14 | — |
| `props/doors/door_barred.js` | 11 | — |
| `props/doors/door_gate.js` | 5 | — |
| `props/doors/door_sealed.js` | 7 | — |
| `props/doors/door_spores.js` | 6 | — |
| `props/edges/castle_wall.js` | 2 | — |
| `world/water.js` | 24 | WPAL, buildWater, bakePool, drawWater, wtmp |
| `props/hearths.js` | 36 | drawPitDark, drawHearths |
| `render/wall-layer.js` | 35 | wallMain, wallLay, beginWallLayer, silRing, endWallLayer, compositeWallLayer |
| `fx/water-glint-drips.js` | 23 | drawWaterGlint, dripSnd, drawDamp, drawSpray |
| `fx/web-walls.js` | 36 | webCross, makeWebWall, webWallAt, pushWebWall, WEB_STICK, webHeld, snareTick, webSpan |
| `levels/cocoon-rooms-caches.js` | 66 | COC_ROOM, BOMB_ROOM, CACHE_ROOMS, hidePiece, cacheOdds, orbCaches, bombCaches, cocoonRooms, placeWebVictims, webVics, COC_ROWS |
| `creatures/death-pile-cocoons.js` | 39 | drawDeathPile, drawCocoon, COC_HEAP, cocUpArt, cocLieArt, COC_PILE_P, cocShadow, drawCocoonPile, drawCocoonUp |
| `zones/nest-art.js` | 81 | nestFR, NEST_P, NEST_LOBES, NEST_GUYS, nestArt, nestLive, nestForm, nestCache, nestFloor, nestOverP |
| `fx/forest-mist.js` | 118 | FMIST, msForest, gMistPoison, MM, msMask, MS_N, msCache, msDen, msBank, fmGL, fmTiltOn, fmGeo, fmProg, fmLight, fmTiltDraw, fmEdge, msGround, msHook, msErase, msFlush |
| `render/row-drawers.js` | 4 | drawNestRow, drawCocoonRow |
| `props/bones.js` | 67 | BSPR, SKM, skmCode, boneSpr, drawBones, boneSprite |
| `props/columns.js` | 188 | drawRailTile, COL_FADE, supportBehind, HALF_D, WALLCOL_FADE, supSpan, halfBox, halfAt, halfIn, halfCols, ageStone, drawSupport, SUP_LF, supLift, supFace, supFaceR, supCells, drawSupport0, drawFallen, drawColumnAt, wallNicks |
| `outdoors/painted.js` | 157 | PM_CH, PM, pmDecode, pmEncode, PM_RL, pmRle, pmUnrle, pmSamples, pmField, pmF, pmN, pmLayout, PM_WE, wallPush, pmGrass, pmTreeN, pmTreeOk, PM_WATER, pmPonds, pmWallBare, pmShoreClear, pmDeepField, deepAt, deepPush, pmDeep, pmWaterEdge, pmPondRim, pmStreams, pmStreamCut, PMW, pmWall, pmUnder, pmPush, pmStands, TREE_GAP, treeGap, treeStands, treesClear, pmKeep, pmLaid, FOREST_TS, PM_TK, PM_ROCKS, pmTreeLook, pmTreeV, pmTreeOf, pmTrunk, pmEdits |
| `outdoors/painted-ground.js` | 49 | PMG, PMG_B, PMG_IMG, pmImg, PMG_BI, pmTexSrc, pmTexBake, pmGroundCells, pmGroundDraw, pmSheetDraw, pmFloorDraw |
| `outdoors/painted-pieces.js` | 55 | PC_PLANT, pcFind, PC_C, pcCanvas, pcCells, pcPlace, pcDrawAt, pcDraw, pcBox, pcWide, pcFillSwap, PC_LIGHT, pcLights, pcLightDraw, PC_PL, pmPlants |
| `outdoors/painted-heights.js` | 262 | PMH, PMH_MAX, pmLv, pmBehind, pmBehindLv, pmBehindFix, pmFlatBehind, pmHasH, pmLedges, pmSlopes, pmSlJ, pmSlopeZ, PM_BLD, pmBoulder, pmSlopeArt, pmEdgeDraw, PM_RIMC, pmHash, pmArc, PM_RIMR, pmRimLay, PM_SW, pmNoise, pmSweep, rimCap, PM_RIMRAMP, pmRimDraw, pmCliffSkin, pmBreath, PMHL, pmHillsLay, pmHillAt, pmHillDraw, pmSideFit, PMBK, pmBK, pmBackOk, pmBackTrack, pmBackDrop, pmGroundLv, pmBackDepth, PMST, pmStaticDraw, pmStaticBake |
| `outdoors/painted-lines.js` | 51 | PML, pmEs, pmVisF, pmLinesLay, pmTiles, pmLinesAfter, pmLinesFloor, pmPlankArt, pmFenceArt, pmFenceDraw |
| `outdoors/painted-buildings.js` | 181 | BLD, bldRng, bldWallTex, bldRoofTex, bldSrcW, BLD_DEC, BLD_PANES, bldDecArt, bldAuto, bldDecMerge, BLD_TIM, bldFrame, pmBldLay, bldParts, bldFallen, bldArt, bldRimLay, rimPut, pmBldDrawRow, bldGlint, bldDemo |
| `outdoors/painted-check.js` | 33 | pmCheck |
| `outdoors/painted-play.js` | 97 | PMP, pmNestKinds, pmWan, pmMake, pmWild, pmFreeNear, pmTemper, pmNestsPlace, pmNestOne, PMN, pmNestTick, PMP_DROP, pmDropOf, pmPicksPlace, G_CH, pmChestTick, pmGearTake, pmGearDraw, pmNpcsPlace, PMT, pmNpcTick, pmLine, pmNpcNear, pmNpcTalk, pmNpcSays, pmIn, PMCAM, pmEvTick, pmAct, pmCamTick, pmDangerGas, pmVeil, pmFindMap, pmGoMap, pmPlayReset, pmPlayTick, pmPortrait, pmPortraitArt |
| `outdoors/painted-nest.js` | 33 | SWN, swarmGround, swarmFit, swarmSpot, swarmRect, swarmPlaces, SWP, swarmMark, swarmNestsPlace, swarmCheck |
| `outdoors/garden-setup.js` | 280 | gard, FOR_CR, WIND, windTick, windAt, ghs, gRng, TRAIL_RUN, gardenLayout, gardenProps, REED_MATE, gReedClump, FEATHER, gFeather, gFlowers, SPORE, sporeTick, BONE_MIX, BONES, gLooseBones, gBonesTick, stridPonds, gLookApart |
| `outdoors/abbey-flood.js` | 38 | ABF, abFloodF, abFloodTile, abFloodLay |
| `outdoors/garden-art.js` | 315 | GTREE_BARK, GLEAF_F, gHgt, gVN, GMOSS, gMoss, gFoliage, GBARK, GTREE_C, gTreeArt0, gStatueArt, ROCK_KEEP, ROCK_OFF_FOREST, ROCK_TWIN, gRockArt, gBushArt, GWS, gWeedSpr, GPS, GFLW, gPlantSpr, GPI, gDrawBeds |
| `outdoors/grass.js` | 110 | GRS, nesBig, NGR, NGR_DEAD, nesLv, nesBake, nesFlowerKeep, gOutline, nesLit, gGrassSpr, gCanopy, gTone, gTarget, gArtSpan, gBB, gMoonRim, gMoonDraw, bbJoin, gBlit, gBlitOut, gProp, GHM, GHM32, gLeafPx, gDrawBeards, gBeardBB, gDrawTree, gTreeFlame |
| `render/nes-flat-art.js` | 107 | NESPAL, NRAMP, nesMaskCol, nesSprite, CRR, nesTall, nesCMClear, nesCrit, nesCritPass, NES_GMO, waterMaskOf, waterKeep, dyeOf, dyeKeep, nesEyeKeep, nesCritPx, nesMoths, nesFlat, gDrawStatue, gDrawRock, fbarDraw, BAR_RED |
| `outdoors/grass-part.js` | 27 | GP, gpPoint, gpSpine, gpBody, gpBuild, gpFirst, gPart, gpPush |
| `outdoors/garden-draw.js` | 125 | IVC, gIvyArt, gDrawIvy, gDrawBush, gB5, gBend, gDrawGrass, gDrawLeaves, NLEAF, gDrawLeavesN, gDustDot, gAirDot, gLeafDot, BAY4, gDrawSkel, drawGardenRow, gDrawMist, NES_EARTH, nesPebble, nesTex, drawGardenFloor, SPECK_R, gardenOcc, gardenDrips |
| `render/wind-sway.js` | 44 | WIND_SWAY, swayOff, swaySpr, swayBend, swayTip, swaySet, swayRow, leafFlutter, leafSet, leafBeat |
| `debug/sway-test.js` | 26 | SWAYTEST, SWT_PL, swtWind, swtTip, swayTestDraw, swayTestPin |
| `outdoors/forest-canopy.js` | 21 | FCAN_PAD, fCanopyBake, fCanopy, fCanopyDraw |
| `outdoors/forest-edge.js` | 96 | FEDG, fEdge, fEdgeTree, fLeaves, FTOP, fTopArt, fEdgeSheet, tglWood |
| `outdoors/tile-pieces.js` | 17 | TP, TP_DIR, tpOcto |
| `outdoors/pools.js` | 209 | PLHALF, gPoolsInit, algCell, algB, gPondD, gPoolBake, gDrawPools, gPoolAlg, gPoolRim, PWV, gPoolFar, gPoolCham, gPoolDT, gPoolWaves, gSeaWashC, gSeaWashO, gWashOff, gSeaWash, gPoolTide, PCOL, gPxOwn, gPxPut, PLS, gLakeStones |
| `outdoors/streams.js` | 214 | STRM, STRM_DS, strmMean, strmForest, strmLay, STRM_FALL, strmFallArt, strmFallDraw, strmNear, strmDH, strmHW, strmHold, strmDeepT, strmOf, strmBakeF, STRM_BK, strmBankPx, strmClearBanks, strmOnStone, strmHop, strmBank, strmRocks, STRM_PURPLE, STRM_FC, strmFlecks, strmStones, STRM_SND, strmNearAll, strmFalls, strmLoop, strmSnd |
| `render/crypt-water.js` | 96 | CRY_CH, cryChunk, cryStill, cryMoved, cryStill1, cryAlgB, cryWaders, cryptWaterDraw |
| `creatures/bugs/water_strider.js` | 66 | STRID_BODY, striders, stridDraw, stridDodge, stridHurt, tfStriders |
| `world/ledges.js` | 208 | LDG, LDG_PUSH, LDG_TP, ldgGen, ldgClearWeeds, ldgHits, ldgOk, ldgMid, ldgOk0, ldgSplash, ldgPlayer, ldgMite, ldgDropM, LDG_STEPS, ldgPix, ldgArt, LDG_GC, LDG_GRASS, ldgGrass, ldgRampArt, ldgFadeArt, ldgColBB, ldgDrawRow, ldgTopY, ldgRockK, ldgRockV |
| `outdoors/props/fallen_log.js` | 28 | gLogArt, gDrawLog |
| `outdoors/props/forest_tree.js` | 113 | GTREE_S, GFUNG, GSHROOM, gShroomy, gTreeSimple |
| `outdoors/seats.js` | 24 | SEATS, seatOf, seatPut, seatLists, seatsLay, gSeatStump |
| `outdoors/crags.js` | 73 | CRG_WADE, CRG_K, CRG_LST, crgDeep, crgWetD, CRG_MSF, crgFlat, crgShoreStones, gCragArt, gDrawCrag, CRG_TH, gHutArt, CRG_TOX, crgToxic, crgRocks |
| `outdoors/drawbridge.js` | 39 | BRG, brgOn, brgSag, brgKeep, brgLay, gDrawBridges, gBridgeArt, gBridgeNSArt, brgDemo |
| `outdoors/bog.js` | 367 | BOOTS, BOG_ARENA, bogOct, bogOct2, bogHutSpur, bogLayout, bogBoardPools, BOG_ISLE, bogMoat, bogMudLay, bogOnBoard, BOG_FOOT, bogDeepQ, BOG_HOP, bogOverW, bogDeep, bogTowerMud, bogSoft, bogMud, bogGround, BOG_FP, bogStep, bogPrints, bogPrint, bogMudArt, bogPlants, bogHut, bogBoardArt, gDrawBoard, bogPeatTex, bogGroundMask, bogRainOn, bogRain, bogRainDraw, bogRainSnd, BOG_NDL, bogPine, BOG_BRUSH_S, BOG_BRUSH_ON, bogBrushLay, bogBrushHit, bogBrushLight, bogBrushStep, bogBushArt, bogBrushDraw, bogRuinWalls, gRuinArt, bogRuinFloor, bogRuinLoot, LP, bogLPAt, bogOnLP, bogLPEnds, bogLPFirm, bogLPHold, bogLPTick, bogLPLay, bogLPKey, bogLPNear, bogLPArt, bogLPDraw, bogLPCarry |
| `player/act.js` | 44 | TALK_ARC, talkFacing, actTarget, actDo, actTick, actIc, ACT_IC, ACT_ICO, actIcArt, actCard |
| `outdoors/deer.js` | 61 | GDA, gDeerArt, gDeerFree, gDeerTick, gDrawDeer, gSporeHold, gardenTick |
| `render/walls.js` | 55 | drawWalls, apFoot, SWC, drawSWinPools, drawBalRail, CRISP_L |
| `creatures/bug-sprites.js` | 20 | VSPR, crisp, pitVis, CSPR, carSprite |
| `creatures/bugs/helm_bug.js` | 25 | Rr, HMSPR, helmSprite |
| `creatures/bugs/ram_bug.js` | 18 | Rr, RMSPR, ramSprite |
| `creatures/bugs/hopper.js` | 19 | Rr, FLSPR, fleaSprite |
| `creatures/bugs/pill_bug.js` | 6 | — |
| `creatures/bugs/slime_slug.js` | 5 | pu |
| `creatures/bugs/locust.js` | 5 | fl |
| `creatures/bugs/ant.js` | 5 | hov |
| `creatures/bugs/ember_moth.js` | 5 | — |
| `creatures/bugs/millipede.js` | 30 | MSPR, milliSprite, MIL_PURP, MIL_LEGP, milliTone, bodyRows, drawMilli |
| `creatures/bugs/forest-centipede.js` | 69 | GMIL, gmilliMake, gmilliPlace, gmilliTurn, gmilliSegs, gmilliBody, gmilliVol, gmilliCrawl, gmilliStep, GMSPR, gmilliSprite |
| `creatures/bugs/grasshopper.js` | 102 | GHOP, ghopOk, ghopClear, ghopAim, ghopStep, GHSPR, GH_ROWS, ghopSprite, GH_KEEP, ghopTone, ghopDraw |
| `creatures/bosses/rhino_beetle.js` | 28 | RSPR, rhinoSprite |
| `creatures/shared.js` | 13 | — |
| `creatures/npcs/worb.js` | 87 | npcs, WORB, worbFrame, worbArt, worbLight, worbBlit, drawWorb, WORBP, worbFeet, worbPlayer, npcQueue, npcFront |
| `creatures/npcs/survivor.js` | 28 | SURV, survArt, survDraw |
| `creatures/grab.js` | 29 | GRAB_MAX, grabSound, grabHolds, grabTry, grabLetGo, grabLetGoAll, grabOn, grabFree, grabBite, grabLift, grabTick |
| `creatures/undead/ghoul.js` | 164 | ghouls, GHOUL, ghoulHeave, ghoulPose, ghoulArt, ghoulView, ghoulInWater, drawGhoul, ghoulQueue, ghoulFlameOver, ghoulCut, GH_RISE, GH_GAP, ghoulPlace, ghoulRing, GH_LURE, ghoulLights, ghoulLureFind, hurtGhoul, ghoulJet, ghoulBomb, ghoulFree, ghoulUpdate, ghoulStudio |
| `creatures/undead/ghoul-pack.js` | 34 | GPACK, ghoulPackChaser, ghoulPackTick, ghoulWalkClr, ghoulPackSteer |
| `creatures/shading.js` | 6 | SHB, shadeBlack |
| `creatures/pixel-model.js` | 68 | pmGrid, pmBlot, pmBlackBody, PM_RAMPS, pmShade, pmRamp, pmLit, pmYaw, pmFacing, PM_ANG, pmLight, FLYSH, flyShade, flyShadeHim |
| `creatures/live-grid.js` | 35 | LG, lgMat, lgNew, lgClear, lgLay, lgJoin, lgKeep, lgPut, lgFinish, lgInk, lgCanvas, lgPaint, lgShade, lgNear |
| `creatures/sprite-sheet.js` | 16 | sprKey, sprSheet |
| `player/wizard.js` | 100 | WZ_RAMP, WZ_W, WZ_COLS, WZ, WZ_BCOLS, wizGrid, wizBall, wizLit, wizNear, wizPackRim, wizArt, wizRed, WIZP, BOTH, wizWind, wizTalk, WZ_RS, wizBladeTone, wizRestSword, WZ_GLOVE, WZ_WH, wizPlayerCol, wizSword, wizMoving, wizMuzzle, wizPlayer, wizRoom |
| `player/shield.js` | 43 | SHD, guardUp, guardWeight, guardStops, guardTick, SHD_ART, SHD_REST, shieldAt, shieldCell, shieldLayer |
| `player/pipe.js` | 31 | PIPE, WZ_PIPE, pipeOn, pipeGrid, restNear, pipeHeld, pipeCan, pipeTry, pipeStop, pipeHurt, pipeTick, pipePlume |
| `creatures/bugs/dragonfly.js` | 74 | dflies, DF, DF_RAMP, dflyParts, DF_EYE, dflyGrid, dflyArt, drawDfly, dflyLive, dflyAt, hurtDfly, dflyPlace, DF_CRUISE, dflyUpdate, dflyStudio, dflyQueue |
| `creatures/eye_bat.js` | 60 | EB, EB_RAMP, ebatParts, ebatGrid, ebatArt, drawEbat, EBAT_OFF, ebatPlace, ebatTick |
| `creatures/bugs/dragonfly-boss.js` | 168 | dfbs, DFB, DFB_RAMP, dfbParts, dfbGrid, dfbArt, drawDfb, dfbGround, dfbScale, DFB_SH, drawDfbShadow, DFA, DFB_PERCH, dfbSwarm, dfbPerched, dfbLive, dfbAt, hurtDfb, dfbZ, dfbPlace, dfbRail, dfbTakeOff, dfbTo, dfbFace, dfbKnock, DFZ, dfbBuzz, dfbUpdate, dfbSmash, drawDfbMark, dfCine, dfCineTick, dfbFront, dfbQueue |
| `outdoors/bog-tower.js` | 167 | bogTowers, TWR, gTowerArt, towerStatue, drawTower, TWR_RAMP, twrCol, TWR_BAY, towerLit, drawTowerStatue, towerStatueTop, TWR_R, towerOf, towerC, towerGaps, towerGapAt, towerIn, towerSolid, towerLvZ, towerLift, towerTop, towerOnTop, towerHatch, towerStat, towerHole, towerBand, towerSolid, towerPlace, towerLv, towerDrop, towerTick, towerOff, TWR_CL, towerLad, towerAct, towerClimb, towerPin, towerChest, towerFall, towerBomb, towerFxLift, towerFxFront, turtNear, towerQueue |
| `outdoors/old-fountain.js` | 150 | FTN, ftnNearStream, ftnGap, ftnLay, ftnPlants, ftnCobGrass, FTN_TONE, ftnCol, ftnArt, ftnDrawRow, FTC, ftnCentre, ftnDrawStatue |
| `outdoors/tower-inside.js` | 90 | TWKEEP, twInChestPut, TWB, twBombPut, twBombTick, DIAG, twDiag, pushDiag, diagBegin, twInReset, TWS, twAlive, twSlitAt, twTailTip, twInTick, twInQueue, TWW, twSlitDraw, twTailDraw, twInAct, twInChest, ladOut, BOGBAKE, bogBakeGet, towerSave, towerRestore, towerOutTop, towerInFromTop |
| `creatures/salamander.js` | 109 | salas, SL, SL_RAMP, SL_WALK, salParts, SL_COLS, salCol, salSpot, salGrid, salArt, salWet, drawSala, salaLive, salaAt, hurtSala, salPool, salFree, salaPlace, salaUpdate, salaStudio, salaQueue |
| `creatures/beetle-mount.js` | 111 | mounts, MT, MT_RAMP, MT_WALK, mtParts, MT_COLS, mtGrid, mtArt, mountAt, mountSpot, drawMount, mountQueue, mountUnder, mountBack, mountWith, mountReins, mountRider, mountOver, mountNoGo, mountTileAt, mountKeepDry, MT_HOP, mountHop, mountPlace, mountAct, mountOn, mountOff, mountFoes, mountTick, mountCrush |
| `creatures/eye-roller.js` | 118 | rollers, RL, RL_RAMP, RL_SPK, RL_TILT, rolParts, RL_W, RL_COLS, rolGrid, rolArt, drawRoller, rollerQueue, rolFree, rollerLive, rolWatched, hurtRoller, rollerPlace, rolMove, rolRing, rolBored, rolGo, rolStudio, rollerUpdate |
| `creatures/limbs.js` | 115 | LIMB, LIMB_HAND, limbNew, limbLegs, limbName, limbHas, limbRead, LIMB_ARM, LIMB_STEP, limbPose, LIMB_TALL, limbGrow, LIMB_FORE, limbReach, limbStride, GRAB_AT, limbBow, limbDown, bowAt, bowGrid, limbJoints, CLAW, clawFan, handR, limbGrid, limbSetup, WING_ST, WING_P, wingPose, wingCells, HOMUN |
| `creatures/balls.js` | 41 | BALL, ballsNew, BALL_S, ballHalf, ballsHuman, ballsRead, ballFace, ballW, chestLine, ballsBig, ballStack, ballsTall, ballGrids |
| `creatures/spit.js` | 53 | SPIT_G, SPIT_FX, SPIT_T, spitNew, spitRead, spitMouth, spitFrom, spitThrow, spitZ, spitTick, spitHit, spitArt, drawPrShot |
| `creatures/snake.js` | 107 | SNK, snakeNew, snakeRead, snakeOf, snakeRear, snakeRise, snakeHooded, snakeRad, SNW, snakeLong, snakeEnd, snakeSwing, SNC, snakeTaken, snakeRing, snakeCoil, snakeRow, snakeGathers, snakeGather, snakeFold, snakeFace, snakeTick, snakeRise0, snakeUp, snakeLift, snakeStand, snakeTop, snakeNeck, snakeGrid, snakeRamp, snakePress, snakeQueue, snakeHeadArt, SN_SOLID, snakeBody, snakeNear, snakePreview |
| `creatures/snake-head.js` | 40 | SNH, snhB, snakeHead, SNT, snakeTongue, snakeTongueCells, snakeLay, snakeCells, snakeHood, snakeWhole |
| `creatures/snake-sound.js` | 12 | SNV, snakeVoiced, snakeSound, protoSay, snakeVoice |
| `creatures/attacks.js` | 42 | ATK, ATKS, atkRead, atkHas, atkTail, atkIn, atkRange, atkKids, atkPick, atkSeek, atkGo, atkKid, atkTick |
| `creatures/monster-sheet.js` | 43 | MSH, mshCol, mshCols, mshNames, mshKey, mshGrid, mshCanvas, mshShrink, mshFits, mshHex, mshNear, mshRead, mshTake, mshPix, MSH_G, mshGrids, mshBody |
| `creatures/pack.js` | 27 | PACK, PKS, packLeave, packTick, packMove |
| `creatures/proto.js` | 179 | protos, PR_ROWS, PRB, PR_WAY, protoWay, protoAir, protoNew, PRL, protoAll, PRB_FAIL, protoNames, protoKeep, protoSave, protoDel, PR_MAX, protoPix, protoFit, protoFile, protoCut, PR_PAL, protoNear, PR_MATS, protoCells, protoBack, protoTurn, protoLine, PR_BIG, protoBigger, PR_HIGH, PR_G, protoSprite, protoDone, protoPosed, protoArt, protoAt, drawProto, protoQueue, protoSpawn, hurtProto, protoStep, protoReach, protoHit, protoPacks, protoAwake, protoPotter, protoUpdate |
| `creatures/monster-edits.js` | 78 | MON, monOf, MONK, monKnobs, monKRead, monOwn, monId, monDress, monRedress, monAll, monPre, monPost, monDmg, MON_BLACK, monSwap, monRamp, monSw, monCols, MON_HP, monCol, monRead, monReadVar, HOMUN0, monHomun, monTake, monDbP, monDb, monPlain, monGone, monMerge, monSave, monLoad |
| `creatures/dragons/dragon-art.js` | 212 | DRG, dragonFlat, drgLerp, drgLine, DCB, drgHide, drgScale, drgPeg, drgTube, drgSpine, DRG_WING, drgWing, DRG_UP, drgBody, drgScaled, DRG_NECK, DRG_ROOT, drgLimbs, DRG_WV, drgBent, drgLimbStep, drgLook, drgLimbLines, DRG_TIP, drgTail, drgNeck, DRG_G, drgCap, drgBare, DRG_HIT, DRG_ICE, drgIced, dragonRed, drgHurt, drgInk, drgBodyArt, drgArt, drgWhole, dragonTorn, dragonPose, drgMir, dragonLimb, dragonHeld, dragonLines, dragonView, dragonLight, dragonArt, dragonShake, drawDragon, DRG_UNRE, dragonFrost, dragonShade, dragonSwell, dragonShadeK, dragonShadeHim, drawDragonShade, DRG_UND, dragonUnder, drawDragonUnder, DRG_WIN, dragonNear, drawDragonNear, dragonMarks, dragonCard, drgBox, dragonGrown, dragonQueue |
| `creatures/dragons/dragon-legs.js` | 35 | DRG_FEET, dragonIn, dragonGait, drgTread, drgBob, drgLegOf, drgFist, drgFeetMir |
| `creatures/dragons/dragon-moves.js` | 157 | DRM, drgMove, DRG_DUST, DRG_DEAD, drgJaw, drgShot, drgSlam, drgSpan, drgGo, drgEase, DRG_SINK |
| `creatures/dragons/dragon-air.js` | 32 | drgFar, DRG_HOV, drgHang, drgVolley, dragonDrill |
| `creatures/dragons/dragon-fight.js` | 163 | dragons, dragonKind, dragonShort, dragonHead, DRG_THR, dragonFace, DRG_SPREAD, dragonWings, dragonBody, dragonOff, dragonAim, dragonReach, dragonSees, dragonNearHead, dragonTo, dragonLand, dragonSpawn, dragonStage, dragonBars, dragonShatter, dragonThaw, dragonSnort, hurtDragon, dragonDies, dragonShowDeath, dragonRest, dragonCold, dragonChilled, dragonLie, dragonOff2Air, dragonFreeze, dragonCrack, dragonFits, DRG_S, dragonStep, dragonHalf, dragonMid, dragonCentre, dragonBack, DRG_REAR, DRG_WARM, dragonReady, dragonWarm, dragonFlies, dragonCine, dragonCineTick, dragonTongue, dragonSpeak, dragonFacePic, DRG_VIEW, dragonHeadSeen, dragonSeen, dragonUpdate, dragonDrift, dragonPick, dragonBegin, dragonFire, dragonDust, dragonThrow, dragonOnWing, dragonEmber, dragonShove, dragonSpot, dragonPin |
| `creatures/dragons/green-dragon.js` | 14 | — |
| `bosses/boss-intro.js` | 44 | BSI, bossCine, bossKinds, bossBase, bossGo, bossWay, cineFollow, bossWatch, bossCineTick, BSM, pmBossTick, pmBossBack, bossRoom, bossCheck |
| `creatures/proto-cloud.js` | 25 | PCL, pclDb, pclPut, pclSend, pclDel, pclGet, pclSync |
| `creatures/undead/skull-chain.js` | 493 | skulls, SKEYE, SKREF, SKH, skN, skWrap, skullGrid, skullDir, SK_LT, skullShade, skullOoze, skullFlat, skullArt, drawSkullHead, skullTongueBack, skullFront, skullFlameOver, skullFlameRow, skullGone, skullFlameHit, skullQueue, SK_FIGHT, SK_HP, SK_START_D, skullPlace, SK_SPOT, skullSpots, SK_BODY, SK_CONE, skullInCone, skullConeLa, skullFling, skCine, skCineTick, skullWakes, skullFree, skullBlocker, skullStep, skullMouthScr, skullMouth, SK_EYES, skullEyes, skullTongueSeg, skullWeakHit, skullTongueHurt, skullBlindTo, skullTellFx, SK_STELL, skullGhouls, hurtSkull, SK_BACK, skullOpenYaw, skullShove, skullDeath, skullLetGo, skullUpdate, skullStudio, SKT_ROT, skullTongueOut, skullTongueTip, skullTongueDraw, skBugs, skBugPlace, skBugUpdate, skBugQueue, skBugDraw, skullSurfaceSpot, SK_HUNT, skRoomP, skullHuntSpot, skullHunt, SK_FLEE, skullFlee, skullSmash, skRubQ, skullRubble, skullRubbleTick, skullSpawnLarva, skullLarvaTick, drawLarva |
| `creatures/undead/skull-burp.js` | 48 | SK_BURP, skGas, SKG_COL, skGasA, skGasR, skGasIn, skullBurp, skullBurpTell, skGasTick, skGasQueue, top0, skGasPut, skGasDraw |
| `creatures/centipede-sprite.js` | 33 | CTSPR, centSprite |
| `render/lights.js` | 61 | drawLights, dodgeOp, OUT_POOL, drawLights0, dkLift, lastPoly |
| `modes/speed-test.js` | 28 | BENCH_N, benchStart, BPROF_FN, benchProf, benchProfTable, benchProfLine, benchTick, benchEnd, benchCopy |
| `render/eye-glow.js` | 23 | EYE_RED, eyeGlowInit, eyeGlowRun |
| `render/bloom.js` | 18 | bloomInit, bloomRun |
| `render/crt-shader.js` | 105 | HUD_SIG, hudSig, texPut, RETRO, retroInit, sh, mat3, b, tx, t2, vec3, crtRowsInit, crtRows, bloomToggle, sigToggle, retroOv, GQ, gqStart, gqStop, gqPoll, retroFx, g |
| `core/main-loop.js` | 8 | frame, start, invoice |
| `modes/swarm-test.js` | 15 | SWARMM, swarmDrop, gameOver, cryptWon, win, clock |
| `modes/upgrade-room.js` | 14 | UPG_BUGS, upgRect, upgSpots, upgOrb, upgStart, upgTick |
| `ui/bestiary.js` | 29 | BEST |
| `data/bestiary-art.js` | 1 | BEST_ART |
| `ui/bestiary-ui.js` | 57 | bestN, bestNote, bestHTML, showBest, pauseGame, resumeGame, rerunJob, toTitle, ovAct, ovMenu, mouseChord, SPD, setSchem |
| `ui/gamepad.js` | 49 | PAD, PAD_K, padKey, padOvItems, padOvFocus, padOvMove, padOvPress, padStep, padPick, padPoll |
| `modes/bench.js` | 15 | — |
| `pub/opening.js` | 4 | — |
| `pub/talk-lines.js` | 34 | TALK |
| `pub/encounter-stats.js` | 29 | ENC, TALK_PAL, STATS, statsLoad, statsSave, statGain, attackOdds |
| `ui/bitmap-font.js` | 60 | TFONT, TCH, tFontStrip, tText, tWrap, TBOLD, tBoldBits, dragonRunes, TBCH, tBoldStrip, tBig, tBigW, PHN, tBigA, npcSay |
| `pub/portraits.js` | 154 | FACES, FACEC, PA, PPAL, PRAMP, PEMIT, pHexRGB, PRGB, PBAY, PT, pSet, pEll, pLimb, pDot, pNrm, pBlade, fpx, pFace, pBuild, PCAN, PWALL, pWallPix, PWO, pShade, pSword |
| `pub/figures.js` | 67 | PUBC, pubTint, pubBlit, withFrontAt, JC, jorynSeatArt, jorynSlumpArt, jorynKitArt, maskArt, candleArt, mugArt, LC, localArt, drinkerArt |
| `pub/room-scene.js` | 29 | L1PUB, PUBSPOT, pubKit, PUBM, PUBDBG, pubStart, pubInit, pubLeave, pubSay, pubLine, pubAdvance, pubSfx, pubBlip, pubTemper |
| `pub/conversation.js` | 153 | pWallFor, pEnter, pSay, pPh, pCanAtk, pMood, pRest, pAttack, pSparks, pParry, pJSwing, pGuardOdds, pJResolve, pDeck, pCards, pOutcome, pAfterOutcome, pAfter, pChoose, pThreat, pPortEnd, pToRoom, pubEnd, pAct, pubAct, pTick, JFC, pDrawCards, pubMove, pubTick, pubStudioQueue, pubQueue, pubSmoke |
| `pub/talk-overlay.js` | 68 | TKC, pubCanvas, pubSkip, pubPhone, pubTopH, pubBoxH, pubBoxOn, pDrawPort, pDrawJoryn, pDrawBox, pubDraw, PUBKEY |
| `pub/cart-ride.js` | 192 | RIDE_TALK, RIDE_CRAWL, RIDE_CRAWL_COL, RIDE_STOP, RIDE_WHO, RIDE_K, RIDE, rideStart, rideInit, rideSeat, rideBars, rideCamX, rideCamY, rideSay, rideLine, rideAdvance, rideCrawlEnd, rideLogoEnd, rideOn, rideSkip, rideEnd, rideClop, rideZoom, rideTick, RIDEP, RIDE_W, rideArt, rideOutline, rideBack, rideDriver, rideSnail, rideFrontArt, RIDE_LAMP, rideLampDraw, rideLights, rideBlit, rideDraw1, rideQueue, rideFront, rideCanvas, rideDraw, rideCrawlDraw, RIDE_LOGO, rideLogoDraw |
| `studio/studio.js` | 117 | STUDIO_SUBJECTS, STK, hexRGB, studioFree, studioC, studioStage, studioIsScene, studioScene, studioSubject, studioAsP, studioPre, studioPin, studioLights, studioStart, studioInit |
| `ui/play-maps.js` | 7 | PLAYMAPS, playPainted |
| `editor/editor.js` | 232 | ED_KEY, ED_COL, ED_TOOLS, ED, edNew, edLoad, edSave, ED_SNAPK, edSnap, edPush, edRestore, edUndo, edChanged, edBlankFill, edFill, edPieces, edHits, edHit, edEdits, edOwn, edDelete, ED_GROUPS, edToolGroups, ED_TIP, edTipSet, edUI, edFileSave, edFileOpen, edToolCol, edFileName, edBox, edMsg, edTool, edToolPanel, edOnly, edBrush, edFit, edTile, edInside, edZv, ED_LTOOLS, edIsBrush, edSet, edPaintAt, edStamp, edSnap8, edLineEnd, edNearLine, edDown, edMove, edUp, edPlaying, edKey, edNextLook, edDraw, edOpen, edClose, edPlay, edBack, edReal, edBakeOn, edBakeOff, edBakeGrab, edBake, edBakeHim, edWipeLay, edEraseAt, edBldMove |
| `editor/ed-store.js` | 41 | EDS, edsOpen, edsTx, edsGet, edsAll, edsId, edsLoadCur, edsSave, edsCanDir, edsDirPick, edsFile, edsB64, edsUrl, edsImgs, edsDirSave, edsDirLoad, edsWatch |
| `editor/ed-cloud.js` | 37 | EDC, edcDb, edcPut, edcSend, edcDel, edcGet, edcSync, edcButtons |
| `editor/ed-panels.js` | 66 | ED_LAY, ED_VIS, ED_PANELS, edLayLoad, edLaySave, edHid, edSide, edSideDraw, edBarSync, edSideClick, edSideInput, edEsc, edUniqName, edDevice, edWhen, ED_KINDS, edSizeOpts, edMapsRefresh, edResize, edKeys, ED_DRAW, ED_TOOLPANEL |
| `editor/ed-assets.js` | 60 | edImg, edAssetsLoad, edAssetsChanged, edSaveFile, edAssets, edPickPng, edTexCanvas, edTexBi, edTexBox, edTexDirty, edSideDraw0, edTexPrev |
| `editor/ed-pieces.js` | 130 | ED_PCOWN, ED_PCK, edPcs, edBuiltins, edPal, edCrop, edSheet, edThumb, edMarked, edUnmark, edFname, edExport, edCustHit, edTwin, edAddPiece, edPlace, edSwap, edPlantHtml, ED_LTXT, edRepOpts, edPcHtml, edOpaque, edUpStart, edUpHtml, edUpPaint, edUpWire, edUpSave, edSideDraw1 |
| `editor/ed-heights.js` | 40 | edHStep |
| `editor/ed-lines.js` | 38 | ED_ES, ED_LNAME, edSegD, edLineGrab, edLineDel, edLineTip |
| `editor/ed-buildings.js` | 69 | edBlds, edBldNew, edBldAt, ED_DECK, edPartAt, edBldDel, edDecName, edBldList, edDecThumbs |
| `editor/ed-area.js` | 57 | edIn, edCopy, edPasteAt, edStamps, edStampsLoad |
| `editor/ed-play.js` | 75 | edPlayD, ED_TM, ED_EVK, ED_ACT, ED_FACE, edPickK, edPlL, edPlAt, edPlMove, edPlUp, edProtoDef, edPlSelQ |
| `editor/ed-interior.js` | 217 | edInn, ED_IN_T, edTools, ED_IN_COL, edGap, edFloorGo, edFloorAdd, edFloorDel, edInRoomY, edInRows, edFloorTabs, edInMode, edRm, edInFl, edDig, edInD, ED_IN_L, edInQ, edTBox, edInAt, edInDel, edInPick, edInTidy, edNWall, edRoomDel, edRoomNew, edBoxOf, edEvenBox, edInStart, edHallSegs, edDoorOk, edDoorAt, edStairAt, edTFit, edTOk, edFurnNew, edCOk, edInMove, edRoomMove, edInCopy, edFurnish, edUnfill, edOpt, edInHead, edOwnF, edTor, edRoomForm, edRoomPanel, edSetRoom, edInStep, edInOn, edFurnForm, edSelP, edInResize, ED_IN_SIZES, edInDraw, edThumbs, edThumbMake, edForces, edInFill |
| `editor/ed-rugs.js` | 19 | edRugs, edRugQ, edRugForm, edRugSet, edRugOn, edRugPic |
| `editor/ed-swarm.js` | 30 | ED_SWZ, edSwarms, edSwGround, edSwAt, edSwSnap, edSwDrag |
| `editor/ed-boss.js` | 24 | edBosses, edBsOff |
| `editor/ed-check.js` | 13 | edCheckRun, edLook |
| `editor/ed-select.js` | 140 | ED_SELK, edSelOn, edPlayL, edStack, edPicked, edPickSame, edPickNone, edSideGo, edPick, edLetGo, edPickDel, edSelDown, edPlDrag, ED_SELN, edPlName, edPlKind, edBsKind, ED_PNAME, edPcName, edBonesL, edBldFoot, edInnKind, edZN, edLayP, ED_PATS, edPat, edOuter, edPatCells, edOutCells, edHov, edHovPiece, edSelHtml, edSelPanel, edSelFresh |
| `ui/lights-switch.js` | 6 | looksOn, looksBtn |
| `modes/arena.js` | 284 | L1AR, ARENA, ARN, ARN_KINDS, ARN_HOW, arenaSpot, arenaPut, arenaDef, arenaName, arenaAdd, arenaLive, arenaClear, arenaAir, arenaDie, arenaAirs, arenaAirName, arenaRound, arenaStart, arenaTick, arenaBot, arenaDeath, arenaHeld, ARN_CSS, arenaUI, arenaOpen, arenaDraw, arenaFight, arenaMine, arenaSure, arenaGone, arenaThumbs, arenaSlot0, ARN_SL, arenaSl, arenaMake, arenaPrev, arenaSheet, arenaFileName, arenaSheetClick, arenaAtk, arenaHead, arenaSnake, arenaClaws, arenaHands, arenaWings, ARN_SP, arenaSpit, arenaSpitInput, arenaSpitPics, ARN_BL, arenaPiece, arenaBalls, arenaBallClick, arenaBallInput, arenaLimbs, arenaPins, arenaFace, arenaPin, arenaKeep, arenaMsg, arenaPick, arenaPic, arenaSel, arenaClick, arenaRead, arenaInput, arenaTexKey, arenaTexs, arenaFloor, arenaFloors, arenaDrop, arenaEdit, ARN_WAN, arenaWan, arenaWanInput, arenaWatch, ARN_ML, arenaMon, arenaSaves, arenaColsOf, arenaCols, arenaMonPrev, arenaMonInput, arenaNew, arenaSaved, arenaMonClick |
| `debug/frame-guard.js` | 7 | errShow |
| `core/boot.js` | 5 | — |
