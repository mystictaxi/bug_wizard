// PAINTED GROUND TEXTURES (the map editor's Textures): pictures laid over a painted map's ground, as one sheet across the whole map (never a stamp
// per tile), where the editor painted them (paint.L.g: 0 bare, n the map's n-th texture in paint.assets.tex) and along trails given one.
//   the border between two of them wanders (value noise), rounds off at corners (the tiles' mask blurred) and mixes pixel by pixel (an ordered
//   dither): no square edges. The higher rank wins where they meet, so it creeps over the lower one. Up to 4 pictures a texture: each block of
//   the picture's own size takes one of them, some mirrored, so a big field doesn't show the same square over and over.
//   Drawn with the floor (drawGardenFloor), under everything; the tilted view takes the floor as it is drawn, so it follows.
const PMG={noise:.55/* how far the border wanders (share of a tile) */,ns:.35/* its noise scale (per tile) */,dith:.22/* how wide the pixel mix is */,rank:.06/* a higher rank's reach past the border */,trail:10/* a textured trail's rank over the painted ground */};
const PMG_B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const PMG_IMG={};/* data URL -> Image, shared with the editor */
function pmImg(u){if(!u||typeof u!=='string')return null;let I=PMG_IMG[u];if(!I){I=PMG_IMG[u]=new Image();I.onload=()=>{if(typeof edAssetsChanged==='function'&&typeof ED!=='undefined'&&ED.on)edAssetsChanged(1)};I.src=u}return I.complete&&I.naturalWidth?I:null}
// the built-in textures: drawn by the game itself
const PMG_BI={moss:{name:'Moss',fn:()=>tglFolTex()},earth:{name:'Earth clods',fn:()=>{if(PMG_BI.earth.c)return PMG_BI.earth.c;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),id=g.createImageData(32,32);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){const v=nesPebble(x,y),q=(x+y*32)*4;id.data[q]=v[0];id.data[q+1]=v[1];id.data[q+2]=v[2];id.data[q+3]=255}g.putImageData(id,0,0);return PMG_BI.earth.c=c}},
  /* a trail's own tread (any trail given no texture, Dec 21: they read as bare black ground): the earth clods worn lighter and flatter, packed
     earth between them in place of black, scattered pebbles with a lit top */
  tread:{name:'Worn tread',fn:()=>{if(PMG_BI.tread.c)return PMG_BI.tread.c;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),id=g.createImageData(32,32),D=id.data,C=[[26,22,34],[42,36,52],[58,52,74],[85,83,106]],h=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+s*37.7)*43758.5453;return v-Math.floor(v)};
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){const v=nesPebble(x,y),l=v[0]+v[1]+v[2],q=(x+y*32)*4,k=l<30?0:l<110?1:2;D.set(C[k],q);D[q+3]=255}
    for(let i=0;i<9;i++){const x=Math.floor(h(i,1,3)*30),y=Math.floor(h(i,2,5)*30);for(const[a,b,k]of[[0,0,2],[1,0,2],[0,1,1],[1,1,1],[0,-1,3]]){const q=(((x+a)&31)+((y+b)&31)*32)*4;D.set(C[k],q)}}
    g.putImageData(id,0,0);return PMG_BI.tread.c=c}}};
// a texture's pictures, ready to draw (null while an image is still loading)
function pmTexSrc(T){if(!T)return null;if(T.bi)return PMG_BI[T.bi]?[PMG_BI[T.bi].fn()]:null;const L=(T.img||[]).map(pmImg);return L.length&&L.every(Boolean)?L:null}
// the whole map's texture sheet: W*16 x H*16 pixels (null while a picture is still loading)
function pmTexBake(Wm,Hm,cellT,TX,seed){const S=16,PW=Wm*S,PH=Hm*S,NT=TX.length;if(!NT)return null;const src=TX.map(pmTexSrc);if(src.some(s=>!s))return null;
  const px=src.map(L=>L.map(I=>{const w=I.width||I.naturalWidth,h=I.height||I.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(I,0,0);return{w,h,d:g.getImageData(0,0,w,h).data}}));
  // each texture's mask, blurred a tile round (the corners round off), read between tile centres
  const B=[];for(let t=0;t<NT;t++){const M=new Float32Array(Wm*Hm);let any=0;for(let k=0;k<M.length;k++)if(cellT[k]===t+1){M[k]=1;any=1}if(!any){B.push(null);continue}
    const O=new Float32Array(Wm*Hm);for(let y=0;y<Hm;y++)for(let x=0;x<Wm;x++){let s=0,n=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const xx=x+a,yy=y+b;if(xx<0||yy<0||xx>=Wm||yy>=Hm)continue;s+=M[xx+yy*Wm]*(a||b?.6:1.6);n+=a||b?.6:1.6}O[x+y*Wm]=Math.min(1,M[x+y*Wm]*.45+s/n*.75)}B.push(O)}
  const at=(O,fx,fy)=>{const x=fx-.5,y=fy-.5,i=Math.max(0,Math.min(Wm-2,Math.floor(x))),j=Math.max(0,Math.min(Hm-2,Math.floor(y))),u=Math.max(0,Math.min(1,x-i)),v=Math.max(0,Math.min(1,y-j)),k=i+j*Wm;return(O[k]*(1-u)+O[k+1]*u)*(1-v)+(O[k+Wm]*(1-u)+O[k+Wm+1]*u)*v};
  const rk=TX.map((T,i)=>(T.rank==null?i:T.rank)+(T.trail?PMG.trail:0)),c=document.createElement('canvas');c.width=PW;c.height=PH;const g=c.getContext('2d'),id=g.createImageData(PW,PH),D=id.data,hs=(a,b,s)=>{let h=Math.imul(a*374761393+b*668265263+s*982451653,1274126177)>>>0;h^=h>>>13;return Math.imul(h,1103515245)>>>0};
  const nz=new Float32Array(NT);
  for(let ty=0;ty<Hm;ty++)for(let tx=0;tx<Wm;tx++){/* the textures that could reach this tile */const cand=new Set();for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const xx=tx+a,yy=ty+b;if(xx>=0&&yy>=0&&xx<Wm&&yy<Hm&&cellT[xx+yy*Wm])cand.add(cellT[xx+yy*Wm]-1)}if(!cand.size)continue;const C=[...cand].filter(t=>B[t]);
    for(let qy=0;qy<S;qy+=4)for(let qx=0;qx<S;qx+=4){const wx=tx+(qx+2)/S,wy=ty+(qy+2)/S;for(const t of C)nz[t]=(gVN(wx*PMG.ns,wy*PMG.ns,seed+t*31)-.5)*PMG.noise+rk[t]*PMG.rank;
      for(let oy=0;oy<4;oy++)for(let ox=0;ox<4;ox++){const X0=tx*S+qx+ox,Y0=ty*S+qy+oy,fx=X0/S,fy=Y0/S,bay=(PMG_B[(X0&3)+(Y0&3)*4]/16-.5)*PMG.dith;let best=-1,bs=.5;
        for(const t of C){const sc=at(B[t],fx,fy)+nz[t]+bay;if(sc>bs){bs=sc;best=t}}if(best<0)continue;
        const L=px[best],T=TX[best],w0=L[0].w,h0=L[0].h,bx=Math.floor(X0/w0),by=Math.floor(Y0/h0),h=hs(bx,by,best+seed),v=L[h%L.length],mx=T.flip!==0&&(h>>5)&1,my=T.flip!==0&&(h>>6)&1;
        let sx=((X0%v.w)+v.w)%v.w,sy=((Y0%v.h)+v.h)%v.h;if(mx)sx=v.w-1-sx;if(my)sy=v.h-1-sy;const s4=(sx+sy*v.w)*4;if(v.d[s4+3]<128)continue;const q=(X0+Y0*PW)*4;D[q]=v.d[s4];D[q+1]=v.d[s4+1];D[q+2]=v.d[s4+2];D[q+3]=255}}}
  g.putImageData(id,0,0);return c}
// in the game: the painted map's sheet, made once (when its pictures have loaded) and drawn with the floor
function pmGroundCells(G){const T=G.pm.assets&&G.pm.assets.tex||[],g=G.pL&&G.pL.g,A=new Uint8Array(N);let any=0;if(g)for(let k=0;k<N;k++)if(g[k]&&g[k]<=T.length){A[k]=g[k];any=1}
  const TX=T.map(t=>({...t}));for(const Ln of G.pm.lines||[]){if(Ln.k!=='trail')continue;const tk=Ln.tex!=null&&T[Ln.tex]?Ln.tex:'tread'/* no texture given: the worn tread, so every trail shows */;let ti=TX.findIndex(t=>t._tr===tk);if(ti<0){TX.push(tk==='tread'?{bi:'tread',name:'Worn tread',trail:1,_tr:tk}:{...T[tk],trail:1,_tr:tk});ti=TX.length-1}
    for(const[x,y]of pmSamples(Ln.p))for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const xx=Math.floor(x+a),yy=Math.floor(y+b);if(xx<0||yy<0||xx>=W||yy>=H)continue;const k=xx+yy*W;if(G.path[k]){A[k]=ti+1;any=1}}}
  return any?{A,TX}:null}
function pmGroundDraw(i0,i1,j0,j1){const G=gard;if(!G||!G.pm||G.txN===0)return;if(!G.txC){const q=G.txQ||(G.txQ=pmGroundCells(G)||0);if(!q){G.txN=0;return}G.txC=pmTexBake(W,H,q.A,q.TX,(G.pm.seed||1)%997);if(!G.txC)return}
  pmSheetDraw(G.txC,i0,i1,j0,j1)}
/* a sheet laid over a stretch of the floor */
function pmSheetDraw(c,i0,i1,j0,j1){ctx.save();ctx.imageSmoothingEnabled=false;const S=16,x0=Math.max(0,i0),y0=Math.max(0,j0),x1=Math.min(W-1,i1),y1=Math.min(H-1,j1);if(x1>=x0&&y1>=y0)ctx.drawImage(c,x0*S,y0*S,(x1-x0+1)*S,(y1-y0+1)*S,X(x0),Y(y0),(x1-x0+1)*TS,(y1-y0+1)*TS);ctx.restore()}
// a level indoors whose whole floor is one ground texture (L1.tex: a texture as paint.assets.tex has them), over its paving, tile by tile up to the walls
function pmFloorDraw(i0,i1,j0,j1){const T=L1&&L1.tex;if(!T||gard)return;const F=pmFloorDraw;if(F.T!==T||F.n!==N){F.T=T;F.n=N;F.c=null}if(!F.c&&!(F.c=pmTexBake(W,H,new Uint8Array(N).fill(1),[T],7)))return;
  for(let j=Math.max(0,j0);j<=Math.min(H-1,j1);j++)for(let i=Math.max(0,i0);i<=i1&&i<W;i++){if(solid[i+j*W]===1)continue;let e=i;while(e<i1&&e<W-1&&solid[e+1+j*W]!==1)e++;pmSheetDraw(F.c,i,e,j,j);i=e}}
