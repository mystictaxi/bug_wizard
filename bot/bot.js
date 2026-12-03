// Wizard Exterminator test bot (flamethrower mode). Plays a whole level: seeks zones, siphons, kites, bombs,
// grabs pickups, refills at the supply area, catches rainbow bugs, escorts survivors.
(()=>{const E=DBG.env(),O=window.BOTOPT||{};
const st={mode:'',goal:null,field:null,fkey:'',fT:-9,stuckT:0,last:[0,0],odir:1,evt:[],retreat:false,lastAct:null,bombT:0,nudge:0,nudgeV:[0,0]};
const log=m=>{st.evt.push(`${E.t.toFixed(0)}s ${m}`)};window.BOTLOG=st.evt;
const D=(a,b,c,d)=>Math.hypot(a-c,b-d);
// ---- path field (Dijkstra with tile costs; respects level steps) ----
function field(tx,ty){const W=E.W,H=E.H,N=W*H,f=new Float32Array(N).fill(1e9),q=[[0,tx+ty*W]];f[tx+ty*W]=0;
  const cost=k=>1+(E.acid&&E.acid[k]>.2?8:0)+(E.gas&&E.gas[k]>.2?6:0)+(E.sticky&&E.sticky[k]>.3?3:0)+(E.webT&&E.webT[k]>.3?3:0)+(E.spore&&E.spore[k]>.3?2:0);
  while(q.length){let bi=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[bi][0])bi=i;const[d,k]=q[bi];q[bi]=q[q.length-1];q.pop();if(d>f[k])continue;const x=k%W,y=(k/W)|0;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W;if(E.isSolid(nx,ny))continue;if(E.lvl&&!E.canStep(j,k))continue;const nd=d+cost(j);if(nd<f[j]){f[j]=nd;q.push([nd,j])}}}
  return f}
// cheaper BFS for big queries (distance only)
function bfs(tx,ty,maxD){const W=E.W,H=E.H,f=new Int32Array(W*H).fill(1e9),q=new Int32Array(W*H);let h=0,tl=0;const s=tx+ty*W;f[s]=0;q[tl++]=s;
  while(h<tl){const k=q[h++],x=k%W,y=(k/W)|0;if(f[k]>=maxD)continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W;if(f[j]<1e9||E.isSolid(nx,ny))continue;if(E.lvl&&!E.canStep(k,j))continue;f[j]=f[k]+1;q[tl++]=j}}return f}
function goTo(x,y,tol=.5){const P=E.P,W=E.W,key=Math.floor(x)+','+Math.floor(y);
  if(key!==st.fkey||E.t-st.fT>2.5){st.fkey=key;st.fT=E.t;st.field=field(Math.floor(x),Math.floor(y))}
  if(D(x,y,P.x,P.y)<tol)return[0,0];const f=st.field,px=Math.floor(P.x),py=Math.floor(P.y),k0=px+py*W;
  if(f[k0]>=1e8){st.mode+='?';return[0,0]}
  if(f[k0]<=1.5){const dx=x-P.x,dy=y-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
  let best=null,bv=f[k0];
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=px+a,ny=py+b,n=nx+ny*W,v=f[n]+(a&&b?.4:0);if(E.lvl&&!E.canStep(k0,n))continue;if(a&&b&&E.lvl&&(!E.canStep(k0,px+a+py*W)||!E.canStep(k0,px+(py+b)*W)))continue;if(v<bv&&!(a&&b&&(E.isSolid(px+a,py)||E.isSolid(px,py+b)))){bv=v;best=[nx+.5,ny+.5]}}
  if(!best){const dx=x-P.x,dy=y-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
  const dx=best[0]-P.x,dy=best[1]-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
function reach(x,y){const P=E.P,k0=Math.floor(P.x)+Math.floor(P.y)*E.W;if(st.pk!==k0||E.t-st.pT>1.5){st.pk=k0;st.pT=E.t;st.pf=bfs(Math.floor(P.x),Math.floor(P.y),600)}const tx=Math.floor(x),ty=Math.floor(y);if(st.pf[tx+ty*E.W]<1e8)return true;
  // a bug standing on furniture/next to a wall still counts if a neighbour tile is reachable
  for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(st.pf[tx+a+(ty+c)*E.W]<1e8)return true;return false}
const pd=(x,y)=>{reach(x,y);const v=st.pf[Math.floor(x)+Math.floor(y)*E.W];return v<1e8?v:D(x,y,E.P.x,E.P.y)+60};
const canHit=(x,y)=>D(x,y,E.P.x,E.P.y)<=E.flameR()*.75&&E.losClear(E.P.x,E.P.y,x,y);
function pathLen(x,y){const P=E.P;const f=bfs(Math.floor(x),Math.floor(y),400);return f[Math.floor(P.x)+Math.floor(P.y)*E.W]}
// ---- world reading ----
function bugs(){const o=[];for(const m of E.mites)if(!m.dead&&!(m.climb>0))o.push({x:m.x,y:m.y,w:m.r>.25?2:m.fly?.6:1,n:m.nest});for(const b of E.beetles)if(!b.dead)o.push({x:b.x,y:b.y,w:4,big:1,n:b.nest});for(const f of E.foes)if(!f.dead)o.push({x:f.x,y:f.y,w:2.5,big:1,n:f.nest});for(const c of E.cents)if(!c.dead)c.segs.forEach((s,i)=>{if(!s.hidden&&(i===0||i%3===0))o.push({x:s.x,y:s.y,w:i===0?4:2,big:1,n:c.nest})});if(E.mother&&!E.mother.dead)o.push({x:E.mother.x,y:E.mother.y,w:5,big:1});return o}
const sporeAt=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*E.W;return(E.spore&&E.spore[k]>.25?E.spore[k]:0)+(E.gas&&E.gas[k]>0?1.5:0)+(E.acid&&E.acid[k]>.1?E.acid[k]*2+.5:0)+(E.fire&&E.fire[k]>0&&(E.P.heat||0)>2.5?2:0)};
function flameClear(x0,y0,x1,y1){const d=D(x0,y0,x1,y1),n=Math.ceil(d*4);for(let q=1;q<n;q++){const f=q/n;if(d*(1-f)<.9)break;const x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;if(E.isSolid(Math.floor(x),Math.floor(y)))return false}return true}
function walkable(x,y,fx,fy){if(E.isSolid(Math.floor(x),Math.floor(y)))return false;if(typeof bfHoleIn==='function'&&bfHoleIn(x,y,.35))return false;if(E.lvl&&!E.canStep(Math.floor(fx)+Math.floor(fy)*E.W,Math.floor(x)+Math.floor(y)*E.W))return false;return true}
function steer(vx,vy){const P=E.P;let l=Math.hypot(vx,vy);if(l<1e-3)return[0,0];vx/=l;vy/=l;let best=null,bs=1e9,br=0;
  for(const rot of[0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2.1,-2.1,2.6,-2.6,3.14]){const c=Math.cos(rot),s=Math.sin(rot),rx=vx*c-vy*s,ry=vx*s+vy*c;
    if(!(walkable(P.x+rx*.75,P.y+ry*.75,P.x,P.y)&&walkable(P.x+rx*.4,P.y+ry*.4,P.x,P.y)))continue;const sc=Math.abs(rot)*.6+sporeAt(P.x+rx*.8,P.y+ry*.8)*2.5+sporeAt(P.x+rx*1.6,P.y+ry*1.6);if(sc<bs){bs=sc;best=[rx,ry];br=rot}}
  if(!best)return[vx,vy];if(Math.abs(br)>1.4)st.odir=-st.odir;return best}
// ---- fight inside an active zone ----
function fight(n,B){const P=E.P,fr=E.flameR();
  // siphons: one at the crack on arrival, the second where spores are thick
  if(E.sipN>0){const sp=E.siphons.filter(q=>D(q.x,q.y,n.fx,n.fy)<10),cov=sp.some(q=>D(q.x,q.y,P.x,P.y)<E.SIP_R-1);
    if(!cov&&(sp.length===0||sporeAt(P.x,P.y)>.25)&&D(P.x,P.y,n.fx,n.fy)<7){E.dropSiphon();log(`siphon placed (${E.sipN} left)`)}}
  {const boss=E.beetles.find(q=>!q.dead&&q.queen&&q.nest===n)||E.cents.find(q=>!q.dead&&q.queen&&q.nest===n);if(boss&&reach(boss.segs?boss.segs[0].x:boss.x,boss.segs?boss.segs[0].y:boss.y)){const bx=boss.segs?boss.segs[0].x:boss.x,by=boss.segs?boss.segs[0].y:boss.y,bd=D(bx,by,P.x,P.y);if(bd>fr+2||!E.losClear(P.x,P.y,bx,by)){st.mode='boss';const g=goTo(bx,by,fr*.8);let vx=g[0]*1.5,vy=g[1]*1.5;for(const q of B){const ex=P.x-q.x,ey=P.y-q.y,e=Math.hypot(ex,ey);if(e<1.4&&e>.01){vx+=ex/e*q.w*.4;vy+=ey/e*q.w*.4}}return steer(vx,vy)}}}
  if(n.cleanup){const mine=B.filter(b=>b.n===n&&reach(b.x,b.y));if(mine.length){let nb=null,nd=1e9;for(const b of mine){const d=pd(b.x,b.y);if(d<nd){nd=d;nb=b}}st.mode='cleanup';if(!canHit(nb.x,nb.y)){const g=goTo(nb.x,nb.y,.4);let vx=g[0]*1.5,vy=g[1]*1.5;for(const b of B){const ex=P.x-b.x,ey=P.y-b.y,e=Math.hypot(ex,ey);if(e<1.2&&e>.01){vx+=ex/e*b.w*.4;vy+=ey/e*b.w*.4}}return steer(vx,vy)}return[0,0]}}
  const zb=B.filter(b=>D(b.x,b.y,n.fx,n.fy)<18&&reach(b.x,b.y));
  if(n.cleanup&&!B.some(b=>b.n===n&&reach(b.x,b.y))){const stuck=B.filter(b=>b.n===n);for(const cl of E.closets||[]){const k=cl.a+1+(cl.y0+3)*E.W;if(E.solid[k]!==8&&E.solid[k+1]!==8)continue;if(stuck.some(b=>b.x>=cl.a&&b.x<=cl.a+4&&b.y>=cl.y0-.5&&b.y<=cl.y0+3.5)){st.mode='closet';return goTo(cl.a+2,cl.y0+5,.4)}}}
  // last few: hunt them
  if(zb.length&&zb.length<=5){let nb=null,nd=1e9;for(const b of zb){const d=pd(b.x,b.y);if(d<nd){nd=d;nb=b}}st.mode='hunt';return canHit(nb.x,nb.y)?[0,0]:goTo(nb.x,nb.y,.4)}
  // anchor = centroid of my siphons (spore-free), else the crack
  let ax=n.fx,ay=n.fy;{const sp=E.siphons.filter(q=>D(q.x,q.y,n.fx,n.fy)<10);if(sp.length){ax=0;ay=0;for(const q of sp){ax+=q.x;ay+=q.y}ax/=sp.length;ay/=sp.length}}
  if(D(P.x,P.y,ax,ay)>(O.R0??2.8)+4.5){st.mode='rejoin';const g=goTo(ax,ay,1);let vx=g[0]*1.5,vy=g[1]*1.5;for(const b of B){const ex=P.x-b.x,ey=P.y-b.y,e=Math.hypot(ex,ey);if(e<1.3&&e>.01){vx+=ex/e*b.w*.5;vy+=ey/e*b.w*.5}}return steer(vx,vy)}
  const R0=O.R0??2.8;let vx=0,vy=0;const dx=P.x-ax,dy=P.y-ay,d=Math.hypot(dx,dy)||1;
  // slow orbit around the anchor
  vx+=-dy/d*.55*st.odir;vy+=dx/d*.55*st.odir;vx+=-dx/d*(d-R0)*.45;vy+=-dy/d*(d-R0)*.45;
  // keep bugs at the edge of the flame: push away when they're inside ~60% reach
  const keep=fr*(O.keep??.6);let near=0;
  for(const b of B){const ex=P.x-b.x,ey=P.y-b.y,e=Math.hypot(ex,ey);if(e>fr+2.5||e<.01)continue;if(e>1.2&&!E.losClear(P.x,P.y,b.x,b.y))continue;if(e<1.6)near+=b.w;const w=b.w*(e<keep?2.2/(e*e+.2):e<fr?.15/(e*e):0);vx+=ex/e*w;vy+=ey/e*w}
  // drift toward lower spores
  {const s0=sporeAt(P.x,P.y);if(s0>.05){let bx=0,by=0,bv=s0;for(let a=0;a<8;a++){const an=a/8*6.283,sx=P.x+Math.cos(an)*1.5,sy=P.y+Math.sin(an)*1.5;const v=sporeAt(sx,sy);if(v<bv&&walkable(sx,sy,P.x,P.y)){bv=v;bx=Math.cos(an);by=Math.sin(an)}}vx+=bx*(1+s0*2);vy+=by*(1+s0*2)}}
  // shield runes: grab one when the fight turns bad
  if(!(P.shield>0)&&(near>=4||P.armor<P.amax*.5||P.hp<P.max*.75)){let sd=null,sdd=O.shieldR??14;for(const q of E.drops){if(q.kind!=='shield')continue;const e=D(q.x,q.y,P.x,P.y);if(e<sdd){sdd=e;sd=q}}if(sd){st.mode='shield';if(!st.shLog){st.shLog=1;log('going for a shield rune')}const g=goTo(sd.x,sd.y,.3);return steer(g[0]*2+vx*.3,g[1]*2+vy*.3)}}
  if(P.shield>0)st.shLog=0;
  // bombs when swarmed
  if(near>=(O.bombAt??8)&&E.charges>2&&!E.bombs.length){E.dropBomb();st.bombT=E.t}
  st.mode='kite';return steer(vx,vy)}
function dodge(){const P=E.P;for(const b of E.beetles){if(b.dead||!(b.state==='aim'||b.state==='charge'))continue;let dx=b.dx,dy=b.dy;if(b.state==='aim'||dx==null){dx=P.x-b.x;dy=P.y-b.y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l}
    const rx=P.x-b.x,ry=P.y-b.y,along=rx*dx+ry*dy;if(along<-.5||along>14)continue;const perp=rx*dy-ry*dx;if(Math.abs(perp)>1.6*(b.big||1))continue;
    let sx=dy*(perp>=0?1:-1),sy=-dx*(perp>=0?1:-1);if(!walkable(P.x+sx*.8,P.y+sy*.8,P.x,P.y)){sx=-sx;sy=-sy}st.mode='dodge';return[sx,sy]}return null}
function coverReach(cv){for(let b=-1;b<=cv.h;b++)for(let a=-1;a<=cv.w;a++){if(a>=0&&b>=0&&a<cv.w&&b<cv.h)continue;const x=cv.x+a,y=cv.y+b;if(!E.isSolid(x,y)&&st.pf&&st.pf[x+y*E.W]<1e8)return true}reach(cv.x,cv.y);return false}
function bombCover(cv){const P=E.P;st.mode='search';let tx=null,td=1e9;
  for(let b=-1;b<=cv.h;b++)for(let a=-1;a<=cv.w;a++){if(a>=0&&b>=0&&a<cv.w&&b<cv.h)continue;const x=cv.x+a,y=cv.y+b;if(E.isSolid(x,y)||!(st.pf&&st.pf[x+y*E.W]<1e8))continue;const d=D(x+.5,y+.5,P.x,P.y);if(d<td){td=d;tx=[x+.5,y+.5]}}
  if(!tx)return[0,0];if(td<.75){if(E.setBurn&&P.fuel>20){const cx=cv.x+cv.w/2,cy=cv.y+cv.h/2;P.aim=Math.atan2(cy-P.y,cx-P.x);E.setBurn(true);st.commit={cv,until:E.t+7};if(!cv.burnLog){cv.burnLog=1;log(`burning a ${cv.f===12?'bed':cv.f===13?'table':'rug'}${cv.nest?' - crack!':''}`)}if(cv.tiles.some(k=>E.fburn[k]>0)){st.watch={cv,until:E.t+6};st.commit=null;cv.tried=E.t}return[0,0]}if(E.charges>0&&!E.bombs.length){E.dropBomb();st.bombT=E.t;cv.tried=E.t;st.watch={cv,until:E.t+6};log(`bombed a ${cv.f===12?'bed':cv.f===13?'table':'rug'}${cv.nest?' - crack!':''}`)}else if(E.charges<=0)st.retreat=true;return[0,0]}
  return goTo(tx[0],tx[1],.3)}
// ---- main decision ----
// ---- courtyard tour: walk to each prop (trees, statues, rocks, bushes, columns), look at it a moment, move on ----
function cyTour(dt){const P=E.P,CY=window.__CY,G=CY.gard();if(!st.cy){const o=[],add=(k,x,y,w,d)=>o.push({k,cx:x+w/2,cy:y+d/2,r:Math.max(w,d)/2});
    for(const t of G.trees)add('tree',Math.floor(t.x),Math.floor(t.y),1,1);for(const q of G.statues)add('statue',q.x,q.y,2,2);
    for(const q of G.rocks)add('rock',q.x,q.y,q.w,q.d||1);for(const q of(G.bushes||[]))add('bush',q.x,q.y,q.w||1,q.d||1);
    for(const c of CY.cols()||[])if(c.x>=G.rect[0]-1&&c.y>=G.rect[1]-1)add('column',c.x,c.y,c.s||1,c.s||1);
    const pf=bfs(Math.floor(P.x),Math.floor(P.y),900);
    for(const ob of o){let best=null,bs=1e9;for(let y=Math.floor(ob.cy-5);y<=ob.cy+5;y++)for(let x=Math.floor(ob.cx-5);x<=ob.cx+5;x++){if(x<0||y<0||x>=E.W||y>=E.H||E.isSolid(x,y)||pf[x+y*E.W]>=1e8)continue;
        const dx=x+.5-ob.cx,dy=y+.5-ob.cy,d=Math.hypot(dx,dy),want=ob.r+1.6,sc=Math.abs(d-want)+(dy<.3?2.5:0)+Math.abs(dx)*.15;if(sc<bs){bs=sc;best=[x+.5,y+.5]}}
      ob.at=best}
    // nearest-neighbour order from the start
    let left=o.filter(q=>q.at),cx=P.x,cy=P.y;const ord=[];while(left.length){left.sort((a,b)=>D(a.at[0],a.at[1],cx,cy)-D(b.at[0],b.at[1],cx,cy));const n=left.shift();ord.push(n);[cx,cy]=n.at}
    st.cy={ord,i:0,dwell:0,goT:E.t};log(`courtyard tour: ${ord.length} objects`)}
  const T=st.cy,ob=T.ord[T.i%T.ord.length];if(!ob)return want0([0,0]);
  // bugs that come close get a quick burn so the tour keeps going
  let bug=null,bd=3.2;for(const m of E.mites){const d=D(m.x,m.y,P.x,P.y);if(d<bd){bd=d;bug=m}}
  if(bug&&flameClear(P.x,P.y,bug.x,bug.y)){P.aim=Math.atan2(bug.y-P.y,bug.x-P.x);window.BOTAIM=P.aim;E.setBurn(true)}
  if(T.dwell>0){st.mode=`look · ${ob.k} ${T.i%T.ord.length+1}/${T.ord.length}`;if(!bug){P.aim=Math.atan2(ob.cy-P.y,ob.cx-P.x);window.BOTAIM=P.aim}
    T.dwell-=dt;if(T.dwell<=0){T.i++;T.goT=E.t}return want0([0,0])}
  st.mode=`walk · ${ob.k} ${T.i%T.ord.length+1}/${T.ord.length}`;
  if(D(ob.at[0],ob.at[1],P.x,P.y)<.45||E.t-T.goT>25){T.dwell=2.2+Math.random()*1.3;return want0([0,0])}
  const v=goTo(ob.at[0],ob.at[1],.4);return want0([v[0]*.55,v[1]*.55])}
const want0=v=>{window.BOTMODE=st.mode;return v};
window.BOT=dt=>{const P=E.P;if(E.setBurn)E.setBurn(false);if(E.state!=='play')return null;
  if(window.__CY&&window.__CY.gard())return cyTour(dt);
  if(D(P.x,P.y,st.last[0],st.last[1])<.01)st.stuckT+=dt;else st.stuckT=0;st.last=[P.x,P.y];
  const want=v=>{st.want=!!(v&&(v[0]||v[1]));window.BOTMODE=st.mode;return v};
  if(E.bombs.length&&E.t-st.bombT>.12)E.detonate();
  if(st.nudge>0){st.nudge-=dt;return st.nudgeV}
  // stuck: no real progress over a few seconds while trying to move (catches jittering on stairs/rails too)
  if(!st.win||E.t-st.win.t>2.5){if(st.win&&st.wantN>.7&&D(P.x,P.y,st.win.x,st.win.y)<.6){st.stuckN=(st.stuckN||0)+1;const a=Math.random()*6.283;st.nudge=.6+st.stuckN*.2;st.nudgeV=[Math.cos(a),Math.sin(a)];st.fT=-9;st.win={t:E.t,x:P.x,y:P.y};st.wantN=0;return st.nudgeV}if(st.win&&D(P.x,P.y,st.win.x,st.win.y)>=.6)st.stuckN=0;st.win={t:E.t,x:P.x,y:P.y};st.wantN=0;st.wantC=0}
  st.wantC=(st.wantC||0)+1;st.wantN=((st.wantN||0)*(st.wantC-1)+(st.want?1:0))/st.wantC;
  if(st.stuckT>1.5&&st.want){st.stuckT=0;const a=Math.random()*6.283;st.nudge=.5;st.nudgeV=[Math.cos(a),Math.sin(a)];st.fT=-9;return st.nudgeV}
  {const dg=dodge();if(dg)return want(dg)}
  // ---- boss test: wake it with a sac, wait at a chandelier's bracket, drop it on the body, finish the bare flesh, burn sacs when the millipedes turn
  // in Level 1 this takes over once the four wings are clear and the hall doors have opened
  if(E.BF&&(E.BOSSM||(E.BF.open&&!E.BF.openT))){const BF=E.BF,sacs=BF.sacs.filter(q=>!q.gone),c=E.cents.find(q=>q.queen&&!q.dead);
    const burnAt=(x,y,r)=>{if(D(x,y,P.x,P.y)<(r||2)){P.aim=Math.atan2(y-P.y,x-P.x);E.setBurn(true);return[0,0]}return goTo(x,y,(r||2)-.4)};
    const near=(arr)=>{let b=null,bd=1e9;for(const q of arr){const d=D(q.x,q.y,P.x,P.y);if(d<bd){bd=d;b=q}}return b};
    if(BF.state==='quiet'&&sacs.length){if(st.mode!=='boss-wake')log('burning a sac to wake it');st.mode='boss-wake';return want(burnAt(sacs[0].x,sacs[0].y))}
    if(c&&c.downed){if(st.mode!=='boss-finish')log('it collapsed: going to its head');st.mode='boss-finish';
      // plan round the collapsed body: every tile its body (not the head) covers is a wall, and so is the hole; aim for any free tile beside the head
      const W=E.W,H=E.H,h=c.segs[0],rB=(c.sz||1)*.95+.45;
      if(!st.finF||E.t-st.finT>1){st.finT=E.t;const blk=new Uint8Array(W*H);for(let i=1;i<c.segs.length;i++){const s=c.segs[i];for(let y=Math.floor(s.y-rB-1);y<=s.y+rB+1;y++)for(let x=Math.floor(s.x-rB-1);x<=s.x+rB+1;x++){if(x<0||y<0||x>=W||y>=H)continue;if(Math.hypot(x+.5-s.x,y+.5-s.y)<rB)blk[x+y*W]=1}}
        const bad=(x,y)=>x<0||y<0||x>=W||y>=H||E.isSolid(x,y)||blk[x+y*W]||(typeof bfHoleIn==='function'&&bfHoleIn(x+.5,y+.5,.2));
        const f=new Int32Array(W*H).fill(1e9),q=[];for(let y=Math.floor(h.y-3);y<=h.y+3;y++)for(let x=Math.floor(h.x-3);x<=h.x+3;x++){if(bad(x,y)||Math.hypot(x+.5-h.x,y+.5-h.y)>2.1)continue;f[x+y*W]=0;q.push(x+y*W)}
        for(let qi=0;qi<q.length;qi++){const k=q[qi],x=k%W,y=(k/W)|0;for(const[a,bb]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+bb,j=nx+ny*W;if(bad(nx,ny)||f[j]<1e9)continue;f[j]=f[k]+1;q.push(j)}}st.finF=f}
      const f=st.finF,px=Math.floor(P.x),py=Math.floor(P.y),k0=px+py*W;if(f[k0]===0||D(h.x,h.y,P.x,P.y)<2)return want(goTo(h.x,h.y,.5));
      let best=null,bv=f[k0];for(const[a,bb]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=px+a+(py+bb)*W,v=f[n]+(a&&bb?.4:0);if(a&&bb&&(f[px+a+py*W]>=1e9||f[px+(py+bb)*W]>=1e9))continue;if(v<bv){bv=v;best=[px+a+.5,py+bb+.5]}}
      if(!best)return want(goTo(h.x,h.y,.5));const dx=best[0]-P.x,dy=best[1]-P.y,l=Math.hypot(dx,dy)||1;return want([dx/l,dy/l])}
    if(c&&!c.segs.some(q=>q.hidden)){const h=c.segs[0],tl=c.segs[c.segs.length-1],sz=c.sz||1,hv=[Math.cos(c.heading),Math.sin(c.heading)],stun=c.stunT>0;
      // how dangerous is standing at (x,y) right now: in front of the head within lunge reach, in a telegraphed strike lane, by the tail, against the body, in a corner, in a crowd
      const danger=(x,y)=>{let v=0;if(!stun){const dx=x-h.x,dy=y-h.y,d=Math.hypot(dx,dy)||.01;{const mx=h.x+hv[0]*1.5*sz,my=h.y+hv[1]*1.5*sz,dm=D(x,y,mx,my);if(dm<2.8)v+=(2.8-dm)*70}if(d<8){const front=(dx*hv[0]+dy*hv[1])/d;v+=(8-d)*(8-d)*(front>.2?1.6:.8)}
          if(c.atk&&c.atk.ph!=='rec'){const ca=Math.cos(c.atk.a),sa=Math.sin(c.atk.a),al=dx*ca+dy*sa,pe=Math.abs(-dx*sa+dy*ca);if(al>-1.5&&al<8.5&&pe<3.4)v+=90*(3.4-pe)}
          const dt=D(x,y,tl.x,tl.y);if(dt<6)v+=(6-dt)*(6-dt)*(c.tail?6:2.5)}
        for(const sg of c.segs){if(sg.hidden)continue;const ds=D(x,y,sg.x,sg.y);if(ds<1.6*sz+1)v+=(1.6*sz+1-ds)*(1.6*sz+1-ds)*3}
        let wl=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(E.isSolid(Math.floor(x+a*1.2),Math.floor(y+b*1.2)))wl++;v+=wl*.6;
        let mc=0;for(const m of E.mites)if(!m.dead&&Math.abs(m.x-x)<1.6&&Math.abs(m.y-y)<1.6)mc++;v+=mc*.5;return v};
      // pick the step (or standing still) that best trades getting toward the goal against danger
      const safeMove=(gx,gy,w)=>{let best=[0,0],bs=-D(P.x,P.y,gx,gy)*(w||1)-danger(P.x,P.y);for(let a=0;a<16;a++){const an=a/16*6.283,vx=Math.cos(an),vy=Math.sin(an),qx=P.x+vx*.9,qy=P.y+vy*.9;if(!walkable(qx,qy,P.x,P.y)||!walkable(P.x+vx*.45,P.y+vy*.45,P.x,P.y))continue;
          const sc=-D(qx,qy,gx,gy)*(w||1)-danger(qx,qy);if(sc>bs){bs=sc;best=[vx,vy]}}return best};
      // pinned (in danger and barely moving): shove through the body toward the middle of the hall; holding into it squeezes you under
      {if(!st.pinP||E.t-st.pinT>.8){const mv=st.pinP?D(st.pinP[0],st.pinP[1],P.x,P.y):9;st.pinned=mv<.6&&danger(P.x,P.y)>40;st.pinP=[P.x,P.y];st.pinT=E.t}
        if((st.pinned||P.squeeze>0)&&!stun&&!c.downed){const g=BF.g,mx=g.x+g.w/2,my=(g.y+112)/2,dx=mx-P.x,dy=my-P.y,l=Math.hypot(dx,dy)||1;if(st.mode!=='boss-squeeze')log('cornered: squeezing under the body');st.mode='boss-squeeze';return want([dx/l,dy/l])}}
      // its mouth is right on me: sidestep across its path (it turns wide), toward the side with more room, rather than run straight ahead of it
      if(!stun&&!c.downed&&!c.agony){const dh=D(h.x,h.y,P.x,P.y),fx=(P.x-h.x)/(dh||1),fy=(P.y-h.y)/(dh||1),face=fx*hv[0]+fy*hv[1];if(dh<3.4*sz&&face>.35){const px=-hv[1],py=hv[0];let best=null,bv=-1e9;for(const sd of[1,-1]){const vx=px*sd*.85+fx*.5,vy=py*sd*.85+fy*.5,l=Math.hypot(vx,vy),qx=P.x+vx/l*1.2,qy=P.y+vy/l*1.2;if(!walkable(qx,qy,P.x,P.y))continue;const v=-danger(qx,qy);if(v>bv){bv=v;best=[vx/l,vy/l]}}if(best){st.mode='boss-dodge';return want(best)}}}
      // stunned: go and burn the bare flesh
      if(stun){const f=c.segs.filter(q=>q.flesh&&!q.hidden&&(!q.burnt||E.BF.chand.every(h=>h.state==='down'))).sort((a,b)=>D(a.x,a.y,P.x,P.y)-D(b.x,b.y,P.x,P.y))[0];if(f&&flameClear(P.x,P.y,f.x,f.y)){st.mode='boss-hit';const d=D(f.x,f.y,P.x,P.y);if(d>2.4)return want(safeMove(f.x,f.y,3));P.aim=Math.atan2(f.y-P.y,f.x-P.x);window.BOTAIM=P.aim;E.setBurn(true);return want([0,0])}}
      // drop a chandelier: the head is coming in under it (the body trails through for seconds) or the body is under it, I'm at its rope, and standing here a moment is survivable
      // time the drop: the rope burns ~1.3 s, the chandelier slips and hangs ~.55 s, then falls ~.35 s (about 2.2 s in all), and the body trails the head's path for ~3 s, so drop when the head's line passes under it within reach (or just has), or the front half of the body is under it now; the head itself only glances
      for(const ch of BF.chand){if(ch.state!=='up')continue;const rx=ch.x-h.x,ry=ch.y-h.y,al=rx*hv[0]+ry*hv[1],pe=Math.abs(-rx*hv[1]+ry*hv[0]),coming=al>-2&&al<6&&pe<1.9,n2=c.segs.length,body=c.segs.some((q,qi)=>qi<n2*.55&&D(q.x,q.y,ch.x,ch.y)<1.8);
        if((coming||body)&&D(ch.bx,ch.by,P.x,P.y)<2.4&&danger(P.x,P.y)<45){if(st.mode!=='boss-rope')log(`burning a rope (${body?'body under':'head coming'})`);st.mode='boss-rope';P.aim=Math.atan2(ch.by-P.y,ch.bx-P.x);window.BOTAIM=P.aim;E.setBurn(true);return want([0,0])}}
      // the millipedes have turned: burn a nearby sac if it's safe to get to
      if(BF.mode==='attack'&&sacs.length&&BF.scatterT<=0){const sc=near(sacs);if(sc&&D(sc.x,sc.y,P.x,P.y)<9&&danger(sc.x,sc.y)<20){st.mode='boss-sac';if(D(sc.x,sc.y,P.x,P.y)<2){P.aim=Math.atan2(sc.y-P.y,sc.x-P.x);E.setBurn(true);return want(safeMove(P.x,P.y,0))}return want(safeMove(sc.x,sc.y,2))}}
      // a crowd on me: bomb it
      {let cn=0;for(const m of E.mites)if(!m.dead&&D(m.x,m.y,P.x,P.y)<3)cn++;if(cn>=10&&E.charges>0&&!E.bombs.length){E.dropBomb();st.bombT=E.t}}
      // loot: crates and useful drops in the hall are worth a run when getting there isn't suicidal
      {let lb=null,ld=16;
        for(const d of [...E.crates,...E.drops,...(E.rainbows||[])]){const e=D(d.x,d.y,P.x,P.y);if(e>=ld||danger(d.x,d.y)>60||!reach(d.x,d.y))continue;ld=e;lb=d}
        if(lb){if(st.mode!=='boss-loot')log(`grabbing ${lb.kind||'a crate'}`);st.mode='boss-loot';return want(ld<1.6?goTo(lb.x,lb.y,.2):safeMove(lb.x,lb.y,2.5))}}
      // carve: live (unburnt) flesh is showing, so work it from the safest spot in flame reach; only go back to the chandeliers when there's none left
      {const R=E.flameR(),open=BF.chand.every(q=>q.state==='down'),live=c.segs.filter(q=>q.flesh&&!q.hidden&&(!q.burnt||open));
        const tot=live.reduce((s,q)=>s+(q.fhp==null?100:q.fhp),0);if(st.cvHP==null||tot<st.cvHP-1){st.cvHP=tot;st.cvT=E.t}if(E.t-st.cvT>10){st.cvOff=E.t+8;st.cvT=E.t+8;st.cvHP=null}
        if(live.length&&!c.agony&&!(st.cvOff>E.t)){let bs=1e9,bspot=null,bgo=null;for(const f of live){for(const rr of[R*.65,R*.85])for(let a=0;a<16;a++){const an=a/16*6.283,gx=f.x+Math.cos(an)*rr,gy=f.y+Math.sin(an)*rr;if(!walkable(gx,gy,gx,gy)||!flameClear(gx,gy,f.x,f.y))continue;const dg=danger(gx,gy);if(dg>75)continue;const s2=dg*.7+D(gx,gy,P.x,P.y)*1.2;if(s2<bs){bs=s2;bspot=f;bgo=[gx,gy]}}}
          if(bspot){const df=D(bspot.x,bspot.y,P.x,P.y);if(st.mode!=='boss-carve')log('carving at exposed flesh');st.mode='boss-carve';
            if(df<R*.92&&flameClear(P.x,P.y,bspot.x,bspot.y)){P.aim=Math.atan2(bspot.y-P.y,bspot.x-P.x);window.BOTAIM=P.aim;E.setBurn(true);return want(danger(P.x,P.y)>55?safeMove(bgo[0],bgo[1],.6):[0,0])}
            return want(safeMove(bgo[0],bgo[1],2))}}}
      // ambush: wait at a rope the centipede has to come under to reach me, safe to stand at, not too far
      const up=BF.chand.filter(q=>q.state==='up');let goal=null;if(up.length){let bs=1e9;for(const ch of up){const gx=ch.bx+(ch.bx<ch.x?.6:-.6),gy=ch.by,detour=D(h.x,h.y,ch.x,ch.y)+D(ch.x,ch.y,gx,gy)-D(h.x,h.y,gx,gy),s2=D(gx,gy,P.x,P.y)*.8+danger(gx,gy)*2+detour*1.2;if(s2<bs){bs=s2;goal=[gx,gy]}}}
      if(!goal){const a=Math.atan2(P.y-h.y,P.x-h.x);goal=[P.x+Math.cos(a)*3,P.y+Math.sin(a)*3]}
      st.mode=danger(P.x,P.y)>20?'boss-evade':'boss-wait';return want(safeMove(goal[0],goal[1],1.2))}
    else if(BF.state==='fight'&&sacs.length&&BF.mode==='attack'){const sc=near(sacs);if(sc){st.mode='boss-sac';return want(burnAt(sc.x,sc.y))}}}
  const B=bugs(),act=E.nests.filter(n=>n.state==='active'),hpF=P.hp/P.max;
  if(act[0]!==st.lastAct){if(act[0])log(`zone woke (${act[0].key}${act[0].isQueen?', big one':''})`);st.lastAct=act[0]}
  // rainbow bugs: a full heal (hp and armor). Worth a detour whenever hurt at all, even mid-fight or on the way to restock
  {const hurt=hpF<.999||P.armor<P.amax*.9;if(E.rainbows&&E.rainbows.length){let r=null,rd=1e9;for(const q of E.rainbows){const d=D(q.x,q.y,P.x,P.y);if(d<rd){rd=d;r=q}}
    const fuelRun=st.retreat&&P.fuel<(act.length?6:30);if(r&&!fuelRun&&rd<(hurt?(act.length?16:26):(act.length?10:18))&&r.life>rd/4&&reach(r.x,r.y)){if(st.rbw!==r){st.rbw=r;log(`chasing a rainbow bug (${rd.toFixed(0)} away, hp ${P.hp.toFixed(1)}, armor ${P.armor.toFixed(1)})`)}st.mode='rainbow';
      // it flees once you're close: run at where it's heading, straight at it when there's a clear line
      const lx=r.x+Math.cos(r.fa)*Math.min(1.5,rd*.3),ly=r.y+Math.sin(r.fa)*Math.min(1.5,rd*.3);if(rd<4&&walkable(lx,ly,P.x,P.y))return want(steer(lx-P.x,ly-P.y));return want(goTo(lx,ly,.3))}}}
  // retreat to the supply area when broke
  const broke=P.fuel<(act.length?6:30)||(P.armor<=0&&hpF<(act.length?.45:.75))||(!act.length&&E.charges<2&&P.fuel<70);
  // boss test: the hall is shut, there's no going back to restock
  if(E.BOSSM||(E.BF&&E.BF.sealed)){st.retreat=false}else if(broke&&!st.retreat){st.retreat=true;log(`retreat to supply (fuel ${P.fuel.toFixed(0)}, armor ${P.armor.toFixed(1)}, hp ${P.hp.toFixed(1)})`)}
  if(st.retreat){if(D(P.x,P.y,E.SX,E.SY)<1.2&&P.fuel>=99&&P.armor>=P.amax-.01){st.retreat=false;log('refilled')}else{st.mode='supply';
      // still burn things on the way; flee bugs that are on top of you
      let vx=0,vy=0,n=0;for(const b of B){const e=D(b.x,b.y,P.x,P.y);if(e<1.2){vx+=(P.x-b.x)/e;vy+=(P.y-b.y)/e;n++}}
      const g=goTo(E.SX,E.SY,.6);if(n>=3)return want(steer(g[0]+vx*.6,g[1]+vy*.6));return want(g)}}
  if(act.length)return want(fight(act[0],B));
  // watch the bomb do its work: stand back until the cover is gone
  if(st.watch){const w=st.watch,cv=w.cv;if(cv.gone||E.t>w.until){if(cv.gone&&cv.nest&&!st.watchLog){}st.watch=null}else{st.mode='watch';const cx=cv.x+cv.w/2,cy=cv.y+cv.h/2,d=D(cx,cy,P.x,P.y);if(d<2.6){const g=steer(P.x-cx,P.y-cy+.4);return want(g)}return want([0,0])}}
  // a chandelier hanging over a crowd: burn its rope and flatten them (never from under it)
  if(E.chands&&E.chands.length){let best=null,bs=0;for(const ch of E.chands){if(ch.state!=='up')continue;let n=0,big=0;for(const m of E.mites)if(!m.dead&&D(m.x,m.y,ch.x,ch.y)<2.2)n++;for(const f of E.foes)if(!f.dead&&D(f.x,f.y,ch.x,ch.y)<2)big++;for(const q of E.beetles)if(!q.dead&&D(q.x,q.y,ch.x,ch.y)<2)big++;
      const val=n+big*4,dk=D(ch.bx,ch.by,P.x,P.y);if(val>=4&&dk<9&&reach(ch.bx,ch.by)&&val-dk*.3>bs){bs=val-dk*.3;best=ch}}
    if(best){if(st.mode!=='chand')log('dropping a chandelier on a crowd');st.mode='chand';if(D(best.bx,best.by,P.x,P.y)<2.2&&D(P.x,P.y,best.x,best.y)>2.6){P.aim=Math.atan2(best.by-P.y,best.bx-P.x);window.BOTAIM=P.aim;E.setBurn(true);return want([0,0])}return want(goTo(best.bx,best.by,1.6))}}
  // pickups nearby
  {let best=null,bd=O.pickR??14;const take=d=>d.kind==='fuel'?P.fuel<100:d.kind==='bombs'?E.charges<(E.MAXB||8):d.kind==='armor'||d.kind==null?P.armor<P.amax:true;// a full pickup isn't taken, so don't stand on it waiting
    for(const d of E.drops){if(!take(d)||!reach(d.x,d.y))continue;const e=D(d.x,d.y,P.x,P.y);if(e<bd){bd=e;best=d}}for(const c of E.crates){if(!reach(c.x,c.y))continue;const e=D(c.x,c.y,P.x,P.y);if(e<bd){bd=e;best=c}}
    if(best){st.mode='pickup';return want(goTo(best.x,best.y,.3))}}
  // stray bugs right on us: deal with them
  {let nb=null,nd=E.flameR()+1.5;for(const b of B){const d=D(b.x,b.y,P.x,P.y);if(d<nd){nd=d;nb=b}}if(nb&&nd<1.2){st.mode='stray';return want(steer(P.x-nb.x,P.y-nb.y))}}
  // survivors: pick them up, walk them home before the next zone
  if(O.folk!==false){const fol=E.folk.filter(f=>f.state==='follow');let h=null,hd=O.folkR??16;for(const f of E.folk){if((f.state!=='hiding'&&f.state!=='webbed')||!reach(f.x,f.y))continue;const d=D(f.x,f.y,P.x,P.y)*(f.state==='webbed'?.7:1);if(d<hd){hd=d;h=f}}
    if(h&&h.state==='webbed'){if(st.mode!=='survivor-web')log('freeing a webbed survivor');st.mode='survivor-web';if(D(h.x,h.y,P.x,P.y)<1.1)return want([0,0]);return want(goTo(h.x,h.y,.9))}
    if(h){st.mode='survivor';return want(goTo(h.x,h.y,1))}
    if(fol.length&&!(st.escNo>E.t)){const d=D(P.x,P.y,E.EX,E.EY);if(st.escBest==null||d<st.escBest-1){st.escBest=d;st.escT=E.t}if(E.t-st.escT>45){st.escNo=E.t+90;st.escBest=null;log('escort stuck, moving on')}else{st.mode='escort';return want(goTo(E.EX,E.EY,1))}}else st.escBest=null}
  {const pr=E.nests.find(n=>n.pendingReveal);if(pr&&reach(pr.fx,pr.fy)){st.mode='reveal';return want(goTo(pr.fx,pr.fy+2,1.5))}}
  // top up before waking the next zone
  if(P.fuel<55||P.armor<P.amax*.4||E.charges<1){if(!st.retreat){st.retreat=true;log(`between zones: refill (fuel ${P.fuel.toFixed(0)}, armor ${P.armor.toFixed(1)}, bombs ${E.charges})`)}return want(goTo(E.SX,E.SY,.6))}
  // next zone: nearest dormant crack (test harness knows where they are)
  if(E.nests.some(n=>n.state==='dormant')){
    // search: bomb big objects until a crack turns up; favour ones bugs were just seen crawling out of
    if(O.cheat){let best=null,bd=1e9;for(const n of E.nests){if(n.state!=='dormant')continue;const d=D(n.fx,n.fy,P.x,P.y);if(d<bd){bd=d;best=n}}if(best&&best.covered){const cv=E.covers[best.cover];return want(bombCover(cv))}}
    let best=null,bs=1e9;for(const c of E.covers){if(c.gone||c.tiles.some(k=>E.fburn[k]>0)||!coverReach(c))continue;const d=D(c.x+c.w/2,c.y+c.h/2,P.x,P.y);let sc=d;if(E.t-c.emitT<35&&d<20)sc-=30;if(c.tried&&E.t-c.tried<20)sc+=60;if(sc<bs){bs=sc;best=c}}
    if(st.commit&&!st.commit.cv.gone&&E.t<st.commit.until&&!st.commit.cv.tiles.some(k=>E.fburn[k]>0))best=st.commit.cv;else if(st.commit&&E.t>=st.commit.until){st.commit.cv.tried=E.t;st.commit=null}
    if(best)return want(bombCover(best))}
  st.mode='idle';return want([0,0])};
window.BOTSTAT=()=>{const P=E.P;return{t:+E.t.toFixed(0),st:E.state,cl:E.cleared,of:E.nests.length,hp:+P.hp.toFixed(1),ar:+P.armor.toFixed(1),fu:+P.fuel.toFixed(0),bombs:E.charges,sip:E.sipN,lvl:P.flame,mode:st.mode,bugs:E.mites.length,act:E.nests.filter(n=>n.state==='active').length,pts:E.score,saved:E.folk.filter(f=>f.state==='saved').length}}})()
