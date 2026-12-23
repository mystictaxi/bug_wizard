// A level file (levels/*.json, format in levels/README.md) as the builder reads it.
// The file is the editor's format: regions as objects, each with its own floor; ground patches painted over them.
// The builder still works on room tuples: [id,name,kind,grade,role,wing,rot,rects,floor,out].
// OUTM: per tile, 1 where it's outdoors (a region with out:1, or the nearest region to a wall or void tile is). outAt(x,y) reads it.
// EDGES (levels/edges.json): which piece stands at a floor's edge and how tall, by what the edge tile touches. edgeOf: tile -> rule index (255 none)
const EDGES=/*@JSON levels/edges.json@*/;let OUTM=null,edgeOf=null;
function edgeRule(tIn,tOut,tExt,wings){for(let i=0;i<EDGES.rules.length;i++){const R=EDGES.rules[i];if(R.touches.every(t=>t==='in'?tIn:t==='out'?tOut:t==='ext'?tExt:!!(wings&&wings.has(t))))return i}return -1}
function outAt(x,y){if(!OUTM)return false;const i=Math.max(0,Math.min(W-1,Math.floor(x))),j=Math.max(0,Math.min(H-1,Math.floor(y)));return OUTM[i+j*W]===1}
function outMask(room,R){// room: tile -> region index (-1 none). Non-region tiles take the nearest region's flag (breadth-first), so a wall outside reads as outside
  if(!R.some(r=>r.out)){OUTM=null;return}const M=new Uint8Array(N).fill(255),q=[];for(let k=0;k<N;k++)if(room[k]>=0){M[k]=R[room[k]].out?1:0;q.push(k)}
  for(let h=0;h<q.length;h++){const k=q[h],x=k%W;for(const n of[x>0?k-1:-1,x<W-1?k+1:-1,k-W,k+W])if(n>=0&&n<N&&M[n]===255){M[n]=M[k];q.push(n)}}OUTM=M}
function levelIn(J){if(J.paint&&J.paint.inn)inCompile(J);/* an interior from the editor: its rooms, doors and stairs (src/world/interior.js) */J.rooms=J.regions.map(r=>[r.id,r.name,r.kind,r.grade,r.role,r.wing,r.rot,r.rects,r.floor||null,r.out?1:0]);J.ground=J.ground||[];return J}
