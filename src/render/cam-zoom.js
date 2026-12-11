/* scripted-scene zoom: the camera glides in to the next whole art-pixel step (3x -> 4x on a desktop), holds there pixel-sharp, and glides back out.
   ZOOM.f runs 0..1 (how far in), ZOOM.k is how many whole steps in. Between steps the frame is drawn at a fractional art-pixel size and the CRT
   pass's sharp scaling carries it; only the glide itself ever sits between steps. */
const ZOOM={f:0,k:1,glide:.5,ox:0,oy:0}/* ox, oy: where the following camera leans while zoomed (tiles from the player) */;
function zoomSet(f){f=f<0?0:f>1?1:f;if(Math.abs(f-ZOOM.f)<1e-4)return;ZOOM.f=f;resize()}
/* the eased amount in for a scene running from 0 to `end` seconds: in over [a, a+glide], out over [b, b+glide] */
function zoomCurve(q,a,b){const g=ZOOM.glide,es=x=>x<0?0:x>1?1:x*x*(3-2*x);return q<a?0:q<a+g?es((q-a)/g):q<b?1:1-es((q-b)/g)}
/* each scene that zooms says when, here, so its own code stays a camera pan */
function zoomTick(){let f=0;ZOOM.ox=ZOOM.oy=0;
  if(typeof skCine!=='undefined'&&skCine)f=zoomCurve(skCine.t,SKC.pan-.45,SKC.pan+SKC.hold);/* the crypt head: in as the camera arrives, landing on the roar; out as it pans back */
  else if(typeof skulls!=='undefined')for(const e of skulls)if(e.st==='stun'&&!e.studio){const g=zoomCurve(e.k,0,SK_STUNT-ZOOM.glide);if(g>f){f=g;/* the camera leans a little toward its face, so the face and you both stay in frame */ZOOM.ox=Math.max(-3,Math.min(3,(e.x-P.x)*.3))*g;ZOOM.oy=Math.max(-1.8,Math.min(1.8,(e.y-2.2-P.y)*.3))*g}}/* the head stunned: in while it hangs there, out as it comes round; you keep playing throughout */
  zoomSet(f)}
