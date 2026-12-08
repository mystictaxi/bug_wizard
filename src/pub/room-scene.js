// ---- the room (level 1 builder format): one small tavern room, a door east to the dark, a stub of street outside
const L1PUB={W:34,H:30,start:[18.5,13.5],supply:[29.5,15.5],
 rooms:[["pub","The pub",'room','chamber','quiet','household',0,[[6,8,20,12]]],["out","Outside",'room','chamber','quiet','rim',0,[[27,13,4,4]]]],
 doors:[[26,14,2,0,'open']],stairs:[],drop:[],piles:[],grand:{plat:[],ledge:[],up:[],side:[],front:[],mass:[],banister:[],wells:[],drop:0,foot:0}};
const PUBSPOT={chair:[18,13],table:[17,14,3,2],stand:[16.35,14.75],counter:[9.5,13.6],slump:[25.2,17.5],door:[28.6,14.95],drink:[[9,16],[11,16]],kit:[20.55,14.55],candles:[[8.4,11.45],[11.2,14.45],[17.35,14.4]]};
// the room's fixed kit (called from the level 1 builder's furniture pass): the counter and its shelf, Joryn's table, the drinkers' table, barrels and crates
function pubKit(put,block,run){const[jx,jy]=PUBSPOT.chair,[tx,ty,tw,th]=PUBSPOT.table;
  run(7,8,5,FT.SHELF,2);block(7,11,5,2,FT.TABLE,2);put(6,13,FT.BARREL,3);put(6,14,FT.BARREL,3);put(6,18,FT.CRATE,2);put(7,18,FT.CRATE,2);
  block(tx,ty,tw,th,FT.TABLE,2);put(jx,jy,FT.CHAIR,2,2);put(jx+1,ty+th,FT.CHAIR,2,4|1);// his chair; across from him one stands knocked askew
  block(9,14,3,2,FT.TABLE,2);for(const[x,y]of PUBSPOT.drink)put(x,y,FT.CHAIR,2,0);
  block(22,9,2,2,FT.TABLE,2);put(22,11,FT.CHAIR,2,1);put(24,18,FT.BARREL,3);put(25,18,FT.BARREL,3);put(24,9,FT.CRATE,2)}

// ---- the scene
var PUBM=false,PUB=null;
const PUBDBG=/(^|[#&])dbg\b/.test(location.hash);
function pubStart(o){o=o||{};statsLoad();window.PUBFORCE=1;window.APFORCE=0;window.CYFORCE=0;window.L1FORCE=0;window.SWARMFORCE=0;window.BOSSFORCE=0;window.EXPLOREFORCE=0;window.BOTWATCH=false;MODE='flame';
  start(true);pubInit(o)}
function pubInit(o){const[jx,jy]=PUBSPOT.chair;P.x=jx+.5;P.y=jy+.5;P.vx=P.vy=0;P.face=0;P.d8=2;
  PUB={st:'intro',T:0,hot:!!(o.hot||window.PUBHOT||/(^|[#&])hot\b/.test(location.hash)),line:0,lines:null,tp:0,blip:0,rolled:{},atk:0,hideP:true,pose:'idle',poseT:0,flash:0,ember:0,puffT:1.5,smoke:[],zoom:1,fade:1,fadeTo:0,
    local:{x:PUBSPOT.counter[0],y:PUBSPOT.counter[1],flip:false,pose:'stand',poseT:0,f8:0,walk:0,hp:ENC.hp.local,alive:true,gone:false,flash:0,wp:[[13.5,13.6],[15.2,13.9],PUBSPOT.stand]},
    slump:false,masked:false,kit:true,fight:null,after:null,hpOut:null,box:null,skip:null,shake:0};
  for(const h of hearths){h.lit=true;h.low=1}nextRainbow=1e9;nextCrate=1e9;wallBugs.length=0;cents.length=0;beetles.length=0;mites.length=0;foes.length=0;/* nothing crawls in the pub */
  camX=P.x;camY=P.y;document.body.classList.add('pub');resize();pubCanvas()}
function pubLeave(){/* hand off into today's start: the approach, up to the castle doors */const hp=PUB?PUB.hpOut??P.hp:null;PUB=null;PUBM=false;document.body.classList.remove('pub');window.PUBFORCE=0;
  window.EXPLOREFORCE=0;window.BOSSFORCE=0;window.BOTWATCH=false;window.L1FORCE=1;window.APFORCE=1;MODE='flame';start(true);if(hp!=null)P.hp=clamp(hp,1,P.max);resize();pubDraw()}
function pubSay(lines,next){PUB.st='talk';PUB.lines=lines;PUB.line=0;PUB.tp=0;PUB.next=next;PUB.T=0;PUB.lineN=(PUB.lineN||0)+1}
function pubLine(){return PUB.lines&&PUB.lines[PUB.line]}
function pubAdvance(){const L=pubLine();if(!L)return;if(PUB.tp<L.text.length){PUB.tp=L.text.length;return}PUB.line++;PUB.tp=0;PUB.T=0;PUB.lineN=(PUB.lineN||0)+1;if(PUB.line>=PUB.lines.length){const n=PUB.next;PUB.lines=null;n&&n()}}
function pubSfx(k){try{if(AC&&!muted)sfx(k)}catch(e){}}
function pubBlip(){try{if(AC&&!muted)tone(190+Math.random()*30,.022,'square',.035)}catch(e){}}
function pubTemper(){return PUB.hot?10:TALK.who.local.temper+(PUB.anger||0)}
