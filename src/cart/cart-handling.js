// the swarm room: everything cartInit sets up for the player, but no cart
function swarmRoomInit(){stkReset();/* the swarm test starts with no upgrades, every time */upLoad();if(NOCART)UP={armor:0};/* no shop: nothing bought carries over; upgrades come from pickups only */upApply();P.armor=P.amax;P.carry={c:0,s:0};charges=3;cartOff();P.maskParts=0;P.key=false;P.part=null;P.deaths=0;deathT=0;P.cocoon=null;P.dieA=null;P.dieSw=null;P.sayDie=0;{const f=document.getElementById('cartFade');if(f)f.style.opacity='0'}LOOTT={}}
// any action lets go of the handles
function cartLetGo(){const c=CART;if(!CARTM||!c||!c.held)return;c.held=false;c.relT=t+.7;c.a=c.d*Math.PI/4;c.v=0;c.idleT=0;sfx('thud')}
// handles against a wall (nowhere to stand behind it): press into the cart from any open side for a moment and you swing it round, handles to you, and take hold
// walk into the parked cart from any side and keep pressing (~half a second): it swings round, handles to you, and you're driving it.
// It stays where it is and you step to its handles, or (by a wall) you stay where you are and it swings round in front of you, whichever fits
function cartTurnRound(c,il,ix,iy,dt,pOk){if(t<=c.relT||il<.3||burnHeld||P.swordT>0||cartDist(P.x,P.y)>.6){c.shove=0;return false}
  /* sliding along its side or round a corner while pushing at it still counts */const ax=c.x-P.x,ay=c.y-P.y,al=Math.hypot(ax,ay)||1;if((ix*ax+iy*ay)/(il*al)<.2){c.shove=Math.max(0,(c.shove||0)-dt*2);return false}
  if(!(c.shove>0))c.pin=[P.x,P.y];c.shove=(c.shove||0)+dt;if(c.shove<.5){/* leaning into it: you hold where you are, no sliding off along its side */if(c.pin&&Math.hypot(P.x-c.pin[0],P.y-c.pin[1])<.6){P.x=c.pin[0];P.y=c.pin[1]}return true}c.shove=0;const d0=cartD8(Math.atan2(ay,ax));
  const take=(d,f,cx,cy,gx,gy)=>{c.d=d;c.f=f;c.a=d*Math.PI/4;c.held=true;c.idleT=0;c.v=0;c.tx=cx;c.ty=cy;P.x=gx;P.y=gy;return true};
  for(const dd of[0,1,-1,2,-2,3,-3,4]){const d=((d0+dd)%8+8)%8,f=cartFof(d),[gx,gy]=cartHand({x:c.x,y:c.y,d});
    if(cartFits(c.x,c.y,f)&&pOk(gx,gy))return take(d,f,c.x,c.y,gx,gy);
    const o=cartStandOff(d),cx=P.x+o[0],cy=P.y+o[1];if(Math.hypot(cx-c.x,cy-c.y)<1.3&&cartFits(cx,cy,f))return take(d,f,cx,cy,P.x,P.y)}
  return true}
// the player block calls this after he has moved (from px,py). Holding the cart he is locked to its handles, facing its way (8 facings, the cart's art).
// It turns on you, not on its wheels: you stay put and the cart swings round in front of you (a set turn rate, slower standing still), backs up slowly
const angW=d=>{while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;return d};
/* where the cart stands from you, for facing d (the inverse of cartHand) */const cartStandOff=d=>{const[hx,hy]=cartHv(d),k=cartDH(d);return[hx*k,hy*k*(d&1?CART_SQ:1)+CART_FOOT]};
function cartFollow(px,py,dt,ix,iy){const c=CART;if(!c||c.state!=='ok')return;if(c.d==null)c.d=c.f*2;const il=Math.hypot(ix,iy);
  c.tilt=Math.max(0,Math.min(1,(c.tilt??1)+(c.held?-1:1)*dt*7));// lifted when held, tipped onto its front when set down
  const pOk=(x,y)=>{for(const[ox,oy]of[[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28]])if(isSolid(Math.floor(x+ox),Math.floor(y+oy)))return false;return true};
  if(!c.held){// take hold: walking into the handles from behind
    const[dx,dy]=cartHv(c.d),[hx,hy]=cartHand(c);
    if(t>c.relT&&il>.3&&(ix*dx+iy*dy)/il>.7&&Math.hypot(P.x-hx,P.y-hy)<.6&&!burnHeld&&!(P.swordT>0)){c.held=true;c.idleT=0;c.v=0;c.a=c.d*Math.PI/4;c.tx=null;if(pOk(hx,hy)){P.x=hx;P.y=hy}}
    else if(cartTurnRound(c,il,ix,iy,dt,pOk)&&c.held){P.vx=P.vy=0;return}// pressing in, still solid to you until it turns round to you
    else{// a parked cart is solid to you
      const[x0,y0,x1,y1]=cartBox(c.x,c.y,c.f),r=.28;if(P.x>x0-r&&P.x<x1+r&&P.y>y0-r&&P.y<y1+r){const o=[P.x-(x0-r),x1+r-P.x,P.y-(y0-r),y1+r-P.y],m=Math.min(...o);if(m===o[0])P.x=x0-r;else if(m===o[1])P.x=x1+r;else if(m===o[2])P.y=y0-r;else P.y=y1+r}
      return}}
  if(il<.1){c.idleT+=dt;if(c.idleT>.6){cartLetGo();return}}else c.idleT=0;
  P.x=px;P.y=py;// your own step doesn't count: you walk the cart
  const want=Math.atan2(iy,ix),dd=angW(want-c.a),rev=il>.1&&Math.abs(dd)>2.2,tgt=rev?want+Math.PI:want,err=il>.1?angW(tgt-c.a):0,
    top=il>.1?Math.min(1,il)*4.6*(1-(P.st||0)*.65)*cartSpdMul():0,turn=Math.abs(err)>.5;
  c.v=(c.v||0)+((rev?-top*.45:top*(turn?.35:1))-(c.v||0))*Math.min(1,dt*6);
  const rate=Math.abs(c.v)>.3?3.2:2,da=Math.max(-rate*dt,Math.min(rate*dt,err));
  const dOf=aa=>Math.abs(angW(aa-c.d*Math.PI/4))>Math.PI/8+.12?cartD8(aa):c.d;// the art turns a little late, so it doesn't flicker between two facings
  const tryM=(na,mv)=>{const d=dOf(na),f=cartFof(d),nx=P.x+Math.cos(na)*mv,ny=P.y+Math.sin(na)*mv,o=cartStandOff(d),cx=nx+o[0],cy=ny+o[1];if(!pOk(nx,ny)||!cartFits(cx,cy,f)||mv>0&&cartWebbed(cx,cy,f))return false;
    c.roll+=Math.abs(mv);c.a=na;c.d=d;c.f=f;P.x=nx;P.y=ny;c.tx=cx;c.ty=cy;return true};
  const fw=c.v*dt;if(!tryM(c.a+da,fw)&&!tryM(c.a,fw)&&!tryM(c.a+da,0)){c.v*=.3;tryM(c.a,0)}
  // the cart swings round to where it stands from you
  if(c.tx!=null){const k=Math.min(1,dt*16);c.x+=(c.tx-c.x)*k;c.y+=(c.ty-c.y)*k}
  P.vx=Math.cos(c.a)*c.v;P.vy=Math.sin(c.a)*c.v}
// webbing across the cart's way stops it rolling forward (backing out still works): burn or cut it first
function cartWebbed(x,y,f){const[x0,y0,x1,y1]=cartBox(x,y,f);for(let yy=Math.floor(y0);yy<=Math.floor(y1);yy++)for(let xx=Math.floor(x0);xx<=Math.floor(x1);xx++){const k=xx+yy*W;if(k>=0&&k<N&&webT[k]>.3&&!(webB[k]>0)){const c=CART;if(c&&!(c.webMsgT>t)){c.webMsgT=t+1.6;txt(x,y-1.2,'WEBBED','#efe6d8',16);sfx('stuck')}return true}}return false}
function cartSpdMul(){let m=1;if(CARTM){if(CART&&CART.held)m*=CART_SPEED;if(P.part)m*=CART_SPEED;/* no over-carry slowdown (owner, Dec 6) */}return m}
// at the cart: tanks and armor refill, free
function cartRefill(dt){if(!cartNear())return;let any=false;if(P.fuel<100){P.fuel=Math.min(100,P.fuel+dt*40);any=true}if(P.armor<P.amax){P.armor=Math.min(P.amax,P.armor+dt*4);any=true}
  if(any){P.refT=(P.refT||0)-dt;if(P.refT<=0){P.refT=.18;sfx('refill');parts.push({x:P.x+rnd(-.4,.4),y:P.y+.3,vx:0,vy:-1.2,life:.5,c:'#9fe6e0',s:.07})}}}
// rolling over small bugs (anything smaller than a rhino beetle, on the ground) crushes them under the wheels and box
function cartCrush(c){if(c.state!=='ok'||!c.held||Math.abs(c.v||0)<.4)return;const[x0,y0,x1,y1]=cartBox(c.x,c.y,c.f);
  for(const m of mites){if(m.dead||m.hp<=0||m.fly||(m.z||0)>.2)continue;const e=(m.r||.2)*.5;if(m.x>x0-e&&m.x<x1+e&&m.y>y0-e&&m.y<y1+e){killMite(m);sfx('squish')}}}
function cartTick(dt){const c=CART;if(!c){if(!SWR){strayTick(dt);gateTick(dt);entryTick(dt)}deathTick(dt);return}/* no cart (camp mode): the rest of the world still ticks */if(c.work>0)c.work-=dt;c.dngT=(c.dngT||0)-dt;if(c.dngT<=0){c.dngT=.5;c.dng=c.state==='ok'&&!c.held?cartDanger(c.x,c.y):1}birdTick(c,dt);cartCrush(c);cartRefill(dt);cartSwing(c,dt);
  const nb=cartNear();if(nb!==cartTick.nb){cartTick.nb=nb;const b=document.getElementById('cartBtn');if(b)b.hidden=!nb;if(!nb)cartMenu(false)}
  theftTick(dt);strayTick(dt);deathTick(dt);gateTick(dt);entryTick(dt);cartSnd(c,dt)}
// the cart rolling: no steady noise (a hum read as an engine, grit as sandpaper); a soft wooden thump now and then as a tyre drops over a flagstone joint,
// and a scuff when it swings round on the spot. Off whenever it isn't in play
function cartSnd(c,dt){if(!AC||!(dt>0))return;const on=c.state==='ok'&&state==='play'&&!muted&&!c.studio,r=c.roll||0,d=Math.max(0,r-(c.sr0??r));c.sr0=r;
  c.sv=(c.sv||0)+((on?Math.min(6,d/dt):0)-(c.sv||0))*Math.min(1,dt*10);const m=Math.min(1,c.sv/4.6),k=Math.floor(c.x)+Math.floor(c.y)*W,rug=!!(runAt&&runAt[k]>=0),fall=Math.max(0,1-Math.hypot(c.x-P.x,c.y-P.y)/14);
  if(c.held&&!c.sHeld)c.pr0=r;c.sHeld=c.held;/* where this push began: the first stretch rolls off quietly */
  const da=c.held&&c.sa0!=null?Math.abs(angW((c.a||0)-c.sa0)):0;c.sa0=c.held?c.a:null;if(on&&c.sv<1.2&&da/dt>1.5){sfx.v=fall*(rug?.4:1);sfx('cartscuff');sfx.v=1}
  if(!on||c.sv<.25)return;const run=r-(c.pr0??r);
  const jn=Math.floor(r);if(jn!==c.sj){if(c.sj!=null&&!rug&&run>4&&Math.random()<.3){sfx.v=(.35+.65*m)*fall;sfx('cartknock');sfx.v=1}c.sj=jn}}// now and then a tyre drops over a flagstone joint (they're a tile across): irregular, never a tick-tock
