// nests (level 1): a big mound standing in the clear middle of its room. Dormant it lets out a trickle, and guards come out as you close in; set it alight and the swarm comes to defend it.
// It has a life bar; flame wears it down, and it slowly grows back while you ease off. When it burns through, the zone is over.
// the clearing: every piece of furniture (whole, never cut) and every cover object touching the circle is shoved out toward the walls, as if the bugs swept
// the floor to build: pushed straight out from the nest to the first spot it fits, chairs knocked over. A piece with nowhere to go is dragged off.
function nestClear(q,ri){const R=q.R,inC=(x,y)=>(x+.5-q.x-.5)**2+(y+.5-q.y-.5)**2<=(R+.5)**2,seen=new Uint8Array(N),pieces=[];
  const take=(tiles,cv)=>{const pc={tiles:tiles.map(k=>({k,f:furn[k],d:fdir[k],s:solid[k]})),cv};for(const k of tiles){if(solid[k]===2||solid[k]===3||solid[k]===10)solid[k]=0;furn[k]=0;fdir[k]=0;if(coverOf)coverOf[k]=-1}pieces.push(pc)};
  for(const c of covers){if(c.gone||!c.tiles.some(k=>inC(k%W,Math.floor(k/W))))continue;for(const k of c.tiles)seen[k]=1;take(c.tiles.slice(),c)}
  for(let y=q.y-Math.ceil(R)-1;y<=q.y+R+1;y++)for(let x=q.x-Math.ceil(R)-1;x<=q.x+R+1;x++){const k=x+y*W;if(!inC(x,y)||cellOf[k]!==ri||seen[k]||!furn[k])continue;const f=furn[k],st=[k],got=[k];seen[k]=1;
    while(st.length){const kk=st.pop();for(const d of[1,-1,W,-W]){const k2=kk+d;if(!seen[k2]&&furn[k2]===f){seen[k2]=1;st.push(k2);got.push(k2)}}}take(got,null)}
  const nearDoor=(x,y)=>doors.some(d=>{for(let w=0;w<(d.w||1);w++){const dx=d.horiz?d.x+w:d.x,dy=d.horiz?d.y:d.y+w;if(Math.abs(dx-x)<=2&&Math.abs(dy-y)<=2)return true}return false});
  const fits=(pc,ox,oy)=>pc.tiles.every(({k})=>{const x=k%W+ox,y=Math.floor(k/W)+oy,k2=x+y*W;return x>0&&y>0&&x<W-1&&y<H-1&&cellOf[k2]===ri&&!solid[k2]&&!furn[k2]&&!inC(x,y)&&!nearDoor(x,y)&&!(stair&&stair[k2])&&!(runAt&&runAt[k2]>=0&&false)});
  for(const pc of pieces){let cx=0,cy=0;for(const{k}of pc.tiles){cx+=k%W+.5;cy+=Math.floor(k/W)+.5}cx/=pc.tiles.length;cy/=pc.tiles.length;let ax=cx-q.x-.5,ay=cy-q.y-.5;const L=Math.hypot(ax,ay)||1;if(L<.5){const a=Math.random()*6.283;ax=Math.cos(a);ay=Math.sin(a)}else{ax/=L;ay/=L}
    let ok=null;for(let st=1;st<=14&&!ok;st++)for(const sp of[0,.35,-.35,.7,-.7]){const ca=Math.cos(sp),sa=Math.sin(sp),dx=ax*ca-ay*sa,dy=ax*sa+ay*ca,ox=Math.round(dx*st),oy=Math.round(dy*st);if(fits(pc,ox,oy)){ok=[ox,oy];break}}
    if(!ok){if(pc.cv){pc.cv.gone=true;pc.cv.tiles=[]}continue}const[ox,oy]=ok,nt=[];
    for(const o of pc.tiles){const k2=o.k+ox+oy*W;furn[k2]=o.f;solid[k2]=o.s||2;fdir[k2]=o.f===FT.CHAIR?(4|(o.d&3)):o.d;nt.push(k2)}
    if(pc.cv){pc.cv.tiles=nt;pc.cv.x+=ox;pc.cv.y+=oy;for(const k of nt)coverOf[k]=pc.cv.id}}
  fieldDirty=true}
// the web round a nest: a thick blocking ring you have to burn a path through (fire doesn't run through it on its own), thinner web to the clearing's edge,
// strung from silk knots on the floor. Waking the nest sets every web in the room alight at once.
let webN=null,webPost=null;
function nestWebs(n){if(!webT||!webWall)return;if(!webN||webN.length!==N){webN=new Uint8Array(N);webPost=new Uint8Array(N)}const ri=n.cells[0],R=3.2;
  /* a band of web wrapped round the whole heap, the same depth on every side: measured from the edge of its footprint, not its middle */
  const x0=n.tx-3,x1=n.tx+4,y0=n.ty-2,y1=n.ty+1,dF=(px,py)=>Math.hypot(Math.max(x0-px,0,px-x1),Math.max(y0-py,0,py-y1)*1.15);
  for(let y=y0-5;y<=y1+4;y++)for(let x=x0-5;x<=x1+4;x++){const k=x+y*W,d=dF(x+.5,y+.5);if(d>R||d<.3||cellOf[k]!==ri||isSolid(x,y))continue;
    webN[k]=1;webB[k]=0;webH[k]=0;webT[k]=1;webWall[k]=1}
  for(let y=y0-5;y<=y1+4;y++)for(let x=x0-5;x<=x1+4;x++){const k=x+y*W;if(!webN[k])continue;const d=dF(x+.5,y+.5);if((Math.abs(d-1.3)<.35||Math.abs(d-2.7)<.35)&&((x*7+y*13)%5===0))webPost[k]=1}
  WEB.had=null;WEB.str=null}
/* nest-room doorways (design bible: Nest rooms): every doorway into a nest room is choked with fallen stone. Asleep, it leaves one way through, too tight for the cart:
   a gap in the rubble you squeeze through, or (in a north or south wall) a fallen lintel resting across it that you duck under. Wake the nest and that way caves in too:
   nobody gets in or out. Kill it and with a boom the rubble falls away and the doorway stands open. Rubble is stone furniture (FT.RUBBLE): lit, rimmed and drawn
   at its own row like the rest; the gap is floor marked in CHOKE (slow to squeeze through; the cart never fits). */
function nestChokes(){chokes=[];CHOKE=new Uint8Array(N);if(!CHOKES_ON||!L1M||SWR||!CARTM)return;
  for(const n of nests){if(!NESTB(n))continue;const ri=n.cells[0];
    for(const d of doors){if(d.st||!d.w)continue;const ks=[];for(let q=0;q<d.w;q++)ks.push(d.horiz?d.x+q+d.y*W:d.x+(d.y+q)*W);const k0=ks[0],a=d.horiz?cellOf[k0-W]:cellOf[k0-1],b=d.horiz?cellOf[k0+W]:cellOf[k0+1];if(a!==ri&&b!==ri)continue;
      const g=Math.floor((d.w-(d.w%2?1:Math.random()<.5?2:0))/2),kind=d.horiz&&d.w>=3&&Math.random()<.5?'duck':'gap',c={n,d,ks,gap:ks[g],gi:g,kind,st:'choke',seed:(Math.random()*1e4)|0};
      for(const k of ks){if(k===c.gap)continue;furn[k]=FT.RUBBLE;solid[k]=2}CHOKE[c.gap]=1;chokes.push(c)}}}
function chokeSeal(n){for(const c of chokes){if(c.n!==n||c.st!=='choke')continue;c.st='sealed';const k=c.gap,gx=k%W+.5,gy=((k/W)|0)+.5;
    /* anyone in the gap is shoved through to the room side */const ins=(x,y)=>cellOf[Math.floor(x)+Math.floor(y)*W]===n.cells[0],sx=c.d.horiz?0:1,sy=c.d.horiz?1:0,side=ins(gx+sx,gy+sy)?1:-1;
    if(Math.abs(P.x-gx)<.9&&Math.abs(P.y-gy)<.9){P.x=gx+sx*side*1.1;P.y=gy+sy*side*1.1}for(const m of mites)if(!m.dead&&Math.abs(m.x-gx)<.7&&Math.abs(m.y-gy)<.7){m.x=gx+sx*side*1.1;m.y=gy+sy*side*1.1}
    furn[k]=FT.RUBBLE;solid[k]=2;CHOKE[k]=0;fieldDirty=true;burst(gx,gy,26,'#2a2f5c',6);burst(gx,gy-.4,12,'#3a3f6a',4);for(let q=0;q<10;q++)fog.push({x:gx+rnd(-.8,.8),y:gy+rnd(-.5,.5),vx:rnd(-.8,.8),vy:rnd(-.9,-.2),life:rnd(1,2),max:2,r:rnd(.4,.8),c:'60,62,90',smoke:1})}
  sfx('rumble');shake=Math.max(shake,.6)}
function chokeClear(n){for(const c of chokes)if(c.n===n&&c.st!=='clear'&&c.clearAt==null)c.clearAt=t+1.1}
function chokeOpen(n){/* back to a squeeze (a fight lost): the gap opens again */for(const c of chokes){if(c.n!==n||c.st!=='sealed')continue;c.st='choke';furn[c.gap]=0;solid[c.gap]=0;CHOKE[c.gap]=1;fieldDirty=true}}
function chokeTick(){for(const c of chokes){if(c.clearAt==null||t<c.clearAt)continue;c.clearAt=null;c.st='clear';fieldDirty=true;
    for(const k of c.ks){furn[k]=0;solid[k]=0;CHOKE[k]=0;const x=k%W+.5,y=((k/W)|0)+.5;burst(x,y,22,'#262d68',7);for(let q=0;q<5;q++)debris.push({x,y,vx:rnd(-3,3),vy:rnd(-3,3),z:rnd(.3,1.2),vz:rnd(2,5),life:rnd(.6,1.1),s:rnd(.08,.16),c:Math.random()<.5?'#1b2050':'#262d68',spin:rnd(0,6)});for(let q=0;q<6;q++)fog.push({x:x+rnd(-.6,.6),y:y+rnd(-.6,.6),vx:rnd(-1,1),vy:rnd(-1,-.2),life:rnd(1.2,2.4),max:2.4,r:rnd(.5,1),c:'60,62,90',smoke:1})}
    sfx('boom');sfx('rumble');shake=Math.max(shake,.9)}}
/* the rubble itself: ashlar blocks fallen in a heap, each tile its own few, drawn as a height field in the oblique projection (TOP_DEPTH; design bible: Projection):
   a ground point (x,row) at height h shows at (x,row-h), back rows first, so tops show at their real depth. The walls' own stone (the Level 1 palette), chipped and grimed
   toward the floor, a contact shadow round its foot. Returns 0 (it is called from the furniture draw, whose lighting and rim it takes) */
function rubbleBlocks(k,c){const r=q=>(((k*2654435761)^(q*40503))>>>0)%1000/1000,B=[];const hv=c&&c.d.horiz,big=2+Math.floor(r(1)*2);
  for(let q=0;q<big;q++)B.push([2+r(q+10)*12,4+r(q+20)*9,4+r(q+30)*3,3+r(q+40)*2.5,0,9+r(q+50)*7,q]);
  for(let q=0;q<2;q++){const s0=B[Math.floor(r(q+60)*B.length)];B.push([s0[0]+(r(q+70)-.5)*6,s0[1]+(r(q+80)-.5)*3,3+r(q+90)*2,2+r(q+95)*1.5,s0[4]+s0[5],3+r(q+99)*4,q+5])}
  for(let q=0;q<5;q++)B.push([r(q+110)*16,2+r(q+120)*14,1+r(q+130)*1.5,1+r(q+135)*1.2,0,1+r(q+140)*2,q+9]);return B}
const RUBC=['#1b2050','#1d2254','#191d4a'],RUBT=['#2c3374','#30387c','#29306c'];/* the stone banquet tables' stone (STT/STM/STD): fallen wall ashlar, grey against the blue floor */
function drawRubble(x,y,i,j,k,u){const c=chokes.find(q=>q.ks.includes(k)),B=rubbleBlocks(k,c),H=(px,r)=>{let h=0,id=-1;for(const b of B){if(Math.abs(px-b[0])<=b[2]&&Math.abs(r-b[1])<=b[3]){const v=b[4]+b[5];if(v>h){h=v;id=b[6]}}}return[h,id]},
    P2=(a,b,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x+a*u),Math.round(y+b*u),Math.max(1,Math.round(w*u)),Math.max(1,Math.round(h*u)))},nz=(a,b)=>((((a+40)*73856093)^((b+40)*19349663)^k)>>>0)%1000/1000;
  /* contact shadow round the foot */for(let r=-1;r<18;r++)for(let px=-2;px<18;px++){if(H(px,r)[0]>0)continue;let n=0;for(const[da,db]of[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0]])if(H(px+da,r+db)[0]>0)n++;if(n)P2(px,r,1,1,`rgba(0,0,6,${(.18+n*.06).toFixed(2)})`)}
  for(let r=-1;r<18;r++)for(let px=-2;px<18;px++){const[h,id]=H(px,r);if(h<=0)continue;const[hn]=H(px,r+1),v=((id%3)+3)%3,e=nz(px,r);
    /* front face: grime rising from the floor, a dark seam under each block's lip, chips */if(h>hn){for(let z=hn;z<h;z++){let col=RUBC[v];if(z<2)col='#0b0e26';else if(z<4&&e<.5)col='#13173e';if(z===h-1)col='#262d68';if(nz(px,z+r*3)<.06)col='#080a1e';const sl=H(px-1,r)[0],sr=H(px+1,r)[0];if(sl<z)col='#121640';else if(sr<z)col='#262d68';P2(px,r-z,1,1,col)}}
    /* top at its real depth: lit stone, nicks and dust */let tc=RUBT[v];if(e<.07)tc='#1d2254';else if(e>.95)tc='#3a4290';else if(e>.88)tc='#232858';if(H(px,r-1)[0]<h)tc='#3a4290';P2(px,r-h,1,1,tc);
    /* a block's back edge against a higher one behind sits in shadow */const[hb]=H(px,r-1);if(hb>h+1)P2(px,r-h,1,1,'#0b0e26')}
  return 0}
/* the way through: loose stones on the floor of the gap; under a duck lintel, the floor sits in its shadow. After the fall, the spill lies round the open doorway */
function drawRubbleFloor(vis){const u=Math.max(1,Math.round(TS/16));for(const c of chokes){const k0=c.ks[0];if(!vis(k0%W+.5,((k0/W)|0)+.5,6))continue;const ks=c.st==='choke'?[c.gap]:c.st==='clear'?c.ks:[];
piece('rubble',{kind:'furn',ft:'RUBBLE',label:"Rubble (choke)",studio:['choke_gap','choke_duck'],drawnBy:'drawRubble'});/* drawn by drawRubble above, from drawFurnBase0 */
    for(const k of ks){const x=X(k%W),y=Y((k/W)|0),r=q=>(((k*2654435761)^(q*7919))>>>0)%1000/1000;if(c.st==='choke'&&c.kind==='duck'){ctx.fillStyle='rgba(0,0,6,.45)';ctx.fillRect(x,y,TS,TS)}
      for(let q=0;q<(c.st==='clear'?7:4);q++){const a=Math.round(r(q)*13),b=Math.round(r(q+20)*13),w=1+Math.round(r(q+40)*2);ctx.fillStyle='rgba(0,0,6,.35)';ctx.fillRect(x+a*u,y+(b+1)*u,w*u,u);ctx.fillStyle=q%2?'#1d2254':'#2c3374';ctx.fillRect(x+a*u,y+b*u,w*u,u)}}}}
/* the duck lintel: a long fallen block resting on the two heaps across the gap, at chest height. Drawn after the player too while he stands in the gap or just behind it, so he passes under it */
function drawLintel(c){const u=Math.max(1,Math.round(TS/16)),k=c.gap,i=k%W,j=(k/W)|0,x=X(i)-5*u,y=Y(j),L=26,Z=13,D=7,y0=y+(5-Z)*u;
  ctx.fillStyle='rgba(0,0,6,.4)';ctx.fillRect(x+2*u,y+12*u,(L-4)*u,2*u);
  ctx.fillStyle='#2c3374';ctx.fillRect(x,y0-D*u,L*u,D*u);ctx.fillStyle='#3a4290';ctx.fillRect(x,y0-D*u,L*u,u);ctx.fillStyle='#262d68';ctx.fillRect(x,y0-u,L*u,u);ctx.fillStyle='#1d2254';ctx.fillRect(x,y0,L*u,5*u);ctx.fillStyle='#0b0e26';ctx.fillRect(x,y0+4*u,L*u,u);ctx.fillRect(x,y0-D*u,u,D*u+5*u);ctx.fillStyle='#121640';ctx.fillRect(x+(L-1)*u,y0-D*u,u,D*u+5*u);
  ctx.fillStyle='#0b0e26';for(const q of[7,15,21])ctx.fillRect(x+q*u,y0-((q*3)%D+1)*u,u,u);ctx.fillRect(x+11*u,y0+u,u,3*u);ctx.fillStyle='#3a4290';ctx.fillRect(x+3*u,y0-D*u,2*u,u);
  /* lit like any stone prop (propTone: dark, then warm from the flames near it) */for(const c of propTone(i+.5,j+.5,.9,false))if(c){ctx.fillStyle=c;ctx.fillRect(x,y0-D*u,L*u,(D+5)*u)}}
function chokeOver(){for(const c of chokes){if(c.kind!=='duck'||c.st!=='choke')continue;const k=c.gap,gx=k%W+.5,gy=((k/W)|0)+.5;if(Math.abs(P.x-gx)<1.4&&P.y>gy-1.6&&P.y<gy+.6)drawLintel(c)}}
function nestWebsBurn(n){if(!webT)return;const ri=n.cells[0];for(let k=0;k<N;k++)if(webT[k]>.05&&cellOf[k]===ri&&webB[k]<=0){webB[k]=rnd(.25,.9);webH[k]=0;if(webN)webN[k]=0}sfx('whoosh')}
let NESTR=[],NEST_KEEP=[],CHOKE=null,chokes=[];/* the ground a nest stands on, as tiles off its own (x, y): its whole heap, so you can't walk into it */const NEST_FOOT=[];for(let b=-2;b<=0;b++)for(let a=(b<-1?-2:-3);a<=(b<-1?2:3);a++)NEST_FOOT.push([a,b]);const CHASE_NEAR=1.6,CHASE_LIFE=[5,8,7,10];/* chase life: secs [min,max] loose bugs, [min,max] helm/ram */
const NEST_CLEAR=7.5,NESTB=n=>!!(n&&CARTM&&n.kind==='floor'&&!n.bossOnly&&!n.isQueen),NEST_LIFE=210,NEST_REGEN=.003,NEST_EASE=3.5,NEST_GUARD_R=9;
const nestHpPh=n=>{const f=n.hp/n.max;return f>.75?0:f>.5?1:f>.25?2:3};
function nestBurn(n){const A=n.arc;if(A){A.done=1;A.emit=[]}n.queue=0;for(const m of mites)if(!m.dead&&m.nest===n){m.dead=true;burst(m.x,m.y,5,'#ff8a3a',3)}for(const f of foes)if(!f.dead&&f.nest===n){f.dead=true;burst(f.x,f.y,10,'#ff8a3a',4)}
  /* its rhino beetles burn with it (no drop of their own), and a burned nest always leaves a rainbow bug (a full heal) where it stood (Dec 5) */for(const b of beetles)if(!b.dead&&b.nest===n){b.dead=true;splatter(b.x,b.y,2.4,null);burst(b.x,b.y,40,'#ff8a3a',7);burst(b.x,b.y,20,'#2a1c14',4)}if(NESTB(n))rainbows.push({x:n.fx+rnd(-.6,.6),y:n.fy+1.6,life:30,fa:Math.random()*6.283,ph:rnd(0,6)});
  for(let q=0;q<4;q++)rings.push({x:n.fx,y:n.fy,r:.2+q*.3,life:.8+q*.2,c:'255,140,50'});burst(n.fx,n.fy-.6,50,'#ffb040',7);burst(n.fx,n.fy-.6,30,'#2a1c14',5);shake=Math.max(shake,.7);hitstop=Math.max(hitstop,.12);sfx('boom');killNest(n)}
function nestGuard(n,d,dt){/* closer = faster, and more of them: a nest defends itself before it is lit */const own=mites.filter(m=>!m.dead&&m.nest===n).length,cap=Math.round(3+(NEST_GUARD_R-d)*1.2);n.gT=(n.gT??1)-dt;
  if(d<NEST_GUARD_R&&own<cap&&n.gT<=0&&mites.length<MAXM){n.gT=Math.max(.45,(d-1.5)*.32);const a=Math.atan2(P.y-n.fy,P.x-n.fx)+rnd(-1.2,1.2),x=n.fx+Math.cos(a)*1.3,y=n.fy+Math.sin(a)*.6;if(!isSolid(Math.floor(x),Math.floor(y))){spawnSmall(pickMix(n.th),x,y,n);const m=mites[mites.length-1];if(m&&m.nest===n){m.guard=1;m.vx=Math.cos(a)*3;m.vy=Math.sin(a)*3}burst(x,y,4,'#5a4532',2);if(Math.random()<.4)sfx('skit')}}}
function wake(n){if(n.state!=='dormant')return;sfx('zone');const nb=NESTB(n);if(nb)chokeSeal(n);if(nb)nestWebsBurn(n);n.state='active';n.wakeAt=t+(nb?0:CRACK_CAM.pan);if(nb){shake=Math.max(shake,.9);rings.push({x:n.fx,y:n.fy,r:.3,life:.8,c:'255,90,74'});n.hitT=t;n.regrouped=0;sfx('rumble')}else{introT=CRACK_CAM.total;crackCam={n,t:0}}P.vx=P.vy=0;n.burst=Math.round(80*(nb?FLOOD_K:1)*(CARTM?RAMP[Math.min(RAMP.length-1,nests.filter(q=>q.state==='dead'&&!q.bossOnly&&!q.isQueen).length)].k:(1+cleared*.25)));n.seen=true;n.waveT=1.2+CRACK_CAM.pan;{const others=nests.filter(o=>o!==n&&o.state==='active').length;if(others)showBanner('INFESTATION ZONE FOUND!',`${others+1} zones active · twice the bugs`,'#ff5a4a');else if(NESTB(n));else showBanner('INFESTATION ZONE FOUND!','kill everything that comes out of the crack','#ff5a4a')}/* the first bugs come out once the camera is on the crack: see crackCam */}
function hurtNest(n,d){if(n.state==='dead'||n.covered)return;if(NESTB(n)&&(!n.found||nestCine))return;/* no harm to a nest before its NEST FOUND cutscene has played */if(NESTB(n)){if(n.state==='dormant'){wake(n);return}if(introT>0)return;n.hp-=d;n.hitT=t;n.flash=.08;nestSear(n);if(n.hp<=0){n.hp=0;nestBurn(n)}return}wake(n);return;n.hp-=d;n.flash=.12;if(n.hp<=0)killNest(n)}
/* nest hit feedback (Dec 5): while your flame is on a nest it sears: flame licks and dark smoke off the tops of its sacs, a sizzle, and the sacs flush hot (NEST_P.hot, drawn in supDrawPiece); the life bar flashes and jolts (nestBar) */
const SEAR_DT=.05,SEAR_HOT=.3,SEAR_R=1.5;
function nestSear(n){if(t-(n.searT||-9)<SEAR_DT)return;n.searT=t;n.sx=n.hx??n.fx;n.sy=n.hy??n.fy;
  for(let q=0;q<3;q++){const x=n.sx+rnd(-.5,.5),y=n.sy+rnd(-.45,.15),f=q<2;
    parts.push({x,y,vx:rnd(-.4,.4),vy:-rnd(f?2.5:1.2,f?4.5:2),life:rnd(f?.25:.5,f?.45:.9),c:f?(Math.random()<.4?'#ffd890':Math.random()<.5?'#ffb040':'#ff6a2a'):(Math.random()<.5?'#2a201c':'#1a1412'),s:rnd(f?.08:.14,f?.14:.24)})}
  if(t-(n.sizT||-9)>.22){n.sizT=t;sfx('sizzle')}}
function killNest(n){if(n.isQueen&&!CARTM){setTimeout(()=>{if(state==='play')upSword()},1800);}n.state='dead';sfx('nestdie');chokeClear(n);cleared++;award('nest');terrClear(n);/* a burned heap stays where it stood (it is still drawn), so it stays solid (Dec 5) */if(!NESTB(n))for(const[a,b]of NEST_FOOT)if(solid[n.tx+a+(n.ty+b)*W]===5){solid[n.tx+a+(n.ty+b)*W]=0;fieldDirty=true}
  burst(n.fx,n.fy,60,n.th.col,8);if(!CARTM){burst(n.fx,n.fy,30,'#ffcf5a',6);rings.push({x:n.fx,y:n.fy,r:0,life:1,c:'255,207,90',slow:1});
  showBanner(n.isQueen?'THE BIG ONE IS DEAD':'ZONE CLEARED',`${cleared} of ${nests.length} zones`,'#ffcf5a');shake=.7;hitstop=.16}
  if(CARTM&&!n.bossOnly&&!n.isQueen){const zs=nests.filter(q=>!q.bossOnly&&!q.isQueen),dn=zs.filter(q=>q.state==='dead').length;showBanner('INFESTATION CLEARED',dn>=zs.length?'every nest is ash · the big one waits':`${dn} of ${zs.length} nests burned · the ground goes quiet`,'#ffcf5a');burst(n.fx,n.fy,30,'#ffcf5a',6);rings.push({x:n.fx,y:n.fy,r:0,life:1,c:'255,207,90',slow:1});shake=Math.max(shake,.6);hitstop=.14}
  if(CARTM)zoneHaul(n);else crates.push({x:n.fx,y:n.fy,kind:'supply',age:0});n.clearT=t;if(SWARMM()&&!n.bossOnly)setTimeout(()=>{if(state==='play'&&SWARMM())swarmDrop()},5000);if(cleared>=nests.length&&(!L1M||BOSSM))winT=2;bfGate()}/* Level 1 stays playable after the boss for now */
const HIVE_T=150;let EVNEST=null,L1SPI=[];
function swarmLocusts(quiet,a0,wk=1){const a=a0??Math.random()*6.283,ux=Math.cos(a),uy=Math.sin(a),px=-uy,py=ux,lead=P.vx*1.2,leadY=P.vy*1.2,cx=P.x+lead-ux*14,cy=P.y+leadY-uy*14,n=Math.round((40+Math.min(24,cleared*5))*wk);
  for(let i=0;i<n;i++){const o=rnd(-3.2,3.2),back=rnd(0,4),sp=rnd(6,7.4);mites.push({kind:'locust',loc:true,x:cx+px*o-ux*back,y:cy+py*o-uy*back,vx:ux*sp,vy:uy*sp,h:a,r:.17,hp:.6,sp,ph:Math.random()*6.283,step:0,spd:sp,life:9,nest:EVNEST})}
  if(!quiet)0;sfx('rumble')}
function antRing(R0=7.5,n=40,dur=9,quiet=false){const ring={cx:P.x,cy:P.y,t:0,dur,R0,dir:Math.random()<.5?1:-1};antRings.push(ring);n=Math.round(n*.55);
  for(let i=0;i<n;i++){const a=i/n*6.283+rnd(-.08,.08),r=R0+rnd(-.6,.6),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;
    mites.push({kind:'ant',wasp:1,ring,ra:a,x,y,vx:0,vy:0,h:a+Math.PI,r:.16,hp:3,sp:rnd(1.6,2),ph:Math.random()*6.283,step:0,spd:0,nest:EVNEST})}
  sfx('buzz')}
function updEvents(dt){for(const r of antRings){r.t+=dt;r.cx+=(P.x-r.cx)*Math.min(1,dt*1.6);r.cy+=(P.y-r.cy)*Math.min(1,dt*1.6)}antRings=antRings.filter(r=>r.t<r.dur+3||mites.some(m=>m.ring===r&&!m.dead));
  const act=nests.filter(n=>n.state==='active');
  if(act.length&&state==='play'&&!BOSSM&&!bfOn()){evT-=dt;if(evT<=0){evT=rnd(50,80);EVNEST=act[0];(Math.random()<.5?swarmLocusts:antRing)();EVNEST=null}}
  if(!mother){const late=null;if(late){mother={nest:late,x:late.fx,y:late.fy,sp:1.3,stun:0,cd:2,age:0,rum:0};showBanner('THE HIVE MOTHER','you took too long · clear the zone to drive her off','#ff4a6a');sfx('rumble');shake=Math.max(shake,.5)}}
  else{const M=mother;if(M.nest.state==='dead'||state!=='play'){if(M.nest.state==='dead'){burst(M.x,M.y,20,'#6a4a30',4);showBanner('THE HIVE MOTHER RETREATS','','#ffcf5a')}mother=null;return}
    M.age+=dt;M.cd-=dt;M.sp=Math.min(2.9,1.3+M.age*.012);const dx=P.x-M.x,dy=P.y-M.y,d=Math.hypot(dx,dy)||1;
    if(M.stun>0)M.stun-=dt;else{M.x+=dx/d*M.sp*dt;M.y+=dy/d*M.sp*dt;M.x=clamp(M.x,1,W-1);M.y=clamp(M.y,1,H-1)}
    M.rum-=dt;if(d<9&&M.rum<=0){M.rum=1.1;sfx('rumble');shake=Math.max(shake,.12*(1-d/9)+.04)}
    if(Math.random()<dt*14)parts.push({x:M.x+rnd(-.6,.6),y:M.y+rnd(-.6,.6),vx:rnd(-1,1),vy:rnd(-1.5,-.4),life:.5,c:'#5a4030',s:.06});
    if(d<.9&&M.cd<=0&&M.stun<=0){hurtPlayer(3);shake=Math.max(shake,.6);burst(M.x,M.y,26,'#6a4a30',5);txt(P.x,P.y-1.2,'ERUPTION','#ff4a6a',22);P.vx+=dx/d*8;P.vy+=dy/d*8;M.cd=4;M.stun=1.5;for(let k=0;k<20;k++){const a=Math.random()*6.283,x=P.x+Math.cos(a)*11,y=P.y+Math.sin(a)*11;if(x>1&&y>1&&x<W-1&&y<H-1){M.x=x;M.y=y;break}}}}}
