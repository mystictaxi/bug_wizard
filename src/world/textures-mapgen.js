// ---------- map ----------
let FLOORT=null,WALLT=null,doorMask=null;
// chipped brick edges, the same nicks the columns and wall ends get: the odd texel knocked off a block's edge into the mortar, now and then two.
// M marks mortar texels; chips take the mortar's own colour (sampled), so they sit in each texture's palette. Seeded, so textures stay put.
function chipTex(D,S,M,seed){let h=seed>>>0||1;const rn=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)/4294967296,w=v=>((v%S)+S)%S;let m0=-1;for(let q=0;q<S*S;q++)if(M[q]){m0=q*4;break}if(m0<0)return;
  const mc=[D[m0],D[m0+1],D[m0+2]],cut=new Uint8Array(S*S),isM=(x,y)=>M[w(x)+w(y)*S];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){if(M[x+y*S])continue;const nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>isM(x+a,y+b));if(!nb.length||rn()>.1)continue;cut[x+y*S]=1;
    if(rn()<.35){const[a,b]=nb[0],ax=b?1:0,ay=a?1:0,s2=rn()<.5?1:-1,x2=w(x+ax*s2),y2=w(y+ay*s2);if(!M[x2+y2*S]&&isM(x2+a,y2+b))cut[x2+y2*S]=1}}
  for(let q=0;q<S*S;q++)if(cut[q]){D[q*4]=mc[0];D[q*4+1]=mc[1];D[q*4+2]=mc[2]}}
function buildWallTex(){// big ashlar blocks (2 tiles wide, 1 tall), staggered, tileable 64x64 texels
  const S=64,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S),D=id.data,MK=new Uint8Array(S*S);let h=424242;const rn=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)/4294967296;
  const own=new Int16Array(S*S),tone=[];let n=0;for(let row=0;row<4;row++){const off=(row%2)*16;for(let b=0;b<2;b++){tone.push({t:(rn()-.5)*9,chip:rn()<.35,cx:Math.floor(rn()*28)+2,cy:Math.floor(rn()*12)+2});for(let yy=0;yy<16;yy++)for(let xx=0;xx<32;xx++)own[((off+b*32+xx)%S)+(row*16+yy)*S]=n;n++}}
  const at=(x,y)=>own[((x+S)%S)+((y+S)%S)*S];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=at(x,y),T=tone[o];let r=17+T.t,gg=21+T.t,b=60+T.t*1.6;
    const eR=at(x+1,y)!==o,eB=at(x,y+1)!==o,eL=at(x-1,y)!==o,eT=at(x,y-1)!==o;
    if(eB||eR){r=7;gg=8;b=24;MK[x+y*S]=1}else if(eT){r+=14;gg+=18;b+=46}else if(eL){r+=8;gg+=10;b+=26}else if(at(x,y+2)!==o||at(x+2,y)!==o){r-=5;gg-=6;b-=14}
    const lx=((x-(at(x,y)%2?0:0))%32+32)%32;if(T.chip&&Math.abs(x%32-T.cx)<2&&Math.abs((y%16)-T.cy)<2){r-=6;gg-=7;b-=18}
    const nz=rn();if(!NESA){if(nz<.07){r-=5;gg-=5;b-=12}else if(nz>.96){r+=6;gg+=7;b+=16}}else if(MK[x+y*S]){r=2;gg=2;b=8}/* nes: clean blocks, black joints */
    const q=(x+y*S)*4;D[q]=r;D[q+1]=gg;D[q+2]=b;D[q+3]=255}
  if(!NESA)chipTex(D,S,MK,4243);g.putImageData(id,0,0);WALLT=c}
function wallTexCol(i,wy0,wy1,x,yb,jb){// draw world-anchored wall texture for column i between world rows wy0..wy1 (tiles); yb = screen y of world row jb
  const KD=wallKind()/* the map's kind of wall (props/wall/board_wall.js) */,WT=KD.tex(),tw=WT.width,th=WT.height,oy=KD.foot?jb:0;let wy=wy0;while(wy<wy1-1e-6){const ty=Math.round((((wy-oy)*16)%th+th)%th*1e4)/1e4%th,take=Math.min(wy1-wy,(th-ty)/16);ctx.drawImage(WT,(i*16)%tw,ty,16,take*16,x,Math.round(yb-(jb-wy)*TS),TS,Math.ceil(take*TS));wy+=take}}
function buildFloor(){// tileable 4x4-tile castle flagstone texture (two tones: chambers / halls)
  FLOORT=[];for(const th of[0,1]){const S=64,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S),D=id.data,MK=new Uint8Array(S*S);let h=th?987654:123457;const rn=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)/4294967296;
    const base=th||NESA/* one slab, whatever the room's height: a low room's was darker */?[30,34,74]:[26,29,60],own=new Int16Array(S*S).fill(-1),stones=[];
    for(let row=0;row<4;row++){const y0=row*16;let x=(row%2)*8,left=S;const ws=[];while(left>0){ws.push(16);left-=16}
      for(const w of ws){const id2=stones.length,tone=(rn()-.5)*10;stones.push({tone,crack:rn()<.18});for(let yy=0;yy<16;yy++)for(let xx=0;xx<w;xx++){own[((x+xx)%S)+(y0+yy)*S]=id2}x+=w}}
    const at=(x,y)=>own[((x+S)%S)+((y+S)%S)*S];
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=at(x,y),st=stones[o];let r=base[0]+st.tone,gg=base[1]+st.tone,b=base[2]+st.tone*1.4;
      const edgeR=at(x+1,y)!==o,edgeB=at(x,y+1)!==o,edgeL=at(x-1,y)!==o,edgeT=at(x,y-1)!==o;
      if(edgeR||edgeB){r=10;gg=11;b=26;MK[x+y*S]=1}                       // mortar
      else if(edgeT||edgeL){r+=10;gg+=11;b+=22}               // worn top-left lip catches light
      else if(at(x+2,y)!==o||at(x,y+2)!==o){r-=5;gg-=5;b-=9}  // shadowed bottom-right
      const n=rn();if(NESA){if(MK[x+y*S]){r=2;gg=2;b=8}}else if(n<.06){r-=6;gg-=6;b-=10}else if(n>.97){r+=7;gg+=7;b+=12}
      if(st.crack&&!edgeR&&!edgeB&&((x*7+y*3+o*11)%23===0||((x+y+o)%9===0&&(x*y+o)%5===0))){r=12;gg=13;b=30}
      const q=(x+y*S)*4;D[q]=r;D[q+1]=gg;D[q+2]=b;D[q+3]=255}
    if(!NESA)chipTex(D,S,MK,th?5311:5303);g.putImageData(id,0,0);FLOORT.push(c)}for(const k of FLOORK)FLOORT.push(floorTex(k))}
let dripSpots=[],fallers=[],splashes=[];let ripples=[],drips=[],WATERF=null,wpools=[];let mapSeed=0,genTry=0,furn=null,fdir=null,fheat=null,fburn=null,fgen=null,fcaught=null,smoulder=[],igniteQ=[],water=null,burning=[],bones=[],loot=[],closets=[],altars=[],fountains=[];
const FT={TABLE:1,CHAIR:2,BARREL:3,CRATE:4,PEW:5,BED:6,SHELF:7,ALTAR:8,RACK:9,DOOR:10,FOUNT:11,BIGBED:12,GTABLE:13,RUG:14,TIPPED:15,STABLE:16,OVEN:17,CAULD:18,BLOCK:19,SACK:20,BIER:21,HEAP:22,CANDST:23,STALL:24,RUBBLE:25,SARC:26,CHEST:27,CHESTO:28,STATUE:29,DESK:30,HALTAR:31,BOOKCASE:32,BSTACK:33,NSTAND:34,BHEAP:35,STEPS:36};let covers=[],coverOf=null,runners=[],runAt=null;
function seedRng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function newSeed(){mapSeed=(Math.random()*4294967296)>>>0;try{localStorage.setItem('wx_seed',mapSeed);localStorage.setItem('wx_seedjob',job)}catch(e){}}
function loadSeed(){try{const v=localStorage.getItem('wx_seed'),j=localStorage.getItem('wx_seedjob');if(v!==null&&+j===job){mapSeed=+v;return}}catch(e){}newSeed()}
// columns never stack in a vertical line (they'd merge into one band): shift the lower one sideways, else drop it
function zigCols(){const sh=k=>Math.ceil(wallH[k]||4)+1,inLine=(k,skip)=>{const x=k%W,y=k/W|0;for(let d=-8;d<=8;d++){const kk=k+d*W;if(!d||kk===skip||y+d<0||y+d>=H||solid[kk]!==7)continue;if(d>0?d<=sh(kk):-d<=sh(k))return true}return false},ok=(nk,from)=>{const x=nk%W,y=nk/W|0;if(x<2||y<2||x>W-3||y>H-3||water[nk]||pit[nk]||lvl[nk]||stair[nk]||furn[nk])return false;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const q=nk+a+b*W;if(q!==from&&solid[q])return false}return !inLine(nk,from)};
  for(let it=0;it<4;it++){let ch=0;for(let k=0;k<N;k++){if(solid[k]!==7)continue;const y=k/W|0;for(let d=1;d<=sh(k)&&y+d<H;d++){const k2=k+d*W;if(solid[k2]!==7)continue;ch++;const h2=wallH[k2];solid[k2]=0;wallH[k2]=0;for(const dx of[1,-1,2,-2])if(ok(k2+dx,k2)){solid[k2+dx]=7;wallH[k2+dx]=h2;break}}}if(!ch)break}}
function genMap(){if(!mapSeed)loadSeed();const mr=Math.random;Math.random=seedRng(mapSeed);genTry=0;try{genMap0();zigCols()}finally{Math.random=mr}}
function genMap0(){daisLift=null;flOv=null;OUTM=null;solid=new Uint8Array(N);L1C=[];decor=[];decoOf=null;colAt=null;cellOf=new Uint8Array(N);ftheme=[];
  // ===== level layout =====
  // the gatehouse can sit anywhere (edge, corner, centre); arenas are 2-room halls; bridges (chasm halls) connect;
  // dead-end connectors become side chambers; the lair is the arena farthest from the gate by path.
  const cxy=c=>[c%G,Math.floor(c/G)],adj=(a,b)=>{const[ax,ay]=cxy(a),[bx,by]=cxy(b);return Math.abs(ax-bx)+Math.abs(ay-by)===1};
  {const pos=['left','center','bottom','corner','top','right'][Math.floor(Math.random()*6)],mid=Math.floor(G/2),r=1+Math.floor(Math.random()*(G-2));
   const sx=pos==='left'||pos==='corner'?0:pos==='right'?G-1:pos==='top'||pos==='bottom'?r:mid,sy=pos==='top'?0:pos==='bottom'||pos==='corner'?G-1:pos==='left'||pos==='right'?r:mid;SC=sx+sy*G}
  SCX=(SC%G)*C+1+(C-1)/2;SCY=Math.floor(SC/G)*C+1+(C-1)/2;OTHERC=[...Array(G*G).keys()].filter(c=>c!==SC);
  const SCN0=OTHERC.filter(c=>adj(c,SC));let edges=[],merges=[],arenaOf=[];
  for(let tries=0;tries<400;tries++){role=Array(G*G).fill('bridge');role[SC]='start';arenaOf=Array(G*G).fill(-1);merges=[];
    const pairs=[];for(let a=0;a<G*G;a++)for(let b=a+1;b<G*G;b++)if(adj(a,b))pairs.push([a,b]);shuffle(pairs);
    for(const[a,b]of pairs){if(merges.length>=6)break;if(a===SC||b===SC||SCN0.includes(a)||SCN0.includes(b)||arenaOf[a]>=0||arenaOf[b]>=0)continue;arenaOf[a]=arenaOf[b]=merges.length;role[a]=role[b]='arena';merges.push([a,b])}
    if(merges.length<6)continue;
    // every arena needs at least two connector rooms around it, so none of them ends up a dead end
    if(merges.some(([a,b])=>{const nb=new Set();for(const c of[a,b])for(let d=0;d<G*G;d++)if(adj(c,d)&&role[d]==='bridge')nb.add(d);return nb.size<2}))continue;
    const ok=(a,b)=>!(role[a]==='arena'&&role[b]==='arena')&&!((role[a]==='start'&&role[b]==='arena')||(role[b]==='start'&&role[a]==='arena'));
    const cand=[];for(let a=0;a<G*G;a++)for(let b=a+1;b<G*G;b++)if(adj(a,b)&&ok(a,b))cand.push([a,b]);shuffle(cand);
    const par=[...Array(G*G).keys()],f=x=>par[x]===x?x:(par[x]=f(par[x]));for(const[a,b]of merges)par[f(a)]=f(b);
    edges=[];const rest=[];for(const[a,b]of cand){if(f(a)!==f(b)){par[f(a)]=f(b);edges.push([a,b])}else rest.push([a,b])}
    if(new Set([...Array(G*G).keys()].map(f)).size!==1)continue;
    // no dead ends: every room (an arena counts as one room) gets at least two ways in, then a few extra loops
    {const rid=c=>arenaOf[c]>=0?'a'+arenaOf[c]:'c'+c,dg={},has=new Set(edges.map(([a,b])=>a+','+b));for(const[a,b]of edges){dg[rid(a)]=(dg[rid(a)]||0)+1;dg[rid(b)]=(dg[rid(b)]||0)+1}
     const rooms=shuffle([...new Set([...Array(G*G).keys()].map(rid))]);
     for(const r of rooms){let g2=0;while((dg[r]||0)<2&&g2++<8){const opts=rest.filter(([a,b])=>!has.has(a+','+b)&&(rid(a)===r||rid(b)===r)&&rid(a)!==rid(b));if(!opts.length)break;const e=opts[Math.floor(Math.random()*opts.length)];edges.push(e);has.add(e[0]+','+e[1]);dg[rid(e[0])]=(dg[rid(e[0])]||0)+1;dg[rid(e[1])]=(dg[rid(e[1])]||0)+1}}
     for(let q=0,g2=0;q<3&&g2<40;g2++){const e=rest[Math.floor(Math.random()*rest.length)];if(!e||has.has(e[0]+','+e[1]))continue;edges.push(e);has.add(e[0]+','+e[1]);q++}}
    break}
  // connector rooms: some are furnished side chambers (pass-through), the rest chasm bridge halls
  {const con=shuffle([...Array(G*G).keys()].filter(c=>role[c]==='bridge'));con.forEach((c,i)=>{if(i<Math.max(3,Math.round(con.length*.45)))role[c]='chamber'})}
  // path distance from the gate (merged arena halves count as one room)
  cellDist=Array(G*G).fill(1e9);{const nb=Array.from({length:G*G},()=>[]);for(const[a,b]of edges){nb[a].push([b,1]);nb[b].push([a,1])}for(const[a,b]of merges){nb[a].push([b,0]);nb[b].push([a,0])}const q=[SC];cellDist[SC]=0;while(q.length){q.sort((u,v)=>cellDist[u]-cellDist[v]);const u=q.shift();for(const[v,w]of nb[u])if(cellDist[u]+w<cellDist[v]){cellDist[v]=cellDist[u]+w;q.push(v)}}}
  if(Math.max(...merges.map(([a])=>cellDist[a]))<4&&genTry++<60)return genMap0();
  for(let c=0;c<G*G;c++)ftheme.push(c===SC?0:Math.random()<.5?1:0);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){solid[x+y*W]=x%C===0||y%C===0?1:0;cellOf[x+y*W]=Math.min(G-1,Math.floor(x/C))+G*Math.min(G-1,Math.floor(y/C))}
  doors=[];const door=(x,y,horiz)=>{for(let k=0;k<4;k++)solid[(horiz?x+k:x)+(horiz?y:y+k)*W]=0;doors.push({x,y,horiz})};
  for(const[a,b]of edges){const[ax,ay]=cxy(a),[bx,by]=cxy(b);if(ay===by){const wx=Math.max(ax,bx)*C;door(wx,ay*C+1+Math.floor((C-1)/2)-2,false)}else{const wy=Math.max(ay,by)*C;door(ax*C+1+Math.floor((C-1)/2)-2,wy,true)}}
  // arenas: knock out the shared wall, leave a pair of columns where it stood
  for(const[a,b]of merges){const[ax,ay]=cxy(a),[bx,by]=cxy(b);if(ay===by){const wx=Math.max(ax,bx)*C;for(let y=ay*C+1;y<ay*C+C;y++)solid[wx+y*W]=0;for(const f2 of[.33,.67])solid[wx+(f2<.5?-1:1)+(ay*C+1+Math.round((C-2)*f2))*W]=7}else{const wy=Math.max(ay,by)*C;for(let x=ax*C+1;x<ax*C+C;x++)solid[x+wy*W]=0;for(const f2 of[.33,.67])solid[(ax*C+1+Math.round((C-2)*f2))+wy*W]=7}}
  // small rooms tucked into the corners of side chambers (and one at the gatehouse): bedrooms + store rooms, usually behind a wooden door you have to burn
  furn=new Uint8Array(N);fdir=new Uint8Array(N);fheat=new Float32Array(N);fburn=new Float32Array(N);fgen=new Uint8Array(N);fcaught=new Uint8Array(N);smoulder=[];igniteQ=[];water=new Uint8Array(N);wpools=[];burning=[];bones=[];loot=[];closets=[];altars=[];fountains=[];
  for(let c=0;c<G*G;c++){const r0=role[c];if(r0!=='chamber'&&c!==SC)continue;const x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1;
    for(const right of[false,true]){if(c===SC?right:Math.random()<.4)continue;const a=right?x0+C-2-3:x0;
      for(let y=y0;y<=y0+3;y++){solid[(a-1)+y*W]=1;solid[(a+4)+y*W]=1}for(let x=a-1;x<=a+4;x++)solid[x+(y0+3)*W]=1;
      const kind=c===SC?'store':Math.random()<.5?'bed':'store',locked=Math.random()<.8;
      for(const x of[a+1,a+2]){const k=x+(y0+3)*W;if(locked){solid[k]=8;furn[k]=FT.DOOR}else solid[k]=0}
      closets.push({c,a,y0,kind,locked});
      const put=(x,y,f,v,d)=>{const k=x+y*W;solid[k]=v;furn[k]=f;fdir[k]=d||0};
      if(kind==='bed'){const bx=right?a+3:a;put(bx,y0,FT.BED,2);put(bx,y0+1,FT.BED,2);put(right?a:a+3,y0,FT.CRATE,2);
        loot.push({x:(right?a+1:a+2)+.5,y:y0+1.5,kind:Math.random()<.35?'shield':'kit',v:3});if(Math.random()<.4)bones.push({x:(right?a+1:a+2)+.5,y:y0+2.2,p:'curl',fx:Math.random()<.5?1:-1})}
      else{put(a,y0,FT.BARREL,3);put(a+3,y0,FT.BARREL,3);put(a,y0+1,FT.CRATE,2);put(a+3,y0+1,FT.CRATE,2);if(Math.random()<.5)put(a,y0+2,FT.BARREL,3);
        loot.push({x:a+1.5,y:y0+.6,kind:'bombs',v:2});loot.push({x:a+2.5,y:y0+1.4,kind:Math.random()<.5?'kit':'bombs',v:Math.random()<.5?3:2})}}}

  // castle heights: arenas are cathedral halls with colonnades; everything else is shorter
  const roomH=[];for(let c=0;c<G*G;c++)roomH.push(role[c]==='arena'?6.4:role[c]==='bridge'?5.4:4.4);
  for(let c=0;c<G*G;c++){if(role[c]!=='arena')continue;const x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1;for(const cx0 of[x0+4,x0+C-6])for(let y=y0+5;y<=y0+C-6;y+=6){const cx=cx0+((y-y0-5)/6&1?(cx0<x0+C/2?2:-2):0);let ok=true;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(solid[(cx+a)+(y+b)*W])ok=false;if(ok)solid[cx+y*W]=7}}
  lvl=new Uint8Array(N);stair=new Uint8Array(N);railGap=new Uint8Array(N);LDG=null;
  for(let c=0;c<G*G;c++){if(role[c]!=='arena'||Math.random()<.5)continue;const x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1;
    for(let k=0;k<40;k++){const w=Math.floor(rnd(6,11)),h=Math.floor(rnd(4,7)),px=x0+3+Math.floor(Math.random()*(C-7-w)),py=y0+3+Math.floor(Math.random()*(C-8-h));let ok=true;
      for(let y=py-1;y<=py+h+2&&ok;y++)for(let x=px-1;x<=px+w;x++){const v=solid[x+y*W];if(v===1||v===6||v===5||v===9||lvl[x+y*W])ok=false;if(y>=py+h&&y<=py+h+1&&x>=px&&x<px+w&&v)ok=false}
      if(!ok)continue;for(let y=py;y<py+h;y++)for(let x=px;x<px+w;x++)lvl[x+y*W]=2;for(let x=px;x<px+w;x++){lvl[x+(py+h)*W]=1;lvl[x+(py+h+1)*W]=1}
      const sw=w>=9?3:2,nS=w>=9&&Math.random()<.5?2:1;for(let q=0;q<nS;q++){const sx=nS===2?(q?px+w-1-sw:px+1):px+1+Math.floor(Math.random()*(w-2-sw));for(let x=sx;x<sx+sw;x++){stair[x+(py+h)*W]=1;stair[x+(py+h+1)*W]=1;stair[x+(py+h-1)*W]=1}}
      {const side=Math.floor(Math.random()*3);let gx,gy,ax=0,ay=0;if(side===0){gx=px;gy=py+1+Math.floor(Math.random()*Math.max(1,h-3));ay=1}else if(side===1){gx=px+w-1;gy=py+1+Math.floor(Math.random()*Math.max(1,h-3));ay=1}else{gx=px+1+Math.floor(Math.random()*Math.max(1,w-3));gy=py;ax=1}for(let q=0;q<2;q++)railGap[(gx+ax*q)+(gy+ay*q)*W]=1}break}}
  wallH=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W,v=solid[k];if(!v)continue;const cA=cellOf[k];
    if(v===1||v===6){if(x===0||y===0||x===W-1||y===H-1){wallH[k]=7.2;continue}let h=0;if(y%C===0&&y+1<H)h=Math.max(h,roomH[cellOf[x+(y+1)*W]]);if(x%C===0){if(x>0)h=Math.max(h,roomH[cellOf[x-1+y*W]]);if(x+1<W)h=Math.max(h,roomH[cellOf[x+1+y*W]])}wallH[k]=h||roomH[cA]}
    else if(v===7)wallH[k]=roomH[cA];else if(v===4)wallH[k]=Math.max(1.6,roomH[cA]*.9)}
  doorMask=new Uint8Array(N);for(const cl of closets){doorMask[cl.a+1+(cl.y0+3)*W]=1;doorMask[cl.a+2+(cl.y0+3)*W]=1}for(const d of doors)for(let q=0;q<4;q++)doorMask[(d.horiz?d.x+q:d.x)+(d.horiz?d.y:d.y+q)*W]=1;
  mkGhost();
  // nests
  nests=[];const th=shuffle(Object.keys(THEMES)),dmax=Math.max(1,...merges.map(([a])=>cellDist[a]));
  merges.forEach(([ca,cb],i)=>{const T=THEMES[th[i%th.length]],ax=(ca%G)*C+1,ay=Math.floor(ca/G)*C+1,bx=(cb%G)*C+1,by=Math.floor(cb/G)*C+1,x0=Math.round((ax+bx)/2),y0=Math.round((ay+by)/2),c=ca;let n=null;
    for(let k=0;k<400&&!n;k++){
      if(false){const side=Math.floor(Math.random()*4),r=Math.floor(rnd(2,C-3));let wx,wy,fx,fy,ax,ay;
        if(side===0){wx=x0+r;wy=y0-1;fx=wx;fy=y0;ax=1;ay=0}else if(side===1){wx=x0+r;wy=y0+C-1;fx=wx;fy=y0+C-2;ax=1;ay=0}else if(side===2){wx=x0-1;wy=y0+r;fx=x0;fy=wy;ax=0;ay=1}else{wx=x0+C-1;wy=y0+r;fx=x0+C-2;fy=wy;ax=0;ay=1}
        if(solid[wx+wy*W]===1&&solid[(wx+ax)+(wy+ay)*W]===1&&solid[(wx-ax)+(wy-ay)*W]===1&&!solid[fx+fy*W]&&!solid[(fx+ax)+(fy+ay)*W]&&!solid[(fx-ax)+(fy-ay)*W])n={tx:wx,ty:wy,fx:fx+.5,fy:fy+.5}}
      else{const strict=k<370,bx0=Math.min(ax,bx)+2,by0=Math.min(ay,by)+2,bw=Math.max(ax,bx)+C-4-bx0,bh=Math.max(ay,by)+C-4-by0,x=strict?bx0+Math.floor(Math.random()*bw):x0+7+Math.floor(Math.random()*(C-14)),y=strict?by0+Math.floor(Math.random()*bh):y0+7+Math.floor(Math.random()*(C-14));let ok=!nests.some(q=>Math.hypot(q.fx-x,q.fy-y)<17)&&(!strict||cellOf[x+y*W]===ca||cellOf[x+y*W]===cb);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(solid[(x+a)+(y+b)*W])ok=false;
        // out in the open: nothing tall in front of it (south, where walls are drawn over it) and room around it
        if(ok&&strict){for(let b=-2;b<=9&&ok;b++)for(let a=-3;a<=3;a++){const xx=x+a,yy=y+b;if(xx<0||yy<0||xx>=W||yy>=H){ok=false;break}const v=solid[xx+yy*W];if(b>=-2&&b<=2&&Math.abs(a)<=2&&(v||water[xx+yy*W]||lvl[xx+yy*W]||stair[xx+yy*W])){ok=false;break}if(b>0&&(v===1||v===6||v===7||v===8||v===10)&&(wallH[xx+yy*W]||(v===7?6:v===8||v===10?3:4))+.6>=b){ok=false;break}if(b>0&&b<=3&&lvl[xx+yy*W]){ok=false;break}}}
        if(ok&&lvl[x+y*W]!==1&&!stair[x+y*W]){n={tx:x,ty:y,fx:x+.5,fy:y+.5}}}}
    if(n)nests.push(Object.assign(n,{tier:cellDist[ca]/dmax,cells:[ca,cb],key:th[i%th.length],th:T,kind:'floor',hp:CARTM?NEST_LIFE:NEST_HP,max:CARTM?NEST_LIFE:NEST_HP,state:'dormant',seen:false,scoutT:rnd(3,9),waveN:0,waveT:0,queue:0,qrate:0,qacc:0,flankBuf:0,bossN:0,centWave:4+Math.floor(Math.random()*3),flash:0,ramId:-1}))});
  // fireplaces: one hearth set into a wall of every room
  // chasm halls: bottomless drops crossed by stone catwalks, between the infestation zones
  pit=new Uint8Array(N);chasms=[];
  for(let c=0;c<G*G;c++){if(role[c]!=='bridge')continue;const x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1,x1=x0+C-2,y1=y0+C-2,mx=x0+Math.floor((C-1)/2),my=y0+Math.floor((C-1)/2);
     for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=x+y*W;solid[k]=9;pit[k]=1;if(lvl){lvl[k]=0;stair[k]=0}}
     const open=(x,y)=>{if(x>=x0&&x<=x1&&y>=y0&&y<=y1){solid[x+y*W]=0;pit[x+y*W]=0}};
     // which walls have a door (doors are always centred)
     const sides=[];for(const d of doors){if(d.horiz&&d.x>=x0&&d.x<=x1&&d.y===y0-1)sides.push('N');if(d.horiz&&d.x>=x0&&d.x<=x1&&d.y===y1+1)sides.push('S');if(!d.horiz&&d.y>=y0&&d.y<=y1&&d.x===x0-1)sides.push('W');if(!d.horiz&&d.y>=y0&&d.y<=y1&&d.x===x1+1)sides.push('E')}
     const span=(side)=>{// a 3-wide straight span from the door to the centre
       if(side==='N'||side==='S'){const ya=side==='N'?y0:my,yb=side==='N'?my:y1;for(let y=ya;y<=yb;y++)for(let a=-2;a<=1;a++)open(mx+a,y)}else{const xa=side==='W'?x0:mx,xb=side==='W'?mx:x1;for(let x=xa;x<=xb;x++)for(let b=-2;b<=1;b++)open(x,my+b)}};
     for(const sd of sides)span(sd);
     const straight=sides.length===2&&((sides.includes('N')&&sides.includes('S'))||(sides.includes('E')&&sides.includes('W')));
     // landing: a square pad wherever the route turns or branches
     if(!straight)for(let b=-3;b<=2;b++)for(let a=-3;a<=2;a++)open(mx+a,my+b);
     chasms.push({c,x0,y0,x1,y1,ambT:rnd(1.5,3),burst:0,bt:0})}
  hearths=[];for(let c=0;c<G*G;c++){const x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1,wy=y0-1;
    // north wall runs, split by doorways and anything jutting out of the wall; the fireplace sits centred in one
    const segs=[];let st0=-1;for(let x=x0-1;x<=x0+C-1;x++){const good=x>=x0&&x<=x0+C-2&&solid[x+wy*W]===1&&!solid[x+y0*W];if(good&&st0<0)st0=x;if(!good&&st0>=0){segs.push([st0,x-1]);st0=-1}}
    segs.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));
    for(const[sa,sb]of segs){const len=sb-sa+1;if(len<4)continue;const wx=sa+Math.floor((len-2)/2),ax=1,ay=0,fx=wx,fy=y0,side=0;
      let ok=true;for(let q=-1;q<=2;q++)if(solid[(wx+q)+wy*W]!==1)ok=false;for(let q=0;q<=1;q++)if(solid[(fx+q)+fy*W])ok=false;if(!ok)continue;
      if(nests.some(n=>Math.hypot(n.fx-fx,n.fy-fy)<4))continue;
      {let blocked=false;for(let yy=fy;yy<=fy+3&&!blocked;yy++)for(let xx=wx-2;xx<=wx+3;xx++){const v=solid[xx+yy*W];if(v===1||v===7||v===8||v===10)blocked=true}if(blocked)continue}
      solid[wx+wy*W]=6;solid[(wx+ax)+(wy+ay)*W]=6;hearths.push({tx:wx,ty:wy,ax,ay,side,x:fx+.5+ax*.5,y:fy+.5+ay*.5,lit:false,heat:0});break}}
  {// door clearances: nothing may block a doorway or a closet door
   const clr=new Uint8Array(N);const mark=(x,y,r)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const xx=x+a,yy=y+b;if(xx>=0&&yy>=0&&xx<W&&yy<H)clr[xx+yy*W]=1}};
   for(const d of doors)for(let q=0;q<4;q++)mark(d.horiz?d.x+q:d.x,d.horiz?d.y:d.y+q,3);for(const cl of closets){mark(cl.a+1,cl.y0+4,1);mark(cl.a+2,cl.y0+5,1)}
   for(const hh of hearths)mark(Math.floor(hh.x),Math.floor(hh.y),1);for(const n of nests)mark(n.tx,n.ty,3);
   const free=(x,y)=>{if(x<1||y<1||x>=W-1||y>=H-1)return false;const k=x+y*W;return!solid[k]&&!(coverOf&&coverOf[k]>=0)&&!pit[k]&&!lvl[k]&&!stair[k]&&!clr[k]&&!water[k]};
   const put=(x,y,f,v,d)=>{if(!free(x,y))return false;const k=x+y*W;solid[k]=v;furn[k]=f;fdir[k]=d||0;return true};
   const run=(x,y,len,f,v,d)=>{for(let q=0;q<len;q++)if(!free(x+q,y))return false;for(let q=0;q<len;q++)put(x+q,y,f,v,d);return true};
   const block=(x,y,w,h,f,v)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(!free(x+a,y+b))return false;for(let b=0;b<h;b++)for(let a=0;a<w;a++)put(x+a,y+b,f,v);return true};
   // ---- water: wading pools + fountains (bugs can't wade; flyers don't care)
   const okP=(x,y)=>{if(x<1||y<1||x>=W-1||y>=H-1)return false;const k=x+y*W;return(!solid[k]||solid[k]===7)&&!pit[k]&&!lvl[k]&&!stair[k]&&!clr[k]&&!water[k]};
   const pool=(x,y,w,h,statue)=>{for(let b=-1;b<=h;b++)for(let a=-1;a<=w;a++)if(!okP(x+a,y+b))return false;for(let b=-1;b<=h;b++)for(let a=-1;a<=w;a++){const k=(x+a)+(y+b)*W;if(solid[k]===7)solid[k]=0}
     for(let b=0;b<h;b++)for(let a=0;a<w;a++)water[(x+a)+(y+b)*W]=1;wpools.push({x,y,w,h});
     if(statue){const fx=x+(w>>1)-2,fy=y+(h>>1)-2;for(let b=0;b<4;b++)for(let a=0;a<4;a++){const k=(fx+a)+(fy+b)*W;water[k]=0;solid[k]=10;furn[k]=FT.FOUNT}fountains.push({x:fx+2,y:fy+2})}
     for(const[cx2,cy2]of[[x-1,y-1],[x+w,y-1],[x,y+h],[x+w-1,y+h]]){const k=cx2+cy2*W;solid[k]=7;wallH[k]=roomH[cellOf[k]]}mark(x+(w>>1),y+(h>>1),Math.max(w,h));return true};
   const tryPool=(bx0,by0,bx1,by1,wade)=>{const statue=!wade&&Math.random()<.45;for(let k=0;k<60;k++){const w=statue?12:Math.floor(rnd(8,13)),h=statue?12:Math.floor(rnd(6,9));if(bx1-bx0-4<w||by1-by0-7<h)return;const x=bx0+2+Math.floor(Math.random()*(bx1-bx0-3-w)),y=by0+3+Math.floor(Math.random()*(by1-by0-6-h));
       if(nests.some(n=>Math.hypot(n.fx-x-w/2,n.fy-y-h/2)<5+Math.max(w,h)/2))continue;if(pool(x,y,w,h,statue))return}};
   for(const[a,b]of merges){if(Math.random()>.55)continue;const ax=(a%G)*C+1,ay=Math.floor(a/G)*C+1,bx=(b%G)*C+1,by=Math.floor(b/G)*C+1;tryPool(Math.min(ax,bx),Math.min(ay,by),Math.max(ax,bx)+C-2,Math.max(ay,by)+C-2)}
   for(let c=0;c<G*G;c++){if(role[c]!=='chamber'||Math.random()>.3)continue;const x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1;tryPool(x0,y0,x0+C-2,y0+C-2)}
   // ---- covers: every crack starts hidden under a big bed, grand table or rug; more of them stand around as decoys
   covers=[];coverOf=new Int16Array(N).fill(-1);runners=[];runAt=new Int16Array(N).fill(-1);
   const CK=[{f:FT.BIGBED,w:2,h:3},{f:FT.GTABLE,w:4,h:2},{f:FT.RUG,w:3,h:3}];
   const LOOT=()=>{if(Math.random()<.5)return null;const r=Math.random();return r<.4?'bombs':r<.65?'bombs':r<.9?'kit':'shield'};
   const placeCover=(x,y,K,nest,margin)=>{for(let b=-margin;b<K.h+margin;b++)for(let a=-margin;a<K.w+margin;a++){const xx=x+a,yy=y+b;if(xx<1||yy<1||xx>=W-1||yy>=H-1)return null;const k=xx+yy*W,inside=a>=0&&b>=0&&a<K.w&&b<K.h;if(solid[k]||pit[k]||lvl[k]||stair[k]||water[k]||coverOf[k]>=0)return null;if(!inside&&!nest&&clr[k])return null;if(inside&&!nest&&clr[k])return null}
     const id=covers.length,rug=K.f===FT.RUG,c={id,x,y,w:K.w,h:K.h,f:K.f,nest:nest||null,tiles:[],left:0,loot:nest?null:LOOT(),lair:!nest&&Math.random()<.45,emitT:-99,gone:false};
     for(let b=0;b<K.h;b++)for(let a=0;a<K.w;a++){const k=x+a+(y+b)*W;solid[k]=rug?0:2;furn[k]=K.f;coverOf[k]=id;c.tiles.push(k)}c.left=c.tiles.length;covers.push(c);return c};
   for(const n of nests){let c=null;for(let tr=0;tr<40&&!c;tr++){const K=CK[Math.floor(Math.random()*3)];c=placeCover(n.tx-Math.floor(Math.random()*K.w),n.ty-Math.floor(Math.random()*K.h),K,n,0)}if(c){n.covered=true;n.cover=c.id}}
   // decoys: every chamber ends up with 2-3 big objects, so the one over the crack doesn't stand out
   for(let c=0;c<G*G;c++){if((role[c]!=='chamber'&&role[c]!=='arena')||c===SC)continue;const x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1;const real=covers.filter(q=>q.nest&&cellOf[q.x+q.y*W]===c).length,want=Math.max(1,Math.floor(rnd(2,4))-real);
     for(let q=0,tr=0;q<want&&tr<80;tr++){const K=CK[Math.floor(Math.random()*3)],x=x0+2+Math.floor(Math.random()*(C-4-K.w)),y=y0+3+Math.floor(Math.random()*(C-5-K.h));if(covers.some(o=>Math.abs(o.x+o.w/2-x-K.w/2)<K.w/2+o.w/2+2&&Math.abs(o.y+o.h/2-y-K.h/2)<K.h/2+o.h/2+2))continue;if(placeCover(x,y,K,null,1))q++}}
   // ---- room kits
   const kits=['dining','barracks','store','chapel','armory','library'];
   for(let c=0;c<G*G;c++){const x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1,mx=x0+10,my=y0+10;
     if(c===SC){run(x0+12,y0+5,3,FT.RACK,2);block(x0+16,y0+15,1,2,FT.BARREL,3);put(x0+17,y0+16,FT.CRATE,2);continue}
     if(role[c]!=='chamber')continue;const kit=kits[Math.floor(Math.random()*kits.length)];
     if(kit==='dining'){for(const ty of Math.random()<.5?[my-1]:[y0+6,y0+13]){const L=Math.floor(rnd(6,10)),tx=mx-(L>>1);if(!block(tx,ty,L,2,FT.TABLE,2))continue;for(let q=0;q<L;q++){if(Math.random()<.8)put(tx+q,ty-1,FT.CHAIR,2,2);if(Math.random()<.8)put(tx+q,ty+2,FT.CHAIR,2,0)}}}
     else if(kit==='barracks'){for(const by of[y0+5,y0+15])for(let bx=x0+2;bx<=x0+18;bx+=3){if(block(bx,by,1,2,FT.BED,2)&&Math.random()<.5)put(bx,by===y0+5?by+2:by-1,FT.CRATE,2)}}
     else if(kit==='store'){for(let q=0,tr=0;q<6&&tr<60;tr++){const w=Math.floor(rnd(1,4)),h=Math.floor(rnd(1,3)),x=x0+2+Math.floor(Math.random()*(C-5-w)),y=y0+5+Math.floor(Math.random()*(C-8-h));let ok=true;for(let b=-1;b<=h;b++)for(let a=-1;a<=w;a++)if(!free(x+a,y+b))ok=false;if(!ok)continue;for(let b=0;b<h;b++)for(let a=0;a<w;a++)Math.random()<.55?put(x+a,y+b,FT.BARREL,3):put(x+a,y+b,FT.CRATE,2);q++}}
     else if(kit==='chapel'){if(run(mx-1,y0+5,3,FT.ALTAR,2))altars.push({x:mx+.5,y:y0+5.2});for(let py=y0+8;py<=y0+17;py+=3){run(mx-7,py,5,FT.PEW,2);run(mx+3,py,5,FT.PEW,2)}}
     else if(kit==='armory'){run(x0+5,y0+5,4,FT.RACK,2);run(x0+12,y0+5,4,FT.RACK,2);block(mx-1,my+1,3,2,FT.TABLE,2);put(mx,my,FT.CHAIR,2,2);block(x0+2,y0+15,2,2,FT.CRATE,2);block(x0+17,y0+15,2,2,FT.BARREL,3)}
     else if(kit==='library'){for(const sy of[y0+6,y0+10,y0+14]){run(x0+3,sy,5,FT.SHELF,2);run(x0+13,sy,5,FT.SHELF,2)}if(block(mx-1,y0+17,3,1,FT.TABLE,2)){put(mx-1,y0+16,FT.CHAIR,2,2);put(mx+1,y0+18,FT.CHAIR,2,0)}}}
   // everything must stay reachable: if a chamber got boxed in, strip its furniture
   {const seen=new Uint8Array(N),st=[Math.floor(SCX)+Math.floor(SCY)*W];seen[st[0]]=1;while(st.length){const k=st.pop();for(const d of[1,-1,W,-W]){const j=k+d;if(j<0||j>=N||seen[j])continue;const v=solid[j];if(v&&v!==8)continue;seen[j]=1;st.push(j)}}
    for(let c=0;c<G*G;c++){if(role[c]!=='chamber'&&c!==SC)continue;const x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1;let tot=0,got=0;for(let y=y0;y<y0+C-1;y++)for(let x=x0;x<x0+C-1;x++){const k=x+y*W;if(solid[k]||pit[k]||water[k])continue;tot++;if(seen[k])got++}
      if(got<tot-1)for(let y=y0;y<y0+C-1;y++)for(let x=x0;x<x0+C-1;x++){const k=x+y*W;if((solid[k]===2||solid[k]===3)&&!(coverOf[k]>=0&&covers[coverOf[k]].nest)&&!(closets.some(cl=>x>=cl.a&&x<=cl.a+3&&y>=cl.y0&&y<=cl.y0+2))){if(coverOf[k]>=0){const cv=covers[coverOf[k]];cv.gone=true;cv.left=0;for(const kk of cv.tiles){solid[kk]=0;furn[kk]=0;coverOf[kk]=-1}}solid[k]=0;furn[k]=0}}}}
   // ---- the dead: skeletons where people didn't make it, wreckage around the cracks
   const fl=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1&&!solid[x+y*W]&&!pit[x+y*W]&&!water[x+y*W];
   const bone=(x,y,p)=>{if(fl(Math.floor(x),Math.floor(y)))bones.push({x,y,p,fx:Math.random()<.5?1:-1})};
   for(const n of [...nests,...covers.filter(c=>!c.nest&&!c.gone&&Math.random()<.6).map(c=>({fx:c.x+c.w/2,fy:c.y+c.h/2}))]){for(let q=0;q<4;q++){const a=Math.random()*6.283,r=rnd(2.5,6);bone(n.fx+Math.cos(a)*r,n.fy+Math.sin(a)*r,'wreck')}for(let q=0;q<Math.floor(rnd(2,4));q++){const a=Math.random()*6.283,r=rnd(3,7);bone(n.fx+Math.cos(a)*r,n.fy+Math.sin(a)*r,['sprawl','sprawl','prone','curl','half','scatter','skull','skull'][Math.random()*8|0])}}
   for(let c=0;c<G*G;c++){if(c===SC)continue;const x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1,r0=role[c],n=r0==='chamber'?Math.floor(rnd(1,4)):r0==='bridge'?(Math.random()<.35?1:0):0;
     for(let q=0,tr=0;q<n&&tr<60;tr++){const x=x0+1+Math.floor(Math.random()*(C-3)),y=y0+1+Math.floor(Math.random()*(C-3));if(!fl(x,y))continue;if(isWall(x,y-1)&&Math.random()<.7){bones.push({x:x+.5,y:y+.35,p:'slump',fx:Math.random()<.5?1:-1});q++;continue}if(r0==='chamber'&&Math.random()<.5)continue;bone(x+.5,y+.5,['sprawl','sprawl','prone','curl','half','scatter','skull','skull'][Math.random()*8|0]);q++}}}
  dripSpots=[];fallers=[];splashes=[];for(let q=0,tr=0;q<32&&tr<3000;tr++){const x=1+Math.floor(Math.random()*(W-2)),y=1+Math.floor(Math.random()*(H-2)),k=x+y*W;if(solid[k]||pit[k]||lvl[k]||stair[k])continue;dripSpots.push({x:x+.2+Math.random()*.6,y:y+.2+Math.random()*.6,t:Math.random()*6,per:rnd(6,16),wet:water[k]?1:0});q++}
  if(nests.length){nests.reduce((a,b)=>b.tier>a.tier?b:a).isQueen=true}
  {const order=shuffle([0,1,2,3,4,5]);nests.forEach((n,i)=>n.mtheme=order[i%6])}
  // minimap
  seenMap=new Uint8Array(N);mmv=document.createElement('canvas');mmv.width=W*2;mmv.height=H*2;{const v2=mmv.getContext('2d');v2.fillStyle='#000';v2.fillRect(0,0,W*2,H*2)}
  mm=document.createElement('canvas');mm.width=W*2;mm.height=H*2;const m=mm.getContext('2d');
  m.fillStyle='rgba(6,7,20,.88)';m.fillRect(0,0,W*2,H*2);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=solid[x+y*W];if(!v)continue;m.fillStyle=v===9?'#010104':v===6?'#a08060':v===1?'#4a55a0':v===5?'#7a6a5a':v===7?'#6a78c8':'#3a4070';m.fillRect(x*2,y*2,2,2)}}

