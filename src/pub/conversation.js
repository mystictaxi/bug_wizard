// ===== the conversation: once it starts the screen is theirs, waist up, lit by the candle; at any moment the hand may go for the knife.
// Phases (PUB.ph): talk, choose (after an exchange), tell (the hand drifting to the knife), wind (the pink glint), swing (block now), parry, counter,
// jswing (his blow), blocked (they caught it), cards (the draw that decides a blow), outcome, dying, flee, back (backing off), lose
// the wall behind whoever he talks to: the nearest wall to them in the room, and what stands on that stretch (a window, a fireplace), placed by its offset along the wall
function pWallFor(sx,sy){if(!WALLT)buildWallTex();const tex=WALLT.getContext('2d').getImageData(0,0,64,64).data,isW=k=>solid[k]===1||solid[k]===6;let best=null;
  for(let j=Math.floor(sy)-9;j<=Math.floor(sy)+9;j++)for(let i=Math.floor(sx)-9;i<=Math.floor(sx)+9;i++){if(i<0||j<0||i>=W||j>=H||!isW(i+j*W))continue;const d=Math.hypot(i+.5-sx,j+.5-sy);if(!best||d<best.d)best={i,j,d}}
  const R={tex,ox:0,win:null,hearth:null};if(!best)return R;const dx=best.i+.5-sx,dy=best.j+.5-sy,side=Math.abs(dy)>=Math.abs(dx)?(dy<0?0:2):(dx<0?3:1);// 0 north 1 east 2 south 3 west
  const along=(x,y)=>side===0?x-sx:side===2?sx-x:side===3?sy-y:y-sy,PX=70;// portrait px per tile, left to right as he sees it
  R.ox=Math.round(((side%2?sy:sx)*16)%64);
  const onWall=(x,y)=>side%2?Math.abs(x-(best.i+.5))<1.6:Math.abs(y-(best.j+.5))<1.6;
  for(const h of hearths)if(onWall(h.x,h.y)){const a=along(h.x,h.y)*PX;if(Math.abs(a)<PW*.75){R.hearth={x:PW/2+a,w:(h.w||2)*PX*.55};break}}
  for(const q of decor)if(q.kind==='window'&&onWall(q.x,q.y)){const a=along(q.x,q.y)*PX;if(Math.abs(a)<PW*.75){R.win={x:PW/2+a,w:Math.min(54,(q.w||2)*10),y0:4,y1:PH*.55,cl:(q.cl||[44,72,52]).map(v=>v*.7)};break}}
  return R}
function pEnter(){const U=PUB;PWALL=pWallFor(U.local.x,U.local.y);U.st='port';U.view='port';U.fade=1;U.fadeTo=0;U.mood='calm';U.emood=null;U.moodT=0;U.lastMood='calm';U.jMood='calm';U.lp='rest';U.lpk=0;U.guardT=0;U.wounds=[];U.disarmed=false;U.fought=false;
  U.cards=null;U.sparks=[];U.blinkT=2.5;U.sched=0;U.anger=0;U.mainAt=0;U.jflash=0;U.pflash=0;U.rolledN=-1;U.threatDone=0;U.begging=0;U.opts=null;U.sel=0;
  pSay(TALK.pub.map((l,i)=>({...l,mi:i})),pPortEnd)}
function pSay(lines,next){const U=PUB;U.ph='talk';U.pt=0;U.lines=lines;U.line=0;U.tp=0;U.next=next;U.T=0;U.lineN=(U.lineN||0)+1}
function pPh(ph){PUB.ph=ph;PUB.pt=0}
function pCanAtk(){const U=PUB,L=U.local;return U.view==='port'&&L.alive&&!U.disarmed&&!U.begging}
function pMood(){const U=PUB,L=U.local;if(!L.alive)return'dead';if(U.moodT>0&&U.emood)return U.emood;const ln=pubLine();if(ln&&ln.who==='local'&&ln.mood)return ln.mood;
  return U.disarmed?'afraid':L.hp<ENC.hp.local?'pain':U.lastMood||'calm'}
function pRest(){const U=PUB;return U.begging?'beg':U.local.hp<ENC.hp.local&&!U.disarmed?'hurt':'rest'}
function pAttack(lead){const U=PUB;U.lead=lead??rnd(ENC.swing.drift[0],ENC.swing.drift[1])*(1+STATS.comp*ENC.swing.perComp);U.sched=0;pPh('tell')}
function pSparks(x,y,n){for(let q=0;q<n;q++)PUB.sparks.push({x,y,vx:rnd(-40,40),vy:rnd(-50,10),life:rnd(.15,.4),c:Math.random()<.5?'#fff0e0':'#d0507a'})}
function pParry(){const U=PUB;statGain('comp',ENC.gain.block);pubSfx('clang');U.fought=true;U.shake=.2;pSparks(48,30,14);
  if(Math.random()<ENC.disarm){U.disarmed=true;U.emood='afraid';pubSfx('tink')}else U.emood='angry';U.moodT=1.4;pPh('parry')}
function pJSwing(deck,sure){const U=PUB;U.jdeck=deck;U.jsure=sure;U.fought=true;U.guardT=0;pubSfx('slash');pPh('jswing')}
function pGuardOdds(){const m=pMood();return clamp(TALK.who.local.guard+(ENC.guardOdds[m]||0),0,ENC.guardOdds.max)}
function pJResolve(){const U=PUB;if(!U.jsure&&!U.disarmed&&!U.begging&&Math.random()<pGuardOdds()){pubSfx('clang');pSparks(40,27,12);U.emood='angry';U.moodT=1.2;U.shake=.15;pPh('blocked');return}pCards(U.jdeck)}
function pDeck(kind){const D=ENC.decks,b={...D[kind]};
  if(kind==='them'){const s=Math.min(D.maxBonus,Math.floor(STATS.comp*D.perCompSafe));for(let q=0;q<s;q++){if(b.fatal>0){b.fatal--;b.miss++}else if(b.wound>1){b.wound--;b.miss++}}}
  else b.fatal+=Math.min(D.maxBonus,Math.floor(STATS.ruth*D.perRuthFatal));
  const out=[];for(const k of['miss','graze','wound','fatal'])for(let q=0;q<b[k];q++)out.push(k);return out}
function pCards(kind){const U=PUB,deck=pDeck(kind);let pick=(Math.random()*deck.length)|0;if(window.PUBCARD&&deck.includes(window.PUBCARD))pick=deck.indexOf(window.PUBCARD);
  U.cards={deck,pick,T:0,fast:0,at:kind==='them'?'joryn':'local'};pubSfx('tick');pPh('cards')}
function pOutcome(){const U=PUB,C=U.cards,res=C.deck[C.pick],L=U.local;U.res=res;pPh('outcome');
  if(C.at==='local'){if(res==='miss'){U.emood='angry';U.moodT=1.5;pubSfx('tink');U.lastHit=null}
    else{L.hp=res==='fatal'?0:L.hp-ENC.hurt.local[res];U.pflash=1;U.shake=.3;pubSfx(res==='fatal'?'thud':'slash');U.lastHit='local';U.lp='hit';
      if(res!=='fatal')U.wounds.push(res==='graze'&&Math.random()<.5?{x:rnd(34,44),y:rnd(18,22),s:1.1,f:1}:{x:rnd(34,47),y:rnd(38,46),s:res==='wound'?2.6:1.4});U.emood='pain';U.moodT=2}}
  else{if(res==='miss'){pubSfx('tink');U.lastHit=null}else{P.hp=Math.max(0,P.hp-(res==='fatal'?99:ENC.hurt.joryn[res]));U.jflash=1;U.shake=.5;pubSfx('hurt');U.lastHit='joryn'}}}
function pAfterOutcome(){const U=PUB,L=U.local;U.cards=null;if(L.hp<=0){L.alive=false;pPh('dying');return}if(P.hp<=0){U.fadeTo=1;pPh('lose');return}
  if(L.hp<=ENC.flee.hp&&pubTemper()<ENC.flee.temper&&Math.random()<ENC.flee.odds){pPh('flee');return}pAfter()}
// after an exchange: back to talk, with a choice
function pAfter(calm){const U=PUB,L=U.local;U.lines=null;if(!calm)U.anger=(U.anger||0)+1;const up=L.hp<ENC.hp.local||U.disarmed||U.lastHit==='local';
  U.opts=[['talk',TALK.ui.talk]];if(up&&!U.threatDone)U.opts.push(['threaten',TALK.ui.threaten]);U.opts.push(['leave',TALK.ui.leave]);U.sel=0;pPh('choose')}
function pChoose(i){const U=PUB,L=U.local,o=U.opts&&U.opts[i];if(!o)return;U.opts=null;const k=o[0];
  if(k==='talk'){const st=U.disarmed?'disarmed':L.hp<ENC.hp.local?'hurt':P.hp<P.max/2?'joryn':'ok';pSay(TALK.resume[st].concat(TALK.pub.slice(U.mainAt).map((l,j)=>({...l,mi:U.mainAt+j}))),pPortEnd)}
  else if(k==='threaten'){U.jMood='hard';pSay(TALK.threaten.say,pThreat)}
  else if(k==='leave')pSay(TALK.leave,()=>{if(U.fought&&pCanAtk()&&Math.random()<ENC.leaveAtk.base+pubTemper()*ENC.leaveAtk.perTemper)pAttack();else pPortEnd()});
  else if(k==='take'){STATS.got=(STATS.got||[]).concat([{what:TALK.offer,from:'local',at:'pub',t:Date.now()}]);statGain('ruth',ENC.gain.take);pSay(TALK.take,()=>pPh('back'))}
  else if(k==='spare'){statGain('ruth',ENC.gain.spare);pSay(TALK.spare,()=>pPh('back'))}}
function pThreat(){const U=PUB,L=U.local,T=ENC.threat,hurt=L.hp<ENC.hp.local,p=T.base+STATS.intim*T.perIntim+(hurt?T.hurt:0)+(U.disarmed?T.disarmed:0)-pubTemper()*T.perTemper;U.threatDone=1;
  if(Math.random()<p){statGain('intim',ENC.gain.threaten);if(Math.random()<T.help)pSay(TALK.threaten.help,()=>pAfter(true));
    else{U.begging=1;pSay(TALK.threaten.beg,()=>{U.opts=[['take',TALK.ui.take],['spare',TALK.ui.spare]];U.sel=0;pPh('choose')})}}
  else{U.anger=(U.anger||0)+2;pSay(TALK.threaten.defy,()=>{if(pCanAtk()&&Math.random()<T.lash)pAttack(.3);else pAfter()})}}
function pPortEnd(){const U=PUB;U.view='room';U.fade=1;U.fadeTo=0;U.lines=null;pubEnd()}
function pToRoom(kind){const U=PUB,L=U.local;U.view='room';U.fade=1;U.fadeTo=0;U.lines=null;U.st='after';
  if(kind==='kill'){L.alive=false;L.pose='dead';statGain('ruth',ENC.gain.killRuth);statGain('intim',ENC.gain.killIntim);statGain('kills',1);pubSay(TALK.after.kill,pubEnd)}
  else if(kind==='run'){L.pose='stand';L.wp=[[L.x,15.6],[23,15.6],PUBSPOT.door];L.leaving=1;pubSay(TALK.after.run,pubEnd)}
  else if(kind==='back'){L.pose='stand';L.wp=[[L.x,15.6],[23,15.6],PUBSPOT.door];L.leaving=1;pubEnd()}
  else if(kind==='lose'){U.st='lose';U.T=0;U.fade=1;U.fadeTo=1;U.hpOut=1;STATS.taken=(STATS.taken||[]).concat([{what:TALK.taken,by:'local',at:'pub',t:Date.now()}]);statsSave()}}
function pubEnd(){PUB.st='end';PUB.T=0;const L=PUB.local;if(L.alive&&!L.leaving&&!L.gone){L.wp=[[15.2,13.9],[13.5,13.6],PUBSPOT.counter];L.back=1}}
// input: 'any' (advance), 'enter', 'strike', 'block', 'up', 'down', 'c0'..'c2' (a choice)
function pAct(kind){const U=PUB,ph=U.ph,L=U.local;
  if(kind==='block'){if(U.guardT>0||!L.alive)return;U.guardT=ENC.talk.early;if(ph==='swing'){pParry();return}if(ph==='talk'||ph==='choose'){U.emood='wary';U.moodT=1.6}return}// guarding at nothing: they notice
  if(kind==='strike'){if(!L.alive)return;
    if(ph==='talk'||ph==='choose'){const sneak=!U.fought&&/^(calm|sly)$/.test(pMood());if(!U.fought)statGain('ruth',ENC.gain.strikeFirst);pJSwing(sneak?'sneak':'jory',U.begging);return}
    if(ph==='tell'||ph==='wind'){pJSwing('jory',true);return}// he sees the hand go and gets there first: no time for them to block
    if(ph==='counter'){pJSwing('counter',true);return}return}
  if(ph==='choose'){const n=U.opts.length;if(kind==='up')U.sel=(U.sel+n-1)%n;else if(kind==='down')U.sel=(U.sel+1)%n;else if(kind==='enter')pChoose(U.sel);else if(/^c\d$/.test(kind))pChoose(+kind[1]);return}
  if(ph==='talk')pubAdvance();else if(ph==='cards')U.cards.fast=1}
function pubAct(kind){if(!PUB)return;if(PUB.st==='port'){pAct(kind);return}if((PUB.st==='talk'||PUB.st==='after')&&kind!=='strike'&&kind!=='block')pubAdvance()}
function pTick(dt){const U=PUB;U.pt+=dt;U.guardT=Math.max(0,U.guardT-dt);U.moodT=Math.max(0,U.moodT-dt);U.jflash=Math.max(0,U.jflash-dt*2.5);U.pflash=Math.max(0,U.pflash-dt*3);
  U.blinkT-=dt;if(U.blinkT<-.13)U.blinkT=rnd(2,5);for(const s of U.sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=90*dt;s.life-=dt}U.sparks=U.sparks.filter(s=>s.life>0);
  const ph=U.ph,can=pCanAtk();
  if(ph==='talk'||ph==='choose'){if(U.lp!=='hit'||U.pt>.4){U.lp=pRest();U.lpk=0}
    const ln=pubLine();if(U.lines&&U.rolledN!==U.lineN){U.rolledN=U.lineN;if(ln){if(ln.mi!=null)U.mainAt=ln.mi+1;if(ln.who==='local'&&ln.mood)U.lastMood=ln.mood;if(ln.who==='joryn')U.jMood=ln.mood||'calm';
      if(ln.tense&&ln.who!=='joryn'&&can&&Math.random()<(U.hot?1:attackOdds(pubTemper())))U.sched=rnd(ENC.talk.sched[0],ENC.talk.sched[1])}}
    if(U.sched>0&&can){U.sched-=dt;if(U.sched<=0){pAttack();return}}
    if(can){let r=U.hot?ENC.talk.hot:attackOdds(pubTemper())*ENC.talk.hazard;if(pMood()==='angry')r*=ENC.talk.angry;if(ln&&ln.tense)r*=ENC.talk.tense;if(Math.random()<r*dt)pAttack()}}
  else if(ph==='tell'){U.lp='drift';U.lpk=Math.min(1,U.pt/U.lead);if(U.pt>=U.lead){pubSfx('tink');pPh('wind')}}
  else if(ph==='wind'){U.lp='wind';U.lpk=Math.min(1,U.pt/ENC.swing.wind);if(U.pt>=ENC.swing.wind){U.win=blockWin();pPh('swing')}}
  else if(ph==='swing'){U.lp='swing';U.lpk=Math.min(1,U.pt/U.win);if(U.pt>=U.win){U.fought=true;pubSfx('slash');pCards('them')}}
  else if(ph==='parry'){U.lp='recoil';if(U.pt>=.35)pPh('counter')}
  else if(ph==='counter'){U.lp='recoil';if(U.pt>=ENC.counterT)pAfter()}
  else if(ph==='jswing'){if(U.pt>=.22)pJResolve()}
  else if(ph==='blocked'){U.lp='guard';if(U.pt>=.45){if(pCanAtk()&&Math.random()<ENC.riposte*pubTemper())pAttack(.25);else pAfter()}}
  else if(ph==='cards'){const C=U.cards;C.T+=dt*(C.fast?2.5:1);if(C.T>=2.05)pOutcome()}
  else if(ph==='outcome'){if(U.pt>=.6)pAfterOutcome()}
  else if(ph==='dying'){U.lp='dead';U.lpk=Math.min(1,U.pt/1.1);if(U.pt>=1.6)pToRoom('kill')}
  else if(ph==='flee'){U.lp='flee';U.lpk=Math.min(1,U.pt/.8);if(U.pt>=1.1)pToRoom('run')}
  else if(ph==='back'){U.lp='back';U.lpk=Math.min(1,U.pt);if(U.pt>=1.2)pToRoom('back')}
  else if(ph==='lose'){if(U.pt>=.6)pToRoom('lose')}}
// Joryn's small portrait in the box, by mood, lit like the big one: the hearth's rim down his right side, the candle's flicker
const JFC={};function jFace(mood){if(JFC[mood])return JFC[mood];const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.drawImage(faceCan('joryn'),0,0);const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  if(mood==='hard'){R(11,9,4,1,'#000');R(17,9,4,1,'#000');R(12,13,8,1,TALK_PAL.k)}
  if(mood==='hurt'){R(12,10,3,1,TALK_PAL.S);R(17,10,3,1,TALK_PAL.S);R(13,17,6,1,'#7a6e62');R(20,7,1,5,'#7a2038');R(19,12,1,2,'#7a2038')}
  const d=g.getImageData(0,0,32,32).data,bg=[11,14,38],rim=[];for(let y=0;y<32;y++)for(let x=0;x<31;x++){const i=(x+y*32)*4,j=i+4,isbg=o=>Math.abs(d[o]-bg[0])<3&&Math.abs(d[o+1]-bg[1])<3&&Math.abs(d[o+2]-bg[2])<3;if(!isbg(i)&&isbg(j))rim.push([x,y])}
  return JFC[mood]={c,rim}}
function pDrawCards(g,C,cx,cy,cu,P_,ph){const n=C.deck.length,T=C.T,cw=12*cu,chh=16*cu,gap=Math.min(cw+3*cu,Math.round(cw*.9)+cu*2),mid=(n-1)/2,them=C.at==='joryn';
  const card=(x,y,sx,face,k,raise)=>{const w=Math.max(1,Math.round(cw*sx)),x0=Math.round(x-w/2),y0=Math.round(y-chh/2);g.fillStyle='#000';g.fillRect(x0-cu,y0-cu,w+2*cu,chh+2*cu);
    if(!face){g.fillStyle=P_.b;g.fillRect(x0,y0,w,chh);g.fillStyle=P_.B;for(let b=2;b<16;b+=3)for(let a=(b%2)+1;a<12;a+=3)if(a*cu<w-cu)g.fillRect(x0+Math.round(a*cu*sx),y0+b*cu,cu,cu);g.fillStyle=them?P_.r:P_.P;g.fillRect(x0,y0,w,cu);g.fillRect(x0,y0+chh-cu,w,cu);return}
    g.fillStyle=them?P_.r:P_.P;g.fillRect(x0,y0,w,chh);g.fillStyle='#0e0a14';g.fillRect(x0+cu,y0+cu,w-2*cu,chh-2*cu);if(sx<.5)return;const ix=x0+Math.round(w/2),iy=y0+Math.round(chh/2),R=(a,b,ww,hh,col)=>{g.fillStyle=col;g.fillRect(ix+a*cu,iy+b*cu,ww*cu,hh*cu)};
    if(k==='miss'){R(-2,0,4,1,P_.P)}else if(k==='graze'){for(let q=-3;q<=3;q++)R(q,-q,1,1,P_.r)}else if(k==='wound'){R(-2,-2,4,4,P_.r);R(-1,-3,2,1,P_.r);R(-2,2,1,2,P_.r);R(1,2,1,3,P_.r)}
    else{R(-3,-3,6,5,P_.w);R(-2,-1,1,2,'#000');R(1,-1,1,2,'#000');R(-2,2,4,1,P_.w);R(-2,3,1,1,P_.w);R(0,3,1,1,P_.w)}};
  const pos=i=>[cx+(i-mid)*gap,cy+Math.abs(i-mid)*cu*1.3];
  if(T<.6){for(let i=0;i<n;i++)if(T>i*.04){const[x,y]=pos(i);card(x,y,1,1,C.deck[i])}}
  else if(T<.75){const q=(T-.6)/.15,sx=Math.abs(Math.cos(q*Math.PI));for(let i=0;i<n;i++){const[x,y]=pos(i);card(x,y,sx,q<.5,C.deck[i])}}
  else if(T<1){const q=(T-.75)/.25,e=q*q*(3-2*q);const order=[...Array(n).keys()].filter(i=>i!==C.pick).concat([C.pick]);for(const i of order){const[x,y]=pos(i);card(x+(cx-x)*e,y+(cy-y)*e,1,0)}}
  else{for(let i=0;i<Math.min(4,n-1);i++)card(cx+i*cu*.5,cy+i*cu*.5,1,0);const q=Math.min(1,(T-1)/.35),y=cy-q*18*cu,sx=T<1.35?Math.abs(Math.cos(q*Math.PI)):1,face=q>.5||T>=1.35;card(cx,y,sx,face,C.deck[C.pick]);
    if(T>=1.35||ph==='outcome'){const k=C.deck[C.pick],lab=TALK.cards[k],U2=Math.max(1,Math.round(cu*.75)),lw=(lab.length*6-1)*U2;tText(g,lab,Math.round(cx-lw/2),Math.round(y-chh/2-5*cu-7*U2),U2,k==='miss'?P_.P:k==='graze'?P_.w:P_.r)}}}
// ---- per frame
function pubMove(dt){if(!PUB||PUB.hideP||!PUB.wp)return[0,0];const w=PUB.wp[0];if(!w)return[0,0];const dx=w[0]-P.x,dy=w[1]-P.y,d=Math.hypot(dx,dy);if(d<.15){PUB.wp.shift();return[0,0]}return[dx/d*.62,dy/d*.62]}
function pubTick(dt){const U=PUB;if(!U||window.PUBFREEZE&&!pubTick.man)return;mites.length=0;wallBugs.length=0;/* nothing crawls in the pub */if(U.hideP){if(U.slump){P.x=PUBSPOT.slump[0];P.y=PUBSPOT.slump[1]}else{P.x=PUBSPOT.chair[0]+.5;P.y=PUBSPOT.chair[1]+.5}P.vx=P.vy=0}U.T+=dt;U.poseT-=dt;U.flash=Math.max(0,U.flash-dt*2);U.shake=Math.max(0,U.shake-dt*2);if(U.poseT<=0&&U.pose!=='idle'&&!/^mask/.test(U.pose))U.pose='idle';
  U.fade+=(U.fadeTo-U.fade)*Math.min(1,dt*(U.fadeTo>U.fade?3:1.6));
  // the pipe: a slow pull every few seconds, the ember glows, then smoke drifts up and away
  if(U.hideP&&!U.masked&&!U.slump){U.puffT-=dt;if(U.puffT<=0){U.puffT=rnd(3.5,6);U.ember=1}U.ember=Math.max(0,U.ember-dt*.7);if(U.ember>.3&&Math.random()<dt*6)U.smoke.push({x:P.x+.32,y:P.y,z:1.25,vx:rnd(.05,.2),vz:rnd(.25,.4),life:rnd(1.6,2.6),l0:2.4})}
  for(const s of U.smoke){s.x+=s.vx*dt;s.z+=s.vz*dt;s.vx+=Math.sin(t*1.3+s.z*3)*.04*dt;s.life-=dt}U.smoke=U.smoke.filter(s=>s.life>0);
  // the local walks his waypoints
  const L=U.local;L.flash=Math.max(0,L.flash-dt);L.poseT=(L.poseT||0)-dt;if(L.poseT<=0&&L.pose==='strike')L.pose='stand';
  if(L.wp&&L.wp.length&&L.alive&&!L.gone){const w=L.wp[0],dx=w[0]-L.x,dy=w[1]-L.y,d=Math.hypot(dx,dy),sp=L.leaving&&!U.lines?2.6:1.5;if(d<.06){L.wp.shift();if(!L.wp.length){if(L.leaving){L.gone=true}L.pose='stand';L.f8=0;L.flip=L.back?true:false}}
    else{const s=Math.min(d,sp*dt);L.x+=dx/d*s;L.y+=dy/d*s;if(Math.abs(dx)>.05)L.flip=dx<0;L.walk+=dt*sp*2.6;L.f8=Math.floor(L.walk*2)%8;if(L.f8%4===0&&L.lastStep!==Math.floor(L.walk*2)){L.lastStep=Math.floor(L.walk*2);pubSfx('step')}}}
  if(U.st==='intro'){U.fadeTo=0;if(U.T>2.4){U.st='walk';U.T=0}}
  else if(U.st==='walk'){if(!L.wp.length){L.flip=false;pEnter()}}
  if(U.lines){const ln=pubLine();if(ln){const full=ln.text.length,was=Math.floor(U.tp);U.tp=Math.min(full,U.tp+dt*ENC.typeCps);if(Math.floor(U.tp)!==was&&Math.floor(U.tp)%2===0&&U.tp<full)pubBlip();
}}
  if(U.st==='port')pTick(dt);
  if(U.st==='lose'){if(U.T>1.1&&!U.slump){U.slump=true;U.kit=false;L.gone=true;const[sx,sy]=PUBSPOT.slump;P.x=sx;P.y=sy;camX=P.x;camY=P.y;U.fadeTo=0;U.hpOut=Math.max(1,P.hp=1)}if(U.slump&&U.T>2.6&&!U.lines){U.st='after';pubSay(TALK.after.lose,pubEnd)}}
  if(U.st==='end'){if(U.T>.4&&U.pose==='idle'&&!U.masked){U.pose='mask1';U.poseT=0;pubSfx('tick')}if(U.pose==='mask1'&&U.T>1.3){U.pose='masked';U.masked=true;pubSfx('cartscuff')}
    if(U.masked&&U.T>2.3&&U.hideP){U.hideP=false;U.kit=false;U.pose='idle';if(U.slump){P.x=PUBSPOT.slump[0];P.y=PUBSPOT.slump[1]-.3;U.wp=[[25.2,15],PUBSPOT.door]}else{P.y=PUBSPOT.chair[1]-.15;U.wp=[[21.5,12.8],[21.6,15.2],[24.5,15],PUBSPOT.door]}}
    if(!U.hideP&&P.x>27.2)U.fadeTo=1;if(!U.hideP&&U.fadeTo===1&&U.fade>.97){pubLeave();return}}
  // camera: frame the table (and the local), in the band between the top bar and the box
  {const bx=pubBoxH()/TS,tb=pubTopH()/TS;let fx=P.x,fy=P.y;if(U.hideP&&!U.slump&&!L.gone){fx=(P.x+L.x)/2;fy=(P.y+L.y)/2}const ty=fy+(bx-tb)/2-.4;camX+=(fx-camX)*Math.min(1,dt*3);camY+=(ty-camY)*Math.min(1,dt*3);if(U.shake>0){camX+=rnd(-1,1)*U.shake*.08;camY+=rnd(-1,1)*U.shake*.08}}}
// the figures, queued in the wall pass at their own rows (depth rule)
function pubStudioQueue(){const S=STUDIO,k=S.subj,an=S.anim,x=(S.cx|0)+.5,y=(S.cy|0)+.5,flip=Math.cos(S.ang*Math.PI/180)<-.01;let f;
  if(k==='pubjoryn')f=()=>withFrontAt(x,y,()=>pubBlit(jorynSeatArt(an,an==='idle'?.5+.5*Math.sin(t*2):0),x,y,15,20,{cold:0}));
  else if(k==='pubslump')f=()=>pubBlit(jorynSlumpArt(an==='masked'),x,y,11,13,{cold:0});
  else if(k==='publocal'){const w=an==='walk';f=()=>pubBlit(localArt(w?'stand':an,w&&!S.pause?((t*8)|0)%8:0,flip),x,y,flip?13:10,26,{})}
  else if(k==='pubdrinker')f=()=>withFrontAt(x,y-.15,()=>pubBlit(drinkerArt(an==='b'?1:0),x,y-.15,8,17,{cold:.06}));
  else if(k==='pubkit')f=()=>pubBlit(jorynKitArt(),x,y,5,19,{cold:0});
  if(f)draw.dq.push([depthRow(x,y),f,x,y])}
function pubQueue(){const U=PUB;if(!U)return;const L=U.local,F=null;
  if(U.hideP){const x=P.x,y=P.y;draw.dq.push([depthRow(x,y),()=>{if(U.slump){pubBlit(jorynSlumpArt(U.masked),x,y,11,13,{flash:U.flash,cold:0})}else withFrontAt(x,y,()=>pubBlit(jorynSeatArt(U.pose,U.ember),x,y,15,20,{flash:U.flash,cold:0}));
      if(!U.slump){const[tx,ty]=PUBSPOT.table;if(!U.masked&&U.pose!=='mask1')pubBlit(maskArt(),tx+1.15,ty+.55,4,3,{cold:.3,z:10});pubBlit(mugArt(),tx+2.05,ty+.75,1,3,{cold:.3,z:10})}
      pubSmoke()},x,y])}
  if(U.kit){const[kx,ky]=PUBSPOT.kit;draw.dq.push([depthRow(kx,ky),()=>pubBlit(jorynKitArt(),kx,ky,5,19,{cold:0}),kx,ky])}
  for(const[cx,cy]of PUBSPOT.candles)draw.dq.push([depthRow(cx,cy),()=>{pubBlit(candleArt(),cx,cy,1,6,{cold:.1,z:10})},cx,cy]);
  for(const[i,[dx,dy]]of PUBSPOT.drink.entries()){const x=dx+.5,y=dy+.35;draw.dq.push([depthRow(x,y),()=>withFrontAt(x,y,()=>pubBlit(drinkerArt(i),x,y,8,17,{cold:.06})),x,y])}
  if(!L.gone){const tell=F&&(F.ph==='tell'||F.ph==='win'),ol=tell?TALK_PAL.r:null,oa=tell?(F.ph==='win'?1:(F.T<.18?1:.55+.25*Math.sin(t*30))):0;
    draw.dq.push([depthRow(L.x,L.y),()=>{const flip=L.flip;withFrontAt(L.x,L.y,()=>{const[dx,dy,u]=pubBlit(localArt(L.pose,L.wp&&L.wp.length?L.f8:0,flip),L.x,L.y,flip?13:10,26,{outline:ol,oa,flash:L.flash});
      if(tell&&L.pose==='windup'){/* the glint on the blade: the tell */const gx=dx+(flip?13-1:11)*u,gy=dy+3*u;ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(208,80,122,${oa})`;for(const[a,b]of[[0,-1],[0,1],[-1,0],[1,0]])ctx.fillRect(gx+a*u,gy+b*u,u,u);ctx.fillStyle=`rgba(240,216,224,${oa})`;ctx.fillRect(gx,gy,u,u);ctx.restore()}})},L.x,L.y])}}
function pubSmoke(){const U=PUB,u=Math.max(1,Math.round(TS/16));ctx.save();for(const s of U.smoke){const a=Math.min(1,s.life/s.l0*1.6)*.32,sz=u*(1+Math.round((s.l0-s.life)*1.2));ctx.fillStyle=`rgba(${ASH_SC.join(',')},${a.toFixed(3)})`;ctx.fillRect(Math.round(X(s.x)/u)*u-sz/2,Math.round((Y(s.y)-s.z*TS)/u)*u,sz,sz)}ctx.restore()}

