// A DRAGON'S LEGS, for any dragon. Each foot is planted on a spot of the floor and stays on it while the body goes on over it; once that has left it behind, however little or
// slowly it moved, or only turned, the foot is picked up high and put down again ahead. They go in diagonal pairs, one pair always down, on the beat its neck and tail move on, and what
// feet are still out of place when it stops are brought in with a last small step. A move of its own never has to say anything about its legs.
//   e.ft: its four feet [{x, y: the spot in the map it stands on, n: beats it has been up, -1 down, ox, oy: how far that is from its place under the body, art px before D.SC}], in DRG_FEET's order
const DRG_FEET=[[18,0,-1],[18,0,1],[-20,1,-1],[-20,1,1]]/* where its hip is, a hind one, which side */,
  DGT={UP:2/* beats a foot is in the air: raised, then reaching */,FAR:15/* the most it is ever from its place */,GO:5,SET:2.2/* how far out of place it is picked up: on the move, and standing */,H:[17,11]/* how high, raised and reaching */,BOB:3/* the body rises that much over a raised pair */},
  drgHome=i=>[DRG_FEET[i][0]+(DRG_FEET[i][1]?-1:7),36*DRG_FEET[i][2]];
/* a spot in the map as one in its own space, from its middle: dragonOut the other way round */
function dragonIn(e,x,y){const c=Math.cos(e.h),s=Math.sin(e.h),k=16/e.D.SC,g=dragonShort(e),dx=(x-e.x)*k,dy=(y-e.y)*k/g;return[c*dx+s*dy,c*dy-s*dx]}
/* one beat of it. mill: [x, y] tiles the floor runs back under it a beat, for the studio, where it walks on the spot */
function dragonGait(e,o,mill){if(o.fr===8||e.z>0){e.ft=null;e.mv=0;return}const at=i=>dragonOut(e,...drgHome(i)),lost=e.ft&&Math.hypot(e.x-e.gx,e.y-e.gy)>4;
  if(!e.ft||lost){e.ft=DRG_FEET.map((_,i)=>{const[x,y]=at(i);return{x,y,n:-1,ox:0,oy:0}});e.gx=e.x;e.gy=e.y;e.gh=e.h}
  const F=e.ft,vx=mill?mill[0]:e.x-e.gx,vy=mill?mill[1]:e.y-e.gy,v=Math.hypot(vx,vy),go=v>.03;e.gx=e.x;e.gy=e.y;
  /* where each stands is kept as how far it is from its place under the body, and only the body's own move or turn changes that: worked out from the map each time, the camera's moving made the feet slide about under a body that stood still */{const[mx,my]=dragonIn(e,e.x+vx,e.y+vy),a=(e.gh??e.h)-e.h,c=Math.cos(a),s=Math.sin(a);e.gh=e.h;F.forEach((f,i)=>{const h=drgHome(i),x=h[0]+f.ox,y=h[1]+f.oy;f.ox=x*c-y*s-mx-h[0];f.oy=x*s+y*c-my-h[1];[f.x,f.y]=dragonOut(e,h[0]+f.ox,h[1]+f.oy)})}if(o.dead)return void(e.mv=0);
  const off=i=>{const h=drgHome(i),p=dragonIn(e,F[i].x,F[i].y);return[p[0]-h[0],p[1]-h[1]]},put=(i,x,y)=>{const h=drgHome(i),l=Math.max(1,Math.hypot(x,y)/DGT.FAR);[F[i].x,F[i].y]=dragonOut(e,h[0]+x/l,h[1]+y/l)},ld=dragonIn(e,e.x+vx,e.y+vy);let hit=0;
  /* those in the air: over, and down, as far ahead of its place as it will be left behind */F.forEach((f,i)=>{if(f.n<0)return;if(++f.n>=DGT.UP){f.n=-1;hit=1;if(!e.studio&&!e.pin)burst(f.x,f.y,2,DRG_DUST,2)}if(f.n!==0)put(i,ld[0]*(f.n<0?1.2:1.6),ld[1]*(f.n<0?1.2:1.6))});
  /* a front foot busy with a slash */if(o.fr>3)put(o.fr<6?1:0,0,0);
  /* the pair that is farther out of place goes next */if(F.every(f=>f.n<0)&&!(o.fr>3)){const far=[[0,3],[1,2]].map(q=>Math.max(...q.map(i=>Math.hypot(...off(i))))),b=far[0]===far[1]?1-(e.pr||0):far[1]>far[0]?1:0;if(far[b]>(go?DGT.GO:DGT.SET)){e.pr=b;for(const i of b?[1,2]:[0,3])F[i].n=0}}
  /* none is ever dragged farther than its leg is long */F.forEach((f,i)=>{let q=off(i);if(Math.hypot(...q)>DGT.FAR){put(i,...q);q=off(i)}[f.ox,f.oy]=q});
  e.mv=go||F.some(f=>f.n>=0)?1:0;if(hit&&!mill&&!e.pin){sfx('thud');if(v>.2&&Math.hypot(P.x-e.x,P.y-e.y)<8)shake=Math.max(shake,.1)}}
/* a stage (0-3) of its walk by itself, for a still picture */
const drgTread=q=>DRG_FEET.map((_,i)=>{const[ox,n]=[[8,-1],[0,-1],[-7,0],[7,1]][q+(i===0||i===3?0:2)&3];return{ox,oy:0,n}});
/* how far its body has risen over them */
const drgBob=(b,F)=>F&&b.fr<4&&!b.dead&&F.some(f=>f.n===0)?DGT.BOB:0;
/* the leg i as parts, foot by foot: thin, held as a lizard's: out from its side to an elbow well clear of the body and as high as its belly, then down to a bird's foot planted wide, three long toes
   spread and one behind, each with a hooked claw. The elbow swings with the foot. b.fr 4 5: a front foot raised, then slashing: the right, 6 7 the left; 8 all four curled up, flying */
function drgLegOf(D,i,b,f,P=[]){const[lx,hind,s]=DRG_FEET[i],{fr,dead}=b,dz=dead?-13:DRG_UP,ox=f?f.ox:0,oy=f?f.oy:0,up=f&&f.n>=0&&!dead?DGT.H[f.n]:0,g='l'+hind+s,h=drgHome(i),fx=h[0]+ox,y=(dead?s*40:h[1])+oy,z=20+dz,o={g,skin:(x,y,z,nz)=>nz>-.1?DCB:DCG},tk=fr===8,c=!hind&&fr>3&&!tk&&(fr<6?1:-1)===s?(fr&1)+1:0;
  let el=[lx+(hind?5:-3)+ox*.55,s*(dead?33:31+up*.25)+oy*.5,dead?9:23+up*.75],hk=[fx-(hind?3:2),y-s,8+up],ft=[fx,y,2.6+up];if(c===1){el=[lx+5,s*31,27];hk=[lx+15,s*33,36];ft=[lx+20,s*32,41]}else if(c){el=[lx+11,s*24,21];hk=[lx+20,s*15,14];ft=[lx+26,s*7,9]}else if(tk){/* drawn up against its body like an eagle's: the thigh back along its side, the shin folded forward on it, the foot a fist under it (drgFist) */el=[lx-11,s*20,24];ft=[lx+5,s*20,17]}const fl=c===1?6:c?-1:up?-4:0/* its toes up, or hooked down */;
  P.push({x:lx,y:s*13,z,a:hind?9:7.5,b:7,c:hind?8:7,...o});drgPeg(P,[lx,s*15,z+1],el,hind?5.6:4.8,3.2,o);if(tk){drgPeg(P,el,ft,3.6,2.8,o);return drgFist(P,ft,s,g)}drgPeg(P,el,hk,3.2,2.1,o);drgPeg(P,hk,ft,2.1,2.1,o);
  const toe=(a,l,cl)=>{const q=s*a,cx=Math.cos(q),sy=Math.sin(q),z=c||up?ft[2]:2,e=[ft[0]+cx*l,ft[1]+sy*l,z+fl];drgPeg(P,ft,e,1.9,1.6,{g,m:'b'});drgPeg(P,[e[0],e[1],e[2]+.6],[e[0]+cx*cl,e[1]+sy*cl,c?e[2]-(c===1?-2:5):e[2]-(up?3:1.2)],1.5,.6,{m:'z',g:g+'c'})};toe(-.35,8,5);toe(.3,9.5,5.5);toe(.95,8,5);toe(Math.PI+.3,4.5,4);return P}
/* a foot curled up: the knuckles in a ball, three claws hooked in under it and the hind one closing on them from behind */
function drgFist(P,f,s,g){P.push({x:f[0]+1,y:f[1],z:f[2]-1,a:4.6,b:5,c:4,g,skin:(x,y,z,nz)=>nz>-.1?DCB:DCG});for(const q of[-1,0,1]){const y=f[1]+q*3.6,k=[f[0]+6,y,f[2]+.5],n=[f[0]+7.5,y,f[2]-3.5];drgPeg(P,[f[0]+2,y,f[2]+1],k,2.2,1.9,{g,m:'b'});drgPeg(P,k,n,1.7,1.4,{m:'z',g:g+'c'});drgPeg(P,n,[f[0]+3.5,f[1]+q*2.6,f[2]-7.5],1.4,.6,{m:'z',g:g+'c'})}
  drgPeg(P,[f[0]-3,f[1],f[2]-2],[f[0]-1,f[1],f[2]-7],1.6,.6,{m:'z',g:g+'c'});return P}
/* the same for a body drawn mirrored: its left feet are its right */
const drgFeetMir=(F,mir)=>F&&mir?[1,0,3,2].map(i=>({...F[i],oy:-F[i].oy})):F;
