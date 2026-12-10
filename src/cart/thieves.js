// nearest crack that's still open (thieves stash there); with every wing cleared, the great hall's
function thiefNest(x,y){let b=null,bd=1e9;for(const n of nests)if(n.state!=='dead'&&!n.bossOnly){const d=Math.hypot(n.fx-x,n.fy-y);if(d<bd){bd=d;b=n}}return b||nests.find(n=>n.bossOnly&&n.state!=='dead')||null}
// BFS distance fields toward a point (cached per target tile): thieves walk them
const TF={};function tField(x,y,walk){const k0=Math.floor(x)+Math.floor(y)*W,k=walk?-1-k0:k0;if(TF[k]&&TF[k].t>t-20)return TF[k].f;const f=new Int32Array(N).fill(1e9),q=new Int32Array(N);let h=0,tl=0;f[k0]=0;q[tl++]=k0;// walk: only where you can walk (thieves also slip under furniture and through cracks)
  while(h<tl){const j=q[h++],jx=j%W,jy=(j/W)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=jx+a,ny=jy+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const nk=nx+ny*W;if(f[nk]<1e9||(isSolid(nx,ny)&&(walk||solid[nk]!==2&&solid[nk]!==5))||walk&&lvl&&!(canStep(j,nk)&&canStep(nk,j)))continue;f[nk]=f[j]+1;q[tl++]=nk}}
  for(const kk in TF)if(TF[kk].t<t-20)delete TF[kk];TF[k]={f,t};return f}
function tStep(m,f,sp,dt){const tx=Math.floor(m.x),ty=Math.floor(m.y),k=tx+ty*W;let bx=0,by=0,bd=f[k];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const nk=k+a+b*W;if(nk<0||nk>=N)continue;if(f[nk]<bd&&(a===0||b===0||(f[k+a]<1e9&&f[k+b*W]<1e9))){bd=f[nk];bx=a;by=b}}
  let gx=tx+.5+bx-m.x,gy=ty+.5+by-m.y;const l=Math.hypot(gx,gy)||1;m.vx=gx/l*sp;m.vy=gy/l*sp;m.x+=m.vx*dt;m.y+=m.vy*dt;m.h=Math.atan2(m.vy,m.vx);m.spd=sp;m.step=(m.step||0)+dt*sp*12;return f[k]}
function thiefTick(m,dt){const T=m.thief,c=CART;
  if(T.phase==='go'){if(!c||c.state!=='ok'){T.phase='drag'}else{const f=tField(c.x,c.y);if(m.pin>0)m.pin-=dt;/* the hawk is on it */else tStep(m,f,m.fly?2.6:2.2,dt);
    if(cartDist(m.x,m.y)<.5&&!(UP.cart&&(T.pr=(T.pr||0)+dt)<CART_PRY&&(Math.random()<dt*3&&theftSound(m,'drag'),1))){T.pr=0;const k=c.bank.c>=c.bank.s?'c':'s',n=Math.min(CART_STACK,c.bank[k]);if(n<=0){T.phase='gnaw';T.gt=CART_GNAW;c.alarmT=3;c.hitT=t;theftSound(m,'take');txt(c.x,c.y-1.4,'BUGS ARE TEARING AT THE CART','#ff7aa8',18)}else{c.bank[k]-=n;c.stolen+=n;c.alarmT=3;T.kind=k==='c'?'chitin':'salvage';T.n=n;T.phase='drag';c.hitT=t;theftSound(m,'take');txt(c.x,c.y-1.4,`BUGS STOLE ${n} ${T.kind==='chitin'?'BUG PARTS':'SALVAGE'} FROM THE CART`,'#ff7aa8',18)}}}}
  else if(T.phase==='gnaw'){/* nothing to carry off: it pulls at the cart's fittings for a while, then goes; enough of them and the cart comes apart */
    if(!c||c.state!=='ok'){T.phase='drag'}else if(m.pin>0)m.pin-=dt;else{T.gt-=dt;m.x+=rnd(-.02,.02);m.y+=rnd(-.02,.02);if(Math.random()<dt*3)theftSound(m,'drag');if(T.gt<=0){c.wear=(c.wear||0)+1;c.alarmT=3;c.hitT=t;T.phase='drag';theftSound(m,'take');txt(c.x,c.y-1.4,`THE CART IS COMING APART (${c.wear}/${CART_WEAR()})`,'#ff7aa8',18)}}}
  else{const ne=T.nest&&T.nest.state!=='dead'?T.nest:(T.nest=thiefNest(m.x,m.y));if(!ne){m.dead=true;return true}const f=tField(ne.fx,ne.fy);const d=tStep(m,f,T.n?1.35:2.2,dt);
    if(T.n&&Math.random()<dt*2.5)theftSound(m,'drag');
    if(d<=1||Math.hypot(m.x-ne.fx,m.y-ne.fy)<1){if(T.n){ne.stash=ne.stash||{c:0,s:0};ne.stash[T.kind==='chitin'?'c':'s']+=T.n;T.n=0}m.dead=true}}
  return true}
// you hear it: skittering, and goods clattering over stone, from the cart's side
function theftSound(m,what){const pan=clamp((m.x-P.x)/12,-1,1),d=Math.hypot(m.x-P.x,m.y-P.y),v=Math.max(.04,.16-d*.004);if(what==='take'){sfx.v=Math.max(.25,1-d/40);sfx('thud');sfx.v=1;skitter(v*1.5,pan)}else skitter(v,pan)}
const THIEVES=0;/* thieves are off for now (design bible: Supply cart) */
function spawnThief(){const c=CART,moth=cartHearth();let sx=-1,sy=-1;{const cand=[],any=[],cx=Math.floor(c.x),cy=Math.floor(c.y);for(let y=cy-12;y<=cy+12;y++)for(let x=cx-12;x<=cx+12;x++){const d=Math.hypot(x-cx,y-cy);if(d<3.5||d>12||isSolid(x,y)||(lvl&&lvl[x+y*W])||!terrLive(x,y))continue;if(isWall(x,y-1)||isWall(x-1,y)||isWall(x+1,y)||isWall(x,y+1))cand.push([x,y]);else if(d<9)any.push([x,y])}
    const L=moth?any.concat(cand):cand.length?cand:any;if(!L.length)return;const p=L[Math.floor(Math.random()*L.length)];sx=p[0]+.5;sy=p[1]+.5}
  spawnSmall(moth?'moth':'slick',sx,sy,null);const m=mites[mites.length-1];if(!m||Math.abs(m.x-sx)>.5)return;m.thief={phase:'go',kind:null,n:0,nest:null};if(moth){m.fly=true;m.kind='moth'}m.r=.24;m.hp=2;c.thieves++;skitter(.08,clamp((sx-P.x)/12,-1,1))}
function theftTick(dt){const c=CART;if(!c||c.studio)return;
  if(c.state!=='ok'){rebuildTick(dt);return}
  if(cartAttended()){c.unatt=0;c.stolen=0;c.wear=0;c.bank0=bankN();c.warned=false;return}
  if(!c.unatt){c.bank0=bankN();c.stolen=0}c.unatt+=dt*(c.dng??1);const T1=CART_T1(),T2=UP.cart?200:100,fr=UP.cart?.7:.5;
  if(THIEVES&&c.unatt>T1){c.thiefT-=dt;const live=mites.filter(m=>m.thief&&!m.dead&&(m.thief.phase==='go'||m.thief.phase==='gnaw')).length;if(c.thiefT<=0&&live<3&&c.dng>0){c.thiefT=rnd(4,7)/Math.max(1,Math.sqrt(c.dng));spawnThief()}}
  /* busting is off for now (rebuilding was a chore): the thieves only steal, and the hawk warns. Was: if(c.unatt>T2||c.bank0>0&&c.stolen>=c.bank0*fr||(c.wear||0)>=CART_WEAR())cartBust() */}
// busted: the swarm takes the lot and tears the cart apart; its wheels and frame end up in nearby rooms
function cartBust(nest,quiet){const c=CART;if(c.state!=='ok')return;c.alarmT=2.5;for(let q=0;q<6;q++)parts.push({x:c.x+rnd(-.2,.2),y:c.y-1.3,vx:rnd(-3,3),vy:rnd(-3,-1),life:rnd(.4,.8),c:BIRDC.W,s:.05});const ne=nest||thiefNest(c.x,c.y);if(ne){ne.stash=ne.stash||{c:0,s:0};ne.stash.c+=c.bank.c;ne.stash.s+=c.bank.s}c.bank={c:0,s:0};
  c.state='busted';c.held=false;c.wreck={x:c.x,y:c.y};c.got={wheel:0,frame:0};cartMenu(false);for(const m of mites)if(m.thief&&!m.dead&&m.thief.phase==='go')m.thief.phase='drag';
  const home=roomAt(c.x,c.y),f=tField(c.x,c.y,1),swarmRoom=r=>{const[x0,y0,w0,h0]=r.rects[0],cl=cellOf[Math.floor(x0+w0/2)+Math.floor(y0+h0/2)*W];return nests.some(n=>n.state!=='dead'&&(roomAt(n.fx,n.fy)===r||n.cells&&n.cells.includes(cl)))},/* never in a room with a live crack (a swarm room) or the boss's */
    rs=L1R.filter(r=>r!==home&&r.id!=='great'&&r.id!=='hub'&&!swarmRoom(r)).map(r=>{const cx=Math.floor(r.x+r.w/2),cy=Math.floor(r.y+r.h/2);let best=null,bd=1e9;
    for(let tr=0;tr<60;tr++){const x=r.x+1+Math.floor(Math.random()*(r.w-2)),y=r.y+1+Math.floor(Math.random()*(r.h-2)),k=x+y*W;if(!r.has(x,y)||isSolid(x,y)||furn[k]||(lvl&&lvl[k])||f[k]>=1e9)continue;const d=Math.abs(f[k]-22);if(d<bd){bd=d;best=[x+.5,y+.5,f[k]]}}return best}).filter(Boolean).sort((a,b)=>Math.abs(a[2]-22)-Math.abs(b[2]-22));
  const kinds=['wheel','wheel','frame'];kinds.forEach((p,i)=>{const s=rs[i]||rs[0]||[c.x+2+i,c.y+2];const d={x:s[0],y:s[1],kind:'part',part:p,v:1,life:1e9,mat:1,ph:0};
    if(i!==1){d.web=1;const tx=Math.floor(s[0]),ty=Math.floor(s[1]);for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const k=tx+a+(ty+b)*W,dd=Math.hypot(a,b);if(dd>2.2||isSolid(tx+a,ty+b))continue;webT[k]=Math.max(webT[k],Math.min(1,1.3-dd/2.2));webB[k]=0}}
    else{d.guard=[];for(let q=0;q<7;q++){spawnSmall(q<2?'big':'slick',s[0]+rnd(-1.5,1.5),s[1]+rnd(-1.5,1.5),null);const m=mites[mites.length-1];if(m)d.guard.push(m)}}
    drops.push(d)});
  sfx('rumble');sfx.v=.6;sfx('crack');sfx.v=1;if(!quiet)txt(P.x,P.y-1,'the cart is torn apart','#a89a88',16)}
// the webbed parts free once the web over them burns; the guarded one once its guards are dead or gone
function rebuildTick(dt){const c=CART;for(const d of drops){if(d.kind!=='part')continue;if(d.web>0){const k=Math.floor(d.x)+Math.floor(d.y)*W;if(webT[k]<.3||webB[k]>0)d.web=0;/* or tear it off by hand: slow, standing in the web */else if(Math.hypot(P.x-d.x,P.y-d.y)<.9&&state==='play'){d.tear=(d.tear||0)+dt;if(Math.random()<dt*3)sfx('step');if(d.tear>3){d.web=0;const tx=Math.floor(d.x),ty=Math.floor(d.y);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const kk=tx+a+(ty+b)*W;if(kk>=0&&kk<N)webT[kk]=Math.min(webT[kk],.2)}burst(d.x,d.y-.3,8,'#b8b8c8',1.5)}}}if(d.guard&&d.guard.every(g=>g.dead||Math.hypot(g.x-d.x,g.y-d.y)>5))d.guard=null}
  if(P.part&&c.wreck&&Math.hypot(P.x-c.wreck.x,P.y-c.wreck.y)<1.6){c.got[P.part]++;P.part=null;sfx('thud');
    if(c.got.wheel>=2&&c.got.frame>=1){const[x,y]=cartSpot(c.wreck.x,c.wreck.y,0);c.x=x;c.y=y;c.f=0;c.d=0;c.a=0;c.state='ok';c.wreck=null;c.bx=null;c.unatt=0;c.stolen=0;c.relT=t+1;sfx('clang')}}}
// strays nibble at loot left lying: they carry single drops off, and pick a dropped pack away a unit at a time
function strayTick(dt){strayTick.t=(strayTick.t||0)-dt;if(strayTick.t>0)return;strayTick.t=.5;
  const stray=m=>!m.dead&&!m.thief&&!m.carry&&!m.fly&&(!m.nest||m.nest.state!=='active')&&!(m.climb>0);
  for(const d of drops){if(!d.mat||d.life<=0||d.pull)continue;
    if(d.kind==='pack'){let near=false;for(const m of mites)if(stray(m)&&Math.abs(m.x-d.x)<6&&Math.abs(m.y-d.y)<6){near=true;break}if(near){d.nib=(d.nib||0)+.5;if(d.nib>=10){d.nib=0;if((d.c||0)>=(d.s||0)&&d.c>0)d.c--;else if(d.s>0)d.s--;if(!d.c&&!d.s)d.life=0}}continue}
    if(d.kind!=='chitin'&&d.kind!=='salvage')continue;for(const m of mites)if(stray(m)&&Math.abs(m.x-d.x)<.5&&Math.abs(m.y-d.y)<.5&&Math.random()<.04){m.carry={kind:d.kind,v:d.v,life:1e9,mat:1,ph:d.ph};d.life=0;break}}}
