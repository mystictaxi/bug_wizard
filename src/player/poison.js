// ---- poison (design bible: Poison). Armour is gone (its 4 went into life, 12 in all); in its place a bar that fills with the world's poison.
// It rises slowly all the time on the maps that have it (the candle maps: cndOn), faster in a worse area, faster still wading toxic water or in
// a gas cloud; the better mask slows what you breathe, the wading boots what you wade. Full, it eats your life (one every POIS.drain s) until
// you use a cure kit or die. Kits are found (scattered over the map like mana bottles, in caches), carried up to POIS.kits, and used from the pause
// panel (confirm on one), which empties the bar. Death empties it too; kits carried stay carried.
//   air    bar per second just for being there, by map (100 = full)      wade   more while wading: bog pools, the tower's moat, the flooded abbey
//          (stream: a poison stream's water, ~30 s to full: wading is costly, hop the stepping stones)
//   gas    more inside a gas cloud (the monastery head's burp)          mask   breathing (air, gas) with the better mask: times this
//   boots  wading with the wading boots: times this                     drain  seconds per point of life once the bar is full
//   scat   kits lying on the map per 1000 floor tiles (at least 2), gap tiles apart, none within start tiles of the way in
// kept very slow everywhere: a slow worry, never a nag. Full bar: forest air ~110 min, abbey ~80, bog ~65; wading bog pools ~10 min, the moat ~4, the abbey's water ~25
const POIS={air:{forest:.015,bog:.025,abbey:.02},wade:{bog:.15,moat:.4,abbey:.05,stream:3},gas:1,mask:.5,boots:.25,drain:6,kits:3,scat:.8,gap:24,start:16};
function poisOn(){return typeof cndOn==='function'&&cndOn()&&!STUDIO}
// where he is: which map's air, and what he's wading
function poisArea(){return CRM?'abbey':CGM?'bog':'forest'}
function poisWade(){if(P.fly||P.drop||P.z>.3)return null;const k=Math.floor(P.x)+Math.floor(P.y)*W;
  if(CRY&&CRY.d&&CRY.d[k])return'abbey';if(CRM)return null;/* the abbey's water, inside or spilled out round its front */
  const G=typeof gard!=='undefined'&&gard;if(G&&G.strmId&&G.strmId[k]&&G.wet&&G.wet[k])return strmOnStone(P.x,P.y)?null:'stream';/* dry on a stepping stone *//* a poison stream (streams.js) */if(!G||!G.crag||!G.wet||!G.wet[k])return null;if(G.bw&&bogOnBoard(P.x,P.y))return null;
  return G.moat&&gPondD(G.moat,P.x,P.y)<1?'moat':'bog'}
function poisRate(){const ms=UP&&UP.mask?POIS.mask:1;let r=(POIS.air[poisArea()]||0)*ms;const w=poisWade();if(w)r+=POIS.wade[w]*(BOOTS?POIS.boots:1);
  if(typeof skGas!=='undefined'&&skGas.length&&skGasIn(P.x,P.y))r+=POIS.gas*ms;return r}
function poisTick(dt){P.poisFast=0;if(!poisOn()){P.pois=0;return}if(state!=='play'||introT>0||deathT>0||P.eaten)return;
  const r=poisRate();poisHarsh(r);P.poisFast=r>=POIS_FLASH;P.pois=Math.min(100,(P.pois||0)+r*dt);if(P.pois<100){P.poisD=0;return}
  /* full: life drains, a point every POIS.drain s */if(!P.poisD)boostHit();P.poisD=(P.poisD||0)+dt;P.hp-=dt/POIS.drain;redA=Math.max(redA,.08);
  if((P.poisD%POIS.drain)<dt){sfx('hurt');burst(P.x,P.y,3,POIS_COL,2)}if(P.hp<=0){P.hp=0;gameOver()}}
// the first time the poison comes on fast (a harsh area: the bog's air, the flooded abbey, wading toxic water, a gas cloud), a short line, once ever
const POIS_HARSH=.06;
// poisoned fast (wading a stream or the tower's moat, in a gas cloud; not the slow air or the bog's pools): he flashes purple, each pixel to a purple
// of its own brightness like the red hurt flash (draw-player.js), so his outline stays black; slower than the hurt flicker, and a hit's red wins
const POIS_FLASH=.3,POIS_RAMP=[[89,26,123],[154,74,216],[168,149,222]];
function poisFlashOn(){return P.poisFast&&state==='play'&&Math.floor(t*6)%2}
function poisHarsh(r){if(r<POIS_HARSH||poisHarsh.done)return;poisHarsh.done=1;try{if(localStorage.getItem('bw_harsh'))return;localStorage.setItem('bw_harsh','1')}catch(e){}showBanner('THE AIR THICKENS','the mask lets some of it through',POIS_COL)}
// a cure kit: the bar empties
function poisKit(){if(!(P.kits>0)||!(P.pois>0))return false;P.kits--;P.pois=0;P.poisD=0;sfx('pickup');burst(P.x,P.y,12,'#4f8a86',3);return true}
function poisTake(d){if((P.kits||0)>=POIS.kits)return;P.kits=(P.kits||0)+1;d.life=0;sfx('pickup')}
// kits lying on the map: the mana bottles' open floor, fewer and further apart
function poisScatter(){if(!poisOn())return;const fm=manaFloor();let fl=0;for(let k=0;k<N;k++)if(fm[k])fl++;const n=Math.max(2,Math.round(fl/1000*POIS.scat)),got=[];
  for(let q=0,tr=0;q<n&&tr<n*300;tr++){const x=1+Math.floor(Math.random()*(W-2)),y=1+Math.floor(Math.random()*(H-2)),k=x+y*W;
    if(!fm[k]||furn[k]||isSolid(x+1,y)||isSolid(x-1,y)||isSolid(x,y+1)||isSolid(x,y-1)||Math.hypot(x-SX,y-SY)<POIS.start||got.some(g=>Math.hypot(g[0]-x,g[1]-y)<POIS.gap)||drops.some(d=>Math.hypot(d.x-x-.5,d.y-y-.5)<2))continue;
    got.push([x,y]);drops.push({x:x+.5,y:y+.5,kind:'kit',life:1e9,ph:Math.random()*6.283});q++}}
// the side panel: the bar under life (purple, flashing red once full), then the kits carried, one small flask each; confirm on one uses it
const POIS_COL='#9a4ad8',POIS_EMP='#2a2232';
function poisPanel(c,x,y,w){/* always shown, every map; it only fills where there's poison */const px=2,h=8,full=P.pois>=100,fl=full&&Math.floor(t*4)%2;invReg('poison','poison level',x,y,w,h,null);
  c.fillStyle='#000';c.fillRect(x-2,y-2,w+4,h+4);c.fillStyle=POIS_EMP;c.fillRect(x,y,w,h);const fw=Math.round(w*clamp((P.pois||0)/100,0,1)/px)*px;c.fillStyle=fl?BAR_RED:POIS_COL;c.fillRect(x,y,fw,h);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x,y,fw,px);return y+h+12}/* the cure kits are drawn lower in the panel, only the ones carried (nes-hud.js) */
function poisKitsRow(c,x,y,px){const n=P.kits||0,s=11*px+6;for(let i=0;i<n;i++){const bx=x+i*(s+8),has=1;invIcon(c,'kit',bx+3,y+3,px);
    if(has)invReg('kit'+i,P.pois>0?'cure kit: use it':'cure kit',bx,y,s,s,P.pois>0?()=>poisKit():null)}poisKitsRow.x=x+n*(s+8);return n?y+s+8:y}
