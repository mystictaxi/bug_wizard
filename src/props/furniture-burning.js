// flame leaves char on the cloth: it only builds up (never burns through)
function scorchRunner(x,y,amt,rad){if(!runAt||!runners.length)return;const tx=Math.floor(x),ty=Math.floor(y);if(tx<0||ty<0||tx>=W||ty>=H)return;const id=runAt[tx+ty*W];if(!(id>=0))return;const R=runners[id];if(!R.img)runnerArt(R);
  const g=R.scx,px=(x-R.x)*16+1,py=(y-R.y)*16+1,r=(rad||2.5)*(.7+Math.random()*.6),n=Math.ceil(r)+1;
  for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++){const d=Math.hypot(a,b)/r,q=Math.random();if(d<1&&q<.8){g.fillStyle=`rgba(14,8,6,${(amt*(1-d*.55)).toFixed(3)})`;g.fillRect(Math.floor(px+a),Math.floor(py+b),1,1)}else if(d<1.3&&q<.35){g.fillStyle=`rgba(60,33,16,${(amt*.45).toFixed(3)})`;g.fillRect(Math.floor(px+a),Math.floor(py+b),1,1)}}
  if(amt>.3&&Math.random()<.5){g.fillStyle='rgba(78,72,70,.35)';g.fillRect(Math.floor(px+(Math.random()-.5)*r),Math.floor(py+(Math.random()-.5)*r),1,1)}}
function runnerFire(dt){if(!runners.length||!fire)return;for(const R of runners)for(let b=0;b<R.h;b++)for(let a=0;a<R.w;a++){const k=R.x+a+(R.y+b)*W;if(fire[k]>.1&&Math.random()<dt*5)scorchRunner(R.x+a+Math.random(),R.y+b+Math.random(),.35,2.6)}}
const RUNB={};function drawRunners(i0,i1,j0,j1){if(!runners.length)return;const u=TS/16;
  for(const R of runners){if(R.x>i1+1||R.x+R.w<i0-1||R.y>j1+1||R.y+R.h<j0-1)continue;if(!R.img)runnerArt(R);
    const a0=Math.max(R.x,i0-1),a1=Math.min(R.x+R.w,i1+2),b0=Math.max(R.y,j0-1),b1=Math.min(R.y+R.h,j1+2);if(a1<=a0||b1<=b0)continue;
    const sx=(a0-R.x)*16,sy=(b0-R.y)*16,sw=(a1-a0)*16+2,sh=(b1-b0)*16+2,aw=a1-a0,bh=b1-b0;
    if(!RUNB.c||RUNB.c.width<sw||RUNB.c.height<sh){RUNB.c=document.createElement('canvas');RUNB.c.width=Math.max(sw,RUNB.c?RUNB.c.width:0);RUNB.c.height=Math.max(sh,RUNB.c?RUNB.c.height:0);RUNB.x=RUNB.c.getContext('2d')}
    if(!RUNB.m||RUNB.m.width<aw||RUNB.m.height<bh){RUNB.m=document.createElement('canvas');RUNB.m.width=Math.max(aw,64);RUNB.m.height=Math.max(bh,64);RUNB.mx=RUNB.m.getContext('2d')}
    const b=RUNB.x;b.globalCompositeOperation='source-over';b.clearRect(0,0,sw,sh);b.imageSmoothingEnabled=false;b.drawImage(R.img,sx,sy,sw,sh,0,0,sw,sh);
    b.globalCompositeOperation='source-atop';b.drawImage(R.sc,sx,sy,sw,sh,0,0,sw,sh);
    // cloth's cold blue cast, per tile, smoothed: flame warmth burns it off
    if(!NESA){const D=RUNB.mx.createImageData(aw,bh);for(let j=0;j<bh;j++)for(let i=0;i<aw;i++){const w=wallLight(a0+i+.5,b0+j+.5,0)[1],o=(j*aw+i)*4;D.data[o]=60;D.data[o+1]=80;D.data[o+2]=190;D.data[o+3]=Math.round(255*.32*Math.max(0,1-w*4))}
      RUNB.mx.putImageData(D,0,0);b.imageSmoothingEnabled=true;b.drawImage(RUNB.m,0,0,aw,bh,1,1,aw*16,bh*16);b.imageSmoothingEnabled=false}
    b.globalCompositeOperation='source-over';ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(RUNB.c,0,0,sw,sh,Math.round(X(a0)-u),Math.round(Y(b0)-u),sw*u,sh*u);ctx.restore();
    // rim light on the cloth's edges facing the light (flat: no silhouette), lit in short lengths so each takes its own light
    const A0=R.vert?b0:a0,A1=R.vert?b1:a1,S0=R.vert?R.y:R.x,S1=R.vert?R.y+R.h:R.x+R.w;
    for(let t0=A0;t0<A1;t0+=3){const t1=Math.min(A1,t0+3),e0=Math.max(S0,t0-1),e1=Math.min(S1,t1+1),
        ax0=R.vert?R.x:e0,ax1=R.vert?R.x+R.w:e1,ay0=R.vert?e0:R.y,ay1=R.vert?e1:R.y+R.h,
        X0=X(ax0)-u,Y0=Y(ay0)-u,WW=((ax1-ax0)*16+2)*u,HH=((ay1-ay0)*16+2)*u,cx=R.vert?R.x+R.w/2:(t0+t1)/2,cy=R.vert?(t0+t1)/2:R.y+R.h/2;
      ctx.save();ctx.beginPath();if(R.vert)ctx.rect(X(R.x)-u,Y(t0)-(t0===S0?u:0),R.w*TS+2*u,(t1-t0)*TS+(t0===S0?u:0)+(t1===S1?u:0));else ctx.rect(X(t0)-(t0===S0?u:0),Y(R.y)-u,(t1-t0)*TS+(t0===S0?u:0)+(t1===S1?u:0),R.h*TS+2*u);ctx.clip();
      if(!NESA)rimLight(cx,cy,0,X0,Y0,WW,HH,()=>{ctx.imageSmoothingEnabled=false;ctx.drawImage(R.rim,(ax0-R.x)*16,(ay0-R.y)*16,(ax1-ax0)*16+2,(ay1-ay0)*16+2,X0,Y0,WW,HH)},{flat:true,rk:.5});ctx.restore()}}}
function drawCover(cv){const u=Math.max(1,Math.round(TS/16)),x=X(cv.x),y=Y(cv.y),R2=(a,b,w,h,c)=>{ctx.fillStyle=MU(c);ctx.fillRect(Math.round(x+a*u),Math.round(y+b*u),Math.round(w*u),Math.round(h*u))};
  let bp=0;for(const k of cv.tiles)if(fburn[k]>0)bp=Math.max(bp,1-fburn[k]/3.6);
  if(cv.f===FT.BIGBED){ctx.fillStyle='rgba(0,0,8,.4)';ctx.fillRect(x+u,y+TS*3-u*2,TS*2,u*4);
    R2(0,-8,32,10,'#1e1816');R2(2,-10,28,3,'#2e2622');R2(0,-10,3,14,'#262020');R2(29,-10,3,14,'#262020');R2(4,-6,24,1,'#3a3030');
    R2(0,2,32,44,'#262020');R2(2,3,28,40,'#5a5c6c');R2(4,5,11,7,'#6c6e7e');R2(17,5,11,7,'#6c6e7e');R2(4,11,11,1,'#4a4c5a');R2(17,11,11,1,'#4a4c5a');
    R2(1,15,30,30,'#2e2c44');R2(1,15,30,3,'#3c3a56');for(let q=21;q<44;q+=6)R2(1,q,30,1,'#24223a');R2(1,44,30,2,'#1c1a2e');R2(0,15,1,30,'#24223a');R2(31,15,1,30,'#24223a');
    R2(0,44,32,4,'#2e2622');R2(0,48,32,2,'#141012');R2(0,48,3,3,'#18141a');R2(29,48,3,3,'#18141a')}
  else if(cv.f===FT.GTABLE){ctx.fillStyle='rgba(0,0,8,.4)';ctx.fillRect(x+u*2,y+TS*2,TS*4-u*4,u*4);
    R2(2,30,4,6,'#141012');R2(58,30,4,6,'#141012');R2(0,0,64,26,'#2e2624');for(let q=7;q<26;q+=6)R2(0,q,64,1,'#24201e');R2(0,0,64,1,'#3e3430');R2(0,26,64,5,'#1e1a1a');R2(0,30,64,1,'#141012');
    R2(0,9,64,8,'#33263a');R2(0,9,64,1,'#5e5240');R2(0,16,64,1,'#5e5240');R2(0,17,64,3,'#281e2e');
    R2(10,3,3,5,'#5e5240');R2(9,2,5,1,'#6e6450');R2(50,3,3,5,'#5e5240');R2(49,2,5,1,'#6e6450');R2(27,10,10,6,'#4a4c58');R2(28,11,8,4,'#5a5c68');R2(40,19,6,4,'#3a3430')}
  else{R2(0,-1,48,50,'#1c1622');R2(1,0,46,48,'#36263a');R2(4,3,40,42,'#222038');R2(6,5,36,38,'#2a2844');const GD=NESA?'#3a4058':GD,FR=NESA?'#3c4052':FR,RB=NESA?'#3a3050':RB;
    for(let q=0;q<3;q++)for(let r=0;r<3;r++){const cx2=12+q*12,cy2=11+r*13;R2(cx2-1,cy2-3,2,6,RB);R2(cx2-3,cy2-1,6,2,RB);R2(cx2,cy2,1,1,GD)}
    R2(4,3,40,1,RB);R2(4,44,40,1,RB);for(let q=1;q<48;q+=3){R2(q,-3,1,2,FR);R2(q,49,1,2,FR)}}
  {let h=cv.x*928371+cv.y*12345;const rr=()=>{h=(h*1103515245+12345)&0x7fffffff;return h/0x7fffffff};ctx.fillStyle='rgba(8,6,12,.45)';for(let q=0;q<14;q++){const a=rr()*cv.w*16,b=rr()*cv.h*16;R2(a,b,1+Math.floor(rr()*3),1,'rgba(8,6,12,.4)')}ctx.fillStyle='rgba(120,130,170,.07)';ctx.fillRect(x,y,TS*cv.w,TS*cv.h*.35)}
  if(bp>0){ctx.fillStyle=`rgba(12,6,4,${(bp*.85).toFixed(2)})`;ctx.fillRect(x,y-(cv.f===FT.BIGBED?TS*.6:0),TS*cv.w,TS*cv.h+(cv.f===FT.BIGBED?TS*.75:TS*.3))}}
function growMold(n){for(let b=-9;b<=9;b++)for(let a=-9;a<=9;a++){const x=Math.floor(n.fx)+a,y=Math.floor(n.fy)+b;if(isSolid(x,y))continue;const h=((x*73856093^y*19349663)>>>0)%1000/1000,d=Math.hypot(a,b),v=1-d/8.5+(h-.5)*.55;if(v>.12){const k=x+y*W;mold[k]=Math.max(mold[k],Math.min(1,v));spore[k]=mold[k]*.6}}
    for(let q=0,tr=0;q<22&&tr<200;tr++){const d=Math.pow(Math.random(),.7)*6.5,a=Math.random()*6.283,x=n.fx+Math.cos(a)*d,y=n.fy+Math.sin(a)*d;if(isSolid(Math.floor(x),Math.floor(y))||d<1.2)continue;fungi.push({x,y,s:rnd(.6,1.4)*(1.2-d/9),kind:Math.random()<.35?1:0,ph:rnd(0,6),glow:Math.random()<.4,nest:n});q++}}
/* flame on a piece makes that tile smoulder (smoke, embers); the smouldering creeps across the piece tile by tile, and a moment after all of it smoulders a flame breaks out on the tile
   nearest the player and sweeps across to the far side, each tile's flames growing until the whole piece burns up together; its ash smokes for a while */
function pieceOf(k){if(coverOf&&coverOf[k]>=0)return covers[coverOf[k]].tiles;const f=furn[k],out=[k],seen=new Set(out);for(let q=0;q<out.length&&out.length<64;q++)for(const d of[1,-1,W,-W]){const n=out[q]+d;if(!seen.has(n)&&furn[n]===f&&solid[n]&&!(coverOf&&coverOf[n]>=0)){seen.add(n);out.push(n)}}return out}
const SMOULDER_STEP=.15,SMOULDER_HOLD=.5,BURN_SWEEP=.42,BURN_SWEEP_MAX=2.2,BURN_HOLD=1.7,ASH_SMOKE=10,ASH_SC=[110,110,122];function samePiece(k,n){return coverOf&&coverOf[k]>=0?coverOf[n]===coverOf[k]:furn[n]===furn[k]&&!!solid[n]&&!(coverOf&&coverOf[n]>=0)}
function heatUp(k){if(furn&&(furn[k]===FT.CANDST||furn[k]===FT.RUBBLE))return;if(fburn[k]>0||fcaught[k]||(!solid[k]&&!(coverOf&&coverOf[k]>=0)))return;fcaught[k]=1;smoulder.push({k,t0:t,sp:false});const pc=pieceOf(k);let c=0;for(const q of pc)if(fcaught[q])c++;if(c>=pc.length&&!igniteQ.some(e=>e.whole&&pc.includes(e.k)))igniteQ.push({k,at:t+SMOULDER_HOLD,whole:1})}
function startBurn(k,g=0,d=0){if(furn&&(furn[k]===FT.CANDST||furn[k]===FT.RUBBLE))return;if(fburn[k]>0||igniteQ.some(e=>!e.whole&&e.k===k)||(!solid[k]&&!(coverOf&&coverOf[k]>=0)))return;fgen[k]=g;if(furn&&(furn[k]===FT.STABLE||furn[k]===FT.TIPPED))return;if(solid[k]===8){lightTile(k,g,3.2);if(solid[k-1]===8)startBurn(k-1);if(solid[k+1]===8)startBurn(k+1);if(Math.random()<.6)sfx('crack');return}const pc=pieceOf(k).filter(q=>!(fburn[q]>0)),px=P?P.x:k%W+.5,py=P?P.y:((k/W)|0)+.5;let sd=k,bd=1e9;for(const q of pc){const dd=Math.hypot(q%W+.5-px,((q/W)|0)+.5-py);if(dd<bd){bd=dd;sd=q}}const dq=pc.map(q=>Math.hypot(q%W-sd%W,((q/W)|0)-((sd/W)|0))),sw=Math.min(BURN_SWEEP,BURN_SWEEP_MAX/Math.max(1,...dq)),dl=dq.map(v=>v*sw*rnd(.85,1.15)),end=Math.max(0,...dl)+(d||BURN_HOLD)*rnd(.95,1.05);pc.forEach((q,i)=>{const du=end-dl[i]+rnd(-.12,.12);if(dl[i]<=0)lightTile(q,g,du);else igniteQ.push({k:q,at:t+dl[i],g,d:du})});{const ex=sd%W+.5,ey=((sd/W)|0)+.5;burst(ex,ey,14,'#ffb050',3);burst(ex,ey,8,'#ff7a30',2)}sfx('crack')}
function lightTile(k,g,d){if(fburn[k]>0||(!solid[k]&&!(coverOf&&coverOf[k]>=0)))return;fgen[k]=g;fburn[k]=d;fheat[k]=d;burning.push(k);if(Math.random()<.25)sfx('crack')}
function blowBarrel(x,y){const k=x+y*W;if(solid[k]!==3)return;solid[k]=0;furn[k]=0;fieldDirty=true;sfx('boom');shake=Math.max(shake,.35);burst(x+.5,y+.5,30,'#ff9040',6);
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){if(a*a+b*b>5)continue;const xx=x+a,yy=y+b;if(isSolid(xx,yy))continue;const i=xx+yy*W;if(water[i])continue;sticky[i]=Math.max(sticky[i],.7);fire[i]=0;ignite(i,true)}
  for(const m of mites)if(!m.dead&&!(m.climb>0)&&Math.hypot(m.x-x-.5,m.y-y-.5)<2.4)killMite(m);if(Math.hypot(P.x-x-.5,P.y-y-.5)<1.6)hurtPlayer(1);
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const n=k+a+b*W;if((solid[n]===2||solid[n]===8)&&furn[n]!==FT.ALTAR)heatUp(n);else if(solid[n]===3){const xa=x+a,ya=y+b;setTimeout(()=>{if(state==='play')blowBarrel(xa,ya)},220)}}}
function updFurn(dt){for(let q=igniteQ.length-1;q>=0;q--){const e=igniteQ[q];if(t<e.at)continue;igniteQ.splice(q,1);if(e.whole)startBurn(e.k);else lightTile(e.k,e.g,e.d)}
  // ash smokes: thick at first, dying down over ~ASH_SMOKE seconds to the odd faint wisp, which never quite stops
  for(const b of bones){if(b.p!=='ash'||b.t==null||Math.abs(b.x-camX)>VW/TS/2+2||Math.abs(b.y-camY)>VH/TS/2+3)continue;const u=Math.exp(-(t-b.t)/(ASH_SMOKE*.35));if(Math.random()<dt*(4.5*u+.07)){FJ.sm.push({x:b.x+rnd(-.4,.4),y:b.y+rnd(-.1,.4),h:rnd(1,3)/16,vx:rnd(-2,2)/16,vh:rnd(7,12)/16,age:0,life:rnd(1.8,2.8)*(.6+.4*u),r0:rnd(2,3)*(.6+.4*u),g:1});FJ.empty=false}}
  for(let q=smoulder.length-1;q>=0;q--){const sm=smoulder[q],k=sm.k;if(fburn[k]>0||(!solid[k]&&!(coverOf[k]>=0))){smoulder.splice(q,1);continue}if(!sm.sp&&t-sm.t0>=SMOULDER_STEP){sm.sp=true;for(const d of[1,-1,W,-W])if(samePiece(k,k+d))heatUp(k+d)}const x=k%W,y=(k/W)|0;if(Math.random()<dt*5)burst(x+.2+Math.random()*.6,y+.1,1,Math.random()<.5?'#4a4652':'#3a3742',.7);if(Math.random()<dt*.5)burst(x+.2+Math.random()*.6,y+.4,1,'#a8482a',.3)}
  for(let q=burning.length-1;q>=0;q--){const k=burning[q];if(!solid[k]&&!(coverOf[k]>=0)){burning.splice(q,1);fburn[k]=0;continue}fburn[k]-=dt;const x=k%W,y=(k/W)|0;fire[k]=Math.max(fire[k],.3);
    if(Math.random()<dt*6)burst(x+.5,y+.3,1,Math.random()<.5?'#ffb050':'#ff7a30',1.5);
    for(const m of mites)if(!m.dead&&!m.fly&&Math.abs(m.x-x-.5)<1.1&&Math.abs(m.y-y-.5)<1.1){m.hp-=5*dt;if(m.hp<=0)killMite(m)}
    for(const d of[1,-1,W,-W]){const n=k+d;if((solid[n]===2||(coverOf[n]>=0&&!solid[n]))&&!fburn[n]&&!fcaught[n]&&furn[n]!==FT.ALTAR&&!(coverOf[k]>=0&&coverOf[n]===coverOf[k])&&!(coverOf[k]<0&&coverOf[n]<0&&furn[n]===furn[k])){fheat[n]+=dt*2.5;if(fheat[n]>=(coverOf[n]>=0?16:8))heatUp(n)}}
    if(Math.random()<dt*1.6){const d=[1,-1,W,-W,W+1,W-1,1-W,-1-W][Math.floor(Math.random()*8)],n=k+d;if(n>=0&&n<N){if((solid[n]===2||solid[n]===8||(coverOf[n]>=0&&!solid[n]))&&!fburn[n]&&furn[n]!==FT.ALTAR){/* furniture spread is handled above */}else if(solid[n]===3)blowBarrel(n%W,(n/W)|0);else if(!solid[n]&&!pit[n]&&!water[n]){fire[n]=Math.max(fire[n],.8);fireKind[n]=0}}}
    if(fburn[k]<=0){burning.splice(q,1);fburn[k]=0;solid[k]=0;furn[k]=0;fieldDirty=true;if(coverOf[k]>=0){const cv=covers[coverOf[k]];coverOf[k]=-1;if(--cv.left<=0)revealCover(cv)}fire[k]=.5;fireKind[k]=0;bones.push({x:x+.5,y:y+.5,p:'ash',fx:1,t});burst(x+.5,y+.5,10,'#2a2230',3)}}
  // the keep is damp: drops fall from the vaults, plink, and spread
  for(const d of dripSpots){const dd=Math.hypot(d.x-P.x,d.y-P.y);if(dd>15)continue;d.t-=dt;if(d.t<=0){d.t=d.garg?(Math.random()<.25?rnd(.25,.6):d.per*rnd(.4,1.8)):d.per*rnd(.7,1.35);fallers.push({x:d.x+(d.garg?rnd(-.04,.04):0),y:d.y,z:d.z||3.6,vz:0,wet:d.wet,garg:d.garg})}/* a gargoyle's: irregular, now and then two close together */}
  for(const f of fallers){f.vz-=22*dt;f.z+=f.vz*dt;if(f.z<=0){f.dead=1;const dd=Math.hypot(f.x-P.x,f.y-P.y);if(t-(dripSnd.last||-9)>1.4&&dd<10){dripSnd.last=t;dripSnd(Math.pow(Math.max(0,1-dd/10),1.5)*.03,f.wet)};if(f.wet&&ripples)ripples.push({x:f.x,y:f.y,t:0,d:.9});else splashes.push({x:f.x,y:f.y,t:0})}}fallers=fallers.filter(f=>!f.dead);
  for(const sp of splashes)sp.t+=dt;splashes=splashes.filter(sp=>sp.t<.5);
  // wading leaves ripples; fountains spray
  if(water&&P){const wi=fidx(P.x,P.y),mv=Math.hypot(P.x-(updFurn.px??P.x),P.y-(updFurn.py??P.y))/Math.max(dt,1e-4);updFurn.px=P.x;updFurn.py=P.y;updFurn.rt=(updFurn.rt||0)-dt;
    if(wi>=0&&water[wi]){if(mv>.4&&updFurn.rt<=0){updFurn.rt=.16;ripples.push({x:P.x,y:P.y+.15,t:0,d:1.1})}else if(mv<=.4&&updFurn.rt<=0){updFurn.rt=.9;ripples.push({x:P.x,y:P.y+.15,t:0,d:1.6})}}
    for(const m of mites)if(m.fly&&!m.dead&&Math.random()<dt*.6){const k=fidx(m.x,m.y);if(k>=0&&water[k])ripples.push({x:m.x,y:m.y,t:0,d:.8})}}
  if(false)for(const f of fountains)for(let q=0;q<1;q++){const a=Math.random()*6.283,sp=rnd(1,2.1);drips.push({x:f.x,y:f.y-.2,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.6,z:1.3,vz:rnd(2.6,4),f})}
  for(const d of drips){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vz-=9*dt;d.z+=d.vz*dt;if(d.z<=0){d.dead=1;const k=fidx(d.x,d.y);if(k>=0&&water[k]&&Math.random()<.35)ripples.push({x:d.x,y:d.y,t:0,d:.55})}}drips=drips.filter(d=>!d.dead);if(drips.length>400)drips.splice(0,drips.length-400);
  for(const r of ripples)r.t+=dt;ripples=ripples.filter(r=>r.t<r.d);if(ripples.length>160)ripples.splice(0,ripples.length-160)}
