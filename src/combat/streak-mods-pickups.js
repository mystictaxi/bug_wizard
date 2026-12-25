function smash(x,y){const k=x+y*W,v=solid[k];if(v!==2&&v!==3)return;solid[k]=0;if(furn){if(v===3)for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)paint(sticky,x+a+.5,y+b+.5,.5,0);furn[k]=0;fburn[k]=0}fieldDirty=true;const cx=x+.5,cy=y+.5;for(let q=0;q<14;q++){const a=Math.random()*6.283,sp=rnd(2,6);debris.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,z:.2,vz:rnd(3,8),life:rnd(.8,1.4),s:rnd(.08,.18),c:Math.random()<.5?'#7a5a34':'#4a331b',spin:rnd(0,6)})}sfx('crack');shake=Math.max(shake,.15);burst(cx,cy,8,'#a07a48',4)}
// ---- kill streak (zone fights only): at set steps three boosts rise from the floor, take one ----
const KS={n:0,t:9,L:0,top:0,mods:new Map(),bt:new Map(),run:new Set(),offer:0,fb:[],wv:[],tr:[]},STK_STEP=12,STK_MAX=9,STK_GRACE=2.5;
const MODS={fork:['Fork','#ff8a10'],back:['Back jet','#d82800'],orbit:['Ember ring','#ffe41a'],wave:['Flame wave','#1aa8ff'],trail:['Fire trail','#c83cff'],reach:['Long stream','#2cff6a']};/* upgrades are all very bright colours *//* every one stacks (design bible: Upgrades): take it again for the next level, up to MOD_MAX */const MOD_MAX=5;/* spree bonus pickups: small top-ups, not upgrades */const BONUS={hp:['Health','#d84a4a'],bomb:['Bomb','#e09a40']},ORB=k=>MODS[k]||BONUS[k];/* name (for the HUD), orb colour */
const stkAt=L=>STK_STEP*L*(L+1)/2,stkL=n=>{let L=0;while(L<STK_MAX&&n>=stkAt(L+1))L++;return L};/* step L needs 12+24+…+12L kills in a row: 12, 36, 72 … 540 */
/* an upgrade offer at these streak levels: two a fight, so the build grows over the run. Later nests swarm thicker and build the streak faster, so their offers sit higher (nest 1, 2, 3) */const STK_OFFERS=[[3,7],[4,8],[5,9]],STK_OFFER_N=()=>STK_OFFERS[Math.min(STK_OFFERS.length-1,nests.filter(q=>q.state==='dead'&&!q.bossOnly&&!q.isQueen).length)];
/* sword versions (Dec 12): the same orbs, taken with the sword in hand, give these instead; ember ring, flame wave and fire trail work with either weapon */const SW_MODS={fork:['wide','Wide cut'],back:['bcut','Back cut'],reach:['blade','Long blade']},modKey=k=>SWD()&&!BOTH()&&SW_MODS[k]?SW_MODS[k][0]:k,modName=k=>{for(const q in SW_MODS)if(SW_MODS[q][0]===k)return[SW_MODS[q][1],MODS[q][1]];return MODS[k]};
const MOD=k=>Math.min(MOD_MAX,(KS.mods.get(k)||0)+gearMod(k))/* boosts, the stones in the torch and the ring he wears (src/player/gear.js) */,stkR=()=>MOD('reach')*.45,EMBER_R=1.55,emberPos=()=>{const n=Math.min(7,2+MOD('orbit')),r=EMBER_R+.15*(MOD('orbit')-1);return[...Array(n)].map((_,i)=>{const a=(KS.oa||0)+i*6.283/n;/* the ring doesn't pass through stone: a coal that would sit in a wall is pulled in along its spoke to the wall's foot */const c=Math.cos(a),q=Math.sin(a)*.9;let d=r;for(let u=.1;u<=r;u+=.1){const i=Math.floor(P.x+c*u),j=Math.floor(P.y+q*u);if(i<0||j<0||i>=W||j>=H||EMB_WALL.has(solid[i+j*W])||(solid[i+j*W]&&furn&&furn[i+j*W]===FT.DOOR)/* a shut door too */){d=Math.max(0,u-.12);break}}return[P.x+c*d,P.y+q*d]})},EMB_WALL=new Set([1,4,6,7,8,12]);
/* boosts are off: the rings and the torch's stones do their work now (src/player/gear.js). BOOSTS puts them back. Every boost laid in a map goes through layBoost: off, what hid one hides a pair of bombs, so no chest or crate is empty */const BOOSTS=false;
function layBoost(d){drops.push(BOOSTS?d:{...d,kind:'bombs',v:2,mod:null,cache:0})}
/* boosts, when on: each holds still while you take no damage; the first hit you take with it starts its BOOST_T s, and once started it runs out whatever happens. Taking it again refills the time and adds a level (up to MOD_MAX); a running one keeps running*/const BOOST_T=30;
/* a hit starts every held boost's clock */function boostHit(){for(const k of KS.bt.keys())KS.run.add(k)}
function modGive(k,n=1){for(let q=0;q<n;q++){KS.bt.set(k,BOOST_T);const n0=KS.mods.get(k)||0;if(n0>=MOD_MAX)return;KS.mods.set(k,n0+1)}}
function boostTick(dt){for(const[k,v]of KS.bt){if(!KS.run.has(k))continue;const r=v-dt;if(r>0){KS.bt.set(k,r);continue}KS.bt.delete(k);KS.run.delete(k);KS.mods.delete(k)}}
/* death takes them all */function modStrip(){KS.bt.clear();KS.run.clear();KS.mods.clear()}
function stkFight(){return!!nests&&nests.some(n=>n.state==='active'&&!n.bossOnly&&!n.isQueen)}
function stkReset(){ALLK=0;SP.n=0;SP.ms=0;SP.end=0;KS.n=0;KS.t=9;KS.L=0;KS.top=0;modStrip();KS.offer=0;KS.pend=0;KS.fb.length=0;KS.wv.length=0;KS.tr.length=0;if(drops)for(const d of drops)if(d.kind==='mod'&&!d.cache)d.life=0}
function stkKill(m){spreeKill();if(!stkFight())return;KS.n++;KS.t=0}
/* the killing spree is gone: no counter, no bonus drops (SP is left idle) */
const SP={n:0,t:9,ms:0,pop:0,end:0,last:0},SPREE_GAP=3,SPREE_AT=k=>k<4?[100,250,500,1000][k]:1000+500*(k-3);let ALLK=0;
/* upgrades and top-ups never land on or beside a nest (owner, Dec 6) */const NEST_CLR=2.5,nestGap=(x,y)=>{let g=1e9;if(nests)for(const n of nests){/* the heap as drawn: its 7-wide footprint and its height above it */const dx=Math.max(0,Math.abs(x-(n.tx+.5))-3.5),dy=Math.max(0,(n.ty-4)-y,y-(n.ty+1));g=Math.min(g,Math.hypot(dx,dy))}return g},
  byNest=(x,y)=>nestGap(x,y)<NEST_CLR||(typeof fieldP!=='undefined'&&fieldP&&fieldP[Math.floor(x)+Math.floor(y)*W]>=9999)/* clear of the heap, and somewhere you can walk to */;
/* no killing spree and no kill count on screen: kills are only tallied (ALLK) for the bot's log */function spreeKill(){ALLK++}
function spreeTick(dt){SP.t+=dt;SP.pop=Math.max(0,SP.pop-dt);SP.flash=Math.max(0,(SP.flash||0)-dt);if(SP.n&&SP.t>SPREE_GAP){SP.last=SP.n;SP.end=1.2;SP.n=0;SP.ms=0}SP.end=Math.max(0,SP.end-dt)}
function stkOffer(){if(!BOOSTS)return;const pool=Object.keys(MODS).filter(k=>MOD(modKey(k))<MOD_MAX).sort(()=>Math.random()-.5).slice(0,3);if(!pool.length)return;for(const d of drops)if(d.kind==='mod'&&!d.bonus&&!d.cache)d.life=0;KS.offer++;const a0=P.aim||0;
  pool.forEach((k,i)=>{let best=null;for(let tr=0;tr<40&&!best;tr++){const a=a0+i*2.09+rnd(-.5,.5)+tr*.4,rr=rnd(5.5,7.5)-(tr>12&&tr<=24?2:0)+(tr>24?3:0),x=P.x+Math.cos(a)*rr,y=P.y+Math.sin(a)*rr,k2=Math.floor(x)+Math.floor(y)*W;if(!isSolid(Math.floor(x),Math.floor(y))&&!(furn&&furn[k2])&&!(lvl&&lvl[k2])&&!drops.some(o=>o.kind==='mod'&&Math.hypot(o.x-x,o.y-y)<1.1)&&!byNest(x,y))best=[x,y]}
    if(best)drops.push({x:best[0],y:best[1],kind:'mod',mod:k,grp:KS.offer,life:1e9,ph:Math.random()*6.283,rise:0})});sfx('whoosh')}
const SPREE_SC=.72;
function spreeHud(){}
function stkTick(dt){spreeTick(dt);if(state==='play')boostTick(dt);if(!stkFight()){/* between fights the streak drops but the upgrades stay till you die (cndDeath clears them) */if(KS.top||KS.n){KS.n=0;KS.L=0;KS.top=0;KS.pend=0;if(drops)for(const d of drops)if(d.kind==='mod'&&!d.bonus&&!d.cache)d.life=0}/* keep ticking while he wears a fire ring, or a boost's leftovers (trail flames, rings, fireballs) are still out, so they burn down when it ends */if(KS.mods.size||MOD('orbit')||MOD('wave')||MOD('trail')||KS.tr.length||KS.wv.length||KS.fb.length)modTick(dt);return}
  KS.t+=dt;if(KS.t>STK_GRACE)KS.n=Math.max(0,KS.n-dt*STK_STEP*Math.max(1,KS.L)/1.5);/* a lull drops about a step every 1.5 s */
  const L=stkL(KS.n);KS.L=L;
  if(L>KS.top){const OF=STK_OFFER_N();for(let q=KS.top+1;q<=L;q++)if(OF.includes(q))KS.pend=(KS.pend||0)+1;KS.top=L}if(KS.pend>0&&!drops.some(d=>d.kind==='mod'&&!d.bonus&&!d.cache)){KS.pend--;stkOffer()}/* one offer at a time: the next waits till you take one */
  modTick(dt)}
// the active mods. Ember ring: three embers circle you and burn the bugs they touch (quiet: no blasts, no shake). Flame wave: every 3.5 s a ring of fire rolls out from you and throws bugs back. Fire trail: you leave burning ground behind you (it doesn't hurt you).
function modTick(dt){
  if(MOD('orbit')){KS.oa=(KS.oa||0)+dt*3.4;for(const[ex,ey]of emberPos()){for(const m of mites){if(m.dead||m.fly||m.air||m.dig)continue;if(Math.abs(m.x-ex)<.7&&Math.abs(m.y-ey)<.7&&Math.hypot(m.x-ex,m.y-ey)<.45+m.r){m.hp-=9*dt;if(m.hp<=0)killMite(m)}}for(const g of ghouls)if(Math.hypot(g.x-ex,g.y-.3-ey)<.6&&(g._fh=t))hurtGhoul(g,9*dt);for(const o of bogFoes()){const[x,y]=bogFoeAt(o);if(bogFoeLive(o)&&Math.hypot(x-ex,y-ey)<.4+bogFoeR(o)&&(o._fh=t))hurtBogFoe(o,9*dt,0,undefined,'fire')}/* the crypt's dead burn too */}}
  for(const b of KS.fb){b.t+=dt;const k=Math.min(1,b.t/b.T);b.x=b.x0+(b.tx-b.x0)*k;b.y=b.y0+(b.ty-b.y0)*k;b.z=Math.sin(k*Math.PI)*1.4;if(isSolid(Math.floor(b.x),Math.floor(b.y)))b.t=b.T;
    if(b.t>=b.T){b.dead=1;burst(b.x,b.y,16,'#ffb040',5);KS.wv.push({x:b.x,y:b.y,r:.2,hit:new Set(),max:1.6});/* a burst ring, no burning floor: it never sets you alight */sfx('boom');shake=Math.max(shake,.12);
      for(const m of mites)if(!m.dead&&Math.abs(m.x-b.x)<1.6&&Math.abs(m.y-b.y)<1.6&&Math.hypot(m.x-b.x,m.y-b.y)<1.6){m.hp-=oneHit(m)?m.hp:3;if(m.hp<=0)killMite(m)}for(const g of ghouls)if(Math.hypot(g.x-b.x,g.y-b.y)<1.6)hurtGhoul(g,3);for(const o of bogFoes())if(bogFoeLive(o)&&Math.hypot(o.x-b.x,o.y-b.y)<1.6)hurtBogFoe(o,3,0,undefined,'fire')}}KS.fb=KS.fb.filter(b=>!b.dead);
  if(MOD('wave')){KS.wt=(KS.wt||0)-dt;if(KS.wt<=0){KS.wt=Math.max(1.4,3.5*.8**(MOD('wave')-1));KS.wv.push({x:P.x,y:P.y,r:.4,hit:new Set(),max:4.5+.7*(MOD('wave')-1)});sfx('whoosh')}}
  for(const w of KS.wv){w.r+=dt*7;for(const m of mites){if(m.dead||w.hit.has(m))continue;const dx=m.x-w.x,dy=m.y-w.y;if(Math.abs(dx)>w.r+.4||Math.abs(dy)>w.r+.4)continue;const d=Math.hypot(dx,dy);if(Math.abs(d-w.r)<.4){w.hit.add(m);m.hp-=oneHit(m)?m.hp:1.6;m.vx+=dx/(d||1)*6;m.vy+=dy/(d||1)*6;if(m.hp<=0)killMite(m)}}for(const g of ghouls){if(w.hit.has(g))continue;const d=Math.hypot(g.x-w.x,g.y-w.y);if(Math.abs(d-w.r)<.4){w.hit.add(g);hurtGhoul(g,1.6)}}for(const o of bogFoes()){if(w.hit.has(o)||!bogFoeLive(o))continue;const d=Math.hypot(o.x-w.x,o.y-w.y);if(Math.abs(d-w.r)<.4+bogFoeR(o)*.5){w.hit.add(o);hurtBogFoe(o,1.6,0,undefined,'fire')}}}KS.wv=KS.wv.filter(w=>w.r<(w.max||4.5));
  if(MOD('trail')){const l=KS.tr[KS.tr.length-1];if(!l||Math.hypot(l.x-P.x,l.y-P.y)>.35)KS.tr.push({x:P.x+rnd(-.08,.08),y:P.y+.1,life:1+.9*(MOD('trail')-1)/* short at first, longer each level: 1 s, then +0.9 s a level */,ph:Math.random()*6})}
  for(const e of KS.tr){e.life-=dt;for(const m of mites)if(!m.dead&&Math.abs(m.x-e.x)<.45&&Math.abs(m.y-e.y)<.45){m.hp-=dt*3*Math.max(1,MOD('trail'));if(m.hp<=0)killMite(m)}for(const g of ghouls)if(Math.abs(g.x-e.x)<.45&&Math.abs(g.y-e.y)<.45)hurtGhoul(g,dt*3*Math.max(1,MOD('trail')));for(const o of salas)if(salaLive(o)&&Math.abs(o.x-e.x)<.8&&Math.abs(o.y-e.y)<.8)hurtSala(o,dt*3*Math.max(1,MOD('trail')))}KS.tr=KS.tr.filter(e=>e.life>0)}
function modDraw(em){const ps=TS/16,pal=FJ_PAL,F=(x,y,c)=>{ctx.fillStyle=`rgb(${pal[c].join(',')})`;{const sx=Math.round(x*dpr)/dpr,sy=Math.round(y*dpr)/dpr;ctx.fillRect(sx,sy,Math.max(ps,1/dpr),Math.max(ps,1/dpr));return}};
  // one pixel-art flame tongue standing on (x,y): w px wide at the foot, h px tall, hot core low and centred, dark tips, swaying at the top
  const tongue=(x,y,w,h,ph,a)=>{if(h<1||(a<.2))return;ctx.globalAlpha=1;for(let q=0;q<h;q++){const f=q/h,hw=Math.max(0,Math.round(w/2*Math.pow(1-f,.6))),sw=Math.round(Math.sin(t*9+ph+q*.7)*f*1.4);for(let dx=-hw;dx<=hw;dx++){const heat=(1-f)*(1-Math.abs(dx)/(hw+1)*.7);const c=Math.max(0,Math.min(5,Math.round(heat*5.4)));if(c===0&&((q+dx+(t*20|0))&1))continue;if(a<.6&&((q+dx)&1))continue;/* nes: no see-through, it thins in a checker */F(x+(dx+sw)*ps,y-q*ps,c)}}ctx.globalAlpha=1};
  const glow=(x,y,r,a)=>{return;/* nes: no soft glow round fire (its light comes from the light pass) */};
  /* ember ring: one coal at a time, called from the depth pass at its own row so walls in front cover it and it covers walls behind */if(em){const[ex,ey]=em;const x=X(ex),y=Y(ey)-TS*.45;glow(x,y,TS*.75,.32);/* a round coal: dark crust, orange body, hot core, a flicker of flame off the top */const c=(r,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x-ps*r),Math.round(y-ps*(r-1)),ps*r*2,ps*(r-1)*2);ctx.fillRect(Math.round(x-ps*(r-1)),Math.round(y-ps*r),ps*(r-1)*2,ps*r*2)};c(3.5,FIRE4H[0]);c(2.5,FIRE4H[1]);c(1.5,FIRE4H[2]);/* an amber heart, not the pale top: lit by the torch, the pale went through the palette as lit stone and showed as a hole */tongue(x,y-ps*3,2,3+(Math.floor(t*20+ex)%2),t*9+ex,1);return}
  for(const e of KS.tr){const x=X(e.x),y=Y(e.y),a=Math.min(1,e.life);if(x<-40||y<-40||x>VW+40||y>VH+40)continue;glow(x,y,TS*.55,.28*a);
    const h=Math.round((7+Math.sin(t*13+e.ph)*2)*Math.min(1,e.life*.8));tongue(x,y,5,h,e.ph,Math.min(1,e.life*1.5));tongue(x+((e.ph*7|0)%2?3:-3)*ps,y+ps,3,Math.round(h*.6),e.ph+2,Math.min(1,e.life*1.5))}
  for(const w of KS.wv){const M=w.max||4.5,fade=Math.min(1,(M-w.r)/1.2),n=Math.max(10,Math.round(w.r*6.283*3.2));
    
    for(let q=0;q<n;q++){const a=q/n*6.283+t*.6,x=X(w.x+Math.cos(a)*w.r),y=Y(w.y+Math.sin(a)*w.r);tongue(x,y,4,Math.round((5+Math.sin(q*2.3+t*15)*2)*fade+1),q,fade)}}
  for(const b of KS.fb){const x=X(b.x),gy=Y(b.y),y=gy-b.z*TS;ctx.fillStyle='rgba(0,0,1,.35)';ctx.beginPath();ctx.ellipse(x,gy,ps*3,ps*1.6,0,0,6.283);ctx.fill();glow(x,y,TS*.5,.3);
    ctx.fillStyle='#2a2430';ctx.fillRect(x-ps*2.5,y-ps*2.5,ps*5,ps*5);ctx.fillStyle='#5a5068';ctx.fillRect(x-ps*2.5,y-ps*2.5,ps*5,ps);ctx.fillStyle='#16121c';ctx.fillRect(x-ps*2.5,y+ps*1.5,ps*5,ps);tongue(x,y-ps*3,3,4+(Math.floor(t*20)%2),b.t*9,1)}
}
// they drift among the bugs like a shooter's power-ups: a lazy wander, kept 4.5 to 8 tiles from you, apart from each other, turned back by walls
function modDrift(d,dt){if(d.vx==null){const a=Math.random()*6.283;d.vx=Math.cos(a)*.9;d.vy=Math.sin(a)*.9}const dp=Math.hypot(P.x-d.x,P.y-d.y)||1;let ax=Math.sin(t*.7+d.ph*5)*1.6,ay=Math.cos(t*.9+d.ph*3)*1.6;
  if(dp>8){ax+=(P.x-d.x)/dp*3;ay+=(P.y-d.y)/dp*3}else if(dp<4.5){ax-=(P.x-d.x)/dp*2;ay-=(P.y-d.y)/dp*2}/* they hover 4.5 to 8 tiles out: you go to them */for(const o of drops)if(o!==d&&o.kind==='mod'){const ox=d.x-o.x,oy=d.y-o.y,od=Math.hypot(ox,oy)||1;if(od<2){ax+=ox/od*2;ay+=oy/od*2}}if(nests)for(const n of nests){const ox=d.x-(n.tx+.5),oy=d.y-(n.ty-1.5),od=Math.hypot(ox,oy)||1;if(nestGap(d.x,d.y)<NEST_CLR+1.5){ax+=ox/od*4;ay+=oy/od*4}}/* kept off the nest's heap */
  d.vx+=ax*dt;d.vy+=ay*dt;const sp=Math.hypot(d.vx,d.vy),mx=1.1;if(sp>mx){d.vx*=mx/sp;d.vy*=mx/sp}const nx=d.x+d.vx*dt,ny=d.y+d.vy*dt,bad=(x,y)=>isSolid(Math.floor(x),Math.floor(y))||(lvl&&lvl[Math.floor(x)+Math.floor(y)*W])||(nestGap(x,y)<NEST_CLR&&nestGap(x,y)<nestGap(d.x,d.y));
  if(bad(nx,d.y))d.vx=-d.vx;else d.x=nx;if(bad(d.x,ny))d.vy=-d.vy;else d.y=ny}
// the mods: small floating flames, each its own shape (fire's own palette, lit by itself), a round shadow under it; its name shows as you near it
const MODICON={hp:['.......','.##.##.','#######','#######','.#####.','..###..','...#...'],ar:['#######','#.....#','#.....#','#.....#','.#...#.','..#.#..','...#...'],bomb:['....#..','...#...','..###..','.#####.','.#####.','.#####.','..###..'],reach:['.......','..#....','...#...','#######','...#...','..#....','.......'],plate:['.#####.','#######','#######','#######','.#####.','..###..','...#...'],fork:['#.....#','#.....#','.#...#.','.#...#.','..#.#..','..#.#..','...#...'],
  back:['.......','#.....#','##...##','###.###','##...##','#.....#','.......'],
  orbit:['..###..','.#...#.','#.....#','#..#..#','#.....#','.#...#.','..###..'],
  wave:['..###..','.#...#.','#..#..#','#.#.#.#','#..#..#','.#...#.','..###..'],
  trail:['......#','.....##','...#.#.','..##...','.#.....','##.....','#......'],
  bolt:['....##.','...##..','..##...','.#####.','...##..','..##...','..#....'],
  burn:['...#...','..##...','..##.#.','.####.#','.######','.#####.','..###..'],
  cold:['...#...','.#.#.#.','..###..','#######','..###..','.#.#.#.','...#...']};
/* nes: drawn again into the keep mask, so the palette pass leaves it as drawn (owner, Dec 7: upgrades keep their colours) */function nesKeep(fn){fn();if(!CMK)return;const sv=ctx,T=ctx.getTransform();ctx=CMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;try{fn()}finally{ctx.restore();ctx=sv}CMK.any=1}
/* upgrades are round orbs with an icon; top-ups (health, armor, bombs) are drawn as the thing itself (drawTopUp) */function drawMod(d){if(!drawMod.k){drawMod.k=1;try{nesKeep(()=>drawMod(d))}finally{drawMod.k=0}return}if(MODS[d.mod])drawOrb(d.x,d.y,d.mod,Math.min(1,d.rise||0),d.ph);else drawTopUp(d.x,d.y,d.mod,Math.min(1,d.rise||0),d.ph)}
/* top-ups are the thing itself: a heart, a tonic (a stoppered flask), a bomb (# body/rim, o darker face, l lit face, c cap, f fuse, s spark) */const TOPUP={hp:['.##...##.','####.####','#########','#########','.#######.','..#####..','...###...','....#....'],
kit:['...ccc...','...ccc...','....#....','....#....','..#####..','.#lllll#.','#llooooo#','#looooo##','#ooooooo#','.#ooooo#.','..#####..'],
bomb:['.......s.','......f..','.....f...','...ccc...','..#####..','.#######.','#########','#########','.#######.','..#####..']},TOPHL={hp:[[1,1],[2,1],[1,2]],kit:[[3,5],[2,6]],bomb:[[2,5],[1,6]]},TOPCOL={hp:'#d84a4a',kit:'#4f8a86',bomb:'#3e3a4e'};
/* pickups take the light like the props (propTone): drawn off screen, toned there and laid down, so none glows in the dark (
   no object glows; only the torch and the flames show them) */
const LITP={c:null,g:null};
function litPick(wx,wy,fn,keep){if(UNLIT)return fn();const T=propTone(wx,wy,0,false);if(keep)T[1]=T[1].replace(/[\d.]+\)$/,v=>(Math.pow(parseFloat(v),2)).toFixed(3)+')');/* upgrades stay bright in the torchlight, still gone in the dark */const M=ctx.getTransform(),W0=ctx.canvas.width,H0=ctx.canvas.height;
  if(!LITP.c)LITP.g=(LITP.c=document.createElement('canvas')).getContext('2d');const c=LITP.c;
  const R=TS*1.8,sx=X(wx),sy=Y(wy),x0=Math.max(0,Math.floor(M.a*(sx-R)+M.e)),y0=Math.max(0,Math.floor(M.d*(sy-R*1.4)+M.f)),x1=Math.min(W0,Math.ceil(M.a*(sx+R)+M.e)),y1=Math.min(H0,Math.ceil(M.d*(sy+R)+M.f));if(x1<=x0||y1<=y0)return;if(c.width<x1-x0||c.height<y1-y0){c.width=Math.max(c.width,x1-x0);c.height=Math.max(c.height,y1-y0)}/* the scratch is only the pickup's own patch: a screen-sized one was copied whole each time it was drawn into again after being drawn from */
  const g=LITP.g,sv=ctx;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,x1-x0,y1-y0);g.imageSmoothingEnabled=false;
  ctx=g;g.save();g.setTransform(M.a,M.b,M.c,M.d,M.e-x0,M.f-y0);try{fn()}finally{g.restore();ctx=sv}
  g.save();g.globalCompositeOperation='source-atop';for(const st of T)if(st){g.fillStyle=st;g.fillRect(0,0,x1-x0,y1-y0)}g.restore();
  sv.save();sv.setTransform(1,0,0,1,0,0);sv.imageSmoothingEnabled=false;sv.drawImage(c,0,0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);sv.restore()
  if(keep&&CMK){/* nes: upgrades and top-ups keep their own colours (nesKeep), toned as laid down */const k=CMK.g;k.save();k.setTransform(1,0,0,1,0,0);k.globalAlpha=1;k.imageSmoothingEnabled=false;k.drawImage(c,0,0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);k.restore();CMK.any=1}}
function drawTopUp(ox,oy,key,k,ph){if(!drawTopUp.k&&!drawMod.k){drawTopUp.k=1;try{nesKeep(()=>drawTopUp(ox,oy,key,k,ph))}finally{drawTopUp.k=0}return}/* nes: top-ups keep their own colours, like the upgrades */const ps=TS/16,G=TOPUP[key],h=G.length,w=G[0].length,cx=Math.round(X(ox)),gy=Math.round(Y(oy)),hov=Math.round((8+Math.sin(t*2.2+ph))*k),cy=gy-hov*ps,x0=cx-w/2*ps,y0=cy-h/2*ps,col=TOPCOL[key];
  const at=(i,j)=>j>=0&&j<h&&i>=0&&i<w&&G[j][i]!=='.'&&G[j][i]!=='s',px=(i,j)=>ctx.fillRect(x0+i*ps,y0+j*ps,ps,ps),sh=(c,f)=>{const n=parseInt(c.slice(1),16),m=v=>Math.round(f<0?v*(1+f):v+(255-v)*f);return`rgb(${m(n>>16)},${m(n>>8&255)},${m(n&255)})`};
  ctx.fillStyle=`rgba(0,0,1,${.4*k})`;ctx.beginPath();ctx.arc(cx,gy,ps*3,0,6.283);ctx.fill();ctx.globalAlpha=k;
  ctx.fillStyle='#0b0a10';for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++)if(!at(i,j)&&(at(i-1,j)||at(i+1,j)||at(i,j-1)||at(i,j+1)))px(i,j);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=G[j][i];if(c==='.')continue;
    if(c==='s'){ctx.fillStyle=Math.floor(t*10+ph)%2?'#ffd060':'#ff7a30';px(i,j);continue}
    let base=c==='f'?'#c9a14a':c==='c'?'#6a6278':c==='o'?sh(col,-.3):c==='l'?sh(col,.12):col;const lo=!at(i+1,j)||!at(i,j+1),hi=!at(i-1,j)||!at(i,j-1);
    ctx.fillStyle=c==='f'?base:hi&&!lo?sh(base,.3):lo&&!hi?sh(base,-.35):base;px(i,j)}
  ctx.fillStyle='rgba(255,240,220,.55)';for(const[i,j]of TOPHL[key])px(i,j);
  if(Math.sin(t*3+ph)>.6){ctx.globalAlpha=k*.25;ctx.fillStyle='#fff';for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(at(i,j))px(i,j)}ctx.globalAlpha=1}

function drawOrb(ox,oy,key,k,ph){const ps=TS/16,cx=Math.round(X(ox)),gy=Math.round(Y(oy)),hov=Math.round((8+Math.sin(t*2.2+ph))*k),cy=gy-hov*ps,R=6*ps,col=ORB(key)[1];
  /* drawOrb.part: 1 the orb alone (it goes through the torchlight tone, litPick), 2 the icon alone, drawn after the tone so it stays pure black */
  const part=drawOrb.part||0,icon=()=>{const G=MODICON[key]||MODICON.orbit;ctx.globalAlpha=k;ctx.fillStyle=drawOrb.ink||'#000';for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(G[j][i]==='#')ctx.fillRect(cx+(i-3.5)*ps,cy+(j-3.5)*ps,ps,ps);ctx.globalAlpha=1};if(part===2){icon();return}
  const blob=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill()};
  ctx.fillStyle=`rgba(0,0,1,${.4*k})`;ctx.beginPath();ctx.arc(cx,gy,ps*3,0,6.283);ctx.fill();ctx.globalAlpha=k;
  ctx.fillStyle='#0b0a10';blob(cx,cy,R+ps);ctx.fillStyle=col;blob(cx,cy,R);
  ctx.fillStyle='rgba(0,0,0,.35)';blob(cx+ps,cy+ps,R-ps);ctx.fillStyle=col;blob(cx-ps*.5,cy-ps*.5,R-ps*1.5);
  ctx.fillStyle='rgba(255,240,220,.55)';ctx.fillRect(cx-ps*3,cy-ps*4,ps*2,ps);ctx.fillRect(cx-ps*4,cy-ps*3,ps,ps*2);
  if(Math.sin(t*3+ph)>.6){ctx.globalAlpha=k*.25;ctx.fillStyle='#fff';blob(cx,cy,R);ctx.globalAlpha=k}
  /* the icon in solid black, last, so the shine never greys it: what the boost is reads at a glance */if(part!==1)icon();ctx.globalAlpha=1}

/* the running boosts in the HUD: name and level in the boost's colour, a bar under it: cut into blocks while the boost is held (no hit taken yet), one solid bar draining once its time runs. A side panel stacks them up from its bottom line, the top bar runs them along */
function boostHud(x,y,side){if(!KS.mods.size)return;ctx.save();ctx.font='700 10px Inter,sans-serif';ctx.textAlign='left';let i=0;
  for(const[k,n]of KS.mods){const[nm,c]=modName(k),f=Math.max(0,Math.min(1,(KS.bt.get(k)||0)/BOOST_T)),bx=side?x:x+i*100,by=side?y-i*28:y,w=side?84:88,held=!KS.run.has(k),low=!held&&f<.2&&Math.floor(t*5)%2;
    tBig(ctx,nm+(n>1?' '+n:''),bx,by-15,PHN()?1.5:2,c,'#000');invReg('boost-'+k,nm.toLowerCase()+(n>1?' '+n:'')+(held?', held till you are hit':', '+Math.ceil(KS.bt.get(k)||0)+' s left'),bx,by-16,w,24,null);ctx.fillStyle='rgba(20,14,12,.85)';ctx.fillRect(bx,by+2,w,4);ctx.fillStyle=low?'#b8c0d0':c;
    /* held: full, cut into even blocks; running: one solid bar emptying */if(held)for(let q=0;q<w;q+=6)ctx.fillRect(bx+q,by+2,4,4);else ctx.fillRect(bx,by+2,Math.round(w*f),4);i++}
  ctx.restore()}
