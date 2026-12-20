// shaped mist (the forest's; any map can take it: fmOn): each bank is a lumpy cloud of round puffs sitting on the ground, drawn as pixel
// art in four see-through steps (a soft outer edge, the body, a paler rim along each puff's top, a darker skirt underneath), never a dither
// and never a flat sheet. Poisoned banks (a hollow, a pond, the stream) are a sickly yellow-green. The shape goes into a mask; the palette
// pass (crt-shader.js, mist()) lays each step over whatever its own light step is there, so the art shows through, crisp. Anything drawn
// after a bank in the depth pass (a trunk in front, a bug, the player) wipes the bank's mask where it covers it (msErase), so mist only
// lies behind what stands in front of it. Tilted, the banks lie on the floor's mask instead. The plain looks get flat see-through colour.
const FMIST={wet:3/* a bank this near water (tiles) is poisoned */,part:[2.2,3.4]/* tiles round the player where it's gone / only its edge */,
  puffs:[4,9],r:[5,12]/* puffs a bank, their radius in art px */,swell:.12,
  fall:{calm:[[150,156,190,36],[150,156,190,60],[150,156,190,85],[190,192,224,120],[110,116,150,75]],pz:[[140,160,60,40],[140,160,60,64],[140,160,60,90],[180,196,90,125],[100,118,40,80]]}/* the plain looks: rgba per step */};
function fmOn(G){return NESA&&G.forest&&!G.crag&&!G.road}
/* the forest's banks: spread evenly over the whole wood (a 6-wide grid of slots), deeper and wider in its hollows; their own random
   stream, so turning them on or off never moves anything else in the wood. Then the poisoned ones are marked (gMistPoison) */
function msForest(G){const[rx,ry,rw,rh]=G.rect,MR=Math.round(6*G.fs),mq=6*MR,mr=gRng(G.trees.slice(0,6).reduce((a,T)=>a*31+T.x*7+T.y,4111)>>>0);G.mist=G.mist||[];
  for(let q=0,tr=0;q<mq&&tr<mq*20;tr++){const fs=tr%(6*MR),x=rx+((fs%6)+mr())*rw/6,y=ry+3+((fs/6|0)+mr())*(rh-5)/MR,mk=Math.floor(x)+Math.floor(y)*W;if(solid[mk]||lvl[mk]||stair[mk])continue;
    const bk=gHgt(x,y)<-.45&&mr()<.6,w=bk?6+mr()*3.5:3.5+mr()*4;if(x-w*.55<rx+4||x+w*.55>rx+rw-4)continue;/* kept clear of the wood's edge, or it's cut off in a straight line there */G.mist.push({x,y,pz:bk?1:0,w,d:bk?2.6+mr()*1.6:1.6+mr()*1.8,ph:mr()*9,a:bk?1.25+mr()*.5:.5+mr()*.45,sd:mr()<.5?1:-1});q++}
  gMistPoison(G)}
/* which banks lie on poisoned ground, and a few more on the water itself (ponds, the stream); set up once with the map */
function gMistPoison(G){const wetAt=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);return i>=0&&j>=0&&i<W&&j<H&&G.wet&&G.wet[i+j*W]};
  for(const M of G.mist){if(M.pz||M.dr)continue;for(let b=-FMIST.wet;b<=FMIST.wet&&!M.pz;b++)for(let a=-Math.ceil(M.w*.5)-FMIST.wet;a<=Math.ceil(M.w*.5)+FMIST.wet;a++)if(wetAt(M.x+a,M.y+b)){M.pz=1;break}}
  if(!G.wet)return;const mr=gRng(7717+G.mist.length*13),[rx,ry,rw,rh]=G.rect;let n=0;
  for(let y=ry+3;y<ry+rh-3;y+=5)for(let x=rx+2;x<rx+rw-2;x+=6){if(n>=40)return;const k=x+y*W;if(!G.wet[k]||solid[k])continue;if(G.mist.some(M=>M.pz&&Math.hypot(M.x-x,M.y-y)<6))continue;
    G.mist.push({x:x+.5,y:y+.5,w:3.5+mr()*3,d:1.6+mr()*1.2,ph:mr()*9,a:.9+mr()*.5,sd:mr()<.5?1:-1,pz:1});n++}}
/* the mask the banks go into while drawing top-down: its own canvas, so what's drawn later can wipe it without touching the keep mask */
const MM={c:null,g:null,on:0,fn:-1,b:[]};
function msMask(){if(!MM.c){MM.c=document.createElement('canvas');MM.g=MM.c.getContext('2d')}if(MM.fn!==draw.fn){MM.fn=draw.fn;if(MM.c.width!==cv.width||MM.c.height!==cv.height){MM.c.width=cv.width;MM.c.height=cv.height}else MM.g.clearRect(0,0,MM.c.width,MM.c.height);MM.b.length=0;MM.on=0}return MM}
/* a bank's puffs, in art px from its foot: deterministic from its phase, swelling slowly */
function msPuffs(M){const n=Math.max(FMIST.puffs[0],Math.min(FMIST.puffs[1],Math.round(M.w*1.5))),hw=M.w*8,P=[],sd=(M.ph*100)|0;
  for(let tier=0;tier<2;tier++)for(let q=0;q<n-tier*2;q++){const h=ghs(q*7+1+tier*50,sd,31),h2=ghs(q*5+3+tier*50,sd,37),h3=ghs(q*3+9+tier*50,sd,41),m=n-tier*2,fr=m===1?0:(q+.25+.5*h3)/m*2-1,mid=1-Math.abs(fr),
    r=(FMIST.r[0]+(FMIST.r[1]-FMIST.r[0])*(.3+.7*mid)*(.55+.6*h))*Math.min(1.3,M.d/2)*(tier?.75:1)*(1+FMIST.swell*Math.sin(t*.35+q*1.9+tier+M.ph)),
    dx=Math.sin(t*.06*M.sd+q*2.1+M.ph)*2;
    P.push([fr*hw*(tier?.6:.85)+(h2-.5)*8+dx,(tier?-7-6*h2*mid:0)-r*(.35+.4*h2),r*(1.15+.35*h3),r])}/* a back tier (higher, smaller) behind the front one: centre x, y above the foot, rx, ry; tops bump, each puff wanders a little */
  return P}
/* one bank: its shape cut into steps, into the mask (top-down), the keep mask (tilted) or straight onto the canvas (plain looks) */
function msBank(G,M){const T=ctx.getTransform(),sk=T.a;if(Math.abs(sk*TS-16)>.01)return;/* one canvas px = one art px, or nothing */
  {const lt=M.lt??t,dt2=Math.min(.1,Math.max(0,t-lt)),tg=(WIND.g*.9+(windAt(M.x,M.y)-windBase())*.6)*M.w*.22*WIND_SWAY.mist;M.lt=t;M.dx=(M.dx||0)+(tg-(M.dx||0))*Math.min(1,dt2*1.1)}/* drifts downwind in a gust, settles back */
  const P=msPuffs(M),ox=Math.round(sk*X(M.x+(M.dx||0)*.6)+T.e),oy=Math.round(sk*Y(M.y+.35)+T.f);let x0=1e9,x1=-1e9,y0=1e9;for(const[cx,cy,rx,ry]of P){x0=Math.min(x0,cx-rx);x1=Math.max(x1,cx+rx);y0=Math.min(y0,cy-ry)}
  x0=Math.floor(x0)-1;x1=Math.ceil(x1)+1;y0=Math.floor(y0)-1;const y1=3,cw=x1-x0+1,ch=y1-y0+1;if(cw<2||ch<2||cw>2048)return;
  const tilt=TILT.k>0,nes=!!RETRO.nes,B=msMask(),D=MM.s||(MM.s=document.createElement('canvas')),dg=MM.sg||(MM.sg=D.getContext('2d'));if(D.width<cw||D.height<ch){D.width=Math.max(D.width,cw);D.height=Math.max(D.height,ch)}
  const im=dg.createImageData(cw,ch),d=im.data,X0=X(0),Y0=Y(0),tR=TS*NTR*.84*sk,tx=sk*X(LX)+T.e,ty=sk*Y(LY)+T.f,tz=LX>-100&&state==='play',px=sk*X(P.x)+T.e,py=sk*Y(P.y-.2)+T.f,pr0=FMIST.part[0]*16,pr1=FMIST.part[1]*16,F=M.pz?FMIST.fall.pz:FMIST.fall.calm;let any=0;
  /* the cloud stands up off the ground: cut only where the ground under it is outside the wood, never by a trunk or a rock behind it */
  for(let y=0;y<ch;y++){const ay=y0+y,sy=oy+ay;
    for(let x=0;x<cw;x++){const ax=x0+x,sx=ox+ax;
      let dp=-1e9,own=-1;for(let q=0;q<P.length;q++){const[cx,cy,rx,ry]=P[q],ex=(ax-cx)/rx,ey=(ay-cy)/ry,e=(1-Math.sqrt(ex*ex+ey*ey))*ry;if(e>dp){dp=e;own=q}}/* how deep inside the cloud (px from its edge), and the puff it's in most */
      {const yb=1+Math.round(1.6*Math.sin(ax*.17+M.ph)+Math.sin(ax*.41+M.ph*2));if(ay>yb-4)dp=Math.min(dp,(yb-ay)*1.2)}/* the skirt: ragged along the ground */
      if(dp<0)continue;const pd=Math.hypot(sx-px,(sy-py)*1.2);if(pd<pr1)dp-=(pr1-pd)*(pd<pr0?99:.35);if(dp<0)continue;/* it parts round the player */
      const wx=((sx-T.e)/sk-X0)/TS;if(!gInMap(wx,M.y+.35))continue;/* never past the wood's edge */
      let k=3;if(tz){const e=(Math.hypot(sx-tx,(sy-ty)*1.1)/tR-.5)*2;k=e<.3?3:e<.55?2:e<.75?1:0}if(!k)continue;/* it takes the torch's light in hard steps and is gone in the dark */
      const[cx,cy,rx,ry]=P[own],qx=(ax-cx)/rx;let lv=dp<1.4?1:dp<2.8?2:3;if(lv===3&&(ay-cy)/ry<-.25+.55*qx*qx)lv=4;/* each puff's top a paler cap, curving with it, so the bank reads as lumps lit from above */else if(lv===3&&ay>=-2)lv=5;/* the darker skirt along the ground */
      const p=(y*cw+x)*4;any=1;if(nes){d[p]=110;d[p+1]=196+k*12;d[p+2]=(lv+(M.pz?5:0))*24;d[p+3]=255}else{const c=F[lv-1];d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2];d[p+3]=c[3]*k/3}}}
  if(!any)return;dg.clearRect(0,0,cw,ch);dg.putImageData(im,0,0);const dx0=ox+x0,dy0=oy+y0;
  if(!nes){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(D,0,0,cw,ch,dx0,dy0,cw,ch);ctx.restore();return}
  if(tilt){if(typeof CMK==='undefined'||!CMK)return;/* no keep mask in this pass: nothing (drawn as colour, the palette pass took it for the old mist and dithered it neon) */const g=CMK.g;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-over';g.drawImage(D,0,0,cw,ch,dx0,dy0,cw,ch);g.restore();CMK.any=1;return}/* tilted: lies on the floor's keep mask; the cards in front cover it */
  B.g.save();B.g.setTransform(1,0,0,1,0,0);B.g.globalCompositeOperation='source-over';B.g.drawImage(D,0,0,cw,ch,dx0,dy0,cw,ch);B.g.restore();B.b.push([dx0,dy0,dx0+cw,dy0+ch]);B.on=1;msHook()}
/* what's drawn after a bank wipes the bank's mask under it: drawImage on the world's canvases is followed into the mask (only where a bank is) */
function msHook(){if(msHook.d)return;const C=CanvasRenderingContext2D.prototype,O=C.drawImage;msHook.d=1;
  C.drawImage=function(im,...a){O.apply(this,[im,...a]);if(MM.on&&MM.fn===draw.fn&&this.canvas&&this.canvas.width===cv.width&&this.canvas.height===cv.height&&this!==MM.g&&!(typeof CMK!=='undefined'&&CMK&&this===CMK.g)&&!(im&&im.width>=cv.width&&im.height>=cv.height))msErase(this,im,a)}}
function msErase(c,im,a){const T=c.getTransform(),w=im.width,h=im.height;let dx,dy,dw,dh;if(a.length>=8){dx=a[4];dy=a[5];dw=a[6];dh=a[7]}else if(a.length>=4){dx=a[0];dy=a[1];dw=a[2];dh=a[3]}else{dx=a[0];dy=a[1];dw=w;dh=h}
  const xs=[dx,dx+dw],ys=[dy,dy+dh];let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;for(const u of xs)for(const v of ys){const X1=T.a*u+T.c*v+T.e,Y1=T.b*u+T.d*v+T.f;bx0=Math.min(bx0,X1);bx1=Math.max(bx1,X1);by0=Math.min(by0,Y1);by1=Math.max(by1,Y1)}
  if(!MM.b.some(b=>bx1>b[0]&&bx0<b[2]&&by1>b[1]&&by0<b[3]))return;const g=MM.g;g.save();g.setTransform(T);g.globalCompositeOperation='destination-out';g.globalAlpha=c.globalAlpha>.5?1:0;g.imageSmoothingEnabled=false;if(g.globalAlpha)g.drawImage(im,...a);g.restore()}
/* before the lights: the banks' mask goes under the keep mask (what keeps its own colours wins), and stops following the drawing */
function msFlush(){if(!MM.on||MM.fn!==draw.fn)return;MM.on=0;if(typeof CMK==='undefined'||!CMK)return;const g=CMK.g;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-over';g.drawImage(MM.c,0,0);g.restore();CMK.any=1}
