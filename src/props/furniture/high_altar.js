// High altar (monastery): furniture type FT.HALTAR, a cover 7 tiles by 2 drawn whole from its north-west corner.
// A stage at the choir's north end: two broad stone steps rising out of the flood, the altar block on top under a dark red frontal with a
// gold cross worked on it, an iron cross standing behind, and candles crowded on the altar and down both steps, all of them lit.
piece('high_altar',{kind:'cover',ft:'HALTAR',label:"High altar (monastery)",studio:['high_altar'],
art(cv,u,x,y,R2,bp){if(cv.f!==FT.HALTAR)return;
  const K='#000000',SL='#4a5684',SM='#323a62',SD='#1e2442',CL='#5a2030',CD='#3a1420',GD='#8a7038',GL='#a89050',WX='#7a6a44',WS='#54482e',FI='#ffc070',FO='#e87830',IR='#2a2a34',IL='#44445a';
  const box=(a,top,w,d,h)=>{/* a stone block: its top at real depth, its front face h tall, a black outline round it */R2(a-1,top-1,w+2,d+h+2,K);R2(a,top,w,d,SL);R2(a,top,w,1,'#5a68a0');R2(a,top+d,w,h,SM);R2(a,top+d,w,1,SL);R2(a,top+d+h-2,w,2,SD);
    for(let q=a+14;q<a+w-4;q+=16)R2(q,top+d+2,1,h-4,SD)/* the joints between the facing slabs */};
  const cand=(a,b,h,s)=>{/* a fat wax candle, its foot at b, lit: drawn in the keep pass (old yellowed wax, the flame) */FL.push([a,b,h,Math.sin(t*12+s*2.3)>0?1:0])};const FL=[];
  box(0,-8,112,30,10);/* the lower step, its tread just clear of the water */
  box(10,-24,92,26,16);/* the upper step */
  /* the iron cross standing behind the altar, taller than a man */R2(52,-88,9,58,K);R2(40,-76,33,9,K);R2(54,-87,5,56,IR);R2(42,-75,29,7,IR);R2(54,-87,2,56,IL);R2(42,-75,29,2,IL);R2(53,-31,7,2,K);
  /* the altar block: stone under its frontal */box(30,-40,52,12,22);
  R2(29,-41,54,14,K);R2(30,-40,52,12,CL);R2(30,-40,52,1,'#6e2a3a');/* the cloth over its top */R2(29,-28,54,16,K);R2(30,-28,52,14,CL);R2(30,-15,52,1,CD);
  R2(30,-28,52,2,GD);R2(30,-15,52,1,GD);for(let q=32;q<82;q+=6)R2(q,-14,3,2,GD)/* its gold border and fringe */;
  R2(54,-26,4,10,GL);R2(51,-23,10,3,GL);R2(55,-26,1,10,GD)/* the gold cross worked on the frontal */;
  /* candles crowded on the altar, a short row at the back and taller ones at the ends */for(const[a,h]of[[33,10],[39,7],[45,12],[63,12],[69,7],[75,10]])cand(a,-30,h,a);for(const[a,h]of[[36,5],[72,5]])cand(a,-35,h,a+1);
  /* and down the steps, in clumps either side, some burnt low */for(const[a,b,h]of[[13,-1,9],[19,-1,6],[24,0,4],[86,-1,8],[92,-1,5],[96,0,7],[3,13,6],[8,14,4],[102,13,7],[98,14,4],[48,1,4],[62,1,5]])cand(a,b,h,a+b);
  {const fl=()=>{for(const[a,b0,h,f]of FL){const b=b0-h;R2(a-1,b-1,6,h+2,K);R2(a,b,4,h,WX);R2(a+3,b,1,h,WS);R2(a,b,4,1,'#a89660');if(cv.cold){R2(a+1,b-1,1,1,'#0c0a10');continue}/* put down unlit in an interior */R2(a+1,b-4-f,2,3+f,FI);R2(a+1,b-2,2,1,FO)}};if(typeof nesKeep==='function')nesKeep(fl);else fl()}
  if(bp>0)R2(0,-8,112,40,`rgba(0,0,0,${bp*.4})`)}});
