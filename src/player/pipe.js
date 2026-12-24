// ---- his pipe: the one real cure for exhaustion (src/player/exhaustion.js). Near something to sit on, a small Zz stands over his head; Action sits him
// down on it facing us, his torch on his knee, and he smokes, the bar running down while he does. He may rest at any time, tired or not, foes about or
// not, and he stays sat, the bar long empty, till the player gets him up: Action again, moving, or a weapon button. Every blow does him twice the harm
// while he sits (pipeHurt); only being seized or killed gets him up against his will.
// What he can sit on: the stumps and low rocks outdoors (src/outdoors/seats.js) and any chair on its legs that isn't turned away from us.
//   rate  bar per second while he smokes     near  tiles from its edge     hurt  times the harm     puff  s between two puffs     out  s of a puff spent breathing out
//   up    how high his boots hang over the floor at its front, art px, sat on: a stump, a rock, a chair (its own top row's height, wizPlayer)
const PIPE={rate:9,near:.95,hurt:2,puff:2.6,out:1,up:{stump:13,rock:12,chair:13}};
piece('wizard_pipe',{kind:'char',label:'Wizard smoking his pipe',studio:['wizard_pipe'],asPlayer:1,play:'wizard',anims:[['idle','Smoking']],drawnBy:'wizPlayer (src/player/wizard.js), art/wiz-pipe.png'});
/* the sheet: one row (facing us), pipe at his mouth and breathing out, with the torch stood by him; then the same two without it */
const WZ_PIPE=sprSheet(/*@PNG art/wiz-pipe.png@*/,WZ_W,WZ_H,1,4,WZ_KEY,()=>WZ.c.clear());
const pipeOn=()=>STUDIO?STUDIO.subj==='wizard_pipe':!!P.smoke,pipeOut=()=>(STUDIO?t:P.smoke?P.smoke.t:0)%PIPE.puff>PIPE.puff-PIPE.out,pipeCol=()=>pipeOut()?'pipe1':'pipe0';
function pipeGrid(col){return WZ_PIPE.ready?WZ_PIPE.G[(WZ_NOTORCH()?2:0)+(col==='pipe1'?1:0)]:null}
/* what he could sit on from (x,y): the nearest, as {x, y the row just before it, up}, or null */
function restNear(x,y){let b=null,bd=PIPE.near;const at=(x0,y0,w,d,up)=>{const q=Math.hypot(Math.max(x0-x,0,x-x0-w),Math.max(y0-y,0,y-y0-d));if(q<bd){bd=q;b={x:x0+w/2,y:y0+d+.02,up}}},G=typeof gard!=='undefined'&&gard;
  if(G)for(const R of G.rocks)if(R.seat)at(R.x,R.y,R.w,R.d,PIPE.up[R.stump?'stump':'rock']);
  const cx=Math.floor(x),cy=Math.floor(y);for(let j=cy-1;j<=cy+1;j++)for(let i=cx-1;i<=cx+1;i++){const k=i+j*W;if(i<0||j<0||i>=W||j>=H||furn[k]!==FT.CHAIR||!(fdir[k]>0&&fdir[k]<4)||fburn[k]>0||chairMv.has(k))continue;at(i,j,1,1,PIPE.up.chair)}
  return b}
const pipeHeld=()=>P.fly||P.grabbed||P.gheld||P.eaten||P.cocoon||P.drop||P.snare||P.webbed>0;
function pipeCan(){return state==='play'&&!STUDIO&&!P.smoke&&!(introT>0||deathT>0||P.lad||P.plank||P.glue||pipeHeld()||mountRider())&&!!restNear(P.x,P.y)}
function pipeTry(){const R=pipeCan()&&restNear(P.x,P.y);if(!R)return false;P.smoke={t:0,n:-1,x:R.x,y:R.y,up:R.up,x0:P.x,y0:P.y,go:0};P.x=R.x;P.y=R.y;P.vx=P.vy=0;P.d8=2;P.face=0;P.aim=Math.PI/2;sfx('pipe');return true}
/* up again, back where he stood */
function pipeStop(){const S=P.smoke;P.smoke=null;if(S&&!P.fly&&!P.eaten){P.x=S.x0;P.y=S.y0;P.vx=P.vy=0}}
const pipeHurt=()=>P.smoke?PIPE.hurt:1;
/* once a tick; il: how hard he's being steered (the stick must have been let go once since he sat) */
function pipeTick(dt,il){const S=P.smoke;if(!S)return;if(il<.1)S.go=1;if(state!=='play'||deathT>0||S.go&&il>.2||burnHeld||P.swReq>0||swHeld||mouse&&mouse.l||pipeHeld())return pipeStop();
  P.x=S.x;P.y=S.y;P.vx=P.vy=0;S.t+=dt;const was=P.tired||0;P.tired=Math.max(0,was-PIPE.rate*dt);const n=pipeOut()?Math.floor(S.t/PIPE.puff):S.n;
  if(n!==S.n){/* he breathes out: a few grey-lavender puffs going up */S.n=n;sfx('pipe');const y=P.y+(6-S.up-16)/16;for(let q=0;q<4;q++)parts.push({x:P.x+rnd(-.1,.1),y:y-rnd(0,.1),gy:P.y,vx:rnd(-.1,.25),vy:-rnd(.4,.8),life:rnd(.8,1.4),c:q%2?'#6a6a80':'#4c4a62',s:rnd(.05,.09)})}
  if(was>0&&P.tired<=0)txt(P.x,P.y-2.6,'rested',TIRE_FULL,14)}
/* the plume off the bowl: a thin thread of small squares climbing, swaying wider and breaking up as it goes; bx,by the bowl's mouth on screen */
function pipePlume(bx,by,u){const n=9,C=['#b0b0c4','#8a8aa4','#5e5e76'];for(let i=0;i<n;i++){const f=(t*.38+i/n)%1;if(f>.7&&i%2)continue;const s=f>.3&&f<.8?2:1,x=Math.round(Math.sin(f*7-t*1.6)*(.5+f*3)),y=Math.round(f*20);ctx.fillStyle=C[Math.min(2,Math.floor(f*3))];ctx.fillRect(bx+x*u,by-y*u-s*u,s*u,s*u)}}
