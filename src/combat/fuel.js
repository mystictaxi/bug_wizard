// fuel (design bible, Combat pickups, Dec 11): the flamethrower burns fuel while it fires; the sword uses none. Refills drop in fights
// (a dead ghoul, beetle or big bug may leave a can) and canisters lie at random spots round the map. The crypt, the forest and the bog run on fuel;
// everywhere else the tank stays full (fuelOn).
//   burn   tank used per second of fire (100 = full)      drop  chance a kill leaves a can, rising as the tank runs low (low)
//   dropV  fuel in a dropped can                          cans  canisters on the map per 1000 floor tiles, each canV, gap tiles apart
const FUEL={burn:5,drop:.14,low:.2,dropV:20,cans:2.5,canV:35,gap:16,start:12};
function fuelOn(){return(CRM||FOM&&!RDM)&&!STUDIO}
function fuelBurn(dt){if(!fuelOn()){P.fuel=100;return}P.fuel=Math.max(0,P.fuel-dt*FUEL.burn);if(window.FUELST)FUELST.fire+=dt}
// a kill in a fight: the drier the tank, the likelier a can (drop at full, drop+low when empty)
function fuelKillDrop(x,y){if(!fuelOn())return;const ch=FUEL.drop+FUEL.low*(1-P.fuel/100);if(Math.random()>=ch)return;
  drops.push({x:x+rnd(-.3,.3),y:y+rnd(-.2,.2),kind:'fuel',v:FUEL.dropV,life:1e9});if(window.FUELST)FUELST.dropped++}
// canisters on open floor, spread over the map, none by the start: the crypt's wading floor, or (the forest) dry ground walkable from the start
function fuelFloor(){const f=new Uint8Array(N);if(CRM){for(let k=0;k<N;k++)if(!solid[k]&&CRY.d[k])f[k]=1;return f}if(CRY){const g=fuelFloor0();for(let k=0;k<N;k++)if(CRY.d[k])g[k]=0;return g}/* nothing left lying in the abbey's flood outside */return fuelFloor0()}
function fuelFloor0(){const f=new Uint8Array(N);
  if(CGM){const G=gard;for(let k=0;k<N;k++)if(!solid[k]&&!bogSoft(k)&&(!G.wet||!G.wet[k]||G.bwT&&G.bwT[k]))f[k]=1;return f}/* the bog: cans lie on the planks and the firm ground, never out in the mud */
  const q=[Math.floor(SX)+Math.floor(SY)*W];f[q[0]]=1;while(q.length){const k=q.pop(),x=k%W,y=(k/W)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b,nk=nx+ny*W;if(nx<1||ny<1||nx>=W-1||ny>=H-1||f[nk]||isSolid(nx,ny)||wetTile(nx,ny)&&!(gard&&gard.strmId&&gard.strmId[nk]&&!strmDeepT(nx,ny)))continue;f[nk]=1;q.push(nk)}}/* over a stream's shallows too (the ford), but nothing lies in the water */for(let k=0;k<N;k++)if(f[k]&&gard&&gard.strmId&&gard.strmId[k])f[k]=0;return f}
function fuelCans(){if(!fuelOn())return;const fm=fuelFloor();let fl=0;for(let k=0;k<N;k++)if(fm[k])fl++;const n=Math.round(fl/1000*FUEL.cans),got=[];
  for(let q=0,tr=0;q<n&&tr<n*200;tr++){const x=1+Math.floor(Math.random()*(W-2)),y=1+Math.floor(Math.random()*(H-2)),k=x+y*W;
    if(!fm[k]||furn[k]||isSolid(x+1,y)||isSolid(x-1,y)||isSolid(x,y+1)||isSolid(x,y-1)||Math.hypot(x-SX,y-SY)<FUEL.start||got.some(g=>Math.hypot(g[0]-x,g[1]-y)<FUEL.gap))continue;
    got.push([x,y]);drops.push({x:x+.5,y:y+.5,kind:'fuel',v:FUEL.canV,life:1e9,can:1});q++}}
