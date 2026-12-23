// ---- the monster arena (#arena, the title's Monster arena button): one bare hall (levels/arena.json), every piece of gear in the bag (Esc: the gear
// page), and a panel (B, or the button at the top) that puts any creature in it, or one made from your own picture (src/creatures/proto.js).
// It is a kind of upgrade room (UPGM, with arena on it), so it takes that room's gear, lights and quiet map. The game holds still while the panel is up.
const L1AR=levelIn(/*@JSON levels/arena.json@*/);
function ARENA(){return!!(UPGM&&UPGM.arena)}
const ARN={on:false,tab:'fight',n:1,again:true,safe:false,dark:false,wave:[],wT:0,t0:null/* when the fight began (0 is a time too: the first is set up before the clock runs); null: none on */,lost:0,hp:0,sel:null/* the one being made */,mon:null/* the game's creature being changed */,old:{}/* changed ones not saved, still in the round */,col:null,tex:[]/* the ground textures it can have as its floor */,msg:''};
/* what can be put in: [id, name, how]. how: a small bug's kind (s:), a big one's (b:), or a creature with its own list */
const ARN_KINDS=[
  ['In the game',[['slick','Mite','s'],['milli','Millipede','s'],['gmilli','Forest centipede','s'],['helm','Helm bug','s'],['pill','Pill bug','s'],['slug','Slime slug','s'],['moth','Ember moth','s'],['ghop','Grasshopper','s'],['ghoul','Ghoul'],['dfly','Dragonfly'],['sala','Giant salamander'],['roll','Eyeball rollers (a pair)'],['homun','Homunculus']]],
  ['Cut or shelved',[['big','Big mite','s'],['sticky','Sticky grub','s'],['acid','Fume tick','s'],['ram','Ram bug','s'],['ebat','Eye bat'],['spider','Spider','b'],['beetle','Rhino beetle','b'],['bomber','Bombardier','b'],['skull','Skull crab','b'],['centipede','Centipede','b']]]];
const ARN_HOW={};for(const[,L]of ARN_KINDS)for(const k of L)ARN_HOW[k[0]]=k;
/* a free spot to put one: 5 to 8 tiles from him, on the floor, clear of the rest */
function arenaSpot(cx,cy){const[x,y,w,h]=upgRect();for(let i=0;i<200;i++){const a=Math.random()*6.283,r=cx!=null?rnd(.6,1.6+i*.02):rnd(5,8),px=(cx??P.x)+Math.cos(a)*r,py=(cy??P.y)+Math.sin(a)*r;if(px<x+1.5||px>x+w-1.5||py<y+1.5||py>y+h-1.5||isSolid(Math.floor(px),Math.floor(py))||Math.hypot(px-P.x,py-P.y)<4)continue;return[px,py]}return[x+w/2,y+4]}
function arenaPut(id,at){const[x,y]=at||arenaSpot();
  if(id[0]==='@'){const d=arenaDef(id);if(d)protoSpawn(d,x,y);return}
  if(id[0]==='~'){const v=arenaDef(id),was=new Set(pmFoesNow());if(v){arenaPut(v.base,[x,y]);for(const e of pmFoesNow())if(!was.has(e))monDress(e,v)}return}
  const K=ARN_HOW[id];if(!K)return;
  if(K[2]==='s'){spawnSmall(id,x,y,null);return}
  if(K[2]==='b'){spawnBoss({fx:x,fy:y,bossN:0,rampZ:0,state:'arena',cells:null,arena:1},id);return}
  if(id==='homun'){protoSpawn(HOMUN,x,y);return}
  if(id==='ghoul')ghouls.push({x,y,st:'walk',k:0,hp:GH_HP,max:GH_HP,flash:0,cd:rnd(0,.8),fx:0,fy:1,fr:0,gr:rnd(2,5),bt:rnd(1,4)});
  else if(id==='dfly'||id==='ebat'){const bat=id==='ebat';dflies.push({kind:'dfly',x,y,z:DF.Z,h:Math.random()*6.283,vx:0,vy:0,home:bat?{get x(){return P.x},get y(){return P.y},r:3}/* it has no fountain here: you are its perch, so it never goes home */:null,st:'stalk',k:0,T:rnd(.2,1),hp:bat?EB.HP:DF.HP,max:bat?EB.HP:DF.HP,flash:0,cd:rnd(.4,2),ph:Math.random()*6.283,tx:null,ty:null,...(bat?{bat:1}:{})})}
  else if(id==='sala')salas.push({kind:'sala',x,y,h:Math.random()*6.283,st:'crawl',k:0,hp:SL.HP,max:SL.HP,flash:0,cd:.6,fr:0,sd:1,bt:rnd(1,4)});
  else if(id==='roll'){const ph=Math.random()*6.283,g='a'+Math.random(),pr={ph,t:-1,cx:x,cy:y,hx:x,hy:y,at:0};for(const s of[0,1]){const a=ph+s*Math.PI;rollers.push({kind:'roll',x:x+Math.cos(a)*1.4,y:y+Math.sin(a)*1.4,x0:x,y0:y,h:Math.random()*6.283,st:'sleep',k:0,fr:0,hp:RL.HP,max:RL.HP,flash:0,cd:0,vx:0,vy:0,g,sl:s,pr,ram:0,rc:0})}}}
/* one of his own (@id) or a variant (~id), saved or still being changed */
function arenaDef(id){const k=id.slice(1);return id[0]==='@'?(ARN.sel&&ARN.sel.id===k?ARN.sel:(PRL||[]).find(q=>q.id===k)||ARN.old[k]):(ARN.mon&&ARN.mon.id===k?ARN.mon:MON.vars.find(q=>q.id===k)||ARN.old[k])}
const arenaName=id=>id[0]==='@'||id[0]==='~'?(arenaDef(id)||{name:'?'}).name:ARN_HOW[id][1];
/* one of his own is remembered as it goes in (ARN.old), so it comes back even if the panel has since moved on to another copy of it */
/* put n of one in, together if they are a pack, and remember them for the next round */
function arenaAdd(id,n){if(id[0]==='@'||id[0]==='~'){const q=arenaDef(id);if(q)ARN.old[id.slice(1)]=q}const pack=n>3?arenaSpot():null;for(let i=0;i<n;i++)arenaPut(id,pack&&arenaSpot(pack[0],pack[1]));const w=ARN.wave.find(q=>q[0]===id);if(w)w[1]+=n;else ARN.wave.push([id,n]);if(ARN.t0==null){ARN.t0=t;ARN.lost=0}ARN.wT=0}
function arenaLive(){return mites.filter(m=>!m.dead).length+beetles.filter(b=>!b.dead).length+foes.filter(f=>!f.dead).length+cents.filter(c=>!c.dead).length+ghouls.filter(g=>g.st!=='die').length+bogFoes().filter(e=>bogFoeLive(e)).length}
function arenaClear(){mites=[];beetles=[];foes=[];cents=[];ghouls=[];for(const p of crOrd())if(p.foe)p.foe.list().length=0;webs=[];globs=[];prShots=[];wallBugs=[];P.gheld=null;P.gx=[];P.webbed=P.ice=P.slowT=P.tired=P.up=0;ARN.t0=null;ARN.wT=0}
/* a new round of the same */
function arenaRound(){const W0=ARN.wave;ARN.wave=[];arenaClear();for(const[id,n]of W0)arenaAdd(id,n)}
function arenaStart(){arenaClear();arenaTexs();ARN.wave=[];ARN.hp=P.hp;protoSprite(HOMUN);protoAll().then(()=>{for(const d of PRL)protoSprite(d);if(ARN.on)arenaDraw()});arenaUI();arenaOpen(true)}
/* each frame: the fight's clock and what it cost you; the round again once it is won */
function arenaTick(dt){if(P.hp<ARN.hp)ARN.lost+=ARN.hp-P.hp;ARN.hp=P.hp;if(!ARN.wave.length||arenaLive())return;
  if(ARN.t0!=null){showBanner('CLEARED',(t-ARN.t0).toFixed(1)+' s · '+(Math.round(ARN.lost*10)/10)+' life lost','#a0d078');ARN.t0=null;ARN.wT=2.4;P.hp=ARN.hp=P.max;return}
  if(ARN.again&&ARN.wT>0&&(ARN.wT-=dt)<=0)arenaRound()}
/* down: no game over here, he is back on his feet in the middle and the round starts again */
function arenaDeath(){if(!ARENA())return false;if(ARN.safe){P.hp=ARN.hp=P.max;return true}const s=ARN.t0!=null?(t-ARN.t0).toFixed(1)+' s':'';arenaClear();P.hp=ARN.hp=P.max;P.x=L1.start[0];P.y=L1.start[1];P.vx=P.vy=0;P.inv=1.5;camX=P.x;camY=P.y;sfx('lose');showBanner('DOWN',s,'#e0603a');if(ARN.again)ARN.wT=2.4;return true}
/* the game waits while the panel is up */
function arenaHeld(){return ARN.on&&ARENA()&&state==='play'}
// ---- the panel
const ARN_CSS=`#arnB,#arn{font:13px/1.35 Inter,system-ui,sans-serif;color:#d8dae2}#arnB{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:7;background:#1a1c22e0;border:1px solid #3a3f50;border-radius:8px;padding:6px 12px;cursor:pointer}
#arn{position:absolute;right:8px;top:8px;bottom:8px;width:min(330px,calc(100% - 16px));z-index:8;background:#1a1c22f4;border:1px solid #3a3f50;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px;overflow:auto;box-sizing:border-box}#arn[hidden],#arnB[hidden]{display:none}
#arn button,#arn select,#arn input[type=text]{background:#262a35;color:#e4e6ee;border:1px solid #3a3f50;border-radius:5px;padding:6px 9px;font:inherit;cursor:pointer}#arn button.on{border-color:#c9a14a;color:#f2d68a}#arn button.go{position:static;margin:0;background:#3a2c14;border-color:#c9a14a;color:#f2d68a;font-weight:600}#arn button:focus-visible{outline:2px solid #c9a14a}
#arn .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#arn .grow{flex:1}#arn b.h{color:#c9b8a0}#arn .note{margin:0;color:#8b90a4;font-size:12px}#arn .grid{display:grid;grid-template-columns:1fr 1fr;gap:4px}#arn .grid button{text-align:left}#arn .mk{display:flex;gap:2px;min-width:0}#arn .mk button:first-child{flex:1;min-width:0}#arn .mk button+button{padding:6px;font-size:11px;color:#8b90a4}#arn .fl{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}#arn .fl button{padding:3px;font-size:10px;line-height:1.2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;overflow:hidden}#arn .fl canvas{width:48px;height:48px}#arn .lv{display:grid;grid-auto-flow:row;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:4px;font-size:12px;color:#8b90a4}#arn .lv canvas{cursor:crosshair;touch-action:none;min-width:0}#arn .sw{display:flex;flex-wrap:wrap;gap:4px}#arn .sw button{width:28px;height:28px;padding:0;border-width:2px}
#arn .sl{display:grid;grid-template-columns:78px 1fr 74px;gap:8px;align-items:center}#arn .sl input{width:100%;min-width:0}#arn .sl i{font-style:normal;color:#8b90a4;font-size:12px}#arn canvas{image-rendering:pixelated;background:#0b0d1c;border-radius:5px;width:100%}
#arn .pics{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}#arn .pics button{padding:3px;font-size:10px;line-height:1.2;display:flex;flex-direction:column;align-items:center;gap:2px}#arn .pics img,#arn .pics span{width:40px;height:40px;object-fit:contain;display:flex;align-items:center;justify-content:center;font-size:18px;color:#8b90a4}#arn .msg{color:#ffc070}`;
function arenaUI(){if(document.getElementById('arn'))return;const s=document.createElement('style');s.textContent=ARN_CSS;document.head.appendChild(s);const st=document.getElementById('stage'),b=document.createElement('button'),d=document.createElement('div');b.id='arnB';b.textContent='Monsters (B)';d.id='arn';d.hidden=true;st.append(b,d);
  b.addEventListener('click',()=>{b.blur();arenaOpen(!ARN.on)});d.addEventListener('click',arenaClick);d.addEventListener('input',arenaInput);d.addEventListener('pointerdown',arenaPin);d.addEventListener('pointermove',arenaPin);d.addEventListener('dragover',e=>e.preventDefault());d.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer&&e.dataTransfer.files[0];if(f&&ARN.sel)arenaPic(ARN.slot||arenaSlot0(),f)});
  setInterval(()=>{b.hidden=!ARENA()||state!=='play'||ARN.on;d.hidden=!arenaHeld();if(!d.hidden&&ARN.tab==='make'){if(ARN.mon)arenaMonPrev();else if(ARN.sel)arenaPrev()}},100)}
function arenaOpen(v){ARN.on=v;keys.clear();burnHeld=swHeld=false;if(mouse)mouse.held=mouse.l=mouse.r=0;const el=document.getElementById('arn');if(!el)return;el.hidden=!v;document.getElementById('arnB').hidden=v;if(v)arenaDraw();else frame.last=performance.now()}
/* keys: B opens and shuts it; while it is up none of them reach the game */
addEventListener('keydown',e=>{if(!ARENA()||state!=='play'||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),txt=e.target&&e.target.closest&&e.target.closest('input[type=text]');if(k==='b'&&!txt&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();arenaOpen(!ARN.on);return}if(!ARN.on)return;e.stopImmediatePropagation();if(k==='escape'){e.preventDefault();arenaOpen(false)}},true);
function arenaDraw(){const el=document.getElementById('arn');if(!el)return;const top=el.scrollTop,T=ARN.tab;el.innerHTML=`<div class="row"><button data-a="tab" data-v="fight" class="${T==='fight'?'on':''}">Fight</button><button data-a="tab" data-v="make" class="${T==='make'?'on':''}">Make a monster</button><span class="grow"></span><button data-a="close" class="go">Play (B)</button></div>${ARN.msg?`<div class="msg">${edEsc(ARN.msg)}</div>`:''}`+(T==='fight'?arenaFight():ARN.mon?arenaMon():ARN.sel?arenaMake():arenaMine());el.scrollTop=top;if(T==='fight')for(const c of el.querySelectorAll('canvas[data-fl]'))c.getContext('2d').drawImage(edTexCanvas(ARN.tex[+c.dataset.fl],48),0,0);arenaSpitPics(el);if(T==='make'){if(ARN.mon)arenaMonPrev();else if(ARN.sel)arenaPrev()}}
function arenaFight(){const w=ARN.wave.map(([id,n])=>n+' × '+arenaName(id)).join(', '),btn=(id,n)=>`<span class="mk"><button data-a="add" data-v="${edEsc(id)}">${edEsc(n)}${MON.edits[id]?' *':''}</button>${id[0]==='@'||id[0]==='~'||id==='homun'||MONK[id]?`<button data-a="mon" data-v="${edEsc(id)}" aria-label="Edit ${edEsc(n)}">Edit</button>`:''}</span>`;
  return`<div class="row"><span>How many</span>${[1,3,5,10,20].map(n=>`<button data-a="n" data-v="${n}" class="${ARN.n===n?'on':''}">${n}</button>`).join('')}</div>
  <p class="note">Click a monster to put it in, then Play. Edit changes its stats and colors (* = you changed it). Esc while playing opens your gear: every ring and stone is in the bag.</p>
  <div class="row"><span class="grow"><b class="h">In the arena:</b> ${edEsc(w||'nothing')}</span></div><div class="row"><button data-a="round">Restart fight</button><button data-a="clear">Clear</button></div>
  <label><input type="checkbox" data-c="again"${ARN.again?' checked':''}> Bring them back when the fight ends</label><label><input type="checkbox" data-c="safe"${ARN.safe?' checked':''}> I can't die</label><label><input type="checkbox" data-c="dark"${ARN.dark?' checked':''}> Dark: only my torch</label><label><input type="checkbox" data-c="shade"${SHB.on?' checked':''}> Black shading on monsters (test; H while playing)</label>
  ${arenaFloors()}
  <b class="h">Yours</b><div class="grid">${(PRL||[]).map(d=>btn('@'+d.id,d.name)).join('')}${MON.vars.map(v=>btn('~'+v.id,v.name)).join('')}<button data-a="new">+ Make one</button></div>
  ${ARN_KINDS.map(([h,L])=>`<b class="h">${h}</b><div class="grid">${L.map(k=>btn(k[0],k[1])).join('')}</div>`).join('')}`}
function arenaMine(){return`<p class="note">Upload a picture and it becomes a rough monster you can fight.</p><div class="row"><button data-a="new" class="go">+ New monster</button><button data-a="load">Load a file…</button><button data-a="homun">Start from the homunculus</button></div><div class="grid">${(PRL||[]).map(d=>`<button data-a="edit" data-v="${d.id}">${edEsc(d.name)}</button>`).join('')}</div>`}
const arenaSlot0=()=>ARN.sel.view==='side'?'E':'S';
/* the sliders: key, name, low, high, step, what it reads */
const ARN_SL=[['big','Whole size',.5,5,.25,v=>{const d=ARN.sel,k=d?protoScale(d):v;return+k.toFixed(2)+'×'+(k<v?' (most)':'')}],['tall','Body height',10,110,1,v=>(v/31).toFixed(1)+'× Worb'],['hp','Life',1,300,1,v=>Math.ceil(v/swordDmg())+(v>swordDmg()?' sword hits':' sword hit')],['dmg','Damage',.5,8,.5,v=>v+' of '+P.max],['sp','Speed',.5,9,.1,v=>v+(v<3?' slow':v<5?' steady':' fast')],['cut','Background',0,1,.05,v=>v?'cut '+Math.round(v*100)+'%':'keep all']];
function arenaMake(){const d=ARN.sel,s0=arenaSlot0(),G=d.game;return`<div class="row"><button data-a="back">‹ All</button><input type="text" data-f="name" value="${edEsc(d.name)}" maxlength="40" class="grow" style="min-width:0"></div>
  <canvas id="arnC" width="300" height="130"></canvas>
  ${d.balls||G||d.sheet?'':`<label class="row">The picture shows its <select data-f="view"><option value="front"${d.view==='front'?' selected':''}>front</option><option value="side"${d.view==='side'?' selected':''}>side, facing right</option></select></label>
  <div class="row"><button data-a="pic" data-v="${s0}" class="go">${d.img[s0]?'Change picture…':'Upload a picture…'}</button>${d.img[s0]?`<button data-a="flip" data-v="${s0}">Flip it</button>`:''}</div>
  <p class="note">One picture is enough. ${d.view==='side'?'Facing left? Press Flip it.':'It gets turned for the other directions.'} Best: the whole creature on a plain or see-through background.</p>
  <details${ARN.more?' open':''} data-d="more"><summary>More angles (optional)</summary><p class="note">Click a box to give that angle its own picture, facing right. Click a filled one to remove it.</p><div class="pics">${PR_ROWS.map(k=>`<button data-a="slot" data-v="${k}">${d.img[k]?`<img src="${d.img[k]}" alt="">`:'<span>+</span>'}${PR_VIEW[k]}</button>`).join('')}</div></details>`}
  ${d.sheet?'':arenaBalls(d)}
  ${arenaCols(d.col,arenaColsOf(d))}
  ${d.sheet?'':arenaLimbs(d,s0)}
  ${arenaSheet(d)}
  ${ARN_SL.filter(q=>d.sheet?!/^(big|tall|cut)$/.test(q[0]):d.balls?q[0]!=='cut'&&q[0]!=='tall':!G||q[0]!=='cut').map(([k,n,a,b,s,f])=>`<label class="sl"><span>${n}</span><input type="range" data-s="${k}" min="${a}" max="${b}" step="${s}" value="${d[k]==null?1:d[k]}"><i data-o="${k}">${f(d[k]==null?1:d[k])}</i></label>`).join('')}
  <label class="row">Moves like a <select data-f="beh">${Object.keys(PRB).map(k=>`<option value="${k}"${d.beh===k?' selected':''}>${PRB[k].nm}</option>`).join('')}</select></label><p class="note" id="arnD">${PRB[d.beh].d}</p>
  ${d.beh==='shoot'?arenaSpit(d):''}
  <label class="row">In a group <select data-f="pack"><option value="round"${d.pack!=='rush'?' selected':''}>they surround you</option><option value="rush"${d.pack==='rush'?' selected':''}>they all rush you</option></select></label>
  ${G?arenaSaves(0):`<div class="row"><button data-a="try" class="go"${Object.keys(d.img).length||d.balls||d.sheet?'':' disabled'}>Fight it</button><button data-a="dup">Copy</button><button data-a="file">Save to a file</button><button data-a="del">Delete</button></div>`}`}
/* the picture as it will look: standing beside Worb at the same scale, turning through the eight facings */
function arenaPrev(){const c=document.getElementById('arnC'),d=ARN.sel;if(!c||!d)return;const g=c.getContext('2d'),sp=protoSprite(d),L={base:0,rx:0,ry:0,warm:0,sw:monSwap(d.col)};g.fillStyle='#0b0d1c';g.fillRect(0,0,c.width,c.height);const u=Math.max(1,Math.min(3,Math.floor(118/Math.max(34,protoTall(d)+2+(sp?sp.up:0)))))/Math.max(1,Math.ceil((protoTall(d)+2+(sp?sp.up:0))/118));gearWorb(g,48,122,u);
  if(!sp){g.fillStyle='#8b90a4';g.font='13px Inter,sans-serif';g.fillText(Object.keys(d.img).length?'working…':'no picture yet',130,70);return}
  const T=performance.now(),f=[0,1,2,3,4,-3,-2,-1][Math.floor(T/900)%8],q=T%900,turn=Math.floor(T/7200)%2/* one turn walking, the next attacking */,
    pose=turn?[0,q<250?'':q<550?'wind':'strike']:[LIMB_STEP[Math.floor(T/150)&3],''],a=protoArt(sp,f,f<0?-1:1,L,pose),foot=sp.foot;if(!d.sheet)arenaPins(arenaFlat(d)||sp);g.imageSmoothingEnabled=false;g.drawImage(a,Math.round(195-a.width*u/2),122-(a.height-foot)*u,a.width*u,a.height*u)}
/* placed on as it is made, whatever its whole size */const arenaFlat=d=>protoSprite((d.big||1)===1?d:{...d,big:1,id:d.id+'~1'});
/* its sprite sheet: out to be drawn over, and back in (creatures/monster-sheet.js) */
function arenaSheet(d){const has=Object.keys(d.img).length||d.balls||d.sheet;return`<b class="h">Sprite sheet</b><p class="note">${d.sheet?'It wears your painted sheet. Take it off to change its body, limbs or size.':'Save it as a PNG, draw over it, then load it back and the monster wears your drawing. Rows: front, front turned, side, back turned, back. Columns: '+MSH.nm.join(', ')+'. Keep the picture the same size; the colors to paint with are along the bottom.'}</p>
  <div class="row"><button data-a="shsave"${has?'':' disabled'}>Save sprite sheet</button><button data-a="shload">Load painted sheet\u2026</button>${d.sheet?'<button data-a="shoff">Take it off</button>':''}</div>`}
const arenaFileName=d=>d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'monster';
function arenaSheetClick(A,d){if(A==='shsave'){const c=mshCanvas(d);if(c)edSaveFile(arenaFileName(d)+'-sheet.png',c.toDataURL('image/png'));else arenaMsg('Its picture is still loading: try again')}
  else if(A==='shoff'){delete d.sheet;arenaKeep();arenaDraw()}
  else if(A==='shload')arenaPick('image/png').then(f=>f&&edsUrl(f)).then(u=>u&&mshPix(u).then(I=>{const q=I&&mshRead(I,d);if(!q){arenaMsg('That is not a sprite sheet saved from here, or its size was changed');return}d.sheet=q;d.col={};ARN.col=null;arenaKeep();arenaDraw()}));else return false;return true}
/* what a spitter spits (creatures/spit.js) */
const ARN_SP=[['t','Lasts',SPIT_T,.25,v=>v+' s'],['v','Flies',SPIT_V,.5,v=>v+(v<5?' slow':v<9?' steady':' fast')],['n','At once',SPIT_N,1,v=>v]];
function arenaSpit(d){const q=spitRead(d.spit),lasts=q.fx.some(k=>k!=='hurt'&&k!=='tired');return`<b class="h">Spit</b><div class="fl">${Object.keys(SPIT_G).map(k=>`<button data-a="spitg" data-v="${k}" class="${q.g===k?'on':''}"><canvas data-sg="${k}" width="48" height="40"></canvas>${SPIT_G[k].nm}</button>`).join('')}</div>
  <p class="note">Its color:</p><div class="sw"><button data-a="spitc" data-v="" class="${q.c?'':'on'}" style="width:auto;padding:0 6px" aria-label="The monster's own color">Own</button>${PR_PAL.map(([p])=>`<button data-a="spitc" data-v="${p}" class="${q.c===p?'on':''}" style="background:${p}" aria-label="${p}"></button>`).join('')}</div>
  <p class="note">When it hits you (pick any):</p>${Object.keys(SPIT_FX).map(k=>`<label><input type="checkbox" data-p="fx" value="${k}"${q.fx.includes(k)?' checked':''}> ${SPIT_FX[k].nm} <span class="note">${SPIT_FX[k].d}</span></label>`).join('')}
  ${ARN_SP.filter(s=>lasts||s[0]!=='t').map(([k,n,[a,b],s,f])=>`<label class="sl"><span>${n}</span><input type="range" data-p="${k}" min="${a}" max="${b}" step="${s}" value="${q[k]}"><i data-o="p${k}">${f(q[k])}</i></label>`).join('')}`}
function arenaSpitInput(T,d){const q=d.spit=spitRead(d.spit),k=T.dataset.p;if(k==='fx'){q.fx=Object.keys(SPIT_FX).filter(x=>x===T.value?T.checked:q.fx.includes(x));arenaKeep();arenaDraw();return}q[k]=+T.value;const o=document.querySelector('#arn [data-o="p'+k+'"]');if(o)o.textContent=ARN_SP.find(s=>s[0]===k)[4](q[k]);arenaKeep()}
/* the looks, in the colour it has */
function arenaSpitPics(el){const d=ARN.sel;if(!d)return;for(const c of el.querySelectorAll('canvas[data-sg]')){const g=c.getContext('2d'),q=spitRead(d.spit),sp=protoSprite(d),h=q.c||sp&&Object.values(monRamp(sp.G[0].ramp,monSwap(d.col)))[0][2]||'#7c3a5a',a=spitArt(c.dataset.sg,0,0,['',pmDim(h),h]);g.imageSmoothingEnabled=false;g.clearRect(0,0,48,40);g.drawImage(a,24-a.width*2,20-a.height*2,a.width*4,a.height*4)}}
/* its body as a stack of balls (creatures/balls.js), or the way to make it one */
const ARN_BL=[['d','Size',BALL.D,2,v=>v+' px'],['f','Forward',BALL.F,1,v=>v?(v>0?v+' px forward':-v+' px back'):'in line']],ARN_BB=[['gap','Spacing',BALL.GAP,.05,v=>Math.round(v*100)+'%']];
function arenaBalls(d){const B=d.balls;if(!B)return'<div class="row"><button data-a="balls">Build the body from balls (test)</button></div>';const n=B.b.length,i=ARN.ball=Math.min(ARN.ball||0,n-1),q=B.b[i],sl=(k,t,[a,b],s,v,f)=>`<label class="sl"><span>${t}</span><input type="range" data-b="${k}" min="${a}" max="${b}" step="${s}" value="${v}"><i data-o="b${k}">${f(v)}</i></label>`;
  return`<b class="h">Body of balls</b><p class="note">Stacked from the top down. Pick one to change it. Together it is <span data-o="btall">${(ballsTall(B)/31).toFixed(1)}</span>× Worb's height without its legs.</p>
  <div class="row">${B.b.map((_,j)=>`<button data-a="ball" data-v="${j}" class="${j===i?'on':''}">${n===1?'Ball':j===0?'Top':j===n-1?'Bottom':'Ball '+(j+1)}</button>`).join('')}</div>
  ${ARN_BL.map(([k,t,R,s,f])=>sl(k,t,R,s,q[k],f)).join('')}
  <div class="row"><button data-a="ball+"${n>=BALL.MAX?' disabled':''}>+ Ball below</button><button data-a="ball^"${i?'':' disabled'}>Move up</button><button data-a="ballv"${i<n-1?'':' disabled'}>Move down</button><button data-a="ball-"${n>1?'':' disabled'}>Take it off</button></div>
  ${sl('gap','Spacing',BALL.GAP,.05,B.gap,ARN_BB[0][4])}${sl('w','Face size',BALL.W,1,B.face.w,v=>v+' px')}
  <label class="row"><input type="checkbox" data-b="top"${B.top?' checked':''}> Sprout on its head</label>
  ${Object.keys(d.img).length?'<div class="row"><button data-a="balls-">Back to its drawing</button></div>':''}`}
/* a change to the balls themselves: the face stays on the ball it was on */
function arenaBallClick(A,v,d){const B=d.balls,i=ARN.ball||0;
  if(A==='balls'){const sp=protoSprite(d),m=sp&&sp.G[sp.front].ramp[sp.main],a=arenaSlot0();if(d.view==='side'){d.view='front';if(d.img[a]&&!d.img.S){d.img.S=d.img[a];d.flip.S=d.flip[a];delete d.img[a];delete d.flip[a]}}d.balls=ballsNew(m&&m[2],d.tall);ARN.ball=0;ARN.face=1}
  else if(A==='balls-'){d.tall=B.t;delete d.balls;ARN.face=0}
  else if(A==='ball')ARN.ball=+v;
  else if(A==='ball+'){B.b.splice(i+1,0,{...B.b[i]});if(B.face.i>i)B.face.i++;ARN.ball=i+1}
  else if(A==='ball-'){B.b.splice(i,1);if(B.face.i>i||B.face.i>=B.b.length)B.face.i--;ARN.ball=Math.min(i,B.b.length-1)}
  else if(A==='ball^'||A==='ballv'){const j=A==='ball^'?i-1:i+1,q=B.b[i];if(!B.b[j])return true;B.b[i]=B.b[j];B.b[j]=q;if(B.face.i===i)B.face.i=j;else if(B.face.i===j)B.face.i=i;ARN.ball=j}
  else if(A==='face')ARN.face=1;else return false;
  arenaKeep();arenaDraw();return true}
function arenaBallInput(T,d){const B=d.balls,k=T.dataset.b;if(!B)return;if(k==='top')B.top=T.checked?1:0;else{const v=+T.value,L=ARN_BL.find(q=>q[0]===k);if(L)B.b[ARN.ball][k]=v;else if(k==='w')B.face.w=v;else B[k]=v;const o=document.querySelector('#arn [data-o="b'+k+'"]');if(o)o.textContent=L?L[4](v):k==='w'?v+' px':ARN_BB[0][4](v)}
  const o=document.querySelector('#arn [data-o="btall"]');if(o)o.textContent=(ballsTall(B)/31).toFixed(1);arenaKeep()}
/* its limbs: put a pair on, pick it, then click the picture where it goes (the other one is mirrored) */
function arenaLimbs(d,s0){if(!d.img[s0]&&!d.balls)return'';if(!d.balls)ARN.face=0;const L=d.limbs,fc=ARN.face,two=!!d.balls||d.view!=='side'||!!(d.img.S||d.img.N)/* a creature seen only from the side has no front to place them on */,l=fc?null:L[ARN.limb],sl=(k,n,[a,b])=>`<label class="sl"><span>${n}</span><input type="range" data-l="${k}" min="${a}" max="${b}" step="1" value="${l[k]}"><i data-o="l${k}">${l[k]} px</i></label>`;
  return`<b class="h">Limbs</b><p class="note">${d.balls?'Put legs and arms on it here.':'Draw the body without legs or arms, then put them on here.'} A second pair of legs makes it four-legged.</p><div class="row">${Object.keys(LIMB).map(k=>`<button data-a="limb+" data-v="${k}"${L.length>=LIMB_MAX?' disabled':''}>+ ${LIMB[k].nm}</button>`).join('')}</div>
  ${L.length||d.balls?`<div class="row">${d.balls?`<button data-a="face" class="${fc?'on':''}">Face</button>`:''}${L.map((q,i)=>`<button data-a="limb" data-v="${i}" class="${!fc&&i===ARN.limb?'on':''}">${limbName(L,i)}</button>`).join('')}</div>`:''}
  ${l||d.balls?`<div class="lv"><span>${d.view==='side'?'Side':'Front'}</span>${two?`<span>${d.view==='side'?'Front':'Side, facing right'}</span>`:''}<canvas id="arnL" width="${two?150:300}" height="170"></canvas>${two?'<canvas id="arnM" width="150" height="170"></canvas>':''}</div>`:''}${fc?'<p class="note">Click or drag on either picture to put the face there, on any ball.</p>':''}${l?`<p class="note">Click or drag on ${two?'either picture':'the picture'} to set where this pair joins on. ${limbName(L,ARN.limb)}: ${LIMB[l.k].d}.</p>${sl('len','Length',LIMB[l.k].len)}${sl('thick','Thickness',LIMB_THICK)}<button data-a="limb-">Take this pair off</button>`:''}`}
/* the pictures to place them on, the creature standing still, from the front and from the side: where each pair joins ringed, the picked one bright.
   ARN.pin[canvas]: where the body's middle column and its bottom row are, and the size of a pixel */
function arenaPins(sp){const d=ARN.sel;if(!document.getElementById('arnL')||!sp.limbs.length&&!sp.at)return;const F=sp.G[sp.front],side=sp.front===2;ARN.pin={F};
  for(const[id,v]of[['arnL',sp.front],['arnM',side?0:2]]){const c=document.getElementById(id);if(!c)continue;const g=c.getContext('2d'),B=sp.G[v],a=protoArt(sp,v,1,{base:0,rx:0,ry:0,warm:0,sw:monSwap(d.col)}),mg=(a.width-B.W)/2,u=Math.max(1,Math.min(6,Math.floor(Math.min(c.width/(a.width-mg),(c.height-4)/(a.height-mg+4))))),x0=Math.round(c.width/2-B.W*u/2),y0=Math.max(4,Math.round((c.height-(a.height-mg)*u)/2)),Q=ARN.pin[id]={cx:x0+B.W*u/2,by:y0+(B.H-.5)*u,u};
    g.fillStyle='#0b0d1c';g.fillRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;g.drawImage(a,x0-mg*u,y0-mg*u,a.width*u,a.height*u);
    d.limbs.forEach((l,i)=>{const off=(.5-l.x)*(F.W-2),X=v===sp.front?side?[-off]:[-off,off]:side?[-limbOut(l,F),limbOut(l,F)]:[(l.f||0)*(F.W-2)/2];
      for(const x of X){g.beginPath();g.arc(Q.cx+x*u,Q.by-(1-l.y)*(F.H-2)*u,Math.max(4,u*1.5),0,6.3);g.lineWidth=2;g.strokeStyle=!ARN.face&&i===ARN.limb?'#f2d68a':'#5a6078';g.stroke()}});
    if(sp.at&&ARN.face){/* the ball picked in the list, faintly, and where the face is */const A=sp.at[v],f=d.balls.face,ring=(q,x,z,r,c2)=>{g.beginPath();g.arc(Q.cx+(q[0]+x)*u,Q.by-(q[1]+z)*u,r,0,6.3);g.lineWidth=2;g.strokeStyle=c2;g.stroke()},b=A[ARN.ball],q=A[f.i];if(b)ring(b,0,0,(b[2]+1)*u,'#5a6078');ring(q,q[2]*(v===2?.75:f.x),f.y*q[2],Math.max(5,u*2),'#f2d68a')}}}
/* the face, put on the ball that was clicked, where it was clicked (on the side picture only its ball and height) */
function arenaFace(c,d,x,z){const A=((arenaFlat(d)||{}).at||[])[c.id==='arnL'?0:2];if(!A)return;let i=0,bd=1e9;A.forEach(([bx,bz,r],j)=>{const q=Math.hypot(x-bx,z-bz)/r;if(q<bd){bd=q;i=j}});const[bx,bz,r]=A[i],f=d.balls.face;f.i=i;if(c.id==='arnL')f.x=clamp((x-bx)/r,-.6,.6);f.y=clamp((z-bz)/r,-.7,.7)}
function arenaPin(e){const c=e.target,d=ARN.sel,fc=ARN.face&&d&&d.balls,l=fc||d&&d.limbs[ARN.limb],P0=ARN.pin,Q=P0&&c&&P0[c.id];if(!l||!Q||e.type==='pointermove'&&!(e.buttons&1))return;const b=c.getBoundingClientRect(),F=P0.F,x=((e.clientX-b.left)*c.width/b.width-Q.cx)/Q.u,z=(Q.by-(e.clientY-b.top)*c.height/b.height)/Q.u,side=d.view==='side'&&!d.balls;
  if(fc){arenaFace(c,d,x,z);arenaKeep();arenaPrev();return}
  if(c.id==='arnL'){const q=clamp(.5+x/(F.W-2),0,1);l.x=side?q:Math.min(q,1-q)}else if(side)l.w=clamp(Math.abs(x)/(F.W/2),0,1);else l.f=clamp(x/((F.W-2)/2),-1,1);
  l.y=clamp(1-z/(F.H-2),0,1);arenaKeep();arenaPrev()}
/* a change to the one being made: kept a moment later, and worn at once by any already in the arena */
function arenaKeep(){const d=ARN.sel;clearTimeout(ARN.kT);if(!d.game)ARN.kT=setTimeout(()=>protoSave(d).then(ok=>{if(!ok)arenaMsg("This browser wouldn't keep it: use Save to a file")}),300);for(const e of protos)if(e.def===d){if(e.st==='hold')grabLetGo(e);e.hp=e.max=d.hp;e.z=(PRB[d.beh]||PRB.walk).z||0;e.st='go'}}
function arenaMsg(s){ARN.msg=s;if(ARN.on)arenaDraw();clearTimeout(ARN.mT);if(s)ARN.mT=setTimeout(()=>arenaMsg(''),5000)}
function arenaPick(accept){return new Promise(res=>{const f=document.createElement('input');f.type='file';f.accept=accept;f.onchange=()=>res(f.files[0]||null);f.click()})}
function arenaPic(slot,f){const d=ARN.sel;return protoFile(f).then(u=>{if(!u){arenaMsg("That file isn't a picture the browser can read");return}d.img[slot]=u;delete d.flip[slot];if(d.name==='New monster')d.name=f.name.replace(/\.\w+$/,'').replace(/[-_]+/g,' ').slice(0,40)||d.name;ARN.slot=null;arenaKeep();if(ARN.on)arenaDraw()})}
function arenaSel(d){ARN.sel=d;ARN.mon=null;ARN.col=null;ARN.slot=null;ARN.limb=0;ARN.ball=0;ARN.face=d.balls?1:0;d.limbs=d.limbs||[];ARN.tab='make';ARN.more=false;arenaDraw()}
function arenaClick(e){const b=e.target.closest('[data-a]'),v=b&&b.dataset.v,d=ARN.sel;if(e.target.closest('summary')){ARN.more=!ARN.more;return}if(!b)return;const A=b.dataset.a;
  if(A==='close')arenaOpen(false);else if(A==='tab'){if(v==='fight')arenaDrop();ARN.tab=v;arenaDraw()}else if(A==='n'){ARN.n=+v;arenaDraw()}else if(A==='floor'){arenaFloor(ARN.tex[+v]||null);arenaDraw()}
  else if(A==='add'){arenaAdd(v,ARN.n);arenaDraw()}else if(A==='clear'){arenaClear();ARN.wave=[];arenaDraw()}else if(A==='round'){arenaRound();P.hp=ARN.hp=P.max;arenaOpen(false)}
  else if(A==='new'){const q=protoNew();PRL=PRL||[];PRL.push(q);arenaSel(q)}else if(A==='homun'){const q=JSON.parse(JSON.stringify(HOMUN));q.id=protoNew().id;q.name='My homunculus';PRL=PRL||[];PRL.push(q);arenaSel(q);arenaKeep()}else if(A==='edit')arenaSel(PRL.find(q=>q.id===v));else if(A==='back'){const g=ARN.mon||d&&d.game;arenaDrop();ARN.sel=null;if(g)ARN.tab='fight';arenaDraw()}
  else if(arenaMonClick(A,v,b)){}else if(d&&/^(ball|face)/.test(A)&&arenaBallClick(A,v,d)){}else if(d&&/^sh/.test(A)&&arenaSheetClick(A,d)){}else if(A==='spitg'||A==='spitc'){const q=d.spit=spitRead(d.spit);q[A==='spitg'?'g':'c']=v;arenaKeep();arenaDraw()}
  else if(A==='pic')arenaPick('image/*').then(f=>f&&arenaPic(v,f));
  else if(A==='slot'){if(d.img[v]){delete d.img[v];delete d.flip[v];arenaKeep();arenaDraw()}else arenaPick('image/*').then(f=>f&&arenaPic(v,f))}
  else if(A==='flip'){d.flip[v]=d.flip[v]?0:1;arenaKeep()}
  else if(A==='limb+'){if(d.limbs.length<LIMB_MAX){d.limbs.push(limbNew(v));if(v==='legs'&&d.limbs.filter(l=>l.k==='legs').length>1)limbLegs(d);ARN.limb=d.limbs.length-1;ARN.face=0;arenaKeep();arenaDraw()}}else if(A==='limb'){ARN.limb=+v;ARN.face=0;arenaDraw()}else if(A==='limb-'){const k=d.limbs.splice(ARN.limb,1)[0].k;if(k==='legs'&&limbHas(d,k))limbLegs(d);ARN.limb=0;arenaKeep();arenaDraw()}
  else if(A==='try'){arenaClear();ARN.wave=[];P.hp=ARN.hp=P.max;arenaAdd('@'+d.id,ARN.n);arenaOpen(false)}
  else if(A==='dup'){const q=JSON.parse(JSON.stringify(d));q.id=protoNew().id;q.name=(d.name+' copy').slice(0,40);PRL.push(q);arenaSel(q);arenaKeep()}
  else if(A==='del'){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Really delete?';setTimeout(()=>{delete b.dataset.arm;b.textContent='Delete'},3000);return}clearTimeout(ARN.kT);protos=protos.filter(q=>q.def.id!==d.id);ARN.wave=ARN.wave.filter(w=>w[0]!=='@'+d.id);ARN.sel=null;protoDel(d.id).then(arenaDraw)}
  else if(A==='file')edSaveFile((d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')||'monster')+'.monster.json',JSON.stringify(d));
  else if(A==='load')arenaPick('.json,application/json').then(f=>f&&f.text()).then(s=>{if(!s)return;let q=null;try{q=arenaRead(JSON.parse(s))}catch(err){}if(!q){arenaMsg("That isn't a saved monster");return}PRL=PRL||[];PRL.push(q);arenaSel(q);arenaKeep()})}
/* a monster's file read back in: only what a monster has, each in its range */
function arenaRead(o){if(!o||typeof o!=='object')return null;o={...o,img:o.img||{}};const q=protoNew();q.name=String(o.name||q.name).slice(0,40);q.view=o.view==='side'?'side':'front';if(PRB[o.beh])q.beh=o.beh;for(const[k,,a,b]of ARN_SL)if(isFinite(+o[k]))q[k]=clamp(+o[k],a,b);for(const k of PR_ROWS){const u=o.img[k];if(typeof u==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(u)){q.img[k]=u;if(o.flip&&o.flip[k])q.flip[k]=1}}q.limbs=limbRead(o.limbs);{const B=ballsRead(o.balls);if(B)q.balls=B}if(o.spit)q.spit=spitRead(o.spit);{const s=mshTake(o.sheet);if(s)q.sheet=s}q.pack=o.pack==='rush'?'rush':'round';q.col=monCol(o.col);return Object.keys(q.img).length||q.balls||q.sheet?q:null}
function arenaInput(e){const T=e.target,d=ARN.sel;if(T.dataset.c==='shade'){shadeBlack(T.checked);return}if(T.dataset.c){ARN[T.dataset.c]=T.checked;return}if(ARN.mon){arenaMonInput(T);return}if(!d)return;
  if(T.dataset.b){arenaBallInput(T,d);return}if(T.dataset.p){arenaSpitInput(T,d);return}
  if(T.dataset.l){const l=d.limbs[ARN.limb];if(l){l[T.dataset.l]=+T.value;const o=document.querySelector('#arn [data-o="l'+T.dataset.l+'"]');if(o)o.textContent=T.value+' px';arenaKeep()}return}
  if(T.dataset.s){const S=ARN_SL.find(q=>q[0]===T.dataset.s);d[S[0]]=+T.value;const o=document.querySelector('#arn [data-o="'+S[0]+'"]');if(o)o.textContent=S[5](d[S[0]]);arenaKeep()}
  else if(T.dataset.f==='name'){d.name=T.value;arenaKeep()}else if(T.dataset.f==='beh'){d.beh=T.value;arenaKeep();arenaDraw()}
  else if(T.dataset.f==='pack'){d.pack=T.value;arenaKeep()}
  else if(T.dataset.f==='view'){const a=arenaSlot0();d.view=T.value;const b=arenaSlot0();if(d.img[a]&&!d.img[b]){d.img[b]=d.img[a];d.flip[b]=d.flip[a];delete d.img[a];delete d.flip[a]}arenaKeep();arenaDraw()}}
// ---- its floor: the hall's own stone, or a ground texture from the map editor: the built-in ones and every picture put into any of his maps
const arenaTexKey=T=>T.bi||(T.img||[]).join();
function arenaTexs(){const L=Object.keys(PMG_BI).map(b=>({bi:b,name:PMG_BI[b].name}));ARN.tex=L;return Promise.all([edsAll().catch(()=>[]),edsGet('meta','arenafloor').catch(()=>null)]).then(([M,cur])=>{const has=new Set(L.map(arenaTexKey));
  for(const d of M)for(const T of d&&d.paint&&d.paint.assets&&d.paint.assets.tex||[]){const k=arenaTexKey(T);if(!k||T.bi&&!PMG_BI[T.bi]||has.has(k))continue;has.add(k);L.push({name:T.name||'texture',img:T.img,flip:T.flip})}
  const w=[...L.flatMap(T=>T.img||[])].filter(u=>!pmImg(u)).map(u=>new Promise(r=>{PMG_IMG[u].addEventListener('load',r);PMG_IMG[u].addEventListener('error',r)}));if(cur)L1AR.tex=L.find(T=>arenaTexKey(T)===cur)||null;
  FLC.c=null;return Promise.all(w)}).then(()=>{FLC.c=null;if(ARN.on)arenaDraw()})}
function arenaFloor(T){L1AR.tex=T;FLC.c=null;edsPut('meta','arenafloor',T?arenaTexKey(T):null).catch(()=>{})}
function arenaFloors(){const c=L1AR.tex;return`<b class="h">Floor</b><div class="fl"><button data-a="floor" data-v="-1" class="${c?'':'on'}">Castle stone</button>${ARN.tex.map((T,i)=>`<button data-a="floor" data-v="${i}" class="${c&&arenaTexKey(c)===arenaTexKey(T)?'on':''}"><canvas data-fl="${i}" width="48" height="48"></canvas>${edEsc(T.name)}</button>`).join('')}</div>`}
// ---- changing a creature that is already made (src/creatures/monster-edits.js): a copy is changed here, and only a save changes the game
/* a changed copy not saved leaves the panel, but stays what it is for the round it is in */
function arenaDrop(){const q=ARN.mon||ARN.sel&&ARN.sel.game&&ARN.sel;if(q)ARN.old[q.id]=q;ARN.mon=null;if(ARN.sel&&ARN.sel.game)ARN.sel=null;ARN.col=null}
function arenaEdit(id){ARN.col=null;const n='d'+Date.now().toString(36);
  if(id[0]==='@'){arenaSel(PRL.find(q=>q.id===id.slice(1)));return}
  if(id==='homun'){arenaSel({...JSON.parse(JSON.stringify(HOMUN)),id:n,game:1});return}
  const v=id[0]==='~'&&MON.vars.find(q=>q.id===id.slice(1)),b=v?v.base:id;ARN.sel=null;ARN.mon={...JSON.parse(JSON.stringify(v||MON.edits[b]||monOwn(b))),id:n,base:b,name:v?v.name:ARN_HOW[b][1],of:v?v.id:null};ARN.tab='make';arenaDraw()}
/* its sliders: life runs to six times its own */
const ARN_ML=d=>{const B=monOwn(d.base),s=B.hp<10?.5:1;return[['hp','Life',s,Math.max(20,Math.ceil(Math.max(B.hp*6,d.hp))),s,v=>v+(v===B.hp?' (its own)':'')],...(B.dmg?[['dmg','Damage',0,8,.5,v=>v?v+' of '+P.max:'none']]:[]),['sp','Speed',...MON_SP,.1,v=>v===1?'its own':v+'\u00d7']]};
function arenaMon(){const d=ARN.mon,K=MONK[d.base];return`<div class="row"><button data-a="back">\u2039 All</button><input type="text" data-f="name" aria-label="Name" value="${edEsc(d.name)}" maxlength="40" class="grow" style="min-width:0"></div>
  ${K.ramp?'<canvas id="arnC" width="300" height="130"></canvas>':''}
  ${K.ramp?arenaCols(d.col,monCols([K.ramp()])):'<p class="note">The small bugs are drawn black, so they have no colors to swap.</p>'}
  ${ARN_ML(d).map(([k,n,a,b,s,f])=>`<label class="sl"><span>${n}</span><input type="range" data-s="${k}" min="${a}" max="${b}" step="${s}" value="${d[k]}"><i data-o="${k}">${f(d[k])}</i></label>`).join('')}
  ${arenaSaves(d.of)}`}
const arenaSaves=v=>`<div class="row"><button data-a="mtry" class="go">Fight it</button><button data-a="msave" class="go">${v?'Save':'Save to the game'}</button><button data-a="mvar">Save as a variant</button><button data-a="${v?'mdel':'mown'}">${v?'Delete':'Back to original'}</button></div><p class="note">${v?'A variant is its own monster: fight it here, or put it in a nest in the map editor.':'Save to the game changes this monster on every map. A variant is a new monster beside it, and leaves this one alone. A new name is used for a variant.'}</p>`;
/* its colours, each worn as it is or as another of the game's own: pick one, then what it becomes */
function arenaColsOf(d){const sp=protoSprite(d);return sp?monCols(sp.sheet?[d.sheet.R]:[...sp.G.map(g=>g.ramp),...(sp.arm?[{z:LIMB_CLAW}]:[])]):[]}
function arenaCols(col,L){if(!L.length)return'';const c=col||{},s=ARN.col;return`<b class="h">Colors</b><p class="note">Pick a color it has, then the one to change it to.</p><div class="sw">${L.map(h=>`<button data-a="mcol" data-v="${h}" class="${h===s?'on':''}" style="background:${c[h]||h}" aria-label="Its color ${c[h]||h}"></button>`).join('')}</div>
  ${L.includes(s)?`<p class="note">Change it to:</p><div class="sw">${MON_PAL.map(p=>`<button data-a="mcol2" data-v="${p}" class="${(c[s]||s)===p?'on':''}" style="background:${p}" aria-label="Change to ${p===MON_BLACK?'black':p}"></button>`).join('')}</div><button data-a="mcol0">Back to its own color</button>`:''}`}
function arenaMonPrev(){const c=document.getElementById('arnC'),d=ARN.mon;if(!c||!d)return;const g=c.getContext('2d'),T=performance.now(),f=[0,1,2,3,4,-3,-2,-1][Math.floor(T/900)%8],u=2,[a,ax,ay,flip]=MONK[d.base].pic(Math.abs(f),f<0,Math.floor(T/150)&3,{base:0,rx:0,ry:0,warm:0,sw:monSwap(d.col)});
  g.fillStyle='#0b0d1c';g.fillRect(0,0,c.width,c.height);gearWorb(g,48,122,u);g.imageSmoothingEnabled=false;g.save();g.translate(195,0);if(flip)g.scale(-1,1);g.drawImage(a,-ax*u,122-ay*u,a.width*u,a.height*u);g.restore()}
function arenaMonInput(T){const d=ARN.mon;if(T.dataset.f==='name'){d.name=T.value;return}const S=ARN_ML(d).find(q=>q[0]===T.dataset.s);if(!S)return;d[S[0]]=+T.value;const o=document.querySelector('#arn [data-o="'+S[0]+'"]');if(o)o.textContent=S[5](d[S[0]])}
/* a name no other has: the one typed, or the next number after it */
function arenaNew(n){const has=new Set([...(PRL||[]),...MON.vars].map(q=>q.name).concat(Object.values(ARN_HOW).map(k=>k[1]),'Homunculus'));n=(n||'').trim().slice(0,36)||'Variant';if(!has.has(n))return n;n=n.replace(/ \d+$/,'');let i=2;while(has.has(n+' '+i))i++;return n+' '+i}
const arenaSaved=(p,s)=>p.then(ok=>arenaMsg(ok?s:"This browser wouldn't keep it"));
function arenaMonClick(A,v,b){const m=ARN.mon,q=m||ARN.sel;
  if(A==='mon'){arenaEdit(v);return true}if(!q)return false;
  if(A==='mcol'){ARN.col=ARN.col===v?null:v;arenaDraw();return true}
  if(A==='mcol2'||A==='mcol0'){const c=q.col||(q.col={});if(A==='mcol0'||v===ARN.col)delete c[ARN.col];else c[ARN.col]=v;if(!m)arenaKeep();arenaDraw();return true}
  if(A==='mtry'){arenaClear();ARN.wave=[];P.hp=ARN.hp=P.max;arenaAdd((m?'~':'@')+q.id,ARN.n);arenaOpen(false);return true}
  if(A==='mown'){if(m){ARN.mon={...m,...monOwn(m.base)};delete MON.edits[m.base]}else{for(const k of HOMUN_ED)q[k]=JSON.parse(JSON.stringify(HOMUN0[k]??null));delete MON.edits.homun;monHomun(null);arenaKeep()}arenaSaved(monSave(),'Back to the original, on every map');return true}
  if(A==='msave'){if(!m){const e={};for(const k of HOMUN_ED)e[k]=q[k];MON.edits.homun=JSON.parse(JSON.stringify(e));monHomun(MON.edits.homun)}
    else if(m.of){const i=MON.vars.findIndex(x=>x.id===m.of);if(i>=0)MON.vars[i]=monReadVar({...m,id:m.of})}else MON.edits[m.base]=monRead(m,m.base);
    arenaSaved(monSave(),m&&m.of?'Saved':'Saved: this is what it is now, on every map');return true}
  if(A==='mvar'){const n=arenaNew(q.name);if(m){const id='v'+Date.now().toString(36);MON.vars.push(monReadVar({...m,id,name:n}));arenaSaved(monSave(),'Saved as '+n);arenaEdit('~'+id)}
    else{const d=JSON.parse(JSON.stringify(q));delete d.game;d.id=protoNew().id;d.name=n;PRL=PRL||[];PRL.push(d);arenaSel(d);arenaSaved(protoSave(d),'Saved as '+n)}return true}
  if(A==='mdel'&&m){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Really delete?';setTimeout(()=>{delete b.dataset.arm;b.textContent='Delete'},3000);return true}
    MON.vars=MON.vars.filter(x=>x.id!==m.of);ARN.wave=ARN.wave.filter(w=>w[0]!=='~'+m.of&&w[0]!=='~'+m.id);ARN.mon=null;ARN.tab='fight';arenaSaved(monSave(),'Deleted');return true}
  return false}
monLoad();
