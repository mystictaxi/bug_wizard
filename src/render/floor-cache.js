// the floor's still parts (tiles, stairs, contact shadows, chancel, sills, window pools), drawn once into a layer a margin bigger than the view and reused
// until the view leaves it or a tile under it changes (solid hashed each frame); stairs lit by LX/LY also rebuild when that light moves
const FLC={c:null,lx:0};
function floorStatic(i0,i1,j0,j1){const vis=(x,y,m=1)=>x>i0-m&&x<i1+m&&y>j0-m&&y<j1+m;FLC.lx=0;
  drawFloorTex(i0,i1,j0,j1);pmFloorDraw(i0,i1,j0,j1);drawBalcFloor(i0,i1,j0,j1,0);drawSWinPools(i0,i1,j0,j1);if(PO().floor){ctx.fillStyle='rgba(40,36,58,.45)';ctx.fillRect(X(i0),Y(j0),(i1-i0+1)*TS,(j1-j0+1)*TS)}
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W,v=solid[k];if(v===1||v===12)continue;const x=X(i),y=Y(j);
    if(v===9){ctx.fillStyle='#010103';ctx.fillRect(x,y,TS,TS);continue}
    if(L1M&&grandMask&&!v&&!lvl[k])l1Contact(x,y,k);
    if(isSolid(i,j-1)&&solid[i+(j-1)*W]===1){ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(x,y,TS,TS*.22)}
    const lv=(solid[k]&&!stair[k])||(daisLift&&daisLift[k])?0:lvl[k];if(lv){const e=Math.max(1,TS*.07);
      if(stair[k]&&sdir&&sdir[k]&&L1M){ctx.fillStyle='#0b0e22';ctx.fillRect(x,y,TS,TS)}
      else if(stair[k]&&sdir&&sdir[k]){const sw=TS/2,east=sdir[k]===1;for(let q=0;q<2;q++){const sx=x+q*sw;ctx.fillStyle=(q+j)%2?'#1e2142':'#222547';ctx.fillRect(sx,y,sw,TS);ctx.fillStyle='#0c0d1e';ctx.fillRect(east?sx+sw*.7:sx,y,sw*.3,TS);ctx.fillStyle='#30355c';ctx.fillRect(east?sx:sx+sw-Math.max(1,e*.5),y,Math.max(1,e*.5),TS)}ctx.fillStyle='rgba(0,0,8,.25)';ctx.fillRect(x,y+TS-Math.max(1,e*.5),TS,Math.max(1,e*.5))}
      else if(stair[k]){const sh=TS/2,up=lvl[k]===2;FLC.lx=1;const lit=Math.max(0,1-Math.hypot(LX-i-.5,LY-j-.5)/7),lw=Math.max(1,e*.6);for(let q=0;q<2;q++){const sy=y+q*sh,face=clamp((LY-(j+q*.5+.35))/1.2,-1,1);
        ctx.fillStyle=(q+i)%2?'#1e2142':'#222547';ctx.fillRect(x,sy,TS,sh*.7);ctx.fillStyle='rgba(0,0,8,.3)';ctx.fillRect(x+((i+q)%2?TS*.5:0),sy,Math.max(1,e*.4),sh*.7);
        // the riser faces south, toward the camera: it lights up only when the light is in front of it
        ctx.fillStyle='#2a3062';ctx.fillRect(x,sy+sh*.7,TS,sh*.3);ctx.fillStyle=`rgba(2,3,10,${(.88-.88*Math.max(0,face)*lit).toFixed(3)})`;ctx.fillRect(x,sy+sh*.7,TS,sh*.3);
        // the tread's front lip catches the light; the foot of the riser sits in shadow
        ctx.fillStyle=`rgba(140,155,220,${(.06+.34*lit).toFixed(3)})`;ctx.fillRect(x,sy+sh*.7-lw,TS,lw);ctx.fillStyle='rgba(0,0,6,.55)';ctx.fillRect(x,sy+sh-lw,TS,lw)}if(!up){ctx.fillStyle='rgba(0,0,10,.3)';ctx.fillRect(x,y+TS*.5,TS,TS*.5)}if(APM||abFront())apWear(x,y,i,j,k,1)}
      else if(lv===2){if(!NESA){ctx.fillStyle='rgba(130,150,255,.15)';ctx.fillRect(x,y,TS,TS)}/* nes: no flat tint over raised floor, it filled the joints */ctx.fillStyle='#4f7cff';if(lvl[k-W]<2&&!stair[k-W])ctx.fillRect(x,y,TS,e);if(lvl[k-1]<2&&!stair[k-1])ctx.fillRect(x,y,e,TS);if(lvl[k+1]<2&&!stair[k+1])ctx.fillRect(x+TS-e,y,e,TS);if((APM||abFront())&&grandMask&&grandMask[k])apWear(x,y,i,j,k,0)}
      else{ctx.fillStyle='#0e1128';ctx.fillRect(x,y,TS,TS);ctx.strokeStyle='#2a3270';ctx.lineWidth=1;ctx.beginPath();for(let q=1;q<3;q++){ctx.moveTo(x,y+q*TS/3+.5);ctx.lineTo(x+TS,y+q*TS/3+.5)}const o=(i%2)*TS*.5;ctx.moveTo(x+o+.5,y+TS/3);ctx.lineTo(x+o+.5,y+TS*2/3);ctx.stroke();if(lvl[k-W]===2){ctx.fillStyle='#7ab8ff';ctx.fillRect(x,y,TS,e*1.6)}else{ctx.fillStyle='rgba(0,0,10,.35)';ctx.fillRect(x,y,TS,TS)}const g=ctx.createLinearGradient(0,y+TS*.5,0,y+TS);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,8,.6)');ctx.fillStyle=g;ctx.fillRect(x,y+TS*.5,TS,TS*.5)}}}
  if(daisLift)drawChancel(i0,i1,j0,j1);drawFloorMarks(i0,i1,j0,j1,vis);if(INM)inFloor(i0,i1,j0,j1)}
/* the approach's front steps, worn and broken (design bible: the approach). Each tile's wear is fixed by its index: cracks, chipped nosings, a slab gone
   to a hole of loose stone, moss in the back of the treads and the joints, dead leaves. Heavier at the sides than up the trodden middle. Drawn into the floor
   layer, so it takes the floor's light like the rest of it */
function apWear(x,y,i,j,k,st){const u=Math.max(1,Math.round(TS/16)),r=q=>((((k+1)*2654435761)^(q*40503))>>>0)%1000/1000,R=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x+a*u),Math.round(y+b*u),Math.max(1,Math.round(w*u)),Math.max(1,Math.round(h*u)))},
    dm=Math.min(1,Math.abs(i+.5-apCX())/7),T=st?[0,8]:[0];
  for(const t0 of T){const q=t0?1:0,a=Math.floor(r(q+1)*12);
    /* moss creeping out of the back of the tread (the joint) */if(r(q+2)<.25+.35*dm){const n=2+Math.floor(r(q+3)*4);for(let m=0;m<n;m++){const ax=Math.floor(r(q*9+m+4)*15),bw=1+Math.floor(r(q*9+m+5)*3);R(ax,t0,bw,1,'#1f3a3c');if(r(q*9+m+6)<.5)R(ax+1,t0+1,Math.max(1,bw-1),1,'#2a4a48')}}
    /* a chipped nosing (off: the owner wants no dark marks) */if(0){R(a,t0+4,2+Math.floor(r(q+8)*3),2,'#0b0e22');R(a+1,t0+7,1,1,'#3e4460')}
    /* a slab broken out (off) */if(0){const hx=Math.floor(r(q+10)*9),hw=4+Math.floor(r(q+11)*4),hh=st?4:5+Math.floor(r(q+12)*4);R(hx,t0+(st?1:3),hw,hh,'#090b1a');R(hx,t0+(st?1:3),hw,1,'#161a2b');for(let m=0;m<3;m++)R(hx+Math.floor(r(q+13+m)*hw),t0+(st?2:4)+Math.floor(r(q+16+m)*(hh-1)),1+Math.floor(r(q+19+m)*2),1,m%2?'#1d2254':'#2c3374')}}
  /* a crack wandering across the stone */if(r(30)<.35+.25*dm){let cx=Math.floor(r(31)*16),cy=st?Math.floor(r(32)*2)*8+1:Math.floor(r(32)*12);const n=6+Math.floor(r(33)*8),dx=r(34)<.5?1:-1;for(let m=0;m<n;m++){R(cx,cy,1,1,'#090b1a');if(r(35+m)<.45)cy++;else cx+=dx;if(cx<0||cx>15||cy>15)break}}
  /* dead leaves blown up the steps */for(let m=0;m<2+Math.floor(r(50)*3);m++)if(r(51+m)<.6)R(Math.floor(r(55+m)*15),Math.floor(r(60+m)*15),r(65+m)<.5?2:1,1,r(70+m)<.5?'#3a3442':'#2e2a34')}
/* the balustrades of the front steps, broken: each tile's piece of rail is queued at its own row (depth rule), the heavy stone rail of the hall's stairs (drawRail,
   one look for both); where the next tile is a heap of fallen stone the rail stops at a snapped baluster; a newel where the line turns and at the foot */
function apRailQueue(vis){const rub=(x,y)=>furn[x+y*W]===FT.RUBBLE;for(const L of apRails())for(let q=0;q<L.length;q++){const[x,y]=L[q];if(rub(x,y)||!vis(x+.5,y+.5,3))continue;
  const p=L[q-1],n=L[q+1],c=[x+.5,y+.5,0],mid=(a)=>[(a[0]+x)/2+.5,(a[1]+y)/2+.5,0],pb=p&&rub(p[0],p[1]),nb=n&&rub(n[0],n[1]),pts=[];
  if(!p)pts.push([x+.5,y,0]);else if(!pb)pts.push(mid(p));pts.push(c);if(!n)pts.push([x+.5,y+.8,0]);else if(!nb)pts.push(mid(n));
  const turn=p&&n&&(p[0]!==n[0])&&(p[1]!==n[1]),end=n?null:pts[pts.length-1];
  const J=[!!p&&!pb,!!n&&!nb];draw.dq.push([y,()=>{if(pts.length>1)drawRail(pts,false,J);if(pb||nb)apStub(x+.5,y+.5);if(turn)drawRail([c],true);if(end)drawRail([end],true)},x+.5,y+.5])}}
/* a snapped baluster where a rail broke off: its plinth, the stump with a jagged top, in the rail's stone and lit the same way */
function apStub(x,y){const u=Math.max(1,Math.round(TS/16)),px=X(x),py=Y(y),bw=Math.round(TS*.3),hs=((Math.floor(x)*73856093)^(Math.floor(y)*19349663))>>>0,h1=Math.round(TS*(.3+(hs%5)*.07)),x0=Math.round(px-bw/2),L=propTone(x,y,.3,false),
    f=()=>{ctx.fillStyle='#10143a';ctx.fillRect(x0-u,Math.round(py-TS*.2),bw+2*u,Math.round(TS*.2));ctx.fillStyle='#1b2050';ctx.fillRect(x0,py-h1,bw,h1);ctx.fillStyle='#262d68';ctx.fillRect(x0,py-h1,u,h1);ctx.fillStyle='#0b0e26';ctx.fillRect(x0+bw-u,py-h1,u,h1);
      const hb=Math.round(bw/2);ctx.fillStyle='#1b2050';ctx.fillRect(x0+(hs&1?0:hb),py-h1-2*u,bw-hb,2*u);ctx.fillStyle='#2e3570';ctx.fillRect(x0+(hs&1?hb:0),py-h1,hb,u);toneOver(L,c=>{ctx.fillStyle=c;ctx.fillRect(x0-u,py-h1-2*u,bw+2*u,h1+2*u)})};
  f();rimLight(x,y,.4,x0-u,py-h1-3*u,bw+2*u,h1+3*u,f,{seen:true})}
function floorHash(a0,a1,b0,b1){let h=0;for(let j=Math.max(0,b0-1);j<=Math.min(H-1,b1+1);j++)for(let i=Math.max(0,a0-1),k=i+j*W;i<=Math.min(W-1,a1+1);i++,k++)h=(Math.imul(h,31)+solid[k]+(stair[k]?64:0))|0;return h}
/* kept in world-fixed chunks of FLC_CH tiles (FLC.c holds them; FLC.c=null drops them all): those the view needs are drawn at once, and the ring just past it one a frame
   ahead of time, so walking never redraws the whole layer in one frame (it was a 30-70 ms hitch every few tiles). Each chunk draws FLC_PAD tiles past its own edges
   (clipped to it), so whatever a tile spills over its border is there as before */
const FLC_CH=8,FLC_PAD=2;
function floorChunk(ci,cj,need){const F=FLC,M=F.c,key=ci+','+cj;let C=M.get(key);const a0=ci*FLC_CH,b0=cj*FLC_CH,a1=Math.min(W-1,a0+FLC_CH-1),b1=Math.min(H-1,b0+FLC_CH-1),po=!!PO().floor;
  if(C){const lq=C.lx?Math.round(LX*8)+','+Math.round(LY*8):'';if(C.ts===TS&&C.dpr===dpr&&C.ft===FLOORT&&C.sol===solid&&C.po===po&&C.lq===lq&&(!need||floorHash(a0,a1,b0,b1)===C.h))return C}
  if(!need&&F.built>=1)return null;F.built=(F.built||0)+1;
  const cw=Math.round((a1-a0+1)*TS*dpr),ch=Math.round((b1-b0+1)*TS*dpr);if(!C){C={c:document.createElement('canvas')};M.set(key,C)}if(C.c.width!==cw||C.c.height!==ch){C.c.width=cw;C.c.height=ch}
  const g=C.c.getContext('2d'),sc=ctx,sx=camX,sy=camY;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=false;ctx=g;camX=a0+VW/2/TS;camY=b0+VH/2/TS;
  try{floorStatic(Math.max(0,a0-FLC_PAD),Math.min(W-1,a1+FLC_PAD),Math.max(0,b0-FLC_PAD),Math.min(H-1,b1+FLC_PAD))}finally{ctx=sc;camX=sx;camY=sy}
  Object.assign(C,{a0,b0,ts:TS,dpr,ft:FLOORT,sol:solid,po,h:floorHash(a0,a1,b0,b1),lx:F.lx,lq:F.lx?Math.round(LX*8)+','+Math.round(LY*8):''});return C}
function floorCached(i0,i1,j0,j1){const F=FLC;if(!(F.c instanceof Map))F.c=new Map();F.built=0;
  const c0=Math.max(0,Math.floor(i0/FLC_CH)),c1=Math.floor(Math.min(W-1,i1)/FLC_CH),r0=Math.max(0,Math.floor(j0/FLC_CH)),r1=Math.floor(Math.min(H-1,j1)/FLC_CH);F.built=-1e9/* the view's own: all now */;
  ctx.save();ctx.imageSmoothingEnabled=false;for(let cj=r0;cj<=r1;cj++)for(let ci=c0;ci<=c1;ci++){const C=floorChunk(ci,cj,true);ctx.drawImage(C.c,Math.round(X(C.a0)*dpr)/dpr,Math.round(Y(C.b0)*dpr)/dpr,C.c.width/dpr,C.c.height/dpr)}ctx.restore();
  F.built=0;/* then one of the ring round it, ready before it comes into view */
  for(let cj=r0-1;cj<=r1+1&&!F.built;cj++)for(let ci=c0-1;ci<=c1+1&&!F.built;ci++){if(ci<0||cj<0||ci*FLC_CH>=W||cj*FLC_CH>=H||(ci>=c0&&ci<=c1&&cj>=r0&&cj<=r1))continue;floorChunk(ci,cj,false)}
  if(F.c.size>(c1-c0+3)*(r1-r0+3)*2)for(const[k,C]of F.c){const[ci,cj]=k.split(',').map(Number);if(ci<c0-2||ci>c1+2||cj<r0-2||cj>r1+2)F.c.delete(k)}/* far ones let go */}
