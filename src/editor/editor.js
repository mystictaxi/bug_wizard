// MAP EDITOR (title button "Map editor", or #editor): paint a forest's areas on the tile grid, draw its trails and streams, set where you start,
// and play it straight away. The map is a level file (levels/README.md, its "paint" block read by src/outdoors/painted.js), so an exported
// map drops into levels/ as it is. Kept in this browser (localStorage) as you work; Export gives the file.
//   paint   1 woods  2 clearing  3 pond   E erase: a tree, rock or line under the pointer goes; ground goes back to the wood's wall       lines   T trail  S stream (click points, double-click or Enter ends, Esc drops it)
//   pieces  V select anything (ed-select.js)  G tree  B rock: the trees and rocks the fill laid, editable
//   marks   X start  C camp       brush   [ ] size, Shift+drag a rectangle       view   wheel zoom, right/middle drag or Space+drag to pan
//   Tab     real view: the whole map in the game's own graphics (drawn once by the game after each change, lit all over), the tools on top; pan and zoom as usual
//   Ctrl+Z / Ctrl+Y undo, redo     P play (Shift+P from the cursor), P in the game comes back here
const ED_KEY='bw_editor_map',ED_SIZES=[['Small',48,48],['Medium',64,96],['Long',72,180]],ED_BR=[1,2,3,5,8,12];
const ED_COL={0:'#0b0c0a',1:'#2d5a2a',2:'#7a9a48',3:'#2f5f9a',4:'#23487a',5:'#3a3a6a'},ED_LINE={trail:'#c9a46a',stream:'#b8cc48',fall:'#8fd0e8',fence:'#8a6038',bridge:'#e0b070'},ED_LINES=['trail','stream','fall'];
const ED_TOOLS=[['select','Select','V'],['tree','Tree','G'],['rock','Rock','B'],['woods','Woods','1'],['clearing','Clearing','2'],['pond','Pond','3'],['lake','Lake','6'],['sea','Sea','7'],['wall','Wall','4'],['erase','Erase','E'],['trail','Trail','T'],['stream','Stream','S'],['start','Start','X'],['camp','Camp','C'],['mistc','Clear mist','M']];
window.EDV={on:0,z:1};/* on only while the real view's picture is being drawn (read by resize, viewRect, the CRT pass and the main loop) */
const ED={real:0,fill:null,sel:null,fillT:0,on:false,doc:null,Z:null,tool:'woods',br:2,zoom:6,ox:0,oy:0,undo:[],redo:[],line:null,drag:null,hover:null,play:false,dirty:0};
function edNew(w,h,name){const W0=w+2*PM_M,H0=h+2*PM_M,Z=new Uint8Array(W0*H0);
  for(let y=PM_M+2;y<PM_M+h-2;y++)for(let x=PM_M+2;x<PM_M+w-2;x++)Z[x+y*W0]=1;/* starts as one wood with a margin of wall: paint into it */
  return{_notes:['a painted forest made in the map editor (src/editor/editor.js); its areas and lines are in "paint" (src/outdoors/painted.js)'],name:name||'New forest',
    W:W0,H:H0,start:[W0/2,PM_M+h-5.5],supply:[W0/2-4,PM_M+h-5.5],
    regions:[{id:'forest',name:'Forest',kind:'room',grade:'outer',role:'forest',wing:'forest',rot:0,out:1,floor:'turf',rects:[[PM_M,PM_M,w,h]]}],
    ground:[],doors:[],stairs:[],drop:[],piles:[],grand:{plat:[],ledge:[],up:[],side:[],front:[],mass:[],banister:[],wells:[],drop:0,foot:0},
    paint:{v:1,seed:1+Math.floor(Math.random()*99999),z:pmEncode(Z),lines:[]}}}
function edLoad(doc){ED.fill=null;ED.sel=null;ED.lSel=null;if(!doc||!doc.W||!doc.H||!doc.paint)throw new Error('not an editor map');if(doc.paint.inn)inOldKinds(doc.paint.inn,inFloorAt(doc));if(!doc.paint.tv){for(const A of(doc.paint.edits&&doc.paint.edits.add)||[])if(A.k==='t')A.v=pmTreeV(FOREST_TS,A.v||0);doc.paint.tv=1}ED.doc=doc;ED.Z=pmDecode(doc.paint.z,doc.W*doc.H);doc.paint.lines=doc.paint.lines||[];if(doc.paint.play&&doc.paint.play.ev)doc.paint.play.ev=doc.paint.play.ev.filter(v=>v.k!=='shelter')/* the old rest boxes: he rests on things now (seats.js) */;edLayLoad();if(!doc.paint.inn)for(let k=0;k<ED.Z.length;k++)if(!ED.Z[k])edWipeLay(k)/* old maps: heights, textures left under the wall */;edAssetsLoad&&edAssetsLoad();ED.undo=[];ED.redo=[];ED.line=null;edFit();edDraw()}
function edSave(){const d=ED.doc;if(!d)return;d.paint.z=pmEncode(ED.Z);edLaySave();edsSave(d)}
const ED_SNAPK=['lines','edits','fill','items','mist','moon'];/* what Undo puts back besides the areas and the layers (images aren't undone) */
function edSnap(){const d=ED.doc,p=d.paint,o={};for(const k of ED_SNAPK)if(p[k]!=null)o[k]=p[k];return{z:ED.Z.slice(),lay:Object.fromEntries(ED_LAY.map(k=>[k,ED.lay[k].slice()])),p:JSON.stringify(o),W:d.W,H:d.H,reg:JSON.stringify(d.regions),start:d.start.slice(),supply:d.supply.slice()}}
function edPush(){ED.undo.push(edSnap());if(ED.undo.length>80)ED.undo.shift();ED.redo=[]}
function edRestore(s){const d=ED.doc,p=d.paint;ED.Z=s.z;ED.lay=s.lay;const q=JSON.parse(s.p);for(const k of ED_SNAPK){if(q[k]!=null)p[k]=q[k];else delete p[k]}p.lines=p.lines||[];if(d.W!==s.W||d.H!==s.H){d.W=s.W;d.H=s.H;edFit()}d.regions=JSON.parse(s.reg);ED.sel=null;ED.lSel=null;d.start=s.start;d.supply=s.supply;edChanged()}
function edUndo(r){const A=r?ED.redo:ED.undo,B=r?ED.undo:ED.redo;if(!A.length)return;B.push(edSnap());edRestore(A.pop())}
function edChanged(pc){clearTimeout(ED.dirty);ED.dirty=setTimeout(edSave,300);if(pc&&!ED.real)return edDraw();/* a piece edit: the fill stands, the edit is drawn as it is (the real view's picture is drawn again) */if(ED.fill)ED.fill.old=1;clearTimeout(ED.fillT);ED.fillT=setTimeout(()=>{if(ED.on&&!ED.drag)edFill()},450);edDraw()}
// ---- the fill: the game lays the map out (the same code as Play, same seed) and the editor draws what it laid
// every kind of map hands the editor's picture a fill with all of these lists, empty where it has none of a thing
const edBlankFill=(W,H,T)=>({W,H,T,trees:[],rocks:[],seats:[],skel:[],bush:[],cust:[],lights:[]});
function edFill(){if(!ED.doc)return;if(ED.doc.paint.inn)return edInFill();/* an interior (ed-interior.js) */edSave();const d=JSON.parse(JSON.stringify(ED.doc)),ps=ED.sel;
  for(const f of['APFORCE','FORESTFORCE','CRAGFORCE','ROADFORCE','UPGFORCE','CRYPTFORCE','SWARMFORCE','BOSSFORCE','TURTFORCE','TWRFORCE','MAZESTART'])window[f]=0;
  window.EDMAP=levelIn(d);window.EXPLOREFORCE=1;window.BOTWATCH=false;mapSeed=d.paint.seed||1;
  const RV=ED.real,K=RV&&edBakeOn();try{if(RV)start();else reset();const G=gard;if(G.laid)ED.doc.paint.fill=G.laid;/* what stands stays (pmKeep) */const wi=2+FLOORK.indexOf('water'),mi=2+FLOORK.indexOf('mud'),si=2+FLOORK.indexOf('sand'),T=new Uint8Array(N);
    for(let k=0;k<N;k++)T[k]=G.creep&&G.creep[k]?1:G.wet&&G.wet[k]||flOv[k]===wi?2:G.path[k]?3:flOv[k]===mi||flOv[k]===si?4:0;
    const RK=PM_ROCKS();ED.fill={W,H,T,ts0:G.ts0&&G.ts0.slice(),trees:G.trees.map(t=>({k:'t',x:t.x,y:t.y,v:pmTreeLook(G,t),add:t.pmAdd,cu:t.cust&&t.cust.id})),bush:G.bushes.filter(b=>b.pmAdd!=null).map(b=>({k:'b',x:b.x,y:b.y,w:b.w,d:1,add:b.pmAdd})),cust:(G.cust||[]).filter(p=>p.pmAdd!=null).map(p=>({k:'c',x:p.x,y:p.y,id:p.q.id,add:p.pmAdd,...edCustHit(p.q)})),lights:(d.paint.items||[]).filter(it=>it.k==='light').map(it=>({k:'L',x:it.x,y:it.y,w:1,d:1,it})),seats:G.rocks.filter(R=>R.seat).map(R=>({k:'s',x:R.x,y:R.y,w:R.w,d:R.d,v:R.sv,add:R.pmAdd})),rocks:G.rocks.filter(R=>!R.seat).map(R=>({k:'r',x:R.x,y:R.y,w:R.w,d:R.d,v:Math.max(0,RK.findIndex(r=>r[3]===R.sd)),add:R.pmAdd})),skel:G.skelAt||[],gr:G.grass?Uint8Array.from(G.grass,v=>v>0?1:0):null/* where grass grew, for the plants view */};if(RV)ED.fill.pic=edBake()}
  catch(e){console.error(e);edMsg('The fill failed: '+e.message);ED.fill=null}finally{window.EDMAP=null;if(K)edBakeOff();ED.fill&&(ED.fill.img=null)}ED.sel=ps&&edPieces().find(q=>q.k===ps.k&&q.x===ps.x&&q.y===ps.y)||null;edDraw()}
function edPieces(){const F=ED.fill;return F?[...F.trees,...F.rocks,...F.seats||[],...F.bush||[],...F.cust||[],...F.lights||[]]:[]}
/* the pieces under a point, nearest first */
function edHits(fx,fy){const L=[];for(const p of edPieces()){let d;if(p.k==='t'){const dt=Math.hypot(fx-(p.x+.5),fy-(p.y+.3)),dc=Math.hypot(fx-(p.x+.5),fy-(p.y-1.6))-1.6;d=Math.min(dt,Math.max(.6,dc+.6))}else{const x0=p.x+(p.hx||0),y0=p.y+(p.hy||0);d=fx>=x0-.2&&fx<=x0+p.w+.2&&fy>=y0-.6&&fy<=y0+p.d+.2?.3:9}if(d<1.1)L.push([d,p])}return L.sort((a,b)=>a[0]-b[0]).map(q=>q[1])}
const edHit=(fx,fy)=>edHits(fx,fy)[0]||null;
function edEdits(){const P=ED.doc.paint;return P.edits||(P.edits={del:[],add:[]})}
// a piece the fill laid becomes a hand-placed one (its own entry in add), so it can be moved or given another look
function edOwn(p){if(p.k==='L')return p.it;const E=edEdits();if(p.add!=null)return E.add[p.add];E.del.push([p.k,p.x,p.y]);const A={k:p.k,x:p.x,y:p.y,v:p.v||0};E.add.push(A);p.add=E.add.length-1;return A}
function edDelete(p){const F=ED.fill;if(p.k==='L'){const I=ED.doc.paint.items;I.splice(I.indexOf(p.it),1);F.lights.splice(F.lights.indexOf(p),1);return}const E=edEdits();if(p.add!=null){E.add.splice(p.add,1);for(const q of edPieces())if(q.add>p.add)q.add--}else E.del.push([p.k,p.x,p.y]);const L={t:F.trees,r:F.rocks,s:F.seats,b:F.bush,c:F.cust}[p.k];L.splice(L.indexOf(p),1)}
// ---- the screen
// the tool column: tools by what they make, each group its colour; tools a later file adds go in the group named for them (else Other)
const ED_GROUPS=[['Ground','#7fbf5a',['woods','clearing','pond','lake','sea','wall','tex','plant','mistc']],['Height','#c9a46a',['height','ramp','hill','edge','fall']],['Lines','#6fa8dc',['trail','stream','fence','bridge']],['Things','#d08ad0',['select','tree','rock','piece']],['Buildings','#e0956a',['build','deco']],['Marks','#e8c870',['start','camp']],['Edit','#9aa0b4',['area','erase']]],
  ED_TOPSIDE=['area','check'],ED_ICON={wall:'▓',select:'↖',tree:'🌲',rock:'🪨',piece:'📦',plant:'🌿',woods:'🌳',clearing:'▫',pond:'💧',lake:'🏞',sea:'🌊',tex:'🎨',mistc:'🌫',height:'⛰',ramp:'◢',edge:'▦',fall:'🌊',trail:'👣',stream:'〰',fence:'┼',bridge:'═',build:'🏠',deco:'🪟',start:'▲',camp:'⛺',area:'⬚',erase:'⌫'};
function edToolGroups(){const TL=edTools()/* this map's: outdoors or an interior */,seen=new Set(),out=ED_GROUPS.map(([g,c,ids])=>[g,c,ids.map(k=>TL.find(t=>t[0]===k)).filter(Boolean).map(t=>(seen.add(t[0]),t))]).filter(q=>q[2].length),rest=TL.filter(t=>!seen.has(t[0]));if(rest.length)out.push(['Other','#9aa0b4',rest]);return out}
// the tip line: what the tool in hand does here and now (ED_TIP[tool] may be a function of the tile under the pointer)
const ED_TIP={tree:'Click to plant the tree picked in Props (Trees tab) · same look side by side warns you',rock:'Click to put down the rock picked in Props (Rocks tab)',piece:'Click to put down what the Props tab has picked',
  woods:'Paint woods (trees fill in) · [ ] brush size · Shift+drag a box',clearing:'Paint open clearing · [ ] brush size · Shift+drag a box',pond:'Paint a pond: still water, an algae edge, small ripples · [ ] brush size',lake:'Paint a lake: calm water, long slow ripples, waves lapping a stony shore; past a band of shallows it is too deep to wade. Against the map edge it runs out into the dark · [ ] brush size',sea:'Paint the poison sea: rolling swells, sickly scum and foam washing in, something moving under the surface now and then; past the shallows too deep to wade. Against the map edge it runs out into the dark · [ ] brush size',erase:'Drag to wipe everything under the brush (trees, rocks, props, lights, lines, buildings, heights, textures, plants); bare ground stays · [ ] brush size',wall:'Paint the wood\'s wall (the dark treeline you can\'t pass) · [ ] brush size · Shift+drag a box',
  trail:'Click points along the trail · double-click or Enter ends it · Esc drops it',stream:'Click points along the stream (it may run off the map\'s edge) · double-click ends it',start:'Click where he starts',camp:'Click where the supply camp goes',mistc:'Paint where the mist is cleared · Ctrl+drag brings it back'};
function edTipSet(){const el=document.getElementById('edTip');if(!el)return;let t=ED_TIP[ED.tool];if(typeof t==='function'){const h=ED.hover;t=t(h?Math.floor(h[0]):-1,h?Math.floor(h[1]):-1)}
  if(ED.paste)t='Click where the copy\'s top-left corner goes · Esc drops it';else if(ED.line)t=ED.line.k==='bridge'?'Click the bridge\'s other end':ED.line.k==='fall'?'Click the pond at the foot':'Keep clicking points · double-click or Enter ends the line · Esc drops it';else if(ED.tool==='select'&&ED.lSel!=null&&!ED.sel&&ED.doc.paint.lines[ED.lSel])t=edLineTip();else if(ED.tool==='select'&&ED.sel)t=edPcName(ED.sel)+' picked: drag to move · Delete removes it'+(ED.sel.k==='t'||ED.sel.k==='r'?' · L next look':'')+' · click again for what is under it';
  if(ED.real&&!ED.peek)t=(t?t+' · ':'')+'hold ` to see the lines and marks';el.textContent=t||''}
function edUI(){if(document.getElementById('ed'))return;const st=document.createElement('style');st.textContent=`
  #ed{position:fixed;inset:0;z-index:50;background:#101114;display:flex;flex-direction:column;font:13px/1.3 Inter,system-ui,sans-serif;color:#d8dae2}
  #ed[hidden]{display:none}#edBar{display:flex;gap:6px;align-items:center;flex-wrap:nowrap;overflow-x:auto;padding:5px 8px;background:#1a1c22;border-bottom:1px solid #2a2d38}#edBar button{padding:4px 8px;white-space:nowrap;font-size:13px}#edBar input{width:130px}
  #ed button,#ed select,#ed input{background:#262a35;color:#e4e6ee;border:1px solid #3a3f50;border-radius:5px;padding:5px 9px;font:inherit}
  #ed button:hover{background:#30354a}#ed button.on{background:#c9a14a;color:#1a1208;border-color:#c9a14a;font-weight:700}#ed button i{font-style:normal;opacity:.55;margin-left:4px;font-size:11px}
  #ed .sep{width:1px;height:24px;background:#3a3f50;margin:0 4px}#ed input#edName{width:150px}#edMain{flex:1;display:flex;min-height:0}#edWrap{flex:1;position:relative;overflow:hidden}
  #edTools{width:212px;overflow:auto;background:#15171c;border-right:1px solid #2a2d38;padding:6px;display:flex;flex-direction:column;gap:6px}#edTools .grp{border-left:3px solid var(--c);padding-left:5px;display:grid;grid-template-columns:1fr 1fr;gap:2px}/* two to a row: every tool on screen, no scrolling (Gage) */#edTools .grp b{grid-column:1/-1;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--c);margin:2px 0}#edTools button{display:flex;align-items:center;gap:3px;text-align:left;padding:3px 4px;font-size:12px;min-width:0;white-space:nowrap;overflow:hidden}#edTools button .ic{width:16px;flex:none;text-align:center;font-size:13px}#edTools button i{margin-left:auto}#edTools button.on{background:var(--c);border-color:var(--c);color:#111}
  #edBar .grow{flex:1}#edC{position:absolute;left:0;top:0;width:100%;height:100%;cursor:crosshair}
  #edHelp{padding:5px 10px;background:#1a1c22;border-top:1px solid #2a2d38;color:#b9bdcc;font-size:12px;display:flex;gap:14px;align-items:center}#edTip{flex:1}#edPos,#edBrW{color:#8b90a4}#edBrW button{padding:0 7px}#edMsg{color:#e8c870}
  #edBox{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#1a1c22;border:1px solid #3a3f50;border-radius:8px;padding:12px;width:min(560px,92vw);display:flex;flex-direction:column;gap:8px}
  #edSide{position:absolute;right:8px;top:8px;bottom:8px;width:280px;overflow:auto;background:#1a1c22ee;border:1px solid #3a3f50;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px}#edSide[hidden]{display:none}
  #edSide .hd{display:flex;justify-content:space-between;align-items:center}#edSide label{display:flex;flex-direction:column;gap:3px}#edSide .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#edSide input[type=number]{width:64px}
  #edSide .note{margin:0;color:#8b90a4;font-size:13px;line-height:1.35}#edSide .list{display:flex;flex-direction:column;gap:3px}#edSide .it{display:flex;gap:4px}#edSide .it button:first-child{flex:1;text-align:left}#edSide .it.cur button:first-child{border-color:#c9a14a}#edSide i{opacity:.55;margin-left:6px;font-style:normal}
  #edSide table.lay td,#edSide table.lay th{padding:2px 6px;text-align:left}#edSide .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}#edSide .grid button{padding:2px;display:flex;flex-direction:column;align-items:center;font-size:10px}#edSide .grid button.on{outline:2px solid #c9a14a}#edSide .grid img,#edSide .grid canvas{width:52px;height:52px;image-rendering:pixelated;object-fit:contain}
  #edKeys{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#1a1c22;border:1px solid #3a3f50;border-radius:8px;padding:12px;max-height:80%;overflow:auto}#edKeys td{padding:2px 8px}#edKeys kbd{background:#262a35;border:1px solid #3a3f50;border-radius:4px;padding:1px 5px}
  #edBox textarea{height:220px;background:#0f1014;color:#cfd3e0;border:1px solid #3a3f50;border-radius:5px;font:11px/1.3 monospace}#edBox[hidden]{display:none}#edBox .row{display:flex;gap:6px;justify-content:flex-end}
  `;
  document.head.appendChild(st);const d=document.createElement('div');d.id='ed';d.hidden=true;
  d.innerHTML=`<div id="edBar"><input id="edName" title="Map name"><button data-side="maps">Maps</button><button data-side="map">Map settings</button><button data-side="layers">Layers</button>${ED_SIDEB.filter(([k])=>ED_TOPSIDE.includes(k)).map(([k,n])=>`<button data-side="${k}">${n}</button>`).join('')}<span class="sep"></span>
    <button id="edUndo" title="Undo (Ctrl+Z)">Undo</button><button id="edRedo" title="Redo (Ctrl+Y)">Redo</button><span class="sep"></span>
    <button id="edReal" title="The game's own graphics (Tab)">Real view<i>Tab</i></button><button id="edPlay" class="on" title="Play (P)">▶ Play<i>P</i></button><button id="edSeed" title="Fill it again a different way">New fill</button><span class="grow"></span>
    <button id="edExp" title="Save this map as a file on your computer">Save file</button><button id="edImp" title="Open a map file (it opens as a new map)">Open file</button><button id="edKeysB" title="Every key (?)">?</button><button id="edClose">Close</button></div>
    <div id="edMain"><div id="edTools">${edToolCol()}</div>
    <div id="edWrap"><canvas id="edC"></canvas><div id="edSide" hidden></div><div id="edBox" hidden><b id="edBoxT"></b><textarea id="edTxt" spellcheck="false"></textarea><div class="row"><button id="edFile">Open a file…</button><button id="edDl">Download</button><button id="edCopy">Copy</button><button id="edOk">Load it</button><button id="edCan">Close</button></div></div></div></div>
    <div id="edHelp"><span id="edTip"></span><span id="edMsg"></span><span id="edBrW"><button data-b="-1" title="Smaller brush ([)">−</button> <span id="edBr"></span> <button data-b="1" title="Bigger brush (])">+</button></span><span id="edPos"></span></div>`;
  document.body.appendChild(d);const $=id=>document.getElementById(id),cv=$('edC');
  $('edSide').addEventListener('click',edSideClick);$('edSide').addEventListener('input',edSideInput);$('edSide').addEventListener('change',edSideInput);
  for(const id of['edBar','edTools','edBrW'])$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.side){if(b.dataset.side==='maps')edMapsRefresh();edSide(b.dataset.side);return}if(b.id==='edKeysB')return edKeys();if(b.dataset.t)edTool(b.dataset.t);else if(b.dataset.b)edBrush(+b.dataset.b);else if(b.id==='edUndo')edUndo();else if(b.id==='edRedo')edUndo(1);
    else if(b.id==='edPlay')edPlay();else if(b.id==='edReal')edReal(!ED.real);else if(b.id==='edSeed'){edPush();ED.doc.paint.seed=1+Math.floor(Math.random()*99999);delete ED.doc.paint.fill;edChanged();edMsg('New fill: trees, rocks and bones laid out a different way (Undo brings the old ones back)')}
    else if(b.id==='edExp')edFileSave();else if(b.id==='edImp')edFileOpen();else if(b.id==='edClose')edClose()});
  $('edName').addEventListener('input',e=>{ED.doc.name=e.target.value;edChanged()});
  $('edBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='edCan')$('edBox').hidden=true;else if(b.id==='edCopy'){$('edTxt').select();try{navigator.clipboard.writeText($('edTxt').value)}catch(_){document.execCommand('copy')}edMsg('Copied')}
    else if(b.id==='edDl'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('edTxt').value],{type:'application/json'}));a.download=edFileName();a.click()}
    else if(b.id==='edOk'){try{edSave();const nd=JSON.parse($('edTxt').value);nd._id=edsId();edLoad(nd);edSave();edMapsRefresh();$('edBox').hidden=true;edMsg('Map loaded')}catch(err){edMsg('That is not an editor map: '+err.message)}}
    else if(b.id==='edFile'){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=()=>{const r=new FileReader();r.onload=()=>{$('edTxt').value=r.result};if(f.files[0])r.readAsText(f.files[0])};f.click()}});
  cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('pointerdown',edDown);addEventListener('pointermove',edMove);addEventListener('pointerup',edUp);
  cv.addEventListener('dblclick',()=>edLineEnd());cv.addEventListener('wheel',e=>{e.preventDefault();const[x,y]=edTile(e,1),z=Math.max(2,Math.min(ED.real?128:40,ED.zoom*(e.deltaY<0?1.2:1/1.2)));const r=cv.getBoundingClientRect();ED.ox=e.clientX-r.left-x*z;ED.oy=e.clientY-r.top-y*z;ED.zoom=z;edDraw()},{passive:false});
  addEventListener('resize',()=>{if(ED.on)edDraw()});addEventListener('keydown',edKey,true)}
/* maps as files (Gage, Dec 22: cleaner than the text box): Save writes the map file (the game artifact's downloads), Open reads one in as a new map */
async function edFileSave(){edSave();await edSaveFile(edFileName(),JSON.stringify(ED.doc));edMsg('Saved '+edFileName())}
function edFileOpen(){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=()=>{const fl=f.files[0];if(!fl)return;const r=new FileReader();
  r.onload=()=>{try{edSave();const nd=JSON.parse(r.result);if(!nd||typeof nd!=='object'||!nd.paint)throw new Error('no map in it');nd._id=edsId();edLoad(nd);edSave();edMapsRefresh();edMsg('Opened '+(nd.name||fl.name))}catch(err){edMsg('That is not a map file: '+err.message)}};r.readAsText(fl)};f.click()}
function edToolCol(){return edToolGroups().map(([g,c,L])=>`<div class="grp" style="--c:${c}"><b>${g}</b>${L.map(([k,n,h,sh])=>`<button data-t="${k}" title="${n} (${h})"><span class="ic">${ED_ICON[k]||'•'}</span>${sh||n}<i>${h}</i></button>`).join('')}</div>`).join('')}
function edFileName(){return(ED.doc.name||'forest').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.json'}
function edBox(m){const $=id=>document.getElementById(id);edSave();$('edBox').hidden=false;$('edBoxT').textContent=m==='exp'?'Export: send me this file (Download), or Copy it and paste it':'Import: open a map file or paste one here';
  $('edTxt').value=m==='exp'?JSON.stringify(ED.doc,null,1):'';$('edOk').hidden=m==='exp';$('edFile').hidden=m==='exp';$('edDl').hidden=m!=='exp'||window.top!==window;$('edCopy').hidden=m!=='exp'}
function edMsg(t){const m=document.getElementById('edMsg');if(m){m.textContent=t;clearTimeout(edMsg.t);edMsg.t=setTimeout(()=>m.textContent='',4000)}}
function edTool(t){if(ED.line&&t!==ED.tool)edLineEnd();if(t!=='select')ED.lSel=null;ED.tool=t;const P=edToolPanel(t);if(P&&ED.side!==P)edSide(P)/* every tool opens its own panel (Gage, Dec 22) */;edDraw()}
/* each tool its own panel (Gage, Dec 22: "so in case we want to add options it's already ready"): named after the tool, showing only that tool's part of the
   panel its settings live in (ED_TOOLPANEL; shared panels test edOnly), else the tool's tip and room for options to come */
function edToolPanel(t){const T=ED_TOOLS.find(q=>q[0]===t);if(!T)return null;const src=ED_TOOLPANEL[t];if(src===t&&ED_PANELS[t])return t;
  if(!ED_PANELS[t]||!ED_PANELS[t].tp){const S=()=>src&&ED_PANELS[src];ED_PANELS[t]={tp:1,title:T[1]+' ('+T[2]+')',html(){const P=S();return P?P.html():`<p class="note">${edEsc(ED_TIP[t]||'')}</p><p class="note">No options for this tool yet.</p>`},on(x,b,e){const P=S();if(P&&P.on)P.on(x,b,e)},input(el){const P=S();if(P&&P.input)P.input(el)},after(){const P=S();if(P&&P.after)P.after()}}}return t}
/* inside a panel several tools share: true where this part belongs to the tool whose panel is open (all parts when the shared panel itself is open) */
const edOnly=(...ts)=>!ED_TOOLS.some(q=>q[0]===ED.side)||ts.includes(ED.side);
function edBrush(d){const i=Math.max(0,Math.min(ED_BR.length-1,ED_BR.indexOf(ED.br)+d));ED.br=ED_BR[i];edDraw()}
function edFit(){const cv=document.getElementById('edC');if(!cv)return;const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight-80,d=ED.doc;ED.zoom=Math.max(2,Math.min(24,Math.min(w/d.W,h/d.H)*.95));ED.ox=(w-d.W*ED.zoom)/2;ED.oy=(h-d.H*ED.zoom)/2}
// screen -> tile (f: keep the fraction)
function edTile(e,f){const cv=document.getElementById('edC'),r=cv.getBoundingClientRect(),x=(e.clientX-r.left-ED.ox)/ED.zoom,y=(e.clientY-r.top-ED.oy)/ED.zoom;return f?[x,y]:[Math.floor(x),Math.floor(y)]}
function edInside(x,y){const d=ED.doc;return x>=PM_M&&y>=PM_M&&x<d.W-PM_M&&y<d.H-PM_M}
const edZv=t=>({woods:1,clearing:2,pond:3,lake:4,sea:5,wall:0})[t];
const ED_LTOOLS={mistc:{k:'mc',v:()=>1,vis:'mc'}};/* brushes that paint a layer (ED.lay) instead of the areas; Ctrl held paints it back to 0. Later tools add theirs */
const edIsBrush=t=>edZv(t)!=null||!!ED_LTOOLS[t];
function edSet(x,y){if(!edInside(x,y)&&!(ED_LTOOLS[ED.tool]&&ED_LTOOLS[ED.tool].any&&x>=0&&y>=0&&x<ED.doc.W&&y<ED.doc.H))return;const k=x+y*ED.doc.W,L=ED_LTOOLS[ED.tool];if(L){if(edHid(L.vis)||edLock(L.vis))return;const v=ED.alt?0:L.v(x,y);if(L.set)L.set(k,v,x,y);else ED.lay[L.k][k]=v;return}if(ED.tool==='erase')return;ED.Z[k]=edZv(ED.tool);if(ED.tool==='wall')edWipeLay(k)/* nothing left under the wall */}
function edPaintAt(x,y){const R=ED.br/2,n=Math.ceil(R),C=[];for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++){if(ED.br>1?a*a+b*b>R*R:a||b)continue;if(ED.tool==='erase')C.push([x+a,y+b]);else edSet(x+a,y+b)}if(C.length)edEraseAt(C)}/* a round brush ED.br tiles across */
function edStamp(x0,y0,x1,y1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++)edPaintAt(Math.round(x0+(x1-x0)*i/(n||1)),Math.round(y0+(y1-y0)*i/(n||1)))}
// a line's next point: on the tile centres, the segment straight or at 45 degrees (the player's 8 facings)
function edSnap8(p,x,y){x=Math.floor(x)+.5;y=Math.floor(y)+.5;if(!p)return[x,y];const dx=x-p[0],dy=y-p[1],ax=Math.abs(dx),ay=Math.abs(dy);if(ax>2*ay)return[x,p[1]];if(ay>2*ax)return[p[0],y];const m=Math.round((ax+ay)/2);return[p[0]+Math.sign(dx)*m,p[1]+Math.sign(dy)*m]}
function edLineEnd(){const L=ED.line;ED.line=null;if(L&&L.p.length>=2){if(L.k==='trail'&&ED.trailTex!=null)L.tex=ED.trailTex;if(L.k==='fence')L.st=ED.fenceSt||'wood';edPush();ED.doc.paint.lines.push(L);edChanged()}else edDraw()}
function edNearLine(x,y){let best=-1,bd=1.2;ED.doc.paint.lines.forEach((L,i)=>{for(const[px,py]of pmSamples(L.p)){const d=Math.hypot(px-x,py-y);if(d<bd){bd=d;best=i}}});return best}
function edDown(e){ED.alt=e.altKey||e.ctrlKey/* Ctrl too: the desktop app takes Alt for itself */;const cv=document.getElementById('edC');cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);const[fx,fy]=edTile(e,1),x=Math.floor(fx),y=Math.floor(fy);
  if(e.button===1||e.button===2||ED.space){ED.drag={pan:1,sx:e.clientX,sy:e.clientY,ox:ED.ox,oy:ED.oy};return}
  const t=ED.tool;if(ED.alt&&(t==='tree'||t==='rock'||t==='piece')){const p=edHit(fx,fy);if(p&&!edHid('pc')&&!edLock('pc')){edPush();edDelete(p);if(ED.sel===p)ED.sel=null;edChanged(1)}else edMsg('Nothing here to take away');return}if(ED_TOOLDOWN[t]&&ED_TOOLDOWN[t](e,fx,fy,x,y)!==false)return;if((t==='tree'||t==='rock')&&(edHid('pc')||edLock('pc')))return edMsg('Rocks, trees and props are hidden or locked (Layers)');if(ED_LINES.includes(t)&&(edHid('ln')||edLock('ln')))return edMsg('Trails and streams are hidden or locked (Layers)');if((t==='start'||t==='camp')&&edLock('ev'))return edMsg('Marks are locked (Layers)');
  if(t==='tree'||t==='rock'){if(!edInside(x,y))return;edPlace(t,x,y);return}
  if(ED_LINES.includes(t)){if(t==='stream'?x<0||y<0||x>=ED.doc.W||y>=ED.doc.H:!edInside(x,y))return/* a stream may run on to the map's border */;if(!ED.line)ED.line={k:t,p:[]};const L=ED.line,q=edSnap8(L.p[L.p.length-1],fx,fy);const last=L.p[L.p.length-1];if(!last||last[0]!==q[0]||last[1]!==q[1])L.p.push(q);if((t==='bridge'||t==='fall')&&L.p.length>=2)return edLineEnd();edDraw();return}
  if(t==='start'||t==='camp'){if(!edInside(x,y))return;edPush();ED.doc[t==='start'?'start':'supply']=[x+.5,y+.5];ED.drag={mark:t};edChanged();return}
  edPush();if(e.shiftKey){ED.drag={rect:1,x0:x,y0:y,x1:x,y1:y};edDraw();return}ED.drag={paint:1,lx:x,ly:y};edPaintAt(x,y);edDraw()}
function edMove(e){if(!ED.on)return;const[fx,fy]=edTile(e,1),x=Math.floor(fx),y=Math.floor(fy);ED.hover=[fx,fy];const pos=document.getElementById('edPos');if(pos)pos.textContent=edInside(x,y)?`tile ${x-PM_M}, ${y-PM_M}`:'';
  const D=ED.drag;if(!D){if(ED.line||ED.tool)edDraw();return}if(D.pan){ED.ox=D.ox+e.clientX-D.sx;ED.oy=D.oy+e.clientY-D.sy;edDraw();return}
  if(D.piece){const p=D.piece,nx=Math.round(fx-D.dx),ny=Math.round(fy-D.dy);if((nx!==p.x||ny!==p.y)&&edInside(nx,ny)){if(!D.A){edPush();D.A=edOwn(p)}p.x=D.A.x=nx;p.y=D.A.y=ny;edDraw()}return}
  if(D.bmove){edBldMove(D,x,y);return}
  if(D.lpt!=null){const L=D.L,i=D.lpt,o=L.p[i-1]||L.p[i+1],q=edSnap8(o&&(o!==L.p[i])?o:null,fx,fy),c=L.p[i];if(q[0]!==c[0]||q[1]!==c[1]){if(!D.A){edPush();D.A=1}L.p[i]=q;edDraw()}return}
  if(edPlMove(fx,fy,x,y))return;
  if(D.mark){const n=D.mark==='start'?'start':'supply',o=ED.doc[n];if(edInside(x,y)&&(o[0]!==x+.5||o[1]!==y+.5)){if(D.quiet){edPush();D.quiet=0;D.A=1}/* picked with Select: a step to undo only once it moves */ED.doc[n]=[x+.5,y+.5];edDraw()}return}
  if(D.rect){D.x1=x;D.y1=y;edDraw();return}if(D.erase||D.paint&&ED.tool==='erase'){const p=edHit(fx,fy);if(p){edDelete(p);if(ED.sel===p)ED.sel=null;edChanged(1)}if(D.erase)return}
  if(D.paint&&(x!==D.lx||y!==D.ly)){edStamp(D.lx,D.ly,x,y);D.lx=x;D.ly=y;edDraw()}}
function edUp(){const D=ED.drag;if(!D)return;if(edPlUp())return;ED.drag=null;if(D.erase)return;if(D.bmove){if(D.A)edChanged();return}if(D.lpt!=null){if(D.A)edChanged();else edDraw();return}if(D.piece){if(D.A)edChanged(1);return}if(D.rect){if(D.up)D.up(D);else{const C=[];for(let y=Math.min(D.y0,D.y1);y<=Math.max(D.y0,D.y1);y++)for(let x=Math.min(D.x0,D.x1);x<=Math.max(D.x0,D.x1);x++){if(ED.tool==='erase')C.push([x,y]);else edSet(x,y)}if(C.length)edEraseAt(C)}}if(!D.pan&&!D.quiet)edChanged();else edDraw()}
/* a map played from the editor: P goes back to it; Esc pauses as in any game (the gear page, whose menu has the way back too), and once he's dead goes back */
const edPlaying=()=>ED.play&&!!window.EDMAP&&state!=='title';
function edKey(e){if(!ED.on){if(edPlaying()&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&(e.key.toLowerCase()==='p'||e.key==='Escape'&&state!=='play'&&state!=='paused')){e.preventDefault();e.stopImmediatePropagation();edBack()}return}
  if(e.target.closest&&e.target.closest('input:not([type=checkbox]),textarea,select')){e.stopImmediatePropagation();return}e.stopImmediatePropagation();const k=e.key.toLowerCase();
  if(k==='tab'){e.preventDefault();edReal(!ED.real);return}if(e.key==='`'){if(!ED.peek){ED.peek=true;edDraw()}return}if(e.key==='?'){edKeys();return}if(ED_KEYS[k]&&!e.ctrlKey&&!e.metaKey&&ED_KEYS[k](e)!==false)return;
  if(k===' '){ED.space=e.type!=='keyup';e.preventDefault();return}if(e.ctrlKey||e.metaKey){if(k==='z'){e.preventDefault();edUndo(e.shiftKey)}else if(k==='y'){e.preventDefault();edUndo(1)}else if(ED_CTRL[k]){e.preventDefault();ED_CTRL[k](e)}return}
  if(k==='l'&&edNextLook())return;
  if(k==='enter')edLineEnd();else if(k==='escape'){if(ED.line){ED.line=null;edDraw()}else if(!document.getElementById('edBox').hidden)document.getElementById('edBox').hidden=true}
  else if(k==='['||k==='-')edBrush(-1);else if(k===']'||k==='='||k==='+')edBrush(1);else if(k==='p')edPlay(e.shiftKey);else{const T=edTools().find(q=>q[2].toLowerCase()===k);if(T)edTool(T[0])}}
/* the picked tree or rock takes its next look */
function edNextLook(){const p=ED.sel;if(!p||p.k!=='t'&&p.k!=='r')return false;edPush();const A=edOwn(p),RK=PM_ROCKS();A.v=p.v=((A.v||0)+1)%(p.k==='t'?10:RK.length);if(p.k==='r'){p.w=RK[p.v][1];p.d=RK[p.v][2]}edChanged(1);return true}
addEventListener('keyup',e=>{if(e.key===' ')ED.space=false;if(e.key==='`'&&ED.peek){ED.peek=false;edDraw()}});
// ---- drawing: one pixel a tile, scaled up; lines and marks over it
function edDraw(){const cv=document.getElementById('edC');if(!cv||!ED.on)return;
  const d=ED.doc,dp=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*dp)||cv.height!==Math.round(h*dp)){cv.width=Math.round(w*dp);cv.height=Math.round(h*dp)}
  const g=cv.getContext('2d');g.setTransform(dp,0,0,dp,0,0);g.fillStyle='#101114';g.fillRect(0,0,w,h);
  let b=edDraw.b;if(!b||b.width!==d.W||b.height!==d.H){b=edDraw.b=document.createElement('canvas');b.width=d.W;b.height=d.H}const bg=b.getContext('2d'),id=bg.createImageData(d.W,d.H),P=id.data,rgb=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)],CL=[0,1,2,3,4,5].map(i=>rgb(ED_COL[i]));
  for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++){const k=x+y*d.W,c=edInside(x,y)?CL[ED.Z[k]]:((x+y)&1?[20,20,24]:[26,26,30]);P[k*4]=c[0];P[k*4+1]=c[1];P[k*4+2]=c[2];P[k*4+3]=255}bg.putImageData(id,0,0);
  const z=ED.zoom,X=x=>ED.ox+x*z,Y=y=>ED.oy+y*z;g.imageSmoothingEnabled=false;const F=ED.fill&&ED.fill.W===d.W&&ED.fill.H===d.H?ED.fill:null,RV=ED.real&&F&&F.pic;if(RV){g.globalAlpha=F.old?.55:1;const sm=z*dp<16;g.imageSmoothingEnabled=sm;if(sm)g.imageSmoothingQuality='high'/* zoomed out: shrink smoothly (nearest drops pixels); zoomed in: crisp */;g.drawImage(F.pic,X(0),Y(0),d.W*z,d.H*z);g.imageSmoothingEnabled=false;g.globalAlpha=1}else g.drawImage(b,X(0),Y(0),d.W*z,d.H*z);
  if(!RV)for(const f of ED_DRAW)if(f.under)f(g,X,Y,z,d,RV)/* the ground textures: under the trees, rocks and marks, never over them */;
  if(F&&!RV){if(!F.img){const c=F.img=document.createElement('canvas');c.width=d.W;c.height=d.H;const cg=c.getContext('2d'),im=cg.createImageData(d.W,d.H),Q=im.data,TC=[null,[11,12,10,235],[47,95,154,255],[154,122,74,255],[90,70,48,255]];
      for(let k=0;k<d.W*d.H;k++){const c2=TC[F.T[k]];if(!c2)continue;Q.set(c2,k*4)}cg.putImageData(im,0,0)}g.globalAlpha=F.old?.45:1;g.drawImage(F.img,X(0),Y(0),d.W*z,d.H*z);g.globalAlpha=1}
  if(z>=7&&!RV){g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=1;g.beginPath();for(let x=PM_M;x<=d.W-PM_M;x++){g.moveTo(Math.round(X(x))+.5,Y(PM_M));g.lineTo(Math.round(X(x))+.5,Y(d.H-PM_M))}for(let y=PM_M;y<=d.H-PM_M;y++){g.moveTo(X(PM_M),Math.round(Y(y))+.5);g.lineTo(X(d.W-PM_M),Math.round(Y(y))+.5)}g.stroke()}
  const OV=!RV||ED.peek/* the real view is the picture alone: the overlays only while ` is held (the line being drawn, the selection, the brush stay) */;for(const f of ED_DRAW)if(!f.under&&(OV||f.live))f(g,X,Y,z,d,RV);
  g.strokeStyle='#5a5f70';g.strokeRect(X(PM_M),Y(PM_M),(d.W-2*PM_M)*z,(d.H-2*PM_M)*z);
  const line=(L,dash)=>{if(!L.p.length)return;g.strokeStyle=ED_LINE[L.k];g.lineWidth=Math.max(2,z*(L.k==='trail'?2.6:L.k==='fence'?.8:L.k==='bridge'||L.k==='fall'?2:4));g.lineCap='round';g.lineJoin='round';g.globalAlpha=.85;g.setLineDash(dash?[z,z]:[]);g.beginPath();L.p.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();g.setLineDash([]);g.globalAlpha=1;
    g.fillStyle='#fff8';for(const[x,y]of L.p){g.fillRect(X(x)-2,Y(y)-2,4,4)}};
  g.globalAlpha=1;if(OV)for(const L of d.paint.lines)line(L);{const L=ED.lSel!=null&&d.paint.lines[ED.lSel];if(L){if(!OV)line(L);g.strokeStyle='#ffcf5a';g.lineWidth=2;g.setLineDash([4,3]);g.beginPath();L.p.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();g.setLineDash([]);const r=Math.max(4,z*.35);for(const[x,y]of L.p){g.fillStyle='#ffcf5a';g.strokeStyle='#000';g.lineWidth=1.5;g.fillRect(X(x)-r,Y(y)-r,2*r,2*r);g.strokeRect(X(x)-r,Y(y)-r,2*r,2*r)}}}g.globalAlpha=1;if(ED.line){const L=ED.line,q=ED.hover&&edSnap8(L.p[L.p.length-1],ED.hover[0],ED.hover[1]);line(q?{k:L.k,p:[...L.p,q]}:L,1)}
  if(F){g.globalAlpha=F.old?.4:1;const hv=edHovPiece();
    if(RV){g.lineWidth=2;for(const p of[hv,ED.sel])if(p){g.strokeStyle=p===ED.sel?'#ffcf5a':'#fff';if(p.k!=='t')g.strokeRect(X(p.x+(p.hx||0))-2,Y(p.y+(p.hy||0))-z*.8,p.w*z+4,(p.d+.8)*z+2);else{g.beginPath();g.arc(X(p.x+.5),Y(p.y-2.5),2.6*z,0,7);g.stroke();g.strokeRect(X(p.x)-2,Y(p.y-1),z+4,z*2)}}}
    else{for(const R of F.rocks){g.fillStyle='#7c7e88';g.strokeStyle=R===ED.sel?'#ffcf5a':R===hv?'#fff':'#1a1b20';g.lineWidth=R===ED.sel||R===hv?2:1;g.fillRect(X(R.x),Y(R.y),R.w*z,R.d*z);g.strokeRect(X(R.x),Y(R.y),R.w*z,R.d*z)}
    g.fillStyle='#d8d0b0';for(const[bx,by]of F.skel)g.fillRect(X(bx)-z*.4,Y(by)-z*.15,z*.8,z*.3);
    for(const T of F.trees.slice().sort((a,b)=>a.y-b.y)){const cx=X(T.x+.5),cy=Y(T.y-1.4),r=1.7*z;g.fillStyle=T.v>=5?'#3a3320':'#16351a';g.strokeStyle=T===ED.sel?'#ffcf5a':T===hv?'#fff':'#081208';g.lineWidth=T===ED.sel||T===hv?2.5:1;g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.stroke();g.fillStyle='#6a4a2a';g.fillRect(cx-z*.35,Y(T.y-.2),z*.7,z*.9)}}
    g.globalAlpha=1}
  const mark=(p,c,t)=>{const x=X(p[0]),y=Y(p[1]),r=Math.max(6,z*.9);g.fillStyle=c;g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.fillStyle='#000';g.font=`700 ${Math.round(r*1.1)}px Inter,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+1)};
  if(OV||ED.tool==='start')mark(d.start,'#ffcf5a','▲');if(!d.paint.inn&&(OV||ED.tool==='camp'))mark(d.supply,'#a8a0c8','C');
  const D=ED.drag;if(D&&D.rect&&!D.hall){g.strokeStyle='#fff';g.setLineDash([4,3]);g.strokeRect(X(Math.min(D.x0,D.x1)),Y(Math.min(D.y0,D.y1)),(Math.abs(D.x1-D.x0)+1)*z,(Math.abs(D.y1-D.y0)+1)*z);g.setLineDash([])}
  if(ED.hover&&edIsBrush(ED.tool)&&!D){const r=ED.br,[hx,hy]=ED.hover.map(Math.floor);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1;g.beginPath();if(r<=1)g.rect(X(hx),Y(hy),z,z);else g.arc(X(hx+.5),Y(hy+.5),(r/2+.5)*z,0,7);g.stroke()}
  edTipSet();for(const b2 of document.querySelectorAll('#ed [data-t]'))b2.classList.toggle('on',b2.dataset.t===ED.tool);document.getElementById('edReal').classList.toggle('on',!!ED.real);document.getElementById('edBr').textContent='brush '+ED.br;
  const nm=document.getElementById('edName');if(document.activeElement!==nm)nm.value=d.name||''}
// ---- open, close, play
async function edOpen(){edUI();edcSync();if(!ED.doc){let doc=null;try{doc=await edsLoadCur()}catch(e){}try{edLoad(doc||edNew(64,96))}catch(e){edLoad(edNew(64,96))}}
  ED.on=true;document.getElementById('ed').hidden=false;requestAnimationFrame(()=>{if(!ED.fitted){edFit();ED.fitted=1}edDraw();setTimeout(()=>{if(ED.on)edFill()},30)})}
function edClose(){edSave();setTimeout(edcButtons,300);gearReset();ED.on=false;document.getElementById('ed').hidden=true;if(/(^|[#&])editor\b/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}
function edPlay(here){if(ED.line)edLineEnd();edSave();const d=JSON.parse(JSON.stringify(ED.doc));if(here&&ED.hover){const[x,y]=ED.hover.map(Math.floor);if(edInside(x,y)&&(d.paint.inn?ED.lay.rm:ED.Z)[x+y*d.W])d.start=[x+.5,y+.5]}
  ED.on=false;ED.play=true;document.getElementById('ed').hidden=true;playPainted(d)}
function edBack(){ED.play=false;toTitle();window.EDMAP=null;edOpen()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-editor]');if(b&&state==='title'){e.stopImmediatePropagation();edOpen()}},true);
if(/(^|[#&])editor\b/.test(location.hash))setTimeout(edOpen,0);
// the real view: the whole map drawn once by the game itself, top-down, lit all over, no HUD, nobody standing in it; the editor shows that picture
// under its tools and draws it again after each change (the same layout as Play: same code, same seed)
function edReal(on){ED.real=!!on;if(ED.line)edLineEnd();if(ED.fill)ED.fill.pic=null;edMsg(on?'Real view: drawing the map…':'');edDraw();setTimeout(()=>{if(ED.on)edFill()},20)}
function edBakeOn(){const S={to:TILT.to,u:TILT.u,m:RETRO.m,nopw:window.NOPW};EDV.on=1;EDV.z=1;TILT.to=TILT.u=0;RETRO.m=0/* no scanlines: the pieces join without seams */;window.NOPW=1;resize();{const k=cv.width/VW;if(k>0&&Math.abs(k-1)>.01){EDV.z=1/k;resize()}}/* the canvas can be drawn smaller than the screen (big windows): scale up so it holds one pixel an art pixel */EDV.S=S;return 1}
function edBakeOff(){const S=EDV.S||{};EDV.on=0;TILT.to=S.to||0;TILT.u=S.u||0;RETRO.m=S.m;window.NOPW=S.nopw;toTitle();resize()}
// the frame as the palette pass left it, one pixel an art pixel (the screen-sized CRT picture sampled down dropped pixels: speckled, low-res)
function edBakeGrab(cw,ch){const N=RETRO.nes&&RETRO.np,gl=RETRO.gl;if(!N||!gl||N.w!==cw||N.h!==ch)return null;const px=new Uint8Array(cw*ch*4);gl.bindFramebuffer(gl.FRAMEBUFFER,N.fb);gl.readPixels(0,0,cw,ch,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const c=edBakeGrab.c||(edBakeGrab.c=document.createElement('canvas'));c.width=cw;c.height=ch;const g=c.getContext('2d'),id=g.createImageData(cw,ch),row=cw*4;for(let y=0;y<ch;y++)id.data.set(px.subarray((ch-1-y)*row,(ch-y)*row),y*row);for(let i=3;i<id.data.length;i+=4)id.data[i]=255;g.putImageData(id,0,0);return c}
function edBake(){const MW=W*16,MH=H*16,out=document.createElement('canvas');out.width=MW;out.height=MH;const o=out.getContext('2d');o.imageSmoothingEnabled=false;o.fillStyle='#000';o.fillRect(0,0,MW,MH);
  const cw=cv.width,ch=cv.height,pd=24,sx=Math.max(16,cw-2*pd),sy=Math.max(16,ch-2*pd);
  for(let y0=0;y0<MH;y0+=sy)for(let x0=0;x0<MW;x0+=sx){camX=(x0-pd+cw/2)/16;camY=(y0-pd+ch/2)/16;P.x=camX;P.y=camY+.01;
    const cs=camSnap(),ox=Math.round(camX*16-cw/2),oy=Math.round(camY*16-ch/2);tiltPre();try{draw();if(hctx)hctx.clearRect(0,0,hud.width,hud.height);RETRO.hudK=null;retroFx()}finally{tiltPost();if(cs){camX=cs[0];camY=cs[1]}}
    const pic=edBakeGrab(cw,ch);if(pic){o.drawImage(pic,pd,pd,cw-2*pd,ch-2*pd,ox+pd,oy+pd,cw-2*pd,ch-2*pd);continue}
    const sc=RETRO.cvs&&RETRO.cvs.style.display!=='none'?RETRO.cvs:cv,k=sc.width/VW;
    o.drawImage(sc,pd*k,pd*k,(cw-2*pd)*k,(ch-2*pd)*k,ox+pd,oy+pd,cw-2*pd,ch-2*pd)}
  edBakeHim(o,cw,ch);return out}
/* him at the start mark, lit by his own torch, so the map reads against his size: the frame drawn there without him and with him, and only his pixels (where the two differ, in a box round him) go into the picture */
function edBakeHim(o,cw,ch){const S=ED.doc&&ED.doc.start;if(!S)return;const shot=nopw=>{window.NOPW=nopw;camX=S[0];camY=S[1];P.x=S[0];P.y=S[1];P.vx=P.vy=0;P.d8=2;P.face=2;const cs=camSnap();tiltPre();try{draw();if(hctx)hctx.clearRect(0,0,hud.width,hud.height);RETRO.hudK=null;retroFx()}finally{tiltPost();if(cs){camX=cs[0];camY=cs[1]}}
    const pic=edBakeGrab(cw,ch);return pic?pic.getContext('2d').getImageData(0,0,cw,ch):null};
  const sv=window.NOPW;try{const A=shot(1),B=shot(0);if(!A||!B)return;const ox=Math.round(S[0]*16-cw/2),oy=Math.round(S[1]*16-ch/2),cx=Math.round(S[0]*16)-ox,cy=Math.round(S[1]*16)-oy,x0=Math.max(0,cx-22),x1=Math.min(cw,cx+22),y0=Math.max(0,cy-40),y1=Math.min(ch,cy+12);
    const id=o.getImageData(ox+x0,oy+y0,x1-x0,y1-y0),D=id.data;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const q=(x+y*cw)*4;if(Math.abs(A.data[q]-B.data[q])+Math.abs(A.data[q+1]-B.data[q+1])+Math.abs(A.data[q+2]-B.data[q+2])<24)continue;const r=((x-x0)+(y-y0)*(x1-x0))*4;D[r]=B.data[q];D[r+1]=B.data[q+1];D[r+2]=B.data[q+2];D[r+3]=255}o.putImageData(id,ox+x0,oy+y0)}finally{window.NOPW=sv}}

// ---- the eraser: everything under the brush goes (pieces, lights, lines, buildings, heights, textures, plants), the ground stays: plain open ground
function edWipeLay(k){for(const n of ED_LAY)if(n!=='bd'&&ED.lay[n])ED.lay[n][k]=0}
function edEraseAt(C){const d=ED.doc,set=new Set();for(const[x,y]of C)if(edInside(x,y))set.add(x+y*d.W);if(!set.size)return;const inS=(x,y)=>set.has(Math.floor(x)+Math.floor(y)*d.W);
  for(const k of set){ED.Z[k]=2;edWipeLay(k);for(const n of['pg','pr','pf','pm'])if(ED.lay[n])ED.lay[n][k]=1/* bare: no grass or plants grow back */}
  for(const p of edPieces().slice())if(inS(p.x+.5,p.y+.5)){edDelete(p);if(ED.sel===p)ED.sel=null}
  if(d.paint.fill&&d.paint.fill.s)d.paint.fill.s=d.paint.fill.s.filter(q=>!inS(q[0],q[1]))/* bones */;
  if(ED.lay.bd){const gone=new Set();for(const k of set)if(ED.lay.bd[k])gone.add(ED.lay.bd[k]-1);for(const i of[...gone].sort((a,b)=>b-a)){const L=edBlds(),A=ED.lay.bd;L.splice(i,1);for(let k=0;k<A.length;k++){if(A[k]===i+1)A[k]=0;else if(A[k]>i+1)A[k]--}ED.bSel=Math.max(0,Math.min(ED.bSel,L.length-1))}}
  /* lines: cut where the brush goes (a trail or stream splits in two); a bridge or waterfall goes whole */
  const out=[];for(const L of d.paint.lines){const T=[];for(let i=0;i+1<L.p.length;i++){const[a,b]=L.p[i],[c,e]=L.p[i+1],n=Math.max(1,Math.round(Math.max(Math.abs(c-a),Math.abs(e-b))));for(let s=0;s<n;s++)T.push([a+(c-a)*s/n,b+(e-b)*s/n])}if(L.p.length)T.push(L.p[L.p.length-1]);
    if(!T.some(q=>inS(q[0],q[1]))){out.push(L);continue}if(L.k==='bridge'||L.k==='fall')continue;let run=[];const flush=()=>{if(run.length>=2){const P=[run[0]];for(let i=1;i+1<run.length;i++){const A=P[P.length-1],B=run[i],Cc=run[i+1];if(Math.sign(B[0]-A[0])!==Math.sign(Cc[0]-B[0])||Math.sign(B[1]-A[1])!==Math.sign(Cc[1]-B[1]))P.push(B)}P.push(run[run.length-1]);out.push(Object.assign({},L,{p:P}))}run=[]};
    for(const q of T){if(inS(q[0],q[1]))flush();else run.push(q)}flush()}
  d.paint.lines=out;ED.lSel=null}
// ---- a building dragged with Select: its footprint, decorations and parts move with it, a whole tile at a time; never onto another building or off the map
function edBldMove(D,x,y){const dx=x-D.lx,dy=y-D.ly;if(!dx&&!dy)return;const d=ED.doc,A=ED.lay.bd,v=D.bmove,K=[];for(let k=0;k<A.length;k++)if(A[k]===v)K.push(k);
  for(const k of K){const nx=k%d.W+dx,ny=Math.floor(k/d.W)+dy;if(!edInside(nx,ny))return;const o=A[nx+ny*d.W];if(o&&o!==v)return}
  if(!D.A){edPush();D.A=1}for(const k of K)A[k]=0;for(const k of K)A[k%d.W+dx+(Math.floor(k/d.W)+dy)*d.W]=v;const B=edBlds()[v-1];if(B){for(const q of B.dec||[])if(q.x!=null)q.x+=dx;for(const q of B.parts||[]){if(q.x!=null)q.x+=dx;if(q.y!=null)q.y+=dy}}
  D.lx=x;D.ly=y;if(ED.fill)ED.fill.old=1;edDraw()}
