// Monk statue (the flooded monastery's statue halls): furniture type FT.STATUE, 2 tiles across by 2 deep, on its own plinth. A monk at
// prayer: a big round bald head in a ring of hair, eyes shut, hands pressed together
// under his chin, a rope at his waist, cut in paler stone than the dark plinth so he stands off it. Sized to the player's proportions
// (chibi: a big head, a short body): his height (32 px) on a knee-high plinth (6-7 px). Two tones a material and a dark outline; aged: a chipped hood, cracks, algae where the water laps the plinth.
// Stone, so it never burns (guards in heatUp/startBurn), and no cold cast. Drawn whole from its north-west tile. Tops at real depth.
piece('monk_statue',{kind:'furn',ft:'STATUE',label:"Monk statue (monastery)",studio:['monk_statue'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f!==FT.STATUE||same(-W)||same(-1))return;
  const TP='#2c367a',TD='#222a60',FR='#1b2050',FD='#11153a',SD='#0b0e26',HO='#05060f',WE='#151a42',AL='#1e3a22',
    /* the figure in paler stone than its plinth, so it stands off it: lit, mid, shade */S1='#6a6e96',S2='#4a4e78',S3='#30345a',K='#07080f';
  // the plinth: a low dark block, its top at real depth (rows 10..23), a 6 px face, grimed where the water laps it
  R2(4,30,24,2,HO);R2(5,10,22,14,FR);R2(5,10,22,1,TP);R2(5,10,1,14,TP);R2(26,10,1,14,FD);R2(5,23,22,7,FD);R2(5,23,22,1,TD);R2(26,23,1,7,SD);R2(5,28,22,2,WE);
  if(hs&2)R2(7+(hs>>3)%14,29,4,1,AL);if(hs&4)R2(6+(hs>>6)%15,28,3,1,AL);if(hs&8)R2(10+(hs>>9)%10,24,1,3,SD)/* a crack in its face */;
  // a monk at prayer, in the player's proportions (a big round head, a short robed body): hem on row 18, 32 px up to his crown
  const fx=16,hem=18,top=hem-32,span=(yy,a,b,c)=>R2(fx-a,yy,a+b,1,c),round=(cy,r,f)=>{for(let q=-r;q<=r;q++){const h=Math.round(Math.sqrt(r*r-q*q));f(cy+q,h)}};
  R2(fx-12,hem-1,24,3,'rgba(0,0,0,.45)')/* its contact shadow on the plinth */;
  // the robe: from the cowl at his neck, flaring to the hem; outline, then the stone, lit on the left, shaded on the right
  for(let yy=top+15;yy<hem;yy++){const h=Math.round(7+(yy-top-15)/(hem-top-15)*3.5);span(yy,h+1,h+1,K);span(yy,h,h,S2);span(yy,h,-h+2,S1);span(yy,-h+4,h,S3)}
  R2(fx-8,top+15,16,2,S3);R2(fx-8,top+15,16,1,S1)/* the cowl, fallen back on his shoulders */;
  // hands pressed together in prayer at his chest, the sleeves either side of them
  R2(fx-7,top+21,5,5,S1);R2(fx+2,top+21,5,5,S2);R2(fx-7,top+26,14,1,K);R2(fx-2,top+21,4,5,K);
  R2(fx-1,top+18,2,1,S1);R2(fx-1,top+19,2,6,S1);R2(fx,top+19,1,6,S2);R2(fx-2,top+19,1,6,K);R2(fx+1,top+19,1,6,K);R2(fx-1,top+17,2,1,K)/* the fingertips up to his chin */;
  // the rope at his waist, its knot hanging
  R2(fx-8,top+27,16,1,K);R2(fx-1,top+28,2,4,S3);R2(fx-1,top+32,2,1,K);
  // the folds down to the hem
  R2(fx-4,top+28,1,hem-top-29,S3);R2(fx+4,top+28,1,hem-top-29,K);
  // the head: big and round, bowed a little; a bald crown in a ring of hair, eyes shut
  round(top+8,8,(yy,h)=>span(yy,h,h,K));round(top+8,7,(yy,h)=>{span(yy,h,h,S2);span(yy,h,-Math.ceil(h*.2),S1);span(yy,-Math.ceil(h*.45),h,S3)});
  R2(fx-7,top+5,2,5,S3);R2(fx+5,top+5,2,5,S3);R2(fx-5,top+4,1,2,S3);R2(fx+4,top+4,1,2,S3)/* the fringe of hair round the bald crown, over his ears */;R2(fx-3,top+2,3,2,S1)/* the crown catching the light */;
  R2(fx-4,top+10,3,1,K);R2(fx+1,top+10,3,1,K)/* eyes shut */;R2(fx,top+11,1,2,S3)/* the nose */;R2(fx-1,top+14,3,1,S3)/* the mouth */;
  // age: a chip off his head, a crack down the robe, algae on his hem
  if(hs&16){R2(fx+4,top+2,2,2,K)}if(hs&32){for(let q=0;q<5;q++)R2(fx+5-(q&1),top+18+q*2,1,2,K)}if(hs&64)R2(fx-6,hem-2,5,1,AL);
}});
