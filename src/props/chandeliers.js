// ---------- chandeliers in the manor's other big rooms (the great hall's are authored with the boss fight) ----------
// One hangs over the middle of each room, its rope run level to the nearest column or side wall, knotted low enough to burn.
// Hold the flame on the knot and it drops on whatever is under it, splashing burning oil. Only a few of its candles still burn.
let chands=[],chandHinted=false;const CHAND_ROOMS=['hub','nave','guard','kitchen','servants'];
function chandLit(){const lit=[];for(let q=0;q<14;q++)lit.push(Math.random()<.35);for(let q=0;lit.filter(Boolean).length<3;q+=5)lit[q%14]=true;return lit}
function chandInit(){if(NESA)return[];/* nes: no chandeliers for now (owner, Dec 8) */const out=[],post=(x,y)=>{const k=x+y*W,v=solid[k];return v===1||v===12||v===7||!!(colAt&&colAt[k]>=0)};
  for(const id of CHAND_ROOMS){const r=L1R.find(q=>q.id===id);if(!r)continue;const[rx,ry,rw,rh]=r.rects[0],cx=rx+rw/2,cy=ry+rh/2,ix=Math.floor(cx);let best=null,bs=1e9;
    for(let iy=Math.floor(cy)-4;iy<=Math.floor(cy)+4;iy++){if(iy<ry+2||iy>ry+rh-3)continue;
      // the ring needs open air: no wall or column under it or just around it
      let clear=true;for(let b=-1;b<=1;b++)for(let a=-2;a<=2;a++)if(post(ix+a,iy+b)||lvl[ix+a+(iy+b)*W])clear=false;if(!clear)continue;
      for(const dir of[-1,1]){let x=ix,ok=true;while(true){x+=dir;if(!r.has(x,iy)&&!post(x,iy)){ok=false;break}if(post(x,iy))break}if(!ok)continue;
        const fx=x-dir;if(solid[fx+iy*W]||lvl[fx+iy*W])continue;// the player has to be able to stand at the knot
        const ci=colAt?colAt[x+iy*W]:-1;let best0hz=0;let bx=dir<0?x+1.15:x-.15;
        // on a column the knot sits right against the drawn shaft, not the edge of its footprint
        if(ci>=0){const S=L1C[ci],ss=S.s,st=S.st,round=st==='fluted'||st==='clustered'||st==='cobble',f=S.half==='w'||S.half==='e'?HALF_D:ss>1?ss*(st==='timber'?.8:st==='pilaster'?.6:round?.88:.9):round?Math.min(.62,SUPW[st]):SUPW[st]||.7;bx=S.x+ss/2-dir*(f/2+.04);best0hz=S.h-.4}
        const L=Math.abs(cx-bx);if(L<2||L>11)continue;const sc=Math.abs(iy+.5-cy)+L*.15;if(sc<bs){bs=sc;best={x:cx,y:iy+.5,bx,by:iy+.5};if(best0hz)best.hz=Math.max(4.9,best0hz)}}}
    if(!best)continue;const lit=chandLit();
    out.push({...best,anchor:-1,state:'up',heat:0,t:0,z:3.4,vz:0,sw:Math.random()*6,lit,litF:lit.filter(Boolean).length/14})}
  return out}
// a falling chandelier kills anything under it in one go, except centipedes
function chandKill(near){for(const m of mites)if(!m.dead&&near(m.x,m.y))killMite(m);for(const b of beetles)if(!b.dead&&near(b.x,b.y))hurtBeetle(b,1e4);for(const f of foes)if(!f.dead&&near(f.x,f.y))hurtFoe(f,1e4)}
function chandCrash(ch){ch.state='down';ch.downT=t;sfx('boom');shake=Math.max(shake,.6);hitstop=.1;for(let q=0;q<26;q++){const a=Math.random()*6.283,sp=rnd(2,7);debris.push({x:ch.x,y:ch.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,z:.3,vz:rnd(3,9),life:rnd(.8,1.5),s:rnd(.07,.16),c:Math.random()<.5?'#5a5048':'#ffcf6a',spin:rnd(0,6)})}
  if(Math.hypot(P.x-ch.x,P.y-ch.y)<1.5&&state==='play'){P.hp=0;P.armor=0;sfx('hurt');burst(P.x,P.y,18,'#ff5a4a',5);gameOver();return}
  const near=(x,y)=>Math.hypot(x-ch.x,y-ch.y)<2;chandKill(near);
  for(const c of cents){if(c.dead)continue;const sg=c.segs.find(q=>!q.hidden&&near(q.x,q.y));if(sg)hurtCent(c,40,sg)}
  for(const ne of nests)if(ne.state!=='dead'&&near(ne.fx,ne.fy))hurtNest(ne,30);
  for(const f of folk)if(near(f.x,f.y))hurtFolk(f,3);
  // it smashes what it lands on and the oil from its cups catches
  const tx=Math.floor(ch.x),ty=Math.floor(ch.y);for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=tx+a,y=ty+b,k=x+y*W,d=Math.hypot(x+.5-ch.x,y+.5-ch.y);if(d>1.4)continue;
    if((solid[k]===2||solid[k]===3)&&furn&&furn[k]!==FT.ALTAR)smash(x,y);if(!solid[k]&&!lvl[k]&&Math.random()<.8){fire[k]=Math.max(fire[k],1.2);fireKind[k]=0}}}

