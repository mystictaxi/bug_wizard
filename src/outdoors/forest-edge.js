/* THE WOOD'S EDGE, one layout for every outdoor map (painted or not), tilted and top-down alike. Laid out once a map (fEdge), its pictures baked once
   into one sheet (fEdgeSheet) that stays on the graphics card; the tilted view lays them as still quads (tglWood), top-down bakes the treetops into its canopy
   picture (forest-canopy.js) and draws the trunks in their rows (G.edgeT).
     north (open ground to its south): the same four trees over and over, spaced, the dark leaf wall (tglFolTex) behind them in the gaps
     west, east: treetops seen from overhead, their edge pushing in and out; here and there it draws back round a trunk
     south (open ground to its north): the same treetops, low, from the line he walks to: in places over his boots, up to about his waist
     an island of wall, or a tongue of it with open ground north and south (FEDG.isl): one tall block, like a plateau. The trees stand along its south face, the
       treetops lie on top at FEDG.high, and he walks out of sight behind it (the see-through circle opens round him: tglSeeCover)
   Spots are tiles as drawn: (x, y) is where a treetop's middle shows, or a trunk's foot. */
const FEDG={rows:.743/* a ground row's height on the tilted screen, against a tile standing up (cos of TILT.ang) */,ny:.7/* the edge faces south at least this much: the north wall */,r:[1.3,1.65,2,.9]/* treetop sizes, tiles (the last: only to fill in along the edge) */,in:6.5/* how far in from the open ground they go, tiles */,out:3.5/* over the last of those they thin out into the dark */,
  side:[-.6,.3]/* west and east: how far the treetops' edge stands out over the open ground, from and to */,south:[-.5,.6]/* the same on the south */,top:[-.5,.2]/* and round the top of an island */,face:[-1.4,-.4]/* but over its south face they hold back, so the trees stand clear */,wob:.45/* how quickly it wanders between the two */,gapE:.42,gapI:.44/* how close two treetops stand (share of their sizes together): along the edge, further in */,
  tree:[2.8,3.7]/* tiles from one north tree to the next */,over:.8/* how far past a side trunk's middle the treetops behind it reach, tiles */,foot:.3/* how far out from the line their feet stand */,corner:.45/* an island's corner trees: their middle this far in from its outer edge */,step:4/* rows its south face may climb from one column to the next and still be one face */,
  trunk:[8,12]/* tiles from one side trunk to the next */,back:2.65/* how far in behind the line they stand: under the treetops, only their outer edge peeking out */,show:4.2/* rows of a side trunk that show under the treetops */,trunkH:4.6/* tiles of it drawn, its top under the treetop over it */,high:4.8/* tiles up an island's treetops lie */,isl:[20,6]/* a tongue of wall counts as an island with open ground within this many rows north and south of it, this many columns wide */,behind:9/* rows behind a north wall's face kept clear of treetops: its trees and dark leaves have them */,wind:1.1/* art pixels the treetops move to the wind's strength (windAt), each in whole pixels as a gust reaches it */,lift:6/* rows toward the camera a treetop hangs over what's behind it */};
/* the open side of the edge as a smooth distance (tiles, + on open ground), from the wall's own mask (tglFolMask) */
function fEdge(G){if(!G||!G.forest)return null;const FW=tglFolMask();if(G._fe&&G._fe.FW===FW)return G._fe;
  const M=new Uint8Array(N);for(let k=0;k<N;k++)M[k]=FW[k]?0:1;const D=pmField(M,0,0,1),rn=gRng(W*13+H*7+5),at=(x,y)=>pmF(x,y,D),nrm=(x,y)=>pmN(x,y,D),cell=(x,y)=>x<0||y<0||x>=W||y>=H?-1:Math.floor(x)+Math.floor(y)*W;
  /* each wall cell's kind: 1 the north wall, 2 the sides, 3 the south (open ground within TGL.folN rows north of it), 4 an island */
  const K=new Uint8Array(N);const flood=(M,ok)=>{/* the connected groups of M's cells: those ok() takes are islands */const S=new Uint8Array(N);for(let k0=0;k0<N;k0++){if(!M[k0]||S[k0])continue;const L=[k0];S[k0]=1;let x0=W,x1=0,rim=0;for(let i=0;i<L.length;i++){const k=L[i],x=k%W,y=(k/W)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);if(!x||!y||x===W-1||y===H-1){rim=1}
      for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,n=u+v*W;if(u>=0&&v>=0&&u<W&&v<H&&M[n]&&!S[n]){S[n]=1;L.push(n)}}}if(ok(rim,x1-x0+1))for(const k of L)K[k]=4}};
  flood(FW,rim=>!rim);{const T=new Uint8Array(N);for(let x=0;x<W;x++)for(let y=1;y<H;y++){if(!FW[x+y*W]||FW[x+(y-1)*W])continue;let e=y;while(e<H&&FW[x+e*W])e++;if(e<H&&e-y<=FEDG.isl[0])for(let j=y;j<e;j++)T[x+j*W]=1;y=e}flood(T,(rim,w)=>w>=FEDG.isl[1])}
  for(let x=0;x<W;x++){let q=99;for(let y=0;y<H;y++){const k=x+y*W;if(!FW[k]){q=0;continue}q++;if(!K[k])K[k]=q<=TGL.folN?3:nrm(x+.5,y+.5)[1]>FEDG.ny?1:2}}
  const E=G._fe={FW,D,K,tops:[],trees:[],trunks:[]},wetAt=(x,y)=>{const q=cell(x,y);return q<0||!!(G.strmId&&G.strmId[q]||G.wet&&G.wet[q]||G.pL&&G.pL.es&&G.pL.es[q])},AB=G.abbey,abAt=(x,y)=>!!AB&&x>AB.x0-1&&x<AB.x1+1&&y>AB.y0-9&&y<AB.y1+2;
  /* the line itself near a spot: a few steps down the slope of the distance */const line=(x,y)=>{for(let i=0;i<4;i++){const d=at(x,y),[a,b]=nrm(x,y);x-=a*d;y-=b*d}return[x,y]};
  const rim=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=x+y*W;if(FW[k]&&!(FW[k-1]&&FW[k+1]&&FW[k-W]&&FW[k+W]))rim.push([x,y,K[k]])}
  /* an island's trees first: one on each outer corner of its south face, flush with its edge, so the dark behind never shows past the last trunk; the rest
     evenly between them along the face */
  {const F=rim.filter(([x,y,c])=>c===4&&!FW[x+(y+1)*W]),seen=new Set(),at4=new Map(F.map(q=>[q[0]+','+q[1],q]));F.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);
    for(const q0 of F){if(seen.has(q0))continue;const L=[q0];seen.add(q0);for(let q=q0;q;){let n=null;for(let d=0;d<=FEDG.step&&!n;d++)for(const s of[1,-1]){const m=at4.get((q[0]+1)+','+(q[1]+d*s));if(m&&!seen.has(m)){n=m;break}}if(n){L.push(n);seen.add(n)}q=n}
      if(L.length<3){const[x0,y0]=L[0],[x1,y1]=L[L.length-1];if(FW[x0-1+(y0+2)*W]||FW[x1+1+(y1+2)*W])continue}/* a small step in its side: the treetops have it */
      const xa=L[0][0]+FEDG.corner,xb=L[L.length-1][0]+1-FEDG.corner,foot=x=>{const u=Math.max(0,Math.min(L.length-1,x-L[0][0]-.5)),i=Math.floor(u),j=Math.min(L.length-1,i+1);return(L[i][1]+(L[j][1]-L[i][1])*(u-i))+1+FEDG.foot};
      /* along the face, slope and all */const S=[[xa,0]];let len=0;for(let x=xa;x<xb;){const n=Math.min(xb,x+.25);len+=Math.hypot(n-x,foot(n)-foot(x));x=n;S.push([x,len])}
      const n=xb-xa<1?0:Math.max(1,Math.round(len/((FEDG.tree[0]+FEDG.tree[1])/2)));for(let i=0;i<=n;i++){const w=n?len*i/n:0,x=n?S.find(q=>q[1]>=w-1e-6)[0]:(xa+xb)/2;let y=foot(x);if(wetAt(x,y))y-=FEDG.foot+.3;if(abAt(x,y)||E.trees.some(t=>Math.hypot(t.x-x,t.y-y)<1.8))continue;E.trees.push({x,y,v:E.trees.length%4,gap:FEDG.tree[0]})}}}
  /* the north wall's trees, west to east, taking turns */
  for(const[x,y,c]of[...rim].sort((a,b)=>a[0]-b[0]||a[1]-b[1])){if(c!==1||FW[x+(y+1)*W])continue;const[lx,ly]=line(x+.5,y+.9),fx=lx,fy=ly+FEDG.foot;if(wetAt(fx,fy)||abAt(fx,fy))continue;
    if(E.trees.some(t=>Math.hypot(t.x-fx,t.y-fy)<t.gap))continue;E.trees.push({x:fx,y:fy,v:E.trees.length%4,gap:FEDG.tree[0]+rn()*(FEDG.tree[1]-FEDG.tree[0])})}
  /* the sides' few trunks: only where the wall runs on far enough behind and below for the treetops to close over them */
  for(const[x,y,c]of rim){if(c!==2)continue;const[lx,ly]=line(x+.5,y+.5),[nx,ny]=nrm(lx,ly);if(Math.abs(nx)<.75)continue;const fx=lx-nx*FEDG.back,fy=ly,in1=lx-nx*(FEDG.back+.9);if(wetAt(lx+nx*.6,fy)||abAt(fx,fy))continue;
    let ok=1;for(let q=-6;q<=2;q++)if(K[cell(in1,fy+q)]!==2)ok=0;if(!ok||E.trees.some(t=>Math.hypot(t.x-fx,t.y-fy)<4)||E.trunks.some(t=>Math.hypot(t.x-fx,t.y-fy)<t.gap))continue;
    E.trunks.push({x:fx,y:fy,nx,v:E.trunks.length%4,gap:FEDG.trunk[0]+rn()*(FEDG.trunk[1]-FEDG.trunk[0])})}
  /* the treetops */
  const Fr=FEDG.rows,T=E.tops,gd=new Map(),put=(x,y,s,over)=>{const r=FEDG.r[s];/* rows of wall straight south of it: it may hang only over what is behind the wall, never over him in front of it */let run=0;while(run<FEDG.lift+4&&FW[cell(x,y+run+1)])run++;
      const z=K[cell(x,y)]===4?FEDG.high:0,o={x,y,s,r,z,v:Math.floor(rn()*2),up:z?r*1.35+1:Math.max(r*1.35,Math.min(over||FEDG.lift,run-.6))};T.push(o);const q=(x>>2)+','+(y>>2);(gd.get(q)||gd.set(q,[]).get(q)).push(o)},
    clear=(x,y,r)=>{/* not in the space behind a north wall's face */for(const a of[-r,0,r]){let k=cell(x+a,y+r/Fr);for(let q=0;q<FEDG.behind&&k>=0&&FW[k];q++){const n=k+W;if(n<N&&!FW[n]){if(K[k]===1)return false;break}k=n<N?n:-1}}return true},
    near=(x,y,r,g)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)for(const o of gd.get(((x>>2)+a)+','+((y>>2)+b))||[])if(Math.hypot(o.x-x,(o.y-y)*Fr)<g*(o.r+r))return true;return false},
    bay=(x,y,r)=>E.trunks.some(t=>{const q=(x-t.x)*Math.sign(t.nx),dx=Math.max(0,q-.85-FEDG.back,-q)/* clear on its open side only: further in they close over it */,dy=Math.max(0,y-(t.y+.6),t.y-FEDG.show-y);return Math.hypot(dx,dy*Fr)<r*.9}),
    reach=(x,y,c)=>{const j=Math.max(0,Math.min(1,(gVN(x*FEDG.wob,y*FEDG.wob,311)-.5)*1.7+.5)),L=c===4?(nrm(x,y)[1]>.5?FEDG.face:FEDG.top):c===3?FEDG.south:FEDG.side;return L[0]+(L[1]-L[0])*j},
    ext=(nx,ny)=>Math.hypot(nx,ny/Fr),kindAt=(x,y)=>{const k=cell(x,y);return k<0?0:K[k]};
  for(const t of E.trunks){const n=Math.sign(t.nx);put(t.x+n*.35,t.y-FEDG.show-FEDG.r[2]/Fr,2,FEDG.show+FEDG.r[2]/Fr+3)/* the one over each side trunk */;for(const q of[.1,2.3])put(t.x-n*(FEDG.r[1]-FEDG.over),t.y-q,1)/* and two down its inner side, over all but its outer edge */}
  for(let i=rim.length-1;i>0;i--){const j=Math.floor(rn()*(i+1));[rim[i],rim[j]]=[rim[j],rim[i]]}
  const s3=()=>{const q=rn();return q<.3?0:q<.7?1:2};
  for(const fill of[0,1])for(const[x,y,c]of rim){if(c===1)continue;const s=fill?3:s3(),r=FEDG.r[s],[lx,ly]=line(x+.5,y+.5),[nx,ny]=nrm(lx,ly),d=r*ext(nx,ny)-reach(lx,ly,c),px=lx-nx*d,py=ly-ny*d,kc=kindAt(px,py);
    if(kc<2||(kc===4)!==(c===4)||!fill&&at(px,py)>-d+.35||abAt(px,py)||near(px,py,r,fill?.55:FEDG.gapE)||c!==4&&(bay(px,py,r)||!clear(px,py,r)))continue;put(px,py,s)}
  const cells=[];for(let k=0;k<N;k++)if(K[k]>1&&D[k]>-FEDG.in)cells.push(k);for(let i=cells.length-1;i>0;i--){const j=Math.floor(rn()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
  for(const k of cells){const x=k%W+rn(),y=((k/W)|0)+rn(),s=s3(),r=FEDG.r[s],[nx,ny]=nrm(x,y);if(kindAt(x,y)<2||at(x,y)>-(r*ext(nx,ny)-reach(x,y,K[k]))||abAt(x,y)||near(x,y,r,FEDG.gapI)||K[k]!==4&&(bay(x,y,r)||!clear(x,y,r)))continue;put(x,y,s)}
  /* how much of a treetop is left at its corners and between (3 by 3, top row first): it thins out going in, never a hard end */
  for(const o of T)o.f=[0,1,2,3,4,5,6,7,8].map(i=>{const f=Math.max(0,Math.min(1,(at(o.x+(i%3-1)*o.r,o.y+(((i/3)|0)-1)*o.r/Fr)+FEDG.in+.4)/FEDG.out));return f*f});
  T.sort((a,b)=>a.y+a.up-b.y-b.up);E.isl=K.includes(4);
  /* top-down draws the same trees and trunks in their rows (gardenDraw), where the map has a wall of trees at all */
  if(G.edgeT&&G.edgeT.length)G.edgeT=[...E.trees,...E.trunks].map(t=>({...fEdgeTree(t.v),x:Math.floor(t.x),y:Math.floor(t.y)-1,lx:t.x+(t.nx||0)*1.2,ly:t.y+(t.nx?0:.8)}));
  return E}
/* the four trees: the forest's own (forest_tree.js), by seed */
function fEdgeTree(v){const TS=[23,37,67,103],s=TS[v&3];return{x:0,y:0,R:20,sd:s*7919,ck:'f'+s,v:[1,2,5,9][v&3],simple:1,lo:0,lx:0,ly:0}}
/* a clump of leaves, the wood's one way of drawing them (the dark leaf wall behind the north trees, tglFolTex, and the treetops): single leaves
   over a dark core, lighter toward its top. px: puts a pixel, C: five colours dark to light, t: how light a clump, 0 to 1 */
function fLeaves(px,rn,cx,cy,r,t,C){for(let i=0;i<r*r*1.3;i++){const a=rn()*6.283,d=Math.sqrt(rn())*r,x=Math.round(cx+Math.cos(a)*d*1.2),y=Math.round(cy+Math.sin(a)*d*.8),up=(cy-y)/r,k=Math.max(0,Math.min(4,Math.round(1.6+up*1.6+t*.8+(rn()-.5))));
  px(x,y,C[k]);px(x+1,y,C[Math.max(0,k-1)]);if(k>=3)px(x,y-1,C[Math.min(4,k)]);px(x,y+1,'#060b0e')}}
/* a treetop from overhead, 2r tiles across: the same clumps as the leaf wall's, ring by ring round its middle, over black, so its rim is as ragged as they
   fall; lighter toward the north-west, so it reads as one round head. Bare branch tips, the trees' own bark, come up through the leaves of the bigger ones */
const FTOP=new Map();
function fTopArt(s,v,crag){const key=s+'|'+v+'|'+(crag?1:0);if(FTOP.has(key))return FTOP.get(key);const R=Math.round(FEDG.r[s]*16),S=R*2+4,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),rn=gRng(4001+s*97+v*13),m=S/2,gb=[GBARK[2],GBARK[4]].map(q=>'rgb('+q+')'),
    C=crag?['#0e0a08','#2c1e13','#46301c','#645030','#80683c']:TGL.folC,px=(x,y,col)=>{if(x<1||y<1||x>=S-1||y>=S-1)return;g.fillStyle=col;g.fillRect(x,y,1,1)};
  const L=[];for(const[d,n]of[[.8,Math.round(R*.62)],[.52,Math.round(R*.4)],[.22,Math.round(R*.2)]]){const a0=rn()*6.283;for(let i=0;i<n;i++){const a=a0+(i+(rn()-.5)*.7)/n*6.283,q=d*(.86+rn()*.2)*R;L.push([m+Math.cos(a)*q,m+Math.sin(a)*q,3+rn()*2.6])}}
  /* the dark under them: a lump under each clump, so the shape is theirs */g.fillStyle='#04070a';for(const[x,y,r]of L)for(let j=-Math.ceil(r);j<=r;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j))*1.15);g.fillRect(Math.round(x)-w,Math.round(y)+j,w*2,1)}g.beginPath();g.fillRect(Math.round(m-R*.55),Math.round(m-R*.55),Math.round(R*1.1),Math.round(R*1.1));
  const lit=(x,y)=>.5-((x-m)*.7+(y-m)*.9)/R*1.1;
  L.forEach(([x,y,r],i)=>{fLeaves(px,rn,x,y,r,lit(x,y)+(rn()-.5)*.7,C)});
  if(!crag&&s!==3&&s>0)for(let n=0;n<s;n++){const a=-1.9+rn()*1.6+n*1.5,x0=m+(rn()-.5)*R*.5,y0=m+(rn()-.5)*R*.4,l=R*(.4+rn()*.25);for(let i=0;i<l;i++){const x=Math.round(x0+Math.cos(a)*i+Math.sin(i*.35+n)*1.2),y=Math.round(y0+Math.sin(a)*i*.8);const w=i<l*.55?2:1;for(let q=-1;q<=w;q++)px(x+q,y,q<0||q===w?'#04070a':gb[q?0:1])}
    /* a side twig */const i0=l*.5,x1=x0+Math.cos(a)*i0,y1=y0+Math.sin(a)*i0*.8;for(let i=0;i<l*.3;i++)px(Math.round(x1+Math.cos(a+.9)*i),Math.round(y1+Math.sin(a+.9)*i*.8),gb[0])}
  FTOP.set(key,c);return c}
/* every picture of the edge on one sheet, made once: the four trees (moonlit rim and all, their faded tops broken up into whole pixels), then the treetops.
   {c, t:[[x,y,w,h, foot x, foot y]...], o:{'size,look':[x,y,w]}} */
function fEdgeSheet(crag){const key=crag?'b':'a',P=fEdgeSheet[key];if(P)return P;const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d',{willReadFrequently:true}),o={},t=[];let x=0,h=0;
  for(let v=0;v<4;v++){const T=fEdgeTree(v),A=gTreeSimple(T),b=gBB(A.c),[bx,by,bw,bh]=b;if(x+bw>512)throw new Error('forest edge sheet');g.drawImage(A.c,bx,by,bw,bh,x,0,bw,bh);g.drawImage(gMoonRim(A.c,{y0:A.ay-86,y1:A.ay-12,f:10}),bx,by,bw,bh,x,0,bw,bh);t.push([x,0,bw,bh,A.ax-bx,A.ay-by]);x+=bw+2;h=Math.max(h,bh)}
  {const im=g.getImageData(0,0,512,h),D=im.data;for(let i=0;i<D.length;i+=4){const px=(i>>2)&511,py=(i>>2)>>9;D[i+3]=D[i+3]/255*16>BAY[(px&3)+(py&3)*4]+.5?255:0}g.putImageData(im,0,0)}
  let y=h+2,rh=0;x=0;for(let s=0;s<FEDG.r.length;s++)for(let v=0;v<2;v++){const a=fTopArt(s,v,crag);if(x+a.width>512){x=0;y+=rh+2;rh=0}g.drawImage(a,x,y);o[s+','+v]=[x,y,a.width];x+=a.width+2;rh=Math.max(rh,a.height)}
  return fEdgeSheet[key]={c,t,o}}
/* the tilted view's quads for what the light reaches (V: x,y,z,u,v,light: tilt-gl.js, the leaf wall's shader). Each stands square to the camera at its spot,
   drawn toward the eye along its own line of sight, so it shows exactly there and lies over what is behind it. cam: the eye; U: the camera's up; s: sine of the tip */
function tglWood(V,cam,U,s,dist,ME){const G=gard,E=fEdge(G),A=fEdgeSheet(!!G.crag),R=TGL.RG+3,sw=A.c.width,sh=A.c.height,HM=TGL.folB,lit=(x,y,z)=>Math.min(.999,Math.min(1,wallLight(x,y,z)[0]*TGL.folW)*HM),
    quad=(x,y,e,a0,a1,b0,b1,u0,u1,v0,v1,tw,lf)=>{/* a: across, b: up (tiles from the spot); two by two parts, so the light falls off across it */const k=tw*s/dist,L=[0,1,2,3,4,5,6,7,8].map(i=>lf(a0+(a1-a0)*(i%3)/2,b1+(b0-b1)*((i/3)|0)/2,i));if(!L.some(l=>l>.012))return;
      const pt=i=>{const p=(i%3)/2,q=((i/3)|0)/2,b=b1+(b0-b1)*q,X=x+a0+(a1-a0)*p+U[0]*(e+b),Y=y+e+U[1]*(e+b),Z=U[2]*(e+b);V.push(X+(cam[0]-X)*k,Y+(cam[1]-Y)*k,Z+(cam[2]-Z)*k,(u0+(u1-u0)*p)/sw,(v0+(v1-v0)*q)/sh,L[i])};
      for(const i of[0,1,3,4])for(const j of[i,i+1,i+4,i,i+4,i+3])pt(j)},
    el=(x,y)=>{const k=Math.max(0,Math.min(W-1,Math.floor(x)))+Math.max(0,Math.min(H-1,Math.floor(y)))*W;return ME[k]||0},far=o=>Math.abs(o.x-P.x)>R||Math.abs(o.y-P.y)>R;
  const tree=(o,top,lx,ly)=>{const[x,y,w,h,ax,ay]=A.t[o.v],up=Math.min(top,ay/16),v0=y+ay-up*16;quad(o.x,o.y,el(o.x,o.y),-ax/16,(w-ax)/16,-(h-ay)/16,up,x,x+w,v0,y+h,1.2,(a,b)=>lit(lx+a*.5,ly,Math.max(0,b)))};
  for(const o of E.trees)if(!far(o))tree(o,99,o.x,o.y+.3);for(const o of E.trunks)if(!far(o))tree(o,FEDG.trunkH,o.x+o.nx*(FEDG.back+.4),o.y);
  for(const o of E.tops){if(far(o))continue;const[x,y,w]=A.o[o.s+','+o.v],r=w/32;/* he is behind an island: its treetops show further north than they stand, over him, so his light takes them half way there */const sh=o.z?Math.min(o.z*.5/FEDG.rows,Math.max(0,o.y-P.y)):0;const wx=Math.round(windAt(o.x,o.y)*FEDG.wind)/16;quad(o.x+wx,o.y,el(o.x,o.y),-r,r,o.z-r,o.z+r,x,x+w,y,y+w,o.up,(a,b,i)=>o.f[i]*lit(o.x+a,o.y-sh-(b-o.z)/FEDG.rows,1))}}
piece('treetops',{kind:'prop',label:'Treetops (forest edge, sides and south)',studio:['treetops'],art:fTopArt,drawnBy:'tglWood (tilted), fCanopyBake (top-down); laid out by fEdge'})
