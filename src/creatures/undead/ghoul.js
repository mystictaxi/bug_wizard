// ---------- Ghoul (crypt undead; owner's design, Dec 10) ----------
// A drowned dead man: a big bare skull (chibi, as everything is) hanging low between sloping shoulders, hollow eyes, a gaping mouth of teeth,
// long stringy black hair, skeletal arms and legs, the rags of a shroud furred green with the crypt's algae and tendrils of it hanging off him.
// They lie under the ankle-deep water in ambushes and rise round you together, a little out of step, silently; they shuffle after you real slow,
// and close in one lunges and grabs you: held, it bites until you shake the stick to tear free. Pixel grid at the player's scale (31 px), lit in hard palette steps by the lights round it, as Worb is (worbLight: a step down on the
// side away from the light, a rim on the outline toward it, black where no light reaches); colours kept by the palette pass (nesKeep).
piece('ghoul',{kind:'creature',bug:'ghoul',label:'Ghoul (crypt undead)',studio:['ghoul'],drawnBy:'drawGhoul via ghoulQueue (creatures/undead/ghoul.js)'});
let ghouls=[];/* {x,y,st:'sunk'|'wait'|'rise'|'walk'|'wind'|'lunge'|'hold'|'rec'|'die',k,hp,max,...} */
const GHOUL={v:['.......................|.......KKKKKKKK........|......KhbbbhbbbK.......|.....KhHbbbbhbbbK......|.....KhHbbbbhbbbK......|.....KhbbbbhbbbnhK.....|....KhKbhhbbbbbnhK.....|...KKhHKKKKhKKKKhhKK...|...KcCKKKKKbKKKKhKCcK..|..KcCaKHKfKbbbKbfhKaCcK|..KcAKCKhRbKbKbRKhKAcK.|.KcAaKcKhrKKKKKrhKcKaK.|.KaKKCcKhKbKbKbKhKcKKaK|.KaKnKcCKhKnbnKhKCcKnKa|.a.KbKCcKhKKKKhaKcCKbK.|.a.KnKcCAKbKbKAKCcKKnK.|...KbKcCaKKnKKaKcCKKbK.|.a.KnKCcaCKnKCaCcCKKnK.|...KbKcCaKcKcCaCcCKKbK.|..KnbKCcKcCcKcCKcKKbnK.|..KbKKcKcCKcCKCcKcKKbK.|..K.KKCKaKKCKKaKKCK.K..|..a.a.KcK.KaK.KcK.K.a..|..a...K.a.KnK.Ka...a...|.......a.KnbK.KnbK.a...|.........KnK...KnK.....|........KnaK...KanK....|........KfK.....KfK....|........KnK.....KnK....|.......KnnbK...KbnnK...|.......KKKKK...KKKKK...'.split('|'),
  '.......................|.......KKKKKKKK........|......KbhhbbhbbK.......|.....KhbbbHbbhhbK......|.....KhbbbHbbhhbK......|.....KbhbbbbHbbbK......|....KKhbHHbbbhhbbK.....|...KKcKbhhbbHbbbhKK....|...KcCcKhKhbbhKbhKcCK..|..KcCaKcKh.Kh.KhKcKaCcK|..KcAKcCKH.h..h.KCcKAcK|.KcAaKcCKh.h.KhKhKcKaK.|.KaKKCcCKh.h..h.KcKKaK.|.KaKnKcCcKh.hK.hKCcKnKa|.a.KbKCcCKKcKCcKcCcKbK.|.a.KnKcCcCaKcCaKCcCKnK.|...KbKcCaCcKcCaKcCKKbK.|.a.KnKCcaCcCnCaCcCKKnK.|...KbKcCaKcCnCcaCcKKbK.|..KnbKCcKcCcKcCKcKKbnK.|..KbKKcKcCKcCKCcKcKKbK.|..K.KKCKaKKCKKaKKCK.K..|..a.a.KcK.KaK.KcK.K.a..|..a...K.a.KnK.Ka...a...|.......a.KnbK.KnbK.a...|.........KnK...KnK.....|........KnaK...KanK....|........KfK.....KfK....|........KnK.....KnK....|.......KnnbK...KbnnK...|.......KKKKK...KKKKK...'.split('|'),
  '.......................|.......................|.......................|...........KKKKKK......|.....KKKK.KhhbbbbKK....|...KKcCcCchhHbbbbbbK...|..KcCaKcCchhbbbbbbbbK..|..KcAKcCbchhhbbbbbbbK..|..KCaKcCKcchhbbbKKKbK..|..KcAKcCKccChbbKKKKbK..|..KaKcCcKccChKfKbbbbK..|..KaKcCcKccChRbKbKbK...|..Ka.KcCcccCKhrKKKKK...|..a..KcCcccChKbKbKbK...|..a..KCcCccKhKnbnnK....|....KcCcacKaKhKKKK.....|....KcCaCc.a.h.........|....KCcaCcCK.h.........|....KcCaKbKK...........|....KCcKKnK............|...KcCcKKbnK...........|...KcKcCKKnbK..........|...KCKCcCKaKK..........|...a.KcKCKa............|...a.KnKKnK.a..........|.....KnK.KnK...........|....KnK...KnK..........|....KaK....KnK.........|....KnK....KfK.........|...KnnbK..KbnnK........|...KKKKK..KKKKK........'.split('|')],
  /* two tones a material, shadow and lit (as Worb); the shroud is the crypt's own algae greens */
  ramp:{n:['#2c2a22','#4a4738','#928c70','#928c70'],r:['#140c0e','#28181c','#462a2e','#462a2e'],c:['#0e1c10','#1a321e','#2c4a2a','#2c4a2a'],a:['#081808','#103010','#22501f','#22501f'],h:['#08090a','#101214','#282e30','#282e30'],f:['#1a201c','#202622','#343c38','#343c38']},
  key:{n:['n',1],b:['n',2],r:['r',1],R:['r',2],c:['c',1],C:['c',2],a:['a',1],A:['a',2],h:['h',1],H:['h',2],f:['f',2]},c:new Map(),H:31,cx:11};
function ghoulArt(vi,base,rx,ry,warm){const k=vi+'|'+base+'|'+rx+'|'+ry+'|'+warm;let cv=GHOUL.c.get(k);if(cv)return cv;const G=GHOUL.v[vi],H=G.length,W2=G[0].length;cv=document.createElement('canvas');cv.width=W2;cv.height=H;const g=cv.getContext('2d'),at=(x,y)=>x<0||y<0||x>=W2||y>=H?'.':G[y][x];
  for(let y=0;y<H;y++)for(let x=0;x<W2;x++){const ch=G[y][x];if(ch==='.')continue;let c;
    if(ch==='K'){c='#000000';if(base>-9&&(rx||ry)&&at(x+rx,y+ry)==='.'&&at(x-rx,y-ry)!=='.')c=warm?'#d06a50':'#806bb8'/* the rim: the outline toward the light */}
    else{const[m,st]=GHOUL.key[ch];let s=st+base;if(rx&&(x-GHOUL.cx)*rx<-3)s-=1;/* the side away from the light */c=s<0?'#000000':GHOUL.ramp[m][Math.min(3,s)]}
    g.fillStyle=c;g.fillRect(x,y,1,1)}
  GHOUL.c.set(k,cv);return cv}
/* which view: toward us (0), away (1), side on (2, the grid faces right; mir for left) */
function ghoulView(vx,vy){if(Math.abs(vy)>Math.abs(vx)*.9)return vy>0?[0,0]:[1,0];return[2,vx<0?1:0]}
function ghoulInWater(g){const k=Math.floor(g.x)+Math.floor(g.y)*W;return k>=0&&k<N&&wetD(k)>0}
function drawGhoul(g){if(NESA&&!drawGhoul.k){drawGhoul.k=1;try{nesKeep(()=>drawGhoul(g))}finally{drawGhoul.k=0}return}
  if(g.st==='sunk'||g.st==='wait')return;const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(g.x)-gx0)/u)*u,fy=gy0+Math.round((Y(g.y)+u*6-gy0)/u)*u,H=GHOUL.H,wet=ghoulInWater(g);
  const[vi,mir]=ghoulView(g.fx??0,g.fy??1);let L=worbLight(g.x,g.y,g);{/* brighter than Worb's steps (owner: "they stay dark too long, you have to get right on them with the light"): your torch reaches them a good
     way out (its full reach, not the pool of light on the floor), as long as nothing stands between you */const dT=Math.hypot(LX-g.x,LY-g.y),tc=sightClr(P.x,P.y,g.x,g.y)?Math.max(0,1-dT/9.5)*.5:0,I=Math.max(g.wl?g.wl.I:0,tc),b=I>.22?0:I>.09?-1:I>.025?-2:-9;
    if(b!==L.base){const tw=tc>=(g.wl?g.wl.I:0);L={base:b,rx:b<=-9?0:tw?Math.sign(Math.round(LX-g.x)):L.rx,ry:b<=-9?0:tw?Math.sign(Math.round(LY-g.y)):L.ry,warm:tw?1:L.warm}}}if(g.flash>0&&L.base>-9)L={base:0,rx:0,ry:-1,warm:1}/* caught by the fire: lit from it, rimmed warm */;
  const cv=ghoulArt(vi,L.base,mir?-L.rx:L.rx,L.ry,L.warm),W2=cv.width;
  /* how far down in the water: rising out of it, sinking back when it dies */
  const sink=g.st==='rise'?Math.round((1-Math.min(1,g.k/GH_RISE))*(H-3)):g.st==='die'?Math.round(Math.min(1,g.k/GH_DIE)*(H-3)):0;
  const f4=g.st==='walk'||g.st==='lunge'?Math.floor(g.fr||0)&3:0,bite=g.st==='hold'&&t-(g.bk||-9)<.25,bob=g.st==='wind'?-1:g.st==='lunge'||bite?1:f4&1?-1:0,lean=g.st==='lunge'||bite?2:g.st==='wind'?-1:0,x0=px-GHOUL.cx*u,y0=fy-H*u+sink*u;
  ctx.save();ctx.imageSmoothingEnabled=false;if(wet||sink){ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,fy-(wet?4:0)*u+1e4);ctx.clip()}/* cut at the waterline: his feet are under it, as the player's are */
  if(mir){ctx.translate(px*2,0);ctx.scale(-1,1)}
  const seg=(r,c0,c1,dx,dy)=>{if(c1>c0)ctx.drawImage(cv,c0,r,c1-c0,1,x0+(c0+dx)*u,y0+(r+dy)*u,(c1-c0)*u,u)},mid=vi<2?12:W2;
  for(let r=0;r<H;r++){if(r<23){const k=r<15?1:0;seg(r,0,W2,vi===2?lean*k:0,bob+(vi===0&&lean>0&&r<15?1:0))}
    else if(vi<2){seg(r,0,mid,0,f4===1&&r<28?-1:0);seg(r,mid,W2,0,f4===3&&r<28?-1:0)}/* the feet shuffle, one then the other */
    else seg(r,0,W2,0,0)}
  ctx.restore();
  if(g.hp<g.max&&g.st!=='die')(draw.fbars||(draw.fbars=[])).push([px,y0-u*2,Math.max(0,g.hp/g.max)])}
function ghoulQueue(vis){for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&vis(g.x,g.y)&&SEEN(g.x,g.y,g))draw.dq.push([depthRow(g.x,g.y),()=>drawGhoul(g),g.x,g.y])}/* in the depth pass at its own row */
function ghoulFront(){if(P.grabbed||P.fly)return;for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&g.y>P.y&&g.y-P.y<3&&Math.abs(g.x-P.x)<2.6)drawGhoul(g)}/* one standing just south of the player is drawn again over him */
const GH_RISE=1.7,GH_DIE=1.4,GH_SLOW=.4/* real slow until close (owner) */,GH_LUNGE=5.2,GH_REACH=2.4,GH_HP=30,GH_WAKE=3.4,GH_SHAKE=6;
/* where they lie: in ambushes (owner: "they rise in groups... always multiple, from different directions"): a spot in the water well away from the start,
   and three or four round it, 3 to 4.5 tiles out, spread round the circle; each ambush at least 16 tiles from the next */
function ghoulPlace(){ghouls=[];if(!CRY)return;const cand=[],wet=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*W;return k>=0&&k<N&&CRY.d[k]&&!solid[k]};
  for(let k=0;k<N;k++){if(!CRY.d[k]||solid[k])continue;const x=k%W+.5,y=((k/W)|0)+.5;if(Math.hypot(x-SX,y-SY)<16)continue;if((CRY.sw||[]).some(S=>{const[rx,ry,rw,rh]=S.rect;return x>rx-3&&x<rx+rw+3&&y>ry-3&&y<ry+rh+3}))continue;/* the flooded halls raise their own (crySwarmTick) */cand.push([x,y])}
  const amb=[];for(let tr=0;tr<3000&&amb.length<6&&cand.length;tr++){const[cx,cy]=cand[Math.floor(Math.random()*cand.length)];if(amb.some(a=>Math.hypot(a.x-cx,a.y-cy)<16))continue;
    const n=Math.random()<.5?3:4,a0=Math.random()*6.283,mem=[];for(let i=0;i<n;i++){for(let q=0;q<12;q++){const a=a0+i*6.283/n+rnd(-.4,.4),r=rnd(3,4.5),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(wet(x,y)&&ghoulFree(x,y)&&sightClr(cx,cy,x,y)&&!mem.some(m=>Math.hypot(m.x-x,m.y-y)<1.6)){mem.push({x,y});break}}}
    if(mem.length<3)continue;const A={x:cx,y:cy,sprung:0};amb.push(A);for(const m of mem)ghouls.push({x:m.x,y:m.y,amb:A,st:'sunk',k:0,hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:0,fy:1,fr:0,gr:rnd(2,5),bt:rnd(1,4)})}}
function ghoulRing(g){if(CRY)(CRY.wr||(CRY.wr=[])).push({x:g.x,y:g.y+.2,b:t})}
function ghoulLetGo(g){if(P.gheld===g){P.gheld=null;P.inv=Math.max(P.inv,1)}}
function hurtGhoul(g,d){if(g.st==='sunk'||g.st==='wait'||g.st==='die'||g.st==='rise'&&g.k<.4)return;g.hp-=d;g.flash=.1;if(g.hp<=0){ghoulLetGo(g);g.st='die';g.k=0;bigKills++;sfx('gdie');ghoulRing(g);txt(g.x,g.y-1,'+'+award('ghoul'),'#ffcf5a',18);burst(g.x,g.y-.6,26,'#22501f',5);burst(g.x,g.y-.6,12,'#928c70',4)}}
function ghoulJet(j){for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die'&&Math.hypot(g.x-j.x,g.y-.3-j.y)<.6)hurtGhoul(g,.25*FHEAT())}
function ghoulFree(x,y){const r=.3;return!isSolid(Math.floor(x-r),Math.floor(y-r))&&!isSolid(Math.floor(x+r),Math.floor(y-r))&&!isSolid(Math.floor(x-r),Math.floor(y+r))&&!isSolid(Math.floor(x+r),Math.floor(y+r))}
/* held: the ghoul has you and bites; shake the stick back and forth to tear free (each sharp swing of the stick the other way counts) */
function ghoulHeld(dt){const g=P.gheld;if(!g)return;if(state!=='play'||g.st!=='hold'){P.gheld=null;return}P.vx=P.vy=0;
  const ix=P.inx||0,iy=P.iny||0,l=Math.hypot(ix,iy);if(l>.5){const a=Math.atan2(iy,ix);if(P.ghA==null)P.ghA=a;else{let d=Math.abs(a-P.ghA);if(d>Math.PI)d=6.283-d;if(d>2){P.ghA=a;P.ghN=(P.ghN||0)+1;shake=Math.max(shake,.12);burst(P.x,P.y-.3,3,'#22501f',2)}else if(d>1.2)P.ghA=a/* a new way to shake from (he was holding down when grabbed, then shakes left-right): count from there */}}
  if((P.ghN||0)>=GH_SHAKE){/* torn free: it stumbles back */const d=Math.hypot(g.x-P.x,g.y-P.y)||1,nx=g.x+(g.x-P.x)/d,ny=g.y+(g.y-P.y)/d;if(ghoulFree(nx,ny)){g.x=nx;g.y=ny}g.st='rec';g.k=0;g.cd=2.2;ghoulLetGo(g);sfx('free');return}
  g.bite=(g.bite||0)-dt;if(g.bite<=0){g.bite=1.1;g.bk=t;sfx('squish');P.inv=0;hurtPlayer(1);shake=Math.max(shake,.2)}}
function ghoulUpdate(dt){if(!ghouls.length){P.gheld=null;return}
  for(const g of ghouls){g.flash-=dt;
    if(g.studio){ghoulStudio(g,dt);continue}
    const d=Math.hypot(P.x-g.x,P.y-g.y),fi=fidx(g.x,g.y);
    if(g.st==='sunk'){/* a bubble now and then breaks the surface over it: the only sign */if(d<11&&(g.bt-=dt)<=0){g.bt=rnd(2.5,5);ghoulRing(g)}
      const A=g.amb;if(state==='play'&&A&&!A.sprung&&Math.hypot(P.x-A.x,P.y-A.y)<GH_WAKE){/* the whole ambush comes up round you, a little out of step, silently */A.sprung=1;const mem=ghouls.filter(o=>o.amb===A&&o.st==='sunk');mem.sort(()=>Math.random()-.5);mem.forEach((o,i)=>{o.st='wait';o.k=-(i*rnd(.25,.55))})}
      continue}
    if(g.st==='wait'){g.k+=dt;if(g.k>=0){g.st='rise';g.k=0;ghoulRing(g);burst(g.x,g.y,14,'#3a5a44',3)}continue}
    if(fi>=0&&fire[fi]>0)hurtGhoul(g,3*dt);
    g.k+=dt;
    if(g.st==='die'){if(g.k>=GH_DIE)g.gone=1;continue}
    if(g.st==='rise'){g.fx=P.x-g.x;g.fy=P.y-g.y;if(g.k>=GH_RISE){g.st='walk';g.k=0;g.gr=rnd(1,3);g.cd=rnd(0,.8)}if(Math.random()<dt*3)ghoulRing(g);continue}
    if(g.st==='hold'){if(P.gheld!==g){g.st='rec';g.k=0;g.cd=2;continue}const a=Math.atan2(g.y-P.y,g.x-P.x);g.x=P.x+Math.cos(a)*.55;g.y=P.y+Math.sin(a)*.55;g.fx=P.x-g.x;g.fy=P.y-g.y;continue}
    if((g.gr-=dt)<=0){g.gr=rnd(3,6);if(d<12)sfx('groan')}
    g.cd-=dt;
    if(d<.75&&d>0){/* never inside you: one that isn't holding you stands off */const p=.75-d,nx=g.x-(P.x-g.x)/d*p,ny=g.y-(P.y-g.y)/d*p;if(ghoulFree(nx,ny)){g.x=nx;g.y=ny}}
    if(g.st==='walk'){const[sx,sy]=steerH(g.x,g.y,P.x,P.y);g.fx=sx;g.fy=sy;if(d>.8){const s=GH_SLOW*dt,nx=g.x+sx*s,ny=g.y+sy*s;if(ghoulFree(nx,g.y))g.x=nx;if(ghoulFree(g.x,ny))g.y=ny;g.fr=(g.fr||0)+dt*2}/* its rings and the stirred scum come from the water's own pass (cryWaders) */
      for(const o of ghouls)if(o!==g&&o.st!=='sunk'&&o.st!=='die'&&o.st!=='wait'){const dx=g.x-o.x,dy=g.y-o.y,dd=Math.hypot(dx,dy);if(dd<.85&&dd>0){const p=(.85-dd)*.5,nx=g.x+dx/dd*p,ny=g.y+dy/dd*p;if(ghoulFree(nx,ny)){g.x=nx;g.y=ny}}}
      if(d<GH_REACH&&g.cd<=0&&!P.gheld&&sightClr(g.x,g.y,P.x,P.y)){g.st='wind';g.k=0;g.fx=P.x-g.x;g.fy=P.y-g.y}}
    else if(g.st==='wind'){g.fx=P.x-g.x;g.fy=P.y-g.y;if(g.k>=.28){g.st='lunge';g.k=0;sfx('gswipe');const l=Math.hypot(g.fx,g.fy)||1;g.lx=g.fx/l;g.ly=g.fy/l}}
    else if(g.st==='lunge'){/* a quick lunge with its arms: if it reaches you it has you */const s=GH_LUNGE*dt,nx=g.x+g.lx*s,ny=g.y+g.ly*s;if(ghoulFree(nx,g.y))g.x=nx;if(ghoulFree(g.x,ny))g.y=ny;g.fr=(g.fr||0)+dt*8;
      if(Math.hypot(P.x-g.x,P.y-g.y)<.75&&!P.gheld&&P.inv<=0&&!P.fly&&!P.grabbed&&state==='play'){g.st='hold';g.k=0;g.bite=.45;P.gheld=g;P.ghN=0;P.ghA=null;shake=Math.max(shake,.3);if(!ghoulHeld.told){ghoulHeld.told=1;showBanner('GRABBED','shake the stick to tear free','#c8d0a0')}}
      else if(g.k>=.42){g.st='rec';g.k=0;g.cd=1.6}}
    else if(g.st==='rec'){if(g.k>=.9){g.st='walk';g.k=0}}}
  ghoulHeld(dt);ghouls=ghouls.filter(g=>!g.gone)}
/* the studio's ghoul: pinned, turned toward the player, the chosen action looped */
function ghoulStudio(g,dt){const S=STUDIO;if(S.pause)return;const a=S.anim||'idle';g.k+=dt;
  if(a==='walk'){g.st='walk';g.fr=(g.fr||0)+dt*4}else if(a==='rise'){if(g.st!=='rise'||g.k>GH_RISE+.8){g.st='rise';g.k=0}}
  else if(a==='grab'){if(g.k>1.4)g.k=0;g.st=g.k<.28?'wind':g.k<.7?'lunge':'rec'}else if(a==='bite'){if(g.k>1.1){g.k=0;g.bk=t}g.st='hold'}else{g.st='walk';g.fr=0}}
