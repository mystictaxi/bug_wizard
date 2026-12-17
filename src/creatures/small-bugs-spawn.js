// ---------- small bugs ----------
function waveKind(n){const ty=n&&n.wtype;if(ty==='mixed')return Math.random()<.55?specialKind(n.th):'milli';if(ty==='grubs')return Math.random()<.6?(Math.random()<.5?'sticky':'acid'):'milli';return pickMix(n?n.th:THEMES[0])}
function specialKind(T,noMoth){const pool=T.mix.filter(e=>!['slick','big','flea','milli',noMoth?'moth':''].includes(e[0]));if(!pool.length)return'acid';let r=Math.random()*pool.reduce((a,e)=>a+e[1],0);for(const[k,w]of pool){if((r-=w)<=0)return k}return pool[0][0]}
function pickMix(T){if(Math.random()<.82)return'milli';const pool=T.mix.filter(e=>e[0]!=='slick'&&e[0]!=='big'&&e[0]!=='flea'&&e[0]!=='milli');if(!pool.length)return'slick';let r=Math.random()*pool.reduce((a,e)=>a+e[1],0);for(const[k,w]of pool){if((r-=w)<=0)return k}return pool[0][0]}
function spawnSmall(kind,x,y,src){if(mites.length>=MAXM)return;if(!STUDIO&&!spawnSmall.wetOk&&wetTile(x,y))return;/* never in a pond */if(src&&src.fx!=null)src.spawnN=(src.spawnN||0)+1;if(kind==='moth'&&src&&src.th)kind=specialKind(src.th,true);/* ember moths stay out of zone swarms: only strays roam as moths */if(kind==='flea'&&!(STUDIO||NESTB(src)))kind='slick';if(kind==='ram'&&!STUDIO&&mites.filter(q=>!q.dead&&q.kind==='ram').length>=RAM_MAX)kind='milli';if(kind==='flea'&&!spawnSmall.inner&&!STUDIO&&!NESTB(src)){spawnSmall.inner=1;const n=5+Math.floor(Math.random()*5);for(let q=0;q<n;q++)spawnSmall('flea',x+rnd(-.5,.5),y+rnd(-.5,.5),src);spawnSmall.inner=0;return}{const zz=NESTB(src)?(src.rampZ??nests.filter(q=>q.state==='dead'&&!q.bossOnly&&!q.isQueen).length):9;if((kind==='ram'||kind==='flea')&&zz<1||kind==='helm'&&zz<2)kind='milli'}/* the first nest has no rammers or hoppers (new in the second); helm bugs are new in the third *//* the first nest has no rammers or hoppers: they are new in the second */const big=kind==='big',gm=kind==='gmilli',k=big?'slick':gm?'milli':kind;
  const m={kind:k,x:x+rnd(-.3,.3),y:y+rnd(-.3,.3),vx:0,vy:0,sp:rnd(1.5,2.8),hp:1,r:.2,orbit:Math.random()<.25?(Math.random()<.5?1:-1):0,ph:rnd(0,6.28),h:rnd(0,6.28),step:0,spd:0};
  if(big){m.sp=rnd(1.1,1.5);m.hp=2.5;m.r=.3}
  if(k==='flea'){m.hp=1.5;m.r=.25;m.hopT=rnd(.3,.9);m.hz=0}
  if(k==='ram'){m.sp=rnd(1.5,1.9);m.hp=5;m.r=.3;m.rs='stalk';m.rT=rnd(.4,1.2)}
  if(k==='sticky'){m.sp=rnd(1,1.5);m.hp=2;m.r=.26}
  if(k==='helm'){m.sp=rnd(1.3,1.6);m.hp=7;m.r=.32;m.h=Math.atan2(P.y-m.y,P.x-m.x)}
  if(k==='acid'){m.sp=rnd(2,2.5);m.hp=1.5}
  if(k==='moth'){m.sp=rnd(2.3,2.9);m.hp=1;m.r=.2;m.fly=true}
  if(k==='flea'){m.sp=rnd(1.2,1.6);m.hp=.35;m.r=.1;m.hopT=rnd(0,.5);m.hz=0}
  if(k==='slug'){m.sp=rnd(.8,1.1);m.hp=4;m.r=.3;m.trailT=0}
  if(k==='milli'){m.sp=rnd(1.6,2.1);m.hp=4;m.r=.12;m.tr=[];m.segN=6+Math.floor(Math.random()*3);m.sw=Math.random()<.8?1:-1;if(gm)gmilliMake(m)}
  if(k==='ghop'){m.sp=GHOP.WALK;m.hp=GHOP.HP;m.r=GHOP.R;m.hz=0;m.calm=1;if(Math.random()<GHOP.KID){m.small=1;m.hp=1;m.r=GHOP.R*.65}}
  if(k==='pill'){m.sp=rnd(1.3,1.7);m.hp=4;m.r=.27;m.ball=0;m.curlCd=0;m.combo=0}
  m.sp*=.6;pushSolidM(m,m.r);m.nest=src||null;mites.push(m)}
function addSplat(x,y,r){const sat=[];const n=2+Math.floor(Math.random()*3);for(let q=0;q<n;q++)sat.push([Math.random()*6.283,rnd(1,1.9),rnd(.12,.3),rnd(1.4,2.6)]);splats.push({x,y,r,life:16,max:16,sat});if(splats.length>140)splats.splice(0,splats.length-140)}
function splatter(x,y,size,dir){addSplat(x,y,.18+size*.2);paint(slick,x,y,.12*size,0);const n=size<.5?0:Math.min(6,Math.round(1+size*3));for(let q=0;q<n;q++){const a=(dir!=null&&Math.random()<.6?dir+Math.PI+rnd(-.9,.9):Math.random()*6.283),v=rnd(1.2,3.6)*(.7+size*.3);gobs.push({x,y,z:.1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rnd(1.5,3.8),r:rnd(.035,.07)*(.8+size*.4)})}}
