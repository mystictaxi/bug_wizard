/* a boost orb or a top-up on the floor */
function drawPickOrb(d){drawMod.k=drawTopUp.k=1;/* drawn with the scene, under the dark: lit only by the torch and flames, no glow, and kept out of the nes keep mask */const orb=d.kind==='mod'&&MODS[d.mod];try{drawOrb.part=orb?1:0;litPick(d.x,d.y,()=>{if(d.kind==='mod')drawMod(d);else drawTopUp(d.x,d.y,d.kind==='bombs'?'bomb':'kit',1,d.x*3+d.y)},1)}finally{drawMod.k=drawTopUp.k=0;drawOrb.part=0}if(orb&&propTone(d.x,d.y,0,false)[1]!=='x'){/* the boost's icon over the toned orb, pure black */drawOrb.part=2;nesKeep(()=>drawOrb(d.x,d.y,d.mod,Math.min(1,d.rise||0),d.ph));drawOrb.part=0}/* kept through the nes palette pass, which would wash a black icon into the orb */}
// the minimap's colour for an open tile, once seen: every map shows its water (pools, ponds, the flooded halls; deep a step darker)
// and its ledges (cliff faces, stone grey, the drop at a raised floor's edge), so you can find your way round them
const MMC={floor:'#161a3a',zone:'#36182a',plank:'#7a5434',raised:'#22274e',ledge:'#9490a0',water:'#2a5a6e',deep:'#1c4058',toxic:'#5c6418',toxicDeep:'#434a12'};
/* the part of the map the minimap shows, [x,y,w,h] in tiles: the whole map, but the flooded abbey is long and thin, so it shows one half at a time,
   the maze once you've walked into it (north of the long hall's top) and the abbey south of it, each framed on its own and scaled to fill the box */
function mmWin(){if(!CRM||!mmv)return[0,0,W,H];if(!mmv.half){const my=cryptMazeY(),bb=(a,b)=>{let x0=W,y0=H,x1=-1,y1=-1;for(let y=a;y<b;y++)for(let x=0;x<W;x++)if(!solid[x+y*W]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return[0,a,W,b-a];x0=Math.max(0,x0-2);y0=Math.max(a,y0-2);x1=Math.min(W-1,x1+2);y1=Math.min(b-1,y1+2);return[x0,y0,x1-x0+1,y1-y0+1]};
  if(!my){mmv.half={on:0,w:[[0,0,W,H],[0,0,W,H]],y:0}}else mmv.half={on:0,w:[bb(my+1/* below the maze's south wall line */,H),bb(0,my)],y:my}}
 const h=mmv.half;if(h.y){if(h.on&&P.y>h.y+.6)h.on=0;else if(!h.on&&P.y<h.y-.6)h.on=1}return h.w[h.on]}
function mmCol(k){const x=k%W,y=(k/W)|0,G=gard;
  if(CGM&&G&&G.bwT&&G.bwT[k])return MMC.plank;/* the bog's boards */
  const d=typeof wetD==='function'?wetD(k):0;if(d>0||water&&water[k]){const tox=G&&(G.crag||G.strmId&&G.strmId[k])/* the bog's pools and the poison streams */;return d>1?(tox?MMC.toxicDeep:MMC.deep):tox?MMC.toxic:MMC.water}
  if(LDG&&LDG.F[k]&&!LDG.RP[k])return MMC.ledge;/* a cliff face, not where a ramp or root steps go up */
  if(lvl&&lvl[k]&&!stair[k]){for(const o of[1,-1,W,-W]){const j=k+o;if(j>=0&&j<N&&!solid[j]&&!stair[j]&&lvl[j]<lvl[k])return MMC.ledge}}
  if(TERR&&terrLive(x,y))return MMC.zone;
  return lvl&&lvl[k]?MMC.raised:MMC.floor}
function draw(){{const EY=!draw.eyeIn&&state==='play'&&cineEye();if(EY){/* a scene looking at something far off: drawn as if from there, without you */const sx=P.x,sy=P.y;draw.eyeIn=1;P.x=EY[0];P.y=EY[1];try{return draw()}finally{P.x=sx;P.y=sy;draw.eyeIn=0}}}draw.fn=(draw.fn||0)+1;pfmLap(0);if(NESA)nesCMClear();if(AMB.w&&state!=='play')ambOut(0);/* the wind dies away off the play screen */ctx.setTransform(dpr,0,0,dpr,0,0);if(SCHEM&&state!=='title'){drawSchem();return}if(PUBM&&PUB&&PUB.st==='port'&&PUB.view==='port'&&PUB.fade<.6){ctx.fillStyle='#000';ctx.fillRect(0,0,VW,VH);return}/* the portrait fills the screen: no room under it (nor its glow through the CRT) */if(STB())ctx.clearRect(0,0,VW,VH);else{ctx.fillStyle='#04050d';ctx.fillRect(0,0,VW,VH)}
  shx=shake>0?Math.round(rnd(-1,1)*shake*14*dpr)/dpr:0;shy=shake>0?Math.round(rnd(-1,1)*shake*14*dpr)/dpr:0;/* whole pixels, like the camera */ctx.save();ctx.translate(shx,shy);
  const i0=Math.max(0,Math.floor(camX-VW/2/TS)-1),i1=Math.min(W-1,Math.ceil(camX+VW/2/TS)+1),j0=Math.max(0,Math.floor(camY-VH/2/TS)-1),j1=Math.min(H-1,Math.ceil(camY+VH/2/TS)+1);
  const vis=(x,y,m=1)=>x>i0-m&&x<i1+m&&y>j0-m&&y<j1+m;
  // floor (the studio's plain backgrounds leave it out): the still parts come from one cached layer (floorCached); balcony leaves, grid and garden stay live
  if(!STB()){const ct=pfmT();floorCached(i0,i1,j0,j1);drawBalcFloor(i0,i1,j0,j1,1);pfm('    floor: tiles',ct)}
  if(!gard){/* the halls' faint tile grid; never out of doors, where a strong light showed it as lines across the ground */ctx.strokeStyle=`rgba(120,140,255,${.03+pulse*.06})`;ctx.lineWidth=1;ctx.beginPath();for(let i=i0;i<=i1+1;i++){ctx.moveTo(X(i)+.5,Y(j0));ctx.lineTo(X(i)+.5,Y(j1+1))}for(let j=j0;j<=j1+1;j++){ctx.moveTo(X(i0),Y(j)+.5);ctx.lineTo(X(i1+1),Y(j)+.5)}ctx.stroke();}
  if(!STB()&&gard)drawGardenFloor(i0,i1,j0,j1,vis);
  if(!STB()&&CRY){const wt=pfmT();cryptWaterDraw(i0,i1,j0,j1);pfm('    floor: water',wt)}pfmLap('  floor');/* the crypt's flood (src/render/crypt-water.js) */
  // catwalk cliffs: tall stone faces dropping into the dark under every catwalk edge
  if(pit){const u2=Math.max(1,Math.round(TS/16));for(let j=j0-1;j<=j1;j++)for(let i=i0;i<=i1;i++){if(j<1)continue;const k=i+j*W;if(!pit[k]||solid[k-W])continue;let run=0;while(run<7&&j+run<H&&pit[k+run*W])run++;const x=X(i),y=Y(j),hh=TS*run;
    const g=ctx.createLinearGradient(0,y,0,y+TS*7);g.addColorStop(0,'#2a3274');g.addColorStop(.12,'#1e2560');g.addColorStop(.4,'#121844');g.addColorStop(.75,'#080b22');g.addColorStop(1,'rgba(1,1,3,0)');ctx.fillStyle=g;ctx.fillRect(x,y,TS,hh);
    for(let q=1;q<run*2;q++){const a=Math.max(0,.4-q*.045);if(a<=0)break;ctx.fillStyle=`rgba(70,95,190,${a})`;ctx.fillRect(x,y+q*TS*.5,TS,u2);if((q+i)%2===0)ctx.fillRect(x+TS*.5,y+(q-1)*TS*.5,u2,TS*.5)}
    if(i%4===0){const pg=ctx.createLinearGradient(0,y,0,y+hh);pg.addColorStop(0,'#2a3274');pg.addColorStop(1,'rgba(1,1,3,0)');ctx.fillStyle=pg;ctx.fillRect(x+TS*.25,y,TS*.5,hh);ctx.fillStyle='rgba(0,0,6,.5)';ctx.fillRect(x+TS*.62,y,TS*.13,hh)}
    ctx.fillStyle='#4a5cb8';ctx.fillRect(x,y,TS,u2)}}
  // slime: solid blobs per type on an offscreen layer, then composited
  const wet=[];
  const blob=(arr,col,rim,al,type)=>{if(SLICK_ONLY&&type!==0)return;const SL=draw.sl||(draw.sl={f:0,cx:0,cy:0,sx:0,sy:0,ts:0,ok:false});
    const redo=!SL.ok||SL.ts!==TS||(SL.f++%2===0);if(redo){SL.ok=true;SL.cx=camX;SL.cy=camY;SL.sx=shx;SL.sy=shy;SL.ts=TS;
    scx.setTransform(dpr,0,0,dpr,0,0);scx.clearRect(0,0,VW+2,VH+2);let any=false;const BB=SL.b=[1e9,1e9,-1e9,-1e9],bb=(a,b,c,d)=>{if(a<BB[0])BB[0]=a;if(b<BB[1])BB[1]=b;if(c>BB[2])BB[2]=c;if(d>BB[3])BB[3]=d};/* what the slime covers, so the shine below only works over that */
    for(let j=j0;j<=j1&&!any;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;if(arr[k]>=.06&&!solid[k]){any=true;break}}
    if(any||splats.length||prints.length){
    if(any){
    // smooth field sampled at quarter tiles, contoured with marching squares -> one continuous puddle
    const S=4,gx0=i0-1,gy0=j0-1,GW=(i1-i0+3)*S+1,GH=(j1-j0+3)*S+1,fv=new Float32Array(GW*GH);
    const CW=i1-i0+5,CH=j1-j0+5,cg=new Float32Array(CW*CH);for(let b=0;b<CH;b++)for(let a=0;a<CW;a++){const i=i0-2+a,j=j0-2+b;if(i<0||j<0||i>=W||j>=H)continue;const k=i+j*W;cg[a+b*CW]=solid[k]?0:Math.min(1,arr[k])}
    const cv=(i,j)=>{const a=i-i0+2,b=j-j0+2;return a<0||b<0||a>=CW||b>=CH?0:cg[a+b*CW]};const tw=Math.sin(t*1.3)*.02;
    for(let b=0;b<GH;b++)for(let a=0;a<GW;a++){const x=gx0+a/S-.5,y=gy0+b/S-.5,ii=Math.floor(x),jj=Math.floor(y),fx=x-ii,fy=y-jj;let sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
      const v=(cv(ii,jj)*(1-sx)+cv(ii+1,jj)*sx)*(1-sy)+(cv(ii,jj+1)*(1-sx)+cv(ii+1,jj+1)*sx)*sy;const wx=gx0+a/S,wy=gy0+b/S;if(v<.02){fv[a+b*GW]=0;continue}const hh=((Math.floor(wx*4)*73856093)^(Math.floor(wy*4)*19349663))>>>0;fv[a+b*GW]=v*(1+.5*Math.min(1,v*4))+((hh&255)/255-.5)*.06+tw*((hh>>8)&1?1:-1)}
    const cs=TS/S,ox0=X(gx0)+shx,oy0=Y(gy0)+shy;
    const fillTh=(th,style)=>{scx.fillStyle=style;scx.beginPath();for(let b=0;b<GH-1;b++){let rs=-1;const y=oy0+b*cs;/* runs of solid cells go in as one rect (the same filled area as one rect per cell) */for(let a=0;a<GW-1;a++){const v0=fv[a+b*GW],v1=fv[a+1+b*GW],v2=fv[a+1+(b+1)*GW],v3=fv[a+(b+1)*GW];
        const in0=v0>th,in1=v1>th,in2=v2>th,in3=v3>th;if(in0&&in1&&in2&&in3){if(rs<0)rs=a;continue}if(rs>=0){scx.rect(ox0+rs*cs,y,(a-rs)*cs+.6,cs+.6);bb(ox0+rs*cs,y,ox0+a*cs+.6,y+cs+.6);rs=-1}if(!(in0||in1||in2||in3))continue;const x=ox0+a*cs;bb(x,y,x+cs,y+cs);
        const pts=[],e=(va,vb)=>(th-va)/(vb-va);
        if(in0)pts.push(x,y);if(in0!==in1)pts.push(x+cs*e(v0,v1),y);
        if(in1)pts.push(x+cs,y);if(in1!==in2)pts.push(x+cs,y+cs*e(v1,v2));
        if(in2)pts.push(x+cs,y+cs);if(in2!==in3)pts.push(x+cs-cs*e(v2,v3),y+cs);
        if(in3)pts.push(x,y+cs);if(in3!==in0)pts.push(x,y+cs-cs*e(v3,v0));
        scx.moveTo(pts[0],pts[1]);for(let q=2;q<pts.length;q+=2)scx.lineTo(pts[q],pts[q+1]);scx.closePath()}if(rs>=0){scx.rect(ox0+rs*cs,y,(GW-1-rs)*cs+.6,cs+.6);bb(ox0+rs*cs,y,ox0+(GW-1)*cs+.6,y+cs+.6)}}scx.fill()};
    fillTh(.1,rim);fillTh(.17,col);
    }
    if(type===0){const L=[];for(const q of splats){if(!vis(q.x,q.y,2))continue;const k=Math.min(1,q.life/5),rr=q.r*TS*(.55+.45*k),cx=X(q.x)+shx,cy=Y(q.y)+shy;L.push([cx,cy,rr,q]);const e=rr*3+TS*.2;bb(cx-e,cy-e,cx+e,cy+e)}
      for(const pass of[0,1]){scx.globalCompositeOperation=pass?'source-over':'destination-over';scx.fillStyle=pass?col:rim;const gr=pass?0:TS*.04;scx.beginPath();for(const[cx,cy,rr,q]of L){scx.moveTo(cx+rr+gr,cy);scx.arc(cx,cy,rr+gr,0,6.283);for(const[a,d,r2,el]of q.sat){const sx=cx+Math.cos(a)*rr*d,sy=cy+Math.sin(a)*rr*d,r3=rr*r2+gr;scx.moveTo(sx+r3,sy);scx.ellipse(sx,sy,r3*el,r3,a,0,6.283);}}scx.fill()}scx.globalCompositeOperation='source-over';
      for(const q of prints){if(!vis(q.x,q.y))continue;const x=X(q.x)+shx,y=Y(q.y)+shy;bb(x-TS*.3,y-TS*.3,x+TS*.3,y+TS*.3);const al=Math.min(1,q.life/3)*q.al;scx.save();scx.translate(x,y);scx.rotate(q.a);scx.globalAlpha=al;scx.fillStyle=col;scx.beginPath();scx.ellipse(0,0,TS*.1,TS*.055,0,0,6.283);scx.fill();scx.beginPath();for(const o of[-.035,0,.035]){scx.moveTo(TS*.15,TS*o);scx.arc(TS*.14,TS*o,TS*.022,0,6.283)}scx.fill();scx.restore()}}
    }}
    if(redo&&type===0){if(!draw.sh){draw.sh=document.createElement('canvas');draw.shx=draw.sh.getContext('2d')}const sh=draw.sh,g2=draw.shx;if(sh.width!==sc.width||sh.height!==sc.height){sh.width=sc.width;sh.height=sc.height}g2.setTransform(1,0,0,1,0,0);g2.globalCompositeOperation='source-over';g2.clearRect(0,0,sh.width,sh.height);/* only where there is slime, and within the shine's reach of the player: elsewhere it comes out clear anyway */const cx=X(P.x)+shx,cy=Y(P.y)+shy,rr=TS*6.5,B=SL.b||[0,0,-1,-1],X0=Math.max(0,Math.floor(Math.max(B[0],cx-rr)*dpr)-2),Y0=Math.max(0,Math.floor(Math.max(B[1],cy-rr)*dpr)-2),X1=Math.min(sh.width,Math.ceil(Math.min(B[2],cx+rr)*dpr)+2),Y1=Math.min(sh.height,Math.ceil(Math.min(B[3],cy+rr)*dpr)+2);if(!draw.pat){const pc=document.createElement('canvas');pc.width=64;pc.height=48;const q=pc.getContext('2d');q.fillStyle='rgba(130,185,140,.12)';q.fillRect(0,0,64,48);for(let n=0;n<28;n++){const L=1+Math.floor(Math.random()*4),x=Math.floor(Math.random()*64),y=Math.floor(Math.random()*48);q.fillStyle=Math.random()<.3?'rgb(218,236,214)':'rgba(160,205,165,.7)';q.fillRect(x,y,L,1)}draw.pat=g2.createPattern(pc,'repeat')}
    if(X1>X0&&Y1>Y0){g2.drawImage(sc,X0,Y0,X1-X0,Y1-Y0,X0,Y0,X1-X0,Y1-Y0);g2.globalCompositeOperation='source-in';g2.fillStyle=draw.pat||'rgb(160,205,168)';g2.fillRect(X0,Y0,X1-X0,Y1-Y0);g2.globalCompositeOperation='destination-in';g2.setTransform(dpr,0,0,dpr,0,0);const gg=g2.createRadialGradient(cx,cy,0,cx,cy,rr);gg.addColorStop(0,'rgba(0,0,0,.15)');gg.addColorStop(.22,'rgba(0,0,0,.75)');gg.addColorStop(.45,'rgba(0,0,0,.35)');gg.addColorStop(1,'rgba(0,0,0,0)');g2.fillStyle=gg;g2.fillRect(X0/dpr,Y0/dpr,(X1-X0)/dpr,(Y1-Y0)/dpr);g2.globalCompositeOperation='source-over'}}
    const dx=(SL.cx-camX)*TS+shx-SL.sx,dy=(SL.cy-camY)*TS+shy-SL.sy;SL.dx=dx;SL.dy=dy;SL.have=true;ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=al;if(NESA&&CYM)nesClip();ctx.drawImage(sc,0,0,sc.width,sc.height,dx,dy,VW,VH);ctx.restore()};
  ctx.restore();if(PO().slime===2)blob(slick,'#2a3c3a','#1a2626',.5,0);else blob(slick,'#1a2c10','#0e1a08',PO().slime?.34:.55,0);/* a dark, muted bug-green film */blob(sticky,'#d08a26','#6a3e0c',.5,1);blob(acid,'#f0d43a','#8a6a10',.42,2);ctx.save();ctx.translate(shx,shy);
  for(const g of gobs){if(!vis(g.x,g.y)||!SEEN(g.x,g.y))continue;const x=X(g.x),y=Y(g.y),r=Math.max(1.5,g.r*TS);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x,y,r,r*.5,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(150,200,255,.75)';ctx.beginPath();ctx.ellipse(x,y-g.z*TS*.5,r*.8,r*1.2,Math.atan2(g.vy,g.vx)+1.57,0,6.283);ctx.fill()}
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W,m=mold[k];if(m<.05||solid[k])continue;const x=X(i),y=Y(j),h=(i*73856093^j*19349663)>>>0;
    ctx.fillStyle=`rgba(46,72,70,${m*.55})`;for(let q=0;q<2;q++){const ox=((h>>(q*5))&15)/15,oy=((h>>(q*5+10))&15)/15;ctx.beginPath();ctx.arc(x+TS*(.2+ox*.6),y+TS*(.2+oy*.6),TS*(.3+m*.35),0,6.283);ctx.fill()}
    ctx.fillStyle=`rgba(175,210,195,${m*.45})`;for(let q=0;q<4;q++){const ox=((h>>(q*4+1))&15)/15,oy=((h>>(q*4+3))&15)/15;ctx.fillRect(x+TS*ox,y+TS*oy,Math.max(1,TS*.05),Math.max(1,TS*.05))}
    if(m>.55){ctx.strokeStyle=`rgba(150,190,175,${(m-.55)*.7})`;ctx.lineWidth=1;ctx.beginPath();const a=(h&63)/10;ctx.moveTo(x+TS*.5,y+TS*.5);ctx.quadraticCurveTo(x+TS*(.5+Math.cos(a)*.3),y+TS*(.5+Math.sin(a)*.6),x+TS*(.5+Math.cos(a+1)*.6),y+TS*(.5+Math.sin(a+1)*.5));ctx.stroke()}}
  drawRunners(i0,i1,j0,j1);for(const cv of covers)if(cv.f===FT.RUG&&!cv.gone&&vis(cv.x+1.5,cv.y+1.5,3))drawCover(cv);// rugs lie under webs
  drawWebs(i0,i1,j0,j1);
  for(const f of fungi){if(f.dead||!vis(f.x,f.y))continue;const x=X(f.x),y=Y(f.y),z=TS*.45*f.s*(f.wither?Math.max(.2,1-f.wither/6):1),sw=Math.sin(t*1.2+f.ph)*z*.06;
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,y+z*.15,z*.5,z*.18,0,0,6.283);ctx.fill();
    if(f.kind===0){ctx.strokeStyle='#5a5648';ctx.lineWidth=Math.max(2,z*.18);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+sw,y-z*.5,x+sw*2,y-z);ctx.stroke();ctx.fillStyle='#6e6a5c';ctx.beginPath();ctx.ellipse(x+sw*2,y-z,z*.55,z*.28,0,Math.PI,6.283);ctx.fill();ctx.fillStyle='#4a5a58';ctx.beginPath();ctx.ellipse(x+sw*2,y-z,z*.55,z*.08,0,0,6.283);ctx.fill();if(f.glow){ctx.fillStyle='#bfe8ff';for(const q of[-.25,0,.25]){ctx.beginPath();ctx.arc(x+sw*2+q*z,y-z-z*.12,Math.max(1,z*.05),0,6.283);ctx.fill()}}}
    else{for(let q=0;q<4;q++){const a=q*1.57+f.ph,bx=x+Math.cos(a)*z*.25,by=y+Math.sin(a)*z*.12;ctx.strokeStyle='#9aa890';ctx.lineWidth=Math.max(1.5,z*.1);ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+sw,by-z*(.5+q*.12));ctx.stroke();ctx.fillStyle=f.glow?'#cfeedd':'#c8c0a0';ctx.beginPath();ctx.arc(bx+sw,by-z*(.5+q*.12),Math.max(1.5,z*.1),0,6.283);ctx.fill()}}}
  {const pxs=Math.max(1,1/dpr);if(NESA&&FOM){/* the forest (nes): its spores ride with the leaves, row by row over the grass (gDrawLeavesN) */}else for(const d of dust){if(!vis(d.x,d.y)||(gard&&!gInMap(d.x,d.y)))continue;ctx.fillStyle=d.big?`rgba(235,245,225,${d.a})`:`rgba(170,205,190,${d.a*.85})`;const z=d.big?2:1;ctx.fillRect(Math.round(X(d.x)*dpr)/dpr,Math.round((Y(d.y)-d.z*TS)*dpr)/dpr,pxs*z,pxs*z)}}
  for(const h of burrows)if(vis(h.x,h.y,2))drawHole(h);drawRubbleFloor(vis);drawTblBits(i0,i1,j0,j1);
  for(const c of scorch){if(!vis(c.x,c.y,2))continue;const g=ctx.createRadialGradient(X(c.x),Y(c.y),0,X(c.x),Y(c.y),c.r*TS);g.addColorStop(0,`rgba(12,8,6,${.6*Math.min(1,c.life/4)})`);g.addColorStop(1,'rgba(12,8,6,0)');ctx.fillStyle=g;ctx.fillRect(X(c.x)-c.r*TS,Y(c.y)-c.r*TS,c.r*TS*2,c.r*TS*2)}
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;if(solid[k])continue;const x=X(i),y=Y(j),s1=Math.min(1,slick[k]),s2=Math.min(1,sticky[k]),s3=Math.min(1,acid[k]);
    
    if(s2>.3){ctx.strokeStyle=`rgba(255,215,140,${(s2-.3)*.8})`;ctx.lineWidth=1.3;ctx.beginPath();if(i+1<W&&sticky[k+1]>.3){ctx.moveTo(x+TS*.5,y+TS*.4);ctx.quadraticCurveTo(x+TS,y+TS*(.75+Math.sin(t*2+i)*.08),x+TS*1.5,y+TS*.45)}ctx.moveTo(x+TS*.3,y+TS*.3);ctx.quadraticCurveTo(x+TS*.45,y+TS*.6,x+TS*.4,y+TS*.75);ctx.stroke()}
    if(s3>.2){const b=(t*1.4+i*.37+j*.71)%1;ctx.fillStyle=`rgba(255,245,170,${s3*(1-b)})`;ctx.beginPath();ctx.arc(x+TS*(.25+((i*7+j*3)%5)/9),y+TS*(.35+((i*3+j*5)%4)/10),TS*.1*(.5+b),0,6.283);ctx.fill();if(Math.random()<.004)fog.push({x:i+Math.random(),y:j+Math.random(),vx:0,vy:-.6,life:.9,max:.9,r:.1,c:'230,210,90'})}
    if(ign[k]>0&&fire[k]<=0&&Math.sin(t*40+k)>0){ctx.fillStyle='rgba(255,140,40,.3)';ctx.fillRect(x,y,TS,TS)}}
  drawWater(i0,i1,j0,j1);drawBones(vis);drawDamp(vis);
  // walls and obstacles
  draw.fid=(draw.fid||0)+1;draw.bq=[];draw.bh=[];
  drawSolids(i0,i1,j0,j1);
  // every furniture piece takes the rim light as one shape (its tiles together, so no seams light up)
  if(draw.fl&&draw.fl.length){const seen=new Set(draw.fl),done=new Set();for(const k0 of draw.fl){if(done.has(k0))continue;const f=furn[k0],g=[k0],st=[k0];done.add(k0);
      while(st.length){const k=st.pop();for(const d of[1,-1,W,-W]){const n=k+d;if(seen.has(n)&&!done.has(n)&&furn[n]===f){done.add(n);g.push(n);st.push(n)}}}
      let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const k of g){const i=k%W,j=(k/W)|0;a0=Math.min(a0,i);a1=Math.max(a1,i);b0=Math.min(b0,j);b1=Math.max(b1,j)}
      rimLight((a0+a1+1)/2,b1+.9,.5,X(a0)-TS*.5,Y(b0)-TS*(f===FT.STATUE?3.4:1.6),(a1-a0+2)*TS,(b1-b0+(f===FT.STATUE?4.6:2.8))*TS,()=>{for(const k of g)drawFurn(X(k%W),Y((k/W)|0),k%W,(k/W)|0,k)},{seen:sightClr(P.x,P.y,(a0+a1+1)/2,b1+1.15)||sightClr(P.x,P.y,(a0+a1+1)/2,b0-.15),cold:f!==FT.STABLE&&f!==FT.ALTAR&&f!==FT.FOUNT&&f!==FT.OVEN&&f!==FT.RUBBLE&&f!==FT.SARC&&f!==FT.STATUE&&f!==FT.CHEST&&f!==FT.CHESTO?.35:0,rk:f===FT.CHAIR?.4:1})}
    draw.fl.length=0}
  if(draw.cl&&draw.cl.length){for(const cv of draw.cl){const cx=cv.x+cv.w/2;rimLight(cx,cv.y+cv.h-.1,.5,X(cv.x)-TS*.5,Y(cv.y)-TS*1.6,(cv.w+1)*TS,(cv.h+2.6)*TS,()=>drawCover(cv),{seen:sightClr(P.x,P.y,cx,cv.y+cv.h+.15)||sightClr(P.x,P.y,cx,cv.y-.15),cold:cv.f!==FT.STABLE&&cv.f!==FT.ALTAR&&cv.f!==FT.FOUNT?.35:0})}draw.cl.length=0}
  // nests
  if(BF)drawBossFloor(vis);if(chands.length)drawChandFloor(chands,vis,Math.max(1,Math.round(TS/16)));
  for(const n of nests){if(n.covered||!vis(n.tx,n.ty,2))continue;const x=X(n.tx+.5),y=Y(n.ty+.5),c=n.th.col,pu=n.state==='active'?.5+.5*Math.sin(t*6):.3;
    if(n.state==='dead'){ctx.fillStyle='rgba(10,8,6,.55)';ctx.beginPath();ctx.arc(X(n.fx),Y(n.fy),TS*.6,0,6.283);ctx.fill();continue}
    ctx.save();if(n.flash>0)ctx.globalAlpha=.6;
    if(n.kind==='mound'){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x+3,y+TS*.35,TS*.6,TS*.2,0,0,6.283);ctx.fill();ctx.fillStyle=n.flash>0?'#fff':'#3a2c22';ctx.beginPath();ctx.ellipse(x,y,TS*.62,TS*.5,0,0,6.283);ctx.fill();
      ctx.fillStyle=c;ctx.globalAlpha=.55+pu*.3;ctx.beginPath();ctx.ellipse(x-TS*.12,y-TS*.12,TS*.4,TS*.28,0,0,6.283);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#120c08';for(const[a,b,r]of[[-.25,0,.11],[.18,-.12,.09],[.12,.2,.1],[-.05,-.28,.07]]){ctx.beginPath();ctx.arc(x+a*TS,y+b*TS,r*TS,0,6.283);ctx.fill()}}
    ctx.restore();

    if(false){const bw=TS*1.5,bx=X(n.fx)-bw/2,by=Y(n.fy)-TS*1.1;ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(bx,by,bw,6);ctx.fillStyle=c;ctx.fillRect(bx,by,bw*Math.max(0,n.hp/n.max),6)}}
  modDraw();// the streak mods' fire: trail, waves, bombs in the air
  // pickups, crates
  draw.dropFn=o=>drawDrops(()=>true,o);if(!(TILT.act&&TILT.free))drawDrops(vis)/* tilted, each pickup stands on a card (tfDrops): drawn on the ground it sank half into it */;
  for(const c of crates)if(vis(c.x,c.y))drawLootCrate(c);
  if(salt.life>0){const r=salt.r*Math.min(1,salt.life/2.5);ctx.save();ctx.globalAlpha=Math.min(1,salt.life/2);ctx.fillStyle='rgba(243,239,230,.06)';ctx.beginPath();ctx.arc(X(salt.x),Y(salt.y),r*TS,0,6.283);ctx.fill();ctx.setLineDash([4,5]);ctx.strokeStyle='#f3efe6';ctx.lineWidth=3;ctx.stroke();ctx.restore()}
  if(bait){const bx=X(bait.x),by=Y(bait.y),pr=(t*2)%1;ctx.strokeStyle=`rgba(255,207,90,${.5*(1-pr)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(bx,by,TS*(.4+pr*2.5),0,6.283);ctx.stroke();ctx.fillStyle='#c9a14a';ctx.fillRect(bx-TS*.16,by-TS*.26,TS*.32,TS*.5);ctx.fillStyle='#ffe08a';ctx.fillRect(bx-TS*.16,by-TS*.06,TS*.32,TS*.1)}
  // telegraphs
  for(const c of cents){if(c.region){ctx.fillStyle=`rgba(255,60,40,${.14+Math.sin(t*8)*.07})`;for(const[i,j]of c.region)ctx.fillRect(X(i),Y(j),TS,TS)}
    const h=c.segs[0];if(!vis(h.x,h.y,3)||c.gulp||!SEEN(h.x,h.y,h))continue;ctx.strokeStyle=c.trapped?'rgba(255,80,60,.8)':'rgba(230,110,80,.35)';ctx.setLineDash([4,5]);ctx.lineWidth=c.trapped?4:2;ctx.beginPath();ctx.moveTo(X(h.x+Math.cos(c.heading)*1.2),Y(h.y+Math.sin(c.heading)*1.2));ctx.lineTo(X(h.x+Math.cos(c.heading)*3.6),Y(h.y+Math.sin(c.heading)*3.6));ctx.stroke();ctx.setLineDash([])}
  for(const m of mites)if(m.kind==='ram'&&m.rs==='wind'&&!m.dead){const L=Math.min(RAM_LEN,(()=>{let d=.5;for(;d<=RAM_LEN;d+=.5)if(isSolid(Math.floor(m.x+m.ux*d),Math.floor(m.y+m.uy*d)))break;return d-.5})()),a=.18+.22*(1-m.rT/RAM_WIND);ctx.strokeStyle=`rgba(255,90,110,${a.toFixed(2)})`;ctx.lineWidth=TS*.5;ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(X(m.x+m.ux*.4),Y(m.y+m.uy*.4));ctx.lineTo(X(m.x+m.ux*L),Y(m.y+m.uy*L));ctx.stroke()}
  for(const f of foes)if(f.kind==='spider'&&f.aim){ctx.strokeStyle=`rgba(239,230,216,${.3+(.55-f.aim)})`;ctx.setLineDash([2,4]);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X(f.x),Y(f.y));ctx.lineTo(X(f.ax),Y(f.ay));ctx.stroke();ctx.setLineDash([])}
    else if(f.kind==='bomber'&&f.mode==='aim'){ctx.fillStyle=`rgba(235,205,60,${.12+Math.sin(t*20)*.06+.06})`;ctx.beginPath();ctx.moveTo(X(f.x),Y(f.y));ctx.arc(X(f.x),Y(f.y),3.6*TS,f.a-.45,f.a+.45);ctx.closePath();ctx.fill()}
  // small bugs (walkers) -> drawn on a separate layer, then alpha-thresholded for hard pixel edges
  const mctx=ctx;if(!draw.ec){draw.ec=document.createElement('canvas');const g=draw.ecx=draw.ec.getContext('2d',{willReadFrequently:true});/* anything drawn on it marks it (g._d), so a frame with nothing on this layer (tilted, the creatures stand on cards) skips reading it back */for(const k of['drawImage','fill','fillRect','stroke','strokeRect','fillText','strokeText','putImageData'])g[k]=(f=>function(){g._d=1;return f.apply(g,arguments)})(g[k])}const ec=draw.ec,ecx=draw.ecx;if(ec.width!==cv.width||ec.height!==cv.height){ec.width=cv.width;ec.height=cv.height}ecx.setTransform(1,0,0,1,0,0);if(ecx._d)ecx.clearRect(0,0,ec.width,ec.height);ecx._d=0;ecx.setTransform(dpr,0,0,dpr,shx*dpr,shy*dpr);ctx=ecx;
  const drawMite=m=>{const B=kindP(m.kind),gh=B&&B.tint;if(!fhTint.in&&flameLit(m))return fhTint(m,()=>drawMite(m),gh?TS*gh[0]:Math.max(TS*.6,m.r*TS*2.2),gh?gh[1]:1.4);if(B&&B.own){B.art(m);return}/* a bug drawn wholly by its own art (the creature hooks): its own light steps, not the black-bug pass */if(NESA&&!NCIN)return nesCrit(m,()=>drawMite(m),Math.max(TS*.9,m.r*TS*2.6));/* grasshopper: src/creatures/bugs/grasshopper.js */if(m.kind==='helm'){const r=PIECES.helm_bug.art(m);if(r!==CONT)return r}/* helm_bug: src/creatures/bugs/helm_bug.js */if(m.kind==='ram'){const r=PIECES.ram_bug.art(m);if(r!==CONT)return r}/* ram_bug: src/creatures/bugs/ram_bug.js */
  if(m.kind==='flea'){const r=PIECES.hopper.art(m);if(r!==CONT)return r}/* hopper: src/creatures/bugs/hopper.js */
  if(m.kind==='slick'&&!(m.ball>0)){const Rr=Math.max(3,Math.round(m.r*1.45*TS*dpr)),ai=((Math.round(m.h/6.283*16)%16)+16)%16,fr=m.spd>.15?Math.floor(m.step*.7+m.ph)%4:0,sp=carSprite(Rr,ai,fr),w=sp.width/dpr;ctx.drawImage(sp,Math.round((X(m.x)-w/2)*dpr)/dpr,Math.round((Y(m.y)-w/2)*dpr)/dpr,w,w);return}
  if(VEC_SPR[m.kind]&&!vecSpr.on){const sp=vecSpr(m),cx=X(m.x)*dpr,cy=Y(m.y)*dpr;ctx.drawImage(sp,Math.round(cx-sp.width/2)/dpr,Math.round(cy-sp.height/2)/dpr,sp.width/dpr,sp.height/dpr);return}
  ctx.save();ctx.translate(X(m.x),Y(m.y));ctx.rotate(m.h);const s=m.r*TS;
    if(m.kind==='pill'){const r=PIECES.pill_bug.art(m,s);if(r!==CONT)return r}/* pill_bug: src/creatures/bugs/pill_bug.js */
    if(m.kind==='slug'){const r=PIECES.slime_slug.art(m,s);if(r!==CONT)return r}/* slime_slug: src/creatures/bugs/slime_slug.js */
    if(m.kind==='locust'){const r=PIECES.locust.art(m,s);if(r!==CONT)return r}/* locust: src/creatures/bugs/locust.js */
    if(m.kind==='ant'){const r=PIECES.ant.art(s,m);if(r!==CONT)return r}/* ant: src/creatures/bugs/ant.js */
    if(m.kind==='moth'){const r=PIECES.ember_moth.art(m,s);if(r!==CONT)return r}/* ember_moth: src/creatures/bugs/ember_moth.js */
    if(false){const fl=Math.sin(t*40+m.ph);ctx.fillStyle='rgba(255,180,90,.55)';ctx.beginPath();ctx.ellipse(-s*.1,-s*.8,s*.9,s*(.35+.35*Math.abs(fl)),-.4,0,6.283);ctx.ellipse(-s*.1,s*.8,s*.9,s*(.35+.35*Math.abs(fl)),.4,0,6.283);ctx.fill();ctx.shadowColor='#ffb040';ctx.shadowBlur=10;ctx.fillStyle='#ffcf5a';ctx.beginPath();ctx.ellipse(0,0,s*.8,s*.35,0,0,6.283);ctx.fill();ctx.restore();return}
    const ph=m.step+m.ph,mv=Math.min(1,m.spd/1.2),lw=Math.max(1.3/dpr*.6,PIXS()*.65),body=m.kind==='sticky'?'#1a1d2a':m.kind==='acid'?'#151926':m.r>.25?'#1a2032':'#121726',dk='#07090f';
    const jl=(n,len,span,spread,lift)=>{ctx.strokeStyle=dk;ctx.lineWidth=lw;ctx.lineCap='square';ctx.beginPath();for(let k=0;k<n;k++){const f=n===1?0:k/(n-1)-.5,bx=f*len,sw=Math.sin(ph+k*1.9)*s*.35*mv;for(const sd of[-1,1]){const tw=sd*(k%2?1:-1),kx=bx+sw*tw*.5+f*s*spread*.4,ky=sd*(s*.5+span*.55),fx=bx+sw*tw+f*s*spread,fy=sd*(s*.4+span);ctx.moveTo(bx,sd*s*.3);ctx.lineTo(kx,ky-sd*lift);ctx.lineTo(fx,fy)}}ctx.stroke()};
    const blob=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,6.283);ctx.fill()};
    if(m.kind==='sticky'){jl(6,s*1.8,s*.35,.6,0);const pl=1+Math.sin(t*5+m.ph)*.06;for(let q=0;q<4;q++)blob(-s*.9+q*s*.55,0,s*.42*pl,s*(.62-q*.04)*pl,q%2?'#20253a':body);ctx.strokeStyle='#05060a';ctx.lineWidth=lw;ctx.beginPath();for(let q=1;q<4;q++){ctx.moveTo(-s*.9+q*s*.55-s*.27,-s*.55);ctx.lineTo(-s*.9+q*s*.55-s*.27,s*.55)}ctx.stroke();blob(s*1.25,0,s*.3,s*.3,dk);ctx.fillStyle='#9fb0d8';ctx.fillRect(s*1.3,-s*.12,lw,lw);ctx.fillRect(s*1.3,s*.08,lw,lw)}
    else if(m.kind==='acid'){jl(4,s*.9,s*.9,.9,s*.2);blob(-s*.25,0,s*1.05,s*.95,body);blob(-s*.35,-s*.3,s*.45,s*.25,'#20263a');ctx.strokeStyle='#05060a';ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(-s*1.1,0);ctx.lineTo(s*.5,0);ctx.stroke();blob(s*.85,0,s*.3,s*.25,dk);ctx.strokeStyle=dk;ctx.beginPath();ctx.moveTo(s*1.05,-s*.1);ctx.lineTo(s*1.5,-s*.25);ctx.moveTo(s*1.05,s*.1);ctx.lineTo(s*1.5,s*.25);ctx.stroke()}
    else{const big=m.r>.25;jl(4,s*1.1,s*(big?1.6:1.35),1.4,s*.3);blob(-s*.55,0,s*.85,s*.7,body);blob(-s*1.05,0,s*.45,s*.4,'#0d111c');blob(s*.35,0,s*.5,s*.45,'#1c2236');ctx.strokeStyle='#05060a';ctx.lineWidth=lw;ctx.beginPath();for(const q of[-.85,-.4])  {ctx.moveTo(q*s,-s*.6);ctx.lineTo(q*s,s*.6)}ctx.stroke();
      if(big){ctx.strokeStyle='#0a0d16';ctx.beginPath();for(let q=0;q<5;q++){const a=-2.4+q*.4;ctx.moveTo(-s*.55+Math.cos(a)*s*.8,Math.sin(a)*s*.65);ctx.lineTo(-s*.55+Math.cos(a)*s*1.15,Math.sin(a)*s*.95)}ctx.stroke()}
      blob(s*.95,0,s*.32,s*.3,dk);const aw=Math.sin(t*9+m.ph)*s*.3;ctx.strokeStyle=dk;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(s*1.15,-s*.1);ctx.lineTo(s*1.7,-s*.45+aw);ctx.lineTo(s*2.4,-s*.35+aw);ctx.moveTo(s*1.15,s*.1);ctx.lineTo(s*1.7,s*.45-aw);ctx.lineTo(s*2.4,s*.35-aw);ctx.moveTo(s*1.2,-s*.18);ctx.lineTo(s*1.45,-s*.05);ctx.moveTo(s*1.2,s*.18);ctx.lineTo(s*1.45,s*.05);ctx.stroke();ctx.fillStyle='#8a9cc8';ctx.fillRect(s*1.05,-s*.2,lw,lw);ctx.fillRect(s*1.05,s*.12,lw,lw)}
    ctx.restore()};
  /* the vector bugs (mite, big mite, sticky, acid, pill, slug) are drawn once per size, facing (16) and step (4) into a small hard-edged sprite and then just copied, like the helm, ram, flea and millipede sprites: a swarm costs a copy per bug, not a set of paths (Dec 5) */
  function vecSpr(m){const K=VEC_SPR[m.kind],s=m.r*TS,mv=m.spd>.15?1:0,ball=m.kind==='pill'&&m.ball>0?1:0,ai=((Math.round(m.h/6.283*16)%16)+16)%16,Q=1.5708,fr=((Math.floor((mv?m.step+m.ph:t*K+m.ph)/Q)%4)+4)%4,
    key=m.kind+'|'+Math.round(s*dpr*4)+'|'+Math.round(dpr*100)+'|'+ai+'|'+fr+'|'+mv+'|'+ball;let c=VSPR.get(key);if(c)return c;if(VSPR.size>4000)VSPR.clear();
    const S=2*Math.ceil(2.7*s*dpr)+4;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),u=fr*Q+.4,cx=X(m.x)*dpr,cy=Y(m.y)*dpr;g.setTransform(dpr,0,0,dpr,S/2-cx,S/2-cy);
    const mm=Object.assign({},m,{h:ai/16*6.283,step:u,ph:0,spd:mv?1.2:0,ball:ball?1:0}),sv=ctx,st=t;ctx=g;t=u/K;vecSpr.on=1;try{drawMite(mm)}finally{vecSpr.on=0;ctx=sv;t=st}
    const id=g.getImageData(0,0,S,S);alphaCut(id.data,96);g.putImageData(id,0,0);VSPR.set(key,c);return c}
  
  
  /* outdoors each crawler is drawn in its own row with the grass, the trees and the ledges' faces (drawGardenRow), like the player and the beetles: one up on a ledge stands over its face, one below it in front */
  const drawOneMite=m=>{const hc=m.hole&&holeClip(m.hole);if(m.larva){if(!(m.spr&&m.spr.e))drawLarva(m)/* in the air out of the head's mouth: drawn with the head (skullQueue) */}else if(m.kind==='milli'&&!m.skin){drawMilli(m);if(m.giant&&m.hp<m.max&&m.hp>0&&(drawMilli.row==null||drawMilli.row===Math.floor(m.y))){const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0);(draw.fbars||(draw.fbars=[])).push([gx0+Math.round((X(m.x)-gx0)/u)*u,gy0+Math.round((Y(m.y)-u*16-gy0)/u)*u,m.hp/m.max])/* a forest centipede: a life bar over its head once hurt */}}else{const pv=pitVis(m.x,m.y);if(pv>.02){if(pv<1)ctx.globalAlpha=pv;if(PO().bugs&&m.kind!=='flea'&&(m.hole||pv<1)){const s=(m.skin?SKIN_R[m.skin]:m.r)*TS;ctx.fillStyle='rgba(0,0,4,.5)';ctx.beginPath();ctx.ellipse(X(m.x),Y(m.y)+s*.35,s*1.6,s*1.15,0,0,6.283);ctx.fill()}drawMite(m.skin?skinView(m):m);ctx.globalAlpha=1}}if(hc)ctx.restore()};draw.miteFn=drawOneMite;
  draw.oneMite=drawOneMite;if(!gard&&!TILT.fl1)for(const m of mites)if(!m.fly&&vis(m.x,m.y)&&SEEN(m.x,m.y,m))drawOneMite(m);
  drawSupplyFloor();
  
  for(const f of folk){if(TILT.fl1)break;if(f.state==='saved'||!vis(f.x,f.y)||!SEEN(f.x,f.y,f))continue;const x=X(f.x),y=Y(f.y),s=TS*.3;
    if(f.state==='webbed'){const bw=TS*.9,u=Math.max(1,Math.round(TS/16)),by=y-u*29;if(f.free>0){ctx.strokeStyle='#efe6d8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-u*12,u*16,-1.571,-1.571+6.283*Math.min(1,f.free/1.5));ctx.stroke()}ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(x-bw/2,by,bw,4);ctx.fillStyle='#9fe6e0';ctx.fillRect(x-bw/2,by,bw*Math.max(0,f.hp/10),4);continue}
    if(f.state==='dead'){ctx.fillStyle='rgba(120,20,20,.55)';ctx.beginPath();ctx.ellipse(x,y,TS*.5,TS*.3,0,0,6.283);ctx.fill();continue}
    // the survivor: a chibi sprite at the player's proportions (creatures/npcs/survivor.js)
    survDraw(f)}
  // centipedes: pixel sprites, SNES-style
  if(!TILT.fl1)drawCents(vis);
  // beetles
  /* outdoors each beetle is drawn in its own row of the grass (drawGardenRow), like the player: the grass parts around it */const drawBeetles=(fade,only)=>{
  for(const b of only?[only]:beetles){if(!vis(b.x,b.y,3)||!SEEN(b.x,b.y,b))continue;if(!fhTint.in&&flameLit(b)){fhTint(b,()=>drawBeetles(fade,b),TS*.62*(b.big||1)*1.3,1.5);continue}if(fade)ctx.globalAlpha=Math.min(1,Math.max(.55,lightLv(b.x,b.y)*1.4));const s=TS*.62*(b.big||1);
    {const Rr=Math.max(4,Math.round(s*.82*dpr)),ai=((Math.round(b.face/6.283*16)%16)+16)%16,fr=b.state==='charge'||b.state==='walk'&&b.v>.15?Math.floor(b.stp||0)%4:b.state==='aim'?(Math.floor(t*(b.aimT<=RB.lock?16:7))%2?1:0)/* pawing the ground */:0,jx=b.state==='aim'&&b.aimT<=RB.lock?(Math.floor(t*40)%2?1:-1):0/* trembling, its line set */,sp=rhinoSprite(Rr,ai,fr),w=sp.width/dpr,x0=Math.round((X(b.x)-w/2+jx*Math.max(1,TS/16))*dpr)/dpr,y0=Math.round((Y(b.y)-w/2)*dpr)/dpr;if(NESA){nesCrit(b,()=>ctx.drawImage(sp,x0,y0,w,w),w*.75,{flash:b.flash>0&&Math.floor(t*14)%2===0});}else ctx.drawImage(sp,x0,y0,w,w);if(NESA){}else if(b.flash>0){ctx.save();ctx.globalAlpha=.7;ctx.drawImage(redTint(sp),x0,y0,w,w);ctx.restore()}else if(b.state==='stun'){ctx.save();ctx.globalAlpha=.25+.15*Math.sin(t*10);ctx.drawImage(redTint(sp),x0,y0,w,w);ctx.restore()}}
    if(b.state==='stun'){for(let k=0;k<3;k++){const a=t*4+k*2.09;ctx.fillStyle='#ffcf5a';ctx.beginPath();ctx.arc(X(b.x)+Math.cos(a)*TS*.55,Y(b.y)-TS*.75+Math.sin(a)*TS*.18,TS*.09,0,6.283);ctx.fill()}}
    if(!window.NOBAR&&(b.queen||b.mini||b.hp<b.max)){const bw=TS*1.3*Math.max(1,(b.big||1)*.75),by=Y(b.y)-TS*(.45+.6*(b.big||1));ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(X(b.x)-bw/2,by,bw,5);barFill(X(b.x)-bw/2,by,bw*Math.max(0,b.hp/b.max),5)}}
  ctx.globalAlpha=1};if(!CYM&&!TILT.fl1)drawBeetles(0);draw.beetlesFn=drawBeetles;
  // spiders + bombardiers
  drawSpiders(vis);
  if(mother&&vis(mother.x,mother.y,3)){const M=mother,px=X(M.x),py=Y(M.y),pu=1+Math.sin(t*9)*.06;ctx.fillStyle='rgba(20,12,8,.55)';ctx.beginPath();ctx.ellipse(px,py,TS*1.2*pu,TS*.85*pu,0,0,6.283);ctx.fill();ctx.fillStyle=M.stun>0?'#242a3a':'#181e30';ctx.beginPath();ctx.ellipse(px,py-TS*.12,TS*.8*pu,TS*.55*pu,0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(10,6,4,.8)';ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<7;k++){const a=k*.9+Math.sin(t+k)*.2;ctx.moveTo(px,py-TS*.12);ctx.lineTo(px+Math.cos(a)*TS*1.3,py+Math.sin(a)*TS*.95)}ctx.stroke();if(M.stun<=0&&Math.hypot(P.x-M.x,P.y-M.y)<5){ctx.fillStyle='#ff3a4a';for(const sd of[-1,1]){ctx.beginPath();ctx.arc(px+sd*TS*.22,py-TS*.22,TS*.06,0,6.283);ctx.fill()}}}
  for(const q of pools){if(!vis(q.x,q.y,2))continue;const al=Math.min(1,q.life)*.62,px=X(q.x),py=Y(q.y);ctx.fillStyle=`rgba(214,255,40,${al})`;ctx.beginPath();for(const[a,b,r]of q.blobs){ctx.moveTo(px+a*q.r*TS+r*q.r*TS,py+b*q.r*TS);ctx.arc(px+a*q.r*TS,py+b*q.r*TS,r*q.r*TS,0,6.283)}ctx.fill();ctx.fillStyle=`rgba(250,255,170,${al*.6})`;for(const[a,b,r]of q.blobs){ctx.beginPath();ctx.arc(px+a*q.r*TS-r*q.r*TS*.3,py+b*q.r*TS-r*q.r*TS*.3,r*q.r*TS*.25,0,6.283);ctx.fill()}}
  for(const g of globs){if(!SEEN(g.x,g.y))continue;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(X(g.x),Y(g.y),TS*.12,TS*.07,0,0,6.283);ctx.fill();ctx.fillStyle='#e8ff3a';ctx.beginPath();ctx.arc(X(g.x),Y(g.y)-g.z*TS,TS*.13,0,6.283);ctx.fill()}
  if(draw.fbars)draw.fbars.length=0;
  drawFoes(vis);
  for(const w of webs){ctx.fillStyle='#efe6d8';ctx.beginPath();ctx.arc(X(w.x),Y(w.y),TS*.16,0,6.283);ctx.fill();ctx.strokeStyle='rgba(239,230,216,.4)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X(w.x),Y(w.y));ctx.lineTo(X(w.x-w.vx*.08),Y(w.y-w.vy*.08));ctx.stroke()}
  ctx=mctx;if(ecx._d){let id=null;try{id=ecx.getImageData(0,0,ec.width,ec.height)}catch(e){}if(id&&id.data){alphaCut(id.data,96);ecx.putImageData(id,0,0)}ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(ec,0,0);ctx.restore()}
  drawSpray(vis);
  // fliers over everything on the ground
  // fire + fumes
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;if(fire[k]<=0&&gas[k]<=0)continue;const x=X(i),y=Y(j);
    if(gas[k]>0){const al=Math.min(.16,gas[k]*.035),ph=t*.6+k*1.37,cx=x+TS/2+Math.sin(ph)*TS*.35,cy=y+TS/2+Math.cos(ph*.8)*TS*.25;ctx.save();if(NESA)ctx.globalCompositeOperation='overlay';/* nes: the fumes tint what they lie over but never lift black (the floor's joints, outlines): overlay leaves black black */ctx.translate(cx,cy);ctx.rotate(ph*.5+k);ctx.scale(1.7,.6);const g=ctx.createRadialGradient(0,0,0,0,0,TS*.75);g.addColorStop(0,`rgba(175,140,200,${NESA?Math.min(.4,al*2.5):al})`);g.addColorStop(.6,`rgba(150,115,180,${(NESA?Math.min(.4,al*2.5):al)*.5})`);g.addColorStop(1,'rgba(140,110,170,0)');ctx.fillStyle=g;ctx.fillRect(-TS*.75,-TS*.75,TS*1.5,TS*1.5);ctx.restore()}}
  if(P.reachFx>0){const c=FL_COL[P.flame-1];ctx.strokeStyle=`rgba(${c},${Math.min(.8,P.reachFx*.5)})`;ctx.setLineDash([6,6]);ctx.lineWidth=3;ctx.beginPath();ctx.arc(X(P.x),Y(P.y),flameR()*TS,t*2,t*2+6.283);ctx.stroke();ctx.setLineDash([])}
  // whip
  if(P.wh){const w=P.wh,WR=whipR(),nseg=P.whip+5,a=w.a,ca=Math.cos(a),sa=Math.sin(a),pts=[];
    for(let k=0;k<=nseg;k++){const f=k/nseg;let x,y;
      if(w.t<.12){const p=w.t/.12,ang=a+Math.PI*(.55+.45*p)-f*1.3*(1-p*.4),rr=.35+f*1.5;x=P.x+Math.cos(ang)*rr;y=P.y+Math.sin(ang)*rr}
      else if(w.t<.26){const p=Math.min(1,(w.t-.12)/.09),L=WR*(1-Math.pow(1-p,3)),wave=Math.sin(f*7-w.t*55)*.55*(1-p)*f;x=P.x+ca*L*f-sa*wave;y=P.y+sa*L*f+ca*wave}
      else{const p=(w.t-.26)/.16,L=WR*(1-p*.8),sag=Math.sin(f*Math.PI)*.7*p;x=P.x+ca*L*f-sa*sag;y=P.y+sa*L*f+ca*sag}pts.push([x,y])}
    ctx.strokeStyle='#1e0f08';ctx.lineWidth=TS*.13;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();pts.forEach(([x,y],k)=>k?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)));ctx.stroke();ctx.lineCap='butt';ctx.lineJoin='miter';
    for(let k=1;k<=nseg;k++){const[x,y]=pts[k],[px,py]=pts[k-1],an=Math.atan2(y-py,x-px),r=TS*(.16-k/nseg*.05);ctx.save();ctx.translate(X(x),Y(y));ctx.rotate(an);
      ctx.strokeStyle='#1a0d08';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(-r*.6,-r*1.8);ctx.moveTo(0,r);ctx.lineTo(-r*.6,r*1.8);ctx.stroke();
      if(k===nseg){ctx.fillStyle='#e8d0a0';for(const q of[-1,0,1]){ctx.beginPath();ctx.moveTo(0,q*r*.4-r*.2);ctx.lineTo(r*2.2,q*r*.9);ctx.lineTo(0,q*r*.4+r*.2);ctx.closePath();ctx.fill()}}
      else{ctx.fillStyle='#5a3e2c';ctx.beginPath();ctx.ellipse(0,0,r*1.1,r,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,220,180,.25)';ctx.beginPath();ctx.ellipse(-r*.2,-r*.4,r*.5,r*.2,0,0,6.283);ctx.fill()}ctx.restore()}}
  for(const f of fog){if(!vis(f.x,f.y)||!SEEN(f.x,f.y))continue;ctx.fillStyle=`rgba(${f.c},${(f.fl?.6:f.smoke?.5:.28)*f.life/f.max})`;ctx.beginPath();ctx.arc(X(f.x),Y(f.y),f.r*TS,0,6.283);ctx.fill()}
  // player
  if(P.webbed>0||P.snare){ctx.strokeStyle=`rgba(239,230,216,${P.snare?.85:Math.min(.9,P.webbed)})`;ctx.lineWidth=1.3;ctx.beginPath();for(let k=0;k<7;k++){const a=k/7*6.283;ctx.moveTo(X(P.x)+Math.cos(a)*TS*.55,Y(P.y)+Math.sin(a)*TS*.55);ctx.quadraticCurveTo(X(P.x),Y(P.y),X(P.x)+Math.cos(a+2.4)*TS*.55,Y(P.y)+Math.sin(a+2.4)*TS*.55)}ctx.stroke()}
  if(P.st>.15||P.glue){const n=P.glue?6:3;ctx.strokeStyle=`rgba(230,170,70,${P.glue?.9:.6})`;ctx.lineWidth=1.5;ctx.beginPath();for(let k=0;k<n;k++){const a=k/n*6.283+t,bx=X(P.x)+Math.cos(a)*TS*.2,by=Y(P.y)+TS*.3,ex=bx-P.vx*TS*.06+Math.cos(a)*TS*(P.glue?.55:.3),ey=by+TS*(P.glue?.25:.15)+Math.sin(a*2)*TS*.1;ctx.moveTo(bx,by);ctx.quadraticCurveTo((bx+ex)/2,Math.max(by,ey)+TS*.12,ex,ey)}ctx.stroke()}
  heroSet();const tSv=ctx;if(TILT.k>0){/* tilted, he is only on his own card: this plain copy goes to a scratch layer (it still sets him up for the lit one) */const c=draw.tScr||(draw.tScr=document.createElement('canvas'));if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height}ctx=c.getContext('2d');ctx.setTransform(tSv.getTransform())}if(TILT.k>0||!((L1M||P.onShell||mountRider())&&l1Lift(P.x,P.y)>0)){/* tilted, the scratch copy always draws, lifted too: it is what turns him (plFacing) */if((gard||CRY)&&P.wd>.08){/* wading (forest, crypt): this plain copy is cut at the waterline too, or his legs show through under the lit one (owner, Dec 9) */const ua=Math.max(1,Math.round(TS/16)),wl=Y(P.y)+ua*(6-4.5*Math.min(1,P.wd*1.15)-4.5*Math.max(0,P.wd-1));ctx.save();ctx.beginPath();ctx.rect(-1e5,-1e5,2e5,wl+1e5);ctx.clip();withFrontFurn(drawPlayerK);ctx.restore()}else withFrontFurn(drawPlayerK)}ctx=tSv;// lifted (a stair, the chancel): only the lit copy draws, at its height
  drawTblFall(vis);for(const d of debris){if(!vis(d.x,d.y)||!SEEN(d.x,d.y))continue;ctx.save();ctx.translate(X(d.x),Y(d.y)-d.z*TS*.35);ctx.rotate(d.spin);ctx.fillStyle=d.c;ctx.fillRect(-d.s*TS/2,-d.s*TS/2,d.s*TS,d.s*TS);ctx.restore()}
  const drawRingsOf=RS=>{for(const w of RS){if(NESA){/* nes: a ring of art pixels, no blending; a fire-coloured ring steps down FIRE4 as it fades and breaks up */const g=Math.max(1,Math.round(TS*dpr/16)),u=g/dpr,R=w.r*TS,n=Math.max(8,Math.round(R*6.283/u)),cc=(w.c||'255,176,112').split(',').map(Number),fi=cc[0]>=240&&cc[1]>=140&&cc[2]<cc[1],L=w.life,th=w.slow?2:1;
    ctx.fillStyle=fi?FIRE4H[L>.32?3:L>.2?2:L>.1?1:0]:`rgb(${cc.join(',')})`;ctx.beginPath();for(let q=0;q<n;q++){if(L<.25&&(q%3===0||(L<.12&&q%3===1)))continue;const a=q/n*6.283,px=Math.round((X(w.x)+Math.cos(a)*R)*dpr/g)*g/dpr,py=Math.round((Y(w.y)+Math.sin(a)*R)*dpr/g)*g/dpr;ctx.rect(px,py,u,u*th)}ctx.fill();continue}ctx.strokeStyle=`rgba(${w.c||'255,176,112'},${Math.min(1,w.life*1.4)})`;ctx.lineWidth=w.slow?6:3;ctx.beginPath();ctx.arc(X(w.x),Y(w.y),w.r*TS,0,6.283);ctx.stroke()}};draw.rings=drawRingsOf;drawRingsOf(rings.some(w=>w.lf)?rings.filter(w=>!w.lf):rings)/* rings up on the tower top: after the depth pass (towerFxFront) */;
  for(const p of parts){if(!vis(p.x,p.y)||!p.keep&&!SEEN(p.x,p.y))continue;/* spores puff right round him: always seen */if(tfSkipPart(p))continue;/* tilted, a spore is its own card in the air (tfAir) */drawPart(p)}ctx.globalAlpha=1;
  ctx.restore();
  pfmLap('  ground things');drawLights(i0,i1,j0,j1,vis);pfmLap('  lights');
  drawGlints(vis);if(NESA&&!gard)nesMoths(vis);/* outdoors they go on after the wall pass, over the grass */
  ctx.save();ctx.translate(shx,shy);if(HLT)hlRimQ();drawWaterGlint(i0,i1,j0,j1);drawPitDark(i0,i1,j0,j1);
  /* the cracks: drawn after the light layer, so they stay pure black (no torch warmth or haze on them) and their eyes red. The player's lit copy still draws over them */
  drawNests(vis);
  // flame stream
  depthQueue([]);wdQueue(vis);ladQueue(vis);twInQueue(vis);crumQueue(vis);cryptBellQueue(vis);cryptFlotQueue(vis);cryptAltarQueue(vis);for(const cv of draw.bh||[])draw.dq.push([cv.y+cv.h-.05,()=>drawCover(cv),cv.x+cv.w/2,cv.y+cv.h-.05]);for(const[i,j,k]of draw.bq||[])draw.dq.push([j+.95,()=>{const x=X(i),y=Y(j);drawFurn(x,y,i,j,k);drawBurn(x,y,k);if(furnStands(k))furnDark(i,j,x,y)},i+.5,j+.95]);fjQueue();if(MOD('orbit'))for(const e of emberPos())draw.dq.push([depthRow(e[0],e[1]),()=>modDraw(e),e[0],e[1]]);npcQueue(vis);ghoulQueue(vis);bodyQueue(vis);bogFoeQueue(vis);mountQueue(vis);rollerQueue(vis);skullQueue(vis);skGasQueue(vis);cndQueue(vis);if(CRM)for(const d of drops)if(d.kind==='mod'&&!d.hid&&!d.mat&&vis(d.x,d.y)&&SEEN(d.x,d.y,d))draw.dq.push([depthRow(d.x,d.y)+.3,()=>drawPickOrb(d),d.x,d.y]);skBugQueue(vis);flSplashQueue();if(PUBM&&PUB)pubQueue();if(RIDE)rideQueue(vis);else if(STUDIO&&(STUDIO_SUBJECTS[STUDIO.subj]||[])[1]==='pub')pubStudioQueue();if(APM||abFront())apRailQueue(vis);for(const c of chokes)if(c.kind==='duck'&&c.st==='choke'){const k=c.gap;draw.dq.push([((k/W)|0)+1,()=>drawLintel(c),k%W+.5,((k/W)|0)+.9])}
  if(!CYM)for(const r of rainbows)if(vis(r.x,r.y)){let row=depthRow(r.x,r.y);for(const n of nests)if(NESTB(n)&&r.x>n.tx-3.2&&r.x<n.tx+4.2&&r.y>n.ty-2.8&&r.y<n.ty+1.1)row=Math.max(row,n.ty+1);draw.dq.push([row,()=>drawRainbow(r),r.x,r.y])}   /* indoors the fliers go in the wall pass at their own row (depth rule): over the wall behind them, under a wall in front of them */if(!CYM)for(const m of mites)if(m.fly&&vis(m.x,m.y)&&SEEN(m.x,m.y,m)){const lv=Math.min(1,lightLv(m.x,m.y)*1.4);if(lv<.04)continue;draw.dq.push([depthRow(m.x,m.y),()=>{ctx.globalAlpha=lv;drawMite(m);ctx.globalAlpha=1},m.x,m.y])}draw.boom=drawBoom;for(const b of booms)if(!b.lf)draw.dq.push([depthRow(b.x,b.y)+.5,()=>drawBoom(b),b.x,b.y]);
  if(P.shield>0){const px=X(P.x),py=Y(P.y),RR=TS*1.5,u=Math.max(1,Math.round(TS/16)),fade=Math.min(1,P.shield/.5),blink=P.shield<Math.min(2.5,(P.shMax||12)*.3)&&Math.floor(t*8)%2;ctx.save();ctx.globalCompositeOperation='lighter';
    const COL=['232,244,255','185,168,255','255,217,240','255,232,160'],hsh=q=>{const x=Math.sin(q*127.1)*43758.5;return x-Math.floor(x)};
    for(let q=0;q<120;q++){const sp=(hsh(q)<.5?1:-1)*(.6+hsh(q+7)*1.1),a=q/120*6.283+t*sp,rr=RR*(.86+hsh(q+3)*.22)+Math.sin(t*3+q)*u,x=Math.round((px+Math.cos(a)*rr)/u)*u,y=Math.round((py+Math.sin(a)*rr*.92)/u)*u,tw=.5+.5*Math.sin(t*(4+hsh(q+11)*6)+q*2.3),al=(blink?.3:1)*fade*(.4+.6*tw);
      ctx.fillStyle=`rgba(${COL[q%4]},${al.toFixed(2)})`;ctx.fillRect(x,y,u,u);if(tw>.85&&q%3===0){ctx.fillRect(x-u,y,u,u);ctx.fillRect(x+u,y,u,u);ctx.fillRect(x,y-u,u,u);ctx.fillRect(x,y+u,u,u)}}
    for(let q=0;q<22;q++){const ph=(t*.8+hsh(q+20))%1,a=hsh(q+30)*6.283+t*.3,rr=RR*(.95-ph*.3),x=Math.round((px+Math.cos(a)*rr)/u)*u,y=Math.round((py+Math.sin(a)*rr*.92-ph*TS*.6)/u)*u;ctx.fillStyle=`rgba(${COL[q%4]},${((1-ph)*.7*fade).toFixed(2)})`;ctx.fillRect(x,y,u,u)}
    ctx.restore()}
  if(!SWD())drawSwordFx();/* the held sword's swoosh goes on with him, after the light (drawPlayerLit) */
  for(const c of cracks){const x=X(c.x),y=Y(c.y),k=c.life/.22;ctx.strokeStyle=`rgba(255,250,230,${k})`;ctx.lineWidth=2;ctx.beginPath();for(let q=0;q<8;q++){const a=q*.785+t*3;ctx.moveTo(x+Math.cos(a)*TS*.15,y+Math.sin(a)*TS*.15);ctx.lineTo(x+Math.cos(a)*TS*(.35+.4*k),y+Math.sin(a)*TS*(.35+.4*k))}ctx.stroke()}
  if(!(TILT.act&&TILT.free))drawRims(vis)/* tilted, bugs stand on cards: their rims would lie on the ground image as ghosts */;
  /* fliers: outdoors after the wall pass so they read over the grass (indoors they are queued by row, see depthQueue) */const drawFliers=()=>{
  if(CYM)for(const m of mites)if(m.fly&&vis(m.x,m.y)&&SEEN(m.x,m.y,m)&&gInMap(m.x,m.y)){const lv=Math.min(1,Math.max(.45,lightLv(m.x,m.y)*1.4));if(lv<.04)continue;ctx.globalAlpha=lv;drawMite(m);ctx.globalAlpha=1}
  if(CYM)for(const r of rainbows)if(vis(r.x,r.y))drawRainbow(r)};if(!CYM)drawFliers();
  if(L1M)drawL1Haze(vis);pfmLap('  more ground');if(!tiltBegin())beginWallLayer();drawWalls(i0,i1,j0,j1);pfmLap('  rows');ctx=TILT.on||TILT.bbOn?tiltEnd():wallMain;pfmLap('  tilt 3d');/* the tilt camera (src/render/tilt-cam.js) */if(CRM)cryptSouthVeil();if(CYM&&gard){const u=Math.max(1,Math.round(TS/16)),px=Math.round(X(P.x)/u),py=Math.round((Y(P.y)-TS*.5)/u);for(const[rx,ry,a]of[[11,13,.12],[8,10,.12],[5,7,.12]]){ctx.fillStyle=`rgba(0,2,12,${a})`;for(let j=-ry;j<=ry;j++){const hw=Math.round(rx*Math.sqrt(1-(j/ry)*(j/ry)));if(hw>0)ctx.fillRect((px-hw)*u,(py+j)*u,hw*2*u,u)}}}// a stepped pixel halo so he reads against the grass
  drawHearths(i0,i1,j0,j1,h=>h.ty>=draw.hjE);
  // walls standing over a drop keep going down: the same stonework continues into the abyss and fades out
  if(pit){const D=4;ctx.imageSmoothingEnabled=false;for(let j=j0-D;j<=j1;j++)for(let i=i0;i<=i1;i++){if(j<0)continue;const k=i+j*W,v=solid[k];if(!(v===1||v===6)||!pit[k+W])continue;const x=X(i),yb=Y(j)+TS,B=shadeAt(i+.5,j+1.3),lit=1-(1-B)*DK88;
    let d=0;while(d<D&&pit[k+W*(1+Math.floor(d))]){const step=.25;wallTexCol(i,j+1+d,j+1+d+step,x,yb,j+1);const fade=Math.pow(Math.max(0,1-(d+step/2)/D),1.4);ctx.fillStyle=`rgba(0,1,6,${(1-lit*fade).toFixed(3)})`;ctx.fillRect(x,Math.round(yb+d*TS),TS,Math.ceil(step*TS));d+=step}}}
  drawDoorways(vis);
  drawClosets(i0,i1,j0,j1);
  if(draw.late&&draw.late.length){for(const f of draw.late)f();draw.late.length=0}if(gard&&gard.mist){const sv=ctx;ctx.save();ctx.imageSmoothingEnabled=false;gDrawMist(0,i0,i1,1);ctx.restore();ctx=sv}/* the mist at the doors goes on after them, so it hangs in front of the wall's foot */
  if(wallMain)ctx=wallMain;endWallLayer();if(!STB())drawBalcView();depthSpill();/* moths fly: outdoors over the grass and everything on the ground */
  
  for(const b of wallBugs){if(!vis(b.x,b.j,3)||!SEEN(b.x,b.j+1.05,b))continue;const x=X(b.x),y=Y(b.j)+TS-b.v*TS,s=TS*.14,a=Math.atan2(-b.vy,b.vx)||-1.57,w=Math.sin(b.step+b.ph)*s*.4,B=shadeAt(b.x,b.j+1.3);ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=.35+B*.65;ctx.strokeStyle='#05040a';ctx.lineWidth=1;legs(s,w,3,1.4);ctx.fillStyle='#0c0a14';ctx.beginPath();ctx.ellipse(0,0,s*1.2,s*.75,0,0,6.283);ctx.fill();ctx.fillStyle=`rgba(140,160,255,${.25*B})`;ctx.beginPath();ctx.ellipse(-s*.2,-s*.25,s*.5,s*.2,0,0,6.283);ctx.fill();ctx.restore()}
  if(BF)drawBossBody(0);
  {let clipY=null;if(lvl){const pk=Math.floor(P.x)+Math.floor(P.y)*W;if(lvl[pk]!==2&&!stair[pk]){const pj=Math.floor(P.y);for(let i=Math.floor(P.x)-1;i<=Math.floor(P.x)+1;i++){const kk=i+(pj+1)*W;if(lvl[kk]===2&&!stair[kk]&&Math.abs(i+.5-P.x)<1.1)clipY=Y(pj+1)+Math.max(1,Math.round(TS/16))}}}if(P.lad&&P.lad.z<0)clipY=Y(P.lad.L.hy+1)/* down in the hatch: only what's above its lip shows */;
   const pwY=(P.grabbed||P.fly||!(P.wd>.08))?null:pWaterY(P.wd),drawPW=()=>{drawPW0();bogLPCarry()/* the plank in his arms: drawn on the world like the planks on the ground, not through his own light pass */},drawPW0=()=>{if(TILT.on||TILT.bbOn)return/* tilted: he is on his own card */;if(pwY==null)return drawPlayerLit();ctx.save();ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,pwY+1e4);ctx.clip();try{drawPlayerLit()}finally{ctx.restore()}}/* the waterline cuts all of him (arms, cloak, their light), not one layer: waist deep, the rest showed through as a pale patch */;
   const tC=TILT.on||TILT.bbOn/* tilted: the beetle is on his card (mountWith) */;if(!tC)mountUnder()/* the beetle he rides: right under him, after the depth pass */;if(P.grabbed||P.fly){}else if(clipY!==null){ctx.save();ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,clipY+1e4);ctx.clip();withFrontFurn(drawPW);ctx.restore()}else withFrontFurn(drawPW);hlBridgeFront();if(!tC)mountOver();rideFront();npcFront();ghoulFront();skullFront();towerFxFront();dfbFront();ghoulFlameOver();chokeOver()}
  drawSupplyFront();
  if(BF)drawBossBody(1);
  if(P.grabbed||P.fly){const z=(P.z||0)*TS,px=X(P.x),py=Y(P.y);ctx.fillStyle=`rgba(0,0,0,${(.45/(1+(P.z||0))).toFixed(2)})`;ctx.beginPath();ctx.ellipse(px,py,TS*.35,TS*.14,0,0,6.283);ctx.fill();ctx.save();ctx.translate(px,py-z-TS*.3);ctx.rotate(P.fly?P.spin:Math.sin(t*20)*.15);ctx.translate(-px,-py+TS*.3);drawPlayerLit();ctx.restore()}
  // your flame stream reads over the boss: where it crosses the body, draw it again on top
  if(BF&&!FJ.empty){const c=cents.find(q=>q.queen&&!q.dead);if(c&&!c.segs.every(q=>q.hidden)){const rr=TS*SEGR*(c.sz||1)*1.15;ctx.save();ctx.beginPath();for(const sg of c.segs){if(sg.hidden)continue;const x=X(sg.x),y=Y(sg.y);ctx.moveTo(x+rr,y);ctx.ellipse(x,y,rr,rr,0,0,6.283)}ctx.clip();ctx.imageSmoothingEnabled=false;
    fjDraw();ctx.restore()}}
  if(BF&&P.swordT>0&&!SWD())drawSwordFx();
  if(BF)drawBossAir(vis);if(chands.length)drawChandAir(chands,vis,Math.max(1,Math.round(TS/16)));
  if(L1M&&drawL1Flights.front)for(const f of drawL1Flights.front)if(P.x>f.x0-.5&&P.x<f.x1+.5&&P.y>f.y0-.5&&P.y<f.y1){const near=f.pts.filter(([x])=>Math.abs(x-P.x)<1.3);if(near.length>1)drawRail(near,false)}
  if(colAt&&L1C.length){for(const S of L1C)if(supportBehind(S))drawSupport(S)}else{const pj=Math.floor(P.y),pi2=Math.floor(P.x);for(let j=pj+1;j<=pj+8&&j<H;j++)for(let i=pi2-1;i<=pi2+1;i++)if(i>=0&&i<W&&(solid[i+j*W]===7||halfAt(i+j*W))){const h=wallH[i+j*W]||3;if(P.y>=j+1-h-1.2)drawColumnAt(i,j)}}
  if(lvl){const pk=Math.floor(P.x)+Math.floor(P.y)*W;if(lvl[pk]!==2&&!stair[pk]){const pj=Math.floor(P.y);for(let j=pj+1;j<=pj+2;j++)for(let i=Math.floor(P.x)-2;i<=Math.floor(P.x)+2;i++){if(i<0||j>=H)continue;drawRailTile(i,j,'front')}}}
  compositeWallLayer();if(CYM)drawFliers();
  // anything standing just south of a wall is in FRONT of that wall's base: re-lay the bug/character layer (and its darkness) over the wall's bottom tile
  drawWallFront(i0,i1,j0,j1);
  drawFireOverWalls(i0,i1,j0,j1);
  if(gard&&gard.forest&&!(TILT.act&&TILT.free&&tglOk()))fCanopy(j0,j1)/* tilted, the south edge's treetops stand in the 3D view (tglFount) */;if(NESA&&gard&&!(TILT.act&&TILT.free))nesMoths(vis,0)/* moths fly over everything, the canopy too (tilted, each moth is a card in front of all: tfAir) */;/* the crags are open: no canopy, their edge crags (crgEdge) *//* the forest's canopy over its edges, over every layer (src/outdoors/forest-canopy.js) */
  drawFlSplash();/* fire splashing on big enemies, over their bodies */
  dtrOver(drawPlayerLit);/* going through a door to another map: the world goes black round him and the door */
  // foe health bars are read-outs, not part of the body: drawn after the walls so a wall never hides them
  /* rhino beetles: no charge line or marker; you read the charge from its body and its sound */
  if(draw.fbars){if(TILT.bbOn)tfBarsKeep();else for(const[x,y,k,w0]of draw.fbars)fbarDraw(x,y,k,w0);draw.fbars.length=0}
  if(gard&&gard.striders&&!window.NOBAR)for(const S of gard.striders)if(S.big&&!S.dead&&S.hp<S.max){/* the big strider's bar: half a normal enemy's, once it's hurt */const bw=TS*.6,x=X(S.x),y=Y(S.y)-TS*.9,k=Math.max(0,S.hp/S.max);if(TILT.bbOn)(TILT.bars||(TILT.bars=[])).push([S.x,S.y,x-X(S.x),y-Y(S.y),k,bw]);else fbarDraw(x,y,k,bw)}
  pfmLap('  after rows');tiltDone();ctx.restore();pfmLap('  tilt done');
  if(!(TILT.act&&TILT.free))/* tilted, the map's edge is in the 3D view: a black band here would be laid over it */{const ex0=X(0)+shx,ex1=X(W)+shx;ctx.fillStyle='#000';if(ex0>0)ctx.fillRect(0,0,ex0,VH);if(ex1<VW)ctx.fillRect(ex1,0,VW-ex1,VH)}
  if(flashA>0&&!NESA){ctx.fillStyle=`rgba(255,245,225,${flashA})`;ctx.fillRect(0,0,VW,VH)}/* nes: no see-through white wash over the screen (it read as a purple veil); the blast's own light does the work */
  if(redA>0){const g=ctx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.25,VW/2,VH/2,Math.max(VW,VH)*.75);g.addColorStop(0,'rgba(120,0,0,0)');g.addColorStop(1,`rgba(140,0,0,${Math.min(.85,redA*1.6)})`);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH)}
  const wctx=ctx;ctx=hctx;ctx.setTransform(hdpr,0,0,hdpr,0,0);ctx.clearRect(0,0,VW,VH);viewPanels(ctx);bfBar();drawBossBars()/* a read-out across the foot of the view, on the HUD like the boss fight's own bar: the world canvas goes through the tilt and the palette pass */;
  ctx.save();{const zs=ZOOM.s||1;ctx.translate(VW/2,VH/2);ctx.scale(zs,zs);ctx.translate(-VW/2,-VH/2)}/* the frame under it is scaled about its middle: the words over the world follow */ctx.translate(shx,shy);
  pmNpcSays();deepNote();for(const f of folk){if(!f.say||f.sayT<=0||f.state==='dead'||f.state==='saved')continue;const fx=X(f.x),a=Math.min(1,f.sayT*2);ctx.save();ctx.globalAlpha=a;npcSay(f.say,fx,Y(f.y));ctx.restore()}
  actTick();
  ctx.textAlign='center';for(const x of texts){ctx.globalAlpha=Math.min(1,x.life*2);ctx.font=`900 ${x.size}px Cinzel,serif`;ctx.lineWidth=4;ctx.strokeStyle='#14110f';ctx.strokeText(x.s,X(x.x),Y(x.y));ctx.fillStyle=x.c;ctx.fillText(x.s,X(x.x),Y(x.y))}ctx.globalAlpha=1;
  ctx.restore();evtDraw(ctx);
  // off-screen markers for active nests
  const VX0=VIEW.on?VIEW.x:0,VY0=VIEW.on?VIEW.y:40,VX1=VIEW.on?VIEW.x+VIEW.w:VW,VY1=VIEW.on?VIEW.y+VIEW.s:VH;/* the markers keep inside the game's view */
  for(const n of nests){if(n.state!=='active')continue;const[sx,sy]=zoomOut(X(n.fx),Y(n.fy));if(sx>VX0+20&&sx<VX1-20&&sy>VY0+20&&sy<VY1-20)continue;
    const a=Math.atan2(sy-VH/2,sx-VW/2),ex=clamp(VW/2+Math.cos(a)*VW,VX0+26,VX1-26),ey=clamp(VH/2+Math.sin(a)*VH,VY0+26,VY1-26);ctx.save();ctx.translate(ex,ey);ctx.rotate(a);ctx.fillStyle=n.state==='active'?'#ff5a4a':'#ffcf5a';ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-7,-8);ctx.lineTo(-7,8);ctx.closePath();ctx.fill();ctx.restore()}
  // off-screen marker for the cart while a bug is at it: pulsing red, CART!
  {const al=state==='play'?cartAlert():0;if(al){const[sx,sy]=zoomOut(X(CART.x),Y(CART.y));if(!(sx>VX0+20&&sx<VX1-20&&sy>VY0+20&&sy<VY1-20)){
    const a=Math.atan2(sy-VH/2,sx-VW/2),ex=clamp(VW/2+Math.cos(a)*VW,VX0+30,VX1-30),ey=clamp(VH/2+Math.sin(a)*VH,VY0+30,VY1-30),r=al>1;ctx.save();ctx.translate(ex,ey);ctx.globalAlpha=r?.6+.4*Math.sin(t*9):.85;
      ctx.rotate(a);ctx.fillStyle='#ff5a4a';ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-10);ctx.lineTo(-8,10);ctx.closePath();ctx.fill();ctx.rotate(-a);
      ctx.font='800 13px Inter,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#14110f';const lx=-Math.cos(a)*34,ly=-Math.sin(a)*24+4;ctx.fillStyle='#ff5a4a';ctx.strokeText('CART!',lx,ly);ctx.fillText('CART!',lx,ly);ctx.restore()}}}
  if(joy){ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(joy.sx,joy.sy,50,0,6.283);ctx.stroke();const jx=joy.x-joy.sx,jy=joy.y-joy.sy,l=Math.hypot(jx,jy),k=l>50?50/l:1;ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.arc(joy.sx+jx*k,joy.sy+jy*k,20,0,6.283);ctx.fill()}
  // HUD
  {const B=document.body.classList,pz=state==='paused',pl=state==='play';if(B.contains('pz')!==pz)B.toggle('pz',pz);if(B.contains('pl')!==pl)B.toggle('pl',pl)}/* the mouse arrow turns pale while paused */
  INV.items=[];invDim(ctx);
  const hdx=HUDX;if(hdx){ctx.save();ctx.translate(hdx,0);VW-=2*hdx}/* the panels hug the view: the HUD is laid out in a window only as wide as the view and its two panels */drawHud(i0,i1,j0,j1,hdx);pfmLap('  hud');
  ctx=wctx;updEvt()}

/* one spark, spore or chip of the effects (parts) where it is; sc scales it (tilted, the spores are drawn bigger: tfAir) */
function drawPart(p,sc=1){if(NESA){/* nes: solid squares on the art grid; a fire-coloured spark (FIRE4) cools a step at a time as it dies */if(p.fs===undefined){const h=/^#([0-9a-f]{6})$/i.exec(p.c),v=h?parseInt(h[1],16):0,r=v>>16,gg=(v>>8)&255,bb=v&255;p.fs=h&&r>=250&&gg>=112&&gg>bb?(gg>=232?3:gg>=168?2:1):-1}
    const g=Math.max(1,Math.round(TS*dpr/16))/dpr,sz=Math.max(g,Math.round(p.s*sc*TS/g)*g),L=p.life;ctx.fillStyle=p.fs<0?p.c:FIRE4H[Math.min(p.fs,L>.45?3:L>.3?2:L>.15?1:0)];ctx.fillRect(Math.round((X(p.x)-sz/2)/g)*g,Math.round((Y(p.y)-sz/2)/g)*g,sz,sz);if(p.keep&&typeof CMK!=='undefined'&&CMK){/* spores: their own colour through the palette pass */const g2=CMK.g;g2.save();g2.setTransform(ctx.getTransform());g2.fillStyle=p.c;g2.fillRect(Math.round((X(p.x)-sz/2)/g)*g,Math.round((Y(p.y)-sz/2)/g)*g,sz,sz);g2.restore();CMK.any=1}return}ctx.globalAlpha=Math.min(1,p.life*2.5);ctx.fillStyle=p.c;const s=p.s*sc*TS;ctx.fillRect(X(p.x)-s/2,Y(p.y)-s/2,s,s)}
/* tilted, a spore puff (parts with gy: the ground row under it) stands on its own card in the air, not flat in the ground image */
function tfSkipPart(p){return p.gy!==undefined&&TILT.act&&TILT.free&&!!gard&&TFL.one!==p}
