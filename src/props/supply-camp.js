// supply camp: the crates, fuel and spare plate you hauled in to clear the castle, and your sleeping bag. Pixel art on the furniture grid (16 px a tile).
// Standing pieces are drawn with the walls, row by row, and lit like them (same light sources, measured up the piece, warm from flames); pieces in front of you are drawn again over you
// the supply cart is iron (it can't catch light): dull, nicked plate with a cold sheen, the level's iron (armor plates, hinges)
const CARTC={TOP:'#383b46',TOPL:'#6e7488',FR:'#424656',FRD:'#25272e',SEAM:'#1c1d22',BR:'#5a5f70',IRON:'#2a2c34',IRONL:'#8a90a6',RIV:'#7e84a0',RUST:'#5a3a28'};
const SUPC={TOP:'#5a4430',TOPL:'#6e543a',FR:'#47331f',FRD:'#2e2016',SEAM:'#24180f',BR:'#5c4329',IRON:'#3e4256',IRONL:'#7e84a0'};
// loot crate (supply drops, the centipede's whip): an iron-strapped chest standing on the floor, old grey wood (the whip's is stained red), footprint 24x7, 7 high.
// No glow and no light of its own: lit like the furniture (the floor's light layer, cold cast, a soft rimLight), a contact shadow, grime rising from the floor; only a dull glint off the hasp now and then
function drawLootCrate(c){const u=Math.max(1,Math.round(TS/16)),ax=Math.round(X(c.x)),ay=Math.round(Y(c.y)+4*u),wh=c.kind==='whip',
    C=wh?{TOP:'#4c3029',TOPL:'#5a3a32',FR:'#231614',FRP:'#2c1c19',FRD:'#130b0a',SEAM:'#190e0c'}:{TOP:'#54473a',TOPL:'#645646',FR:'#241c15',FRP:'#2e251c',FRD:'#130f0b',SEAM:'#1c160f'},
    IR='#20222c',IRL='#4a4e60',
    R=(a,b,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(ax+a*u,ay+b*u,w*u,h*u)},
    art=R=>{// lid: three boards running across, worn front edge, iron straps over it
      R(-12,-14,24,7,C.TOP);R(-11,-12,22,1,C.SEAM);R(-11,-10,22,1,C.SEAM);R(-12,-14,1,7,C.FRD);R(11,-14,1,7,C.FRD);R(-11,-8,22,1,C.TOPL);if((c.x*7|0)&1)R(3,-11,4,1,C.SEAM);
      // front: in shade, the lid's lip over the body, corner posts, grime from the floor
      R(-12,-7,24,7,C.FR);R(-12,-7,24,1,C.FRD);R(-11,-5,22,1,C.SEAM);R(-11,-3,22,1,C.SEAM);R(-12,-7,2,7,C.FRP);R(10,-7,2,7,C.FRP);R(-12,-7,1,7,C.FRD);R(11,-7,1,7,C.FRD);
      for(const bx of[-8,7]){R(bx,-14,1,7,IR);R(bx,-14,1,1,IRL);R(bx,-7,1,7,IR)}R(-1,-8,2,4,IR);R(-1,-8,2,1,IRL);R(-1,-5,1,1,'#0c0a08');
      R(-12,-3,24,3,'rgba(0,0,0,.28)');R(-12,-1,24,1,C.FRD)};
  ctx.save();ctx.imageSmoothingEnabled=false;R(-13,-1,26,2,'rgba(0,0,0,.42)');R(-12,1,24,1,'rgba(0,0,0,.22)');art(R);
  const seen=faceSeen(c.x,Math.floor(c.y));ctx.restore();// drawn with the floor, so the floor's light layer darkens and warms it like the furniture
  rimLight(c.x,c.y+.33,.3,ax-14*u,ay-16*u,28*u,18*u,()=>art((a,b,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(ax+a*u,ay+b*u,w*u,h*u)}),{seen,cold:.35,rk:.3});
  if(seen&&(c.age*.7+c.x)%3<.12&&lightLv(c.x,c.y)>.15)R(0,-8,1,1,'rgba(200,205,220,.5)')}
function supCrate(R,a,w,h,d,z,open){const C=SUPC,b=-z,ft=b-h,tt=ft-d;
  if(open){R(a,tt,w,d,C.FRD);R(a+1,tt+1,w-2,d-1,'#150e09');R(a,tt,w,1,C.TOPL);R(a,tt,1,d,C.FR);R(a+w-1,tt,1,d,C.FR)}
  else{R(a,tt,w,d,C.TOP);for(let q=tt+2;q<ft;q+=2)R(a+1,q,w-2,1,'rgba(0,0,0,.22)');R(a,tt,w,1,C.TOPL);R(a,tt,1,d,C.FRD);R(a+w-1,tt,1,d,C.FRD)}
  R(a,ft,w,h,C.FR);for(let q=ft+3;q<b-1;q+=3)R(a+1,q,w-2,1,C.SEAM);
  for(let q=0;q<w-4;q++){const yy=b-2-Math.round(q*(h-4)/(w-5));R(a+2+q,yy,1,2,C.BR)}
  R(a,ft,w,1,C.BR);R(a,b-1,w,1,C.FRD);R(a,ft,1,h,C.FRD);R(a+w-1,ft,1,h,C.FRD);R(a+1,ft+1,1,h-2,C.BR);R(a+w-2,ft+1,1,h-2,'#3a2a1a');
  R(a+1,ft+1,1,1,C.IRONL);R(a+w-2,ft+1,1,1,C.IRONL);R(a+1,b-2,1,1,C.IRON);R(a+w-2,b-2,1,1,C.IRON)}
function supTank(R,a){const h=13,I=SUPC.IRON;R(a,-h,6,h,'#8a5636');R(a,-h,1,h,'#5a3420');R(a+5,-h,1,h,'#5a3420');R(a+2,-h+1,1,h-2,'#c07a4a');// its round top is a circle, as deep as it is wide
  R(a+1,-h-6,4,1,'#8a5636');R(a,-h-5,6,4,'#8a5636');R(a+1,-h-1,4,1,'#8a5636');R(a+1,-h-5,2,1,'#c07a4a');R(a+1,-h-1,4,1,'#5a3420');
  R(a,-h+3,6,1,'#7a6438');R(a,-4,6,1,'#7a6438');R(a+2,-h-5,2,2,I);R(a+1,-h-5,4,1,SUPC.IRONL);R(a,-1,6,1,'#3a2214')}
function supSack(R,a,w,h,c,cd){pxOval(R,a,-h,w,h,c);R(a+1,-2,w-2,2,cd);R(a+Math.floor(w/2)-1,-h-2,2,3,cd);R(a+Math.floor(w/2)-2,-h-3,4,1,'#8a7350')}
piece('supply_camp',{kind:'prop',label:'Supply camp (crates, tanks, sacks)',studio:[],nostudio:'the camp is off with the cart (SUPOFF, NOCART)',drawnBy:'supDrawPiece (src/props/supply-camp.js), SUPP round the station SX,SY'});
const SUPP=[// tx,ty: base point from the station centre (tiles); bx: local pixel box [x0,y0,x1,y1] around the base; d: the drawing
  {tx:-1.2,ty:-1.4,bx:[-8,-28,8,2],d:R=>{supCrate(R,-7,14,12,7,0);supCrate(R,-5,10,8,5,14)}},
  {tx:-.1,ty:-1.6,bx:[-8,-30,7,2],lamp:1,d:R=>{supCrate(R,-7,13,10,6,0);const I=SUPC.IRON;R(-3,-25,6,1,I);R(-3,-24,1,7,I);R(2,-24,1,7,I);R(-2,-24,4,7,'#2a1c12');R(-3,-17,6,1,I);R(-2,-26,4,1,SUPC.IRONL);R(-1,-28,2,2,I)}},
  {tx:.85,ty:-1.45,bx:[-4,-17,4,2],d:R=>supTank(R,-3)},
  {tx:1.25,ty:-1.25,bx:[-4,-17,4,2],d:R=>supTank(R,-3)},
  {tx:-1.5,ty:.15,bx:[-9,-22,7,2],d:R=>{const C=SUPC;R(-8,-10,2,10,C.FR);R(-8,-10,2,1,C.TOPL);R(-8,-1,2,1,C.FRD);supCrate(R,-6,12,8,6,0,true);
    for(const[px,hh]of[[-4,5],[-1,8],[2,4]]){const top=-9-hh;R(px,top,3,hh+1,'#7a7f86');R(px,top,3,1,'#c8ccd4');R(px+2,top+1,1,hh,'#4e5258');R(px,top+2,3,1,'#9a9fa6')}
    R(-5,-9,10,1,'#150e09');R(-6,-8,12,1,C.BR)}},
  {tx:1.45,ty:-.3,bx:[-6,-12,7,2],d:R=>{supSack(R,-5,8,8,'#6a5a40','#4a3e2c');supSack(R,0,6,6,'#5e5038','#40352a')}}];
const SUPLAMP=[-.1,-1.6-1.35];
function supDrawPiece(p,ox,oy){ox=ox??SX;oy=oy??SY;const u=Math.max(1,Math.round(TS/16)),bx=X(ox+p.tx),by=Y(oy+p.ty),x0=Math.round(bx)+(p.bx[0]-1)*u,y0=Math.round(by)+(p.bx[1]-1)*u,wc=(p.bx[2]-p.bx[0]+2)*u,hc=(p.bx[3]-p.bx[1]+2)*u;
  if(x0>VW+TS||y0>VH+TS||x0+wc<-TS||y0+hc<-TS)return;
  if(!p.cv){p.cv=document.createElement('canvas');p.cx=p.cv.getContext('2d')}const w=Math.ceil(wc*dpr),h=Math.ceil(hc*dpr);if(p.cv.width!==w||p.cv.height!==h){p.cv.width=w;p.cv.height=h}
  const g=p.cx;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.setTransform(dpr,0,0,dpr,-x0*dpr,-y0*dpr);g.imageSmoothingEnabled=false;
  const ax=Math.round(bx),ay=Math.round(by),art=(c2,Rf)=>{if(p.img){c2.drawImage(p.img,ax+p.imgO[0]*u,ay+p.imgO[1]*u,p.img.width*u,p.img.height*u);if(p.live)p.live(Rf)}else p.d(Rf)},R=(a,b,ww,hh,c)=>{g.fillStyle=c;g.fillRect(ax+Math.round(a*u),ay+Math.round(b*u),Math.max(1,Math.round(ww*u)),Math.max(1,Math.round(hh*u)))};art(g,R);
  // light it like a wall face: blue until a flame warms it, darkness and flame-warmth sampled across the piece and up its height
  const wx=ox+p.tx,wy=oy+p.ty,hw=(p.bx[2]-p.bx[0])/32,seen=p.prop&&CART&&CART.state==='ok'&&!p.bust||faceSeen(wx,Math.floor(wy));// the cart carries its own lantern: never blacked out by line of sight
  g.globalCompositeOperation='source-atop';
  for(let y1=y0+hc;y1>y0+.01;){const ya=Math.max(y0,y1-TS/2),z=Math.max(0,(by-(ya+y1)/2)/TS),L=wallLight(wx-hw,wy,z),M=wallLight(wx,wy,z),Rr=wallLight(wx+hw,wy,z);
    const tn=g.createLinearGradient(x0,0,x0+wc,0),bl=v=>`rgba(60,80,190,${((seen?Math.max(0,1-v[1]*4)*.6:.6)*(p.coldK??1)).toFixed(3)})`;tn.addColorStop(0,bl(L));tn.addColorStop(.5,bl(M));tn.addColorStop(1,bl(Rr));if(!p.prop&&!UNLIT){g.fillStyle=tn;g.fillRect(x0,ya,wc,y1-ya)}
    const gr=g.createLinearGradient(x0,0,x0+wc,0),dk=v=>`rgba(0,1,6,${(seen?(1-v[0])*DK88:.9).toFixed(3)})`;gr.addColorStop(0,dk(L));gr.addColorStop(.5,dk(M));gr.addColorStop(1,dk(Rr));g.fillStyle=gr;g.fillRect(x0,ya,wc,y1-ya);
    if(seen&&(L[1]>.01||M[1]>.01||Rr[1]>.01)){g.globalCompositeOperation='lighter';const g2=g.createLinearGradient(x0,0,x0+wc,0),a=v=>Math.min(p.prop?.16:.42,v[1]*(p.prop?.5:1)).toFixed(3);g2.addColorStop(0,`rgba(255,150,70,${a(L)})`);g2.addColorStop(.5,`rgba(255,150,70,${a(M)})`);g2.addColorStop(1,`rgba(255,150,70,${a(Rr)})`);g.fillStyle=g2;g.fillRect(x0,ya,wc,y1-ya);
      // only where the piece is: clip the warm light back to its pixels
      g.globalCompositeOperation='source-atop'}
    y1=ya}
  if(p.form&&seen)p.form(g,ax,ay,u,ox,oy);
  {if(!p.mk){p.mk=document.createElement('canvas');p.mkx=p.mk.getContext('2d')}if(p.mk.width!==w||p.mk.height!==h){p.mk.width=w;p.mk.height=h}const m=p.mkx;m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,w,h);m.setTransform(dpr,0,0,dpr,-x0*dpr,-y0*dpr);const sv=g;
    const RM=(a,b,ww,hh,c)=>{m.fillStyle=c;m.fillRect(ax+Math.round(a*u),ay+Math.round(b*u),Math.max(1,Math.round(ww*u)),Math.max(1,Math.round(hh*u)))};m.imageSmoothingEnabled=false;art(m,RM);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.drawImage(p.mk,0,0);g.globalCompositeOperation='source-over'}
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.fillStyle='rgba(0,0,0,.35)';if(!p.noSh)ctx.fillRect(Math.round(bx)+(p.bx[0]+1)*u,Math.round(by)-u,(p.bx[2]-p.bx[0]-2)*u,2*u);ctx.drawImage(p.cv,x0,y0,wc,hc);ctx.restore();{const hk=p.hot&&p.hot();if(hk>0){/* searing: the piece's own silhouette (the mask) glows fire-orange round the spot the flame is hitting, fading out across about a tile and a half */const m=p.mkx,[hx,hy]=p.hotAt(),cx=(X(hx)-x0)*dpr,cy=(Y(hy)-y0)*dpr,rr=TS*SEAR_R*dpr*(1+.08*Math.sin(t*23));m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-in';const hg=m.createRadialGradient(cx,cy,0,cx,cy,rr);hg.addColorStop(0,'#ffb048');hg.addColorStop(.35,'#e05a1c');hg.addColorStop(.7,'rgba(120,30,8,.6)');hg.addColorStop(1,'rgba(60,12,4,0)');m.fillStyle=hg;m.fillRect(0,0,w,h);m.globalCompositeOperation='source-over';ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,hk);ctx.drawImage(p.mk,x0,y0,wc,hc);ctx.restore()}}
  if(!p.noRim)rimLight(wx,wy,.5,x0,y0,wc,hc,()=>{ctx.imageSmoothingEnabled=false;art(ctx,(a,b,ww,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(ax+Math.round(a*u),ay+Math.round(b*u),Math.max(1,Math.round(ww*u)),Math.max(1,Math.round(hh*u)))})},p.prop?{seen,cold:.35,rk:.3}:{seen,skip:p.skip&&p.skip()});ctx.save();
  if(p.lamp&&seen){// the lantern's fire lights itself
    const lo=p.lampAt?[p.lampAt[0],p.lampAt[1]+21]:[0,0],lx=ax+lo[0]*u,ly=ay+lo[1]*u;
    const fl=.75+.25*Math.sin(t*7)+.1*Math.sin(t*23),Rc=(a,b,ww,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(lx+a*u,ly+b*u,ww*u,hh*u)};ctx.globalCompositeOperation='lighter';Rc(-2,-23,4,5,`rgba(255,120,40,${(.45*fl).toFixed(2)})`);Rc(-1,-22,2,3,`rgba(255,190,90,${(.85*fl).toFixed(2)})`);Rc(-1,-21+Math.round(Math.sin(t*13)),1,1,`rgba(255,245,200,${(.9*fl).toFixed(2)})`)}
  ctx.restore()}
function drawSupplyRow(j){drawCartRow(j);if(SUPOFF)return;for(const p of SUPP)if(Math.floor(SY+p.ty)===j){wTarget(SX+p.tx,j);supDrawPiece(p)}}
function nestBar(){const n=nests.filter(m=>NESTB(m)&&m.state==='active').sort((a,b)=>Math.hypot(a.fx-P.x,a.fy-P.y)-Math.hypot(b.fx-P.x,b.fy-P.y))[0];if(!n)return;/* the nest's life (shown wherever you are in the fight), along the bottom of the screen: pink for danger, the bar flashes while it grows back */ctx.save();const bw=Math.round(Math.min(VW*.5,440)),bh=10,bx=Math.round((VW-bw)/2),by=Math.round(VH-34),f=Math.max(0,n.hp/n.max),rg=t-(n.hitT||0)>NEST_EASE&&f<1,sr=t-(n.searT??-9)<.12;if(sr)ctx.translate(Math.round(rnd(-1.5,1.5)),Math.round(rnd(-1,1)));
      ctx.fillStyle='rgba(0,0,4,.75)';ctx.fillRect(bx-2,by-2,bw+4,bh+4);ctx.fillStyle='#3a1020';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=rg&&Math.sin(t*10)>0?'#ff7ab0':'#ff4a7a';ctx.fillRect(bx,by,Math.round(bw*f),bh);if(sr){/* being burned: the bar's end flares fire-bright */const ew=Math.min(Math.round(bw*f),14);ctx.fillStyle=Math.sin(t*40)>0?'#ffd890':'#ff8a3a';ctx.fillRect(bx+Math.round(bw*f)-ew,by,ew,bh);ctx.fillStyle='rgba(255,140,60,.35)';ctx.fillRect(bx-2,by-2,bw+4,1);ctx.fillRect(bx-2,by+bh+1,bw+4,1)}ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(bx,by,Math.round(bw*f),Math.max(1,bh>>2));
      for(const q of[.25,.5,.75]){ctx.fillStyle='rgba(0,0,4,.8)';ctx.fillRect(bx+Math.round(bw*q),by,1,bh)}ctx.font='bold 11px system-ui,sans-serif';ctx.textAlign='center';ctx.fillStyle='#ff9ac0';ctx.fillText(rg?'':'NEST',VW/2,by-5);if(rg){/* it is growing back: say so, loud */const a=.6+.4*Math.abs(Math.sin(t*5));ctx.font='bold 13px system-ui,sans-serif';ctx.fillStyle=`rgba(255,122,176,${a.toFixed(2)})`;ctx.fillText('THE NEST IS REGENERATING ▲',VW/2,by-6)}ctx.restore()}
function drawSupplyFront(){drawCartFront();drawNestFront();if(SUPOFF)return;for(const p of SUPP){const wy=SY+p.ty;if(wy>P.y&&wy-P.y<2.2&&Math.abs(SX+p.tx-P.x)<1.4)supDrawPiece(p)}}
// the sleeping bag lies flat on the floor, so it is drawn with the floor and lit by the floor's light
function drawSupplyFloor(){if(SUPOFF)return;const u=Math.max(1,Math.round(TS/16)),ax=Math.round(X(SX+.35)),ay=Math.round(Y(SY+1.05)),bf=Math.max(0,1-warmAt(SX+.35,SY+1.05)*1.2)*.6,R=(a,b,w,h,c)=>{if(c[0]==='#'){const n=parseInt(c.slice(1),16),m=(v,t)=>Math.round(v+(t-v)*bf);c=`rgb(${m(n>>16,40)},${m((n>>8)&255,50)},${m(n&255,120)})`}ctx.fillStyle=c;ctx.fillRect(ax+a*u,ay+b*u,w*u,h*u)};
  const SH='#46303a',SL='#5c4250',SD='#2a1c24',LN='#8a7a5a',LNL='#a8966c';
  R(-16,-5,34,13,'rgba(0,0,0,.3)');// shadow
  R(-16,-7,31,13,SH);R(-17,-6,1,11,SH);R(15,-6,1,11,SH);R(-16,-7,31,1,SL);R(-16,5,31,1,SD);R(-17,4,1,1,SD);R(-17,-6,1,1,SD);
  for(const q of[-12,-7,-2,3])R(q,-6,1,11,SD);// quilting
  R(-16,-1,22,1,'rgba(0,0,0,.18)');R(-16,-6,22,1,'rgba(255,255,255,.05)');
  // head end: the flap turned back to show the lining, a rolled cloak for a pillow
  R(7,-7,8,13,LN);R(7,-7,8,1,LNL);R(7,-7,1,13,'#6a5c44');R(15,-6,1,11,LN);R(6,-7,1,13,SD);R(6,-6,1,11,SL);
  R(10,-6,5,11,'#3a3444');R(10,-6,5,1,'#4e4858');R(15,-5,1,9,'#3a3444');R(11,-3,3,1,'#2a2634');R(11,1,3,1,'#2a2634')}
