function drawPitDark(i0,i1,j0,j1){if(!pit)return;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;if(!pit[k])continue;let a=1;for(let q=1;q<=7;q++){const kk=k-q*W;if(j-q<0)break;if(!pit[kk]){a=solid[kk]?1:Math.min(1,(q-1)*.3);break}}if(a<=.02)continue;ctx.fillStyle=`rgba(0,0,0,${a.toFixed(2)})`;ctx.fillRect(X(i),Y(j),TS,TS)}}
function drawHearths(i0,i1,j0,j1,only){// stone fireplaces set into the north walls: mantel, arched firebox, logs, and fire once lit. The kitchen's is a great walk-in hearth: a spit with a roast across it, a cauldron hung from a crane
  const u=Math.max(1,Math.round(TS/16));for(const hh of hearths){const N=hh.wide||2,Wp=16*N,big=!!hh.kitchen;if(only&&!only(hh))continue;if(hh.side!==0||hh.tx<i0-N||hh.tx>i1+1||hh.ty<j0-1||hh.ty>j1+3||!faceSeen(hh.x,hh.ty+1))continue;const x=X(hh.tx),b=Y(hh.ty+1),/* the stone in the walls' own stone colours (WALLT's 17,21,60 base); lit below like the walls (shadeWall), not by one flat level */
      sc=(r,g,bb)=>`rgb(${(r*.5)|0},${(g*.5)|0},${(bb*.68)|0})`,R2=(a,c,ww,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x+a*u),Math.round(b+c*u),Math.round(ww*u),Math.round(h*u))},H0=big?36:26,FB=big?25:15,cx=Wp/2;
    // surround + mantel (the great hearth's hood: soot-blackened above the opening)
    R2(-2,-H0,Wp+4,H0,sc(44,48,86));for(let q=-H0+2;q<0;q+=4)R2(-2,q,Wp+4,1,sc(30,33,62));R2(-4,-H0-3,Wp+8,4,sc(64,70,118));R2(-4,-H0-3,Wp+8,1,sc(120,140,220));R2(-4,-H0+1,Wp+8,1,sc(24,26,50));
    R2(-2,-H0,3,H0,sc(56,62,104));R2(Wp-1,-H0,3,H0,sc(56,62,104));
    if(big){for(let q=0;q<9;q++)R2(cx-18+q*4-(q%2),-H0+1,3,4+((q*7)%5),sc(18,18,28));R2(cx-14,-FB-7,28,3,sc(22,22,34));for(const sx of[3,Wp-6])R2(sx,-H0+3,3,H0-3,sc(36,40,74))}
    // hearthstone slab on the floor in front
    R2(-3,0,Wp+6,4,sc(50,55,96));R2(-3,0,Wp+6,1,sc(90,100,170));R2(-3,3,Wp+6,1,sc(22,24,44));if(big)for(let q=6;q<Wp;q+=11)R2(q,1,1,2,sc(28,30,56));
    {// its own fire's glow on the stone round the opening
      const wm=hh.lit&&!NESA/* the walls' light below has the fire already */?.55:0;if(wm>.02){ctx.save();ctx.globalCompositeOperation='lighter';const gx=x+cx*u,gy=b-6*u,rr=(big?44:30)*u,g=ctx.createRadialGradient(gx,gy,0,gx,gy,rr);g.addColorStop(0,`rgba(255,110,60,${(wm*.36).toFixed(3)})`);g.addColorStop(.5,`rgba(255,100,55,${(wm*.16).toFixed(3)})`);g.addColorStop(1,'rgba(255,130,50,0)');ctx.fillStyle=g;ctx.fillRect(Math.round(x-4*u),Math.round(b-(H0+3)*u),Math.round((Wp+8)*u),Math.round((H0+7)*u));ctx.restore()}}
    // arched firebox
    R2(4,-FB,Wp-8,FB,'#050308');R2(6,-FB-2,Wp-12,2,'#050308');R2(9,-FB-4,Wp-18,2,'#050308');R2(4,-FB,1,FB,sc(24,26,48));R2(Wp-5,-FB,1,FB,sc(24,26,48));
    for(let q=-FB+2;q<0;q+=3)R2(6,q,Wp-12,1,hh.lit?'rgba(120,40,20,.35)':'rgba(30,30,50,.5)');
    // andirons + logs (a heap of them in the great hearth)
    const lx0=big?cx-14:8,lw=big?28:16;R2(lx0,-4,2,4,'#26222c');R2(lx0+lw-2,-4,2,4,'#26222c');R2(lx0-1,-5,4,1,'#3a3444');R2(lx0+lw-3,-5,4,1,'#3a3444');
    R2(lx0,-3,lw,2,'#3a2418');R2(lx0+2,-5,lw-4,2,'#4a2e1c');R2(lx0+2,-5,lw-4,1,hh.lit?'#ffb060':'#5a3a24');if(big){R2(lx0+5,-7,lw-10,2,'#3e2616');R2(lx0+5,-7,lw-10,1,hh.lit?'#ffa050':'#4e3220')}
    {// the walls' light model on the stone, the andirons and the logs: darkness veil and flame warmth from wallLight in strips up the face, varying across it, so it takes light exactly as the wall around it
      ctx.save();ctx.beginPath();ctx.rect(Math.round(x-4*u),Math.round(b-(H0+3)*u),Math.round((Wp+8)*u),4*u);ctx.rect(Math.round(x-2*u),Math.round(b-H0*u),Math.round((Wp+4)*u),H0*u);ctx.rect(Math.round(x-3*u),b,Math.round((Wp+6)*u),4*u);ctx.clip();
      shadeWall(hh.tx-.25,hh.tx+N+.25,hh.ty+1,x-4*u,x+(Wp+4)*u,b-(H0+3)*u-TS,b+4*u,b);ctx.restore()}
    if(hh.lit){ctx.save();ctx.globalCompositeOperation='lighter';const nf=Math.round(lw/2.4)+1,fh=big?9:6;
      for(let q=0;q<nf;q++){const fx=lx0+q*2.4,hgt=fh+5*Math.sin(t*9+q*1.7)+(q%3)*2;for(let r=0;r<hgt;r++){const k=r/hgt,wid=Math.max(1,2.6*(1-k)),col=k<.35?'255,235,160':k<.7?'255,150,50':'220,70,30';ctx.fillStyle=`rgba(${col},${(.9-k*.6).toFixed(2)})`;ctx.fillRect(Math.round(x+(fx+Math.sin(t*11+q+r*.6)*.8)*u),Math.round(b+(-5-r)*u),Math.round(wid*u),u)}}
      for(let q=0;q<(big?7:4);q++){const ph=(t*.9+q*.29)%1;ctx.fillStyle=`rgba(255,${150+q*12},70,${(1-ph).toFixed(2)})`;ctx.fillRect(Math.round(x+(lx0+2+q*4+Math.sin(t*3+q)*2)*u),Math.round(b+(-6-ph*(FB-1))*u),u,u)}
      ctx.restore()}
    else{for(let q=0;q<Math.round(lw/3);q++){const on=Math.sin(t*2+q*2.1+hh.tx)>.6;R2(lx0+1+q*3,-2,1,1,on?'#c0401c':'#4a3a3a')}R2(lx0,-1,lw,1,'#3e3a44')}
    if(big){// the spit: tall iron dogs either side, a rod across, a carcass on it; the crane on the west jamb with a cauldron on its chain
      const IR='#2a2832',IRL='#4a4858',sy=-14;for(const dx of[lx0-3,lx0+lw+1]){R2(dx,sy,2,-sy,IR);R2(dx-1,sy-1,4,2,IRL)}R2(lx0-3,sy,lw+6,1,IRL);R2(lx0+lw+3,sy-1,2,3,IR);R2(lx0+lw+5,sy,1,4,IR);
      const rx=cx-6;R2(rx,sy-2,12,5,'#5a3424');R2(rx+1,sy-3,10,1,'#6e4430');R2(rx+2,sy+3,8,1,'#3a2016');R2(rx-1,sy-1,2,3,'#4a2a1c');R2(rx+11,sy-1,2,2,'#4a2a1c');R2(rx+3,sy+3,1,3,'#3e2418');R2(rx+8,sy+3,1,3,'#3e2418');
      if(hh.lit){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,170,90,${(.25+.1*Math.sin(t*7)).toFixed(2)})`;ctx.fillRect(Math.round(x+(rx+1)*u),Math.round(b+(sy-3)*u),10*u,u);ctx.restore()}
      const kx=7,ky=-FB+3;R2(kx,ky,1,FB-6,IR);R2(kx,ky,10,1,IR);R2(kx+1,ky+1,3,1,IR);R2(kx+8,ky+1,1,6,'#3a3844');// the crane and its chain
      R2(kx+4,ky+7,9,6,'#1c1c24');R2(kx+4,ky+7,9,1,'#3a3a46');R2(kx+5,ky+8,7,1,'#0c0c12');R2(kx+5,ky+12,7,1,'#101016');R2(kx+3,ky+8,1,2,'#2a2a34');R2(kx+13,ky+8,1,2,'#2a2a34');// the cauldron
      if(hh.lit&&Math.sin(t*1.3)>0){ctx.fillStyle='rgba(160,150,140,.18)';ctx.fillRect(Math.round(x+(kx+6+Math.sin(t*2))*u),Math.round(b+(ky+3-((t*3)%4))*u),2*u,2*u)}}}}
// the fireplace pieces, both drawn by drawHearths above
piece('hearth',{kind:'hearth',label:"Fireplace",studio:['hearth'],drawnBy:'drawHearths'});
piece('hearth_kitchen',{kind:'hearth',label:"Walk-in hearth (kitchen)",studio:['hearth_kitchen'],drawnBy:'drawHearths'});
