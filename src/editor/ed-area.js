// MAP EDITOR AREAS AND STAMPS: Area (A) boxes part of the map; Ctrl+C copies it (the areas, every painted layer, the hand-placed pieces,
// lights, the trails/streams/fences/bridges wholly inside it, the buildings standing in it, and the textures and pieces it uses, so it
// pastes into any map); Ctrl+V carries it under the pointer until a click puts it down (Esc drops it). A copy saved as a stamp is
// kept in this browser for every map (the Area panel). The trees and rocks the fill lays re-roll where it lands; hand-placed ones copy exactly.
ED.area=null;ED.clip=null;ED.paste=null;
ED_TOOLS.splice(ED_TOOLS.findIndex(t=>t[0]==='erase'),0,['area','Area','A']);ED_SIDEB.push(['area','Area & stamps']);
ED_TOOLDOWN.area=(e,fx,fy,x,y)=>{if(ED.paste){edPasteAt(x,y);return}ED.area=null;ED.drag={rect:1,quiet:1,x0:x,y0:y,x1:x,y1:y,up:D=>{ED.area=[Math.min(D.x0,D.x1),Math.min(D.y0,D.y1),Math.abs(D.x1-D.x0)+1,Math.abs(D.y1-D.y0)+1];edSideDraw()}};edDraw()};
const edIn=(x,y,R)=>x>=R[0]&&y>=R[1]&&x<R[0]+R[2]&&y<R[1]+R[3];
function edCopy(){const R=ED.area;if(!R)return edMsg('Box an area first with Area (A)'),null;const d=ED.doc,p=d.paint,[x0,y0,w,h]=R,c={w,h,Z:[],lay:{},lines:[],add:[],items:[],blds:[],tex:[],pcs:[]};
  const cell=(A,x,y)=>x>=0&&y>=0&&x<d.W&&y<d.H?A[x+y*d.W]:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)c.Z.push(cell(ED.Z,x0+x,y0+y));
  for(const k of ED_LAY){const A=ED.lay[k],o=[];let any=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=cell(A,x0+x,y0+y);o.push(v);if(v)any=1}if(any)c.lay[k]=o}
  // the textures used (by their place in the map's list) travel with it
  const T=p.assets&&p.assets.tex||[],tu=new Set((c.lay.g||[]).filter(Boolean));
  for(const L of p.lines)if(L.p.every(([x,y])=>edIn(Math.floor(x),Math.floor(y),R))){const q=JSON.parse(JSON.stringify(L));q.p=q.p.map(([x,y])=>[x-x0,y-y0]);if(q.tex!=null)tu.add(q.tex+1);c.lines.push(q)}
  c.tex=[...tu].filter(v=>T[v-1]).map(v=>({v,t:T[v-1]}));
  for(const A of(p.edits&&p.edits.add)||[])if(edIn(A.x,A.y,R))c.add.push({...A,x:A.x-x0,y:A.y-y0});
  for(const it of p.items||[])if(it.x!=null&&edIn(Math.floor(it.x),Math.floor(it.y),R))c.items.push({...it,x:it.x-x0,y:it.y-y0});
  // the buildings painted in it (their dressing's columns made relative)
  const bu=new Set((c.lay.bd||[]).filter(Boolean)),BL=p.blds||[];for(const v of bu){const B=BL[v-1];if(!B)continue;const q=JSON.parse(JSON.stringify(B));for(const D of[...(q.dec||[]),...(q.parts||[])])D.x-=x0;c.blds.push({v,b:q})}
  // the pieces of yours it uses
  const ids=new Set(c.add.filter(A=>A.k==='c').map(A=>A.id));for(const{b}of c.blds)for(const D of b.dec||[])if(String(D.k).startsWith('c:'))ids.add(D.k.slice(2));
  c.pcs=(p.assets&&p.assets.pieces||[]).filter(q=>ids.has(q.id)).map(q=>JSON.parse(JSON.stringify(q)));return c}
// put a copy down with its top-left at (x0, y0); only inside the map's edge
function edPasteAt(x0,y0){const c=ED.paste;if(!c)return;const d=ED.doc,p=d.paint;edPush();const A=p.assets||(p.assets={}),T=A.tex||(A.tex=[]),PC=A.pieces||(A.pieces=[]);
  const tm={};for(const{v,t}of c.tex){let i=T.findIndex(q=>q.id&&q.id===t.id);if(i<0){if(T.length>=250){edMsg('Too many textures: some left bare');continue}T.push(JSON.parse(JSON.stringify(t)));i=T.length-1}tm[v]=i+1}
  for(const q of c.pcs)if(!PC.some(r=>r.id===q.id))PC.push(JSON.parse(JSON.stringify(q)));
  const BL=p.blds||(p.blds=[]),bm={};for(const{v,b}of c.blds){if(BL.length>=50)break;const q=JSON.parse(JSON.stringify(b));for(const D of[...(q.dec||[]),...(q.parts||[])])D.x+=x0;BL.push(q);bm[v]=BL.length}
  const R=[x0,y0,c.w,c.h],E=edEdits();E.add=E.add.filter(q=>!edIn(q.x,q.y,R));E.del=E.del.filter(q=>!edIn(q[1],q[2],R));p.items=(p.items||[]).filter(it=>it.x==null||!edIn(Math.floor(it.x),Math.floor(it.y),R));
  const ok=(x,y)=>x>=0&&y>=0&&x<d.W&&y<d.H;
  for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++){const X=x0+x,Y=y0+y;if(!ok(X,Y))continue;const k=X+Y*d.W,i=x+y*c.w,inn=edInside(X,Y);if(inn)ED.Z[k]=c.Z[i];
    for(const n of ED_LAY){if(!inn&&n!=='es')continue/* only the edge style reaches past the map's edge */;let v=c.lay[n]?c.lay[n][i]:0;if(n==='g'&&v)v=tm[v]||0;if(n==='bd'&&v)v=bm[v]||0;ED.lay[n][k]=v}}
  for(const L of c.lines){const q=JSON.parse(JSON.stringify(L));q.p=q.p.map(([x,y])=>[x+x0,y+y0]);if(!q.p.every(([x,y])=>ok(x,y)))continue;if(q.tex!=null)q.tex=(tm[q.tex+1]||1)-1;p.lines.push(q)}
  for(const q of c.add)if(edInside(q.x+x0,q.y+y0))E.add.push({...q,x:q.x+x0,y:q.y+y0});for(const it of c.items)if(edInside(Math.floor(it.x+x0),Math.floor(it.y+y0)))p.items.push({...it,x:it.x+x0,y:it.y+y0});
  ED.area=R;if(!ED.pasteMore)ED.paste=null;edAssetsChanged&&edAssetsChanged();edChanged();edSideDraw();edMsg('Pasted')}
ED_CTRL.c=()=>{const c=edCopy();if(c){ED.clip=c;edMsg('Copied '+c.w+'×'+c.h+' (Ctrl+V to paste)');edSideDraw()}};
ED_CTRL.v=()=>{if(!ED.clip)return edMsg('Nothing copied yet');ED.paste=ED.clip;edTool('area');edMsg('Click where its top-left corner goes (Esc: drop it)')};
ED_KEYS.escape=()=>{if(!ED.paste)return false;ED.paste=null;edDraw()};
// stamps: copies kept for every map in this browser (the database's meta store, 'stamps')
function edStamps(){return edsGet('meta','stamps').then(L=>L||[]).catch(()=>[])}
function edStampsLoad(){edStamps().then(L=>{ED.stamps=L;edSideDraw()})}
ED_PANELS.area={title:'Area & stamps',html(){const R=ED.area,S=ED.stamps;if(!S)setTimeout(edStampsLoad,0);
  return`<p class="note">Box part of the map with Area (A), then Copy (Ctrl+C) and Paste (Ctrl+V: click where its top-left goes). Areas, layers, hand-placed pieces, lights, lines and buildings come along; trees and rocks the fill lays re-roll where it lands.</p>
  <p>${R?`Box: ${R[2]}×${R[3]} tiles`:'No box yet'}${ED.clip?` · copied ${ED.clip.w}×${ED.clip.h}`:''}</p>
  <div class="row"><button data-x="copy">Copy</button><button data-x="paste">Paste</button><label><span><input type="checkbox" data-x="more"${ED.pasteMore?' checked':''}> keep pasting</span></label></div>
  <div class="row"><input id="edStN" placeholder="Stamp name"><button data-x="save">Save copy as stamp</button></div>
  <div class="list">${(S||[]).map((s,i)=>`<div class="it"><button data-x="use" data-i="${i}">${edEsc(s.name)}<i>${s.c.w}×${s.c.h}</i></button><button data-x="sdel" data-i="${i}" title="Delete (click twice)">🗑</button></div>`).join('')||`<p class="note">${S?'No stamps yet. They are kept for every map.':'Loading…'}</p>`}</div>`},
  on(x,b){if(x==='copy')ED_CTRL.c();else if(x==='paste')ED_CTRL.v();else if(x==='more')ED.pasteMore=b.checked;
    else if(x==='save'){const c=ED.clip||edCopy();if(!c)return;ED.clip=c;const n=(document.getElementById('edStN').value||'').trim()||'Stamp '+((ED.stamps||[]).length+1);edStamps().then(L=>{L.push({name:n,c});return edsPut('meta','stamps',L).then(()=>{ED.stamps=L;edSideDraw();edMsg('Stamp "'+n+'" saved')})}).catch(e=>edMsg('Could not save the stamp: '+e.message))}
    else if(x==='use'){const s=(ED.stamps||[])[+b.dataset.i];if(s){ED.clip=s.c;ED_CTRL.v()}}
    else if(x==='sdel'){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Delete?';setTimeout(()=>{delete b.dataset.arm;b.textContent='🗑'},3000);return}const L=(ED.stamps||[]).slice();L.splice(+b.dataset.i,1);edsPut('meta','stamps',L).then(()=>{ED.stamps=L;edSideDraw()})}}};
// the box, and a copy being carried: its areas faint under the pointer, its outline
ED_DRAW.push((g,X,Y,z)=>{const R=ED.area;if(R&&ED.tool==='area'&&!ED.paste){g.strokeStyle='#ffcf5a';g.lineWidth=2;g.setLineDash([5,3]);g.strokeRect(X(R[0]),Y(R[1]),R[2]*z,R[3]*z);g.setLineDash([])}
  const c=ED.paste;if(!c||!ED.hover)return;const x0=Math.floor(ED.hover[0]),y0=Math.floor(ED.hover[1]);g.globalAlpha=.55;
  for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++){const v=c.Z[x+y*c.w];g.fillStyle=c.lay.bd&&c.lay.bd[x+y*c.w]?'#7a6a5a':ED_COL[v];g.fillRect(X(x0+x),Y(y0+y),z,z)}
  g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(X(x0),Y(y0),c.w*z,c.h*z)});ED_DRAW[ED_DRAW.length-1].live=1;
ED_TIP.area=()=>ED.area?'Box: '+ED.area[2]+'×'+ED.area[3]+' · Ctrl+C copies it · Ctrl+V pastes · save it as a stamp in the panel':'Drag a box over part of the map, then Ctrl+C to copy it';
