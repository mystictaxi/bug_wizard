// A creature built from rounded parts in its own body space (x forward, y to its right, z up, in art px), laid flat into a pixel grid at
// one of the five drawn facings (S, SE, E, NE, N; SW, W and NW are those turned round), in the 3/4 view's 1:1 oblique (a point at height z
// sits z px up the screen). Each pixel keeps its part's material and one of two tones (lit top, shadowed side); then a black outline round
// the shape and along every step where a nearer part covers a farther one. Lit like Worb and the ghouls (pmLit): the light's step from
// worbLight, a step down on the side away from it, a rim on the outline toward it. Used by the bog's dragonflies and salamanders.
/* the parts: {x,y,z,a,b,c (radii along its own x,y,z), yaw (turned in the ground plane), m (material letter), mot (mottled: blotches get M2; kx,ky: the part's place at rest, so its blotches stay put on it however it sways or steps),
   flat (lit as a top whatever way it faces: an eye turned to the viewer), g (a group: no inner outline between parts of one group, so a body built of many pieces reads as one)} */
/* for the very big ones (dragon.js): p.skin(x, y, z on the part, each -1 to 1, nz how far that spot faces up) gives [material, tone]; p.solid: an oval not turned (no yaw), all of it seen, lit as its skin says or flat; p.pts: loose points [x, y, z, material, tone] (a wing's membrane);
   G0.gy: how far down the screen a pixel toward you is (1; less for one longer than it is tall); G0.raw: give back what is laid so far, and G0.on: go on from that (a body once, its neck in many poses) */
function pmGrid(parts,ang,Wd,Hd,ox,oy,G0={}){const GY=G0.gy||1,ON=G0.on,SQ=G0.sq||1/* sq: the up-and-down of the view pressed by this much (a ball: 1/sqrt 2, so it draws round, not tall) */,n=Wd*Hd,M=ON?ON.M.slice():new Array(n).fill(''),GR=ON?ON.GR.slice():new Array(n).fill(''),S=ON?ON.S.slice():new Uint8Array(n),Z=ON?ON.Z.slice():new Float32Array(n).fill(-1e9),ca=Math.cos(ang),sa=Math.sin(ang);
  for(const p of parts){if(p.pts){for(const q of p.pts){const Y=q[0]*sa+q[1]*ca,px=Math.round(ox+q[0]*ca-q[1]*sa),py=Math.round(oy+(Y*GY-q[2])*SQ);if(px<0||py<0||px>=Wd||py>=Hd)continue;const k=px+py*Wd,d=Y+q[2]*GY;if(d<=Z[k])continue;Z[k]=d;GR[k]=p.g||'';M[k]=q[3];S[k]=q[4]}continue}
    if(p.solid){/* a plain oval of these: found pixel by pixel, one look each, where a big one laid point by point takes many */const X0=p.x*ca-p.y*sa,Y0=(p.x*sa+p.y*ca)*GY-p.z,RX=Math.hypot(p.a*ca,p.b*sa),RY=Math.hypot(GY*Math.hypot(p.a*sa,p.b*ca),p.c),A1=sa/p.a,B1=ca/p.b,C1=GY/p.c,qa=A1*A1+B1*B1+C1*C1;
      for(let py=Math.max(0,Math.ceil(oy+(Y0-RY)*SQ));py<=Math.min(Hd-1,Math.floor(oy+(Y0+RY)*SQ));py++)for(let px=Math.max(0,Math.ceil(ox+X0-RX));px<=Math.min(Wd-1,Math.floor(ox+X0+RX));px++){const X=px-ox,v=(py-oy)/SQ,A0=(X*ca-p.x)/p.a,B0=(-X*sa-p.y)/p.b,C0=(-v-p.z)/p.c,qb=A0*A1+B0*B1+C0*C1,q=qb*qb-qa*(A0*A0+B0*B0+C0*C0-1);if(q<0)continue;
        const Y=(Math.sqrt(q)-qb)/qa,k=px+py*Wd,d=Y+(Y*GY-v)*GY;if(d<=Z[k])continue;Z[k]=d;GR[k]=p.g||'';if(!p.skin){M[k]=p.m;S[k]=2;continue}const x=A0+A1*Y,y=B0+B1*Y,z=C0+C1*Y,m=p.skin(x,y,z,z/p.c/Math.hypot(x/p.a,y/p.b,z/p.c));M[k]=m[0];S[k]=m[1]}continue}
    const cy=Math.cos(p.yaw||0),sy=Math.sin(p.yaw||0),r=Math.max(p.a,p.b,p.c),nt=Math.max(10,Math.ceil(r*9)),np=Math.max(6,Math.ceil(r*5));
    for(let i=0;i<=np;i++){const ph=-Math.PI/2+Math.PI*i/np,cp=Math.cos(ph),sp=Math.sin(ph);if(sp<-.2&&!p.under)continue;/* the underside never shows from above */
      for(let j=0;j<nt;j++){const th=6.283*j/nt,lx=p.a*cp*Math.cos(th),ly=p.b*cp*Math.sin(th),lz=p.c*sp,bx=p.x+lx*cy-ly*sy,by=p.y+lx*sy+ly*cy,bz=p.z+lz,
        X=bx*ca-by*sa,Y=bx*sa+by*ca,px=Math.round(ox+X),py=Math.round(oy+(Y*GY-bz)*SQ);if(px<0||py<0||px>=Wd||py>=Hd)continue;const k=px+py*Wd,d=Y+bz*GY;if(d<=Z[k])continue;
        Z[k]=d;GR[k]=p.g||'';if(p.skin){const nz=sp/p.c/Math.hypot(cp*Math.cos(th)/p.a,cp*Math.sin(th)/p.b,sp/p.c),q=p.skin(cp*Math.cos(th),cp*Math.sin(th),sp,nz);M[k]=q[0];S[k]=q[1];continue}let m=p.m;if(p.mot&&(p.kx!==undefined?(G0.bf||pmBlot)(p.kx+lx,p.ky+ly,p.mot):pmBlot(bx,by,p.mot))>(G0.blot||.62))/* G0.bf: a creature's own blotch pattern */m=p.m2||'d';M[k]=m;const nz=sp/p.c/Math.hypot(cp*Math.cos(th)/p.a,cp*Math.sin(th)/p.b,sp/p.c);S[k]=p.flat||nz>.5?2:1}}}
  if(G0.raw)return{M,GR,S,Z};
  /* the outline: round the shape, and the near edge of any part standing well in front of what is behind it */
  const O=new Array(n).fill('');for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){const k=x+y*Wd;if(M[k]){if(M[k]==='K')continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=x+a+(y+b)*Wd;if(x+a<0||y+b<0||x+a>=Wd||y+b>=Hd||!M[q])continue;if(Z[q]-Z[k]>(G0.step||2.6)&&M[q]!=='E'&&!(GR[q]&&GR[q]===GR[k])){O[k]='K';break}}continue}
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+a,yy=y+b;if(xx>=0&&yy>=0&&xx<Wd&&yy<Hd&&M[xx+yy*Wd]&&!(G0.thin&&GR[xx+yy*Wd][0]===G0.thin)/* G0.thin: parts of that group (spindly legs) get no outline round them, so they stay a pixel thin */){O[k]='K';break}}}
  for(let k=0;k<n;k++)if(O[k]){M[k]='K';S[k]=0}return{M,S,W:Wd,H:Hd}}
/* blotches on a mottled skin, fixed to the body so they move with it */
function pmBlot(x,y,s){const v=Math.sin(x*.9+s*3.1)*Math.sin(y*1.3-s*1.7)+Math.sin(x*.37-y*.53+s)*.6;return(v+1.6)/3.2}
/* the grid lit into a canvas: ramp[m] = [black step, shadow, lit, lit+]; base the light's step (-9 none), (rx,ry) toward the light, warm a flame,
   keep: materials drawn as they are (the bug eyes). dith: materials thinned to every other pixel (a wing's membrane): 1 black between, 2 see-through between */
/* cx: the middle the far side darkens from; {c,band} spreads that step over band px in an ordered dither (big creatures: no hard line down the body); off: how far past the middle it starts, so only the edge of a very big one is dark */const PM_BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
/* a creature's torch rim only when its body is black (Gage, Dec 23): the commonest material's lit step is near black */
function pmBlackBody(G,ramp){const n={};let b='',bn=0;for(const m of G.M){if(!m||m==='K'||!ramp[m])continue;n[m]=(n[m]||0)+1;if(n[m]>bn){bn=n[m];b=m}}if(!b)return false;const h=ramp[b][2];return Math.max(parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16))<=0x40}
/* a creature keeps its own colour as the light goes: every step of a ramp is its lit step's hue, only darker (or lighter), so it goes from lit to its
   shadow to black and never to another colour. A step written in another hue is given the lit one's, as bright as it was written */
const PM_RAMPS=new WeakMap(),pmRgb=h=>[1,3,5].map(q=>parseInt(h.slice(q,q+2),16)),pmLum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
function pmShade(h,of){const c=pmRgb(h),o=pmRgb(of),l=pmLum(c),lo=pmLum(o);if(lo<1||l<1)return h;const k=Math.min(l/lo,255/Math.max(...o)),d=o.map(v=>Math.round(v*k));return Math.hypot(d[0]-c[0],d[1]-c[1],d[2]-c[2])<=10+l*.12?h:'#'+d.map(v=>v.toString(16).padStart(2,'0')).join('')}
function pmRamp(R){let q=PM_RAMPS.get(R);if(!q){q={};for(const m in R)q[m]=R[m].map(h=>pmShade(h,R[m][2]));PM_RAMPS.set(R,q)}return q}
function pmLit(G,ramp0,base,rx,ry,warm,cx,keep,dith,mir){const ramp=pmRamp(ramp0),rimOn=pmBlackBody(G,ramp);let band=0,off=4,blk=SHB.on;if(cx&&typeof cx==='object'){if(cx.col)blk=0;band=cx.band||0;off=cx.off||4;cx=cx.c}const c=document.createElement('canvas');c.width=G.W;c.height=G.H;const g=c.getContext('2d'),at=(x,y)=>x<0||y<0||x>=G.W||y>=G.H?'':G.M[x+y*G.W];
  for(let y=0;y<G.H;y++)for(let x=0;x<G.W;x++){const m=G.M[x+y*G.W];if(!m)continue;let col;
    if(keep&&keep[m])col=keep[m];
    else if(m==='K'){col='#000000';if(rimOn&&base>-9&&(rx||ry)&&!at(x+rx,y+ry)&&at(x-rx,y-ry))col=warm?rimInk(warm):'#806bb8'}
    else{const R=ramp[m];if(!R)continue;if(dith&&dith[m]&&(x+y)%2){if(dith[m]===2)continue/* see-through: the ground shows between */;col='#000000'}else{let s=G.S[x+y*G.W]+base;const away=rx&&(x-cx)*rx<-off-(band?band*(PM_BAY[(x&3)+(y&3)*4]+.5)/16:0);if(away)s-=1;col=blk&&(away||G.S[x+y*G.W]<2)?'#000000'/* shading.js */:s<0?R[0]:R[Math.min(3,s)]}}
    if(warm===2&&col!=='#000000')col='#ff3a3a'/* the hit: the whole body flashes red, outline stays black (warm 2 = hurt, part of every cache key) */;g.fillStyle=col;g.fillRect(mir?G.W-1-x:x,y,1,1)}
  return c}
/* the facing: 0 S, 1 SE, 2 E, 3 NE, 4 N, and -1 SW, -2 W, -3 NW (drawn as SE, E, NE turned round) */
/* tilted, a creature stands on a card square to the camera, which turns with free look: its facing is the one the camera sees (as his own: tfQueue) */
function pmYaw(){return TFL.card?tfYaw():0}
function pmFacing(h){h-=pmYaw();const k=((Math.round(h/(Math.PI/4))%8)+8)%8;return[2,1,0,-1,-2,-3,4,3][k]}
const PM_ANG=[Math.PI/2,Math.PI/4,0,-Math.PI/4,-Math.PI/2];
/* the light on a creature, as the ghouls take it: your torch reaches it a good way out when nothing stands between */
function pmLight(e){let L=worbLight(e.x,e.y,e);const dT=Math.hypot(LX-e.x,LY-e.y),tc=sightClr(P.x,P.y,e.x,e.y)?Math.max(0,1-dT/9.5)*.5:0,I=Math.max(e.wl?e.wl.I:0,tc),b=I>.22?0:I>.09?-1:I>.025?-2:-9;
  if(b!==L.base){const tw=tc>=(e.wl?e.wl.I:0);L={base:b,rx:b<=-9?0:tw?Math.sign(Math.round(LX-e.x)):L.rx,ry:b<=-9?0:tw?Math.sign(Math.round(LY-e.y)):L.ry,warm:tw?rimHeat():L.warm}}
  if(e.flash>0&&L.base>-9)L={base:0,rx:0,ry:-1,warm:2};const sw=monSw(e)/* wears other colours (monster-edits.js) */;return sw?{...L,sw}:L}
/* a flyer's shadow on the ground: its shape c (solid black) at x,y,w,h, seen through a dither that stands still while the shape slides past under it, so the pattern never crawls or changes. a: how much of it is black (.75 darker, about to come
   down; 1 solid). Tilted, the card's own dither does it (tilt-gl.js, soft alpha); seen from above, the pattern is pinned to the floor */
const FLYSH={c:null};
function flyShade(c,sw,sh,x,y,w,h,a=.5){ctx.save();ctx.imageSmoothingEnabled=false;if(TFL.card){ctx.globalAlpha=a;ctx.drawImage(c,0,0,sw,sh,x,y,w,h);ctx.restore();return}
  const u=Math.max(1,Math.round(TS/16)),W1=Math.ceil(w/u)+1,H1=Math.ceil(h/u)+1,q=FLYSH.c||(FLYSH.c=document.createElement('canvas'));if(q.width<W1)q.width=W1;if(q.height<H1)q.height=H1;const g=q.getContext('2d'),px=Math.floor((x-X(0))/u),py=Math.floor((y-Y(0))/u);
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='copy';g.imageSmoothingEnabled=false;g.drawImage(c,0,0,sw,sh,0,0,Math.round(w/u),Math.round(h/u));g.globalCompositeOperation='destination-out';
  g.translate(-(px&3),-(py&3));g.fillStyle=bayPat(g,Math.round(a*16));g.fillRect(0,0,W1+4,H1+4);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';ctx.drawImage(q,0,0,W1,H1,Math.round(X(0))+px*u,Math.round(Y(0))+py*u,W1*u,H1*u);ctx.restore()}
/* the same shadow as it passes over him (flyOver, said as the frame's things are queued: shape c, sw by sh, its corner x, y art px from the ground under him, k times its size): black on him too, but only every other pixel, so he never goes out of
   sight. His torch's flame stays clear of it (FLYSH.in: he is being drawn again just for his outline) */
FLYSH.on=[];const flyOver=(c,sw,sh,x,y,k)=>{if(FLYSH.fn!==draw.fn){FLYSH.fn=draw.fn;FLYSH.on.length=0}if(x<24&&y<24&&x+sw*k>-24&&y+sh*k>-48)FLYSH.on.push([c,sw,sh,x,y,k])};
function flyShadeHim(fn){if(FLYSH.fn!==draw.fn||!FLYSH.on.length||FLYSH.in)return;const u=Math.max(1,Math.round(TS/16)),R=32,U=48,w=R*2,h=U+16,gx=X(0),gy=Y(0),x0=gx+Math.round((X(P.x)-gx)/u)*u-R*u,y0=gy+Math.round((Y(P.y)-gy)/u)*u-U*u,
    mk=k=>{const q=FLYSH[k]||(FLYSH[k]=document.createElement('canvas'));q.width=w;q.height=h;const g=q.getContext('2d');g.imageSmoothingEnabled=false;return g},g=mk('him'),m=mk('mask'),sv=ctx,km=CMK;
  for(const[c,sw,sh,x,y,k]of FLYSH.on)m.drawImage(c,0,0,sw,sh,R+Math.round(x),U+Math.round(y),Math.round(sw*k),Math.round(sh*k));m.globalCompositeOperation='destination-out';m.fillStyle=bayPat(m,8);m.fillRect(0,0,w,h);
  g.setTransform(1/u,0,0,1/u,-x0/u,-y0/u);ctx=g;CMK=null;FLYSH.in=1;try{fn()}finally{ctx=sv;CMK=km;FLYSH.in=0}
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(m.canvas,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,w,h);
  nesKeep(()=>{ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(g.canvas,x0,y0,w*u,h*u);ctx.restore()})}
