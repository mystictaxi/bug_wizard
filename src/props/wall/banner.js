// Banner: a wall piece (placeDecor), painted once into its cached image by decoArt, which ages and lights it.
piece('banner',{kind:'wall',decor:"banner",label:"Banner",studio:['banner'],
art(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth){
  if(d.kind==='banner'){// a hanging banner, drawn chibi (Dec 14): an iron rod with knobbed ends, a crimson field with an amber band down each side and a black
    // lattice, an amber ring medallion round a crimson heart, a swallowtail hem; flat colours, each on one step of the palette (red with next to no blue,
    // or the palette reads it as stone), a black outline round it all (decoArt). Old: a few moth holes, black
    const CR=[64,6,2],AM=[124,89,29],BL=[0,0,0],bw=Math.min(d.w*16-8,22),len=40,zt=Math.min(topZ,64),a=Math.round((d.w*16-bw)/2),cx=(bw-1)/2,cy=Math.round(len*.42),tail=7;
    R(a-3,zt,bw+6,2,sc(IRON));R(a-5,zt-1,3,4,sc([62,62,84]));R(a+bw+2,zt-1,3,4,sc([62,62,84]));R(a+Math.floor(bw/2)-1,zt+2,2,2,sc(IRON));// rod, knobs, its hook
    for(let v=0;v<len;v++){const z=zt-1-v,hemCut=v>=len-tail?(v-(len-tail))*(bw/2)/tail:-1;
      for(let u2=0;u2<bw;u2++){const dx=Math.abs(u2-cx);if(hemCut>=0&&dx<hemCut)continue;// the swallowtail
        let C;const du=Math.min(u2,bw-1-u2),my=Math.abs(v-cy),rr=Math.hypot(dx,my*.9);
        if(du<3)C=du===2?BL:AM;// the amber bands down the sides, a black lead inside them
        else if(v<3)C=v===2?BL:AM;// and across the top
        else if(rr<6.5)C=rr>5.2?AM:rr>4?BL:rr<1.8?AM:CR;// the medallion
        else C=((u2+v)%7===0||(u2-v+700)%7===0)?BL:CR;// the field and its lattice
        if(hs(u2*7+v*131+3)<.012+rot*.01)C=BL;// moth holes
        R(a+u2,z,1,1,sc(C))}}}
}});
