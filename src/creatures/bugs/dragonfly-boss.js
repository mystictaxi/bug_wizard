// THE GREAT DRAGONFLY (the bog's boss; design bible: Region layout, the Bog). One of the bog's dragonflies grown monstrous: a blue body
// its wings wider than a hut, its long ringed tail many times his height, four smoky lavender wings, and a long ringed tail that hangs and curls under it. Where its face should be
// is a big bare skull like a ghoul's: black sockets with a red eye sunk in each, a row of teeth, and a dragonfly's jaws hanging off it.
// It perches on the stone railing at the top of the old tower in the mud, at your level up there, and leaves it to rake the plank path.
piece('dragonfly_boss',{kind:'boss',bug:'dfb',label:'Great dragonfly',nostudio:'previews only so far: no map places it yet',drawnBy:'drawDfb via bogFoeQueue (creatures/bugs/dragonfly-boss.js)'});
let dfbs=[];
const DFB={S:3,HS:4.6/* the skull: big, a ghoul's head on a bug *//* its parts against the small dragonfly's */,Z:75/* hovering: its dangling legs clear of the ground, art px */,c:new Map(),g:new Map()};
const DFB_RAMP={b:DF_RAMP.b,c:DF_RAMP.c,w:DF_RAMP.w,m:DF_RAMP.m,o:['#2c2a22','#6e6852','#b0a684','#b0a684']/* bone: the monastery head's skull */,v:['#1a1430','#3c3260','#5a4c8c','#6a5aa0']/* the wings' veins: solid, so the see-through membrane still reads as a wing */,k:['#000000','#000000','#000000','#000000']/* the sockets and the nose: black, never lit */};
/* the parts in its own space (x forward, y right, z up, art px). fr: wing beat 0 up / 1 down; perch: wings laid back flat, legs down to grip;
   bite: the jaws spread */
function dfbParts(fr,perch,bite){const P=[],S=DFB.S,H=DFB.HS,hx=13*S;/* the skull's parts are laid round hx at their own scale */
  /* the skull: a big bone dome, brow ridge over two black sockets, a red eye in each, a black nose, cheekbones and a row of teeth */
  P.push({x:hx,y:0,z:1*H,a:5.2*H/1.6,b:6*H/1.6,c:5.6*H/1.6,m:'o',g:'h'});
  P.push({x:hx+3.6*H,y:0,z:-1.6*H,a:3.2*H/1.6,b:4.2*H/1.6,c:3.2*H/1.6,m:'o',g:'h'});/* the face plate */
  for(const sd of[-1,1]){P.push({x:hx+4.4*H,y:sd*2.4*H,z:.6*H,a:1.5*H/1.6,b:2.6*H/1.6,c:2.6*H/1.6,m:'k'});/* a socket */
    P.push({x:hx+5.2*H,y:sd*2.4*H,z:.5*H,a:.8*H/1.6,b:1*H/1.6,c:1*H/1.6,m:'E'});/* the eye sunk in it */
    P.push({x:hx+3.6*H,y:sd*4.2*H,z:-1.6*H,a:2*H/1.6,b:1.6*H/1.6,c:1.4*H/1.6,m:'o',g:'h'})}/* cheekbones */
  P.push({x:hx+5.6*H,y:0,z:-1.2*H,a:.9*H/1.6,b:1*H/1.6,c:1.3*H/1.6,m:'k'});/* the nose hole */
  for(let i=-2;i<=2;i++)P.push({x:hx+5.4*H-Math.abs(i)*.6*H,y:i*1.3*H,z:-3*H,a:.8*H/1.6,b:.8*H/1.6,c:1.2*H/1.6,m:'o'});/* teeth */
  /* the dragonfly's jaws hanging under the skull: two hooked blades, spread wide to bite */
  for(const sd of[-1,1])for(let q=0;q<3;q++){const sp=bite?1.6:.5;P.push({x:hx+(4.5+q*1.4)*H,y:sd*(1.8+sp*q)*H*.7,z:(-4.6-q*.6)*H,a:1.4*H/1.6,b:H/1.6,c:.9*H/1.6,m:q===2?'m':'c'})}
  /* the thorax: thick, with the wings off its back */
  P.push({x:6*S,y:0,z:0,a:7.5*S,b:6*S,c:6.2*S,m:'b',g:'t'});P.push({x:0,y:0,z:.4,a:5.6*S,b:5*S,c:5.4*S,m:'b',g:'t'});
  /* the long tail: ringed segments, sagging and curling under at the end */
  const nT=26;for(let i=0;i<nT;i++){const f=i/(nT-1),x=(-1-i*2.7)*S,r=(2.5-f*1.1)*S*.62,z=perch?-f*f*12*S:-(f>.6?(f-.6)*(f-.6)*30*S:f*2*S);P.push({x,y:0,z,a:1.7*S,b:r,c:r,m:i%2?'c':'b'})}
  P.push({x:(-1-nT*2.7)*S,y:0,z:perch?-13*S:-6*S,a:1.2*S,b:.9*S,c:.9*S,m:'m'});/* the tip: a dark barb */
  /* legs: three pairs, very long and spindly, two joints each: dangling under it in flight, splayed wide to grip when it perches */
  for(const sd of[-1,1])for(const[lx,k]of[[10,0],[7,1],[4,2]]){const fw=1-k;/* the front pair reaches forward, the back pair back */
    const hip=[lx*S,sd*3*S,-3*S],knee=perch?[hip[0]+fw*6*S,sd*14*S,2*S]:[hip[0]+fw*5*S,sd*9*S,-8*S],foot=perch?[knee[0]+fw*4*S,sd*17*S,-14*S]:[knee[0]+fw*3*S-2*S,sd*10*S,-24*S];
    for(const[A,B]of[[hip,knee],[knee,foot]]){const n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])/1.4);for(let q=0;q<=n;q++){const f=q/n;P.push({x:A[0]+(B[0]-A[0])*f,y:A[1]+(B[1]-A[1])*f,z:A[2]+(B[2]-A[2])*f,a:.9,b:.9,c:.9,m:'c',g:'L'+sd+k})}}
    P.push({x:foot[0],y:foot[1],z:foot[2],a:1.3,b:1.3,c:1.1,m:'m'})}/* a hooked foot */
  /* four wings, each a run of flat discs from root to tip: up or down with the beat; laid back along the tail when it perches */
  const lift=perch?[-1.5,-1.5]:fr?[-6,-3]:[7,5];
  for(const[wi,wx,L]of[[0,8,34],[1,3,32]])for(const sd of[-1,1])for(let q=0;q<=9;q++){const f=q/9,sw=perch?.3:.12;/* swept back */
    const yy=sd*(3+f*L)*Math.cos(sw)*S,xx=(wx-f*L*Math.sin(sw)-f*1.5)*S,zz=4.2*S+lift[wi]*f*S;P.push({x:xx,y:yy,z:zz,a:(3.2-f*.9)*S,b:2.6*S,c:.3,m:'w',g:'w'+wi+sd});if(q%1===0){const ch=(3.2-f*.9)*S;for(const cf of[.85,0,-.55])P.push({x:xx+ch*cf,y:yy,z:zz+.4,a:.8,b:2.6*S,c:.3,m:'v',g:'w'+wi+sd})}/* veins: the leading edge, the middle and a rear one, running out along the wing */}
  return P}
function dfbGrid(v,fr,perch,bite){const k=v+'|'+fr+'|'+perch+'|'+bite;let G=DFB.g.get(k);if(!G){G=pmGrid(dfbParts(fr,perch,bite),PM_ANG[v],440,400,220,240,{step:3.4});DFB.g.set(k,G)}return G}
function dfbArt(v,mir,fr,perch,bite,L){const k=[v,mir,fr,perch,bite,L.base,L.rx,L.ry,L.warm].join('|');let c=DFB.c.get(k);if(c)return c;if(DFB.c.size>200)DFB.c.clear();
  c=pmLit(dfbGrid(v,fr,perch,bite),DFB_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,{c:220,band:60},{E:EYE_RED},{w:2},mir);DFB.c.set(k,c);return c}
function drawDfb(e){if(NESA&&!drawDfb.k){drawDfb.k=1;try{nesKeep(()=>drawDfb(e))}finally{drawDfb.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*4-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0;
  const perch=e.st==='perch'?1:0,fr=perch?0:e.fr0!=null?e.fr0:Math.floor(t*14+(e.ph||0))%2,bite=e.st==='bite'?1:0,z=perch?(e.z||0):e.z;
  ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow on the ground under it */const L=pmLight(e),c=dfbArt(v,mir,fr,perch,bite,L);ctx.drawImage(c,px-220*u,fy-(240+z)*u,c.width*u,c.height*u);ctx.restore()}
