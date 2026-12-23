// MAP EDITOR PIECES: the palette (every tree look, rock, bush, his own pictures, plants, lights), putting them down (G trees, B rocks, K the palette's
// pick), swapping the selected one, his own pictures (load, foot point, solid part, light, fill, stand in for a built-in), export with marks and
// loading back, the plant brushes (J) and placed lights. Codes: 't3' tree look, 'r2' rock, 'b1' bush, 'c:<id>' his own picture, 'L:fire' a light.
ED.pick={tree:'t-1',rock:'r-1',bush:'b0',prop:'s0',plant:null,light:'L:fire'};ED.pcTab='tree';ED.plK='pg';ED.plD=3;ED.plR=0;ED.th=new Map();
ED_TOOLS.splice(ED_TOOLS.findIndex(t=>t[0]==='erase'),0,['piece','Prop','K'],['plant','Plants','J']);ED_SIDEB.push(['pcs','Props']);
/* Gage: picking Tree, Rock or Plants on the left opens straight to its own pictures (no second pick of the kind in the panel); Prop holds the rest (bushes, objects, lights) */
const ED_PCOWN={tree:'tree',rock:'rock',plant:'plant'};Object.assign(ED_TOOLPANEL,{tree:'pcs',rock:'pcs'});
{const t0=edTool;edTool=function(t){const was=ED.tool;if(ED_PCOWN[t])ED.pcTab=ED_PCOWN[t];else if(t==='piece'&&Object.values(ED_PCOWN).includes(ED.pcTab))ED.pcTab='bush';t0(t);if(t!==was&&(ED.side==='pcs'||ED_TOOLPANEL[ED.side]==='pcs')&&(ED_PCOWN[t]||t==='piece'||ED_PCOWN[was]||was==='piece'))edSideDraw()}}
const ED_PCK=[['tree','Trees'],['rock','Rocks'],['bush','Bushes'],['prop','Objects'],['plant','Plants'],['light','Lights']],
  ED_LIGHTS=[['fire','Campfire'],['glow','Glow caps']],ED_PLK=[['pg','Grass'],['pr','Reeds'],['pf','Flowers, weeds'],['pm','Broad leaves']];
const edPcs=()=>edAssets().pieces||(edAssets().pieces=[]),edPc=id=>edPcs().find(q=>q.id===id)||null;
function edBuiltins(kind){const RK=PM_ROCKS();if(kind==='tree')return[...Array(10)].map((_,v)=>['t'+v,(v<5?'Tree ':'Broken ')+(v%5+1)]);if(kind==='rock')return RK.map((r,v)=>['r'+v,r[0]+' '+r[1]+'×'+r[2]]);
  if(kind==='bush')return[0,1,2,3].map(v=>['b'+v,(v<2?'Small ':'Wide ')+(v%2+1)]);if(kind==='prop')return SEATS.v.map(([st],v)=>['s'+v,(st?'Stump ':'Low rock ')+(v%2+1)+' (rest)'])/* places to sit (src/outdoors/seats.js) */;if(kind==='light')return ED_LIGHTS.map(([k,n])=>['L:'+k,n]);return[]}
function edPal(kind){return[...(kind==='tree'||kind==='rock'?[[kind[0]+'-1','Any']]:[]),...edBuiltins(kind),...edPcs().filter(q=>q.kind===kind).map(q=>['c:'+q.id,q.name||'mine'])]}
// ---- a built-in piece's picture: its canvas, foot point and solid part in its pixels (cropped to what's drawn)
function edCrop(c,foot,box){const b=gBB(c)||[0,0,c.width,c.height];let x0=b[0],y0=b[1],x1=b[0]+b[2],y1=b[1]+b[3];for(const[x,y]of[foot,...(box?[[box[0],box[1]],[box[0]+box[2],box[1]+box[3]]]:[])]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1)}
  x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(c.width,Math.ceil(x1));y1=Math.min(c.height,Math.ceil(y1));const o=document.createElement('canvas');o.width=x1-x0;o.height=y1-y0;o.getContext('2d').drawImage(c,-x0,-y0);
  return{c:o,foot:[Math.round(foot[0]-x0),Math.round(foot[1]-y0)],box:box?[box[0]-x0,box[1]-y0,box[2],box[3]]:null}}
function edSheet(code){try{const v=+code.slice(1);
  if(code[0]==='t'){if(!ED.fill||!ED.fill.ts0)return null;const A=gTreeArt(pmTreeOf({ts0:ED.fill.ts0},0,0,v));return edCrop(A.c,[A.ax,A.ay],[A.ax-8,A.ay-8,16,16])}
  if(code[0]==='r'){const R0=PM_ROCKS()[v],R={x:0,y:0,w:R0[1],d:R0[2],type:R0[0],sd:R0[3]},A=gRockArt(R),fy=A.ay+R.d*8;return edCrop(A.c,[A.W0/2,fy],[A.W0/2-R.w*8,fy-R.d*16,R.w*16,R.d*16])}
  if(code[0]==='s'){const R=seatOf(0,0,v),A=(R.stump?gSeatStump:gRockArt)(R);return edCrop(A.c,[A.W0/2,A.ay+R.d*8],[A.W0/2-R.w*8,A.ay-R.d*8,R.w*16,R.d*16])}
  if(code[0]==='b'){const w=v>=2?2:1,A=gBushArt({x:0,y:0,w,sd:v*7919+101});return edCrop(A.fr[0],[A.W0/2,A.H0-1],[A.W0/2-w*8,A.H0-17,w*16,16])}}catch(e){console.warn(e)}return null}
function edThumb(code){const Q=code.startsWith('c:')&&edPc(code.slice(2)),key=Q?code+(Q.img||'').length+Q.light:code;if(ED.th.has(key))return ED.th.get(key);let src=null;
  if(Q){const I=edImg(Q.img);if(!I||!I.complete||!I.naturalWidth)return null;src=Q.light==='game'?pcCanvas(Q):I}else if(code.startsWith('L:')||/^[tr]-1$/.test(code))src=null;else{const S=edSheet(code);if(!S)return null;src=S.c}
  const c=document.createElement('canvas');c.width=c.height=52;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#0b0c10';g.fillRect(0,0,52,52);
  if(src){const w=src.width||src.naturalWidth,h=src.height||src.naturalHeight,s=Math.min(2,48/w,48/h);g.drawImage(src,Math.round(26-w*s/2),Math.round(50-h*s),w*s,h*s)}
  else{g.fillStyle=code.startsWith('L:glow')?'#3ad0b0':code.startsWith('L:')?'#f08828':'#8b90a4';g.font='700 20px Inter,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(code.startsWith('L:')?'✺':'?',26,27)}
  ED.th.set(key,c);return c}
// ---- the export: the picture with two marks along its right side and bottom (solid part blue, foot red), read back when it is loaded again
function edMarked(c,foot,box){const w=c.width,h=c.height,o=document.createElement('canvas');o.width=w+2;o.height=h+2;const g=o.getContext('2d');g.drawImage(c,0,0);
  if(box){g.fillStyle='#0000ff';g.fillRect(w,box[1],1,box[3]);g.fillRect(box[0],h,box[2],1)}g.fillStyle='#ff0000';g.fillRect(w+1,foot[1],1,1);g.fillRect(foot[0],h+1,1,1);return o.toDataURL('image/png')}
function edUnmark(I){const w=I.naturalWidth,h=I.naturalHeight;if(w<4||h<4)return null;const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(I,0,0);const D=g.getImageData(0,0,w,h).data,px=(x,y)=>{const q=(x+y*w)*4;return D[q+3]<128?0:D[q]===255&&!D[q+1]&&!D[q+2]?2:!D[q]&&!D[q+1]&&D[q+2]===255?1:9};
  const fx=[],fy=[],bx=[],by=[];for(let y=0;y<h-2;y++){const a=px(w-2,y),b=px(w-1,y);if(a===9||b===9||b===1||a===2)return null;if(a)by.push(y);if(b)fy.push(y)}for(let x=0;x<w-2;x++){const a=px(x,h-2),b=px(x,h-1);if(a===9||b===9||b===1||a===2)return null;if(a)bx.push(x);if(b)fx.push(x)}
  if(fx.length!==1||fy.length!==1)return null;const o=document.createElement('canvas');o.width=w-2;o.height=h-2;o.getContext('2d').drawImage(I,0,0);
  return{u:o.toDataURL('image/png'),w:w-2,h:h-2,foot:[fx[0],fy[0]],box:bx.length&&by.length?[bx[0],by[0],bx[bx.length-1]-bx[0]+1,by[by.length-1]-by[0]+1]:null}}
const edFname=s=>String(s||'piece').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function edExport(code){if(code.startsWith('c:')){const Q=edPc(code.slice(2)),I=Q&&edImg(Q.img);if(!I||!I.naturalWidth)return;const c=document.createElement('canvas');c.width=I.naturalWidth;c.height=I.naturalHeight;c.getContext('2d').drawImage(I,0,0);return edSaveFile(edFname(Q.name)+'.png',edMarked(c,Q.foot,Q.box))}
  const S=edSheet(code);if(!S)return edMsg('Its picture is made once the map has been filled: paint a little first');const n={t:'tree-look-',r:'rock-look-',b:'bush-',s:'seat-'}[code[0]]+(+code.slice(1)+1);edSaveFile(n+'.png',edMarked(S.c,S.foot,S.box))}
// ---- putting a piece down, and swapping the selected one for another from the palette
function edCustHit(Q){const[ax,ay]=Q.foot||[0,0],b=Q.box;if(!b||!b[2]||Q.kind==='plant')return{hx:0,hy:0,w:1,d:1};return{hx:.5+(b[0]-ax)/16,hy:.5+(b[1]-ay)/16,w:Math.max(.5,b[2]/16),d:Math.max(.5,b[3]/16)}}
function edTwin(p){const F=ED.fill;if(!F)return;const near=(L,r)=>L.some(q=>q!==p&&(q.v===p.v&&p.k!=='c'||p.k==='c'&&q.id===p.id)&&Math.hypot(q.x-p.x,q.y-p.y)<r);
  if(p.k==='t'&&near(F.trees,3.5)||p.k==='r'&&near(F.rocks,14)||p.k==='c'&&near(F.cust,(edPc(p.id)||{}).kind==='rock'?14:3.5))edMsg('Heads up: the same look stands close by (twins read as copied)')}
function edAddPiece(code,x,y,noPush){const F=ED.fill;if(!noPush)edPush();let p;
  if(code.startsWith('L:')){const it={k:'light',kind:code.slice(2),x,y},I=ED.doc.paint.items||(ED.doc.paint.items=[]);I.push(it);p={k:'L',x,y,w:1,d:1,it};if(F)F.lights.push(p)}
  else{const E=edEdits(),RK=PM_ROCKS();let A;if(code.startsWith('c:')){const Q=edPc(code.slice(2));if(!Q)return;A={k:'c',id:Q.id,x,y};p={...A,...edCustHit(Q)}}
    else{const k=code[0];let v=+code.slice(1);if(v<0)v=Math.floor(Math.random()*(k==='t'?5:RK.length));A={k,x,y,v};p={...A};if(k==='r'){p.w=RK[v][1];p.d=RK[v][2]}if(k==='b'){p.w=v>=2?2:1;p.d=1}if(k==='s'){const R=seatOf(0,0,v);p.w=R.w;p.d=R.d}}
    E.add.push(A);p.add=E.add.length-1;if(F)({t:F.trees,r:F.rocks,s:F.seats,b:F.bush,c:F.cust})[p.k].push(p)}
  ED.sel=p;edTwin(p);edChanged(1);return p}
function edPlace(t,x,y){const kind=t==='piece'?ED.pcTab:t,code=ED.pick[kind];if(!code)return edMsg('Pick a prop in Props first');if(code.startsWith('c:')&&(edPc(code.slice(2))||{}).kind!==kind&&t!=='piece')return;edAddPiece(code,x,y)}
function edSwap(code){const p=ED.sel;if(!p)return;edPush();const x=p.x,y=p.y;edDelete(p);edAddPiece(code,x,y,1);edMsg('Swapped')}
ED_TOOLDOWN.piece=(e,fx,fy,x,y)=>{if(edHid('pc')||edLock('pc'))return edMsg('Rocks, trees and props are hidden or locked (Layers)');if(!edInside(x,y))return;if(ED.pcTab==='decal')return edMsg('Decals go on a building: Buildings panel, Decorate (O)');if(ED.pcTab==='plant'&&!(ED.pick.plant||'').startsWith('c:'))return edMsg('Pick one of your plant pictures, or paint plants with J');edPlace('piece',x,y)};
// ---- the plant brushes (J): one of four layers, thin..thick, or rubbed out; Ctrl gives it back to the fill
ED_LTOOLS.plant={k:'pg',vis:'pl',v:()=>ED.plR?1:ED.plD+1,set(k,v){if(ED.plK==='all'){for(const[K]of ED_PLK)ED.lay[K][k]=v}else ED.lay[ED.plK][k]=v}};
// ---- the editor's picture: bushes, his own pieces, lights, the plant layers
ED_DRAW.push((g,X,Y,z,d,RV)=>{const F=ED.fill&&ED.fill.W===d.W?ED.fill:null;
  if(!RV&&!edHid('pl')){/* the plants: grass the fill grew as faint dots; each brush's own as dots in its colour, more for thicker; rubbed out as a hatch. Stronger while Plants is picked */
    const on=ED.tool==='plant',C={pg:'#8be06a',pr:'#5ad8c8',pf:'#f08ac8',pm:'#d8d060'},dot=(x,y,i,c)=>{const h=((x*73856093)^(y*19349663)^(i*83492791))>>>0,px=X(x)+((h&15)/16)*z*.8+z*.1,py=Y(y)+(((h>>4)&15)/16)*z*.8+z*.1,r=Math.max(1.5,z*.09);g.fillStyle='#000';g.fillRect(px-r-1,py-r-1,r*2+2,r*2+2);g.fillStyle=c;g.fillRect(px-r,py-r,r*2,r*2)};
    g.globalAlpha=on?1:.55;if(F&&F.gr&&z>=4)for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++)if(F.gr[x+y*d.W]&&!ED_PLK.some(([K])=>ED.lay[K]&&ED.lay[K][x+y*d.W]))dot(x,y,9,'#4a8a3a');
    for(const[K]of ED_PLK){const A=ED.lay[K];if(!A)continue;for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++){const v=A[x+y*d.W];if(!v)continue;
      if(v===1){g.strokeStyle='rgba(255,120,90,.8)';g.lineWidth=Math.max(1,z*.06);g.beginPath();g.moveTo(X(x),Y(y+1));g.lineTo(X(x+1),Y(y));g.moveTo(X(x),Y(y+.5));g.lineTo(X(x+.5),Y(y));g.moveTo(X(x+.5),Y(y+1));g.lineTo(X(x+1),Y(y+.5));g.stroke();continue}
      if(z<4){g.fillStyle=C[K];g.globalAlpha=(on?.35:.2)+v*.06;g.fillRect(X(x),Y(y),z,z);g.globalAlpha=on?1:.55;continue}for(let i=0;i<v-1;i++)dot(x,y,i+K.charCodeAt(1),C[K])}}g.globalAlpha=1}
  if(!F||edHid('pc'))return;const sel=(p,x,y,w,h)=>{if(p===ED.sel){g.strokeStyle='#ffcf5a';g.lineWidth=2;g.strokeRect(x-2,y-2,w+4,h+4)}};
  if(!RV){for(const S of F.seats){g.fillStyle=SEATS.v[S.v][0]?'#7a5638':'#5a6a90';g.beginPath();g.ellipse(X(S.x+S.w/2),Y(S.y+S.d/2),z*S.w*.45,z*.8,0,0,7);g.fill();sel(S,X(S.x),Y(S.y),z*S.w,z*S.d)}
    for(const B of F.bush){g.fillStyle='#244a22';g.beginPath();g.ellipse(X(B.x+B.w/2),Y(B.y+.4),B.w*z*.55,z*.6,0,0,7);g.fill();sel(B,X(B.x),Y(B.y-.3),B.w*z,z*1.2)}
    for(const p of F.cust){const Q=edPc(p.id),I=Q&&edImg(Q.img);if(I&&I.naturalWidth){const s=z/16;g.drawImage(I,X(p.x+.5)-Q.foot[0]*s,Y(p.y+.5)-Q.foot[1]*s,I.naturalWidth*s,I.naturalHeight*s)}sel(p,X(p.x+p.hx),Y(p.y+p.hy),p.w*z,p.d*z)}}
  for(const p of F.lights){if(RV&&!ED.peek&&p!==ED.sel)continue;g.fillStyle=p.it.kind==='glow'?'#3ad0b0':'#f08828';g.strokeStyle=p===ED.sel?'#ffcf5a':'#000';g.lineWidth=2;g.beginPath();g.arc(X(p.x+.5),Y(p.y+.5),Math.max(4,z*.35),0,7);g.fill();g.stroke()}});ED_DRAW[ED_DRAW.length-1].live=1;
// ---- the panel
ED_PANELS.pcs={title:'Props',html(){if(ED.up)return edUpHtml();const kind=ED.pcTab,cur=ED.pick[kind],Q=cur&&cur.startsWith('c:')&&edPc(cur.slice(2)),sw=ED.tool==='select'&&ED.sel;
  const tabs=ED_PCOWN[ED.tool]?[]:ED.tool==='piece'?ED_PCK.filter(([k])=>!Object.values(ED_PCOWN).includes(k)):ED_PCK;
  return`<div class="row">${tabs.map(([k,n])=>`<button data-x="tab" data-k="${k}"${k===kind?' class="on" style="border-color:#c9a14a"':''}>${n}</button>`).join('')}</div>
  ${kind==='plant'?edPlantHtml():''}
  <p class="note">${sw?'Click one to swap the selected prop for it.':kind==='tree'?'G puts the picked tree down.':kind==='rock'?'B puts the picked rock down.':kind==='light'?'K puts a light down. Select it to move it; Delete removes it.':'K puts the picked prop down.'}</p>
  <div class="grid">${edPal(kind).map(([c,n])=>`<button data-x="pick" data-c="${c}"${c===cur?' class="on"':''} title="${edEsc(n)}"><canvas data-th="${c}" width="52" height="52"></canvas><span>${edEsc(n)}</span></button>`).join('')}</div>
  ${kind==='light'?'':`<div class="row"><button data-x="load">Load your own PNG…</button>${cur&&!/^[tr]-1$/.test(cur)&&!Q?`<button data-x="exp">Export picked</button>`:''}</div>`}
  ${Q?edPcHtml(Q):''}`},
  on(x,b){const kind=ED.pcTab,cur=ED.pick[kind];
    if(x==='tab'){ED.pcTab=b.dataset.k;if(ED.tool==='plant'&&ED.pcTab!=='plant')edTool('piece');edSideDraw()}
    else if(x==='pick'){const c=b.dataset.c;if(ED.tool==='select'&&ED.sel&&!/^[tr]-1$/.test(c)){edSwap(c);ED.pick[kind]=c;return edSideDraw()}ED.pick[kind]=c;edTool(kind==='tree'?'tree':kind==='rock'?'rock':'piece');edSideDraw()}
    else if(x==='exp')edExport(cur);
    else if(x==='load')edPickPng().then(L=>{const q=L[0];if(q)edUpStart(q,kind)});
    else if(x==='newpic'){const Q=edPc(cur.slice(2));edPickPng().then(L=>{const q=L[0];if(q)edUpStart(q,Q.kind,Q)})}
    else if(x==='edit'){const Q=edPc(cur.slice(2)),I=edImg(Q.img);edUpStart({u:Q.img,w:I.naturalWidth,h:I.naturalHeight,name:Q.name},Q.kind,Q,1)}
    else if(x==='pexp')edExport(cur);
    else if(x==='pdel'){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Delete?';setTimeout(()=>{delete b.dataset.arm;b.textContent='Delete'},3000);return}const id=cur.slice(2),L=edPcs(),E=edEdits();edPush();L.splice(L.findIndex(q=>q.id===id),1);E.add=E.add.filter(A=>!(A.k==='c'&&A.id===id));ED.pick[kind]=null;ED.th.clear();edAssetsChanged()}
    else if(x==='plk'){ED.plK=b.dataset.k;ED.plR=0;edTool('plant');edSideDraw()}
    else if(x==='plr'){ED.plR=ED.plR?0:1;edTool('plant');edSideDraw()}
    else if(x==='upsave')edUpSave();else if(x==='upcancel'){ED.up=null;edSideDraw()}},
  input(t){const f=t.dataset.f;if(ED.up){const U=ED.up;if(f==='name')U.name=t.value;else if(f==='light'){U.light=t.value;edUpPaint()}else if(f==='fill')U.fill=t.checked;else if(f==='rep')U.rep=t.value;return}
    if(f==='pld'){ED.plD=+t.value;ED.plR=0;edTool('plant');return}const cur=ED.pick[ED.pcTab],Q=cur&&cur.startsWith('c:')&&edPc(cur.slice(2));if(!Q)return;
    if(f==='name')Q.name=t.value;else if(f==='light'){Q.light=t.value;ED.th.clear()}else if(f==='fill')Q.fill=t.checked;else if(f==='rep'){Q.rep=t.value||undefined;for(const o of edPcs())if(o!==Q&&o.rep&&o.rep===Q.rep)delete o.rep}edChanged()}};
function edPlantHtml(){return`<p class="note">Plants (J): paint where they grow, thin to thick; a patch thins out to stray tufts at its edge. Rub out clears what the fill grew. Ctrl+drag gives it back to the fill.</p>
  <div class="row">${[...ED_PLK,['all','All']].map(([k,n])=>`<button data-x="plk" data-k="${k}"${ED.plK===k&&ED.tool==='plant'?' style="border-color:#c9a14a"':''}>${n}</button>`).join('')}</div>
  <div class="row"><label>Thickness<select data-f="pld">${['thin','some','thick','dense'].map((n,i)=>`<option value="${i+1}"${ED.plD===i+1?' selected':''}>${n}</option>`).join('')}</select></label><button data-x="plr"${ED.plR?' style="border-color:#c9a14a"':''}>Rub out</button></div>
  <p class="note">Your own plant pictures below: put one down with K, or tick "use in the fill" and the Flowers brush mixes them in.</p>`}
const ED_LTXT=[['drawn','Its own colours'],['game','Shaded like the game\'s stones']];
function edRepOpts(kind,v){const L=kind==='tree'||kind==='rock'?edBuiltins(kind):[];return`<option value="">no</option>`+L.map(([c,n])=>`<option value="${c}"${v===c?' selected':''}>${edEsc(n)}</option>`).join('')}
function edPcHtml(Q){return`<div style="border:1px solid #3a3f50;border-radius:6px;padding:6px;display:flex;flex-direction:column;gap:4px"><label>Name<input data-f="name" value="${edEsc(Q.name)}"></label>
  <label>Light<select data-f="light">${ED_LTXT.map(([k,n])=>`<option value="${k}"${(Q.light||'drawn')===k?' selected':''}>${n}</option>`).join('')}</select></label>
  ${Q.kind==='tree'||Q.kind==='rock'||Q.kind==='plant'?`<label><span><input type="checkbox" data-f="fill"${Q.fill?' checked':''}> use in the fill too</span></label>`:''}
  ${Q.kind==='tree'||Q.kind==='rock'?`<label>Stands in for (everywhere on this map)<select data-f="rep">${edRepOpts(Q.kind,Q.rep)}</select></label>`:''}
  <div class="row"><button data-x="edit">Foot / solid part</button><button data-x="newpic">New picture…</button><button data-x="pexp">Export</button><button data-x="pdel">Delete</button></div></div>`}
// ---- setting up a picture: click its foot (where it meets the ground), drag the part you bump into
function edOpaque(I){const w=I.naturalWidth||I.width,h=I.naturalHeight||I.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(I,0,0);const D=g.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(D[(x+y*w)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return x1<0?[0,0,w,h]:[x0,y0,x1-x0+1,y1-y0+1]}
async function edUpStart(q,kind,Q,same){const I=new Image();await new Promise(r=>{I.onload=r;I.onerror=r;I.src=q.u});if(!I.naturalWidth)return edMsg('That PNG could not be read');
  if(I.naturalWidth>512||I.naturalHeight>512)return edMsg(q.name+' is '+I.naturalWidth+'×'+I.naturalHeight+': 512 px across at most');
  const M=same?null:edUnmark(I),U={kind,id:Q&&Q.id,name:Q?Q.name:q.name,u:M?M.u:q.u,w:M?M.w:I.naturalWidth,h:M?M.h:I.naturalHeight,light:Q?Q.light||'drawn':/rock/i.test(q.name)&&M?'game':'drawn',fill:Q?!!Q.fill:false,rep:Q?Q.rep||'':''};
  if(M){U.foot=M.foot;U.box=M.box;const m=/^(tree|rock)-look-(\d+)/.exec(q.name||'');if(m&&!Q&&m[1]===kind)U.rep=kind[0]+(+m[2]-1);edMsg('Its marks were read: foot and solid part kept')}
  else if(Q&&(same||Q.foot)){U.foot=Q.foot.slice();U.box=Q.box&&Q.box.slice()}
  else{const[bx,by,bw,bh]=edOpaque(I);U.foot=[Math.round(bx+bw/2),by+bh-1];U.box=kind==='plant'?null:kind==='tree'?[U.foot[0]-8,U.foot[1]-12,16,14]:[bx,Math.max(by,by+bh-Math.max(8,Math.min(24,Math.round(bh/2)))),bw,Math.max(8,Math.min(24,Math.round(bh/2)))]}
  U.img=edImg(U.u);ED.up=U;if(!ED.side||ED.side!=='pcs')edSide('pcs');else edSideDraw()}
function edUpHtml(){const U=ED.up;return`<p class="note"><b>${U.id?'Update':'New'} ${U.kind}.</b> Click its <b style="color:#ff5050">foot</b> (where it meets the ground). ${U.kind==='plant'?'Plants are never solid.':'Drag over the <b style="color:#5a8cff">solid part</b> (what he bumps into).'} One art pixel = one picture pixel; a tile is 16.</p>
  <canvas id="edUpC" style="image-rendering:pixelated;background:#0b0c10;cursor:crosshair;max-width:100%"></canvas><p class="note">${U.w}×${U.h} px. Foot ${U.foot.join(', ')}${U.box?' · solid '+U.box[2]+'×'+U.box[3]+' px':''}</p>
  <label>Name<input data-f="name" value="${edEsc(U.name)}"></label><label>Light<select data-f="light">${ED_LTXT.map(([k,n])=>`<option value="${k}"${U.light===k?' selected':''}>${n}</option>`).join('')}</select></label>
  ${U.kind==='tree'||U.kind==='rock'||U.kind==='plant'?`<label><span><input type="checkbox" data-f="fill"${U.fill?' checked':''}> use in the fill too</span></label>`:''}
  ${U.kind==='tree'||U.kind==='rock'?`<label>Stands in for (everywhere on this map)<select data-f="rep">${edRepOpts(U.kind,U.rep)}</select></label>`:''}
  <div class="row"><button data-x="upsave">${U.id?'Save':'Add to palette'}</button><button data-x="upcancel">Cancel</button></div>`}
function edUpPaint(){const U=ED.up,c=document.getElementById('edUpC');if(!U||!c||!U.img||!U.img.naturalWidth)return;const s=Math.max(1,Math.min(8,Math.floor(256/Math.max(U.w,U.h)))),g=c.getContext('2d');c.width=U.w*s;c.height=U.h*s;c.style.width=c.width+'px';U.s=s;g.imageSmoothingEnabled=false;
  g.fillStyle='#0b0c10';g.fillRect(0,0,c.width,c.height);g.drawImage(U.img,0,0,U.w*s,U.h*s);const B=U.drag||U.box;if(B){g.strokeStyle='#5a8cff';g.lineWidth=2;g.strokeRect(B[0]*s+1,B[1]*s+1,B[2]*s-2,B[3]*s-2)}
  g.strokeStyle='#ff5050';g.lineWidth=2;const fx=(U.foot[0]+.5)*s,fy=(U.foot[1]+.5)*s;g.beginPath();g.moveTo(fx-6,fy);g.lineTo(fx+6,fy);g.moveTo(fx,fy-6);g.lineTo(fx,fy+6);g.stroke()}
function edUpWire(){const c=document.getElementById('edUpC');if(!c)return;edUpPaint();const at=e=>{const r=c.getBoundingClientRect(),U=ED.up;return[Math.max(0,Math.min(U.w-1,Math.floor((e.clientX-r.left)/r.width*U.w))),Math.max(0,Math.min(U.h-1,Math.floor((e.clientY-r.top)/r.height*U.h)))]};let st=null;
  c.onpointerdown=e=>{st=at(e);c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!st||ED.up.kind==='plant')return;const p=at(e);if(Math.abs(p[0]-st[0])+Math.abs(p[1]-st[1])<2)return;ED.up.drag=[Math.min(st[0],p[0]),Math.min(st[1],p[1]),Math.abs(p[0]-st[0])+1,Math.abs(p[1]-st[1])+1];edUpPaint()};
  c.onpointerup=e=>{if(!st)return;const U=ED.up;if(U.drag){U.box=U.drag;U.drag=null}else U.foot=at(e);st=null;edSideDraw()}}
function edUpSave(){const U=ED.up,L=edPcs();edPush();let Q=U.id&&edPc(U.id);if(!Q){Q={id:edsId(),kind:U.kind};L.push(Q)}Object.assign(Q,{name:U.name||U.kind,img:U.u,foot:U.foot,box:U.box,light:U.light,fill:!!U.fill});
  if(U.rep){Q.rep=U.rep;for(const o of L)if(o!==Q&&o.rep===U.rep)delete o.rep}else delete Q.rep;edImg(Q.img);ED.up=null;ED.th.clear();ED.pick[Q.kind]='c:'+Q.id;ED.pcTab=Q.kind;
  if(ED.fill)for(const p of ED.fill.cust)if(p.id===Q.id)Object.assign(p,edCustHit(Q));edTool(Q.kind==='tree'?'tree':Q.kind==='rock'?'rock':'piece');edAssetsChanged()}
// thumbnails and the setup picture, drawn after the panel's HTML
const edSideDraw1=edSideDraw;edSideDraw=function(){edSideDraw1();if(ED.side!=='pcs')return;let miss=0;for(const c of document.querySelectorAll('#edSide canvas[data-th]')){const s=edThumb(c.dataset.th);if(s)c.getContext('2d').drawImage(s,0,0);else miss=1}
  if(miss&&!edSideDraw.re){edSideDraw.re=setTimeout(()=>{edSideDraw.re=null;if((ED.side==='pcs'||ED_TOOLPANEL[ED.side]==='pcs')&&!ED.up)edSideDraw()},600)}edUpWire()};
ED_TIP.plant='Paint plants of the kind picked in Props (Plants tab): thin at the brush\'s edge · Ctrl+drag rubs them out';
