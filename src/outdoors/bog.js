// PEAT BOG (test map, Dec 11; brief: "Peat Bog test environment", design bible: Region layout, the Peat Bog). The forest's builder and rules
// (gardenLayout/gardenProps with gard.bog) and the bog's own art: flat black peat, a few stunted dead snags, peat hags where the forest has
// boulders, peat cuttings where it has ledges (the same ledge code, peat art), a sagging boardwalk for the trail, small dark pools and one big,
// deep, still bog lake, scummed over except one patch of open water (where Worb will work). You wade a few tiles in, then it is too deep.
// A reed bed you can't get through rings the map. Peat is the nests' umber ramp (marked like a nest in the furniture mask: nesUmber);
// the boardwalk is walnut (marked as furniture); moss stays in the grass's green family.
const BOG_WADE=3;/* tiles you can wade into the lake before it is too deep (owner, Dec 10: "a few tiles") */
const BOG_PEAT=[[30,20,16],[51,34,26],[78,52,36],[110,74,46],[139,88,50],[188,118,60]];/* the nests' umber ramp (#1e1410 .. #bc763c) */
// ---- the lake's depth: the player stops where it gets too deep, the way a ledge's lip holds you (a smooth line BOG_WADE tiles in from the shore)
function bogDeep(o){const G=gard,Q=G&&G.lake;if(!Q)return;const ex=o.x-Q.x,ey=o.y-Q.y,D=gPondD(Q,o.x,o.y);if(D>=1||D<1e-4)return;
  const L=Math.hypot(ex,ey)/D/* the shore's distance along this ray: the outline scales with D */,lim=1-BOG_WADE/L;if(D<lim){const s=lim/D;o.x=Q.x+ex*s;o.y=Q.y+ey*s}}
// how deep the water is at tile k in the bog: over the boots at the shore, to the knee the last tile and a half before the hold line
function bogWetD(k){const G=gard,Q=G.lake;if(!G.wet[k])return 0;if(!Q)return 1;const x=k%W+.5,y=(k/W|0)+.5,D=gPondD(Q,x,y);if(D>=1.05)return 1;const L=Math.hypot(x-Q.x,y-Q.y)/Math.max(D,1e-3);return(1-D)*L>BOG_WADE-1.5?1.6:1}
// ---- peat in the NES look: what was just drawn from src is marked like a nest in the furniture mask (green, under half alpha), so the palette
// pass gives it the nests' seven-step umber ramp, following the art's own light (no outline, no rim along its foot, black stays black)
function nesUmber(src,sx,sy,sw,sh,dx,dy,dw,dh){if(!NESA||!FMK||gard&&gard.bog)return;/* the bog's ground mask already covers it (marking twice would push the mask past half alpha: furniture) */let m=src._um;if(!m){m=src._um=document.createElement('canvas');m.width=src.width;m.height=src.height;const g=m.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0f0';g.fillRect(0,0,m.width,m.height)}
  const f=FMK.g;f.save();f.setTransform(ctx.getTransform());f.globalAlpha=.4;f.imageSmoothingEnabled=false;f.drawImage(m,sx,sy,sw,sh,dx,dy,dw,dh);f.restore();FMK.any=1}
// ---- the peat hag: a raised, eroded lump of old peat left standing on the flat (where the forest has a boulder). A mossy, tussocky top
// at real depth, a steep crumbling face of dark layered peat under a lip of moss that overhangs it, fibres and crumbs at its foot. About shoulder
// to head high on the player (13-20 art px), broader than tall. Placed like the forest's boulders (gard.rocks with hag:1, the same spacing).
function gHagArt(R){if(R.hart)return R.hart;const rn=gRng(R.sd),fw=R.w*16,fd=R.d*16,h=13+rn()*5+(R.w>3?2:0),W0=fw+12,H0=fd+Math.ceil(h)+10,cx=W0/2,cy=H0-5-fd/2,N0=W0*H0,ph=rn()*6;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,Z=new Float32Array(N0).fill(-1e9),K=new Uint8Array(N0),V=new Float32Array(N0),LY=new Float32Array(N0);
  const put=(x,y,dep,k,v,ly)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;if(dep<Z[q])return;Z[q]=dep;K[q]=k;V[q]=v;LY[q]=ly||0};
  // the footprint: a squarish blob with a wobbling, bitten edge; the height falls off steeply at the edge (a face), the top lumpy (tussocks)
  const rx=fw*.5-1,ry=fd*.5-1,rad=a=>1+.05*Math.sin(3*a+ph)+.04*Math.sin(5*a+ph*2.1)+.04*Math.sin(11*a+ph*.7)/* a block of old peat, its corners eaten round, its edge bitten */,
    ht=(px,py)=>{const a=Math.atan2(py/ry,px/rx),e=Math.pow(Math.pow(Math.abs(px/rx),4)+Math.pow(Math.abs(py/ry),4),1/4)/rad(a);if(e>1)return-1;const top=h*(1+.05*Math.sin(px*.35+ph)*Math.sin(py*.5+ph*1.3))+(gVN(px*.3+40,py*.35,R.sd&255)-.5)*2.4;return e>.9?top*(1-Math.pow((e-.9)/.1,3)*.12):top}/* flat-topped, tussocky, the face near sheer */;
  // back to front: each footprint point a column of face from the ground to its top, its top pixel the moss
  for(let py=-ry-2;py<=ry+2;py+=.5)for(let px=-rx-2;px<=rx+2;px+=.5){const z=ht(px,py);if(z<0)continue;const gy=cy+py;
    const zn=ht(px,py+1),zl=ht(px-1,py),edgeS=zn<0||zn<z-2;/* the near (south) face shows */
    for(let s=0;s<=z;s+=.5){const top=s>z-1.2;if(!top&&!edgeS&&s<z-2)continue;const sx=cx+px,sy=gy-s;
      if(top){const sl=(z-(zl<0?z-3:zl))*.4-((zn<0?z-3:zn)-z)*.2;put(sx,sy,gy+.01,2,.45+sl*.25+(gVN(px*.5,py*.5,77)-.5)*.3,0)}
      else{const lip=s>z-3.2;/* the moss lip overhangs: a dark undercut right under it */put(sx,sy,gy,lip?3:1,.3+.25*Math.sin(px*.15+ph)+(px<0?.08:-.04),z-s)}}}
  // crumbs and fibres at the foot, fallen from the face
  for(let i=0,n=4+Math.floor(rn()*5);i<n;i++){const a=.15+rn()*(Math.PI-.3),px=Math.cos(a)*(rx+1+rn()*3),py=Math.sin(a)*(ry*.9+rn()*2),r=.8+rn()*1.6;for(let y=-r;y<=r;y+=.5)for(let x=-r;x<=r;x+=.5)if(x*x+y*y*2<=r*r)put(cx+px+x,cy+py+y*.6-r*.5,cy+py+5,4,.25+(y<0?.2:0),0)}
  // colour: the face in layers of peat (dark bands, paler bands, fibre flecks), the undercut black, the top sphagnum moss with tufts of dead sedge
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+R.sd%997+s*3.1)*43758.5453;return v-Math.floor(v)};
  for(let q=0;q<N0;q++){if(!K[q])continue;const x=q%W0,y=(q/W0)|0,o=q*4,k=K[q];let C,v=V[q];
    if(k===1){const band=Math.floor((LY[q]+gVN(x*.2,0,R.sd&63)*2)/2.2)%3;v+=band===0?-.14:band===1?.06:-.03;if(hs(x,y,1)<.07)v-=.2;if(hs(x,y,2)>.96)v+=.18;/* fibres and pale specks */if(LY[q]>h-6)v-=.12*(LY[q]-(h-6))/6;/* damp, dark toward the foot */C=BOG_PEAT[Math.max(0,Math.min(3,Math.round(v*4.2)))]/* dark old peat in layers */}
    else if(k===3){C=hs(x,y,3)<.5?[6,6,10]:BOG_PEAT[0]}
    else if(k===4){C=BOG_PEAT[Math.max(0,Math.min(3,Math.round(v*5)))]}
    else{const dead=gVN(x*.3,y*.6,R.sd&127)>.6&&hs(x,y,5)<.75,lip=!K[q+W0]||K[q+W0]===3||K[q+W0]===1;if(dead){C=BOG_PEAT[Math.max(2,Math.min(4,Math.round(v*5)+(lip?1:0)))]/* dead sedge: straw streaks */}else{const gi=Math.max(1,Math.min(4,Math.round(v*3.4+.6+(hs(x,y,4)-.5)*.9)+(lip?1:0)));C=GHM[gi].match(/\w\w/g).map(s=>parseInt(s,16))}}/* sphagnum and sedge, the near lip catching the light */
    D[o]=C[0];D[o+1]=C[1];D[o+2]=C[2];D[o+3]=255}
  g.putImageData(id,0,0);let ty=H0;for(let q=0;q<N0;q++)if(K[q]){ty=(q/W0)|0;break}
  return R.hart={c,W0,H0,ay:cy,hz:Math.ceil(h)+2,ty}}
const BOG_HAGS=[['hag',3,2,1013],['hag',4,2,2027],['hag',2,2,3041],['hag',3,1,4057],['hag',4,3,5077]];/* [type, w, d, seed]: footprints in tiles */
function gDrawHag(Rk){const A=gHagArt(Rk),u=Math.max(1,Math.round(TS/16)),wx=Rk.x+Rk.w/2,wc=Rk.y+Rk.d/2,wy=Rk.y+Rk.d,dx=X(wx)-A.W0/2*u,dy=Y(wc)-A.ay*u;gTarget(Rk.x,Rk.x+Rk.w,wy-A.H0/16,wy,0);
  gProp(A.c,A.W0,A.H0,dx,dy,wx,wy-.05,A.hz/16,false,.6,undefined,.5);nesUmber(A.c,0,0,A.W0,A.H0,Math.round(dx),Math.round(dy),A.W0*u,A.H0*u);gMoonDraw(gMoonRim(A.c,{top:1}),dx,dy,u,wx-A.W0/32,wc-A.ay/16,wy-.3)}
piece('peat_hag',{kind:'prop',label:'Peat hag',studio:['peat_hag'],art:gHagArt,drawnBy:'gDrawHag (src/outdoors/bog.js); placed like the forest\'s boulders (gardenProps, gard.rocks with hag:1; gard.hags lists them)'});
// ---- the bog snag: a stunted dead tree, short and twisted, broken off or ending in a dead point with a few bare limbs (gTreeSimple with T.bog).
// Only a few in the whole bog, so it reads apart from the forest (owner, Dec 10). The forest's tree light and collision (trunk only).
piece('bog_snag',{kind:'prop',label:'Bog snag (stunted dead tree)',studio:['bog_snag'],art:gTreeSimple,drawnBy:'gDrawTree (src/outdoors/grass.js), gTreeSimple with T.bog; placed by the bog recipe (gardenProps), gard.snags lists them'});
// ---- the peat cutting: where the forest has rock ledges, straight-edged banks where peat was dug out, a layered dark face with spade marks
// (ldgArt with gard.bog). Exactly the forest's ledge rules and code (src/world/ledges.js).
piece('peat_cutting',{kind:'terrain',label:'Peat cutting',studio:['peat_cutting'],drawnBy:'ldgDrawRow (src/world/ledges.js) with the bog\'s peat art (ldgArt, gard.bog); LDG.cuts lists them'});
// ---- the boardwalk: old planks laid across the trail on posts over the wet peat, sagging, some missing (where the forest has its dirt trail).
// Baked once for the whole map at 16 px a tile, drawn with the ground, marked as wood in the furniture mask so it takes the walnut ramp.
function bogBoardArt(){const G=gard;if(G.bwA!==undefined)return G.bwA;const S=16,P=G.path;let x0=W,y0=H,x1=-1,y1=-1;for(let k=0;k<N;k++)if(P[k]){const x=k%W,y=(k/W)|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  if(x1<0)return G.bwA=null;x0--;x1++;y1++;const W0=(x1-x0+1)*S,H0=(y1-y0+1)*S,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const WD=[[24,18,14],[36,24,18],[63,43,35],[81,57,45],[103,75,59]]/* the walnut ramp, darkest first: #241814 #3f2b23 #51392d #674b3b */,put=(x,y,C)=>{if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255},
    on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&P[x+y*W]===1,hs=(a,b,s)=>{const v=Math.sin(a*12.9898+b*78.233+s*7.13)*43758.5453;return v-Math.floor(v)};
  // a plank every 4 px down the walk, across it: its top (3 rows), a dark gap; each plank's ends ragged, the odd one missing or cracked, a few sagging
  for(let py=y0*S;py<(y1+1)*S;py+=4){const ty=Math.floor(py/S);let tx=x0;while(tx<=x1){if(!on(tx,ty)){tx++;continue}let te=tx;while(te+1<=x1&&on(te+1,ty))te++;
      const pi=py>>2,miss=hs(pi,tx,1)<.07,a=tx*S-Math.round(hs(pi,tx,2)*4)+1,b=(te+1)*S+Math.round(hs(pi,te,3)*4)-2,sag=hs(pi,tx,4)<.15?1:0;
      if(!miss)for(let x=a;x<=b;x++){const cr=hs(pi,x>>3,5)<.12&&(x&7)===3;for(let r=0;r<3;r++){let v=r===0?3:2;if(r===2)v=1;if(hs(x,py+r,6)<.1)v--;if(hs(pi,x>>2,7)<.08)v=Math.max(0,v-1)/* a dark stain */;if(cr)v=0;const yy=py+r+(sag&&x>a+3&&x<b-3?1:0)-y0*S;put(x-x0*S,yy,WD[Math.max(0,Math.min(4,v))])}
        if(hs(x,py,8)<.05)put(x-x0*S,py+1-y0*S,GHM[2].match(/\w\w/g).map(s=>parseInt(s,16)))/* moss in the grain */}
      // a post under the plank's ends now and then, its top just showing
      if(hs(pi,tx,9)<.2){for(const px of[a-1,b+1])for(let r=0;r<4;r++)put(px-x0*S,py+r-y0*S,r?WD[0]:WD[1])}tx=te+1}}
  g.putImageData(id,0,0);return G.bwA={c,x0,y0,W0,H0}}
function gDrawBoard(i0,i1,j0,j1){const A=bogBoardArt();if(!A)return;const u=Math.max(1,Math.round(TS/16)),sx=Math.max(0,(i0-1-A.x0)*16),sy=Math.max(0,(j0-1-A.y0)*16),ex=Math.min(A.W0,(i1+2-A.x0)*16),ey=Math.min(A.H0,(j1+2-A.y0)*16),w=ex-sx,h=ey-sy;if(w<=0||h<=0)return;
  /* lit like the ground under it: the light at each tile corner, eased across the tile and stepped in a world-fixed dither, black out of the light */
  let S=gDrawBoard.s;if(!S){S=gDrawBoard.s=document.createElement('canvas')}if(S.width<w||S.height<h){S.width=Math.max(S.width,w);S.height=Math.max(S.height,h)}const g=S.getContext('2d');g.clearRect(0,0,S.width,S.height);g.drawImage(A.c,sx,sy,w,h,0,0,w,h);
  const im=g.getImageData(0,0,w,h),D=im.data,tx0=A.x0+(sx>>4),ty0=A.y0+(sy>>4),cw=(w>>4)+2,LC=new Float32Array(cw*((h>>4)+2)).fill(-1),lc=(a,b)=>{const q=a+b*cw;if(LC[q]<0){const x=tx0+a,y=ty0+b;LC[q]=UNLIT?1:Math.min(1,nesLit(x,y,Math.max(0,Math.min(N-1,x+y*W)))*1.25)}return LC[q]};
  for(let y=0;y<h;y++){const b=y>>4,fy=(y&15)/16,ay=A.y0*16+sy+y;for(let x=0;x<w;x++){const q=(x+y*w)*4;if(!D[q+3])continue;const a=x>>4,fx=(x&15)/16,v=(lc(a,b)*(1-fx)+lc(a+1,b)*fx)*(1-fy)+(lc(a,b+1)*(1-fx)+lc(a+1,b+1)*fx)*fy,l=v*5,s0=Math.floor(l),st=Math.min(5,s0+((l-s0)*16>BAY[((A.x0*16+sx+x)&3)+(ay&3)*4]?1:0))/5;D[q]*=st;D[q+1]*=st;D[q+2]*=st}}
  g.putImageData(im,0,0);const dx=Math.round(X(A.x0+sx/16)),dy=Math.round(Y(A.y0+sy/16));ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(S,0,0,w,h,dx,dy,w*u,h*u);ctx.restore();
  if(NESA&&FMK){const f=FMK.g;f.save();f.setTransform(ctx.getTransform());f.imageSmoothingEnabled=false;f.globalAlpha=1;f.drawImage(A.c,sx,sy,w,h,dx,dy,w*u,h*u);f.restore();FMK.any=1}/* wood: the furniture mask's walnut ramp and black outline */}
piece('boardwalk',{kind:'terrain',label:'Boardwalk',studio:['boardwalk'],drawnBy:'gDrawBoard (src/outdoors/bog.js), baked by bogBoardArt along the trail (gard.path) of the bog'});
// ---- the reed bed: the bog's edge. Where the forest packs trunks, a band of tall reeds and bulrushes too thick to get through stands on the
// solid creep and a few tiles past it (the same blocking line as the forest's edge, pushForestEdge), so nothing that blocks is undrawn.
piece('reed_bed',{kind:'edge',label:'Reed bed (bog edge)',studio:['reed_bed'],drawnBy:'gDrawGrass (src/outdoors/garden-draw.js): reeds (gard.weed) on the creep, laid by bogEdge'});
function bogEdge(G){const[rx,ry,rw,rh]=G.rect,RD=GPI('reed'),T=RD.filter(i=>i>=27),rn=Math.random;
  for(let y=Math.max(0,ry-4);y<Math.min(H,ry+rh+4);y++)for(let x=Math.max(0,rx-4);x<Math.min(W,rx+rw+4);x++){const k=x+y*W,inR=x>=rx&&y>=ry&&x<rx+rw&&y<ry+rh;if(inR&&!(G.creep&&G.creep[k]))continue;
    G.grass[k]=2;G.weed[k]=1+(rn()<.7?T[Math.floor(rn()*T.length)]:RD[Math.floor(rn()*RD.length)])}
  // the tiles just inside the line: short reeds thinning out, so the bed doesn't stop on a line either
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(G.creep&&G.creep[k]||solid[k]||G.path[k]||G.wet&&G.wet[k])continue;let n=0;for(const d of[1,-1,W,-W,2,-2,2*W,-2*W])if(G.creep&&G.creep[k+d])n++;if(n&&rn()<.25+n*.1){G.grass[k]=Math.max(G.grass[k],1);G.weed[k]=1+RD[Math.floor(rn()*RD.length)]}}}
// the bog's plants: what the forest's weed recipe put down, swapped for bog plants (sedge stays the grass clumps): cotton grass, heather
// tussocks, sprigs and reeds; nothing broad-leafed, no flowers of the meadow
function bogPlants(G){const OK=new Set([...GPI('reed'),...GPI('sprig'),...GPI('cotton'),...GPI('heather')]),CT=GPI('cotton'),HT=GPI('heather'),SP=GPI('sprig');
  for(let k=0;k<N;k++){const v=G.weed[k];if(!v||OK.has(v-1))continue;const h=ghs(k%W,(k/W)|0,91);G.weed[k]=1+(h<.4?CT[Math.floor(h*10)%CT.length]:h<.75?HT[Math.floor(h*10)%HT.length]:SP[Math.floor(h*10)%SP.length])}}
// ---- the brown peat ground (owner, Dec 11: "looks too similar to the other regions"; chose brown peat ground): the turf is wet black-brown
// peat (bogPeatTex, 16 px a tile, wrapping every 64), and the whole ground is marked like a nest in the furniture mask so the palette pass gives
// it, the straw sedge on it, the hags and the cuttings the nests' umber ramp. Green (moss, sedge, scum) and blue (water) keep their own families.
function bogPeatTex(x,y,S){const h=(a,b,c)=>ghs(((a%S)+S)%S,((b%S)+S)%S,c),vn=(fx,fy,c,g)=>{const ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),q=(a,b)=>h(a*g,b*g,c);return(q(ix,iy)*(1-sx)+q(ix+1,iy)*sx)*(1-sy)+(q(ix,iy+1)*(1-sx)+q(ix+1,iy+1)*sx)*sy};
  const n=vn(x/8,y/8,31,8)*.6+vn(x/4,y/4,32,4)*.4,f=h(x,y,33);/* clods: cells that divide 64, so the repeat has no seam */
  if(n<.34)return f<.5?[6,4,4]:[14,10,8];/* wet hollows: near black */if(f<.06)return[6,4,4];/* pits */if(f>.97)return[78,52,36];/* a pale fibre */
  if(n>.66&&(x+y)%3)return[51,34,26];/* drier tops of the clods */return((x>>1)+(y>>1))&1?[30,20,16]:[34,23,18]}
function bogGroundMask(i0,i1,j0,j1){if(!NESA||!FMK)return;const f=FMK.g;f.save();f.setTransform(ctx.getTransform());f.globalAlpha=.4;f.fillStyle='#0f0';f.fillRect(Math.floor(X(i0-1)),Math.floor(Y(j0-1)),Math.ceil((i1-i0+3)*TS),Math.ceil((j1-j0+8)*TS));f.restore();FMK.any=1}
