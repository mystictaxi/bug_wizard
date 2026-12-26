// HOW ANY DRAGON FIGHTS. It holds its ground facing down the screen, drifting about a little, and its neck does the watching: it hardly ever turns. Every so
// often it takes one of its moves (dragon-moves.js), whichever suits where he is standing, or takes to the air. Which moves, in what order it flies, how
// it makes its entrance, its colours, size and numbers are that dragon's own few lines (green-dragon.js).
// It meets him on the ground and fights there with all it has till it has been hit FLEE times. Then it takes to the air, and he has to last through what it sends down at him (dragon-air.js);
// it comes down again to roar in his face, its wings on the ground, and that is his time to hurt it (taunt): its head, any time that is down in reach, or a wing: the frost core
// freezes that in a moment, and then the blade breaks it, a few blows before it tears itself loose and is off again. All of it comes off its one life, in whatever order he likes. With both wings broken it stays down for good.
// Any other blow barely scratches it, and fire does nothing to it at all. Its head can be frozen too: that knocks it senseless for a while.
//   e.D its kind, e.st its state (one of DRS), e.k s in it, e.open what is still to come of its entrance, e.wg [left, right] hits its wings have taken, e.lay s its wings will lie on the ground yet and hold it there, e.cr blows on the ice since that wing froze, e.sp blows it has taken, e.loop it has been up in the air: from then on it lives there, e.ch {0, 1, face} how much frost is on each, e.ice which of them is frozen
let dragons=[];const DRAGONS={};
/* how many times the size its shapes and the lengths in this code were measured at (D.SC 1.15); its own numbers in creatures.json are what they are */const drgK=D=>D.SC/1.15;
/* a new dragon: its piece. D: {stats: its section of creatures.json, ramp, moves, flight, opening, NECK, WINGS, TAIL}; info: the piece's own label, bestiary ... */
function dragonKind(id,D,info){D=DRAGONS[id]={id,HOLD:'prowl',NECK:1,WINGS:1.12,TAIL:14,...D.stats,...D};D.ramp.wl=D.ramp.w;D.ramp.vl=D.ramp.v;for(const m of['b','g','y','z'])D.ramp[m+'l']=D.ramp[m+'r']=D.ramp[m]/* a wing's own bones and skin */;for(const m of['b','g','s'])D.ramp[m+'t']=D.ramp[m]/* the end of its tail */;const mine=()=>dragons.filter(e=>e.kind===id);
  return{kind:'creature',bug:id,ord:9,qord:9,queue:v=>dragonQueue(mine(),v),studio:[id],drawnBy:'drawDragon via bogFoeQueue (creatures/dragons/dragon-art.js)',
    foe:{list:mine,clear:()=>{dragons=dragons.filter(e=>e.kind!==id)},live:e=>e.hp>0,corpse:e=>e.hp>0?null:dragonBody(e),at:e=>[e.x,e.y-.4],immune:['fire','bolt']/* only frost bites on it */,hurt:(e,d,b,q,el)=>hurtDragon(e,d,q,el),r:()=>D.R,body:e=>dragonBody(e),shove:1,chill:(e,n,near)=>dragonChilled(e,n,near),weak:e=>dragonFace(e),soft:e=>dragonWings(e),bars:e=>dragonBars(e),view:e=>dragonSeen(e),splash:[.4,.6,.7,1.1],update:dt=>dragonUpdate(mine(),dt)},
    dd:10,anims:[['idle','Idle, neck following'],['walk','Walk'],...[...D.moves,'speak','bellow','torn','ice','howl','reel','flinch','stun',...(D.flight.length?['fly',...D.flight.flat().filter((m,i,L)=>m!=='stomp'&&L.indexOf(m)===i)]:[])].map(m=>[m,DRM[m].label]),['death','Dying']],
    make:(x,y)=>dragonSpawn(x,y,id),pin:(e,ca,sa)=>dragonPin(e,ca,sa),...info}}
// ---- where its parts are in the map
/* x ahead and y to its right, art px, as a spot on the floor. It is drawn lying back into the view, shorter up and down the screen than across it: what reaches
   him is where he sees it, whichever way the floor is tilted */
const dragonShort=e=>Math.min(1,DRG.GY/dragonRows(e,e.x,e.y)),dragonOut=(e,x,y)=>{const c=Math.cos(e.h),s=Math.sin(e.h),k=e.D.SC/16,g=dragonShort(e);return[e.x+(c*x-s*y)*k,e.y+(s*x+c*y)*k*g]};
/* its head: [x, y, how high, art px]. The mouth, f px on from it */
function dragonHead(e,f=10){const N=dragonLines(e),p=dragonOut(e,N.at[0]+Math.cos(N.yaw)*f,N.at[1]+Math.sin(N.yaw)*f);return[p[0],p[1],(N.at[2]-Math.sin(N.p+(N.o>1.5?.4:0)/* between its jaws, not at its nose, when they are wide open */)*f)*e.D.SC]}
/* its face, the weak spot, once its wings are broken: while it has left itself open (a state's `open`), or is frozen, and it is down where a blow reaches it */
/* where all its fire comes from: the back of its open mouth, between its jaws (the red of it, drgNeck), never the end of its jaw. DRG_THR: how far back from there that is, tiles before D.SC: a stream of it goes on that much longer, to end where it would */
const DRG_THR=20/16;function dragonThroat(e){const N=dragonLines(e),q=N.p+N.o*.3,[f,u]=e.z>8?[3.4,1.1]/* up there we look further in under its tipped back snout */:[7.8,-2.8],h=f*Math.cos(q)+u*Math.sin(q),p=dragonOut(e,N.at[0]+Math.cos(N.yaw)*h,N.at[1]+Math.sin(N.yaw)*h),a=tiltCards()?tfYaw():0,row=(p[1]-e.y)*Math.cos(a)-(p[0]-e.x)*Math.sin(a);return[p[0],p[1],(N.at[2]+u*Math.cos(q)-f*Math.sin(q))*e.D.SC+row*16*(dragonRows(e,P.x,P.y)-DRG.GY)/* its picture lies back into the view more than the ground does: up by as much, or the fire hung below its mouth */]}
function dragonFace(e){if(e.z>8||e.hp<=0)return null;const h=dragonHead(e);return h[2]<e.D.LOW?[h[0],h[1]-h[2]/32,.95*drgK(e.D),e.D.FACE,'face']:null}
/* its wings while they lie spread, flat along the ground, each to be hurt by itself: [x, y, r, which], all over the skin of it */
const DRG_SPREAD=[[16,32],[30,62],[32,94],[26,126],[14,152],[-14,36],[-8,68],[-10,100],[-22,132],[-42,48],[-46,80],[-52,108]];
function dragonWings(e){if(e.hp<=0||!DRS[e.st].spread&&!(e.lay>0)||e.st==='gust'&&e.k<e.D.WFALL/* still on their way down */)return null;const L=[];for(const s of[-1,1])if(dragonWhole(e,s<0?0:1))for(const[x,y]of DRG_SPREAD)L.push([...dragonOut(e,x,y*s),1.3*drgK(e.D),s<0?0:1]);return L}
/* the thick of it, solid and hit like the rest: chest to rump, its four feet, all of the tail to its tip, and the neck where it lies low */
function dragonBody(e){const K=drgK(e.D),L=[[17,0,1.25],[-17,0,1.25],[24,33,.45],[24,-33,.45],[-20,33,.45],[-20,-33,.45]].map(([x,y,r])=>[...dragonOut(e,x,y),r*K]),N=dragonLines(e);for(let i=1;i<N.T.length-(e.hp>0?0:DRG_TIP);i++)for(const f of K>1?[.33,.67,1]:[.5,1]/* no gap to slip through between two joints */){const a=N.T[i-1],b=N.T[i],m=q=>a[q]+(b[q]-a[q])*f;L.push([...dragonOut(e,m(0),m(1)),Math.max(.45,m(3)*e.D.SC/16)])}for(let i=2;i<N.L.length;i+=2){const c=N.L[i];if(c[2]*e.D.SC<e.D.LOW)L.push([...dragonOut(e,c[0],c[1]),c[3]*e.D.SC/16])}for(const[f,r]of[[-4,.7],[8,.75],[20,.55]]){const h=dragonHead(e,f);if(h[2]<e.D.LOW)L.push([h[0],h[1],r*K])}/* and a wing laid along the ground: there is no running under it, only round it */if(!(e.push>0))for(const w of dragonWings(e)||[])L.push([w[0],w[1],K]);return L}
/* which way and how far he is from the root of its neck, as it is drawn: [radians off its heading, art px] */
function dragonOff(e){const c=Math.cos(e.h),s=Math.sin(e.h),k=16/e.D.SC,g=dragonShort(e),dx=(P.x-e.x)*k,dy=(P.y-e.y)*k/g,x=c*dx+s*dy-DRG_ROOT[0],y=c*dy-s*dx;return[Math.atan2(y,x),Math.hypot(x,y)]}
/* its neck turned to him as far as it goes; right behind it he is as near one way as the other, so it stays on the side it is on */
function dragonAim(e){const a=dragonOff(e)[0];return clamp(Math.abs(a)>2.3&&a*(e.aim||0)<0?-Math.sign(a)*DRG_REACH:a,-DRG_REACH,DRG_REACH)}
/* and how far out it has to reach for its jaws to close on him, against how long the neck is in that stance */
function dragonReach(e,neck,short=0){const V=DRG_NECK[neck];let l=14;V.q.forEach((q,i)=>l+=Math.cos(q)*V.n[i]*e.D.NECK);return clamp((dragonOff(e)[1]-short)/l,.5,1.55)}
/* nothing stands between him and its head */
const dragonSees=e=>{const h=dragonHead(e);return sightClr(h[0],h[1],P.x,P.y)||sightClr(e.x,e.y,P.x,P.y)};
/* he has come within reach of its jaws: it goes for him there and then */
const dragonNearHead=e=>{const h=dragonHead(e);return Math.hypot(P.x-h[0],P.y-h[1])<e.D.NIP};
// ---- in the map
const dragonTo=(e,s)=>{e.st=s;e.k=0;e.hit=0};
/* how far ahead of its middle its snout is, tiles, its neck out along the ground as it lands */const dragonNose=D=>D.LANDS;
/* where it can come down with its snout GAP tiles off a spot, facing h: straight before it, or as near that as there is room, r tiles at most; [x, y] or null */
function dragonLand(D,x,y,h,r1,free=()=>1){const n=dragonNose(D)+BSI.GAP,x0=x-Math.cos(h)*n,y0=y-Math.sin(h)*n;for(let r=0;r<=r1;r+=.5)for(let i=0;i<(r?16:1);i++){const a=i/16*6.283,b=x0+Math.cos(a)*r,c=y0+Math.sin(a)*r;if((x-b)*Math.cos(h)+(y-c)*Math.sin(h)>=n-1&&dragonFits({D},b,c,h)&&free(b,c)){const m=dragonMid({D},b,c);return dragonFits({D},m,c,h)&&free(m,c)?[m,c]:[b,c]}}return null}
/* it makes its entrance: a shadow that lands to the north of him, facing down the screen, its head a couple of tiles short of him; where there is no room for that, as near it as it can. The first of them has play held still for it, from the moment it is seen till it has roared (e.intro: dragonCineTick) */
function dragonSpawn(x,y,id='dragon'){const D=DRAGONS[id],e={kind:id,D,x,y,h:Math.PI/2,k:0,hp:D.HP,max:D.HP,r:D.R,flash:0,cd:1.2,sd:1,aim:0,was:'',z:DRG.HIGH,high:1,air:1,open:D.opening.slice(),wg:[0,0],wT:[-9,-9],sp:0,ch:{0:0,1:0,face:0},cT:-9,lT:-9,ice:null},apart=(a,b)=>!dragons.some(o=>Math.hypot(o.x-a,o.y-b)<9*drgK(D)),free=(a,b)=>dragonFits(e,a,b,e.h)&&apart(a,b),px=P.x,py=P.y-D.NEAR-.5;
  if(dragons.some(o=>o.hp>0))e.open=[];else{e.intro=1;dragonCine=e}let q=dragonLand(D,P.x,P.y,e.h,5,apart);for(let r=0;r<=12&&!q;r+=1)for(let i=0;i<(r?16:1)&&!q;i++){const a=i/16*6.283,b=px+Math.cos(a)*r,c=py+Math.sin(a)*r;if(Math.hypot(b-P.x,c-P.y)>D.NEAR-2&&c<P.y-3&&free(b,c))q=[b,c]}if(q){e.x=q[0];e.y=q[1]}e.tg=e.up=[e.x,e.y,e.h];e.y=Math.max(2,e.y-D.COME);if(e.intro)e.h=-Math.PI/2/* it comes over his head to the north first: its neck and tail lie that way from the start */;dragonTo(e,e.intro?'over':'come');dragons.push(e);return e}
/* can it still fly, or is it down for good */
const dragonStage=e=>dragonWhole(e,0)||dragonWhole(e,1)?'wings':'head';
/* its life, across the foot of the screen, once it has lost any; its wings' own bars, and the frost on it, are over them (dragonMarks) */
function dragonBars(e){return e.hp>0&&e.hp<e.max?[{f:e.hp/e.max,n:DRAGONS[e.kind].name}]:null}
/* the ice bursts off it */
function dragonShatter(e){if(e.ice==null)return;const p=e.ice==='face'?[-8,4,16].map(f=>dragonHead(e,f)):[30,60,90,120].map(y=>dragonOut(e,y<100?14:0,y*(e.ice?1:-1)));for(const[x,y]of p){burst(x,y,8,'#a4d0fc',5);burst(x,y,5,'#6cb4ff',4)}sfx('crack');e.ice=null}
/* frost it has been spared for a while melts off it again */
function dragonThaw(e,dt){for(const k in e.ch)if(e.ch[k]>0&&(e.ch[k]=Math.max(0,e.ch[k]-e.D.MELT*dt))===0&&!(e.z>0))dragonSnort(e)}
/* an angry snort: smoke out of both nostrils */
function dragonSnort(e){const h=dragonHead(e,26);sfx('hgroan');for(let i=0;i<10;i++){const s=i&1?1:-1;FJ.sm.push({x:h[0]+s*.25,y:h[1],h:h[2]/16+rnd(0,.2),vx:s*rnd(.5,1.8),vh:rnd(.5,1.3),age:0,life:rnd(.5,1),r0:rnd(1.5,2.5)})}}
/* q: where the blow landed: which wing, or 'face'. el: 'cold' for the frost core's magic (its fire never gets this far: foe.immune), which comes in many small bits
   at once: together they count a few times a second */
function hurtDragon(e,d,q,el){if(e.hp<=0)return;const D=e.D,cold=el==='cold',face=q==='face';if(cold){if(t-e.lT<D.WGAP)return;e.lT=t}
  /* a blow to its head goes in; its hide turns nearly all of any other */else e.hp-=face?d:d*D.HIDE;e.pk=1;e.sp+=cold?D.FLEE_F:1;
  if(face||q!==undefined&&dragonWhole(e,q)){const n=e.ice===q;/* frost only freezes: it is the blade that breaks the ice */if(!face&&n!==cold){e.wT[q]=t;e.cold=cold}
    if(n){if(!cold&&!face){/* what is done to a wing comes off its life too: a broken one costs it WLIFE of it */e.hp-=e.max*D.WLIFE/D.WING;dragonCrack(e,q,1);if(e.ice===q&&++e.cr>=D.CRACKS&&e.lay>0){/* that hurt: it tears itself loose */e.lay=0;dragonTo(e,'wake')}}}else if(cold)dragonCold(e,q,1)}
  if(cold)return dragonStir(e);
  /* a blade in the face knocks its head aside, and with it whatever it was about to do; not again for FLIN_T s, or it could be held there */if(face&&!(e.flnT>t)&&/^(walk|rec|taunt|hawk|bwind|sprawl)$/.test(e.st)){e.flnT=t+D.FLIN_T;sfx('hgroan');dragonTo(e,'flinch')}
  if(!(e.flash>-.12))e.flash=.08/* flickers under the flame, not one solid red */;dragonStir(e);
  if(e.hp<=0){dragonDies(e);bigKills++;manaKillDrop(e.x,e.y);bestNote(e.kind);award(e.kind);shake=Math.max(shake,.7);for(const a of[-40,0,30]){const[x,y]=dragonOut(e,a,0);splatter(x,y,2,null);burst(x,y,20,e.D.ramp.b[2],5)}}}
/* its life is out: a scene (dragonScene), the bars come in and he is held where he is. What it had in the air is gone, and both its wings are done for */
function dragonDies(e){Object.assign(e,{hp:0,intro:0,open:[],lay:0,push:0,wu:0,ch:{0:0,1:0,face:0},wg:[e.D.WING,e.D.WING],z:0,air:0,high:0});dragonTo(e,'last');foeBalls=[];jets.length=0;P.swordT=0;P.stagger=0;dragonCine=e}
/* one brought in only to be seen dying (the arena's button): down before him with a wing in ice, and the last blow struck */
function dragonShowDeath(id){const e=dragonSpawn(P.x,P.y,id);dragonCine=null;Object.assign(e,{intro:0,open:[],x:e.tg[0],y:e.tg[1],h:DRG_S,z:0,air:0,high:0,N:null,ice:0});for(let i=0;i<10&&P.y-e.y>dragonNose(e.D)+1;i++)dragonStep(e,DRG_S,.3,1)/* as near him as where he would have struck it from */;dragonTo(e,'walk');hurtBogFoe(e,e.max*9,0,'face')}
/* which way its neck comes to lie as it drops: `from` as it is, or off to one side, clear of him and of walls, as little as will do */
function dragonRest(e,from){let b=-1e9,g=from;for(const a of[from,.35,-.35,.8,-.8,1.3,-1.3,1.8,-1.8].sort((p,q)=>Math.abs(p-from)-Math.abs(q-from))){const q={...e,st:'die',N:drgLimbs(e.D,'dead',e.h)};for(let i=0;i<14;i++)drgLimbStep(e.D,q.N,{neck:'dead',aim:a,now:1,h:e.h,dead:1});let c=9;for(const[x,y,r]of dragonBody(q))c=Math.min(c,Math.hypot(P.x-x,P.y-y)-r-PBODY);for(const f of[-4,8,20]){const h=dragonHead(q,f);if(isSolid(Math.floor(h[0]),Math.floor(h[1])))c-=5}if(c>.4)return a;if(c>b){b=c;g=a}}return g}
/* n hits of frost on a part that can freeze now */
function dragonCold(e,q,n){if(e.ice!=null||e.st==='wake'||e.st==='lift')return;e.cT=t;if((e.ch[q]+=n)>=dragonChill(e,q))dragonFreeze(e,q)}
/* a frost bomb: that many on each wing it reaches, and on its head if that is down (foe.chill) */
function dragonChilled(e,n,near){const on=new Set();for(const w of[...dragonWings(e)||[],dragonFace(e)])if(w){const q=w[4]||w[3];if(!on.has(q)&&near(w[0],w[1],w[2]))on.add(q)}if(!on.size)return;e.pk=1;e.sp+=e.D.FLEE_F*n;for(const q of on){if(q!=='face'&&e.ice!==q){e.wT[q]=t;e.cold=true}dragonCold(e,q,n)}dragonStir(e)}
/* left alone till now */const dragonStir=e=>{if(e.st==='rest'){e.open=[];dragonTo(e,'roar')}};
/* how many of its wings are broken */const dragonBroke=e=>2-dragonWhole(e,0)-dragonWhole(e,1);
/* its wings lie flat on the ground for s more, or one is frozen to it: that holds the whole of its body where it is, but not its neck and head, which go on at him with fire and teeth (e.lay s left; its moves marked `head`) */
function dragonLie(e,s){e.lay=s;e.cr=0;e.cd=rnd(...e.D.HELD)*.5;dragonTo(e,'walk')}
/* is it time it was in the air? It meets him on the ground, and stays there till he has hit it FLEE times (e.sp); from then on (e.loop) it only comes down to roar at him, and is off again as soon as its wings are its own. With both of them broken, never again */
function dragonOff2Air(e){if(!dragonFlies(e)||e.intro||e.lay>0||!e.loop&&e.sp<e.D.FLEE)return 0;e.open=[];dragonTo(e,'lift');return 1}
/* how much frost that takes */const dragonChill=(e,q)=>q==='face'?e.D.CHILL_F:e.D.CHILL;
/* enough frost: that wing is ice and it is held there, or its head is, and it is knocked senseless */
function dragonFreeze(e,q){e.lay=0;e.ch[q]=0;e.ice=q;e.push=0;dragonTo(e,q==='face'?'stun':'ice');if(q==='face')sfx('dyelp')/* a wing: it howls (howl) */;sfx('crack');shake=Math.max(shake,.35);const[x,y]=q==='face'?dragonHead(e):dragonOut(e,10,q?70:-70);burst(x,y,18,'#a4d0fc',5)}
/* n hits on a frozen wing: it tears at each third of them, and at the last is ruined */
function dragonCrack(e,q,n){const was=dragonTorn(e,q);e.wg[q]+=n;if(dragonTorn(e,q)===was)return;const end=!dragonWhole(e,q),s=q?1:-1;if(!end)sfx('hgroan')/* broken: it cries out as it reels (reel) */;sfx('crack');shake=Math.max(shake,end?.5:.25);for(const y of[30,55,80]){const[a,b]=dragonOut(e,0,y*s);if(end)splatter(a,b,1,null);burst(a,b,end?12:6,e.D.ramp.w[2],end?5:3)}if(end){e.lay=0;dragonShatter(e);dragonTo(e,'reel')}}
/* room for the length of it: chest, middle and rump */
function dragonFits(e,x,y,h){const c=Math.cos(h)*e.D.SC/16,s=Math.sin(h)*e.D.SC/16,m=.85*drgK(e.D);for(const a of[26,4,-26])for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const q=x+c*a+i*m,w=y+s*a+j*m;if(isSolid(Math.floor(q),Math.floor(w))||wetTile(q,w))return false}return true}
/* A DRAGON FACES SOUTH, down the screen, in all it does: on the ground it never turns, it comes down facing south, and from the air it comes out of the north. dragonSouth: a heading, brought to within .8 of that.
   DRG_SIDE: how far round from there its head will strike or spit, a little past straight out to the side; behind that he has its wings and tail to reckon with */
const DRG_S=Math.PI/2,DRG_SIDE=2.1,dragonSouth=a=>DRG_S+clamp(angW(a-DRG_S),-.8,.8);
function dragonStep(e,a,v,dt){if(e.lay>0)return 0;const x=e.x+Math.cos(a)*v*dt,y=e.y+Math.sin(a)*v*dt,in0=!dragonFits(e,e.x,e.y,e.h);let go=0;if(in0||dragonFits(e,x,e.y,e.h)){e.x=clamp(x,3,W-3);go=1}if(in0||dragonFits(e,e.x,y,e.h)){e.y=clamp(y,3,H-3);go=1}return go}
/* its wings lie most of the way across its battle ground (BSI.FIELD), so it lets them down in the middle of it: x, brought to where they go in between the walls to either side of there (only for walls about that far apart, not a rock near by) */
const dragonHalf=D=>(11+141*D.WINGS)*D.SC/16;
function dragonMid(e,x,y){const w=dragonHalf(e.D),j=Math.floor(y),far=s=>{let i=Math.floor(x);for(let n=0;n<w*2&&!isSolid(i,j);n++)i+=s;return s<0?i+1:i};if(isSolid(Math.floor(x),j))return x;const a=far(-1),b=far(1);return b-a<w*2-3?x:b-a<w*2?(a+b)/2:clamp(x,a+w,b-w)}
/* and gets itself there, a step at a time, v tiles a second */
function dragonCentre(e,v,dt){const d=dragonMid(e,e.x,e.y)-e.x;if(Math.abs(d)>.1)dragonStep(e,d>0?0:Math.PI,Math.min(v,Math.abs(d)/dt),dt)}
/* how far it is from its middle to the wall behind it, art px of its own space: its tail lies along the foot of that, not in it (drgLimbStep). null: none near */
function dragonBack(e){if(e.z>8)return null;const r=dragonBehind(e,17*drgK(e.D));return r===null?null:r*16/e.D.SC/(Math.abs(Math.sin(e.h))>.7?dragonShort(e):1)-(e.hp>0?0:30)/* dead it lies on the floor, and the height of it is drawn away from us */}
/* the same in tiles, as far as `far`. DRG_REAR: how much it takes to lie down dead with none of it, its rump and the spread of its wings, in the wall */
const DRG_REAR=6.4,dragonBehind=(e,far)=>{const c=Math.cos(e.h),s=Math.sin(e.h);for(let r=.5;r<far;r+=.25)if(isSolid(Math.floor(e.x-c*r),Math.floor(e.y-s*r)))return r;return null},dragonTight=e=>dragonBehind(e,DRG_REAR*drgK(e.D))!==null;
/* its drawings made one at a time while it is still a shadow, so nothing waits for one in the fight: all it does it does facing one way */
const DRG_WARM=[['fold',0],['up',0],['rise',0],['smear',0],['bump',0],['open',0],['sweep',0],['down',0],['open',8],['down',8],['smear',8],['up',8],['sweep',0,1]];
/* and before it is there at all, while he walks to his mark: how it looks as it comes over his head, one drawing a frame */
function dragonReady(D,i){const W=DRG_OVER.W,n=i%4?-1:i/4;if(n<0||n>=W.length*2)return;if(n>=W.length)return void drgBare(D,0,{fr:8,wing:W[n-W.length],dead:0,tl:0,tr:0});const e={D,x:P.x,y:P.y,z:D.SWOOP,h:-Math.PI/2,k:0,st:'over',air:1,wg:[0,0],wT:[-9,-9],sp:0,sd:1,ch:{0:0,1:0,face:0},cT:-9,lT:-9,ice:null};e.pz={...dragonPose(e),wing:W[n]};dragonArt(e)}
function dragonWarm(e){const V=dragonView(e),k=V.v+'|'+dragonTorn(e,0)+dragonTorn(e,1);if(e.wk!==k){e.wk=k;e.wm=0}/* once more when it has come to look otherwise */if(e.wm>DRG_WARM.length*4)return;e.wm++;const w=e.wm%4?null:DRG_WARM[e.wm/4-1];if(w)drgBare(e.D,V.v,drgMir({fr:w[1],wing:w[0],dead:w[2]||0,tl:dragonTorn(e,0),tr:dragonTorn(e,1)},V.mir))}
const dragonFlies=e=>e.D.flight.length&&(dragonWhole(e,0)||dragonWhole(e,1));
/* its entrance (e.intro), and its death (dragonDies): play holds still till it is over, like any other scene, and only it moves; then he has control again and it comes for him */
let dragonCine=null;const dragonScene=()=>dragonCine&&dragons.includes(dragonCine)&&(dragonCine.intro||dragonCine.hp<=0&&dragonCine.st!=='die')&&!dragonCine.studio&&!dragonCine.pin&&P.hp>0?dragonCine:dragonCine=null;
function dragonCineTick(dt){const e=dragonCine;P.vx=P.vy=P.ix=P.iy=0;if(e.intro)e.st==='over'&&e.y>P.y?bossWatch(P.x,P.y-1,0,dt)/* he stands facing north until it has passed over his head */:bossWatch(e.x,e.y,e.z>2,dt)/* then he watches it, round its circle and down */;else if((e.pt=(e.pt||0)+dt)>=BSI.TURN){e.pt=0;bossTurn()}updGait(dt);fjStep(dt);shake=Math.max(0,shake-dt);dragonUpdate([e],dt);if(e.hp<=0)crowdHold(P.x,P.y,dt)/* backing or falling onto him, it pushes him aside */;cineFollow(dt)}
/* it speaks before the fight (D.talk) and as it lies dying (D.last), in the talk box every character uses. With the dragon ring on he understands it, and answers; without, there are only its own words, in its own letters (dragonRunes). The scene goes on when the box shuts */
const dragonTongue=()=>GEAR.worn.includes('dragon');
function dragonSpeak(e,T){if(!T||!T.length)return;const lines=dragonTongue()?T:T.filter(q=>!Array.isArray(q)).filter((q,i,L)=>!i||i===L.length-1).map(dragonRunes);
  pmNpcTalk(e.say={pm:{name:e.D.name,lines},snd:'dspeak',tick:dt=>{if(dragonScene()===e)dragonCineTick(dt);else PMT.o=null},face:(c,x,y,S)=>dragonFacePic(c,e,x,y,S)})}
/* its face as it starts to speak, for the box's frame: the piece of its picture round its head */
function dragonFacePic(g,e,x,y,S){const A=dragonArt(e),[c,ox,oy,w,h]=A[A.length-1],q=dragonHead(e,8),a=tiltCards()?tfYaw():0,C=Math.cos(a),N=Math.sin(a),dx=q[0]-e.x,dy=q[1]-e.y,k=Math.max(1,Math.floor(S/70));g.drawImage(c,0,0,w,h,Math.round(x+S/2-(ox+Math.round((dx*C+dy*N)*16))*k),Math.round(y+S/2-(oy+Math.round((dy*C-dx*N)*16*dragonRows(e,q[0],q[1])-q[2]))*k),w*k,h*k)}
/* what the camera must show of it (render/boss-cam.js): its front half, middle to snout, shoulders and all, wherever it is on the ground or hanging low before him. It is one picture standing level with him, or on its own nearest edge when he is farther off than that (dragonCard), so all of it is so much higher up the screen. [x, y, how high up its body, art px] */
const DRG_VIEW=[[-4,0,34],[20,-46,0],[20,46,0],[20,0,40]];
/* speaking: only its head has to */
function dragonHeadSeen(e){const T=tiltCards()&&!dragonFlat(e),p=T?snakePress(P.x,P.y):1,h=dragonHead(e),at=T?clamp(P.y,e.y,e.y+(e.lw||110/16)/p):h[1],up=(at-h[1])*p+h[2]/16;return[[h[0]-2,at,up],[h[0]+2,at,up],[h[0],at,up+1.6],[h[0],at,up-1.4]]}
function dragonSeen(e){const S=DRS[e.st];if(e.st==='die')return null;if(e.say&&PMT.o===e.say){const s=e.say;if(!PMT.h)return'hold';if(s.h!==PMT.h){s.h=PMT.h;s.seen=dragonHeadSeen(e)}/* worked out once, so the view doesn't nod along with its head */return s.seen}if(S.grow||e.intro&&!e.air/* down, and roaring: the view stands as still as its feet */||e.z>=DRG.HIGH||e.air&&!S.look)return'hold';
  const F=dragonFlat(e),T=tiltCards()&&!F,k=e.D.SC/16,p=T?snakePress(P.x,P.y):1,to=(e.low||110)/16;e.lw=e.lw?e.lw+(to-e.lw)*.03/* its neck comes and goes: not the view with it */:to;const at=T?clamp(P.y,e.y,e.y+e.lw/p):e.y;return DRG_VIEW.map(([x,y,z])=>F?[...dragonOut(e,x,y),z*k*.5/* it lies low */]:[dragonOut(e,x,y)[0],at,(at-e.y)*p-x*k*DRG.GY+z*k+(e.z||0)/16])}
function dragonUpdate(L,dt0){for(const e of L){const dt=dt0*(DRS[e.st].slow||1);e.flash-=dt;if(e.studio||e.pin)continue;const D=e.D;e.k+=dt;if(e.st==='die'&&e.k>1&&e.N&&e.N.v>30)continue/* it lies still */;dragonLimb(e,dt);if(!e.air||e.intro)dragonWarm(e);
    /* what a state is told: where he is (d off, dif round from its heading, f that either way, x ahead and y to its right), and how to go on */
    const d=Math.hypot(P.x-e.x,P.y-e.y)||.01,toP=Math.atan2(P.y-e.y,P.x-e.x),dif=angW(toP-e.h),live=state==='play'&&P.hp>0,q={D,dt,d,toP,dif,f:Math.abs(dif),x:Math.cos(dif)*d,y:Math.sin(dif)*d,live,lost:e.calm||e.harmless||terrLost(e)||!live,
      to:s=>dragonTo(e,s),done:()=>{dragonTo(e,'rec');e.cd=e.lay>0?rnd(...D.HELD):rnd(...DRM[e.was]&&!DRM[e.was].big&&!DRM[e.was].guard?D.BEATS:D.REST)*(dragonFlies(e)?1:D.RAGE)}/* a move is over; one that can no longer fly comes on faster */,next:()=>{if(!e.open.length&&e.intro){e.intro=0;e.gr=BSI.GRACE;e.first=1}dragonTo(e,e.open.shift()||'walk')}/* on with its entrance, or into the fight */};
    e.wu=Math.max(0,(e.wu||0)-dt);if(e.lay>0&&(e.lay-=dt)<=0){e.lay=0;e.wu=.28;if(e.ice!=null)dragonTo(e,'wake')}
    e.high=e.air=DRS[e.st].air?1:0/* off the ground, nothing he has reaches it */;/* what is behind or beside it, it is quicker to answer */e.cd-=dt*(q.f>D.FRONT&&d<7*drgK(D)&&!(e.lay>0)?2:1);
    dragonThrow(e,dt,live);
    const S=DRS[e.st];e.cT+D.THAW<t&&e.ice==null&&dragonThaw(e,dt);if(S.watch)e.aim=!q.lost&&d<18*drgK(D)?dragonAim(e):0;/* and held back short of him, never laid across him, till it strikes */if(S.watch)e.room=d<18*drgK(D)?dragonReach(e,dragonPose(e).neck,30):0;/* its neck watches him, whatever its body does */S.tick(e,q)}
  if(dragons.some(e=>e.gone))dragons=dragons.filter(e=>!e.gone)}
/* it keeps the way it faces and is always on the move: from spot to spot in front of him, side to side, in and out, and across to bring him back before it when he goes
   round. It stands still only for its moves. He keeps out of its front for long: then it makes haste about it. It never turns */
function dragonDrift(e,{D,dt,f}){if(e.lay>0)return;e.bT=f>D.FRONT?(e.bT||0)+dt:0;const V=D.V*(e.bT>D.PATIENT?D.HASTE:1);
  const c=Math.cos(e.h),s=Math.sin(e.h),spot=()=>{const q=D.NEAR+e.go[1];const X=P.x-c*q-s*e.go[0],m=dragonMid(e,X,e.y);return[clamp(X,m-2,m+2)/* never far from where it has room for its wings */-e.x,P.y-s*q+c*e.go[0]-e.y]},pick=()=>{/* the farthest of a few, so it really goes somewhere */e.gT=rnd(1.6,3);let b=-1,g;for(let i=0;i<4;i++){e.go=[rnd(-D.ROAM,D.ROAM),rnd(-1.4,2)];const[x,y]=spot(),l=Math.hypot(x,y);if(l>b){b=l;g=e.go}}e.go=g};
  if(!e.go||(e.gT-=dt)<=0)pick();let[x,y]=spot();if(Math.hypot(x,y)<.4){pick();[x,y]=spot()}let a=Math.atan2(y,x);if(Math.hypot(x,y)>6&&!dragonSees(e)){const[i,j]=steerH(e.x,e.y,P.x,P.y);a=Math.atan2(j,i)}const X0=e.x,Y0=e.y;dragonStep(e,a,V,dt);if(Math.hypot(e.x-X0,e.y-Y0)<V*dt*.3)e.gT-=dt*6/* against a wall: somewhere else, soon */}
/* which move: the ones that suit where he is, by how much; one that guards (its side, its back) goes before the rest, then it is the turn of the others, its head coming round after him; not the same one again if there is another */
function dragonPick(e,q){if(e.first&&DRM[q.D.FIRST])return dragonBegin(e,q,q.D.FIRST);/* after its entrance, one slow and plain to see */const due=(e.nb??=3)<=0;let L=[];for(const m of q.D.moves){if(e.lay>0&&!DRM[m].head)continue;const w=DRM[m].when(e,q);if(w>0)L.push([m,w])}
  if(L.some(l=>DRM[l[0]].guard)&&!(DRM[e.was]||{}).guard)L=L.filter(l=>DRM[l[0]].guard);else{if(L.length>1)L=L.filter(l=>!DRM[l[0]].guard);/* a few of its ordinary attacks, then a great one */const B=L.filter(l=>!!DRM[l[0]].big===due);if(B.length)L=B;else if(!due)return}if(!due&&!(e.lay>0)&&dragonNearHead(e)&&L.some(l=>DRM[l[0]].near))L=L.filter(l=>DRM[l[0]].near||DRM[l[0]].guard);if(L.length>1)L=L.filter(l=>l[0]!==e.was)/* with only one that suits, that one again: it never just sits there */;let r=Math.random()*L.reduce((n,l)=>n+l[1],0);const m=(L.find(l=>(r-=l[1])<0)||L[0]||[])[0];if(m)dragonBegin(e,q,m)}
function dragonBegin(e,q,m){e.was=m;e.sd=q.dif>0?1:-1;const M=DRM[m];if(M.big)e.nb=3+Math.floor(Math.random()*3);else if(!M.guard)e.nb--;if(M.begin)M.begin(e,q);q.to(M.start)}
// ---- what the moves use
/* its fire, from its mouth as that is held now (fx/foe-flame.js) */
function dragonFire(e,a,d,dt,R=e.D.FIRE_R){const h=dragonThroat(e),L=DRG_THR*e.D.SC;foeFlame({x:h[0],y:h[1],z:h[2]/16,a,D:Math.max(1+L,Math.min(d+L,Math.hypot(P.x-h[0],P.y-h[1]))),R:R+L,V:e.D.FIRE_V,wm:e.D.FIRE_W,r0:2,dmg:e.D.BURN,e},dt)}
/* dust off the ground under its rising wings: the warning of a gust, or that it is off */
function dragonDust(e,dt){if((e.du=(e.du||0)-dt)>0)return;e.du=.09;const a=Math.random()*6.283;burst(e.x+Math.cos(a)*rnd(2,4)*drgK(e.D),e.y+Math.sin(a)*rnd(2,3.4)*drgK(e.D),3,'#4a3a2a',3)}
/* the wing throws him: e.push beats of it, and more till he is off the wing, which is not solid to him while he flies */
function dragonThrow(e,dt,live){if(!(e.push>0)||(e.pT-=dt)>0)return;e.pT=.14;if(!live||P.gheld){e.push=0;return}if(e.push>1||!dragonOnWing(e)||(e.pN=(e.pN||0)+1)>6*drgK(e.D)){e.push--;if(e.push<=0){e.pN=0;return}}dragonShove(e.pA,e.D.BLOW)}
const dragonOnWing=e=>(dragonWings(e)||[]).some(w=>Math.hypot(P.x-w[0],P.y-w[1])<w[2]+.5);
/* its fire licking at its jaws, before it comes */
function dragonEmber(e,dt,up=0){const h=dragonThroat(e);e.em=(e.em||0)+dt*50*Math.min(1,.3+e.k/e.D.PWIND);while(e.em>=1){e.em--;FJ.W.push({x:h[0]+rnd(-.2,.2),y:h[1]+.05,h:(h[2]+up)/16+rnd(-.1,.15),vx:rnd(-6,6)/16,vy:0,vh:rnd(16,34)/16,age:0,life:rnd(.2,.36),r0:rnd(1.6,3),hh:1.05})}}
function dragonShove(a,v){P.vx=Math.cos(a)*v;P.vy=Math.sin(a)*v;P.stagger=.35;P.hop=Math.max(P.hop||0,.2)}
/* where it comes down, [x, y, heading]: facing south, to the north of him, its head between him and its body (its head comes down on him, DROP ahead of its middle, if he stays put). The nearest to that which will take it;
   with no room up there, the nearest that will take it at all; else where it took off */
function dragonSpot(e){const D=e.D,h=DRG_S,x0=P.x,y0=P.y-D.DROP;for(const n of[D.DROP*.7,-99])for(let r=0;r<=14;r+=.5)for(let i=0;i<(r?16:1);i++){const a=i/16*6.283,x=x0+Math.cos(a)*r,y=y0+Math.sin(a)*r;if(P.y-y>=n&&dragonFits(e,x,y,h)){const m=dragonMid(e,x,y);return[dragonFits(e,m,y,h)?m:x,y,h]}}return[e.up[0],e.up[1],h]}
// ---- the studio's: turned to him, the chosen action looped
function dragonPin(e,ca,sa){const S=STUDIO,a=S.anim||'idle',D=e.D,M=DRM[a];e.x=S.cx;e.y=S.cy;e.h=Math.atan2(sa,ca);e.hp=e.max;e.near=0;e.sd=1;e.open=[];if(!M)e.ice=null;const w=a==='torn'?Math.floor((e.sT||0)/2.4)%4*Math.ceil(D.WING/3):0;e.wg=[w,w];
  {/* he stands off its shoulder, so both are on the screen whichever way it faces */const h=e.h+.8;const l=1+4.4*drgK(D);P.x=S.cx+Math.cos(h)*l;P.y=S.cy+Math.sin(h)*l}if(S.pause)return;e.z=0;e.sT=(e.sT||0)+S.dt;e.aim=a==='idle'?Math.sin(e.sT*.8)*1.1:0;
  if(M){const L=M.show(D);let q=e.sk=((e.sk||0)+S.dt)%L.reduce((n,l)=>n+l[1]/(DRS[l[0]].slow||1),0);for(const[s,l]of L){const v=DRS[s].slow||1;e.st=s;e.k=q*v;if(q*v<l)break;q-=l/v}const T=DRS[e.st];S.dts=S.dt*(T.slow||1);if(!T.iced)e.ice=null;if(T.show)T.show(e,D,S.dt);else if(T.air)e.z=DRG.HIGH}else{e.st='walk';e.k=0;S.dts=S.dt}
  {const v=a==='walk'?D.V*.8*DRG.STEP/SNK.fps:0;e.mill=[Math.cos(e.h)*v,Math.sin(e.h)*v]}dragonLimb(e,S.dts)}
