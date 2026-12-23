/* Furniture in the tilted view, as solid boxes: the top lies flat at the piece's height, its front and sides stand under it, and the whole turns
   with the piece. The art is the top-down art as it is (a top at height h is drawn h px up the screen, its front below it), laid back on the box it
   shows, on the grid and once it is pushed loose alike, so nothing changes shape when he leans on it.
   A piece says its shape in its own file (box: in src/props/furniture/<id>.js), a list of parts, or a function of its facing giving one:
     h        height of the part's top, art px
     n, s     its north and south edges on the floor, art px in from the footprint's (default 0)
     x0, x1   its west and east edges, art px in from the footprint's (default 0); w: a fixed width from x0 instead
     up       art px standing up above its top along its north edge (a headboard, a pew's finial, a candle)
     c        [top, side] plain colours, for a part the top-down art never shows
   A piece without one (a round block, a sack) stays an upright card. */
const FBOX={pull:.85/* tiles its depth is pulled toward the camera: just over what a card's is with his boots half a tile on, so it covers whoever stands north of it and never whoever stands south */,cut:2/* tiles a face runs before it is split (its depth is worked out at the corners) */,by:null};
function boxParts(f,dir){if(!FBOX.by){FBOX.by=[];for(const p of Object.values(PIECES))if(p.box&&p.ft)FBOX.by[FT[p.ft]]=p.box}const b=FBOX.by[f];return b?typeof b==='function'?b(dir|0):b:null}
/* standing in the flood, a piece is cut WET_CUT art px up (wetDraw): in the tilted view it goes down by as much, so its waterline lies on the water, as his does (tfSink) */
function furnSink(k){return!STUDIO&&(CRM||INM)&&CRY&&CRY.d&&CRY.d[k]?WET_CUT/16*TILT.k:0}
function boxView(){return!!(TILT.act&&TILT.free&&!draw.eyeIn&&tglOk())}
/* queue one: f its type, w x h its footprint, (cx,cy) its middle, a its turn; paint draws its art unturned about that middle; burn (if given) chars it */
function boxPush(o){const{f,w,h,cx,cy,a,paint,burn}=o,P0=boxParts(f,o.dir);
  /* its parts in tiles from its middle: [west, east, north, south, height, up, colour's place on the card] */const cols=[],parts=P0.map(p=>{const x0=-w/2+(p.x0||0)/16,x1=p.w?x0+p.w/16:w/2-(p.x1||0)/16;let ci=-1;if(p.c){ci=cols.length;cols.push(...p.c)}return{x0,x1,y0:-h/2+(p.n||0)/16,y1:h/2-(p.s||0)/16,h:p.h/16,up:(p.up||0)/16,ci}});
  const top=Math.max(...parts.map(p=>p.h-p.y0+p.up)),bot=Math.max(...parts.map(p=>p.y1)),H=Math.max(...parts.map(p=>p.h)),hw=w/2+.5,ht=top+.5,hb=bot+.25,ca=Math.cos(a),sa=Math.sin(a),sw=q=>[-hw+(q*3+1.5)/16,-ht+1.5/16];
  draw.dq.push([depthRow(cx,cy+h/2-.05),()=>{const u=TS/16;paint();
    furnRim(f,cx-w/2,cy-h/2,w,h,paint);
    ctx.save();ctx.globalCompositeOperation='source-atop';if(burn)burn();ctx.restore();
    cols.forEach((c,q)=>{const[x,y]=sw(q);ctx.fillStyle=MU(c);ctx.fillRect(X(cx)+x*TS-u*1.5,Y(cy)+y*TS-u*1.5,u*3,u*3)});
    /* the dark where each tile of it stands (it is drawn after the floor's dark layer), read a little south of the tile's middle as the other furniture does */
    ctx.save();ctx.globalCompositeOperation='source-atop';for(let j=0;j<h;j++)for(let i=0;i<w;i++){const lx=i+.5-w/2,ly=j+.5-h/2,d=1-lightLv(cx+lx*ca-ly*sa,cy+lx*sa+ly*ca+.2);if(d<.02)continue;
      const x0=i?i-w/2:-hw,x1=i<w-1?i+1-w/2:hw,y0=j?j-h/2-H:-ht,y1=j<h-1?j+1-h/2-H:hb;ctx.fillStyle=`rgba(1,3,12,${d.toFixed(3)})`;ctx.fillRect(X(cx)+x0*TS,Y(cy)+y0*TS,(x1-x0)*TS,(y1-y0)*TS)}ctx.restore()},
    cx,cy,[hw,ht,hb],{box:{pull:o.pull??FBOX.pull,parts,ca,sa,sw,sk:furnSink(Math.floor(cx)+Math.floor(cy)*W)}}])}
/* a grid piece, whole: its tiles drawn together */
function boxGrid(ks){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const k of ks){const i=k%W,j=(k/W)|0;a0=Math.min(a0,i);a1=Math.max(a1,i);b0=Math.min(b0,j);b1=Math.max(b1,j)}
  const L=ks.slice().sort((p,q)=>p-q),each=fn=>{for(const k of L)fn(X(k%W),Y((k/W)|0),k)},w=a1-a0+1,h=b1-b0+1;
  boxPush({f:furn[ks[0]],dir:fdir[ks[0]],w,h,cx:a0+w/2,cy:b0+h/2,a:0,paint:()=>each((x,y,k)=>drawFurn(x,y,k%W,(k/W)|0,k)),burn:()=>each((x,y,k)=>drawBurn(x,y,k))})}
function boxCover(cv){boxPush({f:cv.f,w:cv.w,h:cv.h,cx:cv.x+cv.w/2,cy:cv.y+cv.h/2,a:0,paint:()=>drawCover(cv)})}
/* a grid tile that stands as part of a box: queued once a frame, whole. True if it does (the caller leaves the tile alone) */
function boxTile(k){if(!boxView()||!boxParts(furn[k],fdir[k]))return false;const D=draw.bx;if(D.has(k))return true;
  const cv=coverOf&&coverOf[k]>=0?covers[coverOf[k]]:null;if(cv&&!cv.native){for(const q of cv.tiles)D.add(q);D.add(k);draw.bxQ.push(()=>boxCover(cv));return true}
  /* one piece: the same kind, touching, facing the same way */const f=furn[k],d=fdir[k],ks=[k];D.add(k);for(let q=0;q<ks.length&&ks.length<64;q++)for(const o of[1,-1,W,-W]){const n=ks[q]+o;if(!D.has(n)&&furn[n]===f&&fdir[n]===d&&solid[n]&&!(coverOf&&coverOf[n]>=0&&coverOf[n]!==coverOf[k])){D.add(n);ks.push(n)}}
  draw.bxQ.push(()=>boxGrid(ks));return true}
/* the box's faces as triangles for the 3D view: put(x, y, z, u, v) takes a world spot (tiles from its middle, turned) and its art's (tiles from the middle, unturned) */
function boxFaces(B,put){const{ca,sa}=B,V=(x,y,z,u,v)=>put(x*ca-y*sa,x*sa+y*ca,z,u,v),quad=(p,q,r,s)=>{V(...p);V(...q);V(...r);V(...p);V(...r);V(...s)},
    cuts=(a,b)=>{const n=Math.max(1,Math.ceil((b-a)/FBOX.cut)),L=[];for(let i=0;i<=n;i++)L.push(a+(b-a)*i/n);return L},E=.02/16;
  for(const p of B.parts){const{x0,x1,y0,y1,h,up,ci}=p,w=x1-x0,l=y1-y0,xs=cuts(x0,x1),ys=cuts(y0,y1),flat=ci>=0,T=flat?B.sw(ci):null,S=flat?B.sw(ci+1):null;
    for(let j=0;j+1<ys.length;j++)for(let i=0;i+1<xs.length;i++){const c=(x,y)=>[x,y,h,...(flat?T:[x,y-h])];quad(c(xs[i],ys[j]),c(xs[i+1],ys[j]),c(xs[i+1],ys[j+1]),c(xs[i],ys[j+1]))}
    /* a side toward the camera (one turned away or edge-on is never seen): from (ax,ay) to (bx,by), its art the south side's, the ends kept and the middle drawn out */
    const side=(ax,ay,bx,by,len)=>{const e=Math.min(.25,len/2,w/2),K=len<=w+.01&&len>=w-.01?[[0,0],[1,1]]:[[0,0],[e/len,e/w],[1-e/len,1-e/w],[1,1]];
      for(let i=0;i+1<K.length;i++){const n=Math.max(1,Math.ceil((K[i+1][0]-K[i][0])*len/FBOX.cut));for(let q=0;q<n;q++){const f=t=>[K[i][0]+(K[i+1][0]-K[i][0])*t,K[i][1]+(K[i+1][1]-K[i][1])*t],[t0,u0]=f(q/n),[t1,u1]=f((q+1)/n);if(t1-t0<1e-6)continue;
        const c=(t,u,z)=>[ax+(bx-ax)*t,ay+(by-ay)*t,z,...(flat?S:[x0+w*u,y1-z+(z?E:-E)])];quad(c(t0,u0,h),c(t1,u1,h),c(t1,u1,0),c(t0,u0,0))}}};
    if(ca>.04)side(x0,y1,x1,y1,w);if(ca<-.04)side(x1,y0,x0,y0,w);if(sa>.04)side(x1,y1,x1,y0,l);if(sa<-.04)side(x0,y0,x0,y1,l);
    if(up>0&&Math.abs(ca)>.04)for(let i=0;i+1<xs.length;i++){const c=(x,z)=>[x,y0,z,x,y0-z];quad(c(xs[i],h+up),c(xs[i+1],h+up),c(xs[i+1],h),c(xs[i],h))}}}
