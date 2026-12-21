// MAP EDITOR IMAGES: the map's own pictures (paint.assets: ground textures, rocks, trees, plants, props), loaded as images once
const edImg=pmImg;/* one image cache with the game (src/outdoors/painted-ground.js) */
function edAssetsLoad(){for(const B of ED.doc.paint.blds||[]){edImg(B.wimg);edImg(B.rimg)}const A=ED.doc.paint.assets;if(!A)return;for(const T of A.tex||[])(T.img||[]).forEach(edImg);for(const Q of A.pieces||[]){edImg(Q.img);edImg(Q.can)}edImg(A.cliff)}
function edAssetsChanged(quiet){if(!ED.doc)return;if(!quiet)edChanged();else edDraw();edSideDraw()}
// a file to the viewer's computer: inside the hosted page through its downloads permission, else a plain download link
async function edSaveFile(name,data){let bytes=data;if(typeof data==='string'&&data.startsWith('data:'))bytes=edsB64(data);
  if(window.top!==window&&window.claude&&window.claude.use){try{const dl=await window.claude.use('downloads');if(dl){await dl.save({filename:name,data:bytes});return}}catch(e){edMsg('Save refused: '+(e.message||e));return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:name.endsWith('.png')?'image/png':'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function edAssets(){const p=ED.doc.paint;return p.assets||(p.assets={tex:[],pieces:[]})}
// pick PNG files: each comes back as a data URL with its size
function edPickPng(multi){return new Promise(res=>{const f=document.createElement('input');f.type='file';f.accept='image/png';f.multiple=!!multi;f.onchange=async()=>{const out=[];for(const fl of f.files){const u=await edsUrl(fl),I=new Image();await new Promise(r=>{I.onload=r;I.onerror=r;I.src=u});out.push({u,w:I.naturalWidth,h:I.naturalHeight,name:fl.name.replace(/\.png$/i,'')})}res(out)};f.click()})}
function edTexCanvas(T,sz){const L=pmTexSrc(T),c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#000';g.fillRect(0,0,sz,sz);if(L){const I=L[0],w=I.width||I.naturalWidth,h=I.height||I.naturalHeight;for(let y=0;y<sz;y+=h*2)for(let x=0;x<sz;x+=w*2)g.drawImage(I,x,y,w*2,h*2)}return c}
// ---- ground textures: the panel, the brush (U), trails given one
ED.texSel=0;ED.trailTex=null;
ED_LTOOLS.tex={k:'g',v:()=>ED.texSel+1,vis:'g'};ED_TOOLS.splice(ED_TOOLS.findIndex(t=>t[0]==='erase'),0,['tex','Texture','U']);ED_SIDEB.push(['tex','Textures']);
ED_PANELS.tex={title:'Ground textures',html(){const T=edAssets().tex;return`<p class="note">PNG, seamless on all sides, one pixel per art pixel, 16–64 px (multiples of 16). A dark background, not see-through. Paint with U; Ctrl+drag paints bare ground back.</p>
  <div class="row"><button data-x="load">Load PNG…</button><button data-x="bi" data-b="moss">+ Moss</button><button data-x="bi" data-b="earth">+ Earth clods</button></div>
  <div class="list">${T.map((t,i)=>`<div class="tx${i===ED.texSel?' cur':''}" style="border:1px solid ${i===ED.texSel?'#c9a14a':'#3a3f50'};border-radius:6px;padding:6px;display:flex;flex-direction:column;gap:4px">
    <div class="row"><canvas data-tx="${i}" width="48" height="48" style="width:48px;height:48px;image-rendering:pixelated"></canvas><button data-x="sel" data-i="${i}">${i===ED.texSel&&ED.tool==='tex'?'Painting':'Paint with it'}</button></div>
    <label>Name<input data-f="name" data-i="${i}" value="${edEsc(t.name)}"></label><div class="row"><label>Rank<input type="number" data-f="rank" data-i="${i}" value="${t.rank==null?i:t.rank}" style="width:52px"></label><label><span><input type="checkbox" data-f="flip" data-i="${i}"${t.flip===0?'':' checked'}> mirror some blocks</span></label></div>
    <div class="row">${t.bi?'<i>built in</i>':`<span>${(t.img||[]).length} picture${(t.img||[]).length>1?'s':''}</span><button data-x="var" data-i="${i}"${(t.img||[]).length>=4?' disabled':''}>+ Variant</button>`}<button data-x="exp" data-i="${i}">Export</button><button data-x="del" data-i="${i}">Delete</button></div></div>`).join('')||'<p class="note">No textures yet.</p>'}</div>
  <label>New trails use<select data-f="trail"><option value="">plain ground</option>${T.map((t,i)=>`<option value="${i}"${ED.trailTex===i?' selected':''}>${edEsc(t.name)}</option>`).join('')}</select></label><button data-x="alltr">Give every trail that texture</button>
  <p class="note">Higher rank creeps over lower where two meet.</p>`},
  on(x,b){const A=edAssets(),T=A.tex,i=+b.dataset.i;
    if(x==='load')edPickPng(1).then(L=>{for(const q of L){if(q.w<8||q.h<8||q.w>256||q.h>256){edMsg(q.name+': '+q.w+'×'+q.h+' is too big or small');continue}if(q.w%16||q.h%16)edMsg(q.name+' is '+q.w+'×'+q.h+': multiples of 16 line up with the tiles best');T.push({id:edsId(),name:q.name,rank:T.length,img:[q.u]})}ED.texSel=T.length-1;ED.tool='tex';edAssetsChanged()});
    else if(x==='bi'){T.push({id:edsId(),name:PMG_BI[b.dataset.b].name,rank:T.length,bi:b.dataset.b});ED.texSel=T.length-1;ED.tool='tex';edAssetsChanged()}
    else if(x==='sel'){ED.texSel=i;ED.tool='tex';edSideDraw();edDraw()}
    else if(x==='var')edPickPng(1).then(L=>{for(const q of L)if(T[i].img.length<4)T[i].img.push(q.u);edAssetsChanged()});
    else if(x==='exp'){const L=pmTexSrc(T[i]);if(!L)return;L.forEach((I,v)=>{const c=document.createElement('canvas');c.width=I.width||I.naturalWidth;c.height=I.height||I.naturalHeight;c.getContext('2d').drawImage(I,0,0);edSaveFile((T[i].name||'texture').toLowerCase().replace(/[^a-z0-9]+/g,'-')+(v?'-'+(v+1):'')+'.png',c.toDataURL('image/png'))})}
    else if(x==='del'){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Delete?';setTimeout(()=>{delete b.dataset.arm;b.textContent='Delete'},3000);return}edPush();T.splice(i,1);const g=ED.lay.g;for(let k=0;k<g.length;k++){if(g[k]===i+1)g[k]=0;else if(g[k]>i+1)g[k]--}
      for(const Ln of ED.doc.paint.lines)if(Ln.tex!=null){if(Ln.tex===i)delete Ln.tex;else if(Ln.tex>i)Ln.tex--}ED.texSel=Math.max(0,Math.min(ED.texSel,T.length-1));edAssetsChanged()}
    else if(x==='alltr'){edPush();for(const Ln of ED.doc.paint.lines)if(Ln.k==='trail'){if(ED.trailTex==null)delete Ln.tex;else Ln.tex=ED.trailTex}edChanged();edMsg('Trails updated')}},
  input(t){const T=edAssets().tex,i=+t.dataset.i;if(t.dataset.f==='name'){T[i].name=t.value;edChanged(1)}else if(t.dataset.f==='rank'){T[i].rank=+t.value;edTexDirty()}else if(t.dataset.f==='flip'){T[i].flip=t.checked?1:0;edTexDirty()}else if(t.dataset.f==='trail')ED.trailTex=t.value===''?null:+t.value}};
function edTexDirty(){ED.txPrev=null;edChanged()}
// the panel's thumbnails, drawn after its HTML
const edSideDraw0=edSideDraw;edSideDraw=function(){edSideDraw0();for(const c of document.querySelectorAll('#edSide canvas[data-tx]')){const T=edAssets().tex[+c.dataset.tx],s=edTexCanvas(T,48);c.getContext('2d').drawImage(s,0,0)}};
// the editor's own picture of the textures (the same sheet the game makes), over the painted areas
function edTexPrev(){const d=ED.doc,T=edAssets().tex;if(!T.length)return null;const k=pmRle(ED.lay.g)+'|'+JSON.stringify(T.map(t=>[t.rank,t.flip,t.bi,(t.img||[]).length,(t.img||[]).map(u=>u.length)]))+'|'+d.W;
  if(ED.txPrev&&ED.txPrev.k===k)return ED.txPrev.c;const c=pmTexBake(d.W,d.H,ED.lay.g,T,(d.paint.seed||1)%997);if(!c)return null;ED.txPrev={k,c};return c}
ED_DRAW.unshift((g,X,Y,z,d,RV)=>{if(RV||edHid('g'))return;const c=ED.drag&&ED.drag.paint&&ED.tool==='tex'?(ED.txPrev&&ED.txPrev.c):edTexPrev();if(c){g.imageSmoothingEnabled=false;g.globalAlpha=ED.tool==='tex'?.8:.4/* a wash under the map's marks; stronger while painting it */;g.drawImage(c,X(0),Y(0),d.W*z,d.H*z);g.globalAlpha=1}
  if(ED.drag&&ED.tool==='tex'){/* while painting: the tiles just painted, tinted, until the sheet is made again */g.fillStyle='rgba(201,161,74,.35)';const A=ED.lay.g;for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++)if(A[x+y*d.W]&&!(ED.txPrev&&ED.txPrev.g&&ED.txPrev.g[x+y*d.W]===A[x+y*d.W]))g.fillRect(X(x),Y(y),z,z)}});
ED_DRAW[0].under=1;
ED_TIP.tex='Paint the texture picked in Textures · higher rank creeps over lower · Ctrl+drag takes it away';
