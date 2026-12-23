// Big bed: furniture type FT.BIGBED (a cover: several tiles drawn as one piece, from the cover's north-west corner).
piece('big_bed',{kind:'cover',ft:'BIGBED',label:"Big bed",studio:['big_bed'],box:[{h:9,n:5,s:2,up:10}],
art(cv,u,x,y,R2,bp){
if(cv.f===FT.BIGBED&&cv.cot){/* a monk's bed (the monastery): 2 tiles by 2, as long as he is tall, drawn chunky like him: round-knobbed posts,
    an arched headboard, a fat pillow, the brown blanket turned down over the linen, a low footboard; walnut wood, black outline throughout; all of it on the furniture's warm ramp */
    const K='#000000',WD=['#5c4838','#4a3628','#3a2a20','#2a1e18'],BLK=['#5e4a36','#6e5a44','#443426','#2c2018']/* the blanket: brown, on the furniture's ramp like the wood (not marked apart) */,R1=R2,mk=typeof FMK!=='undefined'&&FMK&&ctx===FMK.g;R2=(a,b,w,h,c)=>R1(a,b,w,h,mk&&c!==K&&!WD.includes(c)&&!BLK.includes(c)?'#f00':c)/* in the palette's furniture mask the bedding is marked apart, as the things on a table are, so it keeps its own colours */;const post=(a,b,h)=>{R2(a,b-3,6,4,K);R2(a+1,b-2,4,2,WD[0]);R2(a,b,6,h,K);R2(a+1,b+1,4,h-2,WD[2]);R2(a+1,b+1,1,h-2,WD[1])};
    R2(9,-12,14,3,K);R2(11,-11,10,2,WD[1]);R2(11,-11,10,1,WD[0]);/* the headboard's arch, low: about his knee */R2(2,-10,28,8,K);R2(4,-9,24,5,WD[1]);R2(4,-9,24,1,WD[0]);R2(4,-5,24,1,WD[3]);/* its rail */
    R2(1,-4,30,30,K);R2(3,-3,26,26,'#5e5a50');/* the mattress, sheet over it */
    {const PL='#7e7a6c',PM='#6e6a5e',PS='#4a463e';R2(8,-7,16,1,K);R2(6,-6,20,5,K);R2(8,-1,16,1,K);R2(8,-6,16,5,PM);R2(7,-5,18,3,PM);R2(9,-6,14,1,PL);R2(8,-5,4,1,PL);R2(20,-5,4,1,PL);R2(15,-5,2,2,PS);R2(9,-2,14,1,PS)}/* the pillow: soft, its corners rounded, puffed up over the head of the mattress, sunk in the middle, its shadow on the sheet below */
    R2(3,1,26,2,'#6e6a5e');R2(3,3,26,1,K);R2(3,4,26,19,'#5e4a36');R2(3,4,26,1,'#6e5a44');R2(3,21,26,2,'#443426');/* the blanket, pulled up to the pillow, its edge turned down over the sheet */
    R2(1,23,30,7,K);R2(3,23,26,5,'#443426');R2(3,27,26,1,'#2c2018');/* where it hangs over the front */
    R2(2,18,28,10,K);R2(4,19,24,7,WD[1]);R2(4,19,24,1,WD[0]);R2(4,24,24,2,WD[3]);/* the footboard */
    return/* no tall posts: the headboard and footboard close it */}
if(cv.f===FT.BIGBED){ctx.fillStyle='rgba(0,0,8,.4)';ctx.fillRect(x+u,y+TS*3-u*2,TS*2,u*4);
    R2(0,-8,32,10,'#1e1816');R2(2,-10,28,3,'#2e2622');R2(0,-10,3,14,'#262020');R2(29,-10,3,14,'#262020');R2(4,-6,24,1,'#3a3030');
    R2(0,2,32,44,'#262020');R2(2,3,28,40,'#5a5c6c');R2(4,5,11,7,'#6c6e7e');R2(17,5,11,7,'#6c6e7e');R2(4,11,11,1,'#4a4c5a');R2(17,11,11,1,'#4a4c5a');
    R2(1,15,30,30,'#2e2c44');R2(1,15,30,3,'#3c3a56');for(let q=21;q<44;q+=6)R2(1,q,30,1,'#24223a');R2(1,44,30,2,'#1c1a2e');R2(0,15,1,30,'#24223a');R2(31,15,1,30,'#24223a');
    R2(0,44,32,4,'#2e2622');R2(0,48,32,2,'#141012');R2(0,48,3,3,'#18141a');R2(29,48,3,3,'#18141a')}
}});
