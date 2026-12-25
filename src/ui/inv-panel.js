/* Inventory: everything lives in the side panels (design bible: Inventory). No pack page, grid or money.
   Left panel: life, exhaustion and the tonics, mana, bombs, the two weapons (the one in hand lit), boost bars. Right panel, under the map: the gear he wears,
   then the key items. The wizard's gear slots, stones and bag open over the view while paused (src/player/gear.js). Pausing hands control to the panels: a cursor walks them (arrows / WASD / stick, or the mouse), the name of what it's
   on shows below the view like big-event text, and confirm swaps a weapon or works a menu line. On a phone the same row sits in the strip
   under the view while paused.
   The panels' drawing registers each thing it draws (invReg) every frame, so the cursor always follows what is on screen. */
const INV={on:0,sel:'flame',items:[],t:0};
/* icons, 11 art px wide, k = the black outline; palette steps only (no white) */
const ICO={
  flame:{p:{k:'#14100c',r:'#b8401c',o:'#ff9a3a',y:'#ffd27a'},g:['.....k.....','....kok....','...kook.k..','...korokok.','..korroook.','.korryyrok.','.koryyyyrk.','.koryyyyrk.','.kryyyyyrk.','..kryyyrk..','...kkkkk...']},
  sword:{p:{k:'#14100c',s:'#9aa6b8',d:'#5c6478',g:'#b89a52',h:'#6a4a30'},g:['.........kk','........ksk','.......ksdk','......ksdk.','.....ksdk..','.k..ksdk...','.kgksdk....','..kgdk.....','..khgk.....','.khk.kg....','kkk...k....']},
  boots:{p:{k:'#14100c',b:'#6a4a30',B:'#4a3222',l:'#8a6a48'},g:['...........','...........','kkkk.kkkk..','kllk.kllk..','kbBk.kbBk..','kbBk.kbBk..','kbBk.kbBk..','kbBkkkbBkk.','kbbbBkbbbBk','kBBBBkBBBBk','kkkkkkkkkkk']},
  key:{p:{k:'#14100c',g:'#b89a52',G:'#7a6030'},g:['...........','..kkk......','.kgGgk.....','.kG.Gkkkkkk','.kgGgggggGk','..kkkkkGkGk','......kkkkk','...........','...........','...........','...........']},
  kit:{p:{k:'#14100c',t:'#4f8a86',T:'#2f5a58',g:'#6a6278',l:'#7ab0a8'},g:['...kkkkk...','...kgggk...','...kgggk...','....ktk....','...kttttk..','..kllttttk.','.klltTTTTk.','.ktTTTTTTk.','.kTTTTTTTk.','..kTTTTTk..','...kkkkk...']},
  cndl:{p:{k:'#14100c',g:'#b89a52',G:'#7a6030',w:'#a8a8bc',W:'#6a6a80',f:'#3c8cff',y:'#a8d4ff'},g:['...f.......','..fyf......','..fyf......','..kkkk.....','..kwWk.....','..kwWk..kk.','..kwWk.kggk','kkkwWkkk.gk','kgggggggkgk','kGGGGGGGGk.','.kkkkkkkk..']},
  pipe:{p:{k:'#14100c',l:'#835a44',L:'#654332',d:'#3f271b',r:'#b8401c',s:'#6a6a80'},g:['...........','.......s...','......s....','.......s...','......krrk.','......kLdk.','kkk...kLdk.','kllkkkLLdk.','.kkLLLLddk.','...kkkkkk..','...........']},
  bomb:{p:{k:'#14100c',b:'#4a5cb8',B:'#2e3a78',f:'#b89a52',s:'#ffb040'},g:['.......s...','......f....','.....kfk...','...kkkkkk..','..kbbbbbBk.','.kbbbbbbBBk','.kbbbbbbBBk','.kbbbbbBBBk','..kbbBBBBk.','...kkkkkk..','...........']}};
function invIcon(c,id,x,y,px,a,tint){const I=ICO[id];if(!I)return;c.save();c.globalAlpha=a??1;I.g.forEach((r,j)=>{for(let i=0;i<r.length;i++){const col=I.p[r[i]];if(col){c.fillStyle=tint&&r[i]!=='k'?tint:col;c.fillRect(x+i*px,y+j*px,px,px)}}});c.restore()}
function invReg(id,name,x,y,w,h,act){INV.items.push({id,name,x,y,w,h,act})}
/* the gear he wears and the key items he carries, in the order found; each [id, name, icon] */
function invGear(){const g=[];if(typeof BOOTS!=='undefined'&&BOOTS)g.push(['boots','wading boots','boots']);return g}
function invKeys(){const k=[];if(P.key)k.push(['key','a heavy key','key']);return k}
/* the left panel's weapons: both shown, the one in hand lit, the other dim; confirm on the dim one takes it up */
/* a weapon slot: no backing; the one in hand in a gold square frame, the other all dark blue pixels */
const WEAP_DIM='#2e3a78',WEAP_GOLD='#c9a85a';
function invWeap(c,id,x,y,s,px,held){if(held){c.fillStyle='#000';c.fillRect(x-1,y-1,s+2,s+2);c.fillStyle=WEAP_GOLD;c.fillRect(x,y,s,3);c.fillRect(x,y+s-3,s,3);c.fillRect(x,y,3,s);c.fillRect(x+s-3,y,3,s)}invIcon(c,id,x+3,y+3,px,1,held?null:WEAP_DIM)}
function invWeapons(c,x,y){const px=5,s=11*px+6;if(BOTH()){/* the three gear slots, as worn (changed on the pause page: src/player/gear.js) */for(let i=0;i<3;i++)gearBox(c,x+i*50,y,48,4,GEAR.worn[i]);return y+60}const sw=SWD();
  [['flame',BOTH()?'magic staff':'flamethrower',FLM()],['sword','sword',sw]].forEach(([id,nm,held],i)=>{const bx=x+i*(s+8);invWeap(c,id,bx,y,s,px,held);
    invReg(id,nm,bx,y,s,s,held?null:()=>{const was=state;state='play';swapWeapon();state=was})});return y+s+12}
/* the right panel under the map: gear, a gap, key items; four to a row */
function invRight(c,x,y){/* the item grid: nine boxes, three by three; tonics first (confirm on one drinks it), then the key items */
  const px=4,s=11*px+6,row=3,n=P.kits||0,list=[];for(let i=0;i<n;i++)list.push(['kit'+i,tonicName(),'kit',P.tired>0?()=>tireTonic():null]);for(const[id,nm,ic]of invKeys())list.push([id,nm,ic,null]);
  const slots=Math.max(9,Math.ceil(list.length/row)*row);/* nine boxes, three by three */if(INV.mmW)x=Math.round(INV.mmX+INV.mmW/2-(row*(s+8)-8)/2);/* centred under the map */for(let i=0;i<slots;i++){const bx=x+(i%row)*(s+6),by=y+Math.floor(i/row)*(s+6),it=list[i];c.fillStyle='#000';c.fillRect(bx,by,s,s);c.fillStyle='#1b2050';c.fillRect(bx,by,s,2);c.fillRect(bx,by+s-2,s,2);c.fillRect(bx,by,2,s);c.fillRect(bx+s-2,by,2,s);
    if(it){invIcon(c,it[2],bx+3,by+3,px);invReg(it[0],it[1],bx,by,s,s,it[3])}}}
/* the left panel's worn gear (boots, the better mask), in a row under the candles */
function invGearLeft(c,x,y){const g=invGear();if(!g.length)return y;const px=4,s=11*px+6;g.forEach(([id,nm,ic],i)=>{const bx=x+i*(s+8);invIcon(c,ic,bx+3,y+3,px);invReg(id,nm,bx,y,s,s,null)});return y+s+8}
/* the phone: while paused, every icon in a row in the strip under the view (the status bars stay in the strip above) */
function invPhone(c){if(!INV.on)return;const px=3,s=11*px+6,y=VIEW.y+VIEW.s+HUD_GAP+4,sw=SWD(),list=[['flame',BOTH()?'magic staff':'flamethrower',FLM()],['sword','sword',sw]];let x=VIEW.x+10;
  c.fillStyle='#0c0a0a';c.fillRect(0,VIEW.y+VIEW.s,VW,VH-VIEW.y-VIEW.s);
  if(!BOTH())/* the wizard's gear is on the pause page */for(const[id,nm,held]of list){invWeap(c,id,x,y,s,px,held);invReg(id,nm,x,y,s,s,held?null:()=>{const was=state;state='play';swapWeapon();state=was});x+=s+8}
  if(cndOn()){/* the magic candles: confirm on one sets it down, on the burning one takes it up */cndPanel(c,x+6,y);x=cndPanel.x+6}
  if(P.kits>0){/* the tonics: confirm on one drinks it */tireKitsRow(c,x+6,y,px);x=tireKitsRow.x+6}
  x+=10;for(const[id,nm,ic]of invGear().concat(invKeys())){c.fillStyle='#000';c.fillRect(x,y,s,s);c.fillStyle='#2e2a2c';c.fillRect(x+2,y+2,s-4,s-4);invIcon(c,ic,x+3,y+3,px);invReg(id,nm,x,y,s,s,null);x+=s+8}
  invMenuRow(c,10,y+s+44,'left')/* below the name of what the cursor is on */}
/* the menu lines while paused: resume, bestiary, main menu, in the chunky capitals; a row (the phone's strip) or stacked (al 'right': the right panel, y = the top line) */
function invMenuRow(c,x,y,al){const U=al==='right'?2:1.5,L=[['resume','resume',()=>resumeGame()],['best','bestiary',()=>{ov.classList.remove('hide');showBest()}],edPlaying()?['title','back to editor',()=>edBack()]:['title','main menu',()=>toTitle()]],col='#c9b8a0';
  if(al==='right'){/* the side panel: the settings live here too, only while paused (look, sound, speed: confirm cycles each). y is the bottom row's: the list grows upward, so however many rows it has, none falls off the screen */const S=hudCorner.set();L.splice(2,0,...S);y-=(L.length-1)*10*U;L.forEach(([id,nm,act,cl],i)=>{const w=tBigW(nm,U),yy=y+i*10*U;tBig(c,nm,x-w,yy,U,cl||col,'#000');invReg(id,nm,x-w-2,yy-2,w+4,7*U+4,act)});return y}
  let cx=x;L.forEach(([id,nm,act])=>{const w=tBigW(nm,U);tBig(c,nm,cx,y-7*U,U,col,'#000');invReg(id,nm,cx-2,y-7*U-2,w+4,7*U+4,act);cx+=w+8*U});return y}
/* the cursor: a pale gold frame round what it's on, its corners pulsing; the view dims a little so you can tell the world has stopped */
function invCursor(c){if(!INV.on)return;if(!INV.items.some(q=>q.id===INV.sel))INV.sel=(INV.items.find(q=>q.id==='g0'||q.id==='flame'||q.id==='sword')||INV.items[0]||{}).id;const q=INV.items.find(q=>q.id===INV.sel);if(!q)return;
  const on=Math.floor(performance.now()/300)%2,g=on?3:2;c.save();c.strokeStyle='#c9a85a';c.lineWidth=2;c.strokeRect(q.x-g-1,q.y-g-1,q.w+2*g+2,q.h+2*g+2);c.restore()}
function invDim(c){if(!INV.on||!VIEW.on)return;c.fillStyle='rgba(8,6,6,.35)';c.fillRect(VIEW.x,VIEW.y,VIEW.w,VIEW.h)}
/* the name under the view, like big-event text (updEvt reads this) */
function invName(){if(!INV.on)return null;const q=INV.items.find(q=>q.id===INV.sel);return q?q.name:null}
/* moving: to the nearest thing that way (panels side by side, so left/right crosses between them) */
function invMove(dx,dy){const a=INV.items.find(q=>q.id===INV.sel);if(!a){INV.sel=INV.items[0]&&INV.items[0].id;return}const ax=a.x+a.w/2,ay=a.y+a.h/2;let best=null,bs=1e9;
  for(const q of INV.items){if(q===a)continue;const ex=q.x+q.w/2-ax,ey=q.y+q.h/2-ay,along=ex*dx+ey*dy,side=Math.abs(dx?ey:ex);if(along<=2)continue;const s=along+side*(dx?3:.5);if(s<bs){bs=s;best=q}}if(best){INV.sel=best.id;GEAR.say='';sfx('tick')}}
function invAct(){const q=INV.items.find(q=>q.id===INV.sel);if(q&&q.act)q.act()}
function invOpen(){INV.on=1;INV.dn=null;INV.sel=BOTH()?'g0':SWD()?'sword':'flame';GEAR.lift=null;GEAR.say='';INV.t=performance.now()}
function invClose(){INV.on=0;INV.dn=null;GEAR.lift=null;GEAR.say=''}
function invKey(k,e){if(!INV.on||!ov.classList.contains('hide'))return false;const mv={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]}[k];
  if(mv){e.preventDefault();invMove(mv[0],mv[1]);return true}if(k==='enter'||k===' '||k==='e'){e.preventDefault();invAct();return true}return false}
/* the mouse or a finger: a press works what it's on (the gear page: lifts it), and a lifted thing dragged off its box goes where it's let go, or stays put if that's nowhere */
function invAt(e){const r=cv.getBoundingClientRect();INV.pt=[e.clientX-r.left-HUDX,e.clientY-r.top];return invHit(e.clientX-r.left,e.clientY-r.top)}
function invPress(q,e){invAt(e);INV.dn=null;if(!q)return;INV.sel=q.id;const was=GEAR.lift;invAct();if(GEAR.lift&&GEAR.lift!==was)INV.dn={id:q.id,x:e.clientX,y:e.clientY,on:0}}
function invDrag(e){const D=INV.dn,q=invAt(e);if(D&&Math.hypot(e.clientX-D.x,e.clientY-D.y)>8)D.on=1;if(q&&(e.pointerType==='mouse'||D&&D.on))INV.sel=q.id}
function invDrop(e){const D=INV.dn;INV.dn=null;if(!D||!D.on||!GEAR.lift)return;const q=invAt(e);if(q&&q.id===D.id||!q||!/^[gcsb]\d/.test(q.id)){GEAR.lift=null;return}INV.sel=q.id;invAct();GEAR.lift=null}
function invHit(x,y){x-=HUDX;return INV.items.find(q=>x>=q.x-4&&x<=q.x+q.w+4&&y>=q.y-4&&y<=q.y+q.h+4)}
/* the corner toggles (look, sound, speed, menu) in the chunky capitals. Side panels: stacked in the right panel's bottom corner, under the pause
   menu while paused; the phone: two to a row at the top right. Each is a button (hudCorner.b, read by the pointer handler in the HUD's own coordinates) */
/* how many rows the paused side menu has (resume, bestiary, the settings, the way out) */
function invMenuN(){return 3+hudCorner.set().length}
hudCorner.set=()=>{const lk=RETRO.nes?(RETRO.m?'nes+crt':'nes'):(RETRO.m?'crt':'normal');return[['look','look: '+lk,lookCycle,RETRO.m?'#ffc070':'#8a7d70'],['bloom',RETRO.bloom?'bloom: on':'bloom: off',bloomToggle,RETRO.bloom?'#ffc070':'#8a7d70'],['signal',RETRO.sig?'composite: on':'composite: off',sigToggle,RETRO.sig?'#ffc070':'#8a7d70'],['sound',muted?'sound off':'sound on',()=>setMute(!muted),muted?'#8a7d70':'#9fe6e0'],['speed','speed ×'+SPD,setSpd,SPD>1?'#ffc070':'#8a7d70'],['full',document.fullscreenElement?'window':'fullscreen',toggleFS,'#8a7d70']]};
/* fullscreen: the browser call first (works when the page is allowed it); inside a frame that blocks it, the game opens in its own tab instead */
function toggleFS(){const d=document,e=d.documentElement;if(d.fullscreenElement){d.exitFullscreen();return}const r=e.requestFullscreen||e.webkitRequestFullscreen;if(!r||!d.fullscreenEnabled){window.open(location.href,'_blank');return}try{const p=r.call(e);if(p&&p.catch)p.catch(()=>window.open(location.href,'_blank'))}catch(x){window.open(location.href,'_blank')}}
function hudCorner(side,hy){const U=side?2:1.5,c=ctx,lk=RETRO.nes?(RETRO.m?'nes+crt':'nes'):(RETRO.m?'crt':'normal'),R=VW-10;hudCorner.b=[];
  const put=(s,col,x,y,act)=>{const w=tBigW(s,U);tBig(c,s,x-w,y,U,col,'#000');if(act)hudCorner.b.push({x:x-w-4,y:y-4,w:w+8,h:7*U+8,act})};
  const look=['look: '+lk,RETRO.m?'#ffc070':'#8a7d70',lookCycle],snd=[muted?'sound off':'sound on',muted?'#8a7d70':'#9fe6e0',()=>setMute(!muted)],spd=['speed ×'+SPD,SPD>1?'#ffc070':'#8a7d70',setSpd],mn=['menu','#c9b8a0',pauseGame];
  if(PFM.fps){/* the frame counter: the screen's bottom right corner, over MENU on the side panels */const f=PFM.fps+' fps';if(side)put(f,'#8a7d70',R,VH-10-7*U-(INV.on?invMenuN():1)*10*U);else put(f,'#8a7d70',R,VH-10-7*U)}
  if(typeof WALLDBG!=='undefined'&&WALLDBG&&state==='play'){/* the wall debug view (J): the tile he stands on, so a screenshot says where it is */const y=(side?VH-10-7*U-(INV.on?invMenuN():1)*10*U:VH-10-7*U)-(PFM.fps?2:1)*10*U;put('tile '+Math.floor(P.x)+', '+Math.floor(P.y),'#f8d040',R,y)}
  if(side){/* playing: just MENU; paused, the menu (with the settings) takes the corner */if(INV.on)invMenuRow(c,R,VH-10-7*U,'right');else put(mn[0],mn[1],R,VH-10-7*U,state==='play'?mn[2]:null);return}
  /* the phone: short words, two to a row */const pl=state==='play';look[0]=lk;snd[0]=muted?'mute':'sound';spd[0]='×'+SPD;
  const y1=VIEW.on?VIEW.y+VIEW.h+HUD_GAP+4:hy+10,y2=y1+10*U;/* a phone: under the view on the right, the minimap being over it */put(snd[0],snd[1],R,y1,pl?snd[2]:null);put(look[0],look[1],R-tBigW(snd[0],U)-6*U,y1,pl?look[2]:null);put('bloom',RETRO.bloom?'#ffc070':'#8a7d70',R-tBigW(snd[0],U)-tBigW(look[0],U)-12*U,y1,pl?bloomToggle:null);if(!INV.on)put(mn[0],mn[1],R,y2,pl?mn[2]:null);put(spd[0],spd[1],R-tBigW('menu',U)-6*U,y2,pl?spd[2]:null);put('composite',RETRO.sig?'#ffc070':'#8a7d70',R-tBigW('menu',U)-tBigW(spd[0],U)-12*U,y2,pl?sigToggle:null)}
/* the mouse: a chunky gloved hand drawn into the game frame (so the CRT pass takes it too), pointing the way he faces in play (8 ways: up and
   up-right drawn, the rest turned a quarter at a time); paused, a pale glove pointing up. The system cursor is hidden over the game (page.html) */
