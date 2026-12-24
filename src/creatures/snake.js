// A SNAKE'S BODY: a long body behind a creature's head, whatever the head is (a picture or balls, creatures/proto.js), drawn the way the crypt head's
// tongue is: one smooth line through its points, every pixel shaded by where it sits across it, one black outline round the whole. It follows where the
// head has been, rope fashion, and slithers; the drawing moves on in steps (SNK.fps), not smoothly. A short one is a tail.
//   def.snake = {len, w     how long and how thick, art px       wave   how far it swings from side to side as it goes, art px
//                rear       how high it holds its head up off the ground, art px       rise   1: only to attack       hood   1: a cobra's, spread while it is up
//                band       1: dark rings along it}
// Tilted, it is cut into short lengths, each a card at its own spot on the ground, so he sorts in front of or behind each part of it.
const SNK={len:[16,260],w:[4,30],wave:[0,12],rear:[0,40],fps:15,cut:2/* points a card */,lap:.6/* of a point: how far each card runs on under the next, a round joint, so no gap can open between them */};
const snakeNew=()=>({len:170,w:12,wave:4,rear:0,band:1});
function snakeRead(o){if(!o||typeof o!=='object')return null;const q=snakeNew();for(const k of['len','w','wave','rear'])if(o[k]!=null&&isFinite(+o[k]))q[k]=clamp(Math.round(+o[k]),...SNK[k]);q.band=o.band?1:0;if(o.rise)q.rise=1;if(o.hood)q.hood=1;return q}
/* its sizes at the size the creature is */
function snakeOf(d){const S=d.snake,k=protoScale(d);return{len:S.len*k,w:Math.max(3,S.w*k),wave:S.wave*k,rear:S.rear*k,band:S.band,hood:S.hood,gap:Math.max(6,S.w*k*.45),k}}
/* how high its head is held now, art px (e.rr, eased a step at a time: snakeRise): up as it winds up, down along the ground as it strikes. One that rises only to attack (S.rise) lies flat until you are close and it is ready */
const snakeRear=e=>e.def&&e.def.snake?Math.round(e.rr||0):0;
function snakeRise(e){const s=e.def.snake,R=(s.rear||0)*protoScale(e.def),low=e.st==='rush'||e.st==='air'||e.st==='whip'&&!snakeLong(e),to=!R||e.air||e.st==='lurk'||e.st==='die'||e.st==='hold'?0:low?R*.25:e.st==='wind'?R*1.25:s.rise&&e.st==='go'&&!(e.on!==0&&e.cd<.6&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+4)?0:R,v=R*(low?.8:.4);e.rr=(e.rr||0)<to?Math.min(to,(e.rr||0)+v):Math.max(to,(e.rr||0)-v)}
/* a cobra's hood is out while its head is well up */
const snakeHooded=(S,rear)=>!!S.hood&&rear>=S.w*1.1;
/* half its thickness at f (0 the neck, 1 the tip of its tail), art px */
const snakeRad=(S,f)=>Math.max(1,S.w/2*(f<.12?.82+f*1.5:f<.5?1:1-(f-.5)/.5*.9)*(S.hood?1+.5*Math.sin(clamp(f*S.len/S.w/3.4,0,1)*Math.PI)/* a cobra's neck is broad with its hood folded */:1));
// ---- its tail whip (creatures/attacks.js): a long one lies still and only the end of it swings; one too short for that is a tail, and spins with the creature
const SNW={end:.35/* of its length */,min:1.5,max:6/* tiles */,arc:1.15/* how far to each side of him it goes, radians */,lag:.35};
const snakeLong=e=>!!e.def.snake&&snakeOf(e.def).len/16>e.r*2+3;
/* how long the end that swings is, tiles; the point of e.sn it swings from, and where that is */
const snakeEnd=e=>clamp(snakeOf(e.def).len/16*SNW.end,SNW.min,SNW.max),snakeFrom=e=>{const n=e.sn?e.sn.length:3;return clamp(n-1-Math.round(snakeEnd(e)*16/snakeOf(e.def).gap),1,n-2)},snakePivot=e=>e.sn?e.sn[snakeFrom(e)]:[e.x,e.y];
/* drawn back to one side of him while it winds up, then across him to the other, the tip of it last. Each length keeps its size and turns from how it lay */
function snakeSwing(e,g){const N=e.sn,n=N.length,m=snakeFrom(e),p=N[m],K=n-1-m,s=e.sd||1;if(!e.sA){e.sA=[];for(let i=m+1;i<n;i++)e.sA.push(Math.atan2(N[i][1]-N[i-1][1],N[i][0]-N[i-1][0]))}
  const w=e.st==='wind';if(w)e.wa=Math.atan2(P.y-p[1],P.x-p[0]);const f=e.k/ATKS.whip,u=w?Math.min(1,e.k/(ATK.tail.T*.8)):1;
  for(let i=m+1;i<n;i++){const q=(i-m)/K,o=w?-1:-1+2*clamp(f*(1+SNW.lag)-SNW.lag*q,0,1),a0=e.sA[i-m-1],a=a0+angW(e.wa+s*SNW.arc*o-a0)*u*Math.min(1,q*2.2);N[i][0]=N[i-1][0]+Math.cos(a)*g;N[i][1]=N[i-1][1]+Math.sin(a)*g}}
// ---- it constricts (a grab, creatures/grab.js): the head goes round and up him and the body after it, in rings, until he shakes free or it has squeezed its fill (GRAB_DMG)
const SNC={T:.8/* s to wind on */,rest:6/* s after one lets him go before it or any other may constrict him again */,high:24/* art px up him */,shake:9/* swings of the stick to be free */,
  tell:1/* s: how long it gathers itself first */,aim:.2/* the last of it, s: its line is set, so a step aside gets clear */,back:1/* tiles its head draws back */,fold:.45/* of its length that folds up */,bends:1.5,wide:1.1/* tiles to a side, at most */,face:2/* times the damage a blow to its head does */};
/* only one can be round him at a time: another has him in its coils, or had him less than SNC.rest ago (P.snT, the last moment of it), or (all) is at it already.
   The rest use their other attacks, or keep off till then */
const snakeTaken=(e,all)=>snakeWraps(e)&&(t>=P.snT&&t-P.snT<SNC.rest||protos.some(o=>o!==e&&snakeWraps(o)&&(o.st==='hold'&&grabHolds(o)||!!all&&o.at==='grab'&&(o.st==='wind'||o.st==='rush'))));
/* the ring it makes, art px from his middle: wide enough that its sides lie clear of him; a short one winds a little closer */
const snakeRing=S=>clamp(S.len/6.4,9+S.w*.5,13+S.w*.5),snakeWraps=e=>{if(!e.def.snake)return false;const S=snakeOf(e.def);return S.len>(9+S.w*.5)*6.5};
function snakeCoil(e,dt){P.snT=t;const S=snakeOf(e.def),r0=snakeRing(S),r=r0-(t-(e.bk||-9)<.25?Math.max(1,S.w*.1):0),turn=6.283*r0,up=S.w*.8;
  if(e.cA==null){snakeSound(e,'snwrap');/* round whichever way, and as far, as leaves its head beside him, seen from the side */e.cA=Math.atan2(e.y-P.y,e.x-P.x);e.cL=0;e.cT=0;const max=Math.min(S.len/turn,Math.max(1.5,SNC.high/up))*6.283;for(const s of[-1,1]){const a=((-s*(e.cA-pmYaw()))%Math.PI+Math.PI)%Math.PI,q=a+Math.floor((max-a)/Math.PI)*Math.PI;if(q>e.cT){e.cT=q;e.sd=s}}}
  const L=e.cT*r0;e.cL=Math.min(L,e.cL+dt*L/SNC.T);e.cP=s=>{const a=e.cA+e.sd*s/r0;return[P.x+Math.cos(a)*r/16,P.y+Math.sin(a)*r/16,Math.max(0,s/turn*up)]};const q=e.cP(e.cL);e.x=q[0];e.y=q[1];e.z=q[2];e.h=e.cL<L?e.cA+e.sd*(e.cL/r0+1.571):Math.atan2(P.y-e.y,P.x-e.x)}
/* where a part of it is drawn in the order of things while it is round him: all that is on the near side of him in front of him, all on the far side behind, the higher ring over the lower */
const snakeRow=(e,x,y,z,head)=>{const r=depthRow(x,y);if(e.st!=='hold'||!e.cP||Math.hypot(x-P.x,y-P.y)>3)return r;const p=depthRow(P.x,P.y);return(head||r>=p-.12?Math.max(r,p+.3):Math.min(r,p-.3))+Math.max(0,z)*.004};
/* the tell before it: its head draws back and sways, the front of it folds up into an S behind, tighter and tighter, and its jaws open; then it springs */
const snakeGathers=e=>e.st==='wind'&&e.at==='grab'&&snakeWraps(e);
function snakeGather(e,dt,toP){if(e.k<e.T-SNC.aim)e.h=toP;if(e.k>e.T*.45)e.sT=t+.05;const G=e.sG||(e.sG={x:e.x,y:e.y}),u=Math.min(1,Math.ceil(e.k/e.T*5)/4)/* in steps */,sw=[0,.22,0,-.22][Math.floor(e.k*8)&3]*(e.k<e.T-SNC.aim?1:0),c=Math.cos(e.h),s=Math.sin(e.h);
  const vx=(G.x-c*SNC.back*u-s*sw-e.x)*14,vy=(G.y-s*SNC.back*u+c*sw-e.y)*14;protoStep(e,vx,vy,Math.min(dt,1/14));e.mv=0}
function snakeFold(e,S,g){const N=e.sn,n=N.length,m=clamp(Math.round(Math.min(S.len*SNC.fold,80)/S.gap),3,n-2),G=e.sG;if(!G)return;if(!G.n)G.n=N.slice(0,m+1).map(p=>[p[0],p[1]]);
  const H=N[0],B=N[m],dx=B[0]-H[0],dy=B[1]-H[1],D=Math.hypot(dx,dy)||.01,A=Math.min(SNC.wide,D/(Math.PI*SNC.bends)*Math.sqrt(Math.max(0,m*g/D-1)))*(e.sd||1),u=Math.min(1,e.k/(e.T*.6));
  for(let i=1;i<m;i++){const f=i/m,w=A*Math.sin(f*6.283*SNC.bends),x=H[0]+dx*f-dy/D*w,y=H[1]+dy*f+dx/D*w;N[i][0]=G.n[i][0]+(x-G.n[i][0])*u;N[i][1]=G.n[i][1]+(y-G.n[i][1])*u}}
/* its head, the weak spot: [x, y, r, how many times the damage] */
const snakeFace=e=>[e.x,e.y-Math.min(.8,protoTall(e.def)/64)-(e.z||0)/16,e.r,SNC.face];
// ---- where it lies: e.sn points, SNK gap apart, each drawn along by the one before
function snakeTick(e,dt){const S=snakeOf(e.def),n=Math.max(3,Math.ceil(S.len/S.gap)+1),g=S.gap/16;let N=e.sn;
  if(!N||N.length!==n||Math.hypot(N[0][0]-e.x,N[0][1]-e.y)>3){N=e.sn=[];const c=Math.cos(e.h),s=Math.sin(e.h);for(let i=0;i<n;i++)N.push([e.x-c*g*i,e.y-s*g*i,e.z||0]);e.snT=1}
  N[0][0]=e.x;N[0][1]=e.y;N[0][2]=e.z||0;
  const sw=(e.st==='whip'||e.st==='wind'&&e.at==='tail')&&snakeLong(e);if(!sw)e.sA=null;const gt=snakeGathers(e);if(!gt)e.sG=null;
  if(sw)snakeSwing(e,g);
  else if(gt)snakeFold(e,S,g);
  else if(e.st==='whip'){/* a short one: swung round after the head, the end of it lagging */for(let i=1;i<n;i++){const r=g*i,a=e.h+Math.PI-(e.wd||1)*Math.min(1.1,r*.3);N[i][0]=e.x+Math.cos(a)*r;N[i][1]=e.y+Math.sin(a)*r;N[i][2]=e.z||0}}
  else{let i=1;if(e.st==='hold'&&e.cP)for(;i<n&&e.cL-i*S.gap>0;i++)N[i]=e.cP(e.cL-i*S.gap);else e.cA=e.cP=null;for(;i<n;i++){const a=N[i-1],b=N[i],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.001;if(d>g){const x=a[0]+dx/d*g,y=a[1]+dy/d*g;if(!isSolid(Math.floor(x),Math.floor(y))||isSolid(Math.floor(b[0]),Math.floor(b[1]))||d>g*2.5){b[0]=x;b[1]=y}}b[2]+=(a[2]-b[2])*Math.min(1,dt*9)}}
  if((e.snT=(e.snT||0)+dt)<1/SNK.fps)return;e.snT=0;snakeRise(e);if(e.mv||e.air)e.snW=(e.snW||0)+.75;
  /* as it is drawn until the next step: swung to and fro across its line, more toward the middle, none at the neck */
  e.sp=N.map(([x,y,z],i)=>{const a=N[Math.max(0,i-1)],b=N[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=e.st==='whip'&&!sw||e.st==='hold'?0:Math.sin(i*S.gap/S.k*.075-(e.snW||0))*S.wave/16*Math.min(1,i*S.gap/S.k/26);return[x-dy/l*w,y+dx/l*w,z]});e.snV=(e.snV||0)+1}
/* a reared neck: straight up from the ground under the head, then round a bend and back along the ground. At s along it: [how far back that is, how high] */
const snakeRise0=(S,rear)=>rear*1.6+S.w;/* how much of its length is given to it */
function snakeUp(S,s,rear){const L=snakeRise0(S,rear);if(!rear||s>=L)return[s,0];const c=s/L*(rear+L),b=Math.min(rear*.6,S.w);if(c<rear-b)return[0,rear-c];if(c>rear+b)return[c-rear,0];const q=(c-rear+b)/(2*b);return[b*q*q,b*(1-q)*(1-q)]}
/* how high its middle runs at point i */
const snakeLift=(S,i,rear,nk=0/* and up to where it joins the head */)=>{const s=i*S.gap,Q=S.w*1.8;return snakeUp(S,s,rear)[1]+(nk&&s<Q?nk*Math.pow(Math.cos(s/Q*Math.PI/2),2):0)};
/* where its points lie on the ground with the head reared */
function snakeStand(S,P,rear){const n=P.length,L=snakeRise0(S,rear);if(!rear)return P;return P.map((p,i)=>{const s=i*S.gap;if(s>=L)return p;const q=Math.min(n-1.001,snakeUp(S,s,rear)[0]/S.gap),j=Math.floor(q),f=q-j;return p.map((_,k)=>P[j][k]+(P[j+1][k]-P[j][k])*f)})}
/* how many of its points are drawn with the head: all of a reared neck, down to the ground */
const snakeTop=(S,rear,n)=>Math.min(n-2,Math.max(SNK.cut,rear?Math.ceil((rear+Math.min(rear*.6,S.w))/(rear+snakeRise0(S,rear))*snakeRise0(S,rear)/S.gap):0));
const snakeNeck=(sp,S)=>Math.max(0,(sp.hz||sp.G[0].H*.5)-S.w*.42-snakeRad(S,0)*.8+S.w*.2);
// ---- drawn: points [x, y] (art px, any origin), their radii, from i0 to i1 -> a grid and where the origin sits in it
function snakeGrid(S,P,i0,i1){const n=P.length,a0=Math.max(0,i0-2),a1=Math.min(n-1,i1+2),C=[],CR=(a,b,c,d,q)=>.5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*q*q+(3*b-a-3*c+d)*q*q*q);
  for(let i=a0;i<a1;i++){const p=P[Math.max(0,i-1)],q=P[i],r=P[i+1],s=P[Math.min(n-1,i+2)],m=Math.max(1,Math.ceil(Math.hypot(r[0]-q[0],r[1]-q[1])));for(let k=0;k<m;k++){const f=k/m;C.push([CR(p[0],q[0],r[0],s[0],f),CR(p[1],q[1],r[1],s[1],f),i+f])}}C.push([P[a1][0],P[a1][1],a1]);
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const c of C){c[3]=snakeRad(S,c[2]/(n-1));if(c[2]<i0-SNK.lap-.3||c[2]>i1+SNK.lap+.3)continue;const r=c[3]+2;x0=Math.min(x0,c[0]-r);x1=Math.max(x1,c[0]+r);y0=Math.min(y0,c[1]-r);y1=Math.max(y1,c[1]+r)}x0=Math.floor(x0);y0=Math.floor(y0);
  const W0=Math.ceil(x1)-x0+1,H0=Math.ceil(y1)-y0+1,M=new Array(W0*H0).fill(''),T=new Uint8Array(W0*H0),D=new Float32Array(W0*H0).fill(9),A=new Int16Array(W0*H0);
  C.forEach(([cx,cy,f,r],k)=>{for(let y=Math.max(0,Math.floor(cy-r-1-y0));y<=Math.min(H0-1,Math.ceil(cy+r+1-y0));y++)for(let x=Math.max(0,Math.floor(cx-r-1-x0));x<=Math.min(W0-1,Math.ceil(cx+r+1-x0));x++){const d=Math.hypot(x+x0-cx,y+y0-cy);if(d>r+1)continue;const q=d>r?1+(d-r)*.01:d/r,o=x+y*W0;if(q<D[o]){D[o]=q;A[o]=k}}});
  for(let o=0;o<M.length;o++){if(D[o]>8)continue;const[cx,cy,f,r]=C[A[o]];if(i0>0&&f<i0&&Math.hypot(o%W0+x0-P[i0][0],(o/W0|0)+y0-P[i0][1])>(D[o]>1?0:snakeRad(S,i0/(n-1))-.4)||i1<n-1&&f>i1&&Math.hypot(o%W0+x0-P[i1][0],(o/W0|0)+y0-P[i1][1])>(D[o]>1?0:snakeRad(S,i1/(n-1))-.4))continue;if(D[o]>1){M[o]='K';continue}const a=C[Math.max(0,A[o]-1)],b=C[Math.min(C.length-1,A[o]+1)];let nx=-(b[1]-a[1]),ny=b[0]-a[0];const l=Math.hypot(nx,ny)||1;if(ny>0||ny===0&&nx>0){nx=-nx;ny=-ny}
    const up=((o%W0+x0-cx)*nx+((o/W0|0)+y0-cy)*ny)/l/r;const bl=S.hood&&r>2&&up<-.5;/* a cobra's pale belly */M[o]=bl?'y':'b';T[o]=bl?((f*S.gap/S.k+1e3)%4)<1.2?1:2:up<-.42||S.band&&r>2&&up>-.15&&((f*S.gap/S.k+1e3)%16)<4.5?1:2}
  return{M,S:T,W:W0,H:H0,x:-x0,y:-y0}}
/* its colour: the head's commonest */
function snakeRamp(sp,d){const G=sp.sheet?sp.sheet[0]:sp.G[sp.front];if(sp.snR&&sp.snR.g===G)return sp.snR.r;const c={};let m=null;for(const q of G.M)if(q&&q!=='K'){c[q]=(c[q]||0)+1;if(!m||c[q]>c[m])m=q}const r={y:SNH_Y,b:m?G.ramp[m]:['#0a0a14','#3f263f','#7c533e','#7c533e']};sp.snR={g:G,r};return r}
/* the ground's rows pressed together where it lies, as the tilted view shows it: 1 from straight above */
function snakePress(x,y){const p=TILT.p;if(!tiltCards()||!p||!p.M)return 1;const dx=p.M.a*X(x)+p.M.e-p.px,dy=p.M.d*Y(y)+p.M.f-p.py,z=p.D-(-dx*p.sn+dy*p.cs)*p.s;return Math.round(clamp(p.c*p.D/Math.max(1,z),.25,1)*20)/20}
function snakeQueue(e,sp){if(!e.sp)return;const S=snakeOf(e.def),rear=snakeRear(e),P=snakeStand(S,e.sp,rear),n=P.length,nk=snakeNeck(sp,S),yaw=tiltCards()?tfYaw():0,ca=Math.cos(yaw),sa=Math.sin(yaw),Q=e.sc&&e.sc.v===e.snV?e.sc:e.sc={v:e.snV,m:new Map()};
  for(let i=snakeTop(S,rear,n)/* the first of it is drawn with the head (drawSnakeHead) */;i<n-1;i+=SNK.cut){const j=Math.min(n-1,i+SNK.cut),m=P[Math.min(n-1,i+1)],K=snakePress(m[0],m[1]),L=e.sl||(e.sl=[]),l=L[i]||(L[i]={def:e.def}),hi=Math.max(0,m[2])+snakeLift(S,i,rear,nk)+S.w;
    draw.dq.push([snakeRow(e,m[0],m[1],m[2]),()=>{if(!snakeQueue.k){snakeQueue.k=1;try{nesKeep(()=>go())}finally{snakeQueue.k=0}}else go()},m[0],m[1],[S.gap*SNK.cut/16+S.w/32+.4,hi/16+S.gap*SNK.cut/16+.6,S.w/32+S.gap*SNK.cut/16+.4]]);
    const go=()=>{if(e.st==='die'&&Math.floor(e.k*16)%2)return;const u=Math.max(1,Math.round(TS/16)),key=i+'|'+K+'|'+rear+'|'+Math.round(yaw*20);let G=Q.m.get(key);
      if(!G){G=snakeGrid(S,P.map(([x,y,z],q)=>{const dx=(x-m[0])*16,dy=(y-m[1])*16;return[dx*ca+dy*sa,(dy*ca-dx*sa)*K-Math.max(0,z)-snakeLift(S,q,rear,nk)-snakeRad(S,q/(n-1))*.8]}),i,j);G.c=new Map();Q.m.set(key,G)}
      l.x=m[0];l.y=m[1];l.flash=e.flash;const A=pmLight(l),k=A.base+'|'+A.rx+'|'+A.ry+'|'+A.warm+(A.sw?A.sw.k:'')+SHB.on;let c=G.c.get(k);if(!c){c=pmLit(G,monRamp(snakeRamp(sp,e.def),A.sw),A.base,A.rx,A.ry,A.warm,{c:0,off:1e4});G.c.set(k,c)}
      const gx=X(0),gy=Y(0);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,gx+Math.round((X(m[0])-gx)/u)*u-G.x*u,gy+Math.round((Y(m[1])+u*4-gy)/u)*u-G.y*u,c.width*u,c.height*u);ctx.restore()}}}
/* its head, with the neck behind it, as one: in the place of the head's own drawing (drawProto). [picture, across and down to the ground under the head] */
function snakeHeadArt(e,sp,f,sx,A,pose,z){const S=snakeOf(e.def),rear=snakeRear(e),P=snakeStand(S,e.sp,rear),nk=snakeNeck(sp,S),v=Math.abs(f),mir=f<0||(v===0||v===4)&&sp.side[v]&&sx<0,yaw=tiltCards()?tfYaw():0,ca=Math.cos(yaw),sa=Math.sin(yaw),K=snakePress(P[0][0],P[0][1]),tg=snakeTongue(e),key=e.snV+'|'+tg+'|'+f+mir+pose+'|'+z+'|'+K+'|'+Math.round(yaw*20);let q=e.nk;
  if(!q||q.key!==key||q.sp!==sp){const j=snakeTop(S,rear,P.length),G=snakeWhole(sp,e.def,S,protoGrid(sp,v,pose),v,mir,sp.foot,z,P.map(([x,y,h],i)=>{const dx=(x-P[0][0])*16,dy=(y-P[0][1])*16;return[dx*ca+dy*sa,(dy*ca-dx*sa)*K-Math.max(0,h)-snakeLift(S,i,rear,nk)-snakeRad(S,i/(P.length-1))*.8]}),j,snakeHooded(S,rear),tg);q=e.nk={key,sp,G,c:new Map()}}
  const k=A.base+'|'+A.rx+'|'+A.ry+'|'+A.warm+(A.sw?A.sw.k:'')+SHB.on;let c=q.c.get(k);if(!c){c=pmLit(q.G,monRamp(q.G.ramp,A.sw),A.base,A.rx,A.ry,A.warm,{c:0,off:1e4});q.c.set(k,c)}return[c,q.G.x,q.G.y]}
/* the point of it nearest him, its head included: where a blow lands */
/* the thick of it, where it lies on the ground: [x, y, half its width] in tiles. It is solid (crowd.js) and takes blows (creature-hooks.js) like a
   centipede's segments; the thin end is left out, so you can step over its tail */
const SN_SOLID=.7/* of its full thickness: thinner than this is tail */;
function snakeBody(e){if(!e.def.snake||!e.sp)return[];if(e.sbV===e.snV&&e.sb)return e.sb;const S=snakeOf(e.def),N=snakeStand(S,e.sp,snakeRear(e)),n=N.length,L=[];
  for(let i=2/* the head has its own */;i<n;i++){const r=snakeRad(S,i/(n-1));if(r<S.w/2*SN_SOLID)continue;L.push([N[i][0],N[i][1],r/16])}e.sbV=e.snV;return e.sb=L}
function snakeNear(e,x,y){let b=[x,y],bd=Math.hypot(P.x-x,P.y-y);for(const q of snakeBody(e)){const d=Math.hypot(P.x-q[0],P.y-q[1]);if(d<bd-.15){bd=d;b=[q[0],q[1]]}}return b}
/* the whole of it for the panel's picture, head and body as one, for a facing v (mirrored: mir), the ground under its head at (x, y) */
function snakePreview(g,d,sp,v,mir,pose,x,y,u,step,rear,L,z){const S=snakeOf(d),n=Math.max(3,Math.ceil(S.len/S.gap)+1),nk=snakeNeck(sp,S),a=PM_ANG[v],P=[];for(let i=0;i<n;i++){const s=i*S.gap,w=Math.sin(s/S.k*.075-step)*S.wave*Math.min(1,s/S.k/26),bx=-s*Math.cos(a)-w*Math.sin(a),by=-s*Math.sin(a)+w*Math.cos(a);P.push([mir?-bx:bx,by*LIMB_DEPTH-z])}
  const Q=snakeStand(S,P,rear).map(([x,y],i)=>[x,y-snakeLift(S,i,rear,nk)-snakeRad(S,i/(n-1))*.8]);
  const G=snakeWhole(sp,d,S,protoGrid(sp,v,pose),v,mir,sp.foot,z+rear,Q,n-1,snakeHooded(S,rear),pose[1]?0:snakeFlick(performance.now()/1000)),c=pmLit(G,monRamp(G.ramp,L.sw),0,0,0,0,{c:0,off:1e4});g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x-G.x*u),Math.round(y-G.y*u),c.width*u,c.height*u)}
