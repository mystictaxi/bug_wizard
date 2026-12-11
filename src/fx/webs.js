// WEBS: strands drawn as pixel art into a low-res buffer (1 px = 1 game pixel). Touching web tiles form patches: orb webs sit at hubs (corners first), loose tangles fill the rest.
// Strands fade in as webT grows, catch light (glint slides to the point nearest each light), tremble under spiders / a stuck player, billow with heat, and burn along their length.
let webWall=null;let WEB={walls:[],str:null,had:null,chk:0,cv:null,cx:null,img:null,buf:null};
function webSnap(x,y){// nearest floor spot ~1 tile off a wall (corners preferred): webs need something to hang from
  let best=null,bs=-1e9;const i0=Math.floor(x),j0=Math.floor(y);for(let b=-5;b<=5;b++)for(let a=-5;a<=5;a++){const i=i0+a,j=j0+b;if(isSolid(i,j)||(water&&water[i+j*W]))continue;let nx=0,ny=0,n=0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(isSolid(i+dx,j+dy)){nx-=dx;ny-=dy;n++}if(!n||n>2)continue;const sc=n*2-Math.hypot(a,b)*.5+Math.random()*.6;if(sc>bs){bs=sc;best=[i+.5+nx*.9,j+.5+ny*.9]}}
  return best&&!isSolid(Math.floor(best[0]),Math.floor(best[1]))?best:[x,y]}
function webHash(a,b){let h=(a*374761393+b*668265263)>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return(h^(h>>>16))>>>0}
function webOn(x,y){const i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=W||j>=H)return false;const k=i+j*W;return webT[k]>.05&&!solid[k]}
function webBuild(){// orbs hang from solid supports: a centre is only chosen where its spokes reach walls/furniture/columns all round (no anchor gap over ~200°),
  // spokes run to those anchors and split in a Y at the wall, frame threads join neighbouring anchors, and the spiral fills inside the frame
  const str=new Array(N),R=(h,n)=>((h>>>n)&1023)/1023,push=(k,s)=>{(str[k]||(str[k]=[])).push(s)},tk=(x,y)=>Math.floor(x)+Math.floor(y)*W,MAXR=2.7,NA=24;
  const slab=(x,y)=>{for(const hh of hearths){if(hh.side!==0)continue;const fy=y-hh.ty-1;if(fy>=0&&fy<.26&&x>hh.tx-.2&&x<hh.tx+(hh.wide||2)+.2)return true}return false};// the hearthstone in front of a fireplace stands proud of the floor: strands tie to its edge, not under it
  const post=(qx,qy)=>{if(!webPost)return false;const q=tk(qx,qy);return webPost[q]&&webT[q]>.05&&Math.hypot(qx-Math.floor(qx)-.5,qy-Math.floor(qy)-.5)<.3},cast=(x,y,a)=>{const dx=Math.cos(a),dy=Math.sin(a);for(let d=.35;d<=MAXR;d+=.06){const qx=x+dx*d,qy=y+dy*d;if(isSolid(Math.floor(qx),Math.floor(qy))||slab(qx,qy)||post(qx,qy))return d-.02}return 0};
  const anchors=(x,y)=>{const o=[];for(let q=0;q<NA;q++){const a=q*6.283/NA,d=cast(x,y,a);if(d)o.push([a,d])}return o};
  const maxGap=as=>{let m=0;for(let q=0;q<as.length;q++){const a1=as[q][0],a2=q+1<as.length?as[q+1][0]:as[0][0]+6.283;m=Math.max(m,a2-a1)}return as.length?m:7};
  const cand=[],VK=new Map();for(const w of WEB.walls)if(webT[w.k]>.05)cand.push({k:w.k,x:w.x,y:w.y,sc:1e8,D:1,SP:w.t?w:null});for(const v of webVics()){if(webT[v.k]<=.05)continue;VK.set(v.k,v);cand.push({k:v.k,x:v.x,y:v.y-.5,sc:1e9,V:v})}
  for(let k=0;k<N;k++){if(webT[k]<=.3||VK.has(k))continue;const i=k%W,j=(k/W)|0,h=webHash(i,j),x=i+.3+R(h,3)*.4,y=j+.3+R(h,13)*.4,as=anchors(x,y);if(as.length<4||maxGap(as)>3.6)continue;
    let md=0;for(const q of as)md+=q[1];md/=as.length;cand.push({k,x,y,sc:as.length*.5+webT[k]*3-md*1.2+R(h,20)*.5})}
  cand.sort((a,b)=>b.sc-a.sc);const hubs=[];for(const c of cand){if(hubs.some(q=>Math.hypot(q.x-c.x,q.y-c.y)<(c.V||q.V?2.4:2.9)))continue;hubs.push(c)}
  // patches still bare: settle for a web off one wall (spiral closed by a chord thread), as long as it has 3+ anchors
  for(let k=0;k<N;k++){if(webT[k]<=.3)continue;const i=k%W,j=(k/W)|0;if(hubs.some(q=>Math.hypot(q.x-i-.5,q.y-j-.5)<2.6))continue;const h=webHash(i,j),x=i+.3+R(h,3)*.4,y=j+.3+R(h,13)*.4,as=anchors(x,y);if(as.length>=3&&maxGap(as)<=4.4)hubs.push({k,x,y,sc:0})}
  for(const H0 of hubs){if(H0.SP){webSpan(H0.SP,push);continue}/* a web wall hangs upright across its gap (web-walls.js) */const{k,x:cx,y:cy,V}=H0,h=webHash(k,7),kt=(x,y)=>{const q=tk(x,y);return q>=0&&q<N&&webT[q]>.05?q:k};
    // pick well-spread anchors (at least ~30° apart)
    const all=anchors(cx,cy);if(all.length<2)continue;const pick=[];const sepA=H0.D?.3:.5;for(const q of all)if(!pick.length||q[0]-pick[pick.length-1][0]>=sepA)pick.push(q);if(pick.length>1&&pick[0][0]+6.283-pick[pick.length-1][0]<sepA)pick.pop();
    const sp=[];for(let q=0;q<pick.length;q++){const[a1,d1]=pick[q],[a2r,d2]=pick[(q+1)%pick.length],a2=q+1<pick.length?a2r:a2r+6.283,g=a2-a1,fr=g<=4.4&&pick.length>1;
      sp.push({a:a1,L:d1,anch:1,fr});if(!fr)continue;
      const P1=[cx+Math.cos(a1)*d1,cy+Math.sin(a1)*d1],P2=[cx+Math.cos(a2)*d2,cy+Math.sin(a2)*d2],n=Math.max(0,Math.round(g/.62)-1);
      push(k,{ax:P1[0],ay:P1[1],bx:P2[0],by:P2[1],sg:.03,ka:kt(P1[0],P1[1]),kb:kt(P2[0],P2[1]),hub:k,th:.08,ph:R(h,q)*6.283,fq:q});
      for(let m=1;m<=n;m++){const a=a1+g*m/(n+1),dx=Math.cos(a),dy=Math.sin(a),ex=P2[0]-P1[0],ey=P2[1]-P1[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-4)continue;const tt=((P1[0]-cx)*ey-(P1[1]-cy)*ex)/den;if(tt>.45&&tt<MAXR)sp.push({a,L:tt,anch:0,fr:1})}}
    sp.sort((p,q)=>p.a-q.a);const ns=sp.length,r0=V?.62:.16;for(const o of sp)o.km=kt(cx+Math.cos(o.a)*o.L*.5,cy+Math.sin(o.a)*o.L*.5);
    // frame threads depend on the spokes at both ends
    for(const L of str[k]||[])if(L.fq!=null){const A=pick[L.fq][0],B=pick[(L.fq+1)%pick.length][0];L.km=(sp.find(o=>o.anch&&o.a===A)||{}).km;L.k2=(sp.find(o=>o.anch&&o.a===B)||{}).km}
    for(let s2=0;s2<ns;s2++){const o=sp[s2],a=o.a,L=o.L,st=V?.5:0,ex=cx+Math.cos(a)*L,ey=cy+Math.sin(a)*L;
      if(o.anch&&L>.8){const yk=L*.8,yx=cx+Math.cos(a)*yk,yy=cy+Math.sin(a)*yk;push(k,{ax:cx+Math.cos(a)*st,ay:cy+Math.sin(a)*st,bx:yx,by:yy,sg:0,ka:k,kb:kt(yx,yy),km:o.km,hub:k,th:.05,ph:R(h,s2+1)*6.283});
        for(const sd of[-1,1]){const a2=a+sd*.16,d2=cast(cx,cy,a2)||L;push(k,{ax:yx,ay:yy,bx:cx+Math.cos(a2)*d2,by:cy+Math.sin(a2)*d2,sg:0,ka:kt(yx,yy),kb:kt(ex,ey),km:o.km,hub:k,th:.08,ph:R(h,s2+9)*6.283})}}
      else push(k,{ax:cx+Math.cos(a)*st,ay:cy+Math.sin(a)*st,bx:ex,by:ey,sg:0,ka:k,kb:kt(ex,ey),km:o.km,hub:k,th:.05,ph:R(h,s2+1)*6.283})}
    // spiral: only across sectors closed by a frame thread, and kept inside the frame
    const rs=H0.D?.12:.19;for(let q=0;q<22;q++)for(let s2=0;s2<ns;s2++){const o=sp[s2],o2=sp[(s2+1)%ns];if(!o.fr||ns<2)continue;const r1=r0+(q+s2/ns)*rs,r2=r0+(q+(s2+1)/ns)*rs;if(r1>o.L*.86||r2>o2.L*.86)continue;
      const ax=cx+Math.cos(o.a)*r1,ay=cy+Math.sin(o.a)*r1,bx=cx+Math.cos(o2.a)*r2,by=cy+Math.sin(o2.a)*r2;push(k,{ax,ay,bx,by,sg:.03,ka:kt(ax,ay),kb:kt(bx,by),km:o.km,k2:o2.km,th:.05+q*.012,ph:R(h,q+s2)*6.283,hub:k,ring:1})}}
  if(webN)for(let k=0;k<N;k++){if(!webN[k]||webT[k]<=.05)continue;/* the nest's web is a mat: silk crossing every tile and tying into its neighbours */const i=k%W,j=(k/W)|0,h=webHash(i,j+77),n3=webWall&&webWall[k]?3:2;
    for(let q=0;q<n3;q++){const a=R(h,q*3)*6.283,ax=i+.15+R(h,q+1)*.7,ay=j+.15+R(h,q+11)*.7,L=.5+R(h,q+21)*.7,bx=ax+Math.cos(a)*L,by=ay+Math.sin(a)*L,kb=tk(bx,by);push(k,{ax,ay,bx,by,sg:.02+R(h,q+4)*.03,ka:k,kb:kb>=0&&kb<N&&webT[kb]>.05?kb:k,th:.1,ph:R(h,q+2)*6.283})}}
  if(webPost)for(let k=0;k<N;k++){if(!webPost[k]||webT[k]<=.05)continue;const x=k%W+.5,y=((k/W)|0)+.5,h=webHash(k,3);for(let q=0;q<9;q++){const a=q*.7+R(h,q)*1.2,l=.12+R(h,q+5)*.22;push(k,{ax:x+Math.cos(a)*l,ay:y+Math.sin(a)*l*.7,bx:x-Math.cos(a)*l*.6,by:y-Math.sin(a)*l*.5,sg:.04,ka:k,kb:k,th:0,ph:R(h,q+2)*6.283})}}
  for(const v of webVics()){const k=v.k,sd=v.sd,x=v.x,y=v.y,S=(ax,ay,bx,by,sg)=>push(k,{ax,ay,bx,by,sg,ka:k,kb:k,th:0,ph:(ax*7+by*3)%6.283});
    if(v.p==='cocoon'||v.state){S(x,y-.95,x+sd*.55,y-1.25,.05);S(x,y-.8,x-sd*.35,y-1.3,.04);S(x+sd*.2,y-.5,x+sd*.6,y-.75,.03);S(x-sd*.2,y-.1,x-sd*.55,y+.25,.06);S(x,y-.15,x+sd*.25,y+.4,.05)}
    else{const h=v.p==='sprawl'?.2:.55;S(x-.45,y-h,x+.45,y-h-.35,.05);S(x-.4,y-h-.4,x+.4,y-h+.05,.05);S(x-.35,y+.05,x+.45,y-.3,.04);S(x+sd*.1,y-h-.5,x+sd*.6,y-h-.85,.04);S(x-sd*.3,y-.1,x-sd*.7,y+.3,.06)}}
  return str}
function webCheck(){if(!webT)return;if(!WEB.had||WEB.had.length!==N){WEB.had=new Uint8Array(N);WEB.str=null}let add=false;
  for(let k=0;k<N;k++){const on=webT[k]>.05?1:0;if(on&&!WEB.had[k])add=true;WEB.had[k]=on}if(add||!WEB.str)WEB.str=webBuild()}
function drawWebs(i0,i1,j0,j1){if(!webT)return;if(t-WEB.chk>.3||t<WEB.chk){WEB.chk=t;webCheck()}const str=WEB.str;if(!str)return;
  const u=Math.max(1,Math.round(TS/16)),bw=Math.ceil(VW/u)+3,bh=Math.ceil(VH/u)+3;
  if(!WEB.cv||WEB.cv.width!==bw||WEB.cv.height!==bh){WEB.cv=document.createElement('canvas');WEB.cv.width=bw;WEB.cv.height=bh;WEB.cx=WEB.cv.getContext('2d');WEB.img=WEB.cx.createImageData(bw,bh);WEB.buf=new Uint32Array(WEB.img.data.buffer)}
  const buf=WEB.buf;buf.fill(0);const ox=((Math.round(X(0))%u)+u)%u-u,oy=((Math.round(Y(0))%u)+u)%u-u,px=v=>(X(v)-ox)/u,py=v=>(Y(v)-oy)/u;
  const wcx=Math.round(camX*TS/u),wcy=Math.round(camY*TS/u);const plot=(x,y,r,g,b,a)=>{x|=0;y|=0;if(x<0||y<0||x>=bw||y>=bh)return;const i=x+y*bw,A=NESA?(a>.07||a*2.4*16>BAY[((x+wcx)&3)+((y+wcy)&3)*4]+.5?255:0)/* nes: a strand is solid (only the faintest thin out in a world-fixed dither), never a faint wash the palette would swallow */:Math.min(255,a*255)|0;if(!A)return;if(A>(buf[i]>>>24))buf[i]=(A<<24|b<<16|g<<8|r)>>>0};
  const line=(x0,y0,x1,y1,r,g,b,a)=>{x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy,n=0;
    for(;n<200;n++){plot(x0,y0,r,g,b,a);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
  const shakers=[];for(const f of foes)if(f.kind==='spider'&&!f.dead&&webOn(f.x,f.y))shakers.push([f.x,f.y,2.6,1.3]);if(P.webbed>0||P.snare)shakers.push([P.x,P.y,2.2,P.snare?(Math.hypot(P.inx||0,P.iny||0)>.3?1.6:.6):1.6*Math.min(1,P.webbed)]);
  const lights=[[LX,LY,3.6,1,1]];for(const l of lastLs){if(l[3]>.25&&Math.abs(l[0]-LX)+Math.abs(l[1]-LY)>.8&&l[0]>i0-4&&l[0]<i1+4&&l[1]>j0-4&&l[1]<j1+4)lights.push([l[0],l[1],Math.min(4,l[2]*.6),l[3],l[4]&&l[4][0]==='2'?2:0]);if(lights.length>8)break}
  const prog=k=>webB[k]>0?1-webB[k]/.6:0,seen=new Set();
  for(let j=j0-3;j<=j1+3;j++)for(let i=i0-3;i<=i1+3;i++){if(i<0||j<0||i>=W||j>=H)continue;const L=str[i+j*W];if(!L)continue;
    for(const s of L){const wa=webT[s.ka],wb=webT[s.kb];if(wa<=.05||wb<=.05||(s.hub!=null&&webT[s.hub]<=.05)||(s.km!=null&&webT[s.km]<=.05)||(s.k2!=null&&webT[s.k2]<=.05))continue;const w=s.hub!=null?webT[s.hub]:Math.min(wa,wb);if(w<s.th)continue;
      const fade=Math.min(1,(w-s.th)/.15),mx=(s.ax+(s.bx||s.ax))/2,my=(s.ay+(s.by||s.ay))/2+(s.lz||0)/* an upright web is lit where it stands, not where it is drawn */,mk=Math.floor(mx)+Math.floor(my)*W,hh=webH[mk]||0;
      const dT=Math.hypot(LX-mx,LY-my);let lit=Math.pow(Math.max(0,1-dT/3.6),1.6)+Math.max(0,shadeAt(mx,my)-.22-Math.pow(Math.max(0,1-dT/9.5),1.8));const al=(.02+.02*w+Math.min(1,lit*1.4)*.5)*fade;let r=232,g=228,b=218;if(hh>.05){g=Math.max(110,230-hh*120)|0;b=Math.max(30,200-hh*170)|0;r=255}
      if(s.dot){plot(px(s.ax),py(s.ay),r,g,b,al*.6);continue}
      const pa=prog(s.ka),pb=prog(s.kb),burning=pa>0||pb>0,fromA=pa>=pb,p=Math.max(pa,pb);if(burning){r=255;g=150;b=70}
      // dynamic sag: tremble near shakers, billow up with heat, droop once burnt through
      let dx=0,dy=0;for(const q of shakers){const d=Math.hypot(q[0]-mx,q[1]-my);if(d<q[2])dy+=Math.sin(t*38+s.ph)*q[3]*(1-d/q[2])}
      if(hh>.05)dy-=(.6+Math.sin(t*5+s.ph))*hh*1.4;
      const ax=px(s.ax),ay=py(s.ay),bx=px(s.bx),by=py(s.by),vx=bx-ax,vy=by-ay,ln=Math.hypot(vx,vy)||1,sg=(s.sg+(burning&&p>.5?(p-.5)*.6:0))*TS/u;
      const cx=(ax+bx)/2-vy/ln*sg*Math.sign(vx||1)+dx,cy=(ay+by)/2+Math.abs(vx/ln)*sg+dy,P2=q=>{const m=1-q;return[m*m*ax+2*m*q*cx+q*q*bx,m*m*ay+2*m*q*cy+q*q*by]};
      const q0=burning&&fromA?p:0,q1=burning&&!fromA?1-p:1;if(q1-q0<.02)continue;const nseg=Math.max(1,Math.min(10,Math.round(ln*(q1-q0)/5)));
      let prev=P2(q0);for(let n=1;n<=nseg;n++){const c=P2(q0+(q1-q0)*n/nseg);line(prev[0],prev[1],c[0],c[1],r,g,b,Math.min(.6,al));prev=c}
      if(burning){const e=P2(fromA?q0:q1);plot(e[0],e[1],255,240,170,1);plot(e[0]+(fromA?1:-1)*Math.sign(vx||1),e[1],255,190,80,.8)}
      else for(const l of lights){// glint: where the strand passes nearest the light it faces it square-on
        const ux=s.bx-s.ax,uy=s.by-s.ay,qq=clamp(((l[0]-s.ax)*ux+(l[1]-s.ay)*uy)/(ux*ux+uy*uy||1),0,1),gx=s.ax+ux*qq,gy=s.ay+uy*qq+(s.lz||0),d=Math.hypot(l[0]-gx,l[1]-gy);if(d>=l[2])continue;
        const gl=Math.pow(1-d/l[2],1.5)*Math.min(1,l[3]+.3)*fade;if(gl<.12)continue;if(l[4]===1&&!losClear(l[0],l[1],gx,gy))continue;
        const c=P2(qq),c1=P2(Math.min(1,qq+1.5/ln)),c0=P2(Math.max(0,qq-1.5/ln)),wr=l[4]===2;plot(c[0],c[1],255,wr?215:250,wr?150:235,.45+gl*.55);plot(c1[0],c1[1],255,wr?200:240,wr?130:220,gl*.6);plot(c0[0],c0[1],255,wr?200:240,wr?130:220,gl*.6)}}}
  drawBones((x,y,m)=>x>i0-m&&x<i1+1+m&&y>j0-m&&y<j1+1+m,true);{const u=Math.max(1,Math.round(TS/16));for(const f of folk)if(f.state==='webbed'&&f.x>i0-2&&f.x<i1+3&&f.y>j0-2&&f.y<j1+3)drawCocoon(Math.round(X(f.x)),Math.round(Y(f.y)),u,-f.sd,true,f.ph)}
  WEB.cx.putImageData(WEB.img,0,0);const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(WEB.cv,ox,oy,bw*u,bh*u);ctx.imageSmoothingEnabled=sm}
