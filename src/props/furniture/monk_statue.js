// Monk statue (the flooded monastery's statue halls): furniture type FT.STATUE, 2 tiles across by 2 deep, on its own plinth. The grounds'
// hooded figure (head bowed, robed to the ground, hands hidden in its sleeves) cut in the monastery's stone, in the sarcophagus's stone
// colours. Sized to the player's proportions (chibi: a big hood, a short body): a little taller than he is (34 px hood to hem) on a
// knee-high plinth (6-7 px). Two tones a material and a dark outline; aged: a chipped hood, cracks, algae where the water laps the plinth.
// Stone, so it never burns (guards in heatUp/startBurn), and no cold cast. Drawn whole from its north-west tile. Tops at real depth.
piece('monk_statue',{kind:'furn',ft:'STATUE',label:"Monk statue (monastery)",studio:['monk_statue'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f!==FT.STATUE||same(-W)||same(-1))return;
  const TP='#2c367a',TL='#3a4894',TD='#222a60',FR='#1b2050',FD='#11153a',SD='#0b0e26',HO='#05060f',WE='#151a42',AL='#1e3a22';
  // the plinth: a low square block under the figure, its top at real depth (rows 10..23), a 6 px face, grimed where the water laps it
  R2(4,30,24,2,HO);R2(5,10,22,14,TP);R2(5,10,22,1,TL);R2(5,10,1,14,TL);R2(26,10,1,14,TD);R2(5,23,22,7,FR);R2(5,23,22,1,TD);R2(5,23,1,7,TD);R2(26,23,1,7,SD);R2(5,28,22,2,WE);
  if(hs&2)R2(7+(hs>>3)%14,29,4,1,AL);if(hs&4)R2(6+(hs>>6)%15,28,3,1,AL);if(hs&8)R2(10+(hs>>9)%10,24,1,3,SD)/* a crack in its face */;
  // the figure stands in the middle of the plinth's top: hem on row 18, 34 px up to the hood's point
  const fx=16,hem=18,top=hem-34,HW=[2,4,5,6,7,7,8,8,8,8,8,8,7,7],hw=yy=>{const r=yy-top;if(r<HW.length)return HW[r];return Math.round(8+(r-14)/20*3)};
  R2(fx-12,hem-1,24,3,'rgba(0,0,0,.4)')/* its contact shadow on the plinth */;
  for(let yy=top;yy<hem;yy++){const h=hw(yy);R2(fx-h,yy,h*2,1,TP);R2(fx-h,yy,1,1,TL);R2(fx+h-3,yy,3,1,TD);R2(fx-h-1,yy,1,1,SD);R2(fx+h,yy,1,1,SD)}
  R2(fx-1,top-1,3,1,SD);R2(fx-1,top,2,3,TL);R2(fx-4,top+3,3,1,TL)/* the hood's crown catches the light */;
  // the head bowed: the hood's mouth turned down, only a shadowed crescent low on its front and the tip of a nose
  R2(fx-3,top+9,6,1,HO);R2(fx-4,top+10,8,2,HO);R2(fx-3,top+12,6,1,HO);R2(fx-1,top+11,2,1,FD);
  // where the hood falls on the shoulders; the shoulders a little wider than it
  R2(fx-8,top+14,5,1,TD);R2(fx+3,top+14,5,1,TD);R2(fx-9,top+15,1,1,TL);
  // the sleeves met in front, hands hidden in them
  R2(fx-6,top+18,12,5,TP);R2(fx-6,top+18,12,1,TL);R2(fx+3,top+18,3,5,TD);R2(fx-6,top+23,12,1,FD);R2(fx-7,top+19,1,4,SD);R2(fx+6,top+19,1,4,SD);R2(fx,top+19,1,4,SD);
  // the robe's folds down to the hem, flaring
  for(const a of[-6,-2,3])R2(fx+a,top+25,1,hem-top-26,TD);R2(fx-11,hem-1,22,1,FD);
  // age: a chip off the hood, a crack down the robe
  if(hs&16){R2(fx+5,top+4,2,2,HO);R2(fx+5,top+6,1,1,TD)}if(hs&32){for(let q=0;q<6;q++)R2(fx-4+(q&1),top+24+q*2,1,2,SD)}
}});
