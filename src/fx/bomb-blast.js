/* a bomb blast: drawn in the depth pass at its own row (draw.boom), so a blast in front of the great head shows over it */
const drawBoom=b=>{const p=b.t/.8,r=TS*(.5+2.3*(1-Math.pow(1-Math.min(1,b.t/.35),3))),x=X(b.x),y=Y(b.y);{/* nes: the blast in the fire's four flat colours (FIRE4), one art pixel at a time on the ground's grid: a pale core inside amber, orange and a
    red rim, its edge broken by a rising noise (no dither, no blending); as it cools the heart burns out first, leaving a ragged ring of flame that breaks into clumps */
    const g=Math.max(1,Math.round(TS*dpr/16)),gx=((Math.round(X(0)*dpr)%g)+g)%g,gy=((Math.round(Y(0)*dpr)%g)+g)%g,cx=x*dpr,cy=y*dpr,R0=r*dpr,i0=Math.floor((cx-R0-gx)/g),i1=Math.ceil((cx+R0-gx)/g),j0=Math.floor((cy-R0-gy)/g),j1=Math.ceil((cy+R0-gy)/g),sd=b.x*7.3+b.y*3.1,TH=[.14,.38,.62,.86],ps=[[],[],[],[]];
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=gx+(i+.5)*g,py=gy+(j+.5)*g,d=Math.hypot(px-cx,(py-cy)*1.08)/R0;if(d>1.05)continue;const n=fjN(i*.24+sd,j*.24+b.t*7)*.72+fjN(i*.45+sd*2,j*.45+b.t*11)*.28;
      let v=(1-Math.pow(Math.min(1,d),1.6))*(1.3-p*1.25)+.22*(1-p)+(n-.5)*(.4+.55*p)-Math.max(0,p-.3)*Math.max(0,1-d*1.25)*1.6;let ci=-1;for(let q=0;q<4;q++)if(v>=TH[q])ci=q;if(ci>=0)ps[ci].push(i,j)}
    ctx.save();for(let q=0;q<4;q++){if(!ps[q].length)continue;ctx.fillStyle=FIRE4H[q];ctx.beginPath();const a=ps[q];for(let k=0;k<a.length;k+=2)ctx.rect((gx+a[k]*g)/dpr,(gy+a[k+1]*g)/dpr,g/dpr,g/dpr);ctx.fill()}ctx.restore();return}
    };
