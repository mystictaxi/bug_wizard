/* Tilt camera (test): for a big moment the top-down view tips down, in one continuous move, to a low view from behind the player looking north.
   The floor is laid back on a plane (one source row per screen row, as on the SNES), and everything that stands goes on upright cards, one card per
   tile row, scaled by its distance: the same sprites, never squashed. Y toggles it (the phone: the Tilt button); #tilt opens tilted.
   How: everything drawn before the row pass (floor, water, slime, the light layer) is the floor. Each row of the row pass (drawWalls: the depth
   queue, the garden's rows, that row's walls) is drawn on a scratch layer and laid on at its depth, far to near; the player goes in with his own row.
   What the frame draws after the row pass (canopy, re-laid fronts, read-outs) is left out while tilted; the colour-keep masks are off (they don't follow
   the warp). Nothing changes while untilted: k is 0 and none of this runs. */
const TILT={u:0,k:0,to:/(^|[#&])tilt\b/.test(location.hash)?1:0,dur:1.6/* seconds for the whole move */,ang:55/* degrees the floor lies back */,
  dist:.8/* the eye's distance, in view heights: smaller = stronger perspective */,lead:3/* tiles the view leans north, to see further ahead */,
  low:.75/* where he ends up, down the view */,zoom:1.8/* closer at the end */,fogA:5,fogB:7/* tiles ahead where the floor starts fading to black, and how far it takes */,
  on:0,dy:0,last:0,main:null,p:null};
if(TILT.to)TILT.u=1;
function tiltPre(){const T=TILT,now=performance.now(),dt=Math.min(.05,T.last?(now-T.last)/1000:0);T.last=now;
  T.u=Math.max(0,Math.min(1,T.u+(T.to?1:-1)*dt/T.dur));const u=T.u;T.k=u*u*u*(u*(u*6-15)+10);T.dy=0;
  if(T.k<=0||state!=='play'&&state!=='paused'||STUDIO||SCHEM||!(TS>0))return;
  /* lean the view north, snapped to whole device pixels */T.dy=Math.round(T.k*T.lead*TS*dpr)/(TS*dpr);camY-=T.dy}
function tiltPost(){if(TILT.dy){camY+=TILT.dy}}
/* called where the wall layer would start: lays the floor back on its plane, then sends the row pass to the scratch layer */
function tiltBegin(){const T=TILT;T.on=0;if(!T.dy||draw.eyeIn)return 0;const w=cv.width,h=cv.height,mk=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d')]};
  if(!T.fl){[T.fl,T.flx]=mk();[T.sc,T.scx]=mk();[T.kp,T.kpx]=mk()}for(const c of[T.fl,T.sc,T.kp])if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  T.flx.setTransform(1,0,0,1,0,0);T.flx.clearRect(0,0,w,h);T.flx.drawImage(cv,0,0);
  const M=ctx.getTransform(),th=T.k*T.ang*Math.PI/180,px=M.a*X(P.x)+M.e,py=M.d*Y(P.y)+M.f;
  const p=T.p={s:Math.sin(th),c:Math.cos(th),D:h*T.dist,Z:1+(T.zoom-1)*T.k,px,py,ox:px+(w/2-px)*T.k,oy:py+(h*T.low-py)*T.k,w,h,M};
  const m=T.main=ctx;m.save();m.setTransform(1,0,0,1,0,0);m.imageSmoothingEnabled=false;m.fillStyle='#000';m.fillRect(0,0,w,h);
  const tsd=TS*dpr,f0=T.fogA*tsd,f1=T.fogB*tsd;
  for(let oy=0;oy<h;oy++){const q=(oy+.5-p.oy)/(p.D*p.Z),den=p.c+q*p.s;if(den<=.02)continue;const d=q*p.D/den,sy=Math.floor(p.py+d);if(sy<0||sy>=h)continue;
    const z=p.D-d*p.s;if(z<=1)continue;const sc=p.Z*p.D/z;m.drawImage(T.fl,0,sy,w,1,p.ox-p.px*sc,oy,w*sc,1);
    /* far off: fades to black, as everything past an edge does */const fa=T.k*Math.max(0,Math.min(1,(-d-f0)/f1));if(fa>0){m.fillStyle=`rgba(0,0,0,${fa.toFixed(3)})`;m.fillRect(0,oy,w,1)}}
  m.restore();T.scx.setTransform(1,0,0,1,0,0);T.scx.clearRect(0,0,w,h);T.scx.setTransform(M);T.scx.imageSmoothingEnabled=false;
  ctx=T.scx;T.on=1;return 1}
/* the end of row j of the row pass: its card goes on, scaled for its distance, its foot on the floor's plane */
function tiltRow(j){const T=TILT,p=T.p;if(!T.on)return;if(j===Math.floor(P.y)){const sv=ctx;try{drawPlayerLit()}finally{ctx=sv}}
  const M=p.M,tsd=TS*dpr,fy=M.d*Y(j+.5)+M.f,top=Math.max(0,Math.floor(fy-11*tsd)),bot=Math.min(p.h,Math.ceil(fy+1.1*tsd));if(bot<=top)return;
  const d=fy-p.py,z=p.D-d*p.s,s=T.scx;s.save();s.setTransform(1,0,0,1,0,0);
  if(z>1){const sc=p.Z*p.D/z,oyf=p.oy+p.Z*d*p.c*p.D/z,m=T.main;
    /* the same fade to black far off as the floor under it */const fa=T.k*Math.max(0,Math.min(1,(-d-T.fogA*tsd)/(T.fogB*tsd)));if(fa>0){s.globalCompositeOperation='source-atop';s.fillStyle=`rgba(0,0,0,${fa.toFixed(3)})`;s.fillRect(0,top,p.w,bot-top);s.globalCompositeOperation='source-over'}
    m.save();m.setTransform(1,0,0,1,0,0);m.imageSmoothingEnabled=false;m.drawImage(T.sc,0,top,p.w,bot-top,p.ox-p.px*sc,oyf+(top-fy)*sc,p.w*sc,(bot-top)*sc);m.restore()}
  s.clearRect(0,top,p.w,bot-top);s.restore()}
/* after the row pass: the rest of the scratch layer goes on as the nearest row; what the frame draws from here to the read-outs is put back afterwards */
function tiltEnd(){const T=TILT;tiltRow(1e6);const m=T.main;ctx=m;T.kpx.setTransform(1,0,0,1,0,0);T.kpx.clearRect(0,0,T.p.w,T.p.h);T.kpx.drawImage(cv,0,0);return m}
function tiltDone(){const T=TILT;if(!T.on)return;T.on=0;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(T.kp,0,0);ctx.restore();
  /* the keep masks were drawn where things stood before the warp */if(CMK)CMK.any=0;if(TLM)TLM.any=0;if(FMK)FMK.any=0;draw.pRect=null}
/* a point on the floor (device px, the untilted view) to where it lands tilted, with a reach r scaled to match: the torch's pool in the colour pass */
function tiltPt(x,y,r){const T=TILT,p=T.p;if(!T.dy||!p)return[x,y,r];/* retroFx runs before tiltPost: the view is still leaning, as when drawn */const d=y-p.py,z=Math.max(1,p.D-d*p.s),sc=p.Z*p.D/z;return[p.ox+(x-p.px)*sc,p.oy+p.Z*d*p.c*p.D/z,r*sc*(1+.7*T.k)]}
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='y'&&state==='play'&&!STUDIO&&!(e.target&&e.target.closest&&e.target.closest('input,select,textarea')))tiltToggle()});
function tiltToggle(){TILT.to^=1;{const l=document.getElementById('tiltLbl');if(l)l.textContent=TILT.to?'low':'top'}if(TILT.to)P.d8=6/* he turns to look north with the camera */}
{const b=document.getElementById('tiltBtn');if(b)b.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='play')tiltToggle()})}
