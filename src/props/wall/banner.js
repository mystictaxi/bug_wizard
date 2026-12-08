// Banner: a wall piece (placeDecor), painted once into its cached image by decoArt, which ages and lights it.
piece('banner',{kind:'wall',decor:"banner",label:"Banner",studio:['banner'],
art(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth){
// the top ring's front, a glint, a rivet on the band
  if(d.kind==='banner'){// a woven banner on an iron rod, in the rugs' weave and palette (RUNPAL): a dark edge, a gold line, a band with a gold zigzag,
    // a field with a faint lattice and a gold-ringed lozenge medallion round a small device; swallowtail hem. Old: faded toward grey, hanging folds,
    // grime toward the hem, moth holes and bitten edges, frayed threads at the hem (more with the rot)
    const P0=RUNPAL[d.v%2],/* the red-field weaves: a dark field is lost on the wall */P=Object.assign({fieldL:P0.field},P0,{field:P0.field.map(v=>v*.7),fieldD:(P0.fieldD||P0.field).map(v=>v*.5),band:P0.band.map(v=>v*.75),edge:P0.edge.map(v=>v*.6),gold:P0.gold.map(v=>v*1.4),goldD:(P0.goldD||P0.gold).map(v=>v*1.1)}),bw=Math.min(d.w*16-6,26),len=46,zt=Math.min(topZ,64),a=Math.round((d.w*16-bw)/2),cx=(bw-1)/2,cy=Math.round(len*.42),tail=9;
    R(a-3,zt,bw+6,2,sc(IRON));R(a-4,zt-1,2,4,sc([62,62,84]));R(a+bw+2,zt-1,2,4,sc([62,62,84]));R(a+Math.floor(bw/2)-1,zt+2,2,3,sc(IRON));// rod, finials, its hook
    const grey=C=>{const l=C[0]*.22+C[1]*.59+C[2]*.11;return[C[0]+(l-C[0])*.22,C[1]+(l-C[1])*.22,C[2]+(l-C[2])*.22]};
    for(let v=0;v<len;v++){const z=zt-1-v,hemCut=v>=len-tail?(v-(len-tail))*(bw/2)/tail:-1;
      for(let u2=0;u2<bw;u2++){const dx=Math.abs(u2-cx);if(hemCut>=0&&dx<hemCut)continue;// the swallowtail
        const eh=hs(u2*7+v*131+3)<(.02+rot*.012);if(eh)continue;// moth holes
        if((u2===0||u2===bw-1)&&hs(u2+v*17+9)<.18+rot*.05)continue;// bitten edges
        const du=Math.min(u2,bw-1-u2),dvT=v,d2=Math.min(du,dvT),al=du<=dvT?v:u2;let C;
        if(d2===0)C=P.edge;else if(d2===1)C=P.goldD;else if(d2<=4){const q=((al%6)+6)%6,zz=(q<3?q:5-q)+2;C=d2===zz?P.gold:P.band}else if(d2===5)C=P.gold;
        else{const my=Math.abs(v-cy),oct=Math.max(dx,my*.8,(dx+my*.8)*.72),Rm=Math.min(7,cx-6);
          if(oct<=Rm){if(oct>Rm-1.2)C=P.gold;else if(oct>Rm-2.4)C=P.band;else if(dx<1&&my<4||my<1&&dx<3)C=P.gold;else C=P.fieldL||P.field}
          else C=((u2+v)%8===0||(u2-v+800)%8===0)?P.fieldD:P.field}
        const n=(hs(u2*31+v*7+1)-.5)*8,fold=1-.13*Math.max(0,Math.sin((u2+1.5)*6.283/7)),top=1+Math.max(0,4-v)*.03,grime=1-.28*Math.max(0,(v-len*.55)/(len*.45))*(.6+.4*hs(u2+v*3)),k=fold*top*grime*(v%2?.96:1),G=grey(C);
        R(a+u2,z,1,1,`rgb(${Math.max(0,(G[0]+n)*k)|0},${Math.max(0,(G[1]+n)*k)|0},${Math.max(0,(G[2]+n)*k)|0})`)}}
    for(let u2=0;u2<bw;u2++){const dx=Math.abs(u2-cx),vb=len-tail+Math.ceil(dx*tail/(bw/2));if(u2%2||hs(u2+400)<.3)continue;const L=1+Math.floor(hs(u2+450)*(2+rot));R(a+u2,zt-1-Math.min(len,vb)-L,1,L,sc([74,68,60],.8))}}
}});
