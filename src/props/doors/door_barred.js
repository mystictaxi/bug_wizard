// Door (barred / front door): what fills a doorway in this state (drawDoorSt draws it inside the arch, clipped to it, then warms and darkens it).
piece('door_barred',{kind:'door',door:["barred","front"],label:"Door (barred / front door)",studio:['door_barred','door_front'],
art(d,x0,x1,yb,fy,lh,ah,e,st,cxs,hw,oy,OH,B,dk,hs,rn,R){
  if(st==='barred'||st==='front'){const aj=st==='barred'?Math.min(1,d.ajar*3)*Math.min(1,d.ajar):0,gap=aj*TS*.6;R(x0,oy,x1-x0,OH,'#04050c');
    if(gap>0){// through the crack: a crate shoved against it and a beam braced across, in cold light
      const gx=cxs-gap/2;R(gx,oy,gap,OH,'#0d1634');R(gx,yb-TS*1.2,gap,TS*1.2,'#4a3624');R(gx,yb-TS*1.2,gap,e,'#7a5a3a');ctx.save();ctx.beginPath();ctx.rect(gx,oy,gap,OH);ctx.clip();ctx.strokeStyle='#3a2a1c';ctx.lineWidth=TS*.34;ctx.beginPath();ctx.moveTo(gx-TS,oy+OH*.3);ctx.lineTo(gx+gap+TS,oy+OH*.58);ctx.stroke();ctx.restore()}
    for(const side of[-1,1]){const lx=side<0?x0:cxs+gap/2,rx=side<0?cxs-gap/2:x1;for(let px=lx,q=0;px<rx;px+=e*4,q++)R(px,oy,Math.min(e*4,rx-px)-e,OH,q%2?'#3a2a1c':'#31231a');
      for(const yy of[.28,.72]){R(lx,oy+OH*yy,rx-lx,e*2,'#1e2230');for(let px=lx+e*2;px<rx-e;px+=e*6)R(px,oy+OH*yy,e,e,'#6a7090')}}
    if(st==='front'){R(cxs-e/2,oy,e,OH,'#120c08');R(x0,yb-e*2,x1-x0,e,'rgba(110,150,255,.3)')}
    R(x0,oy,x1-x0,OH,`rgba(0,1,6,${dk.toFixed(3)})`)}
}});
