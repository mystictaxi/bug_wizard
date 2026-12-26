// A DRAGON'S MOVES, each on its own: any dragon can have any of them (its `moves` and `flight` lists, green-dragon.js), and a new one is one more drgMove here.
//   drgMove(name, {label, start: its first state, when(e, q): how much it suits now (0: not), guard: before all others, begin(e, q), show(D): the studio's loop
//                  [[state, s], ...], near: what it does the moment he is close to its head, head: its head alone does it, so it can while its wings hold it down, big: a great attack, kept for after a few of the others, leg: a stretch of its flight, not picked on the ground, states})
//   a state: {tick(e, q): one frame of it (q: dragonUpdate), pose(e, D): how it stands, watch: its neck follows him, now: its head is where e.aim says at once,
//             air: up out of reach, spread: its wings lie open to blows, reach: its neck goes out e.str times as far, open: a blow to its face does double, swell(e, D): how big its shadow is, show(e, D, dt): for the studio}
//   Major attacks give warning (a state of their own before the blow); the bite and the tail are quick. Between the great ones (the arc of fire, the wings,
//   its flight) it goes through the others: bites, lunges, small blasts, claws.
const DRM={},DRS={};
function drgMove(name,M){DRM[name]=M;Object.assign(DRS,M.states)}
/* its head flung from side to side, a held pose at a time */const drgThrash=(e,a)=>{e.aim=[-1,.7,-.5,1][Math.floor(e.k*3.5)&3]*a};
const DRG_DUST='#4a3a2a',DRG_OUT={neck:'daze',wing:'sweep',dead:1,ko:1},drgFlap=(e,D)=>({neck:'fly',wing:['up','open','down','open'][Math.floor(e.k*8)&3]});
// ---- between moves, and its entrance
Object.assign(DRS,{
  /* he is not there, or left alone: it wanders in its own ground */rest:{watch:1,tick(e,{D,dt,d,lost}){const v=wanStep(e,wanOf(e),dt);if(v)dragonStep(e,e.wa,D.V*.7*v,dt);if(!lost&&d<D.WAKE&&dragonSees(e)){e.open=[];dragonTo(e,'roar')}}},
  walk:{watch:1,tick(e,q){if(dragonOff2Air(e))return;if(q.lost){q.to('rest');return}if(e.gr>0){e.gr-=q.dt;return}dragonDrift(e,q);if((e.cd<=0||!(e.lay>0)&&e.k>q.D.SNARL&&dragonNearHead(e))&&dragonSees(e))dragonPick(e,q)}},
  rec:{watch:1,open:1,tick(e,q){if(e.k>=q.D.REC)q.to('walk')}},
  /* a wing frozen to the ground: the body is held by it till it shakes the ice off (dragonLie), its head is not */
  ice:{spread:1,watch:1,pose:()=>({wing:'sweep'}),show(e){if(e.ice!==0)e.ice=1;e.aim=.9},tick(e,q){dragonLie(e,q.D.ICE);q.to('howl')}},
  // how it takes what is done to it. It attacks nobody while it does: that is time won
  /* a wing has just frozen: it roars in pain, throwing its head up and about */
  howl:{now:1,pose:e=>({neck:Math.floor(e.k*3.5)&1?'roar':'breath',wing:'sweep',jaw:1.6}),show(e){if(e.ice!==0)e.ice=1;drgThrash(e,.8)},tick(e,q){if(!e.hit){e.hit=1;sfx('dhowl')}shake=Math.max(shake,.2);drgThrash(e,.8);if(e.k>=q.D.HOWL||!(e.lay>0)){e.cd=Math.max(.5,e.cd);q.to('walk')}}},
  /* a wing is broken: it recoils from the blow, what is left of its wings flung up, and thrashes */
  reel:{now:1,open:1,pose:e=>({neck:Math.floor(e.k*4)&1?'roar':'breath',wing:e.k<.12?'bump':e.k<.6?'rise':Math.floor(e.k*4)&1?'up':'open',jaw:1.7}),show(e){drgThrash(e,1.2)},tick(e,q){if(!e.hit){e.hit=1;sfx('dhowl')}if(e.k<.35)dragonStep(e,e.h+Math.PI,5,q.dt);else dragonDust(e,q.dt);shake=Math.max(shake,.25);drgThrash(e,1.2);if(e.k>=q.D.REEL){e.cd=.3;q.to('walk')}}},
  /* struck hard in the face: its head is knocked aside, and it gives ground */
  flinch:{now:1,open:1,pose:()=>({neck:'wind',jaw:1.3}),show(e){e.aim=.9},tick(e,q){if(!e.hit){e.hit=1;e.aim=clamp(e.aim+(e.aim>0?-1:1)*.8,-DRG_REACH,DRG_REACH)}if(e.k<.2)dragonStep(e,e.h+Math.PI,4,q.dt);if(e.k>=q.D.FLINCH){e.cd=Math.max(e.cd,.35);q.to('walk')}}},
  /* its head frozen: knocked senseless (DRG_OUT: collapsed, eyes shut, tongue out, stars round its head), its face there to be beaten, till it comes to */
  stun:{iced:1,open:1,still:1,pose:()=>DRG_OUT,show(e){e.ice='face';e.aim=.2},tick(e,q){if(e.k>=q.D.STUN)q.to('wake')}},
  /* and up again: the ice flies off it, with a roar that throws him clear of it */
  wake:{iced:1,pose:e=>e.k<.5?e.ice==='face'?{neck:'daze',wing:'sweep',dead:1}:{neck:'roar',wing:'sweep'}:{neck:'roar',wing:e.k<.64?'down':'up'},show(e){if(e.k>.5)e.ice=null},tick(e,q){if(e.k>.5)e.aim=clamp(q.dif,-1,1)*.5;if(!e.hit&&e.k>.5){e.hit=1;dragonShatter(e);sfx('droar');shake=Math.max(shake,.6);if(q.live&&q.d<q.D.GUST&&!P.gheld)dragonShove(q.toP,q.D.BLOW)}if(e.k>1.4){e.cd=.3;q.to('walk')}}},
  die:{pose:()=>({neck:'dead',dead:1}),tick(e,q){if(e.k>q.D.DIE+.7)e.gone=1}},
  /* a shadow gliding in to where it will land */come:{air:1,pose:drgFlap,tick(e,q){drgBeat(e);if(drgGo(e,e.tg[0],e.tg[1],q.D.COME/q.D.CT,q.dt)<.05&&e.k>=q.D.CT)q.to('lock')}},
  /* down, its neck along the ground, watching him; then up it comes */hush:{pose:()=>({neck:'low'}),tick(e,q){e.aim=clamp(q.dif,-1,1);if(e.k>=q.D.HUSH)q.next()}},
  roar:{pose:e=>({neck:'roar',wing:e.k<.3?'up':'open'}),tick(e,q){e.aim=clamp(q.dif,-1,1)*.5;if(!e.hit&&e.k>.3){e.hit=1;sfx('droar');shake=Math.max(shake,.5)}if(e.k>1.5){e.cd=Math.max(e.cd,.5);q.next()}}},
  /* the first thing it does on meeting him: one long roar, its head swung round the front of it from one side to the other. It ends its entrance (dragonCineTick), and the fight begins */
  bellow:{now:1,pose:(e,D)=>({neck:'roar',wing:e.k<.4?'up':'open',jaw:e.k>.5&&e.k<.5+D.BELLOW?1.6:.1}),show(e,D){const f=clamp((e.k-.5)/D.BELLOW,0,1),a=e.sd*D.BEL_A;e.aim=e.k<.5?-a*e.k/.5:e.k<.5+D.BELLOW?-a*Math.cos(f*Math.PI):a*Math.max(0,1-(e.k-.5-D.BELLOW)/.4)},
    tick(e,q){const{D}=q,on=e.k>=.5&&e.k<.5+D.BELLOW;this.show(e,D);if(!e.hit&&on){e.hit=1;sfx('droar')}if(e.hit===1&&e.k>.5+D.BELLOW*.45){e.hit=2;sfx('droar')}if(on)shake=Math.max(shake,.35);if(e.k>=.9+D.BELLOW){e.cd=.1;q.next()}}},
  /* its first fire, short of him: a threat */spit:{now:1,pose:()=>({neck:'breath'}),tick(e,q){const D=q.D;e.aim=clamp(q.dif,-1,1)*.8+Math.sin(e.k*5)*.3;if(!e.hit){e.hit=1;sfx('dsnarl')}if(e.k<.2)dragonEmber(e,q.dt);else if(e.k<D.SPIT)dragonFire(e,e.h+e.aim,2,q.dt,D.SPIT_R);else if(e.k>D.SPIT+.4){e.cd=.4;q.next()}}}});
// ---- in front of it
/* is he anywhere along its head? */
const drgJaw=(e,D,r=D.JAW)=>[2,12,22].some(f=>{const h=dragonHead(e,f);return Math.hypot(P.x-h[0],P.y-h[1])<r});
const drgShot=(e,D)=>{const h=dragonHead(e,24);sfx('whoosh');sfx('dshot');foeBlast({x:h[0],y:h[1],z:h[2]/16,a:STUDIO?e.h+e.aim:Math.atan2(P.y-h[1],P.x-h[0]),D:3,R:D.SHOT_R,V:D.SHOT_V,wm:1.5,r0:3,dmg:D.SHOT,e})};
/* the neck, drawn back along the ground, strikes at him, wherever he has got to round the front of it, once or a few times over; after the last its head stays down a moment: the
   time to hit it in the face */
drgMove('bite',{head:1,near:1,label:'Bite',start:'bwind',when:(e,q)=>q.f<DRG_SIDE&&q.d<q.D.REACH?3:0,begin(e){e.n=e.lay>0?1:1+Math.floor(Math.random()*3)},show:D=>[['walk',.7],['bwind',D.BWIND],['bite',.8]],states:{
  bwind:{pose:()=>({neck:'wind',jaw:1.7}),tick(e,q){if(e.k<q.D.BWIND-.08){e.aim=dragonAim(e);e.near=dragonOff(e)[1]<62;e.str=dragonReach(e,e.near?'near':'far')}if(e.k>=q.D.BWIND){q.to('bite');sfx('whoosh')}}},
  bite:{open:1,reach:1,pose:e=>({neck:e.near?'near':'far',jaw:e.k<.13&&!e.hit?1.7:0}),tick(e,{D,d,f,live,toP,to,done}){if(e.k>.09&&!e.hit){/* anywhere along its head */if(live&&drgJaw(e,D)){/* the jaws clash shut on him and fling him off */e.hit=1;sfx('hchomp');sfx('crack');shake=Math.max(shake,.55);hitstop=Math.max(hitstop,.09);burst(P.x,P.y-.4,14,'#be3030',5);if(!hurtPlayer(D.BITE,e))dragonShove(toP,10)}if(e.k>.24){const h=dragonHead(e,14);e.hit=1;sfx('hchomp');shake=Math.max(shake,.3);burst(h[0],h[1],8,DRG_DUST,3)}}if(e.n>1&&e.k>=D.SNAP&&live&&f<DRG_SIDE&&d<D.REACH){e.n--;to('bwind')}else if(e.k>=D.DOWN)done()}}}});
/* the whole of it springs at him, its neck out straight, from farther off than it can bite. The tell: it sinks back, its head drawn in along the ground */
drgMove('lunge',{label:'Lunge, head first',start:'crouch',when:(e,q)=>q.f<1.2&&q.d>q.D.REACH-1.5&&q.d<q.D.FAR?2:0,begin(){sfx('hgroan')},show:D=>[['walk',.6],['crouch',D.LWIND],['spring',D.LTIME],['sprawl',D.DOWN]],states:{
  crouch:{watch:1,pose:e=>({neck:'wind',jaw:e.k>.15?1.7:.3}),tick(e,q){if(e.k<.25)dragonStep(e,e.h+Math.PI,2,q.dt);if(e.k>=q.D.LWIND){e.la=e.h+clamp(q.dif,-1,1);e.aim=dragonAim(e);q.to('spring');sfx('dsnarl');sfx('whoosh')}}},
  spring:{pose:e=>({neck:'far',jaw:e.hit?0:1.7}),tick(e,{D,dt,live,toP,to}){dragonStep(e,e.la,D.LV,dt);if(live&&!e.hit&&drgJaw(e,D,D.JAW*1.1)){e.hit=1;sfx('hchomp');sfx('crack');shake=Math.max(shake,.55);hitstop=Math.max(hitstop,.09);burst(P.x,P.y-.4,14,'#be3030',5);if(!hurtPlayer(D.LUNGE,e))dragonShove(toP,13)}if(e.k>=D.LTIME){const h=dragonHead(e,14);burst(h[0],h[1],10,DRG_DUST,4);sfx('hchomp');sfx('thud');shake=Math.max(shake,.4);to('sprawl')}}},
  /* its head on the ground where it ended up */sprawl:{open:1,pose:()=>({neck:'far',jaw:0}),tick(e,q){if(e.k>=q.D.DOWN)q.done()}}}});
/* small blasts of fire, one at a time, each at where he is. Its throat lights before each */
drgMove('shots',{head:1,label:'Small fire blasts',start:'hawk',when:(e,q)=>q.f<DRG_SIDE&&q.d<q.D.FAR+3&&q.d>4*drgK(q.D)?2:0,begin(e){e.n=e.lay>0||e.first?1:1+Math.floor(Math.random()*3)},show:D=>[['walk',.5],['hawk',D.HAWK],['shot',.3],['hawk',D.HAWK],['shot',.3]],states:{
  hawk:{watch:1,pose:()=>({neck:'wind'}),show(e,D,dt){dragonEmber(e,dt)},tick(e,q){dragonEmber(e,q.dt);if(e.k>=q.D.HAWK*(e.first?3:1)){e.first=0;e.aim=dragonAim(e);q.to('shot')}}},
  shot:{pose:()=>({neck:'spit'}),show(e,D){if(e.k<.1)e.hit=0;else if(!e.hit){e.hit=1;drgShot(e,D)}},tick(e,q){if(!e.hit&&e.k>.1){e.hit=1;drgShot(e,q.D)}if(e.k>=.3){if(--e.n>0&&q.f<DRG_SIDE)q.to('hawk');else q.done()}}}}});
/* fire swung round the front of it, a half circle from one side to the other. The tell: it rears, its head drawn round to the side it will start from, fire licking between its teeth */
drgMove('breath',{big:1,label:'Breathe fire',start:'pwind',when:(e,q)=>q.f<1.6&&q.d<q.D.FAR&&q.d>4*drgK(q.D)?1:0,begin(e){e.sd=Math.random()<.5?1:-1},show:D=>[['pwind',D.PWIND],['breath',D.BREATH],['walk',.7]],states:{
  pwind:{pose:()=>({neck:'breath',wing:'up'}),show(e,D,dt){e.aim=-e.sd*Math.PI/2;dragonEmber(e,dt)},tick(e,q){this.show(e,q.D,q.dt);if(!e.hit){e.hit=1;sfx('hgroan')}if(e.k>=q.D.PWIND){q.to('breath');sfx('dsnarl')}}},
  breath:{now:1,pose:()=>({neck:'breath'}),show(e,D,dt){const w=e.aim=e.sd*(e.k/D.BREATH-.5)*Math.PI;dragonFire(e,e.h+w,99,dt)},tick(e,q){if(e.k<q.D.BREATH)this.show(e,q.D,q.dt);else q.done()}}}});
/* in under its chest: a front foot lifted on his side, then the slash */
drgMove('claw',{near:1,label:'Front claws',start:'cwind',when:(e,q)=>q.f<1.5&&q.d<q.D.CNEAR?2:0,begin(){sfx('hgroan')},show:D=>[['walk',.6],['cwind',D.CWIND],['claw',.32]],states:{
  cwind:{watch:1,pose:e=>({fr:e.sd>0?4:6}),tick(e,q){if(e.k>=q.D.CWIND){q.to('claw');sfx('whoosh')}}},
  claw:{pose:e=>({fr:e.sd>0?5:7}),tick(e,{D,live,toP,done}){if(!e.hit&&e.k>.03){const c=dragonOut(e,36,e.sd*8);if(live&&Math.hypot(P.x-c[0],P.y-c[1])<D.CLAW){e.hit=1;if(!hurtPlayer(D.SLASH,e))dragonShove(toP,9);sfx('thud')}else if(e.k>.14){e.hit=1;burst(c[0],c[1],6,DRG_DUST,3)}}if(e.k>=.32)done()}}}});
// ---- round the side of it, and behind
/* one small flap (the tell), then it rears and heaves its wings up and back; they come over and down with all its weight and strike the ground on both sides, dust rolling out from under them: whoever
   is in their reach is thrown several tiles off, back toward the front of it, and whoever is just clear of them is blown back. They are left lying open a while: the time to hurt them. A wing in ribbons no longer sweeps */
/* its wings strike the ground: dust all along both of them, and rolling out from their edges after it (n: how far it has got) */
const drgSlam=(e,D)=>{sfx('thud');sfx('crack');for(const s of[-1,1])if(dragonWhole(e,s<0?0:1))for(const[x,y]of DRG_SPREAD){const c=dragonOut(e,x,y*s);burst(c[0],c[1],4,'#7c6a4a',5)}drgRoll(e,D,0)},
  DRG_RIM=[[42,44],[46,78],[44,112],[38,146],[8,166],[-22,152],[-46,140],[-72,112],[-90,84]],drgRoll=(e,D,n)=>{for(const s of[-1,1])if(dragonWhole(e,s<0?0:1))for(const[x,y]of DRG_RIM){const f=1+n*.09,c=dragonOut(e,x*f,y*s*f);if(!isSolid(Math.floor(c[0]),Math.floor(c[1])))burst(c[0],c[1],n?4:7,n<3?'#7c6a4a':DRG_DUST,5-n*.7)}};
const drgSpan=(e,D,x,y)=>dragonWhole(e,y<0?0:1)&&Math.abs(y)<D.SPAN&&Math.abs(y)>.8*drgK(D)&&x>-D.WBACK&&x<D.WFORE;
drgMove('sweep',{label:'Wing sweep, then lying open',guard:1,start:'gwind',when:(e,q)=>(q.f>q.D.FRONT||Math.abs(q.y)>3.5*drgK(q.D))&&drgSpan(e,q.D,q.x+.4,q.y*.95)?1:0,begin(){sfx('hgroan')},show:D=>[['walk',.6],['gwind',D.GWIND],['gust',D.WFALL+.36],['spread',D.SPREAD]],states:{
  gwind:{pose:(e,D)=>e.k<D.FLAP?{wing:e.k<D.FLAP*.5?'open':'down'}:e.k<D.GWIND-D.HEAVE?{wing:'up'}:{wing:'rise',neck:'roar'},tick(e,q){const{D}=q,up=e.k>=D.GWIND-D.HEAVE;if(e.k>D.FLAP*.5)dragonDust(e,q.dt);if(!e.hit&&e.k>=D.FLAP*.5){e.hit=1;sfx('dflap')}if(e.hit===1&&up){e.hit=2;sfx('dsnarl')}if(up)e.aim=clamp(q.dif,-1,1)*.4;if(e.k>=D.GWIND){q.to('gust');e.sl=0;sfx('whoosh')}}},
  gust:{spread:1,quick:1,pose:(e,D)=>({neck:'low',wing:e.k<D.WFALL?'smear':e.k>D.WFALL+.2&&e.k<D.WFALL+.3?'bump':'sweep'/* few drawings, each held: struck, and still, then jarred up once */}),show(e,D){if(e.hit!==3&&e.k>=D.WFALL&&e.k<D.WFALL+.1){e.hit=3;drgSlam(e,D)}if(e.k<D.WFALL)e.hit=0},
    tick(e,{D,live,x,y,d,toP,to}){const u=e.k-D.WFALL;if(u<0)return;if(!e.sl){e.sl=1;e.sw=0;drgSlam(e,D);shake=Math.max(shake,.8);hitstop=Math.max(hitstop,.12);
        if(live&&!drgSpan(e,D,x,y)&&!P.gheld&&Math.abs(y)<D.SPAN+D.WWIND&&x>-D.WBACK-D.WWIND&&x<D.WFORE+D.WWIND)dragonShove(toP,8)/* the wind of it */}
      if(e.hit!==3&&live&&drgSpan(e,D,x,y)){/* always thrown clear, whatever he did about the harm: out over the edge of the wing he is nearer to, and on till he is off it (dragonThrow) */e.hit=3;hurtPlayer(D.WDMG,e);e.pA=x<-1.6*drgK(D)?e.h+Math.PI-(y>0?1:-1)*.5:e.h+(y>0?1:-1)*.5;e.push=3;e.pT=0;sfx('thud')}
      if(u>.07*(e.sw+1)&&e.sw<4)drgRoll(e,D,++e.sw);if(u>=.36){e.sl=0;to('spread')}}},
  spread:{spread:1,open:1,watch:1,pose:()=>({wing:'sweep'}),tick(e,q){if(e.loop&&dragonFlies(e)){dragonLie(e,q.D.WINDOW);e.pk=0;q.to('taunt')}else dragonLie(e,q.D.SPREAD)}},
  /* come down out of the air, its wings on the ground, it roars at him and swings its open jaws from side to side: come on, then. That is the time to get at a wing. It goes for him with its head as soon as he touches it (e.pk) or comes near its jaws, and is off again when its wings come up */
  taunt:{spread:1,open:1,pose:e=>e.k<1.2?{neck:'roar',jaw:e.k>.15?1.6:.3}:{neck:e.k%1.4<.7?'prowl':'roar',jaw:Math.floor(e.k*4)&1?1.2:.2},tick(e,q){if(!e.hit&&e.k>.15){e.hit=1;sfx('droar');shake=Math.max(shake,.4)}e.aim=clamp(q.dif,-1,1)*.5+Math.sin(e.k*3)*.5;if(!(e.lay>0)||e.k>.4&&(e.pk||dragonNearHead(e))){e.cd=rnd(...q.D.HELD);q.to('walk')}}}}});
drgMove('tail',{label:'Tail whip',guard:1,start:'twind',when:(e,q)=>q.f>1.75&&q.d<q.D.TAIL_R-.4&&!drgSpan(e,q.D,q.x+.4,q.y*.95)?1:0,show:D=>[['walk',.8],['twind',D.TWIND],['whip',D.WHIP+.1]],states:{
  twind:{pose:()=>({tail:'tw'}),tick(e,q){if(e.k>=q.D.TWIND){q.to('whip');sfx('whoosh')}}},
  whip:{pose:()=>({tail:'wh'}),tick(e,{D,live,d,dif,toP,done}){if(!e.hit&&e.k>.05&&live&&d<D.TAIL_R&&Math.cos(dif)<.25){e.hit=1;if(!hurtPlayer(D.WHIPD,e)){dragonShove(toP,14);sfx('thud')}shake=Math.max(shake,.45)}if(e.k>=D.WHIP+.1)done()}}}});
drgMove('bellow',{label:'Its long roar, on meeting you',when:()=>0,show:D=>[['walk',.5],['bellow',.9+D.BELLOW]],states:{}});
drgMove('howl',{label:'Roaring as a wing freezes',when:()=>0,show:D=>[['spread',.6],['howl',D.HOWL]],states:{}});
drgMove('reel',{label:'Reeling as a wing breaks',when:()=>0,show:D=>[['walk',.5],['reel',D.REEL]],states:{}});
drgMove('flinch',{label:'Struck in the face',when:()=>0,show:D=>[['walk',.7],['flinch',D.FLINCH]],states:{}});
drgMove('torn',{label:'Its wings: whole, torn, more torn, ruined',when:()=>0,show:()=>[['spread',9.6]],states:{}});
drgMove('ice',{label:'A wing frozen, then shaken free',when:()=>0,show:D=>[['spread',.8],['ice',D.ICE],['wake',1.4]],states:{}});
drgMove('stun',{label:'Its head frozen: stunned',when:()=>0,show:D=>[['walk',.6],['stun',D.STUN],['wake',1.4]],states:{}});
// ---- up in the air: only its shadow is left, and nothing of his reaches it. It does a few of the things in its `flight` (dragon-air.js), and then comes down: the stomp, always
/* up in the air it may go this far off the north of a map: it comes at him from there wherever he stands */const DRG_OFF=-18;
/* flying into the camera: UP seconds growing to K times its size, its head rising to AT tiles south of him on the screen; then BY seconds going over, to MAX times, FAR tiles on */const DRG_ZOOM={UP:.6,K:4.5,AT:1.5,BY:.4,MAX:7,FAR:150};
/* how it goes round after a run. R: how wide it circles, V: how many times its glide */const DRG_AWAY={R:11,V:1.1};
const drgGo=(e,x,y,v,dt)=>{const a=Math.atan2(y-e.y,x-e.x),l=Math.hypot(x-e.x,y-e.y),m=Math.min(l,v*dt);e.x=clamp(e.x+Math.cos(a)*m,2,W-2);e.y=clamp(e.y+Math.sin(a)*m,DRG_OFF,H-2);return l},drgBank=(e,a,v,dt)=>{e.h+=clamp(angW(a-e.h),-v*dt,v*dt)},
  drgBeat=e=>{const b=Math.floor(e.k*2+.5)/* as they come down (drgFlap) */;if(b!==e.fb){e.fb=b;if(b)sfx('dflap')}},drgLeg=(e,q)=>{const m=e.drill||q.live&&e.plan&&e.plan.shift()||'stomp';if(m!=='stomp')e.pt=m;e.vn=-1;q.to(DRM[m].start)}/* on to the next of what it is to do up there (dragon-air.js), or down */;
/* it throws its wings up (the tell), and with one great beat of them it is gone off the top of the screen */
drgMove('fly',{label:'Up in the air, its shadow, and down on him',when:()=>0,start:'lift',show:D=>[['lift',D.LIFT],['climb',D.CLIMB],['seek',2],['lock',D.LOCK],['sink',DRG_SINK.T*D.BEATS_L],['slam',D.SLAM],['down',1.2],['hush',1.2]],states:{
  lift:{pose:()=>({wing:'up'}),tick(e,{D,dt,live,d,toP,to}){dragonDust(e,dt);if(!e.hit){e.hit=1;sfx('droar');e.up=[e.x,e.y,e.h];e.loop=1}if(e.k>=D.LIFT){to('climb');sfx('dflap');shake=Math.max(shake,.35);if(live&&d<D.GUST&&!P.gheld)dragonShove(toP,D.BLOW*.7);for(let i=0;i<14;i++){const a=i/14*6.283;burst(e.x+Math.cos(a)*2*drgK(D),e.y+Math.sin(a)*2*drgK(D),3,DRG_DUST,5)}}}},
  climb:{air:1,pose:(e,D)=>({neck:'fly',wing:e.k<D.CLIMB*.6?'down':'open'}),show(e,D){const f=Math.min(1,e.k/D.CLIMB);e.z=DRG.HIGH*f*(.5+.5*f)/* thrown up by it, from the first moment */},tick(e,q){this.show(e,q.D);if(e.k>=q.D.CLIMB){const D=q.D,L=D.flight.slice();e.lv=dragonBroke(e)?1:0;e.plan=[];for(let n=D.LEGS;n>0;n--){if(!L.length)L.push(...D.flight);let i=Math.floor(Math.random()*L.length);if(!e.plan.length&&L[i]===e.pt&&L.length>1)i=(i+1)%L.length/* not the one it ended on last time */;e.plan.push(L.splice(i,1)[0])}drgLeg(e,q)}}}}});
/* a straight run over him, low enough that its head shows, breathing its fire down along the line, dead straight from north to south. The tell: the shadow stops and lines itself up with him as it swoops down */
const drgUp=(e,dt)=>{e.z=Math.min(DRG.HIGH,e.z+2.1*DRG.HIGH*dt)}/* back out of sight */,drgDive=(e,D)=>({...drgFlap(e,D),neck:'dive'});
drgMove('run',{label:'Strafe',leg:1,when:()=>0,start:'away',show:D=>[['line',D.LINE],['pass',1.4]],states:{
  away:{air:1,pose:drgFlap,tick(e,{D,dt,to}){drgBeat(e);drgUp(e,dt);if(!e.ln){e.ln=-DRG_S;e.wa2=0}/* the drawings it will come down in, one at a time */const w=e.wa2++;if(w%4===2&&w<12)drgBare(D,dragonView({...e,h:e.ln+Math.PI}).v,{fr:8,wing:['up','open','down'][w>>2],dead:0,tl:dragonTorn(e,0),tr:dragonTorn(e,1)});const x=P.x+Math.cos(e.ln)*(D.RUN+D.NOSE),y=P.y+Math.sin(e.ln)*(D.RUN+D.NOSE);drgBank(e,Math.atan2(y-e.y,x-e.x),5,dt);if(drgGo(e,x,y,D.GLIDE,dt)<.6||e.k>2.5)to('line')}},
  line:{air:1,look:1,pose:drgDive,show(e,D){const f=Math.min(1,e.k/D.LINE);e.z=DRG.HIGH+(D.SWOOP-DRG.HIGH)*f*(2-f)},tick(e,{D,dt,toP,to}){drgBeat(e);this.show(e,D);/* lined up over where he is, until it goes */drgBank(e,DRG_S,7,dt);e.x+=clamp(clamp(P.x,3,W-3)-e.x,-D.GLIDE*dt,D.GLIDE*dt);if(!e.hit){e.hit=1;sfx('dlong')}if(e.k>=D.LINE){e.h=DRG_S;to('pass')}}},
  pass:{air:1,look:1,pose:drgDive,show(e,D,dt){e.z=D.SWOOP;const h=dragonHead(e,24);foeFlame({x:h[0],y:h[1],z:(h[2]+e.z)/16,a:e.h+Math.sin(e.k*23)*.16,D:2.6,R:D.FIRE_R,V:D.FIRE_V+D.PASS*.3,wm:D.FIRE_W*1.1,r0:2,dmg:D.SKY,e},dt)},tick(e,q){const{D,dt}=q,m=D.PASS*dt;drgBeat(e);/* A STRAFE IS A STRAIGHT LINE, from the north to the south: it never bends after him */e.y+=m;const l=D.PASS*e.k,out=e.y>H-2;
    /* its fire comes down out of its mouth, wide, and runs on along the floor */if(l>.5&&l<D.RUN*2-1&&!out)this.show(e,D,dt);
    /* its fire is spent: up it comes */if(l>=D.RUN*2-1||out)q.to('soar')}},
  /* and it flies up INTO THE CAMERA, as the old consoles did it: one flat picture scaled up, its pixels growing with it (e.zm, dragonZoom), so a plain sprite can do it as well. First its head comes up at us, jaws wide, till it fills the view; then all the rest of it goes over us, off the south edge. It does him no harm */
  soar:{air:1,look:1,pose:e=>({neck:'hurl',wing:e.k<.12?'up':e.k<.2?'smear':e.k<.45?'down':'open'}),tick(e,q){const{D,dt}=q,Z=DRG_ZOOM,a=Math.min(1,e.k/Z.UP),b=clamp((e.k-Z.UP)/Z.BY,0,1);
    if(!e.hit){e.hit=1;sfx('dflap');e.z0=e.y+dragonFore(e)-P.y}if(b>0&&e.hit<2){e.hit=2;sfx('dflap')}if(b>0)shake=Math.max(shake,.35);
    e.y+=D.PASS*dt;e.zm=1/(1-a*(1-1/Z.K))+b*(Z.MAX-Z.K);e.za=e.z0+(Z.AT-e.z0)*a*(2-a)+b*b*Z.FAR;
    if(b===1){e.zm=1;e.ln=null;e.z=DRG.HIGH;q.to('round')}}},
  /* then it circles back round him to the north, wide, high up: its shadow goes by at one side. Nothing of it does him any harm */
  round:{air:1,pose:drgFlap,tick(e,q){const{D,dt}=q,A=DRG_AWAY;drgBeat(e);if(!e.hit){e.hit=1;e.ra=[Math.atan2(e.y-P.y,e.x-P.x),Math.hypot(e.x-P.x,e.y-P.y),Math.abs(e.x-P.x)<1?Math.random()<.5?1:-1:e.x<P.x?1:-1]}const r=e.ra,s=r[2];r[1]+=(A.R-r[1])*Math.min(1,dt*1.5);r[0]+=s*D.GLIDE*A.V/A.R*dt;
    e.x=P.x+Math.cos(r[0])*r[1];e.y=Math.max(DRG_OFF,P.y+Math.sin(r[0])*r[1]);drgBank(e,r[0]+s*Math.PI/2,4,dt);if(Math.sin(r[0])<-.95||e.k>5)drgLeg(e,q)}}}});
/* how it comes down: T s a beat; from TOP to LOW art px up. at: how far through that beat's drop it is at the start of each of the six drawings */
const DRG_SINK={T:.8,TOP:150,LOW:26,W:['up','up','smear','down','down','open'],at:[0,.3,.85,1.08,1.04,1,1]},drgBeats=e=>e.D.BEATS_L+(e.intro?e.D.BEATS_I:0),
  /* [the drawing, how high, how many beats are still to come after this one, is it the last drawing of all] */drgSink=e=>{const S=DRG_SINK,n=drgBeats(e),b=Math.min(n-1,Math.floor(e.k/S.T)),f=clamp(e.k/S.T-b,0,.999)*6,i=Math.floor(f),d=S.at[i]+(S.at[i+1]-S.at[i])*(f-i),u=clamp(1-(b+d)/n,0,1);return[S.W[i],S.LOW+(S.TOP-S.LOW)*u+(DRG.HIGH-S.TOP)*Math.max(0,1-e.k/.3)**2,n-1-b,b===n-1&&i===5]};
/* down on top of him. The tell: the shadow stops over the spot, swells and darkens. It lies winded a while after that */
drgMove('stomp',{label:'Down on him',leg:1,when:()=>0,start:'seek',show:D=>[['lock',D.LOCK],['sink',DRG_SINK.T*D.BEATS_L],['slam',D.SLAM],['down',1.2]],states:{
  seek:{air:1,pose:drgFlap,tick(e,{D,dt,toP,live,to}){drgBeat(e);drgUp(e,dt);const S=e.tg=dragonSpot(e);drgBank(e,S[2],3,dt);const on=drgGo(e,S[0],S[1],D.SEEK,dt)<1;e.ov=on?(e.ov||0)+dt:0;if(e.ov>.35||e.k>4||!live){e.ov=0;to('lock')}}},
  lock:{air:1,pose:drgFlap,show(e){e.z=DRG.HIGH},swell:(e,D)=>.62+.38*Math.min(1,Math.floor(e.k/D.LOCK*5)/4),tick(e,q){drgBeat(e);drgGo(e,e.tg[0],e.tg[1],Math.max(9,Math.hypot(e.tg[0]-e.x,e.tg[1]-e.y)/Math.max(.05,q.D.LOCK*.7-e.k)),q.dt);drgBank(e,e.tg[2],7,q.dt)/* its shadow swings round to how it will land */;if(!e.hit){e.hit=1;sfx('hgroan')}if(e.k>=q.D.LOCK){[e.x,e.y,e.h]=e.tg;q.to('sink')}}},
  /* and it flaps its way down: a few great beats of its wings (more of them in its entrance), sinking as they go up and all but stopped by each stroke, dust thrown out from under them; and the last bit it drops */
  sink:{air:1,look:1,pose:e=>({wing:drgSink(e)[0],neck:'hang',fr:drgSink(e)[3]?0:8/* its legs stay tucked up till the very last drawing before it drops */}),swell:(e,D)=>.8+.2*Math.min(1,e.k/(DRG_SINK.T*D.BEATS_L)),show(e,D){e.z=drgSink(e)[1]},tick(e,q){const w=drgSink(e);this.show(e,q.D);e.aim=0;if(w[0]==='smear'&&e.hit!==w[2]+9){e.hit=w[2]+9;sfx('dflap');if(e.z<150){shake=Math.max(shake,.12);for(let i=0;i<14;i++){const a=i/14*6.283;burst(e.x+Math.cos(a)*3*drgK(q.D),e.y+Math.sin(a)*2.4*drgK(q.D),2,DRG_DUST,5)}}}if(e.k>=DRG_SINK.T*drgBeats(e)){q.to('slam');sfx('whoosh')}}},
  slam:{air:1,look:1,pose:()=>({fr:0,neck:'hang',wing:'open'}),swell:()=>1,show(e,D){e.z=DRG_SINK.LOW*(1-Math.min(1,e.k/D.SLAM)**2)},tick(e,{D,live,d,toP,to}){this.show(e,D);if(e.k<D.SLAM)return;e.z=0;e.air=e.high=0;to('down');e.cd=rnd(...D.REST);sfx('thud');sfx('crack');sfx('dland')/* only here: the crash of it coming down */;shake=Math.max(shake,.9);
    for(let i=0;i<20;i++){const a=i/20*6.283;burst(e.x+Math.cos(a)*2.6*drgK(D),e.y+Math.sin(a)*2.2*drgK(D),3,DRG_DUST,6)}if(!live||e.intro/* he stands clear of it, and cannot get away */)return;if((d<D.STOMP||dragonBody(e).some(c=>Math.hypot(P.x-c[0],P.y-c[1])<c[2]+.5))){if(!hurtPlayer(D.CRUSH,e))dragonShove(e.h,D.BLOW)/* out past its head, never under it */}else if(d<D.STOMP+2.5*drgK(D))dragonShove(toP,8)}},
  down:{open:1,pose:e=>({neck:'low',wing:e.k<.5?'open':'fold'}),tick(e,q){e.aim=0;if(e.loop&&dragonFlies(e)){if(e.k>=.5){/* and at once its wings go up, and are brought down on the ground */q.to('gwind');e.k=q.D.GWIND-q.D.HEAVE;e.hit=1}}else if(e.k>=(e.open.length?.7:q.D.LAND))q.next()}}}});
