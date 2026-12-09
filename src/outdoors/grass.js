// ---- grass clumps: 8 shapes x 9 bends, each with the silhouettes the light model lays over it (dark veil, cold cast, flame warmth)
let GRS=null;
// NES grass: tight tufts of 1-px blades in three flat tones (dark root, body, pale tip); teal, blue or violet tufts like the shrine's
function nesBig(i){/* nes: no big-leafed plants (burdock, butterbur) */return(nesBig.s||(nesBig.s=new Set([...GPI('burdock'),...GPI('butterbur'),...GPI('dock'),...GPI('clover')]))).has(i)}
// NES grass (owner, Dec 7): black unless a flame lights it; lit, each blade goes from shadow at its foot through purple to teal at its tip,
// the higher up and the nearer the flame, the lighter. Light per tile from the shared model (gTone's flame warmth: every flame, line of sight),
// stepped into 6 levels, each a baked sprite: no soft tint over it.
const NGR=['#000000','#141e40','#1a3a1e','#2a6030','#3e8a40'];/* black at the root, dark blue, then dark green to the tips (owner, Dec 9) */
function nesTuftDraw(g,T,bi,L){const GW=48,GH=30,a=(bi-4)/4*.6;
  const st=(f)=>L<=0?0:Math.max(0,Math.min(4,Math.round(L*.6+f*2.4-1.6)));/* unlit: all black */
  for(const B of T.bl){let x=GW/2+B.x+.5,y=GH-1-B.y0;const n=Math.round(B.h);for(let q=0;q<n;q++){const f=q/n;if(f>.7&&((q+B.r0)%3===0))continue;const ang=B.l+a*f*f;g.fillStyle=NGR[st(Math.min(1,f+B.y0*.04))];g.fillRect(Math.floor(x),Math.round(y),1,1);x+=Math.sin(ang);y-=Math.cos(ang)*.9}}
  for(const[px,py]of T.ft){g.fillStyle=NGR[st(0)];g.fillRect(px,py,1,1)}}
function nesLv(x,y,k){return Math.max(0,Math.min(5,Math.round(Math.min(1,nesLit(x,y,k)*1.25)*5)))}
/* nes: any plant sprite (the old grass, the weeds) in the grass's own ramp: black at its foot, lighter up the blades and with the flame's light; the art's own light and dark nudge it so a leaf keeps its veins */
function nesBake(c,L){const C=c._nb||(c._nb=[]);if(C[L])return C[L];const w=c.width,h=c.height;let D=c._nd;if(!D){D=c._nd=c.getContext('2d').getImageData(0,0,w,h).data;let t0=h,b0=0;for(let q=0;q<w*h;q++)if(D[q*4+3]>100){const y=(q/w)|0;if(y<t0)t0=y;if(y>b0)b0=y}c._nt=t0;c._nbm=b0}
  const t0=c._nt,b0=c._nbm,o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d'),im=g.createImageData(w,h),O=im.data,R=NGR.map(x=>[parseInt(x.substr(1,2),16),parseInt(x.substr(3,2),16),parseInt(x.substr(5,2),16)]);
  for(let q=0;q<w*h;q++){const p=q*4;if(D[p+3]<100)continue;const y=(q/w)|0,f=(b0-y)/Math.max(1,b0-t0),lm=Math.max(D[p],D[p+1],D[p+2])/255,st=L<=0?0:Math.max(0,Math.min(4,Math.round(L*.6+f*2.4-2.1+(lm>.75?1:0)))),c2=R[st];O[p]=c2[0];O[p+1]=c2[1];O[p+2]=c2[2];O[p+3]=255}/* a shade darker overall (owner, Dec 9) */
  gOutline(D,O,w,h);g.putImageData(im,0,0);C[L]=o;return o}
// a black line over the top and sides of every blade: tufts part from each other and from whatever stands in them (owner, Dec 9)
function gOutline(D,O,w,h){for(let q=0;q<w*h;q++){if(D[q*4+3]>=100)continue;const x=q%w,y=(q/w)|0;if((y<h-1&&D[(q+w)*4+3]>=100)||(x>0&&D[(q-1)*4+3]>=100)||(x<w-1&&D[(q+1)*4+3]>=100)){const p=q*4;O[p]=O[p+1]=O[p+2]=0;O[p+3]=255}}}
function nesGrassSpr(){GRS=[];for(let v=0;v<14;v++){const rn=gRng(v*2654435761+977),n=13+Math.floor(rn()*4),bl=[];
    for(let q=0;q<n;q++){const bx=Math.round((rn()-.5)*18),side=rn()<.72?1:-1;bl.push({x:bx,y0:Math.floor(rn()*3),h:8+rn()*14,l:side*(.12+rn()*.32),r0:Math.floor(rn()*3)})}
    const ft=[],fw=4+(v*5)%5,sh=(v*3)%5-2;for(let fx=-fw;fx<=fw;fx++){const e=1-Math.abs(fx)/(fw+1),fh=Math.max(1,Math.round(1+e*2+rn()));for(let y=0;y<fh;y++)ft.push([24+fx-sh,29-y])}
    const T={bl,ft,L:[]},row=[];for(let b=0;b<9;b++){const c=document.createElement('canvas');c.width=48;c.height=30;nesTuftDraw(c.getContext('2d'),T,b,3);row.push({a:c,k:c,w:c,c,T,b})}GRS.push(row)}return GRS}
function nesLit(x,y,k){/* how much flame reaches a spot: the torch across its reach, other flames across theirs, only where you can see it */let q=0;if(LX>-100){const d=Math.hypot(x-LX,y-LY);q=Math.max(0,1-d/(lastTr*.7))}for(const l of lastLs){if(l[2]<1.5||l[3]<.2)continue;const d=Math.hypot(x-l[0],y-l[1]);if(d<l[2])q=Math.max(q,l[3]*(1-d/l[2])*1.4)}const sv=gard&&gard.sv?gard.sv[k]:1;return q*Math.max(0,sv)}
function nesTuft(sp,wm,gx,gy,k){const L=Math.max(0,Math.min(5,Math.round(Math.min(1,nesLit(gx,gy,k)*1.25)*5)));const T=sp.T,key=sp.b*8+L;let c=T.L[key];if(c)return c;c=T.L[key]=document.createElement('canvas');c.width=48;c.height=30;nesTuftDraw(c.getContext('2d'),T,sp.b,L);return c}
function gGrassSpr(){if(GRS)return GRS;const tint=(c,col)=>{const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const x=d.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,d.width,d.height);return d};
  GRS=[];for(let v=0;v<14;v++){const rn=gRng(v*2654435761+977),tall=v<5,sprig=v===8,mead=v>=9&&v<12,lawn=v>=12,n=sprig?3:mead?13+Math.floor(rn()*4):lawn?20:tall?9+Math.floor(rn()*4):12,bl=[];
    // 9-11: seeding meadow grass (the hollows), long thin stems with a pale head; 12-13: close short turf (the rises), a little lighter
    for(let q=0;q<n;q++){const bx=Math.round((rn()-.5)*(sprig?4:24)),D0=sprig?2:mead?5:lawn?6:7;if(!sprig&&bl.some(o=>Math.abs(o.x-bx)<2))continue;/* every blade a column of its own, a gap of at least one pixel to the next: the outline runs down between them, so a short tuft never fuses into one flat lump (owner, Dec 9) */bl.push({x:bx,y:Math.floor(rn()*D0*Math.sqrt(Math.max(0,1-(bx/13)**2))),h:sprig?3+rn()*2:mead?9+rn()*6:lawn?3+rn()*3:tall?8+rn()*6:4+rn()*3,l:(rn()-.5)*(mead?.8:tall?1.7:.6),c:rn(),sd:mead&&rn()<.55})}// rooted over an oval patch of ground, not along a line
    const row=[];for(let b=-4;b<=4;b++){const a=b/4*1.3,c=document.createElement('canvas');c.width=48;c.height=22;const g=c.getContext('2d');
      for(const B of bl){let x=24+B.x,y=21-B.y;/* tall tufts: fewer, longer strands that curl over toward the tip and cross (the temple reference) */const st=Math.round(B.h);for(let s=0;s<st;s++){const f=s/st,ang=B.l*f*(tall?1+f*.8:1)+a*Math.pow(f,1.3)*(.7+B.c*.6);g.fillStyle=s<1?'#0c1a17':B.sd&&f>.7?(s%2?'#3a4c48':'#2c3c3a'):f>.78?(lawn?(B.c<.4?'#2e5244':'#264a3e'):B.c<.3?'#28483c':'#203e36'):lawn?(B.c<.5?'#183028':'#1c3a30'):B.c<.5?'#11231f':'#152b26';g.fillRect(Math.round(x),Math.round(y),1,1);x+=Math.sin(ang);y-=Math.cos(ang)}}
      row.push({a:c,k:tint(c,'rgb(0,1,6)'),w:tint(c,'rgb(255,150,70)'),c:tint(c,'rgb(60,80,190)')})}GRS.push(row)}return GRS}
// light on the grass at a tile: the same model as a prop's foot (wallLight, cold cast, warmth only from lights it can see), the moon's shadow taken off
// the crowns overhead: a dappled shade around every trunk, on the grass as well as the ground
function gCanopy(){const G=gard;if(G.cn)return;G.cn=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c=0;for(const T of G.trees){const d=Math.hypot((x+.5-T.x-.5)/7.6,(y+.5-T.y-1.8)/6.6)+(gVN(x*.7,y*.7,T.sd)-.5)*.3;if(d<1){const dap=gVN(x*1.6,y*1.6,T.sd+5)*.65+gVN(x*4,y*4,T.sd+6)*.35;c=Math.max(c,Math.pow(1-d*d,.5)*(dap>.64?.3:.95))}}G.cn[x+y*W]=c}}
function gTone(i,j){const G=gard,k=i+j*W;if(G.tf!==draw.fn){G.tf=draw.fn;gCanopy();G.tk=G.tk||new Int32Array(N);G.td=G.td||new Float32Array(N*3);if(!G.sv){G.sv=new Float32Array(N).fill(-1)}const n=performance.now();G.dtf=Math.min(.1,(n-(G.tn||n))/1000);G.tn=n}if(G.tk[k]===draw.fn)return k;G.tk[k]=draw.fn;
  const x=i+.5,y=j+.5,v=wallLight(x,y,.3),tg=sightClr(P.x,P.y,x,y)?1:0;let sv=G.sv[k];sv=sv<0?tg:sv+(tg-sv)*Math.min(1,G.dtf*5);G.sv[k]=sv;/* line of sight eases in and out: a blade crossing a column's shadow doesn't flick */const b=Math.min(1,Math.max(0,MOON_B+(v[0]-MOON_B)*sv-G.sh[k]*.17-G.cn[k]*.34+(G.hl?G.hl[k]:0))),w=Math.min(.42,v[1])*sv;G.td[k*3]=(1-b)*DK88;G.td[k*3+1]=w;G.td[k*3+2]=Math.min(.85,.6*Math.max(0,1-w*2.2)*(1-(1-b)*.6))/* the moon tint gives way to the flame gradually: no grey band where neither wins */;return k}
// things in front of the player (south of him and over his sprite) go on the see-through layer, the rest under him
function gTarget(x0,x1,ytop,yb,prop,dr){/* dr: the sprite's real x span when it is wider than the body tested (grass blades bend out a tile and a half each way) */if(!wallMain)return;const front=yb>P.y+.3/* only what roots below his feet (they stand .3 under his point): a tuft rooted behind them stays behind him, never floating over his body with his feet showing under it (owner, Dec 9) */&&x1>P.x-.75&&x0<P.x+.75&&ytop<P.y+.1&&yb>P.y-1.8,r=Math.ceil(yb)-1,solidP=prop!==undefined;let up=front;
  /* whatever overlaps a stone, bush, statue or tree already lifted onto the see-through layer, on its row or in front, goes up with it, or the stone would cover it (grass popping at a stone's foot) */
  if(!up&&draw.gLay&&draw.gLay.length){const ax=X(x0),bx=X(x1),ay=Y(ytop),by=Y(yb);for(const g of draw.gLay)if(g[5]&&g[4]<=r&&ax<g[0]+g[2]&&bx>g[0]&&ay<g[1]+g[3]&&by>g[1]){up=1;break}}
  /* and grass behind a stone that stays down stays down with it, or it would pop out over the stone as you pass */
  if(up&&front&&!solidP&&gard&&gard.rocks){for(const R of gard.rocks){const wy=R.y+R.d;if(r>=wy-1||x0>=R.x+R.w||x1<=R.x)continue;const th=wy-gRockArt(R).H0/16;if(ytop>=wy||yb<=th)continue;if(!(wy>P.y&&R.x+R.w>P.x-.75&&R.x<P.x+.75&&th<P.y+.1&&wy>P.y-1.8)){up=0;break}}}
  ctx=up?wallLay:wallMain;draw.pmOn=front&&!!prop;if(up){(draw.gLay||(draw.gLay=[])).push(dr?[X(dr[0]),Y(ytop)-TS*.1,(dr[1]-dr[0])*TS,(yb-ytop+.3)*TS,r,0]:[X(x0),Y(ytop),(x1-x0)*TS,(yb-ytop)*TS,r,solidP?1:0]);/* registered so a column in front is drawn over it again */if(front&&prop){const hx0=prop.length?prop[0]:x0,hx1=prop.length?prop[1]:x1;(draw.pLay||(draw.pLay=[])).push([X(hx0),Y(ytop),(hx1-hx0)*TS,(yb-ytop)*TS])}}}
/* the box of a sprite's opaque pixels, edges on 4-art-px steps (so a rim's dither, fixed to the piece, doesn't move); once per canvas: only for art that never changes */
function gBB(c){if(c._bb!==undefined)return c._bb;const W0=c.width,H0=c.height,d=c.getContext('2d').getImageData(0,0,W0,H0).data;let x0=W0,y0=H0,x1=-1,y1=-1;
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)if(d[(x+y*W0)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return c._bb=null;x0&=~3;y0&=~3;x1=Math.min(W0,(x1+4)&~3);y1=Math.min(H0,(y1+4)&~3);return c._bb=[x0,y0,x1-x0,y1-y0]}
// moonlight from behind (owner, Dec 9): a one-pixel pale blue rim on a sprite's sides (o.top: and its top), never its bottom, baked once per sprite.
// o.y0..o.y1 (art px) is where it may go, dithered in and out over o.f px at each end (a tree: its solid trunk only, not the faded top, not the roots)
function gMoonRim(c,o){const key='_mr'+(o.top?1:0);if(c[key])return c[key];const W0=c.width,H0=c.height,d=c.getContext('2d').getImageData(0,0,W0,H0).data,y0=o.y0??0,y1=o.y1??H0,f=o.f||0,
  m=document.createElement('canvas');m.width=W0;m.height=H0;const id=new ImageData(W0,H0),D=id.data,op=(x,y)=>x>=0&&y>=0&&x<W0&&y<H0&&d[(x+y*W0)*4+3]>160;
  for(let y=Math.max(1,y0);y<Math.min(H0,y1);y++)for(let x=0;x<W0;x++){if(!op(x,y))continue;const side=!op(x-1,y)||!op(x+1,y),top=o.top&&!op(x,y-1);if(!side&&!top)continue;
    if(f){const k=Math.min((y-y0)/f,(y1-y)/f);if(k<1&&k*16<=BAY[(x&3)+(y&3)*4])continue}const q=(x+y*W0)*4;D[q]=96;D[q+1]=124;D[q+2]=214;D[q+3]=255}
  m.getContext('2d').putImageData(id,0,0);const pts=[];for(let x=0;x<W0;x++)for(let y=0;y<H0;y++)if(D[(x+y*W0)*4+3])pts.push(x,y);m._pts=Int16Array.from(pts);return c[key]=m}
// drawn only where the torch (or a flame) lights the ground below it, breaking up in a world-fixed dither as the light dies, black beyond (owner, Dec 9).
// (ox,oy): the world point of the sprite's art pixel (0,0); fy: the floor row its light is read on (its foot)
function gMoonDraw(m,dx,dy,u,ox,oy,fy){if(UNLIT)return;const L=m._pts,n=L.length;if(!n)return;const x0=ox+L[0]/16,x1=ox+L[n-2]/16;if(Math.max(lightLv(x0,fy),lightLv((x0+x1)/2,fy),lightLv(x1,fy))<.01)return;/* out of every light: black */
  const gx0=Math.floor(ox*16),gy0=Math.floor(oy*16),X0=Math.round(dx),Y0=Math.round(dy);ctx.fillStyle='rgb(96,124,214)';let cx=-1,th=0;
  for(let i=0;i<n;i+=2){const x=L[i],y=L[i+1];if(x!==cx){cx=x;th=lightLv(ox+(x+.5)/16,fy)*1.7}if(th<=0)continue;if(th*16<=BAY[((gx0+x)&3)+((gy0+y)&3)*4]+.5)continue;ctx.fillRect(X0+x*u,Y0+y*u,u,u)}}
function bbJoin(a,b){if(!a)return b;if(!b)return a;const x0=Math.min(a[0],b[0]),y0=Math.min(a[1],b[1]);return[x0,y0,Math.max(a[0]+a[2],b[0]+b[2])-x0,Math.max(a[1]+a[3],b[1]+b[3])-y0]}
function gBlit(src,sw,sh,dx,dy,wx,wy,z0,z1,cold,noWarm,bb){// an art-px sprite at u px per art px, lit like every prop: propTone at its foot and at its top
  /* bb [x,y,w,h]: only that part of the sprite (the rest is empty): the same picture, a fraction of the pixels */
  const u=Math.max(1,Math.round(TS/16)),bx=bb?bb[0]:0,by=bb?bb[1]:0,cw=bb?bb[2]:sw,ch=bb?bb[3]:sh;/* worked at its own place in the scratch canvas, so the gradients' pixels (and their dither) are exactly as for the whole sprite */let b=gBlit.b,bw=gBlit.bw;if(!b){b=gBlit.b=document.createElement('canvas');bw=gBlit.bw=document.createElement('canvas')}if(b.width<sw||b.height<sh){b.width=bw.width=Math.max(b.width,sw);b.height=bw.height=Math.max(b.height,sh)}
  const g=b.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';if(bb){g.clearRect(bx,by,cw,ch);g.drawImage(src,bx,by,cw,ch,bx,by,cw,ch)}else{g.clearRect(0,0,b.width,b.height);g.drawImage(src,0,0)}
  const seen=faceSeen(wx,Math.floor(wy)),A=propTone(wx,wy,z0,cold,seen),Bt=propTone(wx,wy,z1,cold,seen),grad=(i,a0)=>{const gr=g.createLinearGradient(0,sh,0,0);gr.addColorStop(0,A[i]||a0);gr.addColorStop(1,Bt[i]||a0);return gr};
  g.globalCompositeOperation='source-atop';if(A[0]||Bt[0]){g.fillStyle=grad(0,'rgba(60,80,190,0)');g.fillRect(bx,by,cw,ch)}g.fillStyle=grad(1,'rgba(0,1,6,0)');g.fillRect(bx,by,cw,ch);
  if(!NESA&&noWarm!==true&&(A[2]||Bt[2])){const w=bw.getContext('2d');w.setTransform(1,0,0,1,0,0);w.globalCompositeOperation='source-over';w.clearRect(0,0,bw.width,bw.height);w.drawImage(src,0,0);w.globalCompositeOperation='source-in';const gr=w.createLinearGradient(0,sh,0,0);gr.addColorStop(0,A[2]||'rgba(255,150,70,0)');gr.addColorStop(1,Bt[2]||'rgba(255,150,70,0)');w.fillStyle=gr;w.fillRect(0,0,sw,sh);g.globalCompositeOperation='lighter';if(typeof noWarm==='number')g.globalAlpha=noWarm;g.drawImage(bw,0,0);g.globalAlpha=1}
  ctx.imageSmoothingEnabled=false;ctx.drawImage(b,bx,by,cw,ch,Math.round(dx)+bx*u,Math.round(dy)+by*u,cw*u,ch*u);if(ctx===wallLay&&draw.pmx){const m=draw.pmx;m.globalCompositeOperation=draw.pmOn?'source-over':'destination-out';m.drawImage(src,bx,by,cw,ch,Math.round(dx)+bx*u,Math.round(dy)+by*u,cw*u,ch*u);m.globalCompositeOperation='source-over'}}
function gProp(src,sw,sh,dx,dy,wx,wy,z1,cold,rimZ,rs,noWarm,mk,bb){const u=Math.max(1,Math.round(TS/16));gBlit(src,sw,sh,dx,dy,wx,wy,0,z1,cold,noWarm,bb);
  const bx=bb?bb[0]:0,by=bb?bb[1]:0,cw=bb?bb[2]:sw,ch=bb?bb[3]:sh,X0=dx+bx*u,Y0=dy+by*u,piece=c=>()=>{ctx.imageSmoothingEnabled=false;ctx.drawImage(c,bx,by,cw,ch,Math.round(dx)+bx*u,Math.round(dy)+by*u,cw*u,ch*u)};
  rimLight(wx,wy+.3,rimZ,X0,Y0,cw*u,ch*u,piece(rs||src),{seen:faceSeen(wx,Math.floor(wy)),mask:mk&&piece(mk)})}
// the moss beards on a tree's low boughs: drawn each frame so they stream with the wind (leaning downwind, a slow sway, a flutter at the tips)
const GHM=['#101b22','#192a33','#243b45','#314b55','#3f5c66'];// one green family: grass, moss, leaves, beards
/* written straight into a pixel buffer (the leaves are solid or clear, every position a whole pixel): the same picture as ~70 leaf blits and ~1500 one-pixel rects per tree */
const GHM32=GHM.map(h=>{const v=parseInt(h.slice(1),16);return(255<<24|(v&255)<<16|(v>>8&255)<<8|v>>16)>>>0});
function gLeafPx(L){if(L.px)return L.px;const c=L.c,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,o=[];for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const q=(x+y*c.width)*4;if(d[q+3])o.push(x,y,(d[q+3]<<24|d[q+2]<<16|d[q+1]<<8|d[q])>>>0)}return L.px=o}
function gDrawBeards(T,A,dx,dy,wx){const hm=A.hm||[];if(!hm.length&&!(A.lv&&A.lv.length))return;const bb=gBeardBB(A);if(!bb)return;const[bx,by,bw,bh]=bb;let mc=T.mc;if(!mc){mc=T.mc=document.createElement('canvas');mc.width=A.W0;mc.height=A.H0}
  let im=T.mcI;if(!im){im=T.mcI=new ImageData(bw,bh);T.mcU=new Uint32Array(im.data.buffer)}const U=T.mcU;U.fill(0);const put=(x,y,v)=>{x-=bx;y-=by;if(x>=0&&y>=0&&x<bw&&y<bh)U[x+y*bw]=v};
  const w=windAt(wx,T.y+1);for(const L of A.lv||[]){const off=Math.round(w*1.2*L.k+Math.sin(t*1.9+L.ph)*(.5+w*.45)*L.k),ox=L.x+off,oy=L.y+Math.round(Math.sin(t*2.3+L.ph)*.45),px=gLeafPx(L);for(let q=0;q<px.length;q+=3)put(ox+px[q],oy+px[q+1],px[q+2])}
  for(const h of hm){const L=h.L,sw=Math.sin(t*1.3+h.ph)*.5+Math.sin(t*3.1+h.ph*2)*.25;for(let s=0;s<L;s++){const f=s/L;if(f>.75&&((s+h.ph*3|0)&1))continue;
      const off=(w*5.5+sw*(1.5+w*1.5))*Math.pow(f,1.5)+Math.sin(t*5+h.ph+s*.4)*(.3+w*.4)*f,x=Math.round(h.x+off),ci=Math.max(0,Math.min(4,Math.round((s<3?.3:f<.5?.55+h.c*.3:.75+h.c*.25)*4)));
      put(x,h.y+s,GHM32[ci]);if(h.w===2&&f<.5)put(x+1,h.y+s,GHM32[Math.max(0,ci-1)])}}
  mc.getContext('2d').putImageData(im,bx,by);
  gBlit(mc,A.W0,A.H0,dx,dy,wx,T.y+1.6,0,A.tH/16,false,undefined,bb)}
/* where the beards and leaves can reach, swaying included (they move each frame, so not read from the pixels) */
function gBeardBB(A){if(A.bbb!==undefined)return A.bbb;const M=24;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const L of A.lv||[]){x0=Math.min(x0,L.x-M);x1=Math.max(x1,L.x+L.c.width+M);y0=Math.min(y0,L.y-2);y1=Math.max(y1,L.y+L.c.height+2)}
  for(const h of A.hm||[]){x0=Math.min(x0,h.x-M);x1=Math.max(x1,h.x+2+M);y0=Math.min(y0,h.y-1);y1=Math.max(y1,h.y+h.L+1)}
  if(x1<0)return A.bbb=null;x0=Math.max(0,Math.floor(x0))&~3;y0=Math.max(0,Math.floor(y0))&~3;x1=Math.min(A.W0,(Math.ceil(x1)+4)&~3);y1=Math.min(A.H0,(Math.ceil(y1)+4)&~3);return A.bbb=x1>x0&&y1>y0?[x0,y0,x1-x0,y1-y0]:null}
function gDrawTree(T,S){const A=gTreeArt(T),u=Math.max(1,Math.round(TS/16)),wx=T.x+.5,wy=T.y+.5,dx=X(wx)-A.ax*u,dy=Y(wy)-A.ay*u;
  if(A.simple){gTarget(T.x-5,T.x+6,wy-A.tH/16,T.y+2,[T.x-1.4,T.x+2.4]);
    gProp(A.c,A.W0,A.H0,dx,dy,wx,T.y+1.6,A.tH/16,false,1.5,A.rcF,true,A.rc,gBB(A.c));gMoonDraw(gMoonRim(A.c,{y0:A.ay-86,y1:A.ay-12,f:10}),dx,dy,u,wx-A.ax/16,wy-A.ay/16,wy);return}/* the forest's simple tree: one lit pass (src/outdoors/props/forest_tree.js) */
  if(S){const bb=gBB(S.c);if(!bb)return;gTarget(T.x-5,T.x+6,T.y+S.r-2,T.y+S.r+1,1);gProp(S.c,A.W0,A.H0,dx,dy,wx,T.y+1.6,A.tH/16,false,1.5,A.rcF,true,S.rc,bb);gTreeFlame(T,A,dx,dy,u,S.lm);return}
  gTarget(T.x-5,T.x+6,wy-A.tH/16,T.y+2,[T.x-1.4,T.x+2.4]);gProp(A.c,A.W0,A.H0,dx,dy,wx,T.y+1.6,A.tH/16,false,1.5,A.rcF,true,A.rc,gBB(A.c));gTreeFlame(T,A,dx,dy,u);gDrawBeards(T,A,dx,dy,wx)}
// the torch lights the side of the trunk that faces it (west face, east face, the face toward you), falling off with distance
function gTreeFlame(T,A,dx,dy,u,lm){lm=lm||A.lm;if(!lm||LX<-100)return;const ddx=LX-(T.x+.5),ddy=LY-(T.y+.5),d=Math.hypot(ddx,ddy)||1;if(d>6)return;
  // only what the flame can reach: the facing side of the trunk, the roots and boughs near it, fading over a few tiles round the flame
  let b=gTreeFlame.b;if(!b)b=gTreeFlame.b=document.createElement('canvas');if(b.width!==A.W0||b.height!==A.H0){b.width=A.W0;b.height=A.H0}const g=b.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,A.W0,A.H0);
  const Wt=[Math.max(0,-ddx/d),Math.max(0,ddx/d),Math.max(0,ddy/d)];for(let i=0;i<3;i++)if(Wt[i]>.03){g.globalAlpha=Math.min(1,.15+Wt[i]);g.drawImage(lm[i],0,0)}
  g.globalAlpha=1;g.globalCompositeOperation='destination-in';const fx=(X(LX)-dx)/u,fy=(Y(LY)-dy)/u-14,gr=g.createRadialGradient(fx,fy,0,fx,fy,36);const fl=(.9+Math.random()*.1)*Math.max(0,1-d/6);gr.addColorStop(0,`rgba(0,0,0,${(.32*fl).toFixed(3)})`);gr.addColorStop(.45,`rgba(0,0,0,${(.12*fl).toFixed(3)})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,A.W0,A.H0);
  const fb=lm.fbb!==undefined?lm.fbb:(lm.fbb=lm.reduce((q,m)=>bbJoin(q,gBB(m)),null));if(!fb)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.imageSmoothingEnabled=false;ctx.drawImage(b,fb[0],fb[1],fb[2],fb[3],Math.round(dx)+fb[0]*u,Math.round(dy)+fb[1]*u,fb[2]*u,fb[3]*u);ctx.restore()}/* bark already cold-toned: the outdoor cold cast would flood it flat */
