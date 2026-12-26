// FIREBALLS: a creature's shots that are to be dodged by the dozen, each one plain to see: a round ball of fire in a black outline, a tail of flame behind it.
// Far cheaper than foeBlast (foe-flame.js), which is one puff of real flame. Any creature can throw them.
//   ballShot(o)  flies level at him. o: {x, y, z where it leaves, tiles; a the way it goes; V its speed; R its reach; D how far off it comes down to his height; dmg; e whose}
//   ballDrop(o)  comes down on a spot, whose shadow grows on the ground till it does. o: {x, y the spot; T s it takes; x0, y0, z0 where from (straight down if not said); r how near it hurts;
//                big; dmg; e; ring: {n, gap, V, R, dmg}: it bursts into a ring of n shots with a gap that many wide}
//   Harmless while it is over his head; stopped by walls once it is down.
let foeBalls=[];const FBL={LOW:.5/* tiles off the ground it flies */,TOP:1.35/* lower than this it can touch him */,r:.52/* and this near his middle */,FPS:12,cv:new Map()};
function ballShot(o){const D=o.D||3,z=o.z??FBL.LOW;foeBalls.push({x:o.x,y:o.y,z,z0:z,D,vx:Math.cos(o.a)*o.V,vy:Math.sin(o.a)*o.V,V:o.V,R:o.R,d:0,k:0,dmg:o.dmg,e:o.e})}
function ballDrop(o){foeBalls.push({...o,x:o.x0??o.x,y:o.y0??o.y,x0:o.x0??o.x,y0:o.y0??o.y,tx:o.x,ty:o.y,z0:o.z0??12,z:o.z0??12,k:0,drop:1})}
const ballHurts=(b,d)=>{if(P.hp>0&&state==='play')hurtPlayer(monDmg(b.e,d),{x:b.x-(b.vx||0)*.05,y:b.y-(b.vy||0)*.05-.05,beam:1})};
function foeBallTick(dt){if(!foeBalls.length)return;for(const b of foeBalls){b.k+=dt;
    if(b.drop){const f=Math.min(1,b.k/b.T);b.x=b.x0+(b.tx-b.x0)*f;b.y=b.y0+(b.ty-b.y0)*f;b.z=b.z0*(1-f);if(f<1)continue;b.gone=1;sfx('thud');burst(b.x,b.y,b.big?22:10,FIRE4H[1],b.big?6:4);burst(b.x,b.y,b.big?10:5,FIRE4H[2],3);if(b.big)shake=Math.max(shake,.4);if(Math.hypot(P.x-b.x,P.y-b.y)<b.r)ballHurts(b,b.dmg);
      const q=b.ring;if(q){const a0=Math.atan2(P.y-b.y,P.x-b.x)+rnd(-q.off,q.off);sfx('whoosh');for(let i=0;i<q.n;i++)if(i>=q.gap)ballShot({x:b.x,y:b.y,a:a0+(i-(q.gap-1)/2)/q.n*6.283,V:q.V,R:q.R,dmg:q.dmg,e:b.e})}continue}
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.d+=b.V*dt;b.z=FBL.LOW+(b.z0-FBL.LOW)*Math.max(0,1-b.d/b.D);if(b.d>b.R||b.x<0||b.y<0||b.x>=W||b.y>=H||b.z<FBL.TOP&&isSolid(Math.floor(b.x),Math.floor(b.y))){b.gone=1;burst(b.x,b.y,3,FIRE4H[1],2);continue}
    if(b.z<FBL.TOP&&P.hp>0&&Math.hypot(P.x-b.x,P.y-b.y)<FBL.r){b.gone=1;burst(b.x,b.y,8,FIRE4H[2],3);ballHurts(b,b.dmg)}}
  foeBalls=foeBalls.filter(b=>!b.gone)}
function foeBallLights(add){foeBalls.forEach((b,k)=>{if(b.big||k%4===0)add(b.x,b.y,b.big?4:2.6,.6,'255,150,60',null,1)})}
/* its picture: a ball r art px, its tail going off the way d (0-7) points on the screen, frame f */
function ballArt(r,d,f){const k=r+','+d+','+f;let c=FBL.cv.get(k);if(c)return c;const n=r*3+4,m=n*2+1,a=d*Math.PI/4,dx=Math.cos(a),dy=Math.sin(a),V=new Int8Array(m*m).fill(-1),at=(x,y)=>x<0||y<0||x>=m||y>=m?-1:V[y*m+x];
  for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){const u=x*dx+y*dy,w=-x*dy+y*dx,l=Math.hypot(x,y);let v=-1;if(l<=r+.3)v=l<r*.42?3:l<r*.74?2:1;else if(u>0&&u<r*2.5){const q=r*(1-u/(r*2.5))+Math.sin(u*1.3+f*2.1)*r*.24;if(Math.abs(w)<q)v=Math.abs(w)<q*.45&&u<r*1.7?1:0}V[(y+n)*m+x+n]=v}
  c=document.createElement('canvas');c.width=c.height=m;const g=c.getContext('2d');for(let y=0;y<m;y++)for(let x=0;x<m;x++){const v=at(x,y);if(v<0&&at(x-1,y)<0&&at(x+1,y)<0&&at(x,y-1)<0&&at(x,y+1)<0)continue;g.fillStyle=v<0?'#000000':FIRE4H[v];g.fillRect(x,y,1,1)}FBL.cv.set(k,c);return c}
function ballDraw(b){if(!ballDraw.k){ballDraw.k=1;try{nesKeep(()=>ballDraw(b))}finally{ballDraw.k=0}return}const u=Math.max(1,Math.round(TS/16)),y0=Math.round(b.z*16),ya=pmYaw(),vx=b.drop?(b.tx-b.x0)/b.T:b.vx,vy=b.drop?(b.ty-b.y0)/b.T:b.vy,vz=b.drop?b.z0/b.T:b.d<b.D?(b.z0-FBL.LOW)/b.D*b.V:0,sx=vx*Math.cos(ya)+vy*Math.sin(ya),sy=vy*Math.cos(ya)-vx*Math.sin(ya)+vz,d=(Math.round(Math.atan2(-sy,-sx)/(Math.PI/4))+8)%8,c=ballArt(b.big?10:5,d,Math.floor(b.k*FBL.FPS)&3);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,(Math.round(X(b.x)/u)-(c.width>>1))*u,(Math.round(Y(b.y)/u)-y0-(c.height>>1))*u,c.width*u,c.height*u);ctx.restore()}
/* where one will come down: a round shadow on the ground, filling out to just what it will hurt; rimmed in fire near the end */
function ballMark(b){const f=Math.min(1,b.k/b.T),r=Math.max(2,Math.round(b.r*16*(.3+.7*Math.floor(f*6+1)/6))),k='m'+r;let c=FBL.cv.get(k);const h=Math.round(r*.6);if(!c){c=document.createElement('canvas');c.width=r*2+1;c.height=h*2+1;const g=c.getContext('2d');g.fillStyle='#000000';for(let y=-h;y<=h;y++){const w=Math.floor(r*Math.sqrt(1-y*y/(h*h+.5)));g.fillRect(r-w,y+h,w*2+1,1)}FBL.cv.set(k,c)}
  const u=Math.max(1,Math.round(TS/16)),x=Math.round(X(b.tx)-r*u),y=Math.round(Y(b.ty)-h*u);flyShade(c,c.width,c.height,x,y,c.width*u,c.height*u,f>.5);if(f>.6)nesKeep(()=>{ctx.fillStyle=FIRE4H[Math.floor(b.k*FBL.FPS)&1];for(let i=0;i<20;i++){const a=i/20*6.283;ctx.fillRect(Math.round(X(b.tx)+Math.cos(a)*r*u),Math.round(Y(b.ty)+Math.sin(a)*h*u),u,u)}})}
function foeBallQueue(vis){for(const b of foeBalls){if(b.drop&&vis(b.tx,b.ty))draw.dq.push([depthRow(b.tx,b.ty)-.3,()=>ballMark(b),b.tx,b.ty,[b.r+.2,b.r*.6+.2,b.r*.6+.2]]);if(b.z<14&&(vis(b.x,b.y)||vis(b.x,b.y-b.z)))draw.dq.push([depthRow(b.x,b.y)+.1,()=>ballDraw(b),b.x,b.y,b.big?[2.2,b.z+2.2,2.2]:[1.3,b.z+1.3,1.3]])}}
