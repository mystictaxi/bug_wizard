// Cauldron: furniture type FT.CAULD.
piece('cauldron',{kind:'furn',ft:'CAULD',label:"Cauldron",studio:['cauldron'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.CAULD){// an iron cauldron on three short legs (1 tile, 60 cm): its rim a full circle, black broth in it, a ladle hooked over the edge
    R2(2,12,12,3,'rgba(0,0,0,.34)');R2(3,4,10,8,'#1a1a22');R2(3,4,1,8,'#2a2a34');R2(12,4,1,8,'#0c0c12');R2(4,12,1,2,'#1a1a22');R2(11,12,1,2,'#1a1a22');R2(7,12,2,2,'#1a1a22');
    disc(8,4,5,'#2e2e3a');disc(8,4,4,'#0a0a10');disc(8,5,3,'#1c2418');R2(6,4,2,1,'#2a3424');R2(11,-1,1,6,'#4a3e30');R2(10,-2,3,1,'#5a4a38');R2(3,0,10,1,rim)}
}});
