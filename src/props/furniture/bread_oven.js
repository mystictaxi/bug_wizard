// Bread oven: furniture type FT.OVEN.
piece('bread_oven',{kind:'furn',ft:'OVEN',label:"Bread oven",studio:['bread_oven'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.OVEN){if(furn[k-1]===FT.OVEN)return;// a domed bread oven built against the wall (2 tiles, 1.5 m, 20 px): stone and brick, soot over its arched mouth, embers inside
    const BR='#1f2250',BRL='#2a3066',BRD='#10122e',SOOT='#0e0e1c';R2(0,13,32,3,'rgba(0,0,0,.34)');
    for(let r=-20;r<14;r++){const k2=(r+20)/34,hw=r<-6?Math.round(15*Math.sqrt(Math.max(0,1-((r+6)/14)**2))):15;if(hw>0)R2(16-hw,r,hw*2,1,r<-6?BRL:BR)}
    for(let r=-4;r<13;r+=4)R2(1,r,30,1,BRD);for(let r=-2;r<13;r+=4)for(let c=4+((r/2)&1)*4;c<30;c+=8)R2(c,r,1,2,BRD);R2(14,-21,4,2,BRD);R2(15,-23,2,2,BRD);// courses, a flue
    R2(1,-6,1,19,BRL);R2(30,-6,1,19,BRD);for(let q=0;q<5;q++)R2(9+q*3,-10+(q%2),2,6-(q%2)*2,SOOT);// soot licks above the mouth
    R2(10,3,12,10,'#050308');R2(11,1,10,2,'#050308');R2(13,0,6,1,'#050308');R2(9,13,14,2,BRD);R2(9,12,14,1,'#3a3e78');
    const ash=hearths.some(q=>q.kitchen&&q.lit);for(let q=0;q<4;q++){const on=Math.sin(t*1.7+q*2.3+k)>.3;R2(12+q*2.5,11,1,1,ash&&on?'#d05020':'#3a2a2a')}if(hs&2)R2(6,6,2,1,BRD)}
}});
