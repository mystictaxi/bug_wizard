// Bone heap (the monastery's maze): furniture type FT.BHEAP, a cover 3 tiles by 2 packed into a corner. A great mound of big skulls, the
// top ones furthest back, long bones jutting out, a black outline round it all; too heavy to shift. Its pixels come from the bones' own
// sprite maker (boneSprite, 'mound'), kept in their own bone greys (marked apart, as things on a table are).
piece('bone_heap',{kind:'cover',ft:'BHEAP',label:"Bone heap (maze corner)",studio:['bone_heap'],
art(cv,u,x,y,R2,bp){if(cv.f!==FT.BHEAP)return;
  const b=cv.bh||(cv.bh={p:'mound',fx:cv.fx||1,ch:1,sc:1,ol:1});if(!b.px)b.px=boneSprite(b);const LB=shadeAt(cv.x+1.5,cv.y+1.5);if(LB<.3)return;/* lit like the walls: black in the dark, a step down its ramp in dim light (it never glows) */const dim=0,C=dim?[0,'#2e4466','#3a5e83','#10141c','rgba(4,4,12,.5)','#2e4466','#08070a','#22324c']:[0,'#767b93','#a2a7bf','#2c2f42','rgba(4,4,12,.5)','#5c6079','#08070a','#4a4e64'];
  TBLI=1;try{for(const[px,py,c]of b.px)R2(24+(b.fx>0?px:-px-1),28+py,1,1,C[c])}finally{TBLI=0}}});
