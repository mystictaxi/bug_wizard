// ---------- drawing ----------
const X=v=>VW/2+(v-camX)*TS,Y=v=>VH/2+(v-camY)*TS;
function legs(s,w,n,len){ctx.beginPath();for(let k=0;k<n;k++){const p=(n===1?0:k/(n-1)-.5)*s;ctx.moveTo(p,0);ctx.lineTo(p+w,-s*len);ctx.moveTo(p,0);ctx.lineTo(p-w,s*len)}ctx.stroke()}
// fire burning at the foot of a north wall stands in front of it: lay the flame tips and their glow over the wall's bottom, which is drawn after the fire
function drawFireOverWalls(i0,i1,j0,j1){if(NESA)return;/* the walls' own light has the fire already (lights.js) */const wl=v=>v===1||v===6||v===4||v===7||v===8;
  for(let j=Math.max(1,j0);j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;if(fire[k]<=0||solid[k]||!wl(solid[k-W])||!faceSeen(i+.5,j))continue;const x=X(i),y=Y(j),fade=Math.min(1,fire[k]*2.5);
    const slab=solid[k-W]===6?Math.max(1,Math.round(TS/16))*4:0;ctx.save();ctx.beginPath();ctx.rect(x-TS*1.5,y-TS*2.5,TS*4,TS*2.5+slab);ctx.clip();
    ctx.globalCompositeOperation='lighter';const fl=.8+.2*Math.sin(t*13+k)+Math.random()*.1,cx=x+TS*.5,g=ctx.createRadialGradient(cx,y+TS*.3,0,cx,y+TS*.3,TS*1.9);g.addColorStop(0,`rgba(255,140,50,${(.32*fade*fl).toFixed(3)})`);g.addColorStop(.5,`rgba(255,120,40,${(.12*fade*fl).toFixed(3)})`);g.addColorStop(1,'rgba(255,110,40,0)');ctx.fillStyle=g;ctx.fillRect(x-TS*1.5,y-TS*2.5,TS*4,TS*2.5);
    ctx.globalCompositeOperation='source-over';ctx.restore()}
  }

/* where the water meets the player (screen y): wd is how deep he stands (P.wd: ~1 in the shallows, more in a sink). The crypt is waist deep
   (owner, Dec 11: just under the torch hand, deep enough for an eel), a sink a little more; the forest's ponds stay at his shins */
/* a ring off him as he wades: centred on his waterline as drawn, where the water meets his body (the cut at the bottom of what shows of him), so he never seems to float over it.
   Stored at his boots' ground spot (where his card stands tilted, sunk to that same line) with dz, how far up the screen his waterline sits from there in tiles */
function wadeRing(x){return{x:x??P.x,y:P.y+.5,dz:(Y(P.y+.5)-pWaterY(P.wd||0))/TS,b:t}}
function ringY(Q){return Q.y-(Q.dz&&!(TILT.act&&TILT.free)?Q.dz:0)}
/* the waterline across him: not a ruler line but a slow lap, each art-pixel column a pixel up or down, fixed to the world's columns (cs: the layers to cut, wl: the line in their px, ox: the layers' left edge in screen px) */
function wadeCut(cs,wl,w,h,ox,s0){const ua=Math.max(1,Math.round(TS/16)),s=s0||ua*dpr/* s0: the canvas's px per art px (an art-size canvas: 1) */,c0=Math.round((ox-X(0))/ua);for(let i=0;i*s<w;i++){const k=c0+i,o=Math.round(Math.sin(k*.9+t*3.1)*.8+Math.sin(k*.37-t*1.7)*.5),y=Math.round(wl+o*s);for(const c of cs)c.clearRect(Math.round(i*s),y,Math.ceil(s),h-y)}}
function pWaterY(wd){const ua=Math.max(1,Math.round(TS/16)),D=CRM?8:4.5,X2=CRM?1:4.5;return Y(P.y)+ua*(6-D*Math.min(1,wd*1.15)-Math.min(X2,4.5*Math.max(0,wd-1)))}
