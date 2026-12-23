// Pew: furniture type FT.PEW.
piece('pew',{kind:'furn',ft:'PEW',label:"Pew",studio:['pew'],box:d=>(d&3)===3?[{h:12,x1:2,x0:11,up:4},{h:6,n:-1,x0:3,x1:5}]:d&1?[{h:12,x0:2,x1:11,up:4},{h:6,n:-1,x0:5,x1:3}]:[{h:12,n:10,s:3,up:2},{h:6,n:3,s:5,x0:1,x1:1,c:[WT,WM]}],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.PEW&&(fdir[k]&1)){if((fdir[k]&3)===3){/* faces west: the same bench, mirrored */const R0=R2;R2=(a,b,w,h,c)=>R0(16-a-w,b,w,h,c)}{// faces east, toward the altar in the apse: a bench running north-south. The back (95 cm, 12 px) stands along its west edge, the seat (45 cm, 6 px up, 8 px deep) east of it; you see their tops, and the carved bench end at the south
    const n=same(-W),s2=same(W),WL='#3e3446';
    R2(13,-4,2,16,'rgba(0,0,0,.26)');// the seat's shadow on the floor beside it
    R2(5,-6,8,16,WT);R2(12,-6,1,16,WL);R2(5,-6,1,16,WD);for(const py of[-2,2,6])R2(6,py,6,1,WM);if(!n)R2(5,-7,8,1,rim);// the seat: planks across, its east edge catching the light, in shadow under the back
    R2(3,-12,2,16,WM);R2(3,-12,1,16,WL);if(!n){R2(2,-15,4,3,WM);R2(2,-15,4,1,rim);R2(3,-16,2,1,WL)}// the back, a finial on its north end
    if(hs&8)R2(7+(hs>>5)%4,-5+((hs>>7)%12),2,1,WD);if((hs>>9)%5===0)R2(3,-9+((hs>>11)%8),1,2,'#0c0a10');// worn: a nick in the seat, a split in the back
    if(!s2){R2(2,15,13,2,'rgba(0,0,0,.34)');R2(2,1,4,15,WM);R2(2,1,4,1,WL);R2(2,-2,4,3,WM);R2(2,-2,4,1,rim);R2(5,10,8,6,WM);R2(5,10,8,1,WL);R2(3,5,2,8,WD);R2(7,12,4,3,WD);R2(8,12,2,1,WM);R2(2,15,11,1,WD)}}}
// the bench end: a finial, a carved arch
  else if(f===FT.PEW){// faces the altar (north): the seat (rows 4..12, 5 high) shows only as a strip above the backrest along its south edge, 12 high to the floor
    R2(xa,-1,xb-xa,2,WT);R2(xa,-1,xb-xa,1,rim);R2(xa,1,xb-xa,12,WM);R2(xa,1,xb-xa,1,rim);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x+xa*u,y+6*u,(xb-xa)*u,u);ctx.fillRect(x+xa*u,y+12*u,(xb-xa)*u,u);if(!w)R2(1,-2,2,15,WD);if(!e)R2(13,-2,2,15,WD)}
}});
