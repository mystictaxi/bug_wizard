// Wooden door (burns): furniture type FT.DOOR.
piece('door_wood',{kind:'furn',ft:'DOOR',label:"Wooden door (burns)",studio:[],nostudio:'no map places a wooden door right now',
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.DOOR){const ch=fburn[k]>0?1-fburn[k]/3.2:0;R2(xa,-24,xb-xa,40,'#2a2030');for(let q=xa+2;q<xb;q+=4)R2(q,-23,1,38,WD);R2(xa,-24,xb-xa,1,rim);R2(xa,-18,xb-xa,2,'#3a3e52');R2(xa,-2,xb-xa,2,'#3a3e52');R2(xa,10,xb-xa,2,'#3a3e52');if(!e)R2(14,-24,2,40,WD);if(!w)R2(0,-24,2,40,WD);if(e)R2(13,-4,2,2,'#7a80a0');if(ch)R2(0,-24,16,40,`rgba(0,0,0,${(ch*.8).toFixed(2)})`)}
}});
