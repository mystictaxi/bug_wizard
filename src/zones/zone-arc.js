// the swarm ramps by zones cleared, not by wing or time: the first zone you open is about a third of the old swarm, the fourth about triple it,
// spread over more and bigger beats; the on-screen cap rises only a little
const RAMP_=0;
// ===== zone arc (design bible: Infestation zones): each zone opens in a messy flood of every kind of bug, then the swarm
// forms up wave by wave (loose clumps and ragged lines, then rings, spirals and pulses) until the last part is a dance on the drum:
// gaps to slip into, rhythmic lunges. Formation bugs hold still for a beat where they come up, so the shape reads before it moves.
/* a nest's waves: each one the drum is faster, the bugs quicker and more of them (millipedes, mostly) */
/* the combat music speeds up with the nest's waves, like its drum */const MUS_K=[1,1.1,1.22,1.36],musK=()=>{const n=nests.find(q=>NESTB(q)&&q.state==='active'&&q.arc&&!q.arc.done);return n&&t-(n.wakeAt??-1e9)>=FLOOD_T?MUS_K[Math.min(3,n.arc.ph)]:1};
const NEST_PER=[.6,.5,.4,.31],NEST_SPD=[.9,1,1.1,1.2],NEST_CNT=[.75,.85,.95,1.05],nestK=(n,T)=>n&&n.arc&&NESTB(n)?T[Math.min(3,n.arc.ph)]:1;
const ARC_PER=[.75,.66,.6,.5],ARC_WANT=[1,.5,.25,.12],ARC_NAME=['','THEY ARE FORMING UP','THE SWARM HOLDS ITS SHAPE','FINAL SWARM'];
function arcInit(n,z){const L=[36,36,44+6*z,36+6*z];n.arc={z,L,st:[0,L[0],L[0]+L[1],L[0]+L[1]+L[2]],end:L[0]+L[1]+L[2]+L[3],beat:-1,nb:0,ph:0,emit:[],gapA:Math.random()*6.283,per:ARC_PER[0]}}
const arcPhase=(A,b)=>b>=A.end?4:b>=A.st[3]?3:b>=A.st[2]?2:b>=A.st[1]?1:0;
const arcWantK=n=>n.arc?ARC_WANT[Math.min(3,n.arc.ph)]:1;
function arcTick(n,dt){const A=n.arc;
  if(NESTB(n)){/* the nest's life drives the arc: chaos, forming, patterns, then the dance as it burns down (never back) */while(n.zt>=A.nb&&!A.done){A.beat++;const hp=t-(n.wakeAt??-1e9)<FLOOD_T?0:Math.max(1,nestHpPh(n));if(hp>A.ph||A.pst==null){A.ph=Math.max(A.ph,hp);A.pst=A.beat}const ph=A.ph;A.per=NEST_PER[ph]*(1-.04*A.z);A.nb+=A.per;A.bt=t;EVNEST=n;arcBeat(n,A,A.beat-A.pst,ph);EVNEST=null}}
  else while(n.zt>=A.nb&&A.beat<A.end){A.beat++;const ph=arcPhase(A,A.beat);A.ph=ph;A.per=ARC_PER[Math.min(3,ph)]*(1-.04*A.z);A.nb+=A.per;A.bt=t;if(ph<4){EVNEST=n;arcBeat(n,A,A.beat-A.st[ph],ph);EVNEST=null}}
  if(!NESTB(n)&&A.beat>=A.end&&!A.done){A.done=1;n.waveN=zoneW(n);n.queue=0;A.emit=[];for(const m of mites)if(!m.dead&&m.form&&m.nest===n)burrow(m)}
  for(const e of A.emit){e.acc+=dt;while(e.acc>=e.every&&e.left>0){e.acc-=e.every;e.left--;const th=e.a0+e.w*(t-e.t0);for(let k=0;k<e.arms;k++){const a=th+k*6.283/e.arms;formBug(n,e.kind,{type:'ray',cx:n.fx,cy:n.fy,a,v:e.v,R:15,t0:t,hold:0},n.fx+Math.cos(a)*.8,n.fy+Math.sin(a)*.8)}}}
  A.emit=A.emit.filter(e=>e.left>0)}
function arcBeat(n,A,lb,ph){const wk=n.wk||1,z=A.z,bigN=Math.max(.8,wk);
  // the drum: a slow heartbeat through the chaos, every other beat while they form up, every beat after; the dance adds an off-beat tick
  if(ph===0?lb%4===0||NESTB(n)&&lb%2===0:ph===1?lb%2===0||NESTB(n):true)sfx(lb%4===0?'drum':'drum2');if(ph===3&&lb%2===1)sfx('tick');
  if(lb===0&&ph===3)sfx('rumble')
  if(NESTB(n)){/* a nest under fire keeps you moving: rings close on you from the first stage, pulses burst from the heap, lunges cut across; more of it as its life goes */
    if(ph===0)return;/* the flood: no shapes yet, just the swarm pouring in (nestFlood) */
    if(lb===0&&!n.regrouped){n.regrouped=1;nestRegroup(n)}
    /* each nest has its own signature shapes: nest 1 rings and pulses (below), nest 2 spirals and sweeps, nest 3 lunges and the spiral dance with the rhino beetle */
    /* each nest is half new: wave 1 is mostly the last nest's shapes with a little new, wave 2 half and half, the last wave all new. Nest 1 (below): rings, pulses, orbits, sweeps, spirals, lunges, no rammers or hoppers. Nest 2 adds rammers, hoppers, pincers, snakes, turnstiles and boxes. Nest 3 adds the clock hand, vortex, eruption grid, marching lines and the rhino beetle */
    nestProc(n,A,lb,ph,bigN);
    return}
  if(ph===0){if(lb>0&&lb%6===0)for(let q=0;q<2+z;q++)spawnPack(n,Math.max(3,Math.round(5*wk)))}
  else if(ph===1){const c=lb%12;if(c===0)formOrbit(n,bigN);if(c===6)formSweep(n,bigN,1.1,lb%24===6?1:0);if(lb===(NESTB(n)?10:A.L[1]-10))spawnBoss(n,'beetle')}
  else if(ph===2){const c=lb%20;if(c===0)formRing(n,bigN,A.per);if(c===10)arcSpiral(n,3,.9*(lb%40<20?1:-1),8*A.per,A.per/2.5);if(c===5||c===7||c===9||c===15||c===17)formPulse(n,bigN,A);if(z>=1&&c===13)formSweep(n,bigN,0,Math.floor(lb/20)%2)}
  else if(ph===3){if(lb===0){arcSpiral(n,2,.7,(NESTB(n)?400:A.L[3])*A.per,A.per/2);if(z>=1)spawnBoss(n,'beetle')}if(lb%4===0)formPulse(n,bigN,A);if(lb%4===2)formLunge(n,2+z,A.per)}}
/* ---- procedural nests (Dec 5) ----
   Each level has its own nest setup (NP_LEVELS: its shapes by tier, its nest-1 beat template, packs, wave-3 dances, rhino beetles); every level then runs the same formula over it. Within a level every nest runs one script: nest 1's, ramped. Nest 1's three waves are beat templates (NPL().tpl: cycle length, shape slots, pack slots) with nest 1's own shapes in the slots.
   Nest z starts from nest z-1's slots and swaps a share of them (NP_NEW, per wave) for shapes of tier z, the tier it unlocks (NPL().shapes .t); past the last tier it draws from every tier.
   Each new slot rotates through its tier's shapes from cycle to cycle, so a wave repeats its rhythm but not its exact shapes. The swap is seeded by the nest's number, so a nest plays the same each run.
   Room-filling shapes (.area) never overlap: one due while another is out becomes a closing shape of the highest tier open instead.
   Ramps with z: tempo (A.per in arcInit), pack sizes and kinds (NPL().packs), the wave-3 opening dance (NPL().dance), rhino beetles (.beetle). New nests just add a tier of shapes or bump these. */
const NP_LEVELS={1:{/* level 1, the castle ground floor */
 shapes:{
  ring:{t:0,go:(n,k,A)=>{formRing(n,k,A.per);fleaRing(n,A.ph>1?3:2,A.per)}},
  pulse:{t:0,go:(n,k,A)=>formPulse(n,k,A)},
  orbit:{t:0,go:(n,k,A)=>formOrbit(n,k)},
  sweep:{t:0,go:(n,k,A,cy)=>formSweep(n,k,A.ph===1?1.1:0,cy%2)},
  spiral:{t:0,go:(n,k,A,cy)=>arcSpiral(n,3,.9*(cy%2?-1:1),6*A.per,A.per/2.5)},
  lunge:{t:0,go:(n,k,A)=>formLunge(n,2,A.per)},/* aimed dashes: 2 bugs in every nest (more is a wall of hits) */
  pincer:{t:1,go:(n,k,A)=>formPincer(n,k,A.per)},
  snake:{t:1,go:(n,k,A)=>formSnake(n,k,A.per)},
  box:{t:1,go:(n,k,A,cy)=>formBox(n,k,A.per,A.z>=2&&cy%2===0?'helm':undefined)},
  turn:{t:1,go:(n,k,A)=>formTurn(n,k,A.per)},
  vortex:{t:2,area:1,go:(n,k,A)=>formVortex(n,k,A.per)},
  erupt:{t:2,area:1,go:(n,k,A)=>formErupt(n,k,A.per)},
  march:{t:2,area:1,go:(n,k,A)=>formMarch(n,k,A.per,A.ph>=3?4:3)},
  clock:{t:2,area:1,go:(n,k,A)=>formClock(n,k,A.per)}},
tpl:{1:{L:12,s:{0:'ring',3:'pulse',6:'orbit',9:'pulse',10:'sweep'},p:{5:1}},
          2:{L:16,s:{0:'ring',2:'pulse',4:'spiral',8:'ring',10:'pulse',12:'lunge',14:'lunge'},p:{6:2}},
          3:{L:8,s:{0:'ring',2:'pulse',3:'lunge',6:'pulse'},p:{5:1},pEvery:3}},
packs:[['ram'],['ram'],['ram','helm']],/* pack kinds by tier (nest 1's rammers come out as millipedes: spawnSmall) */
 dance:[(n,A)=>arcSpiral(n,2,.7,400*A.per,A.per/1.4),(n,A)=>formTurn(n,1,A.per,400*A.per)],
 beetle:z=>z>=2?(z>=4?2:1):0}},
 NP_RAINBOW=1/3,/* chance of a rainbow bug halfway through a nest fight */NP_NEW=[0,.25,.5,.5],NP_LIVE=4,NP_HEAVY=z=>2+Math.ceil(z/2);/* the formula, the same for every level: share of each wave swapped for the new tier; a shape counts as out while NP_LIVE+ of its bugs are left; busy (tier 1+) shapes out at once: 3 in nests 2 and 3, 4 in 4 and 5 */
const npLevel=()=>1,/* the level being played (only level 1 so far) */NPL=()=>NP_LEVELS[npLevel()],NP_TIERS=()=>1+Math.max(...Object.values(NPL().shapes).map(q=>q.t));
function npRng(a){let x=(a*2654435761>>>0)||1;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
const NP_CACHE={};
/* the slots of nest z, wave ph: {beat:{base,newTier}}; nest 1 is the template itself */
function npSlots(z,ph){const key=npLevel()+'|'+z+'|'+ph;if(NP_CACHE[key])return NP_CACHE[key];const T=NPL().tpl[ph];let S;
  if(z<=0){S={};for(const b in T.s)S[b]={k:T.s[b],tier:0}}
  else{const P=npSlots(z-1,ph),r=npRng(z*97+ph*13+7),bs=Object.keys(P).map(Number),nNew=Math.max(1,Math.round(bs.length*NP_NEW[ph]));S={};for(const b of bs)S[b]=Object.assign({},P[b]);
    const order=bs.slice().sort(()=>r()-.5);for(let q=0;q<nNew;q++)S[order[q]]={tier:Math.min(z,NP_TIERS()-1),rot:q,any:z>=NP_TIERS()}}
  return NP_CACHE[key]=S}
function npPick(sl,cy,z,ph){if(sl.k)return sl.k;let pool=Object.keys(NPL().shapes).filter(k=>sl.any?NPL().shapes[k].t<=Math.min(z,NP_TIERS()-1):NPL().shapes[k].t===sl.tier);/* new shapes come in in order: in the nest that unlocks them, wave w uses the first w/3 of them (rounded up) */if(!sl.any&&sl.tier===z)pool=pool.slice(0,Math.ceil(pool.length*ph/3));return pool[(sl.rot+cy)%pool.length]}
function nestProc(n,A,lb,ph,k){const z=A.z,T=NPL().tpl[ph];if(!T)return;const c=lb%T.L,cy=Math.floor(lb/T.L);
  if(ph===2&&lb===0){if(Math.random()<NP_RAINBOW)rainbowNear(6,10);for(let q=0;q<NPL().beetle(z);q++)spawnBoss(n,'beetle')}/* halfway through: a rainbow bug (a full heal) to chase; from nest 3 a rhino beetle */
  if(ph===3&&lb===0){NPL().dance[Math.min(z,NPL().dance.length-1)](n,A);if(z>=4)for(let q=0;q<NPL().beetle(z)-1;q++)spawnBoss(n,'beetle')}
  if(T.p[c]&&(!T.pEvery||cy%T.pEvery===0)){const ks=NPL().packs[Math.min(z,NPL().packs.length-1)],kd=ks[cy%ks.length],sz=T.p[c]+Math.floor(z/3);if(kd==='helm')helmPack(n,sz);else ramPack(n,sz)}
  const sl=npSlots(z,ph)[c];if(!sl)return;let key=npPick(sl,cy,z,ph);const Sh=NPL().shapes[key];
  if(Sh.t>0){/* what's out: room-filling shapes, busy shapes (tier 1+); one room-filler at a time and NP_HEAVY busy ones, anything past that is a rest beat (it doesn't come) */const F=new Map();for(const m of mites)if(!m.dead&&m.form&&m.nest===n&&m.form.np)F.set(m.form,(F.get(m.form)||0)+1);let area=0,heavy=0;for(const[f,v]of F)if(v>=NP_LIVE){if(f.np==='area')area++;else heavy++}
    if(Sh.area&&area>0){/* a room-filler already out: a busy shape instead if there's room */const al=Object.keys(NPL().shapes).filter(q=>NPL().shapes[q].t>0&&!NPL().shapes[q].area&&NPL().shapes[q].t<=z);key=heavy<NP_HEAVY(z)&&al.length?al[(cy+c)%al.length]:null}
    else if(!Sh.area&&heavy>=NP_HEAVY(z))key=null;else if(Sh.area&&heavy>=NP_HEAVY(z)+1)key=null;if(!key)return}
  if(key==='box'&&mites.some(m=>!m.dead&&m.form&&m.nest===n&&m.form.type==='box'))return;/* one box at a time: a second box due while one is closing is a rest beat */
  const before=mites.length;NPL().shapes[key].go(n,k,A,cy);const cls=NPL().shapes[key].area?'area':NPL().shapes[key].t>0?'heavy':0;if(cls)for(let q=before;q<mites.length;q++){const m=mites[q];if(m.form)m.form.np=cls}}
/* the ram bug: closes in, rears for RAM_WIND s (a lane shows where it will go), then butts straight through: little damage, but it knocks you RAM_KNOCK/8 tiles; a short rest after */
const RAM_MAX=2,RAM_R=5.5,RAM_WIND=.5,RAM_V=13,RAM_LEN=7.5,RAM_REST=1.1,RAM_KNOCK=28,RAM_DMG=.5;
function ramClear(x,y,ux,uy,L){for(let d=.5;d<=L;d+=.5)if(isSolid(Math.floor(x+ux*d),Math.floor(y+uy*d)))return false;return true}
/* the helm bug: a heavy iron-dark helm over its head and shoulders that flame can't get through. It turns to keep the helm on you (HELM_TURN rad/s), so you circle it and burn it from the side or behind */
const HELM_TURN=1.7,HELM_FRONT=.35,HELM_LOOSE=3;/* at most this many loose (not in a formation) helm bugs alive: a pack tops up to it, never past */
function helmPack(n,k){if(NESTB(n)&&!(n.rampZ>=2))return;const N=Math.min(Math.max(1,Math.round(k*nestK(n,NEST_CNT))),HELM_LOOSE-mites.filter(q=>!q.dead&&q.kind==='helm'&&!q.form).length);for(let i=0;i<N;i++){const p=flankPos(n);if(!p)return;const before=mites.length;spawnSmall('helm',p[0],p[1],n);const m=mites[before];if(m){m.x=p[0];m.y=p[1];spreadSpawn(m);m.h=Math.atan2(P.y-m.y,P.x-m.x);emerge(p[0],p[1],m)}}}
function helmBlock(m,j){const jl=Math.hypot(j.vx,j.vy)||1,f=-(j.vx*Math.cos(m.h)+j.vy*Math.sin(m.h))/jl;if(f<=HELM_FRONT)return false;/* the stream hits the helm: sparks glance off, nothing burns */
  if(Math.random()<.35){const a=m.h+rnd(-1,1),x=m.x+Math.cos(m.h)*m.r,y=m.y+Math.sin(m.h)*m.r;parts.push({x,y,vx:Math.cos(a)*rnd(2,4),vy:Math.sin(a)*rnd(2,4),life:.25,c:Math.random()<.5?'#ffe0a0':'#ff9a3a',s:.05})}m.tink=t;sfx('tink');return true}
function helmStep(m,dt){if(STUDIO)return false;const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy)||1;
  {const fi=fidx(m.x,m.y);if(fi>=0&&fire[fi]>0){m.hp-=dt*2;if(m.hp<=0){killMite(m);return true}}}
  let dh=Math.atan2(dy,dx)-m.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));m.h+=clamp(dh,-HELM_TURN*dt,HELM_TURN*dt);
  const v=m.sp*(Math.cos(dh)>.7?1:.35)*nestK(m.nest,NEST_SPD);
  if(d>m.r+.32){const nx=m.x+Math.cos(m.h)*v*dt,ny=m.y+Math.sin(m.h)*v*dt;if(!isSolid(Math.floor(nx),Math.floor(ny))&&(!m.nest||inRoom(m.nest,nx,ny))){m.x=nx;m.y=ny}m.spd=v;m.step+=v*dt*10}else m.spd=0;
  for(const o of mites){if(o===m||o.dead||o.fly)continue;const ex=m.x-o.x,ey=m.y-o.y,e=Math.hypot(ex,ey);if(e<.5&&e>1e-4){m.x+=ex/e*(.5-e)*.5;m.y+=ey/e*(.5-e)*.5}}
  if(d<m.r+.42&&P.inv<=0&&introT<=0&&(m.biteT==null||t-m.biteT>1.1)){m.biteT=t;hurtPlayer(1,m)}
  m.vx=m.vy=0;return true}
function ramStep(m,dt){if(STUDIO)return false;const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy)||1;m.rT-=dt;
  {const fi=fidx(m.x,m.y);if(fi>=0&&fire[fi]>0){m.hp-=dt*3;if(m.hp<=0){killMite(m);return true}}}
  if(m.rs==='stalk'){if(d<RAM_R&&m.rT<=0&&!mites.some(q=>q!==m&&!q.dead&&q.kind==='ram'&&(q.rs==='wind'||q.rs==='dash'))&&ramClear(m.x,m.y,dx/d,dy/d,d)){m.rs='wind';m.rT=RAM_WIND;m.h=Math.atan2(dy,dx);m.ux=dx/d;m.uy=dy/d;sfx('skit')}return false}
  m.vx=m.vy=0;
  if(m.rs==='wind'){m.spd=0;let dh=Math.atan2(dy,dx)-m.h;while(dh>Math.PI)dh-=6.283;while(dh<-Math.PI)dh+=6.283;m.h+=dh*Math.min(1,dt*2.5);m.ux=Math.cos(m.h);m.uy=Math.sin(m.h);if(Math.random()<dt*14)burst(m.x-m.ux*.3,m.y-m.uy*.3,1,'#5a5070',2);if(m.rT<=0){m.rs='dash';m.rT=RAM_LEN/RAM_V;sfx('charge')}return true}
  if(m.rs==='dash'){const nx=m.x+m.ux*RAM_V*dt,ny=m.y+m.uy*RAM_V*dt;if(isSolid(Math.floor(nx),Math.floor(ny))||(m.nest&&!inRoom(m.nest,nx,ny))){m.rs='rest';m.rT=RAM_REST;burst(m.x+m.ux*.3,m.y+m.uy*.3,6,'#9a90a8',3);return true}
    m.x=nx;m.y=ny;m.spd=RAM_V;m.step+=dt*RAM_V*10;if(Math.random()<dt*20)burst(m.x-m.ux*.3,m.y-m.uy*.3,1,'#4a4058',2);
    if(Math.hypot(P.x-m.x,P.y-m.y)<m.r+.35&&!(P.ramCd>t))ramHit(m);
    if(m.rT<=0){m.rs='rest';m.rT=RAM_REST}return true}
  if(m.rs==='rest'){m.spd=0;if(m.rT<=0){m.rs='stalk';m.rT=rnd(.6,1.4)}return true}
  return false}
function ramHit(m){if(state!=='play'||introT>0||P.grabbed||P.shield>0)return;P.ramCd=t+.6;P.webbed=0;P.vx=m.ux*RAM_KNOCK;P.vy=m.uy*RAM_KNOCK;P.stagger=.45;P.hop=Math.max(P.hop||0,.22);hurtPlayer(RAM_DMG,m);shake=Math.max(shake,.5);sfx('thud');burst(P.x,P.y,10,'#9a90a8',3);m.rs='rest';m.rT=RAM_REST}
/* the hopper (a flea): crouches, then leaps up to FLEA_JUMP tiles at you in one high arc, over anything in the way (a ring of bugs included), and bites where it lands */
const FLEA_JUMP=4.4;
function fleaStep(m,dt){if(STUDIO){m.hz=STUDIO.anim==='walk'?Math.max(0,Math.sin(t*3.5)):0;m.spd=0;return true}
  if(m.hop){const H=m.hop;H.t+=dt;const k=Math.min(1,H.t/H.dur);m.x=H.x0+(H.x1-H.x0)*k;m.y=H.y0+(H.y1-H.y0)*k;m.hz=Math.sin(k*Math.PI);m.air=k>.08&&k<.92;m.spd=0;
    if(k>=1){m.hop=null;m.hz=0;m.air=false;m.hopT=rnd(.45,.85);burst(m.x,m.y+.1,3,'#3a3448',2);if(Math.hypot(P.x-m.x,P.y-m.y)<m.r+.42)hurtPlayer(1,m)}return true}
  {const fi=fidx(m.x,m.y);if(fi>=0&&fire[fi]>0){killMite(m);return true}}
  m.vx=m.vy=0;m.spd=0;m.h=Math.atan2(P.y-m.y,P.x-m.x);m.hopT-=dt;
  if(m.hopT<=0){const dx=P.x+P.vx*.25-m.x,dy=P.y+P.vy*.25-m.y,d=Math.hypot(dx,dy)||1;let L=Math.min(d,FLEA_JUMP),a=Math.atan2(dy,dx)+(d>FLEA_JUMP?rnd(-.3,.3):0),x1=m.x,y1=m.y;
    for(;L>.8;L-=.5){const x=m.x+Math.cos(a)*L,y=m.y+Math.sin(a)*L;if(!isSolid(Math.floor(x),Math.floor(y))&&(!m.nest||inRoom(m.nest,x,y))){x1=x;y1=y;break}}
    if(x1===m.x&&y1===m.y){m.hopT=.4;return true}m.hop={x0:m.x,y0:m.y,x1,y1,t:0,dur:.34+L*.05};m.h=a;if(Math.random()<.4)sfx('skit')}
  return true}
// a few hoppers come up just outside a ring and leap in over it as it closes
function fleaRing(n,k,per){if(NESTB(n)&&!(n.rampZ>=1))return;const[rx,ry,rw,rh]=zoneRect(n),R0=Math.max(4,Math.min(7,Math.max(rw,rh)/2))+2.4,N=Math.round(k*nestK(n,NEST_CNT));for(let i=0;i<N;i++){for(let tr=0;tr<10;tr++){const a=Math.random()*6.283,x=P.x+Math.cos(a)*R0,y=P.y+Math.sin(a)*R0;if(!inRoom(n,x,y)||isSolid(Math.floor(x),Math.floor(y)))continue;const before=mites.length;spawnSmall('flea',x,y,n);const m=mites[before];if(m){m.x=x;m.y=y;m.hopT=per*1.5+i*.18;emerge(x,y,m)}break}}}
// ram bugs come up at the edge of the fight
function ramPack(n,k){if(NESTB(n)&&!(n.rampZ>=1))return;const N=Math.max(1,Math.round(k*nestK(n,NEST_CNT)));for(let i=0;i<N;i++){const p=flankPos(n);if(!p)return;const before=mites.length;spawnSmall('ram',p[0],p[1],n);const m=mites[before];if(m){m.x=p[0];m.y=p[1];spreadSpawn(m);emerge(p[0],p[1],m)}}}
/* a nest set alight: for FLOOD_T seconds the swarm pours in from every side (up through the floor all round you, out of the walls, out of the heap) and runs straight at you; then it pulls back to the heap and forms up */
const FLOOD_T=12,FLOOD_K=1.7;
function nestFlood(n,dt){const e=t-n.wakeAt,rate=e<3?18:e<7?10:5;n.bacc=(n.bacc||0)+dt*rate;if(Math.random()<dt*7)sfx('skit');shake=Math.max(shake,e<4?.22:.1);
  while(n.bacc>=1&&n.burst>0){n.bacc--;n.burst--;const kind=Math.random()<.05&&n.rampZ>=1?'ram':pickMix(n.th),u=Math.random();
    if(u<.25&&wallSpawn(n,kind))continue;
    if(u<.85){let ok=false;for(let tr=0;tr<10&&!ok;tr++){const a=Math.random()*6.283,d=rnd(5,9.5),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d,tx=Math.floor(x),ty=Math.floor(y);if(!inRoom(n,x,y)||isSolid(tx,ty)||fire[tx+ty*W]>0)continue;const before=mites.length;spawnSmall(kind,x,y,n);const m=mites[before];if(!m)break;m.x=x;m.y=y;const ux=P.x-x,uy=P.y-y,ud=Math.hypot(ux,uy)||1;m.vx=ux/ud*3.5;m.vy=uy/ud*3.5;m.h=Math.atan2(uy,ux);{/* most of the flood pours from a few holes */const oh=burrows.filter(h=>t<h.t1-.8&&inRoom(n,h.x,h.y)&&Math.hypot(h.x-P.x,h.y-P.y)>4.5&&Math.hypot(h.x-P.x,h.y-P.y)<10.5);if(oh.length&&Math.random()<.7){const h=oh[Math.floor(Math.random()*oh.length)];digOut(m,h.x,h.y)}else digFrom(m)}ok=true}if(ok)continue}
    const a=rnd(-1,1),x=n.fx+a*1.3,y=n.fy+rnd(-.35,.35),before=mites.length;spawnSmall(kind,x,y,n);const m=mites[before];if(m){const oa=Math.atan2(P.y-y,P.x-x)+rnd(-.8,.8);m.vx=Math.cos(oa)*3.5;m.vy=Math.sin(oa)*3.5}}}
/* the flood ends: most of the loose ones back off from you and dig down into the floor where they are, a few at a time over ~1.5 s (never a rush into the heap) */
function nestRegroup(n){const F={type:'regroup',t0:t,hold:0};let k=0;for(const m of mites)if(!m.dead&&m.nest===n&&!m.form&&m.kind!=='ram'&&m.kind!=='flea'&&Math.random()<.7){m.form=F;m.born=t;m.rgA=Math.atan2(m.y-P.y,m.x-P.x)+rnd(-.7,.7);m.rgEnd=t+rnd(.3,1.6);k++}if(k)sfx('skit')}
function arcSpiral(n,arms,w,dur,every){n.arc.emit.push({arms,w,a0:Math.random()*6.283,t0:t,acc:0,every,left:Math.round(dur/every),v:3.4*nestK(n,NEST_SPD),kind:'slick'})}
const FORM_KINDS=['slick','big','sticky'];
/* nest rings mix their bugs (millipedes still the most); every other shape is millipedes */
/* look only: some formation millipedes are drawn as other bugs (mites, big mites, acid, sticky) for variety; their stats and behaviour stay the millipede's */
const SKIN_P=.45,SKINS=['slick'],SKIN_R={slick:.2,big:.3,acid:.2,sticky:.26};
function skinView(m){const v=Object.assign(m._sv||(m._sv={}),m);v._sv=null;v.kind=m.skin==='big'?'slick':m.skin;v.r=SKIN_R[m.skin];return v}
const RING_MIX=['milli','milli','milli','big','big','slick','slick','sticky'];
/* formation bugs die in one hit so you can plow through; helm (shield), ram, flea and pill keep their own rules */const ONEHIT_SKIP=new Set(['helm','ram','flea','pill']),oneHit=m=>!!m.form&&!ONEHIT_SKIP.has(m.kind);function formBug(n,kind,F,x,y){if(mites.length>=MAXM||!inRoom(n,x,y))return null;if(NESTB(n))kind=F&&F.kind?F.kind:F&&F.type==='ring'?RING_MIX[Math.floor(Math.random()*RING_MIX.length)]:'milli';const before=mites.length;spawnSmall(kind,x,y,n);const m=mites[before];if(!m)return null;if(m.kind==='milli'&&NESTB(n)&&Math.random()<SKIN_P){m.skin=SKINS[Math.floor(Math.random()*SKINS.length)]}m.x=x;m.y=y;m.form=F;m.born=t;m.orbit=0;if(m.tr){/* a millipede is drawn along its trail: give it a short straight tail now, so it shows while it holds still */m.h=Math.atan2(P.y-y,P.x-x);const k=(m.segN||7)*3;m.tr=[];for(let q=k;q>=1;q--)m.tr.push([x-Math.cos(m.h)*q*.05,y-Math.sin(m.h)*q*.05])}return m}
// formation movement lays the millipede's trail like walking does (its body is drawn along it)
function trailStep(m){if(!m.tr)return;const lp=m.tr[m.tr.length-1];if(!lp||Math.hypot(lp[0]-m.x,lp[1]-m.y)>.04){m.tr.push([m.x,m.y]);if(m.tr.length>70)m.tr.shift()}}
function burrow(m){m.dead=true;burst(m.x,m.y,4,'#5a4532',2)}
function formDone(m){/* a shape that has played out goes back down into the floor: no loose heap left trailing you */m.form=null;holeAt(m.x,m.y,.35);burrow(m);return true}
/* bugs never pop in on open floor: the floor breaks open into a hole (holeAt) and each bug climbs out of it (digOut), several from one hole in a queue. While it climbs it does nothing; the part still in the hole is clipped out when it is drawn */
const DIG_OPEN=.35,DIG_V=1.5,HOLE_LIFE=2.6,HOLE_SHUT=.9;
function holeAt(x,y,r){let h=burrows.find(h=>t<h.t1-.6&&Math.hypot(h.x-x,h.y-y)<.75);if(h){h.r=Math.max(h.r,r);h.t1=Math.max(h.t1,t+HOLE_LIFE);return h}
  h={x,y,r,t0:t,t1:t+HOLE_LIFE,next:t+DIG_OPEN,seed:(Math.random()*997)|0};burrows.push(h);burst(x,y,5,'#4a3a2a',2);for(let q=0;q<3;q++){const a=Math.random()*6.283;debris.push({x:x+Math.cos(a)*r*.6,y:y+Math.sin(a)*r*.6,vx:Math.cos(a)*rnd(.8,2),vy:Math.sin(a)*rnd(.8,2),z:rnd(.05,.3),vz:rnd(1.5,3.2),life:rnd(.4,.7),s:rnd(.05,.09),c:Math.random()<.5?'#3a3046':'#4a3a2a',spin:rnd(0,6)})}if(Math.random()<.3)sfx('skit');return h}
function digOut(m,hx,hy){if(!m)return;const fx=m.x,fy=m.y;let ux=fx-hx,uy=fy-hy,d=Math.hypot(ux,uy);if(d<.05){ux=P.x-hx;uy=P.y-hy;d=Math.hypot(ux,uy)||1}ux/=d;uy/=d;
  const hr=Math.max(.3,m.r*1.5),D=Math.max(d,hr+m.r+.05),ex=hx+ux*D,ey=hy+uy*D,h=holeAt(hx,hy,hr),t0=Math.max(t,h.next);h.next=t0+rnd(.18,.32);
  m.x=h.x;m.y=h.y;m.h=Math.atan2(uy,ux);m.vx=m.vy=0;m.dig={x0:h.x,y0:h.y,x1:h.x+ux*D,y1:h.y+uy*D,t0,t1:t0+D/DIG_V};m.hole=h;if(m.form)m.born=Math.max(m.born,m.dig.t1-.2);
  if(m.tr){const k=(m.segN||7)*3;m.tr=[];for(let q=0;q<k;q++)m.tr.push([h.x,h.y])}h.t1=Math.max(h.t1,m.dig.t1+1.2)}
const digFrom=m=>{if(!m)return;const ux=P.x-m.x,uy=P.y-m.y,d=Math.hypot(ux,uy)||1,D=Math.max(.3,m.r*1.5)+m.r+.05;let hx=m.x-ux/d*D,hy=m.y-uy/d*D;if(isSolid(Math.floor(hx),Math.floor(hy))||(m.nest&&!inRoom(m.nest,hx,hy))){hx=m.x;hy=m.y}digOut(m,hx,hy)};
function digStep(m,dt){const g=m.dig;if(t<g.t0){m.spd=0;return true}const k=(t-g.t0)/(g.t1-g.t0);if(k>=1){m.x=g.x1;m.y=g.y1;m.dig=null;return false}
  m.x=g.x0+(g.x1-g.x0)*k;m.y=g.y0+(g.y1-g.y0)*k;m.spd=DIG_V;m.step+=dt*14;if(m.tr){const lp=m.tr[m.tr.length-1];if(Math.hypot(lp[0]-m.x,lp[1]-m.y)>.04){m.tr.push([m.x,m.y]);if(m.tr.length>70)m.tr.shift()}}return true}
/* the hole: a round break in the floor (round, TOP_DEPTH), drawn on the floor under the shared light veil, so flames light its lip like the flagstones. Dark earth throat with the far (north) inner wall showing, a ragged lip of broken stone and turned dirt, loose crumbs round it. It opens fast, holds while bugs climb out, then fills in with loose dirt and fades */
function holeR(h){const o=Math.min(1,(t-h.t0)/DIG_OPEN),c=t>h.t1?Math.max(0,1-(t-h.t1)/HOLE_SHUT):1;return h.r*o*o*(3-2*o)*c}
function holeClip(h){const r=holeR(h);if(r<.02)return false;ctx.save();ctx.beginPath();ctx.rect(-1e4,-1e4,2e4,2e4);const R=Math.round(r*16)/16*TS*.97;ctx.arc(X(h.x),Y(h.y),R,0,6.283);ctx.clip('evenodd');return true}
const HSPR=new Map();function holeSprite(R,L,seed){const key=R*1e4+L*1e3+seed;let c=HSPR.get(key);if(c)return c;const E=R+L+3,S=E*2+1;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),hs=(a,b)=>{let x=(a*374761393+b*668265263+seed*2147483647)|0;x=(x^(x>>>13))*1274126177|0;return((x^(x>>>16))>>>0)/4294967296};
  for(let v=-E;v<=E;v++)for(let u=-E;u<=E;u++){const ang=Math.atan2(v,u),jag=(hs(Math.round(ang*3),7)-.5)*.9,d=Math.hypot(u,v)+jag;let col=null;
    if(R>0&&d<R){/* the throat: the far wall shows as a band of earth at the top, black below */const fw=v<-R*.25&&d>R*.55;col=fw?(v<-R*.6&&d>R*.8?'#1c1f4a':'#121433'):(d<R*.6?'#030204':'#08060a')}
    else if(d<R+L){/* the lip: broken flagstone and turned earth, all in the floor's own grey-navy, the south edge's top catching a little more light */const n=hs(u,v),south=v>0&&d<R+1.2;col=n<.3?'#1d2236':n<.42?'#262b40':south?(n<.75?'#262a60':'#1e2150'):(n<.7?'#171a42':'#111334');if(n>.93)col='#0b0e26'}
    else if(d<R+L+2.6&&hs(u+40,v)<.16)col=hs(u,v+40)<.5?'#171a42':'#1d2236';/* crumbs and chips thrown out */
    if(col){g.fillStyle=col;g.fillRect(u+E,v+E,1,1)}}
  /* hairline cracks running out through the flagstones */g.fillStyle='#0d0e18';for(let q=0;q<4;q++){const a=hs(q,99)*6.283,n=2+Math.round(hs(q,98)*3);let x=Math.cos(a)*(R+L),y=Math.sin(a)*(R+L);for(let k=0;k<n;k++){x+=Math.cos(a+(hs(q,k)-.5));y+=Math.sin(a+(hs(q,k)-.5));if(Math.abs(x)<E&&Math.abs(y)<E)g.fillRect(Math.round(x)+E,Math.round(y)+E,1,1)}}
  HSPR.set(key,c);return c}
function drawHole(h){const r=holeR(h),shut=t>h.t1,R=Math.round(r*16),L=Math.max(1,Math.round(h.r*16*.45)),sp=holeSprite(shut?0:R,L,h.seed%7),u=TS/16,w=sp.width*u;
  ctx.save();ctx.imageSmoothingEnabled=false;if(shut){/* filling in: the throat is gone under loose earth, and the spoil fades into the floor */ctx.globalAlpha=Math.max(0,1-(t-h.t1)/HOLE_SHUT);ctx.drawImage(holeSprite(R,L,h.seed%7),Math.round(X(h.x)-w/2),Math.round(Y(h.y)-w/2),w,w)}else ctx.drawImage(sp,Math.round(X(h.x)-w/2),Math.round(Y(h.y)-w/2),w,w);ctx.restore()}
const emerge=(x,y,m)=>{if(m&&!STUDIO)digFrom(m);else burst(x,y,3,'#5a4532',2)};
// a ring around you with two gaps, closing in over two bars
function formRing(n,k,per){const[rx,ry,rw,rh]=zoneRect(n),F={type:'ring',cx:P.x,cy:P.y,R0:Math.max(4,Math.min(7,Math.max(rw,rh)/2)),dur:per*8,w:(Math.random()<.5?1:-1)*.35,t0:t+per,hold:per},N=Math.round((EVNEST&&NESTB(EVNEST)?40:30)*Math.min(1.6,k)*nestK(n,NEST_CNT)),g0=Math.random()*6.283;
  for(let i=0;i<N;i++){const a=g0+i/N*6.283,d1=Math.abs(((a-g0)%6.283)-1.2),d2=Math.abs(((a-g0)%6.283)-4.3);if(d1<.42||d2<.42)continue;const x=F.cx+Math.cos(a)*F.R0,y=F.cy+Math.sin(a)*F.R0,m=formBug(n,'big',F,x,y);if(m){m.fa0=a;emerge(x,y,m)}}sfx('skit')}
// a ring bursting out of the crack, one gap in it; each pulse turns the gap on
function formPulse(n,k,A){A.gapA+=2.4;const F={type:'pulse',cx:n.fx,cy:n.fy,v:(3+.3*A.z)*nestK(n,NEST_SPD),R:15,t0:t+.15,hold:.15},N=Math.round((NESTB(n)?32:26)*Math.min(1.5,k)*nestK(n,NEST_CNT));
  for(let i=0;i<N;i++){const a=i/N*6.283;let d=Math.abs(a-(A.gapA%6.283));d=Math.min(d,6.283-d);if(d<.55)continue;const m=formBug(n,'slick',F,n.fx+Math.cos(a)*.8,n.fy+Math.sin(a)*.8);if(m)m.fa0=a}rings.push({x:n.fx,y:n.fy,r:.2,life:.4,c:'255,90,74'})}
// a line across the room with gaps, marching through; loose ones waver and drift
const zoneRect=n=>{const r=n.cells&&L1R&&L1R.find(q=>q.i===n.cells[0]);return r?r.rects[0]:[n.fx-8,n.fy-8,16,16]};
function formSweep(n,k,loose,cross){const[rx,ry,rw,rh]=zoneRect(n),vert=cross?rw>=rh:rh>rw,ux=vert?0:Math.random()<.5?1:-1,uy=vert?(Math.random()<.5?1:-1):0,F={type:'sweep',cx:rx+rw/2,cy:ry+rh/2,ux,uy,px:-uy,py:ux,R:(vert?rh:rw)/2+.5,v:2.4*nestK(n,NEST_SPD),loose,t0:t+.6,hold:.6},L=(vert?rw:rh)/2-.6,sp=loose?.9:.6;
  const gaps=L>5?[rnd(-L+1,-1.5),rnd(1.5,L-1)]:[rnd(-L+1,L-1)];for(let o=-L;o<=L;o+=sp){if(gaps.some(g=>Math.abs(o-g)<1.1))continue;const oo=o+(loose?rnd(-.3,.3):0),x=F.cx-ux*F.R+F.px*oo,y=F.cy-uy*F.R+F.py*oo,m=formBug(n,loose?FORM_KINDS[Math.floor(Math.random()*3)]:'slick',F,x,y);if(m){m.fo=oo;emerge(x,y,m)}}}
// loose clumps that wheel round you, then break and come at you
function formOrbit(n,k){for(let c=0;c<3;c++){const F={type:'orbit',cx:P.x,cy:P.y,R:5.5,a0:c*2.094+Math.random(),w:.5,dur:6,t0:t+.6,hold:.6},N=Math.round(7*k);for(let i=0;i<N;i++){const a=Math.random()*6.283,r=rnd(.4,1.3),ca=F.a0,x=F.cx+Math.cos(ca)*F.R+Math.cos(a)*r,y=F.cy+Math.sin(ca)*F.R+Math.sin(a)*r,m=formBug(n,FORM_KINDS[Math.floor(Math.random()*3)],F,x,y);if(m){m.fa0=a;m.fr=r;if(!STUDIO)digOut(m,F.cx+Math.cos(ca)*F.R,F.cy+Math.sin(ca)*F.R);else emerge(x,y)}}}}
// on the beat a few come up at the edge of the room, crouch for a beat aimed at you, then dash straight through where you stood
function formLunge(n,cnt,per){for(let q=0;q<cnt;q++){const a=Math.random()*6.283,sx=P.x+Math.cos(a)*8,sy=P.y+Math.sin(a)*8,ex=P.x-sx,ey=P.y-sy,e=Math.hypot(ex,ey)||1,F={type:'lunge',sx,sy,ux:ex/e,uy:ey/e,v:11*nestK(n,NEST_SPD),R:17,wait:per,t0:t,hold:0};const m=formBug(n,'big',F,sx,sy);if(m){m.h=Math.atan2(ey,ex);emerge(sx,sy,m)}}}
/* ---- nest 2's new shapes ---- */
// pincer: two arcs on opposite sides of you close in, turning against each other: one gap shuts, the other opens
function formPincer(n,k,per){const F={type:'pincer',cx:P.x,cy:P.y,R0:6.5,dur:per*8,w:.45,t0:t+per,hold:per},g=Math.random()*6.283,N=Math.round(15*Math.min(1.6,k)*nestK(n,NEST_CNT));
  for(const sd of[1,-1])for(let i=0;i<N;i++){const a=g+(sd<0?Math.PI:0)+(i/(N-1)-.5)*2.1,x=F.cx+Math.cos(a)*F.R0,y=F.cy+Math.sin(a)*F.R0,m=formBug(n,'milli',F,x,y);if(m){m.fa0=a;m.side=sd;emerge(x,y,m)}}sfx('skit')}
// snake: one long single file that hunts you; the body follows the head's path
/* single-file lines (snake, turnstile) are mites, not millipedes, spaced so each bug reads on its own (they never touch) */
const LINE_KIND='slick',LINE_GAP=1.25,LINE_GAP_PTS=10;
function formSnake(n,k,per){const p=flankPos(n);if(!p)return;const F={type:'snake',bugs:[],path:[[p[0],p[1]]],hx:p[0],hy:p[1],hh:Math.atan2(P.y-p[1],P.x-p[0]),v:3.1*nestK(n,NEST_SPD),dur:per*16,t0:t,hold:0,kind:LINE_KIND},N=Math.round(10*Math.min(1.5,k));
  for(let i=0;i<N;i++){const m=formBug(n,'milli',F,p[0],p[1]);if(!m)break;F.bugs.push(m);if(!STUDIO)digOut(m,p[0],p[1])}sfx('skit')}
// turnstile: four arms reach out of the nest and turn across the room; each arm has one gap
function formTurn(n,k,per,dur){const[rx,ry,rw,rh]=zoneRect(n),L=Math.min(9,Math.max(rw,rh)/2),F={type:'turn',cx:n.fx,cy:n.fy,w:(Math.random()<.5?1:-1)*.5*nestK(n,NEST_SPD),dur:dur||per*14,t0:t+per,hold:per,kind:LINE_KIND},a0=Math.random()*6.283;
  for(let q=0;q<4;q++){const g=rnd(2.5,L-1);for(let r=1.3;r<=L;r+=LINE_GAP){if(Math.abs(r-g)<1.1)continue;const a=a0+q*Math.PI/2,x=F.cx+Math.cos(a)*r,y=F.cy+Math.sin(a)*r,m=formBug(n,'milli',F,x,y);if(m){m.fa0=a;m.fr=r;emerge(x,y,m)}}}rings.push({x:n.fx,y:n.fy,r:.2,life:.4,c:'255,90,74'})}
// box: a square round you that shrinks; a gap in the middle of one side
const BEETLE_HP_DROP=3,HBOX_N=4,HBOX_GAP=.25,BOX_T=3.2,HBOX_T=4.5;/* a box never closes faster than BOX_T s (helm box HBOX_T s), however fast the nest's beat */
function formBox(n,k,per,kind){/* nest 3's box is a wall of helm bugs, shields turned in: get out through the gap and burn their backs */const H=kind==='helm',F={type:'box',cx:P.x,cy:P.y,S0:6,dur:Math.max(per*(H?11:8),H?HBOX_T:BOX_T),t0:t+per,hold:per,kind,Smin:H?1.8:.6},gs=Math.floor(Math.random()*4),N=H?HBOX_N:Math.round(10*Math.min(1.5,k)*nestK(n,NEST_CNT));
  /* the helm box is beatable: few bugs, two wide gaps on opposite sides, a slow close that stops short of crushing you: step out through a gap and burn their backs */
  for(let sd=0;sd<4;sd++)for(let i=0;i<N;i++){const f=(i+.5)/N;if(H?(sd%2===gs%2&&Math.abs(f-.5)<HBOX_GAP):(sd===gs&&Math.abs(f-.5)<.17))continue;const m0={fs:sd+f},[x,y]=boxPt(F,m0.fs,F.S0+(F.Smin??.6)),m=formBug(n,'milli',F,x,y);if(m){m.fs=m0.fs;emerge(x,y,m)}}sfx('skit')}
const boxPt=(F,fs,s)=>{const sd=Math.floor(fs)%4,f=fs-Math.floor(fs);return sd===0?[F.cx-s+2*s*f,F.cy-s]:sd===1?[F.cx+s,F.cy-s+2*s*f]:sd===2?[F.cx+s-2*s*f,F.cy+s]:[F.cx-s,F.cy+s-2*s*f]};
/* ---- nest 3's new shapes ---- */
// clock hand: one long bar pivoting on the nest sweeps the whole room once; one gap in it
function formClock(n,k,per){const[rx,ry,rw,rh]=zoneRect(n),L=Math.min(11,Math.hypot(rw,rh)/2),dir=Math.random()<.5?1:-1,w=.5*dir*nestK(n,NEST_SPD),F={type:'clock',cx:n.fx,cy:n.fy,a0:Math.atan2(P.y-n.fy,P.x-n.fx)-dir*1.4,w,dur:6.283/Math.abs(w),t0:t+per*2,hold:per*2},g=rnd(2.5,Math.min(7,L-1));
  for(let r=1.3;r<=L;r+=.5){if(Math.abs(r-g)<.8)continue;const x=F.cx+Math.cos(F.a0)*r,y=F.cy+Math.sin(F.a0)*r,m=formBug(n,'milli',F,x,y);if(m){m.fr=r;emerge(x,y,m)}}sfx('rumble')}
// vortex: two rings round you turning opposite ways, their gaps out of line, slowly tightening
function formVortex(n,k,per){const F={type:'vortex',cx:P.x,cy:P.y,dur:per*10,t0:t+per,hold:per};for(const[R0,w]of[[3.4,.9],[5.6,-.7]]){const N=Math.round(R0*5*Math.min(1.4,k)*nestK(n,NEST_CNT)),g0=Math.random()*6.283;
  for(let i=0;i<N;i++){const a=g0+i/N*6.283,d=((a-g0)%3.1416);if(d<.5)continue;const x=F.cx+Math.cos(a)*R0,y=F.cy+Math.sin(a)*R0,m=formBug(n,'milli',F,x,y);if(m){m.fa0=a;m.fr=R0;m.fw=w*nestK(n,NEST_SPD);emerge(x,y,m)}}}sfx('skit')}
// eruption grid: holes break open in a checker round you a beat early, then bugs burst out of each in four directions
function formErupt(n,k,per){let c=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){if((i+j)&1||(!i&&!j))continue;const x=P.x+i*2.2,y=P.y+j*2.2;if(!inRoom(n,x,y)||isSolid(Math.floor(x),Math.floor(y)))continue;holeAt(x,y,.42);c++;
  const F={type:'pulse',cx:x,cy:y,v:3.4*nestK(n,NEST_SPD),R:2.9,t0:t+per*1.5,hold:per*1.5},o=(i+j)%4?Math.PI/4:0;for(let q=0;q<4;q++){const m=formBug(n,'milli',F,x,y);if(m)m.fa0=o+q*Math.PI/2}}if(c)sfx('skit')}
// marching lines: parallel lines cross the room one after another, each with its gap somewhere else
function formMarch(n,k,per,lines){const[rx,ry,rw,rh]=zoneRect(n),vert=rh>rw,ux=vert?0:Math.random()<.5?1:-1,uy=vert?(Math.random()<.5?1:-1):0,v=2.6*nestK(n,NEST_SPD),L=(vert?rw:rh)/2-.6;
  for(let li=0;li<(lines||4);li++){const dl=.6+li*2.6/v,F={type:'sweep',cx:rx+rw/2,cy:ry+rh/2,ux,uy,px:-uy,py:ux,R:(vert?rh:rw)/2+.5,v,loose:0,t0:t+dl,hold:dl},g=rnd(-L+1.2,L-1.2);
    for(let o=-L;o<=L;o+=.6){if(Math.abs(o-g)<1.1)continue;const x=F.cx-ux*F.R+F.px*o,y=F.cy-uy*F.R+F.py*o,m=formBug(n,'milli',F,x,y);if(m){m.fo=o;if(li===0)emerge(x,y,m)}}}}
const inRoom=(n,x,y)=>{if(!n||!n.cells)return!isWall(Math.floor(x),Math.floor(y));const k=Math.floor(x)+Math.floor(y)*W;return n.cells.includes(cellOf[k])&&!isWall(Math.floor(x),Math.floor(y))};
function formStep(m,dt){const F=m.form,tau=t-F.t0;let tx,ty,bullet=true,done=false;
  if(t-m.born<F.hold){m.spd=0;return true}
  if(F.type==='ring'){const k=Math.min(1,Math.max(0,tau)/F.dur),r=F.R0*(1-k)+.4,a=m.fa0+F.w*Math.max(0,tau);tx=F.cx+Math.cos(a)*r;ty=F.cy+Math.sin(a)*r;bullet=false;if(k>=1){return formDone(m)}}
  else if(F.type==='ray'||F.type==='pulse'){const r=.8+F.v*Math.max(0,tau),a=F.type==='ray'?F.a:m.fa0;tx=F.cx+Math.cos(a)*r;ty=F.cy+Math.sin(a)*r;done=r>F.R}
  else if(F.type==='sweep'){const d=-F.R+F.v*Math.max(0,tau),w=F.loose?Math.sin(t*2.6+m.ph)*.5*F.loose:0,dd=d+(F.loose?Math.cos(t*2.1+m.ph)*.5*F.loose:0);tx=F.cx+F.ux*dd+F.px*(m.fo+w);ty=F.cy+F.uy*dd+F.py*(m.fo+w);done=d>F.R}
  else if(F.type==='orbit'){if(tau>F.dur){return formDone(m)}const ca=F.a0+F.w*Math.max(0,tau),a=m.fa0+tau*2.2;tx=F.cx+Math.cos(ca)*F.R+Math.cos(a)*m.fr+Math.sin(t*3+m.ph)*.3;ty=F.cy+Math.sin(ca)*F.R+Math.sin(a)*m.fr+Math.cos(t*2.7+m.ph)*.3;bullet=false}
  else if(F.type==='regroup'){/* backing off, then down into the floor */if(t>=m.rgEnd){burrow(m);return true}const v=2.6*dt;tx=m.x+Math.cos(m.rgA)*v;ty=m.y+Math.sin(m.rgA)*v;bullet=false;if(!inRoom(m.nest,tx,ty)||isSolid(Math.floor(tx),Math.floor(ty))){m.rgA+=Math.PI*.5;tx=m.x;ty=m.y}}
  else if(F.type==='pincer'){const k=Math.min(1,Math.max(0,tau)/F.dur),r=F.R0*(1-k)+.5,a=m.fa0+m.side*F.w*Math.max(0,tau);tx=F.cx+Math.cos(a)*r;ty=F.cy+Math.sin(a)*r;bullet=false;if(k>=1){return formDone(m)}}
  else if(F.type==='snake'){if(tau>F.dur){return formDone(m)}bullet=false;const alive=F.bugs.filter(b=>!b.dead&&b.form===F),idx=alive.indexOf(m);
    if(idx===0){if(F.lt!==t){F.lt=t;const want=Math.atan2(P.y-F.hy,P.x-F.hx);let d=want-F.hh;d=Math.atan2(Math.sin(d),Math.cos(d));F.hh+=clamp(d,-2.4*dt,2.4*dt)+Math.sin(t*3)*.6*dt;let nx=F.hx+Math.cos(F.hh)*F.v*dt,ny=F.hy+Math.sin(F.hh)*F.v*dt;if(!inRoom(m.nest,nx,ny)||isSolid(Math.floor(nx),Math.floor(ny))){F.hh+=1.8*dt*8;nx=F.hx;ny=F.hy}F.hx=nx;F.hy=ny;const lp=F.path[F.path.length-1];if(Math.hypot(lp[0]-nx,lp[1]-ny)>.12){F.path.push([nx,ny]);if(F.path.length>400)F.path.shift()}}tx=F.hx;ty=F.hy}
    else{const p=F.path[Math.max(0,F.path.length-1-idx*LINE_GAP_PTS)];tx=p[0];ty=p[1]}}
  else if(F.type==='turn'){if(tau>F.dur){burrow(m);return true}const a=m.fa0+F.w*Math.max(0,tau);tx=F.cx+Math.cos(a)*m.fr;ty=F.cy+Math.sin(a)*m.fr;bullet=false}
  else if(F.type==='box'){const k=Math.min(1,Math.max(0,tau)/F.dur);[tx,ty]=boxPt(F,m.fs,F.S0*(1-k)+(F.Smin??.6));bullet=false;if(k>=1){return formDone(m)}if(m.kind==='helm'){/* the shield faces into the box */const H=[1.571,3.1416,-1.571,0][Math.floor(m.fs)%4];const ex=tx-m.x,ey=ty-m.y,e=Math.hypot(ex,ey),mv=Math.min(e,9*nestK(m.nest,NEST_SPD)*dt);if(e>.001){m.x+=ex/e*mv;m.y+=ey/e*mv}m.h=H;m.spd=mv/dt;m.step+=mv*10;m.vx=m.vy=0;return true}}
  else if(F.type==='clock'){if(tau>F.dur){burrow(m);return true}const a=F.a0+F.w*Math.max(0,tau);tx=F.cx+Math.cos(a)*m.fr;ty=F.cy+Math.sin(a)*m.fr;bullet=false}
  else if(F.type==='vortex'){const k=Math.min(1,Math.max(0,tau)/F.dur),r=m.fr*(1-.35*k),a=m.fa0+m.fw*Math.max(0,tau);tx=F.cx+Math.cos(a)*r;ty=F.cy+Math.sin(a)*r;bullet=false;if(k>=1){return formDone(m)}}
  else if(F.type==='lunge'){if(tau<F.wait){m.spd=0;m.x+=Math.sin(t*40)*.01;return true}const d=(tau-F.wait)*F.v;tx=F.sx+F.ux*d;ty=F.sy+F.uy*d;done=d>F.R}
  if(done){burrow(m);return true}
  if(!inRoom(m.nest,tx,ty)){if(bullet&&F.type!=='sweep'){burrow(m);return true}/* a shape that runs into the room's walls flattens against them */const k=.5;let bx=m.x,by=m.y;for(let q=1;q<=4;q++){const x=m.x+(tx-m.x)*q/4,y=m.y+(ty-m.y)*q/4;if(inRoom(m.nest,x,y)){bx=x;by=y}else break}if(!inRoom(m.nest,tx,m.y)){tx=bx}if(!inRoom(m.nest,m.x,ty)){ty=by}if(!inRoom(m.nest,tx,ty)){tx=bx;ty=by}}
  const ex=tx-m.x,ey=ty-m.y,e=Math.hypot(ex,ey),mv=Math.min(e,(F.type==='lunge'?14:9)*nestK(m.nest,NEST_SPD)*dt);if(e>.001){m.x+=ex/e*mv;m.y+=ey/e*mv;m.h=Math.atan2(ey,ex)}trailStep(m);m.vx=ex/Math.max(dt,1e-3);m.vy=ey/Math.max(dt,1e-3);m.spd=mv/Math.max(dt,1e-3);m.step+=mv*12;
  {const fi=fidx(m.x,m.y);if(fi>=0&&fire[fi]>0){killMite(m);return true}}
  if(F.type!=='regroup'&&Math.hypot(P.x-m.x,P.y-m.y)<m.r+.3&&P.inv<=0&&introT<=0){if(bullet){hurtPlayer(1,m);burst(m.x,m.y,5,'#3a3028',2);m.dead=true}else{chip(m,dt*3.5);if(m.biteT==null||t-m.biteT>1.2){m.biteT=t;hurtPlayer(1,m)}}}
  return true}

const RAMP=[{b:18,k:.62,cap:120},{b:22,k:1.2,cap:180},{b:27,k:1.7,cap:250}];/* three zones before the boss; long fights (3 to 4.5 min of beats), each zone longer than the last, so a kill streak can build *//* later zones grow mostly through more beats */
function rampScript(n,MT){/* the swarm test fights the nest you picked (SWARMZ: 0, 1 or 2) */const z=Math.min(RAMP.length-1,SWR&&window.SWARMZ!=null?+window.SWARMZ:nests.filter(q=>q.state==='dead'&&!q.bossOnly&&!q.isQueen).length),r=RAMP[z],mid=[];while(mid.length<r.b-2){const pool=MT.slice().sort(()=>Math.random()-.5);for(const m of pool)if(mid.length<r.b-2&&mid[mid.length-1]!==m)mid.push(m)}
  n.script=['arc'];n.wk=r.k;n.cap=r.cap;n.rampZ=z;arcInit(n,z)}
const zoneW=n=>n.arc?1:CARTM&&n.wk&&n.script?n.script.length-3:ZONE_WAVES;// the beat after which a zone can close once its bugs are dead
function cartOff(){CART=null;GATE=null;cartMenuOn=false;const m=document.getElementById('cartMenu');if(m)m.hidden=true;const b=document.getElementById('cartBtn');if(b)b.hidden=true;cartTick.nb=false}
const FHEAT=()=>CARTM&&UP.dmg?1.5:1;
function keyDrop(x,y){drops.push({x,y,kind:'key',v:1,life:1e9,mat:1,ph:0})}
