// ---------- loose furniture ----------
// A pew, table or other piece (not chairs or barrels) that gets pushed comes off the tile grid and becomes a body: one sprite of its art
// (drawn once from its tiles, then turned to any angle), a box at (cx,cy) turned by a. Pushed off-centre it swings round; pushed square on
// it slides. You move any piece alone; a big creature needs another pushing with it for anything bigger than one tile.
// It still blocks like furniture: the tiles under it carry solid 2 and bodyAt (so pathing, ghouls and flame find it); you and big bugs
// collide with the turned box itself (pushBody). It burns as a whole (bodyIgnite) and hidden loot rides along with it.
const BODY_FT=new Set([FT.TABLE,FT.STABLE,FT.TIPPED,FT.PEW,FT.BED,FT.STALL,FT.BIER,FT.DESK,FT.CRATE,FT.BLOCK,FT.SACK].filter(v=>v!=null));
const BODY={lin:1.1/* tiles a second, you square on a one-tile piece */,rot:1.0,dead:.45/* a push within this share of the half-width from its centre line turns it not at all (floor friction): only a push well toward an end swings it */,mass:.07,start:.1,shrink:-.02,lag:.1,snd:.26};
let bodies=[],bodyAt=null;
function bodyInit(){if(bodyInit.f===furn&&bodyAt&&bodyAt.length===N)return;bodyInit.f=furn;bodyAt=new Int16Array(N).fill(-1);bodies=[]}
function bodyOf(k){return bodyAt&&bodyInit.f===furn&&bodyAt[k]>=0?bodies[bodyAt[k]]:null}
const B_ARR=()=>[['solid',solid],['furn',furn],['fdir',fdir],['fheat',fheat],['fgen',fgen],['feast',feast],['seed',FSH.seed],['ox',FSH.ox],['oy',FSH.oy]];
/* lift a grid piece off the floor as a body */
function bodyFrom(pc){bodyInit();fshInit();let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const k of pc){const i=k%W,j=(k/W)|0;a0=Math.min(a0,i);a1=Math.max(a1,i);b0=Math.min(b0,j);b1=Math.max(b1,j)}
  const w=a1-a0+1,h=b1-b0+1,k0=pc[0],ox=FSH.px[k0]/16,oy=FSH.py[k0]/16;
  const b={id:bodies.length,ft:furn[k0],w,h,hx:a0,hy:b0,cx:a0+w/2+ox,cy:b0+h/2+oy,a:0,F:[],acc:0,stamps:[],burn:0,mv:0,snd:0,
    tiles:pc.map(k=>{const v={};for(const[n,A]of B_ARR())v[n]=A?A[k]:0;if(!v.seed)v.seed=k+1;return{k0:k,dx:k%W-a0,dy:((k/W)|0)-b0,v}})};
  bodies.push(b);bodyRender(b);
  for(const k of pc){for(const[n,A]of B_ARR())if(A)A[k]=0;FSH.px[k]=FSH.py[k]=0;fburn[k]=0;fcaught[k]=0;chairMv.delete(k);FSPR.delete(k)}
  b.drops=drops.filter(d=>d.hid&&d.hid.some(k=>pc.includes(k)));bodyStamp(b);return b}
/* put its tiles back where they were made (to draw them or ask what stands on them), run fn, then take them away again */
function bodyOnGrid(b,fn){const sv=[];for(const T of b.tiles){const s={};for(const[n,A]of B_ARR())if(A){s[n]=A[T.k0];A[T.k0]=n==='ox'||n==='oy'?Math.round(T.v[n]):T.v[n]}s.b=bodyAt[T.k0];bodyAt[T.k0]=-1;sv.push(s)}
  try{return fn()}finally{b.tiles.forEach((T,q)=>{const s=sv[q];for(const[n,A]of B_ARR())if(A)A[T.k0]=s[n];bodyAt[T.k0]=s.b})}}
/* its art, unturned, on a canvas with a tile of margin each side and two above (tall pieces reach up) */
function bodyRender(b){const cw=Math.ceil((b.w+2)*TS*dpr),ch=Math.ceil((b.h+3)*TS*dpr),mk=()=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);return[c,g]},[cb,gb]=mk(),[cr,gr]=mk(),[cm,gm]=mk();
  /* recorded like the grid's sprites (furnRec): the body and its cold rim apart, so the rim takes this frame's light, not the light it was lifted in */
  b.key=TS+'|'+dpr;let rim=0,mi=0;bodyOnGrid(b,()=>{for(const T of b.tiles){const A=furnRec(T.k0%W,(T.k0/W)|0,T.k0,0),ox=(T.dx+1)*TS,oy=(T.dy+2)*TS;
    for(let q=0;q<A.length;q+=5){const st=A[q+4],x=ox+A[q],y=oy+A[q+1],w=A[q+2],h=A[q+3];if(st==='rim'){rim=1;gr.globalCompositeOperation='source-over';gr.fillStyle='rgb(150,190,255)';gr.fillRect(x,y,w,h)}
      else{const it=st[0]==='@',c=it?st.slice(1):st;if(it){gm.fillStyle='#f00';gm.fillRect(x,y,w,h);mi=1}else gm.clearRect(x,y,w,h);/* things on it: marked apart for the NES furniture mask, as the grid's sprites do, so they keep their own colours */gb.fillStyle=c;gb.fillRect(x,y,w,h);if(rim){gr.globalCompositeOperation='destination-out';gr.fillStyle=c;gr.fillRect(x,y,w,h)}}}}});
  b.spr=cb;b.rim=rim?cr:null;b.mi=mi?cm:null}
function bodyBox(b,cx=b.cx,cy=b.cy,a=b.a){const c=Math.cos(a),s=Math.sin(a);return{cx,cy,c,s,hw:b.w/2,hh:b.h/2}}
function boxLocal(B,x,y){const dx=x-B.cx,dy=y-B.cy;return[dx*B.c+dy*B.s,-dx*B.s+dy*B.c]}
function boxWorld(B,lx,ly){return[B.cx+lx*B.c-ly*B.s,B.cy+lx*B.s+ly*B.c]}
function inBox(B,x,y,e=0){const[lx,ly]=boxLocal(B,x,y);return Math.abs(lx)<=B.hw+e&&Math.abs(ly)<=B.hh+e}
function boxCircle(B,x,y,r){const[lx,ly]=boxLocal(B,x,y),qx=Math.max(-B.hw,Math.min(B.hw,lx)),qy=Math.max(-B.hh,Math.min(B.hh,ly));return Math.hypot(lx-qx,ly-qy)<r}
/* the floor tiles it covers block like furniture (tile centres inside the box, a little shrunk) */
function bodyStamp(b){const B=bodyBox(b),R=Math.hypot(b.w,b.h)/2+1,old=b.stamps,nw=[];
  for(let j=Math.floor(b.cy-R);j<=Math.ceil(b.cy+R);j++)for(let i=Math.floor(b.cx-R);i<=Math.ceil(b.cx+R);i++){if(i<0||j<0||i>=W||j>=H)continue;const k=i+j*W;if(!inBox(B,i+.5,j+.5,-BODY.shrink))continue;if(bodyAt[k]===b.id){nw.push(k);continue}if(solid[k])continue;nw.push(k)}
  if(!nw.length){/* a thin piece turned edge-on still holds its centre tile */const k=Math.floor(b.cx)+Math.floor(b.cy)*W;if(!solid[k]||bodyAt[k]===b.id)nw.push(k)}
  const S=new Set(nw);let ch=false;for(const k of old)if(!S.has(k)&&bodyAt[k]===b.id&&!(fburn[k]>0)){solid[k]=0;bodyAt[k]=-1;ch=true}
  for(const k of nw)if(bodyAt[k]!==b.id){solid[k]=2;bodyAt[k]=b.id;ch=true}b.stamps=nw;if(ch)fieldDirty=true;
  for(const d of b.drops||[])if(d.hid){d.hid=nw.slice();d.x=b.cx;d.y=b.cy+.2}}
/* could it stand here: nothing solid but itself under it, nobody (but whoever pushes) in the way */
function bodyFits(b,B,skip){const st=.3,nx=Math.max(1,Math.ceil(b.w/st)),ny=Math.max(1,Math.ceil(b.h/st));
  for(let q=0;q<=ny;q++)for(let p=0;p<=nx;p++){const lx=-B.hw+p*(b.w/nx),ly=-B.hh+q*(b.h/ny),[x,y]=boxWorld(B,lx*.9,ly*.9),i=Math.floor(x),j=Math.floor(y);if(i<1||j<1||i>=W-1||j>=H-1)return false;const k=i+j*W;
    if(solid[k]&&bodyAt[k]!==b.id)return{k};if(water&&water[k]&&!(CRY&&CRY.d&&CRY.d[k]))return false;if(lvl&&lvl[k]!==lvl[Math.floor(b.cx)+Math.floor(b.cy)*W])return false}
  for(const n of npcs)if(boxCircle(B,n.x,n.y,.45))return false;return true}
/* how hard a push turns it: its lever arm round the centre, less a dead band near the centre line (the floor's grip), so a push square on or a little off it slides
   the piece straight and only one toward an end swings it; a push right at the end turns it as hard as the whole arm would */
function bodyArm(b,B,f){const arm=(f.px-b.cx)*f.ny-(f.py-b.cy)*f.nx,hp=b.w/2*Math.abs(B.c*f.ny-B.s*f.nx)+b.h/2*Math.abs(B.s*f.ny+B.c*f.nx),d=BODY.dead*hp,a=Math.abs(arm);
  return a<=d?0:Math.sign(arm)*Math.min(hp,(a-d)/(1-BODY.dead))}
/* whoever it's pushed into is shoved along with it (you, ghouls, big bugs, people); if one of them has nowhere to go, it doesn't move */
function bodyShoveOut(b,B){const moved=[],free=(o,r)=>{const i=Math.floor(o.x),j=Math.floor(o.y);for(const[a,c]of[[-r,-r],[r,-r],[-r,r],[r,r],[0,0]]){const x=Math.floor(o.x+a),y=Math.floor(o.y+c),k=x+y*W;if(x<0||y<0||x>=W||y>=H||solid[k]&&bodyAt[k]!==b.id)return false}return true};
  const tryO=(o,r)=>{if(!o||!boxCircle(B,o.x,o.y,r))return true;const ox=o.x,oy=o.y;moved.push([o,ox,oy]);const sv={cx:b.cx,cy:b.cy,a:b.a};pushBodyBox(o,r,B);return free(o,r*.9)};
  let ok=tryO(P,.3);for(const g of ghouls)if(ok&&g.st!=='sunk'&&g.st!=='die'&&!g.eaten)ok=tryO(g,.3);for(const f of foes)if(ok)ok=tryO(f,(f.r||.4)*.9);for(const f of folk)if(ok&&f.state!=='dead')ok=tryO(f,.22);
  if(!ok)for(const[o,x,y]of moved){o.x=x;o.y=y}return ok}
/* a push: o leans on the body at (px,py) toward (nx,ny) with strength pow (you 2, a big creature 1) */
function bodyPush(b,px,py,nx,ny,o,pow){if(b.burn)return;const l=Math.hypot(nx,ny)||1;b.F.push({px,py,nx:nx/l,ny:ny/l,o,pow});if(o&&o!==P){o._pb=b;o._pt=t;o._px=px;o._py=py}}
/* ghouls crowding in behind ones already pushing add their weight through them: the more of them, the easier it goes */
function bodyCrowd(b){if(!ghouls.length)return;for(let pass=0;pass<3;pass++)for(const g of ghouls){if(g.st!=='walk'||(g._pb===b&&t-g._pt<.05))continue;const fl=Math.hypot(g.fx||0,g.fy||0);if(fl<.1)continue;
    for(const h of ghouls){if(h===g||h._pb!==b||t-h._pt>=.05)continue;const dx=h.x-g.x,dy=h.y-g.y,d=Math.hypot(dx,dy);if(d>1.1||d<.01||(dx*g.fx+dy*g.fy)/(d*fl)<.4)continue;
      b.F.push({px:h._px,py:h._py,nx:g.fx/fl,ny:g.fy/fl,o:g,pow:1});g._pb=b;g._pt=t;g._px=h._px;g._py=h._py;break}}}
function bodyTick(dt){if(!bodies.length||bodyInit.f!==furn)return;for(const b of bodies){if(b.dead)continue;
    if(b.burn){if(!b.stamps.some(k=>solid[k]&&bodyAt[k]===b.id)){b.dead=1;for(const k of b.stamps)if(bodyAt[k]===b.id)bodyAt[k]=-1}b.F.length=0;continue}
    bodyCrowd(b);const F=b.F;b.F=[];const n=b.tiles.length;let sum=0;for(const f of F)sum+=f.pow;if(sum<(n>1?2:1)){b.acc=Math.max(0,b.acc-dt*.5)/* a pusher that loses contact for a frame or two (ghouls step in and out) doesn't restart the heave */;continue}b.acc+=dt;if(b.acc<BODY.start)continue;
    const m=1+BODY.mass*n,I=m*(b.w*b.w+b.h*b.h)/12;let fx=0,fy=0,tq=0;const skip=new Set();const B0=bodyBox(b);for(const f of F){fx+=f.nx*f.pow;fy+=f.ny*f.pow;tq+=bodyArm(b,B0,f)*f.pow;skip.add(f.o)}
    const big=F.some(f=>f.o!==P),k2=.5/* every push counts the same: two ghouls (pow 1 each) move it as you do (pow 2), more move it faster */,vx=fx*k2*BODY.lin/m,vy=fy*k2*BODY.lin/m,va=tq*k2*BODY.rot/I;
    const tries=[[vx*dt,vy*dt,va*dt],[vx*dt,vy*dt,0],[0,0,va*dt],[vx*dt,0,va*dt*.5],[0,vy*dt,va*dt*.5],[vx*dt,0,0],[0,vy*dt,0]];let done=null,blockK=-1;
    for(const[ddx,ddy,dda]of tries){if(!ddx&&!ddy&&!dda)continue;const B=bodyBox(b,b.cx+ddx,b.cy+ddy,b.a+dda),r=bodyFits(b,B,skip);if(r===true&&bodyShoveOut(b,B)){done=[ddx,ddy,dda];break}if(r&&r.k>=0&&blockK<0)blockK=r.k}
    /* a chair in its way goes over (shoved the way that corner of it is moving) */
    if(blockK>=0&&furn[blockK]===FT.CHAIR){const bx=blockK%W+.5,by=((blockK/W)|0)+.5,[lx,ly]=boxLocal(bodyBox(b),bx,by),ex=Math.abs(lx)/b.w,ey=Math.abs(ly)/b.h,[mx,my]=ex>ey?[Math.sign(lx)*bodyBox(b).c,Math.sign(lx)*bodyBox(b).s]:[-Math.sign(ly)*bodyBox(b).s,Math.sign(ly)*bodyBox(b).c],ax=Math.abs(mx)>=Math.abs(my);/* outward from the side it's against */bumpChair(blockK,ax?Math.sign(mx):0,ax?0:Math.sign(my),false,F[0].o)}
    else if(blockK>=0&&(shovable(blockK)||bodyAt[blockK]>=0)&&bodyAt[blockK]!==b.id){/* anything else movable in its way takes the push on (a stool, a block, another table), with all the weight behind it */const l=Math.hypot(vx,vy);if(l>.01){const bx=blockK%W+.5,by=((blockK/W)|0)+.5;const ob=bodyAt[blockK]>=0?bodies[bodyAt[blockK]]:null;if(ob)bodyPush(ob,bx,by,vx/l,vy/l,F[0].o,sum);else leanOn(bx,by,vx/l,vy/l,F[0].o,sum,dt,-9,-9)}}
    if(!done)continue;
    const[ddx,ddy,dda]=done;bodyItems(b,ddx,ddy,dda);b.cx+=ddx;b.cy+=ddy;b.a+=dda;bodyStamp(b);
    b.snd-=dt;if(b.snd<=0){b.snd=BODY.snd;sfx(n>4?'scrape':'scrapelt');if(big)burst(b.cx,b.cy+b.h/2,2,'#4a4040',2)}}}
/* what's on a table lags behind the move (in the table's own frame, art px); past the trailing edge it falls off and breaks */
function bodyItems(b,ddx,ddy,dda){if(b.ft!==FT.TABLE)return;const B=bodyBox(b);let fell=false;
  for(const T of b.tiles){const v=T.v;if(v.ox===-128)continue;const lx=T.dx+.5-b.w/2,ly=T.dy+.5-b.h/2,[wx,wy]=boxWorld(B,lx,ly),mx=ddx-dda*(wy-b.cy),my=ddy+dda*(wx-b.cx),
      ux=mx*B.c+my*B.s,uy=-mx*B.s+my*B.c;v.ox=Math.max(-9,Math.min(9,v.ox-ux*16*BODY.lag*(.7+Math.random()*.6)));v.oy=Math.max(-6,Math.min(6,v.oy-uy*16*BODY.lag*.7*(.7+Math.random()*.6)));
    const sx=Math.sign(-ux),sy=Math.sign(-uy),edge=(sx&&!b.tiles.some(q=>q.dx===T.dx+sx&&q.dy===T.dy))||(sy&&!b.tiles.some(q=>q.dx===T.dx&&q.dy===T.dy+sy));
    if(!edge||!(Math.abs(v.ox)>6||Math.abs(v.oy)>4.5))continue;const it=bodyOnGrid(b,()=>tblSlot(T.k0));v.ox=-128;fell=true;if(!it||it.cp)continue;
    tblFall.push({x:wx,y:wy+.05,z:.75,vx:-ux*30*B.c+uy*30*B.s+(Math.random()-.5)*.4,vy:-ux*30*B.s-uy*30*B.c+(Math.random()-.5)*.3,vz:rnd(.5,1.3),it,t:0})}
  if(fell)bodyRender(b);else if(Math.random()<.08)b.reIt=1;if(b.reIt&&Math.random()<.2){b.reIt=0;bodyRender(b)}}
/* fire on it: the whole piece catches (its covered tiles burn out as furniture tiles do, then it's gone) */
function bodyIgnite(b){if(b.burn||b.dead)return;b.burn=1;for(const k of b.stamps)if(bodyAt[k]===b.id)lightTile(k,0,BURN_HOLD*rnd(.9,1.15)+2.5);sfx('crack')}
/* you or a big bug against the turned box: put back outside it */
function pushBody(o,r,b){pushBodyBox(o,r,bodyBox(b))}
function pushBodyBox(o,r,B){const[lx,ly]=boxLocal(B,o.x,o.y),qx=Math.max(-B.hw,Math.min(B.hw,lx)),qy=Math.max(-B.hh,Math.min(B.hh,ly)),d=Math.hypot(lx-qx,ly-qy);
  let nx,ny;if(d>1e-5){if(d>=r)return;nx=lx+(lx-qx)/d*(r-d);ny=ly+(ly-qy)/d*(r-d)}else{const ex=B.hw-Math.abs(lx),ey=B.hh-Math.abs(ly);if(ex<ey){nx=Math.sign(lx||1)*(B.hw+r);ny=ly}else{nx=lx;ny=Math.sign(ly||1)*(B.hh+r)}}
  const[wx,wy]=boxWorld(B,nx,ny);o.x=wx;o.y=wy}
/* the body under a point (box test), or null */
function bodyAtPt(x,y,e=0){if(!bodies.length||bodyInit.f!==furn)return null;for(const b of bodies)if(!b.dead&&inBox(bodyBox(b),x,y,e))return b;return null}
/* leaning on whatever is at (x,y), pushing toward (nx,ny): a body takes it as a force; a grid piece that can turn becomes one first; chairs keep to furnPush */
function leanOn(x,y,nx,ny,o,pow,dt,bx,by){const b=bodyAtPt(x,y,.02);if(b){bodyPush(b,x,y,nx,ny,o,pow);return true}
  const k=furnAt(x,y,bx,by);if(k<0||!shovable(k))return false;if(BODY_FT.has(furn[k])){const nb=bodyFrom(shovePiece(k));bodyPush(nb,x,y,nx,ny,o,pow);return true}
  const ax=Math.abs(nx)>=Math.abs(ny);furnPush(k,ax?Math.sign(nx):0,ax?0:Math.sign(ny),o,pow,dt);return true}
function bodyQueue(vis){if(!bodies.length||bodyInit.f!==furn)return;for(const b of bodies){if(b.dead||!vis(b.cx,b.cy,Math.max(b.w,b.h))||!SEEN(b.cx,b.cy))continue;if(boxView()){bodyStand(b);continue}const B=bodyBox(b);let sy=-1e9;
    for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]])sy=Math.max(sy,boxWorld(B,a*B.hw,c*B.hh)[1]);const r=Math.max(0,Math.floor(sy-.35)),qy=sy-.35;
    /* the tilted view lays each entry on a card: size it to the turned sprite (its canvas has a tile spare each side and two above), or a long piece turned across loses its corners */
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[a,c]of[[-1,-2],[1,-2],[1,1],[-1,1]]){const[x,y]=boxWorld(B,a*(B.hw+1),c<0?-(B.hh+2):B.hh+1);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    draw.dq.push([r,()=>{drawBody(b);bodyFront(b,r)},b.cx,qy,[Math.max(b.cx-x0,x1-b.cx),qy-y0,Math.max(.5,y1-qy)]])}}
/* a loose piece in the tilted view: the same box as on the grid, turned with it (tilt-box.js); a piece with no box (a round block, a sack) stands as a card, never laid over */
function bodyStand(b){const paint=()=>{const wet=!STUDIO&&(CRM||INM)&&CRY&&CRY.d&&CRY.d[Math.floor(b.cx)+Math.floor(b.cy)*W],sm=ctx.imageSmoothingEnabled;if(b.key!==TS+'|'+dpr)bodyRender(b);ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(X(b.cx),Y(b.cy));
      if(wet){/* cut at the waterline, as on the grid (wetDraw) */ctx.beginPath();ctx.rect(-1e5,-1e5,2e5,1e5+b.h/2*TS-WET_CUT*Math.max(1,Math.round(TS/16)));ctx.clip()}
      if(b.burn){const left=b.stamps.filter(k=>solid[k]&&bodyAt[k]===b.id).length/Math.max(1,b.stamps.length);ctx.globalAlpha*=Math.min(1,left*1.4)}bodyBlit(b);ctx.restore();ctx.imageSmoothingEnabled=sm},
    burn=b.burn?()=>{let m=0;for(const k of b.stamps)if(fburn[k]>0)m=Math.max(m,1-fburn[k]/6);if(m>0){ctx.fillStyle=`rgba(0,0,0,${Math.min(.6,m*.7).toFixed(2)})`;ctx.fillRect(X(b.cx)-(b.w/2+1)*TS,Y(b.cy)-(b.h/2+2)*TS,(b.w+2)*TS,(b.h+3)*TS)}}:null,dir=b.tiles[0].v.fdir;
  if(boxParts(b.ft,dir))boxPush({f:b.ft,dir,w:b.w,h:b.h,cx:b.cx,cy:b.cy,a:b.a,paint,burn});
  else{const fy=b.cy+b.h/2-.05;draw.dq.push([depthRow(b.cx,fy),()=>{paint();furnDark(b.cx-.5,b.cy-.5,X(b.cx)-TS/2,Y(b.cy)-TS/2)},b.cx,fy,[b.w/2+.5,b.h+1.5,.5],{sk:furnSink(Math.floor(b.cx)+Math.floor(b.cy)*W)}])}}
/* the south outline of a loose piece's box at x (the largest y of its edges there), or null past its ends */
function boxSouthAt(B,x){const C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>boxWorld(B,a*B.hw,c*B.hh));let y=null;for(let q=0;q<4;q++){const[x1,y1]=C[q],[x2,y2]=C[(q+1)%4];if(x<Math.min(x1,x2)||x>Math.max(x1,x2))continue;const v=Math.abs(x2-x1)<1e-6?Math.max(y1,y2):y1+(y2-y1)*(x-x1)/(x2-x1);if(y==null||v>y)y=v}return y}
/* a turned piece is queued by its furthest-south corner, so a ghoul leaning on its near edge can land in the queue before it and be drawn under it: lay such ghouls again over it */
function bodyFront(b,r){if(!ghouls.length)return;const B=bodyBox(b),R=(b.w+b.h)/2+1;for(const g of ghouls){if(g.st==='sunk'||g.st==='wait'||g.st==='gone'||Math.abs(g.x-b.cx)>R||Math.abs(g.y-b.cy)>R||depthRow(g.x,g.y)>r)continue;const e=boxSouthAt(B,g.x);if(e==null||g.y<e-.05)continue;ctx.save();drawGhoul(g);ctx.restore()}}
function drawBody(b){if(b.key!==TS+'|'+dpr)bodyRender(b);drawBody0(b);
  /* the NES look maps furniture through its own mask (as drawFurn does): the turned sprite goes in it too, or it would take the walls' colours */
  if(NESA&&FMK&&!b.burn){const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{drawBody0(b)}finally{ctx.restore();ctx=sv}FMK.any=1}}
/* its sprite and its rim light, about its middle at (0,0) */
function bodyBlit(b){const x=-(b.w/2+1)*TS,y=-(b.h/2+2)*TS,w=(b.w+2)*TS,h=(b.h+3)*TS,mk=FMK&&ctx===FMK.g;ctx.drawImage(b.spr,x,y,w,h);if(b.mi&&mk)ctx.drawImage(b.mi,x,y,w,h);if(b.rim&&!mk){const S=shadeAt(b.cx,b.cy),ga=ctx.globalAlpha;ctx.globalAlpha=ga*(.07+.8*Math.max(0,S-.25));ctx.drawImage(b.rim,x,y,w,h);ctx.globalAlpha=ga}}
function drawBody0(b){const sv=ctx.imageSmoothingEnabled,ck=Math.floor(b.cx)+Math.floor(b.cy)*W,wet=!STUDIO&&(CRM||INM)&&CRY&&CRY.d&&CRY.d[ck];ctx.save();
  if(wet){/* standing in the flood: cut at the waterline like grid furniture (wetDraw): everything north of its footprint's south outline, lifted WET_CUT px */const u=Math.max(1,Math.round(TS/16)),B=bodyBox(b),C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>{const[x,y]=boxWorld(B,a*B.hw,c*B.hh);return[X(x),Y(y)-WET_CUT*u]});
    ctx.beginPath();for(let q=0;q<4;q++){let p1=C[q],p2=C[(q+1)%4];if(p1[0]>p2[0])[p1,p2]=[p2,p1];if(p2[0]-p1[0]<.5)continue;ctx.moveTo(p1[0],p1[1]);ctx.lineTo(p1[0],-1e5);ctx.lineTo(p2[0],-1e5);ctx.lineTo(p2[0],p2[1]);ctx.closePath()}ctx.clip()}
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(X(b.cx),Y(b.cy));ctx.rotate(b.a);
  if(b.burn){const left=b.stamps.filter(k=>solid[k]&&bodyAt[k]===b.id).length/Math.max(1,b.stamps.length);ctx.globalAlpha*=Math.min(1,left*1.4)}
  bodyBlit(b);ctx.restore();ctx.restore();ctx.imageSmoothingEnabled=sv;
  if(b.burn)for(const k of b.stamps)if(fburn[k]>0){const i=k%W,j=(k/W)|0;ctx.fillStyle=`rgba(0,0,0,${Math.min(.6,(1-fburn[k]/6)*.7).toFixed(2)})`;ctx.fillRect(X(i)+TS*.1,Y(j)-TS*.3,TS*.8,TS*.9)}}
