// ---- inside the bog's old tower (levels/tower.json, #tower): two floors, each its own walled-off room of the one map, a ladder up the
// north wall of each (src/world/ladders.js). The door at the tower's foot leads in and the notch you come in by leads back out
// (src/world/door-travel.js); the second floor's ladder comes out on the tower's top, back in the bog. The great dragonfly can't get in,
// but its tail spears in through the window slits: keep clear of them. The bog is kept as you left it while you're in here (TWKEEP).
let TWKEEP=null,TWIN={chest:null};
/* on entering: the chest on the second floor (the wading boots, unless you have them) */
/* the bog tower's chest, set down with the map (before the floor's terrain is built) */
function twInChestPut(){if(!TWM||!L1.chest)return;if(L1.chair){/* a chair to rest on (src/player/pipe.js) */const k=L1.chair[0]+L1.chair[1]*W;solid[k]=2;furn[k]=FT.CHAIR;fdir[k]=2}const[x,y]=L1.chest;for(let a=0;a<2;a++){const k=x+a+y*W;solid[k]=2;furn[k]=FT.CHEST;fdir[k]=1}}
const TWB={BACK:25/* s till a taken pair comes back */};
function twBombPut(b){drops.push({x:b.x,y:b.y,kind:'bombs',v:2,life:1e9,twb:1})}
function twBombTick(dt){for(const b of TWIN.bombs||[]){if(drops.some(d=>d.kind==='bombs'&&Math.hypot(d.x-b.x,d.y-b.y)<.6)){b.t=0;continue}b.t+=dt;if(b.t>=TWB.BACK&&Math.hypot(P.x-b.x,P.y-b.y)>4){b.t=0;twBombPut(b)}}}
/* diagonal walls: a wall tile at a room's stepped corner (floor on two sides that meet, wall on the other two) is cut corner to corner,
   half wall, half floor, so the rooms are octagons like the tower outside. 1 wall in its NW half (its face looks SE), 2 NE, 3 SW, 4 SE */
let DIAG=null;
function twDiag(){DIAG=null;if(!L1.diag)return;DIAG=new Int8Array(N);const fl=(x,y)=>L1R.some(r=>r.has(x,y)),wl=(x,y)=>!fl(x,y),lv=L1.leave&&L1.leave.rect;/* floor: inside one of the rooms; anything else counts as wall */
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=x+y*W;if(solid[k]!==1)continue;if(lv&&x>=lv[0]-1&&x<=lv[0]+lv[2]&&y>=lv[1]-1&&y<=lv[1]+lv[3])continue;
    const n=wl(x,y-1),s=wl(x,y+1),w=wl(x-1,y),e=wl(x+1,y);DIAG[k]=n&&w&&!s&&!e&&!wl(x+1,y+1)?1:n&&e&&!s&&!w&&!wl(x-1,y+1)?2:s&&w&&!n&&!e&&!wl(x+1,y-1)?3:s&&e&&!n&&!w&&!wl(x-1,y-1)?4:0}}
/* push out of a diagonal wall's solid half */
function pushDiag(o,r,x,y,d){const fx=o.x-x,fy=o.y-y;if(fx<-r||fy<-r||fx>1+r||fy>1+r)return;const S=Math.SQRT1_2,[nx,ny,c]=d===1?[S,S,1]:d===2?[-S,S,0]:d===3?[S,-S,0]:[-S,-S,-1];
  /* signed distance from the cut, positive on the open side */const dist=d===1?(fx+fy-1)*S:d===2?(fy-fx)*S:d===3?(fx-fy)*S:(1-fx-fy)*S;if(dist<r){o.x+=nx*(r-dist);o.y+=ny*(r-dist)}}
/* the wall tile drawn cut: clipped to its half (its top a triangle), and for the north corners its face sheared along the cut */
function diagBegin(d,x,yb,top){ctx.save();ctx.beginPath();if(d===1){ctx.moveTo(x,top);ctx.lineTo(x+TS,top);ctx.lineTo(x+TS,yb-TS);ctx.lineTo(x,yb)}else if(d===2){ctx.moveTo(x,top);ctx.lineTo(x+TS,top);ctx.lineTo(x+TS,yb);ctx.lineTo(x,yb-TS)}
  else if(d===3){ctx.moveTo(x,top);ctx.lineTo(x+TS,top+TS);ctx.lineTo(x+TS,yb);ctx.lineTo(x,yb)}else{ctx.moveTo(x+TS,top);ctx.lineTo(x+TS,yb);ctx.lineTo(x,yb);ctx.lineTo(x,top+TS)}ctx.closePath();ctx.clip();
  if(d===1)ctx.transform(1,-1,0,1,0,x);else if(d===2)ctx.transform(1,1,0,1,0,-(x+TS))}
function twInReset(){TWIN={chest:null,wins:[],s:null,cd:2};twDiag();if(!TWM)return;
  if(L1.chest){const[x,y]=L1.chest,ks=[x+y*W,x+1+y*W];if(BOOTS)for(const k of ks)furn[k]=FT.CHESTO;TWIN.chest={x,y,ks}}/* set down with the map (l1-build): open already if you have the boots */
  for(const[x,y]of L1.slits||[])TWIN.wins.push({x,y,dust:0});
  /* bombs lying on each floor (for the statue up top); taken, they come back a while later (twInTick) */TWIN.bombs=(L1.bombs||[]).map(([x,y])=>({x:x+.5,y:y+.5,t:0}));for(const b of TWIN.bombs)twBombPut(b);
  /* millipedes on the ground floor: in off the mud, all over it (not by the door you come in at) */if(!STUDIO&&L1.milli){const[x0,y0,w0,h0,n]=L1.milli;let k=0;for(let q=0;q<80&&k<n;q++){const x=x0+Math.random()*w0,y=y0+Math.random()*h0;const st=L1.start||[0,0];if(Math.hypot(x-st[0],y-st[1])<3.5)continue;const b=mites.length;spawnSmall('milli',x,y,null);if(mites.length>b)k++}}}
/* ---- the tail through the slits: it winds (grit and a scrape at the slit), then the barb spears in, a few tiles across the floor toward where
   you stood, holds, and draws back out. Only near you, one at a time, while the great dragonfly lives. */
const TWS={WIND:.75,STAB:.16,HOLD:.4,BACK:.45,LEN:3.6/* tiles it reaches in */,Z:.9/* tiles over the floor */,R:.55/* how close to its line hurts */,DMG:2,CD:[1.4,3],NEAR:5,AIM:.45/* rad it can turn off straight in */};
function twAlive(){const e=TWKEEP&&TWKEEP.e;return!e||e.hp>0&&e.st!=='dead'&&e.st!=='die'}
function twSlitAt(w){return[w.x+.5,w.y-.02]}
function twTailTip(s){const[sx,sy]=twSlitAt(s.w),f=s.ph==='stab'?Math.min(1,s.t/TWS.STAB):s.ph==='hold'?1:s.ph==='back'?1-Math.min(1,s.t/TWS.BACK):0;return[sx+Math.sin(s.a)*TWS.LEN*f,sy+Math.cos(s.a)*TWS.LEN*f,f]}
function twInTick(dt){if(!TWM||state!=='play'||DTR.on)return;twBombTick(dt);for(const w of TWIN.wins)w.dust=Math.max(0,w.dust-dt);const s=TWIN.s;
  if(!s){if(!twAlive()||P.lad||P.hp<=0)return;TWIN.cd-=dt;if(TWIN.cd>0)return;let best=null,bd=TWS.NEAR;for(const w of TWIN.wins){const[sx,sy]=twSlitAt(w),d=Math.hypot(P.x-sx,P.y-sy);if(d<bd&&P.y>sy&&P.y-sy<TWS.LEN+2.5){bd=d;best=w}}
    if(!best){TWIN.cd=.5;return}TWIN.s={w:best,ph:'wind',t:0,a:0,hit:0};best.dust=TWS.WIND;sfx('crack');return}
  s.t+=dt;const[sx,sy]=twSlitAt(s.w);
  if(s.ph==='wind'){if(Math.random()<dt*14)parts.push({x:sx+rnd(-.3,.3),y:sy+.1,vx:rnd(-.4,.4),vy:rnd(.2,.8),life:.5,c:'#3c4170',s:.05});s.a=clamp(Math.atan2(P.x-sx,P.y-sy),-TWS.AIM,TWS.AIM)/* locks on as it goes in */;if(s.t>=TWS.WIND){s.ph='stab';s.t=0;sfx('whoosh')}return}
  if(s.ph==='stab'||s.ph==='hold'){const[tx,ty]=twTailTip(s);if(!s.hit){const vx=tx-sx,vy=ty-sy,L2=vx*vx+vy*vy||1,q=clamp(((P.x-sx)*vx+(P.y-sy)*vy)/L2,0,1);if(Math.hypot(P.x-sx-vx*q,P.y-sy-vy*q)<TWS.R){s.hit=1;hurtPlayer(TWS.DMG,{x:sx,y:sy});const l=Math.hypot(vx,vy)||1;P.vx+=vx/l*6;P.vy+=vy/l*6;burst(P.x,P.y,8,'#8a1010',2)}}
    if(s.ph==='stab'&&s.t>=TWS.STAB){s.ph='hold';s.t=0;sfx('thud');shake=Math.max(shake,.15);burst(tx,ty,6,'#3c4170',2)}else if(s.ph==='hold'&&s.t>=TWS.HOLD){s.ph='back';s.t=0}return}
  if(s.ph==='back'&&s.t>=TWS.BACK){TWIN.s=null;TWIN.cd=rnd(TWS.CD[0],TWS.CD[1])}}
/* the slits: a tall narrow dark opening up the north wall's face, a lip of light stone round it; and the tail when it's in */
function twInQueue(vis){if(!TWM)return;for(const w of TWIN.wins)if(vis(w.x+.5,w.y-1,4))draw.dq.push([depthRow(w.x+.5,w.y+.02),()=>twSlitDraw(w),w.x+.5,w.y]);
  const s=TWIN.s;if(s&&s.ph!=='wind'){const[tx,ty]=twTailTip(s);draw.dq.push([Math.max(depthRow(tx,ty+.1),s.w.y+.05),()=>twTailDraw(s),tx,ty])}}
/* a window in the north wall: a tall narrow loop with an arched head, cut low enough that the tail comes in through it at the height of
   your chest and down at you. Through it the night and the bog's mud under it; grit and a shape moving in it when the tail's coming */
const TWW={W:20,TOP:50,BOT:10/* art px over the floor line */};
function twSlitDraw(w){const u=Math.max(1,Math.round(TS/16)),cx=Math.round(X(w.x+.5)/u)*u,fy=Math.round(Y(w.y)/u)*u,wh=(wallH&&wallH[w.x+(w.y-1)*W])||3,
    top=Math.min(TWW.TOP,Math.round(wh*16)-6),hw=TWW.W/2,R=(x,y,ww,h,c)=>{ctx.fillStyle=c;ctx.fillRect(cx+x*u,fy-y*u,ww*u,h*u)},sh=w.dust>0&&Math.floor(w.dust*20)%2,
    open=y=>{/* half width of the opening at height y (an arch at the top) */const r=hw,c=top-r;return y<=c?r:Math.max(0,Math.round(Math.sqrt(Math.max(0,r*r-(y-c)*(y-c)))))};
  for(let y=TWW.BOT-2;y<=top+2;y++){const o=Math.max(open(Math.min(y,top))+2,y>top?open(top-(y-top))+2:0);if(y>top+1&&o<3)continue;R(-o,y,2*o,1,'#08070a')}/* black round the frame */
  for(let y=TWW.BOT-1;y<=top+1;y++){const o=open(Math.min(y,top))+1;R(-o,y,2*o,1,MU(y<TWW.BOT+1?'#5a6aa0':'#3a4466'))}/* the dressed stone of the frame, the sill catching the light */
  for(let y=TWW.BOT;y<top;y++){const o=open(y);if(!o)continue;for(let x=-o;x<o;x++){const ground=y<TWW.BOT+9,c=ground?((x+y)&1?'#0b120c':'#16241a')/* the bog under the night, far off */:y<TWW.BOT+10?'#1a2a22':((x*7+y*13)%23===0?'#2c3a5a':'#05060c');R(x,y,1,1,c)}}
  for(let y=TWW.BOT;y<top;y++){const o=open(y);if(o)R(-o,y,1,1,'#010103')}/* its inner edge in shadow */
  if(sh){const yy=TWW.BOT+12+(Math.floor(w.dust*30)%Math.max(1,top-TWW.BOT-20));R(-hw+1,yy,TWW.W-2,4,MU('#2c3a6a'));R(-hw+2,yy+1,TWW.W-4,1,MU('#5a6aa0'))}/* something big moving past it */
  if(w.dust>0)for(let q=0;q<3;q++){const gx=Math.round((Math.random()-.5)*TWW.W),gy=TWW.BOT-1-Math.floor(Math.random()*3);R(gx,gy,1,1,MU('#3a4466'))}}
function twTailDraw(s){const u=Math.max(1,Math.round(TS/16)),[sx,sy]=twSlitAt(s.w),[tx,ty,f]=twTailTip(s),B=DFB_RAMP.b,C=DFB_RAMP.c,h0=(TWW.TOP+TWW.BOT)/2,
    px=v=>Math.round(v/u)*u,x0=X(sx),y0=Y(sy)-h0*u,x1=X(tx),y1=Y(ty)-4*u,L=Math.hypot(x1-x0,y1-y0)/u,n=Math.max(2,Math.ceil(L/1.5)),
    at=q=>[px(x0+(x1-x0)*q),px(y0+(y1-y0)*q-Math.sin(q*Math.PI)*4*u)]/* a little sag in it */,rad=q=>5.5-q*2.3,
    D=(x,y,r,c)=>{ctx.fillStyle=c;const R=Math.round(r);for(let dy=-R;dy<=R;dy++){const w=Math.round(Math.sqrt(Math.max(0,r*r-dy*dy)));if(w)ctx.fillRect(x-w*u,y+dy*u,2*w*u,u)}};
  /* the boss's own tail, as on the wing: a round ringed tube, blue and its darker blue in turn, tapering to the barb. All the outline first
     (so the rings join into one tube), then the body; each ring's back edge a dark groove, its top catching the light */
  for(let i=0;i<=n;i++){const q=i/n,[x,y]=at(q);D(x,y,rad(q)+1,'#08070a')}
  for(let i=0;i<=n;i++){const q=i/n,[x,y]=at(q),r=rad(q),d=q*L,ring=Math.floor(d/8),R0=ring%2?C:B,groove=d%8<1.6;D(x,y,r,MU(groove?R0[0]:R0[1]));if(!groove){D(x,y-Math.round(r*.2)*u,r*.8,MU(R0[2]));D(x,y-Math.round(r*.5)*u,r*.35,MU(R0[3]))}}
  /* the barb at its tip: a hooked dark spike, as on the wing (two hooks back off it), going on the way the tail points */
  const[ex,ey]=at(1),[qx,qy]=at(Math.max(0,1-3/n)),a=Math.atan2(ey-qy,ex-qx),dx=Math.cos(a),dy=Math.sin(a);
  for(let k=0;k<=12;k++){const r=Math.max(.6,3.6-k*.26);D(px(ex+dx*k*u),px(ey+dy*k*u),r+1,'#08070a')}
  for(const sd of[-1,1])for(let k=0;k<=5;k++){const hx=ex+dx*(3-k*.6)*u-dy*sd*(3+k)*u,hy=ey+dy*(3-k*.6)*u+dx*sd*(3+k)*u;D(px(hx),px(hy),1.6-k*.15,'#08070a')}/* the hooks, swept back */
  for(let k=0;k<=12;k++){const r=Math.max(.5,2.6-k*.2);D(px(ex+dx*k*u),px(ey+dy*k*u),r,MU(DFB_RAMP.m[1]))}
  ctx.fillStyle=MU(DFB_RAMP.o[2]);for(let k=2;k<11;k++)ctx.fillRect(px(ex+dx*k*u-dy*u),px(ey+dy*k*u-u),u,u)/* a bone-pale edge down it */}
/* Action: open the chest */
function twInAct(){const c=TWIN.chest;if(!TWM||!c||P.plank||furn[c.ks[0]]!==FT.CHEST)return null;if(Math.abs(P.x-(c.x+1))>1.4||P.y<c.y+.6||P.y>c.y+2.2)return null;
  return{k:'chest',go:twInChest,x:c.x+1,y:c.y-.5}}
function twInChest(){const c=TWIN.chest;if(!c)return;for(const k of c.ks)furn[k]=FT.CHESTO;BOOTS=1;P.sink=0;sfx('crack');shake=Math.max(shake,.12);burst(c.x+1,c.y+.8,10,'#5a4030',2);showBanner('WADING BOOTS','the mud no longer takes you')}
/* a ladder that climbs out of the map (ladders.js): the second floor's comes out on the tower's top */
function ladOut(L){ladFade(0);if(L.out==='bog')towerOutTop();else dtrJump(L.out)}
/* what the bog keeps while you're inside: the planks as laid, the statue, the great dragonfly's life */
/* the bog's slow bakes (its pools and the canopy over it), kept when you go into the tower: the bog is the same layout for the seed, so on the
   way back out they're picked up again instead of being made over (the climb out took seconds) */
let BOGBAKE=null;function bogBakeKey(){return mapSeed+'|'+W+'|'+H}
function bogBakeGet(k){return gard&&gard.crag&&BOGBAKE&&BOGBAKE.key===bogBakeKey()?BOGBAKE[k]:null}
function towerSave(){const T=bogTowers[0];if(!T||!gard)return null;BOGBAKE={key:bogBakeKey(),pl:gard.pl,cnv:gard.cnv};const e=dfbs[0];return{lp:gard.lp,pile:gard.lpPile,statue:T.statue,sh:T.sh,turt:window.TURTFORCE?1:0,e:e&&{hp:e.hp,st:e.st,x:e.x,y:e.y,awake:e.awake,called:e.called||0}}}
function towerRestore(K){const T=bogTowers[0];if(!K||!T||!gard)return;if(K.lp)gard.lp=K.lp;if(K.pile)gard.lpPile=K.pile;T.statue=K.statue;T.sh=K.sh;const e=dfbs[0];
  if(e&&K.e){e.hp=K.e.hp;e.awake=K.e.awake;e.called=K.e.called||0;if(K.e.st==='dead'||K.e.st==='die'||e.hp<=0){e.st='dead';e.k=99/* sunk already */;e.x=K.e.x;e.y=K.e.y;e.z=0}else if(!T.statue&&e.st==='statue')dfbTakeOff(e)}}
/* out on the top: up through the hatch in its roof */
function towerOutTop(){dtrJump('bog',()=>{const T=bogTowers[0];if(!T)return;towerLv(T,2);const[hx,hy]=towerHatch(T);P.x=hx-1.3;P.y=hy-.4;/* stepped off the hatch */P.vx=P.vy=0},6)}
/* and back down the hatch: onto the second floor at the foot of its ladder */
function towerInFromTop(){dtrJump('tower',()=>{const L=LADS.find(q=>q.out);if(L){P.x=L.cx;P.y=L.y+.9}},2)}
