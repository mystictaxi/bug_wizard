// THE OLD FOUNTAIN (the forest, about halfway up the old road to the abbey): a big round basin of the walls' blue stone that stood where the
// road to the abbey once ran. Long dry: its water is still and scummed over, water striders skate on it, the rim is broken through on the near
// side (you can wade in), a hooded figure holding out a bowl stands on its plinth in the middle. Round it the road's old paving, broken up and
// grown over, thinning out into the grass; weeds bunched at the rim's foot, moss and creepers on the stone.
// The water is a forest pond (gard.pools, Q.fount: round, scummed over; striders as every pond's); the figure is a grounds statue (gard.statues);
// the rim is drawn here, a tile row at a time (drawGardenRow), so you walk round in front of it and behind it.
// F: {cx,cy (its middle: a tile corner), sd}
//   R, RI    the rim's outside and inside, tiles from the middle          H   the rim's height, art px (a little over his waist)
//   GA, GW   the break in the rim: its direction from the middle, its half-width (radians)
//   PL       how far out the old paving reaches (thinning out)           RING  the walk round the basin, paved and kept bare
//   Y        where up the walk it may stand: the share of the way from the start to the abbey, best at the middle
//   OFF      how far off the trail its middle may stand (tiles) when the trail has no room (the stream, the ledges)
const FTN={R:5,RI:3.85,H:10,GA:Math.PI/2+.42,GW:.27,PL:10.5,RING:1.7,Y:[.3,.7],OFF:11};
piece('old_fountain',{kind:'prop',label:'Old fountain (forest, on the old road)',nostudio:'too big for the studio stage: checked in tools/capture (old-fountain-*.json)',drawnBy:'ftnDrawRow (src/outdoors/old-fountain.js) from drawGardenRow; gard.founts'});
/* the poison stream (src/outdoors/streams.js) and two tiles round it: no paving there */
const ftnNearStream=(G,x,y)=>{const S=G.strmId;if(!S)return false;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const k=x+a+(y+b)*W;if(k>=0&&k<N&&S[k])return true}return false};
const ftnGap=a=>{let d=Math.abs(a-FTN.GA)%(2*Math.PI);if(d>Math.PI)d=2*Math.PI-d;return d};
/* in gardenProps, after the ledges and the stream, before the ponds: find room for it on the trail near the middle of the walk, lay its
   paving, rim and water; nothing else stands in its basin or on its walk (occ) */
function ftnLay(G,rn,occ,mark){G.founts=[];if(!G.forest||G.crag||G.road||!G.abbey||!flOv||!G.trailX)return;const[rx,ry,rw,rh]=G.rect,L=typeof LDG!=='undefined'&&LDG?LDG:null,R=FTN.R,
    ys=L1.start[1],ye=G.abbey.y1+1,FIK=f=>2+FLOORK.indexOf(f),CB=FIK('cobble');
  const room=(cx,cy)=>{const r=R+3.2,E0=L?L.E[cx+cy*W]:0;for(let y=Math.floor(cy-r-1);y<=cy+r;y++)for(let x=Math.floor(cx-r-1);x<=cx+r;x++){if(Math.hypot(x+.5-cx,y+.5-cy)>r)continue;
      if(x<rx+2||y<ry+2||x>=rx+rw-2||y>=ry+rh-2)return false;const k=x+y*W;if(solid[k]||(occ[k]&&Math.hypot(x+.5-cx,y+.5-cy)<R+2.6)||(L&&(L.F[k]||L.RP[k]||L.E[k]!==E0))||(CRY&&CRY.d&&CRY.d[k]))return false}return true};
  /* the nearest spot to the middle of the walk with room, on the trail or just off it (the paving then reaches over the trail) */
  let at=null,best=1e9;const mid=ys+(ye-ys)*(FTN.Y[0]+FTN.Y[1])/2,half=Math.abs(ye-ys)*(FTN.Y[1]-FTN.Y[0])/2;
  for(let cy=Math.round(mid-half);cy<=mid+half;cy++){const tx=Math.round(G.trailX(cy));for(let dx=-FTN.OFF;dx<=FTN.OFF;dx++){const c=Math.abs(cy-mid)+Math.abs(dx);if(c<best&&room(tx+dx,cy)){best=c;at=[tx+dx,cy]}}}
  if(!at)return;const[cx,cy]=at,F={cx,cy,sd:(rn()*1e9)>>>0,cob:[]};G.founts.push(F);
  /* tiles: the rim (where most of the tile is stone), the basin (water, the pond's), the break (paved, walkable), the walk round it, the paving out to PL */
  const cov=(x,y)=>{let n=0;for(let b=0;b<4;b++)for(let a=0;a<4;a++){const px=x+(a+.5)/4-cx,py=y+(b+.5)/4-cy,d=Math.hypot(px,py);if(d>=FTN.RI&&d<=R&&ftnGap(Math.atan2(py,px))>FTN.GW)n++}return n/16},E0=L?L.E[cx+cy*W]:0;
  for(let y=Math.floor(cy-FTN.PL-3);y<=cy+FTN.PL+3;y++)for(let x=Math.floor(cx-FTN.PL-3);x<=cx+FTN.PL+3;x++){if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;const k=x+y*W,d=Math.hypot(x+.5-cx,y+.5-cy);
    if(d<R+.6){G.path[k]=0;G.grass[k]=0;if(cov(x,y)>=.45)solid[k]=11;else if(d>=FTN.RI)flOv[k]=CB;continue}
    if(solid[k]||ftnNearStream(G,x,y)||(L&&(L.F[k]||L.E[k]!==E0))||(CRY&&CRY.d&&CRY.d[k]))continue;/* not over a ledge, the stream or the abbey's flood */
    if(d<R+FTN.RING){flOv[k]=CB;F.cob.push(k);G.path[k]=1;G.grass[k]=0;continue}/* the walk round the basin: bare stone, the trail runs on round it */
    const p=(FTN.PL-d)/2.8+(gVN(x*.42,y*.42,F.sd&1023)-.5)*1.3;if(rn()>=p)continue;flOv[k]=CB;F.cob.push(k);/* the old paving, broken up and thinning out; grass up through it */
    if(G.path[k])continue;G.grass[k]=p>.85?0:p>.5?(rn()<.5?0:1):Math.min(G.grass[k]||1,rn()<.5?1:2)}
  mark(Math.floor(cx-R-2),Math.floor(cy-R-2),2*R+4,2*R+4,0);for(let y=Math.floor(cy-R-3);y<=cy+R+3;y++)for(let x=Math.floor(cx-R-3);x<=cx+R+3;x++)if(Math.hypot(x+.5-cx,y+.5-cy)<R+2.6)occ[x+y*W]=1;
  /* the water: a round pond reaching just under the rim, scummed over but for a patch of open black water */
  G.pools.push({x:cx,y:cy,r:(FTN.RI+.3)*1.15,sx:1/1.15/* round on the ground (gPondD squashes y by 1.15) */,wob:0,fount:1});
  /* the figure in the middle: the grounds' hooded statue holding out its bowl, on its plinth in the water */
  for(let b=-1;b<1;b++)for(let a=-1;a<1;a++)solid[cx+a+(cy+b)*W]=11;G.statues.push({x:cx-1,y:cy-1,w:2,h:2,kind:'bowl',flip:0,big:1,sd:(rn()*1e9)>>>0,ftn:1})}
/* after the weeds: tall weeds bunched against the rim's foot (fewer on the near side, so the stone shows), reeds and sprigs in the break, a few
   sprigs up through the cracks of the walk round it */
function ftnPlants(G,rn){if(!G.founts||!G.founts.length||!G.weed)return;const CB=2+FLOORK.indexOf('cobble'),LT=['litter','litter1','litter2','litter3','mud'].map(f=>2+FLOORK.indexOf(f));
  for(const F of G.founts)for(const k of F.cob)if(LT.includes(flOv[k])&&(G.path[k]||rn()<.8))flOv[k]=CB;/* the leaf litter drifted over the paving (laid after it, round the trees): mostly swept back off it, a few drifts left */
  const R=FTN.R,RD=[...GPI('reed'),...GPI('sprig'),...GPI('dock')],OG=[...GPI('weed'),...GPI('dock'),...GPI('thistle'),...GPI('burdock'),...GPI('umbel'),...GPI('sprig')],SP=GPI('sprig');
  for(const F of G.founts)for(let y=Math.floor(F.cy-R-3);y<=F.cy+R+3;y++)for(let x=Math.floor(F.cx-R-3);x<=F.cx+R+3;x++){const k=x+y*W,d=Math.hypot(x+.5-F.cx,y+.5-F.cy),sn=(y+.5-F.cy)/R,a=Math.atan2(y+.5-F.cy,x+.5-F.cx);if(solid[k])continue;if(G.wet&&G.wet[k]){G.weed[k]=ftnGap(a)<FTN.GW+.3&&rn()<.45?1+RD[Math.floor(rn()*RD.length)]:0;continue}/* the scum lies flat: reeds only where the break lets the bank in */
    if(d<R+.6){if(ftnGap(a)<FTN.GW+.2&&rn()<.55)G.weed[k]=1+RD[Math.floor(rn()*RD.length)];continue}/* in the break */
    if(d<R+1.3&&!G.path[k]){G.grass[k]=2;if(rn()<(sn>.4?.3:.75))G.weed[k]=1+OG[Math.floor(rn()*OG.length)]}
    else if(G.path[k]&&d<R+FTN.RING&&rn()<.12)G.weed[k]=1+SP[Math.floor(rn()*SP.length)]}}
/* after gFeather: grass kept off the paving's stones (its blades are black at night and ate the stones into odd cut shapes); the turf round it
   (feathered by gFeather) meets the last whole stones, and just south of it is short so no tall blades stand up over them */
function ftnCobGrass(G){if(!G.founts||!G.founts.length)return;const CB=2+FLOORK.indexOf('cobble');
  for(const F of G.founts)for(const k of F.cob){if(flOv[k]!==CB||G.path[k])continue;const d=Math.hypot(k%W+.5-F.cx,((k/W)|0)+.5-F.cy);if(d<FTN.R+1.3)continue;
    let e=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(flOv[k+a+b*W]!==CB&&!solid[k+a+b*W])e++;
    G.grass[k]=0;if(G.weed&&!e)G.weed[k]=0;for(let b=1;b<=2;b++){const j=k+b*W;if(j<N&&flOv[j]!==CB&&G.grass[j]>1)G.grass[j]=1}}}/* and short just south of it: tall blades would stand up over the stones */
/* ---- the rim's art: an index per art px (tones on the walls' blue ramp and the moss's greens, 50 black), with the tile row whose depth it is
   drawn at, its ground point and its height (for the light). Plan px (u,v) over the fountain's box, 16 a tile; drawn back to front, so the near
   stone covers what's behind it */
const FTN_TONE={1:['b',1],2:['b',2],3:['b',1],11:['g',2],12:['g',1]};
function ftnCol(v,s){if(v===50)return[0,0,0];const[r,t]=FTN_TONE[v]||FTN_TONE[1];return TWR_RAMP[r][Math.max(0,t-(3-s))]}
function ftnArt(F){if(F.art)return F.art;const R=FTN.R,H=FTN.H,TOP=H+6,bx0=F.cx-R-1,by0=F.cy-R-1,PW=(2*R+2)*16,PH=PW,W0=PW,H0=PH+TOP,sd=F.sd&1023,rn=gRng(F.sd);
  const M=new Int16Array(W0*H0).fill(-1),GR=new Int16Array(W0*H0),PV=new Int16Array(W0*H0),Z=new Int16Array(W0*H0);
  const put=(x,y,k,v,z)=>{if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;M[q]=k;GR[q]=by0+Math.floor((v+.5)/16);PV[q]=v;Z[q]=z};
  const pol=(u,v)=>{const x=(u+.5)/16-R-1,y=(v+.5)/16-R-1;return[Math.hypot(x,y),Math.atan2(y,x)]};
  /* the rim's height at a plan px: 0 where there is no stone; chipped at its edges; at the break it drops away raggedly to rubble */
  const hgt=(u,v)=>{const[d,a]=pol(u,v);if(d<FTN.RI||d>R)return 0;const g=ftnGap(a),jag=(gVN(u*.35,v*.35,sd+5)-.5)*.16;if(g<FTN.GW+jag)return 0;
    let h=H;const br=(g-FTN.GW-jag)/.2;if(br<1)h=Math.max(2,Math.round(H*(.25+.75*br)-gVN(u*.5,v*.5,sd+6)*3));/* the broken ends */
    const e=Math.min((d-FTN.RI)*16,(R-d)*16);if(e<3&&gVN(u*.3,v*.3,sd+7)>.74)h-=3;/* chips out of the edges */return h};
  const blocks=20,crk=new Set([3,8,14,17].map(i=>(i+sd)%blocks));
  const topIx=(u,v,h)=>{const[d,a]=pol(u,v),e1=(R-d)*16,e0=(d-FTN.RI)*16,ang=((a+Math.PI)/(2*Math.PI))*blocks,bi=Math.floor(ang),fr=(ang-bi)*2*Math.PI*d*16/blocks;
    if(fr<1)return 50;/* the joints between the capstones */if(crk.has(bi)){const cp=(ang-bi)*.6+.2+Math.sin(d*2.3+bi)*.08;if(Math.abs((d-FTN.RI)/(R-FTN.RI)-cp*1.4+.2)<.07&&gVN(u*.6,v*.6,sd+bi)>.35)return 50}/* a crack across a stone */
    const ms=gVN(u*.14,v*.14,sd+11)+(v<PH*.45?.12:0)/* the shaded far side mossier */;if(ms>.72)return ms>.8?11:12;if(h<H)return gVN(u*.7,v*.7,sd+2)>.5?3:2;/* broken stone: rough */
    if(e1<2||e0<1.5)return 3;/* the rounded edges */return 2};
  const faceIx=(u,z,h,outer,v)=>{if(z>=h-2)return h<H?3:2;/* the capstone's front edge */if(z===h-3)return 50;/* the shadow under its lip */
    const crs=z<4?0:1,bw=13+((u*7+crs*5)%5),off=crs*6;if(z===3||((u+off)%bw===0))return 50;/* courses and joints */
    if(outer){if(z<1+gVN(u*.3,1,sd+12)*3.5)return gVN(u*.9,z*.9,sd+13)>.5?11:12/* moss up from the ground */}else{if(z<3)return 12;if(z<5&&gVN(u*.8,z,sd+14)>.6)return 11/* algae at the waterline */}
    return 1};
  for(let v=0;v<PH;v++)for(let u=0;u<PW;u++){const h=hgt(u,v);if(!h)continue;const[d]=pol(u,v),outer=d>(FTN.RI+R)/2,last=!hgt(u,v+1);
    if(last||hgt(u,v+1)<h)for(let z=0;z<h;z++){const z0=hgt(u,v+1);if(!last&&z<z0)continue;put(u,v+TOP-z,faceIx(u,z,h,outer||!last,v),v,z)}/* its face, where it shows (the south side of each run of stone) */
    put(u,v+TOP-h,topIx(u,v,h),v,h);
    if(last&&outer){for(const o of[1,2])if((u+v+o)&1||o===1)put(u,v+TOP+o,50,v,0)}/* its shadow on the ground at its foot */}
  /* creepers hanging down the near face (the south half, where the face shows): a stalk wandering down, leaves on it */
  const cr=gRng(F.sd+71);for(let q=0;q<8;q++){const a=.3+q*(Math.PI-.6)/7+(cr()-.5)*.15,d=R-.04,u0=Math.round((Math.cos(a)*d+R+1)*16),v0=Math.round((Math.sin(a)*d+R+1)*16),h=hgt(u0,v0);
    if(!h||ftnGap(a)<FTN.GW+.3||cr()<.25)continue;let x=u0;const len=Math.round(4+cr()*(h-3));for(let z=0;z<len;z++){const yy=v0+TOP-h+z;if(cr()<.3)x+=cr()<.5?-1:1;put(x,yy,z%3===2?11:12,v0,h-z);if(z%3===1){put(x+1,yy,11,v0,h-z);put(x-1,yy,12,v0,h-z)}}}
  /* tufts growing on top of the rim, out of the joints */
  for(let q=0;q<16;q++){const a=cr()*2*Math.PI,d=FTN.RI+.3+cr()*(R-FTN.RI-.6),u0=Math.round((Math.cos(a)*d+R+1)*16),v0=Math.round((Math.sin(a)*d+R+1)*16),h=hgt(u0,v0);if(!h)continue;
    for(let b=0;b<3;b++){const x=u0+b*2-2,tl=2+Math.round(cr()*2);for(let z=1;z<=tl;z++)put(x+(z===tl&&b!==1?(b?1:-1):0),v0+TOP-h-z,z===tl?11:12,v0,h+z)}}
  /* fallen blocks: in the break, out in the grass past it, one half sunk in the water */
  const blk=(bx,by,w,dd,h)=>{for(let v=by;v<by+dd;v++)for(let u=bx;u<bx+w;u++){const e=u===bx||u===bx+w-1;put(u,v+TOP-h,v===by||e?3:gVN(u*.6,v*.6,sd+31)>.7?12:2,v,h)}for(let z=0;z<h;z++)for(let u=bx;u<bx+w;u++)put(u,by+dd-1+TOP-z,z===h-1?3:(u-bx)%7===6?50:1,by+dd-1,z)};
  for(const[dd,da,w,dp,h]of[[R+.05,-.12,13,8,6],[R+.25,.16,10,7,5],[R+1.5,.05,11,8,5],[FTN.RI-.6,.02,12,6,2]]){const a=FTN.GA+da,u=Math.round((Math.cos(a)*dd+R+1)*16-w/2),v=Math.round((Math.sin(a)*dd+R+1)*16-dp/2);blk(u,v,w,dp,h)}
  /* the black outline round it all, at the depth of the stone it rings */
  const O=[];for(let q=0;q<W0*H0;q++){if(M[q]>=0)continue;const x=q%W0,y=(q/W0)|0;for(const n of[x>0?q-1:-1,x<W0-1?q+1:-1,q-W0,q+W0])if(n>=0&&n<W0*H0&&M[n]>=0&&M[n]!==50){O.push([q,n]);break}}
  for(const[q,n]of O){M[q]=50;GR[q]=GR[n];PV[q]=PV[n];Z[q]=Z[n]}
  /* split by depth row and by side of the middle (each half lit and rimmed as its own piece) */
  const rows=new Map();for(let q=0;q<W0*H0;q++){if(M[q]<0)continue;const x=q%W0,y=(q/W0)|0,key=GR[q]*2+(x>=PW/2?1:0);let P0=rows.get(key);if(!P0)rows.set(key,P0={j:GR[q],x0:x,y0:y,x1:x,y1:y,q:[]});P0.q.push(q);P0.x0=Math.min(P0.x0,x);P0.x1=Math.max(P0.x1,x);P0.y0=Math.min(P0.y0,y);P0.y1=Math.max(P0.y1,y)}
  for(const P0 of rows.values()){P0.w=P0.x1-P0.x0+1;P0.h=P0.y1-P0.y0+1;P0.c=document.createElement('canvas');P0.c.width=P0.w;P0.c.height=P0.h;P0.g=P0.c.getContext('2d');P0.id=P0.g.createImageData(P0.w,P0.h)}
  const byRow=new Map();for(const P0 of rows.values()){if(!byRow.has(P0.j))byRow.set(P0.j,[]);byRow.get(P0.j).push(P0)}
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d');
  return F.art={M,GR,PV,Z,W0,H0,PW,TOP,bx0,by0,byRow,c,g,id:g.createImageData(W0,H0),L:new Float32Array(Math.ceil(W0/4)*Math.ceil(H0/4)),cw:Math.ceil(W0/4),fn:-1}}
/* drawn in the garden's row pass: the rim's stone whose depth is row j. Lit like the tower (src/outdoors/bog-tower.js): the light at each
   4 px square's own ground point and height (wallLight), stepped hard down the ramp toward black, so firelit stone stays blue */
function ftnDrawRow(F,j,i0,i1){const A=ftnArt(F),L0=A.byRow.get(j);if(!L0||F.cx+FTN.R+2<i0||F.cx-FTN.R-2>i1)return;const u=Math.max(1,Math.round(TS/16)),ox=Math.round(X(A.bx0)),oy=Math.round(Y(A.by0))-A.TOP*u;
  if(A.fn!==draw.fn){/* once a frame: the whole rim lit, each piece's px copied out of it */A.fn=draw.fn;const M=A.M,cw=A.cw,L=A.L,D=A.id.data;L.fill(-1);D.fill(0);
    for(let q=0;q<M.length;q++){const v=M[q];if(v<0)continue;const x=q%A.W0,y=(q/A.W0)|0;let s=3;if(!UNLIT&&v!==50){const c=(x>>2)+(y>>2)*cw;let l=L[c];if(l<0)l=L[c]=wallLight(A.bx0+(x+.5)/16,A.by0+(A.PV[q]+.5)/16,A.Z[q]/16)[0];s=Math.max(0,Math.min(3,Math.floor(l*3.6+TWR_BAY[(x&3)+(y&3)*4]/16)))}
      const col=ftnCol(v,s),p=q*4;D[p]=col[0];D[p+1]=col[1];D[p+2]=col[2];D[p+3]=255}
    A.g.putImageData(A.id,0,0);A.dirty=new Set()}
  for(const P0 of L0){if(!A.dirty.has(P0)){A.dirty.add(P0);const S=A.id.data,D=P0.id.data;D.fill(0);for(const q of P0.q){const x=q%A.W0,y=(q/A.W0)|0,p=((x-P0.x0)+(y-P0.y0)*P0.w)*4,o=q*4;D[p]=S[o];D[p+1]=S[o+1];D[p+2]=S[o+2];D[p+3]=255}P0.g.putImageData(P0.id,0,0)}
    const dx=ox+P0.x0*u,dy=oy+P0.y0*u,wx0=A.bx0+P0.x0/16,wx1=A.bx0+(P0.x1+1)/16,cx=(wx0+wx1)/2;
    gTarget(wx0,wx1,j+1-(P0.h/16),j+1,0);/* stone never goes see-through */ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(P0.c,dx,dy,P0.w*u,P0.h*u);
    /* the torch's rim on the rim as one shape (no seams between the pieces): the whole silhouette rimmed, kept to this piece's box */
    ctx.beginPath();ctx.rect(dx,dy,P0.w*u,P0.h*u);ctx.clip();rimLight(cx,j+.6,FTN.H/16,ox,oy,A.W0*u,A.H0*u,()=>{ctx.imageSmoothingEnabled=false;ctx.drawImage(A.c,ox,oy,A.W0*u,A.H0*u)},{lvp:[[wx0,j+1.4],[cx,j+1.4],[wx1,j+1.4],[cx,j-.4]]});ctx.restore()}}
/* ---- the centrepiece: a round drum standing up out of the water, a shaft, a shallow bowl on it (broken on one side, dry, mossed), and in the
   bowl a chibi hooded figure tipping an urn, the green stain still running down its robe where the water once poured. Round things round: each
   drum is a circle on the ground (1:1 oblique), its side's foot the near half of that circle, so it meets the water in a curve, never a flat
   line. Index art on the rim's ramp, lit the same way, drawn at the middle's row (you wade round behind it and it hides you) */
const FTC={DR:11,DH:14/* the plinth: radius, height (art px) */,FIG:28/* the figure, a little under his height */,ALG:[3,6,13]/* algae: always this high off the water, up to this in most places, the longest runs */};
/* built as a stack of round solids, painted far to near (y+z), so every round part meets what is under it in a curve: the drum's foot is the
   near half of its circle in the water, the shaft and the figure stand in round footings, nothing ends on a flat line */
function ftnCentre(F){if(F.ctr)return F.ctr;const C=FTC,W0=36,oy=C.DH+C.FIG+4,H0=oy+C.DR+4,ox=18,sd=(F.sd+7)&1023;
  const N=W0*W0*(oy+2),R0=W0>>1;const V=new Uint8Array(N),vi=(x,y,z)=>(x+R0)+(y+R0)*W0+z*W0*W0,inb=(x,y,z)=>x>=-R0&&x<R0&&y>=-R0&&y<R0&&z>=0&&z<oy+2;
  const set=(x,y,z,m)=>{if(inb(x,y,z))V[vi(x,y,z)]=m},get=(x,y,z)=>inb(x,y,z)?V[vi(x,y,z)]:0;
  /* m: 1 stone, 2 figure's stone, 3 the face's hollow (black) */
  const lathe=(z0,z1,rf,m,cx=0,cy=0)=>{for(let z=z0;z<z1;z++){const r=rf(z);if(r<=0)continue;for(let y=-Math.ceil(r);y<=r;y++)for(let x=-Math.ceil(r);x<=r;x++)if(Math.hypot(x,y)<=r)set(x+cx,y+cy,z,m)}};
  lathe(0,C.DH,z=>C.DR+(z<2?1:z>C.DH-3?.8:-.4),1);/* the plinth, footed and capped */
  const hz=C.DH;
/* the figure: a hooded monk standing on it, hands folded in his sleeves; chibi (big hood, short robe) */
  const fz=hz,rb=z=>{const t=(z-fz)/12;return 4.6-t*1.8};lathe(fz,fz+12,rb,2);
  lathe(fz+7,fz+11,z=>1.8,2,0,3);/* his hands folded in his sleeves *//* the sleeves, folded in front */
  const hc=fz+17;for(let z=hc-6;z<=hc+6;z++)for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++)if(Math.hypot(x,y,(z-hc)*1.05)<=6)set(x,y,z,2);/* the hood */
  for(let z=hc+4;z<hc+9;z++){const r=2.4-(z-hc-4)*.45,yc=-1-(z-hc-4)*.9;lathe(z,z+1,()=>r,2,0,Math.round(yc))}/* its point, bent back */
  for(let z=hc-3;z<=hc+5;z++)for(let y=0;y<=7;y++)for(let x=-4;x<=4;x++){const e=Math.hypot(x*1.15,(z-hc-1.5)*1.25);if(e<3.4&&get(x,y,z)===2)set(x,y,z,y>2?0:z>hc+1?3:5)}/* the face, a dark hollow */
  /* paint far to near */
  const M=new Int16Array(W0*H0).fill(-1),Z=new Int16Array(W0*H0),DP=new Int16Array(W0*H0).fill(-999);
  const alg=(x,y,z)=>{const a=Math.atan2(y,x),v=gVN(a*4.2+9,z*.08,sd),w=gVN(a*11,1.7,sd+5);const top=C.ALG[0]+v*(C.ALG[1]-C.ALG[0])+(w>.62?(w-.62)*2.6*(C.ALG[2]-C.ALG[1]):0);return z<top};
  for(let z=0;z<oy+2;z++)for(let y=-R0;y<R0;y++)for(let x=-R0;x<R0;x++){const m=get(x,y,z);if(!m)continue;
    const sx=ox+x,sy=oy+y-z;if(sx<0||sy<0||sx>=W0||sy>=H0)continue;const q=sx+sy*W0,dp=y+z;if(dp<DP[q])continue;
    const up=!get(x,y,z+1),r=Math.hypot(x,y)||1;let k;
    if(m===3)k=50;else if(m===5)k=1;else if(m===4)k=gVN(x*.6,y*.6,sd+4)>.66?11:12;/* the basin's scum */else if(up){const hol=0;k=m===1&&z===C.DH-1?(gVN(x*.5,y*.5,sd+6)>.58?(gVN(x,y,sd+2)>.5?11:12):Math.hypot(x,y)>C.DR-.5?2:1):gVN(x*.35,y*.35+z,sd)>.64?(gVN(x,y,sd+2)>.5?11:12):hol?1:2}/* tops: light lips, the dish's hollow dark, moss in patches */
    else{const lt=-x/r*.75+y/r*.35;k=lt>(m===2?-.15:.45)?2:lt>-.85?1:50;if(get(x,y+1,z+1)&&!get(x,y+1,z))k=50;/* the shadow line under a lip */if(m===6){const ux=x+2,uy=y-5,ur=Math.hypot(ux,uy)||1,ul=-ux/ur*.75+uy/ur*.35;k=ul>.2?2:ul>-.7?1:50}if(m===1&&k===50&&get(x,y+1,z))k=1;if(m===1&&alg(x,y,z))k=k===2?11:12;else if(gVN(x*.5,z*.25,sd+9)>.7&&z<C.DH)k=k===2?11:12}/* sides lit on the left, algae up from the water and in runs */
    M[q]=k;Z[q]=z;DP[q]=dp}
  /* black lines where a near part stands against a far one, and round it all */
  const O=[];for(let q=0;q<W0*H0;q++){const x=q%W0;for(const n of[x>0?q-1:-1,x<W0-1?q+1:-1,q-W0,q+W0]){if(n<0||n>=W0*H0)continue;if(M[q]<0&&M[n]>=0&&M[n]!==50||M[q]>=0&&M[n]>=0&&DP[n]-DP[q]>3&&M[q]!==50){O.push([q,n]);break}}}for(const[q,n]of O){M[q]=50;Z[q]=Z[n]}
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d');
  return F.ctr={M,Z,W0,H0,ox,oy,c,g,id:g.createImageData(W0,H0),L:new Float32Array(Math.ceil(W0/4)*Math.ceil(H0/4)),fn:-1}}
function ftnDrawStatue(S){const F=gard.founts.find(f=>f.cx===S.x+1&&f.cy===S.y+1)||gard.founts[0];if(!F)return;const A=ftnCentre(F),u=Math.max(1,Math.round(TS/16)),dx=Math.round(X(F.cx))-A.ox*u,dy=Math.round(Y(F.cy))-A.oy*u,W0=A.W0,cw=Math.ceil(W0/4);
  if(A.fn!==draw.fn){A.fn=draw.fn;A.L.fill(-1);const D=A.id.data;for(let q=0;q<A.M.length;q++){const v=A.M[q],p=q*4;if(v<0){D[p+3]=0;continue}const x=q%W0,y=(q/W0)|0;let s=3;
      if(!UNLIT&&v!==50){const c=(x>>2)+(y>>2)*cw;let l=A.L[c];if(l<0)l=A.L[c]=wallLight(F.cx+(x-A.ox)/16,F.cy+.9,A.Z[q]/16)[0];s=Math.max(0,Math.min(3,Math.floor(l*5.5+TWR_BAY[(x&3)+(y&3)*4]/16)))}
      const col=ftnCol(v,s);D[p]=col[0];D[p+1]=col[1];D[p+2]=col[2];D[p+3]=255}A.g.putImageData(A.id,0,0)}
  gTarget(F.cx-1.2,F.cx+1.2,F.cy+1-A.H0/16,F.cy+1,1);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(A.c,dx,dy,W0*u,A.H0*u);ctx.restore();
  rimLight(F.cx,F.cy+.9,(A.oy)/16,dx,dy,W0*u,A.H0*u,()=>{ctx.imageSmoothingEnabled=false;ctx.drawImage(A.c,dx,dy,W0*u,A.H0*u)},{lvp:[[F.cx-1.5,F.cy+1.3],[F.cx,F.cy+1.5],[F.cx+1.5,F.cy+1.3],[F.cx,F.cy-1.5]]})}
