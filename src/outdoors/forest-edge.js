/* THE WOOD'S EDGE, one layout for every outdoor map (painted or not), tilted and top-down alike. Laid out once a map (fEdge), its pictures baked once
   into one sheet (fEdgeSheet) that stays on the graphics card; the tilted view lays them as still quads (tglWood), top-down bakes the treetops into its canopy
   picture (forest-canopy.js) and draws the trunks in their rows (G.edgeT).
     north (open ground to its south): the same four trees over and over, spaced, the dark leaf wall (tglFolTex) behind them in the gaps
     west, east: treetops seen from overhead, their edge pushing in and out; here and there it draws back round a trunk
     south (open ground to its north): the same treetops, low, stopping short of the line he walks to, so they never cover him
   Spots are tiles as drawn: (x, y) is where a treetop's middle shows, or a trunk's foot. */
const FEDG={rows:.743/* a ground row's height on the tilted screen, against a tile standing up (cos of TILT.ang) */,ny:.7/* the edge faces south at least this much: the north wall */,r:[1.3,1.65,2]/* treetop sizes, tiles */,in:5.5/* how far in from the open ground they go, tiles */,
  side:[-1.1,.45]/* west and east: how far the treetops' edge stands out over the open ground, from and to */,south:[-1,-.2]/* the same on the south */,wob:.3/* how quickly it wanders between the two */,gapE:.42,gapI:.44/* how close two treetops stand (share of their sizes together): along the edge, further in */,
  tree:[2.8,3.7]/* tiles from one north tree to the next */,foot:.3/* how far out from the line their feet stand */,
  trunk:[8,12]/* tiles from one side trunk to the next */,back:.5/* how far in behind the line they stand */,show:4.2/* rows of a side trunk that show under the treetops */,trunkH:4.6/* tiles of it drawn, its top under the treetop over it */,lift:6/* rows toward the camera a treetop hangs over what's behind it */};
/* the open side of the edge as a smooth distance (tiles, + on open ground), from the wall's own mask (tglFolMask) */
function fEdge(G){if(!G||!G.forest)return null;const FW=tglFolMask();if(G._fe&&G._fe.FW===FW)return G._fe;
  const M=new Uint8Array(N);for(let k=0;k<N;k++)M[k]=FW[k]?0:1;const D=pmField(M,0,0,1),rn=gRng(W*13+H*7+5),at=(x,y)=>pmF(x,y,D),nrm=(x,y)=>pmN(x,y,D),cell=(x,y)=>x<0||y<0||x>=W||y>=H?-1:Math.floor(x)+Math.floor(y)*W;
  /* each wall cell's kind: 1 the north wall, 2 the sides, 3 the south (open ground within TGL.folN rows north of it: anything tall there would stand in front of him) */
  const K=new Uint8Array(N);for(let x=0;x<W;x++){let q=99;for(let y=0;y<H;y++){const k=x+y*W;if(!FW[k]){q=0;continue}q++;K[k]=q<=TGL.folN?3:nrm(x+.5,y+.5)[1]>FEDG.ny?1:2}}
  const E=G._fe={FW,D,K,tops:[],trees:[],trunks:[]},wetAt=(x,y)=>{const q=cell(x,y);return q<0||!!(G.strmId&&G.strmId[q]||G.wet&&G.wet[q]||G.pL&&G.pL.es&&G.pL.es[q])},AB=G.abbey,abAt=(x,y)=>!!AB&&x>AB.x0-1&&x<AB.x1+1&&y>AB.y0-9&&y<AB.y1+2;
  /* the line itself near a spot: a few steps down the slope of the distance */const line=(x,y)=>{for(let i=0;i<4;i++){const d=at(x,y),[a,b]=nrm(x,y);x-=a*d;y-=b*d}return[x,y]};
  const rim=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=x+y*W;if(FW[k]&&!(FW[k-1]&&FW[k+1]&&FW[k-W]&&FW[k+W]))rim.push([x,y,K[k]])}
  /* the north wall's trees, west to east, taking turns */
  for(const[x,y,c]of[...rim].sort((a,b)=>a[0]-b[0]||a[1]-b[1])){if(c!==1||FW[x+(y+1)*W])continue;const[lx,ly]=line(x+.5,y+.9),fx=lx,fy=ly+FEDG.foot;if(wetAt(fx,fy)||abAt(fx,fy))continue;
    if(E.trees.some(t=>Math.hypot(t.x-fx,t.y-fy)<t.gap))continue;E.trees.push({x:fx,y:fy,v:E.trees.length%4,gap:FEDG.tree[0]+rn()*(FEDG.tree[1]-FEDG.tree[0])})}
  /* the sides' few trunks: only where the wall runs on far enough behind and below for the treetops to close over them */
  for(const[x,y,c]of rim){if(c!==2)continue;const[lx,ly]=line(x+.5,y+.5),[nx,ny]=nrm(lx,ly);if(Math.abs(nx)<.75)continue;const fx=lx-nx*FEDG.back,fy=ly,in1=lx-nx*1.4;if(wetAt(lx+nx*.6,fy)||abAt(fx,fy))continue;
    let ok=1;for(let q=-6;q<=2;q++)if(K[cell(in1,fy+q)]!==2)ok=0;if(!ok||E.trees.some(t=>Math.hypot(t.x-fx,t.y-fy)<4)||E.trunks.some(t=>Math.hypot(t.x-fx,t.y-fy)<t.gap))continue;
    E.trunks.push({x:fx,y:fy,nx,v:E.trunks.length%4,gap:FEDG.trunk[0]+rn()*(FEDG.trunk[1]-FEDG.trunk[0])})}
  /* the treetops */
  const Fr=FEDG.rows,T=E.tops,gd=new Map(),put=(x,y,s,over)=>{const r=FEDG.r[s];/* rows of wall straight south of it: it may hang only over what is behind the wall, never over him in front of it */let run=0;while(run<FEDG.lift+4&&FW[cell(x,y+run+1)])run++;
      const o={x,y,s,r,v:Math.floor(rn()*2),up:Math.max(r*1.35,Math.min(over||FEDG.lift,run-.6))};T.push(o);const q=(x>>2)+','+(y>>2);(gd.get(q)||gd.set(q,[]).get(q)).push(o)},
    near=(x,y,r,g)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)for(const o of gd.get(((x>>2)+a)+','+((y>>2)+b))||[])if(Math.hypot(o.x-x,(o.y-y)*Fr)<g*(o.r+r))return true;return false},
    bay=(x,y,r)=>E.trunks.some(t=>{const dx=Math.max(0,Math.abs(x-t.x)-.85),dy=Math.max(0,y-(t.y+.6),t.y-FEDG.show-y);return Math.hypot(dx,dy*Fr)<r*.9}),
    reach=(x,y,c)=>{const j=Math.max(0,Math.min(1,(gVN(x*FEDG.wob,y*FEDG.wob,311)-.5)*1.7+.5)),L=c===3?FEDG.south:FEDG.side;return L[0]+(L[1]-L[0])*j},
    ext=(nx,ny)=>Math.hypot(nx,ny/Fr),kindAt=(x,y)=>{const k=cell(x,y);return k<0?0:K[k]};
  for(const t of E.trunks)put(t.x-t.nx*.3,t.y-FEDG.show-FEDG.r[2]/Fr,2,FEDG.show+FEDG.r[2]/Fr+3)/* the one over each side trunk */;
  for(let i=rim.length-1;i>0;i--){const j=Math.floor(rn()*(i+1));[rim[i],rim[j]]=[rim[j],rim[i]]}
  const s3=()=>{const q=rn();return q<.3?0:q<.7?1:2};
  for(const[x,y,c]of rim){if(c===1)continue;const s=s3(),r=FEDG.r[s],[lx,ly]=line(x+.5,y+.5),[nx,ny]=nrm(lx,ly),d=r*ext(nx,ny)-reach(lx,ly,c),px=lx-nx*d,py=ly-ny*d,kc=kindAt(px,py);if(kc<2||at(px,py)>-d+.35||abAt(px,py)||near(px,py,r,FEDG.gapE)||bay(px,py,r))continue;put(px,py,s)}
  const cells=[];for(let k=0;k<N;k++)if(K[k]>1&&D[k]>-FEDG.in)cells.push(k);for(let i=cells.length-1;i>0;i--){const j=Math.floor(rn()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
  for(const k of cells){const x=k%W+rn(),y=((k/W)|0)+rn(),s=s3(),r=FEDG.r[s],[nx,ny]=nrm(x,y);if(kindAt(x,y)<2||at(x,y)>-(r*ext(nx,ny)-reach(x,y,K[k]))||abAt(x,y)||near(x,y,r,FEDG.gapI)||bay(x,y,r))continue;put(x,y,s)}
  T.sort((a,b)=>a.y+a.up-b.y-b.up);
  /* top-down draws the same trees and trunks in their rows (gardenDraw), where the map has a wall of trees at all */
  if(G.edgeT&&G.edgeT.length)G.edgeT=[...E.trees,...E.trunks].map(t=>({...fEdgeTree(t.v),x:Math.floor(t.x),y:Math.floor(t.y)-1,lx:t.x+(t.nx||0)*1.2,ly:t.y+(t.nx?0:.8)}));
  return E}
/* the four trees: the forest's own (forest_tree.js), by seed */
function fEdgeTree(v){const TS=[23,37,67,103],s=TS[v&3];return{x:0,y:0,R:20,sd:s*7919,ck:'f'+s,v:[1,2,5,9][v&3],simple:1,lo:0,lx:0,ly:0}}
/* a treetop from overhead, 2r tiles across: boughs of leaves laid round its middle, the outer ones first, each a rounded clump lit from the north-west with
   a black line where it lies over the next, so it reads as a round head of leaves; ragged leaf tips round its rim, black outline */
const FTOP=new Map();
function fTopArt(s,v,crag){const key=s+'|'+v+'|'+(crag?1:0);if(FTOP.has(key))return FTOP.get(key);const R=Math.round(FEDG.r[s]*16),S=R*2+4,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S),D=id.data,rn=gRng(4001+s*97+v*13),
    C=(crag?['#0e0a08','#2c1e13','#46301c','#645030','#80683c']:TGL.folC).map(h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]}),I=new Int8Array(S*S).fill(-1),m=S/2,L=[];
  const ring=(n,d,r)=>{const a0=rn()*6.283;for(let i=0;i<n;i++){const a=a0+(i+(rn()-.5)*.45)/n*6.283,q=d*(.94+rn()*.12);L.push([m+Math.cos(a)*q*R,m+Math.sin(a)*q*R,r*R*(.88+rn()*.24)])}};
  ring(9+s,.7,.27);ring(6,.42,.29);ring(1,.06,.33);
  for(const[cx,cy,r]of L){const ph=rn()*6.283,lb=5+Math.floor(rn()*3),tone=(m-cx)*.35/R+(m-cy)*.55/R;for(let y=Math.floor(cy-r-2);y<=cy+r+2;y++)for(let x=Math.floor(cx-r-2);x<=cx+r+2;x++){if(x<1||y<1||x>=S-1||y>=S-1)continue;const dx=x+.5-cx,dy=y+.5-cy,a=Math.atan2(dy,dx),rr=r*(1+.13*Math.sin(a*lb+ph)),d=Math.hypot(dx,dy);
      if(d>rr+1)continue;const k=x+y*S;if(d>rr){I[k]=0;continue}/* the black line round the clump */
      const u=(-dx*.6-dy*.8)/rr+tone+(ghs(x,y,71+s)-.5)*.5;I[k]=u>.72?4:u>.3?3:u>-.32?2:1}}
  /* leaf notches: small dark nicks in the lit leaves, a lighter leaf beside each */
  for(let n=0;n<R*R*.05;n++){const a=rn()*6.283,q=Math.sqrt(rn())*R*.9,x=Math.round(m+Math.cos(a)*q),y=Math.round(m+Math.sin(a)*q),k=x+y*S;if(I[k]>1&&I[k+1]>1){I[k+1]=1;if(I[k-S]>1)I[k-S]=Math.min(4,I[k]+1)}}
  for(let k=0;k<S*S;k++)if(I[k]>=0){const q=C[I[k]];D[k*4]=q[0];D[k*4+1]=q[1];D[k*4+2]=q[2];D[k*4+3]=255}g.putImageData(id,0,0);FTOP.set(key,c);return c}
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
    quad=(x,y,e,a0,a1,b0,b1,u0,u1,v0,v1,tw,lf)=>{/* a: across, b: up (tiles from the spot); two by two parts, so the light falls off across it */const k=tw*s/dist,L=[0,1,2,3,4,5,6,7,8].map(i=>lf(a0+(a1-a0)*(i%3)/2,b1+(b0-b1)*((i/3)|0)/2));if(!L.some(l=>l>.012))return;
      const pt=i=>{const p=(i%3)/2,q=((i/3)|0)/2,b=b1+(b0-b1)*q,X=x+a0+(a1-a0)*p+U[0]*(e+b),Y=y+e+U[1]*(e+b),Z=U[2]*(e+b);V.push(X+(cam[0]-X)*k,Y+(cam[1]-Y)*k,Z+(cam[2]-Z)*k,(u0+(u1-u0)*p)/sw,(v0+(v1-v0)*q)/sh,L[i])};
      for(const i of[0,1,3,4])for(const j of[i,i+1,i+4,i,i+4,i+3])pt(j)},
    el=(x,y)=>{const k=Math.max(0,Math.min(W-1,Math.floor(x)))+Math.max(0,Math.min(H-1,Math.floor(y)))*W;return ME[k]||0},far=o=>Math.abs(o.x-P.x)>R||Math.abs(o.y-P.y)>R;
  const tree=(o,top,lx,ly)=>{const[x,y,w,h,ax,ay]=A.t[o.v],up=Math.min(top,ay/16),v0=y+ay-up*16;quad(o.x,o.y,el(o.x,o.y),-ax/16,(w-ax)/16,-(h-ay)/16,up,x,x+w,v0,y+h,1.2,(a,b)=>lit(lx+a*.5,ly,Math.max(0,b)))};
  for(const o of E.trees)if(!far(o))tree(o,99,o.x,o.y+.3);for(const o of E.trunks)if(!far(o))tree(o,FEDG.trunkH,o.x+o.nx*.9,o.y);
  for(const o of E.tops){if(far(o))continue;const[x,y,w]=A.o[o.s+','+o.v],r=w/32;quad(o.x,o.y,el(o.x,o.y),-r,r,-r,r,x,x+w,y,y+w,o.up,(a,b)=>lit(o.x+a,o.y-b/FEDG.rows,1))}}
piece('treetops',{kind:'prop',label:'Treetops (forest edge, sides and south)',studio:['treetops'],art:fTopArt,drawnBy:'tglWood (tilted), fCanopyBake (top-down); laid out by fEdge'})
