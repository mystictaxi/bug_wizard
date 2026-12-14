// ---- crumbling stone: a cracked stretch of wall or a heap of fallen masonry that a bomb breaks open (a secret way, a blocked route).
// Every crumbling thing wears the same tell, so the player learns it once: a wide forked crack, black with pale chipped lips, the
// stone round it bitten away; loose grit spilt at its foot; and every few seconds a pinch of dust trickles down out of the crack.
// Fire does nothing to it. A bomb in reach (BOMB_R) brings it down: the stone goes, a scatter of chips is left lying on the floor.
// Level JSON: "crumble": [{"at": [x, y], "w": 2, "kind": "wall"}, {"at": [x, y], "w": 2, "h": 1, "kind": "heap"}]
//   wall: tiles of an existing wall row (its face shows to the south); heap: free-standing masonry that blocks w x h floor tiles.
// Other code can add one with crumAdd({x, y, w, h, kind, art}) (art draws the thing itself; crumTell then marks it).
const CRUM={S:18/* solid code of a heap's tiles (drawn here, not by drawSolid) */,REACH:.5/* tiles past BOMB_R a bomb still reaches */,DUST:3.4/* s between trickles */,AT:20/* art px up the face to the break's middle: about his eyes */,FALL:.7/* s a trickle takes */,
  STONE:{K:'#020208',f:'#1b2050',d:'#11153c',l:'#262d68',e:'#1f276a',t:'#262d68',T:'#3a4490'}/* the wall's ashlar: face, shade, lit edge, left edge, top, top's lip */,
  HEAP:{K:'#020208',f:'#362e72',d:'#183165',l:'#362e72',e:'#362e72',t:'#5c92c8',T:'#6a9ad0'}/* fallen blocks: set a step up, since the prop light darkens a prop by at least .38 in the NES look: tops come out the floor's lit blue, faces the walls' purple */};
let CRUMS=[],crumOf=null,CRUMB=[];
function crumReset(){CRUMS=[];CRUMB=[];crumOf=null;if(!L1M||STUDIO&&!studioIsScene())return;for(const o of L1.crumble||[])crumAdd({x:o.at[0],y:o.at[1],w:o.w||1,h:o.h||1,kind:o.kind||'wall'});
  /* nothing hangs on a crumbling wall: decor on it or within a tile of it comes off, so the tell is never hidden */
  if(decoOf&&decor)for(const c of CRUMS)if(c.kind==='wall')decor.forEach((d,j)=>{if(d.y!==c.y||d.x+d.w<=c.x-1||d.x>=c.x+c.w+1)return;for(let z=Math.floor(d.x);z<Math.ceil(d.x+d.w);z++)if(decoOf[z+d.y*W]===j)decoOf[z+d.y*W]=-1})}
function crumAdd(o){if(!crumOf)crumOf=new Int16Array(N).fill(-1);const c={x:o.x,y:o.y,w:o.w||1,h:o.kind==='wall'?1:o.h||1,kind:o.kind||'wall',art:o.art||null,gone:0,ks:[],ph:((o.x*7+o.y*13)%17)/17*CRUM.DUST,
    seed:((o.x*2654435761)^(o.y*40503))>>>0};
  for(let b=0;b<c.h;b++)for(let a=0;a<c.w;a++){const k=c.x+a+(c.y+b)*W;c.ks.push(k);crumOf[k]=CRUMS.length;if(c.kind==='wall'){solid[k]=1;if(!wallH[k])wallH[k]=wallH[k-1]||wallH[k+1]||4}else solid[k]=CRUM.S}
  CRUMS.push(c);fieldDirty=true;return c}
/* a bomb at tile (tx,ty): everything crumbling in reach comes down */
function crumBomb(tx,ty){if(!CRUMS.length)return;const cx=tx+.5,cy=ty+.5;
  for(const c of CRUMS){if(c.gone)continue;if(!c.ks.some(k=>{const x=k%W+.5,y=(k/W|0)+(c.kind==='wall'?1:.5);return Math.hypot(x-cx,y-cy)<=BOMB_R+CRUM.REACH}))continue;crumBreak(c)}}
function crumBreak(c){c.gone=1;const S=CRUM.STONE;for(const k of c.ks){solid[k]=0;crumOf[k]=-1;if(c.kind==='wall')wallH[k]=0}fieldDirty=true;
  const mx=c.x+c.w/2,my=c.y+c.h/2+(c.kind==='wall'?.6:0);sfx('rumble');sfx('thud');shake=Math.max(shake,.9);
  for(let i=0;i<26;i++){const a=Math.random()*6.283,v=rnd(2,6);debris.push({x:mx+rnd(-c.w/2,c.w/2),y:my+rnd(-.3,.3),vx:Math.cos(a)*v,vy:Math.abs(Math.sin(a))*v*.6+.5,z:c.kind==='wall'?rnd(.5,3):rnd(0,1),vz:rnd(2,6),life:rnd(.8,1.4),s:rnd(.1,.22),c:Math.random()<.5?S.l:S.f,spin:rnd(0,6)})}
  for(let i=0;i<14;i++)fog.push({x:mx+rnd(-c.w/2,c.w/2),y:my+rnd(-.4,.6),vx:rnd(-.6,.6),vy:rnd(-.6,.2),life:rnd(1.6,2.8),max:2.8,r:rnd(.6,1.1),c:'70,76,110',smoke:1});
  /* what's left: chips of the stone lying where it stood and spilt a step out (they don't block) */
  const r=q=>crumH(c.seed,q+900),n=c.w*c.h*5+4;for(let q=0;q<n;q++)CRUMB.push({x:c.x+r(q)*c.w,y:c.y+(c.kind==='wall'?.55:0)+r(q+50)*(c.h+.6),s:r(q+90)<.3?3:2,c:r(q+130)<.5?S.l:S.f})}
function crumH(a,b){let h=(Math.imul(a|0,0x9E3779B1)^Math.imul((b|0)+7,0x85EBCA6B))>>>0;h=Math.imul(h^(h>>>15),0x2C1B3C6D);h=Math.imul(h^(h>>>12),0x297A2D39);return((h^(h>>>15))>>>0)/4294967296}
/* the tell, in art px round (ox,oy) = the middle of the break (screen px): a black hole the stone has burst round, cracks running out
   of it in hard 2 px zigzags with a pale lip on their upper side, blocks round it knocked loose (lit edges, a step proud), and every
   few seconds a pinch of grit runs out of the hole and down to the foot, `fall` art px below */
function crumTell(ox,oy,u,sz,seed,t0,fall,pal){const S=pal||CRUM.STONE,R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(ox+x*u,oy+y*u,w*u,h*u)},r=q=>crumH(seed,q);
  /* loose blocks first, so the cracks cut across them */for(let q=0;q<3;q++){const a=q*2.1+r(q)*1.2,d=sz*.45,bx=Math.round(Math.cos(a)*d)-3,by=Math.round(Math.sin(a)*d*.7)-2;R(bx-1,by-1,8,6,S.K);R(bx,by,6,4,S.f);R(bx,by,6,1,S.T);R(bx,by,1,4,S.l)}
  /* the rays: 5 of them, out from the hole, each wandering */const rays=[[-2.75,1],[-2.0,.7],[-1.1,1.1],[-.3,.8],[.7,.9],[1.6,.6],[2.6,1]];
  for(let q=0;q<rays.length;q++){const[a0,L]=rays[q];let x=0,y=0,a=a0+(r(q+10)-.5)*.4;const n=Math.round(sz*L*(.7+r(q+20)*.4));
    for(let s=0;s<n;s++){x+=Math.cos(a);y+=Math.sin(a)*.75;a+=(r(q*40+s)-.5)*.9;const px=Math.round(x),py=Math.round(y),w=s<n*.6?3:2;R(px,py-1,w,1,S.T);R(px,py,w,2,S.K)}}
  /* the hole: ragged, black, its rim lit above and a shade below */R(-6,-3,12,7,S.K);R(-4,-5,8,2,S.K);R(-3,4,6,2,S.K);R(-7,-1,1,3,S.K);R(6,-2,1,4,S.K);R(-4,-6,3,1,S.T);R(1,-6,3,1,S.T);R(-6,-4,2,1,S.T);R(4,-3,2,1,S.T);R(-8,-1,1,2,S.T);R(7,-2,1,2,S.T);
  /* dust out of the hole */const k=((t+t0)%CRUM.DUST);if(k<CRUM.FALL){const f=k/CRUM.FALL,y=Math.round(3+(fall-3)*f*f);R(0,y,2,2,S.T);if(y>8)R(1,y-4,1,1,S.l);if(y>14)R(-1,y-9,1,1,S.l)}}
/* grit at the foot: a spill of chips, each outlined, lit on top */
function crumGrit(ox,oy,u,A,seed){const S=CRUM.STONE,R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(ox+x*u,oy+y*u,w*u,h*u)},r=q=>crumH(seed,q+500);
  const n=Math.max(5,Math.round(A/4));for(let q=0;q<n;q++){const x=Math.round((r(q)-.5)*A*.9),y=Math.round(r(q+20)*5)-1,s=r(q+40)<.4?4:3;R(x-1,y-1,s+2,s+1,S.K);R(x,y,s,s-1,S.f);R(x,y,s,1,S.T)}
  for(let q=0;q<n;q++)R(Math.round((r(q+60)-.5)*A),Math.round(r(q+80)*6),1,1,S.l)}
/* a wall's crumbling face: called by drawWalls on each tile's face, before shadeWall, so the walls' own light falls on it.
   The whole run's crack is drawn clipped to this tile */
function crumFace(i,j,k,x,yb,fh){const c=CRUMS[crumOf[k]];if(!c||c.gone||c.kind!=='wall')return;const u=Math.max(1,Math.round(TS/16)),x0=X(c.x),A=c.w*16,H=Math.round(fh/u)-2;
  ctx.save();ctx.beginPath();ctx.rect(x,yb-fh,TS,fh);ctx.clip();crumTell(Math.round((x0+A*u/2)/u)*u,Math.round(yb/u)*u-CRUM.AT*u,u,Math.min(A*.75,H*.5),c.seed,c.ph,CRUM.AT);ctx.restore()}
/* a heap of fallen ashlar: big chibi blocks, tops at real depth, two at the back standing taller, two in front, one fallen across them;
   the tell on the biggest front face. Sized to him: the back blocks reach his shoulder, the front ones his waist */
function crumHeapArt(c,fx,fy,u){const S=CRUM.HEAP,R=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(fx+x*u,fy+y*u,w*u,h*u)},r=q=>crumH(c.seed,q+300),A=c.w*16,D=c.h*16,k=A/32;
  /* a block: x,y = its front face's bottom-left, w wide, h tall, its top d deep; flat tones, a black outline and seam, a chip off one corner */
  const block=(x,y,w,h,d)=>{x=Math.round(x);w=Math.round(w);R(x-1,y-h-d-1,w+2,h+d+2,S.K);R(x,y-h-d,w,d,S.t);R(x,y-h,w,1,S.K);R(x,y-h+1,w,h-1,S.f);R(x+w-2,y-h+1,2,h-1,S.d);
    const cx=r(x+w)<.5?x:x+w-3;R(cx,y-h-d-1,3,2,S.K)},bd=Math.min(6,Math.round(D*.35));
  const bk=[-A/2+2*k,-Math.round(D*.45),A-6*k,12,bd];block(...bk);/* the big one at the back, his shoulder high with its top */
  block(-A/2,-1,A*.5,8,bd-1);/* front left */block(A/2-A*.36,-1-Math.round(r(3)*2),A*.36,6,bd-2);/* front right, smaller */
  /* the tell on the back block's face, where it shows over the front ones */crumTell(fx+Math.round(bk[0]+bk[2]*.6)*u,fy+(bk[1]-9)*u,u,8,c.seed,c.ph,Math.max(3,-bk[1]+6),S)}
function crumHeapDraw(c){const u=Math.max(1,Math.round(TS/16)),fx=Math.round(X(c.x+c.w/2)/u)*u,fy=Math.round(Y(c.y+c.h)/u)*u,A=c.w*16;
  ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(fx-(A/2+1)*u,fy-2*u,(A+2)*u,3*u);/* contact shadow */
  ladLit(c.x+c.w/2,c.y+c.h-.2,fx-(A/2+4)*u,fy-(40+c.h*8)*u,(A+8)*u,(44+c.h*8)*u,24,()=>{crumGrit(fx,fy+u,u,A+6,c.seed);c.art?c.art(c,fx,fy,u):crumHeapArt(c,fx,fy,u)},1)}
/* a wall's grit lies on the floor at its foot; the chips left by a broken one lie flat on the floor */
function crumFootDraw(c){const u=Math.max(1,Math.round(TS/16)),fx=Math.round(X(c.x+c.w/2)/u)*u,fy=Math.round(Y(c.y+1)/u)*u;ladLit(c.x+c.w/2,c.y+1.3,fx-(c.w*8+4)*u,fy-2*u,(c.w*16+8)*u,10*u,0,()=>crumGrit(fx,fy+u,u,c.w*16,c.seed),1)}
function crumBitsDraw(vis){if(!CRUMB.length)return;const u=Math.max(1,Math.round(TS/16)),S=CRUM.STONE;for(const b of CRUMB){if(!vis(b.x,b.y))continue;const x=Math.round(X(b.x)/u)*u,y=Math.round(Y(b.y)/u)*u,l=lightLv(b.x,b.y);if(l<.08&&!UNLIT)continue;
    ctx.fillStyle=S.K;ctx.fillRect(x-u,y-u,(b.s+2)*u,(b.s+1)*u);ctx.fillStyle=MU(l>.45||UNLIT?S.l:S.f);ctx.fillRect(x,y,b.s*u,(b.s-1)*u)}}
function crumQueue(vis){for(const c of CRUMS){if(c.gone||!vis(c.x+c.w/2,c.y,6))continue;
    if(c.kind==='wall')draw.dq.push([c.y+1.02,()=>crumFootDraw(c),c.x+c.w/2,c.y+1]);else draw.dq.push([depthRow(c.x+c.w/2,c.y+c.h-.1),()=>crumHeapDraw(c),c.x+c.w/2,c.y+c.h])}
  if(CRUMB.length)draw.dq.push([-1e8,()=>crumBitsDraw(vis),0,0])}
piece('crumble',{kind:'prop',label:'Crumbling stone (a bomb breaks it open; fire does nothing)',studio:['crumble'],drawnBy:'crumFace (walls), crumHeapDraw (src/world/crumble.js)'});
