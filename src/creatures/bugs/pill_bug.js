// Pill bug: a small bug, drawn by drawMite in draw().
piece('pill_bug',{kind:'bug',bug:'pill',label:"Pill bug",studio:['pill'],
art(m,s){// drawn from drawMite in draw() when m.kind==='pill'; returns CONT to let it go on
if(m.ball>0){ctx.fillStyle='#34383e';ctx.beginPath();ctx.arc(0,0,s*1.05,0,6.283);ctx.fill();ctx.strokeStyle='#5a5f66';ctx.lineWidth=2;for(const q of[-.4,0,.4]){ctx.beginPath();ctx.moveTo(q*s,-s);ctx.quadraticCurveTo(q*s+s*.3,0,q*s,s);ctx.stroke()}ctx.restore();return}
      const w=Math.sin(m.step+m.ph)*s*.3*Math.min(1,m.spd/1.2);ctx.strokeStyle='#15110c';ctx.lineWidth=Math.max(1,TS*.035);legs(s*1.4,w,4,1);ctx.fillStyle='#34383e';ctx.beginPath();ctx.ellipse(0,0,s*1.25,s*.85,0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1;ctx.stroke();ctx.strokeStyle='#5a5f66';ctx.lineWidth=1.5;ctx.beginPath();for(const q of[-.6,-.2,.2,.6]){ctx.moveTo(q*s,-s*.8);ctx.lineTo(q*s,s*.8)}ctx.stroke();ctx.restore();return
return CONT}});
