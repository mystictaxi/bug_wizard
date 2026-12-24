// DRAWBRIDGES: old grey planks slung on ropes between posts, east-west (the deck sags, and dips under him as he crosses) or north-south.
// An outdoor map lays them in its level file: "bridges":[[x,y,w,d],...], d of 2 for one running east-west, w of 2 for one running north-south.
// The deck is drawn with the floor; an east-west bridge's near rail stands in front of whoever is on it, as any standing piece (gCragArt).
const BRG={M:18/* art px above its row: the posts and the back rope */,SAG:12/* the arc's drop at the middle of a long one */,DIP:4,POST:40/* px between posts */,TH:14/* the deck's thickness */,FT:5/* px his boot soles stand below his point */,EX:14/* px the deck runs on onto the terrace each end, its anchor posts there */};
function brgOn(R){return P.y>=R.y&&P.y<R.y+R.d&&P.x>R.x-.2&&P.x<R.x+R.w+.2&&!P.drop&&!P.fly}
function brgSag(R,lx){const L=R.w*16,t=Math.max(0,Math.min(1,lx/L));let s=BRG.SAG*Math.sin(Math.PI*t)*Math.min(1,R.w/10);if(brgOn(R)){const px=(P.x-R.x)*16,k=Math.sin(Math.PI*Math.max(0,Math.min(1,px/L)));s+=BRG.DIP*k*Math.exp(-Math.pow((lx-px)/22,2))}return s}
/* on a bridge you walk its arc: held to the middle of the deck as it sags, or to the middle of a north-south one */
function brgKeep(){for(const R of gard&&gard.bridges||[])if(brgOn(R)){if(R.ns)P.x+=(R.x+1-P.x)*.35;else{const ty=R.y+(2+BRG.TH-2-BRG.FT+brgSag(R,(P.x-R.x)*16))/16/* his soles on the deck, just inside its front edge */;P.y+=(ty-P.y)*.35}return}}
/* nothing big grows by a bridge, least of all in front of it */function brgMark(mark){for(const[x,y,w,d]of L1.bridges||[])mark(x-2,y-2,w+4,d+8,0)}
function brgLay(G){if(!L1.bridges)return;if(L1.bare)/* the studio's: nothing but the bridge */{for(const m of['trees','rocks','bushes','logs','skel','stumps','mist','air','puffs','flowers','bones'])if(Array.isArray(G[m]))G[m].length=0;G.grass.fill(0);if(G.weed)G.weed.fill(0)}G.bridges=L1.bridges.map(([x,y,w,d],i)=>({x,y,w,d,ns:d>w?1:0,sd:5+i}));
  for(const R of G.bridges){for(let b=0;b<R.d;b++)for(let a=0;a<R.w;a++){const k=R.x+a+(R.y+b)*W;for(const m of['grass','weed','wet'])if(G[m])G[m][k]=0;solid[k]=0}if(!R.ns)G.rocks.push({x:R.x,y:R.y,w:R.w,d:R.d,crag:1,rail:R,sd:R.sd})}}
function gDrawBridges(i0,i1,j0,j1){const L=gard.bridges;if(!L)return;const u=Math.max(1,Math.round(TS/16));ctx.save();ctx.imageSmoothingEnabled=false;
  for(const R of L){if(R.x>i1+2||R.x+R.w<i0-2||R.y>j1+2||R.y+R.d<j0-2)continue;const A=R.ns?gBridgeNSArt(R):gBridgeArt(R,0);ctx.drawImage(A.c,Math.round(X(R.x+R.w/2)-A.W0/2*u),Math.round(Y(R.y+R.d/2)-A.ay*u),A.W0*u,A.H0*u)}ctx.restore()}
function gBridgeArt(R,front){const key=front?'cf':'cb',on=brgOn(R),sig=on?Math.round((P.x-R.x)*16):-1;if(R[key]&&R[key].sig===sig)return R[key];
  const M=BRG.M,EX=BRG.EX,O=4+EX,W0=R.w*16+8+2*EX,H0=M+R.d*16+10,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const WD=[[20,19,18],[45,43,41],[70,67,64],[96,92,88],[150,144,136]]/* old grey wood, bleached */,RP=[[96,92,88],[150,144,136]],put=(x,y,C)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255};
  const sg=lx=>brgSag(R,lx),L=R.w*16,n=Math.max(1,Math.round(L/BRG.POST)),posts=[];for(let i=0;i<=n;i++)posts.push(i*L/n);
  const yb=M+2/* the deck's back edge at the ends; it sags from there */,yf=yb+BRG.TH/* its front edge */,A0=-EX+5,A1=L+EX-5/* the anchor posts, standing on the terrace either end */;posts[0]=A0;posts[n]=A1;
  const post=(lx,y0,big)=>{const x=lx+O;if(big){for(let y=y0-17;y<=y0+1;y++){put(x-2,y,CRG_K);put(x-1,y,y<y0-15?WD[4]:WD[3]);put(x,y,y<y0-15?WD[4]:WD[2]);put(x+1,y,WD[1]);put(x+2,y,CRG_K)}for(let k=-2;k<=2;k++)put(x+k,y0-18,CRG_K);for(const ry of[y0-13,y0-11])for(let k=-1;k<=1;k++)put(x+k,ry,RP[(k+2)&1]);for(let k=-3;k<=3;k++){put(x+k,y0+2,k*k>4?WD[0]:CRG_K)}return}/* a thick stake driven into the rock, the rope lashed round it */for(let y=y0-14;y<=y0+1;y++){put(x-1,y,CRG_K);put(x,y,y<y0-12?WD[4]:WD[2]);put(x+1,y,CRG_K)}put(x,y0-15,CRG_K)};
  const rope=(ya)=>{for(let k=0;k<posts.length-1;k++){const a=posts[k],b=posts[k+1];for(let lx=a;lx<=b;lx++){const t=(lx-a)/(b-a),y=ya+sg(lx)+4*Math.sin(Math.PI*t)-(k===0||k===posts.length-2?1:0);put(lx+O,y,RP[1]);put(lx+O,y+1,CRG_K)}}};
  if(!front){for(let i=0;i<posts.length;i++)post(posts[i],yb+sg(posts[i]),i===0||i===n);rope(yb-12);
    for(let lx=A0-3;lx<A1+3;lx++){const s=sg(lx),gap=((lx%4)+4)%4===3,land=lx<0||lx>=L;for(let y=yb;y<=yf;y++){const yy=y+s;put(lx+O,yy,gap?CRG_K:y===yb?WD[4]:y===yf?WD[1]:WD[3])}put(lx+O,yf+s+1,CRG_K);if(((lx%4)+4)%4===1&&!land)put(lx+O,yf+s+2,WD[0])}}/* the deck runs on past the drop and lies on the terrace either end */
  else{for(let lx=A0-3;lx<A1+3;lx++){const s=sg(lx),gap=((lx%4)+4)%4===3;for(let y=yf-1;y<=yf;y++)put(lx+O,y+s,gap?CRG_K:y===yf?WD[1]:WD[3]);put(lx+O,yf+s+1,CRG_K)}/* the deck's front lip over his boot soles */for(let i=0;i<posts.length;i++)post(posts[i],yf+sg(posts[i]),i===0||i===n);rope(yf-12);for(let lx=A0+6;lx<A1-3;lx+=6){const y0=yf-12+sg(lx),y1=yf+sg(lx);for(let y=y0+5;y<y1;y++)if(((y+lx)&1)===0)put(lx+O,y,RP[0])}}
  g.putImageData(id,0,0);return R[key]={c,W0,H0,ay:M+R.d*8,hz:1,sig}}
// a long bridge north-south: planks across, a post every few tiles each side, a rope rail along each side sagging between them,
// its south end's edge showing how thin it is up there
function gBridgeNSArt(R){if(R.cart)return R.cart;const T0=18,W0=40,H0=T0+R.d*16+8,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const WD=[[20,19,18],[45,43,41],[70,67,64],[96,92,88],[150,144,136]],RP=[[96,92,88],[150,144,136]],put=(x,y,C)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=(x+y*W0)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255};
  const L=R.d*16,x0=6,x1=W0-7,y0=T0;
  for(let py=y0;py<y0+L;py++){const r=(py-y0)%5,gap=r===4;for(let px=x0;px<=x1;px++)put(px,py,px===x0||px===x1?CRG_K:gap?CRG_K:r===0?WD[4]:r===3?WD[2]:WD[3])}
  for(let px=x0;px<=x1;px++){for(let k=0;k<3;k++)put(px,y0+L+k,k===2?CRG_K:WD[1])}/* the deck's south edge: thin */
  const n=Math.max(1,Math.round(L/40)),pp=[];for(let i=0;i<=n;i++)pp.push(y0+i*L/n);
  for(const side of[x0-3,x1+3]){for(const y of pp){for(let k=-14;k<=1;k++){put(side-1,y+k,CRG_K);put(side,y+k,k<-12?WD[4]:WD[2]);put(side+1,y+k,CRG_K)}put(side,y-15,CRG_K)}
    for(let i=0;i<pp.length-1;i++){const a=pp[i],b=pp[i+1];for(let y=a;y<=b;y++){const t=(y-a)/(b-a),dx=(side<W0/2?-1:1)*Math.round(2*Math.sin(Math.PI*t));put(side+dx,y-12+3*Math.sin(Math.PI*t),RP[1])}}}
  g.putImageData(id,0,0);return R.cart={c,W0,H0,ay:T0+R.d*8,hz:1}}
/* the studio's: a bare clearing with one bridge */
function brgDemo(ns){const d=edNew(40,40),Z=pmDecode(d.paint.z,d.W*d.H);for(let y=PM_M+2;y<d.H-PM_M-2;y++)for(let x=PM_M+2;x<d.W-PM_M-2;x++)Z[x+y*d.W]=2;d.paint.z=pmEncode(Z);
  d.bridges=[ns?[PM_M+14,PM_M+10,2,8]:[PM_M+11,PM_M+12,8,2]];d.bare=1;d.start=[PM_M+14.5,PM_M+20.5];return levelIn(d)}
piece('drawbridge',{kind:'terrain',label:'Drawbridge',studio:['drawbridge','drawbridge_ns'],drawnBy:'gBridgeArt, gBridgeNSArt (src/outdoors/drawbridge.js)'});
