// INTERIORS FROM THE EDITOR: an indoor map laid out in the map editor (src/editor/ed-interior.js). Its level file is an editor map whose "paint"
// block holds "inn" (levels/README.md); levelIn compiles it into the castle builder's regions and doors, so walls, light, doors and the tilted
// view are the same as on every indoor map. INM is on while one is played.
//   inn = {v, walls, age, cob, flood, fh, floors:[name], rooms:[room], doors:[door], stairs:[{a:[x,y],b:[x,y],w}], things:[thing], cols:[column]}
//   room    {name,kind:'room'|'hall',use,floor,h,light,sanctuary,dress,age,cob,flood}   its tiles are the painted layer rm (its place in the list + 1); age, cob, flood: the map's own when left out
//   door    {x,y,w,hz,k:'open'|'wood'|'locked'|'iron',tor,to,at}   hz 1: in a north or south wall. tor: torches beside it ('lit', 'unlit'). A door in an outer wall leads out: to = a map, at = its arrival spot
//   stairs  a the foot of the flight up, b the head of the flight down, on another floor: the north wall's tile at each flight's west side
//   thing   {k,x,y,w,h,d,lit,top,pat,fill}   k: INK below; top: what stands on a table; pat: a rug's pattern; fill 1: put there by Furnish, so Reroll may take it away
//   column  {x,y,st,s}
// Floors are stacked down one map, fh tiles of each with 2*PM_M of rock between, so everything on the other floors carries on while he is away.
let INM=false;
const IN_WALLS=[['stone','Castle stone'],['crypt','Abbey stone'],['boards','Old boards']],
  IN_FLOORS=[['flag','Flagstones'],['plank','Planks'],['brick','Brick'],['cobble','Cobbles'],['tile','Tiles'],['checker','Checkered'],['inlaid','Inlaid stone'],['nave','Church paving'],['run','Hall paving'],['dirt','Bare earth']],
  IN_HT=[['chamber','Low'],['bridge','Tall'],['arena','Very tall'],['outer','Great']],
  IN_COLS=[['fluted','Fluted'],['pier','Square pier'],['pilaster','Pilaster']];
/* what can be put in a room. f its furniture type; w, h its tiles; rs: it can be made longer or deeper; v what it stops (the solid kinds); dir its
   facings; ev: always an even number across; mn: never shallower than this; top: things stand on it (TBL_TOPS, src/props/tables.js); lit: it burns, and can be put down cold; cover: several tiles drawn as one piece; pat: it takes a pattern (src/props/rugs.js); flat: things stand on it; wall: it goes on a north wall (x,y the wall's tile) */
const INK={
  table:{n:'Table',g:'Tables',f:'TABLE',w:4,h:2,rs:1,ev:1,top:1,lit:1},desk:{n:'Writing desk',g:'Tables',f:'DESK',w:2,h:1,rs:1},
  chair:{n:'Chair',g:'Seats',f:'CHAIR',w:1,h:1,dir:[[2,'faces south'],[0,'faces north'],[1,'faces east'],[3,'faces west'],[5,'knocked over, east'],[7,'knocked over, west']]},pew:{n:'Pew',g:'Seats',f:'PEW',w:4,h:1,rs:1,dir:[[0,'faces north'],[1,'faces east'],[3,'faces west']]},
  bed:{n:'Bed',g:'Beds',f:'BED',w:2,h:2,rs:1,ev:1,mn:2,cover:1},nightstand:{n:'Nightstand',g:'Beds',f:'NSTAND',w:1,h:1,lit:1},
  bookcase:{n:'Bookcase (on a wall)',g:'Storage',f:'BOOKCASE',w:4,h:1,rs:1,ev:1},stack:{n:'Bookcase (out in the room)',g:'Storage',f:'BSTACK',w:4,h:1,rs:1,ev:1},rack:{n:'Weapon rack',g:'Storage',f:'RACK',w:3,h:1,rs:1},barrel:{n:'Barrel',g:'Storage',f:'BARREL',w:1,h:1,v:3},crate:{n:'Crate',g:'Storage',f:'CRATE',w:1,h:1,rs:1},sack:{n:'Flour sacks',g:'Storage',f:'SACK',w:1,h:1},heap:{n:'Sheeted heap',g:'Storage',f:'HEAP',w:3,h:3},chest:{n:'Stone chest (empty)',g:'Storage',f:'CHESTO',w:2,h:1},
  oven:{n:'Bread oven',g:'Kitchen',f:'OVEN',w:2,h:1,v:10},cauldron:{n:'Cauldron',g:'Kitchen',f:'CAULD',w:1,h:1,v:10},block:{n:'Chopping block',g:'Kitchen',f:'BLOCK',w:1,h:1},
  highaltar:{n:'Altar',g:'Chapel',f:'HALTAR',w:7,h:2,cover:1,lit:1},candles:{n:'Candle stand',g:'Chapel',f:'CANDST',w:1,h:1,lit:1},bier:{n:'Bier',g:'Chapel',f:'BIER',w:3,h:3},monk:{n:'Monk statue',g:'Chapel',f:'STATUE',w:2,h:2},bones:{n:'Bone heap',g:'Chapel',f:'BHEAP',w:3,h:2,cover:1,dir:[[0,'heaped to the west'],[1,'heaped to the east']]},fountain:{n:'Fountain',g:'Chapel',f:'FOUNT',w:4,h:4},
  rug:{n:'Rug',g:'Floor',w:4,h:3,rs:1,ev:1,mn:2,flat:1,pat:1},rubble:{n:'Fallen stone',g:'Floor',f:'RUBBLE',w:1,h:1},
  hearth:{n:'Fireplace',g:'On a wall',w:2,h:1,wall:1,lit:1},greathearth:{n:'Great hearth',g:'On a wall',w:6,h:1,wall:1,lit:1},sconce:{n:'Wall torch',g:'On a wall',w:1,h:1,wall:1,lit:1},
  window:{n:'Window',g:'On a wall',w:4,h:1,wall:1,mh:7,dir:[[0,'whole'],[1,'a few panes out'],[2,'badly broken'],[3,'stained glass']]},niche:{n:'Niche',g:'On a wall',w:2,h:1,wall:1,dir:[[0,'one'],[1,'two'],[2,'three'],[3,'four']]},banner:{n:'Banner',g:'On a wall',w:2,h:1,wall:1,dir:[[0,'red'],[1,'green'],[2,'violet'],[3,'blue']]},shield:{n:'Shield',g:'On a wall',w:2,h:1,wall:1,dir:[[0,'one'],[1,'two'],[2,'three'],[3,'four']]},gargoyle:{n:'Gargoyle',g:'On a wall',w:2,h:1,wall:1,dir:[[0,'crouching'],[1,'face'],[2,'face, dripping']]}};
const IN_CLOTH=[[96,30,40],[44,72,52],[70,36,86],[40,48,104]],inW=q=>q.w||INK[q.k].w,inHt=q=>q.h||INK[q.k].h;
/* the map's settings as a room has them: its own, or the map's */
const inOf=(I,r,k)=>r&&r[k]!=null?r[k]:I[k]||0;
// ---- compiling: rooms as painted -> the builder's regions (levelIn calls this for a map with paint.inn)
/* a shape as rectangles, the biggest first (rects[0] is the room's main box) */
function inRects(M,v,w,h){const B=[];let x0=w,y0=h,x1=-1,y1=-1;for(let k=0;k<M.length;k++)if(M[k]===v){const x=k%w,y=(k/w)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(x1<0)return B;
  const bw=x1-x0+1,bh=y1-y0+1,A=new Uint8Array(bw*bh);let left=0;for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)if(M[x0+x+(y0+y)*w]===v){A[x+y*bw]=1;left++}
  while(left>0){const hh=new Int32Array(bw);let best=0,R=null;for(let y=0;y<bh;y++){for(let x=0;x<bw;x++)hh[x]=A[x+y*bw]?hh[x]+1:0;for(let x=0;x<bw;x++){let m=hh[x];for(let a=x;a>=0&&m>0;a--){m=Math.min(m,hh[a]);const s=m*(x-a+1);if(s>best){best=s;R=[a,y-m+1,x-a+1,m]}}}}
    for(let y=R[1];y<R[1]+R[3];y++)for(let x=R[0];x<R[0]+R[2];x++)A[x+y*bw]=0;left-=best;B.push([x0+R[0],y0+R[1],R[2],R[3]])}
  return B}
const IN_FLIGHT=3/* tiles a flight runs into the wall */;
/* a map from when there were five tables: each becomes the one table, its candles lit, as near its old size as an even width allows (never wider than it was, but for the one-tile ones) */
function inOldKinds(I,at){for(const q of I.cols||[]){q.st=inColK(q.st);q.s=2}if(I.tv>=3)return I;if(!(I.tv>=2)){if(!I.tv){const OLD={feast:[2,6,2],small:[2,2,2],tipped:[2,2,1],grand:[4,2,2],table:[3,2,2]};
  for(const q of I.things){const o=OLD[q.k];if(!o)continue;const w=q.w||o[0];q.w=Math.max(2,w-w%2);q.h=q.h||o[1];q.top=q.top||o[2];if(q.k!=='table')delete q.d;q.k='table'}}
  /* and from when there were three beds, a plain shelf, stalls, a small altar and a stone coffin (gone) */
  I.things=I.things.filter(q=>q.k!=='coffin');const hits=(q,x)=>{for(let j=q.y;j<q.y+2;j++)for(let i=x;i<x+2;i++)if(!at(i,j)||I.things.some(o=>o!==q&&INK[o.k]&&!INK[o.k].wall&&i>=o.x&&i<o.x+inW(o)&&j>=o.y&&j<o.y+inHt(o)))return true;return false};
  for(const q of I.things){if(q.k==='bed'){if(hits(q,q.x)&&!hits(q,q.x-1))q.x--;q.w=q.h=2}else if(q.k==='cot'||q.k==='bigbed'){q.w=2;q.h=q.k==='cot'?2:3;q.k='bed'}
    else if(q.k==='shelf'||q.k==='bookcase'||q.k==='stack'){const w=q.w||(q.k==='stack'?4:3);q.w=Math.max(2,w-w%2);if(q.k==='shelf')q.k=at(q.x,q.y-1)?'stack':'bookcase'}
    else if(q.k==='stall')q.k='pew';else if(q.k==='altar'){q.k='highaltar';q.x-=3;q.lit=1;delete q.d}}}
  /* and from when a rug was one size and a runner a piece of its own */
  I.tv=3;for(const q of I.things){if(q.k!=='runner'&&q.k!=='rug')continue;const run=q.k==='runner',h=q.h||(run?8:3),ok=(x,w)=>{for(let j=q.y;j<q.y+h;j++)for(let i=x;i<x+w;i++)if(!at(i,j)||I.things.some(o=>o!==q&&(o.k==='rug'||o.k==='runner')&&i>=o.x&&i<o.x+(o.w||4)&&j>=o.y&&j<o.y+(o.h||3)))return false;return true};
    const f=(run?[[0,6],[-1,6],[0,4]]:[[0,4],[-1,4],[0,2]]).find(([a,w])=>ok(q.x+a,w))||[0,2];q.k='rug';q.x+=f[0];q.w=f[1];q.h=h;q.pat=['madder','oxblood','wine'][run?q.d||0:0];delete q.d}return I}
const inFloorAt=J=>{const w=J.W,h=J.H,M=pmUnrle(J.paint.L&&J.paint.L.rm||'',w*h);return(x,y)=>x>=0&&y>=0&&x<w&&y<h?M[x+y*w]:0};
function inCompile(J){const at=inFloorAt(J),I=inOldKinds(J.paint.inn,at),w=J.W,h=J.H,M=pmUnrle(J.paint.L&&J.paint.L.rm||'',w*h),R=[];
  I.rooms.forEach((r,i)=>{const rects=inRects(M,i+1,w,h);if(!rects.length)return;const g=GRADE[r.h]?r.h:'chamber';
    for(const S of I.stairs||[])for(const e of[S.a,S.b])if(at(e[0],e[1]+1)===i+1)rects.push([e[0],e[1]-IN_FLIGHT+1,S.w||2,IN_FLIGHT]);/* a flight's alcove in the north wall is part of its room */
    R.push({id:'r'+(i+1),name:r.name||'',kind:'room'/* a hall's walls stand like a room's: the tilted view cuts what it must */,grade:g,role:'quiet',wing:'center',rot:0,floor:r.floor||'flag',rects,ri:i,light:r.light||'',sanctuary:+r.sanctuary?1:0})});
  if(!R.length)R.push({id:'r0',name:'',kind:'room',grade:'chamber',role:'quiet',wing:'center',rot:0,floor:'flag',rects:[[Math.floor(J.start[0])-1,Math.floor(J.start[1])-1,3,3]],ri:-1});
  const D=[],P=J.paint.play||(J.paint.play={nests:[],picks:[],ev:[],npcs:[]});P.ev=(P.ev||[]).filter(e=>!e.gen);
  for(const d of I.doors||[]){const n=d.w||2,s1=d.hz?at(d.x,d.y-1):at(d.x-1,d.y),s2=d.hz?at(d.x,d.y+1):at(d.x+1,d.y);if(!s1&&!s2)continue;
    if(!s1||!s2){/* it leads out: a short dark way beyond it, and at its end the other map */const f=s1?1:-1,b=f>0?1:-2,rc=d.hz?[d.x,d.y+b,n,2]:[d.x+b,d.y,2,n],e=f>0?2:-2,o=I.rooms[(s1||s2)-1]||{};
      R.push({id:'out'+D.length,name:'',kind:'room',grade:'chamber',role:'quiet',wing:'center',rot:0,floor:o.floor||'flag',rects:[rc],ri:-1});if(d.to)P.ev.push({k:'exit',gen:1,x:d.hz?d.x:d.x+e,y:d.hz?d.y+e:d.y,w:d.hz?n:1,h:d.hz?1:n,to:d.to,at:d.at||''})}
    D.push([d.x,d.y,n,d.hz?1:0,d.hz&&['wood','locked','iron'].includes(d.k)?d.k:'open',null,{tor:d.tor||null}])}
  J.regions=R;J.doors=D;J.walls=I.walls||'stone';J.ground=[];J.inn=I;J.rugs=J.paint.assets&&J.paint.assets.rugs||[];return J}
// ---- building (genL10, src/levels/l1-build.js, calls these in turn)
const inRoomAt=(x,y)=>{const r=L1R[cellOf[Math.floor(x)+Math.floor(y)*W]],g=r&&L1.regions[r.i];return g&&g.ri>=0?L1.inn.rooms[g.ri]:null};
/* a wall piece's stretch of wall: plain north wall, floor at its foot */
function inWallOk(q){for(let a=0;a<inW(q);a++){const k=q.x+a+q.y*W;if(q.x<1||q.y<1||q.y>=H-1||solid[k]!==1||solid[k+W]===1||solid[k+W]===12||!(wallH[k]>2)||wallH[k]>50)return false}return true}
/* what had no room and was left out, for the editor's Check */const inOff=q=>{L1.inOff.push(q)};
function inHearths(){L1.inOff=[];for(const q of L1.inn.things){if(q.k!=='hearth'&&q.k!=='greathearth')continue;if(!inWallOk(q)){inOff(q);continue}const n=INK[q.k].w;for(let a=0;a<n;a++)solid[q.x+a+q.y*W]=6;
  hearths.push({tx:q.x,ty:q.y,ax:1,ay:0,side:0,x:q.x+n/2,y:q.y+1.5,lit:q.lit!==0,heat:0,wide:n,kitchen:n>2})}}
/* the stairs' flights: up, solid steps (props/furniture/stair_steps.js); down, worn treads going into the dark (inFloor) */
let inStep=null;/* per tile: 1 a flight up, 2 a flight down */
function inStairs(){L1.inFl=[];inStep=new Uint8Array(N);for(const S of L1.inn.stairs||[]){const n=S.w||2;[S.a,S.b].forEach((e,down)=>{const b=(down?S.a:S.b),wood=L1.inn.walls==='boards';
    for(let r=0;r<IN_FLIGHT;r++)for(let a=0;a<n;a++){const k=e[0]+a+(e[1]-r)*W;if(!solid[k])inStep[k]=down?2:1}
    L1.inFl.push({x:e[0],y:e[1],w:n,down,ox:b[0],oy:b[1],wood})})}}
function inThings(room){L1.candles=[];const fl=k=>k>=0&&k<N&&!solid[k]&&room[k]>=0&&!inStep[k],lay=(q,D)=>{const w=inW(q),h=inHt(q),K=[];for(let b=0;b<h;b++)for(let a=0;a<w;a++){const k=q.x+a+(q.y+b)*W;if(!fl(k)||coverOf[k]>=0||furn[k]||(D.flat?runAt[k]>=0:0))return null;K.push(k)}return K};
  /* what lies flat first, then what stands, on a rug or off it */
  for(const q of[...L1.inn.things].sort((a,b)=>(INK[b.k]&&INK[b.k].flat?1:0)-(INK[a.k]&&INK[a.k].flat?1:0))){const D=INK[q.k];if(!D||D.wall)continue;const K=lay(q,D);if(!K){inOff(q);continue}const w=inW(q),h=inHt(q);
    if(q.k==='rug'){rugPut(q.x,q.y,w,h,q.pat,room[K[0]],.35+.65*Math.min(1,+inOf(L1.inn,L1.inn.rooms[(L1.regions[room[K[0]]]||{}).ri],'age')||0));continue}
    const f=FT[D.f];if(D.cover){const c=coverPut(q.x,q.y,w,h,f);if(q.k==='bones')c.fx=q.d?-1:1;if(D.lit&&q.lit===0)c.cold=1;
      if(f===FT.HALTAR){L1.altar={x:q.x+3.5,y:q.y+.6};if(q.lit!==0)altars.push({x:q.x+3.5,y:q.y+.8,c:c.id})}continue}
    for(const k of K){solid[k]=D.v||2;furn[k]=f;fdir[k]=D.d||q.d||0;if(D.top)tabTop[k]=(q.top||2)|(q.lit===0?4:8)}
    if(D.lit&&!D.top){const k=K[0],x=q.x+.5,y=q.y+.5;if(q.lit===0)fdir[k]=IN_COLD;else if(f===FT.CANDST)altars.push({x,y:y-.2});else L1.candles.push({x,y})}}}
/* a map from when there were seven kinds of column: a round one becomes the fluted one, a square one the pier; every one is two tiles across */
const inColK=st=>IN_COLS.some(c=>c[0]===st)?st:/^(clustered|cobble)$/.test(st)?'fluted':'pier';
/* columns stand where they were put; a big one fades out over the walls' height, as the castle's do */
function inCols(room){L1C=[];colAt=new Int16Array(N).fill(-1);for(const q of L1.inn.cols||[]){const s=q.s||1,K=[];for(let b=0;b<s;b++)for(let a=0;a<s;a++)K.push(q.x+a+(q.y+b)*W);if(K.some(k=>solid[k]||room[k]<0||furn[k]||coverOf[k]>=0||runAt[k]>=0)){inOff(q);continue}
  const n=L1C.length,r=room[K[0]],h=L1R[r].H,side=d=>{for(let b=0;b<s;b++)if(solid[(d<0?q.x-1:q.x+s)+(q.y+b)*W]!==1)return false;return true};
  L1C.push({x:q.x,y:q.y,s,h,st:q.st,r,ew:side(-1)?-1:side(1)?1:0,sd:(q.x*73856093^q.y*19349663)>>>0});for(const k of K){solid[k]=7;wallH[k]=h;colAt[k]=n}}}
/* what hangs on the walls: placed by hand, before a dressed room's own dressing fills what is left (placeDecor) */
function inDecor(){for(const q of L1.inn.things){const D=INK[q.k];if(!D||!D.wall||/hearth/.test(q.k))continue;if(!inWallOk(q)){inOff(q);continue}const h=wallH[q.x+q.y*W],r=cellOf[q.x+(q.y+1)*W],v=q.d||0,w=D.w;if(D.mh&&h<D.mh){inOff({...q,low:1});continue}let ok=true;for(let a=0;a<w;a++)if(decoOf[q.x+a+q.y*W]>=0||doorMask[q.x+a+q.y*W])ok=false;if(!ok){inOff(q);continue}
    const d={kind:q.k,x:q.x,y:q.y,w,h,rot:0,cl:IN_CLOTH[q.k==='banner'?v:0],wing:'center',v,lit:false,room:r,big:false};
    if(q.k==='sconce')Object.assign(d,{cl:[0,0,0],v:0,lit:q.lit!==0,on:q.lit!==0,fl:false,heat:0,lx:q.x+.5,ly:q.y+1.5,cell:r});
    if(q.k==='window')Object.assign(d,{v:0,stained:v===3?1:0,clear:v===3?0:1,broke:v===1?3:v===2?8:0,lift:0});
    if(q.k==='gargoyle'){const NF=GARG.filter(G=>!G.f).length,gi=v?NF+q.x%(GARG.length-NF):q.x%NF,G=GARG[gi],K=G.k||1.05,gz=wallPeak(h)-34;Object.assign(d,{cl:[60,40,70],v:gi,gz,drip:v===2,mx:16+G.m[0]*K,mz:gz+G.m[1]*(G.kz||K)+(G.dz||0)})}
    for(let a=0;a<w;a++)decoOf[q.x+a+q.y*W]=decor.length;decor.push(d);if(q.k==='sconce')WTORCH.push(d)}}
/* the rooms Furnish dressed get the castle's own wall dressing round what hangs there */
const inDressed=()=>L1R.filter(r=>{const g=L1.regions[r.i];return g.ri>=0&&L1.inn.rooms[g.ri].dress});
// ---- candles put down cold: the flame on one lights it for good, like a wall torch
const IN_COLD=16/* in fdir: this piece's candles are out */,CAND_HEAT=6;
function candHeat(k){if(!(fdir[k]&IN_COLD))return;fheat[k]=(fheat[k]||0)+1;if(fheat[k]<CAND_HEAT)return;fdir[k]&=~IN_COLD;fheat[k]=0;FSPR.delete(k);const x=k%W+.5,y=((k/W)|0)+.5;altars.push({x,y:y-.2});sfx('cresset');burst(x,y-.9,10,'#ffb040',3)}
function altarHeat(k){const c=coverOf&&coverOf[k]>=0?covers[coverOf[k]]:null;if(!c||!c.cold)return;c.heat=(c.heat||0)+1;if(c.heat<CAND_HEAT)return;c.cold=0;altars.push({x:c.x+3.5,y:c.y+.8,c:c.id});sfx('cresset');burst(c.x+3.5,c.y-.4,18,'#ffb040',4)}
// ---- flooded rooms: the abbey's water (render/crypt-water.js), without its scum: indoors no green grows
function inWater(){CRY=null;const d=new Uint8Array(N);let n=0;const wet=k=>{const g=L1.regions[cellOf[k]],r=g&&g.ri>=0?L1.inn.rooms[g.ri]:null;return r?inOf(L1.inn,r,'flood'):L1.inn.flood};
  for(let k=0;k<N;k++)if(solid[k]!==1&&solid[k]!==12&&solid[k]!==6&&!inStep[k]&&wet(k)){d[k]=1;n++}
  if(n)CRY={d,alg:new Uint8Array(N),fu:new Float32Array(N),clean:1,ch:null,dr:[],sw:[]}}
// ---- cobwebs: none to covered. Corners first, then along the walls, then right across the floor; near the top, whole webs across the narrow ways
function inCobwebs(){const rn=seedRng((mapSeed||7)*31+5),I=L1.inn;
  for(const r of L1R){const g=L1.regions[r.i],o=g.ri>=0?I.rooms[g.ri]:null,c=o?+inOf(I,o,'cob'):0;if(!(c>0))continue;const T=[];
    for(const[x,y,w,h]of r.rects)for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++){const k=a+b*W;if(solid[k]||inStep[k])continue;const e=(isSolid(a-1,b)?1:0)+(isSolid(a+1,b)?1:0)+(isSolid(a,b-1)?1:0)+(isSolid(a,b+1)?1:0);T.push([k,(e>=2?0:e?.35:.8)+rn()*.6])}
    T.sort((p,q)=>p[1]-q[1]);let want=Math.round(T.length*c*c*.75);for(const[k]of T){if(want<=0)break;if(webT[k]>.3||Math.hypot(k%W+.5-SCX,((k/W)|0)+.5-SCY)<2.5)continue;const R=1+rn()*(.6+c*1.4);
      for(let b=-Math.ceil(R);b<=R;b++)for(let a=-Math.ceil(R);a<=R;a++){const x=k%W+a,y=((k/W)|0)+b,q=x+y*W,dd=Math.hypot(a,b);if(dd>R||isSolid(x,y)||cellOf[q]!==r.i||doorMask[q])continue;const v=Math.min(1,1.2-dd/R);if(v>webT[q]){if(webT[q]<=.3)want--;webT[q]=v}}}
    if(c<.85)continue;/* covered: webs right across the ways through */for(const d of doors){const m=d.w||2;if(d.wd||m<2||rn()>.7)continue;const t=[];for(let q=0;q<m;q++)t.push(d.horiz?d.x+q+d.y*W:d.x+(d.y+q)*W);if(!t.some(k=>cellOf[k]===r.i||cellOf[k-1]===r.i||cellOf[k-W]===r.i)||t.some(k=>webWall[k]||solid[k]))continue;makeWebWall(t)}}}
// ---- age: cracks, stains, dust; split and broken boards. No green (that is the outdoors' and the drowned abbey's). Drawn into the floor's own layer
const inHs=(k,q)=>((Math.imul(k+1,2654435761)^Math.imul(q+7,40503*977))>>>0)%1000/1000;
const inWoodF=f=>f==='plank';
function inFloor(i0,i1,j0,j1){const u=Math.max(1,Math.round(TS/16));
  for(const F of L1.inFl||[]){if(!F.down)continue;/* the flight down: two treads a tile, each a step darker, black at the far end */for(let r=0;r<IN_FLIGHT;r++)for(let a=0;a<F.w;a++){const i=F.x+a,j=F.y-r;if(i<i0||i>i1||j<j0||j>j1)continue;const x=X(i),y=Y(j);
    for(let s=0;s<2;s++){const n=r*2+(s?0:1),f=1-n/(IN_FLIGHT*2-1),C=F.wood?[104,76,52]:[74,88,168],c=m=>`rgb(${C.map(v=>Math.round(v*m*f)).join(',')})`,y0=y+(s?8:0)*u;ctx.fillStyle=c(.8);ctx.fillRect(x,y0,TS,8*u);ctx.fillStyle=c(1.25);ctx.fillRect(x,y0,TS,u);ctx.fillStyle='#000';ctx.fillRect(x,y0+6*u,TS,2*u)}}}
  for(let j=Math.max(0,j0);j<=Math.min(H-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(W-1,i1);i++){const k=i+j*W,v=solid[k];if(v===1||v===12||v===6||v===9||inStep[k])continue;const o=inRoomAt(i,j);if(!o)continue;const A=+inOf(L1.inn,o,'age');if(!(A>0))continue;
    const x=X(i),y=Y(j),h=q=>inHs(k,q),R=(a,b,w,hh,c)=>{a=Math.max(0,a);b=Math.max(0,b);w=Math.min(16-a,w);hh=Math.min(16-b,hh);if(w>0&&hh>0){ctx.fillStyle=c;ctx.fillRect(x+a*u,y+b*u,w*u,hh*u)}},ri=(q,n)=>Math.floor(h(q)*n);
    /* a stain: a dark blot, ragged at its rim, that runs over tiles (one noise for the whole floor) */
    const st=gVN(i*.23+3,j*.23+9,41);if(st>1-.42*A)for(let b=0;b<16;b+=2)for(let a=0;a<16;a+=2)if(gVN((i+a/16)*.23+3,(j+b/16)*.23+9,41)+(((a>>1)+(b>>1)&1)?.03:-.03)>1.03-.42*A)R(a,b,2,2,'rgba(0,0,6,.38)');
    /* dust: thin pale grit, thick by the walls */const wl=isSolid(i,j-1)||isSolid(i-1,j)||isSolid(i+1,j)||isSolid(i,j+1);for(let q=0,n=Math.round((wl?9:4)*A);q<n;q++)R(ri(q+40,16),ri(q+60,16),1+ri(q+80,2),1,'rgba(150,150,170,.2)');
    if(inWoodF(o.floor)){if(h(1)<.3*A){/* a split along the grain */let a=ri(2,8),b=1+ri(3,14);for(let q=0,n=5+ri(4,8);q<n;q++){R(a+q,b,1,1,'#0a0604');if(h(q+10)<.15)b+=h(q+20)<.5?1:-1}}
      if(h(5)<.07*A&&!furn[k]){/* a board gone: the dark under the floor between two broken ends */const b=ri(6,4)*4,a=1+ri(7,5),n=6+ri(8,5);R(a,b,n,4,'#050302');for(let q=0;q<4;q++){R(a-1-ri(q+30,2),b+q,2,1,'#050302');R(a+n-1+ri(q+34,2),b+q,2,1,'#050302')}R(a,b,n,1,'#2a1c12')}}
    else{if(h(1)<.34*A){/* a crack wandering across the stone */let a=ri(2,16),b=ri(3,6);const dx=h(4)<.5?1:-1;for(let q=0,n=7+ri(5,10);q<n;q++){R(a,b,1,1,'#070915');if(h(q+10)<.5)b++;else a+=dx;if(a<0||a>15||b>15)break}}
      if(h(6)<.1*A){/* a corner chipped out */const a=ri(7,11),b=ri(8,12);R(a,b,4,2,'#0a0c1c');R(a+1,b+2,2,1,'#0a0c1c');R(a,b,3,1,'#050610')}}}}
/* a wall face's age, drawn on it before its light: cracks down from the top, damp stains, a missing chip. R in art px from the face's foot (b negative = up) */
function inWallWear(i,j,k,x,yb,fh){const o=inRoomAt(i,j+1);if(!o)return;const A=+inOf(L1.inn,o,'age');if(!(A>0))return;const u=Math.max(1,Math.round(TS/16)),top=Math.floor(fh/u),h=q=>inHs(k,q+300),R=(a,b,w,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a*u,yb+b*u,w*u,hh*u)},wood=!!wallKind().wood,K=wood?'#0a0604':'#070915';
  if(h(1)<.5*A){/* damp: a stain run down the face from high up, thinning */const a=Math.floor(h(2)*9),w=4+Math.floor(h(3)*4),n=Math.floor(top*(.35+h(4)*.5));for(let q=0;q<w;q++){const l=Math.floor(n*(.55+h(q+5)*.45));R(a+q,-top,1,l,'rgba(0,0,6,.3)')}}
  if(h(20)<.32*A){let a=2+Math.floor(h(21)*12),b=-top+2+Math.floor(h(22)*top*.4);for(let q=0,n=10+Math.floor(h(23)*18);q<n&&b<-2;q++){R(a,b,1,1,K);if(h(q+30)<.62)b++;else a+=h(q+60)<.5?1:-1;if(a<0||a>15)break}}
  if(!wood&&h(90)<.12*A){const a=Math.floor(h(91)*11),b=-6-Math.floor(h(92)*(top-14));R(a,b,4,3,'#0b0e22');R(a+1,b+3,2,1,'#0b0e22');R(a,b+3,1,1,'#2a3268')}}
// ---- the stairs: walk on, he climbs (or goes down) into the dark, and comes out of the other end on the other floor
const INST={GO:.62/* s on the flight he walks onto */,OUT:.6,FADE:.34,RISE:1.45/* tiles the top step stands over the floor */,FOLLOW:7};
function stairTick(){if(!INM||!L1.inFl||!L1.inFl.length||P.lad||P.fly||P.grabbed||P.gheld||P.drop||state!=='play'||deathT>0||P.webbed>0)return;
  for(const F of L1.inFl)if(P.x>F.x&&P.x<F.x+F.w&&P.y<F.y+.72&&P.y>F.y-IN_FLIGHT)return stairGo(F)}
function stairGo(F){P.lad={st:1,F,up:!F.down,ph:'go',t:0,z:0,x0:P.x,y0:P.y};P.vx=P.vy=0;burnHeld=false;sfx('step');const go=o=>{if(sancAt(F.ox+F.w/2,F.oy+1.5))return;/* none follow him into a sanctuary */const d=Math.hypot(o.x-P.x,o.y-P.y);o.lad={st:1,F,at:t+INST.GO+INST.OUT+.4+d*.3+Math.random()*.8}};
  for(const m of mites)if(!m.dead&&!(m.climb>0)&&m.kind!=='moth'&&Math.hypot(m.x-P.x,m.y-P.y)<INST.FOLLOW)go(m);for(const g of ghouls)if((g.st==='walk'||g.st==='wind'||g.st==='rec')&&Math.hypot(g.x-P.x,g.y-P.y)<INST.FOLLOW)go(g)}
function stairPin(dt){const S=P.lad,F=S.F,L=IN_FLIGHT-.6;S.t+=dt;P.inv=Math.max(P.inv,.25);P.vx=0;
  if(S.ph==='go'){const f=Math.min(1,S.t/INST.GO),y1=F.y+1-L;P.d8=6;P.vy=-1.4;P.x=S.x0+(F.x+F.w/2-S.x0)*Math.min(1,f*1.5)*.4;P.y=S.y0+(y1-S.y0)*f;S.z=(S.up?1:-1)*INST.RISE*clamp((F.y+1-P.y)/IN_FLIGHT,0,1)*(S.up?1:.6);ladFade(clamp((S.t-(INST.GO-INST.FADE))/INST.FADE,0,1));
    if(f>=1){S.ph='out';S.t=0;P.x=F.ox+F.w/2;P.y=F.oy+1-L;camX=P.x;camY=P.y;sfx('step')}}
  else{const f=Math.min(1,S.t/INST.OUT),y0=F.oy+1-L,y1=F.oy+1.55;P.d8=2;P.vy=1.4;P.x=F.ox+F.w/2;P.y=y0+(y1-y0)*f;/* up: he comes out of the flight that goes down, rising to its floor; down: off the bottom of the flight that goes up */S.z=(S.up?-.6:1)*INST.RISE*clamp((F.oy+1-P.y)/IN_FLIGHT,0,1);ladFade(clamp(1-S.t/INST.FADE,0,1));if(f>=1)ladDone(P.x,P.y)}}
/* those who followed come off the stairs after him, if he's still about there */
function stairArrive(o){const S=o.lad;if(!S||!S.st||t<S.at)return;o.lad=null;const F=S.F,x=F.ox+F.w/2,y=F.oy+1.5;if(Math.hypot(P.x-x,P.y-y)>18)return;o.x=x+rnd(-.3,.3);o.y=y;o.vx=o.vy=0;skitter(.05,0)}
// a new, empty interior (the editor's New map, Interior): w x h tiles of rock inside the margin, one floor
function inNewDoc(w,h,name){const w2=w+2*PM_M,h2=h+2*PM_M;return{v:1,name:name||'New interior',W:w2,H:h2,start:[w2/2,h2/2],supply:[w2/2,h2/2],ground:[],doors:[],stairs:[],drop:[],piles:[],
  grand:{plat:[],ledge:[],up:[],side:[],front:[],mass:[],banister:[],wells:[],drop:0,foot:0},regions:[],paint:{v:1,seed:1+Math.floor(Math.random()*1e9),z:'.'+w2*h2,lines:[],edits:{del:[],add:[]},L:{},play:{nests:[],picks:[],ev:[],npcs:[]},inn:{v:1,tv:3,walls:'stone',age:0,cob:0,flood:0,fh:h,floors:['Ground floor'],rooms:[],doors:[],stairs:[],things:[],cols:[]}}}}
/* the studio's: a room with a flight up in its north wall */
function inDemo(){const d=inNewDoc(16,12,'Stairs'),M=new Uint8Array(d.W*d.H),I=d.paint.inn;for(let y=PM_M+4;y<PM_M+12;y++)for(let x=PM_M;x<PM_M+16;x++)M[x+y*d.W]=1;d.paint.L.rm=pmRle(M);I.rooms=[{name:'',kind:'room',floor:'flag',h:'chamber'}];I.stairs=[{a:[PM_M+7,PM_M+3],b:[-9,-9],w:2}];d.start=d.supply=[PM_M+8,PM_M+9];return levelIn(d)}
// what is wrong with an interior, read from the map just built (pmCheck hands interiors over; findings as its own)
function inCheck(doc){const I=doc.paint.inn,out=[],add=(lv,t,x,y)=>out.push({lv,t,x,y}),seen=new Uint8Array(N),s=Math.floor(doc.start[0])+Math.floor(doc.start[1])*W,open=k=>!solid[k]||furn[k]===FT.DOOR,nm=q=>(INK[q.k]?INK[q.k].n:'column').toLowerCase();
  if(!I.rooms.length)return[{lv:'err',t:'No rooms yet: draw one with the Room tool'}];
  if(!(cellOf[s]>=0&&!solid[s]))add('err','The start is inside something solid',doc.start[0],doc.start[1]);
  else{const Q=[s];seen[s]=1;while(Q.length){const a=Q.pop(),x=a%W,go=b=>{if(b>=0&&b<N&&!seen[b]&&open(b)){seen[b]=1;Q.push(b)}};if(x>0)go(a-1);if(x<W-1)go(a+1);go(a-W);go(a+W);
      if(inStep[a])for(const F of L1.inFl)if(x>=F.x&&x<F.x+F.w&&((a/W)|0)<=F.y&&((a/W)|0)>F.y-IN_FLIGHT&&F.ox>0)go(F.ox+F.oy*W)}
    for(const r of L1R){const g=L1.regions[r.i];if(g.ri<0)continue;let n=0,m=0,at=null;for(const[x,y,w,h]of r.rects)for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++){const k=a+b*W;if(solid[k])continue;n++;if(!seen[k]){m++;at=at||[a+.5,b+.5]}}
      if(n&&m===n)add('err',(r.name||(I.rooms[g.ri].kind==='hall'?'A hall':'A room'))+' can\'t be reached from the start: it needs a door or stairs',at[0],at[1]);else if(m>=4)add('warn',m+' tiles in '+(r.name||'a room')+' are closed off by furniture',at[0],at[1])}}
  for(const r of L1R){const g=L1.regions[r.i],q=g.ri>=0&&I.rooms[g.ri],[x,y,w]=r.rects[0];if(q&&q.kind!=='hall'&&w&1)add('warn',(r.name||'A room')+' is '+w+' tiles across: make it an even number, or nothing on its north wall can sit in the middle',x+w/2,y+.5)}
  for(const q of doc.paint.play&&doc.paint.play.nests||[])if(sancAt(q.x,q.y))add('warn','This spawner is in a sanctuary, where no enemy can be: it was left out',q.x,q.y);
  swarmCheck(doc,add);bossCheck(doc,add);
  for(const q of L1.inOff||[])add('warn','No room for a '+nm(q)+(q.low?': the wall is too low for it (a window needs a tall wall)':INK[q.k]&&INK[q.k].wall?': it needs clear north wall with floor below it':': something else stands there, or it runs into a wall')+', so it was left out',q.x+.5,q.y+.5);
  for(const S of I.stairs||[])for(const e of[S.a,S.b]){if(e[0]<0){add('warn','These stairs lead nowhere yet: place their other end',S.a[0]+.5,S.a[1]+.5);continue}const F=(L1.inFl||[]).find(F=>F.x===e[0]&&F.y===e[1]);if(!F||!inStep[e[0]+e[1]*W]||!inStep[e[0]+(e[1]-IN_FLIGHT+1)*W])add('err','Stairs with no room behind them: they need 3 tiles of plain rock behind a north wall',e[0]+.5,e[1]+.5)}
  for(const d of I.doors||[])if(!doors.some(o=>o.x===d.x&&o.y===d.y))add('warn','A door that stands in no wall was left out',d.x+.5,d.y+.5);else if(!d.to&&L1.regions.some(r=>r.id.startsWith('out')&&r.rects[0][0]<=d.x+2&&r.rects[0][0]+r.rects[0][2]>=d.x-1&&Math.abs(r.rects[0][1]-d.y)<=2))add('warn','A door out that leads nowhere yet: pick its map in the Door panel',d.x+.5,d.y+.5);
  return out}
