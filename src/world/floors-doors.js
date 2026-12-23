// ---------- room floors: each a tileable 64x64-texel (4x4 tile) pattern, kept dark and cold so the lighting stays in charge ----------
const FLOORK=['flag','run','brick','dirt','plank','drain','checker','tile','cobble','inlaid','nave','turf','path','litter','mud','water','litter1','litter2','litter3','sand'];/* new kinds go on the end: indices are stored per tile */
/* flagstones (every cobbled floor, in and out): big flat slabs of many shapes set in dark earth, NES style: each slab one flat tone with a lit
   rim on its top-left and a dark step on its bottom-right, the earth showing black in the joints, a few gone. The slabs are the cells of a
   wrapped Voronoi pattern over the 64 px tile (seeds thrown at random, each with its own room K.d*K.v, so big slabs lie among small ones and
   outlines vary: long, squat, four- to seven-sided); a joint is where a pixel is nearly as close to a second seed (path: smaller, looser, more gone). Distances run a little longer
   north-south so the slabs lie flat in the 3/4 view. The texture keeps which slab each pixel is (c.cob), so where the paving ends every
   slab that would be cut is left out, and a few more beside the edge (drawFloorTex, cobEdge): it ends in whole stones, never a straight cut */
const CBS={cobble:{d:12.5,v:[.7,1.4],j:[1.3,2.1],gone:.03},path:{d:10.5,v:[.7,1.35],j:[1.4,2.4],gone:.07},sy:1.25/* north-south stretch of distance */,drop:.25/* edge tiles: share of the whole slabs also left out */,
  T:[8,18,44,62]/* brightness: earth, dark side, stone, lit rim */};
function cobTex(kind,c,D,S,rn){const K=CBS[kind],st=[],wrap=v=>((v%S)+S)%S,dd=(ax,ay,bx,by)=>{let dx=Math.abs(ax-bx),dy=Math.abs(ay-by);dx=Math.min(dx,S-dx);dy=Math.min(dy,S-dy)*CBS.sy;return Math.hypot(dx,dy)};
  for(let t=0;t<4000;t++){const x=rn()*S,y=rn()*S,r=K.d*(K.v[0]+rn()*(K.v[1]-K.v[0]));if(st.every(s=>dd(s.x,s.y,x,y)>=(s.r+r)/2))st.push({x,y,r,g:K.j[0]+rn()*(K.j[1]-K.j[0]),t:rn()<.5?0:-4,gone:rn()<K.gone})}
  const id=new Int16Array(S*S).fill(-1);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){let a=1e9,b=1e9,q=-1;st.forEach((s,i)=>{const d=dd(s.x,s.y,x+.5,y+.5);if(d<a){b=a;a=d;q=i}else if(d<b)b=d});
    const s=st[q];if(s.gone||b-a<s.g)continue;id[x+y*S]=q;
    const ux=x-s.x>S/2?x-S:x-s.x<-S/2?x+S:x,uy=y-s.y>S/2?y-S:y-s.y<-S/2?y+S:y,tk=(ux>>4)+','+(uy>>4);/* the tiles it covers, in the slab's own unwrapped frame */
    s.tc=s.tc||new Set();s.tc.add(tk)}
  st.forEach(s=>{s.tl=[...(s.tc||[])].map(t=>t.split(',').map(Number))});
  const T=CBS.T,col=L=>[L*.66,L*.75,Math.min(255,L*1.59)];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=id[x+y*S],o=(x+y*S)*4;let L=T[0];if(q>=0){const s=st[q],at=(a,b)=>id[wrap(a)+wrap(b)*S]===q;
      L=T[2]+s.t;if(!at(x-1,y-1)||!at(x-1,y)&&!at(x,y-1))L=T[3]+s.t;else if(!at(x+1,y+1)||!at(x+1,y)||!at(x,y+1)||!at(x+1,y+2)&&!at(x,y+2))L=T[1]+s.t/* lit rim top-left, a two-pixel dark step bottom-right */}
    else if(((x*7+y*13)%23)===0)L=T[0]+5;/* a grain of grit in the earth */
    const v=col(L);D[o]=v[0];D[o+1]=v[1];D[o+2]=v[2];D[o+3]=255}
  c.cob={id,st,S,earth:col(T[0])}}
/* which slabs a tile of the repeat holds, each with the tiles it covers (offsets from this one) and the tile its seed is in (to name the
   slab in the world, so every tile it covers agrees on it); cached */
function cobSlabs(c,tx,ty){const C=c.cob,k=tx+ty*4;C.sl=C.sl||[];if(C.sl[k])return C.sl[k];const seen=new Set(),r=[];
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const q=C.id[tx*16+x+(ty*16+y)*C.S];if(q<0||seen.has(q))continue;seen.add(q);const s=C.st[q];
    const[a,b]=s.tl.find(([a,b])=>(a&3)===tx&&(b&3)===ty);r.push({q,rel:s.tl.map(([u,v])=>[u-a,v-b]),sd:[Math.floor(s.x/16)-a,Math.floor(s.y/16)-b]})}
  return C.sl[k]=r}
/* a tile of the paving with some slabs left out (the earth showing); cached by the slabs dropped */
function cobEdge(c,tx,ty,drop){const k=tx+','+ty+':'+drop.join(',');c.ce=c.ce||new Map();let e=c.ce.get(k);if(e)return e;const C=c.cob,S=C.S,x0=tx*16,y0=ty*16;
  e=document.createElement('canvas');e.width=e.height=16;const g=e.getContext('2d');g.drawImage(c,x0,y0,16,16,0,0,16,16);const im=g.getImageData(0,0,16,16),D=im.data;
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const q=C.id[(x0+x)+(y0+y)*S];if(q>=0&&drop.includes(q)){const o=(x+y*16)*4;D[o]=C.earth[0];D[o+1]=C.earth[1];D[o+2]=C.earth[2]}}
  g.putImageData(im,0,0);c.ce.set(k,e);return e}
const WILDG=new Set(['litter','mud','water','litter1','litter2','litter3','sand']),WILDI=new Set([...WILDG].map(f=>2+FLOORK.indexOf(f)));/* the forest grounds: no grass grows through them */
function floorTex(kind){const S=64,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S),D=id.data,MK=new Uint8Array(S*S);let h=7;for(const ch of kind)h=(Math.imul(h,31)+ch.charCodeAt(0))>>>0;const rn=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)/4294967296;
  if(kind==='cobble'||kind==='path'){cobTex(kind,c,D,S,rn);g.putImageData(id,0,0);return c}/* cobbles: round stones set in the earth (cobTex) */
  if(kind.startsWith('litter')||kind==='mud'||kind==='water'||kind==='sand'){if(kind!=='litter'){h=7;for(const ch of'litter')h=(Math.imul(h,31)+ch.charCodeAt(0))>>>0}/* the thinning litter: the same leaves, fewer of them (a subset, so neighbours match) */wildTex(kind,D,S,rn);g.putImageData(id,0,0);return c}
  const wrap=v=>((v%S)+S)%S,grid=(w,hh,off)=>(x,y)=>{const r=Math.floor(wrap(y)/hh);return r*100+Math.floor(wrap(x+(r%2)*off)/w)%(S/w)};
  let own,base=[28,32,68],mort=[10,11,26],tv=10,alt=null,post=null,wood=false;
  if(kind==='flag')own=grid(16,16,8);
  else if(kind==='run'){own=grid(16,8,8);base=[26,30,62];tv=12}
  else if(kind==='brick'){own=(x,y)=>{x=wrap(x);y=wrap(y);const b=(x>>4)+(y>>4)*4,o=((x>>4)+(y>>4))%2;return b*2+(o?(x&15)>>3:(y&15)>>3)};base=[40,30,46];mort=[14,10,18];tv=10}
  else if(kind==='dirt'){own=()=>0;base=[32,28,34];tv=0;post=(x,y)=>{const n=rn();if(((x*3+y*7)%29===0||(x*5+y*2)%31===0)&&n<.7)return[30,26,8];return n<.25?[-8,-8,-8]:n>.93?[6,6,6]:null}}
  else if(kind==='plank'){const bh=8;own=(x,y)=>{y=wrap(y);const r=Math.floor(y/bh);return r*100+Math.floor(wrap(x+r*23)/32)};base=[36,31,42];mort=[12,9,12];tv=10;wood=true}
  else if(kind==='drain'){own=grid(16,16,8);base=[26,30,58];post=(x,y)=>{x=wrap(x);y=wrap(y);if((x===31||x===32)&&y%4<2)return[-14,-14,-30];if(x>=29&&x<=34&&y>=29&&y<=34)return(x+y)%2?[-12,-12,-28]:[8,8,12];return null}}
  else if(kind==='checker'){own=(x,y)=>(wrap(x)>>4)+(wrap(y)>>4)*4;alt=o=>((o&3)+(o>>2))%2?[34,40,82]:[18,20,46];mort=[8,8,20];tv=4;post=(x,y)=>rn()<.03?[18,18,26]:null}
  else if(kind==='tile'){own=(x,y)=>(wrap(x)>>3)+(wrap(y)>>3)*8;base=[34,40,82];tv=6;post=(x,y)=>{const lx=wrap(x)&7,ly=wrap(y)&7;return Math.abs(lx-3.5)+Math.abs(ly-3.5)<1.6?[30,18,-24]:null}}
  else if(kind==='cobble'){const pts=[];for(let j=0;j<5;j++)for(let i=0;i<5;i++)pts.push([i*12.8+2+rn()*8,j*12.8+2+rn()*8]);own=(x,y)=>{let b=0,bd=1e9;for(let q=0;q<pts.length;q++){let dx=Math.abs(pts[q][0]-x),dy=Math.abs(pts[q][1]-y);dx=Math.min(dx,S-dx);dy=Math.min(dy,S-dy);const d=dx*dx+dy*dy;if(d<bd){bd=d;b=q}}return b};base=[30,32,56];tv=14}
  // the chapel: long flagstones laid along the nave, here and there an inset grave slab with a worn border and cross
  else if(kind==='nave'){own=grid(32,16,16);base=[28,31,62];tv=8;post=(x,y,o)=>{if(o%7!==3)return null;const r=Math.floor(wrap(y)/16),lx=wrap(x+(r%2)*16)&31,ly=wrap(y)&15;
    if(((lx===4||lx===27)&&ly>=3&&ly<=12)||((ly===3||ly===12)&&lx>=4&&lx<=27))return[-8,-8,-14];if((ly===7&&lx>=12&&lx<=19)||(lx===15&&ly>=5&&ly<=10))return[-6,-6,-12];return[-3,-3,-5]}}
  // outdoors: bare earth under the grass (only glimpsed between the blades); old cobbles, small and uneven, worn hollow, some gone to earth
  else if(kind==='turf'){own=()=>0;base=[50,50,50];tv=0;const LT={},lat=(i,j,p,o)=>{const k=((i%p)+p)%p+','+(((j%p)+p)%p)+','+o;return LT[k]??(LT[k]=rn())},
    vn=(x,y,c,o)=>{const p=S/c,fx=x/c,fy=y/c,i=Math.floor(fx),j=Math.floor(fy),a=fx-i,b=fy-j,sa=a*a*(3-2*a),sb=b*b*(3-2*b);return (lat(i,j,p,o)*(1-sa)+lat(i+1,j,p,o)*sa)*(1-sb)+(lat(i,j+1,p,o)*(1-sa)+lat(i+1,j+1,p,o)*sa)*sb};
    post=(x,y)=>{// plain noise: earth and short dead grass, a few octaves, no shapes (the big variation is laid over the whole courtyard, see drawGardenFloor)
      const n=vn(x,y,16,0)*.5+vn(x,y,8,1)*.3+vn(x,y,4,2)*.2,r=rn();const d=Math.round((n-.5)*34+(r-.5)*14+(r>.94?8:r<.05?-9:0));return[d,d,d]}}
  else if(kind==='path'){const pts=[];for(let j=0;j<6;j++)for(let i=0;i<6;i++)pts.push([i*10.67+1+rn()*8,j*10.67+1+rn()*8]);own=(x,y)=>{let b=0,bd=1e9;for(let q=0;q<pts.length;q++){let dx=Math.abs(pts[q][0]-x),dy=Math.abs(pts[q][1]-y);dx=Math.min(dx,S-dx);dy=Math.min(dy,S-dy);const d=dx*dx+dy*dy;if(d<bd){bd=d;b=q}}return b};base=[28,30,52];mort=[8,9,14];tv=16;post=(x,y,o)=>o%11===4?[-14,-14,-22]:null}
  else if(kind==='inlaid'){own=(x,y)=>{y=wrap(y);x=wrap(x+((y>>5)&1)*16);const lx=x&31,ly=y&31,band=lx<3||ly<3;return band?500:(x>>5)+(y>>5)*2};base=[30,34,72];post=(x,y,o)=>o===500?[22,10,-8]:null;tv=6}
  const tone=[];const T=o=>tone[o]??(tone[o]=(rn()-.5)*tv);const at=(x,y)=>own(wrap(x),wrap(y));
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=at(x,y),t=T(o),bc=alt?alt(o):base;let r=bc[0]+t,gg=bc[1]+t,b=bc[2]+t*1.4;
    const eR=at(x+1,y)!==o,eB=at(x,y+1)!==o,eL=at(x-1,y)!==o,eT=at(x,y-1)!==o;
    if(kind!=='dirt'){if(eR||eB){r=mort[0];gg=mort[1];b=mort[2];MK[x+y*S]=1}else if(eT||eL){r+=9;gg+=10;b+=18}else if(at(x+2,y)!==o||at(x,y+2)!==o){r-=4;gg-=4;b-=8}}
    if(wood&&!eR&&!eB&&((x*7+o*13)%11===0||(y+o)%3===0&&(x+o*5)%9<2)){r-=6;gg-=5;b-=6}
    const n=rn();if(NESA){}else if(n<.05){r-=5;gg-=5;b-=9}else if(n>.97){r+=6;gg+=6;b+=10}
    const p=post&&post(x,y,o);if(p){r+=p[0];gg+=p[1];b+=p[2]}
    // every floor is cast in the castle's blue stone tones: keep the pattern's brightness, drop its hue
    const L=Math.max(0,(r+gg+b)/3),q=(x+y*S)*4,tq=kind==='turf';if(NESA&&tq){/* nes: the path outside is cast in the castle's blue stone like the floors inside (was the shrine's purple) */const c=nesTex(kind,x,y,o,eR||eB,eT||eL,S);D[q]=c[0];D[q+1]=c[1];D[q+2]=c[2];D[q+3]=255;continue}D[q]=L*(tq?.5:.66);D[q+1]=L*(tq?.82:.75);D[q+2]=Math.min(255,L*(tq?1.25:1.59));D[q+3]=255;if(NESA&&MK[x+y*S]){D[q]=2;D[q+1]=2;D[q+2]=8}/* nes: black joints */}
  if(!wood&&kind!=='dirt'&&!NESA)chipTex(D,S,MK,h^0x5bd1);g.putImageData(id,0,0);return c}
function drawFloorMarks(i0,i1,j0,j1,vis){const u=Math.max(1,Math.round(TS/16)),R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  // the stairs end at their banister: outside it, the tile is plain hall floor (with the banister's shadow on it)
  if(L1M&&L1.grand&&FLOORT)for(const[bx,by,bw,bh]of L1.grand.banister)for(let j=by;j<by+bh;j++){const k=bx+j*W;if(!stair[k]||j<j0-1||j>j1+1)continue;const outerLeft=!!stair[k+1],x=X(bx),y=Y(j),hx=outerLeft?x:x+TS/2;
    ctx.drawImage(FLOORT[ftheme[cellOf[k-(outerLeft?1:-1)]]|0],(bx&3)*16+(outerLeft?0:8),(j&3)*16,8,16,hx,y,TS/2,TS);const g=ctx.createLinearGradient(outerLeft?x+TS/2:x+TS/2,0,outerLeft?x:x+TS,0);g.addColorStop(0,'rgba(0,0,8,.5)');g.addColorStop(1,'rgba(0,0,8,0)');ctx.fillStyle=g;ctx.fillRect(hx,y,TS/2,TS)}
  // thresholds under every doorway, and a worn mat either side of side doors so the way through reads from the floor
  for(const d of doors){if(d.st==='arch'||d.st==='front')continue;const n=d.w||4;if(!vis(d.horiz?d.x+n/2:d.x+.5,d.horiz?d.y+.5:d.y+n/2,n+2))continue;
    {// a stone sill through the wall: one long worn slab in mortar, so the two rooms' floors meet on it instead of on each other (side doors run it north-south, top/bottom doors east-west)
      const hz=!!d.horiz,A0=hz?X(d.x):Y(d.y),L=n*16;let h2=(d.x*73856093^d.y*19349663)>>>0;const rn=()=>(h2=(Math.imul(h2,1103515245)+12345)>>>0)/4294967296;const cuts=[0,L];
      const P=hz?(c,a,wc,ha,col)=>R(a,c,ha,wc,col):R;// (across, along) -> screen
      const SW=8,C0=Math.round((hz?Y(d.y):X(d.x))+TS/2-(SW/2+1)*u);if(!FLOORT)buildFloor();{const xd=X(d.x),yd=Y(d.y),h1=Math.round(TS/2);for(let q=0;q<n;q++){// each half of the doorway carries on the floor of the room it opens onto, so the two floors meet at the sill
        if(hz){const k=d.x+q+d.y*W,xq=X(d.x+q),sx=((d.x+q)&3)*16,sy=(d.y&3)*16;ctx.drawImage(FLOORT[ftheme[cellOf[k-W]]|0],sx,sy,16,8,xq,yd,TS,h1);ctx.drawImage(FLOORT[ftheme[cellOf[k+W]]|0],sx,sy+8,16,8,xq,yd+h1,TS,TS-h1)}
        else{const k=d.x+(d.y+q)*W,yq=Y(d.y+q);ctx.drawImage(FLOORT[ftheme[cellOf[k-1]]|0],(d.x&3)*16,((d.y+q)&3)*16,8,16,xd,yq,h1,TS);ctx.drawImage(FLOORT[ftheme[cellOf[k+1]]|0],(d.x&3)*16+8,((d.y+q)&3)*16,8,16,xd+h1,yq,TS-h1,TS)}}
        if(!hz&&isSolid(d.x,d.y-1)&&solid[d.x+(d.y-1)*W]===1)R(xd,yd,TS,TS*.22,'rgba(0,0,0,.28)')}P(C0,A0,(SW+2)*u,n*TS,'rgb(10,11,26)');for(let q=0;q+1<cuts.length;q++){const a0=cuts[q]/16*TS,a1=cuts[q+1]/16*TS,tn=Math.round((rn()-.5)*6),c=(r,g,b)=>`rgb(${r+tn},${g+tn},${b+Math.round(tn*1.4)})`,sc=C0+u,sw=SW*u,sa=A0+a0+u,sh=a1-a0-u*2;// flat and flush: only the mortar joint and wear marks, no lip or shadow
        P(sc,sa,sw,sh,c(27,31,65));
        for(let w=0;w<n*2;w++){const pc=2+Math.floor(rn()*(SW-2)),pa=cuts[q]+3+Math.floor(rn()*(cuts[q+1]-cuts[q]-6));P(C0+pc*u,A0+pa/16*TS,u,u,rn()<.5?c(22,26,58):c(35,39,80))}
        {const nc=n+1+Math.floor(rn()*n),hu=Math.floor(sh/u);for(let k=0;k<nc;k++){// pitted, crumbling patches like the floor stones' cracks
          const cc=Math.floor(rn()*(SW-2)),ca=2+Math.floor((k+rn())*(hu-6)/nc),pw=3+Math.floor(rn()*3),ph=4+Math.floor(rn()*5);for(let yy=0;yy<ph;yy++)for(let xx=0;xx<pw;xx++){const pc=cc+xx,r2=rn();if(pc>=SW||r2>.32)continue;P(sc+pc*u,sa+(ca+yy)*u,u,u,r2<.2?'rgb(12,13,30)':c(20,23,50))}}}}}}}
function mkGhost(){// side doors: the wall run south of the opening would cover it in the 3/4 view, so the caps of its first rows are cut away (value = door index+1)
  ghost=new Uint16Array(N);doors.forEach((d,di)=>{if(d.horiz)return;const n=d.w||4;for(let q=0;q<16;q++){const y=d.y+n+q;if(y>=H||!isWall(d.x,y))break;if(q<=Math.ceil(wallH[d.x+y*W]||3))ghost[d.x+y*W]=di+1}/* every tile whose top rises over the opening, however far down the run: a low wall first can have a tall one behind it */})}
function ghostCut(k){// screen y above which a cut-away wall tile is not drawn (null = draw normally)
  const g=ghost&&ghost[k];if(!g)return null;const d=doors[g-1];return Y(d.y+(d.w||4))}
function drawSideDoor(d,e){// a doorway in a side wall: the north run ends in its own stone face, the floor runs through, and the south run starts again with a capped end
  const n=d.w||4,h=wallH[d.x+(d.y+n)*W]||3;if(h<1.5||!isWall(d.x,d.y+n))return;wTarget(d.x+.5,d.y+n);const x=X(d.x),y1=Y(d.y+n),B=shadeAt(d.x+.5,d.y+n+1.3),al=Math.max(0,B-.3)*.45;
  ctx.fillStyle='#262d68';ctx.fillRect(x,y1,TS,e);if(al>.02){ctx.fillStyle=`rgba(90,140,230,${al.toFixed(3)})`;ctx.fillRect(x,y1,TS,e)}}
function drawLowDoor(d,e){// a doorway in a low wall: just the posts either side
  const n=d.w||4,yb=Y(d.y)+TS,B=shadeAt(d.x+n/2,d.y+.5);for(const px of[X(d.x)-e*2,X(d.x+n)-e]){ctx.fillStyle='#262d68';ctx.fillRect(px,yb-TS*1.25,e*3,TS*1.25);ctx.fillStyle='#4a5ab0';ctx.fillRect(px,yb-TS*1.25,e*3,e);ctx.fillStyle=`rgba(0,1,6,${((1-B)*.8).toFixed(3)})`;ctx.fillRect(px,yb-TS*1.25,e*3,TS*1.25)}}

// the forest's ground (levels/README.md: floor kinds), in the grass's own NES colours so it sits with it: black earth, violet growth, the moon's pale blue
//  litter: fallen leaves drifted over black earth, each a 3-5 px blade at its own slant, darker underneath, a few curled and pale-edged
//  mud: wet black earth, rutted, with flat puddles that hold a sliver of moonlight along their far (north) rim
//  water: the tile is mud; the pool is drawn over it, round and dark, by gDrawPools (src/outdoors/pools.js)
function wildTex(kind,D,S,rn){if(kind==='water')kind='mud';const LDN={litter:.55,litter1:.32,litter2:.17,litter3:.07}[kind]||1;/* thinner near the trunks too (owner, Dec 10) */if(LDN<1&&kind.startsWith('litter'))kind='litter';/* under a pool: mud; the water itself is drawn over it as one round pool (gDrawPools) */const px=(x,y,c)=>{x=((x%S)+S)%S;y=((y%S)+S)%S;const q=(x+y*S)*4;D[q]=c[0];D[q+1]=c[1];D[q+2]=c[2];D[q+3]=255};
  const fill=c=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++)px(x,y,c)};
  if(kind==='litter'){fill([2,2,4]);for(let y=0;y<S;y+=2)for(let x=0;x<S;x+=2)if(rn()<.08)px(x+(rn()*2|0),y,[14,8,22]);/* crumbs of earth */
    const LV=[[50,20,82],[70,30,108],[38,16,62],[100,46,140]];for(let q=0;q<150;q++){const x=rn()*S,y=rn()*S,a=rn()*Math.PI,L=3+rn()*2.5,ca=Math.cos(a),sa=Math.sin(a)*.6/* lying flat: foreshortened */,c=LV[rn()<.12?3:rn()<.3?2:rn()<.55?1:0];if(LDN<1&&((Math.imul(q+1,2654435761)>>>0)/4294967296)>LDN)continue;
      for(let s=-L/2;s<=L/2;s+=.5){const wd=Math.max(0,1-Math.abs(s)/(L/2))*1.2;for(let o=-wd;o<=wd;o+=.5){const X0=Math.round(x+ca*s-sa*o),Y0=Math.round(y+sa*s+ca*o*.6);px(X0,Y0,c)}}px(Math.round(x+ca*L/2),Math.round(y+sa*L/2),[2,2,4])/* the stalk's dark tip */}return}
  if(kind==='sand'){fill([34,32,50]);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=rn();if(n<.08)px(x,y,[24,22,38]);else if(n>.94)px(x,y,[46,44,68])}/* the beach round the sea: pale grey sand under the moon, grainy */
    for(let r=0;r<4;r++){const y0=4+r*16+rn()*6;for(let x=0;x<S;x++){const y=Math.round(y0+Math.sin(x*.19+r*2)*1.5);if(rn()<.8)px(x,y,[26,24,40]);if(rn()<.5)px(x,y-1,[42,40,62])}}/* soft ripples the wind left */
    for(let q=0;q<6;q++){const x=rn()*S|0,y=rn()*S|0;px(x,y,[58,52,74]);px(x+1,y,[30,28,44])}/* a few bits of shell */return}
  if(kind==='mud'&&CGM){for(let y=0;y<S;y++)for(let x=0;x<S;x++)px(x,y,bogPeatTex(x,y,S));return}/* the bog: peat under its soft mud (drawn over it, bogGround) */
  if(kind==='mud'){fill([8,8,18]);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=rn();if(n<.06)px(x,y,[2,2,6]);else if(n>.97)px(x,y,[18,18,36])}
    for(let r=0;r<3;r++){const y0=6+r*20+rn()*8;for(let x=0;x<S;x++){const y=Math.round(y0+Math.sin(x*.12+r)*2);px(x,y,[2,2,6]);if(rn()<.5)px(x,y-1,[22,22,44])}}/* ruts: a dark groove, its far lip catching a little light */
    for(let q=0;q<5;q++){const cx=rn()*S,cy=rn()*S,rx=3+rn()*5,ry=1.5+rn()*2;for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){const d=((x-cx)/rx)**2+((y-cy)/ry)**2;if(d<1)px(x,y,d>.55&&y<cy?[77,85,150]/* the moon along the far rim */:[12,16,40])}}return}
  if(kind==='water'){fill([12,18,52]);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=rn();if(n<.05)px(x,y,[4,6,22]);else if(n>.985)px(x,y,[16,24,62])}
    for(let q=0;q<30;q++){const x=rn()*S|0,y=rn()*S|0,L=2+rn()*5|0,c=rn()<.18?[60,68,128]:[26,38,92];for(let s=0;s<L;s++)px(x+s,y,c)}/* ripple dashes, a few glinting */return}}
