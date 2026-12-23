// the courtyard test: one walled garden, open to the night sky, run through the same builder as level 1
const L1CY=levelIn(/*@JSON levels/level1-courtyard.json@*/);
const L1FO=levelIn(/*@JSON levels/forest.json@*/);let FOM=false,EDM=false;/* the forest test (#forest) */const L1CG=levelIn(/*@JSON levels/crags.json@*/);let CGM=false;const L1RD=levelIn(/*@JSON levels/road.json@*/);let RDM=false;/* the road in (the cart ride, src/pub/cart-ride.js): runs as the forest (FOM) with its road variant (gard.road) *//* the crags test (#crags): runs as the forest (FOM) with its own terrain and art (gard.crag, src/outdoors/crags.js) */
/* the approach (played once, before level 1): the last stretch of the road, up through the castle grounds, the front steps and the great doors.
   Built like the courtyard (outdoors, the garden builder); its north wall is the castle's front. Walk into the open doors and you are inside. */
const L1AP=levelIn(/*@JSON levels/level1-approach.json@*/);/* the front steps: a broad terrace at the doors, a wide flight of eighteen steps below it, stone balustrades round both */
/* the front steps, long abandoned: the balustrades have broken in places and their stone (and some fallen from the facade) lies in heaps, filling the breaks (stone furniture, FT.RUBBLE) */
const AP_FALLEN=[[53,30],[53,31],[54,31],[54,32],[39,66],[38,67],[39,67],[38,68],[41,10],[52,10],[38,15],[38,16],[39,16],[37,16],[36,16],[37,17],[38,20],[37,21],[38,21],[58,8],[58,9],[57,8],[34,8],[34,9],[54,18],[53,18]];
/* the balustrade lines, tile by tile from the front wall down to the foot of the flight (west; the east is its mirror about the doors) */
const AP_RAILS=(()=>{const w=[];for(let y=8;y<=12;y++)w.push([33,y]);for(let x=34;x<=37;x++)w.push([x,12]);/* the terrace runs three tiles past the statues: room to walk round them */for(let y=12;y<=20;y++)w.push([38,y]);return[w,w.map(([x,y])=>[92-x,y])]})();
/* the abbey at the top of the forest stands on the approach's own platform and steps: the same worn stone, weeds and broken balustrade.
   abFront() is its front (null anywhere else); the rails follow its banister tiles, west side chained tile to tile, the east side its mirror */
function abFront(){return!APM&&FOM&&typeof gard!=='undefined'&&gard&&gard.abbey||null}
function apCX(){const a=abFront();return a?a.cx:46.5}
function apRails(){const a=abFront();if(!a)return AP_RAILS;if(apRails.c&&apRails.L===L1)return apRails.c;const t=[];for(const[x,y,w,h]of L1.grand.banister)if(x+w/2<a.cx)for(let b=0;b<h;b++)for(let c=0;c<w;c++)t.push([x+c,y+b]);
  t.sort((p,q)=>p[1]-q[1]||p[0]-q[0]);const L=t.length?[t.shift()]:[];while(t.length){const[lx,ly]=L[L.length-1],i=t.findIndex(([x,y])=>Math.abs(x-lx)+Math.abs(y-ly)===1);if(i<0)break;L.push(t.splice(i,1)[0])}
  const m=2*a.cx-1;apRails.L=L1;return apRails.c=[L,L.map(([x,y])=>[m-x,y])]}
/* the swarm test room: one bare hall, a nest in the middle, nothing else */
const L1SW=levelIn(/*@JSON levels/level1-swarm.json@*/);
const L1UP=levelIn(/*@JSON levels/upgrades.json@*/);const L1TW=levelIn(/*@JSON levels/tower.json@*/);let TWM=false,QTM=false;/* inside the bog's old tower *//* the upgrade test room (src/modes/upgrade-room.js) */
let L1=L1MAIN,SWR=false,UPGM=false,APM=false,apBar=null;
const apIn=(x,y)=>!APM||!L1.bar||(x>L1.bar.x0+.5&&x<L1.bar.x1-.5&&y<L1.bar.y1-.5);// inside the approach's fence
// floor per room; rooms not listed (entrance hall, kitchen) keep the standard flagstones
const cellRect=c=>{if(L1M&&L1R[c]){const r=L1R[c];return[r.x-1,r.y-1,r.x+r.w+1,r.y+r.h+1]}const x=(c%G)*C,y=Math.floor(c/G)*C;return[x,y,x+C+1,y+C+1]};
window.__CH=()=>chands;window.__CY={go:(x,y)=>{P.x=x;P.y=y;camX=x;camY=y},P:()=>P,gard:()=>gard,cols:()=>L1C,wind:()=>WIND,set:(k,v)=>{window[k]=v},bugs:()=>({beetles,mites,cents}),dbg:()=>({occA:draw.occA,occW:draw.occW,pi:Math.floor(P.x),pj:Math.floor(P.y),sol:[...Array(10)].map((_,d)=>[-1,0,1].map(o=>solid[Math.floor(P.x)+o+(Math.floor(P.y)+d)*W]).join(','))})};window.__L1=()=>({map:L1.map,notes:L1.notes,decor,cols:L1C,rooms:L1R,blockers,sporeWells,doors,on:L1M,lvl,stair,railGap});
