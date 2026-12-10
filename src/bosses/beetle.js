// ---------- beetle ----------
/* one bug to a tile: a beetle never walks, aims or charges into a tile another beetle holds (its tile, or where it is mid-charge; big ones a 2-tile footprint) (owner, Dec 9) */
/* a beetle twice size (big>=2) holds its neighbouring tiles too, so two never overlap on screen */
const bSpan=b=>b&&b.big>=2?2:1;
function beetleAt(x,y,me){for(const o of beetles){if(o===me||o.dead)continue;const ox=o.state==='charge'?Math.floor(o.x):o.tx,oy=o.state==='charge'?Math.floor(o.y):o.ty,r=(bSpan(me)+bSpan(o))/2;if(Math.abs(x-ox)<r&&Math.abs(y-oy)<r)return o}return null}
function lineClear(b,dx,dy,tx,ty){let x=b.tx+dx,y=b.ty+dy;while(!(x===tx&&y===ty)){if(isSolid(x,y)||onCent(x,y)||beetleAt(x,y,b))return false;x+=dx;y+=dy}return true}
function plan(b){const T=target(),ptx=tileX(T.x),pty=tileY(T.y),dx=ptx-b.tx,dy=pty-b.ty;
  if(dx===0&&Math.abs(dy)>=2&&Math.abs(dy)<chargeN(b)&&lineClear(b,0,Math.sign(dy),ptx,pty))return{aim:true,dx:0,dy:Math.sign(dy)};
  if(dy===0&&Math.abs(dx)>=2&&Math.abs(dx)<chargeN(b)&&lineClear(b,Math.sign(dx),0,ptx,pty))return{aim:true,dx:Math.sign(dx),dy:0};
  const f=bait?fieldB:fieldP,close=Math.abs(dx)+Math.abs(dy)<2;let best=null,bs=1e9;
  for(const[a,c]of DIRS){const x=b.tx+a,y=b.ty+c;if(isSolid(x,y)||onCent(x,y)||beetleAt(x,y,b))continue;const sc=close?-(Math.abs(ptx-x)+Math.abs(pty-y)):f[x+y*W]-((x===ptx||y===pty)?.6:0);if(sc<bs){bs=sc;best={tx:x,ty:y}}}
  return{aim:false,tx:best?best.tx:b.tx,ty:best?best.ty:b.ty}}
const CHARGE_TILES=8,AIM_T=1.2,REST_T=1.4;
/* the nest's rhino beetle (mini boss) hunts on its own clock, not the drum: a step every MINI_STEP s, a short wind-up, longer and faster charges, quick to go again */
const MINI_STEP=.17,MINI_AIM=.8,MINI_REST=1.1,MINI_CHARGE=11,MINI_V=23,chargeN=b=>b&&b.mini?MINI_CHARGE:CHARGE_TILES;
function chargeBand(b,dx,dy,a){const L=lane(b,dx,dy);if(!L.length)return;const[i1,j1]=L[L.length-1],u=Math.max(1,Math.round(TS/16));
  /* the charge's line: dashes on the ground from its horn to the last tile it will reach, like the big strider's lane (owner, Dec 9): 2x2 art-pixel blocks every 4, the last few single pixels where it stops */
  /* it ends at the player when they stand on it (owner, Dec 9), else where the charge stops */
  const T=target(),al=dx?(T.x-(b.tx+.5))*dx:(T.y-(b.ty+.5))*dy,mx=L.length,d=al>0?Math.min(al,mx):mx,ex=X(b.tx+.5+dx*d),ey=Y(b.ty+.5+dy*d),sx=X(b.x),sy=Y(b.y),len=Math.hypot(ex-sx,ey-sy)/u,ux=(ex-sx)/u/(len||1),uy=(ey-sy)/u/(len||1),st=(b.big||1)*TS*.55/u;ctx.fillStyle="#e0407a";
  for(let i=st;i<len;i+=4){const x=Math.round((sx+ux*i*u)/u)*u,y=Math.round((sy+uy*i*u)/u)*u,w=i<len-8?2*u:u;ctx.fillRect(x,y,w,w)}}
function lane(b,dx,dy){const L=[];let x=b.tx+dx,y=b.ty+dy;while(!isSolid(x,y)&&(!LDG||ldgOk(x-dx+(y-dy)*W,x+y*W)>0)&&!(gard&&gard.wet&&gard.wet[x+y*W])/* nor into water */&&!beetleAt(x,y,b)/* nor into another beetle *//* a charge stops at the foot of a ledge (src/world/ledges.js) */&&L.length<chargeN(b)){L.push([x,y]);x+=dx;y+=dy}return L}

