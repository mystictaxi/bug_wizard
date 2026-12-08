// Locust: a small bug, drawn by drawMite in draw().
piece('locust',{kind:'bug',bug:'locust',label:"Locust",studio:['locust'],
art(m,s){// drawn from drawMite in draw() when m.kind==='locust'; returns CONT to let it go on
const fl=Math.sin(m.step);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(s*.3,s*1.2,s*1.3,s*.5,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(200,190,140,.45)';for(const sg of[-1,1]){ctx.beginPath();ctx.ellipse(-s*.3,sg*s*(.5+.4*Math.abs(fl)),s*1.3,s*.35,sg*.3,0,6.283);ctx.fill()}ctx.fillStyle='#4a5218';ctx.beginPath();ctx.ellipse(0,0,s*1.4,s*.45,0,0,6.283);ctx.fill();ctx.fillStyle='#2a2e0c';ctx.beginPath();ctx.arc(s*1.3,0,s*.4,0,6.283);ctx.fill();ctx.strokeStyle='#2a2e0c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-s*.2,0);ctx.lineTo(-s*1.1,-s*.9);ctx.moveTo(-s*.2,0);ctx.lineTo(-s*1.1,s*.9);ctx.stroke();ctx.restore();return
return CONT}});
