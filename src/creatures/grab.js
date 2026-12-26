// THE GRAB: any creature that takes hold of him. It calls grabTry(g) as its lunge reaches him; held, its st is 'hold' and it clings on by its own
// code; grabTick does the rest for all of them: the bites (g.def.dmg, or 1), the shaking free, and the letting go by itself once it has done its harm
// (GRAB_DMG in all, however many have him). Ghouls, creatures with arms and snakes use it.
/* more than one can have you (don't get pinned in a crowd): the first is P.gheld, the rest hang on in P.gx, each biting */
const GRAB_MAX=3,GRAB_SHAKE=6,GRAB_DMG=4/* harm done in one hold, a third of his life, and they let go */;
/* each bite, or a snake tightening its coils */
const grabSound=g=>g.def&&snakeWraps(g)?snakeSound(g,'snsqueeze',1.2):sfx('squish');
function grabHolds(g){return P.gheld===g||!!(P.gx&&P.gx.includes(g))}
/* it reaches for you: 1 it has you (it goes to st 'hold'), 'guard' it ran onto his shield, 0 no hold to be had */
function grabTry(g){if(SANC.hid||g.harmless||grabHolds(g)||P.fly||P.grabbed||state!=='play')return 0;
  if(P.gheld){/* you are already held: it takes hold too */if(1+(P.gx?P.gx.length:0)>=GRAB_MAX)return 0;g.bite=.6;(P.gx||(P.gx=[])).push(g);shake=Math.max(shake,.3);return 1}
  if(P.inv>0)return 0;if(guardStops(g))return'guard';
  g.bite=.45;P.gheld=g;P.ghD=0;P.ghN=0;P.ghA=null;shake=Math.max(shake,.3);if(!grabTick.told){grabTick.told=1;showBanner('GRABBED','shake the stick to tear free','#c8d0a0')}return 1}
function grabLetGo(g){if(P.gx){const i=P.gx.indexOf(g);if(i>=0)P.gx.splice(i,1)}if(P.gheld===g){P.gheld=null;if(P.gx&&P.gx.length){/* the next one still has you */P.gheld=P.gx.shift();P.ghN=0;P.ghA=null}else P.inv=Math.max(P.inv,1)}}
function grabLetGoAll(){const hs=[P.gheld,...(P.gx||[])].filter(Boolean);P.gx=[];P.gheld=null;if(hs.length)P.inv=Math.max(P.inv,1);return hs}
/* one still holding on: in the map (not cleared away with it) and in its hold */
function grabOn(g){return g.st==='hold'&&(g.kind==='proto'?protos:ghouls).includes(g)}
/* he is free of all of them at once: they stumble back and wait a while before they try again */
function grabFree(){for(const o of grabLetGoAll()){const d=Math.hypot(o.x-P.x,o.y-P.y)||1,nx=o.x+(o.x-P.x)/d,ny=o.y+(o.y-P.y)/d;if(ghoulFree(nx,ny)){o.x=nx;o.y=ny}o.st='rec';o.k=0;o.cd=2.2}P.inv=Math.max(P.inv,1.2);sfx('free')}
function grabBite(o){const d=o.def?o.def.dmg:monDmg(o,1);o.bk=t;grabSound(o);P.inv=0;P.ghD=(P.ghD||0)+Math.max(1,d);hurtPlayer(d,0)}
/* held: it has you and bites; shake the stick back and forth to tear free (each sharp swing of the stick the other way counts) */
/* a tall one lifts him to its hands (sp.lift, creatures/limbs.js): P.up tiles off the ground, let down again as he gets free */
function grabLift(dt){const g=P.gheld,sp=g&&g.def&&g.st==='hold'&&protoSprite(g.def),to=sp?Math.min(3.5,(sp.lift||0)/16):0,v=P.up||0;if(v!==to)P.up=to>v?Math.min(to,v+dt*6):Math.max(to,v-dt*9)}
function grabTick(dt){grabLift(dt);if(P.gx&&P.gx.length)P.gx=P.gx.filter(grabOn);if(!P.gheld&&P.gx&&P.gx.length)P.gheld=P.gx.shift();const g=P.gheld;if(!g)return;if(state!=='play'||!grabOn(g)){grabLetGo(g);return}P.vx=P.vy=0;
  if(P.gx)for(const o of P.gx){o.bite=(o.bite||0)-dt;if(o.bite<=0){o.bite=1.1+rnd(0,.3);grabBite(o)}}/* the others bite too */
  const ix=P.inx||0,iy=P.iny||0,l=Math.hypot(ix,iy);if(l>.5){const a=Math.atan2(iy,ix);if(P.ghA==null)P.ghA=a;else{let d=Math.abs(a-P.ghA);if(d>Math.PI)d=6.283-d;if(d>2){P.ghA=a;P.ghN=(P.ghN||0)+1;shake=Math.max(shake,.12);burst(P.x,P.y-.3,3,g.def?'#7c533e':'#22501f',2)}else if(d>1.2)P.ghA=a/* a new way to shake from (he was holding down when grabbed, then shakes left-right): count from there */}}
  if((P.ghN||0)>=(snakeWraps(g.def?g:{def:{}})?SNC.shake:GRAB_SHAKE)){/* torn free, the same shaking however many have you */grabFree();return}
  g.bite=(g.bite||0)-dt;if(g.bite<=0){g.bite=1.1;grabBite(g);shake=Math.max(shake,.2)}
  if(P.ghD>=GRAB_DMG&&state==='play')grabFree()}
