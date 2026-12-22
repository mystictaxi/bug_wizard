/* Tilt camera (test): for a big moment the top-down view tips down, in one continuous move, to a low view from behind the player looking north.
   The floor is laid back on a plane (one source row per screen row, as on the SNES), and everything that stands goes on upright cards, one card per
   tile row, scaled by its distance: the same sprites, never squashed. Y toggles it (the phone: the Tilt button); #tilt opens tilted.
   How: everything drawn before the row pass (floor, water, slime, the light layer) is the floor. Each row of the row pass (drawWalls: the depth
   queue, the garden's rows, that row's walls) is drawn on a scratch layer and laid on at its depth, far to near; the player goes in with his own row.
   What the frame draws after the row pass (canopy, re-laid fronts, read-outs) is left out while tilted; the colour-keep masks are off (they don't follow
   the warp). Nothing changes while untilted: k is 0 and none of this runs. */
const TILT={u:0,k:0,to:/(^|[#&])tilt\b/.test(location.hash)?1:/(^|[#&])top\b/.test(location.hash)||navigator.webdriver?0:1/* the low view is the game's own (Dec 19); #top opens top-down, and the review and check tools (driven browsers) see top-down unless they ask for #tilt */,dur:1.6/* seconds for the whole move */,fh:28/* free look: the top-down frame the ground comes from is drawn at least this many tiles tall (tiltPad) */,light:1.2/* the torch reaches this much further when tilted (1: its own pool; a little wider so the view ahead reads, still fading into the dark round him like top-down and the mist) */,lfo:.4/* the torch reaches this much further the way he looks (and less behind) */,lsl:1.25/* and this much less to the sides */,ang:42/* degrees the floor lies back */,
  dist:1.8/* the eye's distance, in view heights: smaller = stronger perspective */,lead:3/* tiles the view leans north, to see further ahead */,fhUp:5/* tiles of frame kept past the haze's end, for walls and faces standing there (their tops are drawn above their feet) */,back:6/* free look: tiles of ground kept behind him (the camera sees about 5 behind his feet) */,
  low:.7/* where he ends up, down the view */,zoom:1.25/* closer at the end */,fogB:7/* tiles over which the floor fades into the haze, ending at the farthest row drawn */,
  on:0,bbOn:0,free:0,act:0,only:null,dy:0,last:0,main:null,p:null};
if(TILT.to)TILT.u=1;
function tiltPre(){const T=TILT,now=performance.now(),dt=Math.min(.05,T.last?(now-T.last)/1000:0);T.last=now;
  T.u=Math.max(0,Math.min(1,T.u+(T.to?1:-1)*dt/T.dur));const u=T.u;T.k=u*u*u*(u*(u*6-15)+10);T.dy=0;T.dx=0;T.act=0;TLD.on=0;T.free=typeof gard!=='undefined'&&!!gard||!!(L1M&&tglOk())/* level 1 too, in real 3D (tilt-gl.js) */;T.fl1=0;tfTick(dt);
  {/* the torch reaches further as the view tips (it lights more of what you see) */if(NTR!==T.ntrS)T.ntrB=NTR;NTR=T.ntrB*(1+(T.light-1)*T.k)*(gearOn('torch')?1:GEAR_DARK)/* the torch off: the dark closes in */;T.ntrS=NTR}
  {/* the night's closing-in edges (#fx) lift as the view tips, so the sky reads */const fx=T.fx||(T.fx=document.getElementById('fx'));if(fx){const o=T.k>0&&TSKY.on?(1-.85*T.k).toFixed(3):'';/* only with the sky on: lifted, the whole view looked washed out */if(fx.style.opacity!==o)fx.style.opacity=o}}
  if(T.k<=0||state!=='play'&&state!=='paused'||STUDIO||SCHEM||!(TS>0))return;T.act=1;if(!draw.eyeIn){const t0=pfmT();tiltPad(1);pfm('taller frame',t0)}T.fl1=T.free&&!gard?1:0/* level 1 free look: its creatures stand on cards, not drawn on the floor */;
  /* lean the view north, snapped to whole device pixels */if(!T.free){T.dy=Math.round(T.k*T.lead*TS*dpr)/(TS*dpr);camY-=T.dy}
  else{/* free look: the top-down frame the ground comes from leans the way he looks, so it reaches as far ahead as it can (a few tiles kept behind him);
     the haze and the torch end before its edge, so nothing ahead is cut off black */const tsd=TS*dpr,hw=cv.width/tsd/2,hh=cv.height/tsd/2,fx=Math.sin(TFL.yaw),fy=-Math.cos(TFL.yaw),ax=Math.abs(fx),ay=Math.abs(fy),L=Math.max(0,Math.min(ax>.01?(hw-T.back)/ax:1e9,ay>.01?(hh-T.back)/ay:1e9))/* as far as it goes with him still back.. tiles from every edge (on a diagonal both sides count) */,ext=Math.min(ax>.01?(hw+L*ax)/ax:1e9,ay>.01?(hh+L*ay)/ay:1e9)-L/* the frame's reach ahead of him */;
    T.dx=Math.round(T.k*L*fx*tsd)/tsd;T.dy=-Math.round(T.k*L*fy*tsd)/tsd;camX+=T.dx;camY-=T.dy;T.ahead=ext+L;TLD.on=1;TLD.fx=fx;TLD.fy=fy;TLD.of=T.lfo*T.k;TLD.sl=1+(T.lsl-1)*T.k}}
/* the torch's pool while tilted: of how far it is pushed the way he looks (1+of ahead, 1-of behind), sl how much narrower to the sides */const TLD={on:0,fx:0,fy:-1,of:0,sl:1};
function tdist(dx,dy){if(!TLD.on)return Math.hypot(dx,dy);const o=TLD.of,f=dx*TLD.fx+dy*TLD.fy,l=(dx*TLD.fy-dy*TLD.fx)*TLD.sl;return(-o*f+Math.sqrt(o*o*f*f+(1-o*o)*(f*f+l*l)))/(1-o*o)}
/* free look on the graphics card: the canvas grows taller (rows above and below the screen) for the world's drawing, so the ground reaches further
   ahead and behind him; the GL view still comes out screen-sized, and the canvas is back to the screen's size before the overlays, the HUD and the CRT pass (tiltDone) */
function tiltPad(on){const T=TILT;if(on){if(T.pd||!T.free||typeof TGL==='undefined'||!TGL.gl||!tglOk())return;const g=TGL.gl;if(!(typeof RETRO!=='undefined'&&RETRO.gl===g&&RETRO.nes&&RETRO.np&&!RETRO.bad))return;
    const tsd=TS*dpr,h0=cv.height,fh=Math.min(T.fh,T.back+TFL.f0+TFL.f1+T.fhUp)/* no further ahead than the haze's end plus the tallest face drawn in the frame: past that it is all black */,pd=Math.max(0,Math.ceil((fh*tsd-h0)/2));if(!pd)return;T.pd=pd;T.h0=h0;T.vh0=VH;
    /* the tall frame is a twin canvas kept from frame to frame, swapped in for the screen's own (resizing the screen's canvas taller and back twice a
       frame made a fresh multi-megabyte picture each time: the browser kept stopping to clear them away, the hitches). Wiped as a resize would */
    const tw=(c,w,h)=>{if(!c){c=document.createElement('canvas');c.g=c.getContext('2d')}if(c.width!==w||c.height!==h){c.width=w;c.height=h}else ctxWipe(c.g);return c};
    T.cv0=cv;T.ctx0=ctx;T.cvP=tw(T.cvP,cv.width,h0+2*pd);cv=T.cvP;ctx=cv.g;VH+=2*pd/dpr;if(sc){T.sc0=sc;T.scx0=scx;T.scP=tw(T.scP,sc.width,cv.height);sc=T.scP;scx=sc.g}
    /* the light layer gets a tall twin of its own, kept from frame to frame: resized every frame it was wiped, and its darkness (which builds up over frames
       to solid where the torch doesn't reach) stayed see-through, so the columns' shadows vanished */if(lc){if(!T.lcP){T.lcP=document.createElement('canvas');T.lxP=T.lcP.getContext('2d')}if(T.lcP.width!==cv.width||T.lcP.height!==cv.height){T.lcP.width=cv.width;T.lcP.height=cv.height}T.lc0=lc;T.lx0=lx;lc=T.lcP;lx=T.lxP}}
  else{if(!T.pd)return;cv=T.cv0;ctx=T.ctx0;ctxWipe(ctx);VH=T.vh0;if(T.lc0){lc=T.lc0;lx=T.lx0;T.lc0=null}if(T.sc0){sc=T.sc0;scx=T.scx0;T.sc0=null;ctxWipe(scx)}T.pd=0;ctx.setTransform(dpr,0,0,dpr,0,0)}}
/* a canvas emptied and its drawing state (transform, saves, clip, alpha) put back to new, as resizing it does, without making a new picture */
function ctxWipe(g){if(!g)return;if(g.reset)g.reset();else{const c=g.canvas;c.width=c.width}}
function tiltPost(){tiltPad(0);if(TILT.dy){camY+=TILT.dy}if(TILT.dx){camX-=TILT.dx;TILT.dx=0}}
/* called where the wall layer would start: lays the floor back on its plane, then sends the row pass to the scratch layer */
function tiltBegin(){const T=TILT;T.on=0;T.bbOn=0;if(!T.act||draw.eyeIn)return 0;if(T.free)return tfBegin();const w=cv.width,h=cv.height,mk=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d')]};
  if(!T.fl){[T.fl,T.flx]=mk();[T.sc,T.scx]=mk();[T.kp,T.kpx]=mk()}for(const c of[T.fl,T.sc,T.kp])if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  T.flx.setTransform(1,0,0,1,0,0);T.flx.clearRect(0,0,w,h);T.flx.drawImage(cv,0,0);
  const M=ctx.getTransform(),th=T.k*T.ang*Math.PI/180,px=M.a*X(P.x)+M.e,py=M.d*Y(P.y)+M.f;
  /* sized to the play view, not the canvas: on a phone the view is a 4:3 band across a tall screen (and the colour pass scales the frame about its middle) */
  const zs=ZOOM.s||1,vh=(VIEW.on?VIEW.s:VH)/zs*dpr,cx=w/2,cy=h/2;
  const p=T.p={cs:1,sn:0,s:Math.sin(th),c:Math.cos(th),D:vh*T.dist,Z:1+(T.zoom-1)*T.k,px,py,ox:px+(cx-px)*T.k,oy:py+(cy+vh*(T.low-.5)-py)*T.k,w,h,M};
  const m=T.main=ctx;m.save();m.setTransform(1,0,0,1,0,0);m.imageSmoothingEnabled=false;m.fillStyle='#000';m.fillRect(0,0,w,h);tiltSky(m,p);
  const tsd=TS*dpr,f1=T.fogB*tsd;
  for(let oy=0;oy<h;oy++){const q=(oy+.5-p.oy)/(p.D*p.Z),den=p.c+q*p.s;if(den<=.02)continue;const d=q*p.D/den,sy=Math.floor(p.py+d);if(sy<0||sy>=h)continue;
    const z=p.D-d*p.s;if(z<=1)continue;const sc=p.Z*p.D/z;m.drawImage(T.fl,0,sy,w,1,p.ox-p.px*sc,oy,w*sc,1);
    /* far off: fades into the haze at the horizon */const fa=T.k*Math.max(0,Math.min(1,(-d-(p.py-f1))/f1));if(fa>0){m.fillStyle=`rgba(${TSKY.fog},${fa.toFixed(3)})`;m.fillRect(0,oy,w,1)}}
  m.restore();T.scx.setTransform(1,0,0,1,0,0);T.scx.clearRect(0,0,w,h);T.scx.setTransform(M);T.scx.imageSmoothingEnabled=false;
  ctx=T.scx;T.on=1;T.cur=-1e9;T.pend=new Map();return 1}
/* the end of row j of the row pass: its card goes on, scaled for its distance, its foot on the floor's plane */
function tiltRow(j){const T=TILT,p=T.p;if(!T.on)return;
  for(const[r,L]of T.pend)if(r<=j){for(const f of L)f();T.pend.delete(r)}/* segments waiting for this row (a long body's nearer half) */T.cur=j;
  tiltLay(T.sc,T.scx,j);if(j===Math.floor(P.y))tiltOwn(j,()=>mountWith(drawPlayerLit),P.y)/* him: his own card, at his exact footing (on the row's card he hopped a row at a time) */}
/* after the row pass: the rest of the scratch layer goes on as the nearest row; what the frame draws from here to the read-outs is put back afterwards */
function tiltEnd(){const T=TILT;if(T.bbOn)return tfEnd();for(const[r,L]of[...T.pend].sort((a,b)=>a[0]-b[0])){for(const f of L)f();T.pend.delete(r);T.cur=r-1;tiltRow(r)}tiltRow(1e6);const m=T.main;ctx=m;T.kpx.setTransform(1,0,0,1,0,0);T.kpx.clearRect(0,0,T.p.w,T.p.h);T.kpx.drawImage(cv,0,0);return m}
function tiltDone(){const T=TILT;if(T.pd){tiltPad(0);ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.save()/* stands in for the frame's own save, lost with the resize */}if(!T.on&&!T.bbOn)return;T.bbOn0=T.bbOn;T.on=0;T.bbOn=0;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(T.kpG)ctx.clearRect(0,0,cv.width,cv.height)/* the frame waits on the graphics card for the CRT pass (tglLay) */;else ctx.drawImage(T.kp,0,0);T.kpG=null;ctx.restore();
  /* the keep masks were drawn where things stood before the warp: wiped, not just flagged empty (flagged, their marks stayed for good and showed as ghosts later) */const wipe=M=>{if(M){M.g.setTransform(1,0,0,1,0,0);M.g.clearRect(0,0,M.width,M.height);M.any=0}};if(CMK&&!(T.bbOn0&&TGL.mk))wipe(CMK);wipe(TLM);wipe(FMK);if(!(T.bbOn0&&TGL.prc))draw.pRect=null}
/* a point on the floor (device px, the untilted view) to where it lands tilted, with a reach r scaled to match: the torch's pool in the colour pass */
function tiltPt(x,y,r){const T=TILT,p=T.p;if(!T.act||!p)return[x,y,r];/* retroFx runs before tiltPost: the view is still leaning, as when drawn */const dx=x-p.px,dy=y-p.py,xr=dx*p.cs+dy*p.sn,d=-dx*p.sn+dy*p.cs,z=Math.max(1,p.D-d*p.s),sc=p.Z*p.D/z;return[p.ox+xr*sc,p.oy+p.Z*d*p.c*p.D/z,r*sc*(1+.7*T.k)+T.k*T.k*p.h*3]}/* the torch's edge opens out as the view tips: the haze and the sky take over from it */
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='y'&&state==='play'&&!STUDIO&&!(e.target&&e.target.closest&&e.target.closest('input,select,textarea')))tiltToggle()});
function tiltToggle(){TILT.to^=1;TFL.yaw=0;{const l=document.getElementById('tiltLbl');if(l)l.textContent=TILT.to?'low':'top'}if(TILT.to)P.d8=6/* he turns to look north with the camera */}
{const l=document.getElementById('tiltLbl');if(l)l.textContent=TILT.to?'low':'top'}{const b=document.getElementById('tiltBtn');if(b)b.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='play')tiltToggle()})}
/* the sky over the horizon: night over the poison, in hard NES bands with a checker row between them, dim stars, and long streaks of
   green-grey mist lying along the horizon. Art pixels, drawn once, repeated across and slid with him (slower than the ground) */
const TSKY={on:0/* off for now: the far edge fades to black */,c:null,W:256,H:84,fog:'0,0,0',haze:'10,66,57'};
function tiltSkyArt(){const S=TSKY,c=document.createElement('canvas');c.width=S.W;c.height=S.H;const g=c.getContext('2d'),id=g.createImageData(S.W,S.H),D=id.data;
  const hx=n=>{n=(n^61)^(n>>>16);n=Math.imul(n,9);n^=n>>>4;n=Math.imul(n,0x27d4eb2d);return((n^(n>>>15))>>>0)/4294967296};
  const band=[[0,'#050814'],[24,'#0c1834'],[38,'#183165'],[52,'#1f3a5c'],[64,'#193441'],[73,'#0a4239']],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const put=(x,y,col)=>{const[r,g2,b]=rgb(col),k=(x+y*S.W)*4;D[k]=r;D[k+1]=g2;D[k+2]=b;D[k+3]=255};
  for(let y=0;y<S.H;y++){let bi=0;for(let q=0;q<band.length;q++)if(y>=band[q][0])bi=q;for(let x=0;x<S.W;x++){let col=band[bi][1];if(bi>0&&y===band[bi][0]&&(x+y)%2===0)col=band[bi-1][1];put(x,y,col)}}
  for(let q=0;q<38;q++){const x=Math.floor(hx(q*7+1)*S.W),y=Math.floor(hx(q*7+2)*40);put(x,y,hx(q*7+3)<.25?'#3a5e83':'#183165')}/* stars, dim: never white */
  /* mist streaks: each a long low lens, a lit lip on top, wrapping round the 256 px loop */
  for(let q=0;q<9;q++){const x0=hx(q*13+5)*S.W,len=40+hx(q*13+6)*90,y0=50+Math.floor(hx(q*13+7)*26),th=2+Math.floor(hx(q*13+8)*3);
    for(let i=0;i<len;i++){const f=Math.sin(i/len*Math.PI),t2=Math.max(1,Math.round(th*f+(hx(q*131+i)>.7?1:0)));const x=Math.floor(x0+i)%S.W;
      for(let j=0;j<t2;j++){const y=y0-j;if(y<0||y>=S.H)continue;put(x,y,j===t2-1?'#336b37':'#1c4124')}}}
  g.putImageData(id,0,0);return c}
function tiltSky(m,p){const T=TILT;if(!TSKY.on||!(p.s>.05))return;/* the haze sits where the farthest row drawn lands (the true horizon is further off, past what the frame holds) */const d=-p.py,z=p.D-d*p.s;if(z<=1)return;const hy=Math.round(p.oy+p.Z*d*p.c*p.D/z);if(hy<=0)return;if(!TSKY.c)TSKY.c=tiltSkyArt();
  const u=Math.max(1,Math.round(TS/16))*dpr*p.Z,sh=TSKY.H*u,sw=TSKY.W*u,top=hy-sh;m.fillStyle='#050814';if(top>0)m.fillRect(0,0,p.w,top);
  const off=((-(P.x*16*.35)*u)%sw+sw)%sw;for(let x=off-sw;x<p.w;x+=sw)m.drawImage(TSKY.c,Math.round(x),Math.round(top),Math.ceil(sw),Math.ceil(sh));
  m.fillStyle=`rgb(${TSKY.haze})`;m.fillRect(0,Math.round(hy),p.w,Math.ceil(u*2))/* the haze line itself, under the floor's far edge */}
/* the part of a long body (a millipede, the forest centipede) lying in row j: drawn on the card of its own row, so the body runs back into the
   distance, each segment smaller and tucked behind the nearer ones. A row still to come takes it then; one already laid goes on now, on its own */
function tiltSeg(j,f){const T=TILT;if(j>T.cur){let L=T.pend.get(j);if(!L)T.pend.set(j,L=[]);L.push(f);return}tiltOwn(j,f)}
/* draw f on a card of its own, laid at once at row j's depth (or at world y fy) */
function tiltOwn(j,f,fy){const T=TILT;  const p=T.p,w=p.w,h=p.h;if(!T.s2){T.s2=document.createElement('canvas');T.s2x=T.s2.getContext('2d')}if(T.s2.width!==w||T.s2.height!==h){T.s2.width=w;T.s2.height=h}
  const g=T.s2x,sv=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(p.M);g.imageSmoothingEnabled=false;ctx=g;try{f()}finally{ctx=sv}tiltLay(T.s2,g,j,fy)}
function tiltLay(c,g,j,wy){const T=TILT,p=T.p,M=p.M,tsd=TS*dpr,fy=M.d*Y(wy!=null?wy:j+.5)+M.f,top=Math.max(0,Math.floor(fy-11*tsd)),bot=Math.min(p.h,Math.ceil(fy+1.1*tsd));if(bot<=top)return;
  const d=fy-p.py,z=p.D-d*p.s;g.save();g.setTransform(1,0,0,1,0,0);
  if(z>1){const sc=p.Z*p.D/z,oyf=p.oy+p.Z*d*p.c*p.D/z,m=T.main,fa=T.k*Math.max(0,Math.min(1,(-d-(p.py-T.fogB*tsd))/(T.fogB*tsd)));
    if(fa>0){g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(${TSKY.fog},${fa.toFixed(3)})`;g.fillRect(0,top,p.w,bot-top);g.globalCompositeOperation='source-over'}
    m.save();m.setTransform(1,0,0,1,0,0);m.imageSmoothingEnabled=false;m.drawImage(c,0,top,p.w,bot-top,p.ox-p.px*sc,oyf+(top-fy)*sc,p.w*sc,(bot-top)*sc);m.restore()}
  g.clearRect(0,top,p.w,bot-top);g.restore()}
