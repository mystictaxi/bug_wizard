// Ember moth: a small bug, drawn by drawMite in draw().
piece('ember_moth',{kind:'bug',bug:'moth',label:"Ember moth",studio:['moth'],
art(m,s){// drawn from drawMite in draw() when m.kind==='moth'; returns CONT to let it go on
if(NESA){ctx.restore();return}/* nes: drawn as a sprite over the dark (nesMoths) */const fl=Math.abs(Math.sin(t*34+m.ph));ctx.shadowColor='#4aa8ff';ctx.shadowBlur=12;for(const sg of[-1,1]){ctx.fillStyle='rgba(90,160,255,.6)';ctx.beginPath();ctx.ellipse(-s*.2,sg*s*(.5+.4*fl),s*1.1,s*(.3+.5*fl),sg*.5,0,6.283);ctx.fill();ctx.fillStyle='rgba(20,40,110,.6)';ctx.beginPath();ctx.arc(-s*.3,sg*s*(.6+.4*fl),s*.18,0,6.283);ctx.fill()}ctx.fillStyle='#bfe4ff';ctx.beginPath();ctx.ellipse(0,0,s*.75,s*.3,0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(170,215,255,.7)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(s*.6,-s*.1);ctx.quadraticCurveTo(s*1.2,-s*.6,s*1.4,-s*.4);ctx.moveTo(s*.6,s*.1);ctx.quadraticCurveTo(s*1.2,s*.6,s*1.4,s*.4);ctx.stroke();ctx.restore();return
return CONT}});
