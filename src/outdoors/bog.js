// THE BOG (test map; design bible: Region layout, the Bog). Runs as the forest's builder with gard.crag set (the map flag kept its old name):
// flat open peat, lots of pools scummed with algae, a plank boardwalk winding up through it to Worb's hut, soft mud round the pools and in
// flats off the boardwalk. Stand in the soft mud and you sink: slower, then stuck, then under. Wiggle (left, right, left...) to pull free.
// The wading boots stop the sinking (BOOTS: Worb gives them at his hut; #boots starts with them). The mud keeps your foot tracks.
let BOOTS=/(^|[#&])boots\b/.test(location.hash)?1:0;
const BOG_WADE=1.2;/* tiles you can wade into a pool before it is too deep (the big pond: CRG_WADE) */
// ---- the layout, before the ponds: no ledges; Worb's hut on firm peat beside the boardwalk at the middle; a few gaps in the boardwalk
// where you cross the mud on foot
function bogLayout(G,rx,ry,rw,rh,rn,mark){LDG={E:new Uint8Array(N),F:new Uint8Array(N),FH:new Uint8Array(N),RP:new Uint8Array(N),runs:[],ramps:[]};
  const rowX=y=>{let a=-1,b=-1;for(let x=rx;x<rx+rw;x++)if(G.path[x+y*W]){if(a<0)a=x;b=x}return[a,b]};
  const hy=Math.round(ry+rh*.5),[,hb]=rowX(hy),hx=hb+6;G.isle={x:hx+3,y0:hy-3,x0:hx,x1:hx+6,yb:hy};mark(hx-3,hy-9,14,14,0);
  const gp=bogMudLay.gaps=[];for(const f of[.82,.66,.38]){const y=Math.round(ry+rh*f),[a,b]=rowX(y);if(a<0)continue;for(let yy=y-1;yy<=y+1;yy++)for(let x=a-2;x<=b+2;x++)G.path[x+yy*W]=0;gp.push({x:(a+b+1)/2,y:y+.5})}}
// soft mud: the boardwalk's gaps, and wide flats off it (too wide to cross without the boots: the shortcuts). Painted before the water
function bogMudLay(G,rn,blob){const[rx,ry,rw,rh]=G.rect;for(const g of bogMudLay.gaps||[])blob(g.x,g.y,2.3,'mud',(rn()*999)|0,k=>!G.path[k]);
  for(let q=0,tr=0;q<9&&tr<900;tr++){const r=4+rn()*4,x=rx+r+3+rn()*(rw-2*r-6),y=ry+r+3+rn()*(rh-2*r-8);let ok=1;
    for(let b=-r-2;b<=r+2&&ok;b++)for(let a=-r-2;a<=r+2;a++){const k=Math.floor(x+a)+Math.floor(y+b)*W;if(G.path[k]||solid[k])ok=0}if(!ok||G.isle&&Math.hypot(x-G.isle.x,y-G.isle.y0)<r+7||Math.hypot(x-L1.start[0],y-L1.start[1])<r+6)continue;
    blob(x,y,r,'mud',(rn()*999)|0,k=>!solid[k]&&!G.path[k]);q++}
  const mi=2+FLOORK.indexOf('mud'),F=bogMudLay.flat=new Uint8Array(N);for(let k=0;k<N;k++)if(flOv[k]===mi)F[k]=1}/* the mud laid here, kept apart from the pools' rims */
// the pools are too deep to wade past a tile or so: a smooth hold line in from each shore (the big pond's further out)
function bogDeep(o){const G=gard;if(!G||!G.crag)return;for(const Q of G.pools){const D=gPondD(Q,o.x,o.y);if(D>=1||D<1e-4)continue;const ex=o.x-Q.x,ey=o.y-Q.y,L=Math.hypot(ex,ey)/D,lim=1-(Q===G.lake?CRG_WADE:BOG_WADE)/L;if(D<lim){const s=lim/D;o.x=Q.x+ex*s;o.y=Q.y+ey*s}}}
// ---- sinking: in the soft mud you sink, slowing as you go; past halfway you're stuck and only wiggling pulls you up; all the
// way under and you die. Back on firm ground (or the boards) you rise out. The boots stop it.
function bogMud(dt){const G=gard;if(!G||!G.crag||P.fly||P.drop||state!=='play')return;bogPrints(0);bogDeep(P);
  const k=Math.floor(P.x)+Math.floor(P.y+.2)*W,inM=flOv[k]===2+FLOORK.indexOf('mud')&&!G.path[k],mv=Math.hypot(P.vx,P.vy);
  if(G.wet&&!G.wet[k]&&!G.path[k]&&mv>.5){P.fpD=(P.fpD||0)+mv*dt;if(P.fpD>.42){P.fpD=0;P.fpS=-(P.fpS||1);const a=Math.atan2(P.vy,P.vx);bogStep(P.x-Math.sin(a)*.1*P.fpS,P.y+.2+Math.cos(a)*.08*P.fpS,Math.abs(P.vx)>Math.abs(P.vy),inM)}}
  if(BOOTS||!inM){if(P.sink){P.sink=Math.max(0,P.sink-dt*.7);if(!P.sink)P.wgS=0}return}
  const was=P.sink||0;P.sink=Math.min(1,was+dt*(was>.55?.1:mv>.5?.1:.22));
  if(P.sink>.55){/* stuck: only wiggling (left, right, left ...) pulls you up */if(was<=.55){sfx('stuck');shake=Math.max(shake,.12)}P.x-=P.vx*dt;P.y-=P.vy*dt;const s=Math.abs(P.inx)>.5?Math.sign(P.inx):0;if(s&&s!==P.wgS){if(P.wgS)P.sink=Math.max(.1,P.sink-.12);P.wgS=s;burst(P.x+s*.3,P.y+.2,2,'#2a1c14',2)}}
  else{const sl=Math.min(.7,P.sink*1.1);P.x-=P.vx*dt*sl;P.y-=P.vy*dt*sl}
  if(P.sink>=1&&P.hp>0){P.hp=0;gameOver()}}
// the ground pass: foot tracks, the boardwalk, and the peat's umber mask
function bogGround(i0,i1,j0,j1){const G=gard;if(!G.crag)return;const u=Math.max(1,Math.round(TS/16));
  gDrawBoard(i0,i1,j0,j1,bogMudArt(),1);/* the mud, lit like the ground (black out of the light) */
  if(G.fpA){const A=G.fpA,sx=Math.max(0,(i0-1)*16),sy=Math.max(0,(j0-1)*16),w=Math.min(A.W0-sx,(i1-i0+3)*16),h=Math.min(A.H0-sy,(j1-j0+4)*16);if(w>0&&h>0){ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(A.c,sx,sy,w,h,Math.round(X(sx/16)),Math.round(Y(sy/16)),w*u,h*u);ctx.restore()}}/* the tracks: wet prints holding a little sky */
  gDrawBoard(i0,i1,j0,j1);bogGroundMask(i0,i1,j0,j1);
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
function bogPlants(G,rn){const[rx,ry,rw,rh]=G.rect,RD=GPI('reed'),mi=2+FLOORK.indexOf('mud');for(let k=0;k<N;k++){G.grass[k]=0;const v=G.weed[k];if(v&&!RD.includes(v-1))G.weed[k]=0;if(flOv[k]===mi)G.weed[k]=0}
  /* how far each tile is from open water (up to 4), for the grass that rings every pool */
  const dw=new Uint8Array(N).fill(9);for(let k=0;k<N;k++)if(G.wet[k])dw[k]=0;for(let it=0;it<4;it++)for(let k=W;k<N-W;k++)if(dw[k]>it+1&&(dw[k-1]===it||dw[k+1]===it||dw[k-W]===it||dw[k+W]===it))dw[k]=it+1;
  const HV=[...GPI('dock'),...GPI('sprig'),...GPI('butterbur')],pk=L=>1+L[Math.floor(rn()*L.length)],H=G.isle;
  for(let k=0;k<N;k++)if(dw[k]<=2&&flOv[k]===mi&&!(bogMudLay.flat&&bogMudLay.flat[k]))flOv[k]=-1;/* the pools' banks are sedge, not the forest's mud rim */
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(solid[k]||G.path[k]||G.wet[k]||flOv[k]===mi)continue;const d=dw[k],t=gVN(x*.25,y*.25,311);
    if(d<=2&&rn()<.95||d===3&&rn()<.8||d===4&&rn()<.5){G.grass[k]=d<=3&&rn()<.85?2:1;if(d<=3)(G.thick||(G.thick=new Uint8Array(N)))[k]=1}/* the pools ringed thick with sedge, thinning away from the water */
    else if(t>.4&&rn()<.55)G.grass[k]=t>.6&&rn()<.4?2:1;/* tufts over the open peat */
    if(H){const e=Math.hypot((x+.5-H.x)/1.2,y+.5-(H.yb-1));/* Worb's hut sits in a thicket: tall sedge, dock and butterbur close round it, a gap at the door */
      if(e<8.5&&!(Math.abs(x+.5-H.x)<2&&y>=H.yb)){G.grass[k]=2;(G.thick||(G.thick=new Uint8Array(N)))[k]=1;if(e>4.5&&rn()<(e<6.5?.55:.3))G.weed[k]=pk(HV)}}}}
// Worb's hut: walk up to it and you get the wading boots (for now: Worb himself isn't built)
function bogHut(){const G=gard;if(!G||!G.crag||BOOTS||!G.isle||state!=='play')return;if(Math.hypot(P.x-G.isle.x,P.y-(G.isle.yb+1.2))<2.2){BOOTS=1;P.sink=0;showBanner('WADING BOOTS','the mud no longer takes you')}}
// ---- the boardwalk: old planks laid along the trail on posts over the wet peat, sagging, some missing (where the forest has its dirt trail).
// Baked once for the whole map at 16 px a tile, drawn with the ground, marked as wood in the furniture mask so it takes the walnut ramp.
function bogBoardArt(){const G=gard;if(G.bwA!==undefined)return G.bwA;const S=16,P=G.path;let x0=W,y0=H,x1=-1,y1=-1;for(let k=0;k<N;k++)if(P[k]){const x=k%W,y=(k/W)|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  if(x1<0)return G.bwA=null;x0--;x1++;y1++;const W0=(x1-x0+1)*S,H0=(y1-y0+1)*S,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const WD=[[24,18,14],[36,24,18],[63,43,35],[81,57,45],[103,75,59]]/* the walnut ramp, darkest first: #241814 #3f2b23 #51392d #674b3b */,put=(x,y,C)=>{if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255},
    on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&P[x+y*W]===1,hs=(a,b,s)=>{const v=Math.sin(a*12.9898+b*78.233+s*7.13)*43758.5453;return v-Math.floor(v)};
  // the boardwalk as in the reference: two long planks side by side, narrow, running in straight runs that meet at an angle (no smooth curve);
  // under them a cross-board every so often, its ends showing on both sides; the planks' butt joints staggered, the odd one missing or cracked
  const PW=6,NP=2,HW=(PW*NP+NP-1)/2,GHC=GHM[2].match(/\w\w/g).map(s=>parseInt(s,16)),SEG=7,nx=y=>{const a=Math.floor(y/SEG)*SEG,f=(y-a)/SEG,X0=G.trailX?G.trailX(a):(x0+x1)/2,X1=G.trailX?G.trailX(a+SEG):X0;return X0+(X1-X0)*f};
  for(let py=y0*S;py<(y1+1)*S;py++){const ty=Math.floor(py/S),l0=Math.round(nx(py/S)*S-HW),ok=x=>on(Math.floor(x/S),ty);
    if(py%22<2&&ok(l0+HW))for(const[xa,xb]of[[l0-4,l0-1],[l0+NP*(PW+1)-1,l0+NP*(PW+1)+2]])for(let x=xa;x<=xb;x++)put(x-x0*S,py-y0*S,WD[py%22?0:2]);/* a cross-board's ends */
    for(let n=0;n<NP;n++){const len=48+Math.floor(hs(n,0,11)*16),off=Math.floor(hs(n,1,12)*len),seg=Math.floor((py+off)/len),sy0=(py+off)%len,miss=hs(n,seg,1)<.05,cr=hs(n,seg,5)<.1;if(miss)continue;
      const xa=l0+n*(PW+1);for(let c=0;c<PW;c++){const x=xa+c;if(!ok(x))continue;
        let v=c===0?3:c===PW-1?1:2;if(sy0===0)v=3;if(sy0===len-1)v=0;/* the joint: lit end, dark butt */
        if(hs(x,py>>2,6)<.08)v--;if(hs(seg,x,7)<.1&&hs(x,py>>3,7)<.5)v=Math.max(0,v-1)/* grain and stains */;if(cr&&c===2&&sy0>4&&sy0<len-6)v=0;put(x-x0*S,py-y0*S,WD[Math.max(0,Math.min(4,v))]);
        if(hs(x,py,8)<.02)put(x-x0*S,py-y0*S,GHC)/* moss in the grain */}}}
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
function bogRain(dt){const G=gard;if(!G||!G.crag||state!=='play'){if(bogRain.lit){bogRain.lit=0;setUnlit(0)}return}const R=G.rain||(G.rain={k:1,on:1,sw:t+50+Math.random()*20,d:[],s:[],first:1});/* raining hard when you arrive, then it eases off into showers */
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
function bogRainSnd(){if(!AC||!noiseBuf)return;let S=bogRainSnd.s;if(!S){const src=AC.createBufferSource(),f=AC.createBiquadFilter(),f2=AC.createBiquadFilter(),g=AC.createGain();src.buffer=noiseBuf;src.loop=true;f.type='bandpass';f.frequency.value=2600;f.Q.value=.5;f2.type='lowpass';f2.frequency.value=5200;g.gain.value=0;src.connect(f);f.connect(f2);f2.connect(g);g.connect(master);src.start();S=bogRainSnd.s={g}}
  const R=gard&&gard.crag&&state==='play'&&gard.rain,k=R?Math.min(1.4,R.k):0;S.g.gain.setTargetAtTime(muted?0:.03*k,AC.currentTime,.4)}
