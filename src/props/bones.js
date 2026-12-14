// a bone/ash pile's art recorded once (fillRects only, like furniture) and replayed as one image; one that changes over time (embers) is drawn live and retried every 2 s
const BSPR=new Map();
/* the maze's big skulls (about his head's size): 11 wide, 10 high; # bone (lit at the crown, dull at the jaw), E N T C holes, the eyes, nose, teeth, a crack */
const SKM={f:['...#####...','.#########.','###########','#EEE###EEE#','#EEE###EEE#','#EE##N##EE#','.####N####.','..#######..','..#T#T#T#..','...#####...'],
  s:['...#####...','..########.','.##########','.######EEE#','.######EEE#','..#####EE##','..######N##','...#######.','...#T#T#T#.','....#####..'],
  b:['...#####...','.#########.','###########','#####C#####','####C######','#####C#####','.#########.','..#######..','...#####...','...........']};
const skmCode=(m,j,c)=>c==='#'?(j<2?2:j>6?7:1):3;
function boneSpr(b,nb){const key=TS+'|'+dpr+'|'+b.p+'|'+nb;let e=BSPR.get(b);
  if(!e||e.key!==key||(e.anim&&t-e.at>2)){e={key,at:t};BSPR.set(b,e);const rec=dt=>{const sc=ctx,st=t;FREC.ops=[];FREC.fillStyle='';ctx=FREC;t+=dt;try{drawBones(()=>true,false,q=>q===b)}finally{ctx=sc;t=st}return FREC.ops},A=rec(0),A2=rec(1.37);
    if(A.length!==A2.length||A.some((v,q)=>v!==A2[q]))e.anim=1;
    else{const S=1/dpr,cx=Math.round(X(b.x)),cy=Math.round(Y(b.y));let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let q=0;q<A.length;q+=5){A[q]-=cx;A[q+1]-=cy;const a=A[q],c=A[q+1],w=A[q+2],h=A[q+3];if(!w||!h)continue;
        x0=Math.min(x0,a,a+w);x1=Math.max(x1,a,a+w);y0=Math.min(y0,c,c+h);y1=Math.max(y1,c,c+h)}
      if(x1<x0)e.empty=1;else{x0=Math.floor(x0/S)*S;y0=Math.floor(y0/S)*S;const c=document.createElement('canvas');c.width=Math.ceil((x1-x0)*dpr);c.height=Math.ceil((y1-y0)*dpr);const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,-x0*dpr,-y0*dpr);
        for(let q=0;q<A.length;q+=5){g.fillStyle=A[q+4];g.fillRect(A[q],A[q+1],A[q+2],A[q+3])}Object.assign(e,{c,x0,y0,w:c.width/dpr,h:c.height/dpr})}}}
  if(e.anim)return false;if(e.empty)return true;const xs=Math.round(Math.round(X(b.x))*dpr)/dpr,ys=Math.round(Math.round(Y(b.y))*dpr)/dpr,sm=ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled=false;ctx.drawImage(e.c,xs+e.x0,ys+e.y0,e.w,e.h);ctx.imageSmoothingEnabled=sm;return true}
function drawBones(vis,web,only){if(!bones||!bones.length)return;const u=Math.max(1,Math.round(TS/16)),BN='#767b93',BL='#a2a7bf',BD='#2c2f42',AK=new Set();for(const b of bones)if(b.p==='ash')AK.add(Math.floor(b.x)+Math.floor(b.y)*W);
  for(const b of bones){if(!!b.web!==!!web||!vis(b.x,b.y,2))continue;if(!b.big&&b.p!=='ash'&&b.p!=='wreck'&&b.p!=='cocoon'){b.big=1;b.ch=1;b.sc=1;b.ol=1;b.px=null}/* every skeleton and bone in the game drawn like the maze's: big skull, his proportions, a black outline */if(only?!only(b):b.coc)continue;if(!web&&!only&&b.p!=='cocoon'&&boneSpr(b,bones.length))continue;const cx=Math.round(X(b.x)),cy=Math.round(Y(b.y)),P2=(a,c,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(cx+(b.fx>0?a:-a-w)*u,cy+c*u,w*u,h*u)};
    if(b.p==='cocoon'){if(webT[b.k]<=.05){const R2=COC_ROWS;for(const[r,a,w]of R2)if(r>-17)P2(a-3,r,w,1,r%3?'#221c26':'#2a2430');P2(-1,-16,4,3,BN);P2(-1,-16,4,1,BL);P2(0,-15,1,1,BD);P2(2,-15,1,1,BD);P2(-3,-6,2,1,BN);P2(2,-9,1,5,BN);P2(-1,-11,3,1,BN);continue}drawCocoon(cx,cy,u,b.fx,false,0);continue}
    if(b.p==='ash'){/* what a burnt piece of furniture leaves: bits of grey ash here and there (ragged clumps, specks), the odd charred plank, embers dying out; never the piece's outline; grey so it never reads as a crack */
      const gi=Math.floor(b.x),gj=Math.floor(b.y),h0=((gi*73856093)^(gj*19349663))>>>0,age=t-(b.t??(b.t=t)),HH=(x,y)=>((((x*374761393)^(y*668265263))*1274126177)>>>24)/255,x0=cx-TS/2,y0=cy-TS/2,f=TS/16,Q=(a,c,w,h,col)=>{const xa=Math.round(x0+a*f),ya=Math.round(y0+c*f);ctx.fillStyle=col;ctx.fillRect(xa,ya,Math.round(x0+(a+w)*f)-xa,Math.round(y0+(c+h)*f)-ya)},nL=AK.has(gi-1+gj*W),nR=AK.has(gi+1+gj*W),nU=AK.has(gi+(gj-1)*W),nD=AK.has(gi+(gj+1)*W);
      // scattered: a few ragged clumps of ash per tile at hashed spots (some none), never the piece's outline
      {const nc=(h0>>>2)%4;for(let c=0;c<nc;c++){const hc=(((h0^(c*0x9e3779b9))>>>0)*2654435761)>>>0,mx=1+hc%6,my=1+(hc>>>4)%6,rr=1+((hc>>>9)%3)*.6;
        for(let cb=-2;cb<=2;cb++)for(let ca=-2;ca<=2;ca++){const qx=mx+ca,qy=my+cb;if(qx<0||qy<0||qx>7||qy>7)continue;const n=HH(gi*8+qx,gj*8+qy),d=Math.hypot(ca,cb);if(d>rr+n*.9-.3)continue;const m=.6*HH(gi*8+qx+91,gj*8+qy+17)+.4*n;Q(qx*2,qy*2,2,2,d>rr-.4?(m<.5?'#30303c':'#3a3a48'):m<.25?'#1c171c':m<.6?'#3a3a48':'#4a4a58')}}
        for(let q=0;q<3;q++){const hq=(h0>>>(q*7+3))&255;if(hq<150)continue;Q(1+(hq*7)%13,1+(hq*3)%13,1,1,hq&1?'#3a3a48':'#2a2a34')}}
      if(h0%3===0){const L=-7,Rr=7,a=L+(h0>>>4)%4,w=Math.min(Rr-a,5+(h0>>>7)%6),c=3+(h0>>>11)%9;Q(a+8,c,w,2,'#16111a');Q(a+8,c,w,1,'#2a2228');Q(a+8+w-1,c,1,2,'#3a2420')}
      if(h0%5===1){const c=2+(h0>>>13)%6,a=2+(h0>>>9)%10;Q(a,c,2,Math.min(6,14-c),'#1a1418');Q(a,c,1,Math.min(6,14-c),'#2e262e')}
      {const gl=Math.max(0,1-age/25),ne=gl>0?3:h0%5<2?1+(h0>>>20)%2:0;/* fresh: embers all over; then it keeps smouldering for good, a slow-pulsing ember here and there */for(let q=0;q<ne;q++){const pl=Math.sin(t*(gl>0?3+q:.9+q*.4)+h0%9+q*2);if(pl>.3-gl*.4||(gl<=0&&pl>-.4))Q(2+((h0>>>(q*5))%12),2+((h0>>>(q*5+3))%11),1,1,gl>.5||pl>.8?'#ff8a3a':pl>.2?'#c0522a':'#7a2e1c')}}continue}
    if(b.p==='wreck'){P2(-7,-1,9,2,'#2a2230');P2(-7,-1,9,1,'#3b3045');P2(-1,3,7,2,'#221b27');P2(3,-5,2,7,'#2a2230');P2(-4,4,2,2,'#140f18');continue}
    {if(!b.px)b.px=boneSprite(b);const C=[0,BN,BL,BD,'rgba(4,4,12,.5)','#5c6079','#08070a','#4a4e64'];for(const[x,y,c]of b.px){ctx.fillStyle=C[c];ctx.fillRect(cx+(b.fx>0?x:-x-1)*u,cy+y*u,u,u)}}}}
function boneSprite(b){const S=new Map(),R=(a,c)=>a+Math.random()*(c-a),pk=a=>a[Math.random()*a.length|0],T=6.2832,
  put=(x,y,c,f)=>{x=Math.round(x);y=Math.round(y);const k=x+','+y,o=S.get(k);if(f||!o||c>o[2])S.set(k,[x,y,c])},
  seg=(x0,y0,x1,y1)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)put(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,1)},
  tseg=(x0,y0,x1,y1)=>{/* a chunky shaft, two pixels thick */const ox=Math.abs(x1-x0)>=Math.abs(y1-y0)?0:1,oy=1-ox;seg(x0,y0,x1,y1);seg(x0+ox,y0+oy,x1+ox,y1+oy)},
  plus=(x,y,c)=>{put(x,y,c||1);put(x+1,y,1);put(x-1,y,1);put(x,y+1,1);put(x,y-1,2)},
  knob=(x,y,dx,dy)=>{/* a cartoon bone's end: two round lobes side by side */const px=-dy,py=dx;plus(x+dx*.6+px*1.4,y+dy*.6+py*1.4);plus(x+dx*.6-px*1.4,y+dy*.6-py*1.4)},
  lim=(x,y,a1,l1,a2,l2,kn)=>{const x1=x+Math.cos(a1)*l1,y1=y+Math.sin(a1)*l1,x2=x1+Math.cos(a2)*l2,y2=y1+Math.sin(a2)*l2;if(b.sc){/* cartoon limbs: a knobbly joint and a round knob at the end (hand, foot); the shafts stay slim or the small body clots */seg(x,y,x1,y1);seg(x1,y1,x2,y2);put(x1+1,y1,1);put(x1,y1+1,1);if(kn)plus(x2+Math.cos(a2)*.8,y2+Math.sin(a2)*.8);return}seg(x,y,x1,y1);seg(x1,y1,x2,y2);if(kn)put(x2+Math.cos(a2),y2+Math.sin(a2),1)},
  long=(x,y,a,l)=>{if(b.sc)l*=1.3;const dx=Math.cos(a),dy=Math.sin(a),px=-dy,py=dx;if(b.sc){/* a cartoon bone: chunky shaft, two round knobs each end */tseg(x,y,x+dx*l,y+dy*l);knob(x,y,-dx,-dy);knob(x+dx*l,y+dy*l,dx,dy);return}seg(x,y,x+dx*l,y+dy*l);for(const e of[0,l]){put(x+dx*e+px,y+dy*e+py,1);put(x+dx*e-px,y+dy*e-py,1)}},
  skull=(x,y,v)=>{if(b.sc){const M=SKM[v]||SKM.f;x=Math.round(x)-5;y=Math.round(y)-9;for(let j=0;j<M.length;j++)for(let i=0;i<11;i++){const c=M[j][i];if(c!=='.')put(x+i,y+j,skmCode(M,j,c),1)}return}if(b.ch){/* big skull (the wizard's proportions): 7 wide, 6 high, jaw narrower, two round eye holes, nose */x=Math.round(x)-3;y=Math.round(y)-3;for(let j=0;j<6;j++)for(let i=0;i<7;i++)if(!((j===0||j===5)&&(i===0||i===6))&&!(j===5&&(i===1||i===5)))put(x+i,y+j,j<2?2:1,1);
      if(v==='b'){put(x+2,y+2,1,1);put(x+4,y+3,3,1)}else{const o=v==='s'?1:0;put(x+1+o,y+2,3,1);put(x+2+o,y+2,3,1);put(x+1+o,y+3,3,1);put(x+4+o,y+2,3,1);put(x+5+o>6?6:x+5+o,y+2,3,1);put(x+4+o,y+3,3,1);put(x+3+o,y+4,3,1);put(x+2,y+5,3,1);put(x+4,y+5,3,1)}return}
    x=Math.round(x)-2;y=Math.round(y)-2;for(let j=0;j<4;j++)for(let i=0;i<5;i++)if(!(j===3&&(i===0||i===4)))put(x+i,y+j,j===0?2:1,1);
    if(v==='f'){put(x+1,y+1,3,1);put(x+3,y+1,3,1);put(x+2,y+3,3,1)}else if(v==='s'){put(x+3,y+1,3,1);put(x+4,y+2,1,1);put(x+1,y+3,3,1)}else{put(x+1,y+1,1,1);put(x+3,y+2,3,1)}},
  body=(A,o)=>{const K=(b.ch?.6:1)*(b.sc?1.2:1)/* the forest's: short body and limbs under the big skull */,dx=Math.cos(A),dy=Math.sin(A),s0=o.s0||0,at=(s,t)=>[(dx*(s+s0)-dy*t)*K,(dy*(s+s0)+dx*t)*K],c=o.cv||0,N=at(-6,0),M=at(-1.5,c),P=at(o.half?0:3,c*.4);
    seg(...N,...M);seg(...M,...P);
    for(const[s,w]of[[-5,2.6],[-3.4,3],[-1.8,2.4]]){const q=c*(s+6)/4.5;for(const sd of[-1,1]){if(o.one&&sd!==o.one)continue;const a=at(s,q),m=at(s+.6,q+sd*w*.6),e=at(s+1.4,q+sd*w);seg(...a,...m);seg(...m,...e)}}
    if(!o.half){const a=at(3,c*.4-2),e=at(3,c*.4+2);seg(...a,...e);seg(...a,...at(4.5,c*.4-1.4));seg(...e,...at(4.5,c*.4+1.4))}
    for(const[i,sd]of[[0,1],[1,-1]]){const r=o.arms&&o.arms[i];if(r){const h=at(-5.4,sd*2.6);lim(h[0],h[1],A+r[0],4*K,A+r[0]+r[1],3.5*K,1)}
      const g=!o.half&&o.legs&&o.legs[i];if(g){const h=at(4.5,c*.4+sd*1.4);lim(h[0],h[1],A+g[0],(g[2]||5)*K,A+g[0]+g[1],(g[3]||5)*K,1)}}
    const k=at(-8.5-(b.ch?2:0)+(o.sk?o.sk[0]:0),o.sk?o.sk[1]:0);skull(k[0],k[1],o.v||'f')};
  const p=b.p,A=1.5708+R(.7,5.58);
  if(p==='slump'){const A2=1.5708+R(-.22,.22),out=Math.random()<.5,dr=pk([[0,0,'f'],[0,0,'f'],[0,0,'f'],[0,0,'f'],[1.5,2.4,'s'],[1.5,-2.4,'s']])/* mostly face up, so the face shows */;
    body(A2,{s0:-1.5,cv:R(-.8,.8),sk:dr,v:dr[2],arms:[[R(.3,.9),R(-.2,.7)],[-R(.3,.9),-R(-.2,.7)]],legs:[[R(1,1.45),out?-R(.5,.9):-R(1.4,1.9),4,out?5:4],[-R(1,1.45),Math.random()<.5?R(.5,.9):R(1.4,1.9),4,4]]})}
  else if(p==='sprawl')body(A,{cv:R(-1,1),arms:[[R(.5,1.9),R(-.6,.9)],[-R(.5,1.9),-R(-.6,.9)]],legs:[[R(.1,.5),R(-.3,.3)],[-R(.1,.5),-R(-.3,.3)]],v:pk(['f','f','f','f','s'])});
  else if(p==='prone'){const r=Math.random()<.5?0:1,arms=[[R(.1,.5),R(0,.6)],[-R(.1,.5),-R(0,.6)]];arms[r]=r?[-R(2.5,3),R(-.4,.4)]:[R(2.5,3),R(-.4,.4)];body(A,{cv:R(-.6,.6),arms,legs:[[R(.05,.3),R(-.2,.5)],[-R(.05,.3),-R(-.2,.5)]],v:pk(['f','f','b'])/* the head turned, face up, more often than not */})}
  else if(p==='curl'){const k=Math.random()<.5?1:-1;body(A,{cv:k*R(1.4,2.2),one:-k,arms:[[k*R(-2.2,-1.4),k*R(-1,-.4)],[k*R(-2.4,-1.6),k*R(-1,-.3)]],legs:[[-k*R(1.1,1.6),k*R(1.8,2.4),4,4],[-k*R(.8,1.3),k*R(1.6,2.2),4,4]],v:pk(['f','f','s'])})}
  else if(p==='half'){body(A,{half:1,cv:R(-1,1),arms:Math.random()<.5?[[R(.4,1.6),R(-.5,.8)],null]:[[R(.4,1.6),R(-.5,.8)],[-R(.4,1.6),-R(-.5,.8)]],v:pk(['f','f','f','f','s'])});const a=A+R(-1,1);long(Math.cos(A)*7+R(-2,2),Math.sin(A)*7+R(-2,2),a,R(4,6))}
  else if(p==='mound'){/* a great heap of skulls packed into a corner, too heavy to shift: rows of big skulls, the top ones furthest back (drawn first, the front ones over them), long bones jutting out */
    const rows=[[0,-30,1],[-6,-23,2],[-12,-16,3],[-18,-8,4],[-24,0,5]];for(const[x0,y0,n]of rows)for(let q=0;q<n;q++)skull(x0+q*12+R(-1,1),y0+R(-1,1),pk(['f','f','f','f','s']));
    for(let q=0;q<4;q++){const a=R(-.6,.6)+(q&1?3.1416:0);long(R(-20,20),R(-14,4),a,R(6,10))}}
  else if(p==='pile'){/* a heap of the dead's bones heaped at the foot of a wall: long bones crossed under it, skulls piled on them, the top ones furthest back (drawn first, the front ones over them) */
    for(let q=0,n=5+(Math.random()*3|0);q<n;q++)long(R(-14,6),R(-12,3),R(-.5,.5)+(Math.random()<.5?0:1.5708*.6),R(5,9));
    const rows=[[[0,-15]],[[-4,-10],[4,-10]],[[-8,-5],[0,-5],[8,-5]],[[-11,0],[-4,0],[4,0],[11,0]]];for(const r of rows)for(const[x,y]of r)if(y>-15||Math.random()<.75)skull(x+R(-1,1),y+R(-1,0),pk(['f','f','f','f','s']));
    for(let q=0,n=2+(Math.random()*3|0);q<n;q++)long(R(-14,7),R(1,5),R(-.4,.4),R(4,7))/* and a few lying over the front */}
  else if(p==='scatter'){const Z=b.sc?1.6:1;skull(R(-5,5)*Z,R(-5,2)*Z,pk(['f','f','f','f','s']));for(let q=0,n=2+(Math.random()*3|0);q<n;q++)long(R(-7,4)*Z,R(-4,5)*Z,R(0,T),R(3,6));for(let q=0,n=Math.random()*3|0;q<n;q++){const x=R(-6,6),y=R(-3,5),a=R(0,T);seg(x,y,x+Math.cos(a)*2,y+Math.sin(a)*2);seg(x+Math.cos(a)*2,y+Math.sin(a)*2,x+Math.cos(a+.7)*4,y+Math.sin(a+.7)*4)}}
  else{skull(0,0,pk(['f','f','f','f','s']));const r=Math.random();if(r<.4){put(3,2,1);put(4,2,1);put(5,2,1);put(3,1,1)}else if(r<.7)long(R(-6,-2),R(2,4),R(0,T),R(3,5))}
  if(b.ol){const ks=[...S.values()];for(const[x,y]of ks)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const k=(x+dx)+','+(y+dy);if(!S.has(k))S.set(k,[x+dx,y+dy,6])}}/* its own black outline */
  const out=[],has=(x,y)=>S.has(x+','+y);for(const[x,y,c]of S.values()){if(!has(x,y+1))out.push([x,y+1,4]);out.push([x,y,c===1&&!has(x,y+1)?5:c])}return out}
