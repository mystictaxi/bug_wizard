// WHAT A DRAGON DOES TO HIM FROM THE AIR: patterns of fireballs to be got through (fx/fire-balls.js), like the shapes a bug nest sends (zones/nests.js). Each is a drgMove of its own that
// a dragon can have in its `flight`; every time it goes up it takes LEGS of them at random (each of them thicker once a wing is broken), and then comes down (stomp).
//   e.plan  the ones still to come     e.lv 0, 1: how thick they come: how many of its wings are broken     e.hs  1 it hangs to the north of him, -1 to the south
//   All but the run (dragon-moves.js) it does hanging low before him, its head in sight, HOVER from him: gather (it swoops to its place), load (the tell: fire licks round its jaws), then the pattern's own state.
/* hanging in the air before him, going along with him as he runs, a little slower than he does */
const drgHang=(e,{D,dt},v=D.HANG)=>{const s=e.hs;drgBeat(e);drgBank(e,s*Math.PI/2,5,dt);e.z+=clamp(D.HOVZ-e.z,-DRG.HIGH*1.6*dt,DRG.HIGH*1.6*dt);e.aim=clamp(dragonAim(e),-1.1,1.1);return drgGo(e,clamp(P.x+Math.sin(e.k*1.1)*1.5,4,W-4),clamp(P.y-s*D.HOVER,2,H-2),v,dt)},
  /* its mouth, up there: [x, y, z tiles], and the way from it to him */drgMouth=e=>{const h=dragonHead(e,24);return[h[0],h[1],(h[2]+e.z)/16]},drgToHim=(e,m)=>{const a=Math.atan2(P.y-m[1],P.x-m[0]);return STUDIO?e.h:e.h+clamp(angW(a-e.h),-1.2,1.2)},
  drgBall=(e,D,m,a,V=D.BALL_V)=>ballShot({x:m[0],y:m[1],z:m[2],a,V,R:22,D:2.6,dmg:D.SHOT,e}),drgHover=(e,D)=>({...drgFlap(e,D),neck:'dive'});
/* a pattern it does hanging there. fire(e, q, i): its i-th volley, every(D, lv) s apart, n(D, lv) of them */
function drgVolley(name,label,{every,n,fire,wind=0}){const st=name+'V';drgMove(name,{label,leg:1,when:()=>0,start:'gather',show:D=>[['load',D.LOAD],[st,every(D,0)*n(D,0)+.3]],states:{[st]:{air:1,now:1,pose:drgHover,
  show(e,D){e.z=0;e.lv=0;const i=Math.floor(e.k/every(D,0));if(i<(e.vn??-1))e.vn=-1;if(i>(e.vn??-1)&&i<n(D,0)){e.vn=i;fire(e,{D},i)}},
  tick(e,q){drgHang(e,q);const T=every(q.D,e.lv),N=n(q.D,e.lv);while(e.hit<N&&e.k>=T*e.hit){fire(e,q,e.hit);e.hit++}if(e.k>=T*N+.35)drgLeg(e,q)}}}})}
Object.assign(DRS,{
  /* down to where it will hang: to the north of him, or the south of him if there is no room there */
  gather:{air:1,pose:drgHover,tick(e,q){if(!e.hit){e.hit=1;e.hs=P.y>q.D.HOVER||P.y>H/2?1:-1}const l=drgHang(e,q,q.D.GLIDE);if(l<1.5&&e.z<q.D.HOVZ+4&&e.k>.3||e.k>3){sfx('hgroan');q.to('load')}}},
  load:{air:1,pose:(e,D)=>({...drgHover(e,D),jaw:1.4}),show(e,D,dt){e.z=0;dragonEmber(e,dt)},tick(e,q){drgHang(e,q);dragonEmber(e,q.dt,e.z);if(e.k>=q.D.LOAD){sfx('roar');q.to(e.pt+'V')}}}});
/* fans of them in a wide arc, one hard on the heels of another: one straight at where he is running to, then one with its gap there, and so on */
drgVolley('fan','Fans of fireballs',{every:D=>D.FAN_T,n:(D,l)=>D.FANS+l,fire(e,{D},i){const m=drgMouth(e),n=D.FAN_N+(e.lv?2:0)-(i&1),l=STUDIO?0:Math.hypot(P.x-m[0],P.y-m[1])/D.BALL_V*D.LEAD,a=e.h+clamp(angW(drgToHim(e,m)+(STUDIO?0:angW(Math.atan2(P.y+P.vy*l-m[1],P.x+P.vx*l-m[0])-Math.atan2(P.y-m[1],P.x-m[0])))-e.h),-1.3,1.3);sfx('whoosh');sfx('hchomp');for(let j=0;j<n;j++)drgBall(e,D,m,a+(j-(n-1)/2)*D.FAN_A)}});
/* one long line of them, like water from a hose, swung over the ground from one side of him to the other and back. There are breaks in it: that is where to go through. With a wing broken it swings two, that close on him from both sides */
const DRG_HOSE=.065/* s from one ball to the next */;
drgVolley('stream','A sweeping stream of fireballs',{every:()=>DRG_HOSE,n:D=>Math.round(D.STREAM/DRG_HOSE),fire(e,{D},i){if(!i){e.sd=Math.random()<.5?1:-1;e.sa=drgToHim(e,drgMouth(e))}const w=e.sd*Math.cos(i*DRG_HOSE/D.STREAM*6.283*.95)*.95,m=drgMouth(e);e.aim=angW(e.sa-w-e.h);if(i%6===0)sfx('whoosh');for(const g of e.lv?[1,-1]:[1])if((i+(g<0?7:0))%14<10)drgBall(e,D,m,e.sa-w*g)}});
/* great balls lobbed at where he is: each bursts into a ring of small ones going out all round, with one gap in it */
drgVolley('burst','Balls that burst into rings',{every:D=>D.RING_T,n:(D,l)=>D.RINGS+l,fire(e,{D}){const m=drgMouth(e),x=STUDIO?m[0]+Math.cos(e.h)*3:P.x,y=STUDIO?m[1]+Math.sin(e.h)*3:P.y;sfx('roar');sfx('whoosh');ballDrop({x0:m[0],y0:m[1],z0:m[2],x,y,T:D.RING_W,r:1.5,big:1,dmg:D.SHOT,e,ring:{n:D.RING_N+(e.lv?4:0),gap:4,off:1.4,V:D.RING_V,R:12,dmg:D.SHOT}})}});
