// ===== THE CART RIDE (#ride, the title's Intro button): the game's opening. Night, a dark road east through old woods (levels/road.json,
// built by the forest recipe's road variant). You sit in the back of a mule cart; the driver up front asks about your gadget and where you're
// headed, then stops: he won't go any further. You hop off, the cart turns and rolls back west, its lantern shrinking down the road until it
// is gone, and you are alone in the dark with your torch. A fade, and you stand at the entrance to the forest (#forest).
// Everything the owner edits sits at the top: RIDE_TALK (every line), RIDE_K (timings and speeds). Skippable at any moment (SKIP / Esc).
const RIDE_TALK=[
  {who:'driver',look:1,text:"THAT'S SOME GADGET YOU'VE GOT. WHAT IS IT?"},
  {who:'you',text:'A FLAMETHROWER.'},
  {who:'driver',look:1,text:'YOU PLANNING ON GOING ALL THE WAY INTO THE POISON ZONE?'},
  {who:'you',text:'YES.'},
  {who:'driver',look:1,text:'WHAT ARE YOU PLANNING TO DO IN THERE?'},
  {who:'you',text:"I'M AN EXTERMINATOR."}];
const RIDE_STOP=[{who:'driver',look:1,text:"I WON'T GO ANY FURTHER."}];
const RIDE_WHO={driver:{name:'DRIVER',face:'driver'},you:{name:'YOU',face:'you'}};
const RIDE_K={x0:16,v:1.7/* tiles a second at a walk */,lead:2.6/* riding before the first line */,cps:32/* letters a second */,hold:1.9/* a line stays this long once typed (any key moves on sooner) */,
  stopT:1.5,hopT:.55,cutT:.35,leaveV:1.9,pan:4/* the camera looks this far down the road as the cart leaves */,gone:15/* the lantern is out of sight this far off */,alone:1.8,fade:1.1,xMax:80};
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
piece('mule_cart',{kind:'prop',label:'Mule cart (the ride in)',studio:[],nostudio:'only the opening scene drives it (#ride); no map places it',drawnBy:'rideDraw1 (src/pub/cart-ride.js)'});
var RIDE=null,RIDEFADE=0,RIDEC=null;
function rideStart(){window.ROADFORCE=1;window.FORESTFORCE=0;window.APFORCE=0;window.CYFORCE=0;window.CRYPTFORCE=0;window.CRAGFORCE=0;window.UPGFORCE=0;window.SWARMFORCE=0;window.BOSSFORCE=0;
  window.EXPLOREFORCE=1;window.L1FORCE=1;window.BOTWATCH=false;MODE='flame';start(true);rideInit()}
function rideInit(){const G=gard,x=RIDE_K.x0;RIDE={ph:'ride',T:0,x,y:G.roadY(x),dir:1,v:RIDE_K.v,wh:0,leg:0,bob:0,lines:null,line:0,tp:0,lT:0,look:0,lookT:0,talked:0,clop:0,hop:null,fade:0,lamp:1,cam:0};
  P.face=3;P.d8=0;P.vx=P.vy=0;P.z=0;P.fly=null;rideSeat();camX=rideCamX();camY=rideCamY();RIDEFADE=1;rideCanvas()}
// where things are: the cart's middle (x, y) is the road under its axle; you sit just behind the near board, at the back
function rideSeat(){const R=RIDE;P.weapon='sword';/* riding, the flamethrower is slung on his back, its torch up over his shoulder (the driver's "gadget") */P.x=R.x-R.dir*.62;P.y=R.y-.25}
function rideBars(){const s=VIEW.on?VIEW.s:Math.min(VW,VH),ph=VW<700;return{top:Math.round(s*.09),bot:Math.round(Math.max(ph?92:118,s*.16))}}
function rideCamX(){const R=RIDE;return R.ph==='leave'||R.ph==='alone'||R.ph==='out'?P.x-R.cam:R.x+R.dir*.3}
function rideCamY(){const R=RIDE,B=rideBars(),y=R.ph==='leave'||R.ph==='alone'||R.ph==='out'||R.ph==='hop'?P.y-.9:R.y-1.25;return y-(B.top-B.bot)/2/TS}
function rideSay(lines,next){const R=RIDE;R.lines=lines;R.line=0;R.tp=0;R.lT=0;R.next=next;pubBlip()}
function rideLine(){const R=RIDE;return R&&R.lines&&R.lines[R.line]}
function rideAdvance(){const R=RIDE,L=rideLine();if(!L)return;if(R.tp<L.text.length){R.tp=L.text.length;return}R.line++;R.tp=0;R.lT=0;if(R.line>=R.lines.length){const n=R.next;R.lines=null;n&&n()}}
function rideSkip(){const R=RIDE;if(!R||R.ph==='out')return;R.ph='out';R.T=0;R.lines=null}
function rideEnd(){RIDE=null;window.ROADFORCE=0;window.FORESTFORCE=1;window.EXPLOREFORCE=1;window.L1FORCE=1;MODE='flame';start(true);RIDEFADE=1}
function rideClop(vol,pan){if(!AC||muted)return;try{const f=150+Math.random()*30;tone(f,.045,'triangle',.05*vol,f*.7);tone(f*2.6,.018,'square',.008*vol)}catch(e){}}
function rideTick(dt){if(!RIDE){if(RIDEFADE>0&&state==='play')RIDEFADE=Math.max(0,RIDEFADE-dt/RIDE_K.fade);return}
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
    if(R.v>.15){R.clop-=dt*R.v/K.v;if(R.clop<=0){R.clop=.31;rideClop(R.ph==='leave'?Math.max(0,1-Math.abs(R.x-P.x)/K.gone):1)}}}
  if(R.ph==='ride'||R.ph==='stop')rideSeat();
  camX=rideCamX();camY=rideCamY()}
// ---- the art, side on, facing east (flipped going west): one frame 96 wide, the near ground line on row 63, the axle at column 44.
// Heights are art px over the near ground; what stands deeper (north) shows that much higher (1:1 oblique). The bed floor is 11 up, the
// boards 7 tall, the cart 18 deep. Wood worn grey-brown, iron straps, a mule the colour of dust.
const RIDEP={w:'#5e4e3c',wd:'#33291f',wl:'#7a6650',wg:'#4a3d30',fl:'#4e4234',fs:'#30271e',ir:'#26262c',il:'#4a4a54',m:'#6e6052',md:'#40362e',ml:'#8a7a68',mz:'#a89a86',mn:'#241e1a',hf:'#141216',
  co:'#5a4c3c',cd:'#342a22',cl:'#76644e',ht:'#3e342c',hb:'#1a1612',sk:'#8a7464',sd:'#5e4c42',bd:'#6a645c',rn:'#3a2a1e',lp:'#1c1a1e',lg:'#d8a050',lc:'#fff0b0'};
function rideArt(key,dir,paint){return pubArt(key,96,64,dir<0,R=>paint((x,h,w,hh,c)=>R(x,63-h-hh+1,w,hh,RIDEP[c]||c)))}
// behind you: the bed floor, the far board's inner face, the end boards' top edges, the far shaft, the driver's bench
function rideBack(dir,bob){return rideArt('rdB',dir,F=>{const b=bob;
  F(24,18+b,40,11,'fl');for(const h of[21,24,27])F(25,h+b,38,1,'fs');F(30,19+b,1,9,'fs');F(47,20+b,1,8,'fs');// the bed: long planks, a split or two
  F(24,29+b,40,7,'w');F(24,35+b,40,1,'wl');F(24,29+b,40,1,'wd');F(24,32+b,40,1,'wg');for(const x of[31,44,57])F(x,30+b,1,5,'wg');// the far board, inside face
  F(24,18+b,2,18,'wl');F(62,18+b,2,18,'wl');F(24,18+b,1,18,'wd');// the end boards' tops
  F(64,29+b,17,2,'w');F(64,29+b,17,1,'wl');F(80,27+b,2,4,'ir');// the far shaft to the collar
  F(52,20+b,9,2,'wl');F(52,19+b,9,1,'wd')})}
// the driver on the bench, hunched over the reins; glancing back (look) his face turns to you
function rideDriver(dir,bob,look){return rideArt('rdD',dir,F=>{const b=bob,row=(h,x0,x1,c)=>F(x0,h+b,x1-x0+1,1,c);
  for(const[h,x0,x1]of[[24,54,60],[25,53,60],[26,53,61],[27,53,61],[28,53,61],[29,53,61],[30,53,61],[31,53,61],[32,53,60],[33,54,60],[34,54,60],[35,55,59]])row(h,x0,x1,'co');// the coat, the back rounded, hunched
  for(let h=25;h<34;h++)row(h,53,53,'cd');row(35,55,57,'cl');row(34,54,56,'cl');row(24,54,60,'cd');row(25,58,63,'co');row(24,59,63,'cd');// shadowed back, the moon on his shoulders; thighs out over the bench
  row(31,60,62,'co');row(30,61,63,'co');row(29,62,63,'co');row(29,64,65,'sd');row(30,64,64,'sd');// the arm out, both hands on the reins
  if(look){for(const[h,x0,x1]of[[36,56,60],[37,55,60],[38,55,60],[39,56,60],[40,57,60]])row(h,x0,x1,'sk');row(38,54,54,'sk');row(38,56,56,'hb');row(38,58,58,'hb');row(36,56,59,'bd');row(35,57,59,'bd');row(37,56,56,'bd');row(40,60,60,'sd');row(39,60,60,'sd')}// turned back to you: both eyes, the beard
  else{for(const[h,x0,x1]of[[36,58,61],[37,58,62],[38,58,62],[39,58,62],[40,58,61]])row(h,x0,x1,'sk');row(38,63,63,'sk');row(38,61,61,'hb');row(36,59,62,'bd');row(35,58,61,'bd');row(37,61,62,'bd');row(37,58,58,'sd');row(38,58,59,'sd');row(39,58,58,'sd')}// side on: nose, eye, ear, the grey beard
  row(41,55,64,'ht');row(41,55,64,'ht');row(42,57,62,'ht');row(43,57,62,'ht');row(44,58,61,'ht');row(41,55,56,'hb');row(42,57,62,'hb');row(44,58,61,'cl')})}// the hat: a sagging brim, a battered crown
// the mule, between the shafts: legs in a slow walk (four frames), ears up, a collar
function rideMule(dir,leg,bob){return rideArt('rdM',dir,F=>{const f=Math.floor(leg)%4,sw=[0,1,0,-1][f],row=(h,x0,x1,c)=>F(x0,h,x1-x0+1,1,c);
  // legs: the far pair higher up behind (darker), the near pair in front; a slow walk, each pair swinging opposite
  for(const[x,s,base]of[[72,sw,11],[84,-sw,11]]){F(x+s,base+(s>0?1:0),2,19-base,'md');F(x+s,base+(s>0?1:0),2,1,'hf')}
  for(let h=15;h<25;h++)row(h,67,67,'mn');row(14,66,67,'mn');row(13,66,67,'mn');// the tail, a tuft at its end
  for(const[h,x0,x1]of[[27,72,82],[26,70,84],[25,69,85],[24,68,86],[23,68,86],[22,68,86],[21,68,86],[20,68,86],[19,69,85],[18,70,84],[17,72,82]])row(h,x0,x1,'m');// the barrel, round at rump and chest
  row(27,72,81,'ml');row(26,70,73,'ml');row(17,72,82,'md');row(18,70,84,'md');for(let h=19;h<26;h++)row(h,68,68,'md');// the moon on its back, the belly in shadow
  for(const[h,x0,x1]of[[28,81,86],[29,82,87],[30,83,88],[31,84,89],[32,85,90],[33,86,90],[34,87,91],[35,87,91],[36,88,91]])row(h,x0,x1,'m');for(const[h,x]of[[28,81],[29,82],[30,83],[31,84],[32,85],[33,86],[34,87],[35,87],[36,88],[37,88]])row(h,x,x,'mn');// the neck rising, the dark mane along it
  for(const[h,x0,x1]of[[37,89,91],[36,89,93],[35,90,94],[34,91,95],[33,92,95],[32,93,95]])row(h,x0,x1,'m');row(33,94,95,'mz');row(32,93,95,'mz');row(34,95,95,'mz');row(36,91,91,'hb');row(34,95,95,'mn');row(37,89,91,'ml');// the long head sloping down, pale muzzle, eye, nostril
  for(const[h,x]of[[38,89],[39,89],[40,88],[41,88],[42,88],[43,87],[38,91],[39,91],[40,92],[41,92],[42,93]])row(h,x,x,'m');row(43,87,87,'mn');row(42,93,93,'mn');row(40,89,89,'md');// the ears, long, one laid back
  for(const[x,s,base]of[[70,-sw,6],[82,sw,6]]){F(x+s,base+(s>0?1:0),2,19-base,'m');F(x+s+1,base+(s>0?1:0),1,19-base,'md');F(x+s,base+(s>0?1:0),2,1,'hf');F(x+s,base+5,2,1,'ml')}// the near legs
  for(let h=21;h<31;h++)row(h,82+Math.max(0,h-27),83+Math.max(0,h-27),'rn');row(30,85,86,'il');row(25,83,83,'il')})}// the collar
// in front of you: the near board, the near wheel turning, the near shaft, the lantern on its pole, the reins
function rideFrontArt(dir,wh,bob){return rideArt('rdF',dir,F=>{const b=bob;
  F(24,11+b,40,7,'w');F(24,17+b,40,1,'wl');F(24,11+b,40,1,'wd');F(24,14+b,40,1,'wg');F(36,12+b,5,1,'wg');F(52,15+b,6,1,'wg');// the near board, worn
  for(const x of[24,62])F(x,11+b,2,7,'ir');F(25,13+b,1,1,'il');F(62,16+b,1,1,'il');F(43,12+b,2,6,'ir');F(43,17+b,2,1,'il');// iron straps at the corners and the axle
  {const cx=44,cy=8,r=8,a0=wh*2.4/r;for(let q=0;q<6;q++){const a=a0+q*Math.PI/3;for(let s=2;s<r-1;s++)F(Math.round(cx+Math.cos(a)*s)-1,Math.round(cy+Math.sin(a)*s),1,1,'w')}// the spokes
    for(let q=0;q<56;q++){const a=q/56*6.283,px=Math.round(cx-.5+Math.cos(a)*r),py=Math.round(cy+Math.sin(a)*r);F(px,py,1,1,py>cy+3?'ir':'wd')}for(let q=0;q<40;q++){const a=q/40*6.283;F(Math.round(cx-.5+Math.cos(a)*(r-1)),Math.round(cy+Math.sin(a)*(r-1)),1,1,'w')}// the felloe, the iron tyre
    F(cx-2,cy-1,3,3,'ir');F(cx-1,cy,1,1,'il')}// the hub
  F(64,13+b,19,2,'w');F(64,14+b,19,1,'wl');F(82,12+b,2,4,'ir');// the near shaft to the collar
  for(let x=60;x<90;x++)F(x,Math.round(29+b+(x-60)*.12-Math.sin((x-60)/30*Math.PI)*1.5),1,1,'rn');// the reins, slack
  F(63,18+b,1,26,'wd');F(63,43+b,5,1,'wd');F(66,39+b,1,4,'lp');F(65,34+b,3,5,'lp');F(65,38+b,3,1,'ir')})}// the lantern's pole and hook, the lantern
// the lantern's flame, drawn bright over everything (it is the one real light on the road)
function rideLampDraw(R){if(R.lamp<=0)return;const u=Math.max(1,Math.round(TS/16)),wx=R.x+R.dir*(66.5-44)/16,dx=Math.round(X(wx)),dy=Math.round(Y(R.y)+u*6)-(63-35-R.bob+1)*u,f=Math.random()<.2?1:0;
  ctx.save();ctx.globalAlpha=R.lamp;ctx.fillStyle=RIDEP.lg;ctx.fillRect(dx-u,dy-3*u,u*(R.dir<0?2:2),u*3);ctx.fillStyle=RIDEP.lc;ctx.fillRect(dx-(R.dir<0?0:1)*u,dy-(2+f)*u,u,u*(1+f));ctx.restore()}
function rideLights(add){const R=RIDE;if(!R||R.lamp<=0)return;const fl=.88+.12*Math.sin(t*8.3)+.05*Math.sin(t*21);add(R.x+R.dir*1.4,R.y-.3,(4.2+R.lamp*.8)*fl*Math.max(.35,R.lamp),.7*R.lamp,'255,165,80',null,NESA)}
function rideBlit(src,wx,wy,ax){const u=Math.max(1,Math.round(TS/16)),dx=Math.round(X(wx))-ax*u,dy=Math.round(Y(wy)+u*6)-64*u;gProp(src,96,64,dx,dy,wx,wy,64/16,.12,null)}
function rideDraw1(R,front){const dir=R.dir,ax=dir<0?95-44:44,b=R.bob;
  if(!front){rideBlit(rideBack(dir,b),R.x,R.y,ax);rideBlit(rideMule(dir,R.leg,b),R.x,R.y,ax);rideBlit(rideDriver(dir,b,R.look&&R.ph!=='leave'),R.x,R.y,ax)}
  rideBlit(rideFrontArt(dir,R.wh,b),R.x,R.y,ax);rideLampDraw(R)}
// in the depth pass at the cart's row; drawn again over you while you sit in it (the player is drawn after the depth pass)
function rideQueue(vis){const R=RIDE;if(!R||!vis(R.x,R.y))return;draw.dq.push([depthRow(R.x,R.y),()=>rideDraw1(R,false),R.x,R.y])}
function rideFront(){const R=RIDE;if(R&&(R.ph==='ride'||R.ph==='stop'))rideDraw1(R,true)}
// ---- the overlay: black round the square (no HUD in the scene), letterbox bars, the talk box, SKIP, the fades
function rideCanvas(){if(RIDEC)return RIDEC;const c=document.createElement('canvas');c.id='ride';c.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:6;touch-action:none;display:none;image-rendering:pixelated';
  document.getElementById('stage').appendChild(c);c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();unlockAudio();if(!RIDE)return;const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,S=RIDE.skipB;
    if(S&&x>=S[0]&&x<=S[0]+S[2]&&y>=S[1]&&y<=S[1]+S[3]){rideSkip();return}rideAdvance()});return RIDEC=c}
function rideDraw(){const c=RIDEC;if(!c)return;const on=state==='play'&&(RIDE||RIDEFADE>.003);if(!on){if(c.style.display!=='none')c.style.display='none';return}c.style.display='block';
  const dp=Math.max(1,devicePixelRatio||1),w=Math.round(VW*dp),h=Math.round(VH*dp);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
  if(RIDE){const R=RIDE,P_=TALK_PAL,V=VIEW,vx=Math.round((V.on?V.x:0)*dp),vy=Math.round((V.on?V.y:0)*dp),vs=Math.round((V.on?V.s:Math.min(VW,VH))*dp),vw=V.on?vs:w,vh=V.on?vs:h,B=rideBars(),th=Math.round(B.top*dp),bh=Math.round(B.bot*dp);
    g.fillStyle='#000';if(V.on){g.fillRect(0,0,w,vy);g.fillRect(0,vy+vh,w,h-vy-vh);g.fillRect(0,vy,vx,vh);g.fillRect(vx+vw,vy,w-vx-vw,vh)}
    g.fillRect(vx,vy,vw,th);g.fillRect(vx,vy+vh-bh,vw,bh);
    const ph=VW<700,U=Math.max(1,Math.round((ph?2:3)*dp)),PU=U,pad=4*U;
    {const lab=TALK.ui.skip+(ph?'':' ESC'),sw=(lab.length*6-1)*U,sx=vx+vw-pad-sw,sy=vy+Math.round((th-7*U)/2);tText(g,lab,sx,sy,U,P_.P);R.skipB=[(sx-pad)/dp,vy/dp,(sw+pad*2)/dp,th/dp]}
    const ln=rideLine();if(ln){const sp=RIDE_WHO[ln.who],y0=vy+vh-bh,pw=32*PU,fx=vx+pad+PU,fy=y0+Math.round((bh-pw)/2);g.fillStyle=P_.B;g.fillRect(vx,y0,vw,Math.max(1,Math.round(dp)));
      g.fillStyle=P_.P;g.fillRect(fx-PU,fy-PU,pw+2*PU,pw+2*PU);g.drawImage(faceCan(sp.face),0,0,32,32,fx,fy,pw,pw);
      const tx=fx+pw+PU+Math.round(pad*1.5),cols=Math.max(8,Math.floor((vx+vw-tx-pad)/(6*U)));tText(g,sp.name,tx,fy,U,P_.T);tWrap(ln.text.slice(0,Math.floor(R.tp)),cols).slice(0,3).forEach((l,i)=>tText(g,l,tx,fy+10*U*(i+1)+2*U,U,P_.w))}}
  if(RIDEFADE>.003){g.fillStyle=`rgba(0,0,0,${Math.min(1,RIDEFADE).toFixed(3)})`;g.fillRect(0,0,w,h)}}
// keys while it plays: Esc skips, anything else moves the talk on (M and L still mute and switch the look)
addEventListener('keydown',e=>{if(!RIDE||state!=='play')return;const k=e.key.toLowerCase();if(k==='m'||k==='l'||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;unlockAudio();
  if(k==='escape'){rideSkip();return}if(['shift','control','alt','meta','tab'].includes(k))return;rideAdvance()},true);
