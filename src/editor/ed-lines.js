// MAP EDITOR EDGES AND FENCES: the Edge brush (Q: what the wood's wall is along a stretch: trees, rock cliff or deep water), the Fence tool (F: a
// wooden fence or a low stone wall, a line like a trail) and the Bridge tool (N: two clicks, bank to bank). Read by src/outdoors/painted-lines.js.
ED.esV=1;ED.fenceSt='wood';ED_LINES.push('fence','bridge');ED_VIS.push(['es','Edge style']);
ED_TOOLS.splice(ED_TOOLS.findIndex(t=>t[0]==='erase'),0,['edge','Edge','Q'],['fence','Fence','F'],['bridge','Bridge','N'],['fall','Waterfall','W']);ED_SIDEB.push(['edg','Edges, fences']);
ED_LTOOLS.edge={k:'es',vis:'es',any:1,v:()=>ED.esV};
const ED_ES=[[0,'Trees'],[1,'Rock cliff'],[2,'Deep water']];
ED_PANELS.edg={title:'Edges, fences, bridges',html(){return`${edOnly('edge')?`<p class="note">Edge (Q) paints what the wood's wall is along a stretch of the map's edge: paint it over the wall itself, next to your ground. Ctrl+drag puts the trees back.</p>
  <div class="row">${ED_ES.slice(1).map(([v,n])=>`<button data-x="es" data-v="${v}"${ED.esV===v&&ED.tool==='edge'?' style="border-color:#c9a14a"':''}>${n}</button>`).join('')}<button data-x="es" data-v="0"${ED.esV===0&&ED.tool==='edge'?' style="border-color:#c9a14a"':''}>Trees</button></div>`:''}
  ${edOnly('fence')?`<p class="note">Fence (F): click points like a trail, double-click or Enter to end. He can walk behind it.</p>
  <div class="row">${[['wood','Wooden fence'],['stone','Low stone wall']].map(([k,n])=>`<button data-x="fs" data-k="${k}"${ED.fenceSt===k?' style="border-color:#c9a14a"':''}>${n}</button>`).join('')}</div>`:''}
  ${edOnly('bridge')?`<p class="note">Bridge (N): click one bank, then the other. Planks two tiles wide; the water doesn't hold him or poison him on it.</p>`:''}
  ${edOnly('fall')?`<p class="note">Waterfall (W): paint a small pond on raised ground and another at its foot, then click one and the other. A stream (S) drawn over a cliff's south face gets a fall by itself.</p>`:''}
  ${edOnly('stream')?`<p class="note">Stream (S): click points, double-click or Enter to end. Drawn over a cliff's south face it gets a waterfall by itself; where it meets higher ground anywhere else it stops at the foot, as if it ran out of the rock. It can run on into the wood and off the map's edge: it cuts a channel through the trees, its banks stay the wall. Pick one with Select to change it.</p>`:''}`},
  on(x,b){if(x==='es'){ED.esV=+b.dataset.v;edTool('edge')}else if(x==='fs'){ED.fenceSt=b.dataset.k;edTool('fence')}edSideDraw()}};
ED_DRAW.push((g,X,Y,z,d,RV)=>{if(edHid('es'))return;g.globalAlpha=RV?.35:1;const A=ED.lay.es;if(!A||!A.some(v=>v))return;for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++){const v=A[x+y*d.W];if(!v)continue;g.fillStyle=v===1?'rgba(150,140,130,.55)':'rgba(40,80,170,.6)';g.fillRect(X(x),Y(y),z,z);if(z>=6){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(X(x),Y(y)+z*.45,z,z*.1)}}g.globalAlpha=1});
ED_TIP.edge='Paint how the map\'s edge looks here: trees, rock cliff or deep water (pick in Edges, fences) · paints past the map\'s edge too';
ED_TIP.fall='Paint a small pond on the top and one at the foot, then click the top pond and the bottom one: water pours between them (over a face a fall, down a slope a cascade)';
ED_TIP.fence='Click points along the fence or low wall (wood or stone in Edges, fences) · double-click ends it';ED_TIP.bridge='Click one bank, then the other: a plank bridge across the stream';
// editing a line after it's drawn, with Select (V): click a trail, stream, fence or bridge to pick it; its points show as handles. Drag a
// handle to move that point (snapped like drawing: straight or 45 degrees to its neighbour), click on the line between points to add one there,
// Ctrl+click a handle to take it out; the Line panel changes its settings in place; Delete removes it
ED.lSel=null;
const ED_LNAME={trail:'Trail',stream:'Stream',fall:'Waterfall',fence:'Fence',bridge:'Bridge'};
function edSegD(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/l)):0;return Math.hypot(a[0]+dx*t-px,a[1]+dy*t-py)}
function edLineSelDown(e,fx,fy){const P=ED.doc.paint.lines,L=ED.lSel!=null&&P[ED.lSel];if(edHid('ln'))return false;
  if(L&&!edLock('ln')){const i=L.p.findIndex(([x,y])=>Math.hypot(x-fx,y-fy)<.6);
    if(i>=0){if(ED.alt){if(L.k==='bridge'||L.k==='fall'||L.p.length<=2){edMsg(L.k==='bridge'||L.k==='fall'?'A bridge keeps its two ends: drag them instead':'A line needs two points: Delete removes it');return true}edPush();L.p.splice(i,1);edChanged();return true}ED.drag={lpt:i,L};return true}
    if(L.k!=='bridge'&&L.k!=='fall'&&!ED.alt)for(let j=0;j<L.p.length-1;j++)if(edSegD(fx,fy,L.p[j],L.p[j+1])<.6){const q=[Math.floor(fx)+.5,Math.floor(fy)+.5];if(L.p.some(c=>c[0]===q[0]&&c[1]===q[1]))break;edPush();L.p.splice(j+1,0,q);ED.drag={lpt:j+1,L,A:1};edDraw();return true}}
  if(edHit(fx,fy))return false/* a prop on the line is picked first */;const li=edNearLine(fx,fy);if(li<0){if(ED.lSel!=null){ED.lSel=null;if(ED.side==='line')edSide(null)}return false}
  ED.lSel=li;ED.sel=null;if(ED.side!=='line')edSide('line');else edSideDraw();edDraw();return true}
function edLineDel(i){edPush();ED.doc.paint.lines.splice(i,1);ED.lSel=null;if(ED.side==='line')edSide(null);edChanged()}
function edLineTip(){const L=ED.doc.paint.lines[ED.lSel];return ED_LNAME[L.k]+' picked: drag a yellow point to move it · '+(L.k==='bridge'||L.k==='fall'?'':'click the line to add a point · Ctrl+click a point removes it · ')+'Delete removes the '+ED_LNAME[L.k].toLowerCase()+' · Esc lets go'}
ED_PANELS.line={title:'Line',html(){const L=ED.lSel!=null&&ED.doc.paint.lines[ED.lSel];if(!L)return'<p class="note">Pick a trail, stream, fence or bridge with Select (V).</p>';const T=edAssets().tex,on=c=>c?' style="border-color:#c9a14a"':'';
  return`<p class="note"><b>${ED_LNAME[L.k]}</b>, ${L.p.length} points. Drag a yellow point to move it${L.k==='bridge'?'':'; click the line between points to add one; Ctrl+click a point to take it out'}.</p>
  ${L.k==='fence'?`<div class="row">${[['wood','Wooden fence'],['stone','Low stone wall']].map(([k,n])=>`<button data-x="lst" data-k="${k}"${on((L.st||'wood')===k)}>${n}</button>`).join('')}</div>`:''}
  ${L.k==='trail'?`<label>Ground texture<select data-f="ltex"><option value=""${L.tex==null?' selected':''}>plain ground</option>${T.map((t,i)=>`<option value="${i}"${L.tex===i?' selected':''}>${edEsc(t.name)}</option>`).join('')}</select></label>`:''}
  <div class="row"><button data-x="ldel">Delete ${ED_LNAME[L.k].toLowerCase()}</button></div>`},
  on(x,b){const L=ED.lSel!=null&&ED.doc.paint.lines[ED.lSel];if(!L)return;if(x==='lst'){edPush();L.st=b.dataset.k;edChanged();edSideDraw()}else if(x==='ldel')edLineDel(ED.lSel)},
  input(t){const L=ED.lSel!=null&&ED.doc.paint.lines[ED.lSel];if(!L||t.dataset.f!=='ltex')return;edPush();if(t.value==='')delete L.tex;else L.tex=+t.value;edChanged()}};
