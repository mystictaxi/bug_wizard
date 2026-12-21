// MAP EDITOR (title button "Map editor", or #editor): paint a forest's areas on the tile grid, draw its trails and streams, set where you start,
// and play it straight away. The map is a level file (levels/README.md, its "paint" block read by src/outdoors/painted.js), so an exported
// map drops into levels/ as it is. Kept in this browser (localStorage) as you work; Export gives the file.
//   paint   1 woods  2 clearing  3 pond   E erase: a tree, rock or line under the pointer goes; ground goes back to the wood's wall       lines   T trail  S stream (click points, double-click or Enter ends, Esc drops it)
//   pieces  V select (drag moves, Delete removes, L changes its look)  G tree  B rock: the trees and rocks the fill laid, editable
//   marks   X start  C camp       brush   [ ] size, Shift+drag a rectangle       view   wheel zoom, right/middle drag or Space+drag to pan
//   Tab     real view: the game's own drawing of the map (top-down, his torch reaching the whole view; he stands mid-view), the tools on top; Tilt beside it looks at it tilted (look only)
//   Ctrl+Z / Ctrl+Y undo, redo     P play (Shift+P from the cursor), Esc in the game comes back here
const ED_KEY='bw_editor_map',ED_SIZES=[['Small',48,48],['Medium',64,96],['Long',72,180]],ED_BR=[1,2,3,5,8,12];
const ED_COL={0:'#0b0c0a',1:'#2d5a2a',2:'#7a9a48',3:'#2f5f9a'},ED_LINE={trail:'#c9a46a',stream:'#b8cc48'};
const ED_TOOLS=[['select','Select','V'],['tree','Tree','G'],['rock','Rock','B'],['woods','Woods','1'],['clearing','Clearing','2'],['pond','Pond','3'],['erase','Erase','E'],['trail','Trail','T'],['stream','Stream','S'],['start','Start','X'],['camp','Camp','C']];
window.EDV={on:0,z:2,tilt:0};/* the real view (read by resize and the main loop: the game draws, nothing moves) */
const ED={real:0,fill:null,sel:null,fillT:0,on:false,doc:null,Z:null,tool:'woods',br:2,zoom:6,ox:0,oy:0,undo:[],redo:[],line:null,drag:null,hover:null,play:false,dirty:0};
function edNew(w,h,name){const W0=w+2*PM_M,H0=h+2*PM_M,Z=new Uint8Array(W0*H0);
  for(let y=PM_M+2;y<PM_M+h-2;y++)for(let x=PM_M+2;x<PM_M+w-2;x++)Z[x+y*W0]=1;/* starts as one wood with a margin of wall: paint into it */
  return{_notes:['a painted forest made in the map editor (src/editor/editor.js); its areas and lines are in "paint" (src/outdoors/painted.js)'],name:name||'New forest',
    W:W0,H:H0,start:[W0/2,PM_M+h-5.5],supply:[W0/2-4,PM_M+h-5.5],
    regions:[{id:'forest',name:'Forest',kind:'room',grade:'outer',role:'forest',wing:'forest',rot:0,out:1,floor:'turf',rects:[[PM_M,PM_M,w,h]]}],
    ground:[],doors:[],stairs:[],drop:[],piles:[],grand:{plat:[],ledge:[],up:[],side:[],front:[],mass:[],banister:[],wells:[],drop:0,foot:0},
    paint:{v:1,seed:1+Math.floor(Math.random()*99999),z:pmEncode(Z),lines:[]}}}
function edLoad(doc){ED.fill=null;ED.sel=null;if(!doc||!doc.W||!doc.H||!doc.paint)throw new Error('not an editor map');ED.doc=doc;ED.Z=pmDecode(doc.paint.z,doc.W*doc.H);doc.paint.lines=doc.paint.lines||[];ED.undo=[];ED.redo=[];ED.line=null;edFit();edDraw()}
function edSave(){const d=ED.doc;d.paint.z=pmEncode(ED.Z);try{localStorage.setItem(ED_KEY,JSON.stringify(d))}catch(e){}}
function edSnap(){return{z:ED.Z.slice(),lines:JSON.stringify({l:ED.doc.paint.lines,e:ED.doc.paint.edits||null}),start:ED.doc.start.slice(),supply:ED.doc.supply.slice()}}
function edPush(){ED.undo.push(edSnap());if(ED.undo.length>80)ED.undo.shift();ED.redo=[]}
function edRestore(s){ED.Z=s.z;const q=JSON.parse(s.lines);ED.doc.paint.lines=q.l;if(q.e)ED.doc.paint.edits=q.e;else delete ED.doc.paint.edits;ED.sel=null;ED.doc.start=s.start;ED.doc.supply=s.supply;edChanged()}
function edUndo(r){const A=r?ED.redo:ED.undo,B=r?ED.undo:ED.redo;if(!A.length)return;B.push(edSnap());edRestore(A.pop())}
function edChanged(pc){clearTimeout(ED.dirty);ED.dirty=setTimeout(edSave,300);if(pc)return edDraw();/* a piece edit: the fill stands, the edit is drawn as it is */if(ED.fill)ED.fill.old=1;clearTimeout(ED.fillT);ED.fillT=setTimeout(()=>{if(ED.on&&!ED.drag)edFill()},450);edDraw()}
// ---- the fill: the game lays the map out (the same code as Play, same seed) and the editor draws what it laid
function edFill(){if(!ED.doc)return;edSave();const d=JSON.parse(JSON.stringify(ED.doc)),ps=ED.sel;
  for(const f of['APFORCE','CYFORCE','FORESTFORCE','CRAGFORCE','ROADFORCE','UPGFORCE','CRYPTFORCE','SWARMFORCE','BOSSFORCE','TURTFORCE','TWRFORCE','MAZESTART'])window[f]=0;
  window.EDMAP=levelIn(d);window.L1FORCE=1;window.EXPLOREFORCE=1;window.BOTWATCH=false;MODE='flame';mapSeed=d.paint.seed||1;
  try{if(EDV.on){const c=[camX,camY];start();camX=c[0];camY=c[1];P.x=camX;P.y=camY/* he stands mid-view: his torch lights it (EDV widens its reach) and he shows the scale */}else reset();const G=gard,wi=2+FLOORK.indexOf('water'),mi=2+FLOORK.indexOf('mud'),T=new Uint8Array(N);
    for(let k=0;k<N;k++)T[k]=G.creep&&G.creep[k]?1:G.wet&&G.wet[k]||flOv[k]===wi?2:G.path[k]?3:flOv[k]===mi?4:0;
    const RK=PM_ROCKS();ED.fill={W,H,T,trees:G.trees.map(t=>({k:'t',x:t.x,y:t.y,v:pmTreeLook(G,t),add:t.pmAdd})),rocks:G.rocks.map(R=>({k:'r',x:R.x,y:R.y,w:R.w,d:R.d,v:Math.max(0,RK.findIndex(r=>r[3]===R.sd)),add:R.pmAdd})),skel:(G.skel||[]).map(b=>[b.x,b.y])}}
  catch(e){console.error(e);edMsg('The fill failed: '+e.message);ED.fill=null}finally{window.EDMAP=null;ED.fill&&(ED.fill.img=null)}ED.sel=ps&&edPieces().find(q=>q.k===ps.k&&q.x===ps.x&&q.y===ps.y)||null;edDraw()}
function edPieces(){return ED.fill?[...ED.fill.trees,...ED.fill.rocks]:[]}
function edHit(fx,fy){let best=null,bd=9;for(const p of edPieces()){let d;if(p.k==='t'){const dt=Math.hypot(fx-(p.x+.5),fy-(p.y+.3)),dc=Math.hypot(fx-(p.x+.5),fy-(p.y-1.6))-1.6;d=Math.min(dt,Math.max(.6,dc+.6))}else d=fx>=p.x-.2&&fx<=p.x+p.w+.2&&fy>=p.y-.6&&fy<=p.y+p.d+.2?.3:9;if(d<1.1&&d<bd){bd=d;best=p}}return best}
function edEdits(){const P=ED.doc.paint;return P.edits||(P.edits={del:[],add:[]})}
// a piece the fill laid becomes a hand-placed one (its own entry in add), so it can be moved or given another look
function edOwn(p){const E=edEdits();if(p.add!=null)return E.add[p.add];E.del.push([p.k,p.x,p.y]);const A={k:p.k,x:p.x,y:p.y,v:p.v||0};E.add.push(A);p.add=E.add.length-1;return A}
function edDelete(p){const E=edEdits();if(p.add!=null){E.add.splice(p.add,1);for(const q of edPieces())if(q.add>p.add)q.add--}else E.del.push([p.k,p.x,p.y]);const L=p.k==='t'?ED.fill.trees:ED.fill.rocks;L.splice(L.indexOf(p),1)}
// ---- the screen
function edUI(){if(document.getElementById('ed'))return;const st=document.createElement('style');st.textContent=`
  #ed{position:fixed;inset:0;z-index:50;background:#101114;display:flex;flex-direction:column;font:13px/1.3 Inter,system-ui,sans-serif;color:#d8dae2}
  #ed[hidden]{display:none}#edBar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:6px 8px;background:#1a1c22;border-bottom:1px solid #2a2d38}
  #ed button,#ed select,#ed input{background:#262a35;color:#e4e6ee;border:1px solid #3a3f50;border-radius:5px;padding:5px 9px;font:inherit}
  #ed button:hover{background:#30354a}#ed button.on{background:#c9a14a;color:#1a1208;border-color:#c9a14a;font-weight:700}#ed button i{font-style:normal;opacity:.55;margin-left:4px;font-size:11px}
  #ed .sep{width:1px;height:24px;background:#3a3f50;margin:0 4px}#ed input#edName{width:150px}#edWrap{flex:1;position:relative;overflow:hidden}#edC{position:absolute;left:0;top:0;width:100%;height:100%;cursor:crosshair}
  #edHelp{padding:4px 8px;background:#1a1c22;border-top:1px solid #2a2d38;color:#8b90a4;font-size:12px;display:flex;gap:14px;flex-wrap:wrap}#edMsg{color:#e8c870}
  #edBox{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#1a1c22;border:1px solid #3a3f50;border-radius:8px;padding:12px;width:min(560px,92vw);display:flex;flex-direction:column;gap:8px}
  #edBox textarea{height:220px;background:#0f1014;color:#cfd3e0;border:1px solid #3a3f50;border-radius:5px;font:11px/1.3 monospace}#edBox[hidden]{display:none}#edBox .row{display:flex;gap:6px;justify-content:flex-end}
  #ed.real{background:transparent;pointer-events:none}#ed.real>*{pointer-events:auto}#ed.real #edWrap{pointer-events:none;background:transparent}#ed.real #edC{position:fixed;pointer-events:auto}#ed.real #edBox{pointer-events:auto}#ed #edTilt{display:none}#ed.real #edTilt{display:inline-block}`;
  document.head.appendChild(st);const d=document.createElement('div');d.id='ed';d.hidden=true;
  d.innerHTML=`<div id="edBar"><input id="edName" title="Map name"><span class="sep"></span>${ED_TOOLS.map(([k,n,h])=>`<button data-t="${k}">${n}<i>${h}</i></button>`).join('')}<span class="sep"></span>
    <button data-b="-1" title="Smaller brush">−</button><span id="edBr"></span><button data-b="1" title="Bigger brush">+</button><span class="sep"></span>
    <button id="edDel" title="Remove the selected tree or rock (Delete)">Remove</button><button id="edUndo" title="Undo (Ctrl+Z)">Undo</button><button id="edRedo" title="Redo (Ctrl+Y)">Redo</button><span class="sep"></span>
    <button id="edReal" title="The game's own graphics (Tab)">Real view<i>Tab</i></button><button id="edTilt" title="Look at it tilted (look only)">Tilt</button><span class="sep"></span><button id="edPlay" class="on" title="Play (P)">▶ Play<i>P</i></button><button id="edSeed" title="Fill it again a different way">New fill</button><span class="sep"></span>
    <select id="edSize">${ED_SIZES.map(([n,w,h],i)=>`<option value="${i}"${i===1?" selected":""}>${n} ${w}×${h}</option>`).join('')}</select><button id="edNewB">New</button>
    <button id="edExp">Export</button><button id="edImp">Import</button><button id="edClose">Close</button></div>
    <div id="edWrap"><canvas id="edC"></canvas><div id="edBox" hidden><b id="edBoxT"></b><textarea id="edTxt" spellcheck="false"></textarea><div class="row"><button id="edFile">Open a file…</button><button id="edDl">Download</button><button id="edCopy">Copy</button><button id="edOk">Load it</button><button id="edCan">Close</button></div></div></div>
    <div id="edHelp"><span>Left drag paint · Shift+drag a rectangle · wheel zoom · right drag pan</span><span>Lines: click points, double-click ends</span><span>Erase: click a tree, rock or line to remove it; drag over ground to clear it back to the wood's wall</span><span>Select: drag a tree or rock · Delete removes it · L changes its look</span><span id="edMsg"></span><span id="edPos"></span></div>`;
  document.body.appendChild(d);const $=id=>document.getElementById(id),cv=$('edC');
  $('edBar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t)edTool(b.dataset.t);else if(b.dataset.b)edBrush(+b.dataset.b);else if(b.id==='edDel'){if(ED.sel){edPush();edDelete(ED.sel);ED.sel=null;edChanged(1)}else edMsg('Select a tree or rock first (V), or use Erase (E)')}else if(b.id==='edUndo')edUndo();else if(b.id==='edRedo')edUndo(1);
    else if(b.id==='edPlay')edPlay();else if(b.id==='edReal')edReal(!EDV.on);else if(b.id==='edTilt')edTiltPeek();else if(b.id==='edSeed'){edPush();ED.doc.paint.seed=1+Math.floor(Math.random()*99999);edChanged();edMsg('New fill: the next Play lays it out a different way')}
    else if(b.id==='edNewB'){const[n,w,h]=ED_SIZES[+$('edSize').value];if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Replace this map?';clearTimeout(b.tm);b.tm=setTimeout(()=>{delete b.dataset.arm;b.textContent='New'},3000);return}/* a second click within 3 s: no popups (the artifact viewer blocks them) */delete b.dataset.arm;b.textContent='New';edLoad(edNew(w,h));edSave();edMsg(n+' map started')}
    else if(b.id==='edExp')edBox('exp');else if(b.id==='edImp')edBox('imp');else if(b.id==='edClose')edClose()});
  $('edName').addEventListener('input',e=>{ED.doc.name=e.target.value;edChanged()});
  $('edBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='edCan')$('edBox').hidden=true;else if(b.id==='edCopy'){$('edTxt').select();try{navigator.clipboard.writeText($('edTxt').value)}catch(_){document.execCommand('copy')}edMsg('Copied')}
    else if(b.id==='edDl'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('edTxt').value],{type:'application/json'}));a.download=edFileName();a.click()}
    else if(b.id==='edOk'){try{edPush();const u=ED.undo;edLoad(JSON.parse($('edTxt').value));ED.undo=u;edSave();$('edBox').hidden=true;edMsg('Map loaded')}catch(err){edMsg('That is not an editor map: '+err.message)}}
    else if(b.id==='edFile'){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=()=>{const r=new FileReader();r.onload=()=>{$('edTxt').value=r.result};if(f.files[0])r.readAsText(f.files[0])};f.click()}});
  cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('pointerdown',edDown);addEventListener('pointermove',edMove);addEventListener('pointerup',edUp);
  cv.addEventListener('dblclick',()=>edLineEnd());cv.addEventListener('wheel',e=>{e.preventDefault();if(EDV.on){const z=Math.max(1,Math.min(4,EDV.z+(e.deltaY<0?1:-1)));if(z!==EDV.z){EDV.z=z;resize();edDraw()}return}const[x,y]=edTile(e,1),z=Math.max(2,Math.min(40,ED.zoom*(e.deltaY<0?1.2:1/1.2)));const r=cv.getBoundingClientRect();ED.ox=e.clientX-r.left-x*z;ED.oy=e.clientY-r.top-y*z;ED.zoom=z;edDraw()},{passive:false});
  addEventListener('resize',()=>{if(ED.on)edDraw()});addEventListener('keydown',edKey,true)}
function edFileName(){return(ED.doc.name||'forest').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.json'}
function edBox(m){const $=id=>document.getElementById(id);edSave();$('edBox').hidden=false;$('edBoxT').textContent=m==='exp'?'Export: send me this file (Download), or Copy it and paste it':'Import: open a map file or paste one here';
  $('edTxt').value=m==='exp'?JSON.stringify(ED.doc,null,1):'';$('edOk').hidden=m==='exp';$('edFile').hidden=m==='exp';$('edDl').hidden=m!=='exp'||window.top!==window;$('edCopy').hidden=m!=='exp'}
function edMsg(t){const m=document.getElementById('edMsg');if(m){m.textContent=t;clearTimeout(edMsg.t);edMsg.t=setTimeout(()=>m.textContent='',4000)}}
function edTool(t){if(ED.line&&t!==ED.tool)edLineEnd();ED.tool=t;edDraw()}
function edBrush(d){const i=Math.max(0,Math.min(ED_BR.length-1,ED_BR.indexOf(ED.br)+d));ED.br=ED_BR[i];edDraw()}
function edFit(){const cv=document.getElementById('edC');if(!cv)return;const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight-80,d=ED.doc;ED.zoom=Math.max(2,Math.min(24,Math.min(w/d.W,h/d.H)*.95));ED.ox=(w-d.W*ED.zoom)/2;ED.oy=(h-d.H*ED.zoom)/2}
// screen -> tile (f: keep the fraction)
function edTile(e,f){const cv=document.getElementById('edC'),r=cv.getBoundingClientRect(),x=(e.clientX-r.left-ED.ox)/ED.zoom,y=(e.clientY-r.top-ED.oy)/ED.zoom;return f?[x,y]:[Math.floor(x),Math.floor(y)]}
function edInside(x,y){const d=ED.doc;return x>=PM_M&&y>=PM_M&&x<d.W-PM_M&&y<d.H-PM_M}
const edZv=t=>({woods:1,clearing:2,pond:3,erase:0})[t];
function edPaintAt(x,y){const R=ED.br/2,n=Math.ceil(R),v=edZv(ED.tool),W0=ED.doc.W;for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++){if(ED.br>1?a*a+b*b>R*R:a||b)continue;const xx=x+a,yy=y+b;if(edInside(xx,yy))ED.Z[xx+yy*W0]=v}}/* a round brush ED.br tiles across */
function edStamp(x0,y0,x1,y1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++)edPaintAt(Math.round(x0+(x1-x0)*i/(n||1)),Math.round(y0+(y1-y0)*i/(n||1)))}
// a line's next point: on the tile centres, the segment straight or at 45 degrees (the player's 8 facings)
function edSnap8(p,x,y){x=Math.floor(x)+.5;y=Math.floor(y)+.5;if(!p)return[x,y];const dx=x-p[0],dy=y-p[1],ax=Math.abs(dx),ay=Math.abs(dy);if(ax>2*ay)return[x,p[1]];if(ay>2*ax)return[p[0],y];const m=Math.round((ax+ay)/2);return[p[0]+Math.sign(dx)*m,p[1]+Math.sign(dy)*m]}
function edLineEnd(){const L=ED.line;ED.line=null;if(L&&L.p.length>=2){edPush();ED.doc.paint.lines.push(L);edChanged()}else edDraw()}
function edNearLine(x,y){let best=-1,bd=1.2;ED.doc.paint.lines.forEach((L,i)=>{for(const[px,py]of pmSamples(L.p)){const d=Math.hypot(px-x,py-y);if(d<bd){bd=d;best=i}}});return best}
function edDown(e){const cv=document.getElementById('edC');cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);const[fx,fy]=edTile(e,1),x=Math.floor(fx),y=Math.floor(fy);
  if(e.button===1||e.button===2||ED.space){ED.drag={pan:1,sx:e.clientX,sy:e.clientY,ox:ED.ox,oy:ED.oy,cx:camX,cy:camY};return}
  if(EDV.on&&EDV.tilt){edMsg('Tilt is for looking: pan with the right button, or press Tilt again to edit');return}
  const t=ED.tool;if(t==='select'){const p=edHit(fx,fy);ED.sel=p;if(p)ED.drag={piece:p,dx:fx-p.x,dy:fy-p.y};edDraw();return}
  if(t==='tree'||t==='rock'){if(!edInside(x,y))return;edPush();const E=edEdits(),RK=PM_ROCKS(),k=t==='tree'?'t':'r',v=Math.floor(Math.random()*(k==='t'?5:RK.length)),A={k,x,y,v};E.add.push(A);
    if(ED.fill){const p={...A,add:E.add.length-1};if(k==='r'){p.w=RK[v][1];p.d=RK[v][2];ED.fill.rocks.push(p)}else ED.fill.trees.push(p);ED.sel=p}edChanged(1);return}
  if(t==='trail'||t==='stream'){if(!edInside(x,y))return;if(!ED.line)ED.line={k:t,p:[]};const L=ED.line,q=edSnap8(L.p[L.p.length-1],fx,fy);const last=L.p[L.p.length-1];if(!last||last[0]!==q[0]||last[1]!==q[1])L.p.push(q);edDraw();return}
  if(t==='start'||t==='camp'){if(!edInside(x,y))return;edPush();ED.doc[t==='start'?'start':'supply']=[x+.5,y+.5];ED.drag={mark:t};edChanged();return}
  if(t==='erase'&&!e.shiftKey){const p=edHit(fx,fy);if(p){edPush();edDelete(p);if(ED.sel===p)ED.sel=null;edChanged(1);ED.drag={erase:1};return}const li=edNearLine(fx,fy);if(li>=0){edPush();ED.doc.paint.lines.splice(li,1);edChanged();return}}
  edPush();if(e.shiftKey){ED.drag={rect:1,x0:x,y0:y,x1:x,y1:y};edDraw();return}ED.drag={paint:1,lx:x,ly:y};edPaintAt(x,y);edDraw()}
function edMove(e){if(!ED.on)return;const[fx,fy]=edTile(e,1),x=Math.floor(fx),y=Math.floor(fy);ED.hover=[fx,fy];const pos=document.getElementById('edPos');if(pos)pos.textContent=edInside(x,y)?`tile ${x-PM_M}, ${y-PM_M}`:'';
  const D=ED.drag;if(!D){if(ED.line||ED.tool)edDraw();return}if(D.pan){if(EDV.on){camX=D.cx-(e.clientX-D.sx)/TS;camY=D.cy-(e.clientY-D.sy)/TS;P.x=camX;P.y=camY}else{ED.ox=D.ox+e.clientX-D.sx;ED.oy=D.oy+e.clientY-D.sy}edDraw();return}
  if(D.piece){const p=D.piece,nx=Math.round(fx-D.dx),ny=Math.round(fy-D.dy);if((nx!==p.x||ny!==p.y)&&edInside(nx,ny)){if(!D.A){edPush();D.A=edOwn(p)}p.x=D.A.x=nx;p.y=D.A.y=ny;edDraw()}return}
  if(D.mark){if(edInside(x,y)){ED.doc[D.mark==='start'?'start':'supply']=[x+.5,y+.5];edDraw()}return}
  if(D.rect){D.x1=x;D.y1=y;edDraw();return}if(D.erase||D.paint&&ED.tool==='erase'){const p=edHit(fx,fy);if(p){edDelete(p);if(ED.sel===p)ED.sel=null;edChanged(1)}if(D.erase)return}
  if(D.paint&&(x!==D.lx||y!==D.ly)){edStamp(D.lx,D.ly,x,y);D.lx=x;D.ly=y;edDraw()}}
function edUp(){const D=ED.drag;if(!D)return;ED.drag=null;if(D.erase)return;if(D.piece){if(D.A)edChanged(1);return}if(D.rect){const v=edZv(ED.tool),W0=ED.doc.W;for(let y=Math.min(D.y0,D.y1);y<=Math.max(D.y0,D.y1);y++)for(let x=Math.min(D.x0,D.x1);x<=Math.max(D.x0,D.x1);x++)if(edInside(x,y))ED.Z[x+y*W0]=v}if(!D.pan)edChanged();else edDraw()}
function edKey(e){if(!ED.on){if(ED.play&&e.key==='Escape'&&state!=='title'){e.preventDefault();e.stopImmediatePropagation();edBack()}return}
  if(e.target.closest&&e.target.closest('input,textarea,select')){e.stopImmediatePropagation();return}e.stopImmediatePropagation();const k=e.key.toLowerCase();
  if(k==='tab'){e.preventDefault();edReal(!EDV.on);return}
  if(k===' '){ED.space=e.type!=='keyup';e.preventDefault();return}if(e.ctrlKey||e.metaKey){if(k==='z'){e.preventDefault();edUndo(e.shiftKey)}else if(k==='y'){e.preventDefault();edUndo(1)}return}
  if((k==='delete'||k==='backspace')&&ED.sel){e.preventDefault();edPush();edDelete(ED.sel);ED.sel=null;edChanged(1);return}
  if(k==='l'&&ED.sel){edPush();const p=ED.sel,A=edOwn(p),RK=PM_ROCKS();A.v=p.v=((A.v||0)+1)%(p.k==='t'?10:RK.length);if(p.k==='r'){p.w=RK[p.v][1];p.d=RK[p.v][2]}edChanged(1);return}
  if(k==='enter')edLineEnd();else if(k==='escape'){if(ED.line){ED.line=null;edDraw()}else if(!document.getElementById('edBox').hidden)document.getElementById('edBox').hidden=true}
  else if(k==='['||k==='-')edBrush(-1);else if(k===']'||k==='='||k==='+')edBrush(1);else if(k==='p')edPlay(e.shiftKey);else{const T=ED_TOOLS.find(q=>q[2].toLowerCase()===k);if(T)edTool(T[0])}}
addEventListener('keyup',e=>{if(e.key===' ')ED.space=false});
// ---- drawing: one pixel a tile, scaled up; lines and marks over it
function edDraw(){const cv=document.getElementById('edC');if(!cv||!ED.on)return;const RV=EDV.on;if(RV){const r=document.getElementById('c').getBoundingClientRect();Object.assign(cv.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});ED.zoom=TS;ED.ox=VW/2-camX*TS;ED.oy=VH/2-camY*TS}else Object.assign(cv.style,{left:'',top:'',width:'',height:''});
  const d=ED.doc,dp=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*dp)||cv.height!==Math.round(h*dp)){cv.width=Math.round(w*dp);cv.height=Math.round(h*dp)}
  const g=cv.getContext('2d');g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,w,h);if(!RV){g.fillStyle='#101114';g.fillRect(0,0,w,h)}
  let b=edDraw.b;if(!b||b.width!==d.W||b.height!==d.H){b=edDraw.b=document.createElement('canvas');b.width=d.W;b.height=d.H}const bg=b.getContext('2d'),id=bg.createImageData(d.W,d.H),P=id.data,rgb=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)],CL=[0,1,2,3].map(i=>rgb(ED_COL[i]));
  for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++){const k=x+y*d.W,c=edInside(x,y)?CL[ED.Z[k]]:((x+y)&1?[20,20,24]:[26,26,30]);P[k*4]=c[0];P[k*4+1]=c[1];P[k*4+2]=c[2];P[k*4+3]=255}bg.putImageData(id,0,0);
  const z=ED.zoom,X=x=>ED.ox+x*z,Y=y=>ED.oy+y*z;g.imageSmoothingEnabled=false;if(!RV)g.drawImage(b,X(0),Y(0),d.W*z,d.H*z);const F=ED.fill&&ED.fill.W===d.W&&ED.fill.H===d.H?ED.fill:null;
  if(F&&!RV){if(!F.img){const c=F.img=document.createElement('canvas');c.width=d.W;c.height=d.H;const cg=c.getContext('2d'),im=cg.createImageData(d.W,d.H),Q=im.data,TC=[null,[11,12,10,235],[47,95,154,255],[154,122,74,255],[90,70,48,255]];
      for(let k=0;k<d.W*d.H;k++){const c2=TC[F.T[k]];if(!c2)continue;Q.set(c2,k*4)}cg.putImageData(im,0,0)}g.globalAlpha=F.old?.45:1;g.drawImage(F.img,X(0),Y(0),d.W*z,d.H*z);g.globalAlpha=1}
  if(z>=7&&!RV){g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=1;g.beginPath();for(let x=PM_M;x<=d.W-PM_M;x++){g.moveTo(Math.round(X(x))+.5,Y(PM_M));g.lineTo(Math.round(X(x))+.5,Y(d.H-PM_M))}for(let y=PM_M;y<=d.H-PM_M;y++){g.moveTo(X(PM_M),Math.round(Y(y))+.5);g.lineTo(X(d.W-PM_M),Math.round(Y(y))+.5)}g.stroke()}
  g.strokeStyle='#5a5f70';g.strokeRect(X(PM_M),Y(PM_M),(d.W-2*PM_M)*z,(d.H-2*PM_M)*z);
  const line=(L,dash)=>{if(!L.p.length)return;g.strokeStyle=ED_LINE[L.k];g.lineWidth=Math.max(2,z*(L.k==='trail'?2.6:4));g.lineCap='round';g.lineJoin='round';g.globalAlpha=.85;g.setLineDash(dash?[z,z]:[]);g.beginPath();L.p.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();g.setLineDash([]);g.globalAlpha=1;
    g.fillStyle='#fff8';for(const[x,y]of L.p){g.fillRect(X(x)-2,Y(y)-2,4,4)}};
  g.globalAlpha=RV?.3:1;for(const L of d.paint.lines)line(L);g.globalAlpha=1;if(ED.line){const L=ED.line,q=ED.hover&&edSnap8(L.p[L.p.length-1],ED.hover[0],ED.hover[1]);line(q?{k:L.k,p:[...L.p,q]}:L,1)}
  if(F){g.globalAlpha=F.old?.4:1;const hv=ED.tool==='select'&&ED.hover&&!ED.drag?edHit(ED.hover[0],ED.hover[1]):null;
    if(RV){g.lineWidth=2;for(const p of[hv,ED.sel])if(p){g.strokeStyle=p===ED.sel?'#ffcf5a':'#fff';if(p.k==='r')g.strokeRect(X(p.x)-2,Y(p.y)-z*.8,p.w*z+4,(p.d+.8)*z+2);else{g.beginPath();g.arc(X(p.x+.5),Y(p.y-2.5),2.6*z,0,7);g.stroke();g.strokeRect(X(p.x)-2,Y(p.y-1),z+4,z*2)}}}
    else{for(const R of F.rocks){g.fillStyle='#7c7e88';g.strokeStyle=R===ED.sel?'#ffcf5a':R===hv?'#fff':'#1a1b20';g.lineWidth=R===ED.sel||R===hv?2:1;g.fillRect(X(R.x),Y(R.y),R.w*z,R.d*z);g.strokeRect(X(R.x),Y(R.y),R.w*z,R.d*z)}
    g.fillStyle='#d8d0b0';for(const[bx,by]of F.skel)g.fillRect(X(bx)-z*.4,Y(by)-z*.15,z*.8,z*.3);
    for(const T of F.trees.slice().sort((a,b)=>a.y-b.y)){const cx=X(T.x+.5),cy=Y(T.y-1.4),r=1.7*z;g.fillStyle=T.v>=5?'#3a3320':'#16351a';g.strokeStyle=T===ED.sel?'#ffcf5a':T===hv?'#fff':'#081208';g.lineWidth=T===ED.sel||T===hv?2.5:1;g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.stroke();g.fillStyle='#6a4a2a';g.fillRect(cx-z*.35,Y(T.y-.2),z*.7,z*.9)}}
    g.globalAlpha=1}
  const mark=(p,c,t)=>{const x=X(p[0]),y=Y(p[1]),r=Math.max(6,z*.9);g.fillStyle=c;g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.fillStyle='#000';g.font=`700 ${Math.round(r*1.1)}px Inter,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+1)};
  mark(d.start,'#ffcf5a','▲');mark(d.supply,'#a8a0c8','C');
  const D=ED.drag;if(D&&D.rect){g.strokeStyle='#fff';g.setLineDash([4,3]);g.strokeRect(X(Math.min(D.x0,D.x1)),Y(Math.min(D.y0,D.y1)),(Math.abs(D.x1-D.x0)+1)*z,(Math.abs(D.y1-D.y0)+1)*z);g.setLineDash([])}
  if(ED.hover&&edZv(ED.tool)!=null&&!D){const r=ED.br,[hx,hy]=ED.hover.map(Math.floor);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1;g.beginPath();if(r<=1)g.rect(X(hx),Y(hy),z,z);else g.arc(X(hx+.5),Y(hy+.5),(r/2+.5)*z,0,7);g.stroke()}
  for(const b2 of document.querySelectorAll('#edBar [data-t]'))b2.classList.toggle('on',b2.dataset.t===ED.tool);document.getElementById('edReal').classList.toggle('on',!!RV);document.getElementById('edTilt').classList.toggle('on',!!EDV.tilt);document.getElementById('edBr').textContent='brush '+ED.br;
  const nm=document.getElementById('edName');if(document.activeElement!==nm)nm.value=d.name||''}
// ---- open, close, play
function edOpen(){edUI();if(!ED.doc){let doc=null;try{doc=JSON.parse(localStorage.getItem(ED_KEY)||'null')}catch(e){}try{edLoad(doc||edNew(64,96))}catch(e){edLoad(edNew(64,96))}}
  ED.on=true;document.getElementById('ed').hidden=false;requestAnimationFrame(()=>{if(!ED.fitted){edFit();ED.fitted=1}edDraw();setTimeout(()=>{if(!ED.on)return;if(ED.real)edReal(1);else edFill()},30)})}
function edClose(){edReal(0);edSave();ED.on=false;document.getElementById('ed').hidden=true;if(/(^|[#&])editor\b/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}
function edPlay(here){if(ED.line)edLineEnd();edSave();const rv=ED.real;edReal(0);ED.real=rv;const d=JSON.parse(JSON.stringify(ED.doc));if(here&&ED.hover){const[x,y]=ED.hover.map(Math.floor);if(edInside(x,y)&&ED.Z[x+y*d.W])d.start=[x+.5,y+.5]}
  ED.on=false;ED.play=true;document.getElementById('ed').hidden=true;window.EDMAP=levelIn(d);
  for(const f of['APFORCE','CYFORCE','FORESTFORCE','CRAGFORCE','ROADFORCE','UPGFORCE','CRYPTFORCE','SWARMFORCE','BOSSFORCE','TURTFORCE','TWRFORCE','MAZESTART'])window[f]=0;
  window.HLWALK=0;window.EXPLOREFORCE=1;window.BOTWATCH=false;window.L1FORCE=1;mapSeed=d.paint.seed||1;MODE='flame';start()/* not fresh: that would roll a new seed */}
function edBack(){ED.play=false;toTitle();window.EDMAP=null;edOpen()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-editor]');if(b&&state==='title'){e.stopImmediatePropagation();edOpen()}},true);
if(/(^|[#&])editor\b/.test(location.hash))setTimeout(edOpen,0);
// the real view: the map laid out and drawn by the game itself, nothing moving, lit all over; the editor's tools on top (top-down only: clicks land on tiles)
function edReal(on){on=!!on;ED.real=on;if(on===!!EDV.on){edDraw();return}const ed=document.getElementById('ed');
  if(on){if(ED.line)edLineEnd();const cvE=document.getElementById('edC'),cx=(cvE.clientWidth/2-ED.ox)/ED.zoom,cy=(cvE.clientHeight/2-ED.oy)/ED.zoom;EDV.on=1;EDV.tilt=0;EDV.to=TILT.to;TILT.to=0;TILT.u=0;ed.classList.add('real');resize();
    camX=Math.max(0,Math.min(ED.doc.W,cx));camY=Math.max(0,Math.min(ED.doc.H,cy));edFill()}
  else{EDV.on=0;EDV.tilt=0;TILT.to=EDV.to||0;TILT.u=TILT.to;ed.classList.remove('real');toTitle();resize();edFill()}edDraw()}
// a look at it tilted, from where the view is (he stands there); panning walks the view about; press again to edit
function edTiltPeek(){if(!EDV.on)return;EDV.tilt^=1;TILT.to=EDV.tilt;TILT.u=EDV.tilt;if(EDV.tilt){P.x=camX;P.y=camY;ED.sel=null}resize();edDraw()}
