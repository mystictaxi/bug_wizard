/* ---------- game controller (standard mapping: Xbox / PlayStation / Switch Pro in a browser) ----------
   Left stick: move (analog). D-pad: move, and steps through menus. Right stick: left/right turns the camera in the low view outdoors (from the top view it drops into the low view); up/down switches low/top view.
   A: action. B: bomb. X or RT: burn (held). Y: swap weapon. LB: shield. RB: low/top view. Start or Back: pause.
   Buttons are fed to the game as the matching keys, so every screen that reads the keyboard (pause panel, cart ride,
   talk, game over) works as it does with keys; the stick's analog push goes straight into the move (PAD.ix/iy). */
const PAD={on:0,ix:0,iy:0,dead:.22,turn:1/* right stick: camera turn at full push, x TFL.spd */,held:{},rep:{},foc:null,last:0,
  /* button index -> key in play */play:{0:'e',1:' ',2:'q',7:'q',3:'tab',4:'f',5:'y',9:'escape',8:'escape',12:'arrowup',13:'arrowdown',14:'arrowleft',15:'arrowright'},
  /* in the pause panel and the game-over card */menu:{0:'enter',1:'escape',9:'escape',8:'escape',12:'arrowup',13:'arrowdown',14:'arrowleft',15:'arrowright'}};
const PAD_K={arrowup:'ArrowUp',arrowdown:'ArrowDown',arrowleft:'ArrowLeft',arrowright:'ArrowRight',tab:'Tab',escape:'Escape',enter:'Enter'};
function padKey(type,key){dispatchEvent(new KeyboardEvent(type,{key:PAD_K[key]||key,bubbles:true,cancelable:true}))}
/* the title, pause menu and end cards: move a highlight over the card's buttons, A presses it */
function padOvItems(){return[...ov.querySelectorAll('.nzr b,.go,[data-bact],[data-bench],[data-act]')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&el.offsetParent!==null})}
function padOvFocus(el){if(PAD.foc)PAD.foc.classList.remove('padf');PAD.foc=el;if(el){el.classList.add('padf');el.scrollIntoView({block:'nearest'})}}
function padOvMove(dx,dy){const it=padOvItems();if(!it.length)return;let cur=PAD.foc&&it.includes(PAD.foc)?PAD.foc:null;if(!cur){padOvFocus(it[0]);return}
  const c=cur.getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2;let best=null,bd=1e9;
  for(const el of it){if(el===cur)continue;const r=el.getBoundingClientRect(),x=r.left+r.width/2-cx,y=r.top+r.height/2-cy,along=x*dx+y*dy;if(along<=4)continue;const d=along+Math.abs(x*dy-y*dx)*2.5;if(d<bd){bd=d;best=el}}
  if(best)padOvFocus(best)}
function padOvPress(){const el=PAD.foc&&padOvItems().includes(PAD.foc)?PAD.foc:null;if(!el){padOvMove(0,1);return}if(typeof unlockAudio==='function')unlockAudio();ovAct({target:el})}
/* a stick or d-pad held in a menu steps once, then repeats */
function padStep(id,on,now,go){if(!on){delete PAD.rep[id];return}const r=PAD.rep[id];if(!r){PAD.rep[id]=now+380;go();return}if(now>=r){PAD.rep[id]=now+130;go()}}
/* the pad in use: a standard-mapped one first, then the one touched last (Windows often lists extra devices ahead of it) */
function padPick(){if(!navigator.getGamepads)return null;let best=null;for(const g of navigator.getGamepads()){if(!g||!g.connected||g.buttons.length<10)continue;const sc=(g.mapping==='standard'?1e15:0)+(g.timestamp||0);if(!best||sc>best.sc)best={g,sc}}const g=best&&best.g;if(g&&PAD.id!==g.id){PAD.id=g.id;console.log('controller:',g.id,g.mapping||'(no standard mapping)')}return g}
function padPoll(now){requestAnimationFrame(padPoll);const gp=padPick();
  const dt=Math.min(.05,(now-(PAD.last||now))/1000);PAD.last=now;
  if(!gp){if(PAD.on){PAD.on=0;PAD.ix=PAD.iy=0;for(const b in PAD.held)padKey('keyup',PAD.held[b]);PAD.held={}}return}PAD.on=1;
  const ax=i=>{const v=gp.axes[i]||0;return Math.abs(v)<PAD.dead?0:(v-Math.sign(v)*PAD.dead)/(1-PAD.dead)},bt=i=>{const b=gp.buttons[i];return!!b&&(b.pressed||b.value>.5)};
  const lx=ax(0),ly=ax(1),rx=ax(2),ovOn=!ov.classList.contains('hide'),play=state==='play'&&!ovOn;
  /* the move: analog, read by update() beside the touch stick */
  PAD.ix=play?lx:0;PAD.iy=play?ly:0;
  /* right stick: the camera. Left/right turns it round him in the low view (outdoors; a push from the top view drops into it first);
     a hard push up goes to the low view, down back to the top view */
  if(play&&typeof TILT!=='undefined'){const ry=ax(3),T=TILT;
    if(Math.abs(ry)>.7&&Math.abs(ry)>Math.abs(rx)*1.5){if(!PAD.rv&&(ry<0)!==!!T.to)tiltToggle();PAD.rv=1}else if(Math.abs(ry)<.3)PAD.rv=0;
    if(Math.abs(rx)>.5&&T.free&&!T.to&&!PAD.rv){tiltToggle();PAD.rv=1}
    if(rx&&T.free&&T.to&&T.k>=.999){TFL.yaw+=rx*TFL.spd*PAD.turn*dt;tfFace()}}
  if(ovOn&&state!=='play'){/* a card is up: move the highlight, A presses, B / Start back out */
    for(const b in PAD.held){padKey('keyup',PAD.held[b]);delete PAD.held[b]}
    const sx=Math.abs(lx)>.5?Math.sign(lx):0,sy=Math.abs(ly)>.5?Math.sign(ly):0;
    padStep('h',sx||bt(14)||bt(15),now,()=>padOvMove(sx||(bt(15)?1:-1),0));padStep('v',sy||bt(12)||bt(13),now,()=>padOvMove(0,sy||(bt(13)?1:-1)));
    const a=bt(0),bk=bt(1)||bt(9)||bt(8);if(a&&!PAD.ovA)padOvPress();PAD.ovA=a;
    if(bk&&!PAD.ovB&&state!=='title'){padKey('keydown','escape');padKey('keyup','escape')}PAD.ovB=bk;
    return}if(!bt(0))PAD.ovA=false;if(!(bt(1)||bt(9)||bt(8)))PAD.ovB=false;/* a press that closed a card isn't also a press in play */
  if(PAD.foc){PAD.foc.classList.remove('padf');PAD.foc=null}
  const map=play?PAD.play:PAD.menu,want={};
  for(const i in map)if(bt(+i))want[map[i]]=1;
  if(!play){/* pause panel: the left stick steps like the d-pad */const sx=Math.abs(lx)>.5?Math.sign(lx):0,sy=Math.abs(ly)>.5?Math.sign(ly):0;
    padStep('sx',sx,now,()=>{padKey('keydown',sx>0?'arrowright':'arrowleft');padKey('keyup',sx>0?'arrowright':'arrowleft')});
    padStep('sy',sy,now,()=>{padKey('keydown',sy>0?'arrowdown':'arrowup');padKey('keyup',sy>0?'arrowdown':'arrowup')})}
  for(const k in PAD.held)if(!want[k]){padKey('keyup',k);delete PAD.held[k]}
  if(PAD.ovA)delete want.e;if(PAD.ovB){delete want[' '];delete want.escape}
  for(const k in want)if(!(k in PAD.held)){PAD.held[k]=k;padKey('keydown',k);PAD.rep['d'+k]=now+380}
  else if(!play&&k.startsWith('arrow')){/* d-pad held in the panel: repeat */padStep('d'+k,1,now,()=>{padKey('keydown',k)})}
  for(const id in PAD.rep)if(id[0]==='d'&&!want[id.slice(1)])delete PAD.rep[id]}
addEventListener('gamepadconnected',()=>{if(!PAD.poll){PAD.poll=1;requestAnimationFrame(padPoll)}});
if(navigator.getGamepads&&[...navigator.getGamepads()].some(g=>g)){PAD.poll=1;requestAnimationFrame(padPoll)}
