// ---------- daddy long legs gait ----------
const LEGA=[.35,.95,1.6,2.35],LEGR=2.1;
// a foot never lands inside a wall (it would vanish behind the wall face): pull it back along the leg to the last open spot
function legFoot(f,x,y){const op=(px,py)=>!isSolid(Math.floor(px),Math.floor(py));if(op(x,y))return[x,y];
  // slide it out of the wall to the wall's edge on the spider's side (keeps the leg's spread), else pull it back along the leg
  const ty=Math.floor(y),tx=Math.floor(x),ey=ty!==Math.floor(f.y)?(y<f.y?ty+1.02:ty-.02):null,ex=tx!==Math.floor(f.x)?(x<f.x?tx+1.02:tx-.02):null;
  const ca=[];if(ey!==null&&op(x,ey))ca.push([x,ey]);if(ex!==null&&op(ex,y))ca.push([ex,y]);if(ex!==null&&ey!==null&&op(ex,ey))ca.push([ex,ey]);
  if(ca.length){ca.sort((p,q)=>Math.hypot(p[0]-x,p[1]-y)-Math.hypot(q[0]-x,q[1]-y));return ca[0]}
  for(let k=9;k>=0;k--){const q=k/10,px=f.x+(x-f.x)*q,py=f.y+(y-f.y)*q;if(!isSolid(Math.floor(px),Math.floor(py)))return[px,py]}return[f.x,f.y]}
function initLegs(f){f.legs=[];for(let k=0;k<8;k++){const side=k<4?1:-1,a=LEGA[k%4]*side,[lx,ly]=legFoot(f,f.x+Math.cos(f.mv+a)*LEGR*.85,f.y+Math.sin(f.mv+a)*LEGR*.85);f.legs.push({a,x:lx,y:ly,sx:0,sy:0,tx:0,ty:0,st:0,grp:(k+(k<4?0:1))%2})}}
function updLegs(f,dt){if(!f.legs)initLegs(f);let stepping=f.legs.filter(l=>l.st>0).length;
  for(const l of f.legs){const[ix,iy]=legFoot(f,f.x+Math.cos(f.mv+l.a)*LEGR*.85+f.vx*.18,f.y+Math.sin(f.mv+l.a)*LEGR*.85+f.vy*.18);
    if(l.st>0){l.st=Math.max(0,l.st-dt/.13);const p=1-l.st;l.x=l.sx+(l.tx-l.sx)*p;l.y=l.sy+(l.ty-l.sy)*p;continue}
    const far=Math.hypot(l.x-ix,l.y-iy);if((far>.85||Math.hypot(l.x-f.x,l.y-f.y)>LEGR*1.15)&&stepping<4&&l.grp===f.gait){l.sx=l.x;l.sy=l.y;l.tx=ix;l.ty=iy;l.st=1;stepping++}}
  if(!f.legs.some(l=>l.st>0&&l.grp===f.gait))f.gait=1-f.gait}

