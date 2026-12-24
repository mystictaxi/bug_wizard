// ---------- drawing ----------
const X=v=>VW/2+(v-camX)*TS,Y=v=>VH/2+(v-camY)*TS;
function legs(s,w,n,len){ctx.beginPath();for(let k=0;k<n;k++){const p=(n===1?0:k/(n-1)-.5)*s;ctx.moveTo(p,0);ctx.lineTo(p+w,-s*len);ctx.moveTo(p,0);ctx.lineTo(p-w,s*len)}ctx.stroke()}
// fire burning at the foot of a north wall stands in front of it: lay the flame tips and their glow over the wall's bottom, which is drawn after the fire
function drawFireOverWalls(i0,i1,j0,j1){return;/* the walls' own light has the fire already (lights.js) */
  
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
