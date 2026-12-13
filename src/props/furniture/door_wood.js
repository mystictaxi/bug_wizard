// Wooden door (burns): furniture type FT.DOOR. The monastery's side rooms whose doorway runs north-south are shut by one:
// old planks on iron bands across the whole doorway, 40 px tall (his hood clears it by a head), standing on its own row. Burn it down to
// get in (it burns like any wooden furniture and leaves ash). Two tones of wood, iron in two, a black outline; muted, pulled toward grey.
piece('door_wood',{kind:'furn',ft:'DOOR',label:"Wooden door (burns)",studio:['door_wood'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f!==FT.DOOR)return;const WB='#3a2c26',WL='#4c3a30',WS='#221812',IR='#2a2c36',IL='#44485a',K='#08070a',ch=fburn[k]>0?1-fburn[k]/3.2:0,x0=w?0:1,x1=e?16:15;
  R2(x0,-25,x1-x0,1,K);R2(x0,-24,x1-x0,40,WB);for(let q=x0+3;q<x1;q+=4){R2(q,-24,1,40,WS);R2(q-3,-24,1,40,WL)}/* the planks, each lit on its left and split from the next */
  if(!w)R2(0,-25,1,41,K);if(!e)R2(15,-25,1,41,K);
  for(const by of[-19,-3,9]){R2(x0,by,x1-x0,2,IR);R2(x0,by,x1-x0,1,IL);for(let q=x0+2;q<x1;q+=5)R2(q,by,1,1,'#5a5e70')}/* the iron bands and their rivets */
  if(!e&&same(-1)&&same(-2))R2(10,0,2,3,IL)/* the ring pull, on the east leaf */;
  if(hs&4)R2(x0+((hs>>5)%12),-24+((hs>>9)%30),1,4,WS);if(hs&8)R2(x0+1,12,x1-x0-2,2,'#1a2a1e')/* a crack; algae where the water laps it */;
  R2(x0,15,x1-x0,1,K);if(ch)R2(0,-25,16,41,`rgba(0,0,0,${(ch*.8).toFixed(2)})`)
}});
