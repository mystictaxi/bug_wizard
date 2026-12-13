// Sarcophagus (the crypt's burial chambers): furniture type FT.SARC, 2 tiles across by 2 deep, its head to the north.
// Sized to the player's own (chibi) proportions, as the bible's Proportion rule says: a chest for a body like his, as long as he is
// tall and wider than he is (24 across, 28 long), waist-high to him (9 px with its lid), on a low plinth. Its lid is carved with its
// dead in low relief, in his proportions (a big head, a short broad body). Three states, from the hash of its north-west tile (the
// studio's action picks one): sealed; the lid shoved aside, the chest open and black; the lid broken, its head half fallen in (the
// drowned dead got out). Stone, so it never burns (guards in heatUp/startBurn), and no cold cast. Drawn whole from its north-west
// tile, as the bier. Tops at real depth: a top at floor row r shows at r-9.
piece('sarcophagus',{kind:'furn',ft:'SARC',label:"Sarcophagus (no map places it now; the monk statues took its place)",studio:['sarcophagus'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f!==FT.SARC||same(-W)||same(-1))return;
  const TP='#2c367a',TL='#3a4894',TD='#222a60',FR='#1b2050',FD='#11153a',SD='#0b0e26',HO='#05060f',WE='#151a42',AL='#1e3a22',
    SV=STUDIO&&STUDIO.subj==='sarcophagus'?['sealed','shoved','broken'].indexOf(STUDIO.anim):-1,v=SV>=0?SV:(hs>>5)%3,sx=(hs>>9)&1?1:-1,
    X0=4,CW=24/* the chest: x 4..28 */,LX=3,LW=26/* the lid, 1 px proud all round */;
  // plinth (x 1..31, 3 high under the chest's foot) and contact shadow on the water
  R2(1,30,30,2,HO);R2(1,27,30,3,FR);R2(1,27,30,1,TD);R2(1,27,1,3,TD);R2(30,27,1,3,SD);R2(1,29,30,1,WE);if(hs&2)R2(3+(hs>>3)%20,28,4,1,AL);if(hs&4)R2(4+(hs>>6)%18,29,3,1,AL);
  // the chest's south end (rows 22..27): two sunk panels, wet and grimed up from the water
  R2(X0,22,CW,5,FR);R2(X0,22,1,5,TD);R2(X0+CW-1,22,1,5,SD);for(const px of[X0+2,X0+13]){R2(px,23,9,3,FD);R2(px,23,9,1,SD);R2(px+1,24,7,1,SD)}R2(X0,25,CW,2,WE);
  if(hs&16)R2(X0+8,22,1,3,SD);if(hs&64)R2(X0,22,1,2,SD);
  const lid=(x0,y0,y1)=>{/* a lid slab: its top (y0..y1), its 2 px edge below */R2(x0,y0,LW,y1-y0,TP);R2(x0,y0,LW,1,TL);R2(x0,y0,1,y1-y0,TL);R2(x0+LW-1,y0,1,y1-y0,TD);R2(x0,y1,LW,2,FR);R2(x0,y1,LW,1,TD);R2(x0+LW-1,y1,1,2,SD)};
  // the dead on the lid in low relief, in the player's proportions: a big head on a pillow, a short broad shrouded body, hands folded, feet
  const head=(cx,y0)=>{R2(cx-6,y0,12,2,TD)/* the pillow */;R2(cx-4,y0+1,8,1,TL);R2(cx-5,y0+2,10,7,TL);R2(cx-4,y0+9,8,1,TL);R2(cx+4,y0+3,1,6,TD);R2(cx-4,y0+9,8,1,TD);R2(cx-6,y0+3,1,5,TP);R2(cx+5,y0+3,1,5,SD);
    R2(cx-3,y0+4,2,2,SD);R2(cx+1,y0+4,2,2,SD);R2(cx-1,y0+7,2,1,TD)};// a big head, its eyes shut hollows, as the player's is big
  const body=(cx,y0,y1)=>{for(let q=y0;q<y1-2;q++){const hw=Math.round(7-(q-y0)*2.5/(y1-y0));R2(cx-hw,q,hw*2,1,TL);R2(cx+hw-1,q,1,1,TD);R2(cx-hw,q,1,1,TP)}/* the shroud, broad at the shoulders, narrowing to the feet */
    R2(cx-4,y0+3,8,2,TP);R2(cx-4,y0+5,8,1,TD);R2(cx-1,y0+6,1,y1-y0-9,TP)/* arms folded, a fold of the shroud */;R2(cx-4,y1-2,3,2,TL);R2(cx+1,y1-2,3,2,TL);R2(cx-4,y1,8,1,TD)};
  if(v===0){lid(LX,-7,20);head(16,-5);body(16,7,19);
    if(hs&8)R2(LX+4+(hs>>11)%5,8,1,5,TD);if(hs&32)R2(LX+LW-1,-7,1,2,FR);if((hs>>13)%3===0)R2(LX+2,4,1,7,TD)}// a crack, a nicked corner, a stain
  else{// open: the chest's rim round a black hollow, water standing in it
    R2(X0,-7,CW,27,TP);R2(X0,-7,CW,1,TL);R2(X0,-7,1,27,TL);R2(X0+CW-1,-7,1,27,TD);R2(X0,20,CW,2,FR);R2(X0,20,CW,1,TD);
    R2(X0+2,-5,CW-4,24,HO);R2(X0+2,-5,CW-4,1,SD);R2(X0+2,12+(hs>>4)%4,CW-4,1,WE);R2(X0+6+(hs>>7)%8,15,4,1,'#1e2860');// inside: black, a dull line of water low down
    if(v===1){// the lid shoved off to one side over the foot, hanging past the edge, its shadow on the floor beyond
      const lx=sx>0?LX+5:LX-5;R2(sx>0?lx+LW:lx-1,6,1,16,HO);lid(lx,4,20);body(lx+13,6,19)}
    else{// the lid broken across: its foot half in place, a jagged edge where the head half fell in, a shard of it sunk in the black
      lid(LX,5,20);body(16,10,19);for(let q=1;q<LW-1;q++){const d=(hs>>((q*3)%23))&3;R2(LX+q,5,1,d,HO);R2(LX+q,5+d,1,1,TL)}
      R2(9,-3,9,4,TD);R2(9,-3,9,1,TP);R2(16,-3,1,4,SD)}}
}});
