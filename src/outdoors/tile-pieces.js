// TILE PIECES: the world is built on the 16 px tile grid, its shapes running only in the player's 8 facings (straight and 45 degrees, like
// the bog's planks), drawn from a handful of repeating 16x16 pieces that a sprite sheet can later replace one for one.
//   tpOcto   turns a smooth line into a walk of tile centres in straight and 45-degree runs (each run held a few tiles)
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
