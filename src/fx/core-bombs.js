// HIS BOMBS TAKE THE CORE'S ELEMENT, as his magic does: the fire core's burn and blow things up (explode, player/actions.js; drawBoom, bomb-blast.js) and leave a ring of burning ground (fireBomb, below); the others keep the blow, weaker,
// and leave something of their own. What each does is its element's `bomb` (ELEM, elements.js):
//   k      how much of the fire bomb's harm its burst does. Any core's bomb breaks what only a bomb can (cracked walls, statues), tears webs and hurts a nest in full
//   snd, ring  its sound, over the boom; the colour of the ring that runs out from it
//   dome   {R tiles, T s, slow}: a dome of cold stands where it went off: fire that flies into it goes out (fireballs, a creature's breath) and floor fires under it die, and creatures inside move,
//          turn and strike at `slow` of their speed. It shelters whatever is inside from fire, not from teeth
//   chill  its burst counts as this many hits of frost on every part it catches that can freeze (a dragon's wings and head: foe.chill, creature-hooks.js), as far as the dome will reach
//   stun   s: everything within R tiles of it that he could see is held still, and its bolts leap on from each to whatever is within `leap` tiles (up to `jumps` of them), which are held too
// The great bosses are too big to slow or stun (crBig). Any creature's own update runs on crT(e, dt), so both work on every one of them.
let domes=[],bzaps=[],crHeld=new Set(),fireRings=[],crBurn=new Map(),crThrown=new Map();
const DOME={GROW:.22,MELT:.9,FPS:10,LUMPS:15,cv:new Map()};
function coreBombReset(){domes=[];bzaps=[];fireRings=[];crBurn.clear();crThrown.clear();for(const e of crHeld)e.zapS=e.chlS=0;crHeld=new Set()}
/* a creature's own time: the frame's, slowed in the cold, next to none while it is stunned. The dying are let be. (Never quite 0: some work out their speed from it) */
const crT=(e,dt)=>e.st==='die'||e.dead?dt:e.zapS>0?dt*.02:e.chlS>0?dt*ELEM.cold.bomb.dome.slow:dt,crStunned=e=>!!e&&e.zapS>0;
/* too big for it: the dragons, the great head, the great dragonfly, a centipede queen */const crBig=e=>skulls.includes(e)||cents.includes(e)&&BC(e)||dfbs.includes(e)||dragons.includes(e);
function crHold(e,k,s){if(crBig(e))return;if(k==='zapS'&&!(e.zapS>0)&&e.st==='hold'&&grabHolds(e)){/* its grip goes */grabLetGo(e);e.st='rec';e.k=0;e.cd=Math.max(e.cd||0,1.6)}e[k]=Math.max(e[k]||0,s);crHeld.add(e)}
/* the bomb of element el has gone off at x,y (its blow is explode's) */
function coreBomb(el,x,y,lf){const B=ELEM[el].bomb;sfx(B.snd);rings.push({x,y,r:.4,life:.45,c:B.ring,lf});rings.push({x,y,r:.2,life:.6,slow:1,c:ELEM[el].pal[1].join(','),lf});
  if(B.chill)bogFoeChill(x,y,B.dome.R,B.chill);
  if(B.dome){domes.push({x,y,k:0,el,lf,sd:Math.random()*9});FJ.el=el;/* cold powder blown out along the ground, hanging as it thins; and splinters */
    for(let i=0;i<46;i++){const a=i/46*6.283+rnd(-.07,.07),v=rnd(2.5,6.5);FJ.W.push({c:el,x:x+Math.cos(a)*.3,y:y+Math.sin(a)*.3,h:rnd(.05,.5),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:0,age:0,life:rnd(.25,.42),r0:rnd(2,3.6),hh:1.1})}for(let i=0;i<22;i++){const a=Math.random()*6.283,v=rnd(2,5);elChips(el,x,y,.4,Math.cos(a)*v,Math.sin(a)*v,1)}}
  if(B.stun){const F=elFoes(el),gap=(a,b,f)=>Math.max(0,Math.hypot(f[0]-a,f[1]-b)-f[3]),on=new Map(),L=[];let n=0;
    for(const f of F)if(!f[4]&&!on.has(f[2])&&gap(x,y,f)<=B.R&&losClear(x,y,f[0],f[1])){on.set(f[2],f);L.push([null,f])}
    /* on from each of those to the nearest one not reached yet */for(let i=0;i<L.length&&n<B.jumps;i++){const a=L[i][1];let to=null,bd=B.leap;for(const f of F){if(f[4]||on.has(f[2]))continue;const d=Math.max(0,gap(a[0],a[1],f)-a[3]);if(d<bd&&losClear(a[0],a[1],f[0],f[1])){bd=d;to=f}}if(to){on.set(to[2],to);L.push([a,to]);n++;
      for(let q=0;q<B.hits;q++)elHits.push({x:to[0],y:to[1],vx:(to[0]-a[0])*.01,vy:(to[1]-a[1])*.01,life:.001,d:1,el})}}
    for(const e of on.keys())crHold(e,'zapS',B.stun);bzaps.push({x,y,k:0,nx:0,el,L})}}
/* the cold at a spot (z tiles off the ground) */const domeR=d=>ELEM[d.el].bomb.dome.R*Math.min(1,d.k/DOME.GROW);
function domeAt(x,y,z=0){for(const d of domes){const q=Math.hypot(x-d.x,y-d.y),R=domeR(d);if(q<R&&z*z<R*R-q*q)return d}return null}
/* fire has gone out on it at x,y,z: a puff of cold, a glint, a hiss */
function domeSnuff(d,x,y,z,n=4){sfx('snuff');d.gl=[x-d.x,z,d.k];for(let i=0;i<n;i++)FJ.W.push({c:d.el,x:x+rnd(-.1,.1),y:y+rnd(-.1,.1),h:Math.max(.1,z)+rnd(-.1,.15),vx:rnd(-.8,.8),vy:rnd(-.5,.5),vh:0,age:0,life:rnd(.2,.38),r0:rnd(2,3.4),hh:1});elChips(d.el,x,y,Math.max(.2,z),(x-d.x)*.8,(y-d.y)*.8,2)}
/* THE FIRE BOMB, after its blast. ring: the ground burns in a ring, R tiles off, W wide to either side of its line, for T s: whatever crosses it takes HITS of his own fire's hits every EVERY s; it never hurts him.
   burn: what the blast reached (R) and didn't kill burns on for T s, at HITS each time.  push: small things (r or less) within R are thrown back, V tiles/s at the middle, less farther out, for T s */
const FBM={EVERY:.1,ring:{R:2.7,W:.4,T:3,HITS:2},burn:{R:3,T:1.6,HITS:1},push:{R:4.6,r:.6,V:13,T:.28}};let fbmT=0;
function fireBomb(x,y,lf){const G=FBM.ring,B=FBM.burn,U=FBM.push,S=[],n=Math.round(G.R*6.283/.3);
  for(let i=0;i<n;i++){const a=(i+rnd(-.25,.25))/n*6.283,r=G.R+rnd(-.12,.12),sx=x+Math.cos(a)*r,sy=y+Math.sin(a)*r,i0=Math.floor(sx),j0=Math.floor(sy),k=i0+j0*W;if(i0<0||j0<0||i0>=W||j0>=H||isSolid(i0,j0)||pit&&pit[k]||water&&water[k]||wetTile(sx,sy)||!losClear(x,y,sx,sy))continue;S.push([sx,sy,Math.random()*6.283,rnd(.75,1.15)]);burnWeb(k);if(sticky[k]>.05)ignite(k,false)}
  if(S.length)fireRings.push({x,y,k:0,S,lf});
  const done=new Set();for(const f of elFoes('fire')){const e=f[2],d=Math.hypot(f[0]-x,f[1]-y);if(done.has(e)||d-f[3]>U.R||!losClear(x,y,f[0],f[1]))continue;if(!f[4]&&d-f[3]<B.R)crBurn.set(e,B.T);
    if(d<U.R&&f[3]<=U.r&&!e.segs&&!crBig(e)&&!e.giant&&e.st!=='hold'){done.add(e);const v=U.V*(1-.6*d/U.R),a=d>.05?Math.atan2(f[1]-y,f[0]-x):Math.random()*6.283;crThrown.set(e,[Math.cos(a)*v,Math.sin(a)*v,U.T,f[3]])}}}
/* room for a thrown thing: no wall, hole, water or change of level under it */
const throwOk=(x,y,r,x0,y0)=>{const k0=Math.floor(x0)+Math.floor(y0)*W;for(const[a,b]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const i=Math.floor(x+a),j=Math.floor(y+b),k=i+j*W;if(i<1||j<1||i>=W-1||j>=H-1||isSolid(i,j)||pit&&pit[k]||lvl&&lvl[k]!==lvl[k0])return false}return!wetTile(x,y)||wetTile(x0,y0)};
function fireBombTick(dt){for(const[e,q]of crThrown){if(e.dead||e.gone||(q[2]-=dt)<=0){crThrown.delete(e);continue}const s=q[2]/FBM.push.T,r=Math.min(.35,q[3]);for(const[dx,dy]of[[q[0]*s*dt,0],[0,q[1]*s*dt]])if(throwOk(e.x+dx,e.y+dy,r,e.x,e.y)){e.x+=dx;e.y+=dy}}
  if(!fireRings.length&&!crBurn.size)return;for(const g of fireRings){g.k+=dt;/* cold puts out what it covers */if(domes.length)g.S=g.S.filter(s=>{const d=domeAt(s[0],s[1],.1);if(d)domeSnuff(d,s[0],s[1],.1,2);return!d})}
  fireRings=fireRings.filter(g=>g.k<FBM.ring.T&&g.S.length);for(const[e,s]of crBurn)if(e.dead||e.gone||e.st==='die'||e.chlS>0||s<=dt)crBurn.delete(e);else crBurn.set(e,s-dt);
  if((fbmT-=dt)>0)return;fbmT=FBM.EVERY;const lit=new Set();
  for(const f of elFoes('fire')){if(f[4])continue;const e=f[2],hit=(n,x,y)=>{for(let i=0;i<n;i++)elHits.push({x:f[0],y:f[1],vx:(f[0]-x)*.01,vy:(f[1]-y)*.01,life:.001,d:.1})};
    if(crBurn.has(e)&&!lit.has(e)){lit.add(e);hit(FBM.burn.HITS,f[0],f[1]-1);/* flames on it, climbing */for(let i=0;i<2;i++)FJ.W.push({x:f[0]+rnd(-.6,.6)*Math.max(.25,Math.min(.8,f[3])),y:f[1]+.05,h:(e.z||0)/16+rnd(.15,.6),vx:rnd(-.2,.2),vy:0,vh:rnd(1.2,2.2),age:0,life:rnd(.2,.36),r0:rnd(1.8,2.8),hh:1})}
    if(!((e.z||0)>16))for(const g of fireRings){const d=Math.hypot(f[0]-g.x,f[1]-g.y),q=FBM.ring.W+Math.min(f[3],.8);if(Math.abs(d-FBM.ring.R)<q&&g.S.some(s=>Math.hypot(s[0]-f[0],s[1]-f[1])<q)){hit(FBM.ring.HITS,g.x,g.y);break}}}}
/* the ring as it burns: heat laid into the same field as every other fire (foeBallHeat), low tongues that leap and sink each on its own beat; it springs up at once and at the end sinks and goes out in gaps */
function fireRingHeat(st){for(const g of fireRings){const T=FBM.ring.T,up=Math.min(1,g.k/.15),z=g.lf||0;for(const[x,y,p,s]of g.S){const l=T-g.k-(p/6.283)*.7;if(l<=0)continue;const f=up*Math.min(1,l/.5)*s,w=.5+.5*Math.sin(t*11+p*3);st(x,y,z,4.2*f,1.15*f);st(x+Math.sin(t*7+p)*.05,y,z+.2*f,3.2*f,.95*f);st(x+Math.sin(t*9+p)*.09,y,z+(.36+.2*w)*f,2.6*f,1.05*f*w);if(w>.45)st(x+Math.sin(t*9+p)*.14,y,z+(.5+.4*w)*f,1.8*f,1.1*f*w)}}}
function fireRingLights(add){for(const g of fireRings){const a=Math.min(1,(FBM.ring.T-g.k)/.6);g.S.forEach((s,i)=>{if(i%7===0)add(s[0],s[1],2.4,.55*a,'255,150,60',null,1)})}}
/* each step of play, before the fire moves on (updJets) */
function coreBombTick(dt){fireBombTick(dt);for(const e of crHeld){e.zapS=Math.max(0,(e.zapS||0)-dt);e.chlS=Math.max(0,(e.chlS||0)-dt);if(!(e.zapS>0||e.chlS>0)||e.dead||e.gone||e.st==='die'){crHeld.delete(e);continue}
    const s=e.segs?e.segs[0]:e,z=(e.z||0)/16;if(e.zapS>0){/* small arcs crawl over it while it can't move */if(Math.random()<dt*9){const r=Math.max(.25,e.r||.4),a=Math.random()*6.283;elJag([s.x+Math.cos(a)*r,s.y+Math.sin(a)*r*.5,z+rnd(.1,.7)],[s.x-Math.cos(a)*r,s.y-Math.sin(a)*r*.5,z+rnd(.1,.7)],'bolt',{w:0})}}
    else if(Math.random()<dt*5)elChips('cold',s.x+rnd(-.2,.2),s.y,z+rnd(.3,.6),0,0,1)}
  if(domes.length){FJ.el='cold';for(const d of domes){d.k+=dt;const B=ELEM[d.el].bomb.dome,R=domeR(d);
      for(const[x,y,e,r]of elFoes(d.el))if(Math.hypot(x-d.x,y-d.y)-r*.5<R)crHold(e,'chlS',.15);
      for(let j=Math.floor(d.y-R);j<=d.y+R;j++)for(let i=Math.floor(d.x-R);i<=d.x+R;i++){const k=i+j*W;if(i>=0&&j>=0&&i<W&&j<H&&fire[k]>0&&Math.hypot(i+.5-d.x,j+.5-d.y)<R){fire[k]=0;domeSnuff(d,i+.5,j+.5,.2,2)}}
      if(d.k>B.T&&!d.out){d.out=1;sfx('crack');for(let i=0;i<16;i++){const a=i/16*6.283;elChips(d.el,d.x+Math.cos(a)*R,d.y+Math.sin(a)*R,.3,Math.cos(a),Math.sin(a),1)}}}
    domes=domes.filter(d=>d.k<ELEM[d.el].bomb.dome.T);
    /* a creature's breath: what burns, and what is drawn of it */foeJets=foeJets.filter(j=>{const z=Math.max(0,foeJetZ(j)),d=domeAt(j.x,j.y,z);if(d&&Math.random()<.35)domeSnuff(d,j.x,j.y,z,2);return!d});for(const p of FJ.P)if(p.foe&&domeAt(p.x,p.y,p.z))p.dead=1}
  /* the lightning bomb: veins crack out from where it lay, and over to everything it has hold of, a few times over */
  for(const b of bzaps){const B=ELEM[b.el].bomb;b.k+=dt;if(b.k<b.nx)continue;b.nx=b.k+B.every;const f=Math.min(1,b.k/.12),at=e=>{const s=e[2].segs?null:e[2];return s?[s.x,s.y,.45]:[e[0],e[1],.45]},c=[b.x,b.y,.35],a0=Math.random()*6.283,n=b.k<B.T*.6?9:5;
    for(let i=0;i<n;i++){const a=a0+i/n*6.283+rnd(-.25,.25);let l=0;const R=B.R*rnd(.55,1)*(.35+.65*f);while(l<R&&!isSolid(Math.floor(b.x+Math.cos(a)*(l+.2)),Math.floor(b.y+Math.sin(a)*(l+.2))))l+=.2;if(l<.4)continue;elFork(elJag(c,[b.x+Math.cos(a)*l,b.y+Math.sin(a)*l,rnd(.05,.6)],b.el,{w:i%3?0:1,tip:1,bow:rnd(-.3,.3)}),b.el,{},1)}
    b.L.forEach(([from,to],i)=>{if(to[2].dead||(i+Math.round(b.k*20))%3&&b.L.length>6)return;const q=at(to);elJag(from?at(from):c,q,b.el,{w:1,bow:rnd(-.35,.35)});if(Math.random()<.4)elChips(b.el,q[0],q[1],q[2],0,0,1)})}
  bzaps=bzaps.filter(b=>b.k<ELEM[b.el].bomb.T)}
/* THE DOME: rime spread over the ground, crusting toward a ring of ice shards that stands round its edge, and over it a thin shell one art pixel thick, open enough to see the fight through. It grows out at once, trembles and breaks up at the end */
function domeRime(R,g,m){const k=R+'r'+g+m;let c=DOME.cv.get(k);if(c)return c;const n=R*2+2,o=n/2,q=ELEM.cold.hex;c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),Rg=R*g/3;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const dx=i+.5-o,dy=j+.5-o,r=Math.hypot(dx,dy);if(r>Rg)continue;const f=r/R,a=Math.atan2(dy,dx),h=fjHash(i+7,j+3);if(h<m/6)continue;
    /* frost feathers: ribs running in from the edge, with short barbs */const w=(a/6.283*18+18)%1,rib=Math.abs(w-.5)*r*.35,barb=f>.55&&((r+rib*1.2|0)%4===0)&&rib<(f-.45)*7;let s=-1;
    if(r>Rg-1.2)s=2;else if(f>.86)s=h<.55?1:h<.75?2:0;else if(rib<.55&&f>.42)s=f>.65?2:1;else if(barb)s=1;else if(f>.6&&(i+j&1)===0&&h<f-.2)s=0;else if(h>.985)s=3;if(s>=0){x.fillStyle=q[s];x.fillRect(i,j,1,1)}}
  DOME.cv.set(k,c);return c}
function domeShell(R){const k=R+'s';let c=DOME.cv.get(k);if(c)return c;const n=R*2+2,q=ELEM.cold.hex;c=document.createElement('canvas');c.width=n;c.height=R+2;const x=c.getContext('2d'),p=(i,j,s)=>{x.fillStyle=q[s];x.fillRect(i,j,1,1)};
  for(let j=0;j<R+2;j++)for(let i=0;i<n;i++){const dx=i+.5-n/2,dy=R+1-j-.5,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);if(r>R)continue;if(r>R-1)p(i,j,a>1.7&&a<2.7?3:2);else if(r>R-2.2){if((i+j)&1)p(i,j,1)}
    else if(r>R*.8&&r<R*.8+1.6&&a>1.95&&a<2.55||r>R*.8&&r<R*.8+1&&a>2.68&&a<2.78)p(i,j,3)/* the shine on its shoulder */;else if(r>R*.86&&a>.35&&a<1.1&&(i+j&3)===0)p(i,j,1)}DOME.cv.set(k,c);return c}
const domeStage=d=>{const T=ELEM[d.el].bomb.dome.T;return[Math.min(3,1+Math.floor(d.k/DOME.GROW*3)),Math.max(0,Math.min(5,Math.floor((d.k-T+DOME.MELT)/DOME.MELT*6)))]};
/* the rime is part of the floor: under everybody, and it lies back with the ground */
function domeFloor(vis){for(const d of domes){if(!vis(d.x,d.y,4))continue;const R=Math.round(ELEM[d.el].bomb.dome.R*16),[g,m]=domeStage(d),u=Math.max(1,Math.round(TS/16)),c=domeRime(R,g,m),y=Y(d.y)-(d.lf||0)*TS;nesKeep(()=>{ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,Math.round(X(d.x))-(R+1)*u,Math.round(y)-(R+1)*u,c.width*u,c.height*u);ctx.restore()})}}
function domeQueue(vis){for(const d of domes){if(!vis(d.x,d.y,4))continue;const R0=ELEM[d.el].bomb.dome.R,R=Math.round(R0*16),[g,m]=domeStage(d),u=Math.max(1,Math.round(TS/16)),row=depthRow(d.x,d.y),L=d.lf||0,up=/* on the tower's top */fn=>L?()=>{ctx.save();ctx.translate(0,-L*TS);fn();ctx.restore()}:fn,Q=draw.dq;
    if(g>=2)for(let i=0;i<DOME.LUMPS;i++){const a=(i+.5)/DOME.LUMPS*6.283,x=d.x+Math.cos(a)*(R0-.12)*g/3,y=d.y+Math.sin(a)*(R0-.12)*g/3,h=fjHash(i*5,Math.floor(d.sd*99));if(isSolid(Math.floor(x),Math.floor(y))||h*6<m-1)continue;
      const s=Math.min(2,(h*17|0)%3+(g<3||m>3?1:0));Q.push([depthRow(x,y),up(()=>{const c=frzLump(s),j=m?(Math.floor(t*14)+i&1)*u:0;nesKeep(()=>{ctx.imageSmoothingEnabled=false;ctx.drawImage(c,Math.round(X(x))-(c.width>>1)*u+j,Math.round(Y(y))-(c.height-3)*u,c.width*u,c.height*u)})}),x,y,[.9,1.4,.4]])}
    Q.push([row+.02,up(()=>{const c=domeShell(R),n=Math.floor(t*DOME.FPS),x0=Math.round(X(d.x))-(R+1)*u,y0=Math.round(Y(d.y))-(R+1)*u;if(m>2&&n&1)return;nesKeep(()=>{ctx.imageSmoothingEnabled=false;ctx.save();if(g<3){const f=g/3;ctx.translate(Math.round(X(d.x)),Math.round(Y(d.y)));ctx.scale(f,f);ctx.translate(-Math.round(X(d.x)),-Math.round(Y(d.y)))}ctx.drawImage(c,x0,y0,c.width*u,c.height*u);ctx.restore();
      /* where fire has just gone out on it: a star */if(d.gl&&d.k-d.gl[2]<.25){const[gx,gz,k]=d.gl,q=d.k-k<.12?3:1,cx=Math.round(X(d.x+gx)),cy=Math.round(Y(d.y)-gz*16*u);ctx.fillStyle=ELEM.cold.hex[3];for(let e=-q;e<=q;e++){ctx.fillRect(cx+e*u,cy,u,u);ctx.fillRect(cx,cy+e*u,u,u)}}})}),d.x,d.y,[R0+.3,R0+.4,.3]])}}
