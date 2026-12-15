// EYEBALL ROLLER: a ball of matted blue hair bristling with horn spikes, about as tall as his eyes, with one huge bloodshot eye in its front.
// While you look at it, it sits and stares at you, eye open. The moment you turn your back it shuts the eye and rolls at you.
// Rolling, eye shut, it is only a spike ball. Built from parts
// (pmGrid) and lit like the bog's creatures (pmLit); the iris is kept red (EYE_RED), so the eye glow gives it its hard halo and an open eye
// shows in the dark. No shadow on the ground.
piece('eyeball_roller',{kind:'creature',bug:'roll',label:'Eyeball roller',studio:['roll'],drawnBy:'drawRoller via rollerQueue (creatures/eye-roller.js)'});
let rollers=[];
const RL={R:8/* the ball's radius, art px */,SP:5/* spike length */,c:new Map(),g:new Map()};
const RL_RAMP={b:['#0a1228','#183165','#3a5e83','#4a6e93']/* the hair: dusky blue */,d:['#050a18','#0e1e44','#183165','#2c55a0']/* its darker tufts */,h:['#2c2a22','#6e6852','#b0a684','#b0a684']/* the spikes: horn */,
  e:['#3f263f','#7c533e','#d06a50','#d06a50']/* the eye's white: a sore, fleshy orange-red, never white */,v:['#1a0c10','#3f263f','#5a1841','#5a1841']/* its veins */};
/* the spikes: rings round the axis it rolls on (y), every ring 6 spikes, so a turn of 60 degrees brings the ball back to itself; one spike
   out of each side. Spikes too near the eye are left off while it sits (they'd cover it) */
const RL_SPK=(()=>{const S=[];for(const[lat,off]of[[0,0],[50,30],[-50,30]])for(let i=0;i<6;i++){const a=(i*60+off)*Math.PI/180,l=lat*Math.PI/180;S.push([Math.cos(l)*Math.cos(a),Math.sin(l),Math.cos(l)*Math.sin(a)])}
  S.push([0,1,0],[0,-1,0]);return S})();
const RL_TILT=.6;/* the eye looks forward and up a little, at you in the 3/4 view */
/* pose: 'open' sitting, staring; 'shut' sitting, eye closed; 'roll' rolling (fr 0..2: the ball turned 0, 20, 40 degrees, so the three drawings loop) */
function rolParts(pose,fr,ang=Math.PI/2){const P=[],R=RL.R,L=RL.SP,cz=R+L*.5,roll=pose==='roll',ph=roll?-(fr||0)*20*Math.PI/180:0,cp=Math.cos(ph),sp=Math.sin(ph),
  rot=(x,z)=>[x*cp-z*sp,x*sp+z*cp],ct=Math.cos(RL_TILT),st=Math.sin(RL_TILT),vx=Math.sin(ang)*Math.SQRT1_2,vy=Math.cos(ang)*Math.SQRT1_2,vz=Math.SQRT1_2/* toward you, in its own space */;
  P.push({x:0,y:0,z:cz,a:R,b:R,c:R,m:'b',g:'b',mot:1,m2:'d'});/* the hairy ball */
  for(const[dx,dy,dz]of RL_SPK){if(pose==='open'&&dx*ct+dz*st>.5)continue;/* the eye's place (shut, it bristles all over: just a spike ball) */const[rx,rz]=rot(dx,dz);if(rx*vx+dy*vy+rz*vz>.45)continue;/* one pointing at you would show end-on as a stub, not a spike: only those seen side-on are drawn */
    for(let k=0;k<=6;k++){const f=k/6,d=R-.5+f*L,r=1.25-f*1.0;P.push({x:rx*d,y:dy*d,z:cz+rz*d,a:r,b:r,c:r,m:'h',g:'s'+dx+dy+dz})}}
  if(roll)return P;
  /* the eye: a big bulging ball set in the front, ringed by a lip of hair. (f,r,u): forward along its gaze, to its right, up */
  const rE=R*.8,o=R*.36,at=(f,r,u)=>({x:(o+f)*ct-u*st,y:r,z:cz+(o+f)*st+u*ct});
  for(let i=0;i<16;i++){const a=i/16*6.283;P.push({...at(rE*.35,Math.cos(a)*rE*1.02,Math.sin(a)*rE*1.02),a:1.3,b:1.3,c:1.3,m:'b',g:'b'})}
  if(pose==='shut'){P.push({...at(.5,0,0),a:rE*1.03,b:rE*1.03,c:rE*1.03,m:'b',g:'b'});/* the lids, hair over it, the spikes standing through */
    return P}
  P.push({...at(0,0,0),a:rE,b:rE,c:rE,m:'e'});
  /* bloodshot: thin veins wandering in from the rim toward the iris */
  for(let i=0;i<6;i++){const ps=i/6*6.283+.5;for(let th=1.3;th>.85-(i%2)*.15;th-=.09){const q=ps+Math.sin(th*8+i*2)*.22,s=Math.sin(th);P.push({...at(rE*Math.cos(th)*1.03,rE*s*Math.cos(q)*1.03,rE*s*Math.sin(q)*1.03),a:.3,b:.3,c:.3,m:'v'})}}
  P.push({...at(rE-1.3,0,0),a:2.3,b:2.3,c:2.3,m:'I'});/* the iris: kept red, the glow's */
  P.push({...at(rE-.1,0,0),a:1.2,b:1.2,c:1.2,m:'K'});/* the pupil */
  return P}
const RL_W=44,RL_H=40,RL_OX=22,RL_OY=30;
function rolGrid(v,pose,fr){if(v===4&&pose==='open')pose='shut';/* from behind the eye is out of sight: it would only peek over the top */const k=v+'|'+pose+'|'+fr;let G=RL.g.get(k);if(!G){G=pmGrid(rolParts(pose,fr,PM_ANG[v]),PM_ANG[v],RL_W,RL_H,RL_OX,RL_OY,{step:2,sq:Math.SQRT1_2/* round on screen, like every round thing in the view */});RL.g.set(k,G)}return G}
function rolArt(v,mir,pose,fr,L){const k=v+'|'+mir+'|'+pose+'|'+fr+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=RL.c.get(k);if(c)return c;if(RL.c.size>300)RL.c.clear();
  c=pmLit(rolGrid(v,pose,fr),RL_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,RL_OX,{I:EYE_RED},null,mir);RL.c.set(k,c);return c}
function drawRoller(e){if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawRoller(e),TS*1.1,1.2);if(NESA&&!drawRoller.k){drawRoller.k=1;try{nesKeep(()=>drawRoller(e))}finally{drawRoller.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*4-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0,
    pose=e.st==='roll'?'roll':e.st==='stare'?'open':'shut',fr=pose==='roll'?Math.floor(e.fr||0)%3:0,L=pmLight(e),c=rolArt(v,mir,pose,fr,L);
  ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow on the ground under it */ctx.drawImage(c,px-RL_OX*u,fy-RL_OY*u,c.width*u,c.height*u);ctx.restore()}
function rollerQueue(vis){for(const e of rollers)if(vis(e.x,e.y)&&SEEN(e.x,e.y,e))draw.dq.push([depthRow(e.x,e.y),()=>drawRoller(e),e.x,e.y])}
/* for now only the studio moves it: staring, eye shut, or rolling on the spot (the three drawings looping) */
function rollerUpdate(dt){for(const e of rollers){e.flash-=dt;e.k+=dt;if(!e.studio)continue;const a=STUDIO.anim||'idle';
  if(a==='walk'){e.st='roll';e.fr=(e.fr||0)+dt*9}else{e.st=a==='shut'?'shut':'stare';e.fr=0}}}
