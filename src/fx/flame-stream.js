// FLAMETHROWER STREAM (visual only: the `jets` still do every hit, ignite and burn). Particles pour heat into a game-pixel buffer, a scrolling noise eats the edges so tongues
// lick upward, and heat maps onto a warm palette. The jet leaves the nozzle near level and lifts as it goes (hot flame rises), sheds ragged clumps from a third of the way out,
// and burns out at its reach. Higher flame levels get wilder (surges, whip, more shedding, flares at the tip); at 7-8 the core
// is the hottest and widest (no blue: four fire colours only). Positions are tiles: x,y the floor spot (P's convention), h the height above the floor.
const FJ={P:[],W:[],pud:[],sc:[],sp:[],sm:[],acc:0,sacc:0,on:0,cv:null,g:null,H:null,S:null,B:null,key:-1,empty:true,tip:null,blt:[]/* an element's bolts (elStrike, elements.js) */,lift:0,rows:[],bb:null,ba:null,bt:[]};
// FIRE4: every fire effect (stream, burning things, the torch, bombs, splashes, embers, the boosts) is drawn in these four flat colours, NES style:
// red, orange, amber and a white-hot middle. The heat steps below land on them; no other colours, blue included.
const FIRE4=[[176,40,16],[236,100,24],[255,180,40],[255,248,224]],FIRE4H=FIRE4.map(c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')),
  /* every flat colour his magic is drawn in, fire's and the elements': the palette pass (FJ_FP) and the tilted view (tilt-gl.js) leave them as drawn */FL_ALL=[...FIRE4,...Object.values(ELEM).flatMap(e=>e.pal)],
  /* an element's four colours on the same heat steps: his torch's flame, and its cloud (ELEM, elements.js) */elPal=e=>{const E=ELEM[e],p=E.pal;return E.steps||(E.steps=[p[0],p[0],p[1],p[2],p[3],p[3]])},
  FJ_PAL=[FIRE4[0],FIRE4[0],FIRE4[1],FIRE4[2],FIRE4[3],FIRE4[3]],FJ_HOT=FJ_PAL,
  /* the flames' own colours, fire's and every element's: the palette pass leaves them as drawn */FJ_FP=new Float32Array(Array.from({length:24/* fp[24] in crt-shader.js */},(_,i)=>FL_ALL[i]||FIRE4[3]).flat().map(v=>v/255)),FJ_THR=[.10,.26,.44,.62,.80,.93],FJ_B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47),FJ_Z0=9/16,FJ_FOOT=6/16,FJ_RISE=7/16/* how far the stream lifts by its tip */,FJ_PUD=0;// FJ_PUD: burning patches where the stream lands (off: too much clutter; the stream should be gone right after you stop)
function fjHash(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295}
function fjN(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=fjHash(xi,yi),b=fjHash(xi+1,yi),c=fjHash(xi,yi+1),d=fjHash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
// WHERE THE FIRE GOES: the torch's streams as angles off the aim, shared by the drawn particles and the jets that do the hits, so fire burns where it shows.
// fork n (the antler stone): n+1 prongs fanned out ahead; back n (the twin-face stone): n streams behind.
const fanOut=(n,w)=>Array.from({length:n},(_,k)=>n>1?-w+2*w*k/(n-1):0),
  flameProngs=()=>MOD('fork')?fanOut(MOD('fork')+1,Math.min(.9,.3*MOD('fork'))):[],flameBacks=()=>fanOut(MOD('back'),.225*(MOD('back')-1)).map(a=>a+Math.PI);
/* the next drawn particle's stream: ahead and behind by turns, each side going round its own streams */
function fjLane(){const B=flameBacks(),F=flameProngs();FJ.n=((FJ.n||0)+1)%5040;const back=B.length&&FJ.n%2,L=back?B:F;return L.length?L[(B.length?FJ.n>>1:FJ.n)%L.length]:0}
/* one beat of the torch's hits. Straight ahead always burns in full. Each prong burns at half (every other beat), so close up, where they all meet, a V does double; each stream behind burns in full */
function flameBeat(man){P.jetN=((P.jetN||0)+1)%2;const L=[0,...flameProngs().filter((_,k)=>k%2===P.jetN),...flameBacks()],el=elOn();if(el&&ELEM[el].beat!=null&&(P.elB=(P.elB||0)+ELEM[el].beat)<1)return;P.elB=Math.max(0,(P.elB||0)-1);
  for(const o of L){const s=Math.cos(o)<0?-.5:.5/* from the torch, or from his back */,a=P.aim+o+rnd(-.06,.06),v=rnd(11,12.5);jets.push({x:P.x+Math.cos(P.aim)*s,y:P.y+Math.sin(P.aim)*s,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:flameR()/v,d:0,man,el})}}
// The flame in flight rides with the nozzle: whatever the player moved since last frame, airborne stream and jets move too, so walking with (or against)
// the aim never stretches or shortens the reach. Big jumps (respawn, map change) aren't carried.
function nozCarry(o){const dx=P.x-(o.lx??P.x),dy=P.y-(o.ly??P.y);o.lx=P.x;o.ly=P.y;return Math.abs(dx)+Math.abs(dy)>1.5?[0,0]:[dx,dy]}
function fjReset(){FJ.P=[];FJ.W=[];FJ.pud=[];FJ.sc=[];FJ.sp=[];FJ.sm=[];FJ.blt=[];elHits=[];FJ.acc=FJ.sacc=FJ.on=FJ.foeOn=0;foeJets=[];FJ.tip=null;FJ.empty=true;FJ.key=-1;FJ.ba=null;FJ.bt=[]}
function fjStep(dt){const ch=(P.flame-1)/7,R=flameR(),wm0=.85+((P.fW||P.flame)-1)*.06,wm=wm0,T=.3,WZB=WIZ()&&P._wizB/* the wizard: the fire leaves his torch's ball (kept in tiles, so no view can move it) */,WS=!WZB&&WORBP&&P._pilot,z0=WZB?Math.max(FJ_Z0,WZB.h+3/16/* from the heart of the torch's flame, which keeps burning */):WS?Math.max(FJ_Z0,(Y(P.y)+FJ_FOOT*TS-P._pilot[1])/TS):FJ_Z0,vz0=2/16,gz=-2*FJ_RISE/(T*T)/* hot flame rises: it leaves near level and lifts as it goes */,a=P.aim,ca=Math.cos(a),sa=Math.sin(a),nx=WZB?WZB.x:WS?P.x+(P._pilot[0]-X(P.x))/TS:P.x+ca*13/16,ny=WZB||WS?P.y+sa*.15:P.y+sa*11/16/* Worb: the fire leaves the orb at the top of his staff */,Pp=FJ.P,Wp=FJ.W;
  {const[cx,cy]=nozCarry(FJ);if(cx||cy){for(const p of Pp)if(p.land<0&&!p.foe){p.x+=cx;p.y+=cy}for(const b of FJ.blt)if(b.own)b.pts=b.pts.map(q=>[q[0]+cx,q[1]+cy,q[2]])}}
  FJ.on-=dt;FJ.foeOn=Math.max(0,(FJ.foeOn||0)-dt);const on=FJ.on>0,el=elOn(),EL=el?ELEM[el]:null,gzE=EL?0:gz;if(EL&&EL.heat)FJ.el=el;
  FJ.blt=FJ.blt.filter(b=>t>=b.t0&&t-b.t0<b.h);let end=null;
  if(on&&EL&&EL.strike){FJ.acc=0;if(!(t<FJ.zT&&FJ.zT-t<1)){FJ.zT=t+EL.strike.every*rnd(.8,1.2);const F=flameProngs();FJ.end=elStrike(el,[nx,ny,z0],[...(F.length?F:[0]),...flameBacks()],R)}end=FJ.end}
  else if(on){const whip=(fjN(7.7,t*4)-.5)*.4*ch;FJ.acc+=dt*240*(1+.4*MOD('fork'))*(1+.6*Math.min(1,MOD('back'))+.25*Math.max(0,MOD('back')-1))*Math.max(.6,1+ch*(fjN(5.1,t*6)-.4)*.9);
    if(FJ.tip&&Math.random()<dt*1.6*ch)for(let b=0;b<6;b++)Wp.push({c:el,x:FJ.tip.x+rnd(-5,5)/16,y:FJ.tip.y,h:FJ.tip.h+rnd(-3,3)/16,vx:rnd(-12,12)/16,vy:0,vh:rnd(25,55)/16,age:0,life:rnd(.22,.4),r0:rnd(1.6,2.6)*wm});
    while(FJ.acc>=1){FJ.acc--;const v=R/T*(1.04-(.34+.22*ch)*Math.random()**2),aa=a+whip+rnd(-.05,.05)*(1+1.5*ch)+fjLane(),bkj=Math.cos(aa-a)<0;Pp.push({c:el,gz:gzE,sh:EL&&Math.random()<EL.shard?rnd(EL.len[0],EL.len[1]):0,x:bkj?(WZB||WS?nx:P.x)-ca*.4:nx,y:bkj?(WZB||WS?ny:P.y)-sa*.3:ny,/* back jet: mirrored about the torch, so straight down it goes straight up */z:z0,vz:EL?rnd(-EL.spray,EL.spray):vz0*(1+rnd(-.1,.1)*(1+2*ch)),vx:Math.cos(aa)*v,vy:Math.sin(aa)*v,age:0,d:0,id:Math.random()*100,o:0,land:-1,rl:EL?EL.rest:.09,em:0,bkj})}}
  else FJ.acc=0;
  for(const p of Pp){p.age+=dt;/* a creature's fire (fx/foe-flame.js) brings its own reach, width and time in the air */const fo=p.foe,k=Math.min(1.3,p.d/(fo?fo.R:R)),wm=fo?fo.wm:wm0;
    if(p.land<0){const sp=Math.hypot(p.vx,p.vy);p.x+=p.vx*dt;p.y+=p.vy*dt;p.d+=sp*dt;if(fo){p.z=Math.max(fo.low,p.z+p.vz*dt)/* down from its mouth, then along the floor */}else{p.vz-=(p.gz??gz)*dt;p.z+=p.vz*dt}
      if(skulls.length&&skullFlameHit(p)){/* the stream splashes on the great head instead of running on under it */p.dead=1;const kk=Math.min(1,k);for(let b=0;b<3;b++)Wp.push({c:p.c,x:p.x+rnd(-.3,.3),y:p.y,h:Math.max(.4,p.z)+rnd(0,6)/16,vx:rnd(-12,12)/16,vy:0,vh:rnd(20,40)/16,age:0,life:rnd(.22,.4),r0:(1.5+1.4*kk)*rnd(.85,1.2)*wm,hh:1.05});continue}
      if(!(fo&&p.z>FFL.TOP)/* a creature's fire coming down from above passes over whatever stands there */&&isSolid(Math.floor(p.x),Math.floor(p.y))&&!(NB_SINK(Math.floor(p.x),Math.floor(p.y))&&(p.nin=(p.nin||0)+sp*dt)<NEST_SINK-.45*Math.abs(p.vy)/(sp||1))){/* the drawn stream runs into a nest's footprint as far as the hit does (NEST_SINK), so it reaches the heap */p.dead=1;if(p.sh)elChips(p.c,p.x-p.vx*dt*1.5,p.y-p.vy*dt*1.5,Math.max(.1,p.z),-p.vx*.15,-p.vy*.15,3);{const tx=Math.floor(p.x),ty=Math.floor(p.y),hk=tx+ty*W,sv=solid[hk];if(sv===2||sv===3||sv===8||(furn&&furn[hk]&&sv!==1)){const sp=Math.hypot(p.vx,p.vy)||1,ux=p.vx/sp,uy=p.vy/sp,kk=Math.min(1,k);for(let b=0;b<4;b++){const sd=rnd(-1,1);Wp.push({c:p.c,x:Math.min(tx+1.1,Math.max(tx-.1,p.x-ux*.15)),y:ty+rnd(.45,.8),h:.35+rnd(0,5)/16,vx:(-uy*sd*rnd(14,32)-ux*rnd(-4,8))/16,vy:0,vh:rnd(20,40)/16,age:0,life:rnd(.26,.44),r0:(1.6+1.4*kk)*rnd(.85,1.2)*wm,hh:1.05})}if(Math.random()<.3)FJ.sp.push({c:p.c,x:p.x-ux*.2,y:ty+.7,h:.5,vx:(-uy*rnd(-14,14)-ux*rnd(2,10))/16,vy:0,vh:rnd(14,28)/16,age:0,life:rnd(.3,.6),nb:1});continue}}for(let b=0;b<2;b++)Wp.push({c:p.c,x:p.x-p.vx*dt,y:p.y-p.vy*dt,h:Math.max(0,p.z),vx:rnd(-4,4)/16,vy:0,vh:rnd(20,36)/16,age:0,life:rnd(.16,.3),r0:(1+1.3*Math.min(1,k))*wm});continue}
      p.em+=dt*40*(1+.6*ch)*Math.pow(Math.max(0,k-.3),1.3);while(p.em>=1){p.em--;Wp.push({c:p.c,x:p.x+rnd(-1.5,1.5)*(1+ch)/16,y:p.y,h:p.z+rnd(-1,1)/16,vx:p.vx*.3+rnd(-4,4)*(1+2*ch)/16,vy:p.vy*.3,vh:rnd(20,36)*(1+.5*ch)/16,age:0,life:rnd(.16,.3),r0:(1+1.3*Math.min(1,k))*rnd(.8,1.2)*(1+.1*ch)*wm})}
      if(p.z<=0||p.age>=(fo?fo.T:T)){const gd=p.z<=0;if(gd)p.z=0;p.land=p.age;if(p.sh&&Math.random()<.5)elChips(p.c,p.x,p.y,p.z,p.vx*.3,p.vy*.3,1);p.vx*=.3;p.vy*=.3;/* burns out at its reach, in the air */if(gd&&FJ_PUD&&!isSolid(Math.floor(p.x),Math.floor(p.y))&&!FJ.pud.some(q=>Math.abs(q.x-p.x)<3.5/16&&Math.abs(q.y-p.y)<2.5/16&&q.age<q.life*.6))FJ.pud.push({x:p.x,y:p.y,age:0,life:rnd(1,1.6),em:0})}}
    else{const f=Math.exp(-dt*5);p.vx*=f;p.vy*=f;p.x+=p.vx*dt;p.y+=p.vy*dt}
    p.o=(fjN(p.id,t*7*(1+ch))-.5)*2*k*k*6*(1+1.2*ch)}
  FJ.P=Pp.filter(p=>!p.dead&&(p.land<0||p.age-p.land<p.rl));
  for(const q of FJ.pud){q.age+=dt;const u=q.age/q.life;q.em+=dt*36*(1+.4*ch)*(1-u);while(q.em>=1){q.em--;Wp.push({x:q.x+rnd(-3,3)/16,y:q.y+rnd(-1,1)/16,h:0,vx:rnd(-4,4)/16,vy:0,vh:rnd(26,44)/16,age:0,life:rnd(.2,.36)*(1-u*.5),r0:rnd(1.3,2.4)*wm})}
    if(Math.random()<dt*6){const o={x:q.x+rnd(-3,3)/16,y:q.y+rnd(-1.5,1.5)/16,age:0,life:rnd(1.5,3)};FJ.sc.push(o)}}
  FJ.pud=FJ.pud.filter(q=>q.age<q.life);for(const s of FJ.sc)s.age+=dt;FJ.sc=FJ.sc.filter(s=>s.age<s.life).slice(-260);
  // BURNING THINGS share this fire: every burning floor tile (fire[]) and furniture tile (fburn[]) on screen keeps throwing up ragged clumps from a glowing bed,
  // which merge with their neighbours (and the stream) into one sheet; the burn catches small, grows, then shrinks and reddens as it runs out
  {if(!FJ.ba||FJ.ba.length!==N)FJ.ba=new Float32Array(N);const bt=FJ.bt;bt.length=0;const i0=Math.max(0,Math.floor(camX-VW/2/TS)-2),i1=Math.min(W-1,Math.ceil(camX+VW/2/TS)+2),j0=Math.max(0,Math.floor(camY-VH/2/TS)-2),j1=Math.min(H-1,Math.ceil(camY+VH/2/TS)+3);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;let f=0,fur=0;if(fire[k]>0&&!solid[k])f=Math.min(1,fire[k]*2.5);else if(fburn&&fburn[k]>0&&solid[k]){const ag=Math.max(0,(fheat[k]||fburn[k])-fburn[k]);f=Math.min(1.3,.1+ag*.7)*Math.min(1,fburn[k]/.45);fur=1}if(f<=0){FJ.ba[k]=0;continue}
      bt.push([i,j,fur,f]);const top=fur?.45:0,yb=j+(fur?.9:.4)-FJ_FOOT;let a=FJ.ba[k]+dt*44*(fur?.12+.88*Math.min(1,f):.35+.65*f);const fz=fur?Math.max(.15,f):1;/* furniture: a freshly caught tile throws low, small tongues that grow with the burn */
      while(a>=1){a--;Wp.push({x:i+(fur?rnd(-.05,1.05):rnd(.06,.94)),y:yb+(fur?rnd(-.85,.1):rnd(0,.5)),h:top+(fur?rnd(-3,2):rnd(-1.5,1.5))/16,vx:rnd(-4,4)/16,vy:0,vh:rnd(26,44)*(fur?.2+.75*fz:.6+.5*f)/16,age:0,life:rnd(.22,.38)*(fur?.35+.7*fz:.6+.5*f),r0:rnd(1.6,2.8)*(fur?.4+.7*fz:.7+.45*f),hh:1.05})}FJ.ba[k]=a;
      if(Math.random()<dt*2.6*f)FJ.sm.push({x:i+rnd(.15,.85),y:yb+.3,h:top+rnd(10,16)*(fur?.4+.6*Math.min(1,f):.7+.3*f)/16,vx:rnd(-3,3)/16,vh:rnd(10,16)/16,age:0,life:rnd(1.1,1.7),r0:rnd(1.8,2.8)});/* smoke leaves from above the flames' tops, so it shows over the fire */
      if(Math.random()<dt*2.5*f)FJ.sp.push({x:i+rnd(.15,.85),y:yb+.3,h:top+rnd(2,8)/16,vx:rnd(-8,8)/16,vy:0,vh:rnd(18,34)/16,age:0,life:rnd(.5,1),nb:1})}}
  // WALL SPLASHES (licks, made where the jets hit a wall): spray clumps that flatten out along the wall face and climb it as they burn out
  {const wm=.85+((P.fW||P.flame)-1)*.06;for(const l of licks){const a=1-l.life/l.max;if(!l.c||ELEM[l.c].heat)l.em=(l.em||0)+dt*70;while(l.em>=1){l.em--;Wp.push({c:l.c,x:l.x+l.s*a*.45+rnd(-2,2)/16,y:l.y-FJ_FOOT,h:.3+a*.5+rnd(-1.5,1.5)/16,vx:(l.s*rnd(8,18)+rnd(-5,5))/16,vy:0,vh:rnd(24,46)/16,age:0,life:rnd(.18,.32),r0:(1.4+1.6*l.k)*rnd(.8,1.2)*wm,hh:.95})}if(l.c&&ELEM[l.c].shard&&Math.random()<dt*14)elChips(l.c,l.x,l.y-FJ_FOOT+.1,.4+a*.4,l.s,.6,1)}}
  for(const w of Wp){w.age+=dt;w.x+=w.vx*dt;w.y+=w.vy*dt;if(w.c)w.h=Math.max(0,w.h+w.vh*dt*ELEM[w.c].drift);else w.h+=w.vh*dt}FJ.W=Wp.filter(w=>w.age<w.life);
  if(on&&FJ.tip&&Math.random()<dt*22*(1+2.5*ch)){const f=(.3+Math.random()*.6)*Math.min(1,Math.hypot(FJ.tip.x-nx,FJ.tip.y-ny)/R),v=R*rnd(1.4,2.6);FJ.sp.push({c:el,x:nx+ca*R*f,y:ny+sa*R*f,h:z0*.8,vx:ca*v+rnd(-15,15)/16,vy:sa*v+rnd(-15,15)/16,vh:20/16,age:0,life:rnd(.3,.55)})}
  for(const s of FJ.sp){s.age+=dt;const f=Math.exp(-dt*2.5);s.vx*=f;s.vy*=f;s.vh=s.vh*f+(s.c?-14/* a splinter drops */:40/16)*dt;s.px=s.x;s.py=s.y;s.ph=s.h;s.x+=s.vx*dt;s.y+=s.vy*dt;s.h+=s.vh*dt;if(s.c&&s.h<0){s.h=0;s.vh*=-.35}if(!s.nb&&isSolid(Math.floor(s.x),Math.floor(s.y)))s.age=s.life}FJ.sp=FJ.sp.filter(s=>s.age<s.life);
  if(on&&FJ.tip&&!el/* only fire smokes */){FJ.sacc+=dt*12*(1+ch);while(FJ.sacc>=1){FJ.sacc--;const f=rnd(-.25,.05);FJ.sm.push({x:FJ.tip.x+ca*R*f+rnd(-3,3)/16,y:FJ.tip.y+sa*R*f,h:rnd(13,19)/16,vx:ca*8/16+rnd(-4,4)/16,vh:rnd(14,22)/16,age:0,life:rnd(1.1,1.7),r0:rnd(2,3.2)})}}
  for(const m of FJ.sm){m.age+=dt;m.x+=m.vx*dt;m.h+=m.vh*dt}FJ.sm=FJ.sm.filter(m=>m.age<m.life);
  let fd=-1;FJ.tip=null;for(const p of FJ.P)if(!p.foe&&p.d>fd){fd=p.d;FJ.tip={x:p.x,y:p.y,h:p.z}}if(end)FJ.tip=end;
  FJ.empty=!(FJ.bt.length||FJ.P.length||FJ.W.length||FJ.pud.length||FJ.sc.length||FJ.sp.length||FJ.sm.length||FJ.blt.length)}
/* the stream in front of the player's own figure (his torch held out toward the camera): those parts are laid in row FJ_ME, drawn by the player after himself */
const BOLT_UP=1.5/* tiles, boltUp */,FJ_ME=-2,FJ_OVER=()=>!!(WIZ()&&P._wizB&&P._wizB.front);
function fjRender(){if(FJ.key===t)return;FJ.key=t;if(FJ.empty)return;const w=cv.width,h=cv.height;
  if(!FJ.cv||FJ.cv.width!==w||FJ.cv.height!==h){FJ.cv=document.createElement('canvas');FJ.cv.width=w;FJ.cv.height=h;FJ.g=FJ.cv.getContext('2d');FJ.H=new Float32Array(w*h);FJ.S=new Float32Array(w*h);FJ.B=new Float32Array(w*h);FJ.M=new Float32Array(w*h);FJ.O=new Int32Array(w*h);FJ.G=new Float32Array(w*h)}
  /* nes: the stream is worked out once per art pixel on the ground's grid and laid in hard steps (no dither between bands), so it reads as stepped sprite fire. Only each art pixel's first corner is ever read, so only that is filled */const gp=TS*dpr/16,GQ=Math.max(1,Math.round(gp)),gx0=((Math.round(X(0)*dpr)%GQ)+GQ)%GQ,gy0=((Math.round(Y(0)*dpr)%GQ)+GQ)%GQ,on0=(a,g)=>a<=0?0:a+((g-a)%GQ+GQ)%GQ/* the first corner from a on; the screen's edge is one too */;
  const H=FJ.H,S=FJ.S,B=FJ.B,M=FJ.M,O=FJ.O,G=FJ.G;H.fill(0);S.fill(0);B.fill(0);M.fill(0);G.fill(0);const ch=(P.flame-1)/7,R=flameR(),wm0=.85+((P.fW||P.flame)-1)*.06,pal=P.flame>=7?FJ_HOT:FJ_PAL;
  let x0=w,y0=h,x1=-1,y1=-1;FJ.lift=0;FJ.rows=[];
  /* fire, sparks and smoke on or in a nest heap are drawn in front of it (the heap is drawn at its base row and would hide them) */const NB=nests.filter(n=>NESTB(n)&&n.state!=='dead'&&Math.abs(n.fx-camX)<VW/TS/2+6),nRow=(x,y,r)=>{for(const n of NB)if(x>n.tx-3.2&&x<n.tx+4.2&&y>n.ty-2.8&&y<n.ty+1.1)return Math.max(r,n.ty+1);return r};
  const me=FJ_OVER(),pr=me?depthRow(P.x,P.y):0;const scr=(x,y,hh,bj)=>{const lf=l1Lift(x,y);if(lf>0)FJ.lift=1;const r=lf>0?-1:nRow(x,y,depthRow(x,y));return[X(x)*dpr,(Y(y)+(FJ_FOOT-hh-lf)*TS)*dpr,me&&r>=pr&&r<=pr+1&&Math.abs(x-P.x)<1?(bj?pr-1:FJ_ME):r]};/* the back jet leaves behind him: never over his face */
  const stamp=(A,x,y,r,v,row,ow=1)=>{r*=gp;if(r<.5)r=.5;const a0=Math.max(0,Math.floor(x-r)),a1=Math.min(w-1,Math.ceil(x+r)),b0=Math.max(0,Math.floor(y-r)),b1=Math.min(h-1,Math.ceil(y+r)),r2=r*r;if(a0>a1||b0>b1)return;
    if(a0<x0)x0=a0;if(a1>x1)x1=a1;if(b0<y0)y0=b0;if(b1>y1)y1=b1;for(let yy=on0(b0,gy0);yy<=b1;yy+=yy?GQ:gy0||GQ)for(let xx=on0(a0,gx0);xx<=a1;xx+=xx?GQ:gx0||GQ){const dx=xx+.5-x,dy=yy+.5-y,d2=dx*dx+dy*dy;if(d2<r2){const i=yy*w+xx,c=v*(1-d2/r2);A[i]+=c;if(c*ow>M[i]){M[i]=c*ow;O[i]=row}}}};
  /* solid pieces, laid over the cloud one art pixel at a time: a needle down its own line of flight, pale at the point, the long ones thicker behind it */
  const bits=[],bit=(x,y,c,rw)=>{x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=w||y>=h)return;bits.push([x,y,c,rw]);x0=Math.min(x0,Math.max(0,x-GQ));x1=Math.max(x1,Math.min(w-1,x+GQ));y0=Math.min(y0,Math.max(0,y-GQ));y1=Math.max(y1,Math.min(h-1,y+GQ))},
    shard=(p,sx,sy,rw)=>{const q=ELEM[p.c].pal,dx=p.vx,dy=p.vy-p.vz,m=Math.hypot(dx,dy)||1,ux=dx/m*gp,uy=dy/m*gp,n=Math.round(p.sh);for(let k=n-1;k>=0;k--){const x=sx-ux*k,y=sy-uy*k;if(n>5&&(k===1||k===2)){bit(x-uy,y+ux,q[2],rw);bit(x+uy,y-ux,q[1],rw)}bit(x,y,k<2?q[3]:k<n-1?q[2]:q[1],rw)}};
  for(const p of FJ.P){const fo=p.foe,k=Math.min(1.3,p.d/(fo?fo.R:R)),wm=fo?fo.wm:wm0,sp=Math.hypot(p.vx,p.vy)||1,[sx,sy,rw]=scr(p.x,p.y,p.z,p.bkj);if(p.sh){if(p.land<0&&p.d>.35)shard(p,sx,sy,rw);continue}const ox=-p.vy/sp*p.o*gp,oy=p.vx/sp*p.o*gp;let r=((fo?fo.r0:.7)+5.2*Math.pow(k,1.05))*wm,v=(1.25-.75*Math.min(1,k))*(1+ch*2.2*Math.max(0,1-k*2.2));
    {const e=Math.max(0,Math.min(1,(k-.55)/.4)),sm=e*e*(3-2*e);v*=1-.72*sm;r*=1-.3*sm}if(p.land>=0)v*=1-(p.age-p.land)/p.rl;stamp(H,sx+ox,sy+oy,r,v*.55,rw);if(p.c)stamp(B,sx+ox,sy+oy,r,v*.55,rw,0)/* B: how much of what is there is an element's cloud, not fire */}
  for(const q of FJ.W){const u=q.age/q.life,[sx,sy,rw]=scr(q.x,q.y,q.h);stamp(H,sx,sy,q.r0*(1+u*1.1),(q.hh||.62)*(1-u),rw);if(q.c)stamp(B,sx,sy,q.r0*(1+u*1.1),(q.hh||.62)*(1-u),rw,0)}
  for(const[i,j,fur,f]of FJ.bt){const yb=j+(fur?.9:.65)-FJ_FOOT,hh=fur?.45:0;for(const ox of[.3,.7]){const[sx,sy,rw]=scr(i+ox,yb,hh);stamp(H,sx,sy,4*(.6+.4*f),.7*f,rw)}}
  for(const q of FJ.pud){const u=q.age/q.life,[sx,sy,rw]=scr(q.x,q.y,0);stamp(H,sx,sy,3*(1-u*.5),.5*(1-u),rw)}
    for(const m of FJ.sm){const u=m.age/m.life,[sx,sy,rw]=scr(m.x,m.y,m.h);const sv=.55*Math.sin(Math.PI*Math.min(1,u*1.3))*(1-u*.3);stamp(S,sx,sy,m.r0+u*5,sv,rw,.3);if(m.g)stamp(G,sx,sy,m.r0+u*5,sv,rw,0)}
  const pt=[];for(const s of FJ.sc){const[sx,sy,rw]=scr(s.x,s.y,0);pt.push([Math.round(sx),Math.round(sy),1-s.age/s.life,0,rw])}
  for(const s of FJ.sp){const[sx,sy,rw]=scr(s.x,s.y,s.h),[tx,ty]=scr(s.px??s.x,s.py??s.y,s.ph??s.h),u=s.age/s.life;if(s.c){const q=ELEM[s.c].pal;const C=ELEM[s.c].chip;bit(sx,sy,q[u<.35||(s.age*20|0)%4===0?C[0]:u<.7?C[1]:C[2]],rw);continue}pt.push([Math.round(sx),Math.round(sy),u,1,rw]);if(u<.6)pt.push([Math.round(tx),Math.round(ty),u,2,rw])}
  for(const[a,b]of pt){if(a<0||b<0||a>=w||b>=h)continue;if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;if(b>y1)y1=b}
  /* tilted, what he throws away from the camera runs level straight behind his own figure: his bolts climb over his hood there, and come down again on the creature they are thrown at */
  const boltUp=(b,y)=>{if(!b.own||!TILT.k)return 0;const d=P.y-.7-y;return d<=0?0:TILT.k*BOLT_UP*Math.min(1,d/.7)*(b.to?Math.max(0,Math.min(1,(b.to-.7-d)/(b.to*.35))):1)};
  /* bolts: veins one art pixel thin, the bright one of a burst with a darker edge down one side; one that lands on nothing cools step by step to violet along its length and breaks into
     sparks at its tip; each dims a step before it goes, so the burst flickers out and never blinks off whole */
  for(const b of FJ.blt){const q=ELEM[b.c].pal,age=(t-b.t0)/b.h>.55?1:0,S=b.pts.map(p=>scr(p[0],p[1],p[2]+boltUp(b,p[1]),b.back)),N=S.length-1,edge=[],mid=[];let c0=(b.w?0:1)+age,m=0;
    for(let i=1;i<=N;i++){const[ax,ay]=S[i-1],[bx,by,rw]=S[i],n=Math.max(1,Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay))/GQ)),fl=Math.abs(bx-ax)>Math.abs(by-ay);
      for(let k=i>1?1:0;k<=n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n,f=b.tip?(i-1+k/n)/N:0,s=Math.min(3,c0+(f>.88?3:f>.68?2:f>.42?1:0));m++;if(f>.72&&(m*7+b.sd)%5<(f>.88?3:1.5))continue;
        mid.push([x,y,rw,q[3-s]]);if(b.w&&!age&&f<.6)edge.push([fl?x:x+GQ,fl?y+GQ:y,rw,q[1]])}}
    for(const L of[edge,mid])for(const[x,y,rw,c]of L)bit(x,y,c,rw)}
  if(x1<x0){FJ.bb=null;return}
  // each pixel belongs to the floor row of whatever put the most heat there: one layer per row, so the walls' depth pass can slot each between the right walls
  const bw=x1-x0+1,bh=y1-y0+1,L=new Map(),lay=r=>{let o=L.get(r);if(!o){o={r,img:new ImageData(bw,bh),a:1e9,b:-1}; L.set(r,o)}return o};
  const gain=.36*(1-.38*ch),ns=.21/gp,nv=66*(1+.5*ch)*gp,na=1+.35*ch,cx=camX*TS*dpr,cy=camY*TS*dpr,tv=t*nv,sc=[98,96,110],/* smoke: a cool grey that reads on the blue floor and against the brown nests */put=(o,x,y,c,al)=>{const q=((y-y0)*bw+x-x0)*4,d=o.img.data;d[q]=c[0];d[q+1]=c[1];d[q+2]=c[2];d[q+3]=al;if(x<o.a)o.a=x;if(x>o.b)o.b=x};
    const blk=(c,al,r,ax,ay)=>{const o=lay(r),xe=Math.min(x1,(ax<gx0?gx0:ax+GQ)-1),ye=Math.min(y1,(ay<gy0?gy0:ay+GQ)-1);for(let y=Math.max(y0,ay);y<=ye;y++)for(let x=Math.max(x0,ax);x<=xe;x++)put(o,x,y,c,al)},c0=g=>v=>Math.max(0,g+Math.floor((v-g)/GQ)*GQ);
  for(let ay=c0(gy0)(y0);ay<=y1;ay=ay<gy0?gy0:ay+GQ)for(let ax=c0(gx0)(x0);ax<=x1;ax=ax<gx0?gx0:ax+GQ){const i=ay*w+ax,bz=FJ_B4[((ay/GQ|0)&3)*4+((ax/GQ|0)&3)];if(M[i]<=0)continue;let v=H[i];const E=B[i]>v*.5&&FJ.el?ELEM[FJ.el]:null;
    if(E&&v>.01){v=1-Math.exp(-E.heat(v,ax+cx,ay+cy,ns)*gain*3)+bz*.14/* powder: its edges break up into single grains */}else if(v>.01){const wx=ax+cx,wy=ay+cy+tv,n=fjN(wx*ns,wy*ns)*.65+fjN(wx*ns*2.3+9,(ay+cy+tv*1.4)*ns*2.3)*.35;v*=1-na*.5+na*n;v=1-Math.exp(-v*gain*3)}else v=0;
    let ci=-1;for(let q=1;q<6;q++)if(v>=(E?E.thr:FJ_THR)[q])ci=q;// the darkest step (0) is left out: it read as a dark outline round every flame
    if(ci>=0){const c=(E?elPal(FJ.el):pal)[ci];blk(c,255,O[i],ax,ay)}
    else{const s=S[i]+bz*.25;if(s>.28)blk(G[i]>S[i]*.5?ASH_SC:sc,s>.5?225:160,O[i],ax,ay)}}
  for(const[a,b,c,rw]of bits)blk(c,255,rw,c0(gx0)(a),c0(gy0)(b));
  for(const[a,b,u,kind,rw]of pt){if(a<0||b<0||a>=w||b>=h)continue;const o=lay(rw),q=((b-y0)*bw+a-x0)*4,d=o.img.data;
    if(kind===0){if(H[b*w+a]>.01||d[q+3]>0)continue;if(u>.6)put(o,a,b,FIRE4[1],Math.min(255,(u-.6)*2.2*255)|0);else put(o,a,b,[20,14,22],Math.min(1,u*1.6)*.7*255|0);continue}
    put(o,a,b,kind===2?pal[3]:pal[(u<.4?5:u<.75?4:3)-(P.flame>=7?1:0)],255)}
  const pool=FJ.pool||(FJ.pool=[]);let n=0;
  for(const o of L.values()){if(o.b<0)continue;const c=pool[n]||(pool[n]=document.createElement('canvas'));n++;if(c.width!==bw||c.height!==bh){c.width=bw;c.height=bh}c.getContext('2d').putImageData(o.img,0,0);
    FJ.rows.push({r:o.r,cv:c,c0:Math.floor(camX+(o.a/dpr-VW/2)/TS),c1:Math.floor(camX+((o.b+1)/dpr-VW/2)/TS)})}
  FJ.bb=[x0,y0,bw,bh]}
// the torch on the end of the flamethrower burns with the stream's own look: a small heat field of rising blobs, the same scrolling noise,
// ordered dither and palette (no darkest step), at the stream's pixel size. base = the top of the wrapping, in screen px.
/* Worb's torch fire: the stream's own fire, small. Heat from a bed all round the crystal ball and blobs rising off it, eaten by the same upward-scrolling noise and
   stepped on the same thresholds into the same colours, worked out once per art pixel. The tip leans with his walk and the wind. */
const WZF_W=13,WZF_H=17;
function wizFlameHeat(tm,lean,H){const cx=WZF_W/2,cy=WZF_H-4;H.fill(0);
  const st=(x,y,r,v)=>{for(let yy=Math.max(0,Math.floor(y-r));yy<=Math.min(WZF_H-1,Math.ceil(y+r));yy++)for(let xx=Math.max(0,Math.floor(x-r));xx<=Math.min(WZF_W-1,Math.ceil(x+r));xx++){const dx=xx+.5-x,dy=yy+.5-y,d2=dx*dx+dy*dy;if(d2<r*r)H[yy*WZF_W+xx]+=v*(1-d2/(r*r))}};
  for(const[a,b]of[[-2,-1],[2,-1],[-2,1],[2,1],[0,-3]])st(cx+a,cy+b,2.2,1)/* all round the ball */;for(let k=0;k<8;k++){const p=(tm*1.7+k/8)%1;st(cx+(k%3-1)*2.4*(1-p)+(fjN(k*7.3,tm*2.4)-.5)*3*p+lean*p*p*2,cy-2-p*9,2.3*(1-p)+.8,.95*(1-p*.55))}
  for(let y=0;y<WZF_H;y++)for(let x=0;x<WZF_W;x++){const i=y*WZF_W+x,v=H[i];if(v<=.01)continue;const ny=y+tm*30,n=fjN(x*.3,ny*.3)*.65+fjN(x*.69+9,(y+tm*42)*.69)*.35;H[i]=1-Math.exp(-v*(.5+n)*1.08)}return H}
/* the head of his staff, on the top of its shaft at bx, by: a crystal ball in its core's colours (staff-orb.js); with the fire core the ball is on fire. o.s: drawn at another size (the pause page) */
function wizFlame(bx,by,lean,o){const sz=o&&o.s||1,orb=elOn();if(orb){staffOrb(orb,bx,by,Math.max(1/dpr,Math.round(TS*sz/16*dpr)/dpr));return}
  const g=TS*dpr/16*sz,q=wizFlame.o||(wizFlame.o={c:[0,1].map(()=>{const c=document.createElement('canvas');c.width=WZF_W;c.height=WZF_H;return c}),H:new Float32Array(WZF_W*WZF_H)});
  const on=FJ.on>0,H=wizFlameHeat(t,on?lean*.4+Math.cos(P.aim)*1.3:lean/* casting, it leans into the shot that leaves it */,q.H),I=q.c.map(c=>c.getContext('2d').createImageData(WZF_W,WZF_H)),mx=WZF_W/2,my=WZF_H-4/* the ball's middle in the flame's box */;
  /* two layers: all of it behind the ball, and what licks up round the ball's rim again in front, so the crystal shows inside its fire */
  for(let i=0;i<H.length;i++){let ci=-1;for(let k=1;k<6;k++)if(H[i]>=FJ_THR[k])ci=k;if(ci<0)continue;const x=i%WZF_W+.5,y=(i/WZF_W|0)+.5,d=Math.hypot(x-mx,y-my),cc=FJ_PAL[ci];for(const n of d>ORB_R-.45&&y<my+2?[0,1]:[0]){const D=I[n].data;D[i*4]=cc[0];D[i*4+1]=cc[1];D[i*4+2]=cc[2];D[i*4+3]=255}}
  const u=g/dpr,X0=Math.round(bx/u)*u,Y0=Math.round(by/u)*u-u,lay=n=>{q.c[n].getContext('2d').putImageData(I[n],0,0);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(q.c[n],X0-mx*u-u/2,Y0-my*u,WZF_W*u,WZF_H*u);ctx.restore()};
  lay(0);staffBall('fire',X0,Y0,u);nesKeep(()=>lay(1))}
function torchFire(bx,by,lean,o){const gp=TS*dpr/16*(o&&o.s||1),Wd=Math.ceil(16*gp),Hd=Math.ceil(24*gp),cc=torchFire.cs||(torchFire.cs={}),ce=cc[Wd+'x'+Hd]||(cc[Wd+'x'+Hd]={c:document.createElement('canvas'),H:new Float32Array(Wd*Hd)}),c=ce.c;if(c.width!==Wd||c.height!==Hd){c.width=Wd;c.height=Hd}/* one canvas per size: the pilot light and the cressets */
  const H=ce.H,ok=o?o.k:0;H.fill(0);const ox=Math.round(bx*dpr-Wd/2),oy=Math.round(by*dpr-Hd+3*gp),cx=Wd/2,cy=Hd-3*gp;
  const st=(x,y,r,v)=>{r*=gp;const r2=r*r,a0=Math.max(0,Math.floor(x-r)),a1=Math.min(Wd-1,Math.ceil(x+r)),b0=Math.max(0,Math.floor(y-r)),b1=Math.min(Hd-1,Math.ceil(y+r));for(let yy=b0;yy<=b1;yy++)for(let xx=a0;xx<=a1;xx++){const dx=xx+.5-x,dy=yy+.5-y,d2=dx*dx+dy*dy;if(d2<r2)H[yy*Wd+xx]+=v*(1-d2/r2)}};
  st(cx,cy,2.6,1.7);for(let k=0;k<7;k++){const p=(t*1.7+k/7+ok*.13)%1,x=cx+(fjN(k*7.3+ok,t*2.4)-.5)*3*gp*p+lean*p*p*4*gp,y=cy-p*14*gp;st(x,y,2.6*(1-p)+.7,1.35*(1-p*.75))}
  const ch=o?0:(P.flame-1)/7,pal=!o&&elOn()?elPal(elOn()):o||P.flame<7?FJ_PAL:FJ_HOT,gain=.36*(1-.38*ch),ns=.21/gp,tv=t*66*gp,g=c.getContext('2d'),img=g.createImageData(Wd,Hd),d=img.data;
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){let v=H[y*Wd+x];if(v<=.01)continue;const ax=x+ox,ay=y+oy,bz=FJ_B4[(ay&3)*4+(ax&3)],n=fjN(ax*ns,(ay+tv)*ns)*.65+fjN(ax*ns*2.3+9,(ay+tv*1.4)*ns*2.3)*.35;
    v*=.5+n;v=1-Math.exp(-v*gain*3)+(0)/* nes: hard bands, no dither between them */;let ci=-1;for(let q=1;q<6;q++)if(v>=FJ_THR[q])ci=q;if(ci<0)continue;const q=(y*Wd+x)*4,cc=pal[ci];d[q]=cc[0];d[q+1]=cc[1];d[q+2]=cc[2];d[q+3]=255}
  g.putImageData(img,0,0);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,ox/dpr,oy/dpr,Wd/dpr,Hd/dpr);ctx.restore()}
// draw the stream's row layers (all, or one row; the raised L1 flights are row -1) with the current transform
function fjDraw(row){if(FJ.empty)return;fjRender();if(!FJ.bb)return;const[x0,y0,bw,bh]=FJ.bb;ctx.save();ctx.imageSmoothingEnabled=false;
  for(const o of FJ.rows)if(row===undefined?o.r>=0:o.r===row)ctx.drawImage(o.cv,x0/dpr,y0/dpr,bw/dpr,bh/dpr);ctx.restore()}
// queue the stream into the depth pass: one entry per row and column, each laying that row's layer within its column (no overlaps, so smoke isn't doubled)
const FJ_CARD=[.6,3.5,1.5,1]/* tilted view: one column's card, half a tile each side, 3.5 up, 1.5 down, its depth a tile nearer the camera (the stream lies low over the ground: grass at its own foot no longer covers it) */,FJ_CARDF=[.6,6,2.2,1]/* a creature's, poured from high up */;function fjQueue(){if(FJ.empty)return;fjRender();if(!FJ.bb)return;const q=draw.dq,[x0,y0,bw,bh]=FJ.bb,card=FJ.P.some(p=>p.foe)?FJ_CARDF:FJ_CARD;
  for(const o of FJ.rows){if(o.r<0)continue;for(let c=o.c0;c<=o.c1;c++)q.push([skullFlameRow(o.r,c),()=>{ctx.beginPath();{const xa=Math.round(X(c)*dpr)/dpr;ctx.rect(xa,-1e5,Math.round(X(c+1)*dpr)/dpr-xa,2e5)}/* whole device pixels: a soft clip edge left a seam down the flame at every tile line */ctx.clip();ctx.imageSmoothingEnabled=false;ctx.drawImage(o.cv,x0/dpr,y0/dpr,bw/dpr,bh/dpr)},c+.5,o.r+.5,card])}}
