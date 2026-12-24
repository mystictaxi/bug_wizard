// the swarm ramps by zones cleared, not by wing or time: the first zone you open is about a third of the old swarm, the fourth about triple it,
// spread over more and bigger beats; the on-screen cap rises only a little
const RAMP_=0;
// ===== zone arc (design bible: Infestation zones): each zone opens in a messy flood of bugs out of the nest, then the swarm
// forms up wave by wave until the last part is a dance on the drum. Every shape comes out of the nest and down the room (nest-lane.js):
// gaps to slip into, divers on the beat. A shape holds for a beat on its row, so it reads before it moves.
/* a nest's waves: each one the drum is faster, the bugs quicker and more of them (millipedes, mostly) */
/* the combat music speeds up with the nest's waves, like its drum */const MUS_K=[1,1.1,1.22,1.36],musK=()=>{const n=nests.find(q=>NESTB(q)&&q.state==='active'&&q.arc&&!q.arc.done);return n&&t-(n.wakeAt??-1e9)>=FLOOD_T?MUS_K[Math.min(3,n.arc.ph)]:1};
const NEST_PER=[.6,.5,.4,.31],NEST_SPD=[.9,1,1.1,1.2],NEST_CNT=[.75,.85,.95,1.05],nestK=(n,T)=>n&&n.arc&&NESTB(n)?T[Math.min(3,n.arc.ph)]:1;
const ARC_WANT=[1,.5,.25,.12];
function arcInit(n,z){n.arc={z,beat:-1,nb:0,ph:0,emit:[]/* streams (arcSpray) */,due:[]/* bugs still to come out (laneSend) */,gapA:Math.random()*6.283,per:NEST_PER[0]}}
const arcWantK=n=>n.arc?ARC_WANT[Math.min(3,n.arc.ph)]:1;
function arcTick(n,dt){const A=n.arc;/* the nest's life drives the arc: chaos, forming, patterns, then the dance as it burns down (never back) */
  while(n.zt>=A.nb&&!A.done){A.beat++;const hp=t-(n.wakeAt??-1e9)<FLOOD_T?0:Math.max(1,nestHpPh(n));if(hp>A.ph||A.pst==null){A.ph=Math.max(A.ph,hp);A.pst=A.beat}const ph=A.ph;A.per=NEST_PER[ph]*(1-.04*A.z);A.nb+=A.per;A.bt=t;EVNEST=n;arcBeat(n,A,A.beat-A.pst,ph);EVNEST=null}
  laneTick(n,A,dt)}
function arcBeat(n,A,lb,ph){
  // the drum: a slow heartbeat through the chaos, every beat after; the dance adds an off-beat tick
  if(ph===0?lb%2===0:true)sfx(lb%4===0?'drum':'drum2');if(ph===3&&lb%2===1)sfx('tick');if(lb===0&&ph===3)sfx('rumble');
  if(ph===0)return;/* the flood: no shapes yet, just the swarm pouring out (nestFlood) */
  if(lb===0&&!n.regrouped){n.regrouped=1;nestRegroup(n)}
  nestProc(n,A,lb,ph,Math.max(.8,n.wk||1))}
/* ---- procedural nests (Dec 5) ----
   Each level has its own nest setup (NP_LEVELS: its shapes by tier, its nest-1 beat template, packs, wave-3 dances, rhino beetles); every level then runs the same formula over it. Within a level every nest runs one script: nest 1's, ramped. Nest 1's three waves are beat templates (NPL().tpl: cycle length, shape slots, pack slots) with nest 1's own shapes in the slots.
   Nest z starts from nest z-1's slots and swaps a share of them (NP_NEW, per wave) for shapes of tier z, the tier it unlocks (NPL().shapes .t); past the last tier it draws from every tier.
   Each new slot rotates through its tier's shapes from cycle to cycle, so a wave repeats its rhythm but not its exact shapes. The swap is seeded by the nest's number, so a nest plays the same each run.
   Room-filling shapes (.area) never overlap: one due while another is out becomes a closing shape of the highest tier open instead.
   Ramps with z: tempo (A.per in arcInit), pack sizes and kinds (NPL().packs), the wave-3 opening dance (NPL().dance), rhino beetles (.beetle). New nests just add a tier of shapes or bump these. */
const NP_LEVELS={1:{/* level 1, the castle ground floor */
 shapes:{/* all of them come out of the nest and down the room (src/zones/nest-lane.js) */
  row:{t:0,go:(n,k,A)=>formRow(n,k)},
  fan:{t:0,go:(n,k,A)=>formFan(n,k,A)},
  clump:{t:0,go:(n,k,A)=>formClump(n,k)},
  spray:{t:0,go:(n,k,A,cy)=>arcSpray(n,2,1.5*(cy%2?-1:1),6*A.per,A.per/2.5)},
  dive:{t:0,go:(n,k,A)=>formDive(n,2,A.per)},/* aimed dashes: 2 bugs in every nest (more is a wall of hits) */
  snake:{t:1,go:(n,k,A,cy)=>formSnake(n,k,cy%2?-1:1)},
  pincer:{t:1,go:(n,k,A)=>formPincer(n,k,A.per)},
  vee:{t:1,go:(n,k,A)=>formVee(n,k)},
  slant:{t:1,go:(n,k,A,cy)=>formSlant(n,k,cy%2?-1:1)},
  march:{t:2,area:1,go:(n,k,A)=>formMarch(n,k,A.ph>=3?5:4)},
  wiper:{t:2,area:1,go:(n,k,A,cy)=>formWiper(n,k,A.per,cy%2?-1:1)},
  shields:{t:2,area:1,go:(n,k,A)=>formShields(n)},
  checker:{t:2,area:1,go:(n,k,A)=>formChecker(n,k,A.ph>=3?4:3)}},
tpl:{1:{L:12,s:{0:'row',3:'fan',6:'clump',9:'fan',10:'row'},p:{5:1}},
          2:{L:16,s:{0:'row',2:'fan',4:'spray',8:'row',10:'fan',12:'dive',14:'dive'},p:{6:2}},
          3:{L:8,s:{0:'row',2:'fan',3:'dive',6:'fan'},p:{5:1},pEvery:3}},
packs:[['ram'],['ram'],['ram','helm']],/* pack kinds by tier (nest 1's rammers come out as millipedes: spawnSmall) */
 dance:[(n,A)=>arcSpray(n,2,1.3,400*A.per,A.per/1.4),(n,A)=>arcSpray(n,3,1.1,400*A.per,A.per/1.4)],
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
  const before=mites.length;NPL().shapes[key].go(n,k,A,cy);const cls=NPL().shapes[key].area?'area':NPL().shapes[key].t>0?'heavy':0;if(cls)for(let q=before;q<mites.length;q++){const m=mites[q];if(m.form)m.form.np=cls}}
/* the ram bug: closes in, rears for RAM_WIND s (a lane shows where it will go), then butts straight through: little damage, but it knocks you RAM_KNOCK/8 tiles; a short rest after */
const RAM_MAX=2,RAM_R=5.5,RAM_WIND=.5,RAM_V=13,RAM_LEN=7.5,RAM_REST=1.1,RAM_KNOCK=28,RAM_DMG=.5;
function ramClear(x,y,ux,uy,L){for(let d=.5;d<=L;d+=.5)if(isSolid(Math.floor(x+ux*d),Math.floor(y+uy*d)))return false;return true}
/* the helm bug: a heavy iron-dark helm over its head and shoulders that flame can't get through. It turns to keep the helm on you (HELM_TURN rad/s), so you circle it and burn it from the side or behind */
const HELM_TURN=1.7,HELM_FRONT=.35,HELM_LOOSE=3;/* at most this many loose (not in a formation) helm bugs alive: a pack tops up to it, never past */
function helmPack(n,k){if(NESTB(n)&&!(n.rampZ>=2))return;const N=Math.min(Math.max(1,Math.round(k*nestK(n,NEST_CNT))),HELM_LOOSE-mites.filter(q=>!q.dead&&q.kind==='helm'&&!q.form).length);for(let i=0;i<N;i++){const m=mouthBug(n,'helm');if(m){spreadSpawn(m);m.h=Math.atan2(P.y-m.y,P.x-m.x)}}}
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
/* the hopper (a flea): crouches, then leaps up to FLEA_JUMP tiles at you in one high arc, over anything in the way , and bites where it lands */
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
// ram bugs run out of the nest at you
function ramPack(n,k){if(NESTB(n)&&!(n.rampZ>=1))return;const N=Math.max(1,Math.round(k*nestK(n,NEST_CNT)));for(let i=0;i<N;i++){const m=mouthBug(n,'ram');if(m)spreadSpawn(m)}}
/* a nest set alight: for FLOOD_T seconds the swarm pours out of it and down the room at you (pourBug); then it forms up */
const FLOOD_T=12,FLOOD_K=1.7;
function nestFlood(n,dt){const e=t-n.wakeAt,rate=e<3?18:e<7?10:5;n.bacc=(n.bacc||0)+dt*rate;if(Math.random()<dt*7)sfx('skit');shake=Math.max(shake,e<4?.22:.1);
  while(n.bacc>=1&&n.burst>0){n.bacc--;n.burst--;pourBug(n,Math.random()<.05&&n.rampZ>=1?'ram':pickMix(n.th))}}
/* the flood ends: most of the loose ones back off from you and dig down into the floor where they are, a few at a time over ~1.5 s (never a rush into the heap) */
function nestRegroup(n){const F={type:'regroup',t0:t,hold:0};let k=0;for(const m of mites)if(!m.dead&&m.nest===n&&!m.form&&m.kind!=='ram'&&m.kind!=='flea'&&Math.random()<.7){m.form=F;m.born=t;m.rgA=Math.atan2(m.y-P.y,m.x-P.x)+rnd(-.7,.7);m.rgEnd=t+rnd(.3,1.6);k++}if(k)sfx('skit')}
/* look only: some formation millipedes are drawn as other bugs (mites, big mites, acid, sticky) for variety; their stats and behaviour stay the millipede's */
const SKIN_P=.45,SKINS=['slick'],SKIN_R={slick:.2,big:.3,acid:.2,sticky:.26};
function skinView(m){const v=Object.assign(m._sv||(m._sv={}),m);v._sv=null;v.kind=m.skin==='big'?'slick':m.skin;v.r=SKIN_R[m.skin];return v}
/* formation bugs die in one hit so you can plow through; helm (shield), ram, flea and pill keep their own rules */const ONEHIT_SKIP=new Set(['helm','ram','flea','pill']),oneHit=m=>!!m.form&&!ONEHIT_SKIP.has(m.kind);function formBug(n,kind,F,x,y){if(mites.length>=MAXM||!inRoom(n,x,y))return null;if(F.kind)kind=F.kind;const before=mites.length;spawnSmall(kind,x,y,n);const m=mites[before];if(!m)return null;if(m.kind==='milli'&&Math.random()<SKIN_P){m.skin=SKINS[Math.floor(Math.random()*SKINS.length)]}m.x=x;m.y=y;m.form=F;m.born=t;m.orbit=0;if(m.tr){/* a millipede is drawn along its trail: give it a short straight tail now, so it shows while it holds still */m.h=Math.atan2(P.y-y,P.x-x);const k=(m.segN||7)*3;m.tr=[];for(let q=k;q>=1;q--)m.tr.push([x-Math.cos(m.h)*q*.05,y-Math.sin(m.h)*q*.05])}return m}
// formation movement lays the millipede's trail like walking does (its body is drawn along it)
function trailStep(m){if(!m.tr)return;const lp=m.tr[m.tr.length-1];if(!lp||Math.hypot(lp[0]-m.x,lp[1]-m.y)>.04){m.tr.push([m.x,m.y]);if(m.tr.length>70)m.tr.shift()}}
function burrow(m){m.dead=true;burst(m.x,m.y,4,'#5a4532',2)}
/* bugs never pop in on open floor: the floor breaks open into a hole (holeAt) and each bug climbs out of it (digOut), several from one hole in a queue. While it climbs it does nothing; the part still in the hole is clipped out when it is drawn */
const DIG_OPEN=.35,DIG_V=1.5,HOLE_LIFE=2.6,HOLE_SHUT=.9;
function holeAt(x,y,r){let h=burrows.find(h=>t<h.t1-.6&&Math.hypot(h.x-x,h.y-y)<.75);if(h){h.r=Math.max(h.r,r);h.t1=Math.max(h.t1,t+HOLE_LIFE);return h}
  h={x,y,r,t0:t,t1:t+HOLE_LIFE,next:t+DIG_OPEN,seed:(Math.random()*997)|0};burrows.push(h);burst(x,y,5,'#4a3a2a',2);for(let q=0;q<3;q++){const a=Math.random()*6.283;debris.push({x:x+Math.cos(a)*r*.6,y:y+Math.sin(a)*r*.6,vx:Math.cos(a)*rnd(.8,2),vy:Math.sin(a)*rnd(.8,2),z:rnd(.05,.3),vz:rnd(1.5,3.2),life:rnd(.4,.7),s:rnd(.05,.09),c:Math.random()<.5?'#3a3046':'#4a3a2a',spin:rnd(0,6)})}if(Math.random()<.3)sfx('skit');return h}
function digOut(m,hx,hy){if(!m)return;const fx=m.x,fy=m.y;let ux=fx-hx,uy=fy-hy,d=Math.hypot(ux,uy);if(d<.05){ux=P.x-hx;uy=P.y-hy;d=Math.hypot(ux,uy)||1}ux/=d;uy/=d;
  const hr=Math.max(.3,m.r*1.5),D=Math.max(d,hr+m.r+.05),ex=hx+ux*D,ey=hy+uy*D,h=holeAt(hx,hy,hr),t0=Math.max(t,h.next);h.next=t0+rnd(.18,.32);
  m.x=h.x;m.y=h.y;m.h=Math.atan2(uy,ux);m.vx=m.vy=0;m.dig={x0:h.x,y0:h.y,x1:h.x+ux*D,y1:h.y+uy*D,t0,t1:t0+D/DIG_V};m.hole=h;if(m.form)m.born=Math.max(m.born,m.dig.t1-.2);
  if(m.tr){const k=(m.segN||7)*3;m.tr=[];for(let q=0;q<k;q++)m.tr.push([h.x,h.y])}h.t1=Math.max(h.t1,m.dig.t1+1.2)}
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
const BEETLE_HP_DROP=3;/* a rhino beetle's small health orbs */
// a nest's room, as its first rectangle
const zoneRect=n=>{if(n.rect)return n.rect;const r=n.cells&&L1R&&L1R.find(q=>q.i===n.cells[0]);return r?r.rects[0]:[n.fx-8,n.fy-8,16,16]};
const inRoom=(n,x,y)=>{if(!n||!n.cells)return!isWall(Math.floor(x),Math.floor(y))&&!(n&&n.rect&&(!nestIn(n,x,y,.5)||solid[Math.floor(x)+Math.floor(y)*W]===11||wetTile(x,y)));const k=Math.floor(x)+Math.floor(y)*W;return n.cells.includes(cellOf[k])&&!isWall(Math.floor(x),Math.floor(y))};
const RAMP=[{b:18,k:.62,cap:120},{b:22,k:1.2,cap:180},{b:27,k:1.7,cap:250}];/* three zones before the boss; long fights (3 to 4.5 min of beats), each zone longer than the last, so a kill streak can build *//* later zones grow mostly through more beats */
function rampScript(n,MT){/* the swarm test fights the nest you picked (SWARMZ: 0, 1 or 2) */const z=SWR&&window.SWARMZ!=null?Math.min(RAMP.length-1,+window.SWARMZ):nestZ(n),r=RAMP[z],mid=[];while(mid.length<r.b-2){const pool=MT.slice().sort(()=>Math.random()-.5);for(const m of pool)if(mid.length<r.b-2&&mid[mid.length-1]!==m)mid.push(m)}
  n.script=['arc'];n.wk=r.k;n.cap=r.cap;n.rampZ=z;arcInit(n,z)}
/* is (x,y) on a nest's ground: its room, or outdoors the floor before it and m tiles round that */
const nestIn=(n,x,y,m=3)=>n.cells?n.cells.includes(cellOf[Math.floor(x)+Math.floor(y)*W]):n.rect?x>=n.rect[0]-m&&x<n.rect[0]+n.rect[2]+m&&y>=n.rect[1]-m&&y<n.rect[1]+n.rect[3]+m:Math.hypot(x-n.fx,y-n.fy)<ZONE_R+5;
/* which fight a nest gives, 0 to 2: an editor nest's own, else one step up for every nest burned */
const nestZ=n=>Math.min(RAMP.length-1,n&&n.sw?n.z||0:nests.filter(q=>q.state==='dead'&&!q.bossOnly&&!q.isQueen).length);
const zoneW=n=>n.arc?1:KEEPM&&n.wk&&n.script?n.script.length-3:ZONE_WAVES;// the beat after which a zone can close once its bugs are dead
/* a new game: nothing carried, nobody dying */
function playReset(){P.key=false;P.deaths=0;deathT=0;P.dieA=null;const f=document.getElementById('blackout');if(f)f.style.opacity='0'}
/* the castle's key: he walks over it */
function keyPick(d){if(state==='play'&&!(deathT>0)&&Math.hypot(d.x-P.x,d.y-P.y)<.7){P.key=true;d.life=0;sfx('clang')}}
function drawKey(d){const u=Math.max(1,Math.round(TS/16)),x=Math.round(X(d.x)),y=Math.round(Y(d.y)),R=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a*u,y+b*u,w*u,h*u)};
  R(-3,0,7,1,'rgba(0,0,0,.4)');R(-3,-3,3,3,'#4a4236');R(-2,-2,1,1,'#14100c');R(0,-2,4,1,'#4a4236');R(3,-2,1,2,'#4a4236');R(1,-1,1,1,'#4a4236')}
function keyDrop(x,y){drops.push({x,y,kind:'key',v:1,life:1e9,ph:0})}
