// ---- death resets the map's common things (design bible: Magic candle checkpoint). When he wakes at the candle, or where the map began, every
// common enemy is back as the map started it, the dead ones risen and the live ones back at their posts, and every boost that lay in the map
// (out in the open, in a chest, in something that burns) lies there again. Bosses (the monastery head, the great dragonfly)
// stay as they are. None comes back within a candle's clear ground (CND.foeR) of where he wakes. Gear stays; the boosts he held are gone (stkReset). Taken once, on the first frame of play (cndTick), and put back by cndWake.
let RS=null;
// a copy of one enemy as it stood: its own fields, its small lists and plain records copied, anything bigger (a nest, a canvas) shared
function rsCopy(o){const c={};for(const k in o){const v=o[k];if(Array.isArray(v))c[k]=v.length<64?v.map(e=>Array.isArray(e)?e.slice():e&&typeof e==='object'&&Object.getPrototypeOf(e)===Object.prototype?Object.assign({},e):e):v;
  else if(v&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype&&Object.values(v).every(e=>e==null||typeof e!=='object'))c[k]=Object.assign({},v);else c[k]=v}return c}
const RS_LISTS=()=>({mites,foes,beetles,cents,ghouls,skBugs,dflies,salas,rollers,protos,dragons});
function rsSnap(){const L=RS_LISTS(),G=typeof gard!=='undefined'&&gard;RS={lists:{},str:null,mods:[]};
  for(const k in L)RS.lists[k]=(L[k]||[]).filter(e=>!e.dead&&!e.studio).map(rsCopy);
  if(G&&G.striders)RS.str=G.striders.filter(s=>!s.dead).map(rsCopy);
  /* the boosts lying in the map, and what each one hides in (so one in a chest that's been opened since lies out in front of it) */
  for(const d of drops)if(d.kind==='mod'&&d.life>0)RS.mods.push({d:rsCopy(d),hf:d.hid?d.hid.map(k=>furn[k]):null})}
function rsWake(wx,wy){if(!RS)return;const L=RS.lists,cp=a=>a.filter(e=>Math.hypot(e.x-wx,e.y-wy)>=CND.foeR).map(rsCopy);/* the ground round where he wakes stays clear (as far as a candle needs to go down) */
  mites=cp(L.mites);foes=cp(L.foes);beetles=cp(L.beetles);cents=cp(L.cents);ghouls=cp(L.ghouls);skBugs=cp(L.skBugs);dflies=cp(L.dflies);salas=cp(L.salas);rollers=cp(L.rollers);protos=cp(L.protos);dragons=cp(L.dragons);prShots=[];foeBalls=[];
  P.gheld=null;P.gx=[];P.snT=null;skGas=[];P.gasT=null;pmDangerGas();/* the head's poison clouds are gone */const G=typeof gard!=='undefined'&&gard;if(G&&RS.str){G.striders=RS.str.map(rsCopy);for(const Pl of G.pl||[])Pl.awake=0}/* the ponds lie still again till he wades in */
  drops=drops.filter(d=>d.kind!=='mod');for(const{d,hf}of RS.mods){const n=rsCopy(d);if(n.hid&&n.hid.some((k,i)=>furn[k]!==hf[i]||!solid[k])){n.hid=null;n.rise=0}drops.push(n)}
  fieldDirty=true}
