/* a scene that takes the camera off you (a boss waking, the bell's wall, the horde in the choir): a torch goes with the camera, so the pan
   shows what it is looking at instead of black. Only while a scene holds the camera; it fades in as the view leaves your own light, so a
   short pan looks the same as before. The scene is seen from there as well as from you (what's past a wall from you still shows). */
const CINEL={NEAR:3,FULL:7/* tiles between the view's middle and your torch: none, full */,R:NTR*.9/* its reach, about your torch's */,I:.9};
let CEYE=null;
function cinePoly(n){const R=CINEL.R;if(!CEYE.open)return visPoly(CEYE.x,CEYE.y,n?30:R,n||150);const pts=[];for(let k=0;k<48;k++){const a=k/48*6.283;pts.push([CEYE.x+Math.cos(a)*(n?30:R),CEYE.y+Math.sin(a)*(n?30:R)])}return pts}
/* a scene has taken control of him: every one of them is listed here, and gets the black bars. (A look at something while he can still move, crackCam, is not one) */
function cineHold(){return state==='play'&&!!(BF&&BF.cine||nestCine||skCine||dfCine||chCine||bwCine||bossCine||dragonScene()||INN.t>0||INN.shut)}
function cineOn(){return cineHold()||state==='play'&&!!crackCam}
/* tilted, the view is hung on him: how far a scene has taken it off him, tiles east and south, and how far it is drawn back, 0 to 1. The older scenes move the camera from where it was (x0, y0) */
function cineOff(){const X=camX-(TILT.dx||0),Y=camY+(TILT.dy||0),C=nestCine||skCine||dfCine||chCine||bwCine,e=state==='play'&&!bossCine&&dragonScene();if(state!=='play')return[0,0,0];
  if(SKYL.k>0&&!e){const f=cineEase(SKYL.k);return[0,-SKYL.up,f]}
  if(e){const f=cineEase(e.up2||0);return[0,-dragonLook(e),f]}if(BF&&BF.cine)return[X-P.x,Y-(P.y-52/TS-.9),0];if(C)return[X-C.x0,Y-C.y0,0];return[0,0,0]}
/* something great fights him from up in the air, off to the north (a state of its with `look`): the view goes that way and is drawn back for as long, so all of it can be seen, its wings and all. He keeps control: no bars, no scene */
const SKYL={UP:.245/* how far north, of the view's height: he still stands clear of its foot */,up:0,IN:.7,OUT:.6/* s */,k:0};
function skyLook(dt){const on=state==='play'&&P.hp>0&&dragons.some(e=>!e.studio&&!e.pin&&!e.gone&&!e.intro&&DRS[e.st].look&&(e.y<P.y+1||e.zm>1/* coming at the camera */));SKYL.k=clamp(SKYL.k+(on?dt/SKYL.IN:-dt/SKYL.OUT),0,1);return SKYL.up=SKYL.UP*(VIEW.on?VIEW.h:VH)/TS/(ZOOM.s||1)*cineEase(SKYL.k)}
const cineEase=x=>x<0?0:x>1?1:x*x*(3-2*x);
/* the bars: black, across the top and foot of the game's view, sliding in as control is taken and out as it is given back (draw.js, under the rest of the HUD) */
const CBAR={H:.115/* of the view's height, each */,IN:.4,OUT:.3/* s */,k:0,t:0};
function cineBars(c){const dt=clamp(t-CBAR.t,0,.1),on=cineHold();CBAR.t=t;if(state!=='play'&&state!=='paused')CBAR.k=0;else CBAR.k=clamp(CBAR.k+(on?dt/CBAR.IN:-dt/CBAR.OUT),0,1);if(CBAR.k<=0)return;
  const V=VIEW.on?VIEW:{x:0,y:0,w:VW,h:VH},h=Math.round(V.h*CBAR.H*CBAR.k*(2-CBAR.k));c.fillStyle='#000';c.fillRect(V.x,V.y,V.w,h);c.fillRect(V.x,V.y+V.h-h,V.w,h)}
function cineEyeSet(){CEYE=null;if(!cineOn()||cineEye())return;/* the bell's scene is already drawn as if from the choir floor */
  const d=Math.hypot(camX-P.x,camY-(P.y-1)),f=Math.max(0,Math.min(1,(d-CINEL.NEAR)/(CINEL.FULL-CINEL.NEAR)));if(f<=0)return;
  if(outAt(camX,camY+.5)){/* out of doors nothing walls the camera in: an open pool round the middle of the view, everything in it seen (a tower it looks up at as well as the ground round it) */CEYE={x:camX,y:camY+.5,f,open:1};return}
  const op=(x,y)=>{const tx=Math.floor(x),ty=Math.floor(y);if(tx<0||ty<0||tx>=W||ty>=H)return false;const v=solid[tx+ty*W];return v!==1&&v!==6&&v!==4&&v!==7};
  /* the floor just below the middle of the view (what stands there rises up into it); inside a wall or a tower, the nearest open floor, south first */
  let x=camX,y=camY+1;if(!op(x,y)){let best=null;for(let r=1;r<=8&&!best;r++)for(let dy=-r;dy<=r&&!best;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(op(x+dx,y+dy)&&(!best||dy>best[1])){best=[dx,dy]}}if(!best)return;x+=best[0];y+=best[1]}
  CEYE={x,y,f}}
