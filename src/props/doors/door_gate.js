// Great doors: what fills a doorway in this state (drawDoorSt draws it inside the arch, clipped to it, then warms and darkens it).
piece('door_gate',{kind:'door',door:["gate"],label:"Great doors",studio:['door_gate'],
art(d,x0,x1,yb,fy,lh,ah,e,st,cxs,hw,oy,OH,B,dk,hs,rn,R){
  if(st==='gate'){drawGreatDoors(d,x0,x1,yb,oy,OH,ah,e,dk)}
}});
