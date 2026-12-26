// EYEBALL ROLLER: a ball of matted blue hair bristling with horn spikes, about as tall as his eyes, with one huge bloodshot eye in its front.
// While you look at it, it sits and stares at you, eye open. The moment you turn your back it shuts the eye and rolls at you.
// Rolling, eye shut, it is only a spike ball. Built from parts
// (pmGrid) and lit like the bog's creatures (pmLit); the iris is kept red (EYE_RED), so the eye glow gives it its hard halo and an open eye
// shows in the dark. No shadow on the ground.
piece('eyeball_roller',{kind:'creature',bug:'roll',ord:4,place:{forest:()=>rollerPlace()},
  foe:{list:()=>rollers,live:e=>rollerLive(e),at:e=>[e.x,e.y-.3],hurt:(e,d)=>hurtRoller(e,d),r:()=>.55,update:dt=>rollerUpdate(dt)},
  label:'Eyeball roller',studio:['roll'],drawnBy:'drawRoller via rollerQueue (creatures/eye-roller.js)'});
let rollers=[];
const RL={R:8/* the ball's radius, art px */,SP:5/* spike length */,c:new Map(),g:new Map()};
const RL_RAMP={b:['#0a1228','#183165','#3a5e83','#4a6e93']/* the hair: dusky blue */,h:['#3f263f','#7c3a5a','#c0607e','#c0607e']/* the spikes: pink */,
  e:['#3f263f','#7c533e','#d06a50','#d06a50']/* the eye's white: a sore, fleshy orange-red, never white */,v:['#1a0c10','#3f263f','#5a1841','#5a1841']/* its veins */};
/* the spikes: three rings of 8 round the axis it rolls on, and one out of each side; a turn of 45 degrees brings the ball back to itself,
   so the roll loops in three drawings. Only where the eye is open is it bare */
const RL_SPK=(()=>{const S=[];for(const[lat,off]of[[0,0],[44,22.5],[-44,22.5]])for(let i=0;i<8;i++){const a=(i*45+off)*Math.PI/180,l=lat*Math.PI/180;S.push([Math.cos(l)*Math.cos(a),Math.sin(l),Math.cos(l)*Math.sin(a)])}
  S.push([0,1,0],[0,-1,0]);return S})();
const RL_TILT=[.6,.3,.15,0,0],RL_YAW=[0,.15,.75,0,0];/* side-on, the eye turned a little toward you, so it reads as an eye looking off to the side, not a bump on the edge */
/* pose: 'open' sitting, staring; 'shut' sitting, eye closed (spikes all over: just a spike ball); 'roll' rolling, eye shut (fr 0..2: the
   ball turned 0, 15, 30 degrees, so the three drawings loop) */
function rolParts(pose,fr,v=0){const P=[],R=RL.R,L=RL.SP,cz=R+L*.5,ph=pose==='roll'?-((fr||0)%3)*15*Math.PI/180:0,cp=Math.cos(ph),sp=Math.sin(ph),
  ct=Math.cos(RL_TILT[v]),st=Math.sin(RL_TILT[v]);
  P.push({x:0,y:0,z:cz,a:R,b:R,c:R,m:'b',g:'b'});/* the ball */
  const turn=(x,z)=>[x*cp-z*sp,x*sp+z*cp];/* the roll, about the ball's middle */
  for(const[dx,dy,dz]of RL_SPK){if(pose==='open'&&(dx*Math.cos(RL_YAW[v])+dy*Math.sin(RL_YAW[v]))*ct+dz*st>.6)continue;/* the open eye's place */const[rx,rz]=turn(dx,dz);
    for(let k=0;k<=12;k++){const f=k/12,d=R-.6+f*(L+.6),r=2.2-f*2.15;/* a cone: broad at the root, down to a point */P.push({x:rx*d,y:dy*d,z:cz+rz*d,a:r,b:r,c:r,m:'h',g:'s'+dx+dy+dz})}}
  if(pose!=='open')return P;
  /* the eye: a big bulging ball set in the front, ringed by a lip. (f,r,u): forward along its gaze, to its right, up */
  const rE=R*.8,o=R*.36,yw=RL_YAW[v],cy=Math.cos(yw),sy=Math.sin(yw),at=(f,r,u)=>{const x=(o+f)*ct-u*st;return{x:x*cy-r*sy,y:x*sy+r*cy,z:cz+(o+f)*st+u*ct}};
  for(let i=0;i<16;i++){const a=i/16*6.283;P.push({...at(rE*.35,Math.cos(a)*rE*1.02,Math.sin(a)*rE*1.02),a:1.3,b:1.3,c:1.3,m:'b',g:'b'})}
  P.push({...at(0,0,0),a:rE,b:rE,c:rE,m:'e'});
  /* bloodshot: thin veins wandering in from the rim toward the iris */
  for(let i=0;i<6;i++){const ps=i/6*6.283+.5;for(let th=1.3;th>.85-(i%2)*.15;th-=.09){const q=ps+Math.sin(th*8+i*2)*.22,s=Math.sin(th);P.push({...at(rE*Math.cos(th)*1.03,rE*s*Math.cos(q)*1.03,rE*s*Math.sin(q)*1.03),a:.3,b:.3,c:.3,m:'v'})}}
  const fl=v>=2?.4:0;/* side-on the iris sits a little deeper, so it doesn't stand out of the edge like a knob */P.push({...at(rE-1.3-fl,0,0),a:2.3,b:2.3,c:2.3,m:'I'});/* the iris: kept red, the glow's */
  P.push({...at(rE-.1-fl,0,0),a:1.3,b:1.3,c:1.3,m:'K'});/* the pupil */
  return P}
const RL_W=44,RL_H=40,RL_OX=22,RL_OY=30;
/* the sheet (art/roll.png, tools/art/bake.js): columns staring, shut, three rolls; RL.code draws from the parts (the bake, a before/after) */
const RL_COLS=[['open',0],['shut',0],['roll',0],['roll',1],['roll',2]],RL_KEY=sprKey(RL_RAMP,{I:'#ff0830'/* EYE_RED, defined later */}),RL_SHEET=sprSheet(/*@PNG art/roll.png@*/,RL_W,RL_H,5,5,RL_KEY,()=>RL.c.clear());
function rolGrid(v,pose,fr){if(v===4&&pose==='open')pose='shut';/* from behind the eye is out of sight: it would only peek over the top */if(RL_SHEET.ready&&!RL.code){const q=RL_COLS.findIndex(c=>c[0]===pose&&c[1]===(fr|0));if(q>=0)return RL_SHEET.G[v*5+q]}const k=v+'|'+pose+'|'+fr;let G=RL.g.get(k);if(!G){G=pmGrid(rolParts(pose,fr,v),PM_ANG[v],RL_W,RL_H,RL_OX,RL_OY,{step:2,sq:Math.SQRT1_2/* round on screen, like every round thing in the view */});RL.g.set(k,G)}return G}
function rolArt(v,mir,pose,fr,L){const k=v+'|'+mir+'|'+pose+'|'+fr+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm+(L.sw?'|'+L.sw.k:'')+(RL.code?'|c':'');let c=RL.c.get(k);if(c)return c;if(RL.c.size>300)RL.c.clear();
  c=pmLit(rolGrid(v,pose,fr),monRamp(RL_RAMP,L.sw),L.base,mir?-L.rx:L.rx,L.ry,L.warm,RL_OX,{I:EYE_RED},null,mir);RL.c.set(k,c);return c}
function drawRoller(e){if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawRoller(e),TS*1.1,1.2);if(!drawRoller.k){drawRoller.k=1;try{nesKeep(()=>drawRoller(e))}finally{drawRoller.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,hp=e.hopT!=null&&t-e.hopT<RL.HOP?Math.sin(Math.PI*(t-e.hopT)/RL.HOP)*TS*.5:0,fy=gy0+Math.round((Y(e.y)+u*4-hp-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0,
    pose=e.st==='roll'||e.st==='sleep'&&Math.hypot(e.vx||0,e.vy||0)>.3?'roll':e.st==='stare'?'open':'shut'/* asleep or dying: shut */,fr=pose==='roll'?Math.floor(e.fr||0)%3:0,L=pmLight(e),c=rolArt(v,mir,pose,fr,L);
  if(e.st==='die'&&Math.floor(e.k*16)%2)return;/* dying: it blinks out */ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow on the ground under it */ctx.drawImage(c,px-RL_OX*u,fy-RL_OY*u,c.width*u,c.height*u);ctx.restore();
  if(e.hp<e.max&&e.st!=='die')(draw.fbars||(draw.fbars=[])).push([px,fy-u*22,Math.max(0,e.hp/e.max)])/* a life bar once hurt */}
function rollerQueue(vis){if(gard)return/* outdoors: drawn in the grass rows (drawGardenRow) */;for(const e of rollers)if(vis(e.x,e.y)&&SEEN(e.x,e.y,e))draw.dq.push([depthRow(e.x,e.y),()=>drawRoller(e),e.x,e.y])}
/* how it behaves: asleep (a spike ball sitting still) until you come near in its sight. Awake, it watches which way you face: while you look
   its way it stops dead and stares at you, eye open; the moment your back is turned it shuts the eye and rolls at you. Its spikes hurt
   whenever you touch it, and rolling into you knocks you back. Fire, the blade and bombs hurt it */
Object.assign(RL,{RING:2.4/* the ring round you: the pair 4-5 tiles apart */,SPIN:1.6/* radians a second round the ring */,PAIRS:1,HOP:.32/* the hop off a ledge's lip, seconds */,RSTEP:1.7/* each pair that joins in circles you a ring further out */,ATK:[1.4,2.6]/* seconds between rams: at least the first, plus up to the second at random */,BORED:14/* seconds without a hit from you before a pair loses interest */,COOL:5/* and how long before it will take notice of you again */,WANDER:2.6/* how fast an idle ring drifts to its spot */,ATK0:1.8/* circling you before the first */,RAMT:1.3,RAMC:1.1,HP:28,V:6.8/* faster than you: turning your back on it never outruns it */,WAKE:3/* they lie still till you walk within a couple of tiles of one */,LOOK:1.2/* half the cone you see it in, radians */,
  REACT:.12/* how quick it is to open or shut */,LOST:18,BODY:.55});
function rolFree(x,y){const r=.4;for(const[a,b]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const tx=Math.floor(x+a),ty=Math.floor(y+b);if(isSolid(tx,ty))return false;const G=gard;if(flOv&&G&&G.forest){const o=flOv[tx+ty*W];if(o>=0&&(o===2+FLOORK.indexOf('mud')||o===2+FLOORK.indexOf('water')))return false}/* never into water or mud */if(G&&G.pools)for(const Q of G.pools)if(gPondD(Q,x+a,y+b)<.3)return false}return true}
function rollerLive(e){return e.st!=='die'}
/* does he face it: his facing within the cone, and nothing between */
function rolWatched(e){const fa=(P.d8??2)*Math.PI/4,to=Math.atan2(e.y-P.y,e.x-P.x);return Math.abs(angW(to-fa))<RL.LOOK&&sightClr(P.x,P.y,e.x,e.y)}
function hurtRoller(e,d){if(!rollerLive(e))return;if(e.st==='sleep'){e.st='stare';e.k=0}
  /* eye shut it's all spikes: nothing gets through; only a hit while the eye is open hurts it */
  if(e.st!=='stare'){if(!(e.tk>0)){e.tk=.35;sfx('clang');burst(e.x,e.y-.3,4,'#c0607e',2)}return}
  e.hp-=d;e.flash=.1;if(e.pr)e.pr.hit=t/* hurting one keeps the pair on you */;
  /* hurt one and its partner comes rolling at you, watched or not */
  for(const o of rollers)if(o!==e&&o.g===e.g&&rollerLive(o)&&!o.studio){if(o.st!=='roll')sfx('skit');o.st='roll';o.k=0;o.t2=0;o.chg=2.5;o.ram=RL.RAMT;o.rc=0}
  if(e.hp<=0){e.st='die';e.k=0;bigKills++;manaKillDrop(e.x,e.y);bestNote('roll');award('roll');sfx('agony');splatter(e.x,e.y,1.6,null);burst(e.x,e.y,18,'#7c3a5a',4)}}
/* a few in the forest, out on open dry ground, well apart and away from where you come in */
function rollerPlace(){rollers=[];const G=gard;if(!G||!G.forest||G.crag||G.road)return;const[rx,ry,rw,rh]=G.rect,cand=[];
  for(let y=ry+4;y<ry+rh-4;y++)for(let x=rx+4;x<rx+rw-4;x++){const k=x+y*W;if(solid[k]||Math.hypot(x+.5-L1.start[0],y+.5-L1.start[1])<22)continue;if(rolFree(x+.5,y+.5)&&rolFree(x-.5,y+.5)&&rolFree(x+1.5,y+.5))cand.push([x+.5,y+.5])}
  /* always in twos: four pairs (the most in any area), each circling a spot together on opposite sides of a ring (4-5 tiles apart) till you come close */
  const mk=(x,y,g,sl,pr)=>({kind:'roll',x,y,x0:x,y0:y,h:Math.random()*6.283,st:'sleep',k:0,fr:0,hp:RL.HP,max:RL.HP,flash:0,cd:0,vx:0,vy:0,g,sl,pr,ram:0,rc:0});
  const ringOk=(cx,cy)=>{for(let i=0;i<12;i++){const a=i/12*6.283,x=cx+Math.cos(a)*RL.RING,y=cy+Math.sin(a)*RL.RING;if(!rolFree(x,y)||!sightClr(cx,cy,x,y))return false}return true};
  for(let tr=0,g=0;tr<3000&&g<RL.PAIRS&&cand.length;tr++){const[cx,cy]=cand[Math.floor(Math.random()*cand.length)];if(rollers.some(e=>Math.hypot(e.pr.cx-cx,e.pr.cy-cy)<16)||!ringOk(cx,cy))continue;
    const ph=Math.random()*6.283,pr={ph,t:-1,cx,cy,hx:cx,hy:cy,at:0};rollers.push(mk(cx+Math.cos(ph)*RL.RING,cy+Math.sin(ph)*RL.RING,g,0,pr),mk(cx-Math.cos(ph)*RL.RING,cy-Math.sin(ph)*RL.RING,g,1,pr));g++}}
/* round the pair's ring (opposite its partner), or straight at you when ramming */
function rolMove(e,pr,dt,ram){
  if(!ram){/* on the ring: its place is pinned to the ring's centre (its spot idling, you once it has seen you) and it goes there directly, so it keeps circling you as you move */
    const a=pr.ph+e.sl*Math.PI,rr=RL.RING+(pr.ri||0)*RL.RSTEP,tx=pr.cx+Math.cos(a)*rr,ty=pr.cy+Math.sin(a)*rr,dx=tx-e.x,dy=ty-e.y,dd=Math.hypot(dx,dy),cap=(e.st==='sleep'?RL.V*.7:RL.V*1.7)*dt,st=Math.min(dd,Math.max(cap*.25,dd*Math.min(1,dt*7)),cap);
    let ox=e.x,oy=e.y;if(dd>1e-4){let mx=dx/dd*st,my=dy/dd*st;if(!sightClr(e.x,e.y,tx,ty)){const[rx,ry]=rolRing(e,pr),rl=Math.hypot(rx,ry)||1;mx=rx/rl*st;my=ry/rl*st}
      if(rolGo(e,e.x+mx,e.y))e.x+=mx;if(rolGo(e,e.x,e.y+my))e.y+=my}
    e.vx=(e.x-ox)/Math.max(dt,1e-4);e.vy=(e.y-oy)/Math.max(dt,1e-4);const sp=Math.hypot(e.vx,e.vy);if(sp>.2)e.h=Math.atan2(e.vy,e.vx);e.fr=(e.fr||0)+dt*sp*2.2;return}
  const[sx,sy]=steerH(e.x,e.y,P.x,P.y),l=Math.hypot(sx,sy)||1,v=RL.V*1.1,ac=Math.min(1,dt*8);e.vx+=(sx/l*v-e.vx)*ac;e.vy+=(sy/l*v-e.vy)*ac;
  const nx=e.x+e.vx*dt,ny=e.y+e.vy*dt;if(rolGo(e,nx,e.y))e.x=nx;else e.vx*=-.3;if(rolGo(e,e.x,ny))e.y=ny;else e.vy*=-.3;
  const sp=Math.hypot(e.vx,e.vy);if(sp>.2)e.h=Math.atan2(e.vy,e.vx);e.fr=(e.fr||0)+dt*sp*2.2/* the spikes turn as fast as it goes */}
/* no clear line to its place on the ring (a trunk between): it works round the ring instead, out to it or in to it */
function rolRing(e,pr){const rr=RL.RING+(pr.ri||0)*RL.RSTEP,dx=e.x-pr.cx,dy=e.y-pr.cy,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,k=Math.max(-1.5,Math.min(1.5,(rr-d)*1.5));return[-uy+ux*k,ux+uy*k]}
/* left alone long enough, the pair lose interest: they roll off together, still circling each other, to a new spot well away from you */
function rolBored(e,pr){pr.cool=t+RL.COOL;pr.ri=0;let best=null;
  for(let i=0;i<80&&!best;i++){const a=Math.atan2(pr.cy-P.y,pr.cx-P.x)+(Math.random()-.5)*(i<30?2.4:6.283)/* away from you if it can, any way if not */,r=10+Math.random()*5,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;let ok=rolFree(x,y);for(let k=0;ok&&k<8;k++){const b=k/8*6.283;ok=rolFree(x+Math.cos(b)*RL.RING,y+Math.sin(b)*RL.RING)}if(ok)best=[x,y]}
  if(best){pr.hx=best[0];pr.hy=best[1]}{const M=rollers.filter(o=>o.pr===pr&&rollerLive(o));if(M.length){pr.cx=M.reduce((s,o)=>s+o.x,0)/M.length;pr.cy=M.reduce((s,o)=>s+o.y,0)/M.length}}
  for(const o of rollers)if(o.pr===pr&&rollerLive(o)){o.st='sleep';o.k=0;o.ram=0;o.chg=0;o.t2=0}}
/* a step it may take: clear ground; a ledge stops it from below, but it rolls off a lip from the top */
function rolGo(e,x,y){if(!rolFree(x,y))return false;if(!LDG)return true;const a=Math.floor(e.x)+Math.floor(e.y)*W,b=Math.floor(x)+Math.floor(y)*W;if(a===b)return true;const k=ldgOk(a,b);if(k===2&&!(t-(e.hopT??-9)<RL.HOP))e.hopT=t/* off a lip: a little hop */;return k>0}
function rolStudio(e){const a=STUDIO.anim||'idle';if(a==='walk'){e.st='roll';e.fr=(e.fr||0)+1/60*9}else{e.st=a==='shut'?'shut':'stare';e.fr=0}}
function rollerUpdate(dt0){if(!rollers.length)return;
  for(const e of rollers){e.flash-=dt0;const dt=crT(e,dt0);e.k+=dt;e.cd-=dt;e.tk-=dt;e.chg-=dt;if(e.studio){rolStudio(e);continue}if(e.pin)continue;
    if(e.st==='die'){if(e.k>.6)e.gone=1;continue}
    const fi=fidx(e.x,e.y);if(fi>=0&&fire[fi]>0)hurtRoller(e,3*dt);if(e.st==='die')continue;
    const d=Math.hypot(P.x-e.x,P.y-e.y),toP=Math.atan2(P.y-e.y,P.x-e.x),live=state==='play'&&P.hp>0;
    const pr=e.pr||(e.pr={ph:0,t:-1,cx:e.x,cy:e.y,hx:e.x,hy:e.y,at:0}),pa=rollers.find(o=>o!==e&&o.g===e.g&&rollerLive(o)&&!o.studio),awake=e.st!=='sleep';
    if(pr.t!==t){pr.t=t;pr.ph+=RL.SPIN*dt*(pr.ri?RL.RING/(RL.RING+pr.ri*RL.RSTEP):1);
      /* pairs that have seen you share one set of rings round you: the first in, the innermost; each ring a step out, turning in step with the first */
      if(awake){const A=[...new Set(rollers.filter(o=>rollerLive(o)&&o.st!=='sleep'&&o.pr).map(o=>o.pr))].sort((a,b)=>a.wk-b.wk);pr.ri=A.indexOf(pr);if(pr.ri>0&&!A.some(q=>q!==pr&&rollers.some(o=>o.pr===pr&&o.st==='stare'))){const q=A[0];pr.ph=q.ph+pr.ri*Math.PI/4}}else pr.ri=0;/* the pair's ring turns once a frame, round their spot while idle, round you once awake */
      if(awake&&live&&(SANC.hid||t-Math.max(pr.hit||0,pr.wk||0)>RL.BORED))rolBored(e,pr);
      else if(awake&&live){pr.cx=P.x;pr.cy=P.y;pr.at-=dt;pr.lap=(pr.lap||0)+RL.SPIN*dt;if(pr.at<=0&&pr.lap>=(pr.need||6.283)){/* a full lap round you before the first ram, half a lap at least between rams */pr.lap=0;pr.need=Math.PI;/* now and then one of them, picked at random, breaks off and rams you */pr.at=RL.ATK[0]+Math.random()*RL.ATK[1];const c=rollers.filter(o=>o.g===e.g&&o.st==='roll'&&!(o.ram>0)&&o.rc<=0&&sightClr(o.x,o.y,P.x,P.y));if(c.length){const o=c[Math.floor(Math.random()*c.length)];o.ram=RL.RAMT;sfx('skit')}}}
      else{const dx=pr.hx-pr.cx,dy=pr.hy-pr.cy,dd=Math.hypot(dx,dy),st=Math.min(dd,RL.WANDER*dt);if(dd>1e-3){pr.cx+=dx/dd*st;pr.cy+=dy/dd*st}}/* idle: the ring drifts back to (or off to) its spot */}
    if(e.st==='sleep'){/* idling: the pair roll round their spot, eyes shut, till you walk within a couple of tiles of one */
      if(live&&!SANC.hid&&d<RL.WAKE&&!(pr.cool>t)&&sightClr(e.x,e.y,P.x,P.y)){for(const o of rollers)if(o.g===e.g&&o.st==='sleep'){o.st='roll';o.k=0}pr.wk=t;pr.lap=0;pr.need=2*Math.PI;pr.ph=Math.atan2(e.y-P.y,e.x-P.x)-e.sl*Math.PI;pr.at=RL.ATK0+Math.random()*RL.ATK[1]*.5;sfx('skit')}
      rolMove(e,pr,dt,0);continue}
    if(!live){e.vx=e.vy=0;continue}/* once awake it never gives up on you */
    const seen=rolWatched(e),fa=(P.d8??2)*Math.PI/4,off=o=>Math.abs(angW(Math.atan2(o.y-P.y,o.x-P.x)-fa));
    e.ram-=dt;e.rc-=dt;
    if(e.st==='stare'){/* the eye open and on you, but it keeps circling: you have to track it to hurt it. Only one of a pair stares at a time: the one you look straight at */rolMove(e,pr,dt,0);e.h=toP;if(pa&&pa.st==='stare'&&off(pa)<off(e)){e.st='roll';e.k=0;e.t2=0}else if(!seen||e.ram>0){e.t2=(e.t2||0)+dt;if(e.t2>=RL.REACT||e.ram>0){e.st='roll';e.k=0;e.t2=0;sfx('skit')}}else e.t2=0}
    else if(e.st==='roll'){/* eye shut: circling you with its partner, or ramming */if(seen&&!(e.ram>0)&&!(pa&&pa.st==='stare'&&off(pa)<off(e))){e.t2=(e.t2||0)+dt;if(e.t2>=RL.REACT){e.st='stare';e.k=0;e.t2=0;continue}}else e.t2=0;
      rolMove(e,pr,dt,e.ram>0)}
    /* the spikes: touching it hurts; rolling into you knocks you back */
    if(d<RL.BODY+.35&&e.cd<=0){e.cd=.9;hurtPlayer(1,e);const kb=e.st==='roll'?7:4;P.vx=Math.cos(toP)*kb;P.vy=Math.sin(toP)*kb;shake=Math.max(shake,.3);burst(P.x,P.y,5,'#7c3a5a',2.5);if(e.st==='roll'){e.vx*=-.4;e.vy*=-.4;e.ram=0;e.rc=RL.RAMC}}
    if(e.ram<=0&&e.ram>-dt*1.5)e.rc=Math.max(e.rc,RL.RAMC)/* a ram that missed: back to the ring for a moment */
    if(d<RL.BODY+.3&&d>0){const p=RL.BODY+.3-d,nx=e.x-Math.cos(toP)*p,ny=e.y-Math.sin(toP)*p;if(rolGo(e,nx,ny)){e.x=nx;e.y=ny}}
    for(const o of rollers)if(o!==e&&rollerLive(o)){const dx=e.x-o.x,dy=e.y-o.y,dd=Math.hypot(dx,dy);if(dd<1.3&&dd>0){const p=(1.3-dd)*.5;if(rolGo(e,e.x+dx/dd*p,e.y+dy/dd*p)){e.x+=dx/dd*p;e.y+=dy/dd*p}}}}
  rollers=rollers.filter(e=>!e.gone)}
