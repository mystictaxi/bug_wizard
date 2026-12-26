/* the action button (E, or Action on a phone): does whatever is at hand, in this order: a plank to lay, a door, a plank to lift.
   Talking to people and other things you use go here too. A small arrow stands over the thing it would use. */
/* talking is face to face, with anyone: the talk prompt shows, and Action works, only while he faces them (his way, or an eighth turn to either side) */
const TALK_ARC=Math.PI*3/8;
function talkFacing(x,y){const d=Math.atan2(y-P.y,x-P.x)-(P.d8??2)*Math.PI/4;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<=TALK_ARC}
function actTarget(){if(state==='play'&&PMT.o&&PMT.o.tick)return{k:'talk',go:()=>pmNpcTalk(PMT.o)}/* a boss is speaking to him */;if(state!=='play'||DTR.on||cineHold()||P.fly||P.grabbed||P.drop||P.lad)return null;
  {const m=mountAct(true);if(m)return m}/* on the beetle: only getting off */
  if(P.smoke)return{k:'stand',go:pipeStop};
  if(P.plank)return{k:'lay',go:bogLPKey};
  {const l=ladTarget();if(l)return l}
  {const l=towerAct()||twInAct();if(l)return l}/* the bog tower's ladders and chest */
  {const b=cryptBellNear();if(b)return{k:'bell',go:cryptRing,x:b.x,y:b.y-.2}}
  {const d=wdNear();if(d){/* a door: every Action arrow stands centred over the thing it works */const mx=d.x+d.w/2;
    return{k:d.locked||d.bar&&wdBarred(d)?'locked':'door',go:()=>wdOpen(d),x:mx,y:d.y-1.5}}}
  {const f=abNear();if(f)return{k:f.state==='ask'?'help':'talk',go:()=>abTalk(f),x:f.x,y:f.y-.8}}/* the monastery survivor */
  const L=bogLPNear();if(L)return{k:'lift',go:bogLPKey,x:L.x,y:L.y}/* over the plank's middle */
  {const v=dtrLeaveNear();if(v)return v}
  {const m=mountAct(false);if(m)return m}/* the beetle: climb on */
  {const d=cndNear();if(d)return{k:'cndup',go:cndTake,x:d.x,y:d.y+.55-(14+cndH(d.n))/16}}/* the magic candle that's down: take it back up; the arrow centred just over its flame */
  {const o=typeof pmNpcNear==='function'&&pmNpcNear();if(o)return{k:'talk',go:()=>pmNpcTalk(o),x:o.x,y:o.y,ic:'talk'}}/* a character placed in the editor: Action talks, a talk icon over its head */
  if(pipeCan())return{k:'rest',go:pipeTry,x:P.x,y:P.y,ic:'rest'}/* beside something to sit on: rest and smoke (player/pipe.js) */;
  return null}
function actDo(){if(state==='play'&&PMT.o){pmNpcTalk(PMT.o);return true}const a=actTarget();if(!a)return false;a.go();actTick.a=undefined;return true}
/* each frame, on the layer over the world: the button's label, and the arrow over the target */
function actTick(){const a=actTarget(),k=a?a.k:'';if(actTick.a!==k){actTick.a=k;const b=document.getElementById('actBtn'),l=document.getElementById('actLbl');if(b)b.classList.toggle('off',!a);if(l)l.textContent=a?{lay:'lay plank',lift:'lift plank',door:'open',locked:'locked',bell:'ring',climb:'climb',down:'climb down',drop:'drop down',burnt:'burnt',cndup:'take candle',ride:'ride',dismount:'get off',chest:'open',rest:'rest',stand:'get up',leave:'leave',talk:'talk',help:'help'}[k]:'·'}
  if(!a||a.x==null)return;const u=Math.max(1,Math.round(TS/16)),bob=(Math.floor(t*3)&1)*u,cx=Math.round(X(a.x)/u)*u,cy=Math.round((Y(a.y)-TS*.55)/u)*u-bob;
  if(a.ic){/* something he does where he is: its own small icon over his head, while he stands still (tilted, it stands on its own card: actCard) */if(actCard.t!==t)actIc(a);return}
  /* a down-pointing arrow, 7 art px across: pale gold on a black outline */
  const R=[[-3,3],[-2,2],[-1,1],[0,0]];ctx.save();ctx.fillStyle='#000';for(let i=0;i<R.length;i++){const[x0,x1]=R[i];ctx.fillRect(cx+(x0-1)*u,cy+(i-1)*u,(x1-x0+3)*u,3*u)}
  ctx.fillStyle='#c8a850';for(let i=0;i<R.length;i++){const[x0,x1]=R[i];ctx.fillRect(cx+x0*u,cy+i*u,(x1-x0+1)*u,u)}ctx.restore()}

/* the icon over his head, drawn where the action's point is; tilted, it goes on a card standing at his feet, over everything (tilt-free.js tfAir),
   or it lands on the ground behind him, under his feet in the tilted view */
function actIc(a,tl){if(a.still&&Math.hypot(P.vx,P.vy)>.4)return;const u=Math.max(1,Math.round(TS/16)),bob=(Math.floor(t*3)&1)*u,cx=Math.round(X(a.x)/u)*u,cy=Math.round((Y(a.y)-TS*(tl?1.8:2.3))/u)*u-bob/* a.x,a.y: the feet of whoever it stands over; the icon just over the hood */,c=actIcArt(a.ic);if(!c)return;
  const go=()=>{for(const[x,y,col]of c){ctx.fillStyle=col;ctx.fillRect(cx+(x-6)*u,cy+(y-11)*u,u,u)}};nesKeep(go)}/* square by square: a card's picture is taken from what is filled */
/* the Action icons (Gage: 'outlined in black and bright'): the icon's own picture, every colour lifted to a bright step of itself, a solid 1 px
   black outline all round it, so it reads over anything, lit or dark; made once per icon */
const ACT_IC={};
const ACT_ICO={rest:{p:{z:'#a895de'},g:['zzzzzz.....','....zz.....','...zz......','..zz.......','.zz....zzzz','zzzzzz...z.','........z..','.......zzzz']}/* Zz */,talk:{p:{b:'#9c8c60',k:'#000'},g:['...........','..bbbbbbb..','.bbbbbbbbb.','.bbkbkbkbb.','.bbbbbbbbb.','..bbbbbbb..','...bb......','..b........','...........']}}/* a speech bubble with three dots */;
function actIcArt(id){if(ACT_IC[id])return ACT_IC[id];const I=ICO[id]||ACT_ICO[id];if(!I)return null;const h=I.g.length,w=I.g[0].length,out=[],on=(x,y)=>y>=0&&y<h&&x>=0&&x<w&&I.p[I.g[y][x]]&&I.g[y][x]!=='k';
  const lift=col=>{const v=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)),m=Math.max(...v,1),k=Math.min(2.4,235/m);return'#'+v.map(q=>Math.min(255,Math.round(q*k)).toString(16).padStart(2,'0')).join('')};
  for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){const i=I.g[y]&&I.g[y][x];if(i&&I.p[i]&&i!=='k')out.push([x+1,y+1,lift(I.p[i])]);else if([[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].some(([a,b])=>on(x+a,y+b)))out.push([x+1,y+1,'#000'])}
  return ACT_IC[id]=out}
function actCard(A){const a=actTarget();if(!a||!a.ic||a.x==null)return;actCard.t=t;A(a.x,a.y-.05,()=>actIc(a,1),.7,3.2,.3,{top:1})/* just behind his feet: a card in front of him would be thinned by the see-through circle */}
