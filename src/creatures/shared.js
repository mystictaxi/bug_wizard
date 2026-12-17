// creature pieces still drawn by shared code (no file of their own yet): drawnBy names where.
// bug: the game's own kind name (m.kind / f.kind, studio subject, bestiary save key), kept as it is.
piece('mite',{kind:'bug',bug:'slick',label:"Mite",studio:['slick'],drawnBy:'drawMite (carSprite in creatures/bug-sprites.js)'});
piece('big_mite',{kind:'bug',bug:'big',label:"Big mite",studio:['big'],drawnBy:'drawMite'});
piece('sticky_grub',{kind:'bug',bug:'sticky',label:"Sticky grub",studio:['sticky'],drawnBy:'drawMite'});
piece('fume_tick',{kind:'bug',bug:'acid',label:"Fume tick",studio:['acid'],drawnBy:'drawMite'});
piece('wasp',{kind:'bug',bug:'wasp',label:"Wasp",studio:['wasp'],drawnBy:'draw (wasps)'});
piece('spider',{kind:'boss',bug:'spider',label:"Spider",studio:['spider'],drawnBy:'draw (foes)'});
piece('bombardier',{kind:'boss',bug:'bomber',label:"Bombardier",studio:['bomber'],drawnBy:'draw (foes)'});
piece('skull_crab',{kind:'boss',bug:'skull',label:"Skull crab",studio:['skull'],drawnBy:'draw (foes)'});
piece('centipede',{kind:'boss',bug:'centipede',label:"Centipede",studio:['centipede'],drawnBy:'drawBoss (bosses/centipede-fight.js), centSprite (creatures/centipede-sprite.js)'});
piece('player',{kind:'char',label:"Player (the exterminator)",studio:['player','pigplayer'],drawnBy:'drawPlayer, drawPlayerLit (render/draw-player.js)'});
piece('survivor',{kind:'char',label:"Survivor",studio:['survivor'],drawnBy:'draw (folk)'});
