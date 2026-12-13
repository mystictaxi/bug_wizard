// Pickups: things lying out to take (drops[], by d.kind). Toned like props, never glowing. Drawn by drawDrops (src/render/draw.js):
// boosts, bombs and armour as orbs through drawPickOrb, fuel as a can; one hidden in furniture (d.hid) shows once that burns.
piece('fuel_can',{kind:'pickup',label:'Fuel canister',studio:['fuel_can'],drawnBy:'drawDrops (src/render/draw.js), d.kind \'fuel\''});
piece('boost_orb',{kind:'pickup',label:'Boost orb',studio:['boost_orb'],drawnBy:'drawPickOrb / drawMod (src/render/draw.js), d.kind \'mod\' (d.mod names the boost)'});
piece('bomb_pickup',{kind:'pickup',label:'Bombs',studio:['bomb_pickup'],drawnBy:'drawPickOrb / drawTopUp (src/render/draw.js), d.kind \'bombs\''});
piece('armour_pickup',{kind:'pickup',label:'Armour',studio:['armour_pickup'],drawnBy:'drawPickOrb / drawTopUp (src/render/draw.js), d.kind \'armor\' (\'shield\' from the old supply crates)'});
