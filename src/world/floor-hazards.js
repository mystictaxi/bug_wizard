// ---------- floor: slime, fire, fumes ----------
const SLICK_ONLY=true;
const BURST_RATE=10,WALL_SHARE=.5;// bugs per second out of a zone when it wakes: a steady stream, not one pile
// swarm readability switches (window.POP overrides for A/B): eyes in light, bug contact shadow + rim, quieter slime, less flame tint, flatter floor
const POPD={eyes:1,bugs:1,rk:.7,slime:1,flame:1},PO=()=>window.POP||POPD;
function puff(x,y,big){const tx=Math.floor(x),ty=Math.floor(y),R=big?2:1,near=Math.hypot(x-P.x,y-P.y)<5;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){if(isSolid(tx+a,ty+b)||Math.hypot(a,b)>R+.3)continue;const j=(tx+a)+(ty+b)*W;if(near&&gas[j]<=0)fumeDebt=Math.min(SIP_COST*1.5,fumeDebt+1);gas[j]=Math.max(gas[j],a||b?4.5:6)}}
function paint(arr,x,y,a,nb=.2){if(SLICK_ONLY&&arr!==slick)return;const tx=Math.floor(x),ty=Math.floor(y);if(isSolid(tx,ty))return;const i=tx+ty*W;arr[i]=Math.min(1.3,arr[i]+a);
  for(const[dx,dy]of DIRS){const nx=tx+dx,ny=ty+dy;if(!isSolid(nx,ny)){const j=nx+ny*W;if(nb)arr[j]=Math.min(1.3,arr[j]+a*nb)}}}
function flow(a){const d=new Float32Array(N);
  for(let i=0;i<N;i++){const v=a[i];if(v<.85)continue;const tx=i%W,ty=(i/W)|0,ex=(v-.85)*.3,nb=[];
    for(const[dx,dy]of DIRS){const nx=tx+dx,ny=ty+dy;if(!isSolid(nx,ny)&&a[nx+ny*W]<v)nb.push(nx+ny*W)}
    if(!nb.length)continue;d[i]-=ex;for(const j of nb)d[j]+=ex/nb.length}
  for(let i=0;i<N;i++)if(d[i])a[i]=Math.min(1.3,Math.max(0,a[i]+d[i]))}
function boil(i){acid[i]=0;const tx=i%W,ty=(i/W)|0,fresh=gas[i]<=0,near=Math.hypot(tx+.5-P.x,ty+.5-P.y)<5;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(isSolid(tx+dx,ty+dy))continue;const j=(tx+dx)+(ty+dy)*W;if(near&&gas[j]<=0)fumeDebt=Math.min(SIP_COST*1.5,fumeDebt+1);gas[j]=Math.max(gas[j],dx||dy?5:7)}
  if(fresh&&Math.random()<.3)txt(tx+.5,ty,'TOXIC FUMES','#d8e070',15)}
function ignite(i,direct){if(fire[i]>0||solid[i]||halfAt(i)||(water&&water[i]))return;ign[i]=0;if(direct==='jet'&&sticky[i]<=.25&&acid[i]<=.45)return;if(acid[i]>(direct==='jet'?.45:.1)){boil(i);return}
  if(sticky[i]>.05){fire[i]=.45+sticky[i]*.25;fireKind[i]=2}else if(direct===true){fire[i]=.15;fireKind[i]=0}}
function webCount(){let c=0;for(let i=0;i<N;i++)if(webT[i]>.05)c++;return c}
function burnWeb(k){if(webT[k]>.05&&webB[k]<=0){webB[k]=.6;webH[k]=0}}
function updateFloor(dt){
  if(webT)for(let i=0;i<N;i++){if(webH[i]>0&&webB[i]<=0)webH[i]=Math.max(0,webH[i]-dt*.35);if(webB[i]<=0)continue;webB[i]-=dt;if(Math.random()<dt*8)parts.push({x:i%W+Math.random(),y:((i/W)|0)+Math.random(),vx:rnd(-.3,.3),vy:-rnd(.4,1),life:.35,c:'#ffb050',s:.07});
    if(webT[i]>0){const tx=i%W,ty=(i/W)|0;for(const[dx,dy]of DIRS){if(isSolid(tx+dx,ty+dy))continue;const j=(tx+dx)+(ty+dy)*W;if(webT[j]>.05&&webB[j]<=0&&!(webN&&webN[j])){webH[j]+=dt*1.6;if(webH[j]>=1)burnWeb(j)}}}
    if(webB[i]<=0){webB[i]=0;webT[i]=0;if(webWall)webWall[i]=0;if(webPost)webPost[i]=0}}if(mold){const dead=nests.filter(n=>n.state==='dead');for(let i=0;i<N;i++){if(mold[i]<=0&&spore[i]<=0)continue;if(dead.length&&mold[i]>0){const x=i%W+.5,y=((i/W)|0)+.5;for(const n of dead)if(Math.hypot(x-n.fx,y-n.fy)<10){mold[i]=Math.max(0,mold[i]-dt*.08);break}}const cap=mold[i]*.75;if(spore[i]<cap)spore[i]=Math.min(cap,spore[i]+dt*.06*mold[i]);else if(spore[i]>cap)spore[i]=Math.max(cap,spore[i]-dt*.05)}
  for(const f of fungi)if(f.nest.state==='dead'&&!f.dead){f.wither=(f.wither||0)+dt;if(f.wither>6)f.dead=true}}
  flowT+=dt;if(flowT>=.25){flowT=0;flow(slick);flow(sticky);flow(acid);for(let i=0;i<N;i++){if(slick[i]>0)slick[i]=Math.max(0,slick[i]-.009);if(sticky[i]>0)sticky[i]=Math.max(0,sticky[i]-.01);if(acid[i]>0)acid[i]=Math.max(0,acid[i]-.016)}for(let i=0;i<N;i++)if(acid[i]>.05&&sticky[i]>.05){const k=Math.min(acid[i],sticky[i],.08);acid[i]-=k*.5;sticky[i]-=k}}
  for(let i=0;i<N;i++){if(gas[i]>0)gas[i]-=dt;if(ign[i]>0&&fire[i]<=0)ign[i]=Math.max(0,ign[i]-dt*.3);if(fire[i]<=0)continue;
    fire[i]-=dt;const kd=fireKind[i];if(kd===2)sticky[i]=Math.max(0,sticky[i]-dt*1.2);
    if(fire[i]<=0){fire[i]=0;if(kd===2)sticky[i]=0;continue}
    if(Math.random()<dt*2)parts.push({x:i%W+Math.random(),y:((i/W)|0)+Math.random(),vx:rnd(-.2,.2),vy:-rnd(.6,1.3),life:.45,c:Math.random()<.5?'#ffb040':'#ff6a2a',s:.12});
    if(kd===0)continue;const tx=i%W,ty=(i/W)|0;
    for(const[dx,dy]of DIRS){const nx=tx+dx,ny=ty+dy;if(isSolid(nx,ny))continue;const j=nx+ny*W;if(fire[j]>0)continue;if(sticky[j]>.05||acid[j]>.1){ign[j]+=dt;if(ign[j]>=(acid[j]>.1?.3:.22))ignite(j,false)}}}}
function hazard(rate,dt,why){if(P.shield>0)return;if(why!=='gas')sfx('sizzle');if(why==='acid'&&Math.random()<.35)fog.push({x:P.x+rnd(-.2,.2),y:P.y,vx:rnd(-.2,.2),vy:-rnd(.6,1.2),life:.6,max:.6,r:.1,c:'230,210,90'});if(P.armor>0){boostHit();P.armor=Math.max(0,P.armor-rate*dt);if(Math.random()<.2)burst(P.x,P.y,1,why==='fire'?'#ff9a3a':why==='acid'?'#f0e070':'#c8d070',2);if(P.armor<=0)txt(P.x,P.y-1,'ARMOR GONE','#ff5a4a',18)}else hurtPlayer(1)}

