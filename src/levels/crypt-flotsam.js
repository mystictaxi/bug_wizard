// THE MONASTERY'S FLOTSAM: odds and ends afloat on the flood (L1.flot): splintered boards, wooden bowls, sodden books. They turn and drift on
// their own, slowly; wade into one (you, a ghoul, the head) and it's shoved off ahead of you, spinning, and slides on until the water stops it,
// knocking off walls, furniture and each other. Laid in knots of four, one of each shape (board, bowl, book, stick),
// more in the abbey's rooms than down the head's maze. Drawn on the surface, at the waterline the player wades at (CRY_WL)
const FLOT={N:45/* one piece to this many wet tiles in an abbey room */,MAZE:150/* ... and in the maze */,DRAG:.9,DRIFT:.05,KICK:.9,R:.32};
const FLOT_K={board:{r:.42},bowl:{r:.28},book:{r:.3},stick:{r:.24},skull:{r:.3},bone:{r:.26}},FLOT_KNOT=['board','bowl','book','stick']/* the abbey's wreckage; skulls and bones float in the maze on their own */,FLOT_DEAD=60/* wet maze tiles to one skull or bone afloat */;
function cryptFlotLay(){const out=[];L1.flot=out;if(!CRY)return out;const regs=L1.regions||[],taken=[];
  const ok=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const k=i+a+(j+b)*W;if(k<0||k>=N||!CRY.d[k]||(solid[k]&&solid[k]!==11))return false}return!taken.some(o=>Math.hypot(o.x-x,o.y-y)<.75)},far=(x,y)=>!taken.some(o=>Math.hypot(o.x-x,o.y-y)<4);
  for(const r of regs){const ab=r.role==='abbey';if(!ab&&r.role!=='crypt')continue;for(const[x,y,w,h]of r.rects){if(w<3||h<3)continue;const n=r.id==='ab_gate'?8/* the first room: two knots afloat */:Math.floor(w*h/(ab?FLOT.N:FLOT.MAZE)+Math.random()*.8);
    /* always a knot of four, one of each shape (board, bowl, book, stick): wreckage, never a clump of the same thing */
    const nk=Math.max(n?1:0,Math.round(n/4));for(let g=0,tr=0;g<nk&&tr<nk*40;tr++){const cx=x+2+Math.random()*(w-4),cy=y+2+Math.random()*(h-4);if(!ok(cx,cy)||!far(cx,cy))continue;g++;
      const ks=FLOT_KNOT.slice().sort(()=>Math.random()-.5);for(let q=0,t2=0;q<ks.length&&t2<60;t2++){const a=Math.random()*6.283,d=q?.6+Math.random()*.8:0,fx=cx+Math.cos(a)*d,fy=cy+Math.sin(a)*d*.8;if(!ok(fx,fy))continue;const kind=ks[q];
        const o={x:fx,y:fy,vx:0,vy:0,a:Math.random()*Math.PI,va:0,kind,r:FLOT_K[kind].r,len:kind==='board'?8+(Math.random()*5|0):5,ph:Math.random()*6.283,hs:(Math.random()*1e9)|0};out.push(o);taken.push(o);q++}}}}
  /* the maze's dead: skulls and long bones afloat all through it, to be kicked along as you wade */
  {const MZ=cryptMazeY();let wn=0;const wk=[];for(let k=0;k<N;k++){const y=(k/W)|0;if(y<MZ&&CRY.d[k]&&!solid[k]&&!(L1.abR&&L1.abR(k%W+.5,y+.5))){wn++;wk.push(k)}}
    for(let q=0,tr=0,n=Math.round(wn/FLOT_DEAD);q<n&&tr<n*20;tr++){const k=wk[Math.floor(Math.random()*wk.length)],fx=k%W+.2+Math.random()*.6,fy=((k/W)|0)+.2+Math.random()*.6;if(!ok(fx,fy))continue;const kind=Math.random()<.5?'skull':'bone';
      const o={x:fx,y:fy,vx:0,vy:0,a:Math.random()*6.283,va:0,kind,r:FLOT_K[kind].r,len:kind==='bone'?6+(Math.random()*3|0):5,ph:Math.random()*6.283,hs:(Math.random()*1e9)|0,dead:1};out.push(o);taken.push(o);q++}}
  return out}
function cryptFlotTick(dt){if(!CRM||!CRY)return;if(!L1.flot)cryptFlotLay();const F=L1.flot;if(!F.length||dt<=0)return;
  const pushers=[];if(!P.fly&&P.dieA==null)pushers.push([P.x,P.y,P.vx||0,P.vy||0,.55]);
  for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die'&&!g.studio)pushers.push([g.x,g.y,g._wvx||0,g._wvy||0,.5]);
  for(const e of skulls)if(!e.studio&&e.st!=='dead'&&e.st!=='under')pushers.push([e.x,e.y,e._wvx||0,e._wvy||0,2.4]);
  const wet=(x,y)=>{const k=Math.floor(x)+Math.floor(y)*W;return k>=0&&k<N&&CRY.d[k]&&(!solid[k]||solid[k]===11)},R=CRY.wr;
  for(const o of F){if(Math.abs(o.x-P.x)>40||Math.abs(o.y-P.y)>40)continue;/* far off: left as it lies */
    o.vx+=Math.sin(t*.31+o.ph)*FLOT.DRIFT*dt;o.vy+=Math.cos(t*.23+o.ph*1.7)*FLOT.DRIFT*dt;/* the water's own slow stir */
    for(const[px,py,pvx,pvy,pr]of pushers){const dx=o.x-px,dy=o.y-py,d=Math.hypot(dx,dy)||.01,rr=pr+o.r;if(d>=rr)continue;const nx=dx/d,ny=dy/d,pv=Math.hypot(pvx,pvy);
      o.x=px+nx*rr;o.y=py+ny*rr;const vn=o.vx*nx+o.vy*ny,want=Math.max(.25,pv*FLOT.KICK+.15);if(vn<want){o.vx+=nx*(want-vn);o.vy+=ny*(want-vn)}
      o.vx+=pvx*.2*dt*8;o.vy+=pvy*.2*dt*8;o.va+=(Math.random()-.5)*(2+pv*3)*Math.min(1,dt*8);if(R&&pv>.4&&Math.random()<dt*6)R.push({x:o.x,y:o.y-.3,b:t})}
    for(const q of F){if(q===o)continue;const dx=o.x-q.x,dy=o.y-q.y;if(Math.abs(dx)>.9||Math.abs(dy)>.9)continue;const d=Math.hypot(dx,dy)||.01,rr=o.r+q.r;if(d>=rr)continue;const nx=dx/d,ny=dy/d,s=(rr-d)/2;
      o.x+=nx*s;o.y+=ny*s;q.x-=nx*s;q.y-=ny*s;const rv=(o.vx-q.vx)*nx+(o.vy-q.vy)*ny;if(rv<0){const j=-rv*.8/2;o.vx+=nx*j;o.vy+=ny*j;q.vx-=nx*j;q.vy-=ny*j;o.va+=(Math.random()-.5)*rv*2}}
    const dr=Math.exp(-FLOT.DRAG*dt);o.vx*=dr;o.vy*=dr;o.va*=Math.exp(-1.4*dt);const sp=Math.hypot(o.vx,o.vy);if(sp>3){o.vx*=3/sp;o.vy*=3/sp}
    const nx=o.x+o.vx*dt,ny=o.y+o.vy*dt;/* off walls, furniture and dry floor: knocked back, a little slower */
    if(wet(nx+Math.sign(o.vx)*o.r,o.y))o.x=nx;else{o.vx*=-.45;o.va+=o.vy*.6}
    if(wet(o.x,ny+Math.sign(o.vy)*o.r))o.y=ny;else{o.vy*=-.45;o.va-=o.vx*.6}
    if(!wet(o.x,o.y)){/* shoved onto something (a ghoul's shove into a corner): back to the nearest open water */for(let s=.2;s<2;s+=.2){let done=0;for(let a=0;a<8&&!done;a++){const xx=o.x+Math.cos(a*.785)*s,yy=o.y+Math.sin(a*.785)*s;if(wet(xx,yy)){o.x=xx;o.y=yy;done=1}}if(done)break}}
    o.a+=o.va*dt}}
// drawn flat, in 8 facings (the board's long axis snapped to the nearest eighth turn), on the furniture's walnut ramp; the black outline sits in
// the water, the wet underside a step darker
function cryptFlotQueue(vis){if(!CRM||!L1.flot)return;for(const o of L1.flot){if(!vis(o.x,o.y,2))continue;draw.dq.push([depthRow(o.x,o.y-.45),()=>{cryptFlotDraw(o);if(NESA&&FMK&&!o.dead){const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{cryptFlotDraw(o)}finally{ctx.restore();ctx=sv}FMK.any=1}},o.x,o.y])}}
function cryptFlotDead(o){/* a skull or a long bone afloat: the bones' own greys (not the wood ramp), its own black outline, the waterline across its foot */
  const u=Math.max(1,Math.round(TS/16)),bob=Math.sin(t*1.3+o.ph)>.55?1:0,fx=Math.round(X(o.x)/u)*u,fy=Math.round((Y(o.y)-CRY_WL*TS)/u)*u+bob*u,K='#08070a',BN='#767b93',BL='#a2a7bf',BD='#2c2f42',BW='#4a4e64';
  const R=(px,py,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(fx+px*u,fy+py*u,w*u,h*u)};
  if(o.kind==='skull'){const v=((Math.round(o.a/(Math.PI/2))%4)+4)%4/* 0 face up, 1 and 3 on its side, 2 the back of the head */,m=v===3?-1:1,P=(a,b,w,h,c)=>R(m>0?a:-a-w,b,w,h,c);
    /* the dead's big round skull (as the ones lying about), its jaw sunk at the waterline */P(-3,-6,7,1,K);P(-4,-5,9,1,K);P(-5,-4,11,4,K);P(-4,0,9,2,K);P(-2,-5,5,1,BL);P(-3,-4,7,1,BL);P(-4,-3,9,3,BN);P(-3,0,7,1,BW);
    if(v===0){P(-3,-2,2,2,BD);P(1,-2,2,2,BD);P(0,0,1,1,BD);P(-2,1,1,1,BW);P(0,1,1,1,BW);P(2,1,1,1,BW)}else if(v!==2){P(0,-2,2,2,BD);P(3,0,1,1,BD);P(1,1,1,1,BW);P(3,1,1,1,BW)}else{P(-1,-4,1,2,BD);P(0,-2,1,2,BD)/* a crack */}return}
  const L=o.len,d=((Math.round(o.a/(Math.PI/4))%4)+4)%4;
  if(d===0){const x0=-(L>>1);R(x0-2,-2,L+4,4,K);R(x0-1,-1,L+2,2,BW);R(x0,-1,L,1,BN);R(x0-1,-1,1,1,BL);R(x0+L,-1,1,1,BL)/* the knuckles */;return}
  if(d===2){const y0=-(L>>1);R(-2,y0-2,4,L+4,K);R(-1,y0-1,2,L+2,BW);R(-1,y0,1,L,BN);R(-1,y0-1,2,1,BL);return}
  const n=Math.round(L*.75),s2=d===1?1:-1,x0=-(n>>1),y0=-(n>>1)*s2;for(let q=-1;q<=n;q++)R(x0+q-1,y0+q*s2-1,3,3,K);for(let q=0;q<n;q++){R(x0+q,y0+q*s2,1,1,BN);R(x0+q+1,y0+q*s2,1,1,BW)}R(x0-1,y0-s2,1,1,BL);R(x0+n,y0+n*s2,1,1,BL)}
function cryptFlotDraw(o){if(o.dead)return cryptFlotDead(o);const u=Math.max(1,Math.round(TS/16)),bob=Math.sin(t*1.3+o.ph)>.55?1:0,fx=Math.round(X(o.x)/u)*u,fy=Math.round((Y(o.y)-CRY_WL*TS)/u)*u+bob*u,K='#08070a',
    HP=['#5c4838','#4a3a30','#2a201a'],SA=['#4a2a24','#3a2020'],PG='#6e6248';
  const R=(px,py,w,h,c)=>{if(c===K&&NESA&&FMK)return;/* in the NES look the palette pass outlines it in black already (the furniture mask): drawing one too doubled it */ctx.fillStyle=MU(c);ctx.fillRect(fx+px*u,fy+py*u,w*u,h*u)};
  if(o.kind==='bowl'){R(-2,-2,5,1,K);R(-3,-1,7,2,K);R(-2,1,5,1,K);R(-2,-1,5,1,HP[0]);R(-1,-1,3,1,HP[2]);R(-2,0,5,1,HP[1]);return}
  if(o.kind==='book'){const f=((Math.round(o.a/(Math.PI/2))%2)+2)%2,w=f?4:6,h=f?6:4;R(-w/2-1,-h/2-1,w+2,h+2,K);R(-w/2,-h/2,w,h,SA[0]);if(f)R(-w/2,-h/2,1,h,SA[1]);else R(-w/2,-h/2,w,1,SA[1]);R(f?w/2-1:-w/2,f?-h/2:h/2-1,f?1:w,f?h:1,PG)/* the page edges, swollen */;return}
  const L=o.len,d=((Math.round(o.a/(Math.PI/4))%4)+4)%4;/* 0 across, 1 and 3 the diagonals, 2 up and down the screen */
  if(d===0){const x0=-(L>>1);R(x0-1,-2,L+2,4,K);R(x0,-1,L,1,HP[0]);R(x0,0,L,1,HP[1]);R(x0+L-1,-1,1,1,K)/* the splintered end */;if(L>6)R(x0+(o.hs%(L-4))+2,-1,1,1,HP[1]);return}
  if(d===2){const y0=-(L>>1);R(-2,y0-1,4,L+2,K);R(-1,y0,1,L,HP[0]);R(0,y0,1,L,HP[1]);R(-1,y0+L-1,1,1,K);return}
  const n=Math.round(L*.75),s=d===1?1:-1,x0=-(n>>1),y0=-(n>>1)*s;for(let q=0;q<n;q++)R(x0+q-1,y0+q*s-1,3,3,K);for(let q=0;q<n;q++){R(x0+q,y0+q*s,1,1,HP[0]);R(x0+q+1,y0+q*s,1,1,HP[1])}}
piece('flotsam',{kind:'prop',label:'Flotsam (boards, bowls and books afloat on the monastery\'s flood, skulls and bones in the maze; wade into them to shove them about)',studio:['flotsam'],drawnBy:'cryptFlotDraw (src/levels/crypt-flotsam.js)'});
