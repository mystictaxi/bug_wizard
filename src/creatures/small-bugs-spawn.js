// ---------- small bugs ----------
function waveKind(n){const ty=n&&n.wtype;if(ty==='mixed')return Math.random()<.55?specialKind(n.th):'milli';if(ty==='grubs')return Math.random()<.6?(Math.random()<.5?'sticky':'acid'):'milli';return pickMix(n?n.th:THEMES[0])}
function specialKind(T,noMoth){const pool=T.mix.filter(e=>!['slick','big','flea','milli',noMoth?'moth':''].includes(e[0]));if(!pool.length)return'acid';let r=Math.random()*pool.reduce((a,e)=>a+e[1],0);for(const[k,w]of pool){if((r-=w)<=0)return k}return pool[0][0]}
function pickMix(T){if(Math.random()<.82)return'milli';const pool=T.mix.filter(e=>e[0]!=='slick'&&e[0]!=='big'&&e[0]!=='flea'&&e[0]!=='milli');if(!pool.length)return'slick';let r=Math.random()*pool.reduce((a,e)=>a+e[1],0);for(const[k,w]of pool){if((r-=w)<=0)return k}return pool[0][0]}
/* a small bug's speed (a random pick in its range), life and size from data/creatures.json (mites) */
/* a creature's body radius as drawn (tiles): what other creatures and he keep off; r is the small core for walls and shots */
function mBody(m){return m.giant?GMIL.HEAD:m.br||m.r}
function bugStat(m,k){const S=CR.mites[k];if(S.sp)m.sp=rnd(S.sp[0],S.sp[1]);if(S.hp!=null)m.hp=S.hp;if(S.r!=null)m.r=S.r}
/* a new bug never lands on one already there: if its spot is taken, it takes the nearest free spot round it (not in rock or water, and in its nest's room), so a pack or a nest's spawns fan out instead of stacking */
function spreadSpawn(m){if(STUDIO||m.fly)return;const taken=(x,y)=>{for(const o of mites)if(o!==m&&!o.dead&&!o.fly&&Math.hypot(o.x-x,o.y-y)<(m.r+o.r)*1.1)return true;return false};if(!taken(m.x,m.y))return;const x0=m.x,y0=m.y;for(let k=0;k<20;k++){const a=Math.random()*6.283,d=.3+k*.07,x=x0+Math.cos(a)*d,y=y0+Math.sin(a)*d;if(isSolid(Math.floor(x),Math.floor(y))||wetTile(x,y)||m.nest&&m.nest.fx!=null&&typeof inRoom==='function'&&!inRoom(m.nest,x,y)||taken(x,y))continue;m.x=x;m.y=y;return}}
function spawnSmall(kind,x,y,src){if(mites.length>=MAXM)return;if(CUT(kind)){kind=CUT_TO[kind];if(!kind)return}if(!STUDIO&&!spawnSmall.wetOk&&wetTile(x,y))return;/* never in a pond */if(src&&src.fx!=null)src.spawnN=(src.spawnN||0)+1;if(kind==='moth'&&src&&src.th)kind=specialKind(src.th,true);/* ember moths stay out of zone swarms: only strays roam as moths */if(kind==='flea'&&!(STUDIO||NESTB(src)))kind='slick';if(kind==='ram'&&!STUDIO&&mites.filter(q=>!q.dead&&q.kind==='ram').length>=RAM_MAX)kind='milli';if(kind==='flea'&&!spawnSmall.inner&&!STUDIO&&!NESTB(src)){spawnSmall.inner=1;const n=5+Math.floor(Math.random()*5);for(let q=0;q<n;q++)spawnSmall('flea',x+rnd(-.5,.5),y+rnd(-.5,.5),src);spawnSmall.inner=0;return}{const zz=NESTB(src)?(src.rampZ??nestZ(src)):9;if((kind==='ram'||kind==='flea')&&zz<1||kind==='helm'&&zz<2)kind='milli'}/* the first nest has no rammers or hoppers (new in the second); helm bugs are new in the third *//* the first nest has no rammers or hoppers: they are new in the second */const big=kind==='big',gm=kind==='gmilli',k=big?'slick':gm?'milli':kind;
  const m={kind:k,mid:kind/* which it is in the arena's list (monster-edits.js) */,x:x+rnd(-.3,.3),y:y+rnd(-.3,.3),vx:0,vy:0,sp:rnd(CR.mites.mite.sp[0],CR.mites.mite.sp[1]),hp:CR.mites.mite.hp,r:CR.mites.mite.r,orbit:Math.random()<.25?(Math.random()<.5?1:-1):0,ph:rnd(0,6.28),h:rnd(0,6.28),step:0,spd:0};
  if(big)bugStat(m,'big')
  if(k==='flea'){m.hp=1.5;m.r=.25;m.hopT=rnd(.3,.9);m.hz=0}
  if(k==='ram'){bugStat(m,k);m.rs='stalk';m.rT=rnd(.4,1.2)}
  if(k==='sticky')bugStat(m,k)
  if(k==='helm'){bugStat(m,k);m.h=Math.atan2(P.y-m.y,P.x-m.x)}
  if(k==='acid')bugStat(m,k)
  if(k==='moth'){bugStat(m,k);m.fly=true}
  if(k==='flea'){bugStat(m,k);m.hopT=rnd(0,.5);m.hz=0}
  if(k==='slug'){bugStat(m,k);m.trailT=0}
  if(k==='milli'){bugStat(m,k);m.tr=[];m.segN=6+Math.floor(Math.random()*3);m.sw=Math.random()<.8?1:-1;if(gm)gmilliMake(m);milliBody(m)}
  {const B=kindP(k);if(B&&B.spawn)B.spawn(m)}/* its own stats (the creature hooks) */
  if(k==='pill'){m.sp=rnd(1.3,1.7);m.hp=4;m.r=.27;m.ball=0;m.curlCd=0;m.combo=0}
  {const B=CR.mites.body;m.br=B[k]??B[m.kind]??m.r}/* its body as drawn: the room it keeps (crowd.js) */
  m.sp*=.6;pushSolidM(m,m.r);m.nest=src||null;spreadSpawn(m);mites.push(m)}
function addSplat(x,y,r){const sat=[];const n=2+Math.floor(Math.random()*3);for(let q=0;q<n;q++)sat.push([Math.random()*6.283,rnd(1,1.9),rnd(.12,.3),rnd(1.4,2.6)]);splats.push({x,y,r,life:16,max:16,sat});if(splats.length>140)splats.splice(0,splats.length-140)}
function splatter(x,y,size,dir){addSplat(x,y,.18+size*.2);paint(slick,x,y,.12*size,0);const n=size<.5?0:Math.min(6,Math.round(1+size*3));for(let q=0;q<n;q++){const a=(dir!=null&&Math.random()<.6?dir+Math.PI+rnd(-.9,.9):Math.random()*6.283),v=rnd(1.2,3.6)*(.7+size*.3);gobs.push({x,y,z:.1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rnd(1.5,3.8),r:rnd(.035,.07)*(.8+size*.4)})}}

/* a millipede spawns with its whole body laid out behind the head, along the clearest direction, so it never grows in a segment at a time */
function milliBody(m){const n=(m.segN||7)*3,sg=.06*(m.sc||1);let best=0,bd=-1;for(let a=0;a<8;a++){const h=Math.random()*6.283;let free=0;for(let q=1;q<=n;q++){const x=m.x-Math.cos(h)*q*sg,y=m.y-Math.sin(h)*q*sg;if(isSolid(Math.floor(x),Math.floor(y)))break;free=q}if(free>bd){bd=free;best=h;if(free>=n)break}}
m.tr=[];for(let q=bd;q>=1;q--)m.tr.push([m.x-Math.cos(best)*q*sg,m.y-Math.sin(best)*q*sg])}
