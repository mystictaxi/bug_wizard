// MAP EDITOR CHECK: the Check panel builds the map as the game will and lists what's wrong with it (pmCheck, src/outdoors/painted-check.js):
// places the start can't reach, pieces in the wall or on top of each other, missing pictures, twins. Click a finding to look at it.
ED_SIDEB.push(['check','Check']);
function edCheckRun(){if(ED.line)edLineEnd();edFill();let L;try{L=ED.fill?pmCheck(ED.doc):[{lv:'err',t:'The map did not build (see the message at the bottom)'}]}catch(e){console.error(e);L=[{lv:'err',t:'The check failed: '+e.message}]}
  ED.chk={L,t:Date.now()};edSideDraw();edDraw()}
function edLook(x,y){const cv=document.getElementById('edC');if(!cv)return;ED.zoom=Math.max(ED.zoom,10);ED.ox=cv.clientWidth/2-x*ED.zoom;ED.oy=cv.clientHeight/2-y*ED.zoom;ED.flash=[x,y,Date.now()];edDraw();setTimeout(edDraw,1600)}
ED_PANELS.check={title:'Check',html(){const C=ED.chk,L=C&&C.L||[],n=lv=>L.filter(f=>f.lv===lv).length;
  return`<p class="note">Builds the map as the game will and lists what's wrong: places the start can't reach, props in the wall or overlapping, missing pictures, twins. Run it before you hand the map in.</p>
  <div class="row"><button data-x="run">Check the map</button></div>
  ${C?`<p>${L.length?`${n('err')} problems, ${n('warn')} warnings`:'All clear.'}</p><div class="list">${L.map((f,i)=>`<div class="it"><button data-x="go" data-i="${i}"${f.x==null?' disabled':''}>${f.lv==='err'?'⛔':'⚠'} ${edEsc(f.t)}${f.x!=null&&f.y!=null?`<i>${Math.floor(f.x)-PM_M}, ${Math.floor(f.y)-PM_M}</i>`:''}</button></div>`).join('')}</div>`:''}`},
  on(x,b){if(x==='run')edCheckRun();else if(x==='go'){const f=ED.chk.L[+b.dataset.i];if(f&&f.x!=null)edLook(f.x,f.y==null?ED.doc.H/2:f.y)}}};
// a ring round the finding just clicked
ED_DRAW.push((g,X,Y,z)=>{const F=ED.flash;if(!F||Date.now()-F[2]>1500)return;g.strokeStyle='#ff5a3a';g.lineWidth=3;g.beginPath();g.arc(X(F[0]),Y(F[1]),z*1.6,0,7);g.stroke()});ED_DRAW[ED_DRAW.length-1].live=1;
