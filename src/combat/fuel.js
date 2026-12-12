// fuel (design bible, Combat pickups, Dec 11): the flamethrower burns fuel while it fires; the sword uses none. Refills drop in fights
// (a dead ghoul may leave a can) and canisters lie at random spots round the map. Only the crypt runs on fuel so far: everywhere else
// the tank stays full (fuelOn).
//   burn   tank used per second of fire (100 = full)      drop  chance a kill leaves a can, rising as the tank runs low (low)
//   dropV  fuel in a dropped can                          cans  canisters on the map per 1000 floor tiles, each canV, gap tiles apart
const FUEL={burn:5,drop:.14,low:.2,dropV:20,cans:2.5,canV:35,gap:16,start:12};
function fuelOn(){return CRM&&!STUDIO&&!UPGM}
function fuelBurn(dt){if(!fuelOn()){P.fuel=100;return}P.fuel=Math.max(0,P.fuel-dt*FUEL.burn);if(window.FUELST)FUELST.fire+=dt}
// a kill in a fight: the drier the tank, the likelier a can (drop at full, drop+low when empty)
function fuelKillDrop(x,y){if(!fuelOn())return;const ch=FUEL.drop+FUEL.low*(1-P.fuel/100);if(Math.random()>=ch)return;
  drops.push({x:x+rnd(-.3,.3),y:y+rnd(-.2,.2),kind:'fuel',v:FUEL.dropV,life:1e9});if(window.FUELST)FUELST.dropped++}
// canisters on open floor, spread over the maze, none by the start
function fuelCans(){if(!fuelOn())return;let fl=0;for(let k=0;k<N;k++)if(!solid[k]&&CRY.d[k])fl++;const n=Math.round(fl/1000*FUEL.cans),got=[];
  for(let q=0,tr=0;q<n&&tr<n*200;tr++){const x=1+Math.floor(Math.random()*(W-2)),y=1+Math.floor(Math.random()*(H-2)),k=x+y*W;
    if(solid[k]||!CRY.d[k]||furn[k]||isSolid(x+1,y)||isSolid(x-1,y)||isSolid(x,y+1)||isSolid(x,y-1)||Math.hypot(x-SX,y-SY)<FUEL.start||got.some(g=>Math.hypot(g[0]-x,g[1]-y)<FUEL.gap))continue;
    got.push([x,y]);drops.push({x:x+.5,y:y+.5,kind:'fuel',v:FUEL.canV,life:1e9,can:1});q++}}
