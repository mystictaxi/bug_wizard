// THE PACK: how a group of creatures comes at him, so they never walk up in one clump. Everyone after him shares one ring round him: each has a
// place on it, evenly apart, taken in the order they already stand so no two cross; from a clump they peel off to both sides and close round him.
// On the ring they prowl, edging in and out, and only a few at a time have leave to attack (e.tok): first the ones behind his back, then those
// furthest round from the last one. One that has struck gives up its leave and backs off to its place. One on its own just comes at him.
//   packTick(list, dt)      once a frame, list: the creatures hunting him as a group now. Gives each e.pk (its place) and some e.tok (leave)
//   packMove(e, dt, step)   one without leave: a step round the ring to its place; step(vx, vy) moves it, true if a wall stopped it
const PACK={T:.2/* s between looks at who is where */,R:3.1/* tiles from him to the ring, and its own size */,RING2:1.5/* every other one this much further out, past CROWD */,CROWD:7,
  SEE:14,TURN:.22/* the ring's slow turn, rad a second */,EDGE:.45/* how far they edge in and out */,GAP:.55/* s between one's leave and the next */,HOLD:4/* s before a leave not used is taken back */,FAST:1.25/* going round is quicker than walking up */,STUCK:.35};
const PKS={tm:0,turn:1,flip:6,next:0,last:0};
/* how many may be at him at once: a third of the pack, never more than three; biters that only nip in and out, half */
function packLeave(L){const n=L.length,nip=L.filter(e=>e.def&&e.def.beh==='swarm').length;return nip>n/2?Math.ceil(n/2):Math.max(1,Math.min(3,Math.ceil(n/3)))}
function packTick(L,dt){const S=PKS;if((S.flip-=dt)<=0){S.flip=rnd(4,9);S.turn*=-1}
  for(const e of L)if(e.tok){e.tokT+=dt;if(e.st==='rec'||e.st==='stun'||e.st==='go'&&(e.tokT>PACK.HOLD||e.def&&e.def.beh==='swarm'&&e.cd>0)){e.tok=0}}
  if((S.next-=dt)<=0&&L.length>1){const busy=L.filter(e=>e.tok||e.st==='hold').length;
    if(busy<packLeave(L)){const back=e=>1+Math.cos(e.pk.at-P.aim-Math.PI)/* 2 behind him, 0 before him */,far=e=>1-Math.cos(e.pk.at-S.last);let best=null,bs=-1;
      for(const e of L){if(e.tok||!e.pk||e.st!=='go'||e.cd>0||Math.abs(angW(e.pk.a-e.pk.at))>.7)continue;const s=back(e)+far(e)*.8+Math.random()*.6;if(s>bs){bs=s;best=e}}
      if(best){best.tok=1;best.tokT=0;S.last=best.pk.at;S.next=PACK.GAP*rnd(.8,1.5)}}}
  if((S.tm-=dt)>0)return;S.tm=PACK.T;const n=L.length;if(n<2){for(const e of L){e.pk=null;e.tok=0}return}
  /* in order round him, starting after the widest gap, so a clump opens out from its own middle */
  const A=L.map(e=>({e,a:Math.atan2(e.y-P.y,e.x-P.x)})).sort((p,q)=>p.a-q.a);let g=0,gw=-1;for(let i=0;i<n;i++){const w=i?A[i].a-A[i-1].a:A[0].a+Math.PI*2-A[n-1].a;if(w>gw){gw=w;g=i}}
  let m=0;const O=[];for(let i=0;i<n;i++){const q=A[(g+i)%n],a=q.a+(g+i>=n?Math.PI*2:0);O.push([q.e,a]);m+=a}m=m/n+S.turn*PACK.TURN*PACK.T*3;
  O.forEach(([e,at],i)=>{e.pk={a:m+(i-(n-1)/2)*Math.PI*2/n,at,r:PACK.R+(e.r||.4)+(n>PACK.CROWD&&i%2?PACK.RING2:0)}})}
function packMove(e,dt,step){const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||.01,at=Math.atan2(dy,dx),V=e.def?e.def.sp:e.sp||2,da=angW(e.pk.a-at),R=e.pk.r+Math.sin(t*1.7+(e.ph||0))*PACK.EDGE;
  /* round the ring one way or the other, in or out to it as it goes: never through him */
  const round=Math.max(-1,Math.min(1,da*2.5)),out=Math.max(-1,Math.min(1,(R-d)*.9)),l=Math.hypot(round,out);if(l<.12)return;const v=V*(Math.abs(da)>.5?PACK.FAST:1)*Math.min(1,l),ux=(-dy/d*round+dx/d*out)/l,uy=(dx/d*round+dy/d*out)/l;
  if(e.pkS>0){/* a wall in the way: up to him for a moment, then round again */e.pkS-=dt;const[sx,sy]=steerH(e.x,e.y,P.x,P.y);if(d>e.r+1.2)step(sx*V,sy*V);return}
  if(step(ux*v,uy*v)){e.pkW=(e.pkW||0)+dt;if(e.pkW>PACK.STUCK){e.pkW=0;e.pkS=.7}}else e.pkW=0}
