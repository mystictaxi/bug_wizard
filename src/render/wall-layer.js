let wallMain=null;
let wallLay=null;function wTarget(i,j){if(!wallMain)return;ctx=(j>P.y-.2&&Math.abs(i+.5-P.x)<5.5&&!(CRM&&isWall(i,j+1)))?wallLay:wallMain;/* the crypt: a passage's side walls (wall below them too) never go over him, only a wall with its face to the south (owner, Dec 10) */if(ctx===wallLay&&draw.dqLay)draw.dqLay.push([i,j])}
function beginWallLayer(){// walls go to their own layer so a soft see-through hole can be cut around the player
  if(!draw.wl){draw.wl=document.createElement('canvas');draw.wlx=draw.wl.getContext('2d')}const L=draw.wl;if(L.width!==cv.width||L.height!==cv.height){L.width=cv.width;L.height=cv.height}
  const lx2=draw.wlx;lx2.setTransform(1,0,0,1,0,0);lx2.clearRect(0,0,L.width,L.height);lx2.setTransform(ctx.getTransform());lx2.imageSmoothingEnabled=false;if(gard){for(const k of['pm','pt']){if(!draw[k]){draw[k]=document.createElement('canvas');draw[k+'x']=draw[k].getContext('2d')}const c=draw[k],g=draw[k+'x'];if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height}g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,c.width,c.height);g.setTransform(ctx.getTransform());g.imageSmoothingEnabled=false}}draw.pmOn=0;wallMain=ctx;wallLay=lx2}
// the outline of a silhouette, d device px thick, its own pixels: a see-through circle never cuts it, so you always make out what you're behind (as the walls keep their edges)
function silRing(src,w,h,d){const R=silRing.r||(silRing.r=document.createElement('canvas')),E=silRing.e||(silRing.e=document.createElement('canvas'));if(R.width!==w||R.height!==h){R.width=E.width=w;R.height=E.height=h}const r=R.getContext('2d'),e=E.getContext('2d');
  for(const c of[r,e]){c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);c.drawImage(src,0,0)}e.globalCompositeOperation='destination-in';for(const[dx,dy]of[[d,0],[-d,0],[0,d],[0,-d]])e.drawImage(src,dx,dy);r.globalCompositeOperation='destination-out';r.drawImage(E,0,0);r.globalCompositeOperation='source-over';return R}
function endWallLayer(){if(!wallMain)return;const lx2=wallLay;ctx=wallMain;wallMain=null;
  // is the player standing behind a wall face?
  let occ=0;const pi=Math.floor(P.x);for(let j=Math.floor(P.y);j<=Math.floor(P.y)+9&&j<H;j++)for(let i=pi-1;i<=pi+1;i++){if(i<0||i>=W)continue;const v=solid[i+j*W];if(!(v===1||v===6||v===8)||(ghost&&ghost[i+j*W]))continue;// side walls (north-south runs) only count when you're in their column, i.e. walking through their doorway
    if(i!==pi&&!(isWall(i-1,j)||isWall(i+1,j)||solid[i-1+j*W]===8||solid[i+1+j*W]===8))continue;const h=wallH[i+j*W]||1.5,yb=j+1;if(P.y>=yb-h-1.2&&P.y<=yb-.15&&Math.abs(P.x-(i+.5))<1.4){occ=1;break}}
  if(!occ)for(const d of doors){if(!d.horiz||d.st==='front')continue;const h=wallH[(d.x-1)+d.y*W]||3,yb=d.y+1;if(Math.abs(P.x-(d.x+(d.w||4)/2))<(d.w||4)/2+.6&&P.y>=yb-h-1.2&&P.y<=yb-.15){occ=1;break}}
  if(!occ)for(const cl of closets){const r=cl.y0+3,h=wallH[cl.a+r*W]||3,yb=r+1;if(Math.abs(P.x-(cl.a+2))<1.6&&P.y>=yb-h-1.2&&P.y<=yb-.15){occ=1;break}}
  const occW=occ;draw.occW=occW;if(!occ&&gard)occ=gardenOcc();if(NESA)occ=0;/* nes: no see-through hole (owner, Dec 7) */
  draw.occA=(draw.occA||0)+((occ?1:0)-(draw.occA||0))*.2;draw.hole=null;
  if(draw.occA>.02){lx2.save();const u=Math.max(1,Math.round(TS/16)),cx=X(P.x),cy=Y(P.y)-TS*.7,R0=TS*3.8*(.6+.4*draw.occA);draw.hole={x:cx,y:cy,r:R0*.8};
    if(!draw.dpats){draw.dpats=[.25,.5,.75].map(d=>{const c=document.createElement('canvas');c.width=c.height=4;const g=c.getContext('2d');g.fillStyle='#000';for(let q=0;q<16;q++)if(BAY[q]<d*16)g.fillRect(q%4,q>>2,1,1);return c})}
    // ordered-dither hole: the stone thins out in a pixel pattern instead of vanishing
    const pOnly=gard&&!occW&&draw.ptx,hx=pOnly?draw.ptx:lx2;// outdoors the hole opens only through the trees and stones you're behind (their silhouettes), never the grass
    hx.globalCompositeOperation=pOnly?'source-over':'destination-out';const pats=draw.dpats.map(c=>{const p=lx2.createPattern(c,'repeat');try{p.setTransform(new DOMMatrix([u,0,0,u,0,0]))}catch(e){}return p});
    for(const[f,pi]of[[.95,0],[.78,1],[.58,2]]){hx.fillStyle=pats[pi];hx.beginPath();hx.arc(cx,cy,R0*f,0,6.283);hx.fill()}
    if(pOnly){hx.save();hx.setTransform(1,0,0,1,0,0);hx.globalCompositeOperation='destination-in';hx.drawImage(draw.pm,0,0);hx.globalCompositeOperation='destination-out';hx.drawImage(silRing(draw.pm,draw.pm.width,draw.pm.height,Math.max(1,Math.round(u*(lx2.getTransform().a||1)))),0,0);hx.restore();/* the stone's or tree's outline stays */lx2.save();lx2.setTransform(1,0,0,1,0,0);lx2.globalCompositeOperation='destination-out';lx2.drawImage(draw.pt,0,0);lx2.restore()}
    lx2.globalCompositeOperation='source-over';{const sv=ctx;ctx=lx2;const e1=u,pj=Math.floor(P.y),pi2=Math.floor(P.x);
      for(let j=Math.max(0,pj-1);j<=pj+10&&j<H;j++)for(let i=pi2-6;i<=pi2+6;i++){if(i<0||i>=W)continue;const k=i+j*W,v=solid[k];if(!(v===1||v===6||v===8))continue;if(!(j>P.y-.2&&Math.abs(i+.5-P.x)<5.5))continue;if(isWall(i,j-1)||(doorMask&&doorMask[k-W]&&solid[k-W])||(ghost&&ghost[k]))continue;
        const h=wallH[k]||1.5,x=X(i),top=Y(j)+TS-TS-h*TS,face=!isWall(i,j+1);ctx.fillStyle='#262d68';ctx.fillRect(x,top,TS,e1);if(face){ctx.fillStyle='#0b0e26';ctx.fillRect(x,top+TS-e1,TS,e1)}const B=shadeAt(i+.5,j+1.3),al=Math.max(0,B-.3)*.45;if(al>.02){ctx.fillStyle=`rgba(90,140,230,${al.toFixed(3)})`;ctx.fillRect(x,top,TS,e1);if(!isWall(i-1,j)&&!(doorMask&&doorMask[k-1]))ctx.fillRect(x,top,e1,TS);if(!isWall(i+1,j)&&!(doorMask&&doorMask[k+1]))ctx.fillRect(x+TS-e1,top,e1,TS);if(face){ctx.fillStyle=`rgba(110,160,240,${(al*.8).toFixed(3)})`;ctx.fillRect(x,top+TS-e1,TS,e1)}}}
      for(const d of doors){if(!d.horiz||d.st==='front'||Math.abs(P.x-(d.x+(d.w||4)/2))>6||!(d.y>P.y-.2))continue;const h=wallH[(d.x-1)+d.y*W]||3,x0=X(d.x),x1=X(d.x+(d.w||4)),top=Y(d.y)+TS-TS-h*TS,yb=Y(d.y)+TS,fy=top+TS,openH=d.st==='gate'?h*.62:clamp(h*.78,3.2,5.2),lh=Math.max(TS*.9,yb-fy-TS*openH),hw=(x1-x0)/2,cxs=(x0+x1)/2,ah=TS*1.35;ctx.fillStyle='rgba(4,5,16,.9)';for(let px=x0;px<x1;px+=e1){const f=Math.max(-1,Math.min(1,(px+e1/2-cxs)/hw)),dd=ah*(1-Math.sqrt(Math.max(0,1-f*f)));ctx.fillRect(px,Math.round(fy+lh+dd-e1),e1,e1*2)}ctx.fillStyle='#0b0e26';ctx.fillRect(x0,top+TS-e1,x1-x0,e1);ctx.fillStyle='#262d68';ctx.fillRect(x0,top,x1-x0,e1);const al=Math.max(0,shadeAt(d.x+2,d.y+1.3)-.3)*.45;if(al>.02){ctx.fillStyle=`rgba(90,140,230,${al.toFixed(3)})`;ctx.fillRect(x0,top,x1-x0,e1)}}
      for(const cl of closets){const r=cl.y0+3;if(Math.abs(P.x-(cl.a+2))>6||!(r>P.y-.2))continue;const h=wallH[cl.a+r*W]||3,x0=X(cl.a+1),x1=X(cl.a+3),top=Y(r)+TS-TS-h*TS;ctx.fillStyle='#262d68';ctx.fillRect(x0,top,x1-x0,e1)}
      ctx=sv}
    lx2.restore()}
  draw.wlReady=true}
function compositeWallLayer(){if(!draw.wlReady)return;draw.wlReady=false;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(draw.wl,0,0);ctx.restore();

}
