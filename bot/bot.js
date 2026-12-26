// Wizard Exterminator test bot (flamethrower mode). Plays a whole level: seeks zones, kites, bombs,
// grabs pickups, refills at the supply area, catches rainbow bugs, escorts survivors.
// One bot for every place: a shared core does the fighting the same way everywhere (threats(): every hostile with its traits; dodge(): out of
// any attack's lane; bombRule(): when to bomb; engage(): the skirmish), and one brain (BR, below) plays every map the same way: it cuts what it
// sees into places, looks round them one by one, and acts on the things it perceives (doors, ladders, chests, people, pickups, thorn bushes,
// crumbling stone, a boss). A new kind of thing is one candidate in brCands and one branch in brDo; a new creature is one threats() entry; a map
// gets nothing of its own. Level 1's old test levels (nests, the centipede) keep the old list of wants.
(()=>{const E=DBG.env(),O=window.BOTOPT||{};
const st={mode:'',goal:null,field:null,fkey:'',fT:-9,stuckT:0,last:[0,0],odir:1,evt:[],lastAct:null,bombT:0,nudge:0,nudgeV:[0,0]};
const log=m=>{st.evt.push(`${E.t.toFixed(0)}s ${m}`)};window.BOTLOG=st.evt;
const D=(a,b,c,d)=>Math.hypot(a-c,b-d);
const DRG_OPEN=/^(rec|spread|taunt|howl|reel|flinch|stun|ice|sprawl|down)$/;/* a dragon's states in which it does nothing to him */
// ---- path field (Dijkstra with tile costs; respects level steps) ----
/* a step the walker can take: the game's, less walking sideways along a ledge's face (step off a lip and you land at its foot, you never stand on the rock) */
function stepOK(a,b){if(!E.canStep(a,b))return false;const L=st.ldgK;return!(L&&L.F[a]&&L.F[b]&&!L.RP[a]&&!L.RP[b]&&(a-b===1||b-a===1))}
function field(tx,ty){const W=E.W,H=E.H,N=W*H,f=new Float64Array(N).fill(1e9),q=[[0,tx+ty*W]];f[tx+ty*W]=0;const K=kmap(),HM=hordeMask(),nw=new Int8Array(N).fill(-1);
  /* a step beside a wall costs more, so paths keep to the middle of a passage instead of scraping along its side */
  const wallBy=k=>{if(nw[k]<0){const x=k%W,y=(k/W)|0;let n=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if((a||b)&&E.isSolid(x+a,y+b))n+=Math.abs(a)<2&&Math.abs(b)<2?3:1;nw[k]=Math.min(n,40)}return nw[k]};/* walls beside a tile count 3, walls two off count 1 */
  const G0=window.__CY&&window.__CY.gard&&window.__CY.gard(),TW=G0&&G0.crag&&G0.wet;/* the crags' toxic water: costly, as in bfsTox */
  const MF=mudFn(),BG=isBog(),BW=BG&&bogW(),cost=k=>1+(MF&&MF(k)?BOG_MUD-1:0)+(wallBy(k)?Math.min(2.5,.4+wallBy(k)*.12):0)+(TW&&TW[k]&&!(BW&&BW[k]===2)?BFS_TOX-1:0)+(E.acid&&E.acid[k]>.2?8:0)+(E.gas&&E.gas[k]>.2?6:0)+(hgasAt(k%W+.5,(k/W|0)+.5)?6:0)+(E.sticky&&E.sticky[k]>.3?3:0)+(E.webT&&E.webT[k]>.3?3:0)+(E.spore&&E.spore[k]>.3?2:0)+(G0&&G0.spr&&G0.spr[k]&&st.seen&&st.seen[k]?3:0)/* the forest's spore flowers, once seen: walked round where it's cheap */;
  /* a binary heap of [cost, tile]; costs kept in doubles (fractional costs rounded to floats would queue tiles again and again) */const hp=(d,k)=>{q.push([d,k]);let i=q.length-1;while(i>0){const u=(i-1)>>1;if(q[u][0]<=q[i][0])break;[q[u],q[i]]=[q[i],q[u]];i=u}},
    hpop=()=>{const top=q[0],l=q.pop();if(q.length){q[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<q.length&&q[a][0]<q[m][0])m=a;if(b<q.length&&q[b][0]<q[m][0])m=b;if(m===i)break;[q[m],q[i]]=[q[i],q[m]];i=m}}return top};
  while(q.length){const[d,k]=hpop();if(d>f[k])continue;const x=k%W,y=(k/W)|0;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W;if(K&&!K[j]||HM&&HM[j]||E.isSolid(nx,ny)||(BW?!bwStep(j,-a,-b)&&!bwStep(k,a,b)||BW[j]===1:BG&&TW&&TW[j]))continue;if(E.lvl&&!stepOK(j,k))continue;const nd=d+cost(j);if(nd<f[j]){f[j]=nd;hp(nd,j)}}
      if(BW&&BW[k]===2)for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+a,ny=y+b,j=nx+ny*W;if(nx<0||ny<0||nx>=W||ny>=H||!(bwStep(j,-a,-b)||bwStep(k,a,b))||BW[j]===1||K&&!K[j])continue;const nd=d+cost(j)*1.4;if(nd<f[j]){f[j]=nd;hp(nd,j)}}/* a diagonal plank: tile to tile along it */}
  return f}
// cheaper BFS for big queries (distance only)
function bfs(tx,ty,maxD){const G0=window.__CY&&window.__CY.gard&&window.__CY.gard();if(G0&&G0.crag&&G0.wet)return bfsTox(tx,ty,maxD,G0.wet);const K=kmap(),HM=hordeMask(),W=E.W,H=E.H,f=new Int32Array(W*H).fill(1e9),q=new Int32Array(W*H);let h=0,tl=0;const s=tx+ty*W;f[s]=0;q[tl++]=s;
  while(h<tl){const k=q[h++],x=k%W,y=(k/W)|0;if(f[k]>=maxD)continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W;if(f[j]<1e9||K&&!K[j]||HM&&HM[j]||E.isSolid(nx,ny))continue;if(E.lvl&&!stepOK(k,j))continue;f[j]=f[k]+1;q[tl++]=j}}return f}
// the crags: the toxic water hurts, so a step in it costs as much as BFS_TOX steps on stone (a bucket queue); the bot keeps to the terraces and wades only where it must
const BFS_TOX=30;
// the bog: off the boards the mud sinks you (bogSoft), so a step in it costs as much as BOG_MUD steps on the planks; with the wading boots it is plain ground
/* the bog's pools as the bot plans them: 1 over a pool off the boards (never a way through), 2 the raised boards over one (off them only by a jump, and no climbing back up) */
function bogW(){const G=window.__CY&&window.__CY.gard&&window.__CY.gard();if(!(G&&G.crag&&E.ev('typeof bogOverW')==='function'))return null;if(st.bwG!==G){st.bwG=G;st.bwM=E.ev('(()=>{const M=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W;if(solid[k])continue;if(gard.wet[k]||bogOverW(x+.5,y+.5))M[k]=bogOnBoard(x+.5,y+.5)?2:1}return M})()');st.bwL=E.ev('gard.bw||[]');st.bwP=E.ev(`(()=>{const F=new Float32Array(W*H*2);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W;let fx=x+.5,fy=y+.5;
        if(gard.bwT&&gard.bwT[k]&&!bogOnBoard(fx,fy)){let bd=9;for(const[a,b,c,d]of gard.bw){const dx=c-a,dy=d-b,L2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x+.5-a)*dx+(y+.5-b)*dy)/L2));const px=Math.min(x+.95,Math.max(x+.05,a+dx*t)),py=Math.min(y+.95,Math.max(y+.05,b+dy*t)),e=Math.hypot(px-x-.5,py-y-.5);if(e<bd&&bogOnBoard(px,py)){bd=e;fx=px;fy=py}}}F[2*k]=fx;F[2*k+1]=fy}/* where in each tile it stands: the middle, or on the planks where they cross it */
      const A=new Uint8Array(W*H),DD=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],at=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*W;return bogOnBoard(x,y)?2:gard.wet[k]?-1:bogOverW(x,y)?1:0}/* 2 on the planks, 1 dry but under a raised plank's edge, 0 dry, -1 no footing (walls and bushes are the paths' own business: bushes burn) */;
      for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=x+y*W;if(solid[k])continue;for(let d=0;d<8;d++){const[a,b]=DD[d],j=k+a+b*W,x0=F[2*k],y0=F[2*k+1],x1=F[2*j],y1=F[2*j+1];let g=1,pv=at(x0,y0);if(pv<0)g=0;const ll=Math.hypot(x1-x0,y1-y0)||1,ux=(x1-x0)/ll,uy=(y1-y0)/ll;const NS=Math.ceil(ll*20);for(let i=1;i<=NS&&g;i++){const f=i/NS,px=x0+(x1-x0)*f,py=y0+(y1-y0)*f,c=at(px,py);if(c<0||pv===2&&c!==2&&(c===1||bogOverW(px-ux*ll/NS,py-uy*ll/NS)||bogOverW(px+ux*.6,py+uy*.6))||pv===1&&c===2)g=0/* off the raised planks (the game also counts water just behind or 0.6 ahead), or up onto them */;pv=c}if(g)A[k]|=1<<d}}return{F,A}})()`);st.bwA=st.bwP.A;st.bwP=st.bwP.F}return st.bwM}
/* does the straight way from (x0,y0) to (x1,y1) keep its feet dry (the planks themselves over a pool, never off a raised edge or up onto one) */
function footLine(x0,y0,x1,y1){const ob=st.fOB||(st.fOB=E.ev('bogOnBoard')),ow=st.fOW||(st.fOW=E.ev('bogOverW')),wt=window.__CY.gard().wet,W=E.W,at=(x,y)=>ob(x,y)?2:wt[Math.floor(x)+Math.floor(y)*W]?-1:ow(x,y)?1:0;
  let pv=at(x0,y0);const L=Math.hypot(x1-x0,y1-y0)||1,ux=(x1-x0)/L,uy=(y1-y0)/L,n=Math.max(2,Math.ceil(L*20));for(let i=1;i<=n;i++){const f=i/n,px=x0+(x1-x0)*f,py=y0+(y1-y0)*f,c=at(px,py);if(c<0&&pv>=0||pv===2&&c!==2&&(c===1||ow(px-ux*L/n,py-uy*L/n)||ow(px+ux*.6,py+uy*.6))||pv===1&&c===2)return false;pv=c}return true}
const BW_D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
/* can it step from tile k by (a,b) in the bog without going into the water (sub-tile: only the planks themselves hold over a pool) */
function bwStep(k,a,b){const A=st.bwA;if(!A)return true;const d=a===1?(b===0?0:b===1?4:5):a===-1?(b===0?1:b===1?6:7):(b===1?2:3);return!!(A[k]>>d&1)}
/* the nearest point on the boards' middle lines: over a pool only the planks themselves hold you, so it walks the line, not the tile centres */
function boardPt(x,y){let b=null,bd=1e9,u=null;for(const[a,c,e,f]of st.bwL||[]){const dx=e-a,dy=f-c,L2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a)*dx+(y-c)*dy)/L2)),px=a+dx*t,py=c+dy*t,d=Math.hypot(x-px,y-py);if(d<bd){bd=d;b=[px,py];const l=Math.sqrt(L2);u=[dx/l,dy/l]}}st.bwU=u;return bd<1.2?b:null}
const BOG_MUD=40,isBog=()=>E.ev('typeof bogSoft')==='function'&&!!(window.__CY&&window.__CY.gard()&&window.__CY.gard().crag),mudFn=()=>E.ev('typeof bogSoft==="function"&&typeof gard!=="undefined"&&gard&&gard.crag&&!BOOTS?bogSoft:null');
function bfsTox(tx,ty,maxD,wet){const K=kmap(),MF=mudFn(),BG=isBog(),BWm=BG&&bogW()/* the bog's pools are too deep to wade past their rim: kept off */,W=E.W,H=E.H,f=new Int32Array(W*H).fill(1e9),B=[];const s=tx+ty*W;f[s]=0;B[0]=[s];
  for(let d=0;d<B.length;d++){const L=B[d];if(!L)continue;for(let i=0;i<L.length;i++){const k=L[i];if(f[k]!==d||d>=maxD)continue;const x=k%W,y=(k/W)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W;if(K&&!K[j]||E.isSolid(nx,ny))continue;if(E.lvl&&!stepOK(k,j))continue;if(BG&&(BWm?BWm[j]===1||!bwStep(j,-a,-b)&&!bwStep(k,a,b):wet[j])&&j!==s)continue;const nd=d+(wet[j]&&!(BWm&&BWm[j]===2)?BFS_TOX:MF&&MF(j)?BOG_MUD:1);if(nd>=f[j])continue;f[j]=nd;(B[nd]||(B[nd]=[])).push(j)}
      if(BWm&&BWm[k]===2)for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+a,ny=y+b,j=nx+ny*W;if(nx<0||ny<0||nx>=W||ny>=H||!(bwStep(j,-a,-b)||bwStep(k,a,b))||BWm[j]===1||K&&!K[j])continue;const nd=d+1;if(nd>=f[j])continue;f[j]=nd;(B[nd]||(B[nd]=[])).push(j)}}B[d]=null}return f}
function goTo(x,y,tol=.5){const P=E.P,W=E.W,key=Math.floor(x)+','+Math.floor(y);
  if(key!==st.fkey||E.t-st.fT>2.5){st.fkey=key;st.fT=E.t;st.field=field(Math.floor(x),Math.floor(y))}
  st.fUseT=E.t;if(D(x,y,P.x,P.y)<tol)return[0,0];const f=st.field,px=Math.floor(P.x),py=Math.floor(P.y),k0=px+py*W;
  if(f[k0]>=1e8){// standing on a tile the field can't hold (half inside a wall column): step to the best open neighbour
    let nb=null,nv=1e8;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const v=f[px+a+(py+b)*W];if(v<nv){nv=v;nb=[px+a+.5,py+b+.5]}}
    if(nb){const dx=nb[0]-P.x,dy=nb[1]-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}}
  if(f[k0]>=1e8){st.mode+='?';const bd=st.bad||(st.bad={});if(!(bd[key]>E.t-15))log(`no path: ${st.mode} to (${x.toFixed(1)},${y.toFixed(1)}) from (${P.x.toFixed(1)},${P.y.toFixed(1)})`);bd[key]=E.t;return[0,0]}
  if(f[k0]<=1.5){if(st.bwP&&isBog()){const j=Math.floor(x)+Math.floor(y)*W;if(st.bwM&&st.bwM[j]===2){x=st.bwP[2*j];y=st.bwP[2*j+1]}}const dx=x-P.x,dy=y-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
  let best=null,bv=f[k0];const WT=isBog()&&bogW();
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=px+a,ny=py+b,n=nx+ny*W,v=f[n]+(a&&b?.4:0);if(E.lvl&&!stepOK(k0,n))continue;if(a&&b&&E.lvl&&(!stepOK(k0,px+a+py*W)||!stepOK(k0,px+(py+b)*W)))continue;if(v<bv&&!(WT&&!bwStep(k0,a,b))&&!(a&&b&&(E.isSolid(px+a,py)||E.isSolid(px,py+b)||!WT&&false))){bv=v;best=[nx+.5,ny+.5]}}/* no cutting a corner over the bog's water */
  if(!best){const dx=x-P.x,dy=y-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
  if(WT&&st.bwP){const j=Math.floor(best[0])+Math.floor(best[1])*W;best=[st.bwP[2*j],st.bwP[2*j+1]];if(!footLine(P.x,P.y,best[0],best[1])){/* the straight way steps in the water: the best neighbour it can reach dry from here, else its own tile's footing */let alt=null,av=1e18;for(const[a,b]of BW_D){const n=k0+a+b*W,v=f[n]+(a&&b?.4:0);if(v>=1e8||v>=av||!bwStep(k0,a,b))continue;const q=[st.bwP[2*n],st.bwP[2*n+1]];if(footLine(P.x,P.y,q[0],q[1])){av=v;alt=q}}
      const c=[st.bwP[2*k0],st.bwP[2*k0+1]];if(alt&&av<=f[k0]+2)best=alt;else if(D(c[0],c[1],P.x,P.y)>.08&&footLine(P.x,P.y,c[0],c[1]))best=c;else if(alt)best=alt}}/* the bog: where in that tile the footing is, by way of this tile's own when the straight way would step in the water */
  const dx=best[0]-P.x,dy=best[1]-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
function reach(x,y){if(st.bad){const b=st.bad[Math.floor(x)+','+Math.floor(y)];if(b&&E.t-b<15)return false}const P=E.P,k0=Math.floor(P.x)+Math.floor(P.y)*E.W;if(st.pk!==k0||E.t-st.pT>1.5){st.pk=k0;st.pT=E.t;st.pf=bfs(Math.floor(P.x),Math.floor(P.y),600)}const tx=Math.floor(x),ty=Math.floor(y);if(st.pf[tx+ty*E.W]<1e8)return true;
  // a bug standing on furniture/next to a wall still counts if a neighbour tile is reachable
  for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(st.pf[tx+a+(ty+c)*E.W]<1e8)return true;return false}
const pd=(x,y)=>{reach(x,y);const v=st.pf[Math.floor(x)+Math.floor(y)*E.W];return v<1e8?v:D(x,y,E.P.x,E.P.y)+60};
// the reach of what is in hand: the sword's blade, or the flame
const swd=()=>E.P.weapon==='sword',atkR=()=>swd()?E.ev('swordR()'):E.flameR();
const canHit=(x,y)=>D(x,y,E.P.x,E.P.y)<=atkR()*.75&&E.losClear(E.P.x,E.P.y,x,y);
function pathLen(x,y){const P=E.P;const f=bfs(Math.floor(x),Math.floor(y),400);return f[Math.floor(P.x)+Math.floor(P.y)*E.W]}
// ---- world reading ----
// ==== the shared core (owner, Dec 11: one bot that acts the same everywhere) ====
// Every hostile in any level, as one shape. A new creature is one entry here; the fighting below reads only these traits:
//   w: how much of a threat it is (crowding, when to bomb)   reach: how far its attack lands   big: worth stopping for
//   lane: an attack wound up or under way, as a strip to step out of ({dx,dy,len,wid}, hold: keep stepping that long)
//   open: it can't attack for a while (walk in and burn it)   bomb: a bomb hurts it   ref: the game's own object
function threats(){const P=E.P,o=[],tw=(dx,dy)=>{const l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]};
  for(const m of E.mites){if(m.dead||m.climb>0||m.kind==='moth'||m.calm||m.harmless)continue;/* a forest bug minding its own business is no threat: left alone, it stays that way */const q={x:m.x,y:m.y,w:m.r>.25?2:m.fly?.6:1,reach:.7,n:m.nest,ref:m,bomb:1};
    if(m.kind==='ram'&&(m.rs==='wind'||m.rs==='dash'))q.lane={dx:m.ux,dy:m.uy,len:8,wid:.9};
    if(m.giant){q.w=3;q.big=1;q.reach=2.1;if(m.gst)q.lane={dx:m.ux,dy:m.uy,len:3.2,wid:1.3}}/* a forest centipede rears, then lunges about two tiles */o.push(q)}
  for(const b of E.beetles){if(b.dead||b.calm||b.harmless)continue;const q={x:b.x,y:b.y,w:4,big:1,reach:1.2,n:b.nest,ref:b,bomb:1};
    if(b.state==='aim'||b.state==='charge'){let[dx,dy]=b.state==='charge'&&b.dx!=null?[b.dx,b.dy]:tw(P.x-b.x,P.y-b.y);q.lane={dx,dy,len:14,wid:1.6*(b.big||1)}}o.push(q)}
  for(const f of E.foes)if(!f.dead&&!f.harmless)o.push({x:f.x,y:f.y,w:2.5,big:1,reach:1.1,n:f.nest,ref:f,bomb:1});
  for(const c of E.cents)if(!c.dead)c.segs.forEach((s,i)=>{if(!s.hidden&&(i===0||i%3===0))o.push({x:s.x,y:s.y,w:i===0?4:2,big:1,reach:i===0?1.5:.8,n:c.nest,ref:s,bomb:1})});
  if(E.mother&&!E.mother.dead)o.push({x:E.mother.x,y:E.mother.y,w:5,big:1,reach:1.5,ref:E.mother,bomb:1});
  const G=E.ev('typeof ghouls!=="undefined"?ghouls:[]'),GR=G.length?E.ev('GH_REACH'):0;
  for(const g of G){if(g.harmless||g.st==='sunk'||g.st==='wait'||g.st==='die'||g.hp<=0)continue;if((g.st==='pray'||g.st==='toll'||g.st==='lure'||g.st==='back')&&D(g.x,g.y,P.x,P.y)>(g.st==='pray'||g.st==='lure'?3.4:5))continue;/* one drawn off to a light stands under it till you come near *//* the abbey's dead at prayer stand still till you come near; on their way to the bell they keep to it */const open=g.st==='rec'||g.st==='rise'||(g.st==='walk'&&g.cd>.5),q={x:g.x,y:g.y,w:4,big:1,reach:open?.9:GR,open,ref:g,bomb:1,kind:'ghoul'};
    if(g.st==='wind'||g.st==='lunge'){const[dx,dy]=g.st==='lunge'?[g.lx,g.ly]:tw(P.x-g.x,P.y-g.y);q.lane={dx,dy,len:3.4,wid:1.4,hold:.55,back:.6}}o.push(q)}
  /* the crypt's great head: it outreaches the flame (its slap, its lash), so it is held off just outside reach until it attacks, dodged, then
     pressed while its tongue is going back in. The flame goes for its weak points: the tongue while it's out, else an eye it still has */
  const SK=E.ev('typeof skulls!=="undefined"?skulls:[]');for(const e of SK){if(e.studio||e.st==='dead'||!e.seen||e.st==='under'||(e.sk||0)>.5)continue;const open=e.st==='stun'||e.st==='retract'||e.st==='rec'||e.st==='roar'||e.st==='puke'||e.st==='eat'&&e.food==='ghoul'||e.st==='stalk'&&e.cd>.9;
    const q={x:e.x,y:e.y,w:8,big:1,reach:open?2.6:3.6/* close enough that the flame reaches its face: its slap reaches further anyway, so there is no standing off it */,open,ref:e,bomb:1,kind:'the head',body:E.ev('SK_BODY')};
    const sg=E.ev('skullTongueSeg')(e);if(sg){q.ax=(sg[0]+sg[2])/2;q.ay=(sg[1]+sg[3])/2}
    const[tx,ty]=tw(P.x-e.x,P.y-e.y);if(e.st==='wind'||e.st==='lash')q.lane={dx:tx,dy:ty,len:E.ev('SK_REACH')+1,wid:1.2,hold:.35};else if(e.st==='swind')q.lane={dx:tx,dy:ty,len:E.ev('SK_SLAPL')+2,wid:6,hold:.25,back:.8}/* a step back from the wind-up; the swing itself can't be outrun */;else if(e.st==='bwind')q.lane={dx:tx,dy:ty,len:E.ev('SK_BURP.max')+3,wid:4,hold:.6}/* its burp lands where you stand: off its line before it belches */;else if(e.st==='cwind'||e.st==='charge'){const cx=e.st==='charge'?e.cdx:Math.sin(e.yaw),cy=e.st==='charge'?e.cdy:Math.cos(e.yaw);q.lane={dx:cx,dy:cy,len:14,wid:E.ev('SK_BODY')+1.2,hold:.6}/* its charge: get out of its line */}o.push(q)}
  /* the bog: dragonflies (small, quick, they dive along a line from where they hang still) and salamanders (a bite ahead along a short lane, a tail
     whip all round its back half; open while it recovers) */
  const BF=E.ev('typeof bogFoes!=="undefined"?bogFoes():[]'),BL=BF.length?E.ev('bogFoeLive'):null;for(const e of BF){if(!BL(e)||e.harmless)continue;
    if(e.kind==='dfb'){/* the great dragonfly: a low run is a lane through where you stand (step off its line); up top, its tail's red mark and its
       bite ahead of it; worth fighting only when it's perched and you can reach it */const up=E.ev('towerOnTop')(e.onT),per=E.ev('dfbPerched')(e),q={x:e.x,y:e.y,w:9,big:1,reach:per&&up?2.6:.1,open:per&&up,ref:e,bomb:0,kind:'great dragonfly',minor:!(per&&up)};
      if((e.st==='rlock'||e.st==='drop')&&e.tg&&!E.ev('bogOnBoard(P.x,P.y)')/* on the boards or out on its planks it runs back along them instead (towerStep): a side-step is a step into the moat */){q.x=e.tg[0];q.y=e.tg[1];q.lane={dx:0,dy:1,len:1.6,wid:3.2,hold:.5,x0:e.tg[0],y0:e.tg[1]-.8}}
      else if(e.st==='run'&&e.go){const[gx,gy]=e.go,l=Math.hypot(gx-e.x,gy-e.y)||1;q.lane={dx:(gx-e.x)/l,dy:(gy-e.y)/l,len:l+1,wid:2.4,hold:.3}}
      else if(e.st==='swind'&&e.tg){q.x=e.tg[0];q.y=e.tg[1];q.lane={dx:0,dy:1,len:1.2,wid:2.4,hold:.5,x0:e.tg[0],y0:e.tg[1]-.6}}
      else if(e.st==='bwind'||e.st==='bite')q.lane={dx:Math.cos(e.h),dy:Math.sin(e.h),len:3.4,wid:2,hold:.4,back:.6};o.push(q);continue}
    if(e.kind==='dfly'){const q={x:e.x,y:e.y-e.z/16,w:1,reach:.8,ref:e,bomb:0,kind:'dragonfly',minor:1/* not worth going after: burned in passing, dodged, never chased */};if((e.st==='aim'||e.st==='dive')&&!(st.twSeen&&E.ev('bogOnBoard(P.x,P.y)'))/* on the tower's narrow walk or its planks: a side-step is a step into the moat; take the sting */){const[dx,dy]=e.st==='dive'?[e.ux,e.uy]:tw(P.x-e.x,P.y-e.y);q.lane={dx,dy,len:5,wid:.9,hold:.3}}o.push(q);continue}
    if(e.kind==='roll'){/* the eyeball roller: still while faced, so it is burned face on; asleep it is walked past; rolling, its line runs through where you stand */if(e.st==='sleep')continue;
      const q={x:e.x,y:e.y,w:3,reach:2.4,open:e.st==='stare',ref:e,bomb:0,kind:'eyeball roller'};if(e.st==='roll')q.lane={dx:Math.cos(e.h),dy:Math.sin(e.h),len:3,wid:1.6,hold:.3};o.push(q);continue}
    if(e.kind==='proto'){/* a creature made from a picture: its lunge, charge, dive or spit runs through where you stand; open while it recovers or is stunned */const op=e.st==='rec'||e.st==='stun',q={x:e.x,y:e.y,w:e.r>.55?4:2,big:e.r>.55?1:0,reach:op?1.4:e.r+1.4,open:op,ref:e,bomb:e.r>.55?1:0,kind:'prototype'};
      if(e.at==='tail'||e.at==='slam'){/* all round it: back off until it is done *//* a long snake: round where the end of its tail swings from */const L=e.at==='tail'&&E.ev('snakeLong')(e),c=L?E.ev('snakePivot')(e):[e.x,e.y],[dx,dy]=tw(P.x-c[0],P.y-c[1]);q.x=c[0];q.y=c[1];q.reach=(L?E.ev('snakeEnd')(e):E.ev('atkTail')(e))+1;q.lane={dx,dy,len:q.reach+1,wid:6,hold:.3,back:.9}}
      else if(e.st==='wind'||e.st==='rush'||e.st==='air'){const[dx,dy]=e.st==='rush'?tw(e.ux,e.uy):tw(P.x-e.x,P.y-e.y);q.lane={dx,dy,len:5,wid:e.r*2+.6,hold:.35}}o.push(q);continue}
    if(e.wg){/* any dragon: how it is fought, and what each of its moves asks for, is dragonStep's; here it is only something huge, to be kept clear of by everything else */
      o.push({x:e.x,y:e.y,w:7,big:1,reach:4,open:DRG_OPEN.test(e.st),ref:e,bomb:0,kind:'dragon',body:2,far:22,...(e.high?{reach:.1,open:false,minor:1}:{})});continue}
    const open=e.st==='rec'||e.st==='rise'||e.st==='flee',q={x:e.x,y:e.y,w:4,big:1,reach:open?1.6:2.6,open,ref:e,bomb:1,kind:'salamander'};
    if(e.st==='bwind'||e.st==='bite')q.lane={dx:Math.cos(e.h),dy:Math.sin(e.h),len:2.6,wid:1.6,hold:.45,back:.6};else if(e.st==='twind'||e.st==='whip')q.lane={dx:-Math.cos(e.h),dy:-Math.sin(e.h),len:3,wid:5.5,hold:.4,back:.8};o.push(q)}
  const S=E.ev('typeof gard!=="undefined"&&gard&&gard.striders||[]');for(const q of S)if(q.big&&!q.dead)o.push({x:q.x,y:q.y,w:3,big:1,reach:1.5,ref:q,kind:'strider'});
  /* only what is in sight (or close enough to hear): nothing round a corner or out in the dark is known */
  return o.filter(q=>spot(q.x,q.y)||q.body&&D(q.x,q.y,P.x,P.y)<q.body+2.5||q.far&&D(q.x,q.y,P.x,P.y)<q.far&&(q.ref.high||E.losClear(P.x,P.y,q.x,q.y))/* far: too big to miss across a hall */)}
const bugs=threats;
let HGAS=null;const hgasAt=(x,y)=>(HGAS||(HGAS=E.ev('(x,y)=>typeof skGasIn==="function"&&skGas.length>0&&skGasIn(x,y)')))(x,y)?2:0;/* the monastery head's poison cloud, where it can be seen (it lies in plain sight) */
const sporeAt=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*E.W;return(hgasAt(x,y)+E.spore&&E.spore[k]>.25?E.spore[k]:0)+(E.gas&&E.gas[k]>0?1.5:0)+(E.acid&&E.acid[k]>.1?E.acid[k]*2+.5:0)+(E.fire&&E.fire[k]>0&&(E.P.heat||0)>2.5?2:0)};
function flameClear(x0,y0,x1,y1){const d=D(x0,y0,x1,y1),n=Math.ceil(d*4);for(let q=1;q<n;q++){const f=q/n;if(d*(1-f)<.9)break;const x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;if(E.isSolid(Math.floor(x),Math.floor(y)))return false}return true}
function walkable(x,y,fx,fy){if(E.isSolid(Math.floor(x),Math.floor(y)))return false;{const M=bogW();if(M){{const lp=st.fLP||(st.fLP=E.ev('bogOnLP')),ob=st.fOB||(st.fOB=E.ev('bogOnBoard'));if(lp(x,y)&&ob(fx,fy))return true}/* along a laid plank (over the water too) */const a=M[Math.floor(x)+Math.floor(y)*E.W],b=M[Math.floor(fx)+Math.floor(fy)*E.W];if(a===1&&b!==1||a===2&&b===1)return false;if(a===2||b===2){/* on a plank over a pool only the plank itself holds you: never off its edge */const ob=st.fOB||(st.fOB=E.ev('bogOnBoard')),ow=st.fOW||(st.fOW=E.ev('bogOverW'));if(ob(fx,fy))for(let i=1;i<=4;i++){const f=i/4,sx=fx+(x-fx)*f,sy=fy+(y-fy)*f;if(!ob(sx,sy)&&ow(sx,sy))return false}}}}{const G=window.__CY&&window.__CY.gard&&window.__CY.gard();if(G&&G.crag&&G.wet&&G.wet[Math.floor(x)+Math.floor(y)*E.W]&&!G.wet[Math.floor(fx)+Math.floor(fy)*E.W])return false}/* the bog's pools hurt: no stepping in to dodge or kite */if(typeof bfHoleIn==='function'&&bfHoleIn(x,y,.35))return false;if(E.lvl&&!stepOK(Math.floor(fx)+Math.floor(fy)*E.W,Math.floor(x)+Math.floor(y)*E.W))return false;return true}
// how close (x,y) is to the nearest wall, up to 1
function wallGap(x,y){const tx=Math.floor(x),ty=Math.floor(y);let g=1;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!E.isSolid(tx+a,ty+b))continue;const dx=Math.max(tx+a-x,0,x-(tx+a+1)),dy=Math.max(ty+b-y,0,y-(ty+b+1));g=Math.min(g,Math.hypot(dx,dy))}return g}
function steer(vx,vy){const P=E.P;let l=Math.hypot(vx,vy);if(l<1e-3)return[0,0];vx/=l;vy/=l;let best=null,bs=1e9,br=0;
  for(const rot of[0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2.1,-2.1,2.6,-2.6,3.14]){const c=Math.cos(rot),s=Math.sin(rot),rx=vx*c-vy*s,ry=vx*s+vy*c;
    if(!(walkable(P.x+rx*.75,P.y+ry*.75,P.x,P.y)&&walkable(P.x+rx*.4,P.y+ry*.4,P.x,P.y)))continue;const sc=Math.abs(rot)*.6+sporeAt(P.x+rx*.8,P.y+ry*.8)*2.5+sporeAt(P.x+rx*1.6,P.y+ry*1.6)+Math.max(0,.55-wallGap(P.x+rx*.6,P.y+ry*.6))*1.6/* off the walls */;if(sc<bs){bs=sc;best=[rx,ry];br=rot}}
  if(!best)return[vx,vy];if(Math.abs(br)>1.4)st.odir=-st.odir;return best}
// ---- fight inside an active zone ----
function fight(n,B){const P=E.P,fr=E.flameR();
  {const boss=E.beetles.find(q=>!q.dead&&q.queen&&q.nest===n)||E.cents.find(q=>!q.dead&&q.queen&&q.nest===n);if(boss&&reach(boss.segs?boss.segs[0].x:boss.x,boss.segs?boss.segs[0].y:boss.y)){const bx=boss.segs?boss.segs[0].x:boss.x,by=boss.segs?boss.segs[0].y:boss.y,bd=D(bx,by,P.x,P.y);if(bd>fr+2||!E.losClear(P.x,P.y,bx,by)){st.mode='boss';const g=goTo(bx,by,fr*.8);let vx=g[0]*1.5,vy=g[1]*1.5;for(const q of B){const ex=P.x-q.x,ey=P.y-q.y,e=Math.hypot(ex,ey);if(e<1.4&&e>.01){vx+=ex/e*q.w*.4;vy+=ey/e*q.w*.4}}return steer(vx,vy)}}}
  if(n.cleanup){const mine=B.filter(b=>b.n===n&&reach(b.x,b.y));if(mine.length){let nb=null,nd=1e9;for(const b of mine){const d=pd(b.x,b.y);if(d<nd){nd=d;nb=b}}st.mode='cleanup';if(!canHit(nb.x,nb.y)){const g=goTo(nb.x,nb.y,.4);let vx=g[0]*1.5,vy=g[1]*1.5;for(const b of B){const ex=P.x-b.x,ey=P.y-b.y,e=Math.hypot(ex,ey);if(e<1.2&&e>.01){vx+=ex/e*b.w*.4;vy+=ey/e*b.w*.4}}return steer(vx,vy)}return[0,0]}}
  const zb=B.filter(b=>D(b.x,b.y,n.fx,n.fy)<18&&reach(b.x,b.y));
  if(n.cleanup&&!B.some(b=>b.n===n&&reach(b.x,b.y))){const stuck=B.filter(b=>b.n===n);for(const cl of E.closets||[]){const k=cl.a+1+(cl.y0+3)*E.W;if(E.solid[k]!==8&&E.solid[k+1]!==8)continue;if(stuck.some(b=>b.x>=cl.a&&b.x<=cl.a+4&&b.y>=cl.y0-.5&&b.y<=cl.y0+3.5)){st.mode='closet';return goTo(cl.a+2,cl.y0+5,.4)}}}
  // last few: hunt them
  if(zb.length&&zb.length<=5){let nb=null,nd=1e9;for(const b of zb){const d=pd(b.x,b.y);if(d<nd){nd=d;nb=b}}st.mode='hunt';return canHit(nb.x,nb.y)?[0,0]:goTo(nb.x,nb.y,.4)}
  // anchor = the crack
  let ax=n.fx,ay=n.fy;
  if(isNest(n))return nestFight(n,B);
  if(D(P.x,P.y,ax,ay)>(O.R0??2.8)+4.5){st.mode='rejoin';const g=goTo(ax,ay,1);let vx=g[0]*1.5,vy=g[1]*1.5;for(const b of B){const ex=P.x-b.x,ey=P.y-b.y,e=Math.hypot(ex,ey);if(e<1.3&&e>.01){vx+=ex/e*b.w*.5;vy+=ey/e*b.w*.5}}return steer(vx,vy)}
  const R0=O.R0??2.8;let vx=0,vy=0;const dx=P.x-ax,dy=P.y-ay,d=Math.hypot(dx,dy)||1;
  // slow orbit around the anchor
  vx+=-dy/d*.55*st.odir;vy+=dx/d*.55*st.odir;vx+=-dx/d*(d-R0)*.45;vy+=-dy/d*(d-R0)*.45;
  // keep bugs at the edge of the flame: push away when they're inside ~60% reach
  const keep=fr*(O.keep??.6);let near=0;
  for(const b of B){const ex=P.x-b.x,ey=P.y-b.y,e=Math.hypot(ex,ey);if(e>fr+2.5||e<.01)continue;if(e>1.2&&!E.losClear(P.x,P.y,b.x,b.y))continue;if(e<1.6)near+=b.w;const w=b.w*(e<keep?2.2/(e*e+.2):e<fr?.15/(e*e):0);vx+=ex/e*w;vy+=ey/e*w}
  // drift toward lower spores
  {const s0=sporeAt(P.x,P.y);if(s0>.05){let bx=0,by=0,bv=s0;for(let a=0;a<8;a++){const an=a/8*6.283,sx=P.x+Math.cos(an)*1.5,sy=P.y+Math.sin(an)*1.5;const v=sporeAt(sx,sy);if(v<bv&&walkable(sx,sy,P.x,P.y)){bv=v;bx=Math.cos(an);by=Math.sin(an)}}vx+=bx*(1+s0*2);vy+=by*(1+s0*2)}}
  // shield runes: grab one when the fight turns bad
  if(!(P.shield>0)&&(near>=4||P.hp<P.max*.75)){let sd=null,sdd=O.shieldR??14;for(const q of E.drops){if(q.kind!=='shield')continue;const e=D(q.x,q.y,P.x,P.y);if(e<sdd){sdd=e;sd=q}}if(sd){st.mode='shield';if(!st.shLog){st.shLog=1;log('going for a shield rune')}const g=goTo(sd.x,sd.y,.3);return steer(g[0]*2+vx*.3,g[1]*2+vy*.3)}}
  if(P.shield>0)st.shLog=0;
  // bombs when swarmed
  bombRule(B);
  st.mode='kite';return steer(vx,vy)}
/* a woken nest is a shoot 'em up (src/zones/nest-lane.js): everything comes out of its mouth, north, and down the room. Stay south of it, read where each bug
   near will be over the next second, and take the step that meets fewest of them; through the gap, up toward the heap when the way is clear, back down when it isn't */
function nestFight(n,B){const P=E.P,fr=E.flameR(),[qx,qy,db]=nestNear(n,P.x,P.y),front=n.ty+1.6,ease=E.ev('NEST_EASE'),idle=E.t-(n.hitT||0),urg=idle>ease*.6&&n.hp<n.max;
  bombRule(B);const M=[];for(const b of B){const m=b.ref,v=Math.min(m.spd||0,14),h=m.h||0;if(D(b.x,b.y,P.x,P.y)<9)M.push([b.x,b.y,Math.cos(h)*v,Math.sin(h)*v,(m.r||.2)+.42,b.w])}
  /* where it wants to stand: before the heap, the flame well into it */const wy=n.ty+1+fr*.7,sp=E.ev('P.webbed?2:4'),at=(x,y)=>{let c=Math.abs(y-wy)*(urg?2:1.3)+Math.max(0,Math.abs(x-n.fx)-2)*.5;if(y<front+.3)c+=3+(front+.3-y)*2;c+=Math.max(0,.6-wallGap(x,y))*1.5+sporeAt(x,y);return c};
  let best=[0,0],bs=1e9;for(let a=-1;a<16;a++){const an=a/16*6.283,ux=a<0?0:Math.cos(an),uy=a<0?0:Math.sin(an);if(a>=0&&!(walkable(P.x+ux*.4,P.y+uy*.4,P.x,P.y)&&walkable(P.x+ux*.8,P.y+uy*.8,P.x,P.y)))continue;let c=at(P.x+ux*sp*.45,P.y+uy*sp*.45);
    for(let k=1;k<=6;k++){const T=k*.15,go=Math.min(T,.5)*sp,x=P.x+ux*go,y=P.y+uy*go;for(const m of M){const d=Math.hypot(m[0]+m[2]*T-x,m[1]+m[3]*T-y);if(d<m[4])c+=6*m[5]*(1.2-T);else if(d<m[4]+.6)c+=.6*m[5]*(1.2-T)}}
    if(c<bs){bs=c;best=[ux,uy]}}
  if(db<fr*.95){if(st.mode!=='nest-burn'&&!st.nbLog){st.nbLog=1;log('burning the nest')}st.mode='nest-burn'}else st.mode='nest-dodge';
  if(db>14&&!M.length){const g=goTo(qx,n.ty+2.5,1);if(g)return steer(g[0],g[1])}
  return best}
// a nest's heap as a box (its footprint), the nearest point of it to (x,y), and how far that is
const nestBox=n=>[n.tx-3,n.ty-2,n.tx+4,n.ty+1],nestNear=(n,x,y)=>{const[a,b,c,d]=nestBox(n),qx=Math.max(a+.2,Math.min(c-.2,x)),qy=Math.max(b+.2,Math.min(d-.2,y));return[qx,qy,Math.hypot(x-qx,y-qy)]};
const isNest=n=>!!n&&E.ev('NESTB')(n);
// a dormant nest: walk up to it, burning a lane through its web, until the flame reaches it and it wakes
function nestApproach(n){const P=E.P,fr=E.flameR(),[qx,qy,d]=nestNear(n,P.x,P.y);if(st.mode!=='nest-go')log(`going to burn a nest (${n.key})`);st.mode='nest-go';
  if(d<8&&P.mana>4){P.aim=Math.atan2(qy-P.y,qx-P.x);window.BOTAIM=P.aim;E.setBurn(true)}
  return d<fr*.7?[0,0]:goTo(qx,qy,fr*.6)}
// step out of any attack's lane (a beetle's charge, a ram's dash, a ghoul's lunge): sideways, away from the side it comes from; some are held a moment
/* standing in the head's poison cloud: the shortest walk out of it, away from anything about to hit, still burning what is near */
function gasOut(T){const P=E.P;if(!hgasAt(P.x,P.y))return null;let best=null,bs=1e9;for(let a=0;a<16;a++){const an=a/16*6.283,c=Math.cos(an),s=Math.sin(an);let L=0;
    for(let r=.5;r<=4;r+=.5){if(!walkable(P.x+c*r,P.y+s*r,P.x,P.y))break;L=r;if(!hgasAt(P.x+c*r,P.y+s*r))break}if(!L||hgasAt(P.x+c*L,P.y+s*L))continue;
    let sc=L;for(const q of T){const e=Math.hypot(P.x+c*L-q.x,P.y+s*L-q.y);if(e<(q.reach||1)+1.5)sc+=(q.w||1)*2}if(sc<bs){bs=sc;best=[c,s]}}
  if(!best)return null;if(st.mode!=='gas-out')log(`in the head's poison cloud (hp ${P.hp.toFixed(1)}): stepping out`);st.mode='gas-out';burnNear(T);return best}
function dodge(T,pref){const P=E.P;if(st.dodgeT>E.t&&!walkable(P.x+st.dodgeV[0]*.6,P.y+st.dodgeV[1]*.6,P.x,P.y))st.dodgeT=0/* the way out has run into a pool's edge or a wall: no pushing on */;if(st.dodgeT>E.t){st.mode='dodge';burnNear(T);return st.dodgeV}{const g=gasOut(T);if(g)return g}
  for(const q of T){const L=q.lane;if(!L)continue;const rx=P.x-q.x,ry=P.y-q.y,along=rx*L.dx+ry*L.dy;if(along<-.5||along>L.len)continue;const perp=rx*L.dy-ry*L.dx;if(Math.abs(perp)>L.wid)continue;
    let sx=L.dy*(perp>=0?1:-1),sy=-L.dx*(perp>=0?1:-1);if(pref&&sx*pref[0]+sy*pref[1]<-.2&&walkable(P.x-sx*.8,P.y-sy*.8,P.x,P.y)){sx=-sx;sy=-sy}/* on its way somewhere: out of the lane on the side it is headed */if(!walkable(P.x+sx*.8,P.y+sy*.8,P.x,P.y)){sx=-sx;sy=-sy}
    if(!walkable(P.x+sx*.8,P.y+sy*.8,P.x,P.y)){/* hemmed in on both sides (a plank over a pool): back along the lane, else stand and burn */if(walkable(P.x-L.dx*.8,P.y-L.dy*.8,P.x,P.y)&&along<L.len*.5){sx=-L.dx;sy=-L.dy}else if(walkable(P.x+L.dx*.8,P.y+L.dy*.8,P.x,P.y)){sx=L.dx;sy=L.dy}else continue}
    /* the bog: out of the lane onto the boards if either side has them (the mud slows the step); held in the mud, a bomb instead if it is close */
    {const MF=mudFn();if(MF){const soft=(x,y)=>MF(Math.floor(x)+Math.floor(y+.2)*E.W);if(soft(P.x+sx*1.2,P.y+sy*1.2)&&!soft(P.x-sx*1.2,P.y-sy*1.2)&&walkable(P.x-sx*.8,P.y-sy*.8,P.x,P.y)){sx=-sx;sy=-sy}
      if((P.sink||0)>.3&&q.bomb&&D(q.x,q.y,P.x,P.y)<E.ev('BOMB_R')+1.5&&bombOk()&&E.t-(st.bombT||-9)>1.5){E.dropBomb();st.bombT=E.t;log('sunk in the mud with a charge coming: bomb')}}}
    if(L.back){const l=Math.hypot(rx,ry)||1;sx=sx*.8+rx/l*L.back;sy=sy*.8+ry/l*L.back}
    if(pref&&sx*pref[0]+sy*pref[1]>-.2&&walkable(P.x+(sx+pref[0]*.7)*.6,P.y+(sy+pref[1]*.7)*.6,P.x,P.y)){sx+=pref[0]*.7;sy+=pref[1]*.7}/* and on along its way while it steps aside */
    st.mode='dodge';if(L.hold){st.dodgeT=E.t+L.hold;st.dodgeV=[sx,sy]}burnNear(T);return[sx,sy]}
  return null}
// keep the flame on the nearest threat in reach (aim turns smoothly), whatever else the feet are doing
function aimAt(x,y){const P=E.P,a=Math.atan2(y-P.y,x-P.x);let d=a-(st.cAim??P.aim??a);d=Math.atan2(Math.sin(d),Math.cos(d));st.cAim=(st.cAim??P.aim??a)+Math.max(-.35,Math.min(.35,d));P.aim=st.cAim;window.BOTAIM=P.aim}
function burnNear(T,R){const P=E.P,fr=R||atkR()*.95;let b=null,bd=fr;for(const q of T){if(folkInLine(q.ax??q.x,q.ay??q.y))continue;const x=q.ax??q.x,y=q.ay??q.y,d=Math.min(D(x,y,P.x,P.y),D(q.x,q.y,P.x,P.y)-(q.body||0));if(d<bd&&flameClear(P.x,P.y,x,y)){bd=d;b=q}}if(b&&P.mana>1){aimAt(b.ax??b.x,b.ay??b.y);E.setBurn(true)}return b}
/* someone alive (a survivor) in the flame's way toward (x,y): no burning that way */
function folkInLine(x,y){const P=E.P,a=Math.atan2(y-P.y,x-P.x),R=atkR()+.6;for(const f of E.folk||[]){if(/^(saved|dead)$/.test(f.state))continue;const d=D(f.x,f.y,P.x,P.y);if(d>R)continue;let e=Math.atan2(f.y-P.y,f.x-P.x)-a;e=Math.atan2(Math.sin(e),Math.cos(e));if(d<1||Math.abs(e)<.6)return true}return false}
// bombs, the same rule everywhere: enough threat packed round you (counted by weight, inside the blast) with bombs to spare, or held by something a bomb hurts
/* the game allows a bomb only every BOMB_CD seconds: never press while it's cooling */function bombOk(){return!!E.ev('charges>0&&t-bombT>=BOMB_CD')}
function bombRule(T){const P=E.P;if(!bombOk()||E.t-(st.bombT||-9)<1.5)return false;if((E.folk||[]).some(f=>!/^(saved|dead)$/.test(f.state)&&D(f.x,f.y,P.x,P.y)<E.ev('BOMB_R')+1))return false;/* never with someone alive in the blast */let near=0,n=0;for(const q of T)if(q.bomb&&D(q.x,q.y,P.x,P.y)<E.ev('BOMB_R')-.2){near+=q.w;n++}/* inside the blast */
  const held=P.gheld&&(n>=2||P.hp<P.max*.6),crowd=near>=(O.bombAt??8)&&E.charges>2/* two kept back for when held or cornered */;
  if(held||crowd){E.dropBomb();st.bombT=E.t;log(held?`held: bombing it off (hp ${P.hp.toFixed(1)})`:`bombing a crowd (weight ${near.toFixed(0)}, ${E.charges} left)`);return true}return false}
// which weapon, the same rule everywhere: the sword for one or two things close by (or when the mana runs low; BOTOPT.flame: only then, playing like
// someone who keeps the flame out), the flame for a crowd, for
// anything out of the blade's reach and for the head (its slap and tongue outreach the blade). A choice holds a few seconds; never mid-swing
/* the wizard holds torch and sword together: nothing to switch, the game picks by distance */
function pickWeapon(T,allow){const P=E.P;if(E.ev('BOTH()')||P.gheld||P.tongued||P.swordT>0)return;if(E.t-(st.wpT??-9)<2.5)return;
  let near=0,crowd=0,head=false;for(const q of T){const d=D(q.x,q.y,P.x,P.y)-(q.body||0);if(q.kind==='the head'&&d<8)head=true;if(d<4)crowd+=q.w;if(d<2.4)near++}
  const low=P.mana<35,want=allow&&(P.mana<12||!head&&(!O.flame||low)&&near>=1&&(crowd<=5||low&&crowd<=8))?'sword':'flame';/* the tank low: the blade takes on more, saving mana for the crowds and the head */if((P.weapon||'flame')!==want){E.ev('swapWeapon()');st.wpT=E.t;log(want==='sword'?`sword out (${near} close${P.mana<12?', mana low':''})`:`flame back out${head?' (the head)':crowd>5?' (a crowd)':''}`)}}
// a skirmish, the same everywhere: hold one target (switch only to one much nearer), burn whatever is in reach, and keep the distance its reach asks for:
// short-reach things (bugs, beetles, foes) are kept at the flame's edge; ones that outreach the flame (a ghoul's lunge) are faced just outside their reach
// so they wind up (and get sidestepped), then walked in on while they recover. Anything else close pushes us off a little. null: nothing to fight within R
/* is it in the way: a boss (the goal once seen), anything about to reach it, or something quick coming at it that it can't walk away from.
   A slow one further off (a ghoul shambling up) is walked past, burned only if it comes into reach */
const INWAY_BOSS=new Set(['the head','great dragonfly','dragon'])/* the bosses: always the goal once seen */;
function inWay(q){const P=E.P,d=D(q.x,q.y,P.x,P.y),o=q.ref;if(INWAY_BOSS.has(q.kind))return true;
  /* a ghoul is slow: walk on past it; it is only in the way when it stands in our road ahead, or is winding up a lunge at us right here */
  if(q.kind==='ghoul'){const g=st.goV,a=g&&d>.01?((q.x-P.x)*g[0]+(q.y-P.y)*g[1])/(d*Math.hypot(g[0],g[1])||1):0;return o&&(o.st==='wind'||o.st==='lunge')&&d<(q.reach||1)+.6||d<1.4||a>.6&&d<3.2}
  if(d<(q.reach||1)+1.2)return true;if(!o||typeof o!=='object')return d<5;st.tv=st.tv||new WeakMap();
  let m=st.tv.get(o);if(!m||E.t-m.t>1){m={t:E.t,x:q.x,y:q.y,d,v:0,c:0};st.tv.set(o,m);return false}const dt=E.t-m.t;if(dt>=.2){const v=D(q.x,q.y,m.x,m.y)/dt,c=(m.d-d)/dt;m.v=m.v*.5+v*.5;m.c=m.c*.5+c*.5;m.t=E.t;m.x=q.x;m.y=q.y;m.d=d}
  return d<7&&m.c>.5&&m.v>2.4}
function engage(T,R=9,why,way){const P=E.P,fr=atkR();if(way){for(const q of T)inWay(q);T=T.filter(q=>q.ref===st.etg&&q.kind!=='ghoul'&&D(q.x,q.y,P.x,P.y)<4.5||inWay(q))}
  let tg=st.etg&&T.find(q=>q.ref===st.etg)||null;if(tg&&!(D(tg.x,tg.y,P.x,P.y)<R+2&&E.losClear(P.x,P.y,tg.x,tg.y)))tg=null;let td=tg?D(tg.x,tg.y,P.x,P.y):1e9;
  for(const q of T){const d=D(q.x,q.y,P.x,P.y);if(q.minor&&d>fr*1.1)continue;if(d<Math.min(R,td*.6)&&E.losClear(P.x,P.y,q.x,q.y)&&reach(q.x,q.y)){td=d;tg=q}}
  if(tg&&st.eOff&&st.eOff.has(tg.ref)&&E.t<st.eOff.get(tg.ref))tg=null;
  if(!tg){st.etg=null;burnNear(T)/* in passing: whatever is in reach */;return null}if(tg.ref!==st.etg){st.eT=E.t;st.eHp=tg.ref.hp;st.etg=tg.ref;st.band=null;if(!st.mode.startsWith('fight'))log(`${why||'fighting'}: ${tg.kind||(tg.big?'a big one':'bugs')} ${td.toFixed(1)} off`)}
  /* twenty seconds on one target without hurting it (out of reach of the flame round a corner, or it keeps away): leave it a while */
  if(tg.ref.hp==null||tg.ref.hp<(st.eHp??1e9)-.01){st.eHp=tg.ref.hp;st.eT=E.t}if(E.t-st.eT>20){(st.eOff||(st.eOff=new Map())).set(tg.ref,E.t+12);st.etg=null;log('not getting anywhere with it: leaving it a while');return null}
  burnNear(T);let vx=0,vy=0;const push=()=>{for(const q of T){if(q===tg)continue;const ex=P.x-q.x,ey=P.y-q.y,e=Math.hypot(ex,ey);if(e<1.3&&e>.01){vx+=ex/e*q.w*.35;vy+=ey/e*q.w*.35}}};
  if(tg.minor){/* close enough to burn: stand and burn it where it hangs, never go after it */st.mode='fight-stand';if(td<.9){vx=(P.x-tg.x)/td;vy=(P.y-tg.y)/td}push();return(vx||vy)?steer(vx,vy):[0,0]}
  if(tg.reach<fr*.8){st.mode='fight-kite';const keep=fr*.7;if(td>fr*.85){const g=goTo(tg.x,tg.y,keep);vx=g[0]*1.5;vy=g[1]*1.5}else if(td<keep*.75){vx=(P.x-tg.x)/td;vy=(P.y-tg.y)/td}push();return steer(vx,vy)}
  if(tg.open){st.mode='fight-press';st.band=null;if(td>1.3){const g=goTo(tg.x,tg.y,1.1);vx=g[0]*1.5;vy=g[1]*1.5}push();return(vx||vy)?steer(vx,vy):[0,0]}
  st.mode='fight-hold';const r=tg.reach;if(td<r-.9)st.band='out';else if(st.band==='out'&&td>r-.4)st.band=null;else if(td>r+.3)st.band='in';else if(st.band==='in'&&td<r-.3)st.band=null;/* just inside its reach, so it winds up now (and is sidestepped) rather than following us about */
  if(st.band==='out'){vx=P.x-tg.x;vy=P.y-tg.y}else if(st.band==='in'){const g=goTo(tg.x,tg.y,r-.4);vx=g[0];vy=g[1]}else aimAt(tg.ax??tg.x,tg.ay??tg.y);push();return(vx||vy)?steer(vx,vy):[0,0]}
// ---- his gear (src/player/gear.js), the same on every map: whatever he owns is put where it does most good for what is in front of him, as a player would from
// the pause page. The staff's core is the one the fight can't be won without (frost, for anything fire does nothing to), lightning for a crowd, and fire again
// once that is over, since only fire lights things (no torches, doors or webs); its sockets take the shapes that suit the fight
const GEAR_HOLD=2.5/* s between two changes, so nothing flickers */;
function gearWant(T){const P=E.P,near=(q,r)=>D(q.x,q.y,P.x,P.y)-(q.body||0)<r,im=st.fImm||(st.fImm=E.ev('e=>{const p=e&&e.kind&&kindP(e.kind);return!!(p&&p.foe&&foeImm(e,"fire"))}'));
  for(const q of T)if(im(q.ref)){st.coldT=E.t;st.coldFor=q.kind||'something fire does nothing to'}const cold=E.t-(st.coldT??-99)<8;
  let crowd=0,small=0,big=0,behind=false;const a=P.aim||0;for(const q of T){if(near(q,4.5)){crowd++;if(q.big||q.w>=3)big++;else small++}if(near(q,3)&&(q.x-P.x)*Math.cos(a)+(q.y-P.y)*Math.sin(a)<-.5)behind=true}
  /* the stones, the most wanted first: reach always helps, the V for a crowd, the twin face when something has got behind him */
  const core=cold?'frost':crowd>=3?'lightning'/* it leaps through a crowd */:'fire',stones=crowd>=4?behind?['twin','antler','spear']:['antler','spear','twin']:behind?['spear','twin','antler']:['spear','antler','twin'];
  /* the ring: waves throw a crowd back, a fire trail for big slow things that follow him, embers for the rest; bark for what no fire hurts */
  const ring=cold?['bark','ember']:crowd>=5?['wave','ember','cinder']:big>=2?['cinder','ember','wave']:['ember','wave','cinder'];
  /* badly hurt, the tank dry and only small things on him: the shield in place of the sword till the fire is back */
  const dry=P.manaDry||P.manaLock>0||P.mana<4,guard=!cold&&!big&&small>0&&P.hp<P.max*.45&&(dry||st.guard&&P.mana<E.ev('MANA.max')*.6);st.guard=guard;
  return{core,stones,ring,hand:guard?['shield','sword']:['sword','shield']}}
function gearTick(T){if(!E.ev('BOTH()'))return;const G=st.gear||(st.gear=E.ev('({G:GEAR,swap:gearSwap,fits:gearFits,it:GEAR_IT})')),W=gearWant(T),g=G.G,own=id=>g.worn.includes(id)||g.core.includes(id)||g.stones.includes(id)||g.bag.includes(id);
  if(E.ev('SHDH()')===0)E.ev(`swHeld=${!!(st.guard&&(E.P.manaDry||E.P.mana<4))}`);else if(st.wasSh)E.ev('swHeld=false');st.wasSh=E.ev('SHDH()')===0;/* behind it while there is no fire */if(st.wasSh&&st.guard){let b=null,bd=5;for(const q of T){const d=D(q.x,q.y,E.P.x,E.P.y);if(d<bd){bd=d;b=q}}if(b)aimAt(b.x,b.y)}
  const urgent=W.core==='frost'&&own('frost')&&g.core[0]!=='frost'||W.hand[0]==='shield'&&!g.worn.includes('shield')&&own('shield');if(!urgent&&E.t-(st.gearT??-9)<GEAR_HOLD||E.P.swordT>0)return;
  const said=[],put=(id,to)=>{const i=g.bag.indexOf(id);if(i>=0&&G.swap('b'+i,to)){said.push(G.it[id].nm);return true}return false};
  if(!g.worn.includes('torch'))put('torch','g1');
  if(own(W.core)&&g.core[0]!==W.core)put(W.core,'c0');
  {const id=W.hand.find(own);if(id&&g.worn[0]!==id&&!g.worn.includes(id))put(id,'g0')}
  {const id=W.ring.find(own);if(id&&g.worn[2]!==id)put(id,'g2')}
  const want=W.stones.filter(own).slice(0,g.sock);for(let i=0;i<g.sock;i++){const s=g.stones[i];if(s&&!want.includes(s)){const id=want.find(w=>!g.stones.includes(w));if(id)put(id,'s'+i)}}
  for(const id of want)if(!g.stones.includes(id)){const i=g.stones.findIndex((s,i)=>!s&&i<g.sock);if(i>=0)put(id,'s'+i)}
  if(said.length){st.gearT=E.t;log(`gear: ${said.join(', ')}${W.core==='frost'?' (for the '+st.coldFor+')':''}`)}}
const frostIn=()=>E.ev('coldOn()'),bladeIn=()=>E.ev('gearOn("sword")');
// ---- a dragon (src/creatures/dragons/). On the ground he stands off its shoulder, out of reach of its jaws, till it sweeps its wings. In the air he gets through what it sends down (its fireballs,
// the spots where some will land). Down again it lies with its wings open to roar at him: the frost on one of them till it is ice, then the sword on the ice till it tears itself loose; the same each
// time till both are broken; then the frost on its face whenever its head is down after a strike, and all he has on it for as long as it lies stunned. All the while the
// next step is the one that meets least of what it is doing (drgRisk), wherever he is on the way to. Lengths come from the dragon's own numbers, so any size of it will do
const DRB={V:4.9/* tiles/s he makes, at a run */,LOOK:[.08,.16,.24,.33,.43,.55,.7,.9]/* s ahead a step is judged at */};
const drgF=()=>st.drgF||(st.drgF=E.ev('({out:dragonOut,head:dragonHead,wings:dragonWings,body:dragonBody,stage:dragonStage,whole:dragonWhole,span:drgSpan,K:drgK,J:()=>foeJets,z:foeJetZ,top:FFL.TOP,face:dragonFace,balls:()=>foeBalls,domes:()=>domes,domeT:ELEM.cold.bomb.dome,el:elOn,btop:FBL.TOP,br:FBL.r,flies:dragonFlies})'));
/* a spot as the dragon has it: x ahead of it, y to its right */
const drgAt=(e,x,y,h=e.h)=>{const c=Math.cos(h),s=Math.sin(h),a=x-e.x,b=y-e.y;return[c*a+s*b,c*b-s*a]},drgPt=(e,x,y,h=e.h)=>[e.x+Math.cos(h)*x-Math.sin(h)*y,e.y+Math.sin(h)*x+Math.cos(h)*y];
const segD=(x,y,a,b,c,d)=>{const u=c-a,v=d-b,k=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));return Math.hypot(x-a-u*k,y-b-v*k)};
/* what the dragon is doing, as (x, y, s ahead) -> how bad it is to be there then */
function drgRisk(e,out){const F=drgF(),Dn=e.D,K=F.K(Dn),L=[],P=E.P,s=e.st,k=e.k,near=(d,r,w)=>d<r?w*(1+(r-d)/r):0,JW=12;
  /* its fire, all of it that is in the air: each bit where it will be */const J=F.J(),n=Math.max(1,Math.ceil(J.length/36));for(let i=0;i<J.length;i+=n){const j=J[i],f=j.foe,v=Math.hypot(j.vx,j.vy);if(D(j.x,j.y,P.x,P.y)>16)continue;L.push((x,y,T)=>{if(T>j.life+.05||f.z-f.sl*(j.d+v*T)>F.top)return 0;return near(D(x,y,j.x+j.vx*T,j.y+j.vy*T),.75+.3*f.wm*Math.min(1,(j.d+v*T)/f.R),JW/Math.sqrt(n))})}
  /* its fireballs: each where it will be, once it is low enough; the spots where one is about to land; and a great one's ring, that opens out from there */{/* what comes from here on is fire: none of it where a dome of cold stands (the frost bomb, fx/core-bombs.js) for long enough */const A=F.domes().map(d=>[d.x,d.y,F.domeT.R-.6,F.domeT.T-d.k]),p0=L.push;if(A.length)L.push=fn=>p0.call(L,(x,y,T)=>A.some(d=>T<d[3]&&D(x,y,d[0],d[1])<d[2])?0:fn(x,y,T))}for(const b of F.balls()){if(b.drop){const t0=b.T-b.k;if(D(b.tx,b.ty,P.x,P.y)<9)L.push((x,y,T)=>T>t0-.25&&T<t0+.12?near(D(x,y,b.tx,b.ty),b.r+.45,10):0);if(b.ring)L.push((x,y,T)=>near(D(x,y,b.tx,b.ty),3,1.2));continue}
    if(D(b.x,b.y,P.x,P.y)<9)L.push((x,y,T)=>b.z-(b.z0-.5)*b.V*T/b.D>F.btop?0:near(D(x,y,b.x+b.vx*T,b.y+b.vy*T),F.br+.38,9))}
  delete L.push;/* its teeth reach into a dome all the same */
  const lock=()=>st.drgL&&st.drgL.e===e?st.drgL:st.drgL={e,x:P.x,y:P.y};
  if(s==='bwind'){if(k<Dn.BWIND-.08||!st.drgL||st.drgL.e!==e)st.drgL={e,x:P.x,y:P.y}}
  if(s==='bwind'||s==='bite'&&!e.hit){const l=lock(),h=F.head(e,0),a=Math.atan2(l.y-e.y,l.x-e.x),t0=s==='bwind'?Math.max(0,Dn.BWIND-k):-k;L.push((x,y,T)=>T>t0+.04&&T<t0+.36?near(segD(x,y,l.x-Math.cos(a)*1.1*K,l.y-Math.sin(a)*1.1*K,l.x+Math.cos(a)*.9*K,l.y+Math.sin(a)*.9*K),Dn.JAW+.25,9):0)}else if(s!=='bite')st.drgL=null;
  if(!out&&(s==='crouch'||s==='spring'&&!e.hit)){const a=s==='spring'?e.la:e.h+Math.max(-1,Math.min(1,drgAng(Math.atan2(P.y-e.y,P.x-e.x)-e.h))),h=F.head(e,12),go=Dn.LV*(s==='spring'?Math.max(0,Dn.LTIME-k):Dn.LTIME)+2.9*K,x0=h[0],y0=h[1],t0=s==='crouch'?Dn.LWIND-k:0;L.push((x,y,T)=>T>t0-.05&&T<t0+.4?near(segD(x,y,x0,y0,x0+Math.cos(a)*go,y0+Math.sin(a)*go),Dn.JAW*1.1+.5,9):0)}
  if(s==='gwind'||s==='gust'&&!e.hit){const t0=s==='gwind'?Dn.GWIND-k:0;L.push((x,y,T)=>{if(T<t0-.12)return 0;const[a,b]=drgAt(e,x,y);return(F.whole(e,b<0?0:1)&&Math.abs(b)<Dn.SPAN+.4&&Math.abs(b)>.6*K&&a>-Dn.WBACK-.4&&a<Dn.WFORE+.35)?9:0})}
  if(s==='pwind'||s==='breath'){/* a line of fire out of its mouth, swung round the front of it from one side to the other */const h=F.out(e,24,0),R=Dn.FIRE_R+6.2*K;L.push((x,y,T)=>{const q=(s==='breath'?k:k-Dn.PWIND)+T,d=D(x,y,h[0],h[1]);if(d>R)return 0;let m=0;for(const o of[-.12,.05,.2]){const u=q-Math.max(0,d-4*K)/Dn.FIRE_V+o;if(u<0||u>Dn.BREATH)continue;const w=e.h+e.sd*(u/Dn.BREATH-.5)*Math.PI;m=Math.max(m,near(segD(x,y,h[0],h[1],h[0]+Math.cos(w)*R,h[1]+Math.sin(w)*R),2.1,7))}return m})}
  if(s==='cwind'||s==='claw'&&!e.hit){const c=F.out(e,36,e.sd*8);L.push((x,y)=>near(D(x,y,c[0],c[1]),Dn.CLAW+.4,8))}
  if(s==='twind'||s==='whip'&&!e.hit)L.push((x,y)=>{const[a,b]=drgAt(e,x,y),d=Math.hypot(a,b);return d<Dn.TAIL_R+.3&&a<d*.35?7:0});
  if(s==='line'||s==='pass'){const v=Dn.PASS,t0=s==='line'?Math.max(0,Dn.LINE-k):0;L.push((x,y,T)=>{const g=v*Math.max(0,T-t0),[a,b]=drgAt({x:e.x+Math.cos(e.h)*g,y:e.y+Math.sin(e.h)*g},x,y,e.h);return a>2&&a<Dn.NOSE+Dn.FIRE_R+4?near(Math.abs(b),3.4,3):0})}
  if((s==='lock'||s==='sink'||s==='slam'||s==='seek'&&e.ov>.1)&&e.tg){const[cx,cy,h]=e.tg,o={x:cx,y:cy,h};L.push((x,y)=>{const[a,b]=drgAt(o,x,y,h);return near(Math.hypot(a,b),Dn.STOMP+1,9)+near(segD(a,b,0,0,8.4*K,0),1.9*K,8)+near(segD(a,b,0,0,-9*K,0),1.7*K,6)+(Math.hypot(a,b)<4.6*K?4:0)})}
  /* free to strike: out of reach of its jaws, its lunge, its claws and its tail unless there is something to be had there */
  if(!e.air&&!DRG_IDLE.test(s)&&!(e.lay>0)){const bait=F.stage(e)==='head'&&/^(walk|rec|sprawl)$/.test(s)?0:.5,lull=s==='sprawl'?Dn.DOWN-k+Dn.REC:s==='rec'?Dn.REC-k:-1;/* s it still lies there spent */L.push((x,y,T)=>{if(T<lull+.1)return 0;const[a,b]=drgAt(e,x,y),d=Math.hypot(a,b),f=Math.abs(Math.atan2(b,a));return(d<Dn.REACH+.9&&f<2.9?1.1:0)+(f<1.3&&d<Dn.FAR+.3?bait:0)+(f>1.7&&d<Dn.TAIL_R+.4?1.4:0)+(d<Dn.CNEAR&&f<1.6?1.2:0)})}
  return L}
/* room for him there, shoulders and all: he is wider than a spot, and leaning on a wall gets him nowhere */
const drgFree=(x,y)=>{const P=E.P,w=.68;if(!walkable(x,y,P.x,P.y))return false;for(const[a,b]of[[-w,0],[w,0],[0,-w],[0,w]])if(E.isSolid(Math.floor(x+a),Math.floor(y+b))&&!E.isSolid(Math.floor(P.x+a),Math.floor(P.y+b)))return false;return true};
const drgAng=a=>Math.atan2(Math.sin(a),Math.cos(a)),DRG_IDLE=/^(ice|stun|spread|taunt|howl|reel|flinch|gust|die|down)$/;
/* the way round its body (it is solid all over) and the walls to a spot: the farthest point of the shortest way that he can walk straight to */
function drgRound(gx,gy){const P=E.P,W=E.W,H=E.H,B=st.drgB||[],key=Math.round(gx)+','+Math.round(gy),c=st.drgWay;if(c&&c.key===key&&E.t-c.t<.12&&D(P.x,P.y,...c.p)>.6)return c.p;
  const M=21,x0=Math.max(1,Math.floor(P.x)-M),y0=Math.max(1,Math.floor(P.y)-M),x1=Math.min(W-2,x0+2*M),y1=Math.min(H-2,y0+2*M),n=x1-x0+1,m=y1-y0+1;if(n<2||m<2)return[gx,gy];
  const blk=new Uint8Array(n*m);for(let j=0;j<m;j++)for(let i=0;i<n;i++)if(E.isSolid(x0+i,y0+j))blk[i+j*n]=1;
  for(const b of B){const r=b[2]+.85;for(let j=Math.max(0,Math.floor(b[1]-r-y0));j<=Math.min(m-1,b[1]+r-y0);j++)for(let i=Math.max(0,Math.floor(b[0]-r-x0));i<=Math.min(n-1,b[0]+r-x0);i++)if(D(x0+i+.5,y0+j+.5,b[0],b[1])<r)blk[i+j*n]=2}
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),g=cl(Math.floor(gx)-x0,0,n-1)+cl(Math.floor(gy)-y0,0,m-1)*n,s=Math.floor(P.x)-x0+(Math.floor(P.y)-y0)*n,f=new Float32Array(n*m).fill(1e9),q=[g];f[g]=0;
  for(let h=0;h<q.length;h++){const k=q[h],i=k%n,j=(k/n)|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const u=i+a,w=j+b;if(u<0||w<0||u>=n||w>=m)continue;const z=u+w*n;if(blk[z]&&z!==s&&!(blk[k]===2&&blk[z]===2)/* a goal inside the body: out of it the short way */)continue;if(a&&b&&(blk[i+a+j*n]===1||blk[i+(j+b)*n]===1))continue;const v=f[k]+(a&&b?1.414:1)+(blk[z]?3:0);if(v<f[z]-.01){f[z]=v;q.push(z)}}}
  let p=[gx,gy];if(f[s]<1e8){const free=(x,y)=>{const d=D(x,y,P.x,P.y),N=Math.ceil(d/.5);for(let i=1;i<=N;i++){const a=Math.floor(P.x+(x-P.x)*i/N)-x0,b=Math.floor(P.y+(y-P.y)*i/N)-y0;if(a<0||b<0||a>=n||b>=m)return false;const z=a+b*n;if(z!==s&&blk[z])return false}return true};
    if(!free(gx,gy)){let k=s,last=null;for(let i=0;i<60&&k!==g;i++){let b=k,bv=f[k];const u=k%n,w=(k/n)|0;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const a=u+x,c=w+y;if(a<0||c<0||a>=n||c>=m)continue;const z=a+c*n;if(f[z]<bv){bv=f[z];b=z}}if(b===k)break;k=b;const x=x0+k%n+.5,y=y0+((k/n)|0)+.5;if(last&&!free(x,y))break;last=[x,y]}if(last)p=last}}
  st.drgWay={key,t:E.t,p};return p}
/* the step (one of sixteen ways, or none) that meets least of it on the way to (gx,gy); w: how much getting there counts */
function drgMove(R,T,gx,gy,w=1,tol=.3){const P=E.P,v=DRB.V*(E.ev('tirePace()')||1),g0=D(P.x,P.y,gx,gy),B=st.drgB||[];if(g0>1.2)[gx,gy]=drgRound(gx,gy);let best=[0,0],bs=1e9;
  const hit=(x,y)=>B.some(b=>{const r=b[2]+.8,d=D(x,y,b[0],b[1]);return d<r&&d<D(P.x,P.y,b[0],b[1])-.05});
  for(let a=-1;a<16;a++){const c=a<0?0:Math.cos(a*Math.PI/8),s=a<0?0:Math.sin(a*Math.PI/8);let L=0;if(a>=0){for(const r of[.4,.8,1.3,2,2.8,3.6]){if(!drgFree(P.x+c*r,P.y+s*r)||hit(P.x+c*r,P.y+s*r))break;L=r}if(!L)continue}
    let sc=0;for(let i=0;i<DRB.LOOK.length;i++){const t=DRB.LOOK[i],l=Math.min(L,v*t),x=P.x+c*l,y=P.y+s*l,f=1.25-t;for(const r of R)sc+=r(x,y,t)*f;for(const q of T)if(q.kind!=='dragon'){const d=D(x,y,q.x,q.y)-(q.body||0);if(d<(q.reach||1)+.3)sc+=q.w*.35*f}}
    const l=Math.min(L,v*.4),d=D(P.x+c*l,P.y+s*l,gx,gy);sc+=(a<0&&g0<tol?0:d*w*1.1)+(L<2&&a>=0?(2-L)*.5:0);if(st.drgV&&a>=0)sc-=(c*st.drgV[0]+s*st.drgV[1])*.25/* no dithering */;if(sc<bs){bs=sc;best=[c,s]}}
  st.drgV=best;st.drgS=bs;return best}
/* the flame, or the blade, at (x,y): the bot aims as a phone player does, true only when he stands still or walks about that way */
function drgFlame(x,y,v){const P=E.P,a=Math.atan2(y-P.y,x-P.x);if((v[0]||v[1])&&Math.abs(drgAng(Math.atan2(v[1],v[0])-a))>.75||P.mana<=0||P.manaDry)return false;P.aim=st.cAim=a;window.BOTAIM=a;E.setBurn(true);return true}
function drgSwing(x,y){const P=E.P;P.aim=st.cAim=Math.atan2(y-P.y,x-P.x);if(P.swordCd<=0)E.ev('swapWeapon()')}
function dragonStep(T){const P=E.P;if(E.ev('!!(PMT.o&&PMT.o.tick)')){if(Math.random()<.1)E.ev('actDo()');return[0,0]}/* it is speaking: heard out */let q=null,bd=1e9;for(const o of T)if(o.kind==='dragon'){const d=D(o.x,o.y,P.x,P.y);if(d<bd){bd=d;q=o}}
  /* kept in mind while it is out of sight a moment */let e=q?q.ref:null;if(e){st.drg=e;st.drgT=E.t}else if(st.drg&&E.t-st.drgT<(st.drg.high?20:6)/* gone up: it will be back */&&st.drg.st!=='die'&&!st.drg.gone)e=st.drg;if(e)st.coldT=E.t;if(!e){st.drg=null;return null}
  const F=drgF(),Dn=e.D,K=F.K(Dn),s=e.st;st.drgB=e.air?[]:F.body(e);const R=drgRisk(e),stage=F.stage(e),fr=E.flameR(),say=m=>{if(st.drgM!==m){st.drgM=m;log('dragon: '+m)}};
  /* nothing in the bag that can hurt it: keep well away, and go on with everything else when it is far off */
  if(!frostIn()||!bladeIn()){if(!e.air&&D(e.x,e.y,P.x,P.y)>Dn.FAR+4)return null;say('no frost core and sword to fight it with: keeping away');st.mode='dragon-away';const a=Math.atan2(P.y-e.y,P.x-e.x),g=BR.goV&&E.t-BR.goT<2?BR.goV:[Math.cos(a),Math.sin(a)];return drgMove(R,T,P.x+g[0]*4+Math.cos(a)*3,P.y+g[1]*4+Math.sin(a)*3,.6)}
  const faceAt=()=>{const w=F.face(e);if(w)return w;const h=F.head(e);return[h[0],h[1]-h[2]/32,.95*K]},[ax,ay]=drgAt(e,P.x,P.y),closest=L=>{let b=null,d0=1e9;for(const c of L||[]){const d=D(c[0],c[1],P.x,P.y)-c[2];if(d<d0){d0=d;b=c}}return b&&[...b,d0]};
  if(s!=='line'&&s!=='pass')st.drgR=0;
  if(e.air){/* only its shadow: off its line, out from under it, and round to its shoulder as it comes down */st.mode='dragon-air';let gx,gy;const h=E.ev('[W/2,H/2]');
    if(s==='lock'||s==='sink'||s==='slam'||s==='seek'&&e.tg&&e.ov>.05){const o={x:e.tg[0],y:e.tg[1],h:e.tg[2]},b=drgAt(o,P.x,P.y)[1];[gx,gy]=drgPt(o,2.2*K,(b<0?-1:1)*Dn.SPAN*.84)}
    else if(s==='line'||s==='pass'){/* it comes straight down over where he is as it goes: off to one side, square to its line, and stay there */if(!st.drgR){st.drgR=1;const a=e.ln+Math.PI/2,room=g=>{let r=0;while(r<7&&walkable(P.x+Math.cos(a)*g*(r+.5),P.y+Math.sin(a)*g*(r+.5),P.x,P.y))r+=.5;return r};const p=room(1),m=room(-1),g=p>m?1:-1;st.drgSd=[Math.cos(a)*g,Math.sin(a)*g]}
      const g=s==='line'?1:-1;if(s==='line')return st.drgSd;gx=P.x+st.drgSd[0]*g*6;gy=P.y+st.drgSd[1]*g*6}
    else if(/^(gather|load|fanV|burstV)$/.test(s)){/* it hangs before him: far enough back to see them coming, near the middle from side to side *//* fireballs thick about him: a frost bomb, and stay under its dome */{const dm=F.domes().find(d=>F.domeT.T-d.k>.35&&D(d.x,d.y,P.x,P.y)<4.5);if(dm){say('under the dome of cold');return drgMove(R,T,dm.x,dm.y,1.4,.5)}
        let n=0;for(const b of F.balls()){if(b.drop){if(D(b.tx,b.ty,P.x,P.y)<2)n+=3;continue}const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy),v=Math.hypot(b.vx,b.vy)||1,c=(dx*b.vx+dy*b.vy)/v;if(d<6&&c>0&&Math.abs(dx*b.vy-dy*b.vx)/v<1.4)n++}if(n>=5&&F.el()==='cold'&&bombOk()&&E.t-(st.bombT||-9)>3){E.dropBomb();st.bombT=E.t;log('fireballs closing in: a dome of cold')}}gx=P.x+(h[0]-P.x)*.3;gy=P.y+(Math.abs(P.y-e.y)<Dn.HOVER-1?1:0)*2}
    else[gx,gy]=h;return drgMove(R,T,gx,gy,.8,1.5)}
  if(s==='die'){st.mode='dragon-done';say('down');return[0,0]}
  if(s==='stun'){say('stunned: everything on it');st.mode='dragon-stun';const h=faceAt(),d=D(h[0],h[1],P.x,P.y);if(D(e.x,e.y,P.x,P.y)<99&&d<E.ev('BOMB_R')+1.6&&!F.el()/* another core's bomb is worth more elsewhere */&&bombOk()&&E.ev('inArea')(e.x,e.y,Math.floor(P.x),Math.floor(P.y))){E.dropBomb();st.bombT=E.t}
    if(d<E.ev('swordR()')+h[2]+.6)drgSwing(h[0],h[1]);if(d<E.ev('swordR()')+h[2]-.3)return[0,0];if(d<fr-.3&&P.mana>1&&!P.manaDry)drgFlame(h[0],h[1],drgGo(h));return drgMove(R,T,h[0],h[1],1)}
  if(e.ice!=null&&e.lay>0){/* frozen: the sword on the wing that is, till it shakes free */say('a wing is ice: breaking it');st.mode='dragon-break';
    const c=closest(F.wings(e).filter(w=>w[3]===e.ice));if(c){const d=D(c[0],c[1],P.x,P.y)-c[2];if(d<E.ev('swordR()')+.6)drgSwing(c[0],c[1])/* swung as he gets there, so the first blow lands at once */;if(d<E.ev('swordR()')-.3&&drgStill(R))return d>.95?drgGo(c):[0,0];return drgMove(R,T,c[0],c[1],1)}}
  const face=faceAt(),low=F.head(e)[2]<Dn.LOW;
  if(stage==='wings'){/* which wing: the one with more frost on it, else the one he is nearer */
    const ok=w=>F.whole(e,w);let w=st.drgW;if(w==null||!ok(w)||!DRG_IDLE.test(s)&&!(e.lay>0)&&Math.abs(ay)>4&&ok(ay<0?0:1)&&e.ch[w]<4)w=ay<0?0:1;if(!ok(w))w=1-w;st.drgW=w;const sg=w?1:-1;
    if(s==='gust'||e.lay>0){say('its wing lies open: frost on it');st.mode='dragon-freeze';const c=closest((F.wings(e)||[]).filter(z=>z[3]===w));
      if(c){const d=c[c.length-1];/* a frost bomb beside it is worth three hits of frost at once; one is kept back for the air */if(d<F.domeT.R-.2&&F.el()==='cold'&&e.ice==null&&e.ch[w]<2&&E.charges>1&&(s==='gust'||e.lay>.5)&&bombOk()&&E.t-(st.bombT||-9)>3){E.dropBomb();st.bombT=E.t;log('a frost bomb beside its wing')}if(d<fr+.1){let v=[0,0];if(d>fr*.75)v=drgGo(c);if((s==='gust'||e.lay>.12)&&drgStill(R)){if(drgFlame(c[0],c[1],v))return v}}else return drgMove(R,T,c[0],c[1],1)}}
    st.mode='dragon-bait';say('off its shoulder, waiting for the wings');
    if(s==='pwind'||s==='breath'){/* behind the line its fire ends at, or clear beyond it */const o=Math.abs(ay)>4||ax<6?drgPt(e,-2.4,(ay<0?-1:1)*Math.max(Math.abs(ay),Dn.TAIL_R+.8)):drgFar(e,Dn.FAR+3);return drgMove(R,T,o[0],o[1],1.2)}
    const out=s==='gwind',[gx,gy]=drgPt(e,out?Dn.WFORE+1.05:Dn.WFORE*.45,sg*(out?Math.min(Dn.SPAN*.8,Math.max(Dn.REACH+.6,Math.abs(ay))):Dn.SPAN*.86));return drgMove(R,T,gx,gy,out?1.4:1)}
  /* its wings are gone: its face, whenever that is down */
  st.mode='dragon-face';say('its wings are gone: frost on its face');const d=D(face[0],face[1],P.x,P.y),open=low&&DRG_FACE.test(s)&&e.ice==null;
  if(open&&d<fr+1.1*K+(s==='sprawl'?3:0)){/* from straight out past its nose, where its jaws won't reach once it is up again; and gone from any nearer in time */
    const dc=D(e.x,e.y,P.x,P.y),tl=(s==='rec'?Dn.REC-e.k:(s==='bite'&&e.n>1?Dn.SNAP:Dn.DOWN)-e.k+Dn.REC)-.12;
    if((Dn.REACH+.5-dc)/DRB.V<tl){if(d<fr+.72*K){const v=drgStill(R)?[0,0]:drgMove(R,T,face[0],face[1],.3);drgFlame(face[0],face[1],v);return v}
      const o=[P.x-face[0],P.y-face[1]],u=[face[0]-e.x,face[1]-e.y],lo=Math.hypot(...o)||1,lu=Math.hypot(...u)||1,m=[o[0]/lo+u[0]/lu,o[1]/lo+u[1]/lu],lm=Math.hypot(...m)||1,v=drgMove(R,T,face[0]+m[0]/lm*(fr-.3*K),face[1]+m[1]/lm*(fr-.3*K),1.4);if(d<fr*K)drgFlame(face[0],face[1],v);return v}}
  /* its tail drawn back: out from under it by the nearest way, off beyond its end or round to its front, before it comes */
  if(s==='twind'){const o=drgDuck(e,Math.max(.1,Dn.TWIND-e.k+.05));if(o)return o}
  /* caught inside its reach: straight out by the shortest open way, not round it */
  if(D(e.x,e.y,P.x,P.y)<Dn.REACH+.8&&s!=='crouch'&&s!=='spring'){const o=drgOut(e,Dn.REACH+3);return drgMove(R,T,o[0],o[1],4)}
  /* it can only be had after it has sprung at him and missed: just inside the lunge's range, back out of it as it crouches, and in on its head where it ends up */
  if(s==='crouch'||s==='spring'){/* straight out: its head comes down just short of him. With a wall there, off to the side of its line */
    const a0=Math.atan2(P.y-e.y,P.x-e.x),f=drgAng(a0-e.h),a=a0+(Math.abs(f)>.62?Math.sign(f)*(Math.abs(f)>.85?.85:1.2):0)/* it can't aim further round than about there, so off that way too */,o=[P.x+Math.cos(a)*4,P.y+Math.sin(a)*4];let l=0;while(l<3.2&&drgFree(P.x+Math.cos(a)*(l+.4),P.y+Math.sin(a)*(l+.4)))l+=.4;
    return drgMove(l>=2.4&&D(e.x,e.y,P.x,P.y)>10.4?drgRisk(e,1):R,T,o[0],o[1],2.4)}
  if(s==='pwind'||s==='breath'){const o=drgFar(e,Dn.FAR+5);return drgMove(R,T,o[0],o[1],1.4)}
  const o=drgFar(e,0);return drgMove(R,T,o[0],o[1],1.8)}
const drgHem=(x,y)=>{let n=0;for(let i=0;i<8;i++)for(const q of[2.5,5])if(E.isSolid(Math.floor(x+Math.cos(i*Math.PI/4)*q),Math.floor(y+Math.sin(i*Math.PI/4)*q)))n++;return n}/* how hemmed in by walls a spot is */;
/* the way out of its tail's swing in the T s there are, as a direction, or the one that gets him nearest to out; null where he is clear of it */
function drgDuck(e,T){const P=E.P,R=e.D.TAIL_R+.4,deep=(x,y)=>{const[a,b]=drgAt(e,x,y),d=Math.hypot(a,b);return Math.min(R-d,.4*d-a)};if(deep(P.x,P.y)<=0)return null;
  const B=st.drgB||[],v=DRB.V*(E.ev('tirePace()')||1);let b=null,bs=1e9;for(let i=0;i<24;i++){const c=Math.cos(i*Math.PI/12),s=Math.sin(i*Math.PI/12);let l=0,g=deep(P.x,P.y);while(l<v*T&&g>0){const x=P.x+c*(l+.3),y=P.y+s*(l+.3);if(!drgFree(x,y)||B.some(q=>{const d=D(x,y,q[0],q[1]);return d<q[2]+.8&&d<D(P.x,P.y,q[0],q[1])-.05}))break;l+=.3;g=deep(x,y)}const sc=g>0?20+g:l;if(sc<bs){bs=sc;b=[c,s]}}
  return b}
/* the nearest spot r tiles off from it that is clear of the corners, kept to till he is out: in a corner, changing his mind is what gets him bitten */
function drgOut(e,r){const P=E.P,k=st.drgEx;if(k&&E.t-k.t<2.2&&D(k.x,k.y,P.x,P.y)>1&&D(k.x,k.y,e.x,e.y)>r-2)return[k.x,k.y];
  const a0=Math.atan2(P.y-e.y,P.x-e.x),f0=Math.abs(drgAng(a0-e.h));let b=[P.x,P.y],bs=1e9;for(let i=-14;i<=14;i++){const a=a0+i*Math.PI/14,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;if(E.isSolid(Math.floor(x),Math.floor(y)))continue;const sc=D(x,y,P.x,P.y)+Math.abs(i)*.35+drgHem(x,y)*1.5+(f0<1.75&&Math.abs(drgAng(a-e.h))>1.75?14:0)/* not back along its side to its tail when there is a way out before it */;if(sc<bs){bs=sc;b=[x,y]}}
  st.drgEx={x:b[0],y:b[1],t:E.t};return b}
/* a spot r tiles off in front of it, with room behind to run back to. It springs only at what is before it, so where a wall leaves no such room (and it is on the ground
   for good, so it can turn) he stands off behind its shoulder till it has turned round to him */
function drgFar(e,r0){const P=E.P,Dn=e.D,L=[],/* the spot to be sprung at from: he can just run clear of it (its spring, its neck and its jaws, less what he runs meanwhile), and be at its head as it lies there */
  spot=g=>Dn.LV*Dn.LTIME+6.2*drgF().K(Dn)*(1-.14*Math.min(1,g))+2.9-DRB.V*(Dn.LWIND+Dn.LTIME-.1);let r=r0||spot(1);let b=null,bs=1e9,front=0;for(let i=0;i<72;i++){const f=drgAng(i/72*Math.PI*2),a=e.h+f,c=Math.cos(a),s=Math.sin(a);let l=0;while(l<r+6&&!E.isSolid(Math.floor(e.x+c*(l+1)),Math.floor(e.y+s*(l+1))))l+=1;L.push([f,a,c,s,l]);if(Math.abs(f)<.95)front=Math.max(front,l)}
  const hem=drgHem,shut=drgF().stage(e)==='head'&&front<r+3;if(shut)r=Math.max(r,e.D.TAIL_R+3);for(const[f,a,c,s,l]of L){const u=Math.min(r0||shut?r:Math.min(Dn.FAR-.3,spot(Math.abs(f))+1.3*Math.abs(c)-1.1/* its neck lies longer across the view than up and down it (dragonOut) */),l-1.2),x=e.x+c*u,y=e.y+s*u,g=Math.abs(f);let sc=(shut?(g<1.75?9:0)+Math.abs(g-2.2)*2:r0?(g>.5?(g-.5)*5:0):Math.abs(g-1.05)*9+Math.abs(c)*.6+(g>1.12?7:0)/* it springs only at what is before it, and turns no further than this to do it */)+(r-u)*4+Math.max(0,r+4-l)*1.6+hem(x,y)*1.3+D(x,y,P.x,P.y)*.45;if(st.drgFa!=null)sc+=Math.abs(drgAng(a-st.drgFa))*1.2;if(sc<bs){bs=sc;b=[x,y,a]}}st.drgFa=b[2];return b}
const DRG_FACE=/^(bite|sprawl|rec|down)$/,drgGo=c=>{const P=E.P,d=D(c[0],c[1],P.x,P.y)||1;return[(c[0]-P.x)/d,(c[1]-P.y)/d]};
const drgStill=R=>{const P=E.P;return!R.some(r=>[.1,.25,.4].some(t=>r(P.x,P.y,t)>2))};
/* only staying alive (BOTOPT.survive, the monster arena): it looks for nothing and goes nowhere. Hemmed in, or hurt with something near, it gets clear first,
   by the way that leaves the most room round it; else it fights what comes at it, at its own distance; with nothing near it waits in the middle */
const home=()=>st.home||(st.home=[E.P.x,E.P.y]);
function survive(T){const P=E.P,h=home();T=T.map(q=>q.minor?{...q,minor:0}:q);let near=0,nd=1e9;for(const q of T){const d=D(q.x,q.y,P.x,P.y)-(q.body||0);if(d<nd)nd=d;if(d<2.4&&!q.open)near+=q.w}
  if(near>=6||P.hp<P.max*.4&&near>0)st.clr=E.t+1.2;if(nd>5)st.clr=0;
  if(st.clr>E.t){if(st.mode!=='get-clear')log(`getting clear (hp ${P.hp.toFixed(1)}, weight ${near.toFixed(0)} close)`);st.mode='get-clear';let best=null,bs=1e9;
    for(let a=0;a<16;a++){const c=Math.cos(a*Math.PI/8),s=Math.sin(a*Math.PI/8);let v=0,L=0;for(const r of[.5,1,1.5,2.2,3]){if(!walkable(P.x+c*r,P.y+s*r,P.x,P.y))break;L=r}if(L<.5)continue;v+=(3-L)*1.5+D(P.x+c*L,P.y+s*L,h[0],h[1])*.12/* not into a corner */;
      for(const q of T)for(const r of[L*.4,L]){const d=Math.max(.3,D(P.x+c*r,P.y+s*r,q.x,q.y)-(q.body||0));v+=q.w*(d<(q.reach||1)+.4?3:1)/(d*d)}if(st.clrV)v-=(c*st.clrV[0]+s*st.clrV[1])*.4/* no dithering */;if(v<bs){bs=v;best=[c,s]}}
    if(best){burnNear(T);st.clrV=best;return best}}
  st.clrV=null;const v=engage(T,12);if(v)return v;st.mode='wait';return D(P.x,P.y,h[0],h[1])>2.5?goTo(h[0],h[1],1):[0,0]}
function coverReach(cv){for(let b=-1;b<=cv.h;b++)for(let a=-1;a<=cv.w;a++){if(a>=0&&b>=0&&a<cv.w&&b<cv.h)continue;const x=cv.x+a,y=cv.y+b;if(!E.isSolid(x,y)&&st.pf&&st.pf[x+y*E.W]<1e8)return true}reach(cv.x,cv.y);return false}
function bombCover(cv){const P=E.P;st.mode='search';let tx=null,td=1e9;
  for(let b=-1;b<=cv.h;b++)for(let a=-1;a<=cv.w;a++){if(a>=0&&b>=0&&a<cv.w&&b<cv.h)continue;const x=cv.x+a,y=cv.y+b;if(E.isSolid(x,y)||!(st.pf&&st.pf[x+y*E.W]<1e8))continue;const d=D(x+.5,y+.5,P.x,P.y);if(d<td){td=d;tx=[x+.5,y+.5]}}
  if(!tx)return[0,0];if(td<.75){if(E.setBurn&&P.mana>20){const cx=cv.x+cv.w/2,cy=cv.y+cv.h/2;P.aim=Math.atan2(cy-P.y,cx-P.x);E.setBurn(true);st.commit={cv,until:E.t+7};if(!cv.burnLog){cv.burnLog=1;log(`burning a ${cv.f===12?'bed':cv.f===13?'table':'rug'}${cv.nest?' - crack!':''}`)}if(cv.tiles.some(k=>E.fburn[k]>0)){st.watch={cv,until:E.t+6};st.commit=null;cv.tried=E.t}return[0,0]}if(bombOk()&&!E.bombs.length){E.dropBomb();st.bombT=E.t;cv.tried=E.t;st.watch={cv,until:E.t+6};log(`bombed a ${cv.f===12?'bed':cv.f===13?'table':'rug'}${cv.nest?' - crack!':''}`)}return[0,0]}
  return goTo(tx[0],tx[1],.3)}
// the great hall's boss: ready once every other nest is burned and the hall is found
function bossReady(){if(E.BF.n&&E.BF.n.state==='dead')return false;if(E.nests.some(n=>!n.bossOnly&&n.state!=='dead'))return false;return hallFound()}
// ---- main decision ----
// ---- courtyard tour: walk to each prop (trees, statues, rocks, bushes, columns), look at it a moment, move on ----
// where to stand to look at a thing: a known tile a step off it (mostly in front), that can be walked to; null if none yet
// ---- the bog: stuck in the mud, wiggle free; then find Worb's hut (only once it has been seen; till then look round, keeping to the boards)
// and walk up to it for the wading boots. Gaps in the boardwalk are crossed through the mud without stopping. With the boots: the wander
/* the bog's goal: Worb's hut, once seen */
/* ---- footing, wherever the ground has mud and pools too deep to stand in (the bog): held fast, wiggle free; in a pool, wade out the
   shortest way; sinking in the mud, out to the nearest firm footing it knows. Part of staying alive, so it comes before any goal */
function footStep(){const G=window.__CY&&window.__CY.gard&&window.__CY.gard();if(!(G&&G.crag&&E.ev('typeof bogSoft')==='function'))return null;const P=E.P;
  if(P.stk||(P.sink||0)>.55){/* stuck: wiggle (about five a second, as a player can) until it lets go */if(st.mode!=='bog-wiggle')log(`stuck in the mud (${(P.sink*100).toFixed(0)}% under): wiggling`);st.mode='bog-wiggle';st.wg=(st.wg||0)+1;st.noWant=1/* held fast on purpose: no stuck nudge */;return[Math.floor(st.wg/6)%2?1:-1,0]}
  /* in a pool (knocked, dodged or jumped in): wade out to the shore the shortest way, round the raised planks (no climbing back up onto them).
     Searched on a half-tile grid with the game's own footing test, since a plank crossing a tile leaves water beside it */
  {const W=E.W,M=bogW(),px=Math.floor(P.x),py=Math.floor(P.y),k0=px+py*W;if(M&&E.ev('gard.wet[Math.floor(P.x)+Math.floor(P.y)*W]&&!bogOnBoard(P.x,P.y)')/* in the water, as the game counts it (beside the planks too) */){
    if(!st.wade||E.t-st.wade.t>.5||D(st.wade.x0,st.wade.y0,P.x,P.y)>1){const w=E.ev(`(()=>{const x0=${P.x},y0=${P.y},S=.5,R=24,id=(i,j)=>(i+R)*(2*R+1)+(j+R),pr=new Map([[id(0,0),-1]]),Q=[[0,0]];let end=null;
        const dry=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*W;return!solid[k]&&!bogOverW(x,y)&&!(gard.wet&&gard.wet[k])};
        for(let q=0;q<Q.length&&!end;q++){const[i,j]=Q[q];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(Math.abs(ni)>R||Math.abs(nj)>R||pr.has(id(ni,nj)))continue;const x=x0+ni*S,y=y0+nj*S;if(isSolid(Math.floor(x),Math.floor(y))||bogOnBoard(x,y))continue;pr.set(id(ni,nj),id(i,j));if(dry(x,y)){end=[ni,nj];break}Q.push([ni,nj])}}
        if(!end)return null;const path=[];let c=id(end[0],end[1]);while(c!==id(0,0)&&c>=0){const i=Math.floor(c/(2*R+1))-R,j=c%(2*R+1)-R;path.push([x0+i*S,y0+j*S]);c=pr.get(c)}path.reverse();return path.slice(0,4).concat([path[path.length-1]])})()`);
      st.wade={t:E.t,x0:P.x,y0:P.y,w}}
    const w=st.wade.w;if(!(w&&w.length)&&!st.wadeNo){st.wadeNo=1;log(`in the water at (${P.x.toFixed(1)},${P.y.toFixed(1)}): no way out found`)}if(w&&w.length){st.wadeNo=0;let g=w[Math.min(2,w.length-1)];if(D(w[w.length-1][0],w[w.length-1][1],P.x,P.y)<1.5)g=w[w.length-1];
      if(st.mode!=='bog-dry')log(`in the water (after ${st.mode}): wading out to the shore`);st.mode='bog-dry';const dx=g[0]-P.x,dy=g[1]-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}}}
  if(E.ev('BOOTS'))return null;/* with the boots the mud's no danger */
  /* in the mud and off a crossing's line: make for the nearest boards or firm peat it knows */
  const MF=mudFn(),k0=Math.floor(P.x)+Math.floor(P.y+.2)*E.W;if(MF&&MF(k0)&&((P.sink||0)>.25||st.mode==='bog-out'&&(P.sink||0)>.02)){reach(P.x,P.y);const W=E.W,px=Math.floor(P.x),py=Math.floor(P.y);let b=null,bd=1e9;for(let y=py-8;y<=py+8;y++)for(let x=px-8;x<=px+8;x++){const k=x+y*W;if(x<0||y<0||x>=W||y>=E.H||!st.seen[k]||E.isSolid(x,y)||MF(k)||G.wet&&G.wet[k])continue;if(st.pf[k]>=1e8)continue;const d=st.pf[k]+(st.field&&st.field[k]<st.field[k0]?0:BOG_MUD*1.5)/* on across a break in the walk rather than back */;if(d<bd){bd=d;b=[x+.5,y+.5]}}/* the nearest by the way there (round a pool, not across it) */
    if(b){if(st.mode!=='bog-out')log(`sinking (${(P.sink*100).toFixed(0)}%): out to firm footing ${bd.toFixed(1)} off`);st.mode='bog-out';return goTo(b[0],b[1],.3)}}
  return null}
/* thorn bushes it has seen: from firm ground a flame's length off, burn one; fire runs on through the rest of the thicket */
function bushSpot(bu){const fr=E.flameR(),W=E.W,G=window.__CY.gard(),MF=mudFn();let sp=null,sd=1e9;for(let y=Math.floor(bu.y-bu.r-fr);y<=bu.y+bu.r+fr;y++)for(let x=Math.floor(bu.x-bu.r-fr);x<=bu.x+bu.r+fr;x++){if(x<0||y<0||x>=W||y>=E.H)continue;const k=x+y*W,cx=x+.5,cy=y+.5,d=D(cx,cy,bu.x,bu.y);
    if(d<bu.r+.6||d>bu.r+fr*.8||E.isSolid(x,y)||G.wet&&G.wet[k]&&!(G.path&&G.path[k])||MF&&MF(k)||!st.seen[k]||!reach(cx,cy)||!flameClear(cx,cy,bu.x,bu.y))continue;const c=pd(cx,cy);if(c<sd){sd=c;sp=[cx,cy]}}return sp}
function bushDo(g){const P=E.P,bu=g.key,fr=E.flameR(),W=E.W,MF=mudFn();if(bu.b||bu.gone){g.done=1;log('thorn bushes alight');return null}if(E.t-g.t0>30){bu.botOff=E.t+60;g.done=1;log('can\'t get at the thorn bushes: leaving them');return null}
  if(P.weapon==='sword'&&!(P.swordT>0))E.ev('swapWeapon()');st.mode='bush-burn';const bd=D(bu.x,bu.y,P.x,P.y)-bu.r;
  if(bd<fr*.75&&flameClear(P.x,P.y,bu.x,bu.y)){aimAt(bu.x,bu.y);if(P.mana>1)E.setBurn(true);/* too close and the stream starts inside it: a step back */if(bd<1.1){const ax=P.x-bu.x,ay=P.y-bu.y,l=Math.hypot(ax,ay)||1;if(walkable(P.x+ax/l*.6,P.y+ay/l*.6,P.x,P.y)&&!(MF&&MF(Math.floor(P.x+ax/l*.6)+Math.floor(P.y+ay/l*.6+.2)*W)))return[ax/l*.6,ay/l*.6]}return[0,0]}
  return goTo(g.x,g.y,.3)}

// ---- what it hears, as a player would: the music (the dread drone swelling, the drums coming up) and the sounds that play, with how loud.
// Nothing of where: a swell in the music means something is near, so it stops and looks round where it heard it; a rumble under the
// water with nothing in sight means the head is coming, so it braces on open ground with the flame in hand.
function ears(dt){const P=E.P;if(!st.earOn){st.earOn=1;st.heard=[];window.BOTEAR=(n,v)=>{if(st.heard.length<200)st.heard.push({n,v,t:E.t})}}
  {/* the great dragonfly's wing buzz: louder the nearer it is; rising and already loud means it is closing in to drop */const bz=+E.ev('typeof dfbBuzz==="function"?dfbBuzz.v||0:0');st.bzS=(st.bzS??bz)+(bz-(st.bzS??bz))*Math.min(1,dt*3);
   const up=bz>.22&&bz-st.bzS>.015;if(up&&!st.buzzUp)log(`its buzz grows louder (${(bz*100).toFixed(0)}%): it is coming`);st.buzzUp=up;st.buzz=bz}
  const c=E.ev('typeof musCue==="function"?musCue(state==="play"):null');if(!c)return;const pr=Math.max(0,Math.min(1,1-(c.near-6)/22));
  st.dread=(st.dread||0)+(pr-(st.dread||0))*Math.min(1,dt*.35);st.dLo=Math.min((st.dLo??0)+dt*.01,st.dread);
  const busy=threats().some(q=>D(q.x,q.y,P.x,P.y)<9);
  if(st.dread>.3&&st.dread-st.dLo>.18&&!busy&&!(st.cue&&E.t<st.cue.until)){st.cue={x:P.x,y:P.y,until:E.t+20,pts:[],n:0};st.dLo=st.dread;log(`the music darkens (${(st.dread*100).toFixed(0)}%): looking round here`)}
  for(const h of st.heard.splice(0)){if(h.n==='rumble'||h.n==='roar'&&h.v<1){if(!busy){if(!(st.hunt&&E.t-st.hunt.t<6))log(`a ${h.n} under the water (${h.v<.4?'far':h.v<.7?'nearer':'close'}): bracing`);st.hunt={t:E.t,v:h.v}}}}}
function cueStep(T){const P=E.P;if(T.some(q=>D(q.x,q.y,P.x,P.y)<9))return null;
  /* something coming that it can't see: open ground, flame in hand, turning to look; it stops to wait once the sound is close */
  if(st.hunt&&E.t-st.hunt.t<7){if(P.weapon==='sword'&&!(P.swordT>0))E.ev('swapWeapon()');st.mode='brace';P.aim=(P.aim||0)+.06;window.BOTAIM=P.aim;st.cAim=P.aim;
    const g=wallGap(P.x,P.y);if(g<1.4){let b=null,bg=g;for(let a=0;a<6.283;a+=.785)for(const r of[1,2]){const x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(!walkable(x,y,P.x,P.y)||!reach(x,y))continue;const q=wallGap(x,y);if(q>bg+.3){bg=q;b=[x,y]}}if(b)return goTo(b[0],b[1],.3)}
    if(st.hunt.v>.5)return[0,0];return null}
  /* the music swelled: a few spots round where it was heard, looking each way at each */
  const C=st.cue;if(!C||E.t>C.until)return null;
  if(!C.at||D(C.at[0],C.at[1],P.x,P.y)<.6&&(C.dw=(C.dw||0)+1/60)>1.2){C.dw=0;C.at=null;for(let i=0;i<20&&!C.at;i++){const a=Math.random()*6.283,r=3+Math.random()*5,x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r;if(!E.isSolid(Math.floor(x),Math.floor(y))&&st.seen[Math.floor(x)+Math.floor(y)*E.W]&&reach(x,y)&&!C.pts.some(p=>D(p[0],p[1],x,y)<2.5)){C.at=[x,y];C.pts.push(C.at)}}if(!C.at){C.until=0;return null}}
  st.mode='cue-look';if(D(C.at[0],C.at[1],P.x,P.y)<.6){P.aim=(P.aim||0)+.08;window.BOTAIM=P.aim;st.cAim=P.aim;return[0,0]}return goTo(C.at[0],C.at[1],.5)}
// the monastery's goal: the great head, once seen (asleep, it wakes when you walk up); out of sight, where it was last seen
/* the abbey's bell (the monastery): once it has seen the dead packed in the choir and the bell rope, it rings the bell to draw them off */
function bellStep(){const P=E.P,b=E.ev('L1.bell');if(!b||b.rung)return null;const sk=Math.floor(b.x)+Math.floor(b.y)*E.W;if(!st.seen[sk])return null;
  if(!E.ev('!!(L1.secret&&L1.secret.st==="shut")')&&!(E.ev('typeof ghouls!=="undefined"?ghouls:[]')||[]).some(g=>g.horde&&g.st==='pray'&&st.seen[Math.floor(g.x)+Math.floor(g.y)*E.W]))return null;/* the wall north of the choir only lifts to the bell */
  const sx=b.x,sy=b.y+.6;if(!reach(sx,sy))return null;if(st.mode!=='crypt-bell')log('the dead block the choir: ringing the bell');st.mode='crypt-bell';
  if(D(sx,sy,P.x,P.y)>.6)return goTo(sx,sy,.3);E.ev('actDo()');return[0,0]}
/* the bell rung, the wall north of the choir lifting or up: make for it and up the long hall to the maze (planned over what it has seen, so it
   aims for the furthest seen tile up the hall, and the hall comes into sight as it goes) */
function wallStep(){const P=E.P,sc=E.ev('L1.secret&&{st:L1.secret.st,ks:L1.secret.ks}'),b=E.ev('L1.bell');if(!sc||!b||!b.rung||sc.st==='shut'||!sc.ks.length)return null;
  const r=brHold();if(!r)return null;const[x,y,w,h]=r,W=E.W;if(st.holdY)return null;/* up past it: the goals there are its own */
  const k0=sc.ks[sc.ks.length>>1],wx=k0%W+.5,wy=((k0/W)|0)+.5;let tg=[wx,wy+1.2];
  if(sc.st==='open'){tg=[wx,wy];for(let yy=y-3;yy<y+h;yy++){let hit=null;for(let a=0;a<w&&!hit;a++){const tx=x+((w>>1)+(a&1?-(a+1>>1):a>>1));if(tx<x||tx>=x+w)continue;if(st.seen[tx+yy*W]&&!E.isSolid(tx,yy)&&reach(tx+.5,yy+.5))hit=[tx+.5,yy+.5]}if(hit){tg=hit;break}}}
  if(!reach(tg[0],tg[1]))return null;if(st.mode!=='crypt-wall')log(sc.st==='open'?'the wall is up: on to the maze':'the wall is lifting: making for it');st.mode='crypt-wall';
  if(sc.st!=='open'&&D(tg[0],tg[1],P.x,P.y)<.8)return[0,0];return goTo(tg[0],tg[1],.4)}
function headStep(){
  const P=E.P;{const e=(E.ev('typeof skulls!=="undefined"?skulls:[]')||[]).find(e=>!e.studio&&e.st!=='dead');if(e&&!O.noHead&&st.headAt&&!(P.mana<25&&!e.seen)/* asleep and the tank nearly dry: find mana first */){const sn=st.ko.has(e)&&vis(e.x,e.y)&&!(e.st==='under'||(e.sk||0)>.5),[hx,hy]=sn?[e.x,e.y]:st.headAt;
      if(!sn&&(D(hx,hy,P.x,P.y)<1.5||!reach(hx,hy))){st.headAt=null;log('the head is gone from where it was: looking for it')}else if(reach(hx,hy)){if(st.mode!=='crypt-head')log(e.seen?'after the head':'going to wake the head');st.mode='crypt-head';return goTo(hx,hy,sn?(e.seen?4.5:3.5):1)}}}return null}

/* doors it has seen (the door template, WDOORS, any map): one that isn't locked it walks up to and opens with Action; a locked one (it rattles,
   or the padlock shows) it stands back from and burns down. A door it can't get through in 25 s once there it leaves for two minutes */
function doorStep(want){const P=E.P,FTD=E.ev('FT.DOOR'),burnAt=d=>d.burn||[d.x+d.w/2,d.sw<0?d.y+3.2:d.y-2.2],spot=d=>d.locked||d.ks.some(k=>E.fburn[k]>0)?burnAt(d):d.out;
  const dr=(E.ev('typeof WDOORS!=="undefined"?WDOORS:[]')||[]).filter(d=>(!want||d===want)&&d.st==='shut'&&d.ks.some(k=>E.furn[k]===FTD)&&d.ks.some(k=>st.seen[k])&&!(d.botOff>E.t)&&(d.locked?P.mana>4:1)&&reach(...spot(d))).sort((a,b)=>pd(...spot(a))-pd(...spot(b)))[0];
  if(!dr)return null;const[sx,sy]=spot(dr),burn=spot(dr)!==dr.out;
  if(st.door!==dr){st.door=dr;st.doorT=E.t;log(burn?'a locked door: burning it down':'a door: opening it')}if(D(sx,sy,P.x,P.y)>4)st.doorT=E.t;/* the 25 s start once it's at the door, not on the long walk there */if(E.t-st.doorT>25){dr.botOff=E.t+120;st.door=null;log('can\'t get through that door: leaving it');return null}st.mode=burn?'door-burn':'door-open';
  if(!burn){if(D(sx,sy,P.x,P.y)>.45&&!(st.doorIn>E.t))return goTo(sx,sy,.3);if(E.ev('actDo()')){st.doorIn=0;return[0,0]}/* no Action arrow over it from here: a step or two up to it, as a player would */if(!st.doorIn)st.doorIn=E.t+2;if(E.t<st.doorIn){const cx=dr.x+dr.w/2,cy=dr.y+.5,l=D(cx,cy,P.x,P.y)||1;return[(cx-P.x)/l,(cy-P.y)/l]}st.doorIn=0;dr.botOff=E.t+30;log('nothing to open there');return[0,0]}
  if(dr.ks.some(k=>E.fburn[k]>0))return D(sx,sy,P.x,P.y)<.4?[0,0]:goTo(sx,sy,.3);if(D(sx,sy,P.x,P.y)>.5)return goTo(sx,sy,.3);if(P.weapon==='sword'&&!(P.swordT>0))E.ev('swapWeapon()');aimAt(dr.x+dr.w/2,dr.y+.5);E.setBurn(true);return[0,0]}

// crumbling stone it has seen (a cracked wall, a heap in the way): with a bomb to spare it walks up to it and bombs it, as a player
// who has learnt the tell would; it keeps its last bomb for a swarm
function crumStep(){const P=E.P,nb=E.ev('charges')||0;if(nb<2)return null;const spot=c=>c.kind==='wall'?[c.x+c.w/2,c.y+1.5]:[c.x+c.w/2,c.y+c.h+.6];
  const c=(E.ev('typeof CRUMS!=="undefined"?CRUMS:[]')||[]).filter(c=>!c.gone&&c.ks.some(k=>st.seen[k])&&!(c.botOff>E.t)&&reach(...spot(c))).sort((a,b)=>pd(...spot(a))-pd(...spot(b)))[0];if(!c)return null;
  const[sx,sy]=spot(c);if(st.crum!==c){st.crum=c;st.crumT=E.t;log('crumbling stone: bombing it')}if(E.t-st.crumT>25){c.botOff=E.t+120;st.crum=null;log('can\'t reach that crumbling stone: leaving it');return null}st.mode='crumble';
  if(D(sx,sy,P.x,P.y)>.5)return goTo(sx,sy,.3);if(!bombOk())return[0,0];/* wait out the cooldown on the spot */E.ev('dropBomb()');if(!c.gone)c.botOff=E.t+30;return[0,0]}

// ---- what the bot knows: only what it has seen, as a player would. Nothing about the map, the creatures, the pickups or the boss is known
// until it comes into sight: in line of sight within the torch's reach (seeR, about 10 tiles), or lit by a burning wall torch or hearth further off.
// st.seen is the map as far as it has been seen (paths are planned over it alone); st.vis marks what is in sight right now.
// the dead at prayer (the monastery's choir): woken all at once if you go among them, so the bot paths round them as if they were a wall,
// once it has seen them; the bell (bellStep) is how it gets them out of the way
function hordeMask(){if(st.hmT!=null&&E.t-st.hmT<1)return st.hm;st.hmT=E.t;st.hm=null;if(E.ev('!!(L1.church&&L1.church.woke)'))return null;/* once they've turned on you there's no slipping round them: make for the bell */const W=E.W,gs=(E.ev('typeof ghouls!=="undefined"?ghouls.filter(g=>g.horde&&!g.lone&&g.st==="pray").map(g=>[g.x,g.y]):[]')||[]).filter(([x,y])=>st.seen&&st.seen[Math.floor(x)+Math.floor(y)*W]);
  if(!gs.length)return null;const m=new Uint8Array(W*E.H),R=2.4;for(const[x,y]of gs)for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const tx=Math.floor(x)+a,ty=Math.floor(y)+b;if(tx<0||ty<0||tx>=W||ty>=E.H)continue;if(Math.hypot(tx+.5-x,ty+.5-y)<R)m[tx+ty*W]=1}
  const P=E.P;m[Math.floor(P.x)+Math.floor(P.y)*W]=0;return st.hm=m}
function kmap(){return O.allSeen?null:st.seen||null}
function look(){const W=E.W,H=E.H,N=W*H;if(!st.seen||st.seen.length!==N){st.seen=new Uint8Array(N);st.vis=new Uint32Array(N);st.vg=1;st.kn=new Set();st.ko=new WeakSet()}
  if(E.t-(st.lookT??-9)<.2)return;st.lookT=E.t;st.vg++;const P=E.P,R=O.seeR??10,px=Math.floor(P.x),py=Math.floor(P.y),vg=st.vg,V=st.vis,S=st.seen;
  const tryT=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return;const k=x+y*W;if(V[k]===vg)return;if(E.losClear(P.x,P.y,x+.5,y+.5)){V[k]=vg;S[k]=1;/* a wall's face is seen from the floor in front of it */if(!E.isSolid(x,y))for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+c;if(nx>=0&&ny>=0&&nx<W&&ny<H&&E.isSolid(nx,ny))S[nx+ny*W]=1}}};
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=px+a,y=py+b;if(x>=0&&y>=0&&x<W&&y<H){V[x+y*W]=vg;S[x+y*W]=1}}/* what it stands among */
  for(let y=py-R;y<=py+R;y++)for(let x=px-R;x<=px+R;x++)if(D(x+.5,y+.5,P.x,P.y)<=R)tryT(x,y);
  /* lit flames show what is round them, further off than the torch reaches */
  const Ls=[];try{if(E.scons)for(const s of E.scons())if(s.lit)Ls.push([s.x+.5,s.y+1.5,5]);for(const h of E.hearths||[])if(h.lit)Ls.push([h.x,h.y+1,6])}catch(e){}
  for(const[lx,ly,lr]of Ls){if(D(lx,ly,P.x,P.y)>R*2.5+lr)continue;for(let y=Math.floor(ly-lr);y<=ly+lr;y++)for(let x=Math.floor(lx-lr);x<=lx+lr;x++)if(D(x+.5,y+.5,lx,ly)<=lr&&D(x+.5,y+.5,P.x,P.y)<=R*2.5)tryT(x,y)}
  /* things that come into sight are remembered (a pickup dropped somewhere already seen is not known until it is seen) */
  /* after a death the map's boosts lie where they began: one where it had looked before is remembered (death-reset.js) */if((P.deaths||0)!==(st.dN??0)){st.dN=P.deaths||0;let n=0;for(const d of E.drops)if(d.kind==='mod'&&!st.ko.has(d)&&st.seen[Math.floor(d.x)+Math.floor(d.y)*W]){st.ko.add(d);n++}if(n)log(`woke: ${n} boost${n>1?'s':''} back where it saw them`)}
  for(const d of E.drops){if(!st.ko.has(d)&&vis(d.x,d.y))st.ko.add(d);if(d.kind==='mod'&&!d.hid&&(d.rise||0)>=1&&st.ko.has(d)&&vis(d.x,d.y))(st.orbs||(st.orbs=new Set())).add(d)}/* the boosts it has seen out in the open, for the run's report */for(const c of E.crates||[])if(!st.ko.has(c)&&vis(c.x,c.y))st.ko.add(c);for(const f of E.folk||[])if(!st.ko.has(f)&&vis(f.x,f.y))st.ko.add(f);
  for(const e of (E.ev('typeof skulls!=="undefined"?skulls:[]')||[]))if(!e.studio&&e.st!=='dead'&&!(e.st==='under'||(e.sk||0)>.5)&&vis(e.x,e.y)){if(!st.headAt)log('saw the head');st.headAt=[e.x,e.y];st.ko.add(e)}
  for(const n of E.nests){if(st.kn.has(n)||n.bossOnly||n.isQueen)continue;if(D(n.fx,n.fy,P.x,P.y)<R+2&&(E.losClear(P.x,P.y,n.fx,n.fy+1)||E.losClear(P.x,P.y,n.fx,n.fy))){st.kn.add(n);log(`found a nest (${n.key}) — ${st.kn.size} of ${E.nests.filter(q=>!q.bossOnly&&!q.isQueen).length} found`)}}}
/* the bog's tower (once seen): lay planks out across its moat in a straight line from where the walk ends, running back to the
   walk's end while the great dragonfly's shadow follows you (its drop smashes the planks under it); then in through the broken front, up
   the first ladder, the chest, up the second ladder, and the fight up top */
/* the tail stabbing in through a slit (the bog tower's inside): off its line */
function slitStep(){if(!E.ev('TWM'))return null;const P=E.P,TW=E.ev('TWIN');const s=TW&&TW.s;if(s&&s.ph!=='back'){const sx=s.w.x+.5,sy=s.w.y,ax=Math.sin(s.a),ay=Math.cos(s.a),q=(P.x-sx)*ax+(P.y-sy)*ay,off=(P.x-sx)*ay-(P.y-sy)*ax;
    if(q>-.5&&q<E.ev('TWS.LEN')+.8&&Math.abs(off)<1.3){if(st.mode!=='slit')log('the tail through a slit: off its line');st.mode='slit';const sd=off>=0?1:-1;return[ay*sd,-ax*sd]}}return null}
function towerStep(T){const tw=E.ev('bogTowers[0]');if(!tw||O.noTurt)return null;const P=E.P,G=E.ev('gard'),A=G&&G.arena;if(!A||!A.end)return null;const[cx,cy]=E.ev('towerC')(tw);
  if(!st.twSeen){if(D(cx,cy,P.x,P.y)<30||E.ev('dfSeen'))st.twSeen=1;else return null}/* it towers over the bog: seen from well off */
  if(E.ev('P.lad')||E.ev('dfCine'))return[0,0];/* on a ladder, or the scene is playing */
  const say=m=>{if(st.mode!==m){st.mode=m;log(m)}},act=()=>{E.ev('actDo()');return[0,0]},steer=(x,y,tol)=>{const d=D(x,y,P.x,P.y);if(d<tol)return null;return[(x-P.x)/d,(y-P.y)/d]};
  if(E.ev('P.onShell')===tw){if(E.ev('P.plank'))return act();const lv=tw.lv??2,a=E.ev('towerAct()'),L1=E.ev('towerLad')(tw,1),L2=E.ev('towerLad')(tw,2),C=E.ev('TWR');
    if(lv===0){say('tower: to the first ladder');if(window.TWDBG&&E.t-(st.twd||-9)>.5){st.twd=E.t;log(`dbg in lv0 at (${(P.x-tw.x).toFixed(2)},${(P.y-tw.y).toFixed(2)}) L1 (${(L1.x-tw.x).toFixed(2)},${(L1.fy-tw.y).toFixed(2)}) act=${a&&a.k}`)}if(a&&a.k==='climb')return act();return steer(L1.x,L1.fy,.25)||[0,-1]}
    if(lv===1){if(tw.chest!==2){say('tower: to the chest');if(a&&a.k==='chest')return act();return steer(tw.x+C.CHX+.6,tw.y+C.CHY+.8,.25)||[0,-1]}
      say('tower: to the second ladder');if(a&&a.k==='climb')return act();return steer(L2.x,L2.fy,.25)||[0,-1]}
    /* up top: keep back from the caved-in hole at the front; bomb the statue down while it stands; then the fight */
    if(window.TWDBG&&E.t-(st.twd||-9)>2){st.twd=E.t;log(`dbg top at (${(P.x-tw.x).toFixed(2)},${(P.y-tw.y).toFixed(2)}) statue=${tw.statue} sh=${tw.sh} lad=${!!E.ev('P.lad')} hp=${E.ev('dfbs[0]&&dfbs[0].hp')} st=${E.ev('dfbs[0]&&dfbs[0].st')}`)}if(E.ev('TWR_CUT')&&P.y-tw.y>C.RC/16-.6&&P.x-tw.x>C.BX0/16-.3&&P.x-tw.x<C.BX1/16+.3){say('tower: back from the hole');return[0,-1]}
    if(tw.statue&&E.ev('charges')>0){const[sx,sy]=E.ev('towerStat')(tw);say('tower: bombing the statue');const g=steer(sx,sy+1.3,.5);if(g)return g;if(bombOk())E.ev('dropBomb()');return[0,0]}
    return null}
  const isl=E.ev('towerIn')(tw,P.x,P.y,-E.ev('BOG_ISLE')-.3);
  if(isl&&!E.ev('TWR_CUT')){/* the door at its foot: up to it and in */say('tower: across, to its door');if(E.ev('P.plank'))return act();{const a=E.ev('actTarget()');if(a&&a.k==='door')return act()}const d=(E.ev('WDOORS')||[]).find(q=>q.to==='tower');if(d){const g=steer(d.out[0],d.out[1]-.55,.2);return g||[0,-1]}}
  if(isl){say('tower: across, in at the broken front');if(E.ev('P.plank'))return act();if(window.TWDBG&&E.t-(st.twd||-9)>.5){st.twd=E.t;log(`dbg isle at (${(P.x-tw.x).toFixed(2)},${(P.y-tw.y).toFixed(2)}) d=${tw.d} on=${!!E.ev('P.onShell')}`)}const fx=tw.x+6,fy=tw.y+tw.d+.6;return D(fx,fy,P.x,P.y)>.5?steer(fx,fy,.3):[0,-1]}
  if(E.ev(`gard.wet[Math.floor(P.x)+Math.floor(P.y)*W]&&!bogOnBoard(P.x,P.y)`))return null/* in the water: the wading rule gets it out */;
  /* the bridge: the planks it has laid, in order out from the walk's end; walked plank to plank (they jog a little where they snapped) */
  const[ex,ey]=A.end,lp=E.ev('gard.lp')||[];{const k=(st.br||[]).findIndex(L=>!lp.includes(L));st.br=k<0?(st.br||[]):st.br.slice(0,k)}
  const pts=[[ex,ey]];let tip=[ex,ey];for(const L of st.br){const ux=Math.cos(L.a),uy=Math.sin(L.a),h=L.len/2-.45,a=[L.x-ux*h,L.y-uy*h],b=[L.x+ux*h,L.y+uy*h],nf=D(a[0],a[1],cx,cy)<D(b[0],b[1],cx,cy),far=nf?a:b,near=nf?b:a;pts.push(near,far);tip=far}
  let at=0,bd=1e9;pts.forEach((q,i)=>{const d=D(q[0],q[1],P.x,P.y);if(d<bd){bd=d;at=i}});
  const nx=s=>{/* the next point that way: past the nearest one once it's between that and the next */const j=at+s;if(j<0||j>=pts.length)return at;return bd<.5||D(pts[j][0],pts[j][1],P.x,P.y)<=D(pts[j][0],pts[j][1],pts[at][0],pts[at][1])+.1?j:at};
  const walkTo=(x,y,tol)=>{/* along the bridge: the next point out that it hasn't reached */const q=pts[nx(1)];if(at>=pts.length-1)return steer(x,y,tol);return steer(q[0],q[1],.2)||steer(x,y,tol)};
  if(window.TWDBG&&E.t-(st.twd||-9)>1.5){st.twd=E.t;log(`dbg end+(${(P.x-ex).toFixed(1)},${(P.y-ey).toFixed(1)}) br=${st.br.length} at=${at}/${pts.length} bd=${bd.toFixed(1)} plank=${E.ev('P.plank')} mode=${st.mode} sink=${(P.sink||0).toFixed(2)} v=${st.twV} in=${JSON.stringify(window.BOTIN||null)}`)}
  const e=(E.ev('dfbs')||[])[0],shadow=e&&(e.st==='rwind'||e.st==='rlock'||st.buzzUp),out=D(ex,ey,P.x,P.y)>1.2&&bd<2.5&&st.br.some(L=>E.ev('bogLPAt')(P.x,P.y,L)<E.ev('LP.foot'));
  const done=st.br.length&&E.ev('towerIn')(tw,tip[0],tip[1],-E.ev('BOG_ISLE')-.3);
  /* back for another: the nearest plank by the walk's end that isn't in the bridge */var pk=null,pd=1e9;for(const L of lp){if(st.br.includes(L))continue;const d=D(L.x,L.y,P.x,P.y);if(d<pd&&D(L.x,L.y,ex,ey)<8){pd=d;pk=L}}
  if(!pk&&!E.ev('P.plank')){/* the piles fill again only while you're away: off up the walk a way, and back */say('tower: off up the walk while the planks pile up again');if(!st.twAway||D(st.twAway[0],st.twAway[1],P.x,P.y)<.8){const B=E.ev('gard.bw')||[];let w=null,wd=1e9;for(const[a,b,c,d]of B)for(const q of[[a,b],[c,d]]){const r=D(q[0],q[1],ex,ey);if(r>10.5&&r<wd){wd=r;w=q}}if(st.twAway&&D(st.twAway[0],st.twAway[1],P.x,P.y)<.8){st.twAway=null;return[0,0]}st.twAway=w}if(!st.twAway)return[0,0];return goTo(st.twAway[0],st.twAway[1],.6)}
  st.twAway=null;
  if(D(ex,ey,P.x,P.y)>7&&bd>2.5){say('tower: to where the walk ends');const g=goTo(ex,ey,.6);if(st.mode.endsWith('?'))return null/* no known way there yet (woken back at the start, say): explore toward it as usual */;return g}/* not out here yet: the usual way there */
  if(done&&!E.ev('P.plank')&&(at>0||!shadow)){/* the bridge reaches the island: over it (the shadow too: on is as quick as back) */say('tower: the bridge is done, over to the island');const g=walkTo(tip[0]+(cx-tip[0])/D(cx,cy,tip[0],tip[1])*1.2,tip[1]+(cy-tip[1])/D(cx,cy,tip[0],tip[1])*1.2,.2);return g||[(cx-P.x)/D(cx,cy,P.x,P.y),(cy-P.y)/D(cx,cy,P.x,P.y)]}
  if(done&&E.ev('P.plank'))return act()/* a spare: down it goes */;
  if(shadow&&out){say('tower: its shadow is on me, back to the walk');const q=pts[nx(-1)];return steer(q[0],q[1],.2)||[0,0]}
  if(shadow){/* on the walk: keep moving up and down it, so where it locks on is where you were */say('tower: its shadow: keep moving on the walk');if(!st.twBk){/* two board points up the walk, 3.5 and 6.5 from its end */const B=E.ev('gard.bw')||[],ob=E.ev('bogOnBoard'),pick=t=>{let w=null,wd=1e9;for(const[a,b,c,d]of B){const n=Math.ceil(Math.hypot(c-a,d-b)*3)||1;for(let m=0;m<=n;m++){const x=a+(c-a)*m/n,y=b+(d-b)*m/n;if(!ob(x,y))continue;const e=Math.abs(D(x,y,ex,ey)-t)+(D(x,y,cx,cy)<D(ex,ey,cx,cy)?9:0);if(e<wd){wd=e;w=[x,y]}}}return w||[ex,ey]};st.twBk=pick(6.5);st.twMd=pick(3.5)}
    if(!st.twTo||D(st.twTo[0],st.twTo[1],P.x,P.y)<.4)st.twTo=st.twTo===st.twBk?st.twMd:st.twBk;return goTo(st.twTo[0],st.twTo[1],.3)||[0,0]}
  if(E.ev('P.plank')){say('tower: laying the next plank');const a=Math.atan2(cy-tip[1],cx-tip[0]),g=walkTo(tip[0]-Math.cos(a)*.35,tip[1]-Math.sin(a)*.35,.25);if(window.TWDBG)st.twV=g&&g.map(v=>v.toFixed(2))+' pts '+pts.map(q=>(q[0]-ex).toFixed(1)+','+(q[1]-ey).toFixed(1)).join(' ');if(g)return g;
    E.ev(`P.d8=((Math.round(${a}/(Math.PI/4))%8)+8)%8`);E.ev('actDo()');const L=(E.ev('gard.lp')||[]).slice(-1)[0];if(L&&!st.br.includes(L)){st.br.push(L);log(`tower: laid plank ${st.br.length}, ${D(tip[0],tip[1],cx,cy).toFixed(1)} from the middle${L.hold?'':' (loose!)'}`)}return[0,0]}

  {const nr=E.ev('bogLPNear()');if(nr&&!st.br.includes(nr)&&!E.ev('P.plank')){say('tower: fetching a plank');return act()}}
  if(bd<2.5&&at>0&&pk&&D(pk.x,pk.y,P.x,P.y)>1.5){say('tower: back for a plank');const q=pts[nx(-1)];return steer(q[0],q[1],.2)||goTo(pk.x,pk.y,.4)}/* at a joint where two planks meet: on for the pile */
  say('tower: fetching a plank');const nr=E.ev('bogLPNear()');if(nr&&!st.br.includes(nr))return act();return steer(pk.x,pk.y,.4)||[0,0]}
function vis(x,y){if(!st.vis)return true;const tx=Math.floor(x),ty=Math.floor(y);if(tx<0||ty<0||tx>=E.W||ty>=E.H)return false;return st.vis[tx+ty*E.W]===st.vg}
const sawT=(x,y)=>!st.seen||!!st.seen[Math.floor(x)+Math.floor(y)*E.W];// a spot it has seen
const kd=o=>!st.ko||st.ko.has(o);// a thing it has seen
const spot=(x,y)=>vis(x,y)||D(x,y,E.P.x,E.P.y)<2.5;// in sight now, or close enough to hear and feel
function known(n){return !!(st.kn&&st.kn.has(n))}
function hallFound(){const g=E.BF&&E.BF.g;if(!g||!st.seen)return true;if(st.hall)return true;for(let y=g.y;y<g.y+(g.h||20);y++)for(let x=g.x;x<g.x+g.w;x++)if(st.seen[x+y*E.W]){st.hall=1;log('found the great hall');return true}return false}
// the nearest edge of the known map that can be walked to: a seen open tile next to one not seen yet
function frontier(){const P=E.P,W=E.W,H=E.H,S=st.seen;
  const MF=st.holdY?k=>((k/W)|0)>=st.holdY:null/* the monastery, past the long hall: only the maze is left to look round */,BWm=bogW(),MFm=!st.mudOK&&!E.ev('typeof BOOTS!=="undefined"&&BOOTS')&&mudFn(),edge=k=>{const x=k%W,y=(k/W)|0;if(!S[k]||E.isSolid(x,y)||MF&&MF(k)||BWm&&BWm[k]===1/* the bog's water is no place to stand and look */||MFm&&MFm(k)/* nor the mud, while there is firm ground left to look from */)return false;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;if(!S[nx+ny*W])return true}return false};
  const fk=st.fr&&Math.floor(st.fr[0])+Math.floor(st.fr[1])*W;
  if(st.fr&&D(st.fr[0],st.fr[1],P.x,P.y)<=1.2){const x=fk%W,y=(fk/W)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a>=0&&y+b>=0&&x+a<W&&y+b<H)S[x+a+(y+b)*W]=1}/* stood on it: what is beside it is known now */
  if(st.fr&&E.t-st.frT<4&&edge(fk)&&D(st.fr[0],st.fr[1],P.x,P.y)>1.2)return st.fr;
  const f=bfs(Math.floor(P.x),Math.floor(P.y),4000);let best=null,bd=1e9;for(let k=0;k<f.length;k++){if(f[k]>=bd||!edge(k))continue;const x=k%W,y=(k/W)|0;if(st.bad&&st.bad[x+','+y]>E.t-15)continue;bd=f[k];best=[x+.5,y+.5]}
  if(!best&&MFm){st.mudOK=1;log('the firm ground is all seen: looking on across the mud');return frontier()}
  st.fr=best;st.frT=E.t;return best}
function exploreStep(why){const fr=frontier();if(!fr)return null;if(st.exWhy!==why||st.mode!=='explore'&&E.t-(st.exLogT??-99)>20){st.exWhy=why;st.exLogT=E.t;log(`exploring: ${why}`)}st.mode='explore';return goTo(fr[0],fr[1],.6)}
// all of it seen: walk the known map again, to the part visited longest ago (8-tile cells), looking for anything new
function patrolStep(why){const P=E.P,W=E.W,CW=Math.ceil(W/8);st.cellT=st.cellT||new Float32Array(CW*Math.ceil(E.H/8)).fill(-1e9);const ck=(x,y)=>Math.floor(x/8)+Math.floor(y/8)*CW;st.cellT[ck(P.x,P.y)]=E.t;
  if(st.pat&&(D(st.pat[0],st.pat[1],P.x,P.y)<1.5||E.t-st.patT>40))st.pat=null;
  if(!st.pat){reach(P.x,P.y);const f=st.pf;let best=null,bs=1e9;for(let k=0;k<f.length;k++){if(f[k]>=1e8||f[k]<10)continue;const x=k%W,y=(k/W)|0;if(st.holdY&&y>st.holdY)continue;/* up in the maze, it walks the maze */if(x%2||y%2)continue;const sc=st.cellT[ck(x,y)]*4+f[k]*.3+Math.random()*20;if(sc<bs){bs=sc;best=[x+.5,y+.5]}}
    if(!best)return null;st.pat=best;st.patT=E.t;log(`${why}: walking back to (${best[0].toFixed(0)},${best[1].toFixed(0)})`)}
  st.mode='patrol';return goTo(st.pat[0],st.pat[1],.8)}
// rainbow bugs: a full heal (hp and armor), once seen. Worth a long detour, hurt or not, even mid-fight (a shorter one then); once it is being chased it is followed out of sight
function rainbowStep(busy){const P=E.P,hpF=P.hp/P.max,hurt=hpF<.999;if(!(E.rainbows&&E.rainbows.length))return null;let r=null,rd=1e9;for(const q of E.rainbows){if(!vis(q.x,q.y)&&q!==st.rbw)continue;const d=D(q.x,q.y,P.x,P.y);if(d<rd){rd=d;r=q}}
  if(!(r&&rd<(hurt?(busy?22:45):(busy?14:35))&&r.life>rd/7&&reach(r.x,r.y)))return null;if(st.rbw!==r){st.rbw=r;log(`chasing a rainbow bug (${rd.toFixed(0)} away, hp ${P.hp.toFixed(1)}, exhaustion ${(P.tired||0).toFixed(0)})`)}st.mode='rainbow';burnNear(threats());
  // it flees once you're close: run at where it's heading, straight at it when there's a clear line
  const lx=r.x+Math.cos(r.fa)*Math.min(1.5,rd*.3),ly=r.y+Math.sin(r.fa)*Math.min(1.5,rd*.3);if(rd<4&&walkable(lx,ly,P.x,P.y))return steer(lx-P.x,ly-P.y);return goTo(lx,ly,.3)}
// orbs and mana, the same rule on every map that runs on mana (the crypt, the forest): phase 0 before the fight (a close orb, a bottle when the
// tank is low or can take most of one), phase 1 once nothing is at it (orbs and top-ups further off). Only things it has seen.
function pickStep(T,phase){const P=E.P;
  /* upgrade orbs it has seen (a spree bonus mid-fight, a chest's, a flooded hall's): a close one is taken even mid-fight, burning what is near on the way */
  const md=E.drops.filter(d=>d.kind==='mod'&&!d.hid&&d.life>0&&(d.rise||0)>=1&&kd(d)&&reach(d.x,d.y)).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y))[0],mdD=md?pd(md.x,md.y):1e9;
  const takeMod=()=>{if(st.mode!=='pick-mod')log(`taking the ${md.mod} orb (${mdD.toFixed(0)} off)`);st.mode='pick-mod';burnNear(T);return goTo(md.x,md.y,.2)};
  /* mana (the tank lasts about 20 s of fire): bottles it has seen are remembered and fetched when the tank can take most of one (none wasted
     topping up a near-full tank); low, one is fetched even mid-fight */
  const fc=E.ev('manaOn()')?E.drops.filter(d=>d.kind==='mana'&&d.life>0&&kd(d)&&reach(d.x,d.y)).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y))[0]:null,fcD=fc?pd(fc.x,fc.y):1e9,room=100-P.mana,busy=T.some(q=>D(q.x,q.y,P.x,P.y)<5);
  const takeMana=why=>{if(st.mode!=='pick-mana')log(`mana ${P.mana.toFixed(0)}: ${why} (${fcD.toFixed(0)} off)`);st.mode='pick-mana';if(P.mana>3)burnNear(T);return goTo(fc.x,fc.y,.2)};
  if(!phase){if(md&&(mdD<3||mdD<8&&P.hp>P.max*.25))return takeMod()/* one right here is always taken */;
    if(fc&&P.mana<30&&fcD<(busy?10:60))return takeMana('going for a bottle');
    if(fc&&room>=fc.v*.8&&fcD<(busy?4:20))return takeMana('topping up');
    /* a tonic close by, with room to carry it */{const kt=(P.kits||0)<3?E.drops.filter(d=>d.kind==='kit'&&d.life>0&&kd(d)&&reach(d.x,d.y)).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y))[0]:null;if(kt&&pd(kt.x,kt.y)<(busy?3:10)){if(st.mode!=='pick-kit')log('taking a tonic');st.mode='pick-kit';return goTo(kt.x,kt.y,.2)}}return null}
  if(md&&mdD<40)return takeMod();
  if(fc&&room>=fc.v*.8&&fcD<45)return takeMana('topping up between fights');return null}
/* the magic candle (design bible: Magic candle checkpoint), the same on every map that has it. The start is already where it wakes with none down, so a candle there
   is wasted: it moves its candle on as it makes progress (well past the start, or the candle it left), and always sets one down before a boss or a crowd it has
   seen up ahead. Moving it is the panel's confirm on the burning one (it comes back from anywhere) and then on a carried one, here. Only on calm, safe ground
   (nothing it has seen within 9 tiles; the game checks the ground and what's near too). Every half second */
const CNDB={far:35,ahead:22,crowd:4,near:9,moved:8};
function cndBoss(){const P=E.P,W=E.W,sn=(x,y)=>st.seen&&st.seen[Math.floor(x)+Math.floor(y)*W];/* a boss it has seen, close ahead */
  for(const e of E.ev('typeof skulls!=="undefined"?skulls:[]')||[])if(!e.studio&&e.seen&&e.st!=='dead'&&e.st!=='dying'&&D(e.x,e.y,P.x,P.y)<CNDB.ahead)return{n:'the head',x:e.x,y:e.y};
  return null}
function cndStep(){if(st.cndOn==null)st.cndOn=!!E.ev('cndOn()');if(!st.cndOn)return;if(E.t<(st.cndT||0))return;st.cndT=E.t+.5;const P=E.P;
  const d=(E.ev('CNDL')||[])[0],h=E.ev('CNDHOME');if(!h||!(P.candles&&P.candles.length)&&!d)return;const an=d||{x:h[0],y:h[1]},ad=D(an.x,an.y,P.x,P.y);
  const T=threats();if(T.some(q=>D(q.x,q.y,P.x,P.y)<CNDB.near))return;
  /* before a boss: unless the candle already stands within reach of it. Before a crowd: unless it is already close by. Moving on: only forward, well past
     the candle and further from the start than it (wandering back the way it came doesn't count) */
  const boss=cndBoss(),crowd=T.filter(q=>D(q.x,q.y,P.x,P.y)<CNDB.ahead).length>=CNDB.crowd,hd=(x,y)=>D(x,y,h[0],h[1]);
  const why=boss&&D(an.x,an.y,boss.x,boss.y)>CNDB.ahead?'before '+boss.n:crowd&&ad>CNDB.far/2?'before a crowd':ad>CNDB.far&&hd(P.x,P.y)>hd(an.x,an.y)+CNDB.far*.6?'moving on':null;if(!why)return;
  if(!E.ev('cndGround(P.x,P.y)&&!cndFoeNear(P.x,P.y,CND.foeR)&&deathT<=0'))return;
  if(d){if(!(P.candles.length<E.ev('CND.max'))||!E.ev('cndTake()'))return}
  if(E.ev('cndCan()&&cndPlant()'))log(`candle ${d?'moved':'set down'} at ${P.x.toFixed(0)},${P.y.toFixed(0)}: ${why} (${P.candles.length} carried)`)}
// ==== the brain (the monastery first): play the place as a player would. It remembers the places it has seen (rooms, halls, the maze's cells),
// holds one goal till it is done or plainly can't be done, walks into each room and looks round it (burning the barrels, crates and shelves
// that might hide something), tries every door, and decides once per brush with the dead whether to fight or walk on. Only staying alive (a
// grab, an attack coming) breaks into a goal, and the goal is taken up again after. Its time in each place is kept (BOTREPORT), so a run
// says how long the place takes to play.
const BR={};
/* every place in the level's plan, as tiles; known once any of it has been seen */
/* the brain runs on every map: the forest, the bog, the bog tower, the abbey and whatever comes next. Only Level 1's old test levels (nests, the
   centipede boss, the swarm room, the upgrade room) keep the old list of wants, since clearing their zones is their whole point */
const brainMap=()=>!!(window.__CY&&window.__CY.gard&&window.__CY.gard())||!!E.ev('TWM')||!!E.ev('CRM')&&!O.old;
/* every place on the map, as tiles; known once any of it has been seen. A level's rooms and halls are places as drawn; open ground (a whole
   wood, a bog, a room too big to take in at once) is cut into blocks of about a screen, named by where they lie, so a wood is looked round
   piece by piece as a room is */
const BR_BLK=13,BR_BIG=420;
function brPlaces(){if(BR.pl)return BR.pl;const W=E.W,H=E.H,R=E.ev('L1.regions')||[],m=new Int16Array(W*H).fill(-1),pl=[],G=window.__CY&&window.__CY.gard&&window.__CY.gard(),
    MF=!E.ev('typeof BOOTS!=="undefined"&&BOOTS')&&mudFn(),deep=k=>!!(G&&G.wet&&G.wet[k]&&!(G.path&&G.path[k]))||!!(MF&&MF(k))/* pools, and mud that swallows you: looked over from firm ground, never walked into to look */,open=new Map();
  if(!BR_HIDE)BR_HIDE=new Set(E.ev('[FT.BARREL,FT.CRATE,FT.SACK,FT.BOOKCASE,FT.BSTACK]'));
  const mk=(id,name)=>{const p={id,name,i:pl.length,tiles:[],seen:0,in:false,done:false,first:null,lastIn:-1e9,t:0,cx:0,cy:0};pl.push(p);return p},
    fin=p=>{for(const k of p.tiles){p.cx+=k%W+.5;p.cy+=((k/W)|0)+.5}if(p.tiles.length){p.cx/=p.tiles.length;p.cy/=p.tiles.length}else p.done=true};
  for(const r of R){if(!r.id||!r.rects)continue;const ks=[],all=[];
    for(const[x,y,w,h]of r.rects)for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++){if(a<0||b<0||a>=W||b>=H)continue;const k=a+b*W;if(m[k]>=0||all.includes(k))continue;all.push(k);if(!E.isSolid(a,b)&&!deep(k))ks.push(k)}
    if(ks.length>BR_BIG){for(const k of all)open.set(k,r.name||r.id);continue}/* open ground: cut up below */
    const p=mk(r.id,r.name||r.id);for(const k of all)m[k]=p.i;p.tiles=ks;fin(p);p.room=p.glance=ks.length>=40}
  /* open ground, and any walkable ground no room covers */
  for(let k=0;k<W*H;k++)if(m[k]<0&&!open.has(k)&&!E.isSolid(k%W,(k/W)|0)&&!deep(k))open.set(k,'');
  const tl=x=>x<W/3?'west':x<W*2/3?'':'east',th=y=>y<H/3?'north':y<H*2/3?'':'south',blk=new Map();
  for(const[k,nm]of open){const x=k%W,y=(k/W)|0,key=Math.floor(x/BR_BLK)+','+Math.floor(y/BR_BLK)+','+nm;let b=blk.get(key);if(!b)blk.set(key,b={nm,ks:[],all:[]});b.all.push(k);if(!E.isSolid(x,y)&&!deep(k))b.ks.push(k)}
  const nb=new Map();for(const[key,b]of blk){if(b.ks.length<16)continue;const p=mk('b'+key.replace(/,/g,'_'),'');for(const k of b.all)m[k]=p.i;p.tiles=b.ks;fin(p);
    const where=(th(p.cy)+(th(p.cy)&&tl(p.cx)?'-':'')+tl(p.cx))||'middle',base=G&&G.crag?'Bog':G&&G.forest?'Forest':b.nm||'Open ground',n=(nb.get(base+where)||0)+1;nb.set(base+where,n);
    p.name=`${base}, ${where} ${n}`;p.blk=1;
    /* huts and corners with crates, barrels and sacks in them: searched as a room is */for(let y=Math.floor(p.cy)-BR_BLK;y<p.cy+BR_BLK;y++)for(let x=Math.floor(p.cx)-BR_BLK;x<p.cx+BR_BLK;x++){const k=x+y*W;if(x>=0&&y>=0&&x<W&&y<H&&m[k]===p.i&&E.solid[k]&&BR_HIDE.has(E.furn[k]))p.room=true}}
  BR.m=m;BR.pl=pl;BR.tot=0;BR.out=0;return pl}
let BR_HIDE=null;
const brAt=(x,y)=>{const i=BR.m[Math.floor(x)+Math.floor(y)*E.W];return i>=0?BR.pl[i]:null};
/* furniture that might hide something (the game hides orbs in these): seen, still standing, not set alight yet */
function brHidden(p){const tr=BR.tried||(BR.tried=new Set()),o=[];
  for(const k of p.rim||(p.rim=brRim(p)))if(BR_HIDE.has(E.furn[k])&&E.solid[k]&&st.seen[k]&&!tr.has(k)&&!(E.fburn[k]>0))o.push(k);return o}
/* the solid tiles inside a place's rects (its furniture) */
function brRim(p){const W=E.W,o=[];for(let k=0;k<BR.m.length;k++)if(BR.m[k]===p.i&&E.solid[k])o.push(k);return o}
/* a piece and every tile of it (the same furniture, side by side) */
function brPiece(k){const W=E.W,f=E.furn[k],o=new Set([k]),q=[k];while(q.length){const j=q.pop();for(const d of[1,-1,W,-W]){const n=j+d;if(!o.has(n)&&E.furn[n]===f&&E.solid[n]){o.add(n);q.push(n)}}}return[...o]}
/* what it has seen of a place it can walk to, and what is left */
/* (an opening off it counts too: a tile of it it has seen with one beside it it hasn't, a way on it hasn't looked down) */
const brOpen=k=>{const W=E.W,u=j=>!st.seen[j]&&!E.solid[j];return u(k-1)||u(k+1)||u(k-W)||u(k+W)};
function brLeft(p){const o=[];for(const k of p.tiles)if((!st.seen[k]||brOpen(k))&&st.pf&&st.pf[k]<1e8)o.push(k);return o}
/* a way through that a level marks "hold" (the abbey's long hall into the maze): once it is past it, northward as every interior is played,
   nothing back behind it pulls it out again (a player knows what waits in there); woken back south of it after a death, the way is open again */
function brHold(){if(BR.hold===undefined)BR.hold=E.ev("(()=>{const q=(L1.regions||[]).find(q=>q.hold);return q?q.rects[0]:null})()");return BR.hold}
function holdTick(){const r=brHold();if(!r)return;const P=E.P,[,y,,h]=r;if(st.holdY&&P.y>y+h)st.holdY=null;if(!st.holdY&&P.y<y-2)st.holdY=y}
function brTick(dt,T){const pl=brPlaces(),P=E.P,p=brAt(P.x,P.y);BR.tot+=dt;holdTick();
  if(p){p.t+=dt;p.lastIn=E.t;if(!p.in){p.in=true;p.first=E.t;if(p.glance&&!T.some(q=>D(q.x,q.y,P.x,P.y)<7)){BR.glance=E.t+.8;BR.gA=P.aim||0}}}else BR.out+=dt;
  if(BR.cur!==p){BR.cur=p}
  if(E.t-(BR.sT??-9)<.5)return;BR.sT=E.t;reach(P.x,P.y);
  for(const q of pl){if(q.done||!q.in)continue;let n=0;for(const k of q.tiles)if(st.seen[k])n++;q.seen=n/q.tiles.length;
    if(!brLeft(q).length&&!(q.room&&brHidden(q).length)){q.done=true;log(`searched ${q.name} (${q.t.toFixed(0)} s in it)`)}}}
/* ---- what it could do next, each with a cost (path steps, less a bias); the cheapest is taken and held ---- */
function brCands(){const P=E.P,c=[],W=E.W,off=k=>BR.off&&BR.off.get(k)>E.t;
  const add=(kind,key,x,y,bias,exit)=>{if(off(key)||!reach(x,y)||st.holdY&&y>st.holdY&&kind!=='escort')return/* up in the maze: nothing back south of it pulls it out (a player knows the head is in there) */;c.push({kind,key,x,y,exit,sc:pd(x,y)+bias})};
  if(st.headAt&&!O.noHead&&(E.ev('typeof skulls!=="undefined"?skulls:[]')||[]).some(e=>!e.studio&&e.st!=='dead'))add('head','head',st.headAt[0],st.headAt[1],-1e4);
  {const b=E.ev('L1.bell'),sc=E.ev('L1.secret&&{st:L1.secret.st}');if(b&&b.rung&&sc&&sc.st!=='shut'&&!st.holdY)add('wall','wall',b.x,b.y,-500);
    if(b&&!b.rung&&st.seen[Math.floor(b.x)+Math.floor(b.y)*W]&&E.ev('!!(L1.secret&&L1.secret.st==="shut")'))add('bell','bell',b.x,b.y+.6,E.ev('!!(L1.church&&L1.church.woke)')?-400:(BR.hints||[]).some(h=>/bell/.test(h))?-100:40)/* told of the rope by the survivor: it goes and rings it */}/* the dead up and after it: the bell draws them off, so it goes for the rope first */
  const manaOn=E.ev('manaOn()');for(const d of E.drops){if(d.life<=0||!kd(d))continue;
    if(d.kind==='mod'&&!d.hid&&(d.rise||0)>=1&&pd(d.x,d.y)<150)add('orb',d,d.x,d.y,-60)/* a boost it has seen: well worth a detour, as a player sees it */;
    else if(d.kind==='mana'&&manaOn){const room=100-P.mana;if(P.mana<30)add('mana',d,d.x,d.y,-300);else if(room>=d.v*.8)add('mana',d,d.x,d.y,-10)}
    else if(d.kind==='kit'&&(P.kits||0)<3)add('kit',d,d.x,d.y,P.tired>70?-60:-15)/* a tonic it has seen: worth a detour, more so when tired */
    else if(d.kind==='bombs'&&E.charges<(E.MAXB||5))add('bombs',d,d.x,d.y,-10)}
  /* a rainbow bug in sight: a full heal and it gets away, so a player drops most things for it (more so hurt) */
  if(E.rainbows&&E.rainbows.some(r=>vis(r.x,r.y)||r===st.rbw)){const hurt=P.hp<P.max*.999;add('rainbow','rainbow',P.x,P.y,hurt?-700:-120)}
  /* a door it has seen; one that leads out to another map is a way on, kept till the places it knows near it are looked round */
  const FTD=E.ev('FT.DOOR');for(const d of E.ev('typeof WDOORS!=="undefined"?WDOORS:[]')||[]){if(d.st!=='shut'||!d.ks.some(k=>E.furn[k]===FTD)||!d.ks.some(k=>st.seen[k])||d.botOff>E.t||d.locked&&P.mana<=4)continue;const s=d.locked||d.ks.some(k=>E.fburn[k]>0)?d.burn||[d.x+d.w/2,d.sw<0?d.y+3.2:d.y-2.2]:d.out;if(s)add('door',d,s[0],s[1],0,d.to?1:0)}
  /* chests it has seen: stone ones shoved open, wooden ones opened with Action */
  const FTC=E.ev('FT.CHEST'),chs=new Set([...(E.ev('L1.chests')||[]),E.ev('typeof TWIN!=="undefined"&&TWIN.chest')].filter(Boolean));for(const ch of chs){if(E.furn[ch.ks[0]]!==FTC||!ch.ks.some(k=>st.seen[k])||ch.botOff>E.t)continue;add('chest',ch,ch.x+1,ch.y+1.45,0)}
  /* a ladder it has seen: a way up (one that climbs out of the map is a way on, like a door out) */
  for(const L of E.ev('typeof LADS!=="undefined"?LADS:[]')||[]){if(L.burn>0||L.burnt||BR.climbed&&BR.climbed.has(L)||!st.seen[Math.floor(L.cx)+L.y*W])continue;add('climb',L,L.cx,L.y+.9,L.out?0:-40,L.out?1:0)}
  /* crumbling stone it has seen, with a bomb to spare */
  if((E.ev('charges')||0)>=2)for(const c of E.ev('typeof CRUMS!=="undefined"?CRUMS:[]')||[]){if(c.gone||!c.ks.some(k=>st.seen[k])||c.botOff>E.t)continue;const[x,y]=c.kind==='wall'?[c.x+c.w/2,c.y+1.5]:[c.x+c.w/2,c.y+c.h+.6];add('crumble',c,x,y,0)}
  /* thorn bushes it has seen near: burnt from firm ground */
  {const G=window.__CY&&window.__CY.gard&&window.__CY.gard();for(const C of(G&&G.bush)||[]){if(C.b||C.gone||C.botOff>E.t||D(C.x,C.y,P.x,P.y)>18||!C.tiles.some(k=>st.seen[k]))continue;const sp=bushSpot(C);if(sp)add('bush',C,sp[0],sp[1],10)}}
  /* a boss's ground it has seen (the bog's tower, in sight from well off): the map's goal once seen. Its own module does the fight */
  {const tw=!O.noTurt&&E.ev('typeof bogTowers!=="undefined"&&bogTowers[0]'),A=tw&&E.ev('gard&&gard.arena');if(tw&&A&&A.end){const[cx,cy]=E.ev('towerC')(tw);if(st.twSeen||D(cx,cy,P.x,P.y)<30||E.ev('dfSeen')){st.twSeen=1;if(!off('tower'))c.push({kind:'tower',key:'tower',x:A.end[0],y:A.end[1],sc:pd(A.end[0],A.end[1])-600})}}}
  /* someone alive it has seen or heard (the abbey's survivor hiding in the library): go and talk to them, as a player does */
  for(const f of brFolk())if(/^(hiding|ask)$/.test(f.state))add('npc',f,f.x,f.y,-60);else if(f.state==='follow')add('escort',f,f.x,f.y,-800);
  for(const p of BR.pl){if(p.done||!p.tiles.some(k=>st.seen[k]))continue;if(st.holdY&&p.cy>st.holdY)continue;/* up in the maze: nothing back south of it */
    const t=brSpot(p);if(t)add('search',p,t[0],t[1],0)}
  /* a sleeping bug nest it has seen: go and burn it */
  for(const n of E.nests)if(n.state==='dormant'&&isNest(n)&&known(n))add('nest',n,n.fx,n.ty+2.5,-20);
  {const f=frontier();if(f)add('look','fr'+Math.floor(f[0])+','+Math.floor(f[1]),f[0],f[1],30)}
  /* a way out to somewhere new waits while there is still this side to look round close by */
  {const been=new Set((window.BOTRUNS||[]).map(r=>r.map)),back=q=>{const to=q.kind==='door'?q.key.to:q.key.out;return been.has(BR_MAPN[to]||to)},boss=E.t-(BR.bossT??-1e9)<30||st.twSeen&&E.ev('typeof dfbs!=="undefined"&&dfbs.some(dfbLive)'),rest=c.some(q=>!q.exit);
    for(let i=c.length-1;i>=0;i--){const q=c[i];if(!q.exit)continue;if(back(q)&&(boss||rest))c.splice(i,1);else if(rest)q.sc+=BR_EXIT}}
  return c.sort((a,b)=>a.sc-b.sc)}
const BR_EXIT=90;const BR_MAPN={tower:'Bog tower (inside)',crypt:'Flooded abbey',bog:'Bog',forest:'Forest'};
/* where to make for in a place: the walkable tile nearest its middle while it hasn't been entered, then the nearest part of it not seen yet */
function brSpot(p){const W=E.W;let best=null,bd=1e9;if(!p.in){for(const k of p.tiles){if(!(st.pf&&st.pf[k]<1e8))continue;const x=k%W+.5,y=((k/W)|0)+.5,d=D(x,y,p.cx,p.cy);if(d<bd){bd=d;best=[x,y]}}return best}
  for(const k of brLeft(p)){const v=st.pf[k];if(v<bd){bd=v;best=[k%W+.5,((k/W)|0)+.5]}}if(best)return best;
  const h=brHidden(p)[0];return h!=null?[h%W+.5,((h/W)|0)+.5]:null}
/* which goals may cut in on the one held: only the head seen, the way on opening, an orb right here, or the tank running dry with a bottle known */
const brUrgent=c=>c.kind==='escort'||c.kind==='tower'||c.kind==='rainbow'&&c.sc<-500||c.kind==='head'||c.kind==='wall'||c.kind==='bell'&&c.sc<-200||c.kind==='orb'&&c.sc<-46/* one within a dozen steps: it breaks off what it's doing for it */||c.kind==='mana'&&c.sc<-250||c.kind==='kit'&&c.sc<-300;
/* standing still with a goal that isn't a wait (talking, listening, burning, ringing, shoving): 5 s and it gives that goal up a while, so nothing
   leaves it stood about */
const BR_WAIT=/^(npc-|search-burn|door-burn|bush-burn|crumble|slit|wait|bog-wiggle|crypt-bell|crypt-chest|crypt-wall|glance|brace|fight)/;
function brStill(){const P=E.P,m=BR.mv;if(!m||D(m.x,m.y,P.x,P.y)>1||BR_WAIT.test(st.mode)||BR.enc){BR.mv={x:P.x,y:P.y,t:E.t};return false}return E.t-m.t>5}
function brChoose(){const P=E.P,g=BR.goal;if(g&&!g.done&&brStill()){BR.mv=null;(BR.off||(BR.off=new Map())).set(g.key,E.t+60);g.done=1;log(`stood still at ${brName(g)}: leaving it`);BR.goal=null;BR.cT=-9}if(BR.goal&&E.t-(BR.cT??-9)<1)return BR.goal;BR.cT=E.t;const c=brCands();const best=c[0];
  if(g&&!g.done){/* held: only something urgent cuts in */const u=c.find(brUrgent);if(u&&u.kind!==g.kind&&(u.key!==g.key))return brSet(u);
    /* no headway for 25 s: leave it a while */const d=D(g.x,g.y,P.x,P.y);if(d<g.best-.5||BR_WAIT.test(st.mode)&&!st.mode.startsWith('fight')){g.best=Math.min(g.best,d);g.bT=E.t}/* waiting on something (the wall going up, a line being said) is not getting nowhere */if(E.t-g.bT>25&&!(g.kind==='wall'||g.kind==='head'||g.kind==='tower'/* a boss's ground: its module has its own waits (planks piling up, the shadow) */)){(BR.off||(BR.off=new Map())).set(g.key,E.t+90);log(`getting nowhere with ${brName(g)}: leaving it`);return brSet(c.find(q=>q.key!==g.key)||null)}return g}
  return brSet(best||null)}
function brName(g){return g.kind==='npc'?'someone hiding':g.kind==='nest'?'a bug nest':g.kind==='escort'?'getting him out':g.kind==='search'?g.key.name:g.kind==='door'?(g.key.locked?'a locked door':g.key.to?'a door out':'a door'):g.kind==='orb'?`the ${g.key.mod} orb`:g.kind==='mana'?'a mana bottle':g.kind==='kit'?'a tonic':g.kind==='look'?'what lies beyond':g.kind==='climb'?(g.key.out?'a ladder up and out':'a ladder up'):g.kind==='bush'?'thorn bushes':g.kind==='crumble'?'crumbling stone':g.kind==='tower'?'the tower':g.kind==='door'&&g.key.to?'a door out':g.kind}
function brSet(c){if(!c){BR.goal=null;return null}const g={...c,t0:E.t,best:D(c.x,c.y,E.P.x,E.P.y),bT:E.t};BR.goal=g;log(`goal: ${brName(g)} (${pd(g.x,g.y).toFixed(0)} off)`);return g}
/* ---- doing the goal held: a heading, or null once it is done (the next one is chosen then) ---- */
/* people: the ones it has seen, or heard calling out close by (the monastery's survivor; folk with f.mon) */
function brFolk(){const P=E.P,o=[];for(const f of E.folk||[]){if(!f.mon||/^(saved|dead|leave)$/.test(f.state))continue;if(!BR.met)BR.met=new Set();
    if(!BR.met.has(f)&&(vis(f.x,f.y)||f.sayT>0&&D(f.x,f.y,P.x,P.y)<8)){BR.met.add(f);log(vis(f.x,f.y)?'someone hiding here':'a voice close by')}if(BR.met.has(f))o.push(f)}return o}
/* talk to them: stand beside them and press Action, a line at a time, letting each be said; asked for help, it says yes (Action again) */
function brTalk(f){const P=E.P,d=D(f.x,f.y,P.x,P.y),R=E.ev('ABS.R');st.mode='npc-talk';
  if(d>R*.7){const sx=f.x+(P.x<f.x?-1:1)*1.1,sy=f.y+.4;return goTo(reach(sx,sy)?sx:f.x,reach(sx,sy)?sy:f.y,.4)}
  if(f.sayT>.6)return[0,0];/* still saying the last line */
  if(!E.ev(`talkFacing(${f.x},${f.y})`))return[(f.x-P.x)/(d||1)*.5,(f.y-P.y)/(d||1)*.5];/* turn to them first */
  const was=f.state,line=f.li;if(E.ev('actDo()')){if(was==='ask')log('he asks to be got out: yes');else if(f.say)log(`he says: "${f.say}"`)}return[0,0]}
/* get him out: lead him back to the abbey's front door at a pace he keeps up with, waiting when he falls behind; there he tells what he knows */
function brEscort(f){const P=E.P,d=D(f.x,f.y,P.x,P.y),[ex,ey]=E.ev('ABS.EXIT');
  if(f.state==='tell'){st.mode='npc-listen';if(f.say&&BR.heard!==f.say){BR.heard=f.say;log(`he tells: "${f.say}"`);(BR.hints||(BR.hints=[])).push(f.say)}return[0,0]}
  if(d>5){st.mode='npc-wait';return d>8?goTo(f.x,f.y,2):[0,0]}/* he's fallen behind: wait, or go back for him */
  st.mode='npc-lead';return goTo(ex,ey-2.5,1)}
function brDo(g,T){const P=E.P,W=E.W;st.goal=g.kind;
  if(g.kind==='npc'){const f=g.key;if(!/^(hiding|ask)$/.test(f.state)){g.done=1;if(f.state==='no')log('he stays hidden');return null}return brTalk(f)}
  if(g.kind==='escort'){const f=g.key;if(/^(saved|dead)$/.test(f.state)||f.state==='leave'){g.done=1;log(f.state==='dead'?'he died':'he is out');return null}return brEscort(f)}
  if(g.kind==='head'){const v=headStep();if(!v)g.done=1;return v}
  if(g.kind==='nest'){if(g.key.state!=='dormant'){g.done=1;return null}st.nbLog=0;return nestApproach(g.key)}
  if(g.kind==='wall'){const v=wallStep();if(!v)g.done=1;return v}
  if(g.kind==='bell'){const v=bellStep();if(!v)g.done=1;return v}
  if(g.kind==='tower'){const v=towerStep(T);if(!v){g.done=1;(BR.off||(BR.off=new Map())).set('tower',E.t+3)}return v}
  if(g.kind==='bush')return bushDo(g);
  if(g.kind==='crumble'){const c=g.key;if(c.gone||c.botOff>E.t){g.done=1;return null}const v=crumStep();if(!v)g.done=1;return v}
  if(g.kind==='climb'){const L=g.key;if(L.burn>0||L.burnt){g.done=1;return null}st.mode='climb';const a=E.ev('actTarget()');if(a&&a.k==='climb'&&D(L.cx,L.y+.9,P.x,P.y)<1.2){(BR.climbed||(BR.climbed=new Set())).add(L);g.done=1;log(L.out?'up the ladder and out':'up the ladder');E.ev('actDo()');return[0,0]}return goTo(L.cx,L.y+.9,.25)||[0,-1]}
  if(g.kind==='orb'||g.kind==='mana'||g.kind==='kit'||g.kind==='bombs'){const d=g.key;if(d.life<=0||!E.drops.includes(d)){g.done=1;return null}st.mode='pick-'+g.kind;return goTo(d.x,d.y,.2)}
  if(g.kind==='rainbow'){const v=rainbowStep(false);if(!v)g.done=1;return v}
  if(g.kind==='door'){const d=g.key;if(d.st!=='shut'||d.botOff>E.t){g.done=1;if(d.st!=='shut')log(`door open (${(E.t-g.t0).toFixed(0)} s)`);return null}const v=doorStep(d);if(!v)g.done=1;return v}
  if(g.kind==='chest'){const ch=g.key;if(E.furn[ch.ks[0]]!==E.ev('FT.CHEST')||ch.botOff>E.t){g.done=1;return null}return chestStep(ch)}
  if(g.kind==='look'){st.mode='explore';if(D(g.x,g.y,P.x,P.y)<1.2){const k=Math.floor(g.x)+Math.floor(g.y)*W;for(const j of[k,k-1,k+1,k-W,k+W])st.seen[j]=1;g.done=1;return null}/* stood at the edge of what it knows: it has looked */return goTo(g.x,g.y,.6)}
  if(g.kind==='search'){const p=g.key;if(p.done){g.done=1;return null}
    if(!p.in){st.mode='go-'+p.id;if(D(g.x,g.y,P.x,P.y)<.9){p.in=true;p.first=p.first??E.t;return[0,0]}/* at its threshold: in */return goTo(g.x,g.y,.3)}
    /* the nearest part of it not seen yet (held till it is seen) */
    if(g.at&&!g.burn&&D(g.at[0],g.at[1],P.x,P.y)<1.2){const k=Math.floor(g.at[0])+Math.floor(g.at[1])*W;for(const j of[k,k-1,k+1,k-W,k+W])st.seen[j]=1}/* stood at it: what is just beyond is seen */
    if(!g.at||(()=>{const k=Math.floor(g.at[0])+Math.floor(g.at[1])*W;return st.seen[k]&&!brOpen(k)})()&&!(g.burn)){g.at=null;g.burn=null;const L=brLeft(p);let bd=1e9;for(const k of L){const v=st.pf[k];if(v<bd){bd=v;g.at=[k%W+.5,((k/W)|0)+.5]}}
      if(!g.at&&p.room&&P.mana>35){const h=brHidden(p).filter(k=>!brFolk().some(f=>D(k%W+.5,((k/W)|0)+.5,f.x,f.y)<4)).sort((a,b)=>D(a%W+.5,((a/W)|0)+.5,P.x,P.y)-D(b%W+.5,((b/W)|0)+.5,P.x,P.y))[0];if(h!=null){g.burn=brPiece(h);g.bT0=E.t;const x=h%W+.5,y=((h/W)|0)+.5;g.at=[x,y]}}
      if(!g.at){p.done=true;log(`searched ${p.name} (${p.t.toFixed(0)} s in it)`);g.done=1;return null}}
    if(g.burn){/* set it alight from within the flame's reach, then on (it burns down on its own; what it hid comes out) */const[x,y]=g.at;st.mode='search-burn';
      if(g.burn.some(k=>E.fburn[k]>0)||!E.solid[g.burn[0]]||E.t-g.bT0>8){for(const k of g.burn)BR.tried.add(k);g.at=null;g.burn=null;return[0,0]}
      if(D(x,y,P.x,P.y)<E.flameR()*.7&&E.losClear(P.x,P.y,x,y)){if(P.weapon==='sword'&&!(P.swordT>0))E.ev('swapWeapon()');aimAt(x,y);E.setBurn(true);return[0,0]}return goTo(x,y,E.flameR()*.6)}
    st.mode='search';return goTo(g.at[0],g.at[1],.8)}
  return null}
/* the stone chests: lean on one from its nearest open side till the lid goes */
function chestStep(ch){const P=E.P;{const a=E.ev('actTarget()');if(a&&a.k==='chest'){log('opened a chest');E.ev('actDo()');return[0,0]}}/* a wooden one: Action */const sides=[[ch.x+1,ch.y+1.45,0,-1],[ch.x+1,ch.y-.45,0,1],[ch.x-.45,ch.y+.5,1,0],[ch.x+2.45,ch.y+.5,-1,0]].filter(([x,y])=>!E.solid[Math.floor(x)+Math.floor(y)*E.W]&&reach(x,y));const sd=sides.sort((a,b)=>pd(a[0],a[1])-pd(b[0],b[1]))[0];if(!sd)return null;
  if(st.chest!==ch){st.chest=ch;st.chestT=E.t;log('a stone chest: shoving its lid off')}if(E.t-st.chestT>25){ch.botOff=E.t+120;st.chest=null;log('can\'t get that chest open: leaving it');return null}st.mode='crypt-chest';return D(sd[0],sd[1],P.x,P.y)<.35?[sd[2],sd[3]]:goTo(sd[0],sd[1],.1)}
/* ---- a brush with the dead: fight or walk on, decided once and held a while. Fight what stands in the way (a boss always); a crowd, or
   anything off to the side, is walked past, burned as it comes into reach ---- */
function brMeet(T){if(T.some(q=>INWAY_BOSS.has(q.kind)))BR.bossT=E.t;const P=E.P,near=T.filter(q=>D(q.x,q.y,P.x,P.y)<9&&(q.kind!=='strider'||D(q.x,q.y,P.x,P.y)<2.5));if((P.sink||0)>.05){burnNear(T);return null}/* sinking: no stopping to fight, keep on for firm ground */if(!near.length){BR.enc=null;return null}
  const boss=near.some(q=>INWAY_BOSS.has(q.kind)),dn=near.filter(q=>q.kind==='ghoul'&&D(q.x,q.y,P.x,P.y)<4.5).length,crowd=dn>=3||dn>=2&&P.hp<P.max*.5;
  let e=BR.enc;if(!e||E.t>e.until||crowd&&!boss&&e.mode==='fight'){const way=near.some(q=>inWay(q)),mode=boss?'fight':crowd?'pass':way?'fight':'pass';
    if(!e||e.mode!==mode)log(mode==='fight'?`fighting what's in the way (${near.length} in sight)`:crowd?`${dn} of the dead close: walking on through them`:'walking on past them');e=BR.enc={mode,until:E.t+(mode==='fight'?6:3)}}
  pickWeapon(T,true);if(e.mode==='fight'){const v=engage(near,9,null,1);if(v)return v}burnNear(T);return null}
/* walking on through them: the goal's heading, bent off anything right on us */
function brPass(v,T){const P=E.P;if(!v||!(v[0]||v[1]))return v;let vx=v[0]*1.5,vy=v[1]*1.5;for(const q of T){const ex=P.x-q.x,ey=P.y-q.y,e=Math.hypot(ex,ey);if(e<1.4&&e>.01){vx+=ex/e*.6;vy+=ey/e*.6}}return steer(vx,vy)}
function brStep(T,dt){const P=E.P;
  /* a boost (or a bottle, or a kit) right by it, even mid-fight: taken on the way, burning what's near */
  if(!E.ev('P.onShell')){const v=pickStep(T,0);if(v)return BR.enc?brPass(v,T):v}
  /* a boss's own ground (the bog's tower): its module times its own moves round the boss, so no stopping for lesser fights on the way */
  if(!(BR.goal&&!BR.goal.done&&BR.goal.kind==='tower')){const v=brMeet(T);if(v)return v}
  /* up on a raised floor of the boss's tower: the map's tiles below don't apply up here, so nothing but the tower's own moves and the fight */
  {const tw=E.ev('typeof bogTowers!=="undefined"&&bogTowers[0]');if(tw&&E.ev('P.onShell')===tw){const v=towerStep(T);if(v)return v;st.mode='tower-top';const P=E.P,q=T.find(q=>q.kind==='great dragonfly');
    /* perched at its level (on the rail): straight at it across the roof and burn it; flying: hold the middle of the roof, burning what comes in reach */
    if(q&&q.open){const d=D(q.x,q.y,P.x,P.y);aimAt(q.x,q.y);if(d<E.flameR()*.8){if(P.weapon==='sword'&&!(P.swordT>0))E.ev('swapWeapon()');E.setBurn(true)}if(d>Math.max(1.6,(q.reach||1)+.2)&&walkable(P.x+(q.x-P.x)/d*.6,P.y+(q.y-P.y)/d*.6,P.x,P.y))return[(q.x-P.x)/d,(q.y-P.y)/d];return[0,0]}
    burnNear(T);const[cx,cy]=E.ev('towerC')(tw),d=D(cx,cy,P.x,P.y);return d>1.5&&walkable(P.x+(cx-P.x)/d*.6,P.y+(cy-P.y)/d*.6,P.x,P.y)?[(cx-P.x)/d*.6,(cy-P.y)/d*.6]:[0,0]}}
  /* a glance round on first stepping into a room, or when the music turns (no walking off to look) */
  if(st.cue&&!st.cue.br){st.cue.br=1;st.cue.until=0;if(!T.some(q=>D(q.x,q.y,P.x,P.y)<7)){BR.glance=E.t+1;BR.gA=P.aim||0}}
  if(BR.glance>E.t&&!T.some(q=>D(q.x,q.y,P.x,P.y)<5)){st.mode='glance';P.aim=(P.aim||0)+.09;window.BOTAIM=P.aim;st.cAim=P.aim;return[0,0]}
  if(st.hunt&&E.t-st.hunt.t<7){const v=cueStep(T);if(v)return v}/* the head's rumble: brace on open ground */
  /* the tank nearly dry mid-fight with a bottle close by, or an orb right here: take it now */
  if(P.mana<12&&E.ev('manaOn()')){const fc=E.drops.filter(d=>d.kind==='mana'&&d.life>0&&kd(d)&&reach(d.x,d.y)).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y))[0];if(fc&&pd(fc.x,fc.y)<12){st.mode='pick-mana';burnNear(T);return brPass(goTo(fc.x,fc.y,.2),T)}}
  for(let i=0;i<3;i++){const g=brChoose();if(!g)break;const v=brDo(g,T);if(!v&&E.t-g.t0<.05)(BR.off||(BR.off=new Map())).set(g.key,E.t+5);if(v){const l=Math.hypot(v[0],v[1]);if(l>.1){BR.goV=[v[0]/l,v[1]/l];BR.goT=E.t}return BR.enc?brPass(v,T):v}BR.goal=null;BR.cT=-9}
  /* nothing left it knows of: walk back through the places seen longest ago (the head moves about) */
  return patrolStep('nothing left to search')}
window.BRCANDS=()=>brCands().slice(0,12).map(c=>[c.kind,brName(c),+c.sc.toFixed(0)]);window.BOTREPORT=()=>{if(!BR.pl)return null;const pl=BR.pl.filter(p=>p.t>0).sort((a,b)=>a.first-b.first);const ob=[...(st.orbs||[])],MF=mudFn(),G=window.__CY&&window.__CY.gard&&window.__CY.gard(),lf=ob.filter(d=>E.drops.includes(d)&&d.life>0);return{orbs:[ob.length,lf.length],orbsLeft:lf.map(d=>{const k=Math.floor(d.x)+Math.floor(d.y)*E.W;return[+d.x.toFixed(0),+d.y.toFixed(0),reach(d.x,d.y)?+pd(d.x,d.y).toFixed(0):'no way',G&&G.wet&&G.wet[k]?'water':MF&&MF(k)?'mud':'']}),t:+BR.tot.toFixed(0),out:+BR.out.toFixed(0),known:BR.pl.filter(p=>p.tiles.some(k=>st.seen[k])).length,searched:BR.pl.filter(p=>p.done&&p.in).length,of:BR.pl.length,places:pl.map(p=>[p.id,p.name,+p.t.toFixed(0),+p.first.toFixed(0),p.done?1:0])}};
/* one report per map walked, kept across the change of map (each map starts a fresh bot that knows nothing of it) */
{const nm=E.ev('TWM')?'Bog tower (inside)':E.ev('CRM')?'Flooded abbey':window.CRAGFORCE?'Bog':window.FORESTFORCE?'Forest':'Level 1';(window.BOTRUNS||(window.BOTRUNS=[])).push({map:nm,rep:window.BOTREPORT,log:st.evt})}
const want0=v=>{window.BOTMODE=st.mode;return v};
window.BOT=dt=>{const P=E.P;if(E.setBurn)E.setBurn(false);if(E.state!=='play')return null;if(P.tired>=60&&P.kits>0&&E.ev('tireTonic()'))log(`tired: drank a tonic (${P.kits} left)`);/* as a player would from the pause panel */if(P.smoke){if(P.tired<=0||E.ev('cndFoeNear(P.x,P.y,6)'))E.ev('pipeStop()');return[0,0]}if(P.tired>=30&&E.ev('!cndFoeNear(P.x,P.y,6)&&pipeTry()')){log(`sat down: smoking his pipe (exhaustion ${P.tired.toFixed(0)})`);return[0,0]}if(!P.gheld&&st.wasHeld){st.wasHeld=0;log(`tore free (hp ${P.hp.toFixed(1)})`)}if(P.gheld){if(!st.wasHeld){st.wasHeld=1;log(`grabbed by a ghoul (hp ${P.hp.toFixed(1)}, exhaustion ${(P.tired||0).toFixed(0)})`)}if(bombRule(threats()))return[0,0];st.ghs=(st.ghs||0)+1;return st.ghs%10<5?[1,0]:[-1,0]}/* held by a ghoul: shake free */
  if(P.tongued){if(!st.wasTg){st.wasTg=1;log(`tongued by the head (hp ${P.hp.toFixed(1)}): shaking free`)}st.ghs=(st.ghs||0)+1;return st.ghs%10<5?[1,0]:[-1,0]}if(st.wasTg&&!P.tongued){st.wasTg=0;log(`off the tongue (hp ${P.hp.toFixed(1)})`)}
  if(window.DBGSTUCK){const m=st.dbgM||(st.dbgM={x:P.x,y:P.y,t:E.t});if(D(m.x,m.y,P.x,P.y)>.5){st.dbgM={x:P.x,y:P.y,t:E.t}}else if(E.t-m.t>6&&!m.done){m.done=1;const f=st.field,W=E.W,k=Math.floor(P.x)+Math.floor(P.y)*W;log('STUCK '+JSON.stringify({p:[P.x.toFixed(2),P.y.toFixed(2)],mode:st.mode,want:st.want,sink:P.sink,stk:P.stk,hop:P.hopT,fkey:st.fkey,fk:f&&f[k],me:st.bwP&&[st.bwP[2*k],st.bwP[2*k+1]],A:st.bwA&&st.bwA[k].toString(2),nb:f&&[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>{const n=k+a+b*W;return[a,b,f[n]>1e8?'X':+f[n].toFixed(0),st.bwP&&+st.bwP[2*n].toFixed(2),st.bwP&&+st.bwP[2*n+1].toFixed(2)]}),last:st.lastV}))}}
  if(window.DBGRING){const ob=st.fOB||(st.fOB=E.ev('bogOnBoard'));const r=st.ring||(st.ring=[]);const inw=!!E.ev('gard&&gard.wet&&gard.wet[Math.floor(P.x)+Math.floor(P.y)*W]')&&!ob(P.x,P.y);r.push([E.t.toFixed(2),P.x.toFixed(2),P.y.toFixed(2),st.mode,ob(P.x,P.y)?1:0,(P.hopT||0).toFixed(2),inw?1:0,P.fly?1:0]);if(r.length>40)r.shift();if(inw&&!st.wasIn){log('RING '+JSON.stringify(r.slice(-30)))}st.wasIn=inw}
  if(P.hopT>.1&&(st.fOB||(st.fOB=E.ev('bogOnBoard')))(P.x,P.y)){st.dodgeT=0;const h=boardPt(P.x,P.y);st.mode='edge';if(h&&D(h[0],h[1],P.x,P.y)>.05){const dx=h[0]-P.x,dy=h[1]-P.y,l=Math.hypot(dx,dy);return[dx/l,dy/l]}return[0,0]}/* pushing at a raised plank's edge: back to the middle of the planks before it drops into the pool */
  if(brainMap()&&(E.ev('P.lad')||E.ev('DTR.on')||E.ev('typeof dfCine!=="undefined"&&!!dfCine'))){st.mode='wait';return want0([0,0])}/* on a ladder, going through a door, or a scene playing */
  look();cndStep();
  if(D(P.x,P.y,st.last[0],st.last[1])<.01)st.stuckT+=dt;else st.stuckT=0;st.last=[P.x,P.y];
  /* a lip holds you and a push of LDG_PUSH takes you over it: lean into one only when going down it is the way (the path's field says it's nearer from below); otherwise slide along it, as a player would, instead of hopping off and walking all the way back round */
  const lipGuard=v=>{if(!v||!(v[0]||v[1])||!st.ldgOk||P.drop||P.stagger>0)return v;const W=E.W,cx=Math.floor(P.x),cy=Math.floor(P.y),b=cx+cy*W,f=st.fUseT===E.t&&st.field;const dn=q=>q!==b&&st.ldgOk(b,q)===2&&!(f&&f[q]<f[b]);let[x,y]=v;
    if(x&&dn(Math.floor(P.x+Math.sign(x)*.3)+cy*W))x=0;if(y&&dn(cx+Math.floor(P.y+Math.sign(y)*.5)*W))y=0;if(x===v[0]&&y===v[1])return v;if(!x&&!y){/* both ways lean off: step back onto the tile's middle */const dx=cx+.5-P.x,dy=cy+.5-P.y,l=Math.hypot(dx,dy);return l>.05?[dx/l,dy/l]:[0,0]}const l=Math.hypot(x,y);return[x/l,y/l]};
  if(st.ldgK!==E.ev('LDG')){st.ldgK=E.ev('LDG');st.ldgOk=st.ldgK?E.ev('ldgOk'):null}
  const want=v0=>{const v=lipGuard(v0);st.want=!!(v&&(v[0]||v[1]));if(st.want&&!st.mode.startsWith('fight'))st.goV=[v[0],v[1]]/* which way we're headed: a ghoul ahead on it is in the way */;window.BOTMODE=st.mode;return v};
  if(st.nudge>0){st.nudge-=dt;return st.nudgeV}
  // stuck: no real progress over a few seconds while trying to move (catches jittering on stairs/rails too)
  if(!st.win||E.t-st.win.t>2.5){if(st.win&&st.wantN>.7&&D(P.x,P.y,st.win.x,st.win.y)<.6){st.stuckN=(st.stuckN||0)+1;const a=Math.random()*6.283;st.nudge=.6+st.stuckN*.2;st.nudgeV=[Math.cos(a),Math.sin(a)];st.fT=-9;st.win={t:E.t,x:P.x,y:P.y};st.wantN=0;return st.nudgeV}if(st.win&&D(P.x,P.y,st.win.x,st.win.y)>=.6)st.stuckN=0;st.win={t:E.t,x:P.x,y:P.y};st.wantN=0;st.wantC=0}
  st.wantC=(st.wantC||0)+1;st.wantN=((st.wantN||0)*(st.wantC-1)+(st.want?1:0))/st.wantC;
  if(st.stuckT>1.5&&st.want){st.stuckT=0;let a=Math.random()*6.283;for(let i=0;i<12&&!walkable(P.x+Math.cos(a)*.8,P.y+Math.sin(a)*.8,P.x,P.y);i++)a=Math.random()*6.283;st.nudge=.5;st.nudgeV=[Math.cos(a),Math.sin(a)];st.fT=-9;return st.nudgeV}
  look();ears(1/60);
  if(brainMap()){{const v=footStep();if(v){const r=want(v);if(st.noWant){st.noWant=0;st.want=false}return r}}{const v=slitStep();if(v)return want(v)}}/* staying alive: the ground under it */
  st.hT=(st.hT||0)+1;{const g=wallGap(P.x,P.y);if(g<.3)st.hN=(st.hN||0)+1;if(g<.75)st.hN2=(st.hN2||0)+1;const hm=st.hm||(st.hm={}),md=st.mode.split('-')[0],e=hm[md]||(hm[md]=[0,0]);e[0]++;if(g<.75)e[1]++}/* time spent scraping a wall */const T=threats();
  if(brainMap())brTick(dt,T);/* where the time goes, whatever it is doing */
  if(brainMap()){const tw=E.ev('typeof bogTowers!=="undefined"&&bogTowers[0]');if(tw&&E.ev('P.onShell')===tw&&((tw.lv??2)<2||E.ev('TWR_CUT')&&E.P.y-tw.y>E.ev('TWR.RC')/16-.6)){const v=towerStep(T);if(v)return want(v)}}/* up inside the bog tower's shell: nothing reaches you there, so no dodging out of it */
  gearTick(T);{const v=dragonStep(T);if(v)return want(v)}
  {const dg=dodge(T,brainMap()&&BR.goV&&E.t-BR.goT<1?BR.goV:null);if(dg)return want(dg)}
  bombRule(T);
  if(O.survive)return want(survive(T));
  // ---- the crypt (watch mode): wade every passage; burn ghouls and bugs that come in reach, backing off a ghoul that gets close; when all is seen, start over
  // ---- the crypt: the shared fight, then its own goals (the stone chests, the orbs they and the flooded halls leave), then wade every passage
  if(brainMap()){const n=E.nests.find(n=>n.state==='active'&&isNest(n)&&D(n.fx,n.fy,E.P.x,E.P.y)<30);if(n)return want(nestFight(n,T))}/* a nest it has woken: that fight first */
  /* the monastery: the brain (BOTOPT.old: the old way, a list of wants weighed afresh every frame, kept to compare runs against) */
  if(brainMap()){const v=brStep(T,dt);if(v){st.idleT=null;return want(v)}st.mode='idle';if(st.idleT==null)st.idleT=E.t;
    /* boxed in, as its map of the ground has it (a pocket by a ledge or a platform's steps): feel round the edges a direction at a time, as a player would push at them */
    if(E.t-st.idleT>2){reach(P.x,P.y);let n=0;for(const v of st.pf)if(v<1e8&&++n>=40)break;if(n<40){st.boxA=(st.boxA??0);if(st.mode!=='boxed'&&st.mode!=='stuck')st.boxN=0;if(st.boxN>=16){/* two turns round every way and still in: a real trap in the ground, say so once and stand, not circle */if(st.mode!=='stuck')log(`stuck in a pocket (${n} tiles) at ${P.x.toFixed(1)},${P.y.toFixed(1)}: no way out`);st.mode='stuck';st.pk=-1;return want([0,0])}if(!st.boxT||E.t-st.boxT>.7){st.boxT=E.t;st.boxA=(st.boxA+3)%8;st.boxN++;if(st.mode!=='boxed')log(`boxed in (${n} tiles): pushing at the edges`)}st.mode='boxed';st.pk=-1;const a=st.boxA*Math.PI/4;return want([Math.cos(a),Math.sin(a)])}}else if(E.t-st.idleT>8&&!st.idleLog){st.idleLog=1;reach(P.x,P.y);let n=0;for(const v of st.pf)if(v<1e8)n++;const px=Math.floor(P.x),py=Math.floor(P.y),g=[];for(let y=py-3;y<=py+3;y++){let r='';for(let x=px-6;x<=px+6;x++)r+=x===px&&y===py?'@':E.isSolid(x,y)?'#':st.pf[x+y*E.W]<1e8?'.':'?';g.push(r)}log(`idle 8 s at (${P.x.toFixed(1)},${P.y.toFixed(1)}): ${n} tiles reachable; wants ${JSON.stringify(brCands().slice(0,5).map(c=>[c.kind,+c.sc.toFixed(0)]))}; round it ${g.join('|')}`)}/* nothing to do and nowhere to go: say why, once */return want([0,0])}
  if(E.ev('CRM')){
    {const v=pickStep(T,0);if(v)return want(v)}
    {const v=rainbowStep(T.some(q=>D(q.x,q.y,P.x,P.y)<9));if(v)return want(v)}
    /* a crowd of the dead on it (or two with its life low): no standing to fight, it burns what is in reach and keeps on for the way out
       (the bell, the opened wall, the head); only a boss is still fought */
    const dn=T.filter(q=>q.kind==='ghoul'&&D(q.x,q.y,P.x,P.y)<4.5).length,crowd=dn>=3||dn>=2&&P.hp<P.max*.5;if(crowd&&!st.crowd)log(`${dn} of the dead on me: breaking off for the way out`);st.crowd=crowd;
    pickWeapon(T,true);{const v=crowd?engage(T.filter(q=>q.kind!=='ghoul'),9,null,1):engage(T,9,null,1);if(v)return want(v)}if(crowd)burnNear(T);
    {const v=headStep();if(v)return want(v)}
    if(crowd){const v=bellStep()||wallStep();if(v)return want(v)}
    {const v=pickStep(T,1);if(v)return want(v)}
    {const v=wallStep();if(v)return want(v)}
    {const v=cueStep(T);if(v)return want(v)}
    {const v=doorStep()||crumStep();if(v)return want(v)}
    {const v=bellStep();if(v)return want(v)}
    {const FTC=E.ev('FT.CHEST'),ch=(E.ev('L1.chests')||[]).filter(c=>E.furn[c.ks[0]]===FTC&&c.ks.some(k=>st.seen[k])&&!(c.botOff>E.t)).sort((a,b)=>pd(a.x+1,a.y+.5)-pd(b.x+1,b.y+.5))[0];/* the chests it has seen */
      if(ch){const sides=[[ch.x+1,ch.y+1.45,0,-1],[ch.x+1,ch.y-.45,0,1],[ch.x-.45,ch.y+.5,1,0],[ch.x+2.45,ch.y+.5,-1,0]].filter(([x,y])=>!E.solid[Math.floor(x)+Math.floor(y)*E.W]&&reach(x,y));const sd=sides.sort((a,b)=>pd(a[0],a[1])-pd(b[0],b[1]))[0];
        if(sd){if(st.chest!==ch){st.chest=ch;st.chestT=E.t;log('a stone chest: shoving its lid off')}if(E.t-st.chestT>25){ch.botOff=E.t+120;st.chest=null;log('can\'t get that chest open: leaving it')}st.mode='crypt-chest';return want(D(sd[0],sd[1],P.x,P.y)<.35?[sd[2],sd[3]]:goTo(sd[0],sd[1],.1))}}}/* the chests that hide upgrades */
    {const v=exploreStep('wading the crypt')||patrolStep('seen it all');if(v)return want(v)}st.mode='idle';return want([0,0])}
  // ---- boss test: wake it with a sac, wait at a chandelier's bracket, drop it on the body, finish the bare flesh, burn sacs when the millipedes turn
  // in Level 1 this takes over once the four wings are clear and the hall doors have opened
  if(E.BF&&(E.BOSSM||(E.KEEPM?bossReady():(E.BF.open&&!E.BF.openT)))){const BF=E.BF,sacs=BF.sacs.filter(q=>!q.gone),c=E.cents.find(q=>q.queen&&!q.dead);
    const burnAt=(x,y,r)=>{if(D(x,y,P.x,P.y)<(r||2)){P.aim=Math.atan2(y-P.y,x-P.x);E.setBurn(true);return[0,0]}return goTo(x,y,(r||2)-.4)};
    const near=(arr)=>{let b=null,bd=1e9;for(const q of arr){const d=D(q.x,q.y,P.x,P.y);if(d<bd){bd=d;b=q}}return b};
    if(BF.state==='quiet'&&sacs.length){if(st.mode!=='boss-wake')log('burning a sac to wake it');st.mode='boss-wake';return want(burnAt(sacs[0].x,sacs[0].y))}
    if(c&&c.downed){if(st.mode!=='boss-finish')log('it collapsed: going to its head');st.mode='boss-finish';
      // plan round the collapsed body: every tile its body (not the head) covers is a wall, and so is the hole; aim for any free tile beside the head
      const W=E.W,H=E.H,h=c.segs[0],rB=(c.sz||1)*.95+.45;
      if(!st.finF||E.t-st.finT>1){st.finT=E.t;const blk=new Uint8Array(W*H);for(let i=1;i<c.segs.length;i++){const s=c.segs[i];for(let y=Math.floor(s.y-rB-1);y<=s.y+rB+1;y++)for(let x=Math.floor(s.x-rB-1);x<=s.x+rB+1;x++){if(x<0||y<0||x>=W||y>=H)continue;if(Math.hypot(x+.5-s.x,y+.5-s.y)<rB)blk[x+y*W]=1}}
        const bad=(x,y)=>x<0||y<0||x>=W||y>=H||E.isSolid(x,y)||blk[x+y*W]||(typeof bfHoleIn==='function'&&bfHoleIn(x+.5,y+.5,.2));
        const f=new Int32Array(W*H).fill(1e9),q=[];for(let y=Math.floor(h.y-3);y<=h.y+3;y++)for(let x=Math.floor(h.x-3);x<=h.x+3;x++){if(bad(x,y)||Math.hypot(x+.5-h.x,y+.5-h.y)>2.1)continue;f[x+y*W]=0;q.push(x+y*W)}
        for(let qi=0;qi<q.length;qi++){const k=q[qi],x=k%W,y=(k/W)|0;for(const[a,bb]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+bb,j=nx+ny*W;if(bad(nx,ny)||f[j]<1e9)continue;f[j]=f[k]+1;q.push(j)}}st.finF=f}
      const f=st.finF,px=Math.floor(P.x),py=Math.floor(P.y),k0=px+py*W;if(f[k0]===0||D(h.x,h.y,P.x,P.y)<2)return want(goTo(h.x,h.y,.5));
      let best=null,bv=f[k0];for(const[a,bb]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=px+a+(py+bb)*W,v=f[n]+(a&&bb?.4:0);if(a&&bb&&(f[px+a+py*W]>=1e9||f[px+(py+bb)*W]>=1e9))continue;if(v<bv){bv=v;best=[px+a+.5,py+bb+.5]}}
      if(!best)return want(goTo(h.x,h.y,.5));const dx=best[0]-P.x,dy=best[1]-P.y,l=Math.hypot(dx,dy)||1;return want([dx/l,dy/l])}
    if(c&&!c.segs.some(q=>q.hidden)){const h=c.segs[0],tl=c.segs[c.segs.length-1],sz=c.sz||1,hv=[Math.cos(c.heading),Math.sin(c.heading)],stun=c.stunT>0;
      // how dangerous is standing at (x,y) right now: in front of the head within lunge reach, in a telegraphed strike lane, by the tail, against the body, in a corner, in a crowd
      const danger=(x,y)=>{let v=0;if(!stun){const dx=x-h.x,dy=y-h.y,d=Math.hypot(dx,dy)||.01;{const mx=h.x+hv[0]*1.5*sz,my=h.y+hv[1]*1.5*sz,dm=D(x,y,mx,my);if(dm<2.8)v+=(2.8-dm)*70}if(d<8){const front=(dx*hv[0]+dy*hv[1])/d;v+=(8-d)*(8-d)*(front>.2?1.6:.8)}
          if(c.atk&&c.atk.ph!=='rec'){const ca=Math.cos(c.atk.a),sa=Math.sin(c.atk.a),al=dx*ca+dy*sa,pe=Math.abs(-dx*sa+dy*ca);if(al>-1.5&&al<8.5&&pe<3.4)v+=90*(3.4-pe)}
          const dt=D(x,y,tl.x,tl.y);if(dt<6)v+=(6-dt)*(6-dt)*(c.tail?6:2.5)}
        for(const sg of c.segs){if(sg.hidden)continue;const ds=D(x,y,sg.x,sg.y);if(ds<1.6*sz+1)v+=(1.6*sz+1-ds)*(1.6*sz+1-ds)*3}
        let wl=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(E.isSolid(Math.floor(x+a*1.2),Math.floor(y+b*1.2)))wl++;v+=wl*.6;
        let mc=0;for(const m of E.mites)if(!m.dead&&Math.abs(m.x-x)<1.6&&Math.abs(m.y-y)<1.6)mc++;v+=mc*.5;return v};
      // pick the step (or standing still) that best trades getting toward the goal against danger
      const safeMove=(gx,gy,w)=>{let best=[0,0],bs=-D(P.x,P.y,gx,gy)*(w||1)-danger(P.x,P.y);for(let a=0;a<16;a++){const an=a/16*6.283,vx=Math.cos(an),vy=Math.sin(an),qx=P.x+vx*.9,qy=P.y+vy*.9;if(!walkable(qx,qy,P.x,P.y)||!walkable(P.x+vx*.45,P.y+vy*.45,P.x,P.y))continue;
          const sc=-D(qx,qy,gx,gy)*(w||1)-danger(qx,qy);if(sc>bs){bs=sc;best=[vx,vy]}}return best};
      // pinned (in danger and barely moving): shove through the body toward the middle of the hall; holding into it squeezes you under
      {if(!st.pinP||E.t-st.pinT>.8){const mv=st.pinP?D(st.pinP[0],st.pinP[1],P.x,P.y):9;st.pinned=mv<.6&&danger(P.x,P.y)>40;st.pinP=[P.x,P.y];st.pinT=E.t}
        if((st.pinned||P.squeeze>0)&&!stun&&!c.downed){const g=BF.g,mx=g.x+g.w/2,my=(g.y+112)/2,dx=mx-P.x,dy=my-P.y,l=Math.hypot(dx,dy)||1;if(st.mode!=='boss-squeeze')log('cornered: squeezing under the body');st.mode='boss-squeeze';return want([dx/l,dy/l])}}
      // its mouth is right on me: sidestep across its path (it turns wide), toward the side with more room, rather than run straight ahead of it
      if(!stun&&!c.downed&&!c.agony){const dh=D(h.x,h.y,P.x,P.y),fx=(P.x-h.x)/(dh||1),fy=(P.y-h.y)/(dh||1),face=fx*hv[0]+fy*hv[1];if(dh<3.4*sz&&face>.35){const px=-hv[1],py=hv[0];let best=null,bv=-1e9;for(const sd of[1,-1]){const vx=px*sd*.85+fx*.5,vy=py*sd*.85+fy*.5,l=Math.hypot(vx,vy),qx=P.x+vx/l*1.2,qy=P.y+vy/l*1.2;if(!walkable(qx,qy,P.x,P.y))continue;const v=-danger(qx,qy);if(v>bv){bv=v;best=[vx/l,vy/l]}}if(best){st.mode='boss-dodge';return want(best)}}}
      // stunned: go and burn the bare flesh
      if(stun){const f=c.segs.filter(q=>q.flesh&&!q.hidden&&(!q.burnt||E.BF.chand.every(h=>h.state==='down'))).sort((a,b)=>D(a.x,a.y,P.x,P.y)-D(b.x,b.y,P.x,P.y))[0];if(f&&flameClear(P.x,P.y,f.x,f.y)){st.mode='boss-hit';const d=D(f.x,f.y,P.x,P.y);if(d>2.4)return want(safeMove(f.x,f.y,3));P.aim=Math.atan2(f.y-P.y,f.x-P.x);window.BOTAIM=P.aim;E.setBurn(true);return want([0,0])}}
      // drop a chandelier: the head is coming in under it (the body trails through for seconds) or the body is under it, I'm at its rope, and standing here a moment is survivable
      // time the drop: the rope burns ~1.3 s, the chandelier slips and hangs ~.55 s, then falls ~.35 s (about 2.2 s in all), and the body trails the head's path for ~3 s, so drop when the head's line passes under it within reach (or just has), or the front half of the body is under it now; the head itself only glances
      for(const ch of BF.chand){if(ch.state!=='up')continue;const rx=ch.x-h.x,ry=ch.y-h.y,al=rx*hv[0]+ry*hv[1],pe=Math.abs(-rx*hv[1]+ry*hv[0]),coming=al>-2&&al<6&&pe<1.9,n2=c.segs.length,body=c.segs.some((q,qi)=>qi<n2*.55&&D(q.x,q.y,ch.x,ch.y)<1.8);
        if((coming||body)&&D(ch.bx,ch.by,P.x,P.y)<2.4&&danger(P.x,P.y)<45){if(st.mode!=='boss-rope')log(`burning a rope (${body?'body under':'head coming'})`);st.mode='boss-rope';P.aim=Math.atan2(ch.by-P.y,ch.bx-P.x);window.BOTAIM=P.aim;E.setBurn(true);return want([0,0])}}
      // the millipedes have turned: burn a nearby sac if it's safe to get to
      if(BF.mode==='attack'&&sacs.length&&BF.scatterT<=0){const sc=near(sacs);if(sc&&D(sc.x,sc.y,P.x,P.y)<9&&danger(sc.x,sc.y)<20){st.mode='boss-sac';if(D(sc.x,sc.y,P.x,P.y)<2){P.aim=Math.atan2(sc.y-P.y,sc.x-P.x);E.setBurn(true);return want(safeMove(P.x,P.y,0))}return want(safeMove(sc.x,sc.y,2))}}
      // a crowd on me: bomb it
      {let cn=0;for(const m of E.mites)if(!m.dead&&D(m.x,m.y,P.x,P.y)<3)cn++;if(cn>=10&&bombOk()){E.dropBomb();st.bombT=E.t}}
      // loot: crates and useful drops in the hall are worth a run when getting there isn't suicidal
      {let lb=null,ld=16;
        for(const d of [...E.crates,...E.drops,...(E.rainbows||[])]){const e=D(d.x,d.y,P.x,P.y);if(e>=ld||danger(d.x,d.y)>60||!reach(d.x,d.y))continue;ld=e;lb=d}
        if(lb){if(st.mode!=='boss-loot')log(`grabbing ${lb.kind||'a crate'}`);st.mode='boss-loot';return want(ld<1.6?goTo(lb.x,lb.y,.2):safeMove(lb.x,lb.y,2.5))}}
      // carve: live (unburnt) flesh is showing, so work it from the safest spot in flame reach; only go back to the chandeliers when there's none left
      {const R=E.flameR(),open=BF.chand.every(q=>q.state==='down'),live=c.segs.filter(q=>q.flesh&&!q.hidden&&(!q.burnt||open));
        const tot=live.reduce((s,q)=>s+(q.fhp==null?100:q.fhp),0);if(st.cvHP==null||tot<st.cvHP-1){st.cvHP=tot;st.cvT=E.t}if(E.t-st.cvT>10){st.cvOff=E.t+8;st.cvT=E.t+8;st.cvHP=null}
        if(live.length&&!c.agony&&!(st.cvOff>E.t)){let bs=1e9,bspot=null,bgo=null;for(const f of live){for(const rr of[R*.65,R*.85])for(let a=0;a<16;a++){const an=a/16*6.283,gx=f.x+Math.cos(an)*rr,gy=f.y+Math.sin(an)*rr;if(!walkable(gx,gy,gx,gy)||!flameClear(gx,gy,f.x,f.y))continue;const dg=danger(gx,gy);if(dg>75)continue;const s2=dg*.7+D(gx,gy,P.x,P.y)*1.2;if(s2<bs){bs=s2;bspot=f;bgo=[gx,gy]}}}
          if(bspot){const df=D(bspot.x,bspot.y,P.x,P.y);if(st.mode!=='boss-carve')log('carving at exposed flesh');st.mode='boss-carve';
            if(df<R*.92&&flameClear(P.x,P.y,bspot.x,bspot.y)){P.aim=Math.atan2(bspot.y-P.y,bspot.x-P.x);window.BOTAIM=P.aim;E.setBurn(true);return want(danger(P.x,P.y)>55?safeMove(bgo[0],bgo[1],.6):[0,0])}
            return want(safeMove(bgo[0],bgo[1],2))}}}
      // ambush: wait at a rope the centipede has to come under to reach me, safe to stand at, not too far
      const up=BF.chand.filter(q=>q.state==='up');let goal=null;if(up.length){let bs=1e9;for(const ch of up){const gx=ch.bx+(ch.bx<ch.x?.6:-.6),gy=ch.by,detour=D(h.x,h.y,ch.x,ch.y)+D(ch.x,ch.y,gx,gy)-D(h.x,h.y,gx,gy),s2=D(gx,gy,P.x,P.y)*.8+danger(gx,gy)*2+detour*1.2;if(s2<bs){bs=s2;goal=[gx,gy]}}}
      if(!goal){const a=Math.atan2(P.y-h.y,P.x-h.x);goal=[P.x+Math.cos(a)*3,P.y+Math.sin(a)*3]}
      st.mode=danger(P.x,P.y)>20?'boss-evade':'boss-wait';return want(safeMove(goal[0],goal[1],1.2))}
    else if(BF.state==='fight'&&sacs.length&&BF.mode==='attack'){const sc=near(sacs);if(sc){st.mode='boss-sac';return want(burnAt(sc.x,sc.y))}}}
  if(E.KEEPM){const k=E.drops.find(d=>d.kind==='key'&&d.life>0&&kd(d));if(k){if(st.mode!=='key')log('the key: picking it up');st.mode='key';return want(goTo(k.x,k.y,.2))}
    if(P.key&&E.GATE&&E.GATE.gd){const d=E.GATE.gd,x=d.horiz?d.x+d.w/2:d.x+.5,y=d.horiz?d.y+1.3:d.y+d.w/2;if(st.mode!=='garden')log('taking the key to the garden doors');st.mode='garden';return want(goTo(x,y,.3))}}
  const B=bugs(),act=E.nests.filter(n=>n.state==='active'),hpF=P.hp/P.max;
  if(act[0]!==st.lastAct){if(act[0])log(`zone woke (${act[0].key}${act[0].isQueen?', big one':''})`);st.lastAct=act[0]}
  if(E.KS&&E.KS.top!==(st.ksTop||0)){if(E.KS.top>(st.ksTop||0))log(`streak step ${E.KS.top} (${Math.floor(E.KS.n)} kills)`);st.ksTop=E.KS.top}
  // streak mods: three float up mid-fight; take the nearest (any is fine)
  {const gs=new Map();for(const d of E.drops)if(d.kind==='mod'&&d.life>0)gs.set(d.grp,d);st.offers=st.offers||new Map();
    for(const[g,d]of gs)if(!st.offers.has(g)){st.offers.set(g,{t:E.t,n:E.ev('[...KS.mods.values()].reduce((a,b)=>a+b,0)')});log(`OFFER ${g} ${d.bonus?'bonus':'mods'} at ${D(d.x,d.y,P.x,P.y).toFixed(1)} (hp ${P.hp.toFixed(1)}, mode ${st.mode})`)}
    for(const[g,o]of st.offers)if(!gs.has(g)){log(`OFFER ${g} gone after ${(E.t-o.t).toFixed(1)}s`);st.offers.delete(g)}}
  {const md=E.drops.filter(d=>d.kind==='mod'&&!d.hid&&d.life>0&&(d.rise||0)>=1&&kd(d)&&D(d.x,d.y,P.x,P.y)<14&&reach(d.x,d.y)).sort((a,b)=>D(a.x,a.y,P.x,P.y)-D(b.x,b.y,P.x,P.y))[0];
    if(md&&hpF>.3){if(st.mode!=='mod')log(`taking the ${md.mod} mod`);st.mode='mod';return want(goTo(md.x,md.y,.2))}}
  {const v=rainbowStep(act.length>0);if(v)return want(v)}
  pickWeapon(T,!act.length&&!(E.BF&&E.BF.sealed));if(act.length)return want(fight(act[0],B));
  /* between zones: the shared skirmish for anything close */{const v=engage(T,4,'strays');if(v)return want(v)}
  // watch the bomb do its work: stand back until the cover is gone
  if(st.watch){const w=st.watch,cv=w.cv;if(cv.gone||E.t>w.until){if(cv.gone&&cv.nest&&!st.watchLog){}st.watch=null}else{st.mode='watch';const cx=cv.x+cv.w/2,cy=cv.y+cv.h/2,d=D(cx,cy,P.x,P.y);if(d<2.6){const g=steer(P.x-cx,P.y-cy+.4);return want(g)}return want([0,0])}}
  // the flame fires as you walk: keep going, and step off only from a bug right on us
  {let nb=null,nd=.7;for(const b of B){const d=D(b.x,b.y,P.x,P.y);if(d<nd&&E.losClear(P.x,P.y,b.x,b.y)&&flameClear(P.x,P.y,b.x,b.y)){nd=d;nb=b}}if(nb){st.mode='stray';return want(steer(P.x-nb.x,P.y-nb.y))}}
  // pickups nearby
  {let best=null,bd=O.pickR??14;const take=d=>d.hid||d.cache&&!sealOpen(d)||d.kind==='key'?false:d.kind==='mana'?P.mana<100:d.kind==='bombs'?E.charges<(E.MAXB||8):d.kind==='kit'?(P.kits||0)<3:true;// a full pickup isn't taken, so don't stand on it waiting
    for(const d of E.drops){if(!take(d)||!kd(d)||!reach(d.x,d.y))continue;const e=D(d.x,d.y,P.x,P.y);if(e<bd){bd=e;best=d}}for(const c of E.crates){if(!kd(c)||!reach(c.x,c.y))continue;const e=D(c.x,c.y,P.x,P.y);if(e<bd){bd=e;best=c}}
    if(best){st.mode='pickup';return want(goTo(best.x,best.y,.3))}}
  // survivors: pick them up, walk them home before the next zone
  if(O.folk!==false){const fol=E.folk.filter(f=>f.state==='follow');let h=null,hd=O.folkR??16;for(const f of E.folk){if((f.state!=='hiding'&&f.state!=='webbed')||!kd(f)||!st.seen[Math.floor(f.x)+Math.floor(f.y)*E.W]||!reach(f.x,f.y))continue;const d=D(f.x,f.y,P.x,P.y)*(f.state==='webbed'?.7:1);if(d<hd){hd=d;h=f}}
    if(h&&h.state==='webbed'){if(st.mode!=='survivor-web')log('freeing a webbed survivor');st.mode='survivor-web';if(D(h.x,h.y,P.x,P.y)<1.1)return want([0,0]);return want(goTo(h.x,h.y,.9))}
    if(h){st.mode='survivor';return want(goTo(h.x,h.y,1))}
    if(fol.length&&!(st.escNo>E.t)){const d=D(P.x,P.y,E.EX,E.EY);if(st.escBest==null||d<st.escBest-1){st.escBest=d;st.escT=E.t}if(E.t-st.escT>45){st.escNo=E.t+90;st.escBest=null;log('escort stuck, moving on')}else{st.mode='escort';
      return want(goTo(E.EX,E.EY,1))}}else st.escBest=null}
  {const pr=E.nests.find(n=>n.pendingReveal&&known(n));if(pr&&reach(pr.fx,pr.fy)){st.mode='reveal';return want(goTo(pr.fx,pr.fy+2,1.5))}}
  // between fights: light cold wall torches near the way, open hidden rooms (burn the web, bomb the rubble) and take their orb
  {const v=explore();if(v)return want(v)}
  // a crack gone quiet after a swarm death: walk back up to it and it wakes again (the stash it holds comes back with the clear)
  {const sl=E.nests.find(n=>n.state==='dormant'&&n.rearm&&reach(n.fx,n.fy+1.8));if(sl){if(st.mode!=='rearm')log('back to the crack that got me');st.mode='rearm';return want(goTo(sl.fx,sl.fy+1.8,.6))}}
  // next zone: nearest dormant crack (test harness knows where they are)
  if(E.nests.some(n=>n.state==='dormant')){
    // search: bomb big objects until a crack turns up; favour ones bugs were just seen crawling out of
    {let nb=null,nd=1e9;for(const n of E.nests){if(n.state!=='dormant'||!isNest(n)||!known(n))continue;const d=D(n.fx,n.fy,P.x,P.y);if(d<nd){nd=d;nb=n}}if(nb){st.nbLog=0;return want(nestApproach(nb))}}
    {const left=E.nests.filter(n=>n.state==='dormant'&&isNest(n)).length;if(left){const v=exploreStep(`looking for the nests (${left} left)`);if(v)return want(v)}}
    if(O.cheat){let best=null,bd=1e9;for(const n of E.nests){if(n.state!=='dormant')continue;const d=D(n.fx,n.fy,P.x,P.y);if(d<bd){bd=d;best=n}}if(best&&best.covered){const cv=E.covers[best.cover];return want(bombCover(cv))}}
    let best=null,bs=1e9;for(const c of E.covers){if(c.gone||!c.tiles.some(k=>st.seen[k])||c.tiles.some(k=>E.fburn[k]>0)||!coverReach(c))continue;const d=D(c.x+c.w/2,c.y+c.h/2,P.x,P.y);let sc=d;if(E.t-c.emitT<35&&d<20)sc-=30;if(c.tried&&E.t-c.tried<20)sc+=60;if(sc<bs){bs=sc;best=c}}
    if(st.commit&&!st.commit.cv.gone&&E.t<st.commit.until&&!st.commit.cv.tiles.some(k=>E.fburn[k]>0))best=st.commit.cv;else if(st.commit&&E.t>=st.commit.until){st.commit.cv.tried=E.t;st.commit=null}
    if(best)return want(bombCover(best))}
  {const v=!hallFound()||E.nests.some(n=>n.state==='dormant')?exploreStep(E.nests.some(n=>n.state==='dormant'&&isNest(n))?'looking for the nests':'looking for the boss'):null;if(v)return want(v)}
  st.mode='idle';return want([0,0])};
function sealOpen(o){const s=o.seal;if(!s)return true;return !s.ks.some(k=>E.webWall&&E.webWall[k]&&E.webT[k]>.05)}
// the side of a seal away from its orb, two tiles out, that we can walk to; null if none
function sealStand(o){const W=E.W,ks=o.seal.ks,k=ks[Math.floor(ks.length/2)],cx=k%W,cy=(k/W)|0;let best=null,bd=-1;
  for(const[a,b]of[[0,2],[0,-2],[2,0],[-2,0]]){const x=cx+a,y=cy+b;if(E.isSolid(x,y)||!reach(x+.5,y+.5))continue;const d=D(x+.5,y+.5,o.x,o.y);if(d>bd){bd=d;best=[x+.5,y+.5,cx+.5,cy+.5]}}return best}
function pathLen(x,y){reach(x,y);return st.pf[Math.floor(x)+Math.floor(y)*E.W]}
function explore(){const P=E.P,tg=st.exTry||(st.exTry=new Map()),give=(key,what)=>{const g=tg.get(key);if(!g){tg.set(key,{t0:E.t,off:0,last:E.t});return false}if(g.off>E.t)return true;if(E.t-g.last>3)g.t0=E.t;g.last=E.t;if(E.t-g.t0>(what==='a wall torch'?20:what==='a piece of furniture'?12:30)){g.off=E.t+90;g.t0=E.t+90;log(`gave up on ${what} ${key}`);return true}return false};
  // a torch seen lit
  if(E.scons){st.litN=st.litN??-1;const n=E.scons().filter(s=>s.lit).length;if(st.litN>=0&&n>st.litN)log(`lit a wall torch (${n} lit)`);st.litN=n}
  // a hidden orb seen taken
  st.cSeen=st.cSeen||new Set();for(const d of st.cSeen)if(d.kind!=='mod'){st.cSeen.delete(d);log('a hidden upgrade turned out to be bombs')}else if(d.none){st.cSeen.delete(d);log('a hidden upgrade turned out to be nothing')}else if(d.life<=0||!E.drops.includes(d)){st.cSeen.delete(d);log(`took a hidden orb (${d.mod}), mods ${[...E.KS.mods].map(([k,n])=>k+n).join('+')}`)}for(const d of E.drops)if(d.cache&&d.life>0)st.cSeen.add(d);
  // searching, as a player would: it can't see what furniture hides, so between fights it burns webs over doorways and burnable furniture it can see near it
  {const W=E.W;st.nob=st.nob||new Set(E.ev('[...CACHE_NOBURN]'));st.pieceOf=st.pieceOf||E.ev('pieceOf');const seen=(x,y)=>D(x,y,P.x,P.y)<(O.searchR??9)&&E.losClear(P.x,P.y,x,y);
    for(const d of E.drops)if(d.kind==='bombs'&&d.hid)st.hb=(st.hb||new Set()).add(d);if(st.hb)for(const d of st.hb)if(!d.hid){st.hb.delete(d);log('found bombs in burnt furniture')}
    if(E.t-(st.scanT??-9)>1){st.scanT=E.t;const px=Math.floor(P.x),py=Math.floor(P.y),R=O.searchR??9,webs=[],furn=[],done=new Set();
      for(let y=py-R;y<=py+R;y++)for(let x=px-R;x<=px+R;x++){if(x<1||y<1||x>=W-1||y>=E.H-1)continue;const k=x+y*W;if(done.has(k))continue;
        if(E.webWall&&E.webWall[k]&&E.webT[k]>.05&&seen(x+.5,y+.5)){webs.push(k);continue}
        if(E.furn[k]&&E.solid[k]===2&&!st.nob.has(E.furn[k])&&!(E.coverOf&&E.coverOf[k]>=0)&&!(E.fburn[k]>0)&&seen(x+.5,y+.5)){const pc=st.pieceOf(k);for(const q of pc)done.add(q);furn.push(pc)}}
      st.scan={webs,furn}}
    const tgt=[];for(const k of st.scan.webs)if(E.webWall[k]&&E.webT[k]>.05)tgt.push({ks:[k],key:'w'+k,what:'a webbed doorway'});
    for(const pc of st.scan.furn)if(pc.some(k=>E.solid[k])&&!pc.some(k=>E.fburn[k]>0))tgt.push({ks:pc,key:'f'+pc[0],what:'a piece of furniture'});
    let best=null,bd=1e9;const SA=st.sArea&&E.t-st.sArea.t<40?st.sArea:null;for(const g of tgt){if(tg.get(g.key)?.off>E.t)continue;if(SA&&g.key[0]==='f'&&D(g.ks[0]%W,g.ks[0]/W|0,SA.x,SA.y)>7&&tgt.some(h=>h.key[0]==='f'&&D(h.ks[0]%W,h.ks[0]/W|0,SA.x,SA.y)<=7))continue/* this room first */;for(const k of g.ks){const x=k%W,y=(k/W)|0;for(const[a,c]of[[0,2],[0,-2],[2,0],[-2,0],[0,3],[3,0],[-3,0],[0,-3]]){const nx=x+a,ny=y+c;if(E.isSolid(nx,ny)||!reach(nx+.5,ny+.5)||!E.losClear(nx+.5,ny+.5,x+.5,y+.5))continue;const l=pathLen(nx+.5,ny+.5);if(l<bd){bd=l;best={g,sp:[nx+.5,ny+.5,x+.5,y+.5]}}}}}
    if(best){const{g,sp}=best;if(!give(g.key,g.what)){if(st.mode!=='search-burn'||st.sbKey!==g.key){st.sbKey=g.key;st.sbN=(st.sbN||0)+1;if(st.sbN<=30||st.sbN%10===0)log(`searching: burning ${g.what} (${st.sbN})`)}st.mode='search-burn';if(g.key[0]==='f'){if(!st.sArea||D(st.sArea.x,st.sArea.y,sp[2],sp[3])>7)st.sArea={x:sp[2],y:sp[3],t:E.t};st.sArea.t=E.t}
      if(D(sp[0],sp[1],P.x,P.y)>.5)return goTo(sp[0],sp[1],.35);P.aim=Math.atan2(sp[3]-P.y,sp[2]-P.x);window.BOTAIM=P.aim;E.setBurn(true);return[0,0]}}
    /* everything here it can see is alight: stay in the room while it burns down and shows what it hid (the pickup rule takes it), then move on */
    if(!best&&st.sArea){const SA=st.sArea;let burning=0;for(let y=Math.floor(SA.y)-7;y<=SA.y+7;y++)for(let x=Math.floor(SA.x)-7;x<=SA.x+7;x++){const k=x+y*W;if(k>=0&&k<W*E.H&&E.fburn[k]>0&&E.solid[k])burning++}
      if(burning&&E.t-SA.t<15){if(st.mode!=='search-wait')log('searching: waiting for the fire to burn down');st.mode='search-wait';if(D(SA.x,SA.y,P.x,P.y)>4.5)return goTo(SA.x,SA.y,3.5);return[0,0]}
      if(!burning){st.sArea=null}}}
  // cold wall torches close to hand
  if(E.scons){let best=null,bd=O.torchR??18;for(const s of E.scons()){if(s.lit||!sawT(s.x+.5,s.y+.5)&&!sawT(s.x+.5,s.y+1.5))continue;let fy=s.y+1;while(fy<s.y+4&&E.isSolid(s.x,fy))fy++;const x=s.x+.5,y=fy+2.2;/* two tiles clear of the wall face, or of a heap below it */if(E.isSolid(Math.floor(x),Math.floor(y))||!reach(x,y))continue;const l=pathLen(x,y);if(l<bd&&!(tg.get('t'+s.x+','+s.y)?.off>E.t)){bd=l;best=[s,x,y]}}
    if(best){const[s,x,y]=best;if(give('t'+s.x+','+s.y,'a wall torch'))return null;if(st.mode!=='torch')st.torchLog=s;st.mode='torch';if(D(x,y,P.x,P.y)>.4)return goTo(x,y,.3);
      P.aim=Math.atan2(s.y+.5-P.y,x-P.x);window.BOTAIM=P.aim;E.setBurn(true);return[0,0]}}
  return null}
window.BOTDBG={st};
window.BOTSTAT=()=>{const P=E.P;return{px:+P.x.toFixed(1),py:+P.y.toFixed(1),ks:E.KS?`${Math.floor(E.KS.n)}/L${E.KS.L}/top${E.KS.top}/${[...E.KS.mods].map(([k,n])=>k+n).join('+')}`:'',t:+E.t.toFixed(0),st:E.state,cl:E.cleared,of:E.nests.length,hp:+P.hp.toFixed(1),po:+(P.tired||0).toFixed(0),fu:+P.mana.toFixed(0),bombs:E.charges,lvl:P.flame,mode:st.mode,hug:st.hT?+(100*(st.hN||0)/st.hT).toFixed(0):0,near:st.hT?+(100*(st.hN2||0)/st.hT).toFixed(0):0,bugs:E.mites.length,act:E.nests.filter(n=>n.state==='active').length,pts:E.score,saved:E.folk.filter(f=>f.state==='saved').length,...(E.KEEPM?{key:!!P.key,deaths:P.deaths||0,sp:E.nests.map(n=>n.spawnN||0).join('/')}:{})}}})()
