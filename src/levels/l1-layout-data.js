// the courtyard test: one walled garden, open to the night sky, run through the same builder as level 1
const L1CY={W:88,H:78,start:[44.5,67.5],supply:[12.5,67.5],
 rooms:[["court","Courtyard",'room','outer','quiet','court',0,[[8,10,72,60]]]],
 doors:[],stairs:[],drop:[],piles:[],grand:{plat:[],ledge:[],up:[],side:[],front:[],mass:[],banister:[],wells:[],drop:0,foot:0}};
/* the approach (played once, before level 1): the last stretch of the road, up through the castle grounds, the front steps and the great doors.
   Built like the courtyard (outdoors, the garden builder); its north wall is the castle's front. Walk into the open doors and you are inside. */
const L1AP={W:93,H:100,start:[46.5,66.5],/* you start between the last pair of columns */supply:[20.5,86.5],
 rooms:[["approach","Castle approach",'room','outer','quiet','court',0,[[1,8,91,90]]]],
 /* the grounds run on past what you can reach: an invisible fence (bar) keeps you to the middle; the castle's front is the one wall, and it is tall */
 bar:{x0:14,x1:79,y1:89},frontH:12,
 doors:[[43,7,7,1,'gate']],stairs:[],drop:[],piles:[],grand:{plat:[[34,8,25,4]],ledge:[],up:[[39,12,15,9]],side:[],front:[],mass:[],banister:[[33,8,1,5],[34,12,4,1],[38,12,1,9],[59,8,1,5],[55,12,4,1],[54,12,1,9]],wells:[],drop:0,foot:0}};/* the front steps: a broad terrace at the doors, a wide flight of eighteen steps below it, stone balustrades round both */
/* the front steps, long abandoned: the balustrades have broken in places and their stone (and some fallen from the facade) lies in heaps, filling the breaks (stone furniture, FT.RUBBLE) */
const AP_FALLEN=[[53,30],[53,31],[54,31],[54,32],[39,66],[38,67],[39,67],[38,68],[41,10],[52,10],[38,15],[38,16],[39,16],[37,16],[36,16],[37,17],[38,20],[37,21],[38,21],[58,8],[58,9],[57,8],[34,8],[34,9],[54,18],[53,18]];
/* the balustrade lines, tile by tile from the front wall down to the foot of the flight (west; the east is its mirror about the doors) */
const AP_RAILS=(()=>{const w=[];for(let y=8;y<=12;y++)w.push([33,y]);for(let x=34;x<=37;x++)w.push([x,12]);/* the terrace runs three tiles past the statues: room to walk round them */for(let y=12;y<=20;y++)w.push([38,y]);return[w,w.map(([x,y])=>[92-x,y])]})();
/* the swarm test room: one bare hall, a nest in the middle, nothing else */
const L1SW={W:78,H:72,start:[39.5,60.5],supply:[10.5,60.5],/* the swarm room: 66 x 56 (was 52 x 46), room to move */
 rooms:[["arena","Swarm room",'room','arena','quiet','center',1,[[6,8,66,56]]]],
 doors:[],stairs:[],drop:[],piles:[],grand:{plat:[],ledge:[],up:[],side:[],front:[],mass:[],banister:[],wells:[],drop:0,foot:0}};
let L1=L1MAIN,SWR=false,APM=false,apBar=null;
const apIn=(x,y)=>!APM||!L1.bar||(x>L1.bar.x0+.5&&x<L1.bar.x1-.5&&y<L1.bar.y1-.5);// inside the approach's fence
// floor per room; rooms not listed (entrance hall, kitchen) keep the standard flagstones
const L1FLOOR={pub:'plank',out:'cobble',court:'turf',approach:'turf',great:'cobble',lobby:'cobble',hub:'cobble',towerW:'flag',towerE:'flag',vest:'run',galW:'run',galE:'run',hallW:'run',hallE:'run',hhall:'run',serv:'run',passage:'run',ghall:'run',lpass:'run',sstair:'flag',scullery:'checker',larder:'checker',pantry:'checker',kitchen:'checker',servants:'cobble',laundry:'drain',stores:'plank',post:'cobble',guard:'cobble',armory:'flag',captain:'plank',barracks:'plank',nave:'cobble',balcony:'flag'};
const cellRect=c=>{if(L1M&&L1R[c]){const r=L1R[c];return[r.x-1,r.y-1,r.x+r.w+1,r.y+r.h+1]}const x=(c%G)*C,y=Math.floor(c/G)*C;return[x,y,x+C+1,y+C+1]};
window.__CH=()=>chands;window.__CY={go:(x,y)=>{P.x=x;P.y=y;camX=x;camY=y},P:()=>P,gard:()=>gard,cols:()=>L1C,wind:()=>WIND,set:(k,v)=>{window[k]=v},bugs:()=>({beetles,mites,cents}),dbg:()=>({occA:draw.occA,occW:draw.occW,pi:Math.floor(P.x),pj:Math.floor(P.y),sol:[...Array(10)].map((_,d)=>[-1,0,1].map(o=>solid[Math.floor(P.x)+o+(Math.floor(P.y)+d)*W]).join(','))})};window.__L1=()=>({map:L1.map,notes:L1.notes,decor,cols:L1C,rooms:L1R,blockers,sporeWells,doors,on:L1M,lvl,stair,railGap});
