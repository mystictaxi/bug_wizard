// Doorway (arch): what fills a doorway in this state (drawDoorSt draws it inside the arch, clipped to it, then warms and darkens it).
piece('door_arch',{kind:'door',door:["arch"],label:"Doorway (arch)",studio:[],nostudio:'no map uses the arch doorway state right now',
art(d,x0,x1,yb,fy,lh,ah,e,st,cxs,hw,oy,OH,B,dk,hs,rn,R){
if(st==='arch'){const g=ctx.createLinearGradient(0,oy,0,yb);g.addColorStop(0,'#0b1236');g.addColorStop(1,'#02040c');ctx.fillStyle=g;ctx.fillRect(x0,oy,x1-x0,OH);
    // the courtyard far below: treetops catching moonlight
    for(let q=0;q<6;q++){const fx=rn(q),fy2=.6+rn(q+20)*.28,r=TS*(.22+rn(q+40)*.28),px=x0+fx*(x1-x0),py=oy+fy2*OH;ctx.fillStyle='rgba(12,30,44,.95)';ctx.beginPath();ctx.arc(px,py,r,0,6.283);ctx.fill();ctx.fillStyle='rgba(90,140,210,.22)';ctx.beginPath();ctx.arc(px-r*.25,py-r*.3,r*.45,0,6.283);ctx.fill()}
    const ph=TS*.7;R(x0,yb-ph,x1-x0,ph,'#1b2050');R(x0,yb-ph,x1-x0,e,'#4a5ab0');for(let px=x0+e*2;px<x1-e*2;px+=e*4)R(px,yb-ph+e*2,e*2,ph-e*3,'#0e1236');
    R(x0,oy,x1-x0,OH,`rgba(0,1,6,${(dk*.45).toFixed(3)})`)}
}});
