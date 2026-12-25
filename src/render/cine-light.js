/* a scene that takes the camera off you (a boss waking, the bell's wall, the horde in the choir): a torch goes with the camera, so the pan
   shows what it is looking at instead of black. Only while a scene holds the camera; it fades in as the view leaves your own light, so a
   short pan looks the same as before. The scene is seen from there as well as from you (what's past a wall from you still shows). */
const CINEL={NEAR:3,FULL:7/* tiles between the view's middle and your torch: none, full */,R:NTR*.9/* its reach, about your torch's */,I:.9};
let CEYE=null;
function cinePoly(n){const R=CINEL.R;if(!CEYE.open)return visPoly(CEYE.x,CEYE.y,n?30:R,n||150);const pts=[];for(let k=0;k<48;k++){const a=k/48*6.283;pts.push([CEYE.x+Math.cos(a)*(n?30:R),CEYE.y+Math.sin(a)*(n?30:R)])}return pts}
function cineOn(){if(state!=='play')return false;return!!(BF&&BF.cine||nestCine||skCine||dfCine||chCine||bwCine||crackCam||dragonScene())}
function cineEyeSet(){CEYE=null;if(!cineOn()||cineEye())return;/* the bell's scene is already drawn as if from the choir floor */
  const d=Math.hypot(camX-P.x,camY-(P.y-1)),f=Math.max(0,Math.min(1,(d-CINEL.NEAR)/(CINEL.FULL-CINEL.NEAR)));if(f<=0)return;
  if(outAt(camX,camY+.5)){/* out of doors nothing walls the camera in: an open pool round the middle of the view, everything in it seen (a tower it looks up at as well as the ground round it) */CEYE={x:camX,y:camY+.5,f,open:1};return}
  const op=(x,y)=>{const tx=Math.floor(x),ty=Math.floor(y);if(tx<0||ty<0||tx>=W||ty>=H)return false;const v=solid[tx+ty*W];return v!==1&&v!==6&&v!==4&&v!==7};
  /* the floor just below the middle of the view (what stands there rises up into it); inside a wall or a tower, the nearest open floor, south first */
  let x=camX,y=camY+1;if(!op(x,y)){let best=null;for(let r=1;r<=8&&!best;r++)for(let dy=-r;dy<=r&&!best;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(op(x+dx,y+dy)&&(!best||dy>best[1])){best=[dx,dy]}}if(!best)return;x+=best[0];y+=best[1]}
  CEYE={x,y,f}}
