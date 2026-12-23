// ---- his pipe: the one real cure for exhaustion (src/player/exhaustion.js). In a shelter, with nothing hostile near, Action sits him down facing
// us, his torch stood in the ground beside him, and he smokes; the bar runs down while he does. Moving, a weapon button, Action again, a blow or
// something hostile coming close gets him up, keeping what he has already rested. A small pipe over his head shows he could, while he stands still.
// Shelters: inside the bog's tower, the abandoned huts in the bog, any dry floor in the abbey, a level's own "shelter" boxes ([x,y,w,h] in its
// JSON), and the Shelter boxes of the map editor.
//   rate  bar per second while he smokes     min  the shortest sit, s     foeR  no enemy this close (tiles)     puff  s between two puffs     out  s of a puff spent breathing out
const PIPE={rate:9,min:4,foeR:6,puff:2.6,out:1};
piece('wizard_pipe',{kind:'char',label:'Wizard smoking his pipe',studio:['wizard_pipe'],asPlayer:1,play:'wizard',anims:[['idle','Smoking']],drawnBy:'wizPlayer (src/player/wizard.js), art/wiz-pipe.png'});
/* the sheet: one row (facing us), pipe at his mouth and breathing out, with the torch stood by him; then the same two without it */
const WZ_PIPE=sprSheet(/*@PNG art/wiz-pipe.png@*/,WZ_W,WZ_H,1,4,WZ_KEY,()=>WZ.c.clear());
const pipeOn=()=>STUDIO?STUDIO.subj==='wizard_pipe':!!P.smoke,pipeOut=()=>(STUDIO?t:P.smoke?P.smoke.t:0)%PIPE.puff>PIPE.puff-PIPE.out,pipeCol=()=>pipeOut()?'pipe1':'pipe0';
function pipeGrid(col){return WZ_PIPE.ready?WZ_PIPE.G[(WZ_NOTORCH()?2:0)+(col==='pipe1'?1:0)]:null}
function shelterAt(x,y){if(TWM)return true;const k=Math.floor(x)+Math.floor(y)*W,box=(a,b,w,h)=>x>=a&&x<a+w&&y>=b&&y<b+h;if(CRM)return!CRY.d[k];if(INM)return!(CRY&&CRY.d[k]);/* a roof over him */
  if(L1&&(L1.shelter||[]).some(r=>box(...r)))return true;const G=typeof gard!=='undefined'&&gard;if(!G)return false;
  if((G.ruins||[]).some(R=>box(R.x,R.y,R.w,R.d)))return true;const E=pmPlay();return!!E&&(E.ev||[]).some(q=>q.k==='shelter'&&pmIn(q,x,y))}
/* trying a map out from the editor: he can sit and smoke anywhere, tired or not (Gage, to see it) */function pipeCan(){return(typeof ED!=='undefined'&&ED.play||tireOn()&&P.tired>=1)&&shelterAt(P.x,P.y)&&state==='play'&&!P.smoke&&!(introT>0||deathT>0||P.fly||P.grabbed||P.gheld||P.eaten||P.cocoon||P.drop||P.lad||P.plank||P.snare||P.glue||P.webbed>0||mountRider())&&cndGround(P.x,P.y)&&!cndFoeNear(P.x,P.y,PIPE.foeR)}
function pipeTry(){if(!pipeCan())return false;P.smoke={t:0,hp:P.hp,n:-1};P.vx=P.vy=0;P.d8=2;P.face=0;P.aim=Math.PI/2;sfx('pipe');return true}
function pipeStop(){P.smoke=null}
/* once a tick; il: how hard he's being steered */
function pipeTick(dt,il){const S=P.smoke;if(!S)return;if(state!=='play'||deathT>0||il>.2||burnHeld||P.swReq>0||swHeld||mouse&&mouse.l||P.hp<S.hp||P.fly||P.grabbed||P.gheld||P.snare||P.webbed>0||cndFoeNear(P.x,P.y,PIPE.foeR*.8))return pipeStop();
  P.vx=P.vy=0;S.t+=dt;P.tired=Math.max(0,P.tired-PIPE.rate*dt);const n=pipeOut()?Math.floor(S.t/PIPE.puff):S.n;
  if(n!==S.n){/* he breathes out: a few grey-lavender puffs going up */S.n=n;sfx('pipe');for(let q=0;q<5;q++)parts.push({x:P.x+rnd(-.1,.2),y:P.y-.7-rnd(0,.15),vx:rnd(-.15,.35),vy:-rnd(.5,1),life:rnd(1,1.8),c:q%2?'#6a6a80':'#4c4a62',s:rnd(.07,.12)})}
  if(P.tired<=0&&S.t>=PIPE.min){pipeStop();txt(P.x,P.y-1.4,'rested',TIRE_FULL,14)}}
