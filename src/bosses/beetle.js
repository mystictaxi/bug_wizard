// ---------- beetle ----------
/* one bug to a tile: a beetle never walks, aims or charges into a tile another beetle holds (its tile, or where it is mid-charge; big ones a 2-tile footprint) (owner, Dec 9) */
/* a beetle twice size (big>=2) holds its neighbouring tiles too, so two never overlap on screen */
const bSpan=b=>b&&b.big>=2?2:1;
function beetleAt(x,y,me){for(const o of beetles){if(o===me||o.dead)continue;const ox=o.state==='charge'?Math.floor(o.x):o.tx,oy=o.state==='charge'?Math.floor(o.y):o.ty,r=(bSpan(me)+bSpan(o))/2;if(Math.abs(x-ox)<r&&Math.abs(y-oy)<r)return o}return null}
const CHARGE_TILES=8,AIM_T=1.2,REST_T=1.4;
/* the nest's rhino beetle (mini boss): quicker on its feet, a shorter wind-up, longer and faster charges, quick to go again */
const MINI_AIM=.8,MINI_REST=1.1,MINI_CHARGE=11,MINI_V=23,chargeN=b=>b&&b.mini?MINI_CHARGE:CHARGE_TILES;
function lane(b,dx,dy){const L=[];let x=b.tx+dx,y=b.ty+dy;while(!isSolid(x,y)&&(!LDG||ldgOk(x-dx+(y-dy)*W,x+y*W)>0)&&!(gard&&gard.wet&&gard.wet[x+y*W])/* nor into water */&&!beetleAt(x,y,b)/* nor into another beetle *//* a charge stops at the foot of a ledge (src/world/ledges.js) */&&L.length<chargeN(b)){L.push([x,y]);x+=dx;y+=dy}return L}

/* how a rhino beetle moves: no grid and no drum beat. It lumbers: its heading turns at a limited rate and it walks the way it faces,
   its speed swelling and easing with its stride, slowing on a hard turn, now and then stopping to sway its head and take you in.
   The charge has no mark on the ground: it stops, turns to you, rocks back and scrapes the ground (dust thrown behind it, a rasping
   chirp, then scraping), its line set and its body trembling a moment before it goes; then it bursts off along that line, any direction,
   and skids to a stop. A stray in the forest just wanders until you hurt it, like the forest's other bugs. */
const RB={turn:2.3,aimTurn:4.2,walk:1.35,miniWalk:2.1,acc:3.2,aim:1.1,miniAim:.85,lock:.32,back:.35,cone:.75,skid:1.4,cd:[.8,1.8],pause:[.35,.9],go:[1.6,3.8]};
const wrapA=a=>{while(a>Math.PI)a-=6.283;while(a<-Math.PI)a+=6.283;return a};
function bFree(b,x,y){const tx=Math.floor(x),ty=Math.floor(y);if(isSolid(tx,ty)||onCent(tx,ty)||gard&&wetTile(tx,ty))return false;
  if(LDG){const fx=Math.floor(b.x),fy=Math.floor(b.y);if((tx!==fx||ty!==fy)&&ldgOk(fx+fy*W,tx+ty*W)<=0)return false}/* a beetle can't climb a ledge */
  for(const o of beetles){if(o===b||o.dead)continue;const r=.42*((b.big||1)+(o.big||1));if(Math.hypot(x-o.x,y-o.y)<r&&Math.hypot(x-o.x,y-o.y)<Math.hypot(b.x-o.x,b.y-o.y))return false}/* one bug to a tile: never into another beetle */
  return true}
/* a step that may be blocked: the way it faces, else slide along whatever is in the way */
function bMove(b,vx,vy,dt){const r=.3*(b.big||1),ux=Math.sign(vx)*r,uy=Math.sign(vy)*r,nx=b.x+vx*dt,ny=b.y+vy*dt;
  if(bFree(b,nx+ux,ny+uy)){b.x=nx;b.y=ny;return 1}if(bFree(b,nx+ux,b.y)){b.x=nx;return .5}if(bFree(b,b.x,ny+uy)){b.y=ny;return .5}return 0}
function bTurn(b,want,rate,dt){const dh=wrapA(want-b.face);b.face=wrapA(b.face+Math.sign(dh)*Math.min(Math.abs(dh),rate*dt*(.35+.65*Math.min(1,Math.abs(dh)*1.5))));return dh}
function bLineClear(b,ux,uy,d){for(let s=.6;s<d;s+=.4)if(!bFree(b,b.x+ux*s,b.y+uy*s))return false;return true}
function beetleTick(b,dt0){b.flash-=dt0;const dt=crT(b,dt0);{const fi=fidx(b.x,b.y);if(fi>=0&&fire[fi]>0)hurtBeetle(b,3*dt)}if(b.dead)return;
  if(b.calm&&b.hp<b.calm)b.calm=0;/* hurt it and it comes for you */
  if(b.ph==null){b.ph=Math.random()*6.283;b.v=0;b.stp=0;b.pT=rnd(...RB.go);b.cd=rnd(...RB.cd)}
  const T=target(),ex=T.x-b.x,ey=T.y-b.y,d=Math.hypot(ex,ey)||.01;b.cd-=dt;
  const calm=b.calm||SANC.hid;if(SANC.hid&&b.state==='aim')b.state='walk';
  if(b.state==='walk'){let want;
    if(calm){b.wa=(b.wa??b.face)+rnd(-1,1)*dt*1.8+Math.sin(t*.7+b.ph)*dt*.5;want=b.wa}
    else{const[dx,dy]=LDG?steerH(b.x,b.y,T.x,T.y):steer(b.x,b.y,bait?fieldB:fieldP,T.x,T.y);want=Math.atan2(dy,dx)}
    b.pT-=dt;if(b.pT<=0){b.paused=!b.paused&&Math.random()<.55;b.pT=b.paused?rnd(...RB.pause):rnd(...RB.go)}
    let dh;if(b.paused){b.face=wrapA(b.face+Math.sin(t*2.6+b.ph)*dt*.7);dh=0}else dh=bTurn(b,want,RB.turn*(b.mini?1.3:1),dt);
    const near=!calm&&d<.75*(b.big||1)+.4,vmax=(b.mini?RB.miniWalk:RB.walk)*(calm?.7:1),vt=b.paused||near?0:vmax*(.72+.28*Math.sin(b.stp*1.6+b.ph))*(.3+.7*Math.max(0,Math.cos(dh)));
    b.v+=(vt-b.v)*Math.min(1,dt*RB.acc);const ok=bMove(b,Math.cos(b.face)*b.v,Math.sin(b.face)*b.v,dt);b.stp+=dt*b.v*3.2;
    if(!ok){b.v*=.4;if(calm)b.wa=b.face+Math.PI+rnd(-.8,.8)}/* a wanderer turns off a wall or a pond's edge */
    if(!calm&&b.cd<=0&&!b.paused&&d>1.6&&d<chargeN(b)-.5&&Math.abs(wrapA(Math.atan2(ey,ex)-b.face))<RB.cone&&bLineClear(b,ex/d,ey/d,d)){
      b.state='aim';b.aimT=b.mini?RB.miniAim:RB.aim;b.v=0;b.paw=0;sfx('bchirp')}}
  else if(b.state==='aim'){b.aimT-=dt;const lock=b.aimT<=RB.lock;
    if(!lock){bTurn(b,Math.atan2(ey,ex),RB.aimTurn,dt);/* rocks back onto its haunches */const back=(b.mini?.6:1)*RB.back/((b.mini?RB.miniAim:RB.aim)-RB.lock);bMove(b,-Math.cos(b.face)*back,-Math.sin(b.face)*back,dt)}
    b.paw-=dt;if(b.paw<=0){b.paw=lock?.1:.2;const bx=b.x-Math.cos(b.face)*.45*(b.big||1),by=b.y-Math.sin(b.face)*.45*(b.big||1);burst(bx,by,lock?3:2,'#5a4a3a',lock?3:2);sfx('bscrape')}/* scraping the ground: dust thrown out behind */
    if(b.aimT<=0){b.state='charge';b.dx=Math.cos(b.face);b.dy=Math.sin(b.face);b.cv=0;b.plow=0;b.cid=++chargeId;b.sx=b.x;b.sy=b.y;b.left=chargeN(b);burst(b.x-b.dx*.5,b.y-b.dy*.5,6,'#5a4a3a',4)}}
  else if(b.state==='rest'){b.restT-=dt;if(b.restT>.4)b.face=wrapA(b.face+Math.sin(t*9+b.ph)*dt*.5);else bTurn(b,Math.atan2(ey,ex),RB.turn*.6,dt);/* shakes itself off, then turns back to you */
    if(b.restT<=0){b.state='walk';b.v=0;b.cd=rnd(...RB.cd)}}
  else if(b.state==='stun'){b.stunT=(b.stunT??1.6)-dt;b.face=wrapA(b.face+Math.sin(t*14)*dt*1.5);if(b.stunT<=0){b.stunT=null;b.state='walk';b.v=0;b.cd=rnd(...RB.cd)}}
  else if(b.state==='charge'){const cmax=b.mini?MINI_V:16,gone=Math.hypot(b.x-b.sx,b.y-b.sy),skid=gone>b.left-RB.skid*(b.big||1);
    b.cv+=((skid?0:cmax)-b.cv)*Math.min(1,dt*(skid?5:10));const moved=bMove(b,b.dx*b.cv,b.dy*b.cv,dt)===1;b.stp+=dt*b.cv*1.4;
    for(const m of mites){if(!m.dead&&!m.fly&&Math.hypot(m.x-b.x,m.y-b.y)<.45+.4*(b.big||1)){if(m.kind==='pill'&&curl(m,b.dx,b.dy))continue;b.plow++;killMite(m)}}
    for(const f of foes)if(Math.hypot(f.x-b.x,f.y-b.y)<.9&&f.rammed!==b.cid){f.rammed=b.cid;hurtFoe(f,10);b.plow++}
    for(const n of nests)if(n.state!=='dead'&&n.kind==='floor'&&n.ramId!==b.cid&&Math.hypot(n.fx-b.x,n.fy-b.y)<.8){n.ramId=b.cid;hurtNest(n,15)}
    for(const c of cents){if(b.state!=='charge')break;for(let i=0;i<c.segs.length;i++){const s=c.segs[i];if(!s.hidden&&Math.hypot(s.x-b.x,s.y-b.y)<(SEGR*(c.sz||1))+.5){
      if(i===0){hurtCent(c,15,s);burst(s.x,s.y,14,'#c2563a',6)}
      else if(i===c.segs.length-1&&c.barbs){c.barbHits++;burst(s.x,s.y,10,'#e8d0a0',5);if(c.barbHits>=3)c.barbs=false}
      b.x-=b.dx*.5;b.y-=b.dy*.5;b.state='stun';b.stunT=1.6;shake=.4;break}}}
    if(b.state!=='charge')return;
    if(b.cv>4&&Math.hypot(P.x-b.x,P.y-b.y)<.8*(b.big||1))hurtPlayer(b.mini?1:b.big>1?4:3,b);/* the nest's beetle comes often, so each hit is lighter */
    if(!moved||skid&&b.cv<.7||gone>=b.left){
      if(!moved){const nx=Math.floor(b.x+b.dx*.9*(b.big||1)),ny=Math.floor(b.y+b.dy*.9*(b.big||1)),ne=isSolid(nx,ny)&&nestAtTile(nx,ny);if(ne)hurtNest(ne,20);burst(b.x+b.dx*.4,b.y+b.dy*.4,8,'#cbbba8',3);shake=Math.max(shake,.25);sfx('thud')}/* hit something: a jolt */
      b.state='rest';b.restT=b.mini?MINI_REST:REST_T;b.cv=0;b.tx=tileX(b.x);b.ty=tileY(b.y);if(b.plow>=2)best=Math.max(best,b.plow)}}
  b.tx=tileX(b.x);b.ty=tileY(b.y)}
