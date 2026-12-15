// ---- two maps kept in memory at once (the bog and the inside of its tower): going in or out swaps the whole world over at once instead of
// building the other map again. The world is whatever the map's own start sets: the first time both are built (the tower straight after
// the bog, while the bog's title is up), the top-level variables that start changed are noted, and a map's snapshot is those variables'
// values. Going through the door saves the one you're leaving and puts back the other; the player's life, poison, kits, fuel, bombs and keys
// go with you as on any door (dtrSwap).
const WK={names:null,get:null,set:null,use:null,maps:{},tried:0};
const WK_SKIP=new Set(['t','tally','banner','texts','camX','camY','beatT']);/* time, the run's score and what's on screen carry on */
/* every top-level variable that can be assigned (a let), found once by trying the names in the page's own script */
function wkScan(){if(WK.names)return WK.names;const __src=[...document.scripts].map(__s=>__s.textContent).join('\n'),__toks=[...new Set(__src.match(/[A-Za-z_$][\w$]*/g)||[])],__L=[];
  for(const __k of __toks){if(__k.startsWith('__')||__k==='arguments'||__k in window||WK_SKIP.has(__k))continue;try{eval(__k);eval(__k+'='+__k);__L.push(__k)}catch(__e){}}
  WK.names=__L;WK.get=eval('(()=>['+__L.join(',')+'])');WK.set=eval('((__v,__m)=>{'+__L.map((__k,__i)=>'if(__m['+__i+'])'+__k+'=__v['+__i+'];').join('')+'})');return __L}
/* which of them a map's start changes: those make up the world */
function wkDiff(a,b){const m=new Uint8Array(a.length);for(let i=0;i<a.length;i++)if(a[i]!==b[i]&&!(a[i]!==a[i]&&b[i]!==b[i]))m[i]=1;if(WK.use)for(let i=0;i<m.length;i++)m[i]|=WK.use[i];WK.use=m}
function wkKey(){return CGM&&bogTowers.length?'bog':TWM?'tower':null}
function wkSave(){const k=wkKey();if(!k||!WK.use)return;WK.maps[k]=WK.get()}
function wkLoad(k){const v=WK.maps[k];if(!v)return false;WK.set(v,WK.use);FSPR.clear();FLC.c=null;fieldDirty=true;state='play';return true}
function wkForce(k){for(const f of['APFORCE','CYFORCE','FORESTFORCE','CRAGFORCE','ROADFORCE','UPGFORCE','CRYPTFORCE','SWARMFORCE','BOSSFORCE','TURTFORCE','TWRFORCE','MAZESTART'])window[f]=0;Object.assign(window,DTR_MAP[k]||{});window.L1FORCE=1;window.EXPLOREFORCE=1}
/* the bog has just been built: build its tower's inside too, note what changed, and put the bog back */
function wkPrebuild(){if(STUDIO||!CGM||!bogTowers.length||WK.maps.tower)return;wkScan();const bot=window.BOT,hash=location.hash,F={};for(const f of['CRAGFORCE','TWRFORCE','TURTFORCE','L1FORCE','EXPLOREFORCE','BOTWATCH'])F[f]=window[f];
  const a=WK.get();try{wkForce('tower');window.BOTWATCH=0;start();const b=WK.get();wkDiff(a,b);WK.maps.tower=b;WK.maps.bog=a}catch(e){console.error('tower prebuild failed',e);WK.maps={};WK.use=null}
  Object.assign(window,F);WK.set(a,WK.use||new Uint8Array(a.length).fill(1));FSPR.clear();FLC.c=null;fieldDirty=true;state='play';window.BOT=bot;if(location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash)}
function wkReset(){WK.maps={};WK.tried=0}
