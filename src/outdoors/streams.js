// POISON STREAMS (Dec 16): streams of poisoned water cut across the overworld, entering a map at one edge and leaving by another.
// One template for every map (strmLay): a centre line through a few fixed points, meandering between them, its water painted as tiles
// ('water' in flOv, gard.wet) so the pools code draws it (gPoolBake bakes its shore and depth from the centre line, gDrawPools draws the
// scum drifting downstream: strmFlecks). Across it:
//   - the deep channel down the middle can't be waded: you are held at its edge (strmHold), the bot sees it as solid (strmDeepT);
//     it reads by its black water between the paler shallows
//   - fords: the deep channel gives out where a trail crosses (shallow from bank to bank); wading it fills the poison bar (POIS.wade.stream)
//   - where it crosses a ledge it falls over the lip (the crags' falls: crgFall), narrowing to the notch, shallow above and below
// Banks get the ponds' reeds and the grass's ragged fade for free (G.wet). Bugs keep out of it (pushWater); only striders go in water.
//   hw     half its width (tiles), wobbling by hwW        deep   the deep channel's half width is hw less this (shallows either side)
//   ford   half width at a ford                           fordL  tiles of stream past the trail either side of a ford, shallow all across
//   fall   half width at a fall (as wide as the stream)        fallL  tiles above and below a fall that are shallow
//   amp,wl the meander: tiles out from the line, tiles per bend      spd  the current, tiles a second
//   step   tiles between a ford's stepping stones     hopT  seconds a hop from stone to stone takes
//   edge   tiles between the stones along its edges (in the shallows, just breaking the surface)
//   fleck  scum bits per tile of stream (yellow-green)               ripple  streaks of current per tile (the water's own blues)
const STRM={hw:2.5,hwD:2.83,deep:1.5,deepD:1.41,tw:2.9,td:1.45,run:3,ford:2.7,fordL:2.6,fall:2.4,edge:.45,step:2,hopT:.26,bub:.5,fallL:4,amp:1.8,wl:16,spd:1.1,fleck:2.4,ripple:7};
const STRM_DS=.25;/* the centre line's sample spacing, tiles */
function strmMean(a){let s=0;for(const v of a)s+=v;return s/a.length}
// the forest's stream: in at one side between two terraces, across the trail at a ford, over the terrace nearest the middle by a fall, out at
// the other side a terrace lower. Nothing on a fixed tile: the forest is laid fresh every time, so it is found from the trail and the ledges.
function strmForest(G,rx,ry,rw,rh,rn,mark){if(!LDG||!LDG.runs.length||!G.trailX)return;
  const R=LDG.runs.filter(Q=>Q.x0<=rx+2&&Q.x1>=rx+rw-3).sort((a,b)=>strmMean(a.L)-strmMean(b.L));if(!R.length)return;
  const lip=(Q,x)=>Q.L[Math.max(0,Math.min(Q.L.length-1,Math.round(x)-Q.x0))];
  let di=0,bd=1e9;R.forEach((Q,i)=>{const d=Math.abs(strmMean(Q.L)-(ry+rh*.44));if(d<bd){bd=d;di=i}});const D=R[di],U=R[di-1],B=R[di+1];
  const top=x=>U?lip(U,x)+U.h+1:ry,bot=x=>B?lip(B,x):ry+rh-1,midU=x=>(top(x)+lip(D,x))/2,midL=x=>(lip(D,x)+D.h+1+bot(x))/2;
  // the ford: where the trail runs through the middle of the band above the fall's terrace
  let yF=midU(rx+rw/2);for(let q=0;q<4;q++)yF=midU(G.trailX(yF));const xF=G.trailX(yF);
  // the fall: a level stretch of lip as wide as the stream (7 tiles, else 5, else 3), clear of every way up by 4, 8 tiles from the trail, 10 from the sides, nearest 16 off the trail on the roomier side
  let side=xF<rx+rw/2?1:-1;const ok=(x,lv)=>{if(x<rx+10||x>rx+rw-11||Math.abs(x-G.trailX(lip(D,x)))<8)return false;const l=lip(D,x);for(let a=-lv;a<=lv;a++)if(lip(D,x+a)!==l)return false;
    for(let a=-4;a<=4;a++)for(let r=1;r<=D.h;r++){const k=x+a+(lip(D,x+a)+r)*W;if(LDG.RP[k])return false}for(let a=-2;a<=2;a++)for(let y=l-1;y<=l+D.h+2;y++)if(G.creep&&G.creep[x+a+y*W]||solid[x+a+y*W])return false;return true};
  let xc=-1;for(const lv of[3,2,1])for(const sd of[side,-side]){if(xc>=0)break;const want=Math.round(xF+sd*16);for(let d=0;d<rw&&xc<0;d++)for(const x of[want+d,want-d])if(xc<0&&(x-xF)*sd>0&&ok(x,lv)){xc=x;side=sd}}if(xc<0)return;/* a lip level the whole width of the fall first (so the curtain's top is one straight lip), the roomier side first */
  const l=lip(D,xc),e0=side>0?rx-3:rx+rw+2,e1=side>0?rx+rw+2:rx-3;
  strmLay(G,rn,mark,{pts:[[e0,midU(side>0?rx:rx+rw-1)],[xF+.5,yF+.5],[xc+.5,l-4],[xc+.5,l+D.h+5],[e1,midL(side>0?rx+rw-1:rx)]],
    fix:[1,2,3],straight:[2],ford:[1],path:G.path,fall:{run:D,x:xc,l,h:D.h,seg:2},band:s=>s<2?[top,x=>lip(D,x)]:[x=>lip(D,x)+D.h+1,bot]})}
// lay a stream: spec.pts the points it passes (first and last off the map's edges), fix the ones the meander keeps still, straight the
// segments drawn dead straight (a fall), ford the points a trail fords, fall the ledge it drops over, band(seg) the rows it keeps between
function strmLay(G,rn,mark,spec){const P0=spec.pts,n=P0.length,ph=rn()*6.283,ph2=rn()*6.283,si=(G.streams||(G.streams=[])).length;
  // the line: a smooth curve through the points (Hermite, tangents from the neighbours; along a straight segment's own direction)
  const tan=i=>{const st=spec.straight||[];if(st.includes(i))return[P0[i+1][0]-P0[i][0],P0[i+1][1]-P0[i][1]];if(st.includes(i-1))return[P0[i][0]-P0[i-1][0],P0[i][1]-P0[i-1][1]];const a=P0[Math.max(0,i-1)],b=P0[Math.min(n-1,i+1)];return[(b[0]-a[0])/2,(b[1]-a[1])/2]};
  const raw=[],seg=[];for(let i=0;i<n-1;i++){const a=P0[i],b=P0[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(4,Math.ceil(L/.1)),st=(spec.straight||[]).includes(i),t0=tan(i),t1=tan(i+1);
    for(let q=0;q<m;q++){const u=q/m;if(st){raw.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);seg.push(i);continue}const u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=-2*u3+3*u2,h3=u3-u2;raw.push([h0*a[0]+h1*t0[0]+h2*b[0]+h3*t1[0],h0*a[1]+h1*t0[1]+h2*b[1]+h3*t1[1]]);seg.push(i)}}
  raw.push(P0[n-1].slice());seg.push(n-2);
  const resample=(A,S)=>{const o=[],os=[];let acc=0,next=0;for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(next<=acc+L){const u=L?(next-acc)/L:0;o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);os.push(S[i]);next+=STRM_DS}acc+=L}return[o,os]};
  let[pt,sg]=resample(raw,seg);
  // the meander: out along the normal, still at the fixed points, full strength 9 tiles from them; then kept inside its band
  {const fx=(spec.fix||[]).map(i=>{let b=0,bd=1e9;pt.forEach((p,j)=>{const d=Math.hypot(p[0]-P0[i][0],p[1]-P0[i][1]);if(d<bd){bd=d;b=j}});return b*STRM_DS});
    const ST=spec.straight||[],out=pt.map((p,j)=>{const a=pt[Math.max(0,j-1)],b=pt[Math.min(pt.length-1,j+1)],tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1,s=j*STRM_DS;let w=1;for(const f of fx){const d=Math.abs(s-f);w=Math.min(w,d<3?0:d>9?1:((d-3)/6)**2*(3-2*(d-3)/6))}if(ST.includes(sg[j]))w=0;
      const o=w*STRM.amp*(Math.sin(s/STRM.wl*6.283+ph)+.45*Math.sin(s/STRM.wl*15.1+ph2));let x=p[0]-ty/tl*o,y=p[1]+tx/tl*o;
      if(spec.band&&w>0){const[ta,tb]=spec.band(sg[j]),av=f=>{let m=0;for(let a=-6;a<=6;a++)m+=f(x+a);return m/13}/* the band's edges smoothed: a lip's jogs never kink the stream */,lo=av(ta)+STRM.hw+1.6,hi=av(tb)-STRM.hw-1.6;if(lo<=hi)y=Math.max(lo,Math.min(hi,y));else y=(ta(x)+tb(x))/2}return[x,y,w]});
    /* then eased along its length where it may move, so a clamp never leaves a corner */for(let it=0;it<3;it++){const c=out.map(p=>p.slice());for(let j=6;j<out.length-6;j++){if(!(c[j][2]>0))continue;let sx=0,sy=0;for(let a=-6;a<=6;a++){sx+=c[j+a][0];sy+=c[j+a][1]}out[j][0]+=(sx/13-out[j][0])*c[j][2];out[j][1]+=(sy/13-out[j][1])*c[j][2]}}
    [pt,sg]=resample(out.map(p=>[p[0],p[1]]),sg)}
  // then snapped to the tile grid: tile centres in straight and 45-degree runs (the player's 8 facings, like the bog's planks), through every laid point
  {const an=P0.map((p,i)=>{if(i===0)return 0;if(i===n-1)return pt.length-1;let b=0,bd=1e9;pt.forEach((q,j)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;b=j}});return b});for(let i=1;i<an.length;i++)an[i]=Math.max(an[i],an[i-1]+1);
    const O=tpOcto(pt,an,STRM.run);[pt,sg]=resample(O.pts,O.seg.slice(1).concat([O.seg[O.seg.length-1]]))}
  const NP=pt.length,L=NP*STRM_DS,sAt=i=>{let b=0,bd=1e9;pt.forEach((p,j)=>{const d=Math.hypot(p[0]-P0[i][0],p[1]-P0[i][1]);if(d<bd){bd=d;b=j}});return b*STRM_DS};
  // a ford is shallow along every stretch of the stream the trail touches (it may cross at a slant), whatever point it was laid through
  const fordR=[];if(spec.path){let a0=-1;for(let j=0;j<=NP;j++){let on=0;if(j<NP){const a=pt[Math.max(0,j-1)],b=pt[Math.min(NP-1,j+1)],tl=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/tl,ny=(b[0]-a[0])/tl;for(let o=-STRM.ford;o<=STRM.ford&&!on;o+=.5){const x=Math.floor(pt[j][0]+nx*o),y=Math.floor(pt[j][1]+ny*o);if(x>=0&&y>=0&&x<W&&y<H&&spec.path[x+y*W])on=1}}
    if(on&&a0<0)a0=j;if(!on&&a0>=0){fordR.push([a0*STRM_DS,(j-1)*STRM_DS]);a0=-1}}}
  const fords=fordR.length?fordR.map(r=>(r[0]+r[1])/2):(spec.ford||[]).map(sAt),F=spec.fall,fs=F?[(()=>{let b=0;pt.forEach((p,j)=>{if(Math.abs(p[1]-(F.l+.5))<Math.abs(pt[b][1]-(F.l+.5))&&sg[j]===F.seg)b=j});return b*STRM_DS})()]:[];
  const ease=(d,a,b)=>d<=a?0:d>=b?1:((d-a)/(b-a))**2*(3-2*(d-a)/(b-a));
  // the width along it: wobbling; wide and shallow at a ford, narrowed to its notch at a fall (shallow either side of it)
  const dg=j=>{const a=pt[Math.max(0,Math.min(NP-2,j))],b=pt[Math.max(1,Math.min(NP-1,j+1))];return Math.abs(b[0]-a[0])>.05&&Math.abs(b[1]-a[1])>.05}/* a 45-degree run */;
  // the width along it: one width, whole tiles across (a 45-degree run's tiles sit a little further apart); the deep channel gives out at a ford and round a fall
  const hw=new Float32Array(NP),dh=new Float32Array(NP);for(let j=0;j<NP;j++){const s=j*STRM_DS,D=dg(j);let dk=1;
    fords.forEach((f,i)=>{const r=fordR[i]||[f,f],d=Math.max(0,r[0]-s,s-r[1]);if(d<STRM.fordL)dk=0});for(const f of fs)if(Math.abs(s-f)<STRM.fallL)dk=0;
    hw[j]=D?STRM.hwD:STRM.hw;dh[j]=dk?(D?STRM.deepD:STRM.deep):0}
  // a ford's stepping stones: big flat stones from bank to bank, a hop apart; walk at the water from one and you hop to the next (strmHop)
  const stones=[],hs=[];for(const f of fords){const j=Math.min(NP-2,Math.round(f/STRM_DS)),a=pt[j],b=pt[j+1],ux=Math.sign(Math.round((b[0]-a[0])*20)),uy=Math.sign(Math.round((b[1]-a[1])*20)),D=ux&&uy,cx=Math.floor(a[0])+.5,cy=Math.floor(a[1])+.5;
    for(let k=-2;k<=2;k+=D?1:2)stones.push(hs[hs.length]={x:cx-uy*k,y:cy+ux*k,r:7,sd:(rn()*1e9)>>>0,hop:1})}/* one on every other tile across (every tile on a 45-degree run), square on to the stream */
  const S={id:si,pt,hw,dh,L,NP,fords,fordR,falls:fs,stones,hs,bk:new Map(),x:P0[(spec.ford||[1])[0]][0],y:P0[(spec.ford||[1])[0]][1]};
  // which samples lie near each tile, so the nearest point of the line is found quickly (strmNear)
  {const R=Math.ceil(STRM.tw+3);for(let j=0;j<NP-1;j++){const cx=Math.floor(pt[j][0]),cy=Math.floor(pt[j][1]);for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const x=cx+a,y=cy+b;if(x<0||y<0||x>=W||y>=H)continue;const k=x+y*W;let A=S.bk.get(k);if(!A)S.bk.set(k,A=[]);if(A[A.length-1]!==j)A.push(j)}}}
  G.streams.push(S);
  // the tiles: water where the line is within its width (never on a ledge's face: the fall goes over it), deep in the middle; nothing else stands near
  const wi=2+FLOORK.indexOf('water');G.strm=G.strm||new Uint8Array(N);G.strmId=G.strmId||new Uint8Array(N);
  for(const k of S.bk.keys()){const x=k%W,y=(k/W)|0,q=strmNear(S,x+.5,y+.5);if(!q)continue;if(q.d<hw[q.j]+2.5)mark(x,y,1,1,0);if(q.d>=STRM.tw||LDG&&LDG.F[k])continue;
    G.strmId[k]=si+1;G.strm[k]=q.d<STRM.td&&dh[q.j]>0?2:1}
  // whole tiles only: no lone tile of water or a one-tile notch of land in it
  for(let it=0;it<2;it++)for(const k of S.bk.keys()){if(LDG&&LDG.F[k])continue;const o=[k-1,k+1,k-W,k+W].filter(q=>G.strmId[q]===si+1).length;if(G.strmId[k]===si+1&&o<=1){G.strmId[k]=0;G.strm[k]=0}else if(!G.strmId[k]&&o>=3&&1){G.strmId[k]=si+1;G.strm[k]=1}}
  for(const k of S.bk.keys())if(G.strmId[k]===si+1){flOv[k]=wi;G.grass[k]=0;if(G.weed)G.weed[k]=0}
  // stones along both edges: small, half sunk, a few px into the shallows off the bank, on the bank tiles in loose clumps (none at a ford or a fall)
  for(const k of S.bk.keys()){if(G.strmId[k]!==si+1)continue;const x=k%W,y=(k/W)|0,q=strmNear(S,x+.5,y+.5);if(!q||strmBank(S,q.j*STRM_DS)<.6||rn()>STRM.edge)continue;
    for(const[a,b]of[[0,-1],[0,1],[-1,0],[1,0]]){const n=k+a+b*W;if(G.strmId[n]||LDG&&LDG.F[n])continue;stones.push({x:x+.5+a*.32,y:y+.5+b*.32,r:3,sd:(rn()*1e9)>>>0,low:1});break}}
  // the fall: the columns of the ledge's face with the stream on its lip and at its foot
  if(F){const Q=F.run,cs=[];for(let x=F.x-4;x<=F.x+4;x++){const ci=x-Q.x0,l=Q.L[ci];if(G.strmId[x+l*W]===si+1&&G.strmId[x+(l+Q.h+1)*W]===si+1)cs.push(ci)}if(cs.length){Q.wf=Q.wf||new Set();Q.swf=Q.swf||new Set();for(const c of cs){Q.wf.add(c);Q.swf.add(c)}{const c0=Math.min(...cs),c1=Math.max(...cs);Q.sf={cx:Q.x0+(c0+c1+1)/2,hw:(c1-c0+1)/2-.2}}/* the curtain is the stream's own width where it meets the lip, whole tiles */S.fall={x:F.x,y:F.l,h:F.h}}}
  return S}
// a stream's waterfall: the whole stream pours over the lip as one wide curtain (the crags' falls were thin spouts), a pale lip where it
// bends over, strands of light sliding down, dark edges with a black line, a rock or two breaking it, foam and scum churning at its foot
const STRM_FALL={};
function strmFallArt(R){if(R.sfa)return R.sfa;const F=R.sf,ox=6,oy=4,x0=Math.round((F.cx-F.hw+.2)*16),x1=Math.round((F.cx+F.hw-.2)*16),cw=x1-x0,lipAt=px=>R.L[Math.max(0,Math.min(R.L.length-1,Math.floor(px/16)-R.x0))];
  let l0=1e9,l1=-1e9;for(let px=x0;px<x1;px++){l0=Math.min(l0,lipAt(px));l1=Math.max(l1,lipAt(px))}const fh=(l1-l0+R.h)*16+6/* on into the water at its foot */,W0=cw+ox*2,H0=fh+oy+14,rn=gRng(R.sd),fr=[],top=[];for(let x=0;x<cw;x++)top.push((lipAt(x0+x)-l0)*16)/* where the lip steps, the curtain starts at its own lip */;
  const ex=[],ph=[];for(let y=0;y<H0;y++)ex.push([Math.round((rn()-.5)*1.2),Math.round((rn()-.5)*1.2)]);for(let x=0;x<W0;x++)ph.push([Math.floor(rn()*24),1+Math.floor(rn()*2),rn()]);
  const C=['#000000','#04080c','#0e201e','#1c3a34','#2a5446','#8ca010'];/* the stream's own water and current colours, so the curtain is lit no brighter than the water feeding it */
  for(let f=0;f<8;f++){const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),P=(x,y,k)=>{g.fillStyle=C[k];g.fillRect(Math.round(x),Math.round(y),1,1)},fr2=gRng(R.sd+f*31);
    for(let y=oy;y<oy+fh+3;y++){const a=ox+ex[y][0],b=ox+cw-1+ex[y][1];
      for(let x=a;x<=b;x++){const t0=oy+top[Math.max(0,Math.min(cw-1,x-ox))];if(y<t0)continue;if(x===a||x===b){P(x,y,y<t0+2?2:1);P(x+(x===a?-1:1),y,0);continue}if(y<t0+2){P(x,y,y===t0?2:4);continue}/* the lip, bending over pale */
        const p=ph[x],v=((y-t0-f*3*p[1]+p[0])%24+24)%24;P(x,y,p[2]>.72?(v<5?4:v<12?3:2):p[2]>.3?(v<3?3:v<14?2:1):(v<2?2:1))}}/* strands sliding down, the faster ones paler */
    const fy=oy+fh+3;for(let q=0;q<cw*3;q++){const x=ox+fr2()*cw,y=fy-2+fr2()*fr2()*9;P(x,y,q%7===0?5:q%3?3:4)}/* foam at the foot, scum in it */
    fr.push(c)}return R.sfa={fr,W0,H0,ox,oy,x0,l0}}
function strmFallDraw(R,u){const A=strmFallArt(R),c=A.fr[Math.floor(t*10)%8],x=Math.round(X(A.x0/16))-A.ox*u,y=Math.round(Y(A.l0+1))-(A.oy+2)*u;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,0,0,A.W0,A.H0,x,y,A.W0*u,A.H0*u);ctx.restore()}
// the nearest point of a stream's line to (x,y): its distance d, the sample j, the point and which side
function strmNear(S,x,y){const A=S.bk.get(Math.floor(x)+Math.floor(y)*W);if(!A)return null;let bd=1e9,bj=-1,bu=0;const pt=S.pt;
  for(const j of A){const a=pt[j],b=pt[j+1],vx=b[0]-a[0],vy=b[1]-a[1],l2=vx*vx+vy*vy||1;let u=((x-a[0])*vx+(y-a[1])*vy)/l2;u=u<0?0:u>1?1:u;const dx=x-a[0]-vx*u,dy=y-a[1]-vy*u,d=dx*dx+dy*dy;if(d<bd){bd=d;bj=j;bu=u}}
  if(bj<0)return null;const a=pt[bj],b=pt[bj+1];return{d:Math.sqrt(bd),j:bj,u:bu,px:a[0]+(b[0]-a[0])*bu,py:a[1]+(b[1]-a[1])*bu,tx:b[0]-a[0],ty:b[1]-a[1]}}
function strmDH(S,q){return S.dh[q.j]+(S.dh[Math.min(S.NP-1,q.j+1)]-S.dh[q.j])*q.u}
function strmHW(S,q){return S.hw[q.j]+(S.hw[Math.min(S.NP-1,q.j+1)]-S.hw[q.j])*q.u}
// the deep channel holds you at its edge: you can wade the shallows either side, not the middle (nor are you knocked or hopped into it)
function strmHold(o){const G=gard;if(!G||!G.streams||!G.streams.length||o.fly||o.drop)return;for(const S of G.streams){const q=strmNear(S,o.x,o.y);if(!q)continue;const h=strmDH(S,q)+.12;if(h<=.12||q.d>=h)continue;
  let nx=o.x-q.px,ny=o.y-q.py,d=Math.hypot(nx,ny);if(d<1e-4){const tl=Math.hypot(q.tx,q.ty)||1;nx=-q.ty/tl;ny=q.tx/tl;d=1}o.x=q.px+nx/d*h;o.y=q.py+ny/d*h}}
function strmDeepT(x,y){const G=gard;return!!(G&&G.strm&&x>=0&&y>=0&&x<W&&y<H&&G.strm[x+y*W]===2)}
function strmOf(k){const G=gard;return G&&G.strmId&&G.strmId[k]?G.streams[G.strmId[k]-1]:null}
// the water's shore and depth for gPoolBake, from its tiles: whole tiles, with a tile's corner cut on the diagonal where two open sides meet
// (tpCuts), so every edge runs straight or at 45 degrees. F 1 in the water, 0 out; DN 0 in the deep channel, .5 in the shallows; BK 1 where
// the bank stands cut (none at a ford or round a fall). Only on this patch's tiles (a tile round them); a ledge's face under a fall counts as water
function strmBakeF(S,T,x0,y0,W0,H0,F,DN,sd,BK){const G=gard,id=S.id+1,set=new Set(T),near=(tx,ty)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(set.has(tx+a+(ty+b)*W))return true;return false},
    ok=(x,y)=>x>=0&&y>=0&&x<W&&y<H,fallF=(x,y)=>{const k=x+y*W,r=LDG&&LDG.F[k];if(!r||LDG.RP[k])return false;return G.strmId[x+(y-r)*W]===id&&G.strmId[x+(y-r+LDG.FH[k]+1)*W]===id},
    Mw=(x,y)=>ok(x,y)&&(G.strmId[x+y*W]===id||fallF(x,y)),Md=(x,y)=>ok(x,y)&&G.strmId[x+y*W]===id&&G.strm[x+y*W]===2;
  for(let ty=y0;ty<y0+H0/16;ty++)for(let tx=x0;tx<x0+W0/16;tx++){const k=tx+ty*W;if(!ok(tx,ty)||!near(tx,ty)||LDG&&LDG.F[k]&&!LDG.RP[k]||G.strmId[k]!==id){const fw=G.strmId[k]||LDG&&LDG.F[k]?0:tpFill(Mw,tx,ty);/* an inside corner of land: filled on the diagonal */
      if(fw){const q=strmNear(S,tx+.5,ty+.5),bk=G.path&&G.path[k]||!q?0:strmBank(S,q.j*STRM_DS)>=.5?1:0,fd=tpFill(Md,tx,ty);for(let py=0;py<16;py++)for(let px=0;px<16;px++){if(!tpOn(fw,px,py))continue;const o=(tx-x0)*16+px+((ty-y0)*16+py)*W0;F[o]=1;DN[o]=tpOn(fd,px,py)?0:.5;if(BK)BK[o]=bk}}continue}
    const cw=tpCuts(Mw,tx,ty),cd=tpCuts(Md,tx,ty),dp=Md(tx,ty),q=strmNear(S,tx+.5,ty+.5),bk=G.path&&G.path[k]||!q?0:strmBank(S,q.j*STRM_DS)>=.5?1:0;
    for(let py=0;py<16;py++)for(let px=0;px<16;px++){if(!tpIn(cw,px,py))continue;const o=(tx-x0)*16+px+((ty-y0)*16+py)*W0;F[o]=1;DN[o]=dp&&tpIn(cd,px,py)?0:.5;if(BK)BK[o]=bk}}
  // the bank's flag carried a few px out onto the land, so the moss along the top of a cut bank knows it is one
  if(BK)for(let y=H0-1;y>=0;y--)for(let x=0;x<W0;x++){const o=x+y*W0;if(F[o]>.5)continue;for(let d=1;d<=2&&y+d<H0;d++)if(F[o+d*W0]>.5){BK[o]=BK[o+d*W0];break}}}
// the stream's pieces, 16 px wide and repeating along every bank. FACE: the far bank's cut face, by rows down from its edge (the same rows
// hang under a straight edge and a 45-degree one); TOP: the moss lip on the land just over it (row 1 next to the water); NEAR: the near
// bank's lip on the land just under the water. '.' leaves the water showing
const STRM_BK={moss:[[64,94,40],[38,62,26]],earth:[[43,49,94],[33,38,76]],stone:[[55,61,110],[22,26,52]],dark:[10,9,10],shade:[3,3,8],line:[8,10,8],lip:[4,4,10]};
const STRM_KEY={m:STRM_BK.moss[0],M:STRM_BK.moss[1],e:STRM_BK.earth[0],E:STRM_BK.earth[1],s:STRM_BK.stone[0],t:STRM_BK.stone[1],d:STRM_BK.dark,S:STRM_BK.shade,l:STRM_BK.lip};
const STRM_FACE=tpArt([
  'mmmmmmmmmmmmmmmm',
  'mmMmmmmMmmmMmmmm',
  'MeMMeeeMeeeMMeeM',
  'eeMeeeeeeEeeMeee',
  'eeeesseeeeeEeeee',
  'eEesttteeEeeeess',
  'eeeettEeeeeeeett',
  'EeeeeeeeesseEeee',
  'eeEeeeeeestteeEe',
  'dddddddddddddddd',
  'SSSSSSSSSSSSSSSS',
  'S.S.SS.S.S.SS.S.',
  '..S...S...S...S.'],STRM_KEY);
const STRM_TOP=tpArt(['mmMmmmmMmmMmmmMm','.m..mm...m.mm..m'],STRM_KEY);
const STRM_NEAR=tpArt(['llllllllllllllll','e..E...e..e.E...'],STRM_KEY);
// one pixel of a stream's bake (gPoolBake), from the pieces: the water (deep or shallow, a fixed dither), the far bank's face hanging under
// its edge, the dark lip under you on the near side and down the sides, the moss on top of the cut bank
function strmBankPx(x,y,q,v,C,F,BK,W0,H0,sd,at,DN){const K=STRM_BK,lx=x&15,b=BAY[(x&3)+(y&3)*4]/16;
  if(v>.5){let up=0;for(let d=1;d<=STRM_FACE.length;d++)if(at(x,y-d)<=.5){up=d;break}
    if(up&&BK[q]){const c=STRM_FACE[up-1][lx];if(c){if(c!==K.shade)K.hit=1;return c}}
    if(at(x,y+1)<=.5||at(x-1,y)<=.5||at(x+1,y)<=.5||up===1)return K.lip;
    return DN[q]<=0?(b<.19?[14,32,30]:[4,8,12]):(b<.72?[14,32,30]:[4,8,12])}
  let dn=0;for(let d=1;d<=STRM_TOP.length;d++)if(at(x,y+d)>.5){dn=d;break}if(dn&&BK[q])return STRM_TOP[dn-1][lx]||C;
  let ab=0;for(let d=1;d<=STRM_NEAR.length;d++)if(at(x,y-d)>.5){ab=d;break}if(ab)return STRM_NEAR[ab-1][lx]||C;
  if(at(x-1,y)>.5||at(x+1,y)>.5||dn)return K.lip;return C}
// the stream's tile set, one piece to a 16 px cell (for review, and the layout a hand-drawn sheet would take): shallow water, deep water,
// the far bank (straight; 45 degrees, the cut tile over the one under it), the moss on its top, the near bank's lip. West-facing pieces are these mirrored
function strmSheet(){const P=[[()=>1,.5,0,16,16],[()=>1,0,0,16,16],[(x,y)=>y>=16?1:0,.5,1,16,16],[(x,y)=>x<=y-16||y>=32?1:0,.5,1,16,32],[(x,y)=>y>=16?1:0,.5,1,0,16],[(x,y)=>y<16?1:0,.5,1,16,16]],
    c=document.createElement('canvas');c.width=P.length*20;c.height=36;const g=c.getContext('2d');
  P.forEach(([f,dn,bk,y0,h],i)=>{const W0=16,H0=48,F=new Float32Array(W0*H0),DN=new Float32Array(W0*H0).fill(dn),BK=new Float32Array(W0*H0).fill(bk);for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)F[x+y*W0]=f(x,y);
    const at=(x,y)=>F[Math.max(0,Math.min(15,x))+Math.max(0,Math.min(H0-1,y))*W0];for(let y=y0;y<y0+h;y++)for(let x=0;x<16;x++){const q=x+y*W0,C=strmBankPx(x,y,q,F[q],null,F,BK,W0,H0,0,at,DN);if(!C)continue;g.fillStyle=`rgb(${C[0]},${C[1]},${C[2]})`;g.fillRect(i*20+2+x,2+y-y0,1,1)}});return c}
// nothing grows in a stream: no reeds or grass in its water, and the row just south of it short turf (tall blades there drew up over the
// water, so it looked like ground you could walk through)
function strmClearBanks(G){for(let k=0;k<N;k++){if(!G.strmId[k])continue;if(G.weed)G.weed[k]=0;G.grass[k]=0;const q=k+W;if(q<N&&!G.strmId[q]&&G.grass[q]>1)G.grass[q]=1}
  // then its banks planted like a pond's shore: reeds and bulrushes thick along the far (north) bank and the sides, low sprigs on the near one
  // (so you still see the water), ferns, dock and sprigs a tile back; none at a ford or a fall, on a path, a ledge or anything solid
  if(!G.weed)return;const rn=gRng(77213),put=(k,l)=>{G.weed[k]=1+l[Math.floor(rn()*l.length)]},RD=GPI('reed'),SP=GPI('sprig'),BK=[...GPI('fern'),...GPI('dock'),...SP];
  for(let k=W*2;k<N-W*2;k++){if(G.strmId[k]||G.path[k]||solid[k]||LDG&&(LDG.F[k]||LDG.RP[k]))continue;const x=k%W,y=(k/W)|0;let d=9,dir=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){if(!G.strmId[k+a+b*W])continue;const m=Math.max(Math.abs(a),Math.abs(b));if(m<d){d=m;dir=b}}if(d>2)continue;
    const S=G.streams[0],q=S&&strmNear(S,x+.5,y+.5);if(q&&strmBank(S,q.j*STRM_DS)<.9)continue;const near=dir<0/* the water is north of it: the near bank, seen over */;
    if(d===1){if(near){if(rn()<.55)put(k,rn()<.15?RD:SP)}else if(rn()<.8)put(k,rn()<.85?RD:SP)}else if(rn()<.5)put(k,near?SP:BK)}}
// stepping stones: walking at the water from a stone, or from the bank by one, hops you onto the next stone ahead (or off the last onto the
// far bank); on a stone your feet stay dry. Off the stones you wade the poison
function strmOnStone(x,y){const G=gard;if(!G||!G.streams)return false;for(const S of G.streams)for(const T of S.hs||[])if(Math.abs(x-T.x)<.55&&Math.abs(y-T.y)<.45)return true;return false}
function strmHop(){const G=gard;if(!G||!G.streams||!G.streams.length||P.drop||P.fly||P.grabbed||P.hp<=0)return;const ix=P.inx||0,iy=P.iny||0,il=Math.hypot(ix,iy);if(il<.4)return;const dx=ix/il,dy=iy/il;
  for(const S of G.streams){const HS=S.hs;if(!HS||!HS.length||Math.hypot(P.x-HS[0].x,P.y-HS[0].y)>STRM.ford*2+3)continue;let cur=null;for(const T of HS)if(Math.abs(P.x-T.x)<.55&&Math.abs(P.y-T.y)<.45)cur=T;
    const id=S.id+1,k=Math.floor(P.x)+Math.floor(P.y)*W;if(!cur&&G.strmId[k]===id)continue;/* wading: you walk */
    const ax=P.x+dx*.5,ay=P.y+dy*.5;if(G.strmId[Math.floor(ax)+Math.floor(ay)*W]!==id)continue;if(cur&&Math.abs(ax-cur.x)<.55&&Math.abs(ay-cur.y)<.45)continue;/* still on this stone */
    let best=null,bs=1e9;for(const T of HS){if(T===cur)continue;const vx=T.x-P.x,vy=T.y-P.y,d=Math.hypot(vx,vy);if(d>STRM.step+.75||d<.3)continue;const c=(vx*dx+vy*dy)/d;if(c<.5)continue;const sc=d*(1.6-c);if(sc<bs){bs=sc;best=T}}
    let tx,ty;if(best){tx=best.x;ty=best.y}else if(cur){let f=0;for(let q=.5;q<=STRM.step+1;q+=.1){const kk=Math.floor(P.x+dx*q)+Math.floor(P.y+dy*q)*W;if(!G.strmId[kk]&&!solid[kk]){f=q+.3;break}}if(!f)continue;tx=P.x+dx*f;ty=P.y+dy*f}/* off the last one onto the bank */else continue;
    P.drop={x0:P.x,y0:P.y,dx:tx-P.x,y1:ty,t:0,T:STRM.hopT,h:0,lin:1};P.hop=P.hopT=STRM.hopT;sfx('whoosh');return}}
// how high the cut bank stands at s along the line: full along the run, sloping down to nothing at a ford (the trail wades in) and at a fall
function strmBank(S,s){const e=(d,a,b)=>d<=a?0:d>=b?1:((d-a)/(b-a))**2*(3-2*(d-a)/(b-a));let k=1;S.fords.forEach((f,i)=>{const r=S.fordR[i]||[f,f];k=Math.min(k,e(Math.max(0,r[0]-s,s-r[1]),.5,3.5))});for(const f of S.falls)k=Math.min(k,e(Math.abs(s-f),6,10))/* none round a fall: the curtain runs straight into the water at its foot */;return k}
// big rocks along the banks, shaping the water: the forest's boulders (no two alike within ROCK_TWIN tiles), sat half in the shallows every few tiles, never at a ford, a fall, a path or a ledge
function strmRocks(G,solidify,mark){if(!G.streams)return;const RK=ROCK_KEEP.filter(r=>!ROCK_OFF_FOREST.includes(r[3]))/* only the forest's own boulders */;
  for(const S of G.streams){const r=gRng(S.id*7919+29);for(const sd of[-1,1]){for(let s=2+r()*3;s<S.L-2;s+=3+r()*4){if(strmBank(S,s)<1)continue;const j=Math.min(S.NP-2,Math.round(s/STRM_DS)),a=S.pt[j],b=S.pt[j+1],tl=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/tl*sd,ny=(b[0]-a[0])/tl*sd;
    const RD=RK[Math.floor(r()*RK.length)],w=RD[1],d=RD[2],o=S.hw[j]+.15+r()*.5,x=Math.round(a[0]+nx*o-w/2),y=Math.round(a[1]+ny*o-d/2-(ny<0?.3:0));
    let ok=x>1&&y>1&&x+w<W-1&&y+d<H-1;for(let yy=y-1;yy<=y+d&&ok;yy++)for(let xx=x-1;xx<=x+w&&ok;xx++){const k=xx+yy*W;if(G.path&&G.path[k]||LDG&&(LDG.F[k]||LDG.RP[k])||G.strm&&G.strm[k]===2||G.creep&&G.creep[k])ok=false;if(yy>=y&&yy<y+d&&xx>=x&&xx<x+w&&solid[k])ok=false}
    if(!ok||G.rocks.some(R=>x<R.x+R.w+1&&R.x<x+w+1&&y<R.y+R.d+1&&R.y<y+d+1||R.sd===RD[3]&&Math.hypot(R.x+R.w/2-x-w/2,R.y+R.d/2-y-d/2)<ROCK_TWIN))continue;/* never near a twin of itself */if(G.trees.some(t=>{const v=t._vb||[t.x-1.5,t.y-6,t.x+2.5,t.y+1.5];return x-.4<v[2]&&v[0]<x+w+.4&&y-1.8<v[3]&&v[1]<y+d+.2}))continue;
    solidify(x,y,w,d);mark(x,y,w,d,2);G.rocks.push({x,y,w,d,type:RD[0],sd:RD[3],bank:1})}}}}
// scum drifting downstream, faster mid-current: short dashes along the flow in the toxic water's yellow-greens, on this patch's water only
const STRM_FC=['#4e6408','#6e8c08','#8ca010','#bcc030','#1c3a34','#2a5446'];/* scum, then the current's streaks: the water's dark blue turned sickly green */
function strmFlecks(Pl,g,vx0,vy0,vx1,vy1){const S=Pl.st;if(!S.fl){const r=gRng(S.id*7919+13),n=Math.round(S.L*STRM.fleck),m=Math.round(S.L*STRM.ripple);S.fl=[];for(let i=0;i<n+m;i++){const o=(r()*2-1)*.9,rp=i>=n;S.fl.push({s:r()*S.L,o,v:(.75+r()*.5)*(1-.55*o*o),len:rp?3+Math.floor(r()*5):2+Math.floor(r()*3),c:rp?4+Math.floor(r()*2):r()<.08?3:r()<.45?2:r()<.8?1:0})}S.fl.sort((a,b)=>b.c-a.c)/* the current's streaks first, the scum over them */}
  const T=STUDIO?0:t;for(const f of S.fl){const s=((f.s+T*STRM.spd*f.v)%S.L+S.L)%S.L,j=Math.min(S.NP-2,Math.floor(s/STRM_DS)),a=S.pt[j],b=S.pt[j+1],tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1,ux=tx/tl,uy=ty/tl,h=S.hw[j]*f.o;
    const wx=a[0]-uy*h,wy=a[1]+ux*h,px=Math.round((wx-Pl.x0)*16),py=Math.round((wy-Pl.y0)*16);if(px<vx0-6||py<vy0-6||px>=vx1+6||py>=vy1+6)continue;g.fillStyle=STRM_FC[f.c];
    for(let i=0;i<f.len;i++){const x=Math.round(px-ux*i),y=Math.round(py-uy*i*.7);if(x<0||y<0||x>=Pl.W0||y>=Pl.H0||Pl.F[x+y*Pl.W0]<=.56)continue;const k=Math.floor(Pl.x0+x/16)+Math.floor(Pl.y0+y/16)*W;if(LDG&&LDG.F[k]&&!LDG.RP[k])continue;g.fillRect(x,y,1,1)}}
  // bubbles welling up out of the poison: a speck, a swelling ring, a pop
  if(!S.bb){const r=gRng(S.id*31+5);S.bb=[];for(let i=0;i<S.L*STRM.bub;i++)S.bb.push({s:r()*S.L,o:(r()*2-1)*.8,ph:r(),v:.4+r()*.5})}
  for(const B of S.bb){const p=((T*B.v*.5+B.ph)%1+1)%1;if(p>.9)continue;const s=(B.s+T*STRM.spd*.4)%S.L,j=Math.min(S.NP-2,Math.floor(s/STRM_DS)),a=S.pt[j],b=S.pt[j+1],tl=Math.hypot(b[0]-a[0],b[1]-a[1])||1,h=S.hw[j]*B.o,px=Math.round((a[0]+(b[1]-a[1])/tl*-h-Pl.x0)*16),py=Math.round((a[1]+(b[0]-a[0])/tl*h-Pl.y0)*16);
    if(px<vx0-4||py<vy0-4||px>=vx1+4||py>=vy1+4)continue;const D=(x,y,c)=>{if(x<0||y<0||x>=Pl.W0||y>=Pl.H0||Pl.F[x+y*Pl.W0]<=.56)return;g.fillStyle=c;g.fillRect(x,y,1,1)};
    if(p<.5)D(px,py,STRM_FC[2]);else if(p<.8){D(px-1,py,STRM_FC[3]);D(px+1,py,STRM_FC[3]);D(px,py-1,STRM_FC[3]);D(px,py+1,STRM_FC[4]);if(p>.65){D(px-1,py-1,STRM_FC[2]);D(px+1,py-1,STRM_FC[2])}}else{for(const[a2,b2]of[[-2,0],[2,0],[0,-2],[-1,1],[1,1]])D(px+a2,py+b2,STRM_FC[3])}}}
// the ford's stones, once per patch of water: flat wet tops just breaking the surface, a dark ring at the waterline (black and blue, like the ledges)
function strmStones(Pl){const S=Pl.st,c=document.createElement('canvas');c.width=Pl.W0;c.height=Pl.H0;const g=c.getContext('2d'),P=(x,y,C)=>{if(x<0||y<0||x>=Pl.W0||y>=Pl.H0||Pl.F[x+y*Pl.W0]<=.5)return;g.fillStyle=C;g.fillRect(x,y,1,1)};
  for(const T of S.stones){const cx=Math.round((T.x-Pl.x0)*16),cy=Math.round((T.y-Pl.y0)*16),rx=T.r,ry=Math.round(T.r*.55),r=gRng(T.sd);if(cx<-8||cy<-8||cx>Pl.W0+8||cy>Pl.H0+8)continue;
    for(let y=Math.floor(cy-ry-2);y<=cy+ry+2;y++)for(let x=Math.floor(cx-rx-2);x<=cx+rx+2;x++){const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry,d=nx*nx+ny*ny*(1+.15*Math.sin(nx*3+T.sd));
      if(d>1.55||T.low&&ny>.3)continue;/* an edge stone: only its top breaks the water */P(x,y,d>1.25?'#0c1418'/* the wet ring */:d>1?'#000000':ny<-.35&&nx<.3?'#373d6e':ny<.3?'#2b315e':'#161a34')}if(r()<.5)P(Math.round(cx-rx*.3),Math.round(cy-ry*.5),'#4a528c')/* stone is black and blue, like the ledges */}return c}
piece('stream',{kind:'terrain',label:'Poison stream (deep channel, fords, falls)',studio:['stream'],drawnBy:'gDrawPools (src/outdoors/pools.js) from the line strmLay lays (src/outdoors/streams.js); falls by crgFallDraw over the ledge; gard.streams'});
/* ---- the stream's sound: a low babble of running water that swells as you near the bank and pans to the side it's on, now and then a thick
   poisoned gloop of gas coming up through it, and the falls' roar louder and further. All filtered noise, no tones; silent off a stream map */
const STRM_SND={near:11,fall:18,babble:.13,roar:.16,gloop:2.2};
function strmNearAll(G){let bd=1e9,bx=0,by=0;for(const S of G.streams){const pt=S.pt;for(let j=0;j<pt.length;j+=2){const dx=pt[j][0]-P.x,dy=pt[j][1]-P.y,d=dx*dx+dy*dy;if(d<bd){bd=d;bx=pt[j][0];by=pt[j][1]}}}
  /* the bank is where the sound comes from: the centre line's nearest point, less the stream's half width */return{d:Math.max(0,Math.sqrt(bd)-STRM.hw),x:bx,y:by}}
function strmFalls(){const F=[];if(LDG&&LDG.runs)for(const R of LDG.runs)if(R.sf){const ci=Math.max(0,Math.min(R.L.length-1,Math.round(R.sf.cx)-R.x0));F.push({x:R.sf.cx,y:R.L[ci]+R.h/2+1,hw:R.sf.hw})}return F}
function strmLoop(f,Q,f2,t2){const src=AC.createBufferSource(),a=AC.createBiquadFilter(),b=AC.createBiquadFilter(),g=AC.createGain(),pn=AC.createStereoPanner?AC.createStereoPanner():null;src.buffer=noiseBuf;src.loop=true;
  a.type='bandpass';a.frequency.value=f;a.Q.value=Q;b.type=t2;b.frequency.value=f2;g.gain.value=0;src.connect(a);a.connect(b);b.connect(g);if(pn){g.connect(pn);pn.connect(master)}else g.connect(master);src.start(0,Math.random()*.9);return{a,g,pn}}
function strmSnd(){if(!AC||!noiseBuf)return;let S=strmSnd.s;const G=gard,on=G&&G.streams&&G.streams.length&&state==='play'&&!STUDIO&&!muted;
  if(!S){if(!on)return;S=strmSnd.s={lo:strmLoop(420,1.1,1400,'lowpass'),hi:strmLoop(1300,1.4,3200,'lowpass'),fa:strmLoop(700,.5,1800,'lowpass'),fr:strmLoop(160,.7,400,'lowpass'),t:AC.currentTime,q:0,w:0,gl:1,F:null,Fg:null}}
  const now=AC.currentTime,dt=Math.min(.1,Math.max(0,now-S.t));S.t=now;
  let v=0,pan=0,fv=0,fp=0;
  if(on){S.q-=dt;if(S.q<=0||!S.n){S.q=.12;S.n=strmNearAll(G);if(S.Fg!==G){S.Fg=G;S.F=strmFalls()}}
    const n=S.n;v=Math.max(0,1-n.d/STRM_SND.near);v*=v;pan=Math.max(-.7,Math.min(.7,(n.x-P.x)/6));
    for(const F of S.F){const d=Math.max(0,Math.hypot(F.x-P.x,F.y-P.y)-F.hw),k=Math.max(0,1-d/STRM_SND.fall);if(k*k>fv){fv=k*k;fp=Math.max(-.7,Math.min(.7,(F.x-P.x)/6))}}}
  /* the babble: two bands of water that wander up and down on their own, so it runs and burbles rather than hisses */
  S.w+=dt;const wb=1+.25*Math.sin(S.w*2.3)+.2*Math.sin(S.w*5.1+1.7)+.15*(Math.random()-.5);
  S.lo.g.gain.setTargetAtTime(STRM_SND.babble*v*wb,now,.15);S.hi.g.gain.setTargetAtTime(STRM_SND.babble*.45*v*(2-wb),now,.12);
  S.lo.a.frequency.setTargetAtTime(380+90*Math.sin(S.w*1.7)+60*Math.sin(S.w*4.3),now,.1);S.hi.a.frequency.setTargetAtTime(1200+260*Math.sin(S.w*2.9+.6),now,.1);
  /* the falls: a broad roar and a low rumble under it, steady */
  S.fa.g.gain.setTargetAtTime(STRM_SND.roar*fv*(1+.06*Math.sin(S.w*3.1)),now,.2);S.fr.g.gain.setTargetAtTime(STRM_SND.roar*.9*fv,now,.25);
  for(const L of[S.lo,S.hi])if(L.pn)L.pn.pan.setTargetAtTime(pan,now,.2);for(const L of[S.fa,S.fr])if(L.pn)L.pn.pan.setTargetAtTime(fp,now,.2);
  if(!on||v<.05)return;
  /* the poison: a thick gloop now and then, gas pushing up through the water and bursting (a resonant noise rising fast, then a wet pop) */
  S.gl-=dt*v;if(S.gl>0)return;S.gl=(.4+Math.random()*1.2)*STRM_SND.gloop/2;const at=now+Math.random()*.05,f0=160+Math.random()*140,vol=.05*v*(.6+Math.random()*.6),
    src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),d=.09+Math.random()*.07;src.buffer=noiseBuf;f.type='bandpass';f.Q.value=9;
  f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f0*(2.2+Math.random()),at+d);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+d*.6);g.gain.exponentialRampToValueAtTime(.0005,at+d+.03);
  src.connect(f);f.connect(g);let o=g;if(AC.createStereoPanner){const pn=AC.createStereoPanner();pn.pan.value=Math.max(-.8,Math.min(.8,pan+(Math.random()-.5)*.5));g.connect(pn);o=pn}o.connect(master);src.start(at,Math.random()*.8);src.stop(at+d+.06);
  /* the pop: a short wet smack as it breaks */const s2=AC.createBufferSource(),f2=AC.createBiquadFilter(),g2=AC.createGain(),a2=at+d;s2.buffer=noiseBuf;f2.type='bandpass';f2.frequency.value=900+Math.random()*500;f2.Q.value=3;
  g2.gain.setValueAtTime(.0001,a2);g2.gain.exponentialRampToValueAtTime(vol*.6,a2+.004);g2.gain.exponentialRampToValueAtTime(.0005,a2+.04);s2.connect(f2);f2.connect(g2);g2.connect(o===g?master:o);s2.start(a2,Math.random()*.8);s2.stop(a2+.06)}
