// mana (design bible, Combat pickups, Dec 11): the flamethrower burns mana while it fires; the sword uses none. Refills drop in fights
// (a dead ghoul, beetle or big bug may leave a bottle) and bottles lie at random spots round the map. Every map that's played runs
// on mana (survOn, below).
//   burn   tank used per second of fire (100 = full)      drop  chance a kill leaves a bottle, rising as the tank runs low (low)
//   rest   seconds without casting before the tank refills by itself   fill  seconds to refill from empty   lock  seconds the tank stays dead after he drains it
//   back   the tank has to refill this far after a drain before the flame lights again, so a held button can't keep it at zero
//   dropV  mana in a dropped can                          bottles  bottles on the map per 1000 floor tiles, each canV, gap tiles apart
const MANA={max:50,back:.25,rest:1,fill:3.5,lock:2,burn:5,drop:.14,low:.2,dropV:20,cans:2.5,canV:35,gap:16,start:12};
/* the survival rules (mana, the magic candle, exhaustion) are one system on every map that's played. Only the scenes (the road in, the pub) and the test rooms
   (the monster arena and upgrade room, the swarm room, the boss test, the studio) go without */
function survOn(){return !RDM&&!PUBM&&!UPGM&&!SWR&&!BOSSM&&!STUDIO}
function manaOn(){return survOn()||!!UPGM/* the arena and upgrade room run on the same tank */}
function manaBurn(dt){tireAdd(TIRE.cast*dt);if(!manaOn()){P.mana=MANA.max;return}P.mana=Math.max(0,P.mana-dt*MANA.burn);P.manaRest=0;if(P.mana<=0){P.manaLock=MANA.lock;P.manaDry=1}if(window.MANAST)MANAST.fire+=dt}
// the tank refills by itself once he has stopped casting for MANA.rest, filling in MANA.fill; drained to zero it stays dead for MANA.lock first
function manaTick(dt){if(!manaOn()){P.manaDry=0;return}if(P.manaDry&&P.mana>=MANA.max*MANA.back)P.manaDry=0;P.manaRest=(P.manaRest||0)+dt;if(P.manaLock>0){P.manaLock-=dt;return}if(P.manaRest>=MANA.rest&&P.mana<MANA.max)P.mana=Math.min(100,P.mana+dt*100/MANA.fill)}
// a kill in a fight: the drier the tank, the likelier a bottle (drop at full, drop+low when empty)
function manaKillDrop(x,y){if(!manaOn())return;const ch=MANA.drop+MANA.low*(1-P.mana/MANA.max);if(Math.random()>=ch)return;
  drops.push({x:x+rnd(-.3,.3),y:y+rnd(-.2,.2),kind:'mana',v:MANA.dropV,life:1e9});if(window.MANAST)MANAST.dropped++}
// bottles on open floor, spread over the map, none by the start: the crypt's wading floor, or (the forest) dry ground walkable from the start
function manaFloor(){const f=new Uint8Array(N);if(CRM){for(let k=0;k<N;k++)if(!solid[k]&&CRY.d[k])f[k]=1;return f}if(CRY){const g=manaFloor0();for(let k=0;k<N;k++)if(CRY.d[k])g[k]=0;return g}/* nothing left lying in the abbey's flood outside */return manaFloor0()}
function manaFloor0(){const f=new Uint8Array(N);
  if(CGM){const G=gard;for(let k=0;k<N;k++)if(!solid[k]&&!bogSoft(k)&&(!G.wet||!G.wet[k]||G.bwT&&G.bwT[k]))f[k]=1;return f}/* the bog: bottles lie on the planks and the firm ground, never out in the mud */
  const q=[Math.floor(SX)+Math.floor(SY)*W];f[q[0]]=1;while(q.length){const k=q.pop(),x=k%W,y=(k/W)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b,nk=nx+ny*W;if(nx<1||ny<1||nx>=W-1||ny>=H-1||f[nk]||isSolid(nx,ny)||wetTile(nx,ny)&&!(gard&&gard.strmId&&gard.strmId[nk]&&!strmDeepT(nx,ny)))continue;f[nk]=1;q.push(nk)}}/* over a stream's shallows too (the ford), but nothing lies in the water */for(let k=0;k<N;k++)if(f[k]&&gard&&gard.strmId&&gard.strmId[k])f[k]=0;return f}
function manaCans(){if(!manaOn())return;const fm=manaFloor();let fl=0;for(let k=0;k<N;k++)if(fm[k])fl++;const n=Math.round(fl/1000*MANA.cans),got=[];
  for(let q=0,tr=0;q<n&&tr<n*200;tr++){const x=1+Math.floor(Math.random()*(W-2)),y=1+Math.floor(Math.random()*(H-2)),k=x+y*W;
    if(!fm[k]||furn[k]||isSolid(x+1,y)||isSolid(x-1,y)||isSolid(x,y+1)||isSolid(x,y-1)||Math.hypot(x-SX,y-SY)<MANA.start||got.some(g=>Math.hypot(g[0]-x,g[1]-y)<MANA.gap))continue;
    got.push([x,y]);drops.push({x:x+.5,y:y+.5,kind:'mana',v:MANA.canV,life:1e9,can:1});q++}}
