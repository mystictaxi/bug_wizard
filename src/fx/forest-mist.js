// soft mist (the forest's; any map can take it: fmOn): each bank is a patch where slow noise layers, drifting different ways, make the mist
// thicken and thin where it lies (it never slides across as a shape); the thickness is cut into three faint see-through steps, no outline,
// no dither. Poisoned banks (a hollow, a pond, the stream) are a sickly yellow-green. The shape goes into a mask; the palette
// pass (crt-shader.js, mist()) lays each step over whatever its own light step is there, so the art shows through, crisp. Anything drawn
// after a bank in the depth pass (a trunk in front, a bug, the player) wipes the bank's mask where it covers it (msErase), so mist only
// lies behind what stands in front of it. Tilted, the banks lie on the floor's mask instead. The plain looks get flat see-through colour.
const FMIST={sl:[[.02,.3],[.15,.33],[.3,.37],[.46,.41],[.62,.46],[.8,.52],[1,.6]]/* tilted: the layers stacked over the ground: height (tiles), the thickness it takes to show there (so the thick middle of a bank stands taller than its rim) */,wet:3/* a bank this near water (tiles) is poisoned */,poison:0/* poisoned banks drawn green (off for now: all mist light blue) */,every:3/* frames between working out a bank's thickness again */,grain:.13/* fine grain in the thickness, fixed to the ground (one art px), so the steps break up speckled */,
  spread:.75/* half-width of a bank's patch, x its width */,thick:1.2/* poisoned banks: thicker */,lv:[.3,.45,.6]/* thickness for each faint step */,
  layers:[[.55,.9,.25,.6,811],[1.3,-.6,.5,.3,812],[2.6,.3,-.8,.15,813]]/* noise layers: scale (per tile), drift x, y, weight, seed */,
  fall:{calm:[[90,128,235,30],[90,128,235,50],[90,128,235,70]],pz:[[120,140,60,34],[120,140,60,56],[120,140,60,78]]}/* the plain looks: rgba per step */};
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
/* a bank's own patch, worked out once: where its mist may lie at all (inside its oval, on its own ground, able to reach the faintest step
   at the thickest the noise gets), the soft oval's weight and the grain there (both fixed to the ground); banks take turns working theirs out again, a third of them a frame */
let MS_N=0;
function msCache(M){if(M._mc)return M._mc;const hw=Math.round(M.w*FMIST.spread*16),up=Math.round(M.d*16*1.1),dn=10,cw=hw*2+1,ch=up+dn+1;if(cw>2048)return null;
  const n=cw*ch,ok=new Uint8Array(n),env=new Float32Array(n),gn=new Float32Array(n),on=msGround(M),pz=FMIST.poison&&M.pz,th=pz?FMIST.thick:1,gr=FMIST.grain,top=FMIST.layers.reduce((a,l)=>a+l[3],0);
  for(let y=0,i=0;y<ch;y++){const ay=y-up,ey=ay<0?ay/up:ay/dn,wy=M.y+ay/16;for(let x=0;x<cw;x++,i++){const ax=x-hw,ex=ax/hw,e=1-ex*ex-ey*ey;if(e<=0)continue;const wx=M.x+ax/16;
    const ev=Math.min(1,e*1.6)*th,g=(fjHash(Math.floor(wx*16),Math.floor(wy*16))-.5)*2*gr;if(ev*top+g<FMIST.lv[0])continue;if(!gInMap(wx,M.y)||!on(wx,wy))continue;ok[i]=1;env[i]=ev;gn[i]=g}}
  return M._mc={hw,up,cw,ch,ok,env,gn,den:new Float32Array(n),im:new ImageData(cw,ch),f:-1,ix:MS_N++}}
/* its thickness now: slow noise layers drifting different ways (the mist thickens and thins where it lies, it doesn't travel) in the oval, plus the grain */
function msDen(M,C){const{cw,ch,ok,env,gn,den}=C,w=WIND.ph*.5,ga=FMIST.layers,qw=(cw>>1)+2,qh=(ch>>1)+2,Q=C.q||(C.q=new Float32Array(qw*qh));C.f=draw.fn;
  /* the noise is smooth: worked out every other art pixel each way and filled in between (a quarter of the work, the same look) */
  for(let v=0;v<qh;v++){const wy=M.y+(v*2-C.up)/16;for(let u=0;u<qw;u++){const wx=M.x+(u*2-C.hw)/16;let n=0;for(const[sc,vx,vy,wt,sd]of ga)n+=wt*gVN(wx*sc+w*vx,wy*sc*1.6+w*vy,sd);Q[u+v*qw]=n}}
  for(let y=0,i=0;y<ch;y++){const v=y>>1,fy=(y&1)*.5,r0=v*qw,r1=r0+qw;for(let x=0;x<cw;x++,i++){if(!ok[i])continue;const u=x>>1,fx=(x&1)*.5,a=Q[r0+u]+(Q[r0+u+1]-Q[r0+u])*fx,b=Q[r1+u]+(Q[r1+u+1]-Q[r1+u])*fx;den[i]=env[i]*(a+(b-a)*fy)+gn[i]}}}
/* one bank: a patch of thickness (slow noise inside a soft oval) cut into three faint steps, into the mask (top-down), the keep mask (tilted) or straight onto the canvas (plain looks) */
function msBank(G,M){const T=ctx.getTransform(),sk=T.a;if(Math.abs(sk*TS-16)>.01)return;/* one canvas px = one art px, or nothing */
  const tz=LX>-100&&state==='play',TR=NTR*.84;
  if(tz){/* wholly past the torch's reach (its egg's longest way): nothing to draw, nothing to work out */const r=TR*.875*(1+(TLD.on?TLD.of:0))+.2,ddx=Math.max(0,Math.abs(LX-M.x)-M.w*FMIST.spread),ddy=LY<M.y-M.d*1.1?M.y-M.d*1.1-LY:LY>M.y+.7?LY-M.y-.7:0;if(ddx*ddx+ddy*ddy>r*r)return}
  const C=msCache(M);if(!C)return;const{cw,ch,ok,den,im}=C,d=im.data,x0=-C.hw,y0=-C.up,ox=Math.round(sk*X(M.x)+T.e),oy=Math.round(sk*Y(M.y)+T.f);
  const tilt=TILT.k>0,nes=!!RETRO.nes,B=msMask(),D=MM.s||(MM.s=document.createElement('canvas')),dg=MM.sg||(MM.sg=D.getContext('2d'));if(D.width<cw||D.height<ch){D.width=Math.max(D.width,cw);D.height=Math.max(D.height,ch)}
  const pz=FMIST.poison&&M.pz,F=pz?FMIST.fall.pz:FMIST.fall.calm,L=FMIST.lv;let any=0;d.fill(0);
  if(C.f<0||draw.fn!==C.f&&(draw.fn+C.ix)%FMIST.every===0)msDen(M,C);/* the thickness is worked out again every few frames (it drifts slowly), the light every frame */
  const kq=(x,y)=>{if(!tz)return 3;const q=(tdist(M.x+(x0+x)/16-LX,M.y+(y0+y)/16-LY)/TR-.5)*2;return q<.3?3:q<.55?2:q<.75?1:0},KB=C.k||(C.k=new Uint8Array(((cw+1)>>1)*((ch+1)>>1))),kw=(cw+1)>>1;KB.fill(255);
  for(let y=0,i=0;y<ch;y++){
    for(let x=0;x<cw;x++,i++){if(!ok[i])continue;const dn2=den[i];if(dn2<L[0])continue;
      const kb=(x>>1)+(y>>1)*kw;let k=KB[kb];if(k===255)k=KB[kb]=kq(x|1,y|1)/* the light, once for each two by two (it steps a whole art pixel pair at a time) */;if(!k)continue;/* the torch's light in hard steps, the same pool as the floor's (an egg ahead of him while tilted: tdist); gone in the dark */
      const lv=dn2>=L[2]?3:dn2>=L[1]?2:1,p=i*4;any=1;
      if(nes&&tilt){d[p]=Math.min(255,Math.round(dn2*200));d[p+1]=180+k*12;d[p+3]=255}/* tilted: the thickness itself, for the layers (fmSlices) */else if(nes){d[p]=110;d[p+1]=180+k*12/* below the bug eyes' neon green (g>.9) in the keep mask, even blended at a tilted edge */;d[p+2]=(lv+(pz?5:0))*24;d[p+3]=255}else{const c=F[lv-1];d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2];d[p+3]=c[3]*k/3}}}
  if(!any)return;dg.clearRect(0,0,cw,ch);dg.putImageData(im,0,0);const dx0=ox+x0,dy0=oy+y0;
  if(!nes){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(D,0,0,cw,ch,dx0,dy0,cw,ch);ctx.restore();return}
  const put=g=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='lighten'/* banks that overlap: the thicker wins, no seam */;g.drawImage(D,0,0,cw,ch,dx0,dy0,cw,ch);g.restore()};
  if(tilt){const Q=tmMask();put(Q.g);Q.b.push([(dx0-T.e)/sk/TS+X0d(),(dy0-T.f)/sk/TS+Y0d(),(dx0+cw-T.e)/sk/TS+X0d(),(dy0+ch-T.f)/sk/TS+Y0d()]);Q.any=1;return}/* tilted: the thickness goes to its own mask, which the layers stacked over the ground read (fmSlices) */
  put(B.g);B.b.push([dx0,dy0,dx0+cw,dy0+ch]);B.on=1;msHook()}
/* tilted: the banks' thickness in the ground's own frame (the game canvas's size and placing), read by the layers */
const TMI={c:null,g:null,fn:-1,b:[],any:0};
function tmMask(){if(!TMI.c){TMI.c=document.createElement('canvas');TMI.g=TMI.c.getContext('2d')}if(TMI.fn!==draw.fn){TMI.fn=draw.fn;if(TMI.c.width!==cv.width||TMI.c.height!==cv.height){TMI.c.width=cv.width;TMI.c.height=cv.height}else TMI.g.clearRect(0,0,TMI.c.width,TMI.c.height);TMI.b.length=0;TMI.any=0}return TMI}
function X0d(){return -X(0)/TS}function Y0d(){return -Y(0)/TS}
/* tilted: the mist's layers, thin flat sheets stacked a little over the ground wherever a bank lies, each showing where the bank is thick
   enough for its height. Depth tested against everything, so the low parts of trunks, grass, bugs and him stand in the mist, and the eye
   looking through more layers sees it thicker. They mark the keep mask (the palette pass's mist code), the count of layers in its blue.
   SH, uv, hg, slp: the tilted ground's own (tglEnd); X0..Y1 the cells it lays */
function fmSlices(SH,uv,hg,slp,X0,X1,Y0,Y1){if(!TMI.any||TMI.fn!==draw.fn||!NESA)return null;const V=[],S=FMIST.sl,B=TMI.b;
  for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){if(slp(x,y)>=0)continue;const e=hg(x,y);if(e<0)continue;const gy=y-e;if(!B.some(r=>x+1>r[0]&&x<r[2]&&gy+1>r[1]&&gy<r[3]))continue;
    const c=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]].map(([a,b])=>[a,b,uv(a,b-e)]);
    for(const[h,t]of S){const q=c.map(([a,b,u])=>{const p=SH(a,b,e+h);return[p[0],p[1],p[2],u[0],u[1],t]});for(const i of[0,1,2,0,2,3])V.push(...q[i])}}
  return V.length?new Float32Array(V):null}
/* draws them into the keep mask's frame (bound, its depth already laid by the mask pass): first the mist code where any layer shows, then
   one step of blue added for each layer the eye looks through */
function fmSliceDraw(gl,V,Mx,bx,by){const G=TGL;let F=fmSliceDraw.F;if(!F){const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o},p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec3 aP;attribute vec2 aT;attribute float aS;uniform mat4 uM;uniform vec2 uB;varying vec2 vT;varying float vS;void main(){gl_Position=uM*vec4(aP,1.);vec4 b=uM*vec4(aP.xy+uB,aP.z,1.);gl_Position.z=b.z/b.w*gl_Position.w;vT=aT;vS=aS;}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 vT;varying float vS;uniform sampler2D uD;uniform float uA;uniform vec2 uZ;void main(){if(vT.x<0.||vT.y<0.||vT.x>1.||vT.y>1.)discard;vec4 d=texture2D(uD,vT);float h=fract(sin(dot(floor(vT*uZ)+vS*37.,vec2(12.9898,78.233)))*43758.5);vec2 eg=min(vT,1.-vT)*uZ;float ed=clamp(1.-min(eg.x,eg.y)/48.,0.,1.);if(d.a<.5||d.r*255./200.<vS+(h-.5)*.14+ed*.7)discard;/* thinning out toward the edge of the frame the ground comes from, as the ground fades there, never cut off in a line *//* each sheet its own grain at its rim, so the stack never shows as even terraces */gl_FragColor=uA>.5?vec4(0.,0.,24./255.,0.):vec4(110./255.,d.g,0.,1.);}'));
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){fmSliceDraw.F={bad:1};return}const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    F=fmSliceDraw.F={p,t,b:gl.createBuffer(),P:gl.getAttribLocation(p,'aP'),T:gl.getAttribLocation(p,'aT'),S:gl.getAttribLocation(p,'aS'),M:gl.getUniformLocation(p,'uM'),D:gl.getUniformLocation(p,'uD'),A:gl.getUniformLocation(p,'uA'),B:gl.getUniformLocation(p,'uB'),Z:gl.getUniformLocation(p,'uZ')}}
  if(F.bad)return;gl.useProgram(F.p);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,F.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,TMI.c);gl.uniform1i(F.D,6);gl.uniformMatrix4fv(F.M,false,Mx);gl.uniform2f(F.Z,TMI.c.width,TMI.c.height);gl.uniform2f(F.B,bx,by)/* depth pulled toward the camera as far as the cards' (TGL.bias), so a sheet just in front of a tuft is in front of it, as it is to the eye */;
  gl.bindBuffer(gl.ARRAY_BUFFER,F.b);gl.bufferData(gl.ARRAY_BUFFER,V,gl.STREAM_DRAW);const st=24;for(const[a,n,o]of[[F.P,3,0],[F.T,2,12],[F.S,1,20]])if(a>=0){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,st,o)}
  const n=V.length/6;gl.depthMask(false);gl.uniform1f(F.A,0);gl.drawArrays(gl.TRIANGLES,0,n);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.colorMask(false,false,true,false);gl.uniform1f(F.A,1);gl.drawArrays(gl.TRIANGLES,0,n);
  gl.colorMask(true,true,true,true);gl.disable(gl.BLEND);gl.depthMask(true);
  /* hand the tilt's own drawing back as it was */gl.useProgram(G.pr);gl.bindBuffer(gl.ARRAY_BUFFER,G.buf);if(F.S>=0&&F.S!==G.L.P&&F.S!==G.L.T&&F.S!==G.L.D)gl.disableVertexAttribArray(F.S);gl.vertexAttribPointer(G.L.P,3,gl.FLOAT,false,st,0);gl.vertexAttribPointer(G.L.T,2,gl.FLOAT,false,st,12);if(G.L.D>=0)gl.vertexAttribPointer(G.L.D,1,gl.FLOAT,false,st,20)}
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
