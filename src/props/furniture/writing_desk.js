// Writing desk (the monastery's scriptorium): furniture type FT.DESK. Two tiles across, one deep, a monk's sloped desk facing north: the lid
// rises toward the far edge, a black outline round it, walnut wood; on the left tile a page half copied, on the right an open book or the
// inkpot and quill (marked apart, as things on a table are, so they keep their own colours). Chunky, sized to him: the front lip at his waist
piece('writing_desk',{kind:'furn',ft:'DESK',label:"Writing desk (scriptorium)",studio:['writing_desk'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs){
if(f===FT.DESK){const K='#000000',WD=['#5c4838','#4a3628','#3a2a20','#2a1e18'],a0=w?0:1,a1=e?16:15;
    R2(a0,-6,a1-a0,19,K);/* outline: the sloped lid from its high back edge down to the front, the front panel under it */
    R2(a0+(w?0:1),-5,a1-a0-(w?0:1)-(e?0:1),2,WD[0]);R2(a0+(w?0:1),-3,a1-a0-(w?0:1)-(e?0:1),6,WD[1]);R2(a0+(w?0:1),3,a1-a0-(w?0:1)-(e?0:1),1,WD[0]);/* the lid, its back rail and front lip catching the light */
    R2(a0+(w?0:1),5,a1-a0-(w?0:1)-(e?0:1),6,WD[2]);R2(a0+(w?0:1),10,a1-a0-(w?0:1)-(e?0:1),1,WD[3]);/* the front panel */
    if(!w){R2(0,11,4,5,K);R2(1,11,2,4,WD[2])}if(!e){R2(12,11,4,5,K);R2(13,11,2,4,WD[2])}/* the legs */
    TBLI=1;try{if(!w){/* a page, half copied */R2(4,-4,10,7,K);R2(5,-3,8,5,'#8a7e64');R2(6,-2,6,1,'#3a3430');R2(6,0,5,1,'#3a3430')}
      else if(hs%2){/* an open book */R2(0,-4,12,7,K);R2(1,-3,4,5,'#8a7e64');R2(6,-3,5,5,'#8a7e64');R2(5,-3,1,5,'#3a3430');R2(2,-2,2,1,'#5a5248');R2(7,-2,3,1,'#5a5248')}
      else{/* the inkpot and quill */R2(5,-3,5,5,K);R2(6,-2,3,3,'#1a1a24');R2(7,-2,1,1,'#3a3a4a');R2(9,-7,1,5,'#8a7e64');R2(10,-8,1,2,'#8a7e64')}}finally{TBLI=0}}
}});
