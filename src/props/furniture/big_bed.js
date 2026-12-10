// Big bed: furniture type FT.BIGBED (a cover: several tiles drawn as one piece, from the cover's north-west corner).
piece('big_bed',{kind:'cover',ft:'BIGBED',label:"Big bed",studio:['big_bed'],
art(cv,u,x,y,R2,bp){
if(cv.f===FT.BIGBED){ctx.fillStyle='rgba(0,0,8,.4)';ctx.fillRect(x+u,y+TS*3-u*2,TS*2,u*4);
    R2(0,-8,32,10,'#1e1816');R2(2,-10,28,3,'#2e2622');R2(0,-10,3,14,'#262020');R2(29,-10,3,14,'#262020');R2(4,-6,24,1,'#3a3030');
    R2(0,2,32,44,'#262020');R2(2,3,28,40,'#5a5c6c');R2(4,5,11,7,'#6c6e7e');R2(17,5,11,7,'#6c6e7e');R2(4,11,11,1,'#4a4c5a');R2(17,11,11,1,'#4a4c5a');
    R2(1,15,30,30,'#2e2c44');R2(1,15,30,3,'#3c3a56');for(let q=21;q<44;q+=6)R2(1,q,30,1,'#24223a');R2(1,44,30,2,'#1c1a2e');R2(0,15,1,30,'#24223a');R2(31,15,1,30,'#24223a');
    R2(0,44,32,4,'#2e2622');R2(0,48,32,2,'#141012');R2(0,48,3,3,'#18141a');R2(29,48,3,3,'#18141a')}
}});
