// Rug: furniture type FT.RUG (a cover: several tiles drawn as one piece, from the cover's north-west corner).
piece('rug',{kind:'cover',ft:'RUG',label:"Rug",studio:['rug'],
art(cv,u,x,y,R2,bp){
  {R2(0,-1,48,50,'#1c1622');R2(1,0,46,48,'#36263a');R2(4,3,40,42,'#222038');R2(6,5,36,38,'#2a2844');const GD=NESA?'#3a4058':GD,FR=NESA?'#3c4052':FR,RB=NESA?'#3a3050':RB;
    for(let q=0;q<3;q++)for(let r=0;r<3;r++){const cx2=12+q*12,cy2=11+r*13;R2(cx2-1,cy2-3,2,6,RB);R2(cx2-3,cy2-1,6,2,RB);R2(cx2,cy2,1,1,GD)}
    R2(4,3,40,1,RB);R2(4,44,40,1,RB);for(let q=1;q<48;q+=3){R2(q,-3,1,2,FR);R2(q,49,1,2,FR)}}
}});
