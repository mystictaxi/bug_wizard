// MAP EDITOR BOSS TRIGGER (9): drag over the tiles that bring on a boss when he steps on them, pick which boss, and place Worb's mark: the spot he walks to by
// himself and stands on, facing north, while it makes its entrance. The mark is put down with the trigger; drag it where he should stand. Ctrl+click deletes the
// two together. Saved in paint.play.boss, played by src/bosses/boss-intro.js.
ED_TOOLS.splice(ED_TOOLS.findIndex(t=>t[0]==='swarm')+1,0,['boss','Boss trigger','9','Boss']);{const g=ED_GROUPS.find(g=>g[0]==='Play')[2];g.splice(g.indexOf('swarm')+1,0,'boss')}
ED_ICON.boss='🐉';ED_TOOLPANEL.boss='boss';ED.bsK='dragon';ED.bsSel=null;
const edBosses=()=>{const P=edPlayD();return P.boss||(P.boss=[])},edBsSel=()=>edBosses()[ED.bsSel]||null;
const edBsOff=()=>{ED.bsSel=null;edDraw();edSideDraw()};
ED_TOOLDOWN.boss=(e,fx,fy,x,y)=>{if(edHid('ev')||edLock('ev')){edMsg('Marks are hidden or locked (Layers)');return}const L=edBosses(),j=L.findIndex(q=>Math.hypot(q.m.x-fx,q.m.y-fy)<.8),i=j>=0?j:L.findIndex(q=>pmIn(q,fx,fy));
  if(ED.alt){if(i<0)return edMsg('No boss trigger here to delete');edPush();L.splice(i,1);edChanged(1);edBsOff();return}
  if(i>=0){const q=j>=0?L[i].m:L[i],o=[q.x,q.y];ED.bsSel=i;edPush();ED.drag={plm:q,dx:fx-q.x,dy:fy-q.y,up:()=>{if(q.x===o[0]&&q.y===o[1])ED.undo.pop();edChanged(1)}};edSideDraw();edDraw();return}
  if(!edInside(x,y))return;ED.drag={plbox:1,x0:x,y0:y,x1:x,y1:y,put:(a,b,w,h)=>{edPush();/* his mark to begin with: a few tiles on into the map from there */L.push({x:a,y:b,w,h,k:ED.bsK,...edProtoDef(ED.bsK),m:{x:Math.floor(a+w/2)+.5,y:Math.max(PM_M,b-4)+.5}});ED.bsSel=L.length-1;edChanged(1);edSideDraw()}}};
ED_PANELS.boss={title:'Boss trigger',html(){const Q=edBsSel(),k=Q?Q.k:ED.bsK;
  return`<p class="note">Drag over the tiles that bring the boss on. When Worb steps on them he walks to his mark (W), faces north and holds still; the boss lands in front of him and roars; then the fight starts. It happens once.</p><p class="note">Drag the mark to where he should stand: the middle of the fighting ground, with open ground to the north. Ctrl+click deletes a trigger and its mark.</p>
  <p class="note"${Q?' style="color:#ffcf5a"':''}><b>${Q?'Editing this boss trigger':'New boss trigger'}</b></p><label>Boss<select data-f="k">${bossKinds().map(([v,n])=>`<option value="${v}"${v===k?' selected':''}>${edEsc(n)}</option>`).join('')}</select></label>
  ${Q?'<div class="row"><button data-x="done">Done</button> <button data-x="del">Delete boss trigger</button></div>':''}`},
  on(x){if(x==='del'&&edBsSel()){edPush();edBosses().splice(ED.bsSel,1);edChanged(1)}else if(x!=='done')return;edBsOff()},
  input(t){if(t.dataset.f!=='k')return;const Q=edBsSel();if(Q){edPush();Q.k=t.value;delete Q.mon;Object.assign(Q,edProtoDef(Q.k));edChanged(1)}else ED.bsK=t.value}};
ED_TIP.boss='Drag over the tiles that bring on a boss, then drag Worb\'s mark (W) to where he should stand · click one to change it · Ctrl+click deletes it';
// the tiles, his mark with the way he faces, and where the boss comes down
ED_DRAW.push((g,X,Y,z,d,RV)=>{const P=d.paint.play,L=P&&P.boss;if(!L||!L.length||edHid('ev'))return;const S=edBsSel(),on=ED.tool==='boss';g.save();g.globalAlpha=RV&&!on?.5:1;g.textAlign='center';g.textBaseline='middle';
  for(const q of L){const c=on&&q===S?'#ffcf5a':'#ff5a4a',m=q.m,x=X(m.x),y=Y(m.y),r=Math.max(6,z*.8),D=bossBase(q.k,q);g.fillStyle='rgba(190,48,48,.35)';g.fillRect(X(q.x),Y(q.y),q.w*z,q.h*z);g.strokeStyle=c;g.lineWidth=2;g.strokeRect(X(q.x),Y(q.y),q.w*z,q.h*z);
    g.setLineDash([4,3]);g.beginPath();g.moveTo(X(q.x+q.w/2),Y(q.y+q.h/2));g.lineTo(x,y);g.stroke();if(on&&D){const b=m.y-dragonNose(D)-BSI.GAP;g.beginPath();g.ellipse(x,Y(b),3*z,4*z,0,0,7);g.moveTo(x,Y(b+4));g.lineTo(x,Y(m.y-BSI.GAP));g.stroke()}g.setLineDash([]);
    g.fillStyle='#6cb4ff';g.strokeStyle=on&&q===S?'#ffcf5a':'#000';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(x-r*.5,y-r*1.2);g.lineTo(x,y-r*1.8);g.lineTo(x+r*.5,y-r*1.2);g.closePath();g.fill();g.fillStyle='#000';g.font=`700 ${Math.round(r*1.05)}px Inter,sans-serif`;g.fillText('W',x,y+1);
    g.fillStyle=c;g.font=`700 ${Math.max(9,Math.round(z*.7))}px Inter,sans-serif`;g.fillText('BOSS',X(q.x+q.w/2),Y(q.y+q.h/2))}g.restore()});
