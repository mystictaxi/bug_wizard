// THE FLOODED CRYPT (#crypt, title button "Crypt"): stone passages (7 tiles wide, room for the great head) under the castle, the floor flooded throughout.
// levels/crypt.json gives the area and the look; cryptLayout carves it into a maze for this seed and writes the result back as an ordinary
// level (regions, start), so the builder (genL1) and the editor see what any other level file holds. Each region carries:
//   algae  'full' (scummed over from wall to wall) or 'edge' (a fringe along the walls)
// and the level a list of knee-deep sinks, deep: [[x,y,w,h],...] (where the dead will rise, later). Everywhere else is ankle deep.
// CRY (built after the level, cryptWater): per tile d (0 dry, 1 ankle, 2 knee) and alg (0 none, 1 edge, 2 full); drawn by cryptWaterDraw.
const L1CR=levelIn(/*@JSON levels/crypt.json@*/);let CRM=false,CRY=null,UPGM=false/* the upgrade test room (#upgrades): the crypt's engine, one hall */;
// the maze: square junctions (cw tiles) on a grid px apart across and py apart down; the walls between are thick enough that a wall's
// face (4.4 tiles tall in the 3/4 view) stands over its own solid rock, never over the passage beyond it
const CRY_G={px:11,py:13,cw:7};/* py: 6 rows of rock between two passages, so a north wall stands its full chamber height and still leaves the passage behind it in sight *//* passages 7 tiles wide, so the great head fits down every one */
function cryptLayout(J){const A=J._area||(J._area=J.regions[0]),[ax,ay,aw,ah]=A.rects[0],rn=seedRng(((mapSeed||7)*7919+13)|0),ri=n=>Math.floor(rn()*n);
  if(UPGM)return upgLayout(J,A);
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
  const S0=Math.floor(nx/2)+(ny-1)*nx/* the start: the middle of the bottom row, so you come on the head's hall from below */,sd=c=>Math.abs(c%nx-S0%nx)+Math.abs(((c/nx)|0)-(ny-1)),tomb=new Int16Array(NC).fill(-1),blk=[],put=(iw,jh,kind,far,mid)=>{for(let tr=0;tr<300;tr++){const i=mid&&!tr?Math.round((nx-iw)/2):ri(nx-iw+1),j=mid&&!tr?Math.floor((ny-jh)/2):ri(ny-jh+1),cs=[];for(let b=0;b<jh;b++)for(let a=0;a<iw;a++)cs.push(i+a+(j+b)*nx);
      if(cs.some(c=>sd(c)<far)||cs.some(c=>tomb[c]>=0||c===S0||nb(c).includes(S0)||nb(c).some(n=>tomb[n]>=0&&!cs.includes(n))))continue;const t=blk.length;for(const c of cs)tomb[c]=t;blk.push({i,j,iw,jh,kind});
      for(const c of cs)for(const n of nb(c))if(cs.includes(n))link.add(key(c,n));return true}return false};
  {const wide=rn()<.5;put(wide?3:2,wide?2:3,'swarm',4)}/* one ghoul hall; the great head has no room of its own: it hunts you through the passages */
  for(let q=0;q<3;q++)put(2,2,'tomb',0);
  // regions: the rooms, each junction, each passage between two junctions (4 or 5 tiles wide)
  const R=[],alg=()=>rn()<.38?'full':'edge',base={grade:'chamber',role:'crypt',wing:'crypt',rot:0,floor:A.floor||'flag'},cols=[];let nT=0,nS=0;
  blk.forEach(B=>{const rect=[cx(B.i),cy(B.j),(B.iw-1)*px+cw,(B.jh-1)*py+cw];if(B.kind==='tomb'){R.push(Object.assign({id:'tomb'+(++nT),name:'Burial chamber',kind:'room',rects:[rect],algae:'edge'},base));return}
    R.push(Object.assign({id:'swarm'+(++nS),name:'Flooded hall',kind:'room',rects:[rect],algae:'full'/* scummed over from wall to wall (owner) */},base));
    // columns to weave round (owner: as tall as the walls, and few): two lines along the hall's length, 6 tiles apart, centred, 4 clear
    // of the walls (cryptCols places them)
    const[x,y,w,h]=rect,line=(L,n0)=>{const n=Math.floor((L-9)/6)+1,o=Math.floor((L-1-(n-1)*6)/2);return[...Array(n)].map((_,q)=>n0+o+q*6)};
    if(w>=h){for(const yy of[y+4,y+h-5])for(const xx of line(w,x))cols.push([xx,yy,1,4.4,'pier'])}else for(const xx of[x+4,x+w-5])for(const yy of line(h,y))cols.push([xx,yy,1,4.4,'pier'])});
  const cAlg=new Array(NC).fill(null);
  for(const s of link){const[a,b]=s.split(',').map(Number);if(tomb[a]>=0&&tomb[a]===tomb[b])continue;const ia=a%nx,ja=(a/nx)|0,hz=b===a+1,w=cw,off=0,ag=alg();
    const r=hz?[cx(ia)+cw,cy(ja)+off,px-cw,w]:[cx(ia)+off,cy(ja)+cw,w,py-cw];R.push(Object.assign({id:'p'+ia+'_'+ja+(hz?'e':'s'),name:'Passage',kind:'hall',rects:[r],algae:ag},base));
    for(const c of[a,b])if(ag==='full'&&rn()<.7)cAlg[c]='full'}
  for(let c=0;c<NC;c++){if(tomb[c]>=0)continue;const i=c%nx,j=(c/nx)|0;R.push(Object.assign({id:'c'+i+'_'+j,name:'Passage',kind:'hall',rects:[[cx(i),cy(j),cw,cw]],algae:cAlg[c]||'edge'},base))}
  /* no knee-deep sinks (owner, Dec 10: get rid of the deeper squares); the code still reads J.deep if a level lists some */
  J.regions=R;J.deep=[];J.cols=cols;J.start=[cx(S0%nx)+cw/2,cy(ny-1)+cw-1.5];J.supply=J.start.slice();levelIn(J);return J}
// the burial chambers' dead: stone sarcophagi (2x2 tiles, sized to the player's proportions) laid in two rows of two, heads to the
// north, on the chamber's axes (a lane 4 tiles wide down the middle, 3 round the walls); most stand open, their lids shoved aside or
// broken, and the dead lie about in the water as skeletons in the player's proportions (big skull, short body: ch, as the forest's)
// chests round the maze (owner, Dec 10; stone, since it's a crypt): up to five, each at the back of a dead end (else in a quiet junction),
// against its far wall, away from the start; each hides an upgrade orb (cryptChestOrbs, at reset). Walk into one and you shove its lid
// aside (cryptChestTick): the orb rises
function cryptChests(){const out=[],fl=(x,y)=>!solid[x+y*W],cand=[];L1.chests=out;if(UPGM)return;
  for(const r of L1.regions){if(!/^c\d/.test(r.id))continue;const[x,y,w,h]=r.rects[0],mx=x+(w>>1),my=y+(h>>1);if(Math.hypot(mx-L1SX,my-L1SY)<14)continue;
    const op={n:fl(mx,y-1),s:fl(mx,y+h),w:fl(x-1,my),e:fl(x+w,my)},no=Object.values(op).filter(Boolean).length,
      spot=!op.n?[mx-1,y]:!op.s?[mx-1,y+h-1]:!op.w?[x,my]:!op.e?[x+w-2,my]:null;/* two tiles across, against the closed side */
    if(spot)cand.push([no===1?0:1+Math.random(),spot])}
  cand.sort((a,b)=>a[0]-b[0]);for(const[,[cx,cy]]of cand){if(out.length>=5)break;const ks=[cx+cy*W,cx+1+cy*W];if(ks.some(k=>solid[k])||out.some(c=>Math.hypot(c.x-cx,c.y-cy)<14))continue;
    for(const k of ks){solid[k]=2;furn[k]=FT.CHEST;fdir[k]=1}out.push({x:cx,y:cy,ks,t:0})}}
function cryptChestOrbs(){const pool=Object.keys(MODS);(L1.chests||[]).forEach((c,q)=>{c.t=0;if(furn[c.ks[0]]!==FT.CHEST)return;drops.push({x:c.x+1,y:c.y+.75,kind:'mod',mod:pool[Math.floor(Math.random()*pool.length)],grp:'ch'+q,cache:1,hid:c.ks.slice(),life:1e9,ph:Math.random()*6.283,rise:0})})}
// shove a chest open: lean on it (pressed against any side of it) for a moment; the lid scrapes off and the orb inside rises
function cryptChestTick(dt){if(state!=='play')return;for(const c of L1.chests||[]){if(furn[c.ks[0]]!==FT.CHEST)continue;const dx=Math.max(c.x-P.x,0,P.x-(c.x+2)),dy=Math.max(c.y-P.y,0,P.y-(c.y+1));
    if(Math.hypot(dx,dy)<.62&&Math.hypot(P.inx||0,P.iny||0)>.3){c.t+=dt;if(c.t>.35){for(const k of c.ks)furn[k]=FT.CHESTO;sfx('crack');shake=Math.max(shake,.12);burst(c.x+1.6,c.y+.6,10,'#2c367a',3);for(const d of drops)if(d.hid&&d.hid.some(k=>c.ks.includes(k))){const cx=Math.min(c.x+1.6,Math.max(c.x+.4,P.x)),cy=Math.min(c.y+.6,Math.max(c.y+.4,P.y)),dx=P.x-cx,dy=P.y-cy,l=Math.hypot(dx,dy)||1;d.hid=null;d.rise=0;d.x=cx+dx/l*.9;d.y=cy+dy/l*.9}/* it comes out on his side, never into the wall behind */}}else c.t=Math.max(0,c.t-dt*2)}}
function cryptDress(){cryptChests();L1.regions.forEach((r,ri)=>{if(!/^tomb/.test(r.id))return;const[x,y,w,h]=r.rects[0],cx=[x+Math.floor(w/2)-4,x+Math.ceil(w/2)+2],cy=[y+3,y+h-5],put=[];
    for(const a of cx)for(const b of cy)if(Math.random()<.85)put.push([a,b]);while(put.length<2){const a=cx[put.length],b=cy[put.length];put.push([a,b])}
    for(const[a,b]of put){const ks=[a+b*W,a+1+b*W,a+(b+1)*W,a+1+(b+1)*W];if(ks.some(k=>solid[k]))continue;for(const k of ks){solid[k]=2;furn[k]=FT.SARC;fdir[k]=1}}
    const fl=(i,j)=>i>x&&j>y&&i<x+w-1&&j<y+h-1&&!solid[i+j*W],P=['scatter','skull','skull','half','sprawl','prone','curl'];
    for(let q=0,tr=0;q<4+Math.floor(Math.random()*3)&&tr<60;tr++){const bx=x+1+Math.random()*(w-2),by=y+1+Math.random()*(h-2);if(!fl(Math.floor(bx),Math.floor(by))||bones.some(o=>Math.hypot(o.x-bx,o.y-by)<2.5))continue;bones.push({x:bx,y:by,p:P[Math.random()*P.length|0],fx:Math.random()<.5?1:-1,ch:1});q++}})}
// the walls, as the castle keeps them in its 3/4 view: only a passage's north wall stands tall (its face over the rock behind it); every other
// wall (south walls, the sides of the north-south passages) stays low, so it never hides you or the way on. A north wall with a passage
// behind it is chamber height: the maze's rows are spaced (CRY_G.py) so it never reaches over that passage. Run before placeDecor, so the
// windows are hung on the walls' real heights
function cryptWalls(){const fl=q=>q>=0&&(solid[q]===0||solid[q]===11||solid[q]===2);
  for(let k=W;k<N-W;k++){if(solid[k]!==1||wallH[k]>=50)continue;if(!fl(k+W)){wallH[k]=.6;continue}let bh=0;for(let q=1;q<=Math.ceil(wallH[k])+1;q++)if(fl(k-q*W)){bh=q;break}
    if(bh)wallH[k]=Math.max(.6,Math.min(wallH[k],GRADE.chamber,bh-1))/* its top edge no further up the screen than the floor behind it */}}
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
const CRY_WAVES=[5,7,9];
function crySwarmTick(dt){if(!CRY||!CRY.sw||state!=='play')return;for(const S of CRY.sw){const[x,y,w,h]=S.rect,inside=P.x>x+.8&&P.x<x+w-.8&&P.y>y+.8&&P.y<y+h-.8;
    if(S.st==='idle'){if(inside){S.st='on';S.wave=0;S.next=.6;sfx('groan')}continue}if(S.st!=='on')continue;
    const live=ghouls.filter(g=>g.sw===S&&g.st!=='die'&&!g.gone).length;if(live)continue;
    if(S.wave>=CRY_WAVES.length){if(UPGM){S.st='on';S.wave=0;S.next=4;continue}/* the test room: the waves start over after a breather */S.st='done';stkOffer();continue}/* cleared: three orbs, take one */
    if((S.next-=dt)>0)continue;const n=CRY_WAVES[S.wave++];S.next=1.6;
    for(let q=0,tr=0;q<n&&tr<400;tr++){const gx=x+1+Math.random()*(w-2),gy=y+1+Math.random()*(h-2),d=Math.hypot(gx-P.x,gy-P.y),k=Math.floor(gx)+Math.floor(gy)*W;
      if(d<3.2||d>9||!CRY.d[k]||solid[k]||!ghoulFree(gx,gy)||ghouls.some(o=>o.st!=='die'&&Math.hypot(o.x-gx,o.y-gy)<1.4))continue;
      ghouls.push({x:gx,y:gy,sw:S,st:'wait',k:-(q*rnd(.15,.35)),hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:0,fy:1,fr:0,gr:rnd(2,5),bt:rnd(1,4)});q++}}}
// how deep the water is at tile k: 0 dry, 1 over the boots (the forest's ponds, the crypt's ankle-deep floor), 1.6 to the knee (the crypt's sinks)
function wetD(k){if(gard&&gard.wet)return gard.crag?crgWetD(k):gard.wet[k]?1:0;if(CRY)return CRY.d[k]===2?1.6:CRY.d[k]?1:0;return 0}
// cobwebs: old webs strung wall to wall (or wall to sarcophagus) across the crypt's passages, so they close the way: you burn or cut through (they hold you like
// any web). A span runs across a passage (4-5 tiles, open on both sides of it), never in a junction, by the start, in a swarm room or over
// knee-deep water; spans keep COB.gap tiles apart. No spiders: nothing spun them lately. Each is a web wall (makeWebWall), drawn from its middle.
const COB={gap:12,keep:.7,maxW:5};
function cryptCobwebs(){if(!webT||!webWall)return;const sw=new Set(L1R.filter(r=>/^swarm/.test(r.id)).map(r=>r.i)),wl=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&(solid[x+y*W]===1||furn[x+y*W]===FT.SARC)/* a wall, or a sarcophagus to tie to */,cs=[];
  for(let k=W+1;k<N-W-1;k++){if(solid[k])continue;const i=k%W,j=(k/W)|0;
    for(const[dx,dy]of[[1,0],[0,1]]){if(!wl(i-dx,j-dy))continue;/* starts at a wall */let n=0;while(n<=COB.maxW&&!isSolid(i+dx*n,j+dy*n))n++;if(n<3||n>COB.maxW||!wl(i+dx*n,j+dy*n))continue;
      const t=[];let ok=true;for(let q=0;q<n;q++){const x=i+dx*q,y=j+dy*q,kk=x+y*W;if(isSolid(x+dy,y+dx)||isSolid(x-dy,y-dx)||isSolid(x+dy*2,y+dx*2)||isSolid(x-dy*2,y-dx*2)||sw.has(cellOf[kk])||(CRY&&CRY.d[kk]>1)){ok=false;break}t.push(kk)}
      const mx=i+dx*n/2,my=j+dy*n/2;if(ok&&Math.hypot(mx-SX,my-SY)>10)cs.push({t,x:mx,y:my})}}
  for(let q=cs.length-1;q>0;q--){const r=Math.floor(Math.random()*(q+1));[cs[q],cs[r]]=[cs[r],cs[q]]}
  for(const c of cs){if(Math.random()>COB.keep||WEB.walls.some(w=>Math.hypot(w.x-c.x,w.y-c.y)<COB.gap))continue;makeWebWall(c.t)}}

// ---- the upgrade test room (#upgrades, the title's Upgrade room button): one flooded hall with every upgrade orb in a row along its
// north wall and ghoul waves that never stop. An orb you take comes back a second later, so you can stack it to 5; a full one stays put
// (taken with the sword in hand, an orb gives its sword version). No head, no chests, no webs, no fuel drain
const UPG_R={w:33,h:25};
function upgLayout(J,A){const[ax,ay,aw,ah]=A.rects[0],{w,h}=UPG_R,x=ax+Math.floor((aw-w)/2),y=ay+Math.floor((ah-h)/2),rect=[x,y,w,h];
  J.regions=[{id:'swarm1',name:'Upgrade room',kind:'room',rects:[rect],algae:'edge',grade:'chamber',role:'crypt',wing:'crypt',rot:0,floor:A.floor||'flag'}];
  /* a few piers to weave round, as in the crypt's halls: one line across the middle third */J.cols=[x+10,x+w-11].map(xx=>[xx,y+Math.floor(h/2)-1,1,4.4,'pier']);
  J.deep=[];J.start=[x+w/2,y+h-3];J.supply=J.start.slice();levelIn(J);return J}
function upgSpots(){const r=L1.regions[0].rects[0],ks=Object.keys(MODS),gap=3.2,x0=r[0]+r[2]/2-gap*(ks.length-1)/2;return ks.map((k,i)=>[k,x0+i*gap,r[1]+3.2])}
function upgOrbs(){if(!UPGM)return;UPGM.t={};for(const[k,x,y]of upgSpots())drops.push({x,y,kind:'mod',mod:k,grp:'u'+k,upg:k,cache:1,life:1e9,ph:Math.random()*6.283,rise:1})}
function upgTick(dt){if(!UPGM||state!=='play')return;const T=UPGM.t||(UPGM.t={});for(const[k,x,y]of upgSpots()){if(drops.some(d=>d.upg===k&&d.life>0)){T[k]=0;continue}
  if((T[k]=(T[k]||0)+dt)>1)drops.push({x,y,kind:'mod',mod:k,grp:'u'+k,upg:k,cache:1,life:1e9,ph:Math.random()*6.283,rise:0})}}
/* the room is lit all over (a test room: you see every orb and every ghoul), a grid of steady pale lights 5 tiles apart */
function upgLights(add){if(!UPGM)return;const[x,y,w,h]=L1.regions[0].rects[0];for(let j=y+2;j<y+h;j+=5)for(let i=x+2;i<x+w;i+=5)add(i+.5,j+.5,7,.5,'200,210,230')}
