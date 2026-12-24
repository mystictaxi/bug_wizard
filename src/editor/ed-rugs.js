// MAP EDITOR RUGS: the pattern picker in the Furniture panel, shown while a rug is picked or about to be put down. The castle's own patterns and
// every picture loaded into the map (paint.assets.rugs) are there as little rugs, tassels and all; the game lays them out and ages them (src/props/rugs.js).
const edRugs=()=>{const A=edAssets();return A.rugs||(A.rugs=[])},edRugOwn=id=>edRugs().find(q=>q.id===id);
/* the rug the panel is about: the one picked, or the one to put down next */
const edRugQ=()=>ED.inSel&&ED.inSel.t==='thing'?edInQ():ED.nFurn;
function edRugForm(q){const cur=q.pat||'madder',own=edRugOwn(cur),L=[...Object.keys(RUG_BI).map(k=>[k,RUG_BI[k].name]),...edRugs().map(r=>[r.id,r.name])];
  return`<b class="note">Pattern</b><div class="grid">${L.map(([id,n])=>`<button data-x="rpat" data-v="${edEsc(id)}"${id===cur?' class="on"':''} title="${edEsc(n)}"><canvas data-rp="${edEsc(id)}" width="64" height="48" style="image-rendering:pixelated"></canvas><span>${edEsc(n)}</span></button>`).join('')}</div>
  ${own?`<label>Name<input data-f="rname" value="${edEsc(own.name)}"></label>`:''}<div class="row"><button data-x="rload">Load your own pattern…</button>${own?'<button data-x="rdel">Delete pattern</button>':''}</div>
  <p class="note">PNG that repeats on all sides, one pixel per art pixel, 8–64 px. The game adds the tassels at the short ends, and the wear: more in a room with more Age.</p>`}
function edRugSet(id){const S=ED.inSel;if(S&&S.t==='thing'){edPush();const n=edInQ();n.pat=id;delete n.fill;edChanged()}else ED.nFurn.pat=id;edSideDraw();edDraw()}
/* the panel's buttons; true when it was one of them */
function edRugOn(x,b){if(x==='rpat')edRugSet(b.dataset.v);
  else if(x==='rload')edPickPng(0).then(L=>{const q=L[0];if(!q)return;if(q.w<8||q.h<8||q.w>64||q.h>64)return edMsg(q.name+' is '+q.w+'×'+q.h+': a rug pattern is 8 to 64 px each way');const id=edsId();edPush();edRugs().push({id,name:q.name,img:q.u});edImg(q.u);edRugSet(id);edChanged()});
  else if(x==='rdel'){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Delete?';setTimeout(()=>{delete b.dataset.arm;b.textContent='Delete pattern'},3000);return true}
    const id=edRugQ().pat;edPush();const A=edAssets();A.rugs=edRugs().filter(r=>r.id!==id);for(const o of edInn().things)if(o.pat===id)delete o.pat;if(ED.nFurn.pat===id)delete ED.nFurn.pat;edChanged();edSideDraw()}
  else return false;return true}
/* a pattern as a little rug, as good as new */
function edRugPic(id){const sv=L1.rugs;L1.rugs=edRugs();try{const R={x:0,y:0,w:4,h:3,vert:false,pat:id,dend:null,wear:0};return rugArt(R)}finally{L1.rugs=sv}}
{const f=edSideDraw;edSideDraw=function(){f();for(const c of document.querySelectorAll('#edSide canvas[data-rp]')){const I=edRugPic(c.dataset.rp);if(I)c.getContext('2d').drawImage(I,1,1,64,48,0,0,64,48)}}}
