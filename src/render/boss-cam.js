// THE BOSS CAMERA, one for every boss on every map: however far apart they are, he and at least half of the boss are on the screen. While he stands close it is the
// usual view; as they part it draws back, up to one whole art-pixel step on a desktop (BCM.FAR), and leans toward the boss as little as it must. He always comes first:
// if even that is not enough (a room bigger than BCM.room says), it keeps him and as much of the boss as fits.
//   A boss asks for it with foe.view(e) on its piece (creature-hooks.js): the spots that must be seen, [[x, y, h], ...] in the map (h: tiles up from the ground there, as tall as things stand),
//   'hold' to have the view stay as it is (it is out of sight, or coming at the camera), or null: nothing to see.
//   Drawn as the cart ride's wide view is (zoomOutSet): the frame of the step further out, scaled up about the middle, so the glide between is smooth and he stays sharp.
const BCM={on:0,g:1/* how many times as wide as usual the view is */,x:0,y:0/* tiles it leans */,T:0,w:0,tg:1,
  FAR:1.34/* the most it draws back on a desktop. A phone's view is smaller, so it may draw back to as many tiles as that is there */,IN:2.6,OUT:1.1/* how quickly it draws back, and comes in again: a second's share */,KEEP:1.6/* s before it starts to come in again, so it never pumps */,
  LEAN:3.2,M:[.5,.6,.8]/* tiles kept clear at the top, the foot and the sides */,HIM:1.9/* how tall he is */,
  /* the view: how far down it he stands, how much closer than from above, the lean of the floor (cosine, sine), how far back the eye is, in view heights (TILT) */K:{low:.748,z:1.235,c:.743,s:.669,d:1.8}};
/* the usual view's height in tiles; how far back it may draw */
const bcmH=()=>(VIEW.on?VIEW.s:VH)/(16*(ZOOM.base||pixS)*(ZOOM.fix||1)),bcmFar=()=>{const b=ZOOM.base||pixS;return b-ZOOM.ko>=1?Math.min(b/(b-ZOOM.ko),Math.max(BCM.FAR,19.5/bcmH())):1};
/* it is speaking to him: the talk box takes the foot of the view, so all that must show goes above it */const bcmTalk=()=>!!(PMT.o&&PMT.o.tick);
/* L: spots that must show, [x, y, h]: tiles from him on the ground, and how high up the screen from there. Drawn back g times and leaning oy tiles south, are they all between its top and foot, and is there a lean ox to the side that has them all in? [ox], or null */
function bcmFit(L,g,oy){const h=bcmH()*g,M=BCM.M,T=TILT.k>.5,K=T?BCM.K:{low:.5+.9/h,z:1,c:1,s:0,d:9},bar=CBAR.H*(cineHold()?1:0)*h,foot=bcmTalk()?Math.max(bar,PMT.h*h):bar,up=-K.low*h+M[0]+bar,dn=(1-K.low)*h-M[1]-foot,w=h*2/3-M[2];let a=-1e9,b=1e9;
  for(const p of L){const d=p[1]-oy,f=1-d*K.s/(K.d*h);if(f<.1)return null;const q=K.z/f,y=q*(K.c*d-p[2]);if(y<up||y>dn)return null;a=Math.max(a,p[0]-w/q);b=Math.min(b,p[0]+w/q)}return a>b?null:[clamp(0,a,b)]}
/* the least lean that does it, drawn back so far, and only ever toward the boss: [ox, oy], or null */
function bcmLean(L,g){let q=bcmFit(L,g,0);if(q)return[q[0],0];const lo=Math.min(0,...L.map(p=>p[1]-p[2])),hi=bcmTalk()?14:Math.max(0,...L.map(p=>p[1]));for(let i=1;i<=22;i++)for(const s of[-1,1]){const y=i*.75*s;if(y<lo||y>hi||!(q=bcmFit(L,g,y)))continue;let a=y-.75*s,b=y;for(let n=0;n<5;n++){const m=(a+b)/2,r=bcmFit(L,g,m);if(r){b=m;q=r}else a=m}return[q[0],b]}return null}
/* the least it has to draw back for them, and the lean then: [g, x, y] */
function bcmFind(L,far){const him=[[-1,0,0],[1,0,0],[0,0,BCM.HIM]],A=him.concat(L);let q=bcmLean(A,1);if(q)return[1,...q];if(q=bcmLean(A,far)){let a=1,b=far;for(let n=0;n<5;n++){const m=(a+b)/2,r=bcmLean(A,m);if(r){b=m;q=r}else a=m}return[b,...q]}
  /* too far apart: him, and the boss brought as far in as that allows */for(let f=.9;f>0;f-=.1)if(q=bcmLean(him.concat(L.map(p=>[p[0]*f,p[1]*f,p[2]*f])),far))return[far,...q];return[far,0,0]}
function bossCam(dt){const B=BCM;let L=null,hold=0;if(state==='play'&&P.hp>0&&!STUDIO)for(const p of crOrd())if(p.foe&&p.foe.view)for(const e of p.foe.list()){if(e.pin||e.studio||e.gone)continue;const v=p.foe.view(e);if(v==='hold')hold=1;else if(v)(L||(L=[])).push(...v.map(q=>[q[0]-P.x,q[1]-P.y,q[2]||0]))}
  const any=L||hold||bossCine,far=bcmFar();if(!any&&!B.on)return 0;let g=B.tg,x=B.tx||0,y=B.ty||0;
  if(L){[g,x,y]=bcmFind(L,far);B.tx=x;B.ty=y}else if(!hold)g=1,x=y=B.tx=B.ty=0;
  if(g>=B.tg-.01){B.tg=Math.max(g,B.tg);B.w=0}else if(any&&cineHold())B.w=0/* not while the boss makes its entrance: once back it stays back, and nothing slides under its feet */;else if((B.w+=dt)>B.KEEP||!any){B.tg=g}
  const to=(a,b,r)=>a+(b-a)*Math.min(1,dt*r);B.g=to(B.g,B.tg,B.tg>B.g?B.IN:B.OUT);if(Math.abs(B.g-B.tg)<.004)B.g=B.tg;B.x=to(B.x,x,B.LEAN);B.y=to(B.y,y,B.LEAN);if(Math.hypot(B.x-x,B.y-y)<.02){B.x=x;B.y=y}
  /* over, and the view its usual self again */if(!any&&B.g===1&&!B.x&&!B.y){bossCamOff();return 0}
  B.on=1;ZOOM.ox=B.x;ZOOM.oy=B.y;bcmWide(B.g,B.y);if(far>1)zoomOutSet((far0=>(1/B.g-far0)/(1-far0))(((ZOOM.base||pixS)-ZOOM.ko)/(ZOOM.base||pixS)),1);return 1}
/* drawn back it sees as much farther too: the far haze and the ground round him go with it */
function bcmWide(g,s=0){const k=Math.min(g,1.34);TFL.f0=TFL.f00*k+Math.max(0,s)/* leaning south, he is that much farther from the middle of it: the haze never takes him */;TFL.f1=TFL.f10*k;TGL.RG=Math.ceil(TGL.RG0*k)}
function bossCamOff(){if(!BCM.on)return;Object.assign(BCM,{on:0,g:1,tg:1,x:0,y:0,tx:0,ty:0,w:0});bcmWide(1)}
