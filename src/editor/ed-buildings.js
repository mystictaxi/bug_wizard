// MAP EDITOR BUILDINGS: Building (Y) paints the selected building's footprint (layer bd, Ctrl rubs it out); the Buildings panel sets its walls,
// roof, weathering and dressing; Decorate (O) puts the picked decoration or part on its south face at the clicked tile column and the chosen
// storey (Ctrl+click takes the one there away). Read by src/outdoors/painted-buildings.js.
ED_LAY.push('bd');ED.bSel=0;ED.bDec='window';ED.bF=0;
ED_TOOLS.splice(ED_TOOLS.findIndex(t=>t[0]==='erase'),0,['build','Building','Y'],['deco','Decorate','O']);ED_SIDEB.push(['blds','Buildings']);
ED_PCK.push(['decal','Decals'],['landmark','Landmarks']);
const edBlds=()=>ED.doc.paint.blds||(ED.doc.paint.blds=[]);if(!ED_SNAPK.includes('blds'))ED_SNAPK.push('blds');
function edBldNew(){const L=edBlds();if(L.length>=50)return edMsg('50 buildings a map at most');L.push({name:'Building '+(L.length+1),wh:3,wall:'stone',roof:'pitched',rm:'slate',weather:.3,auto:1,dec:[],parts:[]});ED.bSel=L.length-1}
ED_LTOOLS.build={k:'bd',vis:'bd',v:()=>ED.bSel+1};
ED_TOOLDOWN.build=()=>{if(!edBlds().length)edBldNew();return false};
// the building under a click: its footprint there, or the one whose south face is there (just south of it, up its wall's height)
function edBldAt(x,y){const A=ED.lay.bd,Wd=ED.doc.W;for(let d=0;d<=8;d++){const yy=y-d;if(yy<0)break;const v=A[x+yy*Wd];if(v)return{i:v-1,ys:yy}}return null}
const ED_DECK=[['door','Door'],['window','Window'],['stained','Stained glass'],['broken','Broken window'],['shutters','Shutters'],['sign','Sign'],['crack','Crack'],['vent','Vent'],['lantern','Lantern (unlit)']],
  ED_PARTK=[['chimney','Chimney'],['balcony','Balcony'],['porch','Porch'],['stairs','Outside stairs']];
// a part stands against a wall: click the tile just outside the wall (any side), or the roof for a chimney on it; it keeps that side
function edPartAt(x,y,k){const A=ED.lay.bd,Wd=ED.doc.W,v=A[x+y*Wd];if(v)return k==='chimney'?{i:v-1,s:'r'}:null;for(const[dx,dy,s]of[[0,-1,'s'],[-1,0,'e'],[1,0,'w'],[0,1,'n']]){const q=A[x+dx+(y+dy)*Wd];if(q)return{i:q-1,s}}return null}
ED_TOOLDOWN.deco=(e,fx,fy,x,y)=>{const part=ED_PARTK.some(p=>p[0]===ED.bDec);
  if(part){const Ls=edBlds();if(ED.alt){for(const B of Ls){const i=(B.parts||[]).findIndex(P=>P.x===x&&(P.y===y||P.y==null));if(i>=0){edPush();B.parts.splice(i,1);edChanged();edSideDraw();return}}return edMsg('No part of yours on that tile')}
    const h=edPartAt(x,y,ED.bDec);if(!h)return edMsg(ED.bDec==='chimney'?'Click the tile just outside a wall, or on the roof':'Click the tile just outside the wall it goes against');if(ED.bDec==='porch'&&h.s!=='s')return edMsg('A porch goes in front of the south wall (the one facing you), by its door');
    const B=Ls[h.i];edPush();const L=B.parts||(B.parts=[]);for(let i=L.length-1;i>=0;i--)if(L[i].x===x&&L[i].y===y)L.splice(i,1);L.push({k:ED.bDec,x,y,s:h.s,f:Math.max(1,ED.bF)});ED.bSel=h.i;edChanged();edSideDraw();return}
  const h=edBldAt(x,y);if(!h)return edMsg('Click on a building (its footprint), at the tile column you want');const B=edBlds()[h.i];if(!B)return;edPush();const L=B.dec||(B.dec=[]);
  if(ED.alt){const i=L.findIndex(D=>D.x===x&&(D.f||0)===ED.bF);if(i>=0)L.splice(i,1);else edMsg('Nothing of yours there (the automatic dressing goes off with its tick box)')}
  else{for(let i=L.length-1;i>=0;i--)if(L[i].x===x&&(L[i].f||0)===ED.bF)L.splice(i,1);L.push({k:ED.bDec,x,f:ED.bF})}ED.bSel=h.i;edChanged();edSideDraw()};
ED_PANELS.blds={title:'Buildings',after(){edDecThumbs()},html(){const L=edBlds(),B=L[ED.bSel],sel=(f,v,opts)=>`<select data-f="${f}">${opts.map(([k,n])=>`<option value="${k}"${String(v)===String(k)?' selected':''}>${n}</option>`).join('')}</select>`,decs=[...ED_DECK,...edPcs().filter(q=>q.kind==='decal').map(q=>['c:'+q.id,q.name||'mine'])];
  return`<div class="row"><button data-x="bnew">New building</button>${L.length?sel('bsel',ED.bSel,L.map((b,i)=>[i,edEsc(b.name)])):''}</div>
  ${B?`${edOnly('build')?`<p class="note">Paint its footprint with Building (Y); Ctrl+drag rubs it out. A storey is ${BLD.floor} levels, the same levels as the Height brush: a level-3 cliff meets the eaves of a one-storey house.</p>
  <label>Name<input data-f="name" value="${edEsc(B.name)}"></label>
  <div class="row"><label>Wall height${sel('wh',B.wh,[...([3,6].includes(+B.wh)?[]:[[B.wh,B.wh+' levels (old)']]),[3,'1 storey (3 levels)'],[6,'2 storeys (6 levels)']])}</label><label>Roof${sel('roof',B.roof,[['pitched','Pitched'],['flat','Flat'],['cone','Cone'],['collapsed','Fallen in'],['none','None (open)']])}</label></div>
  <div class="row"><label>Walls${sel('wall',B.wimg?'own':B.wall,[['stone','Stone'],['plank','Planks'],['plaster','Plaster and timber'],...(B.wimg?[['own','Your PNG']]:[])])}</label><button data-x="wload">Own PNG…</button><button data-x="wexp">Export</button></div>
  <div class="row"><label>Roofing${sel('rm',B.rimg?'own':B.rm,[['slate','Slate'],['thatch','Thatch'],['tile','Clay tiles'],...(B.rimg?[['own','Your PNG']]:[])])}</label><button data-x="rload">Own PNG…</button><button data-x="rexp">Export</button></div>
  <label>Weathering (ivy, moss, cracks, rubble)<input type="range" min="0" max="1" step=".05" data-f="weather" value="${B.weather||0}"></label>
  <label><span><input type="checkbox" data-f="auto"${B.auto!==0?' checked':''}> dress it by the wall rhythm rule (door, windows, lantern)</span></label>
  <div class="row"><button data-x="bdel">Delete building</button></div>`:''}
  ${edOnly('deco')?`<p class="note">Decorate (O): pick one, choose the storey, click the building at a tile column. Ctrl+click takes yours away. Never stretched. Parts (chimney, balcony, porch, stairs) stand out: click the tile just outside the wall they go against (a chimney also on the roof).</p>
  <div class="grid" id="edDecG">${[...decs,...ED_PARTK].map(([k,n])=>`<button data-x="bpick" data-k="${edEsc(k)}"${k===ED.bDec?' class="on"':''}><canvas data-dec="${edEsc(k)}" width="24" height="36"></canvas>${edEsc(n)}</button>`).join('')}</div>
  <div class="row"><label>Storey${sel('bf',ED.bF,[[0,'Ground'],[1,'First'],[2,'Second']])}</label></div>
  <p class="note">On this building (yours; the automatic dressing comes from the tick box):</p><div class="list">${[...(B.dec||[]).map((D,i)=>['dec',i,D]),...(B.parts||[]).map((D,i)=>['parts',i,D])].map(([L,i,D])=>`<div class="it"><button data-x="bgo" data-x0="${D.x}">${edEsc(edDecName(D.k))}<i>${L==='dec'?'column '+(D.x-PM_M)+', '+['ground','first','second'][D.f||0]+' storey':D.s?({r:'on the roof',s:'south wall',n:'north wall',e:'east wall',w:'west wall'}[D.s]):'column '+(D.x-PM_M)}</i></button><button data-x="brm" data-l="${L}" data-i="${i}" title="Remove">✕</button></div>`).join('')||'<p class="note">Nothing yet.</p>'}</div>
  <p class="note">Your own decorations: Props, Decals tab (pure magenta #ff00ff shows as the dark inside).</p>
  <div class="row"><button data-x="bclr">Clear yours</button></div>`:''}`:'<p class="note">No buildings yet.</p>'}
  ${edOnly('build')?'<p class="note">A whole building as one picture: Props, Landmarks tab. Walk behind either and a see-through circle opens round him.</p>':''}`},
  on(x,b){const L=edBlds(),B=L[ED.bSel];
    if(x==='bnew'){edPush();edBldNew();edTool('build');edSideDraw()}
    else if(x==='wload'||x==='rload')edPickPng().then(P=>{const q=P[0];if(!q||!B)return;edPush();B[x==='wload'?'wimg':'rimg']=q.u;edChanged();edSideDraw()});
    else if(x==='wexp'||x==='rexp'){if(!B)return;const w=x==='wexp',c=w?(B.wimg?null:bldWallTex(B.wall)):(B.rimg?null:bldRoofTex(B.rm));edSaveFile((w?'wall-':'roof-')+(w?B.wall:B.rm)+'.png',c?c.toDataURL('image/png'):B[w?'wimg':'rimg'])}
    else if(x==='bpick'){ED.bDec=b.dataset.k;edTool('deco');edSideDraw()}
    else if(x==='brm'){if(!B)return;edPush();B[b.dataset.l].splice(+b.dataset.i,1);edChanged();edSideDraw()}
    else if(x==='bgo'){if(!B)return;const L=edBldList(ED.bSel);if(L.length)edLook(+b.dataset.x0+.5,Math.max(...L.map(k=>Math.floor(k/ED.doc.W)))+.5)}
    else if(x==='bclr'){if(!B)return;edPush();B.dec=[];B.parts=[];edChanged();edSideDraw()}
    else if(x==='bdel'){if(!B)return;if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Delete?';setTimeout(()=>{delete b.dataset.arm;b.textContent='Delete building'},3000);return}edBldDel(ED.bSel)}},
  input(t){const f=t.dataset.f,L=edBlds(),B=L[ED.bSel];if(f==='bsel'){ED.bSel=+t.value;return edSideDraw()}if(f==='bdec'){ED.bDec=t.value;edTool('deco');return}if(f==='bf'){ED.bF=+t.value;edTool('deco');return}if(!B)return;
    if(f==='name')B.name=t.value;else if(f==='wh')B.wh=+t.value;else if(f==='roof')B.roof=t.value;else if(f==='weather')B.weather=+t.value;else if(f==='auto')B.auto=t.checked?1:0;
    else if(f==='wall'){if(t.value!=='own'){B.wall=t.value;delete B.wimg}}else if(f==='rm'){if(t.value!=='own'){B.rm=t.value;delete B.rimg}}edChanged(f==='name'?1:0)}};
// the plain view: each footprint in its roofing's colour, its outline, the selected one gold; the south edge ticked where yours are
ED_DRAW.push((g,X,Y,z,d,RV)=>{if(edHid('bd'))return;const A=ED.lay.bd;if(!A||!A.some(v=>v))return;const L=edBlds(),Wd=d.W;
  for(let y=0;y<d.H;y++)for(let x=0;x<Wd;x++){const v=A[x+y*Wd];if(!v)continue;const B=L[v-1];if(!RV){g.fillStyle=(BLD.ROOF[B&&B.rm]||BLD.ROOF.slate)[2];g.fillRect(X(x),Y(y),z,z)}
    g.fillStyle=v-1===ED.bSel?'#ffcf5a':'#000';const lw=Math.max(1,z*.1);if(A[x-1+y*Wd]!==v)g.fillRect(X(x),Y(y),lw,z);if(A[x+1+y*Wd]!==v)g.fillRect(X(x+1)-lw,Y(y),lw,z);if(y>0&&A[x+(y-1)*Wd]!==v)g.fillRect(X(x),Y(y),z,lw);if(A[x+(y+1)*Wd]!==v){g.fillRect(X(x),Y(y+1)-lw,z,lw*2);
      if(B&&z>=5)for(const D of[...(B.dec||[]),...(B.parts||[]).filter(P=>P.y==null)])if(D.x===x){g.fillStyle='#e0b070';g.fillRect(X(x)+z*.3,Y(y+1)-z*.35,z*.4,z*.3)}}}
  for(const B of L)for(const P of B.parts||[])if(P.y!=null){g.fillStyle='#e0b070';g.strokeStyle='#000';g.fillRect(X(P.x)+z*.2,Y(P.y)+z*.2,z*.6,z*.6);g.strokeRect(X(P.x)+z*.2,Y(P.y)+z*.2,z*.6,z*.6)}});
// take a building away whole (its footprint and its record; the later ones' numbers close up)
function edBldDel(i){const L=edBlds();if(!L[i])return;edPush();L.splice(i,1);const A=ED.lay.bd;for(let k=0;k<A.length;k++){if(A[k]===i+1)A[k]=0;else if(A[k]>i+1)A[k]--}ED.bSel=Math.max(0,Math.min(ED.bSel,L.length-1));edChanged();edSideDraw()}
// Erase on a building deletes it; Select on one picks it and opens its panel (a piece standing there comes first)
ED_TOOLDOWN.erase0=(e,fx,fy,x,y)=>{if(e.shiftKey||edHit(fx,fy)||edHid('bd')||edLock('bd'))return false;const v=ED.lay.bd[x+y*ED.doc.W];if(!v)return false;const n=(edBlds()[v-1]||{}).name;edBldDel(v-1);edMsg('Removed '+(n||'the building')+' (Ctrl+Z brings it back)')};
ED_TOOLDOWN.select=(e,fx,fy,x,y)=>{if(edHit(fx,fy)||edHid('bd'))return false;const v=ED.lay.bd[x+y*ED.doc.W];if(!v)return false;ED.sel=null;ED.bSel=v-1;if(!edLock('bd'))ED.drag={bmove:v,lx:x,ly:y}/* drag it to move it */;if(ED.side!=='blds')edSide('blds');else edSideDraw();edDraw()};
ED_TIP.build=()=>{const B=edBlds()[ED.bSel];return'Paint the footprint of '+(B?B.name:'a new building')+' · Ctrl+drag rubs it out · New building in the panel starts another'};
ED_TIP.deco=(x,y)=>{if(ED_PARTK.some(p=>p[0]===ED.bDec)){const n=(ED_PARTK.find(p=>p[0]===ED.bDec)||[])[1].toLowerCase(),h=x>=0&&edPartAt(x,y,ED.bDec);return h?'Click to put the '+n+' here, against '+(h.s==='r'?'the roof':'the '+{s:'south',n:'north',e:'east',w:'west'}[h.s]+' wall')+' · Ctrl+click takes one away':'Click the tile just outside a wall for the '+n+(ED.bDec==='chimney'?', or on the roof':'')+(ED.bDec==='balcony'?' (its storey: Storey in the panel)':'')}const h=x>=0&&edBldAt(x,y),k=(ED_DECK.concat(ED_PARTK).find(q=>q[0]===ED.bDec)||[0,'it'])[1].toLowerCase();return h?'Click to put a '+k+' on '+(edBlds()[h.i]||{}).name+' at this column · Ctrl+click removes the one here':'Pick what to put on in the Buildings panel, then click a building at the column you want'};
function edDecName(k){const q=ED_DECK.concat(ED_PARTK).find(q=>q[0]===k);if(q)return q[1];if(String(k).startsWith('c:'))return(edPc(k.slice(2))||{}).name||'yours';return k}
function edBldList(i){const A=ED.lay.bd,out=[];for(let k=0;k<A.length;k++)if(A[k]===i+1)out.push(k);return out}
// the palette's little pictures: each decoration as the building draws it (parts: a plain sketch)
function edDecThumbs(){const B=edBlds()[ED.bSel];if(!B)return;for(const c of document.querySelectorAll('#edDecG canvas[data-dec]')){const k=c.dataset.dec,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;let a=null;
  try{if(!ED_PARTK.some(q=>q[0]===k))a=bldDecArt(k,B);a=a&&a.c}catch(e){}if(a&&a.width){const s=Math.min(c.width/a.width,c.height/a.height);g.drawImage(a,(c.width-a.width*s)/2,(c.height-a.height*s)/2,a.width*s,a.height*s)}else{g.fillStyle='#8a6a4a';g.font='18px sans-serif';g.textAlign='center';g.fillText({chimney:'▮',balcony:'╤',porch:'⌂',stairs:'◿'}[k]||'?',12,24)}}}
