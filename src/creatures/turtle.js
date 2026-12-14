// THE SNAPPING TURTLE (the bog's boss; design bible: Region layout, the Bog). A huge snapper, its shell as long as two of him are tall, ridged
// with three rows of knobbed keels and a saw-toothed back rim, crusted in peat with dead sedge growing out of it and the pools' yellow scum
// dried on in patches: lying half-sunk in the mud it is one more hummock. It waits with its mouth hanging open and a pale worm of a lure
// wriggling on its tongue. Get close and it heaves itself up. It crawls at you slowly and snaps: the head draws back, then the neck shoots
// out three or four tiles in a straight line. The head and neck are the only place it can be hurt; out at full stretch after a snap it is
// open longest. Burn it enough and it pulls into its shell, and the shell takes nothing; then its low back is a bank you can climb, the one
// place its hatchlings can't follow you. It never snaps behind itself. After a while it rocks and goes down into the mud: still on top,
// you are dragged under with it. Under the mud it comes for you, a line of bubbles, and bursts up beneath you. Its hatchlings crawl out of
// the mud in waves the whole fight and nip at you. Lit in palette steps like Worb and the ghouls (pmLit).
piece('snapping_turtle',{kind:'creature',bug:'turt',label:'Snapping turtle',studio:['turt'],drawnBy:'drawTurt via bogFoeQueue (creatures/turtle.js)'});
piece('turtle_hatchling',{kind:'creature',bug:'hatch',label:'Snapping turtle hatchling',studio:['hatch'],drawnBy:'drawHatch via bogFoeQueue (creatures/turtle.js)'});
let turts=[],hatches=[];
const TT={SC:2/* its size: the shell about four of him long */,HP:420,V:1.5/* a heavy crawl */,TURN:1.9,WAKE:7,REACH:2.5/* how far the neck shoots, in tiles */,SR:3.7/* the shell's reach round its middle */,TOP:2.7/* how far from the middle you can stand on it */,
  HEAT:85/* burning on its head before it pulls in */,TUCK:5.5,ROCK:1.4,SINK:1,UNDER:3.6,DIVE:[16,22],LEASH:14,WAVE:8,WAVE_N:5,MAXH:14,KILLS:8/* hatchlings to kill up on its back before it dives */,ORB:5/* every 5th hatchling killed leaves a boost */,FLIES:3,
  HHP:4,LUNGE:2.6/* tiles it lurches */,HV:2.3,c:new Map(),g:new Map()};
const TT_RAMP={p:['#0a0706','#2a1e16','#4a3626','#5a4430']/* the peat crust on its shell */,d:['#050403','#1a120c','#2a1e16','#3a2a1e']/* darker blotches */,
  r:['#080706','#26221a','#3e382a','#4c4434']/* the horn of its keels and rim, where the crust has worn off */,g:['#0a0806','#4a3e1c','#6e6030','#7a6a38']/* dead sedge */,
  y:['#0a0a02','#4c5014','#7c8020','#bcc030']/* the pools' scum, dried on */,k:['#080807','#22221c','#38382c','#444436']/* its skin: grey, wrinkled */,
  b:['#0a0908','#4a4232','#6e6450','#7e7460']/* the beak and claws */,m:['#12040a','#3a1020','#5a1841','#5a1841']/* inside the mouth */,
  w:['#1a0a0e','#6a3440','#9a5660','#a8646c']/* the lure */,e:['#0a0802','#5a4a14','#8a7424','#9a8430']/* small dull eyes */};
/* the shell's top at (x,y) in its own space */
function turtTop(x,y,SZ){const q=1-((x+2)/30)**2-(y/24)**2;return SZ+12*Math.sqrt(Math.max(0,q))}
/* the turtle in its own space (x forward, y to its right, z up, art px). pose: 'lurk' head out, mouth hanging open, the lure wriggling;
   'walk'; 'swind' head drawn back; 'snap' the neck out by ext px, jaws open; 'tuck' head, legs and tail in; fr: the step 0..3 */
function turtParts(pose,fr,ext){const P=[],tuck=pose==='tuck',ph=fr*Math.PI/2,walk=pose==='walk',SZ=tuck?4:6;
  /* the shell: a low dome, a rim of marginal plates round it (drawn out into saw teeth at the back) */
  P.push({x:-2,y:0,z:SZ,a:30,b:24,c:12,m:'p',mot:1,m2:'d',g:'s'});
  for(let i=0;i<30;i++){const th=6.283*i/30,c=Math.cos(th),s=Math.sin(th),bk=c<-.5;P.push({x:-2+c*(bk?31:29),y:s*(bk?23.5:23),z:SZ-5.5+(bk?.5:0),a:bk?4.6:3.2,b:bk?2.4:3.2,c:bk?3:2.4,yaw:th,m:i%3?'p':'r',mot:7,m2:'d',g:'s'})}
  /* three rows of knobbed keels down its back */
  for(const ky of[-10,0,10])for(let x=-22;x<=17;x+=7.6){const z=turtTop(x,ky,SZ);if(z<=SZ+2)continue;P.push({x,y:ky,z:z-.4,a:3.2,b:ky?2.2:2.9,c:ky?2.1:2.9,m:'r',g:'s'})}
  /* the crust: dried scum in patches and tufts of dead sedge growing out of the peat on it */
  for(const[x,y,r]of[[-13,-8,5],[7,9,4],[-4,15,3.4],[12,-12,3],[-20,10,3]])P.push({x,y,z:turtTop(x,y,SZ)-.3,a:r,b:r*.8,c:.8,m:'y'});
  for(const[x,y]of[[-16,4],[-9,-15],[2,-5],[-21,-6],[10,4],[-2,17],[15,-2]]){const z=turtTop(x,y,SZ);P.push({x,y,z:z+2.4,a:.6,b:.6,c:3.2,m:'g'});P.push({x:x+1.2,y:y+.9,z:z+1.8,a:.6,b:.6,c:2.5,m:'g'});P.push({x:x-.9,y:y+1.1,z:z+1.4,a:.6,b:.6,c:2,m:'g'})}
  if(tuck){/* all of it drawn in: the dark gaps where the head and legs went */P.push({x:27,y:0,z:SZ-3,a:2.4,b:6,c:2.6,m:'m'});return turtScale(P)}
  /* four thick scaly legs, stepping in diagonal pairs, three hooked claws each */
  for(const[lx,s0]of[[15,1],[-17,-1]])for(const s of[-1,1]){const pp=ph+(s*s0>0?0:Math.PI),st=walk?Math.sin(pp):0,cl=pose==='claw'&&lx>0&&s===ext,up=cl?4:walk&&Math.cos(pp)>.3?1:0,fx=lx+st*3+(cl?4:0),fy=s*(cl?36:24)/* the claw raked out sideways */;
    P.push({x:lx,y:s*20,z:4,a:5,b:5,c:4,m:'k',mot:2});P.push({x:fx,y:fy,z:1.8+up,a:5,b:4,c:2.2,m:'k',mot:3});for(const tx of[-1.8,0,1.8])P.push({x:fx+4.4,y:fy+tx,z:.8+up,a:1.6,b:.7,c:.8,m:'b'})}
  /* the tail: thick, short, a row of spikes along it */
  for(let x=-30;x>=-46;x-=2){const f=(-x-30)/16,y=walk?Math.sin(ph+x*.2)*1.5*f:0;P.push({x,y,z:3-f*1.6,a:2.2,b:3.6-f*2.6,c:3-f*1.6,m:'k',g:'t'});if(x%4===0)P.push({x,y,z:5.6-f*2.8,a:1.1,b:.7,c:1.5,m:'r'})}
  /* the neck and the great head: a skull as wide as he is, a hooked beak; drawn back for the snap, then thrown out */
  if(pose==='lash')return turtScale(P);/* the lash: neck and head drawn apart (drawTurtLash) */
  const sw=pose==='sweep',bk=pose==='swind'?-6:0,[swy,swl]=sw?String(ext).split(',').map(Number):[0,0],hx=33+bk+(sw?swl:pose==='snap'?ext||0:0),hz=pose==='swind'?9:6,open=pose==='lurk'||pose==='snap'||sw,i0=P.length;
  for(let x=22;x<=hx-6;x+=3)P.push({x,y:0,z:5+(hz-5)*Math.min(1,(x-22)/Math.max(1,hx-28)),a:3.4,b:5.4,c:4.6,m:'k',mot:4,m2:'d',g:'n'});
  P.push({x:hx,y:0,z:hz,a:9,b:10.5,c:7.5,m:'k',mot:5,g:'n'});
  for(const s of[-1,1]){P.push({x:hx+3,y:s*6,z:hz+6.6,a:2.6,b:2.2,c:1.3,m:'k'});P.push({x:hx+4.4,y:s*6.4,z:hz+4.8,a:1.5,b:1.5,c:1.4,m:'e'})}/* heavy brows over small eyes */
  P.push({x:hx+7,y:0,z:hz+1.6,a:4.2,b:6,c:4,m:'b'});P.push({x:hx+10.6,y:0,z:hz-1,a:1.9,b:2.2,c:3.3,m:'b'});/* the upper beak, hooked down at the tip */
  if(open){P.push({x:hx+5,y:0,z:hz-4.6,a:6,b:7,c:1.8,m:'b'});P.push({x:hx+6,y:0,z:hz-2.6,a:4.6,b:5,c:1.4,m:'m'});/* the jaw hanging, the mouth wet and dark */
    if(pose==='lurk'){const w=Math.sin(ph)*1.6;P.push({x:hx+6.6,y:w,z:hz-1.6,a:1.7,b:.8,c:.8,m:'w'});P.push({x:hx+8.4,y:-w*.6,z:hz-1.5,a:1.3,b:.7,c:.7,m:'w'})}}/* the lure, wriggling */
  else P.push({x:hx+5,y:0,z:hz-3,a:6,b:8,c:2.4,m:'b'});
  if(sw){/* the lash: neck and head swung round on the neck's root, swy degrees to its right (negative: left), the neck out swl px; where it crosses the shell it arches up over it */const a=swy*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);for(let i=i0;i<P.length;i++){const q=P[i],x=q.x-22,y=q.y;q.x=22+x*c-y*sn;q.y=x*sn+y*c;q.yaw=(q.yaw||0)+a;const tz=turtTop(q.x,q.y,SZ);if(tz>SZ)q.z=Math.max(q.z,tz+q.c*.6)}}
  return turtScale(P)}
const TT_SWN=6,TT_SWMAX=16,TT_SWYAW=80;/* the side bite: the neck drawn in while it turns its head, the most it throws out (art px, before scaling), and how far round to either side the head can turn (degrees): round to the side of its own head and neck, never behind */
function turtScale(P){const K=TT.SC;for(const q of P){q.x*=K;q.y*=K;q.z*=K;q.a*=K;q.b*=K;q.c*=K}return P}
const TT_GW=330,TT_GH=330,TT_OX=165,TT_OY=185;
function turtGrid(v,pose,fr,ext){const k=v+'|'+pose+'|'+fr+'|'+ext;let G=TT.g.get(k);if(!G){G=pmGrid(turtParts(pose,fr,ext),PM_ANG[v],TT_GW,TT_GH,TT_OX,TT_OY,{step:1.6,blot:.64});if(TT.g.size>120)TT.g.clear();TT.g.set(k,G)}return G}
function turtArt(v,mir,pose,fr,ext,L){const k=v+'|'+mir+'|'+pose+'|'+fr+'|'+ext+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=TT.c.get(k);if(c)return c;if(TT.c.size>160)TT.c.clear();
  c=pmLit(turtGrid(v,pose,fr,ext),TT_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,{c:TT_OX,band:Math.round(40*TT.SC)},null,null,mir);TT.c.set(k,c);return c}
/* the hatchlings: the same beast the size of his boot, the head big for the body, the shell still soft and clean */
function hatchParts(pose,fr){const P=[],ph=fr*Math.PI/2,walk=pose==='walk';
  P.push({x:-1,y:0,z:3,a:7,b:5.6,c:3.4,m:'d',g:'s'});for(let i=0;i<12;i++){const th=6.283*i/12;P.push({x:-1+Math.cos(th)*6.8,y:Math.sin(th)*5.4,z:1.6,a:1.4,b:1.2,c:1,yaw:th,m:'d',g:'s'})}
  for(const x of[-4,-1,2])P.push({x,y:0,z:6,a:1.6,b:1.1,c:1.1,m:'r'});
  for(const[lx,s0]of[[3.5,1],[-4,-1]])for(const s of[-1,1]){const st=walk?Math.sin(ph+(s*s0>0?0:Math.PI)):0;P.push({x:lx+st*1.2,y:s*5.6,z:1,a:1.6,b:1.4,c:1.1,m:'k'})}
  P.push({x:-8.6,y:walk?Math.sin(ph)*.8:0,z:1.6,a:2,b:.8,c:.8,m:'k'});
  const op=pose==='nip';P.push({x:8,y:0,z:3.2,a:3,b:3.3,c:2.6,m:'k',mot:5});for(const s of[-1,1])P.push({x:9.4,y:s*1.9,z:5,a:.6,b:.6,c:.6,m:'e'});
  P.push({x:10.6,y:0,z:3.6,a:1.4,b:1.9,c:1.4,m:'b'});if(op){P.push({x:10,y:0,z:1.2,a:2,b:2.4,c:.7,m:'b'});P.push({x:10.4,y:0,z:2.3,a:1.4,b:1.6,c:.6,m:'m'})}
  for(const q of P){q.x*=.75;q.y*=.75;q.z*=.75;q.a*=.75;q.b*=.75;q.c*=.75}/* about boot high, a hand long */
  return P}
function hatchArt(v,mir,pose,fr,L){const k='h'+v+'|'+mir+'|'+pose+'|'+fr+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=TT.c.get(k);if(c)return c;if(TT.c.size>160)TT.c.clear();
  const gk='h'+v+'|'+pose+'|'+fr;let G=TT.g.get(gk);if(!G){G=pmGrid(hatchParts(pose,fr),PM_ANG[v],36,36,18,22,{step:1.3,blot:.7});TT.g.set(gk,G)}
  c=pmLit(G,TT_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,18,null,null,mir);TT.c.set(k,c);return c}
/* how far the neck is out (tiles) and where the head is */
function turtExt(e){return e.st==='snap'?TT.REACH*Math.min(1,e.k/.14):e.st==='out'?TT.REACH*(e.k<.45?1:Math.max(0,1-(e.k-.45)/.25)):0}
function turtHead(e){if(e.st==='wwind'||e.st==='sweep'){const a=e.h+(e.yw||0)*Math.PI/180,K=TT.SC/16,rx=e.x+Math.cos(e.h)*22*K,ry=e.y+Math.sin(e.h)*22*K,L=(11+(e.nl??TT_SWN)+4)*K;return[rx+Math.cos(a)*L,ry+Math.sin(a)*L-.2]}const r=(e.st==='swind'?1.7:2.1)*TT.SC+turtExt(e);return[e.x+Math.cos(e.h)*r,e.y+Math.sin(e.h)*r-.2]}
function turtPose(e){return e.st==='lurk'||e.st==='rise'&&e.k<.6?'lurk':e.st==='swind'||e.st==='lwind'?'swind':e.st==='wwind'||e.st==='sweep'?'lash':e.st==='cwind'||e.st==='claw'?(e.st==='claw'?'claw':'walk'):e.st==='snap'||e.st==='out'?'snap':e.st==='tuck'||e.st==='rock'||e.st==='sink'||e.st==='die'?'tuck':'walk'}
/* the lash's head and neck, drawn apart from the body so they can swing to any angle cheaply: the head alone at the 8 facings, the neck as a row of scaly lumps */
function turtHeadArt(v,mir,L){const k='H|'+v+'|'+mir+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=TT.c.get(k);if(c)return c;const P=[],hz=6;
  P.push({x:0,y:0,z:hz,a:9,b:10.5,c:7.5,m:'k',mot:5,g:'n'});for(const s of[-1,1]){P.push({x:3,y:s*6,z:hz+6.6,a:2.6,b:2.2,c:1.3,m:'k'});P.push({x:4.4,y:s*6.4,z:hz+4.8,a:1.5,b:1.5,c:1.4,m:'e'})}
  P.push({x:7,y:0,z:hz+1.6,a:4.2,b:6,c:4,m:'b'});P.push({x:10.6,y:0,z:hz-1,a:1.9,b:2.2,c:3.3,m:'b'});P.push({x:5,y:0,z:hz-4.6,a:6,b:7,c:1.8,m:'b'});P.push({x:6,y:0,z:hz-2.6,a:4.6,b:5,c:1.4,m:'m'});
  const G=pmGrid(turtScale(P),PM_ANG[v],90,90,45,60,{step:1.6,blot:.64});c=pmLit(G,TT_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,45,null,null,mir);TT.c.set(k,c);return c}
function turtNeckArt(v,mir,L){const k='N|'+v+'|'+mir+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=TT.c.get(k);if(c)return c;const G=pmGrid(turtScale([{x:0,y:0,z:5,a:3.6,b:5.4,c:4.6,m:'k',mot:4,m2:'d',g:'n'}]),PM_ANG[v],40,40,20,26,{step:1.6,blot:.64});c=pmLit(G,TT_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,20,null,null,mir);TT.c.set(k,c);return c}
function drawTurtLash(e,u,px,fy,L,front){const K=TT.SC/16,a=e.h+(e.yw||0)*Math.PI/180,f=pmFacing(a),v=Math.abs(f),mir=f<0,rx=e.x+Math.cos(e.h)*22*K,ry=e.y+Math.sin(e.h)*22*K,len=(11+(e.nl??TT_SWN))*K;
  /* drawn behind the body when it reaches away from you up the screen, in front when it comes down toward you */if(front!==(Math.sin(a)>=-.2))return;
  const lift=(x,y)=>{/* over the shell it arches up and over */const dx=x-e.x,dy=y-e.y,c=Math.cos(-e.h),s=Math.sin(-e.h),lx=(dx*c-dy*s)/K/TT.SC,ly=(dx*s+dy*c)/K/TT.SC,tz=turtTop(lx,ly,6);return tz>6?(tz-1)*TT.SC:0},
    at=(x,y)=>[px+Math.round((X(x)-X(e.x))/u)*u,fy+Math.round((Y(y)-Y(e.y))/u)*u],nk=turtNeckArt(v,mir,L),n=Math.max(3,Math.ceil(len/(.16*TT.SC)));
  for(let i=0;i<=n;i++){const q=i/n,x=rx+Math.cos(a)*len*q,y=ry+Math.sin(a)*len*q,[sx,sy]=at(x,y),z=Math.round(lift(x,y));ctx.drawImage(nk,sx-20*u,sy-26*u-z*u,nk.width*u,nk.height*u)}
  const hx=rx+Math.cos(a)*(len+11*K*0),hy=ry+Math.sin(a)*(len),[sx,sy]=at(hx,hy),z=Math.round(lift(hx,hy)),hd=turtHeadArt(v,mir,L);ctx.drawImage(hd,sx-45*u,sy-60*u-z*u,hd.width*u,hd.height*u)}
function drawTurt(e){if(e.st==='under'||e.st==='gone')return;/* no whole-body flame flash: on something this big it read as a flat orange slab; the fire splashing where the jet lands, and its life bar's flash, show the hits */if(NESA&&!drawTurt.k){drawTurt.k=1;try{nesKeep(()=>drawTurt(e))}finally{drawTurt.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),jig=e.st==='rock'?Math.round(Math.sin(e.k*40)*1.5):0,px=gx0+Math.round((X(e.x)-gx0)/u)*u+jig*u,fy=gy0+Math.round((Y(e.y)+u*4-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0;
  const pose=turtPose(e),fr=pose==='walk'?Math.floor(e.fr||0)&3:pose==='lurk'?Math.floor(t*3)&3:0,ext=pose==='snap'?Math.round(turtExt(e)/TT.SC*16/4)*4:pose==='claw'?e.cs:0/* parts are scaled by SC afterwards: the drawn reach matches the bite */,L=pmLight(e),c=turtArt(v,mir,pose,fr,ext,L);
  /* half sunk while it waits (one more hummock in the mud), heaving up out of it, going down into it */
  const sink=Math.round(TT.SC*(e.st==='lurk'?9:e.st==='rise'?(1-Math.min(1,e.k/1.2))*9:e.st==='sink'?Math.min(1,e.k/TT.SINK)*22:e.st==='burst'?(1-Math.min(1,e.k/.35))*14:e.st==='die'?Math.min(1,e.k/2.5)*8:e.st==='dead'?8:0));
  ctx.save();ctx.imageSmoothingEnabled=false;
  /* no shadow on the ground under it */if(sink){ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,fy+u*2+1e4);ctx.clip()}
  const lash=pose==='lash';if(lash)drawTurtLash(e,u,px,fy,L,false);
  ctx.drawImage(c,px-TT_OX*u,fy-TT_OY*u+sink*u,c.width*u,c.height*u);if(lash)drawTurtLash(e,u,px,fy,L,true);ctx.restore();
  if(sink&&e.st!=='dead'){/* the mud heaving round it */ctx.fillStyle='#0e0a08';for(let q=-28*TT.SC;q<=28*TT.SC;q+=2)ctx.fillRect(px+q*u,fy+u*2-Math.round(Math.abs(Math.sin(q*.7+t*6))*1.5)*u,u*2,u)}
  /* its life bar is a boss's, across the bottom of the screen (draw.js, with the crypt head's) */}
function drawTurtUnder(e){/* under the mud: a line of bubbles and a slow heave coming for you */const u=Math.max(1,Math.round(TS/16)),x=X(e.x),y=Y(e.y);ctx.fillStyle='#2c3050';
  for(let q=0;q<6;q++){const a=q*1.3+t*2,r=(4+((q*7+Math.floor(t*6))%5))*u;ctx.fillRect(Math.round(x+Math.cos(a)*r*1.4),Math.round(y+Math.sin(a)*r*.5),u,u)}
  ctx.fillStyle='#000000';for(let q=-12;q<=12;q+=2)ctx.fillRect(Math.round(x+q*u*1.6),Math.round(y+u*2),u*2,u)}
function drawHatch(e){if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawHatch(e),TS*.6,.6);if(NESA&&!drawHatch.k){drawHatch.k=1;try{nesKeep(()=>drawHatch(e))}finally{drawHatch.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)-(e.z||0)*TS+u*3-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0;
  const pose=e.st==='nip'?'nip':'walk',fr=e.st==='run'||e.st==='climb'?Math.floor(e.fr||0)&3:0,L=pmLight(e),c=hatchArt(v,mir,pose,fr,L),sink=e.st==='rise'?Math.round((1-Math.min(1,e.k/.5))*7):e.st==='die'?Math.round(Math.min(1,e.k/.6)*7):0;
  ctx.save();ctx.imageSmoothingEnabled=false;if(sink){ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,fy+u+1e4);ctx.clip()}
  ctx.drawImage(c,px-18*u,fy-22*u+sink*u,c.width*u,c.height*u);ctx.restore()}
function turtLive(e){return e.st==='walk'||e.st==='wwind'||e.st==='sweep'||e.st==='cwind'||e.st==='claw'||e.st==='lwind'||e.st==='lunge'||e.st==='swind'||e.st==='snap'||e.st==='out'||e.st==='rec'||e.st==='burst'&&e.k>.3||e.st==='rise'&&e.k>.8}
function hatchLive(e){return e.st==='run'||e.st==='nip'||e.st==='rec'||e.st==='climb'}
/* hurt only on the head and neck (the hooks test the head's point); out at full stretch it is open longest and takes more */
function hurtTurt(e,d){if(!turtLive(e))return;if(e.st==='out'||e.st==='sweep'&&e.k>.14&&e.k<.8)d*=1.5;e.hp-=d;e.flash=.1;e.lagT=.45;e.heat=(e.heat||0)+d;
  if(e.hp<=0){e.hp=0;e.st='die';e.k=0;bigKills++;bestNote('turt');award('turt');sfx('agony');sfx('rumble');shake=Math.max(shake,.6);showBanner('THE SNAPPER IS DEAD','','#e8dcc4');
    for(const h of hatches)if(h.st!=='die'){h.st='die';h.k=0}return}
  if(!e.p2&&e.hp<e.max*.5){e.p2=1;sfx('roar');e.dv=Math.min(e.dv,3)}
  if(e.heat>=TT.HEAT&&e.st!=='burst'){/* burnt enough: it pulls into its shell */e.heat=0;e.st='tuck';e.k=0;e.kills=0;e.off=0;e.df=0;sfx('thud');shake=Math.max(shake,.3);burst(e.x,e.y,14,'#0e0a08',3)}}
function hurtHatch(e,d){if(!hatchLive(e))return;e.hp-=d;e.flash=.1;if(e.hp<=0){e.st='die';e.k=0;{const T=turts[0];if(T&&T.st==='tuck'&&P.onShell===T)T.kills=(T.kills||0)+1}hatchOrb(e);bestNote('hatch');award('hatch');sfx('squish');burst(e.x,e.y,6,'#2a1e16',2)}}
/* every few hatchlings killed leave a boost orb, as bugs' fights do elsewhere; one killed on the shell drops its orb on the mud below, clear of the shell */
function hatchOrb(e){const T=turts[0];if(!T)return;T.hk=(T.hk||0)+1;if(T.hk%TT.ORB)return;const pool=Object.keys(MODS).filter(k=>MOD(modKey(k))<MOD_MAX);if(!pool.length)return;const G=gard;
  for(let tr=0;tr<40;tr++){const a0=Math.atan2(e.y-T.y,e.x-T.x)+(tr?rnd(-1.2,1.2):0),d0=Math.hypot(e.x-T.x,e.y-T.y),r=Math.max(d0,TT.SR+.8)+tr*.08,x=T.x+Math.cos(a0)*r,y=T.y+Math.sin(a0)*r,k=Math.floor(x)+Math.floor(y)*W;
    if(k<0||k>=N||solid[k]||G&&G.wet&&G.wet[k]&&!(G.bwT&&G.bwT[k]))continue;drops.push({x,y,kind:'mod',mod:pool[Math.floor(Math.random()*pool.length)],grp:'th'+T.hk,cache:1,life:1e9,ph:Math.random()*6.283,rise:0});sfx('whoosh');return}}
function turtFree(x,y,r){const G=gard;for(let q=0;q<8;q++){const a=q*.785,k=Math.floor(x+Math.cos(a)*r)+Math.floor(y+Math.sin(a)*r)*W;if(k<0||k>=N||solid[k]||G&&G.wet&&G.wet[k]&&!(G.bwT&&G.bwT[k]))return false}return true}
/* where it waits: out on a wide flat of soft mud a short way off the end of a boardwalk branch, far from where you come in and from Worb */
/* its intro, the first time it wakes (as the crypt head's): the game holds, the camera glides to it and pushes in, it heaves up out of the mud
   with a roar, mouth agape, then the camera goes back to you and the fight starts */
let ttCine=null;const TTC={pan:.9,hold:2.2,back:.8};
function ttCineTick(dt){updMusic(dt);const C=ttCine,e=C.e,es=x=>x<0?0:x>1?1:x*x*(3-2*x);C.t+=dt;const f=C.t<TTC.pan?es(C.t/TTC.pan):C.t<TTC.pan+TTC.hold?1:1-es((C.t-TTC.pan-TTC.hold)/TTC.back);
  camX=C.x0+(e.x-C.x0)*f;camY=C.y0+(e.y-1.2*TT.SC-C.y0)*f;const h=C.t-TTC.pan;e.flash-=dt;
  if(h<0){e.st='lurk';e.k+=dt}
  else{if(!C.r){C.r=1;e.st='rise';e.k=0;sfx('rumble');shake=Math.max(shake,.4);burst(e.x,e.y,30,'#0e0a08',5)}else e.k=Math.min(1.2,e.k+dt*.75)/* heaves up slower than in the fight */;
    {const a=Math.atan2(Math.sin(C.h-e.h),Math.cos(C.h-e.h));e.h+=Math.max(-dt*.8,Math.min(dt*.8,a))}
    if(h>1.1&&!C.w){C.w=1;sfx('roar');sfx('hgroan');shake=Math.max(shake,.8);burst(e.x,e.y,24,'#0e0a08',4)}
    if(Math.random()<dt*25)burst(e.x+rnd(-2,2)*TT.SC,e.y+rnd(-.6,1)*TT.SC,2,'#0e0a08',2)}
  /* out there in the dark it shows only by lightning: a flash as it starts up out of the mud, a double one right overhead on the roar */
  {const fl=a=>a>=0&&a<.08||a>=.16&&a<.3,on=fl(h-.05)||fl(h-1.1)||fl(h-1.6);if(on!==!!C.lit){C.lit=on;setUnlit(on)}if(h>=1.1&&!C.th){C.th=1;sfx('thunder')}}
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;p.life-=dt}parts=parts.filter(p=>p.life>0);shake=Math.max(0,shake-dt*.5);
  if(C.t>=TTC.pan+TTC.hold+TTC.back){if(C.lit)setUnlit(0);camX=C.x0;camY=C.y0;ttCine=null;e.st='rise';e.k=1.2;e.cd=.8}}
function turtPlace(){turts=[];hatches=[];P.onShell=null;ttCine=null;const G=gard;if(!G||!G.crag)return;const[rx,ry,rw,rh]=G.rect,ends=G.bwEnd||[];let best=G.arena?[G.arena.x,G.arena.y]:null,bs=-1;if(!best)
  for(const relax of[0,1]){for(let y=ry+5;y<ry+rh-5;y++)for(let x=rx+5;x<rx+rw-5;x++){const cx=x+.5,cy=y+.5,ds=Math.hypot(cx-L1.start[0],cy-L1.start[1]);if(ds<30)continue;if(G.isle&&Math.hypot(cx-G.isle.x,cy-G.isle.yb)<16)continue;
      let ok=1;for(let b=-4;b<=4&&ok;b++)for(let a=-4;a<=4;a++){if(a*a+b*b>16)continue;if(!bogSoft(x+a+(y+b)*W)){ok=0;break}}if(!ok)continue;
      const de=ends.length?Math.min(...ends.map(q=>Math.hypot(q[0]-cx,q[1]-cy))):6;if(!relax&&(de<4.5||de>10))continue;const s=ds-(relax?de:0);if(s>bs){bs=s;best=[cx,cy]}}if(best)break}
  if(!best)return;const[x,y]=best;turts.push({kind:'turt',x,y,hx:x,hy:y,h:Math.atan2(L1.start[1]-y,L1.start[0]-x),st:'lurk',k:0,hp:TT.HP,max:TT.HP,flash:0,cd:0,fr:0,heat:0,dv:rnd(TT.DIVE[0],TT.DIVE[1]),wv:0});
  salas=salas.filter(s=>Math.hypot(s.x-x,s.y-y)>(G.arena?G.arena.r+6:14));dflies=dflies.filter(s=>Math.hypot(s.x-x,s.y-y)>(G.arena?G.arena.r+3:10))}
/* how far from the middle of its ground it may go: kept inside its ring of boards (its shell clear of them) */
function turtRoam(e,pad){const A=gard&&gard.arena;return A?A.r-pad:TT.LEASH}
/* the title's Turtle button (or #turtle): the bog with the boots on, set down a little way off the snapper, facing it */
function turtNear(){if(!(window.TURTFORCE||/(^|[#&])turtle\b/.test(location.hash)))return;if(bogTowers[0]&&gard.arena&&gard.arena.end){/* the boss is the old tower now: set down where the walk gives out, the planks beside you, facing it */const[x,y]=gard.arena.end,[cx,cy]=towerC(bogTowers[0]);P.x=x;P.y=y;P.vx=P.vy=0;P.aim=Math.atan2(cy-y,cx-x);camX=P.x;camY=P.y;return}const e=turts[0];if(!e)return;BOOTS=1;for(const r of[9,8.6,9.4,8.2,9.8])for(let q=0;q<16;q++){const a=1.571+q*.3927,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r,k=Math.floor(x)+Math.floor(y)*W;if(k<0||k>=N||solid[k]||!bogOnBoard(x,y))continue;/* on its ring of boards, the south side first */P.x=x;P.y=y;P.vx=P.vy=0;P.aim=Math.atan2(e.y-y,e.x-x);camX=P.x;camY=P.y;return}}
/* climbed onto its back: the pools' dragonflies come for you up there too */
function turtFlies(e){const n=TT.FLIES+(e.p2?1:0)-dflies.filter(f=>f.hp>0&&Math.hypot(f.x-e.x,f.y-e.y)<12).length;/* topped up, never piling up over the fight */for(let i=0;i<n;i++){const a=Math.random()*6.283,r=rnd(5,8);dflies.push({kind:'dfly',x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r,z:DF.Z+Math.round(turtTopZ(e)*16),h:a+Math.PI,vx:0,vy:0,home:null,st:'stalk',k:0,T:0,hp:DF.HP,max:DF.HP,flash:0,cd:rnd(.8,2),ph:Math.random()*6.283,tx:null,ty:null})}sfx('buzz')}
/* a wave of hatchlings clawing up out of the mud round you (never on the boards or in a pool, never right on top of you) */
function hatchWave(e,n){for(let i=0,tr=0;i<n&&tr<60&&hatches.filter(hatchLive).length<TT.MAXH+(e.p2?4:0);tr++){const a=Math.random()*6.283,r=rnd(3.5,6.5),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r,k=Math.floor(x)+Math.floor(y)*W;
  if(k<0||k>=N||solid[k]||gard.wet&&gard.wet[k]||gard.bwT&&gard.bwT[k]||Math.hypot(x-e.x,y-e.y)<TT.SR+.6||Math.hypot(x-e.hx,y-e.hy)>turtRoam(e,1))continue;
  hatches.push({kind:'hatch',x,y,h:Math.atan2(P.y-y,P.x-x),st:'rise',k:0,hp:TT.HHP,max:TT.HHP,flash:0,cd:rnd(.3,.8),fr:0,orb:Math.random()<.5?1:-1});burst(x,y,6,'#0e0a08',2);i++}
  sfx('squish')}
/* standing on its shell: how high you stand (tiles), for the drawing and the light */
function turtTopZ(e){const h=1.05*TT.SC;return e.st==='sink'?Math.max(0,1-e.k/TT.SINK)*h:e.st==='rock'?h+Math.sin(e.k*40)*.04:h}
function turtLift(){const e=P.onShell;return e?e.roof?towerLift(e):turtTopZ(e):0}
/* the row the turtle is drawn at (under you while you stand on it); what climbs it is drawn just after */
function turtRow(e){return P.onShell===e?depthRow(P.x,P.y)-.1:depthRow(e.x,e.y)}
function turtUpdate(dt){if(!turts.length&&!hatches.length)return;
  for(const e of turts){e.flash-=dt;e.k+=dt;if(e.studio){turtStudio(e,dt);continue}if(e.pin)continue;
    const d=Math.hypot(P.x-e.x,P.y-e.y),toP=Math.atan2(P.y-e.y,P.x-e.x),dif=Math.atan2(Math.sin(toP-e.h),Math.cos(toP-e.h)),turn=(to,r)=>{const df=Math.atan2(Math.sin(to-e.h),Math.cos(to-e.h));e.h+=Math.max(-r*dt,Math.min(r*dt,df))},
      alive=state==='play'&&P.hp>0;
    e.heat=Math.max(0,(e.heat||0)-dt*2);if(e.lag==null||e.lag<e.hp)e.lag=e.hp;else if(e.lag>e.hp){e.lagT=(e.lagT||0)-dt;if(e.lagT<=0)e.lag=Math.max(e.hp,e.lag-e.max*.3*dt)}/* the bar's drained chunk */
    if(e.st==='dead'){/* the carcass stays, half sunk: still in the way */}
    else if(e.st==='die'){if(e.k>2.5){e.st='dead';fuelKillDrop(e.x,e.y)}}
    else if(e.st==='lurk'){/* a hummock with its mouth open, until you come close */if(alive&&d<TT.WAKE&&sightClr(e.x,e.y,P.x,P.y)){e.awake=1;if(!e.met&&deathT<=0){/* the first time: the scene */e.met=1;ttCine={e,t:0,x0:camX,y0:camY,h:toP};P.vx=P.vy=0}else{e.st='rise';e.k=0;e.h=toP;sfx('roar');sfx('rumble');shake=Math.max(shake,.5);burst(e.x,e.y,24,'#0e0a08',4)}}}
    else if(e.st==='rise'){turn(toP,TT.TURN);if(e.k>=1.4){e.st='walk';e.k=0;e.cd=.8;e.wv=1.5}}
    else if(e.st==='walk'){if(!alive)continue;const home=Math.hypot(e.x-e.hx,e.y-e.hy);
      if(Math.hypot(P.x-e.hx,P.y-e.hy)>turtRoam(e,0)+10){/* you've left: it goes back and settles in the mud again */const a=Math.atan2(e.hy-e.y,e.hx-e.x);turn(a,TT.TURN);if(home>.4){const s=TT.V*dt;if(turtFree(e.x+Math.cos(e.h)*s,e.y+Math.sin(e.h)*s,1.8)){e.x+=Math.cos(e.h)*s;e.y+=Math.sin(e.h)*s}e.fr+=dt*4}else{e.st='lurk';e.k=0;e.awake=0;for(const h of hatches)if(h.st!=='die'){h.st='die';h.k=0}}continue}
      turn(toP,TT.TURN);if(d>3.6&&Math.abs(dif)<.9){const s=TT.V*dt*(e.p2?1.25:1),nx=e.x+Math.cos(e.h)*s,ny=e.y+Math.sin(e.h)*s;if(turtFree(nx,ny,1.8)&&(Math.hypot(nx-e.hx,ny-e.hy)<turtRoam(e,TT.SR+.3)||Math.hypot(nx-e.hx,ny-e.hy)<Math.hypot(e.x-e.hx,e.y-e.hy))){e.x=nx;e.y=ny}e.fr+=dt*4}
      e.cd-=dt;e.dv-=dt;
      const side=Math.abs(dif)>.6&&Math.abs(dif)<2.1/* beside it (never behind) */,sd=dif>0?1:-1;
      if(e.cd<=0&&side&&d<TT.SR+1.1&&Math.random()<.4){/* right at its side: a front claw rakes out */e.st='cwind';e.k=0;e.cs=sd;sfx('hgroan')}
      else if(e.cd<=0&&Math.abs(dif)>.5&&Math.abs(dif)<1.7&&(()=>{const[hx,hy]=turtHead(e);return Math.hypot(P.x-hx,P.y-hy)<3.4})()&&sightClr(e.x,e.y,P.x,P.y)){/* beside its head and neck (where you burn it from): it turns its head round and bites sideways */e.st='wwind';e.k=0;e.yw=e.yw||0;e.nl=TT_SWN;e.hit=0;sfx('hgroan')}
      else if(e.cd<=0&&d<TT.REACH+2.1*TT.SC&&Math.abs(dif)<.6&&sightClr(e.x,e.y,P.x,P.y)){e.st='swind';e.k=0;e.dbl=e.p2?1:0;sfx('hgroan')}
      else if(e.cd<=0&&d>=TT.REACH+2.1*TT.SC&&d<TT.REACH+2.1*TT.SC+TT.LUNGE+1&&Math.abs(dif)<.5&&sightClr(e.x,e.y,P.x,P.y)){/* too far to bite: it lurches at you through the mud, then bites */e.st='lwind';e.k=0;sfx('rumble')}
      else if(e.dv<=0&&d>3.2){/* down into the mud, to come up under you */e.st='sink';e.k=0;e.atk=1}}
    else if(e.st==='cwind'){if(e.k>=.2){e.st='claw';e.k=0;e.hit=0;sfx('whoosh')}}
    else if(e.st==='claw'){const a=Math.atan2(Math.sin(toP-e.h),Math.cos(toP-e.h));if(!e.hit&&alive&&!P.onShell&&d<TT.SR+1.4&&a*e.cs>.4&&Math.abs(a)<2.3){e.hit=1;hurtPlayer(1);P.vx=Math.cos(toP)*8;P.vy=Math.sin(toP)*8;P.stagger=.3;shake=Math.max(shake,.3);sfx('thud')}if(e.k>=.35){e.st='rec';e.k=0}}
    else if(e.st==='wwind'){/* the neck drawn in, the head swinging round to point at you (it follows, but not fast: move late and it misses) */const K=TT.SC/16,rx=e.x+Math.cos(e.h)*22*K,ry=e.y+Math.sin(e.h)*22*K,want=Math.max(-TT_SWYAW,Math.min(TT_SWYAW,Math.atan2(Math.sin(Math.atan2(P.y-ry,P.x-rx)-e.h),Math.cos(Math.atan2(P.y-ry,P.x-rx)-e.h))*180/Math.PI)),dy=want-e.yw;e.yw+=Math.max(-dt*(e.p2?200:160),Math.min(dt*(e.p2?200:160),dy));
      if(e.k>=(e.p2?.3:.4)){e.st='sweep';e.k=0;e.hit=0;e.nlT=Math.max(8,Math.min(TT_SWMAX,Math.hypot(P.x-rx,P.y-ry)*16/TT.SC-15));sfx('hchomp');shake=Math.max(shake,.15)}}
    else if(e.st==='sweep'){/* the lash: thrown out along its aim, held there jaws open (the head open to the flame), then hauled back */e.nl=e.k<.1?TT_SWN+(e.nlT-TT_SWN)*e.k/.1:e.k<.5?e.nlT:Math.max(TT_SWN,e.nlT-(e.nlT-TT_SWN)*(e.k-.5)/.2);
      if(!e.hit&&alive&&!P.onShell&&e.k<.3){const[hx,hy]=turtHead(e),K=TT.SC/16,rx=e.x+Math.cos(e.h)*22*K,ry=e.y+Math.sin(e.h)*22*K,dx=hx-rx,dy=hy-ry,L2=dx*dx+dy*dy||1,q=Math.max(.3,Math.min(1,((P.x-rx)*dx+(P.y-ry)*dy)/L2));
        if(Math.hypot(P.x-rx-dx*q,P.y-ry-dy*q)<1.1){e.hit=1;hurtPlayer(2);const a=e.h+e.yw*Math.PI/180;P.vx=Math.cos(a)*8;P.vy=Math.sin(a)*8;P.stagger=.35;shake=Math.max(shake,.45);burst(P.x,P.y,8,'#5a1841',3);sfx('thud')}}
      if(e.k>=.7){e.st='rec';e.k=0;e.yw=0;e.nl=TT_SWN}}
    else if(e.st==='lwind'){turn(toP,2);if(Math.random()<dt*20)burst(e.x+rnd(-2,2),e.y+rnd(-1,1.4),2,'#0e0a08',2);if(e.k>=.3){e.st='lunge';e.k=0;e.lx=e.x;e.ly=e.y;e.hit=0;sfx('roar')}}
    else if(e.st==='lunge'){/* the lurch: its whole bulk shoved forward a few tiles, fast, a bow wave of mud */const s=TT.LUNGE/.4*dt,nx=e.x+Math.cos(e.h)*s,ny=e.y+Math.sin(e.h)*s;if(turtFree(nx,ny,1.8)&&Math.hypot(nx-e.hx,ny-e.hy)<turtRoam(e,TT.SR+.3)){e.x=nx;e.y=ny}e.fr+=dt*10;if(Math.random()<dt*30)burst(e.x+Math.cos(e.h)*TT.SR,e.y+Math.sin(e.h)*TT.SR,2,'#0e0a08',3);
      if(!e.hit&&alive&&!P.onShell&&d<TT.SR+.4){e.hit=1;hurtPlayer(2);const a=toP;P.vx=Math.cos(a)*9;P.vy=Math.sin(a)*9;P.stagger=.4;shake=Math.max(shake,.5);sfx('thud')}
      if(e.k>=.4){e.st='swind';e.k=0;e.dbl=e.p2?1:2/* straight into a quick bite */}}
    else if(e.st==='swind'){turn(toP,e.dbl===2?1.4:.9)/* it tracks you while it draws back: step aside late or it has you */;if(e.k>=(e.dbl===2?.22:e.p2?.3:.38)){e.st='snap';e.k=0;e.hit=0;sfx('hchomp');shake=Math.max(shake,.15)}}
    else if(e.st==='snap'||e.st==='out'){/* the neck shoots out along the line it was aimed: it bites whatever stands on that line */
      if(!e.hit&&alive&&!P.onShell){const r=turtExt(e)+2.1*TT.SC,ax=e.x+Math.cos(e.h)*1.6*TT.SC,ay=e.y+Math.sin(e.h)*1.6*TT.SC,bx=e.x+Math.cos(e.h)*r,by=e.y+Math.sin(e.h)*r,dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1,q=Math.max(0,Math.min(1,((P.x-ax)*dx+(P.y-ay)*dy)/L2));
        if(Math.hypot(P.x-ax-dx*q,P.y-ay-dy*q)<1.05){e.hit=1;hurtPlayer(2);P.vx=Math.cos(e.h)*7;P.vy=Math.sin(e.h)*7;P.stagger=.35;shake=Math.max(shake,.45);burst(P.x,P.y,8,'#5a1841',3);sfx('thud')}}
      if(e.st==='snap'&&e.k>=.14){e.st='out';e.k=0}
      else if(e.st==='out'&&e.k>=(e.dbl===1?.25:.7)){if(e.dbl===1){e.dbl=2;e.st='swind';e.k=0}else{e.st='rec';e.k=0}}}
    else if(e.st==='rec'){if(e.k>=.25){e.st='walk';e.k=0;e.cd=e.p2?rnd(.15,.45):rnd(.3,.7)}}
    else if(e.st==='tuck'){/* drawn in: it stays down until enough of its hatchlings have been killed up on its back (or, with nobody on it, a while) */
      if(P.onShell===e){if(!e.df){e.df=1;turtFlies(e)}}else e.off=(e.off||0)+dt;
      if((e.kills||0)>=(e.p2?TT.KILLS+2:TT.KILLS)||e.off>=TT.TUCK){e.st='rock';e.k=0;sfx('rumble')}}
    else if(e.st==='rock'){/* the warning: it rocks, the mud sucking round it */shake=Math.max(shake,.12);if(Math.random()<dt*20)burst(e.x+rnd(-2,2),e.y+rnd(-1,1.4),2,'#0e0a08',2);if(e.k>=TT.ROCK){e.st='sink';e.k=0;e.atk=0;sfx('gulp')}}
    else if(e.st==='sink'){if(Math.random()<dt*30)burst(e.x+rnd(-2,2),e.y+rnd(-1,1.4),2,'#0e0a08',2);
      if(e.k>=TT.SINK){if(P.onShell===e){/* still on top: it takes you down with it */P.onShell=null;P.sink=1;P.hp=0;sfx('gulp');shake=Math.max(shake,.6);if(state==='play')gameOver()}e.st='under';e.k=0;e.heat=0}}
    else if(e.st==='under'){/* a slow heave under the mud, coming for you; it never leaves its ring of boards, and never comes up under them */
      const A=gard&&gard.arena,pr=A?Math.hypot(P.x-A.x,P.y-A.y):0,onStone=A&&A.stones.some(q=>Math.hypot(P.x-q[0],P.y-q[1])<1.3),
        lim=A&&!onStone&&pr<A.r+1.2?A.r-.3/* inside, or on the ring's boards: it comes right up under you */:turtRoam(e,TT.SR+.3)/* on a stone, or outside: it can't reach */;let gx=P.x,gy=P.y;{const dx=gx-e.hx,dy=gy-e.hy,dd=Math.hypot(dx,dy);if(dd>lim){gx=e.hx+dx/dd*lim;gy=e.hy+dy/dd*lim}}
      if(alive){const a=Math.atan2(gy-e.y,gx-e.x),s=(e.p2?3.6:3.1)*dt,dg=Math.hypot(gx-e.x,gy-e.y);if(dg>.1){const st=Math.min(s,dg),nx=e.x+Math.cos(a)*st,ny=e.y+Math.sin(a)*st,k=Math.floor(nx)+Math.floor(ny)*W;if(k>=0&&k<N&&!solid[k]){e.x=nx;e.y=ny}e.h=a}}
      if(Math.random()<dt*14)burst(e.x+rnd(-1,1),e.y+rnd(-.5,.5),1,'#2c3050',1.5);
      if(e.k>=TT.UNDER||alive&&d<.5){e.st='burst';e.k=0;e.hit=0;sfx('roar');shake=Math.max(shake,.55);burst(e.x,e.y,30,'#0e0a08',5)}}
    else if(e.st==='burst'){/* up out of the mud beneath you, smashing the ring's boards if that's where you stood (never the stones) */if(!e.hit&&alive&&d<TT.SR+.2){e.hit=1;if(bogBreakBoards(P.x,P.y,2.4)){sfx('crack');shake=Math.max(shake,.7)}hurtPlayer(2);const a=d>.05?toP:Math.random()*6.283;P.vx=Math.cos(a)*9;P.vy=Math.sin(a)*9;P.stagger=.45;P.hop=Math.max(P.hop||0,.25);sfx('thud')}
      if(e.k>=.9){/* somewhere it can stand: shoved clear of anything solid */if(!turtFree(e.x,e.y,1.8)){let bx=e.x,by=e.y;for(let r=.5;r<6&&!turtFree(bx,by,1.8);r+=.5)for(let q=0;q<12;q++){const x=e.x+Math.cos(q*.52)*r,y=e.y+Math.sin(q*.52)*r;if(turtFree(x,y,1.8)){bx=x;by=y;break}}e.x=bx;e.y=by}
        e.st='walk';e.k=0;e.cd=.9;e.dv=e.p2?rnd(8,11):rnd(TT.DIVE[0],TT.DIVE[1])}}
    /* the waves of hatchlings while it's up and fighting */if(e.awake&&alive&&e.st!=='die'&&e.st!=='dead'&&e.st!=='lurk'){e.wv-=dt;if(e.wv<=0){e.wv=P.onShell===e?3.5:e.p2?TT.WAVE-2:TT.WAVE;hatchWave(e,TT.WAVE_N+(e.p2?1:0))}}
    /* its shell: you climb it only while it is drawn in; otherwise it shoves you off. On it, step past the edge and you hop down */
    if(e.st!=='under'&&e.st!=='gone'){const dx=P.x-e.x,dy=P.y-e.y,dd=Math.hypot(dx,dy)||1e-3;
      if(P.onShell===e){if(dd>TT.TOP){P.onShell=null;const r=TT.SR+.25;P.x=e.x+dx/dd*r;P.y=e.y+dy/dd*r;P.hop=Math.max(P.hop||0,.2);sfx('step')}}
      else if(dd<TT.SR&&!P.fly&&!P.grabbed&&alive){if(e.st==='tuck'||e.st==='rock'){P.onShell=e;sfx('step');const r=Math.min(dd,TT.TOP-.15);P.x=e.x+dx/dd*r;P.y=e.y+dy/dd*r}else{P.x=e.x+dx/dd*TT.SR;P.y=e.y+dy/dd*TT.SR}}}
    else if(P.onShell===e)P.onShell=null}
  /* the hatchlings: they scuttle at you and nip; while you're up on the shell they can only circle round under it */
  const T=turts.find(q=>q.st!=='dead'&&q.st!=='die');
  const onTop=!!(T&&P.onShell===T),shellUp=T&&(T.st==='tuck'||T.st==='rock'||T.st==='sink');let climbing=hatches.filter(h=>h.st==='climb').length;
  for(const h of hatches){h.k+=dt;h.flash-=dt;if(h.pin||h.studio){if(h.studio)hatchStudio(h,dt);continue}
    if(h.st==='die'){if(h.k>.6)h.gone=1;continue}if(h.st==='rise'){if(h.k>=.5){h.st='run';h.k=0}continue}
    /* up on the shell: it rides it down into the mud, or hops off when the shell comes back out */
    if((h.up||h.st==='climb')&&T){if(T.st==='under'){h.st='die';h.k=0;continue}h.z=h.up?turtTopZ(T):h.z;
      if(!shellUp){const a=Math.atan2(h.y-T.y,h.x-T.x);h.x=T.x+Math.cos(a)*(TT.SR+.3);h.y=T.y+Math.sin(a)*(TT.SR+.3);h.up=0;h.z=0;h.st='run';h.k=0}}
    else if(h.up||h.st==='climb'){h.up=0;h.z=0;h.st='run'}
    const fi=h.up?-1:fidx(h.x,h.y);if(fi>=0&&fire[fi]>0)hurtHatch(h,6*dt);if(h.st==='die')continue;
    const d=Math.hypot(P.x-h.x,P.y-h.y),alive=state==='play'&&P.hp>0;let gx=P.x,gy=P.y;
    if(onTop&&!h.up&&h.st!=='climb'){/* to the foot of the shell on your side, then up it: slowly, one or two at a time, over the rim right by you */
      const ah=Math.atan2(h.y-T.y,h.x-T.x),ap=Math.atan2(P.y-T.y,P.x-T.x),df=Math.atan2(Math.sin(ap-ah),Math.cos(ap-ah)),a=ah+Math.max(-.6,Math.min(.6,df));gx=T.x+Math.cos(a)*(TT.SR+.4);gy=T.y+Math.sin(a)*(TT.SR+.4);
      if(h.st==='run'&&h.cd<=0&&climbing<2&&Math.hypot(h.x-T.x,h.y-T.y)<TT.SR+.8&&Math.abs(df)<1.2){h.st='climb';h.k=0;h.ca=ah;h.z=0;climbing++;sfx('skit')}}
    const ta=Math.atan2(gy-h.y,gx-h.x);if(h.st!=='climb')h.h+=Math.atan2(Math.sin(ta-h.h),Math.cos(ta-h.h))*Math.min(1,dt*8);h.cd-=dt;
    const canBite=onTop?h.up:!P.onShell;
    if(h.st==='climb'){/* clawing its way up the side */const f=Math.min(1,h.k/1.6),rr=TT.SR+.3-(TT.SR+.3-(TT.TOP-.3))*f;h.x=T.x+Math.cos(h.ca)*rr;h.y=T.y+Math.sin(h.ca)*rr;h.h=h.ca+Math.PI;h.z=turtTopZ(T)*Math.min(1,f*1.2);h.fr+=dt*6;if(f>=1){h.up=1;h.st='run';h.k=0;h.cd=.4}}
    else if(h.st==='run'&&alive){if(Math.hypot(gx-h.x,gy-h.y)>.55){const s=TT.HV*dt*(h.up?.7:1),nx=h.x+Math.cos(h.h)*s,ny=h.y+Math.sin(h.h)*s,k=Math.floor(nx)+Math.floor(ny)*W;
        if(h.up){if(Math.hypot(nx-T.x,ny-T.y)<TT.TOP){h.x=nx;h.y=ny}}else if(k>=0&&k<N&&!solid[k]&&!(gard.wet&&gard.wet[k]&&!(gard.bwT&&gard.bwT[k]))){h.x=nx;h.y=ny}h.fr+=dt*12}
      if(canBite&&h.cd<=0&&d<.7){h.st='nip';h.k=0;h.hit=0}}
    else if(h.st==='nip'){if(!h.hit&&h.k>.1&&d<.75&&canBite){h.hit=1;hurtPlayer(1);sfx('hchomp')}if(h.k>=.25){h.st='rec';h.k=0}}
    else if(h.st==='rec'){if(h.k>=.7){h.st='run';h.k=0;h.cd=rnd(.6,1.1)}}
    /* one to a tile: they never pile into each other, or into the big one's shell (unless they're up on it) */
    for(const o of hatches)if(o!==h&&hatchLive(o)&&!!o.up===!!h.up&&o.st!=='climb'&&h.st!=='climb'){const dx=h.x-o.x,dy=h.y-o.y,dd=Math.hypot(dx,dy);if(dd<.8&&dd>0){const p=(.8-dd)*.5;h.x+=dx/dd*p;h.y+=dy/dd*p}}
    if(T&&T.st!=='under'&&!h.up&&h.st!=='climb'){const dx=h.x-T.x,dy=h.y-T.y,dd=Math.hypot(dx,dy)||1e-3;if(dd<TT.SR+.3){h.x=T.x+dx/dd*(TT.SR+.3);h.y=T.y+dy/dd*(TT.SR+.3)}}}
  hatches=hatches.filter(h=>!h.gone)}
/* the studio's turtle and hatchling: pinned, the chosen action looped */
function turtStudio(e,dt){const a=STUDIO.anim||'idle';e.awake=0;e.sk=(e.sk||0)+dt;
  if(a==='walk'){e.st='walk';e.fr=(e.fr||0)+dt*4}
  else if(a==='snap'){if(e.sk>2.6)e.sk=0;const s=e.sk;if(s<.7){e.st='swind';e.k=s}else if(s<.84){e.st='snap';e.k=s-.7}else if(s<1.84){e.st='out';e.k=s-.84}else{e.st='walk';e.fr=0}}
  else if(a==='tuck')e.st='tuck';else if(a==='rock'){e.st='rock';e.k=e.sk%TT.ROCK}else e.st='lurk'}
function hatchStudio(h,dt){const a=STUDIO.anim||'idle';if(a==='walk'){h.st='run';h.fr=(h.fr||0)+dt*8}else if(a==='nip'){if(h.k>.9)h.k=0;h.st=h.k<.25?'nip':'run'}else{h.st='run';h.fr=0}}
