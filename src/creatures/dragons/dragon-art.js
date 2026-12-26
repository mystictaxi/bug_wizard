// A DRAGON'S BODY, for any dragon: how it is put together and drawn. The big kind, on all fours: a lean deep-chested body, four thin bird's legs with hooked
// claws, a very long snake's neck and whip of a tail, a horned and spiny head, great bat wings that can be torn. Its body is drawn once for each stance and
// kept (live-grid.js); its neck and tail are alive, moving like a snake's body (SNK.fps times a second).
//   D is which dragon (green-dragon.js): SC its size, NECK, WINGS how long those are, TAIL its joints, ramp its colours.
//   What it does: dragon-moves.js. How it fights: dragon-fight.js.
const DRG={STEP:2/* its neck, tail and legs move on this many of SNK.fps's beats at a time: stepped, not smooth */,c:new Map(),b:new Map(),GY:.6/* how far down the screen a pixel toward you is: long as it is, it lies back into the view */,W:1040,H:880,OX:520,OY:580/* its sheet: room for its wings thrown as high and as wide as they go, whichever way it faces, or their tips are cut off square */,HIGH:660/* art px up: out of sight */,LIE:.72/* lying dead it is part of the floor: how many of its picture's px go to a px of the ground, from the camera on */};
/* down for good: tilted, its picture lies on the floor itself, every part of it as near as the ground there, so it goes with the tiles as he walks round it. dragonRows: how much the ground's rows are pressed together in its picture, at x, y */
const dragonFlat=e=>tiltCards()&&e.hp<=0&&(DRS[e.st].lies||e.st==='fall'&&e.k>=DRG_DROP),dragonRows=(e,x,y)=>dragonFlat(e)?DRG.LIE:snakePress(x,y);
// ---- its parts, in its own space (x forward, y to its right, z up, art px before DRG.SC)
const drgLerp=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
/* a smooth line through points [x, y, z, r], a piece every st px: f(piece, 0-1 along, the way it runs, how many px along) */
function drgLine(L,st,f){let run=0;for(let i=0;i<L.length-1;i++){const p=L[Math.max(0,i-1)],a=L[i],b=L[i+1],q=L[Math.min(L.length-1,i+2)],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/st));
  for(let j=0;j<n+(i===L.length-2?1:0);j++){const u=j/n,c=[0,0,0,a[3]+(b[3]-a[3])*u],d=[0,0,0];for(let k=0;k<3;k++){c[k]=.5*(2*a[k]+(b[k]-p[k])*u+(2*p[k]-5*a[k]+4*b[k]-q[k])*u*u+(3*a[k]-p[k]-3*b[k]+q[k])*u*u*u);d[k]=.5*((b[k]-p[k])+(4*p[k]-10*a[k]+8*b[k]-2*q[k])*u+(9*a[k]-3*p[k]-9*b[k]+3*q[k])*u*u)}
    const l=Math.hypot(d[0],d[1],d[2])||1;d[0]/=l;d[1]/=l;d[2]/=l;f(c,(i+u)/(L.length-1),d,run);run+=st}}}
/* a material and its tone as one number (creatures/live-grid.js) */
const DCB=lgCode('b',2),DCG=lgCode('g',2),DCD=lgCode('g',1),DCY=lgCode('y',2),DCO=lgCode('o',2),DCR=lgCode('r',2),DCV=lgCode('v',2),DCW=lgCode('w',2);
/* its hide: lit on top, a darker green round the side, then its shade; a scatter of dark scales */
const drgHide=(nz,k)=>nz>.42?k?DCG:DCB:nz>-.12?DCG:DCD;
const drgScale=(a,b)=>{const j=Math.floor(b),q=Math.sin(Math.floor(a+(j&1)*.5)*12.99+j*78.2)*437.58;return q-Math.floor(q)<.16};
/* tapering pieces between two points: a horn, a spine, a leg */
function drgPeg(P,a,b,r0,r1,o){const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/Math.max(1.2,Math.min(r0,r1)*.8)));for(let i=0;i<=n;i++){const f=i/n,r=r0+(r1-r0)*f;P.push({x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,z:a[2]+(b[2]-a[2])*f,a:r,b:r,c:r,g:o.g,m:o.m,skin:o.skin})}}
/* a round length with a pale plated belly on the side bl points to */
function drgTube(P,c,d,run,g,belly,hd){const r=c[3],h=Math.hypot(d[0],d[1])||1,w=hd||[d[0]/h,d[1]/h]/* the way it heads over the ground */,q0=d[0]*w[0]+d[1]*w[1],bk=[-d[2]*w[0],-d[2]*w[1],q0]/* its back: square to the way it runs */;
  P.push({x:c[0],y:c[1],z:c[2],a:r,b:r,c:r,g,skin:(x,y,z,nz)=>{const q=x*bk[0]+y*bk[1]+z*bk[2];if(belly&&q<-.3)return(run%7)<2?DCO:DCY;return drgHide(nz,nz>.42&&drgScale(run/4,Math.atan2(x*d[1]-y*d[0],q)*r/3.4))}});return bk}
/* the red spines down its back: at c, standing along bk, leaning back from the way it runs */
const drgSpine=(P,c,d,bk,h)=>{const r=c[3]*.85,a=[0,1,2].map(k=>c[k]+bk[k]*r),b=[0,1,2].map(k=>a[k]+bk[k]*h-d[k]*h*.55);drgPeg(P,a,b,Math.max(1.2,h*.2),.5,{m:'s',g:'s'})};
/* one wing (s: -1 left, 1 right): from the shoulder S to the elbow e and the wrist w, high over its back, and from there long bowed fingers t down to
   clawed tips, the skin hung between them in scallops. o: how far a finger bows out on its way. fold (arched over it, at rest), up (raised, the wind-up), open (thrown wide), down (the beat of it) */
const DRG_WING={fold:{e:[-6,24,66],w:[10,32,108],t:[[-84,62,44],[-66,50,24],[-42,34,22]],b:[-28,14,34],o:[-12,16,34]},
  up:{e:[2,34,88],w:[6,54,134],t:[[-22,108,150],[-46,108,106],[-50,78,70]],b:[-28,12,36],o:[4,8,20]},
  open:{e:[4,50,82],w:[14,92,112],t:[[0,166,58],[-26,140,30],[-36,98,20]],b:[-30,14,32],o:[2,20,26]},
  sweep:{e:[16,44,20],w:[36,92,10],t:[[30,152,4],[-38,138,3],[-80,94,3]],b:[-46,12,14],o:[9,14,3]}/* flat on the ground on both sides, as long and as broad as they go, all the skin to be seen: the sweep, and left lying open */,
  down:{e:[4,46,58],w:[12,86,60],t:[[2,142,4],[-20,122,-6],[-34,88,0]],b:[-30,14,30],o:[4,22,12]}};
/* the strokes between them. rise: heaved up and back as far as they go, before the slam. smear: the one drawing on their way down, stretched wide. bump: flat, and jarred up off the ground again by the blow */
{const G=DRG_WING,mix=(a,b,f,w)=>a.map((v,i)=>Array.isArray(v)?mix(v,b[i],f,w):(v+(b[i]-v)*f)*(i?w:1)),go=(a,b,f,w)=>({e:mix(a.e,b.e,f,1),w:mix(a.w,b.w,f,w),t:mix(a.t,b.t,f,w),b:mix(a.b,b.b,f,1),o:mix(a.o,b.o,f,1)});
  G.rise={e:[-4,30,94],w:[-10,46,144],t:[[-50,94,160],[-68,92,112],[-62,66,72]],b:[-28,12,36],o:[-8,10,22]};G.smear=go(G.up,G.sweep,.58,1.22);
  /* limp: dead, dropped flat and spread, no part of it higher than his ankles */G.limp={e:[8,46,11],w:[20,94,6],t:[[2,152,3],[-46,130,3],[-76,84,3]],b:[-46,12,9],o:[6,-9,2]};
  G.bump={e:[14,42,32],w:[34,88,24],t:[[28,148,26],[-38,134,20],[-80,92,11]],b:[-46,12,16],o:[8,8,14]}}
/* torn 0-3: whole, slightly torn, badly torn, in ribbons (a step every third of e.D.WING hits) */
function drgWing(D,P,s,pose,torn){const K=D.SC,V=DRG_WING[pose],S=[12,11*s,38],m=q=>[12+(q[0]-12)*D.WINGS,(11+(q[1]-11)*D.WINGS)*s,Math.max(3,38+(q[2]-38)*D.WINGS)]/* all of it from the shoulder out */,E=m(V.e),Wr=m(V.w),B=[V.b[0],V.b[1]*s,V.b[2]],bow=[V.o[0],V.o[1]*s,V.o[2]],g='w'+s,
    fg=(A,k)=>f=>drgLerp(Wr,A,f).map((v,i)=>v+bow[i]*k*4*f*(1-f))/* a finger, bowed */,/* each wing's own materials, so one can flash or freeze by itself */M=m=>m+(s<0?'l':'r'),F=V.t.map((q,i)=>fg(m(q),[1,.8,.55][i])),st=(O,A)=>f=>drgLerp(O,A,f),
    len=(c,n=6)=>{let l=0,p=c(0);for(let i=1;i<=n;i++){const q=c(i/n);l+=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);p=q}return l},
    web=(pts,a,c,cut,j0=0)=>{const n=Math.ceil(Math.max(len(a),len(c))*K*1.42),A=a(1),C=c(1),w=Math.ceil(Math.hypot(A[0]-C[0],A[1]-C[1],A[2]-C[2])*K*1.45)+1;
      for(let i=0;i<=n;i++){const f=i/n,p=a(f),q=c(f);for(let j=0;j<=w;j++){const u=j/w;if(f>1-(cut&&torn?cut+[0,.1,.24,.42][torn]+[0,.08,.16,.24][torn]*Math.sin(u*21+j0):cut)*Math.sin(Math.PI*u))continue;if(torn&&u>.1&&u<.92&&Math.sin(u*9+f*4+j0)*Math.sin(f*10-u*4+j0)>[1,.8,.5,.12][torn])continue;pts.push((p[0]+(q[0]-p[0])*u)*K,(p[1]+(q[1]-p[1])*u)*K,(p[2]+(q[2]-p[2])*u)*K,u<.1||u>.93?DCV:DCW)}}};
  /* the skin, worked out once for each way it is held: the left wing's is the right one's turned over */const W=DRG.w||(DRG.w=new Map()),wk=D.id+pose+(torn||0);let pts=W.get(wk);if(!pts){const L=[];if(s<0){drgWing(D,[],1,pose,torn);pts=W.get(wk)}else{web(L,F[0],F[1],.3,1);web(L,F[1],F[2],.3,2.4);web(L,F[2],st(Wr,B),.2,4);web(L,st(E,Wr),st(E,B),0);web(L,st(S,E),st(S,B),0);pts=new Float32Array(L);drgCap(W,14);W.set(wk,pts)}}P.push({pts,s,up:0,g,cm:s<0?DRG_LW:null});
  const run=(c,r0,r1,o)=>{const n=Math.ceil(len(c)/3);for(let i=0;i<n;i++)drgPeg(P,c(i/n),c((i+1)/n),r0+(r1-r0)*i/n,r0+(r1-r0)*(i+1)/n,o)};
  drgPeg(P,S,E,5,3.4,{m:M('g'),g});drgPeg(P,E,Wr,3.4,2.5,{m:M('b'),g});F.forEach((c,i)=>{run(c,i?1.4:2.2,.9,{m:M(i?'y':'b'),g});/* a claw at its tip */const a=c(.94),b=c(1),d=[0,1,2].map(k=>b[k]+(b[k]-a[k])*1.1);drgPeg(P,b,d,1.5,.5,{m:M('z'),g:'k'+s})});
  /* the hook at its wrist */drgPeg(P,Wr,[Wr[0]+9,Wr[1]+2*s,Wr[2]+8],2.4,.6,{m:M('z'),g:'k'+s})}
/* the body and wings */
const DRG_UP=-4/* px its body is carried higher than its parts are written: slung low between its elbows */;
/* tk: in flight, its legs curled up. tl, tr: how torn that wing is */
function drgBody(D,tk,wing,dead,tl,tr){const P=[],dz=dead?-13:DRG_UP;
  /* lean: a deep chest, a narrow waist */drgLine([[-36,0,25,10.5],[-22,0,27,14.5],[-6,0,27,13.5],[12,0,31,17],[27,0,35,13.5]],2.5,(c,f,d,run)=>{c[2]+=dz;P.push({x:c[0],y:c[1],z:c[2],a:c[3]*.7,b:c[3],c:c[3]*1.04,g:'b',skin:(x,y,z,nz)=>z<-.52||x>.3&&f>.8&&Math.abs(y)<.5&&z<-.4?(run%7)<2.5?DCO:DCY:drgHide(nz,nz>.42&&drgScale(run/5,Math.atan2(y,z)*c[3]/4))});if(Math.floor(run/2.5)&1)drgSpine(P,c,d,[0,0,1],8)});
  /* its legs, only curled up in flight: on the ground they move by themselves (dragon-legs.js) */if(tk)for(let i=0;i<4;i++)drgLegOf(D,i,{fr:8},null,P);
  const n=P.length,wz=wing==='sweep'||wing==='limp'?DRG_UP:dz/* a wing lying on the ground lies no lower when the rest of it drops */;for(const s of[-1,1])drgWing(D,P,s,wing,s<0?tl:tr);for(let i=n;i<P.length;i++){const q=P[i];if(q.pts){q.up=wz*D.SC;q.lo=1}else q.z=Math.max(q.c+.4,q.z+wz)}/* no part of a wing goes into the ground: what would lies along it */
  return drgScaled(P,D)}
/* the whole beast drawn D.SC times that */
function drgScaled(P,D){const K=D.SC;for(const q of P)if(!q.pts){q.x*=K;q.y*=K;q.z*=K;q.a*=K;q.b*=K;q.c*=K}return P}
// ---- the neck and the tail: alive, moved on SNK.fps times a second like a snake's body (snake.js) and drawn afresh each time.
/* how the neck is held side on, for each thing it does: [out from the chest, up], then its head: p how far it looks down, o how far its jaws are open; v how quickly it gets there, w how much it weaves */
const DRG_NECK={idle:{l:[[0,0],[10,18],[17,37],[28,52],[43,55],[55,43]],p:.5,o:0,v:.2,w:1}/* up in an arch and down to him: with him at its feet its face must still be on the screen */,low:{l:[[0,0],[15,9],[31,6],[45,-7],[57,-20],[71,-25]],p:.12,o:0,v:.3,w:.9}/* along the ground */,
  wind:{l:[[0,0],[5,13],[17,17],[24,6],[30,-7],[38,-18]],p:.15,o:.8,v:.55,w:.2},far:{l:[[0,0],[20,13],[42,15],[61,7],[75,-5],[87,-17]],p:.3,o:.5,v:.8,w:0},near:{l:[[0,0],[13,10],[26,9],[36,0],[42,-12],[45,-22]],p:.4,o:.5,v:.8,w:0},
  breath:{l:[[0,0],[5,17],[13,31],[26,36],[38,30],[46,18]],p:.1,o:1.8,v:.3,w:.35}/* lifted, to pour its fire down in front of it: the only time in a fight its head leaves the ground */,roar:{l:[[0,0],[6,14],[16,20],[27,15],[35,3],[42,-9]],p:-.1,o:1.2,v:.3,w:.5}/* arched, its open jaws out over him: held any higher they were off the top of the screen */,
  fly:{l:[[0,0],[20,4],[40,5],[60,4],[78,2],[94,0]],p:.1,o:.3,v:.25,w:.7},
  glide:{l:[[0,0],[20,4],[40,5],[60,4],[78,2],[94,0]],p:.1,o:.3,v:.25,w:.25}/* the same, all but still: seen from very near */,prowl:{l:[[0,0],[11,12],[24,11],[35,-1],[44,-14],[54,-21]],p:.2,o:.12,v:.22,w:1.1}/* how it stands for most of a fight: drawn back a little, its head down near the ground */,dive:{l:[[0,0],[16,4],[32,2],[47,-7],[58,-20],[65,-34]],p:0,o:1.9,v:.5,w:.35}/* flying low, its fire going down out of its wide open mouth */,
  hang:{l:[[0,0],[5,14],[13,24],[23,22],[31,9],[36,-7]],p:.35,o:.05,v:.7,w:.3}/* hovering, its neck drawn back in an arch over its chest, its mouth shut */,rear:{l:[[0,0],[5,12],[11,19],[17,18],[21,10],[24,0]],p:-.1,o:1.95,v:.45,w:0}/* coming straight at the camera: its neck points at us, so its head hangs before its chest, between its wings */,hurl:{l:[[0,0],[13,9],[28,9],[42,-1],[52,-15],[60,-28]],p:-.1,o:1.95,v:.85,w:0}/* and thrown out from there with each fire it spits, its head tipped back and its jaws as wide as they go: he looks down at it from the front, and with its snout pointing down at him an open mouth is hidden under it */,
  spit:{l:[[0,0],[13,12],[27,10],[39,-2],[49,-14],[58,-20]],p:-.1,o:1.95,v:.85,w:0}/* the same, on the ground */,
  daze:{l:[[0,-8],[14,-20],[29,-28],[43,-30],[56,-30],[68,-30]],p:.04,o:.6,v:.45,w:0}/* knocked senseless: flat out on the ground, its jaw hanging */,
  heave:{l:[[0,-10],[15,-11],[29,-4],[42,4],[54,3],[65,-6]],p:.2,o:.3,v:.3,w:0}/* dying, its head dragged up off the ground one last time */,
  dead:{l:[[0,-10],[18,-21],[38,-28],[58,-29],[78,-29],[96,-29]],p:.06,o:.2,v:.4,w:0}};
/* the same as turns and lengths, so going from one to another it bends and never shrinks */
for(const k in DRG_NECK){const V=DRG_NECK[k];V.q=[];V.n=[];for(let i=1;i<V.l.length;i++){const x=V.l[i][0]-V.l[i-1][0],z=V.l[i][1]-V.l[i-1][1];V.q.push(Math.atan2(z,x));V.n.push(Math.hypot(x,z))}}
const DRG_ROOT=[24,36],DRG_REACH=2.75/* radians its neck comes round to a side: right back past its own shoulder */,DTL={g:11.4,x:-36,z:24}/* the tail: how far apart its joints are, and where it leaves the body */;
/* a neck and tail as they are now. A: how far round each joint of the neck is, off its body's heading; q, n: its bends and lengths; T: the way each length of the tail points, in the map */
function drgLimbs(D,neck,h){const V=DRG_NECK[neck];return{A:V.q.map(()=>0),q:V.q.slice(),n:V.n.slice(),p:V.p,o:V.o,w:V.w,s:1,ph:Math.random()*6.283,tp:Math.random()*6.283,T:Array.from({length:D.TAIL},()=>h+Math.PI),tz:1,dz:0,v:0}}
/* how far round it is bent, 0 ahead to 1 back along its body: then the root of it turns too, it uncoils and it goes over the shoulder */
const drgBent=N=>clamp((Math.abs(N.A[N.A.length-1])-.7)/1.3,0,1);
/* moved on a step. o: neck, aim (radians off h), now (its head is there at once), h, tail ('' it weaves, 'tw' drawn back to one side, 'wh' swung round to the other, u: how far through), sd, mv, air, dead, str: how far out it reaches, or max: at most */
function drgLimbStep(D,N,o){N.ko=o.ko?1:0;const V=DRG_NECK[o.neck],m=N.A.length,e=(a,b,k)=>a+(b-a)*k;for(let i=0;i<m;i++){N.q[i]=e(N.q[i],V.q[i],V.v);N.n[i]=e(N.n[i],V.n[i],V.v)}N.p=e(N.p,V.p,V.v);N.o=o.jaw===undefined?e(N.o,V.o,V.v):e(N.o,o.jaw,.8)/* a bite's jaws: open wide, and shut in an instant */;N.w=e(N.w,V.w,.3);N.tz=e(N.tz,o.air?0:1,.2);N.dz=o.dead?1:0/* with its body, that drops at once */;
  /* the head leads, and each joint back to the chest follows the one before it */const h=m-1;N.A[h]=o.now?o.aim:N.A[h]+clamp((o.aim-N.A[h])*.5,-.55,.55);for(let i=h-1;i>=0;i--)N.A[i]=e(N.A[i],N.A[i+1]*e([.2,.6,.85,.95][i],1,drgBent(N)*.8)/* it leaves the chest forward and bends from there, never off to one side of it */,o.now?.6:.5);N.s=e(N.s,o.str||Math.min(1+.4*drgBent(N),o.max||9),o.str?.8:.35);
  if(!o.dead&&!o.still){N.ph+=.21;N.tp+=o.mv||o.air?.34:.23}
  /* the tail: a wave runs down it, wider toward the tip; it trails round after the body when that turns */const n=D.TAIL,w0=o.dead?0:o.air?.6:1;let bk=-DTL.x;for(let i=0;i<n;i++){const f=i/(n-1);let a=Math.sin(N.tp-i*.62)*(.07+.42*f)*w0+(o.dead?.09*i*.5:0),k=.55-.3*f;
    if(o.tail){const c=(.3+i*.17)*o.sd,u=o.tail==='tw'?1:1-2*clamp((o.u||0)*1.45-.45*f,0,1);a=c*u;k=o.tail==='tw'?.5:.95}else if(o.back!=null){/* a wall behind it: it bends round to one side before that and lies along it */const u=clamp(1-(o.back-bk-12)/50,0,1);a+=((o.side||1)*1.7-a)*u*u*(3-2*u)}N.T[i]+=angW(o.h+Math.PI+a-N.T[i])*k;bk+=Math.cos(N.T[i]-o.h-Math.PI)*DTL.g}N.v++}
/* where they run, in the body's own space as it is drawn: its heading there is off by `off` from its true one (eight facings), hw is the heading drawn. s -1: mirrored */
function drgLimbLines(D,N,off,hw,s,flat){const m=N.A.length,L=[],R=i=>13-6.5*Math.pow(i/m,.7),ro=DRG_ROOT;let x=ro[0],y=0,z=ro[1]+DRG_UP*(1-N.dz);const bt=drgBent(N);L.push([x,y,z,R(0)]);for(let i=0;i<m;i++){const a=N.A[i]+off,c=Math.cos(N.q[i]+Math.sin(N.ph*.7-i)*.07*N.w)*N.n[i]*D.NECK*N.s;x+=c*Math.cos(a);y+=c*Math.sin(a);z+=Math.sin(N.q[i])*N.n[i]*D.NECK;L.push([x,y,z+bt*15*Math.sin((i+1)/m*Math.PI)/* over its own shoulder */,R(i+1)])}
  const hy=N.A[m-1]+off,at=L[m];/* the weave: a wave up the neck, none at the chest, the head all but still */const W=[];drgLine(L,9,(c,f)=>{const w=N.w*7.5*Math.sin(N.ph-f*5.2)*Math.sin(Math.min(1,f*1.12)*Math.PI*.94),a=N.A[Math.min(m-1,Math.floor(f*m))]+off;W.push([c[0]-Math.sin(a)*w,c[1]+Math.cos(a)*w,c[2],c[3]])});
  /* its jaw and chin never go into the ground: the head is held up by as much, and the neck with it, less and less down to the chest */{const e=W[W.length-1],q=N.p,j=N.p+N.o*.62,up=1.12*Math.max(8*Math.cos(q)+25*Math.max(0,Math.sin(q)),9*Math.cos(j)+21*Math.max(0,Math.sin(j)))-e[2];if(up>0)W.forEach((c,i)=>{const f=i/(W.length-1);c[2]+=up*f*f*(3-2*f)});for(const c of W)c[2]=Math.max(c[2],c[3])}
  const T=[];x=DTL.x;y=0;const gr=!flat,z0=DTL.z+DRG_UP*(1-N.dz)-13*N.dz;for(let i=0;i<=D.TAIL;i++){const f=i/D.TAIL,r=9.8*(1-f)+1.5;T.push([x,y,Math.max(r,(z0-5)*(N.tz*Math.exp(-i*.42)+(1-N.tz))+(1-N.tz)*Math.sin(N.tp-i*.5)*7*f+N.tz*f*f*5*(1-N.dz)*(1+Math.sin(N.tp*.8-i*.5))+4),r]);if(i<D.TAIL){const a=N.T[i]-hw;x+=Math.cos(a)*DTL.g;y+=Math.sin(a)*DTL.g}}
  const e=W[W.length-1],o={L:W,at:[e[0],e[1],e[2]],yaw:hy+.12*N.w*Math.cos(N.ph-4.6),p:N.p,o:N.o,ko:N.ko,T};if(s<0){for(const l of[W,T])for(const c of l)c[1]*=-1;o.at[1]*=-1;o.yaw*=-1}return o}
/* the thin end of its tail, its last DRG_TIP joints, in materials of its own (they look the same): dead, he walks over that */
const DRG_TIP=4,DRG_TIPC=(()=>{const T=new Uint8Array(256).map((v,i)=>i);for(const m of['b','g','s'])for(let s=0;s<4;s++)T[lgCode(m,s)]=lgCode(m+'t',s);return T})();
function drgTail(D,N){const P=[];drgLine(N.T,2.6,(c,f,d,run)=>{const b=[-d[0],-d[1],-d[2]],n=P.length,bk=drgTube(P,c,b,run,'t',0);if(Math.floor(run/2.6)%2&&f<.97)drgSpine(P,c,b,bk,7.5-f*4);if(f>1-DRG_TIP/D.TAIL)for(let i=n;i<P.length;i++){const q=P[i],k=q.skin;if(k)q.skin=(x,y,z,nz)=>DRG_TIPC[k(x,y,z,nz)];else q.m+='t'}});return drgScaled(P,D)}
function drgNeck(D,N){const P=[],cy=Math.cos(N.yaw),sy=Math.sin(N.yaw);
  drgLine(N.L,2.2,(c,f,d,run)=>{const h=Math.hypot(d[0],d[1]),a=N.yaw*Math.pow(f,.7)/* where it runs straight up, the way it leans is its head's */,bk=drgTube(P,c,d,run,f<.25?'b':'n',1,[Math.cos(a),Math.sin(a)]);if(Math.floor(run/2.2)%3===1&&f>.04&&f<.95)drgSpine(P,c,d,bk,8-f*2)});
  const HS=1.12,gp=Math.max(0,N.o-.7)*.45/* gaping, its skull tips back too */,at=(f,r,u,q=N.p-gp)=>{const cp=Math.cos(q),sp=Math.sin(q);f*=HS;r*=HS;u*=HS;const h=f*cp+u*sp;return[N.at[0]+h*cy-r*sy,N.at[1]+h*sy+r*cy,N.at[2]+u*cp-f*sp]},
    ball=(q,r,o)=>P.push({x:q[0],y:q[1],z:q[2],a:r*HS,b:r*HS,c:r*HS,...o}),peg=(a,b,r0,r1,o)=>drgPeg(P,a,b,r0*HS,r1*HS,o),sk={g:'h',skin:(x,y,z,nz)=>drgHide(nz,0)},jp=N.p+N.o*.62/* the lower jaw swings down */;
  for(const s of[-1,1])ball(at(0,s*2.6,1),8.2,sk);peg(at(5,0,1.5),at(23,0,-1),6.8,4.4,sk);for(const s of[-1,1]){peg(at(7,s*2.4,0),at(22,s*2,-1.6),5,3,sk);ball(at(23.5,s*2.7,1.8),2.1,sk);ball(at(25.4,s*2.8,2.4),.7,{m:'K',g:'h'})}
  const wd=clamp((N.o-1.2)*2,0,1)*1.3/* wide open, its lower jaw spreads */;peg(at(1,0,-4,jp),at(20,0,-4.6,jp),5.6+wd*.5,3.1+wd,{g:'j',skin:(x,y,z,nz)=>z<-.1?DCY:N.o>.3&&nz>.2?DCR:drgHide(nz,0)});
  if(N.o>.3){peg(at(5,0,-3,N.p+N.o*.3),at(18,0,-3.4,N.p+N.o*.3),4.4+wd*.5,2.6+wd,{m:'r',g:'j'});if(N.ko){/* its tongue lolls out of the side of its mouth */peg(at(8,1,-3,N.p+N.o*.45),at(19,6,-4,jp),2,1.8,{m:'s',g:'q'});peg(at(19,6,-4,jp),at(23,13,-9),1.8,1.3,{m:'s',g:'q'})}else peg(at(8,0,-3,N.p+N.o*.45),at(25,0,-1,N.p+N.o*.5),1.7,.9,{m:'s',g:'q'})}
  /* fangs, the long pair in front */for(const s of[-1,1]){for(const[f,l]of[[21,N.o>.7?7.5:4.6],[16.5,N.o>.7?4.6:2.8],[12,2.8]])peg(at(f,s*3.9,-3),at(f+.5,s*4,-3-l),1.05,.5,{m:'z',g:'f'});if(N.o>.3)for(const f of[18.5,13])peg(at(f,s*2.9,-2.4,jp),at(f,s*3,N.o>.7?3.2:.8,jp),1,.5,{m:'z',g:'f'})}
  for(const s of[-1,1]){/* heavy brows, eyes sunk under them */peg(at(1,s*6.8,7),at(13,s*4.4,4.6),2.5,1.5,{g:'e',skin:(x,y,z,nz)=>drgHide(nz,0)});for(const f of[7.4,9,10.6])ball(at(f,s*(8-f*.13),3),N.ko?1.1:1.35,{m:N.ko?'K':'E',g:'E'})/* shut when it is out cold */;
    /* two long horns swept out to its sides and back, wide enough that the neck passes between them however it is held, and three spines off each cheek, shorter as they go down */
    const H=[at(-2,s*5.5,6),at(-6,s*13,13),at(-13,s*19.5,19),at(-23,s*23.5,24),at(-34,s*24,28)];for(let i=0;i<4;i++)peg(H[i],H[i+1],[3.3,2.8,2.2,1.5][i],[2.8,2.2,1.5,.6][i],{m:'z',g:'H'+s});
    for(const[u,l,o]of[[2,12,6],[-2.5,11,6.5],[-6,8,5]])peg(at(-3,s*7.5,u),at(-3-l,s*(7.5+o),u+(u>0?4:u<-4?-4:-.5)),1.7,.5,{m:'s',g:'c'+s})}
  peg(at(18,0,4.5),at(21,0,10.5),2,.6,{m:'z',g:'N'});/* a horn on its nose, spikes under its chin */for(const f of[6,12])peg(at(f,0,-8,jp),at(f-4,0,-13,jp),1.5,.5,{m:'s',g:'ch'});for(const f of[-4,2])peg(at(f,0,8),at(f-5,0,15),1.9,.6,{m:'s',g:'s'});
  return drgScaled(P,D)}
// ---- the drawing: its body in its stance is kept (a few of them); the neck and tail are laid into it by depth, so either can pass before or behind any
// of it, and only the ground they cover is finished and lit again (creatures/live-grid.js)
const DRG_G=lgNew(DRG.W,DRG.H,DRG.OX,DRG.OY,DRG.GY,5);
function drgCap(m,n){while(m.size>n)m.delete(m.keys().next().value)}
/* flat: pressed to the ground, for its shadow */
function drgBare(D,v,b,flat){const tk=b.fr===8?1:0,pk=D.id+tk+b.wing+b.dead+(b.tl||0)+(b.tr||0),k=v+'|'+pk+(flat?'f':'');let q=DRG.b.get(k);if(q)return q;const C=DRG.pt||(DRG.pt=new Map());let P=C.get(pk);if(!P){P=drgBody(D,tk,b.wing,b.dead,b.tl,b.tr);drgCap(C,8);C.set(pk,P)}
  lgClear(DRG_G);const X=lgLay(DRG_G,P,PM_ANG[v],flat);q=lgKeep(DRG_G,X);q.k=k;q.out=lgFinish(DRG_G,X);drgCap(DRG.b,24);DRG.b.set(k,q);return q}
/* the left wing's skin is a material of its own, so the one that is hit can flash (L.hit: 1 the left, 2 the right) */
const DRG_HIT='#f0c860',DRG_COLD='#6cb4ff',DRG_LW=(()=>{const T=new Uint8Array(256).map((v,i)=>i);for(const[a,b]of[['w','wl'],['v','vl']])for(let s=0;s<4;s++)T[lgCode(a,s)]=lgCode(b,s);return T})();
/* frozen: the same drawing in ice. L.ice: 1 the left wing, 2 the right, 3 all of it (its head and neck are laid by themselves) */
const DRG_ICE=(()=>{const a=['#0a0a14','#2c55a0','#6cb4ff','#6cb4ff'],b=['#0a0a14','#183165','#2c55a0','#2c55a0'],c=['#0a0a14','#6cb4ff','#7cc8fc','#7cc8fc'];return{b:a,g:b,y:c,z:c,w:a,v:b,o:a,s:c,r:b}})();
function drgIced(R,n){const q={...R};if(n===3)for(const m in R)q[m]=DRG_ICE[m[0]]||R[m];else{const l=n===1?'l':'r';for(const m of['b','g','y','z'])q[m+l]=DRG_ICE[m];for(const m of['w','v'])q[n===1?m+'l':m]=DRG_ICE[m]}return q}
/* its colours in this light: one for each material and tone */
/* the wings as hurt as they are: R with the skin of each in its colour for that (D.WHURT). L.wh: [left, right] as drawn, 0 unhurt */
const dragonRed=(e,i)=>e.wg?Math.min(5,Math.floor(e.wg[i]*5/e.D.WING)):0;
function drgHurt(D,R,W){if(!W||!D.WHURT||!W[0]&&!W[1])return R;R={...R};W.forEach((n,i)=>{if(!n)return;const[c,f]=D.WHURT[n-1],l=i?'':'l';R['w'+l]=[R.w[0],f,c,c];R['v'+l]=[R.w[0],pmDim(f),f,f]});return R}
function drgInk(D,L){const k=D.id+(L.wh||'')+'|'+(L.hit||0)+(L.cold?'c':'')+(L.ice||0)+L.base+'|'+(L.warm===2)+(L.sw?'|'+L.sw.k:'')+SHB.on;let q=DRG.c.get(k);if(!q){const h=L.cold?DRG_COLD:DRG_HIT,R=drgHurt(D,monRamp(D.ramp,L.sw),L.wh);q=lgInk(L.ice?drgIced(R,L.ice):R,L.base,L.warm===2,{E:EYE_RED,...(L.hit===1?{wl:h,vl:h}:L.hit===2?{w:h,v:h}:0)});q.k=k;drgCap(DRG.c,32);DRG.c.set(k,q)}return q}
/* its body lit, as a canvas */
function drgBodyArt(B,ink,mir){const C=B.cv||(B.cv=new Map()),k=ink.k+mir;let c=C.get(k);if(!c){drgCap(C,5);c=lgPaint(B.out,ink,mir);C.set(k,c)}return c}
/* all of it, back to front: [canvas, across and down from its corner to the ground under its middle]. K keeps what was drawn last; key: what the neck and tail are now; b.ft: its feet, while it is on them */
function drgArt(D,K,v,mir,b,N,key,L){const ink=drgInk(D,L),ink2=L.head?drgInk(D,{...L,ice:3,hit:0}):ink/* its neck and head, frozen or not */,B=drgBare(D,v,b),k=B.k+'|'+mir+b.fr+key;if(K.k!==k){const bob=Math.round(drgBob(b,b.ft)*D.SC),ang=PM_ANG[v],T=drgTail(D,N),H=drgNeck(D,N);if(bob){for(const q of H)q.z+=bob;T.forEach((q,i)=>q.z+=bob*Math.max(0,1-i/T.length*3))}K.k=k;K.ink=null;lgPut(DRG_G,B,bob);
    const X=b.fr===8?[]:DRG_FEET.map((_,i)=>lgLay(DRG_G,drgScaled(drgLegOf(D,i,b,b.ft&&b.ft[i]),D),ang));X.push(lgLay(DRG_G,T,ang),lgLay(DRG_G,H,ang));const old=K.o||[];if(old.length>X.length)old.splice(0,old.length-X.length)/* the legs come first */;K.o=X.map((x,i)=>lgFinish(DRG_G,x,old[i]));K.B=bob?{...B.out,y:B.out.y-bob}:B.out;K.mir=mir;K.n=(K.n||0)+1}
  const m=K.o.length;K.L=[ink,...K.o.map((_,i)=>i===m-1?ink2:ink)];const kk=ink.k+ink2.k;
  if(K.ink!==kk){K.ink=kk;K.c=K.o.map((o,i)=>lgPaint(o,K.L[i+1],mir,K.c&&K.c[i]))}
  return[[drgBodyArt(B,ink,mir),K.B],...K.o.map((o,i)=>[K.c[i],o])].map(([c,o])=>[c,mir?o.w-1-(DRG.OX-o.x):DRG.OX-o.x,DRG.OY-o.y,o.w,o.h])}
/* standing still, in a stance {fr, wing, dead, neck, aim, tail, sd}, all as one canvas: for the arena's panel */
function drgWhole(D,v,mir,o,L){const N=drgLimbs(D,o.neck||'idle',0);N.ph=1;N.tp=.6;for(let i=0;i<14;i++){drgLimbStep(D,N,{neck:'idle',aim:0,h:0,...o,sd:o.sd||1});if(!o.move){N.ph=1;N.tp=.6}}const A=drgArt(D,{},v,mir,{fr:0,wing:'fold',dead:0,...o},drgLimbLines(D,N,0,0,mir?-1:1),'',L),x=Math.max(...A.map(a=>a[1])),y=Math.max(...A.map(a=>a[2])),c=document.createElement('canvas');c.width=x+Math.max(...A.map(a=>a[3]-a[1]));c.height=y+Math.max(...A.map(a=>a[4]-a[2]));const g=c.getContext('2d');for(const a of A)g.drawImage(a[0],0,0,a[3],a[4],x-a[1],y-a[2],a[3],a[4]);return[c,x,y]}
/* how many hits each wing has taken: e.wg [left, right]. How torn it is, 0 to 3; at 3 it is no more use */
const dragonTorn=(e,i)=>e.wg?Math.min(3,Math.floor(e.wg[i]*3/e.D.WING)):0,dragonWhole=(e,i)=>dragonTorn(e,i)<3;
/* what it is doing: its body's stance, and what its neck and tail make for. Each state says its own (dragon-moves.js) */
function dragonPose(e){const b={fr:DRS[e.st].air?8:0,wing:'fold',dead:0,neck:e.D.HOLD,tail:'',tl:dragonTorn(e,0),tr:dragonTorn(e,1)},S=DRS[e.st];Object.assign(b,S.pose&&S.pose(e,e.D));if(e.lay>0)b.wing='sweep'/* held down by them */;else if(e.wu>0&&b.wing==='fold')b.wing=e.wu>.14?'bump':'down'/* and taken up off the ground again */;return b}
/* the same for a body drawn mirrored: its left is its right */
const drgMir=(b,mir)=>mir?{...b,tl:b.tr,tr:b.tl,ft:drgFeetMir(b.ft,1),fr:b.fr>3&&b.fr<8?(b.fr-4+2)%4+4:b.fr}:b;
/* its neck and tail moved on, a step at a time */
function dragonLimb(e,dt){const N=e.N||(e.N=drgLimbs(e.D,'fly',e.h));e.nT=(e.nT||0)+dt;let n=0;/* shown in steps, DRG.STEP of a snake's at a time: held, then on to the next, as a sprite is; at once when it does something new */const s=1/SNK.fps;if(e.nT<s*DRG.STEP&&(e.nS===e.st&&!DRS[e.st].quick||e.nT<s))return N;e.nS=e.st;while(e.nT>=s-1e-6&&n++<DRG.STEP+1){e.nT-=s;const q=e.pz=dragonPose(e);drgLimbStep(e.D,N,{neck:q.neck,aim:clamp(e.aim||0,-DRG_REACH,DRG_REACH),now:DRS[e.st].now,h:e.h,tail:q.tail,u:e.k/e.D.WHIP,sd:e.sd,mv:e.mv,air:e.z>8,back:dragonBack(e),side:e.ts||(e.ts=Math.random()<.5?1:-1),dead:q.dead,ko:q.ko,still:DRS[e.st].still,jaw:q.jaw,str:DRS[e.st].reach&&e.str,max:DRS[e.st].watch&&e.room})}if(n>DRG.STEP+1)e.nT=0;if(n)dragonGait(e,e.pz,e.mill);return N}
/* its body changes stance on the same beat its neck and tail move on, so no part of it runs ahead of the rest */
const dragonHeld=e=>e.pz||dragonPose(e);
/* where they are, in its own space (kept until the next step) */
function dragonLines(e){const N=e.N||dragonLimb(e,0);if(N.gv!==N.v||N.gh!==e.h){N.gv=N.v;N.gh=e.h;N.gl=drgLimbLines(e.D,N,0,e.h,1)}return N.gl}
/* the facing it is drawn in, and its neck and tail for that: they point where they truly do, whichever of the eight its body is drawn at */
/* its body is only ever seen from the front (it faces south) or from the back (flying off to the north): when it turns, only its shadow shows it (shade) */
function dragonView(e,shade){const eh=shade?e.h:Math.sin(e.h)<-.5?-Math.PI/2:Math.PI/2,f=pmFacing(eh),v=Math.abs(f),mir=f<0,w=(mir?Math.PI-PM_ANG[v]:PM_ANG[v])+pmYaw(),off=angW(eh-w);return{v,mir,w,off,key:'|'+(e.N?e.N.v:0)+'|'+Math.round(w*50)+'|'+Math.round(off*50)}}
/* so long a thing is lit by how near the light is to the nearest of it, not to its middle */
function dragonLight(e){const x=e.x,y=e.y;let b=Math.hypot(P.x-x,P.y-y),q=null;for(const p of[dragonHead(e),...dragonBody(e)]){const l=Math.hypot(P.x-p[0],P.y-p[1]);if(l<b&&!isSolid(Math.floor(p[0]),Math.floor(p[1]))){b=l;q=p}}if(q){e.x=q[0];e.y=q[1]}try{return pmLight(e)}finally{e.x=x;e.y=y}}
function dragonArt(e){const V=dragonView(e),N=e.N||dragonLimb(e,0),L=dragonLight(e),h=t-e.wT[0]<.08?1:t-e.wT[1]<.08?2:0;const w=e.ice===0?1:e.ice===1?2:0;if(h){L.hit=V.mir?3-h:h;L.cold=e.cold}if(DRS[e.st].grow)L.base=0/* close to the camera, in one light all the way */;else if(L.base<-1)L.base=-1/* the fire in its throat lights it when it is out past his light: half of it is always on the screen (render/boss-cam.js), so it is never just a black shape there */;if(w)L.ice=V.mir?3-w:w;L.head=e.ice==='face';{const a=dragonRed(e,0),b=dragonRed(e,1);L.wh=V.mir?[b,a]:[a,b]}return drgArt(e.D,e.K||(e.K={}),V.v,V.mir,drgMir({...dragonHeld(e),ft:e.ft},V.mir),drgLimbLines(e.D,N,V.off,V.w,V.mir?-1:1),V.key,L)}
/* about to shake the ice off, or to bring its wings down: it trembles, art px */
const dragonShake=e=>e.ice!=null&&e.lay>0&&t-Math.max(...e.wT)<.12/* and it jolts at every blow on the ice */||(e.ice!=null&&e.lay>0&&e.lay<.8||e.st==='stun'&&e.k>e.D.STUN-.8)||e.st==='wake'&&e.k<.5&&e.ice!=null||e.st==='last'&&e.k<e.D.LAST[0]||e.st==='gwind'&&e.k>e.D.GWIND-.22/* straining at the top, before they come down */?Math.floor(t*22)%2*2-1:0;
function drawDragon(e){const u=Math.max(1,Math.round(TS/16));if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawDragon(e),TS*12,1);if(!drawDragon.k){drawDragon.k=1;try{nesKeep(()=>drawDragon(e))}finally{drawDragon.k=0}return}
  const A=dragonArt(e),gx=X(0),gy=Y(0),px=gx+Math.round((X(e.x)-gx)/u)*u+dragonShake(e)*u,fy=gy+Math.round((Y(e.y)+u*4-gy)/u)*u-Math.round(e.z||0)*u,k=dragonGrown(e);
  ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow on the ground under it */for(const[c,ox,oy,w,h]of A)ctx.drawImage(c,0,0,w,h,px-ox*u*k,fy-oy*u*k,w*u*k,h*u*k);ctx.restore();
  dragonFrost(e,px,fy)}
const DRG_RIME=[[-2,42],[12,74],[20,102],[14,132],[-8,60],[-10,100],[-22,136],[-42,46],[-44,80],[-46,112]];/* where the ice grows on a wing lying flat: from its root, forward and out */
/* the ice on it (fx/frozen.js): all over a frozen wing, or along its head and neck; and on what is only getting cold, as many lumps of it as there is frost: that is how he sees it coming. ox, oy: the ground under its middle on the screen; near: only what stands nearer to us than that, art px */
function dragonFrost(e,ox,oy,near=-1e9){if(e.z>0||!e.ch)return;for(const w of[0,1,'face']){const on=e.ice===w,part=on?1:e.ch[w]/dragonChill(e,w);if(!(part>0)||w!=='face'&&!on&&dragonHeld(e).wing!=='sweep')continue;
  const u=Math.max(1,Math.round(TS/16)),a=tiltCards()?tfYaw():0,c=Math.cos(a),s=Math.sin(a),A=[],L=[],put=(x,y,z)=>{const dx=x-e.x,dy=y-e.y,d=(dy*c-dx*s)*16*dragonRows(e,x,y);A.push(d>near&&[ox+Math.round((dx*c+dy*s)*16)*u,oy+Math.round(d)*u,z])};
  if(w==='face'){for(const f of[-6,8,20])put(...dragonHead(e,f));const N=dragonLines(e);for(let i=3;i<N.L.length-2;i+=3){const q=N.L[i];put(...dragonOut(e,q[0],q[1]),(q[2]+q[3]*.7)*e.D.SC)}}
  else for(const[x,y]of DRG_RIME)put(...dragonOut(e,x,y*(w?1:-1)),5*e.D.SC);
  A.slice(0,Math.ceil(A.length*part)).forEach(q=>q&&L.push(q));if(L.length)frozenDraw(L,!on?9:w==='face'?e.k:e.lay>0?e.D.ICE-e.lay:e.k,!on?9:w==='face'?e.st==='stun'?e.D.STUN-e.k:.5:e.lay>0?e.lay:.5)}}
/* up in the air it is only a shadow on the ground, solid black: its own shape from straight above, wings beating, neck and tail weaving. It swells as it is about to come down, and it passes over him too, dithered on him (flyOver) */
function dragonShade(e){const V=dragonView(e,1),b=drgMir({...dragonHeld(e),fr:8,dead:0},V.mir),D=e.D,B=drgBare(D,V.v,b,1),k=B.k+V.mir+V.key,K=e.S||(e.S={});if(K.k!==k){K.k=k;lgPut(DRG_G,B);const N=drgLimbLines(D,e.N||dragonLimb(e,0),V.off,V.w,V.mir?-1:1),A=lgLay(DRG_G,drgTail(D,N),PM_ANG[V.v],1),C=lgLay(DRG_G,drgNeck(D,N),PM_ANG[V.v],1);K.o=lgFinish(DRG_G,lgJoin(B.X,A,C),K.o);K.c=lgShade(K.o,V.mir,K.c)}
  const o=K.o;return[K.c,V.mir?o.w-1-(DRG.OX-o.x):DRG.OX-o.x,DRG.OY-o.y,o.w,o.h]}
const dragonSwell=e=>{const S=DRS[e.st];return S.swell?S.swell(e,e.D):.62+.38*Math.max(0,1-(e.z||0)/DRG.HIGH)};
const dragonShadeK=e=>{const u=Math.max(1,Math.round(TS/16));return Math.max(1,Math.round(u*dragonSwell(e)*4)/4)};
function dragonShadeHim(e){const[c,x,y,w,h]=dragonShade(e),k=dragonShadeK(e)/Math.max(1,Math.round(TS/16)),a=tiltCards()?tfYaw():0,C=Math.cos(a),S=Math.sin(a),dx=e.x-P.x,dy=e.y-P.y;flyOver(c,w,h,(dx*C+dy*S)*16-x*k,(dy*C-dx*S)*16*dragonRows(e,P.x,P.y)-y*k,k)}
function drawDragonShade(e){const[c,x,y,w,h]=dragonShade(e),k=dragonShadeK(e);flyShade(c,w,h,Math.round(X(e.x)-x*k),Math.round(Y(e.y)-y*k),Math.round(w*k),Math.round(h*k),1)}
/* he is among its limbs: those nearer to us than he is are drawn again over him, a window of them round him. [canvas, corner from its middle] or null */
const DRG_WIN={w:104,h:112,up:84};
/* the same colours with none for what he walks over: its wings, the end of its tail */const DRG_WGM=['w','v','wl','vl','bt','gt','st',...['b','g','y','z'].flatMap(m=>[m+'l',m+'r'])],drgNoWing=I=>I.nw||(I.nw={T:I.T.map((c,i)=>DRG_WGC.has(i)?0:c)}),DRG_WGC=new Set(DRG_WGM.flatMap(m=>[0,1,2,3].map(s=>lgCode(m,s))));
function dragonNear(e){const K=e.K,dx=P.x-e.x,dy=P.y-e.y,a=tiltCards()?tfYaw():0,p=16*dragonRows(e,P.x,P.y),x=Math.round((dx*Math.cos(a)+dy*Math.sin(a))*16),d=(dy*Math.cos(a)-dx*Math.sin(a))*p;if(!K||!K.o||Math.abs(x)>DRG.OX+DRG_WIN.w/2||Math.abs(d)>DRG.OY)return null;const Y=Math.round(d/DRG.GY)+3,y=Math.round(d);
  const k=[K.n,K.ink,K.mir,x,y,Y].join();if(K.nk!==k){K.nk=k;K.nr=lgNear(DRG_G,[K.B,...K.o],e.hp>0?K.L:K.L.map(drgNoWing)/* dead, those lie under his feet */,K.mir,x-DRG_WIN.w/2,y-DRG_WIN.up,DRG_WIN.w,DRG_WIN.h,Y,K.nc,e.hp<=0);if(K.nr)K.nc=K.nr;K.nx=x-DRG_WIN.w/2;K.ny=y-DRG_WIN.up}return K.nr&&[K.nr,K.nx,K.ny]}
function drawDragonNear(e,N){if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawDragonNear(e,N),TS*12,1);if(!drawDragon.k){drawDragon.k=1;try{nesKeep(()=>drawDragonNear(e,N))}finally{drawDragon.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx=X(0),gy=Y(0),px=gx+Math.round((X(e.x)-gx)/u)*u,fy=gy+Math.round((Y(e.y)+u*4-gy)/u)*u;ctx.save();ctx.translate(dragonShake(e)*u,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(N[0],0,0,DRG_WIN.w,DRG_WIN.h,px+N[1]*u,fy+N[2]*u,DRG_WIN.w*u,DRG_WIN.h*u);if(e.ice!=null||e.ch&&(e.ch[0]||e.ch[1]||e.ch.face)){ctx.beginPath();ctx.rect(px+N[1]*u,fy+N[2]*u,DRG_WIN.w*u,DRG_WIN.h*u);ctx.clip();dragonFrost(e,px,fy,(P.y-e.y)*16*dragonRows(e,P.x,P.y)+3)}ctx.restore()}
/* over what has been hurt, and only that: a small bar over a wing, or over its head, once a blow has told on it, and under it (or by itself, till then) the icy one, how far it is frozen.
   Out cold, stars go round over its head */
function dragonMarks(e){if(e.hp<=0||!dragonPose(e).ko)return;const D=e.D,h=dragonHead(e);dizzyQueue(h[0],h[1],h[2]+30*drgK(D),24*drgK(D),depthRow(e.x,e.y))}
/* tilted: the card a picture of it goes on. One card is drawn at one distance's size, so it stands level with him wherever he is along the length of it: all round him, where they touch, it is just as big
   and just where the game takes it to be. No more of it is put on the card than the view can hold. B: how far the picture goes from the ground under its middle [left, right, up, down], art px. Gives a function that
   queues one, (row, fn, box, {pb, huge ...}), and where he is from the card: in: level with some of it */
function dragonCard(e,B,fly=0){const a=tfYaw(),c=Math.cos(a),s=Math.sin(a),dx=P.x-e.x,dy=P.y-e.y,F=dragonFlat(e),p=16*dragonRows(e,P.x,P.y),n=dy*c-dx*s,ax=Math.round(clamp((dx*c+dy*s)*16,-B[0],B[1])),dn=Math.round(clamp(n*p,-B[2],fly?Math.max(B[3],(dragonHead(e)[1]-e.y)*p)/* up in the air the picture ends higher than the ground its head is over, and that is where it must stand: farther off, all of it was drawn nearer the middle of the view than its own fire was */:B[3])),m=dn/p,x=e.x+c*ax/16-s*m,y=e.y+s*ax/16+c*m,
    vw=cv.width/(TS*dpr)*(F?.9:.55)+3/* on the floor its far side is farther off, and more of it is in view */,vh=cv.height/(TS*dpr)+3,px=v=>Math.ceil(v*16)/16/* whole art px, so all its cards land on the same pixels */;
  return{in:Math.abs(n-m)<.1,fr:(B[3]-dn)/p+1.2,put(row,fn,b,o){draw.dq.push([row,()=>{const u=Math.max(1,Math.round(TS/16));ctx.save();ctx.translate(Math.round((X(x)-X(e.x))/u-ax)*u,Math.round((Y(y)-Y(e.y))/u-dn)*u);fn();ctx.restore()},x,y,
    [px(Math.min(vw,Math.max(b[0]+ax,b[1]-ax)/16+.4)),px(Math.max(.4,Math.min(vh,(b[2]+dn)/16+.4))),px(Math.max(.4,Math.min(vh,(b[3]-dn)/16+.6))),o.pb],{...o,...(F?{lie:16/p}:0),ex:e.x,ey:e.y}])}}}
const drgBox=(A,z=0,k=1)=>{const m=f=>Math.max(...A.map(f))*k;return[m(a=>a[1]),m(a=>a[3]-a[1]),m(a=>a[2])+z,m(a=>a[4]-a[2])-z]};
/* coming at the camera (the end of its strafe): how many times its size it is drawn; how far down the screen its head is from the ground under its middle, tiles; and the beast as it is seen then, its head e.za tiles (of 16 art px on the screen) south of him however big it has grown */
const dragonGrown=e=>DRS[e.st].grow&&e.zm>1?e.zm:1,dragonFore=e=>{const h=dragonHead(e);return h[1]-e.y-h[2]/(16*snakePress(P.x,P.y))},dragonZoom=e=>{const k=dragonGrown(e);if(k===1)return e;const v=Object.create(e);v.x=e.x+(P.x-e.x)*(e.zc||0);v.y=P.y+e.za/snakePress(P.x,P.y)-(e.fo??dragonFore(e))*k;return v};
function dragonQueue(L,vis){for(const e of L){const K=drgK(e.D),T=tiltCards();let on=0;for(const a of[0,-3,3,-6,6,-9,9])on=on||vis(e.x+a*K,e.y)||vis(e.x,e.y+a*K)||dragonGrown(e)>1;const z=e.z||0,row=depthRow(e.x,e.y),over=Math.max(row,depthRow(P.x,P.y))+.4,flat=(r,fn,b)=>draw.dq.push([r,fn,e.x,e.y,[Math.max(b[0],b[1])/16+.4,b[2]/16+.4,Math.max(.4,b[3]/16+.6)]]);if(!on)continue;
  if(z>0){const S=dragonShade(e),b=drgBox([S],0,dragonSwell(e));dragonShadeHim(e);if(T){const C=dragonCard(e,b);C.put(row-.3,()=>drawDragonShade(e),b,{pb:C.in?-.7:.01,huge:C.fr,under:1})}else flat(row-.3,()=>drawDragonShade(e),b);if(z>=DRG.HIGH)continue/* out of sight up there */}
  else if(!SEEN(e.x,e.y,e)&&!(h=>SEEN(h[0],h[1],e))(dragonHead(e)))continue;
  if(!(z>0)&&e.st!=='die')dragonMarks(e);
  /* tilted, one picture at one depth can't stand both behind him and before him. So it goes in at the depth just behind him wherever he stands among its limbs, whole and always over the ground
     and every plant (huge: how much nearer to us its nearest part is), and what is nearer than him is laid over him again exactly where it was (tilt-gl.js crd) */
  const V=dragonZoom(e),b=drgBox(dragonArt(e),Math.round(z),dragonGrown(e)),N=z>0?null:dragonNear(e);if(V===e)e.low=b[3]+z/* how far its picture goes below the ground under its middle (dragonSeen) */;const nb=N&&[-N[1],N[1]+DRG_WIN.w,-N[2],N[2]+DRG_WIN.h];
  if(!T){if(V!==e)draw.dq.push([over,()=>drawDragon(V)]);else flat(z>0?over:row,()=>drawDragon(e),b);if(N)flat(over,()=>drawDragonNear(e,N),nb);continue}
  const C=dragonCard(V,b,z>0);C.put(z>0?over:row,()=>drawDragon(V),b,{pb:z>1.5*16?C.fr:C.in?-.7:.01,huge:dragonFlat(e)?.01:C.fr});if(N)C.put(over,()=>drawDragonNear(e,N),nb,{pb:C.fr,huge:C.fr,near:1})}}
