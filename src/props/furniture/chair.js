// Chair: furniture type FT.CHAIR.
piece('chair',{kind:'furn',ft:'CHAIR',label:"Chair",studio:['chair','chair_down'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.CHAIR&&fdir[k]&4){const d=fdir[k]&3,R0=R2;(R2=>{R2(2,12,12,3,'rgba(0,0,0,.28)');// the upright chair's size
    // knocked over onto its side: 1 fell east, 3 west (0/2 kept as a fallback)
    if(d===1||d===3){const M=(a,b,w,h,c)=>R2(d===3?a:16-a-w,b,w,h,c);M(1,9,8,4,WT);M(1,9,8,1,rim);M(3,9,1,4,WM);M(6,9,1,4,WM);M(1,13,8,1,WD);M(8,4,3,9,WT);M(8,4,3,1,rim);M(10,5,1,8,WM);M(8,12,3,1,WD);M(11,5,4,1,WM);M(11,7,4,1,WD);M(14,5,1,3,WD);M(11,11,4,1,WD);M(11,13,4,1,WD)}
    else if(d===0){R2(4,1,1,5,WD);R2(11,1,1,5,WD);R2(4,5,8,5,WM);R2(4,5,8,1,rim);R2(5,7,6,1,WD);R2(4,10,8,4,WT);R2(6,10,1,4,WM);R2(9,10,1,4,WM);R2(4,14,8,1,WD)}
    else{R2(4,3,8,3,WT);R2(4,3,8,1,rim);R2(6,3,1,3,WM);R2(9,3,1,3,WM);R2(4,6,8,6,WT);R2(4,6,8,1,rim);R2(4,11,8,1,WM);R2(4,12,1,3,WD);R2(11,12,1,3,WD);R2(5,9,1,4,WD);R2(10,9,1,4,WD)}})((a,b,w,h,c)=>R0(8+(a-8)*1.3,14+(b-14)*1.3,w*1.3,h*1.3,c))}
  else if(f===FT.CHAIR){const d=fdir[k],GR='rgba(0,0,0,.28)';// a high-backed hall chair, drawn bigger than life so it reads beside the player (design bible: Scale): seat footprint x3..13, rows 5..13, 7 high (its top rows -2..6); the back rises 10 above the seat on the side it faces away from
    R2(2,12,12,2,'rgba(0,0,0,.32)');// contact shadow under the legs
    if(d===2){R2(3,-12,10,11,WM);R2(3,-12,10,1,WT);R2(3,-12,10,1,rim);R2(3,-11,10,1,WD);R2(3,-12,2,11,WT);R2(11,-12,2,11,WT);R2(6,-10,1,8,WD);R2(9,-10,1,8,WD);R2(3,-4,10,2,GR)}// back to the north: behind the seat, two stiles and a top rail
    R2(3,-2,10,8,WT);R2(3,-2,10,1,rim);R2(3,1,10,1,GR);R2(3,4,10,1,GR);if(hs&8)R2(5+(hs>>5)%6,0,2,1,WM);// seat planks, a nick
    R2(3,6,10,2,WM);R2(3,7,10,1,WD);R2(3,8,2,6,WD);R2(11,8,2,6,WD);R2(4,8,1,5,WM);R2(12,8,1,5,'#1c1622');R2(5,11,6,1,WD);// apron, legs, stretcher
    if(d===1||d===3){const bx=d===1?3:11;R2(bx,-12,2,8,WT);R2(bx,-12,2,1,rim);R2(bx,-4,2,10,WM);R2(bx,-4,2,1,WD);R2(bx+(d===1?1:0),-3,1,9,WD)}// a side back: its top edge runs the seat's depth, its south end shows as a stile
    if(d===0){R2(3,-4,10,2,WT);R2(3,-4,10,1,rim);R2(3,-2,10,10,WM);R2(3,-2,2,16,WM);R2(11,-2,2,16,WM);R2(3,-2,2,1,WT);R2(11,-2,2,1,WT);R2(6,0,1,7,WD);R2(9,0,1,7,WD);R2(3,6,10,2,WD);R2(5,-2,6,1,WD);R2(3,12,2,2,WD);R2(11,12,2,2,WD)}}
}});
