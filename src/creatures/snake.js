// A SNAKE'S BODY: a long body behind a creature's head, whatever the head is (a picture or balls, creatures/proto.js), drawn the way the crypt head's
// tongue is: one smooth line through its points, every pixel shaded by where it sits across it, one black outline round the whole. It follows where the
// head has been, rope fashion, and slithers; the drawing moves on in steps (SNK.fps), not smoothly. A short one is a tail.
//   def.snake = {len, w     how long and how thick, art px       wave   how far it swings from side to side as it goes, art px
//                rear       how high it holds its head up off the ground, art px       band   1: dark rings along it}
// Tilted, it is cut into short lengths, each a card at its own spot on the ground, so he sorts in front of or behind each part of it.
const SNK={len:[16,260],w:[4,30],wave:[0,12],rear:[0,40],fps:12,cut:2/* points a card */};
const snakeNew=()=>({len:110,w:12,wave:4,rear:0,band:1});
function snakeRead(o){if(!o||typeof o!=='object')return null;const q=snakeNew();for(const k of['len','w','wave','rear'])if(o[k]!=null&&isFinite(+o[k]))q[k]=clamp(Math.round(+o[k]),...SNK[k]);q.band=o.band?1:0;return q}
/* its sizes at the size the creature is */
function snakeOf(d){const S=d.snake,k=protoScale(d);return{len:S.len*k,w:Math.max(3,S.w*k),wave:S.wave*k,rear:S.rear*k,band:S.band,gap:Math.max(6,S.w*k*.45),k}}
/* how high its head is held now, art px: up as it winds up, down along the ground as it strikes */
function snakeRear(e){const s=e.def&&e.def.snake;if(!s||!s.rear||e.air)return 0;return Math.round(s.rear*protoScale(e.def)*(e.st==='wind'?1.3:/^(rush|hold|whip)$/.test(e.st)?.25:e.st==='lurk'?0:1))}
/* half its thickness at f (0 the neck, 1 the tip of its tail), art px */
const snakeRad=(S,f)=>Math.max(1,S.w/2*(f<.12?.82+f*1.5:f<.5?1:1-(f-.5)/.5*.9));
// ---- where it lies: e.sn points, SNK gap apart, each drawn along by the one before
function snakeTick(e,dt){const S=snakeOf(e.def),n=Math.max(3,Math.ceil(S.len/S.gap)+1),g=S.gap/16;let N=e.sn;
  if(!N||N.length!==n||Math.hypot(N[0][0]-e.x,N[0][1]-e.y)>3){N=e.sn=[];const c=Math.cos(e.h),s=Math.sin(e.h);for(let i=0;i<n;i++)N.push([e.x-c*g*i,e.y-s*g*i,e.z||0]);e.snT=1}
  N[0][0]=e.x;N[0][1]=e.y;N[0][2]=e.z||0;
  if(e.st==='whip'){/* swung round after the head, the end of it lagging */for(let i=1;i<n;i++){const r=g*i,a=e.h+Math.PI-(e.wd||1)*Math.min(1.1,r*.3);N[i][0]=e.x+Math.cos(a)*r;N[i][1]=e.y+Math.sin(a)*r;N[i][2]=e.z||0}}
  else for(let i=1;i<n;i++){const a=N[i-1],b=N[i],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.001;if(d>g){const x=a[0]+dx/d*g,y=a[1]+dy/d*g;if(!isSolid(Math.floor(x),Math.floor(y))||isSolid(Math.floor(b[0]),Math.floor(b[1]))||d>g*2.5){b[0]=x;b[1]=y}}b[2]+=(a[2]-b[2])*Math.min(1,dt*9)}
  if((e.snT=(e.snT||0)+dt)<1/SNK.fps)return;e.snT=0;if(e.mv||e.air)e.snW=(e.snW||0)+.75;
  /* as it is drawn until the next step: swung to and fro across its line, more toward the middle, none at the neck */
  e.sp=N.map(([x,y,z],i)=>{const a=N[Math.max(0,i-1)],b=N[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=e.st==='whip'?0:Math.sin(i*S.gap/S.k*.075-(e.snW||0))*S.wave/16*Math.min(1,i*S.gap/S.k/26);return[x-dy/l*w,y+dx/l*w,z]});e.snV=(e.snV||0)+1}
/* how high its middle runs at point i: down from the head in a curve, then along the ground */
const snakeLift=(S,i,rear)=>{const s=i*S.gap,L=rear*1.1+S.w;return rear&&s<L?rear*Math.pow(Math.cos(s/L*Math.PI/2),2):0};
// ---- drawn: points [x, y] (art px, any origin), their radii, from i0 to i1 -> a grid and where the origin sits in it
function snakeGrid(S,P,i0,i1){const n=P.length,a0=Math.max(0,i0-2),a1=Math.min(n-1,i1+2),C=[],CR=(a,b,c,d,q)=>.5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*q*q+(3*b-a-3*c+d)*q*q*q);
  for(let i=a0;i<a1;i++){const p=P[Math.max(0,i-1)],q=P[i],r=P[i+1],s=P[Math.min(n-1,i+2)],m=Math.max(1,Math.ceil(Math.hypot(r[0]-q[0],r[1]-q[1])));for(let k=0;k<m;k++){const f=k/m;C.push([CR(p[0],q[0],r[0],s[0],f),CR(p[1],q[1],r[1],s[1],f),i+f])}}C.push([P[a1][0],P[a1][1],a1]);
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const c of C){c[3]=snakeRad(S,c[2]/(n-1));if(c[2]<i0-.3||c[2]>i1+.3)continue;const r=c[3]+2;x0=Math.min(x0,c[0]-r);x1=Math.max(x1,c[0]+r);y0=Math.min(y0,c[1]-r);y1=Math.max(y1,c[1]+r)}x0=Math.floor(x0);y0=Math.floor(y0);
  const W0=Math.ceil(x1)-x0+1,H0=Math.ceil(y1)-y0+1,M=new Array(W0*H0).fill(''),T=new Uint8Array(W0*H0),D=new Float32Array(W0*H0).fill(9),A=new Int16Array(W0*H0);
  C.forEach(([cx,cy,f,r],k)=>{for(let y=Math.max(0,Math.floor(cy-r-1-y0));y<=Math.min(H0-1,Math.ceil(cy+r+1-y0));y++)for(let x=Math.max(0,Math.floor(cx-r-1-x0));x<=Math.min(W0-1,Math.ceil(cx+r+1-x0));x++){const d=Math.hypot(x+x0-cx,y+y0-cy);if(d>r+1)continue;const q=d>r?1+(d-r)*.01:d/r,o=x+y*W0;if(q<D[o]){D[o]=q;A[o]=k}}});
  for(let o=0;o<M.length;o++){if(D[o]>8)continue;const[cx,cy,f,r]=C[A[o]];if(f<i0-.05&&i0>0||f>i1+.05&&i1<n-1)continue;if(D[o]>1){M[o]='K';continue}const a=C[Math.max(0,A[o]-1)],b=C[Math.min(C.length-1,A[o]+1)];let nx=-(b[1]-a[1]),ny=b[0]-a[0];const l=Math.hypot(nx,ny)||1;if(ny>0||ny===0&&nx>0){nx=-nx;ny=-ny}
    const up=((o%W0+x0-cx)*nx+((o/W0|0)+y0-cy)*ny)/l/r;M[o]='b';T[o]=up<-.42||S.band&&r>2&&up>-.15&&((f*S.gap/S.k+1e3)%16)<4.5?1:2}
  return{M,S:T,W:W0,H:H0,x:-x0,y:-y0}}
/* its colour: the head's commonest */
function snakeRamp(sp,d){const G=sp.sheet?sp.sheet[0]:sp.G[sp.front];if(sp.snR&&sp.snR.g===G)return sp.snR.r;const c={};let m=null;for(const q of G.M)if(q&&q!=='K'){c[q]=(c[q]||0)+1;if(!m||c[q]>c[m])m=q}const r={b:m?G.ramp[m]:['#0a0a14','#3f263f','#7c533e','#7c533e']};sp.snR={g:G,r};return r}
/* the ground's rows pressed together where it lies, as the tilted view shows it: 1 from straight above */
function snakePress(x,y){const p=TILT.p;if(!tiltCards()||!p||!p.M)return 1;const dx=p.M.a*X(x)+p.M.e-p.px,dy=p.M.d*Y(y)+p.M.f-p.py,z=p.D-(-dx*p.sn+dy*p.cs)*p.s;return Math.round(clamp(p.c*p.D/Math.max(1,z),.25,1)*20)/20}
function snakeQueue(e,sp){if(!e.sp)return;const S=snakeOf(e.def),P=e.sp,n=P.length,rear=snakeRear(e),yaw=tiltCards()?tfYaw():0,ca=Math.cos(yaw),sa=Math.sin(yaw),Q=e.sc&&e.sc.v===e.snV?e.sc:e.sc={v:e.snV,m:new Map()};
  for(let i=0;i<n-1;i+=SNK.cut){const j=Math.min(n-1,i+SNK.cut),m=P[Math.min(n-1,i+1)],K=snakePress(m[0],m[1]),L=e.sl||(e.sl=[]),l=L[i]||(L[i]={def:e.def}),hi=Math.max(0,m[2])+snakeLift(S,i,rear)+S.w;
    draw.dq.push([depthRow(m[0],m[1]),()=>{if(NESA&&!snakeQueue.k){snakeQueue.k=1;try{nesKeep(()=>go())}finally{snakeQueue.k=0}}else go()},m[0],m[1],[S.gap*SNK.cut/16+S.w/32+.4,hi/16+S.gap*SNK.cut/16+.6,S.w/32+S.gap*SNK.cut/16+.4]]);
    const go=()=>{if(e.st==='die'&&Math.floor(e.k*16)%2)return;const u=Math.max(1,Math.round(TS/16)),key=i+'|'+K+'|'+rear+'|'+Math.round(yaw*20);let G=Q.m.get(key);
      if(!G){G=snakeGrid(S,P.map(([x,y,z],q)=>{const dx=(x-m[0])*16,dy=(y-m[1])*16;return[dx*ca+dy*sa,(dy*ca-dx*sa)*K-Math.max(0,z)-snakeLift(S,q,rear)-snakeRad(S,q/(n-1))*.8]}),i,j);G.c=new Map();Q.m.set(key,G)}
      l.x=m[0];l.y=m[1];l.flash=e.flash;const A=pmLight(l),k=A.base+'|'+A.rx+'|'+A.ry+'|'+A.warm+(A.sw?A.sw.k:'')+SHB.on;let c=G.c.get(k);if(!c){c=pmLit(G,monRamp(snakeRamp(sp,e.def),A.sw),A.base,A.rx,A.ry,A.warm,{c:0,off:1e4});G.c.set(k,c)}
      const gx=X(0),gy=Y(0);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,gx+Math.round((X(m[0])-gx)/u)*u-G.x*u,gy+Math.round((Y(m[1])+u*4-gy)/u)*u-G.y*u,c.width*u,c.height*u);ctx.restore()}}}
/* the point of it nearest him, its head included: where a blow lands */
function snakeNear(e,x,y){let b=[x,y],bd=Math.hypot(P.x-x,P.y-y);for(const q of e.sp||[]){const d=Math.hypot(P.x-q[0],P.y-q[1]);if(d<bd-.15){bd=d;b=[q[0],q[1]]}}return b}
/* the whole of it for the panel's picture, lying out behind the head for a facing v (mirrored: mir): drawn on g with the head's foot at (x, y) */
function snakePreview(g,d,sp,v,mir,x,y,u,step,rear,L){const S=snakeOf(d),n=Math.max(3,Math.ceil(S.len/S.gap)+1),a=PM_ANG[v],P=[];for(let i=0;i<n;i++){const s=i*S.gap,w=Math.sin(s/S.k*.075-step)*S.wave*Math.min(1,s/S.k/26),bx=-s*Math.cos(a)-w*Math.sin(a),by=-s*Math.sin(a)+w*Math.cos(a);P.push([mir?-bx:bx,by*LIMB_DEPTH-snakeLift(S,i,rear)-snakeRad(S,i/(n-1))*.8])}
  const G=snakeGrid(S,P,0,n-1),c=pmLit(G,monRamp(snakeRamp(sp,d),L.sw),0,0,0,0,{c:0,off:1e4});g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x-G.x*u),Math.round(y-G.y*u),c.width*u,c.height*u)}
