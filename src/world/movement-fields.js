/* his body on the ground, the radius walls, trunks, rocks and creatures push (Gage, Dec 22: about as wide as he is drawn, 1.5 tiles across; .3 let him sink into things) */
const PBODY=.75,PTOUCH=PBODY+.12/* a creature touches him (bites, stings) once its body's edge is this close to his middle: just past where the crowd spacing holds it */;
// ---------- elevation: 0 floor, 1 cliff face / stairs row, 2 raised platform ----------
const canStep=(a,b)=>{if(PMBK.me){const r=pmBackOk(a,b);if(r>=0)return r>0}/* him, behind a painted plateau (painted-heights.js) */return canStep0(a,b)},canStep0=(a,b)=>(a===b||!lvl||stair[a]||stair[b]||(lvl[b]===lvl[a])||(lvl[b]<lvl[a]&&(lvl[a]!==2||(railGap&&railGap[a]))))&&(!LDG||a===b||ldgOk(a,b)>0)/* the forest's ledges (src/world/ledges.js) */;
function heightBlock(o,ox,oy){if(!lvl)return false;PMBK.me=o===P;try{return heightBlock0(o,ox,oy)}finally{PMBK.me=0}}
function heightBlock0(o,ox,oy){const a=Math.floor(ox)+Math.floor(oy)*W,b=Math.floor(o.x)+Math.floor(o.y)*W;if(a===b||canStep(a,b))return false;const bx=Math.floor(o.x)+Math.floor(oy)*W,by=Math.floor(ox)+Math.floor(o.y)*W;if(bx!==a&&canStep(a,bx)){o.y=oy}else if(by!==a&&canStep(a,by)){o.x=ox}else{o.x=ox;o.y=oy}return true}
function buildFieldH(f,tx,ty){f.fill(9999);if(isSolid(tx,ty))return;const q=new Int32Array(N);let h=0,tl=0;q[tl++]=tx+ty*W;f[tx+ty*W]=0;
  while(h<tl){const k=q[h++],x=k%W,y=(k/W)|0,d=f[k]+1;for(const[a,b]of DIRS){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W;if(solid[j]||f[j]<=d||!canStep(j,k))continue;f[j]=d;q[tl++]=j}}}
function steerH(x,y,gx,gy){const tx=Math.floor(x),ty=Math.floor(y),k0=tx+ty*W,f=fieldPH;const d0=f[k0];if(d0>=9999)return dirTo(x,y,gx,gy);if(d0<=1&&canStep(k0,Math.floor(gx)+Math.floor(gy)*W))return dirTo(x,y,gx,gy);
  let best=d0,bx=-1,by=-1;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const nx=tx+a,ny=ty+b;if(isSolid(nx,ny))continue;if(a&&b&&(isSolid(tx+a,ty)||isSolid(tx,ty+b)))continue;const j=nx+ny*W;if(!canStep(k0,j))continue;if(a&&b&&(!canStep(k0,tx+a+ty*W)||!canStep(k0,tx+(ty+b)*W)))continue;const v=f[j]+(a&&b?.4:0);if(v<best){best=v;bx=nx;by=ny}}
  return bx<0?dirTo(x,y,gx,gy):dirTo(x,y,bx+.5,by+.5)}
// ---------- flow fields ----------
function buildField(f,tx,ty){f.fill(9999);if(isSolid(tx,ty))return;const q=new Int32Array(N);let h=0,tl=0;q[tl++]=tx+ty*W;f[tx+ty*W]=0;
  while(h<tl){const k=q[h++],x=k%W,y=(k/W)|0,d=f[k]+1;for(const[a,b]of DIRS){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W,sv=solid[j];if((sv&&sv!==2&&sv!==3)||f[j]<=d)continue;if(water&&water[j]&&!water[k])continue;f[j]=d;q[tl++]=j}}}
function steer(x,y,f,gx,gy){const tx=Math.floor(x),ty=Math.floor(y);if(tx<0||ty<0||tx>=W||ty>=H)return dirTo(x,y,gx,gy);const d0=f[tx+ty*W];if(d0<=1||d0>=9999)return dirTo(x,y,gx,gy);
  const bl=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return true;const k=x+y*W,v=solid[k];return(v&&v!==2&&v!==3)||(water&&water[k])};let best=d0,bx=-1,by=-1;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const nx=tx+a,ny=ty+b;if(bl(nx,ny))continue;if(a&&b&&(bl(tx+a,ty)||bl(tx,ty+b)))continue;const v=f[nx+ny*W]+(a&&b?.4:0);if(v<best){best=v;bx=nx;by=ny}}
  return bx<0?dirTo(x,y,gx,gy):dirTo(x,y,bx+.5,by+.5)}
function pushRect(o,r,x,y,x1=x+1,y1=y+1){const qx=clamp(o.x,x,x1),qy=clamp(o.y,y,y1),dx=o.x-qx,dy=o.y-qy,d=Math.hypot(dx,dy);
  if(d<1e-4){const l=o.x-x,rr=x1-o.x,u=o.y-y,dd=y1-o.y,m=Math.min(l,rr,u,dd);if(m===l)o.x=x-r;else if(m===rr)o.x=x1+r;else if(m===u)o.y=y-r;else o.y=y1+r;return}
  if(d<r){o.x+=dx/d*(r-d);o.y+=dy/d*(r-d)}}
function pushHalf(o,r,x,y){const S=x>=0&&y>=0&&x<W&&y<H?halfAt(x+y*W):null;if(!S)return;
  if(S.eng){const cx=S.x+S.s/2,a=S.ww*.65+r,b=HALF_D+r,dx=o.x-cx,dy=Math.max(0,o.y-S.y),q=(dx/a)**2+(dy/b)**2;if(q<1){const f=1/Math.sqrt(Math.max(q,1e-6));o.x=cx+dx*f;o.y=S.y+dy*f}return}
  const b=halfBox(S);pushRect(o,r,b[0],b[1],b[2],b[3])}
function pushSolidM(o,r){const tx=Math.floor(o.x),ty=Math.floor(o.y);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=tx+a,y=ty+b;if(x<0||y<0||x>=W||y>=H){pushRect(o,r,x,y);continue}const k=x+y*W,v=solid[k];if((v&&v!==2&&v!==3)||(water&&water[k]))pushRect(o,r,x,y);else pushHalf(o,r,x,y)}}
function pushWater(o,r){const wt=gard&&gard.wet;if(!water&&!wt)return;const tx=Math.floor(o.x),ty=Math.floor(o.y);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=tx+a,y=ty+b;if(x>=0&&y>=0&&x<W&&y<H&&(water&&water[x+y*W]||wt&&wetTile(x,y)))pushRect(o,r,x,y)}}/* outdoors (wetTile): the forest's ponds and the abbey's flood, which bugs keep out of (you can wade in) */
function pushSolid(o,r){pushSolid.n=(pushSolid.n||0)+1;for(const n of npcs){const dx=o.x-n.x,dy=(o.y-n.y)*1.6,d=Math.hypot(dx,dy),m=.5+r;if(d<m){const e=d>1e-4?d:1,ux=d>1e-4?dx/e:0,uy=d>1e-4?dy/e:1;o.x=n.x+ux*m;o.y=n.y+uy*m/1.6}}/* a standing character (Worb) is solid: his robe's foot, a squat oval */const tx=Math.floor(o.x),ty=Math.floor(o.y),cr=gard&&gard.creep;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=tx+a,y=ty+b;if(cr&&x>=0&&y>=0&&x<W&&y<H&&cr[x+y*W])continue;if(o===P&&x>=0&&y>=0&&x<W&&y<H&&LDG&&LDG.BK&&LDG.BK[x+y*W]&&LDG.BK[x+y*W]===pmGroundLv()+1)continue/* behind a painted plateau: a tree or rock up on its top doesn't stop him under the cliff */;if(DIAG&&x>=0&&y>=0&&x<W&&y<H&&DIAG[x+y*W]){pushDiag(o,r,x,y,DIAG[x+y*W]);continue}if(isSolid(x,y)){const kb=x>=0&&y>=0&&x<W&&y<H?bodyOf(x+y*W):null;if(kb){if(kb.pf!==o||kb.pt!==pushSolid.n){kb.pf=o;kb.pt=pushSolid.n;pushBody(o,r,kb)}continue}const k=x+y*W,F=x>=0&&y>=0&&x<W&&y<H&&FSH.f===furn&&FSH.px,ox=F?FSH.px[k]/16:0,oy=F?FSH.py[k]/16:0;/* a nudged piece blocks where it's drawn */pushRect(o,r,x+ox,y+oy,x+1+ox,y+1+oy)}else pushHalf(o,r,x,y)}if(cr)pushForestEdge(o,r);if(o===P&&gard&&gard.lake)crgDeep(o)/* the bog lake: too deep past a few tiles */}
// the forest's creeping edge (owner, Dec 9: "smoother... you get stuck where the tile collision changes"): you slide along the smooth line the creep
// was cut from (G.edgeD, interpolated), pushed out along its normal, never caught on the tiles' steps
/* inside an outdoor map's border: its rect less the wood's creep (G.edgeD) and the rounded corners. Things on the air (dust, spores, moths) are only drawn here, never over the black past the edge */
function gInMap(x,y){const G=gard;if(!G||!G.rect)return true;if(G.edgeF)return pmF(x,y)>0;/* a painted map: its smooth edge */const[rx,ry,rw,rh]=G.rect,ED=G.edgeD||{},d=(A,i)=>A?Math.max(0,A[Math.max(0,Math.min(A.length-1,Math.floor(i)))]):0;
  if(x<rx+d(ED.W,y)||x>rx+rw-d(ED.E,y)||y<ry+d(ED.N,x)||y>ry+rh-d(ED.S,x))return false;return!(G.edgeC&&G.edgeC(x,y)[0]>0)}
/* how far he walks into the wood's south edge (the camera's side): he stands in its leaves, never above a strip of them (tilted, the wall there is drawn low) */
var EDGE_S=.5,EDGE_T=.75/* and how far out in front of its other edges he stops: the trunks along them stand there, and they are the wall */;
function pushForestEdge(o,r){const G=gard,ED=G.edgeD;if(G.edgeF)return pmPush(o,r);if(!ED)return;const[rx,ry,rw,rh]=G.rect,li=(A,t)=>{const i=Math.max(0,Math.min(A.length-1,Math.floor(t))),j=Math.min(A.length-1,i+1),f=Math.max(0,Math.min(1,t-i));return A[i]*(1-f)+A[j]*f},
    side=(A,t,s,along,sign)=>{/* boundary at s+sign*d(t); along: the moving coordinate */const d=Math.max(0,li(A,t-.5)),dp=(Math.max(0,li(A,t+.1-.5))-Math.max(0,li(A,t-.1-.5)))/.2;return[s+sign*d,sign*dp]};
  if(G.edgeC){const[v,nx,ny]=G.edgeC(o.x,o.y);if(v+r>0){o.x-=nx*(v+r);o.y-=ny*(v+r)}}/* the rounded corners: pushed back inside the arc */
  {const[b,sl]=side(ED.N,o.x,ry,0,1),pv=b+r+EDGE_T-o.y;if(pv>0&&b>ry){const l=1+sl*sl;o.y+=pv/l;o.x-=sl*pv/l}}
  {const[b,sl]=side(ED.S,o.x,ry+rh,0,-1),pv=o.y+r-EDGE_S-b;if(pv>0&&b<ry+rh){const l=1+sl*sl;o.y-=pv/l;o.x+=sl*pv/l}}
  {const[b,sl]=side(ED.W,o.y,rx,0,1),pv=b+r+EDGE_T-o.x;if(pv>0&&b>rx){const l=1+sl*sl;o.x+=pv/l;o.y-=sl*pv/l}}
  {const[b,sl]=side(ED.E,o.y,rx+rw,0,-1),pv=o.x+r+EDGE_T-b;if(pv>0&&b<rx+rw){const l=1+sl*sl;o.x-=pv/l;o.y+=sl*pv/l}}}

