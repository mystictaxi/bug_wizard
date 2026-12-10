function webCross(i,j){// tiles of the narrow crossing (≤3 wide, walls at both ends, open on both sides) through tile i,j, or null
  if(isSolid(i,j))return null;for(const[dx,dy]of[[1,0],[0,1]]){let a=0,b=0;while(a<3&&!isSolid(i-dx*(a+1),j-dy*(a+1)))a++;while(b<3&&!isSolid(i+dx*(b+1),j+dy*(b+1)))b++;
    const wl=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&solid[x+y*W]===1;if(a+b+1>3||!wl(i-dx*(a+1),j-dy*(a+1))||!wl(i+dx*(b+1),j+dy*(b+1)))continue;const t=[];let ok=true;for(let q=-a;q<=b;q++){const x=i+dx*q,y=j+dy*q;if(isSolid(x+dy,y+dx)||isSolid(x-dy,y-dx)||(water&&water[x+y*W]))ok=false;t.push(x+y*W)}if(ok)return t}return null}
function makeWebWall(t){// a wall of web across a hallway: blocks the player and survivors until burnt or cut
  let sx=0,sy=0;for(const k of t){webWall[k]=1;webT[k]=1;webB[k]=0;sx+=k%W+.5;sy+=((k/W)|0)+.5}const cx=sx/t.length,cy=sy/t.length;
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=Math.floor(cx)+a,y=Math.floor(cy)+b,d=Math.hypot(x+.5-cx,y+.5-cy);if(d>2.2||isSolid(x,y))continue;const k=x+y*W;webT[k]=Math.max(webT[k],Math.min(1,1.3-d/2.2))}
  WEB.walls.push({x:cx,y:cy,k:Math.floor(cx)+Math.floor(cy)*W});WEB.had=null}
function webWallAt(x,y){if(!webWall)return;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const t=webCross(Math.floor(x)+a,Math.floor(y)+b);if(t&&!t.some(k=>webWall[k])&&!WEB.walls.some(w=>Math.hypot(w.x-x,w.y-y)<4)){makeWebWall(t);return}}}
function pushWebWall(o,r){if(!webWall)return;const tx=Math.floor(o.x),ty=Math.floor(o.y);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=tx+a,y=ty+b;if(x<0||y<0||x>=W||y>=H)continue;const k=x+y*W;if(webWall[k]&&webT[k]>.05)pushRect(o,r,x,y)}}
