// EYEBALL ROLLER: a ball of matted blue hair bristling with horn spikes, about as tall as his eyes, with one huge bloodshot eye in its front.
// While you look at it, it sits and stares at you, eye open. The moment you turn your back it shuts the eye and rolls at you.
// Rolling, eye shut, it is only a spike ball. Built from parts
// (pmGrid) and lit like the bog's creatures (pmLit); the iris is kept red (EYE_RED), so the eye glow gives it its hard halo and an open eye
// shows in the dark. No shadow on the ground.
piece('eyeball_roller',{kind:'creature',bug:'roll',label:'Eyeball roller',studio:['roll'],drawnBy:'drawRoller via rollerQueue (creatures/eye-roller.js)'});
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
function rolGrid(v,pose,fr){if(v===4&&pose==='open')pose='shut';/* from behind the eye is out of sight: it would only peek over the top */const k=v+'|'+pose+'|'+fr;let G=RL.g.get(k);if(!G){G=pmGrid(rolParts(pose,fr,v),PM_ANG[v],RL_W,RL_H,RL_OX,RL_OY,{step:2,sq:Math.SQRT1_2/* round on screen, like every round thing in the view */});RL.g.set(k,G)}return G}
function rolArt(v,mir,pose,fr,L){const k=v+'|'+mir+'|'+pose+'|'+fr+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=RL.c.get(k);if(c)return c;if(RL.c.size>300)RL.c.clear();
  c=pmLit(rolGrid(v,pose,fr),RL_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,RL_OX,{I:EYE_RED},null,mir);RL.c.set(k,c);return c}
function drawRoller(e){if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawRoller(e),TS*1.1,1.2);if(NESA&&!drawRoller.k){drawRoller.k=1;try{nesKeep(()=>drawRoller(e))}finally{drawRoller.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*4-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0,
    pose=e.st==='roll'?'roll':e.st==='stare'?'open':'shut'/* asleep or dying: shut */,fr=pose==='roll'?Math.floor(e.fr||0)%3:0,L=pmLight(e),c=rolArt(v,mir,pose,fr,L);
  if(e.st==='die'&&Math.floor(e.k*16)%2)return;/* dying: it blinks out */ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow on the ground under it */ctx.drawImage(c,px-RL_OX*u,fy-RL_OY*u,c.width*u,c.height*u);ctx.restore();
  if(e.hp<e.max&&e.st!=='die')(draw.fbars||(draw.fbars=[])).push([px,fy-u*22,Math.max(0,e.hp/e.max)])/* a life bar once hurt */}
function rollerQueue(vis){for(const e of rollers)if(vis(e.x,e.y)&&SEEN(e.x,e.y,e))draw.dq.push([depthRow(e.x,e.y),()=>drawRoller(e),e.x,e.y])}
/* how it behaves: asleep (a spike ball sitting still) until you come near in its sight. Awake, it watches which way you face: while you look
   its way it stops dead and stares at you, eye open; the moment your back is turned it shuts the eye and rolls at you. Its spikes hurt
   whenever you touch it, and rolling into you knocks you back. Fire, the blade and bombs hurt it */
Object.assign(RL,{RING:2.4/* the ring round you: the pair 4-5 tiles apart */,SPIN:1.4/* radians a second round the ring */,BACK:1.1/* how far off your back it must be to ram */,RAMT:1.3,RAMC:1.1,HP:24,V:6.8/* faster than you: turning your back on it never outruns it */,WAKE:9,LOOK:1.2/* half the cone you see it in, radians */,
  REACT:.12/* how quick it is to open or shut */,LOST:18,BODY:.55});
function rolFree(x,y){const r=.4;for(const[a,b]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const tx=Math.floor(x+a),ty=Math.floor(y+b);if(isSolid(tx,ty))return false;const G=gard;if(G&&G.pools)for(const Q of G.pools)if(gPondD(Q,x+a,y+b)<.3)return false}return true}
function rollerLive(e){return e.st!=='die'}
/* does he face it: his facing within the cone, and nothing between */
function rolWatched(e){const fa=(P.d8??2)*Math.PI/4,to=Math.atan2(e.y-P.y,e.x-P.x);return Math.abs(angW(to-fa))<RL.LOOK&&sightClr(P.x,P.y,e.x,e.y)}
function hurtRoller(e,d){if(!rollerLive(e))return;if(e.st==='sleep'){e.st='stare';e.k=0}
  /* eye shut it's all spikes: nothing gets through; only a hit while the eye is open hurts it */
  if(e.st!=='stare'){if(!(e.tk>0)){e.tk=.35;sfx('clang');burst(e.x,e.y-.3,4,'#c0607e',2)}return}
  e.hp-=d;e.flash=.1;
  /* hurt one and its partner comes rolling at you, watched or not */
  for(const o of rollers)if(o!==e&&o.g===e.g&&rollerLive(o)&&!o.studio){if(o.st!=='roll')sfx('skit');o.st='roll';o.k=0;o.t2=0;o.chg=2.5}
  if(e.hp<=0){e.st='die';e.k=0;bigKills++;fuelKillDrop(e.x,e.y);bestNote('roll');award('roll');sfx('agony');splatter(e.x,e.y,1.6,null);burst(e.x,e.y,18,'#7c3a5a',4)}}
/* a few in the forest, out on open dry ground, well apart and away from where you come in */
function rollerPlace(){rollers=[];const G=gard;if(!G||!G.forest||G.crag||G.road)return;const[rx,ry,rw,rh]=G.rect,cand=[];
  for(let y=ry+4;y<ry+rh-4;y++)for(let x=rx+4;x<rx+rw-4;x++){const k=x+y*W;if(solid[k]||Math.hypot(x+.5-L1.start[0],y+.5-L1.start[1])<22)continue;if(rolFree(x+.5,y+.5)&&rolFree(x-.5,y+.5)&&rolFree(x+1.5,y+.5))cand.push([x+.5,y+.5])}
  /* always in twos: three pairs, each pair 4-5 tiles apart, waking together */
  const mk=(x,y,g,sl,pr)=>({kind:'roll',x,y,x0:x,y0:y,h:Math.random()*6.283,st:'sleep',k:0,fr:0,hp:RL.HP,max:RL.HP,flash:0,cd:0,vx:0,vy:0,g,sl,pr,ram:0,rc:0});
  for(let tr=0,g=0;tr<3000&&g<3&&cand.length;tr++){const[x,y]=cand[Math.floor(Math.random()*cand.length)];if(rollers.some(e=>Math.hypot(e.x-x,e.y-y)<16))continue;
    const a=Math.random()*6.283,r2=4+Math.random(),x2=x+Math.cos(a)*r2,y2=y+Math.sin(a)*r2;if(!rolFree(x2,y2)||!sightClr(x,y,x2,y2))continue;
    const pr={ph:0,t:-1};rollers.push(mk(x,y,g,0,pr),mk(x2,y2,g,1,pr));g++}}
function rolStudio(e){const a=STUDIO.anim||'idle';if(a==='walk'){e.st='roll';e.fr=(e.fr||0)+1/60*9}else{e.st=a==='shut'?'shut':'stare';e.fr=0}}
function rollerUpdate(dt){if(!rollers.length)return;
  for(const e of rollers){e.flash-=dt;e.k+=dt;e.cd-=dt;e.tk-=dt;e.chg-=dt;if(e.studio){rolStudio(e);continue}if(e.pin)continue;
    if(e.st==='die'){if(e.k>.6)e.gone=1;continue}
    const fi=fidx(e.x,e.y);if(fi>=0&&fire[fi]>0)hurtRoller(e,3*dt);if(e.st==='die')continue;
    const d=Math.hypot(P.x-e.x,P.y-e.y),toP=Math.atan2(P.y-e.y,P.x-e.x),live=state==='play'&&P.hp>0;
    if(e.st==='sleep'){if(live&&d<RL.WAKE&&sightClr(e.x,e.y,P.x,P.y))for(const o of rollers)if(o.g===e.g&&o.st==='sleep'){o.st='roll';o.k=0;o.h=Math.atan2(P.y-o.y,P.x-o.x);if(o.pr)o.pr.ph=Math.atan2(o.y-P.y,o.x-P.x)-o.sl*Math.PI;sfx('skit')}continue}
    if(!live){e.vx=e.vy=0;continue}/* once awake it never gives up on you */
    const seen=rolWatched(e);
    const pa=rollers.find(o=>o!==e&&o.g===e.g&&rollerLive(o)&&!o.studio),fa=(P.d8??2)*Math.PI/4,off=o=>Math.abs(angW(Math.atan2(o.y-P.y,o.x-P.x)-fa));
    if(e.st==='stare'){/* stock still, the eye on you; it turns to keep you in it. Only one of a pair stares at a time: the one you look straight at */e.vx=e.vy=0;e.h=toP;if(pa&&pa.st==='stare'&&off(pa)<off(e)){e.st='roll';e.k=0;e.t2=0}else if(!seen){e.t2=(e.t2||0)+dt;if(e.t2>=RL.REACT){e.st='roll';e.k=0;e.t2=0;sfx('skit')}}else e.t2=0}
    else if(e.st==='roll'){/* eye shut. The pair circle you together, on opposite sides of a ring; whichever is behind you rams you */if(seen&&!(e.chg>0)&&!(e.ram>0)&&!(pa&&pa.st==='stare'&&off(pa)<off(e))){e.t2=(e.t2||0)+dt;if(e.t2>=RL.REACT){e.st='stare';e.k=0;e.t2=0;e.vx=e.vy=0;continue}}else e.t2=0;
      const pr=e.pr||(e.pr={ph:0,t:-1}),toE=Math.atan2(e.y-P.y,e.x-P.x);
      if(pr.t!==t){pr.t=t;pr.ph+=RL.SPIN*dt}/* the ring turns once a frame for the pair */
      if(pa&&pa.st==='stare')pr.ph=Math.atan2(pa.y-P.y,pa.x-P.x)-pa.sl*Math.PI/* its partner stares: it swings round to the far side */;
      e.ram-=dt;e.rc-=dt;
      if(!(e.ram>0)&&e.rc<=0&&!(pa&&pa.ram>0)&&(e.chg>0||(pa&&pa.st==='stare')||Math.abs(angW(toE-fa))>Math.PI-RL.BACK)&&sightClr(e.x,e.y,P.x,P.y)){e.ram=RL.RAMT;sfx('skit')}
      let tx=P.x,ty=P.y,v=RL.V*1.1;if(!(e.ram>0)){const a=pr.ph+e.sl*Math.PI+.6/* aim a little ahead round the ring */;tx=P.x+Math.cos(a)*RL.RING;ty=P.y+Math.sin(a)*RL.RING;v=RL.V*.8}
      const[sx,sy]=e.ram>0||!sightClr(e.x,e.y,tx,ty)?steerH(e.x,e.y,P.x,P.y):dirTo(e.x,e.y,tx,ty),l=Math.hypot(sx,sy)||1,ac=Math.min(1,dt*8);e.vx+=(sx/l*v-e.vx)*ac;e.vy+=(sy/l*v-e.vy)*ac;
      const nx=e.x+e.vx*dt,ny=e.y+e.vy*dt;if(rolFree(nx,e.y))e.x=nx;else e.vx*=-.3;if(rolFree(e.x,ny))e.y=ny;else e.vy*=-.3;
      const sp=Math.hypot(e.vx,e.vy);if(sp>.2)e.h=Math.atan2(e.vy,e.vx);e.fr=(e.fr||0)+dt*sp*2.2/* the spikes turn as fast as it goes */}
    /* the spikes: touching it hurts; rolling into you knocks you back */
    if(d<RL.BODY+.35&&e.cd<=0){e.cd=.9;hurtPlayer(1);const kb=e.st==='roll'?7:4;P.vx=Math.cos(toP)*kb;P.vy=Math.sin(toP)*kb;shake=Math.max(shake,.3);burst(P.x,P.y,5,'#7c3a5a',2.5);if(e.st==='roll'){e.vx*=-.4;e.vy*=-.4;e.ram=0;e.rc=RL.RAMC}}
    if(d<RL.BODY+.3&&d>0){const p=RL.BODY+.3-d,nx=e.x-Math.cos(toP)*p,ny=e.y-Math.sin(toP)*p;if(rolFree(nx,ny)){e.x=nx;e.y=ny}}
    for(const o of rollers)if(o!==e&&rollerLive(o)){const dx=e.x-o.x,dy=e.y-o.y,dd=Math.hypot(dx,dy);if(dd<1.3&&dd>0){const p=(1.3-dd)*.5;if(rolFree(e.x+dx/dd*p,e.y+dy/dd*p)){e.x+=dx/dd*p;e.y+=dy/dd*p}}}}
  rollers=rollers.filter(e=>!e.gone)}
