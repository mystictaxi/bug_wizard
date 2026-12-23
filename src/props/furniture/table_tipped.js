// Table (tipped over): furniture type FT.TIPPED.
piece('table_tipped',{kind:'furn',ft:'TIPPED',label:"Table (tipped over)",studio:['table_tipped'],box:d=>d===1?[{h:13,n:1,x0:9,w:6,up:2},{h:8,n:-3,x0:0,w:9}]:[{h:13,n:1,x0:1,w:6,up:2},{h:8,n:-3,x0:7,w:9}],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.TIPPED){const n=same(-W),s2=same(W),ea=fdir[k]===1,bx=ea?9:1,H2=13;R2(bx,-H2+(n?0:1),6,16-(n?0:1),STT);R2(bx,-H2+(n?0:1),6,1,rim);ctx.fillStyle='rgba(0,0,0,.22)';for(let q=-H2+4;q<3;q+=5)ctx.fillRect(x+bx*u,y+q*u,6*u,u);
    if(!s2){R2(bx,16-H2,6,H2,STM);R2(bx,16-H2,6,1,'rgba(0,0,0,.35)');R2(bx,15,6,1,STD)}if(!n||!s2){const lx=ea?bx+6:bx-5,ly=n?-H2+10:-H2+3;R2(lx,ly,5,2,STD);R2(lx,ly+5,5,2,STD)}}
}});
