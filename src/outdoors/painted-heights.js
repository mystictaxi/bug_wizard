// PAINTED MAPS' HEIGHTS (the map editor's Height brush and Ramp tool): layer h, per tile level 0..5 (+10 where a ramp is painted). Built into the
// shared ledge grid (LDG, src/world/ledges.js) the forest's terraces use, so walking, hopping off a lip, bugs on a face, the tilted view's real
// heights and the bot all come with it. Where the ground drops going south (toward the camera) the drop's rock face stands on the lower ground,
// one row per level, drawn by the ledges' own art (stacked taller for a bigger drop, tapering at its ends); every other edge (the sides, the
// north lip) is a ragged crag line on the floor. A ramp is a way up a one-level step: painted over the face (or its lip), it opens that column.
const PMH={cutBorrow:0/* 1: a swept-off corner shows the lower neighbour's ground; 0 (Gage, 'black corners'): it keeps its own, the 3D face curving round it (tilt-gl tglSub) */,slopes:0/* 1 brings the east/west scree slopes back */,ownRamps:1/* only painted ramps go up: no opening beside one where the face art tapers (Gage) */,lip:2/* art px of the crag line on a side or north edge */};
/* layer h's values: levels 0..5 as they always were (0..5, a ramp +10: 10..15), levels 6..10 (Gage, Dec 21: up to 10) as 20..24 and their ramps 30..34,
   so old maps read the same */
const PMH_MAX=10,pmHL=v=>v<10?v:v<20?v-10:v<30?v-14:v-24,pmHR=v=>v>=10&&v<20||v>=30,pmHV=(l,r)=>l<=5?l+(r?10:0):l+(r?24:14);
const pmLv=(G,k)=>{const v=G.pL&&G.pL.h?G.pL.h[k]:0;return pmHL(v)},pmRampAt=(G,k)=>G.pL&&G.pL.h&&pmHR(G.pL.h[k]);
// ONE HEIGHT TRUMPS WHAT'S BEHIND IT (Gage, Dec 21): the strip a plateau hides in tilt, as many rows north of it as its level, is base ground:
// any lower height or ramp painted there plays as the ground beyond it (pmBehindLv; the editor hatches it). Mask of those cells, from the painted levels as they stand.
function pmBehind(A,Wd,Hd){const M=new Uint8Array(A.length),Hn=A.length/Wd;
  
  for(let k=0;k<A.length;k++){const e=pmHL(A[k]);if(!e)continue;const x=k%Wd,y=(k/Wd)|0;
  for(let r=1;r<=e&&y-r>=0;r++){const q=x+(y-r)*Wd;if(pmHL(A[q])<e&&A[q])M[q]=1}}return M}
// what a hidden cell becomes: the ground beyond the strip (the first cell north of it that shows), never above the plateau that hides it. Behind a
// plateau's back edge that's base ground; a lower step tucked between higher ones fills up level with them (no pit left inside a stepped plateau)
function pmBehindLv(A,Wd,M,k){const x=k%Wd;let y=(k/Wd|0),f=0;for(let r=1;r<=PMH_MAX&&y+r<A.length/Wd;r++){const v=pmHL(A[x+(y+r)*Wd]);if(!M[x+(y+r)*Wd]&&v>pmHL(A[k]))f=Math.max(f,v)}
  while(y>=0&&M[x+y*Wd])y--;const n=y>=0?pmHL(A[x+y*Wd]):0;return Math.min(n,f)}
function pmBehindFix(A,Wd){const M=pmBehind(A,Wd,A.length/Wd),O=A.slice();for(let k=0;k<A.length;k++)if(M[k])A[k]=pmHV(pmBehindLv(O,Wd,M,k),0);return M}
function pmFlatBehind(G){const A=G.pL&&G.pL.h;if(A)pmBehindFix(A,W)}
function pmHasH(G){const A=G.pL&&G.pL.h;if(!A)return false;for(let k=0;k<A.length;k++)if(pmHL(A[k]))return true;return false}
function pmLedges(G,rx,ry,rw,rh,mark){const E=new Uint8Array(N),F=new Uint8Array(N),FH=new Uint8Array(N),RP=new Uint8Array(N),runs=[],ramps=[],cols=[];
  for(let k=0;k<N;k++)E[k]=pmLv(G,k);
  // each south drop, a column at a time: its lip row, the face's height (the drop, cut short where the lower ground changes level again), a ramp
  for(let x=rx;x<rx+rw;x++)for(let y=ry;y<ry+rh-1;y++){const a=E[x+y*W],b=E[x+(y+1)*W];if(a<=b)continue;let h=0;while(h<a-b&&y+1+h<ry+rh&&E[x+(y+1+h)*W]===b)h++;if(!h)continue;
    let rp=0;for(let r=0;r<=h;r++)if(pmRampAt(G,x+(y+r)*W))rp=1;if(rp&&a-b>1)rp=0/* a ramp climbs one level: chain them for more */;
    for(let r=1;r<=h;r++){const k=x+(y+r)*W;F[k]=r;FH[k]=h;if(rp)RP[k]=1}cols.push({x,l:y,h,rp})}
  // the faces: neighbouring columns of the same height whose lips step no more rows than the face is tall become one run (one piece of art)
  cols.sort((p,q)=>p.x-q.x||p.l-q.l);let prev=[],cur=[],cx=null;
  for(const C of cols){if(C.x!==cx){prev=cx===C.x-1?cur:[];cur=[];cx=C.x}const i=prev.findIndex(o=>o.h===C.h&&Math.abs(o.L[o.L.length-1]-C.l)<=C.h);let R;
    if(i>=0){R=prev[i];prev.splice(i,1)}else{R={own:1,x0:C.x,x1:C.x,L:[],rpA:[],h:C.h,sd:((C.x*7919+C.l*104729+C.h)>>>0)+1};runs.push(R)}R.x1=C.x;R.L.push(C.l);R.rpA.push(C.rp);cur.push(R)}
  for(const R of runs){R.rp=Uint8Array.from(R.rpA);delete R.rpA;const n=R.x1-R.x0+1;
    for(let c=0;c<n;)if(R.rp[c]){let e=c;while(e+1<n&&R.rp[e+1])e++;ramps.push({x0:R.x0+c,x1:R.x0+e,h:R.h,kind:1,y:R.L[c],sd:R.sd+c});c=e+1}else c++;
    // the art slopes the face down into a ramp's gap (as ldgGen); the forest let you walk where it showed less than half its height
    if(R.rp.some(v=>v)){const fh=R.h*16,TP=Math.round(12+fh*.4);for(let c=0;c<n;c++){if(R.rp[c])continue;let best=1e9,gw=0;for(let g=0;g<n;g++){if(!R.rp[g])continue;const d=g<c?(c*16+8)-(g*16+15):(g*16)-(c*16+8);if(d<best){best=d;let a0=g,a1=g;while(a0>0&&R.rp[a0-1])a0--;while(a1<n-1&&R.rp[a1+1])a1++;gw=(a1-a0+1)*16}}if(best>=1e9)continue;
      const TI=Math.max(0,Math.min(TP*1.6,(gw-48)/2)),TO=TP*1.5+(TP*1.6-TI)*.6,u=Math.max(0,Math.min(1,(best-1+TI)/(TI+TO))),hf=u*u*(3-2*u);if(hf<.5&&!PMH.ownRamps){const x=R.x0+c;for(let r=1;r<=R.h;r++)RP[x+(R.L[c]+r)*W]=3}}}/* painted maps: only the ramps he paints go up (PMH.ownRamps); the art still eases into the gap */
    // under the wood's creep the rock isn't drawn, so it doesn't stop you either
    if(G.creep)for(let c=0;c<n;c++){const x=R.x0+c,l=R.L[c];let cv=0;for(let y=l;y<=l+R.h+1;y++)if(G.creep[x+y*W])cv=1;if(cv)for(let r=1;r<=R.h;r++)RP[x+(l+r)*W]=RP[x+(l+r)*W]||3}
    // nothing straddles it: no tree, pond or stone on the lip, the face or its foot; no tall grass on the rock
    for(let c=0;c<n;c++){const x=R.x0+c,l=R.L[c];mark(x,l-1,1,R.h+3,0);for(let r=1;r<=R.h;r++)G.grass[x+(l+r)*W]=0}}
  // the other edges (the sides and the north lip): nothing stands across them either
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(F[k])continue;for(const d of[1,-1,-W])if(E[k+d]!==E[k]&&!F[k+d]){mark(x,y,1,1,0);break}}
  const SL=pmSlopes(G,E,F,mark);LDG={E,F,FH,RP,runs,ramps,SLP:SL.SLP,SD:SL.SD}}
// THE SLOPES (Dec 21): a raised piece of ground falls away on its sides and back (east, west, north) as steep scree, half a tile a level,
// inside its own edge tiles (no ground taken outside it); only the south (toward the camera) stays a sheer face. Too steep to walk: from below it
// stops you like a face; walk onto it from the top and you slide down off it (ldgOk0 / ldgPlayer). A one-level step only gets a half-tile bevel.
// SD: per raised cell near such an edge, [dx,dy,n,D,base] each way it falls (n: cells to the edge counting itself, D: the drop); SLP: the cells
// you slide off (bits 1 east, 2 west, 4 north). Read by the floor art (pmSlopeArt) and the tilted view's ground (tglHeights cz).
function pmSlopes(G,E,F,mark){const SLP=new Uint8Array(N),SD=new Map(),Z=G.pz;if(!PMH.slopes)return{SLP:null,SD:null}/* no slopes (Gage, Dec 21: they looked walkable but weren't): every side but the south is sheer with a lit rim; only painted ramps go up */;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=x+y*W,e=E[k];if(!e||F[k])continue;let s=null;
    for(const[dx,dy,bit]of[[1,0,1],[-1,0,2]]/* east and west only: the north side is a sheer back edge with a lit rim (Gage) */)for(let n=1;n<=3;n++){const xx=x+dx*n,yy=y+dy*n;if(xx<0||yy<0||xx>=W||yy>=H)break;const q=xx+yy*W;if(E[q]===e&&!F[q])continue;
      if(E[q]>e||F[q]||Z&&!Z[q])break/* higher ground, a face, the wood's wall: no slope that way */;const D=e-E[q];if(n-1<=D/2){(s||(s=[])).push([dx,dy,n,D,E[q]]);if(D>=2&&n-.5<D/2)SLP[k]|=bit}break}
    if(s){SD.set(k,s);mark(x,y,1,1,0)}}
  return{SLP,SD}}
// how high the ground stands at a point (cx, cy in tiles, inside or on the edge of cell k) on a slope: the lowest of the ways it falls
/* a side slope's foot wanders in and out along its length (smooth noise), its crest stays put: a ragged edge, never a straight band. j: tiles the foot is pulled in */
function pmSlJ(dx,ex,al,D){const h=D/2,n=(f,sd)=>gVN(al*f,ex*.73+dx*5.1,sd);return[h*.32*(n(.9,771)*.75+n(3.1,772)*.25),h*.3*(n(.7,773)*.7+n(2.7,774)*.3)]}/* [foot pulled in, crest pulled out]: both edges wander, so it never reads as a straight band */
function pmSlopeZ(k,cx,cy){const s=LDG&&LDG.SD&&LDG.SD.get(k),e=LDG.E[k];if(!s)return e;const x=k%W;let z=e;
  for(const[dx,,n,D,b]of s){const ex=dx>0?x+n:x-n+1,t=dx>0?ex-cx:cx-ex,h=D/2,[j,c]=pmSlJ(dx,ex,cy,D);z=Math.min(z,b+Math.min(D,Math.max(0,(t-j)/(h-c-j)*D)))}return z}
/* the slopes' stones (Gage, Dec 21: "flat and angular instead of rocky"): a heap of chunky boulders, one art-px dark gap between neighbours,
   each lit on its top-left and dark toward its bottom-right (the moon's side, as the cliffs' blocks): tone 0..1, or -1 for a gap. World art px, so
   the stones run on across cells with no seams */
const PM_BLD={sz:7/* art px between stone centres */,gap:1.3/* the dark gap */};
function pmBoulder(gx,gy){const S=PM_BLD.sz,cx=Math.floor(gx/S),cy=Math.floor(gy/S),h=(a,b,c)=>{const v=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return v-Math.floor(v)};let d1=1e9,d2=1e9,ox=0,oy=0,r1=1;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X=cx+a,Y=cy+b,px=(X+.15+h(X,Y,1)*.7)*S,py=(Y+.15+h(X,Y,2)*.7)*S,r=.8+h(X,Y,3)*.5,dx=(gx+.5-px)/r,dy=(gy+.5-py)*1.25/r,d=Math.hypot(dx,dy);
    if(d<d1){d2=d1;d1=d;ox=dx;oy=dy;r1=r}else if(d<d2)d2=d}
  if(d2-d1<PM_BLD.gap)return -1;const l=Math.max(-1,Math.min(1,(-ox*.6-oy*.8)/(S*.55)));return Math.max(0,Math.min(1,.42+l*.34-d1/(S*2.2)*.2+(h(cx,cy,4)-.5)*.12))}
// the floor art of a slope cell: the cliffs' own rock (ldgRockV), its strata running along the slope, darker toward the foot, rubble at the foot, a lit rim along its crest
function pmSlopeArt(k){const C=gard._slc||(gard._slc=new Map());let c=C.get(k);if(c)return c;const s=LDG.SD.get(k),x0=k%W,y0=(k/W)|0;c=document.createElement('canvas');c.width=c.height=16;C.set(k,c);
  const g=c.getContext('2d'),id=g.createImageData(16,16),Dt=id.data,ST=LDG_ST,GC=LDG_GC.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
  for(let py=0;py<16;py++)for(let px=0;px<16;px++){const cx=x0+(px+.5)/16,cy=y0+(py+.5)/16,o=(px+py*16)*4;let f=2,crest=0,rr=0,al=0,DD=1;
    for(const[dx,,n,D]of s){const ex=dx>0?x0+n:x0-n+1,t=dx>0?ex-cx:cx-ex,h=D/2,[j,cc]=pmSlJ(dx,ex,cy,D),q=(t-j)/(h-cc-j);if(q<f){f=q;rr=(1-q)*D*16;al=cy*16+ex*37;DD=D}if(q>=1&&t-(h-cc)<1.5/16)crest=1}
    if(f>=1){if(crest){Dt.set(GC[4],o);Dt[o+3]=255}continue}
    const hsh=((Math.imul(px+x0*16,73856093)^Math.imul(py+y0*16,19349663))>>>0)%997/997;
    if(f<0){/* the foot: a few fallen stones on the ground, the rest left to the floor below */if(hsh<.35){Dt.set(ST[hsh<.12?2:0],o);Dt[o+3]=255}continue}
    let v=pmBoulder(x0*16+px,y0*16+py);if(v<0){Dt.set(ST[0],o);Dt[o+3]=255;continue}/* the dark gap between two stones */v=v*.8+ldgRockV(al,rr)*.2-(1-f)*.14;if(f>.92)v=Math.max(v,.55)/* the top of the rock catches the light */;Dt.set(ST[Math.max(0,Math.min(6,Math.round(v*6+.3)))],o);Dt[o+3]=255}
  g.putImageData(id,0,0);return c}
// the crag line on the floor along every edge that isn't a south face: dark rock a couple of art px wide on the higher side, its top lit, ragged
function pmEdgeDraw(i0,i1,j0,j1){if(!LDG||!gard||!gard.pz||!LDG.runs)return;const E=LDG.E,F=LDG.F,u=Math.max(1,Math.round(TS/16)),C=LDG_GC;
  if(LDG.SD){ctx.imageSmoothingEnabled=false;for(const k of LDG.SD.keys()){const i=k%W,j=(k/W)|0;if(i<i0-1||i>i1+1||j<j0-1||j>j1+1)continue;ctx.drawImage(pmSlopeArt(k),X(i),Y(j),16*u,16*u)}}
  for(let j=Math.max(1,j0);j<=Math.min(H-2,j1);j++)for(let i=Math.max(1,i0);i<=Math.min(W-2,i1);i++){const k=i+j*W;if(F[k])continue;const e=E[k],x=X(i),y=Y(j);
    for(const[d,sx,sy]of[[-1,0,0],[1,15,0],[-W,0,0]]){const q=k+d;if(E[q]>=e||F[q])continue;if(LDG.SD&&LDG.SD.has(k)&&LDG.SD.get(k).some(o=>o[0]===(d===1?1:d===-1?-1:0)&&o[1]===(d===-W?-1:0)))continue/* a slope falls that way: drawn above */;/* the lower ground is across this edge: the line on this (higher) side */
      for(let t=0;t<16;t++){const r=Math.sin((i*16+t)*.9+j*3.1)*Math.sin((j*16+t)*.37+i)*1.2,wd=PMH.lip+(r>.5?1:0),px=d===-W?x+t*u:x+(d<0?0:(16-wd)*u),py=d===-W?y:y+t*u;
        ctx.fillStyle=C[0];if(d===-W)ctx.fillRect(px,py,u,wd*u);else ctx.fillRect(px,py,wd*u,u);}}}
  pmRimDraw(i0,i1,j0,j1)}
/* THE RIM (Gage, Dec 21: "all edges need to be highlighted"): the highlands' rim (highlands.js, the cap's rimC) traced round every top: along
   each edge where the ground falls away (north, sides, the lip of a south face) and along a slope's crest, two art pixels on the high side, kept
   through the palette pass so it shows out of the torchlight too: you always see where a plateau begins and ends */
// the rim round every plateau top (Gage, Dec 21: "all edges need to be highlighted", then "natural moon lit stone, not a harsh thick line",
// and never black, or you lose where the edge is): a ragged lip of stones along the drop, each 3-6 art px long, 1 or 2 px deep, some set a
// pixel in, in the rock's moonlit tones (a lighter outer pixel on the deep ones), tiny dark joints between; never across or beside a ramp.
// Laid out once per map (pmRimLay), drawn by colour each frame.
const PM_RIMC=['#183165','#4d3d80','#3a5e83','#3a5e83','#3a5e83','#4d3d80'],PM_RIMUP={'#183165':'#4d3d80','#4d3d80':'#3a5e83','#3a5e83':'#806bb8'};
const pmHash=(a,b)=>{let h=Math.imul(a*374761393+b*668265263,1274126177)^0x5bd1e995;h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
const pmArc=r=>{const o=new Set;for(let n=0;n<=24;n++){const t=n/24*Math.PI/2;o.add(Math.round(16-r-.5+(r-.5)*Math.cos(t))+','+Math.round(r-.5-(r-.5)*Math.sin(t)))}return[...o].map(q=>q.split(',').map(Number))};
const PM_RIMR=4/* art px: how round a top's outside corners are */,PM_ARC=pmArc(PM_RIMR)/* the north-east corner's arc */;
function pmRimLay(){const E=LDG.E,F=LDG.F,FH=LDG.FH,RP=LDG.RP||new Uint8Array(N),SD=LDG.SD,L=new Map(),put=(c,i,j,x,y,w,h)=>{let a=L.get(c);if(!a)L.set(c,a=[]);a.push(i,j,x,y,w,h)};
  const fall=(k,dx,dy)=>SD&&SD.has(k)&&SD.get(k).some(o=>o[0]===dx&&o[1]===dy);
  /* no rim near a way down (Gage: not where the ramp declines): any ramp in the 3x3 round the top tile or the tile past the edge (and the face below it) */
  const rampN=c=>{const x=c%W;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const q=c+a+b*W;if(q>=0&&q<N&&Math.abs((q%W)-x)<=1&&RP[q])return 1}return 0};
  const D=[[0,-1],[0,1],[-1,0],[1,0]],has=new Uint8Array(N);/* bit per side with a rim */
  const lipLv=q=>F[q]?E[q]+(FH[q]||1):E[q];
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=i+j*W;if(F[k]){/* a face's own sides, where lower ground or a lower face stands beside it: the cliff's corner keeps its rim down to its foot (Gage: 'two different height tiers but you can't tell') */if(RP[k]||rampN(k))continue;const e=lipLv(k);D.forEach(([dx,dy],n)=>{if(dy)return;const q=k+dx;if(rampN(q))return;if(lipLv(q)<e)has[k]|=1<<n});continue}const e=E[k];if(!e||rampN(k))continue;
    D.forEach(([dx,dy],n)=>{const q=k+dx+dy*W;if(rampN(q)||(dy===1&&rampN(q+W)))return;if(fall(k,dx,dy))return;if(E[q]<e||(dy===1&&F[q])||(E[q]===e&&fall(q,dx,dy)))has[k]|=1<<n})}
  const stoneAt=(ln,w)=>PM_RIMC[Math.floor(pmHash(ln+3,w)*PM_RIMC.length)];
  for(let k=0;k<N;k++){const m=has[k];if(!m)continue;const i=k%W,j=(k/W)|0,N_=m&1,S_=m&2,W_=m&4,E_=m&8,R=PM_RIMR;
    D.forEach(([dx,dy],n)=>{if(!(m&1<<n))return;
      /* the stretch along this side, cut back where it meets a rimmed side round a corner (the arc takes that bit) */
      const lo=dy?(W_?R:0):(N_?R:0),hi=dy?(E_?16-R:16):(S_?16-R:16);
      const ln=dy?(j*2+(dy>0))*7919:(i*2+(dx>0))*104729,t0=dy?i*16:j*16;let s=-1,len=0,dp=1,inn=0,col='';
      for(let t=lo;t<hi;t++){const w=t0+t;if(len<=0){s++;const r=pmHash(ln,Math.floor(w/3)+s);len=3+Math.floor(pmHash(ln+1,w)*4);dp=dy||r<.45?2:1/* across the screen always two rows: tilted, one row drops out */;inn=pmHash(ln+2,w)<.3?1:0;col=stoneAt(ln,w)}
        len--;const joint=len===0&&pmHash(ln+4,w)<.45;const c=joint?'#183165':col;
        for(let d=0;d<dp;d++){const dd=d+inn,cc=d===0&&dp===2&&!joint?(PM_RIMUP[c]||c):c;/* d 0: the outer pixel, on the drop */
          if(dy)put(cc,i,j,t,dy<0?dd:15-dd,1,1);else put(cc,i,j,dx<0?dd:15-dd,t,1,1)}}});
    /* the outside corners: a quarter round of stones */
    for(const[on,fx,fy]of[[N_&&E_,0,0],[N_&&W_,1,0],[S_&&E_,0,1],[S_&&W_,1,1]]){if(!on)continue;const ln=k*31+fx*7+fy*13;
      for(const[ax,ay]of PM_ARC){const x=fx?15-ax:ax,y=fy?15-ay:ay,c=stoneAt(ln,ax);put(c,i,j,x,y,1,1);if(pmHash(ln+5,ax)<.45)put(PM_RIMUP[c]||c,i,j,x+(fx?1:-1)*(ax>11?0:0),y+(fy?-1:1),1,1)}}}
  pmSweep(E,F,put,stoneAt,L);
  return L}
/* lit like the cliff faces (Gage: it fades to black with them): each tile's light (wallLight) caps how bright its stones may be on the ramp
   navy, purple, steel, lilac; out of the light they go */
/* the far edges of a top sweep round in big curves (Gage: not a stair of tile corners): each level's top, with everything south of it counted in (so
   its face and the edges toward the camera stay as painted), is blurred (PM_SW.sig tiles) and what falls under PM_SW.T is cut away to the dark
   beyond the edge, a rim of stones following the new line. The ground under it is still tiles: only the picture rounds */
const PM_SW={sig:.5,T:.45,S:4,n:.16,f:1.3,ease:20/* px a line's end thins out over */,endC:10/* stones within 3 px or fewer: a line's end */,r:1.1/* tiles: every corner of a level's outline rounds to this radius (opened, then closed), straight runs kept */};
const pmNoise=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,h=(i,j)=>pmHash(i*7919+j*104729,13)*2-1,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return(h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v};
function pmSweep(E,F,put,stoneAt,L){const CUT=new Set;L.cut=new Map/* cell -> the lower cell its cut corner borrows ground from, and the cut pixels */;L.fill=new Map;const FILL=new Map/* pixel -> the highest level it fills up to */,FS=[],RM=new Set;const S=PM_SW.S,gw=W*S,gh=H*S,sg=PM_SW.sig*S,R=Math.ceil(sg*2.5),K=new Float32Array(2*R+1);let ks=0;for(let i=-R;i<=R;i++){K[i+R]=Math.exp(-i*i/(2*sg*sg));ks+=K[i+R]}for(let i=0;i<K.length;i++)K[i]/=ks;
  let mx=0;for(let k=0;k<N;k++)if(!F[k])mx=Math.max(mx,E[k]);
  const A=new Float32Array(gw*gh),B=new Float32Array(gw*gh);
  for(let e=1;e<=mx;e++){const inn=new Uint8Array(N);let any=0;for(let k=0;k<N;k++)if(!F[k]&&E[k]>=e){inn[k]=1;if(E[k]===e)any=1}if(!any)continue;
    for(let x=0;x<W;x++){let run=0;for(let y=0;y<H;y++){const k=x+y*W;if(inn[k]){run=3}else if(run>0){inn[k]=2;run--}}}
    let x0=W,x1=-1,y0=H,y1=-1;for(let k=0;k<N;k++)if(inn[k]){const x=k%W,y=(k/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    const pad=Math.ceil(R/S)+1,X0=Math.max(0,x0-pad)*S,X1=Math.min(W,x1+pad+1)*S,Y0=Math.max(0,y0-pad)*S,Y1=Math.min(H,y1+pad+1)*S;
    for(let gy=Y0;gy<Y1;gy++)for(let gx=X0;gx<X1;gx++)A[gx+gy*gw]=inn[((gx/S)|0)+((gy/S)|0)*W]?1:0;
    /* round every corner the same way, whichever way the plateau was painted (Gage: 'no sharp steps on the northern view'): an opening (shrink, then grow back) turns each outside corner
       into an arc of radius PM_SW.r, a closing (grow, then shrink) each inside corner; straight runs stay where they were painted. The small blur after only smooths the pixels */
    if(PM_SW.r>0){const rr=PM_SW.r*S,ri=Math.ceil(rr),O=[];for(let b=-ri;b<=ri;b++)for(let a=-ri;a<=ri;a++)if(a*a+b*b<=rr*rr)O.push(a,b);
      const mo=(src,dst,mx)=>{for(let gy=Y0;gy<Y1;gy++)for(let gx=X0;gx<X1;gx++){let v=mx?0:1;for(let n=0;n<O.length;n+=2){const x=gx+O[n],y=gy+O[n+1];const w=x<X0||y<Y0||x>=X1||y>=Y1?0:src[x+y*gw];if(mx?w>0:w<1){v=mx?1:0;break}}dst[gx+gy*gw]=v}};
      mo(A,B,0);mo(B,A,1);mo(A,B,1);mo(B,A,0)}
    for(let gy=Y0;gy<Y1;gy++)for(let gx=X0;gx<X1;gx++){let v=0;for(let i=-R;i<=R;i++){const q=Math.min(X1-1,Math.max(X0,gx+i));v+=K[i+R]*A[q+gy*gw]}B[gx+gy*gw]=v}
    for(let gy=Y0;gy<Y1;gy++)for(let gx=X0;gx<X1;gx++){let v=0;for(let i=-R;i<=R;i++){const q=Math.min(Y1-1,Math.max(Y0,gy+i));v+=K[i+R]*B[gx+q*gw]}A[gx+gy*gw]=v}
    for(let gy=Y0;gy<Y1;gy++)for(let gx=X0;gx<X1;gx++){const v=A[gx+gy*gw];if(v>.08&&v<.92)A[gx+gy*gw]=v+PM_SW.n*(pmNoise(gx/S/PM_SW.f,gy/S/PM_SW.f)+.5*pmNoise(gx/S/PM_SW.f*2.3+7,gy/S/PM_SW.f*2.3+3))}/* ragged, never a clean arc (Gage: 'more organic and irregular') */
    const V=(px,py)=>{const fx=Math.max(X0,Math.min(X1-1.001,px/16*S-.5)),fy=Math.max(Y0,Math.min(Y1-1.001,py/16*S-.5)),ix=fx|0,iy=fy|0,ax=fx-ix,ay=fy-iy,o=ix+iy*gw;return(A[o]*(1-ax)+A[o+1]*ax)*(1-ay)+(A[o+gw]*(1-ax)+A[o+gw+1]*ax)*ay};
    const TC=new Set;
    const own=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&!F[i+j*W]&&E[i+j*W]===e;
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const k=i+j*W;if(!own(i,j))continue;if(!inn[k-1]&&!inn[k+1])continue/* a finger a tile wide: left as painted */
      if(V(i*16+8,j*16+8)>.97&&V(i*16,j*16)>.9&&V(i*16+16,j*16)>.9)continue;
      const cut=(px,py)=>{const ci=Math.floor(px/16),cj=Math.floor(py/16);return own(ci,cj)&&V(px+.5,py+.5)<PM_SW.T};
      for(let py=0;py<16;py++)for(let px=0;px<16;px++){const X=i*16+px,Y=j*16+py;if(cut(X,Y)){CUT.add(k*256+py*16+px);TC.add(k);let m=L.cut.get(k);if(!m){let d=0;for(const[di,dj]of[[0,-1],[-1,0],[1,0],[-1,-1],[1,-1],[0,1]]){const q=k+di+dj*W;if(i+di>=0&&i+di<W&&!F[q]&&E[q]<e){d=[di,dj];break}}L.cut.set(k,m={d,p:[]})}m.p.push(px,py);continue}
        }}
    /* and the inside corners fill out the same way: where a lower step meets a higher one, its edge sweeps up into it, never a square notch (Gage) */
    const low=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&!F[i+j*W]&&!inn[i+j*W],fil=(px,py)=>{const ci=Math.floor(px/16),cj=Math.floor(py/16);return low(ci,cj)&&FL.has(ci+cj*W)&&V(px+.5,py+.5)>1-PM_SW.T};const FL=new Map;
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){if(!low(i,j))continue;let n=0,d=0;for(const[di,dj]of[[0,1],[-1,0],[1,0],[0,-1]]){const q=i+di+(j+dj)*W;if(i+di>=0&&i+di<W&&j+dj>=0&&j+dj<H&&!F[q]&&E[q]>=e&&inn[q]===1){n++;if(!d||E[q]===e)d=[di,dj]}}if(n>=2)FL.set(i+j*W,d)/* only a notch, with the higher ground on two sides */}
    for(const[k,d]of FL){const i=k%W,j=(k/W)|0;for(let py=0;py<16;py++)for(let px=0;px<16;px++){const X=i*16+px,Y=j*16+py;if(fil(X,Y)){let m=L.fill.get(k);if(!m)L.fill.set(k,m={d,e,p:[],z:new Uint8Array(256)});m.p.push(px,py);m.z[py*16+px]=e/* the highest level it fills up to: tilted, it stands that high */;FILL.set(X+Y*4096,e);continue}}}
    /* one rim line along the outline as it ends up, traced through every tile the sweep touched and their neighbours, so it never breaks (Gage: 'they aren't connected') */
    const T=new Set;for(const k of[...TC,...FL.keys()]){const i=k%W,j=(k/W)|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=W||jj>=H)continue;const q=ii+jj*W;if(!F[q]&&(E[q]===e||FL.has(q)))T.add(q)}}
    const ins=(X,Y)=>{const ci=Math.floor(X/16),cj=Math.floor(Y/16);if(ci<0||cj<0||ci>=W||cj>=H)return 0;const q=ci+cj*W,px=X-ci*16,py=Y-cj*16;if(CUT.has(q*256+py*16+px))return 1-0;if((FILL.get(X+Y*4096)|0)>=e)return 1/* only this level's fill: a lower one's lies below, hidden behind the top when tilted */;return!F[q]&&E[q]>=e?1:0},outOk=(X,Y)=>{const ci=Math.floor(X/16),cj=Math.floor(Y/16);if(ci<0||cj<0||ci>=W||cj>=H)return 0;return inn[ci+cj*W]!==2/* not the south face's side */};
    const IN=(X,Y)=>{const ci=Math.floor(X/16),cj=Math.floor(Y/16);if(ci<0||cj<0||ci>=W||cj>=H)return 0;const q=ci+cj*W,px=X-ci*16,py=Y-cj*16;if(CUT.has(q*256+py*16+px))return 0;return ins(X,Y)};
    const RPa=LDG.RP,rN=c=>{if(!RPa)return 0;const x=c%W;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const q=c+a+b*W;if(q>=0&&q<N&&Math.abs((q%W)-x)<=1&&RPa[q])return 1}return 0}/* a ramp's own face cells, and those beside it: no rim round them (round a ramp's top it drew a square box: Gage) */,rF=(X,Y)=>{const ci=Math.floor(X/16),cj=Math.floor(Y/16);if(ci<0||cj<0||ci>=W||cj>=H)return 0;const q=ci+cj*W;return F[q]&&rN(q)};
    for(const q of T){RM.add(q);const i=q%W,j=(q/W)|0;for(let py=0;py<16;py++)for(let px=0;px<16;px++){const X=i*16+px,Y=j*16+py;if(!IN(X,Y))continue;let o=0,vb=0,hb=0,io=0;for(const[a,b]of[[1,0],[-1,0],[0,-1],[0,1]])if(!IN(X+a,Y+b)&&!rF(X+a,Y+b)&&(b!==1||outOk(X+a,Y+b))/* only a south side can be a face's top: there the face draws the edge */&&!(b===1&&!((FILL.get(X+(Y+1)*4096)|0)>=e)&&E[q]>=e&&!FL.has(q)&&Math.floor((Y+1)/16)!==j)){o=1;if(b)vb=b;else hb=a;const oi=Math.floor((X+a)/16),oj=Math.floor((Y+b)/16),oq=oi+oj*W;if(oi>=0&&oj>=0&&oi<W&&oj<H&&!F[oq]&&E[oq]>0)io=1/* a lower tier beyond: an inner line, not the plateau's outline */}if(o){const c=stoneAt(q*7+5,X+Y);FS.push(c,i,j,px,py,io);if(vb&&py-vb>=0&&py-vb<16)FS.push(c,i,j,px,py-vb,io);if(hb&&px-hb>=0&&px-hb<16)FS.push(c,i,j,px-hb,py,io)/* two rows thick where it runs across: tilted, the far ground packs rows and a one-row line drops out (Gage: 'very broken up') */}}}}
  /* the straight rim's stones past the new line go; the top's own ground stays there (black would read as holes beside lit ground) */
  const nearF=(X,Y)=>{for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(FILL.has(X+a+(Y+b)*4096))return 1;return 0};
  if(CUT.size||FILL.size||RM.size)for(const[c,a]of L){let w=0;for(let n=0;n<a.length;n+=6){const i=a[n],j=a[n+1],x=a[n+2],y=a[n+3];if(x>=0&&y>=0&&x<16&&y<16&&CUT.has((i+j*W)*256+y*16+x))continue;if(FILL.size&&nearF(i*16+x,j*16+y))continue;if(RM.has(i+j*W))continue;for(let m=0;m<6;m++)a[w+m]=a[n+m];w+=6}a.length=w}
  /* where an inner line ends (a taller tier's side running out at its face), it thins out over its last PM_SW.ease px, never stops dead (Gage: 'ease these lines off'):
     the ends are the stones with few others round them; going back along the line from there, each stone stays by a dither that fills in with the distance */
  const SK=new Map;for(let n=0;n<FS.length;n+=6){const X=FS[n+1]*16+FS[n+3],Y=FS[n+2]*16+FS[n+4];SK.set(X+Y*4096,X)}
  const DI=new Map,Q=[];for(const[k,X]of SK){const Y=(k-X)/4096;let c=0,x0=9,x1=-9,y0=9,y1=-9;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)if(SK.has(X+a+(Y+b)*4096)){c++;x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}if(c<=PM_SW.endC&&y1-y0>x1-x0/* a line running north-south: tilted, it stands up the screen and stopped dead */){DI.set(k,0);Q.push(k)}}
  for(let h=0;h<Q.length;h++){const k=Q[h],d=DI.get(k);if(d>=PM_SW.ease)continue;const X=SK.get(k),Y=(k-X)/4096;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const q=X+a+(Y+b)*4096;if(SK.has(q)&&!DI.has(q)){DI.set(q,d+1);Q.push(q)}}}
  for(let n=0;n<FS.length;n+=6){const X=FS[n+1]*16+FS[n+3],Y=FS[n+2]*16+FS[n+4],d=DI.get(X+Y*4096);if(FS[n+5]&&d!=null&&d<PM_SW.ease&&pmHash(X*31+Y*977,29)>=(d+1)/(PM_SW.ease+1))continue;put(FS[n],FS[n+1],FS[n+2],FS[n+3],FS[n+4],1,1)}}
/* the rim's light, shared by everything that wears it (plateaus, buildings, huts): the step its ground's light lifts it to, never gone in the dark */
const rimCap=(i,j)=>{const v=wallLight(i+.5,j+.5,0)[0];return v>=.55?3:v>=.35?2:1},rimCol=(ci,c)=>PM_RIMRAMP[Math.max(1,Math.min(ci,c))]/* never the darkest navy: on the far tilted ground it read as gaps */;
const PM_RIMRAMP=['#183165','#4d3d80','#3a5e83','#806bb8'],PM_RIMCUT='#000000';
function pmRimDraw(i0,i1,j0,j1){const G=gard;if(!G)return;if(!G.rimL||G.rimL.E!==LDG.E){G.rimL=pmRimLay();G.rimL.E=LDG.E}const L=G.rimL,u=Math.max(1,Math.round(TS/16)),cap=new Map,B=new Map;const cut=[];
  const capAt=(i,j)=>{const k=i+j*W;let c=cap.get(k);if(c==null)cap.set(k,c=rimCap(i,j));return c};
  for(const[c,a]of L){const ci=Math.max(0,PM_RIMRAMP.indexOf(c));for(let n=0;n<a.length;n+=6){const i=a[n],j=a[n+1];if(i<i0-1||i>i1+1||j<j0-1||j>j1+1)continue;if(c===PM_RIMCUT){cut.push(X(i)+a[n+2]*u,Y(j)+a[n+3]*u);continue}const cc=rimCol(ci,capAt(i,j))/* never gone in the dark: the edge always shows (Gage, 'hard to make out') */;let o=B.get(cc);if(!o)B.set(cc,o=[]);o.push(X(i)+a[n+2]*u,Y(j)+a[n+3]*u)}}
  for(const[c,o]of B){ctx.fillStyle=c;for(let n=0;n<o.length;n+=2)ctx.fillRect(o[n],o[n+1],u,u)}
  /* where a sweep cuts a top's corner off, the lower ground beside it carries on in there (its own texture, never black) */
  const TM=ctx.getTransform();
  if(L.cut&&PMH.cutBorrow){ctx.imageSmoothingEnabled=false;for(const[k,m]of L.cut){const i=k%W,j=(k/W)|0;if(!m.d||i<i0-1||i>i1+1||j<j0-1||j>j1+1)continue;const sx=X(i+m.d[0]),sy=Y(j+m.d[1]),dx=X(i),dy=Y(j),p=m.p;
    for(let n=0;n<p.length;n+=2){let r=n;while(r+2<p.length&&p[r+3]===p[n+1]&&p[r+2]===p[r]+1)r+=2;const w=(p[r]-p[n]+1)*u;ctx.drawImage(ctx.canvas,TM.a*(sx+p[n]*u)+TM.e,TM.d*(sy+p[n+1]*u)+TM.f,TM.a*w,TM.d*u,dx+p[n]*u,dy+p[n+1]*u,w,u)/* the source in the canvas's own pixels (the view's transform applies only to where it lands) */;n=r}}}
  if(L.fill)for(const[k,m]of L.fill){const i=k%W,j=(k/W)|0;if(!m.d||i<i0-1||i>i1+1||j<j0-1||j>j1+1)continue;const sx=X(i+m.d[0]),sy=Y(j+m.d[1]),dx=X(i),dy=Y(j),p=m.p;
    for(let n=0;n<p.length;n+=2){let r=n;while(r+2<p.length&&p[r+3]===p[n+1]&&p[r+2]===p[r]+1)r+=2;const w=(p[r]-p[n]+1)*u;ctx.drawImage(ctx.canvas,TM.a*(sx+p[n]*u)+TM.e,TM.d*(sy+p[n+1]*u)+TM.f,TM.a*w,TM.d*u,dx+p[n]*u,dy+p[n+1]*u,w,u)/* the source in the canvas's own pixels (the view's transform applies only to where it lands) */;n=r}}
  B.forEach((o,c)=>{if(c==='#183165'||c==='#4d3d80'||c==='#3a5e83'||c==='#806bb8'){ctx.fillStyle=c;for(let n=0;n<o.length;n+=2)ctx.fillRect(o[n],o[n+1],u,u)}})/* the curve's stones over it */}
// his own cliff face (paint.assets.cliff, a PNG repeating across the face): laid over the ledge art's rock, keeping its outline and taper
function pmCliffSkin(R,c,y0){const G=gard,A=G&&G.pz&&G.pm&&G.pm.assets,I=A&&A.cliff&&pmImg(A.cliff);if(!I)return;const g=c.getContext('2d'),w=I.naturalWidth,h=I.naturalHeight,n=R.x1-R.x0+1;g.save();g.globalCompositeOperation='source-atop';g.imageSmoothingEnabled=false;
  for(let ci=0;ci<n;ci++){const top=(R.L[ci]+1)*16-y0,bot=top+R.h*16+2,wx=(R.x0+ci)*16;g.save();g.beginPath();g.rect(ci*16,top,16,bot-top);g.clip();for(let yy=top;yy<bot;yy+=h){const ox=-(wx%w);for(let xx=ci*16+ox;xx<ci*16+16;xx+=w)g.drawImage(I,xx,yy)}g.restore()}g.restore()}
// breathing room (Dec 21): every cliff edge, slope and building wall keeps its plants back so it reads. After all the planting (the fill, the
// plant brushes, his own plants from the fill), grass and weeds go from the tile right against any change of level (the foot and the top, every
// side), then thin out over two more tiles, ragged (the grass-fade rule): fewer, shorter tufts nearer the edge. Plants he placed by hand stay.
function pmBreath(G){const bd=G.pL&&G.pL.bd,L=LDG&&LDG.E?LDG:null;if(!L&&!bd)return;const Z0=new Uint8Array(N),E=L?L.E:Z0,F=L?L.F:Z0,RP=L?L.RP:Z0,SD=L&&L.SD||new Map(),R=3,d=new Float32Array(N).fill(R+1),q=[];
  const edge=k=>{if(F[k]&&!RP[k])return 1;if(SD.has(k))return 1;const x=k%W;for(const o of[1,-1,W,-W]){const j=k+o;if(j<0||j>=N||(o===1&&x===W-1)||(o===-1&&x===0))continue;if((F[j]&&!RP[j])||E[j]!==E[k]&&!RP[j]&&!RP[k]||bd&&!!bd[j]!==!!bd[k])return 1}return 0};
  for(let k=0;k<N;k++)if(edge(k)){d[k]=0;q.push(k)}
  for(let h=0;h<q.length;h++){const k=q[h],x=k%W;for(const[o,c]of[[1,1],[-1,1],[W,1],[-W,1],[W+1,1.41],[W-1,1.41],[-W+1,1.41],[-W-1,1.41]]){const j=k+o,jx=j%W;if(j<0||j>=N||Math.abs(jx-x)>1)continue;const v=d[k]+c;if(v<d[j]&&v<=R){d[j]=v;q.push(j)}}}
  const hs=(k,s)=>{let v=Math.imul(k*2654435761+s*40503,2246822519)>>>0;v^=v>>>13;return(v&65535)/65536};
  for(let k=0;k<N;k++){const v=d[k];if(v>R)continue;if(E[k]>0&&!F[k]){/* up on a plateau (Gage): only the lip tile itself thins, so what he paints on a top stays */if(v>0)continue;if(hs(k,3)<.5){G.grass[k]=0;if(G.weed)G.weed[k]=0}else if(G.grass[k]>1)G.grass[k]=1;continue}const f=v<.9?0:Math.max(0,Math.min(1,(v-.9)/(R-.9)+(hs(k,7)-.5)*.45));
    if(hs(k,3)>f){G.grass[k]=0;if(G.weed)G.weed[k]=0}else{if(G.grass[k]>1&&hs(k,5)>f)G.grass[k]=1;if(G.weed&&G.weed[k]&&hs(k,9)>f*f)G.weed[k]=0}}
  if(G.cust)G.cust=G.cust.filter(p=>p.pmAdd!=null||p.q.kind!=='plant'||d[Math.floor(p.x)+Math.floor(p.y)*W]>(E[Math.floor(p.x)+Math.floor(p.y)*W]>0?.5:1.5))}

// HILLS AND DIPS (Gage, Dec 21): soft rises and hollows with no ledge, up to about a level (layer hl: 1..10 a rise of a tenth of a level each,
// 21..30 a dip: the layers keep values under 52). Smoothed into one field (G.hill, levels per tile) so the edges blend; always walkable: nothing stops you, he, the trees and
// rocks ride it (tglElev), the tilted ground bends over it (tglHeights hz) and top-down shows it by the moon (lit toward the moon, dark away)
const PMHL={blur:3/* smoothing passes */,step:.1/* a level per brush step */,lit:3.2/* how strong the moon shading is (Gage: at .9 he couldn't tell they were there) */};
function pmHillsLay(G){const A=G.pL&&G.pL.hl;G.hill=null;if(!A||!A.some(v=>v))return;let F=new Float32Array(N);for(let k=0;k<N;k++){const v=A[k];F[k]=v>20?-(v-20)*PMHL.step:v*PMHL.step}
  for(let p=0;p<PMHL.blur;p++){const T=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=0,c=0;for(let b=-1;b<=1;b++)for(let d=-1;d<=1;d++){const xx=x+d,yy=y+b;if(xx<0||yy<0||xx>=W||yy>=H)continue;a+=F[xx+yy*W];c++}T[x+y*W]=a/c}F=T}
  for(let k=0;k<N;k++)if(solid[k]&&solid[k]!==11)F[k]=0;G.hill=F}
function pmHillAt(x,y){const F=gard&&gard.hill;if(!F)return 0;const fx=x-.5,fy=y-.5,i=Math.max(0,Math.min(W-2,Math.floor(fx))),j=Math.max(0,Math.min(H-2,Math.floor(fy))),u=Math.max(0,Math.min(1,fx-i)),v=Math.max(0,Math.min(1,fy-j)),k=i+j*W;
  return(F[k]*(1-u)+F[k+1]*u)*(1-v)+(F[k+W]*(1-u)+F[k+W+1]*u)*v}
/* top-down: each 2 art px block dithered toward the rock's dark blue where the ground leans away from the moon, a lit speck where it faces it */
function pmHillDraw(i0,i1,j0,j1){const G=gard;if(!G||!G.hill)return;const u=Math.max(1,Math.round(TS/16)),C=LDG_GC,BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  for(let j=Math.max(0,j0);j<=Math.min(H-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(W-1,i1);i++){const k=i+j*W;if(solid[k])continue;const c=G.hill[k];if(Math.abs(c)<.02&&Math.abs(G.hill[Math.min(N-1,k+1)])<.02&&Math.abs(G.hill[Math.min(N-1,k+W)])<.02)continue;
    for(let b=0;b<8;b++)for(let a=0;a<8;a++){const x=i+(a+.5)/8,y=j+(b+.5)/8,e=.25,gx=pmHillAt(x+e,y)-pmHillAt(x-e,y),gy=pmHillAt(x,y+e)-pmHillAt(x,y-e),s=(gx*.6+gy*.8)/(2*e)*PMHL.lit;/* + leans toward the moon (up and left) */
      const th=(BY[(a&3)+(b&3)*4]+.5)/16,hh=pmHillAt(x,y);if(s<=th*.9&&hh>.15&&th<hh*.35){ctx.fillStyle=C[1];ctx.fillRect(X(i)+a*2*u,Y(j)+b*2*u,2*u,2*u);continue}/* a rise's top catches a little light all over */if(s>th*.9){ctx.fillStyle=s>th*1.8?C[3]:C[2];ctx.fillRect(X(i)+a*2*u,Y(j)+b*2*u,2*u,2*u)}else if(-s>th*.9){ctx.fillStyle='#000';ctx.fillRect(X(i)+a*2*u,Y(j)+b*2*u,2*u,2*u)}}}}
// his body has width on a painted map's tiers too (Gage: 'can half clip through plateau tiers'): beside a higher tier or a face his shoulder stops at
// its edge, as the highlands' hlSideFit
function pmSideFit(){if(!gard||!gard.pz||!LDG||!LDG.E||P.drop||P.fly||P.bh!=null)return;const BW=.3,cy=Math.floor(P.y),a=Math.floor(P.x)+cy*W;for(const d of[-1,1]){const tx=Math.floor(P.x+d*BW),k=tx+cy*W;if(k===a||ldgOk(a,k)!==0||pmBackOk(a,k)===1)continue;P.x=d>0?tx-BW-.001:tx+1+BW+.001;if(P.vx*d>0)P.vx=0}}
// BEHIND A PLATEAU (Gage: 'I can only walk one tile deep behind it'). The tilted view draws a top where it is painted and hangs its face below,
// so the ground its cliff hides lies under the top's own back rows: as many rows as it is high, counted from its back edge. Those cells are
// both: the top for anyone up there, and the ground behind it for him when he walks in from behind (or falls off the back), hidden by the cliff
// and shown in the see-through circle. LDG.BK holds that ground's level + 1; P.bh is the level he stands at while back there.
const PMBK={me:0};
function pmBK(){const L=LDG;if(L.BK)return L.BK;const E=L.E,F=L.F,BK=L.BK=new Uint8Array(N);if(!gard||!gard.pz)return BK;
  /* one straight back wall per plateau (Gage, option 2): each raised mass, its tallest level deep from its northmost row; every column of it is
     ground behind down to that row (or to its first face) */
  const C=new Int32Array(N).fill(-1),lim=[];let nc=0;
  for(let k0=0;k0<N;k0++){if(C[k0]>=0||!(E[k0]>0||F[k0]))continue;const st=[k0];C[k0]=nc;let y0=H,mx=0;while(st.length){const k=st.pop(),x=k%W,y=(k/W)|0;if(y<y0)y0=y;if(!F[k]&&E[k]>mx)mx=E[k];
    for(const q of[x>0?k-1:-1,x<W-1?k+1:-1,k-W,k+W])if(q>=0&&q<N&&C[q]<0&&(E[q]>0||F[q])){C[q]=nc;st.push(q)}}lim.push(y0+mx);nc++}
  for(let x=0;x<W;x++)for(let y=1;y<H;y++){const k=x+y*W,n=k-W;if(F[k]||F[n]||C[k]<0)continue;const e=E[k],g=E[n];if(e<=g)continue;const L0=lim[C[k]];
    for(let r=0;y+r<L0&&y+r<H;r++){const q=x+(y+r)*W;if(E[q]<=g)break/* an inner tier's face inside the wall's line is ground behind too */;if(!BK[q])BK[q]=g+1}}return BK}
function pmBackOk(a,b){if(!gard||!gard.pz||!LDG||a===b)return-1;const BK=pmBK(),E=LDG.E,F=LDG.F;
  if(P.bh!=null){if(BK[b]&&BK[b]-1===P.bh)return 1;return!F[b]&&!BK[b]&&E[b]===P.bh?1:0}
  if(BK[b]&&!BK[a]&&!F[a]&&E[a]===BK[b]-1)return 1/* walking in from behind (or the side) at the ground's own level */;return-1}
function pmBackTrack(a,b){if(!gard||!gard.pz||!LDG)return false;const BK=pmBK(),E=LDG.E,F=LDG.F;
  if(P.bh!=null){if(!BK[b]&&!F[b]&&E[b]===P.bh)P.bh=null;return true/* this step was from behind: never a lip */}
  if(a!==b&&BK[b]&&!BK[a]&&!F[a]&&E[a]===BK[b]-1){P.bh=BK[b]-1;return true}return false}
// off a top's back edge: he falls its height straight down the screen, landing on the ground behind it, under the cliff
function pmBackDrop(a,b,h,T){if(!gard||!gard.pz||b!==a-W||LDG.F[b])return null;const BK=pmBK(),g=LDG.E[b],y1=P.y+(LDG.E[a]-g)-.45,q=Math.floor(P.x)+Math.floor(y1)*W;
  if(!(BK[q]&&BK[q]-1===g))return null;return{x0:P.x,y0:P.y,dx:0,y1,t:0,T:.12+.05*h/* a fall, quick (Gage) */,h,bh:g,e0:LDG.E[a]}}
// the ground level he walks at: behind a plateau, that ground's; on a face, none; else his tile's
function pmGroundLv(){if(P.bh!=null)return P.bh;if(!LDG)return-9;const k=Math.floor(P.x)+Math.floor(P.y)*W;return LDG.F[k]||(LDG.BK&&LDG.BK[k])?-9:LDG.E[k]}
// how far in under a plateau he is, behind it: from the first of its back rows in his column
function pmBackDepth(){const BK=pmBK(),x=Math.floor(P.x);let y=Math.floor(P.y);while(y>0&&BK[x+(y-1)*W])y--;return P.y-y}

/* a painted map's hills and plateau edges never change once it is laid out, but were worked out dot by dot every frame (several ms on a big
   map). They are drawn once per chunk of the map into a picture of its own, and that picture laid down after; a chunk not drawn yet (at most
   two made a frame) is drawn the old way meanwhile. A new layout or a change of scale starts them over. */
const PMST={cs:8/* tiles a side */,max:400/* chunks kept */,perF:2};
function pmStaticDraw(i0,i1,j0,j1){const G=gard;if(!G||!(G.hill||LDG&&G.pz&&LDG.runs))return;const T=ctx.getTransform(),CS=PMST.cs;
  let S=G.pmSt;if(!S||S.L!==LDG||S.h!==G.hill||S.a!==T.a||S.d!==T.d||S.ts!==TS){S=G.pmSt={m:new Map(),L:LDG,h:G.hill,a:T.a,d:T.d,ts:TS}}
  let made=0;const sv=ctx;
  for(let cy=Math.floor(Math.max(0,j0)/CS);cy<=Math.floor(Math.min(H-1,j1)/CS);cy++)for(let cx=Math.floor(Math.max(0,i0)/CS);cx<=Math.floor(Math.min(W-1,i1)/CS);cx++){
    const key=cx+cy*4096,x0=X(cx*CS),y0=Y(cy*CS);let c=S.m.get(key);
    if(c===undefined){if(made>=PMST.perF){ctx.save();ctx.beginPath();ctx.rect(x0,y0,CS*TS,CS*TS);ctx.clip();pmHillDraw(cx*CS,cx*CS+CS-1,cy*CS,cy*CS+CS-1);pmEdgeDraw(cx*CS,cx*CS+CS-1,cy*CS,cy*CS+CS-1);ctx.restore();continue}
      made++;c=pmStaticBake(cx,cy,CS,T,x0,y0);if(S.m.size>=PMST.max)S.m.delete(S.m.keys().next().value);S.m.set(key,c)}
    if(c){ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,x0,y0,c.width/T.a,c.height/T.d);ctx.restore()}}
  ctx=sv}
function pmStaticBake(cx,cy,CS,T,x0,y0){const c=document.createElement('canvas');c.width=Math.ceil(CS*TS*T.a);c.height=Math.ceil(CS*TS*T.d);const g=c.getContext('2d');
  g.setTransform(T.a,0,0,T.d,-T.a*x0,-T.d*y0);g.imageSmoothingEnabled=false;const sv=ctx;let n=0;
  /* only if something was drawn: an empty chunk keeps no picture */const o={fillRect:g.fillRect,drawImage:g.drawImage};g.fillRect=function(...a){n++;return o.fillRect.apply(g,a)};g.drawImage=function(...a){n++;return o.drawImage.apply(g,a)};
  ctx=g;try{pmHillDraw(cx*CS,cx*CS+CS-1,cy*CS,cy*CS+CS-1);pmEdgeDraw(cx*CS,cx*CS+CS-1,cy*CS,cy*CS+CS-1)}finally{ctx=sv}
  return n?c:null}
