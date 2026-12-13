// Big bed: furniture type FT.BIGBED (a cover: several tiles drawn as one piece, from the cover's north-west corner).
piece('big_bed',{kind:'cover',ft:'BIGBED',label:"Big bed",studio:['big_bed'],
art(cv,u,x,y,R2,bp){
if(cv.f===FT.BIGBED&&cv.cot){/* a monk's cot (the monastery): 2 tiles by 2, as long as he is tall; plain wood, a thin pallet, a grey blanket, black outline */
    ctx.fillStyle='rgba(0,0,8,.4)';ctx.fillRect(x+u,y+TS*2-u,TS*2-u*2,u*3);
    R2(1,-7,30,38,'#000000');R2(2,-6,28,8,'#3a2a20');R2(2,-6,28,1,'#4a3628');R2(4,-4,24,1,'#2a1e18');
    R2(2,2,28,26,'#2a1e18');R2(4,3,24,24,'#3e3c50');R2(6,4,20,6,'#5a5c6c');R2(6,4,20,1,'#6c6e7e');R2(6,9,20,1,'#4a4c5a');
    R2(4,11,24,16,'#2e2c44');R2(4,11,24,2,'#3c3a56');for(let q=16;q<27;q+=5)R2(4,q,24,1,'#24223a');
    R2(2,27,28,3,'#3a2a20');R2(2,27,28,1,'#4a3628');R2(2,30,3,1,'#000000');R2(27,30,3,1,'#000000');return}
if(cv.f===FT.BIGBED){ctx.fillStyle='rgba(0,0,8,.4)';ctx.fillRect(x+u,y+TS*3-u*2,TS*2,u*4);
    R2(0,-8,32,10,'#1e1816');R2(2,-10,28,3,'#2e2622');R2(0,-10,3,14,'#262020');R2(29,-10,3,14,'#262020');R2(4,-6,24,1,'#3a3030');
    R2(0,2,32,44,'#262020');R2(2,3,28,40,'#5a5c6c');R2(4,5,11,7,'#6c6e7e');R2(17,5,11,7,'#6c6e7e');R2(4,11,11,1,'#4a4c5a');R2(17,11,11,1,'#4a4c5a');
    R2(1,15,30,30,'#2e2c44');R2(1,15,30,3,'#3c3a56');for(let q=21;q<44;q+=6)R2(1,q,30,1,'#24223a');R2(1,44,30,2,'#1c1a2e');R2(0,15,1,30,'#24223a');R2(31,15,1,30,'#24223a');
    R2(0,44,32,4,'#2e2622');R2(0,48,32,2,'#141012');R2(0,48,3,3,'#18141a');R2(29,48,3,3,'#18141a')}
}});
