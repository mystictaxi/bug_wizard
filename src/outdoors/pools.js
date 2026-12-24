const PLHALF=1/* the water's layers made every other frame (gDrawPools) */;
// FOREST POOLS (Dec 9, owner: "doesn't really read as water ... dark, with the suggestion of reflections ... round instead of hard-edged like tiles").
// Water is painted per tile ('water' in the floor overlay, flOv); the tile itself shows mud (wildTex) and each connected patch of water tiles is
// drawn here as one pool: its shore a smooth line through the tiles (a soft sum over them, with a little noise so it is round but not a circle),
// a wet black lip, still dark water holding the night sky (a touch paler toward you, black under the far bank where the bank and trees reflect),
// a faint pale line where the far edge meets the water, the trunks standing beyond it reflected upside down as black shapes, and a few pale glints
// of the moon. The reflections and glints waver with the wind, harder in a gust (windAt). Static parts are baked once; only the waver is per frame.
function gPoolsInit(){const G=gard;G.pl=[];if(!flOv)return;{const k=bogBakeGet('pl');if(k){G.pl=k;return}}const wi=2+FLOORK.indexOf('water'),seen=new Uint8Array(W*H),sid=q=>G.crag||!G.strmId?0:G.strmId[q]|0/* a stream and the pond it runs into bake apart, each its own way (else the first tile found decided both); the crags keep theirs as one body */;
  for(let k=0;k<W*H;k++){if(seen[k]||flOv[k]!==wi)continue;const st=[k],T=[];seen[k]=1;
    while(st.length){const q=st.pop();T.push(q);const x=q%W,y=(q/W)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+a,yy=y+b;if(xx<0||yy<0||xx>=W||yy>=H)continue;const n=xx+yy*W;if(!seen[n]&&flOv[n]===wi&&sid(n)===sid(q)){seen[n]=1;st.push(n)}}}
    let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const q of T){const x=q%W,y=(q/W)|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
    G.pl.push(gPoolBake(T,x0-1,y0-1,x1+2,y1+2))}
  for(const Pl of G.pl)if(Pl.Q&&(Pl.Q.sw&&(G.crag||!G.forest)||Pl.Q.fount))Pl.full=1/* the swamp is scummed over from shore to shore (owner, Dec 9); the forest's ponds never are, only a fringe (scum shore to shore is the abbey's) */}
// a pond's outline: distance from its middle over its radius in that direction (1 on the shore); an oval, a little wider than deep, wobbling softly
// the scum's bits by 8 px cell of where they rest, so whatever stirs them finds them without walking them all
function algCell(Pl,cx,cy){const B=algB(Pl),c=cx+cy*4096;let L=B.get(c);if(L||!Pl.lz)return L;L=[];B.set(c,L);const F=Pl.F,W0=Pl.W0,H0=Pl.H0;
  for(let y=cy*8;y<cy*8+8;y++)for(let x=cx*8;x<cx*8+8;x++){if(x<0||y<0||x>=W0||y>=H0||F[x+y*W0]<=(gard.crag?.02:.5)||!gard.crag&&ghs(x+Pl.x0*16,y+Pl.y0*16,91)>.82)continue;L.push({x,y,dx:0,dy:0,vx:0,vy:0,s:0,c:ghs(x+Pl.x0*16,y+Pl.y0*16,57)>.12?1:0})/* one even colour with a fine speck of the darker one: broad patches of two colours turned into big blotches where the torchlight steps them apart */}return L}/* a cell's scum, made the first time it is wanted (the crags' water is too big to make all at once) */
function algB(Pl){if(!Pl.ab){Pl.ab=new Map();for(const a of Pl.alg){const c=(a.x>>3)+(a.y>>3)*4096;let L=Pl.ab.get(c);if(!L)Pl.ab.set(c,L=[]);L.push(a)}}return Pl.ab}
function gPondD(Q,x,y){if(Q.hole&&Q.hole(x,y))return 9;/* an island (the tower's in its moat) */const dx=(x-Q.x)/(Q.sx||1)/* the swamp is a long oval */,dy=(y-Q.y)*1.15,a=Math.atan2(dy,dx),w=Q.wob??1,R=Q.r*(1+w*(.12*Math.sin(2*a+Q.x*1.7)+.07*Math.sin(3*a+Q.y*2.3)));return Math.hypot(dx,dy)/R}
function gPoolBake(T,x0,y0,x1,y1){const S=16,W0=(x1-x0)*S,H0=(y1-y0)*S,set=new Set(T),sd=T[0],isW=(x,y)=>set.has(x+y*W);
  // the shore: each water tile's centre pulls with a soft round weight; the line is where the pull reaches half
  const ST=strmOf(T[0]),PQ=ST?null:gard&&gard.pools?gard.pools.find(Q=>Q.x>=x0&&Q.x<=x1&&Q.y>=y0&&Q.y<=y1):null;/* a round pond: its own outline, a hair ragged at the pixel */const bx0=x0-4,by0=y0-4,bw=x1-x0+9,bh=y1-y0+9,PS=new Int32Array((bw+1)*(bh+1));for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)PS[(x+1)+(y+1)*(bw+1)]=(isW(bx0+x,by0+y)?1:0)+PS[x+(y+1)*(bw+1)]+PS[(x+1)+y*(bw+1)]-PS[x+y*(bw+1)];
  const TW=new Uint8Array(bw*bh);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)TW[x+y*bw]=isW(bx0+x,by0+y)?1:0;
  const KT=[],KN=[];for(let oy=0;oy<16;oy++)for(let ox=0;ox<16;ox++){const K=new Float32Array(49);let n=0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const d=Math.hypot((ox+.5)/16-(a+.5),(oy+.5)/16-(b+.5))/2.4;if(d>=1)continue;const w=(1-d*d)*(1-d*d);K[(a+3)+(b+3)*7]=w;n+=w}KT.push(K);KN.push(n)}/* the soft sum's weights by where the pixel sits in its tile */
  const box=(ix,iy)=>{const a=ix-3-bx0,b=iy-3-by0;if(a<0||b<0||a+7>bw||b+7>bh)return-1;return PS[(a+7)+(b+7)*(bw+1)]-PS[a+(b+7)*(bw+1)]-PS[(a+7)+b*(bw+1)]+PS[a+b*(bw+1)]};/* water tiles in the 7x7 round a tile: all or none and the soft sum is 1 or 0 without summing */
  const sv=(wx,wy)=>{let s=0,n=0;const ix=Math.floor(wx),iy=Math.floor(wy),bc=box(ix,iy);if(bc===0||bc===49)return(bc?1:0)+(gVN(wx*.9,wy*.9,sd)-.5)*.3+(gVN(wx*2.6,wy*2.6,sd+1)-.5)*.08;const fx=(wx-ix)*16-.5,fy=(wy-iy)*16-.5;if(bc>0&&fx===Math.round(fx)&&fy===Math.round(fy)){const K=KT[fy*16+fx];let t=(ix-3-bx0)+(iy-3-by0)*bw;for(let b=0;b<7;b++,t+=bw)for(let a=0;a<7;a++)if(TW[t+a])s+=K[a+b*7];return s/KN[fy*16+fx]+(gVN(wx*.9,wy*.9,sd)-.5)*.3+(gVN(wx*2.6,wy*2.6,sd+1)-.5)*.08}for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const d=Math.hypot(wx-(ix+a+.5),wy-(iy+b+.5))/2.4;if(d>=1)continue;const w=(1-d*d)*(1-d*d);n+=w;if(isW(ix+a,iy+b))s+=w}
    return s/n+(gVN(wx*.9,wy*.9,sd)-.5)*.3+(gVN(wx*2.6,wy*2.6,sd+1)-.5)*.08},pf=PQ?(wx,wy)=>.5+(1-gPondD(PQ,wx,wy))*PQ.r*.22+(gVN(wx*2.6,wy*2.6,sd+1)-.5)*.05:null,fv=PQ&&!(PQ.tiled)?(gard.crag?(wx,wy)=>Math.max(pf(wx,wy),sv(wx,wy))/* the crags: the streams run into the pond, one body of water */:pf):sv;
  const F=new Float32Array(W0*H0),DN=ST?new Float32Array(W0*H0):null,BK=ST?new Float32Array(W0*H0):null;let cy0=1e9,cy1=-1e9;if(ST){/* a stream: its shore and depth from its line (streams.js) */strmBakeF(ST,T,x0,y0,W0,H0,F,DN,sd,BK);for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)if(F[x+y*W0]>.5){cy0=Math.min(cy0,y);cy1=Math.max(cy1,y)}}
  else for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const v=fv(x0+(x+.5)/S,y0+(y+.5)/S);F[x+y*W0]=v;if(v>.5){cy0=Math.min(cy0,y);cy1=Math.max(cy1,y)}}
  const at=(x,y)=>x<0||y<0||x>=W0||y>=H0?0:F[x+y*W0];
  const BIGW=!!(PQ&&(PQ.kind==='lake'||PQ.kind==='sea'));const base=document.createElement('canvas');base.width=W0;base.height=H0;const mask=document.createElement('canvas');mask.width=W0;mask.height=H0;
  const bg=base.getContext('2d'),bi=bg.createImageData(W0,H0),B=bi.data,mi=new ImageData(W0,H0),M=mi.data;
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0,o=q*4,v=F[q];let C=null;
    if(v<=.5){if(v>.43||(v>.4&&BAY[(x&3)+(y&3)*4]<8))C=[4,4,10]/* the wet black lip of the bank */}
    else{M[o+3]=255;const ny=ST?(DN[q]<=0?.14:.26+DN[q]*.5)/* a stream: the deep channel black, the shallows catching more of the sky toward the banks */:(y-cy0)/Math.max(1,cy1-cy0);
      C=[3,3,6]/* black: open water mirrors a pitch-black sky (Dec 19); its life is in the details (ripples, scum, glints) */;/* water is one flat colour a body, never dithered (the palette pass and the torch give it its steps) */
      let up=0;for(let d=1;d<=22;d++)if(at(x,y-d)<=.5){up=d;break}/* how far to the far bank, straight up */
      if(up&&up<=2&&v<.62&&!BIGW)C=[30,36,80]/* where the far edge meets the water, a faint pale line (not on a lake or the sea: along a long far shore it read as a band, the water mirrored: Gage) */;else if(up&&up<6)C=[3,4,12]/* the far bank's reflection: black, ragged into the sky */
      let dn=0;for(let d=1;d<=3;d++)if(at(x,y+d)<=.5){dn=d;break}if(dn&&dn<=1)C=[3,3,9]/* the near lip, a dark edge under you */}
    if(ST){STRM_BK.hit=0;C=strmBankPx(x,y,q,v,C,F,BK,W0,H0,sd,at,DN);if(STRM_BK.hit)M[o+3]=0/* the bank's face is no water: nothing reflects in it */}/* a stream: cut into the land, moss and earth along its banks (streams.js) */;
    if(0&&v>.5){/* the crags (gone): the paths stand up out of the water on low banks */
      const wx=x0+(x+.5)/S,wy=y0+(y+.5)/S;let up=0;for(let d=1;d<=6;d++)if(at(x,y-d)<=.5){up=d;break}const fh=4+(ghs(x>>2,7,71)>.5?1:0);
      let sd2=0;for(let d=1;d<=2;d++)if(at(x-d,y)<=.5||at(x+d,y)<=.5){sd2=d;break}
      if(up&&up<=fh){const q=up/fh;C=q<=.25?[150,144,136]:q<=.5?[96,92,88]:q<.9?[60,58,56]:[10,10,12];if(ghs(x,y,72)<.12)C=[45,43,41]}/* the bank's face */
      else if(up&&up<=fh+2||sd2)C=[3,3,8]/* its shadow on the water, and down the sides */
}
    if(C){B[o]=C[0];B[o+1]=C[1];B[o+2]=C[2];B[o+3]=255}}
  bg.putImageData(bi,0,0);mask.getContext('2d').putImageData(mi,0,0);
  // the trunks beyond the far bank, mirrored about their feet: black, a hint of their bark; the reflection fades with the trunk's own fade
  const R=document.createElement('canvas');R.width=W0;R.height=H0;const rg=R.getContext('2d');rg.imageSmoothingEnabled=false;
  if(!(PQ&&PQ.fount))/* the old fountain: under its scum nothing is reflected */for(const Tr of gard.trees){if(Tr.x+5<x0||Tr.x-5>x1||Tr.y>y1||Tr.y<y0-12)continue;const A=gTreeArt(Tr),fy=(Tr.y+.5-y0)*S,fx=(Tr.x+.5-x0)*S-A.ax;
    rg.save();rg.translate(0,2*fy);rg.scale(1,-1);rg.drawImage(A.c,Math.round(fx),Math.round(fy-A.ay));rg.restore()}
  if(!(PQ&&PQ.fount))for(const Bu of gard.bushes||[]){if(Bu.x+2<x0||Bu.x-2>x1||Bu.y>y1||Bu.y<y0-3)continue;const A=gBushArt(Bu),c=A.fr[0],fy=(Bu.y+.95-y0)*S,fx=(Bu.x+Bu.w/2-x0)*S-A.W0/2;rg.save();rg.translate(0,2*fy);rg.scale(1,-1);rg.drawImage(c,Math.round(fx),Math.round(fy-A.H0+2));rg.restore()}
  rg.globalCompositeOperation='source-atop';rg.fillStyle='rgba(2,3,9,.86)';rg.fillRect(0,0,W0,H0);rg.globalCompositeOperation='destination-in';rg.drawImage(mask,0,0);rg.globalCompositeOperation='source-over';
  // the moon's glints: short dashes in a loose patch on the pool's far side, and a few lone ones
  const rn=gRng(sd*7+3),gl=[],mx=W0*.38+(rn()-.5)*W0*.15,my=cy0+(cy1-cy0)*.4;
  for(let q=0;q<9;q++){const x=mx+(rn()-.5)*W0*.22,y=Math.round(my+(rn()-.5)*(cy1-cy0)*.28);if(at(Math.round(x),y)>.58)gl.push({x,y,L:2+rn()*5,ph:rn()*6,b:rn()<.35})}
  for(let q=0;q<14;q++){const x=rn()*W0,y=Math.round(cy0+rn()*(cy1-cy0));if(at(Math.round(x),y)>.6)gl.push({x,y,L:1+rn()*3,ph:rn()*6,b:false,lone:1})}
  const sc=document.createElement('canvas');sc.width=W0;sc.height=H0;
  return{x0,y0,W0,H0,F,base,mask,R,sc,gl,Q:PQ,st:ST,ph:rn()*6,cx:x0+W0/S/2,cy:y0+H0/S/2,kind:!ST&&PQ&&PQ.kind!=='pond'?PQ.kind:null/* a painted lake or the sea (gPoolWaves) */}}
function gDrawPools(i0,i1,j0,j1){const G=gard;if(!G.pl)gPoolsInit();if(!G.pl.length)return;const u=Math.max(1,Math.round(TS/16));ctx.save();ctx.imageSmoothingEnabled=false;
  for(const Pl of G.pl){if(Pl.x0>i1+1||Pl.x0+Pl.W0/16<i0-1||Pl.y0>j1+1||Pl.y0+Pl.H0/16<j0-1)continue;const X0=Math.round(X(Pl.x0)),Y0=Math.round(Y(Pl.y0)),w=Math.min(1.6,Math.abs(windAt(Pl.cx,Pl.cy)));
    /* only the part on screen (in the pool's px, two tiles of margin): a big body of water (the crags') is far larger than the view */
    let vx0=Math.max(0,Math.floor((i0-2-Pl.x0)*16)),vy0=Math.max(0,Math.floor((j0-2-Pl.y0)*16)),vx1=Math.min(Pl.W0,Math.ceil((i1+3-Pl.x0)*16)),vy1=Math.min(Pl.H0,Math.ceil((j1+3-Pl.y0)*16)),vw=vx1-vx0,vh=vy1-vy0;if(vw<=0||vh<=0)continue;
    /* the water moves at half the frame rate: every other frame the picture made last frame is laid again where it lies in the pool (it was made a tile wider all round, so the view's drift stays inside it). Its layers (reflections, scum, rings, the mask) were the floor's dearest part on a map of ponds */
    const cc=Pl.scv,reuse=PLHALF&&Pl.sc&&cc&&cc[4]===u&&cc[5]===draw.fn-1&&vx0>=cc[0]&&vy0>=cc[1]&&vx1<=cc[0]+cc[2]&&vy1<=cc[1]+cc[3];if(!reuse){vx0=Math.max(0,vx0-16);vy0=Math.max(0,vy0-16);vx1=Math.min(Pl.W0,vx1+16);vy1=Math.min(Pl.H0,vy1+16);vw=vx1-vx0;vh=vy1-vy0}
    /* the frame's layers go on a scratch canvas the size of that part, offset to the pool's px: changing and drawing a canvas the size of the whole pool every frame is slow (owner, Dec 11: the crags ran very slow) */
    const SC=PLHALF?(Pl.sc||(Pl.sc=document.createElement('canvas'))):gDrawPools.sc||(gDrawPools.sc=document.createElement('canvas'));if(SC.width<vw||SC.height<vh){SC.width=Math.max(SC.width,vw);SC.height=Math.max(SC.height,vh)}const g=SC.getContext('2d');g.setTransform(1,0,0,1,-vx0,-vy0);
    if(!PLHALF)ctx.drawImage(Pl.base,vx0,vy0,vw,vh,X0+vx0*u,Y0+vy0*u,vw*u,vh*u)/* made every other frame, the water's still look goes under its layers on the scratch (below): one picture laid a frame, not two */;waterKeep(waterMaskOf(Pl,Pl.F,Pl.W0,Pl.H0,.5),vx0,vy0,vw,vh,X0+vx0*u,Y0+vy0*u,vw*u,vh*u);
    let _pt=0;if(!reuse){g.clearRect(vx0,vy0,vw,vh);g.imageSmoothingEnabled=false;
    // the reflections waver (under the scum): each two-pixel band slides a pixel or two side to side, more in a gust
    {const _t=pfmT();for(let y=vy0&~1;y<vy1;y+=2){const off=Math.round(Math.sin(t*1.7+y*.31+Pl.ph)*(.35+w*.9)+Math.sin(t*.9+y*.11)*w*.6),a=Math.max(0,vx0-4),b=Math.min(Pl.W0,vx1+4);g.drawImage(Pl.R,a,y,b-a,2,a+off,y,b-a,2)}pfm('      pools: reflections',_t)}
    /* dark green algae drifting in the water; wading through stirs it up, it swirls off your feet and slowly settles back (owner, Dec 9) */
    {if(!Pl.alg&&gard.crag){Pl.alg=[];Pl.lz=1;Pl.ab=new Map()}/* the crags: scummed over everywhere, the bits made a cell at a time as they come into view (algCell) */
    if(!Pl.alg)gPoolAlg(Pl);

      const _ta=pfmT();const A=Pl.alg;if(state==='play'&&!STUDIO&&Pl.alF!==draw.fn){const nS=Math.min(2,Math.max(1,draw.fn-(Pl.alF??draw.fn-1)))/* the frames since its last step: drawn every other frame, the scum still moves at its own pace */;Pl.alF=draw.fn;const wd=G.wet&&G.wet[Math.floor(P.x)+Math.floor(P.y)*W],px=(P.x-Pl.x0)*16,py=(P.y+.2-Pl.y0)*16,pvx=P.vx||0,pvy=P.vy||0,mv=Math.min(1,Math.hypot(pvx,pvy));
        /* caught in your wake the scum breaks into bits and is dragged along your path, then drifts slowly back into its fringe (owner, Dec 9) */
        /* only the bits that are moving are stepped (the swamp holds tens of thousands): your wake finds the resting ones near you through algB's grid */
        const tvx=pvx*16/60*.85,tvy=pvy*16/60*.85,AC=Pl.act||(Pl.act=[]),fn=draw.fn,wake=a=>{if(a.wf===fn)return;a.wf=fn;const ex=a.x+a.dx-px,ey=(a.y+a.dy-py)*2.2;if(ex<14&&ex>-14&&ey<14&&ey>-14){const d=Math.hypot(ex,ey)+.01;if(d<14){const f=(14-d)/14;a.vx+=(tvx-a.vx)*f*.3*mv+ex/d*f*(.05+mv*.12)+(Math.random()-.5)*f*.25*mv;a.vy+=(tvy-a.vy)*f*.3*mv+ey/d*f*(.03+mv*.06)+(Math.random()-.5)*f*.12*mv;a.s=Math.min(1,a.s+f*(.05+mv*.25));if(!a.on){a.on=1;AC.push(a)}}}};
        if(wd){const B=algB(Pl);for(let cy=(py-8)>>3;cy<=(py+8)>>3;cy++)for(let cx=(px-15)>>3;cx<=(px+15)>>3;cx++){const L=algCell(Pl,cx,cy);if(L)for(const a of L)wake(a)}for(const a of AC)wake(a)}
        for(let r=0;r<nS;r++)for(let i=AC.length-1;i>=0;i--){const a=AC[i];if(a.s<.003&&a.vx<.002&&a.vx>-.002&&a.vy<.002&&a.vy>-.002&&a.dx<.05&&a.dx>-.05&&a.dy<.05&&a.dy>-.05){a.vx=a.vy=a.s=0;a.on=0;AC[i]=AC[AC.length-1];AC.pop();continue}/* at rest again */
          const k=.0012*(1-a.s)*(1-a.s);a.vx=(a.vx-a.dx*k)*.95;a.vy=(a.vy-a.dy*k)*.95;const nx=Math.round(a.x+a.dx+a.vx),ny=Math.round(a.y+a.dy+a.vy);if(nx<0||ny<0||nx>=Pl.W0||ny>=Pl.H0||Pl.F[nx+ny*Pl.W0]<=.5){a.vx*=-.3;a.vy*=-.3}else{a.dx+=a.vx;a.dy+=a.vy}a.s*=.993}}
      if(!Pl.aI){Pl.aI=new ImageData(Pl.W0,Pl.H0);Pl.aU=new Uint32Array(Pl.aI.data.buffer)}const AK=gDrawPools.ac||(gDrawPools.ac=document.createElement('canvas'));if(AK.width<vw||AK.height<vh){AK.width=Math.max(AK.width,vw);AK.height=Math.max(AK.height,vh)}
      {const U=Pl.aU,W0=Pl.W0,H0=Pl.H0,F=Pl.F,CR=gard.crag||!!Pl.st/* the bog's and the streams': toxic */,ST=Pl.st,CS=ST&&STRM_PURPLE?0xffb8508a:CR&&!ST?0xff30c0bc:0xff1e4a1e,CA=ST&&STRM_PURPLE?0xff90306a:CR&&!ST?0xff10a08c:0xff0e260c,CB=ST&&STRM_PURPLE?0xff68204e:CR&&!ST?0xff088c6e:0xff103010/* a stream's bank scum a step darker: the drifting bits are its bright ones *//* the bog's: toxic yellow scum *//* #1e4a1e, #0c260e, #103010 as ABGR; the crags': the mist's own yellow-green */;for(let y=vy0;y<vy1;y++)U.fill(0,y*W0+vx0,y*W0+vx1);const AB=algB(Pl);for(let cy=(vy0-24)>>3;cy<=(vy1+24)>>3;cy++)for(let cx=(vx0-24)>>3;cx<=(vx1+24)>>3;cx++){const AL=algCell(Pl,cx,cy);if(AL)for(const a of AL){/* only the bits near the view, found by their resting cell */const x=Math.round(a.x+a.dx+Math.sin(t*.4+a.y*.3)*.6),y=Math.round(a.y+a.dy);if(x<vx0||y<vy0||x>=vx1||y>=vy1)continue;const q=x+y*W0;if(F[q]<=(CR?.02:.5))continue;const c=a.s>.35?CS:a.c?CA:CB;U[q]=c;if(a.s>.5&&(a.x&1)){const x2=x+(a.vx>0?-1:1);if(x2>=0&&x2<W0)U[x2+y*W0]=c}/* a stirred wisp trails */}}
        AK.getContext('2d').putImageData(Pl.aI,-vx0,-vy0,vx0,vy0,vw,vh);g.drawImage(AK,0,0,vw,vh,vx0,vy0,vw,vh)}pfm('      pools: algae',_ta)}
    if(0&&gard.crag){if(!Pl.stn)Pl.stn=crgShoreStones(Pl);g.drawImage(Pl.stn,vx0,vy0,vw,vh,vx0,vy0,vw,vh)}/* the crags' stones sunk along the shores: off in the bog */
    for(const L of Pl.gl){const s=Math.sin(t*(L.lone?2.3:1.4)+L.ph);if(L.lone&&s<.55)continue;/* lone glints come and go */const len=Math.max(1,Math.round(L.L*(.6+.4*s)*(1+w*.3))),x=Math.round(L.x+Math.sin(t*1.1+L.ph+L.y*.2)*(1+w*1.5));
      g.fillStyle=L.b&&s>.2?'#6a74c0':L.lone?'#2c3678':'#424c98';g.fillRect(x,L.y,len,1)}
    _pt=pfmT();if(Pl.kind)gPoolWaves(Pl,g,vx0,vy0,vx1,vy1,w);pfm('      pools: waves',_pt);/* a lake's waves and stones, the sea's swells, foam and what moves under it */
    if(Pl.st){strmFlecks(Pl,g,vx0,vy0,vx1,vy1);/* a stream's scum drifting downstream (streams.js) */if(Pl.st.stones.length){if(!Pl.stn)Pl.stn=strmStones(Pl);g.drawImage(Pl.stn,vx0,vy0,vw,vh,vx0,vy0,vw,vh)}/* its ford's stones */}
    /* the near and side shores: a thin rippling line just inside the water, so the whole edge of the pond reads, not just the far bank (owner, Dec 9) */
    {if(!Pl.rim)gPoolRim(Pl);
      const R=Pl.rim;for(let i=0;i<R.length;i+=3){const x=R[i],y=R[i+1],k=R[i+2];if(x<vx0||x>=vx1||y<vy0||y>=vy1)continue;const s=Math.sin(x*.42+y*.9-t*(1.8+w)+Pl.ph)+Math.sin(x*.17-t*.7)*.5;if(k===2?s<.6:s<-.35)continue;g.fillStyle=k===2?'#2c3678':s>.75?'#5a64b0':'#424c98';g.fillRect(x+(k===1?Math.round(Math.sin(t*1.3+y*.4)*.6):0),y,1,1)}}
    // your flame in the water: standing at the edge (or wading in) its reflection hangs upside down below you, broken into wavering orange dashes
    if(state==='play'&&!STUDIO){const fx=(P.x+.3-Pl.x0)*16,fy=(P.y+.35-Pl.y0)*16;
      /* the flame's mirror image: straight below the torch's spot on the ground, as far below it as the flame stands above it (owner, Dec 9: it was centred on him) */
      if(LX>-100&&P._pilot){const tu=Math.max(1,TS/16),sa=Math.sin(P._hold??P.aim),gy=P.y+.3+(P.pose==='carry'?Math.min(0,sa)*.4:sa*.6)/* carried at his side it is level with him, a little behind when he faces away; aimed out, at the aim *//* the torch's own depth: out in front of him, or behind him when he faces away */,gx=P.x+(P._pilot[0]-X(P.x))/TS,hf=clamp((Y(gy)-P._pilot[1])/tu,4,sa<-.2?7:8)/* raised over his shoulder (facing away) it stays close under the flame (owner, Dec 9) */,rx=(gx-Pl.x0)*16,ry=(gy-Pl.y0)*16+hf+Math.max(0,.5-Math.abs(sa))*6/* the torch held out in front already puts it past the rings; at his side it needs a little room (owner, Dec 9) */;/* kept clear of the rings round his feet (owner, Dec 9) */;
        for(let i=0;i<5;i++){/* five dashes, not seven (owner, Dec 9: too long) */const y=Math.round(ry-1+i*2),wd=Math.max(1,Math.round((4.5-i*.6)*(.75+.25*Math.sin(t*9+i*1.7)))),x=Math.round(rx-wd/2+Math.sin(t*3.1+i*.9)*(.6+w*.8+i*.15));
          if(x+wd<0||y<0||x>=Pl.W0||y>=Pl.H0)continue;g.fillStyle=i<2?'#f0a050':i<3?'#d06a30':'#7a3418';for(let xx=Math.max(0,x);xx<Math.min(Pl.W0,x+wd);xx++)if(Pl.F[xx+y*Pl.W0]>.5)g.fillRect(xx,y,1,1)}}
      /* reeds standing in the water: small slow rings round each stem, so they read as in it, not on it (owner, Dec 9) */
      if(G.weed){g.fillStyle='#2c3678';const x0=Math.floor(Pl.x0),y0=Math.floor(Pl.y0);for(let j=Math.max(y0,j0-2);j<Math.min(y0+Pl.H0/16+1,j1+3);j++)for(let i=Math.max(x0,i0-2);i<Math.min(x0+Pl.W0/16+1,i1+3);i++){const k=i+j*W;if(k<0||k>=N||!G.wet[k]||!G.weed[k])continue;const cx=(i+.25+ghs(i,j,61)*.5-Pl.x0)*16,cy=(j+.55+ghs(i,j,62)*.4-Pl.y0)*16,ph=ghs(i,j,63)*9;
        for(let q=0;q<2;q++){const r=2.5+((t*1.6+ph+q*3.5)%7);const fd=1-Math.max(0,r-3.5)/6;g.fillStyle=fd>.6?'#2c3678':'#1e2860';for(let a=0,ai=0;a<6.283;a+=1/r,ai++){if(((ai*7919+q*31)%97)/97>fd*1.1)continue;const qx=Math.round(cx+Math.cos(a)*r),qy=Math.round(cy+Math.sin(a)*r*.42);if(qx>=0&&qy>=0&&qx<Pl.W0&&qy<Pl.H0&&Pl.F[qx+qy*Pl.W0]>.5)g.fillRect(qx,qy,1,1)}}}}
      /* rings round the trunks of trees in the water: off (owner, Dec 9) */
      if(0)for(const T of G.trees){if(!T.sw||T.x<Pl.x0||T.y<Pl.y0||T.x>Pl.x0+Pl.W0/16||T.y>Pl.y0+Pl.H0/16)continue;const r0=26+[18,10,14,13,20,8,15,12][(T.v??0)%8]*.4/* clear of the buttress roots */,cx=(T.x+.5-Pl.x0)*16,cy=(T.y+.5-Pl.y0)*16,ph=(T.sd%97)/97*9;
        for(let q=0;q<3;q++){const e=(t*.9+ph+q*3)%9,r=r0+e*2.4,fd=1-e/9;for(let a=0,ai=0;a<6.283;a+=.8/r,ai++){if(((ai*7919+q*31)%97)/97>fd*1.05)continue;const qx=Math.round(cx+Math.cos(a)*r),qy=Math.round(cy+Math.sin(a)*r*.5);if(qx>=0&&qy>=0&&qx<Pl.W0&&qy<Pl.H0&&Pl.F[qx+qy*Pl.W0]>.5){g.fillStyle=fd>.6?'#424c98':fd>.3?'#2c3678':'#1e2860';g.fillRect(qx,qy,1,1)}}}}
      // wading: rings spread from your feet, quicker while you move; ovals, flattened (owner, Dec 9: perfect circles looked wrong on the water)
      {/* each ring is dropped where your feet were and spreads from there at its own pace: moving or stopping never restarts them (owner, Dec 9) */
        if(G.wrF!==draw.fn){G.wrF=draw.fn;const R=G.wr||(G.wr=[]),k0=Math.floor(P.x)+Math.floor(P.y)*W,mv=Math.min(1,Math.hypot(P.vx||0,P.vy||0)),dt=Math.min(.1,t-(G.wrT??t));G.wrT=t;
          if(G.wet&&G.wet[k0]&&!(G.bw&&bogOnBoard(P.x,P.y))){G.wrC=(G.wrC||0)+dt*(1.2+mv*2);if(G.wrC>=1||!R.length){G.wrC=G.wrC>=1?G.wrC-1:0;R.push(wadeRing())}}for(let q=R.length-1;q>=0;q--)if((t-R[q].b)*7>(R[q].s?5:18))R.splice(q,1)}/* s: a raindrop's ring, small */
        for(const Q of G.wr||[]){const r=2+(t-Q.b)*7,px=Math.round((Q.x-Pl.x0)*16),py=Math.round((ringY(Q)-Pl.y0)*16);if(px+r<0||py+r<0||px-r>Pl.W0||py-r>Pl.H0)continue;const fd=1-Math.max(0,r-5)/15,sd=Math.round(Q.b*997)%97;g.fillStyle=fd>.6?'#424c98':fd>.3?'#2c3678':'#1e2860';
          for(let a=0,ai=0;a<6.283;a+=.9/r,ai++){if(((ai*7919+sd*31)%97)/97>fd*1.1)continue;/* fading slowly as it spreads, dot by dot */const qx=Math.round(px+Math.cos(a)*r),qy=Math.round(py+Math.sin(a)*r*.42);if(qx>=0&&qy>=0&&qx<Pl.W0&&qy<Pl.H0&&Pl.F[qx+qy*Pl.W0]>.5)g.fillRect(qx,qy,1,1)}/* only on the water */}}}
    if(G.striders&&G.striders.length)striders(Pl,g);/* water striders skating on the scum (src/creatures/bugs/water_strider.js) */
    _pt=pfmT();g.globalCompositeOperation='destination-in';g.drawImage(Pl.mask,vx0,vy0,vw,vh,vx0,vy0,vw,vh);if(PLHALF){g.globalCompositeOperation='destination-over';g.drawImage(Pl.base,vx0,vy0,vw,vh,vx0,vy0,vw,vh)}g.globalCompositeOperation='source-over';Pl.scv=[vx0,vy0,vw,vh,u,draw.fn]}else{_pt=pfmT();Pl.scv[5]=-9/* laid once: the next frame makes a new one */;vx0=cc[0];vy0=cc[1];vw=cc[2];vh=cc[3];vx1=vx0+vw;vy1=vy0+vh}
    ctx.drawImage(SC,0,0,vw,vh,X0+vx0*u,Y0+vy0*u,vw*u,vh*u);pfm('      pools: put on',_pt);_pt=pfmT();if(Pl.kind==='sea')gPoolTide(Pl,vx0,vy0,vx1,vy1,vw,vh,X0,Y0,u);/* the waves up the beach */else if(Pl.kind==='lake'){if(!Pl.lst)Pl.lst=gLakeStones(Pl);ctx.drawImage(Pl.lst,vx0,vy0,vw,vh,X0+vx0*u,Y0+vy0*u,vw*u,vh*u)}pfm('      pools: tide, stones',_pt);/* its stones, over the shore line */if(CMK&&G.striders&&G.stE&&G.stE.length){/* the striders' eyes into the keep mask: bright red whatever the light (owner, Dec 9) */const g2=CMK.g;g2.save();g2.setTransform(ctx.getTransform());if(G.stB)for(let i=0;i<G.stB.length;i+=3){g2.fillStyle=G.stB[i+2];g2.fillRect(X0+G.stB[i]*u,Y0+G.stB[i+1]*u,u,u)}g2.fillStyle=EYE_RED;for(let i=0;i<G.stE.length;i+=2)g2.fillRect(X0+G.stE[i]*u,Y0+G.stE[i+1]*u,u,u);g2.restore();CMK.any=1}}
  ctx.restore()}
piece('pool',{kind:'terrain',label:'Pool (water and algae)',studio:['pool'],drawnBy:'gDrawPools (src/outdoors/pools.js): water, algae (full scum or a fringe), baked by gPoolBake; gard.pools'});

/* a pool's scum and its lit rim, worked out once from its shape (tfWarm builds them a slice a frame before the pool is first seen) */
function gPoolAlg(Pl){if(Pl.alg)return;const g=Pl._ag||(Pl._ag=gPoolAlgGen(Pl));while(!g.next().done);Pl._ag=null}
function* gPoolAlgGen(Pl){if(Pl.kind==='sea'){Pl.alg=[];return}/* the sea carries no scum (Gage); a lake has its algae like a pond */const F=Pl.F,W0=Pl.W0,H0=Pl.H0,at=(x,y)=>x<0||y<0||x>=W0||y>=H0?0:F[x+y*W0],A=[];let s=(Pl.x0*131+Pl.y0*977)|0;const r=()=>(s=(s*16807+11)%2147483647)/2147483647;
        /* scum: a patchy fringe hugging the shore, thick at the edge, thinning out a few pixels in (owner, Dec 9) */
        if(Pl.full){const OP=Pl.Q&&Pl.Q.open;for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){if(at(x,y)<=.5||r()>.82)continue;if(gard.crag&&gPondD(Pl.Q,Pl.x0+x/16,Pl.y0+y/16)>1)continue;/* the crags' streams run clear: scum on the pond only */if(OP){/* the crags' pond's open water, where Worb works (owner, Dec 10): no scum, its edge ragged */const wx=Pl.x0+x/16-OP.x,wy=Pl.y0+y/16-OP.y,an=Math.atan2(wy,wx),d=Math.hypot(wx/1.5,wy)/(OP.r*(1+.14*Math.sin(3*an+1.3)+.08*Math.sin(5*an)));if(d<1||d<1.35&&r()<(1.35-d)/.35)continue}const n=Math.sin(x*.21+y*.37)+Math.sin(x*.07-y*.13+Pl.ph);A.push({x,y,dx:0,dy:0,vx:0,vy:0,s:0,c:n>.3?1:0})}}else{
        const DR=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];let DT=null;if(gard.crag||Pl.st){/* the crags' water is huge: the distance to the shore by a two-pass chamfer (a step down counts 1/.6, as the rays are squashed), not by casting rays from every pixel */
          DT=new Float32Array(W0*H0);const cY=1/.6,cD=Math.hypot(1,cY)*.7+.3;for(let q=0;q<W0*H0;q++)DT[q]=F[q]<=.5?0:37;
          for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;let v=DT[q];if(!v)continue;if(x>0)v=Math.min(v,DT[q-1]+1);if(y>0){v=Math.min(v,DT[q-W0]+cY);if(x>0)v=Math.min(v,DT[q-W0-1]+cD);if(x<W0-1)v=Math.min(v,DT[q-W0+1]+cD)}else v=Math.min(v,1);if(x===0)v=Math.min(v,1);DT[q]=v}
          for(let y=H0-1;y>=0;y--)for(let x=W0-1;x>=0;x--){const q=x+y*W0;let v=DT[q];if(!v)continue;if(x<W0-1)v=Math.min(v,DT[q+1]+1);else v=Math.min(v,1);if(y<H0-1){v=Math.min(v,DT[q+W0]+cY);if(x<W0-1)v=Math.min(v,DT[q+W0+1]+cD);if(x>0)v=Math.min(v,DT[q+W0-1]+cD)}else v=Math.min(v,1);DT[q]=v}}
        for(let y=0;y<H0;y++){if(!(y%4))yield;for(let x=0;x<W0;x++){if(at(x,y)<=.5)continue;let d=37;if(DT)d=Math.ceil(DT[x+y*W0]);else for(const[ux,uy]of DR)for(let st=1;st<d;st++)if(at(Math.round(x+ux*st),Math.round(y+uy*st*.6))<=.5){d=st;break}if(d>36)continue;
          const ag=Math.atan2(y-H0/2,x-W0/2),pt=Math.sin(ag*5+Pl.ph)*.5+Math.sin(ag*11+Pl.ph*2.3)*.35+Math.sin(ag*23+x*.1)*.25,lim=Pl.st?3+Math.max(0,pt+.1)*7/* a stream: a thin ragged line of scum along its banks */:16+Math.max(0,pt+.3)*18;if(d>lim)continue;if(r()>(d<=10?.92:.75)*(1-d/(lim+1)*.5))continue;/* a thick ring (owner, Dec 9) */A.push({x,y,dx:0,dy:0,vx:0,vy:0,s:0,c:d<lim*.5?0:1})}}}Pl.alg=A}
function gPoolRim(Pl){const F=Pl.F,W0=Pl.W0,H0=Pl.H0,at=(x,y)=>x<0||y<0||x>=W0||y>=H0?0:F[x+y*W0];Pl.rim=[];for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){if(at(x,y)<=.5||at(x,y-1)<=.5&&at(x,y-2)<=.5)continue;let dn=0;for(let d=1;d<=3;d++)if(at(x,y+d)<=.5){dn=d;break}const sd=at(x-1,y)<=.5||at(x+1,y)<=.5||at(x-2,y)<=.5||at(x+2,y)<=.5;if(dn===2||(!dn&&sd&&at(x,y-3)>.5))Pl.rim.push(x,y,dn?0:1);else if(dn===3&&(x&1))Pl.rim.push(x,y,2)}}

/* LAKES AND THE SEA (painted, Gage Dec 22): all three waters black like the night sky, each its own life.
   Lake: its algae fringe like a pond's, slow ripples rolling in that follow the shape of the shore, small waves lapping at it, stones sunk along it.
   Sea: no scum; lines of foam and swells rolling in, every one following the shore's shape (Gage: no straight lines), waves rolling foaming up the beach and drawing back, black out deep and lighter in the shallows,
   and now and then something moving under the surface (a hump and its wake) */
const PWV={reT:1/20/* s the waves' picture is kept */,reM:24/* px it is worked out past the view */,lap:12/* px from the shore the lake's lapping reaches */,lakeR:150,seaR:84/* px out from the shore the rolling lines reach */,lakeGap:44,seaGap:14,lakeV:2.4,seaV:5/* the lake's: big swells rolling in gently, slower and further apart than the sea's (Gage) *//* px a second toward the shore */,
  seaS:[6,16]/* px from the shore its two lighter bands reach */,seaC:['#2c3678','#1e2860'],wash:15/* px a wave runs up the beach */,washT:7/* s for one to roll in and draw back */,washUp:.38/* share of that spent running in */,mon:[10,22]/* s between sightings under the sea */,monT:5};
/* is this px's nearest shore across the water from you (the far bank, straight above: dir -1 for water px), or for a land px, is the water below it (dir 1: the far bank's own beach)? */
function gPoolFar(F,W0,H0,x,y,dir,d){const n=Math.ceil(d*1.7)+2;for(let j=1;j<=n;j++){const yy=y+dir*j;if(yy<0||yy>=H0)return 0;const w=F[x+yy*W0]>.5;if(dir<0?!w:w)return 1}return 0}
/* chamfer distance (px) from the zeros of D, rows squashed as the shore field is; the canvas's own edge is no shore (it was: a straight line of waves along it, Gage) */
function gPoolCham(D,W0,H0){const cY=1/.6,cD=Math.hypot(1,cY)*.7+.3;
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;let v=D[q];if(!v)continue;if(x>0)v=Math.min(v,D[q-1]+1);if(y>0){v=Math.min(v,D[q-W0]+cY);if(x>0)v=Math.min(v,D[q-W0-1]+cD);if(x<W0-1)v=Math.min(v,D[q-W0+1]+cD)}D[q]=v}
  for(let y=H0-1;y>=0;y--)for(let x=W0-1;x>=0;x--){const q=x+y*W0;let v=D[q];if(!v)continue;if(x<W0-1)v=Math.min(v,D[q+1]+1);if(y<H0-1){v=Math.min(v,D[q+W0]+cY);if(x<W0-1)v=Math.min(v,D[q+W0+1]+cD);if(x>0)v=Math.min(v,D[q+W0-1]+cD)}D[q]=v}return D}
function gPoolDT(Pl){if(Pl.DT)return Pl.DT;const W0=Pl.W0,H0=Pl.H0,F=Pl.F,sea=Pl.kind==='sea',D=new Float32Array(W0*H0),sd=(Pl.x0*131+Pl.y0*977)|0;for(let q=0;q<W0*H0;q++)D[q]=F[q]<=.5?0:999;gPoolCham(D,W0,H0);
  /* the water band, row by row (only the rows in view are walked each frame): x, y, distance, where its lines break, how they wobble */const lim=sea?PWV.seaR:PWV.lakeR,L=[],RS=new Int32Array(H0+1);
  for(let y=0;y<H0;y++){RS[y]=L.length/6;for(let x=0;x<W0;x++){const d=D[x+y*W0];if(d>0&&d<=lim)L.push(x,y,d,gVN(x*.06,y*.1,sd+3),(gVN(x*.025,y*.04,sd+7)-.5)*7,sea&&d<=PWV.seaS[1]+5?gPoolFar(F,W0,H0,x,y,-1,d):0)}}RS[H0]=L.length/6;Pl.band=new Float32Array(L);Pl.bandR=RS;
  {/* the land round it: distance from the water (the sea's beach the waves climb; where the lake's stones may lie) */const DL=new Float32Array(W0*H0);for(let q=0;q<W0*H0;q++)DL[q]=F[q]>.5?0:999;gPoolCham(DL,W0,H0);Pl.DL=DL;const T=[],TR=new Int32Array(H0+1),lm=PWV.wash+6;
    for(let y=0;y<H0;y++){TR[y]=T.length/4;for(let x=0;x<W0;x++){const d=DL[x+y*W0];if(d>0&&d<=lm)T.push(x,y,d,gPoolFar(F,W0,H0,x,y,1,d))}}TR[H0]=T.length/4;Pl.tb=new Float32Array(T);Pl.tbR=TR}
  return Pl.DT=D}
function gPoolWaves(Pl,g,vx0,vy0,vx1,vy1,w){const D=gPoolDT(Pl),W0=Pl.W0,H0=Pl.H0,sea=Pl.kind==='sea',B=Pl.band,RS=Pl.bandR,ph=Pl.ph;
  // the shore: a wave running in and drawing back; out past it, lines rolling in toward the shore, each one the shore's own shape, broken and fading further out
  /* worked out a little wider than the view and kept for a twentieth of a second: walking or not, most frames only put it on again (speed) */
  const ox0=vx0,oy0=vy0,ox1=vx1,oy1=vy1,PB=Pl.wvC||(Pl.wvC={c:document.createElement('canvas'),t:-9}),fresh=t>=PB.t&&t-PB.t<PWV.reT&&vx0>=PB.x0&&vy0>=PB.y0&&vx1<=PB.x1&&vy1<=PB.y1;
  if(!fresh){vx0=Math.max(0,vx0-PWV.reM);vy0=Math.max(0,vy0-PWV.reM);vx1=Math.min(W0,vx1+PWV.reM);vy1=Math.min(H0,vy1+PWV.reM);gPxOwn(PB,vx1-vx0,vy1-vy0)}
  const WO=sea?Pl.bwo||(Pl.bwo=gWashOff(B,RS,6,H0,ph)):null,U=PB.u,vw=vx1-vx0,pt=(x,y,c)=>{U[x-vx0+(y-vy0)*vw]=PCOL[c]||pcol(c)};/* into one picture, put on once: a fillRect a pixel was the slow part */
  const sp=sea?1.3:.7,gap=sea?PWV.seaGap:PWV.lakeGap,v=sea?PWV.seaV:PWV.lakeV,lim=sea?PWV.seaR:PWV.lakeR;

  if(!fresh)for(let y=Math.max(0,vy0);y<Math.min(H0,vy1);y++)for(let i=RS[y];i<RS[y+1];i++){const x=B[i*6];if(x<vx0||x>=vx1)continue;const d=B[i*6+2];
    if(sea){const o=B[i*6+4]*.35,c=((x+y)&1)===0,wv=(gSeaWashO(WO[i],ph),PWV.wash*gSeaWash.big*gSeaWash.f)*.6/* the shallows roll in and out with each wave (Gage) */,s0=PWV.seaS[0]+o+wv*.5,s1=PWV.seaS[1]+o+wv;let C=null;if(d<s0-1)C=PWV.seaC[0];else if(d<s0+1)C=c?PWV.seaC[0]:PWV.seaC[1];else if(d<s1-1.5)C=PWV.seaC[1];else if(d<s1+1.5&&c)C=PWV.seaC[1];if(C)pt(x,y,C)}/* the sea is black out deep, lighter toward the shore where it is shallow and clearer (Gage): solid bands that follow the shore, no dither */
    if(d<12){const h=ghs(x,y,77),f=2.5+3*(.5+.5*Math.sin(t*sp+x*.045+y*.02+ph));
      if(sea){if(d<=f+.6&&d>f-.6&&h>.25){pt(x,y,'#5a64b0')}else if(d<f-1&&h>.7&&((x+y+Math.floor(t*3))&3)===0){pt(x,y,'#424c98')}continue}/* the sea's shallows: a foam line running in and out, bits of foam behind it */
      if(d<=f+.6&&d>f-.6&&h>.12){pt(x,y,'#424c98');continue}/* the wave's edge */
      if(d<f-1){if(h>.8&&((x+y+Math.floor(t*4))&3)===0){pt(x,y,'#2c3678')}continue}/* the wet sheen it leaves */}
    const p=((d+t*v+B[i*6+4])%gap+gap)%gap;if(p>=(sea?1.1:2.4))continue;const e=d/lim;if(B[i*6+3]<(sea?.3+e*.45:.2+e*.3))continue;/* broken into long runs, fewer further out */
    if(!sea&&p>=1.1){if((x+y)&1)continue;pt(x,y,'#1e2860');continue}/* a lake swell's soft back */
    pt(x,y,sea?(d<36?'#2c3678':'#1e2860'):(d<20?'#2c3678':'#1e2860'))}
  if(!fresh){gPxPut(PB,null,0,0);PB.t=t;PB.x0=vx0;PB.y0=vy0;PB.x1=vx1;PB.y1=vy1}g.drawImage(PB.c,ox0-PB.x0,oy0-PB.y0,ox1-ox0,oy1-oy0,ox0,oy0,ox1-ox0,oy1-oy0);
  if(!sea)return;/* the lake's stones lie over its shore: gLakeStones, drawn unmasked */
  // the sea: now and then something big moves under the surface, a dark hump and the V of its wake
  let Mo=Pl.mon;if(!Mo||t>Mo.t1+Mo.wait){const r=gRng(((t*1000)|0)^(Pl.x0*7)),deep=[];for(let i=0;i<40;i++){const x=Math.floor(r()*W0),y=Math.floor(r()*H0);if(D[x+y*W0]>22)deep.push([x,y])}
    Mo=Pl.mon=deep.length?{x:deep[0][0],y:deep[0][1],a:r()*6.283,t0:t+(Mo?0:PWV.mon[0]*r()),t1:0,wait:PWV.mon[0]+r()*(PWV.mon[1]-PWV.mon[0])}:{x:0,y:0,a:0,t0:1e9,t1:1e9,wait:1e9};Mo.t1=Mo.t0+PWV.monT}
  if(t>=Mo.t0&&t<Mo.t1){const e=(t-Mo.t0)/PWV.monT,fd=Math.min(1,e*4,(1-e)*4),ux=Math.cos(Mo.a),uy=Math.sin(Mo.a)*.5,hx=Mo.x+ux*(t-Mo.t0)*9,hy=Mo.y+uy*(t-Mo.t0)*9,at=(x,y)=>{x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<W0&&y<H0&&D[x+y*W0]>4};
    if(at(hx,hy)){for(let a=Math.PI;a<=2*Math.PI;a+=.18){const x=hx+Math.cos(a)*7,y=hy+Math.sin(a)*2.6;if(at(x,y)&&ghs(Math.round(a*10),3,5)<fd){g.fillStyle='#2c3678';g.fillRect(Math.round(x),Math.round(y),1,1)}}/* the hump's back breaking the surface */
      for(let i=2;i<16;i++){if(ghs(i,Math.floor(t*6),9)>fd*(1-i/18))continue;for(const sd of[-1,1]){const x=hx-ux*i*2+(-uy)*sd*i*.9,y=hy-uy*i*2+ux*sd*i*.45;if(at(x,y)){g.fillStyle=i<6?'#424c98':'#1e2860';g.fillRect(Math.round(x),Math.round(y),1,1)}}}/* its wake */}}}
/* one wave's run up the beach at a spot: the phase through its rise and fall (gSeaWashC), how far it has come (gSeaWash, px) */
function gSeaWashC(x,y,ph){return gSeaWashO(Math.sin(x*.021+ph)*.35+Math.sin(y*.033+x*.007)*.2,ph)}
/* the same from the spot's own offset along the shore (fixed, so worked out once per pixel: gWashOff), which is all that differs from spot to spot */
function gSeaWashO(o,ph){const c0=t/PWV.washT+o,fl=Math.floor(c0),c=c0-fl,up=PWV.washUp;if(fl!==gSeaWashO.fl||ph!==gSeaWashO.ph){gSeaWashO.fl=fl;gSeaWashO.ph=ph;gSeaWashO.b=.75+.25*Math.sin(fl*2.4+ph)}gSeaWash.big=gSeaWashO.b/* some waves run further than others */;
  gSeaWash.f=c<up?Math.sin(c/up*1.571):Math.cos((c-up)/(1-up)*1.571)**1.5;return c}
function gWashOff(B,RS,n,H0,ph){const O=new Float32Array(B.length/n);for(let y=0;y<H0;y++)for(let i=RS[y];i<RS[y+1];i++){const x=B[i*n];O[i]=Math.sin(x*.021+ph)*.35+Math.sin(y*.033+x*.007)*.2}return O}
function gSeaWash(x,y,ph){gSeaWashC(x,y,ph);return PWV.wash*gSeaWash.big*gSeaWash.f}
/* the sea rolls in and out on the shore (Gage): every PWV.washT seconds a wave runs foaming up the beach and draws back, leaving the sand wet and dark and its foam in bits;
   along the shore each wave arrives a little sooner or later, so it sweeps along the beach. Drawn over the land round the sea */
function gPoolTide(Pl,vx0,vy0,vx1,vy1,vw,vh,X0,Y0,u){gPoolDT(Pl);const B=Pl.tb,RS=Pl.tbR;if(!B||!B.length)return;const R=PWV.wash,up=PWV.washUp;
  const ox0=vx0,oy0=vy0,ox1=vx1,oy1=vy1,PB=Pl.tdC||(Pl.tdC={c:document.createElement('canvas'),t:-9}),fresh=t>=PB.t&&t-PB.t<PWV.reT&&vx0>=PB.x0&&vy0>=PB.y0&&vx1<=PB.x1&&vy1<=PB.y1;/* kept a moment, as the waves (gPoolWaves) */
  if(!fresh){vx0=Math.max(0,vx0-PWV.reM);vy0=Math.max(0,vy0-PWV.reM);vx1=Math.min(Pl.W0,vx1+PWV.reM);vy1=Math.min(Pl.H0,vy1+PWV.reM);vw=vx1-vx0;vh=vy1-vy0;gPxOwn(PB,vw,vh)}
  const WO=Pl.two||(Pl.two=gWashOff(B,RS,4,Pl.H0,Pl.ph)),U=PB.u,pt=(x,y,c)=>{U[x-vx0+(y-vy0)*vw]=PCOL[c]||pcol(c)};let n=0;
  if(!fresh)for(let y=Math.max(0,vy0);y<Math.min(Pl.H0,vy1);y++)for(let i=RS[y];i<RS[y+1];i++){const x=B[i*4];if(x<vx0||x>=vx1)continue;const d=B[i*4+2];
    const c=gSeaWashO(WO[i],Pl.ph),big=gSeaWash.big,e=R*big*gSeaWash.f+Math.sin(x*.11+y*.07)*.8,h=ghs(x,y,78);
    if(d<e-1.2){pt(x,y,d>e-5&&h>.55?'#424c98':PWV.seaC[0]);n++}/* the sheet of water, foamy toward its edge *//* the sheet of water, foamy toward its edge */
    else if(d<e+.6){if(h>.1){pt(x,y,c<up?'#6a74c0':'#5a64b0');n++}}/* the foam at its edge *//* the foam at its edge */
    else if(c>=up){const m=R*big;if(d<m){const k=(c-up)/(1-up);if(((x+y)&1)===0&&h>.2+k*.5){pt(x,y,'#000');n++}else if(h>.93-k*.0&&k<.7){pt(x,y,'#2c3678');n++}}}/* drawing back: wet sand and bits of foam left behind */}
  if(!fresh){gPxPut(PB,null,0,0);PB.t=t;PB.x0=vx0;PB.y0=vy0;PB.x1=vx1;PB.y1=vy1;PB.n=n}if(PB.n)ctx.drawImage(PB.c,ox0-PB.x0,oy0-PB.y0,ox1-ox0,oy1-oy0,X0+ox0*u,Y0+oy0*u,(ox1-ox0)*u,(oy1-oy0)*u)}
/* a scratch picture the size of the part on screen, cleared, written a pixel at a time and put on in one go (gPoolWaves, gPoolTide); PCOL: '#rrggbb' as the pixel's word */
const PCOL={};function pcol(h){const v=parseInt(h.slice(1),16);return PCOL[h]=(0xff000000|((v&255)<<16)|(v&0xff00)|(v>>16))>>>0}
function gPxOwn(B,w,h){if(!B.id||B.id.width!==w||B.id.height!==h){B.id=new ImageData(Math.max(1,w),Math.max(1,h));B.u=new Uint32Array(B.id.data.buffer)}else B.u.fill(0);B.w=w;B.h=h;return B}
function gPxPut(B,g,x,y){const c=B.c;if(c.width<B.w||c.height<B.h){c.width=Math.max(c.width,B.w);c.height=Math.max(c.height,B.h)}c.getContext('2d').putImageData(B.id,0,0);if(g)g.drawImage(c,0,0,B.w,B.h,x,y,B.w,B.h)}
/* a lake's stones (Gage): scattered loosely along the shore, never in a row, each lying across the waterline as often as not (half in the shallows, half on the bank),
   so the shore line never cuts them off; the crags' stone colours, a dark wet line where the water meets one */
const PLS={gap:22/* px apart at least */,per:34/* px of shore for each */,land:6,water:9/* px either side of the waterline they may lie */};
function gLakeStones(Pl){gPoolDT(Pl);const W0=Pl.W0,H0=Pl.H0,D=Pl.DT,DL=Pl.DL,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),Q=id.data,rn=gRng(((Pl.x0*131+Pl.y0*977)|0)+4409);
  const sgn=q=>D[q]>0?D[q]:-DL[q],put=(x,y,C)=>{if(x<0||y<0||x>=W0||y>=H0)return;const o=(x+y*W0)*4;Q[o]=C[0];Q[o+1]=C[1];Q[o+2]=C[2];Q[o+3]=255};
  let L=0;for(let q=0;q<W0*H0;q++)if(D[q]>0&&D[q]<=1.5)L++;const n=Math.round(L/PLS.per),S=[];
  for(let tr=0;tr<n*30&&S.length<n;tr++){const x=Math.floor(rn()*W0),y=Math.floor(rn()*H0),v=sgn(x+y*W0);if(v<-PLS.land||v>PLS.water)continue;if(S.some(s=>Math.hypot(s[0]-x,(s[1]-y)*1.6)<PLS.gap*(.6+rn()*.8)))continue;S.push([x,y]);
    if(rn()<.3){const a=rn()*6.283,x2=Math.round(x+Math.cos(a)*(5+rn()*3)),y2=Math.round(y+Math.sin(a)*3);if(x2>=0&&y2>=0&&x2<W0&&y2<H0)S.push([x2,y2,1])}/* now and then a smaller one beside it */}
  for(const[x,y,sm]of S){const r=sm?1.5+rn():2+rn()*2.6,ry=r*.7;
    for(let yy=Math.floor(y-ry-2);yy<=y+ry+2;yy++)for(let xx=Math.floor(x-r-2);xx<=x+r+2;xx++){if(xx<0||yy<0||xx>=W0||yy>=H0)continue;const nx=(xx+.5-x)/r,ny=(yy+.5-y)/ry,q=nx*nx+ny*ny,wet=D[xx+yy*W0]>0;
      if(q<=1)put(xx,yy,ny<-.35?[150,144,136]:ny<.25?[96,92,88]:wet?[30,40,96]:[45,43,41]);else if(q<=1.6&&ny>0)put(xx,yy,wet?(ghs(xx,yy,85)<.4?[66,74,152]:[3,3,8]):[3,3,8])}}
  g.putImageData(id,0,0);return c}
