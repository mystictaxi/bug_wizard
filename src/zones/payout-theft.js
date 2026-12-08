// a cleared zone pays: a big guaranteed haul of upgrade materials (enough to push you past your carry limit), a mask part, and whatever the thieves stashed by this crack
function zoneHaul(n){const sp=(k,v)=>{for(let q=0;q<v;q+=CART_STACK){const a=Math.random()*6.283,r=rnd(.7,1.9);matDrop(n.fx+Math.cos(a)*r,n.fy+Math.sin(a)*r,k,Math.min(CART_STACK,v-q))}};
  sp('chitin',27);sp('salvage',24);lt('haul',27);lt('haulS',24);/* three zones pay what four did */if(n.stash){sp('chitin',n.stash.c);sp('salvage',n.stash.s);n.stash=null}n.dlost=0;
  if(!UP.mask&&!n.bossOnly)drops.push({x:n.fx+.8,y:n.fy+.3,kind:'mask',v:1,life:1e9,mat:1,ph:0})}

// ---- theft: leave the cart unattended (out of its room or off-screen) and the walls come for it ----
// ~45 s: thieves crawl out and drag single stacks toward the nearest open crack (kill one and its stack drops). ~3 min, or half the loot gone: the cart is busted,
// everything taken, wheels and frame dragged into nearby rooms, webbed or guarded. A lit fireplace by the cart keeps crawlers off; ember moths still come. Cart armor slows it all.
const roomAt=(x,y)=>{const tx=Math.floor(x),ty=Math.floor(y);for(const r of L1R)if(r.has(tx,ty))return r;return null};
function cartAttended(){const c=CART,vw=VW/TS/2+.5,vh=VH/TS/2+.5;if(Math.abs(c.x-camX)>vw||Math.abs(c.y-camY)>vh)return false;const a=roomAt(c.x,c.y),b=roomAt(P.x,P.y);return!a||!b||a===b||cartDist(P.x,P.y)<3}
const bankN=()=>CART?CART.bank.c+CART.bank.s:0,CART_T1=()=>20,CART_GNAW=4,CART_WEAR=()=>UP.cart?10:5,CART_PRY=3;/* cart armor: plates to pry off for every load, twice the gnawing to come apart, holds 150 s *//* T1: unattended seconds (scaled by the spot's danger) before thieves come, cart armor holds them off longer; an empty cart: each thief pulls at it for CART_GNAW s, CART_WEAR of them and it's busted */
/* how much trouble the cart is in, for the edge arrow and the minimap: 2 = thieves at it (the bird's alarm), 1 = about to be (most of the way to T1), 0 = fine */
/* the cart's off-screen arrow: only while a bug is actually at it (gnawing, or has just taken something) */const cartAlert=()=>{const c=CART;if(!CARTM||!c||c.state!=='ok')return 0;return t-(c.hitT??-9)<3||mites.some(m=>m.thief&&!m.dead&&(m.thief.phase==='gnaw'||m.thief.phase==='go'&&cartDist(m.x,m.y)<1))?2:0};
function cartHearth(){const c=CART;return hearths.some(h=>h.lit&&Math.hypot(h.x-c.x,h.y-c.y)<4.5)}
// danger at a parking spot (design bible: The cart): the rate the unattended timers run at. 0 by a lit fireplace (fully safe, moths too);
// light by a sconce or torch slows it, the dark speeds it, a crack or nest speeds it more, and next to a woken crack, a swarm or the boss lair it is almost at once
const DNG={light:.7,dark:1.25,crack:2,far:1.25,max:12};
function cartDanger(x,y){if(!terrLive(x,y))return 0;if(hearths.some(h=>h.lit&&Math.hypot(h.x-x,h.y-y)<4.5))return 0;
  const near=(a,b,R)=>Math.hypot(a-x,b-y)<R;let lit=false;
  for(const d of decor)if(d.lit&&near(d.x+d.w/2,d.y+1.4,4.5)){lit=true;break}
  if(!lit)for(const s of scons())if(s.lit&&near(s.lx,s.ly,4)){lit=true;break}
  if(!lit)for(const a of altars)if(near(a.x,a.y,3.5)){lit=true;break}
  let r=lit?DNG.light:DNG.dark;
  for(const n of nests){if(n.state==='dead')continue;const d=Math.hypot(n.fx-x,n.fy-y);if(n.state==='active'&&d<11||n.bossOnly&&d<14)return DNG.max;if(d<8)r*=DNG.crack;else if(d<14)r*=DNG.far}
  const rm=L1R.length?roomAt(x,y):null;if(rm&&rm.id==='great'&&!(BF&&BF.n&&BF.n.state==='dead'))return DNG.max;
  let sw=0;for(const m of mites)if(!m.dead&&!m.thief&&Math.abs(m.x-x)<7&&Math.abs(m.y-y)<7&&++sw>=10)return DNG.max;
  return Math.min(DNG.max,r)}
