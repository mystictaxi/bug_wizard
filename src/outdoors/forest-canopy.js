// FOREST CANOPY (owner, Dec 9: "leaves and branches that halo around the map so we suggest the canopy is overhead"; the bottom "just tree leaves
// bordering as if we are seeing over the tops of trees"; then "more like gnarly branches with leaves, not so lush"). One sprite for the whole map,
// baked when the forest is laid out, drawn on the wall layer over the trees. Past the edge the margin goes to black; out of it gnarled limbs reach in
// over the edge (hanging down from the north, across from the sides, up from the south's treetops), twisting, tapering, forking, moonlit along
// their upper side (GBARK), with sparse clusters of small leaves toward their ends and a thin straggle of leaves along the margin's edge, gaps
// between. Never more than about half a tile of leaves over the walkable ground (only bare twigs reach further), so it never hides you.
const FCAN_PAD=10;
function fCanopyBake(G){const[rx,ry,rw,rh]=G.rect,S=16,PD=FCAN_PAD*S/* headroom above the map: the north crowns stand over row 0 */,CW=W*S,CH=H*S+PD,rn=gRng(((rx*7919)^(rw*104729)^(Math.random()*1e9))>>>0);
  const LF=G.crag?[[14,10,8],[26,18,12],[40,28,16],[56,38,22],[72,50,28],[90,64,34]]/* the bog: the same limbs, their leaves dead and brown */:[[8,16,12],[12,26,18],[18,38,24],[26,52,30],[36,68,38],[50,88,50]],BK=GBARK;
  const x0=rx*S,x1=(rx+rw)*S,yN=(ry-2)*S+PD,yS=(ry+rh)*S+PD;
  const c=document.createElement('canvas');c.width=CW;c.height=CH;const g=c.getContext('2d'),id=g.createImageData(CW,CH),D=id.data,HS=(x,y)=>((((x*374761393)^(y*668265263))*1274126177)>>>0)/4294967296;
  const BKm=new Uint8Array(CW*CH);/* which pixels are bark (limbs): they take the moon rim */
  const set=(x,y,r,gg,b)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=CW||y>=CH)return;const q=(x+y*CW)*4;D[q]=r;D[q+1]=gg;D[q+2]=b;D[q+3]=255};
  // inward distance past the edge (px; >0 inside the margin): the margin goes to black past ~2 tiles
  const ED=G.edgeD,ev=(a,i)=>a?a[Math.max(0,Math.min(a.length-1,Math.floor(i)))]*S:0,eN=x=>ev(ED&&ED.N,x/S),eS=x=>ev(ED&&ED.S,x/S),eW=y=>ev(ED&&ED.W,(y-PD)/S),eE=y=>ev(ED&&ED.E,(y-PD)/S);
  /* the edge follows the wood's creep (G.edgeD): x0+eW, x1-eE, yN+eN, yS-eS */
  const AB=G.abbey,hole=(x,y)=>!AB?1e9:Math.max(AB.x0*S-x,x-AB.x1*S,(AB.y0-9)*S+PD-y,y-(AB.y1+2)*S-PD)/* the abbey's front and forecourt: open to the sky */,out=(x,y)=>Math.min(hole(x,y),out0(x,y)),out0=G.edgeF?(x,y)=>-pmVisF(x/S,(y-PD)/S)*S/* a painted map's edge */:(x,y)=>Math.max(x0+eW(y)-x,x-x1+eE(y),yN+eN(x)-y,y-yS+eS(x),G.edgeC?G.edgeC(x/S,(y-PD)/S)[0]*S:-1e9);/* and round the corners (G.edgeC) */
  /* whatever runs past the edge (cliffs, ledges, water, roots, the wall's trunks) goes out in the same ordered black dither, never a hard cut (owner, Dec 9) */
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const o=out(x,y);if(o>40||(o>4&&(o-4)/36*16>BAY[(x&3)+(y&3)*4]))set(x,y,3,5,6)}
  const leaf=(x,y,v)=>{{const qx=Math.round(x),qy=Math.round(y);if(qx>=0&&qy>=0&&qx<CW&&qy<CH)BKm[qx+qy*CW]=2}const i=Math.max(0,Math.min(LF.length-1,Math.floor(v*LF.length))),C=LF[i];set(x,y,C[0],C[1],C[2]);if(HS(x,y*3)<.6)set(x+1,y,C[0]*.8,C[1]*.8,C[2]*.8)};
  const cluster=(cx,cy,r,dim)=>{const n=Math.round(r*r*.9);for(let q=0;q<n;q++){const a=rn()*6.283,d=Math.sqrt(rn())*r,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.8,nx=(x-cx)/r,ny=(y-cy)/r;
    leaf(x,y,.55-nx*.35-ny*.45+(rn()-.5)*.3-dim)}};
  const tips=[];
  // a gnarled limb: wanders, tapers from w, kinks, forks; lit along the side facing the moon (north-west)
  const limb=(x,y,a,L,w,dep)=>{const ph=rn()*6.283,cv=(rn()<.5?-1:1)*(.04+rn()*.05);for(let s=0;s<L;s++){a+=(rn()-.5)*.3+Math.sin(s*.17+ph)*cv*2.2;/* twisting: it bends one way, then back */x+=Math.cos(a);y+=Math.sin(a);const ww=Math.max(1,w*(1-s/L*.75)),nx=-Math.sin(a),ny=Math.cos(a);
      for(let t=-ww/2;t<ww/2;t+=.5){const px=x+nx*t,py=y+ny*t,lit=(nx*t*-.45+ny*t*-.55)>ww*.2;set(px,py,...(lit?BK[2]:t>ww*.3?BK[0]:BK[1]));const qx=Math.round(px),qy=Math.round(py);if(qx>=0&&qy>=0&&qx<CW&&qy<CH)BKm[qx+qy*CW]=1}
      if(s>L*.3&&rn()<.05&&dep<3)limb(x,y,a+(rn()<.5?-1:1)*(.5+rn()*.6),(L-s)*(.5+rn()*.3),ww*.7,dep+1);if(s>L*.5&&rn()<.07)tips.push([x,y,dep])}tips.push([x,y,dep])};
  // the margin's edge: a thin straggle of leaf clusters hiding the trunks' tops
  if(G.edgeF)pmCanopy(G,cluster,limb,rn,S,PD);else{/* none along the north: its wall is the bare trunks (owner, Dec 10: messy) */for(let x=-10;x<CW+10;x+=7+rn()*9){cluster(x,yS-eS(x)+6+rn()*12,4+rn()*5,.05)}
  for(let y=yN;y<yS+20;y+=7+rn()*9){cluster(x0+eW(y)-6-rn()*14,y,4+rn()*4,.15);cluster(x1-eE(y)+6+rn()*14,y,4+rn()*4,.15)}
  // limbs reaching in
  for(let x=x0-10;x<x1+10;x+=26+rn()*30)limb(x,yS-eS(x)+26+rn()*10,-1.5708+(rn()-.5)*1.1,24+rn()*16,3.5+rn()*2,0);
  for(let y=yN-10;y<yS+10;y+=26+rn()*30){limb(x0+eW(y)-26-rn()*10,y,(rn()-.5)*1.6,30+rn()*22,3.5+rn()*2,0);limb(x1-eE(y)+26+rn()*10,y,Math.PI+(rn()-.5)*1.6,30+rn()*22,3.5+rn()*2,0)}}
  // sparse leaves at the limbs' ends, kept out of the walkable ground past half a tile
  for(const[x,y,dep]of tips){if(out(x,y)<-8||rn()<.35)continue;cluster(x,y,3+rn()*3.5-dep*.5,0)}
  // the moon rim (owner, Dec 9: "no rim lighting on walls"): one pixel on the limbs' upper and side edges where they meet open air, and on the
  // top edge of the odd leaf; the darkness away from the torch and the dither below take it down with the rest
  {const RM=[];for(let y=1;y<CH-1;y++)for(let x=1;x<CW-1;x++){const k=x+y*CW,m=BKm[k];if(!m||!D[k*4+3])continue;const up=!D[(k-CW)*4+3],sd=!D[(k-1)*4+3]||!D[(k+1)*4+3];if(m===1?(up||sd):(up&&HS(x,y)<.35))RM.push(k)}for(const k of RM){D[k*4]=96;D[k*4+1]=124;D[k*4+2]=214}}
  // away from the scene the limbs and leaves go out in an ordered black dither (owner, Dec 9): whole for half a tile past the edge, gone by about 2.4 tiles
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const q=(x+y*CW)*4;if(!D[q+3])continue;const o=out(x,y);if(o<=8)continue;const f=Math.min(1,(o-8)/30);if(f*16>BAY[(x&3)+(y&3)*4]){D[q]=3;D[q+1]=5;D[q+2]=6}}
  g.putImageData(id,0,0);G.cnv=c}
// drawn through a scratch canvas: the slice on screen, darkened toward black away from your torch (stays opaque, so what's under it stays hidden)
function fCanopy(j0,j1){const G=gard;if(!G||!G.forest)return;const S=16,PD=FCAN_PAD*S,sy0=Math.max(0,(Math.floor(camY-VH/2/TS)-2)*S+PD)/* j0 stops at row 0; the crowns go on above it */,sy1=(j1+3)*S+PD,
  sx0=Math.max(0,(Math.floor(camX-VW/2/TS)-2)*S),sx1=(Math.ceil(camX+VW/2/TS)+3)*S/* only the columns on screen: the whole map's width was copied and shaded each frame */;fCanopyDraw(G,sx0,sy0,sx1,sy1)}
/* the canopy's art from (sx0,sy0) to (sx1,sy1) (its own pixels), darkened away from him, drawn at its spot on ctx: top-down and tilted alike */
function fCanopyDraw(G,sx0,sy0,sx1,sy1){if(!G.cnv){G.cnv=bogBakeGet('cnv');if(!G.cnv)fCanopyBake(G)}const u=Math.max(1,Math.round(TS/16)),S=16,PD=FCAN_PAD*S;sx0=Math.max(0,sx0);sy0=Math.max(0,sy0);sx1=Math.min(G.cnv.width,sx1);sy1=Math.min(G.cnv.height,sy1);
  const cw=sx1-sx0,ch=sy1-sy0;if(cw<=0||ch<=0)return;let b=fCanopy.b;if(!b)b=fCanopy.b=document.createElement('canvas');if(b.width<cw||b.height<ch){b.width=Math.max(b.width,cw);b.height=Math.max(b.height,ch)}const g=b.getContext('2d');
  g.globalCompositeOperation='copy';g.drawImage(G.cnv,sx0,sy0,cw,ch,0,0,cw,ch);g.globalCompositeOperation='source-atop';
  const px=P.x*S-sx0,py=P.y*S+PD-sy0-8,gr=g.createRadialGradient(px,py,3*S,px,py,12*S);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.3)');gr.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=gr;g.fillRect(0,0,cw,ch);g.globalCompositeOperation='source-over';
  const sv=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(b,0,0,cw,ch,Math.round(X(sx0/S)),Math.round(Y((sy0-PD)/S)),cw*u,ch*u);ctx.imageSmoothingEnabled=sv}
