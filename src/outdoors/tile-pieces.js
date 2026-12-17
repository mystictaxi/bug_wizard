// TILE PIECES: the world is built on the 16 px tile grid, its shapes running only in the player's 8 facings (straight and 45 degrees, like
// the bog's planks), drawn from a handful of repeating 16x16 pieces that a sprite sheet can later replace one for one.
//   tpOcto   turns a smooth line into a walk of tile centres in straight and 45-degree runs (each run held a few tiles)
//   tpCuts   which corners of a tile a shape cuts off on the diagonal: a tile with two open sides meeting at a corner loses that half
//   tpFill   which corners of a tile outside the shape it fills on the diagonal: an inside corner, two sides and the corner between in it
//   tpIn     is pixel (lx,ly) of a tile inside the shape, its cuts taken off (or, outside it, its fills put on)
//   tpArt    a piece's art from rows of characters, one per pixel (a key per character; '.' is see-through)
const TP=16;
const TP_DIR=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
// a walk of tile centres along pts (samples of a smooth line), through each of the anchor samples' tiles in turn, in the 8 directions only.
// run: tiles a direction is held before it may turn; a turn is never sharper than 45 degrees. seg(i) tags each tile with the anchor stretch
function tpOcto(pts,anchors,run){const out=[],sgs=[],T=p=>[Math.floor(p[0]),Math.floor(p[1])],near=(c,j0,j1)=>{let b=j0,bd=1e9;for(let j=j0;j<=j1;j++){const d=Math.hypot(pts[j][0]-c[0]-.5,pts[j][1]-c[1]-.5);if(d<bd){bd=d;b=j}}return b};
  let cur=T(pts[anchors[0]]),dir=-1,n=99;out.push([cur[0]+.5,cur[1]+.5]);sgs.push(0);
  for(let a=0;a<anchors.length-1;a++){const j0=anchors[a],j1=anchors[a+1],goal=T(pts[j1]);let guard=0;
    while((cur[0]!==goal[0]||cur[1]!==goal[1])&&guard++<4000){const gx=goal[0]-cur[0],gy=goal[1]-cur[1],far=Math.max(Math.abs(gx),Math.abs(gy));let d;
      if(far<=run+1){/* the last few tiles: straight at the goal */d=TP_DIR.findIndex(v=>v[0]===Math.sign(gx)&&v[1]===Math.sign(gy));
        if(dir>=0&&d!==dir&&Math.abs(gx)!==Math.abs(gy)&&gx&&gy){/* diagonal first or straight first, whichever keeps the heading */const s=TP_DIR.findIndex(v=>Math.abs(gx)>Math.abs(gy)?v[0]===Math.sign(gx)&&v[1]===0:v[0]===0&&v[1]===Math.sign(gy));if(dir===s)d=s}}
      else{const j=near(cur,j0,j1),tg=pts[Math.min(j1,j+Math.round(3/(STRM_DS||.25)))],an=Math.atan2(tg[1]-cur[1]-.5,tg[0]-cur[0]-.5);let w=((Math.round(an/(Math.PI/4))%8)+8)%8;
        if(dir>=0&&w!==dir){const tr=((w-dir+12)%8)-4;if(n<run)w=dir;else w=(dir+Math.sign(tr)+8)%8}d=w}
      if(d!==dir){dir=d;n=0}n++;cur=[cur[0]+TP_DIR[d][0],cur[1]+TP_DIR[d][1]];out.push([cur[0]+.5,cur[1]+.5]);sgs.push(a)}}
  return{pts:out,seg:sgs}}
// corners cut: 1 NE, 2 NW, 4 SE, 8 SW (a tile in the shape whose two sides at that corner are both out of it)
function tpCuts(M,x,y){if(!M(x,y))return 0;const n=M(x,y-1),s=M(x,y+1),e=M(x+1,y),w=M(x-1,y);return(!n&&!e?1:0)|(!n&&!w?2:0)|(!s&&!e?4:0)|(!s&&!w?8:0)}
function tpIn(c,lx,ly){return!((c&1&&lx>ly)||(c&2&&lx+ly<15)||(c&4&&lx+ly>15)||(c&8&&ly>lx))}
function tpArt(rows,key){return rows.map(r=>[...r].map(ch=>ch==='.'?null:key[ch]))}
function tpFill(M,x,y){if(M(x,y))return 0;const n=M(x,y-1),s=M(x,y+1),e=M(x+1,y),w=M(x-1,y),C=(a,b)=>tpCuts(M,a,b);
  /* not where a neighbour is cut at the far end of the side it shares: that is a 45-degree run's step, already straight */
  return(n&&e&&M(x+1,y-1)&&!(C(x,y-1)&8)&&!(C(x+1,y)&8)?1:0)|(n&&w&&M(x-1,y-1)&&!(C(x,y-1)&4)&&!(C(x-1,y)&4)?2:0)|(s&&e&&M(x+1,y+1)&&!(C(x,y+1)&2)&&!(C(x+1,y)&2)?4:0)|(s&&w&&M(x-1,y+1)&&!(C(x,y+1)&1)&&!(C(x-1,y)&1)?8:0)}
function tpOn(f,lx,ly){return!!((f&1&&lx>ly)||(f&2&&lx+ly<15)||(f&4&&lx+ly>15)||(f&8&&ly>lx))}
