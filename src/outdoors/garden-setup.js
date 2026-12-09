// ---------- OUTDOORS (any outdoor room: the courtyard test today, the gardens later). A walled garden open to the night sky:
// tall grass that sways in travelling gusts and parts round you (and the bugs), old cobbled paths with stones gone to grass, gnarled trees whose
// leaves stream and fall in the wind, boulders, weathered statues of hooded figures, snapped columns (placed by placeSupports). Everything stands
// in the depth pass at its own row, lit by the shared model (wallLight/propTone with the cold cast on wood and leaves, rimLight), aged like
// the walls (ageStone), grounded with contact shadows. The moon is high behind the north wall: a cold ambient (MOON_B), a cold rim from the
// north, and long soft shadows thrown toward you.
let gard=null;const MOON_B=NESA?0:.4,MOONC='130,160,235';
// the wind: always a breeze, never quite steady (its strength wanders), and now and then a gust picks up, holds, and dies away.
// WIND.g is the gust (0 breeze .. ~1.5 strong), WIND.ph the waves' phase (they roll faster in a gust)
const WIND={g:0,ph:0,wob:0,next:8,up:0,hold:0,peak:0};
function windTick(dt){const W2=WIND;W2.wob=.5+.5*Math.sin(t*.13+1.3)*Math.sin(t*.071+.4);if(!W2.up)W2.next-=dt;
  if(W2.next<=0&&!W2.up){/* (hold ends a hair below zero: never gate the next gust on it, or there is only ever one) */W2.up=1;W2.peak=1.5+Math.random()*.8;W2.hold=2.5+Math.random()*4.5;W2.next=4+Math.random()*8}
  const target=W2.up?W2.peak:0;if(W2.up&&W2.g>=W2.peak-.02){W2.hold-=dt;if(W2.hold<=0)W2.up=0}
  W2.g+=(target-W2.g)*Math.min(1,dt*(W2.up?1.8:.45));W2.ph+=dt*(1+W2.g*1.9+W2.wob*.35)}
const windAt=(x,y)=>{const g=WIND.g,b=.48+WIND.wob*.25,P2=WIND.ph;return b+g*.8+(.32+g*.5)*Math.sin(x*.21-P2*1.25+Math.sin(y*.13+P2*.21)*2)+(.16+g*.12)*Math.sin(x*.07+y*.05-P2*.45)+(.06+g*.08)*Math.sin(x*.9-P2*3.1+y*.4)};// a lean east plus waves rolling across
const ghs=(a,b,c)=>{let h=(Math.imul(a|0,73856093)^Math.imul(b|0,19349663)^Math.imul((c|0)+7,83492791))>>>0;h^=h>>>13;h=Math.imul(h,1274126177)>>>0;h^=h>>>16;return(h>>>0)/4294967296};
const gRng=sd=>{let h=(sd>>>0)||1;return()=>(h=(Math.imul(h,1103515245)+12345)>>>0)/4294967296};
// ---- layout: paths and plaza first (placeSupports rings the plaza with columns), the rest after
function gardenLayout(rooms){gard=null;const r=rooms.find(q=>q.wing==='court'||q.role==='forest');if(!r)return;const FO=r.role==='forest';/* the forest recipe: no plaza or statues; a dirt trail; trees crowding in, the edge packed with trunks (the treeline, levels/edges.json) */const[rx,ry,rw,rh]=r.rects[0],cx=rx+rw/2,cy=ry+rh/2,rn=Math.random,FI=f=>2+FLOORK.indexOf(f);
  if(!flOv)flOv=new Int16Array(N).fill(-1);
  const G=gard={r:r.i,rect:[rx,ry,rw,rh],cx,cy,pr:6.5,grass:new Uint8Array(N),path:new Uint8Array(N),sh:new Float32Array(N),trees:[],statues:[],rocks:[],leaves:[],trail:[],trT:0,shC:null,tf:-1,forest:FO};
  const inR=(x,y)=>x>=rx&&y>=ry&&x<rx+rw&&y<ry+rh,lay=(x,y)=>{if(inR(x,y))G.path[x+y*W]=1};
  if(APM){// the approach: a worn road up from the south edge, wandering, straightening out onto a paved forecourt at the foot of the front steps
    const fy=ry+13,ph=rn()*6.283,ys=ry+58;G.ave=ys;for(let y=fy;y<ry+rh;y++){const e=Math.min(1,Math.max(0,y-ys)/12),ax=cx+e*(Math.sin(y*.11+ph)*2.6+Math.sin(y*.29+ph*2)*.8);for(let q=-2.2;q<=2.2;q+=.5){if(Math.abs(q)>1.7&&rn()<.45)continue;lay(Math.floor(ax+q),y)}}
    for(let y=fy;y<fy+3;y++)for(let x=Math.floor(cx-7);x<cx+7;x++){if((x<cx-7||x>cx+6||y===fy+2)&&rn()<.4)continue;lay(x,y)}}
  else if(FO){// a dirt trail wandering up through the trees from the south edge to the north, two to three tiles wide
    const ph=rn()*6.283;for(let y=ry;y<ry+rh;y++){const ax=cx+Math.sin(y*.09+ph)*rw*.16+Math.sin(y*.23+ph*1.7)*2.2;for(let q=-1.5;q<=1.5;q+=.5){if(Math.abs(q)>1&&rn()<.5)continue;lay(Math.floor(ax+q),y)}}}
  else{
  // the plaza: a round of cobbles, its rim worn ragged
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const d=Math.hypot(x+.5-cx,y+.5-cy);if(d<G.pr-.6||(d<G.pr+.5&&rn()<.55))lay(x,y)}
  // paths three tiles wide from the plaza to the middle of each wall (where its doors would be), wandering a little
  const arm=(dx,dy)=>{const len=dx?rw/2:rh/2;let off=0;for(let s=Math.floor(G.pr-1);s<len+1;s++){off=Math.max(-.8,Math.min(.8,off+(rn()-.5)*.5))*.92;const ax=cx+dx*s+(dy?off:0),ay=cy+dy*s+(dx?off:0);
    for(let q=-1.5;q<=1.5;q+=.5){if(Math.abs(q)>1.2&&rn()<.4)continue;lay(Math.floor(ax+(dy?q:0)),Math.floor(ay+(dx?q:0)))}}};
  arm(0,1);arm(0,-1);arm(1,0);arm(-1,0);}
  // stones gone: grass grows in the gaps, more at the worn edges
  for(let k=W;k<N-W;k++)if(G.path[k]===1){const e=!G.path[k-1]||!G.path[k+1]||!G.path[k-W]||!G.path[k+W];if(rn()<(e?.18:.035))G.path[k]=2}
  for(let k=0;k<N;k++){if(G.path[k]===1){if(!FO)flOv[k]=FI('path')/* the forest's trail: plain ground, no stony texture (owner, Dec 9) */;if(rn()<.22)G.grass[k]=3}else if(G.path[k]===2)G.path[k]=0}// 3: a sprig in the joints
  // grass everywhere else: tall, with short patches and short by the path edges (trodden)
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(lvl[k]&&!solid[k])flOv[k]=FI('flag');if((solid[k]&&!(apBar&&apBar[k]))||G.path[k]||lvl[k])continue;const n=.5+.5*Math.sin(x*.31+y*.17)*Math.sin(x*.11-y*.23+1.7);let np=false;for(const d of[1,-1,W,-W])if(G.path[k+d])np=true;G.grass[k]=np||n<.2?1:2;if(FO)G.grass[k]=np?1:gVN(x*.17,y*.17,77)>.6?2:gVN(x*.4,y*.4,78)>.45?1:0/* the forest: tall grass in clumps, short turf in patches, bare between (owner, Dec 9: it was noisy) */}}
// ---- statues, trees, boulders; then the moon's shadows
function gardenProps(){const G=gard;if(!G)return;const[rx,ry,rw,rh]=G.rect,cx=G.cx,cy=G.cy,rn=Math.random,occ=new Uint8Array(N);
  const mark=(x,y,w,h,m)=>{for(let b=-m;b<h+m;b++)for(let a=-m;a<w+m;a++){const xx=x+a,yy=y+b;if(xx>=0&&yy>=0&&xx<W&&yy<H)occ[xx+yy*W]=1}};
  mark(Math.floor(SCX)-2,Math.floor(SCY)-2,5,5,0);mark(Math.floor(L1SX)-2,Math.floor(L1SY)-2,5,4,1);for(const S of L1C)mark(S.x,S.y,S.s,S.s,2);
  const free=(x,y,w,h,m,noPath)=>{for(let b=-m;b<h+m;b++)for(let a=-m;a<w+m;a++){const xx=x+a,yy=y+b;if(xx<rx||yy<ry||xx>=rx+rw||yy>=ry+rh)return false;const k=xx+yy*W;if(solid[k]||occ[k]||(noPath&&G.path[k]))return false}return true};
  const solidify=(x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++){const k=x+a+(y+b)*W;solid[k]=11;G.grass[k]=0}};
  // statues: one on the plaza's centre, a mirrored pair where the north path meets the wall (same distance from the axis: same kind, mirrored)
  const stat=(x,y,kind,flip,big)=>{const w=2,h=2;if(!free(x,y,w,h,0,false))return;solidify(x,y,w,h);mark(x,y,w,h,1);G.statues.push({x,y,w,h,kind,flip,big,sd:(rn()*1e9)>>>0})};
  const mx=Math.round(cx);if(G.forest){}else if(APM){/* two great hooded figures flank the doors on the terrace, both broken: one has lost its head and shoulders, the other snapped at the waist */const sd=(rn()*1e9)>>>0;for(const[x,f,b]of[[37,0,1],[53,1,2]]){const S={x,y:9,w:3,h:2,kind:'mourner',flip:f,big:1,huge:1,brk:b,sd};solidify(x,9,3,2);G.statues.push(S)}}if(!APM&&!G.forest){stat(mx-1,Math.round(cy)-1,'mourner',0,1);const y=ry+2,sd=(rn()*1e9)>>>0;stat(mx-7,y,'bearer',0,0);stat(mx+5,y,'bearer',1,0);for(const S of G.statues)if(S.kind==='bearer')S.sd=sd}
  // the forest: the treeline first (trunks a few tiles apart just inside the edge, bushes between them closing the gaps), then trees crowding the inside
  if(G.forest){const TS0=[11,23,37,41,53,67,71,89,97,103,113,127,131,151,163,173],tree=(x,y,edge,cand)=>{for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(a*a+b*b<=5){const xx=x+a,yy=y+b;if(xx<rx||yy<ry||xx>=rx+rw||yy>=ry+rh)continue;const k=xx+yy*W;solid[k]=11;G.grass[k]=0}if(!edge)mark(x-4,y-3,9,8,0);G.trees.push(cand)},
      ok=(x,y)=>!occ[x+y*W]&&!G.path[x+y*W]&&!G.path[x+(y+1)*W],
      // never two trees on one tile row within sight of each other, nor side by side (owner, Dec 9): rows of trunks read as colonnades
      // and never overlapping (owner, Dec 9): what you see of each (its art's visible box, in tiles round its foot) keeps clear of every other's
      pick=(x,y)=>{let s=TS0[Math.floor(rn()*TS0.length)];/* no snags: their broken, hollow tops looked wrong in the view (owner, Dec 9) */if(TS0.indexOf(s)%8===3)s=TS0[(TS0.indexOf(s)+1)%16];return{x,y,R:20+(s%7),sd:s*7919,ck:'f'+s,v:TS0.indexOf(s),simple:1}},
      vbox=t=>{if(!t._vb){const A=gTreeSimple(t),b=A.vb,wx=t.x+.5,wy=t.y+.5;t._vb=[wx+(b[0]-A.ax)/16,wy+(b[1]-A.ay)/16,wx+(b[2]-A.ax)/16,wy+(b[3]-A.ay)/16];delete t.art}return t._vb},
      clash=c=>{const a=vbox(c);/* nor in front of a ledge's face (owner, Dec 9: trees hid the rock) */if(LDG&&ldgHits(a[0],a[1],a[2],a[3]))return true;/* nor over a pond, its reeds or its muddy rim (owner, Dec 9) */if(G.pools.some(Q=>a[0]<Q.x+Q.r+2.2&&Q.x-Q.r-2.2<a[2]&&a[1]<Q.y+Q.r+2&&Q.y-Q.r-2.4<a[3]))return true;return G.trees.some(t=>{const dx=Math.abs(t.x-c.x),dy=Math.abs(t.y-c.y),b=vbox(t);return(dy===0&&dx<20)||(dy<2&&dx<8)||(a[0]<b[2]+.3&&b[0]<a[2]+.3&&a[1]<b[3]+.3&&b[1]<a[3]+.3)})};
    ldgGen(G,rx,ry,rw,rh,rn,mark);/* the ledges before anything else: nothing straddles an edge (src/world/ledges.js) */
    // ponds first, so the trees keep clear of them: two or three, big enough to read as little ponds (5-8 tiles across), off the trail
    G.pools=[];for(let q=0,tr=0,nq=2+(rn()<.5?1:0);q<nq&&tr<4000;tr++){const r=(tr>1500?3.6:4.5)+rn()*2.5,R=Math.ceil(r+2)/* bigger ponds (owner, Dec 9) */,x=rx+R+2+rn()*(rw-2*R-4),y=ry+R+3+rn()*(rh-2*R-6),ix=Math.floor(x),iy=Math.floor(y);
      if(!free(ix-R,iy-R,2*R+1,2*R+1,0,true)||G.pools.some(Q=>Math.hypot(Q.x-x,Q.y-y)<Q.r+r+6))continue;mark(ix-R,iy-R,2*R+1,2*R+1,0);G.pools.push({x,y,r});q++}
    // the treeline: along the north and south edges each trunk steps in or out a few rows from its neighbours, so the edge is ragged, not a row
    for(const[x0,y0,dx,dy,n]of[[rx+2,ry+1,1,0,rw-4],[rx+2,ry+rh-2,1,0,rw-4],[rx+1,ry+3,0,1,rh-6],[rx+rw-2,ry+3,0,1,rh-6]])for(let s=0;s<n;s+=4+Math.floor(rn()*3)){
      const inw=y0>ry+2?-1:1,o0=Math.floor(rn()*6);for(let k=0;k<6;k++){const o=(o0+k)%6,x=x0+dx*s+(dy?Math.floor(rn()*2):0),y=dx?y0+inw*o:y0+dy*s;if(ok(x,y)){const c=pick(x,y);if(!clash(c)){tree(x,y,1,c);break}}}}
    for(const t of G.trees)mark(t.x-4,t.y-3,9,8,0);
    G.bushes=[];for(let k=0;k<N;k++){const x=k%W,y=(k/W)|0;if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;const e=Math.min(x-rx,y-ry,rx+rw-1-x,ry+rh-1-y);if(e>1||occ[k]||solid[k]||G.path[k])continue;if(rn()<.55){/* no bushes in the forest (owner, Dec 9): the rim stays plain grass, the wall behind it stops you */}}
    for(let q=0,tr=0;q<Math.round(rw*rh/170)&&tr<3000;tr++){const x=rx+5+Math.floor(rn()*(rw-10)),y=ry+5+Math.floor(rn()*(rh-10));if(!free(x-1,y-1,3,3,1,true)||!free(x-3,y-2,7,6,0,false))continue;const c=pick(x,y);if(clash(c))continue;tree(x,y,0,c);q++}
    // the ground: leaf litter drifted round every trunk (ragged, thinning out), mud where the trail dips, a couple of still pools with muddy rims.
    // Painted ground in the level file goes over all of this (genL10)
    const FIK=f=>2+FLOORK.indexOf(f),blob=(bx,by,r,f,sd,only)=>{for(let y=Math.floor(by-r-1);y<=by+r+1;y++)for(let x=Math.floor(bx-r-1);x<=bx+r+1;x++){if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;const k=x+y*W;if(only&&!only(k))continue;
      const d=Math.hypot(x+.5-bx,(y+.5-by)*1.15)/r+(gVN((x+.5)*.7,(y+.5)*.7,sd)-.5)*.7;if(d<1){flOv[k]=FIK(f);if(!solid[k]||f!=='litter')G.grass[k]=0}}};
    for(const T of G.trees)blob(T.x+.5,T.y+1,2.6+rn()*1.4,'litter',T.sd&1023,k=>!G.path[k]);
    for(let q=0,tr=0;q<4&&tr<400;tr++){const k=Math.floor(rn()*N);if(G.path[k]!==1)continue;blob(k%W+.5,(k/W|0)+.5,1.4+rn()*1.2,'mud',q*97+5);q++}
    G.pools.forEach((Q,q)=>{blob(Q.x,Q.y,Q.r+1.3,'mud',q*31+11,k=>!solid[k]);blob(Q.x,Q.y,Q.r,'water',q*31+12,k=>!solid[k])});{const wi=FIK('water');G.wet=new Uint8Array(N);for(let k=0;k<N;k++)if(flOv[k]===wi)G.wet[k]=1}/* bugs keep out of the ponds (pushWater) */
    // fallen logs (src/outdoors/props/fallen_log.js): old trunks lying east-west off the trail, three or four tiles long
    G.logs=[];/* no fallen logs: too short to read, you just ran into them (owner, Dec 9) */for(let q=0,tr=0;q<0&&tr<800;tr++){const w=3+(rn()<.5?1:0),x=rx+3+Math.floor(rn()*(rw-6-w)),y=ry+4+Math.floor(rn()*(rh-8));if(!free(x,y,w,1,1,true))continue;solidify(x,y,w,1);mark(x,y,w,1,1);for(let b=-1;b<=2;b++)for(let a=-1;a<=w;a++){const k=x+a+(y+b)*W;if(!solid[k]&&G.grass[k])G.grass[k]=1}/* short turf round it, so the tall grass doesn't bury it */G.logs.push({x,y,w,sd:(rn()*1e9)>>>0});q++}}
  // a couple of old trees, off the paths, with room for their crowns
  const quads=APM||G.forest?[]/* no trees on the approach (owner, Dec 6); the forest placed its own */:[[.18,.3],[.82,.7],[.8,.25],[.22,.74],[.36,.18]],tj=APM?2.5:6;/* outside: they crowd in on the path, between the columns */for(const[fx,fy]of quads)for(let tr=0;tr<80;tr++){const x=Math.floor(rx+rw*fx+(rn()-.5)*tj),y=Math.floor(ry+rh*fy+(rn()-.5)*tj);if(!free(x-1,y-1,3,3,1,true)||!free(x-3,y-2,7,6,0,false))continue;
    for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(a*a+b*b<=5){const k=x+a+(y+b)*W;solid[k]=11;G.grass[k]=0}/* the trunk's foot, flutes and all */mark(x-4,y-3,9,8,0);G.trees.push({x,y,R:20+rn()*6,sd:(rn()*1e9)>>>0});break}
  // no grass under a tree's roots (blades popping through them read as clipping): bare turf round the foot
  for(const T of G.trees)for(let y=T.y-3;y<=T.y+5;y++)for(let x=T.x-4;x<=T.x+5;x++){if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;const k=x+y*W;if(G.path[k])continue;if(Math.hypot(x-T.x,y-T.y)<1.2)G.grass[k]=0;else if(solid[k])G.grass[k]=2;else if(G.grass[k]===1&&Math.hypot((x+.5-T.x-.5)/3.9,(y+.5-T.y-1.3)/3.4)<1)G.grass[k]=2}/* tall grass over the roots: they sink into it */
  // moss beds: the grass thins out round still puddles (a few off the paths, often near a tree or a stone)
  G.beds=[];for(let q=0,tr=0;q<0&&tr<300;tr++){const r=1.8+rn()*1.6,bx=rx+2+r+rn()*(rw-4-r*2),by=ry+4+r+rn()*(rh-6-r*2),cx0=Math.floor(bx),cy0=Math.floor(by);if(G.path[cx0+cy0*W]||occ[cx0+cy0*W]||G.beds.some(B=>Math.hypot(B.x-bx,B.y-by)<B.r+r+1.5))continue;
    const B={x:bx,y:by,r,sd:(rn()*1e9)>>>0,pud:[]};const np=0;for(let e=0;e<np;e++){const a=rn()*6.283,d=rn()*r*.35;B.pud.push({x:bx+Math.cos(a)*d,y:by+Math.sin(a)*d,r:.75+rn()*.45})}
    for(let y=Math.floor(by-r-1);y<=by+r+1;y++)for(let x=Math.floor(bx-r-1);x<=bx+r+1;x++){if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;const k=x+y*W;if(G.path[k]||solid[k])continue;const d=Math.hypot(x+.5-bx,y+.5-by)/r+(gVN((x+.5)*.6,(y+.5)*.6,B.sd)-.5)*.55;
      if(d<.95)G.grass[k]=0;else if(d<1.35&&G.grass[k])G.grass[k]=rn()<.65?0:1}G.beds.push(B);q++}
  // boulders sunk in the grass
  for(let q=0,tr=0;q<(APM?22:16)&&tr<900;tr++){const RD=ROCK_KEEP[Math.floor(rn()*ROCK_KEEP.length)],type=RD[0],w=RD[1],d=RD[2],x=rx+1+Math.floor(rn()*(rw-2-w)),y=ry+3+Math.floor(rn()*(rh-4-d));if(APM&&(x<16||x+w>77||y>86||y<24))continue;if(!free(x,y,w,d,1,true))continue;if(G.trees.some(t=>{const b=t._vb||[t.x-1.5,t.y-6,t.x+2.5,t.y+1.5];return x-.4<b[2]&&b[0]<x+w+.4&&y-1.8<b[3]&&b[1]<y+d+.2}))continue;/* never in a tree's trunk or crown as you see it (owner, Dec 9) */solidify(x,y,w,d);mark(x,y,w,d,2);G.rocks.push({x,y,w,d,type,sd:RD[3]});q++}
  // bushes: low and dense, alone or in twos, mostly where the grass meets a wall or a stone
  /* ivy (approach): climbing the castle's foot here and there off the terrace, a few tiles apart, never up to the windows */G.ivy=[];if(APM){let lx=-99,ly=-1;for(let k=W;k<N-W;k++){const x=k%W,y=(k/W)|0;if(y!==ly){ly=y;lx=-99}if(solid[k-W]!==1||(wallH[k-W]||0)<4||solid[k]||lvl[k]||stair[k]||x-lx<4||x<17||x>74)continue;if(rn()<.3){const w=2+Math.floor(rn()*3);G.ivy.push({x:x+w,y,h:36+Math.floor(rn()*18),w,sd:(rn()*1e9)>>>0});lx=x+w*2}}}
  if(!G.forest)G.bushes=[];for(let q=0,tr=0;q<0&&tr<500;tr++){const w=rn()<.4?2:1,x=rx+1+Math.floor(rn()*(rw-1-w)),y=ry+3+Math.floor(rn()*(rh-4));if(!free(x,y,w,1,1,true))continue;solidify(x,y,w,1);mark(x,y,w,1,1);G.bushes.push({x,y,w,sd:(rn()*1e9)>>>0});q++}
  G.deer=[];for(let q=0,tr=0;q<4&&tr<400;tr++){const x=rx+2+rn()*(rw-4),y=ry+5+rn()*(rh-8);if(!gDeerFree(x,y)||G.path[Math.floor(x)+Math.floor(y)*W]||Math.hypot(x-L1.start[0],y-L1.start[1])<14||G.deer.some(D=>Math.hypot(D.x-x,D.y-y)<6))continue;G.deer.push({x,y,st:'graze',t:rn()*5,ph:rn()*9,a:0,f:rn()<.5?-1:1,alert:0,hop:0,sd:Math.floor(rn()*2)});q++}
  // the ground: slopes facing the moon a little brighter, the far sides and the hollows darker; tall seeding grass down in the hollows, short turf on the rises
  G.hl=new Float32Array(N);G.gc=new Uint8Array(N);for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W,h=gHgt(x+.5,y+.5),hx=gHgt(x+1,y+.5)-gHgt(x,y+.5),hy=gHgt(x+.5,y+1)-gHgt(x+.5,y);
    G.hl[k]=Math.max(-.3,Math.min(.24,(-hx*.38-hy*.58)*3.2+h*.08));const pn=gVN(x*.3,y*.3,773);G.gc[k]=h<-.3||(h<0&&pn>.7)?1:h>.35||(h>.1&&pn<.25)?2:0}
  // tall weeds standing out of the grass in loose patches
  G.weed=new Uint8Array(N);{const put=(k,list)=>{if(!G.path[k]&&!solid[k])G.weed[k]=1+list[Math.floor(rn()*list.length)]},WD=[...GPI('weed'),...GPI('fox'),...GPI('thistle'),...GPI('dock'),...GPI('umbel'),...GPI('bell')],ALL=GPK.slice(0,27).map((_,i)=>i)/* the original plants only: the later reed heights are for ponds */;
    for(let q=0;q<22;q++){const px=rx+rn()*rw,py=ry+rn()*rh,pr=1.2+rn()*1.8;for(let y=Math.floor(py-pr);y<=py+pr;y++)for(let x=Math.floor(px-pr);x<=px+pr;x++){if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;const k=x+y*W;if(G.grass[k]===2&&Math.hypot(x+.5-px,y+.5-py)<pr&&rn()<.55)put(k,WD)}}
    for(const T of G.trees)for(let y=T.y-4;y<=T.y+5;y++)for(let x=T.x-5;x<=T.x+5;x++){if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;const d=Math.hypot(x-T.x,(y-T.y)*1.1);if(d>4.2&&d<6&&rn()<.3)put(x+y*W,GPI('fern'))}
    for(const R of G.rocks)for(let y=R.y-1;y<=R.y+R.d;y++)for(let x=R.x-1;x<=R.x+R.w;x++)if(x>=rx&&y>=ry&&x<rx+rw&&y<ry+rh&&rn()<.35)put(x+y*W,rn()<.6?GPI('fern'):GPI('dock'));
    for(const B of G.beds)for(let y=Math.floor(B.y-B.r-1);y<=B.y+B.r+1;y++)for(let x=Math.floor(B.x-B.r-1);x<=B.x+B.r+1;x++){if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;const k=x+y*W,pd=Math.min(...B.pud.map(p=>Math.hypot(x+.5-p.x,y+.5-p.y)-p.r)),d=Math.hypot(x+.5-B.x,y+.5-B.y)/B.r;
      if(pd>0&&pd<1.1&&rn()<.45)put(k,GPI('reed').slice(0,2));else if(pd>0&&d>.6&&d<1.2&&rn()<.35)put(k,GPI('sprig'))}
    // round a pond (owner, Dec 9: so we know it's a pond): reeds and bulrushes thick along the shore and a few standing out in the shallows, sprigs, ferns and dock behind them
    for(const Q of G.pools||[])for(let y=Math.floor(Q.y-Q.r-3);y<=Q.y+Q.r+3;y++)for(let x=Math.floor(Q.x-Q.r-3);x<=Q.x+Q.r+3;x++){if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;const k=x+y*W,d=Math.hypot(x+.5-Q.x,y+.5-Q.y)-Q.r;
      const sn=(y+.5-Q.y)/(Q.r+1);if(d>1&&d<3.6&&G.grass[k]>1)G.grass[k]=1;/* short turf round the pond, so the tall grass doesn't bury it *//* the near (south) shore stays open so you see the water over it: low sprigs there, few reeds */if(d>-.7&&d<1.3){if(sn>.35){if(rn()<.5)put(k,rn()<.18?GPI('reed'):GPI('sprig'))}else if(rn()<(d<0?.4:.78))put(k,GPI('reed'))}else if(d>-1.6&&d<=-.7){if(sn<.2&&rn()<.12)put(k,GPI('reed'))}else if(d>=1.3&&d<2.6&&rn()<.45)put(k,rn()<.4?GPI('fern'):rn()<.5?GPI('dock'):GPI('sprig'))}
    for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(!G.grass[k]||G.weed[k])continue;const c=G.gc[k];// by the ground: cow parsley and bells down in the hollows, clover on the rises
      if(c===1&&rn()<.07)put(k,rn()<.6?GPI('umbel'):GPI('bell'));else if(c===2&&rn()<.09)put(k,GPI('clover'));else if(rn()<.05)put(k,ALL)}}
  {const BLF=[...GPI('burdock'),...GPI('butterbur')];for(let q=0;q<30;q++){const px=rx+1+rn()*(rw-2),py=ry+3+rn()*(rh-4),pr=1+rn()*1.6;for(let y=Math.floor(py-pr);y<=py+pr;y++)for(let x=Math.floor(px-pr);x<=px+pr;x++){if(x<rx||y<ry||x>=rx+rw||y>=ry+rh)continue;const k=x+y*W;if(G.grass[k]&&!G.path[k]&&!solid[k]&&Math.hypot(x+.5-px,y+.5-py)<pr&&rn()<.5)G.weed[k]=1+BLF[Math.floor(rn()*BLF.length)]}}}// broad-leaf drifts breaking up the grass
  for(const Lg of G.logs||[])for(let b=-1;b<=2;b++)for(let a=-1;a<=Lg.w;a++){const k=Lg.x+a+(Lg.y+b)*W;if(k>=0&&k<N)G.weed[k]=0}// nothing tall round a log
  ldgClearWeeds(G);if(G.wet){const RD=GPI('reed');for(let k=0;k<N;k++)if(G.wet[k]){G.grass[k]=0;if(G.weed)G.weed[k]=0}/* nothing grows in the water (owner, Dec 9) */for(let k=W;k<N-W;k++)if(G.wet[k]&&G.wet[k-1]&&G.wet[k+1]&&G.wet[k-W]&&G.wet[k+W]&&rn()<.07)G.weed[k]=1+RD[Math.floor(rn()*RD.length)]}/* ...but a few reeds stand out in it here and there, rings round their stems (gDrawPools) */
  if(APM){const OG=[...GPI('weed'),...GPI('dock'),...GPI('thistle'),...GPI('fern'),...GPI('burdock'),...GPI('butterbur'),...GPI('umbel')];for(let y=ry;y<ry+5;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(solid[k]||G.path[k]||lvl[k])continue;G.grass[k]=2;if(rn()<.92-(y-ry)*.17)G.weed[k]=1+OG[Math.floor(rn()*OG.length)]}
    /* weeds up through the cracks of the front steps: thickest at the sides and round the fallen stone, thin where the way was trodden */
    const SW=[...GPI('sprig'),...GPI('fern'),...GPI('dock')];/* no tall seed-stalk weeds on the terrace and steps (owner, Dec 6) */if(grandMask)for(let k=W;k<N-W;k++){if(!grandMask[k]||!lvl[k]||solid[k])continue;const dm=Math.min(1,Math.abs(k%W+.5-G.cx)/7),nr=[1,-1,W,-W].some(d=>furn[k+d]===FT.RUBBLE);if(!stair[k]&&dm<.85&&!nr)continue;/* the terrace stays bare in the middle, before the doors */if(rn()<.03+.14*dm+(nr?.35:0))G.weed[k]=1+SW[Math.floor(rn()*SW.length)]}
    /* the wall's foot: weeds bunched against the castle, tall grass between them, so the ground meets the stone raggedly */for(let k=W;k<N-W;k++){if(solid[k-W]!==1||solid[k]||lvl[k]||stair[k]||G.path[k]||(wallH[k-W]||0)<4)continue;G.grass[k]=2;if(rn()<.55)G.weed[k]=1+SW[Math.floor(rn()*SW.length)]}}
  // mist: a few low banks lying in the grass, drifting with the wind
  G.mist=[];for(let q=0,tr=0,mq=APM?210:20/* the approach: thick, toxic, spread over the whole ground */;q<mq&&tr<mq*20;tr++){const sl=(tr*37)%140/* approach: walk a 10x14 grid of slots, skipping ones on stone */,x=APM?rx+((sl%10)+rn())*rw/10:rx+rn()*rw,y=APM?ry+3+((sl/10|0)+rn())*(rh-5)/14:ry+3+rn()*(rh-5);if(!APM&&gHgt(x,y)>-.1&&tr<mq*15)continue;if(APM){const mk=Math.floor(x)+Math.floor(y)*W;if(solid[mk]||lvl[mk]||stair[mk])continue}const bk=gHgt(x,y)<-.45&&rn()<.6;const ms=APM?1.35:1;G.mist.push({x,y,w:(bk?6+rn()*3.5:3.5+rn()*4)*ms,d:bk?2.6+rn()*1.6:1.6+rn()*1.8,ph:rn()*9,a:bk?1.25+rn()*.5:.5+rn()*.45,sd:rn()<.5?1:-1});q++}// mist pools in the hollows, thickest in the deepest
  if(APM){let fy=ry+3,ty=-1;for(let y=ry;y<ry+rh;y++){const k=Math.round(G.cx)+y*W;if(stair[k]||lvl[k]){fy=y+1;if(ty<0&&!solid[k])ty=y}}G.mistTop=ty>=0?ty:null;/* from the doors down the steps to their foot */let sw=1;while(sw<14&&(stair[Math.round(G.cx+sw)+(fy-1)*W]||lvl[Math.round(G.cx+sw)+(fy-1)*W]))sw++;sw=Math.max(4,sw-1);G.mdz=[G.cx-sw-2,G.cx+sw+2,ty+.6,fy+5];/* no wider than the steps: drawn after the doors, it must not cross the columns and bushes beside them */for(let q=0,tr=0;q<7&&tr<900;tr++){const x=G.cx+(rn()*2-1)*sw,y=ty+.6+rn()*rn()*(fy+5-ty),mk=Math.floor(x)+Math.floor(y)*W;if(solid[mk])continue;G.mist.push({x,y,hx:x,dr:1,w:(5+rn()*4)*1.35,d:2.2+rn()*1.6,ph:rn()*9,a:.6+rn()*.3,sd:rn()<.5?1:-1});q++}}/* thickest before the great doors: a drift banked at the foot of the steps, thinning out down the path */
  // moon shadows: the high north wall throws a long band, the west wall a narrow one; trees, statues and columns throw theirs toward you
  const stamp=(x0,y0,ax,ay,a)=>{for(let y=Math.floor(y0-ay);y<=y0+ay;y++)for(let x=Math.floor(x0-ax);x<=x0+ax;x++){if(x<0||y<0||x>=W||y>=H)continue;const d=Math.hypot((x+.5-x0)/ax,(y+.5-y0)/ay);if(d<1){const k=x+y*W;G.sh[k]=Math.max(G.sh[k],a*Math.min(1,(1-d)*1.6))}}};
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const dN=y-ry+.5,dW=x-rx+.5;G.sh[x+y*W]=Math.max(dN<4?Math.pow(1-dN/4,.7):0,dW<1.8?1-dW/1.8:0)*.9}
  for(const T of G.trees)stamp(T.x+.5,T.y+1.8,7.2,6.2,.7);
  for(const S of G.statues)stamp(S.x+S.w/2+.25,S.y+S.h+.6,1.1,.9+(S.big?.5:0),.75);
  for(const R of G.rocks)stamp(R.x+R.w/2+.2,R.y+R.d+.4,R.w*.55+.2,.6+R.d*.2,.65);for(const Bu of G.bushes)stamp(Bu.x+Bu.w/2+.15,Bu.y+1.3,Bu.w*.5+.3,.5,.55);for(const Lg of G.logs||[])stamp(Lg.x+Lg.w/2+.2,Lg.y+1.3,Lg.w*.55,.55,.6);
  for(const S of L1C)if(S.r===G.r)stamp(S.x+S.s/2+.2,S.y+S.s+.2+(S.hv||S.h)*.3,S.s*.5+.1,(S.hv||S.h)*.35+.2,.65)}
