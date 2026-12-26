// PARTS DRAWN LIVE: the same rounded parts as pixel-model.js, for a big creature of which some is always moving (the dragon's neck and tail). What stands
// still is laid once and kept; what moves is laid into it afresh, by depth, and only the ground it covers is given its outline and lit again. Nothing
// new is made while it does: the arrays are kept, and every material and tone is one number (lgCode).
//   parts: {x,y,z,a,b,c (radii), g (a group: no line inside one), m (material) or skin(x,y,z on the part -1 to 1, nz how far up it faces) -> a code}
//          {pts: x,y,z,code, x,y,z,code, ..., s (-1: turned over, left for right), up (that much higher), lo (never lower than that), cm (a table: this code for that)}: loose points (a wing's skin)
const LG={m:{K:1},n:2,g:{'':0},gn:1};
const lgMat=m=>LG.m[m]||(LG.m[m]=LG.n++),lgCode=(m,s)=>lgMat(m)*4+s,lgGroup=g=>LG.g[g]!==undefined?LG.g[g]:(LG.g[g]=LG.gn++);
/* a sheet to lay on: its size, where the ground under the creature's middle is, gy as in pmGrid, step: how much nearer a part stands for a line round it */
const lgNew=(W,H,ox,oy,gy,step)=>({W,H,ox,oy,gy,step,C:new Uint8Array(W*H),G:new Uint8Array(W*H),Z:new Float32Array(W*H)});
function lgClear(S){S.C.fill(0);S.G.fill(0);S.Z.fill(-1e9)}
/* lays parts turned to ang (flat: all pressed to the ground, for a shadow); gives the box they cover [x0, y0, x1, y1] */
function lgLay(S,parts,ang,flat){const{W,H,ox,oy,gy:GY,C,G,Z}=S,ca=Math.cos(ang),sa=Math.sin(ang);let bx0=W,by0=H,bx1=-1,by1=-1;
  for(const p of parts){const g=lgGroup(p.g||'');if(p.pts){const q=p.pts,m=p.s||1,up=p.up||0,lo=p.lo===undefined?-1e9:p.lo,cm=p.cm;for(let i=0;i<q.length;i+=4){const qy=q[i+1]*m,Y=q[i]*sa+qy*ca,z=flat?0:Math.max(lo,q[i+2]+up),px=Math.round(ox+q[i]*ca-qy*sa),py=Math.round(oy+Y*GY-z);if(px<0||py<0||px>=W||py>=H)continue;const k=px+py*W,d=Y+z*GY;if(d<=Z[k])continue;Z[k]=d;G[k]=g;C[k]=cm?cm[q[i+3]]:q[i+3];if(px<bx0)bx0=px;if(px>bx1)bx1=px;if(py<by0)by0=py;if(py>by1)by1=py}continue}
    const{a,b,c,skin}=p,pz=flat?0:p.z,m=skin?0:lgCode(p.m,2),X0=p.x*ca-p.y*sa,Y0=(p.x*sa+p.y*ca)*GY-pz,RX=Math.hypot(a*ca,b*sa),RY=Math.hypot(GY*Math.hypot(a*sa,b*ca),c),A1=sa/a,B1=ca/b,C1=GY/c,qa=A1*A1+B1*B1+C1*C1,
      x0=Math.max(0,Math.ceil(ox+X0-RX)),x1=Math.min(W-1,Math.floor(ox+X0+RX)),y0=Math.max(0,Math.ceil(oy+Y0-RY)),y1=Math.min(H-1,Math.floor(oy+Y0+RY));if(x1<x0||y1<y0)continue;if(x0<bx0)bx0=x0;if(x1>bx1)bx1=x1;if(y0<by0)by0=y0;if(y1>by1)by1=y1;
    for(let py=y0;py<=y1;py++){const v=py-oy,C0=(-v-pz)/c;for(let px=x0,k=x0+py*W;px<=x1;px++,k++){const X=px-ox,A0=(X*ca-p.x)/a,B0=(-X*sa-p.y)/b,qb=A0*A1+B0*B1+C0*C1,q=qb*qb-qa*(A0*A0+B0*B0+C0*C0-1);if(q<0)continue;const Y=(Math.sqrt(q)-qb)/qa,d=Y+(Y*GY-v)*GY;if(d<=Z[k])continue;Z[k]=d;G[k]=g;
      if(!skin){C[k]=m;continue}const x=A0+A1*Y,y=B0+B1*Y,z=C0+C1*Y,nx=x/a,ny=y/b,nz=z/c;C[k]=skin(x,y,z,nz/Math.sqrt(nx*nx+ny*ny+nz*nz))}}}
  return[bx0,by0,bx1,by1]}
const lgJoin=(...L)=>[Math.min(...L.map(b=>b[0])),Math.min(...L.map(b=>b[1])),Math.max(...L.map(b=>b[2])),Math.max(...L.map(b=>b[3]))];
/* what is laid, kept, and put back on a clean sheet (up: that much higher) */
function lgKeep(S,X){const[x,y,x1,y1]=X,w=x1-x+1,h=y1-y+1,q={X,w,h,C:new Uint8Array(w*h),G:new Uint8Array(w*h),Z:new Float32Array(w*h)};for(let r=0;r<h;r++){const a=x+(y+r)*S.W;for(const k of['C','G','Z'])q[k].set(S[k].subarray(a,a+w),r*w)}return q}
function lgPut(S,q,up=0){lgClear(S);const x=q.X[0],y=q.X[1]-up,w=q.w;for(let r=Math.max(0,-y);r<q.h;r++){const a=x+(y+r)*S.W,b=r*w;S.C.set(q.C.subarray(b,b+w),a);S.G.set(q.G.subarray(b,b+w),a);S.Z.set(q.Z.subarray(b,b+w),a)}}
/* a box of it finished: a black line round the shape, and along every edge that stands well in front of what is behind it. o: an old one to use again. o.Y: how far toward us each of its pixels stands from the creature's middle, px (a line stands with what it is round) */
function lgFinish(S,X,o){const{W,H,C,G,Z,step}=S,x0=Math.max(0,X[0]-1),y0=Math.max(0,X[1]-1),x1=Math.min(W-1,X[2]+1),y1=Math.min(H-1,X[3]+1),w=Math.max(1,x1-x0+1),h=Math.max(1,y1-y0+1),n=w*h,E=lgMat('E')<<2;if(!o||o.C.length<n){const N=o?Math.ceil(n*1.3):n;o={C:new Uint8Array(N),Y:new Int16Array(N)}}const YY=o.Y,g=S.gy,gg=1+g*g;o.x=x0;o.y=y0;o.w=w;o.h=h;const O=o.C,D=[1,-1,W,-W];
  for(let y=y0,i=0;y<=y1;y++)for(let x=x0,k=x0+y*W;x<=x1;x++,k++,i++){const c=C[k];let v=c,n=k;if(c>>2!==1)for(let j=0;j<4;j++){if(j===0&&x===W-1||j===1&&x===0||j===2&&y===H-1||j===3&&y===0)continue;const q=k+D[j],m=C[q];if(!m)continue;if(!c||Z[q]-Z[k]>step&&(m&252)!==E&&!(G[q]&&G[q]===G[k])){v=4;n=q;break}}O[i]=v;if(v)YY[i]=(Z[n]+(y-S.oy)*g)/gg}return o}
/* the colour of every code in a light: as pmLit has it, for a creature with no dark half */
function lgInk(ramp0,base,hurt,keep){const ramp=pmRamp(ramp0),T=new Uint32Array(256),px=h=>{const[r,g,b]=pmRgb(h);return(255<<24|b<<16|g<<8|r)>>>0};for(const m in{...ramp,...keep})lgMat(m);for(const m in LG.m)for(let s=0;s<4;s++){let c;if(keep&&keep[m])c=keep[m];else if(m==='K')c='#000000';else{const R=ramp[m];if(!R)continue;const q=s+base;c=SHB.on&&s<2?'#000000':q<0?R[0]:R[Math.min(3,q)]}if(hurt&&c!=='#000000')c='#ff3a3a';T[LG.m[m]*4+s]=px(c)}return{T}}
const lgCanvas=(o,c)=>{if(!c||c.width<o.w||c.height<o.h){const w=c?Math.max(c.width,o.w):o.w,h=c?Math.max(c.height,o.h):o.h;c=document.createElement('canvas');c.width=w;c.height=h;c.g=c.getContext('2d',{willReadFrequently:true})}if(!c.im||c.im.width!==o.w||c.im.height!==o.h){c.im=c.g.createImageData(o.w,o.h);c.px=new Uint32Array(c.im.data.buffer)}return c};
/* coloured: into a canvas (an old one if it will do), its top left corner */
function lgPaint(o,ink,mir,c){c=lgCanvas(o,c);const{w,h,C}=o,T=ink.T,D=c.px;for(let y=0,i=0;y<h;y++)for(let x=0,j=mir?i+w-1:i;x<w;x++,i++,j+=mir?-1:1)D[j]=T[C[i]];c.g.putImageData(c.im,0,0);return c}
/* its shape alone, in black dots: every other pixel, or (thick) three in four */
function lgShade(o,mir,c){c=lgCanvas(o,c);const{w,h,C}=o,D=c.px;for(let y=0,i=0;y<h;y++)for(let x=0,j=mir?i+w-1:i;x<w;x++,i++,j+=mir?-1:1)D[j]=C[i]?0xff000000:0;c.g.putImageData(c.im,0,0);return c}
/* what of these pictures (laid over each other in order) stands nearer to us than `y`, in a window of w by h round it, x0, y0 its corner from the creature's middle, each in its own ink: so whoever stands among its
   limbs has the near ones drawn over him. S: the sheet they came from. Nothing there: null */
function lgNear(S,L,inks,mir,x0,y0,w,h,y,c){c=lgCanvas({w,h},c);const D=c.px;D.fill(0);let any=0;for(let l=0;l<L.length;l++){const o=L[l],T=inks[l].T;for(let r=Math.max(0,o.y-S.oy-y0),e=Math.min(h,o.y-S.oy+o.h-y0);r<e;r++){const b=(r+y0+S.oy-o.y)*o.w;for(let j=0;j<w;j++){const i=mir?S.ox-o.x-j-x0:S.ox-o.x+j+x0;if(i<0||i>=o.w)continue;const v=o.C[b+i];if(!v)continue;const n=o.Y[b+i]>y;D[r*w+j]=n?T[v]:0;if(n)any=1}}}if(!any)return null;c.g.putImageData(c.im,0,0);return c}
