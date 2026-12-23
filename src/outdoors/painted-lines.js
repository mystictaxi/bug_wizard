// PAINTED MAPS: streams past the wall, the map's edge style, fences and low walls, bridges (the map editor's Stream, Edge, Fence and Bridge tools).
// - A stream drawn on into the wood (or to the map's border) cuts a channel through it: the wall of leaves and the treetops part over its water,
//   no trunk stands in it, its banks stay the wood's wall (you can't walk them), and the water darkens to black the deeper in it runs.
// - Edge style (layer es) on the wood's wall: 0 the trees, 1 a rock cliff (high rock ground, its faces where the shared ledges show them),
//   2 deep water (dark, can't be entered). Painted on open ground it does nothing.
// - Fences (lines k 'fence', st 'wood'|'stone'): a post a tile along the line, rails (or a low dry-stone wall) to the next; blocks its tiles, thin.
// - Bridges (lines k 'bridge', two points bank to bank): planks two tiles wide over the water; on them the stream doesn't hold you or poison you.
const PML={fade:3.5/* tiles into the wood for a stream to go black */,cliff:3/* a rock cliff edge stands this many levels over the ground near it */};
const pmEs=(G,k)=>G.pL&&G.pL.es?G.pL.es[k]:0;
// how open a spot looks (the leaves, the treetops): the painted edge, opened over a channel's water and over an edge style that isn't trees
function pmVisF(x,y){const G=gard,F=pmF(x,y);if(!G.visV)return F;const fx=x-.5,fy=y-.5,i=Math.max(0,Math.min(W-2,Math.floor(fx))),j=Math.max(0,Math.min(H-2,Math.floor(fy))),u=Math.max(0,Math.min(1,fx-i)),v=Math.max(0,Math.min(1,fy-j)),k=i+j*W,V=G.visV;
  return Math.max(F,(V[k]*(1-u)+V[k+1]*u)*(1-v)+(V[k+W]*(1-u)+V[k+W+1]*u)*v)}
// before the trees: the cliff edge's heights go into the height layer; fences and bridges are laid (nothing else stands on them)
function pmLinesLay(G,rn,mark){const es=G.pL.es;
  if(es&&es.some(v=>v===1)){const h=G.pL.h||(G.pL.h=new Uint8Array(N));for(let k=0;k<N;k++){if(es[k]!==1||G.pz[k])continue;const x=k%W,y=(k/W)|0;let m=0;for(let b=-6;b<=6;b++)for(let a=-6;a<=6;a++){const q=x+a+(y+b)*W;if(q>=0&&q<N&&G.pz[q]&&es[q]!==1)m=Math.max(m,pmHL(h[q]))}h[k]=pmHV(Math.min(5,m+PML.cliff),0)}}
  if(es&&es.some(v=>v===2)){const wi=2+FLOORK.indexOf('water');G.wet=G.wet||new Uint8Array(N);for(let k=0;k<N;k++)if(es[k]===2&&!G.pz[k]){flOv[k]=wi;G.wet[k]=1;G.grass[k]=0;if(!solid[k])solid[k]=11}}
  G.fen=[];G.brg=new Uint8Array(N);G.brgs=[];
  for(const Ln of G.pm.lines||[]){if(!Ln.p||Ln.p.length<2)continue;const T=pmTiles(Ln.p);
    if(Ln.k==='fence'){for(let i=0;i<T.length;i++){const[x,y]=T[i],k=x+y*W;if(x<1||y<1||x>=W-1||y>=H-1)continue;const n=T[i+1],pv=T[i-1];G.fen.push({x,y,st:Ln.st||'wood',dx:n?n[0]-x:0,dy:n?n[1]-y:0,pdx:pv?x-pv[0]:0,pdy:pv?y-pv[1]:0,sd:(x*7919+y*31)>>>0});solid[k]=11;G.grass[k]=0;mark(x,y,1,1,0)}}
    else if(Ln.k==='bridge'){const a=Ln.p[0],b=Ln.p[Ln.p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,px=Math.round(-dy/l),py=Math.round(dx/l),cells=[];
      for(const[x,y]of T)for(const o of[0,1]){const xx=x+px*o,yy=y+py*o;if(xx<1||yy<1||xx>=W-1||yy>=H-1)continue;const k=xx+yy*W;if(!G.brg[k]){G.brg[k]=1;cells.push([xx,yy]);mark(xx,yy,1,1,0)}}G.brgs.push({cells,ns:Math.abs(dy)>Math.abs(dx),sd:(T[0][0]*131+T[0][1])>>>0})}}}
// the tiles a line runs through, a tile at a time (lines are drawn in 8-way runs on tile centres)
function pmTiles(p){const o=[];for(let i=0;i<p.length-1;i++){const[a0,b0]=p[i],[a1,b1]=p[i+1],n=Math.max(1,Math.round(Math.max(Math.abs(a1-a0),Math.abs(b1-b0))));for(let s=0;s<=n;s++){const x=Math.floor(a0+(a1-a0)*s/n),y=Math.floor(b0+(b1-b0)*s/n),l=o[o.length-1];if(!l||l[0]!==x||l[1]!==y)o.push([x,y])}}return o}
// after everything's laid: the open look over channels and edge styles; no wall trunk in the water or on a cliff; bridges never solid
function pmLinesAfter(G){const V=new Float32Array(N).fill(-9);let any=0;
  for(let k=0;k<N;k++){const x=k%W,y=(k/W)|0;if(pmEs(G,k)&&!G.pz[k]){V[k]=1;any=1;continue}if(!(G.strmId&&G.strmId[k])||pmF(x+.5,y+.5)>0)continue;any=1;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const q=x+a+(y+b)*W;if(q<0||q>=N)continue;V[q]=Math.max(V[q],.55-Math.hypot(a,b))}}
  G.visV=any?V:null;G._fm=null;if(any)G.edgeT=G.edgeT.filter(T=>{const x=Math.floor(T.x+.5),y=Math.floor(T.y+1);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const q=x+a+(y+b)*W;if(q>=0&&q<N&&(V[q]>-.6))return false}return true});
  for(let k=0;k<N;k++)if(G.brg&&G.brg[k]&&solid[k]===11&&!G.creep[k])solid[k]=0}
// drawn on the floor, after the water: a channel darkening into the wood, the cliff edge's rock top, the bridges' planks
function pmLinesFloor(i0,i1,j0,j1){const G=gard;if(!G||!G.pz)return;const u=Math.max(1,Math.round(TS/16)),B=PMG_B;
  for(let j=Math.max(0,j0);j<=Math.min(H-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(W-1,i1);i++){const k=i+j*W,es=pmEs(G,k);let a=0;
    if(es===1&&!G.pz[k]){/* the cliff's top: dark broken rock */const x=X(i),y=Y(j);for(let q=0;q<16;q+=2)for(let p=0;p<16;p+=2){const n=gVN((i*16+p)*.18,(j*16+q)*.18,911);ctx.fillStyle=LDG_GC[n>.62?3:n>.45?2:n>.3?1:0];ctx.fillRect(x+p*u,y+q*u,2*u,2*u)}continue}
    if(!((G.strmId&&G.strmId[k]||es===2)&&!G.pz[k]))continue;const fa=(px,py)=>Math.max(0,Math.min(1,-pmF(px,py)/PML.fade));
    /* the darkening worked out across the tile (at its corners, blended between), never one shade a tile: a shore of whole-tile steps showed (Gage, Dec 22) */
    const a00=fa(i,j),a10=fa(i+1,j),a01=fa(i,j+1),a11=fa(i+1,j+1);if(a00<=0&&a10<=0&&a01<=0&&a11<=0)continue;
    const x=X(i),y=Y(j);ctx.fillStyle='#000';for(let q=0;q<16;q++){const v=(q+.5)/16,l=a00+(a01-a00)*v,r=a10+(a11-a10)*v;for(let p=0;p<16;p++){a=l+(r-l)*(p+.5)/16;if(a*16>B[(p&3)+(q&3)*4])ctx.fillRect(x+p*u,y+q*u,u,u)}}}
  for(const R of G.brgs||[])for(const[x,y]of R.cells){if(x<i0-1||x>i1+1||y<j0-1||y>j1+1)continue;ctx.drawImage(pmPlankArt(R.ns),X(x),Y(y),16*u,16*u)}}
// a tile of planks: boards across the way you walk, dark seams, a rope rail's shadow at the sides
function pmPlankArt(ns){const K='_pl'+(ns?1:0);if(pmPlankArt[K])return pmPlankArt[K];const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d'),C=['#1c120a','#3a2614','#5a3c20','#7a5430'];
  for(let b=0;b<4;b++)for(let t=0;t<16;t++){const s=t+b*4,col=(t===3||t===0)?0:((b*7+t*3)%11===0?1:t===1?3:2);g.fillStyle=C[col];if(ns)g.fillRect(t,b*4,1,4);else g.fillRect(b*4,t,4,1)}
  g.fillStyle=C[0];for(let b=0;b<4;b++){if(ns)g.fillRect(0,b*4+3,16,1);else g.fillRect(b*4+3,0,1,16)}return pmPlankArt[K]=c}
// a fence post and its rails (or a low stone wall) to the next post, in its own small picture; lit like every prop
function pmFenceArt(st,dx,dy,pdx,pdy,run){const K=st+dx+','+dy+(run?'r'+pdx+','+pdy:'');const A=pmFenceArt.c||(pmFenceArt.c={});if(A[K])return A[K];const W0=48,H0=46,fx=24,fy=34,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d');
  const ln=(x0,y0,x1,y1,w,col)=>{g.fillStyle=col;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let s=0;s<=n;s++)g.fillRect(Math.round(x0+(x1-x0)*s/n),Math.round(y0+(y1-y0)*s/n),1,w)};
  const seg=(fx,fy,dx,dy)=>{if(st==='stone'){/* a low dry-stone wall, waist high (three courses, about the wood fence's height): rounded black-and-blue stones along the run */const n=Math.max(1,Math.round(Math.hypot(dx,dy)*3)),S=['#121624','#243048','#3a4a68','#56688a'];for(let r=0;r<3;r++)for(let s=0;s<=n;s++){const t=s/n,x=fx+dx*16*t+(r&1?2:0)-3,y=fy+dy*16*t-5-r*4;g.fillStyle=S[0];g.fillRect(x-1,y-1,8,6);g.fillStyle=S[1];g.fillRect(x,y,6,4);g.fillStyle=S[2+((s+r)&1)];g.fillRect(x+1,y,4,1)}}
    else{const C=['#140c06','#3a2412','#6a4422','#946436'];if(dx||dy){ln(fx,fy-11,fx+dx*16,fy+dy*16-11,2,C[1]);ln(fx,fy-11,fx+dx*16,fy+dy*16-11,1,C[2]);ln(fx,fy-5,fx+dx*16,fy+dy*16-5,2,C[1]);ln(fx,fy-5,fx+dx*16,fy+dy*16-5,1,C[2])}
      g.fillStyle=C[0];g.fillRect(fx-2,fy-15,5,16);g.fillStyle=C[1];g.fillRect(fx-1,fy-14,3,14);g.fillStyle=C[3];g.fillRect(fx-1,fy-14,1,13);g.fillStyle=C[2];g.fillRect(fx-1,fy-15,3,1)}};
  /* run: this section with the ones before and after it, the shape the torch rim is traced from, so the rim runs along the whole wall's outline and never down the joins between sections */
  if(run&&(pdx||pdy))seg(fx-pdx*16,fy-pdy*16,pdx,pdy);seg(fx,fy,dx,dy);if(run&&(dx||dy))seg(fx+dx*16,fy+dy*16,0,0);
  return A[K]={c,W0,H0,fx,fy}}
function pmFenceDraw(f){const A=pmFenceArt(f.st,f.dx,f.dy),R=pmFenceArt(f.st,f.dx,f.dy,f.pdx|0,f.pdy|0,1),u=Math.max(1,Math.round(TS/16)),wx=f.x+.5,wy=f.y+.6;gProp(A.c,A.W0,A.H0,X(wx)-A.fx*u,Y(wy)-A.fy*u,wx,wy,1,false,.5,R.c,false,A.c)/* rim traced from the run, kept to this section's own pixels */}
