// ---------- beetle ----------
function lineClear(b,dx,dy,tx,ty){let x=b.tx+dx,y=b.ty+dy;while(!(x===tx&&y===ty)){if(isSolid(x,y)||onCent(x,y))return false;x+=dx;y+=dy}return true}
function plan(b){const T=target(),ptx=tileX(T.x),pty=tileY(T.y),dx=ptx-b.tx,dy=pty-b.ty;
  if(dx===0&&Math.abs(dy)>=2&&Math.abs(dy)<chargeN(b)&&lineClear(b,0,Math.sign(dy),ptx,pty))return{aim:true,dx:0,dy:Math.sign(dy)};
  if(dy===0&&Math.abs(dx)>=2&&Math.abs(dx)<chargeN(b)&&lineClear(b,Math.sign(dx),0,ptx,pty))return{aim:true,dx:Math.sign(dx),dy:0};
  const f=bait?fieldB:fieldP,close=Math.abs(dx)+Math.abs(dy)<2;let best=null,bs=1e9;
  for(const[a,c]of DIRS){const x=b.tx+a,y=b.ty+c;if(isSolid(x,y)||onCent(x,y))continue;const sc=close?-(Math.abs(ptx-x)+Math.abs(pty-y)):f[x+y*W]-((x===ptx||y===pty)?.6:0);if(sc<bs){bs=sc;best={tx:x,ty:y}}}
  return{aim:false,tx:best?best.tx:b.tx,ty:best?best.ty:b.ty}}
const CHARGE_TILES=8,AIM_T=1.2,REST_T=1.4;
/* the nest's rhino beetle (mini boss) hunts on its own clock, not the drum: a step every MINI_STEP s, a short wind-up, longer and faster charges, quick to go again */
const MINI_STEP=.17,MINI_AIM=.8,MINI_REST=1.1,MINI_CHARGE=11,MINI_V=23,chargeN=b=>b&&b.mini?MINI_CHARGE:CHARGE_TILES;
function chargeBand(b,dx,dy,a){const L=lane(b,dx,dy);if(!L.length)return;const[i0,j0]=L[0],[i1,j1]=L[L.length-1],x0=Math.min(i0,i1),y0=Math.min(j0,j1),w=Math.abs(i1-i0)+1,h=Math.abs(j1-j0)+1,m=TS*.14,n=L.length,u=Math.max(1,Math.round(TS/16));
  // ordered dither: solid along the run, thinning out across the last tile it will reach and toward the long edges
  const rx=X(x0)+m,ry=Y(y0)+m,rw=w*TS-2*m,rh=h*TS-2*m,hz=Math.abs(dx)>=Math.abs(dy),ln=hz?rw:rh,wd=hz?rh:rw,f0=(n-1)/n,ew=wd*.32;ctx.fillStyle=`rgba(255,90,74,${Math.min(1,a*1.25).toFixed(3)})`;
  const gx0=Math.floor(rx/u),gy0=Math.floor(ry/u),gx1=Math.ceil((rx+rw)/u),gy1=Math.ceil((ry+rh)/u);
  for(let gy=gy0;gy<gy1;gy++)for(let gx=gx0;gx<gx1;gx++){const px=gx*u+u/2-rx,py=gy*u+u/2-ry;let al=hz?px:py,ac=hz?py:px;if((hz?dx:dy)<0)al=ln-al;const tt=al/ln,fa=tt<f0?1:Math.max(0,1-(tt-f0)*n),fe=Math.min(1,Math.min(ac,wd-ac)/ew),d=fa*fe;if(d<=0)continue;if(BAY[(((gx%4)+4)%4)+(((gy%4)+4)%4)*4]+.5>=d*16)continue;ctx.fillRect(gx*u,gy*u,u,u)}}
function lane(b,dx,dy){const L=[];let x=b.tx+dx,y=b.ty+dy;while(!isSolid(x,y)&&(!LDG||ldgOk(x-dx+(y-dy)*W,x+y*W)>0)&&!(gard&&gard.wet&&gard.wet[x+y*W])/* nor into water *//* a charge stops at the foot of a ledge (src/world/ledges.js) */&&L.length<chargeN(b)){L.push([x,y]);x+=dx;y+=dy}return L}

