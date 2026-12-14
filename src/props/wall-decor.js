const WTORCH=[];/* wall torches hung by placeDecor (the monastery's), lit like the doorways' (scons) */
// ---- wall dressing (every builder): blank north walls get one piece per DECO_MIN..DECO_MAX tiles, each centred in an equal share of its run
// of plain wall (runs end at doors, arches, hearths and pilasters), so pairs mirror like the columns. Outer walls get windows; inside walls get
// what the room would have had: sconces and banners in the halls, shields in the guard wing, tapestries and icons in the chapel, paintings in the
// house. Nothing goes on a wall a column stands in front of (3/4 view), above a stair or raised floor, or on a wall too low to read.
// Gargoyles (design bible: Gargoyles): relief height maps in art px, x across from the centre, z up from the corbel's top. 'a' a dome (x,z,rx,rz,height),
// 'c' a deep hollow cut into it (mouth, eyes: dark), 's' a shallow scoop, 't' a tooth or tongue standing proud, 'h' a tapering tube (x1,z1,x2,z2,r,height), 'H' the same standing proud (hands).
// m: the mouth, where a dripping one lets its water fall. k: scale (art px a unit; figures 1.05). f: a face only, a big mask in an oval frame; kz: its scale up and down (stretched to fill the oval); dz: shifts it up or down (art px) to centre it. Crouching figures and screaming masks, after old churches: grinning, screaming, beasts, hooded, hiding.
// the ornament line: the height (art px up the wall) of the peaks of the niches' heads and the gargoyles' frames, so pieces on one wall line up
const wallPeak=h=>Math.min(66,Math.floor(h*16)-8);
// the crouching figures: hunched and bony, after old church gargoyles. A narrow ribbed body between high knees, clawed feet gripping the corbel's
// edge, folded wings behind, long arms; the head (gHead) sunk low between the shoulders: a long skull, a heavy scowling brow, deep sockets, a hooked
// nose, a gaping mouth, a wrinkled brow
const GBODY=(arms=1,wings=1)=>[...(wings?[['a',-6.6,14.5,2.8,7.5,4],['a',6.6,14.5,2.8,7.5,4],['h',-6,19,-7.6,23.5,1.3,4.4],['h',6,19,7.6,23.5,1.3,4.4],['s',-6.4,14,.35,5.5,1.4],['s',6.4,14,.35,5.5,1.4],['s',-7.6,13,.35,4.5,1.2],['s',7.6,13,.35,4.5,1.2]]:[]),
  ['a',-4.4,13.8,2.8,2.4,7.5],['a',4.4,13.8,2.8,2.4,7.5],['a',0,9,3.8,5.8,6.5],['s',0,10.6,2.6,.3,1],['s',0,9,2.8,.3,1],['s',0,7.4,2.6,.3,1],
  ['a',-5,5.6,2.5,3.6,8],['a',5,5.6,2.5,3.6,8],['a',-5,1,2.5,1.2,7.5],['a',5,1,2.5,1.2,7.5],...[-6.3,-5,-3.7,3.7,5,6.3].map(x=>['t',x,-.5,.45,1,7.5]),
  ...(arms?[['h',-4.8,12.6,-2.2,4.2,1.5,8.2],['h',4.8,12.6,2.2,4.2,1.5,8.2],['a',-1.9,3.6,1.5,1.2,8.6],['a',1.9,3.6,1.5,1.2,8.6],['t',-2.6,2.4,.4,.8,8.6],['t',-1.4,2.3,.4,.8,8.6],['t',1.4,2.3,.4,.8,8.6],['t',2.6,2.4,.4,.8,8.6]]:[])];
const gHead=(z,mw=1.9,mh=1.6)=>[['h',-3.4,z+1,-5,z+3,.8,6],['h',3.4,z+1,5,z+3,.8,6],['a',0,z,3.7,4.4,9],['a',0,z-3.3,2.7,2,8.6],['h',-3.4,z+1.7,-.5,z+.7,1,10.4],['h',3.4,z+1.7,.5,z+.7,1,10.4],
  ['s',0,z+3,2,.3,1.2],['s',0,z+3.9,1.6,.3,1],['c',-1.6,z,.9,.8,4.5],['c',1.6,z,.9,.8,4.5],['a',0,z-1,1,1.7,10.6],['s',-1.9,z-1.8,.4,1.2,1.4],['s',1.9,z-1.8,.4,1.2,1.4],['c',0,z-3.3,mw,mh,7]];
const GARG=[
  {m:[0,14.7],s:[...GBODY(),['h',-2.4,21.5,-4.4,24.4,1,6.5],['h',2.4,21.5,4.4,24.4,1,6.5],...gHead(18),['t',-1,16.1,.35,.6,7],['t',1,16.1,.35,.6,7],['t',-.9,13.6,.35,.6,7],['t',.9,13.6,.35,.6,7]]},
  {m:[0,14.4],s:[...GBODY(0),['h',-4.8,12.6,-3.8,16.4,1.5,8.4],['h',4.8,12.6,3.8,16.4,1.5,8.4],...gHead(18,1.5,2.4),['a',-3.9,17.4,1.3,2.4,10.6],['a',3.9,17.4,1.3,2.4,10.6],['s',-3.6,18.6,.3,1.6,1.4],['s',4.2,18.6,.3,1.6,1.4],['s',-4.2,18.6,.3,1.6,1.4],['s',3.6,18.6,.3,1.6,1.4]]},
  {m:[0,13],s:[...GBODY(),['h',-3,20,-5.4,13,1.1,7],['h',3,20,5.4,13,1.1,7],['h',-2,20.6,-4.4,12.6,.8,7.4],['h',2,20.6,4.4,12.6,.8,7.4],['h',-2.8,21.2,-4.4,24,.8,6],['h',2.8,21.2,4.4,24,.8,6],
    ['a',0,19,3.6,3.4,9],['h',-3.2,20.2,-.5,19.4,.9,10.4],['h',3.2,20.2,.5,19.4,.9,10.4],['c',-1.5,18.6,.8,.7,4.5],['c',1.5,18.6,.8,.7,4.5],['a',0,15.8,2.2,2.8,10.6],['c',-.7,17.4,.35,.35,3],['c',.7,17.4,.35,.35,3],
    ['c',0,13.6,1.8,1.1,7],['t',-1.2,14.4,.4,1,9.4],['t',1.2,14.4,.4,1,9.4]]},
  {m:[0,12],s:[...GBODY(1,0),['a',0,18,4.8,5.8,8],['h',-4.4,15,-5.6,8,1.6,7],['h',4.4,15,5.6,8,1.6,7],['s',0,17.4,3,4.2,3.4],['a',0,17,2.7,3.6,7.4],['h',-2.4,18.6,-.4,17.9,.7,9],['h',2.4,18.6,.4,17.9,.7,9],
    ['c',-1.2,17.4,.7,.6,4],['c',1.2,17.4,.7,.6,4],['a',0,16.2,.8,1.5,9.2],['c',0,14.2,1.3,.9,6],['t',0,12.4,.8,2,8.6]]},
  {m:[0,14.6],s:[...GBODY(0),['h',-4.8,12.6,-2.6,17.4,1.5,8.4],['h',4.8,12.6,2.6,17.4,1.5,8.4],...gHead(18,2.4,.9),['a',-1.6,18.3,1.9,1.3,11.2],['a',1.6,18.3,1.9,1.3,11.2],['s',-1.6,18.3,1.6,.25,1.2],['s',1.6,18.3,1.6,.25,1.2],
    ['t',-1.4,15.1,.35,.5,7],['t',0,15.1,.35,.5,7],['t',1.4,15.1,.35,.5,7]]},
  {m:[0,15],s:[...GBODY(),['a',0,18,4.4,3.8,9],['h',0,20.6,0,24.4,.8,7],['h',-2,20.4,-2.8,23.4,.6,6.6],['h',2,20.4,2.8,23.4,.6,6.6],['h',-4,19,-1,18.6,.8,10],['h',4,19,1,18.6,.8,10],
    ['c',-2.2,18.4,.6,.6,4],['c',2.2,18.4,.6,.6,4],['c',0,16.2,3.4,1.6,8],...[-2.6,-1.3,0,1.3,2.6].map(x=>['t',x,17.2,.35,.8,8.4]),...[-2,-.7,.7,2].map(x=>['t',x,15.1,.35,.8,8.4])]},
  // the masks: big faces on a corbel, the same size as the figures; scowling brows slanting down to the nose, sunken eyes, snarling fanged mouths
  {f:1,k:1.3,kz:1.62,dz:-8.4,m:[0,5.5],s:[['a',0,13,6.4,9,8.5],['a',0,6.2,4.6,4.4,8.5],['a',-4.2,10.2,2.2,2.8,10],['a',4.2,10.2,2.2,2.8,10],['h',-5.4,19,-.8,16.2,1.4,11.4],['h',5.4,19,.8,16.2,1.4,11.4],
    ['s',0,19.6,.4,2,1.6],['s',-1.6,20.4,.3,1.4,1.2],['s',1.6,20.4,.3,1.4,1.2],['c',-2.6,15,1.5,1.1,6],['c',2.6,15,1.5,1.1,6],['a',0,12.4,1.5,2.6,11.5],['s',-1.6,10.8,.4,1.8,1.6],['s',1.6,10.8,.4,1.8,1.6],
    ['c',0,6.4,3.2,3.4,10],...[-2,-.7,.7,2].map(x=>['t',x,9.2,.45,.9,10]),['t',-2.2,4.4,.5,1.2,10],['t',2.2,4.4,.5,1.2,10],['t',-.7,3.8,.4,.8,9.5],['t',.7,3.8,.4,.8,9.5]]},
  {f:1,k:1.3,kz:1.62,dz:-8.4,m:[0,5.5],s:[['h',-3.6,15.4,-7.4,20.4,1.9,8.4],['h',3.6,15.4,7.4,20.4,1.9,8.4],['s',-5.4,17.6,.4,1.8,2],['s',5.4,17.6,.4,1.8,2],['a',0,12.4,5.2,8.4,8.6],['a',0,5.8,3.6,3.4,8.6],
    ['h',-4.8,17.6,-.6,15.2,1.2,11.4],['h',4.8,17.6,.6,15.2,1.2,11.4],['s',0,18.4,.4,2,1.8],['c',-2.3,14.2,1.3,.7,6],['c',2.3,14.2,1.3,.7,6],['a',0,11.6,1.2,2.6,11.6],['h',0,10,0,8.8,1,11.2],['c',-.8,9.4,.45,.4,3],['c',.8,9.4,.45,.4,3],
    ['s',-2.6,10.6,.4,2,1.6],['s',2.6,10.6,.4,2,1.6],['c',0,6,3.4,1.8,8.5],['t',-2.4,7.2,.55,1.6,10.4],['t',2.4,7.2,.55,1.6,10.4],...[-1.2,0,1.2].map(x=>['t',x,7.4,.4,.6,9.6]),['t',-1.6,4.4,.5,1.2,10],['t',1.6,4.4,.5,1.2,10]]},
  {f:1,k:1.3,kz:1.62,dz:-8.4,m:[0,5.5],s:[['h',-4.4,18,-6.2,21.4,1.4,7],['h',4.4,18,6.2,21.4,1.4,7],['h',-6.2,21.4,-5.4,23,.8,6.4],['h',6.2,21.4,5.4,23,.8,6.4],['a',0,12.6,6.8,8.6,8.5],['a',0,5.8,5.2,3.6,8.5],
    ['h',-5.6,18.6,-.6,15.6,1.4,11.6],['h',5.6,18.6,.6,15.6,1.4,11.6],['s',0,19,.5,2.4,1.8],['s',-2,20.2,.3,1.6,1.3],['s',2,20.2,.3,1.6,1.3],['c',-2.7,14.6,1.4,.9,6],['c',2.7,14.6,1.4,.9,6],
    ['a',0,11.6,2.2,2.2,11.6],['s',-1.2,13.2,.3,1,1.4],['s',1.2,13.2,.3,1,1.4],['c',-.8,10.6,.5,.4,3],['c',.8,10.6,.5,.4,3],['c',0,6.4,4.4,2,8],['t',-3,7.6,.55,1.6,10.5],['t',3,7.6,.55,1.6,10.5],
    ...[-1.6,-.5,.5,1.6].map(x=>['t',x,7.8,.4,.7,9.6]),['t',-2.2,4.8,.5,1.3,10],['t',2.2,4.8,.5,1.3,10]]},
  {f:1,k:1.3,kz:1.62,dz:-8.4,m:[0,6.5],s:[['a',0,12.5,7.6,8,8.5],['h',-6,17.4,-7.6,21.6,1.1,7],['h',6,17.4,7.6,21.6,1.1,7],['a',0,9.8,4.2,3.6,11],['a',0,12,2.2,1.3,12],['s',-1.2,12.8,.3,1.4,1.6],['s',1.2,12.8,.3,1.4,1.6],
    ['c',-3,15.2,1.3,.8,5],['c',3,15.2,1.3,.8,5],['h',-5.6,17.8,-.8,15.6,1.3,11],['h',5.6,17.8,.8,15.6,1.3,11],['s',0,18.6,.4,1.8,2],['c',0,6.8,4.4,2.2,8],['t',-2.6,8.2,.6,1.6,10.4],['t',2.6,8.2,.6,1.6,10.4],
    ['t',-2,5,.6,1.3,9.6],['t',2,5,.6,1.3,9.6],['s',-6,8,.5,3,2],['s',6,8,.5,3,2]]}];
function placeDecor(rooms){decor=[];WTORCH.length=0;scons.d=null;decoOf=new Int16Array(N).fill(-1);swins=[];swinAt=new Int16Array(N);const KW={window:3,sconce:1,banner:2,tapestry:2,painting:3,shield:2,niche:2,gargoyle:2};
  const kinds=r=>r.wing==='crypt'?['niche']:r.wing==='abbey'?['tapestry','niche']:r.kind==='hall'?['niche','banner']:r.wing==='guard'?['shield','niche','banner']:r.wing==='chapel'?['tapestry','niche','painting']:r.wing==='center'||r.wing==='hub'?['tapestry','niche','banner','painting']:['painting','niche'];/* no free-standing wall sconces (the owner's call); the doorways keep their jamb torches */
  const CLOTH={kitchen:[112,86,40],household:[44,72,52],guard:[110,32,34],chapel:[70,36,86],abbey:[70,36,86],center:[96,30,40],hub:[40,48,104],rim:[60,40,70]};
  const open=(x,wy,ign,noCol)=>{const k=x+wy*W,f=k+W;if(solid[k]!==1||(wallH[k]||0)<3.5||(solid[f]&&!(noCol&&colAt&&colAt[f]>=0))||(!ign&&(lvl[f]||stair[f]))||(doorMask&&doorMask[k]))return false;
    if(!noCol)for(let b=0;b<9;b++){const q=x+(wy+1+b)*W;if(q>=N)break;if(solid[q]===7&&(wallH[q]||4)>b+2.2)return false}return true};// a column this close draws over the piece
  // how far what's drawn at tile (x,wy) reaches past its tile into the wall run beside it: a fireplace's mantel, a doorway's jamb sconces
  // wall rhythm (design bible): n pieces of width w laid along a stretch a..b with the same gap between every neighbour and at both ends
  const evenRow=(a,b,w,n)=>{const g=(b-a-n*w)/(n+1);return[...Array(n).keys()].map(i=>a+g+i*(w+g))},
    /* a window's slot is w tiles but what you see (the recess, decoArt: eW=w*8-3 sixteenths each side) is narrower: space by what's seen */winRow=(a,b,w,n)=>{const v=(w*8-3)/8,e=(w-v)/2;return evenRow(a,b,v,n).map(x=>x-e)},fitN=(L,w,max)=>Math.min(max,Math.floor((L-1)/(w+1)));
  const reach=(x,wy)=>{const k=x+wy*W;if(solid[k]===6)return .25;if(doorMask&&doorMask[k]){const d=doors.find(d=>d.horiz&&d.y===wy&&x>=d.x&&x<d.x+d.w);return d&&d.st!=='arch'?.6:0}return 0};
  for(const r of rooms){const ks=kinds(r),k0=Math.floor(Math.random()*ks.length);
    // the chapel: a stained-glass window in every bay between the shafts along its north wall, centred in the bay
    /* the monastery's abbey: the castle chapel's windows along the north walls of its church (stained glass, the choir), refectory, chapter house
       and dormitory (plain glass), evenly spaced on each run of wall; long flooded and left, some panes are broken out, a few windows badly */
    /* the abbey's front (top of the forest): one window (the abbey's broken clear glass) centred in each stretch of wall either side of the doors */
    if(r.role==='front'&&r.wing==='abbey'){for(const[rx,ry,rw]of r.rects){const wy=ry-1;for(let x=rx,s0=-1;x<=rx+rw;x++){const g=x<rx+rw&&open(x,wy,1,1)&&cellOf[x+ry*W]===r.i;if(g&&s0<0)s0=x;if(g||s0<0)continue;const L=x-s0,G2=L1.grand,dr=(L1.doors||[]).find(q=>q[1]===wy),rl=G2&&G2.banister.filter(q=>q[1]===ry).map(q=>q[0]+.5),side=dr&&s0<dr[0],rail=rl&&rl.length?(side?Math.min(...rl):Math.max(...rl)):null,mid=dr&&rail!=null?(side?(rail+dr[0])/2:(dr[0]+dr[2]+rail)/2):s0+L/2/* centred between the balustrade's rail and the doors */,x0=mid-1.5,i0=Math.floor(x0+1e-6),i1=Math.ceil(x0+3-1e-6);s0=-1;if(L<4)continue;
        let ok=true;for(let q2=i0;q2<i1;q2++)if(decoOf[q2+wy*W]>=0)ok=false;if(!ok)continue;for(let q2=i0;q2<i1;q2++)decoOf[q2+wy*W]=decor.length;
        const rb=Math.random();decor.push({kind:'window',stained:0,clear:1,broke:rb<.25?0:rb<.7?2+Math.floor(Math.random()*4):7+Math.floor(Math.random()*8)/* the abbey's own windows, inside: clear leaded glass, panes broken out, a few badly */,lift:0,x:x0,y:wy,w:3,h:wallH[i0+wy*W],rot:r.rot||0,cl:CLOTH.chapel,wing:r.wing,v:0,lit:false,room:r.i,big:false})}}continue}
    if(r.role==='abbey'&&/^(ab_choir|swarm_ref|ab_chapter|ab_dorm|ab_kitchen)$/.test(r.id)){const st=r.id==='ab_choir';for(const[rx,ry,rw]of r.rects){const wy=ry-1;
      for(let x=rx,s0=-1;x<=rx+rw;x++){const g=x<rx+rw&&open(x,wy,1,1)&&cellOf[x+ry*W]===r.i;if(g&&s0<0)s0=x;if(g||s0<0)continue;const L=x-s0,n=fitN(L,3,99);
        for(const x0 of n>0?winRow(s0,x,3,n):[]){const i0=Math.floor(x0+1e-6),i1=Math.ceil(x0+3-1e-6);let ok=true;for(let q2=i0;q2<i1;q2++)if(decoOf[q2+wy*W]>=0)ok=false;if(!ok)continue;
          const rb=Math.random(),broke=rb<.35?0:rb<.75?2+Math.floor(Math.random()*4):7+Math.floor(Math.random()*8);
          for(let q2=i0;q2<i1;q2++)decoOf[q2+wy*W]=decor.length;decor.push({kind:'window',stained:st?1:0,clear:st?0:1,broke,lift:0,x:x0,y:wy,w:3,h:wallH[i0+wy*W],rot:r.rot||0,cl:CLOTH.chapel,wing:r.wing,v:0,lit:false,room:r.i,big:false})}s0=-1}}}
    /* the monastery's abbey: iron wall torches along the north walls of its rooms and passages, between the windows, evenly spaced (about one to 7
       tiles of wall), all cold: you light them with your flame (scons, like the castle's) */
    if(CRM&&r.role==='abbey'){for(const[rx,ry,rw]of r.rects){const wy=ry-1;for(let x=rx,s0=-1;x<=rx+rw;x++){const g=x<rx+rw&&open(x,wy,1)&&cellOf[x+ry*W]===r.i&&decoOf[x+wy*W]<0;if(g&&s0<0)s0=x;if(g||s0<0)continue;const a=s0,L=x-a;s0=-1;if(L<3)continue;
      for(const x0 of evenRow(a,x,1,Math.max(1,Math.min(4,Math.round(L/7))))){const i=Math.round(x0);if(decoOf[i+wy*W]>=0||decoOf[i-1+wy*W]>=0||decoOf[i+1+wy*W]>=0)continue;
        const d={kind:'sconce',x:i,y:wy,w:1,h:wallH[i+wy*W],rot:0,cl:[0,0,0],wing:r.wing,v:0,lit:false,fl:i+.5>rx+rw/2,room:r.i,heat:0,lx:i+.5,ly:wy+1.5,cell:cellOf[i+ry*W],big:false};decoOf[i+wy*W]=decor.length;decor.push(d);WTORCH.push(d)}}}}
    if(r.id==='nave'){const[rx,ry,rw,rh]=r.rects[0],wy=ry-1,sy=ry+rh;
      /* the chapel's windows follow the wall, not the piers: each run of wall (corner or doorway to corner or doorway) gets as many as fit with at least
         a tile between, evenly spaced (wall rhythm); a pier may stand in front of one. North: stained glass, all at one height, raised floor or not */
      for(let x=rx,s0=-1;x<=rx+rw;x++){const g=x<rx+rw&&open(x,wy,1,1)&&cellOf[x+ry*W]===r.i;if(g&&s0<0)s0=x;if(g||s0<0)continue;const L=x-s0,n=fitN(L,3,99);
        for(const x0 of n>0?winRow(s0,x,3,n):[]){const i0=Math.floor(x0+1e-6),i1=Math.ceil(x0+3-1e-6);let ok=true;for(let q2=i0;q2<i1;q2++)if(decoOf[q2+wy*W]>=0)ok=false;if(!ok)continue;
          for(let q2=i0;q2<i1;q2++)decoOf[q2+wy*W]=decor.length;decor.push({kind:'window',stained:1,lift:0,x:x0,y:wy,w:3,h:wallH[i0+wy*W],rot:r.rot||0,cl:CLOTH.chapel,wing:r.wing,v:0,lit:false,room:r.i,big:false})}s0=-1}
      /* south wall (cut low in the 3/4 view): glazed embrasures in the cut top, the moon casting their colours in on the floor; on whole tiles (the cut is drawn per tile) */
      for(let x=rx,a=-1;x<=rx+rw;x++){const g=x<rx+rw&&solid[x+sy*W]===1&&!pit[x+sy*W];if(g&&a<0)a=x;if(g||a<0)continue;const L=x-a,n=fitN(L,3,99);
        for(const x1 of n>0?winRow(a,x,3,n):[]){const x0=Math.round(x1);swins.push({x:x0,y:sy,w:3});for(let q2=x0;q2<x0+3;q2++)swinAt[q2+sy*W]=swins.length}a=-1}}
    if(r.id==='galW'||r.id==='galE'){for(const[rx,ry,rw]of r.rects){const wy=ry-1;for(let x=rx,s0=-1;x<=rx+rw;x++){const g=x<rx+rw&&open(x,wy,0,1)&&cellOf[x+ry*W]===r.i;if(g&&s0<0)s0=x;if(g||s0<0)continue;
        /* the galleries (their own rule): the pilasters against this run split it at their visible faces; each stretch gets one set of three windows,
           a tile of wall between them (by what's seen of each), the set centred between the pilasters (or corner and pilaster) */
        const E=[s0];for(const S of L1C)if(S.half==='n'&&S.y===ry&&S.x>=s0&&S.x+S.s<=x){const b=halfBox(S);E.push(b[0],b[2])}E.push(x);E.sort((p,q)=>p-q);s0=-1;
        for(let i=0;i+1<E.length;i+=2){const a=E[i],b2=E[i+1],v=(3*8-3)/8,e=(3-v)/2,gw=3*v+2;if(b2-a<gw+2)continue;const g0=(a+b2)/2-gw/2,set=[0,1,2].map(q=>g0+q*(v+1)-e);
          {let ok=true;for(const x0 of set)for(let q2=Math.floor(x0+1e-6);q2<Math.ceil(x0+3-1e-6);q2++)if(decoOf[q2+wy*W]>=0)ok=false;if(!ok)continue}
          for(const x0 of set){const i0=Math.floor(x0+1e-6),i1=Math.ceil(x0+3-1e-6);for(let q2=i0;q2<i1;q2++)decoOf[q2+wy*W]=decor.length;/* the set's slots may share a tile: it's one piece of wall */
            decor.push({kind:'window',clear:1,x:x0,y:wy,w:3,h:wallH[i0+wy*W],rot:r.rot||0,cl:CLOTH[r.wing]||CLOTH.rim,wing:r.wing,v:0,lit:false,room:r.i,big:false})}}}}continue}
    for(const[rx,ry,rw]of r.rects){const wy=ry-1,ax=rx+rw/2,cand=[],runs=[];let s0=-1;
      for(let x=rx;x<=rx+rw;x++){const g=x<rx+rw&&open(x,wy)&&cellOf[x+ry*W]===r.i;if(g&&s0<0)s0=x;if(g||s0<0)continue;
        // the run's ends are the edges you see: the room's corner, or the far edge of the fireplace / doorway / pilaster that ends it
        const a=s0+(s0>rx?reach(s0-1,wy):0),b=x-(x<rx+rw?reach(x,wy):0),L=b-a,t0=s0,t1=x;s0=-1;if(L<LAYOUT.DECO_RUN)continue;
        const n=Math.max(1,Math.round(L/((LAYOUT.DECO_MIN+LAYOUT.DECO_MAX)/2)));
        for(let i=0;i<n;i++)cand.push({c:a+L*(i+.5)/n,share:L/n,t0,t1,outer:(wallH[t0+wy*W]||0)>=GRADE.outer-.01});
        runs.push({a,b,t0,t1})}
      // pieces the same distance from the room's axis are a matching pair: same kind, same look
      const offs=[...new Set(cand.map(o=>Math.round(Math.abs(o.c-ax))))].sort((a,b)=>a-b);
      for(const o of cand){if(o.orn&&APM)continue;/* no gargoyles on the castle's front */const g=offs.indexOf(Math.round(Math.abs(o.c-ax)));let kind=o.orn?'gargoyle':o.outer?'window':null;
        // the room's kind for this pair, or the next one down that leaves a tile of wall either side in its share
        for(let q=0;q<ks.length&&!kind;q++){const kk=ks[(k0+g+q)%ks.length];if(KW[kk]+1<=o.share)kind=kk}if(!kind||(APM&&kind==='gargoyle'))continue;
        if(kind==='window'&&o.share<5)continue;const big=kind==='painting'&&r.g==='arena'&&o.share>=6.5,w=kind==='window'?4:big?5:KW[kind],x0=o.c-w/2,i0=Math.floor(x0+1e-6),i1=Math.ceil(x0+w-1e-6);// centred exactly, even off the tile grid
        if(i0<o.t0||i1>o.t1)continue;let ok=true;for(let q=i0;q<i1;q++)if(decoOf[q+wy*W]>=0)ok=false;if(!ok)continue;
        const v=(g*7+r.i*3)%4,sg=kind==='window'&&r.wing==='abbey'/* the abbey's front: stained glass, like a church */,d={kind,clear:kind==='window'&&!sg?1:0,stained:sg?1:0,/* every plain window: the same clear glass, unbroken */x:x0,y:wy,w,h:wallH[i0+wy*W],rot:r.rot||0,cl:CLOTH[r.wing]||CLOTH.rim,wing:r.wing,v,lit:kind==='sconce'&&(r.rot||0)<=1&&((g+r.i)%2===0),room:r.i,big};
        for(let q=i0;q<i1;q++)decoOf[q+wy*W]=decor.length;decor.push(d)}
      // then the stretches left over: any 3.5+ tiles of bare wall between a piece and the next piece or the run's end gets a gargoyle on a corbel, centred
      // Taken outside in along the wall, they go in pairs: two faces or two figures, the same design, mirrored to face each other; the
      // pairs alternate faces and figures outward from the axis. A pair drips or stays dry together (see the drip spots)
      const gsp=[];if(!APM)for(const u of runs){/* none on the castle's front */const ps=decor.filter(d=>d.y===wy&&d.room===r.i&&d.x>=u.a-1e-6&&d.x+d.w<=u.b+1e-6).sort((p,q)=>p.x-q.x),E=[u.a,...ps.flatMap(d=>[d.x,d.x+d.w]),u.b];
        for(let i=0;i+1<E.length;i+=2){const fa=E[i],fb=E[i+1];if(fb-fa<3.5)continue;const c=(fa+fb)/2,x0=c-1,i0=Math.floor(x0+1e-6),i1=Math.ceil(x0+2-1e-6);let ok=true;for(let q=i0;q<i1;q++)if(decoOf[q+wy*W]>=0)ok=false;if(!ok)continue;gsp.push({c,x0,i0,i1});for(let q=i0;q<i1;q++)decoOf[q+wy*W]=-2}}
      gsp.sort((a,b)=>a.c-b.c);const NF=GARG.filter(G=>!G.f).length,NM=GARG.length-NF,np=Math.ceil(gsp.length/2);
      gsp.forEach((o,k)=>{const{c,x0,i0,i1}=o,g=np-1-Math.min(k,gsp.length-1-k),left=k<gsp.length/2-.25,/* paired outside in by order along the wall: g counts out from the middle */face=(g+r.i+wy)%2===1,gi=face?NF+(r.i*3+g)%NM:(r.i*5+g*2)%NF,
          v=gi+(left?0:GARG.length),G=GARG[gi],fl=left?1:-1,h=wallH[i0+wy*W],K=G.k||1.05,gz=wallPeak(h)-34;// its frame's peak at the wall's ornament line, level with the niches
        const d={kind:'gargoyle',x:x0,y:wy,w:2,h,rot:r.rot||0,cl:CLOTH.rim,wing:r.wing,v,lit:false,room:r.i,gz,drip:face&&(g*3+r.i+wy)%3<2,/* only the faces leak */mx:16+fl*G.m[0]*K,mz:gz+G.m[1]*(G.kz||K)+(G.dz||0)};for(let q=i0;q<i1;q++)decoOf[q+wy*W]=decor.length;decor.push(d)})}}}
// Wall pieces are painted once, in their own colours, into a cached image and aged there (grime, drip stains, dust, chips); each frame the cache
// is laid on the wall tinted like the wall: greyed and pulled to the wall's dark blue in the dark, its own colours coming back only in firelight.
// So nothing stands out from the stone it hangs on. Drawn whole once its last wall tile (i, d.y) is drawn, clipped to the face it hangs on.
function drawDeco(d,i,x,top,yb){if(d.lift)yb-=d.lift*TS;/* above a raised floor (the chancel): stands on that floor */let glow=null;const u=Math.max(1,Math.round(TS/16)),wy=d.y+1,cx=d.x+d.w/2;if(!faceSeen(cx,wy)&&!(d.kind==='sconce'&&d.lit))return;/* a burning torch shows from anywhere you can see the wall: its iron goes dark with the face, its fire doesn't */
  const lx=d.kind==='gargoyle'?0:cx<(LX||0)?1:0,cut=d.kind==='window'||d.kind==='niche',key=u+'|'+(d.kind==='niche'||d.kind==='gargoyle'?lx:0);
  if(!d.img||d.key!==key){d.key=key;d.img=decoArt(d,u,lx)}const c=d.img;
  // one light model (design bible): the darkness veil and flame warmth from wallLight at the piece's own foot and height, like propTone
  const L=wallLight(cx,wy,d.zm||2),B=1-(1-L[0])*DK88,B2=B,Wm=Math.min(.42,L[1])*(d.kind==='sconce'?.25:1)/* dark iron takes little of the warmth: it stays dark, the flame shows on its edges */,T=drawDeco.t||(drawDeco.t=document.createElement('canvas'));
  if(T.width<c.width||T.height<c.height){T.width=Math.max(T.width,c.width);T.height=Math.max(T.height,c.height)}const g=T.getContext('2d');
  g.globalCompositeOperation='copy';g.drawImage(c,0,0);
  // propTone's order: what isn't the walls' stone first takes the cold blue cast (burnt off by flame warmth), then the veil, then the warmth
  if(!cut&&d.kind!=='gargoyle'&&!UNLIT){g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(60,80,190,${(Math.max(0,1-Wm*4)*(d.kind==='sconce'?.18:.6)).toFixed(3)})`;g.fillRect(0,0,c.width,c.height)}
  g.globalCompositeOperation='source-atop';const hid=!faceSeen(d.x+.15,wy)||!faceSeen(d.x+d.w-.15,wy);g.fillStyle=`rgba(0,1,6,${(hid?.9:1-B).toFixed(3)})`;g.fillRect(0,0,c.width,c.height);/* the veil laid on the piece only (soft shadows stay dark); a face partly out of sight goes dark, as shadeWall does */
  if(Wm>.01){g.fillStyle=`rgba(255,150,70,${Wm.toFixed(3)})`;g.fillRect(0,0,c.width,c.height)}g.globalCompositeOperation='source-over';
  const fTop=top+TS,xl=X(Math.floor(d.x+1e-6)),ox=Math.round(X(d.x)-4*u),oy=Math.round(yb-c.height);ctx.save();ctx.beginPath();ctx.rect(xl,fTop,x+TS-xl,yb-fTop);ctx.clip();
  const paint=()=>ctx.drawImage(T,0,0,c.width,c.height,ox,oy,c.width,c.height);if(c.sh)ctx.drawImage(c.sh,ox,oy);/* shadows on the wall (a gargoyle's): no rim */paint();
  // and like every prop: rimLight, as one shape: a rim on the edges facing the light, a silhouette when backlit. Openings cut into the wall are the wall: no rim
  if(!cut&&d.kind!=='gargoyle'&&d.kind!=='banner')/* a gargoyle is carved from the wall: no rim, like the openings; a banner is cloth hanging flat on it: no rim either */rimLight(cx,wy+.05,d.zm||2,ox,oy,c.width,c.height,paint,{seen:true,rk:d.kind==='sconce'?.4:1});
  if(d.kind==='gargoyle'&&d.drip)for(const f of fallers)if(f.garg===d){ctx.fillStyle='rgba(170,215,255,.85)';ctx.fillRect(Math.round(X(f.x)/u)*u,Math.round((Y(f.y)-f.z*TS)/u)*u,u,u*(f.vz<-8?3:2))}// its drops, over the face (drawSpray draws them over the floor)
  if(d.kind==='window'&&d.panes&&!hid){// dark old glass catches the flame: each pane where the light would mirror toward you, broken up pane by pane
    const Lt=[[LX,LY,jets.length?1:.55]];for(const l of lastLs)if(l[4]&&l[4][0]==='2'&&l[4][4]==='1'&&l[3]>.2&&l[2]>1.2&&l[1]>wy-.2)Lt.push([l[0],l[1],Math.min(1,l[3])]);const x0=ox+4*u;ctx.globalCompositeOperation='lighter';
    d.panes.forEach(([px,pz,pw,ph],n)=>{const wx=d.x+(px+pw/2)/16,wz=(pz+ph/2)/16;let a=0,gx=0;
      // a flame D tiles out from the glass, about a tile up, mirrors toward the camera about (1 + D) tiles up the glass: close fire lights the low
      // panes and the glint climbs as it backs off; panes near the flame also pick up its glow whatever the angle
      for(const[lx,ly,s]of Lt){const D=Math.max(0,ly-wy),dx=lx-wx;if(D>9||ly<wy-.2)continue;const spec=Math.exp(-((dx/(.35+D*.1))**2)-(((wz-(1+D))/.9)**2)),
        prox=1/(1+(dx*dx+D*D+(wz-1)**2)*.35),g=s*(1-D/9)*(spec*.75+prox*.45);if(g>a){a=g;gx=dx}}
      const wav=Math.sin(n*12.9898)*43758.5453%1,wob=(.3+.7*Math.abs(wav))*(.85+.15*Math.sin(t*.9+n)),A=Math.min(.75,a*wob*1.4);if(A<.03)return;/* old wavy glass: only some panes catch it */const X0=Math.round(x0+px*u),Y0=Math.round(yb-(pz+ph)*u);
      ctx.fillStyle=`rgba(255,150,70,${(A*.5).toFixed(3)})`;ctx.fillRect(X0+u,Y0,Math.round((pw-1)*u),Math.round((ph-1)*u));
      const sx=Math.max(1,Math.min(pw-2,Math.round(pw/2+gx*3)));ctx.fillStyle=`rgba(255,210,140,${A.toFixed(3)})`;ctx.fillRect(X0+sx*u,Y0+u,u,u);ctx.fillRect(X0+(sx-1)*u,Y0+2*u,u,u);ctx.fillStyle=`rgba(255,190,110,${(A*.5).toFixed(3)})`;ctx.fillRect(X0+(sx-1)*u,Y0+3*u,u,u)});/* a short streak */
    ctx.globalCompositeOperation='source-over'}
  if(d.kind==='sconce'&&d.lit){const x0=ox+4*u,TZ=sconceZ(d),T=SCT.T,H=SCT.H,ga=.75+.25*Math.sin(t*7+d.x*3)+Math.random()*.08,G=(a,row,w,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x0+a*u),Math.round(yb-(TZ-row+1)*u),Math.round(w*u),Math.round(u))};
    ctx.globalCompositeOperation='lighter';SCT.W.forEach((w,k)=>{if(k&&k<6)G(8-(w>>1)+1,T+k,w-2,`rgba(255,170,70,${(.55*ga).toFixed(3)})`)});for(let row=T+7;row<T+6+H;row++)G(6,row,5,`rgba(255,${row<T+10?130:100},45,${(.5*ga).toFixed(3)})`);ctx.globalCompositeOperation='source-over';// the cage full of fire glows in its mouth and between its bars
    if(hid)glow=[x0+8.5*u,yb-(TZ-T-2)*u,ga];/* its face is dark from here (you're behind the wall): the fire still glows, drawn unclipped below */
    torchFire(x0+8.5*u,yb-(TZ-T-4)*u,0,{s:1.05,k:d.x*.37+(d.fl?3:0)});// the fire rises out of the mouth, in front of the back spikes
    if(c.fr){const F=drawDeco.f||(drawDeco.f=document.createElement('canvas'));if(F.width<c.width||F.height<c.height){F.width=Math.max(F.width,c.width);F.height=Math.max(F.height,c.height)}const f=F.getContext('2d');f.globalCompositeOperation='copy';f.drawImage(c.fr,0,0);f.globalCompositeOperation='source-atop';
      if(!UNLIT){f.fillStyle=`rgba(60,80,190,${(Math.max(0,1-Wm*4)*.18).toFixed(3)})`;f.fillRect(0,0,c.width,c.height);}f.fillStyle=`rgba(0,1,6,${(hid?.9:1-B2).toFixed(3)})`;f.fillRect(0,0,c.width,c.height);if(Wm>.01){f.fillStyle=`rgba(255,150,70,${Wm.toFixed(3)})`;f.fillRect(0,0,c.width,c.height)}f.globalCompositeOperation='source-over';
      ctx.drawImage(F,0,0,c.width,c.height,ox,oy,c.width,c.height)}}// its front bars, spikes and rings stand in front of the fire, toned like the rest of it
  ctx.restore();if(glow){const[sx,sy,ga]=glow,rr=TS*1.6,gg=ctx.createRadialGradient(sx,sy,0,sx,sy,rr);gg.addColorStop(0,`rgba(255,150,70,${(.28*ga).toFixed(3)})`);gg.addColorStop(1,'rgba(255,120,50,0)');ctx.globalCompositeOperation='lighter';ctx.fillStyle=gg;ctx.fillRect(sx-rr,sy-rr,rr*2,rr*2);ctx.globalCompositeOperation='source-over'}}
