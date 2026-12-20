// DEPTH RULE (3/4 view): every wall tile and every thing on the ground has a depth = the row its foot stands on. A thing is drawn in the wall pass
// just before the walls of its own row: walls of earlier rows (behind it) end up under it, walls of its row and later (in front of it) cover it.
// A point inside a wall tile is on that wall's south face, so it counts as standing in front of it. Queue things with depthQueue([[x,y,drawFn],...]).
/* a rainbow bug flies: indoors it is queued by row like the other fliers, and over a nest heap it hovers in front of it (Dec 5) */function drawRainbow(r){if(NESA&&!drawRainbow.k){drawRainbow.k=1;try{nesKeep(()=>drawRainbow(r))}finally{drawRainbow.k=0}return}/* nes: the rainbow bug keeps its own colours */const x=X(r.x),y=Y(r.y),s=TS*.24,hue=(t*160+r.ph*60)%360,fl=Math.abs(Math.sin(t*30+r.ph)),fade=Math.min(1,r.life/2);ctx.save();ctx.globalAlpha=fade;ctx.translate(x,y);ctx.rotate(r.h);
    if(r.bad){rbwBadDraw(r,s,fl);ctx.restore();return}ctx.shadowColor=`hsl(${hue},100%,70%)`;ctx.shadowBlur=16;for(const sg of[-1,1]){ctx.fillStyle=`hsla(${(hue+sg*60+360)%360},95%,70%,.75)`;ctx.beginPath();ctx.ellipse(-s*.2,sg*s*(.5+.4*fl),s*1,s*(.3+.4*fl),sg*.5,0,6.283);ctx.fill()}
    const g=ctx.createLinearGradient(-s,0,s,0);g.addColorStop(0,`hsl(${hue},95%,65%)`);g.addColorStop(.5,`hsl(${(hue+120)%360},95%,65%)`);g.addColorStop(1,`hsl(${(hue+240)%360},95%,65%)`);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,s,s*.55,0,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s*.7,0,s*.22,0,6.283);ctx.fill();ctx.restore()}
/* a tainted rainbow bug: the same moth, but bile green with bruise-purple wings and spots, a black outline and a red eye, no shimmer; it drips */
function rbwBadDraw(r,s,fl){const B=GFLW.bile,U=GFLW.bruise,blink=Math.floor(t*2+r.ph)%4===0/* a sick pulse now and then */;for(const sg of[-1,1]){const wy=sg*s*(.5+.4*fl);ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(-s*.2,wy,s*1.08,s*(.38+.4*fl),sg*.5,0,6.283);ctx.fill();ctx.fillStyle=U[0];ctx.beginPath();ctx.ellipse(-s*.2,wy,s,s*(.3+.4*fl),sg*.5,0,6.283);ctx.fill();ctx.fillStyle=B[1];ctx.fillRect(-s*.6,wy-s*.12,s*.26,s*.26)}
  ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(0,0,s*1.12,s*.67,0,0,6.283);ctx.fill();ctx.fillStyle=blink?B[2]:B[1];ctx.beginPath();ctx.ellipse(0,0,s,s*.55,0,0,6.283);ctx.fill();ctx.fillStyle=U[1];ctx.fillRect(-s*.55,-s*.28,s*.28,s*.28);ctx.fillRect(-s*.1,s*.05,s*.26,s*.26);ctx.fillStyle=EYE_RED;ctx.fillRect(s*.55,-s*.15,s*.3,s*.3)}
function depthRow(x,y){const i=Math.floor(x),j=Math.floor(y);if(i>=0&&i<W&&j>=0&&j<H){const v=solid[i+j*W];if(v===1||v===4||v===6||v===7||v===8||v===12)return j+1}return j}
function depthQueue(list){const q=draw.dq||(draw.dq=[]);q.length=0;for(const[x,y,f]of list)q.push([depthRow(x,y),f,x,y]);draw.dqLay=[];draw.gLay=[];draw.pLay=[]}
// SPILL RULE: in this view a thing is hidden only by what stands in front of its own body (same columns). A sprite is wider than its body (a flame's tongues),
// so after the wall pass each queued thing is laid again everywhere except over occluders in front of it that also cover its body: a wall run reaching
// across its column, or a stair flight's masonry it stands behind. Tongues beside a pier or a flight's edge stay in front; a flame behind a wall stays hidden.
const occl=v=>v===1||v===4||v===6||v===7||v===12;
function depthSpill(){const q=draw.dq;if(!q||!q.length)return;const sv=ctx;ctx.save();ctx.imageSmoothingEnabled=false;
  for(const[r,f,x,y]of q){const bc=Math.floor(x),c0=Math.floor(x-1.1),c1=Math.floor(x+1.1),top=Y(y)-TS*2.6,bot=Y(y)+TS*.6;ctx.save();ctx.beginPath();
    for(let c=c0;c<=c1;c++){if(c<0||c>=W)continue;const ex=[];
      for(let jj=r;jj<Math.min(H,r+12);jj++){const v=solid[c+jj*W];if(!occl(v))continue;const yb=Y(jj+1),h=wallH[c+jj*W]||1.5;if(yb<top)continue;if(yb-TS-h*TS>bot)break;
        let cov=true;for(let cc=c;cc!==bc;cc+=Math.sign(bc-c))if(!occl(solid[cc+jj*W])){cov=false;break}if(cov&&!occl(solid[bc+jj*W])&&c!==bc)cov=false;if(cov)ex.push([yb-TS-h*TS-TS*.3,yb])}
      if(L1M&&L1.grand)for(const[mx,my,mw,mh]of L1.grand.mass)if(c>=mx-1&&c<=mx+mw&&x>=mx&&x<mx+mw&&y<my+mh)ex.push([-1e9,1e9]);
      ex.sort((a,b)=>a[0]-b[0]);let yy=top;for(const[a,b]of ex){if(a>yy)ctx.rect(X(c),yy,TS,Math.min(a,bot)-yy);yy=Math.max(yy,b);if(yy>=bot)break}if(yy<bot)ctx.rect(X(c),yy,TS,bot-yy)}
    ctx.clip();f();ctx.restore()}
  ctx.restore();ctx=sv}
// draw everything queued for rows lo..hi onto the main canvas, and again over the see-through layer's walls that are behind it (those were laid on wallLay)
function depthDrawRows(lo,hi){const q=draw.dq;if(!q||!q.length)return;const sv=ctx,m=wallMain||ctx,lay=draw.dqLay||[];let any=0;
  /* a row takes everything from it up to the next (a thing queued at 12.5 goes with row 12; before, it fell between rows and only the spill pass drew it, in a box round it) */
  for(const[r,f]of q)if(r>=lo&&r<hi+1){any=1;ctx=m;ctx.save();ctx.imageSmoothingEnabled=false;f();ctx.restore()}
  if(any&&wallMain&&lay.length){ctx=wallLay;for(const[r,f]of q){if(r<lo||r>=hi+1)continue;ctx.save();ctx.beginPath();let n=0;for(const[i,j]of lay){if(j>=r)continue;const h=wallH[i+j*W]||1.5,yb=Y(j)+TS;ctx.rect(X(i),yb-TS-h*TS,TS,TS+h*TS);n++}for(const[gx,gy,gw,gh,gr]of draw.gLay||[])if(gr<r){ctx.rect(gx,gy,gw,gh);n++}if(n){ctx.clip();ctx.imageSmoothingEnabled=false;f()}ctx.restore()}}
  ctx=sv}
