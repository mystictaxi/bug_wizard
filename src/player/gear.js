// ---- gear slots, the torch's stone sockets and the bag (design bible: Gear slots and sockets). Three gear slots: his right hand (the sword or the shield), his left
// (the magic staff or the shield) and one ring. The rings never change how he looks; the fire rings burn with or without the torch. What isn't worn waits in the bag. The staff holds one core stone, which sets the element of all his magic (fire, frost or lightning):
// cores are swapped, the slot is never empty, and with the fire core the staff's crystal ball is on fire. Rune stones sit in its sockets and shape the shot, whatever the core; they stack: two sockets to start,
// one more for each boss, six at most. Core and stones work only while the staff is worn (its id is still 'torch'). All of it is changed anywhere from the pause menu, on a page over
// the view (gearPage). One rule for every box: confirm lifts what's in it, confirm on another box puts it there (or swaps the two), confirm
// again on the same box takes it off, or puts it on in its own slot (what was there goes to the bag); with the mouse or a finger, dragging does it too. Boxes: g0-g2 worn (GEAR_SLOT), c0 the core, s0-s5 the staff's sockets, b0- the bag.
const GEAR={worn:[],core:['fire'],stones:[],bag:[],sock:2,lift:null,say:''},GEAR_SOCK=6,GEAR_BAG=18,GEAR_DARK=.3/* the torch's reach without the torch: just enough to see your own feet */;
/* the torch put away somewhere with no light of its own (a well-lit room has, room-light.js): the dark closes in */
function roomDark(){return!gearWorn('torch')/* only put away, in a sanctuary: it stays as light as with it */&&roomLitAt(P.x,P.y)<0}
/* the slots as he faces us, his right hand first: name, short name for a phone, what it takes */
const GEAR_SLOT=[['right hand','right','holds the sword or a shield'],['left hand','left','holds the staff or a shield'],['ring','ring','wears one ring'],['core','core','sets what your magic is']];
/* k: what sort of box it goes in; at: which gear slot; mod: the shape of shot a stone or ring gives (MODS), also its colour and its mark; el: a core's element (ELEM, src/fx/elements.js), none for plain fire, mark and col its picture's */
const GEAR_IT={
  sword:{k:'g',at:0,nm:'sword',d:'cuts what comes close'},
  torch:{k:'g',at:1,nm:'magic staff',d:'light, and magic from its core'},
  shield:{k:'g',at:1,also:0/* either hand; each hand keeps its own button */,nm:'shield',get d(){return'hold '+(GEAR.worn[0]==='shield'?'left':'right')+'-click to block in front'}},
  bark:{k:'g',at:2,nm:'bark ring',d:'more life, harder to knock back'},
  veil:{k:'g',at:2,nm:'veil ring',d:'lets you through poison mist'},
  ember:{k:'g',at:2,nm:'ember ring',d:'embers circle you and burn',mod:'orbit'},
  cinder:{k:'g',at:2,nm:'cinder-trail ring',d:'you leave fire where you walk',mod:'trail'},
  wave:{k:'g',at:2,nm:'flame-wave ring',d:'rings of fire roll out from you',mod:'wave'},
  dragon:{k:'g',at:2,nm:'dragon ring',d:'you understand what dragons say'},
  antler:{k:'s',nm:'antler stone',d:'the shot branches in a V',mod:'fork'},
  twin:{k:'s',nm:'twin-face stone',d:'also shoots behind you',mod:'back'},
  spear:{k:'s',nm:'spear stone',d:'the shot reaches one tile further',mod:'reach'},
  fire:{k:'c',nm:'fire core',d:'flame: it burns and lights things',mark:'burn',col:'#f0702c'},
  frost:{k:'c',nm:'frost core',d:'ice: it freezes, and lights nothing',mark:'cold',el:'cold',col:'#6cb4ff'},
  lightning:{k:'c',nm:'lightning core',d:'bolts that leap from foe to foe',mark:'bolt',el:'bolt',col:'#ffe878'}};
/* a ring's picture: one gold band, its stone in the ring's own colour (light, dark) */
const gearRing=(c,C)=>({p:{k:'#14100c',g:'#b89a52',G:'#7a5c2a',c,C},g:['...kkkkk...','..kccccCk..','..kcccCCk..','...kcCCk...','..kkkkkkk..','.kggk.kgGk.','kggk...kgGk','kggk...kgGk','kgggk.kgGGk','.kggggGGGk.','..kkkkkkk..']});
Object.assign(ICO,{
  torch:{p:{k:'#14100c',o:'#d06a50',y:'#ffd27a',s:'#7c7c84',S:'#4a4a52'},g:['....kk.....','...kok.....','...kook.k..','..kooyokok.','..koyyyook.','..koyyyok..','...kooook..','....kssk...','....ksSk...','....ksSk...','....kkkk...']},
  shield:{p:{k:'#14100c',s:'#9aa6b8',d:'#5c6478',g:'#b89a52'},g:['kkkkkkkkkkk','ksssskddddk','kssssgddddk','ksssgggdddk','kssssgddddk','ksssskddddk','.kssskdddk.','.kssskdddk.','..ksskddk..','...kskdk...','....kkk....']},
  bark:gearRing('#a07a58','#4a3222'),veil:gearRing('#8cc850','#3c6a24'),ember:gearRing('#ffe41a','#e07010'),cinder:gearRing('#c83cff','#6a1a98'),wave:gearRing('#1aa8ff','#1450a0'),
  dragon:{...gearRing('#e03028','#7a1414'),g:['...kkkkk...','..kcckCCk..','..kcckCCk..','...kckCk...','..kkkkkkk..','.kggk.kgGk.','kggk...kgGk','kggk...kgGk','kgggk.kgGGk','.kggggGGGk.','..kkkkkkk..']}/* a red eye with a slit for its stone */});
/* the staff's picture: the ball in its core's colours, on fire with the fire core */
for(const id in GEAR_IT)if(GEAR_IT[id].k==='c'){const c=orbCols(GEAR_IT[id].el||'fire'),B=['....kkkk...','...kbccbk..','..kbdccbak.','..kcddcbak.','..kbccbbak.','...kabbak..','....kkkk...'];
  ICO['staff_'+id]={p:{k:'#14100c',s:'#7c7c84',S:'#4a4a52',a:c[0],b:c[1],c:c[2],d:c[3],o:'#d06a50',y:'#ffd27a'},g:id==='fire'?['.....k.....','..k.kok.k..','.kokoyokok.','.koykkkyok.','.kykccbkyk.','.kokdcbkok.','.kokbbakok.','..kokkkok..','...kksSkk..','....ksSk...','....kkkk...']:[...B,'....ksSk...','....ksSk...','....ksSk...','....kkkk...']}}
/* the start: sword and staff on, the fire core in it, the ring slot free */
function gearReset(){GEAR.worn=['sword','torch',null];GEAR.core=['fire'];GEAR.stones=Array(GEAR_SOCK).fill(null);GEAR.bag=Array(GEAR_BAG).fill(null);GEAR.sock=2;GEAR.lift=null;if(/(^|[#&])gear\b/.test(location.hash))gearKit()}
function gearHas(id){return GEAR.worn.includes(id)||GEAR.core.includes(id)||GEAR.stones.includes(id)||GEAR.bag.includes(id)}
function gearGive(id){if(gearHas(id))return;const i=GEAR.bag.indexOf(null);if(i>=0)GEAR.bag[i]=id}
/* everything there is, in the bag, and every socket open, to test with: #gear, the upgrade room, or a map whose settings in the editor say so (paint.gear) */
function gearKit(){for(const id in GEAR_IT)gearGive(id);GEAR.sock=GEAR_SOCK}
function gearStart(){if(UPGM||pmDoc()&&pmDoc().gear)gearKit()}
gearReset();
/* is it worn (the old players had no slots: always) */
function gearWorn(id){return!BOTH()||GEAR.worn.includes(id)}
/* worn and in his hand, not put away in a sanctuary (src/player/sanctuary.js) */
function gearOn(id){return gearWorn(id)&&!(BOTH()&&P&&P.put>0&&handPut(GEAR.worn.indexOf(id)))}
/* the levels a socketed stone (while the torch is worn) or the ring he wears adds to a fire shape (MOD) */
function gearMod(k){if(P&&P.put>0)return 0;const has=s=>s&&GEAR_IT[s].mod===k;return BOTH()&&(GEAR.worn.some(has)||gearOn('torch')&&GEAR.stones.some(has))?1:0}
const gearList=c=>c[0]==='g'?GEAR.worn:c[0]==='s'?GEAR.stones:c[0]==='c'?GEAR.core:GEAR.bag,gearAt=c=>gearList(c)[+c.slice(1)];
const gearShut=c=>c[0]==='s'&&+c.slice(1)>=GEAR.sock,gearFits=(id,c)=>!gearShut(c)&&(!id?c[0]!=='c'/* never without a core */:c[0]==='b'||GEAR_IT[id].k===c[0]&&(c[0]!=='g'||GEAR_IT[id].at===+c.slice(1)||GEAR_IT[id].also===+c.slice(1)));
function gearSwap(a,b){const A=gearAt(a),B=gearAt(b);if(!gearFits(A,b))return false;let back=B;if(!gearFits(B,a)){/* hand to hand, and what was there can't cross over: it goes in the bag */const i=GEAR.bag.indexOf(null);if(a[0]!=='g'||b[0]!=='g'||i<0)return false;GEAR.bag[i]=B;back=null}gearList(a)[+a.slice(1)]=back;gearList(b)[+b.slice(1)]=A;
  if(!gearOn('torch')||a[0]==='c'||b[0]==='c'){jets.length=0;FJ.on=0}if(!gearOn('sword')){P.swordT=0;P.swPend=null}updBtns();return true}
/* where an item goes when it's confirmed twice: off into the bag's first free box; on from it, gear to its own slot (swapping), a stone to the first free socket */
function gearFree(c){const id=gearAt(c);if(c[0]==='c')return null;if(c[0]==='b'&&GEAR_IT[id].k==='c')return'c0';if(c[0]==='b'&&GEAR_IT[id].k==='g'){const I=GEAR_IT[id];return'g'+(I.also!=null&&GEAR.worn[I.at]&&!GEAR.worn[I.also]?I.also:I.at)}const to=c[0]==='b'?GEAR_IT[id].k:'b',L=gearList(to+'0');for(let i=0;i<L.length;i++)if(!L[i]&&gearFits(id,to+i))return to+i;return null}
function gearAct(c){const G=GEAR,id=gearAt(c);G.say='';
  if(!G.lift){if(id){G.lift=c;sfx('tick')}return}
  const from=G.lift,it=GEAR_IT[gearAt(from)];
  if(from===c){const to=gearFree(c);G.lift=null;if(to&&gearSwap(c,to))sfx('pickup');else G.say=c[0]==='c'?'swap it for another core':c[0]==='b'?'no free socket: pick one to swap':'the bag is full';return}
  if(gearSwap(from,c)){G.lift=null;sfx('pickup');return}
  if(from[0]==='c'&&!gearAt(c))G.say='swap it for another core';else if(gearShut(c))G.say='beat a boss to open it';else if(gearFits(gearAt(from),c)){G.lift=c;sfx('tick')}/* it fits, but what's there can't go back where it came from: lift that instead */else G.say=it.k==='s'?'rune stones go in the sockets':it.k==='c'?'that goes in the core slot':'that goes '+(it.also!=null?'in either hand':it.at===2?'in the ring slot':'in his '+GEAR_SLOT[it.at][0])}
/* one press (Y, or the right bumper) swaps the staff's core for the next one he owns: fire, frost, lightning, and round again; the one it replaces goes where the new one was */
function gearCycle(){if(!BOTH()||!gearOn('torch'))return;const own=Object.keys(GEAR_IT).filter(id=>GEAR_IT[id].k==='c'&&gearHas(id));if(own.length<2)return;
  const nx=own[(own.indexOf(GEAR.core[0])+1)%own.length],i=GEAR.bag.indexOf(nx);if(i<0)return;if(gearSwap('c0','b'+i)){GEAR.lift=null;updBtns();gearFlick()}}
/* the flick: the staff comes out in his cast pose for a beat and back (P.coreT, set here, run down in update, read by wizPlayerCol), with its own sound */
function gearFlick(){P.coreT=.24;sfx('coreswap')}
/* is the page up: paused, with the wizard in play */
function gearUp(){return!!INV.on&&VIEW.on&&BOTH()}
/* a stone's picture: a round stone in its shape's colour, with that shape's own mark on it in black (one that changes no shape brings its own colour, col) */
const GEAR_ST=['..kkkkkkk..','.kcccccccc.','kcccccccccc','kcccccccccc','kcccccccccc','kcccccccccc','kcccccccccc','kcccccccccc','kcccccccccc','.kcccccccc.','..kkkkkkk..'];
function gearIcon(c,id,x,y,px,dim){const it=GEAR_IT[id],m=it.mark||it.mod;if(it.k==='g'){invIcon(c,id==='torch'&&ICO['staff_'+GEAR.core[0]]?'staff_'+GEAR.core[0]:id,x,y,px,1,dim?WEAP_DIM:null);return}
  const R=(i,j,w,h,col)=>{c.fillStyle=col;c.fillRect(x+i*px,y+j*px,w*px,h*px)},col=dim?WEAP_DIM:it.col||MODS[m][1];
  if(it.k==='c'){/* a core: a cut gem, six-sided, so it never looks like a rune stone */R(4,0,3,11,'#14100c');R(2,1,7,9,'#14100c');R(0,2,11,7,'#14100c');R(4,1,3,9,col);R(2,2,7,7,col);R(1,3,9,5,col)}else{R(2,0,7,11,'#14100c');R(1,1,9,9,'#14100c');R(0,2,11,7,'#14100c');R(2,1,7,9,col);R(1,2,9,7,col)}
  MODICON[m].forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='#')R(2+i,2+j,1,1,'#000')})}
/* one box, s wide: black in a dark blue rim like the item grid's, gold while what's in it is lifted, brighter blue where the lifted thing can go; a shut socket is a stub of rim at each corner */
function gearBox(c,x,y,s,px,id,o={}){const b=Math.max(2,px>>1),rim=o.lift?WEAP_GOLD:o.ok?'#4a5cb8':'#1b2050';c.fillStyle='#000';c.fillRect(x,y,s,s);c.fillStyle=rim;
  if(o.shut){const q=px*3;for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){c.fillRect(x+i*(s-q),y+j*(s-b),q,b);c.fillRect(x+i*(s-b),y+j*(s-q),b,q)}return}
  c.fillRect(x,y,s,b);c.fillRect(x,y+s-b,s,b);c.fillRect(x,y,b,s);c.fillRect(x+s-b,y,b,s);
  if(id)gearIcon(c,id,x+((s-11*px)>>1),y+((s-11*px)>>1),px,o.dim)}
/* the page: Worb as he stands now, his three slots and the staff's core, its sockets, the bag, and at the foot what the cursor is on. Measured in q, the size of an icon's pixel */
function gearPage(c,hdx){if(!gearUp())return;const q=Math.max(1,Math.min(4,Math.floor(Math.min((VIEW.w-4)/171,(VIEW.h-4)/130)))),S=15*q,G=18*q,W0=159*q,PH=PHN(),U=PH?1.5:2,pad=6*q,w=W0+2*pad,h=130*q;
  const x=Math.round(VIEW.x-hdx+(VIEW.w-w)/2)+pad,y=Math.round(VIEW.y+(VIEW.h-h)/2)+pad,rx=x+54*q,lab=(s,lx,ly,col)=>tBig(c,s,lx,ly,U,col||'#c9b8a0','#000');
  c.fillStyle='#1b2050';c.fillRect(x-pad-q,y-pad-q,w+2*q,h+2*q);c.fillStyle='#000';c.fillRect(x-pad,y-pad,w,h);
  const held=GEAR.lift&&gearAt(GEAR.lift),box=(id,bx,by,o)=>{const it=gearAt(id),I=it&&GEAR_IT[it],shut=gearShut(id);gearBox(c,bx,by,S,q,it,{lift:GEAR.lift===id,ok:held&&id[0]!=='b'&&gearFits(held,id),shut,...o});
    invReg(id,I?I.nm+'\n'+I.d:shut?'sealed socket\nbeat a boss to open it':id[0]==='g'||id[0]==='c'?GEAR_SLOT[id[0]==='c'?3:id[1]][0]+'\n'+GEAR_SLOT[id[0]==='c'?3:id[1]][2]:id[0]==='s'?'empty socket\nholds a rune stone':'empty',bx,by,S,S,()=>gearAct(id))};
  /* Worb */c.fillStyle='#1b2050';c.fillRect(x,y,48*q,52*q);c.fillStyle='#0b0d1c';c.fillRect(x+q,y+q,46*q,50*q);gearWorb(c,x+24*q,y+44*q,q);
  const lit=gearWorn('torch');for(let i=0;i<4;i++){const bx=rx+i*30*q,L=GEAR_SLOT[i],s=PH||tBigW(L[0],1.5)>28*q?L[1]:L[0];tBig(c,s,bx,y,1.5,'#c9b8a0','#000');box(i<3?'g'+i:'c0',bx,y+8*q,i<3?{}:{dim:!lit})}
  lab(lit?'rune stones':'staff is off',rx,y+29*q,lit?null:'#8a7d70');for(let i=0;i<GEAR_SOCK;i++)box('s'+i,rx+i*G,y+37*q,{dim:!lit});
  lab('bag',x,y+58*q);for(let i=0;i<GEAR_BAG;i++)box('b'+i,x+(i%9)*G,y+66*q+Math.floor(i/9)*G);
  /* dragged: it goes along with the pointer */if(INV.dn&&INV.dn.on&&held)gearIcon(c,held,Math.round(INV.pt[0]-5.5*q),Math.round(INV.pt[1]-5.5*q),q);
  /* the foot */const nm=invName(),[m,sub='']=(nm||'').split('\n'),L=GEAR.lift&&GEAR_IT[gearAt(GEAR.lift)],foot=GEAR.say||(L?(GEAR.lift===INV.sel?'again: '+(GEAR.lift[0]==='b'?'put it on':'take it off')+', or pick a box':'place the '+L.nm+' here'):sub);
  const fit=(s,u)=>{while(u>1&&tBigW(s,u)>W0)u-=.5;return u};if(m)tBig(c,m,x,y+104*q,fit(m,U+(PH?0:1)),EVT_COL,'#000');if(foot)tBig(c,foot,x,y+112*q,fit(foot,U),GEAR.say?'#ffc070':'#c4c0f0','#000')}
/* Worb on the page: facing us, lit by his own staff, in what he has on. x, y: between his soles; u: one art pixel */
function gearWorb(c,x,y,u){const sw=gearOn('sword'),G=wizGrid(2,sw?'sword':'idle'),a=G&&wizArt(2,sw?'sword':'idle',{base:0,rx:0,ry:0,warm:0});if(!a)return;const sv=ctx,km=CMK,b=wizBall(G),ox=x-WZ_OX*u,oy=y-WZ_FOOT*u;ctx=c;CMK=null/* on the HUD: no marks in the world's keep mask */;
  try{c.imageSmoothingEnabled=false;c.drawImage(a,ox,oy,WZ_W*u,WZ_H*u);if(SHIELDON())c.drawImage(shieldCell(2,0,{base:0,rx:0,ry:0,warm:0},b),ox,oy,WZ_W*u,WZ_H*u);if(b)wizFlame(ox+b[0]*u,oy+b[2]*u,0,{s:u*16/TS});if(sw){const r=WZ_RS[2];wizRestSword(x+r[0]*u,y+r[1]*u,r[2],u)}}finally{ctx=sv;CMK=km}}
