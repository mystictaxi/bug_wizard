// WALL DEBUG (J, in play; or #walldbg in the address): the collision drawn over the finished frame, to check it against what is drawn.
//   red squares: painted-wall tiles that are solid   orange squares: other solid tiles (trunks, rocks, buildings, fences, deep water)
//   pink lines: banks and drops he can't step across (streams, ledges), purple: one way   green ring: him   pink rings: creatures
//   where he stands (tile x, y) shows in the right panel's corner while it is on (hudCorner), for screenshots (Gage)
//   yellow dots: the wall's smooth edge he is held at (wallPush)   cyan dots: the deep water's edge (deepPush)   cyan lines: a stream's deep channel (strmHold)   faint grid: every tile
// Drawn after the palette pass, through tiltPt, so it sits right on the ground in the tilted view (and flat when tilt is off).
let WALLDBG=/(^|[#&])walldbg\b/.test(location.hash);
function wallDbgDraw(){const G=typeof gard!=='undefined'&&gard;if(!WALLDBG||!G||state!=='play'||STUDIO)return;
  const M=ctx.getTransform(),TP=TILT.act&&TILT.p,ox=TP?TP.px-(M.a*X(P.x)+M.e):0,oy=TP?TP.py-(M.d*Y(P.y)+M.f):0/* the tilt took the frame with the camera leaned ahead (tiltPre): anchored on him, where it put him, or it all came out low (Gage) */,sp=(x,y)=>{const q=tiltPt(M.a*X(x)+M.e+ox,M.d*Y(y)+M.f+oy,0);return[q[0],q[1]]},i0=Math.max(0,Math.floor(camX-VW/TS*.75)),i1=Math.min(W-1,Math.ceil(camX+VW/TS*.75)),j0=Math.max(0,Math.floor(camY-VH/TS*.9)),j1=Math.min(H-1,Math.ceil(camY+VH/TS*.6));
  const quad=(x0,y0,x1,y1)=>{const a=sp(x0,y0),b=sp(x1,y0),c=sp(x1,y1),d=sp(x0,y1);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath()};
  const dt=Math.max(1,Math.round(dpr*2));ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineWidth=Math.max(1,dpr);
  ctx.strokeStyle='rgba(120,140,255,.2)';ctx.beginPath();for(let j=j0;j<=j1+1;j++){const a=sp(i0,j),b=sp(i1+1,j);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}for(let i=i0;i<=i1+1;i++){const a=sp(i,j0),b=sp(i,j1+1);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}ctx.stroke();/* the grid */
  const ed=typeof pmF==='function'&&G.edgeF,dp=typeof deepAt==='function'&&G.deepF,st=1/8;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;
    if(solid[k]){const wl=G.creep&&G.creep[k];quad(i+.06,j+.06,i+.94,j+.94);ctx.fillStyle=wl?'rgba(232,48,48,.28)':'rgba(240,144,48,.22)';ctx.fill();ctx.strokeStyle=wl?'#e83030':'#f09030';ctx.stroke()}
    /* the smooth edges: a dot wherever the field crosses its line, sampled every 2 art px */
    for(let q=0;q<8;q++)for(let p=0;p<8;p++){const wx=i+(p+.5)*st,wy=j+(q+.5)*st;
      if(ed){const a=pmF(wx,wy)-PM_WE;if(a*(pmF(wx+st,wy)-PM_WE)<=0||a*(pmF(wx,wy+st)-PM_WE)<=0){const s=sp(wx,wy);ctx.fillStyle='#f8d040';ctx.fillRect(Math.round(s[0]-dt/2),Math.round(s[1]-dt/2),dt,dt)}}
      if(dp){const a=deepAt(wx,wy)-PMWD.wade;if(a*(deepAt(wx+st,wy)-PMWD.wade)<=0||a*(deepAt(wx,wy+st)-PMWD.wade)<=0){const s=sp(wx,wy);ctx.fillStyle='#40e0f0';ctx.fillRect(Math.round(s[0]-dt/2),Math.round(s[1]-dt/2),dt,dt)}}}}
  /* where he stands, for screenshots (Gage): tile x, y top left, the key along the bottom */
  /* the banks and drops between tiles (streams, ledges, plateaus): a pink line where he can't step across, purple where it is one way (a drop) */
  if(typeof canStep==='function'&&(typeof LDG!=='undefined'&&LDG||typeof lvl!=='undefined'&&lvl)){ctx.lineWidth=Math.max(1,dpr*2);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;
    for(const[di,dj]of[[1,0],[0,1]]){if(i+di>=W||j+dj>=H)continue;const n=k+di+dj*W,f=canStep(k,n),b=canStep(n,k);if(f&&b)continue;const a=sp(i+di,j+dj),c=sp(i+1,j+1);ctx.strokeStyle=!f&&!b?'#f040c0':'#9050f0';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(c[0],c[1]);ctx.stroke()}}}
  /* a stream's deep channel (strmHold): cyan lines either side of its middle, where he is held */
  if(G.streams)for(const S of G.streams){const pt=S.pt;if(!pt||!S.dh)continue;for(const sd of[-1,1]){ctx.strokeStyle='#40e0f0';ctx.lineWidth=Math.max(1,dpr*2);ctx.beginPath();let on=0;
    for(let j=0;j<S.NP;j++){const a=pt[Math.max(0,j-1)],b=pt[Math.min(S.NP-1,j+1)],tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1,h=S.dh[j]+.12,x=pt[j][0]-ty/tl*h*sd,y=pt[j][1]+tx/tl*h*sd;
      if(S.dh[j]<=0||x<i0-1||x>i1+2||y<j0-1||y>j1+2){on=0;continue}const q=sp(x,y);on?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);on=1}ctx.stroke()}}
  /* bodies: his (green) and each creature's (pink), the circle the walls and the water push */
  const ring=(x,y,r,c)=>{ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,dpr*2);ctx.beginPath();for(let q=0;q<=24;q++){const a=q/24*6.283,s=sp(x+Math.cos(a)*r,y+Math.sin(a)*r);q?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1])}ctx.stroke()};
  ring(P.x,P.y,PBODY,'#40f070');
  for(const L of[typeof mites!=='undefined'&&mites,typeof beetles!=='undefined'&&beetles,typeof foes!=='undefined'&&foes,typeof ghouls!=='undefined'&&ghouls,typeof protos!=='undefined'&&protos,typeof cents!=='undefined'&&cents])if(L)for(const e of L){if(!e||e.dead)continue;if(e.segs){const r=(typeof SEGR!=='undefined'?SEGR:.4)*(e.sz||1)*.92/* as pushCent */;for(const g of e.segs)if(g&&!g.hidden&&g.x!=null&&Math.abs(g.x-camX)<VW/TS&&Math.abs(g.y-camY)<VH/TS)ring(g.x,g.y,r,'#f07090');continue}/* a centipede: every segment */if(e.x==null||Math.abs(e.x-camX)>VW/TS||Math.abs(e.y-camY)>VH/TS)continue;ring(e.x,e.y,e.r||.35,'#f07090')}
  ctx.restore()}
addEventListener('keydown',e=>{if(state!=='play'||STUDIO||(e.target&&e.target.closest&&e.target.closest('input,select,textarea')))return;if(e.key.toLowerCase()==='j'&&!e.ctrlKey&&!e.metaKey){WALLDBG=!WALLDBG;e.stopImmediatePropagation();e.preventDefault()}},true);
