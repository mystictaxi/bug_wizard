// Table: furniture type FT.TABLE. The one table, any size: a planked top whose planks run its length, a dark rim at its ends, an apron and stubby legs at
// the front. What stands on it is tabTop's choice (src/props/tables.js).
piece('table',{kind:'furn',ft:'TABLE',label:"Table",studio:['table','table_long','table_kitchen','table_bare'],box:[{h:10,n:8,up:14}],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.TABLE){const R3=(a,b,w,h,c)=>{const q=TS/16,x0=Math.round(x+a*q),y0=Math.round(y+b*q);ctx.fillStyle=TBLI&&FMK&&ctx===FMK.g?'#f00':MU(c);ctx.fillRect(x0,y0,Math.round(x+(a+w)*q)-x0,Math.round(y+(b+h)*q)-y0)};
    const n=same(-W),s2=same(W),ya=n?0:3,yb=s2?16:10,TOP='#4a3626',TOPL='#5a4430',SEAM='#2e2018',run=d=>{let c=1;for(let q=1;c<24&&same(d*q);q++)c++;for(let q=1;c<24&&same(-d*q);q++)c++;return c},long=run(W)>run(1)/* deeper than it is wide */;
    R3(0,ya,16,yb-ya,TOP);if(!w)R3(0,ya,1,yb-ya,SEAM);if(!e)R3(15,ya,1,yb-ya,SEAM);
    if(long){for(const px of(w?[4,9]:[5,10]))R3(px,ya,1,yb-ya,SEAM);if(((hs>>3)%5)===0)R3(w?1:2,ya+((hs>>6)%Math.max(1,yb-ya-1)),3,1,SEAM)}
    else{for(const py of(n?[2,7,12]:[8,13]))if(py<yb)R3(w?0:1,py,(e?16:15)-(w?0:1),1,SEAM);
      if(((hs>>3)%3)===0){const band=n?((hs>>5)&1?[0,2]:[3,4]):((hs>>5)&1?[4,4]:[9,4]);if(band[0]>=ya&&band[0]+band[1]<=yb)R3(3+((hs>>7)%10),band[0],1,band[1],SEAM)}}
    if(!n){R3(0,ya,16,1,TOPL);if(!w)R3(0,ya,1,1,SEAM);if(!e)R3(15,ya,1,1,SEAM);R3(0,ya-1,16,1,rim)}
    if(!s2){R3(0,10,16,3,'#2a1c14');R3(0,10,16,1,SEAM);if(!w)R3(1,13,2,3,WD);if(!e)R3(13,13,2,3,WD)}
    const sl=tblSlot(k);if(sl){TBLI=1;try{sl.fn(R3,sl.ox,sl.oy)}finally{TBLI=0}}}
}});
