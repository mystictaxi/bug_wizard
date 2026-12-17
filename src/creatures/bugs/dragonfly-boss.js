// THE GREAT DRAGONFLY (the bog's boss; design bible: Region layout, the Bog). One of the bog's dragonflies grown monstrous: a blue body
// its wings wider than a hut, its long ringed tail many times his height, four smoky lavender wings, and a long ringed tail that hangs and curls under it. Where its face should be
// is a big bare skull like a ghoul's: black sockets with a red eye sunk in each, a row of teeth, and a dragonfly's jaws hanging off it.
// It perches on the stone railing at the top of the old tower in the mud, at your level up there, and leaves it to rake the plank path.
piece('dragonfly_boss',{kind:'boss',bug:'dfb',ord:3,qord:4,place:{bog:()=>dfbPlace()},queue:v=>dfbQueue(v),
  foe:{list:()=>dfbs,live:e=>dfbLive(e),at:e=>dfbAt(e),hurt:(e,d,bomb)=>hurtDfb(e,d,bomb),r:()=>DFA.R,update:dt=>dfbUpdate(dt)},
  label:'Great dragonfly',nostudio:'checked in tools/capture (dragonfly-fight.json): too big for the studio stage',drawnBy:'drawDfb via bogFoeQueue (creatures/bugs/dragonfly-boss.js)'});
let dfbs=[];const DFA_PZ=46/* the perch pose's feet below its middle, art px (DFA.PZ) */;
const DFB={S:2,HS:3.1/* the skull: big, a ghoul's head on a bug *//* its parts against the small dragonfly's */,Z:50/* hovering: its dangling legs clear of the ground, art px */,c:new Map(),g:new Map()};
const DFB_RAMP={b:DF_RAMP.b,c:DF_RAMP.c,w:DF_RAMP.w,m:DF_RAMP.m,o:['#2c2a22','#6e6852','#b0a684','#b0a684']/* bone: the monastery head's skull */,v:['#1a1430','#3c3260','#5a4c8c','#6a5aa0']/* the wings' veins: solid, so the see-through membrane still reads as a wing */,k:['#000000','#000000','#000000','#000000']/* the sockets and the nose: black, never lit */};
/* the parts in its own space (x forward, y right, z up, art px). fr: wing beat 0 up / 1 down; perch: wings laid back flat, legs down to grip;
   bite: the jaws spread */
function dfbParts(fr,perch,bite){const P=[],S=DFB.S,H=DFB.HS,hx=13*S,td=perch===2/* dropping on you: flying, the tail straight down */;if(td)perch=0;/* the skull's parts are laid round hx at their own scale */
  /* the skull: a big bone dome, brow ridge over two black sockets, a red eye in each, a black nose, cheekbones and a row of teeth */
  P.push({x:hx,y:0,z:1*H,a:5.2*H/1.6,b:6*H/1.6,c:5.6*H/1.6,m:'o',g:'h'});
  P.push({x:hx+3.6*H,y:0,z:-1.6*H,a:3.2*H/1.6,b:4.2*H/1.6,c:3.2*H/1.6,m:'o',g:'h'});/* the face plate */
  for(const sd of[-1,1]){P.push({x:hx+4.4*H,y:sd*2.4*H,z:.6*H,a:1.5*H/1.6,b:2.6*H/1.6,c:2.6*H/1.6,m:'k'});/* a socket */
    P.push({x:hx+5.2*H,y:sd*2.4*H,z:.5*H,a:.8*H/1.6,b:1*H/1.6,c:1*H/1.6,m:'E'});/* the eye sunk in it */
    P.push({x:hx+3.6*H,y:sd*4.2*H,z:-1.6*H,a:2*H/1.6,b:1.6*H/1.6,c:1.4*H/1.6,m:'o',g:'h'})}/* cheekbones */
  P.push({x:hx+5.6*H,y:0,z:-1.2*H,a:.9*H/1.6,b:1*H/1.6,c:1.3*H/1.6,m:'k'});/* the nose hole */
  for(let i=-2;i<=2;i++)P.push({x:hx+5.4*H-Math.abs(i)*.6*H,y:i*1.3*H,z:-3*H,a:.8*H/1.6,b:.8*H/1.6,c:1.2*H/1.6,m:'o'});/* teeth */
  /* the dragonfly's jaws hanging under the skull: two hooked blades, spread wide to bite */
  for(const sd of[-1,1])for(let q=0;q<3;q++){const sp=bite?1.6:.5;P.push({x:hx+(4.5+q*1.4)*H,y:sd*(1.8+sp*q)*H*.7,z:(-4.6-q*.6)*H,a:1.4*H/1.6,b:H/1.6,c:.9*H/1.6,m:q===2?'m':'c'})}
  /* the thorax: thick, with the wings off its back */
  P.push({x:6*S,y:0,z:0,a:7.5*S,b:6*S,c:6.2*S,m:'b',g:'t'});P.push({x:0,y:0,z:.4,a:5.6*S,b:5*S,c:5.4*S,m:'b',g:'t'});
  /* the long tail: ringed segments, sagging and curling under at the end */
  const nT=26;for(let i=0;i<nT;i++){const f=i/(nT-1),x=(-1-i*2.7)*S,r=(2.5-f*1.1)*S*.62,z=perch?-f*f*12*S:-(f>.6?(f-.6)*(f-.6)*30*S:f*2*S);if(td){/* stabbing: the tail swung straight down under it */P.push({x:-2*S,y:0,z:(-1-i*2.7)*S,a:r,b:r,c:1.7*S,m:i%2?'c':'b'});continue}P.push({x,y:0,z,a:1.7*S,b:r,c:r,m:i%2?'c':'b'})}
  /* the tip: a big hooked barb, a dark spike with two hooks back off it */{const[bx,bz,dx,dz]=td?[-2*S,(-1-nT*2.7)*S,0,-1]:[(-1-nT*2.7)*S,perch?-13*S:-6*S,-1,0];
    for(let q=0;q<5;q++){const f=q/4,w=(1-f*.8)*1.6*S;P.push({x:bx+dx*q*1.5*S,y:0,z:bz+dz*q*1.5*S,a:w,b:w,c:w,m:q?'m':'c'})}
    for(const sd of[-1,1])for(let q=0;q<3;q++)P.push({x:bx+dx*(1+q*.3)*S-dz*0,y:sd*(1.4+q*1.1)*S,z:bz+dz*(1+q*.3)*S+(dz?q*1.2*S:0)-(dx?0:0),a:.8*S,b:.8*S,c:.8*S,m:'m'})}
  /* legs: three pairs, very long and spindly, two joints each: dangling under it in flight, splayed wide to grip when it perches */
  for(const sd of[-1,1])for(const[lx,k]of[[10,0],[7,1],[4,2]]){const fw=1-k;/* the front pair reaches forward, the back pair back */
    const hip=[lx*S,sd*3*S,-3*S];let knee,foot;
    if(perch===3){/* on the statue's head: the feet gathered close round it, the knees cocked up high and wide like a spider's */foot=[(5+fw*3)*S,sd*(2.4+(k===1?1.4:0))*S,-DFA_PZ];knee=[hip[0]+fw*5*S,sd*14*S,-1.5*S]}
    else if(perch){/* on the railing, across it: the front feet hooked over its inner lip, the back pair over the outer one, the middle pair out
      to the sides; each knee cocked up and out its own way, front ones forward, back ones back (an insect's stance, not a row) */const fx=[9,4,-3][k]*S,fy=[4.5,8,6][k]*S,dz=[0,2,-3][k];foot=[fx,sd*fy,-DFA_PZ+dz];knee=[hip[0]+fw*6*S-(k===2?3*S:0),sd*(fy/S+[4,6,5][k])*S,-1.5*S]}
    else{knee=[hip[0]+fw*5*S,sd*9*S,-8*S];foot=[knee[0]+fw*3*S-2*S,sd*10*S,-24*S]}
    for(const[A,B]of[[hip,knee],[knee,foot]]){const n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])/.5);for(let q=0;q<=n;q++){const f=q/n;P.push({x:A[0]+(B[0]-A[0])*f,y:A[1]+(B[1]-A[1])*f,z:A[2]+(B[2]-A[2])*f,a:.45,b:.45,c:.45,m:'c',g:'L'+sd+k})}}}/* hair-thin: a pixel wide, no outline *//* a hooked foot */
  /* four wings, each a run of flat discs from root to tip: up or down with the beat; laid back along the tail when it perches */
  const lift=perch?[-1.5,-1.5]:fr?[-6,-3]:[7,5];
  for(const[wi,wx,L]of[[0,8,34],[1,3,32]])for(const sd of[-1,1])for(let q=0;q<=9;q++){const f=q/9,sw=perch?.3:.12;/* swept back */
    const yy=sd*(3+f*L)*Math.cos(sw)*S,xx=(wx-f*L*Math.sin(sw)-f*1.5)*S,zz=4.2*S+lift[wi]*f*S;P.push({x:xx,y:yy,z:zz,a:(3.2-f*.9)*S,b:2.6*S,c:.3,m:'w',g:'w'+wi+sd});if(q%1===0){const ch=(3.2-f*.9)*S;for(const cf of[.85,0,-.55])P.push({x:xx+ch*cf,y:yy,z:zz+.4,a:.8,b:2.6*S,c:.3,m:'v',g:'w'+wi+sd})}/* veins: the leading edge, the middle and a rear one, running out along the wing */}
  return P}
function dfbGrid(v,fr,perch,bite){const k=v+'|'+fr+'|'+perch+'|'+bite;let G=DFB.g.get(k);if(!G){G=pmGrid(dfbParts(fr,perch,bite),PM_ANG[v],440,400,220,240,{step:3.4,thin:'L'});DFB.g.set(k,G)}return G}
function dfbArt(v,mir,fr,perch,bite,L){const k=[v,mir,fr,perch,bite,L.base,L.rx,L.ry,L.warm].join('|');let c=DFB.c.get(k);if(c)return c;if(DFB.c.size>200)DFB.c.clear();
  c=pmLit(dfbGrid(v,fr,perch,bite),DFB_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,{c:220,band:60},{E:EYE_RED},{w:2},mir);DFB.c.set(k,c);return c}
function drawDfb(e){if(NESA&&!drawDfb.k){drawDfb.k=1;try{nesKeep(()=>drawDfb(e))}finally{drawDfb.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*4-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0;
  const dying=e.st==='die'||e.st==='dead';if(e.st==='dead'&&e.k>DFA.SINK)return;const perch=dfbPerched(e)&&e.st!=='rail'&&e.home2!=='rail'||e.st==='perch'?3/* on the statue */:dfbPerched(e)||dying/* dead: wings folded, falling */?1:e.st==='drop'||e.st==='tstab'||e.st==='climb'?2:0,fr=perch===1||perch===3?0:e.fr0!=null?e.fr0:Math.floor(t*14+(e.ph||0))%2,bite=e.st==='bite'||e.st==='stab'?1:0;let z=e.z||0,lx=0;
  if(e.st==='stab'&&e.tg){/* the lunge down at the mark */const q=Math.sin(Math.min(1,e.k/DFA.STAB)*Math.PI);lx=(X(e.tg[0])-X(e.x))*.4*q;z-=26*q}
  const sc=dfbScale(e,z);ctx.save();ctx.imageSmoothingEnabled=false;if(e.st==='dead'){/* down in the mud: it sinks out of sight, cut at the surface */ctx.beginPath();ctx.rect(-1e5,-1e5,2e5,fy+1e5);ctx.clip();ctx.translate(0,Math.round(e.k/DFA.SINK*70)*u)}const L=pmLight(e),c=dfbArt(v,mir,fr,perch,bite,L);if(e.flash>0)ctx.filter='brightness(1.6)';
  /* bigger the higher it is (nearer the eye), on whole pixels */const k=Math.round(u*sc*4)/4;ctx.drawImage(c,Math.round(px+lx-220*k),Math.round(fy-z*u-240*k),Math.round(c.width*k),Math.round(c.height*k));ctx.restore()}
/* how big it's drawn: its height over what it's over (the mud, or the tower's top), against a perch on the railing */
function dfbGround(e){const T=e.onT;return T&&towerIn(T,e.x,e.y,0)?gTowerArt(T).lift:0}
function dfbScale(e,z){const h=(z==null?e.z:z)-dfbGround(e);return Math.max(.85,Math.min(1.3,1+(h-40)/600))}
/* its shadow, while it's on the wing: flat on the mud (or the tower top) right under it, so you see where it is and where it's coming */
const DFB_SH=new WeakMap();
function drawDfbShadow(e){const u=Math.max(1,Math.round(TS/16)),f=pmFacing(e.h),v=Math.abs(f),mir=f<0,fr=Math.floor(t*14+(e.ph||0))%2,c=dfbArt(v,mir,fr,0,0,{base:1,rx:0,ry:0,warm:0});let s=DFB_SH.get(c);
  const sq=.45;if(!s){/* flattened onto the ground: solid black, every other pixel (a checker dither), no outline */const h=Math.round(c.height*sq);s=document.createElement('canvas');s.width=c.width;s.height=h;const g=s.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,c.width,h);
    const id=g.getImageData(0,0,c.width,h),D=id.data;for(let y=0;y<h;y++)for(let x=0;x<c.width;x++){const p=(x+y*c.width)*4;if(D[p+3]>0&&(x+y)%2===0){D[p]=D[p+1]=D[p+2]=0;D[p+3]=255}else D[p+3]=0}g.putImageData(id,0,0);DFB_SH.set(c,s)}
  const gx=X(e.x),gy=Y(e.y)+u*4-dfbGround(e)*u,h=(e.z||0)-dfbGround(e),g=e.st==='rlock'?Math.min(1,e.k/DFA.RLOCK):e.st==='drop'?1:0,k=Math.max(.45+.5*g*g*(3-2*g),Math.min(1.1,1.12-(h-40)/420))/* the higher it is, the smaller its shadow; locked on over you it swells, as if already coming down */,kk=Math.round(u*k*4)/4;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(s,Math.round(gx-220*kk),Math.round(gy-240*kk*sq),Math.round(s.width*kk),Math.round(s.height*kk));ctx.restore()}

// ---- the fight. It sits on the statue up top at first: from there it rakes you with low runs while you lay planks out to the tower, and
// stabs its tail down at you and beats you toward the broken railing once you're up. Bomb the statue down and it can't sit there: it
// flies round and perches on the railing, at your level, to bite, whip and beat at you, then off again. It can be hurt any time, but on the
// wing it's hard to (DFA.AIR); perched is when to go at it. Bombs only sting it.
const DFA={SMASH:1.3/* planks within this of where it comes down are smashed */,HP:260,AIR:.25,BOMB:6,R:.95/* its body, for the flame */,PZ:DFA_PZ,
  RUN:9/* low runs, tiles/s */,RHIGH:300/* up out of sight, art px */,RFOL:7/* how fast its shadow follows you, tiles/s */,RSEEK:1/* s its shadow stays on you before it stops */,RLOCK:.75/* the hold before it drops */,DROP:.28,STABZ:150/* its body over the ground as the barb goes in */,SR:1.2/* the barb's reach */,STUCK:.4,CLIMB:.5,LAPR:11/* tiles out from the tower's middle */,LAPV:1.4/* rad/s */,LAPT:3.5/* s of laps (about a lap and a half) */,FLY:6.5,SEE:30,STAB:.28,SWIND:.8,GWIND:.5,GUST:.7,GPUSH:4.6,BWIND:.45,BITE:.3,TWIND:.6,WHIP:.35,
  SINK:1.6/* s for its body to go down under the mud once it falls */,CALL:[2/3,1/3]/* life left when it calls a swarm */,CALLN:8,RAILT:[.9,1.6]/* a short while on a ledge, then it darts to the next */,DART:26/* tiles/s */,DARC:26/* art px it rises over the dart *//* s on the railing before it's off again */,SWARM:6/* s between the small ones coming in while you're out on the mud */};
const DFB_PERCH=new Set(['statue','swind','stab','gwind','gust','rail','bwind','bite','twind','whip']);
/* the small ones in: n of them, r0-r1 tiles round you, coming at you */
function dfbSwarm(n,r0,r1){for(let i=0;i<n;i++){const a=Math.random()*6.283,r=rnd(r0,r1);dflies.push({kind:'dfly',x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r,z:DF.Z,h:a+Math.PI,vx:0,vy:0,home:null,st:'stalk',k:0,T:0,hp:DF.HP,max:DF.HP,flash:0,cd:rnd(.8,2),ph:Math.random()*6.283,tx:null,ty:null})}}
function dfbPerched(e){return DFB_PERCH.has(e.st)}
function dfbLive(e){return e.st!=='die'&&e.st!=='dead'}
function dfbAt(e){return[e.x,e.y]}
function hurtDfb(e,d,bomb){if(!dfbLive(e))return;e.hp-=bomb?DFA.BOMB:d*(dfbPerched(e)||e.st==='tstab'/* down with its barb in the ground */?1:DFA.AIR);e.flash=.08;if(!e.awake){e.awake=1;e.cd=Math.min(e.cd,1)}
  /* hurt enough (two thirds, then a third left), it screams and calls a swarm of the small ones in to the tower */const cut=DFA.CALL.filter(f=>e.hp<=e.max*f).length;if(cut>(e.called||0)&&e.hp>0){e.called=cut;sfx('roar');sfx('hgroan');shake=Math.max(shake,.5);dfbSwarm(DFA.CALLN,5,10)}
  if(e.hp<=0){e.st='die';e.k=0;e.hp=0;const T=e.onT;e.z0=e.z;e.x0=e.x;e.y0=e.y;let a=Math.atan2(Math.abs(e.y-P.y)+.3/* off the tower's front or sides, never behind it where you'd lose it */,e.x-P.x);e.x1=e.x+Math.cos(a)*4;e.y1=e.y+Math.sin(a)*4;if(T)for(let r=0;r<16&&towerIn(T,e.x1,e.y1,-2);r++){e.x1+=Math.cos(a);e.y1+=Math.sin(a)}
    bestNote('dfb');sfx('agony');shake=Math.max(shake,.6)}}
function dfbZ(e,where){const T=e.onT;if(!T)return DFB.Z;return where==='statue'?towerStatueTop(T)+DFA.PZ-4:gTowerArt(T).lift+TWR.RAIL+DFA.PZ-4}
function dfbPlace(){dfbs=[];dfCine=null;const T=bogTowers[0];if(!T)return;const[cx,cy]=towerC(T);dfbs.push({kind:'dfb',x:towerStat(T)[0],y:towerStat(T)[1],z:0,h:Math.PI/2,st:'statue',k:0,cd:2.5,hp:DFA.HP,max:DFA.HP,flash:0,onT:T,awake:0,sw:DFA.SWARM,n:0,ph:Math.random()*9});dfbs[0].z=dfbZ(dfbs[0],'statue')}
/* a spot on the railing to land on: standing stretch only, toward you, not right on top of you */
function dfbRail(e){const T=e.onT,[cx,cy]=towerC(T);let best=null,bs=-1e9;for(let q=0;q<24;q++){const a=q/24*6.283+Math.random()*.2;let x=cx,y=cy;for(let r=0;r<9;r+=.1){const nx=cx+Math.cos(a)*r,ny=cy+Math.sin(a)*r;if(!towerIn(T,nx,ny,.35))break;x=nx;y=ny}
    if(towerGapAt(T,x,y))continue;const d=Math.hypot(x-P.x,y-P.y),s=-Math.abs(d-3.5)+Math.random()*1.5-(e.lr&&Math.hypot(x-e.lr[0],y-e.lr[1])<5?8:0)/* a real hop: well along or across the top */;if(s>bs){bs=s;best=[x,y]}}return best||[cx,T.y+.5]}
function dfbTakeOff(e){e.st='fly';e.k=0;e.go=null;e.after='rail';e.dart=e.home2==='rail'?{x:e.x,y:e.y,z:e.z}:null/* rail to rail: a dart, low and fast */;sfx('whoosh')}
/* fly to (x,y,z) at v tiles/s; true once there */
function dfbTo(e,x,y,z,v,dt){const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy),dz=z-e.z;if(d>.05)e.h=Math.atan2(dy,dx);const st=v*dt;if(d<=st){e.x=x;e.y=y}else{e.x+=dx/d*st;e.y+=dy/d*st}e.z+=Math.sign(dz)*Math.min(Math.abs(dz),Math.max(60,Math.abs(dz)*2.5)*dt);return d<=st&&Math.abs(e.z-z)<2}
function dfbFace(e,dt,r){const to=Math.atan2(P.y-e.y,P.x-e.x),df=Math.atan2(Math.sin(to-e.h),Math.cos(to-e.h));e.h+=Math.max(-r*dt,Math.min(r*dt,df))}
function dfbKnock(a,v,dmg){hurtPlayer(dmg);P.vx=Math.cos(a)*v;P.vy=Math.sin(a)*v;P.stagger=.35;shake=Math.max(shake,.4);sfx('thud')}
/* its wings: a low droning buzz that swells the nearer it is (height counts as half), so you hear it coming down before it lands;
   higher pitched as it locks on and drops; quiet while it perches, gone when dead or out of the bog. The loop fades out by itself
   if the game stops calling (pause, title, the tower's inside). dfbBuzz.v is how loud it is (0..1), for anyone listening. */
const DFZ={R:26/* tiles where it fades out */,HZ:.5/* height weight */,PK:.42/* loudest gain */,F:92/* wingbeat drone, Hz */,AM:27/* flutter, Hz */};
function dfbBuzz(dt){let v=0,fm=1;const e=dfbs[0];
  if(e&&CGM&&state==='play'&&e.st!=='dead'&&e.st!=='die'&&!(dfbPerched(e)||e.st==='perch')){const h=Math.max(0,(e.z||0)-dfbGround(e))/16,d=Math.hypot(P.x-e.x,P.y-e.y,h*DFZ.HZ);
    v=Math.pow(Math.max(0,1-d/DFZ.R),2);const g=e.st==='rlock'?Math.min(1,e.k/DFA.RLOCK):e.st==='drop'?1:0;v=Math.min(1,v*(1+.8*g));fm=1+.18*g+(e.st==='drop'?.25:0)}
  dfbBuzz.v=v;if(!AC||muted)return;
  let B=dfbBuzz.B;if(!B){const now=AC.currentTime,out=AC.createGain(),bp=AC.createBiquadFilter(),am=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain(),os=[];
    out.gain.value=0;bp.type='bandpass';bp.frequency.value=520;bp.Q.value=1.4;am.gain.value=.6;lf.frequency.value=DFZ.AM;lg.gain.value=.4;lf.connect(lg);lg.connect(am.gain);
    for(const[k,ty]of[[1,'sawtooth'],[1.023,'sawtooth'],[2.01,'square']]){const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=DFZ.F*k;g.gain.value=ty==='square'?.25:.5;o.connect(g);g.connect(am);o.start(now);os.push(o)}
    am.connect(bp);bp.connect(out);out.connect(master);lf.start(now);B=dfbBuzz.B={out,bp,os,lf}}
  const now=AC.currentTime,gn=v*DFZ.PK;B.out.gain.cancelScheduledValues(now);B.out.gain.setTargetAtTime(gn,now,.06);B.out.gain.setTargetAtTime(0,now+.25,.08)/* fades out if the calls stop */;
  B.os.forEach((o,i)=>o.frequency.setTargetAtTime(DFZ.F*[1,1.023,2.01][i]*fm,now,.08));B.lf.frequency.setTargetAtTime(DFZ.AM*fm,now,.08);B.bp.frequency.setTargetAtTime(520*fm+300*v,now,.08)}
function dfbUpdate(dt){dfbBuzz(dt);if(!dfbs.length)return;towerTick(dt);
  for(const e of dfbs){e.flash-=dt;e.k+=dt;if(e.pin)continue;const T=e.onT,up=T&&towerOnTop(T),inT=T&&P.onShell===T,alive=state==='play'&&P.hp>0,d=Math.hypot(P.x-e.x,P.y-e.y),toP=Math.atan2(P.y-e.y,P.x-e.x);
    if(e.st==='dead')continue;
    if(e.st==='die'){const f=Math.min(1,e.k/1.4);e.x=e.x0+(e.x1-e.x0)*f;e.y=e.y0+(e.y1-e.y0)*f;e.z=Math.max(0,e.z0*(1-f*f));if(f>=1){e.st='dead';e.k=0;burst(e.x,e.y,30,'#0e0a08',5);burst(e.x,e.y,18,'#3c4a1c',4);sfx('splat');shake=Math.max(shake,.8)}continue}
    if(!e.awake){if(alive&&(up||d<DFA.SEE&&sightClr(P.x,P.y,e.x,e.y))){e.awake=1;e.cd=1.5;if(!dfSeen&&deathT<=0&&!up){/* the first time (not again after a death): the scene */dfSeen=1;dfCine={e,t:0,x0:camX,y0:camY};P.vx=P.vy=0;return}sfx('roar')}else continue}
    /* the small ones keep coming at you the whole fight: out on the mud laying planks, and up top */
    if(alive&&T&&Math.hypot(P.x-towerC(T)[0],P.y-towerC(T)[1])<TWR_R+BOG_TWR_GAP+8){e.sw-=dt;if(e.sw<=0){e.sw=DFA.SWARM;const n=3-dflies.filter(f=>f.hp>0&&Math.hypot(f.x-P.x,f.y-P.y)<10).length;dfbSwarm(n,6,9)}}
    const perch=dfbPerched(e);if(perch){e.cd-=dt;if(e.st==='statue'||e.st==='rail')dfbFace(e,dt,2.2)}
    /* perched and you're down on the ground: off on a low run at you */
    if((e.st==='statue'||e.st==='rail')&&!inT&&alive&&e.cd<=0&&Math.hypot(P.x-towerC(T)[0],P.y-towerC(T)[1])<TWR_R+BOG_TWR_GAP+5){e.home=e.st;e.st='rwind';e.k=0;e.hit=0;sfx('whoosh');continue}
    if(e.st==='statue'){if(up&&alive&&e.cd<=0){if(d<5.5&&Math.random()<.45){e.st='gwind';e.k=0}else{e.st='swind';e.k=0;e.tg=[P.x+P.vx*.25,P.y+P.vy*.25];sfx('hgroan')}}}
    else if(e.st==='swind'){dfbFace(e,dt,3);if(e.k>=DFA.SWIND){e.st='stab';e.k=0;e.hit=0}}
    else if(e.st==='stab'){if(!e.hit&&e.k>DFA.STAB*.45){e.hit=1;burst(e.tg[0],e.tg[1],8,'#3c4170',3);sfx('crack');if(up&&alive&&Math.hypot(P.x-e.tg[0],P.y-e.tg[1])<1)dfbKnock(Math.atan2(P.y-e.y,P.x-e.x),5,1)}
      if(e.k>=DFA.STAB){e.st=e.home2||'statue';e.k=0;e.cd=rnd(1.2,2.2);e.tg=null}}
    else if(e.st==='gwind'){if(e.k>=DFA.GWIND){e.st='gust';e.k=0;sfx('whoosh')}}
    else if(e.st==='gust'){/* its wings beat down: a wind that shoves you away from it, toward the edge (over it where the railing's gone) */
      if(up&&alive&&d<7){const a=toP,f=1-d/7;P.x+=Math.cos(a)*DFA.GPUSH*f*dt;P.y+=Math.sin(a)*DFA.GPUSH*f*dt;if(Math.random()<dt*20)parts.push({x:P.x+rnd(-.5,.5),y:P.y-rnd(0,1),vx:Math.cos(a)*3,vy:Math.sin(a)*3,life:.3,c:'#5a4c8c',s:.04})}
      if(e.k>=DFA.GUST){e.st=e.home2||'statue';e.k=0;e.cd=rnd(1,2)}}
    else if(e.st==='rail'){e.home2='rail';e.rt-=dt;if(e.rt<=0){e.lr=[e.x,e.y];dfbTakeOff(e)}else if(up&&alive&&e.cd<=0){const ang=Math.abs(Math.atan2(Math.sin(toP-e.h),Math.cos(toP-e.h)));
        if(d<3.2&&ang<.9){e.st='bwind';e.k=0;sfx('hgroan')}else if(d<5){e.st=Math.random()<.5?'twind':'gwind';e.k=0}else{e.st='swind';e.k=0;e.tg=[P.x+P.vx*.25,P.y+P.vy*.25]}}}
    else if(e.st==='bwind'){dfbFace(e,dt,2.5);if(e.k>=DFA.BWIND){e.st='bite';e.k=0;e.hit=0;sfx('hchomp')}}
    else if(e.st==='bite'){if(!e.hit&&up&&alive){const ang=Math.abs(Math.atan2(Math.sin(toP-e.h),Math.cos(toP-e.h)));if(d<3&&ang<1){e.hit=1;dfbKnock(toP,6,2)}}if(e.k>=DFA.BITE){e.st='rail';e.k=0;e.cd=rnd(.8,1.6)}}
    else if(e.st==='twind'){if(e.k>=DFA.TWIND){e.st='whip';e.k=0;e.hit=0;sfx('whoosh')}}
    else if(e.st==='whip'){/* its tail sweeps the floor round it: knocks you flying, outward */if(!e.hit&&up&&alive&&d<5){e.hit=1;dfbKnock(toP,9,1)}if(e.k>=DFA.WHIP){e.st='rail';e.k=0;e.cd=rnd(.8,1.6)}}
    else if(e.st==='rwind'){/* a drop: up out of sight, its shadow sliding over the ground after you; it stops, then it drops straight onto that spot,
       stabs its barb down into it, and goes straight back up */
      dfbTo(e,P.x,P.y,DFA.RHIGH,DFA.RFOL,dt);if(e.z>DFA.RHIGH-20&&(e.ov=Math.hypot(P.x-e.x,P.y-e.y)<1.2?(e.ov||0)+dt:0)>=DFA.RSEEK||e.k>5){/* over you a while (or it gives up chasing) */e.st='rlock';e.k=0;e.tg=[e.x,e.y]}}
    else if(e.st==='rlock'){if(e.k>=DFA.RLOCK){e.st='drop';e.k=0;e.z0=e.z;sfx('whoosh')}}
    else if(e.st==='drop'){const f=Math.min(1,e.k/DFA.DROP);e.z=e.z0+(DFA.STABZ+dfbGround(e)-e.z0)*f*f;if(f>=1){e.st='tstab';e.k=0;e.hit=0;sfx('crack');shake=Math.max(shake,.45);burst(e.x,e.y,14,'#0e0a08',4);dfbSmash(e.x,e.y);
        if(alive&&!up&&Math.hypot(P.x-e.x,P.y-e.y)<DFA.SR){e.hit=1;dfbKnock(toP,7,2)}}}
    else if(e.st==='tstab'){if(e.k>=DFA.STUCK){e.st='climb';e.k=0;e.z0=e.z;sfx('whoosh')}}
    else if(e.st==='climb'){const f=Math.min(1,e.k/DFA.CLIMB);e.z=e.z0+(DFA.RHIGH-e.z0)*(1-(1-f)*(1-f));if(f>=1){e.st='laps';e.k=0;const[cx,cy]=towerC(T);e.la=Math.atan2(e.y-cy,e.x-cx)}}
    else if(e.st==='laps'){/* off round the tower, high up: only its shadow shows, sweeping round the tower's foot, then back to its perch */const[cx,cy]=towerC(T);e.la+=DFA.LAPV*dt;
      const r=DFA.LAPR,x=cx+Math.cos(e.la)*r,y=cy+Math.sin(e.la)*r*.8;dfbTo(e,x,y,DFA.RHIGH,DFA.FLY*1.6,dt);e.h=e.la+Math.PI/2;if(e.k>=DFA.LAPT){e.st='fly';e.k=0;e.after=T&&T.statue?'statue':'rail'}}
    else if(e.st==='run'){/* low over the mud, through where you stood and on past, then back up */const[gx,gy]=e.go;const there=dfbTo(e,gx,gy,DFB.Z-10,DFA.RUN,dt);
      if(!e.hit&&alive&&!up&&Math.hypot(P.x-e.x,P.y-e.y)<1.1){e.hit=1;const a=e.h+(((P.x-e.x)*Math.sin(e.h)-(P.y-e.y)*Math.cos(e.h))>0?-1:1)*1.571;dfbKnock(a,8,1)}
      if(there||e.k>4){e.st='fly';e.k=0;e.after=T&&T.statue?'statue':'rail'}}
    else if(e.st==='fly'){/* up and over to where it lands next */if(!e.go||e.k<.05&&!e.dart){if(e.after==='statue'){const[sx,sy]=towerStat(T);e.go=[sx,sy,dfbZ(e,'statue')]}else{const r=dfbRail(e);e.go=[r[0],r[1],dfbZ(e,'rail')]}}
      if(e.dart){/* ledge to ledge: dead still, then across in a snap, low over the top in a short arc */const D=e.dart,[gx,gy,gz]=e.go,L=Math.hypot(gx-D.x,gy-D.y)||1,f=Math.min(1,e.k*DFA.DART/L),q=f<.5?2*f*f:1-2*(1-f)*(1-f);
        e.x=D.x+(gx-D.x)*q;e.y=D.y+(gy-D.y)*q;e.z=D.z+(gz-D.z)*q+Math.sin(f*Math.PI)*DFA.DARC;e.h=Math.atan2(gy-D.y,gx-D.x);
        if(f>=1){e.dart=null;e.st='rail';e.k=0;e.cd=rnd(.25,.6);e.rt=rnd(DFA.RAILT[0],DFA.RAILT[1]);e.home2='rail';e.h=Math.atan2(towerC(T)[1]-e.y,towerC(T)[0]-e.x);burst(e.x,e.y,6,'#3c4170',2);sfx('thud')}continue}
      const[gx,gy,gz]=e.go,far=Math.hypot(gx-e.x,gy-e.y);if(dfbTo(e,gx,gy,far>3?Math.max(gz,gTowerArt(T).lift+90):gz,DFA.FLY,dt)&&far<.05){e.st=e.after;e.k=0;e.cd=up?rnd(.6,1.4):rnd(.6,1.4)/* a short breather on its perch before the next drop */;e.rt=rnd(DFA.RAILT[0],DFA.RAILT[1]);e.home2=e.after;e.h=Math.atan2(towerC(T)[1]-e.y,towerC(T)[0]-e.x);sfx('thud')}}
  }}
/* its drop smashes any laid plank it comes down on: the planks sink and the bridge is broken there (wait for it on firm ground) */
function dfbSmash(x,y){const G=gard;if(!G||!G.lp)return;for(const L of G.lp.slice()){if(bogLPAt(x,y,L)>DFA.SMASH)continue;G.lp.splice(G.lp.indexOf(L),1);
  for(let q=0;q<18;q++){const f=rnd(-.5,.5)*L.len;debris.push({x:L.x+Math.cos(L.a)*f,y:L.y+Math.sin(L.a)*f,z:rnd(0,.5),vx:rnd(-3,3),vy:rnd(-3,1),vz:rnd(2,6),spin:rnd(0,6),vs:rnd(-9,9),s:rnd(.06,.14),c:['#3f2b23','#513929','#24120e'][q%3],life:rnd(1,2)})}
  burst(L.x,L.y+.2,14,'#3c4a1c',3);sfx('crack')}}
/* where its tail is coming down: a ring of hard red pixels on the floor up top, quickening as it winds */
function drawDfbMark(e){const u=Math.max(1,Math.round(TS/16)),T=e.onT,lf=T&&towerOnTop(T)?towerLift(T):0,cx=X(e.tg[0]),cy=Y(e.tg[1])-lf*TS,on=e.k<DFA.SWIND*.6||Math.floor(e.k*16)%2;if(!on)return;/* steady, then flickering just before it lands */
  ctx.save();ctx.fillStyle='#c81e1e';for(let q=0;q<28;q++){const a=q/28*6.283;ctx.fillRect(Math.round((cx+Math.cos(a)*14*u)/u)*u,Math.round((cy+Math.sin(a)*8*u)/u)*u,2*u,u)}ctx.restore()}
/* the first sight of it: the camera glides out over the mud to the tower top, where it sits on the statue; it rears up off it with its wings
   beating and screams (lit by lightning, a double flash on the scream), settles, and the camera glides back to you */
let dfCine=null,dfSeen=0;const DFC={pan:1.3,hold:2.6,back:1};
function dfCineTick(dt){updMusic(dt);const C=dfCine,e=C.e,T=e.onT,es=x=>x<0?0:x>1?1:x*x*(3-2*x);C.t+=dt;const f=C.t<DFC.pan?es(C.t/DFC.pan):C.t<DFC.pan+DFC.hold?1:1-es((C.t-DFC.pan-DFC.hold)/DFC.back),h=C.t-DFC.pan;
  if(C.z0==null)C.z0=e.z;const[cx,cy]=towerC(T),ty=cy-towerTop(T)-3.2/* the tower top, the statue and it all in frame */;camX=C.x0+(cx-C.x0)*f;camY=C.y0+(ty-C.y0)*f;e.flash-=dt;
  /* it rears off the statue, wings going, and drops back onto it */const up=h>.5&&h<2.1;e.st=up?'rear':'statue';e.z=C.z0+(up?Math.sin(Math.min(1,(h-.5)/.3)*Math.PI/2)*34:0);if(up)dfbFace(e,dt,2);
  if(h>.5&&!C.w){C.w=1;sfx('whoosh')}if(h>.9&&!C.r){C.r=1;sfx('roar');sfx('hgroan');shake=Math.max(shake,.7)}if(h>2.1&&!C.d){C.d=1;sfx('thud');shake=Math.max(shake,.3)}
  {const fl=a=>a>=0&&a<.08||a>=.16&&a<.3,on=fl(h+.2)||fl(h-.9)||fl(h-1.6);if(on!==!!C.lit){C.lit=on;setUnlit(on)}if(h>=.9&&!C.th){C.th=1;sfx('thunder')}}
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;p.life-=dt}parts=parts.filter(p=>p.life>0);shake=Math.max(0,shake-dt*.5);
  if(C.t>=DFC.pan+DFC.hold+DFC.back){if(C.lit)setUnlit(0);camX=C.x0;camY=C.y0;dfCine=null;e.st='statue';e.z=C.z0;e.k=0;e.cd=1.5}}
/* on the wing (or up on its tower while you're down below) it is above you: drawn again over him once he's drawn, where it overlaps him */
function dfbFront(){if(!dfbs.length)return;for(const e of dfbs){const T=e.onT;if(e.st==='dead')continue;
    if(T&&towerOnTop(T)){/* up top he's drawn after the world, at his height: what stands south of him up there (the statue, it on its perch or flying low past) goes back over him */
      const[sx,sy]=towerStat(T),stF=T.statue&&sy+.5>P.y,onSt=e.st!=='rail'&&e.home2!=='rail'&&dfbPerched(e),row=onSt?sy+.5:e.y;if(stF&&Math.abs(sx-P.x)<4)drawTowerStatue(T);if(e.st==='die'||row>P.y||!dfbPerched(e)&&e.z>dfbZ(e,'rail')+40)drawDfb(e);continue}
    if(e.st==='die')continue;if(Math.abs(e.x-P.x)>14||Math.abs(e.y-P.y)>18)continue;drawDfb(e)}}
function dfbQueue(vis){for(const e of dfbs){if(!dfbPerched(e)&&e.st!=='dead'&&vis(e.x,e.y,8)){const T=e.onT,on=T&&towerIn(T,e.x,e.y,0);draw.dq.push([on?T.row+.008:depthRow(e.x,e.y)-.3,()=>drawDfbShadow(e),e.x,e.y])}if(e.st==='swind'&&e.tg)draw.dq.push([depthRow(e.tg[0],e.tg[1])-.05,()=>drawDfbMark(e),e.tg[0],e.tg[1]]);if(!(vis(e.x,e.y,6)&&SEEN(e.x,e.y,e))||e.st==='dead'&&e.k>DFA.SINK)continue;const T=e.onT,over=T&&(dfbPerched(e)||e.z>30&&towerIn(T,e.x,e.y,-3)),up=T&&towerOnTop(T),[cx,cy]=T?towerStat(T):[0,0];
    const air=!up&&e.st!=='die'&&e.st!=='dead'/* on the wing, or up on the tower while you're down below: above everything down here, you included */;draw.dq.push([air?1e6:over?Math.max(T.row+.01,(e.st!=='rail'&&e.home2!=='rail'&&dfbPerched(e)?depthRow(cx,cy+.5):depthRow(e.x,e.y))+.02):depthRow(e.x,e.y)+.5,()=>drawDfb(e),e.x,e.y])}}
