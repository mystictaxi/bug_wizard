// ---- incense (design bible: Incense checkpoint): there are no fixed checkpoints. He carries up to three sticks and sets one down at a time (from the paused
// side panel) on safe ground: not in mud, water or webs, nothing hostile near. Where it burns is where he wakes when he dies; each
// stick brings him back three times (three notches, and it burns down one each time), then it's spent. Action beside it (or confirm on it in the
// paused side panel) takes it back up, notches and all, so it can be moved on. Dying with none down takes him back to where the map began (the
// area's title card spot, once those exist). Gear stays, boosts go.
// He sets one down from the paused side panel (confirm on a stick: it goes down where he stands), never by accident with the Action button.
// Runs on the maps with no camp to wake at: the monastery, the bog and the forest (incOn). He starts each with three sticks (Urnala, who makes them,
// isn't in any map yet). Nothing lies out in the maps.
//   max sticks carried   notch respawns a stick   foeR no enemy this close (tiles) to set one down   reach Action takes one up from this close
const INC={max:3,notch:3,foeR:7,reach:1.2};
let INCL=[];/* the stick that's down (one at most): {x,y,n notches left,t set down,ph} */let INCHOME=null;
function incOn(){return(CRM||FOM&&!RDM)&&!STUDIO}
function incReset(){INCL=[];INCHOME=null;P.sticks=incOn()?Array(INC.max).fill(INC.notch):[]}
// safe ground: open floor, dry or on the boards, no web, no floor hazard, no stairs, no mud
function incGround(x,y){const tx=Math.floor(x),ty=Math.floor(y),k=tx+ty*W;if(k<0||k>=N||solid[k]||furn&&furn[k])return false;
  if(isSolid(tx,ty)||stair&&stair[k]||lvl&&lvl[k])return false;
  const G=typeof gard!=='undefined'&&gard;if(G&&G.crag&&bogSoft(k))return false;
  if(wetTile(tx,ty)&&!(G&&G.bwT&&G.bwT[k]))return false;if(CRY&&CRY.d[k]===2)return false;/* the monastery: its ankle-deep flood is the floor; the deep water isn't */
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const j=k+a+b*W;if(j>=0&&j<N&&webT[j]>.05)return false}
  if(sticky[k]>.1||slick[k]>.1||acid[k]>.1||gas[k]>.1||fire[k]>.05)return false;return true}
// anything hostile and awake near (what he could see: a ghoul still under the water doesn't count)
function incFoeNear(x,y,R){const n=(o)=>Math.hypot(o.x-x,o.y-y)<R;
  if(mites.some(m=>!m.dead&&n(m))||foes.some(f=>!f.dead&&n(f))||beetles.some(b=>!b.dead&&n(b))||cents.some(c=>n(c)))return true;
  if(ghouls.some(g=>g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die'&&n(g)))return true;
  if(skulls.some(e=>!e.studio&&e.st!=='dead'&&e.st!=='dying'&&e.st!=='lurk'&&e.st!=='under'&&n(e))||skBugs.some(b=>!b.dead&&n(b)))return true;
  if(salas.some(e=>e.st!=='die'&&e.st!=='hide'&&e.st!=='lurk'&&n(e))||dflies.some(e=>e.st!=='fall'&&n(e))||hatches.some(e=>!e.dead&&n(e)))return true;
  if(turts.some(e=>e.st!=='dead'&&e.st!=='die'&&e.st!=='lurk'&&n(e)))return true;return false}
/* why a stick can't go down here and now (null: it can); the panel names it */
function incWhy(){if(!incOn()||!P.sticks||!P.sticks.length)return'none left';if(INCL.length)return'one is already burning';if(deathT>0||P.fly||P.grabbed||P.gheld||P.tongued||P.onShell||P.plank||P.sink>.02)return'not now';
  if(!incGround(P.x,P.y))return'not on this ground';if(incFoeNear(P.x,P.y,INC.foeR))return'not with something near';return null}
function incCan(){return(state==='play'||INV.on)&&!incWhy()}
function incNear(){if(!incOn())return null;const d=INCL[0];return d&&Math.hypot(d.x-P.x,d.y-P.y)<INC.reach?d:null}
function incPlant(){if(!incCan())return false;P.sticks.sort((a,b)=>b-a);const n=P.sticks.shift();INCL.push({x:P.x,y:P.y,n,t,ph:Math.random()*6.283});sfx('place');return true}
function incTake(){const d=INCL[0];if(!d||P.sticks.length>=INC.max)return false;INCL.length=0;P.sticks.push(d.n);sfx('pickup');return true}
// death on an incense map: the same fall and fade as anywhere (deathTick), then incWake instead of the camp's wake
function incDeath(){if(deathT>0)return true;P.deaths=(P.deaths||0)+1;stkReset();/* boosts go */P.dieA=0;P.dieSw=null;P.sayDie=0;deathT=DIE_T;deathDone=false;introT=DIE_T;P.vx=P.vy=0;burnHeld=false;
  if(flameG)flameG.gain.value=0;if(rollG)rollG.gain.value=0;sfx('hurt');return true}
function incWake(){const d=INCL[0];let x,y;if(d&&d.n>0){x=d.x;y=d.y+.7;if(!incGround(x,y)&&!incGround(x,y-.7+.01)){x=d.x+.8;y=d.y}else if(!incGround(x,y)){y=d.y}d.n--;
    if(d.n<=0){/* its last: it burns out as he wakes */INCL.length=0;burst(d.x,d.y-.3,10,'#4a4448',2)}}else{x=INCHOME[0];y=INCHOME[1]}
  for(const o of ghoulLetGoAll()){o.st='rec';o.k=0;o.cd=2.2}for(const e of skulls)skullLetGo(e);
  P.x=x;P.y=y;P.vx=P.vy=0;camX=P.x;camY=P.y;P.hp=P.max;P.armor=P.amax;P.fuel=100;P.inv=3;P.d8=6;/* facing on, away from the smoke */
  P.webbed=0;P.snare=0;P.glue=0;P.glueT=0;P.stagger=0;P.grabbed=null;P.fly=null;P.slide=0;P.heat=0;P.shield=0;P.sink=0;P.stk=0;P.onShell=null;P.eaten=null;P.z=0;P.plank=0;P.ghN=0;
  for(const m of mites)if(!m.dead&&Math.hypot(m.x-P.x,m.y-P.y)<5)m.dead=true;fieldDirty=true;updBtns()}
function incTick(){if(!incOn())return;if(!INCHOME&&state==='play')INCHOME=[P.x,P.y]}
// ---- the look: a stubby resin stick stood in a little clay dish, chibi-chunky like the props round it. The stick is three notched lengths;
// it burns down one length each time it wakes him. A pinprick of ember at the tip (fire keeps its colour, but lights nothing) and a thin
// wisp of smoke, in hard steps. Toned like a pickup (litPick): the torch shows it, the dark takes it.
const INC_K='#08070a',INC_DISH={a:'#7e6a56',b:'#5c4838',d:'#3a2c24',e:'#241a14'},INC_RES=['#8a5638','#6a3e28','#4a2a1c'],INC_NOTCH='#2a1a12',INC_SMOKE=['#8a94a0','#6a7480'];
/* the bowl, 11 across and 7 high: a rim of lit clay round a mouth of dark earth (seen from above, 3/4), a body a step darker, the foot darker still */
const INC_BOWL=['..KKKKKKK..','.KaeeeeeaK.','KaaaaaaaaaK','KbbbbbbbbbK','.KbbbbbbbK.','..KdddddK..','...KKKKK...'];
function incH(n){return n>0?n*3+n-1:0}/* the stick's height in art px: three a length, a notch between */
function incArt(fx,fy,n,u){const R=(px,py,w,h,c)=>{if(c===INC_K&&NESA&&FMK)return;ctx.fillStyle=MU(c);ctx.fillRect(fx+px*u,fy+py*u,w*u,h*u)};
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(fx-5*u,fy,11*u,u);/* contact shadow */
  INC_BOWL.forEach((r,j)=>{for(let i=0;i<r.length;i++){const ch=r[i];if(ch==='.')continue;R(i-5,j-7,1,1,ch==='K'?INC_K:INC_DISH[ch])}});
  /* the stick: two wide (lit side, shade), standing out of the earth; a dark notch between each length */const h=incH(n);if(n>0){const y0=-6-h;R(-2,y0-1,4,h+1,INC_K);R(-1,y0,1,h,INC_RES[0]);R(0,y0,1,h,INC_RES[2]);for(let q=1;q<n;q++)R(-1,-6-q*4,2,1,INC_NOTCH)}}
function incEmber(fx,fy,n,u,ph){const ty=fy+(-6-incH(n))*u,on=Math.floor(t*5+ph)%3;ctx.fillStyle=on?'#ff9a3a':'#ffd27a';ctx.fillRect(fx-u,ty,2*u,u);ctx.fillStyle='#b8401c';ctx.fillRect(fx+(on?0:-u),ty-u,u,u)}
function incSmoke(fx,fy,n,u,ph){/* a wisp of smoke: blocks two across drifting up and leaning off, thinning to one, in two hard steps of grey */const ty=fy+(-8-incH(n))*u;for(let q=0;q<9;q++){const a=(t*.7+q/9+ph)%1,yy=ty-Math.round(a*16)*u,xx=fx+Math.round(Math.sin(a*4+ph)*1.5+a*3)*u;ctx.globalAlpha=a<.55?.85:.5;ctx.fillStyle=MU(INC_SMOKE[a<.55?0:1]);ctx.fillRect(xx-u,yy,(a<.55?2:1)*u,2*u)}ctx.globalAlpha=1}
function incDraw(d){const u=Math.max(1,Math.round(TS/16)),fx=Math.round(X(d.x)/u)*u,fy=Math.round(Y(d.y)/u)*u+3*u;litPick(d.x,d.y,()=>{incArt(fx,fy,d.n,u);if(d.n>0)incSmoke(fx,fy,d.n,u,d.ph)});
  if(NESA&&FMK){const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{incArt(fx,fy,d.n,u)}finally{ctx.restore();ctx=sv}FMK.any=1}
  if(d.n>0)incEmber(fx,fy,d.n,u,d.ph)}
function incQueue(vis){for(const d of INCL)if(vis(d.x,d.y,2))draw.dq.push([depthRow(d.x,d.y),()=>incDraw(d),d.x,d.y])}
// the side panel: a stick for each carried, its notches lit; the one that's down sits after them in a dim box, an ember on its tip. Confirm on it takes it up
function incPanel(c,x,y){if(!incOn())return y;const px=2,w=8,h=24,g=6,stick=(bx,n,dim)=>{c.fillStyle='#000';c.fillRect(bx,y,w,h);for(let q=0;q<INC.notch;q++){const sy=y+h-2-(q+1)*7+1;c.fillStyle=q<n?(dim?'#5a3624':'#8a5638'):'#241a16';c.fillRect(bx+2,sy,w-4,6)}};
  let bx=x;const why=incWhy();(P.sticks||[]).forEach((n,i)=>{stick(bx,n,0);invReg('inc'+i,'incense, '+n+' of '+INC.notch+' left'+(why?' ('+why+')':': set it down here'),bx-2,y-2,w+4,h+4,why?null:()=>{const was=state;state='play';incPlant();state=was;INV.sel='incdown'});bx+=w+g});
  const d=INCL[0];if(d){bx+=4;c.fillStyle='#1a1818';c.fillRect(bx-3,y-3,w+6,h+6);stick(bx,d.n,1);const ty=y+h-2-d.n*7;c.fillStyle=Math.floor(t*5)%3?'#ff9a3a':'#ffd27a';c.fillRect(bx+2,ty-px,w-4,px);
    invReg('incdown','incense, burning, '+d.n+' of '+INC.notch+' left',bx-3,y-3,w+6,h+6,P.sticks.length<INC.max?()=>{incTake();INV.sel='inc0'}:null)}
  return y+h+12}
piece('incense',{kind:'prop',label:'Incense (set down by the player: the checkpoint he wakes at)',studio:['incense'],drawnBy:'incDraw (src/player/incense.js)'});
