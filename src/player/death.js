// ---- death: he falls to his knees, the bugs pile over him, fade to black, and he wakes at his magic candle, or where the map began (cndWake, candle.js).
// The zone you died in resets; the boss resets fully ----
let deathT=0,deathDone=false;
const DIE_T=3.6;/* on his knees (.45 s), the bugs pile over him, black by 2.4 s; then the wake and a 1.2 s fade back */
// in an active swarm? (standing in a woken zone's room)
function swarmAt(){for(const n of nests){if(n.state!=='active'||n.bossOnly)continue;if(nestIn(n,P.x,P.y))return{n}}return null}
function deathTick(dt){if(deathT<=0)return;deathT-=dt;const el=DIE_T-deathT,k=deathT>1.2?Math.max(0,Math.min(1,(el-1.1)/(DIE_T-2.3))):deathT/1.2;if(!deathDone)P.dieA=el;const f=document.getElementById('blackout');if(f)f.style.opacity=Math.max(0,Math.min(1,k)).toFixed(3);
  if(deathT<=1.2&&!deathDone){deathDone=true;P.dieA=null;
    for(const n of nests){if(n.state!=='active'||n.bossOnly)continue;const pn=nestIn(n,P.x,P.y);if(!pn&&n.script&&n.awayT<1)continue;
      if(!pn&&!(n.script&&n.bi>0))continue;n.script=null;n.ev=[];n.waveN=0;n.qt=0;n.zt=0;n.queue=0;n.cleanup=false;n.bi=0;n.burst=0;for(const m of mites)if(m.nest===n)m.dead=true;for(const f2 of foes)if(f2.nest===n)f2.dead=true;for(const b of beetles)if(b.nest===n)b.dead=true;cents=cents.filter(c=>c.nest!==n)}
    if(BF&&BF.n&&BF.n.state!=='dead'&&(BF.state!=='quiet'||BF.sealed))bossReset();
    /* a swarm he fell in, and the editor's swarm nests, go quiet again; he wakes at his candle (candle.js) */for(const n of nests)if(n.state==='active'&&!n.bossOnly&&(n.sw||nestIn(n,P.x,P.y)))restNest(n);cndWake();return}
  if(deathT<=0){deathT=0;const f=document.getElementById('blackout');if(f)f.style.opacity='0';}}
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

