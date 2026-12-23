// A flight of stairs up to the floor above (interiors: src/world/interior.js), in its alcove in a north wall: 3 tiles deep, two solid steps a tile,
// 4 art px a step (chibi: a third of his shin at a time), so its top stands a tile and a half up, in the dark. In the tilted view each step is a box
// (tilt-box.js); stairPin lifts him as he climbs. Boards in a house walled with boards (warm furniture ramp), else the castle stairs' stone.
const STEP={n:6,d:8/* art px a tread */,r:4/* a riser */};
piece('stair_steps',{kind:'prop',ft:'STEPS',label:'Stairs up (interiors: walk on to climb)',studio:['stair_steps'],drawnBy:'stairArt (src/props/furniture/stair_steps.js)',
box:Array.from({length:STEP.n},(_,s)=>({h:(s+1)*STEP.r,n:STEP.n*STEP.d-(s+1)*STEP.d,s:s*STEP.d}))});
function stairArt(F){const u=Math.max(1,Math.round(TS/16)),x=X(F.x),y=Y(F.y-IN_FLIGHT+1),w=F.w*16,R=(a,b,c,h,col)=>{ctx.fillStyle=F.wood?MU(col):col;ctx.fillRect(Math.round(x+a*u),Math.round(y+b*u),c*u,h*u)},
    C=F.wood?{t:'#5c4838',l:'#7a604a',r:'#33241a',j:'#221710'}:{t:'#3a4478',l:'#5a6ab0',r:'#1c2250',j:'#0b0e26'},hs=(s,q)=>inHs(F.x*7+F.y*131+s*17,q);
  for(let s=STEP.n-1;s>=0;s--){const top=STEP.n*STEP.d-(s+1)*STEP.d-(s+1)*STEP.r;
    R(0,top,w,STEP.d,C.t);R(0,top+STEP.d-1,w,1,C.l)/* the nosing, worn pale */;R(0,top+STEP.d,w,STEP.r,C.r);R(0,top+STEP.d,w,1,C.j)/* the shadow under it */;
    /* the tread's joints: boards run across, the odd butt end; stone in blocks */if(F.wood){R(0,top+3,w,1,C.j);const a=3+Math.floor(hs(s,1)*(w-6));R(a,top,1,3,C.j);const b=3+Math.floor(hs(s,2)*(w-6));R(b,top+4,1,3,C.j)}else for(let a=8+(s&1)*8;a<w;a+=16)R(a,top,1,STEP.d-1,C.j);
    /* worn hollow in the middle, where everyone has trodden */R(Math.floor(w/2)-5+Math.floor(hs(s,3)*3),top+STEP.d-1,7,1,C.t);if(hs(s,4)<.4)R(2+Math.floor(hs(s,5)*(w-6)),top+STEP.d-2,2,2,C.j)}}
function stairQueue(vis){if(!L1M||!L1.inFl)return;for(const F of L1.inFl){if(F.down||!vis(F.x+F.w/2,F.y,6))continue;const h=IN_FLIGHT,cx=F.x+F.w/2,cy=F.y+1-h/2,paint=F.wood?()=>ladNes(()=>stairArt(F)):()=>stairArt(F);
  if(boxView())boxPush({f:FT.STEPS,w:F.w,h,cx,cy,a:0,pull:0/* he stands on it: his boots go over it */,paint});
  else draw.dq.push([F.y-h+.5,()=>{paint();ctx.save();for(let j=0;j<h;j++)for(let i=0;i<F.w;i++){const d=1-lightLv(F.x+i+.5,F.y-j+.7);if(d>.02){ctx.fillStyle=`rgba(1,3,12,${d.toFixed(3)})`;ctx.fillRect(X(F.x+i),Y(F.y-j)-(j+1)*.5*TS,TS,TS*1.5)}}ctx.restore()},cx,cy])}}
