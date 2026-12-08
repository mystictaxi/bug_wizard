// ---- ENC: the encounter's tunables and the stats', all in one place
const ENC={
  start:{intim:1,ruth:0,comp:0},// starting stats (intimidation starts at 1: his one mask)
  gain:{mask:1,killIntim:1,killRuth:1,strikeFirst:.5,spare:-.5,block:.5,threaten:.25,take:.25},
  attack:{perPoint:.08,max:.85},// odds a tense line sets off their attack: (temper - intimidation) x perPoint, capped
  talk:{hazard:.05,angry:2.5,tense:4,hot:.5,early:.55,sched:[.3,2.6]},// besides tense lines, an attack can come at any moment: per second, odds x hazard (x angry, x tense while a tense line is up; hot: flat);
    // a block with nothing coming keeps his sword up for early s (no second block till it drops); a tense line's attack comes sched s into it
  swing:{drift:[.25,.95],perComp:.06,wind:.14},// the hand drifting to the knife (random, sometimes an instant; Composure lengthens it), the wind-up with its pink glint
  win:{base:.24,touch:.06,perComp:.015,max:.12},// then the block window as the blade comes at him (s); wider on touch, and with Composure
  counterT:.9,disarm:.45,riposte:.08,// after a good block: time to counter; odds it knocks the knife away; after they block his blow, odds per temper point they come straight back
  guardOdds:{calm:-.25,wary:.1,angry:.15,max:.8},// their block against his blow: TALK.who guard + by mood
  decks:{// cards, by count: his blow (normal, unawares, counter), theirs on him
    jory:{miss:2,graze:3,wound:2,fatal:1},sneak:{miss:1,graze:2,wound:3,fatal:2},counter:{miss:0,graze:2,wound:3,fatal:2},them:{miss:2,graze:3,wound:2,fatal:1},
    perRuthFatal:.5,perCompSafe:.5,maxBonus:2},// Ruthlessness adds fatal cards to his decks; Composure trades their wound and fatal cards for misses
  hurt:{local:{graze:1,wound:2},joryn:{graze:1,wound:3}},hp:{local:3},
  flee:{hp:1,temper:6,odds:.5},// at flee.hp or less, if their temper is under flee.temper, they may run
  threat:{base:.25,perIntim:.12,hurt:.3,disarmed:.25,perTemper:.05,help:.4,lash:.5},// odds a threat works; when it does, odds they turn helpful (else they beg and bargain); when it fails, odds they go for him
  leaveAtk:{base:.3,perTemper:.04},// odds they go for him as he gets up to leave after a fight
  typeCps:42};
const TALK_PAL={k:'#000000',n:'#0b0e26',b:'#1b2050',B:'#2e3a78',t:'#16343c',T:'#3a6e70',p:'#2a1e3e',P:'#5a4a72',s:'#9a8478',S:'#64544e',w:'#b8c0d0',o:'#c8783a',g:'#5a7a4a',r:'#d0507a'};

// ---- stats: earned by actions, saved (bw_stats), never reset on death or a new run. The bot never loads or saves them.
let STATS=null;
function statsLoad(){const z=()=>({...ENC.start,kills:0,masks:1,taken:[]});STATS=z();if(window.BOTWATCH||window.BOTRUN)return STATS;try{Object.assign(STATS,JSON.parse(localStorage.getItem('bw_stats')||'{}'))}catch(e){}if(/(^|[#&])wipestats\b/.test(location.hash)){STATS=z();statsSave()}return STATS}
function statsSave(){if(window.BOTWATCH||window.BOTRUN||!STATS)return;try{localStorage.setItem('bw_stats',JSON.stringify(STATS))}catch(e){}}
function statGain(k,v){if(!STATS)statsLoad();STATS[k]=Math.max(0,Math.round((STATS[k]+v)*100)/100);statsSave()}
const attackOdds=temper=>clamp((temper-STATS.intim)*ENC.attack.perPoint,0,ENC.attack.max),
  blockWin=()=>ENC.win.base+(document.body.classList.contains('kb')?0:ENC.win.touch)+Math.min(ENC.win.max,STATS.comp*ENC.win.perComp);

