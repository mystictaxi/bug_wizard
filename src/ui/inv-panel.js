/* Inventory: everything lives in the side panels (design bible: Inventory). No pack page, grid or money.
   Left panel: life, poison and the cure kits, fuel, bombs, the two weapons (the one in hand lit), boost bars. Right panel, under the map: the gear he wears,
   then the key items. Pausing hands control to the panels: a cursor walks them (arrows / WASD / stick, or the mouse), the name of what it's
   on shows below the view like big-event text, and confirm swaps a weapon or works a menu line. On a phone the same row sits in the strip
   under the view while paused.
   The panels' drawing registers each thing it draws (invReg) every frame, so the cursor always follows what is on screen. */
const INV={on:0,sel:'flame',items:[],t:0};
/* icons, 11 art px wide, k = the black outline; palette steps only (no white) */
const ICO={
  flame:{p:{k:'#14100c',r:'#b8401c',o:'#ff9a3a',y:'#ffd27a'},g:['.....k.....','....kok....','...kook.k..','...korokok.','..korroook.','.korryyrok.','.koryyyyrk.','.koryyyyrk.','.kryyyyyrk.','..kryyyrk..','...kkkkk...']},
  sword:{p:{k:'#14100c',s:'#9aa6b8',d:'#5c6478',g:'#b89a52',h:'#6a4a30'},g:['.........kk','........ksk','.......ksdk','......ksdk.','.....ksdk..','.k..ksdk...','.kgksdk....','..kgdk.....','..khgk.....','.khk.kg....','kkk...k....']},
  boots:{p:{k:'#14100c',b:'#6a4a30',B:'#4a3222',l:'#8a6a48'},g:['...........','...........','kkkk.kkkk..','kllk.kllk..','kbBk.kbBk..','kbBk.kbBk..','kbBk.kbBk..','kbBkkkbBkk.','kbbbBkbbbBk','kBBBBkBBBBk','kkkkkkkkkkk']},
  mask:{p:{k:'#14100c',m:'#5e6a62',M:'#3e4842',e:'#4f8a86',s:'#8a9a90'},g:['...kkkkk...','..kmmsmmk..','.kmmmmmmmk.','.keekmkeek.','.keekmkeek.','.kmmmmmmmk.','..kmMkMmk..','...kMMMk...','...kmkmk...','....kkk....','...........']},
  key:{p:{k:'#14100c',g:'#b89a52',G:'#7a6030'},g:['...........','..kkk......','.kgGgk.....','.kG.Gkkkkkk','.kgGgggggGk','..kkkkkGkGk','......kkkkk','...........','...........','...........','...........']},
  kit:{p:{k:'#14100c',t:'#4f8a86',T:'#2f5a58',g:'#6a6278',l:'#7ab0a8'},g:['...kkkkk...','...kgggk...','...kgggk...','....ktk....','...kttttk..','..kllttttk.','.klltTTTTk.','.ktTTTTTTk.','.kTTTTTTTk.','..kTTTTTk..','...kkkkk...']},
  bomb:{p:{k:'#14100c',b:'#9a92b0',B:'#6a6480',f:'#b89a52',s:'#ffb040'},g:['.......s...','......f....','.....kfk...','...kkkkkk..','..kbbbbbBk.','.kbbbbbbBBk','.kbbbbbbBBk','.kbbbbbBBBk','..kbbBBBBk.','...kkkkkk..','...........']}};
function invIcon(c,id,x,y,px,a){const I=ICO[id];if(!I)return;c.save();c.globalAlpha=a??1;I.g.forEach((r,j)=>{for(let i=0;i<r.length;i++){const col=I.p[r[i]];if(col){c.fillStyle=col;c.fillRect(x+i*px,y+j*px,px,px)}}});c.restore()}
function invReg(id,name,x,y,w,h,act){INV.items.push({id,name,x,y,w,h,act})}
/* the gear he wears and the key items he carries, in the order found; each [id, name, icon] */
function invGear(){const g=[];if(typeof BOOTS!=='undefined'&&BOOTS)g.push(['boots','wading boots','boots']);if(typeof UP!=='undefined'&&UP&&UP.mask)g.push(['mask','the better mask','mask']);return g}
function invKeys(){const k=[];if(P.key)k.push(['key','a heavy key','key']);return k}
/* the left panel's weapons: both shown, the one in hand lit, the other dim; confirm on the dim one takes it up */
function invWeapons(c,x,y){const px=3,s=11*px+6;if(CANDLE())return y;const sw=SWD();
  [['flame','flamethrower',!sw],['sword','sword',sw]].forEach(([id,nm,held],i)=>{const bx=x+i*(s+8);c.fillStyle='#000';c.fillRect(bx,y,s,s);c.fillStyle=held?'#2e2a2c':'#1a1818';c.fillRect(bx+2,y+2,s-4,s-4);invIcon(c,id,bx+3,y+3,px,held?1:.35);
    invReg(id,nm,bx,y,s,s,held?null:()=>{const was=state;state='play';swapWeapon();state=was})});return y+s+12}
/* the right panel under the map: gear, a gap, key items; four to a row */
function invRight(c,x,y){const px=3,s=11*px+6,row=4;let i=0;const put=(list)=>{for(const[id,nm,ic]of list){const bx=x+(i%row)*(s+8),by=y+Math.floor(i/row)*(s+8);c.fillStyle='#000';c.fillRect(bx,by,s,s);c.fillStyle='#2e2a2c';c.fillRect(bx+2,by+2,s-4,s-4);invIcon(c,ic,bx+3,by+3,px);invReg(id,nm,bx,by,s,s,null);i++}};
  const g=invGear(),k=invKeys();put(g);if(g.length&&k.length){i=Math.ceil(i/row)*row;y+=12}put(k)}
/* the phone: while paused, every icon in a row in the strip under the view (the status bars stay in the strip above) */
function invPhone(c){if(!INV.on)return;const px=3,s=11*px+6,y=VIEW.y+VIEW.s+10,sw=SWD(),list=[['flame','flamethrower',!sw],['sword','sword',sw]];let x=10;
  c.fillStyle='#0c0a0a';c.fillRect(0,VIEW.y+VIEW.s,VW,VH-VIEW.y-VIEW.s);
  for(const[id,nm,held]of list){c.fillStyle='#000';c.fillRect(x,y,s,s);c.fillStyle=held?'#2e2a2c':'#1a1818';c.fillRect(x+2,y+2,s-4,s-4);invIcon(c,id,x+3,y+3,px,held?1:.35);invReg(id,nm,x,y,s,s,held?null:()=>{const was=state;state='play';swapWeapon();state=was});x+=s+8}
  if(cndOn()){/* the magic candles: confirm on one sets it down, on the burning one takes it up */cndPanel(c,x+6,y+(s-24)/2);x=cndPanel.x+6}
  if(P.kits>0){/* the cure kits: confirm on one uses it */poisKitsRow(c,x+6,y,3);x=poisKitsRow.x+6}
  x+=10;for(const[id,nm,ic]of invGear().concat(invKeys())){c.fillStyle='#000';c.fillRect(x,y,s,s);c.fillStyle='#2e2a2c';c.fillRect(x+2,y+2,s-4,s-4);invIcon(c,ic,x+3,y+3,px);invReg(id,nm,x,y,s,s,null);x+=s+8}
  invMenuRow(c,10,y+s+62,'left')/* below the name of what the cursor is on */}
/* the menu lines while paused: resume, bestiary, main menu */
function invMenuRow(c,x,y,al){c.save();c.font='700 13px Inter,sans-serif';c.textAlign='left';const L=[['resume','resume',()=>resumeGame()],['best','bestiary',()=>{ov.classList.remove('hide');showBest()}],['title','main menu',()=>toTitle()]];
  const ws=L.map(l=>c.measureText(l[1]).width),tot=ws.reduce((a,b)=>a+b,0)+18*(L.length-1);let cx=al==='right'?x-tot:x;
  L.forEach(([id,nm,act],i)=>{c.fillStyle='#c9b8a0';c.fillText(nm,cx,y);invReg(id,nm,cx-4,y-14,ws[i]+8,20,act);cx+=ws[i]+18});c.restore()}
/* the cursor: a pale gold frame round what it's on, its corners pulsing; the view dims a little so you can tell the world has stopped */
function invCursor(c){if(!INV.on)return;if(!INV.items.some(q=>q.id===INV.sel))INV.sel=(INV.items.find(q=>q.id==='flame'||q.id==='sword')||INV.items[0]||{}).id;const q=INV.items.find(q=>q.id===INV.sel);if(!q)return;
  const on=Math.floor(performance.now()/300)%2,g=on?3:2;c.save();c.strokeStyle='#c9a85a';c.lineWidth=2;c.strokeRect(q.x-g-1,q.y-g-1,q.w+2*g+2,q.h+2*g+2);c.restore()}
function invDim(c){if(!INV.on||!VIEW.on)return;c.fillStyle='rgba(8,6,6,.35)';c.fillRect(VIEW.x,VIEW.y,VIEW.w,VIEW.h)}
/* the name under the view, like big-event text (updEvt reads this) */
function invName(){if(!INV.on)return null;const q=INV.items.find(q=>q.id===INV.sel);return q?q.name:null}
/* moving: to the nearest thing that way (panels side by side, so left/right crosses between them) */
function invMove(dx,dy){const a=INV.items.find(q=>q.id===INV.sel);if(!a){INV.sel=INV.items[0]&&INV.items[0].id;return}const ax=a.x+a.w/2,ay=a.y+a.h/2;let best=null,bs=1e9;
  for(const q of INV.items){if(q===a)continue;const ex=q.x+q.w/2-ax,ey=q.y+q.h/2-ay,along=ex*dx+ey*dy,side=Math.abs(dx?ey:ex);if(along<=2)continue;const s=along+side*(dx?3:.5);if(s<bs){bs=s;best=q}}if(best){INV.sel=best.id;sfx('tick')}}
function invAct(){const q=INV.items.find(q=>q.id===INV.sel);if(q&&q.act)q.act()}
function invOpen(){INV.on=1;INV.sel=SWD()?'sword':'flame';INV.t=performance.now()}
function invClose(){INV.on=0}
function invKey(k,e){if(!INV.on||!ov.classList.contains('hide'))return false;const mv={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]}[k];
  if(mv){e.preventDefault();invMove(mv[0],mv[1]);return true}if(k==='enter'||k===' '||k==='e'){e.preventDefault();invAct();return true}return false}
function invHit(x,y){x-=HUDX;return INV.items.find(q=>x>=q.x-4&&x<=q.x+q.w+4&&y>=q.y-4&&y<=q.y+q.h+4)}
