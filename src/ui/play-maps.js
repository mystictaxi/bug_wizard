// MAPS HANDED IN FROM THE EDITOR: every levels/maps/<name>/map.json, put in by build.py (pictures and all); each has its own title
// button (build.py writes them into the page). A map plays as the editor's Play does (a painted forest: src/outdoors/painted.js).
const PLAYMAPS=/*@MAPS@*/;
// play a painted map (an editor map, or one handed in): every other map's switch off, its own seed
function playPainted(d){for(const f of['APFORCE','CYFORCE','FORESTFORCE','CRAGFORCE','ROADFORCE','UPGFORCE','CRYPTFORCE','SWARMFORCE','BOSSFORCE','TURTFORCE','TWRFORCE','MAZESTART'])window[f]=0;
  gearReset()/* the editor's own look at the map may have filled the bag */;window.EDMAP=levelIn(d);window.HLWALK=0;window.EXPLOREFORCE=1;window.BOTWATCH=false;window.L1FORCE=1;mapSeed=d.paint.seed||1;MODE='flame';start()/* not fresh: that would roll a new seed */}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pmap]');if(!b||state!=='title')return;e.stopImmediatePropagation();const d=PLAYMAPS.find(m=>m._dir===b.dataset.pmap);if(d)playPainted(JSON.parse(JSON.stringify(d)))},true);
