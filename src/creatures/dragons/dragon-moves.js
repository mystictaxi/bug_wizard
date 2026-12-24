// A DRAGON'S MOVES, each on its own: any dragon can have any of them (its `moves` and `flight` lists, green-dragon.js), and a new one is one more drgMove here.
//   drgMove(name, {label, start: its first state, when(e, q): how much it suits now (0: not), guard: before all others, begin(e, q), show(D): the studio's loop
//                  [[state, s], ...], leg: a stretch of its flight, not picked on the ground, states})
//   a state: {tick(e, q): one frame of it (q: dragonUpdate), pose(e, D): how it stands, watch: its neck follows him, now: its head is where e.aim says at once,
//             air: up out of reach, spread: its wings lie open to blows, swell(e, D): how big its shadow is, show(e, D, dt): for the studio}
//   Major attacks give warning (a state of their own before the blow); the bite and the tail are quick.
const DRM={},DRS={};
function drgMove(name,M){DRM[name]=M;Object.assign(DRS,M.states)}
const DRG_DUST='#4a3a2a',drgFlap=(e,D)=>({neck:'fly',wing:['up','open','down','open'][Math.floor(e.k*8)&3]});
// ---- between moves, and its entrance
Object.assign(DRS,{
  /* he is not there, or left alone: it wanders in its own ground */rest:{watch:1,pose:e=>({fr:e.mv?DRG_WALK[Math.floor(e.fr||0)&3]:0}),tick(e,{D,dt,d,lost}){const v=wanStep(e,wanOf(e),dt);if(v)dragonStep(e,e.wa,D.V*.7*v,dt);if(!lost&&d<D.WAKE&&sightClr(e.x,e.y,P.x,P.y)){e.open=[];dragonTo(e,'roar')}}},
  walk:{watch:1,pose:e=>({fr:e.mv?DRG_WALK[Math.floor(e.fr||0)&3]:0}),tick(e,q){if(q.lost){q.to('rest');return}dragonDrift(e,q);if(e.cd<=0&&sightClr(e.x,e.y,P.x,P.y))dragonPick(e,q)}},
  rec:{watch:1,tick(e,q){if(e.k>=q.D.REC)q.to('walk')}},
  die:{pose:()=>({neck:'dead',dead:1}),tick(e,q){if(e.k>q.D.DIE+.7)e.gone=1}},
  /* a shadow gliding in to where it will land */come:{air:1,pose:drgFlap,tick(e,q){drgBeat(e);if(drgGo(e,e.tg[0],e.tg[1],q.D.COME/q.D.CT,q.dt)<.05&&e.k>=q.D.CT)q.to('lock')}},
  /* down, its neck along the ground, watching him; then up it comes */hush:{pose:()=>({neck:'low'}),tick(e,q){e.aim=clamp(q.dif,-1,1);if(e.k>=q.D.HUSH)q.next()}},
  roar:{pose:e=>({neck:'roar',wing:e.k<.3?'up':'open'}),tick(e,q){e.aim=clamp(q.dif,-1,1)*.5;if(!e.hit&&e.k>.3){e.hit=1;sfx('roar');shake=Math.max(shake,.5)}if(e.k>1.5){e.cd=Math.max(e.cd,.5);q.next()}}},
  /* its first fire, short of him: a threat */spit:{now:1,pose:()=>({neck:'breath'}),tick(e,q){const D=q.D;e.aim=clamp(q.dif,-1,1)*.8+Math.sin(e.k*5)*.3;if(!e.hit){e.hit=1;sfx('roar')}if(e.k<.2)dragonEmber(e,q.dt);else if(e.k<D.SPIT)dragonFire(e,e.h+e.aim,2,q.dt,D.SPIT_R);else if(e.k>D.SPIT+.4){e.cd=.4;q.next()}}}});
// ---- in front of it
/* the neck strikes down at him; the head stays down a moment: the time to hit it in the face */
drgMove('bite',{label:'Bite',start:'bwind',when:(e,q)=>q.f<1.35&&q.d<q.D.REACH?2:0,show:D=>[['walk',.7],['bwind',D.BWIND],['bite',.8]],states:{
  bwind:{pose:()=>({neck:'wind'}),tick(e,q){if(e.k<q.D.BWIND-.08){e.aim=clamp(q.dif,-DRG_REACH,DRG_REACH);e.near=q.d<q.D.CLOSE}if(e.k>=q.D.BWIND){q.to('bite');sfx('whoosh')}}},
  bite:{pose:e=>({neck:e.near?'near':'far'}),tick(e,{D,live,toP,done}){if(e.k>.09&&!e.hit){/* anywhere along its head */if(live&&[2,12,22].some(f=>{const h=dragonHead(e,f);return Math.hypot(P.x-h[0],P.y-h[1])<D.JAW})){e.hit=1;if(!hurtPlayer(D.DMG,e))dragonShove(toP,6)}if(e.k>.24){const h=dragonHead(e,14);e.hit=1;sfx('hchomp');shake=Math.max(shake,.3);burst(h[0],h[1],8,DRG_DUST,3)}}if(e.k>=D.DOWN)done()}}}});
/* fire swung round the front of it, a half circle from one side to the other. The tell: it rears, its head drawn round to the side it will start from, fire licking between its teeth */
drgMove('breath',{label:'Breathe fire',start:'pwind',when:(e,q)=>q.f<1.6&&q.d<q.D.FAR&&q.d>4?1:0,begin(e){e.sd=Math.random()<.5?1:-1},show:D=>[['pwind',D.PWIND],['breath',D.BREATH],['walk',.7]],states:{
  pwind:{pose:()=>({neck:'breath',wing:'up'}),show(e,D,dt){e.aim=-e.sd*Math.PI/2;dragonEmber(e,dt)},tick(e,q){this.show(e,q.D,q.dt);if(!e.hit){e.hit=1;sfx('hgroan')}if(e.k>=q.D.PWIND){q.to('breath');sfx('roar')}}},
  breath:{now:1,pose:()=>({neck:'breath'}),show(e,D,dt){const w=e.aim=e.sd*(e.k/D.BREATH-.5)*Math.PI;dragonFire(e,e.h+w,99,dt)},tick(e,q){if(e.k<q.D.BREATH)this.show(e,q.D,q.dt);else q.done()}}}});
/* in under its chest: a front foot lifted on his side, then the slash */
drgMove('claw',{label:'Front claws',start:'cwind',when:(e,q)=>q.f<1.5&&q.d<q.D.CNEAR?2:0,begin(){sfx('hgroan')},show:D=>[['walk',.6],['cwind',D.CWIND],['claw',.32]],states:{
  cwind:{watch:1,pose:e=>({fr:e.sd>0?4:6}),tick(e,q){if(e.k>=q.D.CWIND){q.to('claw');sfx('whoosh')}}},
  claw:{pose:e=>({fr:e.sd>0?5:7}),tick(e,{D,live,toP,done}){if(!e.hit&&e.k>.03){const c=dragonOut(e,36,e.sd*8);if(live&&Math.hypot(P.x-c[0],P.y-c[1])<D.CLAW){e.hit=1;if(!hurtPlayer(D.DMG,e))dragonShove(toP,9);sfx('thud')}else if(e.k>.14){e.hit=1;burst(c[0],c[1],6,DRG_DUST,3)}}if(e.k>=.32)done()}}}});
// ---- round the side of it, and behind
/* the wings go up (the tell), then come down and sweep out to both sides: whoever is in their reach is thrown several tiles off, back toward the front of it.
   They are left lying open a while: the time to hurt them. A wing in ribbons no longer sweeps */
const drgSpan=(e,D,x,y)=>dragonWhole(e,y<0?0:1)&&Math.abs(y)<D.SPAN&&Math.abs(y)>.8&&x>-D.WBACK&&x<D.WFORE;
drgMove('sweep',{label:'Wing sweep, then lying open',guard:1,start:'gwind',when:(e,q)=>q.f>q.D.FRONT&&drgSpan(e,q.D,q.x*.8,q.y*.92)?1:0,begin(){sfx('hgroan')},show:D=>[['walk',.6],['gwind',D.GWIND],['gust',.2],['spread',D.SPREAD]],states:{
  gwind:{pose:()=>({wing:'up'}),tick(e,q){dragonDust(e,q.dt);if(e.k>=q.D.GWIND){q.to('gust');sfx('whoosh');for(let i=0;i<14;i++){const c=dragonOut(e,rnd(-34,20),(i&1?1:-1)*rnd(30,96));burst(c[0],c[1],3,DRG_DUST,5)}}}},
  gust:{spread:1,pose:()=>({wing:'sweep'}),tick(e,{D,live,x,y,to}){if(!e.hit&&live&&drgSpan(e,D,x,y)){e.hit=1;if(!hurtPlayer(D.WDMG,e)){e.pA=e.h+(y>0?1:-1)*.75;e.push=3;e.pT=0;sfx('thud')}shake=Math.max(shake,.4)}if(e.k>=.2)to('spread')}},
  spread:{spread:1,watch:1,pose:()=>({wing:'sweep'}),tick(e,q){if(e.k>=q.D.SPREAD)q.done()}}}});
drgMove('tail',{label:'Tail whip',guard:1,start:'twind',when:(e,q)=>q.f>1.75&&q.d<q.D.TAIL_R-.4&&!drgSpan(e,q.D,q.x*.8,q.y*.92)?1:0,show:D=>[['walk',.8],['twind',D.TWIND],['whip',D.WHIP+.1]],states:{
  twind:{pose:()=>({tail:'tw'}),tick(e,q){if(e.k>=q.D.TWIND){q.to('whip');sfx('whoosh')}}},
  whip:{pose:()=>({tail:'wh'}),tick(e,{D,live,d,dif,toP,done}){if(!e.hit&&e.k>.05&&live&&d<D.TAIL_R&&Math.cos(dif)<.25){e.hit=1;if(!hurtPlayer(D.DMG,e)){dragonShove(toP,14);sfx('thud')}shake=Math.max(shake,.45)}if(e.k>=D.WHIP+.1)done()}}}});
drgMove('torn',{label:'Its wings: whole, torn, more torn, ruined',when:()=>0,show:()=>[['spread',9.6]],states:{}});
// ---- up in the air: only its shadow is left, and nothing of his reaches it. It flies the legs of its `flight`, one after another; the last is the stomp, always
const drgGo=(e,x,y,v,dt)=>{const a=Math.atan2(y-e.y,x-e.x),l=Math.hypot(x-e.x,y-e.y),m=Math.min(l,v*dt);e.x=clamp(e.x+Math.cos(a)*m,2,W-2);e.y=clamp(e.y+Math.sin(a)*m,2,H-2);return l},drgBank=(e,a,v,dt)=>{e.h+=clamp(angW(a-e.h),-v*dt,v*dt)},
  drgBeat=e=>{const b=Math.floor(e.k*2);if(b!==e.fb){e.fb=b;sfx('whoosh')}},drgLeg=(e,q)=>{const m=q.live&&q.D.flight[e.leg++]||'stomp';q.to(DRM[m].start)};
/* it throws its wings up (the tell), beats them and is gone off the top of the screen */
drgMove('fly',{label:'Up in the air, its shadow, and down on him',when:()=>0,start:'lift',show:D=>[['lift',D.LIFT],['climb',D.CLIMB],['seek',2],['lock',D.LOCK],['slam',D.SLAM],['down',1.2],['hush',1.2]],states:{
  lift:{pose:(e,D)=>({wing:e.k<D.LIFT-.24?'up':'down'}),tick(e,{D,dt,live,d,toP,to}){dragonDust(e,dt);if(!e.hit){e.hit=1;sfx('roar');e.up=[e.x,e.y,e.h]}if(e.k>=D.LIFT){to('climb');sfx('whoosh');shake=Math.max(shake,.35);if(live&&d<D.GUST&&!P.gheld)dragonShove(toP,D.BLOW*.7);for(let i=0;i<14;i++){const a=i/14*6.283;burst(e.x+Math.cos(a)*2,e.y+Math.sin(a)*2,3,DRG_DUST,5)}}}},
  climb:{air:1,pose:drgFlap,show(e,D){e.z=DRG.HIGH*Math.min(1,e.k/D.CLIMB)**2},tick(e,q){drgBeat(e);this.show(e,q.D);if(e.k>=q.D.CLIMB){e.leg=0;drgLeg(e,q)}}}}});
/* a straight run over him, its fire coming down along the line. The tell: the shadow stops and turns to line itself up */
drgMove('run',{label:'A run of fire from the air',leg:1,when:()=>0,start:'away',show:()=>[['line',.7]],states:{
  away:{air:1,pose:drgFlap,tick(e,{D,dt,to}){drgBeat(e);if(!e.ln)e.ln=Math.atan2(e.y-P.y,e.x-P.x)+rnd(-.8,.8);const x=P.x+Math.cos(e.ln)*D.RUN,y=P.y+Math.sin(e.ln)*D.RUN;drgBank(e,Math.atan2(y-e.y,x-e.x),5,dt);if(drgGo(e,x,y,D.GLIDE,dt)<.6||e.k>2.5)to('line')}},
  line:{air:1,pose:drgFlap,tick(e,{D,dt,toP,to}){drgBeat(e);drgBank(e,toP,7,dt);if(!e.hit){e.hit=1;sfx('roar')}if(e.k>=D.LINE){e.h=toP;to('pass')}}},
  pass:{air:1,pose:drgFlap,tick(e,q){const{D,dt}=q,m=D.PASS*dt;drgBeat(e);e.x+=Math.cos(e.h)*m;e.y+=Math.sin(e.h)*m;const l=D.PASS*e.k,out=e.x<2||e.y<2||e.x>W-2||e.y>H-2;
    /* its fire comes down ahead of it, wide, and runs on along the floor */if(l>1.5&&l<D.RUN*2-1)foeFlame({x:e.x+Math.cos(e.h)*2,y:e.y+Math.sin(e.h)*2,z:D.DROP,a:e.h+Math.sin(e.k*23)*.16,D:3,R:D.FIRE_R,V:D.FIRE_V+D.PASS*.3,wm:D.FIRE_W*1.1,dmg:D.BURN,e},dt);
    if(l>D.RUN*2+1||out){e.x=clamp(e.x,2,W-2);e.y=clamp(e.y,2,H-2);e.ln=null;drgLeg(e,q)}}}}});
/* down on top of him. The tell: the shadow stops over the spot, swells and darkens. It lies winded a while after that */
drgMove('stomp',{label:'Down on him',leg:1,when:()=>0,start:'seek',show:D=>[['lock',D.LOCK],['slam',D.SLAM],['down',1.2]],states:{
  seek:{air:1,pose:drgFlap,tick(e,{D,dt,toP,live,to}){drgBeat(e);drgBank(e,toP,3,dt);const on=drgGo(e,P.x,P.y,D.SEEK,dt)<1;e.ov=on?(e.ov||0)+dt:0;if(e.ov>.35||e.k>4||!live){e.ov=0;dragonSpot(e);to('lock')}}},
  lock:{air:1,pose:drgFlap,swell:(e,D)=>.62+.38*Math.min(1,Math.floor(e.k/D.LOCK*5)/4),tick(e,q){drgBeat(e);drgGo(e,e.tg[0],e.tg[1],9,q.dt);if(!e.hit){e.hit=1;sfx('hgroan')}if(e.k>=q.D.LOCK){[e.x,e.y,e.h]=e.tg;q.to('slam');sfx('whoosh')}}},
  slam:{air:1,pose:()=>({neck:'fly',wing:'open'}),swell:()=>1,show(e,D){e.z=DRG.HIGH*(1-Math.min(1,e.k/D.SLAM)**2)},tick(e,{D,live,d,toP,to}){this.show(e,D);if(e.k<D.SLAM)return;e.z=0;e.air=e.high=0;to('down');e.cd=rnd(...D.REST);e.flT=rnd(...D.FLY);sfx('thud');sfx('crack');shake=Math.max(shake,.9);
    for(let i=0;i<20;i++){const a=i/20*6.283;burst(e.x+Math.cos(a)*2.6,e.y+Math.sin(a)*2.2,3,DRG_DUST,6)}if(live&&(d<D.STOMP||dragonBody(e).some(c=>Math.hypot(P.x-c[0],P.y-c[1])<c[2]+.5))){if(!hurtPlayer(D.CRUSH,e))dragonShove(toP,D.BLOW)}else if(live&&d<D.STOMP+2.5)dragonShove(toP,8)}},
  down:{pose:e=>({neck:e.open.length||e.k<.35?'low':'idle',wing:e.k<.5?'open':'fold'}),tick(e,q){e.aim=0;if(e.k>=(e.open.length?.7:q.D.LAND))q.next()}}}});
