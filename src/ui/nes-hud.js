/* the side panel's status, NES style: big stacked bars for life, armour and fuel, each under a label in a blocky 3x5 pixel font.
   Drawn on the HUD layer in whole pixels (PX screen pixels per font pixel), so it reads like the art beside it. */
const NESF={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',
  K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',
  V:'101101101101010',W:'101101111111101',Y:'101101010010010',' ':'000000000000000'};
function nesText(c,s,x,y,px,col){c.fillStyle=col;for(const ch of s.toUpperCase()){const g=NESF[ch]||NESF[' '];for(let k=0;k<15;k++)if(g[k]==='1')c.fillRect(x+(k%3)*px,y+((k/3)|0)*px,px,px);x+=4*px}}
/* returns the y below the stack */
function nesStatus(c,x,y){const px=3,lab=(s,col)=>{nesText(c,s,x,y,px,col);y+=5*px+6},
  segs=(n,v,col,emp)=>{const w=18,h=24,g=6;for(let i=0;i<n;i++){const bx=x+i*(w+g);c.fillStyle='#000';c.fillRect(bx-3,y-3,w+6,h+6);c.fillStyle=emp;c.fillRect(bx,y,w,h);const f=clamp(v-i,0,1);if(f>0){const fh=Math.max(px,Math.round(h*f/px)*px);c.fillStyle=col;c.fillRect(bx,y+h-fh,w,fh);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(bx,y+h-fh,w,px)/* a lit top edge */}}y+=h+18};
  lab('life','#f1eadf');segs(Math.ceil(P.max),P.hp,BAR_RED,'#3a2a26');
  if(P.amax>0){lab('armor','#f1eadf');segs(Math.ceil(P.amax),P.armor,'#b9c2cc','#262a32')}
  if(typeof fuelOn==='function'&&fuelOn()){const low=P.fuel<20&&Math.floor(t*4)%2;lab('fuel','#f1eadf');const w=Math.ceil(P.max)*24-6,h=18;c.fillStyle='#000';c.fillRect(x-3,y-3,w+6,h+6);c.fillStyle='#2e2b2a';c.fillRect(x,y,w,h);const fw=Math.round(w*clamp(P.fuel/100,0,1)/px)*px;c.fillStyle=low?'#ff5a4a':'#ff9a3a';c.fillRect(x,y,fw,h);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x,y,fw,px);y+=h+18}
  return y}
