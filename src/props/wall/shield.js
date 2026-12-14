// Shield (wall): a wall piece (placeDecor), painted once into its cached image by decoArt, which ages and lights it.
piece('shield',{kind:'wall',decor:"shield",label:"Shield (wall)",studio:['shield'],
art(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth){
  if(d.kind==='shield'){// a heater shield hung on the wall, two spears crossed behind it, drawn chibi (Dec 14): flat colours on the palette's steps, per pale
    // crimson and amber, an iron rim and boss, wooden shafts with iron heads; a black outline round it all (decoArt); its shadow on the wall
    const sw=22,sh=24,a=Math.round((d.w*16-sw)/2),zb=18,cx=(sw-1)/2,CR=[64,6,2],AM=[124,89,29],WD=[96,72,28],IR=[70,70,88],IRL=[100,100,120];
    const sh2=document.createElement('canvas');sh2.width=c.width;sh2.height=c.height;c.sh=sh2;const sx2=sh2.getContext('2d');
    const spear=(x1,z1,x2,z2)=>{const n=Math.ceil(Math.hypot(x2-x1,z2-z1));for(let q=0;q<=n;q++){const f=q/n;R(Math.round(x1+(x2-x1)*f),Math.round(z1+(z2-z1)*f),2,1,sc(WD))}const dx=(x2-x1)/n,dz=(z2-z1)/n;for(let q=0;q<5;q++){const w2=q<1?1:q<4?3:1;R(Math.round(x2+dx*q-w2/2),Math.round(z2+dz*q),w2,1,sc(IRL))}};
    spear(a-4,zb-5,a+sw+1,zb+sh+3);spear(a+sw+3,zb-5,a-2,zb+sh+3);
    const hwAt=r=>r<10?sw/2:sw/2*Math.max(0,1-Math.pow((r-10)/(sh-10),1.4));
    for(let r=0;r<sh;r++){const hw=hwAt(r);for(let q=-Math.ceil(hw);q<Math.ceil(hw);q++){const x=q+.5;if(Math.abs(x)>hw)continue;sx2.fillStyle='rgba(0,0,8,.45)';sx2.fillRect(Math.round(x0+(a+cx+x+1.5)*u),Math.round(yb-(zb+sh-r-3+1)*u),u,u)}}// its shadow on the wall
    for(let r=0;r<sh;r++){const hw=hwAt(r);for(let q=-Math.ceil(hw);q<Math.ceil(hw);q++){const x=q+.5;if(Math.abs(x)>hw)continue;
      const edge=Math.abs(x)>hw-2||r<2||r>=sh-2;let C;
      if(edge)C=IR;else if(Math.hypot(x,(r-9))<3)C=Math.hypot(x+.8,r-9.8)<1.2?IRL:IR;// the rim; the boss
      else if(Math.abs(x)<.6)C=[0,0,0];else C=x<0?CR:AM;// per pale, a black seam between
      if(!edge&&hs(Math.round(x*3)+r*41+77)<.04+rot*.03)C=WD;// paint flaked off to the wood
      R(a+cx+x,zb+sh-1-r,1,1,sc(C))}}
    R(a+cx-.5,zb+sh+1,1,2,sc(IRON))}
}});
