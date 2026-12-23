// SPIT: what a spitter throws (PRB 'shoot', src/creatures/proto.js), picked in the arena's monster maker once a monster is a spitter.
//   def.spit = {g        its look (SPIT_G)          c   its colour, '' the monster's own
//               fx:[..]  what it does when it hits (SPIT_FX), as many as you like      t   how long a freeze, web or slowing lasts, seconds
//               v        tiles a second             n   how many at once, spread in a fan}
// The looks are small drawings on the art grid, two frames each, black outlined. One that points somewhere is drawn going right and down-right,
// and turned by quarters for the other six ways, so its pixels stay whole. 1 its dark side, 2 its colour.
const SPIT_G={
  ball:{nm:'Ball',f:[[['.22.','2222','2221','.11.']],[['.22.','2222','1222','.11.']]]},
  glob:{nm:'Glob',f:[[['..222..','2.22222','.222221','2.22211','..111..'],['2......','..22...','.2222..','..22222','..22221','...2211','....11.']],[['.2.222.','..22222','2222221','..22211','.2.111.'],['.2.....','2.22...','.2222..','..22222','..22221','...2211','....11.']]]},
  shard:{nm:'Shard',f:[[['.2222..','2222222','.1111..'],['222...','2222..','222221','.12221','..1222','...112']],[['.2222..','1222222','.1111..'],['222...','2222..','122221','.12221','..1222','...112']]]},
  web:{nm:'Web',f:[[['2..2..2','.2.2.2.','..222..','2221222','..222..','.2.2.2.','2..2..2']],[['.2...2.','2.2.2.2','..222..','.22122.','..222..','2.2.2.2','.2...2.']]]},
  puff:{nm:'Cloud',f:[[['..222...','.222222.','22222222','22122222','.1222112','..11..1.']],[['...222..','.222222.','22222222','22222122','2112221.','.1..11..']]]}};
const SPIT_FX={hurt:{nm:'Damage',d:'takes life: the Damage slider'},freeze:{nm:'Freeze',d:'you stand frozen; pushing about breaks you out sooner'},slow:{nm:'Slow',d:'you walk at half pace'},web:{nm:'Web',d:'you are stuck in web until you struggle free'},tired:{nm:'Tire out',d:'fills the exhaustion bar'}};
const SPIT_T=[.5,4],SPIT_V=[3,12],SPIT_N=[1,5],SPIT={tired:12/* of the bar's 100, a hit */,pace:.5,again:1.5/* s after a freeze or a web before another can take hold, so a pack can't keep him in it */,fan:.24,life:2.5,at:8/* it reaches him this high, art px */};
const spitNew=()=>({g:'ball',c:'',fx:['hurt'],t:1.5,v:7,n:1});
function spitRead(o){const q=spitNew();if(!o||typeof o!=='object')return q;const n=(v,[a,b],f)=>v!=null&&isFinite(+v)?clamp(+v,a,b):f;if(Object.hasOwn(SPIT_G,o.g))q.g=o.g;if(PR_PAL.some(p=>p[0]===o.c))q.c=o.c;if(Array.isArray(o.fx))q.fx=Object.keys(SPIT_FX).filter(k=>o.fx.includes(k));q.t=n(o.t,SPIT_T,q.t);q.v=n(o.v,SPIT_V,q.v);q.n=Math.round(n(o.n,SPIT_N,q.n));return q}
/* where its mouth is, on its front (or its side, for one drawn from the side): {q across, -1 to 1 of the body's half width there, x that in art px, h up from its
   foot, R the half width, face 0 when it has none to find}. A stack of balls says where its face is. In a picture it is the lowest marking near the middle that
   is a fair part of the biggest one: a marking is black or a rare colour, well inside its outline. One with no marking spits from two thirds up */
function spitMouth(sp,d){if(sp.mouth)return sp.mouth;if(d.balls&&!sp.sheet&&d.balls.b[d.balls.face.i].s==='snake'){const i=d.balls.face.i,b=ballsBig(d.balls,protoScale(d)).b[i];return sp.mouth={q:0,x:0,h:sp.at[0][i][1]-b.d*.1,R:ballW(b),L:ballL(b)*1.2,i,face:1}}
  if(d.balls&&!sp.sheet){const F=d.balls.face,k=protoScale(d),[,y,r]=sp.at[0][F.i],w=F.w*k,dy=F.y*r-Math.max(1,Math.round(w*.22))-1,b=ballsBig(d.balls,k).b[F.i],s=Math.max(.2,ballHalf(b,-dy/r)),R=ballW(b)*s,x=clamp(F.x*ballW(b),-R,R);return sp.mouth={q:x/R,x,h:y+dy,R,L:ballL(b)*s/* half its depth there */,i:F.i,face:1}}
  const side=sp.front===2,G=sp.sheet?mshBody(sp.sheet[(side?2:0)*sp.sheetN]):sp.G[sp.front],{W:w,H:h,M}=G,cnt={};let tot=0;for(const m of M)if(m){tot++;cnt[m]=(cnt[m]||0)+1}
  const rare=m=>m==='K'||cnt[m]<tot*.16,seen=new Uint8Array(w*h),L=[];for(let k=0;k<w*h;k++){if(seen[k]||!M[k]||!rare(M[k]))continue;const Q=[k];let edge=0,n=0,sx=0,sy=0;seen[k]=1;
    while(Q.length){const o=Q.pop(),x=o%w,y=o/w|0;n++;sx+=x;sy+=y;for(const j of[x>0?o-1:-1,x<w-1?o+1:-1,y>0?o-w:-1,y<h-1?o+w:-1]){if(j<0||!M[j]){edge=1;continue}if(!seen[j]&&rare(M[j])){seen[j]=1;Q.push(j)}}}
    if(!edge)L.push({n,x:sx/n,y:sy/n})}
  const row=y=>{let a=-1,b=-1;for(let x=0;x<w;x++)if(M[x+y*w]){if(a<0)a=x;b=x}return[(a+b)/2,Math.max(1,(b-a)/2)]},big=Math.max(0,...L.map(q=>q.n)),ok=L.filter(q=>q.n>=big*.3&&(side||Math.abs(q.x-row(Math.round(q.y))[0])<w*.15)).sort((a,b)=>b.y-a.y)[0];
  let x,y;if(ok){x=ok.x;y=ok.y}else if(L.length){/* only eyes: just under them */x=L.reduce((s,q)=>s+q.x*q.n,0)/L.reduce((s,q)=>s+q.n,0);y=Math.min(h-1,L.reduce((s,q)=>s+q.y*q.n,0)/L.reduce((s,q)=>s+q.n,0)+h*.1)}else{y=h/3;x=row(Math.round(y))[0]+(side?row(Math.round(y))[1]:0)}
  const[c,R]=row(Math.round(y)),X0=side?x-(w-1)/2:x-c;return sp.mouth={q:clamp(X0/R,-1,1),x:X0,h:h-1-y,R,face:L.length?1:0}}
/* the same in the facing it is drawn in: [across the screen, up from the ground], art px */
function spitFrom(e,h=e.h){const sp=protoSprite(e.def);if(!sp)return[0,8];const m=spitMouth(sp,e.def),f=pmFacing(h),v=Math.abs(f),mir=f<0||(v===0||v===4)&&sp.side[v]&&(e.sx||1)<0,at=m.i!=null?sp.at[v][m.i][0]:0,x=sp.front===2?m.x:at+m.q*m.R*Math.cos(BALL_TURN[v])+Math.sqrt(1-m.q*m.q)*(m.L||m.R)*Math.sin(BALL_TURN[v]);return[mir?-x:x,m.h+(sp.sheet?0:sp.up)+Math.max(0,e.z||0)+snakeRear(e)]}
/* thrown: out of its mouth, wherever that is on the screen, and straight at him; it comes down to his chest by the time it gets there */
function spitThrow(e,a){e.sT=t+.3;const D=e.def,s=spitRead(D.spit),sp=protoSprite(D),R=sp&&Object.values(monRamp(sp.G[0].ramp,monSwap(D.col)))[0]||['','#3f263f','#7c3a5a'],c=s.c?['',pmDim(s.c),s.c]:pmLum(pmRgb(R[2]))<20?['','#362e72','#806bb8']/* a black monster's would not show */:['',pmShade(R[1],R[2]),R[2]];
  const o=s.n%2?0:Math.random()<.5?.5:-.5;/* an even spread leans to a side, so one of them always comes straight at him */
  const[mx,mz]=spitFrom(e,a),w=pmYaw();let x=e.x+Math.cos(w)*mx/16+Math.cos(a)*.15,y=e.y+Math.sin(w)*mx/16+Math.sin(a)*.15/* just in front of it, or behind it when it faces away */;if(isSolid(Math.floor(x),Math.floor(y))){x=e.x;y=e.y}
  const dx=P.x-x,dy=P.y-y,d=Math.hypot(dx,dy),a1=d>.3?Math.atan2(dy,dx):a,T=Math.max(.15,d/s.v);
  for(let i=0;i<s.n;i++){const b=a1+(i-(s.n-1)/2+o)*SPIT.fan;prShots.push({x,y,vx:Math.cos(b)*s.v,vy:Math.sin(b)*s.v,z0:mz,T,k:0,dmg:D.dmg,c,s})}}
/* how high it is now, art px */
const spitZ=s=>SPIT.at+(s.z0-SPIT.at)*Math.max(0,1-s.k/s.T);
function spitTick(dt){if(P.slowT>0)P.slowT=Math.max(0,P.slowT-dt);if(P.webbed>0)P.heldCd=SPIT.again;else if(P.heldCd>0)P.heldCd-=dt;if(!(P.webbed>0))P.ice=0;
  for(const s of prShots){s.k+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.k>SPIT.life||isSolid(Math.floor(s.x),Math.floor(s.y))){s.gone=1;burst(s.x,s.y,4,s.c[2],2);continue}if(Math.hypot(P.x-s.x,P.y-s.y)<.45&&P.hp>0){s.gone=1;spitHit(s)}}
  if(prShots.length)prShots=prShots.filter(s=>!s.gone)}
function spitHit(s){burst(s.x,s.y,6,s.c[2],3);if(state!=='play'||P.shield>0||introT>0||deathT>0)return;const fx=s.x-s.vx*.05,fy=s.y-s.vy*.05;const F=s.s.fx,T=s.s.t,has=k=>F.includes(k),say=(m,c)=>txt(P.x,P.y-1.1,m,c,20);
  if(has('hurt'))hurtPlayer(s.dmg,{x:fx,y:fy,beam:1});
  if((has('freeze')||has('web'))&&!(P.webbed>0)&&!(P.heldCd>0)&&!P.gheld&&!P.grabbed&&!P.fly){P.webbed=T;P.ice=has('freeze')?1:0;P.vx=P.vy=0;say(P.ice?'FROZEN!':'WEBBED!',P.ice?'#6cb4ff':'#efe6d8');sfx('stuck');burst(P.x,P.y,14,s.c[2],3)}
  if(has('slow')){if(!(P.slowT>0))say('SLOWED','#9582d1');P.slowT=Math.max(P.slowT||0,T)}
  if(has('tired')){tireAdd(SPIT.tired,1);if(P.tired>0&&!(P.slowT>0))say('tired',TIRE_COL)}}
/* its pixels for a way it is going (0-7, east round by south) */
function spitArt(g,f,d,c){const K=g+f+d+c[1]+c[2],C=spitArt.c||(spitArt.c=new Map());let q=C.get(K);if(q)return q;const V=SPIT_G[g].f[f],flat=V.length<2;let A=V[flat?0:d&1];if(!flat)for(let i=d>>1;i>0;i--)A=Array.from({length:A[0].length},(_,y)=>A.map((_,x)=>A[A.length-1-x][y]).join(''))/* a quarter turn */;
  const h=A.length,w=A[0].length,at=(x,y)=>x<0||y<0||x>=w||y>=h?'.':A[y][x];q=document.createElement('canvas');q.width=w+2;q.height=h+2;const G=q.getContext('2d');
  for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){const m=at(x,y);if(m==='.'&&at(x-1,y)==='.'&&at(x+1,y)==='.'&&at(x,y-1)==='.'&&at(x,y+1)==='.')continue;G.fillStyle=m==='.'?'#000000':c[+m];G.fillRect(x+1,y+1,1,1)}
  if(C.size>300)C.clear();C.set(K,q);return q}
function drawPrShot(s){if(NESA&&!drawPrShot.k){drawPrShot.k=1;try{nesKeep(()=>drawPrShot(s))}finally{drawPrShot.k=0}return}const u=Math.max(1,Math.round(TS/16)),x=Math.round(X(s.x)/u)*u,y=Math.round(Y(s.y)/u)*u-Math.round(spitZ(s))*u,V=Math.hypot(s.vx,s.vy),g=Math.atan2(s.vy,s.vx)-pmYaw(),d=((Math.round(Math.atan2(Math.sin(g)*V+(s.k<s.T?(s.z0-SPIT.at)/16/s.T:0),Math.cos(g)*V)/(Math.PI/4))%8)+8)%8,c=spitArt(s.s.g,Math.floor(s.k*8)&1,d,s.c);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,x-(c.width>>1)*u,y-(c.height>>1)*u,c.width*u,c.height*u);ctx.restore()}
