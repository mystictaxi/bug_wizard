// ---------- update ----------
/* the look-only effects already in the air: sparks, smoke, hearth embers, rings, rubble, scorch marks, floating words. Nothing here touches play */
function fxTick(dt){
  for(const w of rings){w.r+=(w.slow?6:11)*dt;w.life-=dt}rings=rings.filter(w=>w.life>0);
  for(const b of booms)b.t+=dt;booms=booms.filter(b=>b.t<.8);for(const d of debris){d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vz-=20*dt;d.spin+=dt*12;if(d.z<0){d.z=0;d.vz*=-.35;d.vx*=.5;d.vy*=.5}d.life-=dt}debris=debris.filter(d=>d.life>0);
  for(const c of scorch)c.life-=dt;scorch=scorch.filter(c=>c.life>0);for(const c of cracks)c.life-=dt;cracks=cracks.filter(c=>c.life>0);burrows=burrows.filter(h=>t<h.t1+HOLE_SHUT);flashA=Math.max(0,flashA-dt*2.5);redA=Math.max(0,redA-dt*1.2);
  for(const hh of hearths)if(hh.lit&&Math.random()<.5)parts.push({x:hh.x+rnd(-.5,.5),y:hh.y+rnd(-.2,.2),vx:rnd(-.3,.3),vy:-rnd(.4,1),life:.5,c:Math.random()<.5?'#ffb040':'#ff6a2a',s:.09});
  for(const p of parts){if(p.wind){/* a spore: rises slowly and rides the wind, wobbling like dandelion fluff */p.ph=(p.ph||0)+dt*2.3;p.vx+=(windAt(p.x,p.y)*.75+Math.sin(p.ph)*.25-p.vx)*Math.min(1,dt*1.5);p.vy+=(-.32+Math.cos(p.ph*.8)*.12-p.vy)*Math.min(1,dt*2);p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;p.life-=dt}parts=parts.filter(p=>p.life>0);
  for(const f of fog){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92;f.r+=dt*(f.smoke?.7:1.3);f.life-=dt}fog=fog.filter(f=>f.life>0);
  for(const x of texts){x.y-=dt*.9;x.life-=dt}texts=texts.filter(x=>x.life>0);for(const f of feed)f.life-=dt;feed=feed.filter(f=>f.life>0);}
/* a talk box is open, or a scene holds the camera: play holds still (no creatures, no attacks, no walking away) and everything ambient runs on: music and outdoor sound, the wind
   and all it moves (plants, leaves, mist), dust in the air, rain, things adrift, and the effects above. A new ambient effect ticked from update goes in ambTick, and so runs
   under every talk box and scene */
function ambTick(dt){updMusic(dt);ambOut(dt);updDust(dt);if(gard)gardenTick(dt,1);bogRain(dt);gBonesTick(dt);cryptFlotTick(dt);fxTick(dt)}
function talkTick(dt){pmNpcTick(dt);P.vx=P.vy=0;/* standing: nothing drifts or trails as if he were still walking */shake=Math.max(0,shake-dt);ambTick(dt)}
function update(dt){t+=dt;if(!WK.tried&&state==='play'&&!DTR.on&&(CGM&&bogTowers.length&&!WK.maps.tower||TWM&&!WK.maps.bog)){WK.tried=1;wkPrebuild()}/* the bog's tower: its inside built once, kept ready (world-keep.js) */zoomTick();if(typeof PMT!=='undefined'&&PMT.o){talkTick(dt);return}if(dfCine&&!CGM)dfCine=null;{const sc=BF&&BF.cine?bfCine:nestCine?nestCineTick:skCine?skCineTick:dfCine?dfCineTick:chCine?chCineTick:bwCine?bwCineTick:null;if(sc){ambTick(dt);sc(dt);return}}
  guardTick();/* what a blow the shield stopped did to him (player/shield.js) */dtrTick(dt);/* going through a door to another map */
  beatT+=dt;if(beatT>=BEAT){beatT-=BEAT;onBeat()}pulse=Math.max(0,pulse-dt*3);shake=Math.max(0,shake-dt);

  if(bait){bait.life-=dt;if(bait.life<=0){bait=null;baitCd=BAIT_CD;updBtns()}}else if(baitCd>0){const was=Math.ceil(baitCd);baitCd=Math.max(0,baitCd-dt);if(Math.ceil(baitCd)!==was)updBtns()}
  {const k=tileX(P.x)+tileY(P.y)*W;if(k!==fieldKey||fieldDirty||(ghouls.length&&!fieldPS)){fieldKey=k;fieldDirty=false;buildField(fieldP,tileX(P.x),tileY(P.y));buildFieldH(fieldPH,tileX(P.x),tileY(P.y));if(ghouls.length)buildFieldS(tileX(P.x),tileY(P.y))}}
  // player
  let ix=0,iy=0;if(keys.has('a')||keys.has('arrowleft'))ix--;if(keys.has('d')||keys.has('arrowright'))ix++;if(keys.has('w')||keys.has('arrowup'))iy--;if(keys.has('s')||keys.has('arrowdown'))iy++;
  if(joy){const jx=joy.x-joy.sx,jy=joy.y-joy.sy,l=Math.hypot(jx,jy);if(l>6){const k=Math.min(1,l/50);ix=jx/l*k;iy=jy/l*k}}
  if(PAD.on&&(PAD.ix||PAD.iy)){ix=PAD.ix;iy=PAD.iy}/* game controller's left stick (src/ui/gamepad.js) */
  {const r=tiltInput(ix,iy);ix=r[0];iy=r[1]}/* free look: the stick is the camera's way round */if(window.BOT){const b=window.BOT(dt);if(b){ix=b[0];iy=b[1]}}if(PUBM&&PUB){[ix,iy]=pubMove(dt)}/* the pub: no control, the scene moves him */if(introT>0){introT-=dt;ix=iy=0}const il=Math.hypot(ix,iy);
  if(il>1){ix/=il;iy/=il}P.ix=ix;P.iy=iy;/* the way he's being steered: his facing follows it, not a wall's push back */
  updateFloor(dt);updateNests(dt);updateFolk(dt);
  updFloor(dt,ix,iy,il);
  updGait(dt);
  if(KEEPM&&!SWR){gateTick(dt);entryTick(dt)}else ambOut(dt);deathTick(dt);cndTick();tireTick(dt);pipeTick(dt,il);sporeTick(dt);gBonesTick(dt);chokeTick();if(SWR||(()=>{const w=swarmAt();return w&&NESTB(w.n)})())P.mana=100/* no mana worries in a nest fight */;/* nor in the swarm room */P.webCd=Math.max(0,(P.webCd||0)-dt);snareTick(dt,il,P.fired?{manual:P.fired===2}:null);P.fired=0;/* webs hold him until burnt or cut (src/fx/web-walls.js) */
  P.inv-=dt;P.reachFx=Math.max(0,P.reachFx-dt);if(banner){banner.life-=dt;if(banner.life<=0)banner=null}
  {let near=false;for(const m of mites){if(!m.dead&&m.kind!=='moth'&&!m.calm&&Math.abs(m.x-P.x)<6.5&&Math.abs(m.y-P.y)<6.5){near=true;break}}if(!near)for(const f of foes)if(Math.hypot(f.x-P.x,f.y-P.y)<7){near=true;break}if(!near)for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die'&&Math.hypot(g.x-P.x,g.y-P.y)<7){near=true;break}if(!near)for(const e of bogFoes())if(bogFoeLive(e)&&Math.hypot(e.x-P.x,e.y-P.y)<7){near=true;break}if(!near)for(const b of beetles)if(Math.hypot(b.x-P.x,b.y-P.y)<7){near=true;break}if(!near&&gard&&gard.striders)for(const S of gard.striders)if(S.big&&!S.dead&&Math.hypot(S.x-P.x,S.y-P.y)<7){near=true;break}if(!near)for(const c of cents)if(!c.segs[0].hidden&&Math.hypot(c.segs[0].x-P.x,c.segs[0].y-P.y)<8){near=true;break}P.alertT=near?1.2:Math.max(0,(P.alertT||0)-dt);P.pose=jets.length?'fire':P.alertT>0?'aim':'carry'}
  // flamethrower: aim at the nearest thing in reach
  let tg=null,bd=flameR()+FLAME_LEAD;/* auto-aim opens up a little before a foe reaches the flame's end, so the stream is already there when it arrives */const aimClear=(x,y)=>{if(!losClear(P.x,P.y,x,y))return false;if(!(gard&&gard.forest))return true;/* the forest: trunks and boulders (solid 11) block the aim too, so it never burns into a tree at a bug behind it */const d=Math.hypot(x-P.x,y-P.y),n=Math.ceil(d/.3);for(let q=1;q<n;q++){if(solid[Math.floor(P.x+(x-P.x)*q/n)+Math.floor(P.y+(y-P.y)*q/n)*W]===11)return false}return true},consider=(x,y)=>{const d=Math.hypot(x-P.x,y-P.y);if(d<bd&&aimClear(x,y)){bd=d;tg={x,y}}};
  for(const m of mites)if(!m.dead&&!(m.climb>0)&&m.kind!=='moth'&&!m.calm)consider(m.x,m.y);/* nor at a forest bug minding its own business *//* moths are harmless: no auto-aim */for(const b of beetles)if(!b.calm)consider(b.x,b.y);for(const f of foes)consider(f.x,f.y);for(const g of ghouls)if(g.st==='walk'||g.st==='wind'||g.st==='lunge'||g.st==='hold'||g.st==='rec'||g.st==='rise')consider(g.x,g.y-.3);if(gard&&gard.striders)for(const S of gard.striders)if(S.big&&!S.dead)consider(S.x,S.y);for(const e of bogFoes())if(bogFoeLive(e)){const[x,y]=bogFoeAt(e);consider(x,y)}/* the big strider is a foe: auto-aim takes it (small ones are harmless) *//* auto-aim takes the nest too, by the test bot's rule: the nearest bit of a found nest in reach (a little into the heap) once fewer than NEST_AIM_CROWD of bug-weight are within NEST_AIM_NEAR of you (big bugs weigh more); when the nest is close to growing back (NEST_EASE) it takes a thicker crowd (NEST_AIM_URG) */{let crowd=-1,nb=null,nd=flameR()*.95;for(const n of nests){if(n.state==='dead'||n.covered||(NESTB(n)&&!n.found))continue;for(const[a,b]of NESTB(n)?NEST_FOOT:[[0,0]]){const x=n.tx+a+.5,y=n.ty+b+.5,d=Math.hypot(x-P.x,y-P.y);if(d>=nd)continue;const u=(x-P.x)/(d||1),v=(y-P.y)/(d||1);if(!losClear(P.x,P.y,x-u*.6,y-v*.6))continue;
    if(crowd<0){crowd=0;const near=(x,y)=>Math.hypot(x-P.x,y-P.y)<NEST_AIM_NEAR;for(const m of mites)if(!m.dead&&!(m.climb>0)&&near(m.x,m.y))crowd+=m.r>.25?2:m.fly?.6:1;for(const q of beetles)if(!q.dead&&near(q.x,q.y))crowd+=4;for(const f of foes)if(!f.dead&&near(f.x,f.y))crowd+=2.5;for(const c of cents)if(!c.dead)c.segs.forEach((g,k)=>{if(!g.hidden&&(k===0||k%3===0)&&near(g.x,g.y))crowd+=k===0?4:2});if(mother&&!mother.dead&&near(mother.x,mother.y))crowd+=5}
    const urg=n.state==='active'&&t-(n.hitT||0)>NEST_EASE*.6&&n.hp<n.max;if(crowd>=(urg?NEST_AIM_URG:NEST_AIM_CROWD))continue;nd=d;nb={x:x+u*.4,y:y+v*.4}}}if(nb){tg=nb;bd=nd}}
  for(const c of cents)c.segs.forEach((s,i)=>{if(!s.hidden&&(BC(c)?s.flesh&&(!s.burnt||BF.chand.every(q=>q.state==='down')):(i===0||s.flesh)))consider(s.x,s.y)});0;
  if(!tg&&webT){let wd=flameR()-.3;const x0=Math.floor(P.x),y0=Math.floor(P.y),R0=Math.ceil(wd);for(let b=-R0;b<=R0;b++)for(let a=-R0;a<=R0;a++){const x=x0+a,y=y0+b;if(isSolid(x,y))continue;const k=x+y*W;if(webT[k]<=.05||webB[k]>0)continue;if(folk.some(f=>f.state==='webbed'&&Math.hypot(f.x-x-.5,f.y-y-.5)<2.5))continue;const d=Math.hypot(x+.5-P.x,y+.5-P.y);if(d<wd&&d>.6){wd=d;tg={x:x+.5,y:y+.5}}}}
  if(!tg&&CGM&&gard&&gard.bush){let bd2=flameR()-.2;for(const C of gard.bush){if(C.b)continue;for(const k of C.tiles){const x=k%W+.5,y=(k/W|0)+.5,d=Math.hypot(x-P.x,y-P.y);if(d<bd2){bd2=d;tg={x,y}}}}}/* the bog's thorn bushes: the flame goes for them like webs */
  if(!tg){let dd=flameR()+.6;for(const cl of closets){const k=cl.a+1+(cl.y0+3)*W;if(solid[k]!==8&&solid[k+1]!==8)continue;const x=cl.a+2,y=cl.y0+3.5,d=Math.hypot(x-P.x,y-P.y);if(d<dd&&P.y>cl.y0+3.5){dd=d;tg={x,y}}}}
  if(!tg){let hd=flameR()+.4;for(const hh of hearths){if(hh.lit||P.y<hh.ty+1.2)continue;const x=hh.tx+.5,y=hh.ty+.5,d=Math.hypot(x-P.x,y-P.y);if(d<hd){hd=d;tg={x,y}}}}
  if(!tg&&P.snare&&FLM()&&!folk.some(f=>f.state!=='dead'&&f.state!=='saved'&&Math.hypot(f.x-P.x,f.y-P.y)<3.5))tg={x:P.x+Math.cos(P.aim)*2,y:P.y+Math.sin(P.aim)*2};/* caught in a web with the flame in hand: it fires by itself and burns him loose */
  if(P.plank||P.lad||P.smoke||mountRider())tg=null;/* on the beetle: no weapons *//* a plank in both arms: no fighting till it's down */
  if((burnHeld||guardHeld())&&!P.plank&&!P.lad&&!mountRider()&&!(P.webbed>0)){const bA=window.BOTAIM;window.BOTAIM=null;const ma=!!(mouse&&mouse.r&&mouse.x!=null&&!window.BOT&&!guardHeld());/* the torch (right mouse) fires at the pointer; the sword, pad and phone keep their aim *//* the test bot aims like a phone player: held Burn fires the way it walks; an exact aim only while standing still or walking roughly that way */const bOK=bA!=null&&(il<=.1||Math.abs(((bA-Math.atan2(iy,ix))%6.283+9.425)%6.283-3.1416)<.8);if(ma)P.aim=mouseAng();else if(bOK)P.aim=bA;else if(il>.1)P.aim=Math.atan2(iy,ix);else if(P.d8!=null&&!P.jetT)P.aim=P.d8*Math.PI/4/* no direction given: the way he already faces */;if(!tg||il>.1||ma||bOK||guardHeld()/* a shield never turns by itself */)tg={x:P.x+Math.cos(P.aim)*3,y:P.y+Math.sin(P.aim)*3,manual:1}}
  if(tg){const want=Math.atan2(tg.y-P.y,tg.x-P.x);let d=want-P.aim;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;P.aim+=d*Math.min(1,dt*14);
    if(P.webbed>0||P.grabbed||P.gheld||P.fly||P.swordT>0||P.swMode>0||NOFL(tg)||introT>0){P.jetT=0}
    else if(P.mana<=0){P.jetT=0;if(Math.random()<dt*3){sfx('sputter');parts.push({x:P.x+Math.cos(P.aim)*.5,y:P.y+Math.sin(P.aim)*.5,vx:Math.cos(P.aim)*2,vy:Math.sin(P.aim)*2,life:.2,c:'#ff8a3a',s:.06})}}
    else{manaBurn(dt);/* the tank drains while it fires (src/combat/mana.js) */if(P.mana<=0){txt(P.x,P.y-1.2,'OUT OF MANA','#6cb4ff',20);showBanner('OUT OF MANA','find a mana bottle','#6cb4ff')}else if(P.mana<20&&P.manaWarn<=0){P.manaWarn=4;txt(P.x,P.y-1.2,'mana low','#6cb4ff',15);sfx('lowmana')}}
    P.manaWarn-=dt;if(P.mana>0&&!(P.webbed>0||P.grabbed||P.gheld||P.fly||P.swordT>0||P.swMode>0||NOFL(tg)||introT>0))P.jetT-=dt;while(P.mana>0&&!(P.webbed>0||P.grabbed||P.gheld||P.fly||P.swordT>0||P.swMode>0||NOFL(tg)||introT>0)&&P.jetT<=0){P.jetT+=.035;const a=P.aim+rnd(-.06,.06),v=rnd(11,12.5);jets.push({x:P.x+Math.cos(P.aim)*.5,y:P.y+Math.sin(P.aim)*.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:flameR()/v,d:0,man:tg.manual?1:0});FJ.on=.06;P.fired=tg.manual?2:1}
    if(false)fog.push({x:P.x+Math.cos(P.aim)*.45,y:P.y+Math.sin(P.aim)*.45,vx:0,vy:0,life:.08,max:.08,r:.14,c:'255,150,40',fl:1})}
  else{P.jetT=0;if(il>.1)P.aim=Math.atan2(iy,ix)}
  if(AC&&flameG){flameG.gain.setTargetAtTime(tg&&P.mana>0&&!(P.webbed>0||P.swordT>0||NOFL(tg))&&!muted&&state==='play'?.035+P.flame*.003:0,AC.currentTime,.06);flameBP.frequency.setTargetAtTime(650+P.flame*110,AC.currentTime,.1)}
  // segment whip
  if(P.whip){P.whipT-=dt;const WR=whipR();
    if(P.wh){const w=P.wh;w.t+=dt;
      if(!w.hit&&w.t>=.17){w.hit=true;const ca=Math.cos(w.a),sa=Math.sin(w.a);let tipHit=false;
        const ht=(x,y,pad)=>{const dx=x-P.x,dy=y-P.y,al=dx*ca+dy*sa,pe=Math.abs(-dx*sa+dy*ca);if(al<=0||al>WR+pad||pe>.6+pad)return 0;if(al>WR*.7){tipHit=true;return 1.5}return 1};
        for(const m of mites){if(m.dead)continue;const k=ht(m.x,m.y,0);if(!k)continue;if(m.kind==='pill'&&curl(m,ca,sa))continue;killMite(m)}
        for(const b of beetles){const k=ht(b.x,b.y,.4);if(k)hurtBeetle(b,4*k)}for(const f of foes){const k=ht(f.x,f.y,.4);if(k)hurtFoe(f,4*k)}for(const g of ghouls){const k=ht(g.x,g.y,.4);if(k)hurtGhoul(g,4*k)}for(const e of bogFoes())if(bogFoeLive(e))bogFoeStrike(e,4,ht);for(const e of skulls){let wk=false;const sg=skullTongueSeg(e),E=skullEyes(e);for(let q=0;q<=6&&!wk;q++)for(const pt of[...(sg?[[sg[0]+(sg[2]-sg[0])*q/6,sg[1]+(sg[3]-sg[1])*q/6]]:[]),...(q<2?[E[q]]:[])]){const k=ht(pt[0],pt[1],.2);if(k&&skullWeakHit(e,pt[0],pt[1],.2,4*k)){wk=true;break}}if(!wk){const k=ht(e.x,e.y,1.4);if(k)hurtSkull(e,4*k)}}
        for(const n of nests)if(n.state==='active'){const k=ht(n.fx,n.fy,.3);if(k)hurtNest(n,5*k)}
        for(const c of cents)c.segs.forEach((sg,i)=>{if(sg.hidden)return;const k=ht(sg.x,sg.y,.8);if(!k)return;c._fh=t;if(i===0){if(!BC(c)||sg.flesh)hurtCent(c,5*k,sg)}else if(sg.flesh){hurtCent(c,4*k,sg);recoil(c)}});
        const tx=P.x+ca*WR,ty=P.y+sa*WR;cracks.push({x:tx,y:ty,life:.22});sfx('crack');burst(tx,ty,14,'#fff6d8',6);rings.push({x:tx,y:ty,r:.1,life:.3,c:'255,246,216'});shake=Math.max(shake,tipHit?.3:.15);if(tipHit){txt(tx,ty-.6,'CRACK!','#fff6d8',16);hitstop=Math.max(hitstop,.06)}}
      if(w.t>=.42)P.wh=null}
    else if(P.whipT<=0&&tg&&!(P.webbed>0||P.swordT>0)&&Math.hypot(tg.x-P.x,tg.y-P.y)<WR+1){sfx('whoosh');P.whipT=1.3;P.wh={t:0,a:Math.atan2(tg.y-P.y,tg.x-P.x),hit:false}}}
  // sword: one of the two weapons (owner, Dec 11; Tab switches). In hand, it swings by itself at anything that comes within reach (the flame stays off);
  // holding Burn (Q, the mouse, the phone's button) swings it the way you aim instead, so you pick what you hit (a skull chain's head, not a link)
  P.swordCd=Math.max(0,P.swordCd-dt);P.swordT=Math.max(0,P.swordT-dt);P.swMode=Math.max(0,(P.swMode||0)-dt);if(P.cutFx)P.cutFx.t-=dt;
  P.swReq=mouse&&mouse.l&&BOTH()?.25:Math.max(0,(P.swReq||0)-dt);/* left mouse held keeps swinging *//* a hand swing asked for (both in hand): kept a moment, so one pressed during the last swing still comes */
  if(SWD()&&!P.plank&&!P.lad&&!P.smoke&&!mountRider()&&P.swordCd<=0&&!(P.webbed>0)&&!(introT>0)&&!P.grabbed&&!P.gheld&&!P.fly&&state==='play'){const SR=swordR();let best=null,bd=SR-.2;const cand=(x,y,rad,o)=>{let d=Math.hypot(x-P.x,y-P.y)-rad,px=x,py=y;if(o){/* auto-swing leads a foe closing in: where it will be when the blade lands (SWORD_LEAD), so the cut meets it rather than starting once it's already on him */const q=SWV.get(o);SWV.set(o,{x,y,t});if(q&&t-q.t>0&&t-q.t<.2){const k=SWORD_LEAD/(t-q.t),ex=x+(x-q.x)*k,ey=y+(y-q.y)*k,e=Math.hypot(ex-P.x,ey-P.y)-rad;if(e<d){d=e;px=ex;py=ey}}}if(d<bd){bd=d;best={x:px,y:py}}};
    for(const m of mites)if(!m.dead&&!(m.climb>0)&&!m.dig&&!m.calm)cand(m.x,m.y,m.r,m);for(const b of beetles)if(!b.dead&&!b.calm)cand(b.x,b.y,.55,b);for(const f of foes)if(!f.dead)cand(f.x,f.y,.35,f);for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die')cand(g.x,g.y,.35,g);for(const e of bogFoes())if(bogFoeLive(e)){const[x,y]=bogFoeAt(e);cand(x,y,bogFoeR(e),e)}for(const e of skulls)if(SK_FIGHT&&e.st!=='dead'&&!e.studio)cand(e.x,e.y,1.5);
    if(gard&&gard.striders)for(const S of gard.striders)if(S.big&&!S.dead)cand(S.x,S.y,.45,S);for(const n of nests)if(n.state==='active')cand(n.fx,n.fy,.4);for(const c of cents)c.segs.forEach(sg=>{if(!sg.hidden)cand(sg.x,sg.y,(SEGR*(c.sz||1)),sg)});
    const man=(BOTH()?P.swReq>0:burnHeld)&&!(introT>0);/* aimed by hand: swing where you aim, whether or not anything is there */
    if((best||man&&!P.snare/* caught: a hand swing cuts the web (chopTick) */)&&!guardUp()/* no attack behind his shield */){P.swordCd=Math.max(.36,.48-(P.sword-1)*.015);if(man)P.swReq=0;swordSwing(man?swingAim():Math.atan2(best.y-P.y,best.x-P.x),SR,swArc(),swordDmg())}}
  swordTick();
  /* a swing by hand goes toward the mouse while it's held, as the flame does; with Q or the phone's button, the way you push (keys or stick), else the way he faces */
  function swingAim(){if(window.BOT)return P.aim;if(il>.1)return Math.atan2(iy,ix);return(P.d8??2)*Math.PI/4}
  if(SWD()&&state==='play'&&!P.smoke&&!(P.swordT>0)&&(BOTH()?!(P.swReq>0):!burnHeld||P.snare)&&!mountRider()&&!guardUp())chopTick();/* not while you swing by hand: it would turn him toward the web *//* between fights the blade hacks webs and closet doors (3 blows each) */
  stkTick(dt);mountTick(dt);
  // rainbow bugs: rare, harmless, skittish; touching one heals you fully
  if(t>=nextRainbow&&nests.some(n=>NESTB(n)&&n.state==='active'))nextRainbow=t+rnd(40,80);/* never at random in a nest fight: there they come only at set moments (halfway through, a rhino beetle down, the nest burned) */
  if(t>=nextRainbow){nextRainbow=t+rnd(200,300);/* rare: a full heal */for(let k=0;k<30;k++){const a=Math.random()*6.283,d=rnd(8,13),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(isSolid(Math.floor(x),Math.floor(y))||fieldP[Math.floor(x)+Math.floor(y)*W]>24)continue;rainbows.push({x,y,life:28,fa:Math.random()*6.283,ph:rnd(0,6)});break}}
  for(const r of rainbows){r.life-=dt;const d=Math.hypot(P.x-r.x,P.y-r.y),away=Math.atan2(r.y-P.y,r.x-P.x);let want=d<4?away+Math.sin(t*2+r.ph)*.8:r.fa+Math.sin(t*1.3+r.ph)*1.5;let da=want-r.fa;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;r.fa+=da*Math.min(1,dt*3);
    const sp=d<4?2.6:1.1;r.x+=Math.cos(r.fa)*sp*dt;r.y+=Math.sin(r.fa)*sp*dt;if(r.home){const[a0,b0,a1,b1]=r.home;if(r.x<a0||r.x>a1||r.y<b0||r.y>b1){r.x=Math.min(a1,Math.max(a0,r.x));r.y=Math.min(b1,Math.max(b0,r.y));r.fa+=Math.PI*.6}}/* a room's own bug stays in its room */const ox=r.x,oy=r.y;pushSolid(r,.2);if(Math.hypot(r.x-ox,r.y-oy)>.001)r.fa+=Math.PI*.6;r.h=r.fa;
    if(Math.random()<dt*10)parts.push({x:r.x+rnd(-.2,.2),y:r.y+rnd(-.2,.2),vx:rnd(-.3,.3),vy:-rnd(.2,.6),life:.6,c:`hsl(${(t*200+Math.random()*120)%360},90%,70%)`,s:.06});
    if(d<.6){r.life=0;P.hp=P.max;P.inv=1;showBanner('RAINBOW BUG!','fully healed','#ffd8ff');sfx('rainbow');for(let q=0;q<40;q++){const a=q/40*6.283;parts.push({x:P.x,y:P.y,vx:Math.cos(a)*5,vy:Math.sin(a)*5,life:.8,c:`hsl(${q*9},90%,65%)`,s:.1})}rings.push({x:P.x,y:P.y,r:.3,life:.9,c:'255,220,255'})}}
  rainbows=rainbows.filter(r=>r.life>0);
  if(P.shield>0){P.shield-=dt;const RR=1.5;for(const m of mites){if(m.dead||m.fly)continue;const dx=m.x-P.x,dy=m.y-P.y,d=Math.hypot(dx,dy);if(d<RR&&d>.01){m.x=P.x+dx/d*RR;m.y=P.y+dy/d*RR;m.vx+=dx/d*3;m.vy+=dy/d*3;m.hp-=dt*3;if(m.hp<=0)killMite(m)}}if(P.shield<=0){P.shield=0;txt(P.x,P.y-1,'shield faded','#bfe0ff',14)}}
  // pickups and crates
  for(const d of drops){d.life-=dt;if(d.hid){if(d.hid.some(k=>solid[k]))continue;d.hid=null;d.rise=0;if(d.cache&&d.kind==='mod'&&Math.random()>cacheOdds()){/* past 3 upgrade levels it may have been bombs, or nothing at all */if(Math.random()<.5){d.life=0;d.none=1;continue}d.kind='bombs';d.v=2;d.cache=0;d.mod=null}sfx('whoosh')}/* a hidden orb: rises once its piece has burnt away */const near=Math.hypot(d.x-P.x,d.y-P.y)<.65;
    if(d.kind==='key')keyPick(d);else if(d.kind==='mod'){d.rise=(d.rise||0)+dt*1.5;if(!d.cache)modDrift(d,dt);if(Math.hypot(d.x-P.x,d.y-P.y)<.85&&d.rise>=1&&BONUS[d.mod]){d.life=0;if(d.mod==='hp')P.hp=Math.min(P.max,P.hp+1);else charges=Math.min(MAXB,charges+1);sfx('pickup');burst(d.x,d.y-.5,8,BONUS[d.mod][1],3)}else if(Math.hypot(d.x-P.x,d.y-P.y)<.85&&d.rise>=1){/* a boost already at its top level is still worth taking: it refills the time */const mk=modKey(d.mod)/* the sword in hand takes the sword version */;modGive(mk);for(const o of drops)if(o.kind==='mod'&&o.grp===d.grp)o.life=0;sfx('mana');burst(d.x,d.y-.5,10,'#ffb040',3);txt(P.x,P.y-.8,modName(mk)[0]+(MOD(mk)>1?' '+MOD(mk):''),modName(mk)[1],16)}}
    else if(d.kind==='shield'){if(near){P.shield=12;P.shMax=12;d.life=0;sfx('shield');showBanner('SHIELD','12 seconds of invulnerability','#bfe0ff')}}
    else if(d.kind==='mana'){if(near&&P.mana<100){P.mana=Math.min(100,P.mana+d.v);d.life=0;sfx('mana');txt(P.x,P.y-.8,'+MANA','#6cb4ff',16)}}
    else if(d.kind==='bombs'){if(near&&charges<MAXB){charges=Math.min(MAXB,charges+d.v);updBtns();d.life=0;sfx('pickup');txt(P.x,P.y-.8,'+'+d.v+' BOMBS','#ff9a7a',16)}}
    else if(d.kind==='kit'){if(near)tireTake(d)}
    else if(d.kind==='gear')pmGearTake(d)}drops=drops.filter(d=>d.life>0);
  /* no random supply crate drops on any map: crates only come from set places (the centipede's whip) */
  for(const c of crates){c.age+=dt;if(Math.abs(c.x-P.x)<1.05&&Math.abs(c.y-P.y)<.65){/* a chest, wider than deep */c.got=true;sfx('pickup');burst(c.x,c.y,16,'#e8c35a',5);
    if(c.kind==='supply'&&Math.random()<.2){drops.push({x:c.x+.8,y:c.y,kind:'shield',life:30})}
    if(c.kind==='whip')grantWhip();
    else{charges=Math.min(MAXB,charges+2);updBtns();txt(P.x,P.y-.8,'+2 BOMBS','#ff9a7a',16)}}}crates=crates.filter(c=>!c.got);
  // flame stream
  fjStep(dt);
  updJets(dt);
  jets=jets.filter(j=>j.life>0);for(const l of licks)l.life-=dt;if(licks.length)licks=licks.filter(l=>l.life>0);
  for(const g of gobs){g.x+=g.vx*dt;g.y+=g.vy*dt;g.vz-=14*dt;g.z+=g.vz*dt;if(isSolid(Math.floor(g.x),Math.floor(g.y))){g.vx*=-.3;g.vy*=-.3;g.x+=g.vx*dt*2;g.y+=g.vy*dt*2}if(g.z<=0){g.dead=1;if(Math.random()<.5)addSplat(g.x,g.y,g.r*1.6);if(Math.random()<.4)paint(slick,g.x,g.y,.05,0)}}gobs=gobs.filter(g=>!g.dead);if(gobs.length>120)gobs.splice(0,gobs.length-120);
  for(const q of splats)q.life-=dt*(splats.length>100?2:1);splats=splats.filter(q=>q.life>0);for(const q of prints)q.life-=dt;prints=prints.filter(q=>q.life>0);
  // salt
  salt.life-=dt;const sr=salt.life>0?salt.r*Math.min(1,salt.life/2.5):0;
  // small bugs
  for(const m of mites)if(m.curlCd>0)m.curlCd-=dt;
  const litH=litSrc();
  const NFIGHT=nests.some(n=>NESTB(n)&&n.state==='active');
  /* bugs keep apart from neighbours found through a grid of .6-tile cells (positions from the start of the step; a bug moves far less than that a step), not by checking every pair: that grew with the square of the swarm (Dec 5) */const SEPC=.6,SEPG=new Map();for(let i=0;i<mites.length;i++){const o=mites[i];o._ix=i;if(o.dead||o.air||o.dig)continue;const key=Math.floor(o.x/SEPC)*65536+Math.floor(o.y/SEPC);let A=SEPG.get(key);if(!A)SEPG.set(key,A=[]);A.push(o)}
  monPre();updMites(dt,sr,litH,NFIGHT,SEPC,SEPG);
  // spiders + bombardiers
  if(L1SPI.length&&nests&&nests.some(n=>n.state==='dead'))L1SPI=L1SPI.filter(f=>{if(Math.hypot(f.x-P.x,f.y-P.y)<14&&sightClr(P.x,P.y,f.x,f.y))return true;/* never pops in where you can see */foes.push(f);return false});
   const NRS=nestRoomSet();
  updFoes(dt,NRS);
  for(const g of globs){g.k+=dt/g.dur;const k=Math.min(1,g.k);g.x=g.x0+(g.tx-g.x0)*k;g.y=g.y0+(g.ty-g.y0)*k;g.z=Math.sin(k*Math.PI)*1.4;if(g.k>=1){g.dead=1;let x=g.tx,y=g.ty;if(isSolid(Math.floor(x),Math.floor(y))){x=g.x0+(g.tx-g.x0)*.8;y=g.y0+(g.ty-g.y0)*.8}pools.push({x,y,r:0,R:1.25,life:6,max:6,blobs:Array.from({length:6},()=>[rnd(-.6,.6),rnd(-.6,.6),rnd(.35,.6)])});sfx('splat');burst(x,y,10,'#e8ff3a',3)}}globs=globs.filter(g=>!g.dead);
  for(const q of pools){q.life-=dt;q.r=Math.min(q.R,q.r+dt*4)*(q.life<1?Math.max(.3,q.life):1);if(Math.random()<dt*5)parts.push({x:q.x+rnd(-q.r,q.r)*.7,y:q.y+rnd(-q.r,q.r)*.7,vx:rnd(-.1,.1),vy:-rnd(.4,.8),life:rnd(.7,1.2),c:'#d8e0c8',s:rnd(.05,.09)});if(state==='play'&&Math.hypot(P.x-q.x,P.y-q.y)<q.r*.9){hurtPlayer(1,0)}}pools=pools.filter(q=>q.life>0);
  for(const w of webs){w.x+=w.vx*dt;w.y+=w.vy*dt;w.life-=dt;if(Math.hypot(w.x-P.x,w.y-P.y)<.45&&state==='play'){w.life=0;P.webbed=1.3;P.ice=0;P.vx=P.vy=0;txt(P.x,P.y-1.1,'WEBBED!','#efe6d8',20);sfx('stuck');burst(P.x,P.y,14,'#efe6d8',3);continue}if(w.life<=0||isSolid(Math.floor(w.x),Math.floor(w.y))){w.life=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)paint(sticky,w.x+dx,w.y+dy,.35);burst(w.x,w.y,8,'#efe6d8',3)}}webs=webs.filter(w=>w.life>0);
  // beetles
  for(const b of beetles)beetleTick(b,dt);
  updCents(dt);
  bodyTick(dt);tblFallTick(dt);
  ghoulUpdate(dt);bogFoeUpdate(dt);monPost();grabTick(dt);skullUpdate(dt);skGasTick(dt);pmPlayTick(dt);skullLarvaTick(dt);skBugUpdate(dt);if(CRM){crySwarmTick(dt);cryptChestTick(dt);cryptSecretTick(dt);cryptFlotTick(dt);cryptChurchTick();cryptHordeRefill(dt);cryptMazeRise(dt);cryptTollTick(dt)}upgTick(dt);ladTick(dt);twInTick(dt);crowdApart(dt);mites=mites.filter(m=>!m.dead);beetles=beetles.filter(b=>!b.dead);cents=cents.filter(c=>!c.dead);foes=foes.filter(f=>!f.dead);
  fxTick(dt);
  // camera
  camX+=(P.x+ZOOM.ox-camX)*Math.min(1,dt*8);const hudT=VIEW.on?0:52/TS,tY=P.y-hudT-.9+ZOOM.oy-(P.onShell&&P.onShell.roof?towerLift(P.onShell)+2*Math.min(1,towerLift(P.onShell)):0)/* up on the bog's tower: the view rises with him */;camY+=(tY-camY)*Math.min(1,dt*8);pmCamTick(dt,hudT)/* a trigger's look at a spot */;
  if(crackCam){const C=CRACK_CAM,q=crackCam.t+=dt,n=crackCam.n,ss=v=>{v=clamp(v,0,1);return v*v*(3-2*v)},w=q<C.pan?ss(q/C.pan):q<C.pan+C.hold?1:1-ss((q-C.pan-C.hold)/C.pan),cc=crackCam;if(cc.bx==null){cc.bx=camX;cc.by=camY}cc.bx+=(P.x-cc.bx)*Math.min(1,dt*8);cc.by+=(tY-cc.by)*Math.min(1,dt*8);camX=cc.bx+(n.fx-cc.bx)*w;camY=cc.by+(n.fy-hudT-.4-cc.by)*w;if(!cc.out&&q>=C.pan+.35){cc.out=1;for(let k=0;k<3;k++)spawnPack(n,5);shake=Math.max(shake,.45);hitstop=.08;rings.push({x:n.fx,y:n.fy,r:.3,life:.8,c:'255,90,74'})}if(q>=C.total)crackCam=null}const zs=TS*(ZOOM.s||1),hw=(VIEW.on?VIEW.w:VW)/2/zs,hh=(VIEW.on?VIEW.h:VH)/2/zs;/* half the play view, in tiles, as it shows after the zoom */camY=H>hh*2?clamp(camY,hh-8.6-hudT*2,H-hh+1):H/2;if(DTR.on)dtrCam(P.x+ZOOM.ox,tY,P.x+ZOOM.ox,H>hh*2?clamp(tY,hh-8.6-hudT*2,H-hh+1):H/2)}

