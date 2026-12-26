// WANDERING: what a creature does when it is left alone, on every map. Three settings, {m, p, w}: how much it moves, how fast, and the way it goes.
// Every kind starts with its own (data/creatures.json, wander: the ways, and which kind has which); one changed in the monster maker or on a
// finished creature's Edit page (src/modes/arena.js) carries its own as def.wan, or as its edit's wan. How far it goes is its territory (territory.js).
//   wanOf(e) its settings now     wanStep(e,S,dt,key) one step of it: turns its heading (e[key]) and gives back how fast it goes, a share of its own speed (0: it stands)
const WAN={
  m:{still:'stays put',rest:'rests a lot',some:'moves and rests',always:'never stops'},
  p:{slow:'slow',norm:'normal',quick:'quick'},
  w:{short:'short turns',long:'long winding curves',patrol:'back and forth',dart:'hovers, then darts'},
  pace:{slow:.4,norm:.65,quick:1},stand:{rest:[3,7],some:[.8,2.6]}/* s */,hang:{rest:[2,5],some:[.25,1.3],always:[.15,.4]}/* s, between darts */,
  go:{short:[.8,2],long:[5,10],dart:[.25,.5]}/* s at a time */,dart:3/* times its pace */,bend:.5,wave:.9/* a long curve: how hard it bends and how soon it bends back, by the tile */,turn:2.5/* radians a second, the most on a long curve */,
  feel:.7/* tiles past its body it looks ahead */,line:[1.5,6]/* a patrol: tiles to each side of its spot */};
const WANK=CR.wander,wanList=L=>({m:L[0],p:L[1],w:L[2]}),WAN_PRE={};for(const k in WANK.ways)WAN_PRE[k]=wanList(WANK.ways[k]);
const wanSame=(a,b)=>a.m===b.m&&a.p===b.p&&a.w===b.w;
function wanRead(o){return o&&Object.hasOwn(WAN.m,o.m)&&Object.hasOwn(WAN.p,o.p)&&Object.hasOwn(WAN.w,o.w)?{m:o.m,p:o.p,w:o.w}:null}
/* the way a kind of the game's own starts with, and one made in the monster maker: by what it is */
const wanKind=id=>WAN_PRE[WANK.kinds[id]]||WAN_PRE.bug;
const wanBorn=d=>WAN_PRE[d.snake&&!limbHas(d,'legs')?'snake':protoWay(d)==='fly'?'flyer':'walker'];
const wanOf=e=>e.def?e.def.wan||wanBorn(e.def):e.mon&&e.mon.wan||wanKind(monId(e));
/* nothing it would walk into a little way ahead */
function wanClear(e,a){const r=(e.r||.4)+WAN.feel,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;return!isSolid(Math.floor(x),Math.floor(y))&&!wetTile(x,y)&&!sancAt(x,y,SANC.edge)}
/* the way it can go nearest to the one it wants: round whichever side is open, and on round that side a moment */
function wanRound(e,a,dt){if((e.wnR=(e.wnR||0)-dt)>0)return a+(e.wnO||0);e.wnR=.1;e.wnO=0;if(wanClear(e,a))return a;const s=e.wnS||(e.wnS=Math.random()<.5?1:-1);
  for(const o of[.6,1.2,1.8,2.4])for(const k of[s,-s])if(wanClear(e,a+o*k)){e.wnS=k;e.wnO=o*k;e.wnR=.4;return a+e.wnO}return a}
/* a patrol's beat: a clear line through its spot, as long as its ground lets it be */
function wanLine(e){const h=e.terr,L=h?clamp(h.r*.7,...WAN.line):4;for(const l of[L,L*.6,L*.35])for(let i=0;i<10;i++){const a=Math.random()*3.1416,c=Math.cos(a)*l,s=Math.sin(a)*l;if(sightClr(e.wnx,e.wny,e.wnx+c,e.wny+s)&&sightClr(e.wnx,e.wny,e.wnx-c,e.wny-s)){e.wnA=a;e.wnL=l;return}}e.wnA=Math.random()*3.1416;e.wnL=1}
function wanStep(e,S,dt,key='wa'){
  if(e.wnx==null){const h=e.terr,out=terrFar(e)>1;e.wnx=out?h.x:e.x;e.wny=out?h.y:e.y;e.wnT=0;e.wnG=0;e.wnX=e.x;e.wnY=e.y;e.wnK=1}
  if(e[key]==null)e[key]=Math.random()*6.283;
  const ds=Math.min(.5,Math.hypot(e.x-e.wnX,e.y-e.wnY));e.wnX=e.x;e.wnY=e.y;let a=e[key],to=null;
  if(S.m==='still'){const d=Math.hypot(e.x-e.wnx,e.y-e.wny);if(d<(e.wnG?.3:1.2)){e.wnG=0;return 0}e.wnG=1;to=[e.wnx,e.wny]}
  else if(terrFar(e)>1){to=[e.terr.x,e.terr.y];e.wnG=1}
  else{const R=S.w==='dart'?WAN.hang[S.m]:WAN.stand[S.m];
    if((e.wnT-=dt)<=0){if(e.wnG&&R){e.wnG=0;e.wnT=rnd(...R)}
      else{e.wnG=1;e.wnT=S.w==='patrol'?1e9/* till it gets there */:rnd(...WAN.go[S.w])*(S.w==='short'&&S.p==='quick'?.6:1);
        if(S.w==='long')e.wnD=rnd(-.9,.9);else if(S.w==='patrol')e.wnE=-(e.wnE||1);else a=R?Math.random()*6.283:a+rnd(-1.6,1.6)}}
    if(!e.wnG)return 0;
    if(S.w==='patrol'){if(e.wnL==null)wanLine(e);const k=(e.wnE||1)*e.wnL;to=[e.wnx+Math.cos(e.wnA)*k,e.wny+Math.sin(e.wnA)*k];if(Math.hypot(to[0]-e.x,to[1]-e.y)<.5)e.wnT=0}
    else if(S.w==='long'){/* it winds one way, then the other */e.wnP=(e.wnP??Math.random()*6.283)+ds*WAN.wave;const q=clamp(e.wnD||0,-ds,ds);e.wnD=(e.wnD||0)-q;a+=Math.sin(e.wnP)*WAN.bend*ds+q}}
  a=to?Math.atan2(to[1]-e.y,to[0]-e.x):terrWander(e,a,dt);
  if((e.wnK-=dt)<=0){/* it has got nowhere for a while: another way */const stuck=Math.hypot(e.x-(e.wnU??1e9),e.y-(e.wnV??0))<.2;e.wnK=1;e.wnU=e.x;e.wnV=e.y;if(stuck){if(S.w==='patrol'&&to&&S.m!=='still'){e.wnE=-(e.wnE||1);e.wnL=null}else{e.wnO=rnd(1.2,2.4)*(e.wnS=-(e.wnS||1));e.wnR=.8}}}
  a=wanRound(e,a,dt);if(!to&&S.w!=='long')e.wnO=0;/* a way of its own choosing is simply changed; on a long curve it bends off till it is clear */
  if(S.w==='long'){const df=angW(a-e[key]),m=WAN.turn*dt;a=e[key]+clamp(df,-m,m)}
  e[key]=a;return WAN.pace[S.p]*(S.w==='dart'&&!to?WAN.dart:1)}
