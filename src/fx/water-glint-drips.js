function drawWaterGlint(i0,i1,j0,j1){if(!water||!WATERF||!WATERF.warm)return;const u=Math.max(1,Math.round(TS/16)),fi=[0,1,2,1][Math.floor(t*4)%4],fire2=jets.length>0,fl=.8+.2*Math.sin(t*23)+Math.random()*.08,R=fire2?7:5.5;ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation='lighter';
  for(const P of wpools){if(!P.dk||P.x>i1||P.y>j1||P.x+P.w<i0||P.y+P.h<j0)continue;const px=X(P.x),py=Y(P.y),pw=P.w*TS,ph=P.h*TS;ctx.globalAlpha=.12;ctx.drawImage(P.cl[fi],px,py,pw,ph);
    const nx=clamp(LX,P.x,P.x+P.w),ny=clamp(LY,P.y,P.y+P.h);if(Math.hypot(nx-LX,ny-LY)>R)continue;
    if(!wtmp){wtmp=document.createElement('canvas')}if(wtmp.width<P.w*16||wtmp.height<P.h*16){wtmp.width=Math.max(wtmp.width,P.w*16);wtmp.height=Math.max(wtmp.height,P.h*16)}const g=wtmp.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,wtmp.width,wtmp.height);g.drawImage(P.wm[fi],0,0);
    g.globalCompositeOperation='destination-in';const cx=(LX-P.x)*16,cy=(LY-P.y)*16,gr=g.createRadialGradient(cx,cy,0,cx,cy,R*16),a0=Math.min(.75,.6*fl*(fire2?1.25:1));gr.addColorStop(0,`rgba(0,0,0,${a0.toFixed(2)})`);gr.addColorStop(.5,`rgba(0,0,0,${(a0*.35).toFixed(2)})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,P.w*16,P.h*16);g.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;ctx.drawImage(wtmp,0,0,P.w*16,P.h*16,px,py,pw,ph)}
  ctx.globalAlpha=1;
  for(const d of dripSpots){if(d.wet||d.x<i0||d.x>i1+1||d.y<j0||d.y>j1+1)continue;const dd=Math.hypot(d.x-LX,d.y-LY),a=Math.max(0,1-dd/5)*fl;if(a<.05)continue;ctx.fillStyle=`rgba(255,190,120,${(a*.55).toFixed(2)})`;ctx.fillRect(Math.round(X(d.x)-TS*.12),Math.round(Y(d.y)-TS*.06),u*2,u);ctx.fillRect(Math.round(X(d.x)+TS*.1),Math.round(Y(d.y)+TS*.04),u,u)}
  if(fire2)for(const jt of jets){const k=fidx(jt.x,jt.y+.6);if(k<0||!water[k])continue;const x=Math.round(X(jt.x)/u)*u,y=Math.round((Y(jt.y)+TS*.55)/u)*u;ctx.fillStyle=`rgba(255,${130+Math.random()*80|0},50,${(.35+Math.random()*.3).toFixed(2)})`;ctx.fillRect(x-u,y,u*2+(Math.random()<.5?u:0),u)}
  ctx.globalCompositeOperation='source-over';
  // ripples: pixel rings
  for(const r of ripples){const k=r.t/r.d,rr=(.15+k*.85)*TS*.9,al=(1-k)*.85;if(al<.05)continue;const cx=X(r.x),cy=Y(r.y),n=Math.max(10,Math.round(rr/u*1.4));ctx.fillStyle=`rgba(245,252,255,${al.toFixed(2)})`;
    for(let q=0;q<n;q++){const a=q/n*6.283,px=Math.round((cx+Math.cos(a)*rr)/u)*u,py=Math.round((cy+Math.sin(a)*rr*.55)/u)*u,wk=fidx(r.x+Math.cos(a)*rr/TS,r.y+Math.sin(a)*rr*.55/TS);if(wk>=0&&water[wk])ctx.fillRect(px,py,u*2,u)}}
  ctx.restore()}
function dripSnd(v,wet){if(!AC||muted||v<.002)return;try{const f=rnd(520,820)*(wet?.75:1);tone(f,.035,'sine',v,f*1.35);noise(.012,3000,'highpass',v*.25);tone(f*.95,.03,'sine',v*.2,f*1.25,.21)}catch(e){}}
function drawDamp(vis){// dark wet patches under the drip spots, a falling bead, a little crown splash
  const u=Math.max(1,Math.round(TS/16));for(const d of dripSpots){if(d.wet||!vis(d.x,d.y,1))continue;ctx.fillStyle='rgba(6,10,30,.45)';ctx.beginPath();ctx.ellipse(X(d.x),Y(d.y),TS*.3,TS*.3*TOP_DEPTH,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(4,6,20,.4)';ctx.beginPath();ctx.ellipse(X(d.x)+TS*.08,Y(d.y)+TS*.02,TS*.2,TS*.1,0,0,6.283);ctx.fill()}
  for(const f of fallers){if(f.garg||!vis(f.x,f.y,4))continue;const x=Math.round(X(f.x)/u)*u,y=Math.round((Y(f.y)-f.z*TS)/u)*u;ctx.fillStyle='rgba(170,215,255,.85)';ctx.fillRect(x,y,u,u*(f.vz<-8?3:2))}
  for(const sp of splashes){if(!vis(sp.x,sp.y,1))continue;const k=sp.t/.5,cx=X(sp.x),cy=Y(sp.y),al=(1-k)*.8;ctx.fillStyle=`rgba(180,220,255,${al.toFixed(2)})`;
    for(let q=0;q<6;q++){const a=q/6*6.283,r=(.1+k*.35)*TS;ctx.fillRect(Math.round((cx+Math.cos(a)*r)/u)*u,Math.round((cy+Math.sin(a)*r*.5-Math.sin(k*Math.PI)*TS*.15)/u)*u,u,u)}}}
function drawSpray(vis){const u=Math.max(1,Math.round(TS/16));// a gargoyle's drops fall in front of the wall it hangs on: drawn after the walls
  for(const f of fallers){if(!f.garg||!vis(f.x,f.y,4))continue;const x=Math.round(X(f.x)/u)*u,y=Math.round((Y(f.y)-f.z*TS)/u)*u;ctx.fillStyle='rgba(170,215,255,.85)';ctx.fillRect(x,y,u,u*(f.vz<-8?3:2))}
  if(!drips.length)return;for(const d of drips){if(!vis(d.x,d.y,2))continue;const x=Math.round(X(d.x)/u)*u,y=Math.round((Y(d.y)-d.z*TS)/u)*u;ctx.fillStyle=d.vz>0?'#eafaff':'#9fdcff';ctx.fillRect(x,y,u*2,u*(d.vz<-2?3:2))}}
