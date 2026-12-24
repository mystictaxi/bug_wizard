// A CREATURE'S FIRE: Worb's own flame (flame-stream.js draws it, flame-jets.js does its burning) in another mouth, as big as that creature needs.
// foeFlame(), called every frame it breathes, pours it out; it runs down from the mouth to the floor and on along it, stops at walls, lights oil, torches,
// webs and furniture as his does, and burns him where it is low enough to touch him.
//   o: {x,y,z where it leaves, tiles; a the way it goes; D how far off it comes down; R its reach; V its speed; wm its width (his is about 1); dmg; e whose}
let foeJets=[];
const FFL={LOW:.42/* tiles off the floor it runs */,TOP:2.1/* lower than this it burns him: the top of his hat */,N:270/* drawn bits a second */,JET:.035,r:.34};
function foeFlame(o,dt){const lk=o.e,T=o.R/o.V,sl=Math.max(0,o.z-FFL.LOW)/Math.max(.8,Math.min(o.D,o.R*.8)),fo={R:o.R,T,wm:o.wm,low:FFL.LOW};FJ.foeOn=.08;
  lk.fA=(lk.fA||0)+dt*FFL.N;while(lk.fA>=1){lk.fA--;const v=o.V*(1.04-.45*Math.random()**2),a=o.a+rnd(-.09,.09);FJ.P.push({foe:fo,x:o.x,y:o.y,z:o.z,vz:-sl*v,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,d:0,id:Math.random()*100,o:0,land:-1,rl:.12,em:0})}
  lk.fJ=(lk.fJ||0)+dt;while(lk.fJ>=FFL.JET){lk.fJ-=FFL.JET;const v=o.V*rnd(.94,1.04),a=o.a+rnd(-.08,.08);foeJets.push({x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:o.R/v,d:0,man:0,foe:{z:o.z,sl,R:o.R,wm:o.wm,dmg:o.dmg,e:lk}})}}
/* one bit of it past him: it widens as it goes, like the drawn one */
function foeJetHit(j){const f=j.foe;if(P.hp<=0||f.z-f.sl*j.d>FFL.TOP||Math.hypot(P.x-j.x,P.y-j.y)>FFL.r+.3*f.wm*Math.min(1,j.d/f.R))return;hurtPlayer(monDmg(f.e,f.dmg),{x:j.x-j.vx*.05,y:j.y-j.vy*.05,beam:1})}
function foeFlameLights(add){foeJets.forEach((j,k)=>{if(k%4===0)add(j.x,j.y-l1Lift(j.x,j.y),2.8,.6,'255,150,60',null,1)})}
