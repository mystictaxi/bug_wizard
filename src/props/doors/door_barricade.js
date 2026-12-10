// Door (barricaded): what fills a doorway in this state (drawDoorSt draws it inside the arch, clipped to it, then warms and darkens it).
piece('door_barricade',{kind:'door',door:["barricade"],label:"Door (barricaded)",studio:['door_barricade'],
art(d,x0,x1,yb,fy,lh,ah,e,st,cxs,hw,oy,OH,B,dk,hs,rn,R){
  if(st==='barricade'){R(x0,oy,x1-x0,OH,'#05060f');
    // junk stacked from the floor up (crates, an upended table, a cabinet), then beams nailed across
    let y=yb,n=0;for(let row=0;row<5&&y>oy+TS*.4;row++){const hg=TS*(.55+rn(row)*.35);let x=x0-rn(row+9)*TS*.6;while(x<x1){const w=TS*(.6+rn(n+3)*.7),kd=Math.floor(rn(n+11)*3);n++;
        if(kd===0){R(x,y-hg,w-e,hg,'#4a3624');R(x,y-hg,w-e,e,'#6e5236');R(x+e,y-hg*.55,w-e*3,e,'#2e2016')}
        else if(kd===1){R(x,y-hg*.4,w-e,hg*.4,'#3e2c1e');R(x+e,y-hg,e*2,hg*.6,'#2e2016');R(x+w-e*4,y-hg,e*2,hg*.6,'#2e2016')}
        else{R(x,y-hg*.85,w-e,hg*.85,'#33261a');R(x,y-hg*.85,w-e,e,'#5a4430');for(let q=1;q<3;q++)R(x,y-hg*.85+q*hg*.28,w-e,e,'#1e160e')}
        x+=w}y-=hg*.8}
    ctx.lineCap='butt';for(const[a0,a1]of[[.2,.92],[.9,.15]]){ctx.strokeStyle='#2a1e14';ctx.lineWidth=TS*.42;ctx.beginPath();ctx.moveTo(x0-TS*.3,oy+OH*a0);ctx.lineTo(x1+TS*.3,oy+OH*a1);ctx.stroke();ctx.strokeStyle='#5e4632';ctx.lineWidth=e;ctx.beginPath();ctx.moveTo(x0-TS*.3,oy+OH*a0-TS*.19);ctx.lineTo(x1+TS*.3,oy+OH*a1-TS*.19);ctx.stroke()}
    ctx.strokeStyle='#22180f';ctx.lineWidth=TS*.36;ctx.beginPath();ctx.moveTo(x0,oy+OH*.55);ctx.lineTo(x1,oy+OH*.5);ctx.stroke();
    R(x0,oy,x1-x0,OH,`rgba(0,1,6,${dk.toFixed(3)})`)}
}});
