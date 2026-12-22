// ---- two maps kept in memory at once (the bog and the inside of its tower): going in or out swaps the whole world over at once instead of
// building the other map again. The world is whatever the map's own start sets: the first time both are built (the tower straight after
// the bog, while the bog's title is up), the top-level variables that start changed are noted, and a map's snapshot is those variables'
// values. Going through the door saves the one you're leaving and puts back the other; the player's life, exhaustion, tonics, mana, bombs and keys
// go with you as on any door (dtrSwap).
const WK={flc:{},names:null,get:null,set:null,use:null,maps:{},tried:0};
const WK_SKIP=new Set(['t','tally','banner','texts','camX','camY','beatT']);/* time, the run's score and what's on screen carry on */
/* every top-level variable that can be assigned (a let), found once by trying the names in the page's own script */
function wkScan(){if(WK.names)return WK.names;const __src=[...document.scripts].map(__s=>__s.textContent).join('\n'),__toks=[...new Set(__src.match(/[A-Za-z_$][\w$]*/g)||[])],__L=[];
  for(const __k of __toks){if(__k.startsWith('__')||__k==='arguments'||__k in window||WK_SKIP.has(__k))continue;try{eval(__k);eval(__k+'='+__k);__L.push(__k)}catch(__e){}}
  WK.names=__L;WK.get=eval('(()=>['+__L.join(',')+'])');WK.set=eval('((__v,__m)=>{'+__L.map((__k,__i)=>'if(__m['+__i+'])'+__k+'=__v['+__i+'];').join('')+'})');return __L}
/* which of them a map's start changes: those make up the world */
function wkDiff(a,b){const m=new Uint8Array(a.length);for(let i=0;i<a.length;i++)if(a[i]!==b[i]&&!(a[i]!==a[i]&&b[i]!==b[i]))m[i]=1;if(WK.use)for(let i=0;i<m.length;i++)m[i]|=WK.use[i];WK.use=m}
function wkKey(){return CGM&&bogTowers.length?'bog':TWM?'tower':null}
function wkSave(){const k=wkKey();if(!k||!WK.use)return;WK.maps[k]=WK.get();WK.flc[k]={...FLC}/* its floor layer, still good for where you were */}
function wkLoad(k){const v=WK.maps[k];if(!v)return false;WK.set(v,WK.use);FSPR.clear();Object.assign(FLC,WK.flc[k]||{c:null,lx:0});for(const d of WDOORS)if(d.to&&d.st!=='shut'){/* the door you went through is shut behind you again */d.st='shut';d.t0=0;for(const q of d.ks){solid[q]=d.sv;furn[q]=FT.DOOR}}fieldDirty=true;state='play';return true}
function wkForce(k){for(const f of['APFORCE','CYFORCE','FORESTFORCE','CRAGFORCE','ROADFORCE','UPGFORCE','CRYPTFORCE','SWARMFORCE','BOSSFORCE','TURTFORCE','TWRFORCE','MAZESTART'])window[f]=0;Object.assign(window,DTR_MAP[k]||{});window.L1FORCE=1;window.EXPLOREFORCE=1}
/* one of the pair has just been built (the bog, or the tower from its title button): build the other too, note what changed, and put this
   one back, so every trip between them after is a swap */
function wkPrebuild(){if(STUDIO)return;const here=wkKey(),other=here==='bog'?'tower':here==='tower'?'bog':null;if(!other||WK.maps[other])return;wkScan();
  const bot=window.BOT,hash=location.hash,F={};for(const f of['CRAGFORCE','TWRFORCE','TURTFORCE','L1FORCE','EXPLOREFORCE','BOTWATCH'])F[f]=window[f];
  const a=WK.get(),fa={...FLC};try{wkForce(other);window.BOTWATCH=0;start();{/* one frame of it drawn now, out of sight, so its slow first-draw bakes (the bog's pools, its trees overhead) are done before you go */const cx=camX,cy=camY;camX=P.x;camY=P.y;try{draw()}catch(e){}camX=cx;camY=cy}const b=WK.get();wkDiff(a,b);WK.maps[other]=b;WK.maps[here]=a;WK.flc[other]={c:null,lx:0}}catch(e){console.error('prebuild failed',e);WK.maps={};WK.use=null}
  Object.assign(window,F);WK.set(a,WK.use||new Uint8Array(a.length).fill(1));FSPR.clear();Object.assign(FLC,fa);fieldDirty=true;state='play';window.BOT=bot;if(location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash)}
function wkReset(){WK.maps={};WK.flc={};WK.tried=0}
