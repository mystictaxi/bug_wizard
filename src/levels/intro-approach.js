// ---- the way in (played once): walk into the open great doors on the approach, the screen goes dark, and you stand inside the entrance hall
// with the front doors swinging shut behind you. From then on every new game starts inside (bw_inside); the front doors never open again.
const INN={t:0,shut:0},INN_OPEN=1.1,INN_FADE=.9,INN_SHUT=1.6;
function castleInside(){return false/* owner, Dec 7: every new game starts outside on the approach again (bw_inside is still written, no longer read) */}
/* outdoors (the approach, the courtyard): no hall reverb, the open air takes it away; a wind that rises and falls with the gusts bending the grass (WIND.g);
   and now and then a bug somewhere out in the grass, panned and never close: a dry rasping chirr (a run of short, tight ticks) or a skitter. Dry and uneasy, never sweet */
const AMB={w:null,wf:null,wg:null,t:3};
function ambOut(dt){if(!AC)return;const out=CYM&&state==='play'&&!STUDIO,now=AC.currentTime;if(verbWet)verbWet.gain.setTargetAtTime(CYM&&!(INN.t>0)?0:.38,now,INN.t>0?.08:.25);if(verbWetC)verbWetC.gain.setTargetAtTime(CRM&&state==='play'?.85:0,now,.25);/* the crypt's vault: every sound rings on long (owner, Dec 10) *//* in the doorway the hall's echo takes your steps */
  if(!AMB.w&&out){const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=350;f.Q.value=.7;const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=1100;const g=AC.createGain();g.gain.value=0;s.connect(f);f.connect(l);l.connect(g);g.connect(master);s.start();AMB.w=s;AMB.wf=f;AMB.wg=g}
  if(AMB.w){const gs=out?Math.min(1.5,WIND.g):0;/* lulls: now and then the wind drops away to almost nothing for a while */AMB.ln=(AMB.ln??6)-dt;if(AMB.ln<=0){const q=Math.random()<.35;AMB.lt=q?.06:.55+Math.random()*.45;AMB.ln=q?5+Math.random()*7:8+Math.random()*12}AMB.lv=(AMB.lv??1)+((AMB.lt??1)-(AMB.lv??1))*Math.min(1,dt*.35);AMB.wg.gain.setTargetAtTime(out?(.045+.12*gs)*AMB.lv:0,now,.5);AMB.wf.frequency.setTargetAtTime(240+gs*360+Math.sin(t*.6)*50,now,.6)}
  if(!out)return;AMB.t-=dt;if(AMB.t>0)return;AMB.t=2.5+Math.random()*6;const pan=Math.random()*1.6-.8;if(Math.random()<.65){chirr(pan,0);if(Math.random()<.5)chirr(pan,.45+Math.random()*.3)}else skitter(.04+Math.random()*.04,pan)}
function chirr(pan,dl){if(!AC||muted)return;const n=5+Math.floor(Math.random()*9),f=2400+Math.random()*2400,gap=.03+Math.random()*.035,v=.016+Math.random()*.018,t0=AC.currentTime+dl,p=AC.createStereoPanner?AC.createStereoPanner():null;if(p){p.pan.value=pan;p.connect(master)}
  for(let q=0;q<n;q++){const s=AC.createBufferSource();s.buffer=noiseBuf;const fl=AC.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f*(1+(Math.random()-.5)*.06);fl.Q.value=9;const g=AC.createGain(),ts=t0+q*gap;g.gain.setValueAtTime(0,ts);g.gain.linearRampToValueAtTime(v,ts+.004);g.gain.exponentialRampToValueAtTime(.0005,ts+.024);s.connect(fl);fl.connect(g);g.connect(p||master);s.start(ts,Math.random()*.5);s.stop(ts+.05)}}
function enterCastle(){if(INN.t>0||state!=='play')return;INN.t=1e-4;P.vx=P.vy=0;burnHeld=false;sfx('thud')}
function entryTick(dt){ambOut(dt);const f=document.getElementById('cartFade');
  if(INN.t>0){INN.t+=dt;P.vx=P.vy=0;INN.st=(INN.st||0)-dt;if(INN.st<=0){INN.st=.34;sfx.v=.8;sfx('step');sfx.v=undefined}/* your steps through the gap, ringing in the hall */const gd=doors.find(d=>d.st==='gate');if(gd){gd.open=Math.min(.15,INN.t/INN_OPEN*.15);const[mxT,gT]=gateGap(gd);P.x+=(mxT+gT/2-P.x)*Math.min(1,dt*5)}/* you edge into the gap of the open leaf */const fe=INN.t-INN_OPEN*.7;if(fe>0){P.y-=dt*1.2;if(f)f.style.opacity=Math.min(1,fe/INN_FADE).toFixed(3)}
    if(fe>=INN_FADE&&!INN.go){INN.go=1;setTimeout(()=>{const keep={hp:P.hp,max:P.max,armor:P.armor,amax:P.amax,b:charges,k:ALLK};try{localStorage.setItem('bw_inside','1')}catch(e){}
      window.APFORCE=0;window.CYFORCE=0;window.L1FORCE=1;if(/(^|[#&])approach\b/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);start();
      P.hp=keep.hp;P.max=keep.max;P.armor=keep.armor;P.amax=keep.amax;charges=keep.b;ALLK=keep.k;updBtns();
      const fd=doors.find(d=>d.st==='front');if(fd){fd.ajar=INN_SHUT;P.x=fd.x+fd.w/2;P.y=fd.y-1.6;camX=P.x;camY=P.y;P.d8=6}INN.t=0;INN.go=0;INN.shut=fd?1:0;INN.fade=1},0)}return}
  if(INN.fade>0){INN.fade=Math.max(0,INN.fade-dt/1.1);if(f)f.style.opacity=INN.fade.toFixed(3)}
  if(INN.shut){const fd=doors.find(d=>d.st==='front');introT=Math.max(introT,.2);if(!fd||fd.ajar<=0){INN.shut=0;sfx('thud');sfx('rumble');shake=Math.max(shake,.35);for(let q=0;q<14;q++)if(fd)parts.push({x:fd.x+Math.random()*fd.w,y:fd.y+.2,vx:rnd(-.6,.6),vy:rnd(-1.4,-.3),life:rnd(.5,1),c:'#5a5048',s:rnd(.05,.09)})}}}
function gateTick(dt){const g=GATE;if(!g)return;
  for(const k of g.k){if(solid[k])continue;mold[k]=Math.max(mold[k],.42);spore[k]=Math.max(spore[k],.32)}
  const tx=Math.floor(P.x),ty=Math.floor(P.y),inG=g.k.has(tx+ty*W)||(g.hall&&g.hall.has(tx,ty));
  if(inG&&!UP.mask&&state==='play'&&introT<=0&&!(deathT>0)){const a=dt*.8;if(P.armor>0)P.armor=Math.max(0,P.armor-a*1.5);else{P.hp-=a*.45;redA=Math.max(redA,.1)}
    g.coughT-=dt;if(g.coughT<=0){g.coughT=rnd(1.3,2.2);sfx('hurt');burst(P.x,P.y-.6,4,'#e090c8',1.2)}
    g.sayT-=dt;if(g.sayT<=0){g.sayT=9;txt(P.x,P.y-1,'The spores close your throat. The filter would hold them.','#ff6aa0',16)}if(P.hp<=0)gameOver()}
  if(g.gd&&P.key&&!g.open){const d=g.gd,cx=d.horiz?d.x+d.w/2:d.x+.5,cy=d.horiz?d.y+.5:d.y+d.w/2;if(Math.hypot(P.x-cx,P.y-cy)<1.7){g.open=1;g.endT=t+2.4;d.st=null;d.ajar=0;
    for(let q=0;q<d.w;q++){const k=d.horiz?d.x+q+d.y*W:d.x+(d.y+q)*W;solid[k]=0;blockOf[k]=-1}fieldDirty=true;sfx('thud');sfx('clang');shake=Math.max(shake,.15);P.key=false;txt(P.x,P.y-1,'The key turns. The bracing gives.','#c8c8e0',16)}}
  if(g.endT&&t>=g.endT){g.endT=0;endCard()}}
function endCard(){state='end';if(flameG)flameG.gain.value=0;if(rollG)rollG.gain.value=0;cartMenu(false);
  card.innerHTML=`<h1 style="color:#8a8a9a;text-shadow:none">The garden</h1><h2 style="color:#9a9aa8">Cold air through the doors. Something is still breathing out there.</h2><div class="note">End of the ground floor. The rest of the keep is not built yet.</div><div class="note" style="margin-top:14px"><a href="#" id="abandon" style="color:#8a94c8">Start over</a></div>`;
  setTimeout(()=>{const a=document.getElementById('abandon');if(a){a.onclick=e=>{e.preventDefault();e.stopPropagation();start(true)};a.addEventListener('pointerdown',e=>e.stopPropagation())}},0);setTimeout(()=>ov.classList.remove('hide'),900)}
function cartInit(){upLoad();upApply();P.armor=P.amax;P.carry={c:0,s:0};charges=3;
  /* right beside you at the start: on your right, side on (facing east) so you see all of it, you at its handles */const o0=cartStandOff(0),[x,y]=cartSpot(P.x+o0[0],P.y+o0[1],0);CART={x,y,a:0,f:0,d:0,v:0,held:false,relT:0,idleT:0,state:'ok',bank:{c:0,s:0},roll:0,work:0,unatt:0,thiefT:0,stolen:0,bank0:0,thieves:0,warned:false,wreck:null,got:{wheel:0,frame:0}};{const[hx,hy]=cartHand(CART);if(!isSolid(Math.floor(hx),Math.floor(hy))){P.x=hx;P.y=hy}}
  P.maskParts=0;P.key=false;P.part=null;P.deaths=0;deathT=0;P.cocoon=null;P.dieA=null;P.dieSw=null;P.sayDie=0;{const f=document.getElementById('cartFade');if(f)f.style.opacity='0'}cartMenu(false);LOOTT={};matSpots();gateInit();bossSnap()}
