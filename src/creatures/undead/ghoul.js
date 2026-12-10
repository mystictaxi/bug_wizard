// ---------- Ghoul (crypt undead; owner's design, Dec 10) ----------
// A drowned dead man: a big bare skull (chibi, as everything is) hanging low between sloping shoulders, hollow eyes, a gaping mouth of teeth,
// long stringy black hair, skeletal arms and legs, the rags of a shroud furred green with the crypt's algae and tendrils of it hanging off him.
// It lies under the ankle-deep water until you come near and in sight, rises out of it, and shuffles after you, slowly; close in it rears and
// swipes. Pixel grid at the player's scale (31 px), lit in hard palette steps by the lights round it, as Worb is (worbLight: a step down on the
// side away from the light, a rim on the outline toward it, black where no light reaches); colours kept by the palette pass (nesKeep).
piece('ghoul',{kind:'creature',bug:'ghoul',label:'Ghoul (crypt undead)',studio:['ghoul'],drawnBy:'drawGhoul via ghoulQueue (creatures/undead/ghoul.js)'});
let ghouls=[];/* {x,y,st:'sunk'|'rise'|'walk'|'wind'|'swipe'|'die',k,hp,max,...} */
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
  if(g.st==='sunk')return;const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(g.x)-gx0)/u)*u,fy=gy0+Math.round((Y(g.y)+u*6-gy0)/u)*u,H=GHOUL.H,wet=ghoulInWater(g);
  const[vi,mir]=ghoulView(g.fx??0,g.fy??1);let L=worbLight(g.x,g.y,g);if(g.flash>0&&L.base>-9)L={base:0,rx:0,ry:-1,warm:1}/* caught by the fire: lit from it, rimmed warm */;
  const cv=ghoulArt(vi,L.base,mir?-L.rx:L.rx,L.ry,L.warm),W2=cv.width;
  /* how far down in the water: rising out of it, sinking back when it dies */
  const sink=g.st==='rise'?Math.round((1-Math.min(1,g.k/GH_RISE))*(H-3)):g.st==='die'?Math.round(Math.min(1,g.k/GH_DIE)*(H-3)):0;
  const f4=g.st==='walk'?Math.floor(g.fr||0)&3:0,bob=g.st==='wind'?-1:g.st==='swipe'?1:f4&1?-1:0,lean=g.st==='swipe'?2:g.st==='wind'?-1:0,x0=px-GHOUL.cx*u,y0=fy-H*u+sink*u;
  ctx.save();ctx.imageSmoothingEnabled=false;if(wet||sink){ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,fy-(wet?4:0)*u+1e4);ctx.clip()}/* cut at the waterline: his feet are under it, as the player's are */
  if(mir){ctx.translate(px*2,0);ctx.scale(-1,1)}
  const seg=(r,c0,c1,dx,dy)=>{if(c1>c0)ctx.drawImage(cv,c0,r,c1-c0,1,x0+(c0+dx)*u,y0+(r+dy)*u,(c1-c0)*u,u)},mid=vi<2?12:W2;
  for(let r=0;r<H;r++){if(r<23){const k=r<15?1:0;seg(r,0,W2,vi===2?lean*k:0,bob+(vi===0&&lean>0&&r<15?1:0))}
    else if(vi<2){seg(r,0,mid,0,f4===1&&r<28?-1:0);seg(r,mid,W2,0,f4===3&&r<28?-1:0)}/* the feet shuffle, one then the other */
    else seg(r,0,W2,0,0)}
  ctx.restore();
  if(g.hp<g.max&&g.st!=='die')(draw.fbars||(draw.fbars=[])).push([px,y0-u*2,Math.max(0,g.hp/g.max)])}
function ghoulQueue(vis){for(const g of ghouls)if(g.st!=='sunk'&&vis(g.x,g.y)&&SEEN(g.x,g.y,g))draw.dq.push([depthRow(g.x,g.y),()=>drawGhoul(g),g.x,g.y])}/* in the depth pass at its own row */
function ghoulFront(){if(P.grabbed||P.fly)return;for(const g of ghouls)if(g.st!=='sunk'&&g.y>P.y&&g.y-P.y<3&&Math.abs(g.x-P.x)<2.6)drawGhoul(g)}/* one standing just south of the player is drawn again over him */
const GH_RISE=1.7,GH_DIE=1.4,GH_SPD=1.05,GH_HP=30,GH_WAKE=6.5;
/* where they lie: the crypt's water, well away from the start and from each other */
function ghoulPlace(){ghouls=[];if(!CRY)return;const want=12,cand=[];for(let k=0;k<N;k++){if(!CRY.d[k]||solid[k])continue;const x=k%W+.5,y=((k/W)|0)+.5;if(Math.hypot(x-SX,y-SY)<12)continue;let ok=true;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(isSolid(Math.floor(x)+a,Math.floor(y)+b)){ok=false;break}if(ok)cand.push([x,y])}
  for(let tr=0;tr<4000&&ghouls.length<want&&cand.length;tr++){const[x,y]=cand[Math.floor(Math.random()*cand.length)];if(ghouls.some(g=>Math.hypot(g.x-x,g.y-y)<7))continue;ghouls.push({x,y,st:'sunk',k:0,hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:0,fy:1,fr:0,gr:rnd(2,5),bt:rnd(1,4)})}}
function ghoulRing(g){if(CRY)(CRY.wr||(CRY.wr=[])).push({x:g.x,y:g.y+.2,b:t})}
function hurtGhoul(g,d){if(g.st==='sunk'||g.st==='die'||g.st==='rise'&&g.k<.4)return;g.hp-=d;g.flash=.1;if(g.hp<=0){g.st='die';g.k=0;bigKills++;sfx('gdie');ghoulRing(g);txt(g.x,g.y-1,'+'+award('ghoul'),'#ffcf5a',18);burst(g.x,g.y-.6,26,'#22501f',5);burst(g.x,g.y-.6,12,'#928c70',4)}}
function ghoulJet(j){for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='die'&&Math.hypot(g.x-j.x,g.y-.3-j.y)<.6)hurtGhoul(g,.25*FHEAT())}
function ghoulFree(x,y){const r=.3;return!isSolid(Math.floor(x-r),Math.floor(y-r))&&!isSolid(Math.floor(x+r),Math.floor(y-r))&&!isSolid(Math.floor(x-r),Math.floor(y+r))&&!isSolid(Math.floor(x+r),Math.floor(y+r))}
function ghoulUpdate(dt){if(!ghouls.length)return;
  for(const g of ghouls){g.flash-=dt;
    if(g.studio){ghoulStudio(g,dt);continue}
    const d=Math.hypot(P.x-g.x,P.y-g.y),fi=fidx(g.x,g.y);
    if(g.st==='sunk'){/* a bubble now and then breaks the surface over it: the only sign */if(d<11&&(g.bt-=dt)<=0){g.bt=rnd(2.5,5);ghoulRing(g)}
      if(state==='play'&&d<GH_WAKE&&sightClr(P.x,P.y,g.x,g.y)){g.st='rise';g.k=0;sfx('grise');ghoulRing(g);burst(g.x,g.y,14,'#3a5a44',3)}continue}
    if(fi>=0&&fire[fi]>0)hurtGhoul(g,3*dt);
    g.k+=dt;
    if(g.st==='die'){if(g.k>=GH_DIE)g.gone=1;continue}
    if(g.st==='rise'){g.fx=P.x-g.x;g.fy=P.y-g.y;if(g.k>=GH_RISE){g.st='walk';g.k=0;g.gr=rnd(1,3)}if(Math.random()<dt*3)ghoulRing(g);continue}
    if((g.gr-=dt)<=0){g.gr=rnd(3,6);if(d<12)sfx('groan')}
    g.cd-=dt;
    if(g.st==='walk'){const[sx,sy]=steerH(g.x,g.y,P.x,P.y);g.fx=sx;g.fy=sy;if(d>.8){const s=GH_SPD*dt,nx=g.x+sx*s,ny=g.y+sy*s;if(ghoulFree(nx,g.y))g.x=nx;if(ghoulFree(g.x,ny))g.y=ny;g.fr=(g.fr||0)+dt*4;if(ghoulInWater(g)&&(g.wt=(g.wt||0)+dt)>.7){g.wt=0;ghoulRing(g)}}
      for(const o of ghouls)if(o!==g&&o.st!=='sunk'&&o.st!=='die'){const dx=g.x-o.x,dy=g.y-o.y,dd=Math.hypot(dx,dy);if(dd<.85&&dd>0){const p=(.85-dd)*.5,nx=g.x+dx/dd*p,ny=g.y+dy/dd*p;if(ghoulFree(nx,ny)){g.x=nx;g.y=ny}}}
      if(d<1.15&&g.cd<=0){g.st='wind';g.k=0;g.fx=P.x-g.x;g.fy=P.y-g.y}}
    else if(g.st==='wind'){if(g.k>=.5){g.st='swipe';g.k=0;sfx('gswipe');if(Math.hypot(P.x-g.x,P.y-g.y)<1.5)hurtPlayer(1)}}
    else if(g.st==='swipe'){if(g.k>=.3){g.st='walk';g.k=0;g.cd=1.3}}}
  ghouls=ghouls.filter(g=>!g.gone)}
/* the studio's ghoul: pinned, turned toward the player, the chosen action looped */
function ghoulStudio(g,dt){const S=STUDIO;if(S.pause)return;const a=S.anim||'idle';g.k+=dt;
  if(a==='walk'){g.st='walk';g.fr=(g.fr||0)+dt*4}else if(a==='rise'){if(g.st!=='rise'||g.k>GH_RISE+.8){g.st='rise';g.k=0}}
  else if(a==='swipe'){if(g.k>1.2)g.k=0;g.st=g.k<.5?'wind':g.k<.8?'swipe':'walk'}else{g.st='walk';g.fr=0}}
