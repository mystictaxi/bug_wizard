// MAP EDITOR IMAGES: the map's own pictures (paint.assets: ground textures, rocks, trees, plants, props), loaded as images once
const edImg=pmImg;/* one image cache with the game (src/outdoors/painted-ground.js) */
function edAssetsLoad(){for(const B of ED.doc.paint.blds||[]){edImg(B.wimg);edImg(B.rimg)}const A=ED.doc.paint.assets;if(!A)return;for(const T of A.tex||[])(T.img||[]).forEach(edImg);for(const Q of A.pieces||[]){edImg(Q.img);edImg(Q.can)}for(const R of A.rugs||[])edImg(R.img);edImg(A.cliff)}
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
/* Gage, Dec 22: three boxes. NEW TEXTURE (one button opens its settings: picture, name, rank), NOW PAINTING (the picked one's settings),
   and THE GRID of every texture as a thumbnail (click one to paint with it). Moss and Earth clods are always in the grid and can't be deleted. Trails' texture lives in the Trails panel */
function edTexBi(){const T=edAssets().tex;let add=0;for(const b of Object.keys(PMG_BI))if(!T.some(t=>t.bi===b)){T.push({id:edsId(),name:PMG_BI[b].name,rank:T.length,bi:b});add=1}return add}
const edTexBox=(on,inner)=>`<div style="border:1px solid ${on?'#c9a14a':'#3a3f50'};border-radius:6px;padding:8px;display:flex;flex-direction:column;gap:6px;margin:6px 0">${inner}</div>`;
ED_PANELS.tex={title:'Ground textures',html(){if(edTexBi())setTimeout(()=>edAssetsChanged(1),0);const T=edAssets().tex,t=T[ED.texSel],N=ED.texNew;
  const nw=N?edTexBox(1,`<b>New texture</b><p class="note">PNG, seamless on all sides, one pixel per art pixel, 16–64 px (multiples of 16), a dark background, not see-through.</p>
      <div class="row">${N.img?`<canvas data-txn="1" width="48" height="48" style="width:48px;height:48px;image-rendering:pixelated"></canvas>`:''}<button data-x="nload">${N.img?'Load another image…':'Load image…'}</button></div>
      <label>Name<input data-f="nname" value="${edEsc(N.name)}"></label><div class="row"><label>Rank<input type="number" data-f="nrank" value="${N.rank}" style="width:52px"></label><label><span><input type="checkbox" data-f="nflip"${N.flip?' checked':''}> mirror some blocks</span></label></div>
      <div class="row"><button data-x="nmake"${N.img?'':' disabled'}>Add to the grid</button><button data-x="ncancel">Cancel</button></div>`)
    :edTexBox(0,`<b>New texture</b><button data-x="new">MAKE NEW TEXTURE</button>`);
  const now=t?edTexBox(1,`<b>Now painting</b><div class="row"><canvas data-tx="${ED.texSel}" width="48" height="48" style="width:48px;height:48px;image-rendering:pixelated"></canvas><span>${edEsc(t.name)}</span></div>
      <label>Name<input data-f="name" data-i="${ED.texSel}" value="${edEsc(t.name)}"></label><div class="row"><label>Rank<input type="number" data-f="rank" data-i="${ED.texSel}" value="${t.rank==null?ED.texSel:t.rank}" style="width:52px"></label><label><span><input type="checkbox" data-f="flip" data-i="${ED.texSel}"${t.flip===0?'':' checked'}> mirror some blocks</span></label></div>
      <div class="row">${t.bi?'<i>built in</i>':`<span>${(t.img||[]).length} picture${(t.img||[]).length>1?'s':''}</span><button data-x="var" data-i="${ED.texSel}"${(t.img||[]).length>=4?' disabled':''}>+ Variant</button>`}<button data-x="exp" data-i="${ED.texSel}">Export</button>${t.bi?'':`<button data-x="del" data-i="${ED.texSel}">Delete</button>`}</div>
      <p class="note">Paint with U; Ctrl+drag paints bare ground back. Higher rank creeps over lower where two meet.</p>`):'';
  const grid=`<b>All textures</b><div class="grid">${T.map((q,i)=>`<button data-x="sel" data-i="${i}"${i===ED.texSel?' class="on"':''} title="${edEsc(q.name)}"><canvas data-tx="${i}" width="48" height="48" style="width:48px;height:48px;image-rendering:pixelated"></canvas><span>${edEsc(q.name)}</span></button>`).join('')}</div>`;
  return nw+now+grid},
  on(x,b){const A=edAssets(),T=A.tex,i=+b.dataset.i;
    if(x==='new'){ED.texNew={name:'',img:null,rank:T.length,flip:1};edSideDraw()}
    else if(x==='ncancel'){ED.texNew=null;edSideDraw()}
    else if(x==='nload')edPickPng(0).then(L=>{const q=L[0];if(!q)return;if(q.w<8||q.h<8||q.w>256||q.h>256)return edMsg(q.name+': '+q.w+'×'+q.h+' is too big or small');if(q.w%16||q.h%16)edMsg(q.name+' is '+q.w+'×'+q.h+': multiples of 16 line up with the tiles best');const N=ED.texNew;if(!N)return;N.img=q.u;if(!N.name)N.name=q.name;edImg(q.u);edSideDraw();setTimeout(edSideDraw,200)});
    else if(x==='nmake'){const N=ED.texNew;if(!N||!N.img)return;edPush();T.push({id:edsId(),name:N.name||'Texture '+(T.length+1),rank:N.rank,flip:N.flip?1:0,img:[N.img]});ED.texNew=null;ED.texSel=T.length-1;edTool('tex');edAssetsChanged()}
    else if(x==='sel'){ED.texSel=i;edTool('tex');edSideDraw();edDraw()}
    else if(x==='var')edPickPng(1).then(L=>{for(const q of L)if(T[i].img.length<4)T[i].img.push(q.u);edAssetsChanged()});
    else if(x==='exp'){const L=pmTexSrc(T[i]);if(!L)return;L.forEach((I,v)=>{const c=document.createElement('canvas');c.width=I.width||I.naturalWidth;c.height=I.height||I.naturalHeight;c.getContext('2d').drawImage(I,0,0);edSaveFile((T[i].name||'texture').toLowerCase().replace(/[^a-z0-9]+/g,'-')+(v?'-'+(v+1):'')+'.png',c.toDataURL('image/png'))})}
    else if(x==='del'){if(T[i].bi)return;if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Delete?';setTimeout(()=>{delete b.dataset.arm;b.textContent='Delete'},3000);return}edPush();T.splice(i,1);const g=ED.lay.g;for(let k=0;k<g.length;k++){if(g[k]===i+1)g[k]=0;else if(g[k]>i+1)g[k]--}
      for(const Ln of ED.doc.paint.lines)if(Ln.tex!=null){if(Ln.tex===i)delete Ln.tex;else if(Ln.tex>i)Ln.tex--}if(ED.trailTex!=null){if(ED.trailTex===i)ED.trailTex=null;else if(ED.trailTex>i)ED.trailTex--}ED.texSel=Math.max(0,Math.min(ED.texSel,T.length-1));edAssetsChanged()}},
  input(t){const T=edAssets().tex,i=+t.dataset.i,f=t.dataset.f,N=ED.texNew;
    if(f==='nname'){if(N)N.name=t.value}else if(f==='nrank'){if(N)N.rank=+t.value}else if(f==='nflip'){if(N)N.flip=t.checked?1:0}
    else if(f==='name'){T[i].name=t.value;edChanged(1)}else if(f==='rank'){T[i].rank=+t.value;edTexDirty()}else if(f==='flip'){T[i].flip=t.checked?1:0;edTexDirty()}}};
// the Trails panel (the Trail tool, T): what texture new trails take, and giving every trail one
ED_TOOLPANEL.trail='trl';
ED_PANELS.trl={title:'Trails',html(){const T=edAssets().tex;return`<p class="note">Trail (T): drag to lay a trail. Pick one with Select to change it on its own.</p>
  <label>New trails use<select data-f="trail"><option value="">plain ground</option>${T.map((t,i)=>`<option value="${i}"${ED.trailTex===i?' selected':''}>${edEsc(t.name)}</option>`).join('')}</select></label><button data-x="alltr">Give every trail that texture</button>`},
  on(x){if(x==='alltr'){edPush();for(const Ln of ED.doc.paint.lines)if(Ln.k==='trail'){if(ED.trailTex==null)delete Ln.tex;else Ln.tex=ED.trailTex}edChanged();edMsg('Trails updated')}},
  input(t){if(t.dataset.f==='trail')ED.trailTex=t.value===''?null:+t.value}};
function edTexDirty(){ED.txPrev=null;edChanged()}
// the panel's thumbnails, drawn after its HTML
const edSideDraw0=edSideDraw;edSideDraw=function(){edSideDraw0();for(const c of document.querySelectorAll('#edSide canvas[data-tx]')){const T=edAssets().tex[+c.dataset.tx];if(T)c.getContext('2d').drawImage(edTexCanvas(T,48),0,0)}for(const c of document.querySelectorAll('#edSide canvas[data-txn]'))if(ED.texNew&&ED.texNew.img)c.getContext('2d').drawImage(edTexCanvas({img:[ED.texNew.img]},48),0,0)};
// the editor's own picture of the textures (the same sheet the game makes), over the painted areas
function edTexPrev(){const d=ED.doc,T=edAssets().tex;if(!T.length)return null;const k=pmRle(ED.lay.g)+'|'+JSON.stringify(T.map(t=>[t.rank,t.flip,t.bi,(t.img||[]).length,(t.img||[]).map(u=>u.length)]))+'|'+d.W;
  if(ED.txPrev&&ED.txPrev.k===k)return ED.txPrev.c;const c=pmTexBake(d.W,d.H,ED.lay.g,T,(d.paint.seed||1)%997);if(!c)return null;ED.txPrev={k,c};return c}
ED_DRAW.unshift((g,X,Y,z,d,RV)=>{if(RV||edHid('g'))return;const c=ED.drag&&ED.drag.paint&&ED.tool==='tex'?(ED.txPrev&&ED.txPrev.c):edTexPrev();if(c){g.imageSmoothingEnabled=false;g.globalAlpha=ED.tool==='tex'?.8:.4/* a wash under the map's marks; stronger while painting it */;g.drawImage(c,X(0),Y(0),d.W*z,d.H*z);g.globalAlpha=1}
  if(ED.drag&&ED.tool==='tex'){/* while painting: the tiles just painted, tinted, until the sheet is made again */g.fillStyle='rgba(201,161,74,.35)';const A=ED.lay.g;for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++)if(A[x+y*d.W]&&!(ED.txPrev&&ED.txPrev.g&&ED.txPrev.g[x+y*d.W]===A[x+y*d.W]))g.fillRect(X(x),Y(y),z,z)}});
ED_DRAW[0].under=1;
ED_TIP.tex='Paint the texture picked in Textures · higher rank creeps over lower · Ctrl+drag deletes it';
