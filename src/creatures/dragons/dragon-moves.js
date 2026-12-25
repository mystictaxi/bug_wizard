// A DRAGON'S MOVES, each on its own: any dragon can have any of them (its `moves` and `flight` lists, green-dragon.js), and a new one is one more drgMove here.
//   drgMove(name, {label, start: its first state, when(e, q): how much it suits now (0: not), guard: before all others, begin(e, q), show(D): the studio's loop
//                  [[state, s], ...], near: what it does the moment he is close to its head, big: a great attack, kept for after a few of the others, leg: a stretch of its flight, not picked on the ground, states})
//   a state: {tick(e, q): one frame of it (q: dragonUpdate), pose(e, D): how it stands, watch: its neck follows him, now: its head is where e.aim says at once,
//             air: up out of reach, spread: its wings lie open to blows, reach: its neck goes out e.str times as far, open: a blow to its face does double, swell(e, D): how big its shadow is, show(e, D, dt): for the studio}
//   Major attacks give warning (a state of their own before the blow); the bite and the tail are quick. Between the great ones (the arc of fire, the wings,
//   its flight) it goes through the others: bites, lunges, small blasts, claws.
const DRM={},DRS={};
function drgMove(name,M){DRM[name]=M;Object.assign(DRS,M.states)}
const DRG_DUST='#4a3a2a',DRG_OUT={neck:'daze',wing:'sweep',dead:1,ko:1},drgFlap=(e,D)=>({neck:'fly',wing:['up','open','down','open'][Math.floor(e.k*8)&3]});
// ---- between moves, and its entrance
Object.assign(DRS,{
  /* he is not there, or left alone: it wanders in its own ground */rest:{watch:1,tick(e,{D,dt,d,lost}){const v=wanStep(e,wanOf(e),dt);if(v)dragonStep(e,e.wa,D.V*.7*v,dt);if(!lost&&d<D.WAKE&&dragonSees(e)){e.open=[];dragonTo(e,'roar')}}},
  walk:{watch:1,tick(e,q){if(q.lost){q.to('rest');return}dragonDrift(e,q);if((e.cd<=0||e.k>q.D.SNARL&&dragonNearHead(e))&&dragonSees(e))dragonPick(e,q)}},
  rec:{watch:1,open:1,tick(e,q){if(e.k>=q.D.REC)q.to('walk')}},
  /* a wing frozen to the ground: out cold beside it (DRG_OUT: collapsed, eyes shut, tongue out, stars round its head), the wing to be broken, till it comes to and shakes the ice off */
  ice:{iced:1,still:1,spread:1,pose:()=>DRG_OUT,show(e){if(e.ice!==0)e.ice=1;e.aim=e.ice?-.5:.5},tick(e,q){e.aim=e.ice?-.5:.5/* its head falls to the other side */;if(e.k>=q.D.ICE)q.to('wake')}},
  /* its head frozen, the face to be beaten till it is stunned */
  numb:{iced:1,still:1,pose:()=>DRG_OUT,show(e){e.ice='face';e.aim=.2},tick(e,q){if(e.k>=q.D.ICE)q.to('wake')}},
  /* beaten senseless in the ice. The only time it takes real harm */
  stun:{iced:1,open:1,still:1,pose:()=>DRG_OUT,show(e){e.ice='face';e.aim=.2},tick(e,q){if(e.k>=q.D.STUN)q.to('wake')}},
  /* and up again: the ice flies off it, with a roar that throws him clear of it */
  wake:{iced:1,pose:e=>e.k<.5?{neck:'daze',wing:'sweep',dead:1}:{neck:'roar',wing:'up'},show(e){if(e.k>.5)e.ice=null},tick(e,q){if(e.k>.5)e.aim=clamp(q.dif,-1,1)*.5;if(!e.hit&&e.k>.5){e.hit=1;dragonShatter(e);sfx('roar');shake=Math.max(shake,.6);if(q.live&&q.d<q.D.GUST&&!P.gheld)dragonShove(q.toP,q.D.BLOW)}if(e.k>1.4){e.cd=.3;q.to('walk')}}},
  die:{pose:()=>({neck:'dead',dead:1}),tick(e,q){if(e.k>q.D.DIE+.7)e.gone=1}},
  /* a shadow gliding in to where it will land */come:{air:1,pose:drgFlap,tick(e,q){drgBeat(e);if(drgGo(e,e.tg[0],e.tg[1],q.D.COME/q.D.CT,q.dt)<.05&&e.k>=q.D.CT)q.to('lock')}},
  /* down, its neck along the ground, watching him; then up it comes */hush:{pose:()=>({neck:'low'}),tick(e,q){e.aim=clamp(q.dif,-1,1);if(e.k>=q.D.HUSH)q.next()}},
  roar:{pose:e=>({neck:'roar',wing:e.k<.3?'up':'open'}),tick(e,q){e.aim=clamp(q.dif,-1,1)*.5;if(!e.hit&&e.k>.3){e.hit=1;sfx('roar');shake=Math.max(shake,.5)}if(e.k>1.5){e.cd=Math.max(e.cd,.5);q.next()}}},
  /* the first thing it does on meeting him: one long roar, its head swung round the front of it from one side to the other. It ends its entrance (dragonCineTick), and the fight begins */
  bellow:{now:1,pose:(e,D)=>({neck:'roar',wing:e.k<.4?'up':'open',jaw:e.k>.5&&e.k<.5+D.BELLOW?1.6:.1}),show(e,D){const f=clamp((e.k-.5)/D.BELLOW,0,1),a=e.sd*D.BEL_A;e.aim=e.k<.5?-a*e.k/.5:e.k<.5+D.BELLOW?-a*Math.cos(f*Math.PI):a*Math.max(0,1-(e.k-.5-D.BELLOW)/.4)},
    tick(e,q){const{D}=q,on=e.k>=.5&&e.k<.5+D.BELLOW;this.show(e,D);if(!e.hit&&on){e.hit=1;sfx('roar');sfx('hgroan')}if(e.hit===1&&e.k>.5+D.BELLOW*.45){e.hit=2;sfx('roar')}if(on)shake=Math.max(shake,.35);if(e.k>=.9+D.BELLOW){e.cd=.1;q.next()}}},
  /* its first fire, short of him: a threat */spit:{now:1,pose:()=>({neck:'breath'}),tick(e,q){const D=q.D;e.aim=clamp(q.dif,-1,1)*.8+Math.sin(e.k*5)*.3;if(!e.hit){e.hit=1;sfx('roar')}if(e.k<.2)dragonEmber(e,q.dt);else if(e.k<D.SPIT)dragonFire(e,e.h+e.aim,2,q.dt,D.SPIT_R);else if(e.k>D.SPIT+.4){e.cd=.4;q.next()}}}});
// ---- in front of it
/* is he anywhere along its head? */
const drgJaw=(e,D,r=D.JAW)=>[2,12,22].some(f=>{const h=dragonHead(e,f);return Math.hypot(P.x-h[0],P.y-h[1])<r});
const drgShot=(e,D)=>{const h=dragonHead(e,24);sfx('whoosh');sfx('hchomp');foeBlast({x:h[0],y:h[1],z:h[2]/16,a:STUDIO?e.h+e.aim:Math.atan2(P.y-h[1],P.x-h[0]),D:3,R:D.SHOT_R,V:D.SHOT_V,wm:1.5,r0:3,dmg:D.SHOT,e})};
/* the neck, drawn back along the ground, strikes at him, wherever he has got to round the front of it, once or a few times over; after the last its head stays down a moment: the
   time to hit it in the face */
drgMove('bite',{near:1,label:'Bite',start:'bwind',when:(e,q)=>q.f<2.8&&q.d<q.D.REACH?3:0,begin(e){e.n=1+Math.floor(Math.random()*3)},show:D=>[['walk',.7],['bwind',D.BWIND],['bite',.8]],states:{
  bwind:{pose:()=>({neck:'wind',jaw:1.7}),tick(e,q){if(e.k<q.D.BWIND-.08){e.aim=dragonAim(e);e.near=dragonOff(e)[1]<62;e.str=dragonReach(e,e.near?'near':'far')}if(e.k>=q.D.BWIND){q.to('bite');sfx('whoosh')}}},
  bite:{open:1,reach:1,pose:e=>({neck:e.near?'near':'far',jaw:e.k<.13&&!e.hit?1.7:0}),tick(e,{D,d,f,live,toP,to,done}){if(e.k>.09&&!e.hit){/* anywhere along its head */if(live&&drgJaw(e,D)){/* the jaws clash shut on him and fling him off */e.hit=1;sfx('hchomp');sfx('crack');shake=Math.max(shake,.55);hitstop=Math.max(hitstop,.09);burst(P.x,P.y-.4,14,'#be3030',5);if(!hurtPlayer(D.BITE,e))dragonShove(toP,10)}if(e.k>.24){const h=dragonHead(e,14);e.hit=1;sfx('hchomp');shake=Math.max(shake,.3);burst(h[0],h[1],8,DRG_DUST,3)}}if(e.n>1&&e.k>=D.SNAP&&live&&f<2.8&&d<D.REACH){e.n--;to('bwind')}else if(e.k>=D.DOWN)done()}}}});
/* the whole of it springs at him, its neck out straight, from farther off than it can bite. The tell: it sinks back, its head drawn in along the ground */
drgMove('lunge',{label:'Lunge, head first',start:'crouch',when:(e,q)=>q.f<1.2&&q.d>q.D.REACH-1.5&&q.d<q.D.FAR?2:0,begin(){sfx('hgroan')},show:D=>[['walk',.6],['crouch',D.LWIND],['spring',D.LTIME],['sprawl',D.DOWN]],states:{
  crouch:{watch:1,pose:e=>({neck:'wind',jaw:e.k>.15?1.7:.3}),tick(e,q){if(e.k<.25)dragonStep(e,e.h+Math.PI,2,q.dt);if(e.k>=q.D.LWIND){e.la=e.h+clamp(q.dif,-1,1);e.aim=dragonAim(e);q.to('spring');sfx('roar');sfx('whoosh')}}},
  spring:{pose:e=>({neck:'far',jaw:e.hit?0:1.7}),tick(e,{D,dt,live,toP,to}){dragonStep(e,e.la,D.LV,dt);if(live&&!e.hit&&drgJaw(e,D,D.JAW*1.1)){e.hit=1;sfx('hchomp');sfx('crack');shake=Math.max(shake,.55);hitstop=Math.max(hitstop,.09);burst(P.x,P.y-.4,14,'#be3030',5);if(!hurtPlayer(D.LUNGE,e))dragonShove(toP,13)}if(e.k>=D.LTIME){const h=dragonHead(e,14);burst(h[0],h[1],10,DRG_DUST,4);sfx('hchomp');sfx('thud');shake=Math.max(shake,.4);to('sprawl')}}},
  /* its head on the ground where it ended up */sprawl:{open:1,pose:()=>({neck:'far',jaw:0}),tick(e,q){if(e.k>=q.D.DOWN)q.done()}}}});
/* small blasts of fire, one at a time, each at where he is. Its throat lights before each */
drgMove('shots',{label:'Small fire blasts',start:'hawk',when:(e,q)=>q.f<2.8&&q.d<q.D.FAR+3&&q.d>4*drgK(q.D)?2:0,begin(e){e.n=1+Math.floor(Math.random()*3)},show:D=>[['walk',.5],['hawk',D.HAWK],['shot',.3],['hawk',D.HAWK],['shot',.3]],states:{
  hawk:{watch:1,pose:()=>({neck:'wind'}),show(e,D,dt){dragonEmber(e,dt)},tick(e,q){dragonEmber(e,q.dt);if(e.k>=q.D.HAWK){e.aim=dragonAim(e);q.to('shot')}}},
  shot:{pose:()=>({neck:'prowl'}),show(e,D){if(e.k<.1)e.hit=0;else if(!e.hit){e.hit=1;drgShot(e,D)}},tick(e,q){if(!e.hit&&e.k>.1){e.hit=1;drgShot(e,q.D)}if(e.k>=.3){if(--e.n>0&&q.f<2.6)q.to('hawk');else q.done()}}}}});
/* fire swung round the front of it, a half circle from one side to the other. The tell: it rears, its head drawn round to the side it will start from, fire licking between its teeth */
drgMove('breath',{big:1,label:'Breathe fire',start:'pwind',when:(e,q)=>q.f<1.6&&q.d<q.D.FAR&&q.d>4*drgK(q.D)?1:0,begin(e){e.sd=Math.random()<.5?1:-1},show:D=>[['pwind',D.PWIND],['breath',D.BREATH],['walk',.7]],states:{
  pwind:{pose:()=>({neck:'breath',wing:'up'}),show(e,D,dt){e.aim=-e.sd*Math.PI/2;dragonEmber(e,dt)},tick(e,q){this.show(e,q.D,q.dt);if(!e.hit){e.hit=1;sfx('hgroan')}if(e.k>=q.D.PWIND){q.to('breath');sfx('roar')}}},
  breath:{now:1,pose:()=>({neck:'breath'}),show(e,D,dt){const w=e.aim=e.sd*(e.k/D.BREATH-.5)*Math.PI;dragonFire(e,e.h+w,99,dt)},tick(e,q){if(e.k<q.D.BREATH)this.show(e,q.D,q.dt);else q.done()}}}});
/* in under its chest: a front foot lifted on his side, then the slash */
drgMove('claw',{near:1,label:'Front claws',start:'cwind',when:(e,q)=>q.f<1.5&&q.d<q.D.CNEAR?2:0,begin(){sfx('hgroan')},show:D=>[['walk',.6],['cwind',D.CWIND],['claw',.32]],states:{
  cwind:{watch:1,pose:e=>({fr:e.sd>0?4:6}),tick(e,q){if(e.k>=q.D.CWIND){q.to('claw');sfx('whoosh')}}},
  claw:{pose:e=>({fr:e.sd>0?5:7}),tick(e,{D,live,toP,done}){if(!e.hit&&e.k>.03){const c=dragonOut(e,36,e.sd*8);if(live&&Math.hypot(P.x-c[0],P.y-c[1])<D.CLAW){e.hit=1;if(!hurtPlayer(D.SLASH,e))dragonShove(toP,9);sfx('thud')}else if(e.k>.14){e.hit=1;burst(c[0],c[1],6,DRG_DUST,3)}}if(e.k>=.32)done()}}}});
// ---- round the side of it, and behind
/* one small flap (the tell), the wings go up and hang there, then come down and sweep out to both sides: whoever is in their reach is thrown several tiles off, back toward the front of it.
   They are left lying open a while: the time to hurt them. A wing in ribbons no longer sweeps */
const drgSpan=(e,D,x,y)=>dragonWhole(e,y<0?0:1)&&Math.abs(y)<D.SPAN&&Math.abs(y)>.8*drgK(D)&&x>-D.WBACK&&x<D.WFORE;
drgMove('sweep',{label:'Wing sweep, then lying open',guard:1,start:'gwind',when:(e,q)=>(q.f>q.D.FRONT||Math.abs(q.y)>3.5*drgK(q.D))&&drgSpan(e,q.D,q.x+.4,q.y*.95)?1:0,begin(){sfx('hgroan')},show:D=>[['walk',.6],['gwind',D.GWIND],['gust',.2],['spread',D.SPREAD]],states:{
  gwind:{pose:(e,D)=>({wing:e.k<D.FLAP*.5?'open':e.k<D.FLAP?'down':'up'}),tick(e,q){if(e.k>q.D.FLAP*.5)dragonDust(e,q.dt);if(!e.hit&&e.k>=q.D.FLAP*.5){e.hit=1;sfx('whoosh')}if(e.k>=q.D.GWIND){q.to('gust');sfx('whoosh');for(let i=0;i<14;i++){const c=dragonOut(e,rnd(-34,20),(i&1?1:-1)*rnd(30,140));burst(c[0],c[1],3,DRG_DUST,5)}}}},
  gust:{spread:1,pose:()=>({wing:'sweep'}),tick(e,{D,live,x,y,to}){if(!e.hit&&live&&drgSpan(e,D,x,y)){/* always thrown clear, whatever he did about the harm: out over the edge of the wing he is nearer to, and on till he is off it (dragonThrow) */e.hit=1;hurtPlayer(D.WDMG,e);e.pA=x<-1.6*drgK(D)?e.h+Math.PI-(y>0?1:-1)*.5:e.h+(y>0?1:-1)*.5;e.push=3;e.pT=0;sfx('thud');shake=Math.max(shake,.4)}if(e.k>=.2)to('spread')}},
  spread:{spread:1,open:1,watch:1,pose:()=>({wing:'sweep'}),tick(e,q){if(e.k>=q.D.SPREAD)q.done()}}}});
drgMove('tail',{label:'Tail whip',guard:1,start:'twind',when:(e,q)=>q.f>1.75&&q.d<q.D.TAIL_R-.4&&!drgSpan(e,q.D,q.x+.4,q.y*.95)?1:0,show:D=>[['walk',.8],['twind',D.TWIND],['whip',D.WHIP+.1]],states:{
  twind:{pose:()=>({tail:'tw'}),tick(e,q){if(e.k>=q.D.TWIND){q.to('whip');sfx('whoosh')}}},
  whip:{pose:()=>({tail:'wh'}),tick(e,{D,live,d,dif,toP,done}){if(!e.hit&&e.k>.05&&live&&d<D.TAIL_R&&Math.cos(dif)<.25){e.hit=1;if(!hurtPlayer(D.WHIPD,e)){dragonShove(toP,14);sfx('thud')}shake=Math.max(shake,.45)}if(e.k>=D.WHIP+.1)done()}}}});
drgMove('bellow',{label:'Its long roar, on meeting you',when:()=>0,show:D=>[['walk',.5],['bellow',.9+D.BELLOW]],states:{}});
drgMove('torn',{label:'Its wings: whole, torn, more torn, ruined',when:()=>0,show:()=>[['spread',9.6]],states:{}});
drgMove('ice',{label:'A wing frozen, then shaken free',when:()=>0,show:D=>[['spread',.8],['ice',D.ICE],['wake',1.4]],states:{}});
drgMove('numb',{label:'Its head frozen, then stunned',when:()=>0,show:D=>[['walk',.6],['numb',D.ICE],['stun',2],['wake',1.4]],states:{}});
// ---- up in the air: only its shadow is left, and nothing of his reaches it. It flies the legs of its `flight`, one after another; the last is the stomp, always
const drgGo=(e,x,y,v,dt)=>{const a=Math.atan2(y-e.y,x-e.x),l=Math.hypot(x-e.x,y-e.y),m=Math.min(l,v*dt);e.x=clamp(e.x+Math.cos(a)*m,2,W-2);e.y=clamp(e.y+Math.sin(a)*m,2,H-2);return l},drgBank=(e,a,v,dt)=>{e.h+=clamp(angW(a-e.h),-v*dt,v*dt)},
  drgBeat=e=>{const b=Math.floor(e.k*2);if(b!==e.fb){e.fb=b;sfx('whoosh')}},/* where he will be by the time its fire gets to him, as far as LEAD of the way */drgLead=(e,D)=>{const l=Math.max(0,Math.hypot(P.x-e.x,P.y-e.y)-D.NOSE)/D.PASS*D.LEAD,s=P.stagger>0?0:l;return Math.atan2(P.y+P.vy*s-e.y,P.x+P.vx*s-e.x)},/* the side it comes in from: near where it is now, but one with room for all of its neck and the run up to him */drgInFrom=(e,D)=>{const a=Math.atan2(e.y-P.y,e.x-P.x)+rnd(-.8,.8),l=D.RUN+D.NOSE;let b=a,m=-99;for(let i=0;i<16;i++){const c=a+(i&1?1:-1)*Math.ceil(i/2)*Math.PI/8;let k=Math.hypot(clamp(P.x+Math.cos(c)*l,2,W-2)-P.x,clamp(P.y+Math.sin(c)*l,2,H-2)-P.y);/* and clear ground just before him, or trees would take the fire */for(let s=1;s<6;s++)if(isSolid(Math.floor(P.x+Math.cos(c)*s),Math.floor(P.y+Math.sin(c)*s)))k-=2.5;if(k>m+.5){m=k;b=c}}return b},drgLeg=(e,q)=>{const f=q.live&&q.D.flight[e.leg++]||'stomp',m=Array.isArray(f)?f[Math.floor(Math.random()*f.length)]:f/* one of these */;e.spr=m==='spray';q.to(DRM[m].start)};
/* it throws its wings up (the tell), beats them and is gone off the top of the screen */
drgMove('fly',{label:'Up in the air, its shadow, and down on him',when:()=>0,start:'lift',show:D=>[['lift',D.LIFT],['climb',D.CLIMB],['seek',2],['lock',D.LOCK],['slam',D.SLAM],['down',1.2],['hush',1.2]],states:{
  lift:{pose:(e,D)=>({wing:e.k<D.LIFT-.24?'up':'down'}),tick(e,{D,dt,live,d,toP,to}){dragonDust(e,dt);if(!e.hit){e.hit=1;sfx('roar');e.up=[e.x,e.y,e.h]}if(e.k>=D.LIFT){to('climb');sfx('whoosh');shake=Math.max(shake,.35);if(live&&d<D.GUST&&!P.gheld)dragonShove(toP,D.BLOW*.7);for(let i=0;i<14;i++){const a=i/14*6.283;burst(e.x+Math.cos(a)*2*drgK(D),e.y+Math.sin(a)*2*drgK(D),3,DRG_DUST,5)}}}},
  climb:{air:1,pose:drgFlap,show(e,D){e.z=DRG.HIGH*Math.min(1,e.k/D.CLIMB)**2},tick(e,q){drgBeat(e);this.show(e,q.D);if(e.k>=q.D.CLIMB){e.leg=0;drgLeg(e,q)}}}}});
/* a straight run over him, low enough that its head shows, breathing its fire down along the line and bending after him as he runs. The tell: the shadow stops and turns to line itself up as it swoops down */
const drgUp=(e,dt)=>{e.z=Math.min(DRG.HIGH,e.z+2.1*DRG.HIGH*dt)}/* back out of sight */,drgDive=(e,D)=>({...drgFlap(e,D),neck:'dive'});
drgMove('run',{label:'A run of fire from the air',leg:1,when:()=>0,start:'away',show:D=>[['line',D.LINE],['pass',1.4]],states:{
  away:{air:1,pose:drgFlap,tick(e,{D,dt,to}){drgBeat(e);drgUp(e,dt);if(!e.ln){e.ln=drgInFrom(e,D);e.wa2=0}/* the drawings it will come down in, one at a time */const w=e.wa2++;if(w%4===2&&w<12)drgBare(D,dragonView({...e,h:e.ln+Math.PI}).v,{fr:8,wing:['up','open','down'][w>>2],dead:0,tl:dragonTorn(e,0),tr:dragonTorn(e,1)});const x=P.x+Math.cos(e.ln)*(D.RUN+D.NOSE),y=P.y+Math.sin(e.ln)*(D.RUN+D.NOSE);drgBank(e,Math.atan2(y-e.y,x-e.x),5,dt);if(drgGo(e,x,y,D.GLIDE,dt)<.6||e.k>2.5)to('line')}},
  line:{air:1,pose:drgDive,show(e,D){const f=Math.min(1,e.k/D.LINE);e.z=DRG.HIGH+(D.SWOOP-DRG.HIGH)*f*(2-f)},tick(e,{D,dt,toP,to}){drgBeat(e);this.show(e,D);const a=drgLead(e,D);drgBank(e,a,7,dt);if(!e.hit){e.hit=1;sfx('roar')}if(e.k>=D.LINE){e.h=a;e.by=0;e.sn=0;to('pass')}}},
  pass:{air:1,pose:drgDive,show(e,D,dt){e.z=D.SWOOP;if(e.spr){drgSpray(e,D);return}const h=dragonHead(e,24);foeFlame({x:h[0],y:h[1],z:(h[2]+e.z)/16,a:e.h+Math.sin(e.k*23)*.16,D:2.6,R:D.FIRE_R,V:D.FIRE_V+D.PASS*.3,wm:D.FIRE_W*1.1,r0:2,dmg:D.SKY,e},dt)},tick(e,q){const{D,dt}=q,m=D.PASS*dt,a=drgLead(e,D);drgBeat(e);/* it bends after him as it comes, no quicker than CHASE, till it is over him; then it runs on straight */if(!e.by&&q.live){if(Math.cos(a-e.h)<.3)e.by=1;else drgBank(e,a,D.CHASE,dt)}e.x+=Math.cos(e.h)*m;e.y+=Math.sin(e.h)*m;const l=D.PASS*e.k,out=e.x<2||e.y<2||e.x>W-2||e.y>H-2;
    /* its fire comes down out of its mouth, wide, and runs on along the floor */if(l>.5&&l<D.RUN*2-1)this.show(e,D,dt);
    if(l>D.RUN*2+1||out){e.x=clamp(e.x,2,W-2);e.y=clamp(e.y,2,H-2);e.ln=null;drgLeg(e,q)}}}}});
/* the same run, but it spits fans of fireballs down at him instead of the one long flame: three times over, five in each, one of them right at him */
const drgSpray=(e,D)=>{const n=Math.floor(e.k/D.SPRAY_T);if(n<1||n>3||n===e.sn)return;e.sn=n;const h=dragonHead(e,24),d=clamp(Math.hypot(P.x-h[0],P.y-h[1]),3,9),a=STUDIO?e.h:Math.atan2(P.y-h[1],P.x-h[0]);sfx('whoosh');sfx('hchomp');for(let i=-2;i<=2;i++)foeBlast({x:h[0],y:h[1],z:(h[2]+e.z)/16,a:(Math.abs(angW(a-e.h))>1.2?e.h:a)+i*D.SPRAY_A,D:d,R:d+4,V:D.SHOT_V+D.PASS*.3,wm:1.5,r0:3,n:22,dmg:D.SHOT,e})};
drgMove('spray',{label:'A spray of fireballs from the air',leg:1,when:()=>0,start:'away',show:D=>[['line',D.LINE],['pass',1.4]],states:{}});
/* down on top of him. The tell: the shadow stops over the spot, swells and darkens. It lies winded a while after that */
drgMove('stomp',{label:'Down on him',leg:1,when:()=>0,start:'seek',show:D=>[['lock',D.LOCK],['slam',D.SLAM],['down',1.2]],states:{
  seek:{air:1,pose:drgFlap,tick(e,{D,dt,toP,live,to}){drgBeat(e);drgUp(e,dt);const S=e.tg=dragonSpot(e);drgBank(e,S[2],3,dt);const on=drgGo(e,S[0],S[1],D.SEEK,dt)<1;e.ov=on?(e.ov||0)+dt:0;if(e.ov>.35||e.k>4||!live){e.ov=0;to('lock')}}},
  lock:{air:1,pose:drgFlap,show(e){e.z=DRG.HIGH},swell:(e,D)=>.62+.38*Math.min(1,Math.floor(e.k/D.LOCK*5)/4),tick(e,q){drgBeat(e);drgGo(e,e.tg[0],e.tg[1],Math.max(9,Math.hypot(e.tg[0]-e.x,e.tg[1]-e.y)/Math.max(.05,q.D.LOCK*.7-e.k)),q.dt);drgBank(e,e.tg[2],7,q.dt)/* its shadow swings round to how it will land */;if(!e.hit){e.hit=1;sfx('hgroan')}if(e.k>=q.D.LOCK){[e.x,e.y,e.h]=e.tg;q.to('slam');sfx('whoosh')}}},
  slam:{air:1,pose:()=>({fr:0,neck:'fly',wing:'open'}),swell:()=>1,show(e,D){e.z=DRG.HIGH*(1-Math.min(1,e.k/D.SLAM)**2)},tick(e,{D,live,d,toP,to}){this.show(e,D);if(e.k<D.SLAM)return;e.z=0;e.air=e.high=0;to('down');e.cd=rnd(...D.REST);e.flT=rnd(...D.FLY);sfx('thud');sfx('crack');shake=Math.max(shake,.9);
    for(let i=0;i<20;i++){const a=i/20*6.283;burst(e.x+Math.cos(a)*2.6*drgK(D),e.y+Math.sin(a)*2.2*drgK(D),3,DRG_DUST,6)}if(!live||e.intro/* he stands clear of it, and cannot get away */)return;if((d<D.STOMP||dragonBody(e).some(c=>Math.hypot(P.x-c[0],P.y-c[1])<c[2]+.5))){if(!hurtPlayer(D.CRUSH,e))dragonShove(e.h,D.BLOW)/* out past its head, never under it */}else if(d<D.STOMP+2.5*drgK(D))dragonShove(toP,8)}},
  down:{open:1,pose:e=>({neck:'low',wing:e.k<.5?'open':'fold'}),tick(e,q){e.aim=0;if(e.k>=(e.open.length?.7:q.D.LAND))q.next()}}}});
