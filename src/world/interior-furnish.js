// FURNISH (the editor's button on a room, src/editor/ed-interior.js): fills a room by what it is for. It lays things out as people would have used
// them: the fire in the middle of the north wall, seats round the table and by the fire, beds in rows, stores in the corners; things stand out in the
// room, a tile off the walls. Ways through are kept: nothing goes in front of a door, the stairs or a fire, and no floor is ever closed off.
// inFurnish(doc, room index, seed) returns the things to add (each fill:1); what was put there by hand stays and is worked round.
const IN_USE=[['','Nothing yet'],['living','Living room'],['bedroom','Bedroom'],['dorm','Dormitory'],['kitchen','Kitchen'],['dining','Dining room'],['hall','Great hall'],['study','Study, library'],['store','Storeroom'],['guard','Guard room'],['chapel','Chapel'],['crypt','Crypt']];
const IN_FIRES=[['some','Some lit'],['all','All lit'],['none','All cold']];
function inFurnish(doc,ri,seed){const I=doc.paint.inn,w=doc.W,h=doc.H,r=I.rooms[ri],v=ri+1,M=pmUnrle(doc.paint.L&&doc.paint.L.rm||'',w*h),rn=seedRng(seed||1),ri2=n=>Math.floor(rn()*n),ev=n=>n-n%2/* tables, beds and bookcases are an even number of tiles across */,out=[],
    IN=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&M[x+y*w]===v,occ=new Uint8Array(w*h)/* 1 something stands there, 2 keep clear, 3 a rug (nothing stands on one, but it is walked on) */,wal=new Uint8Array(w*h),lit=()=>r.fires==='none'?0:r.fires==='all'?1:rn()<.45?1:0;
  const set=(A,x,y,a,b,c)=>{for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)if(i>=0&&j>=0&&i<w&&j<h)A[i+j*w]=Math.max(A[i+j*w],c)};
  for(const d of I.doors||[]){const n=d.w||2;if(d.hz){set(occ,d.x-1,d.y-3,n+2,7,2);set(wal,d.x-2,d.y,n+4,1,1)}else set(occ,d.x-3,d.y-1,7,n+2,2)}
  for(const S of I.stairs||[])for(const e of[S.a,S.b]){set(occ,e[0]-1,e[1],(S.w||2)+2,4,2);set(wal,e[0]-1,e[1],(S.w||2)+2,1,1)}
  set(occ,Math.floor(doc.start[0])-1,Math.floor(doc.start[1])-1,3,3,2);
  for(const q of I.things){const D=INK[q.k];if(!D)continue;if(D.wall){set(wal,q.x-1,q.y,D.w+2,1,1);if(/hearth/.test(q.k))set(occ,q.x,q.y+1,D.w,2,2)}else if(!D.flat||q.k==='rug')set(occ,q.x,q.y,inW(q),inHt(q),D.flat?3:1)}
  for(const q of I.cols||[])set(occ,q.x,q.y,q.s||1,q.s||1,1);
  const R=inRects(M,v,w,h);if(!R.length)return out;const[x0,y0,rw,rh]=R[0],x1=x0+rw,y1=y0+rh,cx=x0+rw/2,area=R.reduce((a,q)=>a+q[2]*q[3],0),tiles=[];for(const[a,b,c,d]of R)for(let j=b;j<b+d;j++)for(let i=a;i<a+c;i++)tiles.push(i+j*w);
  /* is every open tile still reached from every other */
  const whole=()=>{let s=-1,n=0;for(const k of tiles)if(occ[k]!==1){n++;if(s<0)s=k}if(s<0)return false;const seen=new Set([s]),Q=[s];while(Q.length){const k=Q.pop();for(const o of[1,-1,w,-w]){const q=k+o;if(M[q]===v&&occ[q]!==1&&!seen.has(q)){seen.add(q);Q.push(q)}}}return seen.size===n};
  const put=(k,x,y,o)=>{const D=INK[k],q=Object.assign({k,x:Math.round(x),y:Math.round(y),fill:1},o);if(D.lit&&q.lit==null)q.lit=lit();const a=inW(q),b=inHt(q);
    if(D.wall){for(let i=q.x;i<q.x+a;i++)if(IN(i,q.y)||M[i+q.y*w]||wal[i+q.y*w]||!IN(i,q.y+1))return null;if(/hearth/.test(k)){for(let i=q.x;i<q.x+a;i++)if(occ[i+(q.y+1)*w]===1)return null;set(occ,q.x,q.y+1,a,2,2)}set(wal,q.x-1,q.y,a+2,1,1);out.push(q);return q}
    for(let j=q.y;j<q.y+b;j++)for(let i=q.x;i<q.x+a;i++)if(!IN(i,j)||(D.flat?occ[i+j*w]&1:occ[i+j*w]))return null;
    if(D.flat){if(out.some(p=>INK[p.k].flat&&p.x<q.x+a&&q.x<p.x+inW(p)&&p.y<q.y+b&&q.y<p.y+inHt(p)))return null;if(k==='rug')set(occ,q.x,q.y,a,b,3);out.push(q);return q}
    const sv=occ.slice();set(occ,q.x,q.y,a,b,1);if(!whole()){occ.set(sv);return null}out.push(q);return q};
  /* the north wall's clear stretches, longest first: [x, y of the wall, length] */
  const north=()=>{const L=[];for(const[a,b,c]of R){let s=-1;for(let i=a;i<=a+c;i++){const ok=i<a+c&&!M[i+(b-1)*w]&&!wal[i+(b-1)*w]&&occ[i+b*w]!==1;if(ok&&s<0)s=i;if(!ok&&s>=0){L.push([s,b-1,i-s]);s=-1}}}return L.sort((p,q)=>q[2]-p[2])};
  const fire=big=>{const L=north()[0];if(!L)return null;const k=big&&L[2]>=8?'greathearth':'hearth',n=INK[k].w;if(L[2]<n+1)return null;return put(k,L[0]+Math.floor((L[2]-n)/2),L[1])};
  /* n of a thing evenly along a north wall, a tile out (or on it: d 0) */
  const along=(k,n,d,o)=>{const L=north()[0];if(!L)return 0;const a=inW({k,...o}),m=Math.min(n,Math.floor((L[2]-1)/(a+1)));let c=0;for(let i=0;i<m;i++){const g=(L[2]-m*a)/(m+1);if(put(k,L[0]+g+i*(a+g),L[1]+1+d,o))c++}return c};
  const torches=n=>{const L=north();for(const q of L.slice(0,2)){const m=Math.min(n,Math.floor(q[2]/5));for(let i=0;i<m;i++){const a=Math.round(q[2]*(Math.min(i,m-1-i)+.5)/m-.5);put('sconce',q[0]+(i<=m-1-i?a:q[2]-1-a),q[1])}/* the same distance in from either end */}};
  const chairs=(q,sides)=>{const a=inW(q),b=inHt(q),c=(x,y,d)=>{if(rn()<.82)put('chair',x,y,{d:rn()<.1?(rn()<.5?5:7):d})};if(sides!=='ew')for(let i=0;i<a;i++){c(q.x+i,q.y-1,2);c(q.x+i,q.y+b,0)}if(sides!=='ns')for(let j=0;j<b;j++){c(q.x-1,q.y+j,1);c(q.x+a,q.y+j,3)}};
  /* a thing near a spot: the nearest place it fits */
  const near=(k,x,y,o,far)=>{const a=inW({k,...o}),b=inHt({k,...o});for(let d=0;d<=(far||4);d++)for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++){if(Math.max(Math.abs(i),Math.abs(j))!==d)continue;const q=put(k,Math.round(x-a/2)+i,Math.round(y-b/2)+j,o);if(q)return q}return null};
  /* stores heaped in a corner: each as near it as it fits */
  const CN=()=>[[x0+1,y0+1],[x1-2,y0+1],[x0+1,y1-2],[x1-2,y1-2]].sort(()=>rn()-.5),heapUp=(L,c)=>{for(const k of L)near(k,c[0]+.5,c[1]+.5,k==='crate'&&rn()<.3?{w:2,h:2}:{},3)};
  const some=(L,n)=>Array.from({length:n},()=>L[ri2(L.length)]),C=CN(),big=area/60/* rooms' worth of a small room */;
  /* one pattern to a room: the map's own when it has any */
  const own=(doc.paint.assets&&doc.paint.assets.rugs||[]).map(q=>q.id),PL=own.length?own:Object.keys(RUG_BI),pat=PL[ri2(PL.length)];
  const U={
    living(){const F=fire();if(F){const fx=F.x+1,fy=F.y+4;put('rug',fx-2,fy-1,{pat});put('chair',fx-3,fy,{d:1});put('chair',fx+2,fy,{d:3})}const T=near('table',cx+rw*.22,y0+rh*.6,{w:2,h:2},3);if(T)chairs(T,'ew');near('stack',x0+3.5,y1-2.5,{w:Math.min(4,Math.max(2,ev(rw>>2)))});near('candles',C[0][0]+.5,C[0][1]+.5);if(big>1.5){const T2=near('table',x0+rw*.3,y0+rh*.62);if(T2)chairs(T2,'ns')}heapUp(some(['crate','barrel'],1+ri2(2)),C[1])},
    bedroom(){const n=big>2.6?2:1;for(let i=0;i<n;i++){const L=north()[0];if(!L)break;const bx=L[0]+Math.floor(L[2]*(n>1?.3:.5))-1,B=put('bed',bx,L[1]+2,{w:2,h:3})||near('bed',cx,y0+2.5);if(B){put('nightstand',B.x+inW(B),B.y);if(rn()<.5)put('nightstand',B.x-1,B.y);put('rug',B.x+inW(B)/2-2,B.y+inHt(B)+1,{pat})}}if(rw>=9){const F=fire();if(F)put('chair',F.x+2,F.y+4,{d:0})}const D=near('desk',C[0][0]+.5,C[0][1]+.5);if(D)put('chair',D.x,D.y+1,{d:0});near('chest',C[1][0]+.5,C[1][1]+.5);if(big>1.6)near('stack',C[2][0]+.5,C[2][1]+.5,{w:2})},
    dorm(){const st=4;for(let y=y0+1;y+2<y1;y+=5)for(let x=x0+1;x+2<x1;x+=st)if(put('bed',x,y)&&rn()<.6)put('nightstand',x+2,y);near('chest',C[0][0]+.5,C[0][1]+.5);torches(1)},
    kitchen(){const F=fire(area>90);if(F){const n=INK[F.k].w;put('cauldron',F.x-1-(n>2?1:0),F.y+2);put('oven',F.x+n+1,F.y+2)||near('oven',C[0][0]+.5,C[0][1]+.5)}const T=near('table',cx,y0+rh*.6,{w:Math.max(2,ev(Math.min(7,Math.floor(rw*.35)))),top:3});if(T&&rn()<.6)chairs(T,'ns');near('block',cx+rw*.3,y0+rh*.45);const s=C[1];heapUp(['sack','sack','sack'].slice(0,2+ri2(2)),C[0]);heapUp(some(['barrel','barrel','crate'],2+ri2(3)),s);if(big>1.4)heapUp(['crate','barrel'],C[2])},
    dining(){const F=fire(area>120),L=rh>rw?1:0,T=near('table',cx,y0+rh/2+1,L?{w:2,h:Math.max(2,ev(Math.min(9,rh-6)))}:{w:Math.max(4,ev(Math.min(10,rw-6))),h:2});if(T)chairs(T);near('candles',C[1][0]+.5,C[1][1]+.5);near('barrel',C[2][0]+.5,C[2][1]+.5);if(!F)torches(2)},
    hall(){fire(1);const n=rw>=16?2:1,H=Math.max(4,Math.min(10,rh-6));if(rh>=9&&rw>=10)put('rug',cx-3,y0+3,{w:6,h:rh-4,pat});for(let i=0;i<n;i++){const T=near('table',n>1?x0+rw*(i?.8:.2):x0+rw*.22,y0+rh/2+1,{w:2,h:H},3);if(T)chairs(T,'ew')}torches(3);near('candles',C[0][0]+.5,C[0][1]+.5)},
    study(){const L=north()[0];if(L){const n=Math.max(2,ev(Math.min(8,L[2]-3)));put('bookcase',L[0]+(rn()<.5?1:L[2]-n-1),L[1]+1,{w:n})}const D=near('desk',cx+rw*.2,y0+rh*.45);if(D)put('chair',D.x+ri2(2),D.y+1,{d:0});if(D)near('candles',D.x+3.5,D.y+.5,{lit:lit()});for(let i=0,y=y0+4;y<y1-2&&i<Math.ceil(big);y+=3,i++)put('stack',x0+2,y,{w:Math.max(2,ev(Math.min(6,Math.floor(rw*.35))))});near('rug',cx+rw*.2,y0+rh*.7,{pat});if(rw>=10)fire()},
    store(){along('crate',2,1,{w:Math.max(2,ev(Math.min(6,Math.floor(rw*.35))))});for(let i=0;i<Math.max(1,Math.round(big));i++)near('heap',x0+2+rn()*(rw-4),y0+4+rn()*(rh-5),{},3);for(const c of C.slice(0,2+ri2(2)))heapUp(some(['barrel','barrel','crate','crate','sack'],2+ri2(3)),c)},
    guard(){if(!along('rack',1,1,{w:Math.max(2,Math.min(6,rw-6))}))near('rack',cx,y0+2);const T=near('table',cx-rw*.12,y0+rh*.6,{w:Math.max(2,ev(Math.min(6,rw>>2)))});if(T)chairs(T,'ns');near('bed',C[0][0]+.5,C[0][1]+1);near('bed',C[1][0]+.5,C[1][1]+1);heapUp(some(['barrel','crate'],1+ri2(3)),C[2]);fire();torches(2)},
    chapel(){const bg=rw>=13&&rh>=11,A=bg?put('highaltar',cx-3.5,y0+3):null;if(A){const a=inW(A);put('candles',A.x-2,A.y+1);put('candles',A.x+a+1,A.y+1)}const m=x0+Math.floor(rw/2),pw=Math.max(2,Math.min(5,Math.floor((rw-5)/2)));for(let y=y0+(bg?8:5);y<y1-1;y+=2){put('pew',m-1-pw,y,{w:pw,d:0});put('pew',m+2-(rw%2?0:1),y,{w:pw,d:0})}if(big>3)near('bier',C[0][0]+1,C[0][1]+1);torches(2)},
    crypt(){for(let y=y0+2;y+2<y1-1;y+=5)for(let x=x0+2;x+2<x1-1;x+=5)if(rn()<.8)put('bier',x,y);if(big>1.5)near('monk',cx,y0+2);near('bones',C[0][0]+.5,C[0][1]+.5,{d:C[0][0]>cx?1:0},2);near('candles',C[1][0]+.5,C[1][1]+.5)}};
  if(U[r.use])U[r.use]();return out}
