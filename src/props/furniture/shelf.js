// Shelf: furniture type FT.SHELF.
piece('shelf',{kind:'furn',ft:'SHELF',label:"Shelf",studio:['shelf'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.SHELF){R2(xa,-10,xb-xa,24,WD);R2(xa,-11,xb-xa,2,WT);R2(xa,-11,xb-xa,1,rim);for(const sy of[-9,-3,3]){R2(xa,sy+5,xb-xa,1,WM);let bx=xa+1,h=hs;while(bx<xb-1){h=(Math.imul(h,1103515245)+12345)>>>0;const bw=1+((h>>>8)&1),bh=3+((h>>>12)%3);if((h>>>20)%6)R2(bx,sy+5-bh,bw,bh,BK[(h>>>16)%BK.length]);bx+=bw}}R2(xa,13,xb-xa,2,WM)}
}});
