// A SNAKE'S VOICE: what a creature with a snake's head, or a long body and no limbs, sounds like (the sounds themselves: src/audio/sfx.js, sn...).
// Everything it does asks here first, so a snake put together in the monster maker has its sounds from the start. One with only a tail keeps the usual ones.
const SNV={hear:9/* tiles */,every:[2.4,5]/* s between hisses as it comes */,slide:[.34,.5]/* s between scrapes as it moves */,
  say:{wind:'snrear',warn:'snwarn',rattle:'snrattle',strike:'snstrike',bite:'snbite',spit:'snspit',tail:'sntail',wrap:'snwrap',hurt:'snhurt',die:'sndie'}};
const snakeVoiced=d=>{if(!d.snake)return false;const B=d.balls;return!!(B&&B.b[B.face.i]&&B.b[B.face.i].s==='snake')||!d.limbs.some(l=>l.k==='arms'||l.k==='legs')&&d.snake.len>=80};
/* one of its sounds, quieter from further off and lower the bigger it is */
function snakeSound(e,name,v=1){const k=voiceVol(Math.hypot(P.x-e.x,P.y-e.y),SNV.hear*1.4);if(k<=0)return;sfx.p=clamp(Math.pow(snakeOf(e.def).w/12,-.45),.55,1.35);try{sfxAt(name,v*k)}finally{sfx.p=null}}
/* what: a key of SNV.say; other creatures make the usual sound instead, if there is one */
function protoSay(e,what,usual){if(snakeVoiced(e.def))snakeSound(e,SNV.say[what]);else if(usual)sfx(usual)}
/* as it goes about: the scrape of its scales while it moves, a hiss now and then once it has seen him */
function snakeVoice(e,dt,on){if(STUDIO||e.st!=='go'||!snakeVoiced(e.def))return;if(e.mv&&(e.slT=(e.slT||0)-dt)<=0){e.slT=rnd(...SNV.slide);snakeSound(e,'snslide',on?.8:.5)}
  if(!on){e.vt=rnd(.1,.6);return}e.vt=(e.vt==null?rnd(.1,.6):e.vt)-dt;if(e.vt<=0){e.vt=rnd(...SNV.every);snakeSound(e,'snhiss')}}
