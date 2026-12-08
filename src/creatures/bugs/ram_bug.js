// Ram bug: a small bug, drawn by drawMite in draw().
piece('ram_bug',{kind:'bug',bug:'ram',label:"Ram bug",studio:['ram'],
art(m){// drawn from drawMite in draw() when m.kind==='ram'; returns CONT to let it go on
const Rr=Math.max(3,Math.round(m.r*1.45*TS*dpr)),ai=((Math.round(m.h/6.283*16)%16)+16)%16,fr=m.spd>.15?Math.floor(m.step*.7+m.ph)%4:0,sp=ramSprite(Rr,ai,fr),w=sp.width/dpr,jx=m.rs==='wind'?Math.round(Math.sin(t*60)*1.2):0;ctx.drawImage(sp,Math.round((X(m.x)-w/2+jx)*dpr)/dpr,Math.round((Y(m.y)-w/2)*dpr)/dpr,w,w);return
return CONT}});
// its sprite (moved from creatures/bug-sprites.js)
// the ram bug, top-down like the mites: a squat domed back and a broad bone shield over the head (the rhino's dull bone), three pairs of short thin legs
const RMSPR=new Map();
function ramSprite(Rr,ai,fr){const key=Rr*64+ai*4+fr;let c=RMSPR.get(key);if(c)return c;const S=Rr*5+3;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.rotate(ai/16*6.283);const r=Rr;
  g.strokeStyle='#04050a';g.lineWidth=.72;g.beginPath();for(let k=0;k<3;k++){const f=k/2-.5,bx=f*r*1.5-r*.1,ph=(fr+k)%2?1:-1;for(const sd of[-1,1]){const sw=ph*sd*r*.22,kx=bx+f*r*.35+sw*.4,ky=sd*r*1.08,fx=bx+f*r*.8+sw,fy=sd*r*1.45;g.moveTo(bx,sd*r*.5);g.lineTo(kx,ky);g.lineTo(fx,fy)}}g.stroke();
  const plate=(x,rx,ry,col,edge)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,0,rx,ry,0,0,6.283);g.fill();g.fillStyle=edge;g.fillRect(Math.round(x-rx*.5),Math.round(-ry*.75),Math.max(1,Math.round(rx)),1)};
  plate(-r*.6,r*.6,r*.78,'#0c1019','#1c2438');plate(-r*.1,r*.62,r*.92,'#121828','#26304a');
  g.fillStyle='#05070c';g.fillRect(Math.round(-r*.42),Math.round(-r*.8),1,Math.round(r*1.6));
  // the shield: a wide bone plate over the head, worn and dark at its back edge, two blunt knobs at the front
  g.fillStyle='#2a261e';g.beginPath();g.ellipse(r*.55,0,r*.42,r*1.02,0,0,6.283);g.fill();g.fillStyle='#5a5446';g.beginPath();g.ellipse(r*.65,0,r*.36,r*.92,0,0,6.283);g.fill();
  g.fillStyle='#7a725e';g.fillRect(Math.round(r*.9),Math.round(-r*.5),1,Math.max(1,Math.round(r*1)));for(const sd of[-1,1]){g.fillRect(Math.round(r*.98),Math.round(sd*r*.55-(sd<0?1:0)),Math.max(1,Math.round(r*.18)),1)}
  g.fillStyle='#2a261e';g.fillRect(Math.round(r*.5),Math.round(-r*.3),1,1);g.fillRect(Math.round(r*.62),Math.round(r*.25),1,1);if(NESA){g.fillStyle='#6dff4a';for(const sd of[-1,1])g.fillRect(Math.round(r*1.0),Math.round(sd*r*.3-(sd<0?1:0)),1,1)}/* nes: eyes under the shield's front edge */
  const id=g.getImageData(0,0,S,S);if(id&&id.data){const d=id.data;for(let q=3;q<d.length;q+=4)d[q]=d[q]>90?255:0;g.putImageData(id,0,0)}RMSPR.set(key,c);return c}
