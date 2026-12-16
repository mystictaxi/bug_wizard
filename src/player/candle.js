// ---- the magic candle (design bible: Magic candle checkpoint): there are no fixed checkpoints. He carries up to three candles and sets one down at a
// time, from the paused side panel (confirm on a candle: it goes down where he stands; never with the Action button), on safe ground: not in mud,
// water or webs, nothing hostile near. Where it burns is where he wakes when he dies; each candle brings him back three times (three notched
// lengths of wax, and it burns down one each time), then it's spent. Action beside it, or confirm on it in the panel, takes it back up, notches
// and all, so it can be moved on. Dying with none down takes him back to where the map began (the area's title card spot, once those exist).
// Gear stays, boosts go; the common enemies and the boosts lying in the map come back as they were (death-reset.js). Its flame is a real one: it lights the floor round it.
// Runs on the maps with no camp to wake at: the monastery, the bog and the forest (cndOn). He starts each with three candles (Urnala, who makes
// them, isn't in any map yet). Nothing lies out in the maps.
//   max candles carried   notch respawns a candle   foeR no enemy this close (tiles) to set one down   reach Action takes one up from this close
const CND={max:1,notch:3,foeR:7,reach:1.2};
let CNDL=[];/* the candle that's down (one at most): {x,y,n notches left,t set down,ph} */let CNDHOME=null;
function cndOn(){return(CRM||FOM&&!RDM)&&!STUDIO}
function cndReset(){CNDL=[];CNDHOME=null;RS=null;P.candles=cndOn()?Array(CND.max).fill(CND.notch):[]}
// safe ground: open floor, dry or on the boards, no web, no floor hazard, no stairs, no mud
function cndGround(x,y){const tx=Math.floor(x),ty=Math.floor(y),k=tx+ty*W;if(k<0||k>=N||solid[k]||furn&&furn[k])return false;
  if(isSolid(tx,ty)||stair&&stair[k]||lvl&&lvl[k])return false;
  const G=typeof gard!=='undefined'&&gard;if(G&&G.crag&&bogSoft(k))return false;
  if(wetTile(tx,ty)&&!(G&&G.bwT&&G.bwT[k]))return false;if(CRY&&CRY.d[k]===2)return false;/* the monastery: its ankle-deep flood is the floor; the deep water isn't */
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const j=k+a+b*W;if(j>=0&&j<N&&webT[j]>.05)return false}
  if(sticky[k]>.1||slick[k]>.1||acid[k]>.1||gas[k]>.1||fire[k]>.05)return false;return true}
// anything hostile and awake near (what he could see: a ghoul still under the water doesn't count)
function cndFoeNear(x,y,R){const n=(o)=>Math.hypot(o.x-x,o.y-y)<R;
  if(mites.some(m=>!m.dead&&n(m))||foes.some(f=>!f.dead&&n(f))||beetles.some(b=>!b.dead&&n(b))||cents.some(c=>n(c)))return true;
  if(ghouls.some(g=>g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die'&&n(g)))return true;
  if(skulls.some(e=>!e.studio&&e.st!=='dead'&&e.st!=='dying'&&e.st!=='lurk'&&e.st!=='under'&&n(e))||skBugs.some(b=>!b.dead&&n(b)))return true;
  if(salas.some(e=>e.st!=='die'&&e.st!=='hide'&&e.st!=='lurk'&&n(e))||dflies.some(e=>e.st!=='fall'&&n(e))||hatches.some(e=>!e.dead&&n(e)))return true;
  if(turts.some(e=>e.st!=='dead'&&e.st!=='die'&&e.st!=='lurk'&&n(e)))return true;return false}
/* why a candle can't go down here and now (null: it can); the panel names it */
function cndWhy(){if(!cndOn()||!P.candles||!P.candles.length)return'none left';if(CNDL.length)return'one is already burning';if(deathT>0||P.fly||P.grabbed||P.gheld||P.tongued||P.onShell||P.plank||P.sink>.02)return'not now';
  if(!cndGround(P.x,P.y))return'not on this ground';if(cndFoeNear(P.x,P.y,CND.foeR))return'not with something near';return null}
function cndCan(){return(state==='play'||INV.on)&&!cndWhy()}
function cndNear(){if(!cndOn())return null;const d=CNDL[0];return d&&Math.hypot(d.x-P.x,d.y-P.y)<CND.reach?d:null}
function cndPlant(){if(!cndCan())return false;P.candles.sort((a,b)=>b-a);const n=P.candles.shift();CNDL.push({x:P.x,y:P.y,n,t,ph:Math.random()*6.283});sfx('place');return true}
function cndTake(){const d=CNDL[0];if(!d||P.candles.length>=CND.max)return false;CNDL.length=0;P.candles.push(d.n);sfx('pickup');return true}
// death on a candle map: the same fall and fade as anywhere (deathTick), then cndWake instead of the camp's wake
function cndDeath(){if(deathT>0)return true;P.deaths=(P.deaths||0)+1;stkReset();/* boosts go */P.dieA=0;P.dieSw=null;P.sayDie=0;deathT=DIE_T;deathDone=false;introT=DIE_T;P.vx=P.vy=0;burnHeld=false;
  if(flameG)flameG.gain.value=0;if(rollG)rollG.gain.value=0;sfx('hurt');return true}
function cndWake(){const d=CNDL[0];let x,y;if(d&&d.n>0){x=d.x;y=d.y+.7;if(!cndGround(x,y)&&!cndGround(x,y-.7+.01)){x=d.x+.8;y=d.y}else if(!cndGround(x,y)){y=d.y}d.n--;
    if(d.n<=0){/* its last: it burns out as he wakes */CNDL.length=0;burst(d.x,d.y-.3,10,'#4a4448',2)}}else{x=CNDHOME[0];y=CNDHOME[1]}
  for(const o of ghoulLetGoAll()){o.st='rec';o.k=0;o.cd=2.2}for(const e of skulls)skullLetGo(e);
  rsWake(x,y);/* the common enemies and the map's boosts as they were */
  P.x=x;P.y=y;P.vx=P.vy=0;camX=P.x;camY=P.y;P.hp=P.max;P.pois=0;P.poisD=0;P.fuel=100;P.inv=3;P.d8=6;/* facing on, the candle at his back */
  P.webbed=0;P.snare=0;P.glue=0;P.glueT=0;P.stagger=0;P.grabbed=null;P.fly=null;P.slide=0;P.heat=0;P.shield=0;P.sink=0;P.stk=0;P.onShell=null;P.eaten=null;P.z=0;P.plank=0;P.ghN=0;
  for(const m of mites)if(!m.dead&&Math.hypot(m.x-P.x,m.y-P.y)<5)m.dead=true;fieldDirty=true;updBtns()}
function cndTick(){if(!cndOn())return;if(!CNDHOME&&state==='play'){CNDHOME=[P.x,P.y];rsSnap()/* the map as it starts: death puts its enemies and boosts back (death-reset.js) */}}
// ---- the look: a fat chibi candle stood in a little iron dish (the abbey candle stands' iron and wax), chunky like the props round it. The wax is three lengths with a darker ring
// between each; it burns down one length each time it wakes him. A wick and a small flame on top (fire keeps its own colours, and as a real
// flame it lights the floor round it: lights.js). The wax and dish are toned like a prop (litPick).
const CND_K='#08070a',CND_GOLD={g:'#b89a52',G:'#7a6030',d:'#3a2c16'},CND_WAX=['#a8a8bc','#8a8aa0','#6a6a80'],CND_FL=['#2a50b0','#3c8cff','#a8d4ff']/* the magic flame: deep blue rim, the moths' blue body (so the eye glow gives it the same two-step halo), pale blue heart */;
/* the chamberstick, like the panel's icon: a gold dish seen from above (3/4), its dark mouth, and a ring handle off the right side; 15 across, 6 high */
const CND_DISH=['..KKKKKKK......','.KgggggggK..KK.','KgdddddddgKKggK','KgggggggggK.KgK','KGGGGGGGGGKKgK.','.KKKKKKKKKKKK..'];
function cndH(n){return n>0?3*n+1:0}/* the wax's height in art px: it melts shorter with each death, no segments */
function cndArt(fx,fy,n,u){const R=(px,py,w,h,c)=>{if(c===CND_K&&NESA&&FMK)return;ctx.fillStyle=c;ctx.fillRect(fx+px*u,fy+py*u,w*u,h*u)};
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(fx-5*u,fy,13*u,u);/* contact shadow */
  CND_DISH.forEach((r,j)=>{for(let i=0;i<r.length;i++){const ch=r[i];if(ch==='.')continue;R(i-5,j-6,1,1,ch==='K'?CND_K:CND_GOLD[ch])}});
  /* the candle stands in the dish's mouth: three wide (lit edge, wax, shade) in a black outline, a drip down the lit side; spent, a puddle and a stub of wick */
  const h=cndH(n);if(n>0){const y0=-4-h;R(-2,y0-1,5,h+1,CND_K);R(-1,y0,1,h,CND_WAX[0]);R(0,y0,1,h,CND_WAX[1]);R(1,y0,1,h,CND_WAX[2]);R(-1,y0,3,1,CND_WAX[0]);
    R(-2,y0+2,1,Math.min(h-2,3),CND_WAX[0]);/* a drip over the edge */R(0,y0-2,1,2,CND_K)/* the wick */}
  else{R(-2,-5,5,1,CND_WAX[2]);R(0,-6,1,1,CND_K)}}
function cndFlame(fx,fy,n,u,ph){/* the flame: a teardrop seven high on the wick, magic blue (a deep rim, blue body, pale heart); three frames of flicker, its tip swaying */
  const ty=fy+(-6-cndH(n))*u,f=Math.floor(t*7+ph)%3,lean=f===1?1:f===2?-1:0,[r,b,h]=CND_FL,R=(x,y,w,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(fx+x*u,ty+y*u,w*u,hh*u)};
  R(-2,-2,4,2,r);R(-1,-1,2,2,b);R(-2,-4,4,2,b);R(-1+(lean>0?1:0),-6,2,2,b);R(lean,-7,1,1,r);R(-2,-4,1,1,r);R(1,-4,1,1,r);
  R(-1,-3,2,2,h);R(-1+(lean>0?1:0),-5,1,1,h);R(-1,0,1,1,h)}
function cndDraw(d){const u=Math.max(1,Math.round(TS/16)),fx=Math.round(X(d.x)/u)*u,fy=Math.round(Y(d.y)/u)*u+3*u;nesKeep(()=>cndArt(fx,fy,d.n,u))/* lit by its own flame: kept gold, like the panel's icon */;
  if(NESA&&FMK){const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{cndArt(fx,fy,d.n,u)}finally{ctx.restore();ctx=sv}FMK.any=1}
  if(d.n>0)nesKeep(()=>cndFlame(fx,fy,d.n,u,d.ph))/* kept as drawn, and it glows */}
function cndQueue(vis){for(const d of CNDL)if(vis(d.x,d.y,2))draw.dq.push([depthRow(d.x,d.y),()=>cndDraw(d),d.x,d.y])}
// the side panel: the one magic candle, a chamberstick (lit while it's set down, dim when there's none), and beside it three little boxes,
// one for each length of wax, a gold square in each that's left: each death takes one. Confirm on it sets it down, or takes the burning one up
function cndIcon(c,x,y,px,lit,dim){ICO.cndl.g.forEach((r,j)=>{for(let i=0;i<r.length;i++){let ch=r[i];if((ch==='f'||ch==='y')&&!lit)continue;if(lit&&ch==='y'&&Math.floor(t*6)%3===0)ch='f';const col=dim&&ch!=='k'?'#24242c':ICO.cndl.p[ch];if(col){c.fillStyle=col;c.fillRect(x+i*px,y+j*px,px,px)}}})}
function cndPanel(c,x,y){if(!cndOn())return y;const px=PHN()?3:4,s=11*px,d=CNDL[0],carried=(P.candles||[]).length,n=d?d.n:carried?P.candles[0]:0,why=cndWhy();
  cndIcon(c,x,y,px,!!d||carried>0,!d&&!carried);
  const bs=PHN()?21:28,gy=y+Math.round((s-bs)/2);for(let q=0;q<CND.notch;q++){const bx=x+s+8+q*(bs+4);c.fillStyle='#1b2050';c.fillRect(bx,gy,bs,bs);c.fillStyle='#000';c.fillRect(bx+3,gy+3,bs-6,bs-6);if(q<n){c.fillStyle='#d8a040';c.fillRect(bx+6,gy+6,bs-12,bs-12)}}
  const w=s+8+CND.notch*(bs+4);
  if(d)invReg('cnddown','magic candle\nclick to take up',x,y,w,s,()=>{cndTake();INV.sel='cnd0'});
  else invReg('cnd0',carried?'magic candle\n'+(why||'click to set down'):'no magic candle',x,y,w,s,carried&&!why?()=>{const was=state;state='play';cndPlant();state=was;INV.sel='cnddown'}:null);
  cndPanel.x=x+w;return y+s+12}
piece('magic_candle',{kind:'prop',label:'Magic candle (set down by the player: the checkpoint he wakes at)',studio:['magic_candle'],drawnBy:'cndDraw (src/player/candle.js)'});
