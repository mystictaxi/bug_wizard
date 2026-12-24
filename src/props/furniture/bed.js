// Bed: furniture type FT.BED (a cover: several tiles drawn as one piece, from the cover's north-west corner). The abbey's bed, any even number of tiles
// across and two or more deep: an arched headboard, a fat pillow for every two tiles across, a brown blanket turned down over the linen, a low footboard;
// walnut wood, black outline throughout; all of it on the furniture's warm ramp. Two tiles by two is as long as he is tall.
piece('bed',{kind:'cover',ft:'BED',label:"Bed",studio:['bed','bed_wide'],box:[{h:9,n:5,s:2,up:10}],
art(cv,u,x,y,R2,bp){if(cv.f!==FT.BED)return;const w=(cv.w-2)*16,l=(cv.h-2)*16/* how much wider and longer than two by two */;
  const K='#000000',WD=['#5c4838','#4a3628','#3a2a20','#2a1e18'],BLK=['#5e4a36','#6e5a44','#443426','#2c2018']/* the blanket: brown, on the furniture's ramp like the wood (not marked apart) */,R1=R2,mk=typeof FMK!=='undefined'&&FMK&&ctx===FMK.g;R2=(a,b,w,h,c)=>R1(a,b,w,h,mk&&c!==K&&!WD.includes(c)&&!BLK.includes(c)?'#f00':c)/* in the palette's furniture mask the bedding is marked apart, as the things on a table are, so it keeps its own colours */;
  R2(9,-12,14+w,3,K);R2(11,-11,10+w,2,WD[1]);R2(11,-11,10+w,1,WD[0]);/* the headboard's arch, low: about his knee */R2(2,-10,28+w,8,K);R2(4,-9,24+w,5,WD[1]);R2(4,-9,24+w,1,WD[0]);R2(4,-5,24+w,1,WD[3]);/* its rail */
  R2(1,-4,30+w,30+l,K);R2(3,-3,26+w,26+l,'#5e5a50');/* the mattress, sheet over it */
  const PL='#7e7a6c',PM='#6e6a5e',PS='#4a463e';for(let q=0;q<=w;q+=32){R2(q+8,-7,16,1,K);R2(q+6,-6,20,5,K);R2(q+8,-1,16,1,K);R2(q+8,-6,16,5,PM);R2(q+7,-5,18,3,PM);R2(q+9,-6,14,1,PL);R2(q+8,-5,4,1,PL);R2(q+20,-5,4,1,PL);R2(q+15,-5,2,2,PS);R2(q+9,-2,14,1,PS)}/* the pillows: soft, their corners rounded, puffed up over the head of the mattress, sunk in the middle, their shadow on the sheet below */
  R2(3,1,26+w,2,'#6e6a5e');R2(3,3,26+w,1,K);R2(3,4,26+w,19+l,'#5e4a36');R2(3,4,26+w,1,'#6e5a44');R2(3,21+l,26+w,2,'#443426');/* the blanket, pulled up to the pillow, its edge turned down over the sheet */
  R2(1,23+l,30+w,7,K);R2(3,23+l,26+w,5,'#443426');R2(3,27+l,26+w,1,'#2c2018');/* where it hangs over the front */
  R2(2,18+l,28+w,10,K);R2(4,19+l,24+w,7,WD[1]);R2(4,19+l,24+w,1,WD[0]);R2(4,24+l,24+w,2,WD[3])/* the footboard */}});
