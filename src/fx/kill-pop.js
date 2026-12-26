/* the kill: every creature's death gets the same short, classic cue on top of its own splat or collapse.
   A beat of hit-stop, a sharp falling blip, and a star of hot sparks thrown out in the eight facings
   (flat FIRE4 pixels that cool a step at a time, drawn by the parts pass). Big ones stop longer and shake.
   A boss (its foe has a view): the blow that ends it rings out and echoes, and all of it stops dead for KPOP.boss s before anything more happens.
   Swarms: the stop and the shake are spaced out (KPOP.gap) so a burst of kills doesn't stall the game. */
const KPOP={stop:[.045,.09],shake:[0,.22],sp:[3.2,4.6],gap:.22,boss:1,hold:0/* s of that still to come */};let kpopT=-9;
function killPop(x,y,big,boss){const b=big?1:0;if(t-kpopT>KPOP.gap){kpopT=t;hitstop=Math.max(hitstop,KPOP.stop[b]);shake=Math.max(shake,KPOP.shake[b])}if(boss)KPOP.hold=KPOP.boss;sfx(boss?'finalblow':big?'killbig':'kill');
  const c=FIRE4H[3],n=8,rr=[KPOP.sp[b]];if(big)rr.push(KPOP.sp[b]*.55);for(const v of rr)for(let i=0;i<n;i++){const a=i*Math.PI/4+(v===rr[0]?0:Math.PI/8);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.5,c,s:big?.12:.09})}}
/* the shared creature hooks' kill: one that was alive before a hit and isn't after it just died */
function foeKillCheck(e,was){if(was&&!bogFoeLive(e)){const[x,y]=bogFoeAt(e);killPop(x,y,bogFoeR(e)>.55,!!foeP(e).view)}}
