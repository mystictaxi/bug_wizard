// ---------- Ghoul (crypt undead; owner's design, Dec 10) ----------
// A drowned dead man: a big bare skull (chibi, as everything is) hanging low between sloping shoulders, hollow eyes, a gaping mouth of teeth,
// long stringy black hair, skeletal arms and legs, the rags of a shroud furred green with the crypt's algae and tendrils of it hanging off him.
// They lie under the ankle-deep water in ambushes and rise round you together, a little out of step, silently; they shuffle after you real slow,
// and close in one lunges and grabs you: held, it bites until you shake the stick to tear free. Pixel grid at the player's scale (31 px), lit in hard palette steps by the lights round it, as Worb is (worbLight: a step down on the
// side away from the light, a rim on the outline toward it, black where no light reaches); colours kept by the palette pass (nesKeep).
piece('ghoul',{kind:'creature',bug:'ghoul',place:{forest:()=>ghoulForest()},label:'Ghoul (monastery undead)',studio:['ghoul'],drawnBy:'drawGhoul via ghoulQueue (creatures/undead/ghoul.js)'});
let ghouls=[];/* {x,y,st:'sunk'|'wait'|'rise'|'walk'|'wind'|'lunge'|'hold'|'rec'|'die',k,hp,max,...} */
const GHOUL={v:['.......................|.......KKKKKKKK........|......KhbbbhbbbK.......|..K..KhHbbbbhbbbK...K..|...KhKhHbbbbhbbbK.hK.K.|.K.KhKhbbbbhbbbnhKhK.K.|K.KhhhKbhhbbbbbnhKhhK.K|.KhKKhHKKKKhKKKKhhKKhK.|K..KcCKKKKKbKKKKhKCcK.K|..KcCaKHKfKbbbKbfhKaCcK|..KcAKCKhRbKbKbRKhKAcK.|.KcAaKcKhrKKKKKrhKcKaK.|.KaKKCcKhKbKbKbKhKcKKaK|.KaKnKcCKhKnbnKhKCcKnKa|.a.KbKCcKhKKKKhaKcCKbK.|.a.KnKcCAKbKbKAKCcKKnK.|...KbKcCaKKnKKaKcCKKbK.|.a.KnKCcaCKnKCaCcCKKnK.|...KbKcCaKcKcCaCcCKKbK.|..KnbKCcKcCcKcCKcKKbnK.|..KbKKcKcCKcCKCcKcKKbK.|..K.KKCKaKKCKKaKKCK.K..|..a.a.KcK.KaK.KcK.K.a..|..a...K.a.KnK.Ka...a...|.......a.KnbK.KnbK.a...|.........KnK...KnK.....|........KnaK...KanK....|........KfK.....KfK....|........KnK.....KnK....|.......KnnbK...KbnnK...|.......KKKKK...KKKKK...'.split('|'),
  '.......................|.......KKKKKKKK........|......KbhhbbhbbK.......|..K..KhbbbHbbhhbK...K..|...KhKhbbbHbbhhbK.hK.K.|.K.KhKbhbbbbHbbbK.hK.K.|K.KhhKhbHHbbbhhbbKhhK.K|.KhKKcKbhhbbHbbbhKKKhK.|K..KcCcKhKhbbhKbhKCcK.K|..KcCaKcKh.Kh.KhKcKaCcK|..KcAKcCKH.h..h.KCcKAcK|.KcAaKcCKh.h.KhKhKcKaK.|.KaKKCcCKh.h..h.KcKKaK.|.KaKnKcCcKh.hK.hKCcKnKa|.a.KbKCcCKKcKCcKcCcKbK.|.a.KnKcCcCaKcCaKCcCKnK.|...KbKcCaCcKcCaKcCKKbK.|.a.KnKCcaCcCnCaCcCKKnK.|...KbKcCaKcCnCcaCcKKbK.|..KnbKCcKcCcKcCKcKKbnK.|..KbKKcKcCKcCKCcKcKKbK.|..K.KKCKaKKCKKaKKCK.K..|..a.a.KcK.KaK.KcK.K.a..|..a...K.a.KnK.Ka...a...|.......a.KnbK.KnbK.a...|.........KnK...KnK.....|........KnaK...KanK....|........KfK.....KfK....|........KnK.....KnK....|.......KnnbK...KbnnK...|.......KKKKK...KKKKK...'.split('|'),
  '.......................|.......................|........K.K............|..K...KhKhKKKKKKK......|.K.KhhKhhhKhhbbbbKK....|K.KhKKcCchhhHbbbbbbK...|K.KhCaKcCchhbbbbbbbbK..|..KcAKcCbchhhbbbbbbbK..|..KCaKcCKcchhbbbKKKbK..|..KcAKcCKccChbbKKKKbK..|..KaKcCcKccChKfKbbbbK..|..KaKcCcKccChRbKbKbK...|..Ka.KcCcccCKhrKKKKK...|..a..KcCcccChKbKbKbK...|..a..KCcCccKhKnbnnK....|....KcCcacKaKhKKKK.....|....KcCaCc.a.h.........|....KCcaCcCK.h.........|....KcCaKbKK...........|....KCcKKnK............|...KcCcKKbnK...........|...KcKcCKKnbK..........|...KCKCcCKaKK..........|...a.KcKCKa............|...KnK...KnK.a.........|...KnK...KnK...........|...KaK...KnK...........|...KnK...KaK...........|...KfK...KfK...........|...KnnbK.KnnbK.........|...KKKKK.KKKKK.........'.split('|')],
  /* two tones a material, shadow and lit (as Worb); the shroud is the crypt's own algae greens */
  ramp:{n:['#24202e','#4e4662','#9a90b4','#9a90b4']/* pale, sick lavender skin */,r:['#140c0e','#28181c','#462a2e','#462a2e'],c:['#0e1c10','#1a321e','#2c4a2a','#2c4a2a'],a:['#081808','#103010','#22501f','#22501f'],h:['#08090a','#101214','#282e30','#282e30'],f:['#1a201c','#202622','#343c38','#343c38']},
  key:{n:['n',1],b:['n',2],r:['r',1],R:['r',2],c:['c',1],C:['c',2],a:['a',1],A:['a',2],h:['h',1],H:['h',2],f:['f',2]},c:new Map(),H:31,cx:11};
/* the posed parts, lit as the body is (ghoulArt): 3 the left arm raised, claws spread (4 the same, right); 5 an arm thrust out side on, claws open */
{const armUp=['K...K...K','nK..n..Kn','KnK.n.KnK','.KnKnKnK.','..KnbnK..','...KnK...','...KnK...','..KbK....','..KnK....','.KnK.....','.KcCK....','KcCaCK...','KCcK.a...','.a.a.....'];
  GHOUL.v.push(armUp,armUp.map(r=>[...r].reverse().join('')),['.............K.K','............KnKn','..........KKKnnK','.......KKKnnbnK.','KKKK.KKnnbKKKnnK','KcCcKnnbKK...KnKn','KCcKbnKK......K.K','.KcKKK..........','..a.a...........'].map(r=>r.padEnd(17,'.')))}
/* chunkier (chibi): a bigger head, a wider body, a little taller. The drawn grids stay as they are; chosen columns and rows are doubled (c, r: indices
   in the drawn grid), so every detail keeps its pixels. GHOUL.cm/rm map a drawn-grid index to the doubled one; drawGhoul slices by drawn-grid numbers through them */
GHOUL.dup=[{c:[7,8,16,17],r:[3,5,9,17]},{c:[7,8,16,17],r:[3,5,9,17]},{c:[6,8,12,13,19],r:[5,7,9,18]},{c:[4],r:[4,7]},{c:[4],r:[4,7]},{c:[6,9],r:[4]}];GHOUL.w0=23;GHOUL.cm=[];GHOUL.rm=[];
for(let vi=0;vi<6;vi++){const D=GHOUL.dup[vi],G=GHOUL.v[vi],ix=(n,d)=>{const m=[];let k=0;for(let i=0;i<=n;i++){m.push(i+k);if(d.includes(i))k++}return m};
  GHOUL.cm[vi]=ix(G[0].length,D.c);GHOUL.rm[vi]=ix(G.length,D.r);
  GHOUL.v[vi]=G.flatMap((row,y)=>{const w=[...row].map((ch,x)=>D.c.includes(x)?ch+ch:ch).join('');return D.r.includes(y)?[w,w]:[w]})}
GHOUL.H=GHOUL.v[0].length;GHOUL.cx=GHOUL.cm[0][11];
/* the rise comes in heaves: a lurch up, a hold, another lurch */
function ghoulHeave(q){const n=4,i=Math.min(n-1,Math.floor(q*n)),f=q*n-i;return Math.min(1,(i+Math.sqrt(Math.min(1,f*1.7)))/n)}
/* the pose, in art pixels: torso (tx,ty), the upper body's stoop (lx), the head on its slack neck (hx,hy), the jaw dropped (jo), the arms (hang with a swing aL/aR, or 'up'
   raised and moved by ax,ay), the feet (leg: lift left, lift right, stride front, stride back). A dead thing: the neck lolls, the jaw hangs, a twitch now and then */
function ghoulPose(g,vi){const side=vi===2,T=t+(g.ph??(g.ph=Math.random()*6.283)),st=g.st,Q={tx:0,ty:0,lx:side?1:0,hx:0,hy:0,jo:0,arms:'hang',ax:0,ay:0,aL:[0,0],aR:[0,0],leg:[0,0,0,0]},
    tw=Math.sin(T*.63)>.95?(Math.floor(T*30)&1?1:-1):0,shk=()=>Math.floor(t*24+g.ph*9)&1?1:-1,R=Math.round,sn=Math.sin;
  Q.hx=side?(tw>0?1:0):R(sn(T*1.1)*1.2)+tw;Q.hy=sn(T*2.2)>.75?1:0;Q.jo=sn(T*1.3)>.1?1:0;Q.aL[1]=sn(T*1.1+1)>.7?-1:0;Q.aR[1]=sn(T*1.1+2.6)>.7?-1:0;
  if((st==='walk'||st==='toll'||st==='back'||st==='lure')&&t-(g.mvT||-9)<.25){const c=(g.fr||0)*Math.PI/2,s=sn(c);/* a limping shuffle: lists onto the good leg, drags the other, the head lagging, the arms swinging dead */
    if(side){Q.hx=s>.3?1:0;Q.hy=R(sn(2*c)*.8);Q.leg=[sn(c)>.5?-1:0,0,R(s*1.6),-R(s*1.6)];Q.aL=[R(-s*1.6),0];Q.tx=R(sn(2*c)*.6)}
    else{Q.tx=R(s);Q.ty=Math.abs(s)<.35?1:0;Q.hx=R(sn(c-1.3)*1.6)+tw;Q.leg=[s>.7?-2:s>.25?-1:0,s<-.6?-1:0,0,0];Q.aL=[0,s>.4?-1:0];Q.aR=[0,s<-.4?-1:0]}}
  else if(st==='stir'&&g.k>=0){/* the church's dead turning on you: the first rears and screams, the rest drop their jaws */const k=g.k;if(g.yell&&k>=.2&&k<1.6){Q.arms='up';Q.jo=2;Q.ty=-2;Q.hy=-1;Q.tx=shk()*(t*40&1);if(side){Q.lx=-2;Q.hx=-1;Q.ay=-5;Q.ax=-3}else{Q.ay=-1}}else if(k<.4){Q.jo=2;Q.hy=-1;Q.ty=k<.12?-1:0}else Q.jo=Math.max(Q.jo,1)}
  else if(st==='wind'){/* rears up, arms high, jaw wide, shaking */Q.arms='up';Q.jo=2;Q.ty=-2;Q.hy=-1;Q.tx=shk()*(t*40&1);if(side){Q.lx=-2;Q.hx=-1;Q.ay=-5;Q.ax=-3}else{Q.ay=-1}}
  else if(st==='lunge'){/* thrown at you, claws out */Q.arms='up';Q.jo=2;if(side){Q.lx=3;Q.hx=2;Q.ax=2;Q.leg=[0,-1,2,-1]}else{Q.ty=1;Q.hy=1;Q.ay=3;Q.ax=1;Q.leg=[-1,0,0,0]}}
  else if(st==='hold'){/* clutching, worrying at you; the bite a sharp snap down */const b=t-(g.bk||-9);Q.arms='up';Q.jo=Math.floor(t*11)&1?2:1;Q.hx=side?1:Math.floor(t*7)&1?1:-1;
    if(side){Q.lx=2;Q.ax=0;Q.ay=0}else{Q.ay=4;Q.ax=-1}
    if(b<.3){Q.jo=b<.12?2:0;if(side){Q.hx=3;Q.hy=1}else{Q.hy=2;Q.hx=0;Q.ty=1}}}
  else if(st==='rec'){/* torn off you: staggers, head hanging, wobbling to a stop */const w=Math.max(0,1-g.k/.9);Q.tx=R(sn(g.k*15)*w*1.6);Q.hy=1;Q.jo=1;Q.hx=side?-1:R(sn(g.k*9)*w*2);if(side)Q.lx=w>.5?-1:0;Q.aL=[R(sn(g.k*12)*w*2),0];Q.aR=[0,R(sn(g.k*12+2)*w)]}
  else if(st==='rise'){const q=g.k/GH_RISE;Q.jo=2;if(q<.75){/* the claws break the water first */Q.arms='up';Q.ay=side?-6:-1;Q.ax=side?-2:0;Q.hx=side?0:1;Q.hy=1}else if(q<.9){Q.hx=side?0:-1;Q.hy=1}}
  else if(st==='die'){/* reaching up, jaw wide, shuddering as it goes down */Q.arms='up';Q.jo=2;Q.hy=-1;Q.tx=shk();Q.ay=side?-6:-2;Q.ax=side?-3:-1;if(side){Q.lx=-2;Q.hx=-1}}
  if(g.flash>0&&st!=='die'){/* stung by the flame: the head snaps back */Q.jo=2;if(side)Q.hx-=2;else Q.hy-=1}
  return Q}
function ghoulArt(vi,base,rx,ry,warm,ox=0){const k=vi+'|'+base+'|'+rx+'|'+ry+'|'+warm+'|'+ox;let cv=GHOUL.c.get(k);if(cv)return cv;const G=GHOUL.v[vi],H=G.length,W2=G[0].length;cv=document.createElement('canvas');cv.width=W2;cv.height=H;const g=cv.getContext('2d'),at=(x,y)=>x<0||y<0||x>=W2||y>=H?'.':G[y][x];
  for(let y=0;y<H;y++)for(let x=0;x<W2;x++){const ch=G[y][x];if(ch==='.')continue;let c;
    if(ch==='K'){c='#000000';if(base>-9&&(rx||ry)&&at(x+rx,y+ry)==='.'&&at(x-rx,y-ry)!=='.')c=warm?'#d06a50':'#806bb8'/* the rim: the outline toward the light */}
    else{const[m,st]=GHOUL.key[ch];let s=st+base;if(rx&&(x+ox-GHOUL.cx)*rx<-3)s-=1;/* the side away from the light */c=s<0?'#000000':GHOUL.ramp[m][Math.min(3,s)]}
    g.fillStyle=c;g.fillRect(x,y,1,1)}
  GHOUL.c.set(k,cv);return cv}
/* which view: toward us (0), away (1), side on (2, the grid faces right; mir for left) */
function ghoulView(vx,vy){if(Math.abs(vy)>Math.abs(vx)*.9)return vy>0?[0,0]:[1,0];return[2,vx<0?1:0]}
function ghoulInWater(g){const k=Math.floor(g.x)+Math.floor(g.y)*W;return k>=0&&k<N&&wetD(k)>0}
function drawGhoul(g){if(!fhTint.in&&flameLit(g))return fhTint(g,()=>drawGhoul(g),TS*.75,2.2);if(NESA&&!drawGhoul.k){drawGhoul.k=1;try{nesKeep(()=>drawGhoul(g))}finally{drawGhoul.k=0}return}
  if(g.st==='sunk'||g.st==='wait')return;const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(g.x)-gx0)/u)*u,fy=gy0+Math.round((Y(g.y)+u*6-gy0)/u)*u,H=GHOUL.H,wet=ghoulInWater(g);
  const[vi,mir]=ghoulView(g.fx??0,g.fy??1);let L=worbLight(g.x,g.y,g);{/* brighter than Worb's steps (owner: "they stay dark too long, you have to get right on them with the light"): your torch reaches them a good
     way out (its full reach, not the pool of light on the floor), as long as nothing stands between you */const dT=Math.hypot(LX-g.x,LY-g.y),tc=sightClr(P.x,P.y,g.x,g.y)?Math.max(0,1-dT/9.5)*.5:0,I=Math.max(g.wl?g.wl.I:0,tc),b=I>.22?0:I>.09?-1:I>.025?-2:-9;
    if(b!==L.base){const tw=tc>=(g.wl?g.wl.I:0);L={base:b,rx:b<=-9?0:tw?Math.sign(Math.round(LX-g.x)):L.rx,ry:b<=-9?0:tw?Math.sign(Math.round(LY-g.y)):L.ry,warm:tw?1:L.warm}}}if(g.flash>0&&L.base>-9)L={base:0,rx:0,ry:-1,warm:1}/* caught by the fire: lit from it, rimmed warm */;
  const cv=ghoulArt(vi,L.base,mir?-L.rx:L.rx,L.ry,L.warm),W2=GHOUL.w0,cm=GHOUL.cm[vi],rm=GHOUL.rm[vi],CX=x=>x<0?x:x>=cm.length?x+cm[cm.length-1]-cm.length+1:cm[x],RY=y=>y<0?y:y>=rm.length?y+rm[rm.length-1]-rm.length+1:rm[y];
  /* how far down in the water: rising out of it, sinking back when it dies */
  const sink=g.st==='rise'?Math.round((1-ghoulHeave(Math.min(1,g.k/GH_RISE)))*(H-3)):g.st==='die'?Math.round(Math.min(1,g.k/GH_DIE)*(H-3)):0;
  const Q=ghoulPose(g,vi),x0=px-GHOUL.cx*u,y0=fy-H*u+sink*u,bl=(c,sx,sy,w,h,dx,dy)=>{const a=CX(sx),b=RY(sy);w=CX(sx+w)-a;h=RY(sy+h)-b;if(w>0&&h>0)ctx.drawImage(c,a,b,w,h,x0+(a+dx)*u,y0+(b+dy)*u,w*u,h*u)},
    part=(i,ox,oy,dk)=>{const c=ghoulArt(i,L.base-(dk||0),mir?-L.rx:L.rx,L.ry,L.warm,ox);ctx.drawImage(c,x0+ox*u,y0+oy*u,c.width*u,c.height*u)},hole=(c0,r0,w,h,dx,dy)=>{const a=CX(c0),b=RY(r0);ctx.fillStyle='#000';ctx.fillRect(x0+(a+dx)*u,y0+(b+dy)*u,(CX(c0+w)-a)*u,h*u)};
  ctx.save();ctx.imageSmoothingEnabled=false;if(wet||sink){ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,fy-(wet?8:0)*u+1e4/* waist deep, with the player's (Dec 11) */);ctx.clip()}/* cut at the waterline: his feet are under it, as the player's are */
  if(mir){ctx.translate(px*2,0);ctx.scale(-1,1)}
  const{tx,ty,lx,hx,hy,jo,arms,ax,ay,aL,aR,leg}=Q,up=arms!=='hang';
  if(vi<2){/* toward us or away: legs, torso, the arms hanging at its sides (or raised), the head on its slack neck, the jaw dropping */
    bl(cv,0,23,12,8,0,leg[0]);bl(cv,12,23,W2-12,8,0,leg[1]);
    if(ty<0)bl(cv,5,20,14,3,tx,0);bl(cv,0,9,W2,3,tx+lx,ty);bl(cv,5,12,14,11,tx,ty);
    if(!up){bl(cv,0,12,5,11,tx+aL[0],ty+aL[1]);bl(cv,19,12,W2-19,11,tx+aR[0],ty+aR[1])}
    const HX=tx+lx+hx,HY=ty+hy,armsUp=()=>{if(up){part(3,-3-ax+tx,RY(13+ay)-15+ty,vi);part(4,CX(W2-7+ax)+tx,RY(13+ay)-15+ty,vi)}};
    if(vi===1)armsUp();/* seen from behind his raised arms are beyond the head */
    if(vi===0){bl(cv,0,3,5,6,HX,HY);bl(cv,18,3,W2-18,6,HX,HY)/* the scraggly hair sticking out */;bl(cv,5,0,13,12,HX,HY);bl(cv,5,12,4,3,HX,HY);bl(cv,16,12,2,3,HX,HY);if(jo)hole(10,12,5,jo,HX,HY);bl(cv,9,12,7,3,HX,HY+jo)}
    else{bl(cv,0,3,5,6,HX,HY);bl(cv,18,3,W2-18,6,HX,HY);bl(cv,5,0,13,15,HX,HY)}
    if(vi===0)armsUp()}
  else{/* side on (facing right): the far arm, legs striding, the stooped body, the head thrust out, the near arm */
    if(up)part(5,CX(4+ax)+tx+lx,RY(10+ay)+ty,1);
    bl(cv,0,23,8,8,leg[2],leg[0]);bl(cv,8,23,W2-8,8,leg[3],leg[1]);
    if(ty<0)bl(cv,0,20,9,3,tx,0);bl(cv,0,0,10,15,tx+lx,ty);bl(cv,0,15,9,8,tx,ty);bl(cv,9,15,W2-9,3,tx,ty);if(!up)bl(cv,9,18,W2-9,5,tx+aL[0],ty+aL[1]);
    const HX=tx+lx+hx,HY=ty+hy;bl(cv,10,0,W2-10,13,HX,HY);bl(cv,10,13,3,2,HX,HY);if(jo)hole(14,13,5,jo,HX,HY);bl(cv,13,13,7,2,HX,HY+jo);
    if(up)part(5,CX(5+ax)+tx+lx,RY(12+ay)+ty,0)}
  ctx.restore();
  if(g.hp<g.max&&g.st!=='die'&&!skulls.some(e=>!e.studio&&g.y<e.y+.3&&e.y-g.y<7&&Math.abs(g.x-e.x)<3.6)/* hidden behind the great head: no bar over it */)(draw.fbars||(draw.fbars=[])).push([px,y0-u*2,Math.max(0,g.hp/g.max)])}
function ghoulQueue(vis){for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&vis(g.x,g.y)&&SEEN(g.x,g.y,g))draw.dq.push([depthRow(g.x,g.y),()=>drawGhoul(g),g.x,g.y])}/* in the depth pass at its own row */
// your flame reads over a ghoul (owner, Dec 10): the stream's rows north of a ghoul's row went down before it in the depth pass and it hid them;
// lay those rows again, cut to the ghoul's own shape (drawn into a mask), so the flame crosses its body but nothing beside it (a pillar, the player)
function ghoulFlameOver(){if(FJ.empty||!ghouls.length)return;fjRender();if(!FJ.bb)return;const u=Math.max(1,Math.round(TS/16)),[x0,y0,bw,bh]=FJ.bb,cv=ctx.canvas,T=ctx.getTransform();
  let M=ghoulFlameOver.m;if(!M){M=ghoulFlameOver.m=document.createElement('canvas');M.g=M.getContext('2d')}if(M.width!==cv.width||M.height!==cv.height){M.width=cv.width;M.height=cv.height}const g2=M.g;
  for(const g of ghouls){if(g.st==='sunk'||g.st==='wait'||g.st==='gone')continue;const r=depthRow(g.x,g.y),rows=FJ.rows.filter(o=>o.r>=0&&o.r<r);if(!rows.length)continue;
    const px=X(g.x),fy=Y(g.y)+u*6,bx=px-u*13,by=fy-u*(GHOUL.H+3),bW=u*26,bH=u*(GHOUL.H+4);if(bx+bW<x0/dpr||bx>(x0+bw)/dpr||by+bH<y0/dpr||by>(y0+bh)/dpr)continue;
    g2.setTransform(1,0,0,1,0,0);g2.globalCompositeOperation='source-over';g2.clearRect(0,0,M.width,M.height);g2.setTransform(T);g2.imageSmoothingEnabled=false;
    const sv=ctx;ctx=g2;drawGhoul.k=1;try{drawGhoul(g)}finally{drawGhoul.k=0;ctx=sv}
    g2.globalCompositeOperation='source-in';g2.globalAlpha=1;for(const o of rows)g2.drawImage(o.cv,x0/dpr,y0/dpr,bw/dpr,bh/dpr);g2.globalCompositeOperation='source-over';
    ctx.save();ghoulCut(ctx,g);ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;const dx=Math.floor(T.a*bx+T.e),dy=Math.floor(T.d*by+T.f),dw=Math.ceil(T.a*bW),dh=Math.ceil(T.d*bH);ctx.drawImage(M,dx,dy,dw,dh,dx,dy,dw,dh);ctx.restore()}}
/* drawn over him: ghouls just south of him, and one biting him from beside or in front (from behind it stays behind him) */function ghoulFront(){if(P.grabbed||P.fly)return;for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&(ghoulHolds(g)&&!P.cocoon&&g.y>P.y-.2||g.y>P.y&&g.y-P.y<3&&Math.abs(g.x-P.x)<2.6)){ctx.save();ghoulCut(ctx,g);drawGhoul(g);ctx.restore()}}
/* the redraws over the player and the flame (ghoulFront, ghoulFlameOver) come after the depth pass: cut out every column standing south of the
   ghoul, or it is painted over the pillar that hides it (owner, Dec 11: ghouls clipped through the columns) */
function ghoulCut(c,g){const u=Math.max(1,Math.round(TS/16));let any=0;c.beginPath();c.rect(-1e4,-1e4,3e4,3e4);
  for(const S of L1C){const f=supFront(S);if(f<=g.y+.05||f-g.y>6)continue;const sp=supSpan(S),cx=X(S.x+sp/2),hw=sp*TS*.6+u*2;if(Math.abs(X(g.x)-cx)>hw+u*14)continue;
    const base=Y(f)+u*2,top=base-(S.hv||S.h)*TS-u*6;c.rect(cx-hw,top,hw*2,base-top);any=1}
  if(any)c.clip('evenodd');return any}/* one standing just south of the player is drawn again over him */
const GH_RISE=1.7,GH_DIE=1.4,GH_SLOW=.4/* real slow until close (owner) */,GH_LUNGE=5.2,GH_REACH=2.4,GH_HP=15/* half (owner, Dec 11) */,GH_WAKE=3.4,GH_SHAKE=6;
/* where they lie: in ambushes (owner: "they rise in groups... always multiple, from different directions"): a spot in the water well away from the start,
   and three or four round it, 3 to 4.5 tiles out, spread round the circle; each ambush at least 16 tiles from the next */
const GH_GAP=1.15/* how close two walking dead come: nearer, one stood inside the other */
function ghoulPlace(){ghouls=[];P.gheld=null;P.gx=[];if(!CRY)return;const cand=[],wet=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*W;return k>=0&&k<N&&CRY.d[k]&&!solid[k]};
  for(let k=0;k<N;k++){if(!CRY.d[k]||solid[k])continue;const x=k%W+.5,y=((k/W)|0)+.5;if(Math.hypot(x-SX,y-SY)<16)continue;{const ab=L1.abR&&L1.abR(x,y);if(!ab||!/^ab_(cloister|garth|alley|night)$/.test(ab))continue}/* the abbey's rooms keep their own dead; the maze is empty until you find the head (cryptMazeRise) */if((CRY.sw||[]).some(S=>{const[rx,ry,rw,rh]=S.rect;return x>rx-3&&x<rx+rw+3&&y>ry-3&&y<ry+rh+3}))continue;/* the flooded halls raise their own (crySwarmTick) */cand.push([x,y])}
  const amb=[];for(let tr=0;tr<3000&&amb.length<13&&cand.length;tr++){const[cx,cy]=cand[Math.floor(Math.random()*cand.length)];if(amb.some(a=>Math.hypot(a.x-cx,a.y-cy)<11))continue;/* packs all through the crypt (owner, Dec 11: more ghouls) */
    const n=Math.random()<.5?4:5,a0=Math.random()*6.283,mem=[];for(let i=0;i<n;i++){for(let q=0;q<12;q++){const a=a0+i*6.283/n+rnd(-.4,.4),r=rnd(3,4.5),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(wet(x,y)&&ghoulFree(x,y)&&sightClr(cx,cy,x,y)&&!mem.some(m=>Math.hypot(m.x-x,m.y-y)<1.6)){mem.push({x,y});break}}}
    if(mem.length<3)continue;const A={x:cx,y:cy,sprung:0};amb.push(A);for(const m of mem)ghouls.push({x:m.x,y:m.y,amb:A,st:'sunk',k:0,hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:0,fy:1,fr:0,gr:rnd(2,5),bt:rnd(1,4)})}cryptHorde()}
/* a test in the forest: two small loose packs a short walk from where you come in, standing about */
const GH_FOREST={PACKS:2,PER:3,NEAR:8,FAR:16};
function ghoulForest(){const G=gard;if(!G||!G.forest||G.crag||G.road)return;const[sx,sy]=L1.start,ok=(x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X0=Math.floor(x)+i,Y0=Math.floor(y)+j,k=X0+Y0*W;if(X0<0||Y0<0||X0>=W||Y0>=H||solid[k]||wetTile(X0,Y0)||(lvl&&lvl[k])||(LDG&&LDG.F[k]))return false}return true},c=[];
  for(let y=Math.floor(sy-GH_FOREST.FAR);y<=sy+GH_FOREST.FAR;y++)for(let x=Math.floor(sx-GH_FOREST.FAR);x<=sx+GH_FOREST.FAR;x++){const d=Math.hypot(x+.5-sx,y+.5-sy);if(d>=GH_FOREST.NEAR&&d<=GH_FOREST.FAR&&ok(x+.5,y+.5))c.push([x+.5,y+.5])}
  const hubs=[];for(let tr=0;tr<400&&hubs.length<GH_FOREST.PACKS&&c.length;tr++){const h=c[Math.floor(Math.random()*c.length)];if(hubs.every(o=>Math.hypot(o[0]-h[0],o[1]-h[1])>8))hubs.push(h)}
  for(const[hx,hy]of hubs)for(let q=0,tr=0;q<GH_FOREST.PER&&tr<60;tr++){const x=hx+rnd(-1.6,1.6),y=hy+rnd(-1.6,1.6);if(!ok(x,y)||ghouls.some(g=>Math.hypot(g.x-x,g.y-y)<.9))continue;const a=Math.random()*6.283;ghouls.push({x,y,st:'walk',k:0,hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:Math.cos(a),fy:Math.sin(a),fr:0,gr:rnd(2,5),bt:rnd(1,4)});q++}}
function ghoulRing(g){if(CRY)(CRY.wr||(CRY.wr=[])).push({x:g.x,y:g.y+.2,b:t})}
/* more than one can have you (Gage, Dec 13: don't get pinned in a crowd): the first is P.gheld, the rest hang on in P.gx, each biting */
/* the dead are drawn to light: a lit wall torch or hearth in sight, nearer to it than you are, and you not right on it, turns it from you;
   it wades over and stands under the flame, staring up, till you come close, hurt it, or the light goes (owner: light a sconce to draw them off) */
const GH_LURE={R:9/* how far it sees a light */,NEAR:2.6/* you this close and in sight: it comes for you anyway */,CHK:.5};
function ghoulLights(){const L=[];for(const s of scons())if(s.lit)L.push({x:s.lx,y:s.ly+.4,s});for(const h of hearths)if(h.lit)L.push({x:h.x,y:h.y+.6,s:h});return L}
function ghoulLureFind(g,d){if(d<GH_LURE.NEAR+.5)return null;let best=null,bd=GH_LURE.R;for(const L of ghoulLights()){const e=Math.hypot(L.x-g.x,L.y-g.y);if(e<bd&&e<d&&sightClr(g.x,g.y,L.x,L.y)){bd=e;best=L}}return best}
const GH_MAXHOLD=3;function ghoulHolds(g){return P.gheld===g||!!(P.gx&&P.gx.includes(g))}
function ghoulLetGo(g){if(P.gx){const i=P.gx.indexOf(g);if(i>=0)P.gx.splice(i,1)}if(P.gheld===g){P.gheld=null;if(P.gx&&P.gx.length){/* the next one still has you */P.gheld=P.gx.shift();P.ghN=0;P.ghA=null}else P.inv=Math.max(P.inv,1)}}
function ghoulLetGoAll(){const hs=[P.gheld,...(P.gx||[])].filter(Boolean);P.gx=[];P.gheld=null;if(hs.length)P.inv=Math.max(P.inv,1);return hs}
function hurtGhoul(g,d){if(g.st==='sunk'||g.st==='wait'||g.st==='die'||g.st==='rise'&&g.k<.4)return;g.hp-=d;g.flash=.1;if(g.hp<=0){ghoulLetGo(g);g.st='die';g.k=0;bigKills++;bestNote('ghoul');fuelKillDrop(g.x,g.y);sfx('gdie');ghoulRing(g);award('ghoul');burst(g.x,g.y-.6,26,'#22501f',5);burst(g.x,g.y-.6,12,'#9a90b4',4)}}
function ghoulJet(j){for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die'&&Math.hypot(g.x-j.x,g.y-.3-j.y)<.6&&(g._fh=t))hurtGhoul(g,.25*FHEAT())}
/* a bomb (owner, Dec 11: bombs hurt ghouls): 12 of its 15, thrown back up to a tile and staggered; one holding you lets go */
function ghoulBomb(cx,cy,tx,ty){for(const g of ghouls){if(g.st==='sunk'||g.st==='wait'||g.st==='die'||!inArea(g.x,g.y,tx,ty))continue;
  if(ghoulHolds(g))ghoulLetGo(g);hurtGhoul(g,12);if(g.st==='die')continue;g.st='rec';g.k=0;g.cd=Math.max(g.cd||0,1.6);
  const dx=g.x-cx,dy=g.y-cy,l=Math.hypot(dx,dy)||1;for(let s=1;s>0;s-=.25){const nx=g.x+dx/l*s,ny=g.y+dy/l*s;if(ghoulFree(nx,ny)){g.x=nx;g.y=ny;break}}}}
function ghoulFree(x,y){const r=.3;for(const[a,c]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const i=Math.floor(x+a),j=Math.floor(y+c);if(!isSolid(i,j))continue;
    const q=typeof bodyAt!=='undefined'&&bodyAt&&i>=0&&j>=0&&i<W&&j<H?bodyAt[i+j*W]:-1,b=q>=0&&bodies[q];if(b&&!b.dead&&!b.burn)continue/* a loose piece blocks by its own outline (below), not by the tiles it covers, so a ghoul stays right against it as it moves */;return false}
  if(typeof bodies!=='undefined'&&bodies.length&&bodyInit.f===furn)for(const b of bodies)if(!b.dead&&!b.burn&&Math.abs(b.cx-x)<b.w+b.h&&Math.abs(b.cy-y)<b.w+b.h&&boxCircle(bodyBox(b),x,y,r))return false;return true}
/* held: the ghoul has you and bites; shake the stick back and forth to tear free (each sharp swing of the stick the other way counts) */
function ghoulHeld(dt){if(P.gx&&P.gx.length){P.gx=P.gx.filter(o=>o.st==='hold');if(!P.gheld&&P.gx.length)P.gheld=P.gx.shift()}const g=P.gheld;if(!g)return;if(state!=='play'||g.st!=='hold'){ghoulLetGo(g);return}P.vx=P.vy=0;
  if(P.gx)for(const o of P.gx){o.bite=(o.bite||0)-dt;if(o.bite<=0){o.bite=1.1+rnd(0,.3);o.bk=t;sfx('squish');P.inv=0;hurtPlayer(1)}}/* the others bite too */
  const ix=P.inx||0,iy=P.iny||0,l=Math.hypot(ix,iy);if(l>.5){const a=Math.atan2(iy,ix);if(P.ghA==null)P.ghA=a;else{let d=Math.abs(a-P.ghA);if(d>Math.PI)d=6.283-d;if(d>2){P.ghA=a;P.ghN=(P.ghN||0)+1;shake=Math.max(shake,.12);burst(P.x,P.y-.3,3,'#22501f',2)}else if(d>1.2)P.ghA=a/* a new way to shake from (he was holding down when grabbed, then shakes left-right): count from there */}}
  if((P.ghN||0)>=GH_SHAKE){/* torn free of all of them at once, the same shaking however many have you: they stumble back */for(const o of ghoulLetGoAll()){const d=Math.hypot(o.x-P.x,o.y-P.y)||1,nx=o.x+(o.x-P.x)/d,ny=o.y+(o.y-P.y)/d;if(ghoulFree(nx,ny)){o.x=nx;o.y=ny}o.st='rec';o.k=0;o.cd=2.2}P.inv=Math.max(P.inv,1.2);sfx('free');return}
  g.bite=(g.bite||0)-dt;if(g.bite<=0){g.bite=1.1;g.bk=t;sfx('squish');P.inv=0;hurtPlayer(1);shake=Math.max(shake,.2)}}
function ghoulUpdate(dt){if(!ghouls.length){P.gheld=null;P.gx=[];return}
  ghoulPackTick(dt);/* who goes where in each pack (ghoul-pack.js) */
  for(const g of ghouls){g.flash-=dt;if(g.eaten)continue;/* on the head's tongue */
    if(g.studio){ghoulStudio(g,dt);continue}
    const d=Math.hypot(P.x-g.x,P.y-g.y),fi=fidx(g.x,g.y);
    if(g.horde&&cryptLeash(g,dt)){if(fi>=0&&fire[fi]>0)hurtGhoul(g,3*dt);continue}/* turned back at the church's edge */
    if(g.horde&&cryptHordeStep(g,dt,d)){if(fi>=0&&fire[fi]>0)hurtGhoul(g,3*dt);continue}/* the abbey's dead, at prayer or wading to the bell (crypt-bell.js) */
    if(g.st==='sunk'){/* a bubble now and then breaks the surface over it: the only sign */if(d<11&&(g.bt-=dt)<=0){g.bt=rnd(2.5,5);ghoulRing(g)}
      const A=g.amb;if(state==='play'&&A&&!A.sprung&&Math.hypot(P.x-A.x,P.y-A.y)<GH_WAKE){/* the whole ambush comes up round you, a little out of step, silently */A.sprung=1;const mem=ghouls.filter(o=>o.amb===A&&o.st==='sunk');mem.sort(()=>Math.random()-.5);/* one after another, never all at once; and a group sprung on the heels of another waits its turn */const t0=Math.max(.1,(ghoulPlace.nx||0)-t);let at=t0;mem.forEach((o,i)=>{o.st='wait';o.k=-at;at+=rnd(.45,.85)});ghoulPlace.nx=t+at+.4}
      continue}
    if(g.st==='wait'){g.k+=dt;if(g.k>=0){g.st='rise';g.k=0;ghoulRing(g);burst(g.x,g.y,14,'#3a5a44',3)}continue}
    if(fi>=0&&fire[fi]>0)hurtGhoul(g,3*dt);
    g.k+=dt;
    if(g.st==='die'){if(g.k>=GH_DIE)g.gone=1;continue}
    if(g.st==='rise'){g.fx=P.x-g.x;g.fy=P.y-g.y;if(g.k>=GH_RISE){g.st='walk';g.k=0;g.gr=rnd(1,3);g.cd=rnd(0,.8)}if(Math.random()<dt*3)ghoulRing(g);continue}
    if(g.st==='hold'){if(!ghoulHolds(g)){g.st='rec';g.k=0;g.cd=2;continue}const a=Math.atan2(g.y-P.y,g.x-P.x);{const hx=P.x+Math.cos(a)*.55,hy=P.y+Math.sin(a)*.55;/* clinging on, it never steps into a pillar or wall */if(ghoulFree(hx,hy)){g.x=hx;g.y=hy}else{if(ghoulFree(hx,g.y))g.x=hx;if(ghoulFree(g.x,hy))g.y=hy}}g.fx=P.x-g.x;g.fy=P.y-g.y;continue}
    if((g.gr-=dt)<=0){g.gr=rnd(3,6);if(d<12)sfx('groan')}
    g.cd-=dt;
    if(d<.75&&d>0){/* never inside you: one that isn't holding you stands off */const p=.75-d,nx=g.x-(P.x-g.x)/d*p,ny=g.y-(P.y-g.y)/d*p;if(ghoulFree(nx,ny)){g.x=nx;g.y=ny}}
    if(g.st==='walk'&&!ghoulHolds(g)&&(g.lch=(g.lch||0)-dt)<=0){g.lch=GH_LURE.CHK+Math.random()*.2;const L=ghoulLureFind(g,d);if(L){g.st='lure';g.lure=L;g.lhp=g.hp}}
    if(g.st==='lure'){const L=g.lure;if(!L||!L.s.lit||g.hp<g.lhp||d<GH_LURE.NEAR&&sightClr(g.x,g.y,P.x,P.y)){g.st='walk';g.lure=null;g.lch=1.5}
      else{const e=Math.hypot(L.x-g.x,L.y-g.y);if(e>1.1){const ff=L.s.ff||(L.s.ff=new Int16Array(N),buildFieldH(L.s.ff,Math.floor(L.x),Math.floor(L.y)),L.s.ff),[sx,sy]=cryptFieldStep(ff,g.x,g.y)||dirTo(g.x,g.y,L.x,L.y)/* its own way round to the light */;g.fx=sx;g.fy=sy;const s2=GH_SLOW*dt,nx=g.x+sx*s2,ny=g.y+sy*s2;if(ghoulFree(nx,g.y))g.x=nx;if(ghoulFree(g.x,ny))g.y=ny;g.fr=(g.fr||0)+dt*2;g.mvT=t}else{g.fx=L.x-g.x;g.fy=-1/* stares up at the flame */}
        for(const o of ghouls)if(o!==g&&o.st!=='sunk'&&o.st!=='die'&&o.st!=='wait'){const dx=g.x-o.x,dy=g.y-o.y,dd=Math.hypot(dx,dy);if(dd<GH_GAP&&dd>0){const p=(GH_GAP-dd)*.5,nx=g.x+dx/dd*p,ny=g.y+dy/dd*p;if(ghoulFree(nx,ny)){g.x=nx;g.y=ny}}}}}
    else if(g.st==='walk'){g.arT=Math.max(0,(g.arT||0)-dt);const[sx,sy]=g.arT>0?steerH(g.x,g.y,P.x,P.y)/* gave up on a piece it can't move alone: round it */:ghoulPackSteer(g)/* its own place in the pack */;g.fx=sx;g.fy=sy;if(d>.8){const s=GH_SLOW*(g.horde?BELL.FAST:1)/* the church's dead: quicker than the rest */*(g.pk?g.pk.slow:1)/* the one out in front holds back for the rest */*dt,nx=g.x+sx*s,ny=g.y+sy*s,ox=g.x,oy=g.y;let bl=0;if(ghoulFree(nx,g.y))g.x=nx;else bl=1;if(ghoulFree(g.x,ny))g.y=ny;else bl=1;if(bl){shoveProbe(g,.3,sx,sy,1,dt)/* furniture in the way: it leans on it */;g.stk=Math.hypot(g.x-ox,g.y-oy)<s*.3?(g.stk||0)+dt:Math.max(0,(g.stk||0)-dt)/* only while it gets nowhere: a piece that gives keeps it pushing */;if(g.stk>1.5){g.stk=0;g.arT=2.5}}else g.stk=Math.max(0,(g.stk||0)-dt*2);g.fr=(g.fr||0)+dt*2;g.mvT=t}/* its rings and the stirred scum come from the water's own pass (cryWaders) */
      for(const o of ghouls)if(o!==g&&o.st!=='sunk'&&o.st!=='die'&&o.st!=='wait'){const dx=g.x-o.x,dy=g.y-o.y,dd=Math.hypot(dx,dy);if(dd<GH_GAP&&dd>0){const p=(GH_GAP-dd)*.5,nx=g.x+dx/dd*p,ny=g.y+dy/dd*p;if(ghoulFree(nx,ny)){g.x=nx;g.y=ny}}}
      if(d<GH_REACH&&g.cd<=0&&(!P.gheld||1+(P.gx?P.gx.length:0)<GH_MAXHOLD)&&!ghoulHolds(g)&&sightClr(g.x,g.y,P.x,P.y)){g.st='wind';g.k=0;g.fx=P.x-g.x;g.fy=P.y-g.y}}
    else if(g.st==='wind'){g.fx=P.x-g.x;g.fy=P.y-g.y;if(g.k>=.28){g.st='lunge';g.k=0;sfx('gswipe');const l=Math.hypot(g.fx,g.fy)||1;g.lx=g.fx/l;g.ly=g.fy/l}}
    else if(g.st==='lunge'){/* a quick lunge with its arms: if it reaches you it has you */const s=GH_LUNGE*dt,nx=g.x+g.lx*s,ny=g.y+g.ly*s;if(ghoulFree(nx,g.y))g.x=nx;if(ghoulFree(g.x,ny))g.y=ny;g.fr=(g.fr||0)+dt*8;
      if(Math.hypot(P.x-g.x,P.y-g.y)<.75&&P.gheld&&!ghoulHolds(g)&&1+(P.gx?P.gx.length:0)<GH_MAXHOLD&&!P.fly&&!P.grabbed&&state==='play'){/* you are already held: it takes hold too */g.st='hold';g.k=0;g.bite=.6;(P.gx||(P.gx=[])).push(g);shake=Math.max(shake,.3)}
      else if(Math.hypot(P.x-g.x,P.y-g.y)<.75&&!P.gheld&&P.inv<=0&&!P.fly&&!P.grabbed&&state==='play'){g.st='hold';g.k=0;g.bite=.45;P.gheld=g;P.ghN=0;P.ghA=null;shake=Math.max(shake,.3);if(!ghoulHeld.told){ghoulHeld.told=1;showBanner('GRABBED','shake the stick to tear free','#c8d0a0')}}
      else if(g.k>=.42){g.st='rec';g.k=0;g.cd=1.6}}
    else if(g.st==='rec'){if(g.k>=.9){g.st='walk';g.k=0}}}
  ghoulHeld(dt);ghouls=ghouls.filter(g=>!g.gone)}
/* the studio's ghoul: pinned, turned toward the player, the chosen action looped */
function ghoulStudio(g,dt){const S=STUDIO;if(S.pause)return;const a=S.anim||'idle';g.k+=dt;
  if(a==='walk'){g.st='walk';g.fr=(g.fr||0)+dt*2;g.mvT=t}else if(a==='rise'){if(g.st!=='rise'||g.k>GH_RISE+.8){g.st='rise';g.k=0}}
  else if(a==='grab'){if(g.k>1.4)g.k=0;g.st=g.k<.28?'wind':g.k<.7?'lunge':'rec'}else if(a==='bite'){if(g.k>1.1){g.k=0;g.bk=t}g.st='hold'}else if(a==='die'){if(g.st!=='die'||g.k>GH_DIE+.8){g.st='die';g.k=0}}else{g.st='walk';g.fr=0}}
