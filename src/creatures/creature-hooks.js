// ---- the creature template: a creature is one file, its piece carrying the hooks the rest of the game calls. Nothing else
// needs a line for it (no branch in reset, update, draw, the studio or the bestiary). What a creature's piece may carry:
//   ord, qord            the order it is placed, updated and listed in (ord) and queued for drawing (qord), among the others
//   place:{bog,forest}   lays its creatures out when that map is built (reset: foesPlace)
//   queue(vis)           its draw.dq entries (drawn in the depth pass), called in qord
//   foe:{list,live,at,hurt,r,splash,update}
//                        a creature with its own list (list(): the array) that the flame, the blade, the bombs, the aim, the boosts,
//                        the mount and the depth pass all reach: live(e) can it be hurt now, at(e) where it is hit, hurt(e,d,bomb),
//                        body(e) [[x,y,r],...] the rest of a long one: solid to him and the others (crowd.js) and hit like the rest of it
//                        shove 1: so huge that its body pushes him out of its way as it moves (crowd.js)
//                        corpse(e) [[x,y,r],...] what is solid of one that is dead and stays lying there, null while it lives (it is on its list still, but not live)
//                        soft(e) [[x,y,r,which],...] parts that can be hurt but not walked into (a spread wing): hurt gets `which` as its fourth
//                        hurt's fifth is 'fire' or his stone's element ('cold', 'bolt'); immune: one of these, or a list, that does it no harm
//                        weak(e) [x,y,r,times the damage,which] its weak spot, tried first (`which` as for soft)
//                        bars(e) a boss's bars at the foot of the view (ui/hud-draw.js): [{f: how full, c: its colour, n: its name, g: a thin icy one under it, how frozen}, ...] side by side, or null for none now
//                        view(e) a boss: what of it must stay on the screen with him (render/boss-cam.js)
//                        r(e) its hit radius, splash [dx,dy,size,life] the flame's splash on it, update(dt) every frame
//   bug (its m.kind), spawn(m), step(m,dt), tint:[r,k], own, flat
//                        a small bug in mites[]: its stats when spawned (spawnSmall), its own move each frame (instead of the
//                        crawl), the flame tint's radius (tiles) and strength, own: art draws all of it, flat: no shell highlight
//   make(x,y), pin(e,ca,sa), dd, anims
//                        the studio: its stand-in (pushed onto its list), how it's held each frame (facing cos/sin), the player's
//                        distance beside it, its actions [[key,label],...]
//   bestiary:{after,name,blurb,notes}  its Bestiary page (after: the kind it follows)
// The bot still needs its threats() entry (bot/bot.js). Existing creatures move onto these hooks as they are touched.
// creature stats (data/creatures.json): each creature's knobs start from its section there, CR.<section>
const CR=/*@JSON data/creatures.json@*/;
let CRK=null;/* kind (m.kind / e.kind) -> piece */
function kindP(k){if(!CRK){CRK={};for(const p of Object.values(PIECES))if(p.bug&&!CRK[p.bug])CRK[p.bug]=p}return CRK[k]}
let STP=null;/* studio subject -> the first piece that lists it */
function studioP(s){if(!STP){STP={};for(const p of Object.values(PIECES))for(const k of p.studio||[])if(!STP[k])STP[k]=p}return STP[s]}
let CRO=null,CRQ=null;/* creature pieces with hooks, by ord and by qord */
function crOrd(){if(!CRO){const L=Object.values(PIECES).filter(p=>p.foe||p.place||p.queue);CRO=L.slice().sort((a,b)=>(a.ord||0)-(b.ord||0));CRQ=L.filter(p=>p.queue).sort((a,b)=>(a.qord||0)-(b.qord||0))}return CRO}
function foeP(e){return kindP(e.kind).foe}
// ---- the shared creature hooks (named for the bog, where they began; the forest's eyeball rollers use them too)
function bogFoes(){const o=[];for(const p of crOrd())if(p.foe)for(const e of p.foe.list())o.push(e);return o}
function bogFoeLive(e){return!e.pin&&!e.studio&&foeP(e).live(e)}/* one held for a picture is left alone */
function bogFoeAt(e){return foeP(e).at(e)}
/* el: 'fire', 'cold' or 'bolt' when it is his magic (or a fire ring's), nothing for the blade. A creature can be immune to one (foe.immune) */
function hurtBogFoe(e,d,bomb,part,el){if(el&&foeImm(e,el)){foeShrug(e);return}const was=bogFoeLive(e);if(e.harmless===2)e.harmless=0/* calm till hurt */;foeP(e).hurt(e,d,bomb,part,el);foeKillCheck(e,was)}
/* el: 'fire' or an element; immune: one of them or a list */
function foeImm(e,el){const i=foeP(e).immune;return!!el&&!!i&&(i===el||Array.isArray(i)&&i.includes(el))}
/* it does nothing to it, and says so */
function foeShrug(e){if(t-(e.shT??-9)<1.6)return;e.shT=t;const a=Math.atan2(P.y-e.y,P.x-e.x),l=Math.min(3,Math.hypot(P.x-e.x,P.y-e.y)*.6);txt(e.x+Math.cos(a)*l,e.y+Math.sin(a)*l-1,'NO EFFECT','#8a86a0',16)}
/* calm (till it's hurt) or harmless: he never goes for one by himself (auto-aim, auto-swing, the bot); his own aim still hits it */function leftBe(e){return!!(e.calm||e.harmless||e.high)}/* e.high: up out of reach, only its shadow left */
function bogFoeR(e){return foeP(e).r(e)}
/* a blow of any kind on one: test(x, y, r) says whether it reaches a spot (or how hard: a number). One with a weak spot (foe.weak(e) -> [x, y, r,
   how many times the damage]) is tried there first. What test gave back, or 0 for a miss */
function bogFoeStrike(e,D,test,el){if(e.high)return 0;const w=foeP(e).weak&&foeP(e).weak(e),k=w&&test(w[0],w[1],w[2]);if(k){if(!(t-(e.wkT||-9)<.2)&&!foeImm(e,el)){e.wkT=t;burst(w[0],w[1],7,ELEM[el]?ELEM[el].hex[2]:'#b01830',3.2);sfx('squish')}hurtBogFoe(e,D*w[3]*k,0,w[4],el);return k}
  const S=foeP(e).soft&&foeP(e).soft(e);if(S)for(const[sx,sy,sr,part]of S){const k=test(sx,sy,sr);if(k){if(!(t-(e.sfT||-9)<.15)&&!foeImm(e,el)){e.sfT=t;burst(sx,sy,7,ELEM[el]?ELEM[el].hex[2]:'#d06a50',3.2);sfx('squish')}hurtBogFoe(e,D*k,0,part,el);return k}}
  const[x,y]=bogFoeAt(e);let q=test(x,y,bogFoeR(e));const B=!q&&foeP(e).body;if(B)for(const[bx,by,br]of B(e))if(q=test(bx,by,Math.max(br,.3)))break;/* anywhere along a long one */
  if(q)hurtBogFoe(e,D*q,0,undefined,el);return q||0}
function foesPlace(map){for(const p of crOrd())if(p.place&&p.place[map])p.place[map]()}
function bogFoePlace(){foesPlace('bog')}
function bogFoeUpdate(dt){for(const p of crOrd())if(p.foe&&p.foe.update)p.foe.update(dt)}
/* tilted, each creature's card lies on the ground in front of it as far as its body does (lay: src/render/tilt-gl.js) */
function bogFoeQueue(vis){crOrd();const Q=draw.dq,n=Q.length;for(const p of CRQ)p.queue(vis);foeBallQueue(vis);domeQueue(vis);for(let i=n;i<Q.length;i++)if(!Q[i][5])Q[i][5]=CR_LAY}
const CR_LAY={lay:1};
/* the flame's jet: a big one shows the fire splashing where it lands */
function bogFoeJet(j){
  for(const e of bogFoes()){if(!bogFoeLive(e))continue;bogFoeStrike(e,.25,(x,y,r)=>{if(Math.hypot(x-j.x,y-j.y)>=r+.2)return 0;if(!foeP(e).immune)e._fh=t;/* one that shrugs off fire shows its own hits */const s=foeP(e).splash;if(s){const a=Math.atan2(P.y-y,P.x-x);flSplash(e,x+Math.cos(a)*s[0],y+Math.sin(a)*s[1],s[2],s[3])}return 1},j.el||'fire')}}
/* a burst of cold, R tiles round x,y: n hits of frost at once on every part of a creature that can freeze (foe.chill(e, n, near): near(x, y, r) says whether a part there is reached) */
function bogFoeChill(x,y,R,n){for(const e of bogFoes()){const c=foeP(e).chill;if(c&&bogFoeLive(e)&&!e.high)c(e,n,(a,b,r)=>Math.hypot(a-x,b-y)-r<R)}}
/* a bomb: 12, as it is for the ghouls, less with another core than fire (d; el: core-bombs.js); a dragonfly in the blast is gone */
function bogFoeBomb(tx,ty,d=12,el){towerBomb(tx,ty);for(const e of bogFoes())if(bogFoeLive(e)&&!e.high){const[x,y]=[e.x,e.y];if(inArea(x,y,tx,ty))hurtBogFoe(e,d,1,undefined,el)}}
