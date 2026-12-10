// Shield (wall): a wall piece (placeDecor), painted once into its cached image by decoArt, which ages and lights it.
piece('shield',{kind:'wall',decor:"shield",label:"Shield (wall)",studio:['shield'],
art(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth){
  if(d.kind==='shield'){// a heater shield hung on the wall, two spears crossed behind it. Domed: lit from the upper left, darker to the lower right;
    // an iron rim and a boss; painted per pale in the wing's colour and a dull cream, faded and flaking to the wood, scratched; a soft shadow on the wall below
    const sw=22,sh=26,a=Math.round((d.w*16-sw)/2),zb=18,cx=(sw-1)/2,cl=d.cl;
    const spear=(x1,z1,x2,z2)=>{const n=Math.ceil(Math.hypot(x2-x1,z2-z1));for(let q=0;q<=n;q++){const f=q/n;R(x1+(x2-x1)*f,z1+(z2-z1)*f,1,1,sc([58,44,32]))}const dx=(x2-x1)/n,dz=(z2-z1)/n;for(let q=0;q<5;q++){const w2=q<2?1:q<4?2:1;R(x2+dx*q-w2/2,z2+dz*q,w2+1,1,sc([96,98,116]))}};
    spear(a-5,zb-6,a+sw+2,zb+sh+4);spear(a+sw+4,zb-6,a-3,zb+sh+4);
    const hwAt=r=>r<11?sw/2:sw/2*Math.max(0,1-Math.pow((r-11)/(sh-11),1.5));
    for(let r=0;r<sh;r++){const hw=hwAt(r);for(let q=-Math.ceil(hw);q<Math.ceil(hw);q++){const x=q+.5;if(Math.abs(x)>hw)continue;R(a+cx+x+1.5,zb+sh-r-3,1,1,'rgba(0,0,8,.45)')}}// shadow on the wall
    for(let r=0;r<sh;r++){const hw=hwAt(r);for(let q=-Math.ceil(hw);q<Math.ceil(hw);q++){const x=q+.5;if(Math.abs(x)>hw)continue;
      const edge=Math.abs(x)>hw-1.6||r<1.5||(r>=sh-2),nx=x/(sw/2),ny=(r/sh-.42)*1.6,lit=1+.3*(-nx*.6-ny*.5)-.12*(nx*nx+ny*ny);let C;
      if(edge)C=[66,66,84].map(v=>v*(r<2||x<0?1.25:.8));
      else if(Math.hypot(x,(r-10)*1.05)<3.2)C=Math.hypot(x+.8,(r-10.8))<1.3?[120,120,140]:[58,58,74];// the boss
      else{const flake=hs(Math.round(x*3)+r*41+77)<.08+rot*.04;C=flake?[64,48,34]:x<0?cl.map(v=>v*.8+12):[112,102,82];if(!flake&&Math.abs(x+r*.55-9)<.6&&hs(r+33)<.6)C=C.map(v=>v*.7)}// flaked paint, a scratch
      const l=C[0]*.3+C[1]*.59+C[2]*.11;C=C.map(v=>v+(l-v)*.25);R(a+cx+x,zb+sh-1-r,1,1,`rgb(${Math.min(255,C[0]*lit)|0},${Math.min(255,C[1]*lit)|0},${Math.min(255,C[2]*lit)|0})`)}}
    R(a+cx-.5,zb+sh+1,1,2,sc(IRON))}
}});
