function drawL1RaisedFire(){// flames and burning tiles up on the turning flights, drawn at the stairs' height and over them
  if(!FJ.empty){fjRender();if(FJ.lift)fjDraw(-1)}}
function l1Contact(x,y,k){// soft shadow on hall floor where it meets the stairs, their banisters and the stone under them
  const d=TS*.5,sh=(x0,y0,x1,y1,w,h)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(0,0,8,.5)');g.addColorStop(1,'rgba(0,0,8,0)');ctx.fillStyle=g;ctx.fillRect(Math.min(x0,x1),Math.min(y0,y1),w,h)};
  if(grandMask[k-W])sh(x,y,x,y+d,TS,d);if(grandMask[k+1])sh(x+TS,y,x+TS-d,y,d,TS);if(grandMask[k-1])sh(x,y,x+d,y,d,TS)}
function drawL1Haze(vis){return;/* nes: no soft haze, as outside */}
function drawFrontTile(x,y,i,j,k){// the front doors seen from inside, from above: heavy planks, iron studs, a thin line of cold light under them
  const d=blockers[blockOf[k]].door,u=Math.max(1,Math.round(TS/16)),B=shadeAt(i+.5,j+.3),q=i-d.x,mid=d.w/2;ctx.fillStyle='#2a1e16';ctx.fillRect(x,y,TS,TS);ctx.fillStyle='#3a2a1c';for(let p=0;p<4;p++)ctx.fillRect(x,y+p*4*u,TS,3*u);ctx.fillStyle='#1e2230';ctx.fillRect(x,y+3*u,TS,2*u);ctx.fillRect(x,y+11*u,TS,2*u);ctx.fillStyle='#6a7090';for(const yy of[3,11])ctx.fillRect(x+7*u,y+yy*u,u,u);if(mid>=q&&mid<q+1){ctx.fillStyle='#120c08';ctx.fillRect(Math.round(x+(mid-q)*TS-u/2),y,u,TS)}if(d.ajar>0){const g=Math.min(1,d.ajar/1.6)*mid*.8,a0=Math.max(q,mid-g),a1=Math.min(q+1,mid+g);if(a1>a0){ctx.fillStyle='#0c1430';ctx.fillRect(x+(a0-q)*TS,y,(a1-a0)*TS,TS);ctx.fillStyle='rgba(110,150,255,.22)';ctx.fillRect(x+(a0-q)*TS,y,(a1-a0)*TS,TS*.4)}}ctx.fillStyle='rgba(110,150,255,.35)';ctx.fillRect(x,y+TS-u,TS,u);ctx.fillStyle=`rgba(0,1,6,${((1-B)*.8).toFixed(3)})`;ctx.fillRect(x,y,TS,TS)}
/* the castle's great doors from outside (design bible: the approach): ancient, set back in a deep stepped portal of the walls' stone, two tall leaves of
   heavy oak planks gone dark and split with age, rotting at the foot, held by long iron strap hinges ending in scrolls, rows of clinch nails, a ring on
   each leaf, rust running down from the iron. The east leaf stands a hand's breadth open onto the black hall: that is the way in (gateGap). Wood and iron
   take the cold cast; the doorway's shade (dk) darkens all of it like the walls round it. Cut into the wall: no rim */
/* the east leaf stands open on its hinge at the east jamb by th radians; its free edge swings back into the hall, so in the oblique view (a tile of depth is a tile up)
   the leaf narrows to w*cos(th) and its foot climbs w*sin(th) toward the free edge. Returns the meeting line, the gap it leaves, the angle, the leaf's width (tiles) */
