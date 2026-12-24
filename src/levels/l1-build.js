function genL1(){const mr=Math.random;Math.random=seedRng(mapSeed||7);try{if(CRM)cryptLayout(L1);/* the crypt: a maze for this seed, written into the level (src/levels/crypt.js) */genL10();if(CRM){cryptDress();cryptWater();cryptBones()}if(INM)inWater()}finally{Math.random=mr}}
function genL10(){solid=new Uint8Array(N);cellOf=new Uint8Array(N);ftheme=[];
  L1R=L1.rooms.map(([id,name,kind,g,role,wing,rot,rects,floor,out],i)=>{let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const[x,y,w,h]of rects){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+w);y1=Math.max(y1,y+h)}
    return{i,id,name,kind,g,role,wing,rot,rects,floor,out,x:x0,y:y0,w:x1-x0,h:y1-y0,H:GRADE[g]}});
  const room=new Int16Array(N).fill(-1);
  for(const r of L1R){{const f=r.floor;ftheme.push(f?2+FLOORK.indexOf(f):r.g==='chamber'?0:1)}for(const[rx,ry,rw,rh]of r.rects)for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){room[x+y*W]=r.i;cellOf[x+y*W]=r.i}}
  outMask(room,L1R);
  const inRoom=(r,x,y)=>r.rects.some(([rx,ry,rw,rh])=>x>=rx&&x<rx+rw&&y>=ry&&y<ry+rh);L1R.forEach(r=>r.has=(x,y)=>inRoom(r,x,y));
  // walls hug the floor; everything else is void (black). Exterior void is whatever the map edge reaches.
  const near=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const xx=x+a,yy=y+b;if(xx>=0&&yy>=0&&xx<W&&yy<H&&room[xx+yy*W]>=0)return true}return false};
  const ext=new Uint8Array(N);{const st=[];for(let x=0;x<W;x++)st.push(x,x+(H-1)*W);for(let y=0;y<H;y++)st.push(y*W,W-1+y*W);
   while(st.length){const k=st.pop();if(ext[k])continue;const x=k%W,y=(k/W)|0;if(room[k]>=0||near(x,y))continue;ext[k]=1;if(x>0)st.push(k-1);if(x<W-1)st.push(k+1);if(y>0)st.push(k-W);if(y<H-1)st.push(k+W)}}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W;solid[k]=room[k]>=0?0:near(x,y)?1:12}
  pit=new Uint8Array(N);chasms=[];for(const[dx,dy,dw,dh]of L1.drop){const gi=L1R.findIndex(r=>r.kind==='hall'&&r.rects.some(([x,y,w])=>dx<x+w&&x<dx+dw&&y===dy+dh+1));for(let y=dy;y<dy+dh;y++)for(let x=dx;x<dx+dw;x++){const k=x+y*W;pit[k]=1;solid[k]=9;cellOf[k]=Math.max(0,gi)}}
  for(const o of L1.ladders||[])if(o.to)for(let a=0;a<2;a++){const k=o.to[0]+a+o.to[1]*W;pit[k]=1;solid[k]=9}/* a ladder's hatch in the floor above (src/world/ladders.js) */
  // the edges: each wall tile takes the first rule in levels/edges.json whose touches it has (an indoor region, an outdoor one, the outside), and from it its piece and height.
  // Then the view rule: walls with nothing but black below them, and the south walls of halls, stay low (you see their top) so they never hide the space behind.
  wallH=new Float32Array(N);edgeOf=new Uint8Array(N).fill(255);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W;if(solid[k]!==1)continue;let h=0,out=false,tIn=false,tOut=false;const wg=new Set();
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const xx=x+a,yy=y+b;if(xx<0||yy<0||xx>=W||yy>=H){out=true;continue}const j=xx+yy*W;if(room[j]>=0){const R=L1R[room[j]];h=Math.max(h,R.H);if(R.out)tOut=true;else tIn=true;wg.add(R.wing);if(!cellOf[k])cellOf[k]=room[j]}if(ext[j]&&(!a||!b))out=true}
    const ei=edgeRule(tIn,tOut,out,wg),E=ei>=0?EDGES.rules[ei]:null;edgeOf[k]=ei>=0?ei:255;const eh=!E?(h||GRADE.chamber):E.height==='outer'?GRADE.outer:E.height==='grade'?(h||GRADE.chamber):+E.height;
    // (looking up past a thin gap too: a wall a couple of rows below a hall would still stand over its floor)
    let up=-1;for(let q=1;q<=3&&y-q>=0;q++){const j=k-q*W;if(room[j]>=0){up=room[j];break}}const low=(y+1<H&&solid[k+W]===12)||(up>=0&&L1R[up].kind==='hall');wallH[k]=low?.6:eh;if(E&&E.edge==='treeline'){solid[k]=11;wallH[k]=0}/* a treeline is no wall: an invisible blocker, the trunks along it are the forest's own (gardenLayout) */}
  for(let k=0;k<N;k++)if(solid[k]===12)wallH[k]=99;
  balRail=new Uint8Array(N);{const bi=L1R.findIndex(r=>r.id==='balcony');if(bi>=0)for(let k=W;k<N-W;k++){if(solid[k]!==1)continue;let mine=false,other=false;for(const d of[1,-1,W,-W,W+1,W-1,1-W,-1-W]){const j=k+d;if(room[j]===bi)mine=true;else if(room[j]>=0)other=true}if(mine&&!other){wallH[k]=.25;balRail[k]=1}}}
  doors=[];blockers=[];blockOf=new Int16Array(N).fill(-1);
  const blk=(st,msg,ex)=>{blockers.push(Object.assign({st,msg:msg||L1MSG[st],c:st==='spores'?'#ff6aa0':'#c8c8e0',cd:0},ex||{}));return blockers.length-1};
  const gHall=L1R.findIndex(r=>r.id==='great');for(const[x,y,w,hz,st0,msg0,dop]of L1.doors){const toHall=hz?(room[x+(y+1)*W]===gHall||room[x+(y-1)*W]===gHall):(room[x+1+y*W]===gHall||room[x-1+y*W]===gHall),st=BOSSL&&st0==='open'&&toHall?'sealed':st0,msg=BOSSM&&st!==st0?'Shut for the boss test.':st!==st0?'Shut from the hall side. Something heavy moves behind it.':msg0;const wd=st==='wood'||st==='locked'||st==='iron',d={x,y,horiz:!!hz,w,to:dop&&dop.to||null/* leads to another map (the forest's abbey doors) */,pal:dop&&dop.pal||null,iron:!!(dop&&dop.iron)/* iron-framed: opens, won't burn */,st:st==='open'||wd?null:st,ajar:0,hall:st!==st0,wd:wd?st:null,flat:!!(dop&&dop.flat)/* flat-topped doorway: a lintel, no arch */,tor:dop&&dop.tor||null/* an interior's door: torches on its jambs, lit or not (scons) */,low:!!(dop&&dop.low)/* a low doorway, about half as high */};/* wood, locked: an open arch hung with a wooden door (wdPlace, below) */doors.push(d);const stops=!!d.st;if(stops)d.bi=blk(d.st,msg,{door:d});
    for(let q=0;q<w;q++){const k=hz?x+q+y*W:x+(y+q)*W,o1=hz?k+W:k+1,o2=hz?k-W:k-1;solid[k]=stops?11:0;cellOf[k]=room[o1]>=0?room[o1]:Math.max(0,room[o2]);if(stops)blockOf[k]=d.bi}}
  apBar=null;if(L1.bar){const B=L1.bar,ry0=L1R[0].y;apBar=new Uint8Array(N);for(let y=ry0;y<=B.y1;y++)for(let x=B.x0;x<=B.x1;x++){if(!(x===B.x0||x===B.x1||y===B.y1))continue;const k=x+y*W;if(room[k]<0||solid[k])continue;solid[k]=11;apBar[k]=1}/* invisible: solid 11 with no furniture draws nothing */
    if(L1.frontH)for(let x=0;x<W;x++){const k=x+(ry0-1)*W;if(solid[k]===1)wallH[k]=L1.frontH}}
  /* south walls: a tile with floor just north stands full height only where it is also the north wall of floor just south (or joins such a run);
     door posts, corners and stubs with wall below are cut low like the rest of the run */
  {const fl=k=>solid[k]===0||solid[k]===11,sw=k=>solid[k]===1&&fl(k-W)&&wallH[k]>.61&&wallH[k]<50,just=k=>sw(k)&&fl(k+W),cut=[];
   for(let k=W;k<N-W;k++)if(sw(k)&&!just(k)&&!just(k-1)&&!just(k+1))cut.push(k);for(const k of cut)wallH[k]=.6}
  lvl=new Uint8Array(N);stair=new Uint8Array(N);railGap=new Uint8Array(N);LDG=null;sporeWells=[];
  for(const[x,y,w,h,dir,st]of L1.stairs){for(let b=0;b<h;b++)for(let a=0;a<w;a++){const k=x+a+(y+b)*W;stair[k]=1;lvl[k]=dir==='up'?2:1}
    if(st==='spores')sporeWells.push({x0:x,x1:x+w,y0:y,h,stopY:y+h-1.6,bi:blk('spores')})}
  {sdir=new Uint8Array(N);const G2=L1.grand,fill=(rs,f)=>{for(const[x,y,w,h]of rs)for(let b=0;b<h;b++)for(let a=0;a<w;a++)f(x+a+(y+b)*W)};
   fill(G2.plat,k=>{lvl[k]=2});fill(G2.ledge,k=>{lvl[k]=1});fill(G2.up,k=>{lvl[k]=2;stair[k]=1});for(const[x,y,w,h,dir]of G2.side)fill([[x,y,w,h]],k=>{lvl[k]=2;stair[k]=1;sdir[k]=dir});
   // steps run on under the railing beside the flight, not beside the landing
   fill(G2.banister,k=>{solid[k]=11;lvl[k]=2;if(G2.up.some(([ux,uy,uw,uh])=>{const y=(k/W)|0;return y>=uy&&y<uy+uh}))stair[k]=1});fill(G2.front,k=>{solid[k]=11;lvl[k]=2});fill(G2.mass,k=>{solid[k]=11});
   for(const d of doors)if(d.st==='gate')for(let q=0;q<d.w;q++)lvl[d.x+q+d.y*W]=2;
   // walls beside the raised floor count as raised too, so railings only run where there's a drop
   for(let k=W;k<N-W;k++)if(lvl[k]===2&&!solid[k])for(const d of[1,-1,W,-W])if(solid[k+d]===1||solid[k+d]===6)lvl[k+d]=2;
   grandMask=new Uint8Array(N);for(const g of[G2.plat,G2.up,G2.side,G2.front,G2.mass,G2.banister])fill(g.map(r=>r.slice(0,4)),k=>{grandMask[k]=1});
   const sb=blk('spores');for(const[x,y,w,h,sx,dir]of G2.wells)sporeWells.push({x0:x,x1:x+w,y0:y,y1:y+h,h,stopX:sx,dir,bi:sb})}
  // the chapel's chancel: the east end and the apse raised 0.8 tile on a platform, three wide steps up across the nave on its west side;
  // an inlaid runner down the centre aisle from the west door to the steps
  daisLift=null;flOv=null;{const nv=L1R.find(r=>r.id==='nave');if(nv){const[x,y,w,h]=nv.rects[0],xd=x+w-8,ay=y+Math.floor(h/2),FI=f=>2+FLOORK.indexOf(f);daisLift=new Float32Array(N);flOv=new Int16Array(N).fill(-1);
    for(const[rx,ry,rw,rh]of nv.rects)for(let yy=ry;yy<ry+rh;yy++)for(let xx=Math.max(rx,xd-3);xx<rx+rw;xx++){const k=xx+yy*W;if(xx<xd){daisLift[k]=(xx-xd+4)*.2;stair[k]=1;lvl[k]=2}else{daisLift[k]=.8;lvl[k]=2;flOv[k]=FI('flag')}}
    for(let k=W;k<N-W;k++)if(daisLift[k])for(const d of[1,-1,W,-W])if(solid[k+d])lvl[k+d]=2;// the walls round it count as raised, so no railings run along them
    for(let yy=ay-2;yy<=ay+2;yy++)for(let xx=x;xx<xd-3;xx++)flOv[xx+yy*W]=FI('inlaid')}}
  furn=new Uint8Array(N);fdir=new Uint8Array(N);fheat=new Float32Array(N);fburn=new Float32Array(N);fgen=new Uint8Array(N);fcaught=new Uint8Array(N);smoulder=[];igniteQ=[];water=new Uint8Array(N);wpools=[];burning=[];bones=[];loot=[];closets=[];altars=[];fountains=[];
  covers=[];coverOf=new Int16Array(N).fill(-1);runners=[];runAt=new Int16Array(N).fill(-1);nests=[];feast=new Uint8Array(N);
  /* no fallen stone heaps outdoors (owner, Dec 6): the balustrades run whole */
  // barricades: furniture wedged against the doors; it doesn't burn, blow or let anything through
  {const PILE=[FT.CRATE,FT.TABLE,FT.BARREL,FT.CHAIR,FT.SHELF,FT.CRATE,FT.PEW,FT.BED];
   for(const[dx,dy,rows]of L1.piles){const bi=doors.find(d=>d.x===dx&&d.y===dy).bi;for(const[x,y,len]of rows)for(let q=0;q<len;q++){const k=x+q+y*W;if(solid[k]||room[k]<0)continue;if((q===0||q===len-1)&&Math.random()<.5)continue;solid[k]=11;furn[k]=PILE[Math.floor(Math.random()*PILE.length)];fdir[k]=Math.floor(Math.random()*4);blockOf[k]=bi}}}
  /* nests: three of the four rooms that can hold one, picked before the hearths and furniture: each takes the middle of its room's north wall and the floor before it (nest-lane.js) */
  NESTR=SWR?['arena']:QTM?[]:window.NESTFORCE||shuffle(['kitchen','guard','nave','servants']).slice(0,3);NEST_KEEP=[];if(CARTM)for(const id of NESTR){const r=L1R.find(q=>q.id===id),s=r&&nestSpotN(r);if(s)NEST_KEEP.push(nestKeep(r,s))}
  // a hearth in the north wall of most rooms (beside the nest, where there is one)
  hearths=[];for(const r of L1R){if(!/^(kitchen|servants|guard|captain|pub)$/.test(r.id))continue;/* fireplaces only where people cooked, ate, kept watch or lived */const[rx,ry,rw]=r.rects[0],wy=ry-1,segs=[];let s0=-1;
    for(let x=rx-1;x<=rx+rw;x++){const good=x>=rx&&x<rx+rw&&solid[x+wy*W]===1&&wallH[x+wy*W]>2&&!solid[x+ry*W]&&!lvl[x+ry*W]&&!NEST_KEEP.some(q=>q.id===r.id&&Math.abs(x-q.x)<=4);if(good&&s0<0)s0=x;if(!good&&s0>=0){segs.push([s0,x-1]);s0=-1}}
    segs.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));
    const NW=r.id==='kitchen'?6:2;for(const[sa,sb]of segs){const len=sb-sa+1;if(len<NW+4)continue;const wx=sa+Math.floor((len-NW)/2);for(let q=0;q<NW;q++)solid[wx+q+wy*W]=6;hearths.push({tx:wx,ty:wy,ax:1,ay:0,side:0,x:wx+NW/2,y:ry+.5,lit:false,heat:0,wide:NW,kitchen:NW>2});break}}
  if(INM){inHearths();inStairs()}SCX=L1.start[0];SCY=L1.start[1];if(CRM&&window.MAZESTART){/* the title's maze button: start at the foot of the maze, just past the long hall, facing north */const r=L1.regions.find(q=>q.id==='ab_north');if(r){const[x,y,w]=r.rects[0];SCX=x+w/2;SCY=y-2.5}}L1SX=L1.supply[0];L1SY=L1.supply[1];SC=0;OTHERC=[];role=[];cellDist=[];
  // furniture: a light, fixed kit per room so the spaces read; the seeded fill comes later
  {const clr=new Uint8Array(N),mark=(x,y,r)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const xx=x+a,yy=y+b;if(xx>=0&&yy>=0&&xx<W&&yy<H)clr[xx+yy*W]=1}};
   for(const d of doors)for(let q=0;q<d.w;q++)mark(d.horiz?d.x+q:d.x,d.horiz?d.y:d.y+q,2);for(const h of hearths)for(let a=0;a<(h.wide||2);a++)mark(h.tx+a,h.ty+1,1)
   if(!PUBM)mark(Math.floor(SCX),Math.floor(SCY),3);/* the pub: Joryn starts in his chair, at his table */mark(Math.floor(L1SX),Math.floor(L1SY),3);
   const free=(x,y)=>{const k=x+y*W;return x>0&&y>0&&x<W-1&&y<H-1&&!solid[k]&&!clr[k]&&!lvl[k]&&room[k]>=0};
   const put=(x,y,f,v,d)=>{if(!free(x,y))return false;const k=x+y*W;solid[k]=v;furn[k]=f;fdir[k]=d||0;return true};
   const run=(x,y,len,f,v,d)=>{for(let q=0;q<len;q++)if(!free(x+q,y))return false;for(let q=0;q<len;q++)put(x+q,y,f,v,d);return true};
   const block=(x,y,w,h,f,v)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(!free(x+a,y+b))return false;for(let b=0;b<h;b++)for(let a=0;a<w;a++)put(x+a,y+b,f,v);return true};
   const col=(x,y)=>{if(free(x,y)){const k=x+y*W;solid[k]=7;wallH[k]=L1R[room[k]].H}};
   const cdir=d=>{const r=Math.random();return r<.12?4|(Math.random()<.5?1:3):r<.3?Math.floor(Math.random()*4):d};const dine=(tx,ty,L,D=2)=>{if(!block(tx,ty,L,D,FT.TABLE,2))return false;for(let q=0;q<L;q++){if(Math.random()<.8)put(tx+q,ty-1,FT.CHAIR,2,cdir(2));if(Math.random()<.8)put(tx+q,ty+D,FT.CHAIR,2,cdir(0))}return true};
   const store=(x0,y0,w0,h0,n)=>{for(let q=0,tr=0;q<n&&tr<80;tr++){const w=1+Math.floor(Math.random()*3),h=1+Math.floor(Math.random()*2),x=x0+1+Math.floor(Math.random()*Math.max(1,w0-2-w)),y=y0+2+Math.floor(Math.random()*Math.max(1,h0-3-h));let ok=true;for(let b=-1;b<=h;b++)for(let a=-1;a<=w;a++)if(!free(x+a,y+b))ok=false;if(!ok)continue;for(let b=0;b<h;b++)for(let a=0;a<w;a++)Math.random()<.5?put(x+a,y+b,FT.BARREL,3):put(x+a,y+b,FT.CRATE,2);q++}};
   const TSEC=CYM||PUBM||CRM?[]:[[80,7],[91,7],[102,7]];for(const[ty,tl]of TSEC){block(77,ty,2,tl,FT.TABLE,2);block(86,ty,2,tl,FT.TABLE,2)}for(const[ty,tl]of TSEC)for(let y=ty;y<ty+tl;y++){for(const x of[77,78,86,87])feast[x+y*W]=1;if(y===ty+1||y===ty+tl-3)for(const x of[78,87])feast[x+y*W]=2+((x*7+y*13)%3);for(const cx of[76,79,85,88])if(Math.random()<.75&&!(BOSSL&&cx===79&&GREATCOLS.some(c=>Math.abs(y-c[1]-1)<=1)))put(cx,y,FT.CHAIR,2,cdir(cx===76||cx===85?1:3))}
   if(BOSSL){const gi=L1R.findIndex(r=>r.id==='great'),gh=L1R[gi].H;for(const[x,y]of GREATCOLS){for(let b=-1;b<=2;b++)for(const xx of[x-1,x+2])if(furn[xx+(y+b)*W]===FT.CHAIR&&b>=0&&b<2){solid[xx+(y+b)*W]=0;furn[xx+(y+b)*W]=0}
     for(let b=0;b<2;b++)for(let a=0;a<2;a++){const k=x+a+(y+b)*W;solid[k]=7;furn[k]=0;feast[k]=0;wallH[k]=gh}}}
   // hand-placed pieces follow their room if the layout rules stretched the map (L1.map)
   // each room's fixed kit, laid relative to the room's own floor so it follows the layout
   const NATIVE={},RR=id=>{const r=L1R.find(q=>q.id===id);return r?r.rects[0]:null},kit=(id,f)=>{const q=RR(id);if(q)f(...q)};
   kit('kitchen',(x,y,w,h)=>{// laid out by work: cooking at the great hearth, baking in the north-east corner, prep tables on the hearth's axis,
     // butchery by the larder door (west), washing by the scullery door (south), stores in the far corners; a clear walk from the service door (east) to the larder
     const hx=Math.round(hearths.find(q=>q.kitchen)?.x??x+w/2);
     put(hx-6,y+2,FT.CAULD,10);block(x+w-4,y+2,2,1,FT.OVEN,10);for(let q=0;q<3;q++)put(x+w-2,y+2+q,FT.SACK,2);block(x+w-5,y+5,4,2,FT.TABLE,2);
     NATIVE.kitchen=[[hx-4,y+6,8,3],[hx-4,y+15,8,3],[x+2,y+15,3,3]].filter(([a,b,c,d])=>block(a,b,c,d,FT.TABLE,2));/* the prep tables and the butcher's table: the crack hides under one of them */
     put(x+3,y+8,FT.BLOCK,2);
     put(x+7,y+20,FT.BARREL,3);put(x+15,y+20,FT.BARREL,3);
     block(x,y+h-3,2,2,FT.CRATE,2);for(let q=0;q<3;q++)put(x+w-2,y+h-5+q,FT.BARREL,3);
     for(let yy=y+10;yy<=y+13;yy++)for(let xx=x;xx<x+w;xx++)clr[xx+yy*W]=1});/* the walkway stays clear of covers too */
   // every search room hides its crack (or its decoys) under two or three of its own things, each at least 3x3 so a hole in the floor could really be under it.
   // C() places a piece of furniture and lists it; Rg() lists a rug to lay as a cover later (rugs are walkable)
   const C=(id,x,y,w,h,f,v)=>{if(!block(x,y,w,h,f,v))return false;if(w>=3&&h>=3)(NATIVE[id]||(NATIVE[id]=[])).push([x,y,w,h]);return true},Cd=(id,x,y,L)=>{if(dine(x,y,L,3))(NATIVE[id]||(NATIVE[id]=[])).push([x,y,L,3])},Rg=(id,x,y)=>{for(let b=0;b<3;b++)for(let a=0;a<3;a++)if(!free(x+a,y+b))return;for(let b=0;b<3;b++)for(let a=0;a<3;a++)clr[x+a+(y+b)*W]=1;(NATIVE[id]||(NATIVE[id]=[])).push({rug:[x,y]})};/* its spot is reserved now, so loose chairs stay off it */
   kit('scullery',(x,y,w,h)=>{for(let q=0;q<4;q++)put(x+1,y+2+q,FT.BARREL,3);block(x+w-3,y+2,2,2,FT.CRATE,2)});
   kit('larder',(x,y,w,h)=>{C('larder',x+1,y+1,3,3,FT.TABLE,2);C('larder',x+1,y+h-4,3,3,FT.HEAP,2);put(x+w-2,y+5,FT.BARREL,3);put(x+w-2,y+6,FT.BARREL,3)});/* a salting table, crates of salt meat */
   kit('pantry',(x,y,w,h)=>{block(x+1,y+1,w-2,1,FT.SHELF,2);C('pantry',x+1,y+4,4,3,FT.TABLE,2);C('pantry',x+6,y+4,3,3,FT.HEAP,2)});
   kit('servants',(x,y,w,h)=>{Cd('servants',x+3,y+5,8);Cd('servants',x+18,y+5,8);Cd('servants',x+10,y+13,8)});/* three long trestle tables */
   kit('laundry',(x,y,w,h)=>{block(x+3,y+3,4,2,FT.TABLE,2);put(x+w-2,y+2,FT.BARREL,3);put(x+w-2,y+3,FT.BARREL,3)});
   kit('stores',(x,y,w,h)=>{block(x+2,y+1,w-4,1,FT.SHELF,2);C('stores',x+2,y+4,3,3,FT.HEAP,2);C('stores',x+7,y+7,3,3,FT.HEAP,2);block(x+2,y+h-2,w-4,1,FT.SHELF,2)});
   // the chapel: the altar before the apse, pews either side of the aisle; shrouded bodies on draped biers (the aisle's runner means no small rugs; the biers by the west wall keep three covers)
   const vrun=(x,y,len,f,v,d)=>{for(let q=0;q<len;q++)if(!free(x,y+q))return false;for(let q=0;q<len;q++)put(x,y+q,f,v,d);return true};
   kit('nave',(x,y,w,h)=>{const ay=y+Math.floor(h/2);{const ax=x+w-4;for(let q=0;q<2;q++){const k=ax+(ay-1+q)*W;solid[k]=2;furn[k]=FT.ALTAR;fdir[k]=1}altars.push({x:ax+.5,y:ay})}/* on the chancel platform (raised floor: placed directly) */;
     C('nave',x+w-14,ay-1,3,3,FT.BIER,2);
     /* the chancel: tall candle stands either side of the altar, and choir stalls facing each other across it (south-facing stalls on the north side, the pews' north-facing benches on the south), two tiers each */
     {const ax=x+w-4,sp=(xx,yy,f,dd)=>{const k=xx+yy*W;if(solid[k]||!lvl[k]||stair[k])return false;solid[k]=2;furn[k]=f;fdir[k]=dd||0;return true};for(const[xx,yy]of[[ax,ay-3],[ax,ay+2],[ax+6,ay-3],[ax+6,ay+2]])if(sp(xx,yy,FT.CANDST))altars.push({x:xx+.5,y:yy+.3});
      const x0=ax-4,x1=ax+3;for(let xx=x0;xx<=x1;xx++){sp(xx,y+1,FT.STALL);if(xx>x0&&xx<x1)sp(xx,y+3,FT.STALL);sp(xx,y+h-2,FT.PEW);if(xx>x0&&xx<x1)sp(xx,y+h-4,FT.PEW)}}for(let px=x+6;px<=x+w-17;px+=2){vrun(px,ay-5,3,FT.PEW,2,1);vrun(px,ay+3,3,FT.PEW,2,1)}C('nave',x+2,ay-6,3,3,FT.BIER,2);C('nave',x+2,ay+3,3,3,FT.BIER,2)});
   kit('guard',(x,y,w,h)=>{Cd('guard',x+4,y+5,6);C('guard',x+2,y+h-5,3,3,FT.HEAP,2);block(x+w-8,y+1,6,1,FT.RACK,2);Rg('guard',x+w-7,y+h-6)});/* the mess table, a crate stack, a worn rug; a weapon rack on the wall */
   kit('armory',(x,y,w,h)=>{for(let yy=y+1;yy<y+h-6;yy+=4)block(x+2,yy,w-6,1,FT.RACK,2);C('armory',x+1,y+h-4,3,3,FT.HEAP,2);C('armory',x+6,y+h-4,3,3,FT.HEAP,2)});/* racks and two big arms chests */
   kit('captain',(x,y,w,h)=>{block(x+w-2,y+1,1,2,FT.BED,2);C('captain',x+1,y+5,3,3,FT.TABLE,2);C('captain',x+w-4,y+h-4,3,3,FT.HEAP,2);Rg('captain',x+5,y+4)});
   kit('barracks',(x,y,w,h)=>{for(let by=y+1;by<y+h-2;by+=3){block(x+1,by,1,2,FT.BED,2);block(x+w-2,by,1,2,FT.BED,2)}Rg('barracks',x+4,y+3);C('barracks',x+4,y+h-5,3,3,FT.HEAP,2);Rg('barracks',x+4,y+8)});
   if(PUBM)pubKit(put,block,run);
   const MR0=Math.random;if(CGM)Math.random=gRng(BOG_SEED)/* the bog's layout is fixed for now (one seed), so it plays the same every time */;
   if(INM)inThings(room);if(CYM)gardenLayout(L1R);else gard=null;
   if(INM)inCols(room);if(!SWR&&!PUBM&&!QTM)placeSupports(L1R.filter(r=>r.role!=='forest'&&!(r.role==='abbey'&&!/^ab_(gatep|slype|night)$/.test(r.id)))/* no columns in a forest, nor in the abbey's furnished rooms (the cloister and the nave have their own piers) */,room,[[SCX,SCY],[L1SX,L1SY]]);
   if(gard)gardenProps();Math.random=MR0;
   /* ground painted in the level file (an editor's floor brush): its floor pattern over the region's, patch by patch, last one on top, after the auto-dress so what you paint wins; nothing grows through litter, mud or water */
   if(L1.ground&&L1.ground.length){if(!flOv)flOv=new Int16Array(N).fill(-1);for(const[f,x,y,w,h]of L1.ground){const v=2+FLOORK.indexOf(f);if(v<2)continue;for(let yy=Math.max(0,y);yy<Math.min(H,y+h);yy++)for(let xx=Math.max(0,x);xx<Math.min(W,x+w);xx++){const k=xx+yy*W;flOv[k]=v;if(gard&&WILDG.has(f)){gard.grass[k]=0;if(gard.weed)gard.weed[k]=0}}}}

   // the boss hall's four columns stand in the table lines (laid with the furniture); the middle chandeliers' ropes come down the west pair
   if(BOSSL){const gi=L1R.findIndex(r=>r.id==='great');for(const[x,y]of GREATCOLS){const n=L1C.length,h=wallH[x+y*W];L1C.push({x,y,s:2,h,st:'fluted',r:gi,sd:(x*73856093^y*19349663)>>>0});for(let b=0;b<2;b++)for(let a=0;a<2;a++)colAt[x+a+(y+b)*W]=n}}
   if(!INM)layRunners(clr,room);
   /* big columns stand solid as high as the room's tallest wall, then fade out over COL_FADE tiles above it */
   for(const S of L1C){if(S.s<2||S.hv||S.cap)continue;const r=L1R[S.r];let mx=S.h;if(r)for(const[rx,ry,rw,rh]of r.rects)for(let x=rx-1;x<=rx+rw;x++)for(const y of[ry-1,ry+rh])if(solid[x+y*W]===1)mx=Math.max(mx,wallH[x+y*W]||0);S.h=mx+COL_FADE;S.fz=COL_FADE}
   // everything must stay reachable: strip the furniture out of any room that got boxed in
   {const seen=new Uint8Array(N),st=[Math.floor(SCX)+Math.floor(SCY)*W];seen[st[0]]=1;while(st.length){const k=st.pop();for(const d of[1,-1,W,-W]){const j=k+d;if(j<0||j>=N||seen[j]||solid[j])continue;seen[j]=1;st.push(j)}}
    for(const r of L1R){if((BOSSL&&r.id==='great')||APM||INM)continue;/* an interior: what the editor put down stays (its Check says what can't be reached) *//* the approach's grounds run on past its fence, out of reach: its fallen stone stays */let bad=false;for(const[rx,ry,rw,rh]of r.rects)for(let y=ry;y<ry+rh&&!bad;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(!solid[k]&&!seen[k]){bad=true;break}}
      if(bad)for(const[rx,ry,rw,rh]of r.rects)for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(solid[k]===2||solid[k]===3){solid[k]=0;furn[k]=0}}}}
   // ---- the infestation: one crack per wing, hidden under a big bed, grand table or rug; decoys just like it stand in every search room
   if(BOSSL){const g=L1R.find(r=>r.id==='great');let best=null,bd=1e9;for(let y=g.y+2;y<g.y+g.h-2;y++)for(let x=g.x+2;x<g.x+g.w-2;x++){let ok=true;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(!free(x+a,y+b)){ok=false;break}if(!ok)continue;const d=Math.hypot(x+.5-82.5,y+.5-96);if(d<bd){bd=d;best=[x,y]}}
    if(best){const[x,y]=best;nests.push({tx:x,ty:y,fx:x+.5,fy:y+.5,tier:1,cells:[g.i],key:'centi',th:THEMES.centi,kind:'floor',hp:CARTM?NEST_LIFE:NEST_HP,max:CARTM?NEST_LIFE:NEST_HP,state:'dormant',covered:true,seen:false,bossOnly:true,isQueen:true,script:[],bi:0,zt:0,qt:0,bigT:1e9,waveN:0,waveT:0,queue:0,qrate:0,qacc:0,flankBuf:0,bossN:0,burst:0,centWave:4,flash:0,ramId:-1,scoutT:1e9,mtheme:0})}}
   if(!BOSSM&&!INM){const CK=[{f:FT.BIGBED,w:2,h:3},{f:FT.GTABLE,w:4,h:2},{f:FT.RUG,w:3,h:3}],rk=()=>CK[Math.floor(Math.random()*3)],ri=n=>Math.floor(Math.random()*n);
    const LOOT=()=>{if(Math.random()<.5)return null;const r=Math.random();return r<.42?'bombs':r<.68?'bombs':r<.9?'kit':'shield'};
    const placeCover=(x,y,K,nest,margin,ro)=>{if(K.f===FT.RUG&&runners.some(q=>q.room===ro))return null;/* no small rugs in a room with a runner */for(let b=-margin;b<K.h+margin;b++)for(let a=-margin;a<K.w+margin;a++){const xx=x+a,yy=y+b;if(!free(xx,yy)||room[xx+yy*W]!==ro||coverOf[xx+yy*W]>=0)return null}
      const id=covers.length,rug=K.f===FT.RUG,c={id,x,y,w:K.w,h:K.h,f:K.f,nest:nest||null,tiles:[],left:0,loot:nest?null:LOOT(),lair:!nest&&Math.random()<.45,emitT:-99,gone:false};
      for(let b=0;b<K.h;b++)for(let a=0;a<K.w;a++){const k=x+a+(y+b)*W;solid[k]=rug?0:2;furn[k]=K.f;coverOf[k]=id;c.tiles.push(k)}c.left=c.tiles.length;covers.push(c);return c};
    // nothing tall south of the crack (walls draw over it in the 3/4 view)
    const tall=(x,y)=>{for(let b=1;b<=9;b++)for(let a=-3;a<=3;a++){const xx=x+a,yy=y+b;if(xx<0||yy<0||xx>=W||yy>=H)return true;const v=solid[xx+yy*W];if((v===1||v===6||v===7||v===8||v===10)&&(wallH[xx+yy*W]||4)+.6>=b)return true}return false};
    const th=shuffle(Object.keys(THEMES));
    const native=(x,y,w,h,ro)=>{const id=covers.length,c={id,x,y,w,h,f:furn[x+y*W],nest:null,tiles:[],left:0,loot:LOOT(),lair:Math.random()<.45,emitT:-99,gone:false,native:true};for(let b=0;b<h;b++)for(let a=0;a<w;a++){const k=x+a+(y+b)*W;coverOf[k]=id;c.tiles.push(k)}c.left=c.tiles.length;covers.push(c);return c};
     const rugCov=(x,y)=>{if(runners.some(q=>q.room===room[x+y*W]))return null;for(let b=0;b<3;b++)for(let a=0;a<3;a++){const k=x+a+(y+b)*W;if(solid[k]||coverOf[k]>=0)return null}const id=covers.length,c={id,x,y,w:3,h:3,f:FT.RUG,nest:null,tiles:[],left:0,loot:LOOT(),lair:Math.random()<.45,emitT:-99,gone:false};for(let b=0;b<3;b++)for(let a=0;a<3;a++){const k=x+a+(y+b)*W;furn[k]=FT.RUG;coverOf[k]=id;c.tiles.push(k)}c.left=9;covers.push(c);return c},
       mkCov=(q,ro)=>q.rug?rugCov(q.rug[0],q.rug[1]):native(q[0],q[1],q[2],q[3],ro),cen=q=>q.rug?[q.rug[0]+1,q.rug[1]+1]:[q[0]+(q[2]>>1),q[1]+(q[3]>>1)];
     NESTR.forEach((id,i)=>{/* three infestation zones before the boss, picked at random from the four rooms that can hold one */const r=L1R.find(q=>q.id===id);if(!r)return;const[rx,ry,rw,rh]=r.rects[0];let n=null,nc=null;
       const NK=CARTM&&NEST_KEEP.find(q=>q.id===id);if(NK){n={tx:NK.x,ty:NK.y,fx:NK.x+.5,fy:NK.y+.5};nestClear(NK,r.i)}
       else if(NATIVE[id]&&NATIVE[id].length){const L3=shuffle(NATIVE[id].slice()).slice(0,3),pick=ri(L3.length);L3.forEach((q,qi)=>{const c=mkCov(q,r.i);if(c&&(qi===pick||!nc&&qi===L3.length-1)){nc=c;const[tx,ty]=cen(q);n={tx,ty,fx:tx+.5,fy:ty+.5}}})}
      for(let tr=0;tr<400&&!n&&!nc;tr++){const x=rx+2+ri(rw-4),y=ry+2+ri(rh-4);const m=tr<250?2:1;let ok=true;for(let b=-m;b<=m&&ok;b++)for(let a=-m;a<=m;a++)if(!free(x+a,y+b)||room[x+a+(y+b)*W]!==r.i){ok=false;break}if(ok&&!tall(x,y))n={tx:x,ty:y,fx:x+.5,fy:y+.5}}
      if(!n)return;const T=THEMES[th[i%th.length]];
      nests.push(Object.assign(n,{tier:r.rot/3,cells:[r.i],key:th[i%th.length],th:T,kind:'floor',hp:CARTM?NEST_LIFE:NEST_HP,max:CARTM?NEST_LIFE:NEST_HP,state:'dormant',seen:false,scoutT:rnd(3,9),waveN:0,waveT:0,queue:0,qrate:0,qacc:0,flankBuf:0,bossN:0,centWave:4+Math.floor(Math.random()*3),flash:0,ramId:-1}));
      if(NK){for(const[a,b]of NEST_FOOT)solid[n.tx+a+(n.ty+b)*W]=5;return}let c=nc;if(c){c.nest=n;c.loot=null;c.lair=false}for(let tr=0;tr<40&&!c;tr++){const K=rk();c=placeCover(n.tx-ri(K.w),n.ty-ri(K.h),K,n,0,r.i)}if(c){n.covered=true;n.cover=c.id}});
    nestChokes();
    for(const r of L1R){if(r.role!=='search'&&r.role!=='payoff')continue;if(NATIVE[r.id]){if(!nests.some(n=>n.cells[0]===r.i))for(const q of shuffle(NATIVE[r.id].slice()).slice(0,3))mkCov(q,r.i);continue}const real=covers.filter(q=>q.nest&&room[q.x+q.y*W]===r.i).length,want=Math.max(1,Math.floor(rnd(2,4))-real);
      for(let q=0,tr=0;q<want&&tr<80;tr++){const K=rk(),[rx,ry,rw,rh]=r.rects[ri(r.rects.length)];if(rw<K.w+2||rh<K.h+2)continue;const x=rx+1+ri(rw-1-K.w),y=ry+1+ri(rh-1-K.h);
        if(covers.some(o=>Math.abs(o.x+o.w/2-x-K.w/2)<K.w/2+o.w/2+2&&Math.abs(o.y+o.h/2-y-K.h/2)<K.h/2+o.h/2+2))continue;if(placeCover(x,y,K,null,1,r.i))q++}}
    // the dead: wreckage and bodies around the cracks and the decoys
    const fl=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1&&!solid[x+y*W]&&room[x+y*W]>=0&&!lvl[x+y*W];
    const bone=(x,y,p)=>{if(fl(Math.floor(x),Math.floor(y)))bones.push({x,y,p,fx:Math.random()<.5?1:-1})};
    for(const n of[...nests,...covers.filter(c=>!c.nest&&Math.random()<.6).map(c=>({fx:c.x+c.w/2,fy:c.y+c.h/2}))]){for(let q=0;q<4;q++){const a=Math.random()*6.283,r=rnd(2.5,6);bone(n.fx+Math.cos(a)*r,n.fy+Math.sin(a)*r,'wreck')}for(let q=0;q<Math.floor(rnd(2,4));q++){const a=Math.random()*6.283,r=rnd(3,7);bone(n.fx+Math.cos(a)*r,n.fy+Math.sin(a)*r,['sprawl','sprawl','prone','curl','half','scatter','skull','skull'][Math.random()*8|0])}}
    {const order=shuffle([0,1,2,3,4,5]);nests.forEach((n,i)=>n.mtheme=order[i%6])}}}
  doorMask=new Uint8Array(N);for(const d of doors)for(let q=0;q<d.w;q++)doorMask[d.horiz?d.x+q+d.y*W:d.x+(d.y+q)*W]=1;
  for(const d of doors)if(d.wd&&d.horiz){const w=wdPlace(d.x,d.y,d.w,{locked:d.wd==='locked',sw:-1,pal:d.wd==='iron'?'iron':d.pal});w.to=d.to;if(d.iron)w.iron=1;if(d.wd==='iron'){/* bound in iron: won't burn, barred on its north side */w.iron=1;w.bar=-1;w.out=[d.x+d.w/2,d.y-.55]}}/* wooden doors hung in the arches: they swing north, into the room beyond */
  if(CRM)cryptWalls();placeDecor(L1R);cryptDecorMirror();if(APM)for(const d of decor)d.lift=3;/* the ground floor is up the front steps: its windows sit higher */
  mkGhost();
  dripSpots=[];fallers=[];splashes=[];/* none scattered indoors: an interior's rooms start empty (32 packed into a room or two read as a floor crawling with bugs) */for(let q=0,tr=0;q<32&&!INM&&tr<3000;tr++){const x=1+Math.floor(Math.random()*(W-2)),y=1+Math.floor(Math.random()*(H-2)),k=x+y*W;if(solid[k]||pit[k]||lvl[k]||stair[k])continue;dripSpots.push({x:x+.2+Math.random()*.6,y:y+.2+Math.random()*.6,t:Math.random()*6,per:rnd(6,16),wet:0});q++}
  if(gard)gardenDrips();
  // gargoyles that drip: water from the mouth, falling from its height a little out from the wall, wetting the floor under it
  for(const d of decor)if(d.kind==='gargoyle'&&d.drip)dripSpots.push({x:d.x+d.mx/16,y:d.y+1.4,z:d.mz/16-.4,t:Math.random()*8,per:rnd(4,11),wet:0,garg:d});
  seenMap=new Uint8Array(N);mmv=document.createElement('canvas');mmv.width=W*2;mmv.height=H*2;{const v2=mmv.getContext('2d');v2.fillStyle='#000';v2.fillRect(0,0,W*2,H*2)}
  mm=document.createElement('canvas');mm.width=W*2;mm.height=H*2;const m=mm.getContext('2d');
  m.fillStyle='rgba(6,7,20,.88)';m.fillRect(0,0,W*2,H*2);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=solid[x+y*W];if(!v||v===12)continue;m.fillStyle=v===9?'#010104':v===6?'#a08060':v===1?'#4a55a0':v===11?'#8a5a40':v===7?'#6a78c8':'#3a4070';m.fillRect(x*2,y*2,2,2)}}
function l1Spores(){// the stairwells fill with spores, thickening toward the top; kept under the level that chokes you
  for(const s of sporeWells)if(s.stopX!=null){for(let y=s.y0;y<s.y1;y++)for(let x=s.x0;x<s.x1;x++){const k=x+y*W,far=s.dir<0?x<s.stopX:x>=s.stopX;mold[k]=Math.max(mold[k],far?.37:.22);spore[k]=mold[k]*.72}}else for(let y=s.y0;y<s.y0+s.h+3;y++)for(let x=s.x0;x<s.x1;x++){const k=x+y*W,hs=((x*73856093^y*19349663)>>>0)%1000/1000,v=y<s.stopY?.37:y<s.y0+s.h?.3:.14+hs*.08;mold[k]=Math.max(mold[k],v*(.85+hs*.15));spore[k]=mold[k]*.72}}
function l1Tick(dt,nl){for(const d of doors)if(d.ajar>0)d.ajar=Math.max(0,d.ajar-dt);for(const b of blockers)if(b.cd>0)b.cd-=dt;
  const say=b=>{if(b.st==='gate'){enterCastle();return}if(b.st==='front'&&b.door.ajar>0)return;if(b.door&&b.door.st==='barred'){if(b.door.ajar<=0)sfx('thud');b.door.ajar=1.2}if(b.cd>0)return;b.cd=3.5;if(b.door&&b.st!=='spores'&&b.st!=='arch')sayWhy(b.msg);else txt(P.x,P.y-1,b.msg,b.c,16)};
  if(nl>1e-5){const tx=Math.floor(P.x),ty=Math.floor(P.y);let hit=-1;for(let b=-1;b<=1&&hit<0;b++)for(let a=-1;a<=1;a++){const x=tx+a,y=ty+b;if(x<0||y<0||x>=W||y>=H)continue;const k=x+y*W;if(blockOf[k]<0)continue;const qx=clamp(P.x,x,x+1),qy=clamp(P.y,y,y+1);if(Math.hypot(P.x-qx,P.y-qy)<.34){hit=blockOf[k];break}}if(hit>=0)say(blockers[hit])}
  for(const s of sporeWells)if(s.stopX!=null){if(P.y>s.y0&&P.y<s.y1&&P.x>s.x0-.5&&P.x<s.x1+.5&&(s.dir<0?P.x<s.stopX:P.x>s.stopX)){P.x=s.stopX;P.vx=-s.dir*Math.max(2.5,Math.abs(P.vx));say(blockers[s.bi]);if(Math.random()<.5)burst(P.x,P.y-.5,3,'#e090c8',1.2)}}else if(P.x>s.x0-.2&&P.x<s.x1+.2&&P.y<s.stopY&&P.y>s.y0-1.5){P.y=s.stopY;if(P.vy<0)P.vy=0;P.vy+=2.5;say(blockers[s.bi]);if(Math.random()<.5)burst(P.x,P.y-.5,3,'#e090c8',1.2)}}
