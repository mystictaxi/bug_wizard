// CRAGS (test map, Dec 11; owner: "a more rocky mountainous region with a pond nestled in it. Craggy formations with dead trees and gnarly
// roots. Toxic looking flowers and lichen. Very little grass just tufts here and there. Different elevations made into a maze that lead us down
// to the pond where Worb is."). It replaces the peat bog test, which read as the forest with its colours swapped (owner, Dec 11).
// The forest's builder and rules (gardenLayout/gardenProps with gard.crag), with its own ground and art:
//  - terraces stepping down from north to south (crgGen; the forest's ledge code, LDG). The lips are sheer, so you can't hop down (LDG.nd).
//    The only way between terraces is a break in the rock. Each lip has two breaks: one leads on down, the other into a dead-end pocket
//    walled off by a crag ridge. So the way down to the pond winds side to side like a maze.
//  - crags: jagged grey slabs and spires crusted with orange lichen (gCragArt), in ridges, in clusters, and packed round the edge
//  - dead stumps: bleached grey-white, splintered stems fanning up out of a spread of gnarly roots (gStumpArt)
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
    const C=edge?CRG_K:lc?CRG_LCH[L[q]>150?1:0]:CRG_R[L[q]<t1?0:L[q]<t2?1:2];O[q*4]=C[0];O[q*4+1]=C[1];O[q*4+2]=C[2];O[q*4+3]=255}og.putImageData(oi,0,0);return c._cf=o}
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
// ---- a dead stump (owner's reference: a bleached stump with gnarly roots): a crown of roots swelling out of the ground, splintered stems fanning
// up out of it, each with its grain and a jagged broken top (never a cut disc), the roots twisting out over the ground all round, the back ones
// first. Bleached grey-white wood, a speck of lichen. As tall as the player or a head taller; a few are the size of a small dead tree.
function gStumpArt(R){if(R.sart)return R.sart;const rn=gRng(R.sd),big=!!R.big,W0=56,H0=big?64:50,cx=W0/2,by=H0-8;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int8Array(W0*H0).fill(-1),Z=new Float32Array(W0*H0).fill(-1e9);
  const put=(x,y,k,z)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;if(z<Z[q])return;Z[q]=z;T[q]=k};
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)};
  // a root: out from the crown over the ground (lifting off it near the crown), wandering, tapering, forking once
  const root=(a,len,th,z0)=>{let x=cx+Math.cos(a)*5,y=by-2+Math.sin(a)*2,an=a;for(let s=0;s<len;s++){const f=s/len,w=Math.max(.6,th*(1-f*.8)),lift=Math.max(0,3*(1-f*2.2));an+=(hs(s,a*9,1)-.5)*.5;x+=Math.cos(an);y+=Math.sin(an)*.5;
      const zz=z0+Math.sin(an)*10;for(let e=-w;e<=w;e+=.5){const k=e<-w*.3?3:e>w*.4?1:2;put(x,y-lift+e*.6,s>len-3?1:k,zz)}if(s===Math.floor(len*.5)&&hs(a*7,1,2)<.6){const b=an+(hs(a,2,3)<.5?-.7:.7);let x2=x,y2=y,a2=b;for(let q=0;q<len*.4;q++){a2+=(hs(q,a,4)-.5)*.5;x2+=Math.cos(a2);y2+=Math.sin(a2)*.5;put(x2,y2,q%3?2:1,zz)}}}};
  const nR=7+Math.floor(rn()*4);for(let i=0;i<nR;i++){const a=i/nR*6.283+rn()*.4;root(a,(big?11:8)+rn()*9,1.6+rn()*1.2,Math.sin(a)*5)}
  // the crown: a knotted swelling where the stems meet the roots
  for(let y=-7;y<=1;y++)for(let x=-10;x<=10;x++){const e=Math.pow(Math.abs(x)/10,2)+Math.pow((y+3)/5,2);if(e>1+(gVN(x*.4,y*.4,R.sd&63)-.5)*.5)continue;put(cx+x,by+y-1,x<-3?3:x>4?1:(hs(x,y,5)<.15?1:2),y)}
  // the stems: fanning up and out, splintered at the top
  const nS=3+Math.floor(rn()*3);for(let i=0;i<nS;i++){const f=nS>1?i/(nS-1)-.5:0,x0=cx+f*12+(rn()-.5)*3,lean=f*(.35+rn()*.25)+(rn()-.5)*.12,hh=(big?34:20)+rn()*(big?18:12)-Math.abs(f)*8,w=2.2+rn()*1.4,z=1+Math.abs(f)*-2+rn();
    for(let s=0;s<hh;s++){const t=s/hh,xc=x0+lean*s+Math.sin(s*.3+i)*.4,ww=w*(1-t*.25);const sp=t>.8?Math.floor(hs(i,Math.floor(xc),6)*3):0;/* the splintered top: ragged spikes */
      for(let e=-ww;e<=ww;e+=.5){if(t>.86&&hs(Math.round(e*2),i,7)>(1-t)*5)continue;const k=e<-ww*.35?3:e>ww*.45?1:((Math.round(xc+e)+i)%3===0&&hs(s>>1,i,8)<.6?1:2)/* the grain */;put(xc+e,by-6-s-sp*(e>0?1:0),k,5+z)}}}
  // lichen specks
  for(let q=0;q<W0*H0;q++)if(T[q]>=2&&hs(q%W0,(q/W0)|0,9)<.025)T[q]=10;
  for(let q=0;q<W0*H0;q++){if(T[q]<0){const x=q%W0,y=(q/W0)|0;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const C=T[q]===10?CRG_LCH[0]:CRG_BN[T[q]],p=q*4;D[p]=C[0];D[p+1]=C[1];D[p+2]=C[2];D[p+3]=255}
  g.putImageData(id,0,0);let ty=H0;for(let q=0;q<W0*H0;q++)if(D[q*4+3]){ty=(q/W0)|0;break}return R.sart={c,W0,H0,ay:by-3,hz:H0-ty-8}}
piece('dead_stump',{kind:'prop',label:'Dead stump (bleached, gnarly roots)',studio:['dead_stump'],art:gStumpArt,drawnBy:'gDrawCrag (src/outdoors/crags.js) with stump:1; placed by crgRocks, gard.stumps lists them'});
// ---- the crags' crag clusters and stumps (in the boulders' place in gardenProps): never in a break or before it, never within 4 of the start
function crgRocks(G,free,mark,solidify,rn){const[rx,ry,rw,rh]=G.rect,near=(x,y,r)=>Math.hypot(x-L1.start[0],y-L1.start[1])<r;
  for(let q=0,tr=0;q<18&&tr<1500;tr++){const S=CRG_SIZES[Math.floor(rn()*CRG_SIZES.length)],w=S[0],d=S[1],x=rx+2+Math.floor(rn()*(rw-4-w)),y=ry+2+Math.floor(rn()*(rh-4-d));if(near(x+w/2,y+d/2,5)||!free(x,y,w,d,1,true))continue;
    if(G.rocks.some(R=>!R.edge&&Math.hypot(R.x+R.w/2-x-w/2,R.y+R.d/2-y-d/2)<7))continue;solidify(x,y,w,d);mark(x,y,w,d,2);G.rocks.push({x,y,w,d,crag:1,ht:16+Math.floor(rn()*(d>1?26:14)),sd:(rn()*1e9)>>>0});q++}
  for(let q=0,tr=0;q<9&&tr<1500;tr++){const x=rx+3+Math.floor(rn()*(rw-6)),y=ry+3+Math.floor(rn()*(rh-6));if(near(x,y,4)||!free(x-1,y-1,4,3,0,true))continue;if(G.rocks.some(R=>R.stump&&Math.hypot(R.x-x,R.y-y)<12))continue;
    solidify(x,y,2,1);mark(x-1,y-1,4,3,1);G.rocks.push({x,y,w:2,d:1,stump:1,big:rn()<.35?1:0,sd:(rn()*1e9)>>>0});q++}}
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
function crgGroundTex(x,y,S){const h=(a,b,c)=>ghs(((a%S)+S)%S,((b%S)+S)%S,c),cx=Math.floor(x/8),cy=Math.floor(y/8);
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X0=cx+a,Y0=cy+b;if(h(X0,Y0,51)>.42)continue;const px=X0*8+1+h(X0,Y0,52)*6,py=Y0*8+1+h(X0,Y0,53)*6,r=1.2+h(X0,Y0,54)*1.8,ex=(x+.5-px)/(r*1.3),ey=(y+.5-py)/r,d=ex*ex+ey*ey;
    if(d<1){return ey<-.45||(ex<-.6&&ey<0)?[52,49,56]:ey>.55?[16,15,18]:[30,28,33]}if(d<1.6&&ey>.6)return[3,3,4]}/* a stone: lit top, dark foot, its shadow on the grit */
  const f=h(x,y,56);if(f<.05)return[3,3,4];if(f>.95)return[22,21,24];return[10,10,12]}
