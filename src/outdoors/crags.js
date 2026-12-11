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
function crgDeep(o){const G=gard,Q=G&&G.lake;if(!Q)return;const ex=o.x-Q.x,ey=o.y-Q.y,D=gPondD(Q,o.x,o.y);if(D>=1||D<1e-4)return;
  const L=Math.hypot(ex,ey)/D/* the shore's distance along this ray: the outline scales with D */,lim=1-CRG_WADE/L;if(D<lim){const s=lim/D;o.x=Q.x+ex*s;o.y=Q.y+ey*s}}
// how deep the water is at tile k: over the boots at the shore, to the knee the last tile and a half before the hold line
function crgWetD(k){const G=gard,Q=G.lake;if(!G.wet[k])return 0;if(!Q)return 1;const x=k%W+.5,y=(k/W|0)+.5,D=gPondD(Q,x,y);if(D>=1.05)return 1;const L=Math.hypot(x-Q.x,y-Q.y)/Math.max(D,1e-3);return(1-D)*L>CRG_WADE-1.5?1.6:1}
// ---- the NES flattening for the crags' ledge faces: nesFlat's three steps and outline, in the crags' grey, the lichen kept orange
const CRG_MSF=[[30,58,26],[62,104,40],[110,156,64]];/* moss, flat */
function crgFlat(c){if(!c||c._cf)return c&&c._cf;const w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data,o=document.createElement('canvas');o.width=w;o.height=h;const og=o.getContext('2d'),oi=og.createImageData(w,h),O=oi.data;
  const L=new Float32Array(w*h).fill(-1),ls=[];for(let q=0;q<w*h;q++){if(D[q*4+3]<128)continue;L[q]=Math.max(D[q*4],D[q*4+1],D[q*4+2]);ls.push(L[q])}if(!ls.length)return c._cf=o;ls.sort((a,b)=>a-b);const t1=ls[Math.floor(ls.length*.3)],t2=ls[Math.floor(ls.length*.82)];
  for(let q=0;q<w*h;q++){if(L[q]<0)continue;const x=q%w,y=(q/w)|0,edge=x===0||y===0||x===w-1||y===h-1||L[q-1]<0||L[q+1]<0||L[q-w]<0||L[q+w]<0,r=D[q*4],g=D[q*4+1],b=D[q*4+2],lc=r>g*1.25&&r>b*2,ms=g>r*1.25&&g>b*1.2;
    const C=L[q]<=2?[4,4,5]/* the foot's shadow */:L[q]>=230?CRG_R[3]/* the lit crest */:edge?CRG_K:lc?CRG_LCH[L[q]>150?1:0]:ms?CRG_MSF[L[q]>120?2:L[q]>80?1:0]:CRG_R[L[q]<t1?0:L[q]<t2?1:2];O[q*4]=C[0];O[q*4+1]=C[1];O[q*4+2]=C[2];O[q*4+3]=255}og.putImageData(oi,0,0);return c._cf=o}
// ---- the layout (owner, Dec 11: most of the region surrounded by very toxic water, a maze of terraced stones to Worb's hut on a little island in a
// big clearing at the centre; "the water should flow from elevation to elevation through little waterways... some kind of logic to the way the
// land meets the water"; "the walkable areas are too broad... they need to be narrow strips of land with various ways to go"):
//  - five levels stepping down from north to south, a cliff the full width between one and the next (the forest's ledge code: its south face,
//    CRG_BH tiles high); the middle level holds the clearing
//  - each level a toxic pool held back by a rocky rim along its cliff's top; the pool spills through notches in the rim, each a thin stream
//    breaking over the rocks of the cliff into the pool below (crgFallDraw); the last level drains into a wide pool along the south
//  - the stone you walk on: the rims, and narrow ridges (two tiles) crossing the pools between one cliff and the next, with a few strips across;
//    the ways up are breaks in the cliffs, where a ridge meets one; ridges that reach a cliff with no break are dead ends
//  - every strip on a level is joined to the rest (a path round), the notches split the rims (wade them, or go round); wading hurts (crgToxic)
//  - the clearing: a pond in its middle with a little rock island, Worb's hut on it; the only way over is wading
const CRG_BH=[3,3,2,2];/* the cliffs' heights, north to south: between levels 0/1, 1/2, 2/3, 3/4 */
function crgIsles(G,rx,ry,rw,rh,rn,mark){
  const E=new Uint8Array(N),F=new Uint8Array(N),FH=new Uint8Array(N),RP=new Uint8Array(N),runs=[],ramps=[],M=new Uint8Array(N),HT=new Uint8Array(N),NO=new Uint8Array(N)/* kept water: notches, the pond */;
  const LV=5,ri=n=>Math.floor(rn()*n),inR=(x,y)=>x>=rx&&y>=ry&&x<rx+rw&&y<ry+rh,cr=(x,y)=>G.creep&&G.creep[x+y*W];
  const land=(x,y,h)=>{if(!inR(x,y)||NO[x+y*W])return;const k=x+y*W;M[k]=1;HT[k]=h||0},wet=(x,y)=>{if(!inR(x,y))return;const k=x+y*W;M[k]=0;HT[k]=0};
  // the cliffs: a lip line the width of the map below each level but the last, jogging a row now and then (held 5+ tiles, never more than a row)
  const ch=(rh-4)/6,CYr=j=>Math.round(ry+2+j*ch),LP=[];for(let b=0;b<LV-1;b++){const base=CYr([1,2,4,5][b])-CRG_BH[b]-1,L=[];let v=0,nx=rx+5+ri(6);for(let x=rx;x<rx+rw;x++){if(x>=nx){v=clamp(v+(rn()<.5?-1:1),-1,1);nx=x+5+ri(7)}L.push(base+v)}LP.push(L)}
  const top=(l,x)=>l===0?ry:LP[l-1][x-rx]+CRG_BH[l-1]+1,bot=(l,x)=>l<LV-1?LP[l][x-rx]:ry+rh-1,X0=rx+3,X1=rx+rw-4;
  // the breaks: two or three in each cliff, apart, the lip held level under each
  const brk=[];for(let b=0;b<LV-1;b++){const n=2+(rn()<.5?1:0),xs=[];for(let tr=0;tr<400&&xs.length<n;tr++){const x=X0+4+ri(X1-X0-12);if(xs.some(q=>Math.abs(q-x)<16))continue;xs.push(x)}
    for(const x of xs){const L=LP[b],l=L[x-rx];for(let c=x-1;c<=x+4;c++)L[c-rx]=l;brk.push({b,x0:x,x1:x+3})}}
  const nearBrk=(b,x,d)=>brk.some(B=>B.b===b&&x>=B.x0-d&&x<=B.x1+d);
  // a ridge: two tiles wide, wandering a little, from row y0 to y1 at about column x
  const ridge=(x,y0,y1)=>{let cx=x;for(let y=y0;y<=y1;y++){if(y%3===0&&rn()<.45)cx=clamp(cx+(rn()<.5?-1:1),x-2,x+2);land(cx,y);land(cx+1,y)}return cx};
  for(let l=0;l<LV;l++){const mid=x=>(top(l,x)+bot(l,x))>>1;
    // the rim along its cliff's top: two rows, a third here and there
    if(l<LV-1)for(let x=rx;x<rx+rw;x++){const b=bot(l,x);if(cr(x,b))continue;land(x,b);land(x,b-1);if(gVN(x*.3,l*7,41)>.55)land(x,b-2)}
    // ridges: up from every break in the cliff below (they land on this rim) and down from every break above, and a few more (some stop short)
    const xs=[];for(const B of brk){if(B.b===l-1)xs.push([B.x0+1,'up']);}for(let tr=0;tr<200&&xs.length<6;tr++){const x=X0+2+ri(X1-X0-4);if(xs.some(([q])=>Math.abs(q-x)<10))continue;xs.push([x,'any'])}
    for(const[x,k]of xs){const t0=top(l,x),b0=l<LV-1?bot(l,x)-1:ry+rh-9;let y0=t0,y1=b0;if(k==='any'){const r=rn();if(r<.25)y1=mid(x)+ri(4);else if(r<.45)y0=mid(x)-ri(4)}if(cr(x,y0))while(y0<y1&&cr(x,y0))y0++;ridge(x,y0,y1)}
    // strips across between neighbouring ridges, partway down
    {const s=xs.map(q=>q[0]).sort((a,b)=>a-b);for(let i=0;i+1<s.length;i++){if(rn()<.45)continue;const xm=(s[i]+s[i+1])>>1,y=mid(xm)+ri(5)-2;for(let x=s[i];x<=s[i+1]+1;x++){land(x,y);land(x,y+1)}}}}
  // the bottom level: a strip along the south pool's shore, the start's ledge on it
  {const y=Math.round(L1.start[1]);for(let x=X0+2;x<=X1-2;x++){if(gVN(x*.2,5,43)>.72)continue;land(x,y);land(x,y+1)}for(let y2=y-2;y2<=y+2;y2++)for(let x=Math.floor(L1.start[0])-4;x<=L1.start[0]+4;x++)land(x,y2)}
  // under each break the stone runs on through it, down onto the level below
  for(const B of brk)for(let c=B.x0;c<=B.x1;c++)for(let y=LP[B.b][c-rx]-1;y<=top(B.b+1,c)+2;y++)land(c,y);
  // the clearing on the middle level: a broad terrace, its corners rounded, the pond and the hut's island in it
  const cx0=Math.round(rx+rw*.36),cx1=Math.round(rx+rw*.64),pcx=(cx0+cx1)>>1,cy0=top(2,pcx)+4,cy1=bot(2,pcx)-5;
  for(let y=cy0;y<=cy1;y++)for(let x=cx0;x<=cx1;x++){const e=Math.min(x-cx0,cx1-x),f=Math.min(y-cy0,cy1-y);if(e+f<3)continue;land(x,y)}
  const pcy=Math.round((cy0+cy1)/2),PW=7,py0=pcy-5,py1=pcy+5,hutI={x0:pcx-4,x1:pcx+3,y0:py0+3,yb:py0+6};
  for(let y=py0;y<=py1;y++)for(let x=pcx-PW;x<=pcx+PW-1;x++){const e=Math.min(x-(pcx-PW),pcx+PW-1-x);if(e<3&&y<py0+1)continue;if(y>=py1-1&&e+(py1-y)<2)continue;wet(x,y);NO[x+y*W]=1}
  for(let y=py0;y<pcy;y++)for(let x=pcx-PW;x<=pcx+PW-1;x++){const k=x+(y-1)*W;if(M[k]&&!M[k+W])HT[k]=2}/* the pond's north bank stands two rows over it */
  for(let y=hutI.y0;y<=hutI.yb;y++)for(let x=hutI.x0;x<=hutI.x1;x++){if(y===hutI.y0&&(x===hutI.x0||x===hutI.x1))continue;NO[x+y*W]=0;land(x,y,2);NO[x+y*W]=2}
  G.isle={x:pcx,y:hutI.y0+1,x0:hutI.x0,x1:hutI.x1,y0:hutI.y0,yb:hutI.yb};
  // each level's stone all one piece (the hut's island apart): any strip left on its own gets a way to the rest, up from it, across the pool, down
  const lvOf=(x,y)=>{for(let l=0;l<LV;l++)if(y>=top(l,x)&&y<=bot(l,x))return l;return -1};
  for(let l=0;l<LV;l++){for(let pass=0;pass<12;pass++){const cm=new Int32Array(N).fill(-1),C=[];for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(!M[k]||cm[k]>=0||NO[k]===2||lvOf(x,y)!==l)continue;const T=[k];cm[k]=C.length;for(let i=0;i<T.length;i++){const q=T[i],qx=q%W,qy=(q/W)|0;for(const[a,b2]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=q+a+b2*W,nx=qx+a,ny=qy+b2;if(!inR(nx,ny)||!M[n]||cm[n]>=0||NO[n]===2||lvOf(nx,ny)!==l)continue;cm[n]=C.length;T.push(n)}}C.push(T)}
      if(C.length<2)break;C.sort((a,b)=>b.length-a.length);const A=C[0],B=C[C.length-1];let best=null,bd=1e9;for(let i=0;i<A.length;i+=2)for(let j=0;j<B.length;j+=2){const a=A[i],b=B[j],d=Math.abs(a%W-b%W)+Math.abs(((a/W)|0)-((b/W)|0));if(d<bd){bd=d;best=[a,b]}}
      const ax=best[0]%W,ay=(best[0]/W)|0,bx=best[1]%W,by=(best[1]/W)|0,ym=Math.max(top(l,ax)+1,Math.min(Math.min(ay,by),bot(l,ax)-4))-(ay===by&&l<LV-1&&ay>=bot(l,ax)-2?3:0);
      for(let y=Math.min(ay,ym);y<=Math.max(ay,ym);y++){land(ax,y);land(ax+1,y)}for(let x=Math.min(ax,bx);x<=Math.max(ax,bx)+1;x++){land(x,ym);land(x,ym+1)}for(let y=Math.min(by,ym);y<=Math.max(by,ym);y++){land(bx,y);land(bx+1,y)}}}
  // the notches: each stretch of a rim holding back pool water spills somewhere: a gap one or two tiles wide, through the rim, over the cliff
  for(let b=0;b<LV-1;b++){let last=-99;for(let tr=0,n=0;tr<300&&n<5+ri(2);tr++){const x=X0+2+ri(X1-X0-6),w=1+(rn()<.5?1:0);if(nearBrk(b,x,5)||Math.abs(x-last)<6)continue;
      const l=LP[b][x-rx];if(LP[b][x+w-1-rx]!==l)continue;let ok=1;for(let c=x;c<x+w;c++){if(M[c+(l-3)*W]&&M[c+(l-4)*W]){ok=0}/* a ridge comes down here: no pool behind it */}if(!ok)continue;
      for(let c=x;c<x+w;c++)for(let y=l-2;y<=l;y++){wet(c,y);NO[c+y*W]=1}last=x;n++}}
  // the runs: each cliff the full width (its breaks open, a stream wherever water reaches its lip), then the pond's bank and the island
  for(let b=0;b<LV-1;b++){const L=LP[b],h=CRG_BH[b],rp=new Uint8Array(rw),wf=new Set();for(const B of brk)if(B.b===b)for(let x=B.x0;x<=B.x1;x++)rp[x-rx]=1;for(let x=rx;x<rx+rw;x++)if(!M[x+L[x-rx]*W]&&!cr(x,L[x-rx]))wf.add(x-rx);
    runs.push({x0:rx,x1:rx+rw-1,L:L.slice(),h,rp,wf:wf.size?wf:null,sd:(rn()*1e9)>>>0,cliff:1});for(let x=rx;x<rx+rw;x++)for(let y=L[x-rx]+1;y<=L[x-rx]+h;y++)if(!rp[x-rx])M[x+y*W]=0}
  {const lp=[];for(let x=rx;x<rx+rw;x++){const L2=[];for(let y=ry;y<ry+rh-1;y++){const k=x+y*W;if(M[k]&&HT[k]&&!M[k+W])L2.push({y,h:HT[k]})}lp.push(L2)}
    let open=[];for(let x=rx;x<rx+rw;x++){const nx=[];for(const p of lp[x-rx]){let R=null;for(const O of open)if(O.h===p.h&&Math.abs(O.L[O.L.length-1]-p.y)<=1&&!nx.includes(O)){R=O;break}if(!R){R={x0:x,L:[],rp:[],h:p.h,sd:(rn()*1e9)>>>0};runs.push(R)}R.L.push(p.y);R.rp.push(0);R.x1=x;nx.push(R)}open=nx}}
  for(const R of runs){R.rp=Uint8Array.from(R.rp);const NW=R.L.length;for(let c=0;c<NW;c++){const x=R.x0+c,l=R.L[c];for(let r=1;r<=R.h;r++){const k=x+(l+r)*W;if(k>=N)continue;F[k]=r;FH[k]=R.h;if(R.rp[c])RP[k]=1}}
    /* the face tapers into a break (ldgArt): where it shows less than half its height the way is open there too */
    const rp=R.rp,fh=R.h*16,TP=Math.round(12+fh*.4);if(rp.some(v=>v))for(let c=0;c<NW;c++){if(rp[c])continue;let best=1e9,gw=0;for(let g=Math.max(0,c-12);g<Math.min(NW,c+13);g++){if(!rp[g])continue;const d=g<c?(c*16+8)-(g*16+15):(g*16)-(c*16+8);if(d<best){best=d;let a0=g,a1=g;while(a0>0&&rp[a0-1])a0--;while(a1<NW-1&&rp[a1+1])a1++;gw=(a1-a0+1)*16}}if(best>=1e9)continue;
      const TI=Math.max(0,Math.min(TP*1.6,(gw-48)/2)),TO=TP*1.5+(TP*1.6-TI)*.6,u=Math.max(0,Math.min(1,(best-1+TI)/(TI+TO))),hf=u*u*(3-2*u);if(hf<.5)for(let r=1;r<=R.h;r++)RP[R.x0+c+(R.L[c]+r)*W]=3}
    if(G.creep)for(let c=0;c<NW;c++){const x=R.x0+c,l=R.L[c];let cv=0;for(let y=l;y<=l+R.h+1;y++)if(G.creep[x+y*W])cv=1;if(cv)for(let r=1;r<=R.h;r++)RP[x+(l+r)*W]=RP[x+(l+r)*W]||3}
    for(let c=0;c<NW;c++){const x=R.x0+c;mark(x,R.L[c]-1,1,R.h+2,0);for(let r=1;r<=R.h;r++)G.grass[x+(R.L[c]+r)*W]=0}}
  for(const B of brk)ramps.push({x0:B.x0,x1:B.x1,h:CRG_BH[B.b],kind:1,y:LP[B.b][B.x0-rx],sd:(rn()*1e9)>>>0});
  LDG={E,F,FH,RP,runs,ramps,nd:1};
  // the rest is the toxic water (each level's its own pool, the cliffs between); nothing is placed in it
  const wi=2+FLOORK.indexOf('water');for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(M[k]||F[k]||cr(x,y))continue;flOv[k]=wi;G.grass[k]=0;mark(x,y,1,1,0)}
  G.toxic=[{x:pcx-5,y:py1-2,w:1}];/* a spot of the toxic water (the studio's subject) */
  for(const Q of ramps)mark(Q.x0-1,Q.y-3,Q.x1-Q.x0+3,Q.h+8,0);mark(hutI.x0-1,hutI.y0-1,hutI.x1-hutI.x0+3,hutI.yb-hutI.y0+3,0);
  /* the strips are narrow: nothing placed on them but the edge's crags and the hut (crgRocks keeps to the clearing and the wider stone) */
  G.crgM=M}
// ---- the cliffs' rock (owner, Dec 11: "the craggy walls dont really read as anything"; the references: mossy rounded rock): the face built of
// rounded lumps of rock crowding together, back ones behind, each lit from above, moss thick on its top, black crevices between; a little lichen
function crgCliffFill(w,H0,line,fh,tE,put,sd){const hs=(a,b,c)=>{const v=Math.sin(a*12.9898+b*78.233+sd+c*3.7)*43758.5453;return v-Math.floor(v)},LU=[];
  for(let x=-6,i=0;x<w+6;i++){const r=6+hs(i,1,21)*6;for(let k=0,n=Math.max(2,Math.round(fh/12));k<n;k++){const f=(k+.5)/n;LU.push({x:x+(hs(i,k,22)-.5)*5,f:f+(hs(i,k,23)-.5)*.15,r:r*(.85+hs(i,k,24)*.35),z:f+hs(i,k,25)*.2,i})}x+=r*1.3}
  LU.sort((a,b)=>a.z-b.z);const ST=[[14,14,20],[40,42,58],[66,68,88],[100,102,124]],MS=[[34,62,26],[60,100,38],[104,146,58]];
  /* the dark between the lumps first */for(let x=0;x<w;x++){const bt=line[x]+fh;for(let y=Math.max(0,tE[x]);y<bt&&y<H0;y++)put(x,y,ST[0])}
  for(const L of LU){const R=L.r;for(let x=Math.floor(L.x-R);x<=L.x+R;x++){if(x<0||x>=w)continue;const cy=line[x]+L.f*fh,t0=tE[x],bt=line[x]+fh;
      for(let y=Math.floor(cy-R*.9);y<=cy+R*.9;y++){if(y<t0||y>=bt||y<0||y>=H0)continue;const nx=(x+.5-L.x)/R,ny=(y+.5-cy)/(R*.9),d=nx*nx+ny*ny;if(d>1)continue;
        const nz=Math.sqrt(1-d),v=.42-.3*nx-.5*ny+.25*nz+(hs(x,y,26)-.5)*.12;if(d>.82){put(x,y,ST[0]);continue}/* the crevice round it */
        const moss=ny<-.05+(gVN(x*.2,y*.2,(sd&63)+30)-.5)*.6;if(moss){put(x,y,MS[v>.62?2:v>.36?1:0]);continue}
        if(gVN(x*.18,y*.22,(sd&63)+33)>.74){put(x,y,CRG_LCH[v>.45?1:0]);continue}put(x,y,ST[v>.6?3:v>.35?2:1])}}}
}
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
  const ST=(x,y,f)=>{const sv=ghs(x,0,61),sp=sv>.5?2:1,ph=((y-f*3*sp+Math.floor(ghs(x,1,62)*40))%12+12)%12;return sv>.45?(ph<4?'#80bd5e':'#559942'):(ph<2?'#80bd5e':ph<7?'#559942':'#3a5e83')};/* in the palette's own colours, kept as drawn (nesKeep) */
  for(let f=0;f<8;f++){const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),P=(x,y,C)=>{g.fillStyle=C;g.fillRect(Math.round(x),Math.round(y),1,1)},fr2=gRng(sd+f*31);
    // the rocks: round, wet and dark (no moss: the water keeps them bare), a pale wet sheen up top, a black outline under
    for(const K of RK)for(let y=Math.floor(K.y-K.r-1);y<=K.y+K.r+1;y++)for(let x=Math.floor(K.x-K.r-1);x<=K.x+K.r+1;x++){const nx=(x+.5-K.x)/K.r,ny=(y+.5-K.y)/(K.r*.85),d=nx*nx+ny*ny;if(d>1.3)continue;
      P(x,y,d>1?'#000000':ny<-.55&&nx<.2?'#186d88':ny<-.1?'#3a5e83':ny<.4?'#183165':'#193441')}/* the cliff's own blues, wet */
    // the water: strands of pale and mid green, each column its own speed, dark at the edges
    for(const[x,y0,y1,w,lip]of SG){for(let y=Math.floor(y0);y<y1;y++){const wb=w>2&&ghs(x,y>>2,63)>.7?1:0,xx=x+(ghs(x,y>>3,64)>.75?1:0);if(w>1){P(xx-1,y,'#1c4124');P(xx+w+wb,y,'#1c4124')}for(let k=0;k<w+wb;k++)P(xx+k,y,lip?(y===y0?'#1c4124':'#80bd5e'):w===1?((y+f*2)%4<2?'#80bd5e':'#336b37'):ST(xx+k,y,f))}}
    // spray where it strikes, foam where it lands: pale flecks thrown up and out, new each frame
    for(const[x,y,w,ft]of SP)for(let q=0;q<(ft?w*5:w*5);q++){const a=fr2()*Math.PI,rr=fr2()*(ft?w*.9+1:w+2);P(x+Math.cos(a)*rr*(ft?1.3:1),y+(ft?fr2()*4-1:-Math.sin(a)*rr*.7),q%3?'#80bd5e':'#559942')}
    fr.push(c)}return CRG_FALL[key]={fr,W0,H0,ox,oy}}
function crgFallDraw(R,ci,l,dx,u){let n=1;while(R.wf.has(ci+n))n++;const A=crgFall(n,R.h,(R.sd+ci*977)%100000),c=A.fr[(Math.floor(t*10)+ci)%8],x=Math.round(dx)+(ci*16-A.ox)*u,y=Math.round(Y(l+1))-(A.oy+2)*u;
  nesKeep(()=>{ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,0,0,A.W0,A.H0,x,y,A.W0*u,A.H0*u);ctx.restore()})/* kept in its own colours: the palette pass turns pale water blue */}
piece('waterfall',{kind:'terrain',label:'Waterfall (toxic, crags)',studio:['crag_ledge'],drawnBy:'crgFallDraw (src/outdoors/crags.js) over the cliff faces where a waterway meets the lip (run.wf), from ldgDrawRow'});
// ---- a crag: a cluster of jagged slabs and spires leaning together over its footprint (back ones first, so the front ones overlap them), each
// split by a ridge into a lit west face and a shadowed east face, banded by the rock's layers (a dark crack, a pale edge under it), notched
// along its sides, crusted with orange lichen in patches, thickest on the lit faces. Drawn flat in the NES tones with a black outline, so it
// needs no flattening; lit like the boulders (gProp: propTone and rimLight, half the flame warmth, the forest's moon rim on top).
function gCragArt(R){if(R.stump)return gStumpArt(R);if(R.hut)return gHutArt(R);if(R.cart)return R.cart;const rn=gRng(R.sd),fw=R.w*16,fd=R.d*16,hm=R.ht||28,W0=fw+12,H0=fd+hm+12,cx=W0/2,gy0=H0-4-fd;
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
function gDrawCrag(Rk){const A=gCragArt(Rk),u=Math.max(1,Math.round(TS/16)),wx=Rk.x+Rk.w/2,wc=Rk.y+Rk.d/2,wy=Rk.y+Rk.d,dx=X(wx)-A.W0/2*u,dy=Y(wc)-A.ay*u;gTarget(Rk.x,Rk.x+Rk.w,wy-A.H0/16,wy,1);
  gProp(A.c,A.W0,A.H0,dx,dy,wx,wy-.05,A.hz/16,!!Rk.stump/* bleached wood takes the cold cast, stone doesn't */,.6,undefined,Rk.stump?undefined:.5);gMoonDraw(gMoonRim(A.c,{top:1}),dx,dy,u,wx-A.W0/32,wc-A.ay/16,wy-.3)}
piece('crag',{kind:'prop',label:'Crag',studio:['crag'],art:gCragArt,drawnBy:'gDrawCrag (src/outdoors/crags.js); laid out by crgRocks (clusters) and crgEdge (the edge), gard.crags lists them'});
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
piece('gnarled_tree',{kind:'prop',label:'Gnarled dead tree (bleached, huge roots)',studio:['gnarled_tree'],art:gStumpArt,drawnBy:'gDrawCrag (src/outdoors/crags.js) with stump:1; a few placed by crgRocks, gard.stumps lists them'});
// ---- Worb's hut (owner, Dec 11: "worb's hut is on a little island" in the clearing at the centre). A squat round hut of stacked stone, crusted
// with lichen like the crags round it, under a shaggy mound of old reed thatch hanging over the eaves, moss growing in it; a low arched door
// to the south (you come to it over the water), a small window glowing a dim sick green. Sized to the player (Proportion rule): the door a head
// taller than him, the wall to his eyes, the roof's top about twice his height. Solid over its footprint (4x2), drawn like the crags (gProp).
const CRG_TH=[[58,34,30],[100,64,46],[124,83,62],[160,104,72]],CRG_MS=[[38,62,26],[66,98,40]];
function gHutArt(R){if(R.hart)return R.hart;const fw=R.w*16,fd=R.d*16,W0=fw+24,H0=fd+78,cx=W0/2,yB=H0-5,yT=yB-20,eave=yT+3,hw=fw/2-4,rw=hw+6;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int16Array(W0*H0).fill(-1);
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)},put=(x,y,k)=>{if(x>=0&&y>=0&&x<W0&&y<H0)T[x+y*W0]=k};
  // the wall: stacked stones in staggered courses, each with a lit top edge, dark joints between; the round wall's ends turn away (darker)
  for(let y=yT;y<=yB;y++){const cr=Math.floor((yB-y)/5),cy=(yB-y)%5,off=(cr%2)*4;for(let x=Math.round(cx-hw);x<=Math.round(cx+hw);x++){const ex=(x-cx)/hw,bw=7+Math.floor(hs(cr,Math.floor((x+off)/8),1)*3),bx=(x+off)%bw;
    let k=cy===4?0:bx===0?0:cy===3?3:2;if(Math.abs(ex)>.78&&k>1)k--;if(ex>.45&&k>1&&cy<3)k--;if(hs(x>>1,y>>1,2)<.06)k=Math.max(0,k-1);
    if(k>=2&&gVN(x*.2,y*.25,(R.sd&63)+3)>.68)k=10+(k>2?1:0);/* lichen */put(x,y,k)}}
  // the door: a low arch, a worn wooden frame, black inside; a flat stone at the sill
  const dx0=Math.round(cx-7),dx1=Math.round(cx+5),dy0=yB-17;for(let y=dy0;y<=yB;y++)for(let x=dx0;x<=dx1;x++){const ax=(x-(dx0+dx1)/2)/((dx1-dx0)/2+.5),ar=y<dy0+5?(y-dy0)/5:1;if(ax*ax>ar*1.1)continue;const edge=ax*ax>ar*.62||y===dy0;put(x,y,edge?21:20)}
  for(let x=dx0-2;x<=dx1+2;x++){put(x,yB,1);put(x,yB+1,0)}
  // the window: a small square, the dim green glow of Worb's work inside
  {const wx=Math.round(cx+hw*.55),wy=yT+5;for(let y=wy;y<wy+5;y++)for(let x=wx-2;x<=wx+2;x++)put(x,y,(y===wy||x===wx-2)?20:22)}
  // the roof: a shaggy mound of reed thatch, its eaves hanging ragged over the wall, the reeds in streaks, moss in patches, the ridge darker with age
  const top=x=>eave-Math.round(38*Math.sqrt(Math.max(0,1-Math.pow((x-cx)/(rw+1),2)))*(1+(gVN(x*.3,1,R.sd&31)-.5)*.08));
  for(let x=Math.round(cx-rw);x<=Math.round(cx+rw);x++){const t0=top(x),hang=2+Math.floor(hs(x,3,4)*4)+(Math.abs(x-cx)<rw-4?1:0);for(let y=t0;y<=eave+hang;y++){const st=Math.floor(hs(x,Math.floor((y-t0)/5),5)*4),ex=(x-cx)/rw;
      let k=y>eave+hang-2?0:st===0?1:st===3?3:2;if(ex>.35&&k>1)k--;if(ex<-.5&&k<3&&y<eave-6)k++;if(y<t0+2)k=Math.min(k,2);
      if(gVN(x*.14,y*.18,(R.sd&63)+11)>.7&&y<eave-2)k=30+(k>1?1:0);/* moss */put(x,y,k===0?100:k+100)}}
  // a crooked pipe out of the roof's east side
  {const px=Math.round(cx+rw*.45);for(let y=top(px)-9;y<=top(px)+2;y++){const sx=px+(y<top(px)-5?1:0);put(sx,y,1);put(sx+1,y,2);put(sx+2,y,0)}}
  for(let q=0;q<W0*H0;q++){const v=T[q];if(v<0){const x=q%W0,y=(q/W0)|0;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const C=v>=130?CRG_MS[v-130]:v>=100?CRG_TH[v-100]:v===22?[96,132,44]:v===21?[70,48,26]:v===20?[5,5,7]:v>=10?CRG_LCH[v-10]:CRG_R[v],p=q*4;D[p]=C[0];D[p+1]=C[1];D[p+2]=C[2];D[p+3]=255}
  g.putImageData(id,0,0);let ty=H0;for(let q=0;q<W0*H0;q++)if(D[q*4+3]){ty=(q/W0)|0;break}return R.hart={c,W0,H0,ay:yB-fd/2,hz:yB-ty}}
piece('worb_hut',{kind:'prop',label:"Worb's hut",studio:['worb_hut'],art:gHutArt,drawnBy:'gDrawCrag (src/outdoors/crags.js) with hut:1; placed on the clearing\'s island by crgRocks, gard.huts lists it'});
// ---- the toxic water: wade into it anywhere, but it eats at you (owner, Dec 11: "you have to walk through the toxic water and take damage"):
// a hit a moment after you step in, then one every CRG_TOX seconds you stay in, a sickly green fizz round your feet
const CRG_TOX=1.1;
function crgToxic(dt){const G=gard;if(!G||!G.crag||!G.wet||P.fly||P.drop)return;const k=Math.floor(P.x)+Math.floor(P.y)*W;if(!G.wet[k]){P.toxT=.35;return}
  if(Math.random()<dt*14)parts.push({x:P.x+rnd(-.4,.4),y:P.y+rnd(-.05,.3),vx:rnd(-.2,.2),vy:rnd(-.9,-.4),life:rnd(.3,.6),c:Math.random()<.5?'#8ec03a':'#4e7a1e',s:rnd(.05,.1)});
  P.toxT=(P.toxT??.35)-dt;if(P.toxT<=0){P.toxT=CRG_TOX;hurtPlayer(1)}}
piece('toxic_water',{kind:'terrain',label:'Toxic water (hurts)',studio:['toxic_water'],drawnBy:'gDrawPools (src/outdoors/pools.js): water in the floor overlay, everything but the stone (crgIsles); crgToxic hurts you in it'});
// ---- the crags' crag clusters and stumps (in the boulders' place in gardenProps): never in a break or before it, never within 4 of the start
function crgRocks(G,free,mark,solidify,rn){const[rx,ry,rw,rh]=G.rect,near=(x,y,r)=>Math.hypot(x-L1.start[0],y-L1.start[1])<r;
  if(G.isle){const S=G.isle,x=S.x-2,y=S.y0+1;solidify(x,y,4,2);G.rocks.push({x,y,w:4,d:2,hut:1,sd:(rn()*1e9)>>>0})}/* Worb's hut on the island in the clearing */
  for(let q=0,tr=0;q<18&&tr<1500;tr++){const S=CRG_SIZES[Math.floor(rn()*CRG_SIZES.length)],w=S[0],d=S[1],x=rx+2+Math.floor(rn()*(rw-4-w)),y=ry+2+Math.floor(rn()*(rh-4-d));if(near(x+w/2,y+d/2,5)||!free(x,y,w,d,1,true))continue;
    if(G.rocks.some(R=>!R.edge&&Math.hypot(R.x+R.w/2-x-w/2,R.y+R.d/2-y-d/2)<7))continue;solidify(x,y,w,d);mark(x,y,w,d,2);G.rocks.push({x,y,w,d,crag:1,ht:16+Math.floor(rn()*(d>1?26:14)),sd:(rn()*1e9)>>>0});q++}
  for(let q=0,tr=0;q<4&&tr<3000;tr++){const x=rx+6+Math.floor(rn()*(rw-14)),y=ry+6+Math.floor(rn()*(rh-12));if(near(x,y,8)||!free(x-2,y-1,8,4,0,true))continue;if(G.rocks.some(R=>R.stump&&Math.hypot(R.x-x,R.y-y)<22))continue;/* only a few, far apart: set pieces */
    solidify(x,y,4,2);mark(x-2,y-2,8,5,1);G.rocks.push({x,y,w:4,d:2,stump:1,big:q%2,sd:(rn()*1e9)>>>0});q++}}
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
piece('thrift',{kind:'plant',label:'Thrift (toxic pink flowers)',studio:['thrift'],drawnBy:'gDrawGrass (src/outdoors/garden-draw.js): a weed kind (GPK thrift), laid by crgPlants'});
piece('bane',{kind:'plant',label:'Bane (toxic yellow-green bells)',studio:['bane'],drawnBy:'gDrawGrass (src/outdoors/garden-draw.js): a weed kind (GPK bane), laid by crgPlants'});
// ---- the ground: bare grit, stones lying in it (each with a lit top edge and a shadow under it), 
// (16 px a tile, wrapping every 64: cells of 8 that divide it)
function crgGroundTex(x,y,S){const h=(a,b,c)=>ghs(((a%S)+S)%S,((b%S)+S)%S,c),cx=Math.floor(x/8),cy=Math.floor(y/8);/* the first crags ground, back (owner, Dec 11): grit with stones lying in it */
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X0=cx+a,Y0=cy+b;if(h(X0,Y0,51)>.42)continue;const px=X0*8+1+h(X0,Y0,52)*6,py=Y0*8+1+h(X0,Y0,53)*6,r=1.2+h(X0,Y0,54)*1.8,ex=(x+.5-px)/(r*1.3),ey=(y+.5-py)/r,d=ex*ex+ey*ey;
    if(d<1){return ey<-.45||(ex<-.6&&ey<0)?[52,49,56]:ey>.55?[16,15,18]:[30,28,33]}if(d<1.6&&ey>.6)return[3,3,4]}/* a stone: lit top, dark foot, its shadow on the grit */
  const f=h(x,y,56);if(f<.05)return[3,3,4];if(f>.95)return[22,21,24];return[10,10,12]}
