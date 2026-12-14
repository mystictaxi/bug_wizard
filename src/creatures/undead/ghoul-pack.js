/* Packs: the dead that are after you come as a loose crowd, not single file. Every quarter second the chasing ghouls that stand near one
   another are grouped; each group spreads round the side it comes from: the nearest holds the middle, those behind take the places either
   side of it, each the free one nearest where it already is, and each aims for its own point on a ring round you that closes in as it nears,
   so they come on abreast and close round you. The one out in front holds back for the rest; one with a packmate right ahead of it steps
   aside instead of walking on its heels. Alone, a ghoul follows the shared way to you (steerS), and so does one with a wall between it and
   its place (bent toward it where the next step allows). */
const GPACK={off:0/* 1: the old single file, to compare */,T:.25/* s between regroupings */,LINK:6/* tiles: this near another chaser, they are one pack */,SEE:16,STEP:.3/* rad between neighbours on the ring */,
  MAXA:.85/* rad: the pack's widest spread either side */,RING:.55/* of its distance: the ring it aims for */,RMIN:.9,LEAD:.22/* slows per tile ahead of the pack */,SLOWMIN:.55,CLOSE:3.4/* nearer than this, no holding back */,AHEAD:1.7,SIDE:.9};
function ghoulPackChaser(g){return g.st==='walk'&&!g.studio&&!g.eaten&&!ghoulHolds(g)}
function ghoulPackTick(dt){if(GPACK.off){for(const g of ghouls)g.pk=null;return}if((GPACK.tm=(GPACK.tm||0)-dt)>0)return;GPACK.tm=GPACK.T;
  const C=[];for(const g of ghouls){g.pk=null;if(!ghoulPackChaser(g))continue;const d=Math.hypot(P.x-g.x,P.y-g.y);if(d<GPACK.SEE&&d>.8)C.push(g)}
  const n=C.length;if(n<2)return;const gid=C.map((_,i)=>i),root=i=>{while(gid[i]!==i)i=gid[i]=gid[gid[i]];return i};
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.hypot(C[i].x-C[j].x,C[i].y-C[j].y)<GPACK.LINK)gid[root(i)]=root(j);
  const G=new Map();for(let i=0;i<n;i++){const r=root(i);(G.get(r)||G.set(r,[]).get(r)).push(C[i])}
  for(const M of G.values()){const m=M.length;if(m<2)continue;let cx=0,cy=0,dm=0;for(const g of M){cx+=g.x;cy+=g.y;dm+=Math.hypot(P.x-g.x,P.y-g.y)}cx/=m;cy/=m;dm/=m;
    const a0=Math.atan2(cy-P.y,cx-P.x),st=Math.min(GPACK.STEP,2*GPACK.MAXA/(m-1)),free=[];for(let i=0;i<m;i++)free.push((i-(m-1)/2)*st);
    /* the nearest takes the middle place, those behind it the places either side, each the free one nearest where it already is: a wedge that fills out, never a file */
    M.sort((p,q)=>Math.hypot(P.x-p.x,P.y-p.y)-Math.hypot(P.x-q.x,P.y-q.y));
    for(const g of M){const d=Math.hypot(P.x-g.x,P.y-g.y);let la=Math.atan2(g.y-P.y,g.x-P.x)-a0;la-=Math.round(la/6.283)*6.283;
      let bi=0;for(let i=1;i<free.length;i++)if(Math.abs(free[i]-la)<Math.abs(free[bi]-la))bi=i;const off=free.splice(bi,1)[0];
      g.pk={a:a0+off,r:Math.max(GPACK.RMIN,d*GPACK.RING),slow:d<GPACK.CLOSE?1:Math.max(GPACK.SLOWMIN,1-Math.max(0,dm-d)*GPACK.LEAD)}}}}
/* a straight walk with nothing in the way but furniture it can lean on */
function ghoulWalkClr(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/.3);for(let q=1;q<=n;q++){const x=x0+(x1-x0)*q/n,y=y0+(y1-y0)*q/n,i=Math.floor(x),j=Math.floor(y);
  if(i<0||j<0||i>=W||j>=H)return false;const k=i+j*W;if(solid[k]&&!shovable(k)&&!(bodyAt&&bodyAt[k]>=0))return false}return true}
/* the way a chasing ghoul heads: to its own place round you if it has one and can walk there, else the shared way to you */
function ghoulPackSteer(g){const pk=g.pk;let s=null;
  if(pk){const tx=P.x+Math.cos(pk.a)*pk.r,ty=P.y+Math.sin(pk.a)*pk.r;if(Math.hypot(tx-g.x,ty-g.y)>.3){const[ux,uy]=dirTo(g.x,g.y,tx,ty);
    if(ghoulWalkClr(g.x,g.y,tx,ty))s=[ux,uy];else{/* a pillar or such between: the shared way, bent toward its place where the next step allows */const[fx,fy]=steerS(g.x,g.y,P.x,P.y),bx=fx+ux*.8,by=fy+uy*.8,bl=Math.hypot(bx,by)||1;
      if(bx*fx+by*fy>0&&ghoulWalkClr(g.x,g.y,g.x+bx/bl*.7,g.y+by/bl*.7))s=[bx/bl,by/bl]}}}
  if(!s)s=steerS(g.x,g.y,P.x,P.y);const[hx,hy]=s;let sx=hx,sy=hy;
  /* a packmate right ahead: step aside (to the side it is already a little off to) rather than walk on its heels */
  for(const o of ghouls){if(o===g||o.st==='sunk'||o.st==='wait'||o.st==='die'||o.st==='rise')continue;const dx=o.x-g.x,dy=o.y-g.y,e=Math.hypot(dx,dy);if(e>GPACK.AHEAD||e<.01)continue;
    const fw=(dx*hx+dy*hy)/e;if(fw<.8)continue;const sd=dx*-hy+dy*hx/* >0: it is off to our left */,w=GPACK.SIDE*(1-e/GPACK.AHEAD)*(fw-.8)/.2,k=sd>0?-1:1;sx+=-hy*k*w;sy+=hx*k*w}
  const l=Math.hypot(sx,sy)||1;return[sx/l,sy/l]}
