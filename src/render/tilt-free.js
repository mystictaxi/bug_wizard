/* Free look (test), outdoors: while tilted the camera turns all the way round with him, like the old first-person shooters (it never looks up
   or down). Z / C turn it on a keyboard; on a phone, drag on the right half of the view. The stick and the keys walk the way the camera faces.
   The floor is the frame as drawn before the row pass (ground, water, the light layer), turned about him and laid back on the plane.
   Everything that stands (trees, rocks, bushes, logs, statues, bones, grass tufts, mist banks, bugs, the depth queue, him) is drawn on a card of its own (ledge faces are walls fixed in the world instead), its foot on
   the floor, turned to face the camera and scaled by distance, laid far to near. A long body (millipede, forest centipede) is a card per segment.
   The sprites are the same: a tree seen from the north still shows its south face. Bugs and he keep their facings (he turns with the camera). */
const TFL={wide:2/* tiles: wider than this, a thing standing between him and the camera opens a see-through circle round him instead of hiding him (Gage) */,fitQ:6/* looks in a row with no growth before a card's fit is settled */,warm:3/* ms a frame spent making the map's stones, bushes and ponds ahead of time (tfWarm) */,fitF:30/* frames between re-fitting one kind of unsized card (tfFit) */,fitB:[14,18,6]/* the biggest card a fit can give: half width, up, down (tiles) */,base:.35/* how far up a tuft its black foot edge reaches */,rimR:3.2/* torch rim on the grass: tiles */,rimC:'#d06a50'/* the rim light's own orange: the palette pass and the tilt's fades know it only exactly, so it's never blended */,fd:[3,7,.28,.5]/* tufts this many tiles further than him go a step, two steps darker */,yaw:0,spd:2.4/* radians a second on the keys */,drag:.012/* radians a pixel dragged */,look:null,R:12/* tiles round him that get cards */,gR:10/* grass cards */,gNear:.6,lo:0/* 1: draw at art resolution and blow it up (tried Dec 19, looked odd; off) *//* no grass this close to the camera (of his distance) */,f0:9.5,f1:3,fe:2/* tiles of fade at the frame's sides *//* the floor fades to black from f0 tiles off, over f1 */};
function tfYaw(){return TFL.yaw*TILT.k}
function tfTick(dt){const T=TILT;if(!T.free){TFL.yaw=0;TFL.look=null;return}TFL.yaw=0/* the view always looks north (Dec 19: turning the camera was taken out); the yaw stays in the maths at 0 */;
  if(TFL.yaw>Math.PI)TFL.yaw-=2*Math.PI;if(TFL.yaw<-Math.PI)TFL.yaw+=2*Math.PI;if(T.k<=0)TFL.yaw=0}
/* he turns with the camera: faces the way it looks (8 facings) */function tfFace(){if(Math.hypot(P.ix||0,P.iy||0)>.1)return;P.d8=((6+Math.round(tfYaw()/(Math.PI/4)))%8+8)%8}
/* the stick and keys go the way the camera faces: up is forward */function tiltInput(ix,iy){const T=TILT;if(!T.free||!(T.k>0))return[ix,iy];const a=tfYaw(),c=Math.cos(a),s=Math.sin(a);return[ix*c-iy*s,ix*s+iy*c]}
/* a millipede or forest centipede: drawn whole once (its light, flame tint and kept colours worked out once, not once a segment), then each segment cut out by its own sprite onto a card of its own */
function tfMilli(m,A){const T=TILT,mk=()=>{const c=document.createElement('canvas');c.width=c.height=1;c.g=c.getContext('2d');return c};if(!T.mq)T.mq=new Map()/* one scratch per segment size, exactly that size: a bigger one was copied whole (and sent whole to the card sheet) for every segment, the millipede costing twenty times any other bug */;if(!m._tc)m._tc=[mk(),mk()]/* its own pair, only as big as its body: a screen-sized pair shared by all of them was copied whole each frame, and the next one's drawing overwrote the last one's before its cards were cut */
  const[C,K]=m._tc;
  const M=ctx.getTransform(),sv=ctx,svK=typeof CMK!=='undefined'?CMK:null;let x0=m.x,x1=m.x,y0=m.y,y1=m.y;for(const q of m.tr){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}
  const pd=2*(m.sc||1),rx=Math.floor(M.a*X(x0-pd)+M.e),ry=Math.floor(M.d*Y(y0-pd)+M.f),rw=Math.ceil(M.a*(x1-x0+2*pd)*TS)+2,rh=Math.ceil(M.d*(y1-y0+2*pd)*TS)+2;if(rx>cv.width||ry>cv.height||rx+rw<0||ry+rh<0)return/* off the frame, as before */;
  for(const c of[C,K]){if(c.width<rw||c.height<rh){c.width=Math.max(c.width,rw);c.height=Math.max(c.height,rh)}c.g.setTransform(1,0,0,1,0,0);c.g.clearRect(0,0,rw,rh);c.g.setTransform(M.a,M.b,M.c,M.d,M.e-rx,M.f-ry);c.g.imageSmoothingEnabled=false}K.any=0;
  ctx=C.g;if(svK)CMK=K;try{drawMilli(m)}finally{ctx=sv;CMK=svK}
  const sg=m._sg||[],kp=K.any,Q=T.mq;
  for(let q=0;q<(m._sn||0);q++){const e=sg[q];if(!e||e[4]==null)continue;const[xx,yy,spr,,bx,by,w]=e,fy=yy+(by+w*sprFoot(spr)-Y(yy))/TS/* the card stands on the segment's lowest drawn pixel (its legs), not its middle, so no part of it sinks under the ground */;
    A(xx,fy,()=>{const sx=M.a*bx+M.e-rx,sy=M.d*by+M.f-ry,sw=Math.max(1,Math.round(M.a*w));let q2=Q.get(sw);if(!q2){q2=mk();q2.width=q2.height=sw;Q.set(sw,q2)}
      const cut=src=>{const g=q2.g;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='copy';g.imageSmoothingEnabled=false;g.drawImage(src,Math.round(sx),Math.round(sy),sw,sw,0,0,sw,sw);g.globalCompositeOperation='destination-in';g.drawImage(spr,0,0,sw,sw);g.globalCompositeOperation='source-over';return q2};
      ctx.drawImage(cut(C),0,0,sw,sw,bx,by,w,w);if(kp&&typeof CMK!=='undefined'&&CMK){const g=CMK.g;g.save();g.setTransform(ctx.getTransform());g.imageSmoothingEnabled=false;g.drawImage(cut(K),0,0,sw,sw,bx,by,w,w);g.restore();CMK.any=1}},m.giant?3:1.5,m.giant?3:2,1,{ex:xx,ey:yy}/* its height is the ground under the segment itself, not under its legs' tips (by a ledge's lip those can be on the ground below) */)}}
/* how far down a sprite its lowest opaque pixel lies (0 top .. 1 bottom), worked out once per sprite */
function sprFoot(c){if(c._ft!=null)return c._ft;let f=1;try{const D=c.getContext('2d').getImageData(0,0,c.width,c.height).data;f=0;for(let y=c.height-1;y>=0&&!f;y--)for(let x=0;x<c.width;x++)if(D[(y*c.width+x)*4+3]>40){f=(y+1)/c.height;break}}catch(e){f=1}return c._ft=f||1}
/* the millipede's segment filter: a row (row cards), one segment (free look), or collect where the segments lie */function tiltOnly(x,y,q){const o=TILT.only;if(typeof o==='number')return Math.floor(y)===o;if(o.col){o.col.push([x,y,q]);return false}return q===o.seg}
function tfBegin(){const T=TILT,w=cv.width,h=cv.height,mk=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d')]};
  if(!T.fl){[T.fl,T.flx]=mk();[T.sc,T.scx]=mk();[T.kp,T.kpx]=mk()}if(!TFL.cc)[TFL.cc,TFL.ccx]=mk();for(const c of[T.fl,T.sc,T.kp])if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  const M=ctx.getTransform(),th=T.k*T.ang*Math.PI/180,px=M.a*X(P.x)+M.e,py=M.d*Y(P.y)+M.f,a=tfYaw(),zs=ZOOM.s||1,vh=(VIEW.on?VIEW.s:T.pd?T.vh0:VH)/zs*dpr;
  T.p={cs:Math.cos(a),sn:Math.sin(a),s:Math.sin(th),c:Math.cos(th),D:vh*T.dist,Z:1+(T.zoom-1)*T.k,px,py,ox:px+(w/2-px)*T.k,oy:py+(h/2+vh*(T.low-.5)-py)*T.k,w,h,M};
  T.main=ctx;T.bbOn=1;T.bbQ=0;T.bb=[];T.flo=0;if(!gard){/* level 1: the frame so far is its floor; the walls drawn next are their own texture */T.flx.setTransform(1,0,0,1,0,0);T.flx.clearRect(0,0,w,h);T.flx.drawImage(cv,0,0);T.flo=1}
  /* the depth queue (salamanders, dragonflies, the flame, doors, furniture...) goes on cards too */const dz=gard?[6,6,4]:[2,4,1];for(const[r,f,x,y,sz,o]of draw.dq||[]){if(sz)tfAdd(x,y,f,sz[0],sz[1],sz[2],sz[3]?Object.assign({pb:sz[3]},o):o);else if(Math.hypot(x-P.x,y-P.y)<TFL.R){const s=tfFit(f,x,y,dz);tfAdd(x,y,f,s[0],s[1],s[2],o)}}/* an entry may say its card's size [half width, up, down] in tiles, and a 4th: tiles more its depth is pulled toward the camera; a 6th: the card's options ({keep:1}: stays lit through a fade to black) */;if(draw.dq)draw.dq.length=0;tfBarsQueue();return 1}
/* is this frame drawn on cards (the 3D view)? Asked while the depth queue fills, before tiltBegin */
function tiltCards(){return!!(TILT.act&&TILT.free&&!draw.eyeIn)}
/* something long reaching across the floor (a tongue, a chain, a tail) from a to b ([x, y, height] in tiles), drawn by fn as top-down draws
   it: tilted, it is cut into slices along its length, each a card standing at its own spot on the line and drawing only its own stretch
   (cut square across the line, the end slices left open), so every part of it stands at its own depth and height. Depth-queue entries */
function tiltStrip(a,b,fn,n){const len=Math.hypot(b[0]-a[0],b[1]-a[1]);n=n||Math.max(2,Math.min(16,Math.ceil(len/.75)));
  const at=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f],L=[];
  for(let s=0;s<n;s++){const f0=s/n,f1=(s+1)/n,m=at((f0+f1)/2),p0=at(f0),p1=at(f1),pad=s===0||s===n-1?1.2:.7;
    const hw=Math.abs(p1[0]-p0[0])/2+pad,ht=Math.max(p0[2],p1[2])+Math.abs(p1[1]-p0[1])/2+pad,hb=Math.abs(p1[1]-p0[1])/2+pad;
    L.push([depthRow(m[0],m[1]),()=>{const S=q=>[X(q[0]),Y(q[1])-q[2]*TS],A=S(p0),B=S(p1),dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,ux=dx/l,uy=dy/l,F=TS*30,
      e0=s===0?F:0,e1=s===n-1?F:0/* the end slices run on past the line's ends */;ctx.save();ctx.beginPath();ctx.moveTo(A[0]-ux*e0+nx*F,A[1]-uy*e0+ny*F);ctx.lineTo(B[0]+ux*e1+nx*F,B[1]+uy*e1+ny*F);ctx.lineTo(B[0]+ux*e1-nx*F,B[1]+uy*e1-ny*F);ctx.lineTo(A[0]-ux*e0-nx*F,A[1]-uy*e0-ny*F);ctx.closePath();ctx.clip();try{fn()}finally{ctx.restore()}},m[0],m[1],[hw,ht,hb]])}
  return L}
/* life bars while tilted. A creature's bar (draw.fbars) is pushed as its card draws, in the flat view's spots; on the world canvas it would be
   wiped with everything else drawn after the 3D view. So each bar keeps the foot of the card that pushed it (tfBarsAt), is set aside
   (tfBarsKeep) and stands next frame on a card of its own at that foot, in front of everything (top), as top-down draws it over the walls */
function tfBarsAt(b,n){const F=draw.fbars;if(F)for(let i=n;i<F.length;i++)if(F[i][4]==null){F[i][4]=b.x;F[i][5]=b.y}}
function tfBarsKeep(){const B=TILT.bars||(TILT.bars=[]),seen=new Set();for(const[x,y,k,w,wx,wy]of draw.fbars){const key=x+','+y;if(wx==null||seen.has(key))continue;seen.add(key);B.push([wx,wy,x-X(wx),y-Y(wy),k,w])}}
function tfBarsQueue(){const B=TILT.bars;if(!B||!B.length)return;for(const[wx,wy,ox,oy,k,w]of B){const bw=(w||TS*1.2)/TS;tfAdd(wx,wy,()=>fbarDraw(X(wx)+ox,Y(wy)+oy,k,w),bw/2+.2,Math.max(.5,-oy/TS+.5),.3,{top:1})}B.length=0}
/* a depth-queue entry that doesn't say its card's size gets one fitted to what it draws, so nothing big (the monastery head, a tower) is cut
   down to the default square. Each kind (the code that queued it) is drawn onto a big sheet the first time it shows, and again every
   TFL.fitF frames (one kind a frame), and its card grows to hold what it drew: never smaller than the default, never shrinking */
function tfFit(f,x,y,dz){const F=TFL.fit||(TFL.fit=new Map()),key=f.toString();let o=F.get(key);const fid=draw.fid|0;
  if(!o){o={s:dz.slice(),n:-1e9};F.set(key,o)}
  if((o.n<0||fid-o.n>=TFL.fitF&&TFL.fitL!==fid)&&(o.q|0)<TFL.fitQ){o.n=fid;TFL.fitL=fid;const m=tfFitBox(f,x,y);let g=0;if(m)for(let i=0;i<3;i++){const v=Math.max(o.s[i],Math.min(TFL.fitB[i],m[i]+.25));if(v>o.s[i])g=1;o.s[i]=v}o.q=g?0:(o.q|0)+1}/* once it stops growing for TFL.fitQ looks, it is left alone (each look draws it on a sheet and reads it back: a stall every half second in the head fight) */
  return o.s}
/* what a card's drawing covers: [half width, up, down] in tiles from its foot, drawn at one art pixel a pixel */
function tfFitBox(f,x,y){const M=TILT.p&&TILT.p.M;if(!M)return null;const B=TFL.fitB,tsd=TS*dpr,as=Math.min(1,16/tsd),tA=tsd*as,w=Math.ceil(2*B[0]*tA),h=Math.ceil((B[1]+B[2])*tA);
  if(!TFL.fc){TFL.fc=document.createElement('canvas');TFL.fcx=TFL.fc.getContext('2d',{willReadFrequently:true})}const C=TFL.fc,g=TFL.fcx;if(C.width!==w||C.height!==h){C.width=w;C.height=h}
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(M.a*as,0,0,M.d*as,Math.round(B[0]*tA-M.a*as*X(x)),Math.round(B[1]*tA-M.d*as*Y(y)));g.imageSmoothingEnabled=false;
  const sv=ctx,cm=typeof CMK!=='undefined'?CMK:null;ctx=g;if(cm)CMK=null/* no keep marks from the measuring copy */;try{g.save();f();g.restore()}catch(e){}finally{ctx=sv;if(cm)CMK=cm}
  const D=g.getImageData(0,0,w,h).data;let x0=w,x1=-1,y0=h,y1=-1;for(let j=0;j<h;j++){const r=j*w*4;for(let i=0;i<w;i++)if(D[r+i*4+3]){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}}
  if(x1<0)return null;const cx=B[0]*tA,fy=B[1]*tA;return[Math.max(cx-x0,x1+1-cx)/tA,Math.max(0,fy-y0)/tA,Math.max(0,y1+1-fy)/tA]}
/* wading: his card sinks so his waterline sits on the water, the ring centred on it (wadeRing) */function tfSink(){return P.wd>.08&&!P.fly&&!P.grabbed?(Y(P.y+.5)-pWaterY(P.wd))/TS:0}
function tfHaze(){const a=TILT.ahead;return Math.min(TFL.f0+TFL.f1,a?Math.max(4,a-.8):1e9)}/* where the far haze is fully black: a set distance ahead (the frame drawn taller for tall walls must not see further), or short of the frame's edge if that comes first */
function tfReach(){return Math.max(TFL.R,tfHaze()+2)}/* as far as the view reaches ahead (the haze ends just short of the frame's edge): things come in through the haze, never popping in at a fixed radius */
function tfAdd(x,y,fn,hw,ht,hb,o){if(Math.hypot(x-P.x,y-P.y)<TFL.rc)TILT.bb.push(Object.assign({x,y,fn,hw,ht,hb,k:TFL.kk},o))}/* k: what kind of thing, for the timing (TFL.kk set as each kind is queued) */
/* the garden's rows while free: only the fallen leaves lie flat in the floor; everything else stands on cards, queued once */
function tfGardenRow(j,i0,i1,j0){const T=TILT;let t=pfmT();if(!T.bbQ){T.bbQ=1;tfQueue();pfm('    rows: queue',t)}ctx.save();ctx.imageSmoothingEnabled=false;t=pfmT();if(LDG&&tglOk())ldgDrawRow(j,i0,i1,j0)/* real heights: the rock faces go into the ground image, laid on the walls (tilt-gl.js) */;if(gard.bldA&&gard.bldA.length)pmBldDrawRow(j,i0,i1)/* a painted map's buildings: their faces and roofs go into the ground picture too, laid on their blocks */;pfm('    rows: ledges',t);t=pfmT();TFL.air=1;gDrawLeaves(j);TFL.air=0;pfm('    rows: leaves',t);t=pfmT();if(fmOn(gard))gDrawMist(j,i0,i1);pfm('    rows: mist',t);ctx.restore()}
/* a tree's card fits its art (the art's canvas is 17 by 20 tiles, mostly empty: cards that size filled the atlas, drawn and sent to the graphics card every frame), with a tile spare round it for flames and beards */
function tfTreeBox(T){const A=gTreeArt(T);if(A._tb)return A._tb;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const c of[A.c,...(A.sl||[]).map(S=>S.c)]){const b=c&&gBB(c);if(!b)continue;x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[0]+b[2]);y1=Math.max(y1,b[1]+b[3])}
  if(x1<0)return A._tb=[9,13,4];return A._tb=[Math.max(A.ax-x0,x1-A.ax)/16+1,(A.ay-y0)/16+.5+1,Math.max(0,(y1-A.ay)/16-.5)+1]}
/* the art every stone, bush, statue and pond works out the first time it is drawn, done once when the map first shows (each stone's shape alone
   takes tens of ms: built as it came into view, the game stalled for a moment every time a new one appeared) */
function tfWarm(G){if(G.warmQ===undefined){/* the jobs, nearest him first: a stone's shape (a slice at a time), its flat NES look, a pond's scum */const L=[];
    for(const R of G.rocks){if(R.hl)continue;const cr=R.crag||R.stump||R.hut||R.ruin;L.push({x:R.x+R.w/2,y:R.y+R.d,f:cr?()=>{gCragArt(R);return 1}:()=>{if(!R.art){const g=R._ag||(R._ag=gRockGen(R));if(!g.next().done)return 0;R._ag=null}if(NESA)nesFlat(R.art.c,1);return 1}})}
    for(const Bu of G.bushes)L.push({x:Bu.x,y:Bu.y,f:()=>{gBushArt(Bu);return 1}});for(const S of G.statues)if(!S.ftn)L.push({x:S.x,y:S.y,f:()=>{gStatueArt(S);return 1}});
    if(!G.pl)gPoolsInit();for(const Pl of G.pl)L.push({x:Pl.x0+Pl.W0/32,y:Pl.y0+Pl.H0/32,f:()=>{if(!Pl.alg){const g=Pl._ag||(Pl._ag=gPoolAlgGen(Pl));if(!g.next().done)return 0;Pl._ag=null}if(!Pl.rim)gPoolRim(Pl);if(Pl.F&&NESA)waterMaskOf(Pl,Pl.F,Pl.W0,Pl.H0,.5);if(Pl.st&&Pl.st.stones.length&&!Pl.stn)Pl.stn=strmStones(Pl);return 1}});
    L.sort((a,b)=>Math.hypot(b.x-P.x,b.y-P.y)-Math.hypot(a.x-P.x,a.y-P.y));G.warmQ=L}
  /* a few ms of it a frame (TFL.warm), so the map never stalls to make them: what comes into view first is made first */
  /* what is near him (coming into view soon) gets its few ms every frame; what is far off only the frame budget's spare time (perf-budget.js), so a map
     with hundreds of stones doesn't pay for them all, every frame, for a minute. Re-sorted now and then as he walks, nearest first */
  const Q=G.warmQ,t0=performance.now();if(!Q.length)return;if(!(G.warmN>0)){G.warmN=60;for(const q of Q)q.d=Math.hypot(q.x-P.x,q.y-P.y);Q.sort((a,b)=>b.d-a.d)}G.warmN--;
  const spare=Math.max(0,Math.min(TFL.warm,PB.bud-(PB.w??PB.bud)-1));while(Q.length){const q=Q[Q.length-1],lim=Math.hypot(q.x-P.x,q.y-P.y)<(TFL.rc||12)+8?TFL.warm:spare;if(performance.now()-t0>=lim)break;if(q.f())Q.pop()}}
function tfDrops(A){if(draw.dropFn)for(const d of drops)if(!d.hid&&!d.mat&&SEEN(d.x,d.y,d))A(d.x,d.y+.3,()=>draw.dropFn(d),.8,1.6,.5)}/* pickups (bombs, kits, boosts) stand upright on the floor spot */
function tfQueue(){TFL.rc=tfReach();if(!gard)return tfQueueL1();const G=gard,A=tfAdd;tfDrops(A);tfWarm(G);TFL.kk='rocks, bushes, statues';
  for(const R of G.rocks)if(!R.hl)A(R.x+R.w/2,R.y+R.d,()=>(R.crag||R.stump||R.hut||R.ruin?gDrawCrag:gDrawRock)(R),...(R.cust?pcBox(R.cust):[R.w/2+2,R.d+6,1]),{see:(R.hut||R.ruin)&&R.w>TFL.wide/* never a rock (Gage): only a hut or ruin among them */});
  for(const p of G.cust||[]){const b=pcBox(p.q);A(p.x+.5,p.y+.5,()=>pcDraw(p),b[0],b[1],b[2],{see:pcWide(p.q)})}for(const f of G.fen||[])A(f.x+.5,f.y+.6,()=>pmFenceDraw(f),1.6,2.4,1.3);for(const it of G.pm&&G.pm.items||[])if(it.k==='light')A(it.x+.5,it.y+.6,()=>pcLightDraw(it),.8,1.9,.5);
  for(const Bu of G.bushes)A(Bu.x+Bu.w/2,Bu.y+.95,()=>gDrawBush(Bu),Bu.w/2+1.5,4,1);for(const Lg of G.logs||[])A(Lg.x+Lg.w/2,Lg.y+1,()=>gDrawLog(Lg),Lg.w/2+2,3,1);
  if(!tglOk())/* the GL view builds the rim as a real ring (tglFount) */for(const F of G.founts||[]){const Ar=ftnArt(F);A(F.cx,F.cy,()=>{for(const j of Ar.byRow.keys())ftnDrawRow(F,j,-1e9,1e9)},FTN.R+3,FTN.R+6,FTN.R+2)}
  for(const S of G.statues)A(S.x+S.w/2,S.y+S.h,()=>(S.ftn?ftnDrawStatue:gDrawStatue)(S),S.w/2+2,S.h+7,1,{see:S.w>TFL.wide});for(const S of G.skel||[])A(S.x,S.y,()=>gDrawSkel(S),2,2,1);for(const o of G.bones||[])A(o.x,o.y,()=>cryptFlotDead(o),1,1.3,.6);
  TFL.kk='trees';{const a=tfYaw(),fx=Math.sin(a),fy=-Math.cos(a),FO=G.forest&&TGL.fol&&tglOk(),E=new Set(FO?[]:G.edgeT||[]),ES=FO?tglFolTrunks()/* the wall of leaves: its own row of trunks in front, the wall's old trunks left to the top-down view */:tfEdgeS(G);/* the wood's wall: a trunk behind him (between him and the camera) is left out, or it would hide him */
  for(const T of(FO?[]:G.edgeT||[]).concat(ES,G.trees)){if((E.has(T)||T.es)&&(T.x+.5-P.x)*fx+(T.y+1-P.y)*fy<-1)continue;const bx=T.cust?pcBox(T.cust):tfTreeBox(T);A(T.x+.5,T.y+1,()=>{gDrawTree(T);for(const S of gTreeArt(T).sl||[])gDrawTree(T,S)},bx[0],bx[1],bx[2])}}
  TFL.kk='bugs';if(draw.beetlesFn)for(const b of beetles)if(!b.dead)A(b.x,b.y,()=>draw.beetlesFn(1,b),2,3,1);
  if(draw.miteFn)for(const m of mDieVis())if(!(m.kind==='milli'&&!m.skin&&m.tr))A(m.x,m.y,()=>draw.miteFn(m),2,3,1)/* the death blink */;
  if(draw.miteFn){const L=TFL.mL||(TFL.mL=[]);L.length=0;for(const m of mites)if(!m.dead&&SEEN(m.x,m.y,m)&&Math.hypot(m.x-P.x,m.y-P.y)<TFL.rc)L.push(m);pbBugs(L)/* the frame budget: calm bugs past its line fade out (perf-budget.js) */;
    for(const m of L){if(m.pbA<=0)continue;const o={fa:m.pbA,km:m.kind};PB.kn[m.kind]=(PB.kn[m.kind]||0)+1;if(m.kind==='milli'&&!m.skin&&m.tr){tfMilli(m,(x,y,f,hw,ht,hb,q)=>A(x,y,f,hw,ht,hb,q?Object.assign({},q,o):o)/* each segment its card */);continue}A(m.x,m.y,()=>draw.miteFn(m),2,3,1,o)}}
  TFL.kk='striders';tfStriders(A);tfAir(A);TFL.kk='bugs';actCard(A)/* the Action icon over his head */;
  if(typeof rollers!=='undefined')for(const e of rollers)if(SEEN(e.x,e.y,e))A(e.x,e.y+.4,()=>drawRoller(e),2,2.9,.6)/* stood on the ball's bottom (.4 below its spot), or its lower half sank into the ground */;
  /* the grass and weeds stand too, each tuft on its own, rooted where it grows, so he sorts against every blade (gDrawGrass(j,i+1,i-1) draws tile i alone; its draws are caught, not drawn) */
  TFL.kk='grass';{const R=TFL.gR,j0=Math.max(0,Math.floor(P.y-R)),j1=Math.min(H-1,Math.ceil(P.y+R)),sv=ctx,rec=[],x0=X(0),y0=Y(0),tx=X(1)-x0,ty=Y(1)-y0;
    const bd=TFL.bd||(TFL.bd=new Map()),rd=(...a)=>{if(a.length===5)rec.push(a)};ctx=new Proxy(sv,{get(o,k){if(k==='drawImage')return rd;const v=o[k];if(typeof v!=='function')return v;let f=bd.get(k);if(!f||f.o!==o){f=v.bind(o);f.o=o;bd.set(k,f)}return f/* bound once, not on every call */},set(o,k,v){o[k]=v;return true}});
    const svK=typeof CMK!=='undefined'?CMK:null;CMK=null/* the flowers' keep marks go with their cards */;try{for(let j=j0;j<=j1;j++)for(let i=Math.max(0,Math.floor(P.x-R));i<=Math.min(W-1,P.x+R);i++){const k=i+j*W;if(G.grass[k]||G.path[k]||(G.weed&&G.weed[k]))gDrawGrass(j,i+1,i-1)}}finally{ctx=sv;CMK=svK}
    for(const a of rec){const[im,x,y,w,h]=a;tfAdd((x+w/2-x0)/tx,(y+h-y0)/ty,()=>{tfTuft(im,x,y,w,h,(x+w/2-x0)/tx,(y+h-y0)/ty);if(im._fl)nesFlowerKeep(im,x,y,w,h)},w/2/tx+.05,h/ty+.05,.05,{grass:1,img:a})}}
  TFL.kk='other';/* the mist: each bank its own card (the forest's lies flat on the ground instead: tfGardenRow) */if(G.mist&&!fmOn(G))for(const M of G.mist)if(!M.dr)A(M.x,M.y,()=>{const sv=G.mist;G.mist=[M];try{gDrawMist(Math.floor(M.y),-1e9,1e9)}finally{G.mist=sv}},M.w+2.5,M.d+2.5,1.5);
  /* the ledges' rock faces are walls fixed in the world: one a column, standing at its foot, drawn in upright strips with perspective */
  /* where the lip jogs, the column that juts further south shows its side too: a wall across the step between the two feet, faced with that column's rock */
  if(LDG&&!tglOk())for(const R of LDG.runs)for(let x=R.x0;x<=R.x1;x++){if(Math.abs(x-P.x)>TFL.R)continue;const ci=x-R.x0,l=R.L[ci],f=l+1+R.h,col=(c,l,f)=>()=>ldgDrawRow(l-1,c+1,c-1,-999);
    A(x+.5,f,col(x,l,f),.5,R.h+3,.4,{wall:[x,f,x+1,f]});if(x<R.x1){const l2=R.L[ci+1],f2=l2+1+R.h;if(f2!==f){const s=f2>f?x+1:x,ls=f2>f?l2:l;A(s+.5,Math.max(f,f2),col(s,ls),.5,R.h+3,.4,{wall:[x+1,f,x+1,f2]})}}}
  /* his card stands where his boots touch the ground, half a tile below P.y, so the grass sorts against his feet, not his middle */
  TFL.kk='him';tfHim(A)}
/* his card stands where his boots touch the ground, his facing turned to the one the camera sees; riding, the beetle under him is on the same card (wider and reaching further down) */
function tfHim(A){const r=!!mountRider();A(P.x,P.y+(P.smoke?0:.5)/* sat down: at the front of what he sits on */,()=>mountWith(()=>{const d=P.d8;if(d!=null)P.d8=((d-Math.round(tfYaw()/(Math.PI/4)))%8+8)%8;try{drawPlayerLit()}finally{P.d8=d}}),r?2.7:2.5,4,r?2.3:.5,{me:1,sk:tfSink(),ex:P.x,ey:P.y,ez:P.bh!=null||P.drop&&P.drop.bh!=null?tglPosP()[1]:null/* his height from where he stands, not his drawn foot: half a tile on, that foot can be on the plateau he stands behind (it lifted him onto its top) */})}
/* level 1's standing things, as cards: bugs, beetles, centipedes, the people, him */
function tfQueueL1(){const A=tfAdd;TFL.kk='';tfDrops(A);actCard(A);
  /* the columns: each one a card, drawn as top-down draws it, standing on its foot */if(typeof L1C!=='undefined')for(const S of L1C){const h=S.hv||S.h||5;A(S.x+S.s/2,S.y+S.s,()=>drawSupport(S),S.s/2+1,h+2,.6,{dk:[S.x+S.s/2,S.y+S.s/2,S.s/2+.35]})}
  {const R=TFL.R;for(let j=Math.max(0,Math.floor(P.y-R));j<=Math.min(H-1,P.y+R);j++)for(let i=Math.max(0,Math.floor(P.x-R));i<=Math.min(W-1,P.x+R);i++){const k=i+j*W,v=solid[k]||(halfAt(k)?7:0);if((v===7||v===4)&&!(colAt&&colAt[k]>=0))A(i+.5,j+1,()=>drawColumnAt(i,j),1.5,(wallH[k]||3)+2,.6,{dk:v===4?[i+1,j+1,1.35]:[i+.5,j+.5,.85]})}}
  if(draw.oneMite)for(const m of mites)if(!m.fly&&!m.dead&&SEEN(m.x,m.y,m)){/* a long body goes segment by segment, as in the garden; anything else gets the garden's card size (a card sized to its radius cut the legs and lower half off) */if(m.kind==='milli'&&!m.skin&&m.tr){tfMilli(m,A);continue}A(m.x,m.y,()=>draw.oneMite(m),2,3,1)}
  if(draw.beetlesFn)for(const b of beetles)if(!b.dead&&SEEN(b.x,b.y,b)){const r=1.2*(b.big||1);A(b.x,b.y,()=>draw.beetlesFn(0,b),r+.5,r*1.8,Math.max(1,r*.9))}
  for(const c of cents){const s=c.segs[0];if(!s||c.dead)continue;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of c.segs){x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)}
    A((x0+x1)/2,y1,()=>{const sv=cents.slice();cents.length=0;cents.push(c);try{drawCents(()=>true)}finally{cents.length=0;cents.push(...sv)}},(x1-x0)/2+1.5,(y1-y0)+2.5,1)}
  for(const f of folk)if(f.state!=='saved'&&f.state!=='dead'&&f.state!=='webbed'&&SEEN(f.x,f.y,f))A(f.x,f.y,()=>survDraw(f),1.5,3,.5);
  for(const o of npcs)if(o.kind==='worb'&&SEEN(o.x,o.y,o))A(o.x,o.y,()=>drawWorb(o),1.6,3,.5)/* the people on a painted map */;
  tfHim(A)}
/* after the row pass: the frame so far is the floor; turn it, lay it back, then the cards far to near.
   All of it is drawn into a small buffer whose pixel is one art pixel at his distance (TILT.lo), then blown up whole: so he is always
   exactly his sprite, and near or far everything shares one pixel grid, as the old consoles drew it. */
function tfEnd(){if(tglOk())return tglEnd();const T=TILT,p=T.p,m=T.main,w=p.w,h=p.h,tsd=TS*dpr,u=TFL.lo?p.Z*tsd/16:1,bw=Math.ceil(w/u),bh=Math.ceil(h/u);ctx=m;if(!T.bbQ){T.bbQ=1;tfQueue()}
  if(!T.lo){T.lo=document.createElement('canvas');T.lox=T.lo.getContext('2d')}if(T.lo.width!==bw||T.lo.height!==bh){T.lo.width=bw;T.lo.height=bh}const B=T.lox;
  T.flx.setTransform(1,0,0,1,0,0);T.flx.clearRect(0,0,w,h);T.flx.drawImage(cv,0,0);
  const r=T.scx;r.setTransform(1,0,0,1,0,0);r.clearRect(0,0,w,h);r.translate(p.px,p.py);r.rotate(-Math.atan2(p.sn,p.cs));r.translate(-p.px,-p.py);r.imageSmoothingEnabled=false;r.drawImage(T.fl,0,0);r.setTransform(1,0,0,1,0,0);
  B.setTransform(1,0,0,1,0,0);B.imageSmoothingEnabled=false;B.globalAlpha=1;B.fillStyle='#000';B.fillRect(0,0,bw,bh);
  const fa=d=>T.k*Math.max(0,Math.min(1,(-d-TFL.f0*tsd)/(TFL.f1*tsd)));
  for(let by=0;by<bh;by++){const oy=(by+.5)*u,q=(oy-p.oy)/(p.D*p.Z),den=p.c+q*p.s;if(den<=.02)continue;const d=q*p.D/den,sy=Math.floor(p.py+d);if(sy<0||sy>=h)continue;
    const z=p.D-d*p.s;if(z<=1)continue;const sc=p.Z*p.D/z;B.drawImage(T.sc,0,sy,w,1,(p.ox-p.px*sc)/u,by,w*sc/u,1);const f=fa(d);if(f>0){B.fillStyle=`rgba(0,0,0,${f.toFixed(3)})`;B.fillRect(0,by,bw,1)}}
  /* where a world point lands: buffer x, foot y, scale */
  const pj=(wx,wy)=>{const dx=p.M.a*X(wx)+p.M.e-p.px,dy=p.M.d*Y(wy)+p.M.f-p.py,xr=dx*p.cs+dy*p.sn,d=-dx*p.sn+dy*p.cs,z=p.D-d*p.s;return{d,z,sc:p.Z*p.D/z,x:(p.ox+xr*p.Z*p.D/z)/u,y:(p.oy+p.Z*d*p.c*p.D/z)/u}};
  const L=[];for(const b of T.bb){const q=pj(b.x,b.y);if(q.z<p.D*(b.grass?TFL.gNear:.3))continue/* behind the camera, or grass right in its face */;b.q=q;b.d=q.d;L.push(b)}
  L.sort((a,b)=>a.d-b.d);const C=TFL.cc,g=TFL.ccx,cw=Math.ceil(18*tsd),ch=Math.ceil(18*tsd);if(C.width<cw||C.height<ch){C.width=cw;C.height=ch}
  for(const b of L){const rw=Math.ceil(2*b.hw*tsd),rh=Math.ceil((b.ht+b.hb)*tsd),q=b.q;
    if(b.img&&!(fa(b.d)>0)){/* a tuft in the light: straight on, no card */const[im,,,w,h]=b.img,k=q.sc/u,dw=Math.round(w*p.M.a*k),dh=Math.round(h*p.M.d*k);if(dw>0&&dh>0)B.drawImage(im,Math.round(q.x-dw/2),Math.round(q.y-dh),dw,dh);continue}
    if(b.wall){/* a wall shows only its front: seen from behind, its ends land the wrong way round */const[ax,ay,bx,by]=b.wall,l0=pj(ax,ay),l1=pj(bx,by);if(l1.x<=l0.x||l0.z<p.D*.3||l1.z<p.D*.3)continue}
    g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,rw+2,rh+2);
    g.setTransform(p.M.a,0,0,p.M.d,b.hw*tsd-p.M.a*X(b.x),b.ht*tsd-p.M.d*Y(b.y));g.imageSmoothingEnabled=false;const sv=ctx;ctx=g;const nb=draw.fbars?draw.fbars.length:0;TFL.card=1;try{g.save();b.fn();g.restore();tfBarsAt(b,nb)}catch(e){}finally{ctx=sv;TFL.card=0}
    const f=fa(b.d);if(f>0){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(0,0,0,${f.toFixed(3)})`;g.fillRect(0,0,rw,rh);g.globalCompositeOperation='source-over'}
    if(b.wall){/* one strip per art pixel across, each at its own distance, edges rounded so the strips butt with no gap */const n=16,a=rw/n,[ax,ay,bx,by]=b.wall,at=v=>pj(ax+(bx-ax)*v,ay+(by-ay)*v);let e0=at(0),x0=Math.round(e0.x);
      for(let s=0;s<n;s++){const e1=at((s+1)/n),x1=Math.round(e1.x);if(x1>x0){const sc=(e0.sc+e1.sc)/2,fy=(e0.y+e1.y)/2,y0=Math.round(fy-b.ht*tsd*sc/u),y1=Math.round(fy+b.hb*tsd*sc/u);B.drawImage(C,s*a,0,a,rh,x0,y0,x1-x0,y1-y0)}e0=e1;x0=x1}continue}
    const k=q.sc/u,dx=Math.round(q.x-b.hw*tsd*k),dy=Math.round(q.y-b.ht*tsd*k);B.drawImage(C,0,0,rw,rh,dx,dy,Math.round(rw*k),Math.round(rh*k))}
  m.save();m.setTransform(1,0,0,1,0,0);m.imageSmoothingEnabled=false;m.drawImage(T.lo,0,0,bw,bh,0,0,bw*u,bh*u);
  m.restore();T.kpx.setTransform(1,0,0,1,0,0);T.kpx.clearRect(0,0,w,h);T.kpx.drawImage(cv,0,0);return m}
/* the forest's south wall while tilted: top-down it is only the canopy's treetops (drawn flat over everything, so it can't stand in the tilted view); tilted, trunks two deep like the other three sides, just past the last open row of each column */
function tfEdgeS(G){if(!G.forest||!G.edgeT||!G.rect)return[];if(G.edgeTS&&G.edgeTS.S===solid)return G.edgeTS;const L=[],[rx,ry,rw,rh]=G.rect,rn=gRng(rx*31+rw*977+rh*13+7),TS0=[11,23,37,41,53,67,71,89,97,103,113,127,131,151,163,173],TK=[1,2,5,9,13];L.S=solid;
  for(let d=0;d<2;d++)for(let x=rx-3;x<rx+rw+3;x+=2+Math.floor(rn()*2)){const cx=Math.max(0,Math.min(W-1,x));let ys=-1;for(let y=H-1;y>=0;y--)if(solid[cx+y*W]!==12){ys=y;break}const j=Math.floor(rn()*2),s=TS0[TK[Math.floor(rn()*TK.length)]];if(ys<ry)continue;
    L.push({x,y:ys+2+2*d+j,R:20,sd:s*7919,ck:'f'+s,v:TS0.indexOf(s),simple:1,lo:0,es:1,lx:Math.min(rx+rw-.5,Math.max(rx+.5,x+.5)),ly:Math.min(ry+rh-.5,ys+.5)})}
  return G.edgeTS=L}

/* what drifts in the air (falling leaves, spore motes, the crags' blown spores, moths): each on its own little card standing at the spot under it, drawn up at its height, so it hangs in the 3D view instead of lying flat on the ground image. TFL.one picks the one thing a draw call draws; TFL.air keeps the airborne ones out of the ground image */
function tfSkip(o){return TFL.one?TFL.one!==o:!!(TFL.air&&o.z>0)}
function tfAir(A){const G=gard;if(!G)return;const u=Math.max(1,Math.round(TS/16)),one=(o,f)=>()=>{TFL.one=o;try{f()}finally{TFL.one=null}},lv=j=>NESA?gDrawLeavesN(j,u):gDrawLeaves(j);
  const card=(o,x,y,z)=>{if(!(z>0)||!gInMap(x,y))return;A(x,y,one(o,()=>lv(Math.floor(y))),.4,z+.5,.3)};
  TFL.kk='air';if(NESA)for(const d of dust)if(d.x!==-99){d._lk=1;const k=Math.floor(d.x)+Math.floor(d.y)*W;if(k>=0&&k<N&&spore[k]>=.05)card(d,d.x,d.y,Math.max(.01,d.z))}
  for(const L of G.leaves){L._lk=3;card(L,L.x,L.y,L.z)}for(const p of parts)if(p.gy!==undefined&&p.life>0&&gInMap(p.x,p.gy))A(p.x,p.gy,one(p,()=>{drawPart(p,SPORE.tilt);ctx.globalAlpha=1}),.4,Math.max(0,p.gy-p.y)+.5,.3)/* the plants' spore puffs: up in the air round him, bigger so they read */;for(const a of G.air||[]){a._lk=2;card(a,a.x,a.y,Math.max(.01,a.z))}
  if(NESA)for(const m of mites)if(!m.dead&&m.kind==='moth'&&SEEN(m.x,m.y,m))A(m.x,m.y,one(m,()=>nesMoths(()=>true,0)),.5,1,.3,{top:1})/* moths fly over everything */}

/* one tuft on its card: a black edge round its foot, so it parts from the tufts behind it (the NES trick), and the torch's warm rim down the
   side of it that faces the flame, fading over TFL.rimR tiles */
function tfTuft(im,x,y,w,h,wx,wy){const iw=im.width,ih=im.height,sx=w/iw,sy=h/ih;
  /* baked once per tuft picture (it was four blits and a clip a tuft, every frame): the tuft with its black foot edge, a pixel wider each side and one deeper */
  let E=im._ed;if(!E||E.b!==TFL.base){E=im._ed=document.createElement('canvas');E.b=TFL.base;E.width=iw+2;E.height=ih+1;const g=E.getContext('2d'),k=document.createElement('canvas');k.width=iw;k.height=ih;const kg=k.getContext('2d');kg.drawImage(im,0,0);kg.globalCompositeOperation='source-in';kg.fillStyle='#000';kg.fillRect(0,0,iw,ih);
    g.save();g.beginPath();g.rect(0,ih*(1-TFL.base),iw+2,ih*TFL.base+1);g.clip();for(const[a,b]of[[0,0],[2,0],[1,1]])g.drawImage(k,a,b);g.restore();g.drawImage(im,1,0)}
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(E,x-sx,y,w+2*sx,h+sy);ctx.restore();
  if(typeof LX!=='number'||LX<-100||!gearOn('torch'))return/* no torch in hand, no rim */;const d=Math.hypot(LX-wx,LY-wy);if(d>TFL.rimR)return;const p=TILT.p,dir=(LX-wx)*p.cs+(LY-wy)*p.sn>0?1:-1;
  /* the warm rim on the side facing the flame, baked once per picture, side and fade step. It fades with distance pixel by pixel in an ordered
     dither (as rimLight does), never by alpha: blended over the dark grass, the orange read as red further from him */
  const k=Math.max(0,Math.min(16,Math.round((1-d/TFL.rimR)*1.6*16)));if(!k)return;const R=im._rim||(im._rim={});let c=R[dir];
  if(!c||c.rc!==TFL.rimC){c=R[dir]=document.createElement('canvas');c.rc=TFL.rimC;c.width=iw;c.height=ih;const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='destination-out';g.drawImage(im,-dir,0);g.drawImage(im,0,1)/* the top edge too */
    /* the rim on grass and plants is their own colour, a step lighter (Gage: the orange was too much round him), never past the grass ramp's top green (a brighter one reads as the bugs' neon) */
    {const id=g.getImageData(0,0,iw,ih),D=id.data;for(let i=0;i<D.length;i+=4){if(!D[i+3])continue;let r=Math.min(255,D[i]*1.3),gg=Math.min(255,D[i+1]*1.3),b=Math.min(255,D[i+2]*1.3);if(gg>138){const k=138/gg;r*=k;gg=138;b*=k}D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255}g.putImageData(id,0,0)}}
  /* the fade step is cut on the fly through one shared scratch picture (a picture baked per tuft, side and step was several new pictures a frame
     while walking, each cut a pixel at a time: the grass hitches) */
  let src=c;if(k<16){const S=TFL.rs||(TFL.rs=document.createElement('canvas'));if(S.width<iw||S.height<ih){S.width=Math.max(S.width,iw);S.height=Math.max(S.height,ih);S.g=null}const g=S.g||(S.g=S.getContext('2d'));
    g.globalCompositeOperation='copy';g.drawImage(c,0,0);g.globalCompositeOperation='destination-out';g.fillStyle=bayPat(g,k);g.fillRect(0,0,iw,ih);g.globalCompositeOperation='source-over';src=S}
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(src,0,0,iw,ih,x,y,w,h);ctx.restore()}
/* the 4x4 ordered dither as a fill: the cells a fade at step k (of 16) takes away, black, repeating from the picture's corner */
function bayPat(g,k){const P=TFL.bp||(TFL.bp=[]);if(!P[k]){const c=document.createElement('canvas');c.width=c.height=4;const q=c.getContext('2d');q.fillStyle='#000';for(let i=0;i<16;i++)if(BAY[i]>=k)q.fillRect(i&3,i>>2,1,1);P[k]=g.createPattern(c,'repeat')}return P[k]}
