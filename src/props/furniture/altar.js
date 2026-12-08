// Altar (chapel): furniture type FT.ALTAR.
piece('altar',{kind:'furn',ft:'ALTAR',label:"Altar (chapel)",studio:['altar'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.ALTAR&&(fdir[k]&1)){// the chapel altar, laid lengthwise before the apse (2 tiles, 2.4 m): a stone block 1 m (13 px) high, its slab top at full depth under a worn cloth, a cross and candles on it; its carved south end faces you
    const n=same(-W),s2=same(W),ST='#2a3068',SL='#3a4290',SD='#0b0e26',SF='#1b2050',CL='#4a2234',CLD='#2e1420',TR='#7a6438';
    R2(1,-13,14,16,ST);R2(1,-13,1,16,SL);R2(14,-13,1,16,SD);R2(3,-13,10,16,CL);R2(3,-13,1,16,TR);R2(12,-13,1,16,TR);R2(4,-13,8,16,'rgba(0,0,0,.12)');
    if(!n){R2(1,-14,14,1,rim);R2(1,-13,14,1,SL);R2(6,-21,2,9,'#6a5a3a');R2(4,-18,6,2,'#6a5a3a');R2(6,-21,2,1,'#9a8858');R2(4,-18,1,1,'#9a8858')}// the cross stands at its north end
    else{for(const cx of[3,11]){R2(cx,-17,2,1,'#5a4a30');R2(cx,-21,2,4,'#8a8aa0');R2(cx,-21,1,4,'#a8a8bc');const fl=Math.sin(t*13+k+cx)>0?1:0;R2(cx,-22-fl,2,1+fl,'#ffc070')}}// candles at the south end
    if(hs&4)R2(2,-10+((hs>>6)%10),1,1,SD);if((hs>>8)%3===0)R2(6+((hs>>10)%4),-8+((hs>>12)%8),1,2,CLD);// chips, a moth-eaten hole in the cloth
    if(!s2){R2(0,15,16,2,'rgba(0,0,0,.34)');R2(1,3,14,13,SF);R2(1,3,14,1,SL);R2(1,15,14,1,SD);R2(4,6,8,9,SD);R2(5,7,6,8,'#121640');R2(7,6,2,1,SF);R2(3,3,10,4,CL);R2(3,6,10,1,TR);R2(5,7,1,2,CL);R2(9,7,1,3,CL);R2(2,11,1,1,SD);R2(13,9,1,2,SD)}}
  else if(f===FT.ALTAR){// a stone block, footprint rows 4..13, 13 high (1 m): its slab top at full depth, a cloth over it, candles standing on it
    R2(xa,-9,xb-xa,9,'#3e4260');R2(xa,-9,xb-xa,1,rim);R2(xa,0,xb-xa,13,'#262940');R2(xa,0,xb-xa,1,'#1a1c2c');R2(xa,4,xb-xa,1,'#1a1c2c');R2(xa,12,xb-xa,1,'#1a1c2c');
    if(w&&e){R2(4,-8,8,8,'#2c2440');R2(4,0,8,4,'#241c36');R2(7,-10,2,5,'#9a9ab0');const fl=Math.sin(t*13+k)>0?1:0;R2(7,-11-fl,2,1+fl,'#ffc070')}else{R2(w?3:10,-9,2,4,'#8a8aa0');R2(w?3:10,-10,2,1,'#ffb060')}}
}});
