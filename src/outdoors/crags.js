// CRAGS (test map, Dec 11). The owner: a rocky, mountainous region, craggy formations crusted with lichen, a few huge gnarled dead trees,
// toxic flowers, very little grass; then (10:20 AM) most of it surrounded by very toxic water, a maze of terraced stones leading to Worb's hut
// on a little island in a big clearing at the centre; you wade the toxic water to reach him, and it hurts.
// The forest's builder and rules (gardenLayout/gardenProps with gard.crag), with its own ground and art:
//  - the terraces and the water (crgIsles; the forest's ledge code, LDG, for their south faces), the toxic water's sting (crgToxic)
//  - crags: jagged grey slabs and spires crusted with orange lichen (gCragArt), in clusters and packed round the edge
//  - a few gnarled dead trees: huge bleached set pieces, thick splintered trunks fanning up out of heaving gnarly roots (gStumpArt)
//  - Worb's hut (gHutArt), thrift and bane at the rocks' feet, a few short tufts of grass, worn flagstones (crgGroundTex)
const CRG_WADE=3;/* tiles you can wade into the pond before it is too deep (owner, Dec 10: "a few tiles") */
// the flat NES tones: rock (the boulders' three steps in a warm grey), orange lichen, bleached wood; K the outline
const CRG_K=[14,13,12],CRG_R=[[45,43,41],[96,92,88],[150,144,136],[196,190,178]],CRG_LCH=[[150,80,14],[220,146,36]],CRG_BN=[[70,68,62],[128,124,114],[184,180,166],[226,222,208]];
const CRG_LST=[[24,23,24],[36,34,34],[50,48,47],[66,63,61],[84,80,77],[104,99,95],[126,120,114]];/* the ledge faces' ramp before crgFlat */
// ---- the pond's depth: you stop where it gets too deep, the way a ledge's lip holds you (a smooth line CRG_WADE tiles in from the shore)
function crgDeep(o){const G=gard,Q=G&&G.lake;if(!Q||G.bw)return;/* the bog: bogDeep holds you, and lets you walk the boards */const ex=o.x-Q.x,ey=o.y-Q.y,D=gPondD(Q,o.x,o.y);if(D>=1||D<1e-4)return;
  const L=Math.hypot(ex,ey)/D/* the shore's distance along this ray: the outline scales with D */,lim=1-CRG_WADE/L;if(D<lim){const s=lim/D;o.x=Q.x+ex*s;o.y=Q.y+ey*s}}
// how deep the water is at tile k: over the boots at the shore, to the knee the last tile and a half before the hold line
function crgWetD(k){const G=gard,Q=G.lake;if(!G.wet[k])return 0;if(!Q)return 1;const x=k%W+.5,y=(k/W|0)+.5,D=gPondD(Q,x,y);if(D>=1.05)return 1;const L=Math.hypot(x-Q.x,y-Q.y)/Math.max(D,1e-3);return(1-D)*L>CRG_WADE-1.5?1.6:1}
// ---- the NES flattening for the crags' ledge faces: nesFlat's three steps and outline, in the crags' grey, the lichen kept orange
const CRG_MSF=[[30,58,26],[62,104,40],[110,156,64]];/* moss, flat */
function crgFlat(c){if(!c||c._cf)return c&&c._cf;const w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data,o=document.createElement('canvas');o.width=w;o.height=h;const og=o.getContext('2d'),oi=og.createImageData(w,h),O=oi.data;
  const L=new Float32Array(w*h).fill(-1),ls=[];for(let q=0;q<w*h;q++){if(D[q*4+3]<128)continue;L[q]=Math.max(D[q*4],D[q*4+1],D[q*4+2]);ls.push(L[q])}if(!ls.length)return c._cf=o;ls.sort((a,b)=>a-b);const t1=ls[Math.floor(ls.length*.3)],t2=ls[Math.floor(ls.length*.82)];
  for(let q=0;q<w*h;q++){if(L[q]<0)continue;const x=q%w,y=(q/w)|0,edge=x===0||y===0||x===w-1||y===h-1||L[q-1]<0||L[q+1]<0||L[q-w]<0||L[q+w]<0,r=D[q*4],g=D[q*4+1],b=D[q*4+2],lc=r>g*1.25&&r>b*2,ms=g>r*1.25&&g>b*1.2;
    const C=L[q]<=2?[4,4,5]/* the foot's shadow */:L[q]>=230?CRG_R[3]/* the lit crest */:edge?CRG_K:lc?CRG_LCH[L[q]>150?1:0]:ms?CRG_MSF[L[q]>120?2:L[q]>80?1:0]:CRG_R[L[q]<t1?0:L[q]<t2?1:2];O[q*4]=C[0];O[q*4+1]=C[1];O[q*4+2]=C[2];O[q*4+3]=255}og.putImageData(oi,0,0);return c._cf=o}
// ---- the layout ("most of this region is totally surrounded with very toxic water so you have to navigate a sort of maze
// of terraced stones to get to worb's hut ... worb's hut at the center"; "there is still a big clearing at the center and worb's hut is on a little
// island"; "you have to walk through the toxic water and take damage in order to get to his hut"). Everything is toxic water except the stone:
//  - a 6x6 grid of cells, the middle four one big clearing; every other cell a terrace of stone standing out of the water, higher to the north
//    (CRG_HS rows of sheer south face, the forest's ledge code), the other sides meeting the water at its level (only south faces show in 3/4)
//  - a maze: the terraces joined by a spanning tree from the start (south) - causeways east-west, breaks in the face with a causeway down to the
//    next terrace north-south - so every terrace is reachable dry, most ways end in dead ends, and the clearing joins at the deepest one
//  - the clearing: a pond of toxic water in its middle with a little island, Worb's hut on it; the only way over is wading (crgToxic hurts you)
// You can walk into the water anywhere (it hurts); a face stops you like a wall. E stays 0 everywhere: no drops, faces are walls, breaks are open.
const CRG_HS=[3,3,2,2,1,1];/* each grid row's face height, north to south: the terraces step down toward the start */
function crgIsles(G,rx,ry,rw,rh,rn,mark){
  const E=new Uint8Array(N),F=new Uint8Array(N),FH=new Uint8Array(N),RP=new Uint8Array(N),runs=[],ramps=[],M=new Uint8Array(N),HT=new Uint8Array(N);
  const NC=6,NR=6,ix0=rx+3,iy0=ry+3,cw=(rw-6)/NC,ch=(rh-6)/NR,CX=i=>Math.round(ix0+i*cw),CY=j=>Math.round(iy0+j*ch),isC=(i,j)=>i>=2&&i<=3&&j>=2&&j<=3,ri=n=>Math.floor(rn()*n);
  const land=(x,y,h)=>{if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)return;const k=x+y*W;M[k]=1;HT[k]=h};
  // the cells' islands
  const I={};for(let j=0;j<NR;j++)for(let i=0;i<NC;i++){if(isC(i,j))continue;const h=CRG_HS[j],x0=CX(i)+2+ri(2),x1=CX(i+1)-3-ri(2),y0=CY(j)+1+ri(2),yb=CY(j+1)-h-2;I[i+','+j]={i,j,x0,x1,y0,yb,h}}
  {const x0=CX(2)+2,x1=CX(4)-3,y0=CY(2)+1,yb=CY(4)-CRG_HS[3]-2;I.C={C:1,x0,x1,y0,yb,h:CRG_HS[3]}}
  // the maze: a depth-first spanning tree from the start's cell over the ring cells
  const sI=clamp(Math.floor((L1.start[0]-ix0)/cw),0,NC-1),sJ=NR-1,key=(i,j)=>isC(i,j)?'C':i+','+j,dep={},links=[];
  {const st=[[sI,sJ]];dep[key(sI,sJ)]=0;while(st.length){const[i,j]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[i+a,j+b]).filter(([a,b])=>a>=0&&b>=0&&a<NC&&b<NR&&!isC(a,b)&&dep[key(a,b)]==null);
    if(!nb.length){st.pop();continue}const[a,b]=nb[ri(nb.length)];dep[key(a,b)]=dep[key(i,j)]+1;links.push([key(i,j),key(a,b)]);st.push([a,b])}}
  // the clearing joins the maze at the ring cell beside it that lies deepest
  {let best=null;for(let j=1;j<=4;j++)for(let i=1;i<=4;i++){if(isC(i,j))continue;if(![[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>isC(i+a,j+b)))continue;if((i===1||i===4)&&(j===1||j===4))continue;const d=dep[key(i,j)];if(!best||d>best.d)best={k:key(i,j),d}}links.push([best.k,'C'])}
  const hz=new Set();for(const[a,b]of links){const A=I[a],B=I[b];if(A.C||B.C){const R=A.C?B:A;if(R.j>=2&&R.j<=3){hz.add('C'+(R.i<2?'W':'E'))}}}
  // fill the islands: wobbly sides, every corner rounded (no path meets the water in a square corner): a quarter circle at the north
  // corners, at the south ones the lip steps back a row for its last 3 tiles (a lip holds each row 3+ tiles), unless a causeway leaves that side
  /* the sides only ever widen going down (each row's indent at least the one below it), so no land overhangs water except at the bottom lip */
  const sid=new Set();for(const[a,b]of links){const A=I[a],B=I[b];if(A.C||B.C){const R=A.C?B:A;if(R.j>=2&&R.j<=3)sid.add((A.C?b:a)+(R.i<2?'E':'W'));continue}if(A.i===B.i)continue;const[L,R]=A.x0<B.x0?[a,b]:[b,a];sid.add(L+'E');sid.add(R+'W')}
  for(const K in I){const S=I[K];if(S.C)continue;const CR=4+Math.floor(ghs(S.x0,S.y0,73)*2),cN=r=>r<CR?Math.round(CR-Math.sqrt(CR*CR-(CR-r-.5)**2)):0;let il=0,ir=0;
    for(let y=S.yb;y>=S.y0;y--){const r=y-S.y0,low=y>=S.yb-1;if(!low){il=Math.max(il,cN(r)+(gVN(y*.5,S.x0,7)>.6?1:0));ir=Math.max(ir,cN(r)+(gVN(y*.5,S.x1,8)>.6?1:0))}
      const sl=y===S.yb&&!sid.has(K+'W')?3:0,sr=y===S.yb&&!sid.has(K+'E')?3:0;for(let x=S.x0+Math.max(il,sl);x<=S.x1-Math.max(ir,sr);x++)land(x,y,S.h)}}
  {const S=I.C,cut=[4,3,2,1,1];let il=0,ir=0;for(let y=S.yb;y>=S.y0;y--){const r=y-S.y0;il=Math.max(il,(cut[r]||0)+(gVN(y*.4,3,9)>.62?1:0));ir=Math.max(ir,(cut[r]||0)+(gVN(y*.4,5,9)>.62?1:0));const xl=S.x0+il,xr=S.x1-ir;
      /* the bottom corners round off in 3-tile steps (a lip holds each row 3+ tiles and never jogs more than its face), unless a causeway comes in there */
      for(let x=xl;x<=xr;x++){const e=Math.min(hz.has('CW')?9:x-S.x0,hz.has('CE')?9:S.x1-x),up=e<3?2:e<6?1:0;if(y>S.yb-up)continue;land(x,y,S.h)}}}
  // the links: causeways east-west (three rows, the lip running straight through), and north-south a break in the face, a causeway down from it
  const brk=[],cws=[];for(const[a,b]of links){let A=I[a],B=I[b];
    const vert=A.C||B.C?(()=>{const R=A.C?B:A;return!(R.j>=2&&R.j<=3)})():A.i===B.i;
    if(!vert){if(A.x0>B.x0)[A,B]=[B,A];const R=A.C?B:A,yb=R.yb,h=R.h;for(let y=yb-2;y<=yb;y++)for(let x=A.x1-1;x<=B.x0+1;x++)land(x,y,h);cws.push([A.x1-3,yb-3,B.x0-A.x1+7,4]);continue}
    if(A.y0>B.y0)[A,B]=[B,A];/* A north, B south */let lo=Math.max(A.x0,B.x0)+4,hi=Math.min(A.x1,B.x1)-7;if(A.C){lo=Math.max(lo,A.x0+7);hi=Math.min(hi,A.x1-10)}/* clear of the clearing's rounded corners */const x=lo+ri(Math.max(1,hi-lo+1));
    for(let c=x;c<=x+3;c++)for(let y=A.yb+1;y<=B.yb&&(y<B.y0+2||!M[c+y*W]);y++)land(c,y,0);cws.push([x-1,A.yb,6,B.y0-A.yb+3]);brk.push({x0:x,x1:x+3,y:A.yb,h:A.h})}
  // streams: on a few of the taller terraces a channel two tiles wide cuts across the top, from the water behind (north of) it to its south face,
  // where it spills over as a waterfall (run.wf), so the water steps down from terrace to terrace and never comes out of the path itself
  const chn=[];{const TS=Object.values(I).filter(S=>!S.C&&S.h>=2&&S.x1-S.x0>=12).sort(()=>rn()-.5);for(const S of TS){if(chn.length>=6)break;const lo=S.x0+4,hi=S.x1-6;let c=-1;
      for(let t=0;t<8&&c<0;t++){const x=lo+ri(Math.max(1,hi-lo));if(brk.some(B=>x+1>=B.x0-3&&x<=B.x1+3)||cws.some(C=>x+1>=C[0]-1&&x<=C[0]+C[2]&&S.yb>=C[1]-2&&S.y0<=C[1]+C[3]))continue;c=x}if(c<0)continue;
      let open=1;for(let x=c;x<=c+1;x++)if(M[x+(S.y0-1)*W])open=0;if(!open)continue;/* water must lie behind it */
      for(let y=S.y0-1;y<=S.yb;y++)for(let x=c;x<=c+1;x++){const k=x+y*W;M[k]=0;HT[k]=0}chn.push({x0:c,x1:c+1,y:S.yb,h:S.h})}}
  // the lips jog: along each row of terraces the bottom row steps back a tile for a stretch now and then (3-6 tiles each, a whole stretch or
  // none), clear of the breaks and the streams, so no cliff runs dead straight
  {const ybs=[...new Set(Object.values(I).filter(S=>!S.C).map(S=>S.yb))];for(const yb of ybs){let x=rx,up=0;while(x<rx+rw){const n=3+ri(4);
      if(up){let ok=1;for(let c=x-1;c<=x+n;c++){const k=c+yb*W;if(!M[k]||!HT[k]||!M[k-W]||M[k+W]||chn.some(C=>c>=C.x0-3&&c<=C.x1+3)||brk.some(B=>c>=B.x0-2&&c<=B.x1+2))ok=0}/* the whole stretch, a tile either side, on one face */
        if(ok)for(let c=x;c<x+n;c++){const k=c+yb*W;M[k]=0;HT[k]=0}}x+=n;up=up?0:rn()<.7?1:0}}}
  // inner corners, where a causeway meets a terrace, filled in a little so they round off too (never under a face: only where water lies north)
  {const M0=M.slice(),m=(x,y)=>x<rx||y<ry||x>=rx+rw||y>=ry+rh?0:M0[x+y*W],busy=x=>chn.some(C=>x>=C.x0-3&&x<=C.x1+3);
    for(let y=ry+5;y<ry+rh-1;y++)for(let x=rx+1;x<rx+rw-1;x++){if(m(x,y)||!m(x,y+1))continue;for(const sx of[-1,1]){let ok=1;for(let j=0;j<3&&ok;j++)if(!m(x-sx,y-j)||!m(x+sx*j,y+1))ok=0;if(!ok||busy(x))continue;const h=HT[x-sx+y*W];
      for(const[a,b]of[[0,0],[1,0],[0,1]]){const tx=x+sx*a,ty=y-b;let cl=1;for(let j=1;j<=4;j++)if(m(tx,ty-j))cl=0;if(cl&&!m(tx,ty))land(tx,ty,h)}}}}
  // the pond in the clearing, and the little island in it with Worb's hut
  const C=I.C;C.hz=hz;const pcx=Math.round((C.x0+C.x1)/2),pcy=Math.round((C.y0+C.yb)/2)+1,PW=8,py0=pcy-6,py1=pcy+5,hutI={x0:pcx-4,x1:pcx+3,y0:py0+3,yb:py0+6};
  for(let y=py0;y<=py1;y++)for(let x=pcx-PW;x<=pcx+PW-1;x++){const e=Math.min(x-(pcx-PW),pcx+PW-1-x),dy=Math.min(y-py0,py1-y);if(e<3&&y<py0+1)continue;/* its north bank's corners a row lower: 3 tiles each */if(y>=py1-1&&e+(py1-y)<2)continue;/* the south corners rounded */const k=x+y*W;M[k]=0;HT[k]=0}
  for(let y=hutI.y0;y<=hutI.yb;y++)for(let x=hutI.x0;x<=hutI.x1;x++){if(y===hutI.y0&&(x===hutI.x0||x===hutI.x1))continue;land(x,y,C.h)}
  G.isle={x:pcx,y:hutI.y0+1,x0:hutI.x0,x1:hutI.x1,y0:hutI.y0,yb:hutI.yb};G.toxic=[{x:pcx-6,y:py1-2,w:1}];/* a spot of the toxic water (the studio's subject) */
  // the lips: wherever land meets lower ground to its south; then gathered into runs column by column (a run's lip jogs no more than its face is tall)
  const lp=[];for(let x=rx;x<rx+rw;x++){const L2=[];for(let y=ry;y<ry+rh-1;y++){const k=x+y*W;if(M[k]&&HT[k]&&!M[k+W])L2.push({y,h:HT[k]})}for(const B of brk)if(x>=B.x0&&x<=B.x1)L2.push({y:B.y,h:B.h,rp:1});for(const C of chn)if(x>=C.x0&&x<=C.x1)L2.push({y:C.y,h:C.h,wf:1});lp.push(L2)}
  {let open=[];for(let x=rx;x<rx+rw;x++){const nx=[];for(const p of lp[x-rx]){let R=null;for(const O of open)if(O.h===p.h&&Math.abs(O.L[O.L.length-1]-p.y)<=Math.min(1,p.h)&&!nx.includes(O)){R=O;break}if(!R){R={x0:x,L:[],rp:[],wf:new Set(),h:p.h,sd:(rn()*1e9)>>>0};runs.push(R)}if(p.wf)R.wf.add(R.L.length);R.L.push(p.y);R.rp.push(p.rp?1:0);R.x1=x;nx.push(R)}open=nx}}
  for(const R of runs){R.rp=Uint8Array.from(R.rp);for(let c=0;c<R.L.length;c++){const x=R.x0+c,l=R.L[c];for(let r=1;r<=R.h;r++){const k=x+(l+r)*W;if(k>=N)continue;F[k]=r;FH[k]=R.h;if(R.rp[c])RP[k]=1}}
    /* the face tapers into a break (ldgArt): where it shows less than half its height the way is open there too */
    const NW=R.L.length,rp=R.rp,fh=R.h*16,TP=Math.round(12+fh*.4);if(rp.some(v=>v))for(let c=0;c<NW;c++){if(rp[c])continue;let best=1e9,gw=0;for(let g=0;g<NW;g++){if(!rp[g])continue;const d=g<c?(c*16+8)-(g*16+15):(g*16)-(c*16+8);if(d<best){best=d;let a0=g,a1=g;while(a0>0&&rp[a0-1])a0--;while(a1<NW-1&&rp[a1+1])a1++;gw=(a1-a0+1)*16}}
      const TI=Math.max(0,Math.min(TP*1.6,(gw-48)/2)),TO=TP*1.5+(TP*1.6-TI)*.6,u=Math.max(0,Math.min(1,(best-1+TI)/(TI+TO))),hf=u*u*(3-2*u);if(hf<.5)for(let r=1;r<=R.h;r++)RP[R.x0+c+(R.L[c]+r)*W]=3}
    if(G.creep)for(let c=0;c<NW;c++){const x=R.x0+c,l=R.L[c];let cv=0;for(let y=l;y<=l+R.h+1;y++)if(G.creep[x+y*W])cv=1;if(cv)for(let r=1;r<=R.h;r++)RP[x+(l+r)*W]=RP[x+(l+r)*W]||3}
    for(let c=0;c<NW;c++){const x=R.x0+c;mark(x,R.L[c]-1,1,R.h+2,0);for(let r=1;r<=R.h;r++)G.grass[x+(R.L[c]+r)*W]=0}}
  for(const B of brk)ramps.push({x0:B.x0,x1:B.x1,h:B.h,kind:1,y:B.y,sd:(rn()*1e9)>>>0});
  for(let k=0;k<N;k++)if(M[k])E[k]=1;/* the paths stand a low bank above the water: step off and you hop down into it, climb back out anywhere a face isn't in the way */
  LDG={E,F,FH,RP,runs,ramps,cl:1};
  // everything else is the toxic water (the forest's pool art draws it as one body); nothing is placed in it
  const wi=2+FLOORK.indexOf('water');for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(M[k]||F[k]||(G.creep&&G.creep[k]))continue;flOv[k]=wi;G.grass[k]=0;mark(x,y,1,1,0)}
  // keep the ways clear: each break, the causeways' ends, the hut's island
  for(const Q of ramps)mark(Q.x0-1,Q.y-3,Q.x1-Q.x0+3,Q.h+8,0);for(const c of cws)mark(c[0],c[1],c[2],c[3],0);
  mark(hutI.x0-1,hutI.y0-1,hutI.x1-hutI.x0+3,hutI.yb-hutI.y0+3,0);
  G.cells=I;G.links=links;G.crgM=M}
// ---- the cliffs' rock (owner, Dec 11: "the craggy walls dont really read as anything"; the references: mossy rounded rock): the face built of
// rounded lumps of rock crowding together, back ones behind, each lit from above, moss thick on its top, black crevices between; a little lichen
// a stream over the cliff where a pool spills through a notch in the rim (owner, Dec 11: "they should be streams that break over rocks before turning
// into the pools"): two or three thin threads of white water falling from the notch, each striking a mossy rock jutting from the face, bursting into
// spray and running on off its shoulder, then into a patch of foam on the pool below. Eight frames; one canvas per notch
const CRG_FALL={};function crgFall(n,h,sd){const key=n+','+h+','+sd;if(CRG_FALL[key])return CRG_FALL[key];const W0=n*16+20,H0=h*16+20,ox=10,oy=4,fh=h*16,rn=gRng(sd),fr=[];
  // the streams (one per tile of notch, at most two), each 4-5 px wide, striking one or two wet rocks jutting from the face: it bursts into spray on
  // the rock's top and runs on, a little thinner, off its far shoulder, a thin trickle spilling off the near one
  const RK=[],SG=[],SP=[];const nT=Math.min(2,n);for(let i=0;i<nT;i++){let w=4+Math.floor(rn()*2),x=Math.round(ox+(i+.5)/nT*n*16-w/2+(rn()-.5)*3),y=oy+1;SG.push([x,oy,oy+2,w,1]);
    for(let k=0;k<2;k++){const r=4+rn()*2.5,ry=y+6+r+rn()*fh*.3;if(ry+r>oy+fh-3)break;const sd2=rn()<.5?-1:1,rx=x+w/2+sd2*r*.35;RK.push({x:rx,y:ry,r});SG.push([x,y,ry-r*.75,w]);SP.push([x+w/2,ry-r*.75,w]);
      const w2=Math.max(3,w-1),nx=Math.round(sd2>0?rx-r-w2+1.5:rx+r-1.5);SG.push([Math.round(sd2>0?rx+r-1:rx-r),ry-r*.2,oy+fh+2,1]);x=nx;w=w2;y=ry-r*.2}
    SG.push([x,y,oy+fh+2,w]);SP.push([x+w/2,oy+fh+3,w+4,1])}
  const ST=(x,y,f)=>{const sv=ghs(x,0,61),sp=sv>.5?2:1,ph=((y-f*3*sp+Math.floor(ghs(x,1,62)*40))%12+12)%12;return sv>.45?(ph<4?'#6a74c0':'#424c98'):(ph<2?'#6a74c0':ph<8?'#424c98':'#2c3678')};
  for(let f=0;f<8;f++){const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),P=(x,y,C)=>{g.fillStyle=C;g.fillRect(Math.round(x),Math.round(y),1,1)},fr2=gRng(sd+f*31);
    // the rocks: round, wet and dark (no moss: the water keeps them bare), a pale wet sheen up top, a black outline under
    for(const K of RK)for(let y=Math.floor(K.y-K.r-1);y<=K.y+K.r+1;y++)for(let x=Math.floor(K.x-K.r-1);x<=K.x+K.r+1;x++){const nx=(x+.5-K.x)/K.r,ny=(y+.5-K.y)/(K.r*.85),d=nx*nx+ny*ny;if(d>1.3)continue;
      P(x,y,d>1?'#000000':ny<-.55&&nx<.2?'#9ca0b0':ny<-.1?'#6a6a78':ny<.4?'#3c3c48':'#202028')}/* wet rock, like the face */
    // the water, in the pools' own blues: each stream fans out a little as it falls, its edges ragged, strands of light sliding down it
    for(const[x,y0,y1,w,lip]of SG){for(let y=Math.floor(y0);y<y1;y++){if(lip){for(let k=0;k<w;k++)P(x+k,y,y===y0?'#2c3678':'#6a74c0');continue}
        const fw=w+Math.floor((y-y0)/Math.max(1,y1-y0)*(w>1?2.5:0)),xx=x-Math.floor((fw-w)/2);
        for(let k=0;k<fw;k++){const e=k===0||k===fw-1;if(e&&fr2()<.45)continue;P(xx+k,y,e?'#2c3678':w===1?((y+f*2)%4<2?'#6a74c0':'#424c98'):ST(xx+k,y,f))}}}
    // spray where it strikes, foam where it lands
    for(const[x,y,w,ft]of SP)for(let q=0;q<w*5;q++){const a=fr2()*Math.PI,rr=fr2()*(ft?w*.9+1:w+2);P(x+Math.cos(a)*rr*(ft?1.3:1),y+(ft?fr2()*4-1:-Math.sin(a)*rr*.7),q%3?'#6a74c0':'#424c98')}
    fr.push(c)}return CRG_FALL[key]={fr,W0,H0,ox,oy}}
function crgFallDraw(R,ci,l,dx,u){let n=1;while(R.wf.has(ci+n))n++;const A=crgFall(n,R.h,(R.sd+ci*977)%100000),c=A.fr[(Math.floor(t*10)+ci)%8],x=Math.round(dx)+(ci*16-A.ox)*u,y=Math.round(Y(l+1))-(A.oy+2)*u;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,0,0,A.W0,A.H0,x,y,A.W0*u,A.H0*u);ctx.restore()}
// stones sunk in the water along every shore: thickest right at the edge, thinning out a tile or two in; each a rounded top just breaking the
// surface (lit above, dark under), a dark wet ring round it at the waterline and a glint of the water's blue
function crgShoreStones(Pl){const W0=Pl.W0,H0=Pl.H0,F=Pl.F,at=(x,y)=>x<0||y<0||x>=W0||y>=H0?0:F[x+y*W0],c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const put=(x,y,C)=>{if(x<0||y<0||x>=W0||y>=H0)return;const o=(x+y*W0)*4;D[o]=C[0];D[o+1]=C[1];D[o+2]=C[2];D[o+3]=255},sd=(Pl.x0*131+Pl.y0*977)|0;
  const near=(x,y)=>{for(let d=1;d<=26;d+=2)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(at(x+a*d,y+b*d)<=.5)return d;return 99};
  for(let cy=0;cy<H0;cy+=6)for(let cx=0;cx<W0;cx+=6){const h=ghs(cx+sd,cy,81);const x=cx+Math.floor(ghs(cx,cy+sd,82)*6),y=cy+Math.floor(ghs(cx,cy+sd,83)*6);if(at(x,y)<=.5)continue;const d=near(x,y);if(d>30||h>(d<8?.75:d<16?.45:.18))continue;
    const r=2+ghs(cx,cy,84)*(d<10?3:1.8),ry=r*.7;
    for(let yy=Math.floor(y-ry-2);yy<=y+ry+2;yy++)for(let xx=Math.floor(x-r-2);xx<=x+r+2;xx++){if(at(xx,yy)<=.5)continue;const nx=(xx+.5-x)/r,ny=(yy+.5-y)/ry,q=nx*nx+ny*ny;
      if(q<=1)put(xx,yy,ny<-.35?[150,144,136]:ny<.25?[96,92,88]:[45,43,41]);else if(q<=1.7&&ny>0)put(xx,yy,ny>.6&&ghs(xx,yy,85)<.3?[66,74,152]:[3,3,8])}}
  g.putImageData(id,0,0);return c}
piece('waterfall',{kind:'terrain',label:'Waterfall (toxic; old crags, no map places it now)',studio:['crag_ledge'],drawnBy:'crgFallDraw (src/outdoors/crags.js) over the cliff faces where a waterway meets the lip (run.wf), from ldgDrawRow'});
// ---- a crag: a cluster of jagged slabs and spires leaning together over its footprint (back ones first, so the front ones overlap them), each
// split by a ridge into a lit west face and a shadowed east face, banded by the rock's layers (a dark crack, a pale edge under it), notched
// along its sides, crusted with orange lichen in patches, thickest on the lit faces. Drawn flat in the NES tones with a black outline, so it
// needs no flattening; lit like the boulders (gProp: propTone and rimLight, half the flame warmth, the forest's moon rim on top).
function gCragArt(R){if(R.gnd)return gGroundArt(R);if(R.chasm)return gChasmArt(R);if(R.bridge)return R.ns?gBridgeNSArt(R):gBridgeArt(R,0);if(R.spur)return gSpurArt(R);if(R.step)return gStepArt(R);if(R.cliff)return gCliffArt(R);if(R.bone)return gBoneArt(R);if(R.vent)return gVentArt(R);if(R.lich)return gLichenArt(R);if(R.stump)return gStumpArt(R);if(R.hut)return gHutArt(R);if(R.ruin)return gRuinArt(R);if(R.cart)return R.cart;const rn=gRng(R.sd),fw=R.w*16,fd=R.d*16,hm=R.ht||28,W0=fw+12,H0=fd+hm+12,cx=W0/2,gy0=H0-4-fd;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,O=new Uint8Array(W0*H0),T=new Int8Array(W0*H0).fill(-1);
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)};
  // the slabs: spread across the footprint, back rows first, the tallest toward the middle and back
  const nS=Math.max(2,Math.round(R.w*1.15+R.d*.5+rn())),S=[];for(let i=0;i<nS;i++){const px=(i+.5)/nS*fw-fw/2+(rn()-.5)*6,py=rn()*fd,mid=1-Math.abs(px)/(fw/2+4),hh=hm*(.45+.55*mid*(.6+rn()*.4))*(1-py/fd*.25);
    S.push({bx:cx+px,by:gy0+py+3,hw:Math.max(5,fw/nS*.8+rn()*4),h:Math.max(8,hh),ax:(rn()<.5?-1:1)*(.15+rn()*.35)*hh,ct:.55+rn()*.3,rg:.35+rn()*.3,sd:rn()*99})/* a slab: broad, leaning, its top broken off short of a point (ct) */}
  S.sort((a,b)=>a.by-b.by);
  S.forEach((P0,si)=>{const top=P0.by-P0.h*P0.ct,ap=P0.bx+P0.ax,id1=si+1;
    // its sides: from the base corners up to the apex, notched in steps
    const side=(e,y)=>{const t=(P0.by-y)/P0.h,b=P0.bx+e*P0.hw;let x=b+(ap-b)*Math.pow(t/P0.ct,1.6)*P0.ct;x+=e*(gVN(y*.35,P0.sd,e>0?3:4)-.5)*P0.hw*.45;if(hs(Math.floor(y/3),P0.sd,e)>.8)x-=e*2;return x};
    for(let y=Math.floor(top);y<=Math.ceil(P0.by);y++){if(y<0||y>=H0)continue;const t=(P0.by-y)/P0.h,xl=Math.round(side(-1,y)),xr=Math.round(side(1,y));if(xr<xl)continue;
      const xm=Math.round(xl+(xr-xl)*(P0.rg+(1-t)*.1)+(gVN(y*.2,P0.sd,5)-.5)*3);
      for(let x=xl-1;x<=xr+1;x++){if(x<0||x>=W0)continue;const jt=top+Math.floor(hs(x>>1,si,11)*4)+(((x>>2)+si)%3===0?2:0)/* the broken top: jagged */;if(y<jt-1)continue;const q=x+y*W0;if(x<xl||x>xr||y<=jt-1){if(O[q]!==id1){T[q]=-2;O[q]=id1}continue}
        // the layers: every few px a crack (dark), the band's top edge under it catching light
        const yy=y+(x-P0.bx)*.18,bi=Math.floor(yy/5.5+P0.sd),bp=yy/5.5+P0.sd-bi,lit=x<xm;let k=lit?2:1;
        if(bp<.16&&hs(bi,Math.floor(x/4),7)<.75)k=lit?3:2;else if(bp>.86&&hs(bi,Math.floor(x/3),8)<.6)k=0;if(x===xl||y<top+2)k=Math.min(3,k+1);if(x===xr)k=0;if(y>P0.by-2)k=Math.max(0,k-1);
        if(hs(x>>1,y>>1,9)<.05)k=0;/* pits */const lc=gVN(x*.22,y*.22,(R.sd&255)+si*7)>(lit?.6:.7)&&bp>.16&&k>0;
        T[q]=lc?10+(lit?1:0):k;O[q]=id1}}});
  for(let q=0;q<W0*H0;q++){if(T[q]===-1)continue;const C=T[q]===-2?CRG_K:T[q]>=10?CRG_LCH[T[q]-10]:CRG_R[T[q]];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  // grit and small stones round its foot
  for(let i=0,m=3+Math.floor(rn()*4);i<m;i++){const x=Math.round(cx+(rn()-.5)*(fw+6)),y=Math.round(gy0+fd+1+rn()*2);for(const[dx,dy,k]of[[0,0,1],[1,0,0],[0,-1,2]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W0||yy>=H0||D[(xx+yy*W0)*4+3])continue;const C=CRG_R[k];const p=(xx+yy*W0)*4;D[p]=C[0];D[p+1]=C[1];D[p+2]=C[2];D[p+3]=255}}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:gy0+fd/2,hz:hm+2}}
const CRG_SIZES=[[2,2],[3,2],[2,1],[3,1],[4,2]];
function gDrawCrag(Rk){const A=gCragArt(Rk),u=Math.max(1,Math.round(TS/16)),wx=Rk.x+Rk.w/2,wc=Rk.y+Rk.d/2,wy=Rk.y+Rk.d,dx=X(wx)-A.W0/2*u,dy=Y(wc)-A.ay*u;if(Rk.hl&&Rk.cliff&&Rk.flat&&!Rk.ramp&&HLT&&hlPH()<(Rk.tier===2?5:3)-.5&&Rk.y>Math.floor(P.y-(P._hs||0))&&Math.abs(Rk.x+.5-P.x)<.9&&!(HLT.trl&&HLT.trl[Math.floor(P.x)+Math.floor(P.y)*W]===2)/* not beside it on a side ramp */){const up=(Rk.tier===2?5:3)-hlPH();gTarget(Rk.x,Rk.x+Rk.w,Rk.y-up,Rk.y+Rk.d,1)}/* a higher cap's top just south of you stands up in front of you: its rim hides your feet */else if(Rk.flat||Rk.lich||hlUp(Rk)||hlBelow(Rk)||hlBeside(Rk))gTarget(Rk.x,Rk.x+Rk.w,-2,-1,1)/* lying flat: never in front of anyone */;else if(Rk.hl&&Rk.cliff)gTarget(Rk.x+.7,Rk.x+Rk.w-.7,wy-A.H0/16,wy,1)/* a cliff column covers you only when you stand behind it, not when you walk beside it */;else gTarget(Rk.x,Rk.x+Rk.w,wy-A.H0/16,Rk.bridge?wy+hlRel(Rk):wy,1)/* a bridge is a tier up: below it you stand under it until you're a face's height south of it */;
  if(Rk.hl&&(Rk.cliff||Rk.bridge||Rk.chasm||Rk.step||Rk.gnd)){hlLitDraw(A,Rk,Math.round(dx),Math.round(dy),u);if(A.rim)(hlRimQ.q||(hlRimQ.q=[])).push([A.rim,Math.round(dx),Math.round(dy),A.W0*u,A.H0*u])}/* the highlands' caps: lit by the light at the piece's corners, blended across it, so neighbouring pieces join without seams */else gProp(A.c,A.W0,A.H0,dx,dy,wx,wy-.05,A.hz/16,!!Rk.stump/* bleached wood takes the cold cast, stone doesn't */,Rk.hl?null:.6/* the highlands' rock: no rim, lit only on its face */,undefined,Rk.stump?undefined:.5);if(A.eL&&!UNLIT){const lv=lightLv(wx,wy-.5),f=Math.min(1,(lv-.5)/.3);if(f>0){const sd=LX<wx?A.eL:A.eR;ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=f;ctx.drawImage(sd,dx,dy,A.W0*u,A.H0*u);ctx.restore()}}/* the highlands' rock: the torch rims only the side facing it */if((Rk.bridge||Rk.spur)&&NESA&&FMK)hlFMKOff(A,dx,dy,u)/* a bridge's ends lie on a cap whose dark is kept black: lift that under the planks and posts */;if(A.blk&&NESA&&FMK){const f=FMK.g;f.save();f.setTransform(ctx.getTransform());f.imageSmoothingEnabled=false;f.globalAlpha=1;f.drawImage(A.blk,dx,dy,A.W0*u,A.H0*u);f.restore();FMK.any=1}if(!Rk.hl)gMoonDraw(gMoonRim(A.c,{top:1}),dx,dy,u,wx-A.W0/32,wc-A.ay/16,wy-.3)}/* the highlands: no moon rim, the rock stays black beyond the torch */
piece('crag',{kind:'prop',label:'Crag (old crags, no map places it now)',studio:['crag'],art:gCragArt,drawnBy:'gDrawCrag (src/outdoors/crags.js); laid out by crgRocks (clusters) and crgEdge (the edge), gard.crags lists them'});
// ---- a gnarled dead tree (owner, Dec 11: "the gnarly trees should be huge big obstacle set pieces, we only need a few"; reference: a bleached
// stump on gnarly roots). A landmark four times the player's height: a mass of thick roots heaving up out of the ground and twisting off over it
// all round (the back ones first), a swollen crown, and four to six thick dead trunks fanning up out of it, each with its grain, knots and a
// jagged splintered top (never a cut disc), a broken-off limb or two. Bleached wood (grey-white), black outline, a few lichen crusts.
// Solid over its crown (4x2 tiles); the roots lie on the ground round it.
function gStumpArt(R){if(R.sart)return R.sart;const rn=gRng(R.sd),W0=176,H0=176,cx=W0/2,by=H0-22;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int8Array(W0*H0).fill(-1),Z=new Float32Array(W0*H0).fill(-1e9);
  const put=(x,y,k,z)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;if(z<Z[q])return;Z[q]=z;T[q]=k};
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)};
  // a tube along a path: lit on its west side, the grain running along it in dark streaks, knots here and there
  const tube=(pts,w0,w1,z,seed)=>{for(let i=0;i<pts.length;i++){const[x,y,an]=pts[i],f=i/Math.max(1,pts.length-1),w=w0+(w1-w0)*f,nx=Math.cos(an),ny=Math.sin(an),zz=typeof z==='function'?z(f):z;
      for(let e=-w;e<=w;e+=.5){const u=e/w,lit=-nx*u*0+(u*(nx<0?1:-1)),k=Math.abs(u)>.82?(u*nx<0?3:0):u*Math.sign(-ny||1)<-.35?3:u*Math.sign(-ny||1)>.45?1:2;
        const gr=((Math.round((u+1)*w*.6)+seed)%3===0)&&hs(Math.floor(i/4),Math.round(u*4),seed)<.7;put(x-ny*e,y+nx*e,gr&&k>1?k-1:k,zz)}
      if(hs(i,seed,4)<.03&&w>3){for(let a=0;a<6.28;a+=.4)put(x+Math.cos(a)*2,y+Math.sin(a)*1.5,a<3.1?3:1,zz+.1);put(x,y,0,zz+.2);put(x+1,y,0,zz+.2)}}};
  // the roots: out from the crown over the ground, arching up near it, wandering, tapering, the odd fork
  const nR=9+Math.floor(rn()*4);for(let i=0;i<nR;i++){const a=i/nR*6.283+rn()*.35,len=34+rn()*30,pts=[];let x=cx+Math.cos(a)*18,y=by-4+Math.sin(a)*7,an=a;
    for(let s2=0;s2<len;s2++){const f=s2/len,lift=Math.max(0,10*Math.sin(Math.min(1,f*2.2)*Math.PI)*(1-f))+(f<.15?(1-f/.15)*6:0);an+=(hs(s2>>2,i,1)-.5)*.35;x+=Math.cos(an);y+=Math.sin(an)*.45;pts.push([x,y-lift,an])}
    tube(pts,5+rn()*2,1,Math.sin(a)*20,i*7);if(rn()<.6){const p=pts[Math.floor(len*.45)],b=p[2]+(rn()<.5?-.8:.8),p2=[];let x2=p[0],y2=p[1],a2=b;for(let q=0;q<len*.45;q++){a2+=(hs(q>>2,i,3)-.5)*.4;x2+=Math.cos(a2);y2+=Math.sin(a2)*.45;p2.push([x2,y2,a2])}tube(p2,2.5,.8,Math.sin(a)*20-.5,i*7+3)}}
  // the crown: a knotted swelling where trunks meet roots
  for(let y=-22;y<=2;y++)for(let x=-24;x<=24;x++){const e=Math.pow(Math.abs(x)/24,2)+Math.pow((y+10)/12,2);if(e>1+(gVN(x*.15,y*.15,R.sd&63)-.5)*.6)continue;const k=x<-9?3:x>11?1:((x+Math.round(y*.3))%4===0?1:2);put(cx+x,by-4+y,k,y*.5)}
  // the trunks: fanning up and out, bending, thick, each splintered at the top; a broken limb now and then
  const nS=4+Math.floor(rn()*3);for(let i=0;i<nS;i++){const f=i/(nS-1)-.5,x0=cx+f*30+(rn()-.5)*6,y0=by-14,lean=f*(.55+rn()*.3)+(rn()-.5)*.15,hh=(R.big?100:80)+rn()*30-Math.abs(f)*30,w=6+rn()*3,pts=[];let x=x0,y=y0,an=-Math.PI/2+lean;
    for(let s2=0;s2<hh;s2++){an+=(hs(s2>>3,i,5)-.5)*.06;x+=Math.cos(an);y+=Math.sin(an);pts.push([x,y,an])}
    const top=pts.length;tube(pts.slice(0,top-4),w,w*.7,ff=>20+Math.abs(f)*-8+ff,i*11);
    // the splintered top: ragged spikes of the last few px
    {const[px,py,pa]=pts[top-5],ww=w*.7;for(let e=-ww;e<=ww;e+=.5){const sp=3+Math.floor(hs(Math.round(e*2),i,6)*10);for(let q=0;q<sp;q++)put(px+Math.cos(pa)*q-Math.sin(pa)*e*0,py+Math.sin(pa)*q+e*0+(Math.cos(pa)*e),e<-ww*.3?3:e>ww*.4?1:2,22)}}
    if(rn()<.55){const p=pts[Math.floor(top*(.45+rn()*.25))],sd2=f<0?-1:1,bp=[];let x2=p[0],y2=p[1],a2=-Math.PI/2+sd2*(1+rn()*.4);for(let q=0;q<14+rn()*12;q++){x2+=Math.cos(a2);y2+=Math.sin(a2);bp.push([x2,y2,a2])}tube(bp,3,2,21,i*11+5)}}
  // lichen crusts
  for(let q=0;q<W0*H0;q++)if(T[q]>=2&&gVN((q%W0)*.25,((q/W0)|0)*.25,(R.sd&127)+9)>.8)T[q]=10;
  for(let q=0;q<W0*H0;q++){if(T[q]<0){const x=q%W0,y=(q/W0)|0;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const C=T[q]===10?CRG_LCH[0]:CRG_BN[T[q]],p=q*4;D[p]=C[0];D[p+1]=C[1];D[p+2]=C[2];D[p+3]=255}
  g.putImageData(id,0,0);let ty=H0;for(let q=0;q<W0*H0;q++)if(D[q*4+3]){ty=(q/W0)|0;break}return R.sart={c,W0,H0,ay:by-12,hz:by-ty}}
piece('gnarled_tree',{kind:'prop',label:'Gnarled dead tree (old crags, no map places it now)',studio:['gnarled_tree'],art:gStumpArt,drawnBy:'gDrawCrag (src/outdoors/crags.js) with stump:1; a few placed by crgRocks, gard.stumps lists them'});
// ---- Worb's hut (owner, Dec 11: "worb's hut is on a little island" in the clearing at the centre). A squat round hut of stacked stone, crusted
// with lichen like the crags round it, under a shaggy mound of old reed thatch hanging over the eaves, moss growing in it; a low arched door
// to the south, a small window glowing a dim sick green. Built to scale, as a real hut beside a person: the door a little over his height,
// the wall a head above the door, the roof's top near four times his height, six tiles across. Solid over its footprint (6x3), drawn like the crags (gProp).
const CRG_TH=[[58,34,30],[100,64,46],[124,83,62],[160,104,72]],CRG_MS=[[38,62,26],[66,98,40]];
function gHutArt(R){if(R.hart)return R.hart;const fw=R.w*16,fd=R.d*16,W0=fw+24,H0=fd+130,cx=W0/2,yB=H0-5,yT=yB-40,eave=yT+3,hw=fw/2-4,rw=hw+6;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int16Array(W0*H0).fill(-1);
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)},put=(x,y,k)=>{if(x>=0&&y>=0&&x<W0&&y<H0)T[x+y*W0]=k};
  // the wall: stacked stones in staggered courses, each with a lit top edge, dark joints between; the round wall's ends turn away (darker)
  for(let y=yT;y<=yB;y++){const cr=Math.floor((yB-y)/5),cy=(yB-y)%5,off=(cr%2)*4;for(let x=Math.round(cx-hw);x<=Math.round(cx+hw);x++){const ex=(x-cx)/hw,bw=7+Math.floor(hs(cr,Math.floor((x+off)/8),1)*3),bx=(x+off)%bw;
    let k=cy===4?0:bx===0?0:cy===3?3:2;if(Math.abs(ex)>.78&&k>1)k--;if(ex>.45&&k>1&&cy<3)k--;if(hs(x>>1,y>>1,2)<.06)k=Math.max(0,k-1);
    if(k>=2&&gVN(x*.2,y*.25,(R.sd&63)+3)>.68)k=10+(k>2?1:0);/* lichen */put(x,y,k)}}
  // the door: a low arch, a worn wooden frame, black inside; a flat stone at the sill
  const dx0=Math.round(cx-9),dx1=Math.round(cx+7),dy0=yB-35;for(let y=dy0;y<=yB;y++)for(let x=dx0;x<=dx1;x++){const ax=(x-(dx0+dx1)/2)/((dx1-dx0)/2+.5),ar=y<dy0+8?(y-dy0)/8:1;if(ax*ax>ar*1.1)continue;const edge=ax*ax>ar*.62||y===dy0;put(x,y,edge?21:20)}
  for(let x=dx0-2;x<=dx1+2;x++){put(x,yB,1);put(x,yB+1,0)}
  // the window: a small square, the dim green glow of Worb's work inside
  {const wx=Math.round(cx+hw*.55),wy=yT+9;for(let y=wy;y<wy+9;y++)for(let x=wx-4;x<=wx+4;x++)put(x,y,(y===wy||x===wx-4)?20:22)}
  // the roof: a shaggy mound of reed thatch, its eaves hanging ragged over the wall, the reeds in streaks, moss in patches, the ridge darker with age
  const top=x=>eave-Math.round(64*Math.sqrt(Math.max(0,1-Math.pow((x-cx)/(rw+1),2)))*(1+(gVN(x*.3,1,R.sd&31)-.5)*.08));
  for(let x=Math.round(cx-rw);x<=Math.round(cx+rw);x++){const t0=top(x),hang=2+Math.floor(hs(x,3,4)*4)+(Math.abs(x-cx)<rw-4?1:0);for(let y=t0;y<=eave+hang;y++){const st=Math.floor(hs(x,Math.floor((y-t0)/5),5)*4),ex=(x-cx)/rw;
      let k=y>eave+hang-2?0:st===0?1:st===3?3:2;if(ex>.35&&k>1)k--;if(ex<-.5&&k<3&&y<eave-6)k++;if(y<t0+2)k=Math.min(k,2);
      if(gVN(x*.14,y*.18,(R.sd&63)+11)>.7&&y<eave-2)k=30+(k>1?1:0);/* moss */put(x,y,k===0?100:k+100)}}
  // a crooked pipe out of the roof's east side
  {const px=Math.round(cx+rw*.45);for(let y=top(px)-14;y<=top(px)+2;y++){const sx=px+(y<top(px)-8?1:0);put(sx,y,1);put(sx+1,y,2);put(sx+2,y,0)}}
  for(let q=0;q<W0*H0;q++){const v=T[q];if(v<0){const x=q%W0,y=(q/W0)|0;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const C=v>=130?CRG_MS[v-130]:v>=100?CRG_TH[v-100]:v===22?[96,132,44]:v===21?[70,48,26]:v===20?[5,5,7]:v>=10?CRG_LCH[v-10]:CRG_R[v],p=q*4;D[p]=C[0];D[p+1]=C[1];D[p+2]=C[2];D[p+3]=255}
  g.putImageData(id,0,0);let ty=H0;for(let q=0;q<W0*H0;q++)if(D[q*4+3]){ty=(q/W0)|0;break}return R.hart={c,W0,H0,ay:yB-fd/2,hz:yB-ty}}
piece('worb_hut',{kind:'prop',label:"Worb's hut (bog: walk up to it for the wading boots)",studio:['worb_hut'],art:gHutArt,drawnBy:'gDrawCrag (src/outdoors/crags.js) with hut:1; placed on the clearing\'s island by crgRocks, gard.huts lists it'});
// ---- the toxic water: wade into it anywhere, but it eats at you (owner, Dec 11: "you have to walk through the toxic water and take damage"):
// a hit a moment after you step in, then one every CRG_TOX seconds you stay in, a sickly green fizz round your feet
const CRG_TOX=1.1;
function crgToxic(dt,a){const G=gard;if(!G||!G.crag||!G.wet||P.fly||P.drop)return;const k=Math.floor(P.x)+Math.floor(P.y)*W;if(!G.wet[k]||G.bw&&bogOnBoard(P.x,P.y)){P.toxT=Math.min(.35,(P.toxT??.35)+dt*.25);return}/* the grace comes back slowly on dry ground, so dipping in and out still burns */
  if(Math.random()<dt*14)parts.push({x:P.x+rnd(-.4,.4),y:P.y+rnd(-.05,.3),vx:rnd(-.2,.2),vy:rnd(-.9,-.4),life:rnd(.3,.6),c:Math.random()<.5?'#8ec03a':'#4e7a1e',s:rnd(.05,.1)});
  const mo=G.moat&&gPondD(G.moat,P.x,P.y)<1;/* the tower's moat: far worse */if(mo&&Math.random()<dt*20)parts.push({x:P.x+rnd(-.5,.5),y:P.y+rnd(-.1,.3),vx:rnd(-.3,.3),vy:rnd(-1.3,-.6),life:rnd(.3,.6),c:'#b4d03a',s:rnd(.06,.11)});
  P.toxT=Math.min(P.toxT??.35,mo?BOG_MOATTOX:9)-dt;if(P.toxT<=0){P.toxT=mo?BOG_MOATTOX:CRG_TOX;hurtPlayer(mo?2:1)}}
piece('toxic_water',{kind:'terrain',label:'Toxic water (old crags, no map places it now; bog pools are "pool")',studio:['toxic_water'],drawnBy:'gDrawPools (src/outdoors/pools.js): water in the floor overlay, everything but the stone (crgIsles); crgToxic hurts you in it'});
// ---- the crags' crag clusters and stumps (in the boulders' place in gardenProps): never in a break or before it, never within 4 of the start
function crgRocks(G,free,mark,solidify,rn){const[rx,ry,rw,rh]=G.rect,near=(x,y,r)=>Math.hypot(x-L1.start[0],y-L1.start[1])<r;
  if(G.isle){const S=G.isle,x=S.x-3,y=S.y0+1;solidify(x,y,6,3);G.rocks.push({x,y,w:6,d:3,hut:1,sd:(rn()*1e9)>>>0})}/* Worb's hut on the island in the clearing */
  if(G.bw)bogRuinWalls(G,solidify);/* the bog's abandoned huts */
  /* no boulders on the paths: they didn't read and you got stuck on them */
}
// ---- the edge: crags packed along the solid creep all round (nothing that blocks is undrawn): tall along the north, middling at the sides,
// low along the south so they never hide you
function crgEdge(G,rn){const[rx,ry,rw,rh]=G.rect,C=G.creep;if(!C)return;const cr=(x,y)=>x<rx||y<ry||x>=rx+rw||y>=ry+rh||C[x+y*W],cov=new Uint8Array(N);
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(!C[k]||cov[k])continue;let dir=null;for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]]){const xx=x+a,yy=y+b;if(xx>=rx&&yy>=ry&&xx<rx+rw&&yy<ry+rh&&!C[xx+yy*W]){dir=[a,b];break}}if(!dir)continue;
    const w=2+(rn()<.4?1:0),d=2;let best=null;for(let oy=-(d-1);oy<=0&&!best;oy++)for(let ox=-(w-1);ox<=0&&!best;ox++){let ok=1;for(let b=0;b<d&&ok;b++)for(let a=0;a<w;a++)if(!cr(x+ox+a,y+oy+b))ok=0;if(ok)best=[x+ox,y+oy]}
    const[bx,by]=best||[x,y],ww=best?w:1,dd=best?d:1;for(let b=-1;b<=dd;b++)for(let a=-1;a<=ww;a++){const q=bx+a+(by+b)*W;if(q>=0&&q<N)cov[q]=1}
    const ht=dir[1]>0?34+Math.floor(rn()*22):dir[1]<0?12+Math.floor(rn()*8):22+Math.floor(rn()*16);G.rocks.push({x:bx,y:by,w:ww,d:dd,crag:1,edge:1,ht,sd:(rn()*1e9)>>>0})}}
// ---- the plants: almost no grass (a short tuft here and there), thrift in drifts at the rocks' feet and along the lips, bane in a few clumps,
// a few reeds left round the pond
function crgPlants(G,rn){const[rx,ry,rw,rh]=G.rect,TH=GPI('thrift'),BN=GPI('bane'),RD=GPI('reed'),ok=k=>!solid[k]&&!(G.wet&&G.wet[k])&&!(LDG&&LDG.F[k])&&!(LDG&&LDG.RP[k]);
  for(let k=0;k<N;k++){G.grass[k]=0;const v=G.weed[k];if(v&&RD.includes(v-1)){let w=0;for(const d of[1,-1,W,-W])if(G.wet&&G.wet[k+d])w=1;if(w&&rn()<.35)continue}G.weed[k]=0}
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(ok(k)&&gVN(x*.3,y*.3,301)>.68&&rn()<.3)G.grass[k]=1}/* tufts here and there */
  for(const R of G.rocks){if(R.edge&&rn()<.6)continue;if(rn()<.35)continue;const m=1+Math.floor(rn()*4);for(let i=0;i<m;i++){const x=R.x-1+Math.floor(rn()*(R.w+2)),y=R.y+R.d+Math.floor(rn()*2),k=x+y*W;if(x>=rx&&y>=ry&&x<rx+rw&&y<ry+rh&&ok(k))G.weed[k]=1+TH[Math.floor(rn()*TH.length)]}}
  if(LDG)for(const Rn of LDG.runs)for(let x=Rn.x0;x<=Rn.x1;x++){if(rn()>.08)continue;const k=x+(Rn.L[x-Rn.x0]-1)*W;if(ok(k))G.weed[k]=1+TH[Math.floor(rn()*TH.length)]}
  for(let q=0,tr=0;q<12&&tr<600;tr++){const x=rx+2+Math.floor(rn()*(rw-4)),y=ry+2+Math.floor(rn()*(rh-4));if(!ok(x+y*W))continue;for(let i=0;i<1+Math.floor(rn()*3);i++){const k=x+Math.floor(rn()*3)-1+(y+Math.floor(rn()*2))*W;if(ok(k))G.weed[k]=1+BN[Math.floor(rn()*BN.length)]}q++}}
piece('thrift',{kind:'plant',label:'Thrift (old crags, no map places it now)',studio:['thrift'],drawnBy:'gDrawGrass (src/outdoors/garden-draw.js): a weed kind (GPK thrift), laid by crgPlants'});
piece('bane',{kind:'plant',label:'Bane (old crags, no map places it now)',studio:['bane'],drawnBy:'gDrawGrass (src/outdoors/garden-draw.js): a weed kind (GPK bane), laid by crgPlants'});
// ---- the ground: bare grit, stones lying in it (each with a lit top edge and a shadow under it), 
// (16 px a tile, wrapping every 64: cells of 8 that divide it)
function crgGroundTex(x,y,S){const h=(a,b,c)=>ghs(((a%S)+S)%S,((b%S)+S)%S,c),cx=Math.floor(x/8),cy=Math.floor(y/8);/* the first crags ground, back (owner, Dec 11): grit with stones lying in it */
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X0=cx+a,Y0=cy+b;if(h(X0,Y0,51)>.42)continue;const px=X0*8+1+h(X0,Y0,52)*6,py=Y0*8+1+h(X0,Y0,53)*6,r=1.2+h(X0,Y0,54)*1.8,ex=(x+.5-px)/(r*1.3),ey=(y+.5-py)/r,d=ex*ex+ey*ey;
    if(d<1){return ey<-.45||(ex<-.6&&ey<0)?[120,112,104]:ey>.55?[40,37,36]:[84,78,74]}if(d<1.6&&ey>.6)return[4,4,4]}/* a stone: lit top, dark foot, its shadow on the grit */
  const f=h(x,y,56);if(f<.05)return[6,6,6];if(f>.95)return[34,32,30];return[14,13,13]}/* black ground, the stones lying in it */

function hlLitDraw(A,Rk,dx,dy,u){const S=hlLitDraw.S||(hlLitDraw.S=document.createElement('canvas')),L=hlLitDraw.L||(hlLitDraw.L=document.createElement('canvas'));if(S.width<A.W0||S.height<A.H0){S.width=Math.max(S.width,A.W0);S.height=Math.max(S.height,A.H0)}
  const g=S.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,A.W0,A.H0);g.drawImage(A.c,0,0);
  if(!UNLIT){const wt=A.W0/16,x0=Rk.x+Rk.w/2-wt/2,yt=Rk.y+Rk.d/2-A.ay/16,yb=yt+A.H0/16,nx=Math.max(1,Math.ceil(wt)),ny=Math.max(1,Math.ceil(A.H0/16));L.width=nx+1;L.height=ny+1;const l=L.getContext('2d'),id=l.createImageData(nx+1,ny+1);
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const v=Math.max(0,Math.min(1,lightLv(x0+wt*i/nx,yt+(yb-yt)*j/ny)));id.data[(i+j*(nx+1))*4+3]=Math.round((1-v)*255)}l.putImageData(id,0,0);
    g.globalCompositeOperation='source-atop';g.imageSmoothingEnabled=true;g.drawImage(L,.5,.5,nx,ny,0,0,A.W0,A.H0);/* a light sample every tile or so, blended between */g.globalCompositeOperation='source-over'}
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(S,0,0,A.W0,A.H0,dx,dy,A.W0*u,A.H0*u);ctx.restore()}

function hlFMKOff(A,dx,dy,u){const f=FMK.g;f.save();f.setTransform(ctx.getTransform());f.imageSmoothingEnabled=false;f.globalAlpha=1;f.globalCompositeOperation='destination-out';f.drawImage(A.c,dx,dy,A.W0*u,A.H0*u);f.restore()}
// the plateaus' traced edges, drawn after the dark: you see where high ground begins and ends even out of the torchlight
function hlRimQ(){const Q=hlRimQ.q;if(!Q||!Q.length)return;const sa=ctx.globalAlpha;ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;nesKeep(()=>{ctx.imageSmoothingEnabled=false;for(const[c,x,y,w,h]of Q)ctx.drawImage(c,x,y,w,h)})/* kept as drawn by the palette pass: the dark doesn't swallow it */;ctx.globalAlpha=sa;Q.length=0}
