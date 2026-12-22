/* the action button (E, or Action on a phone): does whatever is at hand, in this order: the cart, a plank to lay, a door, a plank to lift.
   Talking to people and other things you use go here too. A small arrow stands over the thing it would use. */
function actTarget(){if(state!=='play'||DTR.on||P.fly||P.grabbed||P.drop||P.lad)return null;
  {const m=mountAct(true);if(m)return m}/* on the beetle: only getting off */
  if(P.smoke)return{k:'stand',go:pipeStop};
  if(cartNear())return{k:'cart',go:()=>cartMenu(true)};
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
  if(pipeCan())return{k:'pipe',go:pipeTry,x:P.x,y:P.y-1.75,ic:'pipe'}/* in a shelter and tired: sit and smoke (player/pipe.js) */;
  return null}
function actDo(){const a=actTarget();if(!a)return false;a.go();actTick.a=undefined;return true}
/* each frame, on the layer over the world: the button's label, and the arrow over the target */
function actTick(){const a=actTarget(),k=a?a.k:'';if(actTick.a!==k){actTick.a=k;const b=document.getElementById('actBtn'),l=document.getElementById('actLbl');if(b)b.classList.toggle('off',!a);if(l)l.textContent=a?{cart:'cart',lay:'lay plank',lift:'lift plank',door:'open',locked:'locked',bell:'ring',climb:'climb',down:'climb down',drop:'drop down',burnt:'burnt',cndup:'take candle',ride:'ride',dismount:'get off',chest:'open',pipe:'smoke pipe',stand:'get up',leave:'leave',talk:'talk',help:'help'}[k]:'·'}
  if(!a||a.x==null)return;const u=Math.max(1,Math.round(TS/16)),bob=(Math.floor(t*3)&1)*u,cx=Math.round(X(a.x)/u)*u,cy=Math.round((Y(a.y)-TS*.55)/u)*u-bob;
  if(a.ic){/* something he does where he is: its own small icon over his head, while he stands still */if(!(Math.hypot(P.vx,P.vy)>.4))invIcon(ctx,a.ic,cx-5*u,cy-10*u,u);return}
  /* a down-pointing arrow, 7 art px across: pale gold on a black outline */
  const R=[[-3,3],[-2,2],[-1,1],[0,0]];ctx.save();ctx.fillStyle='#000';for(let i=0;i<R.length;i++){const[x0,x1]=R[i];ctx.fillRect(cx+(x0-1)*u,cy+(i-1)*u,(x1-x0+3)*u,3*u)}
  ctx.fillStyle='#c8a850';for(let i=0;i<R.length;i++){const[x0,x1]=R[i];ctx.fillRect(cx+x0*u,cy+i*u,(x1-x0+1)*u,u)}ctx.restore()}
