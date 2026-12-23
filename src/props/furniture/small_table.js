// Small table: furniture type FT.STABLE.
piece('small_table',{kind:'furn',ft:'STABLE',label:"Small table",studio:['small_table'],box:[{h:10,n:8,up:6}],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
if(f===FT.STABLE){const n=same(-W),s2=same(W),ya=n?0:2;R2(xa,ya,xb-xa,(s2?16:10)-ya,STT);ctx.fillStyle='rgba(0,0,0,.28)';if(((j%3)+3)%3===0)ctx.fillRect(x+xa*u,y+ya*u,(xb-xa)*u,u);ctx.fillStyle='rgba(255,255,255,.04)';ctx.fillRect(x+(xa+2)*u,y+(ya+2)*u,3*u,u);
    if(!s2){R2(xa,10,xb-xa,3,STM);R2(xa,13,xb-xa,1,STD);if(!w)R2(1,13,3,3,STD);if(!e)R2(12,13,3,3,STD)}else if(j%4===0){if(!w)R2(1,12,3,4,STD);if(!e)R2(12,12,3,4,STD)}if(!n)R2(xa,ya,xb-xa,1,rim)}
}});
