// Crate: furniture type FT.CRATE.
piece('crate',{kind:'furn',ft:'CRATE',label:"Crate",studio:['crate'],box:[{h:9,n:3,s:2,x0:2,x1:2}],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.CRATE){// footprint 12x11 at rows 3..14, 9 high: its lid shows its full depth, its front its height
    R2(2,-6,12,11,WT);R2(2,-6,12,1,rim);for(const py of[-2,2])R2(2,py,12,1,WD);R2(2,-6,1,11,WD);R2(13,-6,1,11,WD);
    R2(2,5,12,9,WM);R2(2,5,12,1,WD);R2(2,13,12,1,WD);R2(2,5,1,9,WD);R2(13,5,1,9,WD);for(let q=0;q<6;q++)R2(3+q*1.8,12-q*1.2,2,1,WD)}
}});
