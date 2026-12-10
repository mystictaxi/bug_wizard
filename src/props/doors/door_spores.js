// Door (spore gate): what fills a doorway in this state (drawDoorSt draws it inside the arch, clipped to it, then warms and darkens it).
piece('door_spores',{kind:'door',door:["spores"],label:"Door (spore gate)",studio:[],nostudio:'spore gates are off in every map right now',
art(d,x0,x1,yb,fy,lh,ah,e,st,cxs,hw,oy,OH,B,dk,hs,rn,R){
  if(st==='spores'){R(x0,oy,x1-x0,OH,'#05040a');for(let q=0;q<6;q++)R(x0,yb-q*OH/7-e,x1-x0,e,`rgba(80,110,220,${(.25-q*.035).toFixed(3)})`);// steps climbing away into the haze (grey-green, like the mist on the floors)
    for(let q=0;q<9;q++){const ph=t*.35+q*1.7,px=cxs+Math.sin(ph)*hw*.7,py=oy+OH*(.12+.55*((q*.37)%1))+Math.cos(ph*.8)*TS*.3,rr=TS*(.9+.5*Math.sin(q+t*.5)),g=ctx.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,'rgba(98,118,84,.27)');g.addColorStop(1,'rgba(98,118,84,0)');ctx.fillStyle=g;ctx.fillRect(px-rr,py-rr,rr*2,rr*2)}ctx.globalCompositeOperation='source-over'}
}});
