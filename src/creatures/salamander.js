// GIANT SALAMANDER (the bog; design bible: Region layout, the Bog). Like the Chinese giant salamander grown about as long as he is tall: a flat,
// broad head with a wide lipless grin and two tiny beady eyes, a long low body hung with wrinkled flaps of skin along its flanks, four stumpy
// splayed legs, and a thick paddle of a tail. Mottled mud brown, camouflaged on the peat, slick and loose-skinned; only its small bright green eyes give it away. It lies dead
// still out on the soft mud, and when it spots you it comes at you in a hurry, swaying. Ahead of it, it rears its head and lunges to bite; beside or
// behind it, it curls its tail away and whips it round at you, knocking you off your feet. It takes a lot to kill (as tough as a rhino
// beetle), and badly hurt it turns and scurries back to the water and sinks out of sight. Down there it mends, and it comes up again for
// you later (only once: hurt badly a second time, it fights to the end). Lit in palette steps like Worb and the ghouls (pmLit).
piece('salamander',{kind:'creature',bug:'sala',label:'Giant salamander',studio:['sala'],drawnBy:'drawSala via bogFoeQueue (creatures/salamander.js)'});
let salas=[];
const SL={SC:.7/* about as long as he is tall, tail and all, plus a bit */,HP:90/* tough: a few seconds in the flame */,V:2.7/* it lies dead still until it spots you, then hurries at you */,FLEE:2.9,TURN:2.6,WAKE:6,BITE:1.4,WHIP:2,c:new Map(),g:new Map()};
const SL_RAMP={s:['#040508','#0c0e18','#181c2e','#20263c']/* the skin: blue-black */,d:['#0a1228','#183165','#2c55a0','#3a6cc0']/* its blotches: blue, the dragonflies' blue */,
  f:['#040508','#122650','#1e3e78','#2c55a0']/* the skin folds along its flanks, blue where they catch the light */,l:['#020204','#0a0a12','#14141e','#14141e']/* the lip line */,
  r:['#12040a','#3a1020','#5a1841','#5a1841']/* inside the mouth */};
/* the salamander in its own space (x forward, y to its right, art px). pose: '' walking/idle, 'bwind' head up mouth open, 'bite' lunging,
   'twind' the tail curled away from you (sd: the side you're on, +1 its right), 'whip' the tail swung round at you; fr: the walk's step 0..3 */
const SL_WALK=[0,1,0,3];/* the walk: the still pose, a step, the still pose again, the other step (three drawings): the still pose is straight with its feet planted, the two steps are opposite extremes, the tail flung one way then the other, the legs reaching far forward and back */
function salParts(pose,fr,sd){const P=[],ph=fr*Math.PI/2,walk=(pose===''||pose==='walk')&&fr>0,
  sway=x=>{let y=walk?Math.sin(x*.16+ph)*2.8*(x<0?1+(-x)/11:.45):0;const tl=Math.max(0,(-x-6)/20);if(pose==='twind')y+=-sd*tl*tl*13;if(pose==='whip')y+=sd*tl*tl*15;if(pose==='bwind'||pose==='bite')y*=.3;return y},
  yaw=x=>Math.atan2(sway(x+.5)-sway(x-.5),1);
  /* the tail: a thick paddle, flattened side to side, with a low fin along its top; the pieces overlap well so its underside reads as one edge, not a comb of notches */
  for(let x=-27;x<=-9;x+=1.5){const f=(-x-9)/18,y=sway(x);P.push({x,y,z:3.6-f*1.2,a:2.4,b:3.8-f*2.9,c:3.2-f*.6,yaw:yaw(x),m:'s',mot:1,g:'t',kx:x,ky:0});P.push({x,y,z:6.2-f*2,a:2.2,b:.6,c:1.1,yaw:yaw(x),m:'s',g:'t'})}
  /* four stumpy legs, splayed, stepping in diagonal pairs; three blunt toes each */
  for(const[lx,s0]of[[7,1],[-6,-1]])for(const s of[-1,1]){const st=walk?Math.sin(ph+(s*s0>0?0:Math.PI)):0,fx=lx+st*4.4,up=st<-.5?1:0,y=sway(lx)+s*10;
    P.push({x:lx,y:sway(lx)+s*6.2,z:2.6,a:2.2,b:2.6,c:2,m:'s'});P.push({x:lx+st*2.2,y:sway(lx)+s*8.2,z:2+up*.5,a:1.6,b:2,c:1.6,m:'s'});P.push({x:fx,y,z:1.2+up,a:2.3,b:2,c:1.4,m:'s',mot:2,kx:lx+1,ky:s*10});for(const tx of[-1.6,0,1.6])P.push({x:fx+tx+1.2,y:y+s*1.4,z:.6+up,a:.8,b:1.1,c:.6,m:'f'})}
  /* the body: long and low, hung along both flanks with wrinkled flaps of loose skin */
  for(let x=-9;x<=9;x+=1.5){const y=sway(x),w=6.6-Math.abs(x+1)*.06;P.push({x,y,z:4.4,a:1.9,b:w,c:4,yaw:yaw(x),m:'s',mot:3,g:'b',kx:x,ky:0})}
  for(let x=-8;x<=8;x+=2.6)for(const s of[-1,1])P.push({x:x+(s>0?.9:0),y:sway(x)+s*6.9,z:2.4,a:1.4,b:1.8,c:1.9,m:'f'});
  /* the head: flat and broad, a wide grin round its front; the jaw drops when it bites */
  const hx=pose==='bite'?17.5:14.2,hz=pose==='bwind'?2.2:pose==='bite'?.8:0,op=pose==='bwind'||pose==='bite',hy=sway(10);
  P.push({x:hx-4,y:hy,z:4.6+hz*.4,a:3,b:6,c:3.6,m:'s',mot:5,kx:10.2,ky:0});/* the neck */
  P.push({x:hx,y:hy,z:3.4+hz+(op?1.6:0),a:5.8,b:8.6,c:3,m:'s',mot:6,kx:14.2,ky:0});/* the skull, flat as a shovel */
  if(op){P.push({x:hx+.6,y:hy,z:2.6+hz,a:4.6,b:6.6,c:1.5,m:'r'});P.push({x:hx,y:hy,z:1.3+hz*.4,a:5.3,b:7.2,c:1.5,m:'s'})}/* the gape: wet and dark inside, the lower jaw hanging */
  else P.push({x:hx+.9,y:hy,z:2.4+hz,a:5.4,b:8.4,c:1,m:'l'});/* the lip line, a crease all round the front */
  for(const s of[-1,1]){P.push({x:hx+2.4,y:hy+s*4.4,z:6+hz+(op?1.6:0),a:.9,b:.9,c:.8,m:'E',under:1});/* tiny beady eyes, far apart */P.push({x:hx+5,y:hy+s*1.4,z:4.8+hz+(op?1.6:0),a:.45,b:.45,c:.4,m:'K'})}/* nostrils */
  const K=SL.SC;for(const q of P){q.x*=K;q.y*=K;q.z*=K;q.a*=K;q.b*=K;q.c*=K;if(q.kx!==undefined){q.kx*=K;q.ky*=K}}/* the whole beast scaled to the player */
  return P}
/* the drawn sheet (art/sala.png, made from these parts by tools/art/bake-sala.js, then free to edit by hand): rows S, SE, E, NE, N; columns the
   still pose, step A, step B, bite wind-up, bite, tail curled to its right, whipped round to its right, curled to its left, whipped to its left */
const SL_COLS=9,SL_SHEET=sprSheet(/*@PNG art/sala.png@*/,68,80,5,SL_COLS,sprKey(SL_RAMP,{E:'#39ff14'}),()=>SL.c.clear()/* drop anything lit before it loaded */);
function salCol(pose,fr,sd){return pose==='bwind'?3:pose==='bite'?4:pose==='twind'?(sd>0?5:7):pose==='whip'?(sd>0?6:8):fr===1?1:fr===3?2:0}
/* its spots: round blotches scattered over the skin, one to each cell of a loose grid laid on the body at rest (x along it, y across), so they keep
   their shape and place however it bends; 1 inside a spot, 0 outside */
function salSpot(x,y){const CW=6.6,CH=5.6,i0=Math.floor(x/CW),j0=Math.floor(y/CH);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const h=Math.sin(i*127.1+j*311.7)*43758.5453,f=h-Math.floor(h),g=(f*7.13)%1,r=1.9+((f*13.7)%1)*.8;
  const cx=(i+.2+.6*f)*CW,cy=(j+.2+.6*g)*CH;if((x-cx)**2+((y-cy)*1.1)**2<r*r)return 1}return 0}
function salGrid(v,pose,fr,sd){if(SL_SHEET.ready&&!SL.code)return SL_SHEET.G[v*SL_COLS+salCol(pose,fr,sd)];/* SL.code: built from the parts (the bake, a before/after) */const k=v+'|'+pose+'|'+fr+'|'+sd;let G=SL.g.get(k);if(!G){G=pmGrid(salParts(pose,fr,sd),PM_ANG[v],68,80,34,46,{step:1.3,blot:.5,bf:salSpot});SL.g.set(k,G)}return G}
function salArt(v,mir,pose,fr,sd,L){const k=v+'|'+mir+'|'+pose+'|'+fr+'|'+sd+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm+(SL.code?'|c':'');let c=SL.c.get(k);if(c)return c;if(SL.c.size>500)SL.c.clear();
  c=pmLit(salGrid(v,pose,fr,mir?-sd:sd),SL_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,34,{E:'#39ff14'}/* bright green eyes, kept as they are */,null,mir);SL.c.set(k,c);return c}
function salWet(e){const G=gard,k=Math.floor(e.x)+Math.floor(e.y)*W;return!!(G&&G.wet&&G.wet[k]&&!(G.bwT&&G.bwT[k]))}
function drawSala(e){if(e.st==='hide')return;if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawSala(e),TS*1.2,1.4);if(NESA&&!drawSala.k){drawSala.k=1;try{nesKeep(()=>drawSala(e))}finally{drawSala.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*4-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0;
  const pose=e.st==='bwind'||e.st==='bite'||e.st==='twind'||e.st==='whip'?e.st:'',fr=pose?0:SL_WALK[Math.floor(e.fr||0)&3],sd=e.sd||1,L=pmLight(e),c=salArt(v,mir,pose,fr,sd,L);
  /* in the water it lies low, the surface at its flanks; rising or sinking it comes up through it; under, only the eyes and nostrils show */
  const wet=salWet(e),sink=e.st==='sunk'?10:e.st==='rise'?Math.round((1-Math.min(1,e.k/1.2))*10):e.st==='dive'?Math.round(Math.min(1,e.k/.9)*10):0,cut=wet||sink?3+Math.round(sink*.7):0;
  ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow on the ground under it */if(cut){ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,fy-cut*u+1e4);ctx.clip()}
  ctx.drawImage(c,px-34*u,fy-46*u+Math.round(sink*.7)*u,c.width*u,c.height*u);ctx.restore();
  if(e.hp<e.max&&e.st!=='die'&&e.st!=='sunk')(draw.fbars||(draw.fbars=[])).push([px,fy-u*15,Math.max(0,e.hp/e.max)])}
function salaLive(e){return e.st!=='sunk'&&e.st!=='hide'&&e.st!=='die'&&e.st!=='dive'&&!(e.st==='rise'&&e.k<.5)}
function salaAt(e){return[e.x,e.y-.25]}
function hurtSala(e,d){if(!salaLive(e))return;e.hp-=d;e.flash=.1;if(e.st==='lurk'){e.st='crawl';e.k=0;e.cd=.3}/* stung awake */
  if(e.hp<=0){e.st='die';e.k=0;bigKills++;fuelKillDrop(e.x,e.y);bestNote('sala');award('sala');sfx('agony');splatter(e.x,e.y,2,null);burst(e.x,e.y,22,'#3f263f',5);return}
  if(!e.fled&&e.hp<e.max*.35&&e.st!=='flee'){/* badly hurt: it turns tail for the nearest pool to hide in */e.fled=1;e.st='flee';e.k=0;sfx('bsqueal');const Q=salPool(e);e.pool=Q}}
/* the nearest pool it can sink in, and the point in it to make for */
function salPool(e){let b=null,bd=1e9;for(const Q of gard&&gard.pools||[]){if(Q.r<2.4)continue;const d=Math.hypot(Q.x-e.x,Q.y-e.y)-Q.r;if(d<bd){bd=d;b=Q}}return b}
function salFree(x,y){const r=.45;for(const[a,b]of[[-r,-r],[r,-r],[-r,r],[r,r]])if(isSolid(Math.floor(x+a),Math.floor(y+b)))return false;return true}
/* they lie out on the soft mud, well apart and away from where you come in; the pools are only where they run to hide */
function salaPlace(){salas=[];const G=gard;if(!G||!G.crag)return;const[rx,ry,rw,rh]=G.rect,cand=[];
  for(let y=ry+3;y<ry+rh-3;y++)for(let x=rx+3;x<rx+rw-3;x++){const k=x+y*W;if(!bogSoft(k)||G.bwT&&G.bwT[k]||solid[k])continue;if(Math.hypot(x+.5-L1.start[0],y+.5-L1.start[1])<20)continue;
    let ok=1;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(!bogSoft(k+a+b*W)){ok=0;break}if(ok)cand.push([x+.5,y+.5])}
  for(let tr=0;tr<2000&&salas.length<8&&cand.length;tr++){const[x,y]=cand[Math.floor(Math.random()*cand.length)];if(salas.some(e=>Math.hypot(e.x-x,e.y-y)<14))continue;
    salas.push({kind:'sala',x,y,h:Math.random()*6.283,st:'lurk',k:0,hp:SL.HP,max:SL.HP,flash:0,cd:0,fr:0,sd:1,bt:rnd(1,4)})}}
function salaUpdate(dt){if(!salas.length)return;
  for(const e of salas){e.flash-=dt;e.k+=dt;if(e.studio){salaStudio(e,dt);continue}if(e.pin)continue;/* held still for a picture */
    const d=Math.hypot(P.x-e.x,P.y-e.y),toP=Math.atan2(P.y-e.y,P.x-e.x),dif=Math.atan2(Math.sin(toP-e.h),Math.cos(toP-e.h)),turn=(to,r)=>{const df=Math.atan2(Math.sin(to-e.h),Math.cos(to-e.h));e.h+=Math.max(-r*dt,Math.min(r*dt,df))};
    if(e.st==='die'){if(e.k>1.4)e.gone=1;continue}
    if(e.st==='lurk'){/* lying dead still on the mud until it spots you: then it comes at you in a hurry */if(state==='play'&&P.hp>0&&d<SL.WAKE&&sightClr(e.x,e.y,P.x,P.y)){e.st='crawl';e.k=0;e.cd=.4;sfx('skit')}continue}
    if(e.st==='sunk'||e.st==='hide'){if(e.st==='hide')e.hp=Math.min(e.max*.6,e.hp+dt*3);if((e.bt-=dt)<=0){e.bt=rnd(2,5);if(d<12)burst(e.x,e.y,2,'#2c3050',1.5)}/* a bubble: the only sign */
      if(state==='play'&&P.hp>0&&d<SL.WAKE&&(e.st==='sunk'||e.k>12&&e.hp>=e.max*.6)&&sightClr(e.x,e.y,P.x,P.y)){e.st='rise';e.k=0;e.h=toP;burst(e.x,e.y,10,'#2c3050',3);sfx('gulp')}continue}
    if(e.st==='rise'){turn(toP,SL.TURN);if(e.k>=1.2){e.st='crawl';e.k=0;e.cd=.6}continue}
    if(e.st==='dive'){if(e.k>=.9){e.st='hide';e.k=0}continue}
    const fi=fidx(e.x,e.y);if(fi>=0&&fire[fi]>0)hurtSala(e,3*dt);if(e.st==='die')continue;
    e.cd-=dt;
    if(e.st==='flee'){/* scurrying: fast, low, for the water; once it's in deep enough it goes under */const Q=e.pool;if(!Q){e.st='crawl';continue}
      turn(Math.atan2(Q.y-e.y,Q.x-e.x),6);const s=SL.FLEE*dt,nx=e.x+Math.cos(e.h)*s,ny=e.y+Math.sin(e.h)*s;if(salFree(nx,e.y))e.x=nx;if(salFree(e.x,ny))e.y=ny;e.fr=(e.fr||0)+dt*14;
      if(salWet(e)&&gPondD(Q,e.x,e.y)<.75||Math.hypot(Q.x-e.x,Q.y-e.y)<.6){e.st='dive';e.k=0;burst(e.x,e.y,12,'#2c3050',3);sfx('gulp')}continue}
    if(e.st==='crawl'){/* slow, swaying, turning to you */if(state!=='play'||P.hp<=0){continue}
      const[sx,sy]=steerH(e.x,e.y,P.x,P.y);turn(Math.atan2(sy,sx),SL.TURN);if(d>1.4&&Math.abs(dif)<1.4){const s=SL.V*dt,nx=e.x+Math.cos(e.h)*s,ny=e.y+Math.sin(e.h)*s;if(salFree(nx,e.y))e.x=nx;if(salFree(e.x,ny))e.y=ny;e.fr=(e.fr||0)+dt*9}
      if(e.cd<=0&&sightClr(e.x,e.y,P.x,P.y)){if(d<SL.BITE&&Math.abs(dif)<.75){e.st='bwind';e.k=0;sfx('hgroan')}else if(d<SL.WHIP&&Math.abs(dif)>1.5){e.st='twind';e.k=0;e.sd=dif>0?1:-1;sfx('skit')}}
      if(d>16){/* lost you: it settles down where it is, still again */e.st='lurk';e.k=0}}
    else if(e.st==='bwind'){turn(toP,1.6);if(e.k>=.42){e.st='bite';e.k=0;e.bx=e.x;e.by=e.y;e.hit=0;sfx('hchomp')}}
    else if(e.st==='bite'){/* a lunge of about a tile, the jaws snapping shut on whatever's there */const f=Math.min(1,e.k/.18),nx=e.bx+Math.cos(e.h)*.8*f,ny=e.by+Math.sin(e.h)*.8*f;if(salFree(nx,ny)){e.x=nx;e.y=ny}
      const mx=e.x+Math.cos(e.h)*.85,my=e.y+Math.sin(e.h)*.85;if(!e.hit&&Math.hypot(P.x-mx,P.y-my)<.8&&state==='play'){e.hit=1;hurtPlayer(1);shake=Math.max(shake,.3);P.vx=Math.cos(e.h)*4;P.vy=Math.sin(e.h)*4;burst(P.x,P.y,6,'#5a1841',3)}
      if(e.k>=.4){e.st='rec';e.k=0;e.cd=rnd(.9,1.4)}}
    else if(e.st==='twind'){/* the tail curls away from you: then it comes round */if(e.k>=.45){e.st='whip';e.k=0;e.hit=0;sfx('whoosh')}}
    else if(e.st==='whip'){if(!e.hit&&e.k>.06&&d<SL.WHIP+.3&&Math.cos(dif)<.35&&state==='play'){e.hit=1;hurtPlayer(1);const a=toP;P.vx=Math.cos(a)*9;P.vy=Math.sin(a)*9;P.stagger=.4;P.hop=Math.max(P.hop||0,.2);shake=Math.max(shake,.45);sfx('thud')}
      if(e.k>=.26){e.st='rec';e.k=0;e.cd=rnd(1,1.6)}}
    else if(e.st==='rec'){if(e.k>=.5)e.st='crawl'}
    /* never inside you: it stands off a body's length */if(d<.85&&d>0){const p=.85-d,nx=e.x-Math.cos(toP)*p,ny=e.y-Math.sin(toP)*p;if(salFree(nx,ny)){e.x=nx;e.y=ny}}
    for(const o of salas)if(o!==e&&salaLive(o)){const dx=e.x-o.x,dy=e.y-o.y,dd=Math.hypot(dx,dy);if(dd<1.5&&dd>0){const p=(1.5-dd)*.5;if(salFree(e.x+dx/dd*p,e.y+dy/dd*p)){e.x+=dx/dd*p;e.y+=dy/dd*p}}}}
  salas=salas.filter(e=>!e.gone)}
/* the studio's salamander: pinned, turned toward the player, the chosen action looped */
function salaStudio(e,dt){const a=STUDIO.anim||'idle';if(a==='walk'){e.st='crawl';e.fr=(e.fr||0)+dt*5}else if(a==='bite'){if(e.k>1.2)e.k=0;e.st=e.k<.42?'bwind':e.k<.8?'bite':'crawl'}else if(a==='whip'){if(e.k>1.3)e.k=0;e.sd=1;e.st=e.k<.45?'twind':e.k<.8?'whip':'crawl'}
  else if(a==='rise'){if(e.st!=='rise'||e.k>2){e.st='rise';e.k=0}}else{e.st='crawl';e.fr=0}}
// ---- the bog's foes together, for the hooks the flame, the blade, the bombs, the aim and the depth pass share
function bogFoes(){return dflies.length||salas.length||turts.length||hatches.length||dfbs.length||rollers.length?[...dflies,...salas,...turts,...hatches,...dfbs,...rollers]:[]}/* the forest's eyeball rollers share these hooks */
function bogFoeLive(e){return!e.pin&&!e.studio&&(e.kind==='roll'?rollerLive(e):e.kind==='dfb'?dfbLive(e):e.kind==='dfly'?dflyLive(e):e.kind==='turt'?turtLive(e):e.kind==='hatch'?hatchLive(e):salaLive(e))}/* one held for a picture is left alone */
function bogFoeAt(e){return e.kind==='roll'?[e.x,e.y-.3]:e.kind==='dfb'?dfbAt(e):e.kind==='dfly'?dflyAt(e):e.kind==='turt'?turtHead(e)/* only its head and neck can be hurt */:e.kind==='hatch'?[e.x,e.y-.1]:salaAt(e)}
function hurtBogFoe(e,d,bomb){if(e.kind==='roll')hurtRoller(e,d);else if(e.kind==='dfb')hurtDfb(e,d,bomb);else if(e.kind==='dfly')hurtDfly(e,d);else if(e.kind==='turt')hurtTurt(e,d);else if(e.kind==='hatch')hurtHatch(e,d);else hurtSala(e,d)}
function bogFoeR(e){return e.kind==='roll'?.55:e.kind==='dfb'?DFA.R:e.kind==='dfly'?.35:e.kind==='turt'?.8:e.kind==='hatch'?.35:.6}
function bogFoePlace(){dflyPlace();salaPlace();towerPlace();dfbPlace()/* the old tower and its great dragonfly (the snapping turtle is retired: turtPlace) */}
function bogFoeUpdate(dt){dflyUpdate(dt);salaUpdate(dt);turtUpdate(dt);dfbUpdate(dt)}
function bogFoeQueue(vis){for(const e of salas)if(e.st!=='hide'&&vis(e.x,e.y)&&SEEN(e.x,e.y,e))draw.dq.push([depthRow(e.x,e.y),()=>drawSala(e),e.x,e.y]);
  for(const e of dflies)if(vis(e.x,e.y)&&SEEN(e.x,e.y,e))draw.dq.push([depthRow(e.x,e.y)+.5/* up in the air: over what stands on its own row */,()=>drawDfly(e),e.x,e.y])
  for(const e of turts)if(vis(e.x,e.y,4)&&SEEN(e.x,e.y,e)){if(e.st==='under')draw.dq.push([depthRow(e.x,e.y)-.5,()=>drawTurtUnder(e),e.x,e.y]);else draw.dq.push([turtRow(e)/* under you while you stand on it */,()=>drawTurt(e),e.x,e.y])}
  for(const T of bogTowers){const up=P.onShell===T,tr=up?T.y-.5/* stood on it: under everything up there (you, the statue, the dragonfly) */:T.y+T.d-.5,[cx,cy]=towerC(T);T.row=tr;draw.dq.push([tr,()=>drawTower(T),T.x,T.y]);
    if(T.statue&&T.play){const[sx,sy]=towerStat(T);draw.dq.push([towerOnTop(T)?depthRow(sx,sy+.5):tr+.005,()=>drawTowerStatue(T),sx,sy])}}
  for(const e of dfbs){if(!dfbPerched(e)&&e.st!=='dead'&&vis(e.x,e.y,8)){const T=e.onT,on=T&&towerIn(T,e.x,e.y,0);draw.dq.push([on?T.row+.008:depthRow(e.x,e.y)-.3,()=>drawDfbShadow(e),e.x,e.y])}if(e.st==='swind'&&e.tg)draw.dq.push([depthRow(e.tg[0],e.tg[1])-.05,()=>drawDfbMark(e),e.tg[0],e.tg[1]]);if(!(vis(e.x,e.y,6)&&SEEN(e.x,e.y,e))||e.st==='dead'&&e.k>DFA.SINK)continue;const T=e.onT,over=T&&(dfbPerched(e)||e.z>30&&towerIn(T,e.x,e.y,-3)),up=T&&towerOnTop(T),[cx,cy]=T?towerStat(T):[0,0];
    const air=!up&&e.st!=='die'&&e.st!=='dead'/* on the wing, or up on the tower while you're down below: above everything down here, you included */;draw.dq.push([air?1e6:over?Math.max(T.row+.01,(e.st!=='rail'&&e.home2!=='rail'&&dfbPerched(e)?depthRow(cx,cy+.5):depthRow(e.x,e.y))+.02):depthRow(e.x,e.y)+.5,()=>drawDfb(e),e.x,e.y])}
  for(const e of hatches)if(vis(e.x,e.y)&&SEEN(e.x,e.y,e)){const T=(e.up||e.st==='climb')&&turts[0];draw.dq.push([T?Math.max(turtRow(T)+.05,e.up&&P.onShell===T&&e.y>P.y?depthRow(P.x,P.y)+.05:-1e9)/* on the shell: over it */:depthRow(e.x,e.y),()=>drawHatch(e),e.x,e.y])}}
/* the flame's jet: a big one shows the fire splashing where it lands */
function bogFoeJet(j){for(const e of turts){if(e.st==='under'||e.st==='dead'||e.pin)continue;const[hx,hy]=turtHead(e);if(turtLive(e)&&Math.hypot(hx-j.x,hy-j.y)<1)continue;/* the shell: the fire splashes off it and does nothing */if(Math.hypot(e.x-j.x,e.y-.4-j.y)<TT.SR){e._fh=t;const a=Math.atan2(P.y-e.y,P.x-e.x);flSplash(e,e.x+Math.cos(a)*1.6,e.y+Math.sin(a)*1.1,.7,1.4)}}
  for(const e of bogFoes()){if(!bogFoeLive(e))continue;const[x,y]=bogFoeAt(e),r=bogFoeR(e);if(Math.hypot(x-j.x,y-j.y)<r+.2){e._fh=t;if(e.kind==='sala'||e.kind==='turt'){const a=Math.atan2(P.y-y,P.x-x);flSplash(e,x+Math.cos(a)*.8,y+Math.sin(a)*.6,.4,1.1)}hurtBogFoe(e,.25*FHEAT())}}}
/* a bomb: 12, as it is for the ghouls; a dragonfly in the blast is gone */
function bogFoeBomb(tx,ty){towerBomb(tx,ty);for(const e of bogFoes())if(bogFoeLive(e)){const[x,y]=e.kind==='turt'?bogFoeAt(e):[e.x,e.y];if(inArea(x,y,tx,ty))hurtBogFoe(e,12,1)}}
