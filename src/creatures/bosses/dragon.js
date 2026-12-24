// THE GREEN DRAGON: the classic kind, and huge: its back stands well over his head and its own head three times his height. A heavy barrel of a body on
// four short small legs, a very long snake's neck that sways and follows him by itself, a horned and spiny head, great bat wings folded along its back and thrown
// open, a tail as long as the rest of it, a row of red spines from the skull to the tail's end, a pale gold belly in plates. It breathes fire.
//   It fights with what is nearest: ahead of it the neck strikes down at him (quick; the head stays low and in reach: a blow to the face does double), behind it
//   the tail comes round (quick too). The rest give warning: it rears and swings its fire round in front of it in a half circle (his own flame, a dragon's size);
//   pressed close, its wings throw him several tiles off; and it takes to the air, a shadow on the ground, burns a line across him and comes down on him.
// Built from parts (pixel-model.js), turned and lit like the salamander. Its neck and head are a picture of their own laid over
// the body's, so the neck can watch him while the body does something else. Stepped, few frames: walk idle, step, idle,
// other step; every attack a wind-up and a strike.
piece('dragon',{kind:'creature',bug:'dragon',ord:9,qord:9,queue:v=>dragonQueue(v),label:'Green dragon',studio:['dragon'],drawnBy:'drawDragon via bogFoeQueue (creatures/bosses/dragon.js)',
  foe:{list:()=>dragons,live:e=>e.st!=='die',at:e=>[e.x,e.y-.4],hurt:(e,d)=>hurtDragon(e,d),r:()=>DRG.R,body:e=>dragonBody(e),weak:e=>dragonFace(e),splash:[.4,.6,.7,1.1],update:dt=>dragonUpdate(dt)},
  bestiary:{after:'sala',name:'Green dragon',blurb:'Three times your height with its head up, and longer than the room is wide.',notes:['Its neck follows you by itself, whatever its body is doing','It strikes with its head: while it is down, hit it in the face for double','It rears back, its jaws alight, before it breathes: the fire swings round the front of it in a half circle','Its tail comes round at anything behind it; its wings throw you right off','Gone up out of sight, it is a shadow on the ground: when that lines up, get off its line; when it darkens, get out from under it']},
  dd:10,anims:[['idle','Idle, neck swaying'],['walk','Walk'],['bite','Rear back and strike'],['breath','Breathe fire'],['wings','Wings thrown open'],['tail','Tail whip'],['fly','Up in the air, its shadow, and down on him'],['die','Dying']],
  make:(x,y)=>dragonSpawn(x,y),pin:(e,ca,sa)=>dragonPin(e,ca,sa)});
let dragons=[];
const DRG={...CR.dragon,c:new Map(),b:new Map(),g:new Map(),GY:.6/* how far down the screen a pixel toward you is: long as it is, it lies back into the view */,W:480,H:380,OX:240,OY:240};
const DRG_RAMP={b:['#0a0a14','#1c4124','#559942','#559942']/* its hide */,g:['#0a0a14','#1c4124','#336b37','#336b37']/* and where it turns from the light */,y:['#0a0a14','#7c533e','#b89a52','#b89a52'],o:['#0a0a14','#3f263f','#7c533e','#7c533e']/* belly plates, and the seams between */,
  w:['#0a0a14','#7c533e','#d06a50','#d06a50'],v:['#0a0a14','#3f263f','#7c533e','#7c533e']/* the wings' skin, and its folds */,z:LIMB_CLAW,s:['#0a0a14','#5a1841','#be3030','#be3030']/* spines */,r:['#0a0a14','#3a0a14','#761626','#761626']/* its mouth */};
const DRG_WALK=[0,1,0,3];
// ---- its parts, in its own space (x forward, y to its right, z up, art px before DRG.SC)
const drgLerp=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
/* a smooth line through points [x, y, z, r], a piece every st px: f(piece, 0-1 along, the way it runs, how many px along) */
function drgLine(L,st,f){let run=0;for(let i=0;i<L.length-1;i++){const p=L[Math.max(0,i-1)],a=L[i],b=L[i+1],q=L[Math.min(L.length-1,i+2)],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/st));
  for(let j=0;j<n+(i===L.length-2?1:0);j++){const u=j/n,c=a.map((v,k)=>k===3?v+(b[3]-v)*u:.5*(2*v+(b[k]-p[k])*u+(2*p[k]-5*v+4*b[k]-q[k])*u*u+(3*v-p[k]-3*b[k]+q[k])*u*u*u)),d=[0,1,2].map(k=>.5*((b[k]-p[k])+(4*p[k]-10*a[k]+8*b[k]-2*q[k])*u+(9*a[k]-3*p[k]-9*b[k]+3*q[k])*u*u)),l=Math.hypot(...d)||1;f(c,(i+u)/(L.length-1),d.map(v=>v/l),run);run+=st}}}
/* its hide: lit on top, a darker green round the side, then its shade; a scatter of dark scales */
const drgHide=(nz,k)=>nz>.42?[k?'g':'b',2]:nz>-.12?['g',2]:['g',1];
const drgScale=(a,b)=>{const j=Math.floor(b),q=Math.sin(Math.floor(a+(j&1)*.5)*12.99+j*78.2)*437.58;return q-Math.floor(q)<.16};
/* tapering pieces between two points: a horn, a spine, a leg */
function drgPeg(P,a,b,r0,r1,o){const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/Math.max(1.2,Math.min(r0,r1)*.8)));for(let i=0;i<=n;i++){const f=i/n,[x,y,z]=drgLerp(a,b,f),r=r0+(r1-r0)*f;P.push({x,y,z,a:r,b:r,c:r,solid:1,...o})}}
/* a round length with a pale plated belly on the side bl points to */
function drgTube(P,c,d,run,g,belly,hd){const r=c[3],h=Math.hypot(d[0],d[1])||1,w=hd||[d[0]/h,d[1]/h]/* the way it heads over the ground */,q0=d[0]*w[0]+d[1]*w[1],bk=[-d[2]*w[0],-d[2]*w[1],q0]/* its back: square to the way it runs */;
  P.push({x:c[0],y:c[1],z:c[2],a:r,b:r,c:r,solid:1,g,skin:(x,y,z,nz)=>{const q=x*bk[0]+y*bk[1]+z*bk[2];if(belly&&q<-.3)return[(run%7)<2?'o':'y',2];return drgHide(nz,drgScale(run/4,Math.atan2(x*d[1]-y*d[0],q)*r/3.4))}});return bk}
/* the red spines down its back: at c, standing along bk, leaning back from the way it runs */
const drgSpine=(P,c,d,bk,h)=>{const r=c[3]*.85,a=[0,1,2].map(k=>c[k]+bk[k]*r),b=[0,1,2].map(k=>a[k]+bk[k]*h-d[k]*h*.55);drgPeg(P,a,b,Math.max(1.2,h*.2),.5,{m:'s',g:'s'})};
/* one wing (s: -1 left, 1 right): from the shoulder S to the elbow e and the wrist w, high over its back, and from there long bowed fingers t down to
   clawed tips, the skin hung between them in scallops. o: how far a finger bows out on its way. fold (arched over it, at rest), up (raised, the wind-up), open (thrown wide), down (the beat of it) */
const DRG_WING={fold:{e:[-6,24,66],w:[10,32,108],t:[[-84,62,44],[-66,50,24],[-42,34,22]],b:[-28,14,34],o:[-12,16,34]},
  up:{e:[2,34,88],w:[6,54,134],t:[[-22,108,150],[-46,108,106],[-50,78,70]],b:[-28,12,36],o:[4,8,20]},
  open:{e:[4,50,82],w:[14,92,112],t:[[0,166,58],[-26,140,30],[-36,98,20]],b:[-30,14,32],o:[2,20,26]},
  down:{e:[4,46,58],w:[12,86,60],t:[[2,142,4],[-20,122,-6],[-34,88,0]],b:[-30,14,30],o:[4,22,12]}};
const DRG_WK=1.12;
function drgWing(P,s,pose){const K=DRG.SC,V=DRG_WING[pose],S=[12,11*s,38],m=q=>[12+(q[0]-12)*DRG_WK,(11+(q[1]-11)*DRG_WK)*s,Math.max(3,38+(q[2]-38)*DRG_WK)]/* all of it from the shoulder out */,E=m(V.e),Wr=m(V.w),B=[V.b[0],V.b[1]*s,V.b[2]],bow=[V.o[0],V.o[1]*s,V.o[2]],g='w'+s,pts=[],
    fg=(A,k)=>f=>drgLerp(Wr,A,f).map((v,i)=>v+bow[i]*k*4*f*(1-f))/* a finger, bowed */,F=V.t.map((q,i)=>fg(m(q),[1,.8,.55][i])),st=(O,A)=>f=>drgLerp(O,A,f),
    len=(c,n=6)=>{let l=0,p=c(0);for(let i=1;i<=n;i++){const q=c(i/n);l+=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);p=q}return l},
    web=(a,c,cut)=>{const n=Math.ceil(Math.max(len(a),len(c))*K*1.6),A=a(1),C=c(1),w=Math.ceil(Math.hypot(A[0]-C[0],A[1]-C[1],A[2]-C[2])*K*1.7)+2;
      for(let i=0;i<=n;i++){const f=i/n,p=a(f),q=c(f);for(let j=0;j<=w;j++){const u=j/w;if(f>1-cut*Math.sin(Math.PI*u))continue;const e=drgLerp(p,q,u);pts.push([e[0]*K,e[1]*K,e[2]*K,u<.1||u>.93?'v':'w',2])}}};
  web(F[0],F[1],.3);web(F[1],F[2],.3);web(F[2],st(Wr,B),.2);web(st(E,Wr),st(E,B),0);web(st(S,E),st(S,B),0);P.push({pts,g});
  const run=(c,r0,r1,o)=>{const n=Math.ceil(len(c)/3);for(let i=0;i<n;i++)drgPeg(P,c(i/n),c((i+1)/n),r0+(r1-r0)*i/n,r0+(r1-r0)*(i+1)/n,o)};
  drgPeg(P,S,E,5,3.4,{m:'g',g});drgPeg(P,E,Wr,3.4,2.5,{m:'b',g});F.forEach((c,i)=>{run(c,i?1.4:2.2,.9,{m:i?'y':'b',g});/* a claw at its tip */const a=c(.94),b=c(1),d=[0,1,2].map(k=>b[k]+(b[k]-a[k])*1.1);drgPeg(P,b,d,1.5,.5,{m:'z',g:'k'+s})});
  /* the hook at its wrist */drgPeg(P,Wr,[Wr[0]+9,Wr[1]+2*s,Wr[2]+8],2.4,.6,{m:'z',g:'k'+s})}
/* the body, legs, tail and wings. fr 0-3 the walk's step; wing; tail: '' or 'tw' curled away, 'wh' swung round (sd: to its right 1, or left -1) */
function drgBody(fr,wing,tail,sd,dead){const P=[],st=fr===1?1:fr===3?-1:0,dz=dead?-13:0;
  /* lean: a deep chest, a narrow waist */drgLine([[-36,0,25,10.5],[-22,0,27,14.5],[-6,0,27,13.5],[12,0,31,17],[27,0,35,13.5]],2.5,(c,f,d,run)=>{c[2]+=dz;P.push({x:c[0],y:c[1],z:c[2],a:c[3]*.7,b:c[3],c:c[3]*1.04,solid:1,g:'b',skin:(x,y,z,nz)=>z<-.52||x>.3&&f>.8&&Math.abs(y)<.5?[(run%7)<2.5?'o':'y',2]:drgHide(nz,drgScale(run/5,Math.atan2(y,z)*c[3]/4))});if(Math.floor(run/2.5)&1)drgSpine(P,c,d,[0,0,1],8)});
  /* its tail, longer than the rest of it, thinning all the way to a whip's end */const Y=[0,.5,1,0][fr===3?2:fr]*(fr===3?-1:1)+(fr?0:.35),TL=(tail==='tw'?[[-36,0,24,9.5],[-58,-sd*8,16,8],[-80,-sd*30,10,6.8],[-90,-sd*62,7,5.6],[-80,-sd*94,5.5,4.4],[-58,-sd*116,5,3.2],[-32,-sd*124,4,1.6]]:tail==='wh'?[[-36,0,24,9.5],[-56,sd*14,16,8],[-66,sd*42,10,6.8],[-56,sd*74,7,5.6],[-30,sd*100,6,4.4],[2,sd*114,6,3.2],[34,sd*116,6,1.6]]:tail==='up'?[[-36,0,24,9.5],[-60,0,24,8],[-86,3,23,6.8],[-112,-3,22,5.6],[-138,3,22,4.4],[-162,-3,23,3.2],[-184,0,24,1.6]]:[[-36,0,24,9.5],[-58,-Y*4,15,8],[-82,-Y*4,9,6.8],[-106,Y*14,6.5,5.6],[-130,Y*36,5.5,4.4],[-154,Y*44,5,3.2],[-176,Y*30,4,1.6]]);
  drgLine(TL,2.3,(c,f,d,run)=>{c[2]=Math.max(c[3],c[2]+dz*(1-f));const bk=drgTube(P,c,d.map(v=>-v),run,'t',0);if((Math.floor(run/2.3)&1)&&f<.97)drgSpine(P,c,d.map(v=>-v),bk,7.5-f*4)});
  /* four short legs, small under so big a body, stepping in diagonal pairs, three claws to a foot */
  for(const[lx,hind]of[[18,0],[-20,1]])for(const s of[-1,1]){const k=st*(hind?-1:1)*s,g='l'+hind+s,fx=lx+(hind?-1:2)+k*6.5,up=k>0?3.5:0,y=s*(dead?25:19),z=(hind?20:21)+dz*.8,sk=(x,y)=>[x>-.25&&y*s>-.55?'b':'g',2]/* lit down its front, so a leg reads as one piece, not rings */;
    P.push({x:lx,y:s*15,z,a:hind?10.5:8,b:7.5,c:hind?11:9.5,solid:1,g,skin:sk});drgPeg(P,[lx+(hind?-2:1),s*17,z-6],[fx-1,y,5+up],hind?6:5.6,4.8,{g,skin:sk});P.push({x:fx+2,y,z:3.2+up,a:7,b:6.2,c:3.7,solid:1,g,skin:sk});
    for(const a of[-1,0,1])drgPeg(P,[fx+7.5-Math.abs(a)*1.2,y+a*3.4,2.4+up],[fx+12-Math.abs(a)*1.6,y+a*4.2,1+up],1.6,.7,{m:'z',g:g+'c'})}
  for(const s of[-1,1])drgWing(P,s,wing);
  return drgScaled(P)}
/* the whole beast drawn DRG.SC times that */
function drgScaled(P){const K=DRG.SC;for(const q of P)if(!q.pts)for(const k of['x','y','z','a','b','c'])q[k]*=K;return P}
// ---- the neck and the head. A pose is how it is held side on, [out from the chest, up, thickness], then its head: p how far it looks down, o how far its jaws are open
const DRG_NECK={idle:{l:[[0,0],[10,18],[17,37],[28,52],[43,55],[55,43]],p:.5,o:0}/* up in an arch and down to him: with him at its feet its face must still be on the screen */,wind:{l:[[0,0],[13,12],[14,29],[2,42],[-6,55],[8,62]],p:.2,o:.75},
  far:{l:[[0,0],[20,13],[42,15],[61,7],[75,-5],[87,-17]],p:.3,o:.5},near:{l:[[0,0],[17,17],[36,24],[50,18],[55,3],[49,-12]],p:.95,o:.5},
  breath:{l:[[0,0],[3,18],[9,33],[22,38],[34,26],[42,8]],p:.42,o:.95}/* low, so the fire runs out along the floor */,roar:{l:[[0,0],[16,14],[20,32],[13,48],[14,62],[26,72]],p:-.45,o:.9},
  fly:{l:[[0,0],[20,4],[40,5],[60,4],[78,2],[94,0]],p:.1,o:.3},dead:{l:[[0,-10],[18,-21],[38,-28],[58,-29],[78,-29],[96,-29]],p:.06,o:.2}};
const DRG_AIM=.5/* radians its head turns a step; two steps to a side */,DRG_ROOT=[24,36];
/* where the neck runs: [x, y, z, r] points, and the head's place and the way it looks. sw: its sway, -1 0 1 */
function drgNeckLine(pose,aim,sw){const V=DRG_NECK[pose],n=V.l.length-1,L=V.l.map(([o,u],i)=>{const f=i/n,a=aim*DRG_AIM*Math.pow(f,.7)*1.05,w=sw*Math.sin(f*4.6)*4.5;return[DRG_ROOT[0]+Math.cos(a)*o-Math.sin(a)*w,Math.sin(a)*o+Math.cos(a)*w,DRG_ROOT[1]+u,11.5-5*Math.pow(f,.8)]});
  const e=L[n];return{L,at:[e[0],e[1],e[2]],yaw:aim*DRG_AIM*1.15,p:V.p,o:V.o}}
function drgNeck(pose,aim,sw){const P=[],N=drgNeckLine(pose,aim,sw);
  drgLine(N.L,2,(c,f,d,run)=>{const a=aim*DRG_AIM*Math.pow(f,.7),bk=drgTube(P,c,d,run,f<.25?'b':'n',1,[Math.cos(a),Math.sin(a)]);if(Math.floor(run/2)%3===1&&f>.04&&f<.95)drgSpine(P,c,d,bk,8-f*2)});
  const cy=Math.cos(N.yaw),sy=Math.sin(N.yaw),HS=1.12,at=(f,r,u,q=N.p)=>{const cp=Math.cos(q),sp=Math.sin(q);f*=HS;r*=HS;u*=HS;const h=f*cp+u*sp;return[N.at[0]+h*cy-r*sy,N.at[1]+h*sy+r*cy,N.at[2]+u*cp-f*sp]},
    ball=(q,r,o)=>P.push({x:q[0],y:q[1],z:q[2],a:r*HS,b:r*HS,c:r*HS,solid:1,...o}),peg=(a,b,r0,r1,o)=>drgPeg(P,a,b,r0*HS,r1*HS,o),sk={g:'h',skin:(x,y,z,nz)=>drgHide(nz,0)},jp=N.p+N.o*.62/* the lower jaw swings down */;
  for(const s of[-1,1])ball(at(0,s*2.6,1),8.2,sk);peg(at(5,0,1.5),at(23,0,-1),6.8,4.4,sk);for(const s of[-1,1]){peg(at(7,s*2.4,0),at(22,s*2,-1.6),5,3,sk);ball(at(23.5,s*2.7,1.8),2.1,sk);ball(at(25.4,s*2.8,2.4),.7,{m:'K',g:'h'})}
  peg(at(1,0,-4,jp),at(20,0,-4.6,jp),5.6,3.1,{g:'j',skin:(x,y,z,nz)=>z<-.1?['y',2]:N.o>.3&&nz>.2?['r',2]:drgHide(nz,0)});
  if(N.o>.3){peg(at(5,0,-3,N.p+N.o*.3),at(18,0,-3.4,N.p+N.o*.3),4.4,2.6,{m:'r',g:'j'});peg(at(8,0,-3,N.p+N.o*.45),at(25,0,-1,N.p+N.o*.5),1.7,.9,{m:'s',g:'q'})}
  /* fangs, the long pair in front */for(const s of[-1,1]){for(const[f,l]of[[21,4.6],[16.5,2.8],[12,2.8]])peg(at(f,s*3.9,-3),at(f+.5,s*4,-3-l),1.05,.5,{m:'z',g:'f'});if(N.o>.3)for(const f of[18.5,13])peg(at(f,s*2.9,-2.4,jp),at(f,s*3,.8,jp),1,.5,{m:'z',g:'f'})}
  for(const s of[-1,1]){/* heavy brows, eyes sunk under them */peg(at(1,s*6.8,7),at(13,s*4.4,4.6),2.5,1.5,{g:'e',skin:(x,y,z,nz)=>drgHide(nz,0)});for(const f of[7.4,9,10.6])ball(at(f,s*(8-f*.13),3),1.35,{m:'E',g:'E'});
    /* two long horns swept back, and three spines off each cheek, shorter as they go down */
    const H=[at(-3,s*5,6),at(-9,s*7.5,16),at(-18,s*9.5,24),at(-29,s*10.5,29),at(-40,s*10,30)];for(let i=0;i<4;i++)peg(H[i],H[i+1],[3.3,2.8,2.2,1.5][i],[2.8,2.2,1.5,.6][i],{m:'z',g:'H'+s});
    for(const[u,l,o]of[[2,12,6],[-2.5,11,6.5],[-6,8,5]])peg(at(-3,s*7.5,u),at(-3-l,s*(7.5+o),u+(u>0?4:u<-4?-4:-.5)),1.7,.5,{m:'s',g:'c'+s})}
  peg(at(18,0,4.5),at(21,0,10.5),2,.6,{m:'z',g:'N'});/* a horn on its nose, spikes under its chin */for(const f of[6,12])peg(at(f,0,-8,jp),at(f-4,0,-13,jp),1.5,.5,{m:'s',g:'ch'});for(const f of[-4,2])peg(at(f,0,8),at(f-5,0,15),1.9,.6,{m:'s',g:'s'});
  return drgScaled(P)}
// ---- the drawings: its body in its stance, and over it its neck and head in theirs: two pictures, so a few of each make every mix of them and little has to
// be drawn anew as it moves. The neck's is what laying it on the body changes (its joint, the lines between them and all), so together they are one drawing
const drgOpt={gy:DRG.GY,step:5};
function drgCap(m,n){while(m.size>n)m.delete(m.keys().next().value)}
const drgGrow=(parts,v,o)=>pmGrid(parts,PM_ANG[v],DRG.W,DRG.H,DRG.OX,DRG.OY,{...drgOpt,...o});
/* trimmed to what is there (on(k): is this one of its pixels), with where the ground under its middle sits in it */
function drgTrim(F,on){let x0=F.W,x1=0,y0=F.H,y1=0;for(let y=0,k=0;y<F.H;y++)for(let x=0;x<F.W;x++,k++)if(F.M[k]&&on(k)){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const w=Math.max(1,x1-x0+1),h=Math.max(1,y1-y0+1),M=new Array(w*h).fill(''),S=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const b=x+x0+(y+y0)*F.W;if(b<F.M.length&&F.M[b]&&on(b)){M[x+y*w]=F.M[b];S[x+y*w]=F.S[b]}}return{M,S,W:w,H:h,x:DRG.OX-x0,y:DRG.OY-y0}}
/* a body standing still, for a neck to be laid on: as laid, and finished without one */
function drgBare(v,wing,dead){const k=v+wing+dead;let q=DRG.b.get(k);if(!q){const on=drgGrow(drgBody(0,wing,'',0,dead),v,{raw:1});q={on,F:drgGrow([],v,{on})};drgCap(DRG.b,3);DRG.b.set(k,q)}return q}
function drgGrid(v,q,neck){const k=v+'|'+(neck?q.nk:q.bk);let G=DRG.g.get(k);if(G)return G;
  if(neck){const B=drgBare(v,q.wing,q.dead),F=drgGrow(drgNeck(q.neck,q.aim,q.sw),v,{on:B.on});G=drgTrim(F,k=>F.M[k]!==B.F.M[k]||F.S[k]!==B.F.S[k])}else G=drgTrim(drgGrow(drgBody(q.fr,q.wing,q.tail,q.sd,q.dead),v),()=>1);drgCap(DRG.g,160);DRG.g.set(k,G);return G}
/* how it stands, as a drawing is asked for; mirrored, its left is its right */
function drgStance(o,mir){const s=mir?-1:1,q={fr:0,wing:'fold',tail:'',sd:0,neck:'idle',aim:0,sw:0,dead:0,...o};q.sd*=s;q.aim*=s;q.sw*=s;q.bk=[q.fr,q.wing,q.tail,q.tail?q.sd:0,q.dead].join();q.nk=['n',q.wing,q.dead,q.neck,q.aim,q.sw].join();return q}
/* the two pictures, each [canvas, across and down to the ground under its middle] */
function drgArt(v,mir,o,L){const q=drgStance(o,mir),lk='|'+mir+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm+(L.sw?'|'+L.sw.k:'')+SHB.on;return[0,1].map(n=>{const G=drgGrid(v,q,n),k=v+'|'+(n?q.nk:q.bk)+lk;let c=DRG.c.get(k);
  if(!c){c=pmLit(G,monRamp(DRG_RAMP,L.sw),L.base,mir?-L.rx:L.rx,L.ry,L.warm,{c:0,off:1e4}/* its shade is painted on: so long a thing gets no dark half */,{E:EYE_RED},null,mir);drgCap(DRG.c,120);DRG.c.set(k,c)}return[c,mir?G.W-1-G.x:G.x,G.y]})}
/* how far it reaches from its middle, art px: [to the sides, up, down] */
function drgBox(v,o,mir){const q=drgStance(o,mir),B=[drgGrid(v,q,0),drgGrid(v,q,1)];return[Math.max(...B.map(G=>Math.max(G.x,G.W-G.x))),Math.max(...B.map(G=>G.y)),Math.max(...B.map(G=>G.H-G.y))]}
/* both as one, for the arena's panel */
function drgWhole(v,mir,o,L){const A=drgArt(v,mir,o,L),x=Math.max(...A.map(a=>a[1])),y=Math.max(...A.map(a=>a[2])),c=document.createElement('canvas');c.width=x+Math.max(...A.map(a=>a[0].width-a[1]));c.height=y+Math.max(...A.map(a=>a[0].height-a[2]));for(const a of A)c.getContext('2d').drawImage(a[0],x-a[1],y-a[2]);return[c,x,y]}
/* what it is doing, as a stance */
const DRG_AIR=new Set(['climb','away','line','pass','seek','lock','slam'])/* up in the air */;
function dragonPose(e){const s=e.st,w=e.wide?'open':'fold',b={fr:0,neck:'idle',tail:'',aim:e.aim||0,sw:e.sw||0,wing:w};
  if(s==='die')return{...b,sw:0,neck:'dead',dead:1};if(s==='roar')return{...b,sw:0,neck:'roar',wing:e.k<.3?'up':'open'};
  if(DRG_AIR.has(s))return{...b,sw:0,aim:0,neck:'fly',tail:'up',sd:0,wing:s==='slam'?'open':['up','open','down','open'][Math.floor(e.k*8)&3]};if(s==='lift')return{...b,sw:0,wing:e.k<DRG.LIFT-.24?'up':'down'};if(s==='down')return{...b,sw:0,aim:0,neck:e.k<.35?'near':'idle',wing:'open'};
  if(s==='bwind')return{...b,sw:0,neck:'wind'};if(s==='bite')return{...b,sw:0,neck:e.near?'near':'far'};if(s==='pwind')return{...b,sw:0,neck:'breath',wing:'up'};if(s==='breath')return{...b,sw:0,neck:'breath'};/* wings at rest, so it is only its neck that turns */
  if(s==='gwind')return{...b,wing:'up'};if(s==='gust')return{...b,wing:Math.floor(e.k*DRG.BEATS)%2?'up':'down'};if(s==='twind')return{...b,tail:'tw',sd:e.sd};if(s==='whip')return{...b,tail:'wh',sd:e.sd};
  return{...b,fr:e.mv?DRG_WALK[Math.floor(e.fr||0)&3]:0}}
/* so long a thing is lit by how near the light is to the nearest of it, not to its middle */
function dragonLight(e){const x=e.x,y=e.y;let b=Math.hypot(P.x-x,P.y-y),q=null;for(const p of[dragonHead(e),dragonOut(e,30,0),dragonOut(e,-40,0)]){const l=Math.hypot(P.x-p[0],P.y-p[1]);if(l<b&&!isSolid(Math.floor(p[0]),Math.floor(p[1]))){b=l;q=p}}if(q){e.x=q[0];e.y=q[1]}try{return pmLight(e)}finally{e.x=x;e.y=y}}
function drawDragon(e){const u=Math.max(1,Math.round(TS/16));if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawDragon(e),TS*12,1);if(!drawDragon.k){drawDragon.k=1;try{nesKeep(()=>drawDragon(e))}finally{drawDragon.k=0}return}
  if(e.st==='die'&&e.k>DRG.DIE&&Math.floor(e.k*14)%2)return;const f=pmFacing(e.h),A=drgArt(Math.abs(f),f<0,dragonPose(e),dragonLight(e)),gx=X(0),gy=Y(0),px=gx+Math.round((X(e.x)-gx)/u)*u,fy=gy+Math.round((Y(e.y)+u*4-gy)/u)*u-Math.round(e.z||0)*u;
  ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow on the ground under it */for(const[c,ox,oy]of A)ctx.drawImage(c,px-ox*u,fy-oy*u,c.width*u,c.height*u);ctx.restore();
  if(e.hp<e.max&&e.st!=='die')(draw.fbars||(draw.fbars=[])).push([px,fy-u*78*DRG.SC,Math.max(0,e.hp/e.max),TS*3])}
/* up in the air it is only a shadow on the ground, dithered like the great dragonfly's: its own shape from straight above, wings beating. It darkens and swells as it is about to come down */
function dragonShade(v,mir,wing){const k=v+'|'+mir+'|'+wing,C=DRG.sh||(DRG.sh=new Map());let c=C.get(k);if(c)return c;const P=[...drgBody(0,wing,'up',0,0),...drgNeck('fly',0,0)];for(const p of P)if(p.pts)for(const q of p.pts)q[2]=0;else p.z=0;
  const G=drgTrim(pmGrid(P,PM_ANG[v],DRG.W,DRG.H,DRG.OX,DRG.OY,{gy:.62,sq:1}),()=>1);c=[1,2].map(n=>{const q=document.createElement('canvas');q.width=G.W;q.height=G.H;const g=q.getContext('2d');g.fillStyle='#000000';for(let y=0;y<G.H;y++)for(let x=0;x<G.W;x++)if(G.M[x+y*G.W]&&(n===2?(x&1)||(y&1):(x+y&1)===0))g.fillRect(mir?G.W-1-x:x,y,1,1);return q});c.x=mir?G.W-1-G.x:G.x;c.y=G.y;drgCap(C,24);C.set(k,c);return c}
function dragonShadeOf(e){const f=pmFacing(e.h);return dragonShade(Math.abs(f),f<0,dragonPose(e).wing)}
const dragonSwell=e=>e.st==='lock'?.62+.38*Math.min(1,Math.floor(e.k/DRG.LOCK*5)/4):e.st==='slam'?1:.62+.38*Math.max(0,1-(e.z||0)/DRG.HIGH);
function drawDragonShade(e){const u=Math.max(1,Math.round(TS/16)),C=dragonShadeOf(e),c=C[e.st==='lock'&&e.k>DRG.LOCK*.4||e.st==='slam'?1:0],k=Math.max(1,Math.round(u*dragonSwell(e)*4)/4);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,Math.round(X(e.x)-C.x*k),Math.round(Y(e.y)-C.y*k),Math.round(c.width*k),Math.round(c.height*k));ctx.restore()}
function dragonQueue(vis){for(const e of dragons){let on=0;for(const a of[0,-3,3,-6,6,-9,9])on=on||vis(e.x+a,e.y)||vis(e.x,e.y+a);const z=(e.z||0)/16;if(!on)continue;
  if(z>0){const C=dragonShadeOf(e);draw.dq.push([depthRow(e.x,e.y)-.3,()=>drawDragonShade(e),e.x,e.y,[C[0].width/16*.6+.4,C.y/16+.4,(C[0].height-C.y)/16+.4]]);if(e.z>=DRG.HIGH)continue/* out of sight up there */}else if(!SEEN(e.x,e.y,e))continue;
  const f=pmFacing(e.h),[w,up,dn]=drgBox(Math.abs(f),dragonPose(e),f<0);draw.dq.push([depthRow(e.x,e.y)+(z>0?.5:0),()=>drawDragon(e),e.x,e.y,[w/16+.4,up/16+.4+z,Math.max(.4,dn/16+.6-z)]])}}
// ---- where its parts are in the map
const dragonOut=(e,x,y)=>{const c=Math.cos(e.h),s=Math.sin(e.h),k=DRG.SC/16;return[e.x+(c*x-s*y)*k,e.y+(s*x+c*y)*k]};
/* its head: [x, y, how high, art px]. The mouth, f px on from it */
function dragonHead(e,f=10){const q=dragonPose(e),N=drgNeckLine(q.neck,q.aim,q.sw),p=dragonOut(e,N.at[0]+Math.cos(N.yaw)*f,N.at[1]+Math.sin(N.yaw)*f);return[p[0],p[1],(N.at[2]-Math.sin(N.p)*f)*DRG.SC]}
/* its face, the weak spot, while it is down where a blow reaches it */
function dragonFace(e){const h=dragonHead(e);return h[2]<DRG.LOW?[h[0],h[1]-h[2]/32,.95,DRG.FACE]:null}
/* the thick of it, solid and hit like the rest: chest to rump, the root of the tail, and the neck where it lies low. The tail's end can be stepped over */
function dragonBody(e){const L=[[17,0,1.25],[-17,0,1.25],[-46,0,.7],[-62,0,.5]].map(([x,y,r])=>[...dragonOut(e,x,y),r]),q=dragonPose(e);
  if(q.tail){L.splice(2,2)}for(const c of drgNeckLine(q.neck,q.aim,q.sw).L.slice(1))if(c[2]*DRG.SC<DRG.LOW)L.push([...dragonOut(e,c[0],c[1]),c[3]*DRG.SC/16]);return L}
// ---- in the map
function dragonSpawn(x,y){const e={kind:'dragon',x,y,h:Math.atan2(P.y-y,P.x-x),st:'roar',k:0,hp:DRG.HP,max:DRG.HP,r:DRG.R,flash:0,cd:1.4,fr:0,sd:1,aim:0,sw:0,nT:0,was:'',z:0,flT:DRG.FLY[0]*.6};dragons.push(e);return e}
function hurtDragon(e,d){if(e.st==='die')return;e.hp-=d;if(!(e.flash>-.12))e.flash=.08/* flickers under the flame, not one solid red */;if(e.st==='rest'){e.st='roar';e.k=0}
  if(e.hp<=0){e.st='die';e.k=0;bigKills++;manaKillDrop(e.x,e.y);bestNote('dragon');award('dragon');sfx('agony');shake=Math.max(shake,.7);for(const a of[-40,0,30]){const[x,y]=dragonOut(e,a,0);splatter(x,y,2,null);burst(x,y,20,'#336b37',5)}}}
/* room for the length of it: chest, middle and rump */
function dragonFits(e,x,y,h){const c=Math.cos(h)*DRG.SC/16,s=Math.sin(h)*DRG.SC/16;for(const a of[26,4,-26])for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const q=x+c*a+i*.85,w=y+s*a+j*.85;if(isSolid(Math.floor(q),Math.floor(w))||wetTile(q,w))return false}return true}
function dragonTurn(e,to,r,dt){const q=e.h+clamp(angW(to-e.h),-r*dt,r*dt);if(dragonFits(e,e.x,e.y,q)||!dragonFits(e,e.x,e.y,e.h))e.h=q}
function dragonStep(e,a,v,dt){const x=e.x+Math.cos(a)*v*dt,y=e.y+Math.sin(a)*v*dt,in0=!dragonFits(e,e.x,e.y,e.h);let go=0;if(in0||dragonFits(e,x,e.y,e.h)){e.x=clamp(x,3,W-3);go=1}if(in0||dragonFits(e,e.x,y,e.h)){e.y=clamp(y,3,H-3);go=1}if(go){e.mv=1;const o=Math.floor(e.fr);e.fr+=dt*v*DRG.BEAT;if(Math.floor(e.fr)!==o&&Math.floor(e.fr)&1){sfx('thud');if(Math.hypot(P.x-e.x,P.y-e.y)<8)shake=Math.max(shake,.1)}}return go}
/* the neck keeps its own time: a step toward him, and its sway, a few times a second */
function dragonNeck(e,dt,toP,look){if((e.nT-=dt)>0)return;e.nT=.16;e.nN=(e.nN||0)+1;const to=look?clamp(Math.round(angW(toP-e.h)/DRG_AIM),-2,2):0;e.aim=Math.round(e.aim);e.aim+=Math.sign(to-e.aim);e.sw=[0,1,1,0,-1,-1][Math.floor(e.nN/2)%6]}
/* its commonest drawings made a few at a time as it comes in, while it roars, so its first steps don't stall */
function dragonWarm(){if(DRG.w>=20||(DRG.wn=(DRG.wn||0)+1)%2)return;const i=DRG.w=DRG.w||0,n=i%4;DRG.w++;drgGrid(i>>2,drgStance({fr:[0,0,1,3][n]},false),n===1)}
function dragonUpdate(dt){if(!dragons.length)return;dragonWarm();
  for(const e of dragons){e.flash-=dt;if(e.studio||e.pin)continue;e.k+=dt;e.mv=0;if(e.st==='die'){if(e.k>DRG.DIE+.7)e.gone=1;continue}
    const d=Math.hypot(P.x-e.x,P.y-e.y)||.01,toP=Math.atan2(P.y-e.y,P.x-e.x),dif=angW(toP-e.h),live=state==='play'&&P.hp>0,to=s=>{e.st=s;e.k=0;e.hit=0;e.nS=0};e.cd-=dt;
    e.flT-=dt;e.high=e.z>24?1:0;e.air=e.z>8?1:0;const lost=e.calm||e.harmless||terrLost(e)||!live,free=e.st==='walk'||e.st==='rest';if(free||e.st==='twind'||e.st==='gwind'||e.st==='rec')dragonNeck(e,dt,toP,!lost&&d<16);
    if(e.st==='rest'){const v=wanStep(e,wanOf(e),dt);if(v){dragonTurn(e,e.wa,DRG.TURN,dt);dragonStep(e,e.h,DRG.V*v,dt)}if(!lost&&d<DRG.WAKE&&sightClr(e.x,e.y,P.x,P.y))to('roar');continue}
    if(e.st==='walk'){if(lost){to('rest');continue}
      dragonTurn(e,toP,DRG.TURN,dt);if(d>DRG.NEAR&&Math.abs(dif)<1.1){const[sx,sy]=sightClr(e.x,e.y,P.x,P.y)?[Math.cos(e.h),Math.sin(e.h)]:steerH(e.x,e.y,P.x,P.y);dragonStep(e,Math.atan2(sy,sx),DRG.V,dt)}else if(Math.abs(dif)>.35){/* it treads round on the spot */e.mv=1;e.fr+=dt*2.4}
      if(e.cd<=0&&sightClr(e.x,e.y,P.x,P.y))dragonPick(e,d,dif,to)}
    else if(e.st==='roar'){if(!e.hit&&e.k>.3){e.hit=1;sfx('roar');shake=Math.max(shake,.5)}if(e.k>1.5){to('walk');e.cd=Math.max(e.cd,.5)}}
    else if(e.st==='bwind'){/* the head draws back *//* quick: no more warning than that */if(e.k<DRG.BWIND-.08){dragonTurn(e,toP,DRG.TURN,dt);dragonAim(e,dif);e.near=d<DRG.CLOSE}if(e.k>=DRG.BWIND){to('bite');sfx('whoosh')}}
    else if(e.st==='bite'){const h=dragonHead(e,14);if(e.k>.05&&!e.hit){/* anywhere along its head */if(live&&[2,12,22].some(f=>{const q=dragonHead(e,f);return Math.hypot(P.x-q[0],P.y-q[1])<DRG.JAW})){e.hit=1;if(!hurtPlayer(DRG.DMG,e)){dragonShove(Math.atan2(P.y-e.y,P.x-e.x),6)}}if(e.k>.16){e.hit=1;sfx('hchomp');shake=Math.max(shake,.3);burst(h[0],h[1],8,'#4a3a2a',3)}}
      /* the head stays down a moment: the time to hit it in the face */if(e.k>=DRG.DOWN){to('rec');e.cd=rnd(...DRG.REST)}}
    else if(e.st==='pwind'){/* the tell: it rears, its head drawn round to the side the fire will start from, and fire licks between its teeth */if(e.k<.3)dragonTurn(e,toP,DRG.TURN,dt);dragonLook(e,-e.sd*Math.PI/2);dragonEmber(e,dt);if(!e.hit){e.hit=1;sfx('hgroan')}if(e.k>=DRG.PWIND){to('breath');sfx('roar')}}
    else if(e.st==='breath'){/* a stream of fire swung round the front of it, a half circle from one side to the other */const f=e.k/DRG.BREATH,w=e.sd*(f-.5)*Math.PI;if(f<1){dragonLook(e,w,1);dragonFire(e,e.h+w,d,dt)}else{to('rec');e.cd=rnd(...DRG.REST)}}
    else if(e.st==='twind'){if(e.k>=DRG.TWIND){to('whip');sfx('whoosh')}}
    else if(e.st==='whip'){if(!e.hit&&e.k>.05&&live&&d<DRG.TAIL&&Math.cos(dif)<.25&&Math.sign(dif)===e.sd){e.hit=1;if(!hurtPlayer(DRG.DMG,e)){dragonShove(toP,14);sfx('thud')}shake=Math.max(shake,.45)}if(e.k>=.4){to('rec');e.cd=rnd(...DRG.REST)}}
    else if(e.st==='gwind'){dragonDust(e,dt);if(e.k>=DRG.GWIND){to('gust');sfx('whoosh')}}
    else if(e.st==='gust'){/* little harm in it, but each beat throws him further off: several tiles in all */const b=Math.floor(e.k*DRG.BEATS);if(b!==e.gb){e.gb=b;if(!(b%2)){sfx('whoosh');if(live&&d<DRG.GUST&&!P.gheld){dragonShove(toP,DRG.BLOW);shake=Math.max(shake,.25)}for(let i=0;i<5;i++){const a=toP+rnd(-.9,.9);burst(e.x+Math.cos(a)*2.4,e.y+Math.sin(a)*2.4,3,'#4a3a2a',5)}}}if(e.k>=DRG.GUSTS){to('rec');e.gb=null;e.cd=rnd(.4,.9)}}
    else if(dragonAloft(e,dt,d,toP,live,to)){}
    else if(e.st==='rec'&&e.k>=DRG.REC||e.st==='down'&&e.k>=DRG.LAND)to('walk')}
  dragons=dragons.filter(e=>!e.gone)}
/* its fire, from its mouth as that is held now (fx/foe-flame.js) */
function dragonFire(e,a,d,dt){const m=e.aim;e.aim=clamp(angW(a-e.h)/(DRG_AIM*1.15),-3,3)/* its mouth as if it turned smoothly, or the stream breaks at every step of the neck */;const h=dragonHead(e,24);e.aim=m;foeFlame({x:h[0],y:h[1],z:h[2]/16,a,D:Math.max(1,Math.hypot(P.x-h[0],P.y-h[1])),R:DRG.FIRE_R,V:DRG.FIRE_V,wm:DRG.FIRE_W,dmg:DRG.BURN,e},dt)}
/* dust off the ground under its rising wings: the warning of a gust, or that it is off */
function dragonDust(e,dt){if((e.du=(e.du||0)-dt)>0)return;e.du=.09;const a=Math.random()*6.283;burst(e.x+Math.cos(a)*rnd(2,4),e.y+Math.sin(a)*rnd(2,3.4),3,'#4a3a2a',3)}
/* its fire licking at its jaws, before it comes */
function dragonEmber(e,dt){const h=dragonHead(e,20);e.em=(e.em||0)+dt*50*Math.min(1,.3+e.k/DRG.PWIND);while(e.em>=1){e.em--;FJ.W.push({x:h[0]+rnd(-.2,.2),y:h[1]+.05,h:h[2]/16+rnd(-.1,.15),vx:rnd(-6,6)/16,vy:0,vh:rnd(16,34)/16,age:0,life:rnd(.2,.36),r0:rnd(1.6,3),hh:1.05})}}
/* its head brought round to an angle off its own heading, a step at a time (at once: now) */
function dragonLook(e,w,now){const q=w/(DRG_AIM*1.15);if(now){e.aim=clamp(Math.round(q*2)/2,-3,3)/* half steps, so the fire comes round unbroken */;return}const a=clamp(Math.round(q),-3,3);if(a!==e.aim&&e.k-(e.aT||0)>.09){e.aim+=Math.sign(a-e.aim);e.aT=e.k}}
// ---- up in the air. It throws its wings up, beats them and is gone off the top of the screen; only its shadow is left, and nothing of his reaches it. Then it
// flies over him in a straight line, its fire coming down along it (the tell: the shadow stops and turns to line itself up), and last it comes down
// on top of him (the tell: the shadow stops over the spot and darkens). It lies winded a while after that
function dragonAloft(e,dt,d,toP,live,to){const S=e.st;if(S!=='lift'&&!DRG_AIR.has(S))return 0;const go=(x,y,v)=>{const a=Math.atan2(y-e.y,x-e.x),l=Math.hypot(x-e.x,y-e.y),m=Math.min(l,v*dt);e.x=clamp(e.x+Math.cos(a)*m,2,W-2);e.y=clamp(e.y+Math.sin(a)*m,2,H-2);return l},
    turn=(a,v)=>{e.h+=clamp(angW(a-e.h),-v*dt,v*dt)},flap=()=>{const b=Math.floor(e.k*2);if(b!==e.fb){e.fb=b;sfx('whoosh')}};
  if(S==='lift'){dragonDust(e,dt);if(!e.hit){e.hit=1;sfx('roar');e.up=[e.x,e.y,e.h]}if(e.k>=DRG.LIFT){to('climb');sfx('whoosh');shake=Math.max(shake,.35);if(live&&d<DRG.GUST&&!P.gheld)dragonShove(toP,DRG.BLOW*.7);for(let i=0;i<14;i++){const a=i/14*6.283;burst(e.x+Math.cos(a)*2,e.y+Math.sin(a)*2,3,'#4a3a2a',5)}}return 1}
  flap();
  if(S==='climb'){const f=Math.min(1,e.k/DRG.CLIMB);e.z=DRG.HIGH*f*f;if(f>=1){e.nP=DRG.PASSES;to('away')}}
  else if(S==='away'){/* off to one end of the line it will fly */if(!e.ln){const a=Math.atan2(e.y-P.y,e.x-P.x)+rnd(-.8,.8);e.ln=a}const x=P.x+Math.cos(e.ln)*DRG.RUN,y=P.y+Math.sin(e.ln)*DRG.RUN;turn(Math.atan2(y-e.y,x-e.x),5);if(go(x,y,DRG.GLIDE)<.6||e.k>2.5)to('line')}
  else if(S==='line'){turn(toP,7);if(!e.hit){e.hit=1;sfx('roar')}if(e.k>=DRG.LINE){e.h=e.ph0=toP;to('pass')}}
  else if(S==='pass'){const m=DRG.PASS*dt;e.x+=Math.cos(e.h)*m;e.y+=Math.sin(e.h)*m;const l=DRG.PASS*e.k,out=e.x<2||e.y<2||e.x>W-2||e.y>H-2;
    /* its fire comes down ahead of it, wide, and runs on along the floor */if(l>1.5&&l<DRG.RUN*2-1)foeFlame({x:e.x+Math.cos(e.h)*2,y:e.y+Math.sin(e.h)*2,z:DRG.DROP,a:e.h+Math.sin(e.k*23)*.16,D:3,R:DRG.FIRE_R,V:DRG.FIRE_V+DRG.PASS*.3,wm:DRG.FIRE_W*1.1,dmg:DRG.BURN,e},dt);
    if(l>DRG.RUN*2+1||out){e.x=clamp(e.x,2,W-2);e.y=clamp(e.y,2,H-2);e.ln=null;to(--e.nP>0&&live?'away':'seek')}}
  else if(S==='seek'){turn(toP,3);const on=go(P.x,P.y,DRG.SEEK)<1;e.ov=on?(e.ov||0)+dt:0;if(e.ov>.35||e.k>4||!live){e.ov=0;dragonSpot(e);to('lock')}}
  else if(S==='lock'){go(e.tg[0],e.tg[1],9);if(!e.hit){e.hit=1;sfx('hgroan')}if(e.k>=DRG.LOCK){[e.x,e.y,e.h]=e.tg;to('slam');sfx('whoosh')}}
  else if(S==='slam'){const f=Math.min(1,e.k/DRG.SLAM);e.z=DRG.HIGH*(1-f*f);if(f>=1){e.z=0;e.air=e.high=0;to('down');e.cd=rnd(...DRG.REST);e.flT=rnd(...DRG.FLY);sfx('thud');sfx('crack');shake=Math.max(shake,.9);
      for(let i=0;i<20;i++){const a=i/20*6.283;burst(e.x+Math.cos(a)*2.6,e.y+Math.sin(a)*2.2,3,'#4a3a2a',6)}if(live&&(d<DRG.STOMP||dragonBody(e).some(q=>Math.hypot(P.x-q[0],P.y-q[1])<q[2]+.5))){if(!hurtPlayer(DRG.CRUSH,e))dragonShove(toP,DRG.BLOW)}else if(live&&d<DRG.STOMP+2.5)dragonShove(toP,8)}}
  return 1}
/* where it comes down: right under its shadow if the length of it fits there, turned whichever way does; else the nearest place that will take it; else where it took off */
function dragonSpot(e){for(let r=0;r<=4;r+=.5)for(let i=0;i<(r?12:1);i++){const a=i/12*6.283,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;for(let k=0;k<8;k++){const h=e.h+(k&1?-1:1)*Math.ceil(k/2)*Math.PI/4;if(dragonFits(e,x,y,h)){e.tg=[x,y,h];return}}}e.tg=e.up.slice()}
function dragonAim(e,dif){e.aim=Math.round(e.aim);const a=clamp(Math.round(dif/DRG_AIM),-2,2);if(a!==e.aim)e.aim+=Math.sign(a-e.aim)}
function dragonShove(a,v){P.vx=Math.cos(a)*v;P.vy=Math.sin(a)*v;P.stagger=.35;P.hop=Math.max(P.hop||0,.2)}
/* which one: what he is nearest to, and never the same one three times running */
function dragonPick(e,d,dif,to){const f=Math.abs(dif),L=[];e.aT=0;if(e.flT<=0){to('lift');return}if(f>1.75){if(d<DRG.TAIL-.4)L.push('twind')}else if(f<1.15&&d<DRG.REACH)L.push('bwind','bwind');if(f<1.75&&d<DRG.FAR&&d>4)L.push('pwind','pwind');if(d<4.6)L.push('gwind','gwind');
  const Q=L.filter(k=>k!==e.was);const k=(Q.length?Q:L)[Math.floor(Math.random()*(Q.length||L.length))];if(!k)return;e.was=k;e.sd=k==='pwind'?(Math.random()<.5?1:-1):dif>0?1:-1;to(k);if(k==='gwind')sfx('hgroan')}
// ---- the studio's: turned to him, the chosen action looped
function dragonPin(e,ca,sa){const S=STUDIO,a=S.anim||'idle';e.x=S.cx;e.y=S.cy;e.h=Math.atan2(sa,ca);e.hp=e.max;e.near=0;e.sd=1;{/* he stands off its shoulder, so both are on the screen whichever way it faces */const h=e.h+.8;P.x=S.cx+Math.cos(h)*5.4;P.y=S.cy+Math.sin(h)*5.4}if(S.pause)return;let T=e.k=((e.sk0=(e.sk0===undefined?0:e.sk0)+S.dt)%(a==='breath'?DRG.PWIND+DRG.BREATH+.6:2.2));e.mv=0;
  if((e.nT-=S.dt)<=0){e.nT=.16;e.nN=(e.nN||0)+1;e.sw=[0,1,1,0,-1,-1][Math.floor(e.nN/2)%6];const w=[0,1,2,1,0,-1,-2,-1][Math.floor(e.nN/8)%8];if(a!=='breath')e.aim=a==='idle'?w:0}
  const by=(L)=>{let q=T;for(const[s,l]of L){if(q<l){e.k=q;return s}q-=l}e.k=0;return'walk'};
  e.z=0;const LF=DRG.LIFT,CL=DRG.CLIMB,LK=DRG.LOCK,SM=DRG.SLAM;if(a==='fly')e.k=T=(e.sk1=((e.sk1||0)+S.dt)%(LF+CL+2+LK+SM+1.2));
  e.st=a==='bite'?by([['bwind',DRG.BWIND],['bite',.8]]):a==='breath'?by([['pwind',DRG.PWIND],['breath',DRG.BREATH]]):a==='wings'?by([['gwind',DRG.GWIND],['gust',DRG.GUSTS]]):a==='tail'?by([['twind',DRG.TWIND],['whip',.5]]):a==='fly'?by([['lift',LF],['climb',CL],['seek',2],['lock',LK],['slam',SM],['down',1.2]]):a==='die'?'die':'walk';
  if(DRG_AIR.has(e.st))e.z=DRG.HIGH*(e.st==='climb'?(e.k/CL)**2:e.st==='slam'?1-(e.k/SM)**2:1);if(e.st==='pwind'){e.aT=e.k<.05?0:e.aT;dragonLook(e,-Math.PI/2);dragonEmber(e,S.dt)}
  if(e.st==='breath'){const w=(e.k/DRG.BREATH-.5)*Math.PI;dragonLook(e,w,1);dragonFire(e,e.h+w,7,S.dt)}if(a==='die')e.k=0;if(a==='walk'){e.mv=1;e.fr=(e.fr||0)+S.dt*4}}
