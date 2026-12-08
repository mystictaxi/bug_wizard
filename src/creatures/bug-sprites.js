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
