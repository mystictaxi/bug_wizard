// soft mist (the forest's; any map can take it: fmOn): each bank is a patch where slow noise layers, drifting different ways, make the mist
// thicken and thin where it lies (it never slides across as a shape); the thickness is cut into three faint see-through steps, no outline,
// no dither. Poisoned banks (a hollow, a pond, the stream) are a sickly yellow-green. The shape goes into a mask; the palette
// pass (crt-shader.js, mist()) lays each step over whatever its own light step is there, so the art shows through, crisp. Anything drawn
// after a bank in the depth pass (a trunk in front, a bug, the player) wipes the bank's mask where it covers it (msErase), so mist only
// lies behind what stands in front of it. Tilted, the banks lie on the floor's mask instead. The plain looks get flat see-through colour.
const FMIST={wet:3/* a bank this near water (tiles) is poisoned */,part:[2.2,3.4]/* tiles round the player where it's gone / only its edge */,
  spread:.75/* half-width of a bank's patch, x its width */,thick:1.2/* poisoned banks: thicker */,lv:[.3,.45,.6]/* thickness for each faint step */,
  layers:[[.55,.9,.25,.6,811],[1.3,-.6,.5,.3,812],[2.6,.3,-.8,.15,813]]/* noise layers: scale (per tile), drift x, y, weight, seed */,
  fall:{calm:[[130,136,160,30],[130,136,160,50],[130,136,160,70]],pz:[[120,140,60,34],[120,140,60,56],[120,140,60,78]]}/* the plain looks: rgba per step */};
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
/* one bank: a patch of thickness (slow noise inside a soft oval) cut into three faint steps, into the mask (top-down), the keep mask (tilted) or straight onto the canvas (plain looks) */
function msBank(G,M){const T=ctx.getTransform(),sk=T.a;if(Math.abs(sk*TS-16)>.01)return;/* one canvas px = one art px, or nothing */
  const hw=Math.round(M.w*FMIST.spread*16),up=Math.round(M.d*16*1.1),dn=10,ox=Math.round(sk*X(M.x)+T.e),oy=Math.round(sk*Y(M.y)+T.f),x0=-hw,y0=-up,cw=hw*2+1,ch=up+dn+1;if(cw>2048)return;
  const tilt=TILT.k>0,nes=!!RETRO.nes,B=msMask(),D=MM.s||(MM.s=document.createElement('canvas')),dg=MM.sg||(MM.sg=D.getContext('2d'));if(D.width<cw||D.height<ch){D.width=Math.max(D.width,cw);D.height=Math.max(D.height,ch)}
  const im=dg.createImageData(cw,ch),d=im.data,X0=X(0),Y0=Y(0),tz=LX>-100&&state==='play',px=sk*X(P.x)+T.e,py=sk*Y(P.y-.2)+T.f,pr0=FMIST.part[0]*16,pr1=FMIST.part[1]*16,
    F=M.pz?FMIST.fall.pz:FMIST.fall.calm,L=FMIST.lv,th=M.pz?FMIST.thick:1,w=WIND.ph*.5,ga=FMIST.layers,TR=NTR*.84,on=msGround(M);let any=0;
  for(let y=0;y<ch;y++){const ay=y0+y,sy=oy+ay,wy=((sy-T.f)/sk-Y0)/TS,ey=ay<0?ay/up:ay/dn;
    for(let x=0;x<cw;x++){const ax=x0+x,ex=ax/hw,e=1-ex*ex-ey*ey;if(e<=0)continue;/* the bank: only where mist may lie, fading out toward its rim */
      const sx=ox+ax,wx=((sx-T.e)/sk-X0)/TS;
      let n=0;for(const[sc,vx,vy,wt,sd]of ga)n+=wt*gVN(wx*sc+w*vx,wy*sc*1.6+w*vy,sd);/* slow noise layers drifting different ways: the mist thickens and thins where it lies, it doesn't travel */
      let dn2=Math.min(1,e*1.6)*n*th;const pd=Math.hypot(sx-px,(sy-py)*1.2);if(pd<pr1)dn2*=pd<pr0?0:(pd-pr0)/(pr1-pr0);/* it thins away round the player */
      if(dn2<L[0])continue;if(!gInMap(wx,M.y)||!on(wx,wy))continue;/* never past the wood's edge, never up a rock face, a wall or onto ground of another height */
      let k=3;if(tz){const q=(tdist(wx-LX,wy-LY)/TR-.5)*2;k=q<.3?3:q<.55?2:q<.75?1:0}if(!k)continue;/* the torch's light in hard steps, the same pool as the floor's (an egg ahead of him while tilted: tdist); gone in the dark */
      const lv=dn2>=L[2]?3:dn2>=L[1]?2:1,p=(y*cw+x)*4;any=1;
      if(nes){d[p]=110;d[p+1]=180+k*12/* below the bug eyes' neon green (g>.9) in the keep mask, even blended at a tilted edge */;d[p+2]=(lv+(M.pz?5:0))*24;d[p+3]=255}else{const c=F[lv-1];d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2];d[p+3]=c[3]*k/3}}}
  if(!any)return;dg.clearRect(0,0,cw,ch);dg.putImageData(im,0,0);const dx0=ox+x0,dy0=oy+y0;
  if(!nes){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(D,0,0,cw,ch,dx0,dy0,cw,ch);ctx.restore();return}
  const put=g=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='lighten'/* banks that overlap: the thicker wins, no seam */;g.drawImage(D,0,0,cw,ch,dx0,dy0,cw,ch);g.restore()};
  if(tilt){if(typeof CMK==='undefined'||!CMK)return;/* no keep mask in this pass: nothing (drawn as colour, the palette pass took it for the old mist and dithered it neon) */put(CMK.g);CMK.any=1;return}/* tilted: lies on the floor's keep mask; the cards in front cover it */
  put(B.g);B.b.push([dx0,dy0,dx0+cw,dy0+ch]);B.on=1;msHook()}
/* where a bank's mist may lie: only the ground it stands on, at its own height; never a rock face, a wall or the wood's edge (tilted, those
   stand up as walls and the mist would climb them, cut wherever they are cut) and never a terrace above or a drop below it */
function msGround(M){const L=LDG,fk=Math.floor(M.x)+Math.floor(M.y)*W,eb=L?L.E[fk]:0,c=new Map();
  return(x,y)=>{const i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=W||j>=H)return 0;const k=i+j*W;let v=c.get(k);
    if(v===undefined){const s=solid[k];v=!(s===1||s===4||s===6||s===7||s===12)&&!(L&&(L.F[k]||L.E[k]!==eb));c.set(k,v)}return v}}
/* what's drawn after a bank wipes the bank's mask under it: drawImage on the world's canvases is followed into the mask (only where a bank is) */
function msHook(){if(msHook.d)return;const C=CanvasRenderingContext2D.prototype,O=C.drawImage;msHook.d=1;
  C.drawImage=function(im,...a){O.apply(this,[im,...a]);if(MM.on&&MM.fn===draw.fn&&this.canvas&&this.canvas.width===cv.width&&this.canvas.height===cv.height&&this!==MM.g&&!(typeof CMK!=='undefined'&&CMK&&this===CMK.g)&&!(im&&im.width>=cv.width&&im.height>=cv.height))msErase(this,im,a)}}
function msErase(c,im,a){const T=c.getTransform(),w=im.width,h=im.height;let dx,dy,dw,dh;if(a.length>=8){dx=a[4];dy=a[5];dw=a[6];dh=a[7]}else if(a.length>=4){dx=a[0];dy=a[1];dw=a[2];dh=a[3]}else{dx=a[0];dy=a[1];dw=w;dh=h}
  const xs=[dx,dx+dw],ys=[dy,dy+dh];let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;for(const u of xs)for(const v of ys){const X1=T.a*u+T.c*v+T.e,Y1=T.b*u+T.d*v+T.f;bx0=Math.min(bx0,X1);bx1=Math.max(bx1,X1);by0=Math.min(by0,Y1);by1=Math.max(by1,Y1)}
  if(!MM.b.some(b=>bx1>b[0]&&bx0<b[2]&&by1>b[1]&&by0<b[3]))return;const g=MM.g;g.save();g.setTransform(T);g.globalCompositeOperation='destination-out';g.globalAlpha=c.globalAlpha>.5?1:0;g.imageSmoothingEnabled=false;if(g.globalAlpha)g.drawImage(im,...a);g.restore()}
/* before the lights: the banks' mask goes under the keep mask (what keeps its own colours wins), and stops following the drawing */
function msFlush(){if(!MM.on||MM.fn!==draw.fn)return;MM.on=0;if(typeof CMK==='undefined'||!CMK)return;const g=CMK.g;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-over';g.drawImage(MM.c,0,0);g.restore();CMK.any=1}
