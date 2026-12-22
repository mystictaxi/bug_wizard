// ---- gear slots, the torch's stone sockets and the bag (design bible: Gear slots and sockets). Three gear slots take any gear in any slot: the
// sword, the magic torch, a shield, armour. What isn't worn waits in the bag. Rune stones sit in the sockets of the torch itself: two to start,
// one more for each boss, six at most; they work only while the torch is worn. All of it is changed anywhere from the pause menu, on a page over
// the view (gearPage). One rule for every box: confirm lifts what's in it, confirm on another box puts it there (or swaps the two), confirm
// again on the same box takes it off, or puts it on in the first free place. Boxes: g0-g2 worn, s0-s5 the torch's sockets, b0- the bag.
const GEAR={worn:[],stones:[],bag:[],sock:2,lift:null,say:''},GEAR_SOCK=6,GEAR_BAG=18,GEAR_DARK=.3/* the torch's reach without the torch: just enough to see your own feet */;
/* k: what sort of box it goes in; mod: the fire shape a stone gives (MODS), also its colour and its mark */
const GEAR_IT={
  sword:{k:'g',nm:'sword',d:'cuts what comes close'},
  torch:{k:'g',nm:'magic torch',d:'light, and fire from its stones'},
  shield:{k:'g',nm:'shield',d:'blocks from the front'},
  bark:{k:'g',nm:'bark armor',d:'more life, harder to knock back'},
  veil:{k:'g',nm:'veil',d:'lets you through poison mist'},
  antler:{k:'s',nm:'antler stone',d:'the fire branches in a V',mod:'fork'},
  twin:{k:'s',nm:'twin-face stone',d:'also fires behind you',mod:'back'},
  spear:{k:'s',nm:'spear stone',d:'the fire reaches further',mod:'reach'}};
Object.assign(ICO,{
  torch:{p:{k:'#14100c',o:'#d06a50',y:'#ffd27a',s:'#7c7c84',S:'#4a4a52'},g:['....kk.....','...kok.....','...kook.k..','..kooyokok.','..koyyyook.','..koyyyok..','...kooook..','....kssk...','....ksSk...','....ksSk...','....kkkk...']},
  shield:{p:{k:'#14100c',s:'#9aa6b8',d:'#5c6478',g:'#b89a52'},g:['kkkkkkkkkkk','ksssskddddk','kssssgddddk','ksssgggdddk','kssssgddddk','ksssskddddk','.kssskdddk.','.kssskdddk.','..ksskddk..','...kskdk...','....kkk....']},
  bark:{p:{k:'#14100c',b:'#7d5a44',B:'#4a3222',l:'#a07a58'},g:['.kkk...kkk.','klbbk.kbbBk','klbBbkbbBBk','klbBbbbbBBk','.kbbBbBbBk.','.klbBbBbBk.','.klbbbBbBk.','.klbBbbbBk.','.klbBbBbBk.','.kkbbBbBkk.','..kkkkkkk..']},
  veil:{p:{k:'#14100c',p:'#6b5a9c',P:'#443070',l:'#a890d0'},g:['..kkkkkkk..','.klppppppk.','klpPpPpPppk','klpPpPpPppk','klpPpPpPppk','.kpPpPpPpk.','.kpPpPpPpk.','..kpPpPpk..','..kpPkPpk..','...kk.kk...','...........']}});
/* the start: sword and torch on, one slot free. #gear, or the upgrade room, also puts everything there is to try in the bag */
function gearReset(){GEAR.worn=['sword','torch',null];GEAR.stones=Array(GEAR_SOCK).fill(null);GEAR.bag=Array(GEAR_BAG).fill(null);GEAR.sock=2;GEAR.lift=null;if(/(^|[#&])gear\b/.test(location.hash))gearKit()}
function gearHas(id){return GEAR.worn.includes(id)||GEAR.stones.includes(id)||GEAR.bag.includes(id)}
function gearGive(id){if(gearHas(id))return;const i=GEAR.bag.indexOf(null);if(i>=0)GEAR.bag[i]=id}
function gearKit(){for(const id in GEAR_IT)gearGive(id)}
gearReset();
/* is it worn (the old players had no slots: always) */
function gearOn(id){return!BOTH()||GEAR.worn.includes(id)}
/* the levels a socketed stone adds to a fire shape (MOD) */
function gearMod(k){return BOTH()&&gearOn('torch')&&GEAR.stones.some(s=>s&&GEAR_IT[s].mod===k)?1:0}
const gearList=c=>c[0]==='g'?GEAR.worn:c[0]==='s'?GEAR.stones:GEAR.bag,gearAt=c=>gearList(c)[+c.slice(1)];
const gearShut=c=>c[0]==='s'&&+c.slice(1)>=GEAR.sock,gearFits=(id,c)=>!gearShut(c)&&(!id||c[0]==='b'||GEAR_IT[id].k===c[0]);
function gearSwap(a,b){const A=gearAt(a),B=gearAt(b);if(!gearFits(A,b)||!gearFits(B,a))return false;gearList(a)[+a.slice(1)]=B;gearList(b)[+b.slice(1)]=A;
  if(!gearOn('torch')){jets.length=0;FJ.on=0}if(!gearOn('sword')){P.swordT=0;P.swPend=null}updBtns();return true}
/* the first free box an item can go to from where it is: off into the bag, or on from it */
function gearFree(c){const id=gearAt(c),to=c[0]==='b'?GEAR_IT[id].k:'b',L=gearList(to+'0');for(let i=0;i<L.length;i++)if(!L[i]&&gearFits(id,to+i))return to+i;return null}
function gearAct(c){const G=GEAR,id=gearAt(c);G.say='';
  if(!G.lift){if(id){G.lift=c;sfx('tick')}return}
  const from=G.lift,it=GEAR_IT[gearAt(from)];
  if(from===c){const to=gearFree(c);G.lift=null;if(to&&gearSwap(c,to))sfx('pickup');else G.say=it.k==='g'?'all three slots are full: pick one to swap':'no open socket: pick one to swap';return}
  if(gearSwap(from,c)){G.lift=null;sfx('pickup');return}
  if(gearShut(c))G.say='beat a boss to open it';else if(id){G.lift=c;sfx('tick')}else G.say=it.k==='s'?'stones go in the torch':'gear goes in a gear slot'}
/* is the page up: paused, with the wizard in play */
function gearUp(){return!!INV.on&&VIEW.on&&BOTH()&&!CANDLE()}
/* a stone's picture: a round stone in its shape's colour, with that shape's own mark on it in black */
const GEAR_ST=['..kkkkkkk..','.kcccccccc.','kcccccccccc','kcccccccccc','kcccccccccc','kcccccccccc','kcccccccccc','kcccccccccc','kcccccccccc','.kcccccccc.','..kkkkkkk..'];
function gearIcon(c,id,x,y,px,dim){const m=GEAR_IT[id].mod;if(!m){invIcon(c,id,x,y,px,1,dim?WEAP_DIM:null);return}
  const R=(i,j,w,h,col)=>{c.fillStyle=col;c.fillRect(x+i*px,y+j*px,w*px,h*px)},col=dim?WEAP_DIM:MODS[m][1];
  R(2,0,7,11,'#14100c');R(1,1,9,9,'#14100c');R(0,2,11,7,'#14100c');R(2,1,7,9,col);R(1,2,9,7,col);
  MODICON[m].forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='#')R(2+i,2+j,1,1,'#000')})}
/* one box, s wide: black in a dark blue rim like the item grid's, gold while what's in it is lifted; a shut socket is a stub of rim at each corner */
function gearBox(c,x,y,s,px,id,o={}){const b=Math.max(2,px>>1),rim=o.lift?WEAP_GOLD:'#1b2050';c.fillStyle='#000';c.fillRect(x,y,s,s);c.fillStyle=rim;
  if(o.shut){const q=px*3;for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){c.fillRect(x+i*(s-q),y+j*(s-b),q,b);c.fillRect(x+i*(s-b),y+j*(s-q),b,q)}return}
  c.fillRect(x,y,s,b);c.fillRect(x,y+s-b,s,b);c.fillRect(x,y,b,s);c.fillRect(x+s-b,y,b,s);
  if(id)gearIcon(c,id,x+((s-11*px)>>1),y+((s-11*px)>>1),px,o.dim)}
/* the page: Worb as he stands now, his three slots, the torch's sockets, the bag, and at the foot what the cursor is on. Measured in q, the size of an icon's pixel */
function gearPage(c,hdx){if(!gearUp())return;const q=Math.max(1,Math.min(4,Math.floor(Math.min((VIEW.w-4)/171,(VIEW.h-4)/130)))),S=15*q,G=18*q,W0=159*q,PH=PHN(),U=PH?1.5:2,pad=6*q,w=W0+2*pad,h=130*q;
  const x=Math.round(VIEW.x-hdx+(VIEW.w-w)/2)+pad,y=Math.round(VIEW.y+(VIEW.h-h)/2)+pad,rx=x+54*q,lab=(s,lx,ly,col)=>tBig(c,s,lx,ly,U,col||'#c9b8a0','#000');
  c.fillStyle='#1b2050';c.fillRect(x-pad-q,y-pad-q,w+2*q,h+2*q);c.fillStyle='#000';c.fillRect(x-pad,y-pad,w,h);
  const box=(id,bx,by,o)=>{const it=gearAt(id),I=it&&GEAR_IT[it],shut=gearShut(id);gearBox(c,bx,by,S,q,it,{lift:GEAR.lift===id,shut,...o});
    invReg(id,I?I.nm+'\n'+I.d:shut?'sealed socket\nbeat a boss to open it':id[0]==='g'?'empty gear slot':id[0]==='s'?'empty socket\nholds a rune stone':'empty',bx,by,S,S,()=>gearAct(id))};
  /* Worb */c.fillStyle='#1b2050';c.fillRect(x,y,48*q,52*q);c.fillStyle='#0b0d1c';c.fillRect(x+q,y+q,46*q,50*q);gearWorb(c,x+24*q,y+44*q,q);
  const lit=gearOn('torch');lab('gear',rx,y);for(let i=0;i<3;i++)box('g'+i,rx+i*G,y+8*q);
  lab(lit?'torch stones':'torch is off',rx,y+29*q,lit?null:'#8a7d70');for(let i=0;i<GEAR_SOCK;i++)box('s'+i,rx+i*G,y+37*q,{dim:!lit});
  lab('bag',x,y+58*q);for(let i=0;i<GEAR_BAG;i++)box('b'+i,x+(i%9)*G,y+66*q+Math.floor(i/9)*G);
  /* the foot */const nm=invName(),[m,sub='']=(nm||'').split('\n'),L=GEAR.lift&&GEAR_IT[gearAt(GEAR.lift)],foot=GEAR.say||(L?(GEAR.lift===INV.sel?'again: '+(GEAR.lift[0]==='b'?'put it on':'take it off')+', or pick a box':'place the '+L.nm+' here'):sub);
  const fit=(s,u)=>{while(u>1&&tBigW(s,u)>W0)u-=.5;return u};if(m)tBig(c,m,x,y+104*q,fit(m,U+(PH?0:1)),EVT_COL,'#000');if(foot)tBig(c,foot,x,y+112*q,fit(foot,U),GEAR.say?'#ffc070':'#c4c0f0','#000')}
/* Worb on the page: facing us, lit by his own torch, in what he has on. x, y: between his soles; u: one art pixel */
function gearWorb(c,x,y,u){const sw=gearOn('sword'),G=wizGrid(2,sw?'sword':'idle'),a=G&&wizArt(2,sw?'sword':'idle',{base:0,rx:0,ry:0,warm:0});if(!a)return;const sv=ctx,km=CMK,b=wizBall(G),ox=x-WZ_OX*u,oy=y-WZ_FOOT*u;ctx=c;CMK=null/* on the HUD: no marks in the world's keep mask */;
  try{c.imageSmoothingEnabled=false;c.drawImage(a,ox,oy,WZ_W*u,WZ_H*u);if(b)torchFire(ox+b[0]*u,oy+b[2]*u,0,{s:u*16/TS});if(sw){const r=WZ_RS[2];wizRestSword(x+r[0]*u,y+r[1]*u,r[2],u)}}finally{ctx=sv;CMK=km}}
