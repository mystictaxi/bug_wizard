function gateGap(d){const hw=d.w/2,mxT=d.x+hw+2/16,wT=d.x+d.w-1-mxT,th=.72+.5*(d.open||0);return[mxT,wT*(1-Math.cos(th)),th,wT]}
function drawGreatDoors(d,x0,x1,yb,oy,OH,ah,e,dk){const u=e,hw=(x1-x0)/2,cxs=(x0+x1)/2,hs=d.x*131+d.y*17,rn=q=>(((hs+q*7919)*2654435761)>>>0)%1000/1000,
    R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))},
    arch=(a0,a1,top,ah2)=>{const c=(a0+a1)/2,h2=(a1-a0)/2;ctx.beginPath();ctx.moveTo(a0,yb);ctx.lineTo(a0,top+ah2);for(let q=0;q<=24;q++){const f=-1+q/12;ctx.lineTo(c+f*h2,top+ah2*(1-Math.sqrt(Math.max(0,1-f*f))))}ctx.lineTo(a1,yb);ctx.closePath()};
  R(x0,oy,x1-x0,OH,'#0b0e26');
  // the portal: two stepped orders of stone, each set further back and deeper in shadow, following the arch
  const st=u*4,OC=['#171b40','#11143a','#0c0f30'];for(let o=1;o<=3;o++){const a0=x0+st*o,a1=x1-st*o,tp=oy+st*o,ah2=ah*(1-o*st/hw);ctx.save();arch(a0,a1,tp,ah2);ctx.fillStyle=OC[o-1];ctx.fill();ctx.clip();ctx.fillStyle='#262d68';ctx.fillRect(Math.round(a0),oy,u,OH);ctx.fillStyle='#07091c';ctx.fillRect(Math.round(a1-u),oy,u,OH);ctx.strokeStyle='#232a62';ctx.lineWidth=u;arch(a0+u/2,a1-u/2,tp+u/2,ah2);ctx.stroke();ctx.restore()}
  const ix0=x0+st*4,ix1=x1-st*4,iy=oy+st*4,iah=ah*(1-4*st/hw),[mxT,gT,th]=gateGap(d),mx=Math.round(cxs+2*u),lw=ix1-mx,cs=Math.cos(th),sn=Math.sin(th),fx=ix1-lw*cs,lift=lw*sn;
  ctx.save();arch(ix0,ix1,iy,iah);ctx.clip();R(ix0,iy,ix1-ix0,yb-iy,'#010207');
  // through the opening: the hall floor running back into the dark (depth shows as height), moonlight falling in a wedge through the gap
  {R(mx,iy,ix1-mx,yb-iy,'#000002');const D=lift+TS*1.2,g=ctx.createLinearGradient(0,yb-D,0,yb);g.addColorStop(0,'rgba(14,18,48,0)');g.addColorStop(1,'rgba(20,26,66,1)');ctx.fillStyle=g;ctx.fillRect(mx,yb-D,ix1-mx,D);
   for(let q=1;q<6;q++){const jy=Math.round(yb-q*q*u*1.2);if(jy<yb-D)break;R(mx,jy,ix1-mx,u,`rgba(0,0,6,${(.55-q*.07).toFixed(3)})`)}/* flagstone joints closing up with distance */
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.beginPath();ctx.moveTo(mx,yb);ctx.lineTo(fx,yb);ctx.lineTo(fx+(fx-mx)*.6,yb-D);ctx.lineTo(mx-(fx-mx)*.2,yb-D);ctx.closePath();const m=ctx.createLinearGradient(0,yb-D,0,yb);m.addColorStop(0,'rgba(50,70,160,0)');m.addColorStop(1,'rgba(60,85,180,.32)');ctx.fillStyle=m;ctx.fill();ctx.restore()}
  const PL=['#2e2117','#33251a','#2a1e15','#30231a','#281c14'];
  const leaf=(a0,a1,hinge,sh)=>{// planks, grain, splits, a rotten foot, iron straps from the hinge side, nails, rust
    let x=a0,q=0;while(x<a1){const w=Math.min(a1-x,u*(5+Math.floor(rn(q+sh)*3)));R(x,iy,w,yb-iy,PL[(q+sh)%5]);R(x,iy,u,yb-iy,'#43301f');R(x+w-u,iy,u,yb-iy,'#140d08');R(x+w-u*2,iy,u,yb-iy,'rgba(0,0,0,.18)');
      for(let g=0;g<3;g++){const gx=x+u+Math.floor(rn(q*7+g+sh)*Math.max(1,w/u-2))*u;R(gx,iy+rn(q*5+g)*OH*.6,u,OH*(.15+rn(q*3+g)*.3),'#22180f')}
      if(rn(q+40+sh)<.35){const sy=iy+rn(q+50)*OH*.5;R(x+w*.5,sy,u,OH*(.2+rn(q+60)*.25),'#0e0905')}/* a split */
      q++;x+=w}
    const ft=yb-u*7;for(let px=a0;px<a1;px+=u){const hh=u*(3+Math.floor(rn(px/u+sh)*4));R(px,yb-hh,u,hh,'#1a120c');if(rn(px/u+90+sh)<.35)R(px,yb-hh+u*Math.floor(rn(px/u+95)*2),u,u,'#1f3a3c')}/* rot and moss at the foot */
    for(const f of[.12,.34,.6,.84]){const by=Math.round(iy+(yb-iy)*f),len=(a1-a0)*.86,sx=hinge<0?a0:a1-len;
      for(let r=0;r<6;r++){const rx=sx+rn(f*50+r+sh)*len;R(rx,by+u*3,u,u*(2+Math.floor(rn(f*70+r)*6)),'rgba(92,42,22,.3)')}
      R(sx,by+u*4,len,u*2,'rgba(0,0,4,.5)');R(sx,by,len,u*4,'#1b1d27');R(sx,by,len,u,'#3a4054');R(sx,by+u*3,len,u,'#0c0d12');
      const ex=hinge<0?sx+len:sx;R(ex-(hinge<0?0:u*2),by-u*2,u*2,u*7,'#191b24');R(ex+(hinge<0?u*2:-u*4),by-u*3,u*2,u*2,'#191b24');R(ex+(hinge<0?u*2:-u*4),by+u*4,u*2,u*2,'#191b24');/* the scroll at the strap's end */
      for(let px=sx+u*2;px<sx+len-u*2;px+=u*6){R(px,by+u,u*2,u*2,'#2a2e3c');R(px,by+u,u,u,'#5a6078');R(px+u,by+u*2,u,u,'#08090d')}}
    for(let py=iy+u*6;py<yb-u*8;py+=u*9){const nx=hinge<0?a1-u*4:a0+u*2;R(nx,py,u*2,u*2,'#2a2e3c');R(nx,py,u,u,'#4e5468');R(nx+u,py+u*2,u,u,'rgba(0,0,4,.5)')}/* nails down the meeting stile */};
  leaf(ix0,mx,-1,0);
  // the east leaf, swung in on its hinge: the closed leaf drawn through the swing (x narrows by cos, the far edge climbs by sin), so its foot slants up off the floor
  // toward the free edge and the planks and straps follow; turned from the doorway it sits deeper in shadow; its oak edge shows its thickness at the free side
  ctx.save();ctx.transform(cs,sn,0,1,ix1*(1-cs),-ix1*sn);leaf(mx,ix1,1,3);R(mx,iy,ix1-mx,yb-iy,'rgba(0,0,6,.38)');ctx.restore();
  {ctx.fillStyle='rgba(0,0,6,.55)';ctx.beginPath();ctx.moveTo(fx,yb-lift);ctx.lineTo(ix1,yb);ctx.lineTo(ix1,yb+u);ctx.lineTo(fx-u*3,yb-lift+u*2);ctx.closePath();ctx.fill()}/* its shadow at the foot */
  {const tw=Math.max(u*2,Math.round(u*3*sn));R(fx-tw,iy,tw,yb-lift-iy,'#4a3828');R(fx-tw,iy,u,yb-lift-iy,'#5e4a38');R(fx-u,iy,u,yb-lift-iy,'#120c08')}/* the thick free edge */
  R(mx-u*2,iy,u*2,yb-iy,'#15171f');/* the west leaf's iron-capped meeting edge */if(NESA&&state==='play'){/* nes: the torch rims the leaves' edges at the gap (the side it is on), fading in pixel by pixel as it nears, like every prop's rim */const wxOf=sx=>camX+(sx-VW/2)/TS,fy0=d.y+1.6,lvp=x=>Math.max(lightLv(x,fy0),lightLv(x,fy0+.8));const ed=[];if(LX>wxOf(mx-u*2))ed.push([mx-u,iy,yb]);if(LX<wxOf(fx))ed.push([fx-Math.max(u*2,Math.round(u*3*sn)),iy,yb-lift]);for(const[ex,ey0,ey1]of ed){const lv=lvp(wxOf(ex)),f=Math.min(1,(lv-.55)/.3);if(f<=0)continue;const k=Math.round(f*16),Y0=VH/2-camY*TS,X0=VW/2-camX*TS,ax=Math.round((ex-X0)/u)&3;ctx.fillStyle='#d06a50';for(let py=ey0;py<ey1-u*2;py+=u){const ay=Math.round((py-Y0)/u)&3;if(BAY[ax+ay*4]<k)ctx.fillRect(Math.round(ex),Math.round(py),u,u)}}}
  {const g=ctx.createLinearGradient(0,iy,0,iy+(yb-iy)*.45);g.addColorStop(0,'rgba(0,0,6,.7)');g.addColorStop(1,'rgba(0,0,6,0)');ctx.fillStyle=g;ctx.fillRect(ix0,iy,ix1-ix0,(yb-iy)*.45);
   for(const[a,b]of[[ix0,ix0+u*10],[ix1,ix1-u*10]]){const h=ctx.createLinearGradient(a,0,b,0);h.addColorStop(0,'rgba(0,0,6,.6)');h.addColorStop(1,'rgba(0,0,6,0)');ctx.fillStyle=h;ctx.fillRect(Math.min(a,b),iy,u*10,yb-iy)}}/* the deep portal shades the doors: darkest under the arch and against the jambs */
  // the arch's iron band, and the cold cast on wood and iron (burnt off by flame warmth)
  ctx.strokeStyle='#15171f';ctx.lineWidth=u*2;arch(ix0+u,ix1-u,iy+u,iah);ctx.stroke();
  const wm=warmAt(d.x+d.w/2,d.y+1.3);ctx.fillStyle=`rgba(40,55,150,${(.2*Math.max(0,1-wm*4)).toFixed(3)})`;ctx.fillRect(ix0,iy,ix1-ix0,yb-iy);
  ctx.restore();
  R(x0,yb-u*3,x1-x0,u*3,'#1b2050');R(x0,yb-u*3,x1-x0,u,'#262d68');R(x0,yb-u,x1-x0,u,'#0b0e26');/* the worn threshold step */
  /* the one light model (design bible: Look & sound): each tile column and each half tile of height takes the darkness veil and the flame warmth
     from its own foot and height, like the wall round it, so a torch on the terrace lights the foot of the doors and fades up them */
  for(let i=d.x;i<d.x+d.w;i++)for(let hh=0;hh*TS<OH;hh+=.5){const wy=d.y+1-hh-.25,B=shadeAt(i+.5,wy),wm2=warmAt(i+.5,wy),px=X(i),py=yb-(hh+.5)*TS,ph=Math.min(TS*.5,py+TS*.5-oy);if(ph<=0)continue;const y0=Math.max(oy,py);
    R(px,y0,TS+1,ph,`rgba(0,1,6,${((1-B)*.85).toFixed(3)})`);if(wm2>.02){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,175,100,${Math.min(.22,wm2*.14).toFixed(3)})`;ctx.fillRect(px,y0,TS+1,ph);ctx.restore()}}
}
function drawDoorSt(d,x0,x1,yb,fy,lh,ah,e){// what fills a doorway that isn't open, drawn inside the arch
  const st=d.st,cxs=(x0+x1)/2,hw=(x1-x0)/2,oy=fy+lh,OH=yb-oy,B=shadeAt(d.x+d.w/2,d.y+1.3),dk=(1-B)*.82,hs=d.x*131+d.y*17,rn=q=>(((hs+q*7919)*2654435761)>>>0)%1000/1000;
  const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
  ctx.save();ctx.beginPath();ctx.moveTo(x0,yb);ctx.lineTo(x0,oy+ah);for(let q=0;q<=24;q++){const f=-1+q/12;ctx.lineTo(cxs+f*hw,oy+ah*(1-Math.sqrt(Math.max(0,1-f*f))))}ctx.lineTo(x1,yb);ctx.closePath();ctx.clip();
  if(st==='arch'){const g=ctx.createLinearGradient(0,oy,0,yb);g.addColorStop(0,'#0b1236');g.addColorStop(1,'#02040c');ctx.fillStyle=g;ctx.fillRect(x0,oy,x1-x0,OH);
    // the courtyard far below: treetops catching moonlight
    for(let q=0;q<6;q++){const fx=rn(q),fy2=.6+rn(q+20)*.28,r=TS*(.22+rn(q+40)*.28),px=x0+fx*(x1-x0),py=oy+fy2*OH;ctx.fillStyle='rgba(12,30,44,.95)';ctx.beginPath();ctx.arc(px,py,r,0,6.283);ctx.fill();ctx.fillStyle='rgba(90,140,210,.22)';ctx.beginPath();ctx.arc(px-r*.25,py-r*.3,r*.45,0,6.283);ctx.fill()}
    const ph=TS*.7;R(x0,yb-ph,x1-x0,ph,'#1b2050');R(x0,yb-ph,x1-x0,e,'#4a5ab0');for(let px=x0+e*2;px<x1-e*2;px+=e*4)R(px,yb-ph+e*2,e*2,ph-e*3,'#0e1236');
    R(x0,oy,x1-x0,OH,`rgba(0,1,6,${(dk*.45).toFixed(3)})`)}
  else if(st==='barricade'){R(x0,oy,x1-x0,OH,'#05060f');
    // junk stacked from the floor up (crates, an upended table, a cabinet), then beams nailed across
    let y=yb,n=0;for(let row=0;row<5&&y>oy+TS*.4;row++){const hg=TS*(.55+rn(row)*.35);let x=x0-rn(row+9)*TS*.6;while(x<x1){const w=TS*(.6+rn(n+3)*.7),kd=Math.floor(rn(n+11)*3);n++;
        if(kd===0){R(x,y-hg,w-e,hg,'#4a3624');R(x,y-hg,w-e,e,'#6e5236');R(x+e,y-hg*.55,w-e*3,e,'#2e2016')}
        else if(kd===1){R(x,y-hg*.4,w-e,hg*.4,'#3e2c1e');R(x+e,y-hg,e*2,hg*.6,'#2e2016');R(x+w-e*4,y-hg,e*2,hg*.6,'#2e2016')}
        else{R(x,y-hg*.85,w-e,hg*.85,'#33261a');R(x,y-hg*.85,w-e,e,'#5a4430');for(let q=1;q<3;q++)R(x,y-hg*.85+q*hg*.28,w-e,e,'#1e160e')}
        x+=w}y-=hg*.8}
    ctx.lineCap='butt';for(const[a0,a1]of[[.2,.92],[.9,.15]]){ctx.strokeStyle='#2a1e14';ctx.lineWidth=TS*.42;ctx.beginPath();ctx.moveTo(x0-TS*.3,oy+OH*a0);ctx.lineTo(x1+TS*.3,oy+OH*a1);ctx.stroke();ctx.strokeStyle='#5e4632';ctx.lineWidth=e;ctx.beginPath();ctx.moveTo(x0-TS*.3,oy+OH*a0-TS*.19);ctx.lineTo(x1+TS*.3,oy+OH*a1-TS*.19);ctx.stroke()}
    ctx.strokeStyle='#22180f';ctx.lineWidth=TS*.36;ctx.beginPath();ctx.moveTo(x0,oy+OH*.55);ctx.lineTo(x1,oy+OH*.5);ctx.stroke();
    R(x0,oy,x1-x0,OH,`rgba(0,1,6,${dk.toFixed(3)})`)}
  else if(st==='barred'||st==='front'){const aj=st==='barred'?Math.min(1,d.ajar*3)*Math.min(1,d.ajar):0,gap=aj*TS*.6;R(x0,oy,x1-x0,OH,'#04050c');
    if(gap>0){// through the crack: a crate shoved against it and a beam braced across, in cold light
      const gx=cxs-gap/2;R(gx,oy,gap,OH,'#0d1634');R(gx,yb-TS*1.2,gap,TS*1.2,'#4a3624');R(gx,yb-TS*1.2,gap,e,'#7a5a3a');ctx.save();ctx.beginPath();ctx.rect(gx,oy,gap,OH);ctx.clip();ctx.strokeStyle='#3a2a1c';ctx.lineWidth=TS*.34;ctx.beginPath();ctx.moveTo(gx-TS,oy+OH*.3);ctx.lineTo(gx+gap+TS,oy+OH*.58);ctx.stroke();ctx.restore()}
    for(const side of[-1,1]){const lx=side<0?x0:cxs+gap/2,rx=side<0?cxs-gap/2:x1;for(let px=lx,q=0;px<rx;px+=e*4,q++)R(px,oy,Math.min(e*4,rx-px)-e,OH,q%2?'#3a2a1c':'#31231a');
      for(const yy of[.28,.72]){R(lx,oy+OH*yy,rx-lx,e*2,'#1e2230');for(let px=lx+e*2;px<rx-e;px+=e*6)R(px,oy+OH*yy,e,e,'#6a7090')}}
    if(st==='front'){R(cxs-e/2,oy,e,OH,'#120c08');R(x0,yb-e*2,x1-x0,e,'rgba(110,150,255,.3)')}
    R(x0,oy,x1-x0,OH,`rgba(0,1,6,${dk.toFixed(3)})`)}
  else if(st==='gate'){drawGreatDoors(d,x0,x1,yb,oy,OH,ah,e,dk)}
  else if(st==='sealed'){R(x0,oy,x1-x0,OH,'#262a52');for(let row=0,yy=yb;yy>oy;row++,yy-=TS*.5){R(x0,yy-e,x1-x0,e,'#151834');for(let px=x0+(row%2)*TS*.5;px<x1;px+=TS)R(px,yy-TS*.5,e,TS*.5,'#151834')}
    for(const yy of[.35,.75]){R(x0,oy+OH*yy,x1-x0,e*3,'#14151e');for(const px of[x0+e*2,cxs-e*.5,x1-e*3])R(px,oy+OH*yy+e,e,e,'#5a6080')}R(cxs-e*1.5,oy,e*3,OH,'#14151e');
    R(x0,oy,x1-x0,OH,`rgba(0,1,6,${dk.toFixed(3)})`)}
  else if(st==='spores'){R(x0,oy,x1-x0,OH,'#05040a');for(let q=0;q<6;q++)R(x0,yb-q*OH/7-e,x1-x0,e,`rgba(80,110,220,${(.25-q*.035).toFixed(3)})`);// steps climbing away into the haze (grey-green, like the mist on the floors)
    for(let q=0;q<9;q++){const ph=t*.35+q*1.7,px=cxs+Math.sin(ph)*hw*.7,py=oy+OH*(.12+.55*((q*.37)%1))+Math.cos(ph*.8)*TS*.3,rr=TS*(.9+.5*Math.sin(q+t*.5)),g=ctx.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,'rgba(98,118,84,.27)');g.addColorStop(1,'rgba(98,118,84,0)');ctx.fillStyle=g;ctx.fillRect(px-rr,py-rr,rr*2,rr*2)}ctx.globalCompositeOperation='source-over'}
  {const wm=warmAt(d.x+d.w/2,d.y+1.2);if(wm>.02&&st!=='arch'){ctx.globalCompositeOperation='lighter';R(x0,oy,x1-x0,OH,`rgba(255,160,90,${Math.min(.14,wm*.09).toFixed(3)})`)}}
  if(NESA&&st!=='arch'){/* nes: the doors' dark oak and iron sit under the palette's black; added to itself once, it reads in the torch's reach */const T=ctx.getTransform(),X0=Math.max(0,Math.floor(T.a*x0+T.e)),Y0=Math.max(0,Math.floor(T.d*oy+T.f)),X1=Math.min(ctx.canvas.width,Math.ceil(T.a*x1+T.e)),Y1=Math.min(ctx.canvas.height,Math.ceil(T.d*yb+T.f));if(X1>X0&&Y1>Y0){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='lighter';ctx.drawImage(ctx.canvas,X0,Y0,X1-X0,Y1-Y0,X0,Y0,X1-X0,Y1-Y0);ctx.restore()}}
  ctx.restore()}

