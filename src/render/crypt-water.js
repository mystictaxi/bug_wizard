// THE CRYPT'S WATER (src/levels/crypt.js builds CRY): the whole floor under still, black water. Ankle deep it is black too, the floor never
// showing through; the knee-deep sinks are black, with a dark lip where the floor drops away. Algae as in the forest's swamp (pools.js):
// passages scummed over wall to wall, or a ragged fringe along the walls; wading stirs it, it drifts back. A thin wet line at every wall's
// foot and a faint ripple just inside it; rings spread from your feet. Baked in chunks of 16x16 tiles; only the moving parts are per frame.
const CRY_CH=16,CRY_WL=8/16/* waist deep (owner, Dec 11): the surface 8 art px up his body (draw.js cuts him there; ghouls too) */;
function cryChunk(cxk,cyk){const S=16,x0=cxk*CRY_CH,y0=cyk*CRY_CH,W0=CRY_CH*S,H0=W0,pad=16,PW=W0+pad*2,PH=H0+pad*2,D=CRY.d,AL=CRY.alg;
  const dAt=CRY.pm?(gx,gy)=>CRY.pm(gx,gy)/* outside (the abbey's flood): its own shore, pixel by pixel */:(gx,gy)=>{const i=Math.floor(gx/S),j=Math.floor(gy/S);return i<0||j<0||i>=W||j>=H?0:D[i+j*W]};
  // distance (px) to the nearest dry pixel, in the padded box (two-pass chamfer)
  const E=new Float32Array(PW*PH);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)E[x+y*PW]=dAt(x0*S+x-pad,y0*S+y-pad)?1e4:0;
  for(let y=1;y<PH;y++)for(let x=1;x<PW-1;x++){const q=x+y*PW;if(E[q])E[q]=Math.min(E[q],E[q-1]+1,E[q-PW]+1,E[q-PW-1]+1.4,E[q-PW+1]+1.4)}
  for(let y=PH-2;y>=0;y--)for(let x=PW-2;x>0;x--){const q=x+y*PW;if(E[q])E[q]=Math.min(E[q],E[q+1]+1,E[q+PW]+1,E[q+PW+1]+1.4,E[q+PW-1]+1.4)}
  const F=new Uint8Array(W0*H0),ed=new Float32Array(W0*H0);for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;F[q]=dAt(x0*S+x,y0*S+y);ed[q]=E[x+pad+(y+pad)*PW]}
  if(!F.some(v=>v))return{x0,y0,W0,H0,empty:1};
  const base=document.createElement('canvas');base.width=W0;base.height=H0;const bg=base.getContext('2d'),bi=bg.createImageData(W0,H0),B=bi.data;
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0,o=q*4,v=F[q];if(!v)continue;const b=BAY[(x&3)+(y&3)*4],e=ed[q],gx=x0*S+x,gy=y0*S+y;let C,a;
    if(v===2){const lip=dAt(gx,gy-3)===1||dAt(gx-2,gy)===1||dAt(gx+2,gy)===1;C=lip?[2,2,6]:b<2?[8,12,30]:[3,5,14];a=1}/* the sink: black, a dark lip where the floor drops away */
    else{C=[3,5,14];a=1}/* black water: nothing of the floor shows through anywhere, even where the scum is stirred away *//* ankle deep: a flat dark sheen over the stone, no dither of its own (owner, Dec 11: it read dithery and flickery; the palette pass dithers it once, like the forest's pools) */
    if(e<=1.5){C=[2,3,8];a=1}/* the wet foot of the wall */
    B[o]=C[0];B[o+1]=C[1];B[o+2]=C[2];B[o+3]=Math.round(a*255)}
  bg.putImageData(bi,0,0);
  // algae: full passages scummed over (the share eased across a tile so the scum's edge is ragged, not a tile's), every wall fringed
  const alg=[];let s=(x0*131+y0*977+7)|0;const r=()=>(s=(s*16807+11)%2147483647)/2147483647,FU=CRY.fu,fuT=(i,j)=>i<0||j<0||i>=W||j>=H?0:FU[i+j*W],fullAt=(gx,gy)=>{/* the eased scum share, read smoothly between tile centres */const fx=gx/S-.5,fy=gy/S-.5,i=Math.floor(fx),j=Math.floor(fy),a=fx-i,b=fy-j;return(fuT(i,j)*(1-a)+fuT(i+1,j)*a)*(1-b)+(fuT(i,j+1)*(1-a)+fuT(i+1,j+1)*a)*b};

  if(!CRY.clean/* clean water: an interior's */)for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(!F[q])continue;const gx=x0*S+x,gy=y0*S+y,e=ed[q],pt=Math.sin(gx*.07+gy*.03)*.5+Math.sin(gx*.19-gy*.11)*.35+Math.sin(gy*.23+gx*.05)*.25,lim=5+Math.max(0,pt+.3)*9;
    const fu=F[q]===2?0:fullAt(gx,gy),ramp=Math.max(0,Math.min(1,(fu-.12)/.6)),pf=ramp>=1?.8:ramp>0&&(BAY[(x&3)+(y&3)*4]+.5)/16<ramp?.8:0/* the scum thins out through an ordered dither, never a hard line (owner, Dec 10) */,pe=e<=lim?(e<=4?.85:.6)*(1-e/(lim+1)*.5):0,p=Math.max(pf,pe);if(r()>p)continue;
    alg.push({x,y,dx:0,dy:0,vx:0,vy:0,s:0,c:pe>pf?(e<lim*.5?0:1):(((gx*73856093)^(gy*19349663))>>>0)%5<2?1:0})}/* the two tones mixed pixel by pixel, never in broad streaks: the palette pass split streaks into bright and dark bands under the torch */
  // ripple just inside the walls: the near shore and the sides (pools.js's rim)
  const rim=[];for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(F[q]!==1)continue;const e=ed[q];if(e>2.2&&e<3.3&&(x&1))rim.push(x,y)}
  const sc=document.createElement('canvas');sc.width=W0;sc.height=H0;const img=new ImageData(W0,H0);
  return{x0,y0,W0,H0,F,base,alg,rim,sc,img,U:new Uint32Array(img.data.buffer),act:[],ab:null,ph:r()*6}}
/* a chunk's flecks of scum as flat arrays (spot, colour), for the ones nothing has stirred yet; once a wake touches one it goes to C.mv, drawn one by one */
function cryStill(C){const L=C.alg,n=L.length,SX=C.sx=new Int16Array(n),SY=C.sy=new Int16Array(n),SC=C.sc2=new Uint32Array(n),SK=C.sk=new Uint8Array(n);C.mv=[];
  for(let i=0;i<n;i++){const a=L[i];a.si=i;SX[i]=a.x;SY[i]=a.y;SC[i]=a.c?0xff0e260c:0xff103010;if(a.dx||a.dy||a.on||a.s||a.mvd){SK[i]=1;a.mvd=1;a.mi=C.mv.length;C.mv.push(a)}}
  /* and drawn ready in the three places a row's sway can put them (a pixel left, none, right): each frame a row is copied from the one its sway picks */
  const W0=C.W0,H0=C.H0,F=C.F;C.sv=[-1,0,1].map(o=>{const V=new Uint32Array(W0*H0);for(let i=0;i<n;i++){if(SK[i])continue;const x=SX[i]+o;if(x<0||x>=W0)continue;const q=x+SY[i]*W0;if(F[q])V[q]=SC[i]}return V})}
function cryMoved(C,a){if(!C.sx)cryStill(C);if(a.mvd)return;a.mvd=1;C.sk[a.si]=1;a.mi=C.mv.length;C.mv.push(a);for(let o=-1;o<=1;o++){const x=a.x+o;if(x>=0&&x<C.W0)C.sv[o+1][x+a.y*C.W0]=0}/* out of the ready rows: it is drawn on its own now */}
/* settled back home (under a twentieth of a pixel off): back into the ready rows, off the list drawn one by one */
function cryStill1(C,a){if(!a.mvd||!C.sx)return;a.dx=a.dy=0;a.mvd=0;C.sk[a.si]=0;const L=C.mv,j=a.mi,e=L.pop();if(e!==a){L[j]=e;e.mi=j}
  const c=C.sc2[a.si];for(let o=-1;o<=1;o++){const x=a.x+o;if(x<0||x>=C.W0)continue;const q=x+a.y*C.W0;if(C.F[q])C.sv[o+1][q]=c}}
function cryAlgB(C){if(!C.ab){const NB=C.W0>>3;C.ab=Array.from({length:NB*NB},()=>[]);for(const a of C.alg)C.ab[(a.x>>3)+(a.y>>3)*NB].push(a)}return C.ab}/* the flecks by where they lie, in 8-px buckets (a grid) */
/* everything wading this frame: you, and every living creature on its feet in the water (ghouls, bugs, folk), with how fast it moves (tiles/s) */
function cryWaders(dt){const L=[],wet=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*W;return k>=0&&k<N&&!!CRY.d[k]};
  const add=(o,x,y,vx,vy)=>{if(vx==null){const ok=o._wt===draw.fn-1||o._wt===draw.fn;vx=ok&&dt>0?(x-o._wx)/dt:0;vy=ok&&dt>0?(y-o._wy)/dt:0;o._wx=x;o._wy=y;o._wt=draw.fn;o._wvx=(o._wvx||0)*.6+vx*.4;o._wvy=(o._wvy||0)*.6+vy*.4;vx=o._wvx;vy=o._wvy}
    L.push({o,x,y,vx,vy,mv:Math.min(1,Math.hypot(vx,vy)),wet:wet(x,y),dz:o===P?(Y(P.y)+Math.max(1,Math.round(TS/16))*6-pWaterY(P.wd||0))/TS:o.st!=null&&ghouls.includes(o)?CRY_WL:0})};/* dz: how far up its body the surface sits (tiles): its rings and the scum it parts are drawn there, at the waterline, not at its feet */
  if(!P.fly)add(P,P.x,P.y,P.vx||0,P.vy||0);L[0]&&(L[0].mv=Math.min(1,Math.hypot(P.vx||0,P.vy||0)));
  for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die'&&!g.studio)add(g,g.x,g.y);
  for(const m of mites)if(!m.dead&&!m.fly&&!(m.climb>0))add(m,m.x,m.y);for(const b of beetles)if(!b.dead)add(b,b.x,b.y);for(const f of foes)if(!f.dead)add(f,f.x,f.y);
  for(const c of cents)if(!c.dead&&c.segs[0]&&!c.segs[0].hidden)add(c,c.segs[0].x,c.segs[0].y);for(const f of folk)if(f.state!=='dead'&&f.state!=='saved')add(f,f.x,f.y);
  for(const e of skulls)if(!e.studio&&e.st!=='dead'&&e.st!=='under'){add(e,e.x,e.y);L[L.length-1].big=1}
  /* the flotsam, while it slides: it parts the scum and leaves rings like anything wading, at the surface */
  for(const o of L1.flot||[]){const sp=Math.hypot(o.vx,o.vy);if(sp>.12)L.push({o,x:o.x,y:o.y,vx:o.vx,vy:o.vy,mv:Math.min(1,sp*.6),wet:true,dz:CRY_WL})}
  return L}
function cryptWaterDraw(i0,i1,j0,j1){if(!CRY)return;const nxc=Math.ceil(W/CRY_CH),nyc=Math.ceil(H/CRY_CH);if(!CRY.ch)CRY.ch=new Array(nxc*nyc).fill(null);const u=Math.max(1,Math.round(TS/16));
  // rings from your feet: dropped where you wade, each spreading at its own pace (pools.js)
  if(CRY.wrF!==draw.fn){CRY.wrF=draw.fn;const R=CRY.wr||(CRY.wr=[]),dt=Math.min(.1,t-(CRY.wrT??t));CRY.wrT=t;CRY.wad=cryWaders(dt);
    /* every living thing wading (owner: "any living moving creature should leave trails and ripples in algae"): rings from its feet, more as it moves; you leave them standing too */
    if(state==='play'&&!STUDIO)for(const w of CRY.wad){if(!w.wet)continue;const o=w.o;
      /* the head is huge: wide slow rings off its whole bulk, all the time, and smaller ones slopping off its sides as it moves */
      if(w.big){o._wrC=(o._wrC||0)+dt*(.9+w.mv*2.2);if(o._wrC>=1){o._wrC-=1;R.push({x:w.x,y:w.y+.1,b:t,r0:40,v:16,L:56})}o._wrS=(o._wrS||0)+dt*w.mv*5;while(o._wrS>=1){o._wrS-=1;const a=Math.random()*6.283;R.push({x:w.x+Math.cos(a)*2.4,y:w.y+.1+Math.sin(a)*.9,b:t})}continue}o._wrC=(o._wrC||0)+dt*(o===P?1.2+w.mv*2:w.mv>.05?.5+w.mv*1.8:0);if(o._wrC>=1||(o===P&&!R.length)){o._wrC=o._wrC>=1?o._wrC-1:0;R.push(o===P?wadeRing(w.x):{x:w.x,y:w.y+.2-w.dz,b:t})}}
    for(let q=R.length-1;q>=0;q--)if((t-R[q].b)*(R[q].v||6)>(R[q].L||13))R.splice(q,1)}
  {const D=CRY.dr;for(let q=D.length-1;q>=0;q--)if(1+(t-D[q].b)*6>9)D.splice(q,1)}
  ctx.save();ctx.imageSmoothingEnabled=false;
  for(let cyk=Math.max(0,Math.floor(j0/CRY_CH));cyk<=Math.min(nyc-1,Math.floor((j1+1)/CRY_CH));cyk++)for(let cxk=Math.max(0,Math.floor(i0/CRY_CH));cxk<=Math.min(nxc-1,Math.floor(i1/CRY_CH));cxk++){
    const ci=cxk+cyk*nxc,C=CRY.ch[ci]||(CRY.ch[ci]=cryChunk(cxk,cyk));if(C.empty)continue;const X0=Math.round(X(C.x0)),Y0=Math.round(Y(C.y0));
    ctx.drawImage(C.base,X0,Y0,C.W0*u,C.H0*u);waterKeep(waterMaskOf(C,C.F,C.W0,C.H0,0),0,0,C.W0,C.H0,X0,Y0,C.W0*u,C.H0*u);
    // your wake stirs the scum near you; the stirred bits drift back
    const ws=pfmT();if(state==='play'&&!STUDIO&&C.alF!==draw.fn){C.alF=draw.fn;const AC=C.act,fn=draw.fn;
      /* only what the torch reaches is stirred and settles: past it the water is black, and the flecks there wait (a churchful of ghouls wading in the dark was most of the flood's cost) */
      const LR=(roomLitAt(P.x,P.y)>=0?40:NTR*(1+(TLD.on?TLD.of:0)))+2,dC=Math.hypot(Math.max(C.x0-P.x,0,P.x-C.x0-CRY_CH),Math.max(C.y0-P.y,0,P.y-C.y0-CRY_CH)),lit=dC<LR+3;
      const WD=lit?(CRY.wad||[]).filter(w=>{const px=(w.x-C.x0)*16,py=(w.y+.2-w.dz-C.y0)*16,WR=w.big?40:14;return w.wet&&Math.hypot(w.x-P.x,w.y-P.y)<LR+WR/16&&!(px<-WR-2||py<-WR-2||px>C.W0+WR+2||py>C.H0+WR+2)}):[];
      /* the stirred flecks by where they have drifted to, in 8-px buckets (a grid kept on the chunk, emptied each frame), only when someone wades here */
      const NB=C.W0>>3;let AS=null,AO=null;if(WD.length){/* a counting sort into flat arrays: AO[b]..AO[b+1] are bucket b's flecks in AS */const n=AC.length,BI=C.abi&&C.abi.length>=n?C.abi:(C.abi=new Int32Array(n*2+64));AO=C.abo||(C.abo=new Int32Array(NB*NB+1));AO.fill(0);
        for(let i=0;i<n;i++){const a=AC[i],bx=Math.floor((a.x+a.dx)/8),by=Math.floor((a.y+a.dy)/8),b=bx>=0&&by>=0&&bx<NB&&by<NB?bx+by*NB:-1;BI[i]=b;if(b>=0)AO[b+1]++}
        for(let b=0;b<NB*NB;b++)AO[b+1]+=AO[b];AS=C.abs&&C.abs.length>=n?C.abs:(C.abs=new Array(n*2+64));const FP=C.abf||(C.abf=new Int32Array(NB*NB));FP.set(AO.subarray(0,NB*NB));for(let i=0;i<n;i++){const b=BI[i];if(b>=0)AS[FP[b]++]=AC[i]}}
      CRY.wad.forEach((w,wi)=>{if(!WD.includes(w))return;const px=(w.x-C.x0)*16,py=(w.y+.2-w.dz-C.y0)*16,WR=w.big?40:14;const mv=w.mv,tvx=w.vx*16/60*.85,tvy=w.vy*16/60*.85,stamp=fn*64+wi;
        const wake=a=>{if(a.wf===stamp)return;a.wf=stamp;const ex=a.x+a.dx-px,ey=(a.y+a.dy-py)*2.2;if(ex<WR&&ex>-WR&&ey<WR&&ey>-WR){const d=Math.hypot(ex,ey)+.01;if(d<WR){const f=(WR-d)/WR;a.vx+=(tvx-a.vx)*f*.3*mv+ex/d*f*(.05+mv*.12)+(Math.random()-.5)*f*.25*mv;a.vy+=(tvy-a.vy)*f*.3*mv+ey/d*f*(.03+mv*.06)+(Math.random()-.5)*f*.12*mv;a.s=Math.min(1,a.s+f*(.05+mv*.25));if(!a.on){a.on=1;AC.push(a)}if(!a.mvd)cryMoved(C,a)}}};
        const Bm=cryAlgB(C);for(let cy=Math.max(0,(py-WR*.5-1)>>3);cy<=Math.min(NB-1,(py+WR*.5+1)>>3);cy++)for(let cx=Math.max(0,(px-WR-1)>>3);cx<=Math.min(NB-1,(px+WR+1)>>3);cx++){const L=Bm[cx+cy*NB];if(L.length)for(const a of L)wake(a)}
        /* the stirred ones, where they have drifted to: only the buckets round this wader (every stirred fleck tried by every wader was most of the flood's cost) */for(let cy=Math.max(0,Math.floor((py-WR*.5)/8)-1);cy<=Math.min(NB-1,Math.floor((py+WR*.5)/8)+1);cy++)for(let cx=Math.max(0,Math.floor((px-WR)/8)-1);cx<=Math.min(NB-1,Math.floor((px+WR)/8)+1);cx++){const b=cx+cy*NB,e=AO[b+1];for(let j=AO[b];j<e;j++)wake(AS[j])}});
      if(lit)for(let i=AC.length-1;i>=0;i--){const a=AC[i];if(a.s<.003&&Math.abs(a.vx)<.002&&Math.abs(a.vy)<.002&&Math.abs(a.dx)<.05&&Math.abs(a.dy)<.05){a.vx=a.vy=a.s=0;a.on=0;AC[i]=AC[AC.length-1];AC.pop();cryStill1(C,a);continue}
        const k=.0012*(1-a.s)*(1-a.s);a.vx=(a.vx-a.dx*k)*.95;a.vy=(a.vy-a.dy*k)*.95;const nx=Math.round(a.x+a.dx+a.vx),ny=Math.round(a.y+a.dy+a.vy);if(nx<0||ny<0||nx>=C.W0||ny>=C.H0||!C.F[nx+ny*C.W0]){a.vx*=-.3;a.vy*=-.3}else{a.dx+=a.vx;a.dy+=a.vy}a.s*=.993}}
    pfm('     water: stir',ws);const wd=pfmT();const U=C.U,W0=C.W0,H0=C.H0,F=C.F,CS=0xff1e4a1e,CA=0xff0e260c,CB=0xff103010,RL=0xff98584a/* #4a5898 */,RD=0xff78362c/* #2c3678 */,RF=0xff60281e/* #1e2860 */;
    const RS=C.rs||(C.rs=new Float64Array(H0)),RO=C.ro||(C.ro=new Int8Array(H0));for(let y=0;y<H0;y++){RS[y]=Math.sin(t*.4+y*.3)*.6;RO[y]=Math.round(RS[y])}/* each row's sway, worked out once a row (not once a fleck: a flooded chunk holds tens of thousands) */
    {if(!C.sx)cryStill(C);const SV=C.sv;for(let y=0;y<H0;y++)U.set(SV[RO[y]+1].subarray(y*W0,y*W0+W0),y*W0)}/* the flecks nothing has stirred: ready-drawn rows, each taken from where its sway puts it */
    for(let i=0;i<C.rim.length;i+=2){const x=C.rim[i],y=C.rim[i+1],gx=C.x0*16+x,gy=C.y0*16+y,s=Math.sin(gx*.42+gy*.9-t*1.8)+Math.sin(gx*.17-t*.7)*.5;if(s>.6&&!U[x+y*W0])U[x+y*W0]=s>1.1?RL:RD}/* the lit rim lies under the scum */
        for(const a of C.mv){const x=Math.round(a.x+a.dx+RS[a.y]),y=Math.round(a.y+a.dy);if(x<0||y<0||x>=W0||y>=H0)continue;const q=x+y*W0;if(!F[q])continue;const c=a.s>.35?CS:a.c?CA:CB;U[q]=c;if(a.s>.5&&(a.x&1)){const x2=x+(a.vx>0?-1:1);if(x2>=0&&x2<W0)U[x2+y*W0]=c}}
    for(const Q of CRY.wr||[]){const r0=Q.r0||7,r=r0+(t-Q.b)*(Q.v||6)/* born outside his body: a small first ring under him read as his boots */,qx0=Math.round((Q.x-C.x0)*16),qy0=Math.round((ringY(Q)-C.y0)*16);if(qx0+r<0||qy0+r<0||qx0-r>W0||qy0-r>H0)continue;const fd=Q.L?1-(r-r0)/Q.L:1-Math.max(0,r-5)/15,sd=Math.round(Q.b*997)%97,c=fd>.6?RL:fd>.3?RD:RF;
      for(let a=0,ai=0;a<6.283;a+=.9/r,ai++){if(((ai*7919+sd*31)%97)/97>fd*1.1)continue;const qx=Math.round(qx0+Math.cos(a)*r),qy=Math.round(qy0+Math.sin(a)*r*.42);if(qx>=0&&qy>=0&&qx<W0&&qy<H0&&F[qx+qy*W0])U[qx+qy*W0]=c}}
    // your flame on the water: its mirror image hanging upside down below the torch, once (pools.js)
    if(state==='play'&&LX>-100&&P._pilot){const tu=Math.max(1,TS/16),sa=Math.sin(P._hold??P.aim),gy=P.y+.3+(P.pose==='carry'?Math.min(0,sa)*.4:sa*.6),gx=P.x+(P._pilot[0]-X(P.x))/TS,hf=clamp((Y(gy)-P._pilot[1])/tu,4,sa<-.2?7:8),rx=(gx-C.x0)*16,ry=(gy-C.y0)*16+hf+Math.max(0,.5-Math.abs(sa))*6;
      if(rx>-8&&ry>-12&&rx<W0+8&&ry<H0+12){
        for(let i=0;i<5;i++){const y=Math.round(ry-1+i*2),wd=Math.max(1,Math.round((4.5-i*.6)*(.75+.25*Math.sin(t*9+i*1.7)))),x=Math.round(rx-wd/2+Math.sin(t*3.1+i*.9)*(.6+i*.15));if(y<0||y>=H0)continue;const c=i<2?0xff50a0f0:i<3?0xff306ad0:0xff18347a;for(let xx=Math.max(0,x);xx<Math.min(W0,x+wd);xx++)if(F[xx+y*W0]===1)U[xx+y*W0]=c}}}
    for(const Q of CRY.dr){const r=1+(t-Q.b)*6,qx0=Math.round((Q.x-C.x0)*16),qy0=Math.round((Q.y-C.y0)*16);if(qx0+r<0||qy0+r<0||qx0-r>W0||qy0-r>H0)continue;const fd=1-r/9,c=fd>.55?RL:fd>.25?RD:RF;/* a drip's ring: small, quick, gone */
      for(let a=0,ai=0;a<6.283;a+=1/r,ai++){if(((ai*7919)%97)/97>fd*1.2)continue;const qx=Math.round(qx0+Math.cos(a)*r),qy=Math.round(qy0+Math.sin(a)*r*.42);if(qx>=0&&qy>=0&&qx<W0&&qy<H0&&F[qx+qy*W0])U[qx+qy*W0]=c}}
    pfm('     water: flecks',wd);const wp=pfmT();C.sc.getContext('2d').putImageData(C.img,0,0);ctx.drawImage(C.sc,X0,Y0,W0*u,H0*u);pfm('     water: put',wp)}
  ctx.restore()}
piece('crypt_water',{kind:'terrain',label:'Monastery water (ankle deep; algae scum or fringe)',studio:['crypt_water'],drawnBy:'cryptWaterDraw (src/render/crypt-water.js) from CRY (cryptWater, src/levels/crypt.js): per tile depth and algae'});
