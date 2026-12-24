// A PROTOTYPE'S ATTACKS: any mix of them, picked in the arena's monster maker (src/modes/arena.js). With none picked it fights the way its moves do
// (PRB, creatures/proto.js), as before. With some, it picks one as it is ready, a different one from the last where it can, gets as near or as far as
// that one needs, stops dead to wind up, and does it.
//   def.atk = ['bite', 'spit', ...]     e.want the one it is getting into place for, e.at the one it is doing
// r: how far off he must be, from its edge, tiles; T: how long it winds up, s. A new one is a line here and a branch in atkGo.
const ATK={bite:{nm:'Bite',d:'a quick snap up close',r:[0,1.2],T:.3},grab:{nm:'Grab',d:'takes hold of you until you shake free',r:[0,1.5],T:.36},charge:{nm:'Charge',d:'runs you down; a wall stuns it',r:[2.2,8.5],T:.65},spit:{nm:'Spit',d:'pick what it spits, below',r:[2,8.5],T:.5},
  tail:{nm:'Tail whip',d:'spins round; a snake lies still and swings the end of its tail',r:[0,1.1],T:.4},leap:{nm:'Leap',d:'jumps on you',r:[1.2,5.5],T:.3},slam:{nm:'Slam',d:'rears up, then comes down hard all round it',r:[0,1.3],T:.65},summon:{nm:'Summon',d:'calls up two small ones of itself, four at most',r:[0,11],T:.9}};
const ATKS={kids:4,late:3.5/* s to get into place before it thinks again */,whip:.42,wide:1.5/* tiles a slam reaches past its edge */,up:14/* art px it rears up to slam */};
const atkRead=L=>Object.keys(ATK).filter(k=>Array.isArray(L)&&L.includes(k));
const atkHas=(d,k)=>!!d.atk&&d.atk.includes(k);
/* how far its tail comes, from its middle, tiles */
const atkTail=e=>e.def.snake?Math.min(3.4,snakeOf(e.def).len/16*.85):e.r+1.2;
/* one with a long body doesn't spin: he has to be in reach of the end of it, wherever that lies */
const atkIn=(e,k,d)=>{if(k==='tail'&&snakeLong(e)){const[x,y]=snakePivot(e);return Math.hypot(P.x-x,P.y-y)<snakeEnd(e)*.85?0:1}const[a,b]=atkRange(e,k),g=d-e.r;return g<a?-1:g>b?1:0};
const atkRange=(e,k)=>k==='tail'?[0,Math.max(.6,atkTail(e)-e.r-.2)]:k==='grab'?[0,Math.max(ATK.grab.r[1],((protoSprite(e.def)||{}).hand||0)/16-e.r+.8)]:ATK[k].r;
const atkKids=e=>protos.filter(o=>o.mom===e&&o.st!=='die').length;
/* the next one: those he is already in reach of come up more often */
function atkPick(e,d){const L=e.def.atk.filter(k=>(k!=='summon'||atkKids(e)<ATKS.kids-1)&&(k!=='grab'||!snakeTaken(e,1))),M=L.length>1?L.filter(k=>k!==e.was):L,w=M.map(k=>(atkIn(e,k,d)?1:3)*(k==='summon'?.5:1));let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<M.length;i++)if((r-=w[i])<=0)return M[i];return M[0]||null}
/* ready: into place for it, then the wind-up */
function atkSeek(e,dt,d,toP,walk,V,px,py,stay){if(!e.want||(e.wT-=dt)<=0||e.want==='grab'&&snakeTaken(e,1)){e.want=atkPick(e,d);e.wT=ATKS.late}if(!e.want){e.cd=.5;return}const o=atkIn(e,e.want,d);
  if(!o){e.at=e.was=e.want;e.want=null;e.T=ATK[e.at].T;e.st='wind';e.k=0;e.hit=0;if(snakeGathers(e)){e.T=SNC.tell;protoSay(e,'warn','gmspot')}else protoSay(e,e.at==='tail'?'rattle':'wind');if((e.at==='charge'||e.at==='slam')&&!snakeVoiced(e.def))sfx('hgroan');return}
  if(stay){e.want=null;e.cd=.25}else if(e.want==='tail'&&snakeLong(e)){/* round him, so the rest of it comes to lie by him */const q=clamp((d-Math.max(e.r+.8,snakeEnd(e)*.55))*1.2,-1,1);if(walk(px*q-py*e.sd,py*q+px*e.sd,V))e.sd=-e.sd}else if(o>0)walk(px,py,V);else walk(-px-py*.5*e.sd,-py+px*.5*e.sd,V);e.h=toP}
/* the wind-up is over */
function atkGo(e,toP,d,V,to,lunge){const A=e.at,rest=()=>{e.cd=rnd(.9,1.7);to('rec')};
  if(A==='spit'){spitThrow(e,toP);protoSay(e,'spit','whoosh');rest()}
  else if(A==='leap'){const l=Math.min(Math.max(.2,d-e.r*.7-.2)/* onto him, not past his middle */,2+V);e.hx=[e.x,e.y,e.x+Math.cos(toP)*l,e.y+Math.sin(toP)*l];to('air');protoSay(e,'strike','skit')}
  else if(A==='tail'){to('whip');if(!snakeLong(e))e.wa=e.h;e.wd=e.sd;protoSay(e,'tail','whoosh')}
  else if(A==='slam')to('slam');
  else if(A==='summon'){for(let i=0;i<2&&atkKids(e)<ATKS.kids;i++)atkKid(e,i);sfx('squeal');rest()}
  else{lunge(A==='charge'?Math.max(6,V*3):Math.max(6,V*2.6),toP);e.T=A==='charge'?1.5:A==='bite'?.2:.28+(snakeWraps(e)?SNC.back/Math.max(6,V*2.6):0);to('rush');protoSay(e,'strike',A==='charge'?'rumble':'whoosh')}}
/* a small one of itself: a biter with a fifth of its life, that calls up none of its own */
function atkKid(e,i){const D=e.def,k={...D,id:D.id+'~k',big:Math.max(.5,(D.big||1)*.5),hp:Math.max(1,Math.round(D.hp/5)),dmg:Math.max(.5,D.dmg/2),sp:D.sp*1.2,beh:'swarm',atk:[]};
  for(let q=0;q<8;q++){const a=e.h+Math.PI/2*(i?1:-1)+rnd(-.5,.5)+q*.8,x=e.x+Math.cos(a)*(e.r+.7),y=e.y+Math.sin(a)*(e.r+.7);if(isSolid(Math.floor(x),Math.floor(y)))continue;const o=protoSpawn(k,x,y);o.mom=e;o.terr=e.terr;o.on=1;o.harmless=e.harmless;burst(x,y,10,'#7c3a5a',3);return o}}
/* the spin and the slam, frame by frame */
function atkTick(e,dt,to){const rest=st=>{e.cd=rnd(1,1.8);to(st||'rec')};
  if(e.st==='whip'&&snakeLong(e)){/* only the end of it (snakeSwing): it hits where it is drawn */const N=e.sn||[],S=snakeOf(e.def),n=N.length,q=N[n-1];
    if(!e.hit&&P.hp>0)for(let i=snakeFrom(e)+1;i<n;i++)if(Math.hypot(P.x-N[i][0],P.y-N[i][1])<snakeRad(S,i/(n-1))/16+.4){e.hit=1;if(hurtPlayer(e.def.dmg,e)){rest('stun');return}break}
    if(q&&Math.random()<dt*30)burst(q[0],q[1],2,'#4d3d80',2);if(e.k>=ATKS.whip)rest()}
  else if(e.st==='whip'){const f=Math.min(1,e.k/ATKS.whip);e.h=e.wa+(e.wd||1)*6.283*f;const R=atkTail(e),dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),b=e.h+Math.PI-(e.wd||1)*(e.def.snake?Math.min(1.1,d*.3):0);
    if(!e.hit&&d<R+.35&&Math.abs(angW(Math.atan2(dy,dx)-b))<.7&&P.hp>0){e.hit=1;if(hurtPlayer(e.def.dmg,e)){rest('stun');return}}
    if(Math.random()<dt*30)burst(e.x+Math.cos(b)*R*.8,e.y+Math.sin(b)*R*.8,2,'#4d3d80',2);if(f>=1){e.h=e.wa;rest()}}
  else if(e.k>.1){const R=e.r+ATKS.wide;shake=Math.max(shake,.4);sfx('thud');for(let i=0;i<14;i++){const a=i/14*6.283;burst(e.x+Math.cos(a)*R*.8,e.y+Math.sin(a)*R*.8,2,'#4d3d80',2.5)}if(Math.hypot(P.x-e.x,P.y-e.y)<R&&P.hp>0&&!P.fly)hurtPlayer(e.def.dmg,e);rest()}}
