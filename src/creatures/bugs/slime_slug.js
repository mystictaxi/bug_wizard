// Slime slug: a small bug, drawn by drawMite in draw().
piece('slime_slug',{kind:'bug',bug:'slug',label:"Slime slug",studio:['slug'],
art(m,s){// drawn from drawMite in draw() when m.kind==='slug'; returns CONT to let it go on
const pu=1+Math.sin(t*4+m.ph)*.08;ctx.fillStyle='#161c2c';ctx.beginPath();ctx.ellipse(-s*.2,0,s*1.5*pu,s*.75/pu,0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(255,220,160,.2)';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='rgba(255,220,170,.28)';ctx.beginPath();ctx.ellipse(-s*.3,-s*.25,s*.8,s*.2,0,0,6.283);ctx.fill();ctx.strokeStyle='#7a5420';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(s*.9,-s*.2);ctx.lineTo(s*1.5,-s*.55);ctx.moveTo(s*.9,s*.2);ctx.lineTo(s*1.5,s*.55);ctx.stroke();ctx.fillStyle='#2a1a08';ctx.beginPath();ctx.arc(s*1.5,-s*.55,s*.12,0,6.283);ctx.arc(s*1.5,s*.55,s*.12,0,6.283);ctx.fill();ctx.restore();return
return CONT}});
