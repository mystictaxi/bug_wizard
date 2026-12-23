// A TORSO OF STACKED BALLS, a test: instead of a drawn body, a prototype's body can be balls set one on another, each its own size and as far
// forward as you like, with a face put on whichever ball it should be on (the arena's monster maker, src/modes/arena.js).
//   def.balls = {b:[{d, w, l, f}]  top to bottom: how tall the ball is (art px, even), how wide and how long front to back if it isn't round, how far forward it sits
//                              s 'chest' | 'hips' a piece shaped as one instead of a ball (BALL_S), for a humanoid (ballsHuman)
//                face:{i, x, y, w} the ball it is on, where on it (-1 to 1 across and up), how wide it is (art px)
//                gap               how far apart they are set: 1 only just touching
//                c, top            the body's colour, 1: a sprout on its head
//                t                 the size its picture was at, for when it goes back to that}
//   ballGrids(B) its five facings, in the shape protoCells gives a picture's, so the outline, the limbs and the light are the same as any other's
const BALL={MAX:6,D:[6,36],WL:[4,60],F:[-10,10],GAP:[.4,1],W:[3,24]},BALL_TURN=[0,.6,1.1,2.2,Math.PI]/* how far each facing has turned from the front: as protoTurn */;
const ballsNew=(c,t)=>({t:t||30,b:[{d:14,f:0},{d:16,f:0}],face:{i:0,x:0,y:-.05,w:10},gap:.7,c:c||'#7c533e',top:c?0:1});
/* how wide a piece is at height t (-1 its top, 1 its bottom), of its widest: a chest slopes from the neck to its shoulders and comes in to the waist, hips carry on from there and widen a little to the legs */
const BALL_S={ball:{nm:'Ball',w:t=>Math.sqrt(Math.max(0,1-t*t))},chest:{nm:'Chest',w:t=>t<-.5?.42+.58*Math.sin(Math.min(1,(t+1)/.5)*Math.PI/2):t<-.1?1:1-Math.sin((t+.1)/1.1*Math.PI/2)*.4},hips:{nm:'Hips',w:t=>t<.2?.8+.2*Math.sin(Math.min(1,(t+1)/1.2)*Math.PI/2):1-((t-.2)/.8)**2*.2}};
const ballHalf=(q,t)=>Math.abs(t)>1?0:BALL_S[q.s||'ball'].w(t);
/* a humanoid to start from: head, chest and hips, a bit taller than Worb on its legs, with the limbs to go with it */
const ballsHuman=(c,t)=>({...ballsNew(c,t),b:[{d:12,w:13,l:13,f:1},{d:18,w:20,l:12,f:0,s:'chest'},{d:8,w:14,l:10,f:0,s:'hips'}],face:{i:0,x:0,y:-.05,w:9},gap:.8,top:0}),ballsHumanLimbs=()=>[{...limbNew('legs'),x:.28,y:.95,len:11},{...limbNew('arms'),x:.07,y:.4,len:16,hand:'ball',hs:5}];
/* read from a file or a map: only what it has, each in its range */
function ballsRead(o){if(!o||typeof o!=='object'||!Array.isArray(o.b)||!o.b.length)return null;const n=(v,[a,b],f)=>v!=null&&isFinite(+v)?clamp(+v,a,b):f,F=o.face||{},b=o.b.slice(0,BALL.MAX).map(q=>({d:2*Math.round(n(q&&q.d,BALL.D,14)/2),f:Math.round(n(q&&q.f,BALL.F,0)),...(q&&q.w?{w:Math.round(n(q.w,BALL.WL,14))}:{}),...(q&&q.l?{l:Math.round(n(q.l,BALL.WL,14))}:{}),...(q&&q.s!=='ball'&&Object.hasOwn(BALL_S,q.s)?{s:q.s}:{})}));
  return{b,face:{i:Math.round(n(F.i,[0,b.length-1],0)),x:n(F.x,[-1,1],0),y:n(F.y,[-1,1],0),w:Math.round(n(F.w,BALL.W,10))},gap:n(o.gap,BALL.GAP,.7),c:PR_PAL.some(p=>p[0]===o.c)?o.c:'#7c533e',top:o.top?1:0,t:n(o.t,[10,110],30)}}
/* the face, flat: [across, down, material]. Two eyes, a pixel of black by each, and a mouth with its ends turned up */
function ballFace(w){const e=w>28?Math.round(w/8):w>=16?3:w>=7?2:1,h=w/2,L=[],k=Math.max(1,Math.round(w/20))/* how thick its lines are */;for(const s of[-1,1])for(let y=0;y<e;y++){for(let x=0;x<e;x++)L.push([s*(h-e/2)+x-(e-1)/2,y-e,'d']);if(w>=5)for(let x=0;x<k;x++)L.push([s*(h-e-.5-x),y-e,'K'])}
  const m=Math.max(1,Math.round(w*.22)),r=Math.max(1,h-1.5);for(let x=-r;x<=r;x+=.5)for(let y=0;y<k;y++)L.push([x,m+1+y,'K']);if(w>=7)for(const s of[-1,1])for(let y=0;y<k;y++)L.push([s*(r+1),m-y,'K']);return L}
/* half as wide and half as long as it is: a ball with none of its own is as wide as it is tall */
const ballW=q=>(q.w||q.d)/2,ballL=q=>(q.l||q.d)/2;
/* the shadow under a chest's two halves, a line each with a gap between, and round the side as it turns: a pixel at (x across, y down) of it, p a pixel */
const chestLine=(x,y,p,ct,st)=>{const n=Math.abs(x)>=1?0:Math.sqrt(1-x*x),q=x*ct-n*st/* across its front */,f=n*ct+x*st;return f>.15&&Math.abs(q)>p*1.1&&Math.abs(q)<.78&&Math.abs(y-(.06-q*q*.3))<p*.55};
/* the whole stack drawn k times the size */
const ballsBig=(B,k)=>({...B,b:B.b.map(q=>({...q,d:2*Math.max(1,Math.round(q.d*k/2)),f:Math.round(q.f*k),...(q.w?{w:Math.max(2,Math.round(q.w*k))}:{}),...(q.l?{l:Math.max(2,Math.round(q.l*k))}:{})})),face:{...B.face,w:Math.max(3,Math.round(B.face.w*k))},k});
/* how high each ball's middle is, and how high the whole stack stands */
function ballStack(B){const b=B.b,n=b.length,z=new Array(n);z[n-1]=b[n-1].d/2;for(let i=n-2;i>=0;i--)z[i]=z[i+1]+(b[i].d+b[i+1].d)/2*B.gap;for(let i=0;i<n;i++)z[i]=Math.round(z[i]);return z}
const ballsTall=B=>{const z=ballStack(B);return Math.max(...B.b.map((q,i)=>z[i]+q.d/2))+(B.top?3:0)+2};
/* bow: how far it is bent over forward (radians), each ball round the one it stands on, still a ball */
function ballGrids(B,bow=0){const n=B.b.length,z=ballStack(B),z0=z[n-1],b=!bow?B.b:B.b.map((q,i)=>({...q,f:Math.round(q.f*Math.cos(bow)+(z[i]-z0)*Math.sin(bow))})),low0=Math.min(0,...b.map((q,i)=>z[i]-q.d/2));if(bow)for(let i=0;i<n;i++)z[i]=Math.round(z0+(z[i]-z0)*Math.cos(bow));const tk=B.k||1,lift=B.top?Math.round(3*tk):0,top=Math.max(...b.map((q,i)=>z[i]+q.d/2)),lean=Math.ceil(Math.max(...b.map(q=>Math.abs(q.f-b[n-1].f)))*LIMB_DEPTH),H=top+lift+lean,low=Math.min(0,...b.map((q,i)=>z[i]-q.d/2)),Hd=H-low,ramp={b:['#0a0a14',pmDim(B.c),B.c,B.c],a:['#0a0a14','#1c4124','#336b37','#336b37'],d:['#0a0a14','#761626','#be3030','#be3030']};
  return BALL_TURN.map((turn,v)=>{const ct=Math.cos(turn),st=Math.sin(turn),rx=b.map(q=>Math.hypot(ballW(q)*ct,ballL(q)*st))/* half as wide as it looks from here */,Wd=2*Math.ceil(Math.max(...b.map((q,i)=>rx[i]+Math.abs(q.f)))-.01),M=new Array(Wd*Hd).fill(''),S=new Uint8Array(Wd*Hd),ca=Math.cos(PM_ANG[v]),sa=Math.sin(PM_ANG[v]),at=b.map((q,i)=>[Wd/2+Math.round(q.f*ca),H-z[i]+Math.round((q.f-b[n-1].f)*sa*LIMB_DEPTH),q.d/2,rx[i],q]),in_=([ax,ay,ar,aw,aq],x,y,g=0)=>aq.s?Math.abs(x-ax)<=(aw+g)*ballHalf(aq,(y-ay)/(ar+g)):Math.hypot((x-ax)*(ar+g)/(aw+g),y-ay)<ar+g,put=(x,y,m,s)=>{if(x>=0&&y>=0&&x<Wd&&y<Hd){M[x+y*Wd]=m;S[x+y*Wd]=s}};
    /* from the bottom up, each ball over the one it stands on; the underside of each in shadow, and the ball below it just under where they meet */
    const back=bow&&sa<-.3/* bent away from us: the lower balls are the nearer */;for(let j=0;j<n;j++){const i=back?j:n-1-j,[cx,cy,r,w]=at[i],up=back||b[i].s&&i&&b[i-1].s?null:at[i-1],on=b[i].s&&b[i+1]&&b[i+1].s/* a chest runs on into hips with no seam: one body */;for(let y=Math.floor(cy-r);y<cy+r;y++)for(let x=cx-Math.ceil(w);x<cx+w;x++){const dx=(x+.5-cx)*r/w,dy=y+.5-cy;if(b[i].s?!in_(at[i],x+.5,y+.5):dx*dx+dy*dy>r*r+.3)continue;put(x,y,'b',!on&&dy+Math.abs(dx)*.25>r*(b[i].s?.9:.74)||b[i].s==='chest'&&chestLine(dx/r,dy/r,1/r,ct,st)||up&&y+.5>up[1]&&in_(up,x+.5,y+.5,1.1)?1:2)}}
    if(B.top){const[cx,cy,r]=at[0],y=Math.ceil(cy-r);for(const[x,h]of[[-1,2],[0,3],[2,2],[-3,1],[3,1]])for(let k=1;k<=Math.round(h*tk);k++)for(let q=Math.round(x*tk);q<Math.max(Math.round(x*tk)+1,Math.round((x+1)*tk));q++)put(cx+q,y-k+(Math.abs(x)>1?Math.round(tk):0),'a',2)}
    /* the face, wrapped round its ball: a pixel shows only while it is on the side toward us, and not where the ball above hangs over it */
    const F=B.face,[cx,cy,r]=at[F.i];for(const[fx,fy,m]of ballFace(F.w)){const y=Math.floor(cy-F.y*r+fy),dy=y+.5-cy,k=ballHalf(b[F.i],dy/r),R=ballW(b[F.i])*k,D=ballL(b[F.i])*k,q=(F.x*ballW(b[F.i])+fx)/Math.max(1,R);if(Math.abs(q)>=1||R<1)continue;const c=Math.sqrt(1-q*q);if(c*D*ct-q*R*st<.12*Math.hypot(D*ct,R*st))continue;const x=Math.floor(cx+q*R*ct+c*D*st);if(at.some((q,j)=>j<F.i&&in_(q,x+.5,y+.5)))continue;put(x,y,m,m==='K'?0:2)}
    return{M,S,W:Wd,H:Hd,ramp,at,base:H-low0}})}
/* half as bright: the start of a colour's shadow */const pmDim=h=>'#'+pmRgb(h).map(v=>Math.round(v*.52).toString(16).padStart(2,'0')).join('');
