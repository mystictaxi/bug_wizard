// Sarcophagus (the crypt's burial chambers): furniture type FT.SARC, 1 tile across by 2 deep, its head to the north (fdir 1).
// A stone chest 2 m long, 0.9 m wide, 0.8 m high (27 x 12 x 11 art px) on a low plinth, under a slab lid carved with its dead in
// low relief. Three states, from the tile's hash (the studio's action picks one): sealed; the lid shoved aside, the chest open and
// black; the lid broken, its head half fallen in (the drowned dead got out). Stone, so it never burns (guards in heatUp/startBurn),
// and no cold cast. Drawn whole from its north tile, as the bier. Tops at real depth: a top at row r of the floor shows at r-11.
piece('sarcophagus',{kind:'furn',ft:'SARC',label:"Sarcophagus (crypt)",studio:['sarcophagus'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f!==FT.SARC||same(-W))return;
  const TP='#2c367a',TL='#3a4894',TD='#222a60',FR='#1b2050',FD='#11153a',SD='#0b0e26',HO='#05060f',WE='#151a42',AL='#1e3a22',
    SV=STUDIO&&STUDIO.subj==='sarcophagus'?['sealed','shoved','broken'].indexOf(STUDIO.anim):-1,v=SV>=0?SV:(hs>>5)%3,sx=(hs>>9)&1?1:-1;
  // plinth (footprint rows 1..31, 3 high) and contact shadow
  R2(0,30,16,2,HO);R2(0,27,16,3,FR);R2(0,27,16,1,TD);R2(0,27,1,3,TD);R2(15,27,1,3,SD);R2(0,29,16,1,WE);if(hs&2)R2(2+(hs>>3)%9,28,3,1,AL);
  // the chest's south end (rows 20..27), a sunk panel in it, wet and grimed up from the water
  R2(2,20,12,7,FR);R2(2,20,1,7,TD);R2(13,20,1,7,SD);R2(4,21,8,5,FD);R2(5,22,6,3,SD);R2(4,21,8,1,SD);R2(2,25,12,2,WE);
  if(hs&16)R2(9,21,1,3,SD);if(hs&64)R2(2,20,1,2,SD);
  const lid=(x0,y0,y1)=>{/* a lid slab: its top (y0..y1), its 2 px edge below */R2(x0,y0,14,y1-y0,TP);R2(x0,y0,14,1,TL);R2(x0,y0,1,y1-y0,TL);R2(x0+13,y0,1,y1-y0,TD);R2(x0,y1,14,2,FR);R2(x0,y1,14,1,TD);R2(x0+13,y1,1,2,SD)};
  const legs=(x0,y0,y1)=>{R2(x0+4,y0,6,y1-y0-3,TL);R2(x0+9,y0,1,y1-y0-3,TD);R2(x0+5,y1-3,4,2,TL);R2(x0+5,y1-1,4,1,TD)};
  if(v===0){// sealed: the dead on the lid in low relief (head on a pillow, shrouded body, hands folded, feet), light and shade only
    lid(1,-8,18);R2(5,-7,6,2,TD);R2(6,-5,4,4,TL);R2(9,-4,1,3,TD);legs(1,-1,16);R2(6,3,4,2,TP);R2(6,5,4,1,TD);
    if(hs&4)R2(3+(hs>>11)%3,9,1,4,TD);if(hs&8)R2(14,-8,1,2,FR);if((hs>>13)%3===0)R2(2,2,1,6,TD)}// a crack, a nicked corner, a stain
  else{// open: the chest's rim round a black hollow, water standing in it
    R2(2,-8,12,28,TP);R2(2,-8,12,1,TL);R2(2,-8,1,28,TL);R2(13,-8,1,28,TD);R2(2,18,12,2,FR);R2(2,18,12,1,TD);
    R2(3,-7,10,25,HO);R2(3,-7,10,1,SD);R2(3,12+(hs>>4)%4,10,1,WE);R2(5+(hs>>7)%3,14,3,1,'#1e2860');// inside: black, a dull line of water low down
    if(v===1){// the lid shoved off to one side over the foot, hanging past the edge, its shadow on the floor beyond
      const lx=sx>0?4:-2;R2(sx>0?lx+14:lx-1,4,1,16,HO);lid(lx,2,18);legs(lx,4,17)}
    else{// the lid broken across: its foot half in place, a jagged edge where the head half fell in, a shard of it sunk in the black
      lid(1,4,18);legs(1,9,16);for(let q=1;q<13;q++){const d=(hs>>((q*3)%23))&3;R2(1+q,4,1,d,HO);R2(1+q,4+d,1,1,TL)}
      R2(4,-5,6,3,TD);R2(4,-5,6,1,TP)}}
}});
