// Forest centipede: a millipede (kind 'milli', m.giant) grown three times as long, and it hunts. The millipede's body chain (drawMilli)
// with its own art-grid plates (gmilliSprite), m.sc 3. It wanders on dry ground till it sees you, then comes straight at you: rears (wind-up), then lunges and
// bites (strike). Keeps out of water like every forest crawler but the striders. Placed once when the forest is built, so a death puts them
// back where they began (death-reset.js snapshots mites).
piece('forest_centipede',{kind:'bug',ord:5,place:{forest:()=>gmilliPlace()},label:"Forest centipede",studio:['gmilli'],drawnBy:'drawMite'});
const GMIL={...CR.forest_centipede};
/* turn a fresh millipede into a giant one */
function gmilliMake(m){m.giant=1;m.sc=GMIL.SC;m.r=GMIL.HEAD;m.hp=m.max=GMIL.HP;m.sp=GMIL.SP;m.segN=7+Math.floor(Math.random()*2);m.sw=0;m.orbit=0;m.gst=null;m.gcd=0;m.calm=0;terrSet(m,GMIL.TERR);return m}
/* the forest: a few out on open dry ground, well apart and away from where you come in */
function gmilliPlace(){const G=gard;if(!G||!G.forest||G.crag||G.road)return;const[rx,ry,rw,rh]=G.rect,cand=[],dry=(x,y)=>{for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++){const k=i+j*W;if(solid[k]||wetTile(i,j)||(lvl&&lvl[k])||(LDG&&LDG.F[k]))return false}return true};
  for(let y=ry+4;y<ry+rh-4;y++)for(let x=rx+4;x<rx+rw-4;x++)if(Math.hypot(x+.5-L1.start[0],y+.5-L1.start[1])>=GMIL.START&&dry(x,y))cand.push([x+.5,y+.5]);
  const put=[];for(let tr=0;tr<2000&&put.length<Math.round(GMIL.N*(G.fs||1))&&cand.length;tr++){const[x,y]=cand[Math.floor(Math.random()*cand.length)];if(put.some(p=>Math.hypot(p[0]-x,p[1]-y)<GMIL.GAP))continue;put.push([x,y]);
    const before=mites.length;spawnSmall('gmilli',x,y,null);for(let z=before;z<mites.length;z++){const m=mites[z];m.scout=true;m.wa=Math.random()*6.283}}}
/* how it steers: its heading swings at most GMIL.TURN radians a second, so it walks in wide curves and its body never folds back over itself */
function gmilliTurn(m,vx,vy,dt){const want=Math.atan2(vy,vx);if(m.gwa==null)m.gwa=want;let dh=want-m.gwa;while(dh>Math.PI)dh-=6.283;while(dh<-Math.PI)dh+=6.283;const mx=GMIL.TURN*dt;m.gwa+=Math.max(-mx,Math.min(mx,dh));if(m.scout&&Math.abs(dh)>2.4&&m.wa!=null)m.wa=m.gwa+Math.sign(dh)*1.2/* a wanderer told to turn right round picks a nearer way instead of spinning on the spot */;return[Math.cos(m.gwa),Math.sin(m.gwa)]}
/* its body is solid: the segments (laid along its trail as they are drawn) push you off; not the head, so its bite still reaches */
/* where its segments lie: along its trail, as they are drawn (the J view rings them too) */
function gmilliSegs(m){const tr=m.tr,out=[];if(!tr||tr.length<2)return out;const sp=.15*(m.sc||1),n=m.segN||7;let acc=0,prev=[m.x,m.y];
  for(let q=tr.length-1;q>=0&&out.length<n-1;q--){const p2=tr[q],d=Math.hypot(p2[0]-prev[0],p2[1]-prev[1]);acc+=d;prev=p2;if(acc<sp)continue;acc=0;out.push(p2)}return out}
function gmilliBody(m){if(P.hp<=0||Math.hypot(P.x-m.x,P.y-m.y)>6)return;const hd=m.h||0,J=GMIL.JAW;
  /* every part is solid to him, each as big as it is drawn: the head, the pincers out in front of it, each body plate with its legs */
  const pts=[[m.x,m.y,GMIL.HEAD],[m.x+Math.cos(hd)*J[0],m.y+Math.sin(hd)*J[0],J[1]]];for(const q of gmilliSegs(m))pts.push([q[0],q[1],GMIL.BODY]);
  for(const p2 of pts){const R=p2[2]+PBODY,ex=P.x-p2[0],ey=P.y-p2[1],e=Math.hypot(ex,ey);if(e>=R)continue;const ux=e>1e-4?ex/e:0,uy=e>1e-4?ey/e:1,nx=p2[0]+ux*R,ny=p2[1]+uy*R;
    if(!isSolid(Math.floor(nx),Math.floor(ny))){P.x=nx;P.y=ny}}}
/* how loud it is from d tiles off: heard a little past a screen away */
const gmilliVol=d=>voiceVol(d,GMIL.HEAR);
/* its legs on the ground: a clatter every so often while it moves, quicker when it hunts, louder near */
function gmilliCrawl(m,d,dt){if(STUDIO||d>GMIL.HEAR||(m.spd||Math.hypot(m.vx||0,m.vy||0))<.3)return;m.gsn=(m.gsn||rnd(0,.3))-dt;if(m.gsn>0)return;m.gsn=m.scout?rnd(.35,.6):rnd(.18,.3);sfxAt('gmcrawl',.8*gmilliVol(d))}
/* its own moves: one hunting you rears and lunges; true while it's doing that (the usual crawl is skipped) */
function gmilliStep(m,dt){gmilliBody(m);if(m._sqh!=null&&m.hp<m._sqh){if(t-(m._sqt??-9)>1.5)sfxAt('gmhurt',.4+.6*gmilliVol(Math.hypot(P.x-m.x,P.y-m.y)));m._sqt=t}/* hurt: one shriek when an attack starts; held flame or a run of swings stays quiet till it's left alone a moment */m._sqh=m.hp;if(m.hp<=0){killMite(m);return true}m.gcd=Math.max(0,(m.gcd||0)-dt);const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy)||.01;
  if(m.scout&&d<GMIL.SEE&&!terrLost(m)&&sightClr(P.x,P.y,m.x,m.y)){m.scout=false;sfxAt('gmspot',gmilliVol(d));sfxAt('gmchirp',1.4*gmilliVol(d));m.vt=.9}/* seen you: on the hunt, with a rattling hiss */
  gmilliCrawl(m,d,dt);voiceTick(m,d,dt,{name:'gmchirp',hear:GMIL.HEAR,every:[.9,1.7],on:!m.scout&&!m.gst})/* chirps as it comes after you */;
  if(!m.scout&&!m.gst&&(d>GMIL.LOSE||terrLost(m))){m.scout=true;m.wa=Math.atan2(-dy,-dx)}/* lost you: back to wandering */
  m.sp=m.scout?GMIL.SP:GMIL.HUNT;
  if(!m.gst){if(m.clb||m.scout||m.gcd>0||d>GMIL.REACH||P.hp<=0||!sightClr(P.x,P.y,m.x,m.y))return false;m.gst='wind';m.gk=0;m.ux=dx/d;m.uy=dy/d;sfx('gmwarn')}
  m.gk+=dt;m.vx=m.vy=0;m.spd=0;
  if(m.gst==='wind'){/* rears up, head turning after you, legs still */const a=Math.atan2(dy,dx);let dh=a-m.h;while(dh>Math.PI)dh-=6.283;while(dh<-Math.PI)dh+=6.283;m.h+=dh*Math.min(1,dt*8);m.ux=Math.cos(m.h);m.uy=Math.sin(m.h);
    if(m.gk>=GMIL.WIND){m.gwa=Math.atan2(m.uy,m.ux);m.gst='strike';m.gk=0;m.hit=0;sfx('gmsnap')}return true}
  /* the lunge: a short dash along the line it reared on, the bite landing if you're still in front of it */
  const ox=m.x,oy=m.y;m.x+=m.ux*GMIL.LUNGE*dt;m.y+=m.uy*GMIL.LUNGE*dt;pushSolidM(m,m.r);if(gard&&gard.wet)pushWater(m,m.r);if(LDG&&m.pbx!=null){ldgMite(m,dt);if(m.clb){m.gst=null;m.gcd=GMIL.CD;return true}/* no lunging off a ledge: it crawls */}m.pbx=m.x;m.pby=m.y;m.vx=(m.x-ox)/dt;m.vy=(m.y-oy)/dt;m.spd=Math.hypot(m.vx,m.vy);
  if(m.tr){m.tr.push([m.x,m.y]);if(m.tr.length>70)m.tr.shift()}
  const hx=m.x+m.ux*GMIL.JAW[0],hy=m.y+m.uy*GMIL.JAW[0];if(!m.hit&&Math.hypot(P.x-hx,P.y-hy)<GMIL.JAW[1]+PTOUCH)/* the pincers' tips reach him where their body holds him off */{m.hit=1;hurtPlayer(GMIL.BITE,m);P.vx+=m.ux*3;P.vy+=m.uy*3;m.gk=GMIL.STRIKE/* the bite ends the lunge */}
  if(m.gk>=GMIL.STRIKE){m.gst=null;m.gcd=GMIL.CD;m.fleeT=GMIL.BACK;m.fleeX=P.x;m.fleeY=P.y/* backs off a moment after a lunge: the opening to burn it */}return true}
/* its look: drawn on the art grid (1 px = 1 art px) and scaled up whole, so it stays chunky at twice the size. Black body with a black
   outline, a pale ridge on each plate, stubby legs; a big head (chibi) with hooked jaws and two green eye pixels, kept apart.
   type 0 a body plate, 1 the tail, 2 the head; fr 0..3 idle, step, idle, other step; gp 1 walking, 2 rearing (jaws wide), 3 biting (jaws shut) */
const GMSPR=new Map();
function gmilliSprite(ai,fr,type,gp){const key=((ai*4+fr)*3+type)*4+gp;let c=GMSPR.get(key);if(c)return c;const Z=GMIL.ART,S=Math.ceil(29*Z)|1,h=S>>1;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  const a=ai/16*6.283,ca=Math.cos(a),sa=Math.sin(a),P2=(x,y)=>[h+.5+(x*ca-y*sa)*Z,h+.5+(x*sa+y*ca)*Z];
  const dot=(x,y,col)=>{const[px,py]=P2(x,y);g.fillStyle=col;g.fillRect(Math.floor(px),Math.floor(py),1,1)};
  /* one pixel wide, always: stepped pixel by pixel (Bresenham), never a stroked line */const line=(pts,col)=>{g.fillStyle=col;for(let i=1;i<pts.length;i++){let[x0,y0]=P2(...pts[i-1]),[x1,y1]=P2(...pts[i]);x0=Math.floor(x0);y0=Math.floor(y0);x1=Math.floor(x1);y1=Math.floor(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(;;){g.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}};
  const blob=(rx,ry,cx,col)=>{rx*=Z;ry*=Z;cx*=Z;g.fillStyle=col;for(let y=-h;y<=h;y++)for(let x=-h;x<=h;x++){const lx=(x*ca+y*sa)-cx,ly=-x*sa+y*ca;if((lx*lx)/(rx*rx)+(ly*ly)/(ry*ry)<=1)g.fillRect(h+x,h+y,1,1)}};
  const K='#04050a',O='#0a0406'/* the outline ring's key colour: drawn dark blue, rimmed orange on top */,B='#121726',R='#283350';
  if(type!==2){/* legs: a pair each side, a stubby knee out and down; the steps swing them opposite ways */const sw=[0,-1.4,0,1.4][fr];for(const sd of[-1,1]){const s2=sd*sw;line([[0,sd*2.6],[s2*.6+.6,sd*4.8],[s2+.2,sd*6.4]],K)}/* one long thin leg each side, a knee out */}
  if(type===0){blob(2.9,3,0,O);blob(2.1,2.2,0,B);line([[-.2,-2],[-.2,2]],R)/* the pale ridge across the plate */}
  if(type===1){blob(2.8,3,0,O);blob(2,2.2,0,B);line([[-2,-1],[-4.4,-2.2]],K);line([[-2,1],[-4.4,2.2]],K)/* two tail spines */}
  if(type===2){const op=gp===2?1:gp===3?0:.45,an=gp===2?-1.2:0;
    line([[1.5,-1.8],[3+an,-4.4],[4+an*1.6,-5.6]],K);line([[1.5,1.8],[3+an,4.4],[4+an*1.6,5.6]],K);/* feelers, swept back as it rears */
    /* the big clamping pincers: thick at the root, curving out and hooking in to a point, a tooth on the inside; wide open as it rears, crossed shut as it bites */
    const disc=(x,y,r)=>{const[cx,cy]=P2(x,y),R=r*Z;g.fillStyle=K;for(let j=Math.floor(cy-R);j<=cy+R;j++)for(let i=Math.floor(cx-R);i<=cx+R;i++)if((i+.5-cx)**2+(j+.5-cy)**2<=R*R)g.fillRect(i,j,1,1)};
    for(const sd of[-1,1]){const p0=[3,sd*1.7],p1=[7.4,sd*(3.6+op*2.4)],p2=[10.8-op*.8,sd*(gp===3?-.3:1+op*2.2)];for(let k=0;k<=24;k++){const u=k/24,a=(1-u)*(1-u),b=2*u*(1-u),c=u*u;disc(a*p0[0]+b*p1[0]+c*p2[0],a*p0[1]+b*p1[1]+c*p2[1],1.3*(1-u)+.35)}
      const mx=.25*p0[0]+.5*p1[0]+.25*p2[0],my=.25*p0[1]+.5*p1[1]+.25*p2[1];line([[mx,my],[mx+.9,my-sd*1.5]],K)/* the tooth */}
    blob(3.8,4.2,.4,O);blob(3,3.4,.4,B);line([[-1.4,-2.6],[-1.4,2.6]],R);
    /* two eyes, never touching (one blob read badly) */const e1=P2(2,-2.3),e2=P2(2,2.3);let x1=Math.floor(e1[0]),y1=Math.floor(e1[1]),x2=Math.floor(e2[0]),y2=Math.floor(e2[1]);x1-=1;y1-=1;x2-=1;y2-=1;if(Math.abs(x1-x2)<3&&Math.abs(y1-y2)<3){if(Math.abs(ca)>Math.abs(sa)){y1-=1;y2+=1}else{x1-=1;x2+=1}}/* two-pixel eyes, a gap between */
    g.fillStyle=NESA?'#39ff14':'#8a9cc8';g.fillRect(x1,y1,2,2);g.fillRect(x2,y2,2,2)}
  const id=g.getImageData(0,0,S,S),d=id.data;for(let q=3;q<d.length;q+=4)d[q]=d[q]>110?255:0;
  /* legs, feelers and pincers get the outline too: one pixel of the ring's colour round every bare black pixel */const isK=q=>d[q+3]&&d[q]===4&&d[q+1]===5&&d[q+2]===10,add=[];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=(y*S+x)*4;if(d[q+3])continue;if((x>0&&isK(q-4))||(x<S-1&&isK(q+4))||(y>0&&isK(q-S*4))||(y<S-1&&isK(q+S*4)))add.push(q)}
  for(const q of add){d[q]=10;d[q+1]=4;d[q+2]=6;d[q+3]=255}g.putImageData(id,0,0);GMSPR.set(key,c);return c}
