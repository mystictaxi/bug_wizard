// THE BOG (test map; design bible: Region layout, the Bog). Runs as the forest's builder with gard.crag set (the map flag kept its old name):
// flat open peat, lots of pools scummed with algae, a plank boardwalk winding up through it to Worb's hut, soft mud round the pools and in
// flats off the boardwalk. Stand in the soft mud and you sink: slower, then stuck, then under. Wiggle (left, right, left...) to pull free.
// The wading boots stop the sinking (BOOTS: Worb gives them at his hut; #boots starts with them). The mud keeps your foot tracks.
let BOOTS=/(^|[#&])boots\b/.test(location.hash)?1:0;
const BOG_ARENA=9;const BOG_TWR_GAP=18/* the walk's end to the tower's middle, less TWR_R: six planks of mud to lay (the dragonfly drops on you all the while) */;/* the snapping turtle's ring of boards, its radius in tiles */const BOG_SEED=20261212;/* the bog's fixed layout */const BOG_WADE=1.2;const BOG_WIG_T=12;/* seconds of wiggling you have in you before the mud wins *//* tiles you can wade into a pool before it is too deep (the big pond: CRG_WADE) */
// ---- the layout, before the ponds: no ledges; Worb's hut on firm peat beside the boardwalk at the middle; a few gaps in the boardwalk
// where you cross the mud on foot
/* the boards run only in the player's 8 facings, so a plank he lays lines up with them: from p to q in straight and 45-degree runs
   (an odd angle becomes a straight run, the diagonal, then the rest of the straight run); the points after p */
function bogOct(p,q){const dx=q[0]-p[0],dy=q[1]-p[1],ax=Math.abs(dx),ay=Math.abs(dy),e=1e-6;if(ax<e||ay<e||Math.abs(ax-ay)<e)return[q];
  const m=Math.min(ax,ay),sx=Math.sign(dx),sy=Math.sign(dy),rx=ax>ay?(ax-m)*sx:0,ry=ay>ax?(ay-m)*sy:0,h=Math.abs(rx+ry)>=2?Math.round(Math.abs(rx+ry)/2)*Math.sign(rx+ry):0,hx=rx?h:0,hy=ry?h:0;
  const out=[];if(hx||hy)out.push([p[0]+hx,p[1]+hy]);out.push([p[0]+hx+m*sx,p[1]+hy+m*sy]);out.push(q);return out}
/* the other ways to run from p to q in the 8 facings: the diagonal first, or the straight first */
function bogOct2(p,q,mode){const dx=q[0]-p[0],dy=q[1]-p[1],ax=Math.abs(dx),ay=Math.abs(dy),m=Math.min(ax,ay),sx=Math.sign(dx),sy=Math.sign(dy);if(mode===0)return bogOct(p,q);
  const D=[m*sx,m*sy];if(ax<1e-6||ay<1e-6||Math.abs(ax-ay)<1e-6)return[q];return mode===1?[[p[0]+D[0],p[1]+D[1]],q]:[[q[0]-D[0],q[1]-D[1]],q]}
/* a walk of boards up to a hut's door: square on to the door for its last few tiles, and never under or across a hut on the way */
function bogHutSpur(P0,door,out,huts){const A=[door[0],door[1]+out],hit=pts=>{let n=0,p=P0;for(const q of pts){for(let t=0;t<=1;t+=.05){const x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;for(const R of huts)if(x>R.x-1&&x<R.x+R.w+1&&y>R.y-1&&y<R.y+R.d+1)n++}p=q}return n};
  const C=[];for(const mid of[null,[P0[0],A[1]],[A[0],P0[1]]])for(let m=0;m<3;m++)for(let m2=0;m2<3;m2++){if(!mid&&m2)continue;const pts=mid?[...bogOct2(P0,mid,m),...bogOct2(mid,A,m2)]:bogOct2(P0,A,m);C.push([hit(pts)*100+pts.length,pts])}
  C.sort((a,b)=>a[0]-b[0]);return[...C[0][1],door]}
function bogLayout(G,rx,ry,rw,rh,rn,mark){LDG={E:new Uint8Array(N),F:new Uint8Array(N),FH:new Uint8Array(N),RP:new Uint8Array(N),runs:[],ramps:[]};
  /* Worb's hut is out on its own in the bottom left, far into the mud with no boards to it (you wade there once you have the boots);
     the old tower stands in the bottom right, and the boardwalk winds down from the way in to where it gives out short of its moat */
  const hx=rx+10,hy=ry+rh-14;G.isle={x:hx+3,y0:hy-3,x0:hx,x1:hx+6,yb:hy};mark(hx-3,hy-9,14,14,0);const H=G.isle;
  const RT0=TWR_R+BOG_TWR_GAP,TX=rx+rw-24,TY=ry+rh-24,ea=Math.atan2(L1.start[1]+30-TY,L1.start[0]-TX),EX=TX+Math.cos(ea)*RT0,EY=TY+Math.sin(ea)*RT0/* the walk's end, on the side toward the way in */;
  const bw=G.bw=[],sn=v=>Math.floor(v)+.5,GM=G.bwGap=new Uint8Array(N),gp=bogMudLay.gaps=[],j=d=>(rn()-.5)*2*d;
  /* the main walk: through a few turning points, each leg cut into straight runs of 6-8 tiles that meet at an angle */
  const WP=[[L1.start[0],L1.start[1]+1],[rx+rw*.2+j(4),ry+rh*.25+j(3)],[rx+rw*.5+j(5),ry+rh*.35+j(3)],[rx+rw*.3+j(4),ry+rh*.52+j(3)],[(rx+rw*.3+EX)/2+j(3),(ry+rh*.52+EY)/2+j(3)],[EX,EY]];
  const main=[[sn(WP[0][0]),sn(WP[0][1])]];for(let i=1;i<WP.length;i++){const[a,b]=WP[i-1],[c,d]=WP[i],L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/7));for(let q=1;q<=n;q++){const f=q/n,e=q<n?1.4:0;main.push([sn(a+(c-a)*f+j(e)),sn(b+(d-b)*f+j(e))])}}
  G.bwMain=main;for(let i=1;i<main.length;i++)bw.push([...main[i-1],...main[i],0]);
  /* three abandoned huts beside the walk on the way to Worb, fallen half in, the roofs mostly gone (you walk in without the view going dark);
     mana and a boost inside each, spare planks in the middle one. A short spur of boards to the doorway in the wall that faces the walk */
  G.ruins=[];for(const[f,pl]of[[.3,0],[.58,1],[.8,0]]){const i=Math.max(1,Math.min(main.length-2,Math.round(f*(main.length-1)))),A=main[i-1],B=main[i+1],P0=main[i];let ux=B[0]-A[0],uy=B[1]-A[1];const ul=Math.hypot(ux,uy)||1;ux/=ul;uy/=ul;
    for(const sd of[1,-1]){const cx=P0[0]-uy*sd*7.5,cy=P0[1]+ux*sd*7.5,w=7,d=5,x0=Math.round(cx-w/2),y0=Math.round(cy-d/2);
      if(x0<rx+4||y0<ry+5||x0+w>rx+rw-4||y0+d>ry+rh-6||Math.hypot(cx-H.x,cy-hy)<22||Math.hypot(cx-TX,cy-TY)<RT0+5||Math.hypot(cx-L1.start[0],cy-L1.start[1])<10||G.ruins.some(R=>Math.hypot(R.x-x0,R.y-y0)<12))continue;
      if(main.some(m=>m[0]>x0-2&&m[0]<x0+w+2&&m[1]>y0-2&&m[1]<y0+d+2))continue;/* clear of the walk itself */
      const north=P0[1]<y0+d/2,dx=x0+3.5,dy=north?y0-.4:y0+d+.3;/* the boards stop on the doorstep: the hut's own floor is inside */{let pp=P0;for(const q of bogHutSpur(P0,[dx,dy],north?-3.1:3.2,[...G.ruins,{x:x0,y:y0,w,d}])){bw.push([pp[0],pp[1],q[0],q[1],2]);pp=q}}mark(x0-2,y0-2,w+4,d+4,0);G.ruins.push({x:x0,y:y0,w,d,north,pl,v:G.ruins.length});break}}
  /* a few breaks in the walk, crossed on foot through the mud */
  for(const[f,R]of[[.22,1.6],[.45,3.2],[.68,2.4],[.86,3.6]]){/* some short, some long enough that you're sinking before you reach the next plank */const P0=main[Math.round(f*(main.length-1))];for(let y=Math.floor(P0[1]-R);y<=P0[1]+R;y++)for(let x=Math.floor(P0[0]-R);x<=P0[0]+R;x++)if(Math.hypot(x+.5-P0[0],y+.5-P0[1])<=R+.3)GM[x+y*W]=1;gp.push({x:P0[0],y:P0[1],r:R});const M=Math.ceil(R)+2;mark(Math.floor(P0[0])-M,Math.floor(P0[1])-M,2*M+1,2*M+1,0)/* no pool in a break */}
  /* branches off the walk, out over the pools to the bog's far sides */
  for(const f of[.12,.38,.5,.75,.88]){const P0=main[Math.round(f*(main.length-1))],sd=P0[0]<rx+rw/2?1:-1,ex=sd>0?rx+rw-5:rx+5;if(Math.abs(ex-P0[0])<14)continue;let[x,y]=P0,a=0;const y0=y;
    for(let n=0;n<8;n++){const L=5+Math.floor(rn()*4);a=Math.max(-.55,Math.min(.55,a*.3+(rn()-.5)*1.2));let x2=x+sd*L*Math.cos(a),y2=Math.max(Math.max(ry+5,y0-5),Math.min(Math.min(ry+rh-6,y0+5),y+L*Math.sin(a)));
      const end=sd>0?x2>=ex:x2<=ex;if(end)x2=ex;x2=sn(x2);y2=sn(y2);if(Math.hypot(x2-H.x,y2-hy)<22||Math.hypot(x2-TX,y2-TY)<RT0+3)break;/* no boards near Worb's hut, none into the tower's mud */if(G.ruins.some(R=>{for(let q=0;q<=10;q++){const px=x+(x2-x)*q/10,py=y+(y2-y)*q/10;if(px>R.x-2.5&&px<R.x+R.w+2.5&&py>R.y-2.5&&py<R.y+R.d+2.5)return true}return false}))break;/* never through a hut */bw.push([x,y,x2,y2,1]);x=x2;y=y2;if(end)break}}
  /* the snapping turtle's ground: a flat of mud with a ring of boards right round it (somewhere to run to, always) and a short walk in from the
     nearest point of the main walk; far from the way in, Worb and the huts. Nothing else is set down inside it */
  {const R=BOG_ARENA,RT=RT0;let m=null,md=1e9;for(const P0 of main){const dd=Math.hypot(P0[0]-TX,P0[1]-TY);if(dd<md){md=dd;m=P0}}const A=[TX,TY,m];
    if(A){/* the old tower's flat (the bog's boss): a short walk in from the main walk that gives out well short of the tower; you lay planks the rest of the way */
      const[x,y,m]=A;for(let i=0;i<12;i++)rn();/* (the draws the turtle's ring took, so what's laid after stays put) */
      const dx=m[0]-x,dy=m[1]-y,dl=Math.hypot(dx,dy)||1,ux=dx/dl,uy=dy/dl,stop=TWR_R+BOG_TWR_GAP,sx=x+ux*stop,sy=y+uy*stop;
      if(dl>stop+1)bw.push([m[0],m[1],sx,sy,3]);G.arena={x,y,r:R,stones:[],tower:1,end:dl>stop+1?[sx,sy]:[m[0],m[1]]};mark(Math.floor(x-RT+1),Math.floor(y-RT+1),Math.ceil(2*RT-2),Math.ceil(2*RT-2),0)/* no pools in its flat to wade across */}}
  /* every run turned to the 8 facings, its ends where they were (so the walk, its turns, the huts' spurs and the ring keep their places) */
  {const S=bw.splice(0);for(const[a,b,c,d,k]of S){let p=[a,b];for(const q of bogOct(p,[c,d])){bw.push([p[0],p[1],q[0],q[1],k]);p=q}}}
  /* the tiles the boards cover: walkable, over the water too (bogDeep lets you stand there) */
  const BT=G.bwT=new Uint8Array(N);for(const[a,b,c,d]of bw){const dx=c-a,dy=d-b,L2=dx*dx+dy*dy||1;for(let y=Math.floor(Math.min(b,d))-1;y<=Math.max(b,d)+1;y++)for(let x=Math.floor(Math.min(a,c))-1;x<=Math.max(a,c)+1;x++){if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;
    const k=x+y*W,t=Math.max(0,Math.min(1,((x+.5-a)*dx+(y+.5-b)*dy)/L2));if(GM[k]||Math.hypot(x+.5-a-dx*t,y+.5-b-dy*t)>1.05)continue;BT[k]=1;G.path[k]=1}}}
// pools set down on the boardwalk's line, so it runs out over the water (after the other pools; kept a narrow strip apart from them)
function bogBoardPools(G,rn){const[rx,ry,rw,rh]=G.rect,S=(G.bw||[]).filter(s=>s[4]!==2&&s[4]!==3);let made=0;if(!S.length)return;
  for(let tr=0;tr<600&&made<11;tr++){const s=S[Math.floor(rn()*S.length)],L=Math.hypot(s[2]-s[0],s[3]-s[1])||1,f=.25+rn()*.5,r=3+rn()*2.2,o=(rn()-.5)*r*.9,x=s[0]+(s[2]-s[0])*f-(s[3]-s[1])/L*o,y=s[1]+(s[3]-s[1])*f+(s[2]-s[0])/L*o;
    if(x-r-2<rx||x+r+2>rx+rw||y-r-3<ry||y+r+4>ry+rh)continue;
    if(G.isle&&Math.hypot(x-G.isle.x,y-G.isle.yb)<r+7||Math.hypot(x-L1.start[0],y-L1.start[1])<r+6||(bogMudLay.gaps||[]).some(g=>Math.hypot(g.x-x,g.y-y)<r+3))continue;
    if(G.pools.some(Q=>Math.hypot((Q.x-x)/(Q.sx||1),Q.y-y)<.9*(Q.r*(Q.sx||1)+r)+1.2))continue;G.pools.push({x,y,r,bw:1});made++}}
// the tower's moat: one round pool of the toxic scummed water from the walk's end right round the tower, its foot an island of fallen
// stone (no wading out to it: the planks or nothing). Pushed last, after the other pools
const BOG_ISLE=1.5/* the island: the tower's footprint and this many tiles round it */,BOG_MOATTOX=.3/* seconds between hits in the moat */;
function bogMoat(G){const A=G.arena;if(!A||!A.tower)return;const T=towerOf(A);G.moat={x:A.x,y:A.y,r:(TWR_R+BOG_TWR_GAP-.6)*1.15,sx:1/1.15/* round on the ground (gPondD squashes y by 1.15) */,wob:.3,moat:1,hole:(x,y)=>towerIn(T,x,y,-BOG_ISLE)};G.pools.push(G.moat)}
// soft mud: the boardwalk's gaps, and wide flats off it (too wide to cross without the boots: the shortcuts). Painted before the water
function bogMudLay(G,rn,blob){const[rx,ry,rw,rh]=G.rect;if(G.arena){const A=G.arena;blob(A.x,A.y,A.tower?TWR_R+BOG_TWR_GAP+.5:A.r+.6,'mud',(rn()*999)|0,k=>!G.path[k])}/* the turtle's flat, up to its ring of boards */for(const g of bogMudLay.gaps||[])blob(g.x,g.y,(g.r||1.5)+1,'mud',(rn()*999)|0,k=>!G.path[k]);
  for(let q=0,tr=0;q<9&&tr<900;tr++){const r=4+rn()*4,x=rx+r+3+rn()*(rw-2*r-6),y=ry+r+3+rn()*(rh-2*r-8);let ok=1;
    for(let b=-r-2;b<=r+2&&ok;b++)for(let a=-r-2;a<=r+2;a++){const k=Math.floor(x+a)+Math.floor(y+b)*W;if(G.path[k]||solid[k])ok=0}if(!ok||G.isle&&Math.hypot(x-G.isle.x,y-G.isle.y0)<r+7||Math.hypot(x-L1.start[0],y-L1.start[1])<r+6)continue;
    blob(x,y,r,'mud',(rn()*999)|0,k=>!solid[k]&&!G.path[k]);q++}
  const mi=2+FLOORK.indexOf('mud'),F=bogMudLay.flat=new Uint8Array(N);for(let k=0;k<N;k++)if(flOv[k]===mi)F[k]=1}/* the mud laid here, kept apart from the pools' rims */
// the pools are too deep to wade past a tile or so: a smooth hold line in from each shore (the big pond's further out)
// on the boards: within reach of a board's middle line (not where it is broken), so you can walk the full plank at any angle
function bogOnBoard(x,y){const G=gard,B=G&&G.bw;if(!B)return false;if(bogOnLP(x,y))return true;const k=Math.floor(x)+Math.floor(y)*W;if(G.bwGap&&G.bwGap[k])return false;/* on the planks themselves: within reach of a board's line, not anywhere on a tile it crosses */
  for(const[a,b,c,d]of B){const dx=c-a,dy=d-b,L2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/L2));if(Math.hypot(x-a-dx*t,y-b-dy*t)<BOG_FOOT)return true}return false}
const BOG_FOOT=.72;/* how far from a board's middle line you still stand on it (the two planks are about a tile across) */
function bogDeepQ(x,y){const G=gard;if(bogOnBoard(x,y))return null/* on the boards */;for(const Q of G.pools){const D=gPondD(Q,x,y);if(D>=1||D<1e-4)continue;const L=Math.hypot(x-Q.x,y-Q.y)/D;if(D<1-(Q===G.lake?CRG_WADE:BOG_WADE)/L)return Q}return null}
/* over a pool the boards are raised like a ledge: you only drop off them by pushing against the edge a moment (BOG_HOP s), and from the
   water you can't climb back up; wade to the shore and get on where the walk meets land. The deep water is slow going */
const BOG_HOP=LDG_PUSH,BOG_DROP=.32,BOG_DEEPV=.5;/* push as long as at a ledge's lip */
function bogOverW(x,y){const G=gard;for(const Q of G.pools)if(gPondD(Q,x,y)<1)return true;return false}
function bogDeep(o,dt){const G=gard;if(!G||!G.crag)return;const ox=o.bdX,oy=o.bdY;let edge=0;
  const ok=(x,y)=>{const nb=bogOnBoard(x,y),ob=bogOnBoard(ox,oy);
    if(ob&&!nb&&(bogOverW(x,y)||bogOverW(ox,oy)||bogOverW(x+(x-ox)/(Math.hypot(x-ox,y-oy)||1)*.6,y+(y-oy)/(Math.hypot(x-ox,y-oy)||1)*.6))){/* (and a sliver of bank between the boards and the water doesn't count) */if(o.hopOK)return true;edge=1;return false}/* off the raised boards: only with a push */
    if(!ob&&nb&&bogOverW(ox,oy))return false;/* up onto them out of the water: no */
    return true};
  if(ox!=null&&Math.hypot(o.x-ox,o.y-oy)<1.5&&!ok(o.x,o.y)){const tx=o.x,ty=o.y;if(ok(tx,oy))o.y=oy;else if(ok(ox,ty))o.x=ox;else{o.x=ox;o.y=oy}
    if(edge&&o===P&&Math.hypot(P.inx||0,P.iny||0)>.4){const ix=P.inx,iy=P.iny;P.hopT=(P.hopT||0)+(dt||1/60);P.vx=P.vy=0;
      if(Math.random()<(dt||1/60)*8)parts.push({x:P.x+ix*.4+rnd(-.2,.2),y:P.y+iy*.3+.3,vx:rnd(-.2,.2),vy:rnd(.5,1),life:rnd(.25,.4),c:'#3a2a20',s:rnd(.04,.07)});/* grit off the boards' edge while you lean */
      if(P.hopT>=BOG_HOP){/* over the edge: a hop out and down into the water, like off a ledge */let lx=tx+ix*.45,ly=ty+iy*.45;if(isSolid(Math.floor(lx),Math.floor(ly))||bogOnBoard(lx,ly)){lx=tx;ly=ty}
        o.hopOK=1;P.hopT=0;P.drop={x0:P.x,y0:P.y,dx:lx-P.x,y1:ly,t:0,T:BOG_DROP,h:1,bog:1};P.hop=P.hopT=BOG_DROP;sfx('whoosh')}}}
  else if(o===P&&!edge)P.hopT=Math.max(0,(P.hopT||0)-(dt||1/60)*2);
  if(o.hopOK&&!bogOnBoard(o.x,o.y))o.hopOK=0;
  if(ox!=null&&bogDeepQ(o.x,o.y)&&Math.hypot(o.x-ox,o.y-oy)<1.5){o.x=ox+(o.x-ox)*BOG_DEEPV;o.y=oy+(o.y-oy)*BOG_DEEPV}/* the deep: you wade it slowly (it never shuts you in) */
  o.bdX=o.x;o.bdY=o.y}
// the turtle coming up under the ring: the boards round (x,y) smashed (only the ring's: the stones and the rest of the walk hold)
function bogBreakBoards(x,y,r){const G=gard;if(!G||!G.bw||!G.arena)return 0;const A=G.arena;let n=0;for(let b=-Math.ceil(r);b<=r;b++)for(let a=-Math.ceil(r);a<=r;a++){const tx=Math.floor(x)+a,ty=Math.floor(y)+b,k=tx+ty*W;if(k<0||k>=N||Math.hypot(tx+.5-x,ty+.5-y)>r)continue;
    if(Math.abs(Math.hypot(tx+.5-A.x,ty+.5-A.y)-A.r)>1.6||A.stones.some(q=>Math.hypot(tx+.5-q[0],ty+.5-q[1])<1.6)||G.bwGap[k])continue;G.bwGap[k]=1;if(G.bwT)G.bwT[k]=0;G.path[k]=0;n++}
  if(n){G.bwA=undefined;for(let q=0;q<26;q++)debris.push({x:x+rnd(-1.5,1.5),y:y+rnd(-1,1),z:rnd(0,1),vx:rnd(-3,3),vy:rnd(-3,1),vz:rnd(2,6),spin:rnd(0,6),vs:rnd(-9,9),s:rnd(.06,.16),c:['#3f2b23','#513929','#24120e'][q%3],life:rnd(1,2)})}return n}
// soft ground: in the bog everything off the boards sinks you, but the few firm spots (G.firm) and the water
function bogTowerMud(x,y){const A=gard&&gard.arena;return!!(A&&A.tower&&Math.hypot(x-A.x,y-A.y)<TWR_R+BOG_TWR_GAP)}
function bogSoft(k){const G=gard;return!!(G&&G.crag&&k>=0&&k<N&&!G.path[k]&&!(G.wet&&G.wet[k])&&!(G.firm&&G.firm[k])&&!solid[k])}
// ---- sinking: in the soft mud you sink, slowing as you go; past halfway you're stuck and only wiggling pulls you up; all the
// way under and you die. Back on firm ground (or the boards) you rise out. The boots stop it.
function bogMud(dt){const G=gard;if(!G||!G.crag||P.fly||P.drop||state!=='play')return;bogPrints(0);bogLPTick(dt);bogDeep(P,dt);
  const k=Math.floor(P.x)+Math.floor(P.y+.2)*W,inM=bogSoft(k)&&!P.onShell&&!bogOnLP(P.x,P.y)/* up on the snapper's shell */,mv=Math.hypot(P.vx,P.vy);
  if(G.wet&&!G.wet[k]&&!G.path[k]&&mv>.5){P.fpD=(P.fpD||0)+mv*dt;if(P.fpD>.42){P.fpD=0;P.fpS=-(P.fpS||1);const a=Math.atan2(P.vy,P.vx);bogStep(P.x-Math.sin(a)*.1*P.fpS,P.y+.2+Math.cos(a)*.08*P.fpS,Math.abs(P.vx)>Math.abs(P.vy),inM)}}
  if(BOOTS||!inM){P.stk=0;P.wgE=0;if(P.sink){P.sink=Math.max(0,P.sink-dt*.7);if(!P.sink)P.wgS=0}return}
  const was=P.sink||0,dpm=bogTowerMud(P.x,P.y)/* the deep mud round the old tower: no wading out to it, planks or nothing */;P.sink=Math.min(1,was+dt*(dpm?3.2:1)*(was>.7?.45/* up to the neck: it takes you fast */:P.stk?.12:mv>.5?.14:.22));
  /* stuck once you're past halfway, and you stay stuck until wiggling (left, right, left ...) has pulled you well up again (below .25);
     each wiggle only gains a little against the pull, so crossing the mud is slow and you have to keep at it */
  if(P.sink>.55&&!P.stk){P.stk=1;sfx('stuck');shake=Math.max(shake,.12)}if(P.stk&&P.sink<.25)P.stk=0;
  if(P.stk){P.wgE=(P.wgE||0)+dt;/* wiggling tires you: each wiggle pulls less, and after BOG_WIG_T s stuck in this stretch of mud nothing helps */P.x-=P.vx*dt;P.y-=P.vy*dt;const s=Math.abs(P.inx)>.5?Math.sign(P.inx):0;if(s&&s!==P.wgS){if(P.wgS)P.sink=Math.max(.1,P.sink-(dpm?.012:.045)*Math.max(0,1-P.wgE/BOG_WIG_T));P.wgS=s;burst(P.x+s*.3,P.y+.2,2,'#2a1c14',2)}}
  else{const sl=Math.min(.85,.35+P.sink*1.1);P.x-=P.vx*dt*sl;P.y-=P.vy*dt*sl}/* wading the mud: slow from the first step, slower as you go down */
  if(P.sink>=1&&P.hp>0){P.hp=0;gameOver()}}
// the ground pass: foot tracks, the boardwalk, and the peat's umber mask
function bogGround(i0,i1,j0,j1){const G=gard;if(!G.crag)return;const u=Math.max(1,Math.round(TS/16));
  gDrawBoard(i0,i1,j0,j1,bogMudArt(),1);/* the mud, lit like the ground (black out of the light) */
  if(G.fpA){const A=G.fpA,sx=Math.max(0,(i0-1)*16),sy=Math.max(0,(j0-1)*16),w=Math.min(A.W0-sx,(i1-i0+3)*16),h=Math.min(A.H0-sy,(j1-j0+4)*16);if(w>0&&h>0){ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(A.c,sx,sy,w,h,Math.round(X(sx/16)),Math.round(Y(sy/16)),w*u,h*u);ctx.restore()}}/* the tracks: wet prints holding a little sky */
  gDrawBoard(i0,i1,j0,j1);bogLPDraw(i0,i1,j0,j1);bogGroundMask(i0,i1,j0,j1);
  /* the mud and the tracks are cut out of the peat's umber mask, so the palette keeps them black and wet-blue instead of turning them peat brown */
  if(NESA&&FMK){const f=FMK.g;f.save();f.setTransform(ctx.getTransform());f.imageSmoothingEnabled=false;f.globalCompositeOperation='destination-out';for(const A of[]){if(!A)continue;const sx=Math.max(0,(i0-1)*16),sy=Math.max(0,(j0-1)*16),w=Math.min(A.W0-sx,(i1-i0+3)*16),h=Math.min(A.H0-sy,(j1-j0+4)*16);if(w>0&&h>0)f.drawImage(A.c,sx,sy,w,h,Math.round(X(sx/16)),Math.round(Y(sy/16)),w*u,h*u)}f.restore()}}
// the soft mud, baked once for the whole map: wet black ooze with a blue sheen where it catches the sky, its edge dithered into the peat
// (the tiles' mud share eased across each tile, so it never ends on a tile's square edge)
// a foot track pressed into the peat or the mud, stamped once into a map-sized layer (kept for good): a black print, in the mud a wet
// rim of sky caught along its edge
const BOG_FP=[14,24];/* a track softens after 14 s and is gone after 24 s */
function bogStep(x,y,v,m){const G=gard;(G.fps||(G.fps=[])).push({px:Math.round(x*16),py:Math.round(y*16),v,m,dir:v?(P.vx>0?1:-1):(P.vy>0?1:-1),t:t,s:0});if(G.fps.length>400)G.fps.shift();bogPrints(1)}
// the tracks layer: redrawn whenever a print is added, softens or fills back in
function bogPrints(add){const G=gard,F=G.fps;if(!F)return;let ch=add?1:0;for(let q=F.length-1;q>=0;q--){const a=t-F[q].t;if(a>BOG_FP[1]){F.splice(q,1);ch=1}else if(a>BOG_FP[0]&&!F[q].s){F[q].s=1;ch=1}}if(!ch)return;
  let A=G.fpA;if(!A){const c=document.createElement('canvas');c.width=W*16;c.height=H*16;A=G.fpA={c,x0:0,y0:0,W0:c.width,H0:c.height}}const g=A.c.getContext('2d');
  if(!add||F.some(R=>R.s&&!R.d)){g.clearRect(0,0,A.W0,A.H0);for(const R of F){bogPrint(g,R);R.d=R.s}}else bogPrint(g,F[F.length-1])}
/* a boot pressed in: the sole a dark hollow, the mud squeezed up in a pale lip round its upper side (in the mud: a wet lip that holds the sky);
   softened, the hollow has filled back in and only the lip's faint outline is left */
function bogPrint(g,R){const SH=[' ## ','####','####',' ## ',' ## ',' ## '],L=R.m?'#2e2018':'#5a3c2a',D=R.s?(R.m?'#120c0a':'#2a1d16'):R.m?'#000000':'#070505',ln=SH.length,{px,py,v,dir}=R;
  const put=(a,b,c)=>{g.fillStyle=c;if(v)g.fillRect(px+(dir>0?b:-b),py+a,1,1);else g.fillRect(px+a,py+(dir>0?b:-b),1,1)};
  for(let b=0;b<ln;b++)for(let a=0;a<4;a++){if(SH[b][a]!=='#')continue;if(!R.s||(a+b)%2)put(a-2,b-3,D);if(R.s)continue;if(v&&(a===0||SH[b][a-1]!=='#'))put(a-3,b-3,L);if(!v&&(b===0||SH[b-1][a]!=='#'))put(a-2,b-4,L)}
  if(!v&&!R.s)for(let b=0;b<ln;b++){const a0=SH[b].indexOf('#');put(a0-3,b-3,L)}}
function bogMudArt(){const G=gard;if(G.mudA)return G.mudA;const mi=2+FLOORK.indexOf('mud'),c=document.createElement('canvas');c.width=W*16;c.height=H*16;const g=c.getContext('2d'),id=g.createImageData(c.width,c.height),D=id.data;
  const m=(x,y)=>x<0||y<0||x>=W||y>=H?0:flOv[x+y*W]===mi&&!G.path[x+y*W]&&!G.wet[x+y*W]?1:0,cv=(x,y)=>(m(x-1,y-1)+m(x,y-1)+m(x-1,y)+m(x,y))/4;
  for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){let any=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)any|=m(tx+a,ty+b);if(!any)continue;const c00=cv(tx,ty),c10=cv(tx+1,ty),c01=cv(tx,ty+1),c11=cv(tx+1,ty+1);
    for(let py=0;py<16;py++)for(let px=0;px<16;px++){const fx=(px+.5)/16,fy=(py+.5)/16,X0=tx*16+px,Y0=ty*16+py,v=(c00*(1-fx)+c10*fx)*(1-fy)+(c01*(1-fx)+c11*fx)*fy+(gVN(X0*.15,Y0*.15,401)-.5)*.35;
      if(v*16<=BAY[(X0&3)+(Y0&3)*4]+.5)continue;const q=(X0+Y0*c.width)*4,n=gVN(X0*.08,Y0*.12,402),h=ghs(X0,Y0,403);const C=n>.7&&(Y0%5===0)&&ghs(X0>>2,Y0,404)<.3||h<.006?[46,34,26]/* glints: thin wet streaks catching the light */:n<.38?[3,2,2]:h<.5?[9,6,5]:[14,10,8];/* black wet ooze */D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255}}
  g.putImageData(id,0,0);return G.mudA={c,x0:0,y0:0,W0:c.width,H0:c.height}}
// the bog's plants: no meadow flowers; reeds by the water (the forest's own), sedge tufts thin over the peat, nothing on the mud
function bogPlants(G,rn){const[rx,ry,rw,rh]=G.rect,RD=GPI('reed'),mi=2+FLOORK.indexOf('mud');if(G.bwT)for(let k=0;k<N;k++)if(G.bwT[k])G.path[k]=1/* the boards' tiles; over a pool the water stays water beside the planks (bogOnBoard says where the footing is) */
  /* firm ground: only round Worb's hut, the way in, and where a branch of the boardwalk ends; everywhere else off the boards you sink */
  {const FM=G.firm=new Uint8Array(N),H=G.isle;
    const ends=[];for(const s of G.bw||[])if(s[4]===1&&!(G.bw||[]).some(t=>t[4]===1&&t[0]===s[2]&&t[1]===s[3]))ends.push([s[2],s[3]]);G.bwEnd=ends;
    for(let k=0;k<N;k++){const x=k%W+.5,y=(k/W|0)+.5,n=gVN(x*.4,y*.4,733)*.8;if(G.arena&&G.arena.stones.some(q=>Math.hypot(x-q[0],y-q[1])<1.25)||G.arena&&G.arena.tower&&towerIn(towerOf(G.arena),x,y,-BOG_ISLE)/* a skirt of fallen stone round the tower's foot */||H&&Math.hypot((x-H.x)/1.25,y-H.yb+.5)<6.5+n||Math.hypot(x-L1.start[0],y-L1.start[1])<4.5+n||ends.some(e=>Math.hypot(x-e[0],y-e[1])<2.6+n))FM[k]=1;for(const R of G.ruins||[])for(let y=R.y-1;y<=R.y+R.d;y++)for(let x=R.x-1;x<=R.x+R.w;x++){const k=x+y*W;FM[k]=1;if(y>R.y&&y<R.y+R.d&&x>=R.x&&x<R.x+R.w){G.weed[k]=0;if(G.thick)G.thick[k]=0}}/* the huts stand on a firm patch, bare inside */}}for(let k=0;k<N;k++){G.grass[k]=0;const v=G.weed[k];if(v&&!RD.includes(v-1))G.weed[k]=0;if(flOv[k]===mi)G.weed[k]=0}
  /* how far each tile is from open water (up to 4), for the grass that rings every pool */
  const dw=new Uint8Array(N).fill(9);for(let k=0;k<N;k++)if(G.wet[k])dw[k]=0;for(let it=0;it<4;it++)for(let k=W;k<N-W;k++)if(dw[k]>it+1&&(dw[k-1]===it||dw[k+1]===it||dw[k-W]===it||dw[k+W]===it))dw[k]=it+1;
  const HV=[...GPI('dock'),...GPI('sprig'),...GPI('butterbur')],pk=L=>1+L[Math.floor(rn()*L.length)],H=G.isle;
  for(let k=0;k<N;k++)if(dw[k]<=2&&flOv[k]===mi&&!(bogMudLay.flat&&bogMudLay.flat[k]))flOv[k]=-1;/* the pools' banks are sedge, not the forest's mud rim */
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(solid[k]||G.path[k]||G.wet[k]||flOv[k]===mi)continue;const d=dw[k],t=gVN(x*.25,y*.25,311);
    if(d<=2&&rn()<.95||d===3&&rn()<.8||d===4&&rn()<.5){G.grass[k]=d<=3&&rn()<.85?2:1;if(d<=3)(G.thick||(G.thick=new Uint8Array(N)))[k]=1}/* the pools ringed thick with sedge, thinning away from the water */
    else if(t>.4&&rn()<.55)G.grass[k]=t>.6&&rn()<.4?2:1;/* tufts over the open peat */
    if(H){const e=Math.hypot((x+.5-H.x)/1.2,y+.5-(H.yb-1));/* Worb's hut sits in a thicket: tall sedge, dock and butterbur close round it, a gap at the door */
      if(e<8.5&&!(Math.abs(x+.5-H.x)<2&&y>=H.yb)){G.grass[k]=2;(G.thick||(G.thick=new Uint8Array(N)))[k]=1;if(e>4.5&&rn()<(e<6.5?.55:.3))G.weed[k]=pk(HV)}}}
  /* nothing grows on the boards, nor stands up over them from the row below; beside them only short turf */
  if(G.bwT)for(let k=W;k<N-W;k++)if(G.bwT[k]){for(const q of[k,k+W]){if(G.bwT[q]&&q!==k)continue;G.grass[q]=0;G.weed[q]=0;if(G.thick)G.thick[q]=0}for(const q of[k-1,k+1,k-W]){if(G.bwT[q])continue;G.weed[q]=0;if(G.grass[q]>1)G.grass[q]=1;if(G.thick)G.thick[q]=0}};bogRuinFloor(G);bogBrushLay(G);bogLPLay(G)}
// Worb's hut: walk up to it and you get the wading boots (for now: Worb himself isn't built)
function bogHut(){const G=gard;if(!G||!G.crag||BOOTS||!G.isle||state!=='play'||bogTowers.length)return;/* the boots are in the tower's chest now */if(Math.hypot(P.x-G.isle.x,P.y-(G.isle.yb+1.2))<2.2){BOOTS=1;P.sink=0;showBanner('WADING BOOTS','the mud no longer takes you')}}
// ---- the boardwalk: old planks laid along the trail on posts over the wet peat, sagging, some missing (where the forest has its dirt trail).
// Baked once for the whole map at 16 px a tile, drawn with the ground, marked as wood in the furniture mask so it takes the walnut ramp.
function bogBoardArt(){const G=gard;if(G.bwA!==undefined)return G.bwA;const S=16,B=G.bw||[],GM=G.bwGap;if(!B.length)return G.bwA=null;let x0=W,y0=H,x1=-1,y1=-1;
  for(const[a,b,c,d]of B){x0=Math.min(x0,Math.floor(Math.min(a,c))-1);y0=Math.min(y0,Math.floor(Math.min(b,d))-1);x1=Math.max(x1,Math.floor(Math.max(a,c))+1);y1=Math.max(y1,Math.floor(Math.max(b,d))+1)}
  for(const R of G.ruins||[]){x0=Math.min(x0,R.x-1);y0=Math.min(y0,R.y-1);x1=Math.max(x1,R.x+R.w);y1=Math.max(y1,R.y+R.d)}/* the huts' floors are on it too */
  x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(W-1,x1);y1=Math.min(H-1,y1);const W0=(x1-x0+1)*S,H0=(y1-y0+1)*S,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const WD=[[24,18,14],[36,24,18],[63,43,35],[81,57,45],[103,75,59]]/* the walnut ramp, darkest first */,put=(x,y,C)=>{if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255},
    gap=(x,y)=>{const tx=Math.floor(x/S),ty=Math.floor(y/S),k=tx+ty*W;return tx<0||ty<0||tx>=W||ty>=H||GM&&GM[k]||G.brush&&G.brush.has(k)&&!G.brush.get(k).gone/* hidden under a thorn bush */},hs=(a,b,s)=>{const v=Math.sin(a*12.9898+b*78.233+s*7.13)*43758.5453;return v-Math.floor(v)};
  // the huts' floors: old boards laid east-west, seams dark, butt joints staggered, a board missing here and there
  for(const R of G.ruins||[])for(let y=R.y*S;y<(R.y+R.d)*S;y++){const row=Math.floor(y/5),cy=y%5;for(let x=R.x*S;x<(R.x+R.w)*S;x++){const len=22+Math.floor(hs(row,R.v,21)*18),off=Math.floor(hs(row,R.v,22)*len),sx=(x+off)%len,seg=Math.floor((x+off)/len);
    if(hs(row,seg+R.v*9,23)<.07)continue;/* a missing board: the peat shows through */let v=cy===4?0:cy===0?3:2;if(sx===0)v=0;if(sx===1)v=3;if(hs(row*3+seg,R.v,24)<.3&&v===2)v=1;if(hs(x>>1,y,25)<.05)v=Math.max(0,v-1);put(x-x0*S,y-y0*S,WD[v])}}
  // the boardwalk as in the reference: two long narrow planks side by side, in straight runs that meet at an angle (each run reaches a little
  // past its ends so the corners close); a cross-board under them every so often, its ends showing on both sides; butt joints staggered,
  // the odd plank missing or cracked. The plank on the north or west side catches the light
  const PW=6,NP=2,HW=(PW*NP+NP-1)/2,GHC=GHM[2].match(/\w\w/g).map(s=>parseInt(s,16));
  const runs=B.map(([a,b,c2,d],i)=>{const ax=a*S,ay=b*S,dx=c2*S-ax,dy=d*S-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;let nx=-uy,ny=ux;if(nx+ny<0){nx=-nx;ny=-ny}return{ax,ay,ux,uy,nx,ny,L,i,e:HW+1}});
  const each=(R,f)=>{const m=R.e+6,xa=Math.floor(Math.min(R.ax,R.ax+R.ux*R.L)-m),xb=Math.ceil(Math.max(R.ax,R.ax+R.ux*R.L)+m),ya=Math.floor(Math.min(R.ay,R.ay+R.uy*R.L)-m),yb=Math.ceil(Math.max(R.ay,R.ay+R.uy*R.L)+m);
    for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const px=x+.5-R.ax,py=y+.5-R.ay,sp=px*R.ux+py*R.uy,dp=px*R.nx+py*R.ny;if(sp<-R.e||sp>R.L+R.e||gap(x,y))continue;f(x,y,sp+R.e,dp)}};
  for(const R of runs)each(R,(x,y,sp,dp)=>{const k=Math.floor(sp)%22;if(k<2&&Math.abs(dp)>HW&&Math.abs(dp)<HW+4.5)put(x-x0*S,y-y0*S,WD[k?0:2])});/* a cross-board's ends */
  for(const R of runs)each(R,(x,y,sp,dp)=>{const e=dp+HW;if(e<0||e>=NP*(PW+1)-1)return;const n=Math.floor(e/(PW+1)),cc=Math.floor(e-n*(PW+1));if(cc>=PW)return;
    const len=48+Math.floor(hs(n,R.i,11)*16),off=Math.floor(hs(n,R.i+1,12)*len),si=Math.floor(sp),seg=Math.floor((si+off)/len),sy0=(si+off)%len;if(hs(n+R.i*3,seg,1)<.05)return;const cr=hs(n+R.i*3,seg,5)<.1;
    let v=cc===0?3:cc===PW-1?1:2;if(sy0===0)v=3;if(sy0===len-1)v=0;/* the joint: lit end, dark butt */
    if(hs(cc+n*7,si>>2,6+R.i)<.08)v--;if(hs(seg,cc,7)<.1&&hs(cc,si>>3,7)<.5)v=Math.max(0,v-1)/* grain and stains */;if(cr&&cc===2&&sy0>4&&sy0<len-6)v=0;put(x-x0*S,y-y0*S,WD[Math.max(0,Math.min(4,v))]);
    if(hs(x,y,8)<.02)put(x-x0*S,y-y0*S,GHC)/* moss in the grain */});
  /* the turtle's stones in its ring: flat, sunk level with the peat: a dull top, a darker lip and a black outline (the crags' shore stones) */
  for(const[sx,sy]of G.arena&&G.arena.stones||[]){const cx=sx*S,cy=sy*S,r=18,ry=10;for(let y=Math.floor(cy-ry-2);y<=cy+ry+2;y++)for(let x=Math.floor(cx-r-2);x<=cx+r+2;x++){const nx=(x+.5-cx)/r,ny=(y+.5-cy)/ry,q=nx*nx+ny*ny,j=(hs(x>>2,y>>2,31)-.5)*.18;
    if(q<=1+j)put(x-x0*S,y-y0*S,ny<.25?(hs(x,y,32)<.1?[58,54,48]:[88,82,72]):[58,54,48]);else if(q<=1.35+j)put(x-x0*S,y-y0*S,[3,3,8])}}
  g.putImageData(id,0,0);return G.bwA={c,x0,y0,W0,H0}}
function gDrawBoard(i0,i1,j0,j1,A0,noWood){const A=A0||bogBoardArt();if(!A)return;const u=Math.max(1,Math.round(TS/16)),sx=Math.max(0,(i0-1-A.x0)*16),sy=Math.max(0,(j0-1-A.y0)*16),ex=Math.min(A.W0,(i1+2-A.x0)*16),ey=Math.min(A.H0,(j1+2-A.y0)*16),w=ex-sx,h=ey-sy;if(w<=0||h<=0)return;
  /* lit like the ground under it: the light at each tile corner, eased across the tile and stepped in a world-fixed dither, black out of the light */
  let S=gDrawBoard.s;if(!S){S=gDrawBoard.s=document.createElement('canvas')}if(S.width<w||S.height<h){S.width=Math.max(S.width,w);S.height=Math.max(S.height,h)}const g=S.getContext('2d');g.clearRect(0,0,S.width,S.height);g.drawImage(A.c,sx,sy,w,h,0,0,w,h);
  const im=g.getImageData(0,0,w,h),D=im.data,tx0=A.x0+(sx>>4),ty0=A.y0+(sy>>4),cw=(w>>4)+2,LC=new Float32Array(cw*((h>>4)+2)).fill(-1),lc=(a,b)=>{const q=a+b*cw;if(LC[q]<0){const x=tx0+a,y=ty0+b;LC[q]=UNLIT?1:Math.min(1,nesLit(x,y,Math.max(0,Math.min(N-1,x+y*W)),1)*1.25)}return LC[q]};
  for(let y=0;y<h;y++){const b=y>>4,fy=(y&15)/16,ay=A.y0*16+sy+y;for(let x=0;x<w;x++){const q=(x+y*w)*4;if(!D[q+3])continue;const a=x>>4,fx=(x&15)/16,v=(lc(a,b)*(1-fx)+lc(a+1,b)*fx)*(1-fy)+(lc(a,b+1)*(1-fx)+lc(a+1,b+1)*fx)*fy,l=v*5,s0=Math.floor(l),st=Math.min(5,s0+((l-s0)*16>BAY[((A.x0*16+sx+x)&3)+(ay&3)*4]?1:0))/5;D[q]*=st;D[q+1]*=st;D[q+2]*=st}}
  g.putImageData(im,0,0);const dx=Math.round(X(A.x0+sx/16)),dy=Math.round(Y(A.y0+sy/16));ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(S,0,0,w,h,dx,dy,w*u,h*u);ctx.restore();
  if(!noWood&&NESA&&FMK){const f=FMK.g;f.save();f.setTransform(ctx.getTransform());f.imageSmoothingEnabled=false;f.globalAlpha=1;f.drawImage(A.c,sx,sy,w,h,dx,dy,w*u,h*u);f.restore();FMK.any=1}/* wood: the furniture mask's walnut ramp and black outline */}
function bogPeatTex(x,y,S){const h=(a,b,c)=>ghs(((a%S)+S)%S,((b%S)+S)%S,c),vn=(fx,fy,c,g)=>{const ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),q=(a,b)=>h(a*g,b*g,c);return(q(ix,iy)*(1-sx)+q(ix+1,iy)*sx)*(1-sy)+(q(ix,iy+1)*(1-sx)+q(ix+1,iy+1)*sx)*sy};
  const n=vn(x/8,y/8,31,8)*.6+vn(x/4,y/4,32,4)*.4,f=h(x,y,33);/* clods: cells that divide 64, so the repeat has no seam */
  if(n<.34)return f<.5?[3,2,2]:[8,6,5];/* wet hollows: near black */if(f<.06)return[3,2,2];/* pits */if(f>.97)return[52,36,26];/* a pale fibre */
  if(n>.66&&(x+y)%3)return[30,21,16];/* drier tops of the clods */return((x>>1)+(y>>1))&1?[16,11,9]:[20,14,11]}
function bogGroundMask(i0,i1,j0,j1){if(!NESA||!FMK||bogGroundMask.f===draw.fn)return;bogGroundMask.f=draw.fn;const f=FMK.g;f.save();f.setTransform(1,0,0,1,0,0);f.globalAlpha=.4;f.fillStyle='#0f0';f.fillRect(0,0,f.canvas.width,f.canvas.height);f.restore();FMK.any=1}

// ---- rain, off and on: a shower comes over every so often and passes; streaks fall round you (whole art pixels, lit by your torch, dim
// out of it), each drop a ring where it lands in a pool (the wading rings, small) or a splash of two pixels on the peat
/* rain and storm: the bog always; an editor map when its settings say so (paint.rain) */
function bogRainOn(G){return!!(G&&(G.crag||G.pm&&G.pm.rain))}
function bogRain(dt){const G=gard;if(!bogRainOn(G)||state!=='play'){if(bogRain.lit){bogRain.lit=0;setUnlit(0)}return}const R=G.rain||(G.rain={k:1,on:1,sw:t+50+Math.random()*20,d:[],s:[],first:1});/* raining hard when you arrive, then it eases off into showers */
  if(t>R.sw){R.on^=1;R.first=0;R.sw=t+(R.on?30+Math.random()*35:35+Math.random()*45)}R.k+=((R.on?(R.first?1.4:.8):0)-R.k)*Math.min(1,dt*.35);
  const n=Math.round(300*R.k);while(R.d.length<n)R.d.push({x:P.x+(Math.random()-.5)*20,y:P.y+(Math.random()-.5)*20,z:Math.random()*4});if(R.d.length>n)R.d.length=n;
  for(const D of R.d){D.z-=dt*16;D.x+=dt*2.4;if(D.z<=0){const k=Math.floor(D.x)+Math.floor(D.y)*W;if(k>=0&&k<N){if(G.wet[k])(G.wr||(G.wr=[])).push({x:D.x,y:D.y,b:t,s:1});else if(!solid[k])R.s.push({x:D.x,y:D.y,b:t})}
      D.x=P.x+(Math.random()-.5)*20-1.5;D.y=P.y+(Math.random()-.5)*20;D.z=3+Math.random()*1.5}}
  for(let q=R.s.length-1;q>=0;q--)if(t-R.s[q].b>.14)R.s.splice(q,1)
  /* lightning now and then while it pours: two quick flashes that light the whole bog, the thunder rolling in a second or few after */
  if(R.ln==null)R.ln=t+6+Math.random()*8;if(t>R.ln){if(R.k>.6){R.f0=t;const d=1+Math.random()*2.5;R.th=t+d;R.thv=1.3-d*.3}R.ln=t+18+Math.random()*30}
  const a=t-(R.f0??-9),on=a>=0&&a<.08||a>=.16&&a<.3;if(on!==!!R.lit){R.lit=on;bogRain.lit=on;setUnlit(on)}if(R.th&&t>R.th){R.th=0;sfx.v=R.thv;sfx('thunder');sfx.v=1}}
function bogRainDraw(j,u){const R=gard.rain;if(!R||R.k<.01)return;const ox=Math.round(X(0)*dpr)/dpr,oy=Math.round(Y(0)*dpr)/dpr,px=(x,y,z)=>[ox+Math.round((X(x)-ox)/u)*u,oy+Math.round((Y(y)-z*TS-oy)/u)*u];
  for(const D of R.d){if(Math.floor(D.y)!==j)continue;const k=Math.max(0,Math.min(N-1,Math.floor(D.x)+j*W)),l=nesLit(D.x,D.y,k,1);if(l<.05&&(Math.floor(D.x*7+D.y*13)&3))continue;/* out of the light only the odd streak shows, faint */
    ctx.fillStyle=l>.3?'#8c9cc4':l>.08?'#56628c':'#2a3050';const[x,y]=px(D.x,D.y,D.z);for(let q=0;q<5;q++)ctx.fillRect(x-Math.floor(q/2)*u,y-q*u,u,u)}
  for(const S of R.s){if(Math.floor(S.y)!==j)continue;const k=Math.max(0,Math.min(N-1,Math.floor(S.x)+j*W)),l=nesLit(S.x,S.y,k,1);if(l<.1)continue;ctx.fillStyle=l>.35?'#7888b0':'#46527a';const[x,y]=px(S.x,S.y,0);ctx.fillRect(x-u,y-u,u,u);ctx.fillRect(x+u,y-u,u,u)}}

// the rain's hiss: a soft band of noise that swells and fades with the shower (gard.rain.k), silent off the bog
function bogRainSnd(){if(!AC||!noiseBuf)return;let S=bogRainSnd.s;if(!S){const src=AC.createBufferSource(),f=AC.createBiquadFilter(),f2=AC.createBiquadFilter(),g=AC.createGain();src.buffer=noiseBuf;src.loop=true;f.type='bandpass';f.frequency.value=2600;f.Q.value=.5;f2.type='lowpass';f2.frequency.value=5200;g.gain.value=0;src.connect(f);f.connect(f2);f2.connect(g);g.connect(master);src.start();S=bogRainSnd.s={g,t:AC.currentTime,gu:1}}
  const R=bogRainOn(gard)&&state==='play'&&gard.rain,k=R?Math.min(1.4,R.k):0,now=AC.currentTime,dt=Math.min(.1,Math.max(0,now-S.t));S.t=now;
  /* a faint hiss under it, rising and falling in gusts, not a steady drone */S.gu+=(Math.random()-.5)*dt*3;S.gu=Math.max(.3,Math.min(1.3,S.gu+(1-S.gu)*dt*.5));S.g.gain.setTargetAtTime(muted?0:.009*k*S.gu,now,.25);
  if(muted||k<.02)return;
  /* the drops themselves: short ticks and pats at random, a few heavier plops on the water, thicker in a gust */
  let n=dt*55*k*S.gu;while(n>0){if(Math.random()>n)break;n-=1;const at=now+Math.random()*.08,big=Math.random()<.12,src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),d=big?.05+Math.random()*.05:.008+Math.random()*.02;
    src.buffer=noiseBuf;f.type='bandpass';f.frequency.value=big?280+Math.random()*420:1400+Math.random()*4600;f.Q.value=big?4:2+Math.random()*5;const v=(big?.05:.018+Math.random()*.03)*Math.min(1,k);
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.002);g.gain.exponentialRampToValueAtTime(.0005,at+d);src.connect(f);f.connect(g);g.connect(master);src.start(at,Math.random()*Math.max(0,noiseBuf.duration-.2),d+.02)}}
// ---- the bog's stunted pines (its edge, for now): thin crooked trunks two to five tiles high, short drooping limbs in whorls, the needles
// dead and rust-brown (no green in the bog), a third of them bare snags. Same bark (GBARK) and lighting (gProp, moon rim) as the forest's trees
const BOG_NDL=[[16,12,10],[34,24,16],[56,38,22],[80,54,30]];
function bogPine(T){const key='p'+T.sd+(T.lo?'l':'');if(GTREE_S.has(key))return T.art=GTREE_S.get(key);
  const rn=gRng(T.sd^0x71ae),W0=64,tH=96,H0=tH+10,cx=W0/2,ay=tH,N=W0*H0,c=document.createElement('canvas');c.width=W0;c.height=H0;
  const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,V=new Float32Array(N),K=new Uint8Array(N)/* 1 bark, 2 needles */;
  const put=(x,y,v,k)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;if(k===2&&K[q]===1)return;V[q]=v;K[q]=k};
  const Ht=46+rn()*36,dead=rn()<.25,ln=(rn()-.5)*12,ph=rn()*6.283,cr=1+rn()*1.5,ctr=h=>cx+ln*Math.pow(Math.max(0,h)/Ht,1.3)+Math.sin(h*.11+ph)*cr,rad=h=>2.6*(1-Math.min(1,h/Ht)*.8)+.4+Math.exp(-Math.max(0,h)/3)*2.2;
  // the trunk: a narrow round stem, lit on its north-west side, darker in the grime near the ground
  for(let h=0;h<Ht;h+=.5){const c0=ctr(h),r=rad(h),y=ay-h;for(let x=Math.floor(c0-r);x<=c0+r;x++){const nn=(x+.5-c0)/r;put(x,y,.62-nn*.3-(h<8?(8-h)/8*.18:0),1)}}
  // limbs: whorls up the trunk, each limb a crooked line drooping out then up a little, shorter toward the top; needles in drooping tufts along it
  const tuft=(x,y,s,lt)=>{for(let q=0;q<s*5;q++){const a=rn()*6.283,d=Math.sqrt(rn())*s,px=x+Math.cos(a)*d*1.3,py=y+Math.sin(a)*d*.8+rn()*1.5;put(px,py,lt-(py-y)/s*.25-(px-x)/s*.12+(rn()-.5)*.2,2)}};
  for(let h=8+rn()*4;h<Ht-4;h+=4+rn()*4){const f=h/Ht,n=1+(rn()<.6?1:0)+(rn()<.3?1:0);
    for(let b=0;b<n;b++){const sd=b===0?(rn()<.5?-1:1):-1*(b===1?1:-1)*(rn()<.5?-1:1),L=(1-f)*13+3+rn()*4,bare=dead||rn()<.18;let x=ctr(h),y=ay-h,dy=.25+rn()*.25;
      for(let s=0;s<L;s+=.7){x+=sd*.7;dy-=.02;y+=dy*.7*(s<L*.5?1:-.4)+(rn()-.5)*.3;put(x,y,.3+(1-s/L)*.15,1);if(bare&&s>L*.6&&rn()<.5)break;if(!bare&&s>1.5&&((s*10|0)%14<7)&&rn()<.85)tuft(x,y+1,2+(1-s/L)*1.6,.7-f*.1)}}}
  if(!dead){/* the leader: a thin top with a last tuft */let x=ctr(Ht-1),y=ay-Ht;for(let s=0;s<5;s++)put(x,y-s,.5,1);tuft(x,y-3,2,.75)}else{/* a snag: splintered top */for(let s=0;s<3;s++)put(ctr(Ht)+(s-1),ay-Ht-(s===1?2:0),.45,1)}
  for(let q=0;q<N;q++){if(!K[q])continue;const o=q*4;let v=V[q]+(((q*2654435761)>>>0)%97/97-.5)*.08,col;
    if(K[q]===2)col=BOG_NDL[Math.max(0,Math.min(3,Math.floor(v*4)))];else{const i=v<.12?-1:Math.max(0,Math.min(5,Math.floor(v*6)));col=i<0?[8,8,16]:GBARK[i]}
    D[o]=col[0];D[o+1]=col[1];D[o+2]=col[2];D[o+3]=255}
  g.putImageData(id,0,0);
  const rc=document.createElement('canvas');rc.width=W0;rc.height=H0;{const m=new ImageData(W0,H0);for(let q=0;q<N;q++)if(K[q]===1&&((q/W0)|0)>ay-Ht*.6)m.data[q*4+3]=255;rc.getContext('2d').putImageData(m,0,0)}/* the rim only on the stem's lower part */
  let vb=[W0,H0,0,0];for(let q=0;q<N;q++)if(K[q]){const x=q%W0,y=(q/W0)|0;vb=[Math.min(vb[0],x),Math.min(vb[1],y),Math.max(vb[2],x+1),Math.max(vb[3],y+1)]}
  const A={c,rc,rcF:c,W0,H0,ax:cx,ay,tH:Math.ceil(Ht+4),hm:[],lv:[],lm:null,sl:[],simple:1,vb,dt:true};GTREE_S.set(key,A);return T.art=A}
// ---- dead brush (a puzzle): thickets of dry dead branches ringing the end of a walkway, too thick to push through; burn them with the flame.
// Each clump takes a few licks of flame, then catches; fire runs from clump to clump and leaves the way open. Solid while it stands (BOG_BRUSH_S)
const BOG_BRUSH_S=17,BOG_DB=[[34,24,18],[64,46,32],[96,70,46],[126,94,60],[150,114,72]],BOG_DG=[[46,38,20],[74,62,30],[104,88,44]];
const BOG_BRUSH_ON=0;/* the thorn thickets across the walk are taken out: they only got in the way */
function bogBrushLay(G){G.brush=new Map();G.bush=[];G.brushR=[];const M=G.bwMain||[];if(M.length<4||!BOG_BRUSH_ON)return;
  /* a thicket across the walk a little way from the start: a band of thorn bushes, wide enough that going round means the mud */
  let a=M[1],b=M[2],L=0;for(let i=1;i<M.length;i++){const d=Math.hypot(M[i][0]-M[i-1][0],M[i][1]-M[i-1][1]);if(L+d>=12){const f=(12-L)/d;a=[M[i-1][0]+(M[i][0]-M[i-1][0])*f,M[i-1][1]+(M[i][1]-M[i-1][1])*f];b=M[i];break}L+=d}
  const dx=b[0]-a[0],dy=b[1]-a[1],dl=Math.hypot(dx,dy)||1,ux=dx/dl,uy=dy/dl,nx=-uy,ny=ux,rn=gRng(4127);
  /* the bushes: overlapping round clumps along a wavering line across the walk, bigger in the middle */
  for(let o=-5;o<=5;o+=1.35+rn()*.3){const r=.85+rn()*.2+(Math.abs(o)<2.5?.1:0),al=(rn()-.5)*1.2+Math.sin(o*.7)*.5,cx=a[0]+nx*o+ux*al,cy=a[1]+ny*o+uy*al;const ck=Math.floor(cx)+Math.floor(cy)*W;if(G.wet[ck])continue;
    const C={x:cx,y:cy,r,v:G.bush.length,tiles:[],h:0,b:0,gone:0};for(let y=Math.floor(cy-r-.5);y<=cy+r+.5;y++)for(let x=Math.floor(cx-r-.5);x<=cx+r+.5;x++){const k=x+y*W;if(Math.hypot(x+.5-cx,(y+.5-cy)*1.2)>r+.15||G.wet[k]||(solid[k]&&solid[k]!==BOG_BRUSH_S)||G.brush.has(k))continue;G.brush.set(k,C);C.tiles.push(k);solid[k]=BOG_BRUSH_S;G.grass[k]=0;G.weed[k]=0}
    if(C.tiles.length){G.bush.push(C);(G.brushR[Math.floor(cy+r*.6)]||(G.brushR[Math.floor(cy+r*.6)]=[])).push(C)}}}
function bogBrushHit(k){const C=gard&&gard.brush&&gard.brush.get(k);if(!C||C.b)return;C.h++;if(Math.random()<.4)parts.push({x:k%W+.5+rnd(-.3,.3),y:(k/W|0)+.6,vx:rnd(-.4,.4),vy:-.7,life:.35,c:'#ffb050',s:.05});if(C.h>=8)bogBrushLight(C)}
function bogBrushLight(C){if(C.b)return;C.b=t;for(const k of C.tiles)solid[k]=0;sfx('whoosh')}
function bogBrushStep(dt){const G=gard;if(!G||!G.bush||state!=='play')return;for(const C of G.bush){if(!C.b||C.gone||t<C.b)continue;const e=t-C.b;
  if(e<2.2){for(const k of C.tiles){fire[k]=Math.max(fire[k],.3);fireKind[k]=0}if(Math.random()<dt*18)parts.push({x:C.x+rnd(-C.r,C.r),y:C.y+rnd(-.3,.6),vx:rnd(-.3,.3),vy:-rnd(.8,1.8),life:rnd(.3,.7),c:Math.random()<.5?'#ff8020':'#ffc040',s:.07})}
  if(e>.5&&!C.sp){C.sp=1;for(const D of G.bush)if(!D.b&&Math.hypot(D.x-C.x,D.y-C.y)<C.r+D.r+.8){D.b=t+.15+Math.random()*.35;for(const k of D.tiles)solid[k]=0}}
  if(e>2.6){C.gone=1;G.bwA=undefined/* the boards under it show again */}}}
/* a thorn bush: a dark dome of bramble, two tones (lit top, shaded foot) and a black outline, crossed by pale arching canes with thorns, spikes past the edge; baked per bush, light step and burnt */
function bogBushArt(C,s,ch){const key=C.v*10+s+(ch?100:0),M=bogBushArt.c||(bogBushArt.c=new Map());if(M.has(key))return M.get(key);
  const r=C.r*16,Wd=Math.ceil(r*2.4)+12,Hd=Math.ceil(r*2.2)+14,cx=Wd/2,cy=Hd-5,rx=r*1.1,ry=r*1.2,c=document.createElement('canvas');c.width=Wd;c.height=Hd;
  const g=c.getContext('2d'),id=g.createImageData(Wd,Hd),D=id.data,K=new Uint8Array(Wd*Hd),rn=gRng(C.v*7919+97),f=.35+s/5*.65,lt=C0=>C0.map(q=>Math.round(q*f));
  const ph=rn()*6.283,inD=(x,y)=>{const a=Math.atan2(y-cy,x-cx),w=1+.1*Math.sin(a*4+ph)+.07*Math.sin(a*9+ph*2);return((x-cx)/rx)**2+((y-cy)/ry)**2<w*w&&y<=cy+3};
  const put=(x,y,col,k)=>{x=Math.round(x);y=Math.round(y);if(x<1||y<1||x>=Wd-1||y>=Hd-1)return;const q=x+y*Wd;K[q]=k;D[q*4]=col[0];D[q*4+1]=col[1];D[q*4+2]=col[2];D[q*4+3]=255};
  const BD=[[30,20,18],[52,36,30],[76,54,40]],CN=[[104,90,76],[140,124,100]],TH=[184,168,130],B=[6,4,4];
  /* body: shaded foot, mid, lit top cap (hard steps), with dark holes in the tangle */
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++)if(inD(x,y)){const h=(cy-y)/(ry*2)+(x-cx)/rx*-.08,hole=rn()<.07;put(x,y,ch?(rn()<.08?[90,30,10]:[10,7,7]):lt(hole?[10,7,7]:BD[h>.62?2:h>.3?1:0]),1)}
  /* canes: arching from the foot, a pale top edge, thorns every few pixels */
  const cane=(x,y,a,bend,Ln)=>{for(let q=0;q<Ln;q++){a+=bend;x+=Math.cos(a);y+=Math.sin(a);if(!inD(x,y))break;const up=Math.sin(a)<0;
      put(x,y,ch?[16,12,12]:lt(CN[up?1:0]),2);put(x,y+1,ch?B:lt(BD[0]),2);
      if(q%4===2){const ta=a+(q%8===2?1.5:-1.5);put(x+Math.cos(ta),y+Math.sin(ta),ch?[20,14,12]:lt(TH),3)}}};
  for(let i=0;i<Math.round(r*.55)+2;i++){const bx=cx+(rn()-.5)*rx*1.5,sd=bx<cx?1:-1;cane(bx,cy,-1.5708-sd*(.2+rn()*.5),sd*(.04+rn()*.05),r*2.6)}
  /* spikes past the edge */
  for(let i=0;i<Math.round(r*2.2);i++){const a=-Math.PI*(.05+rn()*.9),x0=cx+Math.cos(a)*rx*.92,y0=cy+Math.sin(a)*ry*.92,L=2+Math.floor(rn()*3);for(let q=1;q<=L;q++)put(x0+Math.cos(a)*q,y0+Math.sin(a)*q,ch?[14,10,10]:lt(q===L?TH:CN[0]),2)}
  for(let y=1;y<Hd-1;y++)for(let x=1;x<Wd-1;x++){const q=x+y*Wd;if(K[q])continue;if(K[q-1]||K[q+1]||K[q-Wd]||K[q+Wd]){D[q*4]=0;D[q*4+1]=0;D[q*4+2]=0;D[q*4+3]=255}}/* black outline */
  g.putImageData(id,0,0);const A={c,Wd,Hd,cx,cy};M.set(key,A);return A}
function bogBrushDraw(j){const G=gard,R=G.brushR&&G.brushR[j];if(!R)return;const u=Math.max(1,Math.round(TS/16));for(const C of R){if(C.gone)continue;const k=Math.floor(C.x)+Math.floor(C.y)*W,ch=C.b&&t-C.b>.6,s=UNLIT?5:Math.max(0,Math.min(5,Math.round(nesLit(C.x,C.y,k,1)*5)));
    const A=bogBushArt(C,s,ch),sh=C.b&&t>C.b?Math.max(0,1-(t-C.b)/2.6):1,h=Math.round(A.Hd*sh);if(h<=0)continue;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(A.c,0,A.Hd-h,A.Wd,h,Math.round(X(C.x)-A.cx*u),Math.round(Y(C.y+C.r*.6)-(A.cy+5-A.Hd+h)*u),A.Wd*u,h*u);ctx.restore()}}
piece('thorn_bush',{kind:'prop',label:'Thorn bush (bog: blocks the way, burns)',studio:['thorn_bush'],drawnBy:'bogBrushDraw (src/outdoors/bog.js); laid by bogBrushLay, gard.bush lists them'});

// ---- the abandoned huts: walls of the same stacked stone as Worb's hut, fallen to jagged stumps; a tall broken back wall with a few rags of
// thatch still on it, the side walls stepping down toward the front, the front wall low rubble with gaps. Each wall tile is a solid piece
// drawn at its own row ('h' runs east-west, 'v' a side wall tile), so the player stands inside between them in depth
function bogRuinWalls(G,solidify){for(const R of G.ruins||[]){const rn=gRng(9137+R.v*311),door=x=>x>=R.x+2&&x<=R.x+4,add=(x,y,w,ruin,ht,o)=>{solidify(x,y,w,1);G.rocks.push(Object.assign({x,y,w,d:1,ruin,ht,sd:(rn()*1e9)>>>0,ruinOf:R},o||{}))};
  for(const[row,tall,dr]of[[R.y,1,R.north],[R.y+R.d-1,0,!R.north]]){let x0=null;for(let x=R.x;x<=R.x+R.w;x++){const gap=x===R.x+R.w||dr&&door(x)||!tall&&x===R.x+5&&rn()<.5;if(!gap&&x0==null)x0=x;if(gap&&x0!=null){add(x0,row,x-x0,'h',tall?30:9,{back:tall});x0=null}}}
  for(let y=R.y+1;y<R.y+R.d-1;y++)for(const sd of[-1,1])add(sd<0?R.x:R.x+R.w-1,y,1,'v',Math.round(26-(y-R.y)*5+rn()*4),{side:sd})
  /* what's left inside: a few crates, a barrel and sacks against the walls (one hides the boost: burn them to find it) */
  R.stash=[];for(const[a,b,f]of[[1,1,FT.CRATE],[2,1,FT.BARREL],[5,1,FT.CRATE],[5,2,FT.SACK],[1,3,FT.CRATE]]){const k=R.x+a+(R.y+b)*W;if(solid[k])continue;solid[k]=2;furn[k]=f;fdir[k]=0;G.grass[k]=0;R.stash.push(k)}
  /* a chair facing us, away from the doorway: somewhere to rest (src/player/pipe.js) */{const k=R.x+3+(R.y+(R.north?3:1))*W;if(!solid[k]){solid[k]=2;furn[k]=FT.CHAIR;fdir[k]=2;G.grass[k]=0}}}}
function gRuinArt(R){if(R.art)return R.art;const rn=gRng(R.sd),fw=R.w*16,mh=R.ht+14,W0=fw+4,H0=mh+16+6,yB=H0-2,c=document.createElement('canvas');c.width=W0;c.height=H0;
  const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int16Array(W0*H0).fill(-1),put=(x,y,k)=>{if(x>=0&&y>=0&&x<W0&&y<H0)T[x+y*W0]=k},TH=6;
  const stone=(x,y,base,cr)=>{const off=(cr%2)*4,bw=7+Math.floor(gVN(cr,Math.floor((x+off)/8),R.sd&63)*3),bx=(x+off)%bw,cy=(base-y)%5;let k=cy===4?0:bx===0?0:cy===3?3:2;if(k>=2&&gVN(x*.2,y*.25,(R.sd&63)+3)>.7)k=10+(k>2?1:0);return k};
  if(R.ruin==='h'){/* a wall run: its height broken into jagged steps, its top a lit strip TH deep */const hs=[];let h=R.ht*(.6+rn()*.4);for(let x=0;x<fw;x++){if(x%4===0){h+=(rn()-.5)*R.ht*.5;if(x<3||x>fw-4)h*=.8;h=Math.max(R.ht*.25,Math.min(R.ht+8,h))}hs.push(Math.round(h/2)*2)}
    for(let x=0;x<fw;x++){const X0=x+2,h=hs[x];for(let y=yB-h;y<=yB;y++)put(X0,y,stone(X0,y,yB,Math.floor((yB-y)/5)));for(let y=yB-h-TH;y<yB-h;y++)put(X0,y,gVN(X0*.5,y*.5,R.sd&31)>.72?2:3)}
    if(R.back)for(let q=0;q<2;q++){/* rags of thatch left hanging on the back wall */const cx=6+Math.floor(rn()*(fw-12)),hw=4+Math.floor(rn()*5);for(let x=cx-hw;x<=cx+hw;x++){const t=yB-hs[Math.max(0,Math.min(fw-1,x))]-TH-1-Math.round(3*Math.sqrt(Math.max(0,1-((x-cx)/hw)**2))),hang=3+Math.floor(rn()*6);for(let y=t;y<=t+hang+TH;y++)put(x+2,y,y>t+hang+TH-2?100:100+1+Math.floor(gVN(x*.7,y*.2,R.sd&15)*3))}}}
  else{/* a side wall tile: a stone stump TH wide seen from above (a tile deep), its south face below */const x0=R.side<0?2:2+16-TH-1,h=Math.max(4,R.ht);
    for(let x=x0;x<x0+TH+1;x++){for(let y=yB-h;y<=yB;y++)put(x,y,stone(x,y,yB,Math.floor((yB-y)/5)));for(let y=yB-h-16;y<yB-h;y++)put(x,y,gVN(x*.5,y*.5,R.sd&31)>.72?2:3)}}
  for(let q=0;q<W0*H0;q++){const v=T[q];if(v<0){const x=q%W0,y=(q/W0)|0;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const C=v>=100?(v===100?[22,14,12]:CRG_TH[v-100]):v>=10?CRG_LCH[v-10]:CRG_R[v],p=q*4;D[p]=C[0];D[p+1]=C[1];D[p+2]=C[2];D[p+3]=255}
  g.putImageData(id,0,0);return R.art={c,W0,H0,ay:yB-8,hz:R.ht+TH}}
/* what each hut holds, set out at every start: a mana bottle in the open and a boost hidden in one of its crates (the spare planks wait for the loose planks) */
/* the huts' floors (drawn with the boards, bogBoardArt): dry, no grass or weeds inside */
function bogRuinFloor(G){for(const R of G.ruins||[])for(let y=R.y;y<R.y+R.d;y++)for(let x=R.x;x<R.x+R.w;x++){const k=x+y*W;G.path[k]=1;G.grass[k]=0;G.weed[k]=0;if(G.thick)G.thick[k]=0;if(G.wet)G.wet[k]=0}}
function bogRuinLoot(){const G=gard;if(!G||!G.ruins)return;const pool=Object.keys(MODS);for(const R of G.ruins){drops.push({x:R.x+5.5,y:R.y+3.5,kind:'mana',v:MANA.canV,life:1e9,can:1});const st=(R.stash||[]).filter(k=>solid[k]===2&&furn[k]);if(!st.length)continue;const k=st[Math.floor(Math.random()*st.length)];layBoost({x:k%W+.5,y:(k/W|0)+.7,kind:'mod',mod:pool[Math.floor(Math.random()*pool.length)],grp:'ruin'+R.v,hid:[k],life:1e9,ph:Math.random()*6.283,rise:0})}}/* the boost hidden in one of the hut's crates, barrels or sacks: burn it to find it */
piece('ruined_hut',{kind:'prop',label:'Abandoned hut (bog: half fallen in, mana and a boost inside)',studio:['ruined_hut'],art:gRuinArt,drawnBy:'gDrawCrag (src/outdoors/crags.js) with ruin:h/v; laid by bogLayout, walls by bogRuinWalls, gard.ruins lists the huts'});
piece('boardwalk',{kind:'terrain',label:'Boardwalk (bog: planks on cross-boards; raised over pools; the turtle\'s ring)',studio:['boardwalk'],drawnBy:'gDrawBoard from bogBoardArt (src/outdoors/bog.js); runs laid by bogLayout, gard.bw lists them (kind 0 main walk, 1 branch, 2 spur to a door, 3 the turtle\'s ring and its spur); board tiles gard.bwT'});
piece('ring_stone',{kind:'terrain',label:'Ring stone (bog: a flat stone in the turtle\'s ring, never smashed)',studio:['ring_stone'],drawnBy:'bogBoardArt (src/outdoors/bog.js) with the ring; four per arena, gard.arena.stones'});
piece('bog_mud',{kind:'terrain',label:'Soft mud (bog: sinks you without the wading boots; keeps your tracks)',studio:['bog_mud'],drawnBy:'bogMudArt and bogGround (src/outdoors/bog.js); every tile bogSoft says is soft (not boards, pools or firm peat)'});

// ---- loose planks: lying about at the ends of the side paths (and stacked in the middle hut). E (or the Plank button) picks up the one
// you're by and you carry it in both arms (no fighting); E again lays it straight out in front of you, whichever of the 8 ways you face,
// anywhere: over mud it holds you up, over water it bridges. Lift the plank you're standing on and down you go into whatever is under it
const LP={len:3.4,foot:.6,reach:1.1,sink:3/* seconds stood on before a plank that touches nothing firm goes under */,touch:.55/* how near another plank an end must lie to rest on it */,away:9/* a pile refills only while you're this far off */,snap:1.4/* how near another plank's end a new one's near end snaps onto it */};
function bogLPAt(x,y,L){const ux=Math.cos(L.a),uy=Math.sin(L.a),h=L.len/2,t=Math.max(-h,Math.min(h,(x-L.x)*ux+(y-L.y)*uy));return Math.hypot(x-L.x-ux*t,y-L.y-uy*t)}
function bogOnLP(x,y){const G=gard;if(!G||!G.lp)return false;for(const L of G.lp)if(bogLPAt(x,y,L)<LP.foot)return true;return false}
/* a laid plank holds only if it rests on something: one of its ends on firm ground or the boardwalk, or on a plank that does. One that rests on
   nothing sinks while you stand on it (LP.sink s) and is gone; the piles it came from fill again while you're away */
function bogLPEnds(L){const ux=Math.cos(L.a),uy=Math.sin(L.a),h=L.len/2-.2;return[[L.x-ux*h,L.y-uy*h],[L.x+ux*h,L.y+uy*h]]}
function bogLPFirm(x,y){const G=gard,k=Math.floor(x)+Math.floor(y)*W;if(k<0||k>=N)return false;if(G.bwT&&G.bwT[k]&&!(G.bwGap&&G.bwGap[k])){for(const[a,b,c,d]of G.bw){const dx=c-a,dy=d-b,L2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/L2));if(Math.hypot(x-a-dx*t,y-b-dy*t)<BOG_FOOT)return true}}
  return!bogSoft(k)&&!(G.wet&&G.wet[k])&&!solid[k]}
function bogLPHold(G){for(const L of G.lp)L.hold=L.anc==='firm'||bogLPEnds(L).some(e=>bogLPFirm(e[0],e[1]));let ch=1;while(ch){ch=0;for(const L of G.lp){if(L.hold)continue;if(L.anc&&L.anc.hold&&G.lp.includes(L.anc)){L.hold=1;ch=1;continue}if(G.lp.some(M=>M!==L&&M.hold&&bogLPEnds(L).some(e=>bogLPAt(e[0],e[1],M)<LP.touch)||M!==L&&M.hold&&bogLPEnds(M).some(e=>bogLPAt(e[0],e[1],L)<LP.touch))){L.hold=1;ch=1}}}}
function bogLPTick(dt){const G=gard;if(!G||!G.crag||!G.lp)return;bogLPHold(G);
  for(const L of G.lp.slice()){if(L.hold||bogLPAt(P.x,P.y+.15,L)>=LP.foot||P.fly||P.drop)continue;L.sink=(L.sink||0)+dt/LP.sink;if(Math.random()<dt*6)parts.push({x:L.x+rnd(-1.2,1.2)*Math.cos(L.a),y:L.y+.2+rnd(-1.2,1.2)*Math.sin(L.a),vx:rnd(-.3,.3),vy:rnd(-.4,0),life:rnd(.3,.5),c:'#3a2c1c',s:rnd(.04,.08)});
    if(L.sink>=1){G.lp.splice(G.lp.indexOf(L),1);sfx('stepmud');burst(L.x,L.y+.2,12,'#3a2c1c',3)}}
  /* the piles: each spot a plank first lay fills again once it's empty and you're out of sight of it */
  for(const[sx,sy,sa]of G.lpPile||[]){if(Math.hypot(P.x-sx,P.y-sy)<LP.away||G.lp.some(L=>Math.hypot(L.x-sx,L.y-sy)<.8))continue;G.lp.push({x:sx,y:sy,a:sa,len:LP.len,v:(G.lpV=(G.lpV||200)+1)})}}
function bogLPLay(G){G.lp=[];const rn=gRng(5531),add=(x,y,a)=>G.lp.push({x,y,a,len:LP.len,v:G.lp.length});
  /* three lying on the firm ground by the start, close enough to try them straight away; one more at each side path's end */
  {const[sx,sy]=L1.start;let n=0;for(let tr=0;tr<400&&n<3;tr++){const a=rn()*6.283,r=1.6+rn()*2.4,x=sx+Math.cos(a)*r,y=sy+Math.sin(a)*r,k=Math.floor(x)+Math.floor(y)*W;if(solid[k]||!G.firm[k]||G.bwT[k]||G.lp.some(L=>Math.hypot(L.x-x,L.y-y)<1.2))continue;add(x,y,Math.round(rn()*8)*Math.PI/4);n++}}
  for(const e of G.bwEnd||[]){const a=rn()*6.283,r=1+rn()*1.2;add(e[0]+Math.cos(a)*r,e[1]+Math.sin(a)*r,Math.round(rn()*8)*Math.PI/4)}
  const R=(G.ruins||[]).find(R=>R.pl);if(R)for(let i=0;i<3;i++)add(R.x+3.5,R.y+1.5+i*.45,0)/* the spares, stacked in the middle hut */
  if(G.arena&&G.arena.end){const[ex,ey]=G.arena.end,a0=Math.atan2(G.arena.y-ey,G.arena.x-ex)+Math.PI/2;for(let i=0;i<7;i++)add(ex-Math.cos(a0-Math.PI/2)*(1.2+i*.45)+Math.cos(a0)*(i%2?1:-1)*.4,ey-Math.sin(a0-Math.PI/2)*(1.2+i*.45),Math.round(a0/(Math.PI/4))*Math.PI/4)}/* a stack where the walk gives out, short of the tower */
  G.lpPile=G.lp.map(L=>[L.x,L.y,L.a])/* every spot a plank first lies is a pile that fills again */}
function bogLPKey(){const G=gard;if(!G||!G.crag||!G.lp||state!=='play'||P.fly||P.grabbed)return false;
  if(P.plank){/* lay it out ahead, the way he faces */const a=(P.d8??2)*Math.PI/4,ux=Math.cos(a),uy=Math.sin(a);let x=P.x+ux*(LP.len/2+.35),y=P.y+.15+uy*(LP.len/2+.35),sn=null;
    /* near another plank (or the walk's end) its near end snaps onto that one's end, so you see they're joined: joined planks hold, a loose one floats off and sinks */
    {const h=LP.len/2-.2,nx=x-ux*h,ny=y-uy*h;let bd=LP.snap;for(const M of G.lp)if(M.hold)for(const e of bogLPEnds(M)){const d=Math.hypot(e[0]-nx,e[1]-ny);if(d<bd&&(e[0]-P.x)*ux+(e[1]-P.y-.15)*uy>-.6){bd=d;sn=[e,M]}}
      for(const[a0,b0,c0,d0]of G.bw||[])for(const e of[[a0,b0],[c0,d0]]){const d=Math.hypot(e[0]-nx,e[1]-ny);if(d<bd&&bogLPFirm(e[0],e[1])){bd=d;sn=[e,'firm']}}
      if(sn){x+=sn[0][0]-nx;y+=sn[0][1]-ny}}
    if(isSolid(Math.floor(x),Math.floor(y)))return true;/* its near end rests where you stood: on firm ground, the boardwalk, or the plank under your feet */const fx=P.x,fy=P.y+.15,anc=sn?sn[1]:bogLPFirm(fx,fy)?'firm':G.lp.find(M=>M.hold&&bogLPAt(fx,fy,M)<LP.foot)||null;G.lp.push({x,y,a,len:LP.len,anc,v:(G.lpV=(G.lpV||200)+1)});P.plank=0;sfx('crack');burst(x,y,8,'#3c2a1c',2);return true}
  const best=bogLPNear();if(!best)return false;
  G.lp.splice(G.lp.indexOf(best),1);P.plank=1;sfx('pickup');return true}
/* the plank in reach to lift, if any */
function bogLPNear(){const G=gard;if(!G||!G.crag||!G.lp||P.plank)return null;let best=null,bd=LP.reach;for(const L of G.lp){const d=bogLPAt(P.x,P.y+.15,L);if(d<bd){bd=d;best=L}}return best}
/* a plank: one long board in the walnut ramp with a black outline, at any angle */
function bogLPArt(L){if(L.art)return L.art;const len=Math.round(L.len*16),Wd=6,ca=Math.cos(L.a),sa=Math.sin(L.a),R=Math.ceil(len/2)+4,W0=R*2,c=document.createElement('canvas');c.width=W0;c.height=W0;
  const g=c.getContext('2d'),id=g.createImageData(W0,W0),D=id.data,K=new Uint8Array(W0*W0),WD=[[24,18,14],[36,24,18],[63,43,35],[81,57,45],[103,75,59]],hs=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233+L.v*3.7)*43758.5453;return v-Math.floor(v)};
  for(let y=0;y<W0;y++)for(let x=0;x<W0;x++){const dx=x+.5-R,dy=y+.5-R,sp=dx*ca+dy*sa,dp=-dx*sa+dy*ca;if(Math.abs(sp)>len/2||Math.abs(dp)>Wd/2)continue;const cc=Math.min(Wd-1,Math.floor(dp+Wd/2));let v=cc===0?3:cc===Wd-1?1:2;if(hs(cc,Math.floor(sp/3))<.12)v--;if(Math.abs(sp)>len/2-1)v=Math.min(v,1);const q=x+y*W0;K[q]=1;const C=WD[Math.max(0,v)];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  for(let y=1;y<W0-1;y++)for(let x=1;x<W0-1;x++){const q=x+y*W0;if(K[q])continue;if(K[q-1]||K[q+1]||K[q-W0]||K[q+W0]){D[q*4]=0;D[q*4+1]=0;D[q*4+2]=0;D[q*4+3]=255}}
  g.putImageData(id,0,0);return L.art={c,R}}
function bogLPDraw(i0,i1,j0,j1){const G=gard;if(!G||!G.lp)return;const u=Math.max(1,Math.round(TS/16));ctx.save();ctx.imageSmoothingEnabled=false;
  for(const L of G.lp){if(L.x<i0-3||L.x>i1+3||L.y<j0-3||L.y>j1+3)continue;const A=bogLPArt(L),sk=L.sink||0;ctx.globalAlpha=1-sk*.7/* going under the mud */;ctx.drawImage(A.c,Math.round(X(L.x)-A.R*u),Math.round(Y(L.y)-A.R*u)+Math.round(sk*3)*u,A.c.width*u,A.c.height*u)}ctx.globalAlpha=1;
  ctx.restore()}
/* the plank he carries: across his chest in both arms, drawn over him */
function bogLPCarry(){if(!P.plank||!gard||!gard.crag)return;const u=Math.max(1,Math.round(TS/16)),A=bogLPCarry.A||(bogLPCarry.A=bogLPArt({a:0,len:LP.len*.8,v:7}));
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(A.c,Math.round(X(P.x)-A.R*u),Math.round(Y(P.y)-A.R*u-5*u),A.c.width*u,A.c.height*u);ctx.restore()}
piece('loose_plank',{kind:'prop',label:'Loose plank (bog: carry it, lay it any way you face)',studio:['loose_plank'],art:bogLPArt,drawnBy:'bogLPDraw (src/outdoors/bog.js), laid by bogLPLay, gard.lp lists them; carried: bogLPCarry'});
