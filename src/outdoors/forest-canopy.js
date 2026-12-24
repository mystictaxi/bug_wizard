// FOREST CANOPY, top-down: the treetops round the wood seen from overhead (their layout and art: forest-edge.js, the same ones the tilted view lays), baked
// into one picture when the forest is laid out and drawn on the wall layer over the trees. Past the edge the margin goes to black in an ordered dither.
const FCAN_PAD=10;
function fCanopyBake(G){const[rx,ry,rw,rh]=G.rect,S=16,PD=FCAN_PAD*S/* headroom above the map: the north crowns stand over row 0 */,CW=W*S,CH=H*S+PD;Math.random();/* (one draw, as ever: what is laid out after it stays the same) */const E=fEdge(G),A=fEdgeSheet(!!G.crag);
  const c=document.createElement('canvas');c.width=CW;c.height=CH;const g=c.getContext('2d'),id=g.createImageData(CW,CH),D=id.data;
  /* past the line, in px: whatever runs out there (cliffs, ledges, water, roots) goes out in an ordered black dither, never a hard cut (owner, Dec 9) */
  const AB=G.abbey,hole=(x,y)=>!AB?1e9:Math.max(AB.x0*S-x,x-AB.x1*S,(AB.y0-9)*S+PD-y,y-(AB.y1+2)*S-PD)/* the abbey's front and forecourt: open to the sky */,out=(x,y)=>Math.min(hole(x,y),-pmF(x/S,(y-PD)/S,E.D)*S);
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const o=out(x,y);if(o>40||(o>4&&(o-4)/36*16>BAY[(x&3)+(y&3)*4])){const q=(x+y*CW)*4;D[q]=3;D[q+1]=5;D[q+2]=6;D[q+3]=255}}
  g.putImageData(id,0,0);for(const o of E.tops){const[x,y,w]=A.o[o.s+','+o.v];g.drawImage(A.c,x,y,w,w,Math.round(o.x*S-w/2),Math.round(o.y*S+PD-w/2),w,w)}
  /* further in they go out in the same dither: whole for a tile and a half, gone by four */
  const I2=g.getImageData(0,0,CW,CH),d2=I2.data;for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const q=(x+y*CW)*4;if(!d2[q+3])continue;const o=out(x,y);if(o>24&&(o-24)/40*16>BAY[(x&3)+(y&3)*4]){d2[q]=3;d2[q+1]=5;d2[q+2]=6}}
  g.putImageData(I2,0,0);G.cnv=c}
// drawn through a scratch canvas: the slice on screen, darkened toward black away from your torch (stays opaque, so what's under it stays hidden)
function fCanopy(j0,j1){const G=gard;if(!G||!G.forest)return;const S=16,PD=FCAN_PAD*S,sy0=Math.max(0,(Math.floor(camY-VH/2/TS)-2)*S+PD)/* j0 stops at row 0; the crowns go on above it */,sy1=(j1+3)*S+PD,
  sx0=Math.max(0,(Math.floor(camX-VW/2/TS)-2)*S),sx1=(Math.ceil(camX+VW/2/TS)+3)*S/* only the columns on screen: the whole map's width was copied and shaded each frame */;fCanopyDraw(G,sx0,sy0,sx1,sy1)}
/* the canopy's art from (sx0,sy0) to (sx1,sy1) (its own pixels), darkened away from him, drawn at its spot on ctx: top-down and tilted alike */
function fCanopyDraw(G,sx0,sy0,sx1,sy1){if(!G.cnv){G.cnv=bogBakeGet('cnv');if(!G.cnv)fCanopyBake(G)}const u=Math.max(1,Math.round(TS/16)),S=16,PD=FCAN_PAD*S;sx0=Math.max(0,sx0);sy0=Math.max(0,sy0);sx1=Math.min(G.cnv.width,sx1);sy1=Math.min(G.cnv.height,sy1);
  const cw=sx1-sx0,ch=sy1-sy0;if(cw<=0||ch<=0)return;let b=fCanopy.b;if(!b)b=fCanopy.b=document.createElement('canvas');if(b.width<cw||b.height<ch){b.width=Math.max(b.width,cw);b.height=Math.max(b.height,ch)}const g=b.getContext('2d');
  g.globalCompositeOperation='copy';g.drawImage(G.cnv,sx0,sy0,cw,ch,0,0,cw,ch);g.globalCompositeOperation='source-atop';
  const px=P.x*S-sx0,py=P.y*S+PD-sy0-8,gr=g.createRadialGradient(px,py,3*S,px,py,12*S);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.3)');gr.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=gr;g.fillRect(0,0,cw,ch);g.globalCompositeOperation='source-over';
  const sv=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(b,0,0,cw,ch,Math.round(X(sx0/S)),Math.round(Y((sy0-PD)/S)),cw*u,ch*u);ctx.imageSmoothingEnabled=sv}
