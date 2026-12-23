// Bier (chapel): furniture type FT.BIER.
piece('bier',{kind:'furn',ft:'BIER',label:"Bier (chapel)",studio:['bier'],box:[{h:16,n:20,s:2,up:9}],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.BIER){if(furn[k-1]===FT.BIER||furn[k-W]===FT.BIER)return;// a bier (3x3 tiles): trestles under a board 75 cm up, a shrouded body on it under a dark pall that hangs over the sides; a guttered candle at its head and foot
    const PL='#2a1626',PLD='#1a0c18',PLT='#5a4630',SH='#383846',SHL='#464656',SHD='#22222e';R2(1,44,46,4,'rgba(0,0,0,.34)');
    for(const lx of[3,41]){R2(lx,32,3,14,WD);R2(lx,32,1,14,WM)}R2(3,36,41,2,WD);// trestles
    R2(1,4,46,34,PL);R2(1,4,46,1,rim);R2(1,30,46,8,PLD);for(let q=4;q<46;q+=7)R2(q,31,1,7,'#120810');R2(1,30,46,1,PLT);R2(1,37,46,1,PLT);// the pall, its fringe hanging down the south side
    R2(9,6,30,18,SH);R2(9,6,30,2,SHL);R2(8,9,1,12,SHD);R2(39,9,1,12,SHD);R2(11,7,8,7,SHL);R2(12,8,6,5,SH);R2(20,14,16,1,SHD);R2(22,10,1,12,SHD);R2(31,11,1,10,SHD);R2(36,17,3,4,SHD);// the shrouded body, head to the west
    for(const cx2 of[4,43]){R2(cx2,-2,1,6,'#8a8aa0');const fl=Math.sin(t*11+k+cx2)>.2?1:0;R2(cx2,-3-fl,1,1+fl,'#ffb060')}if(hs&4)R2(26,26,3,1,'#120810')}
}});
