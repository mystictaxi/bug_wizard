// FUNGAL HIGHLANDS (look test, Dec 15). Pale porous rock grown by the fungus: blobby masses full of round holes you see straight through,
// pocked all over, crusted with rings of orange lichen; vent chimneys standing out of it. Drawn like the crags (four flat steps, black outline,
// lichen kept orange) so the game's darkness, torchlight and NES pass treat it like any other rock.
const HL_R=[[52,20,40],[110,44,84],[176,84,136],[222,140,176]],HL_VN=[[40,16,36],[86,34,70],[140,64,108],[190,110,150]];
function gBoneArt(R){if(R.cart)return R.cart;const rn=gRng(R.sd),fw=R.w*16,fd=R.d*16,hm=R.ht||48,W0=fw+16,H0=fd+hm+16,cx=W0/2,gy=H0-6-fd/2;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int8Array(W0*H0).fill(-1);
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)};
  // the lobes: a column of swellings from the foot up, a few hung off the sides; the holes go clean through
  const L=[],Hh=[],n=3+Math.round(hm/22);for(let i=0;i<n;i++){const t=i/(n-1),rx=fw*(.34+.16*rn())*(1-t*.35),ry=Math.max(7,hm/n*(.8+.4*rn()));L.push([cx+(rn()-.5)*fw*.35,gy-t*(hm-ry*.6),rx,ry])}
  for(let i=0,m=1+Math.round(rn()*2);i<m;i++){const b=L[1+Math.floor(rn()*(n-1))];L.push([b[0]+(rn()<.5?-1:1)*b[2]*.8,b[1]+(rn()-.3)*8,b[2]*.55,b[3]*.7])}
  for(let i=0,m=R.holes??(2+Math.floor(rn()*2));i<m;i++){const b=L[Math.min(L.length-1,Math.floor(rn()*L.length))],r=Math.min(b[2],b[3])*(.5+rn()*.25);Hh.push([b[0]+(rn()-.5)*b[2]*.5,b[1]+(rn()-.5)*b[3]*.4,r,r*1.15])}
  const inE=(x,y,e)=>((x-e[0])/e[2])**2+((y-e[1])/e[3])**2<=1;
  const inside=(x,y)=>L.some(e=>inE(x,y,e))&&!Hh.some(h=>inE(x,y,h));
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){if(!inside(x,y))continue;const q=x+y*W0;
    let k=2;for(const e of L)if(inE(x,y,e)&&!inE(x+e[2]*.3,y+e[3]*.3,[e[0],e[1],e[2]*1.02,e[3]*1.02])){/* the far, shaded side of a swelling */}
    const sh=L.some(e=>inE(x,y,e)&&!inE(x-e[2]*.3,y-e[3]*.3,[e[0],e[1],e[2]*1.02,e[3]*1.02])&&!L.some(f=>f!==e&&f[1]<e[1]&&inE(x,y,f)));if(sh)k=1;
    if(!inside(x-1,y-1)&&k===2)k=3;/* the crest catching the light */
    for(const h of Hh){const d=((x-h[0])/h[2])**2+((y-h[1])/h[3])**2;if(d<1.9&&y<h[1])k=0/* the hole's far wall going in */}
    if(hs(x>>1,y>>1,9)<.018)k=0;/* pits */
    if(y>gy+fd*.35)k=Math.max(0,k-1);T[q]=k}
  // the outline
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(T[q]>=0)continue;if((x>0&&T[q-1]>=0&&T[q-1]!==-2)||(x<W0-1&&T[q+1]>=0&&T[q+1]!==-2)||(y>0&&T[q-W0]>=0&&T[q-W0]!==-2)||(y<H0-1&&T[q+W0]>=0&&T[q+W0]!==-2))T[q]=-2}
  // lichen: rings, only their rims grown, a dot or two inside
  for(let i=0,m=R.lichen??(2+Math.floor(rn()*3));i<m;i++){const b=L[Math.floor(rn()*L.length)],lx=b[0]+(rn()-.5)*b[2],ly=b[1]+(rn()-.2)*b[3]*.6;
    for(let j=0;j<4;j++){const ex=lx+(rn()-.5)*16,ey=ly+(rn()-.5)*10,r=4+rn()*5;for(let y=Math.floor(ey-r-2);y<=ey+r+2;y++)for(let x=Math.floor(ex-r-2);x<=ex+r+2;x++){if(x<0||y<0||x>=W0||y>=H0)continue;const q=x+y*W0;if(T[q]<1)continue;const d=Math.hypot(x-ex,(y-ey)*1.3);if(d<=r&&d>r-2.2||d<r*.35&&hs(x>>1,y>>1,5)<.5)T[q]=10+(hs(x,y,6)<.6?1:0)}}}
  for(let q=0;q<W0*H0;q++){if(T[q]===-1)continue;const C=T[q]===-2?CRG_K:T[q]>=10?CRG_LCH[T[q]-10]:HL_R[T[q]];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:gy,hz:hm+4}}
// a vent chimney: stacked lumps narrowing to an open mouth
function gVentArt(R){if(R.cart)return R.cart;const rn=gRng(R.sd),hm=R.ht||52,W0=40,H0=hm+22,cx=W0/2,gy=H0-8;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int8Array(W0*H0).fill(-1);
  const L=[];for(let i=0;i<8;i++){const t=i/7;L.push([cx+Math.sin(i*1.7+R.sd)*2.5,gy-t*hm,13-8*t,6-1.5*t])}
  const inE=(x,y,e)=>((x-e[0])/e[2])**2+((y-e[1])/e[3])**2<=1,top=L[7];
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;let hit=-1;for(let i=L.length-1;i>=0;i--)if(inE(x,y,L[i])){hit=i;break}if(hit<0)continue;const e=L[hit];
    let k=inE(x+e[2]*.35,y+e[3]*.5,e)?2:1;if(y>e[1]+e[3]*.45)k=0;if(x<e[0]-e[2]*.5&&k)k=3;if(hit===7&&((x-top[0])/(top[2]*.6))**2+((y-top[1]+1)/(top[3]*.6))**2<=1)k=-3;T[q]=k}
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(T[q]!==-1)continue;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0))T[q]=-2}
  for(let q=0;q<W0*H0;q++){if(T[q]===-1)continue;const C=T[q]<=-2?CRG_K:HL_VN[T[q]];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:gy,hz:hm+6}}
// lichen on the ground: big rings, only their rims grown, blobs and dots inside and round about (the reference: Xanthoria on slate)
function gLichenArt(R){if(R.cart)return R.cart;const rn=gRng(R.sd),W0=R.w*16,H0=R.d*16,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int8Array(W0*H0).fill(-1);
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)};
  const rings=[];let x=W0*.3,y=H0*.5;for(let i=0;i<(R.n||6);i++){const r=9+rn()*9;rings.push([x,y,r]);const a=rn()*6.283;x=Math.max(r,Math.min(W0-r,x+Math.cos(a)*r*1.5));y=Math.max(r*.7,Math.min(H0-r*.7,y+Math.sin(a)*r));}
  for(const[ex,ey,r]of rings)for(let yy=Math.floor(ey-r);yy<=ey+r;yy++)for(let xx=Math.floor(ex-r-2);xx<=ex+r+2;xx++){if(xx<0||yy<0||xx>=W0||yy>=H0)continue;const d=Math.hypot(xx-ex,(yy-ey)*1.35)+(hs(xx>>1,yy>>1,3)-.5)*1.6,q=xx+yy*W0;
    if(d<=r&&d>r-2.6)T[q]=hs(xx,yy,6)<.7?1:0;else if(d<r*.3&&hs(xx>>1,yy>>1,5)<.35)T[q]=0}
  for(let i=0;i<W0*H0/90;i++){const q=Math.floor(rn()*W0*H0);if(T[q]<0)T[q]=rn()<.5?1:0}
  for(let q=0;q<W0*H0;q++){if(T[q]<0)continue;const C=CRG_LCH[T[q]];D[q*4]=C[0];D[q*4+1]=C[1];D[q*4+2]=C[2];D[q*4+3]=255}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:H0/2,hz:1}}
// look test: lay a few pieces round a spot in whatever outdoor map is open (used by tools/capture/recipes/highlands-look.json)
function hlLookTest(x,y,list){const G=gard;if(!G)return;G.rocks=G.rocks.filter(R=>!R.hl);for(const o of list){const R=Object.assign({x:Math.floor(x+o[1]),y:Math.floor(y+o[2]),crag:1,hl:1,sd:o[5]||7},o[0]==='vent'?{vent:1,w:2,d:1,ht:o[3]}:o[0]==='lichen'?{lich:1,w:o[3],d:o[4],n:o[6]}:{bone:1,w:o[3],d:o[4],ht:o[6]});G.rocks.push(R)}}
