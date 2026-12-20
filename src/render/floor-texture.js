// floor texture for the view: whole 4x4-tile blocks (one theme, all plain floor) in one drawImage, else rows of 4, else single tiles; the texture repeats every 4 tiles so this is the same picture as one draw per tile, with ~10x fewer draws. Tiles outside i0..i1/j0..j1 only get drawn as part of a block (they're off screen)
function drawChancel(i0,i1,j0,j1){// the raised chancel: each tile's floor lifted by its height; a riser line where a step rises to the east, the platform's stone front where it meets the south wall
  if(!FLOORT)buildFloor();const u=Math.max(1,Math.round(TS/16));ctx.save();ctx.imageSmoothingEnabled=false;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W,e=daisLift[k];if(!e||solid[k])continue;const x=X(i),y=Y(j),lf=Math.round(e*TS),th=flOv[k]>=0?flOv[k]:ftheme[cellOf[k]]|0;
    if(stair[k]){// a step: one long stone tread across the nave, a joint every tile, its rounded nosing catching the light on the west, the riser's shadow on the floor below it
      ctx.fillStyle='#232a62';ctx.fillRect(x,y-lf,TS,TS);ctx.fillStyle='#1a2054';ctx.fillRect(x+u*3,y-lf+TS-u,TS-u*3,u);if(((i*7+j*3)%5)===0){ctx.fillStyle='#161b48';ctx.fillRect(x+u*(6+(j%5)),y-lf+u*(3+(i%7)),u*2,u)}
      ctx.fillStyle=`rgba(0,0,10,${(.32-e*.3).toFixed(2)})`;ctx.fillRect(x,y-lf,TS,TS);ctx.fillStyle='#2f3878';ctx.fillRect(x,y-lf,u*2,TS);ctx.fillStyle='#3c4690';ctx.fillRect(x,y-lf,u,TS)}
    else ctx.drawImage(FLOORT[th],(i&3)*16,(j&3)*16,16,16,x,y-lf,TS,TS);
    const eW=daisLift[k-1]||0;if(eW<e&&!solid[k-1]&&!stair[k]){ctx.fillStyle='#3c4690';ctx.fillRect(x,y-lf,u,TS);ctx.fillStyle='#2f3878';ctx.fillRect(x+u,y-lf,u,TS)}// the platform's lip
    if(eW<e&&!solid[k-1]){ctx.fillStyle='rgba(0,0,8,.45)';ctx.fillRect(x-u*3,y-lf+u*2,u*3,TS)}// the shadow of the rise falls on the step (or floor) below it
    if(solid[k+W]){ctx.fillStyle='#141a44';ctx.fillRect(x,y+TS-lf,TS,lf);ctx.fillStyle='#262d68';ctx.fillRect(x,y+TS-lf,TS,u);ctx.fillStyle='rgba(0,0,8,.4)';ctx.fillRect(x,y+TS-u,TS,u)}}
  ctx.restore()}
function drawFloorTex(i0,i1,j0,j1){if(!FLOORT)buildFloor();const fl=(i,j)=>{if(i<0||j<0||i>=W||j>=H)return -1;const k=i+j*W,v=solid[k];return (v===1&&!(DIAG&&DIAG[k]))||v===12||v===9?-1:flOv&&flOv[k]>=0?flOv[k]:ftheme[cellOf[k]]|0};
  for(let by=j0&~3;by<=j1;by+=4)for(let bx=i0&~3;bx<=i1;bx+=4){const x=X(bx),y=Y(by),rt=[];let blk=fl(bx,by);
    for(let r=0;r<4;r++){const j=by+r;let t=fl(bx,j);for(let q=1;q<4&&t>=0;q++)if(fl(bx+q,j)!==t)t=-1;rt.push(t);if(t<0||t!==blk)blk=-1}
    if(blk>=0){ctx.drawImage(FLOORT[blk],0,0,64,64,x,y,TS*4,TS*4);continue}
    for(let r=0;r<4;r++){const j=by+r;if(j<j0||j>j1)continue;if(rt[r]>=0){ctx.drawImage(FLOORT[rt[r]],0,r*16,64,16,x,Y(j),TS*4,TS);continue}
      for(let q=0;q<4;q++){const i=bx+q;if(i<i0||i>i1)continue;const t=fl(i,j);if(t>=0)ctx.drawImage(FLOORT[t],q*16,r*16,16,16,X(i),Y(j),TS,TS)}}}
  // the paving ends in whole stones: near where it stops (another floor beside it, not a wall), a slab that runs onto a tile of anything else is
  // left out in every tile it covers, and a share of the slabs touching an edge tile too (named by its seed's world tile, so its tiles agree)
  {const stop=(i,j,tt)=>{const n=fl(i,j);return n!==tt&&(n>=0||i<0||j<0||i>=W||j>=H||solid[i+j*W]!==1)},edge=(i,j,tt)=>stop(i+1,j,tt)||stop(i-1,j,tt)||stop(i,j+1,tt)||stop(i,j-1,tt);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const tt=fl(i,j);if(tt<0||!FLOORT[tt].cob)continue;let near=false;
      for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++)if(stop(i+dx,j+dy,tt)){near=true;break}if(!near)continue;
      const drop=[];for(const sl of cobSlabs(FLOORT[tt],i&3,j&3)){const r=(((sl.q*2654435761)^(((i+sl.sd[0])*73856093^(j+sl.sd[1])*19349663)*40503))>>>0)%100;
        if(sl.rel.some(([dx,dy])=>stop(i+dx,j+dy,tt))||r<CBS.drop*100&&sl.rel.some(([dx,dy])=>edge(i+dx,j+dy,tt)))drop.push(sl.q)}
      if(drop.length)ctx.drawImage(cobEdge(FLOORT[tt],i&3,j&3,drop),X(i),Y(j),TS,TS)}}
  // the forest's grounds never meet in a tile's straight edge: litter, mud or water reaches 0-3 art px into the tile beside it, column by column
  // (fixed per spot, sampled at the same world pixel), so the border is ragged. Between two of them the later kind reaches (water into mud into litter).
  // Castle floors (no wild ground on either side) are left exactly as they were.
  if(WILDI.size){const u=Math.max(1,Math.round(TS/16));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const tt=fl(i,j);if(tt<0)continue;
    for(const[dx,dy]of[[0,-1],[1,0],[0,1],[-1,0]]){const n=fl(i+dx,j+dy);if(n<0||n===tt||!WILDI.has(n)||(WILDI.has(tt)&&n<tt))continue;
      for(let s=0;s<16;s++){const hh=((i*73856093^j*19349663^(s*7+dx*5+dy*11)*83492791)>>>0)%7,d=hh<2?0:hh<4?1:hh<6?2:3;if(!d)continue;
        const sx=dy?s:dx>0?16-d:0,sy=dx?s:dy>0?16-d:0,w=dy?1:d,h=dx?1:d;ctx.drawImage(FLOORT[n],(i&3)*16+sx,(j&3)*16+sy,w,h,X(i)+sx*u,Y(j)+sy*u,w*u,h*u)}}}}}

