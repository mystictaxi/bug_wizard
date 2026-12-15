/* the side panel's status, NES style: stacked bars for life, poison and fuel, no labels (nesText, a blocky 3x5 pixel font, is kept for later).
   Drawn on the HUD layer in whole pixels (PX screen pixels per font pixel), so it reads like the art beside it. */
const NESF={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',
  K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',
  V:'101101101101010',W:'101101111111101',Y:'101101010010010',' ':'000000000000000'};
function nesText(c,s,x,y,px,col){c.fillStyle=col;for(const ch of s.toUpperCase()){const g=NESF[ch]||NESF[' '];for(let k=0;k<15;k++)if(g[k]==='1')c.fillRect(x+(k%3)*px,y+((k/3)|0)*px,px,px);x+=4*px}}
/* returns the y below the stack */
function nesStatus(c,x,y){const px=2,lab=(s,col)=>{nesText(c,s,x,y,px,col);y+=5*px+5},
  segs=(n,v,col,emp,id,nm)=>{const w=9,h=12,g=3;invReg(id,nm,x,y,n*(w+g)-g,h,null);for(let i=0;i<n;i++){const bx=x+i*(w+g);c.fillStyle='#000';c.fillRect(bx-2,y-2,w+4,h+4);c.fillStyle=emp;c.fillRect(bx,y,w,h);const f=clamp(v-i,0,1);if(f>0){const fh=Math.max(px,Math.round(h*f/px)*px);c.fillStyle=col;c.fillRect(bx,y+h-fh,w,fh);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(bx,y+h-fh,w,px)/* a lit top edge */}}y+=h+12};
  segs(Math.ceil(P.max),P.hp,BAR_RED,'#3a2a26','life','life');
  y=poisPanel(c,x,y,Math.ceil(P.max)*12-3);
  y=invWeapons(c,x,y);/* top to bottom: life, poison, the weapons, fuel, bombs, magic candles, gear worn */
  if(typeof fuelOn==='function'&&fuelOn()){const low=P.fuel<20&&Math.floor(t*4)%2;const w=Math.ceil(P.max)*12-3,h=8;invReg('fuel','fuel',x,y,w,h,null);c.fillStyle='#000';c.fillRect(x-2,y-2,w+4,h+4);c.fillStyle='#2e2b2a';c.fillRect(x,y,w,h);const fw=Math.round(w*clamp(P.fuel/100,0,1)/px)*px;c.fillStyle=SWD()?'#5a5658'/* the sword in hand: the tank greys out, still showing what's left */:low?'#ff5a4a':'#ff9a3a';c.fillRect(x,y,fw,h);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x,y,fw,px);y+=h+12}
  if(typeof charges!=='undefined'&&!BOSSM){/* bombs: one little bomb each (the phone shows them on its Bomb button) */const B='0111011111111111111101110',q=4,sp=24;invReg('bombs','bombs, '+charges+' of '+MAXB,x,y,Math.max(1,charges)*sp,6*q,null);/* cooling down after a throw: the bombs go dark and fill back up from the bottom, a row at a time */const cd=clamp((t-bombT)/BOMB_CD,0,1),lit=cd>=1?6:Math.floor(cd*6),on=r=>r>=6-lit;for(let i=0;i<charges;i++){const bx=x+i*sp;c.fillStyle=on(0)?'#ffb040':'#1b2050';c.fillRect(bx+4*q,y,q,q);for(let k=0;k<25;k++)if(B[k]==='1'){const r=1+((k/5)|0);c.fillStyle=on(r)?'#4a5cb8':'#1b2050';c.fillRect(bx+(k%5)*q,y+r*q,q,q)}if(on(2)){c.fillStyle='#8a9ae0';c.fillRect(bx+q,y+2*q,q,q)}}y+=6*q+12}
  y=cndPanel(c,x,y);y=invGearLeft(c,x,y);return y}
/* the phone's Bomb button dims while the next bomb isn't ready */let bombBtnDim=-1;function bombBtnCd(){const v=t-bombT<BOMB_CD?1:0;if(v===bombBtnDim)return;bombBtnDim=v;const b=document.getElementById('bombBtn');if(b)b.style.opacity=v?'.45':''}
/* the left panel's column sits as far from the view's left edge as the minimap's box sits from its right edge (its widest row, the candle, flush with that line) */
const HUD_COLW=148;function hudLeftX(hdx){const vl=VIEW.x-hdx,vr=VIEW.x+VIEW.w-hdx,gap=mm&&!BOSSM&&!SCHEM&&!PUBM?Math.max(4,VW-W*mmS()-16-4-vr):12;return Math.max(8,Math.round(vl-gap-HUD_COLW))}
