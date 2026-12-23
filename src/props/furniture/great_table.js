// Great table: furniture type FT.GTABLE (a cover: several tiles drawn as one piece, from the cover's north-west corner).
piece('great_table',{kind:'cover',ft:'GTABLE',label:"Great table",studio:['great_table'],box:[{h:10,n:10,s:-4}],
art(cv,u,x,y,R2,bp){
  if(cv.f===FT.GTABLE){ctx.fillStyle='rgba(0,0,8,.4)';ctx.fillRect(x+u*2,y+TS*2,TS*4-u*4,u*4);
    R2(2,30,4,6,'#141012');R2(58,30,4,6,'#141012');R2(0,0,64,26,'#2e2624');for(let q=7;q<26;q+=6)R2(0,q,64,1,'#24201e');R2(0,0,64,1,'#3e3430');R2(0,26,64,5,'#1e1a1a');R2(0,30,64,1,'#141012');
    R2(0,9,64,8,'#33263a');R2(0,9,64,1,'#5e5240');R2(0,16,64,1,'#5e5240');R2(0,17,64,3,'#281e2e');
    R2(10,3,3,5,'#5e5240');R2(9,2,5,1,'#6e6450');R2(50,3,3,5,'#5e5240');R2(49,2,5,1,'#6e6450');R2(27,10,10,6,'#4a4c58');R2(28,11,8,4,'#5a5c68');R2(40,19,6,4,'#3a3430')}
}});
