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
  for(let i=0,m=R.lichen??(rn()<.55?1:0);i<m;i++){const b=L[Math.floor(rn()*L.length)];if(b===L[0]&&rn()<.5)continue;hlLichenPaint(T,W0,H0,hlColonies(rn,b[0]+(rn()-.5)*b[2]*.6,b[1]+(rn()-.3)*b[3]*.4,4+Math.floor(rn()*3),9),hs,10)}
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
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(T[q]!==-1)continue;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0))T[q]=-2}
  for(let q=0;q<W0*H0;q++){if(T[q]===-1)continue;const C=T[q]<=-2?CRG_K:HL_VN[T[q]];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:gy,hz:hm+6}}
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
function hlCarveTest(x,y,pts,rooms,ext){const rn=gRng(77),ins=[],pw=2.1;const near=(i,j)=>{for(const r of rooms)if(Math.hypot(i-r[0],(j-r[1])*1.15)<r[2])return 1;
  for(const ln of (Array.isArray(pts[0][0])?pts:[pts]))for(let k=0;k<ln.length-1;k++){const a=ln[k],b=ln[k+1],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((i-a[0])*dx+(j-a[1])*dy)/L));if(Math.hypot(i-a[0]-t*dx,j-a[1]-t*dy)<pw+(Math.sin(i*.9+j*1.7)*.35))return 1}return 0};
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
  for(let k=0;k<N;k++){if(solid[k]===11)solid[k]=0;for(const m of['grass','creep','wet','weed','gc'])if(G[m])G[m][k]=0}if(flOv){const wi=2+FLOORK.indexOf('water'),g0=flOv[Math.floor(P.x)+Math.floor(P.y)*W];for(let k=0;k<N;k++)if(flOv[k]===wi)flOv[k]=g0}/* no ponds: their water is ground */
  /* nothing of the forest is left but its ground: trees (the edge's too), plants, ponds and their striders, mist, the bones, the abbey front, the beetle */
  for(const m of['trees','edgeT','pools','pl','striders','mist','skel','air','logs','bushes','ivy','apave'])if(Array.isArray(G[m]))G[m].length=0;G.rocks=G.rocks.filter(r=>r.hl);G.abbey=null;try{mounts.length=0}catch(e){}
  G.trees=(G.trees||[]).filter(t=>!near(t.x,t.y));G.bushes=(G.bushes||[]).filter(b=>!near(b.x,b.y));G.rocks=(G.rocks||[]).filter(r=>!near(r.x,r.y));
  for(const k of['logs','skel','stumps','flowers','plants','mist'])if(G[k])G[k]=G[k].filter(o=>!near(o.x,o.y));if(G.puffs)G.puffs.length=0;
  for(const k of['rollers','salas','spiders','crabs'])try{const a=eval(k);if(Array.isArray(a))for(let i=a.length-1;i>=0;i--)if(near(a[i].x,a[i].y))a.splice(i,1)}catch(e){}
  const L=hlCarveTest(cx,cy,[[[0,24],[0,17],[0,13],[-2,9],[-4,5],[-3,1],[1,-2],[4,-5],[5,-9],[3,-14],[4,-18],[1,-22]],[[-3,1],[-6,-2],[-9,-5],[-14,-4],[-17,-1]],[[-4,5],[-10,7],[-13,11]]],[[-4,5,3.6],[5,-9,4.4],[-9,-5,3],[-13,11,2.6],[0,-29,10],[-19,0,6.5]],[25,38,24]);
  hlLookTest(cx,cy,[...L,['vent',3,-11,54,0,15],['vent',7,-10,40,0,16],['vent',-10,-7,30,0,19],['lichen',-6,4,6,3,21,3],['lichen',3,-10,7,4,22,4],['lichen',-10,-6,5,3,25,2],['vent',-5,-31,60,0,31],['vent',-3,-32,44,0,32],['vent',6,-26,38,0,33],['bone',3,-33,3,2,34,70,1],['lichen',1,-27,8,5,35,4],['lichen',-18,0,6,4,36,3],['vent',-21,-2,36,0,37]]);
  for(const R of G.rocks)if(R.hl&&!R.lich)for(let b=0;b<R.d;b++)for(let a=0;a<R.w;a++){const x=R.x+a,y=R.y+b;if(x>=0&&y>=0&&x<W&&y<H)solid[x+y*W]=11}
if(G.path)for(let j=cy-40;j<cy+25;j++)for(let i=cx-27;i<cx+27;i++){if(i<0||j<0||i>=W||j>=H)continue;const k=i+j*W;if(!solid[k])G.path[k]=1}/* the walkable ground worn to a path, so it reads apart from the rock */}
if(window.HLWALK||/(^|[#&])hl\b/.test(location.hash))setInterval(()=>{if(typeof gard==='object'&&gard&&gard.forest&&typeof P==='object'&&P){hlWalk();rollers.length=0}},300);
