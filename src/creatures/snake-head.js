// A SNAKE'S HEAD, and the joining of any head to the long body behind it (creatures/snake.js).
//   the head is a piece of a stack of balls shaped 's:"snake"' (BALL_S, creatures/balls.js): d how thick, w how wide, l how long it is. Flat and wide at
//   the jaw, narrow at the snout, an eye on each side, a mouth that runs round it and two fangs. It opens to strike, spit and hold (every pose with an arm
//   state: limbPose), so all of a snake's attacks are bites.
//   snakeWhole lays head, neck and a cobra's hood down as one drawing with one black outline round the lot, none between them.
const SNH={back:.35/* of its length lies behind the point the neck joins */,hinge:.3,round:.26/* of its length: how much of the back of it is rounded off */,wide:[.34,.3]/* how far the upper and lower jaw open, a pixel along */,mats:{j:['#0a0a14','#3a0a14','#761626','#761626'],z:LIMB_CLAW}},SNH_Y=['#0a0a14','#6b5a2e','#b89c50','#b89c50'];
/* half its width and half its thickness at t (0 the back of it, 1 the snout), of its widest */
const snhB=t=>t<SNH.round?Math.sqrt(Math.max(0,1-((SNH.round-t)/SNH.round)**2)):1/* rounded off at the back, across and up: never a flat end */,snhW=t=>snhB(t)*(t<.35?.58+.42*Math.sin(t/.35*Math.PI/2):1-.45*Math.pow((t-.35)/.65,1.2))*(t>.85?Math.sqrt(1-((t-.85)/.15)**2*.7):1),snhH=t=>Math.sqrt(snhB(t))*(t<.35?.8+.2*t/.35:1-.5*(t-.35)/.65);
/* drawn for facing v with the neck's joint at (cx, cy), through put(x, y, material, tone) */
function snakeHead(q,cx,cy,v,open,put){const W0=ballW(q),L=ballL(q)*2,h=q.d/2,ca=Math.cos(PM_ANG[v]),sa=Math.sin(PM_ANG[v]),C=[],mid=h*.02,gap=t=>open&&t>SNH.hinge?(t-SNH.hinge)*L:0,
    at=(t,s)=>{const f=(t-SNH.back)*L;return[cx+f*ca-s*sa,cy+(f*sa+s*ca)*LIMB_DEPTH,f*sa+s*ca]},top=(t,k)=>h*snhH(t)*(.2+.8*Math.sqrt(1-k*k)),nt=Math.ceil(L*2);
  for(let i=0;i<=nt;i++){const t=i/nt,w=W0*snhW(t),ns=Math.max(1,Math.ceil(w*4));for(let j=0;j<=ns;j++){const k=j/ns*2-1,[x,y,z]=at(t,k*w);C.push([z,Math.floor(x),y,top(t,k),-h*snhH(t)*(.3+.62*Math.sqrt(1-k*k)),gap(t),t])}}
  C.sort((a,b)=>a[0]-b[0]);const run=(x,a,b,m,s)=>{for(let y=Math.round(a);y<Math.round(b);y++)put(x,y,m,typeof s==='number'?s:s(y))};
  for(const[,x,y,a,b,g,t]of C){const lo=y-b-(a-b)*.24;if(!g){run(x,y-a,y-b,'b',r=>r>=lo?1:2);continue}
    const u=g*SNH.wide[0],d=g*SNH.wide[1],m=y-mid;if(t<.6||sa>.3)run(x,m-u,m+d,'j',t<.5?1:2);run(x,y-a-u,m-u,'b',2);run(x,m+d,y-b+d,'b',1);put(x,Math.round(m+d),'j',2)}
  /* its mouth when shut: a line back along each side from the snout */
  if(!open){for(const s of[-1,1])for(let i=0;i<=nt;i++){const t=.42+.58*i/nt;if((t>.85?.8:.3)*sa+s*ca<.1)continue;const[x,y]=at(t,s*W0*snhW(t));put(Math.floor(x),Math.round(y-mid),'K',0)}if(sa>.3)for(let k=-1;k<=1;k+=.05){const[x,y]=at(1,k*W0*snhW(1));put(Math.floor(x),Math.round(y-mid),'K',0)}}
  const fw=Math.max(1,Math.round(W0/7)),fl=open?Math.max(2,Math.round(h*.75)):Math.max(1,Math.round(h*.25)),ew=Math.max(2,Math.round(W0/4));
  for(const s of[-1,1]){if(sa>-.3&&.7*sa+s*ca*.7>-.05){const[x,y]=at(.86,s*W0*snhW(.86)*.62),y0=Math.round(y-mid-gap(.86)*SNH.wide[0])+(open?0:1);for(let a=0;a<fl;a++)for(let b=0;b<(a>fl*.6?Math.max(1,fw-1):fw);b++)put(Math.floor(x)+b,y0+a,'z',2)}
    if(.35*sa+s*ca>-.15){const t=.5,[x,y]=at(t,s*W0*snhW(t)*.8),X0=Math.round(x-ew/2),Y0=Math.round(y-top(t,.8)-gap(t)*SNH.wide[0]-ew*.35);for(let a=0;a<ew;a++)for(let b=0;b<ew;b++)put(X0+b,Y0+a,b===(ca>.3?ew-1:s*sa>0?ew-1:0)?'K':'d',2)}}}
/* its tongue, forked, flicked out and in again every couple of seconds while its mouth is shut: 0 in, 1 half out, 2 and 3 all the way, the tips up and down */
const SNT={every:2.1,fps:9,f:[1,2,3,2,3,1]},snakeFlick=(s,ph=0)=>SNT.f[Math.floor((s+ph)%SNT.every*SNT.fps)]||0;
const snakeTongue=e=>e.st==='go'&&!(e.sT>t)?snakeFlick(t,e.ph):0;
function snakeTongueCells(sp,d,v,mir,z,fr){const i=d.balls&&d.balls.face.i;if(!fr||v===4||sp.sheet||i==null||d.balls.b[i].s!=='snake')return[];const q=ballsBig(d.balls,protoScale(d)).b[i],[ax,ay]=sp.at[v][i],ca=Math.cos(PM_ANG[v]),sa=Math.sin(PM_ANG[v]),l=ballL(q)*2,W0=Math.max(1,Math.round(ballW(q)/9)),f=(1-SNH.back)*l,n=Math.max(3,Math.round(l*(fr===1?.25:.5))),x0=ax+f*ca,y0=-(z+ay)+f*sa*LIMB_DEPTH+(sa>.3?q.d*.12:0),L=[],
    dot=(x,y)=>{for(let a=0;a<W0;a++)for(let b=0;b<W0;b++){const X0=Math.floor(x)+a;L.push([mir?-1-X0:X0,Math.floor(y)+b,'d',2,false])}},dy=sa>.3?.75*sa:sa*.6,up=fr===2?-1:fr===3?1:0;
  for(let k=0;k<=n*2;k++){const g=k/2,h=fr>1?Math.max(0,g-n*.55):0,w=up*Math.max(0,g-n*.3)*.3,x=x0+g*ca+(sa>.9?w:0),y=y0+g*dy+(sa>.9?0:w);if(!h)dot(x,y);else for(const s of[-1,1])dot(x+s*h*.6*Math.abs(sa),y+s*h*.6*Math.abs(ca))}return L}
// ---- one drawing of it all
/* laid over what is there: a colour over anything, a line only where there was nothing, so where two parts meet neither keeps its edge */
function snakeLay(C,L){for(const[x,y,m,s,ln]of L){const k=(x+4096)*8192+y+4096,o=C.get(k);if(ln&&o&&!o[4])continue;C.set(k,[x,y,m,s,ln])}}
/* a grid's cells about its foot, (0, 0) the ground under its middle; ln: part of the line round the outside */
function snakeCells(G,ox,oy,mir,ren){const{M,S,W:w,H:h}=G,L=[],bl=(x,y)=>x<0||y<0||x>=w||y>=h||!M[x+y*w];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const m=M[x+y*w];if(!m)continue;const ln=m==='K'&&(bl(x-1,y)||bl(x+1,y)||bl(x,y-1)||bl(x,y+1));L.push([(mir?w-1-x:x)-ox,y-oy,m==='b'&&ren||m,S[x+y*w],ln])}return L}
/* a cobra's hood, spread below the head at height z while it is reared: its pale barred front, or the mark on its back */
function snakeHood(S,v,mir,z,P){/* down the line of the neck */const nx=y=>{for(let i=1;i<P.length&&P[i][1]>P[i-1][1];i++)if(P[i][1]>=y)return P[i-1][0]+(P[i][0]-P[i-1][0])*clamp((y-P[i-1][1])/(P[i][1]-P[i-1][1]||1),0,1);return 0};const ca=Math.cos(PM_ANG[v]),sa=Math.sin(PM_ANG[v]),Hh=S.w*2.1,Hw=S.w*1.3,R=Math.max(Math.hypot(Hw*sa,S.w*.6*ca),S.w*.98)/* never edge on: from the side it still stands out behind and before the neck */,n=sa>-.3?Math.round(z-S.w*.35)/* its pale front runs on down to the ground */:Math.round(Math.min(Hh,z-S.w*.7)),nw=S.w*.36,L=[],on=(x,i)=>i>=0&&i<n&&Math.abs(x+.5)<=Math.max(nw,i<Hh?R*Math.pow(Math.sin(Math.min(1,.1+Math.pow((i+.5)/Hh,.75))*Math.PI),.6):0)*Math.sqrt(1-Math.max(0,1-(n-i-.5)/nw)**2)/* round at its foot */,mid=ca*R*.35;
  for(let i=-1;i<=n;i++)for(let x=-Math.ceil(R)-1;x<=Math.ceil(R)+1;x++){const Y0=-Math.round(z)+i,X0=(mir?-1-x:x)+Math.round(nx(Y0));if(!on(x,i)){if(on(x-1,i)||on(x+1,i)||on(x,i-1)||on(x,i+1))L.push([X0,Y0,'K',0,true]);continue}
    const q=(x+.5-mid*(i<Hh?1:.4))/R,f=i/Hh;let m='sk',s=Math.abs((x+.5)/R)>.8||f>.8&&f<1?1:2;if(Math.abs(sa)<.3&&(x+.5)/R>(f<.8?.42:.2)||sa>.3&&Math.abs(q)<(f<.7?.42:.26)){m='y';s=i%Math.max(3,Math.round(S.w/4))===0?1:2}else if(sa<-.3){const d=Math.hypot(Math.abs((x+.5)/R)-.36,(f-.34)*Hh/R);if(d<.24&&d>.09||Math.abs((x+.5)/R)<.2&&Math.abs(f-.46)<.05)m='y'}L.push([X0,Y0,m,s,false])}return L}
/* head: its grid (v 0-4, mir), rows of it under the ground foot, held up by z; P the points of the body about the ground under the head, those from 0 to i1 drawn */
function snakeWhole(sp,d,S,G,v,mir,foot,z,P,i1,hood,tg=0){const tn=snakeTongueCells(sp,d,v,mir,z,tg);const C=new Map(),N=snakeGrid(S,P,0,i1),nk=snakeCells(N,N.x,N.y,false,'sk'),hd=snakeCells(G,mir?G.W-1-(G.W>>1):G.W>>1,G.H-1-foot+z,mir),hz=z+(sp.hz||G.H*.5),ho=hood?snakeHood(S,v,mir,hz,P):[];
  for(const L of v<3?[nk,ho,hd,tn]:[tn,hd,nk,ho])snakeLay(C,L);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of C.values()){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const Wd=x1-x0+1,Hd=y1-y0+1,M=new Array(Wd*Hd).fill(''),T=new Uint8Array(Wd*Hd);for(const[x,y,m,s]of C.values()){M[x-x0+(y-y0)*Wd]=m;T[x-x0+(y-y0)*Wd]=s}
  let r=sp.wR;if(!r||r.of!==G.ramp){r=sp.wR={of:G.ramp,R:{...G.ramp,sk:snakeRamp(sp,d).b,y:SNH_Y}}}return{M,S:T,W:Wd,H:Hd,ramp:r.R,x:-x0,y:-y0}}
