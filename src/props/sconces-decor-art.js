const SCT={T:3,H:6,W:[3,5,7,7,7,5,3]},SC_IRON={IRON:'#111116',FRD:'#0d0d11',SEAM:'#060609',FR:'#17181e',BR:'#22242c',IRONL:'#363945',RIV:'#2a2c35',RUST:'#2a1a14'};// wall torches: forged iron, almost black// a wall torch's layout in rows from its top: the top ring's back row, the cage's height, the ring's row widths (a circle 7 across)
function sconceZ(d){return d.zz||Math.min(37,Math.floor(d.h*16)-6)}// a wall torch's top (its back spike), px up the wall: its cage about 2 m up
/* lighting the castle (design bible: Lighting the castle): a cresset on each jamb of the north-wall doors. They start cold (bar the room you start in) and catch
   when your stream plays on them; once lit they burn for good, light the floor round the door, and no stray is born in their light or stays in it */
const SC_R=4.5,SC_HEAT=12,NEST_AIM_NEAR=1.6,NEST_AIM_CROWD=3,NEST_AIM_URG=7;
function scons(){if(scons.d!==doors){scons.d=doors;const L=scons.L=[];for(const d of doors){if(!d.horiz||d.st==='arch'||d.st==='front'||INM&&!d.tor)continue;/* the great doors outside get a pair too, hung higher by their tall leaves */const DW=d.w||4,h=wallH[(d.x-1)+d.y*W]||3,cl=cellOf[d.x+(d.y+1)*W];
  d.jsc=[0,1].map(q=>{const gt=d.st==='gate'?1:0,x=q?d.x+DW+gt:d.x-1-gt;/* the great doors' pair stands a tile out from the jambs */return{kind:'sconce',zz:d.st==='gate'?54:0,x,y:d.y,w:1,h:wallH[x+d.y*W]||h,rot:0,cl:[0,0,0],wing:'',v:0,lit:d.tor==='lit',on:d.tor==='lit',fl:!!q,room:-1,heat:0,lx:x+.5,ly:d.y+1.5,cell:cl}}).filter(s=>solid[s.x+(s.y+1)*W]!==1);L.push(...d.jsc)}L.push(...WTORCH)}return scons.L}/* no torch on a jamb whose wall runs on south: it has no face to hang on */
function scInit(){scons.d=null;const L=scons(),c0=cellOf[Math.floor(P.x)+Math.floor(P.y)*W];for(const s of L)s.lit=INM?!!s.on/* as the editor set it */:!CRM&&!(L1R&&L1R[s.cell]&&L1R[s.cell].wing==='abbey')&&s.cell===c0&&!APM}/* the abbey's torches, inside and out, all start cold *//* the ones outside start cold: nobody has lit the outside in years */
function lightSconce(s){s.lit=true;for(const m of mites)if(!m.dead&&!m.fly&&!m.wasp&&!(m.climb>0)&&!(m.nest&&m.nest.state==='active')&&Math.hypot(m.x-s.lx,m.y-s.ly)<SC_R+1){m.fleeT=rnd(1.2,2);m.fleeX=s.lx;m.fleeY=s.ly;m.paused=false;m.ring=null}sfx('cresset');burst(s.lx,s.ly-.7,14,'#ffb040',4)}
function litSrc(){const L=[];for(const h of hearths)if(h.lit)L.push({x:h.x,y:h.y,r:6.5});for(const s of scons())if(s.lit)L.push({x:s.lx,y:s.ly,r:SC_R,sc:1});return L}
function litNear(x,y,pad){for(const h of hearths)if(h.lit&&Math.hypot(h.x-x,h.y-y)<6.5+pad)return true;for(const s of scons())if(s.lit&&Math.hypot(s.lx-x,s.ly-y)<SC_R+pad)return true;return false}// a sconce's backplate centre, px up the wall: lower on a low wall so its flame stays on the face
function decoArt(d,u,lx){const c=document.createElement('canvas');c.width=Math.ceil((d.w*16+8)*u);c.height=Math.ceil((d.h*16+2)*u);const ctx=c.getContext('2d'),x0=4*u,yb=c.height,
    sc=(col,m)=>{const k=(m||1);return`rgb(${Math.min(255,col[0]*k)|0},${Math.min(255,col[1]*k)|0},${Math.min(255,col[2]*k)|0})`},
    R=(a,z,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x0+a*u),Math.round(yb-(z+h)*u),Math.round(w*u),Math.round(h*u))},
    hs=n=>{let a=((Math.round(d.x*2)*73856093^d.y*19349663^n*83492791)>>>0);a^=a>>>13;a=Math.imul(a,1274126177)>>>0;return(a>>>8)/16777216},
    topZ=Math.floor(d.h*16)-6,IRON=[34,32,44],STONE2=[30,33,62],GILT=[96,74,40],rot=d.rot;
  if(!WALLT)buildWallTex();const wallPat=(()=>{const p=ctx.createPattern(WALLT,'repeat');try{p.setTransform(new DOMMatrix([u,0,0,u,x0-d.x*16*u,yb-(d.y+1)*16*u]))}catch(e){}return p})();// the wall's own masonry, lined up with the wall
  // cloth hangs from zt in columns; each column's hem is cut by the shape (swallowtail) plus ragged bites that deepen with the rot
  const cloth=(a,zt,w,len,cl,notch)=>{for(let q=0;q<w;q++){const cut=Math.max(0,notch-Math.abs(q-(w-1)/2)*notch/2.5|0)+Math.floor(hs(q+7)*(1+rot*1.4));R(a+q,zt-len+cut,1,len-cut,sc(cl,q%3===1?.72:q%3===2?1.08:1))}};
  {const A=(WALL_ART||pieceArt(),WALL_ART)[d.kind];if(A)A(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth)}/* a wall piece's art is its piece's art (src/props/wall/<id>.js) */// the nail it hangs from
  // age it: grime blotches, drip stains running down, dust caught on the tops, chips knocked out of the edges
  ctx.globalCompositeOperation='source-atop';const Wd=c.width/u,Hd=c.height/u;
  for(let q=0;q<10+rot*4;q++){const px=hs(q+500)*Wd,pz=hs(q+600)*Hd*.8,r=2+hs(q+700)*5;ctx.fillStyle=`rgba(6,6,14,${(.12+hs(q+800)*.16).toFixed(3)})`;ctx.beginPath();ctx.arc(px*u,yb-pz*u,r*u,0,6.283);ctx.fill()}
  for(let q=0;q<4+rot*2;q++){const px=Math.floor(hs(q+900)*Wd),pz=Hd*(.4+hs(q+950)*.5),len=6+hs(q+990)*18;ctx.fillStyle='rgba(4,4,10,.28)';ctx.fillRect(px*u,yb-pz*u,u,len*u)}
  for(let q=0;q<18;q++){const px=Math.floor(hs(q+1100)*Wd),pz=Math.floor(hs(q+1200)*Hd);ctx.fillStyle='rgba(150,160,190,.14)';ctx.fillRect(px*u,yb-pz*u,u,u)}
  const OUTL=d.kind==='banner'||d.kind==='shield'||d.kind==='niche'||d.kind==='gargoyle';/* the wall dressing drawn chibi: a black outline round it, no chips bitten out of it */
  ctx.globalCompositeOperation='destination-out';if(!OUTL)for(let q=0;q<3+rot*2;q++){const px=Math.floor(hs(q+1300)*Wd),pz=Math.floor(hs(q+1400)*Hd);ctx.fillRect(px*u,yb-pz*u,u*(1+(q%2)),u)}
  ctx.globalCompositeOperation='source-over';
  if(OUTL){/* one art pixel of black round its shape, on the art grid */const Wc=Math.floor(c.width/u),Hc=Math.floor(c.height/u),A=ctx.getImageData(0,0,c.width,c.height).data,op=(x,y)=>x>=0&&y>=0&&x<Wc&&y<Hc&&A[((y*u+(u>>1))*c.width+x*u+(u>>1))*4+3]>=200;
    ctx.fillStyle='#000';for(let y=0;y<Hc;y++)for(let x=0;x<Wc;x++)if(!op(x,y)&&(op(x+1,y)||op(x-1,y)||op(x,y+1)||op(x,y-1)))ctx.fillRect(x*u,y*u,u,u)}
  {const A=ctx.getImageData(0,0,c.width,c.height).data;let y0=-1,y1=-1;for(let y=0;y<c.height&&y0<0;y++)for(let x=0;x<c.width;x++)if(A[(y*c.width+x)*4+3]>128){y0=y;break}
   for(let y=c.height-1;y>=0&&y1<0;y--)for(let x=0;x<c.width;x++)if(A[(y*c.width+x)*4+3]>128){y1=y;break}d.zm=y0<0?2:(c.height-(y0+y1)/2)/(16*u)}// its mid height, for its light
  if(d.fl){const m=document.createElement('canvas');m.width=c.width;m.height=c.height;const g=m.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return m}// mirrored (the margins are even both sides, so it stays on its tile)
  return c}
