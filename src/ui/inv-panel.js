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
  cndl:{p:{k:'#14100c',g:'#b89a52',G:'#7a6030',w:'#a8a8bc',W:'#6a6a80',f:'#ff9a3a',y:'#ffd27a'},g:['...f.......','..fyf......','..fyf......','..kkkk.....','..kwWk.....','..kwWk..kk.','..kwWk.kggk','kkkwWkkk.gk','kgggggggkgk','kGGGGGGGGk.','.kkkkkkkk..']},
  bomb:{p:{k:'#14100c',b:'#4a5cb8',B:'#2e3a78',f:'#b89a52',s:'#ffb040'},g:['.......s...','......f....','.....kfk...','...kkkkkk..','..kbbbbbBk.','.kbbbbbbBBk','.kbbbbbbBBk','.kbbbbbBBBk','..kbbBBBBk.','...kkkkkk..','...........']}};
function invIcon(c,id,x,y,px,a,tint){const I=ICO[id];if(!I)return;c.save();c.globalAlpha=a??1;I.g.forEach((r,j)=>{for(let i=0;i<r.length;i++){const col=I.p[r[i]];if(col){c.fillStyle=tint&&r[i]!=='k'?tint:col;c.fillRect(x+i*px,y+j*px,px,px)}}});c.restore()}
function invReg(id,name,x,y,w,h,act){INV.items.push({id,name,x,y,w,h,act})}
/* the gear he wears and the key items he carries, in the order found; each [id, name, icon] */
function invGear(){const g=[];if(typeof BOOTS!=='undefined'&&BOOTS)g.push(['boots','wading boots','boots']);if(typeof UP!=='undefined'&&UP&&UP.mask)g.push(['mask','the better mask','mask']);return g}
function invKeys(){const k=[];if(P.key)k.push(['key','a heavy key','key']);return k}
/* the left panel's weapons: both shown, the one in hand lit, the other dim; confirm on the dim one takes it up */
/* a weapon slot: no backing; the one in hand in a gold square frame, the other all dark blue pixels */
const WEAP_DIM='#2e3a78',WEAP_GOLD='#c9a85a';
function invWeap(c,id,x,y,s,px,held){if(held){c.fillStyle='#000';c.fillRect(x-1,y-1,s+2,s+2);c.fillStyle=WEAP_GOLD;c.fillRect(x,y,s,3);c.fillRect(x,y+s-3,s,3);c.fillRect(x,y,3,s);c.fillRect(x+s-3,y,3,s)}invIcon(c,id,x+3,y+3,px,1,held?null:WEAP_DIM)}
function invWeapons(c,x,y){const px=5,s=11*px+6;if(CANDLE())return y;const sw=SWD();
  [['flame','flamethrower',!sw],['sword','sword',sw]].forEach(([id,nm,held],i)=>{const bx=x+i*(s+8);invWeap(c,id,bx,y,s,px,held);
    invReg(id,nm,bx,y,s,s,held?null:()=>{const was=state;state='play';swapWeapon();state=was})});return y+s+12}
/* the right panel under the map: gear, a gap, key items; four to a row */
function invRight(c,x,y){/* the item grid: nine boxes, three by three; cure kits first (confirm on one uses it), then the key items */
  const px=4,s=11*px+6,row=3,n=P.kits||0,list=[];for(let i=0;i<n;i++)list.push(['kit'+i,P.pois>0?'cure kit: use it':'cure kit','kit',P.pois>0?()=>poisKit():null]);for(const[id,nm,ic]of invKeys())list.push([id,nm,ic,null]);
  const slots=Math.max(9,Math.ceil(list.length/row)*row);/* nine boxes, three by three */if(INV.mmW)x=Math.round(INV.mmX+INV.mmW/2-(row*(s+8)-8)/2);/* centred under the map */for(let i=0;i<slots;i++){const bx=x+(i%row)*(s+6),by=y+Math.floor(i/row)*(s+6),it=list[i];c.fillStyle='#000';c.fillRect(bx,by,s,s);c.fillStyle='#1b2050';c.fillRect(bx,by,s,2);c.fillRect(bx,by+s-2,s,2);c.fillRect(bx,by,2,s);c.fillRect(bx+s-2,by,2,s);
    if(it){invIcon(c,it[2],bx+3,by+3,px);invReg(it[0],it[1],bx,by,s,s,it[3])}}}
/* the left panel's worn gear (boots, the better mask), in a row under the candles */
function invGearLeft(c,x,y){const g=invGear();if(!g.length)return y;const px=4,s=11*px+6;g.forEach(([id,nm,ic],i)=>{const bx=x+i*(s+8);invIcon(c,ic,bx+3,y+3,px);invReg(id,nm,bx,y,s,s,null)});return y+s+8}
/* the phone: while paused, every icon in a row in the strip under the view (the status bars stay in the strip above) */
function invPhone(c){if(!INV.on)return;const px=4,s=11*px+6,y=VIEW.y+VIEW.s+10,sw=SWD(),list=[['flame','flamethrower',!sw],['sword','sword',sw]];let x=10;
  c.fillStyle='#0c0a0a';c.fillRect(0,VIEW.y+VIEW.s,VW,VH-VIEW.y-VIEW.s);
  for(const[id,nm,held]of list){invWeap(c,id,x,y,s,px,held);invReg(id,nm,x,y,s,s,held?null:()=>{const was=state;state='play';swapWeapon();state=was});x+=s+8}
  if(cndOn()){/* the magic candles: confirm on one sets it down, on the burning one takes it up */cndPanel(c,x+6,y);x=cndPanel.x+6}
  if(P.kits>0){/* the cure kits: confirm on one uses it */poisKitsRow(c,x+6,y,3);x=poisKitsRow.x+6}
  x+=10;for(const[id,nm,ic]of invGear().concat(invKeys())){c.fillStyle='#000';c.fillRect(x,y,s,s);c.fillStyle='#2e2a2c';c.fillRect(x+2,y+2,s-4,s-4);invIcon(c,ic,x+3,y+3,px);invReg(id,nm,x,y,s,s,null);x+=s+8}
  invMenuRow(c,10,y+s+62,'left')/* below the name of what the cursor is on */}
/* the menu lines while paused: resume, bestiary, main menu, in the chunky capitals; a row (the phone's strip) or stacked (al 'right': the right panel, y = the top line) */
function invMenuRow(c,x,y,al){const U=2,L=[['resume','resume',()=>resumeGame()],['best','bestiary',()=>{ov.classList.remove('hide');showBest()}],['title','main menu',()=>toTitle()]],col='#c9b8a0';
  if(al==='right'){L.forEach(([id,nm,act],i)=>{const w=tBigW(nm,U),yy=y+i*10*U;tBig(c,nm,x-w,yy,U,col,'#000');invReg(id,nm,x-w-2,yy-2,w+4,7*U+4,act)});return y+L.length*10*U}
  let cx=x;L.forEach(([id,nm,act])=>{const w=tBigW(nm,U);tBig(c,nm,cx,y-7*U,U,col,'#000');invReg(id,nm,cx-2,y-7*U-2,w+4,7*U+4,act);cx+=w+8*U});return y}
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
/* the corner toggles (look, sound, speed, menu) in the chunky capitals. Side panels: stacked in the right panel's bottom corner, under the pause
   menu while paused; the phone: two to a row at the top right. Each is a button (hudCorner.b, read by the pointer handler in the HUD's own coordinates) */
function hudCorner(side,hy){const U=2,c=ctx,lk=RETRO.nes?(RETRO.m?'nes+crt':'nes'):(RETRO.m?'crt':'normal'),R=VW-10;hudCorner.b=[];
  const put=(s,col,x,y,act)=>{const w=tBigW(s,U);tBig(c,s,x-w,y,U,col,'#000');if(act)hudCorner.b.push({x:x-w-4,y:y-4,w:w+8,h:7*U+8,act})};
  const look=['look: '+lk,RETRO.m?'#ffc070':'#8a7d70',lookCycle],snd=[muted?'sound off':'sound on',muted?'#8a7d70':'#9fe6e0',()=>setMute(!muted)],spd=['speed ×'+SPD,SPD>1?'#ffc070':'#8a7d70',setSpd],mn=['menu','#c9b8a0',pauseGame];
  if(side){const rows=[look,snd,spd];if(!INV.on)rows.push(mn);let y=VH-10-7*U-(rows.length-1)*10*U;if(INV.on)invMenuRow(c,R,y-3*10*U-6*U,'right');for(const r of rows){put(r[0],r[1],R,y,state==='play'?r[2]:null);y+=10*U}return}
  /* the phone: short words, two to a row */const pl=state==='play';look[0]=lk;snd[0]=muted?'mute':'sound';spd[0]='×'+SPD;
  const y1=hy+14,y2=y1+10*U;/* under the status bars, clear of the fuel's word */put(snd[0],snd[1],R,y1,pl?snd[2]:null);put(look[0],look[1],R-tBigW(snd[0],U)-6*U,y1,pl?look[2]:null);if(!INV.on)put(mn[0],mn[1],R,y2,pl?mn[2]:null);put(spd[0],spd[1],R-tBigW('menu',U)-6*U,y2,pl?spd[2]:null)}
/* the mouse in play: a chunky gloved hand drawn on the HUD, pointing the way he faces (8 ways: up and up-right drawn, the rest turned a
   quarter at a time). Paused, the page's own pale pointing hand takes over (page.html) */
const HAND={x:-99,y:-99,on:0,c:{},up:["...11.........","..1221........","..1231........","..1231........","..1231........","..123111111...","..1231221221..","1112312312311.","1221222222231.","1222222222231.",".122222222231.",".122222222331.","..1222222331..","..1111111111..","..1333333331..","..1111111111.."],
 ne:["............11..","...........1221.","..........12231.",".........12231..","........12231...","...1111.1231....","..122221231.....",".12222222231....",".122121222231...",".1221212222231..","..12122222231...","...122222231....","..1312222231....",".133312231......",".13333111.......","..1111.........."],tip:{up:[3,0],ne:[13,0]}};
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=cv.getBoundingClientRect();HAND.x=e.clientX-r.left;HAND.y=e.clientY-r.top;HAND.on=HAND.x>=0&&HAND.y>=0&&HAND.x<r.width&&HAND.y<r.height});
document.addEventListener('pointerleave',()=>{HAND.on=0});
function handImg(d){if(HAND.c[d])return HAND.c[d];let g=(d%2?HAND.ne:HAND.up).map(r=>r.padEnd(16,'.')),[tx,ty]=HAND.tip[d%2?'ne':'up'];const q=((d%2?d-7:d-6)/2+8)%4;/* quarter turns clockwise from up / up-right */
  for(let k=0;k<q;k++){const h=g.length,w=g[0].length,n=[];for(let y=0;y<w;y++){let row='';for(let x=0;x<h;x++)row+=g[h-1-x][y];n.push(row)}[tx,ty]=[h-1-ty,tx];g=n}
  const P_={1:'#000',2:'#4a4a52',3:'#2e2e36'},c=document.createElement('canvas');c.width=g[0].length;c.height=g.length;const x=c.getContext('2d');g.forEach((r,y)=>{for(let i=0;i<r.length;i++)if(P_[r[i]]){x.fillStyle=P_[r[i]];x.fillRect(i,y,1,1)}});
  return HAND.c[d]={c,tx,ty}}
function handDraw(c){if(state!=='play'||!HAND.on||!document.body.classList.contains('kb'))return;const d=((P.d8??2)%8+8)%8,H=handImg(d),S=2;c.save();c.setTransform(hdpr,0,0,hdpr,0,0);c.imageSmoothingEnabled=false;c.drawImage(H.c,Math.round(HAND.x-H.tx*S-S/2),Math.round(HAND.y-H.ty*S),H.c.width*S,H.c.height*S);c.restore()}
