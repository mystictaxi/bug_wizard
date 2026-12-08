// Flour sacks: furniture type FT.SACK.
piece('flour_sacks',{kind:'furn',ft:'SACK',label:"Flour sacks",studio:['flour_sacks'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.SACK){// flour sacks slumped against each other, one split, its flour spilt on the floor
    R2(1,12,14,3,'rgba(0,0,0,.3)');R2(1,3,7,10,'#3e3628');R2(2,1,5,2,'#3e3628');R2(3,0,3,1,'#2a2418');R2(1,3,1,10,'#4a4230');R2(8,5,7,8,'#463e2e');R2(9,3,5,2,'#463e2e');R2(10,2,3,1,'#2a2418');R2(14,5,1,8,'#2e2820');
    R2(4,6,1,4,'#2a2418');R2(10,8,3,1,'#2e2820');R2(11,13,4,1,'#5a5648');R2(13,14,2,1,'#4e4a3e');R2(2,0,6,1,rim)}
}});
