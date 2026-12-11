// CRAGS (test map, Dec 11; owner: "a more rocky mountainous region with a pond nestled in it. Craggy formations with dead trees and gnarly
// roots. Toxic looking flowers and lichen. Very little grass just tufts here and there. Different elevations made into a maze that lead us down
// to the pond where Worb is."). It replaces the peat bog test, which read as the forest with its colours swapped (owner, Dec 11).
// The forest's builder and rules (gardenLayout/gardenProps with gard.crag), with its own ground and art:
//  - terraces stepping down from north to south (crgGen; the forest's ledge code, LDG). The lips are sheer, so you can't hop down (LDG.nd).
//    The only way between terraces is a break in the rock. Each lip has two breaks: one leads on down, the other into a dead-end pocket
//    walled off by a crag ridge. So the way down to the pond winds side to side like a maze.
//  - crags: jagged grey slabs and spires crusted with orange lichen (gCragArt), in ridges, in clusters, and packed round the edge
//  - a few gnarled dead trees: huge bleached set pieces, thick splintered trunks fanning up out of heaving gnarly roots (gStumpArt)
//  - thrift (pink pompom heads) and bane (sickly yellow-green bells) at the rocks' feet, a few short tufts of grass, bare stony ground
//  - the pond at the bottom: deep, scummed over except the open patch where Worb works. You wade CRG_WADE tiles in, then it's too deep
const CRG_WADE=3;/* tiles you can wade into the pond before it is too deep (owner, Dec 10: "a few tiles") */
// the flat NES tones: rock (the boulders' three steps in a warm grey), orange lichen, bleached wood; K the outline
const CRG_K=[14,13,12],CRG_R=[[45,43,41],[96,92,88],[150,144,136],[196,190,178]],CRG_LCH=[[150,80,14],[220,146,36]],CRG_BN=[[70,68,62],[128,124,114],[184,180,166],[226,222,208]];
const CRG_LST=[[24,23,24],[36,34,34],[50,48,47],[66,63,61],[84,80,77],[104,99,95],[126,120,114]];/* the ledge faces' ramp before crgFlat */
// ---- the pond's depth: you stop where it gets too deep, the way a ledge's lip holds you (a smooth line CRG_WADE tiles in from the shore)
function crgDeep(o){const G=gard,Q=G&&G.lake;if(!Q)return;const ex=o.x-Q.x,ey=o.y-Q.y,D=gPondD(Q,o.x,o.y);if(D>=1||D<1e-4)return;
  const L=Math.hypot(ex,ey)/D/* the shore's distance along this ray: the outline scales with D */,lim=1-CRG_WADE/L;if(D<lim){const s=lim/D;o.x=Q.x+ex*s;o.y=Q.y+ey*s}}
// how deep the water is at tile k: over the boots at the shore, to the knee the last tile and a half before the hold line
function crgWetD(k){const G=gard,Q=G.lake;if(!G.wet[k])return 0;if(!Q)return 1;const x=k%W+.5,y=(k/W|0)+.5,D=gPondD(Q,x,y);if(D>=1.05)return 1;const L=Math.hypot(x-Q.x,y-Q.y)/Math.max(D,1e-3);return(1-D)*L>CRG_WADE-1.5?1.6:1}
// ---- the NES flattening for the crags' ledge faces: nesFlat's three steps and outline, in the crags' grey, the lichen kept orange
function crgFlat(c){if(!c||c._cf)return c&&c._cf;const w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data,o=document.createElement('canvas');o.width=w;o.height=h;const og=o.getContext('2d'),oi=og.createImageData(w,h),O=oi.data;
  const L=new Float32Array(w*h).fill(-1),ls=[];for(let q=0;q<w*h;q++){if(D[q*4+3]<128)continue;L[q]=Math.max(D[q*4],D[q*4+1],D[q*4+2]);ls.push(L[q])}if(!ls.length)return c._cf=o;ls.sort((a,b)=>a-b);const t1=ls[Math.floor(ls.length*.3)],t2=ls[Math.floor(ls.length*.82)];
  for(let q=0;q<w*h;q++){if(L[q]<0)continue;const x=q%w,y=(q/w)|0,edge=x===0||y===0||x===w-1||y===h-1||L[q-1]<0||L[q+1]<0||L[q-w]<0||L[q+w]<0,r=D[q*4],g=D[q*4+1],b=D[q*4+2],lc=r>g*1.25&&r>b*2;
    const C=L[q]<=2?[4,4,5]/* the foot's shadow */:L[q]>=230?CRG_R[3]/* the lit crest */:edge?CRG_K:lc?CRG_LCH[L[q]>150?1:0]:CRG_R[L[q]<t1?0:L[q]<t2?1:2];O[q*4]=C[0];O[q*4+1]=C[1];O[q*4+2]=C[2];O[q*4+3]=255}og.putImageData(oi,0,0);return c._cf=o}
// ---- the terraces (the forest's ledges, laid out for the crags): four lips across the whole width, stepping down to the south, each 2-3 tiles
// of sheer rock. On each, a break four tiles wide on alternate sides leads on down; a second break at the far end of the other side drops into
// a pocket on the terrace below, which a crag ridge closes off. Same rules as the forest's: every stretch of cliff 10+ tiles, a lip holds each
// row 3+ tiles and never jogs more rows than its face is tall, 4+ clear rows between one ledge's foot and the next lip.
function crgGen(G,rx,ry,rw,rh,rn,mark){
  const E=new Uint8Array(N),F=new Uint8Array(N),FH=new Uint8Array(N),RP=new Uint8Array(N),runs=[],ramps=[],HS=[3,2,3,2],n=HS.length,top=ry+14,bot=ry+rh-34;
  const tX=sd=>sd?rx+rw-32+Math.floor(rn()*8):rx+20+Math.floor(rn()*8)/* the way on down */,dX=sd=>sd?rx+rw-15+Math.floor(rn()*2):rx+8+Math.floor(rn()*2)/* the dead end */,rdX=sd=>sd?rx+rw-19:rx+15/* the ridge that closes the pocket off */;
  let s=rn()<.5?0:1;const LS=[],SD=[];
  for(let i=0;i<n;i++){const h=HS[i],base=Math.round(top+(bot-top)*i/(n-1)),L=[];let v=base,nx=rx+3+Math.floor(rn()*5);
    for(let x=rx;x<rx+rw;x++){if(x>=nx){v=clamp(v+(rn()<.5?-1:1),base-2,base+2);nx=x+4+Math.floor(rn()*6)}L.push(v)}
    const lip=x=>L[x-rx],ways=[[tX(s),1],[dX(1-s),0]];
    for(const[a]of ways){const l=lip(a);for(let x=a;x<=a+3;x++)L[x-rx]=l}/* level under each break */
    {const isW=i=>ways.some(([a])=>i>=a-rx&&i<=a+3-rx);for(let i0=0;i0<L.length;){let i1=i0;while(i1+1<L.length&&L[i1+1]===L[i0])i1++;if(i1-i0<2&&i0>0&&i1<L.length-1&&!isW(i0)){for(let q=i0;q<=i1;q++)L[q]=L[i0-1];i0=0;continue}i0=i1+1}}/* no row held under 3 tiles */
    for(let x=rx;x<rx+rw;x++){const l=lip(x);for(let y=ry;y<=l;y++)E[x+y*W]+=h;for(let r=1;r<=h;r++){const k=x+(l+r)*W;F[k]=r;FH[k]=h}}
    for(const[a,t]of ways){for(let x=a;x<=a+3;x++)for(let r=1;r<=h;r++)RP[x+(lip(x)+r)*W]=1;ramps.push({x0:a,x1:a+3,h,kind:1,y:lip(a),sd:(rn()*1e9)>>>0,way:t})}
    // the face: one piece the width of the map (as the forest's ldgGen), the art tapering into each break; where it shows less than half its height the way is open there too
    const NW=rw,X0=rx;{const rp=new Uint8Array(NW);for(let x=X0;x<rx+rw;x++)rp[x-X0]=RP[x+(lip(x)+1)*W]?1:0;runs.push({x0:X0,x1:rx+rw-1,L:L.slice(),h,rp,sd:(rn()*1e9)>>>0})}
    {const rp=runs[runs.length-1].rp,fh=h*16,TP=Math.round(12+fh*.4);for(let c=0;c<NW;c++){if(rp[c])continue;let best=1e9,gw=0;for(let g=0;g<NW;g++){if(!rp[g])continue;const d=g<c?(c*16+8)-(g*16+15):(g*16)-(c*16+8);if(d<best){best=d;let a0=g,a1=g;while(a0>0&&rp[a0-1])a0--;while(a1<NW-1&&rp[a1+1])a1++;gw=(a1-a0+1)*16}}if(best>=1e9)continue;
      const TI=Math.max(0,Math.min(TP*1.6,(gw-48)/2)),TO=TP*1.5+(TP*1.6-TI)*.6,u=Math.max(0,Math.min(1,(best-1+TI)/(TI+TO))),hf=u*u*(3-2*u);if(hf<.5){const x=X0+c;for(let r=1;r<=h;r++)RP[x+(lip(x)+r)*W]=3}}}
    if(G.creep)for(let x=X0;x<rx+rw;x++){const l=lip(x);let cv=0;for(let y=l;y<=l+h+1;y++)if(G.creep[x+y*W])cv=1;if(cv)for(let r=1;r<=h;r++)RP[x+(l+r)*W]=RP[x+(l+r)*W]||3}
    for(let x=X0;x<rx+rw;x++){mark(x,lip(x)-1,1,h+3,0);for(let r=1;r<=h;r++)G.grass[x+(lip(x)+r)*W]=0}
    LS.push(L);SD.push(s);s=1-s}
  LDG={E,F,FH,RP,runs,ramps,nd:1};
  // the ridges: under each lip's dead end, a wall of crags from the foot of that lip down to the next lip (the last: to the south edge)
  for(let i=0;i<n;i++){const sd=1-SD[i],x0=rdX(sd);for(let c=0;c<2;c++){const x=x0+c,y0=LS[i][x-rx]+HS[i]+1,y1=i+1<n?LS[i+1][x-rx]:ry+rh-1;for(let y=y0;y<=y1;y++){const k=x+y*W;if(solid[k])continue;solid[k]=11;G.grass[k]=0}}
    const ya=Math.min(LS[i][x0-rx],LS[i][x0+1-rx])+HS[i]+1,yb=i+1<n?Math.max(LS[i+1][x0-rx],LS[i+1][x0+1-rx]):ry+rh-1;mark(x0,ya,2,yb-ya+1,1);
    for(let y=yb-1;y>=ya-1;y-=2){if(G.creep&&G.creep[x0+(y+1)*W]&&G.creep[x0+y*W])continue;G.rocks.push({x:x0,y,w:2,d:2,crag:1,ht:26+Math.floor(rn()*16),sd:(rn()*1e9)>>>0})}}
  // keep each break and the ground before and after it clear
  for(const Q of ramps)mark(Q.x0-1,Q.y-3,Q.x1-Q.x0+3,Q.h+7,0)}
// ---- a crag: a cluster of jagged slabs and spires leaning together over its footprint (back ones first, so the front ones overlap them), each
// split by a ridge into a lit west face and a shadowed east face, banded by the rock's layers (a dark crack, a pale edge under it), notched
// along its sides, crusted with orange lichen in patches, thickest on the lit faces. Drawn flat in the NES tones with a black outline, so it
// needs no flattening; lit like the boulders (gProp: propTone and rimLight, half the flame warmth, the forest's moon rim on top).
function gCragArt(R){if(R.stump)return gStumpArt(R);if(R.cart)return R.cart;const rn=gRng(R.sd),fw=R.w*16,fd=R.d*16,hm=R.ht||28,W0=fw+12,H0=fd+hm+12,cx=W0/2,gy0=H0-4-fd;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,O=new Uint8Array(W0*H0),T=new Int8Array(W0*H0).fill(-1);
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)};
  // the slabs: spread across the footprint, back rows first, the tallest toward the middle and back
  const nS=Math.max(2,Math.round(R.w*1.15+R.d*.5+rn())),S=[];for(let i=0;i<nS;i++){const px=(i+.5)/nS*fw-fw/2+(rn()-.5)*6,py=rn()*fd,mid=1-Math.abs(px)/(fw/2+4),hh=hm*(.45+.55*mid*(.6+rn()*.4))*(1-py/fd*.25);
    S.push({bx:cx+px,by:gy0+py+3,hw:Math.max(5,fw/nS*.8+rn()*4),h:Math.max(8,hh),ax:(rn()<.5?-1:1)*(.15+rn()*.35)*hh,ct:.55+rn()*.3,rg:.35+rn()*.3,sd:rn()*99})/* a slab: broad, leaning, its top broken off short of a point (ct) */}
  S.sort((a,b)=>a.by-b.by);
  S.forEach((P0,si)=>{const top=P0.by-P0.h*P0.ct,ap=P0.bx+P0.ax,id1=si+1;
    // its sides: from the base corners up to the apex, notched in steps
    const side=(e,y)=>{const t=(P0.by-y)/P0.h,b=P0.bx+e*P0.hw;let x=b+(ap-b)*Math.pow(t/P0.ct,1.6)*P0.ct;x+=e*(gVN(y*.35,P0.sd,e>0?3:4)-.5)*P0.hw*.45;if(hs(Math.floor(y/3),P0.sd,e)>.8)x-=e*2;return x};
    for(let y=Math.floor(top);y<=Math.ceil(P0.by);y++){if(y<0||y>=H0)continue;const t=(P0.by-y)/P0.h,xl=Math.round(side(-1,y)),xr=Math.round(side(1,y));if(xr<xl)continue;
      const xm=Math.round(xl+(xr-xl)*(P0.rg+(1-t)*.1)+(gVN(y*.2,P0.sd,5)-.5)*3);
      for(let x=xl-1;x<=xr+1;x++){if(x<0||x>=W0)continue;const jt=top+Math.floor(hs(x>>1,si,11)*4)+(((x>>2)+si)%3===0?2:0)/* the broken top: jagged */;if(y<jt-1)continue;const q=x+y*W0;if(x<xl||x>xr||y<=jt-1){if(O[q]!==id1){T[q]=-2;O[q]=id1}continue}
        // the layers: every few px a crack (dark), the band's top edge under it catching light
        const yy=y+(x-P0.bx)*.18,bi=Math.floor(yy/5.5+P0.sd),bp=yy/5.5+P0.sd-bi,lit=x<xm;let k=lit?2:1;
        if(bp<.16&&hs(bi,Math.floor(x/4),7)<.75)k=lit?3:2;else if(bp>.86&&hs(bi,Math.floor(x/3),8)<.6)k=0;if(x===xl||y<top+2)k=Math.min(3,k+1);if(x===xr)k=0;if(y>P0.by-2)k=Math.max(0,k-1);
        if(hs(x>>1,y>>1,9)<.05)k=0;/* pits */const lc=gVN(x*.22,y*.22,(R.sd&255)+si*7)>(lit?.6:.7)&&bp>.16&&k>0;
        T[q]=lc?10+(lit?1:0):k;O[q]=id1}}});
  for(let q=0;q<W0*H0;q++){if(T[q]===-1)continue;const C=T[q]===-2?CRG_K:T[q]>=10?CRG_LCH[T[q]-10]:CRG_R[T[q]];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  // grit and small stones round its foot
  for(let i=0,m=3+Math.floor(rn()*4);i<m;i++){const x=Math.round(cx+(rn()-.5)*(fw+6)),y=Math.round(gy0+fd+1+rn()*2);for(const[dx,dy,k]of[[0,0,1],[1,0,0],[0,-1,2]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W0||yy>=H0||D[(xx+yy*W0)*4+3])continue;const C=CRG_R[k];const p=(xx+yy*W0)*4;D[p]=C[0];D[p+1]=C[1];D[p+2]=C[2];D[p+3]=255}}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:gy0+fd/2,hz:hm+2}}
const CRG_SIZES=[[2,2],[3,2],[2,1],[3,1],[4,2]];
function gDrawCrag(Rk){const A=gCragArt(Rk),u=Math.max(1,Math.round(TS/16)),wx=Rk.x+Rk.w/2,wc=Rk.y+Rk.d/2,wy=Rk.y+Rk.d,dx=X(wx)-A.W0/2*u,dy=Y(wc)-A.ay*u;gTarget(Rk.x,Rk.x+Rk.w,wy-A.H0/16,wy,1);
  gProp(A.c,A.W0,A.H0,dx,dy,wx,wy-.05,A.hz/16,!!Rk.stump/* bleached wood takes the cold cast, stone doesn't */,.6,undefined,Rk.stump?undefined:.5);gMoonDraw(gMoonRim(A.c,{top:1}),dx,dy,u,wx-A.W0/32,wc-A.ay/16,wy-.3)}
piece('crag',{kind:'prop',label:'Crag',studio:['crag'],art:gCragArt,drawnBy:'gDrawCrag (src/outdoors/crags.js); laid out by crgGen (ridges), crgRocks (clusters) and crgEdge (the edge), gard.crags lists them'});
// ---- a gnarled dead tree (owner, Dec 11: "the gnarly trees should be huge big obstacle set pieces, we only need a few"; reference: a bleached
// stump on gnarly roots). A landmark four times the player's height: a mass of thick roots heaving up out of the ground and twisting off over it
// all round (the back ones first), a swollen crown, and four to six thick dead trunks fanning up out of it, each with its grain, knots and a
// jagged splintered top (never a cut disc), a broken-off limb or two. Bleached wood (grey-white), black outline, a few lichen crusts.
// Solid over its crown (4x2 tiles); the roots lie on the ground round it.
function gStumpArt(R){if(R.sart)return R.sart;const rn=gRng(R.sd),W0=176,H0=176,cx=W0/2,by=H0-22;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int8Array(W0*H0).fill(-1),Z=new Float32Array(W0*H0).fill(-1e9);
  const put=(x,y,k,z)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;if(z<Z[q])return;Z[q]=z;T[q]=k};
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)};
  // a tube along a path: lit on its west side, the grain running along it in dark streaks, knots here and there
  const tube=(pts,w0,w1,z,seed)=>{for(let i=0;i<pts.length;i++){const[x,y,an]=pts[i],f=i/Math.max(1,pts.length-1),w=w0+(w1-w0)*f,nx=Math.cos(an),ny=Math.sin(an),zz=typeof z==='function'?z(f):z;
      for(let e=-w;e<=w;e+=.5){const u=e/w,lit=-nx*u*0+(u*(nx<0?1:-1)),k=Math.abs(u)>.82?(u*nx<0?3:0):u*Math.sign(-ny||1)<-.35?3:u*Math.sign(-ny||1)>.45?1:2;
        const gr=((Math.round((u+1)*w*.6)+seed)%3===0)&&hs(Math.floor(i/4),Math.round(u*4),seed)<.7;put(x-ny*e,y+nx*e,gr&&k>1?k-1:k,zz)}
      if(hs(i,seed,4)<.03&&w>3){for(let a=0;a<6.28;a+=.4)put(x+Math.cos(a)*2,y+Math.sin(a)*1.5,a<3.1?3:1,zz+.1);put(x,y,0,zz+.2);put(x+1,y,0,zz+.2)}}};
  // the roots: out from the crown over the ground, arching up near it, wandering, tapering, the odd fork
  const nR=9+Math.floor(rn()*4);for(let i=0;i<nR;i++){const a=i/nR*6.283+rn()*.35,len=34+rn()*30,pts=[];let x=cx+Math.cos(a)*18,y=by-4+Math.sin(a)*7,an=a;
    for(let s2=0;s2<len;s2++){const f=s2/len,lift=Math.max(0,10*Math.sin(Math.min(1,f*2.2)*Math.PI)*(1-f))+(f<.15?(1-f/.15)*6:0);an+=(hs(s2>>2,i,1)-.5)*.35;x+=Math.cos(an);y+=Math.sin(an)*.45;pts.push([x,y-lift,an])}
    tube(pts,5+rn()*2,1,Math.sin(a)*20,i*7);if(rn()<.6){const p=pts[Math.floor(len*.45)],b=p[2]+(rn()<.5?-.8:.8),p2=[];let x2=p[0],y2=p[1],a2=b;for(let q=0;q<len*.45;q++){a2+=(hs(q>>2,i,3)-.5)*.4;x2+=Math.cos(a2);y2+=Math.sin(a2)*.45;p2.push([x2,y2,a2])}tube(p2,2.5,.8,Math.sin(a)*20-.5,i*7+3)}}
  // the crown: a knotted swelling where trunks meet roots
  for(let y=-22;y<=2;y++)for(let x=-24;x<=24;x++){const e=Math.pow(Math.abs(x)/24,2)+Math.pow((y+10)/12,2);if(e>1+(gVN(x*.15,y*.15,R.sd&63)-.5)*.6)continue;const k=x<-9?3:x>11?1:((x+Math.round(y*.3))%4===0?1:2);put(cx+x,by-4+y,k,y*.5)}
  // the trunks: fanning up and out, bending, thick, each splintered at the top; a broken limb now and then
  const nS=4+Math.floor(rn()*3);for(let i=0;i<nS;i++){const f=i/(nS-1)-.5,x0=cx+f*30+(rn()-.5)*6,y0=by-14,lean=f*(.55+rn()*.3)+(rn()-.5)*.15,hh=(R.big?100:80)+rn()*30-Math.abs(f)*30,w=6+rn()*3,pts=[];let x=x0,y=y0,an=-Math.PI/2+lean;
    for(let s2=0;s2<hh;s2++){an+=(hs(s2>>3,i,5)-.5)*.06;x+=Math.cos(an);y+=Math.sin(an);pts.push([x,y,an])}
    const top=pts.length;tube(pts.slice(0,top-4),w,w*.7,ff=>20+Math.abs(f)*-8+ff,i*11);
    // the splintered top: ragged spikes of the last few px
    {const[px,py,pa]=pts[top-5],ww=w*.7;for(let e=-ww;e<=ww;e+=.5){const sp=3+Math.floor(hs(Math.round(e*2),i,6)*10);for(let q=0;q<sp;q++)put(px+Math.cos(pa)*q-Math.sin(pa)*e*0,py+Math.sin(pa)*q+e*0+(Math.cos(pa)*e),e<-ww*.3?3:e>ww*.4?1:2,22)}}
    if(rn()<.55){const p=pts[Math.floor(top*(.45+rn()*.25))],sd2=f<0?-1:1,bp=[];let x2=p[0],y2=p[1],a2=-Math.PI/2+sd2*(1+rn()*.4);for(let q=0;q<14+rn()*12;q++){x2+=Math.cos(a2);y2+=Math.sin(a2);bp.push([x2,y2,a2])}tube(bp,3,2,21,i*11+5)}}
  // lichen crusts
  for(let q=0;q<W0*H0;q++)if(T[q]>=2&&gVN((q%W0)*.25,((q/W0)|0)*.25,(R.sd&127)+9)>.8)T[q]=10;
  for(let q=0;q<W0*H0;q++){if(T[q]<0){const x=q%W0,y=(q/W0)|0;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const C=T[q]===10?CRG_LCH[0]:CRG_BN[T[q]],p=q*4;D[p]=C[0];D[p+1]=C[1];D[p+2]=C[2];D[p+3]=255}
  g.putImageData(id,0,0);let ty=H0;for(let q=0;q<W0*H0;q++)if(D[q*4+3]){ty=(q/W0)|0;break}return R.sart={c,W0,H0,ay:by-12,hz:by-ty}}
piece('gnarled_tree',{kind:'prop',label:'Gnarled dead tree (bleached, huge roots)',studio:['gnarled_tree'],art:gStumpArt,drawnBy:'gDrawCrag (src/outdoors/crags.js) with stump:1; a few placed by crgRocks, gard.stumps lists them'});
// ---- the crags' crag clusters and stumps (in the boulders' place in gardenProps): never in a break or before it, never within 4 of the start
function crgRocks(G,free,mark,solidify,rn){const[rx,ry,rw,rh]=G.rect,near=(x,y,r)=>Math.hypot(x-L1.start[0],y-L1.start[1])<r;
  for(let q=0,tr=0;q<18&&tr<1500;tr++){const S=CRG_SIZES[Math.floor(rn()*CRG_SIZES.length)],w=S[0],d=S[1],x=rx+2+Math.floor(rn()*(rw-4-w)),y=ry+2+Math.floor(rn()*(rh-4-d));if(near(x+w/2,y+d/2,5)||!free(x,y,w,d,1,true))continue;
    if(G.rocks.some(R=>!R.edge&&Math.hypot(R.x+R.w/2-x-w/2,R.y+R.d/2-y-d/2)<7))continue;solidify(x,y,w,d);mark(x,y,w,d,2);G.rocks.push({x,y,w,d,crag:1,ht:16+Math.floor(rn()*(d>1?26:14)),sd:(rn()*1e9)>>>0});q++}
  for(let q=0,tr=0;q<4&&tr<3000;tr++){const x=rx+6+Math.floor(rn()*(rw-14)),y=ry+6+Math.floor(rn()*(rh-12));if(near(x,y,8)||!free(x-2,y-1,8,4,0,true))continue;if(G.rocks.some(R=>R.stump&&Math.hypot(R.x-x,R.y-y)<22))continue;/* only a few, far apart: set pieces */
    solidify(x,y,4,2);mark(x-2,y-2,8,5,1);G.rocks.push({x,y,w:4,d:2,stump:1,big:q%2,sd:(rn()*1e9)>>>0});q++}}
// ---- the edge: crags packed along the solid creep all round (nothing that blocks is undrawn): tall along the north, middling at the sides,
// low along the south so they never hide you
function crgEdge(G,rn){const[rx,ry,rw,rh]=G.rect,C=G.creep;if(!C)return;const cr=(x,y)=>x<rx||y<ry||x>=rx+rw||y>=ry+rh||C[x+y*W],cov=new Uint8Array(N);
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(!C[k]||cov[k])continue;let dir=null;for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]]){const xx=x+a,yy=y+b;if(xx>=rx&&yy>=ry&&xx<rx+rw&&yy<ry+rh&&!C[xx+yy*W]){dir=[a,b];break}}if(!dir)continue;
    const w=2+(rn()<.4?1:0),d=2;let best=null;for(let oy=-(d-1);oy<=0&&!best;oy++)for(let ox=-(w-1);ox<=0&&!best;ox++){let ok=1;for(let b=0;b<d&&ok;b++)for(let a=0;a<w;a++)if(!cr(x+ox+a,y+oy+b))ok=0;if(ok)best=[x+ox,y+oy]}
    const[bx,by]=best||[x,y],ww=best?w:1,dd=best?d:1;for(let b=-1;b<=dd;b++)for(let a=-1;a<=ww;a++){const q=bx+a+(by+b)*W;if(q>=0&&q<N)cov[q]=1}
    const ht=dir[1]>0?34+Math.floor(rn()*22):dir[1]<0?12+Math.floor(rn()*8):22+Math.floor(rn()*16);G.rocks.push({x:bx,y:by,w:ww,d:dd,crag:1,edge:1,ht,sd:(rn()*1e9)>>>0})}}
// ---- the plants: almost no grass (a short tuft here and there), thrift in drifts at the rocks' feet and along the lips, bane in a few clumps,
// a few reeds left round the pond
function crgPlants(G,rn){const[rx,ry,rw,rh]=G.rect,TH=GPI('thrift'),BN=GPI('bane'),RD=GPI('reed'),ok=k=>!solid[k]&&!(G.wet&&G.wet[k])&&!(LDG&&LDG.F[k])&&!(LDG&&LDG.RP[k]);
  for(let k=0;k<N;k++){G.grass[k]=0;const v=G.weed[k];if(v&&RD.includes(v-1)){let w=0;for(const d of[1,-1,W,-W])if(G.wet&&G.wet[k+d])w=1;if(w&&rn()<.35)continue}G.weed[k]=0}
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(ok(k)&&gVN(x*.3,y*.3,301)>.68&&rn()<.3)G.grass[k]=1}/* tufts here and there */
  for(const R of G.rocks){if(R.edge&&rn()<.6)continue;if(rn()<.35)continue;const m=1+Math.floor(rn()*4);for(let i=0;i<m;i++){const x=R.x-1+Math.floor(rn()*(R.w+2)),y=R.y+R.d+Math.floor(rn()*2),k=x+y*W;if(x>=rx&&y>=ry&&x<rx+rw&&y<ry+rh&&ok(k))G.weed[k]=1+TH[Math.floor(rn()*TH.length)]}}
  if(LDG)for(const Rn of LDG.runs)for(let x=Rn.x0;x<=Rn.x1;x++){if(rn()>.08)continue;const k=x+(Rn.L[x-Rn.x0]-1)*W;if(ok(k))G.weed[k]=1+TH[Math.floor(rn()*TH.length)]}
  for(let q=0,tr=0;q<12&&tr<600;tr++){const x=rx+2+Math.floor(rn()*(rw-4)),y=ry+2+Math.floor(rn()*(rh-4));if(!ok(x+y*W))continue;for(let i=0;i<1+Math.floor(rn()*3);i++){const k=x+Math.floor(rn()*3)-1+(y+Math.floor(rn()*2))*W;if(ok(k))G.weed[k]=1+BN[Math.floor(rn()*BN.length)]}q++}}
piece('thrift',{kind:'plant',label:'Thrift (toxic pink flowers)',studio:['thrift'],drawnBy:'gDrawGrass (src/outdoors/garden-draw.js): a weed kind (GPK thrift), laid by crgPlants'});
piece('bane',{kind:'plant',label:'Bane (toxic yellow-green bells)',studio:['bane'],drawnBy:'gDrawGrass (src/outdoors/garden-draw.js): a weed kind (GPK bane), laid by crgPlants'});
// ---- the ground: bare grit, stones lying in it (each with a lit top edge and a shadow under it), 
// (16 px a tile, wrapping every 64: cells of 8 that divide it)
function crgGroundTex(x,y,S){const h=(a,b,c)=>ghs(((a%S)+S)%S,((b%S)+S)%S,c),cx=Math.floor(x/8),cy=Math.floor(y/8);/* quiet (owner, Dec 11: hard to tell ground from rock): flat dark grit, a few small stones */
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X0=cx+a,Y0=cy+b;if(h(X0,Y0,51)>.14)continue;const px=X0*8+2+h(X0,Y0,52)*4,py=Y0*8+2+h(X0,Y0,53)*4,r=.9+h(X0,Y0,54)*.8,ex=(x+.5-px)/(r*1.3),ey=(y+.5-py)/r,d=ex*ex+ey*ey;
    if(d<1)return ey<-.3?[30,28,33]:[16,15,18];if(d<1.8&&ey>.5)return[3,3,4]}
  return[8,8,10]}
// ---- streams (owner, Dec 11: "more of the environment here needs to be cut up by streams"): three streams spring from under the north crags and
// wind down the terraces into the pond, two tiles wide, falling over each ledge in a waterfall. Shallow: you wade them (wetD 1), the bugs won't
// cross them (pushWater), so they cut the terraces up. Painted as water in the floor overlay, so the forest's pool art draws them (one body of
// water with the pond); never in a break or before it, never through a ridge or the start.
function crgStreams(G,mark,rn){const[rx,ry,rw,rh]=G.rect,Q=G.lake;if(!Q||!LDG)return;const wi=2+FLOORK.indexOf('water'),bad=new Uint8Array(N),F=LDG.F,set=(x,y)=>{if(x>=0&&y>=0&&x<W&&y<H)bad[x+y*W]=1};
  for(const R of LDG.ramps)for(let y=R.y-4;y<=R.y+R.h+4;y++)for(let x=R.x0-4;x<=R.x1+4;x++)set(x,y);
  for(let k=0;k<N;k++)if(solid[k]&&!(G.creep&&G.creep[k]))for(let a=-2;a<=2;a++)set(k%W+a,(k/W)|0);
  for(let y=Math.floor(L1.start[1])-5;y<=L1.start[1]+5;y++)for(let x=Math.floor(L1.start[0])-5;x<=L1.start[0]+5;x++)set(x,y);
  const foot=Math.max(...LDG.runs.map(R=>Math.max(...R.L)+R.h));G.streams=[];
  for(let tr=0;tr<400&&G.streams.length<3;tr++){let x=rx+12+rn()*(rw-24);if(G.streams.some(S=>Math.abs(S.x0-x)<16))continue;const x0=x,T=[],WF=[];let vx=0,y=ry,ok=true;while(y<ry+rh&&G.creep&&G.creep[Math.round(x)+y*W])y++;
    for(;y<ry+rh-2&&ok;y++){if(y%3===0)vx=clamp(vx+(rn()-.5)*.7,-.5,.5);x+=vx*.6;if(y>foot)x+=(Q.x-1+(x0-G.cx)*.25-x)*.12;const ix=Math.round(x),inP=gPondD(Q,ix+1,y+.5)<1;
      for(let a=0;a<2;a++){const q=ix+a+y*W;if(ix+a<rx||ix+a>=rx+rw){ok=false;break}if(F[q]&&!LDG.RP[q]){WF.push(q);continue}if(bad[q]||solid[q]){ok=false;break}T.push(q)}if(inP)break}
    if(!ok||y>=ry+rh-2)continue;G.streams.push({x0,T,WF});for(const q of T){flOv[q]=wi;G.grass[q]=0;mark(q%W-1,(q/W)|0,3,1,0)}
    for(const q of WF){const x=q%W,y=(q/W)|0;for(const R of LDG.runs){const l=R.L[x-R.x0];if(y>l&&y<=l+R.h)(R.wf||(R.wf=new Set())).add(x-R.x0)}}}}
// a waterfall over one column of a ledge face: water sheeting down the rock in streaks that slide down, white water where it lands. Eight frames
const CRG_FALL={};function crgFall(h){if(CRG_FALL[h])return CRG_FALL[h];const H0=h*16+10,fr=[];for(let f=0;f<8;f++){const c=document.createElement('canvas');c.width=16;c.height=H0;const g=c.getContext('2d');
    for(let y=0;y<H0;y++)for(let x=0;x<16;x++){const ph=((y-f*3+Math.floor(ghs(x,0,61)*24))%12+12)%12,foot=y>H0-7;let C=ph<2?'#3c4aa0':ph<5?'#1e2a6a':'#0c1238';if(foot)C=(x+y+f)%3?'#5a6ac0':'#2a3a8a';if(y<3)C='#1e2a6a';g.fillStyle=C;g.fillRect(x,y,1,1)}fr.push(c)}return CRG_FALL[h]=fr}
function crgFallDraw(R,ci,l,dx,u){const fr=crgFall(R.h),c=fr[Math.floor(t*12)%8],x=Math.round(dx)+ci*16*u,y=Math.round(Y(l+1))-3*u;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,0,0,16,c.height,x,y,16*u,c.height*u);ctx.restore()}
piece('stream',{kind:'terrain',label:'Stream (crags)',studio:['crag_stream'],drawnBy:'gDrawPools (src/outdoors/pools.js): water in the floor overlay laid by crgStreams; its waterfalls crgFallDraw over the ledge faces'});
