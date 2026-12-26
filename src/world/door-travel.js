/* Doors to another map (a door template door with `to`, e.g. the forest's abbey doors into the flooded abbey). Going in:
   everything but him and the door fades to black in hard steps, the door swings open as he turns to face north through it,
   then the map changes and the interior fades in round him, at its south end, facing north (levels: interiors start south).
   He keeps his life, exhaustion, tonics, mana, bombs and keys across the change. */
const DTR={on:0,ph:'',t:0,d:null,f:0},DTR_K={OUT:.7/* the world goes out */,OPEN:.35/* then the door starts to swing and he starts to turn */,TURN:.09/* a facing a step */,HOLD:.55/* after the swing, in the dark */,IN:1.1/* the interior comes in */,STEPS:5};
const DTR_MAP={crypt:{CRYPTFORCE:1},forest:{FORESTFORCE:1},tower:{TWRFORCE:1},bog:{CRAGFORCE:1}};
const DTR_MAPS=/(^|[#&])(forest|approach|crags?|bog|turtle|tower|crypt|upgrades|arena)\b/;
function dtrGo(d){if(DTR.on||state!=='play')return;Object.assign(DTR,{c0:null,on:1,ph:'out',t:0,d,to:d.to,sanc:sancMap(d.to),from:null,face:6,f:0,opened:0,turnT:0});d.hold=1;d.step=WK.use&&WK.maps[d.to]&&wkKey()?.075:.17/* into a kept map: a brisk swing, nothing to wait for */;P.vx=P.vy=0;burnHeld=false;introT=Math.max(introT,.2)}
/* back out the way you came (an interior's entrance notch, L1.leave): he stands in it facing south and takes Action; the world goes out round him,
   then the map he came from comes in, him just outside the doors he went in by, facing south down their steps */
function dtrLeaveNear(){const v=L1&&L1.leave;if(!v||DTR.on)return null;const[x,y,w,h]=v.rect;if(P.x<x||P.x>x+w||P.y<y||P.y>y+h+.5)return null;const d=P.d8??2;if(d<1||d>3)return null;
  return{k:'leave',go:dtrLeave,x:P.x,y:y+h+.75}}
function dtrLeave(){const v=L1&&L1.leave;if(!v||DTR.on||state!=='play')return;Object.assign(DTR,{c0:null,on:1,ph:'out',t:0,d:null,to:v.to,sanc:sancMap(v.to),from:CRM?'crypt':TWM?'tower':null,face:2,f:0,opened:1,turnT:0});P.vx=P.vy=0;burnHeld=false;introT=Math.max(introT,.2);sfx('creak')}
/* toward his facing for the change (north going in, south going out) one facing at a time, the short way round */
function dtrTurn(){const d=P.d8??2,f=DTR.face??6;if(d===f)return;const cw=(f-d+8)%8;P.d8=(d+(cw<=4?1:7))%8}
function dtrTick(dt){if(!DTR.on)return;DTR.t+=dt;P.vx=P.vy=0;introT=Math.max(introT,.2);P.jetT=0;const K=DTR_K;
  if(DTR.ph==='out'){const qk=WK.use&&WK.maps[DTR.to]&&wkKey()?1:0/* to a kept map: nothing to build, so no wait in the dark */,kout=K.OUT*(qk?.45:1);DTR.f=Math.min(1,Math.floor(DTR.t/kout*K.STEPS)/K.STEPS);
    if(DTR.t>=K.OPEN*(qk?.35:1)&&!DTR.opened&&DTR.d){DTR.opened=1;const d=DTR.d;d.st='open';d.t0=t;for(const k of d.ks){solid[k]=0;furn[k]=0;fburn[k]=0;fheat[k]=0}fieldDirty=true;sfx('creak')}
    if(DTR.opened){DTR.turnT-=dt;if(DTR.turnT<=0){DTR.turnT=K.TURN;dtrTurn()}}
    if(DTR.t>=(DTR.d?Math.max(kout,K.OPEN*(qk?.35:1)+DTR.d.step*WDR.ANG.length):kout)+K.HOLD*(qk?0:1)&&P.d8===DTR.face)dtrSwap();return}
  if(DTR.ph==='in'){const kin=K.IN*(DTR.quick?.3:1);DTR.f=Math.max(0,Math.ceil((1-DTR.t/kin)*K.STEPS)/K.STEPS);P.d8=DTR.face;if(DTR.f<=0){DTR.on=0;DTR.ph='';DTR.d=null;introT=0}}}
/* the camera through a change: going out it pans smoothly until he stands in the middle of the view (the map's edge may have held it off him), so
   the new map comes in round him where he already stands on screen; coming in it eases from there to where the camera sits in play */
function dtrCam(cx,cy,nx,ny){const ss=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  if(DTR.ph==='out'){if(!DTR.c0)DTR.c0=[camX,camY];const w=ss(DTR.t/(DTR_K.OUT+DTR_K.OPEN));camX=DTR.c0[0]+(cx-DTR.c0[0])*w;camY=DTR.c0[1]+(cy-DTR.c0[1])*w}
  else if(DTR.ph==='in'){const w=ss(DTR.t/(DTR_K.IN*(DTR.quick?.3:1)));camX=cx+(nx-cx)*w;camY=cy+(ny-cy)*w}}
/* to a map from the editor (pmGoMap, src/outdoors/painted-play.js): the same change, with no door of its own drawn: go builds that map and gives him back what he carries */
function dtrPainted(to,sanc,go){if(DTR.on||state!=='play')return;const face=P.d8=P.d8??2;Object.assign(DTR,{c0:null,on:1,ph:'out',t:0,d:null,to,sanc,from:null,face,f:0,opened:1,turnT:0,place:null,go});P.vx=P.vy=0;burnHeld=false;introT=Math.max(introT,.2)}
function dtrGoSwap(){const go=DTR.go,put=P.put;DTR.go=null;DTR.sw=1;try{go()}catch(e){console.error('map change failed',e);DTR.sw=0;dtrDrop();introT=0;throw e}
  P.put=put;P.vx=P.vy=0;P.d8=P.d8??2;camX=P.x+ZOOM.ox;camY=P.y-(VIEW.on?0:52/TS)-.9+ZOOM.oy;Object.assign(DTR,{on:1,sw:0,ph:'in',t:0,d:null,f:1,face:P.d8,c0:null,place:null,quick:0});introT=Math.max(introT,.2);sfx('thud')}
/* a map begun any other way (the title, the editor) in the middle of a change: the change is off */
function dtrDrop(){if(DTR.on&&!DTR.sw)Object.assign(DTR,{on:0,ph:'',d:null,f:0,place:null,go:null})}
/* the new map: kept what he carries, at its start facing north */
/* straight to another map with no door (a ladder out of it: already dark): the new map comes in round him where place() sets him */
function dtrJump(to,place,face){if(DTR.on||state!=='play')return;Object.assign(DTR,{c0:null,on:1,ph:'out',t:DTR_K.OUT+DTR_K.HOLD,d:null,to,sanc:sancMap(to),from:null,face:face??6,f:1,opened:1,turnT:0,place:place||null});P.vx=P.vy=0;burnHeld=false;P.d8=DTR.face;introT=Math.max(introT,.2)/* the change itself waits for dtrTick, at the top of the next step, the same as a door's */}
function dtrSwap(){if(DTR.go)return dtrGoSwap();DTR.sw=1;const to=DTR.to,from=DTR.from,face=DTR.face,place=DTR.place,M=Object.assign({},DTR_MAP[to]||{}),keep={put:P.put,hp:P.hp,max:P.max,tired:P.tired,kits:P.kits,mana:P.mana,b:charges,k:ALLK,cd:P.candles,tw:CGM||TWM};
  for(const f of['APFORCE','FORESTFORCE','CRAGFORCE','ROADFORCE','UPGFORCE','CRYPTFORCE','SWARMFORCE','BOSSFORCE','TURTFORCE','TWRFORCE','MAZESTART'])window[f]=0;Object.assign(window,M);window.EXPLOREFORCE=1;
  if(DTR_MAPS.test(location.hash))history.replaceState(null,'',location.pathname+location.search+'#'+to);
  if(CGM&&bogTowers.length)TWKEEP=towerSave();/* the bog waits as you left it while you're in its tower */if(to==='bog'&&TWKEEP)M.TURTFORCE=TWKEEP.turt;Object.assign(window,M);const bot=!!window.BOT;const wk=WK.use&&WK.maps[to]&&wkKey();if(wk){/* both kept in memory: swap the world over, nothing is built */TWKEEP=null;wkSave();wkLoad(to);window.BOT=null/* as start does: a bot walks on fresh */}else try{start()}catch(e){console.error('map change failed',e);Object.assign(DTR,{on:0,sw:0,ph:'',d:null,f:0,place:null});introT=0;throw e}if(CGM&&TWKEEP){towerRestore(TWKEEP);TWKEEP=null}if(!wk&&to==='bog')wkPrebuild()/* first time back out: build the inside now, so every trip after is instant */;if(bot&&!window.BOT&&window.startBot)window.startBot();/* a bot run walks on through, fresh: it knows nothing of the new map */
  P.put=keep.put;P.hp=keep.hp;P.max=keep.max;P.tired=keep.tired;P.kits=keep.kits;P.mana=keep.mana;charges=keep.b;ALLK=keep.k;if(keep.tw&&(CGM||TWM))P.candles=keep.cd;/* the bog and its tower share the one candle */updBtns();
  if(from){/* coming back out: just outside the doors that lead in, on their step, facing out */const d=WDOORS.find(q=>q.to===from);if(d){P.x=d.out[0];P.y=d.out[1]+.25}}
  DTR.place=null;if(place)place();P.vx=P.vy=0;P.d8=face;camX=P.x+ZOOM.ox;camY=P.y-(VIEW.on?0:52/TS)-.9+ZOOM.oy;Object.assign(DTR,{on:1,sw:0,ph:'in',t:0,d:null,f:1,face,c0:null,place:null,quick:wk?1:0}/* a swap between the two kept maps: no wait, so it comes in quick */);introT=Math.max(introT,.2);sfx('thud')}
/* over the finished world: black at DTR.f, then the door (going out) and him again on top */
function dtrOver(drawP){if(!DTR.on||DTR.f<=0||TILT.bbOn)return/* tilted, the 3D view does the fade (TGL.dim) */;ctx.save();ctx.fillStyle=`rgba(0,0,0,${DTR.f.toFixed(3)})`;ctx.fillRect(-1e5,-1e5,2e5,2e5);ctx.restore();
  for(const M of[typeof CMK!=='undefined'&&CMK,typeof FMK!=='undefined'&&FMK])if(M&&M.g){/* what the palette pass keeps as drawn (flames, outlines) goes out with the rest, whole once the fade is past half: its colours are codes (water's blue), and dimmed they stop matching and show raw */if(DTR.f>=.5){const g=M.g;g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,g.canvas.width,g.canvas.height);g.restore()}}
  const d=DTR.d;if(d&&DTR.ph==='out'){const run=()=>wdDraw(d);run();if(FMK){const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{run()}finally{ctx.restore();ctx=sv}FMK.any=1}}
  const wy=P.wd>.08?pWaterY(P.wd):null;ctx.save();if(wy!=null){ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,wy+1e4);ctx.clip()}try{drawP()}finally{ctx.restore()}}
