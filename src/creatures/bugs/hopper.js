// Hopper: a small bug, drawn by drawMite in draw().
piece('hopper',{kind:'bug',bug:'flea',label:"Hopper",studio:['flea'],
art(m){// drawn from drawMite in draw() when m.kind==='flea'; returns CONT to let it go on
const Rr=Math.max(3,Math.round(m.r*1.45*TS*dpr)),ai=((Math.round(m.h/6.283*16)%16)+16)%16,z=(m.hz||0)*TS*1.1,sp=fleaSprite(Rr,ai,(m.hz||0)>.1),w=sp.width/dpr;if(z>1){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(X(m.x),Y(m.y)+TS*.05,m.r*TS*(1.1-.3*m.hz),m.r*TS*.5*(1.1-.3*m.hz),0,0,6.283);ctx.fill()}ctx.drawImage(sp,Math.round((X(m.x)-w/2)*dpr)/dpr,Math.round((Y(m.y)-w/2-z)*dpr)/dpr,w,w);return
return CONT}});
// its sprite (moved from creatures/bug-sprites.js)
// the hopper (a flea), top-down like the mites: a high narrow humped body, small head, two long hind legs folded along its sides, short fore legs; legs kick out while it is in the air
const FLSPR=new Map();
function fleaSprite(Rr,ai,air){const key=Rr*64+ai*2+(air?1:0);let c=FLSPR.get(key);if(c)return c;const S=Rr*6+3;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.rotate(ai/16*6.283);const r=Rr;
  // fore legs: short, thin
  g.strokeStyle='#04050a';g.lineWidth=.72;g.beginPath();for(const sd of[-1,1]){g.moveTo(r*.45,sd*r*.35);g.lineTo(r*.85,sd*r*.75);g.lineTo(r*1.1,sd*r*.8);g.moveTo(r*.1,sd*r*.45);g.lineTo(r*.25,sd*r*.95)}g.stroke();
  // the jumping legs: a thick thigh along each side, the shin folded forward under it on the ground, both kicked straight out behind in the air
  for(const sd of[-1,1]){g.fillStyle='#0a0e18';g.save();if(air){g.translate(-r*.5,sd*r*.55);g.rotate(sd*.25);g.beginPath();g.ellipse(-r*.55,0,r*.75,r*.2,0,0,6.283);g.fill();g.restore();g.beginPath();g.moveTo(-r*1.6,sd*r*.95);g.lineTo(-r*2.4,sd*r*1.25);g.stroke()}
    else{g.translate(-r*.2,sd*r*.62);g.rotate(-sd*.12);g.beginPath();g.ellipse(-r*.3,0,r*.8,r*.22,0,0,6.283);g.fill();g.fillStyle='#1c2438';g.fillRect(Math.round(-r*.7),Math.round(-r*.05),Math.max(1,Math.round(r*.6)),1);g.restore();g.beginPath();g.moveTo(-r*1.15,sd*r*.75);g.lineTo(r*.25,sd*r*1.0);g.stroke()}}
  // body: a high narrow hump, a seam down the back, small head
  g.fillStyle='#0c1019';g.beginPath();g.ellipse(-r*.2,0,r*1.0,r*.52,0,0,6.283);g.fill();g.fillStyle='#151c2e';g.beginPath();g.ellipse(-r*.15,0,r*.75,r*.34,0,0,6.283);g.fill();
  g.fillStyle='#2c3854';g.fillRect(Math.round(-r*.65),0,Math.max(1,Math.round(r*1)),1);g.fillStyle='#05070c';for(const x of[-r*.6,-r*.15])g.fillRect(Math.round(x),Math.round(-r*.42),1,Math.round(r*.84));
  g.fillStyle='#07090f';g.beginPath();g.ellipse(r*.85,0,r*.28,r*.26,0,0,6.283);g.fill();g.fillStyle=NESA?'#6dff4a':'#8a9cc8'/* nes: every bug's eyes the bright green */;g.fillRect(Math.round(r*.92),Math.round(-r*.2),1,1);g.fillRect(Math.round(r*.92),Math.round(r*.12),1,1);
  const id=g.getImageData(0,0,S,S);if(id&&id.data){const d=id.data;for(let q=3;q<d.length;q+=4)d[q]=d[q]>90?255:0;g.putImageData(id,0,0)}FLSPR.set(key,c);return c}
