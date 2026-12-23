// ---------- The head's toxic burp ----------
// A few tiles off, now and then the head clamps its jaw, rears and shudders with a wet gurgle, poison bubbling at its lips (the tell),
// then belches a cloud of toxic mist that lands where you stood. The cloud lies over the water a few seconds, drifting slowly and thinning,
// and stings while you stand in it: step out of it. Flat toxic greens, two tones, on the art grid; thinned by an ordered dither locked to the
// world (no smooth fade), solid pixels with the floor showing between them; the forest poison mist's own chartreuse, so it reads as poison over
// the abbey's green scum. Seen in the walls' light and your torch, gone in the dark.
const SK_BURP={cd:12/* s between burps, at least */,min:3,max:10/* only when you are this far off (tiles): not right under its jaw */,tell:1,fly:.45,
  life:6,fade:2/* s it lies, the last of them thinning */,R:1.5/* how far round where you stood the cloud spreads */,n:7/* puffs a cloud */,dmg:.5,tick:1/* s between stings */,grace:.35,drift:.22};
let skGas=[];/* puffs {x,y,x0,y0,x1,y1,r,t,T,hd,ph,c} */
const SKG_COL=[['#648208','#80bd5e'],['#648208','#648208'],['#648208','#648208']]/* lit, dim, dark: body and lit top. The body is the forest's poison-mist colour (the palette pass gives it the mist's own chartreuse), the top a light palette green */,SKG_B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
/* how thick a puff is now (0..1) and how big (its radius, tiles) */
function skGasA(g){if(g.t<0)return 0;const a=Math.min(1,g.t/SK_BURP.fly),f=Math.min(1,Math.max(0,(g.T-g.t)/SK_BURP.fade));return Math.min(a*1.6,1)*f}
function skGasR(g){if(g.t<0)return 0;const f=Math.min(1,g.t/SK_BURP.fly);return g.r*(.35+.65*(1-(1-f)*(1-f)))*(1+Math.min(1,g.t/g.T)*.25)/* spreading as it lies */}
function skGasIn(x,y){for(const g of skGas){if(g.t<SK_BURP.fly*.6||skGasA(g)<.35)continue;const r=skGasR(g)*.8;if(Math.hypot(x-g.x,(y-g.y)/.8)<r)return true}return false}
function skullBurp(e){const[mx,my]=skullMouth(e),L=Math.hypot(P.x-mx,P.y-my)||1,ux=(P.x-mx)/L,uy=(P.y-my)/L;let cx=mx,cy=my;
  for(let s=0;s<=L;s+=.25){const x=mx+ux*s,y=my+uy*s;if(isSolid(Math.floor(x),Math.floor(y)))break;cx=x;cy=y}/* where you stood, or the wall in the way */
  const c={};for(let q=0;q<SK_BURP.n;q++){const a=q/SK_BURP.n*6.283+rnd(-.3,.3),rr=q?rnd(.6,SK_BURP.R):0;let x1=cx+Math.cos(a)*rr,y1=cy+Math.sin(a)*rr*.75;
    for(let k=0;k<8&&isSolid(Math.floor(x1),Math.floor(y1));k++){x1=cx+(x1-cx)*.7;y1=cy+(y1-cy)*.7}
    skGas.push({x:mx,y:my,x0:mx,y0:my,x1,y1,r:rnd(1,1.3),t:-q*.03,T:SK_BURP.life+rnd(-.5,.5),hd:Math.atan2(uy,ux)+rnd(-1,1),ph:rnd(0,9),c})}
  sfx('hburp');shake=Math.max(shake,.3);for(let q=0;q<8;q++)parts.push({x:mx+rnd(-.6,.6),y:my-.5,vx:ux*rnd(2,4)+rnd(-1,1),vy:uy*rnd(2,4)-rnd(.5,1.5),life:rnd(.3,.6),c:q&1?SKG_COL[0][1]:SKG_COL[0][0],s:rnd(.06,.1)})}
/* the tell's bubbles: poison welling up at its lips, rising and popping */
function skullBurpTell(e,dt){e.rear=Math.min(1,(e.rear||0)+dt*2);e.lean=Math.sin(e.k*48)*.035;if(Math.random()<dt*16){const[mx,my]=skullMouth(e);parts.push({x:mx+rnd(-1,1),y:my-.3,vx:rnd(-.3,.3),vy:-rnd(.6,1.4),life:rnd(.25,.5),c:Math.random()<.5?SKG_COL[0][1]:SKG_COL[0][0],s:rnd(.06,.1)})}}
function skGasTick(dt){if(!skGas.length){P.gasT=null;return}
  for(const g of skGas){g.t+=dt;if(g.t<0)continue;if(g.t<SK_BURP.fly){const f=g.t/SK_BURP.fly,ez=1-(1-f)*(1-f);g.x=g.x0+(g.x1-g.x0)*ez;g.y=g.y0+(g.y1-g.y0)*ez;continue}if(g.zone)continue/* a painted map's poison mist lies still */;
    g.hd+=(Math.random()-.5)*dt*1.2;const sp=SK_BURP.drift*dt,x=g.x+Math.cos(g.hd)*sp,y=g.y+Math.sin(g.hd)*sp*.7;if(!isSolid(Math.floor(x),Math.floor(y))){g.x=x;g.y=y}else g.hd+=Math.PI*(.6+Math.random()*.8)}
  skGas=skGas.filter(g=>g.t<g.T);
  /* the sting: a moment after you step in, then every SK_BURP.tick while you stay */
  if(state==='play'&&!P.fly&&!P.eaten&&!P.tongued&&!pmVeil()&&skGasIn(P.x,P.y)){/* the veil ring takes him through poison mist */if(P.gasT==null)P.gasT=SK_BURP.tick-SK_BURP.grace;P.gasT+=dt;if(P.gasT>=SK_BURP.tick){P.gasT-=SK_BURP.tick;hurtPlayer(SK_BURP.dmg,0)}}else P.gasT=null}
/* one cloud a burp, drawn whole (so its puffs merge) at the depth of its middle: you are inside it from its middle north */
function skGasQueue(vis){const cs=new Map();for(const g of skGas)if(g.t>=0){if(!cs.has(g.c))cs.set(g.c,[]);cs.get(g.c).push(g)}
  for(const L of cs.values()){let sx=0,sy=0;for(const g of L){sx+=g.x;sy+=g.y}const cx=sx/L.length,cy=sy/L.length;if(!vis(cx,cy))continue;draw.dq.push([depthRow(cx,cy)+.1,()=>skGasDraw(L,cx,cy),cx,cy])}}
const top0=(ny,q)=>ny<-.15&&q<.3;
/* the palette look draws the cloud into the keep mask only (the card then mists what is under it, as for the forest's banks); the plain look draws it */
function skGasPut(im,a,b,c,d,x,y,w,h){if(NESA&&CMK){const sv=ctx;ctx=CMK.g;ctx.save();ctx.setTransform(sv.getTransform());ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;try{ctx.drawImage(im,a,b,c,d,x,y,w,h)}finally{ctx.restore();ctx=sv}CMK.any=1;return}ctx.drawImage(im,a,b,c,d,x,y,w,h)}
function skGasDraw(L,cx,cy){const u=Math.max(1,Math.round(TS/16)),Z=NESA?1.15:.55/* it hangs in the air (Gage, Dec 22): well off the ground in the palette look */;
  /* its light: the walls' and your torch's, in three hard steps; none at all and it can't be seen */
  const wl=wallLight(cx,cy,.5)[0],dT=Math.hypot(LX-cx,LY-cy),tc=typeof sightClr!=='function'||sightClr(P.x,P.y,cx,cy)?Math.max(0,1-dT/8):0,lv=UNLIT?1:Math.max(wl,tc),st=lv>.45?0:lv>.2?1:lv>.06?2:-1;if(st<0)return;const[C0,C1]=SKG_COL[st];const Zc=L[0].zone?L[0].c:null/* a painted map's standing mist: drawn into its own canvas a few times a second, not every frame */;
  if(Zc&&Zc.cv&&Zc.st===st&&t-Zc.t<.3&&t>=Zc.t){const sv=ctx.globalAlpha;ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;skGasPut(Zc.cv,0,0,Zc.w,Zc.h,X(0)+Zc.i0*u,Y(0)+Zc.j0*u,Zc.w*u,Zc.h*u);ctx.restore();ctx.globalAlpha=sv;return}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const B=L.map(g=>{const r=skGasR(g),a=skGasA(g);x0=Math.min(x0,g.x-r);x1=Math.max(x1,g.x+r);y0=Math.min(y0,g.y-Z-.7-r*.8);y1=Math.max(y1,g.y-Z+r*.8);const z=Z+(g.ph%1)*(NESA?1.3:.7)/* some ride higher: a heap of puffs, not a puddle */;return[g.x,g.y-z,r,a,g.ph]});
  const i0=Math.floor(x0*16)-1,j0=Math.floor(y0*16)-1,w=Math.ceil(x1*16)+1-i0,h=Math.ceil(y1*16)+1-j0;if(w<1||h<1||w>400||h>400)return;
  const D=Zc?Zc.cv||(Zc.cv=document.createElement('canvas')):skGasDraw.c||(skGasDraw.c=document.createElement('canvas'));if(Zc)Object.assign(Zc,{st,t,i0,j0,w,h});if(D.width<w||D.height<h){D.width=Math.max(D.width,w);D.height=Math.max(D.height,h)}const dx=Zc?D.getContext('2d'):skGasDraw.x||(skGasDraw.x=D.getContext('2d'));
  const im=dx.createImageData(w,h),d=im.data,hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)],K0=hx(C0),K1=hx(C1);
  const MK=NESA&&CMK;/* the palette look: the mist's own marks (a pixel's step, see-through, chunky two art pixels, no dither), the card tints it acid yellow */for(let j=0;j<h;j++){const wy=MK?(((j0+j)&~1)+1)/16:(j0+j+.5)/16;for(let i=0;i<w;i++){const wx=MK?(((i0+i)&~1)+1)/16:(i0+i+.5)/16;let v=0,top=0,fy=-1e9;
      for(const[gx,gy,r,a,ph]of B){if(a<=0)continue;const ny=(wy-gy)/(r*.8),nx=(wx-gx)/r,th=Math.atan2(ny,nx),rr=1+.16*Math.sin(5*th+ph)+.09*Math.sin(3*th-ph*2+t*.6)/* a lumpy, rolling rim */,q=1-Math.hypot(nx,ny)/rr;if(q<=0)continue;const s=Math.min(top0(ny,q)?.9:.62,q*3*a)/* opaque palette pixels, dithered: never more than about half of the body, so you see him in it */;
        if((MK?s>.1:s>(SKG_B[((i0+i)&3)+((j0+j)&3)*4]+.5)/16)&&gy>=fy){fy=gy;v=s;top=top0(ny,q)?1:0}/* the puff in front shows: each puff's lit top rim over the ones behind it */}
      if(!v)continue;const p=(i+j*w)*4;if(MK){d[p]=117;d[p+1]=180+(3-st)*12;d[p+2]=(top?4:v>.5?3:v>.3?2:1)*24;d[p+3]=255;continue}const K=top?K1:K0;d[p]=K[0];d[p+1]=K[1];d[p+2]=K[2];d[p+3]=255}}
  dx.clearRect(0,0,D.width,D.height);dx.putImageData(im,0,0);
  const sv=ctx.globalAlpha;ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1/* see-through by its dither alone: blended greens went to the wrong palette steps */;const gx0=X(0),gy0=Y(0);skGasPut(D,0,0,w,h,gx0+i0*u,gy0+j0*u,w*u,h*u);ctx.restore();ctx.globalAlpha=sv}
