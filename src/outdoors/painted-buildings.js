// PAINTED MAPS' BUILDINGS (the map editor's Building kit): a footprint painted on layer bd (building n = n), its settings in paint.blds[n-1]:
//   {name, wh wall height in tiles (2..6; a storey is BLD.floor tiles), wall 'stone'|'plank'|'plaster' (or wimg, his own PNG), roof
//    'pitched'|'flat'|'cone'|'collapsed'|'none', rm 'slate'|'thatch'|'tile' (or rimg), weather 0..1 (ivy, moss, cracks, rubble),
//    auto (dressed by the wall rhythm rule), dec [{k, x world column, f storey}] wall decorations (flat on the south face), parts [{k 'chimney'|
//    'balcony'|'porch'|'stairs', x, y the tile just outside the wall it stands against (a roof chimney: on the roof), s its side 'n'|'s'|'e'|'w'|'r', f storey}]}
// Chibi scale (Dec 21, "short and wide"): a door wider than him (30 px), windows squat and centred on his eyes (19 px up), chunky stones, planks,
// timbers and slates. A storey is BLD.floor levels, the Height brush's own levels. The parts stand out in 3D: a chimney rises past the roof (on the
// roof or up an outside wall), a balcony juts on its posts, outside stairs climb the wall in steps, a porch is a raised stoop with a step up (heights).
// Drawn the 3/4 way the walls are: the roof seen from above, lifted by the wall's height, and the south face below it, a tile column at a time in
// its own row (gBlit, lit like every standing thing). Solid where it stands; doors are shut (they open with the events kit). In the tilted view
// each footprint tile is a block as tall as the wall (tglHeights: bldH), its faces and top the picture drawn here, standing whole: a building
// between him and the camera opens the see-through circle round him (tilt-gl.js) rather than being cut down like a castle wall.
const BLD={floor:3/* levels (tiles of wall) a storey */,gap:2.3/* tiles at least between two openings' middles */,edge:1.15/* tiles from a corner to the nearest opening's middle */,chim:1.5/* tiles a chimney stands over the roof */,wh:3,lip:2/* px of eave shadow under the roof's edge */,
  WALL:{stone:['#0b0e26','#1b2050','#262d68','#141838'],plank:['#1c120a','#3a2614','#5a3c20','#7a5430']/* the bridges' boards: whole palette steps */,plaster:['#0e0d12','#3a5e83','#183165','#1c1018']}/* plaster on the palette's own steps (lighter, no checker), dark timbers */,
  ROOF:{slate:['#0a0c18','#28366e','#3c5290','#5a78b4'],thatch:['#100c06','#46361c','#6a5230','#86693c'],tile:['#120808','#5a2620','#86402f','#a8543c']}/* bright enough that the torch brings the slates out: darker, the palette took the whole roof to black */,
  IVY:['#0a140c','#16301a','#2a4a24','#3e6230']};
const bldRng=s=>{let a=s>>>0||1;return()=>{a=Math.imul(a^a>>>15,2246822507)^Math.imul(a^a>>>13,3266489909);a^=a>>>16;return(a>>>0)/4294967296}};
// ---- the built-in surfaces, 64 px square, repeating (exported like any piece's picture, and his own PNG can stand in for them)
function bldWallTex(k){if(k==='cobble'){/* rounded fieldstones in dark mortar, the cobble column's own colours (columns.js): chimneys (Gage: 'cobblestones, not stone bricks') */const C=bldWallTex.c||(bldWallTex.c={});if(C.cobble)return C.cobble;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),rn=bldRng(4421),px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(((x%64)+64)%64,y,w,h);if(x+w>64)g.fillRect(x-64,y,w,h)};
    px(0,0,64,64,'#1c1e40');let y=0;while(y<64){const rh=y+9>64?64-y:6+Math.floor(rn()*3);let x=-Math.floor(rn()*6);while(x<64-2){const w=6+Math.floor(rn()*5),t=rn(),col=t<.2?'#33404c':t<.6?'#2e3160':'#383c6e';for(let q=1;q<rh;q++){const cut=q===1||q===rh-1?1:0;px(x+1+cut,y+q,w-1-2*cut,1,col)}px(x+2,y+1,w-3,1,'#4a4f86');px(x+2,y+rh-1,w-3,1,'#16183a');x+=w}y+=rh}
    return C.cobble=c}
  if(k==='stone'||!BLD.WALL[k])return WALLT||(buildWallTex(),WALLT)/* stone: the abbey's own wall stone, as it is */;const C=bldWallTex.c||(bldWallTex.c={});if(C[k])return C[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),P=BLD.WALL[k]||BLD.WALL.stone,rn=bldRng(k.length*977+13),px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  if(k==='plank'){for(let x=0;x<64;x+=8){px(x,0,8,64,P[1]);px(x,0,2,64,P[0]);px(x+2,0,1,64,P[rn()<.5?2:3]);for(let y=0;y<64;y++)if(rn()<.05)px(x+3+Math.floor(rn()*4),y,1,1,P[0])}for(let i=0;i<5;i++){const x=Math.floor(rn()*8)*8+4,y=Math.floor(rn()*60);px(x,y,2,3,P[0])}/* knots */for(let x=0;x<64;x+=8)for(const y of[10,42]){px(x+3,y,2,2,P[0])}/* nails */}
  else if(k==='plaster'){px(0,0,64,64,P[1]);for(let i=0;i<70;i++)px(Math.floor(rn()*64),Math.floor(rn()*64),2,1,P[2])/* the plaster only: its timber frame is fitted to each wall (bldFrame) */}
  else{/* big chunky stones: four courses, each its own run of blocks 18 to 26 px long, joins never lined up */for(let r=0;r<4;r++){const y=r*16;let x=-Math.floor(rn()*12);const xs=[];while(x<64){xs.push(x);x+=18+Math.floor(rn()*9)}
    for(let i=0;i<xs.length;i++){const a=xs[i],b=i+1<xs.length?xs[i+1]:xs[0]+64;for(const o of[0,64]){const x0=a+o,w=b-a;px(x0,y,w,16,P[0]);px(x0+1,y+1,w-2,14,P[1]);px(x0+1,y+1,w-2,2,P[2]);px(x0+1,y+13,w-2,2,P[3]);if(rn()<.35)px(x0+3+Math.floor(rn()*(w-8)),y+5+Math.floor(rn()*6),3,2,P[3])}}}}
  return C[k]=c}
function bldRoofTex(k){const C=bldRoofTex.c||(bldRoofTex.c={});if(C[k])return C[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),P=BLD.ROOF[k]||BLD.ROOF.slate,rn=bldRng(k.length*131+7),px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  px(0,0,64,64,P[1]);if(k==='thatch'){for(let i=0;i<300;i++){const x=Math.floor(rn()*64),y=Math.floor(rn()*64);px(x,y,2,3+Math.floor(rn()*4),P[rn()<.4?3:rn()<.6?2:0])}for(let y=0;y<64;y+=16){px(0,y,64,2,P[0])}}
  else{const bw=k==='tile'?8:16,rh=8;for(let r=0;r<64/rh;r++){const o=(r&1)*bw/2;for(let x=-bw;x<64;x+=bw){px(x+o,r*rh,bw,rh,P[0]);px(x+o+1,r*rh,bw-2,rh-2,P[rn()<.25?2:1]);px(x+o+1,r*rh,bw-2,2,P[k==='tile'?3:2])}}}/* thick slates and tiles */
  return C[k]=c}
const bldSrcW=B=>B.wimg&&pmImg(B.wimg)||bldWallTex(B.wall||'stone'),bldSrcR=B=>B.rimg&&pmImg(B.rimg)||bldRoofTex(B.rm||'slate');
// ---- wall decorations: little pictures snapped to a tile column and a storey, never stretched. lift: art px from the storey's floor to its foot
const BLD_DEC={door:{w:30,h:36,lift:0}/* wider than him and a little taller: he fits through it */,window:{w:30,h:26,lift:8}/* big and squat (Gage: bigger), centred on his eyes (19 px up): you can look through */,stained:{w:30,h:26,lift:8},broken:{w:30,h:26,lift:8},shutters:{w:40,h:26,lift:8},sign:{w:22,h:12,lift:38},crack:{w:14,h:16,lift:6},vent:{w:10,h:6,lift:40},lantern:{w:7,h:11,lift:26}};
// a window's panes (art px, x from its left, z up from its foot): where the torch's light catches the glass (winGlint, the abbey's own)
const BLD_PANES=[[7,6,7,6],[16,6,7,6],[4,13,10,7],[16,13,10,7]]/* x from its left, y from its top */;
function bldDecArt(k,B){const K=k+(k==='door'||k==='shutters'||k==='window'||k==='stained'||k==='broken'?B.wall:'');const C=bldDecArt.c||(bldDecArt.c={});if(C[K])return C[K];
  if(k.startsWith('c:')){const Q=pcFind(gard,k.slice(2)),I=Q&&pmImg(Q.img);if(!I)return null;if(C[K]&&C[K].u===Q.img)return C[K];const c=document.createElement('canvas');c.width=I.naturalWidth;c.height=I.naturalHeight;const g=c.getContext('2d');g.drawImage(I,0,0);const id=g.getImageData(0,0,c.width,c.height),D=id.data;for(let q=0;q<D.length;q+=4)if(D[q]>240&&D[q+1]<16&&D[q+2]>240){D[q]=3;D[q+1]=4;D[q+2]=10;D[q+3]=255}/* his hole colour: the dark inside */g.putImageData(id,0,0);return C[K]={c,w:c.width,h:c.height,lift:Q.lift??12,u:Q.img}}
  const S=BLD_DEC[k];if(!S)return null;const c=document.createElement('canvas');c.width=S.w;c.height=S.h;const g=c.getContext('2d'),px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},Wd=BLD.WALL.plank,St=BLD.WALL.stone,K0='#03040a';
  if(k==='door'){/* shut, chunky: wide planks under a round head in a thick stone surround (timber on a timbered wall), two iron bands, a big ring */const Su=B&&B.wall==='plaster'?['#0e0a08']:St;for(let y=0;y<36;y++){const r=y<6?Math.round(Math.sqrt(Math.max(0,36-(6-y)**2))*15/6):15;px(15-r,y,r*2,1,Su[0])}
    for(let y=2;y<36;y++){const r=y<7?Math.round(Math.sqrt(Math.max(0,25-(7-y)**2))*12/5):12;if(r>0){px(15-r,y,r*2,1,Wd[1])}}for(let x=5;x<27;x+=5)px(x,3,1,33,Wd[0]);px(3,6,1,30,Wd[3]);for(const y of[11,28])px(3,y,24,2,'#2a2a34');px(21,19,3,3,'#4a4a58');px(22,20,1,1,K0);px(0,8,2,28,St[2])}
  else if(k==='window'||k==='stained'||k==='broken'||k==='shutters'){/* a deep squat opening: thick stone frame, a cross of mullion and transom, a heavy sill; shutters: the same window between two boarded leaves */const o=k==='shutters'?5:0;
    /* an arched head (Gage: 'arched tops'): frame and opening share one round, springing at the transom; a timbered wall's windows are framed in its timber */const Fr=B&&B.wall==='plaster'?['#0e0a08',Wd[1],Wd[2],Wd[0]]:St,cy=13.8,hw=(y,r)=>{const d=r*r-(cy-y-.5)**2;return d>0?Math.sqrt(d):-1};
    for(let y=0;y<21;y++){const a=Math.min(15,hw(y,16.5));if(a<=0)continue;const ax=Math.round(15-a);px(o+ax,y,30-2*ax,1,Fr[0]);if(30-2*ax>2)px(o+ax+1,y,28-2*ax,1,Fr[2])}
    for(let y=2;y<21;y++){const a=Math.min(11,hw(y,12.5));if(a<=0)continue;const ax=Math.round(15-a);px(o+ax,y,30-2*ax,1,K0)}
    px(o+14,2,2,19,Fr[3]);px(o+4,13,22,1,Fr[3]);px(o,21,30,5,Fr[2]);px(o,21,30,1,Fr[3]);px(o,25,30,1,Fr[0]);
    if(k==='stained'){const G=['#3a1c34','#1c2c4a','#2c3a1c','#4a3414'];for(const[x0,y0,w,h]of BLD_PANES)for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)if(Math.abs(x+.5-15)<=hw(y,12.5)-.5)px(x,y,1,1,G[((x>>2)+(y>>2))&3])}
    if(k==='broken'){px(8,6,5,3,Fr[1]);px(18,15,6,3,Fr[1]);px(17,7,3,2,Fr[0]);px(7,16,2,2,Fr[0])}
    if(k==='shutters')for(const x of[0,35]){px(x,4,5,21,Wd[1]);px(x,4,1,21,Wd[0]);px(x+4,4,1,21,Wd[0]);px(x,9,5,1,Wd[0]);px(x,18,5,1,Wd[0])}}
  else if(k==='sign'){px(10,0,2,3,Wd[0]);px(0,3,22,9,Wd[0]);px(1,4,20,7,Wd[2]);px(1,4,20,1,Wd[3]);px(4,7,14,2,Wd[0])}
  else if(k==='crack'){let x=7,y=0;for(;y<16;y++){px(x,y,2,1,K0);if(y%3===2)x+=y%2?1:-1;if(y===7){px(x+2,y,1,1,K0);px(x+3,y+1,2,1,K0)}}}
  else if(k==='vent'){px(0,0,10,6,St[0]);for(let x=1;x<9;x+=3)px(x,1,2,4,K0)}
  else if(k==='lantern'){px(3,0,1,2,'#3a3a46');px(0,2,7,8,'#2a2a34');px(1,3,5,6,'#121218')/* unlit */;px(1,10,5,1,'#2a2a34')}
  return C[K]={c,w:c.width,h:c.height,lift:S.lift}}
// the wall rhythm rule: a door in the middle of the longest stretch of the south face, then each storey's windows spread so the gaps between
// them and at the stretch's ends are even, snapped to whole tile columns
function bldAuto(B){const out=[],runs=[];let r=null;for(let x=B.x0;x<=B.x1;x++){const s=B.south[x];if(s!=null&&r&&r.ys===s&&r.x1===x-1)r.x1=x;else if(s!=null){r={x0:x,x1:x,ys:s};runs.push(r)}}
  if(!runs.length)return out;const L=runs.reduce((a,b)=>b.x1-b.x0>a.x1-a.x0?b:a);
  /* a house front the way they're built (Gage: 'have you ever seen a house with two windows right next to each other and not centered'): on each
     stretch of wall the openings stand evenly spaced and mirrored about its middle, never closer than BLD.gap tiles centre to centre, kept clear of
     the corners; the door in the middle of the longest stretch; every storey above repeats the ground floor's columns, a window over the door.
     Placed to the pixel (o: px from the tile column's middle), so an even wall's middle can fall between two columns */
  const at=(R,c)=>{const t=R.x0+c,x=Math.min(R.x1,Math.floor(t));return{x,o:Math.round((t-x-.5)*16)}};
  const fl=Math.max(1,Math.floor(B.wh/BLD.floor+.34));
  for(const R of runs){const len=R.x1-R.x0+1,dr=R===L,span=len-2*BLD.edge;if(span<0&&!dr)continue;let n=span<0?1:1+Math.floor(span/BLD.gap+1e-6);if(dr&&n%2===0)n--;if(n<1)n=1;
    const cs=n===1?[len/2]:Array.from({length:n},(_,i)=>BLD.edge+i*span/(n-1)),mid=(n-1)/2;
    if(dr&&B.wh>=3){const c=cs[mid],nx=cs[mid+1];const lc=nx!=null?(c+nx)/2:c+1.4;if(lc<=len-.3&&(nx==null||nx-c>=2.4))out.push({k:'lantern',...at(R,lc),f:0})}
    for(let f=0;f<fl;f++)cs.forEach((c,i)=>{const p=at(R,c);if(f===0&&dr&&i===mid){out.push({k:'door',...p,f:0});return}out.push({k:f===0&&B.wall==='plank'?'shutters':'window',...p,f})})}
  return out}
// hand-placed decorations win: an auto one on the same storey that would overlap one he placed is dropped, never drawn doubled
function bldDecMerge(au,hd){const W=D=>(BLD_DEC[D.k]||{w:16}).w,cx=D=>D.x*16+8+(D.o||0);return au.filter(A=>!hd.some(H=>(H.f||0)===(A.f||0)&&Math.abs(cx(H)-cx(A))<(W(H)+W(A))/2+2)).concat(hd)}
// timber framing (Gage: 'look at how those houses were built'): the way a real half-timbered house stands, fitted to the wall it's on, never a
// repeating picture: a sill beam along the foot, a wall plate right up under the eaves, a rail at every storey's floor, corner posts, a post either
// side of every window and door (the openings sit between posts, never cut by one), studs evenly between where a bay is wide, and a brace down
// from each corner post in the end bays; plaster in the panels between
const BLD_TIM={c:'#1c120a',lit:'#3a2614',w:3/* a post's width */,b:4/* a beam's depth */,bay:22/* px: a wider panel gets studs */};
function bldFrame(px,B,OX,OY,wh){const T=BLD_TIM,hh=wh*16,runs=[];for(const s of[...B.seg].sort((a,b)=>a.ys-b.ys||a.x-b.x)){const r=runs[runs.length-1];if(r&&r.ys===s.ys&&r.x1===s.x-1)r.x1=s.x;else runs.push({x0:s.x,x1:s.x,ys:s.ys})}
  for(const R of runs){const L=OX(R.x0),Rt=OX(R.x1)+16,ft=OY(R.ys+1),top=ft-hh,ys=[top+BLD.lip,ft-10];for(let f=1;f*BLD.floor*16<hh-12;f++)ys.push(ft-f*BLD.floor*16-T.b/2);ys.sort((a,b)=>a-b);
    const op=[];for(const D of B.decs){if(D.x<R.x0||D.x>R.x1||!['door','window','stained','broken','shutters'].includes(D.k))continue;const A=BLD_DEC[D.k],c=OX(D.x)+8+(D.o||0);op.push([c-A.w/2,c+A.w/2])}
    let P=[L,Rt-T.w];for(const[a,b]of op){P.push(Math.round(a)-T.w,Math.round(b))}P=P.filter(x=>x>=L&&x<=Rt-T.w).sort((a,b)=>a-b);const Q=[];for(const x of P)if(!Q.length||x-Q[Q.length-1]>=T.w+2)Q.push(x);
    const inOp=x=>op.some(([a,b])=>x+T.w>a&&x<b),S=[];for(let i=0;i+1<Q.length;i++){const a=Q[i]+T.w,b=Q[i+1],g=b-a;if(g>T.bay&&!inOp(a+g/2)){const n=Math.floor(g/T.bay);for(let k=1;k<=n;k++){const x=Math.round(a+k*g/(n+1)-T.w/2);if(!inOp(x))S.push(x)}}}
    for(const x of[...Q,...S]){px(x,top,T.w,ft-10-top,T.c);px(x,top,1,ft-10-top,T.lit)}
    /* braces: down from each corner post across the end bay, a storey at a time */const bay=[[L+T.w,(Q[1]??Rt)-0,1],[(Q[Q.length-2]??L)+T.w,Rt-T.w,-1]];
    for(const[a,b,d]of bay){const w=b-a-3;if(w<8||inOp(a+w/2))continue;for(let i=0;i+1<ys.length;i++){const y0=ys[i]+T.b,y1=ys[i+1];if(y1-y0<10)continue;for(let y=y0;y<y1;y++){const f=(y-y0)/(y1-y0),x=d>0?a+Math.round(f*w):a+w-Math.round(f*w);px(x,y,3,1,T.c);px(x,y,1,1,T.lit)}}}
    for(const y of ys){px(L,y,Rt-L,T.b,T.c);px(L,y,Rt-L,1,T.lit)}}}
// ---- laid: the footprints, solid; each building's shape, south edge and column pieces
function pmBldLay(G,mark){const A=G.pL&&G.pL.bd;G.bldA=[];G.bldH=null;if(!A||!A.some(v=>v))return;G.bldH=new Float32Array(N);const S=G.pm.blds||[];
  S.forEach((o,i)=>{const cells=[];for(let k=0;k<N;k++)if(A[k]===i+1)cells.push(k);if(!cells.length)return;const B={...o,i,wh:Math.max(1,Math.min(8,o.wh||BLD.wh)),M:new Set(cells),x0:1e9,y0:1e9,x1:-1,y1:-1,south:{},seg:[],sd:(i*7919+cells[0])>>>0};
    for(const k of cells){const x=k%W,y=(k/W)|0;B.x0=Math.min(B.x0,x);B.y0=Math.min(B.y0,y);B.x1=Math.max(B.x1,x);B.y1=Math.max(B.y1,y);solid[k]=11;G.grass[k]=0;if(G.weed)G.weed[k]=0;G.bldH[k]=B.wh;mark(x,y,1,1,1)}
    {const Hh=G.pL&&G.pL.h;if(Hh){const n={};for(const k of cells){const v=pmHL(Hh[k]);n[v]=(n[v]||0)+1}const lv=+Object.keys(n).sort((a,b)=>n[b]-n[a]||a-b)[0];for(const k of cells)Hh[k]=pmHV(lv,0);B.lv=lv}}/* a building stands on level ground: its footprint takes the level most of it is on (a wing painted over a step was drawn a level off) */
    for(let x=B.x0;x<=B.x1;x++){let ya=null;for(let y=B.y0;y<=B.y1+1;y++){const on=B.M.has(x+y*W);if(on&&ya==null)ya=y;if(!on&&ya!=null){B.seg.push({x,ya,ys:y-1});B.south[x]=Math.max(B.south[x]??-1,y-1);ya=null}}}
    for(let x=B.x0;x<=B.x1;x++)for(let y=B.y1+1;y<=B.y1+2&&y<H;y++){const k=x+y*W;if(B.south[x]!=null&&!solid[k]){G.grass[k]=Math.min(G.grass[k],1);if(G.weed)G.weed[k]=0}}/* short turf at the foot: nothing tall in front of the doors */
    mark(B.x0,B.y1+1,B.x1-B.x0+1,3,0)/* no tree right in front of it */;B.decs=bldDecMerge(B.auto!==0?bldAuto(B):[],B.dec||[]);bldParts(G,B,A,mark);G.bldA.push(B)})}
// the parts that stick out: each a block of its own (solid, as tall as it stands: the tilted view builds it like the walls), the porch raised ground
// (one level up, a step up at its front: walked like any ledge). Old maps' parts (no y, no side) go on the south face at their column.
function bldParts(G,B,A,mark){B.pc=[];const wh=B.wh,eAt=k=>G.pL&&G.pL.h?pmHL(G.pL.h[k]):0,free=k=>k>=0&&k<N&&!A[k]&&!solid[k];
  for(const Pt of B.parts||[]){let{k,x,y,s,f}=Pt;if(s==null){if(k==='chimney'){s='r';y=null;for(let yy=B.y0;yy<=B.y1;yy++)if(B.M.has(x+yy*W)){y=yy;break}}else{s='s';y=B.south[x]!=null?B.south[x]+1:null}}if(y==null||x<1||y<1||x>=W-1||y>=H-1)continue;
    const cells=[];if(k==='chimney')cells.push([x,y,wh+BLD.chim]);else if(k==='balcony')cells.push([x,y,Math.min(wh,Math.max(1,f||1)*BLD.floor)+.35]);
    else if(k==='stairs'){/* the stair standard (Gage, Dec 21): a walkable flight, one level a tile (45 degrees, steps a third of a level), so a storey
       climbs in 3 tiles; it always rises toward the north (the way ramps go up): beside a side wall from its foot here, in front of the south wall up to
       it. Laid as painted ramps on the heights, so it walks, draws and collides like the Ramp tool's */
      G.pL.h=G.pL.h||new Uint8Array(N);const Hh=G.pL.h,n=Math.min(PMH_MAX,Math.max(1,f||1)*BLD.floor),e0=pmHL(Hh[x+y*W]),R=[];for(let j=0;j<n;j++){const cy=s==='s'?y+n-1-j:y-j,q=x+cy*W;if(!free(q)||Hh[q]!==pmHV(e0,0))break;R.push(q)}
      /* the whole flight on clear level ground, with level ground at its foot to step on from: else no stairs (the editor's Check says so); a
         short flight ran into whatever stood there (a plateau behind it lifted him onto nothing) */
      const ft=x+(s==='s'?y+n:y+1)*W,hid=()=>{const T=Hh.slice();R.forEach((q,j)=>T[q]=pmHV(Math.min(PMH_MAX,e0+j+1),1));const M=pmBehind(T,W,H);return R.some(q=>M[q])}/* a taller plateau in front would hide it: the strip behind one is base ground (pmBehind) */;if(R.length<n||!free(ft)||Hh[ft]!==pmHV(e0,0)||hid()){(G.noStair||(G.noStair=[])).push([x,y]);continue}
      R.forEach((q,j)=>{Hh[q]=pmHV(Math.min(PMH_MAX,e0+j+1),1);G.grass[q]=0;if(G.weed)G.weed[q]=0});continue}
    else if(k==='porch'){/* a stoop three tiles wide, a level up, the middle of its front a step (a ramp) */if(s!=='s')continue;G.pL.h=G.pL.h||new Uint8Array(N);const Hh=G.pL.h;for(let a=-1;a<=1;a++){const q=x+a+y*W;if(!free(q))continue;const e=pmHL(Hh[q]);Hh[q]=pmHV(Math.min(PMH_MAX,e+1),a===0);G.grass[q]=0;if(G.weed)G.weed[q]=0}B.porch={x,y};continue}
    for(const[cx,cy,h]of cells){const q=cx+cy*W;if(s==='r'?!B.M.has(q):!free(q))continue;solid[q]=11;G.bldH[q]=h;G.grass[q]=0;if(G.weed)G.weed[q]=0;mark(cx,cy,1,1,1);B.pc.push({k,x:cx,y:cy,h,s,in:s==='r'})}}
  /* the picture's bounds: the footprint, its wall's height and every part */B.cx0=B.x0;B.cx1=B.x1;B.cy0=B.y0-wh;B.cy1=B.y1+1;for(const c of B.pc){B.cx0=Math.min(B.cx0,c.x);B.cx1=Math.max(B.cx1,c.x);B.cy0=Math.min(B.cy0,Math.floor(c.y-c.h));B.cy1=Math.max(B.cy1,c.y+1)}}
// ---- the picture: the whole building once, in art px: its top-left is world (x0, y0 - wh)
const bldFallen=(B,x,y)=>gVN(x*.9,y*.9,B.sd%997)>.55;/* a collapsed roof's holes */
function bldArt(B){if(B.art)return B.art;const wh=B.wh,OX=x=>(x-B.cx0)*16,OY=y=>Math.round((y-B.cy0)*16),Wc=(B.cx1-B.cx0+1)*16,Hc=OY(B.cy1),c=document.createElement('canvas');c.width=Wc;c.height=Hc;const g=c.getContext('2d'),rn=bldRng(B.sd),wt=bldSrcW(B),rt=bldSrcR(B),on=(x,y)=>B.M.has(x+y*W),
    px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},tile=(src,x,y,w,h,ox,oy)=>{const tw=src.width||src.naturalWidth,th=src.height||src.naturalHeight;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let yy=y-((oy%th)+th)%th;yy<y+h;yy+=th)for(let xx=x-((ox%tw)+tw)%tw;xx<x+w;xx+=tw)g.drawImage(src,xx,yy);g.restore()},
    shade=(x,y,w,h,a)=>{if(a>0){g.fillStyle=`rgba(2,3,10,${a})`;g.fillRect(x,y,w,h)}},WP=BLD.WALL[B.wall]||BLD.WALL.stone,K0='#03040a',w8=Math.max(0,Math.min(1,B.weather||0));
  const ew=B.x1-B.x0+1,eh=B.y1-B.y0+1,ridgeEW=ew>=eh,rc=ridgeEW?(B.y0+B.y1+1)/2:(B.x0+B.x1+1)/2,cx=(B.x0+B.x1+1)/2,cy=(B.y0+B.y1+1)/2,rf=B.roof||'pitched';
  // the roof (or the open top), cell by cell, a pixel's shade by the roof's slope
  for(const k of B.M){const x=k%W,y=(k/W)|0,ox=OX(x),oy=OY(y-wh);
    if(rf==='none'){px(ox,oy,16,16,K0);continue}
    tile(rt,ox,oy,16,16,x*16,y*16);
    for(let q=0;q<16;q++)for(let p=0;p<16;p+=1){const wx=x+(p+.5)/16,wy=y+(q+.5)/16;let a=0;
      if(rf==='pitched'||rf==='collapsed'){const d=ridgeEW?wy-rc:wx-rc;a=ridgeEW?(d<0?.2:0):(d<0?.2:.08)/* the far slope only a step darker: from the north it is all you see of a building, and it read as a black hole (Gage) */;if(Math.abs(d)<1/16)a=-1}
      else if(rf==='cone'){const dx=wx-cx,dy=wy-cy,r=Math.hypot(dx,dy);a=.2-.2*Math.max(0,dy/(r||1))+(r%.5<.07?.25:0);if(r<.12)a=-1}
      else if(rf==='flat')a=.3;
      if(a<0){px(ox+p,oy+q,1,1,(BLD.ROOF[B.rm]||BLD.ROOF.slate)[3])}else if(a>0&&(a*16>PMG_B[(p&3)+(q&3)*4]))px(ox+p,oy+q,1,1,(BLD.ROOF[B.rm]||BLD.ROOF.slate)[0])}
    // eaves: a dark edge where the roof ends; a flat roof's parapet, an open top's wall heads
    for(const[d,ex,ey,ew2,eh2]of[[-W,0,0,16,1],[W,0,15,16,1],[-1,0,0,1,16],[1,15,0,1,16]])if(!B.M.has(k+d)){if(rf==='flat'||rf==='none'){px(ox+ex*(ew2>1?0:1),oy+ey*(eh2>1?0:1),ew2>1?16:3,eh2>1?16:3,WP[2]);px(ox+ex,oy+ey,ew2,eh2,WP[0])}else px(ox+ex,oy+ey,ew2,eh2,K0)}
    if(rf==='collapsed'&&bldFallen(B,x,y)){/* fallen in: the dark inside, a beam or two across it */px(ox+2,oy+2,12,12,K0);px(ox+1,oy+4,2,8,K0);const Wd=BLD.WALL.plank;for(let i=0;i<14;i++)px(ox+1+i,oy+3+Math.floor(i*.6),2,2,Wd[2])}
    if(w8>0&&(rf!=='none')){for(let i=0;i<Math.round(w8*10);i++){const p=Math.floor(rn()*16),q=Math.floor(rn()*16),edge=!B.M.has(k+W)||!B.M.has(k-1)||!B.M.has(k+1);if(edge||rn()<.3)px(ox+p,oy+q,1+Math.floor(rn()*2),1,BLD.IVY[1+Math.floor(rn()*2)])}}/* moss */}
  // the south faces: the wall's surface, dark under the eaves, grime rising from the foot
  for(const s of B.seg){const ox=OX(s.x),top=OY(s.ys+1-wh),hh=wh*16;tile(wt,ox,top,16,hh,s.x*16,0);px(ox,top,16,BLD.lip,K0);shade(ox,top+BLD.lip,16,2,.5);
    for(let q=0;q<8;q++)for(let p=0;p<16;p++)if((8-q)*2>PMG_B[(p&3)+(q&3)*4]+(gVN((s.x*16+p)*.3,q*.3,41)*8))px(ox+p,top+hh-8+q,1,1,K0);/* grime */
    if(!on(s.x-1,s.ys)||B.south[s.x-1]!==s.ys)px(ox,top,1,hh,K0);if(!on(s.x+1,s.ys)||B.south[s.x+1]!==s.ys)px(ox+15,top,1,hh,K0)/* the corners */}
  if(B.wall==='plaster'&&!B.wimg)bldFrame(px,B,OX,OY,wh)/* the timber frame, fitted to each wall and its openings */;
  // its decorations and the parts that stick out, then the weather
  const face=x=>B.seg.filter(s=>s.x===x).reduce((a,b)=>!a||b.ys>a.ys?b:a,null);
  for(const D of B.decs){const s=face(D.x);if(!s)continue;const A=bldDecArt(D.k,B);if(!A)continue;const base=OY(s.ys+1)-(D.f||0)*BLD.floor*16-A.lift,y=base-A.h;if(y<OY(s.ys+1-wh)+BLD.lip+1)continue;g.drawImage(A.c,OX(D.x)+8+(D.o||0)-Math.floor(A.w/2),y)}
  /* the parts: each block's top and south face, the porch's roof and posts over the door */const Wd=BLD.WALL.plank,St=BLD.WALL.stone;
  for(const c of B.pc){const ox=OX(c.x),tp=OY(c.y-c.h),fb=OY(c.y+1),ft=OY(c.y+1-c.h),fe=c.in?OY(c.y+1-wh):fb/* a roof chimney's face only above the roof */;
    if(c.k==='chimney'){/* always stone, whatever the wall (Gage): rounded cobbles up its stack, a stone cap round its mouth */tile(bldWallTex('cobble'),ox+2,ft,12,fe-ft,c.x*16,0);px(ox+2,ft,1,fe-ft,K0);px(ox+13,ft,1,fe-ft,K0);shade(ox+2,fe-4,12,4,.5);px(ox+1,tp+2,14,12,St[0]);px(ox+2,tp+3,12,10,St[2]);px(ox+4,tp+5,8,6,K0)/* its mouth */;px(ox+1,ft-2,14,3,St[2]);px(ox+1,ft-2,14,1,St[3]);px(ox+1,ft,14,1,K0)}
    else if(c.k==='balcony'){/* the floor on two posts, a rail round it; under it in shadow */px(ox,tp,16,16,Wd[1]);for(let q=0;q<16;q+=4)px(ox,tp+q,16,1,Wd[0]);px(ox,ft,16,4,Wd[2]);px(ox,ft,16,1,Wd[3]);px(ox,ft+4,16,1,K0);px(ox,ft+5,16,fb-ft-5,K0);for(const p of[1,13]){px(ox+p,ft+5,2,fb-ft-5,Wd[1]);px(ox+p,ft+5,1,fb-ft-5,Wd[3])}
      px(ox,tp-10,16,2,Wd[2]);for(let p=0;p<16;p+=4)px(ox+p,tp-8,1,8,Wd[2]);px(ox,ft-10,16,2,Wd[2]);for(let p=1;p<16;p+=4)px(ox+p,ft-8,2,8,Wd[1])}
    else if(c.k==='stairs'){/* two stone steps a tile: each a lit tread 8 px deep, a 4 px riser */for(const q of[0,8]){px(ox,tp+q,16,8,St[2]);px(ox,tp+q,16,1,St[3]);px(ox,tp+q+7,16,1,St[0])}tile(wt,ox,ft,16,fb-ft,c.x*16,0);for(let q=0;q<fb-ft;q+=4){px(ox,ft+q,16,1,St[3]);px(ox,ft+q+3,16,1,St[0])}px(ox,ft,1,fb-ft,K0);px(ox+15,ft,1,fb-ft,K0)}}
  if(B.porch){const s=face(B.porch.x);if(s){const xx=OX(B.porch.x),y=OY(s.ys+1)-40;px(xx-16,y,48,4,Wd[1]);px(xx-16,y,48,1,Wd[3]);px(xx-16,y+4,48,1,K0);for(const p of[-15,29]){px(xx+p,y+5,3,35,Wd[1]);px(xx+p,y+5,1,35,Wd[3])}shade(xx-14,y+5,44,5,.5)}}
  if(w8>0)for(const s of B.seg){const ox=OX(s.x),top=OY(s.ys+1-wh),hh=wh*16;
    if(gVN(s.x*.5,s.ys*.5,B.sd%991+3)<w8){/* ivy climbing from the foot */const ht=Math.round(hh*(.3+.7*w8)*(.5+.5*gVN(s.x*.8,1,B.sd%989)));for(let i=0;i<ht*2;i++){const q=hh-1-Math.floor(rn()*ht),p=Math.floor(rn()*16)+Math.round(Math.sin(q*.3)*2);if(p<0||p>15)continue;px(ox+p,top+q,1+Math.floor(rn()*2),1,BLD.IVY[q>hh-ht/2?1+Math.floor(rn()*3):Math.floor(rn()*3)])}}
    if(rn()<w8*.6){let x=ox+3+Math.floor(rn()*10),y=top+BLD.lip+2+Math.floor(rn()*hh/3);for(let i=0;i<10+rn()*12;i++){px(x,y,1,1,K0);y++;x+=rn()<.3?(rn()<.5?-1:1):0}}/* a crack */
    if(rn()<w8){for(let i=0;i<3;i++){const p=Math.floor(rn()*13);px(ox+p,top+hh-3,3,3,WP[0]);px(ox+p+1,top+hh-3,2,1,WP[2])}}/* rubble at its foot */}
  const ok=(!B.wimg||pmImg(B.wimg))&&(!B.rimg||pmImg(B.rimg))&&B.decs.every(D=>!D.k.startsWith('c:')||bldDecArt(D.k,B));if(ok)B.art=c/* his pictures still loading: made again next time */;return c}
/* THE MOON RIM (Gage: from the north a building was "just a black void"): the plateau's rim (painted-heights.js: its colours, its broken stones, never
   gone in the dark) along the roof's north and side edges, a sparser line along the ridge, round a chimney, and down the south face's corners, thinning
   to the foot. Laid once a building: [art x, art y, colour step, light tile x, y] per pixel, kept on the piece it is drawn with (a column s, a part q) */
function bldRimLay(B){if(B.rimd)return;B.rimd=1;const wh=B.wh,OX=x=>(x-B.cx0)*16,OY=y=>Math.round((y-B.cy0)*16),rf=B.roof||'pitched',cov=[];for(const s of B.seg)s.rim=[];for(const q of B.pc)q.rim=[];
  const chim=q=>[OX(q.x)+1,OY(q.y-q.h)+2,OY(q.in?q.y+1-wh:q.y+1)];/* its left edge (14 wide), its top, its foot */
  for(const s of B.seg)cov.push([OX(s.x),OY(s.ys+1-wh),16,wh*16]);for(const q of B.pc)if(q.in&&q.k==='chimney'){const[x,y,b]=chim(q);cov.push([x,y,14,b-y])}
  const hid=(x,y)=>cov.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h);
  /* a tile's edge in stones 3 to 6 px long, a joint between; put(t, depth, step) */const run=(a,b,gap,put)=>{let t=0,n=0;while(t<16){const h=pmHash(a*7+n,b*13+n*3),L=3+Math.floor(h*4),D=h*97%1<.3?2:1,C=h*31%1<.35?1:2;for(let p=t;p<Math.min(16,t+L);p++)for(let d=0;d<D;d++)put(p,d,d===0&&D>1?3:C);t+=L+gap;n++}};
  const segAt=(x,y)=>B.seg.find(s=>s.x===x&&y>=s.ya&&y<=s.ys);
  for(const k of B.M){const x=k%W,y=(k/W)|0,s=segAt(x,y),ox=OX(x),oy=OY(y-wh),add=(px,py,c)=>{if(!hid(px,py))s.rim.push(px,py,c,x,y)};
    if(!B.M.has(k-W))run(x,y,1,(p,d,c)=>add(ox+p,oy+d,c));if(!B.M.has(k-1))run(x+911,y,1,(p,d,c)=>add(ox+d,oy+p,c));if(!B.M.has(k+1))run(x+577,y,1,(p,d,c)=>add(ox+15-d,oy+p,c));
    if((rf==='pitched'||rf==='collapsed'&&!bldFallen(B,x,y))){const ew=B.x1-B.x0>=B.y1-B.y0,r=(ew?B.y0+B.y1+1:B.x0+B.x1+1)*8-1/* the line's world art px */;if(r>>4===(ew?y:x))run(x+233,y,3,(p,d,c)=>{if(!d)ew?add(ox+p,oy+(r&15),Math.min(2,c)):add(ox+(r&15),oy+p,Math.min(2,c))})}}
  for(const q of B.pc)if(q.k==='chimney'){const[cx,cy,cb]=chim(q),s=q.in?segAt(q.x,q.y):q;if(!s)continue;const add=(x,y,c)=>s.rim.push(x,y,c,q.x,q.y);for(let p=0;p<14;p++)add(cx+p,cy,p%5===4?1:2);
    for(let y=cy+1;y<cb;y++){const st=y>=OY(q.y+1-q.h)+1?1:0/* the stack under its cap is a pixel in */;if(pmHash(y>>2,q.x)<.8){add(cx+st,y,2);add(cx+13-st,y,1)}}}
  for(const s of B.seg){const top=OY(s.ys+1-wh),hh=wh*16;for(const[d,c]of[[-1,0],[1,15]]){if(B.M.has(s.x+d+s.ys*W)&&B.south[s.x+d]===s.ys)continue;for(let y=BLD.lip;y<hh;y++)if(pmHash((s.x*16+c)*3+(y>>2),s.ys)>.1+.6*y/hh)s.rim.push(OX(s.x)+c,top+y,2,s.x,s.ys+1)}}}
/* rim pixels [x, y, step, light tile x, y] at (dx,dy), u px an art px: the light read once a tile */
function rimPut(L,dx,dy,u){let i=null,j=null,cp=1;for(let n=0;n<L.length;n+=5){if(L[n+3]!==i||L[n+4]!==j){i=L[n+3];j=L[n+4];cp=rimCap(i,j)}ctx.fillStyle=rimCol(L[n+2],cp);ctx.fillRect(Math.round(dx)+L[n]*u,Math.round(dy)+L[n+1]*u,u,u)}}
// a tile column of it, in that column's own row (top-down and the tilted view's ground picture)
function pmBldDrawRow(j,i0,i1){const G=gard;if(!G||!G.bldA||!G.bldA.length)return;const u=Math.max(1,Math.round(TS/16));
  for(const B of G.bldA){if(B.cx1<i0-2||B.cx0>i1+2)continue;let c=null;const dx=X(B.cx0),dy=Y(B.cy0),blit=(x,top,ys,h,ya)=>{c=c||bldArt(B);gTarget(x,x+1,top,ys+1,1);const band=(a,b,wy,z0,z1)=>gBlit(c,c.width,c.height,dx,dy,x+.5,wy,z0,z1,false,false,[(x-B.cx0)*16,Math.round((a-B.cy0)*16),16,Math.round((b-B.cy0)*16)-Math.round((a-B.cy0)*16)]);
      if(ya==null)return band(top,ys+1,ys+1,0,h);/* the roof takes the light row by row where it lies (lit at the south wall's foot, it stayed black to a torch on its north side); the face by its foot */
      for(let y=ya;y<=ys;y++)band(y===ya?top:y-B.wh,y+1-B.wh,y+.5,B.wh,B.wh);band(ys+1-B.wh,ys+1,ys+1,0,h)};bldRimLay(B);
    for(const s of B.seg){if(s.ys!==j||s.x<i0-1||s.x>i1+1)continue;let top=s.ya-B.wh,h=B.wh;for(const q of B.pc)if(q.in&&q.x===s.x){top=Math.min(top,q.y-q.h);h=Math.max(h,q.h)}blit(s.x,top,s.ys,h,s.ya);bldGlint(B,s);rimPut(s.rim,dx,dy,u)}
    for(const q of B.pc)if(!q.in&&q.y===j&&q.x>=i0-1&&q.x<=i1+1){blit(q.x,q.y-q.h,q.y,q.h);rimPut(q.rim,dx,dy,u)}}}
// the windows catch his torch the way the abbey's do (winGlint, src/props/wall-decor.js): each pane where the flame would mirror toward you
function bldGlint(B,s){if(UNLIT)return;const u=Math.max(1,Math.round(TS/16));for(const D of B.decs){if(D.x!==s.x||(D.k!=='window'&&D.k!=='broken'&&D.k!=='shutters'))continue;const S=BLD_DEC[D.k],ox=D.k==='shutters'?5:0,lift=(D.f||0)*BLD.floor*16+S.lift,x0=D.x+.5+(D.o||0)/16-S.w/32;
  winGlint(BLD_PANES.filter((p,n)=>D.k!=='broken'||n!==0&&n!==3).map(([px,py,pw,ph])=>[px+ox,lift+(S.h-(py+ph)),pw,ph]),x0,s.ys+1,X(x0),Y(s.ys+1),u)}}
// the studio's example: a clearing with three buildings (stone, plank, plaster), one of each roof, dressed by the rule
function bldDemo(raw){const d=edNew(40,40),Wd=d.W,lay={bd:new Uint8Array(d.W*d.H)},Z=pmDecode(d.paint.z,Wd*d.H);for(let y=PM_M+2;y<d.H-PM_M-2;y++)for(let x=PM_M+2;x<Wd-PM_M-2;x++)Z[x+y*Wd]=2;
  const put=(n,x0,y0,w,h)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)lay.bd[x+y*Wd]=n};put(1,PM_M+5,PM_M+6,7,4);put(2,PM_M+16,PM_M+6,5,5);put(3,PM_M+25,PM_M+7,4,4);
  d.paint.z=pmEncode(Z);d.paint.L={bd:pmRle(lay.bd)};d.paint.blds=[{name:'Chapel',wh:6,wall:'stone',roof:'pitched',rm:'slate',weather:.4,parts:[{k:'chimney',x:PM_M+12,y:PM_M+8,s:'e'},{k:'chimney',x:PM_M+7,y:PM_M+7,s:'r'}]},{name:'Cottage',wh:3,wall:'plaster',roof:'collapsed',rm:'thatch',weather:.8,parts:[{k:'porch',x:PM_M+18,y:PM_M+11,s:'s'}]},{name:'Tower',wh:6,wall:'plank',roof:'cone',rm:'tile',weather:.2,parts:[{k:'balcony',x:PM_M+26,y:PM_M+11,s:'s',f:1},{k:'stairs',x:PM_M+29,y:PM_M+10,s:'e'}]}];
  d.start=[PM_M+14.5,PM_M+16.5];return raw?d:levelIn(d)}
piece('building',{kind:'terrain',label:'Building (map editor kit)',studio:['building'],drawnBy:'pmBldDrawRow (src/outdoors/painted-buildings.js), painted in the map editor (src/editor/ed-buildings.js)'});
