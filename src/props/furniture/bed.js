// Bed: furniture type FT.BED.
piece('bed',{kind:'furn',ft:'BED',label:"Bed",studio:['bed'],box:[{h:7,n:9,up:6}],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.BED){const n=same(-W),s2=same(W);if(!n){R2(2,-3,12,5,WD);R2(2,-3,12,1,rim);R2(2,2,1,14,WM);R2(13,2,1,14,WM);R2(4,3,8,3,'#555b7a');R2(4,3,8,1,'#7a80a0');R2(3,7,10,9,'#1d2440');R2(3,7,10,1,'#2c3558')}
    else{R2(2,0,1,10,WM);R2(13,0,1,10,WM);R2(3,0,10,9,'#1d2440');R2(3,6,10,1,'#151a30');if(!s2){R2(2,9,12,4,WM);R2(2,9,12,1,rim);R2(2,13,2,2,WD);R2(12,13,2,2,WD)}}}
}});
