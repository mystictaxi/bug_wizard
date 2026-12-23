// Candle stand (chapel): furniture type FT.CANDST.
piece('candle_stand',{kind:'furn',ft:'CANDST',label:"Candle stand (chapel)",studio:['candle_stand'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.CANDST){// a tall wrought-iron candle stand (1.6 m to its pan): three splayed feet, a slender shaft with knops, a round drip pan seen from above, two tall candles burning and one guttered out; dark old iron
    const IR='#2a2c38',IL='#4a4e64',ID='#14151c',WX='#8a8aa0',WXL='#a8a8bc';R2(3,13,10,2,'rgba(0,0,0,.34)');R2(3,12,3,1,ID);R2(10,12,3,1,ID);R2(4,11,2,1,IR);R2(10,11,2,1,IR);R2(7,11,2,2,IR);R2(6,10,4,1,IR);
    R2(7,-11,2,21,IR);R2(7,-11,1,21,IL);R2(6,-3,4,2,IR);R2(6,-3,4,1,IL);R2(6,5,4,1,IR);R2(6,5,4,1,IL);disc(8,-13,4,IR);R2(4,-15,8,1,IL);R2(5,-12,6,1,ID);R2(4,-13,1,1,rim);
    const cold=fdir[k]&IN_COLD;/* put down unlit in an interior */for(const[cx,hh,l1]of[[5,6,1],[8,8,1],[10,3,0]]){const lit=l1&&!cold;R2(cx,-14-hh,2,hh,WX);R2(cx,-14-hh,1,hh,WXL);R2(cx,-12,1,1,WXL);if(lit){const fl=Math.sin(t*13+k*3+cx)>0?1:0;R2(cx,-15-hh-fl,2,1+fl,'#ffc070');R2(cx,-15-hh-fl,1,1,'#fff0c0')}else R2(cx,-15-hh,1,1,'#0c0a10')}
    if(hs&4)R2(7,-6+((hs>>6)%8),1,1,ID)}
}});
