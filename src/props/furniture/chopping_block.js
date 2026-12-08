// Chopping block: furniture type FT.BLOCK.
piece('chopping_block',{kind:'furn',ft:'BLOCK',label:"Chopping block",studio:['chopping_block'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.BLOCK){// a butcher's chopping block: a hacked stump (70 cm), a cleaver bitten into its top, old stains
    R2(2,12,12,3,'rgba(0,0,0,.32)');R2(3,3,10,9,WM);R2(3,3,1,9,WT);R2(12,3,1,9,WD);for(const py of[5,8])R2(4,py,8,1,WD);
    disc(8,3,5,'#4a3828');disc(8,3,3,'#3e2e20');R2(7,2,2,1,'#2e2018');R2(5,1,3,1,'#2e1418');R2(9,4,2,1,'#2e1418');R2(9,-2,4,3,'#5a5e6a');R2(9,-2,4,1,'#7a7e8a');R2(12,-5,1,4,WD);R2(3,-2,10,1,rim)}
}});
