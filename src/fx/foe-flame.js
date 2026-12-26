// A CREATURE'S FIRE: Worb's own flame (flame-stream.js draws it, flame-jets.js does its burning) in another mouth, as big as that creature needs.
// foeFlame(), called every frame it breathes, pours it out; it runs down from the mouth to the floor and on along it, stops at walls, lights oil, torches,
// webs and furniture as his does, and burns him where it is low enough to touch him.
//   o: {x,y,z where it leaves, tiles; a the way it goes; D how far off it comes down; R its reach; V its speed; wm its width (his is about 1); r0 how thick it already is as it leaves the mouth (his .7); dmg; e whose}
let foeJets=[];
const FFL={LOW:.42/* tiles off the floor it runs */,TOP:2.1/* lower than this it burns him: the top of his hat */,N:220/* drawn bits a second */,JET:.035,r:.34};
function foeFlame(o,dt){const lk=o.e,T=o.R/o.V,sl=Math.max(0,o.z-FFL.LOW)/Math.max(.8,Math.min(o.D,o.R*.8)),fo={R:o.R,T,wm:o.wm,low:FFL.LOW,r0:o.r0||.7},sp=.09+.03*Math.max(0,o.wm-2);FJ.foeOn=.08;
  lk.fA=(lk.fA||0)+dt*FFL.N;while(lk.fA>=1){lk.fA--;const v=o.V*(1.04-.45*Math.random()**2),a=o.a+rnd(-sp,sp);FJ.P.push({foe:fo,x:o.x,y:o.y,z:o.z,vz:-sl*v,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,d:0,id:Math.random()*100,o:0,land:-1,rl:.12,em:0})}
  lk.fJ=(lk.fJ||0)+dt;while(lk.fJ>=FFL.JET){lk.fJ-=FFL.JET;const v=o.V*rnd(.94,1.04),a=o.a+rnd(-sp,sp);foeJets.push({x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:o.R/v,d:0,man:0,foe:{z:o.z,sl,R:o.R,wm:o.wm,dmg:o.dmg,e:lk}})}}
/* one small blast of it: a ball of the same fire, all let go at once, flying by itself. o as for foeFlame, n: how many drawn bits */
function foeBlast(o){const T=o.R/o.V,sl=Math.max(0,o.z-FFL.LOW)/Math.max(.8,Math.min(o.D,o.R*.8)),fo={R:o.R,T,wm:o.wm,low:FFL.LOW,r0:o.r0||.7};FJ.foeOn=.08;const ca=Math.cos(o.a),sa=Math.sin(o.a);
  for(let i=0;i<(o.n||34);i++){const b=Math.random()**2*.9/* a short tail behind it */,s=rnd(-.22,.22)*(1-b*.7),v=o.V*rnd(.98,1.01);FJ.P.push({foe:fo,x:o.x-ca*b-sa*s,y:o.y-sa*b+ca*s,z:o.z,vz:-sl*v,vx:ca*v,vy:sa*v,age:0,d:0,id:Math.random()*100,o:0,land:-1,rl:.12,em:0})}
  foeJets.push({x:o.x,y:o.y,vx:ca*o.V,vy:sa*o.V,life:T,d:0,man:0,foe:{z:o.z,sl,R:o.R,wm:o.wm,dmg:o.dmg,e:o.e}})}
/* one bit of it past him: it widens as it goes, like the drawn one */
const foeJetZ=j=>j.foe.z-j.foe.sl*j.d;
function foeJetHit(j){const f=j.foe;if(P.hp<=0||Math.hypot(P.x-j.x,P.y-j.y)>FFL.r+.3*f.wm*Math.min(1,j.d/f.R))return;hurtPlayer(monDmg(f.e,f.dmg),{x:j.x-j.vx*.05,y:j.y-j.vy*.05,beam:1})}
function foeFlameLights(add){foeJets.forEach((j,k)=>{if(k%4===0)add(j.x,j.y-l1Lift(j.x,j.y),2.8,.6,'255,150,60',null,1)})}
/* breathed straight out of the picture at us: the same fire, one small drawing of it, that is scaled up with whatever breathes it. x, y: its mouth on the screen; u: how big one art px is; f: 0..1, how far it has swelled. No heat in it: it burns nobody */
const MAW={w:112,h:112,y:44,N:26,cv:null,H:null,k:''};
function mawFire(x,y,u,f){const M=MAW,W=M.w,h=M.h,c=M.cv||(M.cv=Object.assign(document.createElement('canvas'),{width:W,height:h})),H=M.H||(M.H=new Float32Array(W*h)),n=Math.floor(t*15)/* the beat its drawings change on */,tm=n/15,F=Math.round(Math.min(1,f)*12)/12,key=n+'|'+F;
  if(M.k!==key){M.k=key;H.fill(0);const st=(a,b,r,v)=>{const r2=r*r;for(let yy=Math.max(0,Math.floor(b-r));yy<=Math.min(h-1,Math.ceil(b+r));yy++)for(let xx=Math.max(0,Math.floor(a-r));xx<=Math.min(W-1,Math.ceil(a+r));xx++){const d=(xx+.5-a)**2+(yy+.5-b)**2;if(d<r2)H[yy*W+xx]+=v*(1-d/r2)}};
    st(W/2,M.y,4,2);for(let i=0;i<M.N;i++){const p=(tm*2.1+i/M.N)%1,a=i*2.4+Math.floor(tm*2.1+i/M.N)*1.7/* it starts as a stream and opens out all round, most of it downward, and more and more of it upward as it swells */,o=p*(.5+.5*F),up=Math.sin(a)<0;st(W/2+Math.cos(a)*40*o*(.15+.85*F),M.y+(Math.sin(a)*(up?34:30)*F+22)*o+(1-F)*34*p,3+(5+10*F)*o,1.7*(1-p*.6))}
    const g=c.getContext('2d'),I=g.createImageData(W,h),d=I.data;for(let i=0;i<H.length;i++){let v=H[i];if(v<=.01)continue;const a=i%W,b=(i/W|0)-tm*60;v*=.5+fjN(a*.21,b*.21)*.65+fjN(a*.48+9,b*.48)*.35;v=1-Math.exp(-v*1.08);let q=-1;for(let k=1;k<6;k++)if(v>=FJ_THR[k])q=k;if(q<0)continue;const cc=FJ_PAL[q];d[i*4]=cc[0];d[i*4+1]=cc[1];d[i*4+2]=cc[2];d[i*4+3]=255}g.putImageData(I,0,0)}
  ctx.drawImage(c,0,0,W,h,x-W/2*u,y-M.y*u,W*u,h*u)}
