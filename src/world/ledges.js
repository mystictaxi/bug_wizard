// LEDGES (the forest): raised ground in terraces. A ledge runs the width of the forest on a broad curve; the ground north of it stands 1 or 2 tiles
// higher, and its south face (rough rock, roots hanging from the turf lip, moss) fills the tile rows below the lip: a face h tiles high covers h rows
// (the 3/4 view: east, west and north faces don't show). You go down by walking off the lip (a hop to the foot; off the tall cliff (LDG_HURT) you lose two points of life, also when
// knocked off) and up only by a ramp (the trail's slope, or root steps). Bugs crawl up and down the faces, slowly, nose up or down, in scrabbling bursts, drawn over the rock; a wanderer turns back at a lip (Dec 16).
// LDG: E elevation (tiles), F face row (1 under the lip .. h, 0 none), FH the face's height, RP ramp (1 the trail's slope, 2 root steps), runs (face art), ramps.
let LDG=null;
const LDG_PUSH=.4,LDG_LEAN=[.3,.5];/* seconds of pushing into a lip before you go over it */
const LDG_TP=64;/* px the cliff rock takes to repeat: four tiles */const LDG_HURT=5,LDG_DEAD=10;const LDG_TALL=0;/* the forest's five-tile cliff *//* only the tall cliff hurts: two points of life (a test) */
function ldgGen(G,rx,ry,rw,rh,rn,mark){
  const E=new Uint8Array(N),F=new Uint8Array(N),FH=new Uint8Array(N),RP=new Uint8Array(N),runs=[],ramps=[];
  const DS=rh>80?/* a longer wood: a terrace every 28 rows up from the south, low and lower ones taking turns */Array.from({length:Math.floor((rh-10)/28)},(_,i)=>({yb:ry+rh-13-28*i,h:1+(i&1)})):[{yb:ry+rh*.8,h:1},{yb:ry+rh*.32/* low enough to leave the tall cliff a top you can walk on above it */,h:2},/* the tall cliff (owner, Dec 9: "one 5 tile tall cliff on the right side"): the north-east corner stands 5 more on the upper terrace; its west end climbs diagonally to the north edge, so every step of it has a face */{h:5,xa:Math.round(rx+rw*.58)}];
  if(rh<=80){const T=DS[2];let mx=-1;for(let y=ry;y<ry+rh*.35;y++)for(let x=rx;x<rx+rw;x++)if(G.path[x+y*W])mx=Math.max(mx,x);if(mx>=T.xa-2)T.xa=Math.min(rx+rw-14,mx+3)}/* the trail never crosses the tall cliff: it is one unbroken wall, its way up root steps */
  if(!LDG_TALL&&rh<=80)DS.pop();/* the forest keeps only its low terraces, a tile or two high: the tall cliff is off */
  for(const D of DS/* the two terraces spread apart to hold the swamp between them (owner, Dec 9) */){const ph=rn()*6.283,L=[],X0=D.xa??rx,NW=rx+rw-X0;/* jagged: round the broad curve the lip jogs a row up or down every few tiles */let jg=0,nx=0;if(D.xa!=null){const U=DS[1];for(let x=X0;x<rx+rw;x++)L.push(Math.min(ry-1+(x-X0)/* its first column all face: no top to step off sideways unseen */,(()=>{let m=99;for(let q=Math.max(rx,x-3);q<=Math.min(rx+rw-1,x+3);q++)m=Math.min(m,U.lip(q));return m})()-D.h-4/* the lowest of the terrace's lip a few tiles round, so its 3-tile steps never close in; four clear rows of the upper terrace before its own face: closer and it's hard to get about (owner, Dec 9) */))}else for(let x=rx;x<rx+rw;x++){const c=D.yb+Math.sin(x*.06+ph)*2.6+Math.sin(x*.15+ph*1.7)*.9;if(x>=nx){jg=clamp(jg+(rn()<.5?-1:1)-(jg>1?1:jg<-1?-1:0),-2,2);nx=x+2+Math.floor(rn()*3)}L.push(Math.round(c+jg))}
    /* the lip never jogs more rows than the face is tall: a bigger jump leaves a step with no rock to show it, an invisible wall (owner, Dec 9) */
    /* and it holds each row for at least 3 tiles before it steps again: quicker zigzags leave little notches the player doesn't fit in (owner, Dec 9) */
    /* and it keeps 4 clear tiles from the wood's edge below it: a face out past the edge can't be reached, its foot is under the wall (owner, Dec 9) */
    {const ES=G.edgeD&&G.edgeD.S;for(let i=0;i<L.length;i++){const x=X0+i;let d=0;if(ES)for(let q=Math.max(0,x-3);q<=Math.min(W-1,x+3);q++)d=Math.max(d,Math.ceil(ES[q]||0));L[i]=Math.min(L[i],ry+rh-1-d-D.h-9/* and well clear of where you start, five rows up from the bottom: a ledge through the start had you on its lip from the first step (owner, Dec 9) */)}}
    const RW=L.slice(),stp=(i0,d,v,n)=>{for(let i=i0;i>=0&&i<L.length;i+=d){n++;const t=RW[i];if(n>(D.xa!=null?4:3)/* the tall cliff holds 4, so its root steps always find a flat stretch */&&t!==v){v+=clamp(t-v,-D.h,D.h);n=1}L[i]=v}};
    stp(0,1,RW[0],9);const cl=(i0,v)=>stp(i0,1,v,9),cb=(i0,v)=>stp(i0,-1,v,9);
    const lip=D.lip=x=>L[x-X0];
    // where the trail crosses: a ramp its width and a tile either side, the curve held to one lip row under it
    const tx=[];for(let x=X0;x<rx+rw;x++)for(let y=lip(x)-1;y<=lip(x)+D.h+1;y++)if(G.path[x+y*W]){tx.push(x);break}
    let ta=-1,tb=-1,tc=X0+NW/2;if(tx.length){ta=Math.max(X0+1,Math.min(...tx)-1);tb=Math.min(rx+rw-2,Math.max(...tx)+1);while(tb-ta<3){if(ta>rx+1)ta--;else if(tb<rx+rw-2)tb++;else break}if(ta-X0<10)ta=X0;if(rx+rw-1-tb<10)tb=rx+rw-1;/* no stretch of cliff under 10 tiles: it barely reads (owner, Dec 9) *//* every way up four tiles wide in the tiles, so it reads at least three clear once the cliff's taper and rubble close in (owner, Dec 9) */const l=lip(Math.round((ta+tb)/2));for(let x=ta;x<=tb;x++)L[x-X0]=l;cl(tb-X0+1,l);cb(ta-X0-1,l);tc=(ta+tb)/2}
    for(let x=X0;x<rx+rw;x++){const l=lip(x);for(let y=ry;y<=l;y++)E[x+y*W]+=D.h;for(let r=1;r<=D.h;r++){const k=x+(l+r)*W;F[k]=r;FH[k]=D.h}}
    const addRamp=(a,b,kind)=>{for(let x=a;x<=b;x++)for(let r=1;r<=D.h;r++)RP[x+(lip(x)+r)*W]=kind;ramps.push({x0:a,x1:b,h:D.h,kind,y:lip(a),sd:(rn()*1e9)>>>0})};
    if(ta>=0)addRamp(ta,tb,1);
    // root steps somewhere well off the trail
    {let ok=0;for(let tr=0;tr<(D.xa==null?60:0);tr++){const x=X0+10+Math.floor(rn()*(NW-23));if((ta>=0&&x+3>ta-11&&x<tb+11)||lip(x)!==lip(x+1)||lip(x)!==lip(x+2)||lip(x)!==lip(x+3))continue;addRamp(x,x+3,2);ok=1;break}if(!ok&&D.xa!=null){/* the tall cliff always has its way up: a flat stretch in its middle */let md=0;const ED=G.edgeD&&G.edgeD.E;if(ED)for(let y=ry;y<ry+rh*.4;y++)md=Math.max(md,Math.ceil(ED[y]||0));/* its root steps at its east end, just inside the wood's creep: the bit of rock past them is under the canopy, so the wall reads whole */let x=rx+rw-1-md-4;const top=q=>{for(let i=0;i<4;i++)for(let d=0;d<2;d++)if(solid[q+i+(lip(q)-d)*W])return false;return true}/* and its top opens onto walkable ground, not into the wood's creep */;{const fl=q=>lip(q)===lip(q+1)&&lip(q)===lip(q+2)&&lip(q)===lip(q+3)&&top(q);let f=-1;for(let q=x;q>=X0+10&&f<0;q--)if(fl(q))f=q;for(let q=X0+1;q<=rx+rw-5&&f<0;q++)if(fl(q))f=q;/* failing that anywhere along it: a way up beats a stretch rule */if(f>=0)x=f}/* on a flat stretch of the lip if there is one near the end */const l=Math.max(lip(x),lip(x+1),lip(x+2),lip(x+3));for(let i=0;i<4;i++){const xi=x+i,o=lip(xi);for(let y=o+1;y<=l;y++)E[xi+y*W]+=D.h;for(let y=o+1;y<=o+D.h;y++){F[xi+y*W]=0;FH[xi+y*W]=0}L[xi-X0]=l;for(let q=1;q<=D.h;q++){F[xi+(l+q)*W]=q;FH[xi+(l+q)*W]=D.h}}addRamp(x,x+3,2)}}/* four tiles, three clear to the eye (owner, Dec 9) */
    // the face: one piece the width of the forest, its columns stepping with the lip; none where a ramp is
    {const rp=new Uint8Array(NW);for(let x=X0;x<rx+rw;x++)rp[x-X0]=RP[x+(lip(x)+1)*W]?1:0;runs.push({x0:X0,x1:rx+rw-1,L:L.slice(),h:D.h,rp,sd:(rn()*1e9)>>>0})}
    /* the art slopes the face down into each gap over a few tiles (ldgArt's taper): where it shows less than half its height the way is open there too,
       so the rock you see and the rock that stops you agree (owner, Dec 9: "the collider treats this section like it's all the height") */
    {const rp=runs[runs.length-1].rp,fh=D.h*16,TP=Math.round(12+fh*.4);for(let c=0;c<NW;c++){if(rp[c])continue;let best=1e9,gw=0;for(let g=0;g<NW;g++){if(!rp[g])continue;const d=g<c?(c*16+8)-(g*16+15):(g*16)-(c*16+8);if(d<best){best=d;let a0=g,a1=g;while(a0>0&&rp[a0-1])a0--;while(a1<NW-1&&rp[a1+1])a1++;gw=(a1-a0+1)*16}}if(best>=1e9)continue;
      const TI=Math.max(0,Math.min(TP*1.6,(gw-48)/2)),TO=TP*1.5+(TP*1.6-TI)*.6,u=Math.max(0,Math.min(1,(best-1+TI)/(TI+TO))),hf=u*u*(3-2*u);if(hf<.5){const x=X0+c;for(let r=1;r<=D.h;r++)RP[x+(lip(x)+r)*W]=3}}}
    /* a column whose lip, face or foot is under the wood's creep isn't drawn (ldgDrawRow), so it doesn't stop you either: no invisible wall (owner, Dec 10) */
    if(G.creep)for(let x=X0;x<rx+rw;x++){const l=lip(x);let cv=0;for(let y=l;y<=l+D.h+1;y++)if(G.creep[x+y*W])cv=1;if(cv)for(let r=1;r<=D.h;r++)RP[x+(l+r)*W]=RP[x+(l+r)*W]||3}
    // nothing else straddles an edge: no tree, pond, stone or log on the lip, the face or its foot; no tall grass on the rock
    for(let x=X0;x<rx+rw;x++){mark(x,lip(x)-1,1,D.h+3,0);for(let r=1;r<=D.h;r++){const k=x+(lip(x)+r)*W;G.grass[k]=0}}}
  /* past the forest's north edge (the abbey's front and the nooks either side of it) the ground is the top terrace's: no pocket a tier down you could drop into and never climb out of */
  for(let x=rx;x<rx+rw;x++)for(let y=0;y<ry;y++)E[x+y*W]=E[x+ry*W];
  LDG={E,F,FH,RP,runs,ramps}}
// after the weeds: nothing tall on a face or at its foot (short turf three rows out), so the grass in front doesn't bury the rock
function ldgClearWeeds(G){if(!LDG)return;const F=LDG.F,rn=Math.random;for(let k=0;k<N;k++)if(F[k]){G.weed[k]=0;G.grass[k]=0}
  for(let k=W;k<N-5*W;k++){if(!F[k]||F[k+W]||LDG.RP[k])continue;
    // the foot lies in the ledge's moon shadow (the moon is behind, in the north): the grass thins toward the rock, bare in patches right under it
    G.lf=G.lf||new Uint8Array(N);for(let r=1;r<=7;r++){const q=k+r*W;if(q>=N||F[q]||solid[q]||G.path[q])break;if(r<6)G.weed[q]=0;if(r<3){/* bare right under the rock, a tile either side too: no blade ever stands in front of the face (owner, Dec 9) */for(const d of[-1,0,1])if(!F[q+d]){G.grass[q+d]=0;G.weed[q+d]=0}continue}/* then it fades out into the shadow: short tufts only, fewer and fewer toward the rock, one tuft a tile where it is thinnest (owner, Dec 9) */const p=[0,0,0,.2,.4,.6,.8,.95][r];if(rn()>p)G.grass[q]=0;else{if(r<7&&G.grass[q]>1)G.grass[q]=1;else if(!G.grass[q]&&rn()<.5)G.grass[q]=1}if(r<6)G.lf[q]=1}}
  // the top: short grass right to the edge, ending at the crag line; no tall weeds hiding the crags
  for(let k=2*W;k<N;k++)if(F[k]===1&&!LDG.RP[k]){const q=k-W;if(F[q]||solid[q]||G.path[q])continue;G.weed[q]=0;G.grass[q]=1/* short turf only on the top row: nothing tall stands up over the rock's edge (owner, Dec 9) */;G.ltop=G.ltop||new Uint8Array(N);G.ltop[q]=1;for(let r=2;r<=4;r++){const q2=k-r*W;if(q2<0||F[q2]||solid[q2]||G.path[q2]||(G.wet&&G.wet[q2]))break;if(!G.grass[q2]&&(r===2||rn()<(r===3?.6:.3)))G.grass[q2]=1;G.ltop[q2]=1}/* short turf two rows back, then fewer tufts: no straight band of grass along the top *//* the top always grassed, no bare patch at its edge (owner, Dec 9) */}
  /* the gaps: the way up itself bare so the break in the cliff reads clear; round it the grass thins out to it over a few tiles, ragged, never a box cut round the gap */
  {const R=4,isW=q=>LDG.RP[q]===1||LDG.RP[q]===2;for(let k=0;k<N;k++){if(F[k]&&!LDG.RP[k])continue;const x=k%W,y=(k/W)|0;let d=9;for(let b=-R;b<=R&&d>0;b++)for(let a=-R;a<=R;a++){const q=k+a+b*W;if(q<0||q>=N||!isW(q))continue;d=Math.min(d,Math.hypot(a,b*1.3))}if(d>=R)continue;
    if(d<.5||isW(k)){G.weed[k]=0;G.grass[k]=0;continue}const f=d/R+(gVN(x*.6,y*.6,4127)-.5)*.5;/* 0 at the way, 1 out where the grass stands as usual */
    if(rn()>f){G.grass[k]=0;G.weed[k]=0}else{if(G.grass[k]>1&&rn()>f)G.grass[k]=1;if(G.weed[k]&&rn()>f)G.weed[k]=0}}}}
// does a box (in tiles) cover any of a face?
function ldgHits(x0,y0,x1,y1){for(let y=Math.max(0,Math.floor(y0));y<=Math.min(H-1,Math.floor(y1));y++)for(let x=Math.max(0,Math.floor(x0));x<=Math.min(W-1,Math.floor(x1));x++){const k=x+y*W;if(LDG.F[k]&&!LDG.RP[k])return true}return false}
// may a walker go from tile a to the next tile b? 0 no, 1 yes, 2 yes: off a lip (a drop)
function ldgOk(a,b){if(HLT&&HLT.hi&&(LDG.F===HLT.F||LDG.F===HLT.F2)&&(HLT.br[a]>>(HLT.hi-1)&1)&&!(HLT.br[b]>>(HLT.hi-1)&1)&&hlLv(b)!==hlLv(a))return 0;/* a bridge's rails: off it only onto ground as high as it (its landings), never over the side */if(HLT&&HLT.hs&&(LDG.F===HLT.F||LDG.F===HLT.F2)&&(HLT.hs[a]||HLT.hs[b])){if(LDG.F[b]&&!HLT.hs[b])return 0;const d=hlLv(b)-hlLv(a);return Math.abs(d)<=2?1:d<0?2:0}/* the highlands' rock terraces: hop up or down a tile at a time */if(grandMask&&(grandMask[a]||grandMask[b])&&!LDG.F[a]&&!LDG.F[b])return 1;/* a platform and its steps (the abbey's) stand outside the ledge grid's ground: walk them, never hop */const r=ldgOk0(a,b);if(!r&&LDG.cl&&!LDG.F[a]&&!LDG.F[b]&&LDG.E[b]-LDG.E[a]===1)return 1;/* LDG.cl (the crags): a bank one step high you can climb back up */return r}
// how high a cell's middle stands: on a face row (a ramp) part way down from its lip
const ldgMid=k=>LDG.F[k]?LDG.E[k]+(LDG.FH[k]||1)*(1-LDG.F[k]/((LDG.FH[k]||1)+1)):LDG.E[k];
function ldgOk0(a,b){const E=LDG.E,F=LDG.F,RP=LDG.RP;if(LDG.SLP){const S=LDG.SLP;if(S[b]&&!F[a]&&E[a]>=E[b])return S[a]?1:2/* onto a slope from the top: you slide off it (painted-heights.js) */;if(S[a]&&!S[b])return E[b]<E[a]&&!F[b]?2:0}if(RP[a]||RP[b]){if(F[b]&&!RP[b])return 0;if((b-a===1||a-b===1)&&Math.abs(ldgMid(a)-ldgMid(b))>.55)return 0/* a ramp's side is a drop like any other: no stepping onto one part way up (it lifted him onto nothing) */;return 1}
  if(F[b]){if(F[a])return 1;const d=b-a;return(d>=W-1&&d<=W+1||d===1||d===-1)/* sideways too: where the lip jogs a row, its face stands beside the upper ground (owner, Dec 9: "can't jump off diagonal ledges") */&&E[a]>E[b]?2:0}
  if(F[a])return E[b]<=E[a]?1:0;return E[b]>E[a]?0:E[b]<E[a]?2:1}
// hopping into water: a splash of drops thrown up and out (the shallows' own colours) and the wading sound, bigger the further he fell
function ldgSplash(x,y,h){const n=12+Math.min(10,Math.round(h*2)),C=['#183165','#3a5e83','#4d5596','#7880c9'];for(let i=0;i<n;i++){const a=Math.PI*(1+i/n)+rnd(-.15,.15),v=rnd(1.4,2.6)*(1+Math.min(1,h/6));parts.push({x:x+rnd(-.15,.15),y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7,life:rnd(.3,.55),c:C[i%4],s:rnd(.05,.09)})}
  for(let i=0;i<8;i++){const a=i/8*6.283;parts.push({x:x+Math.cos(a)*.35,y:y+Math.sin(a)*.18,vx:Math.cos(a)*.9,vy:Math.sin(a)*.45,life:.4,c:C[1],s:.06})}/* the ring spreading on the water */
  sfxAt('stepwater',1.2+Math.min(.8,h*.12))}
// the player: walking (or knocked) off a lip is a hop out and down to the foot
function ldgPlayer(a,b,dt){if(!LDG)return;hlTier(a,b);
  if(!P.drop&&pmBackTrack(a,b))return/* behind a painted plateau: ground under the cliff, no lips there */;
  if(P.drop){const D=P.drop;D.t+=dt;const s=Math.min(1,D.t/D.T);P.x=D.x0+D.dx*s;P.y=D.y0+(D.y1-D.y0)*(D.lin?s:s*s);P.vx=P.vy=0;/* lin: a level hop (stepping stones) */
    if(s>=1){if(D.bh!=null)P.bh=D.bh;P.drop=null;P.hopT=0;for(let i=0;i<10;i++)parts.push({x:P.x+rnd(-.35,.35),y:P.y+.3,vx:rnd(-1.6,1.6),vy:rnd(-.7,.1),life:rnd(.35,.7),c:gard&&gard.wet&&gard.wet[Math.floor(P.x)+Math.floor(P.y)*W]?'#424c98':'#55536a',s:rnd(.06,.12)});/* a puff of dust, or a splash landing in water */
      shake=Math.max(shake,.1+.08*D.h);if(D.bog){sfx('stepmud');burst(P.x,P.y+.2,10,'#6a7a2a',3)}if(D.h>=LDG_HURT){/* five levels down costs two points, each level past it one more (Gage, Dec 21); off ten or more it kills (shield, candle and the hurt blink don't save him) */if(D.h>=LDG_DEAD){P.inv=0;P.shield=0;hurtPlayer(Math.max(1,P.hp),0)}else hurtPlayer(2+Math.floor(D.h)-LDG_HURT,0);P.stagger=Math.max(P.stagger||0,.35+.05*(D.h-LDG_HURT));sfx('clang')}
      if(gard&&gard.wet&&gard.wet[Math.floor(P.x)+Math.floor(P.y)*W])ldgSplash(P.x,P.y+.2,D.h)}return}
  if(P.fly||P.grabbed)return;
  /* the lip holds you: walk at it and you stop with your feet on its edge (a probe LDG_LEAN ahead of you, half a tile toward a face below, the
     body's half-width sideways); keep pushing (LDG_PUSH s) to go over, so nobody falls off by accident (owner, Dec 9). A knock (stagger) still
     throws you straight off. Pebbles trickle over the lip while you lean on it. */
  const knock=P.stagger>0,peb=(dx,dy)=>{if(Math.random()<dt*9)parts.push({x:P.x+dx*.4+rnd(-.25,.25),y:P.y+(dy>0?.5:.2),vx:rnd(-.3,.3),vy:rnd(.6,1.4),life:rnd(.3,.5),c:'#55536a',s:rnd(.04,.08)})};
  if(a===b||ldgOk(a,b)!==2){if(knock)return;const sx=Math.sign(P.vx),sy=Math.sign(P.vy),cx=Math.floor(P.x),cy=Math.floor(P.y);let held=0;
    const qx=sx?Math.floor(P.x+sx*LDG_LEAN[0])+cy*W:b,qy=sy?cx+Math.floor(P.y+sy*LDG_LEAN[1])*W:b;
    const ex=qx!==b&&ldgOk(b,qx)===2,ey=qy!==b&&ldgOk(b,qy)===2;
    if(ex||ey){P.lipT=(P.lipT||0)+dt;if(P.lipT<LDG_PUSH){if(ex){P.x-=P.vx*dt;P.vx=0}if(ey){P.y-=P.vy*dt;P.vy=0}peb(ex?sx:0,ey?sy:0)}held=1}
    if(!held)P.lipT=Math.max(0,(P.lipT||0)-dt*3);return}
  if(!knock&&(P.lipT=(P.lipT||0)+dt)<LDG_PUSH){const ox=P.x-P.vx*dt,oy=P.y-P.vy*dt;
    if(Math.floor(ox)+Math.floor(P.y)*W===a){P.x=ox;P.vx=0}else if(Math.floor(P.x)+Math.floor(oy)*W===a){P.y=oy;P.vy=0}else{P.x=ox;P.y=oy;P.vx=P.vy=0}
    peb((b%W)-(a%W),b>=a+W-1?1:0);return}
  P.lipT=0;
  if(LDG.SLP&&LDG.SLP[b]){/* down a slope: you slide to its foot, landing on the ground beside it in the same place (the sides keep the row it is
     drawn on plus the drop; the back lands behind it) */const o=LDG.SD.get(b).filter(q=>q[3]>=2).sort((p,q)=>(Math.abs(p[1])-Math.abs(q[1]))||p[2]-q[2])[0]||LDG.SD.get(b)[0],[dx,dy,n,D,bs]=o,bx=b%W,by=(b/W)|0,ox=bx+dx*n,oy=by+dy*n,h=LDG.E[b]-bs,T=.25+.09*h;
    let x1=dx?ox+.5-dx*.15:P.x,y1=dy?oy+.55:P.y+h;if(!dy){let ok=0;for(let r=Math.floor(y1);r>=by;r--){const q=ox+r*W;if(q>0&&q<N&&!solid[q]&&!LDG.F[q]&&LDG.E[q]===bs){y1=Math.min(y1,r+.55);ok=1;break}}if(!ok)y1=P.y}
    P.lipT=0;P.drop={x0:P.x,y0:P.y,dx:x1-P.x,y1,t:0,T,h};P.hop=P.hopT=T;sfx('whoosh');for(let i=0;i<6;i++)parts.push({x:P.x+rnd(-.3,.3),y:P.y+.3,vx:dx*rnd(.5,1.5),vy:rnd(.2,1),life:rnd(.3,.6),c:'#55536a',s:rnd(.04,.08)});return}
  let k=b;while(LDG.F[k]&&!LDG.RP[k])k+=W;const h=LDG.F[b]?LDG.FH[b]:LDG.E[a]-LDG.E[b],T=.2+.11*h;
  {const D=pmBackDrop(a,b,h,T);if(D){P.drop=D;P.hop=P.hopT=T;sfx('whoosh');return}}
  let y1=LDG.F[b]?Math.max(P.y,Math.floor(k/W)+.4):P.y;if((HLT||gard&&gard.pz)&&!LDG.F[b]&&(b%W)!==(a%W)&&Math.floor(b/W)>=Math.floor(a/W)){/* the highlands and painted maps: off a cap's side you fall its whole height */const bx=b%W,y0=Math.floor(P.y);for(let r=y0+h;r>y0;r--){const q=bx+r*W;if(!LDG.F[q]&&!solid[q]&&LDG.E[q]===LDG.E[b]&&!(HLT&&HLT.hs&&HLT.hs[q])){y1=P.y+(r-y0);break}}}
  P.drop={x0:P.x,y0:P.y,dx:clamp(P.vx*.1,-.4,.4),y1,t:0,T,h};P.hop=P.hopT=T;sfx('whoosh')}
// bugs and the ledges: they crawl up and down a face, slowly (ldgMite; ldgDropM is a hop down, unused now)
function ldgMite(m,dt){const F=LDG.F,RP=LDG.RP,a=Math.floor(m.pbx)+Math.floor(m.pby)*W,b=Math.floor(m.x)+Math.floor(m.y)*W;
  if(a!==b){const k=ldgOk(a,b);
    /* at a lip: one after you crawls down over it; one just wandering turns back, like at a pond's edge, so the terraces keep their bugs */
    if(k===2&&!(F[a]&&!RP[a])&&m.scout&&!m.fleeT){m.x=m.pbx;m.y=m.pby;if(m.wa!=null&&!(m.wcd>0)){m.wa+=Math.PI+rnd(-.7,.7);m.wcd=1}return}
    /* anything else a walker can't do is a face: bugs crawl up and down it (below) */}
  /* on a face: nose up (or down), slower, in scrabbling bursts (update.js speed), grit trickling from under it; drawn in its row, over the rock */
  const k=Math.floor(m.x)+Math.floor(m.y)*W,on=F[k]&&!RP[k];m.clb=on?(m.vy<-.05?1:2):0;if(!on)return;
  const th=m.clb===1?-1.5708:1.5708;let dh=th-m.h;while(dh>Math.PI)dh-=6.283;while(dh<-Math.PI)dh+=6.283;m.h+=dh*Math.min(1,dt*10);m.vx*=1-Math.min(1,dt*5);
  if(m.clb===1&&Math.random()<dt*7)parts.push({x:m.x+rnd(-.12,.12),y:m.y+.15,vx:rnd(-.2,.2),vy:rnd(1.2,2.4),life:rnd(.25,.5),c:'#4a4a5e',s:.05})}
function ldgDropM(m,dt){const D=m.drop;D.t+=dt;const s=Math.min(1,D.t/D.T);m.x+=D.dx*dt/D.T;m.y=D.y0+(D.y1-D.y0)*s*s;m.spd=0;if(m.tr){m.tr.push([m.x,m.y]);if(m.tr.length>70)m.tr.shift()}
  if(s>=1){m.drop=null;m.pbx=m.x;m.pby=m.y;m.vx*=.3;m.vy=0;for(let q=0;q<4;q++)parts.push({x:m.x+rnd(-.2,.2),y:m.y+.1,vx:rnd(-1,1),vy:rnd(-.4,0),life:rnd(.25,.45),c:'#55536a',s:.05})}}
// ---- the art: per run, one canvas in art px (16 per tile), TOP px of turf lip above the lip line, the face, BOT px of rubble below its foot ----
const LDG_STEPS=0/* no stair art in the gaps: they read as more cliff; a way up is just an open break in the face (owner, Dec 9) */,LDG_TOP=10,LDG_BOT=4,LDG_ST=[[16,19,42],[24,28,58],[33,38,76],[43,49,94],[55,61,110],[68,74,124],[82,88,138]]/* the boulders' blue-grey stone (gRockArt) */;
function ldgPix(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),id=g.createImageData(w,h);return{c,g,id,D:id.data}}
function ldgArt(R){if(R.c)return R.c;const n=R.x1-R.x0+1,w=n*16,fh=R.h*16,T=LDG_TOP,L=R.L,mn=Math.min(...L),mx=Math.max(...L),y0=(mn+1)*16-T,H0=(mx+1)*16+fh+(gard&&gard.crag?10:LDG_BOT)-y0,{c,g,id,D}=ldgPix(w,H0),sd=R.sd%9973,CR=!!(gard&&gard.crag)/* the crags (src/outdoors/crags.js): grey rock crusted with orange lichen, a tall broken crest, no turf */,ST=CR?CRG_LST:LDG_ST,
    hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+sd+(s||0)*3.7)*43758.5453;return v-Math.floor(v)},
    MS=GHM.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]),
    put=(x,y,C)=>{if(x<0||y<0||x>=w||y>=H0)return;const q=(x+y*w)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255},op=(x,y)=>x>=0&&y>=0&&x<w&&y<H0&&D[(x+y*w)*4+3]>0;
  // the lip line, px down the canvas: a column's lip row, slanting over the last few px into a neighbour that steps up or down (no square jogs)
  const line=new Float32Array(w);for(let x=0;x<w;x++){const ci=x>>4,f=x&15;let l=L[ci];if(f<5&&ci>0&&L[ci-1]!==l)l+=(L[ci-1]-l)*(5-f)/10;else if(f>10&&ci<n-1&&L[ci+1]!==l)l+=(L[ci+1]-l)*(f-10)/10;line[x]=(l+1)*16-y0}
  // its top: crags and notches, angular (straight runs between points a few px apart), up to 8 px over the lip line and a few into the face
  const top=new Int16Array(w);{let x0=0,h0=-Math.round(hs(0,5,13)*6);while(x0<w){const x1=Math.min(w,x0+(CR?5+Math.floor(hs(x0,6,13)*8):2+Math.floor(hs(x0,6,13)*5))),h1=CR?1-Math.round(Math.pow(hs(x1,7,13),1.6)*5):2-Math.round(Math.pow(hs(x1,7,13),1.4)*10);for(let x=x0;x<x1;x++)top[x]=Math.round(line[x]+h0+(h1-h0)*(x-x0)/(x1-x0));x0=x1;h0=h1}}
  // beside a ramp the rock is broken off rough
  // beside a ramp the face tapers down to the ground (owner, Dec 9: it just ended): over TP px into the ramp its top slopes down to its foot, still craggy
  const gap=x=>R.rp[x>>4],TP=Math.round(12+fh*.4),tE=new Int16Array(w);
  /* the cliff tapers into each gap wide and gradual (owner, Dec 9): it starts sinking a tile and more before the gap and eases down into it, an S-curve, not a short ramp */
  {const dG=new Float32Array(w).fill(1e9),dN=new Float32Array(w).fill(1e9),gw=new Float32Array(w);let l=-1e9;for(let x=0;x<w;x++){if(gap(x))l=x;dG[x]=x-l}l=1e9;for(let x=w-1;x>=0;x--){if(gap(x))l=x;dG[x]=Math.min(dG[x],l-x)}
    l=-1e9;for(let x=0;x<w;x++){if(!gap(x))l=x;dN[x]=x-l}l=1e9;for(let x=w-1;x>=0;x--){if(!gap(x))l=x;dN[x]=Math.min(dN[x],l-x)}
    for(let x=0;x<w;x++){if(gap(x)){let a0=x,a1=x;while(a0>0&&gap(a0-1))a0--;while(a1<w-1&&gap(a1+1))a1++;gw[x]=a1-a0+1}}
    for(let x=0;x<w;x++){let near=0;for(let e=0;e<60&&!near;e++){if(x-e>=0&&gap(x-e))near=gw[x-e];else if(x+e<w&&gap(x+e))near=gw[x+e]}
      if(!near){tE[x]=top[x];continue}const own=R.own/* a painted map's ramps (Gage, Dec 21): the face stays full height right up to the ramp and rounds off into it, so you see you can't cross beside it */,TI=own?0:Math.max(0,Math.min(TP*1.6,(near-48)/2))/* only into what the gap has beyond three clear tiles (owner, Dec 9) */,TO=own?Math.min(12,TP*.6):TP*1.5+(TP*1.6-TI)*.6/* the rest of the slope on the face side, so it stays gradual */,sd2=gap(x)?-dN[x]:dG[x]-1;/* signed: inside the gap negative, out on the face positive */
      if(sd2>=TO){tE[x]=top[x];continue}const u=Math.max(0,Math.min(1,(sd2+TI)/(TI+TO))),hf=own?Math.sqrt(1-(1-u)*(1-u))/* a round shoulder */:u*u*(3-2*u),f=1-hf;tE[x]=f>=.999?32767:Math.round(line[x]+fh*f+(top[x]-line[x])*(1-f))}}
  const rag=(x,y)=>y<tE[x];
  // the rock: blocks split by vertical joints, each with its strata stepped a little off its neighbour's; every band's top juts out and takes the moon
  // (a bright edge, then the body darkening down to a shadow line under the next band), lumps over it all, darker patches, grime at the foot
  /* the rock repeats every LDG_TP px (a few 16 px tiles, ready for a sprite sheet): its blocks laid over one stretch, its noise wrapped round it */
  const{TPW,TS,hT,xw,pv,blk}=ldgRockK();
  for(let x=0;x<w;x++){const X=xw(x),B=blk(X),ln=line[x],bt=Math.round(ln+fh);for(let y=Math.max(0,tE[x]);y<bt;y++){const r=y-ln,Y=Math.round(r)/* the rock is the same at every cliff, by its row under the lip */,yy=r+B[2]+(X-B[0])*.14*(hT(B[0],4,11)-.5)+pv(x,Y,.07,.05,TS+2)*4+pv(x,Y,.2,.3,TS+7)*1.4,bi=Math.floor(yy/B[3]),bp=yy/B[3]-bi,yb=r/fh,jt=hT(B[0],bi,12)<.5;
    let v=bp<.16?.66:bp<.3?.48:bp>.86?.14:.36-(bp-.3)*.25;v+=(pv(x,Y,.3,.3,TS+9)-.5)*.16+(hT(X,Y)-.5)*.06;if(pv(x,Y,.15,.1,TS+14)>.72)v-=.08;
    if(jt){if(X===B[0]&&x>0)v=.08;else if(X===B[0]+1)v+=.1;else if(X===B[1]-1)v-=.06}/* the joint: a dark split, the block's west edge catching light */
    if(y>bt-4)v-=.12*(y-(bt-4))/4;if(y===tE[x])v=Math.max(v,.62);else if(y===tE[x]+1)v=Math.max(v,.44);/* a crag's top takes the moon */
    const moss=(bp<.3||yb<.3)&&pv(x,Y,.13,.16,TS+5)>.6;
    if(CR&&pv(x,Y,.16,.2,TS+5)>.78&&(bp<.4||yb<.5)){put(x,y,CRG_LCH[v>.4?1:0]);continue}/* lichen: orange crusts, thickest on the bands' tops */put(x,y,!CR&&moss?MS[Math.max(0,Math.min(4,Math.round(v*5+.6)))]:ST[Math.max(0,Math.min(6,Math.round(v*6+.3)))])}}
  // cracks: a dark line down the face here and there, a lit edge on its west side
  if(!CR)for(let k=Math.round(w/16*1.3),i=0;i<k;i++){let x=3+Math.floor(hs(i,7,2)*(w-6)),y=Math.round(line[x]+2+hs(i,9,2)*fh*.4);const len=4+hs(i,3,2)*fh*.7;for(let s=0;s<len;s++,y++){if(hs(x,y,4)<.3)x+=hs(x,y,5)<.5?-1:1;if(x<0||x>=w||y>=line[x]+fh-1||!op(x,y))break;put(x,y,ST[0]);if(op(x-1,y))put(x-1,y,ST[3])}}
  // rubble along the foot, half in the ground in front
  for(let k=Math.round(w/16*3),i=0;i<k;i++){const bx0=1+hs(i,11,3)*(w-2),r=1.2+hs(i,13,3)*1.8;if(gap(Math.floor(bx0-r))||gap(Math.floor(bx0))||gap(Math.min(w-1,Math.floor(bx0+r))))continue;/* no rubble spilling into a gap */const by=line[Math.floor(bx0)]+fh-.5+hs(i,17,3)*1.5;for(let yy=Math.floor(by-r);yy<=by+r;yy++)for(let xx=Math.floor(bx0-r);xx<=bx0+r;xx++){const ex=(xx+.5-bx0)/r,ey=(yy+.5-by)/r;if(ex*ex+ey*ey>1)continue;put(xx,yy,ST[Math.max(0,Math.min(5,Math.round(2.6-ex*1.3-ey*1.5+hs(xx,yy,6)*.6)))])}}
  // the crags: the foot isn't a ruler line: rounded blocks fallen from the face sit along it, half in the water, some taller than others
  if(CR)for(let x=-4,i=0;x<w+4;i++){const r=3+Math.pow(hs(i,31,3),1.5)*7,cx=x+r,b0=Math.floor(Math.max(0,Math.min(w-1,cx)));if(!gap(b0)&&tE[b0]<line[b0]+fh-4){const by=line[b0]+fh+1+hs(i,32,3)*4-r*.25;
      for(let yy=Math.floor(by-r);yy<=by+r*.6;yy++)for(let xx=Math.floor(cx-r);xx<=cx+r;xx++){if(xx<0||xx>=w||yy>=H0||yy<tE[Math.max(0,Math.min(w-1,xx))])continue;const ex=(xx+.5-cx)/r,ey=(yy+.5-by)/r;if(ex*ex+ey*ey>1)continue;
        put(xx,yy,ex*ex+ey*ey>.8?ST[0]:ST[Math.max(1,Math.min(5,Math.round(3.4-ex*1.2-ey*2.2+hs(xx,yy,33)*.5)))])}}x+=r*(1.2+hs(i,34,3)*1.6)}
  if(CR)for(let x=0;x<w;x++){const t0=tE[x],bt=Math.round(line[x]+fh);if(t0>=H0)continue;/* the crags (owner, Dec 11: hard to see where the ledges are): a pale lit crest along the top, a black shadow at the foot */
    for(let y=bt;y<Math.min(H0,bt+3);y++)if(!op(x,y)&&tE[x]<bt-4)put(x,y,[1,1,1])}
  if(!CR){// turf on the low parts of the top: grass hanging over the edge, its shadow under it (the crags stand bare)
  for(let x=0;x<w;x++){const t0=tE[x];if(t0>=H0||t0<line[x]-2||!op(x,t0))continue;const up=Math.floor(hs(x,1,7)*3),dn=Math.floor(Math.pow(hs(x,2,7),1.5)*2.5)/* a short turf edge: the hanging clumps are drawn live (ldgGrass) */;for(let y=t0+dn+1;y<=t0+dn+2;y++)if(op(x,y))put(x,y,ST[0]);for(let y=t0-up;y<=t0+dn;y++)put(x,y,MS[y===t0-up?3:y>t0+dn-1?1:2])}
  // roots out of the lip: thin, wandering down, a lit side now and then
  for(let k=Math.round(w/16*1.6),i=0;i<k;i++){let x=2+hs(i,21,8)*(w-4),dx=(hs(i,23,8)-.5)*.5;const x0=Math.round(x),len=5+hs(i,25,8)*Math.min(fh*.7,18);for(let s=0,y=Math.round(Math.max(line[x0],top[x0]))+1;s<len;s++,y++){dx+=(hs(i,s,9)-.5)*.35;x+=dx*.6;const xi=Math.round(x);if(!op(xi,y))break;put(xi,y,GBARK[0]);if(s<len*.5&&hs(i,s,10)<.3)put(xi-1,y,GBARK[2])}}
  }/* the crags: bare rock, no turf or roots */
  g.putImageData(id,0,0);
  // the moon's rim along the top, kept per column (each column is drawn in its own row)
  R.rim=[];for(let ci=0;ci<n;ci++){const pts=[];for(let x=ci*16;x<ci*16+16;x++)for(let y=0;y<H0;y++)if(op(x,y)){pts.push(x,y);break}R.rim.push({_pts:Int16Array.from(pts)})}
  // the hanging clumps (drawn live, blowing in the wind): one to three a column on the turfed stretches of the top, each a fan of blades
  R.cl=[];for(let ci=0;ci<n;ci++){const L2=[];if(!R.rp[ci])for(let q=0,m=2+Math.floor(hs(ci,31,14)*3);q<m;q++){const x=ci*16+1+Math.floor(hs(ci,32+q,14)*14);if(top[x]<line[x]-7||rag(x,top[x]+1))continue;const bl=[];for(let b=0,nb=4+Math.floor(hs(x,33,14)*3);b<nb;b++){const r=hs(x,40+b,14);bl.push({a:(r-.5)*2.6,len:7+Math.floor(hs(x,50+b,14)*(hs(x,60+b,14)<.4?11:6)),ph:hs(x,70+b,14)*6.3,dx:Math.round((hs(x,80+b,14)-.5)*5)})/* few long strands, like the field's tufts */}L2.push({x,y:top[x]+1,bl})}R.cl.push(L2)}
  if(typeof pmCliffSkin==='function')pmCliffSkin(R,c,y0);/* a painted map's own cliff picture */
  R.y0=y0;return R.c=c}
// a column's hanging clumps: each blade springs up and out from the lip, then droops over the edge under its own weight and hangs down the face,
// bent downwind and fluttering (windAt, the forest's gusts); lit by the flames reaching the lip (lightLv), black out of the light
const LDG_GC=['#000000','#162430','#243b45','#314b55','#4a6a72'];
const LDG_GRASS=0;/* the hanging clumps off the lip: off for now (owner, Dec 9: messy) */
function ldgGrass(R,ci,dx,dy,u,wx,wy){if(!LDG_GRASS)return;const C=R.cl&&R.cl[ci];if(!C||!C.length)return;const Lv=UNLIT?5:Math.max(0,Math.min(5,Math.round(Math.min(1,lightLv(wx,wy)*1.25)*5)));if(Lv<=0)return;
  const PAL=NESA?NGR:LDG_GC,st=f=>Math.max(0,Math.min(4,Math.round(Lv*.6+f*2.4-2.8)/* the field's shade (its light comes from nesLv, a little lower) */)),X0=Math.round(dx),Y0=Math.round(dy);
  const px=[];for(const K of C){/* the field's wind: the same gusts and the same nine bend steps as the tufts beside it (gBend) */const bd=Math.round(clamp(gBend(wx-.5+(K.x%16)/16,wy),-4,4))/4*1.3;for(const B of K.bl){let x=K.x+B.dx+.5,y=K.y,d=B.a*.9;const n=B.len,cc=.7+B.ph/6.3*.6;
    for(let q=0;q<n;q++){const f=q/n;px.push(Math.floor(x),Math.round(y),st(.15+f*.85));
      d+=(d>0?.22:-.22)*(.4+f)/* droop away from upright */;d=clamp(d,-3,3);const ang=d+bd*Math.pow(f,1.3)*cc*Math.cos(d);x+=Math.sin(ang);y-=Math.cos(ang)*.9}}}
  /* the same black line over the top and sides as the field's tufts (gOutline), then the blades */ctx.fillStyle='#000';for(let i=0;i<px.length;i+=3){const x=X0+px[i]*u,y=Y0+px[i+1]*u;ctx.fillRect(x-u,y,u*3,u);ctx.fillRect(x,y-u,u,u)}for(let i=0;i<px.length;i+=3){ctx.fillStyle=PAL[px[i+2]];ctx.fillRect(X0+px[i]*u,Y0+px[i+1]*u,u,u)}}
// a ramp: the turf goes down the slope (the floor under it); over it, the slope's steps (roots across it, or stones and ruts for the trail) and the rock's broken ends at its sides
function ldgRampArt(Q){if(Q.c)return Q.c;const w=(Q.x1-Q.x0+1)*16,fh=Q.h*16,T=LDG_TOP,H0=T+fh+2,{c,g,id,D}=ldgPix(w,H0),sd=Q.sd%9973,ST=LDG_ST,
    hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+sd+(s||0)*3.7)*43758.5453;return v-Math.floor(v)},
    put=(x,y,C,a)=>{if(x<0||y<0||x>=w||y>=H0)return;const q=(x+y*w)*4;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=a??255};
  // steps: a dark line every few px where the slope breaks; root steps get a root laid across each
  const n=Q.kind===2?Q.h*2+1:Q.h*2;for(let i=0;i<n;i++){const y0=T+Math.round((i+.6)*fh/n);for(let x=0;x<w;x++){const y=y0+Math.round(Math.sin(x*.21+i*2+sd)*.8);
      if(Q.kind===2){put(x,y-1,GBARK[3]);put(x,y,GBARK[2]);put(x,y+1,GBARK[1]);put(x,y+2,[8,9,20],160)}else if(hs(x,i,1)<.55)put(x,y,[10,11,24],170)}}
  if(Q.kind===1)for(let i=0,k=Math.round(w/16*4);i<k;i++){const bx=2+hs(i,3,2)*(w-4),by=T+2+hs(i,5,2)*(fh-2),r=.8+hs(i,7,2)*1.2;for(let yy=Math.floor(by-r);yy<=by+r;yy++)for(let xx=Math.floor(bx-r);xx<=bx+r;xx++){const ex=(xx+.5-bx)/r,ey=(yy+.5-by)/r;if(ex*ex+ey*ey<=1)put(xx,yy,ST[Math.max(1,Math.min(4,Math.round(2.6-ex-ey*1.2)))])}}
  // (the face tapers down into the slope's sides: drawn with the face, ldgArt)
  g.putImageData(id,0,0);return Q.c=c}
// drawn in the garden's row pass, a row ahead (drawGardenRow(j) draws the faces under lip row j+1): what stands on the lip and everything below goes over it
/* where the wood's creep covers a column the face doesn't stop dead: it goes out in the ordered black dither over about 2 tiles before the creep
   and 1.5 into it (owner, Dec 10: "cuts off too drastically"). R.cd: per column, art px from the creep's span (+ outside, - under it) */
function ldgFadeArt(R){if(R.cf)return R.cf;const c=ldgArt(R),n=R.x1-R.x0+1,cov=[];for(let ci=0;ci<n;ci++){const x=R.x0+ci,l=R.L[ci];let v=0;if(gard.creep)for(let y=l;y<=l+R.h+1;y++)if(gard.creep[x+y*W])v=1;cov.push(v)}
  if(!cov.some(v=>v)){R.cd=null;return R.cf=c}const w=c.width,h=c.height,dp=new Float32Array(w);for(let px=0;px<w;px++){const ci=px>>4,me=cov[ci];let best=1e9;for(let q=0;q<n;q++){if(cov[q]===me)continue;const a=q*16,b=q*16+16,d=px+.5<a?a-(px+.5):px+.5>b?(px+.5)-b:0;if(d<best)best=d}dp[px]=me?-best:best}
  R.cd=Array.from({length:n},(_,ci)=>dp[ci*16+8]);const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.drawImage(c,0,0);const id=g.getImageData(0,0,w,h),D=id.data;
  for(let px=0;px<w;px++){const a=Math.max(0,Math.min(1,(dp[px]+24)/56));if(a>=1)continue;for(let y=0;y<h;y++)if(!(a*16>BAY[(px&3)+(y&3)*4]))D[(px+y*w)*4+3]=0}g.putImageData(id,0,0);return R.cf=o}
/* the rows of a run's art a column's rock really fills: the art is the whole run's height, so a column blitted whole moved ten times the pixels it shows (gBlit lights by its place in the whole sprite, so the crop draws the same pixels) */
function ldgColBB(c,ci){let B=c._cbb;if(!B){B=c._cbb=[];const w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data;for(let q=0;q*16<w;q++){let y0=h,y1=-1;for(let y=0;y<h;y++)for(let x=q*16;x<Math.min(w,q*16+16);x++)if(D[(x+y*w)*4+3]){if(y<y0)y0=y;y1=y;break}B.push(y1<0?null:[q*16,y0,16,y1-y0+1])}}return B[ci]}
function ldgDrawRow(j,i0,i1,j0){const u=Math.max(1,Math.round(TS/16)),hit=y=>j===j0?y<=j+1:y===j+1;const FL=[];
  for(const R of LDG.runs){let src=null,dx=0,dy=0;for(let x=Math.max(R.x0,i0-1);x<=Math.min(R.x1,i1+1);x++){const ci=x-R.x0,l=R.L[ci];if(!hit(l)||l+R.h<j0-1)continue;ldgFadeArt(R);if(R.cd&&R.cd[ci]<-32)continue;/* gone by 1.5 tiles under the creep *//* the lip, the face or its foot under the creep *//* nothing past the wood's edge: the rock stops at the wall (owner, Dec 9) */
      if(!src){const c=ldgFadeArt(R);src=NESA?(gard.crag?crgFlat(c):nesFlat(c)):c;dx=X(R.x0);dy=Y(R.y0/16)}{const bb=ldgColBB(src,ci);if(bb)gBlit(src,src.width,src.height,dx,dy,x+.5,l+1+R.h,0,R.h,false,.5,bb)}if(gard.forest&&!(R.cd&&R.cd[ci]<32))gMoonDraw(R.rim[ci],dx,dy,u,R.x0,R.y0/16,l+1);if(R.wf&&R.wf.has(ci)&&!R.wf.has(ci-1)&&!(R.swf&&R.swf.has(ci)))FL.push([R,ci,l,dx])/* a stream over it: drawn once the row's rock is down, so its spray goes over the rock beside it */;ldgGrass(R,ci,dx,dy,u,x+.5,l+.5)}}
  for(const[R,ci,l,dx]of FL)crgFallDraw(R,ci,l,dx,u);
  /* a stream's fall: drawn in its foot's row, once the whole face above is down, so no row of the face covers the curtain */
  for(const R of LDG.runs)if(R.sf){let ft=-1e9;for(const ci of R.swf)ft=Math.max(ft,R.L[ci]+R.h+1);if(!(j===j0?ft<=j+1&&ft>=j0-R.h-2:ft===j+1))continue;strmFallDraw(R,u)}
  if(LDG_STEPS)for(const Q of LDG.ramps){if(!hit(Q.y)||Q.y+Q.h<j0-1||Q.x1<i0-1||Q.x0>i1+1)continue;const c=ldgRampArt(Q),s=NESA?nesFlat(c):c,dx=X(Q.x0),dy=Y(Q.y+1)-LDG_TOP*u;for(let x=Math.max(Q.x0,i0-1);x<=Math.min(Q.x1,i1+1);x++)gBlit(s,c.width,c.height,dx,dy,x+.5,Q.y+1+Q.h,0,0,false,.5,[(x-Q.x0)*16,0,16,c.height])}}
/* the crag's top line under world x0..x1 (its highest point there), so grass on the top row roots above the rock, never on it (owner, Dec 9) */
function ldgTopY(x0,x1){let m=1e9;for(const R of LDG.runs){if(x1<R.x0||x0>=R.x1+1)continue;const c=ldgArt(R);if(!R.tp){const w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data;R.tp=new Int16Array(w).fill(h);for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(D[(x+y*w)*4+3]>0){R.tp[x]=y;break}}
  for(let p=Math.max(0,Math.floor((x0-R.x0)*16));p<=Math.min(R.tp.length-1,Math.floor((x1-R.x0)*16));p++)m=Math.min(m,(R.y0+R.tp[p])/16)}return m}
piece('ledge',{kind:'terrain',label:'Ledge',studio:['ledge'],drawnBy:'ldgDrawRow (src/world/ledges.js), laid out by ldgGen from the forest recipe (gardenProps)'});

// the cliff rock's makings, shared: every face (ldgArt) and the painted maps' side slopes draw the same rock
function ldgRockK(){if(ldgRockK.k)return ldgRockK.k;const TPW=LDG_TP,TS=4271/* one rock for every cliff */,hT=(x,y,q)=>{const v=Math.sin(x*12.9898+y*78.233+TS+(q||0)*3.7)*43758.5453;return v-Math.floor(v)},xw=x=>((x%TPW)+TPW)%TPW,pv=(x,y,fx,fy,s)=>{const m=xw(x),u=m/TPW;return(1-u)*gVN(m*fx,y*fy,s)+u*gVN((m-TPW)*fx,y*fy,s)};
  const bx=[];for(let x=0;x<TPW;){const k=12+Math.floor(hT(x,1,11)*16);bx.push([x,Math.min(TPW,x+k),Math.floor(hT(x,2,11)*6),4.5+hT(x,3,11)*3]);x+=k}if(bx.length>1&&bx[bx.length-1][1]-bx[bx.length-1][0]<8){bx.pop();bx[bx.length-1][1]=TPW}
  const blk=x=>{for(const B of bx)if(x<B[1])return B;return bx[bx.length-1]};return ldgRockK.k={TPW,TS,hT,xw,pv,blk}}
/* the rock's tone (0 dark .. 1 lit) at x along the face, r px down from its lip: the face's banded strata, joints and lumps, without its crest, moss or foot */
function ldgRockV(x,r){const{TS,hT,xw,pv,blk}=ldgRockK(),X=xw(x),B=blk(X),Y=Math.round(r),yy=r+B[2]+(X-B[0])*.14*(hT(B[0],4,11)-.5)+pv(x,Y,.07,.05,TS+2)*4+pv(x,Y,.2,.3,TS+7)*1.4,bi=Math.floor(yy/B[3]),bp=yy/B[3]-bi,jt=hT(B[0],bi,12)<.5;
  let v=bp<.16?.66:bp<.3?.48:bp>.86?.14:.36-(bp-.3)*.25;v+=(pv(x,Y,.3,.3,TS+9)-.5)*.16+(hT(X,Y)-.5)*.06;if(pv(x,Y,.15,.1,TS+14)>.72)v-=.08;if(jt){if(X===B[0]&&x>0)v=.08;else if(X===B[0]+1)v+=.1;else if(X===B[1]-1)v-=.06}return v}
