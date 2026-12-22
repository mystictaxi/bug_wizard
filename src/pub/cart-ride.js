// ===== THE CART RIDE (#ride, the title's Intro button): the game's opening. Night, a dark road east through old woods (levels/road.json,
// built by the forest recipe's road variant). You sit in the back of a cart pulled by a big snail; the driver up front asks about your gadget and where you're
// headed, then stops: he won't go any further. You hop off, the cart turns and rolls back west, its lantern shrinking down the road until it
// is gone, and you are alone in the dark with your torch. A fade, and you stand at the entrance to the forest (#forest).
// Before it, a text crawl on black (RIDE_CRAWL): the last paragraph stops in the middle and waits; any key or a tap moves on to the title, then the ride.
// Everything the owner edits sits at the top: RIDE_CRAWL, RIDE_TALK (every line), RIDE_K (timings and speeds). Skippable at any moment (SKIP / Esc).
const RIDE_TALK=[
  {who:'driver',look:1,text:"THAT'S SOME GADGET YOU'VE GOT. WHAT IS IT?"},
  {who:'you',text:'A FLAMETHROWER.'},
  {who:'driver',look:1,text:'YOU PLANNING ON GOING ALL THE WAY INTO THE POISON ZONE?'},
  {who:'you',text:'YES.'},
  {who:'driver',look:1,text:'WHAT ARE YOU PLANNING TO DO IN THERE?'},
  {who:'you',text:"I'M AN EXTERMINATOR."}];
// the crawl before the ride: black, the words rising slowly up the view. '' is a gap between paragraphs
const RIDE_CRAWL=['Long, long ago, something fell from the sky into the sea.','','The sea turned to poison. The poison spread, and all it touched was killed or twisted.','',
  'Nature evolved to survive in this new toxic realm. Most people did not.','',
  'Your mentor, the last wizard of the old order, spent his life searching for the source.','',
  'On his last journey, he followed the poison north. He never came back.','',
  'You are Worb, his only apprentice. Armed with a magic fire stone and a sword, you travel north to find your mentor... or finish what he started.'];
const RIDE_CRAWL_COL='#9a4ad8';/* the exhaustion bar's purple, as in the title */
const RIDE_STOP=[{who:'driver',look:1,text:"I WON'T GO ANY FURTHER."}];
const RIDE_WHO={driver:{name:'DRIVER',face:'driver'},you:{name:'YOU',face:'you'}};
const RIDE_K={x0:16,v:1.7/* tiles a second at a walk */,lead:2.6/* riding before the first line */,cps:32/* letters a second */,hold:1.9/* a line stays this long once typed (any key moves on sooner) */,
  stopT:1.5,hopT:.55,cutT:.35,leaveV:1.9,pan:4/* the camera looks this far down the road as the cart leaves */,gone:15/* the lantern is out of sight this far off */,alone:1.8,fade:1.1,xMax:80,crawlV:1/* crawl: text rows a second */,crawlCols:30/* about this many letters to a row */,logoIn:1.2/* the title steps up out of black */,logoWait:.5/* no key starts the ride sooner */,z0:.3/* the opening starts wide: the glide in begins this many seconds in */,zT:19/* and takes nearly the whole ride to reach the normal view (it lands about as the driver stops) */};
// the two faces in the talk box (32x32, TALK_PAL letters): the driver, an old carter under a shapeless hat; you, hood and respirator, a strip of bandage at the throat
FACES.driver=R=>{R(0,0,32,32,'n');R(6,7,20,3,'p');R(9,3,14,5,'p');R(10,3,12,1,'P');R(5,9,22,1,'k');// the hat: a sagging brim, a battered crown
  R(10,10,12,10,'s');R(10,10,12,1,'S');R(10,11,1,8,'S');R(21,11,1,8,'S');R(12,12,3,1,'S');R(17,12,3,1,'S');R(13,13,1,1,'k');R(18,13,1,1,'k');R(15,14,2,3,'S');// the face, deep-lined
  R(10,17,12,6,'P');R(11,23,10,2,'P');R(12,25,8,1,'p');R(13,18,6,1,'S');R(14,19,4,1,'k');// a grey beard, the mouth in it
  R(4,24,24,8,'B');R(4,24,24,1,'b');R(9,24,1,8,'b');R(22,24,1,8,'b');R(3,26,2,6,'b');R(27,26,2,6,'b')};// a heavy coat
FACES.you=R=>{R(0,0,32,32,'n');R(8,3,16,3,'t');R(6,6,20,18,'t');R(5,10,2,14,'t');R(25,10,2,14,'t');R(7,5,4,2,'T');R(6,7,1,10,'T');// the hood, close round the mask
  R(9,8,14,14,'p');R(9,8,14,1,'P');R(10,10,5,5,'P');R(17,10,5,5,'P');R(11,11,3,3,'k');R(18,11,3,3,'k');R(12,11,1,1,'b');R(19,11,1,1,'b');// the mask: two round eyepieces
  R(13,16,6,5,'P');R(14,17,4,3,'k');R(15,18,2,1,'p');R(14,21,4,2,'p');// the respirator's snout
  R(10,22,12,2,'w');R(11,23,3,1,'s');R(17,22,2,1,'S');R(19,23,2,1,'r');// a strip of bandage at the throat, and under it the scarred skin
  R(3,24,26,8,'t');R(3,24,26,1,'T');R(15,24,2,8,'n');R(5,26,1,6,'n');R(26,26,1,6,'n')};// the cloak
piece('snail_cart',{kind:'prop',label:'Snail cart (the ride in)',studio:[],nostudio:'only the opening scene drives it (#ride); no map places it',drawnBy:'rideDraw1 (src/pub/cart-ride.js)'});
var RIDE=null,RIDEFADE=0,RIDEC=null;
function rideStart(){window.ROADFORCE=1;window.FORESTFORCE=0;window.APFORCE=0;window.CYFORCE=0;window.CRYPTFORCE=0;window.CRAGFORCE=0;window.UPGFORCE=0;window.SWARMFORCE=0;window.BOSSFORCE=0;
  window.EXPLOREFORCE=1;window.L1FORCE=1;window.BOTWATCH=false;MODE='flame';start(true);rideInit()}
function rideInit(){const G=gard,x=RIDE_K.x0;RIDE={ph:'crawl',ct:0,T:0,x,y:G.roadY(x),dir:1,v:RIDE_K.v,wh:0,leg:0,bob:0,lines:null,line:0,tp:0,lT:0,look:0,lookT:0,talked:0,clop:0,hop:null,fade:0,lamp:1,cam:0};
  P.face=3;P.d8=0;P.vx=P.vy=0;P.z=0;P.fly=null;rideSeat();camX=rideCamX();camY=rideCamY();RIDEFADE=1;rideCanvas()}
// where things are: the cart's middle (x, y) is the road under its axle; you sit just behind the near board, at the back
function rideSeat(){const R=RIDE;P.weapon='sword';/* riding, the flamethrower is slung on his back, its torch up over his shoulder (the driver's "gadget") */P.x=R.x-R.dir*.5;P.y=R.y-.75}
function rideBars(){const s=VIEW.on?VIEW.s:Math.min(VW,VH),ph=VW<700;return{top:Math.round(s*.09),bot:Math.round(Math.max(ph?100:180,s*.16))}}
function rideCamX(){const R=RIDE;return R.ph==='leave'||R.ph==='alone'||R.ph==='out'?P.x-R.cam:R.x+R.dir*(.9+RIDE_GAP/32)}/* the middle of the cart and snail together */
function rideCamY(){const R=RIDE,B=rideBars(),y=R.ph==='leave'||R.ph==='alone'||R.ph==='out'||R.ph==='hop'?P.y-.9:R.y-1.25;return y-(B.top-B.bot)/2/(TS*(ZOOM.s||1))}
function rideSay(lines,next){const R=RIDE;R.lines=lines;R.line=0;R.tp=0;R.lT=0;R.next=next;pubBlip()}
function rideLine(){const R=RIDE;return R&&R.lines&&R.lines[R.line]}
function rideAdvance(){const R=RIDE,L=rideLine();if(!L)return;if(R.tp<L.text.length){R.tp=L.text.length;return}R.line++;R.tp=0;R.lT=0;if(R.line>=R.lines.length){const n=R.next;R.lines=null;n&&n()}}
function rideCrawlEnd(){const R=RIDE;if(!R||R.ph!=='crawl')return;R.ph='logo';R.lt=0}
function rideLogoEnd(){const R=RIDE;if(!R||R.ph!=='logo'||R.lt<RIDE_K.logoWait)return;R.ph='ride';R.T=0;R.zt=0;RIDEFADE=1}
function rideOn(){const R=RIDE;if(R.ph==='crawl')rideCrawlEnd();else if(R.ph==='logo')rideLogoEnd();else return 0;return 1}/* a key or tap in the crawl or on the title */
function rideSkip(){const R=RIDE;if(!R||R.ph==='out')return;if(rideOn())return;R.ph='out';R.T=0;R.lines=null}
function rideEnd(){RIDE=null;window.ROADFORCE=0;window.FORESTFORCE=1;window.EXPLOREFORCE=1;window.L1FORCE=1;MODE='flame';start(true);RIDEFADE=1}
function rideClop(vol,pan){if(!AC||muted)return;try{const f=95+Math.random()*20;tone(f,.12,'sine',.045*vol,f*.55);tone(f*3.1,.05,'triangle',.006*vol,f*2)}catch(e){}}/* the snail's foot: a slow wet pull, no hoofbeats */
// how far in the opening zoom is: 0 wide (a step further out than play), 1 the normal view; eased, slow
function rideZoom(){const R=RIDE,K=RIDE_K,q=clamp(((R.zt||0)-K.z0)/K.zT,0,1);return q*q*(3-2*q)}
function rideTick(dt){if(!RIDE){if(RIDEFADE>0&&state==='play')RIDEFADE=Math.max(0,RIDEFADE-dt/RIDE_K.fade);return}
  if(RIDE.ph==='logo'){const R=RIDE;R.lt+=dt;RIDEFADE=1;mites.length=0;foes.length=0;P.vx=P.vy=0;camX=rideCamX();camY=rideCamY();return}
  if(RIDE.ph==='crawl'){const R=RIDE;R.ct+=dt;RIDEFADE=1;mites.length=0;foes.length=0;P.vx=P.vy=0;P.inv=Math.max(P.inv,1);camX=rideCamX();camY=rideCamY();return}
  RIDE.zt=(RIDE.zt||0)+dt;
  const R=RIDE,K=RIDE_K;R.T+=dt;mites.length=0;foes.length=0;beetles.length=0;wallBugs.length=0;cents.length=0;burnHeld=false;P.vx=P.vy=0;P.inv=Math.max(P.inv,1);/* nothing comes near on the road */
  if(R.ph!=='out'&&RIDEFADE>0)RIDEFADE=Math.max(0,RIDEFADE-dt/(R.ph==='cut'?K.cutT:K.fade));
  // the talk: typed out, then it moves on by itself after a beat (or on any key)
  const L=rideLine();if(L){const was=Math.floor(R.tp);R.tp=Math.min(L.text.length,R.tp+dt*K.cps);if(Math.floor(R.tp)!==was&&Math.floor(R.tp)%2===0&&L.text[Math.floor(R.tp)-1]!==' ')pubBlip();if(R.tp>=L.text.length){R.lT+=dt;if(R.lT>=K.hold+L.text.length*.012)rideAdvance()}}
  const sp=rideLine();R.look=sp&&sp.look?1:0;
  // the cart: rolling, stopping, waiting for you, turning, leaving
  if(R.ph==='ride'){if(R.T>K.lead&&!R.talked){R.talked=1;rideSay(RIDE_TALK,()=>{R.ph='stop';R.T=0})}if(R.x>K.xMax&&R.talked&&R.lines)R.v=Math.max(.4,R.v-dt*.5)}
  else if(R.ph==='stop'){R.v=Math.max(0,R.v-dt*K.v/K.stopT);if(R.v<=0&&!R.lines&&!R.said){R.said=1;rideSay(RIDE_STOP,()=>{R.ph='hop';R.T=0;sfx('step');P.weapon='flame';R.hop={x0:P.x,y0:P.y,x1:P.x-R.dir*.2,y1:R.y+.95}})}}
  else if(R.ph==='hop'){const h=R.hop,q=Math.min(1,R.T/K.hopT);P.x=h.x0+(h.x1-h.x0)*q;P.y=h.y0+(h.y1-h.y0)*q;P.z=.9*(1-q)+.55*Math.sin(Math.PI*q);P.fly=h;P.spin=0;P.face=0;P.d8=2;
    if(q>=1){P.z=0;P.fly=null;sfx('step');R.ph='wait';R.T=0}}
  else if(R.ph==='wait'){if(R.T>.7){R.ph='cut';R.T=0;RIDEFADE=1;R.flip=0}}
  else if(R.ph==='cut'){/* a cut: black for a moment, and the cart has turned round */if(!R.flip){R.flip=1;R.dir=-R.dir;R.cam=0}if(R.T>K.cutT*.6){R.ph='leave';R.T=0;R.v=0}}
  else if(R.ph==='leave'){R.v=Math.min(K.leaveV,R.v+dt*1.2);R.cam=Math.min(K.pan,R.cam+dt*1.1);const d=Math.abs(R.x-P.x);R.lamp=clamp(1-(d-6)/(K.gone-6),0,1);if(R.lamp<=0){R.ph='alone';R.T=0}}
  else if(R.ph==='alone'){R.cam=Math.max(0,R.cam-dt*.8);if(R.T>K.alone){R.ph='out';R.T=0}}
  else if(R.ph==='out'){RIDEFADE=Math.min(1,R.T/K.fade*1.3);if(R.T>=K.fade){rideEnd();return}}
  if(R.ph==='ride'||R.ph==='stop'||R.ph==='leave'){R.x+=R.dir*R.v*dt;R.y=gard.roadY(R.x);R.wh+=R.v*dt;R.leg+=R.v*dt*2.4;R.bob=R.v>.2&&Math.floor(R.wh*3.2)%2?1:0;
    if(R.v>.15){R.clop-=dt*R.v/K.v;if(R.clop<=0){R.clop=.62;rideClop(R.ph==='leave'?Math.max(0,1-Math.abs(R.x-P.x)/K.gone):1)}}}
  if(R.ph==='ride'||R.ph==='stop')rideSeat();
  camX=rideCamX();camY=rideCamY()}
// ---- the art, side on, facing east (flipped going west): one frame RIDE_W wide, the near ground line on row 63, the axle at column 44.
// Drawn to the player's chibi scale (31 px to the hood's point): the driver is a chibi like him (a big round head under a hat, a short
// body), the snail long and low under a spiral shell nearly as tall as he is, the cart chunky. Heights are art px over the near ground; what stands
// deeper (north) shows that much higher (1:1 oblique): the bed floor is 10 up, the boards 10 tall, the cart 10 deep. Every part gets
// the game's 1-px black outline. Wood is the walnut ramp, iron grey, the snail a wet grey under a brown shell.
const RIDEP={w:'#51392d',wd:'#3f2b23',wk:'#241814',wl:'#674b3b',ir:'#3a3a44',il:'#5a5a66',ik:'#22222a',
  m:'#5e5c52',md:'#3e3c36',ml:'#7a786a',mz:'#8e8c80',mn:'#2a2824',mk:'#1c1a18',sh:'#5e4a34',shl:'#7a6246',shd:'#2e2218',
  co:'#4e4438',cd:'#332c24',cl:'#665a4a',ht:'#2e2824',hl:'#443a32',hb:'#1e1a18',sk:'#9a8070',sd:'#6e5a4e',bd:'#8a8a96',bdd:'#62626e',ey:'#0a0808',
  rn:'#3a2a1e',lp:'#26242a',lg:'#d8a050',lc:'#ffe0a0',ol:'#0a0a0e'};
const RIDE_W=112,RIDE_GAP=14;/* RIDE_GAP: how far the snail walks out ahead of the cart, on longer shafts */
function rideArt(key,dir,paint){const c=pubArt(key,RIDE_W,64,dir<0,R=>{const F=(x,h,w,hh,c)=>R(x,63-h-hh+1,w,hh,RIDEP[c]||c);
    // E: a filled ellipse centred (cx,ch), radii rx,ry; S: one pixel
    F.E=(cx,ch,rx,ry,c)=>{for(let dy=-Math.ceil(ry);dy<=Math.ceil(ry);dy++){const k=1-(dy*dy)/((ry+.35)*(ry+.35));if(k<0)continue;const hw=Math.round(rx*Math.sqrt(k)-.15);F(Math.round(cx-hw),Math.round(ch+dy),2*hw+1,1,c)}};
    F.S=(x,h,c)=>F(x,h,1,1,c);paint(F)});return rideOutline(c)}
// the black outline round every part, one art px wide (as on the player and the furniture)
function rideOutline(c){const g=c.getContext('2d'),w=c.width,h=c.height,d=g.getImageData(0,0,w,h),a=d.data,o=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>0)o[y*w+x]=1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(o[y*w+x])continue;if((x>0&&o[y*w+x-1])||(x<w-1&&o[y*w+x+1])||(y>0&&o[(y-1)*w+x])||(y<h-1&&o[(y+1)*w+x])){const i=(y*w+x)*4;a[i]=10;a[i+1]=10;a[i+2]=14;a[i+3]=255}}
  g.putImageData(d,0,0);return c}
// behind you: the bed floor, the far board's inner face, the end boards, the far shaft, the far wheel's top
function rideBack(dir,bob){return rideArt('rdB',dir,F=>{const b=bob;
  F(22,10+b,42,20,'wd');for(const h of[13,16,19,22,25])F(23,h+b,40,1,'wk');// the bed floor (seen from above, the far board's foot at h20)
  F(22,20+b,42,10,'w');F(22,29+b,42,1,'wl');F(22,24+b,42,1,'wk');F(22,20+b,42,1,'wk');for(const x of[34,50])F(x,21+b,1,8,'wk');// the far board, inside face, two planks
  F(22,10+b,3,20,'wl');F(22,10+b,1,20,'wk');F(61,10+b,3,20,'wl');F(63,10+b,1,20,'wk');// the end boards' tops, running back
  F(64,21+b,20+RIDE_GAP,2,'wl');F(64,21+b,20+RIDE_GAP,1,'wd');// the far shaft to the collar
  F(52,24+b,8,3,'wl');F(52,24+b,8,1,'wd')})}// the driver's bench at the front
// the driver on his bench: a chibi like the player (a big round head, a short body), a wide hat, a grey beard; glancing back (look) he turns to you
function rideDriver(dir,bob,look){return rideArt('rdD',dir,F=>{const b=bob;
  F(60,20+b,4,5,'cd');F(62,18+b,4,3,'hb');// a shin down to the footboard, the boot
  F.E(56,28+b,5,4.5,'co');F(51,25+b,3,6,'cd');F.E(57,31+b,3,1.5,'cl');F(56,24+b,7,3,'co');F(56,24+b,7,1,'cd');// the coat, hunched; the thighs out along the bench
  F(59,27+b,4,3,'co');F(62,25+b,3,3,'co');F(64,25+b,2,2,'sk');// the arm out to the reins, the hands
  F.E(56,38+b,6.5,6,'sk');// the head, big and round
  if(look){F.S(52,38+b,'ey');F.S(52,39+b,'ey');F.S(55,38+b,'ey');F.S(55,39+b,'ey');F(50,33+b,8,3,'bd');F(51,32+b,6,1,'bd');F(50,33+b,8,1,'bdd');F(52,35+b,3,1,'sd');F(58,35+b,3,4,'sd')}// turned back to you: both eyes, the beard
  else{F.S(60,38+b,'ey');F.S(60,39+b,'ey');F(63,36+b,1,2,'sk');F(55,33+b,9,3,'bd');F(56,32+b,7,1,'bd');F(55,33+b,9,1,'bdd');F(51,35+b,3,4,'sd');F(53,37+b,1,2,'sd')}// side on: eye, nose, ear, the grey beard
  F(47,43+b,19,2,'ht');F(47,43+b,19,1,'hb');F.E(56,47+b,6,3,'ht');F(50,45+b,12,1,'hb');F(53,48+b,4,1,'hl')})}// the hat: a wide brim, a round crown, a band
// the snail between the shafts: a big draught snail, low and long, its spiral shell nearly as tall as you; the foot ripples as it
// pulls, the eye stalks sway; a harness strap round its neck
function rideSnail(dir,leg,bob){return rideArt('rdM',dir,F0=>{const g=RIDE_GAP,F=(x,h,w,hh,c)=>F0(x+g,h,w,hh,c);F.E=(x,h,rx,ry,c)=>F0.E(x+g,h,rx,ry,c);F.S=(x,h,c)=>F0.S(x+g,h,c);const ph=leg*1.6,sw=Math.round(Math.sin(ph));
  F(66,7,22,3,'md');F(60,5,4,2,'md');F(63,5,3,3,'md');// the far side of the foot, a step deeper, in shadow
  F(61,3,30,5,'m');F(58,3,4,2,'m');F(61,3,30,1,'mk');for(let q=0;q<6;q++){const x=61+((q*5+Math.floor(ph*2))%30);F(x,4,2,2,'md')}// the long foot, the tail end tapering, ripples running along it
  F.E(87,9,5.5,5.5,'m');F.E(89,15,5.5,5.5,'m');F.E(91,13,3.5,2,'ml');F(92,8,3,2,'md');F.S(94,9,'mk');// the neck rising, the head, the mouth
  F(94,10,3,1,'md');F(95,9,1,1,'ml');// a feeler, low at the front
  F(87,19,2,9,'md');F(87+sw,27,3,3,'mz');F.S(88+sw,28,'mk');// the far eye stalk, darker
  F(91,19,2,11,'m');F(91,20,1,9,'ml');F(91-sw,29,3,3,'mz');F.S(93-sw,30,'mk');// the near eye stalk, swaying
  F.E(74,19,11,11,'sh');// the shell
  {let px=null;for(let s=0;s<=1;s+=.004){const a=s*2.6*6.283,r=1+s*9.5,x=Math.round(74+Math.cos(a)*r),h=Math.round(19+Math.sin(a)*r);if(px!==x+','+h){F.S(x,h,'shd');px=x+','+h}}}// the spiral
  F.E(71,24,3,2,'shl');F(65,10,18,1,'shd');// the moon on its crown, the rim where it sits on the body
  F(84,6,3,13,'rn');F(84,12,3,1,'il');F(85,17,1,1,'il')})}// the harness strap round the neck
// in front of you: the near board, the near wheel turning, the near shaft, the lantern on its pole, the reins
function rideFrontArt(dir,wh,bob){return rideArt('rdF',dir,F=>{const b=bob;
  F(22,10+b,42,10,'w');F(22,19+b,42,1,'wl');F(22,14+b,42,1,'wk');F(22,10+b,42,1,'wk');F(31,16+b,4,1,'wd');F(50,11+b,5,1,'wd');// the near board, two planks, worn
  for(const x of[22,61])F(x,10+b,3,10,'ir');F(23,17+b,1,1,'il');F(62,12+b,1,1,'il');// iron straps at the corners
  {const cx=44,cy=8,r=8,a0=wh*2.4/r;F.E(cx,cy,r,r,'ir');F.E(cx,cy,r-2,r-2,'ol');// the iron tyre, the felloe and spokes on black
    F.E(cx,cy,r-2,r-2,'w');F.E(cx,cy,r-4,r-4,'ol');for(let q=0;q<4;q++){const a=a0+q*Math.PI/2;for(let s=1;s<r-2;s+=.5)F(Math.round(cx+Math.cos(a)*s)-1,Math.round(cy+Math.sin(a)*s)-1,2,2,'w')}// four thick spokes
    F(cx-2,cy-2,4,4,'ir');F(cx-1,cy,1,1,'il');F(cx-5,cy+5,4,1,'il')}// the hub, a glint on the tyre
  F(64,11+b,20+RIDE_GAP,3,'w');F(64,13+b,20+RIDE_GAP,1,'wl');F(83+RIDE_GAP,10+b,2,5,'ir');// the near shaft to the collar
  {const L=19+RIDE_GAP;for(let x=65;x<65+L;x++)F(x,Math.round(26+b-(x-65)*9.5/L-Math.sin((x-65)/L*Math.PI)*2),1,1,'rn')}// the reins, slack
  F(63,20+b,2,18,'wd');F(63,37+b,5,1,'wd');F(66,34+b,1,3,'lp');F(64,28+b,5,6,'lp');F(65,29+b,3,4,'lg');F(64,28+b,5,1,'ik');F(65,34+b,3,1,'ik')})}// the lantern's pole and hook, the lantern
// the lantern's flame, drawn bright over everything (it is the one real light on the road)
const RIDE_LAMP={x:66,h:30};
function rideLampDraw(R){if(R.lamp<=0)return;const u=Math.max(1,Math.round(TS/16)),fx=R.dir<0?RIDE_W-1-RIDE_LAMP.x:RIDE_LAMP.x,wx=R.x+(fx-(R.dir<0?RIDE_W-1-44:44))/16,dx=Math.round(X(wx)),dy=Math.round(Y(R.y)+u*6)-(RIDE_LAMP.h+R.bob+1)*u,f=Math.random()<.2?1:0;
  ctx.save();ctx.globalAlpha=R.lamp;ctx.fillStyle=RIDEP.lg;ctx.fillRect(dx-u,dy-u,u*3,u*3);ctx.fillStyle=RIDEP.lc;ctx.fillRect(dx,dy-f*u,u,u*(2+f));ctx.restore()}
function rideLights(add){const R=RIDE;if(!R||R.lamp<=0)return;const fl=.88+.12*Math.sin(t*8.3)+.05*Math.sin(t*21);add(R.x+R.dir*1.4,R.y-.3,(4.2+R.lamp*.8)*fl*Math.max(.35,R.lamp),.7*R.lamp,'255,165,80',null,NESA)}
function rideBlit(src,wx,wy,ax,rim){const u=Math.max(1,Math.round(TS/16)),dx=Math.round(X(wx))-ax*u,dy=Math.round(Y(wy)+u*6)-64*u;gProp(src,RIDE_W,64,dx,dy,wx,wy,64/16,.12,rim)}
function rideDraw1(R,front){const dir=R.dir,ax=dir<0?RIDE_W-1-44:44,b=R.bob;
  if(!front){rideBlit(rideBack(dir,b),R.x,R.y,ax,null);rideBlit(rideSnail(dir,R.leg,b),R.x,R.y,ax,null);rideBlit(rideDriver(dir,b,R.look&&R.ph!=='leave'),R.x,R.y,ax,null)}
  rideBlit(rideFrontArt(dir,R.wh,b),R.x,R.y,ax,null);rideLampDraw(R)}
// in the depth pass at the cart's row; drawn again over you while you sit in it (the player is drawn after the depth pass)
function rideQueue(vis){const R=RIDE;if(!R||!vis(R.x,R.y))return;draw.dq.push([depthRow(R.x,R.y),()=>rideDraw1(R,false),R.x,R.y])}
function rideFront(){const R=RIDE;if(R&&(R.ph==='ride'||R.ph==='stop'))rideDraw1(R,true)}
// ---- the overlay: black round the square (no HUD in the scene), letterbox bars, the talk box, SKIP, the fades
function rideCanvas(){if(RIDEC)return RIDEC;const c=document.createElement('canvas');c.id='ride';c.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:6;touch-action:none;display:none;image-rendering:pixelated';
  document.getElementById('stage').appendChild(c);c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();unlockAudio();if(!RIDE)return;const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,S=RIDE.skipB;
    if(S&&x>=S[0]&&x<=S[0]+S[2]&&y>=S[1]&&y<=S[1]+S[3]){rideSkip();return}if(rideOn())return;rideAdvance()});return RIDEC=c}
function rideDraw(){const c=RIDEC;if(!c)return;const on=state==='play'&&(RIDE||RIDEFADE>.003);if(!on){if(c.style.display!=='none')c.style.display='none';return}c.style.display='block';
  const dp=Math.max(1,devicePixelRatio||1),w=Math.round(VW*dp),h=Math.round(VH*dp);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
  if(RIDE&&RIDE.ph==='crawl'){rideCrawlDraw(g,w,h,dp);return}
  if(RIDE&&RIDE.ph==='logo'){rideLogoDraw(g,w,h,dp);return}
  if(RIDE){const R=RIDE,P_=TALK_PAL,V=VIEW,vx=Math.round((V.on?V.x:0)*dp),vy=Math.round((V.on?V.y:0)*dp),vw=V.on?Math.round(V.w*dp):w,vh=V.on?Math.round(V.h*dp):h,B=rideBars(),th=Math.round(B.top*dp),bh=Math.round(B.bot*dp);
    g.fillStyle='#000';if(V.on){g.fillRect(0,0,w,vy);g.fillRect(0,vy+vh,w,h-vy-vh);g.fillRect(0,vy,vx,vh);g.fillRect(vx+vw,vy,w-vx-vw,vh)}
    g.fillRect(vx,vy,vw,th);g.fillRect(vx,vy+vh-bh,vw,bh);
    const ph=VW<700,U=Math.max(1,Math.round((ph?2:4)*dp)),PU=Math.max(1,Math.round((ph?2:3)*dp)),pad=3*U;
    {const lab=TALK.ui.skip+(ph?'':' ESC'),sw=(lab.length*7-1)*U,sx=vx+vw-pad-sw,sy=vy+Math.round((th-7*U)/2);tBig(g,lab,sx,sy,U,P_.P);R.skipB=[(sx-pad)/dp,vy/dp,(sw+pad*2)/dp,th/dp]}
    const ln=rideLine();if(ln){const sp=RIDE_WHO[ln.who],y0=vy+vh-bh,pw=32*PU,fx=vx+pad+PU,fy=y0+Math.round((bh-pw)/2);g.fillStyle=P_.B;g.fillRect(vx,y0,vw,Math.max(1,Math.round(dp)));
      g.fillStyle=P_.P;g.fillRect(fx-PU,fy-PU,pw+2*PU,pw+2*PU);g.drawImage(faceCan(sp.face),0,0,32,32,fx,fy,pw,pw);
      const tx=fx+pw+PU+Math.round(pad*1.5);let u=U;/* a long line that needs a fourth row steps down a size */while(u>2&&tWrap(ln.text,Math.max(8,Math.floor((vx+vw-tx-pad)/(7*u)))).length>3)u--;const cols=Math.max(8,Math.floor((vx+vw-tx-pad)/(7*u)));tBig(g,sp.name,tx,fy,u,P_.T);tWrap(ln.text,cols).slice(0,3).forEach((l,i)=>{const n=Math.max(0,Math.min(l.length,Math.floor(R.tp)-tWrap(ln.text,cols).slice(0,i).reduce((a,q)=>a+q.length+1,0)));if(n)tBig(g,l.slice(0,n),tx,fy+10*u*(i+1)+2*u,u,P_.w)})}}
  if(RIDEFADE>.003){g.fillStyle=`rgba(0,0,0,${Math.min(1,RIDEFADE).toFixed(3)})`;g.fillRect(0,0,w,h)}}
// the crawl: purple words on black, the rows centred, gliding up a screen pixel at a time
function rideCrawlDraw(g,w,h,dp){const R=RIDE,K=RIDE_K,P_=TALK_PAL,V=VIEW,vx=Math.round((V.on?V.x:0)*dp),vy=Math.round((V.on?V.y:0)*dp),vw=V.on?Math.round(V.w*dp):w,vh=V.on?Math.round(V.h*dp):h;
  g.fillStyle='#000';g.fillRect(0,0,w,h);const ph=VW<700,U=Math.max(Math.round(dp)*2,Math.floor(vw/(7*K.crawlCols))),cols=Math.floor((vw-8*U)/(7*U)),lh=11*U,gap=18*U/* between paragraphs */;
  const rows=[];for(const p of RIDE_CRAWL){if(!p){rows.push(null);continue}let L=tWrap(p.toUpperCase(),cols);for(let c=cols-1;c>cols-8&&L.length>1&&L[L.length-1].length<8;c--)L=tWrap(p.toUpperCase(),c);/* no word left alone on the last row */for(const l of L)rows.push(l)}
  let offL=0;{let k=rows.lastIndexOf(null);for(let i=0;i<=k;i++)offL+=rows[i]===null?gap:lh}const hL=(rows.length-1-rows.lastIndexOf(null))*lh-(lh-7*U);
  const th0=Math.round(rideBars().top*dp),t0=vy+th0,t1=vy+vh/* rows slide up out of the view's bottom edge and away under the top bar */,cx=vx+Math.round(vw/2),sH=t1+offL+hL/2-Math.round((t0+t1)/2)/* scrolled this far, the last paragraph sits in the middle */,sR=R.ct*K.crawlV*lh,y0=t1-Math.floor(sR),yL=t1-Math.floor(Math.min(sR,sH));/* whole screen pixels, so it glides; the rest scrolls on and away, the last paragraph stays till a key */let y=y0;const kL=rows.lastIndexOf(null);
  g.save();g.beginPath();g.rect(vx,t0,vw,t1-t0);g.clip();rows.forEach((l,i)=>{if(i===kL+1)y=yL+offL;if(l===null){y+=gap;return}if(y<t1&&y+7*U>t0)tBigA(g,l,cx,y,U,RIDE_CRAWL_COL,null,'center');y+=lh});g.restore();
  const PU=Math.max(1,Math.round((ph?2:4)*dp)),pad=3*PU,lab=TALK.ui.skip+(ph?'':' ESC'),sw=(lab.length*7-1)*PU,th=Math.round(rideBars().top*dp),sx=vx+vw-pad-sw,sy=vy+Math.round((th-7*PU)/2);
  tBig(g,lab,sx,sy,PU,P_.P);R.skipB=[(sx-pad)/dp,vy/dp,(sw+pad*2)/dp,th/dp]}
// the title after the crawl: WIZARD in heavy art-nouveau capitals (swelling stems, flared slab feet, pointed diagonals), poison purple on black; it steps up out of the dark, then waits for a key
const RIDE_LOGO={W:['####.#.####','.###.#.###.','.###.#.###.','.###.#.###.','..###.###..','..###.###..','..###.###..','...#####...','...#####...','....###....','....###....'],
  I:['.#######.','..#####..','...###...','...###...','...###...','...###...','...###...','...###...','...###...','..#####..','.#######.'],
  Z:['#########','#########','......###','.....###.','....###..','...###...','..###....','.###.....','###......','#########','#########'],
  A:['...###...','..#####..','..#####..','.###.###.','.###.###.','###...###','#########','#########','###...###','###...###','####.####'],
  R:['########.','###..####','###...###','###..####','########.','###.####.','###..###.','###..####','###...###','###...###','####..###'],
  D:['########..','###..#####','###....###','###....###','###....###','###....###','###....###','###....###','###....###','###..#####','########..']};
function rideLogoDraw(g,w,h,dp){const R=RIDE,K=RIDE_K,P_=TALK_PAL,V=VIEW,vx=Math.round((V.on?V.x:0)*dp),vy=Math.round((V.on?V.y:0)*dp),vw=V.on?Math.round(V.w*dp):w,vh=V.on?Math.round(V.h*dp):h;
  g.fillStyle='#000';g.fillRect(0,0,w,h);const q=Math.min(1,R.lt/K.logoIn),st=Math.floor(q*3)/3;if(st<=0)return;/* three steps up, NES style */
  const dim=c=>{const n=parseInt(c.slice(1),16),f=x=>Math.round(((n>>x)&255)*st);return`rgb(${f(16)},${f(8)},${f(0)})`};
  const U=Math.max(2,Math.min(Math.floor(vw*.75/62),Math.floor(vh*.4/11))),U3=Math.max(Math.round(dp)*2,Math.round(U*.5)),cx=vx+Math.round(vw/2),x0=cx-Math.round(62*U/2),
    y0=vy+Math.round((vh-11*U)/2)-4*U3,pc=dim(TIRE_COL);
  g.fillStyle=pc;let x=x0;'WIZARD'.split('').forEach(ch=>{const G=RIDE_LOGO[ch];G.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')g.fillRect(x+i*U,y0+j*U,U,U)});x+=(G[0].length+1)*U});
  if(q>=1&&R.lt>=K.logoWait&&Math.floor(R.lt*1.6)%2===0)tBigA(g,VW<700?'TAP TO BEGIN':'PRESS ANY BUTTON',cx,y0+11*U+Math.max(8*U3,Math.round(vh*.1)),U3,P_.P,null,'center')}
// keys while it plays: Esc skips, anything else moves the talk on (M and L still mute and switch the look)
addEventListener('keydown',e=>{if(!RIDE||state!=='play')return;const k=e.key.toLowerCase();if(k==='m'||k==='l'||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;unlockAudio();
  if(k==='escape'){rideSkip();return}if(['shift','control','alt','meta','tab'].includes(k))return;if(rideOn())return;rideAdvance()},true);
