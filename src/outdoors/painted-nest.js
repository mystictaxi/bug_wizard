// SWARM NESTS ON EDITOR MAPS: paint.play.swarm = [{x,y,z}] (the editor's Swarm nest tool, src/editor/ed-swarm.js): the castle's bug nest (src/zones/nest-lane.js)
// on any painted map, woods or interior. x,y: the heap's middle; z: how hard it fights, 0 to 2, the castle's first, second and third nest.
// It always stands with its back to the north: a room's north wall, the wood's edge or a cliff's foot, with clear level ground before it.
const SWN={reach:12/* tiles either way it looks for a place */,up:34,slack:3/* a wood's edge is ragged: how far behind the heap it may lie */,deep:9/* open tiles it needs before it */,hw:10,max:26/* the widest and deepest its ground gets */,road:6/* tiles straight before it that must be clear */};
/* the ground of a map file as swarmFit reads it: open(x,y) floor, lv its height, no: a north wall it can't use (doors, stairs, fireplaces). L: the painted layers, unpacked; Z: the areas */
function swarmGround(doc,Z,L){const w=doc.W,h=doc.H,I=doc.paint.inn,M=I?L.rm:Z,no=new Set();if(I){for(const d of I.doors||[])if(d.hz)for(let q=0;q<(d.w||2);q++)no.add(d.x+q+d.y*w);
    for(const S of I.stairs||[])for(const e of[S.a,S.b])for(let q=0;q<(S.w||2);q++)no.add(e[0]+q+e[1]*w);for(const q of I.things||[])if(INK[q.k]&&/hearth/.test(q.k))for(let a=0;a<inW(q);a++)no.add(q.x+a+q.y*w)}
  const lv=(x,y)=>L.h&&y>=0?pmHL(L.h[x+y*w]):0,floor=(x,y)=>{if(x<0||y<0||x>=w||y>=h||!M)return false;const v=M[x+y*w];if(I?!v:v!==1&&v!==2)return false;
    if(L.h){const a=lv(x,y);for(let r=1;r<=PMH_MAX;r++)if(lv(x,y-r)-a>=r)return false/* a cliff's rock face stands here (painted-heights.js) */}return true};
  return{w,h,inn:!!I,no,open:floor,lv}}
/* does the heap fit with its middle on (x,y): floor under and before it, all one height, and its back to something higher */
function swarmFit(G,x,y){const lv=G.lv(x,y),ok=(a,b)=>G.open(a,b)&&G.lv(a,b)===lv;for(let b=-2;b<=SWN.road;b++)for(let a=b>0?-4:-3;a<=(b>0?4:3);a++)if(!ok(x+a,y+b))return false;
  for(let b=1;b<=SWN.deep;b++)if(!ok(x,y+b))return false;let n=0;const sl=G.inn?0:SWN.slack;
  for(let a=-3;a<=3;a++)for(let b=0;b<=sl;b++){const u=y-3-b;if(G.no.has(x+a+u*G.w))return false;if(!G.open(x+a,u)||G.lv(x+a,u)>lv){n++;break}}return n>=(G.inn?7:5)}
/* the place nearest (x,y) with its back to the north wall: [x,y], or null */
function swarmSpot(G,x,y){x=Math.floor(x);y=Math.floor(y);const tight=(a,b)=>{while(swarmFit(G,a,b-1))b--;return[a,b]}/* right up against it */;if(swarmFit(G,x,y))return tight(x,y);let best=null,bd=1e9;
  for(let d=-SWN.reach;d<=SWN.reach;d++)for(let u=y+5;u>=y-SWN.up;u--){const c=Math.abs(d)*1.2+Math.abs(u-y);if(c<bd&&swarmFit(G,x+d,u)){bd=c;best=[x+d,u]}}return best&&tight(...best)}
/* the ground it fights over: as wide and as deep as the floor before it lets it be */
function swarmRect(G,x,y){const lv=G.lv(x,y),ok=(a,b)=>G.open(a,b)&&G.lv(a,b)===lv,side=s=>{let n=0;while(n<SWN.hw){let c=0;for(let b=2;b<=SWN.deep;b++)if(ok(x+s*(n+1),y+b))c++;if(c<SWN.deep-3)break;n++}return n};
  let l=side(-1),r=side(1),b=SWN.deep;while(b<SWN.max&&ok(x,y+b+1))b++;return[x-l,y-2,l+r+1,b+3]}
/* this map's swarm nests, each {q,x,y,r}; those with no place are left out (the editor's Check says so) */
function swarmPlaces(doc,Z,L){const P=doc.paint.play,G=swarmGround(doc,Z,L),O=[];O.off=[];for(const q of P&&P.swarm||[]){const s=swarmSpot(G,q.x,q.y);if(!s||sancAt(s[0]+.5,s[1]+2)||O.some(o=>Math.abs(o.x-s[0])<9&&Math.abs(o.y-s[1])<5)){O.off.push(q);continue}O.push({q,x:s[0],y:s[1],r:swarmRect(G,...s)})}return O}
let SWP=[];/* this map's, found once as it is laid out */
/* the woods keep trees and rocks off that ground (garden-setup.js, before anything stands) */
function swarmMark(G,mark){SWP=swarmPlaces({W,H,paint:G.pm},G.pz,G.pL);for(const{r}of SWP)mark(r[0],r[1],r[2],r[3],0)}
function swarmNestsPlace(){const D=pmDoc();if(INM)SWP=swarmPlaces({W,H,paint:D},null,{rm:pmUnrle(D.L&&D.L.rm||'',N),h:null});else if(!(gard&&gard.pm))SWP=[];const th=Object.keys(THEMES);
  SWP.forEach(({q,x,y,r},i)=>{const key=th[i%th.length],n={tx:x,ty:y,fx:x+.5,fy:y+.5,sw:1,z:q.z||0,rect:r,cells:INM?[cellOf[x+y*W]]:null,tier:0,key,th:THEMES[key],kind:'floor',hp:NEST_LIFE,max:NEST_LIFE,state:'dormant',seen:false,scoutT:rnd(3,9),waveN:0,waveT:0,queue:0,qrate:0,qacc:0,flankBuf:0,bossN:0,centWave:4,flash:0,ramId:-1};
    nests.push(n);for(const[a,b]of NEST_FOOT){const k=x+a+(y+b)*W;solid[k]=5;if(gard&&gard.grass)gard.grass[k]=0}fieldDirty=true})}
/* for the Check: nests with no place, and what stands in the way of a fight */
function swarmCheck(doc,add){const G=swarmPlaces(doc,INM?null:gard.pz,INM?{rm:pmUnrle(doc.paint.L&&doc.paint.L.rm||'',N)}:gard.pL);
  for(const q of G.off)add('err','No room for a swarm nest: it needs a north wall, tree line or cliff 7 tiles wide behind it and '+SWN.deep+' tiles of clear level floor before it, and it can\'t be in a sanctuary, so it was left out',q.x,q.y);
  for(const{x,y,r}of G){let n=0;for(let b=y+1;b<r[1]+r[3];b++)for(let a=r[0];a<r[0]+r[2];a++){const v=solid[a+b*W];if(v&&v!==1&&v!==12&&v!==11&&v!==5)n++}if(n>6)add('warn',n+' tiles of the floor before a swarm nest are blocked: the bugs come straight through what stands there',x+.5,y+3.5);
    if(r[2]<13)add('warn','A swarm nest\'s floor is only '+r[2]+' tiles wide: there is little room to dodge',x+.5,y+.5)}}
