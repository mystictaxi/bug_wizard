// Rhino beetle: a boss (bosses/beetle.js moves it), drawn in draw() from this sprite.
piece('rhino_beetle',{kind:'boss',bug:'beetle',label:"Rhino beetle",studio:['beetle'],drawnBy:'draw (beetles)'});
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
