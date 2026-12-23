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
const SPIT_T=[.5,4],SPIT_V=[3,12],SPIT_N=[1,5],SPIT={tired:12/* of the bar's 100, a hit */,pace:.5,again:1.5/* s after a freeze or a web before another can take hold, so a pack can't keep him in it */,fan:.24,life:2.5};
const spitNew=()=>({g:'ball',c:'',fx:['hurt'],t:1.5,v:7,n:1});
function spitRead(o){const q=spitNew();if(!o||typeof o!=='object')return q;const n=(v,[a,b],f)=>v!=null&&isFinite(+v)?clamp(+v,a,b):f;if(Object.hasOwn(SPIT_G,o.g))q.g=o.g;if(PR_PAL.some(p=>p[0]===o.c))q.c=o.c;if(Array.isArray(o.fx))q.fx=Object.keys(SPIT_FX).filter(k=>o.fx.includes(k));q.t=n(o.t,SPIT_T,q.t);q.v=n(o.v,SPIT_V,q.v);q.n=Math.round(n(o.n,SPIT_N,q.n));return q}
/* thrown: from its edge toward him */
function spitThrow(e,a){const D=e.def,s=spitRead(D.spit),sp=protoSprite(D),R=sp&&Object.values(monRamp(sp.G[0].ramp,monSwap(D.col)))[0]||['','#3f263f','#7c3a5a'],c=s.c?['',pmDim(s.c),s.c]:pmLum(pmRgb(R[2]))<20?['','#362e72','#806bb8']/* a black monster's would not show */:['',pmShade(R[1],R[2]),R[2]];
  const o=s.n%2?0:Math.random()<.5?.5:-.5;/* an even spread leans to a side, so one of them always comes straight at him */
  for(let i=0;i<s.n;i++){const b=a+(i-(s.n-1)/2+o)*SPIT.fan;prShots.push({x:e.x+Math.cos(b)*e.r,y:e.y+Math.sin(b)*e.r,vx:Math.cos(b)*s.v,vy:Math.sin(b)*s.v,k:0,dmg:D.dmg,c,s})}}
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
function drawPrShot(s){if(NESA&&!drawPrShot.k){drawPrShot.k=1;try{nesKeep(()=>drawPrShot(s))}finally{drawPrShot.k=0}return}const u=Math.max(1,Math.round(TS/16)),x=Math.round(X(s.x)/u)*u,y=Math.round(Y(s.y)/u)*u-8*u,d=((Math.round((Math.atan2(s.vy,s.vx)-pmYaw())/(Math.PI/4))%8)+8)%8,c=spitArt(s.s.g,Math.floor(s.k*8)&1,d,s.c);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,x-(c.width>>1)*u,y-(c.height>>1)*u,c.width*u,c.height*u);ctx.restore()}
