// Bookcases (FT.BOOKCASE against a wall, FT.BSTACK free-standing): big, chunky, readable at a glance. One tile deep, any number of tiles
// wide (a run joins into one case: inner tiles drop their side posts). Black outline, walnut carcass in two tones, a heavy cornice, dark
// shelf openings packed with upright books (marked apart like things on a table, so their spines keep their own colours).
// The wall case stands taller than he does (about 44 art px to his 31); the free-standing stack is a little shorter, its top seen at depth
// with a few books lying flat on it, thick end panels, and feet: it is open both sides, so it reads as a stack you walk round.
const BKC=['#4a1e1c','#1e2a46','#203424','#54401e','#5a5244','#34203a','#3e281e']/* dark, so firelight never takes a spine to white */;
function bookRow(R2,x0,x1,yb,hmax,hs){let bx=x0,h=hs>>>0;const K='#000000';
  while(bx<x1){h=(Math.imul(h,1103515245)+12345)>>>0;const bw=2+((h>>>9)%3===0?1:0),bh=hmax-((h>>>12)%3);if(bx+bw>x1)break;
    if((h>>>20)%9===0){bx+=bw;continue}/* a gap where one was taken */
    TBLI=1;try{R2(bx,yb-bh,bw,bh,BKC[(h>>>16)%BKC.length]);if(bw>2)R2(bx+1,yb-bh+2,1,1,'#5a5244')/* a label */}finally{TBLI=0}
    R2(bx+bw-1,yb-bh,1,bh,K);/* the dark seam between spines */bx+=bw}}
piece('bookcase',{kind:'furn',ft:'BOOKCASE',label:"Bookcase (against a wall)",studio:['bookcase'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs){
  if(f!==FT.BOOKCASE)return;const K='#000000',WD=['#6a5240','#4a3628','#3a2a20','#1a120e'],a0=w?0:1,a1=e?16:15,T=-31,FL=14;
  const ci=a0+(w?0:1),cw=a1-a0-(w?0:1)-(e?0:1);R2(a0,T-5,a1-a0,FL-T+6,K);/* outline */R2(ci,T+1,cw,FL-T-1,WD[1]);
  R2(ci,T-4,cw,4,WD[0]);R2(ci,T-4,cw,1,rim);/* the cornice's top, seen at depth: a thick slab */R2(a0,T,a1-a0,1,K);R2(ci,T+1,cw,3,WD[2]);R2(a0,T+4,a1-a0,1,K);/* its front edge */
  const p0=a0+(w?0:3),p1=a1-(e?0:3);/* side posts three wide at the case's ends */
  for(const[o0,o1]of[[T+6,T+16],[T+18,T+28],[T+30,T+40]]){R2(p0,o0,p1-p0,o1-o0,WD[3]);bookRow(R2,p0,p1,o1,o1-o0-2,hs+o0*7);R2(p0,o1,p1-p0,1,WD[0])/* the shelf's lit edge */}
  R2(a0+(w?0:1),FL-2,a1-a0-(w?0:1)-(e?0:1),2,WD[2])/* the plinth */
}});
piece('book_stack',{kind:'furn',ft:'BSTACK',label:"Book stack (free-standing)",studio:['book_stack'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs){
  if(f!==FT.BSTACK)return;const K='#000000',WD=['#6a5240','#4a3628','#3a2a20','#1a120e'],a0=w?0:1,a1=e?16:15,T=-24,FL=13;
  R2(a0,T-8,a1-a0,FL-T+9,K);/* outline, the top included */R2(a0+(w?0:1),T-7,a1-a0-(w?0:1)-(e?0:1),5,WD[0]);R2(a0+(w?0:1),T-7,a1-a0-(w?0:1)-(e?0:1),1,rim);/* the top, seen at depth: a thick slab */R2(a0,T-2,a1-a0,1,K);R2(a0+(w?0:1),T-1,a1-a0-(w?0:1)-(e?0:1),2,WD[2]);/* its front edge */
  if(hs%3===0){TBLI=1;try{const bx=a0+3+(hs>>>4)%5;R2(bx,T-6,6,2,BKC[(hs>>>8)%BKC.length]);R2(bx+1,T-8,5,2,BKC[(hs>>>12)%BKC.length])}finally{TBLI=0}R2(a0+3+(hs>>>4)%5,T-4,6,1,K)}/* books left lying flat on it */
  R2(a0+(w?0:1),T+1,a1-a0-(w?0:1)-(e?0:1),FL-T-3,WD[1]);
  const p0=a0+(w?0:4),p1=a1-(e?0:4);if(!w)R2(a0+1,T+1,3,FL-T-3,WD[2]);if(!e)R2(a1-4,T+1,3,FL-T-3,WD[2]);/* thick end panels */
  for(const[o0,o1]of[[T+2,T+12],[T+14,T+24],[T+26,T+35]]){R2(p0,o0,p1-p0,o1-o0,WD[3]);bookRow(R2,p0,p1,o1,o1-o0-2,hs+o0*13);R2(p0,o1,p1-p0,1,WD[0])}
  if(!w){R2(a0,FL-1,4,3,K);R2(a0+1,FL-1,2,2,WD[2])}if(!e){R2(a1-4,FL-1,4,3,K);R2(a1-3,FL-1,2,2,WD[2])}/* feet */
}});
