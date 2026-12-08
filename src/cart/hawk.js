// the bird: a ragged, pale-eyed jackdaw that rides the cart's lantern post, the exterminator's only friend. When thieves are at the cart it flaps and lets
// out shrill chirps you hear from rooms away (louder near, panned toward it); when the cart is busted it flees and waits on the wreck. Drawn inside the
// cart's own art, so it takes the cart's light, cold cast, rim and depth. (x,y): the perch's top pixel; it faces east unless flipped
const BIRDC={B:'#857a6a',W:'#665c50',C:'#c9c0ae',S:'#998a72',N:'#766a5c',E:'#141210',K:'#3c3632',L:'#b8954a',T:'#9a8f7e',R:'#5a5046'};
function birdArt(R,x,y,o){o=o||{};const f=o.flip?-1:1,a=o.alarm,ph=o.ph||0,B=BIRDC;if(a&&ph%4<2)y--;const P=(dx,dy,w,h,c)=>R(f>0?x+dx:x-dx-w+1,y+dy,w,h,c);
  // a pale hawk, perched, side on (a sprite, like the wizard): about 60 cm at 7.5 cm an art px. Buff back, cream streaked breast,
  // barred tail, yellow cere and feet, hooked dark beak
  if(a){if(ph%2===0){for(let k=0;k<4;k++){P(-2-k,-6-k,3,1,B.B);P(-2-k,-5-k,1,1,B.W)}P(-6,-10,1,1,B.W);P(-7,-10,1,2,B.W);P(-5,-11,2,1,B.W)}// mantling: broad wings thrown up and back
    else{P(-5,-6,3,1,B.B);P(-7,-5,5,1,B.B);P(-8,-4,6,1,B.W);P(-9,-3,3,1,B.W);P(-10,-4,1,1,B.W)}}
  else if(o.rouse===1){P(-3,-6,2,1,B.B);P(-4,-7,2,1,B.B);P(-5,-8,1,1,B.W);P(-3,-5,1,1,B.W)}else if(o.rouse===2){P(-4,-5,2,1,B.B);P(-5,-4,3,1,B.W);P(-6,-3,1,1,B.W)}// a rouse: wings flicked half open
  P(0,-1,1,1,B.L);P(1,-1,1,1,B.L);P(-3,-2,1,5,B.T);P(-3,0,1,1,B.R);P(-3,2,1,1,B.R);
  P(-2,-5,2,4,B.B);P(-2,-4,1,3,B.W);P(-3,-2,1,1,B.W);P(0,-5,2,4,B.C);P(1,-4,1,1,B.S);P(0,-3,1,1,B.S);P(1,-2,1,1,B.S);
  P(0,-8,2,1,B.N);P(-1,-7,3,1,B.N);P(-1,-6,1,1,B.N);P(0,-6,2,1,B.C);P(1,-7,1,1,B.E);P(2,-7,1,1,B.L);
  if(a&&ph%2){P(3,-7,1,1,B.K);P(2,-5,1,1,B.K)}else P(2,-6,1,1,B.K)}
// in flight, seen as the camera sees it: tops at real depth, so a hawk on the wing is its own plan view, turned to its heading;
// each wingbeat lifts the wings by their height (and up the screen by as much). sh: just its silhouette, for the shadow on the floor
const BIRDFLY=(()=>{const top=['....W.W...','....WWW...','.....WBC..','.....WBC..','....WBBC..','....WBBBC.','TTR..BBN..'],mid='RTRTBBBNNK',rows=[...top,mid,...top.slice().reverse()];
  return rows.map(r=>[...r].map(ch=>ch==='.'?null:ch))})();// plan view, head east (+x), span north-south: broad wings, wrist forward, fingered tips, fanned barred tail
function birdFlyArt(R,x,y,o){const B=BIRDC,G=BIRDFLY,ca=Math.cos(o.ang||0),sa=Math.sin(o.ang||0),w=(o.ph||0)%4,lift=o.sh?0:w===0?2.4:w===2?-2:0,span=o.sh||w===1||w===3?1:.86;
  const M=new Map();for(let v=-7;v<=7;v++)for(let u=-5;u<=4;u++){const ch=G[v+7][u+5];if(!ch)continue;const pr=Math.abs(v)<=1?2:1;// body over wing
    for(const dv of[-.34,0,.34])for(const du of[-.34,0,.34]){const uu=u+du,vv=(v+dv)*span,z=Math.abs(vv)>1?lift*(Math.abs(vv)-1)/6:0,px=Math.round(uu*ca-vv*sa),py=Math.round(uu*sa+vv*ca-z),k=px*64+py,e=M.get(k);if(!e||e[0]<pr)M.set(k,[pr,ch,px,py])}}
  for(const[,ch,px,py]of M.values())R(x+px,y+py,1,1,o.sh||B[ch])}
// a hawk's call, not a songbird's: hoarse, sawtooth-edged notes through a narrow band, roughened by a fast wobble.
// short: a run of sharp "kek"s (alarm); long: the drawn-out, falling "keee-arr" scream
function birdChirp(vol,pan,long){if(!AC||muted)return;const now=AC.currentTime;let out=master;
  if(AC.createStereoPanner){const pn=AC.createStereoPanner();pn.pan.value=clamp(pan,-1,1);pn.connect(master);out=pn}
  const note=(t0,dur,f0,f1,v)=>{const o=AC.createOscillator(),r=AC.createOscillator(),rg=AC.createGain(),bp=AC.createBiquadFilter(),g=AC.createGain();
    o.type='sawtooth';o.frequency.setValueAtTime(f0,t0);o.frequency.linearRampToValueAtTime(f0*1.06,t0+dur*.15);o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
    r.type='square';r.frequency.value=rnd(55,75);rg.gain.value=f0*.07;r.connect(rg);rg.connect(o.frequency);// the rasp
    bp.type='bandpass';bp.frequency.setValueAtTime(f0*1.1,t0);bp.frequency.exponentialRampToValueAtTime(f1*1.1,t0+dur);bp.Q.value=4;
    g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+Math.min(.02,dur*.2));g.gain.setValueAtTime(v,t0+dur*.55);g.gain.exponentialRampToValueAtTime(.001,t0+dur);
    o.connect(bp);bp.connect(g);g.connect(out);o.start(t0);r.start(t0);o.stop(t0+dur+.02);r.stop(t0+dur+.02)};
  if(long){const d=rnd(.55,.8),f=rnd(2300,2600);note(now,d,f,f*rnd(.55,.62),vol*1.6);return}
  const n=2+Math.floor(Math.random()*3),f=rnd(2200,2500);for(let k=0;k<n;k++)note(now+k*rnd(.1,.13),rnd(.07,.09),f*rnd(.97,1.03),f*.8,vol*1.4)}
const BIRD_SWARM=6;/* this many bugs within 4 tiles of the cart and the hawk is in distress: mantling, flapping, calling */
function birdTick(c,dt){// perched, it keeps its eye on the nearest bug (turning to face it); with none about it looks this way and that
  c.lkT=(c.lkT||0)-dt;if(c.lkT<=0){c.lkT=.25;let bd=49,lx=null;for(const L of[mites,foes])for(const m of L){if(m.dead||m.hp<=0)continue;const dx=m.x-c.x,dy=m.y-c.y,d=dx*dx+dy*dy;if(d<bd){bd=d;lx=dx}}c.look=lx;c.swarm=c.state==='ok'?mites.filter(m=>!m.dead&&m.hp>0&&Math.abs(m.x-c.x)<4&&Math.abs(m.y-c.y)<4).length:0}
  if(c.look!=null){if(Math.abs(c.look)>.3)c.bf=c.look<0}else{c.bt=(c.bt||0)-dt;if(c.bt<=0){c.bt=rnd(1.5,4.5);if(Math.random()<.5)c.bf=!c.bf}}
  // now and then it rouses: a quick flutter of the wings, then settles
  if(c.flut>0)c.flut-=dt;else{c.flT=(c.flT??rnd(3,7))-dt;if(c.flT<=0){c.flT=rnd(4,9);if(!c.alarm&&c.bx==null)c.flut=Math.random()<.5?.45:.75}}
  c.alarmT=Math.max(0,(c.alarmT||0)-dt);
  c.alarm=c.alarmT>0||(c.swarm||0)>=BIRD_SWARM||c.state==='ok'&&mites.some(m=>m.thief&&!m.dead&&Math.abs(m.x-c.x)<6&&Math.abs(m.y-c.y)<6);if(c.state!=='ok'&&c.wreck&&!c.studio)birdLead(c,dt);else if(c.state==='ok'&&!c.studio)birdGuard(c,dt);if(!c.alarm)return;
  c.aphT=(c.aphT||0)-dt;if(c.aphT<=0){c.aphT=.09;c.aph=(c.aph||0)+1}
  c.chT=(c.chT||0)-dt;if(c.chT<=0){const lg=Math.random()<.3;c.chT=lg?rnd(1.1,1.6):rnd(.5,.8);if(!c.studio||STUDIO){const d=Math.hypot(P.x-c.x,P.y-c.y);birdChirp(.07*Math.max(.35,1-d/45),clamp((c.x-P.x)/12,-1,1),lg)}}}
// the cart torn apart: the bird leaves the wreck, flies to you and keeps a few tiles ahead on the way to the nearest piece
// (back to the wreck while you carry one); it lands beside the piece once you're on it
const BLF={f:null,k:-1,t:0};
function birdField(x,y){const k=Math.floor(x)+Math.floor(y)*W;if(BLF.k===k&&BLF.t>t-1)return BLF.f;const f=BLF.f||(BLF.f=new Int32Array(N)),q=BLF.q||(BLF.q=new Int32Array(N));f.fill(1e9);let h=0,tl=0;f[k]=0;q[tl++]=k;
  while(h<tl){const j=q[h++],jx=j%W,jy=(j/W)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=jx+a,ny=jy+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const nk=nx+ny*W;if(f[nk]<1e9||(isSolid(nx,ny)&&solid[nk]!==2&&solid[nk]!==5))continue;f[nk]=f[j]+1;q[tl++]=nk}}BLF.k=k;BLF.t=t;return f}
function birdStep(f,x,y,n){let k=Math.floor(x)+Math.floor(y)*W;for(let i=0;i<n;i++){let bk=k;for(const o of[1,-1,W,-W])if(f[k+o]<f[bk])bk=k+o;if(bk===k)break;k=bk}return[k%W+.5,((k/W)|0)+.5]}
function birdFly(c,tx,ty,tz,dt,sp){const dx=tx-c.bx,dy=ty-c.by,d=Math.hypot(dx,dy);
  if(d>.05){let mx=dx,my=dy;if(d>1.2&&!sightClr(c.bx,c.by,tx,ty)){const[nx,ny]=birdStep(birdField(tx,ty),c.bx,c.by,1);mx=nx-c.bx;my=ny-c.by}
    const m=Math.hypot(mx,my)||1,s=Math.min(d,sp*dt);c.bx+=mx/m*s;c.by+=my/m*s;if(Math.abs(mx)>.02)c.bfl=mx<0;const ta=Math.atan2(my,mx);c.bang=(c.bang??ta)+angW(ta-(c.bang??ta))*Math.min(1,dt*8)}
  c.bz+=(tz-c.bz)*Math.min(1,dt*5);c.bfly=true;c.bphT=(c.bphT||0)-dt;if(c.bphT<=0){c.bph=(c.bph||0)+1;c.bphT=c.bph%12>7&&c.bph%4===1?.6:.11}return d}
// away from the cart, the hawk drives off one thief at a time: it drops on it and strikes until the bug turns back for its crack.
// two or more at the cart at once and it's overwhelmed: it wheels in a tight circle over the cart, calling for you
function birdGuard(c,dt){const away=!c.held&&!cartAttended(),near=away?mites.filter(m=>m.thief&&!m.dead&&(m.thief.phase==='go'||m.thief.phase==='gnaw')&&Math.hypot(m.x-c.x,m.y-c.y)<5.5):[];
  if(c.bx==null){if(!near.length)return;c.bx=c.x;c.by=c.y-.1;c.bz=26;c.bhit=.2}
  if(near.length>=2){c.bmode='circle';c.foe=null;c.ba=(c.ba||0)+dt*3.2;birdFly(c,c.x+Math.cos(c.ba)*1.1,c.y+Math.sin(c.ba)*.75,22,dt,7);c.alarmT=Math.max(c.alarmT||0,.4);return}
  if(near.length===1){c.bmode='fight';const m=c.foe=near.includes(c.foe)?c.foe:near[0],d=birdFly(c,m.x,m.y,5,dt,7);c.alarmT=Math.max(c.alarmT||0,.4);
    if(d<.6){m.pin=.25;c.bhit-=dt;if(c.bhit<=0){c.bhit=rnd(.3,.45);c.bz=1;burst(m.x,m.y-.2,3,'#5a5040',1.2);sfx.v=.35;sfx('slash');sfx.v=1;
      // each strike knocks it back from the cart; the third sends it home empty-handed
      const ax=m.x-c.x,ay=m.y-c.y,l=Math.hypot(ax,ay)||1,nx=m.x+ax/l*.35,ny=m.y+ay/l*.35;if(!isSolid(Math.floor(nx),Math.floor(ny))){m.x=nx;m.y=ny}
      m.peck=(m.peck||0)+1;if(m.peck>=3){m.thief.phase='drag';m.thief.n=0;c.foe=null}}}return}
  c.bmode=null;c.foe=null;const d=birdFly(c,c.x,c.y-.1,26,dt,6);if(d<.25&&Math.abs(c.bz-26)<2){c.bx=null;c.bfly=false}}
function birdLead(c,dt){if(c.bx==null){c.bx=c.wreck.x-.56;c.by=c.wreck.y}if(c.bz==null)c.bz=9;
  const pk=Math.floor(P.x)+Math.floor(P.y)*W;let goal=null,gf=null,gd=1e9;
  if(P.part){goal=c.wreck;gf=tField(goal.x,goal.y,1);gd=gf[pk]}
  else for(const d of drops){if(d.kind!=='part'||!(d.life>0))continue;const f=tField(d.x,d.y,1);if(f[pk]<gd){gd=f[pk];goal=d;gf=f}}
  let tx,ty,tz=12;
  if(!goal){tx=P.x+.8;ty=P.y+.2;tz=0}
  else if(Math.hypot(P.x-goal.x,P.y-goal.y)<2.6||gd<=3){const s=goal===c.wreck?.9:.7;tx=goal.x+(P.x<goal.x?s:-s);ty=goal.y+.15;tz=0}/* the far side, so you don't stand in front of it */
  else{[tx,ty]=birdStep(gf,P.x,P.y,Math.min(3,gd-2))}
  {const d0=Math.hypot(tx-c.bx,ty-c.by),d=birdFly(c,tx,ty,d0>.4?Math.max(tz,8):tz,dt,d0>6?8:5);if(d<=.4&&c.bz<.6){c.bfly=false;c.bfl=goal?goal.x<c.bx:c.bf}}
  // a soft call now and then while you're still far off, so it can be found by ear
  c.bcT=(c.bcT||rnd(1,2))-dt;if(c.bcT<=0){c.bcT=rnd(2.2,3.6);if(goal&&gd>8&&!c.alarm){const dd=Math.hypot(P.x-c.bx,P.y-c.by);birdChirp(.035*Math.max(.35,1-dd/40),clamp((c.bx-P.x)/12,-1,1),true)}}}
