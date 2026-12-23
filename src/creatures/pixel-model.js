// A creature built from rounded parts in its own body space (x forward, y to its right, z up, in art px), laid flat into a pixel grid at
// one of the five drawn facings (S, SE, E, NE, N; SW, W and NW are those turned round), in the 3/4 view's 1:1 oblique (a point at height z
// sits z px up the screen). Each pixel keeps its part's material and one of two tones (lit top, shadowed side); then a black outline round
// the shape and along every step where a nearer part covers a farther one. Lit like Worb and the ghouls (pmLit): the light's step from
// worbLight, a step down on the side away from it, a rim on the outline toward it. Used by the bog's dragonflies and salamanders.
/* the parts: {x,y,z,a,b,c (radii along its own x,y,z), yaw (turned in the ground plane), m (material letter), mot (mottled: blotches get M2; kx,ky: the part's place at rest, so its blotches stay put on it however it sways or steps),
   flat (lit as a top whatever way it faces: an eye turned to the viewer), g (a group: no inner outline between parts of one group, so a body built of many pieces reads as one)} */
function pmGrid(parts,ang,Wd,Hd,ox,oy,G0={}){const SQ=G0.sq||1/* sq: the up-and-down of the view pressed by this much (a ball: 1/sqrt 2, so it draws round, not tall) */,n=Wd*Hd,M=new Array(n).fill(''),GR=new Array(n).fill(''),S=new Uint8Array(n),Z=new Float32Array(n).fill(-1e9),ca=Math.cos(ang),sa=Math.sin(ang);
  for(const p of parts){const cy=Math.cos(p.yaw||0),sy=Math.sin(p.yaw||0),r=Math.max(p.a,p.b,p.c),nt=Math.max(10,Math.ceil(r*9)),np=Math.max(6,Math.ceil(r*5));
    for(let i=0;i<=np;i++){const ph=-Math.PI/2+Math.PI*i/np,cp=Math.cos(ph),sp=Math.sin(ph);if(sp<-.2&&!p.under)continue;/* the underside never shows from above */
      for(let j=0;j<nt;j++){const th=6.283*j/nt,lx=p.a*cp*Math.cos(th),ly=p.b*cp*Math.sin(th),lz=p.c*sp,bx=p.x+lx*cy-ly*sy,by=p.y+lx*sy+ly*cy,bz=p.z+lz,
        X=bx*ca-by*sa,Y=bx*sa+by*ca,px=Math.round(ox+X),py=Math.round(oy+(Y-bz)*SQ);if(px<0||py<0||px>=Wd||py>=Hd)continue;const k=px+py*Wd,d=Y+bz;if(d<=Z[k])continue;
        Z[k]=d;GR[k]=p.g||'';let m=p.m;if(p.mot&&(p.kx!==undefined?(G0.bf||pmBlot)(p.kx+lx,p.ky+ly,p.mot):pmBlot(bx,by,p.mot))>(G0.blot||.62))/* G0.bf: a creature's own blotch pattern */m=p.m2||'d';M[k]=m;const nz=sp/p.c/Math.hypot(cp*Math.cos(th)/p.a,cp*Math.sin(th)/p.b,sp/p.c);S[k]=p.flat||nz>.5?2:1}}}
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
    else if(m==='K'){col='#000000';if(rimOn&&base>-9&&(rx||ry)&&!at(x+rx,y+ry)&&at(x-rx,y-ry))col=warm?'#d06a50':'#806bb8'}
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
  if(b!==L.base){const tw=tc>=(e.wl?e.wl.I:0);L={base:b,rx:b<=-9?0:tw?Math.sign(Math.round(LX-e.x)):L.rx,ry:b<=-9?0:tw?Math.sign(Math.round(LY-e.y)):L.ry,warm:tw?1:L.warm}}
  if(e.flash>0&&L.base>-9)L={base:0,rx:0,ry:-1,warm:2};const sw=monSw(e)/* wears other colours (monster-edits.js) */;return sw?{...L,sw}:L}
