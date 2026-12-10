// Barrel: furniture type FT.BARREL.
piece('barrel',{kind:'furn',ft:'BARREL',label:"Barrel",studio:['barrel'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.BARREL){// standing on a round footprint (r 5, centre row 9), 11 high: its head is a full circle; hoops follow the front of the round
    const cy=9,H=11;disc(8,cy,5,WM);R2(3,cy-H,10,H,WM);R2(11,cy-H,2,H,'rgba(0,0,0,.3)');R2(4,cy-H,1,H,'rgba(150,190,255,.08)');
    for(const z of[2,6,9])arcF(8,cy-z,5,WD);disc(8,cy-H,5,WT);disc(8,cy-H,4,WM);disc(8,cy-H,3,WT);arcF(8,cy-H,5,WD);R2(5,cy-H-5,6,1,rim)}
}});
