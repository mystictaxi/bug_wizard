// Giant millipede: the forest's millipede at twice the size, and it hunts. Same body (the millipede's segments, milliSprite with a giant
// pose), drawn twice as big (m.sc 2). It wanders on dry ground till it sees you, then comes straight at you: rears (wind-up), then lunges and
// bites (strike). Keeps out of water like every forest crawler but the striders. Placed once when the forest is built, so a death puts them
// back where they began (death-reset.js snapshots mites).
piece('giant_millipede',{kind:'bug',label:"Giant millipede",studio:['gmilli'],drawnBy:'drawMite'});
const GMIL={N:5/* in the forest */,SC:2,HP:40,FLAME:.25/* each flame hit's share: about two seconds in the flame */,SP:1.35/* walking */,HUNT:1.9/* after you */,SEE:8/* notices you this near, in sight */,LOSE:20/* gives up past this */,
  REACH:1.6/* rears when this near */,WIND:.45,STRIKE:.22,LUNGE:7.5,BITE:2,CD:1.2,START:24/* none this near where you come in */,GAP:16/* apart */};
/* turn a fresh millipede into a giant one */
function gmilliMake(m){m.giant=1;m.sc=GMIL.SC;m.r=.24;m.hp=m.max=GMIL.HP;m.sp=GMIL.SP;m.segN=7+Math.floor(Math.random()*2);m.sw=0;m.orbit=0;m.gst=null;m.gcd=0;m.calm=0;return m}
/* the forest: a few out on open dry ground, well apart and away from where you come in */
function gmilliPlace(){const G=gard;if(!G||!G.forest||G.crag||G.road)return;const[rx,ry,rw,rh]=G.rect,cand=[],dry=(x,y)=>{for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++){const k=i+j*W;if(solid[k]||wetTile(i,j)||(lvl&&lvl[k]))return false}return true};
  for(let y=ry+4;y<ry+rh-4;y++)for(let x=rx+4;x<rx+rw-4;x++)if(Math.hypot(x+.5-L1.start[0],y+.5-L1.start[1])>=GMIL.START&&dry(x,y))cand.push([x+.5,y+.5]);
  const put=[];for(let tr=0;tr<2000&&put.length<Math.round(GMIL.N*(G.fs||1))&&cand.length;tr++){const[x,y]=cand[Math.floor(Math.random()*cand.length)];if(put.some(p=>Math.hypot(p[0]-x,p[1]-y)<GMIL.GAP))continue;put.push([x,y]);
    const before=mites.length;spawnSmall('gmilli',x,y,null);for(let z=before;z<mites.length;z++){const m=mites[z];m.scout=true;m.wa=Math.random()*6.283}}}
/* its own moves: a giant hunting you rears and lunges; true while it's doing that (the usual crawl is skipped) */
function gmilliStep(m,dt){if(m.hp<=0){killMite(m);return true}m.gcd=Math.max(0,(m.gcd||0)-dt);const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy)||.01;
  if(m.scout&&d<GMIL.SEE&&sightClr(P.x,P.y,m.x,m.y))m.scout=false;/* seen you: on the hunt */
  if(!m.scout&&!m.gst&&d>GMIL.LOSE){m.scout=true;m.wa=Math.atan2(-dy,-dx)}/* lost you: back to wandering */
  m.sp=m.scout?GMIL.SP:GMIL.HUNT;
  if(!m.gst){if(m.scout||m.gcd>0||d>GMIL.REACH||P.hp<=0||!sightClr(P.x,P.y,m.x,m.y))return false;m.gst='wind';m.gk=0;m.ux=dx/d;m.uy=dy/d;sfx('skit')}
  m.gk+=dt;m.vx=m.vy=0;m.spd=0;
  if(m.gst==='wind'){/* rears up, head turning after you, legs still */const a=Math.atan2(dy,dx);let dh=a-m.h;while(dh>Math.PI)dh-=6.283;while(dh<-Math.PI)dh+=6.283;m.h+=dh*Math.min(1,dt*8);m.ux=Math.cos(m.h);m.uy=Math.sin(m.h);
    if(m.gk>=GMIL.WIND){m.gst='strike';m.gk=0;m.hit=0}return true}
  /* the lunge: a short dash along the line it reared on, the bite landing if you're still in front of it */
  const ox=m.x,oy=m.y;m.x+=m.ux*GMIL.LUNGE*dt;m.y+=m.uy*GMIL.LUNGE*dt;pushSolidM(m,m.r);if(gard&&gard.wet)pushWater(m,m.r);m.vx=(m.x-ox)/dt;m.vy=(m.y-oy)/dt;m.spd=Math.hypot(m.vx,m.vy);
  if(m.tr){m.tr.push([m.x,m.y]);if(m.tr.length>70)m.tr.shift()}
  const hx=m.x+m.ux*m.r,hy=m.y+m.uy*m.r;if(!m.hit&&Math.hypot(P.x-hx,P.y-hy)<.55){m.hit=1;hurtPlayer(GMIL.BITE);P.vx+=m.ux*3;P.vy+=m.uy*3;m.gk=GMIL.STRIKE/* the bite ends the lunge */}
  if(m.gk>=GMIL.STRIKE){m.gst=null;m.gcd=GMIL.CD}return true}
/* its look: drawn on the art grid (1 px = 1 art px) and scaled up whole, so it stays chunky at twice the size. Black body with a black
   outline, a pale ridge on each plate, stubby legs; a big head (chibi) with hooked jaws and two green eye pixels, kept apart.
   type 0 a body plate, 1 the tail, 2 the head; fr 0..3 idle, step, idle, other step; gp 1 walking, 2 rearing (jaws wide), 3 biting (jaws shut) */
const GMSPR=new Map();
function gmilliSprite(ai,fr,type,gp){const key=((ai*4+fr)*3+type)*4+gp;let c=GMSPR.get(key);if(c)return c;const S=25,h=S>>1;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  const a=ai/16*6.283,ca=Math.cos(a),sa=Math.sin(a),P2=(x,y)=>[h+.5+x*ca-y*sa,h+.5+x*sa+y*ca];
  const dot=(x,y,col)=>{const[px,py]=P2(x,y);g.fillStyle=col;g.fillRect(Math.floor(px),Math.floor(py),1,1)};
  const line=(pts,col,wd)=>{g.strokeStyle=col;g.lineWidth=wd||1;g.lineCap='square';g.beginPath();pts.forEach(([x,y],i)=>{const[px,py]=P2(x,y);i?g.lineTo(px,py):g.moveTo(px,py)});g.stroke()};
  const blob=(rx,ry,cx,col)=>{g.fillStyle=col;for(let y=-h;y<=h;y++)for(let x=-h;x<=h;x++){const lx=(x*ca+y*sa)-cx,ly=-x*sa+y*ca;if((lx*lx)/(rx*rx)+(ly*ly)/(ry*ry)<=1)g.fillRect(h+x,h+y,1,1)}};
  const K='#04050a',B='#121726',R='#283350';
  if(type!==2){/* legs: a pair each side, a stubby knee out and down; the steps swing them opposite ways */const sw=[0,-1.3,0,1.3][fr],n=type===1?1:2;for(let i=0;i<n;i++){const ox=(n===1?0:i?-1.2:1.2);for(const sd of[-1,1]){const s2=i?-sw:sw;line([[ox,sd*2.4],[ox+s2*.6,sd*4.2],[ox+s2,sd*5.4]],K,1.4)}}}
  if(type===0){blob(3.2,3.6,0,K);blob(2.4,2.8,0,B);line([[-.2,-2],[-.2,2]],R,1)/* the pale ridge across the plate */}
  if(type===1){blob(2.8,3,0,K);blob(2,2.2,0,B);line([[-2,-1],[-4.4,-2.2]],K,1.4);line([[-2,1],[-4.4,2.2]],K,1.4)/* two tail spines */}
  if(type===2){const op=gp===2?1:gp===3?0:.45,an=gp===2?-1.2:0;
    line([[1.5,-1.8],[3+an,-4.4],[4+an*1.6,-5.6]],K,1);line([[1.5,1.8],[3+an,4.4],[4+an*1.6,5.6]],K,1);/* feelers, swept back as it rears */
    line([[3,-1.4],[5,-1.6-op*2.2],[6.4,-.6-op*1.6]],K,1.6);line([[3,1.4],[5,1.6+op*2.2],[6.4,.6+op*1.6]],K,1.6);/* the hooked jaws */
    blob(3.8,4.2,.4,K);blob(3,3.4,.4,B);line([[-1.4,-2.6],[-1.4,2.6]],R,1);
    /* two eyes, never touching (one blob read badly) */const e1=P2(1.8,-2),e2=P2(1.8,2);let x1=Math.floor(e1[0]),y1=Math.floor(e1[1]),x2=Math.floor(e2[0]),y2=Math.floor(e2[1]);if(Math.abs(x1-x2)<2&&Math.abs(y1-y2)<2){if(Math.abs(ca)>Math.abs(sa)){y1-=1;y2+=1}else{x1-=1;x2+=1}}
    g.fillStyle=NESA?'#39ff14':'#8a9cc8';g.fillRect(x1,y1,1,1);g.fillRect(x2,y2,1,1)}
  const id=g.getImageData(0,0,S,S),d=id.data;for(let q=3;q<d.length;q+=4)d[q]=d[q]>110?255:0;g.putImageData(id,0,0);GMSPR.set(key,c);return c}
