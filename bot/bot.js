// Wizard Exterminator test bot (flamethrower mode). Plays a whole level: seeks zones, kites, bombs,
// grabs pickups, refills at the supply area, catches rainbow bugs, escorts survivors.
// One bot for every place (owner, Dec 11): a shared core does the fighting the same way everywhere (threats(): every hostile with its traits;
// dodge(): out of any attack's lane; bombRule(): when to bomb; engage(): the skirmish), and each place adds only its goals (Level 1: zones, nests,
// the cart, the boss; the crypt: chests and orbs; the forest and courtyard: things to look at). A new creature is one threats() entry, not new behaviour.
(()=>{const E=DBG.env(),O=window.BOTOPT||{};
const st={mode:'',goal:null,field:null,fkey:'',fT:-9,stuckT:0,last:[0,0],odir:1,evt:[],retreat:false,lastAct:null,bombT:0,nudge:0,nudgeV:[0,0]};
const log=m=>{st.evt.push(`${E.t.toFixed(0)}s ${m}`)};window.BOTLOG=st.evt;
const D=(a,b,c,d)=>Math.hypot(a-c,b-d);
// ---- path field (Dijkstra with tile costs; respects level steps) ----
function field(tx,ty,noCart){const W=E.W,H=E.H,N=W*H,f=new Float64Array(N).fill(1e9),q=[[0,tx+ty*W]];f[tx+ty*W]=0;const cb=!noCart&&typeof cartBlock==='function'?cartBlock():null,K=kmap(),HM=hordeMask(),nw=new Int8Array(N).fill(-1);
  /* a step beside a wall costs more, so paths keep to the middle of a passage instead of scraping along its side */
  const wallBy=k=>{if(nw[k]<0){const x=k%W,y=(k/W)|0;let n=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if((a||b)&&E.isSolid(x+a,y+b))n+=Math.abs(a)<2&&Math.abs(b)<2?3:1;nw[k]=Math.min(n,40)}return nw[k]};/* walls beside a tile count 3, walls two off count 1 */
  const G0=window.__CY&&window.__CY.gard&&window.__CY.gard(),TW=G0&&G0.crag&&G0.wet;/* the crags' toxic water: costly, as in bfsTox */
  const MF=mudFn(),BG=isBog(),BW=BG&&bogW(),cost=k=>1+(MF&&MF(k)?BOG_MUD-1:0)+(wallBy(k)?Math.min(2.5,.4+wallBy(k)*.12):0)+(TW&&TW[k]&&!(BW&&BW[k]===2)?BFS_TOX-1:0)+(E.acid&&E.acid[k]>.2?8:0)+(E.gas&&E.gas[k]>.2?6:0)+(hgasAt(k%W+.5,(k/W|0)+.5)?6:0)+(E.sticky&&E.sticky[k]>.3?3:0)+(E.webT&&E.webT[k]>.3?3:0)+(E.spore&&E.spore[k]>.3?2:0)+(G0&&G0.spr&&G0.spr[k]&&st.seen&&st.seen[k]?3:0)/* the forest's spore flowers, once seen: walked round where it's cheap */;
  /* a binary heap of [cost, tile]; costs kept in doubles (fractional costs rounded to floats would queue tiles again and again) */const hp=(d,k)=>{q.push([d,k]);let i=q.length-1;while(i>0){const u=(i-1)>>1;if(q[u][0]<=q[i][0])break;[q[u],q[i]]=[q[i],q[u]];i=u}},
    hpop=()=>{const top=q[0],l=q.pop();if(q.length){q[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<q.length&&q[a][0]<q[m][0])m=a;if(b<q.length&&q[b][0]<q[m][0])m=b;if(m===i)break;[q[m],q[i]]=[q[i],q[m]];i=m}}return top};
  while(q.length){const[d,k]=hpop();if(d>f[k])continue;const x=k%W,y=(k/W)|0;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W;if(K&&!K[j]||HM&&HM[j]||E.isSolid(nx,ny)||(BW?!bwStep(j,-a,-b)&&!bwStep(k,a,b)||BW[j]===1:BG&&TW&&TW[j]))continue;if(cb&&nx+.5>cb[0]&&nx+.5<cb[2]&&ny+.5>cb[1]&&ny+.5<cb[3]&&(nx!==Math.floor(E.P.x)||ny!==Math.floor(E.P.y)))continue;if(E.lvl&&!E.canStep(j,k))continue;const nd=d+cost(j);if(nd<f[j]){f[j]=nd;hp(nd,j)}}
      if(BW&&BW[k]===2)for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+a,ny=y+b,j=nx+ny*W;if(nx<0||ny<0||nx>=W||ny>=H||!(bwStep(j,-a,-b)||bwStep(k,a,b))||BW[j]===1||K&&!K[j])continue;const nd=d+cost(j)*1.4;if(nd<f[j]){f[j]=nd;hp(nd,j)}}/* a diagonal plank: tile to tile along it */}
  return f}
// cheaper BFS for big queries (distance only)
function bfs(tx,ty,maxD){const G0=window.__CY&&window.__CY.gard&&window.__CY.gard();if(G0&&G0.crag&&G0.wet)return bfsTox(tx,ty,maxD,G0.wet);const K=kmap(),HM=hordeMask(),W=E.W,H=E.H,f=new Int32Array(W*H).fill(1e9),q=new Int32Array(W*H);let h=0,tl=0;const s=tx+ty*W;f[s]=0;q[tl++]=s;
  while(h<tl){const k=q[h++],x=k%W,y=(k/W)|0;if(f[k]>=maxD)continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W;if(f[j]<1e9||K&&!K[j]||HM&&HM[j]||E.isSolid(nx,ny))continue;if(E.lvl&&!E.canStep(k,j))continue;f[j]=f[k]+1;q[tl++]=j}}return f}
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
  for(let d=0;d<B.length;d++){const L=B[d];if(!L)continue;for(let i=0;i<L.length;i++){const k=L[i];if(f[k]!==d||d>=maxD)continue;const x=k%W,y=(k/W)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=nx+ny*W;if(K&&!K[j]||E.isSolid(nx,ny))continue;if(E.lvl&&!E.canStep(k,j))continue;if(BG&&(BWm?BWm[j]===1||!bwStep(j,-a,-b)&&!bwStep(k,a,b):wet[j])&&j!==s)continue;const nd=d+(wet[j]&&!(BWm&&BWm[j]===2)?BFS_TOX:MF&&MF(j)?BOG_MUD:1);if(nd>=f[j])continue;f[j]=nd;(B[nd]||(B[nd]=[])).push(j)}
      if(BWm&&BWm[k]===2)for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+a,ny=y+b,j=nx+ny*W;if(nx<0||ny<0||nx>=W||ny>=H||!(bwStep(j,-a,-b)||bwStep(k,a,b))||BWm[j]===1||K&&!K[j])continue;const nd=d+1;if(nd>=f[j])continue;f[j]=nd;(B[nd]||(B[nd]=[])).push(j)}}B[d]=null}return f}
function goTo(x,y,tol=.5){const P=E.P,W=E.W,key=Math.floor(x)+','+Math.floor(y);
  if(key!==st.fkey||E.t-st.fT>2.5){st.fkey=key;st.fT=E.t;st.fNC=0;st.field=field(Math.floor(x),Math.floor(y))}
  if(D(x,y,P.x,P.y)<tol)return[0,0];const f=st.field,px=Math.floor(P.x),py=Math.floor(P.y),k0=px+py*W;
  if(f[k0]>=1e8&&!st.fNC&&cartBlock()){st.field=field(Math.floor(x),Math.floor(y),true);st.fNC=1;return goTo(x,y,tol)}// the parked cart walls the way off: path through it (we'll bump it, and the stuck nudge or a push moves us on)
  if(f[k0]>=1e8){// standing on a tile the field can't hold (half inside a wall column, or wedged by the cart): step to the best open neighbour
    let nb=null,nv=1e8;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const v=f[px+a+(py+b)*W];if(v<nv){nv=v;nb=[px+a+.5,py+b+.5]}}
    if(nb){const dx=nb[0]-P.x,dy=nb[1]-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}}
  if(f[k0]>=1e8){st.mode+='?';const bd=st.bad||(st.bad={});if(!(bd[key]>E.t-15))log(`no path: ${st.mode} to (${x.toFixed(1)},${y.toFixed(1)}) from (${P.x.toFixed(1)},${P.y.toFixed(1)})`);bd[key]=E.t;return[0,0]}
  if(f[k0]<=1.5){if(st.bwP&&isBog()){const j=Math.floor(x)+Math.floor(y)*W;if(st.bwM&&st.bwM[j]===2){x=st.bwP[2*j];y=st.bwP[2*j+1]}}const dx=x-P.x,dy=y-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
  let best=null,bv=f[k0];const WT=isBog()&&bogW();
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=px+a,ny=py+b,n=nx+ny*W,v=f[n]+(a&&b?.4:0);if(E.lvl&&!E.canStep(k0,n))continue;if(a&&b&&E.lvl&&(!E.canStep(k0,px+a+py*W)||!E.canStep(k0,px+(py+b)*W)))continue;if(v<bv&&!(WT&&!bwStep(k0,a,b))&&!(a&&b&&(E.isSolid(px+a,py)||E.isSolid(px,py+b)||!WT&&false))){bv=v;best=[nx+.5,ny+.5]}}/* no cutting a corner over the bog's water */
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
  for(const m of E.mites){if(m.dead||m.climb>0||m.kind==='moth')continue;const q={x:m.x,y:m.y,w:m.r>.25?2:m.fly?.6:1,reach:.7,n:m.nest,ref:m,bomb:1};
    if(m.kind==='ram'&&(m.rs==='wind'||m.rs==='dash'))q.lane={dx:m.ux,dy:m.uy,len:8,wid:.9};o.push(q)}
  for(const b of E.beetles){if(b.dead)continue;const q={x:b.x,y:b.y,w:4,big:1,reach:1.2,n:b.nest,ref:b,bomb:1};
    if(b.state==='aim'||b.state==='charge'){let[dx,dy]=b.state==='charge'&&b.dx!=null?[b.dx,b.dy]:tw(P.x-b.x,P.y-b.y);q.lane={dx,dy,len:14,wid:1.6*(b.big||1)}}o.push(q)}
  for(const f of E.foes)if(!f.dead)o.push({x:f.x,y:f.y,w:2.5,big:1,reach:1.1,n:f.nest,ref:f,bomb:1});
  for(const c of E.cents)if(!c.dead)c.segs.forEach((s,i)=>{if(!s.hidden&&(i===0||i%3===0))o.push({x:s.x,y:s.y,w:i===0?4:2,big:1,reach:i===0?1.5:.8,n:c.nest,ref:s,bomb:1})});
  if(E.mother&&!E.mother.dead)o.push({x:E.mother.x,y:E.mother.y,w:5,big:1,reach:1.5,ref:E.mother,bomb:1});
  const G=E.ev('typeof ghouls!=="undefined"?ghouls:[]'),GR=G.length?E.ev('GH_REACH'):0;
  for(const g of G){if(g.st==='sunk'||g.st==='wait'||g.st==='die'||g.hp<=0)continue;if((g.st==='pray'||g.st==='toll'||g.st==='lure'||g.st==='back')&&D(g.x,g.y,P.x,P.y)>(g.st==='pray'||g.st==='lure'?3.4:5))continue;/* one drawn off to a light stands under it till you come near *//* the abbey's dead at prayer stand still till you come near; on their way to the bell they keep to it */const open=g.st==='rec'||g.st==='rise'||(g.st==='walk'&&g.cd>.5),q={x:g.x,y:g.y,w:4,big:1,reach:open?.9:GR,open,ref:g,bomb:1,kind:'ghoul'};
    if(g.st==='wind'||g.st==='lunge'){const[dx,dy]=g.st==='lunge'?[g.lx,g.ly]:tw(P.x-g.x,P.y-g.y);q.lane={dx,dy,len:3.4,wid:1.4,hold:.55,back:.6}}o.push(q)}
  /* the crypt's great head: it outreaches the flame (its slap, its lash), so it is held off just outside reach until it attacks, dodged, then
     pressed while its tongue is going back in. The flame goes for its weak points: the tongue while it's out, else an eye it still has */
  const SK=E.ev('typeof skulls!=="undefined"?skulls:[]');for(const e of SK){if(e.studio||e.st==='dead'||!e.seen||e.st==='under'||(e.sk||0)>.5)continue;const open=e.st==='stun'||e.st==='retract'||e.st==='rec'||e.st==='roar'||e.st==='puke'||e.st==='eat'&&e.food==='ghoul'||e.st==='stalk'&&e.cd>.9;
    const q={x:e.x,y:e.y,w:8,big:1,reach:open?2.6:3.6/* close enough that the flame reaches its face: its slap reaches further anyway, so there is no standing off it */,open,ref:e,bomb:1,kind:'the head',body:E.ev('SK_BODY')};
    const sg=E.ev('skullTongueSeg')(e);if(sg){q.ax=(sg[0]+sg[2])/2;q.ay=(sg[1]+sg[3])/2}
    const[tx,ty]=tw(P.x-e.x,P.y-e.y);if(e.st==='wind'||e.st==='lash')q.lane={dx:tx,dy:ty,len:E.ev('SK_REACH')+1,wid:1.2,hold:.35};else if(e.st==='swind')q.lane={dx:tx,dy:ty,len:E.ev('SK_SLAPL')+2,wid:6,hold:.25,back:.8}/* a step back from the wind-up; the swing itself can't be outrun */;else if(e.st==='bwind')q.lane={dx:tx,dy:ty,len:E.ev('SK_BURP.max')+3,wid:4,hold:.6}/* its burp lands where you stand: off its line before it belches */;else if(e.st==='cwind'||e.st==='charge'){const cx=e.st==='charge'?e.cdx:Math.sin(e.yaw),cy=e.st==='charge'?e.cdy:Math.cos(e.yaw);q.lane={dx:cx,dy:cy,len:14,wid:E.ev('SK_BODY')+1.2,hold:.6}/* its charge: get out of its line */}o.push(q)}
  /* the bog: dragonflies (small, quick, they dive along a line from where they hang still) and salamanders (a bite ahead along a short lane, a tail
     whip all round its back half; open while it recovers) */
  const BF=E.ev('typeof bogFoes!=="undefined"?bogFoes():[]'),BL=BF.length?E.ev('bogFoeLive'):null;for(const e of BF){if(!BL(e))continue;
    if(e.kind==='hatch'){o.push({x:e.x,y:e.y,w:1,reach:.7,ref:e,bomb:0,kind:'hatchling'});continue}
    if(e.kind==='turt'){/* the snapper: only its head can be hurt; its neck shoots out along a line, so it is fought from beside that line,
       pressed while the neck is out after a snap */const[hx,hy]=E.ev('turtHead')(e),open=e.st==='out'||e.st==='rec',q={x:hx,y:hy,w:8,big:1,reach:open?1.4:2.2,open,ref:e,bomb:1,kind:'snapping turtle',body:E.ev('TT.SR')};
      if(e.st==='swind'||e.st==='snap')q.lane={dx:Math.cos(e.h),dy:Math.sin(e.h),len:E.ev('TT.REACH')+2.6,wid:1.8,hold:.5,back:.6};else if(e.st==='wwind'||e.st==='sweep'&&e.k<.3){/* the lash: along where the head is aiming, from the neck's root */const K=E.ev('TT.SC')/16,a=e.h+(e.yw||0)*Math.PI/180;q.lane={dx:Math.cos(a),dy:Math.sin(a),len:E.ev('TT_SWMAX')*K+4,wid:2.2,hold:.5,back:.6,x0:e.x+Math.cos(e.h)*22*K,y0:e.y+Math.sin(e.h)*22*K}}else if(e.st==='cwind'||e.st==='claw'){const a=e.h+(e.cs||1)*Math.PI/2;q.lane={dx:Math.cos(a),dy:Math.sin(a),len:E.ev('TT.SR')+2,wid:5,hold:.35,back:.6}}else if(e.st==='lwind'||e.st==='lunge')q.lane={dx:Math.cos(e.h),dy:Math.sin(e.h),len:E.ev('TT.LUNGE+TT.SR+TT.REACH')+1,wid:E.ev('TT.SR')*2,hold:.5,back:.6}; if(e.st==='burst'){const[bx,by]=tw(P.x-e.x,P.y-e.y);q.lane={dx:bx,dy:by,len:3,wid:5,hold:.4,back:1}}o.push(q);continue}
    if(e.kind==='dfb'){/* the great dragonfly: a low run is a lane through where you stand (step off its line); up top, its tail's red mark and its
       bite ahead of it; worth fighting only when it's perched and you can reach it */const up=E.ev('towerOnTop')(e.onT),per=E.ev('dfbPerched')(e),q={x:e.x,y:e.y,w:9,big:1,reach:per&&up?2.6:.1,open:per&&up,ref:e,bomb:0,kind:'great dragonfly',minor:!(per&&up)};
      if((e.st==='rlock'||e.st==='drop')&&e.tg&&!E.ev('bogOnBoard(P.x,P.y)')/* on the boards or out on its planks it runs back along them instead (towerStep): a side-step is a step into the moat */){q.x=e.tg[0];q.y=e.tg[1];q.lane={dx:0,dy:1,len:1.6,wid:3.2,hold:.5,x0:e.tg[0],y0:e.tg[1]-.8}}
      else if(e.st==='run'&&e.go){const[gx,gy]=e.go,l=Math.hypot(gx-e.x,gy-e.y)||1;q.lane={dx:(gx-e.x)/l,dy:(gy-e.y)/l,len:l+1,wid:2.4,hold:.3}}
      else if(e.st==='swind'&&e.tg){q.x=e.tg[0];q.y=e.tg[1];q.lane={dx:0,dy:1,len:1.2,wid:2.4,hold:.5,x0:e.tg[0],y0:e.tg[1]-.6}}
      else if(e.st==='bwind'||e.st==='bite')q.lane={dx:Math.cos(e.h),dy:Math.sin(e.h),len:3.4,wid:2,hold:.4,back:.6};o.push(q);continue}
    if(e.kind==='dfly'){const q={x:e.x,y:e.y-e.z/16,w:1,reach:.8,ref:e,bomb:0,kind:'dragonfly',minor:1/* not worth going after: burned in passing, dodged, never chased */};if((e.st==='aim'||e.st==='dive')&&!(st.twSeen&&E.ev('bogOnBoard(P.x,P.y)'))/* on the tower's narrow walk or its planks: a side-step is a step into the moat; take the sting */){const[dx,dy]=e.st==='dive'?[e.ux,e.uy]:tw(P.x-e.x,P.y-e.y);q.lane={dx,dy,len:5,wid:.9,hold:.3}}o.push(q);continue}
    if(e.kind==='roll'){/* the eyeball roller: still while faced, so it is burned face on; asleep it is walked past; rolling, its line runs through where you stand */if(e.st==='sleep')continue;
      const q={x:e.x,y:e.y,w:3,reach:2.4,open:e.st==='stare',ref:e,bomb:0,kind:'eyeball roller'};if(e.st==='roll')q.lane={dx:Math.cos(e.h),dy:Math.sin(e.h),len:3,wid:1.6,hold:.3};o.push(q);continue}
    const open=e.st==='rec'||e.st==='rise'||e.st==='flee',q={x:e.x,y:e.y,w:4,big:1,reach:open?1.6:2.6,open,ref:e,bomb:1,kind:'salamander'};
    if(e.st==='bwind'||e.st==='bite')q.lane={dx:Math.cos(e.h),dy:Math.sin(e.h),len:2.6,wid:1.6,hold:.45,back:.6};else if(e.st==='twind'||e.st==='whip')q.lane={dx:-Math.cos(e.h),dy:-Math.sin(e.h),len:3,wid:5.5,hold:.4,back:.8};o.push(q)}
  /* the snapper when it can't be hurt: drawn in (keep off; climbing it is the player's choice, not the bot's), rocking or going down (get
     clear of it), or a heave under the mud coming for you (keep moving away from it) */
  for(const e of E.ev('typeof turts!=="undefined"?turts:[]')){if(e.studio||e.pin||!e.awake||e.st==='dead'||e.st==='die'||E.ev('turtLive')(e))continue;const[tx,ty]=tw(P.x-e.x,P.y-e.y),q={x:e.x,y:e.y,w:5,big:1,reach:2.6,ref:e,bomb:0,kind:'snapping turtle',body:E.ev('TT.SR')};
    if(e.st==='under'||e.st==='rock'||e.st==='sink')q.lane={dx:tx,dy:ty,len:3.2,wid:4.5,hold:.6,back:1.2};o.push(q)}
  const S=E.ev('typeof gard!=="undefined"&&gard&&gard.striders||[]');for(const q of S)if(q.big&&!q.dead)o.push({x:q.x,y:q.y,w:3,big:1,reach:1.5,ref:q,kind:'strider'});
  /* only what is in sight (or close enough to hear): nothing round a corner or out in the dark is known */
  return o.filter(q=>spot(q.x,q.y)||q.body&&D(q.x,q.y,P.x,P.y)<q.body+2.5)}
const bugs=threats;
let HGAS=null;const hgasAt=(x,y)=>(HGAS||(HGAS=E.ev('(x,y)=>typeof skGasIn==="function"&&skGas.length>0&&skGasIn(x,y)')))(x,y)?2:0;/* the monastery head's poison cloud, where it can be seen (it lies in plain sight) */
const sporeAt=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*E.W;return(hgasAt(x,y)+E.spore&&E.spore[k]>.25?E.spore[k]:0)+(E.gas&&E.gas[k]>0?1.5:0)+(E.acid&&E.acid[k]>.1?E.acid[k]*2+.5:0)+(E.fire&&E.fire[k]>0&&(E.P.heat||0)>2.5?2:0)};
function flameClear(x0,y0,x1,y1){const d=D(x0,y0,x1,y1),n=Math.ceil(d*4);for(let q=1;q<n;q++){const f=q/n;if(d*(1-f)<.9)break;const x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;if(E.isSolid(Math.floor(x),Math.floor(y)))return false}return true}
function walkable(x,y,fx,fy){if(E.isSolid(Math.floor(x),Math.floor(y)))return false;{const M=bogW();if(M){{const lp=st.fLP||(st.fLP=E.ev('bogOnLP')),ob=st.fOB||(st.fOB=E.ev('bogOnBoard'));if(lp(x,y)&&ob(fx,fy))return true}/* along a laid plank (over the water too) */const a=M[Math.floor(x)+Math.floor(y)*E.W],b=M[Math.floor(fx)+Math.floor(fy)*E.W];if(a===1&&b!==1||a===2&&b===1)return false;if(a===2||b===2){/* on a plank over a pool only the plank itself holds you: never off its edge */const ob=st.fOB||(st.fOB=E.ev('bogOnBoard')),ow=st.fOW||(st.fOW=E.ev('bogOverW'));if(ob(fx,fy))for(let i=1;i<=4;i++){const f=i/4,sx=fx+(x-fx)*f,sy=fy+(y-fy)*f;if(!ob(sx,sy)&&ow(sx,sy))return false}}}}{const G=window.__CY&&window.__CY.gard&&window.__CY.gard();if(G&&G.crag&&G.wet&&G.wet[Math.floor(x)+Math.floor(y)*E.W]&&!G.wet[Math.floor(fx)+Math.floor(fy)*E.W])return false}/* the bog's pools hurt: no stepping in to dodge or kite */if(typeof bfHoleIn==='function'&&bfHoleIn(x,y,.35))return false;if(E.lvl&&!E.canStep(Math.floor(fx)+Math.floor(fy)*E.W,Math.floor(x)+Math.floor(y)*E.W))return false;return true}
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
  // a nest: circle its heap at the flame's reach, never standing still against it
  if(isNest(n)){const[qx,qy,db]=nestNear(n,P.x,P.y),R1=Math.max(1.6,fr*.7),cx=n.fx,cy=n.ty;let vx=0,vy=0;const ox=P.x-cx,oy=P.y-cy,od=Math.hypot(ox,oy)||1;
    if(st.ndirT==null||E.t>st.ndirT){st.ndirT=E.t+6+Math.random()*6;st.odir=Math.random()<.5?1:-1}
    vx+=-oy/od*.75*st.odir;vy+=ox/od*.75*st.odir;const ux=(P.x-qx)/(db||1),uy=(P.y-qy)/(db||1);vx+=ux*(R1-db)*.6;vy+=uy*(R1-db)*.6;
    const keep=fr*(O.keep??.6);let near=0;for(const b of B){const ex=P.x-b.x,ey=P.y-b.y,e=Math.hypot(ex,ey);if(e>fr+2.5||e<.01)continue;if(e<1.6)near+=b.w;const w=b.w*(e<keep?2.4/(e*e+.2):e<fr?.15/(e*e):0);vx+=ex/e*w;vy+=ey/e*w}
    bombRule(B);
    /* the nest grows back once it has gone a while without flame (NEST_EASE): as that nears, or once it is growing, press in and burn it through more bugs */
    const ease=E.ev('NEST_EASE'),idle=E.t-(n.hitT||0),urg=n.state==='active'&&idle>ease*.6&&n.hp<n.max;if(urg&&!st.urgLog){st.urgLog=1;log(`nest about to regrow (${(n.hp/n.max*100).toFixed(0)}%): pressing in`)}if(!urg)st.urgLog=0;
    if(urg&&db>fr*.9){const g=goTo(qx,qy,fr*.7);vx+=g[0]*1.6;vy+=g[1]*1.6}
    /* no hand aiming at the heap: auto-aim takes the nest when no bug is within NEST_AIM_NEAR, as it does for a player; the bot just keeps the heap in reach */if(db<fr*.95&&near<(urg?7:3)){if(st.mode!=='nest-burn'&&!st.nbLog){st.nbLog=1;log('burning the nest')}st.mode='nest-burn'}else st.mode='nest-kite';
    if(db>R1+6){const g=goTo(qx,qy,R1);vx+=g[0]*1.5;vy+=g[1]*1.5}
    return steer(vx,vy)}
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
  // a nest: keep the flame on it whenever nothing is right on top of us (it grows back if we ease off)
  if(isNest(n)){const nd=D(n.fx,n.fy+.3,P.x,P.y);if(nd<fr*.95&&near<2&&E.losClear(P.x,P.y,n.fx,n.fy+.3)){if(st.mode!=='nest-burn'&&!st.nbLog){st.nbLog=1;log('burning the nest')}st.mode='nest-burn';return steer(vx*.6,vy*.6)}}
  st.mode='kite';return steer(vx,vy)}
// a nest's heap as a box (its footprint), the nearest point of it to (x,y), and how far that is
const nestBox=n=>[n.tx-3,n.ty-2,n.tx+4,n.ty+1],nestNear=(n,x,y)=>{const[a,b,c,d]=nestBox(n),qx=Math.max(a+.2,Math.min(c-.2,x)),qy=Math.max(b+.2,Math.min(d-.2,y));return[qx,qy,Math.hypot(x-qx,y-qy)]};
const isNest=n=>n&&n.kind==='floor'&&!n.bossOnly&&!n.isQueen&&n.max===E.ev('NEST_LIFE')&&E.CARTM;
// a dormant nest: walk up to it, burning a lane through its web, until the flame reaches it and it wakes
function nestApproach(n){const P=E.P,fr=E.flameR(),[qx,qy,d]=nestNear(n,P.x,P.y);if(st.mode!=='nest-go')log(`going to burn a nest (${n.key})`);st.mode='nest-go';
  if(d<8&&P.fuel>4){P.aim=Math.atan2(qy-P.y,qx-P.x);window.BOTAIM=P.aim;E.setBurn(true)}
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
function burnNear(T,R){const P=E.P,fr=R||atkR()*.95;let b=null,bd=fr;for(const q of T){if(folkInLine(q.ax??q.x,q.ay??q.y))continue;const x=q.ax??q.x,y=q.ay??q.y,d=Math.min(D(x,y,P.x,P.y),D(q.x,q.y,P.x,P.y)-(q.body||0));if(d<bd&&flameClear(P.x,P.y,x,y)){bd=d;b=q}}if(b&&P.fuel>1){aimAt(b.ax??b.x,b.ay??b.y);E.setBurn(true)}return b}
/* someone alive (a survivor) in the flame's way toward (x,y): no burning that way */
function folkInLine(x,y){const P=E.P,a=Math.atan2(y-P.y,x-P.x),R=atkR()+.6;for(const f of E.folk||[]){if(/^(saved|dead)$/.test(f.state))continue;const d=D(f.x,f.y,P.x,P.y);if(d>R)continue;let e=Math.atan2(f.y-P.y,f.x-P.x)-a;e=Math.atan2(Math.sin(e),Math.cos(e));if(d<1||Math.abs(e)<.6)return true}return false}
// bombs, the same rule everywhere: enough threat packed round you (counted by weight, inside the blast) with bombs to spare, or held by something a bomb hurts
/* the game allows a bomb only every BOMB_CD seconds: never press while it's cooling */function bombOk(){return!!E.ev('charges>0&&t-bombT>=BOMB_CD')}
function bombRule(T){const P=E.P;if(!bombOk()||E.t-(st.bombT||-9)<1.5)return false;if((E.folk||[]).some(f=>!/^(saved|dead)$/.test(f.state)&&D(f.x,f.y,P.x,P.y)<E.ev('BOMB_R')+1))return false;/* never with someone alive in the blast */let near=0,n=0;for(const q of T)if(q.bomb&&D(q.x,q.y,P.x,P.y)<E.ev('BOMB_R')-.2){near+=q.w;n++}/* inside the blast */
  const held=P.gheld&&(n>=2||P.hp<P.max*.6),crowd=near>=(O.bombAt??8)&&E.charges>2/* two kept back for when held or cornered */;
  if(held||crowd){E.dropBomb();st.bombT=E.t;log(held?`held: bombing it off (hp ${P.hp.toFixed(1)})`:`bombing a crowd (weight ${near.toFixed(0)}, ${E.charges} left)`);return true}return false}
// which weapon, the same rule everywhere: the sword for one or two things close by (or when the fuel runs low; BOTOPT.flame: only then, playing like
// someone who keeps the flame out), the flame for a crowd, for
// anything out of the blade's reach and for the head (its slap and tongue outreach the blade). A choice holds a few seconds; never mid-swing
function pickWeapon(T,allow){const P=E.P;if(E.ev('CANDLE()')||P.cocoon||P.gheld||P.tongued||P.swordT>0)return;if(E.t-(st.wpT??-9)<2.5)return;
  let near=0,crowd=0,head=false;for(const q of T){const d=D(q.x,q.y,P.x,P.y)-(q.body||0);if(q.kind==='the head'&&d<8)head=true;if(d<4)crowd+=q.w;if(d<2.4)near++}
  const low=P.fuel<35,want=allow&&(P.fuel<12||!head&&(!O.flame||low)&&near>=1&&(crowd<=5||low&&crowd<=8))?'sword':'flame';/* the tank low: the blade takes on more, saving fuel for the crowds and the head */if((P.weapon||'flame')!==want){E.ev('swapWeapon()');st.wpT=E.t;log(want==='sword'?`sword out (${near} close${P.fuel<12?', fuel low':''})`:`flame back out${head?' (the head)':crowd>5?' (a crowd)':''}`)}}
// a skirmish, the same everywhere: hold one target (switch only to one much nearer), burn whatever is in reach, and keep the distance its reach asks for:
// short-reach things (bugs, beetles, foes) are kept at the flame's edge; ones that outreach the flame (a ghoul's lunge) are faced just outside their reach
// so they wind up (and get sidestepped), then walked in on while they recover. Anything else close pushes us off a little. null: nothing to fight within R
/* is it in the way: a boss (the goal once seen), anything about to reach it, or something quick coming at it that it can't walk away from.
   A slow one further off (a ghoul shambling up) is walked past, burned only if it comes into reach */
const INWAY_BOSS=new Set(['the head','snapping turtle'])/* the bosses: always the goal once seen */;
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
function coverReach(cv){for(let b=-1;b<=cv.h;b++)for(let a=-1;a<=cv.w;a++){if(a>=0&&b>=0&&a<cv.w&&b<cv.h)continue;const x=cv.x+a,y=cv.y+b;if(!E.isSolid(x,y)&&st.pf&&st.pf[x+y*E.W]<1e8)return true}reach(cv.x,cv.y);return false}
function bombCover(cv){const P=E.P;st.mode='search';let tx=null,td=1e9;
  for(let b=-1;b<=cv.h;b++)for(let a=-1;a<=cv.w;a++){if(a>=0&&b>=0&&a<cv.w&&b<cv.h)continue;const x=cv.x+a,y=cv.y+b;if(E.isSolid(x,y)||!(st.pf&&st.pf[x+y*E.W]<1e8))continue;const d=D(x+.5,y+.5,P.x,P.y);if(d<td){td=d;tx=[x+.5,y+.5]}}
  if(!tx)return[0,0];if(td<.75){if(E.setBurn&&P.fuel>20){const cx=cv.x+cv.w/2,cy=cv.y+cv.h/2;P.aim=Math.atan2(cy-P.y,cx-P.x);E.setBurn(true);st.commit={cv,until:E.t+7};if(!cv.burnLog){cv.burnLog=1;log(`burning a ${cv.f===12?'bed':cv.f===13?'table':'rug'}${cv.nest?' - crack!':''}`)}if(cv.tiles.some(k=>E.fburn[k]>0)){st.watch={cv,until:E.t+6};st.commit=null;cv.tried=E.t}return[0,0]}if(bombOk()&&!E.bombs.length){E.dropBomb();st.bombT=E.t;cv.tried=E.t;st.watch={cv,until:E.t+6};log(`bombed a ${cv.f===12?'bed':cv.f===13?'table':'rug'}${cv.nest?' - crack!':''}`)}else if(E.charges<=0)st.retreat=true;return[0,0]}
  return goTo(tx[0],tx[1],.3)}
// ---- supply cart (#cart): push it near the next zone (by a fireplace when there is one), refill, bank and buy at it, rebuild it when busted ----
const CM=()=>E.CARTM&&E.CART,cartOK=()=>CM()&&E.CART.state==='ok';
const BUY=['armor','reach','armor','width','cart','dmg','armor'];
let CARRYL=30;try{CARRYL=E.ev('CARRY')}catch(e){}
function cartStand(){const c=E.CART,P=E.P;let best=null,bd=1e9;for(const[a,b]of[[0,1.05],[0,-1.05],[1.12,0],[-1.12,0],[.85,.85],[-.85,.85],[.85,-.85],[-.85,-.85]]){const x=c.x+a,y=c.y+b;if(E.isSolid(Math.floor(x),Math.floor(y)))continue;
    // only a spot we can walk to, that counts as at the cart, and that hasn't just failed us
    const sk=x.toFixed(1)+','+y.toFixed(1);if(st.standBad&&st.standBad[sk]>E.t-30)continue;if(!reach(x,y)||!E.ev(`cartDist(${x},${y})<CART_REACH-.05`))continue;const d=D(x,y,P.x,P.y);if(d<bd){bd=d;best=[x,y]}}return best||[c.x,c.y+1]}
const supXY=()=>cartOK()?cartStand():[E.SX,E.SY];
const atSup=()=>CM()?E.cartNear():D(E.P.x,E.P.y,E.SX,E.SY)<1.2;
const cartBlock=()=>{if(!cartOK()||E.CART.held)return null;const[x0,y0,x1,y1]=E.cartBox(E.CART.x,E.CART.y,E.CART.f);return[x0,y0,x1,y1]};
// the next thing on the shopping list (null when all bought)
function nextBuy(){const U=E.UP;let a=0;for(const id of BUY){if(id==='armor'){a++;if(U.armor<a)return id}else if(!U[id])return id}return null}
function wantShop(){if(!cartOK())return false;const it=E.cartItems(),nb=nextBuy(),i=nb&&it.find(q=>q.id===nb),mk=it.find(q=>q.id==='mask');
  return !!(i&&i.ok)||!!(mk&&mk.ok)||E.carryN()>=CARRYL*.8||(E.charges<3&&it.find(q=>q.id==='bomb').ok&&(!i||E.CART.bank.s+E.P.carry.s>=i.s+3))}
// what to do next at the cart (banking aside: opening it banks): the mask, the next upgrade on the list, a bomb from spare salvage; null when done
function shopPick(){const it=E.cartItems(),nb=nextBuy(),i=nb&&it.find(q=>q.id===nb),mk=it.find(q=>q.id==='mask');if(mk&&mk.ok)return'mask';if(i&&i.ok)return nb;
  const bm=it.find(q=>q.id==='bomb'),av=E.CART.bank.s+E.P.carry.s,keep=i?i.s:0;return bm&&bm.ok&&E.charges<(nb?4:8)&&av-3>=keep?'bomb':null}
const FIGOF={armor:0,mask:0,cart:1,reach:2,width:2,dmg:2,bomb:2};
const bought=id=>log(id==='bomb'?`built a bomb (${E.charges})`:id==='mask'?'built the mask filter':`bought ${id}${id==='armor'?' '+E.UP.armor:''} (bank ${E.CART.bank.c}c ${E.CART.bank.s}s)`);
// watching, it opens the cart like a player does (fade, pick the figure, buy, close). The world is paused meanwhile, so timers drive it
function menuShop(){if(st.menu)return;E.ev('cartMenu(true)');if(!E.ev('cartMenuOn'))return;st.menu=1;log(`opened the cart (bank ${E.CART.bank.c}c ${E.CART.bank.s}s)`);
  const step=()=>{if(!E.ev('cartMenuOn')){st.menu=0;return}const id=shopPick();if(!id){setTimeout(()=>{E.ev('cartMenu(false)');st.menu=0;st.shopping=false},600);return}
    if(E.ev('CM.sel')!==FIGOF[id])E.ev(`cmPick(${FIGOF[id]})`);setTimeout(()=>{E.ev(`cmBuy('${id}')`);bought(id);setTimeout(step,500)},450)};setTimeout(step,1300)}
// at the cart: open it (banks what it carries), then one purchase per tick
function shop(){if(window.BOTWATCH&&!window.BOTRUN){if(st.menu)return true;if(!st.menuDone||E.t-st.menuDone>2){st.menuDone=E.t;menuShop();return true}st.shopping=false;return false}
  if(E.carryN()>0&&E.cartDo('bank'))log(`banked (bank ${E.CART.bank.c}c ${E.CART.bank.s}s)`);const id=shopPick();if(id&&E.cartDo(id)){bought(id);return true}return false}
// a field the cart itself can follow: tiles where it fits, walls kept at arm's length
function cartField(tx,ty){const W=E.W,H=E.H,N=W*H,f=new Float32Array(N).fill(1e9),ok=new Int8Array(N).fill(-1);
  const K=kmap(),pass=k=>{if(ok[k]<0){const x=k%W,y=(k/W)|0;ok[k]=K&&!K[k]?0:E.cartFits(x+.5,y+.5,0)||E.cartFits(x+.5,y+.5,1)?1:0}return ok[k]};
  const pen=k=>{const x=k%W,y=(k/W)|0;let n=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(E.isSolid(x+a,y+b))n++;return n?2.5:0};
  const bk=[];const push=(d,k)=>{const i=Math.floor(d*2);(bk[i]||(bk[i]=[])).push(k)};const s=tx+ty*W;f[s]=0;push(0,s);
  for(let i=0;i<bk.length;i++){const B=bk[i];if(!B)continue;for(let j=0;j<B.length;j++){const k=B[j];if(Math.floor(f[k]*2)!==i)continue;const x=k%W,y=(k/W)|0;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+a,ny=y+b;if(nx<1||ny<1||nx>=W-1||ny>=H-1)continue;const n=nx+ny*W;if(!pass(n))continue;if(a&&b&&(!pass(x+a+y*W)||!pass(x+(y+b)*W)))continue;
      const nd=f[k]+(a&&b?1.41:1)+pen(n);if(nd<f[n]){f[n]=nd;push(nd,n)}}}}
  return f}
function fieldStep(f,x,y){const W=E.W,px=Math.floor(x),py=Math.floor(y);let bv=f[px+py*W],best=null;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const v=f[px+a+(py+b)*W];if(v<bv){bv=v;best=[px+a+.5,py+b+.5]}}
  if(!best)return null;const dx=best[0]-x,dy=best[1]-y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
// furniture hemming the cart in: the nearest burnable piece just ahead of it or beside it (not iron or stone, not a barrel, not one that wouldn't take)
function cartFurnBlock(c,pk){const S=E.ev('solid'),F=E.ev('furn'),FT=E.ev('FT'),W=E.W,hx=Math.cos(c.a),hy=Math.sin(c.a),tx=Math.floor(c.x),ty=Math.floor(c.y);let best=null,bs=1e9;
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=tx+a,y=ty+b,k=x+y*W;if(!(S[k]===2||S[k]===8)||!F[k]||F[k]===FT.ALTAR||F[k]===FT.CANDST||F[k]===FT.STABLE||F[k]===FT.TIPPED||(pk.skip&&pk.skip.has(k)))continue;
    const dx=x+.5-c.x,dy=y+.5-c.y,d=Math.hypot(dx,dy),fw=(dx*hx+dy*hy)/(d||1);if(d>1.9||fw<-.2)continue;const sc=d-fw*.6;if(sc<bs){bs=sc;best=k}}return best}
// push the cart to (x,y); returns an input, or null once it's there (or the push is given up)
function pushTo(x,y){const c=E.CART,P=E.P,cd=c.d??c.f*2,dir=[Math.cos(cd*Math.PI/4),Math.sin(cd*Math.PI/4)];
  if(D(c.x,c.y,x,y)<1.3){if(c.held){E.cartLetGo();log(`cart parked (${c.x.toFixed(0)},${c.y.toFixed(0)})`)}return null}
  const pk=st.push||(st.push={x,y,f:null,best:1e9,bestT:E.t,fails:0,ft:0,last:E.t,acc:0});
  if(pk.x!==x||pk.y!==y){Object.assign(pk,{x,y,f:null,best:1e9,bestT:E.t,fails:0,acc:0})}
  // only time spent at the cart counts toward giving up (pickups and fights in between don't)
  {const gap=E.t-pk.last;pk.last=E.t;if(gap>.5)pk.bestT+=gap;else pk.acc+=gap}
  if(!c.held&&D(P.x,P.y,c.x,c.y)>2.5)pk.bestT=E.t;// walking back to it doesn't count as being stuck
  // burning furniture out of its way: let go, stand off in reach, flame it till it's ash (or give up on that piece after a while)
  if(pk.clr){const k=pk.clr.k,S=E.ev('solid');if(!S[k]||E.t>pk.clr.until){if(S[k])(pk.skip||(pk.skip=new Set)).add(k);else log('burned furniture out of the cart\'s way');pk.clr=null;pk.bestT=E.t;pk.stall=0;pk.f=null}
    else{st.mode='cart-clear';st.pushing=false;if(c.held)E.cartLetGo();const fx=k%E.W+.5,fy=((k/E.W)|0)+.5,d=D(fx,fy,P.x,P.y);pk.bestT=E.t;
      if(d<1.3)return steer(P.x-fx,P.y-fy);if(d>E.flameR()*.8||!E.losClear(P.x,P.y,fx,fy))return goTo(fx,fy,Math.max(1.4,Math.min(2.2,E.flameR()*.6)));
      P.aim=Math.atan2(fy-P.y,fx-P.x);window.BOTAIM=P.aim;E.setBurn(true);return[0,0]}}
  // webbing stops the cart: let go, stand off out of it, burn it, then take the handles again
  if(pk.web){const k=pk.web.k;if(!(E.webT[k]>.3)||E.webB[k]>0||E.t>pk.web.until){if(E.t>pk.web.until&&E.webT[k]>.3)(pk.skip||(pk.skip=new Set)).add('w'+k);else log('burned the web off the cart\'s way');pk.web=null;pk.bestT=E.t;pk.stall=0}
    else{st.mode='cart-web';st.pushing=false;if(c.held)E.cartLetGo();const fx=k%E.W+.5,fy=((k/E.W)|0)+.5,d=D(fx,fy,P.x,P.y);pk.bestT=E.t;
      if(d<1.4)return steer(P.x-fx,P.y-fy);if(d>E.flameR()*.8||!E.losClear(P.x,P.y,fx,fy))return goTo(fx,fy,Math.max(1.6,Math.min(2.2,E.flameR()*.6)));
      P.aim=Math.atan2(fy-P.y,fx-P.x);window.BOTAIM=P.aim;E.setBurn(true);return[0,0]}}
  if(c.held){const wk=cartWebAhead(c);if(wk!=null&&!(pk.skip&&pk.skip.has('w'+wk))){pk.web={k:wk,until:E.t+12};log('cart stopped by webbing: burning it');return[0,0]}}
  if(!pk.f||E.t-pk.ft>20){pk.f=cartField(Math.floor(x),Math.floor(y));pk.ft=E.t}
  const dc=pk.f[Math.floor(c.x)+Math.floor(c.y)*E.W];if(dc<pk.best-.5){pk.best=dc;pk.bestT=E.t}
  if(E.t-pk.bestT>6&&!(pk.acc>90)){const fb=cartFurnBlock(c,pk);if(fb!=null){pk.clr={k:fb,until:E.t+10};log('cart hemmed in by furniture: burning it');return[0,0]}}
  if(E.t-pk.bestT>6||pk.acc>90){if(c.held)E.cartLetGo();pk.fails++;pk.bestT=E.t;if(pk.fails>=3||pk.acc>90){log(`cart stuck: parked where it is (${c.x.toFixed(0)},${c.y.toFixed(0)})`);st.parkDone=st.park;return null}}
  if(!c.held){const[hx,hy]=E.cartHand(c),ok=(x,y)=>[[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28]].every(([a,b])=>!E.isSolid(Math.floor(x+a),Math.floor(y+b)));
    if(!ok(hx,hy)){// handles against a wall: go to an open side and press into it till it swings round to you (the game turns it)
      if(!pk.side||E.t>pk.side.until){let b=null,bd=1e9;for(let q=0;q<8;q++){const a=q*Math.PI/4;for(const r of[.75,.95,1.15]){const sx=c.x+Math.cos(a)*r,sy=c.y+Math.sin(a)*r;if(!ok(sx,sy)||E.ev(`cartDist(${sx},${sy})`)>.4)continue;const d=D(sx,sy,P.x,P.y);if(d<bd){bd=d;b=[sx,sy]}break}}
        if(!b||(pk.side&&pk.side.n>=3)){log('cart handle against a wall and no side to turn it from: parked');st.parkDone=st.park;return null}pk.side={x:b[0],y:b[1],until:E.t+10,n:(pk.side?pk.side.n:0)+1}}
      st.mode='cart-turn';pk.bestT=E.t;if(D(pk.side.x,pk.side.y,P.x,P.y)>.25)return goTo(pk.side.x,pk.side.y,.15);const dx=c.x-P.x,dy=c.y-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
    pk.side=null;
    // can't get on the handles (set down at an angle by a wall): walk into the cart and keep pressing; it swings round to you
    if(pk.gt0==null)pk.gt0=E.t;if(E.t-pk.gt0>4){st.mode='cart-turn';pk.bestT=E.t;if(E.t-pk.gt0>9)pk.gt0=E.t;if(E.ev(`cartDist(${P.x},${P.y})`)>.4)return goTo(c.x,c.y,.3);const dx=c.x-P.x,dy=c.y-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}
    return grab(c,hx,hy,dir)}
  pk.gt0=null;
  st.mode='cart-push';st.pushing=true;
  // jammed against a corner: wiggle (straight on, or turned a little either way) for a moment
  {const mv=pk.lx==null?1:D(c.x,c.y,pk.lx,pk.ly);pk.lx=c.x;pk.ly=c.y;pk.stall=mv<.004?(pk.stall||0)+1/60:0;
   if(pk.wig&&E.t<pk.wig.t)return pk.wig.v;if(pk.stall>.7){pk.stall=0;{const fb=cartFurnBlock(c,pk);if(fb!=null&&(pk.wigs=(pk.wigs||0)+1)>=2){pk.wigs=0;pk.clr={k:fb,until:E.t+10};log('cart hemmed in by furniture: burning it');return[0,0]}}const r=[0,.6,-.6,Math.PI,Math.PI-.8,Math.PI+.8,Math.PI][Math.floor(Math.random()*7)],h=c.a+r;// turned either way, or backed off (straight back reverses it)
   pk.wig={t:E.t+.8+Math.random()*.6,v:[Math.cos(h),Math.sin(h)]};return pk.wig.v}}
  let v=fieldStep(pk.f,c.x,c.y);if(!v){const dx=x-c.x,dy=y-c.y,l=Math.hypot(dx,dy)||1;v=[dx/l,dy/l]}
  // by a wall: square up with the gap (straight along the axis that leads on) and keep to the middle of the tile; a turned cart won't pass a one-tile gap
  {const tx=Math.floor(c.x),ty=Math.floor(c.y),W=E.W;let tight=false;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(E.isSolid(tx+a,ty+b))tight=true;
   if(tight){const cs=[[Math.sign(Math.round(v[0]*10)),0],[0,Math.sign(Math.round(v[1]*10))]].filter(q=>(q[0]||q[1])&&!E.isSolid(tx+q[0],ty+q[1]));
     if(cs.length){cs.sort((p,q)=>pk.f[tx+p[0]+(ty+p[1])*W]-pk.f[tx+q[0]+(ty+q[1])*W]);const q=cs[0],lat=q[0]?ty+.5-c.y:tx+.5-c.x,k=Math.max(-.6,Math.min(.6,lat*2.5));
       v=q[0]?[q[0],k]:[k,q[1]];const l=Math.hypot(v[0],v[1]);v=[v[0]/l,v[1]/l]}}}
  // a ground bug just ahead: lean into it and run it down (no more than ~50 degrees off the way)
  {let tg=null,ts=1e9;for(const m of E.mites){if(!crushable(m))continue;const dx=m.x-c.x,dy=m.y-c.y,d=Math.hypot(dx,dy);if(d>3||d<.2)continue;const cs=(dx*v[0]+dy*v[1])/d;if(cs<.65)continue;const sc=d-cs;if(sc<ts){ts=sc;tg=[dx/d,dy/d]}}
   if(tg){const l=Math.hypot(v[0]+tg[0]*1.5,v[1]+tg[1]*1.5)||1;v=[(v[0]+tg[0]*1.5)/l,(v[1]+tg[1]*1.5)/l];if(st.mode!=='cart-crush'&&!(st.crushLogT>E.t)){st.crushLogT=E.t+10;log('running bugs down with the cart')}st.mode='cart-crush'}}
  // never ask it to turn back on itself: it can't pivot past ~150 degrees
  const a=c.a,w=Math.atan2(v[1],v[0]);let d=w-a;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;if(Math.abs(d)>2.3){const s=a+Math.sign(d)*1.2;v=[Math.cos(s),Math.sin(s)]}
  return v}
// take hold of the handles: come round (the parked cart is solid) to a spot just behind them on the cart's line, then walk straight in along its facing
function grab(c,hx,hy,dir){const P=E.P;let g=st.grab;if(!g||g.d!==c.d||D(g.hx,g.hy,hx,hy)>.05)g=st.grab={d:c.d,hx,hy,ph:'stage',t:E.t};
  let sx=hx-dir[0]*.8,sy=hy-dir[1]*.8;if(!walkable(sx,sy,hx,hy)){sx=hx-dir[0]*.45;sy=hy-dir[1]*.45}
  const rx=P.x-hx,ry=P.y-hy,back=-(rx*dir[0]+ry*dir[1]),off=rx*dir[1]-ry*dir[0];// how far behind the handles we stand, and how far off their line
  if(g.ph==='stage'){if(D(sx,sy,P.x,P.y)<.2||(back>.1&&back<1.2&&Math.abs(off)<.15)){g.ph='step';g.t=E.t}else{st.mode='cart-handle';return goTo(sx,sy,.15)}}
  if(E.t-g.t>1.5||Math.abs(off)>.35||back<-.35){g.ph='stage';g.t=E.t;st.mode='cart-handle';return goTo(sx,sy,.15)}
  // straight in, nudged back onto the line (the game takes hold only when you walk along its facing)
  st.mode='cart-grab';st.pushing=true;const k=Math.max(-.45,Math.min(.45,-off*2.5)),vx=dir[0]+dir[1]*k,vy=dir[1]-dir[0]*k,l=Math.hypot(vx,vy);return[vx/l,vy/l]}
// where to keep the cart for zone n: by a fireplace near it if one has room, else 8-12 steps from the crack on the way in
function openNear(x,y){let b=[Math.floor(x),Math.floor(y)],bd=1e9;for(let yy=Math.floor(y)-4;yy<=y+4;yy++)for(let xx=Math.floor(x)-4;xx<=x+4;xx++){if(E.isSolid(xx,yy))continue;const d=D(xx+.5,yy+.5,x,y);if(d<bd){bd=d;b=[xx,yy]}}return b}
function parkFor(n){if(st.park&&st.park.n===n)return st.park;const W=E.W,o=openNear(n.fx,n.fy),f=bfs(o[0],o[1],40),c=E.CART;let best=null,bs=1e9;
  const cr=cartField(Math.floor(c.x),Math.floor(c.y)),fits=(x,y)=>cr[x+y*W]<1e8&&(E.cartFits(x+.5,y+.5,0)||E.cartFits(x+.5,y+.5,1));/* only spots the cart can be pushed to: never past a nest room's rubble */
  for(const h of E.hearths){const hk=Math.floor(h.x)+Math.floor(h.y+1)*W;if(!(f[hk]<34))continue;for(let b=1;b<=3;b++)for(let a=-2;a<=2;a++){const x=Math.floor(h.x)+a,y=h.ty+1+b;if(!fits(x,y)||f[x+y*W]>=1e8)continue;const s=f[hk]*.5+Math.abs(a)+b;if(s<bs){bs=s;best={x:x+.5,y:y+.5,h}}}}
  // no fireplace: the safest spot (cartDanger: light, away from cracks and nests) 11+ tiles from the crack so it stays out of the woken zone's reach, then the
  // shortest push. The lair is never safe (off-screen in the hall the cart goes almost at once), so for the boss it waits outside the great hall
  if(!best){const boss=!!n.bossOnly,fb=boss?bfs(o[0],o[1],60):f,cf=bfs(Math.floor(c.x),Math.floor(c.y),400),gr=E.ev(`L1R.find(r=>r.id==='great')`);
    for(let k=0;k<W*E.H;k++){const x=k%W,y=(k/W)|0;if(fb[k]<11||fb[k]>(boss?60:26)||D(x+.5,y+.5,n.fx,n.fy)<11)continue;if(boss&&gr&&gr.has(x,y))continue;if(cf[k]>=1e8||!fits(x,y))continue;
      const dg=E.ev(`cartDanger(${x+.5},${y+.5})`),s=dg*25+cf[k]*.08+fb[k]*.2;if(s<bs){bs=s;best={x:x+.5,y:y+.5,h:null,dg}}}}
  st.park=best?Object.assign(best,{n}):{n,x:c.x,y:c.y,h:null};if(best)log(`cart: parking for the next zone ${best.h?'by a fireplace':best.dg!=null?'at the safest spot (danger '+best.dg.toFixed(2)+')':'near its door'} (${best.x.toFixed(0)},${best.y.toFixed(0)})`);return st.park}
// light the fireplace by the cart: stand in front, flame into it
function lightAt(h){const P=E.P,sx=h.x,sy=h.ty+2.2;if(D(sx,sy,P.x,P.y)>.5)return goTo(sx,sy,.4);P.aim=-Math.PI/2;window.BOTAIM=P.aim;E.setBurn(true);return[0,0]}
// busted: burn the webs off the parts, kill the guards, carry each back to the wreck
function rebuild(){const P=E.P,c=E.CART;if(P.part){st.mode='cart-rebuild';return goTo(c.wreck.x,c.wreck.y,1.1)}
  const ps=E.drops.filter(d=>d.kind==='part'&&d.life>0).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y)),d=ps[0];if(!d)return null;
  if(d.web>0){st.mode='cart-web';if(P.fuel<8)return goTo(d.x,d.y,.2);if(D(d.x,d.y,P.x,P.y)<1.9){P.aim=Math.atan2(d.y-P.y,d.x-P.x);window.BOTAIM=P.aim;E.setBurn(true);return[0,0]}return goTo(d.x,d.y,1.6)}
  const g=d.guard&&d.guard.filter(q=>!q.dead).sort((a,b)=>D(a.x,a.y,P.x,P.y)-D(b.x,b.y,P.x,P.y))[0];
  if(g){st.mode='cart-guards';const e=D(g.x,g.y,P.x,P.y);if(e<E.flameR()*.8&&E.losClear(P.x,P.y,g.x,g.y)){P.aim=Math.atan2(g.y-P.y,g.x-P.x);window.BOTAIM=P.aim;E.setBurn(true);return e<1.3?steer(P.x-g.x,P.y-g.y):[0,0]}return goTo(g.x,g.y,1)}
  st.mode='cart-part';return goTo(d.x,d.y,.25)}
// guard the cart: thieves on their way to it (or at it) and swarms round it; it stays on until the cart is clear, so it doesn't flip back to the fight
function cartDefend(){const P=E.P,c=E.CART,cd=(m)=>D(m.x,m.y,c.x,c.y);
  const th=E.mites.filter(m=>m.thief&&!m.dead&&(m.thief.phase==='go'||m.thief.phase==='gnaw'||m.thief.n>0&&cd(m)<10)&&reach(m.x,m.y));
  const sw=E.mites.filter(m=>!m.dead&&!m.thief&&cd(m)<4.5&&reach(m.x,m.y)),att=E.cartAttended(),due=!att&&(c.unatt||0)*(c.dng??1)>(E.UP.cart?200:100)*.55;
  /* left too long it comes apart on its own (thieves or not): only standing by it resets that, so a defence ends at the cart */
  const call=c.alarm||th.length||sw.length>=(st.def?2:5)||due||st.def&&!att;
  if(!call||P.fuel<3){if(st.def)log('cart clear: back to it');st.def=false;return null}
  if(!st.def){st.def=true;log(due&&!c.alarm&&!th.length?'cart left alone too long: going back to it':`the hawk is calling (${th.length} thieves, ${sw.length} round the cart): back to the cart`)}
  const all=th.concat(sw).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y)),m=all[0];st.mode='cart-defend';
  if(!m)return goTo(c.x,c.y,1.6);const e=D(m.x,m.y,P.x,P.y);
  if(e<E.flameR()*.8&&E.losClear(P.x,P.y,m.x,m.y)){P.aim=Math.atan2(m.y-P.y,m.x-P.x);window.BOTAIM=P.aim;E.setBurn(true);return e<1.1?steer(P.x-m.x,P.y-m.y):[0,0]}
  return goTo(m.x,m.y,1)}
// ground bugs the cart can run down: not flying, not mid-hop
const crushable=m=>m&&!m.dead&&!m.fly&&!((m.z||0)>.2)&&E.mites.includes(m);
// webbing across the cart's way: the first live web tile in its box one step ahead
function cartWebAhead(c){const W=E.W,hx=Math.cos(c.a),hy=Math.sin(c.a),f=c.f;for(const s of[.35,.7]){const b=E.cartBox(c.x+hx*s,c.y+hy*s,f);
  for(let yy=Math.floor(b[1]);yy<=Math.floor(b[3]);yy++)for(let xx=Math.floor(b[0]);xx<=Math.floor(b[2]);xx++){const k=xx+yy*W;if(E.webT[k]>.3&&!(E.webB[k]>0))return k}}return null}
// between zones with the cart: get the pack back, shop, move the cart up, light its fire
function cartBetween(){const P=E.P,c=E.CART;
  // something at the cart: go back and burn the thieves (their stacks drop where they die and get picked up on the way)
  {const th=E.mites.filter(m=>m.thief&&!m.dead&&reach(m.x,m.y)).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y))[0];if(th&&c.state==='ok'){if(st.mode!=='thief')log('thieves at the cart');st.mode='thief';
    const e=D(th.x,th.y,P.x,P.y);if(e<E.flameR()*.8&&E.losClear(P.x,P.y,th.x,th.y)){P.aim=Math.atan2(th.y-P.y,th.x-P.x);window.BOTAIM=P.aim;E.setBurn(true);return[0,0]}return goTo(th.x,th.y,1)}}
  {const pk=E.drops.find(d=>d.kind==='pack'&&d.life>0&&reach(d.x,d.y));if(pk){if(st.mode!=='pack')log(`fetching the dropped pack (${pk.c}c ${pk.s}s)`);st.mode='pack';return goTo(pk.x,pk.y,.2)}}
  if(c.state==='busted'){st.bustAt=E.t;if(!st.bustLog){st.bustLog=1;log('cart busted: rebuilding')}return rebuild()}st.bustLog=0;
  const shopNow=wantShop();if(shopNow||st.shopping){if(!E.cartNear()){st.mode='cart-shop';const s=cartStand();return goTo(s[0],s[1],.3)}st.shopping=true;st.mode='shop';if(shop())return[0,0];st.shopping=false}
  // the next zone (harness knows the cracks); with the wings clear, the great hall
  let n=st.park&&st.park.n.state==='dormant'&&!st.park.n.bossOnly?st.park.n:null,nd=1e9;if(!n)for(const q of E.nests){if(q.state!=='dormant'||q.bossOnly)continue;const d=D(q.fx,q.fy,c.x,c.y);if(d<nd){nd=d;n=q}}
  if(!n&&E.BF&&E.BF.n&&E.BF.n.state!=='dead')n=E.BF.n;if(!n)return null;
  const pk=parkFor(n);if(st.parkDone===pk)return st.lit===pk||!pk.h||pk.h.lit||D(c.x,c.y,pk.h.x,pk.h.y)>5?null:litStep(pk);
  if(D(c.x,c.y,pk.x,pk.y)<1.3){if(c.held){E.cartLetGo();return[0,0]}st.parkDone=pk;return null}
  const v=pushTo(pk.x,pk.y);if(v)return v;return null}
function litStep(pk){const h=pk.h;if(h.lit){st.lit=pk;return null}if(st.litFor!==pk){st.litFor=pk;st.litT=E.t+12;log('lighting the fireplace by the cart')}if(E.t>st.litT){st.lit=pk;return null}st.mode='light';return lightAt(h)}
// ---- main decision ----
// ---- courtyard tour: walk to each prop (trees, statues, rocks, bushes, columns), look at it a moment, move on ----
// where to stand to look at a thing: a known tile a step off it (mostly in front), that can be walked to; null if none yet
// ---- the bog: stuck in the mud, wiggle free; then find Worb's hut (only once it has been seen; till then look round, keeping to the boards)
// and walk up to it for the wading boots. Gaps in the boardwalk are crossed through the mud without stopping. With the boots: the wander
/* the bog's goal: Worb's hut, once seen */
function bogHutGoal(){const G=window.__CY.gard(),P=E.P,H=G.isle,hx=H.x,hy=H.yb+1.2;
  if(sawT(hx,H.yb)||sawT(hx,hy)){if(!st.hutLog){st.hutLog=1;log('saw Worb\'s hut')}if(reach(hx,hy)){st.mode=(P.sink||0)>.05?'bog-wade':'bog-hut';return goTo(hx,hy,.8)}}return null}
function bogStep(dt){const G=window.__CY&&window.__CY.gard&&window.__CY.gard();if(!(G&&G.crag&&G.isle&&E.ev('typeof bogSoft')==='function'))return null;const P=E.P,go=v=>{st.want=!!(v&&(v[0]||v[1]));window.BOTMODE=st.mode;return v};
  if(P.stk||(P.sink||0)>.55){/* stuck: wiggle (about five a second, as a player can) until it lets go */if(st.mode!=='bog-wiggle')log(`stuck in the mud (${(P.sink*100).toFixed(0)}% under): wiggling`);st.mode='bog-wiggle';st.wg=(st.wg||0)+1;const v=go([Math.floor(st.wg/6)%2?1:-1,0]);st.want=false/* held fast on purpose: no stuck nudge */;return v}
  /* in a pool (knocked, dodged or jumped in): wade out to the shore the shortest way, round the raised planks (no climbing back up onto them).
     Searched on a half-tile grid with the game's own footing test, since a plank crossing a tile leaves water beside it */
  {const W=E.W,M=bogW(),px=Math.floor(P.x),py=Math.floor(P.y),k0=px+py*W;if(M&&E.ev('gard.wet[Math.floor(P.x)+Math.floor(P.y)*W]&&!bogOnBoard(P.x,P.y)')/* in the water, as the game counts it (beside the planks too) */){
    if(!st.wade||E.t-st.wade.t>.5||D(st.wade.x0,st.wade.y0,P.x,P.y)>1){const w=E.ev(`(()=>{const x0=${P.x},y0=${P.y},S=.5,R=24,id=(i,j)=>(i+R)*(2*R+1)+(j+R),pr=new Map([[id(0,0),-1]]),Q=[[0,0]];let end=null;
        const dry=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*W;return!solid[k]&&!bogOverW(x,y)&&!(gard.wet&&gard.wet[k])};
        for(let q=0;q<Q.length&&!end;q++){const[i,j]=Q[q];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(Math.abs(ni)>R||Math.abs(nj)>R||pr.has(id(ni,nj)))continue;const x=x0+ni*S,y=y0+nj*S;if(isSolid(Math.floor(x),Math.floor(y))||bogOnBoard(x,y))continue;pr.set(id(ni,nj),id(i,j));if(dry(x,y)){end=[ni,nj];break}Q.push([ni,nj])}}
        if(!end)return null;const path=[];let c=id(end[0],end[1]);while(c!==id(0,0)&&c>=0){const i=Math.floor(c/(2*R+1))-R,j=c%(2*R+1)-R;path.push([x0+i*S,y0+j*S]);c=pr.get(c)}path.reverse();return path.slice(0,4).concat([path[path.length-1]])})()`);
      st.wade={t:E.t,x0:P.x,y0:P.y,w}}
    const w=st.wade.w;if(!(w&&w.length)&&!st.wadeNo){st.wadeNo=1;log(`in the water at (${P.x.toFixed(1)},${P.y.toFixed(1)}): no way out found`)}if(w&&w.length){st.wadeNo=0;let g=w[Math.min(2,w.length-1)];if(D(w[w.length-1][0],w[w.length-1][1],P.x,P.y)<1.5)g=w[w.length-1];
      if(st.mode!=='bog-dry')log(`in the water (after ${st.mode}): wading out to the shore`);st.mode='bog-dry';const dx=g[0]-P.x,dy=g[1]-P.y,l=Math.hypot(dx,dy)||1;return go([dx/l,dy/l])}}}
  if(E.ev('BOOTS')&&!E.ev('bogTowers.length&&dfbs.some(dfbLive)'))return null;/* with the boots the mud's no danger; but the tower's fight goes on */
  const T=threats();{const tw=E.ev('bogTowers[0]');if(tw&&E.ev('P.onShell')===tw&&((tw.lv??2)<2||E.ev('TWR_CUT')&&E.P.y-tw.y>E.ev('TWR.RC')/16-.6)){const v=towerStep(T);if(v)return go(v)}}/* inside the tower: nothing reaches you there, so no dodging out of it */{const dg=dodge(T);if(dg)return go(dg)}bombRule(T);{const v=towerStep(T);if(v)return go(v)}{const v=turtStep(T);if(v)return go(v)}
  if((P.sink||0)>.05){/* sinking: no stopping to fight, keep on for the boards */burnNear(T)}else{/* a strider out on its pool stays put until you step in: let it be */const f=engage(T.filter(q=>q.kind!=='strider'||D(q.x,q.y,P.x,P.y)<2.5),5.5,null,1);if(f)return go(f)}
  /* in the mud and off a crossing's line: make for the nearest boards or firm peat it knows */
  const MF=mudFn(),k0=Math.floor(P.x)+Math.floor(P.y+.2)*E.W;if(MF&&MF(k0)&&((P.sink||0)>.25||st.mode==='bog-out'&&(P.sink||0)>.02)){reach(P.x,P.y);const W=E.W,px=Math.floor(P.x),py=Math.floor(P.y);let b=null,bd=1e9;for(let y=py-8;y<=py+8;y++)for(let x=px-8;x<=px+8;x++){const k=x+y*W;if(x<0||y<0||x>=W||y>=E.H||!st.seen[k]||E.isSolid(x,y)||MF(k)||G.wet&&G.wet[k])continue;if(st.pf[k]>=1e8)continue;const d=st.pf[k]+(st.field&&st.field[k]<st.field[k0]?0:BOG_MUD*1.5)/* on across a break in the walk rather than back */;if(d<bd){bd=d;b=[x+.5,y+.5]}}/* the nearest by the way there (round a pool, not across it) */
    if(b){if(st.mode!=='bog-out')log(`sinking (${(P.sink*100).toFixed(0)}%): out to firm footing ${bd.toFixed(1)} off`);st.mode='bog-out';return go(goTo(b[0],b[1],.3))}}
  /* boosts and fuel cans it has seen (the huts hold both): the shared pickup rule, as anywhere else */
  {const v=pickStep(T,0);if(v)return go(v)}
  {const v=bogHutGoal();if(v)return go(v)}
  {const v=pickStep(T,1);if(v)return go(v)}
  /* an abandoned hut it has seen: one of the crates, barrels and sacks inside hides a boost. Searched in one visit: set every piece alight
     one after another, stay inside while they burn down, take what turns up (the pickup rule, close by), and only then move on */
  {const W=E.W,fr=E.flameR();st.hutD=st.hutD||new Set();const inR=(R,d)=>d.x>=R.x-.5&&d.x<=R.x+R.w+.5&&d.y>=R.y-.5&&d.y<=R.y+R.d+1,
      stand=R=>(R.stash||[]).filter(k=>E.solid[k]===2&&E.furn[k]),unlit=R=>stand(R).filter(k=>!(E.fburn[k]>0)&&st.seen[k]),
      loot=R=>E.drops.filter(d=>(d.kind==='mod'||d.kind==='fuel'&&P.fuel<100)&&!d.hid&&d.life>0&&inR(R,d)&&kd(d));
    if(st.hut&&!st.hutD.has(st.hut)&&!stand(st.hut).length&&!loot(st.hut).length){st.hutD.add(st.hut);log(`hut ${st.hut.v}: searched, moving on`);st.hut=null}
    let R=st.hut&&!st.hutD.has(st.hut)?st.hut:null;
    if(!R)R=(G.ruins||[]).filter(R=>!st.hutD.has(R)&&!(R.botOff>E.t)&&unlit(R).length&&D(R.x+R.w/2,R.y+R.d/2,P.x,P.y)<30).sort((a,b)=>D(a.x,a.y,P.x,P.y)-D(b.x,b.y,P.x,P.y))[0]||null;
    if(R){if(st.hut!==R){st.hut=R;st.hutT=E.t;log(`hut ${R.v}: burning everything inside`)}if(E.t-st.hutT>60){R.botOff=E.t+90;st.hut=null;log(`hut ${R.v}: can't get at it, leaving it (${stand(R).map(k=>E.furn[k]+(E.fburn[k]>0?'*':'')+(st.seen[k]?'':'?')).join(',')})`)}else{
      const L=loot(R).filter(d=>(d.rise||0)>=1||d.kind==='fuel').sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y))[0];if(L&&reach(L.x,L.y)){st.mode='bog-stash';return go(goTo(L.x,L.y,.2))}
      let best=null,bd=1e9;for(const k of unlit(R)){const tx=k%W+.5,ty=(k/W|0)+.5;for(let y=R.y;y<=R.y+R.d+2;y++)for(let x=R.x-1;x<=R.x+R.w;x++){if(x<0||y<0||x>=W||y>=E.H||E.isSolid(x,y)||!st.seen[x+y*W])continue;const cx=x+.5,cy=y+.5,d=D(cx,cy,tx,ty);if(d<1.0||d>fr*.85||!reach(cx,cy)||!flameClear(cx,cy,tx,ty))continue;const c=pd(cx,cy);if(c<bd){bd=c;best=[cx,cy,tx,ty]}}}
      if(P.weapon==='sword'&&!(P.swordT>0))E.ev('swapWeapon()');st.mode='bog-stash';
      if(best){if(D(best[0],best[1],P.x,P.y)>.4)return go(goTo(best[0],best[1],.3));P.aim=Math.atan2(best[3]-P.y,best[2]-P.x);window.BOTAIM=P.aim;if(P.fuel>1)E.setBurn(true);return go([0,0])}
      /* all it can see is alight (or some is out of sight in a corner): into the middle of the hut, to see the rest and wait for the fire to burn down and show what it hid */
      let m=null,md=1e9;for(let y=R.y+1;y<R.y+R.d-1;y++)for(let x=R.x+1;x<R.x+R.w-1;x++){if(E.isSolid(x,y)||!reach(x+.5,y+.5))continue;const q=D(x+.5,y+.5,R.x+R.w/2,R.y+R.d/2)+(E.fburn[x+1+y*W]>0||E.fburn[x-1+y*W]>0||E.fburn[x+(y-1)*W]>0?2:0);if(q<md){md=q;m=[x+.5,y+.5]}}
      if(!m)/* the inside not seen yet: as near its middle as it can get, which brings it in sight */for(let y=R.y-3;y<R.y+R.d+3;y++)for(let x=R.x-3;x<R.x+R.w+3;x++){if(x<0||y<0||x>=W||y>=E.H||E.isSolid(x,y)||!reach(x+.5,y+.5))continue;const q=D(x+.5,y+.5,R.x+R.w/2,R.y+R.d/2);if(q<md){md=q;m=[x+.5,y+.5]}}
      if(m&&D(m[0],m[1],P.x,P.y)>.5)return go(goTo(m[0],m[1],.4));return go([0,0])}}}
  /* thorn bushes it has seen across the way: from the boards (or firm peat), a flame's length off, burn the nearest one it can reach that way; fire runs on through the rest */
  {const fr=E.flameR(),W=E.W,spotFor=bu=>{let sp=null,sd=1e9;for(let y=Math.floor(bu.y-bu.r-fr);y<=bu.y+bu.r+fr;y++)for(let x=Math.floor(bu.x-bu.r-fr);x<=bu.x+bu.r+fr;x++){if(x<0||y<0||x>=W||y>=E.H)continue;const k=x+y*W,cx=x+.5,cy=y+.5,d=D(cx,cy,bu.x,bu.y);
        if(d<bu.r+.6||d>bu.r+fr*.8||E.isSolid(x,y)||G.wet[k]&&!G.path[k]||MF&&MF(k)||!st.seen[k]||!reach(cx,cy)||!flameClear(cx,cy,bu.x,bu.y))continue;const c=pd(cx,cy);if(c<sd){sd=c;sp=[cx,cy]}}return sp};
    let bu=null,sp=null;if(st.bush&&!st.bush.b&&!st.bush.gone&&!(st.bush.botOff>E.t)&&st.bushSp){bu=st.bush;sp=st.bushSp}
    else for(const C of(G.bush||[]).filter(C=>!C.b&&!C.gone&&C.tiles.some(k=>st.seen[k])&&!(C.botOff>E.t)&&D(C.x,C.y,P.x,P.y)<18).sort((a,b)=>D(a.x,a.y,P.x,P.y)-D(b.x,b.y,P.x,P.y))){const q=spotFor(C);if(q){bu=C;sp=q;break}}
    if(bu){if(st.bush!==bu){st.bush=bu;st.bushSp=sp;st.bushT=E.t;log('thorn bushes across the way: burning them')}if(E.t-st.bushT>30){bu.botOff=E.t+60;st.bush=null;log('can\'t get at the thorn bushes: leaving them')}
      if(P.weapon==='sword'&&!(P.swordT>0))E.ev('swapWeapon()');st.mode='bog-bush';const bd=D(bu.x,bu.y,P.x,P.y)-bu.r;if(bd<fr*.75&&flameClear(P.x,P.y,bu.x,bu.y)){aimAt(bu.x,bu.y);if(P.fuel>1)E.setBurn(true);/* too close and the stream starts inside it: a step back */if(bd<1.1){const ax=P.x-bu.x,ay=P.y-bu.y,l=Math.hypot(ax,ay)||1;if(walkable(P.x+ax/l*.6,P.y+ay/l*.6,P.x,P.y)&&!(MF&&MF(Math.floor(P.x+ax/l*.6)+Math.floor(P.y+ay/l*.6+.2)*W)))return go([ax/l*.6,ay/l*.6])}return go([0,0])}
      return go(goTo(sp[0],sp[1],.3))}}
  /* all of the boards seen and no hut: look on across the mud */
  let v=exploreStep('looking round the bog');if(!v&&!st.mudOK){st.mudOK=1;st.fr=null;log('the boards are all seen: looking on across the mud');v=exploreStep('across the mud')}
  if(v){if((P.sink||0)>.05)st.mode='bog-wade';return go(v)}return null}
function lookSpot(ob,want,wetBad){const P=E.P,W=E.W,G=window.__CY.gard();reach(P.x,P.y);const pf=st.pf;let best=null,bs=1e9;const r=Math.ceil(want+2);
  for(let y=Math.floor(ob.cy-r);y<=ob.cy+r;y++)for(let x=Math.floor(ob.cx-r);x<=ob.cx+r;x++){if(x<0||y<0||x>=W||y>=E.H||E.isSolid(x,y)||pf[x+y*W]>=1e8)continue;
    const dx=x+.5-ob.cx,dy=y+.5-ob.cy,d=Math.hypot(dx,dy),sc=Math.abs(d-want)+(dy<0?1.5:0)+Math.abs(dx)*.1+(wetBad&&G.crag&&G.wet&&G.wet[x+y*W]?20:0);if(sc<bs){bs=sc;best=[x+.5,y+.5]}}return best}
function cyTour(dt){const P=E.P,CY=window.__CY,G=CY.gard();if(!st.cy){const o=[],add=(k,x,y,w,d)=>o.push({k,cx:x+w/2,cy:y+d/2,r:Math.max(w,d)/2,seen:-1e9});
    for(const t of G.trees)add('tree',t.x-2,t.y-2,5,5);for(const q of G.statues)add('statue',q.x,q.y,2,2);
    for(const q of G.rocks)add('rock',q.x,q.y,q.w,q.d||1);for(const q of(G.bushes||[]))add('bush',q.x,q.y,q.w||1,q.d||1);
    for(const c of CY.cols()||[])if(c.x>=G.rect[0]-1&&c.y>=G.rect[1]-1)add('column',c.x,c.y,c.s||1,c.s||1);
    st.cy={o,cur:null,dwell:0,goT:E.t,n:0};log(`courtyard tour: looking round`)}
  const T=st.cy;
  // anything that comes close: the shared dodge, bomb rule and skirmish, then the tour goes on
  const TH=threats();{const dg=dodge(TH);if(dg)return want0(dg)}bombRule(TH);{const v=engage(TH,3.2);if(v)return want0(v)}
  /* the next thing: the nearest one seen and not yet looked at; none: look round for more; all looked at: start over */
  if(!T.cur){let best=null,bd=1e9;for(const ob of T.o){if(ob.seen>0||!sawT(ob.cx,ob.cy))continue;const d=D(ob.cx,ob.cy,P.x,P.y);if(d>=bd)continue;const at=lookSpot(ob,ob.r+1.6);if(!at){continue}ob.at=at;bd=d;best=ob}
    if(!best){const v=exploreStep('looking round the courtyard');if(v)return want0([v[0]*.55,v[1]*.55]);for(const ob of T.o)ob.seen=-1e9;return want0([0,0])}T.cur=best;T.goT=E.t;T.n++}
  const ob=T.cur;
  if(T.dwell>0){st.mode=`look · ${ob.k} ${T.n}`;P.aim=Math.atan2(ob.cy-P.y,ob.cx-P.x);window.BOTAIM=P.aim;T.dwell-=dt;if(T.dwell<=0){ob.seen=E.t;T.cur=null}return want0([0,0])}
  st.mode=`walk · ${ob.k} ${T.n}`;
  if(D(ob.at[0],ob.at[1],P.x,P.y)<.45||E.t-T.goT>25){T.dwell=2.2+Math.random()*1.3;return want0([0,0])}
  const v=goTo(ob.at[0],ob.at[1],.4);return want0([v[0]*.55,v[1]*.55])}
// ---- the forest (watch mode): wander the whole wood, stopping to look at what's there, burning what comes at you.
// Things worth a look: trees, rocks, logs, ponds (from the shore). The wood is cut into 8-tile cells; the bot keeps count of the time it spends in
// each and heads for things in the cells it knows least, not too far off, so over a few minutes it covers the whole forest rather than one corner.
function forestWander(dt){const P=E.P,G=window.__CY.gard(),W=E.W,go=v=>{st.want=!!(v&&(v[0]||v[1]));window.BOTMODE=st.mode;return v};{const v=bogStep(dt);if(v)return v}
  if(!st.fw){const o=[],add=(k,cx,cy,r)=>o.push({k,cx,cy,r,seen:-1e9});
    for(const t of G.trees)add('tree',t.x+.5,t.y+.5,2.4);for(const q of G.rocks)if(!q.edge/* the crags' edge rocks stand in the toxic water */)add(q.hut?'hut':'rock',q.x+q.w/2,q.y+(q.d||1)/2,Math.max(q.w,q.d||1)/2+.3);
    for(const q of G.logs||[])add('log',q.x+q.w/2,q.y+.5,q.w/2);for(const q of G.pools||[])add('pond',q.x,q.y,q.r+1.4);
    const R=G.rect||[0,0,W,E.H];st.fw={o,cell:new Float32Array(Math.ceil(W/8)*Math.ceil(E.H/8)),cw:Math.ceil(W/8),cur:null,dwell:0,goT:E.t,R};log(`forest wander: looking round`)}
  const F=st.fw,ck=(x,y)=>Math.floor(x/8)+Math.floor(y/8)*F.cw;F.cell[ck(P.x,P.y)]+=dt;
  // anything coming at you: the shared dodge, bomb rule and skirmish (a short look round, so the wander goes on once it's dealt with), then orbs and fuel it has seen
  const T=threats();{const tw=E.ev('bogTowers[0]');if(tw&&E.ev('P.onShell')===tw&&((tw.lv??2)<2||E.ev('TWR_CUT')&&E.P.y-tw.y>E.ev('TWR.RC')/16-.6)){const v=towerStep(T);if(v)return go(v)}}/* inside the tower: nothing reaches you there, so no dodging out of it */{const dg=dodge(T);if(dg)return go(dg)}bombRule(T);{const v=towerStep(T);if(v)return go(v)}{const v=turtStep(T);if(v)return go(v)}{const v=pickStep(T,0);if(v){F.cur=null;return go(v)}}pickWeapon(T,true);const fight=(()=>{const v=engage(T,5.5,null,1);if(v){st.fwF=1;return v}st.fwF=0;return null})();if(fight)return go(fight);
  {const v=pickStep(T,1);if(v){F.cur=null;F.dwell=0;return go(v)}}
  {const v=doorStep()||crumStep();if(v){F.cur=null;F.dwell=0;return go(v)}}/* the map's goal once seen: a door (the abbey's, at the top of the forest) */
  {const v=trailStep(G);if(v){F.cur=null;F.dwell=0;return go(v)}}/* till then, the trail it has seen, up the wood: trails lead somewhere */
  // pick the next thing: in a little-visited cell, not just looked at, not across the whole map
  /* only things it has seen; the stand spot a step off it, mostly in front (south), never in the toxic water. Nothing seen to go to: look round for more */
  if(!F.cur){let best=null,bs=1e9;for(const ob of F.o){if(E.t-ob.seen<240||!sawT(ob.cx,ob.cy))continue;const d=D(ob.cx,ob.cy,P.x,P.y);if(d<3+ob.r)continue;const sc=F.cell[ck(ob.cx,ob.cy)]*2.2+Math.abs(d-14)*.8+Math.random()*10;if(sc<bs&&(ob.at=lookSpot(ob,ob.r+.9,1))){bs=sc;best=ob}}
    if(!best){const v=exploreStep('looking round the wood');if(v)return go(v);for(const ob of F.o)ob.seen=-1e9;return go([0,0])}F.cur=best;F.goT=E.t;log(`wandering to a ${best.k} at (${best.cx.toFixed(0)},${best.cy.toFixed(0)})`)}
  const ob=F.cur;
  if(F.dwell>0){st.mode=`look · ${ob.k}`;{P.aim=Math.atan2(ob.cy-P.y,ob.cx-P.x);window.BOTAIM=P.aim}F.dwell-=dt;if(F.dwell<=0){ob.seen=E.t;F.cur=null}return go([0,0])}
  st.mode=`wander · ${ob.k}`;
  if(D(ob.at[0],ob.at[1],P.x,P.y)<.5||E.t-F.goT>30){F.dwell=1.6+Math.random()*2.4;return go([0,0])}
  const v=goTo(ob.at[0],ob.at[1],.4),sp=.62+.12*Math.sin(E.t*.4);return go([v[0]*sp,v[1]*sp])}
/* the forest's trail, as a player follows it: the furthest bit of it seen so far toward the top of the wood, while there is a building's
   front up there it hasn't found yet (G.abbey; it doesn't know that, only that the trail goes on) */
function trailStep(G){if(!G.abbey||!G.path)return null;const P=E.P,W=E.W;if((E.ev('typeof WDOORS!=="undefined"?WDOORS:[]')||[]).some(d=>d.ks.some(k=>st.seen[k])&&reach(d.out[0],d.out[1])))return null;/* seen and a known way to it: doorStep takes over */
  if(!st.trT||E.t-st.trT>1){st.trT=E.t;st.trAt=null;let by=1e9;for(let k=0;k<E.N;k++){if(G.path[k]!==1||!st.seen[k])continue;const y=(k/W)|0;if(y<by-.5&&y<(st.trY??1e9)&&!E.solid[k]){const x=k%W+.5;if(reach(x,y+.5)){by=y;st.trAt=[x,y+.5]}}}}
  if(st.trAt&&D(st.trAt[0],st.trAt[1],P.x,P.y)>=1.6){if(!st.trLog){st.trLog=1;log('following the trail up the wood')}st.mode='trail';return goTo(st.trAt[0],st.trAt[1],.5)}
  if(st.trAt)st.trY=Math.floor(st.trAt[1]);/* got there: only further up from now on */
  /* the trail lost (under a pond, past a ledge): the edge of what it has seen, the further up the wood the better */
  if(!st.tfT||E.t-st.tfT>2||!st.tf||D(st.tf[0],st.tf[1],P.x,P.y)<1.2){st.tfT=E.t;st.tf=null;const S=st.seen,f=bfs(Math.floor(P.x),Math.floor(P.y),4000);let bs=1e9;
    for(let k=0;k<f.length;k++){if(f[k]>=1e8||!S[k])continue;const x=k%W,y=(k/W)|0;if(E.isSolid(x,y))continue;let fr=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=x+a+(y+b)*W;if(j>=0&&j<E.N&&!S[j])fr=1}if(!fr)continue;const s=f[k]+y*3;if(s<bs){bs=s;st.tf=[x+.5,y+.5]}}}
  if(!st.tf)return null;st.mode='trail-lost';return goTo(st.tf[0],st.tf[1],.6)}
function bossReady(){if(E.BF.n&&E.BF.n.state==='dead')return false;if((!E.ev('NOCART')&&!E.UP.mask)||E.nests.some(n=>!n.bossOnly&&n.state!=='dead'))return false;if(!hallFound())return false;if(E.BF.state!=='quiet'||E.BF.sealed)return true;return !wantShop()&&(!cartOK()||(st.parkDone&&st.parkDone.n===E.BF.n))}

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
  const r=E.ev("(()=>{const q=L1.regions.find(q=>q.id==='ab_north');return q&&q.rects[0]})()");if(!r)return null;const[x,y,w,h]=r,W=E.W;if(st.mzIn&&P.y>y+h)st.mzIn=null/* woke back south of the hall (a death): the way to the maze again */;if(P.y<y-2){st.mzIn=y;return null}/* up in the maze: its own goals (and it explores only the maze from now on, so nothing back south pulls it out again) */if(st.mzIn)return null;
  const k0=sc.ks[sc.ks.length>>1],wx=k0%W+.5,wy=((k0/W)|0)+.5;let tg=[wx,wy+1.2];
  if(sc.st==='open'){tg=[wx,wy];for(let yy=y-3;yy<y+h;yy++){let hit=null;for(let a=0;a<w&&!hit;a++){const tx=x+((w>>1)+(a&1?-(a+1>>1):a>>1));if(tx<x||tx>=x+w)continue;if(st.seen[tx+yy*W]&&!E.isSolid(tx,yy)&&reach(tx+.5,yy+.5))hit=[tx+.5,yy+.5]}if(hit){tg=hit;break}}}
  if(!reach(tg[0],tg[1]))return null;if(st.mode!=='crypt-wall')log(sc.st==='open'?'the wall is up: on to the maze':'the wall is lifting: making for it');st.mode='crypt-wall';
  if(sc.st!=='open'&&D(tg[0],tg[1],P.x,P.y)<.8)return[0,0];return goTo(tg[0],tg[1],.4)}
function headStep(){
  const P=E.P;{const e=(E.ev('typeof skulls!=="undefined"?skulls:[]')||[]).find(e=>!e.studio&&e.st!=='dead');if(e&&!O.noHead&&st.headAt&&!(P.fuel<25&&!e.seen)/* asleep and the tank nearly dry: find fuel first */){const sn=st.ko.has(e)&&vis(e.x,e.y)&&!(e.st==='under'||(e.sk||0)>.5),[hx,hy]=sn?[e.x,e.y]:st.headAt;
      if(!sn&&(D(hx,hy,P.x,P.y)<1.5||!reach(hx,hy))){st.headAt=null;log('the head is gone from where it was: looking for it')}else if(reach(hx,hy)){if(st.mode!=='crypt-head')log(e.seen?'after the head':'going to wake the head');st.mode='crypt-head';return goTo(hx,hy,sn?(e.seen?4.5:3.5):1)}}}return null}

/* doors it has seen (the door template, WDOORS, any map): one that isn't locked it walks up to and opens with Action; a locked one (it rattles,
   or the padlock shows) it stands back from and burns down. A door it can't get through in 25 s it leaves for two minutes */
function doorStep(want){const P=E.P,FTD=E.ev('FT.DOOR'),burnAt=d=>d.burn||[d.x+d.w/2,d.sw<0?d.y+3.2:d.y-2.2],spot=d=>d.locked||d.ks.some(k=>E.fburn[k]>0)?burnAt(d):d.out;
  const dr=(E.ev('typeof WDOORS!=="undefined"?WDOORS:[]')||[]).filter(d=>(!want||d===want)&&d.st==='shut'&&d.ks.some(k=>E.furn[k]===FTD)&&d.ks.some(k=>st.seen[k])&&!(d.botOff>E.t)&&(d.locked?P.fuel>4:1)&&reach(...spot(d))).sort((a,b)=>pd(...spot(a))-pd(...spot(b)))[0];
  if(!dr)return null;const[sx,sy]=spot(dr),burn=spot(dr)!==dr.out;
  if(st.door!==dr){st.door=dr;st.doorT=E.t;log(burn?'a locked door: burning it down':'a door: opening it')}if(E.t-st.doorT>25){dr.botOff=E.t+120;st.door=null;log('can\'t get through that door: leaving it');return null}st.mode=burn?'door-burn':'door-open';
  if(!burn){if(D(sx,sy,P.x,P.y)>.45)return goTo(sx,sy,.3);if(!E.ev('actDo()')){dr.botOff=E.t+30;log('nothing to open there')}return[0,0]}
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
  for(const d of E.drops)if(!st.ko.has(d)&&vis(d.x,d.y))st.ko.add(d);for(const c of E.crates||[])if(!st.ko.has(c)&&vis(c.x,c.y))st.ko.add(c);for(const f of E.folk||[])if(!st.ko.has(f)&&vis(f.x,f.y))st.ko.add(f);
  for(const e of (E.ev('typeof skulls!=="undefined"?skulls:[]')||[]))if(!e.studio&&e.st!=='dead'&&!(e.st==='under'||(e.sk||0)>.5)&&vis(e.x,e.y)){if(!st.headAt)log('saw the head');st.headAt=[e.x,e.y];st.ko.add(e)}
  for(const n of E.nests){if(st.kn.has(n)||n.bossOnly||n.isQueen)continue;if(D(n.fx,n.fy,P.x,P.y)<R+2&&(E.losClear(P.x,P.y,n.fx,n.fy+1)||E.losClear(P.x,P.y,n.fx,n.fy))){st.kn.add(n);log(`found a nest (${n.key}) — ${st.kn.size} of ${E.nests.filter(q=>!q.bossOnly&&!q.isQueen).length} found`)}}}
/* the bog's tower (once seen): lay planks out across its moat in a straight line from where the walk ends, running back to the
   walk's end while the great dragonfly's shadow follows you (its drop smashes the planks under it); then in through the broken front, up
   the first ladder, the chest, up the second ladder, and the fight up top */
/* inside the bog tower (its own map): up the ground floor's ladder, open the chest, up the second floor's ladder to the top; off the line of a
   slit the tail is coming through */
function towerInStep(){if(!E.ev('TWM'))return null;const P=E.P;if(E.ev('P.lad')||E.ev('DTR.on'))return[0,0];
  const say=m=>{if(st.mode!==m){st.mode=m;log(m)}},LS=E.ev('LADS')||[],TW=E.ev('TWIN'),a=E.ev('actTarget()'),act=()=>{E.ev('actDo()');return[0,0]};
  const s=TW&&TW.s;if(s&&s.ph!=='back'){const sx=s.w.x+.5,sy=s.w.y,ax=Math.sin(s.a),ay=Math.cos(s.a),q=(P.x-sx)*ax+(P.y-sy)*ay,off=(P.x-sx)*ay-(P.y-sy)*ax;
    if(q>-.5&&q<E.ev('TWS.LEN')+.8&&Math.abs(off)<1.3){say('tower inside: off the slit\'s line');const sd=off>=0?1:-1;return[ay*sd,-ax*sd]}}
  const L1=LS.find(L=>!L.out),L2=LS.find(L=>L.out),c=TW&&TW.chest,up=L2&&Math.abs(P.x-(L2.cx))<Math.abs(P.x-(L1?L1.cx:-99));
  if(!up&&L1){say('tower inside: to the ladder');if(a&&a.k==='climb')return act();return goTo(L1.cx,L1.y+.9,.25)||[0,-1]}
  if(c&&E.ev(`furn[${c.ks[0]}]===FT.CHEST`)){say('tower inside: the chest');if(a&&a.k==='chest')return act();return goTo(c.x+1,c.y+1.5,.3)||[0,-1]}
  if(L2){say('tower inside: up to the top');if(a&&a.k==='climb')return act();return goTo(L2.cx,L2.y+.9,.25)||[0,-1]}
  return null}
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
  if(bd<2.5&&at>0&&pk&&D(pk.x,pk.y,P.x,P.y)>1.5){say('tower: back for a plank');const q=pts[nx(-1)];return steer(q[0],q[1],.2)||[0,0]}
  say('tower: fetching a plank');const nr=E.ev('bogLPNear()');if(nr&&!st.br.includes(nr))return act();return steer(pk.x,pk.y,.4)||[0,0]}
/* the snapper's ground (once seen): off its back when it rocks, and onto one of the ring's stones while it is under the mud (it smashes the planks under you) */
function turtStep(T){const e=(E.ev('typeof turts!=="undefined"?turts:[]')||[]).find(q=>!q.studio&&q.st!=='dead'&&q.st!=='die');if(!e)return null;const P=E.P,A=E.ev('gard&&gard.arena');
  if(P.onShell&&(e.st==='rock'||e.st==='sink')){st.mode='turt-hop';const a=Math.atan2(P.y-e.y,P.x-e.x);return[Math.cos(a),Math.sin(a)]}
  if(T.some(q=>q.ref===e)||[[e.x,e.y]].concat([0,1,2,3,4,5].map(i=>[e.x+Math.cos(i*1.05)*2,e.y+Math.sin(i*1.05)*2])).some(([x,y])=>vis(x,y)))st.turtSeen=1;
  const shod=E.ev('typeof BOOTS!=="undefined"&&BOOTS')/* its ground is deep mud: without the boots it's left for later */;if(!e.awake){if(!st.turtSeen||!shod||O.noTurt||D(e.x,e.y,P.x,P.y)<5)return null;/* seen lying there: walk up and wake it */if(st.mode!=='turt-wake'&&E.t-(st.twL??-99)>10){st.twL=E.t;log('going to wake the snapper')}st.mode='turt-wake';return goTo(e.x,e.y,4.5)}
  if(st.turtSeen&&shod&&!O.noTurt&&(e.st==='walk'||e.st==='rec'||e.st==='rise')&&D(e.x,e.y,P.x,P.y)>6.5){/* it's the boss: once seen, go back and fight it rather than wander off */if(st.mode!=='turt-go')log('back to the snapper');st.mode='turt-go';return goTo(e.x,e.y,6)}
  if(!A||!(e.st==='under'||e.st==='rock'||e.st==='sink'))return null;st.stones=st.stones||new Set();A.stones.forEach((q,i)=>{if(vis(q[0],q[1]))st.stones.add(i)});
  const s=[...st.stones].map(i=>A.stones[i]).sort((a,b)=>D(a[0],a[1],P.x,P.y)-D(b[0],b[1],P.x,P.y))[0];if(!s||D(s[0],s[1],P.x,P.y)>A.r)return null;
  if(st.mode!=='turt-stone')log('it went under: to a stone');st.mode='turt-stone';return D(s[0],s[1],P.x,P.y)<.4?[0,0]:goTo(s[0],s[1],.3)}
function vis(x,y){if(!st.vis)return true;const tx=Math.floor(x),ty=Math.floor(y);if(tx<0||ty<0||tx>=E.W||ty>=E.H)return false;return st.vis[tx+ty*E.W]===st.vg}
const sawT=(x,y)=>!st.seen||!!st.seen[Math.floor(x)+Math.floor(y)*E.W];// a spot it has seen
const kd=o=>!st.ko||st.ko.has(o);// a thing it has seen
const spot=(x,y)=>vis(x,y)||D(x,y,E.P.x,E.P.y)<2.5;// in sight now, or close enough to hear and feel
function known(n){return !!(st.kn&&st.kn.has(n))}
function hallFound(){const g=E.BF&&E.BF.g;if(!g||!st.seen)return true;if(st.hall)return true;for(let y=g.y;y<g.y+(g.h||20);y++)for(let x=g.x;x<g.x+g.w;x++)if(st.seen[x+y*E.W]){st.hall=1;log('found the great hall');return true}return false}
// the nearest edge of the known map that can be walked to: a seen open tile next to one not seen yet
function frontier(){const P=E.P,W=E.W,H=E.H,S=st.seen;
  const MF=st.mzIn?k=>((k/W)|0)>=st.mzIn:null/* the monastery, past the long hall: only the maze is left to look round */,BWm=bogW(),edge=k=>{const x=k%W,y=(k/W)|0;if(!S[k]||E.isSolid(x,y)||MF&&MF(k)||BWm&&BWm[k]===1/* the bog's water is no place to stand and look */)return false;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=W||ny>=H)continue;if(!S[nx+ny*W])return true}return false};
  const fk=st.fr&&Math.floor(st.fr[0])+Math.floor(st.fr[1])*W;
  if(st.fr&&D(st.fr[0],st.fr[1],P.x,P.y)<=1.2){const x=fk%W,y=(fk/W)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a>=0&&y+b>=0&&x+a<W&&y+b<H)S[x+a+(y+b)*W]=1}/* stood on it: what is beside it is known now */
  if(st.fr&&E.t-st.frT<4&&edge(fk)&&D(st.fr[0],st.fr[1],P.x,P.y)>1.2)return st.fr;
  const f=bfs(Math.floor(P.x),Math.floor(P.y),4000);let best=null,bd=1e9;for(let k=0;k<f.length;k++){if(f[k]>=bd||!edge(k))continue;const x=k%W,y=(k/W)|0;if(st.bad&&st.bad[x+','+y]>E.t-15)continue;bd=f[k];best=[x+.5,y+.5]}
  st.fr=best;st.frT=E.t;return best}
function exploreStep(why){const fr=frontier();if(!fr)return null;if(st.exWhy!==why||st.mode!=='explore'&&E.t-(st.exLogT??-99)>20){st.exWhy=why;st.exLogT=E.t;log(`exploring: ${why}`)}st.mode='explore';return goTo(fr[0],fr[1],.6)}
// all of it seen: walk the known map again, to the part visited longest ago (8-tile cells), looking for anything new
function patrolStep(why){const P=E.P,W=E.W,CW=Math.ceil(W/8);st.cellT=st.cellT||new Float32Array(CW*Math.ceil(E.H/8)).fill(-1e9);const ck=(x,y)=>Math.floor(x/8)+Math.floor(y/8)*CW;st.cellT[ck(P.x,P.y)]=E.t;
  if(st.pat&&(D(st.pat[0],st.pat[1],P.x,P.y)<1.5||E.t-st.patT>40))st.pat=null;
  if(!st.pat){reach(P.x,P.y);const f=st.pf;let best=null,bs=1e9;for(let k=0;k<f.length;k++){if(f[k]>=1e8||f[k]<10)continue;const x=k%W,y=(k/W)|0;if(st.mzIn&&y>st.mzIn)continue;/* up in the maze, it walks the maze */if(x%2||y%2)continue;const sc=st.cellT[ck(x,y)]*4+f[k]*.3+Math.random()*20;if(sc<bs){bs=sc;best=[x+.5,y+.5]}}
    if(!best)return null;st.pat=best;st.patT=E.t;log(`${why}: walking back to (${best[0].toFixed(0)},${best[1].toFixed(0)})`)}
  st.mode='patrol';return goTo(st.pat[0],st.pat[1],.8)}
// rainbow bugs: a full heal (hp and armor), once seen. Worth a long detour, hurt or not, even mid-fight (a shorter one then); once it is being chased it is followed out of sight
function rainbowStep(busy){const P=E.P,hpF=P.hp/P.max,hurt=hpF<.999;if(!(E.rainbows&&E.rainbows.length))return null;let r=null,rd=1e9;for(const q of E.rainbows){if(!vis(q.x,q.y)&&q!==st.rbw)continue;const d=D(q.x,q.y,P.x,P.y);if(d<rd){rd=d;r=q}}
  const fuelRun=st.retreat&&P.fuel<(busy?6:30);if(!(r&&!fuelRun&&rd<(hurt?(busy?22:45):(busy?14:35))&&r.life>rd/7&&reach(r.x,r.y)))return null;if(st.rbw!==r){st.rbw=r;log(`chasing a rainbow bug (${rd.toFixed(0)} away, hp ${P.hp.toFixed(1)}, poison ${(P.pois||0).toFixed(0)})`)}st.mode='rainbow';burnNear(threats());
  // it flees once you're close: run at where it's heading, straight at it when there's a clear line
  const lx=r.x+Math.cos(r.fa)*Math.min(1.5,rd*.3),ly=r.y+Math.sin(r.fa)*Math.min(1.5,rd*.3);if(rd<4&&walkable(lx,ly,P.x,P.y))return steer(lx-P.x,ly-P.y);return goTo(lx,ly,.3)}
// orbs and fuel, the same rule on every map that runs on fuel (the crypt, the forest): phase 0 before the fight (a close orb, a can when the
// tank is low or can take most of one), phase 1 once nothing is at it (orbs and top-ups further off). Only things it has seen.
function pickStep(T,phase){const P=E.P;
  /* upgrade orbs it has seen (a spree bonus mid-fight, a chest's, a flooded hall's): a close one is taken even mid-fight, burning what is near on the way */
  const md=E.drops.filter(d=>d.kind==='mod'&&!d.hid&&d.life>0&&(d.rise||0)>=1&&kd(d)&&reach(d.x,d.y)).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y))[0],mdD=md?pd(md.x,md.y):1e9;
  const takeMod=()=>{if(st.mode!=='pick-mod')log(`taking the ${md.mod} orb (${mdD.toFixed(0)} off)`);st.mode='pick-mod';burnNear(T);return goTo(md.x,md.y,.2)};
  /* fuel (the tank lasts about 20 s of fire): cans it has seen are remembered and fetched when the tank can take most of one (none wasted
     topping up a near-full tank); low, one is fetched even mid-fight */
  const fc=E.ev('fuelOn()')?E.drops.filter(d=>d.kind==='fuel'&&d.life>0&&kd(d)&&reach(d.x,d.y)).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y))[0]:null,fcD=fc?pd(fc.x,fc.y):1e9,room=100-P.fuel,busy=T.some(q=>D(q.x,q.y,P.x,P.y)<5);
  const takeFuel=why=>{if(st.mode!=='pick-fuel')log(`fuel ${P.fuel.toFixed(0)}: ${why} (${fcD.toFixed(0)} off)`);st.mode='pick-fuel';if(P.fuel>3)burnNear(T);return goTo(fc.x,fc.y,.2)};
  if(!phase){if(md&&(mdD<3||mdD<8&&P.hp>P.max*.25))return takeMod()/* one right here is always taken */;
    if(fc&&P.fuel<30&&fcD<(busy?10:60))return takeFuel('going for a can');
    if(fc&&room>=fc.v*.8&&fcD<(busy?4:20))return takeFuel('topping up');
    /* a cure kit close by, with room to carry it */{const kt=(P.kits||0)<3?E.drops.filter(d=>d.kind==='kit'&&d.life>0&&kd(d)&&reach(d.x,d.y)).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y))[0]:null;if(kt&&pd(kt.x,kt.y)<(busy?3:10)){if(st.mode!=='pick-kit')log('taking a cure kit');st.mode='pick-kit';return goTo(kt.x,kt.y,.2)}}return null}
  if(md&&mdD<40)return takeMod();
  if(fc&&room>=fc.v*.8&&fcD<45)return takeFuel('topping up between fights');return null}
/* the magic candle (design bible: Magic candle checkpoint), the same on every map that has it. The start is already where it wakes with none down, so a candle there
   is wasted: it moves its candle on as it makes progress (well past the start, or the candle it left), and always sets one down before a boss or a crowd it has
   seen up ahead. Moving it is the panel's confirm on the burning one (it comes back from anywhere) and then on a carried one, here. Only on calm, safe ground
   (nothing it has seen within 9 tiles; the game checks the ground and what's near too). Every half second */
const CNDB={far:35,ahead:22,crowd:4,near:9,moved:8};
function cndBoss(){const P=E.P,W=E.W,sn=(x,y)=>st.seen&&st.seen[Math.floor(x)+Math.floor(y)*W];/* a boss it has seen, close ahead */
  for(const e of E.ev('typeof skulls!=="undefined"?skulls:[]')||[])if(!e.studio&&e.seen&&e.st!=='dead'&&e.st!=='dying'&&D(e.x,e.y,P.x,P.y)<CNDB.ahead)return{n:'the head',x:e.x,y:e.y};
  for(const e of E.ev('typeof turts!=="undefined"?turts:[]')||[])if(!e.studio&&e.st!=='dead'&&e.st!=='die'&&sn(e.x,e.y)&&D(e.x,e.y,P.x,P.y)<CNDB.ahead)return{n:'the turtle',x:e.x,y:e.y};return null}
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
function brPlaces(){if(BR.pl)return BR.pl;const W=E.W,H=E.H,R=E.ev('L1.regions')||[],m=new Int16Array(W*H).fill(-1),pl=[];
  for(const r of R){if(!r.id||!r.rects)continue;const p={id:r.id,name:r.name||r.id,i:pl.length,tiles:[],seen:0,in:false,done:false,first:null,lastIn:-1e9,t:0,cx:0,cy:0};pl.push(p);
    for(const[x,y,w,h]of r.rects)for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++){if(a<0||b<0||a>=W||b>=H)continue;const k=a+b*W;if(m[k]>=0)continue;m[k]=p.i;if(!E.isSolid(a,b)){p.tiles.push(k);p.cx+=a+.5;p.cy+=b+.5}}
    if(p.tiles.length){p.cx/=p.tiles.length;p.cy/=p.tiles.length}else p.done=true;p.room=p.tiles.length>=40}
  BR.m=m;BR.pl=pl;BR.tot=0;BR.out=0;return pl}
const brAt=(x,y)=>{const i=BR.m[Math.floor(x)+Math.floor(y)*E.W];return i>=0?BR.pl[i]:null};
/* furniture that might hide something (the game hides orbs in these): seen, still standing, not set alight yet */
let BR_HIDE=null;
function brHidden(p){if(!BR_HIDE)BR_HIDE=new Set(E.ev('[FT.BARREL,FT.CRATE,FT.SACK,FT.SHELF,FT.BOOKCASE,FT.BSTACK]'));const tr=BR.tried||(BR.tried=new Set()),o=[];
  for(const k of p.rim||(p.rim=brRim(p)))if(BR_HIDE.has(E.furn[k])&&E.solid[k]&&st.seen[k]&&!tr.has(k)&&!(E.fburn[k]>0))o.push(k);return o}
/* the solid tiles inside a place's rects (its furniture) */
function brRim(p){const W=E.W,o=[];for(let k=0;k<BR.m.length;k++)if(BR.m[k]===p.i&&E.solid[k])o.push(k);return o}
/* a piece and every tile of it (the same furniture, side by side) */
function brPiece(k){const W=E.W,f=E.furn[k],o=new Set([k]),q=[k];while(q.length){const j=q.pop();for(const d of[1,-1,W,-W]){const n=j+d;if(!o.has(n)&&E.furn[n]===f&&E.solid[n]){o.add(n);q.push(n)}}}return[...o]}
/* what it has seen of a place it can walk to, and what is left */
/* (an opening off it counts too: a tile of it it has seen with one beside it it hasn't, a way on it hasn't looked down) */
const brOpen=k=>{const W=E.W;return!st.seen[k-1]||!st.seen[k+1]||!st.seen[k-W]||!st.seen[k+W]};
function brLeft(p){const o=[];for(const k of p.tiles)if((!st.seen[k]||brOpen(k))&&st.pf&&st.pf[k]<1e8)o.push(k);return o}
function brTick(dt,T){const pl=brPlaces(),P=E.P,p=brAt(P.x,P.y);BR.tot+=dt;
  if(p){p.t+=dt;p.lastIn=E.t;if(!p.in){p.in=true;p.first=E.t;if(p.room&&!T.some(q=>D(q.x,q.y,P.x,P.y)<7)){BR.glance=E.t+.8;BR.gA=P.aim||0}}}else BR.out+=dt;
  if(BR.cur!==p){BR.cur=p}
  if(E.t-(BR.sT??-9)<.5)return;BR.sT=E.t;reach(P.x,P.y);
  for(const q of pl){if(q.done||!q.in)continue;let n=0;for(const k of q.tiles)if(st.seen[k])n++;q.seen=n/q.tiles.length;
    if(!brLeft(q).length&&!(q.room&&brHidden(q).length)){q.done=true;log(`searched ${q.name} (${q.t.toFixed(0)} s in it)`)}}}
/* ---- what it could do next, each with a cost (path steps, less a bias); the cheapest is taken and held ---- */
function brCands(){const P=E.P,c=[],W=E.W,off=k=>BR.off&&BR.off.get(k)>E.t;
  const add=(kind,key,x,y,bias,o)=>{if(off(key)||!reach(x,y)||st.mzIn&&y>st.mzIn&&kind!=='escort')return/* up in the maze: nothing back south of it pulls it out (a player knows the head is in there) */;c.push({kind,key,x,y,o,sc:pd(x,y)+bias})};
  if(st.headAt&&!O.noHead&&(E.ev('typeof skulls!=="undefined"?skulls:[]')||[]).some(e=>!e.studio&&e.st!=='dead'))add('head','head',st.headAt[0],st.headAt[1],-1e4);
  {const b=E.ev('L1.bell'),sc=E.ev('L1.secret&&{st:L1.secret.st}');if(b&&b.rung&&sc&&sc.st!=='shut'&&!st.mzIn)add('wall','wall',b.x,b.y,-500);
    if(b&&!b.rung&&st.seen[Math.floor(b.x)+Math.floor(b.y)*W]&&E.ev('!!(L1.secret&&L1.secret.st==="shut")'))add('bell','bell',b.x,b.y+.6,E.ev('!!(L1.church&&L1.church.woke)')?-400:(BR.hints||[]).some(h=>/bell/.test(h))?-100:40)/* told of the rope by the survivor: it goes and rings it */}/* the dead up and after it: the bell draws them off, so it goes for the rope first */
  const fuelOn=E.ev('fuelOn()');for(const d of E.drops){if(d.life<=0||!kd(d))continue;
    if(d.kind==='mod'&&!d.hid&&(d.rise||0)>=1&&pd(d.x,d.y)<70)add('orb',d,d.x,d.y,-20);
    else if(d.kind==='fuel'&&fuelOn){const room=100-P.fuel;if(P.fuel<30)add('fuel',d,d.x,d.y,-300);else if(room>=d.v*.8)add('fuel',d,d.x,d.y,-10)}
    else if(d.kind==='kit'&&(P.kits||0)<3)add('kit',d,d.x,d.y,P.pois>=100&&!P.kits?-400:P.pois>70?-60:-15)/* a cure kit it has seen: worth a detour, a long one once the poison is eating it */}
  /* a rainbow bug in sight: a full heal and it gets away, so a player drops most things for it (more so hurt) */
  if(E.rainbows&&E.rainbows.some(r=>vis(r.x,r.y)||r===st.rbw)){const hurt=P.hp<P.max*.999||(P.pois||0)>0;add('rainbow','rainbow',P.x,P.y,hurt?-700:-120)}
  const FTD=E.ev('FT.DOOR');for(const d of E.ev('typeof WDOORS!=="undefined"?WDOORS:[]')||[]){if(d.st!=='shut'||!d.ks.some(k=>E.furn[k]===FTD)||!d.ks.some(k=>st.seen[k])||d.botOff>E.t||d.locked&&P.fuel<=4)continue;const s=d.locked||d.ks.some(k=>E.fburn[k]>0)?d.burn||[d.x+d.w/2,d.sw<0?d.y+3.2:d.y-2.2]:d.out;if(s)add('door',d,s[0],s[1],0)}
  const FTC=E.ev('FT.CHEST');for(const ch of E.ev('L1.chests')||[]){if(E.furn[ch.ks[0]]!==FTC||!ch.ks.some(k=>st.seen[k])||ch.botOff>E.t)continue;add('chest',ch,ch.x+1,ch.y+1.45,0)}
  /* someone alive it has seen or heard (the abbey's survivor hiding in the library): go and talk to them, as a player does */
  for(const f of brFolk())if(/^(hiding|ask)$/.test(f.state))add('npc',f,f.x,f.y,-60);else if(f.state==='follow')add('escort',f,f.x,f.y,-800);
  for(const p of BR.pl){if(p.done||!p.tiles.some(k=>st.seen[k]))continue;if(st.mzIn&&p.cy>st.mzIn)continue;/* up in the maze: nothing back south of it */
    const t=brSpot(p);if(t)add('search',p,t[0],t[1],0)}
  {const f=frontier();if(f)add('look','fr'+Math.floor(f[0])+','+Math.floor(f[1]),f[0],f[1],30)}
  return c.sort((a,b)=>a.sc-b.sc)}
/* where to make for in a place: the walkable tile nearest its middle while it hasn't been entered, then the nearest part of it not seen yet */
function brSpot(p){const W=E.W;let best=null,bd=1e9;if(!p.in){for(const k of p.tiles){if(!(st.pf&&st.pf[k]<1e8))continue;const x=k%W+.5,y=((k/W)|0)+.5,d=D(x,y,p.cx,p.cy);if(d<bd){bd=d;best=[x,y]}}return best}
  for(const k of brLeft(p)){const v=st.pf[k];if(v<bd){bd=v;best=[k%W+.5,((k/W)|0)+.5]}}if(best)return best;
  const h=brHidden(p)[0];return h!=null?[h%W+.5,((h/W)|0)+.5]:null}
/* which goals may cut in on the one held: only the head seen, the way on opening, an orb right here, or the tank running dry with a can known */
const brUrgent=c=>c.kind==='escort'||c.kind==='rainbow'&&c.sc<-500||c.kind==='head'||c.kind==='wall'||c.kind==='bell'&&c.sc<-200||c.kind==='orb'&&c.sc<-16||c.kind==='fuel'&&c.sc<-250||c.kind==='kit'&&c.sc<-300;
/* standing still with a goal that isn't a wait (talking, listening, burning, ringing, shoving): 5 s and it gives that goal up a while, so nothing
   leaves it stood about */
const BR_WAIT=/^(npc-|search-burn|door-burn|crypt-bell|crypt-chest|crypt-wall|glance|brace|fight)/;
function brStill(){const P=E.P,m=BR.mv;if(!m||D(m.x,m.y,P.x,P.y)>1||BR_WAIT.test(st.mode)||BR.enc){BR.mv={x:P.x,y:P.y,t:E.t};return false}return E.t-m.t>5}
function brChoose(){const P=E.P,g=BR.goal;if(g&&!g.done&&brStill()){BR.mv=null;(BR.off||(BR.off=new Map())).set(g.key,E.t+60);g.done=1;log(`stood still at ${brName(g)}: leaving it`);BR.goal=null;BR.cT=-9}if(BR.goal&&E.t-(BR.cT??-9)<1)return BR.goal;BR.cT=E.t;const c=brCands();const best=c[0];
  if(g&&!g.done){/* held: only something urgent cuts in */const u=c.find(brUrgent);if(u&&u.kind!==g.kind&&(u.key!==g.key))return brSet(u);
    /* no headway for 25 s: leave it a while */const d=D(g.x,g.y,P.x,P.y);if(d<g.best-.5||BR_WAIT.test(st.mode)&&!st.mode.startsWith('fight')){g.best=Math.min(g.best,d);g.bT=E.t}/* waiting on something (the wall going up, a line being said) is not getting nowhere */if(E.t-g.bT>25&&!(g.kind==='wall'||g.kind==='head')){(BR.off||(BR.off=new Map())).set(g.key,E.t+90);log(`getting nowhere with ${brName(g)}: leaving it`);return brSet(c.find(q=>q.key!==g.key)||null)}return g}
  return brSet(best||null)}
function brName(g){return g.kind==='npc'?'someone hiding':g.kind==='escort'?'getting him out':g.kind==='search'?g.key.name:g.kind==='door'?(g.key.locked?'a locked door':'a door'):g.kind==='orb'?`the ${g.key.mod} orb`:g.kind==='fuel'?'a fuel can':g.kind==='kit'?'a cure kit':g.kind==='look'?'what lies beyond':g.kind}
function brSet(c){if(!c){BR.goal=null;return null}const g={...c,t0:E.t,best:D(c.x,c.y,E.P.x,E.P.y),bT:E.t};BR.goal=g;log(`goal: ${brName(g)} (${pd(g.x,g.y).toFixed(0)} off)`);return g}
/* ---- doing the goal held: a heading, or null once it is done (the next one is chosen then) ---- */
/* people: the ones it has seen, or heard calling out close by (the monastery's survivor; folk with f.mon) */
function brFolk(){const P=E.P,o=[];for(const f of E.folk||[]){if(!f.mon||/^(saved|dead|leave)$/.test(f.state))continue;if(!BR.met)BR.met=new Set();
    if(!BR.met.has(f)&&(vis(f.x,f.y)||f.sayT>0&&D(f.x,f.y,P.x,P.y)<8)){BR.met.add(f);log(vis(f.x,f.y)?'someone hiding here':'a voice close by')}if(BR.met.has(f))o.push(f)}return o}
/* talk to them: stand beside them and press Action, a line at a time, letting each be said; asked for help, it says yes (Action again) */
function brTalk(f){const P=E.P,d=D(f.x,f.y,P.x,P.y),R=E.ev('ABS.R');st.mode='npc-talk';
  if(d>R*.7){const sx=f.x+(P.x<f.x?-1:1)*1.1,sy=f.y+.4;return goTo(reach(sx,sy)?sx:f.x,reach(sx,sy)?sy:f.y,.4)}
  if(f.sayT>.6)return[0,0];/* still saying the last line */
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
  if(g.kind==='wall'){const v=wallStep();if(!v)g.done=1;return v}
  if(g.kind==='bell'){const v=bellStep();if(!v)g.done=1;return v}
  if(g.kind==='orb'||g.kind==='fuel'||g.kind==='kit'){const d=g.key;if(d.life<=0||!E.drops.includes(d)){g.done=1;return null}st.mode='pick-'+g.kind;return goTo(d.x,d.y,.2)}
  if(g.kind==='rainbow'){const v=rainbowStep(false);if(!v)g.done=1;return v}
  if(g.kind==='door'){const d=g.key;if(d.st!=='shut'||d.botOff>E.t){g.done=1;if(d.st!=='shut')log(`door open (${(E.t-g.t0).toFixed(0)} s)`);return null}const v=doorStep(d);if(!v)g.done=1;return v}
  if(g.kind==='chest'){const ch=g.key;if(E.furn[ch.ks[0]]!==E.ev('FT.CHEST')||ch.botOff>E.t){g.done=1;return null}return chestStep(ch)}
  if(g.kind==='look'){st.mode='explore';if(D(g.x,g.y,P.x,P.y)<1.2){const k=Math.floor(g.x)+Math.floor(g.y)*W;for(const j of[k,k-1,k+1,k-W,k+W])st.seen[j]=1;g.done=1;return null}/* stood at the edge of what it knows: it has looked */return goTo(g.x,g.y,.6)}
  if(g.kind==='search'){const p=g.key;if(p.done){g.done=1;return null}
    if(!p.in){st.mode='go-'+p.id;if(D(g.x,g.y,P.x,P.y)<.9){p.in=true;p.first=p.first??E.t;return[0,0]}/* at its threshold: in */return goTo(g.x,g.y,.3)}
    /* the nearest part of it not seen yet (held till it is seen) */
    if(g.at&&!g.burn&&D(g.at[0],g.at[1],P.x,P.y)<1.2){const k=Math.floor(g.at[0])+Math.floor(g.at[1])*W;for(const j of[k,k-1,k+1,k-W,k+W])st.seen[j]=1}/* stood at it: what is just beyond is seen */
    if(!g.at||(()=>{const k=Math.floor(g.at[0])+Math.floor(g.at[1])*W;return st.seen[k]&&!brOpen(k)})()&&!(g.burn)){g.at=null;g.burn=null;const L=brLeft(p);let bd=1e9;for(const k of L){const v=st.pf[k];if(v<bd){bd=v;g.at=[k%W+.5,((k/W)|0)+.5]}}
      if(!g.at&&p.room&&P.fuel>35){const h=brHidden(p).filter(k=>!brFolk().some(f=>D(k%W+.5,((k/W)|0)+.5,f.x,f.y)<4)).sort((a,b)=>D(a%W+.5,((a/W)|0)+.5,P.x,P.y)-D(b%W+.5,((b/W)|0)+.5,P.x,P.y))[0];if(h!=null){g.burn=brPiece(h);g.bT0=E.t;const x=h%W+.5,y=((h/W)|0)+.5;g.at=[x,y]}}
      if(!g.at){p.done=true;log(`searched ${p.name} (${p.t.toFixed(0)} s in it)`);g.done=1;return null}}
    if(g.burn){/* set it alight from within the flame's reach, then on (it burns down on its own; what it hid comes out) */const[x,y]=g.at;st.mode='search-burn';
      if(g.burn.some(k=>E.fburn[k]>0)||!E.solid[g.burn[0]]||E.t-g.bT0>8){for(const k of g.burn)BR.tried.add(k);g.at=null;g.burn=null;return[0,0]}
      if(D(x,y,P.x,P.y)<E.flameR()*.7&&E.losClear(P.x,P.y,x,y)){if(P.weapon==='sword'&&!(P.swordT>0))E.ev('swapWeapon()');aimAt(x,y);E.setBurn(true);return[0,0]}return goTo(x,y,E.flameR()*.6)}
    st.mode='search';return goTo(g.at[0],g.at[1],.8)}
  return null}
/* the stone chests: lean on one from its nearest open side till the lid goes */
function chestStep(ch){const P=E.P;const sides=[[ch.x+1,ch.y+1.45,0,-1],[ch.x+1,ch.y-.45,0,1],[ch.x-.45,ch.y+.5,1,0],[ch.x+2.45,ch.y+.5,-1,0]].filter(([x,y])=>!E.solid[Math.floor(x)+Math.floor(y)*E.W]&&reach(x,y));const sd=sides.sort((a,b)=>pd(a[0],a[1])-pd(b[0],b[1]))[0];if(!sd)return null;
  if(st.chest!==ch){st.chest=ch;st.chestT=E.t;log('a stone chest: shoving its lid off')}if(E.t-st.chestT>25){ch.botOff=E.t+120;st.chest=null;log('can\'t get that chest open: leaving it');return null}st.mode='crypt-chest';return D(sd[0],sd[1],P.x,P.y)<.35?[sd[2],sd[3]]:goTo(sd[0],sd[1],.1)}
/* ---- a brush with the dead: fight or walk on, decided once and held a while. Fight what stands in the way (a boss always); a crowd, or
   anything off to the side, is walked past, burned as it comes into reach ---- */
function brMeet(T){const P=E.P,near=T.filter(q=>D(q.x,q.y,P.x,P.y)<9);if(!near.length){BR.enc=null;return null}
  const boss=near.some(q=>INWAY_BOSS.has(q.kind)),dn=near.filter(q=>q.kind==='ghoul'&&D(q.x,q.y,P.x,P.y)<4.5).length,crowd=dn>=3||dn>=2&&P.hp<P.max*.5;
  let e=BR.enc;if(!e||E.t>e.until||crowd&&!boss&&e.mode==='fight'){const way=near.some(q=>inWay(q)),mode=boss?'fight':crowd?'pass':way?'fight':'pass';
    if(!e||e.mode!==mode)log(mode==='fight'?`fighting what's in the way (${near.length} in sight)`:crowd?`${dn} of the dead close: walking on through them`:'walking on past them');e=BR.enc={mode,until:E.t+(mode==='fight'?6:3)}}
  pickWeapon(T,true);if(e.mode==='fight'){const v=engage(near,9,null,1);if(v)return v}burnNear(T);return null}
/* walking on through them: the goal's heading, bent off anything right on us */
function brPass(v,T){const P=E.P;if(!v||!(v[0]||v[1]))return v;let vx=v[0]*1.5,vy=v[1]*1.5;for(const q of T){const ex=P.x-q.x,ey=P.y-q.y,e=Math.hypot(ex,ey);if(e<1.4&&e>.01){vx+=ex/e*.6;vy+=ey/e*.6}}return steer(vx,vy)}
function brStep(T,dt){const P=E.P;
  {const v=brMeet(T);if(v)return v}
  /* a glance round on first stepping into a room, or when the music turns (no walking off to look) */
  if(st.cue&&!st.cue.br){st.cue.br=1;st.cue.until=0;if(!T.some(q=>D(q.x,q.y,P.x,P.y)<7)){BR.glance=E.t+1;BR.gA=P.aim||0}}
  if(BR.glance>E.t&&!T.some(q=>D(q.x,q.y,P.x,P.y)<5)){st.mode='glance';P.aim=(P.aim||0)+.09;window.BOTAIM=P.aim;st.cAim=P.aim;return[0,0]}
  if(st.hunt&&E.t-st.hunt.t<7){const v=cueStep(T);if(v)return v}/* the head's rumble: brace on open ground */
  /* the tank nearly dry mid-fight with a can close by, or an orb right here: take it now */
  if(P.fuel<12&&E.ev('fuelOn()')){const fc=E.drops.filter(d=>d.kind==='fuel'&&d.life>0&&kd(d)&&reach(d.x,d.y)).sort((a,b)=>pd(a.x,a.y)-pd(b.x,b.y))[0];if(fc&&pd(fc.x,fc.y)<12){st.mode='pick-fuel';burnNear(T);return brPass(goTo(fc.x,fc.y,.2),T)}}
  for(let i=0;i<3;i++){const g=brChoose();if(!g)break;const v=brDo(g,T);if(v){const l=Math.hypot(v[0],v[1]);if(l>.1){BR.goV=[v[0]/l,v[1]/l];BR.goT=E.t}return BR.enc?brPass(v,T):v}BR.goal=null;BR.cT=-9}
  /* nothing left it knows of: walk back through the places seen longest ago (the head moves about) */
  return patrolStep('nothing left to search')}
window.BRCANDS=()=>brCands().slice(0,12).map(c=>[c.kind,brName(c),+c.sc.toFixed(0)]);window.BOTREPORT=()=>{if(!BR.pl)return null;const pl=BR.pl.filter(p=>p.t>0).sort((a,b)=>a.first-b.first);return{t:+BR.tot.toFixed(0),out:+BR.out.toFixed(0),known:BR.pl.filter(p=>p.tiles.some(k=>st.seen[k])).length,searched:BR.pl.filter(p=>p.done&&p.in).length,of:BR.pl.length,places:pl.map(p=>[p.id,p.name,+p.t.toFixed(0),+p.first.toFixed(0),p.done?1:0])}};
const want0=v=>{window.BOTMODE=st.mode;return v};
window.BOT=dt=>{const P=E.P;if(E.setBurn)E.setBurn(false);if(E.state!=='play')return null;if(P.pois>=100&&P.kits>0&&E.ev('poisKit()'))log(`poison full: used a cure kit (${P.kits} left)`);/* the bar full and eating life: a kit, as a player would from the pause panel */if(!P.gheld&&st.wasHeld){st.wasHeld=0;log(`tore free (hp ${P.hp.toFixed(1)})`)}if(P.gheld){if(!st.wasHeld){st.wasHeld=1;log(`grabbed by a ghoul (hp ${P.hp.toFixed(1)}, poison ${(P.pois||0).toFixed(0)})`)}if(bombRule(threats()))return[0,0];st.ghs=(st.ghs||0)+1;return st.ghs%10<5?[1,0]:[-1,0]}/* held by a ghoul: shake free */
  if(P.tongued){if(!st.wasTg){st.wasTg=1;log(`tongued by the head (hp ${P.hp.toFixed(1)}): shaking free`)}st.ghs=(st.ghs||0)+1;return st.ghs%10<5?[1,0]:[-1,0]}if(st.wasTg&&!P.tongued){st.wasTg=0;log(`off the tongue (hp ${P.hp.toFixed(1)})`)}
  // woke wrapped in a cocoon room after a swarm death: wriggle out (waggle the stick)
  if(P.cocoon){if(st.mode!=='cocoon')log('woke in a cocoon: wriggling out');st.mode='cocoon';st.wg=(st.wg||0)+dt;return[Math.floor(st.wg*4)%2?1:-1,0]}
  if(window.DBGSTUCK){const m=st.dbgM||(st.dbgM={x:P.x,y:P.y,t:E.t});if(D(m.x,m.y,P.x,P.y)>.5){st.dbgM={x:P.x,y:P.y,t:E.t}}else if(E.t-m.t>6&&!m.done){m.done=1;const f=st.field,W=E.W,k=Math.floor(P.x)+Math.floor(P.y)*W;log('STUCK '+JSON.stringify({p:[P.x.toFixed(2),P.y.toFixed(2)],mode:st.mode,want:st.want,sink:P.sink,stk:P.stk,hop:P.hopT,fkey:st.fkey,fk:f&&f[k],me:st.bwP&&[st.bwP[2*k],st.bwP[2*k+1]],A:st.bwA&&st.bwA[k].toString(2),nb:f&&[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>{const n=k+a+b*W;return[a,b,f[n]>1e8?'X':+f[n].toFixed(0),st.bwP&&+st.bwP[2*n].toFixed(2),st.bwP&&+st.bwP[2*n+1].toFixed(2)]}),last:st.lastV}))}}
  if(window.DBGRING){const ob=st.fOB||(st.fOB=E.ev('bogOnBoard'));const r=st.ring||(st.ring=[]);const inw=!!E.ev('gard&&gard.wet&&gard.wet[Math.floor(P.x)+Math.floor(P.y)*W]')&&!ob(P.x,P.y);r.push([E.t.toFixed(2),P.x.toFixed(2),P.y.toFixed(2),st.mode,ob(P.x,P.y)?1:0,(P.hopT||0).toFixed(2),inw?1:0,P.fly?1:0]);if(r.length>40)r.shift();if(inw&&!st.wasIn){log('RING '+JSON.stringify(r.slice(-30)))}st.wasIn=inw}
  if(P.hopT>.1&&(st.fOB||(st.fOB=E.ev('bogOnBoard')))(P.x,P.y)){st.dodgeT=0;const h=boardPt(P.x,P.y);st.mode='edge';if(h&&D(h[0],h[1],P.x,P.y)>.05){const dx=h[0]-P.x,dy=h[1]-P.y,l=Math.hypot(dx,dy);return[dx/l,dy/l]}return[0,0]}/* pushing at a raised plank's edge: back to the middle of the planks before it drops into the pool */
  {const v=towerInStep();if(v){window.BOTMODE=st.mode;return v}}
  look();cndStep();if(window.__CY&&window.__CY.gard()&&window.__CY.gard().forest){if(D(P.x,P.y,st.last[0],st.last[1])<.01)st.stuckT+=dt;else st.stuckT=0;st.last=[P.x,P.y];if(st.nudge>0){st.nudge-=dt;return st.nudgeV}if(st.stuckT>1.5&&st.want){st.stuckT=0;let a=Math.random()*6.283;for(let i=0;i<12&&!walkable(P.x+Math.cos(a)*.8,P.y+Math.sin(a)*.8,P.x,P.y);i++)a=Math.random()*6.283;st.nudge=.5;st.nudgeV=[Math.cos(a),Math.sin(a)];st.fT=-9;return st.nudgeV}{const v=forestWander(dt);st.lastV=v&&[+v[0].toFixed(2),+v[1].toFixed(2)];return v}}
  if(window.__CY&&window.__CY.gard())return cyTour(dt);
  if(D(P.x,P.y,st.last[0],st.last[1])<.01)st.stuckT+=dt;else st.stuckT=0;st.last=[P.x,P.y];
  const want=v=>{st.want=!!(v&&(v[0]||v[1]));if(st.want&&!st.mode.startsWith('fight'))st.goV=[v[0],v[1]]/* which way we're headed: a ghoul ahead on it is in the way */;window.BOTMODE=st.mode;if(st.mode.startsWith('cart-'))st.cartT=E.t;if(CM()&&E.CART.held&&!st.pushing)E.cartLetGo();return v};st.pushing=false;
  if(st.nudge>0){st.nudge-=dt;return st.nudgeV}
  // stuck: no real progress over a few seconds while trying to move (catches jittering on stairs/rails too)
  if(!st.win||E.t-st.win.t>2.5){if(st.win&&st.wantN>.7&&D(P.x,P.y,st.win.x,st.win.y)<.6){st.stuckN=(st.stuckN||0)+1;const a=Math.random()*6.283;st.nudge=.6+st.stuckN*.2;st.nudgeV=[Math.cos(a),Math.sin(a)];st.fT=-9;st.win={t:E.t,x:P.x,y:P.y};st.wantN=0;return st.nudgeV}if(st.win&&D(P.x,P.y,st.win.x,st.win.y)>=.6)st.stuckN=0;st.win={t:E.t,x:P.x,y:P.y};st.wantN=0;st.wantC=0}
  st.wantC=(st.wantC||0)+1;st.wantN=((st.wantN||0)*(st.wantC-1)+(st.want?1:0))/st.wantC;
  if(st.stuckT>1.5&&st.want){st.stuckT=0;let a=Math.random()*6.283;for(let i=0;i<12&&!walkable(P.x+Math.cos(a)*.8,P.y+Math.sin(a)*.8,P.x,P.y);i++)a=Math.random()*6.283;st.nudge=.5;st.nudgeV=[Math.cos(a),Math.sin(a)];st.fT=-9;return st.nudgeV}
  look();ears(1/60);st.hT=(st.hT||0)+1;{const g=wallGap(P.x,P.y);if(g<.3)st.hN=(st.hN||0)+1;if(g<.75)st.hN2=(st.hN2||0)+1;const hm=st.hm||(st.hm={}),md=st.mode.split('-')[0],e=hm[md]||(hm[md]=[0,0]);e[0]++;if(g<.75)e[1]++}/* time spent scraping a wall */const T=threats();
  if(E.ev('CRM')&&!O.old)brTick(dt,T);/* where the time goes, whatever it is doing */
  {const dg=dodge(T,E.ev('CRM')&&!O.old&&BR.goV&&E.t-BR.goT<1?BR.goV:null);if(dg)return want(dg)}
  bombRule(T);
  // ---- the crypt (watch mode): wade every passage; burn ghouls and bugs that come in reach, backing off a ghoul that gets close; when all is seen, start over
  // ---- the crypt: the shared fight, then its own goals (the stone chests, the orbs they and the flooded halls leave), then wade every passage
  /* the monastery: the brain (BOTOPT.old: the old way, a list of wants weighed afresh every frame, kept to compare runs against) */
  if(E.ev('CRM')&&!O.old){const v=brStep(T,dt);if(v)return want(v);st.mode='idle';return want([0,0])}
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
  if(E.BF&&(E.BOSSM||(E.CARTM?bossReady():(E.BF.open&&!E.BF.openT)))){const BF=E.BF,sacs=BF.sacs.filter(q=>!q.gone),c=E.cents.find(q=>q.queen&&!q.dead);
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
      // cart mode: the cart is parked in the hall; run to it to refill when worn down (it doesn't help to stand there with its mouth on you)
      if(cartOK()&&!stun&&!c.downed&&(st.bossRef||P.hp<P.max*.6||P.fuel<20)){const s=cartStand();st.mode='boss-refill';if(!st.bossRef)log(`boss: to the cart to refill (hp ${P.hp.toFixed(1)}, fuel ${P.fuel.toFixed(0)})`);st.bossRef=true;
        if(E.cartNear()){if(P.fuel>95)st.bossRef=false;else return want(danger(P.x,P.y)>60?safeMove(s[0],s[1],1):[0,0])}else return want(safeMove(s[0],s[1],2.5))}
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
        for(const d of [...E.crates,...E.drops,...(E.rainbows||[])]){if(d.mat&&d.kind!=='key')continue;const e=D(d.x,d.y,P.x,P.y);if(e>=ld||danger(d.x,d.y)>60||!reach(d.x,d.y))continue;ld=e;lb=d}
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
  if(CM()){const k=E.drops.find(d=>d.kind==='key'&&d.life>0&&kd(d));if(k){if(st.mode!=='key')log('the key: picking it up');st.mode='key';return want(goTo(k.x,k.y,.2))}
    if(P.key&&E.GATE&&E.GATE.gd){const d=E.GATE.gd,x=d.horiz?d.x+d.w/2:d.x+.5,y=d.horiz?d.y+1.3:d.y+d.w/2;if(st.mode!=='garden')log('taking the key to the garden doors');st.mode='garden';return want(goTo(x,y,.3))}}
  const B=bugs(),act=E.nests.filter(n=>n.state==='active'),hpF=P.hp/P.max;
  if(act[0]!==st.lastAct){if(act[0])log(`zone woke (${act[0].key}${act[0].isQueen?', big one':''})`);st.lastAct=act[0]}
  // the hawk is calling (thieves going for the cart, or a swarm round it), or it's been alone too long: drop the fight (or a rainbow chase) and go back
  if(E.ev('THIEVES')&&CM()&&E.CART.state==='ok'&&!E.ev('SWARMM()')&&!(E.BOSSM||(E.BF&&E.BF.sealed))){const v=cartDefend();if(v)return want(v)}
  // your upgrades lie where you fell: go back for them (between fights, or mid-fight when they're close)
  {const pk=E.drops.find(d=>d.kind==='pack'&&d.mods&&d.life>0&&reach(d.x,d.y));if(pk&&(!act.length||D(pk.x,pk.y,P.x,P.y)<6)){if(st.mode!=='pack')log(`back for my upgrades (${pk.mods.map(([k,n])=>k+n).join('+')})`);st.mode='pack';return want(goTo(pk.x,pk.y,.2))}}
  if(E.KS&&E.KS.top!==(st.ksTop||0)){if(E.KS.top>(st.ksTop||0))log(`streak step ${E.KS.top} (${Math.floor(E.KS.n)} kills)`);st.ksTop=E.KS.top}
  // streak mods: three float up mid-fight; take the nearest (any is fine)
  {const gs=new Map();for(const d of E.drops)if(d.kind==='mod'&&d.life>0)gs.set(d.grp,d);st.offers=st.offers||new Map();
    for(const[g,d]of gs)if(!st.offers.has(g)){st.offers.set(g,{t:E.t,n:E.ev('[...KS.mods.values()].reduce((a,b)=>a+b,0)')});log(`OFFER ${g} ${d.bonus?'bonus':'mods'} at ${D(d.x,d.y,P.x,P.y).toFixed(1)} (hp ${P.hp.toFixed(1)}, mode ${st.mode})`)}
    for(const[g,o]of st.offers)if(!gs.has(g)){log(`OFFER ${g} gone after ${(E.t-o.t).toFixed(1)}s`);st.offers.delete(g)}}
  {const md=E.drops.filter(d=>d.kind==='mod'&&!d.hid&&d.life>0&&(d.rise||0)>=1&&kd(d)&&D(d.x,d.y,P.x,P.y)<14&&reach(d.x,d.y)).sort((a,b)=>D(a.x,a.y,P.x,P.y)-D(b.x,b.y,P.x,P.y))[0];
    if(md&&hpF>.3){if(st.mode!=='mod')log(`taking the ${md.mod} mod`);st.mode='mod';return want(goTo(md.x,md.y,.2))}}
  {const v=rainbowStep(act.length>0);if(v)return want(v)}
  // retreat to the supply area when broke
  /* no camp to go back to (SUPOFF): never retreat */const broke=!E.ev('SUPOFF')&&(P.fuel<(act.length?6:30)||(hpF<(act.length?.45:.75))||(!act.length&&E.charges<2&&P.fuel<70));
  // boss test: the hall is shut, there's no going back to restock
  // the swarm room has no supply to go back to (fuel never runs out there): never retreat to its empty corner
  if(E.BOSSM||(E.BF&&E.BF.sealed)||E.ev('SWR')||E.ev('(()=>{const w=swarmAt();return !!(w&&NESTB(w.n))})()')){st.retreat=false}/* sealed in a nest room: no way out, fight it out */else if(broke&&!st.retreat){st.retreat=true;st.supT=null;log(`retreat to supply (fuel ${P.fuel.toFixed(0)}, hp ${P.hp.toFixed(1)})`)}
  if(st.retreat&&CM()&&E.CART.state==='busted'){const v=rebuild();if(v)return want(v)}
  if(st.retreat){const full=P.fuel>=99;if(full){st.retreat=false;st.supT=null;if(E.charges<1)st.bombDry=E.t+120/* the camp gives no bombs back: don't come back for them */;log(atSup()?'refilled':'already full: carrying on')}else{st.mode='supply';
      if(st.supT==null)st.supT=E.t;if(E.t-st.supT>20&&CM()&&cartOK()){const sx=cartStand();if(sx){(st.standBad||(st.standBad={}))[sx[0].toFixed(1)+','+sx[1].toFixed(1)]=E.t;log(`refill: not at the cart after 20 s, stand (${sx[0].toFixed(1)},${sx[1].toFixed(1)}) from (${P.x.toFixed(1)},${P.y.toFixed(1)}): trying another`)}st.supT=E.t}
      // still burn things on the way; flee bugs that are on top of you
      let vx=0,vy=0,n=0;for(const b of B){const e=D(b.x,b.y,P.x,P.y);if(e<1.2){vx+=(P.x-b.x)/e;vy+=(P.y-b.y)/e;n++}}
      const sx=supXY(),g=goTo(sx[0],sx[1],CM()?.3:.6);if(n>=3)return want(steer(g[0]+vx*.6,g[1]+vy*.6));return want(g)}}
  pickWeapon(T,!act.length&&!(E.BF&&E.BF.sealed));if(act.length)return want(fight(act[0],B));
  /* between zones, away from the cart: the shared skirmish for anything close (the cart has its own stray rule below) */if(!(E.t-(st.cartT||-9)<2)&&!(CM()&&E.CART.held)){const v=engage(T,4,'strays');if(v)return want(v)}
  // watch the bomb do its work: stand back until the cover is gone
  if(st.watch){const w=st.watch,cv=w.cv;if(cv.gone||E.t>w.until){if(cv.gone&&cv.nest&&!st.watchLog){}st.watch=null}else{st.mode='watch';const cx=cv.x+cv.w/2,cy=cv.y+cv.h/2,d=D(cx,cy,P.x,P.y);if(d<2.6){const g=steer(P.x-cx,P.y-cy+.4);return want(g)}return want([0,0])}}
  // a chandelier hanging over a crowd: burn its rope and flatten them (never from under it)
  if(E.chands&&E.chands.length){let best=null,bs=0;for(const ch of E.chands){if(ch.state!=='up'||!vis(ch.x,ch.y))continue;let n=0,big=0;for(const m of E.mites)if(!m.dead&&D(m.x,m.y,ch.x,ch.y)<2.2)n++;for(const f of E.foes)if(!f.dead&&D(f.x,f.y,ch.x,ch.y)<2)big++;for(const q of E.beetles)if(!q.dead&&D(q.x,q.y,ch.x,ch.y)<2)big++;
      const val=n+big*4,dk=D(ch.bx,ch.by,P.x,P.y);if(val>=4&&dk<9&&reach(ch.bx,ch.by)&&val-dk*.3>bs){bs=val-dk*.3;best=ch}}
    if(best){if(st.mode!=='chand')log('dropping a chandelier on a crowd');st.mode='chand';if(D(best.bx,best.by,P.x,P.y)<2.2&&D(P.x,P.y,best.x,best.y)>2.6){P.aim=Math.atan2(best.by-P.y,best.bx-P.x);window.BOTAIM=P.aim;E.setBurn(true);return want([0,0])}return want(goTo(best.bx,best.by,1.6))}}
  // stray bugs while working the cart: the flame doesn't fire while you hold it, so let go and stand till they're burnt, then carry on.
  // Away from the cart the flame fires as you walk: keep going, and step off only from one right on us (fleeing further flipped us between the cart and the bugs).
  {const fr=E.flameR(),onCart=E.t-(st.cartT||-9)<2||st.strayT>E.t;let nb=null,nd=1e9;for(const b of B){const d=D(b.x,b.y,P.x,P.y);if(d<nd&&E.losClear(P.x,P.y,b.x,b.y)&&flameClear(P.x,P.y,b.x,b.y)){nd=d;nb=b}}
    /* standing to burn strays gives up after a few seconds without a kill (one round a corner or hugging the far wall that the flame only licks): carry on with the job for a while */
    if(st.mode==='stray'){st.strayRun=(st.strayRun||0)+(E.t-(st.strayLT??E.t));if(B.length<(st.strayN??1e9))st.strayRun=0;st.strayN=B.length}else{st.strayRun=0;st.strayN=1e9}st.strayLT=E.t;
    if(st.strayRun>4){log(`strays: not getting anywhere burning them, carrying on`);st.strayOff=E.t+8;st.strayT=0;st.strayRun=0}if(st.strayOff>E.t)nb=null;
    /* pushing the cart: ground bugs in the way get run down, not burned; stop only for fliers or one biting from behind or the side */
    const c0=CM()&&E.CART,ahead=c0&&c0.held&&crushable(nb)&&(((nb.x-c0.x)*Math.cos(c0.a)+(nb.y-c0.y)*Math.sin(c0.a))>-.2||nd>1)&&!(st.strayT>E.t);
    if(onCart&&nb&&P.fuel>2&&!ahead&&(nd<1.6||st.strayT>E.t&&nd<fr*.85)){if(!(st.strayT>E.t))log(`strays by the cart: standing to burn them`);st.strayT=E.t+.8}/* stop once one is close; then burn all in reach before taking the handles again */
    if(st.strayT>E.t){st.mode='stray';if(nb){P.aim=Math.atan2(nb.y-P.y,nb.x-P.x);window.BOTAIM=P.aim;E.setBurn(true)}return want(nb&&nd<.8?steer(P.x-nb.x,P.y-nb.y):[0,0])}
    if(nb&&nd<.7&&!ahead){st.mode='stray';return want(steer(P.x-nb.x,P.y-nb.y))}}
  // pickups nearby: none past the carry limit; on the way somewhere with the cart, only what's right by us
  {const cartRun=CM()&&cartOK()&&(st.park&&st.parkDone!==st.park||E.t-(st.escCartT??-9)<2),full=CM()&&E.carryN()>=CARRYL;
   let best=null,bd=cartRun?3:O.pickR??14;const take=d=>d.hid||d.cache&&!sealOpen(d)?false:(full&&(d.kind==='chitin'||d.kind==='salvage'))?false:d.kind==='part'||d.kind==='pack'||d.kind==='key'?false:d.kind==='fuel'?P.fuel<100:d.kind==='bombs'?E.charges<(E.MAXB||8):d.kind==='kit'?(P.kits||0)<3:true;// a full pickup isn't taken, so don't stand on it waiting
    for(const d of E.drops){if(!take(d)||!kd(d)||!reach(d.x,d.y))continue;const e=D(d.x,d.y,P.x,P.y);if(e<bd){bd=e;best=d}}for(const c of E.crates){if(!kd(c)||!reach(c.x,c.y))continue;const e=D(c.x,c.y,P.x,P.y);if(e<bd){bd=e;best=c}}
    if(best){st.mode='pickup';return want(goTo(best.x,best.y,.3))}}
  // survivors: pick them up, walk them home before the next zone
  if(O.folk!==false){const fol=E.folk.filter(f=>f.state==='follow');let h=null,hd=O.folkR??16;for(const f of E.folk){if((f.state!=='hiding'&&f.state!=='webbed')||!kd(f)||!st.seen[Math.floor(f.x)+Math.floor(f.y)*E.W]||!reach(f.x,f.y))continue;const d=D(f.x,f.y,P.x,P.y)*(f.state==='webbed'?.7:1);if(d<hd){hd=d;h=f}}
    if(h&&h.state==='webbed'){if(st.mode!=='survivor-web')log('freeing a webbed survivor');st.mode='survivor-web';if(D(h.x,h.y,P.x,P.y)<1.1)return want([0,0]);return want(goTo(h.x,h.y,.9))}
    if(h){st.mode='survivor';return want(goTo(h.x,h.y,1))}
    if(fol.length&&!(st.escNo>E.t)){const d=D(P.x,P.y,E.EX,E.EY);if(st.escBest==null||d<st.escBest-1){st.escBest=d;st.escT=E.t}if(E.t-st.escT>45){st.escNo=E.t+90;st.escBest=null;log('escort stuck, moving on')}else{st.mode='escort';
      // bring the cart along (it isn't left alone, so no running back and forth between the survivors and the cart)
      const c=CM()&&E.CART;if(c&&c.state==='ok'&&!(st.escCartNo>E.t)&&D(c.x,c.y,P.x,P.y)<14){const pd0=st.parkDone,pp=st.park,v=pushTo(E.EX,E.EY);st.parkDone=pd0;st.park=pp;
        if(v){st.escCartT=E.t;if(st.mode.startsWith('cart-'))st.mode='cart-escort';return want(v)}st.escCartNo=E.t+30}
      return want(goTo(E.EX,E.EY,1))}}else st.escBest=null}
  {const pr=E.nests.find(n=>n.pendingReveal&&known(n));if(pr&&reach(pr.fx,pr.fy)){st.mode='reveal';return want(goTo(pr.fx,pr.fy+2,1.5))}}
  if(CM()&&!E.UP.mask){const mk=E.drops.filter(d=>d.kind==='mask'&&d.life>0&&kd(d)&&reach(d.x,d.y)).sort((a,b)=>D(a.x,a.y,P.x,P.y)-D(b.x,b.y,P.x,P.y))[0];
    if(mk){if(st.mode!=='mask-part')log(`fetching a mask part (${E.P.maskParts||0} of 3)`);st.mode='mask-part';return want(goTo(mk.x,mk.y,.3))}}
  if(CM()&&cartOK()&&st.bustAt!=null&&!act.length){const it=E.cartItems(),nb=nextBuy(),i=nb&&it.find(q=>q.id===nb),have=E.CART.bank.c+E.P.carry.c,haveS=E.CART.bank.s+E.P.carry.s,
      poor=i&&(have<i.c||haveS<i.s),left=E.nests.some(n=>n.state==='dormant'&&!n.bossOnly);
    if(poor&&!left&&E.t-st.bustAt<300&&E.carryN()<CARRYL*.8){const fr=E.flameR();let b=null,bd=30;for(const m of E.mites){if(m.dead||m.thief||!vis(m.x,m.y))continue;const d=D(m.x,m.y,P.x,P.y);if(d<bd&&reach(m.x,m.y)){bd=d;b=m}}
      if(b){if(st.mode!=='farm')log(`after the bust: earning it back on strays (have ${have}c ${haveS}s, ${nb} needs ${i.c}c ${i.s}s)`);st.mode='farm';
        if(bd<fr*.8&&E.losClear(P.x,P.y,b.x,b.y)){P.aim=Math.atan2(b.y-P.y,b.x-P.x);window.BOTAIM=P.aim;E.setBurn(true);return want(bd<1.2?steer(P.x-b.x,P.y-b.y):[0,0])}return want(goTo(b.x,b.y,fr*.6))}}}
  if(CM()){const v=cartBetween();if(v)return want(v)}
  // between fights: light cold wall torches near the way, open hidden rooms (burn the web, bomb the rubble) and take their orb
  {const v=explore();if(v)return want(v)}
  // top up before waking the next zone
  if(P.fuel<55||E.charges<1&&!(st.bombDry>E.t)){st.mode='topup';if(!st.retreat){st.retreat=true;st.supT=null;log(`between zones: refill (fuel ${P.fuel.toFixed(0)}, bombs ${E.charges})`)}const sx=supXY();return want(goTo(sx[0],sx[1],CM()?.3:.6))}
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
window.BOTDBG={st,parkFor,cartBetween,pushTo,wantShop,nextBuy};
window.BOTSTAT=()=>{const P=E.P;return{px:+P.x.toFixed(1),py:+P.y.toFixed(1),ks:E.KS?`${Math.floor(E.KS.n)}/L${E.KS.L}/top${E.KS.top}/${[...E.KS.mods].map(([k,n])=>k+n).join('+')}`:'',t:+E.t.toFixed(0),st:E.state,cl:E.cleared,of:E.nests.length,hp:+P.hp.toFixed(1),po:+(P.pois||0).toFixed(0),fu:+P.fuel.toFixed(0),bombs:E.charges,lvl:P.flame,mode:st.mode,hug:st.hT?+(100*(st.hN||0)/st.hT).toFixed(0):0,near:st.hT?+(100*(st.hN2||0)/st.hT).toFixed(0):0,bugs:E.mites.length,act:E.nests.filter(n=>n.state==='active').length,pts:E.score,saved:E.folk.filter(f=>f.state==='saved').length,...(CM()?{cart:E.CART.state,cx:+E.CART.x.toFixed(0),cy:+E.CART.y.toFixed(0),bank:E.CART.bank.c+'/'+E.CART.bank.s,carry:E.P.carry.c+'/'+E.P.carry.s,up:Object.entries(E.UP).filter(e=>e[1]).map(e=>e[0]+(e[1]>1?e[1]:'')).join(','),mp:E.P.maskParts||0,key:!!E.P.key,deaths:E.P.deaths||0,loot:JSON.stringify(E.ev('LOOTT')),sp:E.nests.map(n=>n.spawnN||0).join('/')}:{})}}})()
