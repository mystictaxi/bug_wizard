// ---------- shoving furniture ----------
// Walk into a piece and keep pushing: it slides along slowly while you push (a chair still tips over and slides, as bumpChair does). You can move any piece alone;
// a big creature (pushing harder) (ghoul, spider, skull crab, bombardier) moves a chair alone but needs another pushing the same way for anything bigger.
// Each tile keeps its own seed (FSH.seed) so its art doesn't change when it moves, and what's on a table lags behind a shove (FSH.ox/oy, in art px):
// pushed far enough off the trailing edge it falls and breaks on the floor (tblFall -> tblBits). Furniture crashes alert nothing.
const SHOVE_FT=new Set([FT.CHAIR,FT.TABLE,FT.STABLE,FT.TIPPED,FT.PEW,FT.BED,FT.BARREL,FT.CRATE,FT.BLOCK,FT.SACK,FT.STALL,FT.BIER,FT.DESK].filter(v=>v!=null));
const SHOVE={start:.15,chairCr:.08,vPl:22,vBig:30,vN:.04,jam:2,cost:{chair:1,big:1}};/* v: art px a second while pushed, slower the more tiles (vN) */
const FSH={f:null,seed:null,ox:null,oy:null,px:null,py:null};let shoves=new Map(),tblFall=[],tblBits=[];
function fshInit(){if(FSH.f===furn&&FSH.seed&&FSH.seed.length===N)return;FSH.f=furn;FSH.seed=new Int32Array(N);FSH.ox=new Int8Array(N);FSH.oy=new Int8Array(N);FSH.px=new Float32Array(N);FSH.py=new Float32Array(N);shoves=new Map();tblFall=[];tblBits=[]}
/* the tile a piece's art was made for (its hash), wherever it has been pushed since */
function fseedOf(k){return FSH.f===furn&&FSH.seed&&FSH.seed[k]?FSH.seed[k]-1:k}
/* what's on a table tile: null if it fell off, else its shift in art px */
function ftopOf(k){if(FSH.f!==furn||!FSH.ox)return[0,0];const x=FSH.ox[k];return x===-128?null:[x,FSH.oy[k]]}
function shovable(k){const f=furn&&furn[k];return!!f&&SHOVE_FT.has(f)&&solid[k]>0&&!(fburn&&fburn[k]>0)&&!(coverOf&&coverOf[k]>=0)&&!(daisLift&&daisLift[k])&&!chairMv.has(k)}
function shovePiece(k){return furn[k]===FT.CHAIR?[k]:pieceOf(k)}
/* something standing in the tile (a piece never slides onto anyone) */
function shoveOcc(j,skip){const x=j%W,y=(j/W)|0,hit=(o,r)=>o&&o!==skip&&o.x+r>x&&o.x-r<x+1&&o.y+r>y&&o.y-r<y+1;
  if(P&&hit(P,.3))return true;for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='die'&&!g.eaten&&hit(g,.3))return true;for(const f of foes)if(hit(f,f.r||.4))return true;
  for(const n of npcs)if(hit(n,.5))return true;for(const f of folk)if(f.state!=='dead'&&hit(f,.25))return true;return false}
function shoveDest(pc,dx,dy,skip){const S=new Set(pc),f=furn[pc[0]];for(const k of pc){const j=k+dx+dy*W;if(S.has(j))continue;if(!chairOpen(j,k)||shoveOcc(j,skip)||(water&&water[j]&&!water[k])||furn[j])return false;
    /* never pushed against another piece of the same kind (they'd fuse into one) */for(const d of[1,-1,W,-W]){const q=j+d;if(q!==k&&!S.has(q)&&furn[q]===f&&!S.has(q-dx-dy*W))return false}}return true}
/* slide the whole piece one tile; the leading edge goes first so no tile overwrites another */
function movePiece(pc,dx,dy,dur){fshInit();const d=dx+dy*W,ord=pc.slice().sort((a,b)=>((b%W)*dx+((b/W)|0)*dy)-((a%W)*dx+((a/W)|0)*dy)),A=[solid,furn,fdir,fheat,fburn,fgen,fcaught,feast,FSH.ox,FSH.oy,FSH.px,FSH.py],moved=new Map();
  for(const k of ord){const j=k+d;for(const a of A)if(a){a[j]=a[k];a[k]=0}FSH.seed[j]=FSH.seed[k]||k+1;FSH.seed[k]=0;chairMv.delete(k);if(dur>0)chairMv.set(j,{dx,dy,t:dur,d:dur});FSPR.delete(k);FSPR.delete(j);moved.set(k,j)}
  for(const q of drops)if(q.hid&&q.hid.some(k=>moved.has(k))){q.hid=q.hid.map(k=>moved.get(k)??k);q.x+=dx;q.y+=dy}
  fieldDirty=true;return moved}
function tblShake(pc,dx,dy,hard){if(furn[pc[0]]!==FT.TABLE)return;const S=new Set(pc);
  for(const k of pc){if(FSH.ox[k]===-128)continue;const a=hard?rnd(.2,1.2):rnd(0,.5),j=hard?.4:.1;FSH.ox[k]=Math.max(-8,Math.min(8,Math.round(FSH.ox[k]-dx*a+rnd(-j,j))));FSH.oy[k]=Math.max(-5,Math.min(5,Math.round(FSH.oy[k]-dy*a*.7+rnd(-j,j))));
    /* on the trailing edge, slid far enough (or now and then on a hard shove): it goes over */const back=k-dx-dy*W;if(S.has(back))continue;const off=Math.abs(FSH.ox[k])>5||Math.abs(FSH.oy[k])>4||(hard&&Math.random()<.05);if(!off)continue;
    const it=tblSlot(k);FSH.ox[k]=-128;if(!it||it.cp)continue;tblFall.push({x:k%W+.5,y:((k/W)|0)+.55,z:.75,vx:-dx*rnd(.8,1.6)+rnd(-.4,.4),vy:-dy*rnd(.8,1.6)+rnd(-.3,.3),vz:rnd(.5,1.5),it,t:0})}}
/* one shove: o leans on tile k toward (dx,dy) with strength pow (you 2, a big creature 1) */
function furnPush(k,dx,dy,o,pow,dt){if(!shovable(k)||(!dx&&!dy))return false;fshInit();const pc=shovePiece(k),root=Math.min(...pc),dk=dx+','+dy;let S=shoves.get(root);
  if(!S||S.dk!==dk||t-S.last>.4){S={dk,who:new Map(),acc:0,fr:-1,last:t};shoves.set(root,S)}S.last=t;S.who.set(o,{t,pow});
  let sum=0;for(const[w,v]of S.who)if(t-v.t<.25)sum+=v.pow;else S.who.delete(w);const n=pc.length,chair=furn[k]===FT.CHAIR;if(sum<(n>1?2:1))return false;
  if(S.fr===draw.fn)return false;S.fr=draw.fn;S.acc+=dt;const pl=o===P,big=!pl||sum>2,hold=chair?(pl?.1:SHOVE.chairCr):SHOVE.start;if(S.acc<hold)return false;if(chair)S.acc=-.15;
  /* driven into another loose piece: that one takes the shove too (a chair pushed into a table moves the table, a table pushed into a chair tips it) */
  const chain=()=>{const j=pc.map(q=>q+dx+dy*W).find(j=>!pc.includes(j)&&shovable(j));if(j==null||(furnPush.d|0)>=3)return;furnPush.d=(furnPush.d|0)+1;try{const sv=shoves.get(Math.min(...shovePiece(j)));if(sv&&sv.fr===draw.fn)sv.fr=-1;furnPush(j,dx,dy,o,pow,dt)}finally{furnPush.d--}};
  /* a creature leaning on a chair slides it aside, out of its way (the side away from it first, else a step on and aside), and only drives it on ahead or into the next piece when both sides are shut */
  if(chair&&!pl){const kx=k%W+.5,ky=((k/W)|0)+.5,off=dx?ky-o.y:kx-o.x,s=Math.abs(off)>.08?Math.sign(off):(Math.random()<.5?1:-1),fr=(a,b)=>chairOpen(k+a+b*W,k)&&!shoveOcc(k+a+b*W,o);
    for(const f of[0,1])for(const q of[s,-s]){const a=dx?dx*f:q,b=dx?q:dy*f;if(fr(a,b)){bumpChair(k,a,b,false,o);return true}}/* aside, else aside and on */if(fr(dx,dy))bumpChair(k,dx,dy,false,o);else chain();return true}
  if(chair){if(!chairOpen(k+dx+dy*W,k))chain();else bumpChair(k,dx,dy,pl&&Math.hypot(P.vx,P.vy)>3.5,o);return true}
  /* it slides smoothly while pushed (you slowly, creatures harder); it sits off its tile by up to half a tile (art px), then takes the next tile if there's room */
  const v=(big?SHOVE.vBig:SHOVE.vPl)/(1+SHOVE.vN*n),A=dx?FSH.px:FSH.py,dir=dx||dy;let nv=A[k]+dir*v*dt,cur=pc;
  if(Math.sign(nv)===dir){if(!shoveDest(pc,dx,dy,o)){chain();const lim=SHOVE.jam;if(Math.abs(nv)>lim)nv=dir*Math.max(lim,Math.sign(A[k])===dir?Math.abs(A[k]):0)}else if(Math.abs(nv)>=8){movePiece(pc,dx,dy,0);cur=pc.map(q=>q+dx+dy*W);nv-=dir*16}}
  const dm=Math.abs(nv-A[k])+(cur!==pc?16:0);if(dm<1e-4)return false;for(const q of cur)A[q]=nv;
  S.mv=(S.mv||0)+dm;if(S.mv>=2){S.mv-=2;tblShake(cur,dx,dy,big)}
  S.snd=(S.snd||0)-dt;if(S.snd<=0){S.snd=.26;sfx(big?'scrape':'scrapelt');if(big){const cx=cur.reduce((a,q)=>a+q%W,0)/n+.5,cy=cur.reduce((a,q)=>a+((q/W)|0),0)/n+.9;burst(cx,cy,2+Math.min(4,n>>1),'#4a4040',2)}}return true}
/* a body walking into furniture leans on it: the tile just ahead along its main direction */
function shoveProbe(o,r,mx,my,pow,dt){if(!furn||Math.hypot(mx,my)<.05)return;const ax=Math.abs(mx)>=Math.abs(my),dx=ax?Math.sign(mx):0,dy=ax?0:Math.sign(my);
  for(const s of[0,-1,1]){const px=ax?o.x+dx*(r+.08):o.x+s*r*.8,py=ax?o.y+s*r*.8:o.y+dy*(r+.08),l=Math.hypot(mx,my)||1;if(leanOn(px,py,mx/l,my/l,o,pow,dt,o.x,o.y))return}
  for(const s of[0,-1,1]){const px=ax?o.x+dx*(r+.4):o.x+s*r*.8,py=ax?o.y+s*r*.8:o.y+dy*(r+.4),b=bodyAtPt(px,py,.02),l=Math.hypot(mx,my)||1;if(b){bodyPush(b,px,py,mx/l,my/l,o,pow);return}}/* a loose piece a little further off (what stops it is the tile its outline still covers) */}
/* the furniture tile drawn (nudged or not) at a point, not counting one the body at (bx,by) stands in; -1 if none */
function furnAt(x,y,bx,by){const tx=Math.floor(x),ty=Math.floor(y),F=FSH.f===furn&&FSH.px;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const i=tx+a,j=ty+b;if(i<0||j<0||i>=W||j>=H)continue;const k=i+j*W;if(!furn[k]||!solid[k])continue;
    const ox=F?FSH.px[k]/16:0,oy=F?FSH.py[k]/16:0;if(x<i+ox||x>=i+1+ox||y<j+oy||y>=j+1+oy)continue;if(bx>=i+ox&&bx<i+1+ox&&by>=j+oy&&by<j+1+oy)continue;return k}return -1}
/* the field shoving creatures follow: like fieldPH, but a movable piece is a way through at a price (a chair is cheap, anything bigger dear) */
let fieldPS=null;
function buildFieldS(tx,ty){if(!fieldPS||fieldPS.length!==N)fieldPS=new Int16Array(N);const f=fieldPS;f.fill(9999);if(tx<0||ty<0||tx>=W||ty>=H)return;const B=[[tx+ty*W]];f[tx+ty*W]=0;
  for(let c=0;c<B.length;c++){const L=B[c];if(!L)continue;for(let q=0;q<L.length;q++){const k=L[q];if(f[k]<c)continue;const x=k%W,y=(k/W)|0;for(const[a,b]of DIRS){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W;
      const s=solid[j],sh=s&&(shovable(j)||bodyAt&&bodyAt[j]>=0),cost=!s?1:sh?(furn[j]===FT.CHAIR?SHOVE.cost.chair:SHOVE.cost.big):0;if(!cost||!canStep(j,k))continue;const d=c+cost;if(d>=9999||f[j]<=d)continue;f[j]=d;(B[d]||(B[d]=[])).push(j)}}B[c]=null}}
function steerS(x,y,gx,gy){const f=fieldPS;if(!f)return steerH(x,y,gx,gy);const tx=Math.floor(x),ty=Math.floor(y),k0=tx+ty*W,d0=f[k0];if(d0>=9999)return steerH(x,y,gx,gy);if(d0<=1)return dirTo(x,y,gx,gy);
  const bl=(i,j)=>{if(i<0||j<0||i>=W||j>=H)return true;const k=i+j*W;return solid[k]&&!shovable(k)&&!(bodyAt&&bodyAt[k]>=0)};let best=d0,bx=-1,by=-1;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const nx=tx+a,ny=ty+b;if(bl(nx,ny))continue;if(a&&b&&(solid[tx+a+ty*W]||solid[tx+(ty+b)*W]))continue;const j=nx+ny*W;if(!canStep(k0,j))continue;const gl=Math.hypot(gx-x,gy-y)||1,v=f[j]+(a&&b?.4:0)-.3*(a*(gx-x)+b*(gy-y))/(gl*Math.hypot(a,b))/* ties go the way it's heading */;if(v<best){best=v;bx=nx;by=ny}}
  if(bx<0)return steerH(x,y,gx,gy);const kb=bx+by*W;return solid[kb]?dirTo(x,y,x+(bx-tx),y+(by-ty))/* into a piece it means to shove: straight on, not to that tile's middle, so several abreast push side by side */:dirTo(x,y,bx+.5,by+.5)}
/* things knocked off a table: a short arc to the floor, then broken bits that stay */
function tblFallTick(dt){if(!tblFall.length)return;for(const d of tblFall){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vz-=9*dt;if(d.z<=0){d.z=0;d.done=1;tblBreak(d)}}tblFall=tblFall.filter(d=>!d.done)}
function tblBreak(d){const cols=tblCols(d.it),h=(Math.random()*1e9)|0;tblBits.push({x:d.x,y:d.y,cols,h});if(tblBits.length>120)tblBits.shift();sfx('smashpot');for(let q=0;q<5;q++){const a=Math.random()*6.283,sp=rnd(.6,1.8);debris.push({x:d.x,y:d.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.6,z:.1,vz:rnd(1.5,3),life:rnd(.3,.6),s:.06,c:MU(cols[q%cols.length]),spin:0})}}
/* an item's own colours, the two it uses most (its bits are those colours) */
function tblCols(it){const n=new Map(),R=(a,b,w,h,c)=>{if(typeof c==='string'&&c[0]==='#')n.set(c,(n.get(c)||0)+Math.max(.5,w*h))};try{it.fn(R,it.feast?-3:0,it.feast?2:8,it.h)}catch(e){}const c=[...n].sort((a,b)=>b[1]-a[1]).map(q=>q[0]);return c.length?c.slice(0,3):['#6a6878']}
function drawTblBits(i0,i1,j0,j1){if(!tblBits.length)return;const u=Math.max(1,Math.round(TS/16));
  for(const b of tblBits){if(b.x<i0-1||b.x>i1+1||b.y<j0-1||b.y>j1+1||!SEEN(b.x,b.y))continue;const x=Math.round(X(b.x)/u)*u,y=Math.round(Y(b.y)/u)*u;let h=b.h;
    for(let q=0;q<7;q++){h=Math.imul(h^(h>>>13),0x5bd1e995)>>>0;const a=((h%9)-4),c=(((h>>>8)%5)-2),w=(h>>>16)%3===0?2:1;ctx.fillStyle='#08060a';ctx.fillRect(x+a*u,y+(c+1)*u,w*u,u);ctx.fillStyle=MU(b.cols[q%b.cols.length]);ctx.fillRect(x+a*u,y+c*u,w*u,u)}}}
function drawTblFall(vis){if(!tblFall.length)return;for(const d of tblFall){if(!vis(d.x,d.y))continue;const u=TS/16,x=X(d.x),y=Y(d.y)-d.z*TS,R=(a,b,w,h,c)=>{ctx.fillStyle=MU(c);ctx.fillRect(Math.round(x+a*u),Math.round(y+b*u),Math.round(w*u),Math.round(h*u))};
    ctx.fillStyle='rgba(0,0,4,.4)';ctx.fillRect(Math.round(x-3*u),Math.round(Y(d.y)),Math.round(6*u),Math.round(u));const S=d.it.s||1.4,o0=d.it.feast?-3:0,p0=d.it.feast?2:8;try{d.it.fn((a,b,w,h,c)=>R(a*S,(b-8)*S,w*S,h*S,c),o0,p0,d.it.h)}catch(e){}}}
