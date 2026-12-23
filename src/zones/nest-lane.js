// THE NEST'S LANE: a nest stands against the north wall of its room and everything it sends comes out of its mouth and down the room at you,
// like a shoot 'em up. No shape forms round you and nothing climbs out of the floor: threats come from the north, you dodge through the gaps,
// push up between waves and burn the nest. Whatever gets past you runs on and is gone at the bottom (laneLeave, lanePast); it never turns back.
//   nestSpotN  where a nest stands in a room: the clear stretch of north wall nearest its middle      nestKeep  the floor kept clear before it
//   nestLane   the strip the shapes use now: LANE.W wide each way (a screen), leaning toward you, and the row they form up on (y0)
//   shapes     bugs run from the mouth to their places on y0, hold a beat (F.t0), then come down:
//     row (two gaps), march (rows, the gap winding), vee, slant, checker, shields (helm bugs, wide gaps), clump   F.type 'row'
//     fan (a burst with a gap that turns), spray (a stream swung side to side: A.emit)                            'ray'
//     snake (a single file weaving down)  pincer (two files down the sides, then in across the room)  wiper (an arm swung under the nest)
//     dive (perch on the row, then dash at you)  pour (the loose swarm, running down)
// Speeds are tiles a second, before the wave's own quickening (NEST_SPD).
const LANE={W:9.5/* half the lane: about a screen */,back:8.5/* shapes form up this far north of you, or at the nest if you're closer */,lean:.7/* how far the lane follows you sideways */,
  mouth:2.3/* half the nest's mouth */,run:9/* the run from the mouth to their places */,v:2.5/* the march down */,gap:1.15/* half a gap */,sp:.75/* between the bugs of a row */,form:.9/* s to form up */,past:9/* tiles below you where they're gone */,
  fan:1.2/* how far a fan opens each way, radians off south */,pour:[3.2,4.6],trickle:4/* loose bugs a second between the shapes */,side:1.4/* s beside the nest before the wall gives */};
const nestTop=n=>n.ty+1.6;/* the first open floor before the heap */
function nestLane(n){const[rx,ry,rw,rh]=zoneRect(n),hw=Math.min(LANE.W,rw/2-.6),top=nestTop(n),bot=ry+rh-.35;
  return{hw,cx:clamp(n.fx+(P.x-n.fx)*LANE.lean,rx+.6+hw,rx+rw-.6-hw),top,bot,y0:clamp(P.y-LANE.back,top+.6,bot-6)}}
/* the clear stretch of a room's north wall nearest its middle, wide enough for the heap (no door, hearth or raised floor), or null */
function nestSpotN(r){const[rx,ry,rw]=r.rects[0],mid=rx+Math.floor(rw/2),ok=x=>{for(let a=-4;a<=4;a++){const k=x+a+(ry-1)*W;if(x+a<rx||x+a>=rx+rw||!isWall(x+a,ry-1)||solid[k]===6)return false;for(let b=0;b<6;b++)if(isWall(x+a,ry+b)||lvl[k+(b+1)*W]||stair[k+(b+1)*W])return false}return true};
  for(let d=0;d<rw/2;d++)for(const x of[mid-d,mid+d])if(ok(x))return{x,y:ry+2};return null}
/* the floor kept clear for the fight: the lane, from the wall down to a couple of rows short of the south wall */
const nestKeep=(r,s)=>{const[,ry,rw,rh]=r.rects[0];return{id:r.id,x:s.x,y:s.y,hw:Math.min(LANE.W,rw/2-3),y1:ry+rh-3}},
  nestKeeps=(q,x,y,m=0)=>Math.abs(x-q.x)<=q.hw+m&&y>=q.y-2&&y<=q.y1+m;

// ---- sending bugs out
/* a bug at the nest's mouth, toward x; it is in the shape F, or loose */
function mouthBug(n,kind,F,x){const mx=n.fx+(x==null?rnd(-LANE.mouth,LANE.mouth):clamp((x-n.fx)*.35,-LANE.mouth,LANE.mouth)),y=nestTop(n);if(F)return formBug(n,kind,F,mx,y);
  const b=mites.length;spawnSmall(kind,mx,y,n);const m=mites[b];if(m){m.x=mx;m.y=y}return m}
/* one to come out dl seconds from now */
function laneSend(n,dl,fn){if(dl<=0)fn();else n.arc.due.push({at:t+dl,fn})}
function laneTick(n,A,dt){if(A.done){A.due.length=A.emit.length=0;return}
  if(A.due.length){const go=A.due.filter(q=>q.at<=t);if(go.length){A.due=A.due.filter(q=>q.at>t);for(const q of go)q.fn()}}
  for(const e of A.emit){e.acc+=dt;while(e.acc>=e.every&&e.left>0){e.acc-=e.every;e.left--;for(let k=0;k<e.arms;k++)rayBug(n,1.571+LANE.fan*Math.sin(e.w*(t-e.t0)+k*6.283/e.arms),e.v,'slick')}}
  A.emit=A.emit.filter(e=>e.left>0)}
const laneV=n=>LANE.v*nestK(n,NEST_SPD);
/* two gaps in a row: one within your reach, one anywhere */
function laneGaps(L,two=1){const lim=L.hw-1.3,g=[clamp(P.x-L.cx+rnd(-4,4),-lim,lim)];if(two)g.push(rnd(-lim,lim));return g}
/* a row of the lane: S = [[x off the lane's middle, tiles ahead of the row], ...] */
function rowBugs(n,L,S,o={}){const F=Object.assign({type:'row',cx:L.cx,y0:L.y0,bot:L.bot,v:laneV(n),t0:t+LANE.form,hold:0,loose:0},o);for(const[fo,fd]of S){const m=mouthBug(n,'milli',F,F.cx+fo);if(m){m.fo=fo;m.fd=fd||0}}return F}
function rowSlots(L,sp,gaps,g=LANE.gap){const S=[];for(let o=-L.hw+.2;o<=L.hw-.2;o+=sp)if(!gaps.some(q=>Math.abs(o-q)<g))S.push(o);return S}
const mouthPuff=n=>{rings.push({x:n.fx,y:nestTop(n)-.4,r:.2,life:.4,c:'255,90,74'});burst(n.fx,nestTop(n),6,'#5a4532',3)};

// ---- the shapes
function formRow(n,k){const L=nestLane(n);rowBugs(n,L,rowSlots(L,LANE.sp/Math.min(1.15,k),laneGaps(L)).map(o=>[o,0]));mouthPuff(n);sfx('skit')}
/* rows one after another; the gap winds from one to the next, never further than you can walk */
function formMarch(n,k,rows){const L=nestLane(n),v=laneV(n),lim=L.hw-1.3;let g=laneGaps(L,0)[0];for(let q=0;q<rows;q++){const gq=g;laneSend(n,q*3/v,()=>rowBugs(n,L,rowSlots(L,LANE.sp,[gq],LANE.gap*1.15).map(o=>[o,0])));g=clamp(g+rnd(1.6,3)*(Math.random()<.5?-1:1),-lim,lim)}sfx('rumble')}
/* a wedge, point first, aimed where you stand */
function formVee(n,k){const L=nestLane(n),c=clamp(P.x-L.cx,-L.hw+5,L.hw-5),S=[];for(let q=0;q<=7;q++)for(const s of q?[-1,1]:[1])S.push([c+s*q*.7,3.2-q*.5]);rowBugs(n,L,S,{v:laneV(n)*1.25});mouthPuff(n);sfx('skit')}
/* a slanting row: one end comes first, with a gap to slip through */
function formSlant(n,k,dir){const L=nestLane(n);rowBugs(n,L,rowSlots(L,LANE.sp,laneGaps(L)).map(o=>[o,(1+dir*o/L.hw)*2]));sfx('skit')}
/* staggered rows with a clear step between every bug: weave down through it */
function formChecker(n,k,rows){const L=nestLane(n),v=laneV(n)*.9,sp=2.3;for(let q=0;q<rows;q++)laneSend(n,q*2.3/v,()=>{const S=[];for(let o=-L.hw+.3+(q%2)*sp/2;o<=L.hw-.3;o+=sp)S.push([o,0]);rowBugs(n,L,S,{v})});sfx('skit')}
/* a wall of helm bugs, helms to the front: flame glances off, so go round by the gaps and burn their backs as they pass */
function formShields(n){const L=nestLane(n);rowBugs(n,L,rowSlots(L,1.25,laneGaps(L),1.7).map(o=>[o,0]),{kind:'helm',v:laneV(n)*.75});sfx('rumble')}
/* three loose knots that wander as they come */
function formClump(n,k){const L=nestLane(n),N=Math.round(7*k);[-.6,.6,0].forEach((c,q)=>laneSend(n,q*.7,()=>{const S=[];for(let i=0;i<N;i++){const a=rnd(0,6.283),r=rnd(.3,1.3);S.push([c*L.hw+Math.cos(a)*r,Math.sin(a)*r+1.3])}rowBugs(n,L,S,{loose:1})}));sfx('skit')}
function rayBug(n,a,v,kind){const x=n.fx+Math.cos(a)*.8,y=n.ty+.8+Math.sin(a)*.8,F={type:'ray',cx:n.fx,cy:n.ty+.8,a,v,t0:t,hold:0};return formBug(n,kind,F,x,y)}
/* a burst out of the mouth, one gap in it; each burst turns the gap on */
function formFan(n,k,A){A.gapA+=1.1;const v=(3+.3*A.z)*nestK(n,NEST_SPD),N=Math.round(18*Math.min(1.4,k)*nestK(n,NEST_CNT)),g=Math.sin(A.gapA)*LANE.fan*.8;for(let i=0;i<N;i++){const o=(i/(N-1)-.5)*2*LANE.fan;if(Math.abs(o-g)>.24)rayBug(n,1.571+o,v,'milli')}mouthPuff(n)}
function arcSpray(n,arms,w,dur,every){n.arc.emit.push({arms,w,t0:t,acc:0,left:Math.round(dur/every),every,v:3.4*nestK(n,NEST_SPD)})}
/* a single file weaving down the lane; mites, spaced so each reads on its own */
function formSnake(n,k,dir){const L=nestLane(n),v=laneV(n)*1.25,F={type:'snake',kind:'slick',cx:L.cx,x0:n.fx,top:L.top,bot:L.bot,amp:Math.min(6,L.hw-1),dir,v,t0:t,hold:0},N=Math.round(12*Math.min(1.5,k));
  for(let i=0;i<N;i++)laneSend(n,i*.42/v,()=>{const m=mouthBug(n,'slick',F,n.fx);if(m)m.fb=t});sfx('skit')}
const snakeAt=(F,s)=>{const k=Math.min(1,s/4),x=F.x0+(F.cx-F.x0)*k+F.dir*F.amp*k*Math.sin(s*.62);return[x,F.top+s]};
/* two files run down the sides, hold a beat level with you, then come in across the room; the same gap in both to stand in */
function formPincer(n,k,per){const L=nestLane(n),cy=clamp(P.y,L.top+4.5,L.bot-4.2),F={type:'pincer',cx:L.cx,hw:L.hw-.2,top:L.top,v:laneV(n),tin:t+Math.max(2.4,(cy-L.top+L.hw)/LANE.run+per*2),t0:t,hold:0},g=rnd(-2.6,2.6);
  for(const sd of[-1,1])for(let o=-4.2;o<=4;o+=LANE.sp){if(Math.abs(o-g)<LANE.gap*1.1)continue;const m=mouthBug(n,'milli',F,L.cx+sd*L.hw);if(m){m.side=sd;m.fy=cy+o}}mouthPuff(n);sfx('skit')}
/* an arm hanging from the nest swings once across the room under it, one gap in it; then it breaks and pours down */
function formWiper(n,k,per,dir){const L=nestLane(n),len=Math.min(11,L.bot-L.top),w=.55*nestK(n,NEST_SPD),F={type:'wiper',kind:'slick',cx:n.fx,cy:n.ty+.8,dir,w,t0:t+per*2,dur:2.6/w,hold:0},g=clamp(Math.hypot(P.x-n.fx,P.y-F.cy)+rnd(-2,2),2.6,len-1.4);
  for(let r=1.1;r<=len;r+=.8){if(Math.abs(r-g)<LANE.gap)continue;const m=mouthBug(n,'slick',F,n.fx-dir*r);if(m)m.fr=r}sfx('rumble')}
/* a pair take a perch on the row, crouch a beat, then dash at where you stand */
function formDive(n,cnt,per){const L=nestLane(n);for(let q=0;q<cnt;q++){const x=clamp(P.x+rnd(2,6)*(q%2?-1:1),L.cx-L.hw,L.cx+L.hw),F={type:'dive',sx:x,sy:L.y0,v:11*nestK(n,NEST_SPD),t0:t+.5+per,hold:0};mouthBug(n,'big',F,x)}}
/* the loose swarm: out of the mouth and down, spreading over the lane, leaning toward you as it comes; it can't turn back */
function pourBug(n,kind){const L=nestLane(n),x=L.cx+rnd(-L.hw,L.hw),m=mouthBug(n,kind,{type:'pour',v:rnd(...LANE.pour)*nestK(n,NEST_SPD),t0:t,hold:0},x);if(m)m.px=x;return m}
function lanePour(m){m.form={type:'pour',v:rnd(...LANE.pour)*nestK(m.nest,NEST_SPD),t0:t,hold:0};m.px=m.x+rnd(-1,1)}

// ---- moving them
function laneLeave(m){burrow(m);return true}
/* a loose bug of a woken nest (a guard, a ram or helm bug) that you've got past: it runs on down the room with the rest */
function lanePast(m){const n=m.nest;if(!n||n.state!=='active'||!NESTB(n)||m.fly||m.rs==='dash'||m.rs==='wind'||m.y<P.y+1.4)return false;lanePour(m);return true}
function formStep(m,dt){const F=m.form,n=m.nest,tau=t-F.t0;let tx=m.x,ty=m.y,cap=LANE.run*nestK(n,NEST_SPD),face=null;
  if(F.type==='regroup'){/* backing off, then down into the floor */if(t>=m.rgEnd){burrow(m);return true}const v=2.6*dt;tx=m.x+Math.cos(m.rgA)*v;ty=m.y+Math.sin(m.rgA)*v;if(!inRoom(n,tx,ty)||isSolid(Math.floor(tx),Math.floor(ty))){m.rgA+=Math.PI*.5;tx=m.x;ty=m.y}}
  else if(F.type==='row'){const w=F.loose*Math.sin(t*2.6+m.ph)*.5,d=F.loose*Math.cos(t*2.1+m.ph)*.4;tx=F.cx+m.fo+w;ty=F.y0+m.fd+d+F.v*Math.max(0,tau);if(F.kind==='helm')face=1.571}
  else if(F.type==='ray'){const r=.8+F.v*tau;tx=F.cx+Math.cos(F.a)*r;ty=F.cy+Math.sin(F.a)*r}
  else if(F.type==='snake')[tx,ty]=snakeAt(F,F.v*(t-m.fb));
  else if(F.type==='pincer'){/* out to the side, down it, then in and across */const sx=F.cx+m.side*F.hw;if(t<F.tin){if(Math.abs(m.x-sx)>.5&&m.y<F.top+2){tx=sx;ty=F.top+1}else{tx=sx;ty=m.fy}}else{tx=sx-m.side*F.v*(t-F.tin);ty=m.fy;if(Math.abs(tx-F.cx)>F.hw+.1)return laneLeave(m)}}
  else if(F.type==='wiper'){const k=Math.max(0,tau)/F.dur;if(k>=1){lanePour(m);return true}const a=1.571+F.dir*(1.3-2.6*k);tx=F.cx+Math.cos(a)*m.fr;ty=F.cy+Math.sin(a)*m.fr}
  else if(F.type==='dive'){if(tau<0){tx=F.sx;ty=F.sy;if(Math.hypot(tx-m.x,ty-m.y)<.2){tx=m.x+Math.sin(t*40)*.01;face=Math.atan2(P.y-m.y,P.x-m.x)}}else{if(F.ux==null){const ex=P.x-m.x,ey=P.y-m.y,e=Math.hypot(ex,ey)||1;F.ux=ex/e;F.uy=ey/e;F.sx=m.x;F.sy=m.y}tx=F.sx+F.ux*tau*F.v;ty=F.sy+F.uy*tau*F.v;cap=14*nestK(n,NEST_SPD);if(tau*F.v>17)return laneLeave(m)}}
  else if(F.type==='pour'){if(m.y<P.y-1)m.px+=clamp(P.x-m.px,-1,1)*.9*dt;tx=m.x+clamp(m.px+Math.sin(t*2.4+m.ph)*.5-m.x,-1,1)*F.v*.9*dt;ty=m.y+F.v*dt}
  if(F.type!=='regroup'&&(m.y>P.y+LANE.past||!inRoom(n,tx,ty)))return laneLeave(m);
  const ex=tx-m.x,ey=ty-m.y,e=Math.hypot(ex,ey),mv=Math.min(e,cap*dt),v=mv/Math.max(dt,1e-3);if(e>.001){m.x+=ex/e*mv;m.y+=ey/e*mv;m.h=Math.atan2(ey,ex)}if(face!=null)m.h=face;trailStep(m);m.vx=ex/Math.max(dt,1e-3);m.vy=ey/Math.max(dt,1e-3);m.spd=v;m.step+=mv*12;
  {const fi=fidx(m.x,m.y);if(fi>=0&&fire[fi]>0){killMite(m);return true}}
  if(F.type!=='regroup'&&Math.hypot(P.x-m.x,P.y-m.y)<m.r+.3&&P.inv<=0&&introT<=0){hurtPlayer(1,m);burst(m.x,m.y,5,'#3a3028',2);m.dead=true}
  return true}
