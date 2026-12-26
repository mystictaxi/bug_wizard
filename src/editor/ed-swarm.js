// MAP EDITOR SWARM NEST (8): the castle's bug nest on any map. It always goes against the north: click anywhere in a room or a clearing and it moves up to the
// nearest north wall, tree line or cliff foot with room for the fight before it. Click one to pick it and set how hard it fights; drag it, it finds
// its wall again when let go; Ctrl+click deletes it. Saved in paint.play.swarm, laid out by src/outdoors/painted-nest.js.
ED_TOOLS.splice(ED_TOOLS.findIndex(t=>t[0]==='nest')+1,0,['swarm','Swarm nest','8']);{const g=ED_GROUPS.find(g=>g[0]==='Play')[2];g.splice(g.indexOf('nest')+1,0,'swarm')}
ED_ICON.swarm='🐛';ED_TOOLPANEL.swarm='swarm';ED.swZ=0;
const ED_SWZ=[[0,'First nest: rows, bursts, divers'],[1,'Second nest: adds snakes, pincers, wedges'],[2,'Third nest: adds marching rows, helm bug walls']];
const edSwarms=()=>{const P=edPlayD();return P.swarm||(P.swarm=[])},edSwSel=()=>edSwarms()[ED.swSel]||null;
const edSwGround=()=>{const d=ED.doc,h=ED.lay.h.slice();pmBehindFix(h,d.W);return swarmGround(d,ED.Z,{...ED.lay,h})};
const edSwAt=(fx,fy)=>edSwarms().findIndex(q=>Math.abs(fx-q.x)<3.5&&fy>q.y-3&&fy<q.y+1);
/* its place by the wall, clear of the other nests; false (and says why) if there is none */
function edSwSnap(q){const s=swarmSpot(edSwGround(),q.x,q.y);if(!s){edMsg('No room for a swarm nest near there: it needs a north wall, tree line or cliff 7 tiles wide, and '+SWN.deep+' tiles of clear level ground before it');return false}
  if(edSwarms().some(o=>o!==q&&Math.abs(o.x-s[0]-.5)<9&&Math.abs(o.y-s[1]-.5)<5)){edMsg('Another swarm nest already stands there');return false}q.x=s[0]+.5;q.y=s[1]+.5;return true}
/* let go, it finds its wall again (or goes back) */
const edSwDrag=q=>edPlDrag(q,0,0,(mv,o)=>{if(!mv)return edDraw();if(!edSwSnap(q)){[q.x,q.y]=o;ED.undo.pop()}edChanged()});
ED_TOOLDOWN.swarm=(e,fx,fy,x,y)=>{if(edHid('ev')||edLock('ev')){edMsg('Marks are hidden or locked (Layers)');return}const L=edSwarms(),i=edSwAt(fx,fy);
  if(ED.alt){if(i<0)return edMsg('No swarm nest here to delete');edPush();L.splice(i,1);ED.swSel=null;edChanged();edSideDraw();return}
  if(i>=0){ED.swSel=i;edSwDrag(L[i]);edSideDraw();edDraw();return}
  if(!edInside(x,y))return;const q={x:x+.5,y:y+.5,z:ED.swZ};if(!edSwSnap(q))return;edPush();L.push(q);ED.swSel=L.length-1;edChanged();edSideDraw()};
ED_PANELS.swarm={title:'Swarm nest',html(){const Q=edSwSel(),z=Q?Q.z||0:ED.swZ;
  return`<p class="note">A big nest that sends bugs down the screen at him in formations. Burn it to end the fight. Click near a north wall, a tree line or a cliff: it moves up against it. Click one to pick it, drag to move it, Ctrl+click deletes it.</p>
  <p class="note"${Q?' style="color:#ffcf5a"':''}><b>${Q?'Editing this swarm nest':'New swarm nest'}</b></p><label>How hard it fights<select data-f="z">${ED_SWZ.map(([k,n])=>`<option value="${k}"${k===z?' selected':''}>${n}</option>`).join('')}</select></label>
  ${Q?'<div class="row"><button data-x="done">Done</button> <button data-x="del">Delete swarm nest</button></div>':''}`},
  on(x){if(x==='done')ED.swSel=null;else if(x==='del'&&edSwSel()){edPush();edSwarms().splice(ED.swSel,1);ED.swSel=null;edChanged()}else return;edDraw();edSideDraw()},
  input(t){if(t.dataset.f!=='z')return;const Q=edSwSel();if(Q){edPush();Q.z=+t.value;edChanged(1)}else ED.swZ=+t.value}};
ED_TIP.swarm='Click to put a swarm nest against the nearest north wall, tree line or cliff · click one to change it · drag moves it · Ctrl+click deletes it';
// the heap, and the ground it fights over
ED_DRAW.push((g,X,Y,z,d,RV)=>{const P=d.paint.play,L=P&&P.swarm;if(!L||!L.length||edHid('ev'))return;const S=edSwSel(),on=ED.tool==='swarm',G=on?ED.swG&&ED.swGk===ED.dirty&&ED.swGd===d?ED.swG:(ED.swGk=ED.dirty,ED.swGd=d,ED.swG=edSwGround()):null/* read again only after a change */;
  for(const q of L){const x=Math.floor(q.x),y=Math.floor(q.y);if(on&&!(ED.drag&&ED.drag.plm===q)&&swarmFit(G,x,y)){const r=swarmRect(G,x,y);g.strokeStyle='rgba(224,112,90,.8)';g.lineWidth=2;g.setLineDash([4,3]);g.strokeRect(X(r[0]),Y(r[1]),r[2]*z,r[3]*z);g.setLineDash([])}
    g.globalAlpha=RV&&!on?.4:.85;g.fillStyle='#7a4a30';g.strokeStyle=on&&q===S?'#ffcf5a':'#000';g.lineWidth=on&&q===S?3:2;g.beginPath();g.ellipse(X(x+.5),Y(y-.5),3.5*z,1.5*z,0,0,7);g.fill();g.stroke();g.globalAlpha=1;
    g.fillStyle='#ffd8b0';g.font=`700 ${Math.max(9,Math.round(z*1.1))}px Inter,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('SWARM '+((q.z||0)+1),X(x+.5),Y(y-.5))}});
