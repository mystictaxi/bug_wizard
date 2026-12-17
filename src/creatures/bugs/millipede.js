// Millipede: a small bug. Its body segments are drawn by the shared crawler code in drawMite (draw()); its sprite is here.
piece('millipede',{kind:'bug',bug:'milli',label:"Millipede",studio:['milli'],drawnBy:'drawMite'});
const MSPR=new Map();
function milliSprite(Rr,ai,fr,type){const key=((Rr*16+ai)*4+fr)*3+type;let c=MSPR.get(key);if(c)return c;const S=Rr*6+3;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.rotate(ai/16*6.283);const r=Rr;
  g.strokeStyle='#04050a';g.lineWidth=1;g.lineCap='square';const wv=[-.45,-.15,.15,.45][fr]*r;
  if(type!==2){g.beginPath();for(const sd of[-1,1]){g.moveTo(0,sd*r*.5);g.lineTo(wv*sd,sd*r*1.7)}g.stroke()}
  g.fillStyle=type===2?'#07090f':'#121726';g.beginPath();g.ellipse(0,0,r*(type===1?.8:1.05),r*(type===1?.75:.95),0,0,6.283);g.fill();
  if(type===0){g.fillStyle='#283350';g.fillRect(Math.round(-r*.4),Math.round(-r*.75),Math.max(1,Math.round(r*.8)),1);g.fillStyle='#04050a';g.fillRect(Math.round(-r*.9),Math.round(-r*.6),1,Math.round(r*1.2))}
  if(type===1){g.beginPath();g.moveTo(-r*.6,-r*.3);g.lineTo(-r*1.6,-r*.7);g.moveTo(-r*.6,r*.3);g.lineTo(-r*1.6,r*.7);g.stroke()}
  if(type===2){const aw=(fr%2?1:-1)*r*.3;g.beginPath();g.moveTo(r*.6,-r*.3);g.lineTo(r*1.6,-r*.9+aw);g.lineTo(r*2.5,-r*1+aw);g.moveTo(r*.6,r*.3);g.lineTo(r*1.6,r*.9-aw);g.lineTo(r*2.5,r*1-aw);g.moveTo(r*.8,-r*.2);g.lineTo(r*1.3,0);g.moveTo(r*.8,r*.2);g.lineTo(r*1.3,0);g.stroke();g.fillStyle=NESA?'#39ff14':'#8a9cc8'/* nes: every bug's eyes the bright green */;g.fillRect(Math.round(r*.3),Math.round(-r*.5),1,1);g.fillRect(Math.round(r*.3),Math.round(r*.4),1,1)}
  const id=g.getImageData(0,0,S,S);if(id&&id.data){const d=id.data;for(let q=3;q<d.length;q+=4)d[q]=d[q]>90?255:0;g.putImageData(id,0,0)}MSPR.set(key,c);return c}
/* the forest's millipedes are purple (Dec 17), in light steps like the striders and the grasshopper: [head, body, ridge] per step, full light
   first, black in the dark; outline and eyes kept. Drawn outside the black-bug pass and marked in the palette's keep mask (part alpha) */
const MIL_PURP=[['#26143a','#3a2058','#583484'],['#1c0e2c','#2a183e','#3e2658'],['#120a1c','#1c1028','#2a183a'],null];/* dark purple (was lighter) */
function milliTone(spr,lv,red){const key=lv*2+(red?1:0);spr._t=spr._t||[];let c=spr._t[key];if(c)return c;c=document.createElement('canvas');c.width=spr.width;c.height=spr.height;const g=c.getContext('2d');g.drawImage(spr,0,0);
  const id=g.getImageData(0,0,c.width,c.height),D=id.data,T=MIL_PURP[lv],hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],P3=T?T.map(hex):null,ey=red?[255,8,48]:[57,255,20];
  for(let q=0;q<D.length;q+=4){if(!D[q+3])continue;const r=D[q],gg=D[q+1],b=D[q+2],mx=Math.max(r,gg,b);let o=null;if(gg>150&&r<120)o=ey;else if(mx<=11)o=null;else if(!P3)o=[4,5,10];else o=mx<=20?P3[0]:mx<=50?P3[1]:P3[2];if(o){D[q]=o[0];D[q+1]=o[1];D[q+2]=o[2]}}
  g.putImageData(id,0,0);spr._t[key]=c;return c}
