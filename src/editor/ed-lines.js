// MAP EDITOR EDGES AND FENCES: the Edge brush (Q: what the wood's wall is along a stretch: trees, rock cliff or deep water), the Fence tool (F: a
// wooden fence or a low stone wall, a line like a trail) and the Bridge tool (N: two clicks, bank to bank). Read by src/outdoors/painted-lines.js.
ED.esV=1;ED.fenceSt='wood';ED_LINES.push('fence','bridge');ED_VIS.push(['es','Edge style']);
ED_TOOLS.splice(ED_TOOLS.findIndex(t=>t[0]==='erase'),0,['edge','Edge','Q'],['fence','Fence','F'],['bridge','Bridge','N']);ED_SIDEB.push(['edg','Edges, fences']);
ED_LTOOLS.edge={k:'es',vis:'es',any:1,v:()=>ED.esV};
const ED_ES=[[0,'Trees'],[1,'Rock cliff'],[2,'Deep water']];
ED_PANELS.edg={title:'Edges, fences, bridges',html(){return`<p class="note">Edge (Q) paints what the wood's wall is along a stretch of the map's edge: paint it over the wall itself, next to your ground. Alt+drag puts the trees back.</p>
  <div class="row">${ED_ES.slice(1).map(([v,n])=>`<button data-x="es" data-v="${v}"${ED.esV===v&&ED.tool==='edge'?' style="border-color:#c9a14a"':''}>${n}</button>`).join('')}<button data-x="es" data-v="0"${ED.esV===0&&ED.tool==='edge'?' style="border-color:#c9a14a"':''}>Trees</button></div>
  <p class="note">Fence (F): click points like a trail, double-click or Enter to end. He can walk behind it.</p>
  <div class="row">${[['wood','Wooden fence'],['stone','Low stone wall']].map(([k,n])=>`<button data-x="fs" data-k="${k}"${ED.fenceSt===k?' style="border-color:#c9a14a"':''}>${n}</button>`).join('')}</div>
  <p class="note">Bridge (N): click one bank, then the other. Planks two tiles wide; the water doesn't hold him or poison him on it.</p>
  <p class="note">A stream (S) can now run on into the wood and off the map's edge: it cuts a channel through the trees, its banks stay the wall.</p>`},
  on(x,b){if(x==='es'){ED.esV=+b.dataset.v;edTool('edge')}else if(x==='fs'){ED.fenceSt=b.dataset.k;edTool('fence')}edSideDraw()}};
ED_DRAW.push((g,X,Y,z,d,RV)=>{if(edHid('es'))return;g.globalAlpha=RV?.35:1;const A=ED.lay.es;if(!A||!A.some(v=>v))return;for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++){const v=A[x+y*d.W];if(!v)continue;g.fillStyle=v===1?'rgba(150,140,130,.55)':'rgba(40,80,170,.6)';g.fillRect(X(x),Y(y),z,z);if(z>=6){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(X(x),Y(y)+z*.45,z,z*.1)}}g.globalAlpha=1});
