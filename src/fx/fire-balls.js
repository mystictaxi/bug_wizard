// FIREBALLS: a creature's shots that are to be dodged by the dozen: balls of the same fire as every other flame in the game, each burning by itself with a tail behind it. Far cheaper than
// foeBlast (foe-flame.js), which is a puff of loose bits of flame. Any creature can throw them.
//   ballShot(o)  flies level at him. o: {x, y, z where it leaves, tiles; a the way it goes; V its speed; R its reach; D how far off it comes down to his height; dmg; e whose}
//   ballDrop(o)  comes down on a spot, whose shadow grows on the ground till it does. o: {x, y the spot; T s it takes; x0, y0, z0 where from; r how near it hurts;
//                big; dmg; e; ring: {n, gap, V, R, dmg}: it bursts into a ring of n shots with a gap that many wide}
//   Harmless while it is over his head; stopped by walls once it is down.
let foeBalls=[];const FBL={LOW:.5/* tiles off the ground it flies */,TOP:1.35/* lower than this it can touch him */,r:.52/* and this near his middle */,FPS:12,cv:new Map()};
function ballShot(o){const D=o.D||3,z=o.z??FBL.LOW;foeBalls.push({x:o.x,y:o.y,z,z0:z,D,vx:Math.cos(o.a)*o.V,vy:Math.sin(o.a)*o.V,V:o.V,R:o.R,d:0,k:0,id:Math.random()*9,dmg:o.dmg,e:o.e,over:o.y<0||isSolid(Math.floor(o.x),Math.floor(o.y))/* sent from above a wall: it comes out over it */})}
function ballDrop(o){foeBalls.push({...o,x:o.x0,y:o.y0,tx:o.x,ty:o.y,z:o.z0,vx:(o.x-o.x0)/o.T,vy:(o.y-o.y0)/o.T,k:0,drop:1,id:Math.random()*9})}
const ballHurts=(b,d)=>{if(P.hp>0&&state==='play')hurtPlayer(monDmg(b.e,d),{x:b.x-(b.vx||0)*.05,y:b.y-(b.vy||0)*.05-.05,beam:1})};
/* it has flown into a dome of cold (core-bombs.js): out, and nothing comes of it */const ballOut=b=>{const d=domes.length&&domeAt(b.x,b.y,b.z);if(!d)return 0;b.gone=1;domeSnuff(d,b.x,b.y,b.z,b.big?10:4);return 1};
function foeBallTick(dt){if(!foeBalls.length)return;for(const b of foeBalls){b.k+=dt;
    if(b.drop){const f=Math.min(1,b.k/b.T);b.x=b.x0+(b.tx-b.x0)*f;b.y=b.y0+(b.ty-b.y0)*f;b.z=b.z0*(1-f);if(ballOut(b))continue;if(f<1)continue;b.gone=1;sfx('thud');ballPuff(b,b.big?26:10);if(b.big)shake=Math.max(shake,.4);if(Math.hypot(P.x-b.x,P.y-b.y)<b.r)ballHurts(b,b.dmg);
      const q=b.ring;if(q){const a0=Math.atan2(P.y-b.y,P.x-b.x)+rnd(-q.off,q.off);sfx('whoosh');for(let i=0;i<q.n;i++)if(i>=q.gap)ballShot({x:b.x,y:b.y,a:a0+(i-(q.gap-1)/2)/q.n*6.283,V:q.V,R:q.R,dmg:q.dmg,e:b.e})}continue}
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.d+=b.V*dt;b.z=FBL.LOW+(b.z0-FBL.LOW)*Math.max(0,1-b.d/b.D);if(ballOut(b))continue;const wall=b.y<0||isSolid(Math.floor(b.x),Math.floor(b.y));if(!wall)b.over=0;if(b.d>b.R||b.x<0||b.x>=W||b.y>=H||wall&&!b.over&&(b.y<0||b.z<FBL.TOP)){b.gone=1;ballPuff(b,3);continue}
    if(b.z<FBL.TOP&&P.hp>0&&Math.hypot(P.x-b.x,P.y-b.y)<FBL.r){b.gone=1;ballPuff(b,7);ballHurts(b,b.dmg)}}
  foeBalls=foeBalls.filter(b=>!b.gone)}
function foeBallLights(add){foeBalls.forEach((b,k)=>{if(b.big||k%4===0)add(b.x,b.y,b.big?4:2.6,.6,'255,150,60',null,1)})}
/* drawn as the rest of the fire is (fjRender, flame-stream.js): heat laid into the same field, a round hot heart with a ragged tail streaming off behind it, for the same noise to eat at and the same four colours. st(x, y, h, r, v): so much heat there, r art px round */
function foeBallHeat(st){for(const b of foeBalls){const v=Math.hypot(b.vx,b.vy)||1,vz=b.drop?b.z0/b.T:b.d<b.D?(b.z0-FBL.LOW)/b.D*b.V:0,m=Math.hypot(v,vz)||1,g=b.big?2:1,ux=b.vx/m,uy=b.vy/m,uz=-vz/m;st(b.x,b.y,b.z,6.6*g,1.75);
    for(let k=1;k<=6;k++){const l=k*2.7*g/16,w=Math.sin(b.k*17+k*1.9+b.id)*k*.3*g/16;st(b.x-ux*l-uy*w,b.y-uy*l+ux*w,b.z-uz*l+k*.4/16,(6-k*.62)*g,.95*(1-k/7.5))}}}
/* licks of it, thrown off where one bursts */
function ballPuff(b,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=rnd(.4,b.big?3.4:1.8);FJ.W.push({x:b.x,y:b.y,h:Math.max(.1,b.z)+rnd(0,.3),vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7,vh:rnd(1.2,2.8),age:0,life:rnd(.22,.45),r0:rnd(2,b.big?5:3),hh:1.1})}}
/* where one will come down: a round shadow on the ground, filling out to just what it will hurt; rimmed in fire near the end */
function ballMark(b){const f=Math.min(1,b.k/b.T),r=Math.max(2,Math.round(b.r*16*(.3+.7*Math.floor(f*6+1)/6))),k='m'+r;let c=FBL.cv.get(k);const h=Math.round(r*.6);if(!c){c=document.createElement('canvas');c.width=r*2+1;c.height=h*2+1;const g=c.getContext('2d');g.fillStyle='#000000';for(let y=-h;y<=h;y++){const w=Math.floor(r*Math.sqrt(1-y*y/(h*h+.5)));g.fillRect(r-w,y+h,w*2+1,1)}FBL.cv.set(k,c)}
  const u=Math.max(1,Math.round(TS/16)),x=Math.round(X(b.tx)-r*u),y=Math.round(Y(b.ty)-h*u);flyShade(c,c.width,c.height,x,y,c.width*u,c.height*u,f>.5?.75:.5);if(f>.6)nesKeep(()=>{ctx.fillStyle=FIRE4H[Math.floor(b.k*FBL.FPS)&1];for(let i=0;i<20;i++){const a=i/20*6.283;ctx.fillRect(Math.round(X(b.tx)+Math.cos(a)*r*u),Math.round(Y(b.ty)+Math.sin(a)*h*u),u,u)}})}
function foeBallQueue(vis){for(const b of foeBalls)if(b.drop&&vis(b.tx,b.ty))draw.dq.push([depthRow(b.tx,b.ty)-.3,()=>ballMark(b),b.tx,b.ty,[b.r+.2,b.r*.6+.2,b.r*.6+.2]])}
