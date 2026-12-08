const CRACK_CAM={pan:.55,hold:1.6,total:.55*2+1.6};let balRail=null,swins=[],swinAt=null,crackCam=null,daisLift=null,flOv=null,decor=[],decoOf=null,L1C=[],colAt=null,feast=null,CYM=false,BOSSM=false,BOSSL=false,sdir=null,grandMask=null,L1M=false,L1R=[],blockers=[],blockOf=null,sporeWells=[],L1SX=0,L1SY=0;
const GRADE={chamber:4.4,bridge:5.4,arena:6.4,outer:7.2};
const L1MSG={barricade:'Barricaded. Something moves behind.',barred:'Braced from outside: crates, a beam.',sealed:'Sealed. Stone and iron.',front:'The front doors. Shut behind you.',spores:'The spores are too thick up there.',arch:'A long drop to the courtyard.'};
// ---- level layout rules (every builder): hall lengths and wall dressing. See the design bible's "Level layout rules".
const LAYOUT={HALL_MIN:10,HALL_MAX:30,DECO_MIN:10,DECO_MAX:12,DECO_RUN:6};
// a hall's length: the longest walk (in tiles) between two of its doorways, through its own floor. Arches over a drop don't count as doorways.
function hallLen(L,ri){const r=L.rooms[ri],rs=r[7],inH=(x,y)=>rs.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h),ends=[];
  for(const[x,y,w,hz,st]of L.doors){if(st==='arch')continue;const t=[];for(let q=0;q<w;q++){const dx=hz?x+q:x,dy=hz?y:y+q;for(const[ax,ay]of hz?[[dx,dy-1],[dx,dy+1]]:[[dx-1,dy],[dx+1,dy]])if(inH(ax,ay))t.push([ax,ay])}if(t.length)ends.push(t)}
  if(ends.length<2)return null;let best=0;
  for(let a=0;a<ends.length;a++){const D=new Map(),q=[];for(const[x,y]of ends[a]){D.set(x+','+y,1);q.push([x,y])}
    for(let i=0;i<q.length;i++){const[x,y]=q[i],d=D.get(x+','+y);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,kk=nx+','+ny;if(!inH(nx,ny)||D.has(kk))continue;D.set(kk,d+1);q.push([nx,ny])}}
    for(let b=0;b<ends.length;b++)if(b!==a){let m=1e9;for(const[x,y]of ends[b])m=Math.min(m,D.get(x+','+y)||1e9);if(m<1e9)best=Math.max(best,m)}}
  return best}
// Stretch an authored layout so every hall is at least HALL_MIN long: cut across the short hall and push everything on one side of it
// (rooms, doors, stairs, piles) outward; halls that cross the cut line along the push stretch with it (they're the slack), nothing else may.
// Records the move in L.map(x,y) -> [x,y] so hand-placed coordinates (furniture, test spots) follow their room.
function fitLayout(L){const moves=[];L.map=(x,y)=>{for(const m of moves)[x,y]=m(x,y);return[x,y]};L.notes=[];
  for(let ri=0;ri<L.rooms.length;ri++){const R=L.rooms[ri];if(R[2]!=='hall')continue;const len=hallLen(L,ri);if(len==null||len>=LAYOUT.HALL_MIN)continue;
    const k=LAYOUT.HALL_MIN-len,[hx,hy,hw,hh]=R[7].reduce((a,b)=>a[2]*a[3]>=b[2]*b[3]?a:b),ax=hw>=hh?0:1;let done=null;
    // try each cut through the hall's interior, pushing either way; keep the one that moves the least floor
    for(const s of[1,-1])for(let c=(ax?hy:hx)+1;c<(ax?hy+hh:hx+hw);c++){const t=tryStretch(L,ri,ax,c,s,k);if(t&&(!done||t.moved<done.moved))done=t}
    if(!done){L.notes.push(`${R[0]}: ${len} tiles, under ${LAYOUT.HALL_MIN}; no clean way to stretch it`);continue}
    done.apply();moves.push(done.map);L.notes.push(`${R[0]}: ${len} -> ${hallLen(L,ri)} tiles`)}
  // nest rooms (design bible: Nest rooms) get room for the swarm: each grows by GROW [dx,dy], by a stretch (pushing the castle apart) or, where the
  // ground beyond a wall is empty, by moving that wall out (EDGE: [side,k]; any outer door on it goes with it)
  for(const[id,dx,dy]of L.grow||[]){const ri=L.rooms.findIndex(R=>R[0]===id);if(ri<0)continue;
    for(const[ax,kk]of[[0,dx],[1,dy]]){if(!kk)continue;const r=L.rooms[ri][7][0];let done=null;
      const hits=L2=>{let n=0;const rs=[];L2.rooms.forEach((R,j)=>{for(const q of R[7])rs.push([j,q])});for(let a=0;a<rs.length;a++)for(let b=a+1;b<rs.length;b++){const[ja,p]=rs[a],[jb,q]=rs[b];if(ja!==jb&&p[0]<=q[0]+q[2]&&q[0]<=p[0]+p[2]&&p[1]<=q[1]+q[3]&&q[1]<=p[1]+p[3])n++/* touching counts: rooms need a wall between */}return n},h0=hits(L);
      /* a stretch must not grow the room into another (the kitchen once swallowed the west tower's corner) */
      let k0=kk;for(;k0>=3&&!done;k0--)for(const s of[1,-1])for(let c=(ax?r[1]:r[0])+2;c<(ax?r[1]+r[3]:r[0]+r[2])-1;c++){const t=tryStretch(L,ri,ax,c,s,k0);if(!t||done&&t.moved>=done.moved)continue;const L2=structuredClone({...L,map:null,notes:null}),t2=tryStretch(L2,ri,ax,c,s,k0);t2.apply();if(hits(L2)>h0)continue;done=t}
      if(!done){L.notes.push(`${id}: can't grow ${ax?'tall':'wide'}`);continue}done.apply();moves.push(done.map);L.notes.push(`${id}: grown ${k0+1} ${ax?'tall':'wide'}`)}}
  for(const[id,side,k]of L.edge||[]){const R=L.rooms.find(R=>R[0]===id);if(!R)continue;const r=R[7][0],x0=r[0],y0=r[1],x1=r[0]+r[2],y1=r[1]+r[3];
    const onW=(x,y)=>side==='N'?y<y0&&x>=x0-1&&x<=x1:side==='S'?y>=y1&&x>=x0-1&&x<=x1:side==='W'?x<x0&&y>=y0-1&&y<=y1:x>=x1&&y>=y0-1&&y<=y1,
      dv=side==='N'?[0,-k]:side==='S'?[0,k]:side==='W'?[-k,0]:[k,0],m=(x,y)=>onW(x,y)&&Math.abs(side==='N'||side==='S'?y-(side==='N'?y0:y1):x-(side==='W'?x0:x1))<=1?[x+dv[0],y+dv[1]]:[x,y];
    for(const d of L.doors){const[x,y]=m(d[0],d[1]);d[0]=x;d[1]=y}for(const p of L.piles){const[x,y]=m(p[0],p[1]);if(x!==p[0]||y!==p[1]){for(const row of p[2]){row[0]+=dv[0];row[1]+=dv[1]}p[0]=x;p[1]=y}}
    if(side==='N'){r[1]-=k;r[3]+=k}else if(side==='S')r[3]+=k;else if(side==='W'){r[0]-=k;r[2]+=k}else r[2]+=k;moves.push(m);L.notes.push(`${id}: ${side} wall out ${k}`)}
  // and the other end: a straight run past HALL_MAX needs something to break it (a bend, a room, or openings along it)
  for(const R of L.rooms){if(R[2]!=='hall')continue;for(const[x,y,w,h]of R[7]){const run=Math.max(w,h);if(run<=LAYOUT.HALL_MAX)continue;
    const op=L.doors.filter(([dx,dy,dw,hz])=>hz?dx>=x-1&&dx<x+w+1&&(dy===y-1||dy===y+h):dy>=y-1&&dy<y+h+1&&(dx===x-1||dx===x+w)).length;
    if(op*LAYOUT.HALL_MAX<run)L.notes.push(`${R[0]}: straight run of ${run} tiles with ${op} openings; break it every ${LAYOUT.HALL_MAX}`)}}
  // openings along a hall wall (arches over a drop) stay evenly spaced after a stretch: each centred in an equal share of the wall
  for(const R of L.rooms){if(R[2]!=='hall')continue;for(const[x,y,w,h]of R[7]){const ar=L.doors.filter(d=>d[4]==='arch'&&d[3]&&d[1]===y-1&&d[0]>=x&&d[0]<x+w);if(ar.length<2)continue;
    ar.sort((a,b)=>a[0]-b[0]).forEach((d,i)=>{d[0]=Math.round(x+w*(i+.5)/ar.length-d[2]/2)})}}
  let mx=0,my=0;for(const R of L.rooms)for(const[x,y,w,h]of R[7]){mx=Math.max(mx,x+w);my=Math.max(my,y+h)}L.W=Math.max(L.W,mx+3);L.H=Math.max(L.H,my+3)}
function tryStretch(L,hi,ax,c,s,k){// ax 0: cut is the vertical line x=c, 1: horizontal y=c. s>0 moves everything at >=c by +k, s<0 everything below c by -k.
  const P=(x,y)=>ax?y:x,lo=(r)=>ax?r[1]:r[0],sz=r=>ax?r[3]:r[2],inS=v=>s>0?v>=c:v<c,
    side=r=>{const a=lo(r),b=a+sz(r);return s>0?(a>=c?1:b<=c?0:2):(b<=c?1:a>=c?0:2)};// 1 moves, 0 stays, 2 straddles the cut
  const rects=[];L.rooms.forEach((R,ri)=>R[7].forEach((r,j)=>rects.push({ri,j,r,hall:R[2]==='hall',sd:side(r)})));
  const near=(a,b,m)=>a[0]-m<b[0]+b[2]&&b[0]-m<a[0]+a[2]&&a[1]-m<b[1]+b[3]&&b[1]-m<a[1]+a[3];
  const doorRects=L.doors.map(([x,y,w,hz])=>{const t=hz?[x,y-1,w,3]:[x-1,y,3,w];return rects.filter(o=>near(o.r,t,0))});
  const across=o=>o.sd===2&&o.hall&&(ax?o.r[3]>o.r[2]:o.r[2]>o.r[3]);// a hall running along the push: it can stretch
  const st=rects.filter(o=>o.ri===hi&&o.sd===2);if(!st.length)return null;const mv=new Set(),el=new Set(st),q=[...st];
  const link=o=>{const out=[];for(const p of rects)if(p!==o&&p.ri===o.ri&&near(p.r,o.r,1)&&(near(p.r,o.r,0)||true)&&touch(p.r,o.r))out.push(p);doorRects.forEach((g,di)=>{if(g.includes(o))for(const p of g)if(p!==o)out.push({p,di})});return out};
  const touch=(a,b)=>{const ox=Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]),oy=Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]);return(ox>=0&&oy>0)||(oy>=0&&ox>0)};
  while(q.length){const o=q.shift(),isEl=el.has(o);for(const e of link(o)){const p=e.p||e,di=e.p?e.di:-1;
      if(isEl&&di>=0){const[x,y]=L.doors[di];if(!inS(P(x,y)))continue}// from a stretching hall, only follow doors on the moving side
      if(isEl&&di<0&&p.sd!==1&&!across(p))continue;
      if(mv.has(p)||el.has(p))continue;
      if(p.sd===1){mv.add(p);q.push(p)}else if(across(p)){el.add(p);q.push(p)}else if(isEl&&p.sd===0)continue;else return null}}
  if(!mv.size)return null;
  // nothing that moves may land on, or against, anything that stays
  const sh=r=>ax?[r[0],r[1]+s*k,r[2],r[3]]:[r[0]+s*k,r[1],r[2],r[3]];
  for(const o of mv)for(const p of rects)if(!mv.has(p)&&!el.has(p)&&p.ri!==o.ri&&near(sh(o.r),p.r,1))return null;
  if(s<0)for(const o of mv)if(lo(o.r)-k<2)return null;
  // the point map: on a moving room (or its walls) -> moves; on a stretching hall -> moves if on the moving side; else stays
  const has=(r,x,y,m)=>x>=r[0]-m&&x<r[0]+r[2]+m&&y>=r[1]-m&&y<r[1]+r[3]+m;
  const map=(x,y)=>{let f=null;for(const m of[0,1]){for(const o of mv)if(has(o.r,x,y,m)){f=1;break}if(f==null)for(const o of el)if(has(o.r,x,y,m)){f=inS(P(x,y))?1:0;break}
      if(f==null)for(const o of rects)if(!mv.has(o)&&!el.has(o)&&has(o.r,x,y,m)){f=0;break}if(f!=null)break}
    if(f==null)f=0;return f?(ax?[x,y+s*k]:[x+s*k,y]):[x,y]};
  const grow=r=>{const a=lo(r);if(ax){if(s<0)r[1]-=k;r[3]+=k}else{if(s<0)r[0]-=k;r[2]+=k}};
  let moved=0;for(const o of mv)moved+=o.r[2]*o.r[3];
  const apply=()=>{const mr=r=>{const[x,y]=map(r[0],r[1]);r[0]=x;r[1]=y};
    for(const d of L.doors){const[x,y]=map(d[0]+(d[3]?0:0),d[1]);d[0]=x;d[1]=y}
    for(const sd of L.stairs)mr(sd);for(const p of L.piles){const[x,y]=map(p[0],p[1]);for(const row of p[2]){const[a,b]=map(row[0],row[1]);row[0]=a;row[1]=b}p[0]=x;p[1]=y}
    for(const r of L.drop||[]){if(side(r)===2)grow(r);else mr(r)}
    for(const g of Object.values(L.grand||{}))if(Array.isArray(g))for(const r of g)mr(r);
    for(const key of['start','supply']){const[x,y]=map(Math.floor(L[key][0]),Math.floor(L[key][1]));L[key]=[x+L[key][0]%1,y+L[key][1]%1]}
    for(const o of mv)mr(o.r);for(const o of el)grow(o.r)};
  return{moved,map,apply}}
const L1MAIN={
 W:152,H:150,start:[82.5,138.3],supply:[66.5,136.5],
 // the nest-room candidates grow for the swarm: [id, wider, taller] by a stretch; [id, side, tiles] a wall moved out into empty ground
 grow:[['guard',10,10],['nave',0,10],['kitchen',10,12]],edge:[['servants','N',14],['servants','W',3]],
 // id, name, kind (hall|room), wall grade, role (for the fill later), wing, rot ring (0 none .. 3 heart), rects [x,y,w,h]
 rooms:[
  // the set piece, mirrored about x=82: entrance hall, its two halls and tower rooms; the great hall behind; the garden lobby and vestibule on the same axis
  ["hub","Entrance hall",'room','arena','entry','hub',0,[[57, 120, 51, 21], [57, 104, 13, 16], [95, 104, 13, 16]]],
  ["great","Great hall",'room','arena','arena','center',3,[[71, 74, 23, 45]]],
  ["hallW","West hall",'hall','chamber','connector','hub',0,[[44, 128, 12, 4]]],
  ["hallE","East hall",'hall','chamber','connector','hub',0,[[109, 128, 12, 4]]],
  // octagonal tower rooms: they hide the working castle; each opens only onto its two halls
  ["towerW","West tower",'room','bridge','quiet','hub',0,[[35, 125, 6, 10], [34, 126, 8, 8], [33, 127, 10, 6]]],
  ["towerE","East tower",'room','bridge','quiet','hub',0,[[124, 125, 6, 10], [123, 126, 8, 8], [122, 127, 10, 6]]],
  ["vest","Vestibule",'hall','chamber','approach','center',3,[[80, 62, 5, 11]]],
  ["lobby","Garden lobby",'room','arena','approach','center',2,[[66, 45, 33, 16]]],
  ["galW","West gallery",'hall','bridge','connector','rim',2,[[36, 56, 29, 5]]],
  ["galE","East gallery",'hall','bridge','connector','rim',2,[[100, 56, 29, 5]]],
  // west: the service side. One spine (household hall, servants' stair, service hall) behind the west tower
  ["hhall","Household hall",'hall','chamber','connector','household',2,[[36, 62, 4, 27]]],
  ["sstair","Servants' stair",'room','chamber','quiet','household',2,[[32, 90, 12, 8]]],
  ["serv","Service hall",'hall','chamber','connector','kitchen',1,[[36, 99, 4, 25]]],
  ["passage","Service passage",'hall','chamber','approach','kitchen',2,[[41, 99, 29, 4]]],
  ["servants","Servants' hall",'room','bridge','search','household',2,[[5, 57, 30, 21]]],
  ["laundry","Laundry",'room','chamber','quiet','household',2,[[21, 80, 14, 8]]],
  ["stores","Storerooms",'room','chamber','search','household',2,[[41, 66, 12, 14]]],
  ["kitchen","Kitchen",'room','bridge','search','kitchen',1,[[11, 99, 24, 22]]],
  ["pantry","Pantry",'room','chamber','search','kitchen',1,[[9, 89, 10, 9]]],
  ["larder","Larder",'room','chamber','search','kitchen',1,[[3, 105, 7, 11]]],
  ["scullery","Scullery",'room','chamber','quiet','kitchen',1,[[18, 122, 11, 9]]],
  // east: the guard side behind the east tower, and the chapel at the end of the east gallery
  ["ghall","Guard hall",'hall','chamber','connector','guard',1,[[125, 95, 4, 29]]],
  ["armory","Armory",'room','chamber','search','guard',1,[[111, 104, 13, 12]]],
  ["guard","Guardroom",'room','bridge','search','guard',1,[[130, 96, 28, 22]]],
  ["barracks","Barracks",'room','chamber','search','guard',1,[[159, 98, 11, 18]]],
  ["captain","Captain's room",'room','chamber','payoff','guard',1,[[142, 119, 12, 10]]],
  ["post","Guard post",'room','chamber','quiet','guard',1,[[122, 81, 10, 13]]],
  ["lpass","Chapel passage",'hall','chamber','connector','chapel',2,[[133, 84, 11, 4], [140, 71, 4, 13]]],
  ["balcony","Balcony",'room','chamber','quiet','guard',1,[[145, 82, 12, 8]]],
  ["nave","Chapel",'room','arena','search','chapel',2,[[130, 47, 46, 23], [176, 50, 3, 17], [179, 52, 3, 13], [182, 55, 2, 7]]],
  // the chapel's sacristy, off the nave's north wall by the choir: the chapel wing's cocoon room
  ["sacr","Sacristy",'room','chamber','quiet','chapel',3,[[157, 37, 9, 9]]]],
 // x, y, width, horizontal?, state ('spores' = an archway up the grand stairs, choked shut), message override
 doors:[[79,119,7,1,'barricade'],[79,141,7,1,'front'],
  [56,128,4,0,'open'],[43,128,4,0,'open'],[108,128,4,0,'open'],[121,128,4,0,'open'],
  [36,124,4,1,'open'],[125,124,4,1,'open'],
  [80,73,5,1,'open'],[80,61,5,1,'open'],[80,44,5,1,'barred',"The garden doors. Braced from the far side."],
  [65,56,5,0,'open'],[99,56,5,0,'open'],[36,61,4,1,'open'],[129,56,5,0,'open'],
  [36,89,4,1,'open'],[36,98,4,1,'open'],[35,64,4,0,'open'],[35,82,4,0,'open'],[40,70,4,0,'open'],[12,56,4,1,'barricade',"Barricaded with furniture. Solid."],
  [35,109,4,0,'open'],[12,98,3,1,'open'],[10,109,4,0,'open'],[21,121,3,1,'open'],[10,100,3,0,'barred',"The kitchen's courtyard door. Braced from outside."],
  [40,99,4,0,'open'],[70,99,4,0,'open'],
  [124,108,4,0,'open'],[129,104,4,0,'open'],[158,105,4,0,'open'],[146,118,4,1,'open'],[125,94,4,1,'open'],[132,84,4,0,'open'],[140,70,4,1,'open'],[144,84,4,0,'open'],[184,57,3,0,'sealed'],[160,46,3,1,'open']],
 // grand stairs, one each side of the great hall's doors: a south-facing flight up to a landing, then a flight turning outward to a corner landing under the archway
 grand:{plat:[[65,104,5,7],[95,104,5,7]],ledge:[],up:[[65,111,5,9],[95,111,5,9]],
   // the upper flight climbs west (left) or east (right) right under the hall's north wall, on into the dark; stone banisters a tile thick
   side:[[57,104,8,4,1],[100,104,8,4,2]],front:[[57,108,8,1],[100,108,8,1]],mass:[[57,109,7,6],[101,109,7,6]],drop:6,banister:[[64,109,1,11],[100,109,1,11]],foot:119.9,
   wells:[[57,104,8,4,61,-1],[100,104,8,4,104,1]]},
 // other stairs: x, y, w, h, direction, state (the crypt stair in the chapel's apse; the servants' stair up, choked with spores)
 stairs:[[178,57,3,3,'down','sealed'],[32,91,2,3,'up','spores']],
 // drops to the courtyard far below (none now: the galleries have glass windows)
 drop:[],
 // furniture piled against a door: door x, door y, rows of [x,y,len]
 piles:[[79,119,[[77,120,11],[78,121,9],[80,122,5]]],[12,56,[[10,57,8],[11,58,6]]]]};
fitLayout(L1MAIN);
