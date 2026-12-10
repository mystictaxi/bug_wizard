// Table: furniture type FT.TABLE.
piece('table',{kind:'furn',ft:'TABLE',label:"Table",studio:['table'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.TABLE&&feast&&feast[k]){const R2=(a,b,w,h,c)=>{const q=TS/16,x0=Math.round(x+a*q),y0=Math.round(y+b*q);ctx.fillStyle=TBLI&&FMK&&ctx===FMK.g?'#f00':MU(c);ctx.fillRect(x0,y0,Math.round(x+(a+w)*q)-x0,Math.round(y+(b+h)*q)-y0)};const n=same(-W),s2=same(W),ya=n?0:3,yb=s2?16:10,TOP='#4a3626',TOPL='#5a4430',SEAM='#2e2018',RUN='#4a1e28',RUNE='#8a6a34';
    // one long planked top across both tiles: dark rim on the outside edges, planks running the length, a cloth runner down the middle
    R2(0,ya,16,yb-ya,TOP);if(!w)R2(0,ya,1,yb-ya,SEAM);if(!e)R2(15,ya,1,yb-ya,SEAM);
    for(const px of(w?[4,9]:[5,10]))R2(px,ya,1,yb-ya,SEAM);if(((hs>>3)%5)===0)R2(w?1:2,ya+((hs>>6)%Math.max(1,yb-ya-1)),w?3:3,1,SEAM);
    R2(w?0:13,ya,3,yb-ya,RUN);R2(w?2:13,ya,1,yb-ya,RUNE);
    if(!n){R2(0,ya,16,1,TOPL);if(!w)R2(0,ya,1,1,SEAM);if(!e)R2(15,ya,1,1,SEAM);R2(0,ya-1,16,1,rim)}
    if(!s2){R2(0,10,16,3,'#2a1c14');R2(0,10,16,1,SEAM);R2(w?0:13,10,3,2,'#3a141c');if(!w)R2(1,13,2,3,WD);if(!e)R2(13,13,2,3,WD)}
    TBLI=1;try{if(w&&feast[k]>1){const kd=feast[k]-2,C2=(a,b,ww,hh,c)=>R2(a*1.5,b*1.5-5,ww*1.5,hh*1.5,c);
      if(kd===0){pxOval(C2,-7,7,14,5,'#5e5e68');pxOval(C2,-6,7.5,12,3,'#44444c');C2(-4,3,7,6,'#5a3a26');C2(-3,4,5,4,'#4a2e1e');C2(-4,3,7,1,'#6a4630');C2(3,5,3,1,'#c8c0a0');C2(5,4,1,3,'#d8d0b0');C2(-3,4,1,1,'#7a8a4a');C2(0,6,2,1,'#6a7a3a');C2(-1,8,1,1,'#8a9a5a');C2(-5,10,3,1,'#2e2618')}
      else if(kd===1){pxOval(C2,-6,6,12,6,'#4e3e30');pxOval(C2,-5,6,10,2,'#6e5e48');C2(-4,4,3,3,'#4a3a4a');C2(-1,3,3,3,'#5a4a34');C2(2,4,3,3,'#3e4a2e');C2(-2,6,3,2,'#3a2e3a');C2(-3,4,1,1,'#9aa880');C2(3,4,1,1,'#a8b090');C2(0,3,1,1,'#8a9870');C2(-1,6,1,1,'#9aa880')}
      else{pxOval(C2,-7,7,14,5,'#5e5e68');pxOval(C2,-6,7.5,12,3,'#44444c');C2(-4,5,8,4,'#6a4a2a');C2(-4,5,8,1,'#8a6a3a');C2(-1,6,3,2,'#24160c');C2(-3,6,2,1,'#7a8a4a');C2(2,7,1,1,'#7a8a4a');C2(-4,8,1,1,'#8a9a5a')}
      for(let f=0;f<3;f++){const an=t*(4+f*1.7)+(hs%9)+f*2.1;C2(Math.round(Math.cos(an)*4.5)-.5,Math.round(1.5+Math.sin(an*1.3)*2),1,1,'#08080c')}}
    else if(!(e&&feast[k+1]>1)){const it=hs%7,ox=w?5:3;if(it<3){pxOval(R2,ox,ya+3,7,4,'#8a8a96');pxOval(R2,ox+1,ya+3,5,2,'#c8c8d4');if(it===1)pxOval(R2,ox+2,ya+4,3,2,'#6a3a24')}else if(it===3){R2(ox+2,ya+1,2,5,'#8a6a2a');R2(ox+1,ya,4,1,'#d8b060')}else if(it===4){R2(ox+2,ya-3,2,7,'#5a5048');R2(ox+2,ya-5,2,2,'#e8e0c0');R2(ox+2,ya-7,2,2,'#ffb040')}else if(it===5){pxOval(R2,ox,ya+3,7,4,'#7a5030');pxOval(R2,ox+1,ya+3,5,2,'#a87848')}else{R2(ox+1,ya+2,3,3,'#6a6070');pxOval(R2,ox+4,ya+4,5,3,'#c8c8d4')}}}finally{TBLI=0}}
  else if(f===FT.TABLE&&solid[k]!==11){const R3=(a,b,w,h,c)=>{const q=TS/16,x0=Math.round(x+a*q),y0=Math.round(y+b*q);ctx.fillStyle=TBLI&&FMK&&ctx===FMK.g?'#f00':MU(c);ctx.fillRect(x0,y0,Math.round(x+(a+w)*q)-x0,Math.round(y+(b+h)*q)-y0)};const n=same(-W),s2=same(W),ya=n?0:3,yb=s2?16:10,TOP='#4a3626',TOPL='#5a4430',SEAM='#2e2018';
    // the great hall's look: one planked top across the whole table, planks running its length, a dark rim at the ends, an apron and legs at the front
    R3(0,ya,16,yb-ya,TOP);if(!w)R3(0,ya,1,yb-ya,SEAM);if(!e)R3(15,ya,1,yb-ya,SEAM);
    for(const py of(n?[2,7]:[8,13]))if(py>ya&&py<yb)R3(w?0:1,py,(e?16:15)-(w?0:1),1,SEAM);
    if(((hs>>3)%3)===0){const band=n?((hs>>5)&1?[0,2]:[3,4]):((hs>>5)&1?[4,4]:[9,4]);if(band[0]>=ya&&band[0]+band[1]<=yb)R3(3+((hs>>7)%10),band[0],1,band[1],SEAM)}
    if(!n){R3(0,ya,16,1,TOPL);if(!w)R3(0,ya,1,1,SEAM);if(!e)R3(15,ya,1,1,SEAM);R3(0,ya-1,16,1,rim)}
    if(!s2){R3(0,10,16,3,'#2a1c14');R3(0,10,16,1,SEAM);if(!w)R3(1,13,2,3,WD);if(!e)R3(13,13,2,3,WD)}
    // what's left on it suits the room
    let qx=0;while(qx<14&&furn[k-qx-1]===FT.TABLE)qx++;let L=qx+1;while(L<16&&furn[k-qx+L]===FT.TABLE)L++;
    const one=!n&&!s2,row=n?1:0,base=k-qx-(n?W:0),th=tblTheme(k),cq=Math.max(1,L>>1),mx=v=>{v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return(v^(v>>>16))>>>0},h=mx(base*131+qx*17+row*7+1);
    const SC=(o,p,S)=>(a,b,ww,hh,c)=>R3(o+(a-o)*S,p+(b-p)*S,ww*S,hh*S,c);
    if(row===0&&L>=2&&qx===cq){const p=one?9:13;TBLI=1;try{TBLCP[th](SC(0,p,1.5),p,h)}finally{TBLI=0}}
    else if(!(row===0&&L>=2&&qx===cq-1)&&h%20>=3){const list=TBLIT[th],it=list[(h>>>4)%list.length],ox=6+((h>>>9)%5),oy=one?7+((h>>>13)%2):row?5+((h>>>13)%3):9+((h>>>13)%3);TBLI=1;try{it(SC(ox,oy,1.4),ox,oy,h)}finally{TBLI=0}}}
  else if(f===FT.TABLE){const n=same(-W),s2=same(W),ya=n?0:2;R2(xa,ya,xb-xa,(s2?16:10)-ya,WT);ctx.fillStyle='rgba(0,0,0,.2)';for(let q=ya+3;q<(s2?16:10);q+=4)ctx.fillRect(x+xa*u,y+q*u,(xb-xa)*u,u);
    if(!s2){R2(xa,10,xb-xa,2,WM);if(!w)R2(1,12,2,4,WD);if(!e)R2(13,12,2,4,WD)}if(!n)R2(xa,ya,xb-xa,1,rim);
    const it=hs%11;if(it<2){R2(5,ya+3,5,3,'#3e4256');R2(6,ya+3,3,1,'#7e84a0')}else if(it===2){R2(9,ya+1,2,5,'#4a5068');R2(9,ya,2,1,'#9aa0ba')}else if(it===3){R2(4,ya+4,6,1,'#2a2e40')}}
}});
