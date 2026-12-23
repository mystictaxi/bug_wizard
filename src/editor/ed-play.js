// MAP EDITOR PLAY: what makes a map a game. Enemy spawner (D; 'nest' in the data) puts down a spot where one creature kind comes out (how many, its territory, its temper); Pickup (P) a
// thing to take (rings, stones, gear, oil, bombs, tonics, a chest holding one of them); Event (L) a named arrival spot, a door or an edge exit
// that leads to another map, a trigger box with an action from a fixed list, or a shelter box where he can rest; Character (Z) someone standing with lines to say; Danger (5)
// paints poison mist (the veil ring takes him through). Click a mark with its tool to pick it and change it in the panel; drag it to move it;
// Ctrl+click deletes it. All of it lives in paint.play (and the danger layer dz). Read by src/outdoors/painted-play.js.
ED_LAY.push('dz');ED_VIS.push(['dz','Danger zones']);if(!ED_SNAPK.includes('play'))ED_SNAPK.push('play');
ED_TOOLS.splice(ED_TOOLS.findIndex(t=>t[0]==='erase'),0,['nest','Enemy spawner','D','Spawner'/* on its button, where the whole name doesn't fit */],['pick','Pickup','P'],['event','Event','L'],['npc','Character','Z'],['danger','Danger','5']);ED_SIDEB.push(['play','Play']);
ED_GROUPS.splice(ED_GROUPS.findIndex(g=>g[0]==='Marks')+1,0,['Play','#e0705a',['nest','pick','event','npc','danger']]);
Object.assign(ED_ICON,{nest:'👾',pick:'💎',event:'🚪',npc:'🧙',danger:'☠'});Object.assign(ED_TOOLPANEL,{nest:'play',pick:'play',event:'play',npc:'play',danger:'play'});
{const t0=edTool;edTool=function(t){const was=ED.tool;t0(t);if(t!==was&&ED_TOOLPANEL[t]==='play'&&ED.side==='play')edSideDraw()}}
ED_LTOOLS.danger={k:'dz',vis:'dz',v:()=>1};
const edPlayD=()=>{const p=ED.doc.paint;return p.play||(p.play={nests:[],picks:[],ev:[],npcs:[]})};
ED.plNest={k:'milli',n:5,r:6,tm:'hostile',re:0,rt:20};ED.plPick='mana';ED.plEv='entry';ED.plSel=null;ED.plChest='mana';
const ED_TM=[['hostile','Hostile: comes for you'],['calm','Calm: leaves you alone till hurt'],['harmless','Harmless: never hurts you']];
const ED_EVK=[['entry','Arrival spot'],['door','Door (leads to a map)'],['exit','Edge exit (box)'],['trig','Trigger box'],['shelter','Shelter (box)']];
const ED_ACT=[['text','Show a line of text'],['pan','Camera looks at a spot'],['wave','Spawn a wave'],['lock','Lock a door'],['unlock','Unlock a door']];
const ED_FACE=[[6,'North'],[2,'South'],[0,'East'],[4,'West']];
const edPickK=()=>[['mana','Oil flask'],['bombs','Bombs'],['kit','Tonic'],['chest','Chest'],...Object.entries(GEAR_IT).map(([id,g])=>[id,g.nm])];
const edPlL=t=>edPlayD()[{nest:'nests',pick:'picks',event:'ev',npc:'npcs'}[t]];
// a mark under the pointer: points within half a tile, boxes anywhere inside
function edPlAt(t,fx,fy){const L=edPlL(t);if(!L)return -1;for(let i=L.length-1;i>=0;i--){const q=L[i];if(q.w){if(fx>=q.x&&fx<q.x+q.w&&fy>=q.y&&fy<q.y+q.h)return i}else if(Math.hypot(q.x-fx,q.y-fy)<.7)return i}return -1}
for(const t of['nest','pick','event','npc'])ED_TOOLDOWN[t]=(e,fx,fy,x,y)=>{if(edHid('ev')||edLock('ev')){edMsg('Marks are hidden or locked (Layers)');return}const L=edPlL(t),i=edPlAt(t,fx,fy);
  if(ED.alt){if(i<0)return edMsg('Nothing of this tool\'s here to take away');edPush();L.splice(i,1);ED.plSel=null;edChanged(1);edSideDraw();return}
  if(i>=0){ED.plSel={t,i};ED.plLastF=null;ED.drag={plm:L[i],dx:fx-L[i].x,dy:fy-L[i].y};edSideDraw();edDraw();return}
  if(!edInside(x,y))return;const box=t==='event'&&['exit','trig','shelter'].includes(ED.plEv);edPush();
  if(box){ED.drag={plbox:1,x0:x,y0:y,x1:x,y1:y};return}
  const q=t==='nest'?{x:x+.5,y:y+.5,...ED.plNest,...edProtoDef(ED.plNest.k)}:t==='pick'?{x:x+.5,y:y+.5,k:ED.plPick,...(ED.plPick==='chest'?{in:ED.plChest}:{})}:t==='npc'?{x:x+.5,y:y+.5,name:'Stranger',look:'worb',lines:['...']}:
    {x:x+.5,y:y+.5,k:ED.plEv,name:ED.plEv==='entry'?'arrival '+(edPlayD().ev.filter(v=>v.k==='entry').length+1):ED.plEv==='door'?'door '+(edPlayD().ev.filter(v=>v.k==='door').length+1):'',face:2,to:'',at:''};
  L.push(q);ED.plSel={t,i:L.length-1};edChanged(1);edSideDraw()};
// dragging: a mark moves with the pointer, a box being drawn grows (both hooked into edMove/edUp below)
function edPlMove(fx,fy,x,y){const D=ED.drag;if(!D)return false;if(D.plm){const q=D.plm;if(q.w){q.x=Math.round(fx-D.dx);q.y=Math.round(fy-D.dy)}else if(edInside(x,y)){q.x=x+.5;q.y=y+.5}edDraw();return true}if(D.plbox){D.x1=x;D.y1=y;edDraw();return true}return false}
function edPlUp(){const D=ED.drag;if(!D)return false;if(D.plm){ED.drag=null;if(D.up)D.up();else edChanged(1);return true}if(D.plbox){ED.drag=null;const L=edPlayD().ev;L.push({k:ED.plEv,x:Math.min(D.x0,D.x1),y:Math.min(D.y0,D.y1),w:Math.abs(D.x1-D.x0)+1,h:Math.abs(D.y1-D.y0)+1,to:'',at:'',act:'text',txt:'',once:1,n:6,kind:'milli',door:'',px:null,py:null});ED.plSel={t:'event',i:L.length-1};edChanged(1);edSideDraw();return true}return false}
const edProtoDef=k=>{if(k[0]==='~'){const v=MON.vars.find(q=>q.id===k.slice(1));return v?{mon:JSON.parse(JSON.stringify(v))}:{}}/* a variant too */if(k[0]!=='@')return{};const d=(typeof PRL!=='undefined'&&PRL||[]).find(q=>q.id===k.slice(1));return d?{def:JSON.parse(JSON.stringify(d))}:{}}/* a creature of his own goes into the map whole: it lives only in his browser */;
const edPlSelQ=()=>{const S=ED.plSel;if(!S)return null;const L=edPlL(S.t);return L&&L[S.i]?L[S.i]:null};
ED_PANELS.play={title:'Play: enemy spawners, pickups, events, characters, danger',html(){const P=edPlayD(),S=edPlSelQ(),t=ED.plSel&&ED.plSel.t,sel=(f,v,opts)=>`<select data-f="${f}">${opts.map(([k,n])=>`<option value="${k}"${String(v)===String(k)?' selected':''}>${edEsc(n)}</option>`).join('')}</select>`,num=(f,v,a,b)=>`<input type="number" data-f="${f}" value="${v}" min="${a}" max="${b}" style="width:4em">`,txt=(f,v)=>`<input data-f="${f}" value="${edEsc(v||'')}">`,resp=(p,q)=>`<div class="row">comes back ${sel(p+'re',q.re?1:0,[[0,'never'],[1,'forever']])}${q.re?` ${num(p+'rt',q.rt??20,1,600)} s after one dies`:''}</div>`,
    kinds=pmNestKinds().map(k=>[k[0],k[1]]),evs=P.ev.filter(v=>v.k==='door').map(v=>[v.name,v.name]),Q=S&&edOnly(ED.plSel.t)?S:null/* a picked mark shows in its own tool's panel */;
    let h=`${edOnly('nest','pick','event','npc')?'<p class="note">Click to put one down, click one to pick it and change it here, drag to move it, Ctrl+click deletes it.</p>':''}${edOnly('danger')?'<p class="note">Danger (5) paints poison mist; Ctrl+drag rubs it out. The Veil ring gets him through it.</p>':''}${edOnly('start')?'<p class="note">Start (X): click where he starts.</p>':''}
  ${Q?'':`${ED.tool==='nest'?`<p class="note"><b>New enemy spawner</b></p><div class="row">${sel('nk',ED.plNest.k,kinds)} ${num('nn',ED.plNest.n,1,20)} in it</div><div class="row">territory ${num('nr',ED.plNest.r,2,20)} tiles ${sel('ntm',ED.plNest.tm,ED_TM)}</div>${resp('n',ED.plNest)}`:''}
  ${ED.tool==='pick'?`<p class="note"><b>New pickup</b></p><div class="row">${sel('pk',ED.plPick,edPickK())}${ED.plPick==='chest'?' holding '+sel('pin',ED.plChest,edPickK().filter(k=>k[0]!=='chest')):''}</div>`:''}
  ${ED.tool==='event'?`<p class="note"><b>New event</b>: pick one, then click (or drag a box)</p><div class="row">${ED_EVK.map(([k,n])=>`<button data-x="ek" data-v="${k}"${ED.plEv===k?' style="border-color:#c9a14a"':''}>${edEsc(n)}</button>`).join('')}</div>`:''}`}
  <i hidden data-m></i>${edOnly('start')?`<p class="note">He faces ${sel('sface',P.face??2,ED_FACE)}</p>`:''}${edOnly('nest')?`<p class="note">Wild creatures besides your spawners: ${sel('wild',P.wild??(P.nests.length?0:1),[[1,'yes'],[0,'no']])}</p>`:''}`;
    if(Q){const map=h.slice(h.indexOf('<i hidden data-m></i>'));h=`<p class="note" style="color:#ffcf5a"><b>Editing this ${t==='nest'?'enemy spawner':t==='pick'?'pickup':t==='npc'?'character':ED_EVK.find(e=>e[0]===Q.k)[1]}</b> (the one ringed in gold on the map). Done goes back to putting down new ones.</p>`;
      if(t==='nest')h+=`<div class="row">${sel('q.k',Q.k,kinds)} ${num('q.n',Q.n,1,20)}</div><div class="row">territory ${num('q.r',Q.r,2,20)} ${sel('q.tm',Q.tm,ED_TM)}</div>${resp('q.',Q)}`;
      if(t==='pick')h+=`<div class="row">${sel('q.k',Q.k,edPickK())}${Q.k==='chest'?' holding '+sel('q.in',Q.in||'mana',edPickK().filter(k=>k[0]!=='chest')):''}</div>`;
      if(t==='npc')h+=`<label>Name${txt('q.name',Q.name)}</label><label>Lines (one a line; each press of Action beside him shows the next)<textarea data-f="q.lines" rows="5">${edEsc((Q.lines||[]).join('\n'))}</textarea></label>`;
      if(t==='event'){if(Q.k==='entry'||Q.k==='door')h+=`<label>Name${txt('q.name',Q.name)}</label>`;
        if(Q.k==='entry')h+=`<div class="row">he faces ${sel('q.face',Q.face??2,ED_FACE)}</div><p class="note">Another map's door or exit lands him here when it names this map and this spot.</p>`;
        if(Q.k==='door'||Q.k==='exit')h+=`<label>Leads to map${sel('q.to',Q.to||'',[['','(none yet)'],...(ED.mapList||[]).filter(m=>m.name&&m._id!==ED.doc._id).map(m=>[m.name,m.name])])}</label><label>Arriving at (its arrival spot's name; blank: its start)${txt('q.at',Q.at)}</label>${Q.k==='door'?`<div class="row">${sel('q.lock',Q.lock?1:0,[[0,'open'],[1,'locked till a trigger unlocks it']])}</div><p class="note">Put it on a building's door, or anywhere: walking onto it takes him through.</p>`:''}`;
        if(Q.k==='shelter')h+='<p class="note">Tired and standing in here with nothing hostile near, Action sits him down to smoke his pipe: the only full cure for exhaustion. Dry ground only.</p>';
        if(Q.k==='trig'){h+=`<div class="row">${sel('q.act',Q.act,ED_ACT)} ${sel('q.once',Q.once?1:0,[[1,'once'],[0,'every time']])}</div>`;
          if(Q.act==='text')h+=`<label>Text${txt('q.txt',Q.txt)}</label>`;
          if(Q.act==='pan')h+=`<p class="note">Looks at the middle of the box unless you set a spot:</p><div class="row">x ${num('q.px',Q.px??'',0,999)} y ${num('q.py',Q.py??'',0,999)}</div>`;
          if(Q.act==='wave')h+=`<div class="row">${num('q.n',Q.n||6,1,30)} of ${sel('q.kind',Q.kind||'milli',kinds)}</div><p class="note">They come in from the box's edges, hostile.</p>`;
          if(Q.act==='lock'||Q.act==='unlock')h+=`<div class="row">door ${sel('q.door',Q.door||'',[['','(pick one)'],...evs])}</div>`}}
      h+=`<div class="row"><button data-x="pldone">Done</button> <button data-x="pldel">Delete ${t==='nest'?'enemy spawner':t==='pick'?'pickup':t==='npc'?'character':'event'}</button></div><hr>`+map}
    return h},
  after(){if(typeof protoAll==='function'&&!edPlayD.pr){edPlayD.pr=1;protoAll().then(()=>{if(ED.side==='play'||ED_TOOLPANEL[ED.side]==='play')edSideDraw()})}if(!ED.mapList&&typeof edsAll==='function')edsAll().then(L=>{ED.mapList=L;if(ED.side==='play'||ED_TOOLPANEL[ED.side]==='play')edSideDraw()})},
  on(x,b){if(x==='pldone'){ED.plSel=null;edDraw();edSideDraw();return}if(x==='ek'){ED.plEv=b.dataset.v;edTool('event');edSideDraw();return}if(x==='pldel'){const S=ED.plSel;if(!S)return;edPush();edPlL(S.t).splice(S.i,1);ED.plSel=null;edChanged(1);edSideDraw()}},
  input(t){const f=t.dataset.f,v=t.value,P=edPlayD();if(!f)return;
    if(f==='nk'){ED.plNest.k=v;edTool('nest')}else if(f==='nn')ED.plNest.n=+v;else if(f==='nr')ED.plNest.r=+v;else if(f==='ntm'){ED.plNest.tm=v;edTool('nest')}else if(f==='nre'){ED.plNest.re=+v;edSideDraw()}else if(f==='nrt')ED.plNest.rt=+v;
    else if(f==='pk'){ED.plPick=v;edTool('pick');edSideDraw()}else if(f==='pin')ED.plChest=v;else if(f==='ek'){ED.plEv=v;edTool('event')}
    else if(f==='sface'){edPush();P.face=+v;edChanged(1)}else if(f==='wild'){edPush();P.wild=+v;edChanged(1)}
    else if(f.startsWith('q.')){const Q=edPlSelQ();if(!Q)return;const k=f.slice(2),u=f+ED.plSel.t+ED.plSel.i;if(ED.plLastF!==u){edPush();ED.plLastF=u}/* one undo step for a run of typing in one box */
      if(k==='lines')Q.lines=v.split('\n').map(s=>s.trim()).filter(Boolean);else if(['n','r','face','lock','once','re','rt'].includes(k))Q[k]=+v;else if(k==='k'&&ED.plSel.t==='nest'){Q.k=v;delete Q.def;delete Q.mon;Object.assign(Q,edProtoDef(v))}else if(k==='kind'){Q.kind=v;delete Q.def;delete Q.mon;Object.assign(Q,edProtoDef(v))}else if(k==='px'||k==='py')Q[k]=v===''?null:+v;else Q[k]=v;
      edChanged(1);if(['k','act','to','re'].includes(k))edSideDraw()}}};
ED_DRAW.push((g,X,Y,z,d,RV)=>{const A=ED.lay.dz;if(A&&!edHid('dz')&&A.some(v=>v)){g.globalAlpha=RV?.3:.55;g.fillStyle='#6a2a8a';for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++)if(A[x+y*d.W])g.fillRect(X(x),Y(y),z,z);g.globalAlpha=1}
  if(edHid('ev'))return;const P=d.paint.play;if(!P)return;const on=['nest','pick','event','npc'].includes(ED.tool)||!RV,S=edPlSelQ();g.globalAlpha=on?1:.6;
  const dot=(q,c,s)=>{const x=X(q.x),y=Y(q.y),r=Math.max(6,z*.8);g.fillStyle=c;g.strokeStyle=q===S?'#ffcf5a':'#000';g.lineWidth=q===S?3:2;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.fillStyle='#000';g.font=`700 ${Math.round(r*1.05)}px Inter,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y+1)};
  for(const q of P.nests){if(q===S||ED.tool==='nest'){g.strokeStyle='rgba(224,112,90,.8)';g.setLineDash([4,3]);g.beginPath();g.arc(X(q.x),Y(q.y),q.r*z,0,7);g.stroke();g.setLineDash([])}dot(q,q.tm==='harmless'?'#8cc850':q.tm==='calm'?'#e0c070':'#e0705a','S')}
  for(const q of P.picks)dot(q,q.k==='chest'?'#b8864a':GEAR_IT[q.k]?'#c9a14a':'#6cb4ff',q.k==='chest'?'C':'+');
  for(const q of P.npcs)dot(q,'#b0a0e0','"');
  for(const q of P.ev){if(q.w){g.strokeStyle=q===S?'#ffcf5a':q.k==='exit'?'#6fd0ff':q.k==='shelter'?'#a895de':'#ff9a50';g.lineWidth=2;g.setLineDash([5,3]);g.strokeRect(X(q.x),Y(q.y),q.w*z,q.h*z);g.setLineDash([]);g.fillStyle=g.strokeStyle;g.font=`700 ${Math.max(9,Math.round(z*.7))}px Inter,sans-serif`;g.textAlign='left';g.textBaseline='top';g.fillText(q.k==='exit'?'EXIT → '+(q.to||'?'):q.k==='shelter'?'SHELTER':(q.act||'').toUpperCase(),X(q.x)+3,Y(q.y)+2)}
    else dot(q,q.k==='entry'?'#9fe6e0':q.lock?'#a05050':'#e0956a',q.k==='entry'?'↓':'D')}
  const D=ED.drag;if(D&&D.plbox){g.strokeStyle='#fff';g.setLineDash([4,3]);g.strokeRect(X(Math.min(D.x0,D.x1)),Y(Math.min(D.y0,D.y1)),(Math.abs(D.x1-D.x0)+1)*z,(Math.abs(D.y1-D.y0)+1)*z);g.setLineDash([])}g.globalAlpha=1});
Object.assign(ED_TIP,{nest:'Click to put down an enemy spawner (kind, how many, territory and temper in Play) · click one to change it · Ctrl+click deletes it',pick:'Click to put down the pickup picked in Play · a chest holds the thing you pick for it',
  event:'Arrival spot or door: click · edge exit, trigger box or shelter: drag a box · click one to set where it leads or what it does',npc:'Click to put down a character, then write their lines in Play',danger:'Paint poison mist: it hurts him unless he wears the veil ring · Ctrl+drag rubs it out'});
