// Helm bug: a small bug, drawn by drawMite in draw().
piece('helm_bug',{kind:'bug',bug:'helm',label:"Helm bug",studio:['helm'],
art(m){// drawn from drawMite in draw() when m.kind==='helm'; returns CONT to let it go on
const Rr=Math.max(3,Math.round(m.r*1.45*TS*dpr)),ai=((Math.round(m.h/6.283*16)%16)+16)%16,fr=m.spd>.15?Math.floor(m.step*.7+m.ph)%4:0,sp=helmSprite(Rr,ai,fr,m.tink&&t-m.tink<.08?1:0),w=sp.width/dpr;ctx.drawImage(sp,Math.round((X(m.x)-w/2)*dpr)/dpr,Math.round((Y(m.y)-w/2)*dpr)/dpr,w,w);return
return CONT}});
// its sprite (moved from creatures/bug-sprites.js)
// the helm bug, top-down like the ram bug: a short dark segmented back, six legs, and a broad iron-dark helm over the front half (wider than the body, a raised ridge, grooves, a nicked rim), two small pink eyes in the slit under its front edge. The helm's face flashes when flame glances off it
const HMSPR=new Map();
function helmSprite(Rr,ai,fr,hot){const key=((Rr*64+ai*4+fr)*2)+hot;let c=HMSPR.get(key);if(c)return c;const S=Rr*5+3;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.rotate(ai/16*6.283);const r=Rr;
  g.strokeStyle='#04050a';g.lineWidth=.72;g.beginPath();for(let k=0;k<3;k++){const f=k/2-.5,bx=f*r*1.4-r*.2,ph=(fr+k)%2?1:-1;for(const sd of[-1,1]){const sw=ph*sd*r*.2,kx=bx+f*r*.3+sw*.4,ky=sd*r*1.02,fx=bx+f*r*.7+sw,fy=sd*r*1.38;g.moveTo(bx,sd*r*.45);g.lineTo(kx,ky);g.lineTo(fx,fy)}}g.stroke();
  // the back: a soft ribbed abdomen, dull and warm: the weak spot
  g.fillStyle='#120a0e';g.beginPath();g.ellipse(-r*.5,0,r*.68,r*.74,0,0,6.283);g.fill();
  g.fillStyle='#2e1a20';g.beginPath();g.ellipse(-r*.55,0,r*.5,r*.56,0,0,6.283);g.fill();
  g.fillStyle='#4a2c30';g.fillRect(Math.round(-r*.85),-1,Math.round(r*.6),1);
  g.fillStyle='#120a0e';for(const gx of[-.95,-.65,-.35])g.fillRect(Math.round(r*gx),Math.round(-r*.5),1,Math.round(r*1.0));
  // the helm: a flared shield over the head and fore half, wider than the body, rim nicked, a ridge down the middle
  g.fillStyle='#14161e';g.beginPath();g.ellipse(r*.42,0,r*.62,r*1.2,0,0,6.283);g.fill();
  g.fillStyle=hot?'#6a5a48':'#3a4152';g.beginPath();g.ellipse(r*.47,0,r*.52,r*1.08,0,0,6.283);g.fill();
  g.fillStyle=hot?'#9a8462':'#525a6e';g.beginPath();g.ellipse(r*.55,0,r*.34,r*.78,0,0,6.283);g.fill();
  g.fillStyle='#0d0f16';g.fillRect(Math.round(r*.2),Math.round(-r*.85),1,Math.round(r*1.7));
  g.fillStyle=hot?'#d8c090':'#767e92';g.fillRect(Math.round(r*.05),-1,Math.round(r*.9),1);/* the ridge */
  g.fillStyle='#07080c';g.fillRect(Math.round(r*.4),Math.round(r*1.05),1,1);g.fillRect(Math.round(r*.3),Math.round(-r*1.1),1,1);/* nicks in the rim */
  // eyes in the slit under the front edge
  g.fillStyle=NESA?'#6dff4a':'#ff5a7a';for(const sd of[-1,1])g.fillRect(Math.round(r*.92),Math.round(sd*r*.32-(sd<0?1:0)),1,1);
  const id=g.getImageData(0,0,S,S);if(id&&id.data){const d=id.data;for(let q=3;q<d.length;q+=4)d[q]=d[q]>90?255:0;g.putImageData(id,0,0)}HMSPR.set(key,c);return c}
