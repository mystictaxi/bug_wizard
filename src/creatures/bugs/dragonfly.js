// DRAGONFLY (the bog; design bible: Region layout, the Bog). A dragonfly grown huge in the poisoned pools: as long as he is wide, four smoky
// wings, a thin black tail curling down at the tip, and a head that is mostly two great bulging red eyes over a dangling, chewing mouth.
// They gather in loose swarms over the pools, hovering and darting in jerks, but they fly anywhere: over the mud, the reeds and the boards.
// Come near and one after another they close in, hang still a moment (wings a blur, the mouth opening) and dart at you to bite, then
// zip away. Few hits kill one; it drops out of the air. Unlike the other bugs: a blue body that shows on the dark bog,
// pale lavender wings and red eyes (as the striders') that stand out against the algae; black outline, a small torch rim.
piece('dragonfly',{kind:'bug',bug:'dfly',ord:1,qord:2,place:{bog:()=>dflyPlace()},queue:v=>dflyQueue(v),
  foe:{air:true,list:()=>dflies,live:e=>dflyLive(e),at:e=>dflyAt(e),hurt:(e,d)=>hurtDfly(e,d),r:()=>.35,update:dt=>dflyUpdate(dt)},
  label:'Dragonfly',studio:['dfly'],drawnBy:'drawDfly via bogFoeQueue (creatures/bugs/dragonfly.js)'});
let dflies=[];
const DF={...CR.dragonfly,c:new Map(),g:new Map()};
const DF_RAMP={b:['#0e1a3a','#183165','#2c55a0','#3a6cc0']/* the body: blue, lighter than the other bugs so it shows on the black and brown bog */,c:['#0a1228','#122650','#1e3e78','#2c55a0']/* the tail's darker rings */,w:['#241c40','#806bb8','#9582d1','#a895de']/* pale lavender wings */,m:['#000000','#1a0c10','#3f263f','#3f263f']/* the mouth */};
/* the wing beat, as the salamander's walk: level, up, level, down (three drawings) */const DF_BEAT=[1,0,1,2];
/* the dragonfly in its own space (x forward, art px), wing beat fr 0..2 (up, level, down), bite: the mouth open */
function dflyParts(fr,bite){const P=[],S=.6;
  P.push({x:9*S,y:0,z:0,a:1.8,b:1.9,c:1.8,m:'b'});/* the head */
  for(const sd of[-1,1])P.push({x:9.6*S,y:sd*1.5,z:1,a:1,b:1,c:1.1,m:'E'});/* the eyes: two great red domes */
  if(bite){for(const sd of[-1,1])P.push({x:12.4*S,y:sd*1.3,z:-1.6,a:1.6,b:.7,c:.7,yaw:sd*.5,m:'m'});P.push({x:11.6*S,y:0,z:-1.4,a:1.3,b:1.2,c:.9,m:'m'})}/* the jaws spread */
  else P.push({x:10.8*S,y:0,z:-1.4,a:.9,b:.9,c:.7,m:'b'});/* the mouth hanging under the face */
  P.push({x:4*S,y:0,z:0,a:3.2,b:1.8,c:2,m:'b'});/* the thorax */
  for(let i=0;i<8;i++){const x=(-.5-i*2.2)*S,r=1.05-i*.05;P.push({x,y:0,z:-(i>5?(i-5)*.8:0),a:1.3,b:r,c:r,m:i%2?'c':'b'})}/* the tail, ringed in segments, curling down at the tip */
  for(const sd of[-1,1])for(const lx of[5,3.5,2])P.push({x:lx*S+1,y:sd*2,z:-2.6,a:.5,b:1.2,c:.5,yaw:sd*.5,m:'b'});/* legs tucked under, ready to grab */
  /* four wings, each a run of flat discs from root to tip: the tip lifted or dropped with the beat; fore and hind wings out of step */
  const flap=[4.5,0,-3];for(const[wx,ph,L]of[[4.8,0,13],[2.2,1,12]])for(const sd of[-1,1]){const lift=flap[(fr+ph)%3];for(let q=0;q<=5;q++){const f=q/5;P.push({x:(wx-f*1.2)*S,y:sd*(2.4+f*L)*S,z:1.6+lift*f,a:(1.6-f*.35)*S,b:1.5,c:.3,m:'w'})}}
  return P}
/* the drawn sheet (art/dfly.png, made from these parts by tools/art/bake-dfly.js, then free to edit by hand): rows S, SE, E, NE, N; columns
   wings level, up, down, the bite's wind-up (wings up, jaws open), its strike (wings down, jaws open) */
const DF_EYE='#ff0830'/* EYE_RED (render/eye-glow.js, built later) */,DF_COLS={'1|0':0,'0|0':1,'2|0':2,'0|1':3,'2|1':4},DF_SHEET=sprSheet(/*@PNG art/dfly.png@*/,40,40,5,5,sprKey(DF_RAMP,{E:DF_EYE}),()=>DF.c.clear());
function dflyGrid(v,fr,bite){const q=DF_COLS[fr+'|'+bite];if(DF_SHEET.ready&&!DF.code&&q!=null)return DF_SHEET.G[v*5+q];/* DF.code: built from the parts (the bake, a before/after) */const k=v+'|'+fr+'|'+bite;let G=DF.g.get(k);if(!G){G=pmGrid(dflyParts(fr,bite),PM_ANG[v],40,40,20,24);DF.g.set(k,G)}return G}
function dflyArt(v,mir,fr,bite,L){const k=v+'|'+mir+'|'+fr+'|'+bite+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm+(L.sw?'|'+L.sw.k:'')+(DF.code?'|c':'');let c=DF.c.get(k);if(c)return c;if(DF.c.size>600)DF.c.clear();
  /* a bug: near black all over (the ramp keeps it dark however lit), the rim only where a light reaches it */
  c=pmLit(dflyGrid(v,fr,bite),monRamp(DF_RAMP,L.sw),L.base,mir?-L.rx:L.rx,L.ry,L.warm,{c:20,col:1/* a small bug: shaded in its colours */},{E:DF_EYE}/* red eyes, like the striders', to stand out on the green scum */,{w:1},mir);DF.c.set(k,c);return c}
function drawDfly(e){if(e.bat)return drawEbat(e);if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawDfly(e),TS*.6,1.8);if(!drawDfly.k){drawDfly.k=1;try{nesKeep(()=>drawDfly(e))}finally{drawDfly.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*4-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0;
  const z=Math.round(e.z+(e.st==='aim'?0:Math.round(Math.sin(t*3+e.ph)*.6))),fr=e.fr0!=null?e.fr0/* held on one wing beat for a picture */:e.st==='aim'?0/* the bite's wind-up: wings raised, jaws open */:e.st==='dive'?2/* the strike: wings swept down */:e.st==='fall'?1:DF_BEAT[Math.floor(t*26+e.ph*7)&3],bite=e.st==='aim'||e.st==='dive'?1:0;
  ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow on the ground under it */const L=pmLight(e),c=dflyArt(v,mir,fr,bite,L);ctx.drawImage(c,px-20*u,fy-(24+z)*u,c.width*u,c.height*u);ctx.restore();
}/* no life bar: one touch of flame or a cut finishes it */
function dflyLive(e){return e.st!=='fall'}
/* where it is to aim at, burn or cut: its body, up in the air */
function dflyAt(e){return[e.x,e.y-e.z/16]}
function hurtDfly(e,d){if(e.st==='fall')return;e.hp-=d;e.flash=.1;if(e.st!=='dive'){e.st='back';e.k=0;const a=Math.atan2(e.y-P.y,e.x-P.x)+rnd(-.8,.8);e.tx=e.x+Math.cos(a)*3;e.ty=e.y+Math.sin(a)*3}/* stung: it darts off */
  if(e.hp<=0){e.st='fall';e.k=0;sfx('squeal');if(!e.bat){bestNote('dfly');award('dfly')}burst(e.x,e.y-e.z/16,8,'#1c2438',3)}}
/* a swarm over every pool: two over a small one, up to five over a big one (none right where you come in) */
function dflyPlace(){dflies=[];const G=gard;if(!G||!G.crag||!G.pools)return;
  for(const q of G.pools){if(Math.hypot(q.x-L1.start[0],q.y-L1.start[1])<9)continue;const n=q.r>5&&Math.random()<.5?2:1;for(let i=0;i<n;i++){const a=Math.random()*6.283,r=q.r*rnd(.3,.9);dflies.push({kind:'dfly',x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r,z:DF.Z,h:Math.random()*6.283,vx:0,vy:0,home:q,terr:{x:q.x,y:q.y,r:q.r},st:'hover',k:rnd(0,1),T:rnd(.2,1.2),hp:DF.HP,max:DF.HP,flash:0,cd:rnd(0,2),ph:Math.random()*6.283,tx:null,ty:null})}}}
const DF_CRUISE=4/* tiles a second, one set to fly about instead of darting */;
function dflyUpdate(dt0){if(!dflies.length)return;const G=gard,[rx,ry,rw,rh]=G&&G.rect||[0,0,W,H],atk=dflies.filter(e=>e.st==='aim'||e.st==='dive').length;
  for(const e of dflies){e.flash-=dt0;const dt=crT(e,dt0);e.k+=dt;e.cd-=dt;if(e.studio){dflyStudio(e,dt);continue}if(e.st==='hover'&&Math.abs(e.x-P.x)+Math.abs(e.y-P.y)>30&&!e.pin)continue;/* far off they hang where they are */if(e.pin)continue;/* held still for a picture */
    if(e.bat&&e.st!=='fall'){if(ebatTick(e,dt))continue;e.z+=(DF.Z-e.z)*Math.min(1,dt*6)}/* the fountain's eye bat: its own perch and roost, then flies as these do */
    if(e.st==='fall'){e.z=Math.max(0,e.z-dt*40);e.h+=dt*14;if(e.z<=0&&!e.gone){e.gone=1;splatter(e.x,e.y,.6,null);sfx('splat')}continue}
    const fi=fidx(e.x,e.y);if(fi>=0&&fire[fi]>0&&e.z<6)hurtDfly(e,3*dt);
    const d=Math.hypot(P.x-e.x,P.y-e.y),Q=e.home||e.terr,dh=Q?Math.hypot(e.x-Q.x,e.y-Q.y):0,sees=state==='play'&&P.hp>0&&!leftBe(e)&&!SANC.hid&&d<DF.AGGRO&&sightClr(e.x,e.y,P.x,P.y);
    let sp=0;
    const S=e.st==='hover'&&!e.bat?wanOf(e):null;/* its own way of wandering (wander.js) */
    if(S&&(S.w!=='dart'||S.m==='still')){const v=wanStep(e,S,dt);sp=v*DF_CRUISE;e.tx=v?e.x+Math.cos(e.wa):null;e.ty=v?e.y+Math.sin(e.wa):null;if(sees){e.st='stalk';e.T=0}}
    else if(e.st==='hover'){/* round its pool in jerks: a dart, a hang, another dart */if((e.T-=dt)<=0){const a=Math.random()*6.283,r=Q?Q.r*rnd(.2,1.1):2;const r2=Math.min(r,2.6),bx=Q&&dh>Q.r?Q.x:e.x,by=Q&&dh>Q.r?Q.y:e.y;e.tx=bx+Math.cos(a)*(Q&&dh>Q.r?r:r2);e.ty=by+Math.sin(a)*(Q&&dh>Q.r?r:r2);e.T=rnd(...WAN.hang[S?S.m:'some'])}sp=13*(S?WAN.pace[S.p]:1);
      if(sees){e.st='stalk';e.T=0}}
    else if(e.st==='stalk'){/* it hangs off you a few tiles out, shifting from spot to spot, until it's its turn to dive */if(!sees&&(d>DF.AGGRO+3||dh>DF.LEASH||leftBe(e)||SANC.hid)){e.st='hover';e.T=0}
      if((e.T-=dt)<=0){const a=Math.atan2(e.y-P.y,e.x-P.x)+rnd(-1.1,1.1),r=rnd(2.2,3.4);e.tx=P.x+Math.cos(a)*r;e.ty=P.y+Math.sin(a)*r;e.T=rnd(.3,.8)}sp=14;
      if(e.cd<=0&&d<4.2&&atk<DF.MAX_AT&&sightClr(e.x,e.y,P.x,P.y)){e.st='aim';e.k=0;e.tx=e.x;e.ty=e.y}}
    else if(e.st==='aim'){/* hangs dead still, facing you, jaws open: then it goes */e.vx*=.6;e.vy*=.6;e.h=Math.atan2(P.y-e.y,P.x-e.x);if(e.k>=DF.AIM){e.st='dive';e.k=0;e.ux=Math.cos(e.h);e.uy=Math.sin(e.h);sfx('whoosh')}}
    else if(e.st==='dive'){e.vx=e.ux*DF.DIVE;e.vy=e.uy*DF.DIVE;if(Math.hypot(P.x-e.x,P.y-e.y)<DF.REACH&&state==='play'){hurtPlayer(1,e);sfx('squish');shake=Math.max(shake,.15);e.st='back';e.k=0;e.cd=rnd(1.6,2.8);const a=Math.atan2(e.y-P.y,e.x-P.x)+rnd(-.9,.9);e.tx=P.x+Math.cos(a)*4;e.ty=P.y+Math.sin(a)*4}
      else if(e.k>.5){e.st='back';e.k=0;e.cd=rnd(1.2,2.2);e.tx=e.x+e.ux*1.5;e.ty=e.y+e.uy*1.5}}
    else if(e.st==='back'){sp=15;if(e.k>.6){e.st=sees?'stalk':'hover';e.T=0}}
    /* it moves like a dragonfly: dead still, then a snap to the next spot at full speed, then dead still again; no easing in or out */
    if(sp&&e.tx!=null){const dx=e.tx-e.x,dy=e.ty-e.y,l=Math.hypot(dx,dy);if(l>sp*dt){e.vx=dx/l*sp;e.vy=dy/l*sp}else{e.x=e.tx;e.y=e.ty;e.vx=e.vy=0;e.tx=null}}
    else if(e.st!=='dive'&&e.st!=='aim'){e.vx=e.vy=0;if(Math.random()<dt*3){e.x+=rnd(-.04,.04);e.y+=rnd(-.03,.03)}/* a twitch where it hangs */}
    /* the others keep a wingspan off */for(const o of dflies)if(o!==e&&o.st!=='fall'&&Math.abs(o.x-e.x)<1&&Math.abs(o.y-e.y)<1){const dx=e.x-o.x,dy=e.y-o.y,dd=Math.hypot(dx,dy);if(dd<.7&&dd>1e-3){e.x+=dx/dd*(.7-dd)*.5;e.y+=dy/dd*(.7-dd)*.5}}
    e.x=Math.max(rx+1,Math.min(rx+rw-1,e.x+e.vx*dt));e.y=Math.max(ry+1,Math.min(ry+rh-1,e.y+e.vy*dt));/* it flies over anything, but never off the map */
    const v=Math.hypot(e.vx,e.vy);if(e.st!=='aim'){if(v>1.2)e.h=Math.atan2(e.vy,e.vx);else if(e.st==='stalk'&&Math.random()<dt*4)e.h=Math.atan2(P.y-e.y,P.x-e.x)/* it snaps round to you now and then */}}
  dflies=dflies.filter(e=>!e.gone)}
/* the studio's dragonfly: pinned, turned toward the player, the chosen action looped */
function dflyStudio(e,dt){const a=STUDIO.anim||'idle';if(a==='bite'){if(e.k>1.2)e.k=0;e.st=e.k<.4?'aim':e.k<.7?'dive':'hover'}else if(a==='die'){if(e.st!=='fall'||e.k>1.4){e.st='fall';e.k=0;e.z=DF.Z}e.z=Math.max(0,DF.Z-e.k*40)}else{e.st='hover';e.z=DF.Z}}
function dflyQueue(vis){for(const e of dflies)if(vis(e.x,e.y)&&SEEN(e.x,e.y,e))draw.dq.push([depthRow(e.x,e.y)+.5/* up in the air: over what stands on its own row */,()=>drawDfly(e),e.x,e.y])}
