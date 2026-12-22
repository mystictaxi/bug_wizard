// Pickups: things lying out to take (drops[], by d.kind). Toned like props, never glowing. Drawn by drawDrops (src/render/draw-creatures.js):
// boosts, bombs and tonics as orbs or the thing itself through drawPickOrb, mana as a bottle; one hidden in furniture (d.hid) shows once that burns.
piece('mana_bottle',{kind:'pickup',label:'Mana bottle',studio:['mana_bottle'],drawnBy:'drawDrops (src/render/draw-creatures.js), d.kind \'mana\''});
piece('boost_orb',{kind:'pickup',label:'Boost orb',studio:['boost_orb'],drawnBy:'drawPickOrb / drawMod (src/render/draw.js), d.kind \'mod\' (d.mod names the boost)'});
piece('bomb_pickup',{kind:'pickup',label:'Bombs',studio:['bomb_pickup'],drawnBy:'drawPickOrb / drawTopUp (src/render/draw.js), d.kind \'bombs\''});
piece('shield_pickup',{kind:'pickup',label:'Shield (a few seconds unhurt; the castle\'s caches)',studio:['shield_pickup'],drawnBy:'drawDrops (src/render/draw-creatures.js), d.kind \'shield\''});
piece('cure_kit',{kind:'pickup',label:'Tonic (takes a little exhaustion off; up to 3 carried)',studio:['cure_kit'],drawnBy:'drawPickOrb / drawTopUp (src/render/draw.js), d.kind \'kit\''});
