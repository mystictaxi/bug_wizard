// MAP EDITOR PANELS AND LAYERS: the side panel (maps list, map settings, layers, and the panels later tools add to ED_PANELS), the painted layers
// beside the areas (ED.lay: one small number a tile each, saved run-length coded in paint.L), resizing a map, the shortcut sheet.
const ED_LAY=['g','h','hl','mc','pg','pr','pf','pm','es']/* ground texture, height, hills, mist cleared, plants (grass, reeds, flowers, mushrooms), edge style */;
const ED_VIS=[['g','Ground textures'],['pl','Plants'],['h','Height'],['mc','Mist'],['pc','Rocks, trees, props'],['ln','Trails and streams'],['bd','Buildings'],['ev','Marks']];
const ED_PANELS={};/* name -> {title, html(), on(e)} */
function edLayLoad(){const d=ED.doc,n=d.W*d.H,S=d.paint.L||{};ED.lay={};for(const k of ED_LAY)ED.lay[k]=pmUnrle(S[k]||'',n)}
function edLaySave(){const d=ED.doc,S=d.paint.L={};for(const k of ED_LAY){const A=ED.lay&&ED.lay[k];if(A&&A.some(v=>v))S[k]=pmRle(A)}if(!Object.keys(S).length)delete d.paint.L}
const edHid=k=>ED.hide&&ED.hide[k],edLock=k=>ED.lockL&&ED.lockL[k];
// ---- the side panel
function edSide(name){const el=document.getElementById('edSide');if(!el)return;if(!name||ED.side===name&&el.dataset.open){ED.side=null;el.hidden=true;delete el.dataset.open;edBarSync();return}
  ED.side=name;el.hidden=false;el.dataset.open=1;edSideDraw();edBarSync()}
function edSideDraw(){const el=document.getElementById('edSide'),P=ED_PANELS[ED.side];if(!el||!P||el.hidden)return;el.innerHTML=`<div class="hd"><b>${P.title}</b><button data-x="close">✕</button></div>`+P.html();if(P.after)P.after()}
function edBarSync(){for(const b of document.querySelectorAll('#edBar [data-side]'))b.classList.toggle('on',b.dataset.side===ED.side)}
function edSideClick(e){const b=e.target.closest('[data-x]');if(!b)return;if(b.dataset.x==='close')return edSide(null);const P=ED_PANELS[ED.side];if(P&&P.on)P.on(b.dataset.x,b,e)}
function edSideInput(e){if(e.type==='change'&&e.target.id==='edSN'){const u=edUniqName(e.target.value||'Untitled',ED.doc._id);if(u!==e.target.value){e.target.value=u;ED.doc.name=u;edChanged(1);edMapsRefresh();edMsg('Another map already had that name: this one is now "'+u+'"')}}const P=ED_PANELS[ED.side];if(P&&P.input)P.input(e.target)}
const edEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
// ---- maps: every map in this browser
// a name no other saved map uses: "New forest", then "New forest 2", "New forest 3"...
function edUniqName(base,id){const used=new Set((ED.mapList||[]).filter(m=>m._id!==id).map(m=>(m.name||'Untitled').toLowerCase()));base=String(base).trim()||'Untitled';
  if(!used.has(base.toLowerCase()))return base;const root=base.replace(/ \d+$/,'');for(let i=2;;i++){const n=root+' '+i;if(!used.has(n.toLowerCase()))return n}}
// where this save was made, so the same map opened on two devices can be told apart
function edDevice(){const u=navigator.userAgent||'';return/iPhone|iPad|Android|Mobile/i.test(u)?'phone or tablet':/Windows/i.test(u)?'Windows PC':/Mac/i.test(u)?'Mac':/Linux/i.test(u)?'Linux PC':'this device'}
function edWhen(t){if(!t)return'never saved';const d=new Date(t),n=new Date(),same=d.toDateString()===n.toDateString(),h=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});return same?'today '+h:d.toLocaleDateString([],{month:'short',day:'numeric'})+' '+h}
const ED_KINDS=[['Outdoors',()=>ED_SIZES],['Indoors',()=>ED_IN_SIZES]];
function edSizeOpts(k){return ED_KINDS[k][1]().map(([n,w,h],i)=>`<option value="${i}"${i===1?' selected':''}>${n} ${w}×${h}</option>`).join('')}
ED_PANELS.maps={title:'Maps',html(){const L=ED.mapList||[],cnt={};for(const m of L){const k=(m.name||'Untitled').toLowerCase();cnt[k]=(cnt[k]||0)+1}
  return`<div class="row"><select id="edNk"><option value="0">Outdoors</option><option value="1">Indoors</option></select><select id="edNs">${edSizeOpts(0)}</select><button data-x="new">New map</button></div>
  <div class="row"><button data-x="dup">Duplicate this one</button><button data-x="folder">Project folder…</button></div>${EDS.dir?`<p class="note">Saving to folder “${edEsc(EDS.dir.name)}”</p>`:''}
  <div class="list">${L.map(m=>{const cur=m._id===ED.doc._id,nm=edEsc(m.name||'Untitled'),dup=cnt[(m.name||'Untitled').toLowerCase()]>1;return`<div class="it${cur?' cur':''}"><button data-x="open" data-id="${m._id}">${nm}<i>${m.paint&&m.paint.inn?'indoors ':''}${m.W-2*PM_M}×${m.H-2*PM_M}</i>${dup?'<i class="dupn">same name as another</i>':''}<br><i class="when">${cur?'open now · ':''}saved ${edWhen(m._t)}${m._dev?' on '+edEsc(m._dev):''}</i></button>${cur?'':`<button data-x="del" data-id="${m._id}" title="Delete “${nm}” (click twice)">🗑</button>`}</div>`}).join('')||'<p class="note">Loading…</p>'}</div>`},
  input(t){if(t.id==='edNk')document.getElementById('edNs').innerHTML=edSizeOpts(+t.value)},
  on(x,b){if(x==='new'){edSave();const k=+document.getElementById('edNk').value,i=+document.getElementById('edNs').value;let d;
      if(k===1){const[,w,h]=ED_IN_SIZES[i];d=inNewDoc(w,h,'New interior')}else{const[n,w,h]=ED_SIZES[i];d=edNew(w,h,'New '+n.toLowerCase()+' forest')}
      d.name=edUniqName(d.name);edLoad(d);edSave();edMapsRefresh();if(k===1){edTool('room');edMsg('A new interior: drag a box to make the first room')}else{edFill();edMsg('New map started: '+d.name)}}
    else if(x==='dup'){edSave();const d=JSON.parse(JSON.stringify(ED.doc));d._id=edsId();d.name=edUniqName((d.name||'Map')+' copy');edLoad(d);edSave();edMapsRefresh();edMsg('Duplicated as '+d.name)}
    else if(x==='open'){edSave();edsGet('maps',b.dataset.id).then(d=>{if(d){edLoad(d);edSave();edMapsRefresh();edFill()}})}
    else if(x==='del'){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Delete?';setTimeout(()=>{delete b.dataset.arm;b.textContent='🗑'},3000);return}edcDel(b.dataset.id);edsDel('maps',b.dataset.id).then(edMapsRefresh)}
    else if(x==='folder')edsDirPick().then(edSideDraw)}};
function edMapsRefresh(){edsAll().then(L=>{ED.mapList=L;edSideDraw()}).catch(()=>{ED.mapList=[];edSideDraw()})}
// ---- the map's own settings
ED_PANELS.map={title:'Map settings',html(){const d=ED.doc,p=d.paint,mi=p.mist||{on:1,amt:1};return`<label>Name<input id="edSN" value="${edEsc(d.name)}"></label>
  <label>Size (tiles)<span class="row"><input id="edSW" type="number" min="16" max="400" value="${d.W-2*PM_M}"> × <input id="edSH" type="number" min="16" max="400" value="${d.H-2*PM_M}"><button data-x="resize">Resize</button></span></label><p class="note">Resizing keeps the map centred; anything outside the new size is cut off (Undo brings it back).</p>
  <label><input type="checkbox" id="edMO"${mi.on!==0?' checked':''}> Mist over the map</label><label>Mist thickness <input id="edMA" type="range" min="0.2" max="2" step="0.1" value="${mi.amt==null?1:mi.amt}"></label><p class="note">Paint where it's clear with the Clear mist brush (M).</p>
  <label><input type="checkbox" id="edRN"${p.rain?' checked':''}> Rain and storm (the bog's showers and lightning)</label>
  <label><input type="checkbox" id="edGR"${p.gear?' checked':''}> All gear in the bag (for testing)</label><p class="note">Play starts with every ring, core, rune stone and piece of gear in the bag and all six sockets of the staff open. Pause to put them on.</p>
  <label>Moonlight <input id="edML" type="range" min="0" max="1" step="0.05" value="${p.moon||0}"></label><p class="note">0: only the torch lights the ground. Higher: the moon lifts the dark everywhere.</p>`},
  on(x){if(x==='resize'){const w=+document.getElementById('edSW').value,h=+document.getElementById('edSH').value;if(w>=16&&h>=16&&w<=400&&h<=400){edPush();edResize(w,h);edFit();edChanged();edSideDraw()}}},
  input(t){const p=ED.doc.paint;if(t.id==='edSN'){ED.doc.name=t.value;edChanged(1)}else if(t.id==='edMO'||t.id==='edMA'){p.mist={on:document.getElementById('edMO').checked?1:0,amt:+document.getElementById('edMA').value};edChanged()}else if(t.id==='edML'){p.moon=+t.value;edChanged()}else if(t.id==='edRN'){p.rain=t.checked?1:0;edChanged()}else if(t.id==='edGR'){p.gear=t.checked?1:0;edChanged()}}};
// ---- layers: hide or lock each kind of thing
ED_PANELS.layers={title:'Layers',html(){return`<table class="lay"><tr><th></th><th>show</th><th>lock</th></tr>${ED_VIS.map(([k,n])=>`<tr><td>${n}</td><td><input type="checkbox" data-x="hide" data-k="${k}"${edHid(k)?'':' checked'}></td><td><input type="checkbox" data-x="lock" data-k="${k}"${edLock(k)?' checked':''}></td></tr>`).join('')}</table><p class="note">A hidden or locked layer can't be painted or picked.</p>`},
  on(x,b){const k=b.dataset.k;if(x==='hide'){ED.hide=ED.hide||{};ED.hide[k]=!b.checked}else if(x==='lock'){ED.lockL=ED.lockL||{};ED.lockL[k]=b.checked}edDraw()}};
// ---- resize: the map stays centred; everything placed moves with it
function edResize(w,h){const d=ED.doc,W0=d.W,H0=d.H,W1=w+2*PM_M,H1=h+2*PM_M,dx=Math.round((W1-W0)/2),dy=Math.round((H1-H0)/2),F=d.paint.fill,Z0=F&&pmDecode(F.z,W0*H0),mv=(A,def)=>{const B=new Uint8Array(W1*H1);if(def)B.fill(def);for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const X1=x+dx,Y1=y+dy;if(X1>=0&&Y1>=0&&X1<W1&&Y1<H1)B[X1+Y1*W1]=A[x+y*W0]}return B};
  ED.Z=mv(ED.Z);for(let y=0;y<H1;y++)for(let x=0;x<W1;x++)if(x<PM_M||y<PM_M||x>=W1-PM_M||y>=H1-PM_M)ED.Z[x+y*W1]=0;for(const k of ED_LAY)ED.lay[k]=mv(ED.lay[k]);
  d.W=W1;d.H=H1;const sh=p=>{p[0]+=dx;p[1]+=dy};for(const L of d.paint.lines)L.p.forEach(sh);sh(d.start);sh(d.supply);const E=d.paint.edits;if(E){for(const q of E.del){q[1]+=dx;q[2]+=dy}for(const q of E.add){q.x+=dx;q.y+=dy}}
  for(const M of Object.values(d.paint.play||{}))if(Array.isArray(M))for(const q of M){q.x+=dx;q.y+=dy;if(q.px!=null)q.px+=dx;if(q.py!=null)q.py+=dy}/* the Play marks */
  for(const it of d.paint.items||[]){if(it.x!=null){it.x+=dx;it.y+=dy}if(it.p)it.p.forEach(sh)}d.regions[0].rects=[[PM_M,PM_M,w,h]];if(F)d.paint.fill={z:pmEncode(mv(Z0)),...Object.fromEntries(['t','r','s'].map(k=>[k,(F[k]||[]).map(q=>[q[0]+dx,q[1]+dy,...q.slice(2)])]))};ED.fill=null}
// ---- the shortcut sheet (?)
function edKeys(){let el=document.getElementById('edKeys');if(el){el.remove();return}el=document.createElement('div');el.id='edKeys';
  const rows=[...edTools().map(([k,n,h])=>[h,n]),['[ ]','brush smaller / bigger'],['Shift+drag','paint a rectangle'],['Ctrl+Z / Ctrl+Y','undo / redo'],['Ctrl+C / Ctrl+V','copy / paste an area (box it with Area, A, first)'],['Delete','delete whatever is selected'],['Click again','Select: the thing beneath, on the same spot'],['Ctrl+click','Select: delete what is there'],['L','next look for the selected tree or rock'],['Tab','real view (the game\'s graphics)'],['` (hold)','real view: show the lines and marks for a moment'],['P / Shift+P','play / play from the cursor'],['P (in the game)','back to the editor'],['Esc (in the game)','pause: the gear page'],['Space+drag, right drag','pan'],['wheel','zoom'],['?','this sheet']];
  el.innerHTML=`<b>Keys</b><table>${rows.map(([a,b])=>`<tr><td><kbd>${edEsc(a)}</kbd></td><td>${edEsc(b)}</td></tr>`).join('')}</table><button>Close</button>`;el.addEventListener('click',e=>{if(e.target.tagName==='BUTTON')el.remove()});document.getElementById('edWrap').appendChild(el)}
// hooks the later tools fill in: overlays drawn over the map, keys, pointer-down handlers, side-panel buttons
const ED_DRAW=[],ED_KEYS={},ED_TOOLDOWN={},ED_SIDEB=[],ED_CTRL={}/* Ctrl+key */;
const ED_TOOLPANEL={tex:'tex',piece:'pcs',plant:'pcs',height:'hts',ramp:'hts',hill:'hts',edge:'edg',fence:'edg',bridge:'edg',fall:'edg',stream:'edg',build:'blds',deco:'blds',start:'play',area:'area'}/* tool -> the panel holding its settings */;
// the cleared mist: pale hatching over those tiles
ED_DRAW.push((g,X,Y,z,d)=>{if(edHid('mc'))return;const A=ED.lay.mc,on=(ED.doc.paint.mist||{}).on!==0;if(!on&&ED.tool!=='mistc')return;g.fillStyle=on?'rgba(150,190,255,.28)':'rgba(150,190,255,.12)';
  for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++)if(A[x+y*d.W]){g.fillRect(X(x),Y(y),z,z)}});
