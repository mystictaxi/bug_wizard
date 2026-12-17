{
const NESA=1,DK88=NESA?1:.88,NTR=11/* nes torch reach, tiles */;/* nes.html: the authentic-NES fork. Its own art switches (outside first); the main game is index.html */
// #studio: an empty stage to look at any character or creature from any angle, under any light, on any background (see studioInit at the end)
const STQ=(()=>{const q=Object.fromEntries(location.hash.slice(1).split('&').map(p=>p.split('=')));return window.STUDIO_START||('studio'in q?q:null)})();// the studio's opening subject: set by the built studio page, or #studio&subj=chair&anim=idle&ang=90
const STUDIO=STQ?{subj:STQ.subj||'player',ang:+(STQ.ang??90),anim:STQ.anim||'',spin:false,zoom:1/* 1: as the game shows it */,bg:'color'/* a plain colour by default (owner: "each object on a blank coloured background by default, with lighting"); the castle floor is a choice */,bgCol:'#362e72',amb:.12,torch:true,pause:false,
  key:{on:true,ang:135,dist:3,r:7,i:.9,col:'#ff9646'},back:{on:false,ang:300,dist:2.5,r:5,i:.7,col:'#6e96ff'},cx:0,cy:0,ent:null,dt:0}:null,STB=()=>!!STUDIO&&STUDIO.bg!=='stage'&&!((STUDIO_SUBJECTS[STUDIO.subj]||[])[2]||{}).ground/* a ground piece (boards, mud, water) is shown on its own ground */;
/* every 2D canvas draws on the CPU (perf): the art is small (pixel scale 2) and the NES pass works per pixel on scratch canvases (bugs, mist), so a GPU canvas paid a texture upload for each bug and bank on a real graphics card; only the CRT pass is WebGL. #gpu restores GPU canvases */
if(!/(^|[#&])gpu\b/.test(location.hash)){const gc0=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return gc0.call(this,t,t==='2d'?Object.assign({willReadFrequently:true},o):o)}}
const cv=document.getElementById('c');let ctx=cv.getContext('2d'),hud=null,hctx=null,hdpr=1,wallH=null,lastLs=[],lastTr=12.5,lvl=null,stair=null,fieldPH=null,wallBugs=[],LX=0,LY=0,railGap=null,dust=[],doors=[],ghost=null,pit=null,chasms=[],seenMap=null,mmv=null,seenT=0;let pixS=2;const PIXS=()=>pixS;
const ov=document.getElementById('ov'),card=document.getElementById('card'),bombLbl=document.getElementById('bombLbl'),baitLbl=document.getElementById('baitLbl');const TITLE_HTML=card.innerHTML;
let SC=0,SCX=0,SCY=0,OTHERC=[],role=[],cellDist=[];const mmB=()=>Math.round(VW<760?VW*.24:Math.min(VIEW.on&&VIEW.side?Math.min(VIEW.x,HUD_W)-HUD_GAP-16:VW*.2,VH*.32));/* the minimap's frame: one fixed square on every map (smaller on a phone); each map is fitted inside it */const C=22,G=5,MS=1,SIP_COST=28,BEAT=.55,MAXB=5,BAIT_CD=8,SIP_R=5,SIP_LIFE=1e9,CENT_CAP=18,FOOD_PER=8,GULP_POP=1.15,GULP_DUR=1.5,WAVE_GAP=8,NEST_HP=240,MAXM=760;let W=C*G+1,H=C*G+1,N=W*H;// map size: the procedural keep is fixed; authored levels set their own
const FL_COL=['255,100,30','255,130,30','255,160,40','255,195,60','255,225,110','245,245,220','190,225,255','140,190,255'];
const BOSSES=['beetle','centipede','spider','bomber'];const RHINO_OFF=1;/* rhino beetles turned off for now: none spawn, queens are centipedes */
let splats=[],gobs=[],prints=[],job=1,globs=[],pools=[],antRings=[],mother=null,evT=70,hasTracker=false;try{hasTracker=localStorage.getItem('wx_tracker')==='1'}catch(e){}const QUEENS=['centipede','beetle'];const queenType=()=>BOSSL||RHINO_OFF?'centipede':QUEENS[Math.min(job,QUEENS.length)-1];
const bossPool=()=>['beetle','bomber',/* no spiders in a swarm fight: they broke its flow */...(job>=2?['centipede']:[])];
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
const THEMES={
  mites:{name:'Mite mound',kind:'mound',col:'#7f9a3a',mix:[['slick',.4],['big',.2],['sticky',.1],['acid',.1],['moth',.1],['pill',.07],['slug',.07],['flea',.16],['milli',.07]],boss:'beetle'},
  grubs:{name:'Grub hollow',kind:'floor',col:'#d08a2a',mix:[['sticky',.35],['pill',.12],['slick',.28],['big',.1],['acid',.075],['moth',.075],['slug',.07],['flea',.16],['milli',.07]],boss:null},
  ticks:{name:'Tick seam',kind:'wall',col:'#e8d23a',mix:[['acid',.22],['slick',.38],['sticky',.1],['big',.1],['moth',.1],['pill',.07],['slug',.07],['flea',.16],['milli',.07]],boss:'bomber'},
  moths:{name:'Moth hive',kind:'mound',col:'#ff9a3a',mix:[['moth',.3],['slick',.25],['pill',.1],['sticky',.1],['acid',.1],['big',.1],['slug',.07],['flea',.16],['milli',.07]],boss:null},
  spiders:{name:'Spider crevice',kind:'wall',col:'#a08ac0',mix:[['slick',.35],['sticky',.25],['big',.1],['acid',.1],['moth',.1],['pill',.07],['slug',.07],['flea',.16],['milli',.07]],boss:'spider'},
  centi:{name:'Centipede burrow',kind:'floor',col:'#c2563a',mix:[['slick',.4],['big',.2],['sticky',.1],['acid',.1],['moth',.1],['pill',.07],['slug',.07],['flea',.16],['milli',.07]],boss:'centipede'}};
let VW=0,VH=0,dpr=1,TS=32,camX=W/2,camY=H/2;
let state='title',P,mites,beetles,cents,foes,webs,parts,fog,texts,salt,bait,baitCd,t,beatT,pulse,charges,recharge,kills,best,bigKills,shake,detId=0,chargeId=0,rings,hitstop=0;
let booms=[],burrows=[],debris=[],scorch=[],cracks=[],flashA=0,redA=0,shx=0,shy=0,lc=null,lx=null,sc=null,scx=null,webH=null,rainbows=[],nextRainbow=0,webT=null,webB=null,mold=null,spore=null,fungi=[],SX=0,SY=0,hearths=[],folk=[],EX=0,EY=0,nextCentT=0,score=0,tally={},banner=null,fumeDebt=0,sipPending=false,sipT=0,trickAcc=0,solid,cellOf,ftheme,slick,sticky,acid,fire,ign,gas,fireKind,flowT,drops,crates,nextCrate,jets,licks=[],nests,cleared,winT,fieldP,fieldB,fieldKey,fieldDirty,mm,whipUnlocked=false;
try{whipUnlocked=localStorage.getItem('wx_whip')==='1'}catch(e){}
const keys=new Set();let joy=null;

function resize(){const r=cv.getBoundingClientRect();VW=r.width;VH=r.height;TS=Math.round(clamp(Math.min(VW/13,VH/15),24,64));const GZ=!STUDIO||STUDIO.zoom<=1/* the studio at 'game' zoom: sized exactly as the game draws */;if(NESA&&GZ)TS=Math.max(32,Math.round(TS/16)*16);/* nes: one art pixel is exactly one screen pixel, or 1-px joints drop out and flicker as the camera moves */if(STUDIO&&!GZ)TS=16*STUDIO.zoom;if(PUBM&&PUB&&PUB.zoom!==1)TS=Math.round(TS*PUB.zoom);/* the pub's block cutscene cuts in close */pixS=Math.max(2,Math.round(TS/16));if(typeof ZOOM!=='undefined'){ZOOM.fix=1;if(ZOOM.desk&&GZ&&!PUBM&&VW>=900&&document.body.classList.contains('kb')){const w=Math.floor(ZOOM.desk);pixS+=w;TS=16*pixS;ZOOM.fix=(pixS+ZOOM.desk-w)/pixS}/* desktop plays closer than a phone: whole steps in the drawing, any half step as a scale in the CRT pass */ZOOM.base=pixS;ZOOM.s=ZOOM.fix;viewRect();if(ZOOM.on&&!STUDIO){pixS+=ZOOM.k;TS=16*pixS}else if(ZOOM.out&&!STUDIO){pixS-=ZOOM.ko;TS=16*pixS}}/* or a scene opening wide: one step further out *//* a scripted scene's zoom (cam-zoom.js), once it has landed: the next whole art-pixel step */dpr=1/PIXS();cv.width=Math.ceil(VW*dpr);cv.height=Math.ceil(VH*dpr);if(!hud){hud=document.createElement('canvas');hud.id='hud';cv.after(hud);hctx=hud.getContext('2d',{willReadFrequently:false})/* the HUD and the CRT overlay stay on the GPU: big, scaled, never read back */}hdpr=Math.min(2,devicePixelRatio||1);hud.width=VW*hdpr;hud.height=VH*hdpr;if(!lc){lc=document.createElement('canvas');lx=lc.getContext('2d');sc=document.createElement('canvas');scx=sc.getContext('2d')}lc.width=sc.width=cv.width;lc.height=sc.height=cv.height;}
addEventListener('resize',resize);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,tileX=v=>clamp(Math.floor(v),0,W-1),tileY=v=>clamp(Math.floor(v),0,H-1);
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;return Math.abs(d)};
const isSolid=(x,y)=>x<0||y<0||x>=W||y>=H||solid[x+y*W]>0,isSolidG=isSolid;
const fidx=(x,y)=>{const tx=Math.floor(x),ty=Math.floor(y);return tx<0||tx>=W||ty<0||ty>=H?-1:tx+ty*W};
const dirTo=(x,y,gx,gy)=>{const dx=gx-x,dy=gy-y,d=Math.hypot(dx,dy)||1;return[dx/d,dy/d]};
const PTS={rescue:1500,lost:-2000,flea:15,ram:40,helm:45,slug:25,slick:10,big:25,sticky:20,acid:20,moth:15,pill:30,milli:8,gmilli:60,ant:6,locust:6,beetle:600,centipede:1000,spider:450,bomber:450,skull:500,ghoul:150,dfly:20,sala:400,roll:150,turt:3000,hatch:10,nest:2500};
const LABEL={rescue:'Survivors rescued',lost:'Survivors lost',flea:'Fleas',slug:'Slime slugs',slick:'Mites',big:'Big mites',sticky:'Sticky grubs',acid:'Fume ticks',moth:'Ember moths',pill:'Pill bugs',milli:'Millipedes',gmilli:'Forest centipedes',ram:'Ram bugs',helm:'Helm bugs',flea:'Hoppers',ant:'Army ants',locust:'Locusts',beetle:'Rhino beetles',centipede:'Centipedes',spider:'Spiders',bomber:'Bombardiers',skull:'Skull crabs',nest:'Infestations cleared'};
let MODE='flame';try{MODE=localStorage.getItem('wx_mode')||'flame'}catch(e){}const CANDLE=()=>MODE==='candle';let LOAD='shield';try{LOAD=localStorage.getItem('wx_load')||'shield'}catch(e){}const LONG=()=>CANDLE()&&LOAD==='long',SHLD=()=>CANDLE()&&LOAD!=='long';
function award(kind,extra){const p=(PTS[kind]+(extra||0))*(CANDLE()?2:1);tally[kind]=tally[kind]||{n:0,p:0};tally[kind].n++;tally[kind].p+=p;score+=p;return p}
function showBanner(s,sub,c){banner={s,sub,c:c||'#ffcf5a',life:2.4}}
let feed=[],evtKey='';const evt=document.getElementById('evt'),evtMain=document.getElementById('evtMain'),evtSub=document.getElementById('evtSub');
function updEvt(){let m='',sub='',c='#f1eadf',a=1;const inm=typeof invName==='function'&&invName();if(inm){[m,sub='']=inm.split('\n');c=EVT_COL}/* a second line (what clicking does) goes smaller beneath */else if(banner){m=banner.s;sub=banner.sub;c=banner.c;a=Math.min(1,banner.life*2)}else if(feed.length){const f=feed[feed.length-1];m=f.s+(f.n>1?' ×'+f.n:'');c=f.c;a=Math.min(1,f.life*1.5);const p=feed[feed.length-2];sub=p&&p.life>.5?p.s+(p.n>1?' ×'+p.n:''):''}
  /* drawn on the HUD in the chunky capitals (evtDraw); the old text box stays empty. Rule: event text always sits below the player, never over the action, and clear of the bottom life bar */
  EVTD={m,sub,c,a}}
const EVT_COL='#e8e8ec';
let EVTD=null;
/* never white: the plain default lines take the panel's pale blue-grey */
function evtDraw(c){const E=EVTD;if(!E||!E.m||E.a<=0)return;const ph=VW<700,cx=VIEW.on?VIEW.x+VIEW.w/2:VW/2,avail=(VIEW.on?VIEW.w:VW)-24,col=/^#(fff|ffffff|f1eadf)$/i.test(E.c)?EVT_COL:E.c;
  let U=PHN()?2:ph?3:4;while(U>1.5&&tBigW(E.m,U)>avail)U-=U>2?1:.5;/* low in the view, near its bottom edge: under the player, clear of the action */const su=E.sub?(PHN()?1.5:ph?2:3):0,vb=VIEW.on?VIEW.y+VIEW.h:VH,top=Math.round(vb-(PHN()?10:ph?14:22)-7*U-(su?9*su+2*U:0));c.save();c.globalAlpha=E.a;tBigA(c,E.m,cx,top,U,col,'#000','center');
  if(E.sub){let u=su;while(u>1&&tBigW(E.sub,u)>avail)u--;c.globalAlpha=E.a*.85;tBigA(c,E.sub,cx,top+9*U,u,'#c4c0f0','#000','center')}c.restore()}
const TXT_BIG=/^(OUT OF FUEL|I must have dropped my pack…|Got my kit back|BEETLE DOWN|CENTIPEDE DOWN|BOSS WEAPON UNLOCKED|SURVIVOR FOUND|INFESTATION ZONE FOUND!|The )/;/* text only for big events */
/* why a way is shut (a locked door, one bound in iron, a barred one): a short line at the bottom when you try it, the same place as big-event text; trying again only keeps it up */
function sayWhy(s,c){const f=feed.find(f=>f.s===s);if(f){f.life=Math.max(f.life,2.6);return}feed.push({s,c:c||'#b8a888',life:2.6,n:1});if(feed.length>4)feed.shift()}
function txt(x,y,s,c,size){if(!TXT_BIG.test(s))return;const top=feed[feed.length-1];if(top&&top.s===s&&top.life>1){top.n++;top.life=2.6;return}feed.push({s,c:c||'#fff',life:2.6,n:1});if(feed.length>4)feed.shift()}
function burst(x,y,n,c,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=rnd(.5,1)*(sp||4);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.3,.7),c,s:rnd(.06,.14)})}}
function target(){return bait?{x:bait.x,y:bait.y}:{x:P.x,y:P.y}}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

