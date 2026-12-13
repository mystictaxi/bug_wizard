// Chest: furniture types FT.CHEST (sealed) and FT.CHESTO (opened) (owner, Dec 10: upgrades hidden in chests round the crypt's maze; stone,
// since it's a crypt). A stone coffer two tiles across, one deep, set against a wall: 22 px wide (as wide as he is), 9 high to its lid's
// top (knee to waist, by the Proportion rule), its lid a slab 1 px proud all round, its top at real depth. The sarcophagi's stone and
// palette (reused art): a sunk panel with a carved rosette on its front, wet and grimed up from the water. Stone, so it never burns
// (guards in heatUp/startBurn, CACHE_NOBURN) and takes no cold cast. Walk into it and you shove the lid aside (cryptChestTick): the
// chest stands open, black inside, the lid tipped off over its east end, and the upgrade orb it held rises. Drawn whole from its west tile.
piece('chest',{kind:'furn',ft:'CHEST',ft2:'CHESTO',label:"Chest (stone; monastery side rooms)",studio:['chest'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if((f!==FT.CHEST&&f!==FT.CHESTO)||same(-1))return;
  const TP='#2c367a',TL='#3a4894',TD='#232c6c',FR='#1f2a72',FD='#151c58',SD='#0b0e30',HO='#05060f',WE='#18215e',AL='#1e3a22',/* bluer than the sarcophagi's front: right by the torch it must still read as stone, not warm wood */
    open=f===FT.CHESTO||(STUDIO&&STUDIO.subj==='chest'&&STUDIO.anim==='open'),X0=5,CW=22;
  // contact shadow and the wet foot
  R2(X0-1,14,CW+2,1,HO);
  // the body's front (rows 7..14): a sunk panel with a rosette, a wet band at the foot, algae
  R2(X0,7,CW,7,FR);R2(X0,7,1,7,TD);R2(X0+CW-1,7,1,7,SD);R2(X0+3,8,CW-6,4,FD);R2(X0+3,8,CW-6,1,SD);R2(X0+3,8,1,4,SD);
  {const cx=X0+CW/2;R2(cx-1,9,2,2,TD);R2(cx-2,9.5,1,1,TD);R2(cx+1,9.5,1,1,TD);R2(cx-.5,8.5,1,1,TD);R2(cx-.5,11,1,1,TD)}/* the rosette */
  R2(X0,12,CW,2,WE);if(hs&2)R2(X0+2+(hs>>3)%14,12,4,1,AL);if(hs&4)R2(X0+3+(hs>>6)%12,13,3,1,AL);if(hs&16)R2(X0+5+(hs>>9)%10,7,1,3,SD)/* a crack */;
  if(!open){// the lid: a slab, its top (rows -3..5) at real depth, its 2 px edge, a nicked corner, a stain
    R2(X0-1,-3,CW+2,8,TP);R2(X0-1,-3,CW+2,1,TL);R2(X0-1,-3,1,8,TL);R2(X0+CW,-3,1,8,TD);R2(X0-1,5,CW+2,2,FR);R2(X0-1,5,CW+2,1,TD);R2(X0+CW,5,1,2,SD);
    R2(X0+4,-1,CW-8,4,TD);R2(X0+5,0,CW-10,2,TP);/* a raised border round the lid's field */if(hs&8)R2(X0+CW,-3,1,2,FR);if(hs&32)R2(X0+6+(hs>>11)%8,1,3,1,WE)}
  else{// open: the rim round a black hollow with water low in it; the lid shoved off over its east end, tipped down onto the floor
    R2(X0,-2,CW,9,TP);R2(X0,-2,CW,1,TL);R2(X0,-2,1,9,TL);R2(X0+CW-1,-2,1,9,TD);R2(X0+2,0,CW-4,6,HO);R2(X0+2,0,CW-4,1,SD);R2(X0+2,4,CW-4,1,WE);
    const lx=X0+11;R2(lx,1,CW-6,8,TP);R2(lx,1,CW-6,1,TL);R2(lx,1,1,8,TL);R2(lx+CW-7,1,1,8,TD);R2(lx,9,CW-6,2,FR);R2(lx,9,CW-6,1,TD);R2(lx+CW-7,9,1,2,SD);R2(lx+1,11,CW-6,1,HO)}
}});
