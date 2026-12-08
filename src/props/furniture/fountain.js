// Fountain: furniture type FT.FOUNT.
piece('fountain',{kind:'furn',ft:'FOUNT',label:"Fountain",studio:['fountain'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.FOUNT){if(furn[k-1]===FT.FOUNT||furn[k-W]===FT.FOUNT)return;const S=(a,b,w2,h2,c)=>{ctx.fillStyle=MU(c);ctx.fillRect(Math.round(x+a*u),Math.round(y+b*u),Math.max(1,Math.round(w2*u)),Math.max(1,Math.round(h2*u)))},
      lerp=(a,b,q)=>a+(b-a)*q,span=(y0,y1,a0,a1,b0,b1,c)=>{for(let yy=y0;yy<y1;yy++){const q=(yy-y0)/Math.max(1,y1-y0-1),A=Math.round(lerp(a0,a1,q)),B=Math.round(lerp(b0,b1,q));if(B>A)S(A,yy,B-A,1,c)}},
      D='#272b45',M='#3f4670',L='#5a6398',H='#7c86bd',K='#0b0c16';
    // pedestal
    S(6,40,52,6,L);S(6,40,52,1,rim);S(6,46,52,14,M);S(6,46,52,1,D);for(let q=10;q<58;q+=8)S(q,48,1,11,D);S(4,60,56,4,D);S(4,60,56,1,M);
    // wings, spread up behind (membrane + finger bones)
    span(-34,4,2,6,6,22,D);span(4,24,6,12,22,18,D);span(-34,4,58,42,62,58,D);span(4,24,42,46,58,52,D);
    span(-34,4,3,14,5,16,M);span(-34,4,8,17,10,19,M);span(-34,4,59,47,61,49,M);span(-34,4,54,45,56,47,M);S(2,-35,4,2,rim);S(58,-35,4,2,rim);
    for(const[a,b]of[[4,22],[9,20],[60,42],[55,44]])span(4,24,a+2,b-2,a+3,b-1,'#1a1d30');
    // crouched legs: knees high, claws gripping the ledge
    span(16,40,16,14,27,26,M);span(16,40,37,38,48,50,M);S(15,14,12,5,L);S(37,14,12,5,L);S(15,14,12,1,rim);S(37,14,12,1,rim);
    for(const cx of[13,17,21,25,38,42,46,50])S(cx,40,2,4,H);
    // hunched torso
    span(4,36,22,24,42,40,M);S(27,10,10,18,L);for(let q=12;q<28;q+=4)S(26,q,12,1,D);S(22,4,20,1,rim);
    // arms from shoulders down onto the knees
    span(4,18,18,14,24,20,L);span(4,18,40,44,46,50,L);S(13,16,8,3,H);S(43,16,8,3,H);
    // head jutting forward, horns, ears, brow, eyes, open maw
    S(24,-10,16,16,L);S(24,-10,16,1,rim);span(-22,-9,20,24,23,27,H);span(-22,-9,41,37,44,40,H);S(19,-23,3,2,rim);S(42,-23,3,2,rim);
    span(-8,-2,20,22,24,24,M);span(-8,-2,40,40,44,42,M);S(24,-5,16,2,D);S(27,-3,3,2,K);S(34,-3,3,2,K);S(28,-3,1,1,'rgba(255,90,170,.8)');S(35,-3,1,1,'rgba(255,90,170,.8)');
    S(27,1,10,5,K);S(28,1,1,2,H);S(31,1,1,2,H);S(33,1,1,2,H);S(36,1,1,2,H);S(29,5,1,1,H);S(34,5,1,1,H);
    for(let q=0;q<10;q++){const hx=(k*7+q*13)%44+10,hy=(k*3+q*11)%44+-4;S(hx,hy,1,1,'rgba(30,60,45,.55)')}
    return}
}});
