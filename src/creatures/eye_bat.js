// EYE BAT (the thief's cave, fungal highlands; design bible: the thief's cave). A big cave bat with no head at all: a furred, headless
// trunk that ends in a rounded stump at the shoulders, one huge eye set in its belly, and long hooked talons hanging under it. It flies
// upright, wings spread out to the sides, so the eye faces whatever it is after. The thief is one of them, bigger (big:1). Muted dusky fur,
// darker membrane wings, bone-grey talons, a sickly pale-gold eye with a dark slit; lit in palette steps like the salamander (pmLit).
piece('eye_bat',{kind:'creature',bug:'ebat',ord:6,place:{forest:()=>ebatPlace()},label:'Eye bat',nostudio:'checked in tools/capture (eye-bat-fountain.json); flies as a dragonfly (dflies, bat:1)',drawnBy:'drawEbat via drawDfly (creatures/eye_bat.js)'});
const EB={HP:3/* takes a few more hits than a dragonfly */,PERCH:38/* sat on the fountain figure's hood, art px up */,WAKE:1.6/* tiles past the fountain's rim that wake it */,HOME:14/* run further than this from the fountain and it goes back up */,SC:1,BIG:1.3/* the thief */,Z:12/* flying at his shoulder, art px */,c:new Map(),g:new Map()};
const EB_RAMP={f:['#0c0a0c','#241c20','#3a2e30','#4e3e3c']/* fur: dusky grey-brown */,d:['#0a080a','#1a1416','#2a2124','#362a2c']/* its darker blotches */,w:['#060408','#140f18','#1e1624','#2a2030']/* the wing membrane, darker */,
  a:['#0c0a0c','#2a2124','#3e3234','#4e3e3c']/* the arm and finger bones along the wing, the fur's colour so they show on the membrane */,t:['#0c0a0a','#1e1a18','#3a342c','#4a4438']/* talons and thumb claws: bone grey */,
  e:['#3a2a10','#8a7430','#a08a3c','#bca456']/* the eye: a sickly pale gold */,i:['#4a1410','#6e2416','#8a3a1e','#8a3a1e']/* its iris, dark amber-red */,p:['#000000','#000000','#000000','#000000']/* the slit */,
  l:['#0c0a0c','#1e171a','#2e2224','#3a2c2e']/* the lid round the eye */};
/* the bat in its own space (x forward = where the belly eye looks, y to its right, z up, art px, z 0 at the middle of the trunk).
   fr: the wing beat 0..2 (up, level, down); shut: the eye closed (a lid over it) */
function ebatParts(fr,shut){const P=[];
  /* the trunk: upright, furred (patchy, a darker fur in blotches), a rounded stump at the top where a head should be */
  P.push({x:0,y:0,z:0,a:3.4,b:5,c:7,m:'f',mot:2,m2:'d',g:'b',under:1});P.push({x:-.4,y:0,z:5.4,a:2.8,b:4,c:2.4,m:'f',mot:2,m2:'d',g:'b'});
  for(const s of[-1,1])P.push({x:-.2,y:s*4.4,z:3.8,a:2.2,b:2,c:2,m:'f',g:'b'});/* the shoulders the wings hang from */
  /* the eye: huge, in the belly, a lid all round it */
  /* the eyeball bulges well out of the belly; it gazes a little up, so seen from above the iris sits in the middle of it */
  P.push({x:2.4,y:0,z:-.4,a:1.6,b:4.7,c:5.1,m:'l',under:1});
  if(shut){P.push({x:3,y:0,z:-.4,a:3,b:3.9,c:4.3,m:'l',under:1});P.push({x:5.9,y:0,z:2.4,a:.4,b:3,c:.4,m:'p',under:1,flat:1})/* the lids pressed shut over the bulge */}
  else{P.push({x:3,y:0,z:-.4,a:3,b:3.9,c:4.3,m:'e',under:1});P.push({x:5.7,y:0,z:2.6,a:.7,b:1.7,c:2.3,m:'i',under:1,flat:1});P.push({x:6.2,y:0,z:2.8,a:.35,b:.45,c:1.9,m:'p',under:1,flat:1})}
  /* thin legs hang under it, each ending in two long talons that hook forward */
  for(const s of[-1,1]){for(let q=0;q<=1;q+=.25)P.push({x:q*.3,y:s*(2.2+q*.6),z:-6.6-q*2.6,a:.6,b:.6,c:.7,m:'f',under:1});
    for(const c of[-1,1]){const ty=s*2.8+c*.9;for(let q=0;q<=1;q+=.125){const an=q*Math.PI*.9;P.push({x:.3+Math.sin(an)*2.2,y:ty,z:-9.6-Math.sin(an*.55)*2.6+(q>.7?(q-.7)*3:0),a:.3,b:.3,c:.35,m:'t',under:1})}}}
  /* the wings, spread out to the sides: the arm runs up from the shoulder to the wrist, three long fingers fan out and down from it to the
     tips, and the membrane hangs between them, its trailing edge bowed up between each finger tip (the scallops). The beat raises or drops
     the whole outer wing and sweeps it a little forward on the down stroke */
  const lift=[6,0,-5][fr],sweep=[-1,0,1.6][fr];
  for(const s of[-1,1]){const at=(y,z)=>({y:s*y,z:z+lift*Math.max(0,(y-5)/21)}),xs=y=>-1-(y-5)/21*7+sweep*Math.max(0,(y-5)/21)/* swept back: from the side the wings trail behind */;
    const sh=[5,4],wr=[12,10],tips=[[26,4],[23,-3],[17,-7]],root=[6,-6];/* shoulder, wrist, finger tips (outer to inner), where the membrane meets the body */
    const bone=(A,B,m)=>{const n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/1.2);for(let i=0;i<=n;i++){const y=A[0]+(B[0]-A[0])*i/n,z=A[1]+(B[1]-A[1])*i/n,q=at(y,z);P.push({x:xs(y)+.3,y:q.y,z:q.z,a:.7,b:.8,c:.7,m,g:'w'+s})}};
    /* the membrane: fill each panel (wrist, one tip, the next tip) and the last (wrist, inner tip, root), bowing the far edge in */
    const panel=(A,B,C)=>{for(let i=0;i<=10;i++)for(let j=0;j<=10-i;j++){const k=10-i-j,u=i/10,v=j/10,w=k/10;let y=A[0]*w+B[0]*u+C[0]*v,z=A[1]*w+B[1]*u+C[1]*v;
      if(w<.18){const e=Math.sin(Math.PI*u/(u+v||1))*(.18-w)/.18*4.2;y-=(B[0]-A[0]>0?1:0)*0;z+=e}/* the scallop: the free edge bows up toward the wrist */
      const q=at(y,z);P.push({x:xs(y),y:q.y,z:q.z,a:.9,b:1,c:.9,m:'w',g:'w'+s})}};
    panel(wr,tips[0],tips[1]);panel(wr,tips[1],tips[2]);panel(wr,tips[2],root);panel(sh,wr,root);
    bone(sh,wr,'a');for(const T of tips)bone(wr,T,'a');bone(sh,[wr[0]+1,wr[1]],'a');
    const q=at(wr[0],wr[1]+1.6);P.push({x:xs(wr[0])+.8,y:q.y,z:q.z,a:.5,b:.5,c:1.1,m:'t'})}/* the thumb claw at the wrist */
  return P}
function ebatGrid(v,fr,shut,big){const k=v+'|'+fr+'|'+shut+'|'+big;let G=EB.g.get(k);if(!G){const K=big?EB.BIG:EB.SC,Ps=ebatParts(fr,shut);for(const q of Ps){q.x*=K;q.y*=K;q.z*=K;q.a*=K;q.b*=K;q.c*=K}
  G=pmGrid(Ps,PM_ANG[v],80,64,40,34,{step:1.8});EB.g.set(k,G)}return G}
function ebatArt(v,mir,fr,shut,big,L){const k=v+'|'+mir+'|'+fr+'|'+shut+'|'+big+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=EB.c.get(k);if(c)return c;if(EB.c.size>600)EB.c.clear();
  c=pmLit(ebatGrid(v,fr,shut,big),EB_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,{c:40,band:6},null,null,mir);EB.c.set(k,c);return c}
function drawEbat(e){if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawEbat(e),TS*1.2,1.8);if(NESA&&!drawEbat.k){drawEbat.k=1;try{nesKeep(()=>drawEbat(e))}finally{drawEbat.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*4-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0;
  const z=Math.round(e.z??EB.Z),fr=e.fr!=null?e.fr:Math.floor(t*8+(e.ph||0))%3;
  ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow under it (enemies cast none) */
  let L=pmLight(e);if(e.st==='perch'&&!UNLIT&&Math.hypot(LX-e.x,LY-e.y)>5)L={base:-9,rx:0,ry:0,warm:0};/* up on the statue it keeps the statue's dark till your light reaches it */const c=ebatArt(v,mir,fr,e.shut?1:0,e.big?1:0,L);ctx.drawImage(c,px-40*u,fy-(34+z+(e.big?4:0))*u,c.width*u,c.height*u);ctx.restore()}
/* the fountain's guard (forest): one sits on the figure's hood, eye open, wings hanging; come within a step or two of the rim and it drops
   off and comes for you as the dragonflies do (hang off, aim, dive, bite, dart off), a few more hits to kill; run off and it goes back up */
function ebatPlace(){const G=gard;if(!G||!G.forest||!G.founts)return;for(const F of G.founts)dflies.push({kind:'dfly',bat:1,x:F.cx,y:F.cy,z:EB.PERCH,h:Math.PI/2,vx:0,vy:0,home:{x:F.cx,y:F.cy,r:3.5},F,st:'perch',k:0,T:0,hp:EB.HP,max:EB.HP,flash:0,cd:1,ph:0,tx:null,ty:null,fr:2})}
/* its own states round the dragonfly's: perched, dropping off, flying back up; true when it has moved this frame */
function ebatTick(e,dt){const Q=e.home,dP=Math.hypot(P.x-Q.x,P.y-Q.y);
  if(e.st==='perch'){e.fr=2;e.z=EB.PERCH;e.x=Q.x;e.y=Q.y;e.vx=e.vy=0;if(state==='play'&&P.hp>0&&dP<FTN.R+EB.WAKE||e.hp<e.max){e.st='drop';e.k=0;e.fr=null;sfx('squeal');const a=Math.atan2(P.y-Q.y,P.x-Q.x);e.tx=Q.x+Math.cos(a)*2.2;e.ty=Q.y+Math.sin(a)*2.2;e.h=a}return true}
  if(e.st==='drop'){/* off the hood and down to your shoulder */e.z=Math.max(DF.Z,e.z-dt*60);const dx=e.tx-e.x,dy=e.ty-e.y,l=Math.hypot(dx,dy);if(l>.05){const s=Math.min(l,9*dt);e.x+=dx/l*s;e.y+=dy/l*s}if(e.z<=DF.Z&&l<=.05){e.st='stalk';e.T=0;e.cd=.4}return true}
  if(e.st==='roost'){/* back up to the hood, healed */if(dP<FTN.R+EB.WAKE&&state==='play'){e.st='stalk';e.T=0;return false}const dx=Q.x-e.x,dy=Q.y-e.y,l=Math.hypot(dx,dy);if(l>.05){const s=Math.min(l,7*dt);e.x+=dx/l*s;e.y+=dy/l*s;e.h=Math.atan2(dy,dx)}e.z=Math.min(EB.PERCH,e.z+dt*30);if(l<=.05&&e.z>=EB.PERCH){e.st='perch';e.hp=e.max;e.h=Math.PI/2}return true}
  if((e.st==='hover'||e.st==='stalk')&&(dP>EB.HOME||P.hp<=0)){e.st='roost';return true}
  if(e.st==='hover'&&dP<FTN.R+EB.WAKE+3){e.st='stalk';e.T=0}/* it doesn't lose you by the fountain */
  return false}
