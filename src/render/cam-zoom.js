/* scripted-scene zoom: the camera glides in to the next whole art-pixel step (3x -> 4x on a desktop), holds there pixel-sharp, and glides back out.
   ZOOM.f runs 0..1 (how far in), ZOOM.k is how many whole steps in. The game is only ever drawn at whole steps: the glide itself is the finished
   frame scaled about the screen's middle in the CRT pass (ZOOM.s), so it moves smoothly and costs nothing; the moment it lands the game switches
   to drawing at the new step, which shows the same picture. */
const ZOOM={f:0,k:1,glide:.6,on:0,out:0,ko:1,s:1,ox:0,oy:0,desk:0,fix:1,scenes:0}/* desk: steps closer the game plays at on a desktop (a half step is drawn at the whole step below and scaled up by fix); scenes: whether scripted scenes zoom (off while desktop plays close) *//* on: drawn at the zoomed step; s: the extra scale the CRT pass adds; ox, oy: where the following camera leans (tiles from the player) */;
function zoomSet(f){f=f<0?0:f>1?1:f;ZOOM.f=f;const on=f>=1?1:0;if(on!==ZOOM.on){ZOOM.on=on;resize()}
  const b=ZOOM.base||pixS;ZOOM.s=ZOOM.fix*(b+ZOOM.k*f)/(b+ZOOM.k*on);}
/* with the CRT and NES passes both off, the finished frame is scaled up on the canvas itself (a CSS scale would move every click) */
function zoomBlit(){const z=ZOOM.s;if(!(z>1.0001)||STUDIO)return;const w=cv.width,h=cv.height;if(!ZOOM.tc)ZOOM.tc=document.createElement('canvas');const c=ZOOM.tc;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(cv,0,0);const sw=w/z,sh=h/z;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(c,(w-sw)/2,(h-sh)/2,sw,sh,0,0,w,h);ctx.restore()}
/* the eased amount in for a scene: in over [a, a+glide], out over [b, b+glide] */
function zoomCurve(q,a,b){const g=ZOOM.glide,es=x=>x<0?0:x>1?1:x*x*x*(x*(x*6-15)+10);return q<a?0:q<a+g?es((q-a)/g):q<b?1:1-es((q-b)/g)}
/* each scene that zooms says when, here, so its own code stays a camera pan */
/* the other way: a scene that opens wide and glides in to the normal view (the cart ride). Drawn one whole step further out (ZOOM.out),
   the glide is that frame scaled up about the middle; the moment it lands the game draws at its normal step again, the same picture.
   f runs 0 (wide) .. 1 (normal). On a phone (step 2) the wide step is 1: one art pixel to one screen pixel. */
/* keep: drawn that way at the normal view too (the boss camera, back and forth all through a fight) */
function zoomOutSet(f,keep=0){f=f<0?0:f>1?1:f;const b=ZOOM.base||pixS,k=ZOOM.ko,out=(f<1||keep)&&b-k>=1?1:0;if(out!==ZOOM.out){ZOOM.out=out;resize()}
  ZOOM.s=out?ZOOM.fix*(b-k+k*f)/(b-k):ZOOM.fix}
function zoomTick(dt=0){let f=0;ZOOM.ox=ZOOM.oy=0;
  if(typeof RIDE!=='undefined'&&RIDE&&!STUDIO){zoomSet(0);zoomOutSet(rideZoom());return}if(bossCam(dt))return;if(ZOOM.out){ZOOM.out=0;resize()}
  if(!ZOOM.scenes){zoomSet(0);return}
  if(typeof skCine!=='undefined'&&skCine)f=zoomCurve(skCine.t,SKC.pan-.55,SKC.pan+SKC.hold);else if(typeof chCine!=='undefined'&&chCine)f=zoomCurve(chCine.t,CHC.pan-.55,CHC.pan+CHC.hold);else if(typeof bwCine!=='undefined'&&bwCine)f=zoomCurve(bwCine.t,BWC.pan-.55,bwCine.end);/* the crypt head: in as the camera arrives, landing on the roar; out as it pans back */
  else if(typeof skulls!=='undefined')for(const e of skulls)if(e.st==='stun'&&!e.studio){const g=zoomCurve(e.k,0,SK_STUNT-ZOOM.glide);if(g>f){f=g;/* the camera leans a little toward its face, so the face and you both stay in frame */ZOOM.ox=Math.max(-3,Math.min(3,(e.x-P.x)*.3))*g;ZOOM.oy=Math.max(-1.8,Math.min(1.8,(e.y-2.2-P.y)*.3))*g}}/* the head stunned: in while it hangs there, out as it comes round; you keep playing throughout */
  zoomSet(f)}
/* the camera as drawn: on whole pixels of the drawn frame (one art pixel each), so the ground, every object and the nes colour pass
   share one grid and nothing creeps between pixels as the view glides. The glide itself (camX, camY) stays smooth; only the frame snaps. */
function camSnap(){const k=TS*dpr;if(!(k>0))return null;const s=[camX,camY],cx=VW/2*dpr,cy=VH/2*dpr;camX=(cx-Math.round(cx-camX*k))/k;camY=(cy-Math.round(cy-camY*k))/k;return s}
/* a point on screen to where it lands in the drawn (unscaled) frame: aiming and inspect go through it */
function zoomPt(x,y){const s=ZOOM.s||1;return[VW/2+(x-VW/2)/s,VH/2+(y-VH/2)/s]}
/* the ground under a point of the leaning view (canvas px), at the height he stands at: the camera it was drawn with (tglEnd), turned round, so it holds wherever a scene or a great flyer has taken the view. null: that is sky */
function tiltUnder(G,sx,sy){const cx=cv.width/2,cy=VH*dpr/2,h=TGL.eP||0,u=(cx+(sx-cx)/G.zx-G.ox)/G.fz,v=(G.oy-cy-(sy-cy)/G.zx)/G.fz,o=G.SH(0,h,h),L=(r,k)=>{const a=G[r],w=G.wc;return[a[0]-k*w[0],a[1]-k*w[1],-(a[3]-k*w[3]+(a[0]-k*w[0])*o[0]+(a[1]-k*w[1])*o[1]+(a[2]-k*w[2])*o[2])]},[a,b,e]=L('xc',u),[c,d,f]=L('yc',v),D=a*d-b*c;
  if(Math.abs(D)<1e-9)return null;const x=(e*d-b*f)/D,y=(a*f-e*c)/D,w=G.wc;return w[0]*(x+o[0])+w[1]*(y+o[1])+w[2]*o[2]+w[3]>0?[x,y]:null}
/* the angle from him to the mouse pointer in the world (the torch's hand aim). In the tilted view the pointer is turned back through the lean onto the ground: the world point under it, not the flat one */function mouseAng(){const G=typeof TGL!=='undefined'&&typeof TILT!=='undefined'&&TILT.act&&tglOk()&&TGL.proj;if(G){const q=tiltUnder(G,mouse.x*dpr,mouse.y*dpr);if(q)return Math.atan2(q[1]-(P.y-.3),q[0]-P.x)}
  const[x,y]=zoomPt(mouse.x,mouse.y),p=typeof TILT!=='undefined'&&TILT.act&&TILT.p;let sx=x,sy=y;if(p&&p.M&&p.M.a){const M=p.M,fx=x*dpr,fy=y*dpr,u=(fy-p.oy)/(p.Z*p.c*p.D),d=u*p.D/(1+u*p.s),sc=p.Z*p.D/Math.max(1,p.D-d*p.s),xr=(fx-p.ox)/sc,dx=xr*p.cs-d*p.sn,dy=xr*p.sn+d*p.cs;sx=(p.px+dx-M.e)/M.a;sy=(p.py+dy-M.f)/M.d}return Math.atan2(camY+(sy-VH/2)/TS-(P.y-.3),camX+(sx-VW/2)/TS-P.x)}
/* the game view: 4:3 on a desktop (VIEW tiles high, a third more across), with the HUD in panels at the sides;
   on a phone a square spanning the width, the HUD above and below it. VIEW is in screen (CSS) pixels: w across, h (and s) high. */
const VIEW={on:0,x:0,y:0,s:0,w:0,h:0,side:0,tiles:16};
/* the side panels hug the view: on a wide screen (a TV) each is HUD_W across, drawn right beside the square, with plain black out past them.
   HUDX is how far the left panel is pushed in (the right one comes in the same), 0 when the window is no wider than the panels need. */
const HUD_W=200,HUD_MIN=180,HUD_GAP=20;/* the space between the view and each panel, as between the map and the item grid *//* a panel's width beside the view; the least either side keeps on a narrow window */let HUDX=0;
function viewRect(){const V=VIEW;V.on=!STUDIO&&!PUBM&&!(typeof SCHEM!=='undefined'&&SCHEM)&&!(window.EDV&&EDV.on)?1:0;if(!V.on){HUDX=0;NTR=window.EDV&&EDV.on?400/* the map editor's picture of the map: lit to the edges */:NTR0;V.x=V.y=0;V.s=V.w=V.h=Math.max(VW,VH);return}
  const td=TS*(ZOOM.fix||1);if(VW>=VH){V.side=1;V.h=V.s=Math.round(Math.min(V.tiles*td,VH,(VW-2*HUD_MIN)*3/4));V.w=Math.round(V.h*4/3);V.x=Math.round((VW-V.w)/2);V.y=Math.round((VH-V.h)/2);HUDX=Math.max(0,V.x-HUD_W)}
  else{HUDX=0;V.side=0;V.w=Math.round(Math.min(VW,(VH-2*72)*4/3));V.h=V.s=Math.round(V.w*3/4);V.x=Math.round((VW-V.w)/2);V.y=Math.round((VH-V.h)/2)}
  NTR=V.side?NTR0:NTR0*Math.min(1,V.h/(td*V.tiles))/* the torch's reach shrinks with a view under VIEW.tiles high (a phone), so the dark still rings him */}/* phone: 4:3 too, full width, HUD strips above and below */
/* the panels round the view: drawn first on the HUD layer, everything after sits on them */
function viewPanels(c){const V=VIEW;if(!V.on)return;c.fillStyle='#000';/* the game's own black, no edge: the dark runs on out to the sides */c.fillRect(0,0,VW,V.y);c.fillRect(0,V.y+V.s,VW,VH-V.y-V.s);c.fillRect(0,V.y,V.x,V.h);c.fillRect(V.x+V.w,V.y,VW-V.x-V.w,V.h);}
/* a point in the drawn frame (X(), Y()) to where it shows on screen, through the zoom */
function zoomOut(x,y){const s=ZOOM.s||1;return[VW/2+(x-VW/2)*s,VH/2+(y-VH/2)*s]}
