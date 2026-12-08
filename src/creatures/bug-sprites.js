// hard alpha edges: alpha > thr becomes opaque, else cleared (kept out of draw(), which is too big for the JIT to optimize)
const VSPR=new Map(),VEC_SPR={mite:9,big:9,sticky:5,acid:9,pill:9,slug:4};function alphaCut(d,thr){for(let q=3,n=d.length;q<n;q+=4)if(d[q])d[q]=d[q]>thr?255:0}
function crisp(){const w=cv.width,h=cv.height;if(!w||!h)return;let id;try{id=ctx.getImageData(0,0,w,h)}catch(e){return}if(!id||!id.data)return;const d=id.data;for(let y=0;y<h;y++){const by=(y&3)*4;let i=y*w*4;for(let x=0;x<w;x++,i+=4){const q=QT[by+(x&3)];d[i]=q[d[i]];d[i+1]=q[d[i+1]];d[i+2]=q[d[i+2]]}}ctx.putImageData(id,0,0)}
function pitVis(x,y){if(!pit)return 1;const tx=Math.floor(x),ty=Math.floor(y);if(tx<0||ty<0||tx>=W||ty>=H||!pit[tx+ty*W])return 1;for(let q=1;q<=7;q++){const k=tx+(ty-q)*W;if(ty-q<0)return 0;if(!pit[k])return solid[k]?0:Math.max(0,1-(y-(ty-q+1))*.24)}return 0}
// carapace crawler sprites: rasterized once per size/angle/leg-frame, hard pixel edges
const CSPR=new Map();
function carSprite(Rr,ai,fr){const key=Rr*64+ai*4+fr;let c=CSPR.get(key);if(c)return c;const S=Rr*7+3;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.rotate(ai/16*6.283);const r=Rr;
  // legs: 5 pairs, jointed, splayed, alternating tripod per frame; hair-thin (under a pixel before the hard edge, so one pixel after) and short
  g.strokeStyle='#04050a';g.lineWidth=.72;g.lineCap='butt';g.beginPath();for(let k=0;k<5;k++){const f=k/4-.5,bx=f*r*2.2,ph=(fr+k)%2?1:-1;for(const sd of[-1,1]){const sw=ph*sd*r*.26,kx=bx+f*r*.6+sw*.4,ky=sd*r*1.12,fx=bx+f*r*1.35+sw,fy=sd*r*1.62;g.moveTo(bx,sd*r*.45);g.lineTo(kx,ky);g.lineTo(fx,fy)}}g.stroke();
  // abdomen plates, back to front, overlapping
  const plate=(x,rx,ry,col,edge)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,0,rx,ry,0,0,6.283);g.fill();g.fillStyle=edge;g.fillRect(Math.round(x-rx*.5),Math.round(-ry*.75),Math.max(1,Math.round(rx)),1)};
  plate(-r*1.25,r*.55,r*.55,'#0c1019','#1c2438');plate(-r*.75,r*.62,r*.78,'#121828','#26304a');plate(-r*.15,r*.62,r*.9,'#151c2e','#2c3854');plate(r*.45,r*.55,r*.8,'#131a2a','#2a3550');
  g.fillStyle='#05070c';for(const x of[-r*1,-r*.45,r*.15])g.fillRect(Math.round(x),Math.round(-r*.7),1,Math.round(r*1.4));
  // spines along the back
  g.fillStyle='#2e3a5a';for(const x of[-r*1.2,-r*.7,-r*.15,r*.4])g.fillRect(Math.round(x),0,1,1);
  // head, mandibles, antennae
  g.fillStyle='#07090f';g.beginPath();g.ellipse(r*1.05,0,r*.42,r*.45,0,0,6.283);g.fill();g.strokeStyle='#04050a';g.beginPath();g.moveTo(r*1.35,-r*.3);g.lineTo(r*1.8,-r*.2);g.lineTo(r*1.75,0);g.moveTo(r*1.35,r*.3);g.lineTo(r*1.8,r*.2);g.lineTo(r*1.75,0);const aw=(fr%2?1:-1)*r*.25;g.moveTo(r*1.2,-r*.25);g.lineTo(r*2.1,-r*.9+aw);g.lineTo(r*3,-r*1.1+aw);g.moveTo(r*1.2,r*.25);g.lineTo(r*2.1,r*.9-aw);g.lineTo(r*3,r*1.1-aw);g.stroke();
  g.fillStyle=NESA?'#6dff4a':'#8a9cc8'/* nes: every bug's eyes the bright green */;g.fillRect(Math.round(r*1.15),Math.round(-r*.3),1,1);g.fillRect(Math.round(r*1.15),Math.round(r*.2),1,1);
  // hard pixel edges
  const id=g.getImageData(0,0,S,S);if(id&&id.data){const d=id.data;for(let q=3;q<d.length;q+=4)d[q]=d[q]>90?255:0;g.putImageData(id,0,0)}CSPR.set(key,c);return c}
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
const RSPR=new Map();
// the rhino beetle, top-down like the mites (carSprite): heavy ridged wing cases, a shield over the thorax, one long hooked horn and a stub, six thick jointed legs; same near-black blue as the swarm, dull bone horn
function rhinoSprite(Rr,ai,fr){const key=(Rr*16+ai)*4+fr;let c=RSPR.get(key);if(c)return c;const S=Rr*5+5;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.rotate(ai/16*6.283);const r=Rr,lw=Math.max(1,Math.round(r/7));
  // legs: three pairs off the thorax, knees out, feet back; a tripod gait
  g.strokeStyle='#04050a';g.lineWidth=lw+1;g.lineCap='square';g.lineJoin='miter';g.beginPath();[[.55,.35],[.2,-.05],[-.15,-.55]].forEach(([bx,fx],k)=>{for(const sd of[-1,1]){const ph=((fr+k+(sd>0?1:0))%2?1:-1)*r*.14;g.moveTo(bx*r,sd*r*.45);g.lineTo(bx*r+r*.25+ph,sd*r*1.05);g.lineTo(fx*r+ph,sd*r*1.45)}});g.stroke();
  g.strokeStyle='#1a2236';g.lineWidth=1;g.beginPath();[[.55],[.2],[-.15]].forEach(([bx],k)=>{for(const sd of[-1,1]){const ph=((fr+k+(sd>0?1:0))%2?1:-1)*r*.14;g.moveTo(bx*r+r*.05,sd*r*.55);g.lineTo(bx*r+r*.22+ph,sd*r*.98)}});g.stroke();
  // wing cases: two halves, ridged, a dark seam down the middle, a worn edge catching light on the outside
  g.fillStyle='#04050a';g.beginPath();g.ellipse(-r*.38,0,r*1.12,r*.86,0,0,6.283);g.fill();
  for(const sd of[-1,1]){g.fillStyle='#121828';g.beginPath();g.ellipse(-r*.38,sd*r*.02,r*1.04,r*.8,0,sd<0?Math.PI:0,sd<0?6.283:Math.PI);g.fill();
    g.strokeStyle='#0a0e18';g.lineWidth=1;for(const q of[.3,.55]){g.beginPath();g.ellipse(-r*.42,0,r*.98,r*.8*q,0,sd<0?Math.PI*1.08:Math.PI*.08,sd<0?Math.PI*1.92:Math.PI*.92);g.stroke()}
    g.strokeStyle=sd<0?'#2a3550':'#1c2438';g.beginPath();g.ellipse(-r*.38,0,r*1.0,r*.76,0,sd<0?Math.PI*1.15:Math.PI*.15,sd<0?Math.PI*1.7:Math.PI*.7);g.stroke()}
  g.fillStyle='#04050a';g.fillRect(Math.round(-r*1.4),0,Math.round(r*1.6),1);
  // thorax shield, then the head tucked under it
  g.fillStyle='#04050a';g.beginPath();g.ellipse(r*.58,0,r*.5,r*.68,0,0,6.283);g.fill();g.fillStyle='#0e1320';g.beginPath();g.ellipse(r*.58,0,r*.44,r*.62,0,0,6.283);g.fill();
  g.strokeStyle='#26304a';g.beginPath();g.ellipse(r*.58,0,r*.4,r*.56,0,Math.PI*1.2,Math.PI*1.75);g.stroke();
  g.fillStyle='#07090f';g.beginPath();g.ellipse(r*1.02,0,r*.24,r*.3,0,0,6.283);g.fill();
  // horns: a stub off the shield, the long one off the head hooking up at the tip
  g.fillStyle='#2a261e';g.beginPath();g.moveTo(r*.85,-r*.1);g.lineTo(r*1.12,0);g.lineTo(r*.85,r*.1);g.closePath();g.fill();
  g.fillStyle='#04050a';g.beginPath();g.moveTo(r*1.08,-r*.17);g.quadraticCurveTo(r*1.6,-r*.2,r*1.95,-r*.42);g.lineTo(r*1.9,-r*.12);g.quadraticCurveTo(r*1.6,r*.14,r*1.08,r*.17);g.closePath();g.fill();
  g.fillStyle='#5a5446';g.beginPath();g.moveTo(r*1.12,-r*.11);g.quadraticCurveTo(r*1.58,-r*.13,r*1.88,-r*.34);g.lineTo(r*1.84,-r*.16);g.quadraticCurveTo(r*1.56,r*.08,r*1.12,r*.11);g.closePath();g.fill();
  g.fillStyle='#7a725e';g.fillRect(Math.round(r*1.2),Math.round(-r*.1),Math.round(r*.4),1);g.fillStyle='#2a261e';g.fillRect(Math.round(r*1.75),Math.round(-r*.3),Math.max(1,Math.round(r*.1)),Math.max(1,Math.round(r*.12)));
  // eyes
  g.fillStyle=NESA?'#6dff4a':'#8a9cc8'/* nes: every bug's eyes the bright green */;g.fillRect(Math.round(r*1.05),Math.round(-r*.24),1,1);g.fillRect(Math.round(r*1.05),Math.round(r*.2),1,1);
  // nicks and scratches on the wing cases: old, not glossy
  g.fillStyle='#04050a';for(const[x,y]of[[-.9,-.45],[-.2,-.55],[-.6,.4],[.05,.5],[-1.1,.15]])g.fillRect(Math.round(x*r),Math.round(y*r),1,1);
  const id=g.getImageData(0,0,S,S);if(id&&id.data){const d=id.data;for(let q=3;q<d.length;q+=4)d[q]=d[q]>90?255:0;g.putImageData(id,0,0)}RSPR.set(key,c);return c}
const MSPR=new Map();
function milliSprite(Rr,ai,fr,type){const key=((Rr*16+ai)*4+fr)*3+type;let c=MSPR.get(key);if(c)return c;const S=Rr*6+3;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.rotate(ai/16*6.283);const r=Rr;
  g.strokeStyle='#04050a';g.lineWidth=1;g.lineCap='square';const wv=[-.45,-.15,.15,.45][fr]*r;
  if(type!==2){g.beginPath();for(const sd of[-1,1]){g.moveTo(0,sd*r*.5);g.lineTo(wv*sd,sd*r*1.7)}g.stroke()}
  g.fillStyle=type===2?'#07090f':'#121726';g.beginPath();g.ellipse(0,0,r*(type===1?.8:1.05),r*(type===1?.75:.95),0,0,6.283);g.fill();
  if(type===0){g.fillStyle='#283350';g.fillRect(Math.round(-r*.4),Math.round(-r*.75),Math.max(1,Math.round(r*.8)),1);g.fillStyle='#04050a';g.fillRect(Math.round(-r*.9),Math.round(-r*.6),1,Math.round(r*1.2))}
  if(type===1){g.beginPath();g.moveTo(-r*.6,-r*.3);g.lineTo(-r*1.6,-r*.7);g.moveTo(-r*.6,r*.3);g.lineTo(-r*1.6,r*.7);g.stroke()}
  if(type===2){const aw=(fr%2?1:-1)*r*.3;g.beginPath();g.moveTo(r*.6,-r*.3);g.lineTo(r*1.6,-r*.9+aw);g.lineTo(r*2.5,-r*1+aw);g.moveTo(r*.6,r*.3);g.lineTo(r*1.6,r*.9-aw);g.lineTo(r*2.5,r*1-aw);g.moveTo(r*.8,-r*.2);g.lineTo(r*1.3,0);g.moveTo(r*.8,r*.2);g.lineTo(r*1.3,0);g.stroke();g.fillStyle=NESA?'#6dff4a':'#8a9cc8'/* nes: every bug's eyes the bright green */;g.fillRect(Math.round(r*.3),Math.round(-r*.5),1,1);g.fillRect(Math.round(r*.3),Math.round(r*.4),1,1)}
  const id=g.getImageData(0,0,S,S);if(id&&id.data){const d=id.data;for(let q=3;q<d.length;q+=4)d[q]=d[q]>90?255:0;g.putImageData(id,0,0)}MSPR.set(key,c);return c}
