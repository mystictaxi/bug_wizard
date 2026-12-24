// PAINTED FOREST MAPS (the map editor, src/editor/): a forest laid out from areas painted on the tile grid instead of one rectangle.
// A level file with a "paint" block (levels/README.md) runs the forest recipe, with these in place of its random trail, edge, ponds and stream:
//   z      the painted areas, one letter a tile, run-length coded ("w12c3.40"): . nothing (the wood's wall), w woods, c clearing, p pond
//   lines  [{k:'trail'|'stream'|'fall', p:[[x,y],...]}] (fall: the Waterfall tool's line, pond to pond): a trail or a poison stream drawn through those points (tile centres)
//   seed   the map's seed: the same painting fills the same way every time
// Unpainted ground is the wood's wall. Its edge is a smooth line (G.edgeF, a signed distance in tiles, + inside), so the painted tiles' steps
// round off; the creep, the wall's trunks, the canopy, collisions (pmPush) and what is drawn on the air (gInMap) all follow it.
const PM_CH={'.':0,w:1,c:2,p:3,l:4,s:5},PM_KEY='.wcpls'/* 4 lake, 5 sea (Gage, Dec 22): deep in the middle, a band of shallows */,PM_M=6/* tiles of wall round a painted map, outside its rect */;
const PM={trees:[0,1/95,1/1500,0]/* trees per tile by area (woods, clearing) */,edge:.35/* the edge grows out a little past the painted tiles */,wob:.8/* how much the edge wanders (tiles) */,rim:1/6/* trees per tile of edge */,keep:-.2/* the field on a painted wall tile is never above this */};
function pmDecode(s,n){const Z=new Uint8Array(n),re=/([.a-z])(\d*)/g;let i=0,m;while(i<n&&(m=re.exec(s||''))){const c=m[2]?+m[2]:1;Z.fill(PM_CH[m[1]]||0,i,Math.min(n,i+c));i+=c}return Z}
function pmEncode(Z){let s='',i=0;while(i<Z.length){let j=i;while(j<Z.length&&Z[j]===Z[i])j++;s+=PM_KEY[Z[i]]+(j-i>1?j-i:'');i=j}return s}
// any layer of small numbers (0-51), one a tile, run-length coded: a letter for the value (a=0 .. z=25, A=26 .. Z=51), then how many ("a120c3b")
const PM_RL='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
function pmRle(A){let s='',i=0;while(i<A.length){let j=i;while(j<A.length&&A[j]===A[i])j++;s+=PM_RL[Math.min(51,A[i])]+(j-i>1?j-i:'');i=j}return s}
function pmUnrle(s,n){const Z=new Uint8Array(n),re=/([a-zA-Z])(\d*)/g;let i=0,m;while(i<n&&(m=re.exec(s||''))){const c=m[2]?+m[2]:1;Z.fill(Math.max(0,PM_RL.indexOf(m[1])),i,Math.min(n,i+c));i+=c}return Z}
// points every .25 tiles along a drawn line
function pmSamples(p){const S=[];for(let i=0;i+1<p.length;i++){const[a,b]=p[i],[c,d]=p[i+1],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.25));for(let s=0;s<n;s++)S.push([a+(c-a)*s/n,b+(d-b)*s/n])}if(p.length)S.push(p[p.length-1]);return S}
// signed distance (tiles, + inside) from a mask, smoothed so corners round off; B: grows the shape by this, wob: noise on the edge
function pmField(M,B,wob,sd){const D1=new Float32Array(N),D0=new Float32Array(N),I=1e4,r2=Math.SQRT2;
  for(let k=0;k<N;k++){D1[k]=M[k]?I:0;D0[k]=M[k]?0:I}
  for(const D of[D1,D0]){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W;let v=D[k];if(!v)continue;if(x>0)v=Math.min(v,D[k-1]+1);if(y>0){v=Math.min(v,D[k-W]+1);if(x>0)v=Math.min(v,D[k-W-1]+r2);if(x<W-1)v=Math.min(v,D[k-W+1]+r2)}D[k]=v}
    for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const k=x+y*W;let v=D[k];if(!v)continue;if(x<W-1)v=Math.min(v,D[k+1]+1);if(y<H-1){v=Math.min(v,D[k+W]+1);if(x<W-1)v=Math.min(v,D[k+W+1]+r2);if(x>0)v=Math.min(v,D[k+W-1]+r2)}D[k]=v}}
  let F=new Float32Array(N);for(let k=0;k<N;k++)F[k]=M[k]?D1[k]-.5:-(D0[k]-.5);
  for(let p=0;p<2;p++){const T=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,c=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const xx=x+a,yy=y+b;if(xx<0||yy<0||xx>=W||yy>=H)continue;s+=F[xx+yy*W];c++}T[x+y*W]=s/c}F=T}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)F[x+y*W]+=B+(gVN(x*.21,y*.21,sd)-.5)*wob;return F}
// the field between tile centres
function pmF(x,y,F){F=F||gard.edgeF;const fx=x-.5,fy=y-.5,i=Math.max(0,Math.min(W-2,Math.floor(fx))),j=Math.max(0,Math.min(H-2,Math.floor(fy))),u=Math.max(0,Math.min(1,fx-i)),v=Math.max(0,Math.min(1,fy-j)),k=i+j*W;
  return(F[k]*(1-u)+F[k+1]*u)*(1-v)+(F[k+W]*(1-u)+F[k+W+1]*u)*v}
function pmN(x,y,F){const e=.3,gx=pmF(x+e,y,F)-pmF(x-e,y,F),gy=pmF(x,y+e,F)-pmF(x,y-e,F),l=Math.hypot(gx,gy)||1;return[gx/l,gy/l]}
// gardenLayout's forest, painted: the trails drawn, the wood's edge round what's painted (lay: puts a trail tile down)
function pmLayout(G,lay){const P=L1.paint,[rx,ry,rw,rh]=G.rect,rn=Math.random,Z=G.pz=pmDecode(P.z,N);G.pm=P;G.pL={};for(const k in P.L||{})G.pL[k]=pmUnrle(P.L[k],N)/* the editor's painted layers (src/editor/ed-panels.js ED_LAY) */;pmFlatBehind(G);pmWaterEdge(G);G.mclr=G.pL.mc||null;
  const xs=new Float32Array(H).fill(G.cx);for(const Ln of P.lines||[]){if(Ln.k!=='trail'||!Ln.p||Ln.p.length<2)continue;
    for(const[x,y]of pmSamples(Ln.p)){xs[Math.max(0,Math.min(H-1,Math.floor(y)))]=x;for(let b=-1.5;b<=1.5;b+=.5)for(let a=-1.5;a<=1.5;a+=.5){const d=Math.hypot(a,b);if(d>1.6||d>1.1&&rn()<.5)continue;lay(Math.floor(x+a),Math.floor(y+b))}}}
  G.trailX=y=>xs[Math.max(0,Math.min(H-1,Math.floor(y)))];/* the trail's x on a row (the stream and fountain templates ask) */
  const M=new Uint8Array(N);for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;M[k]=Z[k]||G.path[k]?1:0}
  for(const Ln of P.lines||[])if((Ln.k==='stream'||Ln.k==='fall')&&Ln.p)for(const[x,y]of pmSamples(Ln.p))for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const xx=Math.floor(x+a),yy=Math.floor(y+b);if(xx>=rx&&yy>=ry&&xx<rx+rw&&yy<ry+rh&&Z[xx+yy*W])M[xx+yy*W]=1}/* only over painted ground: into the wood it runs in a channel, its banks the wall (src/outdoors/painted-lines.js) */
  const F=G.edgeF=pmField(M,PM.edge,PM.wob,(P.seed||1)%997);for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(!M[k]&&!G.path[k])F[k]=Math.min(F[k],PM.keep)}/* a painted tile of wall is always wall: the smoothing rounds the edge but never melts a small patch away (Gage) */for(let k=0;k<N;k++)if(G.path[k])F[k]=Math.max(F[k],1);
  G.edgeD=null;G.edgeCs=[];G.edgeC=()=>[-1e9,0,0];G.creep=new Uint8Array(N);
  /* the wall's edge you walk into is the drawn edge itself, a smooth curve (wallPush), never a whole tile of it past what is drawn (Gage: an invisible wall where the wood seemed
     to go on with nothing to see); a tile is solid only where it lies wholly inside the edge, for whatever else walks */
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(F[k]<0&&!G.path[k]){G.grass[k]=0;G.creep[k]=1;if(Math.max(pmF(x,y,F),pmF(x+1,y,F),pmF(x,y+1,F),pmF(x+1,y+1,F))<0)solid[k]=11}}}
/* the player against the painted wall: held where the edge field reaches PM_WE (a hair inside what is drawn), pushed back along it so he slides round its curve */
const PM_WE=-.05;
function wallPush(o,r){const G=gard;if(!G||!G.pz||!G.edgeF)return;const v0=pmF(o.x,o.y),b=Math.max(0,(r||0)-.4);if(v0>=PM_WE+b)return;const q=PM_WE+b*(1-pmUnder(o.x,o.y,...pmN(o.x,o.y),v0))/* a body: its edge stops at the first trunks' fronts (they stand from .9 in), under the treetops a little further on */;const k=Math.floor(o.x)+Math.floor(o.y)*W;if(G.path&&G.path[k])return;
  for(let it=0;it<2;it++){const f=q-pmF(o.x,o.y);if(f<=0)return;const e=.08,gx=(pmF(o.x+e,o.y)-pmF(o.x-e,o.y))/(2*e),gy=(pmF(o.x,o.y+e)-pmF(o.x,o.y-e))/(2*e),g2=gx*gx+gy*gy;if(g2<1e-4)return;o.x+=gx*f/g2;o.y+=gy*f/g2}}
// after the grass: clearings mostly short turf, with the odd tall clump
function pmGrass(G){const Z=G.pz;for(let k=0;k<N;k++)if(Z[k]===2&&G.grass[k]&&!G.path[k]){const x=k%W,y=(k/W)|0;G.grass[k]=gVN(x*.3,y*.3,79)>.72?2:gVN(x*.5,y*.5,80)>.8?0:1}}
// a tree may stand here (by area, and never right on the edge: the wall's own trunks stand past it)
function pmTreeN(G,on){let n=0;for(let k=0;k<N;k++){if(on&&!on[k])continue;n+=PM.trees[G.pz[k]]||0;if(G.pz[k]&&G.edgeF[k]>=1.4&&G.edgeF[k]<2.4)n+=PM.rim}return Math.round(n)}/* the woods' trees, and a ragged row along the edge (the rectangle's treeline) */
function pmTreeOk(G,x,y,rn){const k=x+y*W,z=G.pz[k],F=G.edgeF[k];if(F<1.4||!PM.trees[z])return false;return z===1||rn()<.5}
// the painted ponds: each patch of pond tiles is its water, its shore smoothed round; G.pools gets one entry a pond (pt) so trees and rocks keep clear
const PM_WATER={3:'pond',4:'lake',5:'sea'},PMWD={wade:5/* tiles of shallows round a lake or the sea before it is too deep to wade (Gage: further out) */,clear:3/* tiles of bare shore round them: no grass, weeds or plants (Gage) */};
function pmPonds(G,mark){const Z=G.pz,M=new Uint8Array(N);for(let k=0;k<N;k++)M[k]=PM_WATER[Z[k]]?1:0;const F=pmField(M,.1,.5,((G.pm.seed||1)+17)%997),wi=2+FLOORK.indexOf('water'),seen=new Uint8Array(N);
  for(let k=0;k<N;k++)if(F[k]>0&&!solid[k]&&!G.path[k]){flOv[k]=wi;G.grass[k]=0;if(G.strmId&&G.strmId[k]){G.strmId[k]=0;G.strm[k]=0}}/* a stream runs into the pond: inside it the pond's water, the stream joining its shore */
  if(G.streams)for(const S of G.streams)S.stones=S.stones.filter(T=>F[Math.floor(T.x)+Math.floor(T.y)*W]<=0);
  for(let k=0;k<N;k++){if(seen[k]||flOv[k]!==wi||G.strmId&&G.strmId[k]||!(F[k]>0))continue;const st=[k];seen[k]=1;let x0=1e9,y0=1e9,x1=-1,y1=-1;
    while(st.length){const q=st.pop(),x=q%W,y=(q/W)|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);for(const n of[q-1,q+1,q-W,q+W])if(n>=0&&n<N&&!seen[n]&&flOv[n]===wi&&F[n]>0){seen[n]=1;st.push(n)}}
    mark(x0,y0,x1-x0+1,y1-y0+1,1);const kc={};for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const z=PM_WATER[Z[x+y*W]];if(z)kc[z]=(kc[z]||0)+1}const kind=Object.keys(kc).sort((a,b)=>kc[b]-kc[a])[0]||'pond'/* the kind most of it was painted as */;
    G.pools.push({x:(x0+x1+1)/2,y:(y0+y1+1)/2,r:Math.max(x1-x0+1,y1-y0+1)/2,sx:1,tiled:1,pt:1,b:[x0,y0,x1,y1],kind})}
  pmDeep(G)}
/* round a lake and the sea the shore is bare (Gage): no grass, weeds or plants within PMWD.clear tiles of the water (ragged), nor in its shallows; run after the plant brushes */
/* nothing grows inside the wall: painted grass or plants there made the wall read as open ground (Gage) */
function pmWallBare(G){const B=new Uint8Array(N);let any=0;for(let k=0;k<N;k++)if(solid[k]===11&&G.creep&&G.creep[k]){B[k]=1;any=1;G.grass[k]=0;if(G.weed)G.weed[k]=0}
  if(any&&G.cust)G.cust=G.cust.filter(p=>!(p.q&&p.q.kind==='plant'&&B[Math.floor(p.x)+Math.floor(p.y)*W]))}
function pmShoreClear(G){if(!G.pools)return;const wi=2+FLOORK.indexOf('water'),R=PMWD.clear,Z=G.pz,C=new Uint8Array(N);let any=0;
  for(const Q of G.pools){if(!Q.pt||Q.kind==='pond')continue;const[x0,y0,x1,y1]=Q.b;for(let y=Math.max(0,y0-R-1);y<=Math.min(H-1,y1+R+1);y++)for(let x=Math.max(0,x0-R-1);x<=Math.min(W-1,x1+R+1);x++){const k=x+y*W;if(C[k])continue;
    let d=9,ds=9;for(let b=-R-1;b<=R+1;b++)for(let a=-R-1;a<=R+1;a++){const xx=x+a,yy=y+b;if(xx<0||yy<0||xx>=W||yy>=H)continue;const q=xx+yy*W;if(flOv[q]===wi)if(Z[q]===4)d=Math.min(d,Math.hypot(a,b));else if(Z[q]===5)ds=Math.min(ds,Math.hypot(a,b))}
    /* the sea's beach (Gage): bare sand on the tile next to the water, plants may grow on its outer tile */if(ds<1.5+(gVN(x*.6,y*.6,914)-.5)*.5){C[k]=1;any=1;G.grass[k]=0;if(G.weed)G.weed[k]=0;continue}if(d>8)continue;
    /* eased into the ground, never cut at a tile's edge (Gage: no stair steps): bare near the water, then a band where the grass thins out tile by tile at random, short before it is full */
    const e=(d-(R-1.5+(gVN(x*.45,y*.45,913)-.5)*1.6))/3,h=ghs(x,y,917);if(e>=1)continue;if(e<=0||h>e){C[k]=1;any=1;G.grass[k]=0;if(G.weed)G.weed[k]=0}else if(h>e*.5){if(G.grass[k]>1)G.grass[k]=1;if(G.weed&&ghs(x,y,919)>e)G.weed[k]=0}}}
  if(any&&G.cust)G.cust=G.cust.filter(p=>!(p.q&&p.q.kind==='plant'&&C[Math.floor(p.x)+Math.floor(p.y)*W]))}
/* the deep water's edge you walk into is a smooth curve, never the tiles' stair steps (Gage): a distance field over the lake's, the sea's and the deep edge's water
   (G.deepF, tiles from dry ground, read blended between tile centres); the player is held where it reaches PMWD.wade (deepPush); only tiles well past it stay solid,
   for whatever else walks. Run late (after the edge's deep water is laid) */
function pmDeepField(G){if(!G.pz||!G.wet)return;const wi=2+FLOORK.indexOf('water'),Z=G.pz,big=k=>flOv[k]===wi&&(Z[k]===4||Z[k]===5||!Z[k]&&pmEs(G,k)===2);let any=0;for(let k=0;k<N;k++)if(big(k)){any=1;break}if(!any)return;
  const D=new Float32Array(N);for(let k=0;k<N;k++)D[k]=flOv[k]===wi?1e9:0;const c=1.4142;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W;let v=D[k];if(!v)continue;if(x>0)v=Math.min(v,D[k-1]+1);if(y>0){v=Math.min(v,D[k-W]+1);if(x>0)v=Math.min(v,D[k-W-1]+c);if(x<W-1)v=Math.min(v,D[k-W+1]+c)}D[k]=v}
  for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const k=x+y*W;let v=D[k];if(!v)continue;if(x<W-1)v=Math.min(v,D[k+1]+1);if(y<H-1){v=Math.min(v,D[k+W]+1);if(x<W-1)v=Math.min(v,D[k+W+1]+c);if(x>0)v=Math.min(v,D[k+W-1]+c)}D[k]=v}
  const F=new Float32Array(N);for(let k=0;k<N;k++){if(!big(k))continue;const es=!Z[k];F[k]=es?Math.max(D[k],PMWD.wade+2):D[k];if(solid[k]===11||!solid[k])solid[k]=F[k]>PMWD.wade+1.2?11:0}G.deepF=F}
function deepAt(x,y){const G=gard;return G&&G.deepF?pmF(x,y,G.deepF):0}
function deepPush(o){const G=gard;if(!G||!G.deepF)return;for(let it=0;it<2;it++){const f=deepAt(o.x,o.y)-PMWD.wade;if(f<=0)return;const e=.08,gx=(deepAt(o.x+e,o.y)-deepAt(o.x-e,o.y))/(2*e),gy=(deepAt(o.x,o.y+e)-deepAt(o.x,o.y-e))/(2*e),g2=gx*gx+gy*gy;if(g2<1e-4)return;o.x-=gx*f/g2;o.y-=gy*f/g2}}
/* a lake's or the sea's middle: past PMWD.wade tiles from any shore it is too deep to wade (held like a low wall, as the deep-water edge is) */
function pmDeep(G){const wi=2+FLOORK.indexOf('water'),D=new Float32Array(N).fill(1e9),q=[];for(let k=0;k<N;k++)if(flOv[k]!==wi){D[k]=0;q.push(k)}
  for(let i=0;i<q.length;i++){const k=q[i],x=k%W;for(const n of[k-1,k+1,k-W,k+W]){if(n<0||n>=N||(n===k-1&&x===0)||(n===k+1&&x===W-1))continue;if(D[n]>D[k]+1){D[n]=D[k]+1;q.push(n)}}}
  for(const Q of G.pools){if(!Q.pt||Q.kind==='pond')continue;const[x0,y0,x1,y1]=Q.b;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=x+y*W;if(flOv[k]===wi&&D[k]>PMWD.wade&&!solid[k])solid[k]=11}}}
/* a lake or the sea painted against the map's edge runs on out into the dark: the wall beyond it becomes deep water (the Edge tool's deep water), darkening away */
function pmWaterEdge(G){const[rx,ry,rw,rh]=G.rect,Z=G.pz;let es=G.pL.es;const wet=(x,y)=>{x=Math.max(rx,Math.min(rx+rw-1,x));y=Math.max(ry,Math.min(ry+rh-1,y));for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const xx=x+a,yy=y+b;if(xx<rx||yy<ry||xx>=rx+rw||yy>=ry+rh)continue;const z=Z[xx+yy*W];if(z===4||z===5)return 1}return 0}/* within 3 tiles: a strip of wall left between it and the edge still opens */;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W;if(Z[k])continue;const out=x<rx||y<ry||x>=rx+rw||y>=ry+rh,cx=Math.max(rx,Math.min(rx+rw-1,x)),cy=Math.max(ry,Math.min(ry+rh-1,y)),edge=Math.min(cx-rx,cy-ry,rx+rw-1-cx,ry+rh-1-cy)<=3;
    if(!(out||edge))continue;if(!wet(cx,cy))continue;if(!es)es=G.pL.es=new Uint8Array(N);if(!es[k])es[k]=2}}
// a painted pond's muddy rim: a ragged tile or so round its water
function pmPondRim(G,Q,q){const[x0,y0,x1,y1]=Q.b,wi=2+FLOORK.indexOf('water'),big=Q.kind==='lake'||Q.kind==='sea',sea=Q.kind==='sea',mi=2+FLOORK.indexOf(sea?'sand':'mud')/* the sea: a beach two tiles wide (Gage) *//* bare wet earth round the water, a wider band round a lake or the sea; mud's border is ragged, never a tile's straight edge */,R=big?3:2;for(let y=y0-R;y<=y1+R;y++)for(let x=x0-R;x<=x1+R;x++){if(x<1||y<1||x>=W-1||y>=H-1)continue;const k=x+y*W;if(flOv[k]===wi||solid[k]||G.path[k])continue;
  let d=9;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const q=k+a+b*W;if(q>=0&&q<N&&flOv[q]===wi)d=Math.min(d,Math.hypot(a,b))}if(d<(sea?2.5:big?2.2:1.2)+(gVN(x*.7,y*.7,q*31+11)-.5)*(sea?.7:1.2)){flOv[k]=mi;G.grass[k]=0}}}
// the drawn streams: the stream template through the drawn points, run on a few tiles at each end so it goes out under the wood
function pmStreams(G,rn,mark){for(const Ln of G.pm.lines||[]){if(Ln.k!=='stream'&&Ln.k!=='fall'||!Ln.p||Ln.p.length<2)continue;const fl=Ln.k==='fall'/* the Waterfall tool: a short run of water from a pond on the top to one at the foot, over the face (a fall) or down a slope (a cascade) */;const ext=(a,b)=>{const dx=a[0]-b[0],dy=a[1]-b[1],l=Math.hypot(dx,dy)||1;return[a[0]+dx/l*4,a[1]+dy/l*4]};
  /* on raised ground (painted heights) a stream keeps to its own level: where it crosses a south face it goes over it as a waterfall; where it
     meets higher ground on any other side (a slope, the back) it ends at the foot, as if it ran out of the rock, and starts again past it */
  for(const p of pmStreamCut(Ln.p,fl)){const inPond=q=>!!PM_WATER[G.pz[Math.floor(q[0])+Math.floor(q[1])*W]],a=fl||p.cut0||inPond(p[0])?[]:[ext(p[0],p[1])],e=fl||p.cut1||inPond(p[p.length-1])?[]:[ext(p[p.length-1],p[p.length-2])]/* run on under the wood, not past a pond it ends in */;
    const pts=[...a,...p,...e],o=a.length;strmLay(G,rn,mark,{pts,fix:pts.map((_,i)=>i).filter(i=>i>=o&&i<o+p.length),path:G.path,falls:(p.falls||[]).map(F=>({...F,seg:F.seg+o,near:1}))})}}}
// a stream's drawn points cut where it meets higher ground other than across a south face; each south face it crosses noted as a fall
function pmStreamCut(P,keep){const out=[];if(!LDG||!LDG.runs){out.push(P.map(q=>[q[0],q[1]]));return out}const E=LDG.E,F=LDG.F,lv=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*W;return k<0||k>=N?0:F[k]&&!LDG.RP[k]?-1:E[k]};
  let cur=[[P[0][0],P[0][1]]];cur.falls=[];let last=lv(P[0][0],P[0][1]);
  for(let i=0;i+1<P.length;i++){const[a,b]=P[i],[c,d]=P[i+1],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.25));let cut=null;
    for(let s=1;s<=n;s++){const x=a+(c-a)*s/n,y=b+(d-b)*s/n,v=lv(x,y);if(v<0||v===last||last<0){last=v;continue}
      /* a change of level not across a face (the face rows are -1): stop here; the next piece starts on the new level */if(keep){last=v;continue}/* a waterfall line runs on down the slope: a cascade */cut=[x,y];last=v;break}
    if(cut){cur.push([cut[0]-(c-a)/n*2,cut[1]-(d-b)/n*2]);cur.cut1=1;if(cur.length>=2)out.push(cur);cur=[[cut[0]+(c-a)/n*2,cut[1]+(d-b)/n*2]];cur.falls=[];cur.cut0=1}
    /* the faces this segment crosses: its lip column */for(let s=0;s<=n;s++){const x=a+(c-a)*s/n,y=b+(d-b)*s/n,k=Math.floor(x)+Math.floor(y)*W;if(k<0||k>=N||F[k]!==1||LDG.RP[k])continue;const R=LDG.runs.find(R=>Math.floor(x)>=R.x0&&Math.floor(x)<=R.x1&&R.L[Math.floor(x)-R.x0]===Math.floor(y)-1);if(R&&!cur.falls.some(f=>f.run===R))cur.falls.push({run:R,x:Math.floor(x),l:Math.floor(y)-1,h:R.h,seg:cur.length-1})}
    cur.push([c,d])}
  if(cur.length>=2)out.push(cur);return out.filter(p=>{let L=0;for(let i=0;i+1<p.length;i++)L+=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);return L>=2})}
// the wood's wall past the painted edge: trunks a tile or two out along the north; along the sides and the south three deep, the first right behind the stop line
const PMW={gap:3.2/* tiles between wall trees in one band */,gapX:2.2/* ... and from a tree in another band */};
function pmWall(G,rn,TS0){const F=G.edgeF,TK=[1,2,5,9,13],C=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const f=F[x+y*W];if(f>-.5||f<-6.4)continue;const[nx,ny]=pmN(x+.5,y+.5,F);/* the south side too, two deep like the sides: in the tilted view it stands in front of you, and a wall with no trunks read as open ground (Gage) */
    const band=ny>.6?(f>=-2&&f<=-.6?0:-1):f>=-2.2&&f<=-.9?1:f>=-4.2&&f<=-3?2:f>=-6.4&&f<=-5.2?3:-1;/* the first trunks stand right behind the line he stops at, so the wall reads where it begins (Gage: open-looking ground that was wall); three deep */if(band>=0)C.push([x,y,band,nx,ny,f])}
  for(let i=C.length-1;i>0;i--){const j=Math.floor(rn()*(i+1));[C[i],C[j]]=[C[j],C[i]]}const put=[];
  for(const[x,y,band,nx,ny,f]of C){if(put.some(q=>Math.hypot(q[0]-x,q[1]-y)<(q[2]===band||q[3]*nx+q[4]*ny<.5?PMW.gap:PMW.gapX)))continue;/* never crowded: apart along a band, and apart from the bands behind and in front too (Gage); where the wall narrows, trees from its other sides keep a band's spacing too (Gage: crammed together) */put.push([x,y,band,nx,ny]);const s=gLookApart(TS0,TK,Math.floor(rn()*TK.length),G.edgeT,x,y,3.5);
    G.edgeT.push({x,y,R:20,sd:s*7919,ck:'f'+s,v:TS0.indexOf(s),simple:1,lo:0,lx:x+.5+nx*(1-f),ly:y+.5+ny*(1-f)})}}
/* how much of a west or east edge this is, 0 to 1: there the wood is treetops with open ground under them. An island's sides are its solid block's: 0 */
function pmUnder(x,y,nx,ny,v){const s=Math.max(0,Math.min(1,(Math.abs(nx)-.6)/.3));if(!s)return 0;const E=fEdge(gard),k=Math.floor(x-nx*(v+.8))+Math.floor(y-ny*(v+.8))*W;return E&&E.K[k]===4?0:s}
// collisions: slide along the smooth edge, pushed back in along its normal
function pmPush(o,r){const v=pmF(o.x,o.y);if(v>=r+EDGE_T)return/* (past the furthest stop line: nothing to do; checking against r alone let him in to r, then threw him out to the stop line, every frame: the screen shook) */;const[nx,ny]=pmN(o.x,o.y),sf=Math.max(0,Math.min(1,(-ny-.3)/.5)),q0=r+EDGE_T*(1-sf)-EDGE_S*sf;const su=pmUnder(o.x,o.y,nx,ny,v),q=q0+(r-EDGE_U-q0)*su;/* a south edge (open ground to its north): he walks EDGE_S into it; the others stop him EDGE_T out, in front of the trunks standing along them; west and east he goes in under the treetops */if(v>=q)return;o.x+=nx*(q-v);o.y+=ny*(q-v)}
// ---- what the fill laid stays (paint.fill, written by the editor after each fill): {z: the areas it was laid on, t: [[x,y,look],...] trees, r: [[x,y,kind],...]
// boulders, s: bones}. Without it a map is laid out fresh from its seed; with it every tree, boulder and skeleton stands where it stood, those whose ground
// is now wall, water, trail, a ledge's face or newly painted clearing are gone, and new ones come only where woods were painted since.
function pmStands(G,x,y){const k=x+y*W,z=G.pz[k];return x>0&&y>0&&x<W-1&&y<H-1&&!!z&&!PM_WATER[z]&&G.edgeF[k]>.3&&!(G.path&&G.path[k])&&!(G.strmId&&G.strmId[k])&&!(LDG&&LDG.F[k]&&!LDG.RP[k])}
// No tree the game lays stands in the wood's wall, and the open ground between its trunk and any wall is TREE_GAP tiles past where the wall stops him, so he
// can always walk between them (Gage). Every outdoor map; the abbey's two corner trees (hold) are the wall there.
const TREE_GAP=2;
function treeGap(G,x,y){const g=TREE_GAP+EDGE_T,aw=1;for(let b=-1;b<=0;b++)for(let a=-aw;a<=aw;a++){const u=x+a+.5,v=y+b+.5;if(G.edgeF){if(pmF(u,v)<g+.5)return false;continue}
    const[rx,ry,rw,rh]=G.rect,n=Math.ceil(g+.5);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const c=x+a+i,d=y+b+j;if(Math.hypot(Math.max(0,Math.abs(i)-.5),Math.max(0,Math.abs(j)-.5))>=g+.5)continue;if(c<rx||d<ry||c>=rx+rw||d>=ry+rh||G.creep&&G.creep[c+d*W])return false}}return true}
function treeStands(G,t){return!!t.hold||treeGap(G,t.x,t.y)&&(!G.pz||pmStands(G,t.x,t.y))}
function treesClear(G){G.trees=G.trees.filter(t=>{if(!t.off)return true;pmTrunk(G,t,0);return false})}
function pmKeep(G,F,tree,rock){const Z0=pmDecode(F.z,N),RK=PM_ROCKS(),FR=new Uint8Array(N);FR.n=0;for(let k=0;k<N;k++)if(G.pz[k]===1&&Z0[k]!==1){FR[k]=1;FR.n++}G.fresh=FR;
  const ok=(x,y,tr)=>{const k=x+y*W;return pmStands(G,x,y)&&!solid[k]&&!(G.pz[k]===2&&Z0[k]!==2)&&(!tr||treeGap(G,x,y))},T=(F.t||[]).filter(([x,y])=>ok(x,y,1)),R=(F.r||[]).filter(([x,y,v])=>{const q=RK[v];if(!q)return false;for(let b=0;b<q[2];b++)for(let a=0;a<q[1];a++)if(!ok(x+a,y+b))return false;return true});
  for(const[x,y,v]of T)tree(x,y,0,pmTreeOf(G,x,y,v));for(const[x,y,v]of R){const q=RK[v],o={x,y,w:q[1],d:q[2],type:q[0],sd:q[3]};G.rocks.push(o);rock(o)}return FR}
/* noted once the trees and boulders are laid */
function pmLaid(G){const RK=PM_ROCKS();
  G.laid={z:pmEncode(G.pz),t:G.trees.map(t=>[t.x,t.y,pmTreeLook(G,t)]),r:G.rocks.filter(R=>!R.seat).map(R=>[R.x,R.y,RK.findIndex(r=>r[3]===R.sd)]).filter(r=>r[2]>=0)}}
// ---- hand edits (the editor's Select, Tree and Rock tools): paint.edits = {del:[[k,x,y],...], add:[{k,x,y,v},...]}, k 't' a tree, 'r' a boulder.
// Applied after everything is laid (pmEdits, just before the moon's shadows), so the fill's own random draws never shift: the same painting and
// seed give the same trees and rocks, and an edit only takes out or puts in the ones named. v is the look: a tree's trunk (PM_TK) and whether
// it is broken off (+5), a boulder's kind (PM_ROCKS).
const FOREST_TS=[11,23,37,41,53,67,71,89,97,103,113,127,131,151,163,173]/* the forest's trees, by seed */;
const PM_TK=[1,2,5,9,13]/* the forest's five trunks (indexes into the trees' seeds, TS0) */,PM_RW=[18,10,14,13,20,8,15,12]/* trunk widths, art px */;
const PM_ROCKS=()=>ROCK_KEEP.filter(r=>!ROCK_OFF_FOREST.includes(r[3]));
function pmTreeLook(G,t){return Math.max(0,PM_TK.indexOf(t.v))+(((t.sd>>>3)&1)?5:0)}
/* look v and pmTreeLook agree: a tree moved, or laid again from its note, keeps its look. Maps saved before they did (no paint.tv) had some looks the other way round: pmTreeV */
const pmTreeV=(ts0,v)=>((ts0[PM_TK[v%5]]*7919>>>3)&1)?(v+5)%10:v;
function pmTreeOf(G,x,y,v){const s=G.ts0[PM_TK[v%5]],b=s*7919,sd=b+(((b>>>3)&1)===(v>=5?1:0)?0:8);return{x,y,R:20+(s%7),sd,ck:'f'+s+'_'+((sd>>>3)&1),v:G.ts0.indexOf(s),simple:1,dt:1}}
function pmTrunk(G,t,on){const aw=PM_RW[(t.v??0)%8]/16+.2>=1?1:0;for(let b=-1;b<=0;b++)for(let a=-aw;a<=aw;a++){const x=t.x+a,y=t.y+b;if(x<0||y<0||x>=W||y>=H)continue;const k=x+y*W;if(on){solid[k]=11;G.grass[k]=0;if(G.weed)G.weed[k]=0}else if(solid[k]===11&&!(G.creep&&G.creep[k]))solid[k]=0}}
function pmEdits(G){const E=G.pm&&G.pm.edits;if(!E)return;const del=new Set((E.del||[]).map(d=>d.join(','))),RK=PM_ROCKS();
  G.trees=G.trees.filter(t=>{if(!del.has('t,'+t.x+','+t.y))return true;pmTrunk(G,t,0);return false});
  G.rocks=G.rocks.filter(R=>{if(!del.has('r,'+R.x+','+R.y))return true;for(let b=0;b<R.d;b++)for(let a=0;a<R.w;a++){const k=R.x+a+(R.y+b)*W;if(solid[k]===11)solid[k]=0}return false});
  (E.add||[]).forEach((A,i)=>{const x=Math.round(A.x),y=Math.round(A.y);if(x<1||y<1||x>=W-1||y>=H-1)return;
    if(A.k==='t'){if(!G.pz[x+y*W])return;/* wall painted over it: gone while the wall stands */const t=pmTreeOf(G,x,y,G.pm.tv?A.v||0:pmTreeV(G.ts0,A.v||0));t.pmAdd=i;G.trees.push(t);pmTrunk(G,t,1);for(let b=-3;b<=5;b++)for(let a=-4;a<=5;a++){const k=x+a+(y+b)*W;if(k>=0&&k<N&&Math.hypot(a,b)<1.2&&!solid[k])G.grass[k]=0}}
    else if(A.k==='r'){const RD=RK[(A.v||0)%RK.length],R={x,y,w:RD[1],d:RD[2],type:RD[0],sd:RD[3],pmAdd:i};for(let b=0;b<R.d;b++)for(let a=0;a<R.w;a++){const k=x+a+(y+b)*W;if(k<N){solid[k]=11;G.grass[k]=0;if(G.weed)G.weed[k]=0}}G.rocks.push(R)}
    else if(A.k==='s')seatPut(G,seatOf(x,y,A.v||0,{pmAdd:i}))/* a stump or low rock to rest on (seats.js) */;
    else if(A.k==='b'){const w=(A.v||0)>=2?2:1;G.bushes.push({x,y,w,sd:((x*7919+y*104729+(A.v||0)*31)>>>0)+1,pmAdd:i});for(let a=0;a<w;a++){const k=x+a+y*W;solid[k]=11;G.grass[k]=0;if(G.weed)G.weed[k]=0}}
    else if(A.k==='c'){const Q=pcFind(G,A.id);if(Q)pcPlace(G,Q,x,y,{pmAdd:i})}})}
