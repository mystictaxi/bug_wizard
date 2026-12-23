// soft mist (the forest's; any map can take it: fmOn): each bank is a patch where slow noise layers, drifting different ways, make the mist
// thicken and thin where it lies (it never slides across as a shape); the thickness is cut into three faint see-through steps, no outline,
// no dither. Poisoned banks (a hollow, a pond, the stream) are a sickly yellow-green. The shape goes into a mask; the palette
// pass (crt-shader.js, mist()) lays each step over whatever its own light step is there, so the art shows through, crisp. Anything drawn
// after a bank in the depth pass (a trunk in front, a bug, the player) wipes the bank's mask where it covers it (msErase), so mist only
// lies behind what stands in front of it. Tilted, the banks lie on the floor's mask instead. The plain looks get flat see-through colour.
const FMIST={px:8/* tilted: the mist is worked out in blocks this many to a tile (8: two art px), chunky like the art, never smooth (Gage) */,edge:.8/* near a wall the mist thins away (fmEdge) */,edgeR:2.5,lag:5,sl:[[.02,.3],[.09,.33],[.17,.37],[.26,.41],[.35,.46],[.45,.52],[.56,.6]]/* tilted: the layers stacked over the ground: height (tiles), the thickness it takes to show there (so the thick middle of a bank stands taller than its rim) */,wet:3/* a bank this near water (tiles) is poisoned */,poison:0/* poisoned banks drawn green (off for now: all mist light blue) */,every:3/* frames between working out a bank's thickness again */,grain:.13/* fine grain in the thickness, fixed to the ground (one art px), so the steps break up speckled */,
  spread:1.05/* half-width of a bank's patch, x its width */,deep:.75/* how far north it reaches, x its depth */,many:1.7/* banks for each slot of the wood's grid (more than one: some slots get two) */,long:.6/* the noise drawn out east-west: long low banks */,thick:1.2/* poisoned banks: thicker */,lv:[.3,.45,.6]/* thickness for each faint step */,
  layers:[[.55,.9,.25,.6,811],[1.3,-.6,.5,.3,812],[2.6,.3,-.8,.15,813]]/* noise layers: scale (per tile), drift x, y, weight, seed */,
  fall:{calm:[[90,128,235,30],[90,128,235,50],[90,128,235,70]],pz:[[120,140,60,34],[120,140,60,56],[120,140,60,78]]}/* the plain looks: rgba per step */};
function fmOn(G){return NESA&&G.forest&&!G.crag&&!G.road}
/* the forest's banks: spread evenly over the whole wood (a 6-wide grid of slots), deeper and wider in its hollows; their own random
   stream, so turning them on or off never moves anything else in the wood. Then the poisoned ones are marked (gMistPoison) */
function msForest(G){const MI=G.pm&&G.pm.mist||{};if(MI.on===0){G.mist=G.mist||[];return}/* a painted map's own setting (the editor's Map settings): mist off, or thicker or thinner */const AM=MI.amt==null?1:MI.amt;const[rx,ry,rw,rh]=G.rect,MR=Math.round(6*G.fs),mq=Math.round(6*MR*FMIST.many*Math.min(1.4,AM)),mr=gRng(G.trees.slice(0,6).reduce((a,T)=>a*31+T.x*7+T.y,4111)>>>0);G.mist=G.mist||[];
  for(let q=0,tr=0;q<mq&&tr<mq*20;tr++){const fs=tr%(6*MR),x=rx+((fs%6)+mr())*rw/6,y=ry+3+((fs/6|0)+mr())*(rh-5)/MR,mk=Math.floor(x)+Math.floor(y)*W;if(solid[mk]||lvl[mk]||stair[mk]||G.mclr&&G.mclr[mk])continue;
    const bk=gHgt(x,y)<-.45&&mr()<.6,w=bk?6+mr()*3.5:3.5+mr()*4;if(x-w*FMIST.spread<rx+4||x+w*FMIST.spread>rx+rw-4)continue;/* kept clear of the wood's edge, or it's cut off in a straight line there */G.mist.push({x,y,pz:bk?1:0,w,d:bk?2.6+mr()*1.6:1.6+mr()*1.8,ph:mr()*9,a:(bk?1.25+mr()*.5:.5+mr()*.45)*Math.max(.4,Math.min(1.6,AM)),sd:mr()<.5?1:-1});q++}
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
function msCache(M){if(M._mc)return M._mc;const hw=Math.round(M.w*FMIST.spread*16),up=Math.round(M.d*16*FMIST.deep),dn=10,cw=hw*2+1,ch=up+dn+1;if(cw>2048)return null;
  const n=cw*ch,ok=new Uint8Array(n),env=new Float32Array(n),gn=new Float32Array(n),on=msGround(M),pz=FMIST.poison&&M.pz,th=pz?FMIST.thick:1,gr=FMIST.grain,top=FMIST.layers.reduce((a,l)=>a+l[3],0);
  for(let y=0,i=0;y<ch;y++){const ay=y-up,ey=ay<0?ay/up:ay/dn,wy=M.y+ay/16;for(let x=0;x<cw;x++,i++){const ax=x-hw,ex=ax/hw,e=1-ex*ex-ey*ey;if(e<=0)continue;const wx=M.x+ax/16;
    const ev=Math.min(1,e*1.6)*th,g=(fjHash(Math.floor(wx*16),Math.floor(wy*16))-.5)*2*gr;if(ev*top+g<FMIST.lv[0])continue;if(!gInMap(wx,M.y)||!on(wx,wy))continue;ok[i]=1;env[i]=ev;gn[i]=g}}
  return M._mc={hw,up,cw,ch,ok,env,gn,den:new Float32Array(n),im:new ImageData(cw,ch),f:-1,ix:MS_N++}}
/* its thickness now: slow noise layers drifting different ways (the mist thickens and thins where it lies, it doesn't travel) in the oval, plus the grain */
function msDen(M,C){const{cw,ch,ok,env,gn,den}=C,w=Math.floor(WIND.ph*.5*3)/3,ga=FMIST.layers,qw=(cw>>1)+2,qh=(ch>>1)+2,Q=C.q||(C.q=new Float32Array(qw*qh));C.f=draw.fn;
  /* the noise is smooth: worked out every other art pixel each way and filled in between (a quarter of the work, the same look) */
  for(let v=0;v<qh;v++){const wy=M.y+(v*2-C.up)/16;for(let u=0;u<qw;u++){const wx=M.x+(u*2-C.hw)/16;let n=0;for(const[sc,vx,vy,wt,sd]of ga)n+=wt*gVN(wx*sc*FMIST.long+w*vx,wy*sc*1.6+w*vy,sd);Q[u+v*qw]=n}}
  for(let y=0,i=0;y<ch;y++){const v=y>>1,fy=(y&1)*.5,r0=v*qw,r1=r0+qw;for(let x=0;x<cw;x++,i++){if(!ok[i])continue;const u=x>>1,fx=(x&1)*.5,a=Q[r0+u]+(Q[r0+u+1]-Q[r0+u])*fx,b=Q[r1+u]+(Q[r1+u+1]-Q[r1+u])*fx;den[i]=env[i]*(a+(b-a)*fy)+gn[i]}}}
/* one bank: a patch of thickness (slow noise inside a soft oval) cut into three faint steps, into the mask (top-down), the keep mask (tilted) or straight onto the canvas (plain looks) */
function msBank(G,M){if(TILT.k>0&&RETRO.nes&&fmGL())return;/* tilted, the graphics card works the mist out itself (fmTiltDraw) */const T=ctx.getTransform(),sk=T.a;if(Math.abs(sk*TS-16)>.01)return;/* one canvas px = one art px, or nothing */
  const tz=LX>-100&&state==='play',TR=NTR*.84;
  if(tz){/* wholly past the torch's reach (its egg's longest way): nothing to draw, nothing to work out */const r=TR*.875*(1+(TLD.on?TLD.of:0))+.2,ddx=Math.max(0,Math.abs(LX-M.x)-M.w*FMIST.spread),ddy=LY<M.y-M.d*FMIST.deep?M.y-M.d*FMIST.deep-LY:LY>M.y+.7?LY-M.y-.7:0;if(ddx*ddx+ddy*ddy>r*r)return}
  const C=msCache(M);if(!C)return;const{cw,ch,ok,den,im}=C,d=im.data,x0=-C.hw,y0=-C.up,ox=Math.round(sk*X(M.x)+T.e),oy=Math.round(sk*Y(M.y)+T.f);
  const tilt=TILT.k>0,nes=!!RETRO.nes,B=msMask(),D=MM.s||(MM.s=document.createElement('canvas')),dg=MM.sg||(MM.sg=D.getContext('2d'));if(D.width<cw||D.height<ch){D.width=Math.max(D.width,cw);D.height=Math.max(D.height,ch)}
  const pz=FMIST.poison&&M.pz,F=pz?FMIST.fall.pz:FMIST.fall.calm,L=FMIST.lv;let any=0;d.fill(0);
  if(C.f<0||draw.fn!==C.f&&(draw.fn+C.ix)%FMIST.every===0)msDen(M,C);/* the thickness is worked out again every few frames (it drifts slowly), the light every frame */
  const kq=(x,y)=>{if(!tz)return 3;const q=(tdist(M.x+(x0+x)/16-LX,M.y+(y0+y)/16-LY)/TR-.5)*2;return q<.3?3:q<.55?2:q<.75?1:0},KB=C.k||(C.k=new Uint8Array(((cw+1)>>1)*((ch+1)>>1))),kw=(cw+1)>>1;KB.fill(255);
  for(let y=0,i=0;y<ch;y++){
    for(let x=0;x<cw;x++,i++){if(!ok[i])continue;const dn2=den[i];if(dn2<L[0])continue;
      const kb=(x>>1)+(y>>1)*kw;let k=KB[kb];if(k===255)k=KB[kb]=kq(x|1,y|1)/* the light, once for each two by two (it steps a whole art pixel pair at a time) */;if(!k)continue;/* the torch's light in hard steps, the same pool as the floor's (an egg ahead of him while tilted: tdist); gone in the dark */
      const lv=dn2>=L[2]?3:dn2>=L[1]?2:1,p=i*4;any=1;
      if(nes){d[p]=110;d[p+1]=180+k*12/* below the bug eyes' neon green (g>.9) in the keep mask, even blended at a tilted edge */;d[p+2]=(lv+(pz?5:0))*24;d[p+3]=255}else{const c=F[lv-1];d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2];d[p+3]=c[3]*k/3}}}
  if(!any)return;dg.clearRect(0,0,cw,ch);dg.putImageData(im,0,0);const dx0=ox+x0,dy0=oy+y0;
  if(!nes){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(D,0,0,cw,ch,dx0,dy0,cw,ch);ctx.restore();return}
  const put=g=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='lighten'/* banks that overlap: the thicker wins, no seam */;g.drawImage(D,0,0,cw,ch,dx0,dy0,cw,ch);g.restore()};
  put(B.g);B.b.push([dx0,dy0,dx0+cw,dy0+ch]);B.on=1;msHook()}
/* tilted, on the graphics card: every bank's layers are laid once for the map as thin flat sheets over its own ground (the cells it may lie
   on, at their height), and the card works out the mist itself for each pixel of each sheet: the bank's soft oval, the same three slow
   noise layers drifting, the grain, the torch's light in hard steps. A sheet shows where the bank is thick enough for its height (the thick
   middle stands taller than the rim). Depth tested against everything (pulled toward the camera as the cards are), so the low parts of
   trunks, grass, bugs and him stand in it, and the eye looking through more sheets sees it thicker: the sheets mark the keep mask with the
   mist code, the count of sheets in its blue. Nothing is worked out on the main thread per frame but which banks are in the torch's reach */
function fmGL(){return typeof TGL!=='undefined'&&TGL.gl&&!TGL.bad&&TGL.on}
function fmTiltOn(){return typeof gard!=='undefined'&&gard&&fmOn(gard)&&FOREST_MIST&&gard.mist&&gard.mist.length&&RETRO.nes}
function fmGeo(G){const key=G.mist.length+'|'+JSON.stringify(FMIST.sl)+'|'+W+'|'+FMIST.edge+'|'+FMIST.edgeR;if(G._fmg&&G._fmg.key===key)return G._fmg;const out=[],rng=[],S=FMIST.sl,L=LDG;
  for(const M of G.mist){if(M.dr)continue;const hw=M.w*FMIST.spread,up=M.d*FMIST.deep,dn=10/16,on=msGround(M),fk=Math.floor(M.x)+Math.floor(M.y)*W,e=L?L.E[fk]:0,s0=out.length/10;
    for(let gy=Math.floor(M.y-up);gy<=Math.floor(M.y+dn);gy++)for(let cx=Math.floor(M.x-hw);cx<=Math.floor(M.x+hw);cx++){
      const nx=Math.max(cx,Math.min(cx+1,M.x)),ny=Math.max(gy,Math.min(gy+1,M.y)),ex=(nx-M.x)/hw,ay=ny-M.y,ey=ay<0?ay/up:ay/dn;if(1-ex*ex-ey*ey<=0)continue;/* wholly outside the oval */
      if(!on(cx+.5,gy+.5)||!gInMap(cx+.5,M.y))continue;
      const ef=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>fmEdge(cx+a,gy+b,on));
      for(const[h,t]of S){const c=[[0,0],[1,0],[1,1],[0,1]].map(([a,b],i)=>[cx+a,gy+b+e,e+h,cx+a,gy+b,t+ef[i],M.x,M.y,hw,up]);for(const q of[0,1,2,0,2,3])out.push(...c[q])}}
    const n=out.length/10-s0;if(n)rng.push([s0,n,{x:M.x,y:M.y,w:M.w,d:M.d}])/* where it was laid: the reach test goes by that */}
  return G._fmg={key,V:new Float32Array(out),rng,up:0}}
function fmProg(gl){let F=fmProg.F;if(F)return F;const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o));return o},p=gl.createProgram(),f=n=>(+n).toFixed(4);
  const lay=FMIST.layers.map(([sc,vx,vy,wt,sd])=>`n+=${f(wt)}*vn(vec2(vG.x*${f(sc*FMIST.long)}+uW*${f(vx)},vG.y*${f(sc*1.6)}+uW*${f(vy)}),${f(sd)});`).join('');
  gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec3 aP;attribute vec2 aG;attribute float aS;attribute vec4 aB;uniform mat4 uM;uniform vec2 uBi;uniform vec3 uH;uniform vec4 uF;uniform vec3 uFg;varying vec2 vG;varying float vS;varying vec4 vB;varying float vF;void main(){vec3 s=vec3(aP.x+uH.x*aP.z,aP.y+uH.y*aP.z,uH.z*aP.z);float fw=(s.x-uF.x)*uF.w-(s.y-uF.y)*uF.z;vF=clamp((fw-uFg.x)/uFg.y,0.,1.)*uFg.z;/* far ahead it fades to black, as the ground does */gl_Position=uM*vec4(s,1.);vec4 b=uM*vec4(s.xy+uBi,s.z,1.);gl_Position.z=b.z/b.w*gl_Position.w;vG=aG;vS=aS;vB=aB;}'));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 vG;varying float vS;varying vec4 vB;varying float vF;uniform float uA,uW,uGr;uniform vec4 uL;uniform vec4 uT;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p,float s){p+=vec2(s*1.713,s*.771);vec2 i=floor(p),f=p-i,u=f*f*(3.-2.*f);float a=h21(i),b=h21(i+vec2(1.,0.)),c=h21(i+vec2(0.,1.)),d=h21(i+vec2(1.,1.));return a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y;}
void main(){vec2 px=floor(vG*${f(FMIST.px)})+.5,w=px/${f(FMIST.px)};float ex=(w.x-vB.x)/vB.z,ay=w.y-vB.y,ey=ay<0.?ay/vB.w:ay/.625,e=1.-ex*ex-ey*ey;if(e<=0.)discard;
float k=3.;if(uL.w>.5){float dx=w.x-uL.x,dy=w.y-uL.y,o=uT.z,fw=dx*uT.x+dy*uT.y,l=(dx*uT.y-dy*uT.x)*uT.w,td=(-o*fw+sqrt(o*o*fw*fw+(1.-o*o)*(fw*fw+l*l)))/(1.-o*o),q=(td/uL.z-.5)*2.;k=q<.3?3.:q<.55?2.:q<.75?1.:0.;}k=min(k,vF>.66?0.:vF>.33?1.:vF>.05?2.:3.);/* the torch's own pool (its egg ahead of him), in hard steps, and far ahead it fades out as the ground does */if(k<.5)discard;
float n=0.;${lay}float d=min(1.,e*1.6)*n+(h21(px+vec2(3.7,9.1))-.5)*2.*uGr;if(d<vS+(h21(px+vS*37.)-.5)*.14)discard;
gl_FragColor=uA>.5?vec4(0.,0.,24./255.,0.):vec4(110./255.,(180.+12.*k)/255.,0.,1.);}`));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.log(gl.getProgramInfoLog(p));return fmProg.F={bad:1}}
  const U=n=>gl.getUniformLocation(p,n),A=n=>gl.getAttribLocation(p,n);return fmProg.F={p,b:gl.createBuffer(),P:A('aP'),G:A('aG'),S:A('aS'),B:A('aB'),M:U('uM'),Bi:U('uBi'),H:U('uH'),A:U('uA'),W:U('uW'),Gr:U('uGr'),L:U('uL'),T:U('uT'),F:U('uF'),Fg:U('uFg'),geo:null}}
/* into the keep mask's frame (bound, its depth already laid by the mask pass); bx, by: the cards' pull toward the camera; UX..UZ the camera's up (heights lean along it) */
/* where the mist's light stands: the torch, steadied. The torch shakes a little every frame and jumps a tile and a half when he turns; the ground only
   steps a shade darker at its light's edges, but mist past its last step is gone, so a shaking edge made banks blink on and off. It glides after the torch
   instead (FMIST.lag: how quickly, per second); a jump (a new map, a respawn) snaps */
function fmLight(on){const F=fmLight;if(!on){F.p=null;return[LX,LY]}if(!Number.isFinite(LX)||!Number.isFinite(LY))return F.p||[P.x,P.y]/* a torch with no place this frame: keep the last (a NaN kept in the glide would have put every bank out for good) */;const t=performance.now()/1000,dt=F.p?t-F.t:0;F.t=t;if(!F.p||!(dt<=.5)||!(Math.hypot(LX-F.p[0],LY-F.p[1])<=6))return F.p=[LX,LY];const a=1-Math.exp(-FMIST.lag*Math.max(0,dt));F.p[0]+=(LX-F.p[0])*a;F.p[1]+=(LY-F.p[1])*a;return F.p}
function fmTiltDraw(gl,Mx,bx,by,UX,UY,UZ){const G=TGL,F=fmProg(gl);if(F.bad)return;const geo=fmGeo(gard);if(!geo.rng.length)return;
  const tz=LX>-100&&state==='play',L=fmLight(tz),TR=NTR/* the same torch reach as the ground's light (the tilted view's widened one), so mist darkens where the grass does; the far haze ends it like the ground */,rr=TR*.875*(1+(TLD.on?TLD.of:0))+.2,runs=[];
  for(const[s0,n,M]of geo.rng){if(tz){const ddx=Math.max(0,Math.abs(L[0]-M.x)-M.w*FMIST.spread),ddy=L[1]<M.y-M.d*FMIST.deep?M.y-M.d*FMIST.deep-L[1]:L[1]>M.y+.7?L[1]-M.y-.7:0;if(ddx*ddx+ddy*ddy>rr*rr)continue}/* past the torch's reach: not drawn */
    const r=runs[runs.length-1];if(r&&r[0]+r[1]===s0)r[1]+=n;else runs.push([s0,n])}
  if(!runs.length)return;gl.useProgram(F.p);gl.bindBuffer(gl.ARRAY_BUFFER,F.b);if(F.geo!==geo){gl.bufferData(gl.ARRAY_BUFFER,geo.V,gl.STATIC_DRAW);F.geo=geo}
  const st=40;for(const[a,n,o]of[[F.P,3,0],[F.G,2,12],[F.S,1,20],[F.B,4,24]])if(a>=0){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,st,o)}
  gl.uniformMatrix4fv(F.M,false,Mx);gl.uniform2f(F.Bi,bx,by);gl.uniform3f(F.H,UX,UY,UZ);gl.uniform1f(F.W,Math.floor(WIND.ph*.5*3)/3/* the drift moves in steps, like the banks in the flat view, never smooth */);gl.uniform1f(F.Gr,FMIST.grain);gl.uniform4f(F.L,L[0],L[1],TR,tz?1:0);
  gl.uniform4f(F.T,TLD.on?TLD.fx:0,TLD.on?TLD.fy:-1,TLD.on?TLD.of:0,TLD.on?TLD.sl:1);{const f=gl.getUniform(G.pr,G.U.F),g=gl.getUniform(G.pr,G.U.G);gl.uniform4f(F.F,f[0],f[1],f[2],f[3]);gl.uniform3f(F.Fg,g[0],g[1],g[2])}/* the ground's own far fade */
  gl.depthMask(false);gl.uniform1f(F.A,0);for(const[s0,n]of runs)gl.drawArrays(gl.TRIANGLES,s0,n);
  const bs=[gl.BLEND_SRC_RGB,gl.BLEND_DST_RGB,gl.BLEND_SRC_ALPHA,gl.BLEND_DST_ALPHA].map(q=>gl.getParameter(q))/* put back as it was after */;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.colorMask(false,false,true,false);gl.uniform1f(F.A,1);for(const[s0,n]of runs)gl.drawArrays(gl.TRIANGLES,s0,n);
  gl.colorMask(true,true,true,true);gl.blendFuncSeparate(bs[0],bs[1],bs[2],bs[3]);gl.disable(gl.BLEND);gl.depthMask(true);
  /* hand the tilt's own drawing back as it was */for(const a of[F.B,F.S,F.G,F.P])if(a>=0&&a!==G.L.P&&a!==G.L.T&&a!==G.L.D)gl.disableVertexAttribArray(a);
  gl.useProgram(G.pr);gl.bindBuffer(gl.ARRAY_BUFFER,G.buf);gl.enableVertexAttribArray(G.L.P);gl.vertexAttribPointer(G.L.P,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(G.L.T);gl.vertexAttribPointer(G.L.T,2,gl.FLOAT,false,24,12);if(G.L.D>=0){gl.enableVertexAttribArray(G.L.D);gl.vertexAttribPointer(G.L.D,1,gl.FLOAT,false,24,20)}}
/* where a bank's mist may lie: only the ground it stands on, at its own height; never a rock face, a wall or the wood's edge (tilted, those
   stand up as walls and the mist would climb them, cut wherever they are cut) and never a terrace above or a drop below it */
/* how much thicker the mist must be to show at a sheet's corner (vx, vy) near ground it stays off (walls, rock faces): it thins away over FMIST.edgeR tiles, never a hard cut along the cells */
function fmEdge(vx,vy,on){const R=FMIST.edgeR;let d=R;for(let j=Math.floor(vy-R);j<Math.ceil(vy+R);j++)for(let i=Math.floor(vx-R);i<Math.ceil(vx+R);i++){const ax=Math.max(i-vx,0,vx-i-1),ay=Math.max(j-vy,0,vy-j-1),q=Math.hypot(ax,ay);if(q<d&&!(on(i+.5,j+.5)&&gInMap(i+.5,j+.5)))d=q}return FMIST.edge*(1-d/R)**1.5}
function msGround(M){const L=LDG,fk=Math.floor(M.x)+Math.floor(M.y)*W,eb=L?L.E[fk]:0,c=new Map();
  return(x,y)=>{const i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=W||j>=H)return 0;const k=i+j*W;let v=c.get(k);
    if(v===undefined){const s=solid[k];const fl=gard&&gard.rimL&&gard.rimL.fill&&gard.rimL.fill.get(k);v=!(s===1||s===4||s===6||s===7||s===12)&&!(L&&(L.F[k]||L.E[k]!==eb&&!(fl&&fl.e===eb&&fl.p.length>=96)))/* a notch the plateau's rounding fills mostly in: its bank goes on over it (a square hole in the mist read as a black corner: Gage) */&&!(gard&&gard.mclr&&gard.mclr[k])/* painted clear (the editor's Clear mist brush): the bank thins away round it as at a wall */;c.set(k,v)}return v}}
/* what's drawn after a bank wipes the bank's mask under it: drawImage on the world's canvases is followed into the mask (only where a bank is) */
function msHook(){if(msHook.d)return;const C=CanvasRenderingContext2D.prototype,O=C.drawImage;msHook.d=1;
  C.drawImage=function(im,...a){O.apply(this,[im,...a]);if(MM.on&&MM.fn===draw.fn&&this.canvas&&this.canvas.width===cv.width&&this.canvas.height===cv.height&&this!==MM.g&&!(typeof CMK!=='undefined'&&CMK&&this===CMK.g)&&!(im&&im.width>=cv.width&&im.height>=cv.height))msErase(this,im,a)}}
function msErase(c,im,a){const T=c.getTransform(),w=im.width,h=im.height;let dx,dy,dw,dh;if(a.length>=8){dx=a[4];dy=a[5];dw=a[6];dh=a[7]}else if(a.length>=4){dx=a[0];dy=a[1];dw=a[2];dh=a[3]}else{dx=a[0];dy=a[1];dw=w;dh=h}
  const xs=[dx,dx+dw],ys=[dy,dy+dh];let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;for(const u of xs)for(const v of ys){const X1=T.a*u+T.c*v+T.e,Y1=T.b*u+T.d*v+T.f;bx0=Math.min(bx0,X1);bx1=Math.max(bx1,X1);by0=Math.min(by0,Y1);by1=Math.max(by1,Y1)}
  if(!MM.b.some(b=>bx1>b[0]&&bx0<b[2]&&by1>b[1]&&by0<b[3]))return;const g=MM.g;g.save();g.setTransform(T);g.globalCompositeOperation='destination-out';g.globalAlpha=c.globalAlpha>.5?1:0;g.imageSmoothingEnabled=false;if(g.globalAlpha)g.drawImage(im,...a);g.restore()}
/* before the lights: the banks' mask goes under the keep mask (what keeps its own colours wins), and stops following the drawing */
function msFlush(){if(!MM.on||MM.fn!==draw.fn)return;MM.on=0;if(typeof CMK==='undefined'||!CMK)return;const g=CMK.g;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-over';g.drawImage(MM.c,0,0);g.restore();CMK.any=1}
