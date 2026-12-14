// ---- cocoon rooms: one per wing (the wing's quiet room), where a swarm death wakes you. There from the start: rot over the floor,
// silk along the walls, and a row of the castle's dead wrapped against the north wall (the web victims' art), with a gap where you'll lie.
const COC_ROOM={kitchen:'scullery',household:'laundry',guard:'post',chapel:'sacr'};let COCR=null;
/* bombs to find: a bundle of two lies in about half the rooms away from the nests and the cart, so you can stock up between fights (no fuel to find: the flame never runs dry) */
const BOMB_ROOM=.5,BOMB_MAX=10;
/* hidden upgrade orbs (design bible: Exploration): one or two dead-end rooms each hide an upgrade orb inside a burnable piece of furniture (the one farthest
   from the door); burn the piece away and the orb rises out of its ashes. A room off a north or south doorway may have that doorway webbed over too (burn it).
   One level of a streak upgrade, kept till you die like the rest */
const CACHE_ROOMS=['stores','pantry','larder','armory','barracks','captain'],CACHE_NOBURN=new Set([FT.RUBBLE,FT.CANDST,FT.STABLE,FT.TIPPED,FT.ALTAR,FT.FOUNT,FT.OVEN,FT.CAULD,FT.RUG,FT.DOOR,FT.SARC,FT.STATUE,FT.CHEST,FT.CHESTO]);
/* the burnable pieces of a room (wood, cloth; not stone, iron, a rug or a cover) that hide nothing yet; the one scoring highest */
function hidePiece(r,score){let best=null;const seen=new Set(),used=new Set();for(const d of drops)if(d.hid)for(const k of d.hid)used.add(k);
  for(const[rx,ry,rw,rh]of r.rects)for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(seen.has(k)||used.has(k)||!r.has(x,y)||!furn[k]||solid[k]!==2||CACHE_NOBURN.has(furn[k])||(coverOf&&coverOf[k]>=0))continue;
    const pc=pieceOf(k);for(const t of pc)seen.add(t);if(pc.some(t=>used.has(t)||!r.has(t%W,(t/W)|0)))continue;let cx=0,cy=0;for(const t of pc){cx+=t%W+.5;cy+=((t/W)|0)+.5}cx/=pc.length;cy/=pc.length;const e=score(cx,cy);if(!best||e>best.e)best={pc,cx,cy,e}}
  return best}
/* the chance a hidden upgrade is still an upgrade when its piece burns: sure while you carry fewer than 3 upgrade levels, then less with each (otherwise it was bombs or nothing, half and half) */
function cacheOdds(){let n=0;for(const v of KS.mods.values())n+=v;return n<3?1:Math.max(.2,.6-.1*(n-3))}
function orbCaches(){for(const r of L1R)if(r)r.cache=0;const ns=(nests||[]).map(q=>[Math.floor(q.fx),Math.floor(q.fy)]),cs=[];
  for(const r of L1R){if(!r||!CACHE_ROOMS.includes(r.id)||Object.values(COC_ROOM||{}).includes(r.id)||r.has(Math.floor(L1SX),Math.floor(L1SY))||ns.some(([x,y])=>r.has(x,y)))continue;
    const ds=doors.filter(d=>{if(!d.w)return false;const k0=d.x+d.y*W,a=d.horiz?cellOf[k0-W]:cellOf[k0-1],b=d.horiz?cellOf[k0+W]:cellOf[k0+1];return a===r.i||b===r.i});
    if(ds.length!==1||ds[0].st)continue;cs.push([r,ds[0]])}
  shuffle(cs);const n=Math.random()<.6?2:1;let q=0;
  for(const[r,d]of cs){if(q>=n)break;const dx=d.horiz?d.x+d.w/2:d.x+.5,dy=d.horiz?d.y+.5:d.y+d.w/2;
    const best=hidePiece(r,(cx,cy)=>Math.hypot(cx-dx,cy-dy)+Math.random()*1.5),bd=best?best.e:0;
    if(!best||bd<3)continue;r.cache=1;let seal=null;
    if(d.horiz&&Math.random()<.6){const ks=[];for(let a=0;a<d.w;a++)ks.push(d.x+a+d.y*W);makeWebWall(ks);seal={kind:'web',ks}}/* a web faces you only across a north or south doorway (in a side wall it stands edge-on, a line) */
    const pool=Object.keys(MODS);drops.push({x:best.cx,y:best.cy+.2,kind:'mod',mod:pool[Math.floor(Math.random()*pool.length)],grp:'c'+q,cache:1,hid:best.pc,seal,life:1e9,ph:Math.random()*6.283,rise:0});q++}}
function bombCaches(){let n=0;const ns=(nests||[]).map(q=>[q.fx,q.fy]),rs=[...L1R].sort(()=>Math.random()-.5);/* each bomb pair hides in a burnable piece of furniture, like the upgrade orbs: burn it and they show */
  for(const r of rs){if(!r||n>=BOMB_MAX)break;if(r.w<6||r.h<6||Math.random()>BOMB_ROOM)continue;if(r.has(Math.floor(L1SX),Math.floor(L1SY))||ns.some(([x,y])=>r.has(Math.floor(x),Math.floor(y))))continue;if(Object.values(COC_ROOM||{}).includes(r.id))continue;
    const pc=hidePiece(r,(cx,cy)=>ns.some(([a,b])=>Math.hypot(a-cx,b-cy)<9)?-1e9:Math.random());if(!pc||pc.e<0)continue;drops.push({x:pc.cx,y:pc.cy+.2,kind:'bombs',v:2,life:1e9,hid:pc.pc});n++}}
function cocoonRooms(){COCR={};for(const w in COC_ROOM){const r=L1R.find(q=>q.id===COC_ROOM[w]);if(!r)continue;const[rx,ry,rw,rh]=r.rects[0],hs=(x,y)=>((((x*374761393)^(y*668265263))*1274126177)>>>24)/255,
    nearDoor=(x,y)=>doors.some(d=>{const dx=d.horiz?d.x+d.w/2:d.x+.5,dy=d.horiz?d.y+.5:d.y+d.w/2;return Math.hypot(dx-x-.5,dy-y-.5)<d.w/2+1.6}),
    ok=(x,y)=>r.has(x,y)&&!isSolid(x,y)&&!furn[x+y*W]&&!(lvl&&lvl[x+y*W])&&!nearDoor(x,y)&&!hearths.some(h=>Math.abs(h.x-x-.5)<2.5&&Math.abs(h.y-y-.5)<2.5);
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){if(!r.has(x,y)||isSolid(x,y))continue;const k=x+y*W,e=Math.min(x-rx,rx+rw-1-x,y-ry,ry+rh-1-y);mold[k]=Math.max(mold[k],Math.min(.85,.62-e*.07+hs(x,y)*.15));spore[k]=Math.max(spore[k],.05)}
  // the dead: a heap in the north corner away from the doors, a smaller heap by the far side wall, and a ragged line of them standing against the rest of
  // the north wall, propped and leaning; you wake wrapped in that line, one of them
  const row=[];for(let x=rx;x<rx+rw;x++){const y=ry;if(ok(x,y)&&solid[x+(y-1)*W]===1)row.push(x)}const inRow=x=>row.includes(x),
    ends=[rx+2,rx+rw-3].filter(c=>[-2,-1,0,1,2].every(a=>inRow(c+a))),px0=ends.length?ends[ends.length>1&&hs(rx,ry)<.5?1:0]:null,fl=px0!=null&&px0>=rx+rw/2?-1:1,
    J=(q,s2)=>Math.round((hs(rx+q,ry+s2)-.5)*3),silk=(x,y,a)=>{if(!r.has(x,y)||isSolid(x,y))return;const k=x+y*W;webT[k]=Math.max(webT[k],a)},
    mk=(L,s2)=>L.map(([dx,dy,z,k,f,l],q)=>[dx*fl+J(q,s2),dy+J(q+20,s2)*.5,z,k,f*fl,l*fl]);
  const piles=[],ups=[];
  if(px0!=null){piles.push({x:px0+.5,y:ry,items:mk(COC_HEAP,1)});for(let b=0;b<2;b++)for(let a=-2;a<=2;a++)silk(px0+a,ry+b,Math.min(1,1.1-Math.abs(a)*.18-b*.3))}
  {let last=-99;const x0=px0!=null?px0+fl*3:(fl>0?rx:rx+rw-1);for(let x=x0;x>=rx&&x<rx+rw;x+=fl){if(!inRow(x))continue;const g=Math.abs(x-last),need=hs(x,ry+3)<.6?1:2;if(g>=need){ups.push(x);last=x}}}
  const wi=Math.min(ups.length-1,1),wx=ups.length?ups.splice(Math.max(0,wi),1)[0]:Math.round(rx+rw/2-.5);// your place in the line
  const upr=ups.map((x,q)=>{silk(x,ry,.9);silk(x,ry+1,.4);return{x:x+.5+(hs(x,ry+5)-.5)*.5,y:ry+1-hs(x,ry+8)*.2,f:hs(x,ry+6)<.5?-1:1,l:(hs(x,ry+7)-.5)*.34}});
  {const sx=fl>0?rx+rw-3:rx+2,sy=ry+Math.max(3,Math.round(rh*.6));if([-1,0,1].every(a=>ok(sx+a,sy))){piles.push({x:sx+.5,y:sy,items:mk(COC_HEAP2,2).map(e=>[-e[0],e[1],e[2],e[3],-e[4],-e[5]])});for(let a=-2;a<=2;a++)silk(sx+a,sy,Math.min(1,1-Math.abs(a)*.2))}}
  for(const pl of piles)bones=bones.filter(b=>!(Math.abs(b.x-pl.x)<2.8&&b.y>pl.y-.2&&b.y<pl.y+2.4));// nothing else lies where a heap is (it would show through it)
  COCR[w]={id:r.id,wake:[wx+.5,ry+.8],n:upr.length+piles.reduce((n,p)=>n+p.items.length,0),piles,ups:upr};silk(wx,ry,.6);
  // silk in the corners and down the side walls
  for(const[cx,cy]of[[rx,ry],[rx+rw-1,ry],[rx,ry+rh-1],[rx+rw-1,ry+rh-1]])for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=cx+a,y=cy+b,d=Math.hypot(a,b);if(d>2.3||!r.has(x,y)||isSolid(x,y)||nearDoor(x,y))continue;const k=x+y*W;webT[k]=Math.max(webT[k],Math.min(1,1.1-d/2.3))}}}
function placeWebVictims(){WEB.str=null;WEB.had=null;webWall=new Uint8Array(N);WEB.walls=[];
  if(!BOSSM){const cr=[];for(let k=0;k<N;k++){const i=k%W,j=(k/W)|0;if(Math.hypot(i-SX,j-SY)<12||nests.some(n=>Math.hypot(n.fx-i,n.fy-j)<6)||(L1M&&lvl&&lvl[k]))continue;const t=webCross(i,j);if(t&&t[0]===k&&!(CRM&&L1.rmMask&&t.some(q=>L1.rmMask[q]))/* never across the monastery's side rooms: you must be able to duck in */&&!cr.some(c=>Math.hypot(c.x-i,c.y-j)<10))cr.push({x:i,y:j,t})}
    for(let q=0,n=1+Math.floor(Math.random()*2);q<n&&cr.length;q++)makeWebWall(cr.splice(Math.floor(Math.random()*cr.length),1)[0].t)}
// a few room corners (north wall + side wall) get a web; most hold a victim (cocoon or skeleton) at the web's centre, some stay empty so a corner web alone gives nothing away.
  // Sometimes a hiding survivor is moved into one instead: wrapped alive, a quarter of their life gone, freed by cutting (or burning) the web off them.
  const cs=[];for(let k=W+1;k<N-W-1;k++){if(solid[k]||(water&&water[k])||(L1M&&lvl&&lvl[k]))continue;if(solid[k-W]!==1)continue;const sw=solid[k-1]===1,se=solid[k+1]===1;if(sw===se)continue;const i=k%W,j=(k/W)|0;if(Math.hypot(i-SX,j-SY)<10)continue;if(CRM&&L1.abMask&&L1.abMask[k]>=0)continue;/* no webs anywhere in the monastery's abbey */if(L1M&&cellOf&&cellOf[k]>=0&&L1R[cellOf[k]]&&L1R[cellOf[k]].wing==='abbey')continue;/* nor at the abbey's front */cs.push([i,j,sw?-1:1,k])}
  for(let q=cs.length-1;q>0;q--){const r=Math.floor(Math.random()*(q+1));[cs[q],cs[r]]=[cs[r],cs[q]]}const took=[],K=BOSSM?0:3+Math.floor(Math.random()*3);let live=Math.random()<.5?folk.filter(f=>f.state==='hiding'&&!f.mon):[];
  for(const[i,j,sd,k]of cs){if(took.length>=K)break;const cx=i+.5-sd*1.3,cy=j+1.6,ck=Math.floor(cx)+Math.floor(cy)*W;if(isSolid(Math.floor(cx),Math.floor(cy))||(water&&water[ck])||(L1M&&lvl&&lvl[ck]))continue;
    if(took.some(c=>Math.hypot(c[0]-i,c[1]-j)<10))continue;took.push([i,j]);
    const r=2.5+Math.random()*.7;for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const x=Math.floor(cx)+a,y=Math.floor(cy)+b,d=Math.hypot(x+.5-cx,y+.5-cy);if(d>r||isSolid(x,y))continue;const kk=x+y*W;if(L1M&&lvl&&lvl[kk])continue;webT[kk]=Math.max(webT[kk],Math.min(1,1.25-d/r))}
    let v=null;if(live.length){const f=live.splice(Math.floor(Math.random()*live.length),1)[0];live=[];f.x=cx;f.y=cy+.3;f.state='webbed';f.hp=7.5;f.k=ck;f.sd=sd;v=f}
    else{if(Math.random()<.3)continue;const rr=Math.random(),p=rr<.5?'cocoon':rr<.8?'slump':'sprawl';v={x:cx,y:cy+.3,p,fx:-sd,web:1,k:ck,sd};bones.push(v)}
    // the nearest spider keeps to this catch: it idles beside it and comes at you from there
    let sp=null,bd=14;for(const f of foes.concat(L1SPI))if(f.kind==='spider'&&!f.guard&&f.home){const dd=Math.hypot(f.home.x-v.x,f.home.y-v.y);if(dd<bd){bd=dd;sp=f}}
    if(sp){const hx=v.x-sd*1.4,hy=v.y+1;if(!isSolid(Math.floor(hx),Math.floor(hy))){sp.home={x:hx,y:hy};sp.x=hx;sp.y=hy;sp.guard=true;sp.legs=null}}}}
const webVics=()=>bones.filter(b=>b.web).concat(folk.filter(f=>f.state==='webbed'));
const COC_ROWS=(()=>{const W2=[4,6,7,8,8,8,8,7,8,10,11,11,11,11,11,11,10,10,10,9,9,8,7,6,5];return W2.map((w,q)=>[q-25,Math.round((7-w)/2)+0,w])})();
