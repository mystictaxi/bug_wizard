// THE FLOODED CRYPT (#crypt, title button "Crypt"): stone passages (7 tiles wide, room for the great head) under the castle, the floor flooded throughout.
// levels/crypt.json gives the area and the look; cryptLayout carves it into a maze for this seed and writes the result back as an ordinary
// level (regions, start), so the builder (genL1) and the editor see what any other level file holds. Each region carries:
//   algae  'full' (scummed over from wall to wall) or 'edge' (a fringe along the walls)
// and the level a list of knee-deep sinks, deep: [[x,y,w,h],...] (where the dead will rise, later). Everywhere else is ankle deep.
// CRY (built after the level, cryptWater): per tile d (0 dry, 1 ankle, 2 knee) and alg (0 none, 1 edge, 2 full); drawn by cryptWaterDraw.
const L1CR=levelIn(/*@JSON levels/crypt.json@*/);let CRM=false,CRY=null;
// the maze: square junctions (cw tiles) on a grid px apart across and py apart down; the walls between are thick enough that a wall's
// face (4.4 tiles tall in the 3/4 view) stands over its own solid rock, never over the passage beyond it
const CRY_G={px:11,py:13,cw:7};/* py: 6 rows of rock between two passages, so a north wall stands its full chamber height and still leaves the passage behind it in sight *//* passages 7 tiles wide, so the great head fits down every one */
function cryptLayout(J){const A=J._area||(J._area=J.regions[0]),[ax,ay,aw,ah]=A.rects[0],rn=seedRng(((mapSeed||7)*7919+13)|0),ri=n=>Math.floor(rn()*n);
  const{px,py,cw}=CRY_G,nx=Math.floor((aw-cw)/px)+1,ny=Math.floor((ah-cw)/py)+1,NC=nx*ny,cx=i=>ax+i*px,cy=j=>ay+j*py;
  // a spanning maze (depth first), then loops: most dead ends joined on, and a few extra links, so it is a warren rather than a tree
  const link=new Set(),key=(a,b)=>a<b?a+','+b:b+','+a,nb=c=>{const i=c%nx,j=(c/nx)|0,o=[];if(i>0)o.push(c-1);if(i<nx-1)o.push(c+1);if(j>0)o.push(c-nx);if(j<ny-1)o.push(c+nx);return o};
  {const seen=new Uint8Array(NC),st=[0];seen[0]=1;while(st.length){const c=st[st.length-1],o=nb(c).filter(n=>!seen[n]);if(!o.length){st.pop();continue}const n=o[ri(o.length)];seen[n]=1;link.add(key(c,n));st.push(n)}}
  const deg=c=>nb(c).filter(n=>link.has(key(c,n))).length;
  for(let c=0;c<NC;c++)if(deg(c)===1&&rn()<.6){const o=nb(c).filter(n=>!link.has(key(c,n)));if(o.length)link.add(key(c,o[ri(o.length)]))}
  for(let q=0;q<Math.round(NC*.06);q++){const c=ri(NC),o=nb(c).filter(n=>!link.has(key(c,n)));if(o.length)link.add(key(c,o[ri(o.length)]))}
  // rooms: blocks of junctions opened into one room, never at the start. First the flooded halls (owner, Dec 10: bigger rooms in the maze,
  // ghoul swarms in them, small columns to weave round): two blocks of 3x2 or 2x3 junctions (23 x 15 or 14 x 25 tiles), away from the
  // start; then the burial chambers, 2x2 (14 x 15). A room never touches another
  const S0=(nx>>1)+(ny-1)*nx/* the way in: the choir's north door comes up into the bottom row's middle junction */,sd=c=>Math.abs(c%nx-S0%nx)+Math.abs(((c/nx)|0)-(ny-1)),tomb=new Int16Array(NC).fill(-1),blk=[],put=(iw,jh,kind,far,mid)=>{for(let tr=0;tr<300;tr++){const i=mid&&!tr?Math.round((nx-iw)/2):ri(nx-iw+1),j=mid&&!tr?Math.floor((ny-jh)/2):ri(ny-jh+1),cs=[];for(let b=0;b<jh;b++)for(let a=0;a<iw;a++)cs.push(i+a+(j+b)*nx);
      if(cs.some(c=>sd(c)<far)||cs.some(c=>tomb[c]>=0||c===S0||nb(c).includes(S0)||nb(c).some(n=>tomb[n]>=0&&!cs.includes(n))))continue;const t=blk.length;for(const c of cs)tomb[c]=t;blk.push({i,j,iw,jh,kind});
      for(const c of cs)for(const n of nb(c))if(cs.includes(n))link.add(key(c,n));return true}return false};
  /* the head's chamber: a 2x2 block of junctions opened into one plain room across the middle rows, a column off the way in either side
     (never next to it), open to the maze on every side, so the head lies out in the open with room all round it (skullSpots) */
  {const i0=nx>>1,j=Math.max(0,(ny>>1)-1),sides=rn()<.5?[i0-2,i0+1]:[i0+1,i0-2];for(const i of sides){if(i<0||i+2>nx)continue;
      const cs=[i+j*nx,i+1+j*nx,i+(j+1)*nx,i+1+(j+1)*nx];if(cs.some(c=>c===S0||nb(c).includes(S0)))continue;const t=blk.length;for(const c of cs)tomb[c]=t;blk.push({i,j,iw:2,jh:2,kind:'lair'});
      for(const c of cs)for(const n of nb(c))link.add(key(c,n))/* every side open */;break}}
  {const wide=rn()<.5;put(wide?3:2,wide?2:3,'swarm',4)}/* one ghoul hall; the great head has no room of its own: it hunts you through the passages */
  // side rooms: blank rock in the maze opened into furnished rooms you can step into, each through one narrow doorway (3 tiles:
  // the great head can't follow). Every other way out of the block is walled back up, then the maze is rejoined wherever that cut it off
  const nR0=blk.length;for(let q=0;q<3;q++)put(2,1,'room',3)||put(1,2,'room',3)||put(1,1,'room',2);const inRm=c=>tomb[c]>=0&&blk[tomb[c]].kind==='room',door=new Set();
  for(let t=nR0;t<blk.length;t++)for(const s of[...link]){const[a,b]=s.split(',').map(Number);if((tomb[a]===t)!==(tomb[b]===t))link.delete(s)}
  {const reach=()=>{const sn=new Uint8Array(NC),st=[S0];sn[S0]=1;while(st.length){const c=st.pop();for(const n of nb(c))if(!sn[n]&&!inRm(n)&&link.has(key(c,n))){sn[n]=1;st.push(n)}}return sn};
    for(let g=0;g<NC;g++){const sn=reach();let fix=false;for(let c=0;c<NC&&!fix;c++){if(sn[c]||inRm(c))continue;for(const n of nb(c))if(sn[n]&&!inRm(n)){link.add(key(c,n));fix=true;break}}if(!fix)break}
    for(let q=0;q<3;q++)put(2,2,'tomb',0)/* the statue halls, once the rooms have their places */;
    const sn=reach();for(let t=nR0;t<blk.length;t++){if(blk[t].kind!=='room')continue;const B=blk[t],o=[];for(let b=0;b<B.jh;b++)for(let a=0;a<B.iw;a++){const c=B.i+a+(B.j+b)*nx;for(const n of nb(c))if(sn[n]&&!inRm(n))o.push([c,n])}
      if(!o.length){B.dead=1;continue}const[c,n]=o[ri(o.length)];link.add(key(c,n));door.add(key(c,n));B.door=[c,n]}}
  // regions: the rooms, each junction, each passage between two junctions (4 or 5 tiles wide)
  const R=[],alg=()=>rn()<.38?'full':'edge',base={grade:'chamber',role:'crypt',wing:'crypt',rot:0,floor:A.floor||'flag'},cols=[];let nT=0,nS=0;
  const RN={cellar:'Supply room'},rk=['cellar']/* every room off the maze is a supply room (the abbey's own rooms are laid by hand, J.abbey) */;let nM=0;
  blk.forEach(B=>{const rect=[cx(B.i),cy(B.j),(B.iw-1)*px+cw,(B.jh-1)*py+cw];if(B.kind==='lair'){R.push(Object.assign({id:'lair',name:'Chamber',kind:'room',rects:[rect],algae:'edge'},base));return}if(B.kind==='tomb'){R.push(Object.assign({id:'tomb'+(++nT),name:'Statue hall',kind:'room',rects:[rect],algae:'edge'},base));return}
    if(B.kind==='room'){if(B.dead)return;const k=rk[nM%rk.length],[c,n]=B.door,ox=cx(n%nx)+cw/2,oy=cy((n/nx)|0)+cw/2;R.push(Object.assign({id:'room'+(++nM),name:RN[k],kind:'room',rects:[rect],algae:k==='cellar'?'full':'edge',mk:k,out:0,dout:[ox,oy]/* the open junction outside its door */},base));return}
    R.push(Object.assign({id:'swarm'+(++nS),name:'Flooded hall',kind:'room',rects:[rect],algae:'full'/* scummed over from wall to wall (owner) */},base));
    // columns to weave round (owner: as tall as the walls, and few): two lines along the hall's length, 6 tiles apart, centred, 4 clear
    // of the walls (cryptCols places them)
    const[x,y,w,h]=rect,line=(L,n0)=>{const n=Math.floor((L-9)/6)+1,o=Math.floor((L-1-(n-1)*6)/2);return[...Array(n)].map((_,q)=>n0+o+q*6)};
    if(w>=h){for(const yy of[y+4,y+h-5])for(const xx of line(w,x))cols.push([xx,yy,1,4.4,'pier'])}else for(const xx of[x+4,x+w-5])for(const yy of line(h,y))cols.push([xx,yy,1,4.4,'pier'])});
  const cAlg=new Array(NC).fill(null);
  for(const s of link){const[a,b]=s.split(',').map(Number);if(tomb[a]>=0&&tomb[a]===tomb[b])continue;const ia=a%nx,ja=(a/nx)|0,hz=b===a+1,w=cw,off=0,ag=alg();
    if(door.has(s)){const r=hz?[cx(ia)+cw,cy(ja)+2,px-cw,3]:[cx(ia)+2,cy(ja)+cw,3,py-cw];R.push(Object.assign({id:'door'+ia+'_'+ja+(hz?'e':'s'),name:'Doorway',kind:'hall',rects:[r],algae:'edge'},base));continue}
    const r=hz?[cx(ia)+cw,cy(ja)+off,px-cw,w]:[cx(ia)+off,cy(ja)+cw,w,py-cw];R.push(Object.assign({id:'p'+ia+'_'+ja+(hz?'e':'s'),name:'Passage',kind:'hall',rects:[r],algae:ag},base));
    for(const c of[a,b])if(ag==='full'&&rn()<.7)cAlg[c]='full'}
  for(let c=0;c<NC;c++){if(tomb[c]>=0)continue;const i=c%nx,j=(c/nx)|0;R.push(Object.assign({id:'c'+i+'_'+j,name:'Passage',kind:'hall',rects:[[cx(i),cy(j),cw,cw]],algae:cAlg[c]||'edge'},base))}
  /* no knee-deep sinks (owner, Dec 10: get rid of the deeper squares); the code still reads J.deep if a level lists some */
  /* the abbey: the hand-laid south half, as the level file gives it, and the cloister's arcade (piers round the garth, 5 apart) */
  for(const a of J.abbey||[])R.push(Object.assign({},base,{role:'abbey',wing:'abbey',grade:'chamber'},a));
  {const c=(J.abbey||[]).find(a=>a.id==='ab_cloister');if(c){const[x,y,w,h]=c.rects[0],m=x+w/2;/* the cloister: a hall of piers 4 apart all through it, the walk from the refectory to the church doors kept clear down the middle */for(let yy=y+3;yy<y+h-2;yy+=4)for(const dx of[-8,-4,4,8])cols.push([Math.floor(m)+dx,yy,1,4.4,'pier'])/* centred on the church doors (3 wide, the cloister one wider to match) *//* mirrored about the walk: two clear tiles from each side wall to the outer piers, as in the scriptorium */}}
  {const c=(J.abbey||[]).find(a=>a.id==='ab_nave');if(c){const[x,y,w,h]=c.rects[0];/* the nave: a line of piers down each side, outside the pews, between them and the side aisles (mirrored about the middle aisle) */for(let yy=y+4;yy<y+h-2;yy+=8)for(const xx of[x+2,x+w-3])/* three a side, evenly spaced */cols.push([xx,yy,1,4.4,'pier'])}}
  {const c=(J.abbey||[]).find(a=>a.id==='ab_gate');if(c){const[x,y,w]=c.rects[0],m=x+w/2;/* the gatehouse: two piers, one either side of the way up the middle */for(const dx of[-5,4])cols.push([Math.round(m+dx),y+3,1,4.4,'pier'])}}
  {const c=(J.abbey||[]).find(a=>a.id==='ab_court');if(c){const[x,y,w,h]=c.rects[0];/* the scriptorium: piers, desks, piers on both sides of the walk */const m=Math.round(x+w/2);for(const yy of[y+3,y+h-4])for(const xx of[m-14,m-3,m+2,m+13])cols.push([xx,yy,1,4.4,'pier'])/* each side: a pair of piers, the desks (books centred over them), a pair of piers by the walk, two clear tiles between each pair and the desks */}}
  J.regions=R;J.deep=[];J.cols=cols;levelIn(J);return J}
// the statue halls: stone monks at prayer on plinths (2x2 tiles) in two rows of two, on the
// chamber's axes (a lane 4 tiles wide down the middle, 3 round the walls), and the dead lie about in the water as skeletons in the player's proportions (big skull, short body: ch, as the forest's)
// the boost chests (stone) are only in the side rooms (cryptRooms); each hides an orb (cryptChestOrbs, at reset). Walk into one and you
// shove its lid aside (cryptChestTick): the orb rises
function cryptChests(){const out=[];L1.chests=out;L1.flot=null;cryptRooms(out);cryptAbbey()}
/* the abbey (the hand-laid south half): its tiles go in L1.rmMask too, so the great head never comes out of its maze; its rooms are
   furnished as they were left; its two doors are hung. L1.abR(x,y) names the abbey region a tile is in (or null) */
function J0start(){return L1.start||[P.x,P.y]}
function cryptAbbey(){const M=L1.rmMask,AB=new Int16Array(N).fill(-1),regs=L1.regions.filter(r=>r.role==='abbey');L1.abMask=AB;
  regs.forEach((r,q)=>{for(const[x,y,w,h]of r.rects)for(let b=0;b<h;b++)for(let a=0;a<w;a++){const k=x+a+(y+b)*W;AB[k]=q;if(M)M[k]=1}});
  L1.abR=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*W;return k>=0&&k<N&&AB[k]>=0?regs[AB[k]].id:null};
  const RR=id=>{const r=regs.find(q=>q.id===id);return r?r.rects[0]:null},free=(x,y)=>{const k=x+y*W;if(!(x>0&&y>0&&x<W-1&&y<H-1&&!solid[k]&&AB[k]>=0))return false;/* never in front of a way through: two tiles clear of any other room's floor */
      for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const j=k+a+b*W;if(j>=0&&j<N&&AB[j]!==AB[k]&&solid[j]!==1&&!(AB[j]<0&&(solid[j]||0)!==0&&solid[j]!==2))return false}return true},
    put=(x,y,f,v,d)=>{if(!free(x,y))return false;const k=x+y*W;solid[k]=v;furn[k]=f;fdir[k]=d||0;return true},run=(x,y,n,f,v,d)=>{let any=0;for(let q=0;q<n;q++)any|=put(x+q,y,f,v,d);return any},
    block=(x,y,w2,h2,f,v)=>{for(let b=0;b<h2;b++)for(let a=0;a<w2;a++)if(!free(x+a,y+b))return false;for(let b=0;b<h2;b++)for(let a=0;a<w2;a++)put(x+a,y+b,f,v);return true},
    cover=(x,y,w2,h2,f)=>{for(let b=0;b<h2;b++)for(let a=0;a<w2;a++)if(!free(x+a,y+b))return null;/* a piece drawn whole, like the castle's big beds */
      const c={id:covers.length,x,y,w:w2,h:h2,f,nest:null,tiles:[],left:0,loot:null,lair:false,emitT:-99,gone:false};for(let b=0;b<h2;b++)for(let a=0;a<w2;a++){const k=x+a+(y+b)*W;solid[k]=2;furn[k]=f;coverOf[k]=c.id;c.tiles.push(k)}c.left=c.tiles.length;covers.push(c);return c};
  const cot=(x,y)=>{const c=cover(x,y,2,2,FT.BIGBED);if(c)c.cot=1;return c};
  L1.candles=[];const cand=()=>{}/* no candle stands in the monastery: too hard to see in the dark (the high altar's candles are its own) */;
  // the doors. The church's cloister door: iron-bound, it can't burn, and it is barred on the church side (lift the bar from inside).
  // The dormitory's night passage: a wooden door, locked: burn it
  {const r=RR('ab_iron');if(r){const dy=r[1]+r[3]-1/* hung in the cloister's north wall, at the passage's south end, so the cloister sees the great doors */,d=wdPlace(r[0],dy,r[2],{sw:-1,pal:'church'});d.iron=1;{/* the church's south wall stands as high as the upgrade room's (its door is that room's tall door) */for(let xx=r[0]-14;xx<r[0]+r[2]+14;xx++)for(let yy=dy;yy<=dy;yy++){const k=xx+yy*W;/* the face only: the passage's side walls stay low, or their tops stood up over the nave's floor */if(k>=0&&k<N&&solid[k]===1&&wallH[k]>0)wallH[k]=Math.max(wallH[k],6.4)}const wh=wallH[(r[0]-1)+dy*W]||4;d.h=80;d.rise=22/* exactly the upgrade room's tall arched door (3 wide, 80 high) */;d.fitted=1;d.fill=Math.max(wh*16+16,d.h+12)/* the wall carried over it */}/* the church's great doors: shaped as the template fits an arched doorway */d.lc=null;d.bar=-1/* barred on its north side: opens only from there */;d.out=[r[0]+r[2]/2,dy-.55];L1.ironDoor=d}}
  cryptSecretSet();
  {const r=RR('ab_nightn');if(r){const d=wdPlace(r[0],r[1]+r[3]-1,r[2],{locked:1,sw:-1});d.burn=[r[0]+r[2]/2,r[1]+r[3]+2.2];L1.nightDoor=d}}
  // the choir: candle stands either side of the north door, the stalls down both walls
  {const r=RR('ab_choir');if(r){const[x,y,w,h]=r,m=Math.round(x+w/2)-3;L1.altar=null;/* the high altar on its stepped stage, a walk left behind it to the north wall (the false wall opens behind the altar) */{const c=cover(m,y+4,7,2,FT.HALTAR);if(c){L1.altar={x:m+3.5,y:y+4.6};/* its block and cross stand up over the two rows behind it: those are solid too, so no one goes in behind and vanishes (a one-row walk stays along the north wall) */for(let b=1;b<4;b++)for(let a=0;a<7;a++){const k=m+a+(y+b)*W;if(solid[k]&&solid[k]!==11)continue;solid[k]=2;furn[k]=FT.HALTAR;coverOf[k]=c.id;c.tiles.push(k)}c.left=c.tiles.length}}const pn=Math.floor((w-6)/2)-1;for(let q=11;q<h-1;q+=2){run(x+2,y+q,pn,FT.PEW,2,0);run(x+w-2-pn,y+q,pn,FT.PEW,2,0)}/* pews in its south half, facing north to the altar end; the dead stand in the north */}}
  // the nave: rows of pews facing north to the altar, in fours either side of one clear aisle down the middle from the doors to the choir,
  // the piers outside them, then a side aisle along each wall (the west one to the bell tower); a cross aisle halfway; one clear row
  // between every pew so you (and the dead) weave between them
  {const r=RR('ab_nave');if(r){const[x,y,w,h]=r,PW=(a,b)=>{const k=a+b*W;if(a<=x||a>=x+w-1||solid[k])return;put(a,b,FT.PEW,2,0)};
    for(const dy of[3,5,7,9,13,15,17,19])if(dy<h-3)for(let a=0;a<4;a++){PW(x+4+a,y+dy);PW(x+w-5-a,y+dy)}}}
  // the refectory: two long tables down its length in sections, laid for a meal, chairs along both sides facing in
  {const r=RR('swarm_ref');if(r){const[x,y,w,h]=r;for(const tx of[x+3,x+w-5])for(let ty=y+3;ty+6<=y+h-3;ty+=9){if(!block(tx,ty,2,6,FT.TABLE,2))continue;for(let b=0;b<6;b++){feast[tx+(ty+b)*W]=feast[tx+1+(ty+b)*W]=1;/* a chair every other place, staggered across the table, so there's room between them */if(b%2===0)put(tx-1,ty+b,FT.CHAIR,2,1);else put(tx+2,ty+b,FT.CHAIR,2,3)}}cand(x+1,y);cand(x+w-2,y)}}
  // the kitchen: a cauldron, barrels, sacks
  {const r=RR('ab_kitchen');if(r){const[x,y,w,h]=r,K=(a,b,f,v,d)=>{const k=x+a+(y+b)*W;if((solid[k]&&solid[k]!==11)||AB[k]<0||a<2&&b>=2&&b<=7)return false;solid[k]=v;furn[k]=f;fdir[k]=d||0;return true}/* the way in from the refectory (west) kept clear */;
    for(let a=2;a<6;a++)K(a,0,FT.SHELF,2);K(w-4,0,FT.OVEN,10);K(w-3,0,FT.OVEN,10);K(w-2,1,FT.CAULD,10);/* shelves of crocks, the bread oven, the great pot */
    for(let b=0;b<2;b++)for(let a=0;a<3;a++)K(4+a,3+b,FT.TABLE,2);K(5,6,FT.BLOCK,2);/* the prep table, the chopping block */
    K(w-1,4,FT.SACK,2);K(w-1,5,FT.SACK,2);K(w-1,6,FT.SACK,2);K(2,h-1,FT.BARREL,3);K(3,h-1,FT.BARREL,3);K(w-2,h-1,FT.CRATE,2);K(w-1,h-1,FT.BARREL,3)}}
  // the dormitory: the brothers' beds out in the floor, not along the walls, in staggered rows, so the way through winds between them
  {const r=RR('ab_dorm');if(r){const[x,y,w,h]=r,m=Math.round(x+w/2);/* two straight columns of three beds, either side of the middle walk */for(const b of[3,9,15])for(const dx of[-5,3])if(cot(m+dx,y+b)){const nx=dx<0?m+dx-1:m+dx+2;if(put(nx,y+b,FT.NSTAND,2,0))L1.candles.push({x:nx+.5,y:y+b+.5})}/* a nightstand at the head of each bed, on its outer side, a candle burning on it */}}
  // the chapter house: the brothers met round the dead abbot on his bier (laid below): short stalls and benches drawn up round it, out in the floor,
  // nothing along the walls, and no long benches
  {const r=RR('ab_chapter');if(r){const[x,y,w,h]=r,cx=x+Math.floor(w/2)-1,cy=y+Math.floor(h/2)-1/* the bier's corner */;
    run(cx,cy+5,3,FT.PEW,2,0)/* south, facing north to it */;for(let b=-1;b<1;b++){put(cx-3,cy+b,FT.PEW,2,1);put(cx+5,cy+b,FT.PEW,2,3)}/* either side, end-on, facing it (the north door's way in kept clear) */;}}
  // the gatehouse: pews dragged in and left at odd angles; the porter's lodge off it, his table and chair, and his candle still burning
  {/* set against walls and the room's own edges on purpose, so not held to the doorway clearance */const P2=(x,y,f,v,d)=>{const k=x+y*W;if((solid[k]&&solid[k]!==11)||AB[k]<0)return false;solid[k]=v;furn[k]=f;fdir[k]=d||0;return true};
  {const r=RR('ab_gate');if(r){/* no barricade (it didn't read): a few pews shoved about at odd angles, the way up the middle left clear; boards float in the flood */
    const[x,y]=r,st=J0start(),PW=(a,b,d)=>{if(Math.abs(a+.5-st[0])<2.6&&Math.abs(b+.5-st[1])<2.6)return;P2(a,b,FT.PEW,2,d)};
    /* one hall, its south wall straight out from the entrance notch both ways: the pews set back against its outer walls (west, east, and the
       south wall either side of the way in), nothing else on the floor but the two piers and the debris afloat */
    for(const[a,b,n,d]of[[0,1,4,1],[17,1,4,3],[2,6,4,0],[12,6,4,0]])for(let q=0;q<n;q++)PW(x+a+(d===0?q:0),y+b+(d===0?0:q),d)}}}
  // the scriptorium, by the gate: rows of sloped writing desks either side of the walk up the middle, each with its stool, facing north to
  // the light; shelves of books along the north wall. The books are in the water now (crypt-flotsam.js)
  {const r=RR('ab_court');if(r){const[x,y,w,h]=r,m=Math.round(x+w/2)/* the walk's middle line (between tiles m-1 and m) */;for(const dx of[-11,-7,5,9])for(let b=2;b+1<=h-2;b+=3){const dxx=m+dx;/* mirrored about the walk */
      if(run(dxx,y+b,2,FT.DESK,2,0))put(dxx+(dx<0?1:0),y+b+1,FT.CHAIR,2,0)}
    /* no bookcases here: the library has them */}}
  // the library, off the alley's west side (the way in is its east wall's middle): tall bookcases on the north wall, free-standing book stacks in its west half to weave between,
  // two rows of two out in the room, mirrored, the aisles between them clear
  {const r=RR('ab_library');if(r){const[x,y,w,h]=r;run(x+2,y,4,FT.BOOKCASE,2,0);run(x+8,y,4,FT.BOOKCASE,2,0)/* tall cases on the north wall */;for(const b of[4,8])for(const a of[2,8])run(x+a,y+b,4,FT.BSTACK,2,0)/* no desks: free-standing stacks out in the room, two rows of two, all four tiles long, mirrored, two-tile aisles round them (the room is 14 wide so the east ones clear the door) */}}
  // the chapter house: a dead brother laid out on a bier in the middle, as if for a funeral no one came to
  {const r=RR('ab_chapter');if(r){const[x,y,w,h]=r;block(x+Math.floor(w/2)-1,y+Math.floor(h/2)-1,3,3,FT.BIER,2)}}
  // boosts before the maze: a chest in the chapter house and one in the dormitory, set against the north wall where it is clear (their orbs: cryptChestOrbs)
  for(const id of['ab_chapter','ab_dorm']){const r=RR(id);if(!r)continue;const[x,y0,w,h]=r;let sp=[],y=y0;for(let b=0;b<Math.min(4,h-2)&&!sp.length;b++){y=y0+b;for(let a=1;a<w-2;a++)if(free(x+a,y)&&free(x+a+1,y)&&!solid[x+a+(y+1)*W]&&!solid[x+a+1+(y+1)*W])sp.push(x+a)}if(!sp.length)continue;
    const cx=sp[Math.floor(Math.random()*sp.length)],ks=[cx+y*W,cx+1+y*W];for(const k of ks){solid[k]=2;furn[k]=FT.CHEST;fdir[k]=1}L1.chests.push({x:cx,y,ks,t:0})}
  // the cloister: a stone monk at prayer at each corner of the walks
  const cb=(()=>{const c=regs.find(q=>q.id==='ab_cloister');if(!c)return null;const xs=c.rects.map(r=>r[0]),ys=c.rects.map(r=>r[1]),x0=Math.min(...xs),y0=Math.min(...ys);return[x0,y0,Math.max(...c.rects.map(r=>r[0]+r[2]))-x0,Math.max(...c.rects.map(r=>r[1]+r[3]))-y0]})();
  {if(cb){const[x,y,w,h]=cb;/* no statues: they read badly */}}
  // the cloister: candles still burning along the walks (someone keeps them)
  /* either side of the church door, and halfway down the east and west walks */{if(cb){const[x,y,w,h]=cb,m=Math.floor(x+w/2);for(const[a,b]of[[m-5,y],[m+4,y],[x+1,y+(h>>1)],[x+w-2,y+(h>>1)]])cand(a,b)}}}
/* the side rooms, furnished as a monastery's (the castle's own furniture), the boost chests hidden among it: a chest in two of them, against the
   north wall. The doorway and a lane in from it stay clear. L1.rmMask marks every room and doorway tile (room number + 1): the great head never
   goes in */
function cryptRooms(chests){const M=L1.rmMask=new Uint8Array(N),rooms=L1.regions.filter(r=>/^room/.test(r.id)),clr=new Uint8Array(N);
  L1.regions.forEach(r=>{if(!/^(room|door)/.test(r.id))return;const[x,y,w,h]=r.rects[0];for(let b=0;b<h;b++)for(let a=0;a<w;a++)M[x+a+(y+b)*W]=1});
  rooms.forEach((r,q)=>{const[x,y,w,h]=r.rects[0];for(let b=0;b<h;b++)for(let a=0;a<w;a++)M[x+a+(y+b)*W]=q+2});
  L1.regions.forEach(r=>{if(!/^door/.test(r.id))return;const[x,y,w,h]=r.rects[0];for(let b=-2;b<h+2;b++)for(let a=-2;a<w+2;a++){const xx=x+a,yy=y+b;if(xx>=0&&yy>=0&&xx<W&&yy<H)clr[xx+yy*W]=1}});
  const free=(x,y)=>{const k=x+y*W;return x>0&&y>0&&x<W-1&&y<H-1&&!solid[k]&&!clr[k]&&M[k]>1},put=(x,y,f,v,d)=>{if(!free(x,y))return false;const k=x+y*W;solid[k]=v;furn[k]=f;fdir[k]=d||0;return true},
    run=(x,y,n,f,v,d)=>{for(let q=0;q<n;q++)if(!free(x+q,y))return false;for(let q=0;q<n;q++)put(x+q,y,f,v,d);return true},block=(x,y,w2,h2,f,v)=>{for(let b=0;b<h2;b++)for(let a=0;a<w2;a++)if(!free(x+a,y+b))return false;for(let b=0;b<h2;b++)for(let a=0;a<w2;a++)put(x+a,y+b,f,v);return true};
  /* a doorway that runs north-south is shut by a wooden door across it, at the room's end (the door template, wdPlace): it swings into the
     room (three tiles wide, so two leaves); some are locked and must be burnt down. L1.rdoors lists them, with a spot outside to burn from
     (the bot's, burn) */
  L1.rdoors=[];const DR=[];L1.regions.forEach(r=>{if(!/^door.*s$/.test(r.id))return;const[x,y,w,h]=r.rects[0],up=M[x+1+(y-1)*W]>1,dy=up?y:y+h-1,ks=[];for(let a=0;a<w;a++){const k=x+a+dy*W;if(solid[k])return;ks.push(k)}DR.push([x,dy,w,up])});
  {const n=DR.length,lk=shuffle(DR.map((_,q)=>q)).slice(0,Math.max(n>1?1:0,Math.round(n*.4)))
   DR.forEach(([x,dy,w,up],q)=>{const d=wdPlace(x,dy,w,{locked:lk.includes(q),sw:up?-1:1});d.burn=[x+w/2,up?dy+3.2:dy-2.2];L1.rdoors.push(d)})}
  const withChest=rooms.map((_,q)=>q).sort(()=>Math.random()-.5).slice(0,2);
  rooms.forEach((r,q)=>{const[x,y,w,h]=r.rects[0],mx=x+(w>>1);
    if(r.mk==='chapel'){run(mx-1,y,3,FT.ALTAR,2);for(const py of[y+3,y+5]){run(x+2,py,4,FT.PEW,2);run(x+w-6,py,4,FT.PEW,2)}}
    else if(r.mk==='scriptorium'){for(let a=1;a<w-1;a+=5)run(x+a,y,3,FT.SHELF,2);for(const tx of[x+3,x+w-6])if(block(tx,y+3,3,1,FT.TABLE,2)){put(tx,y+2,FT.CHAIR,2,2);put(tx+2,y+4,FT.CHAIR,2,0)/* one each side, at opposite ends */}put(x+1,y+h-2,FT.CANDST,2)}
    else if(r.mk==='dormitory'){for(let a=1;a<w-1;a+=3)block(x+a,y,1,2,FT.BED,2);put(x+w-2,y+h-2,FT.STABLE,2);put(x+1,y+h-2,FT.STABLE,2)}
    else{/* the cellar */block(x+1,y+1,2,2,FT.BARREL,3);block(x+w-3,y+1,2,2,FT.BARREL,3);block(x+w-3,y+h-3,2,2,FT.CRATE,2);put(mx,y+1,FT.CAULD,2);run(x+4,y,4,FT.SHELF,2)}
    if(withChest.includes(q)){/* then the chest, against the north wall in a gap the furniture left */const sp=[];for(let a=1;a<w-2;a++)if(free(x+a,y)&&free(x+a+1,y))sp.push(x+a);if(sp.length){const cx=sp[Math.floor(Math.random()*sp.length)],ks=[cx+y*W,cx+1+y*W];for(const k of ks){solid[k]=2;furn[k]=FT.CHEST;fdir[k]=1}chests.push({x:cx,y,ks,t:0})}}})}
/* a rainbow bug always lives in the side chapel: it flutters about the room and never leaves it, until caught */
function cryptChapelBug(){const r=L1.regions.find(q=>q.id==='ab_nave');if(!r)return;const[x,y,w,h]=r.rects[0];for(let k=0;k<60;k++){const bx=x+1+Math.random()*(w-2),by=y+1+Math.random()*(h-2);if(isSolid(Math.floor(bx),Math.floor(by)))continue;rainbows.push({x:bx,y:by,life:1e9,fa:Math.random()*6.283,ph:rnd(0,6),home:[x+.4,y+.6,x+w-.4,y+h-.3]});return}}
/* and some hidden in the abbey's things (a barrel, a sack, a shelf of books): nothing shows till it burns (d.hid) */
function cryptAbbeyOrbs(){if(!L1.abR)return;const pool=Object.keys(MODS),HIDE=new Set([FT.BARREL,FT.CRATE,FT.SACK,FT.SHELF,FT.BOOKCASE,FT.BSTACK]),by={};
  for(let k=0;k<N;k++){if(!HIDE.has(furn[k])||solid[k]!==2&&solid[k]!==3)continue;const id=L1.abR(k%W+.5,((k/W)|0)+.5);if(!id||!/^ab_(kitchen|court|chapter|dorm|lodge)$/.test(id))continue;(by[id]||(by[id]=[])).push(k)}
  const ids=Object.keys(by);shuffle(ids);ids.slice(0,3).forEach((id,q)=>{const ks=by[id],k=ks[Math.floor(Math.random()*ks.length)];drops.push({x:k%W+.5,y:((k/W)|0)+.6,kind:'mod',mod:pool[Math.floor(Math.random()*pool.length)],grp:'ab'+q,cache:1,hid:[k],life:1e9,ph:Math.random()*6.283,rise:0})})}
function cryptChestOrbs(){const pool=Object.keys(MODS);(L1.chests||[]).forEach((c,q)=>{c.t=0;if(furn[c.ks[0]]!==FT.CHEST)return;drops.push({x:c.x+1,y:c.y+.75,kind:'mod',mod:pool[Math.floor(Math.random()*pool.length)],grp:'ch'+q,cache:1,hid:c.ks.slice(),life:1e9,ph:Math.random()*6.283,rise:0})})}
// shove a chest open: lean on it (pressed against any side of it) for a moment; the lid scrapes off and the orb inside rises
function cryptChestTick(dt){if(state!=='play')return;for(const c of L1.chests||[]){if(furn[c.ks[0]]!==FT.CHEST)continue;const dx=Math.max(c.x-P.x,0,P.x-(c.x+2)),dy=Math.max(c.y-P.y,0,P.y-(c.y+1));
    if(Math.hypot(dx,dy)<.62&&Math.hypot(P.inx||0,P.iny||0)>.3){c.t+=dt;if(c.t>.35){for(const k of c.ks)furn[k]=FT.CHESTO;sfx('crack');shake=Math.max(shake,.12);burst(c.x+1.6,c.y+.6,10,'#2c367a',3);for(const d of drops)if(d.hid&&d.hid.some(k=>c.ks.includes(k))){const cx=Math.min(c.x+1.6,Math.max(c.x+.4,P.x)),cy=Math.min(c.y+.6,Math.max(c.y+.4,P.y)),dx=P.x-cx,dy=P.y-cy,l=Math.hypot(dx,dy)||1;d.hid=null;d.rise=0;d.x=cx+dx/l*.9;d.y=cy+dy/l*.9}/* it comes out on his side, never into the wall behind */}}else c.t=Math.max(0,c.t-dt*2)}}
/* the maze is a charnel: heaps of the dead's bones at the foot of its walls (most under the tall north faces, a few against the sides) and loose
   bones and skulls lying all over its floor; the abbey keeps none */
/* the maze's south edge: where the long hall from the choir comes into it */function cryptMazeY(){const r=(L1.regions||[]).find(q=>q.id==='ab_north');return r?r.rects[0][1]:0}
const CRY_BONES={MOUND:.7/* the chance a corner gets a great heap */,MGAP:10,SPILL:80/* floor tiles to one heap you can knock over */,SGAP:6,LOOSE:9/* floor tiles to one loose lot */};
function cryptBones(){const MZ=cryptMazeY();L1.bonePiles=[];if(!MZ)return;const fl=k=>{const x=k%W,y=(k/W)|0;return x>1&&y>1&&x<W-2&&y<MZ&&!solid[k]&&!(L1.abR&&L1.abR(x+.5,y+.5))},near=(x,y,r)=>bones.some(o=>Math.hypot(o.x-x,o.y-y)<r),fx=()=>Math.random()<.5?1:-1;
  const ks=[];for(let k=0;k<N;k++)if(fl(k))ks.push(k);shuffle(ks);
  /* the corners: the biggest heaps, packed in where two walls meet; they topple like every other heap (crypt-flotsam.js) */
  for(const k of ks){const x=k%W,y=(k/W)|0;if(solid[k-W]!==1)continue;const sd=solid[k-1]===1?1:solid[k+1]===1?-1:0;if(!sd||Math.random()>CRY_BONES.MOUND)continue;const x0=sd>0?x:x-2,cx=x0+1.5,cy=y+1.1;
    let ok=1;for(let b=0;b<2&&ok;b++)for(let a=0;a<3;a++)if(!fl(x0+a+(y+b)*W))ok=0;if(!ok||L1.bonePiles.some(m=>Math.hypot(m[0]-cx,m[1]-cy)<CRY_BONES.MGAP))continue;L1.bonePiles.push([cx,cy,7+(Math.random()*2|0)])}
  /* heaps that topple: anywhere on the maze floor, some by a wall, some out in the open (built as loose skulls afloat: crypt-flotsam.js) */
  {const n=Math.round(ks.length/CRY_BONES.SPILL),HP=L1.bonePiles;for(let q=0,tr=0;q<n&&tr<n*30;tr++){const k=ks[Math.floor(Math.random()*ks.length)];if(!fl(k))continue;const x=k%W+.2+Math.random()*.6,y=((k/W)|0)+.3+Math.random()*.5;
    if(HP.some(h=>Math.hypot(h[0]-x,h[1]-y)<CRY_BONES.SGAP)||near(x,y,3))continue;HP.push([x,y,3+(Math.random()*4|0)]);q++}}
  /* no loose bones lying still: every skull and bone in the maze floats (crypt-flotsam.js), so they all move and look alike */
  const want=0,P=['scatter'];for(let q=0,tr=0;q<want&&tr<want*10;tr++){const k=ks[Math.floor(Math.random()*ks.length)],x=k%W+.2+Math.random()*.6,y=((k/W)|0)+.2+Math.random()*.6;if(!fl(k)||near(x,y,2.2)||L1.bonePiles.some(h=>Math.hypot(h[0]-x,h[1]-y)<2.2))continue;bones.push({x,y,p:P[Math.random()*P.length|0],fx:fx(),ch:1,sc:1});q++}}
function cryptDress(){cryptChests();L1.regions.forEach((r,ri)=>{if(!/^tomb/.test(r.id))return;const[x,y,w,h]=r.rects[0],cx=[x+Math.floor(w/2)-4,x+Math.ceil(w/2)+2],cy=[y+3,y+h-5],put=[];
    for(const a of cx)for(const b of cy)if(Math.random()<.85)put.push([a,b]);while(put.length<2){const a=cx[put.length],b=cy[put.length];put.push([a,b])}
    for(const[a,b]of put){const ks=[a+b*W,a+1+b*W,a+(b+1)*W,a+1+(b+1)*W];if(ks.some(k=>solid[k]))continue;/* no statues */}
    const fl=(i,j)=>i>x&&j>y&&i<x+w-1&&j<y+h-1&&!solid[i+j*W],P=['scatter','skull','skull','half','sprawl','prone','curl'];
    for(let q=0,tr=0;q<4+Math.floor(Math.random()*3)&&tr<60;tr++){const bx=x+1+Math.random()*(w-2),by=y+1+Math.random()*(h-2);if(!fl(Math.floor(bx),Math.floor(by))||bones.some(o=>Math.hypot(o.x-bx,o.y-by)<2.5))continue;bones.push({x:bx,y:by,p:P[Math.random()*P.length|0],fx:Math.random()<.5?1:-1,ch:1});q++}})}
// the walls, as the castle keeps them in its 3/4 view: only a passage's north wall stands tall (its face over the rock behind it); every other
// wall (south walls, the sides of the north-south passages) stays low, so it never hides you or the way on. A north wall with a passage
// behind it is chamber height: the maze's rows are spaced (CRY_G.py) so it never reaches over that passage. Run before placeDecor, so the
// windows are hung on the walls' real heights
function cryptWalls(){const fl=q=>q>=0&&(solid[q]===0||solid[q]===11||solid[q]===2);
  for(let k=W;k<N-W;k++){if(solid[k]!==1||wallH[k]>=50)continue;if(!fl(k+W)){wallH[k]=.6;continue}let bh=0;for(let q=1;q<=Math.ceil(wallH[k])+1;q++)if(fl(k-q*W)){bh=q;break}
    if(bh)wallH[k]=Math.max(.6,Math.min(wallH[k],GRADE.chamber,bh-1))/* its top edge no further up the screen than the floor behind it */}
  /* rooms that hang the one tall window: their north wall stands full height (laid out with 8+ rows of rock behind it) */
  for(const r of L1R||[])if(CRY_TALLW.includes(r.id))for(const[x,y,w]of r.rects)for(let a=0;a<w;a++){const k=x+a+(y-1)*W;if(solid[k]!==1)continue;let bh=99;for(let q=1;q<=9;q++)if(fl(k-q*W)){bh=q;break}wallH[k]=Math.max(wallH[k],Math.min(GRADE.outer,bh-1))}}
const CRY_TALLW=['swarm_ref','ab_chapter'];
// the water, per tile, from the regions just built (L1R follows J.regions' order)
function cryptWater(){const d=new Uint8Array(N),alg=new Uint8Array(N);
  L1R.forEach((r,i)=>{const a=(L1.regions[i]||{}).algae==='full'?2:1;for(const[x,y,w,h]of r.rects)for(let b=0;b<h;b++)for(let c=0;c<w;c++){const k=x+c+(y+b)*W;if(solid[k]===1||solid[k]===12)continue;d[k]=1;alg[k]=a}});
  for(const[x,y,w,h]of L1.deep||[])for(let b=0;b<h;b++)for(let c=0;c<w;c++){const k=x+c+(y+b)*W;if(d[k])d[k]=2}
  // the walls, as the castle keeps them in its 3/4 view: only a passage's north wall stands its full height (its face over the rock behind it);
  // every other wall (south walls, the sides of the north-south passages, the rock between) stays low, so it never hides you or the way on
  /* the walls' heights: cryptWalls, before the walls are dressed */
  // how scummed each tile is, eased over the tiles round it (5x5, water only), so a scummed passage fades into a fringed one over a few tiles
  const fu=new Float32Array(N);for(let k=0;k<N;k++){if(!d[k])continue;const x=k%W,y=(k/W)|0;let f=0,n=0;for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++){const xx=x+c,yy=y+b;if(xx<0||yy<0||xx>=W||yy>=H)continue;const j=xx+yy*W;if(!d[j])continue;n++;if(alg[j]===2)f++}fu[k]=n?f/n:0}
  cryptCols();
  CRY={d,alg,fu,ch:null,dr:[],sw:cryptHalls()};
  // drips (as the castle's, l1-build): many more here, the vault weeping everywhere; every one lands in the water (a ring and a little crown)
  for(const s of dripSpots)s.wet=1;{let n=0;for(let k=0;k<N;k++)if(d[k])n++;const want=Math.round(n/10);for(let q=0,tr=0;q<want&&tr<want*20;tr++){const k=Math.floor(Math.random()*N);if(!d[k]||solid[k])continue;dripSpots.push({x:k%W+.2+Math.random()*.6,y:((k/W)|0)+.2+Math.random()*.6,t:Math.random()*8,per:rnd(3,9),wet:1,z:rnd(3.4,4.2)});q++}}}
// columns inset at the maze's wall ends (owner, Dec 10): every outside corner of the rock, where a wall ends at an opening, is a square
// ashlar pier set into the wall's end, framing the way through like door posts. Never taller than its wall (owner, Dec 10): its top
// is the wall's top; the column takes the corner tile's place, so no passage gets narrower
function cryptCols(){const fl=q=>q>=0&&q<N&&(solid[q]===0||solid[q]===11),out=[];
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=x+y*W;if(solid[k]!==1)continue;for(const dx of[-1,1])for(const dy of[-1,1])if(fl(k+dx)&&fl(k+dy*W)&&fl(k+dx+dy*W)){out.push(k);break}}
  for(const k of new Set(out)){const x=k%W,y=(k/W)|0,n=L1C.length,h=wallH[k]||.6;if([k,k-1,k+1].some(q=>solid[q]===1&&wallH[q]>1))continue;if(fl(k-W))continue;/* none on a south wall (floor north of it): its top is unlit, so a lit pier stood out of it like a notch *//* no column at a tall face's corner: it stood short and boxy in front of the face (owner, Dec 10) */L1C.push({x,y,s:1,h,st:'pier',r:Math.max(0,L1R.findIndex(r=>r.rects.some(([rx,ry,rw,rh])=>x>=rx-1&&x<=rx+rw&&y>=ry-1&&y<=ry+rh))),ew:0,crypt:1,sd:(x*73856093^y*19349663)>>>0});solid[k]=7;colAt[k]=n}
  // the flooded halls' small columns (cryptLayout's cols): free-standing square piers of the crypt's stone, as tall as the room's tall north wall (owner: not short), tops fading
  for(const[x,y,sz,h,st]of L1.cols||[]){const k=x+y*W;if(solid[k]!==0&&solid[k]!==11)continue;const n=L1C.length;L1C.push({x,y,s:sz,h,st,hall:1/* free-standing: the great head can smash it */,r:Math.max(0,L1R.findIndex(r=>r.rects.some(([rx,ry,rw,rh])=>x>=rx&&x<rx+rw&&y>=ry&&y<ry+rh))),ew:0,crypt:1,sd:(x*73856093^y*19349663)>>>0});solid[k]=7;wallH[k]=h;colAt[k]=n}}
// the flooded halls' swarms (owner, Dec 10): walk into one and the dead rise round you in three waves, more each time; clear the hall and
// three upgrade orbs rise from the water (take one, as after a nest fight). Ambushes keep out of the halls (ghoulPlace)
function cryptHalls(){return L1.regions.map((r,i)=>/^swarm/.test(r.id)?{rect:r.rects[0],st:'idle',wave:0,next:0}:null).filter(Boolean)}
const CRY_WAVES=[3,4,5]/* fewer: the refectory was too crowded */;
function crySwarmTick(dt){if(!CRY||!CRY.sw||state!=='play')return;for(const S of CRY.sw){const[x,y,w,h]=S.rect,inside=P.x>x+.8&&P.x<x+w-.8&&P.y>y+.8&&P.y<y+h-.8;
    if(S.st==='idle'){if(inside&&(L1.abR(x+w/2,y+h/2)||cryptHeadFound())){/* the maze stays empty until you've found the head */S.st='on';S.wave=0;S.next=.6;sfx('groan')}continue}if(S.st!=='on')continue;
    const live=ghouls.filter(g=>g.sw===S&&g.st!=='die'&&!g.gone).length;if(live)continue;
    if(S.wave>=CRY_WAVES.length){S.st='done';stkOffer();continue}/* cleared: three orbs, take one */
    if((S.next-=dt)>0)continue;const n=CRY_WAVES[S.wave++];S.next=1.6;
    for(let q=0,tr=0;q<n&&tr<400;tr++){const gx=x+1+Math.random()*(w-2),gy=y+1+Math.random()*(h-2),d=Math.hypot(gx-P.x,gy-P.y),k=Math.floor(gx)+Math.floor(gy)*W;
      if(d<3.2||d>9||!CRY.d[k]||solid[k]||!ghoulFree(gx,gy)||ghouls.some(o=>o.st!=='die'&&Math.hypot(o.x-gx,o.y-gy)<1.4))continue;
      ghouls.push({x:gx,y:gy,sw:S,st:'wait',k:-(q*rnd(.4,.75)),hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:0,fy:1,fr:0,gr:rnd(2,5),bt:rnd(1,4)});q++}}}
// how deep the water is at tile k: 0 dry, 1 over the boots (the forest's ponds, the crypt's ankle-deep floor), 1.6 to the knee (the crypt's sinks)
function wetD(k){if(gard&&gard.brg&&gard.brg[k])return 0/* a bridge over it */;if(gard&&gard.wet){if(gard.crag)return crgWetD(k);if(gard.wet[k])return gard.strm&&gard.strm[k]===2?1.6:1/* a stream's deep channel */}if(CRY)return CRY.d[k]===2?1.6:CRY.d[k]?1:0;return 0}
// cobwebs: old webs strung wall to wall (or wall to sarcophagus) across the crypt's passages, so they close the way: you burn or cut through (they hold you like
// any web). A span runs across a passage (4-5 tiles, open on both sides of it), never in a junction, by the start, in the abbey, in a swarm room or over
// knee-deep water; spans keep COB.gap tiles apart. No spiders: nothing spun them lately. Each is a web wall (makeWebWall), drawn from its middle.
const COB={gap:12,keep:.7,maxW:5};
function cryptCobwebs(){if(!webT||!webWall)return;const sw=new Set(L1R.filter(r=>/^(swarm|door|room)/.test(r.id)).map(r=>r.i))/* never in the ghoul hall, nor across a side room's doorway: you must be able to duck in */,wl=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&(solid[x+y*W]===1||(furn[x+y*W]===FT.SARC||furn[x+y*W]===FT.STATUE))/* a wall, or a statue to tie to */,cs=[];
  for(let k=W+1;k<N-W-1;k++){if(solid[k])continue;const i=k%W,j=(k/W)|0;
    for(const[dx,dy]of[[1,0],[0,1]]){if(!wl(i-dx,j-dy))continue;/* starts at a wall */let n=0;while(n<=COB.maxW&&!isSolid(i+dx*n,j+dy*n))n++;if(n<3||n>COB.maxW||!wl(i+dx*n,j+dy*n))continue;
      const t=[];let ok=true;for(let q=0;q<n;q++){const x=i+dx*q,y=j+dy*q,kk=x+y*W;if(isSolid(x+dy,y+dx)||isSolid(x-dy,y-dx)||isSolid(x+dy*2,y+dx*2)||isSolid(x-dy*2,y-dx*2)||sw.has(cellOf[kk])||(CRY&&CRY.d[kk]>1)||(L1.abMask&&L1.abMask[kk]>=0)/* none in the abbey: its ways are shut by doors, not webs */){ok=false;break}t.push(kk)}
      const mx=i+dx*n/2,my=j+dy*n/2;if(ok&&Math.hypot(mx-SX,my-SY)>10)cs.push({t,x:mx,y:my})}}
  for(let q=cs.length-1;q>0;q--){const r=Math.floor(Math.random()*(q+1));[cs[q],cs[r]]=[cs[r],cs[q]]}
  for(const c of cs){if(Math.random()>COB.keep||WEB.walls.some(w=>Math.hypot(w.x-c.x,w.y-c.y)<COB.gap))continue;makeWebWall(c.t)}}

/* the scriptorium's north wall: the stained glass east of the door mirrors the one west of it (what stood there gives way) */
function cryptDecorMirror(){if(!CRM)return;const C=L1.regions.find(q=>q.id==='ab_court'),D=L1.regions.find(q=>q.id==='ab_refp');if(!C||!D)return;const wy=C.rects[0][1]-1,mc=D.rects[0][0]+D.rects[0][2]/2;
  for(const w of decor.filter(d=>d.kind==='window'&&d.stained&&d.y===wy&&d.x+d.w<=mc)){const x0=2*mc-(w.x+w.w),i0=Math.floor(x0+1e-6),i1=Math.ceil(x0+w.w-1e-6);if(decor.some(d=>d.kind==='window'&&d.y===wy&&Math.abs(d.x-x0)<.5))continue;
    let slot=-1;for(let q=i0;q<i1;q++){const j=decoOf[q+wy*W];if(j>=0&&decor[j].kind!=='sconce'){if(slot<0)slot=j;const o=decor[j];for(let z=Math.floor(o.x);z<Math.ceil(o.x+o.w);z++)if(decoOf[z+wy*W]===j)decoOf[z+wy*W]=-1;if(j!==slot)o.kind='gone'}}
    const nw=Object.assign({},w,{x:x0});if(slot<0){slot=decor.length;decor.push(nw)}else decor[slot]=nw;for(let q=i0;q<i1;q++)decoOf[q+wy*W]=slot}}
