// MAP EDITOR HEIGHTS: the Height brush (H, levels 0..10; Ctrl paints back to 0; the strip a plateau hides, its level in rows north of it, plays as base ground: pmBehind) and the Ramp tool (R, a way up a one-level step; Ctrl deletes it).
// Layer h: level + 10 where a ramp is painted (the game reads it in src/outdoors/painted-heights.js). His own cliff face picture: paint.assets.cliff.
ED.hLv=1;
ED_TOOLS.splice(ED_TOOLS.findIndex(t=>t[0]==='erase'),0,['height','Height','H'],['ramp','Ramp','R'],['hill','Hills','I']);ED_SIDEB.push(['hts','Heights']);
ED_LTOOLS.height={k:'h',vis:'h',v:()=>ED.hLv,set(k,v){const A=ED.lay.h;A[k]=pmHV(v,0)/* plain ground: a ramp mark left under it would turn the face it ends up on into a ramp (Gage: 'it still auto makes ramps') */;pmBehindFix(A,ED.doc.W)/* painting a plateau wipes what it hides behind it (Gage): no hidden heights kept */}};
// Hills (I): soft rises and hollows with no ledge, always walkable (layer hl: 1..10 a rise of a tenth of a level, 21..30 a dip; the game blurs it)
ED.hlUp=1;ED.hlAmt=5;
ED_LTOOLS.hill={k:'hl',vis:'hl',v:()=>ED.hlUp?ED.hlAmt:20+ED.hlAmt};
ED_LTOOLS.ramp={k:'h',vis:'h',v:()=>10,set(k,v){const A=ED.lay.h;A[k]=pmHV(pmHL(A[k]),!!v);pmBehindFix(A,ED.doc.W)}};
const edHStep=d=>{ED.hLv=Math.max(0,Math.min(PMH_MAX,ED.hLv+d));if(ED.tool!=='height')edTool('height');edMsg('Height '+ED.hLv);edSideDraw();edDraw()};
ED_KEYS[',']=()=>{if(ED.tool!=='height')return false;edHStep(-1)};ED_KEYS['.']=()=>{if(ED.tool!=='height')return false;edHStep(1)};
ED_PANELS.hts={title:'Heights',html(){const A=edAssets();return`${edOnly('height')?`<p class="note">Height (H) paints ground up to level 10 (a hop down past 5 hurts, more each level; off 10 is a fatal fall); a drop going south grows a rock face, a row per level. Ctrl+drag paints back down. , and . step the level.</p>
  <p class="note">A plateau hides the ground behind it: as many rows north of it as its level play level with the ground beyond them (hatched red): base ground behind its back edge, filled up between higher steps. Whatever is painted there doesn't count.</p>
  <div class="row">${[0,1,2,3,4,5,6,7,8,9,10].map(v=>`<button data-x="lv" data-v="${v}"${v===ED.hLv?' style="border-color:#c9a14a"':''}>${v}</button>`).join('')}</div>`:''}
  ${edOnly('ramp')?`<p class="note">Ramp (R) over a one-level step makes a way up; chain them for more. Ctrl+drag takes a ramp away.</p>`:''}
  ${edOnly('hill')?`<p class="note">Hills (I): soft rises and hollows, no ledge, always walkable; the edges blend by themselves. Full strength is about one level. Ctrl+drag flattens.</p>
  <div class="row"><button data-x="hup"${ED.hlUp?' style="border-color:#c9a14a"':''}>Rise</button><button data-x="hdn"${!ED.hlUp?' style="border-color:#c9a14a"':''}>Dip</button>
  <label>Amount <input id="edHA" type="range" min="1" max="10" step="1" value="${ED.hlAmt}"></label></div>`:''}
  ${edOnly('height')?`<p class="note">Cliff face: the built-in rock, or your own PNG (16–64 px wide, repeats across the face and down it).</p>
  <div class="row">${A.cliff?`<img src="${A.cliff}" style="width:48px;height:48px;image-rendering:pixelated;object-fit:contain;background:#000"><button data-x="cexp">Export</button><button data-x="cdel">Use built-in</button>`:''}<button data-x="cload">Load PNG…</button></div>`:''}`},
  on(x,b){const A=edAssets();if(x==='lv'){ED.hLv=+b.dataset.v;edTool('height');edSideDraw()}
    else if(x==='hup'||x==='hdn'){ED.hlUp=x==='hup'?1:0;edTool('hill');edSideDraw()}
    else if(x==='cload')edPickPng().then(L=>{const q=L[0];if(!q)return;edPush();A.cliff=q.u;edAssetsChanged()});
    else if(x==='cdel'){edPush();delete A.cliff;edAssetsChanged()}else if(x==='cexp')edSaveFile('cliff-face.png',A.cliff)}};
// the editor's picture: each level a step lighter, a south face as rock rows, the other edges as a line, ramps hatched (red where the step is too tall)
ED_DRAW.push((g,X,Y,z,d,RV)=>{if(edHid('h'))return;const A0=ED.lay.h,Wd=d.W,any=A0.some(v=>v);if(!any)return;const A=A0.slice(),M=pmBehindFix(A,Wd),lv=k=>pmHL(A[k])/* as it plays: what a taller plateau hides is base ground */;
  for(let y=0;y<d.H;y++)for(let x=0;x<Wd;x++){const k=x+y*Wd,v=lv(k);if(!RV&&v){g.fillStyle=`rgba(255,240,200,${(v*.07).toFixed(2)})`;g.fillRect(X(x),Y(y),z,z)}
    if(y+1<d.H){const b=lv(k+Wd);if(v>b){let h=0;while(h<v-b&&y+1+h<d.H&&lv(x+(y+1+h)*Wd)===b)h++;let rp=0;for(let r=0;r<=h;r++)if(pmHR(A[x+(y+r)*Wd]))rp=1;
      if(!RV){g.fillStyle=rp?(v-b>1?'rgba(220,60,50,.7)':'rgba(201,161,74,.55)'):'rgba(40,30,24,.8)';g.fillRect(X(x),Y(y+1),z,h*z)}else if(rp){g.fillStyle=v-b>1?'rgba(220,60,50,.5)':'rgba(201,161,74,.35)';g.fillRect(X(x),Y(y+1),z,h*z)}}}
    if(RV)continue;g.fillStyle='rgba(0,0,0,.75)';const lw=Math.max(1,z*.12);if(x>0&&lv(k-1)<v)g.fillRect(X(x),Y(y),lw,z);if(x+1<Wd&&lv(k+1)<v)g.fillRect(X(x+1)-lw,Y(y),lw,z);if(y>0&&lv(k-Wd)<v)g.fillRect(X(x),Y(y),z,lw)}
  if(!RV){g.strokeStyle='rgba(220,60,50,.55)';g.lineWidth=1;for(let k=0;k<A.length;k++)if(M[k]){const x=k%Wd,y=(k/Wd)|0;g.beginPath();g.moveTo(X(x),Y(y+1));g.lineTo(X(x+1),Y(y));g.moveTo(X(x),Y(y+.5));g.lineTo(X(x+.5),Y(y));g.moveTo(X(x+.5),Y(y+1));g.lineTo(X(x+1),Y(y+.5));g.stroke()}}
  if(ED.hover&&(ED.tool==='height'||ED.tool==='ramp')&&z>=6){const[hx,hy]=ED.hover.map(Math.floor);if(hx>=0&&hy>=0&&hx<Wd&&hy<d.H){g.fillStyle='#fff';g.font=`700 ${Math.round(z*.6)}px Inter,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(String(lv(hx+hy*Wd)),X(hx+.5),Y(hy+.5))}}});
ED_TIP.height=(x,y)=>{const d=ED.doc,on=x>=0&&y>=0&&x<d.W&&y<d.H,v=on?pmHL(ED.lay.h[x+y*d.W]):null,hid=on&&v&&pmBehind(ED.lay.h,d.W,d.H)[x+y*d.W];return'Paint ground at level '+ED.hLv+' (, . change it) · a storey is 3 levels'+(hid?' · here: hidden behind a taller plateau, so it plays level with the ground beyond it (red hatch)':v!=null?' · here: level '+v:'')+' · Ctrl+drag paints back to 0'};
ED_TIP.ramp=(x,y)=>{const d=ED.doc,A=ED.lay.h;if(x<0||y<0||x>=d.W||y+1>=d.H)return'Paint over a one-level step to make a way up';const lv=k=>pmHL(A[k]),a=lv(x+y*d.W),b=lv(x+(y+1)*d.W),c=y>0?lv(x+(y-1)*d.W):a,dr=Math.max(a-b,c-a);
  return dr>1?'This step is '+dr+' levels: a ramp only climbs one level (chain them, one per level)':'Paint over a one-level step to make a way up · Ctrl+drag deletes it'};
// hills in the map view: rises warm, dips cool, stronger with the amount (hidden in the real view: the game's own shading shows them there)
ED_DRAW.push((g,X,Y,z,d,RV)=>{if(RV||edHid('hl'))return;const A=ED.lay.hl;if(!A||!A.some(v=>v))return;
  for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++){const v=A[x+y*d.W];if(!v)continue;const dn=v>20,a=(dn?v-20:v)*.045;g.fillStyle=dn?`rgba(80,120,255,${a.toFixed(3)})`:`rgba(255,200,90,${a.toFixed(3)})`;g.fillRect(X(x),Y(y),z,z)}});
ED_TIP.hill=(x,y)=>{const d=ED.doc,v=x>=0&&y>=0&&x<d.W&&y<d.H?ED.lay.hl[x+y*d.W]:0;return'Paint a soft '+(ED.hlUp?'rise':'dip')+' of '+ED.hlAmt+'/10 (Rise, Dip and Amount in Heights) · no ledge, he walks over it'+(v?' · here: '+(v>20?'dip '+(v-20):'rise '+v):'')+' · Ctrl+drag flattens'};
ED_PANELS.hts.input=t=>{if(t.id==='edHA'){ED.hlAmt=+t.value;edTipSet()}};
