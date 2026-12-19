// NES flat art: a prop's own pixels sorted into three flat tones of its average colour (shade, body, lit) by brightness, single-pixel specks
// cleaned up by their neighbours, so a noisy painted stone becomes a few clean shapes. Alpha (the silhouette) is kept.
const NESPAL=[0x4d3d80,0x806bb8,0x9582d1,0xa895de,0x1c4124,0x336b37,0x559942,0x80bd5e,0x000000,0x183165,0x362e72,0x3a5e83,0x482559,0x591a7b,0x714cb5,0x0a4239,0x186d88,0x3f263f,0x5a1841,0x7c533e,0xd06a50,0xd06a50,0x193441];/* the fork's own palette: the colours the filter's ramps hold */
/* nes: a sprite drawn freely (the masked exterminator) is locked to the console's palette, each colour to its nearest, and gets a one-pixel black outline round its silhouette, like the grid sprites */
const NRAMP=[[0x3f263f,0x7c533e,0xd06a50,0xd06a50],[0x1c4124,0x3a5e83,0x559942,0x80bd5e],[0x193441,0x4d3d80,0x806bb8,0xa895de]];/* the owner's pick (Dec 7): a steel-blue cloak with green lights, a lilac tank and mask, brown leather */
function nesMaskCol(r,g,b){/* his colours, each by its hue and lightness onto one ramp of the fork's palette (so every view of him matches): [ramp, step]; step -1 is black. Cloth on the greens, steel on the stone's cold blues, leather and brass on the warm ramp */
  const mx=Math.max(r,g,b)/255,mn=Math.min(r,g,b)/255,l=(mx+mn)/2,ch=mx-mn;if(l<.11)return[2,-1];let h=0;if(ch>.01){const R=r/255,G=g/255,B=b/255;h=mx===R?((G-B)/ch+6)%6:mx===G?(B-R)/ch+2:(R-G)/ch+4;h*=60}
  if(ch>.04&&h>=10&&h<75)return[0,l<.25?0:l<.45?1:l<.62?2:3];
  if(ch>.03&&h>=95&&h<175)return[1,l<.16?-1:l<.27?0:l<.42?1:l<.55?2:3];
  return[2,l<.16?-1:l<.27?0:l<.42?1:l<.6?2:3]}
/* nes: a sprite drawn freely (the masked exterminator) is locked to the palette and lit in its steps: a step down on the side away from the light and at his feet, a dark silhouette when the light is behind him, a one-pixel rim in the light's colour on the edge toward it, and a black outline round it all */
function nesSprite(a,w,h,L){const im=a.getImageData(0,0,w,h),D=im.data,M=nesSprite.m||(nesSprite.m=new Map()),A=new Uint8Array(w*h),RI=new Int8Array(w*h).fill(-9),ST=new Int8Array(w*h);
  let sx=0,sy=0,n=0;for(let q=0;q<w*h;q++){const o=q*4;if(D[o+3]<110){D[o+3]=0;continue}A[q]=1;sx+=q%w;sy+=(q/w)|0;n++;const r=D[o],g=D[o+1],b=D[o+2];{const mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(r>=b&&g>=b&&mx>150&&(mx-mn)/mx>.55){D[o+3]=255;continue}}/* his glowing eyes and the pilot flame keep their own warm light */
    const key=(r>>2)<<12|(g>>2)<<6|(b>>2);let c=M.get(key);if(c===undefined){c=nesMaskCol(r,g,b);M.set(key,c)}RI[q]=c[0];ST[q]=c[1]}
  if(!n){a.putImageData(im,0,0);return}const cx=sx/n,cy=sy/n;L=L||{lx:0,ly:1,coh:0,I:0,warm:1,face:0,tx:-99,ty:-99,fy:h};
  /* the light he is lit by: another flame's, else his own torch (from where his hand holds it) */const O=L.ol,tdx=L.tx-cx,tdy=L.ty-cy,tm=Math.hypot(tdx,tdy)||1,lx=O?O.x:tdx/tm,ly=O?O.y:tdy/tm,lit=O||L.tx>-90||L.face===1;
  /* a silhouette: his back to us (his torch is in front of him, beyond), or another flame behind him */const sil=L.face===1||(O&&O.y<-.55&&O.coh>.5&&O.I>.3)?1:0;
  const base=sil?-2:0,rx=Math.abs(lx)>.38?Math.sign(lx):0,ry=sil&&L.face===1?-1:Math.abs(ly)>.38?Math.sign(ly):0;
  for(let q=0;q<w*h;q++){if(RI[q]<0)continue;const x=q%w,y=(q/w)|0,o=q*4;let v=base;const dt=Math.hypot(x-L.tx,y-L.ty);
    if(!sil){if(lit&&((x-cx)*lx+(y-cy)*ly)<-6)v-=1;/* only the far edge: his cloth keeps its steel blue *//* the side away from the light */if(y>L.fy-6&&dt>8)v-=1;/* his feet, out of his torch's reach */if(dt<5)v+=1}
    let s0=ST[q];s0=s0<0?-1:Math.max(-1,Math.min(3,s0+v));let c=s0<0?0:NRAMP[RI[q]][s0];
    if(lit&&(rx||ry)&&(sil||y<L.fy-5)){/* not along the tatters at his feet *//* the rim: an edge pixel whose neighbour toward the light is empty */const nx=x+rx,ny=y+ry,e=nx<0||ny<0||nx>=w||ny>=h||!A[nx+ny*w],e2=rx&&ry?(!A[(x+rx)+y*w]||!A[x+(y+ry)*w]):(rx?(y>0&&!A[x+rx+(y-1)*w]):(x>0&&!A[x-1+(y+ry)*w])&&false);
      if(e||(sil&&e2))c=L.warm?(dt<10||L.I>.6?0xd06a50:0xd06a50):(L.I>.5?0xa895de:0x806bb8)}
    D[o]=c>>16;D[o+1]=c>>8&255;D[o+2]=c&255;D[o+3]=255}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=x+y*w;if(A[q])continue;if((x>0&&A[q-1])||(x<w-1&&A[q+1])||(y>0&&A[q-w])||(y<h-1&&A[q+w])){const o=q*4;D[o]=D[o+1]=D[o+2]=0;D[o+3]=255}}
  a.putImageData(im,0,0)}
/* nes: bugs and nests pop (owner, Dec 7). Each is drawn into a small buffer and recoloured there: a red-to-bone ramp of their own (pink/red is danger, and nothing else in the castle is red),
   a black outline, the flame's orange rim on the edges facing the light (a dark silhouette when it is behind), green eyes, a slow pink throb in a nest's veins, one white frame when hit.
   The same pixels go into a mask (CMK) so the palette pass keeps their ramp and only darkens them a whole step at a time; the eyes stay lit in the dark */
const CRR=[[42,8,18],[118,22,38],[190,48,48],[232,200,144],[240,112,160],[255,255,255]];let CMK=null,NCIN=0,TLM=null,FMK=null,TBLI=0;/* TBLI: drawing the things on a table (marked apart in the furniture mask) *//* nes: where furniture is drawn, so the palette pass can outline it in black *//* nes: tall things (columns) lit by the torch as at their foot: the mask holds each one's foot row */
function nesTall(fn,footY){if(!NESA||!TLM)return;const sv=ctx,T=ctx.getTransform(),fc=Math.max(0,Math.min(65535,Math.round(T.d*footY+T.f)));let K=nesTall.k;if(!K){K=nesTall.k=document.createElement('canvas');K.g=K.getContext('2d')}if(K.width!==TLM.width||K.height!==TLM.height){K.width=TLM.width;K.height=TLM.height}else K.g.clearRect(0,0,K.width,K.height);/* each piece on a scratch layer of its own, stamped with its own foot, then added: stamping the whole mask gave every tall thing drawn before it this one's foot (the short avenue column took the next column's foot and went black) */ctx=K.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{fn()}finally{ctx.restore();ctx=sv}const k=K.g;k.save();k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-atop';k.globalAlpha=1;k.fillStyle=`rgb(${fc>>8},${fc&255},0)`;k.fillRect(0,0,K.width,K.height);k.restore();const g=TLM.g;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(K,0,0);g.restore();TLM.any=1}
function nesCMClear(){if(!CMK){CMK=document.createElement('canvas');CMK.g=CMK.getContext('2d')}if(CMK.width!==cv.width||CMK.height!==cv.height){CMK.width=cv.width;CMK.height=cv.height}else if(CMK.any)CMK.g.clearRect(0,0,CMK.width,CMK.height);CMK.any=0;if(!TLM){TLM=document.createElement('canvas');TLM.g=TLM.getContext('2d')}if(TLM.width!==cv.width||TLM.height!==cv.height){TLM.width=cv.width;TLM.height=cv.height}else if(TLM.any)TLM.g.clearRect(0,0,TLM.width,TLM.height);TLM.any=0;if(!FMK){FMK=document.createElement('canvas');FMK.g=FMK.getContext('2d')}if(FMK.width!==cv.width||FMK.height!==cv.height){FMK.width=cv.width;FMK.height=cv.height}else if(FMK.any)FMK.g.clearRect(0,0,FMK.width,FMK.height);FMK.any=0}
function nesCrit(e,fn,rad,o){o=o||{};if(NCIN||(typeof vecSpr!=='undefined'&&vecSpr.on))return fn();if(!CMK){/* no mask (a flame-tint pass): draw it plainly, without coming back here */NCIN++;try{return fn()}finally{NCIN--}}const T=ctx.getTransform(),cxp=X(e.x)*T.a+T.e,cyp=Y(e.y)*T.d+T.f,Rr=Math.ceil(rad*T.a)+2,px0=Math.floor(cxp-Rr),py0=Math.floor(cyp-Rr*(o.up||1)),w=Rr*2,h=Math.ceil(Rr*(1+(o.up||1)));
  if(px0>cv.width||py0>cv.height||px0+w<0||py0+h<0)return;
  if(o.flash==null&&e.hp!=null){if(e._hp!=null&&e.hp<e._hp)e._nf=t;e._hp=e.hp}const fl=o.flash!=null?o.flash:(e._nf!=null&&t-e._nf<.07);
  const[ux,uy,I]=lightVec(e.x,e.y,null,true),lit=lightLv(e.x,e.y),back=!o.soft&&uy<-.4&&I>.15,sdx=Math.abs(ux)>.38?Math.sign(ux):0,sdy=Math.abs(uy)>.38?Math.sign(uy):0,rimOn=lit>.22&&I>.12,warm=I>.6||lit>.75;
  const red=!o.soft&&typeof gard!=='undefined'&&!!gard&&!!gard.forest&&!gard.crag&&!gard.road/* the forest's bugs have red eyes, so they stand out in the grass (Dec 16) */,P={sdx,sdy,rimOn,lit,back,fl,red};
  /* most bugs are one cached sprite copied to the screen: their recoloured look is kept per sprite, light side, rim and hit flash, so a swarm costs a copy per bug, not a pixel pass per bug (perf, Dec 8) */
  if(!o.soft){const R=nesCrit.R||(nesCrit.R={l:[],bad:0,T:null,px:null});R.l.length=0;R.bad=0;R.T=T;if(!R.px)R.px=new Proxy({},{get:(_,k)=>k==='drawImage'?(...a)=>{R.l.push(a)}:k==='getTransform'?()=>R.T:(R.bad=1,()=>{}),set:()=>{R.bad=1;return true}});
    const sv=ctx;ctx=R.px;NCIN=1;try{fn()}finally{ctx=sv;NCIN=0}
    if(R.bad||R.l.length>1)return nesCritPass(e,fn,o,T,px0,py0,w,h,P);if(!R.l.length)return;
    const a=R.l[0],src=a[0];let sx=0,sy=0,sw=src.width,sh=src.height,dx,dy,dw,dh;if(a.length===9){[,sx,sy,sw,sh,dx,dy,dw,dh]=a}else if(a.length===5){[,dx,dy,dw,dh]=a}else{dx=a[1];dy=a[2];dw=sw;dh=sh}
    if(!(src instanceof HTMLCanvasElement)||T.b||T.c||Math.abs(dw*T.a-sw)>.01||Math.abs(dh*T.d-sh)>.01)return nesCritPass(e,fn,o,T,px0,py0,w,h,P);
    const X0=Math.round(dx*T.a+T.e),Y0=Math.round(dy*T.d+T.f),key=sx+','+sy+','+sw+','+sh+'|'+sdx+','+sdy+'|'+(rimOn?1:0)+(fl?1:0)+(red?'r':''),WM=nesCrit.wm||(nesCrit.wm=new WeakMap());let mp=WM.get(src);if(!mp){mp=new Map();WM.set(src,mp)}let c=mp.get(key);
    if(!c){const cw=sw+2,ch=sh+2;c=document.createElement('canvas');c.width=cw;c.height=ch;const cg=c.getContext('2d');cg.imageSmoothingEnabled=false;cg.drawImage(src,sx,sy,sw,sh,1,1,sw,sh);const im=cg.getImageData(0,0,cw,ch);nesCritPx(im.data,cw,ch,o,P);cg.putImageData(im,0,0);mp.set(key,c)}
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=false;ctx.drawImage(c,X0-1,Y0-1);ctx.restore();if(red)nesEyeKeep(c,X0-1,Y0-1);return}
  nesCritPass(e,fn,o,T,px0,py0,w,h,P)}
function nesCritPass(e,fn,o,T,px0,py0,w,h,P){
  const C=nesCrit.c||(nesCrit.c=document.createElement('canvas')),M=nesCrit.m||(nesCrit.m=document.createElement('canvas'));for(const c of[C,M])if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}
  const g=C.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.setTransform(T.a,T.b,T.c,T.d,T.e-px0,T.f-py0);g.imageSmoothingEnabled=false;
  const sv=ctx;ctx=g;NCIN=1;try{fn()}finally{ctx=sv;NCIN=0}g.setTransform(1,0,0,1,0,0);
  const im=g.getImageData(0,0,w,h);nesCritPx(im.data,w,h,o,P);
  g.putImageData(im,0,0);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=false;ctx.drawImage(C,0,0,w,h,px0,py0,w,h);ctx.restore();if(P.red)nesEyeKeep(C,px0,py0,w,h,1)}
/* red eyes into the keep mask, so the palette pass leaves them red: only the eye pixels (cut once per cached sprite) */
function nesEyeKeep(c,x,y,w,h,fresh){if(!CMK)return;let e=fresh?null:c._ey;if(!e){const W0=w||c.width,H0=h||c.height,im=c.getContext('2d').getImageData(0,0,W0,H0),D=im.data;let any=0;for(let q=0;q<D.length;q+=4){if(D[q]===255&&D[q+1]===8&&D[q+2]===48&&D[q+3]===255)any=1;else D[q+3]=0}
    e=fresh?(nesEyeKeep.t||(nesEyeKeep.t=document.createElement('canvas'))):document.createElement('canvas');e.width=W0;e.height=H0;if(any)e.getContext('2d').putImageData(im,0,0);e._any=any;if(!fresh)c._ey=e}
  if(!e._any)return;const g2=CMK.g;g2.save();g2.setTransform(1,0,0,1,0,0);g2.globalAlpha=1;g2.globalCompositeOperation='source-over';g2.imageSmoothingEnabled=false;g2.drawImage(e,x,y);g2.restore();CMK.any=1}
/* the NES look of a creature, per pixel: black body, green eyes, a black outline, the flame's rim on its lit edge, the hit flash */
function nesCritPx(D,w,h,o,P){const{sdx,sdy,rimOn,lit,back,fl}=P;
  const N=w*h,K=new Int8Array(N).fill(-1);let mx=0;
  /* kinds: -1 empty or see-through (shadow: left as drawn), 6 eye, 0..3 body by its own shading */
  for(let i=0;i<N;i++){const q=i*4,a=D[q+3];if(a<30)continue;const r=D[q],gg=D[q+1],b=D[q+2];if(gg>r*1.5&&gg>b*1.5&&gg*a/255>60){K[i]=a>=170?6:-2;continue}/* an eye: only its solid pixels; its soft glow is dropped (it blurred the eye) */if(a<(o.soft?170:60)||(a<170&&Math.max(r,gg,b)<48))continue;/* a bug: its soft-edged parts (thin legs, a millipede's segments) are body too, so they go black; a soft dark shadow is not */const l=Math.max(r,gg,b);K[i]=0;if(l>mx)mx=l}
  /* (no per-pixel arrays: written straight into the image, every allocation here ran per pixel, per bug, per frame) */
  const out=D,soft=!!o.soft;let by0=h,by1=0;if(soft)for(let i=0;i<N;i++)if(K[i]>=0){const yy=(i/w)|0;if(yy<by0)by0=yy;if(yy>by1)by1=yy}const fy62=by0+(by1-by0)*.62;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=K[i],q=i*4;
    if(k<0){if(k===-2)out[q+3]=0;if(soft&&((y>0&&K[i-w]>=0)||y>fy62))continue;/* a nest: no outline along its foot or low flanks, so it grows out of the floor */if((x>0&&K[i-1]>=0)||(x<w-1&&K[i+1]>=0)||(y>0&&K[i-w]>=0)||(y<h-1&&K[i+w]>=0)){out[q]=0;out[q+1]=0;out[q+2]=0;out[q+3]=255}continue}
    if(k===6){if(P.red){out[q]=255;out[q+1]=8;out[q+2]=48}else{out[q]=57;out[q+1]=255;out[q+2]=20}out[q+3]=255;continue}/* eyes: always the bright green */
    let r=D[q],gg=D[q+1],b=D[q+2];
    /* shading for form, in its own colours: the edge turned from the light falls a step darker (all of it when backlit), the edge facing it takes the flame's rim */
    const fx=x-sdx,fy=y-sdy,away=(sdx||sdy)&&(fx<0||fy<0||fx>=w||fy>=h||K[fy*w+fx]<0);
    if(!soft){r=0;gg=0;b=0}/* a bug: solid black, only the torch's rim on its lit edge (owner, Dec 8) */else if(away&&lit>.15){r=r*.55|0;gg=gg*.55|0;b=b*.55|0}else if(back){r=r*.75|0;gg=gg*.75|0;b=b*.75|0}
    if(rimOn){const ex=x+sdx,ey=y+sdy,e2x=x+sdx*2,e2y=y+sdy*2,edge=(sdx||sdy)&&(ex<0||ey<0||ex>=w||ey>=h||K[ey*w+ex]<0)&&!away&&(soft||e2x<0||e2y<0||e2x>=w||e2y>=h||K[e2y*w+e2x]<0)&&!(soft&&(y>fy62||(y<h-1&&K[i+w]<0))),bk=soft&&back&&y<h-1&&K[i+w]>=0&&((y>0&&K[i-w]<0)||(x>0&&x<w-1&&K[i-1]<0&&K[i+1]>=0)||(x<w-1&&x>0&&K[i+1]<0&&K[i-1]>=0));/* only on parts at least two pixels thick: a leg lit on both sides would read as bone */if(edge||bk){r=208;gg=106;b=80}}/* a bug: the rim only on the edge facing the flame, never round a backlit outline (thin parts lit on both sides read pale) */
    if(fl){r=255;gg=254;b=246}/* the hit: one frame of the flame's white */out[q]=r;out[q+1]=gg;out[q+2]=b;out[q+3]=255}
}
function nesMoths(vis,sh=1){/* nes: the moths glow, so they are drawn over the dark as small sprites: blue wings that beat, a pale blue body, a black outline. Kept in the keep mask in their own blue (MOTH_BLUE), so the palette leaves them as drawn and the eye glow gives them its two-step halo (eye-glow.js) */
  const u=Math.max(1,Math.round(TS/16)),SN=v=>Math.round(v*dpr)/dpr/* whole canvas pixels: a part-covered pixel would blend and lose its colour */,OPEN=['.WW.WW.','WWWBWWW','.WWBWW.','..W.W..'],SHUT=['.......','..WBW..','.WWBWW.','..W.W..'];
  const L=[];for(const m of mites){if(m.dead||m.kind!=='moth'||!vis(m.x,m.y)||!SEEN(m.x,m.y,m)||(gard&&!gInMap(m.x,m.y)))continue;L.push(m)}if(!L.length)return;
  const one=()=>{ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='none';ctx.shadowBlur=0;if(sh)ctx.translate(shx,shy);for(const m of L){const G=Math.sin(t*34+m.ph)>0?OPEN:SHUT,px=SN(X(m.x))-3*u,py=SN(Y(m.y)-TS*.3)-2*u;
    ctx.fillStyle='#000';for(let r=0;r<4;r++)for(let c=0;c<7;c++)if(G[r][c]!=='.')for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])ctx.fillRect(px+(c+a)*u,py+(r+b)*u,u,u);
    for(let r=0;r<4;r++)for(let c=0;c<7;c++){const k=G[r][c];if(k==='.')continue;ctx.fillStyle=k==='B'?'#a8d4ff':MOTH_BLUE;ctx.fillRect(px+c*u,py+r*u,u,u)}}ctx.restore()};
  nesKeep(one)}
function nesFlat(c,lich){if(!c||c._nf)return c&&c._nf;const w=c.width,h=c.height,g=c.getContext('2d'),im=g.getImageData(0,0,w,h),D=im.data,L=new Float32Array(w*h).fill(-1);let sr=0,sg=0,sb=0,n=0;const ls=[];
  for(let q=0;q<w*h;q++){if(D[q*4+3]<128)continue;const r=D[q*4],gg=D[q*4+1],b=D[q*4+2];L[q]=Math.max(r,gg,b);sr+=r;sg+=gg;sb+=b;n++;ls.push(L[q])}
  const o=document.createElement('canvas');o.width=w;o.height=h;if(!n){c._nf=o;return o}ls.sort((a,b)=>a-b);const t1=ls[Math.floor(n*.3)],t2=ls[Math.floor(n*.82)],m=Math.max(1,Math.max(sr,sg,sb)/n),base=[sr/n/m,sg/n/m,sb/n/m];
  const T=new Int8Array(w*h).fill(-1);for(let q=0;q<w*h;q++)if(L[q]>=0)T[q]=L[q]<t1?0:L[q]<t2?1:2;
  const T2=T.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const q=x+y*w;if(T[q]<0)continue;const cnt=[0,0,0];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const v=T[q+dx+dy*w];if(v>=0)cnt[v]++}if(cnt[T[q]]<=1){T2[q]=cnt[0]>=cnt[1]&&cnt[0]>=cnt[2]?0:cnt[1]>=cnt[2]?1:2}}
  const og=o.getContext('2d'),oi=og.createImageData(w,h),O=oi.data,V=[45,115,185];for(let q=0;q<w*h;q++){if(T2[q]<0)continue;const x=q%w,y=(q/w)|0,edge=x===0||y===0||x===w-1||y===h-1||T2[q-1]<0||T2[q+1]<0||T2[q-w]<0||T2[q+w]<0;/* an outline round the silhouette, so a pale statue never melts into its ground */const v=edge?14:V[T2[q]];O[q*4]=base[0]*v;O[q*4+1]=base[1]*v;O[q*4+2]=base[2]*v;O[q*4+3]=255;
    if(lich&&!edge){const r=D[q*4],gg=D[q*4+1],b=D[q*4+2],rt=gg/Math.max(1,b);if(rt>.72&&L[q]>40){O[q*4]=46;O[q*4+1]=112;O[q*4+2]=54}}/* a boulder's lichen keeps its own colour: every rosette green (owner, Dec 9: no yellow ones), so they pop off the flat stone (owner, Dec 9) */}og.putImageData(oi,0,0);c._nf=o;return o}
function gDrawStatue(S){const A=gStatueArt(S),u=Math.max(1,Math.round(TS/16)),wx=S.x+S.w/2,wy=S.y+S.h,dx=X(wx)-A.W0/2*u,dy=Y(wy)-A.H0*u;gTarget(S.x,S.x+S.w,wy-A.H0/16,wy,1);gProp(NESA?nesFlat(A.c):A.c,A.W0,A.H0,dx,dy,wx,wy-.05,A.H0/16-S.h,false,1.2)}
function gDrawRock(Rk){const A=gRockArt(Rk),u=Math.max(1,Math.round(TS/16)),wx=Rk.x+Rk.w/2,wc=Rk.y+Rk.d/2,wy=Rk.y+Rk.d,dx=X(wx)-A.W0/2*u,dy=Y(wc)-A.ay*u;{const[s0,s1]=gArtSpan(A,wx);gTarget(s0,s1,wy-A.H0/16,wy,0)}/* stones never go see-through; tested over the art's drawn width, not the footprint: the stone bulges past its solid tiles, and standing behind that bulge must hide you too */gProp(NESA?nesFlat(A.c,1):A.c,A.W0,A.H0,dx,dy,wx,wy-.05,A.hz/16,false,.6,undefined,.5);if(gard&&gard.forest)gMoonDraw(gMoonRim(A.c,{top:1}),dx,dy,u,wx-A.W0/32,wc-A.ay/16,wy-.3)/* the forest's moon from behind: sides and top */}/* stone takes half the flame warmth: full, the big pale faces glare pink */

/* life bars (owner, Dec 9): bright red, never washed out. In the NES look the bar's pixels also go into the keep mask in this exact red, so the palette pass shows them as drawn */
const BAR_RED='#ff1430';function barFill(x,y,w,h,c){c=c||BAR_RED;ctx.fillStyle=c;ctx.fillRect(x,y,w,h);if(NESA&&CMK){const g2=CMK.g;g2.save();g2.setTransform(ctx.getTransform());g2.globalAlpha=1;g2.fillStyle=c;g2.fillRect(x,y,w,h);g2.restore();CMK.any=1}}
