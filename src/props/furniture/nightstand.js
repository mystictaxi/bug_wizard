// Nightstand (the monastery's dormitory): furniture type FT.NSTAND. One tile, a small chunky table at the head of a bed: its top at real
// depth, a deep apron, stubby legs; walnut wood, black outline round it. On it a fat lit candle in an iron dish, and on some a closed book
// (marked apart, as things on a table are, so they keep their own colours). The flame is drawn in the keep pass and lights the floor.
piece('nightstand',{kind:'furn',ft:'NSTAND',label:"Nightstand (dormitory)",studio:['nightstand'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs){
if(f===FT.NSTAND){const K='#000000',WD=['#5c4838','#4a3628','#3a2a20','#2a1e18'],WX='#7a6a44',WS='#54482e',FI='#ffc070',FO='#e87830',fl=Math.sin(t*12+i*1.7+j)>0?1:0;
    R2(1,-4,14,19,K);/* outline: top and apron */R2(2,-3,12,7,WD[0]);R2(2,-3,12,1,'#6a5444');/* the top, seen at depth */
    R2(2,5,12,6,WD[2]);R2(2,5,12,1,WD[1]);R2(2,10,12,1,WD[3]);R2(7,7,2,2,K)/* the apron, a drawer pull */;
    R2(1,14,4,3,K);R2(2,14,2,2,WD[2]);R2(11,14,4,3,K);R2(12,14,2,2,WD[2]);/* the legs, stubby */
    TBLI=1;try{const bk=hs%3!==0,cx=bk?3:6;
      if(bk){/* a closed book lying flat */R2(8,-2,6,5,K);R2(9,-1,4,3,'#5a2c24');R2(9,1,4,1,'#8a7e64')}
      R2(cx-1,0,7,3,K);R2(cx,1,5,1,'#2a2a34')/* the iron dish */}finally{TBLI=0}
    {const cx=hs%3!==0?3:6,c=()=>{R2(cx,-9,5,10,K);R2(cx+1,-8,3,9,WX);R2(cx+3,-8,1,9,WS);R2(cx+1,-8,3,1,'#a89660');if(fdir[k]&IN_COLD){R2(cx+2,-10,1,1,'#0c0a10');return}/* unlit */R2(cx+2,-12-fl,1,3+fl,FI);R2(cx+2,-10,1,1,FO)};if(typeof nesKeep==='function'&&ctx.getTransform)nesKeep(c);else c()}}
}});
