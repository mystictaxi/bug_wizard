// FUNGAL HIGHLANDS (look test, Dec 15). Pale porous rock grown by the fungus: blobby masses full of round holes you see straight through,
// pocked all over, crusted with rings of orange lichen; vent chimneys standing out of it. Drawn like the crags (four flat steps, black outline,
// lichen kept orange) so the game's darkness, torchlight and NES pass treat it like any other rock.
const HL_R=[[64,26,50],[92,36,72],[125,50,98],[166,66,130]]/* lightness .25 .36 .49 .65: one palette step each (the pass's stp) */,HL_VN=[[64,24,44],[92,34,62],[125,46,84],[166,62,112]];
function gBoneArt(R){if(R.cart)return R.cart;const rn=gRng(R.sd),fw=R.w*16,fd=R.d*16,hm=R.ht||48,W0=fw+20,H0=fd+hm+20,cx=W0/2,gy=H0-6-fd/2;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int8Array(W0*H0).fill(-1);
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)};
  // the mass: a flared foot, a pinched waist, a heavy swollen head (the reference: bone-like pillars), as rounded lobes with a height each
  const L=[],fl=fw*.5;L.push([cx,gy-4,fl,9+fd*.2]);/* the foot spreading on the ground */
  let n=0;const nc=Math.max(1,Math.round(fw/52)),cw=fw/nc;for(let c=0;c<nc;c++){const ccx=10+cw*(c+.5)+(rn()-.5)*cw*.2,hc=nc>1?hm*(.7+rn()*.3):hm;for(let yb=gy-6,i=0;yb>gy-hc+4&&i<6;i++){const t=(gy-yb)/hc,w=cw*(.34+.3*t+.08*rn()),hh=Math.min(w*.95,10+hc*.22);L.push([ccx+(rn()-.5)*cw*.14,yb-hh*.55,w,hh]);n++;yb-=hh*.95}}/* round swellings stacked up each column (a long mass is a row of them, grown together), the top ones the widest *//* round swellings stacked up the column, the top ones the widest */
  for(let i=0,m=n?2+Math.floor(rn()*2):0;i<m;i++){const b=L[Math.max(1,n-Math.floor(rn()*2))],sd=rn()<.5?-1:1;L.push([b[0]+sd*b[2]*(.6+rn()*.25),b[1]+(rn()-.2)*b[3]*.8,b[2]*(.4+rn()*.2),b[3]*(.5+rn()*.25)])}/* knobs swelling off the head */
  const ws=R.sd%53,Z=new Float32Array(W0*H0).fill(-1);for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){/* warped and grown together, so the lobes lose their circles: knobbly, fluted, broken edges */
    const xw=x+(gVN(x/14,y/14,ws)-.5)*9,yw=y+(gVN(x/14+40,y/14,ws)-.5)*7;let sm=0,any=0;
    for(const e of L){const d=((xw-e[0])/e[2])**2+((yw-e[1])/e[3])**2;if(d<1.25){const zi=Math.sqrt(Math.max(0,1-d))*Math.min(e[2],e[3]);sm+=Math.exp(zi*.18);if(d<1)any=1}}
    if(any||sm>2.2){const z=Math.log(Math.max(1,sm))/.18;Z[x+y*W0]=z}}
  // the weathering: honeycomb cavities in clusters, each a chain stepping down in size, thin walls between (tafoni); one or two clean through-holes
  const cav=[],thru=[],inZ=(x,y,m)=>{const q=Math.round(x)+Math.round(y)*W0;return x>m&&y>m&&x<W0-m&&y<H0-m&&Z[q]>m*.6};
  for(let k=0,tries=0;k<(R.holes??1+Math.floor(rn()*2))&&tries<60;tries++){const e=L[1+Math.floor(rn()*n)],r=Math.min(e[2],e[3])*(.42+rn()*.18),x=e[0]+(rn()-.5)*e[2]*.4,y=e[1]+(rn()-.5)*e[3]*.3;if(r<5||thru.some(h=>Math.hypot(h[0]-x,h[1]-y)<h[2]+r+6))continue;thru.push([x,y,r*.85,r]);k++}
  // honeycomb: a jittered hex grid over the face; a slow noise picks where it is eaten (clusters) and how deep (cell size), so big alcoves
  // sit among middling ones with chains of small ones between, thin walls left standing (the reference: tafoni sandstone)
  {const ph=R.sd%97;for(const[sp,v0,gain]of[[18,.62,26],[10,.62,12]])for(let j=0;j*sp*.86<H0;j++)for(let i=0;i*sp<W0;i++){const x=i*sp+(j%2)*sp/2+(hs(i+sp,j,1)-.5)*sp*.3,y=j*sp*.86+(hs(i+sp,j,2)-.5)*sp*.3,v=gVN(x*.045,y*.06,ph);if(v<v0)continue;
    const r=Math.min(sp*.5-.7,1.3+(v-v0)*gain*(.6+hs(i+sp,j,3)*.5));if(r<1.3)continue;if(!inZ(x,y,r+1.5)||thru.some(h=>Math.hypot((h[0]-x)/(h[2]+r+3),(h[1]-y)/(h[3]+r+3))<1)||cav.some(o=>Math.hypot(o[0]-x,(o[1]-y)*.9)<o[2]+r+1.1))continue;cav.push([x,y,r*(1+hs(i+sp,j,5)*.5),r*(.7+hs(i+sp,j,4)*.4)])}}
  R._nc=[cav.length,thru.length];const inE=(x,y,e)=>{const xw=x+(gVN(x/5,y/5,ws+11)-.5)*2,yw=y+(gVN(x/5+9,y/5,ws+11)-.5)*1.5;return((xw-e[0])/e[2])**2+((yw-e[1])/e[3])**2<=1};/* ragged cells, not drilled circles */
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(Z[q]<0)continue;
    const th=thru.find(h=>inE(x,y,h));if(th){/* the tunnel's wall, seen inside the hole: its thickness below and to the right (the light's far side) */const w=[th[0]-2,th[1]-3.5,th[2],th[3]];if(!inE(x,y,w))T[q]=y>th[1]+th[3]*.3?2:1;continue}
    const cv=cav.find(h=>inE(x,y,h));if(cv){T[q]=y<cv[1]+cv[3]*.45?-4:(y>cv[1]+cv[3]*.72&&x<cv[0]+cv[2]*.3?1:0);continue}/* a cavity: its roof in deep shadow, its floor catching a little light */
    const zx=(Z[q+1]>=0?Z[q+1]:0)-(Z[q-1]>=0?Z[q-1]:0),zy=(Z[q+W0]>=0?Z[q+W0]:0)-(Z[q-W0]>=0?Z[q-W0]:0),nl=Math.hypot(zx,zy,2),sh=(zx*.62+zy*.55+2*.56)/nl;
    let k=sh<.3?0:sh<.68?1:sh<.9?2:3;
    for(const h of cav){const dy=y-(h[1]+h[3]),dx=Math.abs(x-h[0]);if(dy>=0&&dy<1.5&&dx<h[2]*.8)k=3/* a cavity's lower lip, lit */;else if(Math.hypot((x-h[0])/(h[2]+1.2),(y-h[1])/(h[3]+1.2))<1&&y<h[1])k=Math.min(k,1)}
    for(const h of thru){const d=Math.hypot((x-h[0])/(h[2]+2.5),(y-h[1])/(h[3]+2.5));if(d<1&&y>h[1]+h[3]*.4)k=Math.max(k,3)/* the thick rim's lit lower edge */}
    /* pores, thick round the honeycomb, none elsewhere */
    if(y>gy-fd*.1)k=Math.max(0,k-1);/* the foot sinks into the dark ground: black at the bottom, dithered up into the rock, no outline under it */const fb=R.sink===0?-1:y-(gy-fd*.1-6);if(fb>6||(fb>0&&((x+y)&1)&&fb>2)||(fb>3&&(x&1)))k=-4;T[q]=k}
  // the outline (a through-hole's edge too)
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(T[q]!==-1)continue;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0))T[q]=-2}
  // lichen: a cluster of colonies on a swelling (hlLichenPaint), only on lit or shaded rock, never in a hole
  for(let i=0,m=0;i<m;i++)/* lichen off for now */{const b=L[Math.floor(rn()*L.length)];if(b===L[0]&&rn()<.5)continue;hlLichenPaint(T,W0,H0,hlColonies(rn,b[0]+(rn()-.5)*b[2]*.6,b[1]+(rn()-.3)*b[3]*.4,4+Math.floor(rn()*3),9),hs,10)}
  for(let q=0;q<W0*H0;q++){if(T[q]===-1)continue;const C=T[q]===-2?CRG_K:T[q]===-4?[4,4,5]:T[q]>=10?CRG_LCH[Math.min(CRG_LCH.length-1,T[q]-10)]:T[q]<0?[4,4,5]:HL_R[Math.min(3,T[q])];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:gy,hz:hm+4,blk:hlBlack(T,W0,H0),eL:hlSide(T,W0,H0,-1,gy),eR:hlSide(T,W0,H0,1,gy)}}
// a vent: a cluster of jagged spires (the reference: hydrothermal chimneys), the tallest open at the top; knobbly sides, crusted ledges
function gVentArt(R){if(R.cart)return R.cart;const rn=gRng(R.sd),hm=R.ht||52,W0=56,H0=hm+24,cx=W0/2,gy=H0-8;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int8Array(W0*H0).fill(-1);
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)};
  const S=[[cx,gy,hm,9,1]];for(let i=0,m=2+Math.floor(rn()*3);i<m;i++){const sd=i%2?1:-1;S.push([cx+sd*(6+rn()*10),gy+1+rn()*3,hm*(.25+rn()*.4),4+rn()*3,0])}
  S.sort((a,b)=>a[1]-b[1]||b[2]-a[2]);
  for(const[sx,sy,h,w,main]of S){for(let y=Math.floor(sy-h-2);y<=sy;y++){const t=(sy-y)/h;if(t<0||t>1)continue;const wob=Math.sin(y*.55+sx)*1.2+(hs(sx,y>>1,3)<.25?1.5:0)/* knobs */,hw=Math.max(main&&t>.92?2.5:.8,w*(1-t*.82)+wob*(1-t*.5)),ax=sx+Math.sin(t*2.6+sx)*2;
      for(let x=Math.floor(ax-hw);x<=Math.ceil(ax+hw);x++){if(x<0||x>=W0||y<0)continue;const u=(x-ax)/hw,q=x+y*W0;let k=u<-.35?3:u<.25?2:u<.7?1:0;if(hs(x>>1,y>>1,7)<.12)k=Math.max(0,k-1);if(main&&t>.93&&Math.abs(u)<.55)k=-3;/* the open mouth */if(Math.floor(y*.3+sx)%4===0&&u<.1&&k>0)k=Math.min(3,k+1);T[q]=k}}}
  for(let y=Math.floor(gy-16);y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(T[q]<0&&T[q]!==-3)continue;const fb=y-(gy-16);if(fb>12||(fb>8&&((x+y)&1||x&1))||(fb>4&&((x+y)&1))||(fb>0&&!(x&1)&&!(y&1)&&!((x+y>>1)&1)))T[q]=-4}/* the feet sink into the dark ground: dithered down to black, no outline under them */
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(T[q]!==-1)continue;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0))T[q]=-2}
  for(let q=0;q<W0*H0;q++){if(T[q]===-1)continue;const C=T[q]===-4?[4,4,5]:T[q]<=-2?CRG_K:HL_VN[T[q]];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:gy,hz:hm+6,blk:hlBlack(T,W0,H0)}}
// lichen as it grows (the reference): each colony starts as a spot and spreads out evenly from it; as it ages its middle dies back to bare stone,
// leaving a living ring, and a young spot may start again in the dead middle; where two colonies meet they stop (no overlap: each pixel belongs
// to the colony whose edge reaches it first). So a patch is a cluster of colonies of mixed ages: solid young dots, rings with a crust inside, old rings.
function hlLichenPaint(T,W0,H0,cols,hs,K0){for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){let best=-1,bd=1e9;
    for(let i=0;i<cols.length;i++){const C=cols[i],ang=Math.atan2((y-C[1])*1.3,x-C[0]),rr=C[2]*(1+.07*Math.sin(ang*9+C[0])+.04*Math.sin(ang*5+C[1])),d=Math.hypot(x-C[0],(y-C[1])*1.3)/rr;if(d<bd){bd=d;best=i}}
    if(best<0||bd>1)continue;const C=cols[best],r=C[2],dpx=(1-bd)*r/* px in from its edge */,q=x+y*W0;if(K0&&T[q]<1)continue;
    let k=-1;if(C[3]<.35)k=dpx<1?0:1/* young: solid */;else{const band=1.6+C[3]*1.2;if(dpx<band)k=dpx<.9?0:1;else if(C[3]<.7?dpx<band+2.5&&hs(x>>1,y>>1,4)<.5:bd<.28&&hs(x,y,5)<.6)k=0/* the crust left inside, or a new spot in an old ring's middle */}
    if(k>=0)T[q]=(K0||0)+k}}
function hlColonies(rn,cx,cy,n,spread){const cols=[];for(let i=0;i<n;i++){const age=rn(),r=2.5+age*7;let x=cx,y=cy;if(i){const a=rn()*6.283,d=spread*(.4+rn()*.8);x+=Math.cos(a)*d;y+=Math.sin(a)*d*.7}cols.push([x,y,r,age])}return cols}
function gLichenArt(R){if(R.cart)return R.cart;const rn=gRng(R.sd),W0=R.w*16,H0=R.d*16,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int8Array(W0*H0).fill(-1);
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)};
  const cols=hlColonies(rn,W0/2,H0/2,R.n||9,Math.min(W0,H0*1.4)*.38).filter(C=>C[0]>C[2]&&C[0]<W0-C[2]&&C[1]>C[2]*.8&&C[1]<H0-C[2]*.8);
  hlLichenPaint(T,W0,H0,cols,hs,0);
  for(let q=0;q<W0*H0;q++){if(T[q]<0)continue;const C=CRG_LCH[T[q]];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:H0/2,hz:1}}
// look test: lay a few pieces round a spot in whatever outdoor map is open (used by tools/capture/recipes/highlands-look.json)
// the rock's black (hole roofs, the outline, the sunk foot) marked for the palette pass in the furniture mask's black code, so no light
// ever lifts it: black stays black, as the nests' burrows
function hlBlack(T,W0,H0){const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  for(let q=0;q<W0*H0;q++)if(T[q]===-4||T[q]===-2||T[q]===-3){D[q*4+2]=255;D[q*4+3]=90}g.putImageData(id,0,0);return c}
// the torch's rim on this rock: only down the side facing it, on the rock's own pixel inside the outline, never along a top
function hlSide(T,W0,H0,d,gy){const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  for(let y=1;y<H0-1&&y<gy-2;y++)for(let x=2;x<W0-2;x++){const q=x+y*W0;if(T[q]<0||T[q]>=10)continue;if(T[q+d]!==-2||T[q+2*d]!==-1)continue;if(T[q-W0]<0&&T[q-W0]!==-4)continue;D[q*4]=208;D[q*4+1]=106;D[q*4+2]=80;D[q*4+3]=255}
  g.putImageData(id,0,0);return c}
function hlLookTest(x,y,list){const G=gard;if(!G)return;G.rocks=G.rocks.filter(R=>!R.hl);for(const o of list){const R=Object.assign({x:Math.floor(x+o[1]),y:Math.floor(y+o[2]),crag:1,hl:1,sd:o[5]||7},o[0]==='vent'?{vent:1,w:2,d:1,ht:o[3]}:o[0]==='lichen'?{lich:1,w:o[3],d:o[4],n:o[6]}:{bone:1,w:o[3],d:o[4],ht:o[6],holes:o[7],sink:o[8]});G.rocks.push(R)}}
// Layout test: narrow paths carved between packed rock masses, opening into small clearings. pts = the path's line (tile offsets),
// rooms = clearings [dx,dy,r]. Every tile off the path is filled with rock; a mass south of the path is kept low enough not to hide it.
function hlCarveTest(x,y,pts,rooms,ext,cliff){const rn=gRng(77),ins=[],pw=2.1;const near=(i,j)=>{for(const r of rooms)if(Math.hypot(i-r[0],(j-r[1])*1.15)<r[2])return 1;
  for(const ln of (Array.isArray(pts[0][0])?pts:[pts]))for(let k=0;k<ln.length-1;k++){const a=ln[k],b=ln[k+1],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((i-a[0])*dx+(j-a[1])*dy)/L));if(Math.hypot(i-a[0]-t*dx,j-a[1]-t*dy)<pw+(Math.sin(i*.9+j*1.7)*.35))return 1}return 0};
  if(cliff)return hlCliffs(x,y,near,ext);
  // each row's run of rock between paths is one long mass (no rows of little rocks: their outlines crossed in the dark); long runs split in two or three
  // rock between the paths in blocks: a run of a row grown down over the next rows while they're rock too (up to 3 deep, 3-7 wide), so each is a
  // body of rock with real height, not a strip whose top edge is all that shows in the dark
  const list=[],used=new Set(),rk=(i,j)=>!near(i,j)&&!used.has(i+','+j);for(let j=-ext[1];j<=(ext[2]??ext[1]);j++)for(let i=-ext[0];i<=ext[0];i++){if(!rk(i,j))continue;
    let w=1;const wm=4+Math.floor(rn()*5);while(w<wm&&i+w<=ext[0]&&rk(i+w,j))w++;let d=1;while(d<3&&j+d<=(ext[2]??ext[1])&&[...Array(w).keys()].every(c=>rk(i+c,j+d)))d++;
    for(let b=0;b<d;b++)for(let a=0;a<w;a++)used.add((i+a)+','+(j+b));
    let up=0;while(up<8&&![...Array(w+2).keys()].some(c=>near(i+c-1,j-up-1)))up++;/* a block south of a path stays low enough not to hide it */
    const ht=Math.round(Math.max(16+d*8,Math.min(30+rn()*22,up*16+d*10)));const sink=[...Array(w).keys()].some(c=>near(i+c,j+d)||near(i+c,j+d+1))?1:0;list.push(['bone',i,j,w,d,1000+list.length,ht,0,sink])}/* only a foot that meets open ground sinks to black */
  list.sort((p,q)=>p[2]-q[2]);return list}
// Walkable look test: #forest&hl lays the carved paths over the forest north of the start (pink pass on, the forest's plants cleared,
// the rock solid). Kept on while the map lives; a rebuilt map gets it again.
function hlWalk(){const G=gard;if(!G||G._hl)return;G._hl=1;window.HLPINK=1;const cx=Math.floor(P.x),cy=Math.floor(P.y)-14,near=(x,y)=>Math.abs(x-cx)<27&&y>cy-40&&y<cy+25;
  for(let k=0;k<N;k++){if(solid[k]===11)solid[k]=0;for(const m of['grass','creep','wet','weed','gc'])if(G[m])G[m][k]=0}if(flOv){const wi=2+FLOORK.indexOf('water'),g0=flOv[Math.floor(P.x)+Math.floor(P.y)*W];for(let k=0;k<N;k++)flOv[k]=g0}/* one ground everywhere: no ponds, no abbey paving */
  /* nothing of the forest is left but its ground: trees (the edge's too), plants, ponds and their striders, mist, the bones, the abbey front, the beetle */
  for(const m of['trees','edgeT','pools','pl','striders','mist','skel','air','logs','bushes','ivy','apave'])if(Array.isArray(G[m]))G[m].length=0;G.rocks=G.rocks.filter(r=>r.hl);G.abbey=null;/* the abbey front's walls, platform and steps */for(let k=0;k<N;k++)if(solid[k]===1||solid[k]===4||solid[k]===6||solid[k]===7)solid[k]=0;for(const A of[lvl,stair,railGap,typeof grandMask!=='undefined'?grandMask:null])if(A)A.fill(0);G.spK=[];try{WDOORS.length=0;WD_AT=null}catch(e){}try{mounts.length=0}catch(e){}
  G.trees=(G.trees||[]).filter(t=>!near(t.x,t.y));G.bushes=(G.bushes||[]).filter(b=>!near(b.x,b.y));G.rocks=(G.rocks||[]).filter(r=>!near(r.x,r.y));
  for(const k of['logs','skel','stumps','flowers','plants','mist'])if(G[k])G[k]=G[k].filter(o=>!near(o.x,o.y));if(G.puffs)G.puffs.length=0;
  for(const k of['rollers','salas','spiders','crabs'])try{const a=eval(k);if(Array.isArray(a))for(let i=a.length-1;i>=0;i--)if(near(a[i].x,a[i].y))a.splice(i,1)}catch(e){}
  HLCH={x0:cx-27,x1:cx+27,bx:HLLAY?cx-25+HLLAY.ch.bx:cx+3,t:{},b:{}};{let y0=1e9,y1=-1e9;for(let x=HLCH.x0;x<HLCH.x1;x++){const t=(HLLAY?cy-38+HLLAY.ch.t:cy-20)+Math.round((gVN(x/9,1,61)-.5)*(HLLAY?2:3)),b=t+(HLLAY?HLLAY.ch.b:4)+Math.round(gVN(x/7,2,62)*(HLLAY?1.4:2.2));HLCH.t[x]=t;HLCH.b[x]=b;y0=Math.min(y0,t);y1=Math.max(y1,b)}HLCH.y0=y0;HLCH.y1=y1}/* a wide chasm, its edges wandering */const CL=window.HLBLOB?null:1,L=hlCarveTest(cx,cy,[[[0,24],[0,17],[0,13],[-2,9],[-4,5],[-3,1],[1,-2],[4,-5],[5,-9],[3,-14],[4,-18],[1,-22]],[[-3,1],[-6,-2],[-9,-5],[-14,-4],[-17,-1]],[[-4,5],[-10,7],[-13,11]]],[[-4,5,3.6],[5,-9,4.4],[-9,-5,3],[-13,11,2.6],[0,-29,10],[-19,0,6.5]],[25,38,24],CL);
  hlLookTest(cx,cy,[...(CL?[]:L),['vent',3,-11,54,0,15],['vent',7,-10,40,0,16],['vent',-10,-7,30,0,19],['vent',-5,-31,60,0,31],['vent',-3,-32,44,0,32],['vent',6,-26,38,0,33],['vent',-21,-2,36,0,37]]);
  if(CL)for(const R of L)G.rocks.push(R);/* the cliffs */
  if(CL&&HLM)for(let j=HLM.oy;j<HLM.oy+HLM.h;j+=8)for(let i=HLM.ox;i<HLM.ox+HLM.w;i+=8)G.rocks.unshift({x:i,y:j,w:Math.min(8,HLM.ox+HLM.w-i),d:Math.min(8,HLM.oy+HLM.h-j),crag:1,hl:1,lich:1,gnd:1,sd:i*31+j*17});/* the rocky ground: cracked slabs and grit, laid flat under everything */
  if(CL){G.rocks.push({x:HLCH.x0,y:HLCH.y0,w:HLCH.x1-HLCH.x0,d:HLCH.y1-HLCH.y0+1,bx:HLCH.bx,crag:1,hl:1,lich:1,chasm:1,sd:3});const rm=gRng(77);for(let q=0;q<22;q++){const mx=HLCH.x0+1+rm()*(HLCH.x1-HLCH.x0-2),fx=Math.floor(mx);G.mist.push({x:mx,y:HLCH.t[fx]+2.2+rm()*Math.max(.5,HLCH.b[fx]-HLCH.t[fx]-2),w:4+rm()*4,d:1.4+rm()*.8,ph:rm()*9,a:1.1+rm()*.4,sd:rm()<.5?1:-1})}}/* the chasm, mist lying in it */
  if(CL){const bs=G.rocks.filter(r=>r.bridge&&r.hl);G.rocks=G.rocks.filter(r=>!(r.bridge&&r.hl)).concat(bs)}/* bridges last: lying flat with the tops when you're up there, they go down after the caps, so their ends rest on the terrace and aren't painted over */
  for(const R of G.rocks)if(R.hl&&(!R.lich||R.chasm)&&!R.cliff&&!R.bridge&&!R.step)for(let b=0;b<R.d;b++)for(let a=0;a<R.w;a++){const x=R.x+a,y=R.y+b;if(R.chasm&&(x===R.bx||x===R.bx+1||!hlChAt(x,y)))continue;if(x>=0&&y>=0&&x<W&&y<H)solid[x+y*W]=11}
if(G.path)for(let j=cy-40;j<cy+25;j++)for(let i=cx-27;i<cx+27;i++){if(i<0||j<0||i>=W||j>=H)continue;const k=i+j*W;if(!solid[k])G.path[k]=1}/* the walkable ground worn to a path, so it reads apart from the rock */}
setInterval(()=>{if((window.HLWALK||/(^|[#&])hl\b/.test(location.hash))&&typeof gard==='object'&&gard&&gard.forest&&typeof P==='object'&&P){hlWalk();rollers.length=0;if(gard._hl){try{if(doors.length)doors.length=0;if(WDOORS.length){WDOORS.length=0;WD_AT=null}}catch(e){}}}},300);
// ---- cliffs and plateaus (Dec 15): the rock as raised ground, read like the forest's ledges: a flat dark top, one tall face toward the
// path with its fluting and a few deep pockets, its foot sunk to black. Laid out column by column from the layout's rock mask (HLM), so
// neighbouring columns join seamlessly and only the true edges of a mass get the outline.
let HLM=null,HLCH=null;
// the laid-out highlands (Dec 15): masses as rounded boxes with wandering edges, in the area's own tiles (0,0 = its north-west corner).
// t1: the low caps, t2: the high caps standing on them, ns: bridges running north-south (lv 2 = the high caps' height)
const HLLAY={t1:[[2,33,15,59],[2,43,21,51],[34,33,48,59],[28,43,48,51],[18,30,30,40],[18,53,30,62],[2,2,19,18],[27,2,48,19],[12,10,19,15],[27,10,34,15],[12,41,22,52],[27,41,36,52]]/* the last four: where low bridges meet the sides */,
  t2:[[5,37,12,54],[37,37,45,54],[21,33,27,37],[21,56,27,59],[5,5,15,13],[31,5,44,14],[8,5,16,9],[30,5,36,9]]/* every upper tier stands at least 3 tiles in from its lower tier's edges, all round: a ledge to walk round it *//* the last two: a high bridge's landings */,ns:[],ch:{t:22,b:4,bx:17},rr:2};
function hlLayMask(rects,w,h,s){const m=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=(gVN(i/4.5,j/4.5,s)-.5)*2.4;for(const[x0,y0,x1,y1]of rects){const cx=(x0+x1)/2,cy=(y0+y1)/2,hx=(x1-x0)/2+.5,hy=(y1-y0)/2+.5,r=Math.min(3,hx,hy),qx=Math.max(Math.abs(i-cx)-hx+r,0),qy=Math.max(Math.abs(j-cy)-hy+r,0),d=Math.hypot(qx,qy)-r+Math.min(0,Math.max(Math.abs(i-cx)-hx,Math.abs(j-cy)-hy)+r);if(d<(n-1.2)*.55-.1){m[i+j*w]=1;break}/* edges wander inward only, so the paths between stay open */}}return m}
function hlUp(R){return R.bridge&&HLT&&R.lv===HLT.hi}/* a bridge at the height you stand: you're on it or could be, so it lies under you */
function hlSlack(x,y){if(!HLT||!LDG||P.drop||LDG.F!==HLT.F&&LDG.F!==HLT.F2)return 0;const tx=Math.floor(x),k=tx+Math.floor(y)*W,q=tx+Math.floor(y-.5)*W;if(q===k||HLT.F[k]||HLT.hs[k]||HLT.br[k]||HLT.F[q]||HLT.hs[q]||HLT.br[q])return 0;const cur=[0,3,5][HLT.hi];return HLT.E0[q]===cur&&HLT.E0[k]>cur?.5:0}/* how far in behind a higher cap's back rim you stand: half a tile, hidden by it */
function hlSideFit(){if(!HLT||!LDG||P.drop||P.fly||LDG.F!==HLT.F&&LDG.F!==HLT.F2)return;const BW=.3,cy=Math.floor(P.y-(P._hs||0)),a=Math.floor(P.x)+cy*W;for(const d of[-1,1]){const tx=Math.floor(P.x+d*BW),k=tx+cy*W;if(k===a||ldgOk(a,k)!==0)continue;P.x=d>0?tx-BW-.001:tx+1+BW+.001;if(P.vx*d>0)P.vx=0}}/* his body has width: beside a higher cap or a face his shoulder stops at its edge, he doesn't sink into it */
function hlPH(){if(!HLT||!P)return 0;return hlLv(Math.floor(P.x)+Math.floor(P.y-(P._hs||0))*W)/2}/* the height you stand at, in tiles */
function hlRel(R){if(!HLT)return 3;return R.lv*2+1-hlPH()}
function hlBelow(R){if(!HLT||!R.hl)return false;if(R.bridge)return hlRel(R)<=0;if(R.cliff)return hlPH()>=(R.tier===2?5:3);return false}/* lower than where you stand: never drawn over you *//* how far above you a bridge is, in tiles */
function hlChAt(x,y){return!!HLCH&&x>=HLCH.x0&&x<HLCH.x1&&y>=HLCH.t[x]&&y<=HLCH.b[x]}
// ---- a chasm (Dec 15): the region's signature, a deep cut full of toxic mist, crossed by a drawbridge. Rows y0..y1 across the whole
// layout; the bridge is bx..bx+1. Drawn flat at its first row: black depth, the far wall falling away into it, a lip on the near side.
function gChasmArt(R){if(R.cart)return R.cart;const W0=R.w*16,H0=R.d*16+12,ox=R.x*16,oy=R.y*16,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const WD=[[24,18,14],[36,24,18],[63,43,35],[81,57,45],[103,75,59]],VOID=[4,4,5],put=(x,y,C)=>{if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255};
  for(let px=0;px<W0;px++){const gx=ox+px,tx=Math.floor(gx/16),t=HLCH.t[tx],b=HLCH.b[tx];if(t===undefined)continue;
    const top=(t-R.y)*16+Math.round((gVN(gx/9,5,63)-.5)*6),bot=(b+1-R.y)*16-2-Math.round(gVN(gx/8,3,45)*4);
    for(let py=Math.max(0,top);py<bot;py++)put(px,py,VOID);
    // the far wall: a deep face falling from the far lip, banded like the caps, sinking through a dither into the black
    if(!hlRockAt(tx,t-1)){const fh=Math.round((bot-top)*.62+gVN(gx/5,0,41)*10);for(let py=0;py<fh;py++){const f=py/fh,v=gVN(gx/4,py/14,43),fl=Math.sin(gx*.9+gVN(gx/13,0,44)*6)>.55;let k=py<2?3:fl?0:v>.5?1:0;if(py>=2&&py<4)k=0;if(f>.3&&((gx+py)&1))continue;if(f>.55&&((gx>>1)+py)%3)continue;if(f>.75)continue;/* dark and falling away fast: a drop, not another cliff */put(px,top+py,py===0?CRG_K:HL_R[k])}}
    // the near lip: the ground's pale edge, a black line under it and roots and drips hanging into the dark
    for(let py=bot;py<bot+3;py++)put(px,py,py===bot?HL_R[3]:py===bot+1?HL_R[2]:CRG_K);put(px,bot-1,CRG_K);
    if(gVN(gx/2.3,7,46)>.72){const L=3+Math.round(gVN(gx/3,8,47)*7);for(let k=1;k<=L;k++)put(px,bot-1-k,k===L?CRG_K:HL_R[0])}}
  // the drawbridge: planks across, a seam between each, ropes down both sides, two posts at the far end where it hinges
  const bx=(R.bx-R.x)*16,bt=(HLCH.t[R.bx]-R.y)*16-6,bb=(HLCH.b[R.bx]+1-R.y)*16+2;for(let py=bt+4;py<bb;py++){const sm=(py-4)%5===4;for(let px=bx+2;px<bx+30;px++){const r=(py-4)%5,w=px===bx+2||px===bx+29?CRG_K:sm?CRG_K:r===0?WD[4]:r===3?WD[2]:WD[3];put(px,py,w)}put(bx+4,py,WD[1]);put(bx+27,py,WD[1])}
  for(const qx of[bx,bx+29])for(let py=bt;py<bt+9;py++)for(let px=qx;px<qx+3;px++)put(px,py,px===qx||py===bt||px===qx+2?CRG_K:WD[2]);
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:R.d*8,hz:1}}
function hlRockAt(tx,ty,t){const M=HLM;if(!M)return 0;const i=tx-M.ox,j=ty-M.oy;return i>=0&&j>=0&&i<M.w&&j<M.h?(t===2?M.m2:M.m)[i+j*M.w]:0}
let HLT=null,HLSP=[],HLTRL=null;
// distance in px from a tier's edge (tile field, read between tile centres)
function hlEdgeD(gx,gy,t){const M=HLM,D=t===2?M.d2:M.d1;if(!D)return 99;const fx=gx/16-.5-M.ox,fy=gy/16-.5-M.oy,i=Math.floor(fx),j=Math.floor(fy),a=fx-i,b=fy-j,v=(x,y)=>x<0||y<0||x>=M.w||y>=M.h?0:D[x+y*M.w];
  return((v(i,j)*(1-a)+v(i+1,j)*a)*(1-b)+(v(i,j+1)*(1-a)+v(i+1,j+1)*a)*b)*16-8}
// round a tier's mask: a signed distance (in tiles, + inside) blurred twice, kept for the art to trace its edge between tile centres, and the
// mask redrawn from it (notches and single steps go)
// round a mask's corners: opened then closed by a disc (outside the area counts as empty), so no corner is sharper than the disc
function hlMorph(m,w,h,r,grow){const o=[];for(let b=-Math.ceil(r);b<=Math.ceil(r);b++)for(let a=-Math.ceil(r);a<=Math.ceil(r);a++)if(a*a+b*b<=r*r+.01)o.push([a,b]);const n=new Uint8Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let v=grow?0:1;for(const[a,b]of o){const x=i+a,y=j+b,c=x<0||y<0||x>=w||y>=h?0:m[x+y*w];if(grow&&c){v=1;break}if(!grow&&!c){v=0;break}}n[i+j*w]=v}return n}
function hlRound(m,w,h,r){let t=hlMorph(hlMorph(m,w,h,r,0),w,h,r,1);t=hlMorph(hlMorph(t,w,h,r,1),w,h,r,0);m.set(t)}
function hlSmooth(m,w,h,key){hlRound(m,w,h,HLM.rr||3);const din=hlDist(m,w,h),inv=new Uint8Array(w*h);for(let q=0;q<w*h;q++)inv[q]=m[q]?0:1;const dout=hlDist(inv,w,h);let S=new Float32Array(w*h);for(let q=0;q<w*h;q++)S[q]=m[q]?Math.min(din[q],6)-.5:-(Math.min(dout[q],6)-.5);
  for(let it=0;it<2;it++){const T=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=0,n=0;for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const x=i+c,y=j+b;if(x<0||y<0||x>=w||y>=h)continue;a+=S[x+y*w];n++}T[i+j*w]=a/n}S=T}
  for(let q=0;q<w*h;q++)m[q]=S[q]>0?1:0;HLM[key]=S}
function hlSAt(gx,gy,t){const M=HLM,S=t===2?M.s2:M.s1;if(!S)return-1;const fx=gx/16-.5-M.ox,fy=gy/16-.5-M.oy,i=Math.floor(fx),j=Math.floor(fy),a=fx-i,b=fy-j,v=(x,y)=>x<0||y<0||x>=M.w||y>=M.h?-3:S[x+y*M.w];
  return(v(i,j)*(1-a)+v(i+1,j)*a)*(1-b)+(v(i,j+1)*(1-a)+v(i+1,j+1)*a)*b}
function hlDist(m,w,h){const D=new Float32Array(w*h).fill(1e9),q=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=i+j*w;if(!m[k]){D[k]=0;q.push(k)}else if(i===0||j===0||i===w-1||j===h-1){D[k]=1;q.push(k)}}
  for(let pass=0;pass<2;pass++)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=i+j*w;if(!m[k])continue;let best=D[k];for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=i+a,y=j+b;if(x<0||y<0||x>=w||y>=h)continue;best=Math.min(best,D[x+y*w]+(a&&b?1.41:1))}D[k]=best}
  for(let j=h-1;j>=0;j--)for(let i=w-1;i>=0;i--){const k=i+j*w;if(!m[k])continue;let best=D[k];for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=i+a,y=j+b;if(x<0||y<0||x>=w||y>=h)continue;best=Math.min(best,D[x+y*w]+(a&&b?1.41:1))}D[k]=best}return D}
// a cliff wall's lumps: the face cut into rounded boulders (cells round jittered seeds, wider than tall), each black, with a lit edge on its upper
// left side (3 = the stroke, 1 = a dither behind it) and a black crease between lumps. Returns -1 for black.
function hlLump(gx,gy){const CX=24,CY=13,hs=(a,b,s)=>{const v=Math.sin(a*12.9898+b*78.233+s*3.1)*43758.5453;return v-Math.floor(v)},cx=Math.floor(gx/CX),cy=Math.floor(gy/CY);let d1=1e9,d2=1e9,sx1=0,sy1=0;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const i=cx+a,j=cy+b,sx=(i+.05+hs(i,j,1)*.9+(j&1)*.5)*CX,sy=(j+.1+hs(i,j,2)*.8)*CY,d=Math.hypot((gx-sx)/CX,(gy-sy)/CY)*10;if(d<d1){d2=d1;d1=d;sx1=sx;sy1=sy}else if(d<d2)d2=d}
  const e=d2-d1,up=(gy-sy1)/CY*1.3+(gx-sx1)/CX*.6/* toward the upper left: negative */;
  if(e<.9)return -1;/* the crease */if(up<-.25&&e<2.2)return 3;/* the lit stroke over the lump's top */if(up>.3&&e<2)return 0;/* its shadowed underside */
  return up<-.05?2:up<.3?1:((gx+gy)&1?0:1)/* the lump's body: lit, in colour (the faces carry the colour; the tops stay dark) */}
// a cliff face in the forest ledges' rock (ldgArt), in the highlands' pink: blocks split by vertical joints, each with its strata stepped a little off
// its neighbour's; every band's top juts out and catches the light, the body darkening down to a shadow line under the next band
function hlStrata(gx,gy,ln){const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(s||0)*3.7)*43758.5453;return v-Math.floor(v)},b=Math.floor((gx+Math.floor(hs(Math.floor(gx/40),1,3)*10))/18),B0=b*18-Math.floor(hs(Math.floor(gx/40),1,3)*10),off=Math.floor(hs(b,2,11)*6),bh=4.5+hs(b,3,11)*3,jt=hs(b,5,12)<.6;
  const r=gy-ln,yy=r+off+(gx-B0)*.14*(hs(b,4,11)-.5)+gVN(gx*.07,gy*.05,2)*4+gVN(gx*.2,gy*.3,7)*1.4,bi=Math.floor(yy/bh),bp=yy/bh-bi;
  let v=bp<.16?.66:bp<.3?.48:bp>.86?.14:.36-(bp-.3)*.25;v+=(gVN(gx*.3,gy*.3,9)-.5)*.16;if(gVN(gx*.15,gy*.1,14)>.72)v-=.08;
  if(jt&&hs(b,bi,13)<.7){if(gx===B0)v=.05;else if(gx===B0+1)v+=.1}/* the joint: a dark split, the block's west edge catching light */
  return v<.1?-1:v<.25?0:v<.42?1:v<.58?2:3}
function gCliffArt(R){if(R.cart)return R.cart;const x=R.x,y0=R.y,y1=R.sy1??R.y+R.d-1/* the run's foot (a piece may be only an upper slice of it) */,h=R.h,W0=16,H0=R.d*16,ox=x*16,oy=y0*16;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int8Array(W0*H0).fill(-1);
  const hsG=(a,b,s)=>{const v=Math.sin(a*12.9898+b*78.233+s*3.1)*43758.5453;return v-Math.floor(v)};
  const tr=R.tier||1,rockT=(gx,gy,t)=>hlSAt(gx,gy,t)+(gVN(gx/10,gy/10,3+t)-.5)*.35>0/* the edge traced smooth between tile centres, a slight wander */,rock=(gx,gy)=>rockT(gx,gy,tr);
  const FY=[];for(let px=0;px<W0;px++){let gy=(y1+1)*16-1;while(gy>(y1-h)*16&&!rock(ox+px,gy))gy--;FY[px]=gy+1}/* where the face meets the ground, column by column */
  const ft=gx=>FY[Math.max(0,Math.min(W0-1,gx-ox))]-h*16+Math.round(gVN(gx/7,y1,5)*4);/* where the top meets the face: a lip that wanders */
  for(let py=0;py<H0;py++)for(let px=0;px<W0;px++){const gx=ox+px,gy=oy+py,q=px+py*W0;if(!rock(gx,gy))continue;
    
    const bot=FY[px]-gy/* px up from the foot */;
    if(tr===1&&gy<ft(gx)-1&&hlRockAt(gx>>4,gy>>4,2)&&rockT(gx,gy,2))continue;/* under the upper tier: its own piece draws it */
    if(tr===1&&bot<=7&&!(HLT&&HLT.hs&&(HLT.hs[(gx>>4)+((FY[px]+8)>>4)*W]||HLT.hs[(gx>>4)+((FY[px]+24)>>4)*W]))){T[q]=bot<=3||((gx+gy)&1)?-4:0;continue}/* the foot sinks into the dark ground (not where the steps come out of it: there the rock runs on into them) *//* the foot sinks into the dark ground */
    if(tr===2&&bot<=2){T[q]=0;continue}/* the upper tier stands on the lower one's top */
    if(gy<ft(gx)-1){/* the cap: growth bands following its rim, a pale rim, darker toward the middle */const d=hlEdgeD(gx,gy,tr)+(gVN(gx/11,gy/11,17)-.5)*5;const r=Math.sin(gx*12.9898+gy*78.233)*43758.5453%1;if(d<2.2)T[q]=3;else if(d<3.6)T[q]=2;else if(d<5)T[q]=(gx+gy)&1?1:-4;else T[q]=Math.abs(r)<.035?1:Math.abs(r)<.045?2:-4/* the top: dark like the forest's ledge tops, a lit lip at its edge and only a scatter of grit to suggest it */}
    else if(gy<=ft(gx)+2)T[q]=3;/* the rim's edge */
    else if(gy<=ft(gx)+4)T[q]=2;/* the cap's thickness */
    else{/* the wall: black rock in chunky lumps, each picked out only by a lit stroke along its top and left edge (NES style), fading toward the foot */const f=(gy-ft(gx)-5)/Math.max(6,FY[px]-ft(gx)-5),L=hlStrata(gx,gy,ft(gx));T[q]=L<0?-4:f>.78&&L<2?((gx+gy)&1?-4:0):L}}
  // drips hanging off the rim: a thin run of the cap's own stuff with a drop at its end
  for(let px=0;px<W0;px++){const gx=ox+px;if(hsG(gx,y1,31)<.86||!rock(gx,(y1+1)*16-h*16+2))continue;const L=5+Math.floor(hsG(gx,y1,32)*Math.min(20,h*16-10)),y=ft(gx)+3;for(let k=0;k<L;k++){const ly=y+k-oy;if(ly<0||ly>=H0)continue;const q=px+ly*W0;if(T[q]===-1)continue;T[q]=k===L-1?3:2}}
  // the outline: on the true edges of the mass (north and the open sides), never at its foot
  hlSpurCut(T,W0,H0,ox,oy);/* where a spur comes out of the face, the face gives way to it */const T0=T.slice();for(let py=0;py<H0;py++)for(let px=0;px<W0;px++){const q=px+py*W0;if(T0[q]<0||T0[q]===-4)continue;const gx=ox+px,gy=oy+py;if(hlSpurOwn(gx-1,gy)||hlSpurOwn(gx+1,gy)||hlSpurOwn(gx,gy-1)){T[q]=-2;continue}/* a dark line where the face meets a spur */if(FY[px]-gy<=9)continue;
    if(!rock(gx-1,gy)||!rock(gx+1,gy)||!rock(gx,gy-1))T[q]=-2}
  // the torch's rim: down the face's open side only
  const side=d=>{const s=document.createElement('canvas');s.width=W0;s.height=H0;const sg=s.getContext('2d'),sd=sg.createImageData(W0,H0),SD=sd.data;for(let py=0;py<H0;py++)for(let px=0;px<W0;px++){const q=px+py*W0,gx=ox+px,gy=oy+py;if(T[q]<0||T[q]>=10||gy<ft(gx)+2||FY[px]-gy<=9)continue;if(rock(gx+d,gy)&&rock(gx+2*d,gy))continue;SD[q*4]=208;SD[q*4+1]=106;SD[q*4+2]=80;SD[q*4+3]=255}sg.putImageData(sd,0,0);return s};
  for(let q=0;q<W0*H0;q++){if(T[q]===-1)continue;const C=T[q]===-2?CRG_K:T[q]<0?[4,4,5]:T[q]>=10?CRG_LCH[Math.min(CRG_LCH.length-1,T[q]-10)]:HL_R[Math.min(3,T[q])];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  const rimC=document.createElement('canvas');rimC.width=W0;rimC.height=H0;{const rg=rimC.getContext('2d'),rd=rg.createImageData(W0,H0),RD=rd.data,C=[78,30,62];let any=0;
    for(let py=0;py<H0;py++)for(let px=0;px<W0;px++){const q=px+py*W0;if(T[q]===-1)continue;const gx=ox+px,gy=oy+py;if(!(gy<ft(gx)+2))continue;
      const edge=!rock(gx-1,gy)||!rock(gx+1,gy)||!rock(gx,gy-1)||gy>=ft(gx)-1||(tr===1&&hlRockAt((gx+1)>>4,gy>>4,2)!==hlRockAt(gx>>4,gy>>4,2)&&false);if(!edge)continue;RD[q*4]=C[0];RD[q*4+1]=C[1];RD[q*4+2]=C[2];RD[q*4+3]=255;any=1}
    rg.putImageData(rd,0,0);if(!any)rimC.width=0}/* the edge of the high ground, traced all the way round: seen even out of the torchlight, so you always know where a plateau begins and ends */
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:H0/2,hz:h*16,blk:hlBlack(T,W0,H0),eL:side(-1),eR:side(1),rim:rimC.width?rimC:null}}
// where a way up comes out of the face its ledges are drawn over the face: none of the face's black is kept there (it would blot them out)
function hlOffSteps(T,W0,H0,ox,oy){const hs=HLT&&HLT.hs;if(!hs)return T;let U=null;for(let py=0;py<H0;py++)for(let px=0;px<W0;px++){const ty=(oy+py)>>4;if(!(hs[((ox+px-5)>>4)+ty*W]||hs[((ox+px)>>4)+ty*W]||hs[((ox+px+5)>>4)+ty*W]||hs[((ox+px)>>4)+((oy+py+5)>>4)*W]))continue;const q=px+py*W0;if(T[q]<-1){U=U||T.slice();U[q]=0}}return U||T}
// the layout as cliffs: every rock column split into its runs of rows, each a piece; the face height from a slow noise (2-4 tiles), never more
// than the run leaves for a top
function hlCliffs(cx,cy,near,ext){const w=ext[0]*2+1,h=ext[1]+(ext[2]??ext[1])+1,m=new Uint8Array(w*h),LY=HLLAY?hlLayMask(HLLAY.t1,w,h,81):null;for(let j=0;j<h;j++)for(let i=0;i<w;i++)m[i+j*w]=(LY?!LY[i+j*w]:near(i-ext[0],j-ext[1]))||hlChAt(cx-ext[0]+i,cy-ext[1]+j)?0:1;
  if(!HLLAY)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dB=Math.min(i,j,w-1-i,h-1-j),mg=1+gVN((cx+i)/6,(cy+j)/6,71)*5;if(dB<mg)m[i+j*w]=0}/* the area's own border never shows as a straight edge: the rock frays off it */
  const rn=gRng(91),cols=[];HLM={m,w,h,ox:cx-ext[0],oy:cy-ext[1],cols,rr:HLLAY?HLLAY.rr:3};
  for(let q=0;q<46;q++){const i=Math.floor(rn()*w),j=Math.floor(rn()*h);if(!m[i+j*w])continue;for(const C of hlColonies(rn,(HLM.ox+i)*16+8,(HLM.oy+j)*16+8,2+Math.floor(rn()*3),7))void C}/* lichen off for now */
  // the upper tier: rock at least 4 tiles in from every edge of the lower one
  hlSmooth(m,w,h,'s1');/* rounded: no stair-stepped corners */if(HLCH)for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(hlChAt(cx-ext[0]+i,cy-ext[1]+j)){m[i+j*w]=0;HLM.s1[i+j*w]=-1}
  const m2=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!m[i+j*w])continue;let ok=1;for(let b=-3;b<=3&&ok;b++)for(let a=-3;a<=3;a++){if(a*a+b*b>10.5)continue;const x=i+a,y=j+b;if(x<0||y<0||x>=w||y>=h||!m[x+y*w]){ok=0;break}}m2[i+j*w]=ok}/* a disc in from the edge, so its corners come out round */if(HLLAY){const L2=hlLayMask(HLLAY.t2,w,h,83);for(let q=0;q<w*h;q++)m2[q]=L2[q]&&m[q]?1:0}
  HLM.m2=m2;hlSmooth(m2,w,h,'s2');HLM.d1=hlDist(m,w,h);HLM.d2=hlDist(m2,w,h);const TH=[0,3,2],EB=[0,0,3]/* face height and the ground each tier stands on */,E0=new Uint8Array(N),F=new Uint8Array(N),FH=new Uint8Array(N),RP=new Uint8Array(N),out=[],runs=[];
  for(const t of[1,2]){const M=t===2?m2:m;for(let i=0;i<w;i++){let j=0;while(j<h){if(!M[i+j*w]){j++;continue}let e=j;while(e<h&&M[i+e*w])e++;const x=HLM.ox+i,ya=HLM.oy+j,yb=HLM.oy+e-1,hh=Math.min(TH[t],yb-ya+1);
      for(let y=ya;y<=yb;y++){const k=x+y*W;if(y>yb-hh){F[k]=y-(yb-hh);FH[k]=hh;E0[k]=EB[t]}else{E0[k]=EB[t]+TH[t];F[k]=0}}
      runs.push({t,x,ya,yb,hh});j=e}}}
  // ways up: a pair of columns whose face stands on open ground (or on the lower tier's top), a couple to each stretch of face
  const lab=new Int32Array(w*h).fill(-1);for(const t of[1,2]){const M=t===2?m2:m;let id=t*1000;for(let q=0;q<w*h;q++){if(!M[q]||lab[q]>=0&&t===1)continue;if(t===2&&lab[q]>=2000)continue;const st=[q];lab[q]=id;while(st.length){const c=st.pop(),ci=c%w,cj=(c/w)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=ci+a,y=cj+b;if(x<0||y<0||x>=w||y>=h)continue;const n=x+y*w;if(M[n]&&(t===1?lab[n]<0:lab[n]<2000)){lab[n]=id;st.push(n)}}}id++}}
  const byX=new Map();for(const r of runs)byX.set(r.t+':'+r.x+':'+r.yb,r);const foot=(r)=>{const k=r.x+(r.yb+1)*W;return r.t===1?!hlRockAt(r.x,r.yb+1)&&!solid[k]&&!hlChAt(r.x,r.yb+1)&&r.yb+1<HLM.oy+h:E0[k]===3&&!F[k]};
  const front=r=>{for(let y=r.yb+1;y<=r.yb+TH[r.t]-1;y++){const k=r.x+y*W;if(r.t===1?(hlRockAt(r.x,y)||solid[k]||hlChAt(r.x,y)||y>=HLM.oy+h):(E0[k]!==3||F[k]))return 0}return 1}/* the lower steps stand out in front of the face */;
  const cand=new Map();for(const r of runs){if(r.hh!==TH[r.t]||r.yb-r.ya+1<r.hh+2||!foot(r)||!front(r))continue;const n=byX.get(r.t+':'+(r.x+1)+':'+r.yb);if(!n||n.hh!==TH[n.t]||n.yb-n.ya+1<n.hh+2||!foot(n)||!front(n))continue;const L=lab[(r.x-HLM.ox)+(r.yb-HLM.oy)*w];if(!cand.has(L))cand.set(L,[]);cand.get(L).push([r,n])}
  const rr=gRng(57),HS=new Uint8Array(N),steps=[];HLSP=[];HLTRL=new Uint8Array(N);for(const[L,C]of cand){let got=[],placed=0;for(let tr=0;tr<40&&got.length<2;tr++){const c=C[Math.floor(rr()*C.length)];if(got.some(g=>Math.abs(g[0].x-c[0].x)<10))continue;got.push(c)}if(!window.HLLOBE)got=C.map(c=>[rr(),c]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);/* trails: try every place on the face till two fit */for(const[a,b]of got){a.ramp=b.ramp=1;const top=(EB[a.t]+TH[a.t])*2,n=TH[a.t]*2,y0=a.yb-a.hh,gl=EB[a.t]*2,ya=y0+1,yz=y0+n;if(!window.HLLOBE){/* a trail cut along the face: one sloping ledge from the ground at one end to the top at the other, walked without a hop */
          if(placed===0&&!a._sr){a._sr=1;const lr=C._sr??(C._sr=rr()<.7?hlSideRamp(L,a.t,top,gl,EB[a.t],lab,w,h,rr,HS,F,E0,solid):null);if(lr&&!lr._in){lr._in=1;placed++;HLSP.push(lr);hlSlices(lr,steps)}}/* some plateaus get a ramp up one side as well: the ways up come at it from different directions */
          if(placed>=2)continue;const tr=hlTrail(a,top,gl,TH[a.t],EB[a.t],byX,rr,HS,F,E0,solid,w);if(tr){placed++;HLSP.push(tr);hlSlices(tr,steps)}continue}
        // the way up is a spur of the cliff itself: a lobe of rock slumped out of the face, its surface falling away in natural terraces (the
        // contours of a slope, not steps), each half a tile below the last; you pick your way up along it
        const valid=(x,y)=>{const k=x+y*W;if(HS[k]||x<HLM.ox+1||x>=HLM.ox+w-1)return 0;if(y<=a.yb)return F[k]>0&&E0[k]===EB[a.t]&&!solid[k];return !F[k]&&!solid[k]&&(a.t===2||!hlRockAt(x,y))&&!hlChAt(x,y)&&E0[k]===EB[a.t]};
        let SP=null;for(let tr=0;tr<24&&!SP;tr++){const dir=rr()<.5?-1:1,kr=.55+rr()*.35,ku=.35+rr()*.35,rx=3.5+rr()*2.5,xc=a.x+.5+dir*(rr()*1.5),sd=Math.floor(rr()*999),x0=Math.floor(xc-rx-1),x1=Math.ceil(xc+rx+1),TW=x1-x0+1,TH2=yz-ya+1;
          const xa=xc-dir*rx*.35,sx=1.3+ku*1.4,f=(gx,gy)=>{const tx=gx/16-.5,ty=gy/16-.5,dx=(tx-xa)/sx,dy=(ty-ya+.6)/(.95+kr*.2),d=Math.hypot(dx,dy)+.75*Math.sin(Math.atan2(dy,dx*dir)*2.2+sd)*Math.min(1,Math.hypot(dx,dy)/2);/* the contours twist round: straight down the middle the drops come too close to climb */return top-.3-d*1.12+(gVN(gx/40,gy/40,sd)-.5)*1.1+(gVN(gx/9,gy/9,sd+1)-.5)*.12};/* a fan slumped from one point of the lip: its terraces are curved contours round it, pushed about by a slow wobble */
          const lvAt=(gx,gy)=>Math.max(gl+2,Math.min(top-2,2*Math.round(f(gx,gy)/2)));/* terraces a whole tile apart: few, tall, easy to read */
          const inT=new Uint8Array(TW*TH2),und=[];let cnt=0;for(let y=ya;y<=yz;y++)for(let x=x0;x<=x1;x++){if(((x+.5-xc)/(rx+.8))**2+((y+.5-ya)/(TH2+.2))**2>1||!valid(x,y))continue;/* a rounded lobe hanging off the face */const v=f(x*16+8,y*16+8);if(v<gl+1||v>top-1)continue;inT[(x-x0)+(y-ya)*TW]=1;cnt++}
          for(let pass=0;pass<12;pass++){let ch=0;for(let y=ya;y<=yz;y++)for(let x=x0;x<=x1;x++){const i=(x-x0)+(y-ya)*TW;if(!inT[i])continue;const south=y<yz&&inT[i+TW];if(!south&&lvAt(x*16+8,y*16+8)-gl>2){inT[i]=0;cnt--;ch=1}}if(!ch)break}/* its open edges stand low: no tall drop off a side of it */
          if(cnt<6)continue;for(let y=ya;y<=yz;y++)for(let x=x0;x<=x1;x++)if(inT[(x-x0)+(y-ya)*TW]){const k=x+y*W;und.push([k,F[k],E0[k]]);const lv=lvAt(x*16+8,y*16+8);HS[k]=lv;F[k]=0;E0[k]=Math.round(lv/2)}
          // it must lead from the ground at its foot to the top: walk it as the player would, one half tile at a time
          const lvk=k=>HS[k]||E0[k]*2,wk=k=>!solid[k]&&!(F[k]&&!HS[k])&&!hlChAt(k%W,(k/W)|0)&&(HS[k]||k%W>=x0-2&&k%W<=x1+2&&Math.floor(k/W)>=y0-1&&Math.floor(k/W)<=yz+2);
          const gk=k=>!HS[k]&&E0[k]===EB[a.t]&&!F[k]&&!solid[k]&&!hlChAt(k%W,(k/W)|0),open=k=>{if(!gk(k))return 0;const S2=new Set([k]),Q=[k];while(Q.length&&S2.size<80){const c=Q.pop();for(const o of[1,-1,W,-W]){const nk=c+o;if(!S2.has(nk)&&gk(nk)){S2.add(nk);Q.push(nk)}}}return S2.size>=80}/* its foot opens onto the paths, not a pocket */;const st=[];for(let x=x0-1;x<=x1+1;x++)for(let y=ya;y<=yz+1;y++){const k=x+y*W;if(open(k)&&[1,-1,W,-W].some(o=>HS[k+o]))st.push(k)}
          const seen=new Set(st),q=st.slice();let ok=0,reach=new Set();while(q.length){const c=q.shift();if(HS[c])reach.add(c);if(!HS[c]&&lvk(c)===top){ok=1}for(const o of[1,-1,W,-W]){const nk=c+o;if(seen.has(nk)||!wk(nk))continue;const hs=HS[c]||HS[nk];if(hs?Math.abs(lvk(nk)-lvk(c))>2:lvk(nk)!==lvk(c))continue;if(!hs&&!HS[nk]&&lvk(c)===top)continue;seen.add(nk);q.push(nk)}}
          if(!ok||reach.size<cnt*.7){for(const[k,ff,e]of und){HS[k]=0;F[k]=ff;E0[k]=e}continue}
          SP={x0,x1,ya,yz,top,gl,lvAt,inT,TW,fl:(y0+1)*16,sd,tiles:cnt}}
        if(!SP)continue;HLSP.push(SP);for(let y=SP.ya-1;y<=SP.yz+1;y++)steps.push({x:SP.x0,y,w:SP.x1-SP.x0+1,d:1,crag:1,hl:1,step:1,flat:1,lv:0,sb:y,sd:9+y,spur:SP})}}/* drawn a row at a time: you stand on a terrace in front of the ones above it, behind the ones below */
  /* half-tile steps: you hop up and down them one at a time, a stair of little shelves up the face */
  steps.sort((p,q)=>p.lv-q.lv);
  // the pieces: the face as one piece standing on its foot, the top laid flat in short slices (drawn row by row: one far below the view would not be)
  for(const r of runs){const{x,ya,yb,hh,t}=r;out.push({x,y:yb-hh+1,w:1,d:hh,sy1:yb,crag:1,hl:1,cliff:1,h:hh,tier:t,ramp:r.ramp,sd:7});let b=yb-hh;while(b>=ya){const a0=Math.max(ya,b-3);out.push({x,y:a0,w:1,d:b-a0+1,sy1:yb,crag:1,hl:1,cliff:1,flat:1,h:hh,tier:t,sd:7});b=a0-1}}
  // drawbridges: two rows of open ground between two lower-tier tops, 2-8 tiles across, over the paths
  const E1=E0.slice(),br=new Uint8Array(N),top=k=>E0[k]===3&&!F[k],gnd=k=>E0[k]===0&&!F[k]&&!solid[k]&&!hlChAt(k%W,Math.floor(k/W)),bridges=[];
  for(let y=HLM.oy+1;y<HLM.oy+h-2;y++)for(let x=HLM.ox;x<HLM.ox+w-3;x++){if(!top(x+y*W))continue;let g=1;while(g<16&&gnd(x+g+y*W)&&!F[x+g+(y+1)*W])g++;g--;if(g<3||g>14||!top(x+g+1+y*W))continue;{let ok=1;for(let b=-1;b<=2&&ok;b++)if(!top(x+(y+b)*W)||!top(x+g+1+(y+b)*W))ok=0;if(!ok)continue}/* each end joins a plateau's side: cap above and below it, never off a corner *//* two tiles wide, 3-14 across */
    if(bridges.length>=9||bridges.some(B=>Math.abs(B.y-y)<6&&Math.abs(B.x-x)<16))continue;bridges.push({x:x+1,y,w:g,d:2,crag:1,hl:1,bridge:1,lv:1,sd:5});for(let b=0;b<2;b++)for(let a=1;a<=g;a++){br[x+a+(y+b)*W]=1;E1[x+a+(y+b)*W]=3}}
  // the high bridges: cap to cap on the upper tier, over the low tops, the paths and the low bridges (one can cross another)
  const E2=E0.slice(),top2=k=>E0[k]===5&&!F[k],gap2=k=>!top2(k)&&!F[k]&&!F[k+W]&&!solid[k]&&!hlChAt(k%W,Math.floor(k/W))&&!HS[k];let n2=0;
  for(let y=HLM.oy+1;y<HLM.oy+h-2;y++)for(let x=HLM.ox;x<HLM.ox+w-3;x++){if(!top2(x+y*W)||!top2(x+(y+1)*W))continue;let g=1;while(g<20&&gap2(x+g+y*W)&&gap2(x+g+(y+1)*W))g++;g--;if(g<3||g>18||!top2(x+g+1+y*W)||!top2(x+g+1+(y+1)*W))continue;{let ok=1;for(let b=-1;b<=2&&ok;b++)if(!top2(x+(y+b)*W)||!top2(x+g+1+(y+b)*W))ok=0;if(!ok)continue}
    if(n2>=5||bridges.some(B=>B.lv===2&&Math.abs(B.y-y)<5&&Math.abs(B.x-x)<14))continue;n2++;bridges.push({x:x+1,y,w:g,d:2,crag:1,hl:1,bridge:1,lv:2,sd:6+n2});for(let b=0;b<2;b++)for(let a=1;a<=g;a++){br[x+a+(y+b)*W]|=2;E2[x+a+(y+b)*W]=5}}
  const F2=F.slice();if(HLLAY)for(const L of HLLAY.ns){const x=HLM.ox+L.x,T=L.lv===2?k=>E0[k]===5&&!F[k]:k=>E0[k]===3&&!F[k],tp=y=>T(x+y*W)&&T(x+1+y*W);let y=HLM.oy+L.y;while(y>HLM.oy&&!tp(y))y--;let e=y+1;while(e<HLM.oy+h&&!tp(e))e++;y++;if(y<HLM.oy+L.y-6||e-y>26||e>=HLM.oy+h)continue;const R={x,y,w:2,d:e-y,ns:1,lv:L.lv,crag:1,hl:1,bridge:1,sd:40+x};bridges.push(R);const EL=L.lv===2?E2:E1,hv=L.lv*2+1;for(let b=0;b<R.d;b++)for(let a=0;a<2;a++){const k=x+a+(y+b)*W;br[k]|=L.lv;EL[k]=hv;if(L.lv===2)F2[k]=0}}/* the long bridges north-south, over whatever lies under them */
  for(const B of bridges)out.push(B);
  for(const S of steps)out.push(S);
  HLT={E0,E1,E2,F,F2,br,hi:0,bridges,hs:HS,trl:HLTRL};LDG={E:E0,F,FH,RP,runs:[],ramps:[]};return out}
// which ground the player is on: up on a top (or a bridge he walked onto from one) or down on the paths, where the bridges pass overhead
// on the steps you stand out in front of the faces either side of them: those go down under you
function hlBeside(R){if(!R.cliff||R.flat||!HLT||!HLT.hs||!P)return false;const pk=Math.floor(P.x)+Math.floor(P.y)*W;return!!HLT.hs[pk]&&Math.abs(R.x+.5-P.x)<2.6&&R.y<=P.y+1.5&&R.y+R.d>=P.y-3}
function hlLv(k){return HLT.hs[k]||(HLT.hi&&(HLT.br[k]>>(HLT.hi-1)&1)?HLT.hi*4+2:LDG.E[k]*2)}/* height in half tiles */
function hlTier(a,b){if(!HLT||!LDG||LDG.F!==HLT.F&&LDG.F!==HLT.F2)return;hlBrKeep();if(b!==undefined&&a!==b&&!P.drop&&(HLT.hs[a]||HLT.hs[b])&&Math.abs(hlLv(a)-hlLv(b))<=2&&!(HLT.trl&&(HLT.trl[a]||HLT.trl[b]))){P.hop=Math.max(P.hop||0,.17);sfx('step')}/* a hop up or down a half-tile step */if(!(HLT.hi&&(HLT.br[a]>>(HLT.hi-1)&1)))HLT.hi=HLT.E0[a]>=5?2:HLT.E0[a]>=3?1:0;LDG.E=[HLT.E0,HLT.E1,HLT.E2][HLT.hi];LDG.F=HLT.hi===2?HLT.F2:HLT.F}
// a half-tile step: a little shelf of the cap's stuff, its pale rim to the front and a half-tile riser of gills under it
// a trail up a cliff: a run of straight face (the same foot, full height) at least 8 columns long; the path climbs it diagonally, a dark ledge
// across the wall from the ground at one end to the cap's lip at the other. On the grid it is a chain of face tiles, a half level apart along it,
// overlapping a column where it steps up a row, so you walk it like a slope (no hops)
function hlTrail(a,top,gl,th,eb,byX,rr,HS,F,E0,solid,w){const hh=a.hh;if(hh!==th)return null;
  const colAt=(x,yp)=>{for(const d of[0,-1,1]){const yb=yp+d,r=byX.get(a.t+':'+x+':'+yb);if(!r||r.hh!==th||r.yb-r.ya+1<th+1)continue;let ok=1;for(let y=yb-hh+1;y<=yb;y++){const k=x+y*W;if(HS[k]||!F[k]||solid[k])ok=0}if(ok)return yb}return null};/* the face's foot here, following the plateau's curve a row at a time */
  const opts=[];for(const dir of rr()<.5?[1,-1]:[-1,1]){let sx=a.x,syb=a.yb;for(let k=0;k<24;k++){const yb=colAt(sx-dir,syb);if(yb===null)break;sx-=dir;syb=yb}/* it starts where the face ends, so its foot opens onto the ground */const ybs=[];let yp=syb;while(ybs.length<12){const yb=colAt(sx+dir*ybs.length,yp);if(yb===null)break;ybs.push(yb);yp=yb}if(ybs.length>=(th===2?4:6))opts.push([dir,ybs.slice(0,Math.min(ybs.length,8+Math.floor(rr()*3))),sx])}
  for(const[dir,ybs,sx]of opts){const n=ybs.length,xs=ybs.map((_,i)=>sx+dir*i),x0=Math.min(...xs),x1=Math.max(...xs),ybOf=x=>ybs[Math.abs(x-sx)],foot=sx;
    const fk=foot+(ybOf(foot)+1)*W;if(F[fk]||solid[fk]||HS[fk]||E0[fk]!==eb||hlChAt(foot,ybOf(foot)+1))continue;
    const BT=26,L=n*16,EXT=.18,ybC=gx=>{const f=gx/16-.5,i=Math.floor(f),u=f-i,c=x=>ybOf(Math.max(x0,Math.min(x1,x)));return c(i)*(1-u)+c(i+1)*u},ybS=gx=>{let a=0;for(let k=-4;k<=4;k++)a+=ybC(gx+k*10);return a/9}/* the face's foot, smoothed: the path follows the plateau's curve without kinks */,
      vAt=gx=>Math.max(0,Math.min(1,((dir>0?gx-x0*16:(x1+1)*16-gx)/L+EXT)/(1+2*EXT))),ease=v=>v*v*(3-2*v),bt=gx=>Math.round(32-6*Math.sin(Math.PI*vAt(gx)))/* two tiles across where you step on and off, a little narrower up the middle */,
      yTop=gx=>(ybS(gx)+1)*16-bt(gx)-ease(vAt(gx))*(hh*16-BT+12);/* it rises in one smooth curve: easing out of the ground at its foot, easing onto the top past the face's end, 12 px into the plateau's lip */
    const tiles=[];for(let i=0;i<n;i++){const x=sx+dir*i,yb=ybs[i],gx=x*16+8,t=(i+.5)/n,lv=Math.max(gl+1,Math.min(top-1,gl+1+Math.floor(t*(top-gl-1)))),ya0=yTop(gx),yz0=ya0+bt(gx);let got=0;for(let y=yb-hh+1;y<=yb;y++){const c=y*16+8;if(c>=ya0+3&&c<=yz0-3){tiles.push([x,y,lv]);got=1}}if(!got)tiles.push([x,Math.max(yb-hh+1,Math.min(yb,Math.floor((ya0+yz0)/32))),lv])}/* every face row the band covers in this column: two deep at its ends */
    for(const i of[0,n-1]){const x=sx+dir*i,yb=ybs[i],R=tiles.filter(t=>t[0]===x);if(R.length===1){const r=R[0][1],r2=r-1>=yb-hh+1?r-1:r+1;if(r2<=yb)tiles.push([x,r2,R[0][2]])}}/* two tiles across where you step on and where you step off */
    {const byC=new Map();for(const[x,y]of tiles){const a=byC.get(x)||[];a.push(y);byC.set(x,a)}for(let i=1;i<n;i++){const xa=sx+dir*(i-1),xb=sx+dir*i,A=byC.get(xa),B=byC.get(xb),lv=tiles.find(t=>t[0]===xb)[2];if(Math.min(...B)>Math.max(...A))for(let y=Math.max(...A)+1;y<Math.min(...B);y++)tiles.push([xb,y,lv]);if(Math.max(...B)<Math.min(...A))for(let y=Math.max(...B)+1;y<Math.min(...A);y++)tiles.push([xb,y,lv])}}/* never a break between neighbouring columns */
    {const set=new Map(tiles.map(t=>[t[0]+t[1]*W,t[2]])),st=[];for(const[x,y,lv]of tiles){const k=x+(y+1)*W;if(lv===gl+1&&!set.has(k)&&!F[k]&&!solid[k]&&E0[k]===eb)st.push(k)}const seen=new Set(st),q=st.slice();let ok=0;while(q.length){const c=q.shift(),lc=set.get(c)??gl;if(lc===top-1&&!F[c-W]&&E0[c-W]*2===top&&!set.has(c-W)){ok=1;break}for(const o of[1,-1,W,-W]){const nk=c+o;if(seen.has(nk)||!set.has(nk))continue;if(Math.abs(set.get(nk)-lc)>1)continue;seen.add(nk);q.push(nk)}}if(!ok)continue}/* it must run unbroken from the ground to the top */
    for(const[x,y,lv]of tiles){const k=x+y*W;HS[k]=lv;F[k]=0;E0[k]=Math.round(lv/2);HLTRL[k]=1}
    const ya=Math.min(...tiles.map(t=>t[1])),yz=Math.max(...ybs);return{trail:1,dir,x0,x1,ya,yz,top,gl,BT,bt,EXT,yTop,ybC:ybS,L,tAt:gx=>(dir>0?gx-x0*16:(x1+1)*16-gx)/L,sd:x0*7+a.yb,tiles}}
  return null}
// a path's look is drawn a row at a time (each row its own piece, so it layers with whoever stands on it)
function hlSlices(SP,steps){const B=hlSpurBake(SP);let r0=1e9,r1=-1e9;for(const o of B.own)if(o>=0){if(o<r0)r0=o;if(o>r1)r1=o}for(let y=r0;y<=r1;y++)steps.push({x:SP.x0,y,w:SP.x1-SP.x0+1,d:1,crag:1,hl:1,step:1,flat:1,lv:0,sb:y,sd:9+y,spur:SP})}
// a ramp up a plateau's east or west side: two tiles wide, it leaves the ground beside the face's end and climbs north along the side,
// rising a little each row, and at its head you step across onto the top
function hlSideRamp(L,t,top,gl,eb,lab,w,h,rr,HS,F,E0,solid){const ed=new Map();for(let j=0;j<h;j++){let lo=1e9,hi=-1;for(let i=0;i<w;i++)if(lab[i+j*w]===L){if(i<lo)lo=i;if(i>hi)hi=i}if(hi>=0)ed.set(HLM.oy+j,[HLM.ox+lo,HLM.ox+hi])}
  const ys=[...ed.keys()].sort((p,q)=>q-p),Lr=t===2?6:8,open=(x,y)=>{const k=x+y*W;return x>HLM.ox&&x<HLM.ox+w-1&&y>HLM.oy&&y<HLM.oy+h-1&&!F[k]&&!HS[k]&&!solid[k]&&E0[k]===eb&&(t===2||!hlRockAt(x,y))&&!hlChAt(x,y)};
  for(const side of rr()<.5?[1,-1]:[-1,1])for(let s0=0;s0<4;s0++){const yS=ys[0]-s0,rows=[];let ok=1;for(let i=0;i<Lr&&ok;i++){const y=yS-i,E=ed.get(y);if(!E){ok=0;break}const e=side>0?E[1]:E[0];if(rows.length&&Math.abs(e-rows[rows.length-1][1])>1){ok=0;break}for(const d of[1,2])if(!open(e+side*d,y))ok=0;rows.push([y,e])}
    if(!ok||rows.length<Lr)continue;const[yN,eN]=rows[Lr-1],kN=eN+yN*W;if(F[kN]||E0[kN]*2!==top)continue;/* its head comes out beside the top, not the face */
    if(!open(rows[0][1]+side,yS+1)&&!open(rows[0][1]+side*2,yS+1))continue;/* and its foot opens onto the ground */
    const ease=v=>v*v*(3-2*v),tiles=[];for(let i=0;i<Lr;i++){const[y,e]=rows[i],lv=gl+1+Math.round(ease(i/(Lr-1))*(top-gl-2));for(const d of[1,2])tiles.push([e+side*d,y,lv])}
    for(const[x,y,lv]of tiles){const k=x+y*W;HS[k]=lv;F[k]=0;E0[k]=Math.round(lv/2);HLTRL[k]=2}
    const xs=tiles.map(q=>q[0]);return{side:1,dir:side,rows,x0:Math.min(...xs)-1,x1:Math.max(...xs)+1,ya:yN,yz:yS,top,gl,Lr,sd:yS*13+eN,tiles}}
  return null}
function hlSideBake(SP){const X0=SP.x0*16-16,Y0=(SP.ya-2)*16,PW=(SP.x1-SP.x0+1)*16+32,PH=(SP.yz-SP.ya+4)*16,col=new Int16Array(PW*PH).fill(-1),own=new Int16Array(PW*PH).fill(-1),rim=new Uint8Array(PW*PH);
  const R=SP.rows,d=SP.dir,eAt=gy=>{const f=(SP.yz+.5)-gy/16;let a=0,n=0;for(let k=-3;k<=3;k++){const i=Math.max(0,Math.min(R.length-1,Math.round(f+k*.5)));a+=R[i][1];n++}return a/n}/* the side's edge, smoothed down the rows */,
    vAt=gy=>Math.max(0,Math.min(1,((SP.yz+1)*16-gy)/(SP.Lr*16))),yN=SP.ya*16-6/* its head: a little past the top row, into the plateau's rim */,
    inner=gy=>{const e=eAt(gy),v=vAt(gy),u=Math.max(0,(v-.55)/.45),cut=u*u*(3-2*u)*26/* toward its head it bends in across the top's side, so you see it come out on top */;return d>0?(e+1)*16-cut:e*16+cut},
    inB=(gx,gy)=>{if(gy<yN+(gVN(gx/9,SP.sd,4)-.5)*2||gy>=(SP.yz+1)*16)return 0;const a=inner(gy)+(gVN(gy/9,SP.sd,5)-.5)*2;return d>0?gx>=a&&gx<a+32:gx<a&&gx>=a-32};
  for(let py=0;py<PH;py++)for(let px=0;px<PW;px++){const gx=X0+px,gy=Y0+py,q=px+py*PW,v=vAt(gy),hp=Math.round(v*((SP.top-SP.gl)*8-6))/* the drop off its outer side, in px */;
    if(inB(gx,gy)){own[q]=Math.max(SP.ya,gy>>4)/* its head's edge, past the top row, goes with that row: drawn after anyone on the ground behind it */;const up=!inB(gx,gy-1),o1=!inB(gx+d,gy),o2=!inB(gx+2*d,gy),i1=!inB(gx-d,gy);
      const ai=inner(gy),outr=d>0?gx-ai>15:ai-gx>15;col[q]=up&&v>.1&&(v<.9||outr)?-2/* its head runs on into the top with no line; past the top's side its end drops to the ground */:i1&&v<.85?-2:o1&&hp>=3?3:ghs(gx,gy,SP.sd)<.06+.28*Math.min(1,v*5,(1-v)*6+.2)?1:-1;if(o1&&hp>=3)rim[q]=1;continue}
    /* its outer side: a strip of the cliff's strata as wide as the drop shows, black past it */
    for(let k=1;k<=Math.min(6,Math.ceil(hp/6))+1;k++)if(inB(gx-d*k,gy)){const wd=Math.min(6,Math.ceil(hp/6));if(hp<3)break;own[q]=gy>>4;col[q]=k>wd?-2:((gy+(k>>1))>>2)&1?1:2;break}}
  return{X0,Y0,PW,PH,col,own,rim}}
// walking along a trail you follow its slope: where it steps up or down a row ahead of you, you're carried onto it
function hlTrailSlide(dt){if(!HLT||!HLT.trl||!P||P.drop)return;{const tx=Math.floor(P.x),ty=Math.floor(P.y),k=tx+ty*W;if(HLT.trl[k]===2&&P.iny&&!P.inx){const d=Math.sign(P.iny),ay=Math.floor(P.y+d*.55);if(ay!==ty&&HLT.trl[tx+ay*W]!==2)for(const dx of[-1,1])if(HLT.trl[tx+dx+ay*W]===2&&HLT.trl[tx+dx+ty*W]===2){P.x+=dx*4.2*Math.abs(P.iny)*dt;return}}}/* up a side ramp: where it shifts a tile across with the plateau's side, you're carried over onto it */if(!P.inx)return;const tx=Math.floor(P.x),ty=Math.floor(P.y),k=tx+ty*W;if(HLT.trl[k]!==1)return;const d=Math.sign(P.inx),ax=Math.floor(P.x+d*.62);if(ax===tx||HLT.trl[ax+ty*W])return;for(const dy of[-1,1]){if(HLT.trl[ax+(ty+dy)*W]&&HLT.trl[tx+(ty+dy)*W]){P.y+=dy*4.2*Math.abs(P.inx)*dt;return}}}
function hlTrailBake(SP){const X0=SP.x0*16-40,Y0=(SP.ya-2)*16,PW=(SP.x1-SP.x0+1)*16+80,PH=(SP.yz-SP.ya+5)*16,col=new Int16Array(PW*PH).fill(-1),own=new Int16Array(PW*PH).fill(-1),rim=new Uint8Array(PW*PH);
  const ex=Math.ceil(SP.EXT*SP.L)+2,lo=SP.x0*16-ex,hi=(SP.x1+1)*16+ex,inB=(gx,gy)=>{if(gx<lo||gx>=hi)return 0;const yt=SP.yTop(gx)+(gVN(gx/9,SP.sd,4)-.5)*2;return gy>=yt&&gy<yt+SP.bt(gx)};/* a tile wide; its foot runs out onto the ground, its head into the top */
  for(let py=0;py<PH;py++)for(let px=0;px<PW;px++){const gx=X0+px,gy=Y0+py,q=px+py*PW;if(!inB(gx,gy))continue;own[q]=gy>>4;const up=!inB(gx,gy-1),dn1=!inB(gx,gy+1),dn2=!inB(gx,gy+2);
    const fb=(SP.ybC(gx)+1)*16-(SP.yTop(gx)+SP.bt(gx)),t=SP.tAt(gx),L=SP.L,wall=t>=-.02&&t<=1.02,lip=fb>=4&&wall;/* how much face is left below it: none at the foot, so no lip there and nothing drawn out on the ground */
    col[q]=up&&wall?-2:dn1&&lip?0:dn2&&lip?3:ghs(gx,gy,SP.sd)<.06+.28*Math.max(0,Math.min(1,(t*L+6)/28,((1-t)*L+12)/28))?1:-1;if(dn2&&!dn1&&lip)rim[q]=1}/* a black line under the wall above it, a dark tread with a little grit, a lit lip and a dark edge where it drops to the wall below */
  return{X0,Y0,PW,PH,col,own,rim}}
// a spur's look, worked out once for the whole lobe: each pixel is a terrace top (dark, its edge traced in the lit rim like a plateau's) or the
// face below a terrace's edge (the cliff's own strata, half a tile tall for each half level it drops), sinking into the dark where it meets the ground
function hlSpurBake(SP){if(SP.pix)return SP.pix;if(SP.trail)return SP.pix=hlTrailBake(SP);if(SP.side)return SP.pix=hlSideBake(SP);const X0=SP.x0*16-8,Y0=SP.ya*16-4,PW=(SP.x1-SP.x0+1)*16+16,PH=(SP.yz-SP.ya+2)*16+16,cls=new Int8Array(PW*PH),lv=new Int8Array(PW*PH),col=new Int16Array(PW*PH).fill(-1),own=new Int16Array(PW*PH).fill(-1),rim=new Uint8Array(PW*PH);
  const inS=(gx,gy)=>{const fx=gx/16-.5-SP.x0,fy=gy/16-.5-SP.ya,ix=Math.floor(fx),iy=Math.floor(fy),u=fx-ix,v=fy-iy,g=(i,j)=>i<0||j<0||i>=SP.TW||j>SP.yz-SP.ya?0:SP.inT[i+j*SP.TW];return(g(ix,iy)*(1-u)+g(ix+1,iy)*u)*(1-v)+(g(ix,iy+1)*(1-u)+g(ix+1,iy+1)*u)*v+(gVN(gx/7,gy/7,SP.sd+3)-.5)*.3>.5};
  for(let py=0;py<PH;py++)for(let px=0;px<PW;px++){const gx=X0+px,gy=Y0+py,q=px+py*PW,tx=gx>>4,ty=gy>>4,k=tx+ty*W;if(inS(gx,gy)){cls[q]=1;lv[q]=SP.lvAt(gx,gy)}else if(!HLT.F[k]&&(HLT.hs[k]||HLT.E0[k]*2===SP.gl)&&ty>=SP.ya){cls[q]=2;lv[q]=SP.gl}/* the cliff's own face beside it stays the cliff's */}/* 1 the spur, 2 the open ground round it */
  for(let px=0;px<PW;px++){let fe=-1,fl=0,fo=-1;for(let py=0;py<PH;py++){const q=px+py*PW;if(!cls[q]){fe=-1;continue}const L=lv[q],up=py?q-PW:-1;if(up>=0&&cls[up]===1&&lv[up]>L){const e=py+(lv[up]-L)*8;if(e>fe){fe=e;fl=lv[up];fo=(Y0+py-1)>>4}}
      if(py<fe&&L<fl){const d=fe-py;own[q]=fo;const fd=py-(fe-(fl-L)*8);col[q]=d===1?-2:cls[q]===2&&d<=3&&((px+py)&1)?-3:fd<2?2:100+((hlStrata(X0+px,Y0+py,fe-(fl-L)*8+Y0)+5)|0)}/* a tile-high face of the cliff's own strata *//* the face under an edge; -2 its dark foot, -3 dithered away into the ground */
      else if(cls[q]===1){own[q]=(Y0+py)>>4;let d=9;for(let r=1;r<=3&&d>3;r++)for(const[a,b]of[[0,r],[r,0],[-r,0],[0,-r]]){const xx=px+a,yy=py+b;if(xx<0||yy<0||xx>=PW||yy>=PH)continue;const o=xx+yy*PW;if(!cls[o]||lv[o]<L){d=r;break}}
        col[q]=d<=1?3:(ghs(X0+px,Y0+py,SP.sd+7)<.035?1:-1);if(d<=1)rim[q]=1}}}/* the top: dark with a little grit, its edges lit all round */
  return SP.pix={X0,Y0,PW,PH,col,own,rim}}
function gSpurArt(R){if(R.cart)return R.cart;const B=hlSpurBake(R.spur),{PW,PH,col,own,rim}=B,c=document.createElement('canvas');c.width=PW;c.height=PH;const g=c.getContext('2d'),id=g.createImageData(PW,PH),D=id.data;
  const rc=document.createElement('canvas');rc.width=PW;rc.height=PH;const rg=rc.getContext('2d'),rd=rg.createImageData(PW,PH),RD=rd.data;let any=0;
  for(let q=0;q<PW*PH;q++){if(own[q]!==R.y||col[q]===-3)continue;const v=col[q],C=v>=100?(v-105<0?[4,4,5]:HL_R[v-105]):v===-2?HL_R[0]:v<0?[4,4,5]:HL_R[v];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255;if(rim[q]){RD[q*4]=78;RD[q*4+1]=30;RD[q*4+2]=62;RD[q*4+3]=255;any=1}}
  g.putImageData(id,0,0);rg.putImageData(rd,0,0);return R.cart={c,W0:PW,H0:PH,ay:(R.y+.5)*16-B.Y0,hz:1,rim:any?rc:null}}
// the cliff's face gives way to a spur where one comes out of it
function hlSpurOwn(gx,gy){for(const SP of HLSP){const B=hlSpurBake(SP),bx=gx-B.X0,by=gy-B.Y0;if(bx<0||by<0||bx>=B.PW||by>=B.PH)continue;const q=bx+by*B.PW;if(B.col[q]!==-1||B.own[q]>=0)return 1}return 0}
function hlSpurCut(T,W0,H0,ox,oy){for(const SP of HLSP){const B=hlSpurBake(SP);if(ox+W0<=B.X0||ox>=B.X0+B.PW||oy+H0<=B.Y0||oy>=B.Y0+B.PH)continue;for(let py=0;py<H0;py++)for(let px=0;px<W0;px++){const bx=ox+px-B.X0,by=oy+py-B.Y0;if(bx<0||by<0||bx>=B.PW||by>=B.PH)continue;if(B.col[bx+by*B.PW]!==-1||B.own[bx+by*B.PW]>=0)T[px+py*W0]=-1}}}
function gStepArt(R){if(R.cart)return R.cart;if(R.inStair){const c=document.createElement('canvas');c.width=c.height=1;return R.cart={c,W0:1,H0:1,ay:0,hz:0}}if(R.blobs)return gStairArt(R);const W0=R.w*16,H0=16+10,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,rn=gRng(R.sd);
  const put=(x,y,C)=>{if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255};
  const cx=(W0-1)/2+(rn()-.5)*W0*.18,hl=cx-1,hr=W0-2-cx,ph=rn()*6,dy0=Math.round((rn()-.5)*3),wb=px=>Math.round(Math.sin(px/7+ph)*1.6+Math.sin(px/3.1+ph*2)*.7)+dy0;/* lopsided, never two alike */
  // a rounded lobe grown out of the face: its back edge curls in at the ends, its front bulges out in the middle, the riser under it thins to the ends
  for(let px=0;px<W0;px++){const t=Math.min(1,Math.abs(px-cx)/(px<cx?hl:hr)),r=Math.pow(Math.max(0,1-Math.pow(t,2.4)),.5),yT=Math.round(1+(1-r)*7)+wb(px),yF=Math.round(10+r*4)+wb(px+3),yR=yF+Math.max(1,Math.round(r*7));
    if(r<=0)continue;
    for(let py=yT;py<=yR+1;py++){let C;if(py===yR+1)C=CRG_K;else if(py===yT)C=HL_R[1]/* its back grows out of the wall: no line there */;else if(py<=yF){const d=yF-py;C=d<2?HL_R[3]:(d%5===3?HL_R[1]:HL_R[2])}else{const f=(py-yF)/(yR-yF+1);C=f>.66&&((px+py)&1)?CRG_K:(px%3===0?HL_R[0]:HL_R[1])}put(px,py,C)}
    if(t>.95||px===0||px===W0-1)for(let py=Math.round((yT+yF)/2);py<=yR;py++)put(px,py,CRG_K);/* the lobe's front ends outlined; its back melts into the face */
    if(r>.5&&rn()<.08){const L=2+Math.floor(rn()*4);for(let k=1;k<=L;k++)put(px,yR+1+k,k===L?CRG_K:HL_R[1])}}/* a drip or two off the riser */
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:8,hz:1}}
// the open ground: mostly black, but rock: slabs split by cracks (each crack a black line with a faint lit lip under it), loose grit and the odd
// pebble. Only the torch picks it out. Drawn only on open ground (not under the caps, the chasm or the rock).
function gGroundArt(R){if(R.cart)return R.cart;const W0=R.w*16,H0=R.d*16,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+s*3.1)*43758.5453;return v-Math.floor(v)},X0=R.x*16,Y0=R.y*16,CS=22;
  const put=(x,y,C)=>{if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255};
  const open=(x,y)=>{const tx=Math.floor((X0+x)/16),ty=Math.floor((Y0+y)/16),k=tx+ty*W;return HLT&&!HLT.F[k]&&HLT.E0[k]===0&&!HLT.hs[k]&&!solid[k]&&!hlChAt(tx,ty)&&!hlRockAt(tx,ty)};
  const seed=(cx,cy)=>[(cx+.2+hs(cx,cy,1)*.6)*CS,(cy+.2+hs(cx,cy,2)*.6)*CS*.7];
  const LIP=[92,36,72],CR=[4,4,5],GR=[[64,26,50],[92,36,72]];/* the caps' two darkest steps */
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){if(!open(x,y))continue;const gx=X0+x,gy=Y0+y,cx=Math.floor(gx/CS),cy=Math.floor(gy/(CS*.7));let d1=1e9,d2=1e9,s1y=0,s1x=0;
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const[sx,sy]=seed(cx+a,cy+b),d=Math.hypot(gx-sx,(gy-sy)*1.3);if(d<d1){d2=d1;d1=d;s1y=sy;s1x=sx}else if(d<d2)d2=d}
    const e=d2-d1,wob=hs(gx>>2,gy>>2,5);
    if(e<1.1&&wob>.18){put(x,y,CR);continue}/* a crack between two slabs (broken here and there) */
    if(e>=1.1&&e<2&&s1y>gy+2&&wob>.55&&(x&1)){put(x,y,GR[0]);continue}/* the slab's upper edge, faint and broken: the ground stays much darker than the cliffs */
    const r=hs(gx,gy,7);if(r<.02)put(x,y,GR[0])/* grit */}
  for(let i=0,m=Math.round(W0*H0/2400);i<m;i++){const px=Math.floor(hs(i,R.sd,8)*W0),py=Math.floor(hs(R.sd,i,9)*H0);if(!open(px,py))continue;const w=2+Math.floor(hs(i,i,10)*3);for(let a=0;a<w;a++){put(px+a,py,GR[1]);put(px+a,py+1,GR[0]);put(px+a,py+2,CR)}}/* a pebble: lit top, its side, a black shadow under it */
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:H0/2,hz:0}}
// a flight of steps as one growth: shelves like half discs stacked down the cliff, each lower one wider and wrapped round the one above,
// its lit rim an arc whose ends curl back up into the step above (or the face), so they flow out of the cliff rather than sit on it as rocks
function gStairArt(R){const BL=R.blobs,all=BL.flatMap(B=>B.T),X0=Math.min(...all.map(t=>t[0])),X1=Math.max(...all.map(t=>t[0])),yTop=Math.min(...all.map(t=>t[1])),yBot=Math.max(...all.map(t=>t[1])),EX=4,PT=4,RS=8/* a half tile's riser */,W0=(X1-X0+1)*16+EX*2,H0=(yBot+1-yTop)*16+PT+RS+4;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,rn=gRng(R.sd);
  const put=(x,y,C)=>{if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;if(!C){D[q+3]=0;return}D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255};
  const GX=px=>X0*16-EX+px,GY=py=>yTop*16-PT+py,ROCK=(px,py)=>{const v=hlStrata(GX(px),GY(py),R.fl??yTop*16);return v<0?[4,4,5]:HL_R[v]},wob=(a,s)=>Math.sin(a*.23+s)*1.3+Math.sin(a*.61+s*2.1)*.8;
  // each ledge an irregular shelf of the wall's own rock: its top a lighter band with a lit lip, a half-tile riser of the face's strata under it;
  // edges wobble and the corners are rounded off, so the ledges read as rock grown out of the cliff, not cut steps
  BL.forEach((B,j)=>{const S=new Set(B.T.map(t=>t[0]+','+t[1])),M=new Uint8Array(W0*H0),RH=(B.lv-R.lv0+1)*RS,sd=B.lv*3.1+R.sd;
    for(let py=0;py<H0;py++)for(let px=0;px<W0;px++){const gx=GX(px)+wob(GY(py),sd),gy=GY(py)+wob(GX(px),sd+5),tx=Math.floor(gx/16),ty=Math.floor(gy/16);if(!S.has(tx+','+ty))continue;if(!S.has(tx+','+(ty+1))&&gy-ty*16>=16-RS)continue;M[px+py*W0]=1}
    const rad=5,dsk=[];for(let b=-2;b<=2;b++)for(let a=-rad;a<=rad;a++)if(a*a/25+b*b/6.5<=1)dsk.push(a+b*W0);/* flattened: round ends, a tread only half a tile deep survives it */const mor=(A,er)=>{const O=new Uint8Array(W0*H0);for(let py=rad;py<H0-rad;py++)for(let px=rad;px<W0-rad;px++){const q=px+py*W0;let v=er?1:0;for(const o of dsk){if(er?!A[q+o]:A[q+o]){v=er?0:1;break}}O[q]=v}return O};
    const T=mor(mor(M,1),0)/* opened: every corner round */,inT=(px,py)=>px>=0&&py>=0&&px<W0&&py<H0&&T[px+py*W0];
    for(let py=0;py<H0;py++)for(let px=0;px<W0;px++){if(!inT(px,py))continue;let s=0;while(s<3&&inT(px,py+s+1))s++;const side=!inT(px-1,py)||!inT(px+1,py),back=!inT(px,py-1);put(px,py,side||back?[4,4,5]:s<2?HL_R[3]:rn()<.05?HL_R[1]:HL_R[2]);/* a black line round its back and ends parts it from the wall behind */
      if(!inT(px,py+1))for(let q=1,rh=B.y*16<R.fy?Math.min(RH,R.fy-GY(py)):RH;q<=rh;q++){const yy=py+q;if(inT(px,yy))break;if(q>rh-3&&((px+yy)&1)){put(px,yy,null);continue}put(px,yy,q===1||!inT(px-1,py)||!inT(px+1,py)?[4,4,5]:ROCK(px,yy))}}});/* its riser runs all the way down to the ground it stands over: one mass with the wall, sinking into the dark at its foot */
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:(R.y+.5-yTop)*16+PT,hz:1}}
// a drawbridge: spindly, one plank wide, slung between the caps on thin posts with rope rails; it sags in the middle and dips under you
// as you cross. Drawn fresh while you're on it (the dip follows you); the front rail is its own layer, drawn over you (hlBridgeFront).
const HLBR={M:18/* art px above its row: the posts and the back rope */,SAG:12/* the arc's drop at the middle of a long one */,DIP:4,POST:40/* px between posts */,TH:14/* the deck's thickness */,FT:5/* px his boot soles stand below his point */,EX:14/* px the deck runs on onto the terrace each end, its anchor posts there */};
function hlOnBridge(R){return HLT&&HLT.hi&&R.lv===HLT.hi&&P.y>=R.y&&P.y<R.y+R.d&&P.x>R.x-.2&&P.x<R.x+R.w+.2}
function hlBrSag(R,lx){const L=R.w*16,t=Math.max(0,Math.min(1,lx/L));let s=HLBR.SAG*Math.sin(Math.PI*t)*Math.min(1,R.w/10);if(hlOnBridge(R)){const px=(P.x-R.x)*16,k=Math.sin(Math.PI*Math.max(0,Math.min(1,px/L)));s+=HLBR.DIP*k*Math.exp(-Math.pow((lx-px)/22,2))}return s}
// on a bridge you walk its arc: kept on the deck's middle line as it sags
function hlBrKeep(){if(!HLT||!HLT.bridges||!HLT.hi)return;for(const R of HLT.bridges)if(R.ns&&hlOnBridge(R)){P.x+=(R.x+1-P.x)*.35;return}/* down the middle of a long bridge */else if(!R.ns&&hlOnBridge(R)){const ty=R.y+(2+HLBR.TH-2-HLBR.FT+hlBrSag(R,(P.x-R.x)*16))/16/* his soles on the deck, just inside its front edge */;P.y+=(ty-P.y)*.35;return}}
function hlDip(){if(!HLT||!HLT.bridges)return 0;for(const R of HLT.bridges)if(hlOnBridge(R))return hlBrSag(R,(P.x-R.x)*16)/16;return 0}
function gBridgeArt(R,front){const key=front?'cf':'cb',on=hlOnBridge(R),sig=on?Math.round((P.x-R.x)*16):-1;if(R[key]&&R[key].sig===sig)return R[key];
  const M=HLBR.M,EX=HLBR.EX,O=4+EX,W0=R.w*16+8+2*EX,H0=M+R.d*16+10,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const WD=[[20,19,18],[45,43,41],[70,67,64],[96,92,88],[150,144,136]]/* old grey wood, bleached */,RP=[[96,92,88],[150,144,136]],put=(x,y,C)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255};
  const sg=lx=>hlBrSag(R,lx),L=R.w*16,n=Math.max(1,Math.round(L/HLBR.POST)),posts=[];for(let i=0;i<=n;i++)posts.push(i*L/n);
  const yb=M+2/* the deck's back edge at the ends; it sags from there */,yf=yb+HLBR.TH/* its front edge */,A0=-EX+5,A1=L+EX-5/* the anchor posts, standing on the terrace either end */;posts[0]=A0;posts[n]=A1;
  const post=(lx,y0,big)=>{const x=lx+O;if(big){for(let y=y0-17;y<=y0+1;y++){put(x-2,y,CRG_K);put(x-1,y,y<y0-15?WD[4]:WD[3]);put(x,y,y<y0-15?WD[4]:WD[2]);put(x+1,y,WD[1]);put(x+2,y,CRG_K)}for(let k=-2;k<=2;k++)put(x+k,y0-18,CRG_K);for(const ry of[y0-13,y0-11])for(let k=-1;k<=1;k++)put(x+k,ry,RP[(k+2)&1]);for(let k=-3;k<=3;k++){put(x+k,y0+2,k*k>4?WD[0]:CRG_K)}return}/* a thick stake driven into the rock, the rope lashed round it */for(let y=y0-14;y<=y0+1;y++){put(x-1,y,CRG_K);put(x,y,y<y0-12?WD[4]:WD[2]);put(x+1,y,CRG_K)}put(x,y0-15,CRG_K)};
  const rope=(ya)=>{for(let k=0;k<posts.length-1;k++){const a=posts[k],b=posts[k+1];for(let lx=a;lx<=b;lx++){const t=(lx-a)/(b-a),y=ya+sg(lx)+4*Math.sin(Math.PI*t)-(k===0||k===posts.length-2?1:0);put(lx+O,y,RP[1]);put(lx+O,y+1,CRG_K)}}};
  if(!front){for(let i=0;i<posts.length;i++)post(posts[i],yb+sg(posts[i]),i===0||i===n);rope(yb-12);
    for(let lx=A0-3;lx<A1+3;lx++){const s=sg(lx),gap=((lx%4)+4)%4===3,land=lx<0||lx>=L;for(let y=yb;y<=yf;y++){const yy=y+s;put(lx+O,yy,gap?CRG_K:y===yb?WD[4]:y===yf?WD[1]:WD[3])}put(lx+O,yf+s+1,CRG_K);if(((lx%4)+4)%4===1&&!land)put(lx+O,yf+s+2,WD[0])}}/* the deck runs on past the drop and lies on the terrace either end */
  else{for(let lx=A0-3;lx<A1+3;lx++){const s=sg(lx),gap=((lx%4)+4)%4===3;for(let y=yf-1;y<=yf;y++)put(lx+O,y+s,gap?CRG_K:y===yf?WD[1]:WD[3]);put(lx+O,yf+s+1,CRG_K)}/* the deck's front lip over his boot soles */for(let i=0;i<posts.length;i++)post(posts[i],yf+sg(posts[i]),i===0||i===n);rope(yf-12);for(let lx=A0+6;lx<A1-3;lx+=6){const y0=yf-12+sg(lx),y1=yf+sg(lx);for(let y=y0+5;y<y1;y++)if(((y+lx)&1)===0)put(lx+O,y,RP[0])}}
  g.putImageData(id,0,0);return R[key]={c,W0,H0,ay:M+R.d*8,hz:1,sig}}
// a long bridge north-south: planks across, a post every few tiles each side, a rope rail along each side sagging between them,
// its south end's edge showing how thin it is up there
function gBridgeNSArt(R){if(R.cart)return R.cart;const T0=18,W0=40,H0=T0+R.d*16+8,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const WD=[[20,19,18],[45,43,41],[70,67,64],[96,92,88],[150,144,136]],RP=[[96,92,88],[150,144,136]],put=(x,y,C)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255};
  const L=R.d*16,x0=6,x1=W0-7,y0=T0;
  for(let py=y0;py<y0+L;py++){const r=(py-y0)%5,gap=r===4;for(let px=x0;px<=x1;px++)put(px,py,px===x0||px===x1?CRG_K:gap?CRG_K:r===0?WD[4]:r===3?WD[2]:WD[3])}
  for(let px=x0;px<=x1;px++){for(let k=0;k<3;k++)put(px,y0+L+k,k===2?CRG_K:WD[1])}/* the deck's south edge: thin */
  const n=Math.max(1,Math.round(L/40)),pp=[];for(let i=0;i<=n;i++)pp.push(y0+i*L/n);
  for(const side of[x0-3,x1+3]){for(const y of pp){for(let k=-14;k<=1;k++){put(side-1,y+k,CRG_K);put(side,y+k,k<-12?WD[4]:WD[2]);put(side+1,y+k,CRG_K)}put(side,y-15,CRG_K)}
    for(let i=0;i<pp.length-1;i++){const a=pp[i],b=pp[i+1];for(let y=a;y<=b;y++){const t=(y-a)/(b-a),dx=(side<W0/2?-1:1)*Math.round(2*Math.sin(Math.PI*t));put(side+dx,y-12+3*Math.sin(Math.PI*t),RP[1])}}}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:T0+R.d*8,hz:1}}
function hlBridgeFront(){if(!HLT||!HLT.bridges||!HLT.hi)return;const u=Math.max(1,Math.round(TS/16));for(const R of HLT.bridges){if(R.ns||R.lv!==HLT.hi||Math.abs(R.y-P.y)>14||P.y>R.y+R.d+.4)continue;/* standing on the terrace in front of its end, he is in front of it */const A=gBridgeArt(R,1),dx=Math.round(X(R.x)-(4+HLBR.EX)*u),dy=Math.round(Y(R.y+R.d/2)-A.ay*u);hlLitDraw(A,R,dx,dy,u);if(NESA&&FMK)hlFMKOff(A,dx,dy,u)}}
// ---- the walk test's wanderer: a button that hands the controls to a simple walker; it picks the least-visited reachable spot, walks the
// shortest way there, then picks again. Nothing else (no fighting, no goals).
const HLB={on:0,path:null,i:0,seen:null,t:0,lx:0,ly:0,stuck:0};
function hlBotPick(){const sx=Math.floor(P.x),sy=Math.floor(P.y),s=sx+sy*W,f=new Int32Array(N).fill(-1),q=[s];f[s]=s;if(!HLB.seen)HLB.seen=new Uint16Array(N);
  const ok=(a,b)=>!solid[b]&&!(gard&&gard.wet&&gard.wet[b])&&canStep(a,b);let best=-1,bs=-1e9;
  for(let h=0;h<q.length;h++){const a=q[h],ax=a%W,ay=(a/W)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=ax+dx,y=ay+dy;if(x<1||y<1||x>=W-1||y>=H-1)continue;const b=x+y*W;if(f[b]>=0||!ok(a,b))continue;f[b]=a;q.push(b)}}
  for(let h=1;h<q.length;h++){const b=q[h],bx=b%W,by=(b/W)|0,d=Math.hypot(bx-sx,by-sy);if(d<6)continue;let v=0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const x=bx+i,y=by+j;if(x>=0&&y>=0&&x<W&&y<H)v+=HLB.seen[x+y*W]}const sc=-v*3-Math.abs(d-18)*.5+Math.random()*6;if(sc>bs){bs=sc;best=b}}
  if(best<0){HLB.path=null;return}const p=[];for(let k=best;k!==s;k=f[k])p.push(k);p.reverse();HLB.path=p;HLB.i=0;HLB.t=0}
function hlBotTick(){if(!HLB.on){if(HLB.held){for(const k of['w','a','s','d'])keys.delete(k);HLB.held=0}return}HLB.held=1;for(const k of['w','a','s','d'])keys.delete(k);if(state!=='play'||typeof P!=='object'||!P)return;/* only touches the keys while it walks: your own stay yours */
  const k0=Math.floor(P.x)+Math.floor(P.y)*W;if(HLB.seen)HLB.seen[k0]=Math.min(65000,HLB.seen[k0]+1);
  HLB.t+=.05;if(Math.hypot(P.x-HLB.lx,P.y-HLB.ly)>.5){HLB.lx=P.x;HLB.ly=P.y;HLB.stuck=0}else HLB.stuck+=.05;
  if(!HLB.path||HLB.i>=HLB.path.length||HLB.stuck>1.5){HLB.stuck=0;hlBotPick();if(!HLB.path)return}
  let n=HLB.path[HLB.i];const tx=n%W+.5,ty=((n/W)|0)+.5;if(Math.hypot(tx-P.x,ty-P.y)<.45){HLB.i++;if(HLB.i>=HLB.path.length)return;n=HLB.path[HLB.i]}
  const gx=n%W+.5,gy=((n/W)|0)+.5,dx=gx-P.x,dy=gy-P.y;if(dx>.2)keys.add('d');if(dx<-.2)keys.add('a');if(dy>.2)keys.add('s');if(dy<-.2)keys.add('w')}
if(window.HLWALK){setInterval(hlBotTick,50);addEventListener('load',()=>{const b=document.createElement('button');b.textContent='BOT WALK: OFF';b.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:9999;font:bold 16px monospace;background:#1b1020;color:#d8a0d0;border:2px solid #5a2a50;padding:6px 10px;cursor:pointer';
  b.onclick=()=>{HLB.on=!HLB.on;HLB.path=null;b.textContent='BOT WALK: '+(HLB.on?'ON':'OFF');b.blur()};if(innerWidth<700){b.style.top='auto';b.style.bottom='200px'}document.body.appendChild(b);addEventListener('keydown',e=>{if(e.key==='b'||e.key==='B')b.onclick()})})}
