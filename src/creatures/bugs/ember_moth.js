// Ember moth: a small bug, drawn by drawMite in draw().
piece('ember_moth',{kind:'bug',bug:'moth',label:"Ember moth",studio:['moth'],
art(m,s){// drawn from drawMite in draw() when m.kind==='moth'; returns CONT to let it go on
ctx.restore();return;/* nes: drawn as a sprite over the dark (nesMoths) */
}});
