/* Doors to another map (a door template door with `to`, e.g. the forest's abbey doors into the flooded abbey). Going in:
   everything but him and the door fades to black in hard steps, the door swings open as he turns to face north through it,
   then the map changes and the interior fades in round him, at its south end, facing north (levels: interiors start south).
   He keeps his life, armour, fuel, bombs and keys across the change. */
const DTR={on:0,ph:'',t:0,d:null,f:0},DTR_K={OUT:.7/* the world goes out */,OPEN:.35/* then the door starts to swing and he starts to turn */,TURN:.09/* a facing a step */,HOLD:.55/* after the swing, in the dark */,IN:1.1/* the interior comes in */,STEPS:5};
const DTR_MAP={crypt:{CRYPTFORCE:1}};
function dtrGo(d){if(DTR.on||state!=='play')return;Object.assign(DTR,{on:1,ph:'out',t:0,d,f:0,opened:0,turnT:0});d.hold=1;d.step=.17;P.vx=P.vy=0;burnHeld=false;introT=Math.max(introT,.2)}
/* toward north one facing at a time, the short way round */
function dtrTurn(){const d=P.d8??2;if(d===6)return;const cw=(6-d+8)%8;P.d8=(d+(cw<=4?1:7))%8}
function dtrTick(dt){if(!DTR.on)return;DTR.t+=dt;P.vx=P.vy=0;introT=Math.max(introT,.2);P.jetT=0;const K=DTR_K;
  if(DTR.ph==='out'){DTR.f=Math.min(1,Math.floor(DTR.t/K.OUT*K.STEPS)/K.STEPS);
    if(DTR.t>=K.OPEN&&!DTR.opened){DTR.opened=1;const d=DTR.d;d.st='open';d.t0=t;for(const k of d.ks){solid[k]=0;furn[k]=0;fburn[k]=0;fheat[k]=0}fieldDirty=true;sfx('creak')}
    if(DTR.opened){DTR.turnT-=dt;if(DTR.turnT<=0){DTR.turnT=K.TURN;dtrTurn()}}
    if(DTR.t>=Math.max(K.OUT,K.OPEN+DTR.d.step*WDR.ANG.length)+K.HOLD&&P.d8===6)dtrSwap();return}
  if(DTR.ph==='in'){DTR.f=Math.max(0,Math.ceil((1-DTR.t/K.IN)*K.STEPS)/K.STEPS);P.d8=6;if(DTR.f<=0){DTR.on=0;DTR.ph='';DTR.d=null;introT=0}}}
/* the new map: kept what he carries, at its start facing north */
function dtrSwap(){const to=DTR.d.to,M=DTR_MAP[to]||{},keep={hp:P.hp,max:P.max,armor:P.armor,amax:P.amax,fuel:P.fuel,b:charges,k:ALLK};
  for(const f of['APFORCE','CYFORCE','FORESTFORCE','CRAGFORCE','ROADFORCE','UPGFORCE','CRYPTFORCE','SWARMFORCE','BOSSFORCE','TURTFORCE'])window[f]=0;Object.assign(window,M);window.L1FORCE=1;window.EXPLOREFORCE=1;MODE='flame';
  if(/(^|[#&])(forest|approach|crags?|bog)\b/.test(location.hash))history.replaceState(null,'',location.pathname+location.search+'#'+to);
  const bot=!!window.BOT;start();if(bot&&!window.BOT&&window.startBot)window.startBot();/* a bot run walks on through, fresh: it knows nothing of the new map */
  P.hp=keep.hp;P.max=keep.max;P.armor=keep.armor;P.amax=keep.amax;P.fuel=keep.fuel;charges=keep.b;ALLK=keep.k;updBtns();
  P.vx=P.vy=0;P.d8=6;camX=P.x;camY=P.y;Object.assign(DTR,{on:1,ph:'in',t:0,d:null,f:1});introT=Math.max(introT,.2);sfx('thud')}
/* over the finished world: black at DTR.f, then the door (going out) and him again on top */
function dtrOver(drawP){if(!DTR.on||DTR.f<=0)return;ctx.save();ctx.fillStyle=`rgba(0,0,0,${DTR.f.toFixed(3)})`;ctx.fillRect(-1e5,-1e5,2e5,2e5);ctx.restore();
  for(const M of[typeof CMK!=='undefined'&&CMK,typeof FMK!=='undefined'&&FMK])if(NESA&&M&&M.g){/* what the palette pass keeps as drawn (flames, outlines) goes out with the rest */const g=M.g;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';g.fillStyle=`rgba(0,0,0,${DTR.f.toFixed(3)})`;g.fillRect(0,0,g.canvas.width,g.canvas.height);g.restore()}
  const d=DTR.d;if(d&&DTR.ph==='out'){const run=()=>wdDraw(d);run();if(NESA&&FMK){const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{run()}finally{ctx.restore();ctx=sv}FMK.any=1}}
  const wy=P.wd>.08?pWaterY(P.wd):null;ctx.save();if(wy!=null){ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,wy+1e4);ctx.clip()}try{drawP()}finally{ctx.restore()}}
