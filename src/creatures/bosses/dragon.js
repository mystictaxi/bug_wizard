// THE GREEN DRAGON: the classic kind, and huge: its back stands well over his head and its own head three times his height. A heavy barrel of a body on
// four short thick legs, a long snake's neck that sways and follows him by itself, a horned and spiny head, bat wings folded along its back and thrown
// open, a tail as long as the rest of it, a row of red spines from the skull to the tail's end, a pale gold belly in plates. It breathes poison.
//   It fights with what is nearest: ahead of it the neck strikes down at him (head low and in reach: a blow to the face does double), or it rears and
//   breathes a sweep of poison clouds; behind it the tail comes round; pressed close, it throws its wings open and the gust drives him off.
// Built from parts (pixel-model.js), turned and lit like the salamander. Its neck and head are a picture of their own laid over
// the body's, so the neck can watch him while the body does something else. Stepped, few frames: walk idle, step, idle,
// other step; every attack a wind-up and a strike.
piece('dragon',{kind:'creature',bug:'dragon',ord:9,qord:9,queue:v=>dragonQueue(v),label:'Green dragon',studio:['dragon'],drawnBy:'drawDragon via bogFoeQueue (creatures/bosses/dragon.js)',
  foe:{list:()=>dragons,live:e=>e.st!=='die',at:e=>[e.x,e.y-.4],hurt:(e,d)=>hurtDragon(e,d),r:()=>DRG.R,body:e=>dragonBody(e),weak:e=>dragonFace(e),splash:[.4,.6,.7,1.1],update:dt=>dragonUpdate(dt)},
  bestiary:{after:'sala',name:'Green dragon',blurb:'Three times your height with its head up, and longer than the room is wide.',notes:['Its neck follows you by itself, whatever its body is doing','It strikes with its head: while it is down, hit it in the face for double','It rears back before it breathes poison: get out of the sweep','Its tail comes round at anything behind it; its wings blow you off your feet']},
  dd:8.5,anims:[['idle','Idle, neck swaying'],['walk','Walk'],['bite','Rear back and strike'],['breath','Breathe poison'],['wings','Wings thrown open'],['tail','Tail whip'],['die','Dying']],
  make:(x,y)=>dragonSpawn(x,y),pin:(e,ca,sa)=>dragonPin(e,ca,sa)});
let dragons=[];
const DRG={...CR.dragon,c:new Map(),b:new Map(),g:new Map(),GY:.6/* how far down the screen a pixel toward you is: long as it is, it lies back into the view */,W:340,H:330,OX:170,OY:210};
const DRG_RAMP={b:['#0a0a14','#1c4124','#559942','#559942']/* its hide */,g:['#0a0a14','#1c4124','#336b37','#336b37']/* and where it turns from the light */,y:['#0a0a14','#7c533e','#b89a52','#b89a52'],o:['#0a0a14','#3f263f','#7c533e','#7c533e']/* belly plates, and the seams between */,
  w:['#0a0a14','#3f263f','#7c533e','#7c533e'],v:['#0a0a14','#0a0a14','#3f263f','#3f263f']/* the wings' skin, and its folds */,z:LIMB_CLAW,s:['#0a0a14','#5a1841','#be3030','#be3030']/* spines */,r:['#0a0a14','#3a0a14','#761626','#761626']/* its mouth */};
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
const drgSpine=(P,c,d,bk,h)=>{const r=c[3]*.85,a=[0,1,2].map(k=>c[k]+bk[k]*r),b=[0,1,2].map(k=>a[k]+bk[k]*h-d[k]*h*.55);drgPeg(P,a,b,Math.max(1.3,h*.24),.55,{m:'s',g:'s'})};
/* one wing (s: -1 left, 1 right), its skin stretched between the long fingers: fold (along its back), up (raised, the wind-up), open (thrown wide) */
const DRG_WING={fold:{e:[-8,21,54],w:[14,24,66],t:[[-62,17,50],[-56,24,39],[-42,27,31]],b:[-20,15,38]},
  up:{e:[2,30,72],w:[8,46,104],t:[[-14,70,126],[-30,72,100],[-34,56,74]],b:[-22,14,40]},
  open:{e:[4,40,66],w:[12,66,88],t:[[2,116,70],[-12,100,40],[-20,74,26]],b:[-24,15,34]}};
function drgWing(P,s,pose){const K=DRG.SC,V=DRG_WING[pose],m=q=>[q[0],q[1]*s,q[2]],S=[10,13*s,42],E=m(V.e),Wr=m(V.w),T=V.t.map(m),B=m(V.b),g='w'+s,pts=[],
    web=(O,A,C,cut)=>{const n=Math.ceil(Math.max(Math.hypot(A[0]-O[0],A[1]-O[1],A[2]-O[2]),Math.hypot(C[0]-O[0],C[1]-O[1],C[2]-O[2]))*K*1.7),w=Math.ceil(Math.hypot(A[0]-C[0],A[1]-C[1],A[2]-C[2])*K*1.7)+2;
      for(let j=0;j<=w;j++){const u=j/w,e=drgLerp(A,C,u),R=1-cut*Math.sin(Math.PI*u);for(let i=0;i<=n;i++){const q=drgLerp(O,e,i/n*R);pts.push([q[0]*K,q[1]*K,q[2]*K,u<.16||u>.9?'v':'w',2])}}};
  web(Wr,T[0],T[1],.24);web(Wr,T[1],T[2],.24);web(Wr,T[2],B,.16);web(E,Wr,B,0);web(S,E,B,0);P.push({pts,g});
  drgPeg(P,S,E,4.6,3.4,{m:'g',g});drgPeg(P,E,Wr,3.4,2.4,{m:'b',g});T.forEach((q,i)=>drgPeg(P,Wr,q,i?1.3:1.9,.8,{m:'g',g}));/* the hook at its wrist */drgPeg(P,Wr,[Wr[0]+7,Wr[1]+2*s,Wr[2]+9],2.2,.8,{m:'z',g:'k'+s})}
/* the body, legs, tail and wings. fr 0-3 the walk's step; wing; tail: '' or 'tw' curled away, 'wh' swung round (sd: to its right 1, or left -1) */
function drgBody(fr,wing,tail,sd,dead){const P=[],st=fr===1?1:fr===3?-1:0,dz=dead?-13:0;
  drgLine([[-31,0,27,15],[-20,0,29,20.5],[-2,0,29.5,20.5],[16,0,33,21],[28,0,36,16]],2.5,(c,f,d,run)=>{c[2]+=dz;P.push({x:c[0],y:c[1],z:c[2],a:c[3]*.7,b:c[3]*1.04,c:c[3],solid:1,g:'b',skin:(x,y,z,nz)=>z<-.52||x>.3&&f>.8&&Math.abs(y)<.5?[(run%7)<2.5?'o':'y',2]:drgHide(nz,drgScale(run/5,Math.atan2(y,z)*c[3]/4))});if(Math.floor(run/2.5)%4===1)drgSpine(P,c,d,[0,0,1],9)});
  const Y=[0,.5,1,0][fr===3?2:fr]*(fr===3?-1:1)+(fr?0:.35),TL=tail==='tw'?[[-32,0,25,12],[-50,-sd*8,15,9.5],[-66,-sd*26,9,7.5],[-74,-sd*50,6,5.5],[-66,-sd*72,5,3.5],[-52,-sd*84,4,2]]:tail==='wh'?[[-32,0,25,12],[-48,sd*12,15,9.5],[-54,sd*34,9,7.5],[-44,sd*56,7,5.5],[-24,sd*74,6,3.5],[-2,sd*84,6,2]]:[[-32,0,25,12],[-50,0,15,9.5],[-69,Y*9,9,7.5],[-87,Y*24,6,5.5],[-104,Y*32,4.5,3.5],[-120,Y*28,4,2]];
  drgLine(TL,2.5,(c,f,d,run)=>{c[2]=Math.max(c[3],c[2]+dz*(1-f));const bk=drgTube(P,c,d.map(v=>-v),run,'t',0);if(Math.floor(run/2.5)%4===2&&f<.94)drgSpine(P,c,d.map(v=>-v),bk,8.5-f*4.5)});
  {/* the barb at its end */const q=TL[5],p=TL[4],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l];for(let i=0;i<=8;i++){const f=i/8,w=(1-f)*7;for(const k of[-1,1])drgPeg(P,[q[0]+u[0]*f*13,q[1]+u[1]*f*13,4],[q[0]+u[0]*f*13-u[1]*w*k-u[0]*(1-f)*3,q[1]+u[1]*f*13+u[0]*w*k-u[1]*(1-f)*3,4],1.4,1,{m:'s',g:'p'})}}
  /* four short thick legs, stepping in diagonal pairs, three claws to a foot */
  for(const[lx,hind]of[[18,0],[-20,1]])for(const s of[-1,1]){const k=st*(hind?-1:1)*s,g='l'+hind+s,fx=lx+(hind?-1:3)+k*8,up=k>0?4:0,y=s*(dead?27:21),z=(hind?22:24)+dz*.8,sk=(x,y)=>[x>-.25&&y*s>-.55?'b':'g',2]/* lit down its front, so a leg reads as one piece, not rings */;
    P.push({x:lx,y:s*16,z,a:hind?14:11,b:9,c:hind?14:13,solid:1,g,skin:sk});drgPeg(P,[lx+(hind?-3:1),s*18,z-7],[fx-1,y,6+up],hind?8.6:8.2,7.2,{g,skin:sk});P.push({x:fx+3,y,z:4+up,a:10,b:8.6,c:4.8,solid:1,g,skin:sk});
    for(const a of[-1,0,1])drgPeg(P,[fx+10.5-Math.abs(a)*1.5,y+a*4.6,3+up],[fx+16.5-Math.abs(a)*2,y+a*5.6,1.2+up],2,.8,{m:'z',g:g+'c'})}
  for(const s of[-1,1])drgWing(P,s,wing);
  return drgScaled(P)}
/* the whole beast drawn DRG.SC times that */
function drgScaled(P){const K=DRG.SC;for(const q of P)if(!q.pts)for(const k of['x','y','z','a','b','c'])q[k]*=K;return P}
// ---- the neck and the head. A pose is how it is held side on, [out from the chest, up, thickness], then its head: p how far it looks down, o how far its jaws are open
const DRG_NECK={idle:{l:[[0,0],[17,11],[23,27],[16,41],[26,50]],p:.3,o:0}/* no higher: with him at its feet its face must still be on the screen */,wind:{l:[[0,0],[9,18],[4,31],[-8,42],[0,52]],p:.1,o:.75},
  far:{l:[[0,0],[18,9],[36,8],[48,-4],[58,-17]],p:.3,o:.5},near:{l:[[0,0],[15,13],[28,15],[34,3],[31,-13]],p:.95,o:.5},
  breath:{l:[[0,0],[14,16],[24,32],[34,38],[47,34]],p:.35,o:.8},roar:{l:[[0,0],[13,17],[15,32],[11,46],[20,56]],p:-.45,o:.9},dead:{l:[[0,-10],[16,-22],[34,-29],[50,-30],[64,-30]],p:.06,o:.2}};
const DRG_AIM=.5/* radians its head turns a step; two steps to a side */,DRG_ROOT=[23,37];
/* where the neck runs: [x, y, z, r] points, and the head's place and the way it looks. sw: its sway, -1 0 1 */
function drgNeckLine(pose,aim,sw){const V=DRG_NECK[pose],n=V.l.length-1,L=V.l.map(([o,u],i)=>{const f=i/n,a=aim*DRG_AIM*Math.pow(f,.7)*1.05,w=sw*Math.sin(f*4.6)*4.5;return[DRG_ROOT[0]+Math.cos(a)*o-Math.sin(a)*w,Math.sin(a)*o+Math.cos(a)*w,DRG_ROOT[1]+u,13.5-6*Math.pow(f,.75)]});
  const e=L[n];return{L,at:[e[0],e[1],e[2]],yaw:aim*DRG_AIM*1.15,p:V.p,o:V.o}}
function drgNeck(pose,aim,sw){const P=[],N=drgNeckLine(pose,aim,sw);
  drgLine(N.L,2,(c,f,d,run)=>{const a=aim*DRG_AIM*Math.pow(f,.7),bk=drgTube(P,c,d,run,f<.25?'b':'n',1,[Math.cos(a),Math.sin(a)]);if(Math.floor(run/2)%5===2&&f>.06&&f<.95)drgSpine(P,c,d,bk,8.5-f*2)});
  const cy=Math.cos(N.yaw),sy=Math.sin(N.yaw),HS=1.25,at=(f,r,u,q=N.p)=>{const cp=Math.cos(q),sp=Math.sin(q);f*=HS;r*=HS;u*=HS;const h=f*cp+u*sp;return[N.at[0]+h*cy-r*sy,N.at[1]+h*sy+r*cy,N.at[2]+u*cp-f*sp]},
    ball=(q,r,o)=>P.push({x:q[0],y:q[1],z:q[2],a:r*HS,b:r*HS,c:r*HS,solid:1,...o}),peg=(a,b,r0,r1,o)=>drgPeg(P,a,b,r0*HS,r1*HS,o),sk={g:'h',skin:(x,y,z,nz)=>drgHide(nz,0)},jp=N.p+N.o*.62/* the lower jaw swings down */;
  for(const s of[-1,1])ball(at(0,s*2.6,1),8.2,sk);peg(at(5,0,1.5),at(23,0,-1),6.8,4.4,sk);for(const s of[-1,1]){peg(at(7,s*2.4,0),at(22,s*2,-1.6),5,3,sk);ball(at(23.5,s*2.7,1.8),2.1,sk);ball(at(25.4,s*2.8,2.4),.7,{m:'K',g:'h'})}
  peg(at(1,0,-4,jp),at(20,0,-4.6,jp),5.6,3.1,{g:'j',skin:(x,y,z,nz)=>z<-.1?['y',2]:N.o>.3&&nz>.2?['r',2]:drgHide(nz,0)});
  if(N.o>.3){peg(at(5,0,-3,N.p+N.o*.3),at(18,0,-3.4,N.p+N.o*.3),4.4,2.6,{m:'r',g:'j'});peg(at(8,0,-3,N.p+N.o*.45),at(25,0,-1,N.p+N.o*.5),1.7,.9,{m:'s',g:'q'})}
  /* fangs, the long pair in front */for(const s of[-1,1]){for(const[f,l]of[[21,4.6],[16.5,2.8],[12,2.8]])peg(at(f,s*3.9,-3),at(f+.5,s*4,-3-l),1.05,.5,{m:'z',g:'f'});if(N.o>.3)for(const f of[18.5,13])peg(at(f,s*2.9,-2.4,jp),at(f,s*3,.8,jp),1,.5,{m:'z',g:'f'})}
  for(const s of[-1,1]){/* heavy brows, eyes sunk under them */peg(at(1,s*6.8,7),at(13,s*4.4,4.6),2.5,1.5,{g:'e',skin:(x,y,z,nz)=>drgHide(nz,0)});for(const f of[7.4,9,10.6])ball(at(f,s*(8-f*.13),3),1.35,{m:'E',g:'E'});
    /* two long horns swept back, and three spines off each cheek, shorter as they go down */
    const H=[at(-4,s*5,6),at(-12,s*9,11.5),at(-21,s*11.5,12.5),at(-28,s*11,17.5)];for(let i=0;i<3;i++)peg(H[i],H[i+1],[3.4,2.7,1.8][i],[2.7,1.8,.6][i],{m:'z',g:'H'+s});
    for(const[u,l,o]of[[2,15,8],[-2.5,13,8],[-6,9,6]])peg(at(-3,s*7.5,u),at(-3-l,s*(7.5+o),u+(u>0?4:u<-4?-4:-.5)),1.7,.5,{m:'s',g:'c'+s})}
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
function dragonPose(e){const s=e.st,w=e.wide?'open':'fold',b={fr:0,neck:'idle',tail:'',aim:e.aim||0,sw:e.sw||0,wing:w};
  if(s==='die')return{...b,sw:0,neck:'dead',dead:1};if(s==='roar')return{...b,sw:0,neck:'roar',wing:e.k<.3?'up':'open'};
  if(s==='bwind')return{...b,sw:0,neck:'wind'};if(s==='bite')return{...b,sw:0,neck:e.near?'near':'far'};if(s==='pwind')return{...b,sw:0,neck:'wind',wing:'up'};if(s==='breath')return{...b,sw:0,neck:'breath',wing:'open'};
  if(s==='gwind')return{...b,wing:'up'};if(s==='gust')return{...b,wing:Math.floor(e.k*7)%2?'up':'open'};if(s==='twind')return{...b,tail:'tw',sd:e.sd};if(s==='whip')return{...b,tail:'wh',sd:e.sd};
  return{...b,fr:e.mv?DRG_WALK[Math.floor(e.fr||0)&3]:0}}
function drawDragon(e){const u=Math.max(1,Math.round(TS/16));if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawDragon(e),TS*8,1.2);if(!drawDragon.k){drawDragon.k=1;try{nesKeep(()=>drawDragon(e))}finally{drawDragon.k=0}return}
  if(e.st==='die'&&e.k>DRG.DIE&&Math.floor(e.k*14)%2)return;const f=pmFacing(e.h),A=drgArt(Math.abs(f),f<0,dragonPose(e),pmLight(e)),gx=X(0),gy=Y(0),px=gx+Math.round((X(e.x)-gx)/u)*u,fy=gy+Math.round((Y(e.y)+u*4-gy)/u)*u;
  ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow on the ground under it */for(const[c,ox,oy]of A)ctx.drawImage(c,px-ox*u,fy-oy*u,c.width*u,c.height*u);ctx.restore();
  if(e.hp<e.max&&e.st!=='die')(draw.fbars||(draw.fbars=[])).push([px,fy-u*66*DRG.SC,Math.max(0,e.hp/e.max),TS*3])}
function dragonQueue(vis){for(const e of dragons){let on=0;for(const a of[0,-3,3,-6,6])on=on||vis(e.x+a,e.y)||vis(e.x,e.y+a);if(!on||!SEEN(e.x,e.y,e))continue;const f=pmFacing(e.h),[w,up,dn]=drgBox(Math.abs(f),dragonPose(e),f<0);
  draw.dq.push([depthRow(e.x,e.y),()=>drawDragon(e),e.x,e.y,[w/16+.4,up/16+.4,dn/16+.6]])}}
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
function dragonSpawn(x,y){const e={kind:'dragon',x,y,h:Math.atan2(P.y-y,P.x-x),st:'roar',k:0,hp:DRG.HP,max:DRG.HP,r:DRG.R,flash:0,cd:1.4,fr:0,sd:1,aim:0,sw:0,nT:0,was:''};dragons.push(e);return e}
function hurtDragon(e,d){if(e.st==='die')return;e.hp-=d;if(!(e.flash>-.12))e.flash=.08/* flickers under the flame, not one solid red */;if(e.st==='rest'){e.st='roar';e.k=0}
  if(e.hp<=0){e.st='die';e.k=0;bigKills++;manaKillDrop(e.x,e.y);bestNote('dragon');award('dragon');sfx('agony');shake=Math.max(shake,.7);for(const a of[-40,0,30]){const[x,y]=dragonOut(e,a,0);splatter(x,y,2,null);burst(x,y,20,'#336b37',5)}}}
/* room for the length of it: chest, middle and rump */
function dragonFits(e,x,y,h){const c=Math.cos(h)*DRG.SC/16,s=Math.sin(h)*DRG.SC/16;for(const a of[26,4,-26])for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const q=x+c*a+i*.85,w=y+s*a+j*.85;if(isSolid(Math.floor(q),Math.floor(w))||wetTile(q,w))return false}return true}
function dragonTurn(e,to,r,dt){const q=e.h+clamp(angW(to-e.h),-r*dt,r*dt);if(dragonFits(e,e.x,e.y,q)||!dragonFits(e,e.x,e.y,e.h))e.h=q}
function dragonStep(e,a,v,dt){const x=e.x+Math.cos(a)*v*dt,y=e.y+Math.sin(a)*v*dt,in0=!dragonFits(e,e.x,e.y,e.h);let go=0;if(in0||dragonFits(e,x,e.y,e.h)){e.x=clamp(x,3,W-3);go=1}if(in0||dragonFits(e,e.x,y,e.h)){e.y=clamp(y,3,H-3);go=1}if(go){e.mv=1;const o=Math.floor(e.fr);e.fr+=dt*v*DRG.BEAT;if(Math.floor(e.fr)!==o&&Math.floor(e.fr)&1){sfx('thud');if(Math.hypot(P.x-e.x,P.y-e.y)<8)shake=Math.max(shake,.1)}}return go}
/* the neck keeps its own time: a step toward him, and its sway, a few times a second */
function dragonNeck(e,dt,toP,look){if((e.nT-=dt)>0)return;e.nT=.16;e.nN=(e.nN||0)+1;const to=look?clamp(Math.round(angW(toP-e.h)/DRG_AIM),-2,2):0;e.aim+=Math.sign(to-e.aim);e.sw=[0,1,1,0,-1,-1][Math.floor(e.nN/2)%6]}
/* its commonest drawings made a few at a time as it comes in, while it roars, so its first steps don't stall */
function dragonWarm(){if(DRG.w>=20||(DRG.wn=(DRG.wn||0)+1)%2)return;const i=DRG.w=DRG.w||0,n=i%4;DRG.w++;drgGrid(i>>2,drgStance({fr:[0,0,1,3][n]},false),n===1)}
function dragonUpdate(dt){if(!dragons.length)return;dragonWarm();
  for(const e of dragons){e.flash-=dt;if(e.studio||e.pin)continue;e.k+=dt;e.mv=0;if(e.st==='die'){if(e.k>DRG.DIE+.7)e.gone=1;continue}
    const fi=fidx(e.x,e.y);if(fi>=0&&fire[fi]>0)hurtDragon(e,3*dt);if(e.st==='die')continue;
    const d=Math.hypot(P.x-e.x,P.y-e.y)||.01,toP=Math.atan2(P.y-e.y,P.x-e.x),dif=angW(toP-e.h),live=state==='play'&&P.hp>0,to=s=>{e.st=s;e.k=0;e.hit=0;e.nS=0};e.cd-=dt;
    const lost=leftBe(e)||terrLost(e)||!live,free=e.st==='walk'||e.st==='rest';if(free||e.st==='twind'||e.st==='gwind'||e.st==='rec')dragonNeck(e,dt,toP,!lost&&d<16);
    if(e.st==='rest'){const v=wanStep(e,wanOf(e),dt);if(v){dragonTurn(e,e.wa,DRG.TURN,dt);dragonStep(e,e.h,DRG.V*v,dt)}if(!lost&&d<DRG.WAKE&&sightClr(e.x,e.y,P.x,P.y))to('roar');continue}
    if(e.st==='walk'){if(lost){to('rest');continue}
      dragonTurn(e,toP,DRG.TURN,dt);if(d>DRG.NEAR&&Math.abs(dif)<1.1){const[sx,sy]=sightClr(e.x,e.y,P.x,P.y)?[Math.cos(e.h),Math.sin(e.h)]:steerH(e.x,e.y,P.x,P.y);dragonStep(e,Math.atan2(sy,sx),DRG.V,dt)}else if(Math.abs(dif)>.35){/* it treads round on the spot */e.mv=1;e.fr+=dt*2.4}
      if(e.cd<=0&&sightClr(e.x,e.y,P.x,P.y))dragonPick(e,d,dif,to)}
    else if(e.st==='roar'){if(!e.hit&&e.k>.3){e.hit=1;sfx('roar');shake=Math.max(shake,.5)}if(e.k>1.5){to('walk');e.cd=Math.max(e.cd,.5)}}
    else if(e.st==='bwind'){/* the head draws back; its line is set for the last of it */if(e.k<DRG.BWIND-.18){dragonTurn(e,toP,DRG.TURN,dt);e.nT-=dt;dragonAim(e,dif);e.near=d<DRG.CLOSE}if(e.k>=DRG.BWIND){to('bite');sfx('whoosh')}}
    else if(e.st==='bite'){const h=dragonHead(e,14);if(e.k>.05&&!e.hit){/* anywhere along its head */if(live&&[2,12,22].some(f=>{const q=dragonHead(e,f);return Math.hypot(P.x-q[0],P.y-q[1])<DRG.JAW})){e.hit=1;if(!hurtPlayer(DRG.DMG,e)){dragonShove(Math.atan2(P.y-e.y,P.x-e.x),6)}}if(e.k>.16){e.hit=1;sfx('hchomp');shake=Math.max(shake,.3);burst(h[0],h[1],8,'#4a3a2a',3)}}
      /* the head stays down a moment: the time to hit it in the face */if(e.k>=DRG.DOWN){to('rec');e.cd=rnd(...DRG.REST)}}
    else if(e.st==='pwind'){if(e.k<DRG.PWIND-.2){dragonTurn(e,toP,DRG.TURN,dt);dragonAim(e,dif)}if(!e.hit){e.hit=1;sfx('hgurgle')}if(e.k>=DRG.PWIND){e.sd=Math.random()<.5?1:-1;to('breath');sfx('roar')}}
    else if(e.st==='breath'){/* clouds of poison, swept across him from one side to the other */const n=Math.floor(e.k/DRG.PUFF);while(e.nS<=n&&e.k<DRG.BREATH-.2){const f=e.nS*DRG.PUFF/(DRG.BREATH-.2),h=dragonHead(e,26),a=e.h+(e.pa||0)+e.sd*(f*2-1)*DRG.SWEEP,D=Math.max(2,Math.hypot(P.x-h[0],P.y-h[1]));e.nS++;prShots.push({x:h[0],y:h[1],vx:Math.cos(a)*DRG.PV,vy:Math.sin(a)*DRG.PV,z0:h[2],T:clamp(D/DRG.PV,.25,.9),k:0,dmg:monDmg(e,1),c:['','#336b37','#80bd5e'],s:DRG_SPIT||(DRG_SPIT=spitRead({g:'puff',fx:['hurt','tired'],v:7}))})}
      if(e.k>=DRG.BREATH){to('rec');e.cd=rnd(...DRG.REST)}}
    else if(e.st==='twind'){if(e.k>=DRG.TWIND){to('whip');sfx('whoosh')}}
    else if(e.st==='whip'){if(!e.hit&&e.k>.05&&live&&d<DRG.TAIL&&Math.cos(dif)<.25&&Math.sign(dif)===e.sd){e.hit=1;if(!hurtPlayer(DRG.DMG,e)){dragonShove(toP,11);sfx('thud')}shake=Math.max(shake,.45)}if(e.k>=.4){to('rec');e.cd=rnd(...DRG.REST)}}
    else if(e.st==='gwind'){if(e.k>=DRG.GWIND){to('gust');sfx('whoosh')}}
    else if(e.st==='gust'){/* no harm in it, but it drives him off */const b=Math.floor(e.k*7);if(b!==e.gb){e.gb=b;if(!(b%2)){sfx('whoosh');if(live&&d<DRG.GUST&&!P.gheld){dragonShove(toP,8);shake=Math.max(shake,.2)}for(let i=0;i<4;i++){const a=toP+rnd(-.9,.9);burst(e.x+Math.cos(a)*2.4,e.y+Math.sin(a)*2.4,3,'#4a3a2a',4)}}}if(e.k>=.85){to('rec');e.gb=null;e.cd=rnd(.4,.9)}}
    else if(e.st==='rec'&&e.k>=DRG.REC)to('walk')}
  dragons=dragons.filter(e=>!e.gone)}
let DRG_SPIT=null;
function dragonAim(e,dif){const a=clamp(Math.round(dif/DRG_AIM),-2,2);if(a!==e.aim&&e.k-(e.aT||0)>.08||e.k<.02){e.aim+=Math.sign(a-e.aim);e.aT=e.k}e.pa=clamp(dif,-1.1,1.1)}
function dragonShove(a,v){P.vx=Math.cos(a)*v;P.vy=Math.sin(a)*v;P.stagger=.35;P.hop=Math.max(P.hop||0,.2)}
/* which one: what he is nearest to, and never the same one three times running */
function dragonPick(e,d,dif,to){const f=Math.abs(dif),L=[];e.aT=0;if(f>1.75){if(d<DRG.TAIL-.4)L.push('twind')}else if(f<1.15){if(d<DRG.REACH)L.push('bwind','bwind');if(d<9.5&&d>2.6)L.push('pwind')}if(d<3.6&&f<2)L.push('gwind');
  const Q=L.filter(k=>k!==e.was);const k=(Q.length?Q:L)[Math.floor(Math.random()*(Q.length||L.length))];if(!k)return;e.was=k;e.sd=dif>0?1:-1;to(k);if(k==='bwind')sfx('hgroan')}
// ---- the studio's: turned to him, the chosen action looped
function dragonPin(e,ca,sa){const S=STUDIO,a=S.anim||'idle';e.x=S.cx;e.y=S.cy;e.h=Math.atan2(sa,ca);e.hp=e.max;e.near=0;e.sd=1;{/* he stands off its shoulder, so both are on the screen whichever way it faces */const h=e.h+.8;P.x=S.cx+Math.cos(h)*5.4;P.y=S.cy+Math.sin(h)*5.4}if(S.pause)return;const T=e.k=((e.sk0=(e.sk0===undefined?0:e.sk0)+S.dt)%2.6);e.mv=0;
  if((e.nT-=S.dt)<=0){e.nT=.16;e.nN=(e.nN||0)+1;e.sw=[0,1,1,0,-1,-1][Math.floor(e.nN/2)%6];const w=[0,1,2,1,0,-1,-2,-1][Math.floor(e.nN/8)%8];e.aim=a==='idle'?w:0}
  const by=(L)=>{let q=T;for(const[s,l]of L){if(q<l){e.k=q;return s}q-=l}e.k=0;return'walk'};
  e.st=a==='bite'?by([['bwind',.7],['bite',.8]]):a==='breath'?by([['pwind',.8],['breath',1.2]]):a==='wings'?by([['gwind',.5],['gust',.9]]):a==='tail'?by([['twind',.6],['whip',.5]]):a==='die'?'die':'walk';if(a==='die')e.k=0;if(a==='walk'){e.mv=1;e.fr=(e.fr||0)+S.dt*4}}
