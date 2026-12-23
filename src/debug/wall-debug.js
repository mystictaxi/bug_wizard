// WALL DEBUG (J, in play; or #walldbg in the address): the collision drawn over the finished frame, to check it against what is drawn.
//   red squares: painted-wall tiles that are solid   orange squares: other solid tiles (trunks, rocks, buildings, fences, deep water)
//   yellow dots: the wall's smooth edge he is held at (wallPush)   cyan dots: the deep water's edge (deepPush)   faint grid: every tile
// Drawn after the palette pass, through tiltPt, so it sits right on the ground in the tilted view (and flat when tilt is off).
let WALLDBG=/(^|[#&])walldbg\b/.test(location.hash);
function wallDbgDraw(){const G=typeof gard!=='undefined'&&gard;if(!WALLDBG||!G||state!=='play'||STUDIO)return;
  const sp=(x,y)=>{const q=tiltPt(X(x)*dpr,Y(y)*dpr,0);return[q[0],q[1]]},i0=Math.max(0,Math.floor(camX-VW/TS*.75)),i1=Math.min(W-1,Math.ceil(camX+VW/TS*.75)),j0=Math.max(0,Math.floor(camY-VH/TS*.9)),j1=Math.min(H-1,Math.ceil(camY+VH/TS*.6));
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
  ctx.font=Math.max(6,Math.round(12*dpr))+'px ui-monospace,Menlo,Consolas,monospace';ctx.fillStyle='#f8d040';ctx.fillText('WALL DEBUG (J)  red: wall tiles solid  orange: other solid  yellow: wall edge he stops at  cyan: deep water edge',8*dpr,(VH-12)*dpr);
  ctx.restore()}
addEventListener('keydown',e=>{if(state!=='play'||STUDIO||(e.target&&e.target.closest&&e.target.closest('input,select,textarea')))return;if(e.key.toLowerCase()==='j'&&!e.ctrlKey&&!e.metaKey){WALLDBG=!WALLDBG;e.stopImmediatePropagation();e.preventDefault()}},true);
