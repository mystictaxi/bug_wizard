// ---- death: he falls to his knees, the bugs pile over him, fade to black, and he wakes at his magic candle, or where the map began (cndWake, candle.js).
// The zone you died in resets; the boss resets fully ----
let deathT=0,deathDone=false;
const DIE_T=3.6;/* on his knees (.45 s), the bugs pile over him, black by 2.4 s; then the wake and a 1.2 s fade back */
// in an active swarm? (standing in a woken zone's room). The boss is not a swarm death: it resets fully and you wake at the cart, so a retry costs time, not the bank
function swarmAt(){for(const n of nests){if(n.state!=='active'||n.bossOnly)continue;if(nestIn(n,P.x,P.y))return{n}}return null}
/* no score: death shows no kill count */function deathScore(){}
function cartDeath(){if(deathT>0)return true;P.deaths=(P.deaths||0)+1;/* camp mode: death takes your upgrades for good (no pack to go back for) */deathScore();let mp=0;stkReset();const sw=swarmAt();P.dieSw=sw;P.dieA=0;P.sayDie=mp;deathT=DIE_T;deathDone=false;introT=DIE_T;P.vx=P.vy=0;burnHeld=false;if(flameG)flameG.gain.value=0;if(rollG)rollG.gain.value=0;sfx('hurt');
  const pk={c:P.carry?P.carry.c:0,s:P.carry?P.carry.s:0};P.carry={c:0,s:0};
  const nb=sw&&NESTB(sw.n);/* a nest-room death (design bible: Nest rooms): the pack drops where you fell, you wake at the cart */if(sw)sw.pack=nb?{c:0,s:0}:pk;/* the swarm takes what you carry into the nest */if((!sw||nb)&&pk.c+pk.s>0){drops.push({x:P.x,y:P.y,kind:'pack',c:pk.c,s:pk.s,v:1,life:1e9,mat:1,ph:0});P.sayDie=1}
  if(P.part){drops.push({x:P.x+.4,y:P.y,kind:'part',part:P.part,v:1,life:1e9,mat:1,ph:0});P.part=null}
  cartLetGo();return true}
function deathTick(dt){if(deathT<=0)return;deathT-=dt;const el=DIE_T-deathT,k=deathT>1.2?Math.max(0,Math.min(1,(el-1.1)/(DIE_T-2.3))):deathT/1.2;if(!deathDone)P.dieA=el;const f=document.getElementById('cartFade');if(f)f.style.opacity=Math.max(0,Math.min(1,k)).toFixed(3);
  if(deathT<=1.2&&!deathDone){deathDone=true;P.dieA=null;const sw=P.dieSw;P.dieSw=null;
    for(const n of nests){if(n.state!=='active'||n.bossOnly)continue;const pn=nestIn(n,P.x,P.y);if(!pn&&n.script&&n.awayT<1)continue;
      if(!pn&&!(n.script&&n.bi>0))continue;n.script=null;n.ev=[];n.waveN=0;n.qt=0;n.zt=0;n.queue=0;n.cleanup=false;n.bi=0;n.burst=0;for(const m of mites)if(m.nest===n)m.dead=true;for(const f2 of foes)if(f2.nest===n)f2.dead=true;for(const b of beetles)if(b.nest===n)b.dead=true;cents=cents.filter(c=>c.nest!==n)}
    if(BF&&BF.n&&BF.n.state!=='dead'&&(BF.state!=='quiet'||BF.sealed))bossReset();
    if(cndOn()){/* a swarm he fell in, and the editor's swarm nests, go quiet again; he wakes at his candle (candle.js) */for(const n of nests)if(n.state==='active'&&!n.bossOnly&&(n.sw||nestIn(n,P.x,P.y)))restNest(n);cndWake();return}
    if(sw)swarmLoss(sw);
    const c=CART;let x=SCX,y=SCY;if(!SUPOFF&&!isSolid(Math.floor(SX+2.5),Math.floor(SY+1.5))){x=SX+2.5;y=SY+1.5}/* camp mode: you wake by your bedroll */if(c&&c.state==='ok'){const[dx,dy]=cartHv(c.d??c.f*2);x=c.x-dx*CART_DH*1.4;y=c.y-dy*CART_DH*1.4;if(isSolid(Math.floor(x),Math.floor(y))){const s=cartSpot(c.x,c.y+1.2,1);x=s[0];y=s[1]}}
    P.x=x;P.y=y;P.vx=P.vy=0;camX=P.x;camY=P.y;P.hp=P.max;P.mana=100;P.inv=3;P.webbed=0;P.slowT=0;P.snare=0;P.glue=0;P.glueT=0;P.stagger=0;P.grabbed=null;P.fly=null;P.slide=0;P.heat=0;P.shield=0;
    for(const m of mites)if(!m.dead&&Math.hypot(m.x-P.x,m.y-P.y)<5&&!m.thief)m.dead=true;fieldDirty=true;updBtns()}
  if(deathT<=0){deathT=0;const f=document.getElementById('cartFade');if(f)f.style.opacity='0';P.sayDie=0;}}
// a swarm death: the swarm withdraws and the crack goes quiet (the zone's script resets) until you come back within a few tiles of it; your pack and everything
// banked in the cart go to that nest (the cart stays where it is, intact and empty).
// Win the zone without dying to get it back; die to it again first and what it took before is gone for good.
function swarmLoss(sw){const n=sw.n;if(NESTB(n)){restNest(n);return}if(n.dlost)n.stash=null;n.dlost=1;n.stash=n.stash||{c:0,s:0};n.stash.c+=sw.pack.c;n.stash.s+=sw.pack.s;
  if(CART&&CART.state==='ok'){n.stash.c+=CART.bank.c;n.stash.s+=CART.bank.s;CART.bank={c:0,s:0}}restNest(n)}
function restNest(n){n.state='dormant';if(NESTB(n)){n.hp=n.max;n.webbed=0;chokeOpen(n)}n.rearm=1;n.covered=false;n.pendingReveal=false;n.wakeAt=null;n.burst=0;n.script=null;n.ev=[];n.waveN=0;n.bi=0;n.cleanup=false;n.scoutT=rnd(8,14)}// quiet: no scouts; wakes when you step back near it
/* the rooms (cells) that hold a nest: spiders keep out */
function nestRoomSet(){const s=new Set();if(nests&&cellOf)for(const n of nests){const c=cellOf[Math.floor(n.fx)+Math.floor(n.fy)*W];if(c!=null&&c>=0)s.add(c)}return s}
// the boss resets fully: the hall as it was (tables, chandeliers, sacs, fires out), the centipede back underground
let BSNAP=null;const BS_ARR=()=>({solid,furn,fdir,fburn,fheat,blockOf,fire,ign,fireKind,sticky,slick,acid,gas,webT,webB,webH});
function bossSnap(){if(!BF||!BF.g)return;const g=BF.g,x0=g.x-1,y0=g.y-1,x1=g.x+g.w+1,y1=g.y+g.h+1,A=BS_ARR(),arr={};for(const k in A){const a=A[k];if(!a||a.length!==N)continue;const o=[];for(let y=y0;y<y1;y++)o.push(a.slice(x0+y*W,x1+y*W));arr[k]=o}
  const n=BF.n,ns={};for(const k in n){const v=n[k];if(v==null||typeof v!=='object'||Array.isArray(v)&&v.length<64)ns[k]=Array.isArray(v)?v.slice():v}BSNAP={x0,y0,x1,y1,arr,ns}}
function bossReset(){if(!BSNAP||!BF)return;const{x0,y0,x1,y1,arr,ns}=BSNAP,A=BS_ARR();for(const k in arr){const a=A[k];if(!a)continue;arr[k].forEach((row,i)=>a.set(row,x0+(y0+i)*W))}
  const n=BF.n;for(const m of mites)if(m.nest===n||(m.x>=x0&&m.x<x1&&m.y>=y0&&m.y<y1))m.dead=true;cents=cents.filter(c=>c.nest!==n&&!c.queen);foes=foes.filter(f=>f.nest!==n);beetles=beetles.filter(b=>b.nest!==n);
  for(const k in n)if(!(k in ns)&&(n[k]==null||typeof n[k]!=='object'))delete n[k];Object.assign(n,ns);
  BF=bfInit();if(BF){BF.open=true;bfDoors(true,true)}debris=[];fieldDirty=true}

