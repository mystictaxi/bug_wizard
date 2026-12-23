// Choir stall (chapel): furniture type FT.STALL.
piece('choir_stall',{kind:'furn',ft:'STALL',label:"Choir stall (chapel)",studio:['choir_stall'],box:[{h:6,n:5,s:3,up:13}],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.STALL){// a choir stall facing south, across the chancel: its high back (95 cm, 12 px) along the north edge with a carved panel, the seat's top in front of it, the seat front; carved ends
    const WL='#3e3446';R2(xa,13,xb-xa,2,'rgba(0,0,0,.32)');R2(xa,-10,xb-xa,2,WT);R2(xa,-10,xb-xa,1,rim);R2(xa,-8,xb-xa,7,WM);for(let sx=xa+3;sx<xb-1;sx+=4)R2(sx,-7,1,5,WD);R2(xa,-2,xb-xa,1,'rgba(0,0,0,.3)');
    R2(xa,-1,xb-xa,8,WT);R2(xa,-1,xb-xa,1,WL);for(const py of[2,5])R2(xa,py,xb-xa,1,'rgba(0,0,0,.18)');R2(xa,7,xb-xa,6,WM);R2(xa,7,xb-xa,1,'rgba(0,0,0,.32)');R2(xa,12,xb-xa,1,WD);
    if(!w){R2(1,-12,2,25,WD);R2(1,-12,2,1,rim);R2(1,-13,2,1,WL)}if(!e){R2(13,-12,2,25,WD);R2(13,-12,2,1,rim);R2(13,-13,2,1,WL)}if(hs&8)R2(4+(hs>>5)%8,1+((hs>>7)%4),2,1,WD);if((hs>>9)%4===0)R2(5+((hs>>11)%6),-6,1,3,'#0c0a10')}
}});
