// HOW ANY DRAGON FIGHTS. It holds its ground facing down the screen, drifting about a little, and its neck does the watching: it hardly ever turns. Every so
// often it takes one of its moves (dragon-moves.js), whichever suits where he is standing, or takes to the air. Which moves, in what order it flies, how
// it makes its entrance, its colours, size and numbers are that dragon's own few lines (green-dragon.js).
//   e.D its kind, e.st its state (one of DRS), e.k s in it, e.open what is still to come of its entrance, e.wg [left, right] hits its wings have taken
let dragons=[];const DRAGONS={};
/* a new dragon: its piece. D: {stats: its section of creatures.json, ramp, moves, flight, opening, NECK, WINGS, TAIL}; info: the piece's own label, bestiary ... */
function dragonKind(id,D,info){D=DRAGONS[id]={id,NECK:1,WINGS:1.12,TAIL:14,...D.stats,...D};const mine=()=>dragons.filter(e=>e.kind===id);
  return{kind:'creature',bug:id,ord:9,qord:9,queue:v=>dragonQueue(mine(),v),studio:[id],drawnBy:'drawDragon via bogFoeQueue (creatures/dragons/dragon-art.js)',
    foe:{list:mine,live:e=>e.st!=='die',at:e=>[e.x,e.y-.4],hurt:(e,d,b,q)=>hurtDragon(e,d,q),r:()=>D.R,body:e=>dragonBody(e),weak:e=>dragonFace(e),soft:e=>dragonWings(e),splash:[.4,.6,.7,1.1],update:dt=>dragonUpdate(mine(),dt)},
    dd:10,anims:[['idle','Idle, neck following'],['walk','Walk'],...[...D.moves,'torn',...(D.flight.length?['fly']:[])].map(m=>[m,DRM[m].label]),['die','Dying']],
    make:(x,y)=>dragonSpawn(x,y,id),pin:(e,ca,sa)=>dragonPin(e,ca,sa),...info}}
// ---- where its parts are in the map
/* x ahead and y to its right, art px, as a spot on the floor. It is drawn lying back into the view, shorter up and down the screen than across it: what reaches
   him is where he sees it, whichever way the floor is tilted */
const dragonOut=(e,x,y)=>{const c=Math.cos(e.h),s=Math.sin(e.h),k=e.D.SC/16,g=Math.min(1,DRG.GY/snakePress(e.x,e.y));return[e.x+(c*x-s*y)*k,e.y+(s*x+c*y)*k*g]};
/* its head: [x, y, how high, art px]. The mouth, f px on from it */
function dragonHead(e,f=10){const N=dragonLines(e),p=dragonOut(e,N.at[0]+Math.cos(N.yaw)*f,N.at[1]+Math.sin(N.yaw)*f);return[p[0],p[1],(N.at[2]-Math.sin(N.p)*f)*e.D.SC]}
/* its face, the weak spot, while it is down where a blow reaches it */
function dragonFace(e){const h=dragonHead(e);return h[2]<e.D.LOW?[h[0],h[1]-h[2]/32,.95,e.D.FACE]:null}
/* its wings while they lie spread, each to be hurt by itself: [x, y, r, which] */
function dragonWings(e){if(!DRS[e.st].spread)return null;const L=[];for(const s of[-1,1])if(dragonWhole(e,s<0?0:1))for(const[x,y]of[[4,30],[2,48],[-4,66],[-10,84]])L.push([...dragonOut(e,x,y*s),.95,s<0?0:1]);return L}
/* the thick of it, solid and hit like the rest: chest to rump, the root of the tail, and the neck where it lies low. The tail's end can be stepped over */
function dragonBody(e){const L=[[17,0,1.25],[-17,0,1.25]].map(([x,y,r])=>[...dragonOut(e,x,y),r]),N=dragonLines(e);for(let i=1;i<6;i++)L.push([...dragonOut(e,N.T[i][0],N.T[i][1]),N.T[i][3]*e.D.SC/16]);for(let i=2;i<N.L.length;i+=2){const c=N.L[i];if(c[2]*e.D.SC<e.D.LOW)L.push([...dragonOut(e,c[0],c[1]),c[3]*e.D.SC/16])}return L}
// ---- in the map
const dragonTo=(e,s)=>{e.st=s;e.k=0;e.hit=0};
/* it makes its entrance: a shadow that lands to the north of him, facing down the screen, wherever there is room for it nearest that */
function dragonSpawn(x,y,id='dragon'){const D=DRAGONS[id],e={kind:id,D,x,y,h:Math.PI/2,k:0,hp:D.HP,max:D.HP,r:D.R,flash:0,cd:1.2,fr:0,sd:1,aim:0,was:'',z:DRG.HIGH,high:1,air:1,open:D.opening.slice(),wg:[0,0],wT:[-9,-9],flT:rnd(...D.FLY)},free=(a,b)=>dragonFits(e,a,b,e.h)&&!dragons.some(o=>Math.hypot(o.x-a,o.y-b)<9),px=P.x,py=P.y-D.NEAR-.5;
  let q=null;for(let r=0;r<=12&&!q;r+=1)for(let i=0;i<(r?16:1)&&!q;i++){const a=i/16*6.283,b=px+Math.cos(a)*r,c=py+Math.sin(a)*r;if(Math.hypot(b-P.x,c-P.y)>5&&c<P.y-3&&free(b,c))q=[b,c]}if(q){e.x=q[0];e.y=q[1]}e.tg=e.up=[e.x,e.y,e.h];e.y=Math.max(2,e.y-D.COME);dragonTo(e,'come');dragons.push(e);return e}
/* q: which wing the blow landed on */
function hurtDragon(e,d,q){if(e.st==='die')return;e.hp-=d;if(q!==undefined&&dragonWhole(e,q)&&!(t-e.wT[q]<e.D.WGAP)){/* a hit on that wing; a flame held on it counts a few times a second */e.wT[q]=t;const was=dragonTorn(e,q);e.wg[q]++;if(dragonTorn(e,q)>was){/* it tears */const end=!dragonWhole(e,q),s=q?1:-1;sfx(end?'agony':'hgroan');sfx('crack');shake=Math.max(shake,end?.5:.25);for(const y of[30,55,80]){const[a,b]=dragonOut(e,0,y*s);if(end)splatter(a,b,1,null);burst(a,b,end?12:6,e.D.ramp.w[2],end?5:3)}if(end){dragonTo(e,'rec');e.k=-.6}}}
  if(!(e.flash>-.12))e.flash=.08/* flickers under the flame, not one solid red */;if(e.st==='rest'){e.open=[];dragonTo(e,'roar')}
  if(e.hp<=0){dragonTo(e,'die');bigKills++;manaKillDrop(e.x,e.y);bestNote(e.kind);award(e.kind);sfx('agony');shake=Math.max(shake,.7);for(const a of[-40,0,30]){const[x,y]=dragonOut(e,a,0);splatter(x,y,2,null);burst(x,y,20,e.D.ramp.b[2],5)}}}
/* room for the length of it: chest, middle and rump */
function dragonFits(e,x,y,h){const c=Math.cos(h)*e.D.SC/16,s=Math.sin(h)*e.D.SC/16;for(const a of[26,4,-26])for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const q=x+c*a+i*.85,w=y+s*a+j*.85;if(isSolid(Math.floor(q),Math.floor(w))||wetTile(q,w))return false}return true}
function dragonTurn(e,to,r,dt){const q=e.h+clamp(angW(to-e.h),-r*dt,r*dt);if(dragonFits(e,e.x,e.y,q)||!dragonFits(e,e.x,e.y,e.h))e.h=q}
function dragonStep(e,a,v,dt){const x=e.x+Math.cos(a)*v*dt,y=e.y+Math.sin(a)*v*dt,in0=!dragonFits(e,e.x,e.y,e.h);let go=0;if(in0||dragonFits(e,x,e.y,e.h)){e.x=clamp(x,3,W-3);go=1}if(in0||dragonFits(e,e.x,y,e.h)){e.y=clamp(y,3,H-3);go=1}if(go){e.mv=1;const o=Math.floor(e.fr);e.fr+=dt*v*e.D.BEAT;if(Math.floor(e.fr)!==o&&Math.floor(e.fr)&1){sfx('thud');if(Math.hypot(P.x-e.x,P.y-e.y)<8)shake=Math.max(shake,.1)}}return go}
/* its drawings made one at a time while it is still a shadow, so nothing waits for one in the fight: all it does it does facing one way */
const DRG_WARM=[['fold',0],['up',0],['open',0],['sweep',0],['fold',1],['fold',3],['down',0],['fold',4],['fold',5],['fold',6],['fold',7]];
function dragonWarm(e){e.wm=(e.wm||0)+1;const w=e.wm%4?null:DRG_WARM[e.wm/4-1];if(w)drgBare(e.D,dragonView({...e,h:Math.PI/2}).v,{fr:w[1],wing:w[0],dead:0,tl:0,tr:0})}
const dragonFlies=e=>e.D.flight.length&&(dragonWhole(e,0)||dragonWhole(e,1));
function dragonUpdate(L,dt){for(const e of L){e.flash-=dt;if(e.studio||e.pin)continue;const D=e.D;e.k+=dt;e.mv=0;dragonLimb(e,dt);if(!(e.wm>DRG_WARM.length*4))dragonWarm(e);
    /* what a state is told: where he is (d off, dif round from its heading, f that either way, x ahead and y to its right), and how to go on */
    const d=Math.hypot(P.x-e.x,P.y-e.y)||.01,toP=Math.atan2(P.y-e.y,P.x-e.x),dif=angW(toP-e.h),live=state==='play'&&P.hp>0,q={D,dt,d,toP,dif,f:Math.abs(dif),x:Math.cos(dif)*d,y:Math.sin(dif)*d,live,lost:e.calm||e.harmless||terrLost(e)||!live,
      to:s=>dragonTo(e,s),done:()=>{dragonTo(e,'rec');e.cd=rnd(...D.REST)}/* a move is over */,next:()=>dragonTo(e,e.open.shift()||'walk')/* on with its entrance, or into the fight */};
    e.flT-=dt;e.high=e.z>24?1:0;e.air=e.z>8?1:0;/* what is behind or beside it, it is quicker to answer */e.cd-=dt*(q.f>D.FRONT&&d<7?2:1);
    if(e.push>0&&(e.pT-=dt)<=0){e.push--;e.pT=.14;if(live&&!P.gheld)dragonShove(e.pA,D.BLOW)}
    const S=DRS[e.st];if(S.watch)e.aim=!q.lost&&d<18?clamp(dif,-DRG_REACH,DRG_REACH):0;/* its neck watches him, whatever its body does */S.tick(e,q)}
  if(dragons.some(e=>e.gone))dragons=dragons.filter(e=>!e.gone)}
/* it keeps the way it faces and shifts about: here and there in front of him, toward him when he is off, never round after him. He keeps out of its front for
   long: it takes off, to come down facing him again. With no wing left to do that, or to keep him off, it has to turn, slowly */
function dragonDrift(e,{D,dt,d,f,toP}){e.bT=f>D.FRONT?(e.bT||0)+dt:0;if(e.bT>D.PATIENT){if(dragonFlies(e))e.flT=0;else{dragonTurn(e,toP,D.TURN,dt);e.mv=1;e.fr+=dt*2.4}return}if(f>D.FRONT&&d<8)return;
  if(!e.go||(e.gT-=dt)<=0){e.gT=rnd(1.2,2.8);e.go=Math.random()<.3?null:[rnd(-3.5,3.5),rnd(-1.2,1.6)];if(!e.go){e.go=[0,0,1]}}
  const c=Math.cos(e.h),s=Math.sin(e.h),q=D.NEAR+e.go[1],x=P.x-c*q-s*e.go[0]-e.x,y=P.y-s*q+c*e.go[0]-e.y,l=Math.hypot(x,y);if(l<.5||e.go[2]&&l<4)return;let a=Math.atan2(y,x);if(l>4&&!sightClr(e.x,e.y,P.x,P.y)){const[i,j]=steerH(e.x,e.y,P.x,P.y);a=Math.atan2(j,i)}dragonStep(e,a,D.V*(Math.cos(a-e.h)<-.3?.6:1),dt)}
/* which move: the ones that suit where he is, by how much; one that guards (its side, its back) goes before the rest; not the same one again if there is another */
function dragonPick(e,q){if(e.flT<=0&&dragonFlies(e)){q.to('lift');return}let L=[];for(const m of q.D.moves){const w=DRM[m].when(e,q);if(w>0)L.push([m,w])}
  if(L.some(l=>DRM[l[0]].guard))L=L.filter(l=>DRM[l[0]].guard);if(L.length>1)L=L.filter(l=>l[0]!==e.was);let r=Math.random()*L.reduce((n,l)=>n+l[1],0);const m=(L.find(l=>(r-=l[1])<0)||L[0]||[])[0];if(!m)return;e.was=m;e.sd=q.dif>0?1:-1;const M=DRM[m];if(M.begin)M.begin(e,q);q.to(M.start)}
// ---- what the moves use
/* its fire, from its mouth as that is held now (fx/foe-flame.js) */
function dragonFire(e,a,d,dt,R=e.D.FIRE_R){const h=dragonHead(e,24);foeFlame({x:h[0],y:h[1],z:h[2]/16,a,D:Math.max(1,Math.min(d,Math.hypot(P.x-h[0],P.y-h[1]))),R,V:e.D.FIRE_V,wm:e.D.FIRE_W,dmg:e.D.BURN,e},dt)}
/* dust off the ground under its rising wings: the warning of a gust, or that it is off */
function dragonDust(e,dt){if((e.du=(e.du||0)-dt)>0)return;e.du=.09;const a=Math.random()*6.283;burst(e.x+Math.cos(a)*rnd(2,4),e.y+Math.sin(a)*rnd(2,3.4),3,'#4a3a2a',3)}
/* its fire licking at its jaws, before it comes */
function dragonEmber(e,dt){const h=dragonHead(e,20);e.em=(e.em||0)+dt*50*Math.min(1,.3+e.k/e.D.PWIND);while(e.em>=1){e.em--;FJ.W.push({x:h[0]+rnd(-.2,.2),y:h[1]+.05,h:h[2]/16+rnd(-.1,.15),vx:rnd(-6,6)/16,vy:0,vh:rnd(16,34)/16,age:0,life:rnd(.2,.36),r0:rnd(1.6,3),hh:1.05})}}
function dragonShove(a,v){P.vx=Math.cos(a)*v;P.vy=Math.sin(a)*v;P.stagger=.35;P.hop=Math.max(P.hop||0,.2)}
/* where it comes down: right under its shadow if the length of it fits there, facing down the screen if it can; else the nearest place that will take it; else where it took off */
function dragonSpot(e){for(let r=0;r<=4;r+=.5)for(let i=0;i<(r?12:1);i++){const a=i/12*6.283,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;for(let k=0;k<8;k++){const h=Math.PI/2+(k&1?-1:1)*Math.ceil(k/2)*Math.PI/4;if(dragonFits(e,x,y,h)){e.tg=[x,y,h];return}}}e.tg=e.up.slice()}
// ---- the studio's: turned to him, the chosen action looped
function dragonPin(e,ca,sa){const S=STUDIO,a=S.anim||'idle',D=e.D,M=DRM[a];e.x=S.cx;e.y=S.cy;e.h=Math.atan2(sa,ca);e.hp=e.max;e.near=0;e.sd=1;e.open=[];const w=a==='torn'?Math.floor((e.sT||0)/2.4)%4*D.WTEAR:0;e.wg=[w,w];
  {/* he stands off its shoulder, so both are on the screen whichever way it faces */const h=e.h+.8;P.x=S.cx+Math.cos(h)*5.4;P.y=S.cy+Math.sin(h)*5.4}if(S.pause)return;e.mv=0;e.z=0;e.sT=(e.sT||0)+S.dt;e.aim=a==='idle'?Math.sin(e.sT*.8)*1.1:0;
  if(M){const L=M.show(D);let q=e.sk=((e.sk||0)+S.dt)%L.reduce((n,l)=>n+l[1],0);for(const[s,l]of L){e.st=s;e.k=q;if(q<l)break;q-=l}const T=DRS[e.st];if(T.show)T.show(e,D,S.dt);else if(T.air)e.z=DRG.HIGH}else{e.st=a==='die'?'die':'walk';e.k=0}
  if(a==='walk'){e.mv=1;e.fr=(e.fr||0)+S.dt*4}dragonLimb(e,S.dt)}
