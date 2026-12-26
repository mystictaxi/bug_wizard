// WHAT A DRAGON DOES TO HIM FROM THE AIR: patterns of fireballs to be got through (fx/fire-balls.js), like the shapes a bug nest sends (zones/nests.js). Each is a drgMove of its own that
// a dragon can have in its `flight`; every time it goes up it takes LEGS of them at random (LEGS_1 on one wing, and each of them thicker), and then comes down (stomp).
//   e.plan  the ones still to come     e.lv 0, 1: how thick they come: how many of its wings are broken     e.hs  1 it hangs to the north of him, -1 to the south
//   Most of them it does hanging low before him, its head in sight, HOVER from him: gather (it swoops to its place), load (the tell: fire licks round its jaws), then the pattern's own state.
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
/* fans of them in a wide arc: one straight at him, then one with its gap where he stands, and so on */
drgVolley('fan','Fans of fireballs',{every:D=>D.FAN_T,n:(D,l)=>3+l,fire(e,{D},i){const m=drgMouth(e),n=D.FAN_N+(e.lv?2:0)-(i&1),a=drgToHim(e,m);sfx('whoosh');sfx('hchomp');for(let j=0;j<n;j++)drgBall(e,D,m,a+(j-(n-1)/2)*D.FAN_A)}});
/* one long line of them, like water from a hose, swung over the ground from one side of him to the other and back. There are breaks in it: that is where to go through */
drgVolley('stream','A sweeping stream of fireballs',{every:()=>.1,n:(D,l)=>Math.round(D.STREAM*(l?1.4:1)/.1),fire(e,{D},i){if(!i){e.sd=Math.random()<.5?1:-1;e.sa=drgToHim(e,drgMouth(e))}if(i%12>(e.lv?9:8))return;const a=e.sa-e.sd*Math.cos(i*.1/D.STREAM*6.283*.95)*.95;e.aim=angW(a-e.h);if(i%4===0)sfx('whoosh');drgBall(e,D,drgMouth(e),a)}});
/* great balls lobbed at where he is: each bursts into a ring of small ones going out all round, with one gap in it */
drgVolley('burst','Balls that burst into rings',{every:D=>D.RING_T,n:(D,l)=>2+l,fire(e,{D}){const m=drgMouth(e),x=STUDIO?m[0]+Math.cos(e.h)*3:P.x,y=STUDIO?m[1]+Math.sin(e.h)*3:P.y;sfx('roar');sfx('whoosh');ballDrop({x0:m[0],y0:m[1],z0:m[2],x,y,T:D.RAIN_W,r:1.5,big:1,dmg:D.SHOT,e,ring:{n:D.RING_N+(e.lv?4:0),gap:4,off:1.1,V:D.RING_V,R:12,dmg:D.SHOT}})}});
/* up out of sight, round and round over him, only its shadow to be seen, and fire rains down: each ball's own shadow grows where it is going to land */
drgMove('rain',{label:'A rain of fireballs',leg:1,when:()=>0,start:'rainV',show:D=>[['rainV',D.RAIN]],states:{rainV:{air:1,pose:drgFlap,
  show(e,D,dt){e.z=0;e.lv=0;drgRain(e,D,dt)},
  tick(e,q){const{D,dt}=q;drgBeat(e);drgUp(e,dt);const a=e.k*1.5+(e.ra??=Math.random()*6),x=P.x+Math.cos(a)*4.5,y=P.y+Math.sin(a)*3;drgBank(e,Math.atan2(y-e.y,x-e.x),4,dt);drgGo(e,x,y,D.SEEK,dt);if(e.k<D.RAIN)drgRain(e,D,dt);else if(e.k>D.RAIN+D.RAIN_W*.7)drgLeg(e,q)}}}});
/* most of them round about him, one in three just where he is or is running to */
function drgRain(e,D,dt){e.rn=(e.rn||0)+dt*D.RAIN_N*(e.lv?1.4:1);while(e.rn>=1){e.rn--;e.ri=(e.ri||0)+1;const on=e.ri%3===0,cx=STUDIO?e.x:P.x,cy=STUDIO?e.y:P.y;for(let i=0;i<8;i++){const a=Math.random()*6.283,l=on?0:1.6+Math.random()*6,x=cx+Math.cos(a)*l+(on?P.vx*D.RAIN_W*Math.random()*.8:0),y=cy+Math.sin(a)*l*.8+(on?P.vy*D.RAIN_W*Math.random()*.8:0);if(isSolid(Math.floor(x),Math.floor(y))||foeBalls.some(b=>b.drop&&Math.hypot(b.tx-x,b.ty-y)<1.6))continue;ballDrop({x,y,T:D.RAIN_W,r:.95,dmg:D.SHOT,e});break}}}
