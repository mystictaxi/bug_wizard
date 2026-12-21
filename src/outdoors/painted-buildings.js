// PAINTED MAPS' BUILDINGS (the map editor's Building kit): a footprint painted on layer bd (building n = n), its settings in paint.blds[n-1]:
//   {name, wh wall height in tiles (2..6; a storey is BLD.floor tiles), wall 'stone'|'plank'|'plaster' (or wimg, his own PNG), roof
//    'pitched'|'flat'|'cone'|'collapsed'|'none', rm 'slate'|'thatch'|'tile' (or rimg), weather 0..1 (ivy, moss, cracks, rubble),
//    auto (dressed by the wall rhythm rule), dec [{k, x world column, f storey}] wall decorations, parts [{k 'chimney'|'balcony'|'porch'|'stairs', x, f}]}
// Drawn the 3/4 way the walls are: the roof seen from above, lifted by the wall's height, and the south face below it, a tile column at a time in
// its own row (gBlit, lit like every standing thing). Solid where it stands; doors are shut (they open with the events kit). In the tilted view
// each footprint tile is a block as tall as the wall (tglHeights: bldH), its faces and top the picture drawn here, standing whole: a building
// between him and the camera opens the see-through circle round him (tilt-gl.js) rather than being cut down like a castle wall.
const BLD={floor:3/* tiles a storey */,wh:3,lip:2/* px of eave shadow under the roof's edge */,
  WALL:{stone:['#0b0e26','#1b2050','#262d68','#141838'],plank:['#0e0906','#2a1c12','#3a281a','#4a3422'],plaster:['#0e0d12','#2a2e44','#363a52','#20140c']},
  ROOF:{slate:['#0a0c18','#14182c','#202844','#2e3a5c'],thatch:['#100c06','#2a2414','#3e3420','#56482a'],tile:['#120808','#2a1414','#43201c','#5a2c24']},
  IVY:['#0a140c','#16301a','#2a4a24','#3e6230']};
const bldRng=s=>{let a=s>>>0||1;return()=>{a=Math.imul(a^a>>>15,2246822507)^Math.imul(a^a>>>13,3266489909);a^=a>>>16;return(a>>>0)/4294967296}};
// ---- the built-in surfaces, 64 px square, repeating (exported like any piece's picture, and his own PNG can stand in for them)
function bldWallTex(k){const C=bldWallTex.c||(bldWallTex.c={});if(C[k])return C[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),P=BLD.WALL[k]||BLD.WALL.stone,rn=bldRng(k.length*977+13),px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  if(k==='plank'){for(let x=0;x<64;x+=4){px(x,0,4,64,P[1]);px(x,0,1,64,P[0]);px(x+1,0,1,64,P[rn()<.5?2:3]);for(let y=0;y<64;y++)if(rn()<.06)px(x+2,y,1,1,P[0])}for(let i=0;i<6;i++)px(Math.floor(rn()*16)*4+2,Math.floor(rn()*64),1,2,P[0])/* nail holes, knots */}
  else if(k==='plaster'){px(0,0,64,64,P[1]);for(let i=0;i<220;i++)px(Math.floor(rn()*64),Math.floor(rn()*64),1,1,rn()<.5?P[2]:P[0]);/* the timber frame: posts, a rail, a brace */for(const x of[0,31])px(x,0,3,64,P[3]);px(0,30,64,3,P[3]);for(let i=0;i<28;i++)px(3+i,3+i,2,2,P[3]);for(const x of[0,31])px(x,0,1,64,P[0])}
  else{for(let r=0;r<8;r++){const o=(r&1)*8;for(let b=-1;b<4;b++){const x=b*16+o,y=r*8;px(x,y,16,8,P[0]);px(x+1,y+1,14,6,P[1]);px(x+1,y+1,14,1,P[2]);if(rn()<.3)px(x+2+Math.floor(rn()*11),y+2+Math.floor(rn()*4),2,1,P[3])}}}
  return C[k]=c}
function bldRoofTex(k){const C=bldRoofTex.c||(bldRoofTex.c={});if(C[k])return C[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),P=BLD.ROOF[k]||BLD.ROOF.slate,rn=bldRng(k.length*131+7),px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  px(0,0,64,64,P[1]);if(k==='thatch'){for(let i=0;i<500;i++){const x=Math.floor(rn()*64),y=Math.floor(rn()*64);px(x,y,1,2+Math.floor(rn()*3),P[rn()<.4?3:rn()<.6?2:0])}for(let y=0;y<64;y+=8)px(0,y,64,1,P[0])}
  else{const bw=k==='tile'?6:8;for(let r=0;r<16;r++){const o=(r&1)*bw/2;for(let x=-bw;x<64;x+=bw){px(x+o,r*4,bw,4,P[0]);px(x+o+1,r*4,bw-2,3,P[rn()<.25?2:1]);px(x+o+1,r*4,bw-2,1,P[k==='tile'?3:2])}}}
  return C[k]=c}
const bldSrcW=B=>B.wimg&&pmImg(B.wimg)||bldWallTex(B.wall||'stone'),bldSrcR=B=>B.rimg&&pmImg(B.rimg)||bldRoofTex(B.rm||'slate');
// ---- wall decorations: little pictures snapped to a tile column and a storey, never stretched. lift: art px from the storey's floor to its foot
const BLD_DEC={door:{w:16,h:34,lift:0}/* taller than him: only doorways and walls go past his hood */,window:{w:12,h:16,lift:17},stained:{w:12,h:16,lift:17},broken:{w:12,h:16,lift:17},shutters:{w:18,h:16,lift:17},sign:{w:16,h:9,lift:30},crack:{w:12,h:14,lift:6},vent:{w:8,h:5,lift:40},lantern:{w:5,h:9,lift:22}};
function bldDecArt(k,B){const K=k+(k==='door'||k==='shutters'?B.wall:'');const C=bldDecArt.c||(bldDecArt.c={});if(C[K])return C[K];
  if(k.startsWith('c:')){const Q=pcFind(gard,k.slice(2)),I=Q&&pmImg(Q.img);if(!I)return null;if(C[K]&&C[K].u===Q.img)return C[K];const c=document.createElement('canvas');c.width=I.naturalWidth;c.height=I.naturalHeight;const g=c.getContext('2d');g.drawImage(I,0,0);const id=g.getImageData(0,0,c.width,c.height),D=id.data;for(let q=0;q<D.length;q+=4)if(D[q]>240&&D[q+1]<16&&D[q+2]>240){D[q]=3;D[q+1]=4;D[q+2]=10;D[q+3]=255}/* his hole colour: the dark inside */g.putImageData(id,0,0);return C[K]={c,w:c.width,h:c.height,lift:Q.lift??12,u:Q.img}}
  const S=BLD_DEC[k];if(!S)return null;const c=document.createElement('canvas');c.width=S.w;c.height=S.h;const g=c.getContext('2d'),px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},Wd=['#0e0906','#2a1c12','#3a281a','#4a3422'],St=BLD.WALL.stone,K0='#03040a';
  if(k==='door'){/* shut: planks under a rounded head, two iron bands, a ring */px(0,3,16,31,St[0]);px(2,1,12,3,St[0]);px(4,0,8,1,St[0]);px(1,4,14,30,Wd[1]);px(3,2,10,2,Wd[1]);for(let x=4;x<15;x+=3)px(x,3,1,31,Wd[0]);px(1,4,1,30,Wd[3]);for(const y of[9,27])px(1,y,14,1,'#2a2a34');px(11,18,2,2,'#4a4a58');px(0,3,1,31,St[2])}
  else if(k==='window'||k==='stained'||k==='broken'){/* a deep opening, its reveal, the sill stone out below */px(0,1,12,14,St[0]);px(2,0,8,1,St[0]);px(1,2,10,12,K0);px(3,1,6,1,K0);px(1,2,1,12,St[3]);px(5,1,2,13,St[3]);px(1,8,10,1,St[3]);px(0,14,12,2,St[2]);px(0,15,12,1,St[0]);
    if(k==='stained'){const G=['#3a1c34','#1c2c4a','#2c3a1c','#4a3414'];for(let y=2;y<14;y++)for(let x=2;x<11;x++)if(x!==5&&x!==6&&y!==8)px(x,y,1,1,G[((x>>1)+(y>>1))&3])}
    if(k==='broken'){px(7,3,3,3,St[1]);px(2,10,2,3,St[1]);px(8,11,2,2,St[0])}}
  else if(k==='shutters'){px(3,0,12,15,St[0]);px(4,1,10,13,K0);px(4,7,10,1,St[3]);for(const x of[0,15]){px(x,0,3,15,Wd[1]);px(x,0,1,15,Wd[0]);px(x,4,3,1,Wd[0]);px(x,10,3,1,Wd[0])}px(3,14,12,2,St[2])}
  else if(k==='sign'){px(7,0,1,2,Wd[0]);px(0,2,16,7,Wd[0]);px(1,3,14,5,Wd[2]);px(3,5,10,1,Wd[0])}
  else if(k==='crack'){let x=6,y=0;for(;y<14;y++){px(x,y,1,1,K0);if(y%3===2)x+=y%2?1:-1;if(y===6){px(x+1,y,1,1,K0);px(x+2,y+1,1,1,K0);px(x+3,y+1,1,1,K0)}}}
  else if(k==='vent'){px(0,0,8,5,St[0]);for(let x=1;x<7;x+=2)px(x,1,1,3,K0)}
  else if(k==='lantern'){px(2,0,1,2,'#3a3a46');px(0,2,5,6,'#2a2a34');px(1,3,3,4,'#121218')/* unlit */;px(1,8,3,1,'#2a2a34')}
  return C[K]={c,w:c.width,h:c.height,lift:S.lift}}
// the wall rhythm rule: a door in the middle of the longest stretch of the south face, then each storey's windows spread so the gaps between
// them and at the stretch's ends are even, snapped to whole tile columns
function bldAuto(B){const out=[],runs=[];let r=null;for(let x=B.x0;x<=B.x1;x++){const s=B.south[x];if(s!=null&&r&&r.ys===s&&r.x1===x-1)r.x1=x;else if(s!=null){r={x0:x,x1:x,ys:s};runs.push(r)}}
  if(!runs.length)return out;const L=runs.reduce((a,b)=>b.x1-b.x0>a.x1-a.x0?b:a),dx=Math.floor((L.x0+L.x1)/2);out.push({k:'door',x:dx,f:0});if(B.wh>=3)out.push({k:'lantern',x:Math.min(L.x1,dx+1),f:0});
  const fl=Math.max(1,Math.floor(B.wh/BLD.floor+.34));for(let f=0;f<fl;f++)for(const R of runs){const len=R.x1-R.x0+1;let cols=[];for(let x=R.x0;x<=R.x1;x++)if(!(f===0&&R===L&&Math.abs(x-dx)<=1))cols.push(x);const n=Math.min(cols.length,Math.max(0,Math.floor((len+1)/3)-(f===0&&R===L?1:0)));
    const pk=new Set();for(let i=0;i<n;i++){const t=R.x0+(i+1)*len/(n+1)-.5;let b=null;for(const x of cols)if(!pk.has(x)&&(b==null||Math.abs(x-t)<Math.abs(b-t)))b=x;if(b!=null){pk.add(b);out.push({k:f===0&&B.wall==='plank'?'shutters':'window',x:b,f})}}}
  return out}
// ---- laid: the footprints, solid; each building's shape, south edge and column pieces
function pmBldLay(G,mark){const A=G.pL&&G.pL.bd;G.bldA=[];G.bldH=null;if(!A||!A.some(v=>v))return;G.bldH=new Float32Array(N);const S=G.pm.blds||[];
  S.forEach((o,i)=>{const cells=[];for(let k=0;k<N;k++)if(A[k]===i+1)cells.push(k);if(!cells.length)return;const B={...o,i,wh:Math.max(1,Math.min(8,o.wh||BLD.wh)),M:new Set(cells),x0:1e9,y0:1e9,x1:-1,y1:-1,south:{},seg:[],sd:(i*7919+cells[0])>>>0};
    for(const k of cells){const x=k%W,y=(k/W)|0;B.x0=Math.min(B.x0,x);B.y0=Math.min(B.y0,y);B.x1=Math.max(B.x1,x);B.y1=Math.max(B.y1,y);solid[k]=11;G.grass[k]=0;if(G.weed)G.weed[k]=0;G.bldH[k]=B.wh;mark(x,y,1,1,1)}
    for(let x=B.x0;x<=B.x1;x++){let ya=null;for(let y=B.y0;y<=B.y1+1;y++){const on=B.M.has(x+y*W);if(on&&ya==null)ya=y;if(!on&&ya!=null){B.seg.push({x,ya,ys:y-1});B.south[x]=Math.max(B.south[x]??-1,y-1);ya=null}}}
    for(let x=B.x0;x<=B.x1;x++)for(let y=B.y1+1;y<=B.y1+2&&y<H;y++){const k=x+y*W;if(B.south[x]!=null&&!solid[k]){G.grass[k]=Math.min(G.grass[k],1);if(G.weed)G.weed[k]=0}}/* short turf at the foot: nothing tall in front of the doors */
    mark(B.x0,B.y1+1,B.x1-B.x0+1,3,0)/* no tree right in front of it */;B.decs=(B.auto!==0?bldAuto(B):[]).concat(B.dec||[]);G.bldA.push(B)})}
// ---- the picture: the whole building once, in art px: its top-left is world (x0, y0 - wh)
function bldArt(B){if(B.art)return B.art;const wh=B.wh,Wc=(B.x1-B.x0+1)*16,Hc=(B.y1-B.y0+1+wh)*16,c=document.createElement('canvas');c.width=Wc;c.height=Hc;const g=c.getContext('2d'),rn=bldRng(B.sd),wt=bldSrcW(B),rt=bldSrcR(B),on=(x,y)=>B.M.has(x+y*W),
    px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},tile=(src,x,y,w,h,ox,oy)=>{const tw=src.width||src.naturalWidth,th=src.height||src.naturalHeight;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let yy=y-((oy%th)+th)%th;yy<y+h;yy+=th)for(let xx=x-((ox%tw)+tw)%tw;xx<x+w;xx+=tw)g.drawImage(src,xx,yy);g.restore()},
    shade=(x,y,w,h,a)=>{if(a>0){g.fillStyle=`rgba(2,3,10,${a})`;g.fillRect(x,y,w,h)}},WP=BLD.WALL[B.wall]||BLD.WALL.stone,K0='#03040a',w8=Math.max(0,Math.min(1,B.weather||0));
  const ew=B.x1-B.x0+1,eh=B.y1-B.y0+1,ridgeEW=ew>=eh,rc=ridgeEW?(B.y0+B.y1+1)/2:(B.x0+B.x1+1)/2,cx=(B.x0+B.x1+1)/2,cy=(B.y0+B.y1+1)/2,rf=B.roof||'pitched';
  // the roof (or the open top), cell by cell, a pixel's shade by the roof's slope
  for(const k of B.M){const x=k%W,y=(k/W)|0,ox=(x-B.x0)*16,oy=(y-B.y0)*16;
    if(rf==='none'){px(ox,oy,16,16,K0);continue}
    tile(rt,ox,oy,16,16,x*16,y*16);
    for(let q=0;q<16;q++)for(let p=0;p<16;p+=1){const wx=x+(p+.5)/16,wy=y+(q+.5)/16;let a=0;
      if(rf==='pitched'||rf==='collapsed'){const d=ridgeEW?wy-rc:wx-rc;a=ridgeEW?(d<0?.45:0):(d<0?.3:.08);if(Math.abs(d)<1/16)a=-1}
      else if(rf==='cone'){const dx=wx-cx,dy=wy-cy,r=Math.hypot(dx,dy);a=.35-.35*Math.max(0,dy/(r||1))+(r%.5<.07?.25:0);if(r<.12)a=-1}
      else if(rf==='flat')a=.3;
      if(a<0){px(ox+p,oy+q,1,1,(BLD.ROOF[B.rm]||BLD.ROOF.slate)[3])}else if(a>0&&(a*16>PMG_B[(p&3)+(q&3)*4]))px(ox+p,oy+q,1,1,(BLD.ROOF[B.rm]||BLD.ROOF.slate)[0])}
    // eaves: a dark edge where the roof ends; a flat roof's parapet, an open top's wall heads
    for(const[d,ex,ey,ew2,eh2]of[[-W,0,0,16,1],[W,0,15,16,1],[-1,0,0,1,16],[1,15,0,1,16]])if(!B.M.has(k+d)){if(rf==='flat'||rf==='none'){px(ox+ex*(ew2>1?0:1),oy+ey*(eh2>1?0:1),ew2>1?16:3,eh2>1?16:3,WP[2]);px(ox+ex,oy+ey,ew2,eh2,WP[0])}else px(ox+ex,oy+ey,ew2,eh2,K0)}
    if(rf==='collapsed'&&gVN(x*.9,y*.9,B.sd%997)>.55){/* fallen in: the dark inside, a beam or two across it */px(ox+2,oy+2,12,12,K0);px(ox+1,oy+4,2,8,K0);const Wd=BLD.WALL.plank;for(let i=0;i<14;i++)px(ox+1+i,oy+3+Math.floor(i*.6),2,2,Wd[2])}
    if(w8>0&&(rf!=='none')){for(let i=0;i<Math.round(w8*10);i++){const p=Math.floor(rn()*16),q=Math.floor(rn()*16),edge=!B.M.has(k+W)||!B.M.has(k-1)||!B.M.has(k+1);if(edge||rn()<.3)px(ox+p,oy+q,1+Math.floor(rn()*2),1,BLD.IVY[1+Math.floor(rn()*2)])}}/* moss */}
  // the south faces: the wall's surface, dark under the eaves, grime rising from the foot
  for(const s of B.seg){const ox=(s.x-B.x0)*16,top=(s.ys+1-B.y0)*16,hh=wh*16;tile(wt,ox,top,16,hh,s.x*16,0);px(ox,top,16,BLD.lip,K0);shade(ox,top+BLD.lip,16,2,.5);
    for(let q=0;q<8;q++)for(let p=0;p<16;p++)if((8-q)*2>PMG_B[(p&3)+(q&3)*4]+(gVN((s.x*16+p)*.3,q*.3,41)*8))px(ox+p,top+hh-8+q,1,1,K0);/* grime */
    if(!on(s.x-1,s.ys)||B.south[s.x-1]!==s.ys)px(ox,top,1,hh,K0);if(!on(s.x+1,s.ys)||B.south[s.x+1]!==s.ys)px(ox+15,top,1,hh,K0)/* the corners */}
  // its decorations and the parts that stick out, then the weather
  const face=x=>B.seg.filter(s=>s.x===x).reduce((a,b)=>!a||b.ys>a.ys?b:a,null);
  for(const D of B.decs){const s=face(D.x);if(!s)continue;const A=bldDecArt(D.k,B);if(!A)continue;const base=(s.ys+1-B.y0)*16+wh*16-(D.f||0)*BLD.floor*16-A.lift,y=base-A.h;if(y<(s.ys+1-B.y0)*16+BLD.lip+1)continue;g.drawImage(A.c,(D.x-B.x0)*16+8-Math.floor(A.w/2),y)}
  for(const Pt of B.parts||[]){const s=face(Pt.x),xx=(Pt.x-B.x0)*16;const Wd=BLD.WALL.plank;
    if(Pt.k==='chimney'){/* on the roof over that column, a stack of the wall's stone with a black mouth */let ry=null;for(let y=B.y0;y<=B.y1;y++)if(on(Pt.x,y)){ry=(ridgeEW?Math.floor(rc)-1:y)-B.y0;break}if(ry==null)continue;const y=Math.max(0,ry*16-6);tile(wt,xx+4,y,9,16,0,0);px(xx+4,y,9,1,WP[2]);px(xx+5,y+1,7,2,K0);px(xx+4,y,1,16,K0);px(xx+12,y,1,16,K0);shade(xx+4,y+12,9,4,.5)}
    if(!s)continue;const fb=(s.ys+1-B.y0)*16+wh*16;
    if(Pt.k==='balcony'){const y=fb-(Pt.f||1)*BLD.floor*16;px(xx-6,y-2,28,4,Wd[1]);px(xx-6,y-2,28,1,Wd[3]);px(xx-6,y+2,28,1,K0);for(let p=-6;p<22;p+=4)px(xx+p,y-11,1,9,Wd[2]);px(xx-6,y-12,28,2,Wd[2]);shade(xx-6,y+3,28,3,.6)}
    else if(Pt.k==='porch'){const y=fb-30;px(xx-6,y,28,3,Wd[1]);px(xx-6,y,28,1,Wd[3]);for(const p of[-5,19]){px(xx+p,y+3,2,27,Wd[1]);px(xx+p,y+3,1,27,Wd[3])}shade(xx-4,y+3,24,4,.5)}
    else if(Pt.k==='stairs'){/* up the face to the next storey's door, beside it */const up=BLD.floor*16,n=Math.floor(up/4);for(let i=0;i<n;i++){const x=xx-10+i*2,y=fb-i*4-4;px(x,y,8,4,WP[1]);px(x,y,8,1,WP[2]);px(x,y+3,8,1,K0)}const d=bldDecArt('door',B);if(d)g.drawImage(d.c,xx+16,fb-up-d.h)}}
  if(w8>0)for(const s of B.seg){const ox=(s.x-B.x0)*16,top=(s.ys+1-B.y0)*16,hh=wh*16;
    if(gVN(s.x*.5,s.ys*.5,B.sd%991+3)<w8){/* ivy climbing from the foot */const ht=Math.round(hh*(.3+.7*w8)*(.5+.5*gVN(s.x*.8,1,B.sd%989)));for(let i=0;i<ht*2;i++){const q=hh-1-Math.floor(rn()*ht),p=Math.floor(rn()*16)+Math.round(Math.sin(q*.3)*2);if(p<0||p>15)continue;px(ox+p,top+q,1+Math.floor(rn()*2),1,BLD.IVY[q>hh-ht/2?1+Math.floor(rn()*3):Math.floor(rn()*3)])}}
    if(rn()<w8*.6){let x=ox+3+Math.floor(rn()*10),y=top+BLD.lip+2+Math.floor(rn()*hh/3);for(let i=0;i<10+rn()*12;i++){px(x,y,1,1,K0);y++;x+=rn()<.3?(rn()<.5?-1:1):0}}/* a crack */
    if(rn()<w8){for(let i=0;i<3;i++){const p=Math.floor(rn()*13);px(ox+p,top+hh-3,3,3,WP[0]);px(ox+p+1,top+hh-3,2,1,WP[2])}}/* rubble at its foot */}
  const ok=(!B.wimg||pmImg(B.wimg))&&(!B.rimg||pmImg(B.rimg))&&B.decs.every(D=>!D.k.startsWith('c:')||bldDecArt(D.k,B));if(ok)B.art=c/* his pictures still loading: made again next time */;return c}
// a tile column of it, in that column's own row (top-down and the tilted view's ground picture)
function pmBldDrawRow(j,i0,i1){const G=gard;if(!G||!G.bldA||!G.bldA.length)return;const u=Math.max(1,Math.round(TS/16));
  for(const B of G.bldA){if(B.x1<i0-2||B.x0>i1+2)continue;let c=null;for(const s of B.seg){if(s.ys!==j||s.x<i0-1||s.x>i1+1)continue;c=c||bldArt(B);const dx=X(B.x0),dy=Y(B.y0-B.wh),bb=[(s.x-B.x0)*16,(s.ya-B.y0)*16,16,(s.ys-s.ya+1+B.wh)*16];
    gTarget(s.x,s.x+1,s.ya-B.wh,s.ys+1,1);gBlit(c,c.width,c.height,dx,dy,s.x+.5,s.ys+1,0,B.wh,B.wall!=='stone',.5,bb)}}}
// the studio's example: a clearing with three buildings (stone, plank, plaster), one of each roof, dressed by the rule
function bldDemo(){const d=edNew(40,40),Wd=d.W,lay={bd:new Uint8Array(d.W*d.H)},Z=pmDecode(d.paint.z,Wd*d.H);for(let y=PM_M+2;y<d.H-PM_M-2;y++)for(let x=PM_M+2;x<Wd-PM_M-2;x++)Z[x+y*Wd]=2;
  const put=(n,x0,y0,w,h)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)lay.bd[x+y*Wd]=n};put(1,PM_M+5,PM_M+6,7,4);put(2,PM_M+16,PM_M+6,5,5);put(3,PM_M+25,PM_M+7,4,4);
  d.paint.z=pmEncode(Z);d.paint.L={bd:pmRle(lay.bd)};d.paint.blds=[{name:'Chapel',wh:5,wall:'stone',roof:'pitched',rm:'slate',weather:.4,parts:[{k:'chimney',x:PM_M+10}]},{name:'Cottage',wh:3,wall:'plaster',roof:'collapsed',rm:'thatch',weather:.8,parts:[{k:'porch',x:PM_M+18}]},{name:'Tower',wh:6,wall:'plank',roof:'cone',rm:'tile',weather:.2,parts:[{k:'balcony',x:PM_M+26,f:1}]}];
  d.start=[PM_M+14.5,PM_M+16.5];return levelIn(d)}
piece('building',{kind:'terrain',label:'Building (map editor kit)',studio:['building'],drawnBy:'pmBldDrawRow (src/outdoors/painted-buildings.js), painted in the map editor (src/editor/ed-buildings.js)'});
