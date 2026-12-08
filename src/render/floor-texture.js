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
function drawFloorTex(i0,i1,j0,j1){if(!FLOORT)buildFloor();const fl=(i,j)=>{if(i<0||j<0||i>=W||j>=H)return -1;const k=i+j*W,v=solid[k];return v===1||v===12||v===9?-1:flOv&&flOv[k]>=0?flOv[k]:ftheme[cellOf[k]]|0};
  for(let by=j0&~3;by<=j1;by+=4)for(let bx=i0&~3;bx<=i1;bx+=4){const x=X(bx),y=Y(by),rt=[];let blk=fl(bx,by);
    for(let r=0;r<4;r++){const j=by+r;let t=fl(bx,j);for(let q=1;q<4&&t>=0;q++)if(fl(bx+q,j)!==t)t=-1;rt.push(t);if(t<0||t!==blk)blk=-1}
    if(blk>=0){ctx.drawImage(FLOORT[blk],0,0,64,64,x,y,TS*4,TS*4);continue}
    for(let r=0;r<4;r++){const j=by+r;if(j<j0||j>j1)continue;if(rt[r]>=0){ctx.drawImage(FLOORT[rt[r]],0,r*16,64,16,x,Y(j),TS*4,TS);continue}
      for(let q=0;q<4;q++){const i=bx+q;if(i<i0||i>i1)continue;const t=fl(i,j);if(t>=0)ctx.drawImage(FLOORT[t],q*16,r*16,16,16,X(i),Y(j),TS,TS)}}}}

