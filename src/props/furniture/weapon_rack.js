// Weapon rack: furniture type FT.RACK.
piece('weapon_rack',{kind:'furn',ft:'RACK',label:"Weapon rack",studio:['weapon_rack'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.RACK){R2(xa,-6,xb-xa,1,WM);R2(xa,7,xb-xa,2,WM);if(!w)R2(1,-8,2,22,WM);if(!e)R2(13,-8,2,22,WM);for(const sx of[4,8,11]){if((hs>>>sx)%4===0)continue;R2(sx,-9,1,21,'#3e445a');R2(sx-.5,-11,2,2,'#8a90aa');R2(sx-.5,-11,2,1,rim)}R2(xa,13,xb-xa,2,WD)}
}});
