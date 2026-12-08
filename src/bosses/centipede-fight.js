// ---------- boss test: the centipede in the great hall ----------
// Quiet hall, egg sacs in the corners. Burn one and the centipede comes up and rages at you. The banquet tables cut the hall into lanes;
// it ploughs through them and the pieces either side tip up as cover. Out of its sight it hunts your last spot, then stops to look around.
// Six chandeliers hang two over each lane on ropes tied to the walls (the middle lane's to the tables): burn a rope and the chandelier drops
// on whatever is under it, cracking that piece of armour and stunning it; a miss spills burning oil. Only bare flesh takes damage.
// Millipedes stalk you the whole time; now and then a group runs off to lay a new sac, ignoring you; once it's laid they all come for you.
// Burning a sac scatters them and pulls the centipede to the fire. Killed, it makes one last charge through the barricade into the front doors.
let BF=null;const GREATCOLS=[[77,88],[86,88],[77,99],[86,99]];/* mirrored about the hall's centre line (x 82.5): the aisle between the table lines is 5 tiles, its runner in the middle */const BOSS_HP=300,BOSS_DMG=.45,BOSS_BUILD=4;
// In Level 1 the hall's two spoke doors stay sealed until the four wing zones are clear; once the fight starts and you're inside, they shut again behind you.
const BC=c=>!!(BF&&c.queen&&c.nest===BF.n),bfOn=()=>!!(BF&&BF.n&&BF.state!=='quiet'&&BF.n.state!=='dead'),BF0n=()=>nests.find(q=>q.bossOnly);
function bfDoors(open,quiet){/* quiet: set up that way at the start, no noise, shake or dust */let hit=false;for(const d of doors){if(!d.hall||(!d.st)===open)continue;hit=true;d.st=open?null:'sealed';for(let q=0;q<d.w;q++){const k=d.horiz?d.x+q+d.y*W:d.x+(d.y+q)*W,x=k%W,y=(k/W)|0;solid[k]=open?0:11;blockOf[k]=open?-1:d.bi;if(!quiet)burst(x+.5,y+.5,10,'#5a5468',4)}}
  if(hit){fieldDirty=true;if(quiet)return;fieldDirty=true;shake=Math.max(shake,.5);sfx('boom');sfx('rumble')}}
function bfGate(){if(!BF||BOSSM||BF.open||!nests.every(q=>q.bossOnly||q.state==='dead'))return;BF.open=true;BF.openT=t+2.6}
function bfSealIn(){// the fight is on and you're inside the hall: shut it, and kit you out as you'd be by now
  const g=BF.g;if(BF.sealed||P.x<g.x+.7||P.x>g.x+g.w-.7||P.y<g.y+.7||P.y>g.y+g.h-.7)return;BF.sealed=true;bfDoors(false);if(!CARTM){P.amax=Math.max(P.amax,12);P.armor=P.amax;P.flame=Math.max(P.flame,6)}P.fuel=100;updBtns();showBanner('THE DOORS SHUT BEHIND YOU','','#ff3a3a')}
function bfInit(){const g=L1R.find(r=>r.id==='great');if(!g)return null;const fl=(x,y)=>x>=g.x&&x<g.x+g.w&&y>=g.y&&y<=112&&!solid[x+y*W]&&!lvl[x+y*W];
  const near=(x,y)=>{let b=null,bd=1e9;for(let yy=g.y;yy<=112;yy++)for(let xx=g.x;xx<g.x+g.w;xx++){if(!fl(xx,yy))continue;const d=Math.hypot(xx+.5-x,yy+.5-y);if(d<bd){bd=d;b=[xx+.5,yy+.5]}}return b};
  const B={n:BF0n(),sealed:BOSSM,open:BOSSM,state:'quiet',smoke:[],flung:[],dishes:[],litter:[],sacs:[],chand:[],lays:[],laySpots:[],edge:[],layT:28,mode:'stalk',scatterT:0,lure:null,cracks:0,spawnT:2,g};
  for(const[x,y]of[[72.5,76.5],[92.5,76.5],[72.5,111.5],[92.5,111.5]]){const q=near(x,y);if(q)B.sacs.push({x:q[0],y:q[1],burn:0,gone:false,grow:1})}
  for(const[x,y]of[[72.5,76.5],[92.5,76.5],[72.5,111.5],[92.5,111.5],[72,94],[93,94],[82.5,76.5],[82.5,112]]){const q=near(x,y);if(q)B.laySpots.push({x:q[0],y:q[1]})}
  for(const cy of[GREATCOLS[0][1]+1,GREATCOLS[2][1]+1])for(const[cx,bx,hz]of[[74.5,71.15,0],[82.5,78.92,g.H-.4],[90.5,93.85,0]]){const lit=chandLit();B.chand.push({x:cx,y:cy+.5,bx,by:cy+.5,anchor:-1,state:'up',heat:0,t:0,z:3.4,vz:0,sw:Math.random()*6,lit,litF:lit.filter(Boolean).length/14,...(hz?{hz}:{})})}
  for(let y=g.y;y<=112;y++)for(let x=g.x;x<g.x+g.w;x++)if(fl(x,y)&&(isWall(x-1,y)||isWall(x+1,y)||isWall(x,y-1)))B.edge.push([x+.5,y+.5]);
  return B}
function bfCine(dt){// the game holds: the camera drifts to the centre, the centipede heaves itself up out of the floor and rears, then the camera comes back to you
  const B=BF,C=B.cine,n=B.n,c=cents.find(q=>q.queen&&!q.dead);C.t+=dt;const ease=x=>x<0?0:x>1?1:x*x*(3-2*x),hudT=52/TS,pcx=P.x,pcy=P.y-hudT-.9,ncx=n.fx,ncy=n.fy-1.6-hudT;
  const PAN=.9,RISE=3,BACK=.9;let f;if(C.t<PAN)f=ease(C.t/PAN);else if(C.t<PAN+RISE)f=1;else f=1-ease((C.t-PAN-RISE)/BACK);camX=pcx+(ncx-pcx)*f;camY=pcy+(ncy-pcy)*f;
  if(c&&C.t>=PAN*.7&&C.t<PAN+RISE){const r=C.t-PAN*.7;if(c.segs.some(q=>q.hidden)){steerCent(c,dt*.6,false);layoutCent(c)}c.rear=r<1.1?ease(r/1.1):r<RISE-.8?1+Math.sin(r*4)*.05:Math.max(0,1-(r-(RISE-.8))/.35);
    if(r>RISE-.45&&!C.slam){C.slam=true;shake=1;hitstop=.15;sfx('boom');burst(c.segs[0].x,c.segs[0].y,40,'#5a4532',8)}if(Math.random()<dt*14)burst(n.fx+rnd(-1.5,1.5),n.fy+rnd(-1,1),2,'#5a4532',4);shake=Math.max(shake,.25);if(!C.roar&&r>.8){C.roar=true;sfx('roar');showBanner('THE CENTIPEDE','it rises out of the floor','#ff3a3a')}}
  for(const p2 of parts){p2.x+=p2.vx*dt;p2.y+=p2.vy*dt;p2.life-=dt}parts=parts.filter(p2=>p2.life>0);for(const d of debris){d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vz-=20*dt;if(d.z<0){d.z=0;d.vz*=-.35;d.vx*=.5;d.vy*=.5}d.life-=dt}debris=debris.filter(d=>d.life>0);
  if(banner){banner.life-=dt;if(banner.life<=0)banner=null}shake=Math.max(0,shake-dt*.6);
  if(C.t>=PAN+RISE+BACK){B.cine=null;if(c){c.rear=0;c.bm='chase'}for(let q=0;q<22;q++){const a=Math.random()*6.283,r=rnd(1.5,4);const x=n.fx+Math.cos(a)*r,y=n.fy+Math.sin(a)*r;if(isSolid(Math.floor(x),Math.floor(y)))continue;for(const m of bfMilli(x,y,n))m.esc=Math.random()<.6}}}
let nestCine=null;const NC={pan:.8,hold:1.4,back:.8};
function nestSpot(){/* a nest comes on screen for the first time: the game holds, the camera goes to it, NEST FOUND, back to you */if(nestCine||state!=='play'||P.cocoon||deathT>0||introT>0)return;const hx=VW/2/TS-1.5,hy=VH/2/TS-1.5;
  for(const n of nests){if(n.found||!NESTB(n)||n.state==='dead')continue;if(Math.abs(n.fx-camX)<hx&&Math.abs(n.fy-1-camY)<hy){n.found=1;nestCine={n,t:0,x0:camX,y0:camY};P.vx=P.vy=0;sfx('zone');return}}}
function nestCineTick(dt){const C=nestCine,n=C.n,e=x=>x<0?0:x>1?1:x*x*(3-2*x),hudT=52/TS;C.t+=dt;const f=C.t<NC.pan?e(C.t/NC.pan):C.t<NC.pan+NC.hold?1:1-e((C.t-NC.pan-NC.hold)/NC.back);
  camX=C.x0+(n.fx-C.x0)*f;camY=C.y0+(n.fy-3.2-hudT-C.y0)*f;if(!C.b&&C.t>=NC.pan*.8){C.b=1;showBanner('NEST FOUND','','#ff5a4a');banner.life=NC.hold+.4}
  scurSpawn(n,dt);for(const m of mites)if(!m.dead&&m.scur)scurTick(m,dt);mites=mites.filter(m=>!m.dead);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;p.life-=dt}parts=parts.filter(p=>p.life>0);if(banner){banner.life-=dt;if(banner.life<=0)banner=null}shake=Math.max(0,shake-dt*.6);
  if(C.t>=NC.pan+NC.hold+NC.back){camX=C.x0;camY=C.y0;nestCine=null}}
/* a sleeping nest is never still: millipedes pour out of its base, run a short loop on the floor and slip back in, until you wake it */
function scurSpawn(n,dt){n.scT=(n.scT??rnd(.2,.6))-dt;if(n.scT>0)return;n.scT=rnd(.25,.7);if(mites.length>=MAXM-10||Math.hypot(P.x-n.fx,P.y-n.fy)>22)return;if(mites.filter(m=>!m.dead&&m.scN===n).length>=9)return;
  const ox=n.fx+rnd(-2.2,2.2),oy=n.fy+.75;if(isSolid(Math.floor(ox),Math.floor(oy)))return;const a=rnd(.15,Math.PI-.15),r=rnd(1.5,3.6),gx=ox+Math.cos(a)*r*1.3,gy=oy+Math.sin(a)*r;if(isSolid(Math.floor(gx),Math.floor(gy)))return;
  const b=mites.length;spawnSmall('milli',ox,oy,null);const m=mites[b];if(!m)return;m.scur=1;m.scN=n;m.nest=null;m.scout=false;m.sgx=gx;m.sgy=gy;m.sox=ox;m.soy=oy;m.sback=0;m.sp=rnd(1.6,2.4);m.h=Math.atan2(gy-oy,gx-ox);burst(ox,oy,3,'#3a2e22',1.5)}
function scurTick(m,dt){const n=m.scN;if(!n||n.state!=='dormant'){m.scur=0;if(n&&n.state==='active'){m.nest=n}return false}
  let tx=m.sback?m.sox:m.sgx,ty=m.sback?m.soy:m.sgy;const dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy);
  if(d<.15){if(m.sback){m.dead=true;m.quiet=1;return true}m.sback=1;if(Math.random()<.5){m.sgx=m.x+rnd(-1.2,1.2);m.sgy=m.y+rnd(-.8,.8);if(!isSolid(Math.floor(m.sgx),Math.floor(m.sgy))){m.sback=0}}return true}
  const wv=Math.sin(t*6+m.ph)*.6,h=Math.atan2(dy,dx)+wv;m.h+=(((h-m.h+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)*Math.min(1,dt*10);const st=Math.min(d,m.sp*dt),nx=m.x+Math.cos(m.h)*st,ny=m.y+Math.sin(m.h)*st;
  if(!isSolid(Math.floor(nx),Math.floor(ny))){m.x=nx;m.y=ny}else{m.x+=dx/d*st;m.y+=dy/d*st}m.spd=m.sp;m.step=(m.step||0)+dt*14;if(m.tr){const lp=m.tr[m.tr.length-1];if(!lp||Math.hypot(lp[0]-m.x,lp[1]-m.y)>.04){m.tr.push([m.x,m.y]);if(m.tr.length>70)m.tr.shift()}}if(Math.random()<dt*.6)sfx('skit');return true}
function bfTailOff(c,i){const T=c.tail,n=c.segs.length;if(!T||i<n-2)return[0,0];const w=i===n-1?1:.45,ca=Math.cos(T.a),sa=Math.sin(T.a);let o=0;if(T.ph==='wind')o=-.35*w*Math.min(1,T.t/.45)+Math.sin(t*55)*.06;else if(T.ph==='strike')o=w*(-.35+1.6*Math.sin(Math.min(1,T.t/.2)*Math.PI*.5));else o=w*1.25*(1-Math.min(1,T.t/.4));return[ca*o,sa*o]}
function bfOverPlayer(){const c=cents.find(q=>q.queen&&!q.dead);if(!c||!draw.ec)return;const rr=TS*SEGR*(c.sz||1)*1.05;let any=false,bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;ctx.save();ctx.beginPath();
  for(const s of c.segs){if(s.hidden||Math.hypot(s.x-P.x,s.y-P.y)>4.5||s.y<P.y-.15)continue;const tO=c.tail?bfTailOff(c,c.segs.indexOf(s)):[0,0],x=X(s.x+tO[0]),y=Y(s.y+tO[1]);ctx.moveTo(x+rr,y);ctx.ellipse(x,y,rr,rr,0,0,6.283);any=true;bx0=Math.min(bx0,x-rr);by0=Math.min(by0,y-rr);bx1=Math.max(bx1,x+rr);by1=Math.max(by1,y+rr)}
  if(!any){ctx.restore();return}ctx.clip();const sx0=Math.max(0,Math.floor((bx0+shx)*dpr)),sy0=Math.max(0,Math.floor((by0+shy)*dpr)),sx1=Math.min(draw.ec.width,Math.ceil((bx1+shx)*dpr)),sy1=Math.min(draw.ec.height,Math.ceil((by1+shy)*dpr));
  if(sx1>sx0&&sy1>sy0){const w=sx1-sx0,h=sy1-sy0;if(!draw.tmp2)draw.tmp2=document.createElement('canvas');const tc=draw.tmp2;if(tc.width<w||tc.height<h){tc.width=Math.max(tc.width,w);tc.height=Math.max(tc.height,h)}const tx=tc.getContext('2d');tx.imageSmoothingEnabled=false;tx.globalCompositeOperation='source-over';tx.clearRect(0,0,w,h);tx.drawImage(draw.ec,sx0,sy0,w,h,0,0,w,h);tx.globalCompositeOperation='source-atop';const lk=lc.width/VW;tx.drawImage(lc,sx0/dpr*lk,sy0/dpr*lk,w/dpr*lk,h/dpr*lk,0,0,w,h);tx.globalCompositeOperation='source-over';ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(tc,0,0,w,h,sx0,sy0,w,h)}
  ctx.restore()}
// the boss body: glossy black carapace spheres, lit after the scene's darkness by the torch and the lights around it (a hard white glint toward the light,
// a lit rim on that side, a warm glint from fire and candles), so it reads as one black animal against the floor and never shifts colour as it moves
function bfLight(x,y){let k=0,dx=0,dy=0,w=0;const d=Math.hypot(LX-x,LY-y),tr=lastTr||10,tk=Math.pow(Math.max(0,1-d/tr),1.2)*1.2;if(tk>0&&losClear(LX,LY,x,y)){k+=tk;dx+=(LX-x)/(d||1)*tk;dy+=(LY-y)/(d||1)*tk}
  for(const[lx2,ly2,r,i,c]of lastLs){if(Math.abs(lx2-LX)<.6&&Math.abs(ly2-LY)<.6)continue;const dd=Math.hypot(lx2-x,ly2-y);if(dd>=r)continue;const f=i*(1-dd/r)*.7;k+=f;dx+=(lx2-x)/(dd||1)*f;dy+=(ly2-y)/(dd||1)*f;if(c&&c[0]==='2')w+=f}
  const l=Math.hypot(dx,dy)||1;return[Math.min(1.3,k),dx/l,dy/l,Math.min(1,w/(k||1))]}
function bfLip(nest,sz){const x=X(nest.fx),y=Y(nest.fy);ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,y+1e4);ctx.ellipse(x,y,TS*1.45*sz,TS*.8*sz,0,0,6.283);ctx.clip()}
function bfOff(c,i){const o=c.tail?bfTailOff(c,i):[0,0];if(c.grab&&i<3){const G=c.grab,pa=c.heading+1.57,k=(3-i)/3;if(G.ph==='wind'&&G.to){const ta=Math.atan2(G.to[1]-c.segs[0].y,G.to[0]-c.segs[0].x),ba=ta+Math.PI,w=.5*k*(G.t/.15);o[0]+=Math.cos(ba)*w;o[1]+=Math.sin(ba)*w}else if(G.ph==='hold'){const amp=Math.sin(G.t*24)*.28*Math.min(1,G.t/.15)*k;o[0]+=Math.cos(pa)*amp;o[1]+=Math.sin(pa)*amp}}if(c.agony>0){const k=Math.min(1,c.agony/.6),a=(c.segs[i].a||0)+1.57,amp=(i===0?.55:.32)*k*Math.sin(t*(i===0?26:15)+i*1.2);o[0]+=Math.cos(a)*amp;o[1]+=Math.sin(a)*amp}return o}
function drawBossBody(pass){const c=cents.find(q=>q.queen&&!q.dead);if(!c)return;const n=c.segs.length,u=Math.max(1,Math.round(TS/16)),sz=c.sz||1,nest=c.nest,fh=wallH[82+119*W]||6.4;
  ctx.save();ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,Y(120-fh)+1e4);if(draw.hole)ctx.arc(draw.hole.x,draw.hole.y,draw.hole.r,0,6.283);ctx.clip();
  const spot=i=>{const s=c.segs[i],lift=0,tO=bfOff(c,i);let dep=0;if(nest&&(c.age||0)<14)dep=clamp(1-Math.hypot(s.x+tO[0]-nest.fx,s.y+tO[1]-nest.fy)/(1.9*sz),0,1);const R0=TS*SEGR*sz*.95;return[X(s.x+tO[0]),Y(s.y+tO[1])-lift+dep*R0*1.25,dep]};
  {const R0=TS*SEGR*sz*.95;ctx.lineCap='round';for(let i=0;i<n-1;i++){const a=c.segs[i],b=c.segs[i+1];if(a.hidden||b.hidden)continue;const back=a.y<b.y?a:b;if(pass===0?back.y>P.y:back.y<=P.y)continue;const[x1,y1,d1]=spot(i),[x2,y2,d2]=spot(i+1);
    if(d1>0||d2>0){ctx.save();bfLip(nest,sz)}ctx.strokeStyle='#030305';ctx.lineWidth=R0*1.15;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle='rgba(0,0,0,.9)';ctx.lineWidth=R0*.5;ctx.stroke();if(d1>0||d2>0)ctx.restore()}}
  for(let i=n-1;i>=0;i--){const s=c.segs[i];if(s.hidden)continue;if(pass===0?s.y>P.y:s.y<=P.y)continue;
    const lift=0,tO=bfOff(c,i),wx=s.x+tO[0],wy=s.y+tO[1];
    // coming up out of the hole: a piece still at the hole's mouth is smaller and sunk
    // coming up out of the hole: a piece still down in it sits lower and darker, cut off by the hole's front lip
    let dep=0;if(nest&&(c.age||0)<14){const dh=Math.hypot(wx-nest.fx,wy-nest.fy);dep=clamp(1-dh/(1.9*sz),0,1)}
    const head=i===0,tail=i===n-1,Rr=TS*SEGR*sz*(head?1.02:.95),cx=X(wx),cy=Y(wy)-lift+dep*Rr*1.25;
    if(dep>0){ctx.save();bfLip(nest,sz)}const[k0,lx,ly,wm]=bfLight(wx,wy),k=Math.min(1,k0);
    let ox=lx,oy=ly*.75-.45;{const l=Math.hypot(ox,oy)||1;ox/=l;oy/=l}
    const a=s.a,ca=Math.cos(a),sa=Math.sin(a);
    {const NL=head?3:7,Rl=Rr/.95,px=-sa,py=ca;ctx.strokeStyle='#020203';ctx.lineWidth=Math.max(1,Rl*.05);ctx.lineCap='square';ctx.beginPath();
      for(let q=0;q<NL;q++){const o=head?(-.5+q*.22)*Rl:(-.72+q*.24)*Rl;for(const sd of[-1,1]){const ph=(c.wig*3.2+t*6*(c.stunT>0?2.2:1))-(i*NL+q)*.55+(sd>0?Math.PI:0),sw=Math.sin(ph)*Rl*.22,lf=Math.max(0,Math.cos(ph))*Rl*.08,
        bx=cx+ca*o+px*sd*Rl*.78,by=cy+sa*o+py*sd*Rl*.78,kx=bx+px*sd*Rl*.42+ca*sw*.5,ky=by+py*sd*Rl*.42+sa*sw*.5-lf,tx=kx+px*sd*Rl*.36+ca*(sw-Rl*.18),ty=ky+py*sd*Rl*.36+sa*(sw-Rl*.18)+lf*.5;ctx.moveTo(bx,by);ctx.lineTo(kx,ky);ctx.lineTo(tx,ty)}}ctx.stroke()}
    ctx.fillStyle='rgba(0,0,6,.35)';ctx.beginPath();ctx.ellipse(cx,cy+Rr*.55+lift,Rr*1.05,Rr*.45,0,0,6.283);ctx.fill();
    // side spikes (black, lit edge)
    if(!head)for(const sd of[-1,1]){const P0=[-.05,sd*.82],P1=[-.85,sd*1.42],P2=[.22,sd*.95],T=([x,y])=>[cx+(x*ca-y*sa)*Rr,cy+(x*sa+y*ca)*Rr];ctx.fillStyle='#040406';ctx.beginPath();ctx.moveTo(...T(P0));ctx.quadraticCurveTo(...T([-.4,sd*1.25]),...T(P1));ctx.lineTo(...T(P2));ctx.closePath();ctx.fill();if(k>.05){ctx.strokeStyle=`rgba(200,200,230,${(k*.45).toFixed(2)})`;ctx.lineWidth=u;ctx.beginPath();ctx.moveTo(...T(P2));ctx.lineTo(...T(P1));ctx.stroke()}}
    // pincers: head mandibles and the tail clamp, open with the mouth / the clamp wind-up
    const hook=(base,dir,op)=>{for(const sd of[-1,1]){const T=([x,y])=>[cx+(x*ca-y*sa)*Rr*dir,cy+(x*sa+y*ca)*Rr*dir];const pts=[[base,sd*.2],[base+.62,sd*(.82+op*.4)],[base+.82-op*.08,sd*(.16+op*.55)],[base+.64-op*.06,sd*(.24+op*.52)],[base+.4,sd*(.5+op*.3)],[base,sd*.58]];
      ctx.fillStyle='#030305';ctx.beginPath();ctx.moveTo(...T(pts[0]));ctx.quadraticCurveTo(...T(pts[1]),...T(pts[2]));ctx.lineTo(...T(pts[3]));ctx.quadraticCurveTo(...T(pts[4]),...T(pts[5]));ctx.closePath();ctx.fill();
      if(k>.05){ctx.strokeStyle=`rgba(220,215,240,${(k*.55).toFixed(2)})`;ctx.lineWidth=u;ctx.beginPath();ctx.moveTo(...T(pts[0]));ctx.quadraticCurveTo(...T(pts[1]),...T(pts[2]));ctx.stroke()}}};
    if(head){const op=c.mouth===2?1:c.mouth===1?.45:0;if(op>0){const mx=cx+ca*Rr*.95,my=cy+sa*Rr*.95;ctx.fillStyle='#3a0812';ctx.beginPath();ctx.ellipse(mx,my,Rr*(.2+op*.22),Rr*(.2+op*.22),0,0,6.283);ctx.fill();ctx.fillStyle='#8a1a2a';ctx.beginPath();ctx.ellipse(mx,my,Rr*(.08+op*.1),Rr*(.08+op*.1),0,0,6.283);ctx.fill()}hook(.72,1,op)}
    if(tail)hook(.45,-1,c.tail&&c.tail.ph==='wind'?1:0);
    // the shell: a black sphere, faintly lit toward the light
    const v=12+70*k,g=ctx.createRadialGradient(cx+ox*Rr*.4,cy+oy*Rr*.4,Rr*.05,cx,cy,Rr);g.addColorStop(0,`rgb(${(v+wm*30)|0},${(v-4+wm*10)|0},${(v+8-wm*12)|0})`);g.addColorStop(.5,`rgb(${(v*.28+3)|0},${(v*.26+3)|0},${(v*.32+5)|0})`);g.addColorStop(1,'#010102');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,cy,Rr,Rr*.94,0,0,6.283);ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=Math.max(1,u);ctx.stroke();
    // segment ridges across the shell
    ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.beginPath();ctx.ellipse(0,0,Rr,Rr*.94,0,0,6.283);ctx.clip();ctx.strokeStyle='rgba(0,0,0,.85)';ctx.lineWidth=Math.max(1,u*1.5);for(const off of head?[-.45]:[-.42,.12]){ctx.beginPath();ctx.ellipse(off*Rr,0,Rr*.28,Rr*1.1,0,-1.4,1.4);ctx.stroke()}
    if(k>.05){ctx.strokeStyle=`rgba(190,185,215,${(k*.22).toFixed(2)})`;ctx.lineWidth=u;for(const off of head?[-.45]:[-.42,.12]){ctx.beginPath();ctx.ellipse(off*Rr+u*1.5,0,Rr*.28,Rr*1.1,0,-1.1,1.1);ctx.stroke()}}ctx.restore();
    // bare flesh where the armour's cracked off
    if(s.flesh){const lv=.35+.65*k,hs=(i*73+17)%97,bn=s.burnt?1:s.fhp!=null?clamp(1-s.fhp/(BOSS_HP/3),0,1)*.75:0,mix=(r,g,b,gr)=>[r+(gr-r)*bn,g+(gr-g)*bn,b+(gr-b)*bn];ctx.save();ctx.translate(cx,cy);ctx.rotate(a);
      // a jagged hole punched through the shell
      const NH=11,hole=[];for(let q=0;q<NH;q++){const aa=q/NH*6.283,rr=Rr*(.4+((q*37+hs)%9)/9*.3);hole.push([Math.cos(aa)*rr*1.05,Math.sin(aa)*rr*.95])}
      const path=f=>{ctx.beginPath();hole.forEach(([x,y],q)=>q?ctx.lineTo(x*f,y*f):ctx.moveTo(x*f,y*f));ctx.closePath()};
      // the torn edge of the shell: broken chitin, paler where it snapped, catching the light on its lit side
      path(1.2);ctx.fillStyle=`rgb(${(78*lv+22)|0},${(72*lv+20)|0},${(92*lv+26)|0})`;ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=Math.max(1,u);ctx.stroke();
      // flesh inside: wet, bright in the middle, dark down at the broken edge
      path(1);const fg=ctx.createRadialGradient(-Rr*.08,-Rr*.1,0,0,0,Rr*.68);{const c0=mix(255,96,150,112),c1=mix(190,46,96,74),c2=mix(60,8,28,26);fg.addColorStop(0,`rgb(${(c0[0]*lv)|0},${(c0[1]*lv)|0},${(c0[2]*lv)|0})`);fg.addColorStop(.55,`rgb(${(c1[0]*lv)|0},${(c1[1]*lv)|0},${(c1[2]*lv)|0})`);fg.addColorStop(1,`rgb(${(c2[0]*lv)|0},${(c2[1]*lv)|0},${(c2[2]*lv)|0})`)}ctx.fillStyle=fg;ctx.fill();
      ctx.strokeStyle=s.burnt?'rgba(16,14,16,.9)':`rgba(${(80*lv)|0},10,30,.85)`;ctx.lineWidth=Math.max(1,u);for(let q=0;q<4;q++){const aa=q*1.7+hs;let x=Math.cos(aa)*Rr*.08,y=Math.sin(aa)*Rr*.08;ctx.beginPath();ctx.moveTo(x,y);for(let z=0;z<3;z++){x+=Math.cos(aa+(z%2?.5:-.5))*Rr*.12;y+=Math.sin(aa+(z%2?.5:-.5))*Rr*.12;ctx.lineTo(x,y)}ctx.stroke()}
      if(s.burnt){for(let q=0;q<5;q++){const aa=q*1.9+hs,rr=Rr*(.12+.08*(q%3));if(Math.sin(t*3+q*2.3)>.2){ctx.fillStyle=q%2?'rgba(255,120,50,.75)':'rgba(255,170,80,.6)';ctx.fillRect(Math.round(Math.cos(aa)*rr),Math.round(Math.sin(aa)*rr),u*2,u*2)}}}
      ctx.fillStyle=s.burnt?'rgba(0,0,0,0)':`rgba(255,200,220,${((.35+.5*k)*(1-bn)).toFixed(2)})`;ctx.fillRect(Math.round(-Rr*.22),Math.round(-Rr*.22),Math.max(u,Math.round(Rr*.14)),Math.max(u,Math.round(Rr*.06)));
      // cracks running out from the hole through what's left of the shell
      ctx.strokeStyle='#000';ctx.lineWidth=Math.max(1,u*1.4);for(let q=0;q<6;q++){const aa=q/6*6.283+hs*.07;let r0=Rr*.62,x=Math.cos(aa)*r0,y=Math.sin(aa)*r0*.92;ctx.beginPath();ctx.moveTo(x,y);for(let z=1;z<=3;z++){const rr=r0+(Rr*.98-r0)*z/3,a2=aa+(z%2?.12:-.12);x=Math.cos(a2)*rr;y=Math.sin(a2)*rr*.92;ctx.lineTo(x,y)}ctx.stroke()}
      if(k>.05){const la=Math.atan2(oy,ox)-a;ctx.strokeStyle=`rgba(200,195,220,${(k*.6).toFixed(2)})`;ctx.lineWidth=Math.max(1,u);ctx.beginPath();const q0=Math.round(((la/6.283)%1+1)%1*NH);for(let z=-2;z<=2;z++){const [x,y]=hole[(q0+z+NH)%NH];z===-2?ctx.moveTo(x*1.2,y*1.2):ctx.lineTo(x*1.2,y*1.2)}ctx.stroke()}
      ctx.restore()}
    // rim and glints toward the light
    if(k>.04){const la=Math.atan2(oy,ox);ctx.strokeStyle=`rgba(225,220,245,${(k*.45).toFixed(2)})`;ctx.lineWidth=Math.max(1,u*1.2);ctx.beginPath();ctx.ellipse(cx,cy,Rr*.9,Rr*.85,0,la-.8,la+.8);ctx.stroke();
      ctx.fillStyle=`rgba(255,252,245,${Math.min(.95,k*.9).toFixed(2)})`;ctx.beginPath();ctx.ellipse(cx+ox*Rr*.66,cy+oy*Rr*.62,Rr*.07,Rr*.2,la,0,6.283);ctx.fill();
      if(wm>.1){ctx.fillStyle=`rgba(255,170,90,${(wm*k*.7).toFixed(2)})`;ctx.beginPath();ctx.ellipse(cx+ox*Rr*.25-oy*Rr*.3,cy+oy*Rr*.25+ox*Rr*.3,Rr*.1,Rr*.07,la,0,6.283);ctx.fill()}}
    if(head)for(const sd of[-1,1]){const ex=cx+(.5*ca-sd*.52*sa)*Rr,ey=cy+(.5*sa+sd*.52*ca)*Rr;ctx.fillStyle='rgba(255,40,30,.35)';ctx.beginPath();ctx.ellipse(ex,ey,Rr*.2,Rr*.2,0,0,6.283);ctx.fill();ctx.fillStyle='#ff2a22';ctx.beginPath();ctx.ellipse(ex,ey,Rr*.1,Rr*.08,a,0,6.283);ctx.fill();ctx.fillStyle='#ffc0b0';ctx.fillRect(Math.round(ex-u),Math.round(ey-u),u,u)}
    if(c.flash>0&&s.flesh){ctx.fillStyle='rgba(255,170,200,.35)';ctx.beginPath();ctx.ellipse(cx,cy,Rr*.62,Rr*.56,a,0,6.283);ctx.fill()}
    if(dep>0){ctx.fillStyle=`rgba(2,1,6,${Math.min(1,dep*1.15).toFixed(2)})`;ctx.beginPath();ctx.ellipse(cx,cy,Rr*1.1,Rr*1.05,0,0,6.283);ctx.fill();ctx.restore()}}
  ctx.restore()}
function bfSees(ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay);const n=Math.ceil(d*3);for(let q=1;q<n;q++){const x=Math.floor(ax+(bx-ax)*q/n),y=Math.floor(ay+(by-ay)*q/n);if(isWall(x,y))return false}return true}
function crashTable(c,x,y){if(c.crashCd>0)return;c.crashCd=.45;const k=x+y*W,cx0=furn[k-1]===FT.STABLE&&x>0?x-1:x,h=c.segs[0],east=h.x<cx0+1,tc=east?cx0+1:cx0;
  for(let r=y-1;r<=y+1;r++)for(const xx of[cx0,cx0+1])if(furn[xx+r*W]===FT.STABLE){const kk=xx+r*W;solid[kk]=0;furn[kk]=0;for(let q=0;q<8;q++){const a=Math.random()*6.283,sp=rnd(2,6);debris.push({x:xx+.5,y:r+.5,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,z:.3,vz:rnd(3,8),life:rnd(.8,1.4),s:rnd(.08,.18),c:Math.random()<.5?'#5a6078':'#3a3f58',spin:rnd(0,6)})}}
  for(const r of[y-3,y-2,y+2,y+3])if(furn[cx0+r*W]===FT.STABLE&&furn[cx0+1+r*W]===FT.STABLE){const o=tc===cx0?cx0+1:cx0;solid[o+r*W]=0;furn[o+r*W]=0;furn[tc+r*W]=FT.TIPPED;fdir[tc+r*W]=east?1:3;burst(tc+.5,r+.5,6,'#7a5a34',3)}
  fieldDirty=true;shake=Math.max(shake,.35);sfx('thud')}
function bfFling(x,y,hd){const k=x+y*W;if(furn[k]!==FT.CHAIR||fburn[k]>0)return;solid[k]=0;furn[k]=0;fieldDirty=true;const a=hd+rnd(-1,1),sp=rnd(4,7);BF.flung.push({x:x+.5,y:y+.5,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,z:.4,vz:rnd(4,7),r:0,vr:rnd(-12,12)});sfx('crack')}
function bfWreck(x,y,hd){const k=x+y*W;if(furn[k]!==FT.TABLE)return;const fe=feast&&feast[k];if(fburn[k]>0)return;smash(x,y);if(feast)feast[k]=0;
  if(fe&&BF)for(let q=0;q<3;q++){const a=hd+rnd(-1.3,1.3),sp=rnd(3,8);BF.dishes.push({x:x+.5,y:y+.5,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,z:.6,vz:rnd(4,9),r:Math.random()*6,vr:rnd(-15,15),kind:Math.floor(Math.random()*4)})}
  if(Math.random()<.5)sfx('clang');shake=Math.max(shake,.2)}
function bfMilli(x,y,n,k){const before=mites.length;for(let q=0;q<(k||1);q++)spawnSmall('milli',x+rnd(-.4,.4),y+rnd(-.4,.4),n);for(let z=before;z<mites.length;z++){const m=mites[z];m.sc=1.6;m.r=Math.max(m.r,.18);m.hp=(m.hp||1)+1;m.sp*=1.9}for(let z=before;z<mites.length;z++)burst(mites[z].x,mites[z].y,6,'#3a2e22',2);return mites.slice(before)}
function bfPop(sc){const n=BF.n;sc.gone=true;sfx('splat');sfx('crack');shake=Math.max(shake,.25);burst(sc.x,sc.y,40,'#d8d0a0',6);burst(sc.x,sc.y,20,'#ff9040',5);
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const kk=Math.floor(sc.x)+a+(Math.floor(sc.y)+b)*W;if(!solid[kk]){fire[kk]=Math.max(fire[kk],1.2);fireKind[kk]=0}}
  if(BF.state==='quiet'){BF.state='build';BF.buildT=0;BF.rumT=0;showBanner('SOMETHING STIRS UNDER THE FLOOR','','#ff3a3a');sfx('rumble');return}
  BF.scatterT=15;BF.mode='stalk';0}
function bfDrop(ch,c){ch.state='down';ch.downT=t;sfx('boom');shake=Math.max(shake,.6);hitstop=.1;for(let q=0;q<26;q++){const a=Math.random()*6.283,sp=rnd(2,7);debris.push({x:ch.x,y:ch.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,z:.3,vz:rnd(3,9),life:rnd(.8,1.5),s:rnd(.07,.16),c:Math.random()<.5?'#5a5048':'#ffcf6a',spin:rnd(0,6)})}
  if(Math.hypot(P.x-ch.x,P.y-ch.y)<1.5&&state==='play'){P.hp=0;P.armor=0;sfx('hurt');shake=Math.max(shake,.6);burst(P.x,P.y,18,'#ff5a4a',5);gameOver()}
  chandKill((x,y)=>Math.hypot(x-ch.x,y-ch.y)<2);
  // the head is heavy plate and never cracks: the frame is wide, so it breaks the nearest armoured body segment it lands across (a bit further out than a bare hit)
  let hit=-1,hd=1.6+.4*((c&&c.sz)||1);if(c){const R0=hd;let ha=-1,hda=R0+.6;c.segs.forEach((sg,i)=>{if(sg.hidden)return;const d=Math.hypot(sg.x-ch.x,sg.y-ch.y);if(d<hd){hd=d;hit=i}if(i>0&&!sg.flesh&&d<hda){hda=d;ha=i}});if(ha>=0)hit=ha}
  if(hit===0&&c&&!c.downed&&!c.throes){c.stunT=2;c.recoil=0;sfx('clang');shake=1;hitstop=.15;const h=c.segs[0];for(let q=0;q<14;q++){const a=Math.random()*6.283,sp=rnd(3,8);debris.push({x:h.x,y:h.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,z:.6,vz:rnd(4,9),life:rnd(.6,1.2),s:rnd(.08,.16),c:Math.random()<.6?'#ffcf6a':'#3a3848',spin:rnd(0,6)})}showBanner('IT GLANCES OFF THE HEAD','drop it on the body','#e8dcc4');return}
  if(hit>=0&&!c.downed&&!c.throes){if(c.grab){c.grab=null;P.grabbed=false;P.z=0;P.stagger=.3}const sg=c.segs[hit],n=c.segs.length,part=hit===0?'head':hit>=n-3?'tail':'middle',fresh=!sg.flesh;sg.armor=0;sg.flesh=true;if(fresh){BF.cracks++;sg.fhp=BOSS_HP/3;sg.burnt=false}c.stunT=part==='head'?5:part==='middle'?3.5:2.5;c.recoil=0;c.trapped=false;c.region=null;
    hurtCent(c,(part==='head'?40:part==='middle'?30:20)/BOSS_DMG,sg);for(let q=0;q<18;q++){const a=Math.random()*6.283,sp=rnd(3,9);debris.push({x:sg.x,y:sg.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,z:.6,vz:rnd(5,11),life:rnd(1,1.8),s:rnd(.12,.24),c:Math.random()<.7?'#0a0a10':'#3a3848',spin:rnd(0,6)})}shake=1;hitstop=.2;burst(sg.x,sg.y,30,'#e07a8a',6);showBanner(part.toUpperCase()+' CRACKED','its armour is off there','#ffcf5a');sfx('roar')}
}
function l1Explore(){// explore mode: every zone and the boss already dead, every barred/sealed/barricaded door open; independent bugs stay
  for(const n of nests){n.state='dead';n.clearT=-1e3;n.seen=true;if(solid[n.tx+n.ty*W]===5)solid[n.tx+n.ty*W]=0}cleared=nests.length;
  foes=foes.filter(f=>!f.nest);mites=mites.filter(m=>!m.nest);
  if(BF){BF.open=true;BF.openT=0;for(const sc of BF.sacs)sc.gone=true}
  for(const d of doors){if(!d.st||!(d.hall||(d.x===79&&d.y===119)))continue;// the hall's doors and its barricade; the outer doors (courtyards, crypt) lead off the built map and stay shut
    for(let k=0;k<N;k++)if(blockOf[k]===d.bi){solid[k]=0;if(furn)furn[k]=0;blockOf[k]=-1}d.st=null}
  fieldDirty=true}/* the spore-choked stair tops (the upper floor isn't built) and the outer doors that lead off the map stay as they are */
function bfOpenFront(){// for now: the barricaded front doors simply open and the pile is gone (the death-charge cutscene comes later)
  const d=doors.find(q=>q.x===79&&q.y===119);if(!d||!d.st)return;for(let k=0;k<N;k++)if(blockOf[k]===d.bi){solid[k]=0;furn[k]=0;blockOf[k]=-1}d.st=null;fieldDirty=true;sfx('boom')}
function bfBreakOut(){const d=doors.find(q=>q.x===79&&q.y===119);if(!d)return;for(let k=0;k<N;k++)if(blockOf[k]===d.bi){const x=k%W,y=(k/W)|0;solid[k]=0;furn[k]=0;blockOf[k]=-1;for(let q=0;q<4;q++){const a=Math.random()*6.283,sp=rnd(3,9);debris.push({x:x+.5,y:y+.5,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,z:.3,vz:rnd(4,10),life:rnd(.8,1.6),s:rnd(.08,.18),c:Math.random()<.5?'#7a5a34':'#4a331b',spin:rnd(0,6)})}}
  d.st=null;fieldDirty=true;shake=1;hitstop=.2;sfx('boom');sfx('crack')}
function bossBrain(dt){const B=BF;if(!B)return;if(B.openT&&t>=B.openT){B.openT=0;bfDoors(true);showBanner('THE GREAT HALL IS OPEN','the doors to the hall give way · the nest is in there','#ff3a3a')}if(B.state!=='quiet'&&!B.sealed)bfSealIn();const n=B.n,c=cents.find(q=>q.queen&&!q.dead);
  // egg sacs catch from the flame stream or burning ground
  for(const sc of B.sacs){if(sc.gone)continue;sc.grow=Math.min(1,sc.grow+dt);const k=Math.floor(sc.x)+Math.floor(sc.y)*W;let hot=fire[k]>0;if(!hot)for(const j of jets)if(Math.hypot(j.x-sc.x,j.y-sc.y)<1){hot=true;break}
    if(hot){sc.burn+=dt;if(sc.burn>.55)bfPop(sc)}else sc.burn=Math.max(0,sc.burn-dt*.5)}
  // chandelier ropes: hold the flame on the wall bracket (or lose the table it's tied to) and it burns through in two seconds
  chandTick(B.chand,dt,B.state==='fight',ch=>bfDrop(ch,c));
  for(const f of B.flung){f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=22*dt;f.r+=f.vr*dt;const tx=Math.floor(f.x),ty=Math.floor(f.y);if(isSolid(tx,ty)){f.vx*=-.4;f.vy*=-.4;f.x+=f.vx*dt*2;f.y+=f.vy*dt*2}
    if(f.z<=0){f.done=true;const kk=Math.floor(f.x)+Math.floor(f.y)*W;if(!solid[kk]&&!lvl[kk]&&Math.hypot(f.x-P.x,f.y-P.y)>.8){solid[kk]=2;furn[kk]=FT.CHAIR;fdir[kk]=Math.floor(Math.random()*4);fieldDirty=true;if(fire[kk]>0)startBurn(kk)}else smash(Math.floor(f.x),Math.floor(f.y));sfx('thud')}}
  B.flung=B.flung.filter(f=>!f.done);
  for(const m of B.smoke){m.x+=m.vx*dt;m.z+=m.vz*dt;m.vz*=1-dt*.6;m.s+=dt*.18;m.life-=dt}B.smoke=B.smoke.filter(m=>m.life>0);
  {const cq=cents.find(q=>q.queen&&!q.dead);if(cq)for(const sg of cq.segs)if(sg.burnt&&!sg.hidden&&Math.random()<dt*6&&B.smoke.length<200)B.smoke.push({x:sg.x+rnd(-.35,.35),y:sg.y+rnd(-.2,.2),z:rnd(.3,.7),vx:rnd(-.2,.2),vz:rnd(.6,1.1),life:rnd(1,1.8),max:1.8,s:rnd(.14,.24),c:Math.random()<.5?'70,66,70':'46,42,46'})}
  for(const d of B.dishes){d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vz-=24*dt;d.r+=d.vr*dt;if(isSolid(Math.floor(d.x),Math.floor(d.y))){d.vx*=-.5;d.vy*=-.5;d.x+=d.vx*dt*2;d.y+=d.vy*dt*2}if(d.z<=0){if(Math.abs(d.vz)>3){d.z=0;d.vz*=-.35;d.vx*=.6;d.vy*=.6;if(Math.random()<.4)sfx('clang')}else{d.done=true;B.litter.push({x:d.x,y:d.y,r:d.r,kind:d.kind});if(B.litter.length>260)B.litter.shift()}}}
  B.dishes=B.dishes.filter(d=>!d.done);
  if(B.state==='build'){B.buildT+=dt;const k=Math.min(1,B.buildT/BOSS_BUILD);
    // as the hole opens, the chairs on its rim drop into it
    if(!B.rimFlung&&k>.45){B.rimFlung=1;const n0=B.n;for(let b=-3;b<=3;b++)for(let a=-4;a<=4;a++){const x=Math.floor(n0.fx)+a,y=Math.floor(n0.fy)+b;if(x<0||y<0||x>=W||y>=H||furn[x+y*W]!==FT.CHAIR)continue;const dx=x+.5-n0.fx,dy=y+.5-n0.fy;if((dx/2.8)**2+(dy/1.7)**2<1){const k=x+y*W;solid[k]=0;furn[k]=0;fieldDirty=true;burst(x+.5,y+.5,8,'#3a2a20',4);sfx('crack')}}}shake=Math.max(shake,.04+k*k*.5);B.rumT-=dt;if(B.rumT<=0){B.rumT=rnd(1.1,1.8)*(1-k*.5);sfx('rumble')}
    if(Math.random()<dt*(3+k*20)){const a=Math.random()*6.283,r=Math.random()*(2+k*6);burst(n.fx+Math.cos(a)*r,n.fy+Math.sin(a)*r,3,'#5a4532',2+k*3)}
    if(k>.55&&Math.random()<dt*k*3)for(let q=0;q<3;q++){const e=B.edge[Math.floor(Math.random()*B.edge.length)];if(e)parts.push({x:e[0]+rnd(-.4,.4),y:e[1]-.6,vx:0,vy:rnd(.5,1.5),life:.6,c:'#8a8070',s:.06})}
    if(B.buildT>=BOSS_BUILD){B.state='fight';B.wakeT=t;n.state='active';n.covered=false;n.seen=true;n.wakeAt=t;n.centDone=true;spawnBoss(n,'queen');sfx('roar');shake=1;hitstop=.2;burst(n.fx,n.fy,60,'#5a4532',9);
      const c2=cents.find(q=>q.queen&&!q.dead);if(c2){c2.heading=Math.atan2(P.y-n.fy,P.x-n.fx);c2.emerge=0}B.cine={t:0,cx0:camX,cy0:camY,rose:false}}
    return}
  if(B.state!=='fight')return;
  B.scatterT=Math.max(0,B.scatterT-dt);
  // millipedes: keep a stalking pack in the hall, coming in from its walls away from you
  const ms=mites.filter(m=>!m.dead&&m.kind==='milli');B.boss=cents.find(q=>q.queen&&!q.dead)||null;B.spawnT-=dt;if(B.spawnT<=0&&ms.length<60&&B.edge.length){B.spawnT=.18;const bo=B.boss&&!B.boss.segs.some(q=>q.hidden)?B.boss:null;
    if(false){const tl=bo.segs[bo.segs.length-1];for(let tr=0;tr<8;tr++){const a=Math.random()*6.283,x=tl.x+Math.cos(a)*2.4,y=tl.y+Math.sin(a)*2.4;if(isSolid(Math.floor(x),Math.floor(y))||Math.hypot(x-P.x,y-P.y)<5)continue;for(const m of bfMilli(x,y,n,3))m.esc=true;break}}
    else for(let tr=0;tr<16;tr++){const e=B.edge[Math.floor(Math.random()*B.edge.length)],de=Math.hypot(e[0]-P.x,e[1]-P.y);if(de<6||de>14)continue;for(const m of bfMilli(e[0],e[1],n,3))m.esc=false;for(let q=0;q<10;q++)parts.push({x:e[0]+rnd(-.5,.5),y:e[1]-rnd(0,1.2),vx:rnd(-.6,.6),vy:rnd(0,1.2),life:.5,c:'#5a5468',s:.08});break}}
  // laying: a group breaks off, ignores you, and lays a sac in 7 seconds unless you break it up
  B.layT-=dt;if(B.layT<=0&&!B.lays.length){B.layT=rnd(40,60);const spots=B.laySpots.filter(sp=>!B.sacs.some(sc=>!sc.gone&&Math.hypot(sc.x-sp.x,sc.y-sp.y)<2)&&Math.hypot(sp.x-P.x,sp.y-P.y)>7);
    if(spots.length){const sp=spots[Math.floor(Math.random()*spots.length)],L={x:sp.x,y:sp.y,t:0,ms:[],field:new Int16Array(N),end:false};buildField(L.field,Math.floor(sp.x),Math.floor(sp.y));
      const free=ms.filter(m=>!m.lay).sort((a,b)=>Math.hypot(a.x-sp.x,a.y-sp.y)-Math.hypot(b.x-sp.x,b.y-sp.y)).slice(0,5);for(const m of free){m.lay=L;L.ms.push(m)}
      while(L.ms.length<5){const e=B.edge.filter(q=>Math.hypot(q[0]-P.x,q[1]-P.y)>8).sort((a,b)=>Math.hypot(a[0]-sp.x,a[1]-sp.y)-Math.hypot(b[0]-sp.x,b[1]-sp.y))[Math.floor(Math.random()*4)];if(!e)break;for(const m of bfMilli(e[0],e[1],n)){m.lay=L;L.ms.push(m)}}
      B.lays.push(L);sfx('skit')}}
  for(const L of B.lays){const alive=L.ms.filter(m=>!m.dead);if(alive.length<2){L.end=true;for(const m of alive)m.lay=null;continue}
    if(alive.filter(m=>Math.hypot(m.x-L.x,m.y-L.y)<1.4).length>=3){L.t+=dt;if(Math.random()<dt*2)sfx('skit')}
    if(L.t>=7){L.end=true;for(const m of alive)m.lay=null;B.sacs.push({x:L.x,y:L.y,burn:0,gone:false,grow:0});B.mode='attack';showBanner('A SAC IS LAID','the millipedes turn on you','#ff8a6a')}}
  B.lays=B.lays.filter(L=>!L.end);
  if(c)c.age=(c.age||0)+dt;
  if(c&&!c.segs.some(q=>q.hidden)&&!(c.stunT>0))for(let i=1;i<c.segs.length;i++){const sg=c.segs[i],r=SEGR*(c.sz||1)*.95;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=Math.floor(sg.x)+a,y=Math.floor(sg.y)+b;if(x<0||y<0||x>=W||y>=H)continue;const kk=x+y*W;if(Math.hypot(x+.5-sg.x,y+.5-sg.y)>r)continue;if(furn[kk]===FT.TABLE)bfWreck(x,y,sg.a+(Math.random()<.5?1.57:-1.57));else if(furn[kk]===FT.CHAIR)bfFling(x,y,sg.a+(Math.random()<.5?1.57:-1.57))}}
  if(!c)return;if(!c.bossHP){c.bossHP=1;c.hp=c.max=BOSS_HP}const h=c.segs[0];if(c.crashCd>0)c.crashCd-=dt;
  if(c.downed){c.stunT=1e9;c.bt=null;c.mouth=Math.sin(t*3)>.6?2:0;if(Math.hypot(P.x-h.x,P.y-h.y)<2.4){c.downed=false;c.stunT=0;c.recoil=0;c.trapped=false;c.region=null;sfx('roar');shake=Math.max(shake,.7);hitstop=.15;burst(h.x,h.y,30,'#e07a8a',6);c.throesDone=true;bfOpenFront();hurtCent(c,(c.hp+1)/BOSS_DMG,'kill')}return}
  if(c.grab){bfGrabTick(c,dt);return}
  if(c.stunT>0){c.stunT-=dt;c.bt=null;return}
  if(c.segs.some(q=>q.hidden)){c.bt=null;return}
  if(c.agony>0){c.agony-=dt;c.mouth=Math.sin(t*22)>0?2:0;shake=Math.max(shake,.12);const ag=c.heading+Math.sin(t*7)*2.2;c.bt={x:h.x+Math.cos(ag)*2,y:h.y+Math.sin(ag)*2,spd:2.6};if(Math.random()<dt*3)sfx('bsqueal');if(c.agony<=0){c.rage=7;sfx('roar');c.atkCd=0}return}
  if(c.rage>0)c.rage-=dt;
  // its mouth hurts whether it's lunging or not; linger there and it grabs you and flings you across the hall
  if(!c.throes){const sz=c.sz||1,mr=SEGR*sz*.9,mx=h.x+Math.cos(c.heading)*SEGR*sz*1.05,my=h.y+Math.sin(c.heading)*SEGR*sz*1.05,dm=Math.hypot(P.x-mx,P.y-my);
    c.grabCd=(c.grabCd||0)-dt;c.biteCd=(c.biteCd||0)-dt;if(dm<mr+.35&&!P.grabbed&&!P.fly&&state==='play'){c.mouthT=(c.mouthT||0)+dt;c.mouth=2;if(c.biteCd<=0){c.biteCd=1.2;hurtPlayer(1)}if(c.mouthT>.9&&c.grabCd<=0)bfToss(c,3)}
    else c.mouthT=Math.max(0,(c.mouthT||0)-dt*2);
    {const sz=c.sz||1,rb=SEGR*sz+.35;let free=0;for(let q=0;q<8;q++){const a=q*.785;let ok=true;for(let r=.5;r<=3;r+=.5){const x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(isSolid(Math.floor(x),Math.floor(y))||bfHoleIn(x,y,0)||c.segs.some(sg=>!sg.hidden&&Math.hypot(sg.x-x,sg.y-y)<rb)){ok=false;break}}if(ok)free++}
      const trapped=free<=2&&Math.hypot(P.x-h.x,P.y-h.y)<4*sz&&!P.grabbed&&!P.fly&&state==='play';c.trapT=trapped?(c.trapT||0)+dt:Math.max(0,(c.trapT||0)-dt*2);if(c.trapT>.7&&c.grabCd<=0)bfToss(c,2)}}
  if(c.throes){c.throesT+=dt;c.bt={x:82.5,y:117,spd:5.6};const tx=Math.floor(h.x),ty=Math.floor(h.y);for(let b=-1;b<=2;b++)for(let a=-2;a<=2;a++){const kk=tx+a+(ty+b)*W;if(solid[kk]===2||solid[kk]===3)smash(tx+a,ty+b)}
    if(h.y>111.5||c.throesT>7){c.throes=false;c.throesDone=true;bfBreakOut();hurtCent(c,c.hp+1,'kill')}return}
  const sees=bfSees(h.x,h.y,P.x,P.y);
  c.atkCd=(c.atkCd||0)-dt;
  c.tailCd=(c.tailCd||0)-dt;{const tl=c.segs[c.segs.length-1],dT=Math.hypot(P.x-tl.x,P.y-tl.y);
    if(!c.tail&&c.tailCd<=0&&dT<3.4&&!c.atk){c.tail={t:0,ph:'wind',a:Math.atan2(P.y-tl.y,P.x-tl.x)};sfx('charge')}
    if(c.tail){const T=c.tail;T.t+=dt;if(T.ph==='wind'&&T.t>=.45){T.ph='strike';T.t=0;sfx('whoosh')}else if(T.ph==='strike'){const tx=tl.x+Math.cos(T.a)*1.3*(c.sz||1),ty=tl.y+Math.sin(T.a)*1.3*(c.sz||1);if(!T.hit&&Math.hypot(P.x-tx,P.y-ty)<1.25*(c.sz||1)){T.hit=true;hurtPlayer(2);P.webbed=Math.max(P.webbed||0,.55);P.vx=P.vy=0;shake=Math.max(shake,.45);sfx('crack');txt(P.x,P.y-1.2,'CLAMPED!','#ff8a6a',20)}if(T.t>=.32){T.ph='rec';T.t=0}}else if(T.ph==='rec'&&T.t>=.4){c.tail=null;c.tailCd=rnd(2,3.2)}}}
  if(c.atk){const A=c.atk;A.t+=dt;if(A.ph==='wind'){c.mouth=2;c.bt={x:h.x+Math.cos(A.a)*.4,y:h.y+Math.sin(A.a)*.4,spd:.15};if(A.t>=.55){A.ph='lunge';A.t=0;sfx('roar');shake=Math.max(shake,.2)}}
    else if(A.ph==='lunge'){c.mouth=A.t<.3?2:0;c.bt={x:h.x+Math.cos(A.a)*4,y:h.y+Math.sin(A.a)*4,spd:11};if(!A.hit&&Math.hypot(P.x-h.x,P.y-h.y)<SEGR*c.sz+.55){A.hit=true;hurtPlayer(3);c.mouth=0;sfx('gulp');txt(P.x,P.y-1.2,'CHOMP','#ff5a4a',20);P.vx+=Math.cos(A.a)*9;P.vy+=Math.sin(A.a)*9;shake=Math.max(shake,.5)}if(A.t>=.38){A.ph='rec';A.t=0}}
    else{c.bt={x:h.x+Math.cos(A.a),y:h.y+Math.sin(A.a),spd:1};if(A.t>=.55){c.atk=null;c.mouth=0;c.atkCd=c.rage>0?rnd(1.4,2):rnd(3,4.5)}}return}
  if(sees){if(c.bm!=='chase'&&c.bm)txt(h.x,h.y-1.3,'!','#ff5a4a',22);c.bm='chase';c.lost=0;c.last={x:P.x,y:P.y};const d=Math.hypot(h.x-P.x,h.y-P.y);
    if(d<6.5&&c.atkCd<=0){c.atk={ph:'wind',t:0,a:Math.atan2(P.y-h.y,P.x-h.x)};return}c.bt={x:P.x,y:P.y,spd:d>4.5?5*(c.rage>0?1.35:1):(c.rage>0?4.6:4.2)};if(d<5.5){c.mouth=Math.sin(t*15)>0?2:0;c.chompT=(c.chompT||0)-dt;if(c.chompT<=0){c.chompT=.27;sfx('eat');if(d<3)burst(h.x+Math.cos(h.a)*1.2,h.y+Math.sin(h.a)*1.2,3,'#8a5a5a',2)}}else c.mouth=0;return}
  // out of sight it still comes for you: it paths round whatever's in the way (the flow field to you), straight at you when close
  {const d=Math.hypot(h.x-P.x,h.y-P.y);c.bm='chase';c.mouth=0;c.bt=d<4.5?{x:P.x,y:P.y,spd:4.2}:null}}
// the centipede's hole: once it's open you can't walk into it
// a spot burns out: it writhes and shakes its head, screaming like never before, then rages round the hall
function bfAgony(c){c.agony=2.6;c.rage=0;c.atk=null;c.tail=null;c.mouth=2;sfx('agony');shake=Math.max(shake,.6);for(const sg of c.segs)if(!sg.hidden&&Math.random()<.5)burst(sg.x,sg.y,4,'#3a383c',3)}
// three spots burnt: it collapses for good; walk up to its head to finish it
function bfDown(c){if(c.downed||c.throes)return;c.downed=true;c.agony=0;c.rage=0;c.atk=null;c.tail=null;c.stunT=1e9;sfx('agony');shake=Math.max(shake,.8);showBanner('IT COLLAPSES','go to its head','#e8dcc4')}
// it grabs you: jaws clamp, it holds you up and shakes you, winds back, and throws you in an arc to the middle of the hall; the damage lands with you
function bfToss(c,dmg){if(c.grab||P.fly)return;c.grab={ph:'clamp',t:0,dmg};P.grabbed=true;P.vx=P.vy=0;P.webbed=0;P.squeeze=0;P.jetT=0;c.mouthT=0;c.trapT=0;c.atk=null;c.tail=null;c.mouth=0;sfx('crack');sfx('gulp');shake=Math.max(shake,.35);hitstop=.12}
function bfLanding(hx,hy){// the nearest clear floor to the middle of the hall, well away from where you were, and never in the hole
  const g=BF.g,mx=g.x+g.w/2,my=(g.y+112)/2;let best=[mx,my],bd=1e9;for(let y=Math.floor(my-10);y<=my+10;y++)for(let x=Math.floor(mx-8);x<=mx+8;x++){const cx=x+.5,cy=y+.5;if(isSolid(x,y)||isSolid(x+1,y)||isSolid(x-1,y)||isSolid(x,y+1)||isSolid(x,y-1)||bfHoleIn(cx,cy,.9))continue;if(Math.hypot(cx-P.x,cy-P.y)<5)continue;const hd=hx==null?99:Math.hypot(cx-hx,cy-hy);if(hd<6)continue;const d=Math.hypot(cx-mx,cy-my)-Math.min(hd,12)*.5;if(d<bd){bd=d;best=[cx,cy]}}return best}
function bfMouthPt(c){const h=c.segs[0],o=bfOff(c,0),R=SEGR*(c.sz||1)*1.15;return[h.x+o[0]+Math.cos(c.heading)*R,h.y+o[1]+Math.sin(c.heading)*R]}
function bfGrabTick(c,dt){const G=c.grab,h=c.segs[0];G.t+=dt;c.bt={x:h.x+Math.cos(c.heading)*.05,y:h.y+Math.sin(c.heading)*.05,spd:0};c.mouth=2;
  if(G.ph==='clamp'&&G.t>=.15){G.ph='hold';G.t=0;sfx('roar')}
  else if(G.ph==='hold'){if(Math.random()<dt*2.5)sfx('bsqueal');shake=Math.max(shake,.08);if(G.t>=.6){G.ph='wind';G.t=0;G.to=bfLanding(h.x,h.y);sfx('charge')}}
  else if(G.ph==='wind'&&G.t>=.15){const[mx,my]=bfMouthPt(c);P.x=mx;P.y=my;P.grabbed=false;const to=G.to,d=Math.hypot(to[0]-P.x,to[1]-P.y);P.fly={x0:P.x,y0:P.y,x1:to[0],y1:to[1],t:0,T:.35+d*.03,h:1.4+d*.08,z0:P.z||0,dmg:G.dmg};c.grab=null;c.grabCd=4;sfx('whoosh');shake=Math.max(shake,.3);return}
  // you hang in its jaws: lifted off the floor, kicking, swung with its head
  const[mx,my]=bfMouthPt(c);P.x=mx;P.y=my;P.vx=P.vy=0;const up=G.ph==='clamp'?G.t/.15*.5:G.ph==='hold'?.5+Math.min(1,G.t/.25)*.8:1.3;P.z=up+Math.sin(t*22)*.06}
function bfFlyTick(dt){const F=P.fly;F.t+=dt;const f=Math.min(1,F.t/F.T),e=f;P.x=F.x0+(F.x1-F.x0)*e;P.y=F.y0+(F.y1-F.y0)*e;P.z=F.z0*(1-f)+4*F.h*f*(1-f);P.vx=P.vy=0;P.spin=(P.spin||0)+dt*14;
  if(Math.random()<dt*40)parts.push({x:P.x+rnd(-.15,.15),y:P.y-P.z+rnd(-.1,.1),vx:0,vy:0,life:.25,c:'rgba(200,190,170,.6)',s:.06});
  if(f>=1){P.fly=null;P.z=0;P.spin=0;P.stagger=.3;P.inv=0;P.shield=0;hurtPlayer(F.dmg);sfx('thud');shake=Math.max(shake,.55);burst(P.x,P.y,22,'#6a5a4a',5);txt(P.x,P.y-1.2,'THROWN','#ff5a4a',20);
    if(BF)for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=Math.floor(P.x)+a,y=Math.floor(P.y)+b;if(furn[x+y*W]===FT.CHAIR)bfFling(x,y,Math.atan2(b,a))}}}
function bfHoleOpen(){return BF&&BF.n&&(BF.state==='fight'||(BF.state==='build'&&BF.buildT/BOSS_BUILD>.5))}
function bfHoleIn(x,y,pad){if(!bfHoleOpen())return false;const n=BF.n;return((x-n.fx)/(2.1+pad))**2+((y-n.fy)/(1.15+pad))**2<1}
function bfHolePush(o,pad){if(!bfHoleOpen())return;const n=BF.n,ax=2.1+pad,ay=1.15+pad,dx=(o.x-n.fx)/ax,dy=(o.y-n.fy)/ay,d=Math.hypot(dx,dy);if(d>=1)return;const ux=d>1e-4?dx/d:0,uy=d>1e-4?dy/d:1;o.x=n.fx+ux*ax;o.y=n.fy+uy*ay;if(o.vx!=null){const nx=ux/ax,ny=uy/ay,nl=Math.hypot(nx,ny),vn=(o.vx*nx+o.vy*ny)/nl;if(vn<0){o.vx-=vn*nx/nl;o.vy-=vn*ny/nl}}}
function pxOval(Rf,a,b,w,h,c){for(let r=0;r<h;r++){const dy=(r+.5-h/2)/(h/2),ww=Math.max(1,Math.round(w*Math.sqrt(Math.max(0,1-dy*dy))));Rf(a+(w-ww)/2,b+r,ww,1,c)}}
function bfDish(x,y,r,kind,u){ctx.save();ctx.translate(x,y);ctx.rotate(r);if(kind===0){ctx.fillStyle='#8a8a96';ctx.beginPath();ctx.ellipse(0,0,u*3.5,u*2.2,0,0,6.283);ctx.fill();ctx.fillStyle='#c8c8d4';ctx.beginPath();ctx.ellipse(0,-u*.6,u*2.2,u*1,0,0,6.283);ctx.fill()}else if(kind===1){ctx.fillStyle='#8a6a2a';ctx.fillRect(-u,-u*3,u*2,u*5);ctx.fillStyle='#d8b060';ctx.fillRect(-u*2,-u*3,u*4,u)}else if(kind===2){ctx.fillStyle='#5a5048';ctx.fillRect(-u,-u*3,u*2,u*6);ctx.fillStyle='#e8e0c0';ctx.fillRect(-u,-u*4,u*2,u)}else{ctx.fillStyle='#7a5030';ctx.beginPath();ctx.ellipse(0,0,u*3,u*1.8,0,0,6.283);ctx.fill();ctx.fillStyle='#a87848';ctx.beginPath();ctx.ellipse(0,-u*.5,u*1.8,u*.8,0,0,6.283);ctx.fill()}ctx.restore()}
function drawBossFloor(vis){const B=BF,u=Math.max(1,Math.round(TS/16));
  for(const l of B.litter)if(vis(l.x,l.y,1))bfDish(X(l.x),Y(l.y),l.r,l.kind,u);
  if(B.state!=='quiet'){const n=B.n,k=B.state==='build'?Math.min(1,B.buildT/BOSS_BUILD):1,x0=X(n.fx),y0=Y(n.fy);
    // the floor cracks stop at the tables: clip out every table tile near the hole
    ctx.save();ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,3e4);{const fx=Math.floor(n.fx),fy=Math.floor(n.fy);for(let b=-9;b<=9;b++)for(let a=-9;a<=9;a++){const x=fx+a,y=fy+b;if(x<0||y<0||x>=W||y>=H)continue;const fk=furn[x+y*W];if(fk!==FT.TABLE&&fk!==FT.CHAIR)continue;ctx.rect(X(x),Y(y)-TS*.5,TS,TS*1.5)}}ctx.clip('evenodd');ctx.strokeStyle='rgba(6,4,10,.9)';ctx.lineWidth=Math.max(1.5,u*1.5);ctx.beginPath();
    for(let q=0;q<9;q++){let a=q*.698+n.fx,x=x0,y=y0;const L=TS*(.5+k*k*6)*(.6+((q*37)%5)/8);ctx.moveTo(x,y);for(let sgm=0;sgm<4;sgm++){a+=(((q*13+sgm*7)%5)-2)*.18;x+=Math.cos(a)*L/4;y+=Math.sin(a)*L/4*.75;ctx.lineTo(x,y)}}ctx.stroke();ctx.restore();
    if(k>.3){const op=Math.min(1,(k-.3)/.7),sz=1.55,pts=14;ctx.beginPath();for(let q=0;q<pts;q++){const a=q/pts*6.283,j=.72+((q*53)%7)/18,rx=TS*1.45*sz*op*j,ry=TS*.8*sz*op*j;q?ctx.lineTo(x0+Math.cos(a)*rx,y0+Math.sin(a)*ry):ctx.moveTo(x0+Math.cos(a)*rx,y0+Math.sin(a)*ry)}ctx.closePath();ctx.fillStyle='#020106';ctx.fill();
      ctx.strokeStyle='rgba(120,100,110,.35)';ctx.lineWidth=Math.max(1,u);ctx.stroke();ctx.fillStyle='rgba(60,50,60,.6)';for(let q=0;q<10;q++){const a=q*.63+n.fx,r=TS*1.6*sz*op*(.9+((q*31)%5)/10);ctx.fillRect(Math.round(x0+Math.cos(a)*r),Math.round(y0+Math.sin(a)*r*.55),u*3,u*2)}}}
  drawChandFloor(B.chand,vis,u);
  for(const sc of B.sacs){if(sc.gone||!vis(sc.x,sc.y,2))continue;const x=X(sc.x),y=Y(sc.y),k=.35+.65*sc.grow,pu=1+Math.sin(t*2.4+sc.x)*.035,lit=sc.burn>0;
    ctx.fillStyle='rgba(0,0,8,.4)';ctx.beginPath();ctx.ellipse(x,y+TS*.2,TS*.75*k,TS*.25*k,0,0,6.283);ctx.fill();
    for(const[ox,oy,r]of[[-.32,-.05,.42],[.3,0,.4],[0,-.35,.48],[-.12,.12,.36],[.2,.2,.32]]){const rx=TS*r*k*pu,ry=TS*r*.86*k*pu,cx2=x+ox*TS*k,cy2=y+(oy-.25)*TS*k;
      ctx.fillStyle=lit?'#c08a4a':'#9a9070';ctx.beginPath();ctx.ellipse(cx2,cy2,rx,ry,0,0,6.283);ctx.fill();ctx.fillStyle=lit?'#ffcf6a':'#c8c0a0';ctx.beginPath();ctx.ellipse(cx2-rx*.25,cy2-ry*.3,rx*.45,ry*.35,0,0,6.283);ctx.fill();
      ctx.strokeStyle='rgba(60,40,50,.6)';ctx.lineWidth=u;ctx.beginPath();ctx.moveTo(cx2-rx*.6,cy2+ry*.2);ctx.quadraticCurveTo(cx2,cy2-ry*.2,cx2+rx*.5,cy2+ry*.4);ctx.stroke()}
    if(lit&&Math.random()<.6)parts.push({x:sc.x+rnd(-.5,.5),y:sc.y-.2,vx:rnd(-.3,.3),vy:-rnd(.5,1.2),life:.4,c:'#ffb040',s:.09})}
  for(const L of B.lays){if(L.t<=0)continue;const x=X(L.x),y=Y(L.y)-TS*.2,k=Math.min(1,L.t/7);ctx.fillStyle=`rgba(200,192,160,${(.25+.5*k).toFixed(2)})`;ctx.beginPath();ctx.ellipse(x,y,TS*.55*k,TS*.45*k,0,0,6.283);ctx.fill()}}
function bfBar(){if(!BF)return;{const c=cents.find(q=>q.queen&&!q.dead);if(c&&BF.state==='fight'&&!BF.cine){ctx.save();const bw=Math.min(VW*.62,520),bh=Math.max(8,Math.round(VH*.012)),bx=Math.round((VW-bw)/2),by=Math.round(VH-bh-Math.max(26,VH*.05)),f=Math.max(0,c.hp/c.max);
    ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(bx-3,by-3,bw+6,bh+6);ctx.fillStyle='#3a0e0a';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle='#e0402e';ctx.fillRect(bx,by,Math.round(bw*f),bh);ctx.fillStyle='rgba(255,160,140,.35)';ctx.fillRect(bx,by,Math.round(bw*f),Math.max(1,bh/3|0));
    ctx.fillStyle='#000';for(let q=1;q<3;q++)ctx.fillRect(Math.round(bx+bw*q/3)-1,by,2,bh);
    ctx.font='700 14px Cinzel,serif';ctx.textAlign='center';ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillText('THE CENTIPEDE',VW/2+1,by-7);ctx.fillStyle='#e8d8c8';ctx.fillText('THE CENTIPEDE',VW/2,by-8);ctx.restore()}}}
// a chandelier's rope: hold the flame on its knot (or lose the table it's tied to) and it burns through, then the chandelier falls
const CH_BURN=1.3,CH_SLIP=.55;// rope burn time, then the slip: a lurch and a hang before it falls (the body has time to come under it)
function chandTick(list,dt,canHint,onDrop){for(const ch of list){ch.sw+=dt;if(ch.state==='up'&&!chandHinted&&canHint&&Math.hypot(P.x-ch.bx,P.y-ch.by)<2.2){chandHinted=true}if(ch.state==='up'){let hot=false;for(const j of jets)if(j.man&&Math.hypot(j.x-ch.bx,j.y-ch.by)<.85){hot=true;break}
      ch.heat=hot?ch.heat+dt:Math.max(0,ch.heat-dt);if(ch.heat>.3||(ch.anchor>=0&&furn[ch.anchor]!==FT.TABLE)){ch.state='burn';ch.t=0;sfx('sizzle')}}
    else if(ch.state==='burn'){ch.t+=dt;if(Math.random()<dt*20)parts.push({x:ch.bx+rnd(-.1,.1),y:ch.by-.1,vx:rnd(-.3,.3),vy:-rnd(.3,1),life:.5,c:Math.random()<.5?'#ffb040':'#ff6a2a',s:.08});if(ch.t>=CH_BURN){ch.state='slip';ch.t=0;ch.z0=ch.z;sfx('crack');shake=Math.max(shake,.12)}}
    else if(ch.state==='slip'){ch.t+=dt;ch.sw+=dt*5;ch.z=ch.z0-.45*Math.min(1,ch.t/.12);if(ch.t>=CH_SLIP){ch.state='fall';ch.vz=4}}
    else if(ch.state==='fall'){ch.vz+=36*dt;ch.z-=ch.vz*dt;if(ch.z<=0){ch.z=0;onDrop(ch)}}}}
function drawChandFloor(list,vis,u){for(const ch of list){if(!vis(ch.x,ch.y,3))continue;const x=X(ch.x),y=Y(ch.y);
    if(ch.state==='down'){ctx.strokeStyle='#2a2630';ctx.lineWidth=Math.max(2,u*2);ctx.beginPath();ctx.ellipse(x,y,TS*1.15,TS*1.15*TOP_DEPTH,.15,0,6.283);ctx.stroke();ctx.strokeStyle='#4a4450';ctx.lineWidth=u;ctx.beginPath();ctx.ellipse(x,y-u,TS*1.15,TS*.55,.15,0,6.283);ctx.stroke();
      const ag=t-(ch.downT||-99);for(let q=0;q<6;q++){const a=q/6*6.283+.4,cx2=x+Math.cos(a)*TS*1.2,cy2=y+Math.sin(a)*TS*.6;ctx.fillStyle='#d8cfb0';ctx.fillRect(Math.round(cx2),Math.round(cy2),u*3,u);
        if(ag<2.2-q*.15&&(!ch.lit||ch.lit[q*2])){ctx.fillStyle=Math.random()<.5?'#ffd060':'#ff9a30';ctx.fillRect(Math.round(cx2+u),Math.round(cy2-u*2-(Math.random()<.3?u:0)),u*2,u*2)}else if(ag<3.4&&Math.random()<.15)parts.push({x:ch.x+Math.cos(a)*1.2,y:ch.y+Math.sin(a)*.6,vx:rnd(-.1,.1),vy:-rnd(.3,.6),life:.8,c:'#5a5a64',s:.07})}continue}
    const sh=Math.max(.15,.5-ch.z*.08);ctx.fillStyle=`rgba(0,0,8,${sh})`;ctx.beginPath();ctx.ellipse(x,y,TS*(.6+ch.z*.05),TS*(.6+ch.z*.05)*TOP_DEPTH,0,0,6.283);ctx.fill()}}
function chandHz(ch){const d=ch.bx<ch.x?-1:1,y=Math.floor(ch.by);let x=Math.floor(ch.x);for(let q=0;q<24&&!isWall(x,y);q++)x+=d;return ch.hz=Math.max(ch.z+1.5,(wallH[x+y*W]||5)-.5)}
function chandPulleys(ch,u,rk){const hz=ch.hz||chandHz(ch);for(const[wx,wy]of[[ch.bx,ch.by],[ch.x,ch.y]]){const px=X(wx),py=Y(wy)-hz*TS;ctx.fillStyle='#1e1a24';ctx.fillRect(Math.round(px-u),Math.round(py-u*3),u*2,u*2);ctx.beginPath();ctx.arc(px,py,u*1.8,0,6.283);ctx.fill();ctx.fillStyle=`rgb(${(50+40*rk)|0},${(46+36*rk)|0},${(56+40*rk)|0})`;ctx.fillRect(Math.round(px-u*.5),Math.round(py-u*.5),u,u)}}
function drawChandAir(list,vis,u){for(const ch of list){if(ch.state==='fall'||ch.state==='down'){if(vis(ch.x,ch.y,6))chandPulleys(ch,u,Math.min(1,.15+lightLv(ch.bx,ch.by)))}if(ch.state==='down'||!vis(ch.x,ch.y,4))continue;const sw=Math.sin(ch.sw*1.3)*u*1.2,x=X(ch.x)+sw,y=Y(ch.y)-ch.z*TS,bx=X(ch.bx),by=Y(ch.by)-TS*1.3,lv=Math.min(1,.35+lightLv(ch.x,ch.y));
    // the rope, rigged the way a real one is: straight up from the crown to a pulley under the ceiling, across (taut, barely sagging) to a second pulley
    // over the wall or column, then straight down its face to an iron cleat at hand height where it's tied off. Burn it there and the weight takes it.
    if(ch.state!=='fall'){const topY=y-TS*1.1,tbl=ch.anchor>=0,by2=tbl?Y(ch.by)-TS*.45:by,hz=ch.hz||chandHz(ch),ay=Y(ch.by)-hz*TS,cx0=X(ch.x),cy0=Y(ch.y)-hz*TS,
        rk=Math.min(1,.15+lightLv(ch.bx,ch.by)),rope=`rgb(${(40+58*rk)|0},${(32+44*rk)|0},${(24+28*rk)|0})`,f=ch.state==='burn'?Math.min(1,ch.t/CH_BURN):ch.state==='slip'?1:0,fy=by2+(ay-by2)*f*.45;
      ctx.lineWidth=Math.max(1,u);ctx.strokeStyle=rope;ctx.beginPath();ctx.moveTo(bx,fy);ctx.lineTo(bx,ay);ctx.quadraticCurveTo((bx+cx0)/2,(ay+cy0)/2+TS*.1,cx0,cy0);ctx.lineTo(x,topY);ctx.stroke();
      if(f>0){ctx.strokeStyle='#141016';ctx.beginPath();ctx.moveTo(bx,by2);ctx.lineTo(bx,fy);ctx.stroke()}
      // the two pulleys: an iron wheel in a bracket
      chandPulleys(ch,u,rk);
      // the tie-off: a brass ring bolted to the face, the rope knotted through it. It catches the light and a glint runs round it now and then, so it reads as something to look at
      {const cx1=Math.round(bx),cy1=Math.round(by2),br=Math.min(1,.5+lightLv(ch.bx,ch.by)*.7),rr=u*2.5;ctx.fillStyle=`rgb(${(70+60*br)|0},${(50+44*br)|0},${(22+18*br)|0})`;ctx.fillRect(cx1-u*2,cy1-rr-u*2,u*4,u*2);
        ctx.strokeStyle=`rgb(${(150+95*br)|0},${(105+80*br)|0},${(35+35*br)|0})`;ctx.lineWidth=Math.max(1,Math.round(u*1.5));ctx.beginPath();ctx.arc(cx1,cy1,rr,0,6.283);ctx.stroke();
        ctx.fillStyle=`rgba(255,240,190,${(.35+.4*br).toFixed(2)})`;ctx.fillRect(Math.round(cx1-rr*.8),Math.round(cy1-rr*.8),u,u);
        ctx.fillStyle=f>0?'#141016':rope;ctx.fillRect(cx1-u,cy1+rr-u,u*2,u*2);ctx.fillRect(cx1,cy1+rr+u,u,u*3);ctx.fillRect(cx1-u,cy1+rr+u*3,u,u*2);
        if(ch.state==='up'){const gp=(t*.45+ch.x*.37+ch.y*.21)%1;if(gp<.16){const a=-2.6+gp/.16*2.2,gx=cx1+Math.cos(a)*rr,gy=cy1+Math.sin(a)*rr,k=Math.sin(gp/.16*Math.PI);ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,245,210,${(.9*k).toFixed(2)})`;ctx.fillRect(Math.round(gx-u*.5),Math.round(gy-u*2.5),u,u*5);ctx.fillRect(Math.round(gx-u*2.5),Math.round(gy-u*.5),u*5,u);ctx.restore()}}}
      {const dP=Math.hypot(P.x-ch.bx,P.y-ch.by);if(dP<4.5&&ch.state==='up'){const gl=(.18+.18*Math.sin(t*6))*(1-dP/4.5);ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,200,110,${gl.toFixed(2)})`;ctx.beginPath();ctx.arc(bx,by2,u*5,0,6.283);ctx.fill();ctx.restore()}}
      if(f>0){ctx.save();ctx.globalCompositeOperation='lighter';for(let q=0;q<5;q++){ctx.fillStyle=`rgba(255,${140+q*20},50,.8)`;ctx.fillRect(Math.round(bx+rnd(-u*2,u*2)-u),Math.round(fy-rnd(0,u*4)),u*2,u*2)}ctx.restore()}
      else if(ch.heat>0){ctx.fillStyle='rgba(255,150,60,.7)';ctx.fillRect(Math.round(bx-u),Math.round(by2-u*2),u*2,u*2)}}
    // iron ring with candles
    const CR=TS*1.1,CR2=CR*TOP_DEPTH;/* a round ring: as deep as it is wide (projection) */if(NESA){/* nes: a black outline under the iron so the ring reads over the floor, and the iron up in the balustrade's steps */ctx.strokeStyle='#000';ctx.lineWidth=Math.max(2,u*3)+u*2;ctx.beginPath();ctx.ellipse(x,y,CR,CR2,0,0,6.283);ctx.stroke();ctx.lineWidth=Math.max(2,u*2)+u*2;ctx.beginPath();ctx.ellipse(x,y-TS*.35,CR*.55,CR2*.55,0,0,6.283);ctx.stroke();ctx.lineWidth=u*3;for(let q=0;q<4;q++){const a=q/4*6.283+.4;ctx.beginPath();ctx.moveTo(x,y-TS*1.1);ctx.lineTo(x+Math.cos(a)*CR,y+Math.sin(a)*CR2);ctx.stroke()}}ctx.strokeStyle=NESA?(lv>.7?'#5a6ec8':'#3a4c9c'):`rgb(${(40+30*lv)|0},${(36+28*lv)|0},${(48+30*lv)|0})`;ctx.lineWidth=Math.max(2,u*3);ctx.beginPath();ctx.ellipse(x,y,CR,CR2,0,0,6.283);ctx.stroke();ctx.lineWidth=Math.max(2,u*2);ctx.beginPath();ctx.ellipse(x,y-TS*.35,CR*.55,CR2*.55,0,0,6.283);ctx.stroke();
    ctx.strokeStyle=NESA?'#3a4c9c':'#2a2630';ctx.lineWidth=u;for(let q=0;q<4;q++){const a=q/4*6.283+.4;ctx.beginPath();ctx.moveTo(x,y-TS*1.1);ctx.lineTo(x+Math.cos(a)*CR,y+Math.sin(a)*CR2);ctx.stroke()}
    for(let q=0;q<5;q++){const a=q/5*6.283+.9,cx2=x+Math.cos(a)*CR*.55,cy2=y-TS*.35+Math.sin(a)*CR2*.55;ctx.fillStyle='#d8cfb0';ctx.fillRect(Math.round(cx2-u),Math.round(cy2-u*3),u*2,u*3);if(!ch.lit||ch.lit[q]){ctx.fillStyle=Math.random()<.5?'#ffd060':'#ff9a30';ctx.fillRect(Math.round(cx2-u),Math.round(cy2-u*5),u*2,u*2)}else{ctx.fillStyle='#2a2630';ctx.fillRect(Math.round(cx2-u*.5),Math.round(cy2-u*4),u,u)}}
    for(let q=0;q<9;q++){const a=q/9*6.283+.3,cx2=x+Math.cos(a)*CR,cy2=y+Math.sin(a)*CR2;ctx.fillStyle='#d8cfb0';ctx.fillRect(Math.round(cx2-u),Math.round(cy2-u*4),u*2,u*4);if(!ch.lit||ch.lit[q+5]){ctx.fillStyle=Math.random()<.5?'#ffd060':'#ff9a30';ctx.fillRect(Math.round(cx2-u),Math.round(cy2-u*6-(Math.random()<.3?u:0)),u*2,u*2)}else{ctx.fillStyle='#2a2630';ctx.fillRect(Math.round(cx2-u*.5),Math.round(cy2-u*5),u,u)}}}}
function drawBossAir(vis){const B=BF,u=Math.max(1,Math.round(TS/16));

  drawChandAir(B.chand,vis,u);
  for(const m of B.smoke){const a=Math.min(1,m.life/m.max)*.7,sz=m.s*TS;ctx.fillStyle=`rgba(${m.c},${a.toFixed(2)})`;ctx.fillRect(Math.round(X(m.x)-sz/2),Math.round(Y(m.y)-m.z*TS-sz/2),Math.round(sz),Math.round(sz))}
  for(const d of B.dishes){if(!vis(d.x,d.y,2))continue;ctx.fillStyle='rgba(0,0,8,.3)';ctx.beginPath();ctx.ellipse(X(d.x),Y(d.y),TS*.15,TS*.15*TOP_DEPTH,0,0,6.283);ctx.fill();const lv=Math.min(1,.3+lightLv(d.x,d.y));ctx.globalAlpha=lv;bfDish(X(d.x),Y(d.y)-d.z*TS,d.r,d.kind,u);ctx.globalAlpha=1}
  for(const f of B.flung){const x=X(f.x),y=Y(f.y)-f.z*TS;ctx.fillStyle='rgba(0,0,8,.35)';ctx.beginPath();ctx.ellipse(X(f.x),Y(f.y),TS*.3,TS*.3*TOP_DEPTH,0,0,6.283);ctx.fill();ctx.save();ctx.translate(x,y);ctx.rotate(f.r);ctx.scale(1.3,1.3);ctx.fillStyle=WM;ctx.fillRect(-u*4,-u*7,u*8,u*7);ctx.fillStyle=WT;ctx.fillRect(-u*4,0,u*8,u*3);ctx.fillStyle=WD;ctx.fillRect(-u*4,u*3,u*1,u*4);ctx.fillRect(u*3,u*3,u*1,u*4);ctx.restore()}
  const c=cents.find(q=>q.queen&&!q.dead);if(c&&!c.segs[0].hidden){const h=c.segs[0],x=X(h.x),y=Y(h.y)-TS*1.2;
    if(c.atk&&c.atk.ph==='wind'){const L=TS*4.4,al=.25+.35*Math.sin(t*30);ctx.strokeStyle=`rgba(255,70,50,${al.toFixed(2)})`;ctx.lineWidth=Math.max(2,u*2);ctx.setLineDash([u*3,u*3]);ctx.beginPath();ctx.moveTo(X(h.x),Y(h.y));ctx.lineTo(X(h.x)+Math.cos(c.atk.a)*L,Y(h.y)+Math.sin(c.atk.a)*L);ctx.stroke();ctx.setLineDash([])}
    if(c.tail&&c.tail.ph==='wind'){const tl=c.segs[c.segs.length-1],sz=c.sz||1,tx=tl.x+Math.cos(c.tail.a)*1.3*sz,ty=tl.y+Math.sin(c.tail.a)*1.3*sz;ctx.strokeStyle=`rgba(255,70,50,${(.3+.3*Math.sin(t*30)).toFixed(2)})`;ctx.lineWidth=Math.max(2,u*2);ctx.setLineDash([u*3,u*3]);ctx.beginPath();ctx.ellipse(X(tx),Y(ty),TS*1.25*sz,TS*1.25*sz*.7,0,0,6.283);ctx.stroke();ctx.setLineDash([])}
    if(c.stunT>0){for(let q=0;q<3;q++){const a=t*5+q*2.09;ctx.fillStyle='#ffcf5a';ctx.fillRect(Math.round(x+Math.cos(a)*TS*.5),Math.round(y+Math.sin(a)*TS*.18),u*2,u*2)}}
    else if(c.bm==='look'){ctx.fillStyle='rgba(232,220,196,.85)';ctx.font=`700 ${Math.round(TS*.5)}px Inter,sans-serif`;ctx.textAlign='center';ctx.fillText('?',x,y)}}}
