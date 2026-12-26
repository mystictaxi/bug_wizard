// PROTOTYPE CREATURES: a creature made from a picture, to try a fight before anyone draws or codes it. A picture (any PNG or JPEG) is cut
// from its background, brought down to art pixels, sorted into a few flat palette colours in two tones, and outlined: the same {M,S} grid the
// sprite sheets give, so it is lit like every other creature (pmLit). One picture is enough: seen from the front it is turned for the other
// facings (protoTurn), seen from the side it is mirrored. It isn't animated: it bobs a pixel as it walks, shivers as it winds up.
// It moves by one of the ways in PRB, with its own life, damage and speed.
//   a definition (def): {id, name, view 'front'|'side', img:{S,SE,E,NE,N: data URLs}, flip:{S:1..}, cut (background, 0-1), tall (art px),
//                        beh (PRB), hp, dmg, sp (tiles a second), n (how many come at once), limbs: legs and arms put onto it (creatures/limbs.js),
//                        balls: a body of stacked balls in place of the picture (creatures/balls.js),
//                        spit: what a spitter throws (creatures/spit.js), snake: a long body behind it (creatures/snake.js),
//                        way 'walk'|'fly'|'both' how it gets about, whether it has wings or not, atk: its attacks (creatures/attacks.js),
//                        pack 'round' (a group surrounds him and takes turns: creatures/pack.js) | 'rush' (each comes straight at him),
//                        wan: what it does when left alone, if not what its kind does (creatures/wander.js),
//                        col: its colours worn as others (creatures/monster-edits.js)}
//   protoAll() the saved ones · protoSave(def), protoDel(id) · protoSpawn(def,x,y) puts one in the map · protoSprite(def) its five facings
// They are kept in this browser's map editor database ('meta', key 'protos'); a def is plain JSON, pictures and all, so a map can carry one.
piece('prototype',{kind:'creature',bug:'proto',ord:9,qord:9,label:'Prototype creature (made from a picture)',nostudio:'made from a picture in the monster arena, where it stands beside the player',drawnBy:'drawProto via protoQueue (creatures/proto.js)',
  queue:vis=>protoQueue(vis),
  foe:{list:()=>protos,live:e=>e.st!=='die',at:e=>{const p=[e.x,e.y-Math.min(.8,protoTall(e.def)/64)-(e.z||0)/16];return e.def.snake?snakeNear(e,...p):p},weak:e=>e.def.snake?snakeFace(e):null,body:e=>snakeBody(e),hurt:(e,d,bomb)=>hurtProto(e,d,bomb),r:e=>e.r,splash:[.4,-.2,.8,.5],update:dt=>protoUpdate(dt)}});
let protos=[],prShots=[];
const PR_ROWS=['S','SE','E','NE','N'],PR_VIEW={S:'front',SE:'front, turned',E:'side',NE:'back, turned',N:'back'};
/* the ways it can move, after the creatures that have them. z: how high it flies, art px */
const PRB={
  walk:{nm:'Walker',d:'comes straight at you, winds up, lunges'},
  charge:{nm:'Charger',d:'lines you up, then runs; hits a wall and it is stunned'},
  fly:{nm:'Darter',d:'hangs off you, darts about, dives in'},
  swarm:{nm:'Swarmer',d:'quick and weaving, bites as it touches you'},
  lurk:{nm:'Lurker',d:'lies still until you are close, then pounces'},
  shoot:{nm:'Spitter',d:'keeps its distance and spits: pick what, below'},
  hop:{nm:'Hopper',d:'crouches, then leaps on you'},
  still:{nm:'Stands still',d:'a target: turns to face you, never attacks'}};
/* how it gets about: on the ground, in the air, or by turns. One from before this was asked flies if it moves like a flyer */
const PR_WAY={walk:['On the ground','it stays on its feet'],fly:['Flies','it never comes down, but it swoops low to strike'],both:['Does both','it walks a while, takes off and darts about, then lands again']},PR_AIR={z:12/* art px up */,low:3/* as it strikes */,v:60,up:[5,8],down:[6,10]/* s in the air and on the ground, for one that does both */};
const protoWay=d=>PR_WAY[d.way]?d.way:d.beh==='fly'?'fly':'walk';
/* its height, eased; one that does both changes over between attacks */
function protoAir(e,dt){const w=protoWay(e.def);if(w!=='both')e.air=w==='fly'?1:0;else if((e.aT=(e.aT??rnd(3,6))-dt)<=0&&e.st==='go'){e.air=e.air?0:1;e.aT=rnd(...(e.air?PR_AIR.up:PR_AIR.down));e.tx=null;if(e.air)sfx('whoosh')}
  if(e.st==='air')return;const base=!e.air||e.st==='lurk'||e.st==='slam'?0:/^(rush|hold)$/.test(e.st)?PR_AIR.low:PR_AIR.z,to=e.st==='wind'&&e.at==='slam'?base+ATKS.up*Math.min(1,Math.ceil(e.k/e.T*3)/3):base,v=PR_AIR.v*(e.st==='slam'?5:e.at==='slam'?3:1)*dt;e.z=e.z<to?Math.min(to,e.z+v):Math.max(to,e.z-v)}
const protoNew=()=>({id:'p'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),name:'New monster',view:'front',img:{},flip:{},limbs:[],way:'walk',atk:[],pack:'round',cut:.35,tall:30,big:1,beh:'walk',hp:30,dmg:1,sp:2.2,n:1});
// ---- the saved ones
let PRL=null;
/* a failed read is not an empty list: it is tried again, so the next save can't write over what is kept */
function protoAll(){return PRL?Promise.resolve(PRL):edsGet('meta','protos').then(L=>PRL=protoNames(L||[])).catch(()=>edsGet('meta','protos').then(L=>PRL=protoNames(L||[])).catch(()=>{PRB_FAIL=1;return[]}))}
let PRB_FAIL=0;
/* no two by one name: the second of them is numbered */
function protoNames(L){const has=new Set(L.map(q=>q.name)),got=new Set();for(const q of L){if(got.has(q.name)){let i=2;while(has.has(q.name+' '+i))i++;q.name+=' '+i;has.add(q.name)}got.add(q.name)}return L}
function protoKeep(){if(PRB_FAIL||!PRL)return Promise.resolve(0);return edsPut('meta','protos',PRL).then(()=>1).catch(()=>0)}/* 0: the browser wouldn't keep it */
function protoSave(d){return protoAll().then(L=>{const i=L.findIndex(q=>q.id===d.id);if(i<0)L.push(d);else L[i]=d;if(typeof pclPut==='function')pclPut(d);return protoKeep()})}
function protoDel(id){return protoAll().then(()=>{PRL=PRL.filter(q=>q.id!==id);if(typeof pclDel==='function')pclDel(id);return protoKeep()})}
// ---- the picture: loaded no bigger than PR_MAX across, as pixels
const PR_MAX=256,PR_IM=new Map();/* data URL -> {w,h,D} or null while it loads */
function protoPix(u){if(PR_IM.has(u))return PR_IM.get(u);PR_IM.set(u,null);const im=new Image();
  im.onload=()=>{const c=protoFit(im),g=c.getContext('2d');PR_IM.set(u,{w:c.width,h:c.height,D:g.getImageData(0,0,c.width,c.height).data})};im.src=u;return null}
function protoFit(im){const k=Math.min(1,PR_MAX/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const g=c.getContext('2d');g.imageSmoothingEnabled=k<1;g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);return c}
/* a picked file -> a data URL no bigger than it needs to be; null if it isn't a picture the browser can read */
function protoFile(f){return edsUrl(f).then(u=>new Promise(res=>{const im=new Image();im.onload=()=>res(im.naturalWidth?protoFit(im).toDataURL('image/png'):null);im.onerror=()=>res(null);im.src=u}))}
/* what is creature and what is background: a see-through picture says so itself; else the background is flooded in from the edges, by its colour */
function protoCut(I,cut){const{w,h,D}=I,n=w*h,A=new Uint8Array(n);let clear=0;for(let k=0;k<n;k++){A[k]=D[k*4+3]>=128?1:0;clear+=1-A[k]}
  if(clear<n*.01&&cut>0){const T=20+cut*150,seen=new Uint8Array(n),q=[];let r=0,g=0,b=0,m=0;const edge=[];for(let x=0;x<w;x++)edge.push(x,x+(h-1)*w);for(let y=1;y<h-1;y++)edge.push(y*w,w-1+y*w);
    /* the background's colour: the middle one of the border's pixels, by brightness */const lum=k=>D[k*4]*.3+D[k*4+1]*.59+D[k*4+2]*.11,sd=edge.slice().sort((p,o)=>lum(p)-lum(o)),md=sd[sd.length>>1]*4;for(const k of edge)if(Math.hypot(D[k*4]-D[md],D[k*4+1]-D[md+1],D[k*4+2]-D[md+2])<T){r+=D[k*4];g+=D[k*4+1];b+=D[k*4+2];m++}r/=m||1;g/=m||1;b/=m||1;
    const off=k=>Math.hypot(D[k*4]-r,D[k*4+1]-g,D[k*4+2]-b);for(const k of edge)if(!seen[k]&&off(k)<T){seen[k]=1;q.push(k)}
    while(q.length){const k=q.pop(),x=k%w,y=(k/w)|0;for(const j of[x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1]){if(j<0||seen[j])continue;const o=off(j),s=Math.hypot(D[j*4]-D[k*4],D[j*4+1]-D[k*4+1],D[j*4+2]-D[k*4+2]);if(o<T||s<T*.12&&o<T*1.8)/* or shading off gently from it */{seen[j]=1;q.push(j)}}}
    let left=0;for(let k=0;k<n;k++)left+=1-seen[k];if(left>n*.02)for(let k=0;k<n;k++)if(seen[k])A[k]=0}
  /* loose crumbs go: only pieces a twenty-fifth the size of the biggest, or more, stay */
  const L=new Int32Array(n),sz=[0];let c=0;for(let k=0;k<n;k++){if(!A[k]||L[k])continue;L[k]=++c;let s=0;const q=[k];while(q.length){const i=q.pop(),x=i%w;s++;for(const j of[x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&A[j]&&!L[j]){L[j]=c;q.push(j)}}sz[c]=s}
  const big=Math.max(...sz);for(let k=0;k<n;k++)if(A[k]&&sz[L[k]]<big/25)A[k]=0;return A}
/* the colours it may wear: the game's own, nothing white */
const PR_PAL=['#4d3d80','#806bb8','#9582d1','#1c4124','#336b37','#559942','#80bd5e','#183165','#362e72','#3a5e83','#482559','#591a7b','#714cb5','#0a4239','#186d88','#3f263f','#5a1841','#7c533e','#d06a50','#193441','#c0607e','#7c3a5a','#b89a52','#761626','#be3030'].map(h=>[h,parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
function protoNear(r,g,b,not){let best=null,bd=1e9;for(const p of PR_PAL){if(p[0]===not)continue;const dl=(p[1]-r)*.3+(p[2]-g)*.59+(p[3]-b)*.11,d=(p[1]-r)**2+(p[2]-g)**2+(p[3]-b)**2+dl*dl*3;if(d<bd){bd=d;best=p}}return best}
const PR_MATS='abcdefg';
/* one picture -> its cells, before the outline: M material a cell ('' empty, 'K' black), S tone, ramp each material's four steps */
function protoCells(I,A,tall,flip){const{w,h,D}=I;let x0=w,y0=h,x1=-1,y1=-1;for(let k=0;k<w*h;k++)if(A[k]){const x=k%w,y=(k/w)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(x1<0)return null;
  const bw=x1-x0+1,bh=y1-y0+1,H=Math.max(4,Math.round(tall)-2/* the outline's two rows */),Wd=Math.max(3,Math.min(160,Math.round(H*bw/bh)));
  /* its few colours: k-means from the pixels furthest apart */
  const px=[],st=Math.max(1,Math.floor(bw*bh/5000));for(let y=y0,i=0;y<=y1;y++)for(let x=x0;x<=x1;x++,i++){const k=x+y*w;if(A[k]&&i%st===0)px.push([D[k*4],D[k*4+1],D[k*4+2]])}if(!px.length)return null;
  const dd=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2,C=[px[px.length>>1].slice()];while(C.length<PR_MATS.length){let b=null,bd=300;for(const p of px){let m=1e9;for(const c of C)m=Math.min(m,dd(p,c));if(m>bd){bd=m;b=p}}if(!b)break;C.push(b.slice())}
  const cl=(r,g,b)=>{let j=0,bd=1e9;for(let i=0;i<C.length;i++){const d=(C[i][0]-r)**2+(C[i][1]-g)**2+(C[i][2]-b)**2;if(d<bd){bd=d;j=i}}return j};
  let share=[];for(let it=0;it<8;it++){const s=C.map(()=>[0,0,0,0]);for(const p of px){const q=s[cl(p[0],p[1],p[2])];q[0]+=p[0];q[1]+=p[1];q[2]+=p[2];q[3]++}share=s.map(q=>q[3]/px.length);s.forEach((q,i)=>{if(q[3])C[i]=[q[0]/q[3],q[1]/q[3],q[2]/q[3]]})}
  const lum=c=>c[0]*.3+c[1]*.59+c[2]*.11,ramp={},mat=C.map((c,i)=>{if(lum(c)<24)return'K';const a=protoNear(c[0],c[1],c[2]),s=protoNear(a[1]*.55,a[2]*.55,a[3]*.55,a[0]),k=PR_MATS[i];ramp[k]=['#0a0a14',s[0],a[0],a[0]];return k});
  /* a cell takes the colour most of it is, the rarer colours counting for more, so an eye or a stripe isn't lost */
  const n=Wd*H,M=new Array(n).fill(''),S=new Uint8Array(n),wt=share.map(s=>Math.pow(Math.max(s,.01),-.4));
  for(let j=0;j<H;j++)for(let i=0;i<Wd;i++){const a0=x0+i*bw/Wd,a1=x0+(i+1)*bw/Wd,b0=y0+j*bh/H,b1=y0+(j+1)*bh/H,v=new Float32Array(C.length),L=new Float32Array(C.length),N0=new Float32Array(C.length);let on=0,all=0;
    for(let y=Math.floor(b0);y<Math.max(Math.floor(b0)+1,Math.ceil(b1-1e-6));y++)for(let x=Math.floor(a0);x<Math.max(Math.floor(a0)+1,Math.ceil(a1-1e-6));x++){if(x>x1||y>y1)continue;all++;const k=x+y*w;if(!A[k])continue;on++;const c=cl(D[k*4],D[k*4+1],D[k*4+2]);v[c]+=wt[c];N0[c]++;L[c]+=D[k*4]*.3+D[k*4+1]*.59+D[k*4+2]*.11}
    if(!on||on<all*.45)continue;let m=0;for(let c=1;c<C.length;c++)if(v[c]>v[m])m=c;const o=(flip?Wd-1-i:i)+j*Wd;M[o]=mat[m];S[o]=mat[m]==='K'?0:L[m]/N0[m]<lum(C[m])*.94?1:2}
  /* its underside in shadow: the last fifth of each column's run */
  for(let x=0;x<Wd;x++)for(let y=0;y<H;){if(!M[x+y*Wd]){y++;continue}let e=y;while(e<H&&M[x+e*Wd])e++;for(let q=e-Math.max(1,Math.round((e-y)*.2));q<e;q++)if(S[x+q*Wd]===2)S[x+q*Wd]=1;y=e}
  return{M,S,W:Wd,H,ramp}}
/* its back: the small things on its front (eyes, mouth, markings) painted over with what is round them */
function protoBack(G){const n=G.W*G.H,cnt={};let tot=0;for(const m of G.M)if(m){cnt[m]=(cnt[m]||0)+1;tot++}const main=Object.keys(cnt).filter(m=>m!=='K').sort((a,b)=>cnt[b]-cnt[a])[0];if(!main)return G;
  const M=G.M.slice(),S=G.S.slice(),keep=m=>m&&m!=='K'&&cnt[m]>=tot*.16,at=(x,y)=>x<0||y<0||x>=G.W||y>=G.H?'':G.M[x+y*G.W];
  for(let k=0;k<n;k++){if(!M[k]||keep(M[k]))continue;const x=k%G.W,y=(k/G.W)|0;if(M[k]==='K'&&(!at(x-1,y)||!at(x+1,y)||!at(x,y-1)||!at(x,y+1)))continue;/* its own outline stays */let f=null;for(let r=1;r<G.W&&!f;r++)for(const s of[-r,r])if(keep(at(x+s,y))){f=k+s;break}M[k]=f!=null?G.M[f]:main;S[k]=f!=null?G.S[f]:2}
  return{...G,M,S}}
/* seen from the front, turned toward the right by a (radians): each row wrapped round an upright drum and the drum turned, the back coming round */
function protoTurn(G,B,a){const M=new Array(G.W*G.H).fill(''),S=new Uint8Array(G.W*G.H);
  for(let y=0;y<G.H;y++){let l=-1,r=-1;for(let x=0;x<G.W;x++)if(G.M[x+y*G.W]){if(l<0)l=x;r=x}if(l<0)continue;const c=(l+r)/2,R=(r-l+1)/2;
    for(let x=l;x<=r;x++){const th=Math.asin(Math.max(-1,Math.min(1,(x-c)/R)))-a,q=Math.abs(th)<=Math.PI/2?G:B,s=Math.max(l,Math.min(r,Math.round(c+Math.sin(th)*R)))+y*G.W;M[x+y*G.W]=q.M[s];S[x+y*G.W]=q.S[s]}}
  return{...G,M,S}}
/* the black outline round it, unless the picture came with one */
function protoLine(G){const W0=G.W+2,H0=G.H+2,M=new Array(W0*H0).fill(''),S=new Uint8Array(W0*H0);let ed=0,bl=0;for(let y=0;y<G.H;y++)for(let x=0;x<G.W;x++){const m=G.M[x+y*G.W];if(!m)continue;const o=x+1+(y+1)*W0;M[o]=m;S[o]=G.S[x+y*G.W]}
  const R=M.slice();for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const o=x+y*W0,nb=[x>0?o-1:-1,x<W0-1?o+1:-1,y>0?o-W0:-1,y<H0-1?o+W0:-1];if(M[o]){if(nb.some(j=>j<0||!M[j])){ed++;if(M[o]==='K')bl++}}else if(nb.some(j=>j>=0&&M[j]))R[o]='K'}
  return{M:bl>ed*.6?M:R,S,W:W0,H:H0,ramp:G.ramp}}
/* a small picture drawn much bigger: its pixels doubled with their corners rounded, as often as it takes, so its edges aren't stairs */
const PR_BIG=new WeakMap();
function protoBigger(I,tall){for(let n=0;n<4&&I.h*1.5<tall;n++){let q=PR_BIG.get(I);if(!q){const{w,h}=I,P=new Uint32Array(I.D.buffer,I.D.byteOffset,w*h),O=new Uint32Array(w*h*4),at=(x,y)=>x<0||y<0||x>=w||y>=h?0:P[x+y*w];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=P[x+y*w],a=at(x,y-1),b=at(x+1,y),c=at(x-1,y),d=at(x,y+1),o=x*2+y*4*w;O[o]=c===a&&c!==d&&a!==b?a:p;O[o+1]=a===b&&a!==c&&b!==d?b:p;O[o+w*2]=d===c&&d!==b&&c!==a?c:p;O[o+w*2+1]=b===d&&b!==a&&d!==c?d:p}q={w:w*2,h:h*2,D:new Uint8ClampedArray(O.buffer)};PR_BIG.set(I,q)}I=q}return I}
/* the whole creature's size, body, face and limbs together: d.big times what it is made at, no taller than PR_HIGH art px */
const PR_HIGH=170,protoScale=d=>Math.min(d.big||1,Math.max(1,PR_HIGH/d.tall)),protoTall=d=>d.tall*protoScale(d);
/* the five facings (S, SE, E, NE, N) as grids, or null while a picture loads. side: one side view stands in for a facing it has no picture of */
const PR_G=new Map();
function protoSprite(d0){if(d0.balls)d0.tall=ballsTall(d0.balls);const k0=protoScale(d0),d=k0===1?d0:{...d0,k:k0,tall:d0.tall*k0,...(d0.balls?{balls:ballsBig(d0.balls,k0)}:{})},im=d.img||{},key=d.id+'|'+d.view+'|'+d.cut+'|'+d.tall+'|'+PR_ROWS.map(k=>im[k]?im[k].length+im[k].slice(-32)+(d.flip&&d.flip[k]?'f':''):'').join('|')+(d.limbs&&d.limbs.length?JSON.stringify(d.limbs):'')+(d.balls?JSON.stringify(d.balls):'')+(d.sheet?d.sheet.u.length+d.sheet.u.slice(-99,-20):'');let G=PR_G.get(d.id);if(G&&G.key===key)return G;const sh=d.sheet?mshGrids(d.sheet):[];if(!sh)return G||null;/* a painted sheet, still loading */
  if(d.balls){/* its body is a stack of balls (creatures/balls.js), whatever picture it has */const L=ballGrids(d.balls);G={key,G:L.map(protoLine),side:L.map(()=>false),c:new Map(),GO:d.balls.b.some(q=>q.s==='snake')?ballGrids(d.balls,0,1).map(protoLine):null/* with its jaws open */,hz:ballStack(d.balls)[d.balls.face.i],at:L.map(g=>g.at.map(([x,y,r,w])=>[x-g.W/2,g.H-y+.5,r,w]))/* each ball in each facing: across from the middle, up from its foot, half its height, half its width */};return protoDone(G,d,sh)}
  const own={};let any=0;for(const k of PR_ROWS){if(!im[k])continue;const I=protoPix(im[k]);if(!I)return G||null;const J=protoBigger(I,d.tall),c=protoCells(J,protoCut(J,d.cut),d.tall,d.flip&&d.flip[k]);if(c){own[k]=c;any=1}}if(!any){if(!sh.length)return null;G={key,G:PR_ROWS.map((_,v)=>mshBody(sh[v*(d.sheet.n||6)])),side:PR_ROWS.map(()=>false),c:new Map()};return protoDone(G,d,sh)}
  const F=own.S||(!own.E&&(own.SE||own.N||own.NE)),B=own.N||(F&&protoBack(F)),out=PR_ROWS.map((k,i)=>own[k]||(own.E&&(i===1||i===3)?own.E:F?i===4&&own.N||protoTurn(F,B,[0,.6,1.1,2.2,Math.PI][i]):null));
  G={key,G:out.map(g=>g&&protoLine(g)),side:out.map((g,i)=>!own[PR_ROWS[i]]&&!!own.E&&(g===own.E||!g)),c:new Map()};const E=own.E&&protoLine(own.E);for(let i=0;i<5;i++)if(!G.G[i])G.G[i]=E;
  return protoDone(G,d,sh)}
function protoDone(G,d,sh){const g0=G.G[2]||G.G[0];G.r=Math.max(.25,Math.min(d.k>1?2.4:1.6,Math.min(d.balls?(g0.W+G.G[0].W)/2:g0.W,g0.H*.85)/32));limbSetup(G,d);if(sh.length){G.sheet=sh;G.sheetN=d.sheet.n||6;G.foot=sh[0].H/8}PR_G.set(d.id,G);return G}
/* one facing lit: v 0-4, mir for the west three. A side view standing in for front or back keeps the way it last went (sx) */
/* pose: limbPose, for one with limbs */
const protoPosed=sp=>!!(sp.limbs.length||sp.sheet||sp.GO),protoGrid=(sp,v,pose)=>protoPosed(sp)?limbGrid(sp,v,...pose):sp.G[v];
function protoArt(sp,f,sx,L,pose=[0,'']){const v=Math.abs(f),mir=f<0||(v===0||v===4)&&sp.side[v]&&sx<0,k=v+'|'+mir+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm+(L.sw?'|'+L.sw.k:'')+(protoPosed(sp)?'|'+pose:'');let c=sp.c.get(k);if(c)return c;if(sp.c.size>200)sp.c.clear();const G=protoGrid(sp,v,pose);
  c=pmLit(G,monRamp(G.ramp,L.sw),L.base,mir?-L.rx:L.rx,L.ry,L.warm,{c:G.W/2,band:Math.max(4,sp.G[v].W*.15),off:Math.max(4,sp.G[v].W*.22)},null,null,mir);sp.c.set(k,c);return c}
/* where it is drawn: a snake moves on in steps, head and body together (creatures/snake.js), so its head never leaves its neck */
const protoAt=e=>e.def.snake&&e.sp?e.sp[0]:[e.x,e.y,e.z||0];
function drawProto(e){const sp=protoSprite(e.def),[ex,ey,ez]=protoAt(e);if(!sp)return;const rad=(Math.max(sp.G[2].W,sp.G[0].W)+sp.out)/32*TS+TS*.2;if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawProto(e),rad,Math.max(1.6,(protoTall(e.def)+sp.up+(e.z||0))/16*TS/rad+.2));if(!drawProto.k){drawProto.k=1;try{nesKeep(()=>drawProto(e))}finally{drawProto.k=0}return}
  if(e.st==='die'&&Math.floor(e.k*16)%2)return;/* dying: it blinks out */
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),f=pmFacing(e.h),sx=Math.cos(e.h-pmYaw())<-.05?-1:Math.cos(e.h-pmYaw())>.05?1:e.sx||1,sn=e.def.snake&&e.sp,c=sn?null:protoArt(sp,f,sx,pmLight(e),limbPose(e)),foot=sp.foot/* rows of it below the ground line */,sh=e.st==='wind'&&!sp.arm&&!sn?(Math.floor(e.k*24)%2?1:-1):0,bob=e.mv&&!sp.up&&!sp.sheet&&!(e.z>0)&&!e.def.snake?Math.floor((e.fr||0))%2:0,z=Math.round(ez)+bob+snakeRear(e);
  const px=gx0+Math.round((X(ex)-gx0)/u)*u+sh*u,fy=gy0+Math.round((Y(ey)+u*4-gy0)/u)*u;ctx.save();ctx.imageSmoothingEnabled=false;/* no shadow on the ground under it */if(sn){const[c,ox,oy]=snakeHeadArt(e,sp,f,sx,pmLight(e),limbPose(e),z);ctx.drawImage(c,px-ox*u,fy-oy*u,c.width*u,c.height*u)}else ctx.drawImage(c,px-(c.width>>1)*u,fy-(c.height-1-foot+z)*u,c.width*u,c.height*u);ctx.restore();
  if(e.hp<e.max&&e.st!=='die')(draw.fbars||(draw.fbars=[])).push([px,fy-(sp.G[0].H+sp.up+3+z)*u,Math.max(0,e.hp/e.max)])}
function protoQueue(vis){for(const e of protos)if(vis(e.x,e.y)&&SEEN(e.x,e.y,e)){const sp=protoSprite(e.def);if(!sp)continue;if(e.def.snake)snakeQueue(e,sp);const w=Math.max(...sp.G.map(g=>g.W))+sp.out*2+(sp.bow&&/^(rush|air|hold)$/.test(e.st)?sp.G[2].H*2*Math.sin(sp.bow.a):0);const[ex,ey,ez]=protoAt(e);draw.dq.push([e.def.snake&&e.cP?snakeRow(e,ex,ey,ez+4,1):depthRow(ex,ey)+(ez>0?.5:0),()=>drawProto(e),ex,ey,[w/32+.3,(sp.G[0].H+sp.up+(sp.arm||limbHas(e.def,'wings')?sp.out:0)+(e.z||0)+snakeRear(e))/16+.8,.8]])}
  for(const s of prShots)if(vis(s.x,s.y))draw.dq.push([depthRow(s.x,s.y),()=>drawPrShot(s),s.x,s.y,[.5,Math.max(1.2,spitZ(s)/16+.7),.4]])}
// ---- in the map
function protoSpawn(d,x,y){const sp=protoSprite(d),e={kind:'proto',def:d,x,y,h:Math.atan2(P.y-y,P.x-x),st:'go',k:0,hp:d.hp,max:d.hp,flash:0,cd:rnd(.6,1.4),r:sp?sp.r:.5,z:0,air:protoWay(d)==='fly'?1:0,fr:0,sx:1,tm:0,sd:Math.random()<.5?1:-1,ph:rnd(0,6.28)};if(d.beh==='lurk')e.st='lurk';else if(e.air)e.z=PR_AIR.z;protos.push(e);return e}
function hurtProto(e,d,bomb){if(e.st==='die')return;if(bomb&&e.st==='hold'){grabLetGo(e);e.st='rec';e.k=0;e.cd=1.6}e.hp-=d;e.flash=.1;if(e.hp>0&&!(t-e.huT<1))protoSay(e,'hurt');e.huT=t/* once as an attack starts: held flame doesn't set it off over and over */;if(e.st==='lurk'){e.st='go';e.k=0;e.cd=.3}
  if(e.hp<=0){if(e.st==='hold')grabLetGo(e);e.st='die';e.k=0;bigKills++;manaKillDrop(e.x,e.y);protoSay(e,'die',e.r>.55?'agony':'squeal');const sp=protoSprite(e.def),R=sp&&Object.values(sp.G[0].ramp)[0];splatter(e.x,e.y,Math.min(2,e.r*2),null);burst(e.x,e.y,Math.round(8+e.r*16),R?R[2]:'#7c3a5a',4)}}
/* a step along (vx, vy) tiles a second; true if a wall stopped it */
function protoStep(e,vx,vy,dt){const x=e.x+vx*dt,y=e.y+vy*dt;e.x=x;e.y=y;pushSolid(e,Math.min(e.r,.9));pushWater(e,Math.min(e.r,.9));e.x=clamp(e.x,1,W-1);e.y=clamp(e.y,1,H-1);e.mv=1;{const sp=protoSprite(e.def);e.fr+=Math.hypot(vx,vy)*dt*3*(sp&&sp.beat||1)};if(Math.abs(vx)>.2)e.sx=Math.sign(vx);return Math.hypot(e.x-x,e.y-y)>Math.hypot(vx,vy)*dt*.6}
/* the room its limbs take beside its body, tiles */
function protoReach(e){const sp=protoSprite(e.def);return sp?sp.out/64:0}
/* it reaches you: the blow, once an attack; true if it landed or was stopped on the shield ('guard'). With arms it takes hold instead ('held') */
function protoHit(e,reach=.35){const sp=protoSprite(e.def),own=e.at?e.at==='grab'&&!snakeTaken(e)/* another snake has him: only its bite lands */:0/* one with attacks of its own only takes hold when that is the one */,arm=e.at?own?Math.max(6,sp?sp.arm:0):0:sp?sp.arm:0;if(e.hit||Math.hypot(P.x-e.x,P.y-e.y)>Math.max(e.r+reach,arm/16+.3,sp&&arm?sp.hand/16:0/* a tall one bows down over him (limbBow) */,e.r*.8+PTOUCH/* as near as the crowd spacing lets it come */)||P.hp<=0)return 0;
  if(arm&&e.st!=='go'){const g=grabTry(e);if(g===1){e.hit=1;return'held'}if(g){e.hit=1;return g}return 0}e.hit=1;return hurtPlayer(e.def.dmg,e)?'guard':1}
/* one that hunts as part of a group: the ones that come up to him (a flyer and a spitter keep their own distance) */
function protoPacks(e){const ok=(e.def.pack||'round')==='round'&&!(e.terr&&!e.on)&&!e.pin&&!e.studio&&e.st!=='die'&&e.st!=='lurk'&&!/^(fly|shoot|still)$/.test(e.def.beh)&&!(e.air&&protoWay(e.def)==='both')&&Math.hypot(P.x-e.x,P.y-e.y)<PACK.SEE;if(!ok){e.pk=null;e.tok=0}return ok}
/* one with ground of its own (put down by a spawner): e.on while it hunts, from when it sees him on its ground until he is well off it. A harmless one never does */
function protoAwake(e,d,see){const T=e.terr;if(!T)return!SANC.hid;if(e.harmless||terrLost(e))e.on=0;else if(!e.on&&see&&(Math.hypot(P.x-T.x,P.y-T.y)<T.r&&d<PACK.SEE||e.flash>0))e.on=1;return!!e.on}
/* until then it wanders its ground in its own way (wander.js) */
function protoPotter(e,dt,walk,V){const v=wanStep(e,wanOf(e),dt,'pa');if(v)walk(Math.cos(e.pa),Math.sin(e.pa),Math.min(12,V*v))}
function protoUpdate(dt0){
  spitTick(dt0);if(!protos.length)return;
  packTick(protos.filter(protoPacks),dt0);
  for(const e of protos){if(e.studio)continue;e.flash-=dt0;const dt=crT(e,dt0);e.k+=dt;e.mv=0;if(e.pin)continue;if(e.st==='die'){if(e.k>.6)e.gone=1;continue}const D=e.def,K=D.atk&&D.atk.length?1:0,beh=PRB[D.beh]?D.beh:'walk',B=/^(shoot|still|lurk)$/.test(beh)?beh:e.air&&protoWay(D)==='both'?'fly':!e.air&&beh==='fly'?'walk':beh;protoAir(e,dt);{const sp=protoSprite(D);if(sp)e.r=sp.r}
    const fi=fidx(e.x,e.y);if(fi>=0&&fire[fi]>0&&!(e.z>6))hurtProto(e,3*dt);if(e.st==='die')continue;
    const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||.01,toP=Math.atan2(dy,dx),live=state==='play'&&P.hp>0,see=sightClr(e.x,e.y,P.x,P.y),V=D.sp,to=s=>{e.st=s;e.k=0;e.hit=0},lunge=(v,a)=>{e.ux=Math.cos(a)*v;e.uy=Math.sin(a)*v},
      [px,py]=see?[dx/d,dy/d]:steerH(e.x,e.y,P.x,P.y),walk=(ax,ay,v)=>{const l=Math.hypot(ax,ay);if(l<.01)return 0;const w=protoStep(e,ax/l*v,ay/l*v,dt);e.h=Math.atan2(ay,ax);return w};
    e.cd-=dt;
    if(e.st==='hold'){/* it has you: it clings on at its arms' reach, never into a wall */if(!grabHolds(e)){to('rec');e.cd=2;continue}if(snakeWraps(e)){snakeCoil(e,dt);continue}e.h=toP;const sp=protoSprite(e.def),q=d+clamp(Math.max(.45,e.r+.15,sp?sp.hand/16:0)-d,-8*dt,8*dt),hx=P.x-dx/d*q,hy=P.y-dy/d*q;if(ghoulFree(hx,hy)){e.x=hx;e.y=hy}continue}
    if(!live)continue;
    const awake=protoAwake(e,d,see);
    if(B==='still'&&(!K||e.st==='go'&&(e.cd>0||!see||!awake))){e.h=toP;continue}
    if(e.st==='rec'||e.st==='stun'){if(e.k>(e.st==='stun'?1.2:.55)){to('go');e.at=null}}
    else if(e.st==='whip'||e.st==='slam')atkTick(e,dt,to);
    else if(e.st==='lurk'){if(d<3.4&&see&&awake){protoSay(e,'strike','skit');lunge(Math.max(8,V*2.5),toP);e.h=toP;to('rush');e.T=.4}}
    else if(e.st==='wind'){/* the tell: it stops dead, shivering, facing you */const cg=snakeGathers(e);if(cg)snakeGather(e,dt,toP);else e.h=toP;if(e.k>=e.T){if(e.at)atkGo(e,cg?e.h:toP,d,V,to,lunge);else if(B==='shoot'){spitThrow(e,toP);protoSay(e,'spit','whoosh');e.cd=rnd(1.4,2.2);to('rec')}
        else if(B==='hop'){const l=Math.min(d,1.5+V);e.hx=[e.x,e.y,e.x+Math.cos(toP)*l,e.y+Math.sin(toP)*l];to('air');protoSay(e,'strike','skit')}
        else{lunge(B==='charge'?Math.max(6,V*3):B==='fly'?Math.max(9,V*3.2):Math.max(5,V*2.6),toP);e.T=B==='charge'?1.5:B==='fly'?.5:.26;to('rush');protoSay(e,'strike',B==='charge'?'rumble':'whoosh')}}}
    else if(e.st==='rush'){/* the lunge, the charge, the dive: straight, along the line it took */const w=protoStep(e,e.ux,e.uy,dt),h=protoHit(e);
      if(h==='held'){to('hold');protoSay(e,'bite')}else if(h){if(h!=='guard')protoSay(e,'bite');e.cd=rnd(1,1.8);to(h==='guard'?'stun':'rec')}else if(w){if(e.at?e.at==='charge':B==='charge'){shake=Math.max(shake,.3);sfx('thud');e.cd=1;to('stun')}else to('rec')}else if(e.k>e.T){e.cd=rnd(.8,1.6);to('rec')}if(B==='fly'&&e.st==='rec')e.tx=null}
    else if(e.st==='air'){const u=Math.min(1,e.k/.45),q=e.hx,ox=e.x,oy=e.y;protoStep(e,(q[0]+(q[2]-q[0])*u-ox)/Math.max(dt,1e-3),(q[1]+(q[3]-q[1])*u-oy)/Math.max(dt,1e-3),dt);{const z0=e.air?PR_AIR.z*(1-u):0;e.z=u<1?z0+4*18*u*(1-u):0}if(u>.7&&protoHit(e)==='held'){e.z=0;to('hold');continue}if(u>=1){e.z=0;e.cd=rnd(.35,.9);to('go')}}
    else if(!awake)protoPotter(e,dt,walk,V);
    else if(e.pk&&!e.tok&&see){/* in a pack, waiting its turn: round to its place, watching him */packMove(e,dt,(vx,vy)=>protoStep(e,vx,vy,dt));e.h=toP}
    else if(K&&e.cd<=0&&see&&d<PACK.SEE)atkSeek(e,dt,d,toP,walk,V,px,py,B==='still');
    else if(B==='swarm'){const wv=Math.sin(t*4+e.ph)*.8+(d<2.5?e.sd*.7:0);if(d>e.r*.8+PBODY)walk(px-py*wv,py+px*wv,V);e.h=d<1.5?toP:e.h;const h=e.cd<=0&&!K&&protoHit(e,.4);if(h)e.cd=.9;e.hit=0;if(h==='held')to('hold')}
    else if(B==='fly'){/* a dart, a hang, another dart */if(e.tx==null||(e.tm-=dt)<=0){const a=toP+Math.PI+rnd(-1.1,1.1),r=rnd(2.4,3.6)+e.r;e.tx=P.x+Math.cos(a)*r;e.ty=P.y+Math.sin(a)*r;e.tm=rnd(.5,1.1)}const ax=e.tx-e.x,ay=e.ty-e.y,l=Math.hypot(ax,ay);if(l>.1)protoStep(e,ax/l*Math.min(V*2,l/dt),ay/l*Math.min(V*2,l/dt),dt);e.h=toP;if(e.cd<=0&&d<4.6+e.r&&see&&!K){e.T=.38;to('wind')}}
    else if(B==='shoot'){const w=d<4?-1:d>6.5?1:0;walk(w?px*w-py*.3*e.sd:-py*e.sd,w?py*w+px*.3*e.sd:px*e.sd,V);if(Math.random()<dt*.4)e.sd*=-1;e.h=toP;if(e.cd<=0&&d<9&&see){e.T=.5;to('wind')}}
    else if(B==='hop'){e.h=toP;if(K){if(!see)walk(px,py,V)}else if(e.cd<=0){e.T=.25;to('wind')}}
    else if(B==='charge'){if(d>3.5||!see)walk(px,py,V*.7);else walk(-py*e.sd,px*e.sd,V*.6);e.h=toP;if(e.cd<=0&&d<8&&see){e.T=.65;to('wind');sfx('hgroan')}}
    else{/* walker; a lurker once it is up */if(d>e.r+.5)walk(px,py,V);if(e.cd<=0&&d<e.r+1.4&&see){e.T=.36;to('wind')}else if(B==='lurk'&&d>9)to('lurk')}
    /* never inside you, nor inside one another */if(e.st!=='rush'&&e.st!=='air'){const m=e.r+.2;if(d<m){e.x-=dx/d*(m-d);e.y-=dy/d*(m-d);pushSolid(e,Math.min(e.r,.9))}}
    for(const o of protos)if(o!==e&&o.st!=='die'&&!(o.z>0)===!(e.z>0)){const ax=e.x-o.x,ay=e.y-o.y,l=Math.hypot(ax,ay),m=(e.r+o.r)*.95+Math.min(.35,protoReach(e)+protoReach(o));if(l<m&&l>0){e.x+=ax/l*(m-l)*.5;e.y+=ay/l*(m-l)*.5;pushSolid(e,Math.min(e.r,.9))}}}
  for(const e of protos)if(e.def.snake&&!e.gone){snakeTick(e,crT(e,dt0));if(state==='play'&&P.hp>0)snakeVoice(e,dt0,(!e.terr||e.on)&&!e.harmless)}
  protos=protos.filter(e=>!e.gone)}
