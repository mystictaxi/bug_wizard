// WHAT A DRAGON DOES TO HIM FROM THE AIR: patterns of fireballs to be got through (fx/fire-balls.js), like the shapes a bug nest sends (zones/nests.js). Each is a drgMove of its own that
// a dragon can have in its `flight`; every time it goes up it takes LEGS of them at random (each of them thicker once a wing is broken), and then comes down (stomp).
//   e.plan  the ones still to come     e.lv 0, 1: how thick they come: how many of its wings are broken
//   All but the run (dragon-moves.js) it does hanging low to the north of him, facing south, its head in sight, HOVER from him: gather (it swoops to its place), load (the tell: it takes aim ONCE, drgAim, and hangs dead still, fire licking round its jaws), then the pattern's own state.
//   The whole pattern goes where it aimed. Nothing in it turns after him or runs ahead of him, so he can see where it will come and get out of the way.
//   e.fa  the way it aimed     e.fp  where he was then
/* to its place in the air before him, its eyes on him */
const drgHang=(e,{D,dt},v)=>{drgBeat(e);drgBank(e,DRG_S,5,dt);e.z+=clamp(D.HOVZ-e.z,-DRG.HIGH*1.6*dt,DRG.HIGH*1.6*dt);e.aim=clamp(dragonAim(e),-1.1,1.1);return drgGo(e,clamp(P.x+Math.sin(e.k*1.1)*1.5,4,W-4),P.y-D.HOVER,v,dt)},
  /* and there it stays, its head held where it aimed */drgHold=(e,{D,dt})=>{drgBeat(e);drgBank(e,DRG_S,5,dt);e.z+=clamp(D.HOVZ-e.z,-DRG.HIGH*1.6*dt,DRG.HIGH*1.6*dt);e.aim=clamp(angW(e.fa-e.h),-1.2,1.2)},
  drgAim=e=>{e.fp=[P.x,P.y];e.fa=DRG_S+clamp(angW(Math.atan2(P.y-e.y,P.x-e.x)-DRG_S),-1.1,1.1)},
  /* its mouth, up there: [x, y, z tiles] */drgMouth=e=>{const h=dragonHead(e,24);return[h[0],h[1],(h[2]+e.z)/16]},
  drgBall=(e,D,m,a,V=D.BALL_V)=>ballShot({x:m[0],y:m[1],z:m[2],a,V,R:22,D:2.6,dmg:D.SHOT,e}),drgHover=(e,D)=>({...drgFlap(e,D),neck:'dive'});
/* a pattern it does hanging there. fire(e, q, i): its i-th volley, every(D, lv) s apart, n(D, lv) of them */
function drgVolley(name,label,{every,n,fire,wind=0}){const st=name+'V';drgMove(name,{label,leg:1,when:()=>0,start:'gather',show:D=>[['load',D.LOAD],[st,every(D,0)*n(D,0)+.3]],states:{[st]:{air:1,now:1,pose:drgHover,
  show(e,D){e.z=0;e.lv=0;e.fa=e.h;const i=Math.floor(e.k/every(D,0));if(i<(e.vn??-1))e.vn=-1;if(i>(e.vn??-1)&&i<n(D,0)){e.vn=i;fire(e,{D},i)}},
  tick(e,q){drgHold(e,q);const T=every(q.D,e.lv),N=n(q.D,e.lv);while(e.hit<N&&e.k>=T*e.hit){fire(e,q,e.hit);e.hit++}if(e.k>=T*N+.35)drgLeg(e,q)}}}})}
Object.assign(DRS,{
  /* down to where it will hang, to the north of him */
  gather:{air:1,pose:drgHover,tick(e,q){const l=drgHang(e,q,q.D.GLIDE);if(l<1.5&&e.z<q.D.HOVZ+4&&e.k>.3||e.k>3){sfx('hgroan');drgAim(e);q.to('load')}}},
  load:{air:1,now:1,pose:(e,D)=>({...drgHover(e,D),jaw:1.4}),show(e,D,dt){e.z=0;dragonEmber(e,dt)},tick(e,q){drgHold(e,q);dragonEmber(e,q.dt,e.z);if(e.k>=q.D.LOAD){sfx('roar');q.to(e.pt+'V')}}}});
/* fans of them in a wide arc, one hard on the heels of another: one with a ball down the middle, then one with its gap there, and so on: a step aside for each */
drgVolley('fan','Fan of fireballs',{every:D=>D.FAN_T,n:(D,l)=>D.FANS+l,fire(e,{D},i){const m=drgMouth(e),n=D.FAN_N+(e.lv?2:0)-(i&1);sfx('whoosh');sfx('hchomp');for(let j=0;j<n;j++)drgBall(e,D,m,e.fa+(j-(n-1)/2)*D.FAN_A)}});
/* one long line of them, like water from a hose, swung over the ground from one side of where he was to the other and back. There are breaks in it: that is where to go through. With a wing broken it swings two, that close on him from both sides */
const DRG_HOSE=.065/* s from one ball to the next */;
drgVolley('stream','Sweeping stream',{every:()=>DRG_HOSE,n:D=>Math.round(D.STREAM/DRG_HOSE),fire(e,{D},i){if(!i)e.sd=Math.random()<.5?1:-1;const w=e.sd*Math.cos(i*DRG_HOSE/D.STREAM*6.283*.95)*.95,m=drgMouth(e);e.aim=angW(e.fa-w-e.h);if(i%6===0)sfx('whoosh');for(const g of e.lv?[1,-1]:[1])if((i+(g<0?7:0))%14<10)drgBall(e,D,m,e.fa-w*g)}});
/* great balls lobbed at where he was when it aimed, then to one side of there and the other: each bursts into a ring of small ones going out all round, with one gap in it */
drgVolley('burst','Ring burst',{every:D=>D.RING_T,n:(D,l)=>D.RINGS+l,fire(e,{D},i){if(!i)e.sd=Math.random()<.5?1:-1;const m=drgMouth(e),s=[0,1,-1,0][i&3]*e.sd*D.RING_G,x=STUDIO?m[0]+Math.cos(e.h)*3:clamp(e.fp[0]+s,2,W-2),y=STUDIO?m[1]+Math.sin(e.h)*3:e.fp[1];sfx('roar');sfx('whoosh');ballDrop({x0:m[0],y0:m[1],z0:m[2],x,y,T:D.RING_W,r:1.5,big:1,dmg:D.SHOT,e,ring:{n:D.RING_N+(e.lv?4:0),gap:4,off:1.4,V:D.RING_V,R:12,dmg:D.SHOT}})}});
/* one already up in the air, that does nothing but its attack m, again and again (the arena's buttons). lv: as if a wing were broken */
function dragonDrill(id,m,lv){const e=dragonSpawn(P.x,P.y,id);dragonCine=null;e.intro=0;e.open=[];e.loop=1;e.drill=m;e.lv=lv;if(lv)e.wg[0]=e.D.WING;e.x=P.x;e.y=P.y-e.D.HOVER;e.z=DRG.HIGH;drgLeg(e,{to:s=>dragonTo(e,s)})}
