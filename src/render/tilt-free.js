/* Free look (test), outdoors: while tilted the camera turns all the way round with him, like the old first-person shooters (it never looks up
   or down). Z / C turn it on a keyboard; on a phone, drag on the right half of the view. The stick and the keys walk the way the camera faces.
   The floor is the frame as drawn before the row pass (ground, water, the light layer), turned about him and laid back on the plane.
   Everything that stands (trees, rocks, bushes, logs, statues, bones, grass and ledge faces in three-tile patches, mist banks, bugs, the depth queue, him) is drawn on a card of its own, its foot on
   the floor, turned to face the camera and scaled by distance, laid far to near. A long body (millipede, forest centipede) is a card per segment.
   The sprites are the same: a tree seen from the north still shows its south face. Bugs and he keep their facings (he turns with the camera). */
const TFL={yaw:0,spd:2.4/* radians a second on the keys */,drag:.012/* radians a pixel dragged */,look:null,R:12/* tiles round him that get cards */,f0:5,f1:5/* the floor fades to black from f0 tiles off, over f1 */};
function tfYaw(){return TFL.yaw*TILT.k}
function tfTick(dt){const T=TILT;if(!T.free){TFL.yaw=0;TFL.look=null;return}if(T.to&&T.k>=.999&&state==='play'){const tn=(keys.has('c')?1:0)-(keys.has('z')?1:0);if(tn){TFL.yaw+=tn*TFL.spd*dt;tfFace()}}
  if(TFL.yaw>Math.PI)TFL.yaw-=2*Math.PI;if(TFL.yaw<-Math.PI)TFL.yaw+=2*Math.PI;if(T.k<=0)TFL.yaw=0}
/* he turns with the camera: faces the way it looks (8 facings) */function tfFace(){if(Math.hypot(P.ix||0,P.iy||0)>.1)return;P.d8=((6+Math.round(tfYaw()/(Math.PI/4)))%8+8)%8}
/* the stick and keys go the way the camera faces: up is forward */function tiltInput(ix,iy){const T=TILT;if(!T.free||!(T.k>0))return[ix,iy];const a=tfYaw(),c=Math.cos(a),s=Math.sin(a);return[ix*c-iy*s,ix*s+iy*c]}
/* the millipede's segment filter: a row (row cards), one segment (free look), or collect where the segments lie */function tiltOnly(x,y,q){const o=TILT.only;if(typeof o==='number')return Math.floor(y)===o;if(o.col){o.col.push([x,y,q]);return false}return q===o.seg}
function tfBegin(){const T=TILT,w=cv.width,h=cv.height,mk=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d')]};
  if(!T.fl){[T.fl,T.flx]=mk();[T.sc,T.scx]=mk();[T.kp,T.kpx]=mk()}if(!TFL.cc)[TFL.cc,TFL.ccx]=mk();for(const c of[T.fl,T.sc,T.kp])if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  const M=ctx.getTransform(),th=T.k*T.ang*Math.PI/180,px=M.a*X(P.x)+M.e,py=M.d*Y(P.y)+M.f,a=tfYaw(),zs=ZOOM.s||1,vh=(VIEW.on?VIEW.s:VH)/zs*dpr;
  T.p={cs:Math.cos(a),sn:Math.sin(a),s:Math.sin(th),c:Math.cos(th),D:vh*T.dist,Z:1+(T.zoom-1)*T.k,px,py,ox:px+(w/2-px)*T.k,oy:py+(h/2+vh*(T.low-.5)-py)*T.k,w,h,M};
  T.main=ctx;T.bbOn=1;T.bbQ=0;T.bb=[];/* the depth queue (salamanders, dragonflies, the flame, doors...) goes on cards too */for(const[r,f,x,y]of draw.dq||[])tfAdd(x,y,f,6,6,4);if(draw.dq)draw.dq.length=0;return 1}
function tfAdd(x,y,fn,hw,ht,hb){if(Math.hypot(x-P.x,y-P.y)<TFL.R)TILT.bb.push({x,y,fn,hw,ht,hb})}
/* the garden's rows while free: only the fallen leaves lie flat in the floor; everything else stands on cards, queued once */
function tfGardenRow(j,i0,i1,j0){const T=TILT;if(!T.bbQ){T.bbQ=1;tfQueue()}ctx.save();ctx.imageSmoothingEnabled=false;gDrawLeaves(j);ctx.restore()}
function tfQueue(){const G=gard,A=tfAdd;
  for(const R of G.rocks)if(!R.hl)A(R.x+R.w/2,R.y+R.d,()=>(R.crag||R.stump||R.hut||R.ruin?gDrawCrag:gDrawRock)(R),R.w/2+2,R.d+6,1);
  for(const Bu of G.bushes)A(Bu.x+Bu.w/2,Bu.y+.95,()=>gDrawBush(Bu),Bu.w/2+1.5,4,1);for(const Lg of G.logs||[])A(Lg.x+Lg.w/2,Lg.y+1,()=>gDrawLog(Lg),Lg.w/2+2,3,1);
  for(const F of G.founts||[]){const Ar=ftnArt(F);A(F.cx,F.cy,()=>{for(const j of Ar.byRow.keys())ftnDrawRow(F,j,-1e9,1e9)},FTN.R+3,FTN.R+6,FTN.R+2)}
  for(const S of G.statues)A(S.x+S.w/2,S.y+S.h,()=>(S.ftn?ftnDrawStatue:gDrawStatue)(S),S.w/2+2,S.h+7,1);for(const S of G.skel||[])A(S.x,S.y,()=>gDrawSkel(S),2,2,1);
  for(const T of(G.edgeT||[]).concat(G.trees))A(T.x+.5,T.y+1,()=>{gDrawTree(T);for(const S of gTreeArt(T).sl)gDrawTree(T,S)},9,13,4);
  if(draw.beetlesFn)for(const b of beetles)if(!b.dead)A(b.x,b.y,()=>draw.beetlesFn(1,b),2,3,1);
  if(draw.miteFn)for(const m of mites){if(m.dead||!SEEN(m.x,m.y,m))continue;if(m.kind==='milli'&&!m.skin&&m.tr){const o={col:[]};TILT.only=o;try{drawMilli(m)}finally{TILT.only=null}for(const[x,y,q]of o.col)A(x,y,()=>{TILT.only={seg:q};try{drawMilli(m)}finally{TILT.only=null}},m.giant?3:1.5,m.giant?3:2,1);continue}A(m.x,m.y,()=>draw.miteFn(m),2,3,1)}
  if(typeof rollers!=='undefined')for(const e of rollers)if(SEEN(e.x,e.y,e))A(e.x,e.y,()=>drawRoller(e),2,2.5,1);
  /* the grass and weeds stand too: a card for every three tiles of a row (gDrawGrass draws a tile either side of the one it's given) */
  {const R=TFL.R,j0=Math.max(0,Math.floor(P.y-R)),j1=Math.min(H-1,Math.ceil(P.y+R));for(let j=j0;j<=j1;j++)for(let c=Math.max(1,Math.floor(P.x-R));c<=Math.min(W-2,P.x+R);c+=3){let any=0;for(let i=c-1;i<=c+1;i++){const k=i+j*W;if(G.grass[k]||G.path[k]||(G.weed&&G.weed[k])){any=1;break}}if(any)A(c+.5,j+.9,()=>gDrawGrass(j,c,c),2.2,2.6,.6)}}
  /* the mist: each bank its own card */if(G.mist)for(const M of G.mist)if(!M.dr)A(M.x,M.y,()=>{const sv=G.mist;G.mist=[M];try{gDrawMist(Math.floor(M.y),-1e9,1e9)}finally{G.mist=sv}},M.w+2.5,M.d+2.5,1.5);
  /* the ledges' rock faces: a card for every three columns at each lip height, standing at the face's foot */if(LDG){const seen=new Set();for(const R of LDG.runs)for(let x=R.x0;x<=R.x1;x++){if(Math.abs(x-P.x)>TFL.R)continue;const c=R.x0+1+3*Math.floor((x-R.x0)/3),l=R.L[x-R.x0],key=c+','+l;if(seen.has(key))continue;seen.add(key);A(c+.5,l+1+R.h,()=>ldgDrawRow(l-1,c,c,-999),2.2,R.h+3,1)}}
  A(P.x,P.y,()=>{const d=P.d8;P.d8=((d-Math.round(tfYaw()/(Math.PI/4)))%8+8)%8/* his facing as the camera sees it */;try{drawPlayerLit()}finally{P.d8=d}},2.5,3.5,1)}
/* after the row pass: the frame so far is the floor; turn it, lay it back, then the cards far to near */
function tfEnd(){const T=TILT,p=T.p,m=T.main,w=p.w,h=p.h,tsd=TS*dpr;ctx=m;if(!T.bbQ){T.bbQ=1;tfQueue()}
  T.flx.setTransform(1,0,0,1,0,0);T.flx.clearRect(0,0,w,h);T.flx.drawImage(cv,0,0);
  const r=T.scx;r.setTransform(1,0,0,1,0,0);r.clearRect(0,0,w,h);r.translate(p.px,p.py);r.rotate(-Math.atan2(p.sn,p.cs));r.translate(-p.px,-p.py);r.imageSmoothingEnabled=false;r.drawImage(T.fl,0,0);r.setTransform(1,0,0,1,0,0);
  m.save();m.setTransform(1,0,0,1,0,0);m.imageSmoothingEnabled=false;m.fillStyle='#000';m.fillRect(0,0,w,h);
  const fa=d=>T.k*Math.max(0,Math.min(1,(-d-TFL.f0*tsd)/(TFL.f1*tsd)));
  for(let oy=0;oy<h;oy++){const q=(oy+.5-p.oy)/(p.D*p.Z),den=p.c+q*p.s;if(den<=.02)continue;const d=q*p.D/den,sy=Math.floor(p.py+d);if(sy<0||sy>=h)continue;
    const z=p.D-d*p.s;if(z<=1)continue;const sc=p.Z*p.D/z;m.drawImage(T.sc,0,sy,w,1,p.ox-p.px*sc,oy,w*sc,1);const f=fa(d);if(f>0){m.fillStyle=`rgba(0,0,0,${f.toFixed(3)})`;m.fillRect(0,oy,w,1)}}
  /* the cards: each drawn alone on the scratch card, its foot at a fixed spot, then laid on at its own place and scale */
  const L=[];for(const b of T.bb){const dx=p.M.a*X(b.x)+p.M.e-p.px,dy=p.M.d*Y(b.y)+p.M.f-p.py,xr=dx*p.cs+dy*p.sn,d=-dx*p.sn+dy*p.cs,z=p.D-d*p.s;if(z<p.D*.3)continue/* behind the camera */;b.d=d;b.xr=xr;b.z=z;L.push(b)}
  L.sort((a,b)=>a.d-b.d);const C=TFL.cc,g=TFL.ccx,cw=Math.ceil(18*tsd),ch=Math.ceil(18*tsd);if(C.width<cw||C.height<ch){C.width=cw;C.height=ch}
  for(const b of L){const rw=Math.ceil(2*b.hw*tsd),rh=Math.ceil((b.ht+b.hb)*tsd);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,rw+2,rh+2);
    g.setTransform(p.M.a,0,0,p.M.d,b.hw*tsd-p.M.a*X(b.x),b.ht*tsd-p.M.d*Y(b.y));g.imageSmoothingEnabled=false;const sv=ctx;ctx=g;try{g.save();b.fn();g.restore()}catch(e){}finally{ctx=sv}
    const f=fa(b.d);if(f>0){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(0,0,0,${f.toFixed(3)})`;g.fillRect(0,0,rw,rh);g.globalCompositeOperation='source-over'}
    const sc=p.Z*p.D/b.z,ox=p.ox+b.xr*sc,oy=p.oy+p.Z*b.d*p.c*p.D/b.z;m.drawImage(C,0,0,rw,rh,ox-b.hw*tsd*sc,oy-b.ht*tsd*sc,rw*sc,rh*sc)}
  m.restore();T.kpx.setTransform(1,0,0,1,0,0);T.kpx.clearRect(0,0,w,h);T.kpx.drawImage(cv,0,0);return m}
/* the phone: a drag on the right half of the view turns the camera (the left half keeps the stick) */
cv.addEventListener('pointerdown',e=>{const T=TILT;if(e.pointerType==='mouse'||state!=='play'||!T.free||!T.to)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(x<r.width/2)return;
  const hx=x-HUDX;if((hudCorner.b||[]).some(b=>hx>=b.x&&hx<=b.x+b.w&&y>=b.y&&y<=b.y+b.h))return;e.preventDefault();e.stopImmediatePropagation();try{cv.setPointerCapture(e.pointerId)}catch(_){}TFL.look={id:e.pointerId,x}},{capture:true});
cv.addEventListener('pointermove',e=>{const L=TFL.look;if(!L||e.pointerId!==L.id)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left;if(TILT.k>=.999){TFL.yaw+=(x-L.x)*TFL.drag;tfFace()}L.x=x},{capture:true});
{const up=e=>{if(TFL.look&&e.pointerId===TFL.look.id)TFL.look=null};cv.addEventListener('pointerup',up,{capture:true});cv.addEventListener('pointercancel',up,{capture:true})}
