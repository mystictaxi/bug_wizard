// HOW A BOSS FIGHT OPENS, the one way on every map: control is taken from him (black bars: render/cine-light.js), he walks by himself onto a mark, turns to the
// north and stands, and the boss makes its entrance before him: a dragon flies over his head, circles, lands a couple of tiles off and roars (creatures/dragons/dragon-fight.js). Then he has
// control again and it attacks. Everything else in play holds still meanwhile (update.js).
//   bossGo([x, y], put, D)   starts it (D: which dragon, to have it drawn beforehand). put() makes the boss (and any that come with it), once he stands on the mark
//   On an editor map the Boss trigger tool (src/editor/ed-boss.js) lays paint.play.boss = [{x, y, w, h, k, m: {x, y}}]: tiles that start it when he steps on
//   them, which boss (k), and his mark. Once only; dying before the boss is beaten sets it again. In the arena the mark is a little south of the middle.
const BSI={V:4.2/* tiles a second he walks */,TURN:.09/* s for each eighth he turns */,STAND:.35/* s he stands there before anything comes */,STUCK:.5/* s of getting nowhere before he stops where he is */,GRACE:.6/* s after he has control again before the boss does anything to him: every boss keeps to it */,ROOM:1024/* rows of the tilted view's sheet a boss that fills the view takes: made while he walks, not as it comes (tilt-gl.js) */,FIELD:[36,40]/* tiles across and down, a boss's battle ground: deeper than it is wide, as a boss comes at him from the north, and no wider than the camera can keep both of them in view (render/boss-cam.js) */,GAP:1.3/* tiles between him and its head once it is down */};
let bossCine=null;
/* what can be summoned: every dragon, and his own ones made from one. [kind, name] */
const bossKinds=()=>[...Object.values(DRAGONS).map(D=>[D.id,D.name]),...MON.vars.filter(v=>DRAGONS[v.base]).map(v=>['~'+v.id,v.name])];
/* which dragon a kind is (q: a trigger, which carries his own one with it) */
const bossBase=(k,q)=>DRAGONS[k]||DRAGONS[(k[0]==='~'&&(q&&q.mon||MON.vars.find(v=>'~'+v.id===k))||{}).base]||null;
function bossGo(m,put,D){if(bossCine){bossCine.put.push(put);return}jets.length=0;P.swordT=0;P.vx=P.vy=P.stagger=0;bossCine={ph:'walk',k:0,m,put:[put],way:bossWay(P.x,P.y,m[0],m[1])||[m],near:1e9,nT:0,D,n:0};TGL.room=BSI.ROOM}
/* where his mark is reached by: along the corners between tiles, which is as much room as his body needs, never through anything solid, over an edge or into water. null: there is no way */
function bossWay(x0,y0,x1,y1){const w=W+1,free=k=>!solid[k]&&!(water&&water[k])&&!wetTile(k%W+.5,((k/W)|0)+.5),ok=(x,y)=>x>0&&y>0&&x<W&&y<H&&free(x-1+(y-1)*W)&&free(x+(y-1)*W)&&free(x-1+y*W)&&free(x+y*W),lev=(a,b)=>canStep(a,b)&&canStep(b,a),
    near=(x,y)=>{const L=[];for(let b=-1;b<=2;b++)for(let a=-1;a<=2;a++){const i=Math.floor(x)+a,j=Math.floor(y)+b;if(ok(i,j))L.push([Math.hypot(i-x,j-y),i+j*w])}return L.sort((p,q)=>p[0]-q[0]).map(q=>q[1])},A=near(x0,y0)[0],B=near(x1,y1)[0];if(A===undefined||B===undefined)return null;
  const go=(x,y,a,b)=>ok(x+a,y+b)&&(!a||!b||ok(x+a,y)&&ok(x,y+b))&&(()=>{const k=x+y*W,q=x+a+(y+b)*W;return lev(k,q)&&lev(k-1-W,q-1-W)})(),d=new Float32Array(w*(H+1)).fill(1e9),Q=[[]];d[B]=0;Q[0].push(B);
  for(let s=0;s<Q.length&&d[A]>=s/10;s++)for(const k of Q[s]||[]){const x=k%w,y=(k/w)|0;if(Math.round(d[k]*10)!==s)continue;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if((a||b)&&go(x,y,a,b)){const q=k+a+b*w,v=d[k]+(a&&b?1.4:1);if(v<d[q]-.01){d[q]=v;const i=Math.round(v*10);(Q[i]||(Q[i]=[])).push(q)}}}
  if(d[A]>=1e9)return null;const L=[];let k=A;for(;;){L.push([k%w,(k/w)|0]);if(k===B)break;const x=k%w,y=(k/w)|0;let n=-1,v=d[k];for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if((a||b)&&go(x,y,a,b)&&d[k+a+b*w]<v){v=d[k+a+b*w];n=k+a+b*w}if(n<0)return null;k=n}
  L.push([x1,y1]);if(L.length>2&&Math.hypot(L[1][0]-x0,L[1][1]-y0)<1.2)L.shift();return L}
/* the view goes on following him, looking `up` tiles further north */
function cineFollow(dt,up=0){camX+=(P.x+ZOOM.ox-camX)*Math.min(1,dt*8);camY+=(P.y-(VIEW.on?0:52/TS)-.9+ZOOM.oy-up-camY)*Math.min(1,dt*8)}
/* he turns an eighth toward a facing: to the north, unless told another, as in every scene with a boss */const bossTurn=(to=6)=>{const d=P.d8??2;if(d!==to)P.d8=(d+((to-d+8)%8<=4?1:7))%8};
/* he follows something with his eyes as it goes round him, turning an eighth at a time; up: it is overhead, and he tips his head back to see it */
function bossWatch(x,y,up,dt){P.lookT=up?t+.1:0;if((P.watT=(P.watT||0)+dt)>=BSI.TURN){P.watT=0;bossTurn(plTurn(Math.atan2(y-P.y,x-P.x)))}}
function bossCineTick(dt){const C=bossCine;if(C.D)dragonReady(C.D,C.n++);C.k+=dt;shake=Math.max(0,shake-dt);fjStep(dt);
  if(C.ph==='walk'){const g=C.way[0],dx=g[0]-P.x,dy=g[1]-P.y,l=Math.hypot(dx,dy),last=C.way.length===1;
    let left=l;for(let i=1;i<C.way.length;i++)left+=Math.hypot(C.way[i][0]-C.way[i-1][0],C.way[i][1]-C.way[i-1][1]);if(left<C.near-.05){C.near=left;C.nT=0}else C.nT+=dt;
    if(l<(last?.08:.3)||last&&C.nT>.15&&l<.6){C.way.shift();C.near=1e9}if(!C.way.length||C.nT>BSI.STUCK){C.ph='turn';C.k=0;P.vx=P.vy=P.ix=P.iy=0}
    else{const v=Math.min(BSI.V,l/dt);P.ix=dx/(l||1);P.iy=dy/(l||1);P.vx=P.ix*v;P.vy=P.iy*v;P.x+=P.vx*dt;P.y+=P.vy*dt;pushSolid(P,PBODY)}updGait(dt)}
  else{P.vx=P.vy=P.ix=P.iy=0;updGait(dt);if((P.d8??2)!==6){if(C.k>=BSI.TURN){C.k=0;bossTurn()}}else if(C.k>=BSI.STAND){bossCine=null;for(const f of C.put)f()}}
  cineFollow(dt)}
// ---- on an editor map
const BSM=new Map();/* each trigger as it stands: {in: he is on it, done, e: what it summoned} */
/* he is free to be led off */const bossFree=()=>!P.fly&&!P.grabbed&&!P.gheld&&!P.lad&&!P.drop&&!P.plank&&!(P.hop>0);
function pmBossTick(){const L=(pmPlay()||{}).boss;if(!L||!L.length||state!=='play'||deathT>0)return;for(const q of L){let S=BSM.get(q);if(!S)BSM.set(q,S={});const on=pmIn(q,P.x,P.y);if(on&&!S.done&&!S.in){if(!bossFree())continue;S.done=1;bossGo([q.m.x,q.m.y],()=>{S.e=pmMake(q,q.k,q.m.x,q.m.y)},bossBase(q.k,q))}S.in=on}}
/* a death: a boss that was not beaten is gone, and waits to be summoned again (once he has stepped off the tiles, if he wakes on them) */
function pmBossBack(){bossCine=null;for(const[q,S]of BSM){S.in=pmIn(q,P.x,P.y);if(!(S.e&&S.e.length&&S.e.every(e=>e.hp<=0)))S.done=0}}
/* how big the ground round a spot is, [across, down]: straight out to what is solid each way */
function bossRoom(x,y){const i=Math.floor(x),j=Math.floor(y),go=(a,b)=>{let n=0;while(n<=60&&!isSolid(i+a*(n+1),j+b*(n+1)))n++;return n};return[go(-1,0)+go(1,0)+1,go(0,-1)+go(0,1)+1]}
/* the editor's Check (outdoors/painted-check.js, world/interior.js) */
function bossCheck(doc,add){const L=doc.paint.play&&doc.paint.play.boss||[];for(const q of L){const D=bossBase(q.k,q),k=Math.floor(q.m.x)+Math.floor(q.m.y)*W;
    if(sancAt(q.m.x,q.m.y))add('err','Worb\'s mark for a boss trigger is in a sanctuary, where no enemy can come',q.m.x,q.m.y);else if(solid[k])add('err','Worb\'s mark for a boss trigger is inside something solid',q.m.x,q.m.y);else if(!bossWay(q.x+q.w/2,q.y+q.h/2,q.m.x,q.m.y))add('warn','Worb can\'t walk from a boss trigger to his mark: he will stop on the way',q.m.x,q.m.y);
    if(!D)add('err','A boss trigger\'s boss is missing (deleted from your monsters?)',q.x+q.w/2,q.y+q.h/2);else{const[w,h]=bossRoom(q.m.x,q.m.y),[A,B]=BSI.FIELD;if(w>A+4||h>B+4)add('warn','The boss room is '+(w>60?'over 60':w)+' by '+(h>60?'over 60':h)+' tiles: bigger than '+A+' by '+B+', and he can get so far from the boss that the camera can\'t keep both in view',q.m.x,q.m.y);else if(w<Math.ceil(dragonHalf(D)*2))add('warn','The boss room is only '+w+' tiles across: the '+D.name.toLowerCase()+'\'s wings need '+Math.ceil(dragonHalf(D)*2),q.m.x,q.m.y)}if(D&&!dragonLand(D,q.m.x,q.m.y,Math.PI/2,2))add('warn','Not enough clear ground north of Worb\'s mark for the '+D.name.toLowerCase()+' to land in front of him: its body comes down about '+Math.round(dragonNose(D)+BSI.GAP)+' tiles north of the mark',q.m.x,q.m.y)}}
