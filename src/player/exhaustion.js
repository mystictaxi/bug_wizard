// ---- exhaustion (design bible: Exhaustion): the purple bar under life. Everything he does on the road tires him, some things far more than others,
// and all it does is slow his walk, a little at first and more as the bar fills; it never costs life or weakens his fire. Only one thing clears it:
// a sit-down with his pipe, on a stump, a low rock or a chair (src/player/pipe.js). A tonic (a stoppered flask: found on the map and in caches, up to TIRE.kits carried, drunk
// from the pause panel) takes a little off. Dying doesn't rest him. It runs on the overworld, the abbey and inside the bog's tower (tireOn).
//   walk   bar per tile on foot (100 = full), times the ground's own (area); riding costs nothing     cast   per second of fire
//   swing  per sword swing     hit  per point of life lost     block  a blow met with the shield: small, a brute's, a very big one's
//   held   per second in something's grip     gas  per second in poison mist or gas (the better mask: times mask; the veil ring: none)
//   wade   per second in bad water: bog pools, the tower's moat, the flooded abbey, a poison stream (the wading boots: times boots)
//   slow   how much of his pace is gone with the bar full     tonic  what one takes off     told  the bar at which he's first told what helps
//   scat   tonics lying on the map per 1000 floor tiles (at least 2), gap tiles apart, none within start tiles of the way in
const TIRE={walk:.007,area:{forest:1,abbey:1.3,bog:1.6},cast:.12,swing:.06,hit:1,block:[.4,4,8],held:1.5,gas:1,mask:.5,wade:{bog:.15,moat:.4,abbey:.05,stream:1.2},boots:.25,
  slow:.35,tonic:25,told:40,kits:3,scat:.8,gap:24,start:16};
function tireOn(){return typeof cndOn==='function'&&(cndOn()||TWM)&&!STUDIO}
/* any: from a creature's own attack, which tires him in the monster arena too, where nothing else does */
function tireAdd(n,any){if(n>0&&(tireOn()||any&&ARENA())&&state==='play'&&!P.smoke&&!(deathT>0))P.tired=Math.min(100,(P.tired||0)+n)}
/* his pace, as a share of a rested man's (updFloor) */
function tirePace(){return(P.slowT>0?SPIT.pace:1)*((tireOn()||ARENA())&&!mountRider()?1-TIRE.slow*(P.tired||0)/100:1)}
// where he is: which map's ground, and what he's wading
function tireArea(){return CRM||INM?'abbey':CGM||TWM?'bog':'forest'}
function tireWade(){if(P.fly||P.drop||P.z>.3)return null;const k=Math.floor(P.x)+Math.floor(P.y)*W;
  if(CRY&&CRY.d&&CRY.d[k])return'abbey';if(CRM||INM)return null;/* the abbey's water, inside or spilled out round its front */
  const G=typeof gard!=='undefined'&&gard;if(G&&G.strmId&&G.strmId[k]&&G.wet&&G.wet[k])return strmOnStone(P.x,P.y)?null:'stream';/* dry on a stepping stone *//* a poison stream (streams.js) */if(!G||!G.crag||!G.wet||!G.wet[k])return null;if(G.bw&&bogOnBoard(P.x,P.y))return null;
  return G.moat&&gPondD(G.moat,P.x,P.y)<1?'moat':'bog'}
/* what the poison round him takes out of him, per second */
function tirePoison(){const w=tireWade();let r=w?TIRE.wade[w]*(BOOTS?TIRE.boots:1):0;
  if(typeof skGas!=='undefined'&&skGas.length&&!pmVeil()&&skGasIn(P.x,P.y))r+=TIRE.gas*(UP&&UP.mask?TIRE.mask:1);return r}
function tireTick(dt){P.poisFast=0;if(P.smoke||!tireOn()||state!=='play'||introT>0||deathT>0)return;const was=P.tired||0,r=tirePoison();P.poisFast=r>=POIS_FLASH;
  tireAdd(r*dt);if(P.gheld||P.grabbed||P.eaten)tireAdd(TIRE.held*dt);else if(!mountRider()&&!P.fly&&!P.drop)tireAdd(TIRE.walk*TIRE.area[tireArea()]*Math.hypot(P.vx,P.vy)*dt);
  if(P.tired>=100&&was<100)showBanner('WORN OUT','find a seat and smoke your pipe',TIRE_COL);else if(P.tired>=TIRE.told)tireTell()}
// the first time he's really tired, a short line, once ever
function tireTell(){if(tireTell.done)return;tireTell.done=1;try{if(localStorage.getItem('bw_tired'))return;localStorage.setItem('bw_tired','1')}catch(e){}showBanner('YOU ARE SLOWING DOWN','find a seat and smoke your pipe',TIRE_COL)}
// in bad poison (wading a stream or the tower's moat, in a gas cloud; not the bog's pools): he flashes purple, each pixel to a purple
// of its own brightness like the red hurt flash (draw-player.js), so his outline stays black; slower than the hurt flicker, and a hit's red wins
const POIS_FLASH=.3,POIS_RAMP=[[89,26,123],[154,74,216],[168,149,222]];
function poisFlashOn(){return P.poisFast&&state==='play'&&Math.floor(t*6)%2}
// a tonic: a little of it goes
function tireTonic(){if(!(P.kits>0)||!(P.tired>0))return false;P.kits--;P.tired=Math.max(0,P.tired-TIRE.tonic);sfx('gulp');burst(P.x,P.y,8,'#4f8a86',3);return true}
function tireTake(d){if((P.kits||0)>=TIRE.kits)return;P.kits=(P.kits||0)+1;d.life=0;sfx('pickup')}
// tonics lying on the map: the mana bottles' open floor, fewer and further apart
function tireScatter(){if(!tireOn()||TWM)return;const fm=manaFloor();let fl=0;for(let k=0;k<N;k++)if(fm[k])fl++;const n=Math.max(2,Math.round(fl/1000*TIRE.scat)),got=[];
  for(let q=0,tr=0;q<n&&tr<n*300;tr++){const x=1+Math.floor(Math.random()*(W-2)),y=1+Math.floor(Math.random()*(H-2)),k=x+y*W;
    if(!fm[k]||furn[k]||isSolid(x+1,y)||isSolid(x-1,y)||isSolid(x,y+1)||isSolid(x,y-1)||Math.hypot(x-SX,y-SY)<TIRE.start||got.some(g=>Math.hypot(g[0]-x,g[1]-y)<TIRE.gap)||drops.some(d=>Math.hypot(d.x-x-.5,d.y-y-.5)<2))continue;
    got.push([x,y]);drops.push({x:x+.5,y:y+.5,kind:'kit',life:1e9,ph:Math.random()*6.283});q++}}
// the side panel: the bar under life (purple, blinking paler once full), then the tonics carried, one small flask each; confirm on one drinks it
const TIRE_COL='#9a4ad8',TIRE_FULL='#a895de',TIRE_EMP='#2a2232';
function tireBarCol(){return P.tired>=100&&Math.floor(t*3)%2?TIRE_FULL:TIRE_COL}
function tireName(){return P.tired>=100?'exhaustion: worn out':'exhaustion'}
function tirePanel(c,x,y,w,hh){/* always shown, every map */const px=2,h=hh||8;invReg('tired',tireName(),x,y,w,h,null);
  c.fillStyle='#000';c.fillRect(x-2,y-2,w+4,h+4);c.fillStyle=TIRE_EMP;c.fillRect(x,y,w,h);const fw=Math.round(w*clamp((P.tired||0)/100,0,1)/px)*px;c.fillStyle=tireBarCol();c.fillRect(x,y,fw,h);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x,y,fw,px);return y+h+12}/* the tonics are drawn lower in the panel, only the ones carried (nes-hud.js) */
const tonicName=()=>P.tired>0?'tonic: drink it\ntakes a little exhaustion off':'tonic';
function tireKitsRow(c,x,y,px){const n=P.kits||0,s=11*px+6;for(let i=0;i<n;i++){const bx=x+i*(s+8);invIcon(c,'kit',bx+3,y+3,px);
    invReg('kit'+i,tonicName(),bx,y,s,s,P.tired>0?()=>tireTonic():null)}tireKitsRow.x=x+n*(s+8);return n?y+s+8:y}
