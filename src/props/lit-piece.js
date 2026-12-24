// a standing piece drawn through its own small canvas (nests, the wrapped dead): lit like a wall face, with a rim light.
// p: tx,ty base point from (ox,oy) in tiles; bx: local pixel box [x0,y0,x1,y1] round the base; d: the drawing
function litPiece(p,ox,oy){const u=Math.max(1,Math.round(TS/16)),bx=X(ox+p.tx),by=Y(oy+p.ty),x0=Math.round(bx)+(p.bx[0]-1)*u,y0=Math.round(by)+(p.bx[1]-1)*u,wc=(p.bx[2]-p.bx[0]+2)*u,hc=(p.bx[3]-p.bx[1]+2)*u;
  if(x0>VW+TS||y0>VH+TS||x0+wc<-TS||y0+hc<-TS)return;
  if(!p.cv){p.cv=document.createElement('canvas');p.cx=p.cv.getContext('2d')}const w=Math.ceil(wc*dpr),h=Math.ceil(hc*dpr);if(p.cv.width!==w||p.cv.height!==h){p.cv.width=w;p.cv.height=h}
  const g=p.cx;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.setTransform(dpr,0,0,dpr,-x0*dpr,-y0*dpr);g.imageSmoothingEnabled=false;
  const ax=Math.round(bx),ay=Math.round(by),art=(c2,Rf)=>{if(p.img){c2.drawImage(p.img,ax+p.imgO[0]*u,ay+p.imgO[1]*u,p.img.width*u,p.img.height*u);if(p.live)p.live(Rf)}else p.d(Rf)},R=(a,b,ww,hh,c)=>{g.fillStyle=c;g.fillRect(ax+Math.round(a*u),ay+Math.round(b*u),Math.max(1,Math.round(ww*u)),Math.max(1,Math.round(hh*u)))};art(g,R);
  // light it like a wall face: blue until a flame warms it, darkness and flame-warmth sampled across the piece and up its height
  const wx=ox+p.tx,wy=oy+p.ty,hw=(p.bx[2]-p.bx[0])/32,seen=faceSeen(wx,Math.floor(wy));
  g.globalCompositeOperation='source-atop';
  for(let y1=y0+hc;y1>y0+.01;){const ya=Math.max(y0,y1-TS/2),z=Math.max(0,(by-(ya+y1)/2)/TS),L=wallLight(wx-hw,wy,z),M=wallLight(wx,wy,z),Rr=wallLight(wx+hw,wy,z);
    const tn=g.createLinearGradient(x0,0,x0+wc,0),bl=v=>`rgba(60,80,190,${((seen?Math.max(0,1-v[1]*4)*.6:.6)*(p.coldK??1)).toFixed(3)})`;tn.addColorStop(0,bl(L));tn.addColorStop(.5,bl(M));tn.addColorStop(1,bl(Rr));if(!UNLIT){g.fillStyle=tn;g.fillRect(x0,ya,wc,y1-ya)}
    const gr=g.createLinearGradient(x0,0,x0+wc,0),dk=v=>`rgba(0,1,6,${(seen?(1-v[0]):.9).toFixed(3)})`;gr.addColorStop(0,dk(L));gr.addColorStop(.5,dk(M));gr.addColorStop(1,dk(Rr));g.fillStyle=gr;g.fillRect(x0,ya,wc,y1-ya);
    if(seen&&(L[1]>.01||M[1]>.01||Rr[1]>.01)){g.globalCompositeOperation=flameOp();const g2=g.createLinearGradient(x0,0,x0+wc,0),a=v=>flameInk(Math.min(.42,v[1]));g2.addColorStop(0,a(L));g2.addColorStop(.5,a(M));g2.addColorStop(1,a(Rr));g.fillStyle=g2;g.fillRect(x0,ya,wc,y1-ya);
      // only where the piece is: clip the warm light back to its pixels
      g.globalCompositeOperation='source-atop'}
    y1=ya}
  if(p.form&&seen)p.form(g,ax,ay,u,ox,oy);
  {if(!p.mk){p.mk=document.createElement('canvas');p.mkx=p.mk.getContext('2d')}if(p.mk.width!==w||p.mk.height!==h){p.mk.width=w;p.mk.height=h}const m=p.mkx;m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,w,h);m.setTransform(dpr,0,0,dpr,-x0*dpr,-y0*dpr);const sv=g;
    const RM=(a,b,ww,hh,c)=>{m.fillStyle=c;m.fillRect(ax+Math.round(a*u),ay+Math.round(b*u),Math.max(1,Math.round(ww*u)),Math.max(1,Math.round(hh*u)))};m.imageSmoothingEnabled=false;art(m,RM);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.drawImage(p.mk,0,0);g.globalCompositeOperation='source-over'}
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.fillStyle='rgba(0,0,0,.35)';if(!p.noSh)ctx.fillRect(Math.round(bx)+(p.bx[0]+1)*u,Math.round(by)-u,(p.bx[2]-p.bx[0]-2)*u,2*u);ctx.drawImage(p.cv,x0,y0,wc,hc);ctx.restore();{const hk=p.hot&&p.hot();if(hk>0){/* searing: the piece's own silhouette (the mask) glows fire-orange round the spot the flame is hitting, fading out across about a tile and a half */const m=p.mkx,[hx,hy]=p.hotAt(),cx=(X(hx)-x0)*dpr,cy=(Y(hy)-y0)*dpr,rr=TS*SEAR_R*dpr*(1+.08*Math.sin(t*23));m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-in';const hg=m.createRadialGradient(cx,cy,0,cx,cy,rr);hg.addColorStop(0,'#ffb048');hg.addColorStop(.35,'#e05a1c');hg.addColorStop(.7,'rgba(120,30,8,.6)');hg.addColorStop(1,'rgba(60,12,4,0)');m.fillStyle=hg;m.fillRect(0,0,w,h);m.globalCompositeOperation='source-over';ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,hk);ctx.drawImage(p.mk,x0,y0,wc,hc);ctx.restore()}}
  rimLight(wx,wy,.5,x0,y0,wc,hc,()=>{ctx.imageSmoothingEnabled=false;art(ctx,(a,b,ww,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(ax+Math.round(a*u),ay+Math.round(b*u),Math.max(1,Math.round(ww*u)),Math.max(1,Math.round(hh*u)))})},{seen,skip:p.skip&&p.skip()});}
