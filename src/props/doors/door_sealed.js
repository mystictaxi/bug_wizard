// Door (sealed): what fills a doorway in this state (drawDoorSt draws it inside the arch, clipped to it, then warms and darkens it).
piece('door_sealed',{kind:'door',door:["sealed"],label:"Door (sealed)",studio:['door_sealed'],
art(d,x0,x1,yb,fy,lh,ah,e,st,cxs,hw,oy,OH,B,dk,hs,rn,R){
  if(st==='sealed'){R(x0,oy,x1-x0,OH,'#262a52');for(let row=0,yy=yb;yy>oy;row++,yy-=TS*.5){R(x0,yy-e,x1-x0,e,'#151834');for(let px=x0+(row%2)*TS*.5;px<x1;px+=TS)R(px,yy-TS*.5,e,TS*.5,'#151834')}
    for(const yy of[.35,.75]){R(x0,oy+OH*yy,x1-x0,e*3,'#14151e');for(const px of[x0+e*2,cxs-e*.5,x1-e*3])R(px,oy+OH*yy+e,e,e,'#5a6080')}R(cxs-e*1.5,oy,e*3,OH,'#14151e');
    R(x0,oy,x1-x0,OH,`rgba(0,1,6,${dk.toFixed(3)})`)}
}});
