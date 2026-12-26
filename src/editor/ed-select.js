// MAP EDITOR SELECT (V): one tool that picks anything on the map, indoors and out. ED_SELK lists every kind of thing there is, topmost first; a click picks
// the top one under the pointer, another click on the same spot the one beneath it (the panel lists them all). Whatever is picked opens its own panel,
// drags to a new place where it can be moved, and goes with Delete or Ctrl+click. A new kind of thing in the editor = one more entry here:
//   {k, vis its layer (Layers: hidden or locked is not picked), at(fx,fy,x,y) the ones under the pointer, cur() the one picked, set(r) pick it (null: let go),
//    key(r) tells two apart, name(r), del(r) (none: it can't be deleted), drag(r,fx,fy,x,y,was) starts a drag (was: it was picked already), side(r) its panel, out(r) its outline}
const ED_SELK=[];
Object.assign(ED_TOOLPANEL,{select:'select'});Object.assign(ED,{mkSel:null,bnSel:null,dcSel:null,bPick:null,bsM:0,ptSel:null,skSide:null,stkAt:null,clk:null});
const edSelOn=()=>ED.tool==='select'||ED.tool==='isel',edMarkR=()=>Math.max(.8,7/ED.zoom)/* a mark is never smaller on screen than this many tiles */;
const edPlayL=n=>(ED.doc.paint.play||{})[n]||[];
/* everything under a point, topmost first, as [{K, r}]; locked: what is hidden stays out, what is locked counts */
function edStack(fx,fy,locked){const x=Math.floor(fx),y=Math.floor(fy),out=[];if(edInn()&&!edInside(x,y))return out;for(const K of ED_SELK){if(K.vis&&(edHid(K.vis)||!locked&&edLock(K.vis)))continue;for(const r of K.at(fx,fy,x,y))out.push({K,r})}return out}
function edPicked(){if(!ED.doc)return null;for(const K of ED_SELK){const r=K.cur();if(r)return{K,r}}return null}
const edPickSame=(a,b)=>!!a&&!!b&&a.K===b.K&&(a.K.same?a.K.same(a.r,b.r):a.K.key(a.r)===b.K.key(b.r));
function edPickNone(keep){for(const K of ED_SELK)if(!keep||!keep.includes(K.k))K.set(null)}
const edSideGo=n=>{const s=ED_TOOLS.some(q=>q[0]===n)?edToolPanel(n)||n:n;if(ED.side!==s)edSide(s);else edSideDraw()},edSideHome=()=>edSideGo(ED.tool);
function edPick(c){edPickNone();c.K.set(c.r);const s=c.K.side&&c.K.side(c.r)||ED.tool;ED.skSide=s===ED.tool?null:s;edSideGo(s);edDraw()}
function edLetGo(){edPickNone();ED.stkAt=null;const own=ED.skSide&&ED.side===ED.skSide||ED.side===ED.tool;ED.skSide=null;if(own)edSideHome();edDraw()}
function edPickDel(c){if(!c.K.del||c.K.stay&&c.K.stay(c.r))return edMsg(c.K.name(c.r)+' can be moved, not deleted');const n=c.K.name(c.r);c.K.del(c.r);edPickNone();edSideDraw();edDraw();edMsg('Deleted: '+n+' (Ctrl+Z brings it back)')}
function edSelDown(e,fx,fy,x,y){const cur=edPicked(),S=edStack(fx,fy),at=ED.stkAt,near=at&&Math.hypot(at[0]-fx,at[1]-fy)<Math.max(.6,4/ED.zoom);
  if(cur&&cur.K.k==='line'&&!edLock('ln')&&edLineGrab(fx,fy,S.length>0&&S[0].K.k!=='line'))return;
  if(ED.alt){if(!S.length||S[0].K.k==='patch'&&edPat(S[0].r).big)return edMsg('Nothing here to delete (the ground: pick it first, then Delete)');return edPickDel(S[0])}
  if(!S.length){edLetGo();if(edStack(fx,fy,1).length)edMsg('That is locked (Layers)');return}
  /* on the same spot again: what is picked stays in hand (to drag it), and letting go without a drag moves on to the one beneath */
  const j=cur&&near?S.findIndex(c=>edPickSame(c,cur)):-1,was=j>=0||edPickSame(S[0],cur),c=j>=0?S[j]:S[0];ED.stkAt=[fx,fy];ED.clk={x:e.clientX,y:e.clientY,next:j>=0&&S.length>1?S[(j+1)%S.length]:null};
  if(!was)edPick(c);else edSideDraw();if(c.K.drag)c.K.drag(was?edPicked().r:c.r,fx,fy,x,y,was);edDraw()}
ED_TOOLDOWN.select=ED_TOOLDOWN.isel=edSelDown;
{const u0=edUp;edUp=function(e){const D=ED.drag,C=ED.clk;ED.clk=null;u0(e);if(C&&C.next&&D&&!D.pan&&!D.A&&e&&Math.hypot(e.clientX-C.x,e.clientY-C.y)<4&&edSelOn())edPick(C.next);else if(C&&C.next&&!D&&edSelOn())edPick(C.next)}}
/* a mark dragged: one undo step, and none if it never left */
function edPlDrag(q,dx,dy,up){const o=[q.x,q.y];edPush();ED.drag={plm:q,dx,dy,up:()=>{const mv=q.x!==o[0]||q.y!==o[1];if(!mv)ED.undo.pop();if(up)up(mv,o);else if(mv)edChanged(1)}}}
/* its button stands first in the tool column, over every other group, on every kind of map */
for(const g of ED_GROUPS)g[2]=g[2].filter(t=>t!=='select'&&t!=='isel');ED_GROUPS.unshift(['Pick','#e4e6ee',['select','isel']]);
// ---- the start and the camp
ED_SELK.push({k:'mark',vis:'ev',at(fx,fy){const d=ED.doc,r=edMarkR(),L=[];for(const n of['start','supply']){if(n==='supply'&&edInn())continue;const[a,b]=d[n];if(Math.hypot(a-fx,b-fy)<r||n==='start'&&ED.real&&Math.abs(a-fx)<.7&&fy>b-2&&fy<b+.3)L.push(n)}return L},
  cur:()=>ED.mkSel,set(r){ED.mkSel=r},key:r=>r,name:r=>r==='start'?'Start':'Supply camp',drag(r){ED.drag={mark:r==='start'?'start':'camp',quiet:1}},side:r=>r==='start'?'start':null,out:r=>({circ:[...ED.doc[r],edMarkR()+.15]})});
// ---- the Play marks: spawners, pickups, characters, arrival spots and doors; further down the boxes, boss triggers and swarm nests, which other things stand in
const ED_SELN={nest:'nests',pick:'picks',npc:'npcs',event:'ev'},edPlR=r=>edPlayL(ED_SELN[r.t])[r.i];
function edPlName(r){const q=edPlR(r);if(!q)return'Mark';if(r.t==='nest')return'Enemy spawner: '+((pmNestKinds().find(k=>k[0]===q.k)||[])[1]||'creature');if(r.t==='pick')return(edPickK().find(k=>k[0]===q.k)||[0,'Pickup'])[1];if(r.t==='npc')return q.name||'Character';return ED_EVK.find(e=>e[0]===q.k)[1]+(q.name?': '+q.name:'')}
const edPlKind=(k,box)=>({k,vis:'ev',at(fx,fy){const L=[],R=edMarkR();for(const t in ED_SELN)edPlayL(ED_SELN[t]).forEach((q,i)=>{if(!!q.w===box&&(box?fx>=q.x&&fx<q.x+q.w&&fy>=q.y&&fy<q.y+q.h:Math.hypot(q.x-fx,q.y-fy)<R))L.push({t,i})});return L.reverse()},
  cur(){const S=ED.plSel,q=S&&edPlR(S);return q&&!!q.w===box?S:null},set(r){ED.plSel=r;ED.plLastF=null},key:r=>r.t+r.i,name:edPlName,del(r){edPush();edPlayL(ED_SELN[r.t]).splice(r.i,1);edChanged(1)},
  drag(r,fx,fy){const q=edPlR(r);edPlDrag(q,fx-q.x,fy-q.y)},side:r=>r.t,out(r){const q=edPlR(r);return box?{rect:[q.x,q.y,q.w,q.h]}:{circ:[q.x,q.y,edMarkR()+.15]}}});
ED_SELK.push(edPlKind('play',false));
const edBsKind=(k,m)=>({k,vis:'ev',at(fx,fy){const L=[];edPlayL('boss').forEach((q,i)=>{if(m?Math.hypot(q.m.x-fx,q.m.y-fy)<edMarkR():pmIn(q,fx,fy))L.push({i})});return L},cur:()=>ED.bsSel!=null&&!!ED.bsM===m&&edPlayL('boss')[ED.bsSel]?{i:ED.bsSel}:null,set(r){ED.bsSel=r?r.i:null;ED.bsM=m},key:r=>''+r.i,
  name:()=>m?'Worb\'s mark for the boss':'Boss trigger',del(r){edPush();edPlayL('boss').splice(r.i,1);edChanged(1)},drag(r,fx,fy){const q=edPlayL('boss')[r.i],o=m?q.m:q;edPlDrag(o,fx-o.x,fy-o.y)},side:()=>'boss',out(r){const q=edPlayL('boss')[r.i];return m?{circ:[q.m.x,q.m.y,edMarkR()+.15]}:{rect:[q.x,q.y,q.w,q.h]}}});
ED_SELK.push(edBsKind('bossmark',true));
// ---- trees, rocks, bushes, objects, lights, his own pieces; the bones the fill laid
const ED_PNAME={t:'Tree',r:'Rock',b:'Bush',s:'Resting place',c:'Prop',L:'Light'};
const edPcName=p=>p.k==='c'?(edPc(p.id)||{}).name||'Prop':p.k==='L'?(ED_LIGHTS.find(l=>l[0]===p.it.kind)||[0,'Light'])[1]:p.k==='s'?(SEATS.v[p.v][0]?'Stump':'Low rock'):ED_PNAME[p.k];
ED_SELK.push({k:'piece',vis:'pc',at:(fx,fy)=>edHits(fx,fy),cur:()=>ED.sel,set(r){ED.sel=r},key:p=>p.k+','+p.x+','+p.y,name:edPcName,del(p){edPush();edDelete(p);edChanged(1)},drag(p,fx,fy){ED.drag={piece:p,dx:fx-p.x,dy:fy-p.y}},side:()=>ED.side==='pcs'?'pcs':null/* the swap panel stays open */});
const edBonesL=()=>{const F=ED.doc.paint.fill;return!edInn()&&F&&F.s||[]},edBoneI=r=>edBonesL().findIndex(q=>q[0]===r.x&&q[1]===r.y);
ED_SELK.push({k:'bones',vis:'pc',at:(fx,fy)=>edBonesL().filter(q=>Math.abs(q[0]-fx)<1&&Math.abs(q[1]-fy)<.7).map(q=>({x:q[0],y:q[1]})),cur:()=>ED.bnSel&&edBoneI(ED.bnSel)>=0?ED.bnSel:null,set(r){ED.bnSel=r},key:r=>r.x+','+r.y,name:()=>'Bones',
  del(r){edPush();edBonesL().splice(edBoneI(r),1);edChanged()},drag(r,fx,fy){ED.drag={sel:{move(a,b){const nx=r.x+Math.round(a-fx),ny=r.y+Math.round(b-fy);if(nx===r.x&&ny===r.y||!edInside(Math.floor(nx),Math.floor(ny)))return;if(!ED.drag.A){edPush();ED.drag.A=1}const q=edBonesL()[edBoneI(r)];fx+=nx-r.x;fy+=ny-r.y;q[0]=r.x=nx;q[1]=r.y=ny;if(ED.fill)ED.fill.old=1}}}},out:r=>({rect:[r.x-1,r.y-.7,2,1.4]})});
// ---- trails, streams, fences, bridges, waterfalls
ED_SELK.push({k:'line',vis:'ln',at(fx,fy){const L=[];ED.doc.paint.lines.forEach((q,i)=>{let d=9;for(const[a,b]of pmSamples(q.p))d=Math.min(d,Math.hypot(a-fx,b-fy));if(d<1.2)L.push([d,i])});return L.sort((a,b)=>a[0]-b[0]).map(q=>({i:q[1]}))},cur:()=>ED.lSel!=null&&ED.doc.paint.lines[ED.lSel]?{i:ED.lSel}:null,set(r){ED.lSel=r?r.i:null},key:r=>''+r.i,
  name:r=>ED_LNAME[ED.doc.paint.lines[r.i].k],del:r=>edLineDel(r.i),side:()=>'line',out:r=>({pts:ED.doc.paint.lines[r.i].p})});
// ---- buildings: what was put on one, then the building itself
/* the south foot of the building's column under a tile */
const edBldFoot=(v,x,y)=>{const A=ED.lay.bd,Wd=ED.doc.W,H0=ED.doc.H;while(y+1<H0&&A[x+(y+1)*Wd]===v)y++;return y},edBldCell=(x,y)=>{const d=ED.doc;return x>=0&&y>=0&&x<d.W&&y<d.H?ED.lay.bd[x+y*d.W]:0},edDcQ=r=>((edBlds()[r.b]||{})[r.l]||[])[r.i];
ED_SELK.push({k:'deco',vis:'bd',at(fx,fy,x,y){if(edInn())return[];const L=[];(ED.doc.paint.blds||[]).forEach((B,b)=>(B.parts||[]).forEach((P,i)=>{if(P.x===x&&P.y===y)L.push({b,l:'parts',i})}));
    const v=edBldCell(x,y),B=v&&edBlds()[v-1];if(B){const up=edBldFoot(v,x,y)-y/* the wall's face stands over the footprint's last rows, a storey BLD.floor of them; the plain view ticks the last row */;for(const l of['dec','parts'])(B[l]||[]).forEach((D,i)=>{if(D.x===x&&(l==='dec'||D.y==null)&&(ED.real?Math.floor(up/BLD.floor)===(D.f||0):!up))L.push({b:v-1,l,i})})}return L},
  cur:()=>ED.dcSel&&edDcQ(ED.dcSel)?ED.dcSel:null,set(r){ED.dcSel=r;if(r)ED.bSel=r.b},key:r=>r.b+r.l+r.i,name:r=>edDecName(edDcQ(r).k)+' on '+edBlds()[r.b].name,del(r){edPush();edBlds()[r.b][r.l].splice(r.i,1);edChanged()},
  drag(r){ED.drag={sel:{move(a,b){const x=Math.floor(a),y=Math.floor(b),D=edDcQ(r),L=edBlds()[r.b][r.l];let to;if(D.y!=null){const h=edPartAt(x,y,D.k);if(x===D.x&&y===D.y||!h||h.i!==r.b||D.k==='porch'&&h.s!=='s'||L.some(q=>q!==D&&q.x===x&&q.y===y))return;to={x,y,s:h.s}}
      else{if(x===D.x||edBldCell(x,y)!==r.b+1||L.some(q=>q!==D&&q.x===x&&(q.f||0)===(D.f||0)))return;to={x}}if(!ED.drag.A){edPush();ED.drag.A=1}Object.assign(D,to);if(ED.fill)ED.fill.old=1}}}},
  out(r){const D=edDcQ(r);if(D.y!=null)return{rect:[D.x,D.y,1,1]};const K=edBldList(r.b).filter(k=>k%ED.doc.W===D.x),y=K.length?Math.floor(K[K.length-1]/ED.doc.W):0;return ED.real?{rect:[D.x,y+1-((D.f||0)+1)*BLD.floor,1,BLD.floor]}:{rect:[D.x,y,1,1]}}});
ED_SELK.push({k:'bld',vis:'bd',at(fx,fy,x,y){if(edInn())return[];const v=edBldCell(x,y);if(v)return[{i:v-1}];if(ED.real)for(let d=1;d<=6;d++){const q=edBldCell(x,y+d);if(q)return edBlds()[q-1]&&edBlds()[q-1].wh>=d?[{i:q-1}]:[]}/* the roof is drawn as high as the wall over its footprint */return[]},
  cur:()=>ED.bPick&&edBlds()[ED.bSel]?{i:ED.bSel}:null,set(r){ED.bPick=r?1:null;if(r)ED.bSel=r.i},key:r=>''+r.i,name:r=>(edBlds()[r.i]||{}).name||'Building',del:r=>edBldDel(r.i),drag(r,fx,fy,x,y){ED.drag={bmove:r.i+1,lx:x,ly:y}},side:()=>'blds',out:r=>edOutCells(edBldList(r.i))});
// ---- indoors: furniture, columns, doors, stairs (rooms and halls come last, under everything in them)
const edInnKind=(k,f)=>({k,at(fx,fy,x,y){return edInn()?f(edInn(),x,y):[]},cur(){const S=ED.inSel;return S&&edInQ()&&(S.t==='room')===(k==='room')?S:null},set(r){ED.inSel=r},key:r=>r.t+r.i,del:edInDel,side:()=>'isel',
  name(r){const q=edInn()[ED_IN_L[r.t]][r.i];return r.t==='thing'?INK[q.k].n:r.t==='col'?'Column':r.t==='door'?'Door':r.t==='stairs'?'Stairs':q.name||(IN_USE.find(u=>u[0]&&u[0]===q.use)||[])[1]||(q.kind==='hall'?'Hall':'Room')},
  drag(r,fx,fy,x,y){if(r.t==='stairs')return;const q=edInn()[ED_IN_L[r.t]][r.i];ED.drag={inmv:r,x,y,dx:x-(q.x||0),dy:y-(q.y||0),quiet:1}},
  out(r){const q=edInn()[ED_IN_L[r.t]][r.i];return r.t==='thing'?{rect:edTBox(q)}:r.t==='col'?{rect:[q.x,q.y,q.s||1,q.s||1]}:r.t==='door'?{rect:[q.x,q.y,q.hz?q.w:1,q.hz?1:q.w]}:null}});
ED_SELK.push(edInnKind('inn',(I,x,y)=>{const L=[];for(const flat of[0,1])for(let i=I.things.length-1;i>=0;i--){const q=I.things[i];if(!INK[q.k]||!!INK[q.k].flat!==!!flat)continue;const[a,b,w,h]=edTBox(q);if(x>=a&&x<a+w&&y>=b&&y<b+h)L.push({t:'thing',i})}for(const t of['col','door','stairs']){const S=edInAt(x,y,[t]);if(S)L.push(S)}return L}));
ED_SELK.push({k:'swarm',vis:'ev',at:(fx,fy)=>edPlayL('swarm').map((q,i)=>({i,q})).filter(({q})=>Math.abs(fx-q.x)<3.5&&fy>q.y-3&&fy<q.y+1).map(({i})=>({i})),cur:()=>ED.swSel!=null&&edPlayL('swarm')[ED.swSel]?{i:ED.swSel}:null,set(r){ED.swSel=r?r.i:null},key:r=>''+r.i,name:()=>'Swarm nest',
  del(r){edPush();edSwarms().splice(r.i,1);edChanged()},drag:r=>edSwDrag(edSwarms()[r.i]),side:()=>'swarm',out(r){const q=edPlayL('swarm')[r.i];return{rect:[Math.floor(q.x)-3,Math.floor(q.y)-2,7,3]}}});
ED_SELK.push(edPlKind('box',true),edBsKind('boss',false));
// ---- painted patches: the stretch of one thing round the tile clicked. lay the layers it is on ('Z' the areas); cls(k) what the tile has of it (0 nothing); clear(A,cells) takes
// it off, put(A,k,v) lays a tile of it elsewhere (none: it stays where it is, paint reshapes it); big: ground, which Ctrl+click leaves alone
const edZN=(cells,M,d)=>{/* what lies round a patch, woods or clearing: it is given back to that */const W0=d.W,n=[0,0,0];for(const k of cells)for(const o of[-1,1,-W0,W0])if(!M[k+o]&&(ED.Z[k+o]===1||ED.Z[k+o]===2))n[ED.Z[k+o]]++;return n[1]>n[2]?1:2};
const edLayP=(l,vis,name,cls)=>({lay:[l],vis,name,cls:k=>cls?cls(ED.lay[l][k]):ED.lay[l][k],clear(A,C){for(const k of C)A[k]=0},put(A,k,v){A[k]=v}});
const ED_PATS=[edLayP('dz','dz',()=>'Poison mist',v=>v?1:0),
  {lay:['h'],vis:'h',name:()=>'Ramp',cls:k=>pmHR(ED.lay.h[k])?1:0,clear(A,C){for(const k of C)A[k]=pmHV(pmHL(A[k]),0)},put(A,k){A[k]=pmHV(pmHL(A[k]),1)}},
  {lay:['Z'],name:v=>['Pond','Lake','Sea'][v-3],cls:k=>ED.Z[k]>=3?ED.Z[k]:0,clear(A,C,M){const v=edZN(C,M,ED.doc);for(const k of C)A[k]=v},put(A,k,v){A[k]=v}},
  /* raised ground: every tile as high as the one clicked or higher, with the ramps that lead up to it */
  {lay:['h'],vis:'h',name:v=>'Raised ground, level '+v,cls:k=>pmHL(ED.lay.h[k]),step(a,b,v){const h=ED.lay.h;return pmHL(h[a])>=v&&pmHL(h[b])>=v||pmHL(h[b])<v&&pmHR(h[b])},
    clear(A,C,M,v){const W0=ED.doc.W,h=ED.lay.h;let b=0;for(const k of C)if(pmHL(h[k])>=v)for(const o of[-1,1,-W0,W0])if(!M[k+o]&&pmHL(h[k+o])<v)b=Math.max(b,pmHL(h[k+o]));for(const k of C)A[k]=pmHV(Math.min(pmHL(A[k]),b),0)},put(A,k,v){A[k]=v},done(){pmBehindFix(ED.lay.h,ED.doc.W)}},
  edLayP('hl','hl',v=>v===2?'Dip':'Hill',v=>v?v>20?2:1:0),
  edLayP('g','g',v=>'Texture: '+((edAssets().tex[v-1]||{}).name||'gone')),
  ...ED_PLK.map(([l,n])=>edLayP(l,'pl',()=>'Plants: '+n.toLowerCase(),v=>v>1?1:0)),
  {lay:ED_PLK.map(q=>q[0]),vis:'pl',name:()=>'Ground kept bare of plants',cls:k=>ED_PLK.some(([l])=>ED.lay[l][k]===1)?1:0,clear(A,C){for(const k of C)if(A[k]===1)A[k]=0},put(A,k,v){if(v===1)A[k]=1}},
  edLayP('mc','mc',()=>'Cleared mist',v=>v?1:0),
  {...edLayP('es','es',v=>'Edge: '+(ED_ES.find(e=>e[0]===v)||[0,'trees'])[1].toLowerCase()),any:1},
  {lay:['Z'],big:1,name:v=>v===2?'Clearing':v===1?'Woods':'Wall of trees',cls:k=>ED.Z[k]===2?2:ED.Z[k]===1?1:ED.Z[k]===0&&!edOuter()[k]?9:0,clear(A,C,M,v){const n=v===2?1:v===1?2:edZN(C,M,ED.doc);for(const k of C)A[k]=n}}];
const edPat=r=>ED_PATS[r.p],edPatA=l=>l==='Z'?ED.Z:ED.lay[l];
/* the wall that runs in from the map's edge: the map's own border, not a patch of it */
function edOuter(){const Z=ED.Z,W0=ED.doc.W,H0=ED.doc.H;if(edOuter.Z===Z&&edOuter.M)return edOuter.M;const M=new Uint8Array(W0*H0),Q=[];const add=(x,y)=>{const k=x+y*W0;if(x>=0&&y>=0&&x<W0&&y<H0&&!M[k]&&(!Z[k]||!edInside(x,y))){M[k]=1;Q.push(k)}};add(0,0);while(Q.length){const k=Q.pop(),x=k%W0,y=(k-x)/W0;add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1)}edOuter.Z=Z;return edOuter.M=M}
/* its tiles: spread from the one clicked */
function edPatCells(r){if(r.C)return r;const P=edPat(r),d=ED.doc,W0=d.W,M=new Uint8Array(W0*d.H),C=[r.c],ok=P.step||((a,b)=>P.cls(b)===r.v);M[r.c]=1;for(let i=0;i<C.length;i++){const k=C[i],x=k%W0,y=(k-x)/W0;for(const[a,b]of[[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){if(P.any?a<0||b<0||a>=W0||b>=d.H:!edInside(a,b))continue;const q=a+b*W0;if(!M[q]&&ok(k,q,r.v)){M[q]=1;C.push(q)}}}r.C=C;r.M=M;return r}
/* the outline of a set of tiles, as grid edges */
function edOutCells(C){const W0=ED.doc.W,S=new Set(C),seg=[];for(const k of C){const x=k%W0,y=(k-x)/W0;if(!S.has(k-W0))seg.push([x,y,x+1,y]);if(!S.has(k+W0))seg.push([x,y+1,x+1,y+1]);if(!S.has(k-1))seg.push([x,y,x,y+1]);if(!S.has(k+1))seg.push([x+1,y,x+1,y+1])}return{seg}}
ED_SELK.push({k:'patch',at(fx,fy,x,y){const d=ED.doc,I=!!edInn(),L=[];if(x<0||y<0||x>=d.W||y>=d.H)return L;const c=x+y*d.W,ins=edInside(x,y);ED_PATS.forEach((P,p)=>{if(P.vis&&(edHid(P.vis)||edLock(P.vis))||I&&P.vis!=='dz'||!ins&&!P.any)return;const v=P.cls(c);if(v)L.push({p,c,v})});return L},
  cur:()=>ED.ptSel,set(r){ED.ptSel=r?edPatCells(r):null},key:r=>r.p+','+r.c,same(a,b){const[n,o]=a.M?[b,a]:[a,b];return n.p===o.p&&n.v===o.v&&!!edPatCells(o).M[n.c]},name:r=>edPat(r).name(r.v),
  del(r){const P=edPat(edPatCells(r));edPush();for(const l of P.lay)P.clear(edPatA(l),r.C,r.M,r.v);edChanged()},
  /* only one already picked moves: a drag that starts on open ground never carries it off */
  drag(r,fx,fy,x,y,was){const P=edPat(r);if(!was||!P.put)return;const d=ED.doc,W0=d.W,C0=r.C.slice();let S=null,lx=0,ly=0;
    ED.drag={sel:{move(a,b){const dx=Math.floor(a)-x,dy=Math.floor(b)-y;if(dx===lx&&dy===ly)return;const C=[],F=[];for(const k of C0){const i=k%W0+dx,j=Math.floor(k/W0)+dy;if(P.any?i>=0&&j>=0&&i<W0&&j<d.H:edInside(i,j)){C.push(i+j*W0);F.push(k)}}if(!C.length)return;lx=dx;ly=dy;
        if(!S){edPush();ED.drag.A=1;S=P.lay.map(l=>{const was=edPatA(l).slice(),bare=was.slice();P.clear(bare,C0,r.M,r.v);return{was,bare}})}
        P.lay.forEach((l,n)=>{const A=edPatA(l);A.set(S[n].bare);C.forEach((k,i)=>P.put(A,k,S[n].was[F[i]]))});r.C=C;r.M=new Uint8Array(W0*d.H);for(const k of C)r.M[k]=1;r.c=C[0];r.o=null;if(ED.fill)ED.fill.old=1},up(){if(P.done)P.done()}}}},
  out(r){return r.o||(r.o=edOutCells(edPatCells(r).C))}});
ED_SELK.push(edInnKind('room',(I,x,y)=>{const S=edInAt(x,y,['room']);return S?[S]:[]}));
// ---- drags of the kinds above (ED.drag.sel), through the marks' hooks
{const m0=edPlMove,u0=edPlUp;edPlMove=function(fx,fy,x,y){const D=ED.drag;if(!D||!D.sel)return m0(fx,fy,x,y);D.sel.move(fx,fy);edDraw();return true};
  edPlUp=function(){const D=ED.drag;if(!D||!D.sel)return u0();ED.drag=null;if(D.A){if(D.sel.up)D.sel.up();edChanged();edSideDraw()}else edDraw();return true}}
// ---- what the pointer is over
function edHov(){if(!edSelOn()||!ED.hover||ED.drag)return null;if(edHov.h===ED.hover)return edHov.c;const o=edHov.c,c=edStack(ED.hover[0],ED.hover[1])[0]||null;edHov.h=ED.hover;return edHov.c=c&&c.K.k==='patch'&&edPickSame(c,o)?o:c}
const edHovPiece=()=>{const c=edHov();return c&&c.K.k==='piece'?c.r:null};
ED_DRAW.push((g,X,Y,z,d,RV)=>{if(!edSelOn())return;const p=edPicked(),h=edHov(),draw=(c,col,lw)=>{const O=c.K.out&&c.K.out(c.r);if(!O)return;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();if(O.rect)g.rect(X(O.rect[0]),Y(O.rect[1]),O.rect[2]*z,O.rect[3]*z);else if(O.circ)g.arc(X(O.circ[0]),Y(O.circ[1]),O.circ[2]*z,0,7);
    else if(O.pts)O.pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));else for(const[a,b,c2,e]of O.seg){g.moveTo(X(a),Y(b));g.lineTo(X(c2),Y(e))}g.stroke()};
  if(h&&!edPickSame(h,p)&&!(h.K.k==='patch'&&edPat(h.r).big))draw(h,'#fff',1.5);if(p&&p.K.k!=='line')draw(p,'#ffcf5a',2.5)});ED_DRAW[ED_DRAW.length-1].live=1;
ED_TIP.select=ED_TIP.isel=()=>{const p=edPicked(),h=edHov(),fix=p&&p.K.k==='patch'&&!edPat(p.r).put;return p?p.K.name(p.r)+' picked: '+(fix?'paint to reshape it':p.K.k==='inn'&&p.r.t==='stairs'?'its panel has its settings':'drag to move it')+(p.K.del?' · Delete removes it':'')+' · click again for what is under it · Esc lets go':h?'Click to pick: '+h.K.name(h.r)+' · Ctrl+click deletes it':'Click anything on the map to pick it'};
// ---- the panel: what is picked, and what else is under the same spot
function edSelHtml(){const c=edPicked();if(!c)return'<p class="note">Click anything on the map to pick it: props, trees, bones, trails, buildings and what is on them, marks, spawners, furniture, rooms, water, raised ground, painted patches. Click the same spot again for the one beneath. Drag moves it, Delete or Ctrl+click deletes it.</p>';
  const n=c.K.name(c.r),p=c.K.k==='piece'?c.r:null,patch=c.K.k==='patch',P=patch&&edPat(c.r);return`<p class="note" style="color:#ffcf5a"><b>${edEsc(n)}</b></p>${patch?`<p class="note">${edPatCells(c.r).C.length} tiles. ${P.put?'Drag it to move it.':'Paint over it to reshape it.'}</p>`:'<p class="note">Drag it to move it.</p>'}
  ${p?`<div class="row">${p.k==='t'||p.k==='r'?'<button data-x="look">Next look (L)</button>':''}<button data-x="swap">Swap for another…</button></div>`:''}${c.K.del?`<div class="row"><button data-x="del">Delete ${edEsc(p?ED_PNAME[p.k].toLowerCase():patch?'patch':c.K.k==='deco'?edDecName(edDcQ(c.r).k).toLowerCase():n.toLowerCase())}</button></div>`:''}`}
function edSelPanel(x){const c=edPicked();if(!c)return;if(x==='del')edPickDel(c);else if(x==='look'){edNextLook();edSideDraw()}else if(x==='swap'){const k={t:'tree',r:'rock',b:'bush',s:'prop',L:'light'}[c.r.k]||(edPc(c.r.id)||{}).kind;if(k)ED.pcTab=k;edSideGo('pcs')}}
ED_PANELS.select={title:'Select (V)',html:edSelHtml,on:edSelPanel};
{const P=ED_PANELS.isel,h0=P.html,o0=P.on,own=()=>ED.inSel&&edInQ();P.html=()=>own()?h0():edSelHtml();P.on=(x,b)=>own()?o0(x,b):edSelPanel(x)}
{const f=edSideDraw;edSideDraw=function(){const on=edSelOn(),c=on&&edPicked();if(on&&ED.skSide&&ED.side===ED.skSide&&!c){ED.skSide=null;return edSideHome()}/* what the panel was about is gone: back to Select's own */f();
    const el=document.getElementById('edSide');if(!c||!el||el.hidden||!ED.stkAt||ED.side!==(ED.skSide||ED.tool))return;const S=edStack(...ED.stkAt);if(S.length<2||!S.some(q=>edPickSame(q,c)))return;
    const b=document.createElement('div');b.innerHTML=`<p class="note">On this spot (click it again for the next):</p><div class="list">${S.map((q,i)=>`<div class="it${edPickSame(q,c)?' cur':''}"><button data-x="stk" data-i="${i}">${edEsc(q.K.name(q.r))}</button></div>`).join('')}</div>`;el.insertBefore(b,el.children[1]||null)};
  const c0=edSideClick;edSideClick=function(e){const b=e.target.closest('[data-x="stk"]');if(!b)return c0(e);const q=ED.stkAt&&edStack(...ED.stkAt)[+b.dataset.i];if(q)edPick(q)}}
// ---- keys, and letting go when the tool, the map or the floor changes
for(const k of['delete','backspace']){const o=ED_KEYS[k];ED_KEYS[k]=e=>{const c=edPicked();if(!c)return o?o(e):false;e.preventDefault();edPickDel(c)}}
{const o=ED_KEYS.escape;ED_KEYS.escape=e=>{if(edSelOn()&&!ED.drag&&edPicked()){edLetGo();return}return o?o(e):false}}
{const t0=edTool;edTool=function(t){const was=ED.tool;if(t!==was){edPickNone(['piece','inn','room']);ED.skSide=ED.stkAt=null}t0(t);if(t!==was)edSideDraw()}}
const edSelFresh=()=>{edOuter.M=null;edHov.h=null;edHov.c=null};/* what was read off the map is out of date */
{const c0=edChanged;edChanged=function(pc){edSelFresh();c0(pc)}}
{const f0=edFill;edFill=function(){edSelFresh();f0();edSelFresh();if(edSelOn())edDraw()}}
{const l0=edLoad;edLoad=function(d){edPickNone();ED.stkAt=null;edSelFresh();l0(d)}}
{const r0=edRestore;edRestore=function(s){if(edSelOn()){edPickNone();ED.stkAt=null}edSelFresh();r0(s);edSideDraw()}}
{const r0=edResize;edResize=function(w,h){edPickNone();ED.stkAt=null;r0(w,h)}}
{const g0=edFloorGo;edFloorGo=function(f){if(edSelOn()&&f!==ED.fl){edPickNone();ED.stkAt=null}edSelFresh();g0(f)}}
