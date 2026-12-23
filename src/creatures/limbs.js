// LIMBS: legs and arms put onto a creature drawn as one still picture without any (creatures/proto.js). A limb is circles for joints with
// short pieces between them: shoulder, elbow, hand. A pose is only where the circles sit, worked out in the creature's own space (x forward, y to its
// right, z up, art px) and turned with it, so one limb serves every facing and a limb never changes length. The poses are stepped: the drawing snaps
// from one to the next on whole pixels, every limb on the same beat, nothing in between. Walk: still, step, still, other step; attack: wind-up, strike.
//   a limb (def.limbs, each a mirrored pair): {k 'legs'|'arms', x 0-1 across the picture (its left half; anywhere on a side view), y 0-1 down it, f -1 to 1 how far
//     forward of its middle (on a side view x is that, and w 0-1 how far out to its side), len, thick (art px)}
// What a limb brings: legs lift the body off the ground and carry it; arms make its lunge a grab (creatures/grab.js).
const LIMB={
  legs:{nm:'Legs',d:'it walks on them',len:[3,18],n0:{x:.24,y:.88,len:5,thick:4}},
  arms:{nm:'Grabbing arms',d:'its lunge takes hold of you',len:[6,24],n0:{x:.04,y:.4,len:9,thick:4}},
  wings:{nm:'Wings',d:'just for looks, unless it flies',len:[8,40],thick:[6,30],n0:{x:.25,y:.25,f:-.4,len:18,thick:13,st:'bat',c:'#5a1841'}}};
const LIMB_HAND=[3,24],LIMB_MAX=6,LIMB_THICK=[2,8],LIMB_DEPTH=.35/* how far down the screen a pixel toward you is */,LIMB_CLAW=['#0a0a14','#7c533e','#b89a52','#b89a52'];
const limbNew=k=>({k,...LIMB[k].n0});
/* the pairs of legs set out along the body, the first at the front: one pair in the middle, two make it a quadruped, more are spread evenly between */
function limbLegs(d){const L=d.limbs.filter(l=>l.k==='legs'),n=L.length,a=L[0];L.forEach((l,j)=>{const f=n>1?.62-1.24*j/(n-1):0;if(d.view==='side')l.x=n>1?.5+f/2:.5;else{l.f=f;l.x=Math.min(l.x,.3)}l.y=a.y;l.len=a.len;l.thick=n>1?Math.min(a.thick,4):a.thick})}
const limbName=(L,i)=>{const l=L[i],legs=L.filter(q=>q.k==='legs'),j=legs.indexOf(l);return l.k!=='legs'||legs.length<2?LIMB[l.k].nm:legs.length===2?(j?'Hind legs':'Front legs'):'Legs '+(j+1)};
const limbHas=(d,k)=>!!d.limbs&&d.limbs.some(l=>l.k===k);
/* limbs read from a file or a map: only what a limb has, each in its range */
function limbRead(L){if(!Array.isArray(L))return[];const n=(v,a,b,f)=>isFinite(+v)?clamp(+v,a,b):f;
  return L.filter(l=>l&&Object.hasOwn(LIMB,l.k)).slice(0,LIMB_MAX).map(l=>{const D=LIMB[l.k],o=D.n0;return{k:l.k,x:n(l.x,0,1,o.x),y:n(l.y,0,1,o.y),f:n(l.f,-1,1,0),...(l.w!=null&&isFinite(+l.w)?{w:clamp(+l.w,0,1)}:{}),len:n(l.len,...D.len,o.len),thick:n(l.thick,...(D.thick||LIMB_THICK),o.thick),...(l.k==='wings'?{st:Object.hasOwn(WING_ST,l.st)?l.st:'bat',c:PR_PAL.some(p=>p[0]===l.c)?l.c:WING_C}:{}),...(l.k==='arms'&&l.hand==='ball'?{hand:'ball'}:{}),...(l.k==='legs'&&l.foot==='claw'?{foot:'claw'}:{}),...(l.k==='wings'?{}:Object.fromEntries(Object.keys(CLAW).filter(k=>l[k]!=null&&isFinite(+l[k])).map(k=>[k,Math.round(clamp(+l[k],...CLAW[k]))]))),...(l.k==='arms'&&l.hs?{hs:n(l.hs,...LIMB_HAND,4)}:{})}})}
/* the arms' poses: which way the upper arm and the forearm point [forward, outward, up]; fore, back: the walk's two steps, a small swing from the shoulder with the elbow bent, never reaching out in front */
const LIMB_ARM={still:[[0,.6,-.8],[.4,.05,-.9]],fore:[[.15,.45,-.9],[.55,-.15,-.75]],back:[[-.5,.4,-.75],[.15,.05,-1]],wind:[[-.3,.75,.6],[.15,.3,.95]],strike:[[.9,.4,.1],[1,-.2,-.1]],hold:[[.75,.65,0],[.7,-.75,-.1]]};
const LIMB_STEP=[0,1,0,-1];/* the walk's four beats */
/* the pose a creature is in: [the legs' step -1, 0, 1, or in the air its wings' beat; the arms' pose ('' as the legs step); 1 in the air] */
function limbPose(e){return[e.air?Math.floor(t*7+(e.ph||0))&2?-1:1:e.mv||e.st==='rush'?LIMB_STEP[Math.floor(e.fr||0)&3]:0,e.def&&e.def.snake&&e.sT>t/* a snake's jaws, open as it spits and before it wraps round him */?'strike':e.st==='wind'?'wind':e.st==='rush'||e.st==='air'?'strike':e.st==='hold'?'hold':'',e.air?1:0]}
/* legs keep up with the body: on one taller than LIMB_TALL art px they are drawn longer in proportion, and a little stouter, so a tall creature isn't
   left shuffling on a short one's feet. From LIMB_LONG up a pair walks with a knee (limbStride) */
const LIMB_TALL=22,LIMB_LONG=7;
function limbGrow(l,h,big){const k=clamp(h/LIMB_TALL,1,3),q=k===1||l.k==='wings'?l:l.k==='arms'?{...l,len:Math.round(l.len*(1+(k-1)*.35)),thick:Math.min(LIMB_THICK[1],Math.round(l.thick*(1+(k-1)*.25))),...(l.hs?{hs:Math.round(l.hs*(1+(k-1)*.25))}:{})}/* arms too, but less: enough not to look like a small one's */:{...l,len:Math.min(20,Math.round(l.len*k)),thick:Math.min(LIMB_THICK[1],Math.round(l.thick*Math.sqrt(k)))};return big===1?q:{...q,len:Math.max(2,Math.round(q.len*big)),thick:Math.max(2,Math.round(q.thick*big)),...(q.hs?{hs:Math.max(2,Math.round(q.hs*big))}:{}),...(q.cl?{cl:Math.max(1,Math.round(q.cl*big))}:{}),big}/* the whole creature drawn bigger */}
/* a long leg: thigh and shin of one length, the knee wherever they meet. Standing, a slight bend; stepping, one foot reaches forward just clear of the
   ground, its knee low and barely bent, the other pushes off
   behind: knee under the body, shin slanting back, heel up and toes down. A pair of hind legs bends the other way */
const LIMB_FORE=.6;/* the front foot goes this much of what the back one does: it sets down just ahead of the body, it doesn't kick out */
const limbReach=(l,four)=>Math.round(l.len*(four?.35:.5));
function limbStride(l,s,at,w,hind,four){const[x,y,z]=at,F=limbReach(l,four),toe=w<0?four?1:Math.max(2,Math.round(l.len*.25)):0/* how far its heel is off the ground, the toes still on it */,up=toe||(w>0?Math.max(1,Math.round(l.len*.1)):0),foot=[x+(w>0?F*LIMB_FORE:-F*Math.abs(w)),y,l.thick/2+up],dx=foot[0]-x,dy=foot[1]-y,dz=foot[2]-z,D=Math.hypot(dx,dy,dz)||1,
    half=Math.hypot(z-l.thick/2,1)*.53,b=Math.sqrt(Math.max(0,half*half-D*D/4)),dir=hind?-1:1,/* the knee bends forward, never out to the side: no bow legs */kx=-dz/D*dir,kz=dx/D*dir;
  const q=toe?.65:.92,J=[at,[x+dx/2+kx*b*q,y+dy/2,z+dz/2+kz*b*q],foot];J.toe=toe;return J}
/* a grab goes down to him: a body whose arms are fixed on higher than they can reach him from bows over them as it lunges and holds, and sinks on its
   legs if they are long, only as far as it has to; the arms themselves never grow. sp.bow {a how far it bows (radians), c how far it sinks (art px)}, sp.hand how far in front of it its hands then come down (art px), which is how far off it takes hold, sp.lift how far off the ground it then has him: hands that still don't come down to him pick him up */
const GRAB_AT=16/* his shoulders, art px up */,BOW=[.3/* a picture: any further and it folds flat */,.7/* a stack of balls, which stays round as it bows */];
function limbBow(sp,d){sp.bow=null;sp.hand=sp.lift=0;const A=sp.limbs.filter(l=>l.k==='arms');if(!A.length)return;const F=sp.G[sp.front],legs=sp.limbs.filter(l=>l.k==='legs'),sink=legs.length&&legs[0].len>=LIMB_LONG?legs[0].len*.5:0;sp.piv=d.balls?ballStack(d.balls).pop():0;
  const over=(a,c)=>Math.max(...A.map(l=>bowAt(sp,(1-l.y)*(F.H-2),a)[1]+sp.up-1-c-l.len*.8))-GRAB_AT;if(over(0,0)<=0)return;for(let q=1;q<=8;q++){const a=BOW[d.balls?1:0]*q/8,c=Math.round(sink*q/8);if(q===8||over(a,c)<=0){sp.bow={a,c,balls:d.balls};const H=(l,arm)=>{const[x,z]=bowAt(sp,(1-l.y)*(F.H-2),a);return limbJoints(l,1,[x+(sp.front===2?-(.5-l.x):(l.f||0)/2)*(sp.dw-2),0,z+sp.up-c],0,arm,0,false)[2]};sp.hand=Math.max(...A.map(l=>H(l,'strike')[0]));sp.lift=Math.max(0,Math.min(...A.map(l=>H(l,'hold')[2]))-GRAB_AT);if(sp.lift<3)sp.lift=0;return}}}
/* how far down from the shoulder an arm fixed on at height z points to reach him (radians) */
const limbDown=(l,z)=>Math.asin(clamp((z-GRAB_AT)/l.len,0,.9));
/* a point h up the body once it is bowed by a: [how far forward it has gone, how high it is] */
const bowAt=(sp,h,a)=>h>sp.piv?[(h-sp.piv)*Math.sin(a),sp.piv+(h-sp.piv)*Math.cos(a)]:[0,h];
/* the body's drawing bowed over, for one facing; base: the row its foot is on. A picture goes over row by row, on whole pixels, and gets its line again */
function bowGrid(sp,v){const a=sp.bow.a,B=sp.G[v];if(sp.bow.balls){const g=ballGrids(sp.bow.balls,a)[v];return{...protoLine(g),base:g.base+1}}
  const an=sp.side[v]?0:PM_ANG[v],ca=Math.cos(an),k=Math.cos(a)-Math.sin(a)*Math.sin(an)*LIMB_DEPTH,ex=Math.ceil(B.H*Math.sin(a)),Wd=B.W+ex*2,Hd=Math.max(1,Math.round((B.H-1)*k)+1),M=new Array(Wd*Hd).fill(''),S=new Uint8Array(Wd*Hd),in_=(x,y)=>x>=0&&y>=0&&x<B.W&&y<B.H&&B.M[x+y*B.W];
  for(let y=0;y<Hd;y++){const h=Math.min(B.H-1,Math.round((Hd-1-y)/k)),j=B.H-1-h,dx=ex+Math.round(h*Math.sin(a)*ca);for(let x=0;x<B.W;x++){const o=x+j*B.W,m=B.M[o];if(!m||m==='K'&&!(in_(x-1,j)&&in_(x+1,j)&&in_(x,j-1)&&in_(x,j+1)))continue;M[x+dx+y*Wd]=m;S[x+dx+y*Wd]=B.S[o]}}
  return{...protoLine({M,S,W:Wd,H:Hd,ramp:B.ramp}),base:Hd}}
/* a limb's circles [x,y,z] for one side (s 1 its right, -1 its left), from where it is fixed on */
function limbJoints(l,s,at,step,arm,i,four){const[x,y,z]=at;
  if(l.k==='legs'){const w=step*s*(i%2?-1:1)/* the next pair back steps the other way round: a quadruped trots */;if(l.len>=LIMB_LONG)return limbStride(l,s,at,w,i>0,four);const f=w*Math.min(4,l.len*.6+1),up=w>0?four?clamp(Math.round(l.len*.25),1,2):clamp(Math.round(l.len*.7),3,6):0/* the foot that steps is lifted clear of the ground, so the stride shows from the front too; the other stays planted. On four legs it only just leaves it: they trot low, not prance */,foot=[x+f,y,l.thick/2+up];return[at,[(x+foot[0])/2+(i?-1:1)*(up>2?2:1)/* hind knees bend back */,y+(up>2?s:0),(z+foot[2])/2+(up>2?1:0)],foot]}
  const A=LIMB_ARM[arm||(step?step*s<0?'fore':'back':'still')],J=[at],dn=arm==='strike'||arm==='hold'?limbDown(l,z):0/* pointed down at him, from the shoulder */,cd=Math.cos(dn),sd=Math.sin(dn);for(const[a0,b0,c0]of A){const b=b0*(1-sd*.6)/* reaching down, the elbows come in, so the arms hang before it and don't ring it round */,a=a0*cd+c0*sd,c=c0*cd-a0*sd;const p=J[J.length-1],q=l.len/2/Math.hypot(a,b,c);J.push([p[0]+a*q,p[1]+s*b*q,p[2]+c*q])}
  const h=J[2],lo=Math.max(2,handR(l)-1);if(h[2]<lo)h[2]=lo;/* a hand never goes into the ground */return J}
/* how far a limb reaches from where it is fixed on */const limbFar=l=>l.k==='wings'?l.len+l.thick*.8+3:l.k==='arms'?l.len+Math.max(l.thick/2,handR(l)+(l.hand==='ball'?0:clawLen(l)-1))+3:l.len+l.thick/2+3+(l.foot==='claw'?clawLen(l):0);
/* claws, on a hand or a bird's foot (l.foot 'claw'): l.cf in front, l.cb at the back, l.cl how long (else by the size of what they are on). Their angles from straight ahead */
const CLAW={cf:[0,5],cb:[0,3],cl:[1,16]},CLAW_DEPTH=.6/* a foot's spread shows more than the ground's own slope would let it */,clawN=(l,k)=>l[k]??(k==='cf'?3:l.k==='legs'?1:0),clawLen=l=>l.cl||(l.k==='legs'?Math.max(3,Math.round(l.thick*.9)):Math.max(2,Math.round(handR(l)*.85)));
function clawFan(l,step,back){const f=clawN(l,'cf'),b=clawN(l,'cb'),s=f>3?step*2.5/(f-1):step,L=[];for(let i=0;i<f;i++)L.push((i-(f-1)/2)*s);if(l.k==='arms')for(let i=0;i<b;i++)L.push([2,-2,2.7][i]);else for(let i=0;i<b;i++)L.push(Math.PI+(i-(b-1)/2)*back);return L}
/* an arm ends in a ball, plain ('ball') or with claws on it, as big as l.hs (its own thickness if that isn't set); the claws grow with it */
const handR=l=>(l.hs||l.thick)/2,clawWide=r=>Math.max(1,Math.round(r*.36));
/* the body's colours with its limbs' own */function limbRamp(sp,R){const o={...R,z:LIMB_CLAW};sp.limbs.forEach((l,i)=>{if(l.k==='wings')o['w'+i]=['#0a0a14',pmDim(l.c),l.c,l.c]});return o}
/* how far out to its side a limb sits on a body drawn from the side */const limbOut=(l,F)=>l.w==null?Math.min(F.W*.25,5*(l.big||1)):l.w*F.W/2;
/* the creature whole: its body's drawing for this facing (v 0-4: S to N) with its limbs behind and in front of it. The grid is wider and taller than the
   body by the limbs' reach, sp.foot rows of it below the ground line */
function limbGrid(sp,v,step,arm,air){if(sp.sheet)return sp.sheet[v*sp.sheetN+mshCol(step,arm,air,sp.sheetN)];const key=v+'|'+step+'|'+arm+'|'+(air||0),beat=step;if(air)step=0;/* its legs hang while it flies */let G=sp.LG.get(key);if(G)return G;const bow=sp.bow&&(arm==='strike'||arm==='hold')?sp.bow:null,B=(arm&&sp.GO||sp.G)[v],Bd=bow?bowGrid(sp,v):B,L=sp.limbs,ang=sp.side[v]?0:PM_ANG[v],ca=Math.cos(ang),sa=Math.sin(ang),
    legs=L.filter(l=>l.k==='legs'),up=legs.length?Math.max(...legs.map(l=>l.len)):0,mg=Math.ceil(Math.max(0,...L.map(limbFar))+Math.max(0,sp.G[sp.front].W-B.W)/2)+(bow?Math.ceil(B.H*Math.sin(bow.a)):0),foot=sp.foot,
    Wd=B.W+mg*2,gr=mg+B.H-1+up/* the ground's row */,Hd=gr+1+foot,n=Wd*Hd,cx=mg+(B.W-1)/2,dip=bow&&bow.c?bow.c:step&&up>=11?1:0/* on long legs it sinks a pixel into each step; no more than that, or it bounces */,M=new Array(n).fill(''),S=new Uint8Array(n);
  /* a limb on its own, before it is laid down: its cells, tones (the underside in shadow) and where it joins the body */
  const F=sp.G[sp.front],mat=sp.main,layers=[];
  const flat=!step&&Math.abs(sa)<.2;/* standing side on, a pair of legs is one behind the other: the far one would only show as a dark sliver beside the near one, so it isn't drawn */
  L.forEach((l,i)=>{for(const s of[-1,1]){if(flat&&l.k==='legs'&&s<0)continue;const off=(.5-l.x)*(F.W-2),h=(1-l.y)*(F.H-2),[bx,bz]=bow&&l.k==='arms'?bowAt(sp,h,bow.a):[0,h],z=bz+up-dip,at=sp.front===2?[bx-off,s*limbOut(l,F),z]:[bx+(l.f||0)*(sp.dw-2)/2,s*off,z];if(l.k==='wings'){const pt=([a,b,c])=>[Math.round(cx+a*ca-b*sa),Math.round(gr-c+(a*sa+b*ca)*LIMB_DEPTH)],q=wingCells(l,i,s,at,wingPose(beat,arm,air),pt,ca,mat,Wd,Hd);layers.push({C:q.C,near:q.mid[0]*sa+q.mid[1]*ca,r:1.5,at:q.at});continue}const J=limbJoints(l,s,at,step,arm,l.k==='legs'?legs.indexOf(l):i,legs.length>1),
      P=J.map(([a,b,c])=>[Math.round(cx+a*ca-b*sa),Math.round(gr-c+(a*sa+b*ca)*LIMB_DEPTH)]),near=J.reduce((q,[a,b])=>q+a*sa+b*ca,0)/3,C=new Map(),r=l.thick/2,hr=l.k==='arms'?handR(l):r,
      disc=(x,y,q,m)=>{for(let b=-Math.ceil(q);b<=Math.ceil(q);b++)for(let a=-Math.ceil(q);a<=Math.ceil(q);a++)if(a*a+b*b<=q*q+.3){const X0=Math.round(x)+a,Y0=Math.round(y)+b;if(X0<1||Y0<1||X0>=Wd-1||Y0>=Hd-1)continue;const k=X0+Y0*Wd,t0=b>q*.35&&l.k!=='legs'/* no shade round its feet */?1:2,o=C.get(k);if(!o||o[1]<t0||m!==mat)C.set(k,[m,t0])}};
      /* one claw, from the hand or foot it is rooted in (R its radius) to its point: only what is outside that shows, so it is always joined on */const claw=(x0,y0,x1,y1,R)=>{const n=clawWide(R),m=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*2));for(let j=0;j<=m;j++){const f=j/m,w0=f>.65?Math.max(1,n-1):n;for(let w=0;w<w0*w0;w++){const X=Math.round(x0+(x1-x0)*f-(w0-1)/2)+w%w0,Y=Math.round(y0+(y1-y0)*f-(w0-1)/2)+((w/w0)|0),k=X+Y*Wd;if(X>0&&Y>0&&X<Wd-1&&Y<Hd-1&&!(C.has(k)&&C.get(k)[0]===mat))C.set(k,['z',2])}}};
      for(let j=0;j<2;j++){const[x0,y0]=P[j],[x1,y1]=P[j+1],m=Math.max(1,Math.abs(x1-x0),Math.abs(y1-y0));for(let q=0;q<=m;q++)disc(x0+(x1-x0)*q/m,y0+(y1-y0)*q/m,Math.max(.5,r-1),mat)}
      P.forEach(([x,y],j)=>disc(x,y,j===1?r-.3:j===2?hr:r,mat));const[hx,hy]=P[2];
      if(l.k==='legs'&&l.foot!=='claw'){/* the foot: a little longer the way it faces */const t1=Math.round(ca*(J.toe?2.5:1.5)),t2=J.toe||0;if(t1||t2)disc(hx+t1,hy+t2,Math.max(1,r-(t2?1:.5)),mat)}
      else if(l.k==='legs'){/* a bird's: claws spread flat on the ground from under it, some ahead, some behind */const N=clawLen(l),[fx,fy,fz]=J[2],z=Math.max(0,fz-r);for(const q of clawFan(l,.62,.5)){const e=[fx+Math.cos(q)*(N+r),fy+Math.sin(q)*(N+r)];claw(hx,hy,Math.round(cx+e[0]*ca-e[1]*sa),Math.round(gr-z+(e[0]*sa+e[1]*ca)*CLAW_DEPTH),r)}}
      else if(l.hand!=='ball'){/* claws out along the forearm; one at the back stands off the side of the hand, as a thumb does */let dx=hx-P[1][0],dy=hy-P[1][1];const m=Math.hypot(dx,dy);if(m<1.5){dx=0;dy=1}else{dx/=m;dy/=m}const N=clawLen(l)+.4;
        for(const q of clawFan(l,hr<3?.85:.7,1.1)){const k=Math.abs(q)>1.7?1:.35,c=Math.cos(q),e=Math.sin(q),c2=Math.cos(q*k),e2=Math.sin(q*k),X1=hx+(dx*c-dy*e)*(hr-.4),Y1=hy+(dy*c+dx*e)*(hr-.4);claw(X1,Y1,X1+(dx*c2-dy*e2)*N,Y1+(dy*c2+dx*e2)*N,hr)}}
      layers.push({C,near,r,at:P[0]})}});
  layers.sort((a,b)=>a.near-b.near);
  /* laid down with one black line round the whole limb, none between its circles; over the body the line stops at the shoulder, so it grows out of it */
  const lay=q=>{const join=(x,y)=>Math.hypot(x-q.at[0],y-q.at[1])<=q.r+1.6,line=[];for(const k of q.C.keys())for(const j of[k-1,k+1,k-Wd,k+Wd])if(!q.C.has(j)&&!(q.near>.6&&M[j]&&M[j]!=='K'&&join(j%Wd,(j/Wd)|0)))line.push(j);for(const j of line){M[j]='K';S[j]=0}for(const[k,[m,s]]of q.C){M[k]=m;S[k]=s}};
  for(const q of layers)if(q.near<=.6)lay(q);
  const ox=Math.round(cx-(Bd.W-1)/2),oy=gr-up+dip-(bow?Bd.base:B.H-1);for(let y=0;y<Bd.H;y++)for(let x=0;x<Bd.W;x++){const k=x+y*Bd.W;if(Bd.M[k]&&y+oy>=0&&y+oy<Hd){const o=x+ox+(y+oy)*Wd;M[o]=Bd.M[k];S[o]=Bd.S[k]}}
  for(const q of layers)if(q.near>.6)lay(q);
  G={M,S,W:Wd,H:Hd,ramp:limbRamp(sp,B.ramp)};sp.LG.set(key,G);return G}
/* what the limbs need of a body's five facings once they are drawn: its commonest colour, the facing its limbs are placed on, how far they reach out */
function limbSetup(sp,d){sp.limbs=limbRead(d.limbs).map(l=>limbGrow(l,d.tall/(d.k||1),d.k||1));sp.LG=new Map();sp.front=d.view==='side'?2:0;sp.dw=d.balls?sp.G[2].W:sp.G[sp.front].W;/* how long it is, front to back */const c={};for(const m of sp.G[sp.front].M)if(m&&m!=='K')c[m]=(c[m]||0)+1;sp.main=Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||'K';
  {const g=sp.limbs.filter(l=>l.k==='legs'),four=g.length>1,F=g[0]&&g[0].len>=LIMB_LONG?limbReach(g[0],four):0;sp.beat=F?clamp(5/(F*(1+LIMB_FORE)/2),.55,1):1;/* a longer stride, fewer steps */sp.foot=sp.limbs.length?Math.max(6,...g.filter(l=>l.len>=LIMB_LONG).map(l=>Math.ceil(l.thick/2+limbReach(l,four)*LIMB_DEPTH)+2),...g.filter(l=>l.foot==='claw').map(l=>Math.ceil((l.len>=LIMB_LONG?limbReach(l,four)*LIMB_DEPTH:2)+(clawLen(l)+l.thick/2)*CLAW_DEPTH)+3)):0}sp.up=Math.max(0,...sp.limbs.filter(l=>l.k==='legs').map(l=>l.len));sp.out=Math.max(0,...sp.limbs.map(limbFar));sp.arm=Math.max(0,...sp.limbs.filter(l=>l.k==='arms').map(l=>l.len));limbBow(sp,d)}
// ---- wings: an arm of two bones with a sheet hung from it. They only flap when it is off the ground; on foot they lie folded along its back, thrown open
// as it winds up. Whether it can fly at all is its own choice (def.way, creatures/proto.js): wings may be just for looks
const WING_ST={bat:'Bat',bird:'Feathered',bug:'Bug'},WING_C='#5a1841';
/* the two bones [forward, out, up] and how much of its size it shows, a pose */
const WING_P={fold:[[-.35,.25,.55],[-.75,.12,-.6],.7],up:[[-.05,.5,.86],[-.2,.8,.55],1],mid:[[-.05,.92,.35],[-.2,.97,0],1],down:[[-.05,.9,.05],[-.2,.72,-.66],1]};
const wingPose=(step,arm,air)=>air?arm==='wind'?'up':arm?'mid':step>0?'up':step<0?'down':'mid':arm==='wind'||arm==='strike'?'up':'fold';
/* its cells for one side: P(joint) puts a point of the body's space on the grid */
function wingCells(l,i,s,at,pose,P,ca,main,Wd,Hd){const[b1,b2,k]=WING_P[pose],go=([x,y,z],[a,b,c],n)=>{const q=n/Math.hypot(a,b,c);return[x+a*q,y+s*b*q,z+c*q]},w3=go(at,b1,l.len*.42*k),t3=go(w3,b2,l.len*.62*k),S=P(at),W=P(w3),T=P(t3),h=l.thick*(pose==='fold'?.6:1),cx=-ca*.7*h,cy=.8*h,m='w'+i,C=new Map(),mix=(p,q,f,c=0)=>[p[0]+(q[0]-p[0])*f+cx*c,p[1]+(q[1]-p[1])*f+cy*c],set=(x,y,v)=>{x=Math.round(x);y=Math.round(y);if(x>0&&y>0&&x<Wd-1&&y<Hd-1)C.set(x+y*Wd,v)},
    line=(p,q,v,r=0)=>{const n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*1.5));for(let j=0;j<=n;j++)for(let a=0;a<=r;a++)for(let b=0;b<=r;b++)set(p[0]+(q[0]-p[0])*j/n+a,p[1]+(q[1]-p[1])*j/n+b,v)};
  let R;if(l.st==='bug'){/* one long rounded blade */const n=16;R=[];for(let j=0;j<n;j++){const a=j/n*6.283,f=.5-.5*Math.cos(a);R.push([S[0]+(T[0]-S[0])*f+cx*.5*Math.sin(a)*(.6+f*.4)+cx*.25*f,S[1]+(T[1]-S[1])*f+cy*.5*Math.sin(a)*(.6+f*.4)+cy*.25*f])}}
  else if(l.st==='bird'){/* feathers: steps along its trailing edge, longest at the tip */R=[S,W,T];const n=5;for(let j=0;j<n;j++){const f=1-j/n,e=q=>q>.4?mix(W,T,(q-.4)/.6,.35+q*.6):mix(S,W,q/.4,.55+q*.4),q=e(f),r=e(f-.7/n);R.push(q,[r[0],q[1]+(r[1]-q[1])*.4],mix(r,S,.14))}R.push(mix(S,W,0,.45))}
  else R=[S,W,T,mix(W,T,.72,.5),mix(W,T,.4,1),mix(S,W,.8,.62),mix(S,W,.42,1),mix(S,W,.15,.55),mix(S,W,0,.6)];
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of R){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){let on=0;for(let a=0,b=R.length-1;a<R.length;b=a++){const[ax,ay]=R[a],[bx,by]=R[b];if(ay>y!==by>y&&x<(bx-ax)*(y-ay)/(by-ay)+ax)on=!on}if(on)set(x,y,[m,pose==='fold'?1:2])}
  const thin=['K',0];if(l.st==='bug'){if(l.len>=12)line(mix(S,T,.12,.12),mix(S,T,.8,.2),[m,1])}else{if(l.st==='bat'&&pose!=='fold'){line(W,mix(W,T,.4,.95),thin);line(W,mix(S,W,.42,.95),thin)}line(S,W,[main,2],1);line(W,T,[main,2],l.big>1.5?1:0)}
  return{C,at:S,mid:[(at[0]+t3[0])/2,(at[1]+t3[1])/2]}}
// ---- the first creature made of them: a lump of clay and root that toddles up and takes hold of you
const HOMUN={id:'homunculus',name:'Homunculus',view:'front',img:{S:/*@PNG art/homunculus.png@*/},flip:{},cut:0,tall:17,big:1,beh:'walk',hp:90,dmg:1,sp:3,n:3,limbs:[limbNew('legs'),limbNew('arms')]};
piece('homunculus',{kind:'creature',label:'Homunculus (clay and root, limbs on circle joints)',studio:['homunculus'],drawnBy:'drawProto via protoQueue (creatures/proto.js), limbs by creatures/limbs.js',
  dd:2.6,anims:[['idle','Idle'],['walk','Walk'],['grab','Grab (wind-up, strike, hold)']],
  make:(x,y)=>protoSpawn(HOMUN,x,y),
  pin:(e,ca,sa)=>{const S=STUDIO,a=S.anim||'idle';e.x=S.cx;e.y=S.cy;e.h=Math.atan2(sa,ca);e.hp=e.max;e.mv=a==='walk'?1:0;if(S.pause)return;e.fr=a==='walk'?(e.fr||0)+S.dt*7:0;e.k=(e.k+S.dt)%1.8;e.st=a!=='grab'?'go':e.k<.4?'wind':e.k<.7?'rush':e.k<1.3?'hold':'go'}});
