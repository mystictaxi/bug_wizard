// Niche: a wall piece (placeDecor), painted once into its cached image by decoArt, which ages and lights it.
piece('niche',{kind:'wall',decor:"niche",label:"Niche",studio:['niche'],
art(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth){
  if(d.kind==='niche'){// a niche cut deep into the wall under a plain pointed head: a shelf you look down onto, and on it an urn, a worn saint, or nothing
    const C=16,zb=22,zs=Math.round(wallPeak(d.h)-10*Math.sqrt(3)),/* the head's peak on the wall's ornament line, level with the gargoyles' frames */O=[10,7],pa=(h,z)=>z<=zs?h:4*h*h-(z-zs)**2>h*h?-h+Math.sqrt(4*h*h-(z-zs)**2):-1,ST=[40,46,96];
    const row=(z,x0u,x1u,col)=>{if(x1u>x0u){ctx.fillStyle=col;ctx.fillRect(Math.round(x0+(C+x0u)*u),Math.round(yb-(z+1)*u),Math.max(1,Math.round((x1u-x0u)*u)),u)}};
    for(let z=zb;z<zs+O[0]*1.74+1;z++){const a0=pa(O[0],z),a1=pa(O[1],z);if(a0<0)continue;const soff=z>zs;
      row(z,-a0,a0,sc(soff?[14,16,34]:lx?[44,50,100]:[16,18,40]));if(!soff)row(z,Math.max(0,a1),a0,sc(lx?[16,18,40]:[44,50,100]));
      if(a1>0)row(z,-a1,a1,sc([16,18,36],1+(z-zb)/60));row(z,-a0,-a0+1,sc([10,10,22]))}
    R(C-O[0],zb-6,O[0]*2,6,sc(ST,1.25));R(C-O[1],zb-2,O[1]*2,2,sc(ST,.9));R(C-O[0]-1,zb-8,O[0]*2+2,2,sc(ST,.55));R(C-O[0]-1,zb-10,O[0]*2+2,2,'rgba(0,0,8,.4)');// shelf
    if(d.v===1){R(C-3,zb-3,6,2,sc([30,28,32]));R(C-4,zb-1,8,6,sc([48,44,48]));R(C-4,zb+4,8,1,sc([66,60,62]));R(C-2,zb+5,4,3,sc([40,37,41]));R(C-3,zb+8,6,1,sc([56,51,54]))}// an urn: old, dull, dark earthenware
    else if(d.v===2){const SC=[70,74,104];R(C-3,zb-3,6,13,sc(SC));R(C-2,zb+10,4,4,sc(SC,1.1));R(C-3,zb-3,1,13,sc(SC,1.3));R(C+2,zb-3,1,13,sc(SC,.6));if(rot>=2)R(C-2,zb+10,4,4,sc([16,18,36]))}// a saint, headless with the rot
    else if(rot>=1){ctx.strokeStyle='rgba(200,200,210,.25)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0+(C-O[1])*u,yb-(zs+4)*u);ctx.lineTo(x0+(C+2)*u,yb-(zb+4)*u);ctx.moveTo(x0+(C+O[1])*u,yb-(zs+2)*u);ctx.lineTo(x0+(C-1)*u,yb-(zb+6)*u);ctx.stroke()}}
}});
