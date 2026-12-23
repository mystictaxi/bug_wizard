// ---------- actions ----------
/* one button: the bomb goes off where you stand (it can't hurt you); time it for when the swarm is packed round you *//* a short wait between bombs so they can't be fired off back to back */const BOMB_CD=1;let bombT=-9;function dropBomb(){if(mountRider())return;/* no weapons on the beetle */if(state!=='play'||charges<=0||t-bombT<BOMB_CD||P.plank||P.lad)return;/* a plank in both arms, or on a ladder: no bombs */bombT=t;cartLetGo();charges--;updBtns();detId++;sfx('bomb');const tx=tileX(P.x),ty=tileY(P.y);explode(tx,ty);rings.push({x:tx+.5,y:ty+.5,r:.3,life:.45,c:'255,170,80',lf:towerFxLift(tx+.5,ty+.5)})}
function dropBait(){if(state!=='play'||bait||baitCd>0)return;bait={x:P.x,y:P.y,life:5};buildField(fieldB,tileX(P.x),tileY(P.y));updBtns()}
const BOMB_R=2.5/* owner, Dec 11: was 2.05; the blast as drawn reaches 2.8 */;function inArea(x,y,tx,ty){return Math.hypot(x-tx-.5,y-ty-.5)<=BOMB_R}
function explode(tx,ty){let n=0;const cx=tx+.5,cy=ty+.5;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const xx=tx+a,yy=ty+b;if(xx<0||yy<0||xx>=W||yy>=H||Math.hypot(a,b)>BOMB_R+.5)continue;const k=xx+yy*W,v=solid[k];if((v===2||v===8||(coverOf&&coverOf[k]>=0))&&furn&&furn[k]!==FT.ALTAR){fheat[k]=99;heatUp(k)}else if(v===3)setTimeout(()=>{if(state==='play')blowBarrel(xx,yy)},150)}for(const f of folk)if((f.state==='follow'||f.state==='hiding')&&inArea(f.x,f.y,tx,ty)){hurtFolk(f,3);f.sayT=0;f.say='Watch it!';f.sayT=2}
  for(const m of mites){if(m.dead||!inArea(m.x,m.y,tx,ty))continue;if(m.kind==='pill'&&curl(m,m.x-cx,m.y-cy))continue;if(m.giant){m.hp-=GMIL.BOMB;if(m.hp>0)continue}/* a bomb takes a third of a forest centipede */n++;killMite(m)}
  for(const b of beetles){if(inArea(b.x,b.y,tx,ty)){const d=b.state==='stun'||b.state==='rest'?16:8;hurtBeetle(b,d);txt(b.x,b.y-.8,(b.state==='stun'||b.state==='rest'?'CRIT ':'')+'-'+d,'#ff8a6a',20)}}
  if(mother&&Math.hypot(mother.x-cx,mother.y-cy)<2.2){mother.stun=3.5;txt(mother.x,mother.y-1,'STUNNED','#ffcf5a',20)}
  for(const f of foes)if(inArea(f.x,f.y,tx,ty)){hurtFoe(f,12);txt(f.x,f.y-.8,'-12','#ff8a6a',18)}
  if(typeof ghoulBomb==='function')ghoulBomb(cx,cy,tx,ty);crumBomb(tx,ty);bogFoeBomb(tx,ty);
  for(const ne of nests)if(ne.state!=='dead'&&inArea(ne.fx,ne.fy,tx,ty)){hurtNest(ne,30);txt(ne.fx,ne.fy-.9,'-30','#ffcf5a',18)}
  for(const c of cents)c.segs.forEach((s,i)=>{if(c.dead||s.hidden||s.det===detId||Math.hypot(s.x-cx,s.y-cy)>BOMB_R+(SEGR*(c.sz||1))*.6)return;s.det=detId;
    if(i===0&&(!BC(c)||s.flesh)){hurtCent(c,10,s);txt(s.x,s.y-.9,'HEAD -10','#ff8a6a',18)}
    else if(s.flesh){hurtCent(c,6,s);recoil(c);txt(s.x,s.y-.6,'-6','#ff8a6a',16)}
    else if(BC(c)){}else{s.armor--;burst(s.x,s.y,8,'#8a6a50',4);if(s.armor<=0){s.flesh=true;burst(s.x,s.y,14,'#e07a8a',5);txt(s.x,s.y-.7,'ARMOR OFF','#ffcf5a',16)}else txt(s.x,s.y-.5,'crack','#e8dcc4',13)}});
  const lf=towerFxLift(cx,cy);booms.push({x:cx,y:cy,t:0,lf});flashA=Math.max(flashA,.32);rings.push({x:cx,y:cy,r:.4,life:.45,c:'255,245,220',lf});rings.push({x:cx,y:cy,r:.2,life:.7,slow:1,c:'255,150,60',lf});
  for(let i=0;i<18;i++){const a=Math.random()*6.283,v=rnd(3,8);debris.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,z:0,vz:rnd(3,8),life:rnd(.7,1.2),s:rnd(.07,.15),c:Math.random()<.5?'#6a5a4c':'#3a2f27',spin:rnd(0,6)})}
  for(let i=0;i<16;i++)fog.push({x:cx+rnd(-.9,.9),y:cy+rnd(-.9,.9),vx:rnd(-.9,.9),vy:rnd(-.9,.9)-.35,life:rnd(1.3,2.4),max:2.4,r:rnd(.5,1),c:'98,96,110',smoke:1});
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){if(Math.hypot(a,b)>2.3||isSolid(tx+a,ty+b))continue;const k=(tx+a)+(ty+b)*W;burnWeb(k);mold[k]=Math.max(0,mold[k]-.9);spore[k]=Math.max(0,spore[k]-.5)}for(const f of fungi)if(!f.dead&&Math.hypot(f.x-cx,f.y-cy)<2.2){f.dead=true;burst(f.x,f.y,10,'#cfe0c8',4)}
  burst(cx,cy,40,'#ffb040',9);burst(cx,cy,22,'#fff3c4',6);scorch.push({x:cx,y:cy,life:14,r:rnd(1.2,1.6)});for(let q=0;q<26;q++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*1.3;scorchRunner(cx+Math.cos(a)*d,cy+Math.sin(a)*d,.5,3.5)}
  shake=Math.max(shake,.65);hitstop=Math.max(hitstop,.05);if(n>=2){txt(cx,cy,'×'+n,n>=10?'#ffcf5a':'#f1eadf',n>=10?28:20);best=Math.max(best,n)}return n}
function lightHearth(hh){hh.lit=true;hh.scareT=t;for(const m of mites)if(!m.dead&&!m.fly&&!m.wasp&&!(m.climb>0)&&Math.hypot(m.x-hh.x,m.y-hh.y)<9){m.fleeT=rnd(1.6,2.6);m.fleeX=hh.x;m.fleeY=hh.y;m.paused=false;m.ring=null}sfx('hearth');txt(hh.x,hh.y-1,'FIREPLACE LIT','#ffb040',18);rings.push({x:hh.x,y:hh.y,r:.3,life:.8,c:'255,170,80'});burst(hh.x,hh.y,30,'#ffb040',6);shake=Math.max(shake,.15)}
function drawGlints(vis){const u=Math.max(1,Math.round(TS/16));ctx.save();ctx.translate(shx,shy);ctx.globalCompositeOperation='lighter';// infestation bugs only: green eyes (they stand out from the fire) that show where the dark hides them
  const head=m=>{const mil=m.kind==='milli'&&!m.skin,r=mil?.1*TS*(m.sc||1):(m.skin?SKIN_R[m.skin]:m.r)*TS,h=m.h||0,f=mil?r*.5:r*((m.skin||m.kind)==='slick'?.9:.75);return[X(m.x)+Math.cos(h)*f,Y(m.y)+Math.sin(h)*f,r]};
  const litEye=(m,seed)=>{if(!SEEN(m.x,m.y,m)||Math.sin(t*1.7+seed*5.1)>.93)return;const mil=m.kind==='milli'&&!m.skin,h=m.h||0,ca=Math.cos(h),sa=Math.sin(h),[cx,cy,r]=head(m),w=mil?u:Math.max(u,r*.3),E=[-1,1].map(sd=>[Math.round((cx-sa*w*sd-u/2)/u)*u,Math.round((cy+ca*w*sd-u/2)/u)*u]);
    for(const e of E)LE.push(e)};const LE=[];/* lit eyes are gathered and laid in three fills after the loop, not a save, a blend switch and a restore per bug (Dec 5) */
  const eye=(x,y,sz,seed,o)=>{if(!onScreen(x,y)||!vis(x,y))return;const dk=1-lightLv(x,y);if(dk<.3){if(o&&PO().eyes)litEye(o,seed);return}const bl=Math.sin(t*1.7+seed*5.1)>.93;if(bl)return;const a=Math.min(1,(dk-.3)*2.2)*(.7+.2*Math.sin(t*3+seed));const hp=o&&PO().eyes?head(o):null,sx=Math.round((hp?hp[0]:X(x))/u)*u,sy=Math.round((hp?hp[1]:Y(y)-TS*.15)/u)*u,g=sz>.3?u*2:u;if(NESA){if(a<.25)return;ctx.fillStyle='#39ff14';ctx.fillRect(sx-g-u,sy,g,u);ctx.fillRect(sx+u,sy,g,u);return}/* nes: sharp eyes, solid pixels only, no glow round them */ctx.fillStyle=`rgba(80,255,60,${(a*.35).toFixed(2)})`;ctx.fillRect(sx-g-u*2,sy-u,g+u*2,u*3);ctx.fillRect(sx,sy-u,g+u*2,u*3);ctx.fillStyle=`rgba(110,255,80,${a.toFixed(2)})`;ctx.fillRect(sx-g-u,sy,g,u);ctx.fillRect(sx+u,sy,g,u)};
  let q=0;for(const m of mites){if(m.dead||m.climb>0||!m.nest)continue;eye(m.x,m.y,m.r,q++,m)}for(const b of beetles)if(!b.dead&&b.nest)eye(b.x,b.y,.5,q++);for(const f of foes)if(!f.dead&&f.nest)eye(f.x,f.y,.5,q++);for(const c of cents){const h=c.segs[0];if(!c.dead&&c.nest&&h&&!h.hidden)eye(h.x,h.y,.5,q++)}
  if(LE.length){const rs=(d,w)=>{for(const[ex,ey]of LE)ctx.fillRect(ex-d,ey-d,w,w)};ctx.globalCompositeOperation='source-over';if(NESA){ctx.fillStyle='#39ff14';rs(0,u)}else{ctx.fillStyle='rgba(0,10,2,.8)';rs(u,u*3);ctx.fillStyle='#39ff14';rs(0,u);ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(80,255,60,.22)';rs(u,u*3)}}/* nes: the lit eyes too, solid pixels with no halo or glow */ctx.restore()}
function spinPush(SR){// long sword combo finisher: a full spin that throws everything back
  const RR=SR+1.3;shake=Math.max(shake,.35);hitstop=Math.max(hitstop,.05);rings.push({x:P.x,y:P.y,r:.3,life:.45,c:'230,235,255'});rings.push({x:P.x,y:P.y,r:.1,life:.3,c:'255,220,160'});sfx('crack');
  const push=(o,str)=>{const dx=o.x-P.x,dy=o.y-P.y,d=Math.hypot(dx,dy)||1;if(d>RR)return false;const k=(RR-d)/RR*str+.4;for(let s2=0;s2<6;s2++){const nx=o.x+dx/d*k/6,ny=o.y+dy/d*k/6;if(isSolid(Math.floor(nx),Math.floor(ny)))break;o.x=nx;o.y=ny}if('vx'in o){o.vx=(o.vx||0)+dx/d*4;o.vy=(o.vy||0)+dy/d*4}return true};
  for(const m of mites)if(!m.dead&&!(m.climb>0)&&push(m,2.2)){m.fleeT=.7;m.fleeX=P.x;m.fleeY=P.y;m.paused=false;m.ring=null}
  for(const b of beetles)push(b,1.4);for(const f of foes)push(f,1.6)}
function useShield(){if(!SHLD()||state!=='play'||introT>0)return;if((P.shCh??100)<100||P.shield>0)return;P.shCh=0;P.shield=2.6;P.shMax=2.6;sfx('shield');rings.push({x:P.x,y:P.y,r:.2,life:.5,c:'200,190,255'});burst(P.x,P.y,16,'#d8ccff',4);updShBtn()}
function updShBtn(){const b=document.getElementById('shBtn');if(!b)return;const on=state==='play'&&SHLD();if(b.hidden===on)b.hidden=!on;if(!on)return;const c=P.shCh??100,lbl=P.shield>0?'active':c>=100?'ready':Math.floor(c)+'%';if(updShBtn.l!==lbl){updShBtn.l=lbl;document.getElementById('shLbl').textContent=lbl;b.classList.toggle('empty',c<100&&!(P.shield>0))}}
function candleR(){const c=P.candle/100;return P.candle<=0?1.3:2.2+c*2.6}
function candleTick(dt){// candle burns down; fireplaces relight it; the flame lights hearths, closet doors and webs you touch
  if(P.mana>0){P.candle=Math.min(100,P.candle+P.mana*1.2);P.mana=0;txt(P.x,P.y-1.2,'CANDLE','#ffd27a',14)}
  const was=P.candle;P.candle=Math.max(0,P.candle-dt*.8);if(was>15&&P.candle<=15){txt(P.x,P.y-1.2,'candle low','#ffd27a',15)}if(was>0&&P.candle<=0){showBanner('CANDLE OUT','find a lit fireplace','#ff9ad0');sfx('lowmana')}
  if(SHLD()&&!(P.shield>0))P.shCh=Math.min(100,(P.shCh??100)+dt*100/13);updShBtn();
  const lit=P.candle>0;let near=null;
  for(const hh of hearths){const d=Math.hypot(hh.x-P.x,hh.y-P.y);if(hh.lit){if(d<3.2&&P.candle<100){P.candle=Math.min(100,P.candle+dt*35);near=hh}}else if(lit&&P.y>=hh.ty+1&&d<2.2){near=hh;P.litT+=dt;if(Math.random()<dt*12)parts.push({x:hh.tx+1+rnd(-.5,.5),y:hh.ty+1,vx:rnd(-.3,.3),vy:-1,life:.4,c:'#ffb040',s:.06});if(P.litT>=.9){P.litT=0;lightHearth(hh)}}}
  if(!near||near.lit)P.litT=Math.max(0,P.litT-dt);
  chopTick();}
const chopHits=new Map();
function chopTick(){// candlelit: the sword hacks through closet doors and webs, 3 hits each
  if(P.swordCd>0||introT>0||P.ice)return;/* frozen: his arm is too */
  if(!P.snare){/* caught in a web: cutting free comes first (a bug in reach still gets the swing, above) */for(const m of mites)if(!m.dead&&!(m.climb>0)&&!m.calm&&Math.hypot(m.x-P.x,m.y-P.y)<1.7)return;for(const b of beetles)if(Math.hypot(b.x-P.x,b.y-P.y)<1.9)return;for(const f of foes)if(Math.hypot(f.x-P.x,f.y-P.y)<1.9)return}
  let tg=null,bd=1.45;const x0=Math.floor(P.x),y0=Math.floor(P.y);
  if(P.snare){let hd=9;for(const k of webHeld(P.x,P.y)){const x=k%W+.5,y=((k/W)|0)+.5,d=Math.hypot(x-P.x,y-P.y);if(d<hd){hd=d;tg={k,web:1,x,y}}}}
  if(!tg)  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=x0+a,y=y0+b;if(x<0||y<0||x>=W||y>=H)continue;const k=x+y*W,d=Math.hypot(x+.5-P.x,y+.5-P.y);
    if(solid[k]===8&&d<bd+.2&&P.y>y){bd=d;tg={k:solid[k-1]===8?k-1:k,door:1,x:x+.5,y:y+.5}}
    else if(webT&&webT[k]>WEB_STICK&&!(webB[k]>0)&&(d<bd||(P.webbed>0&&d<1.1))){bd=d;tg={k,web:1,x:x+.5,y:y+.5}}}
  if(!tg&&P.webbed>0)tg={k:-1,web:1,x:P.x+Math.cos(P.aim)*.5,y:P.y+Math.sin(P.aim)*.5};
  if(!tg)return;
  P.swordCd=.3;P.swordT=.24;P.swDur=.24;P.swMode=.75;jets.length=0;FJ.on=0;P.swSweep=0;P.swA=Math.atan2(tg.y-P.y,tg.x-P.x);P.aim=P.swA;P.swId++;sfx('slash');
  if(P.webbed>0)P.webbed=Math.max(0,P.webbed-.4);
  const n=(chopHits.get(tg.k)||0)+1;
  if(tg.door){burst(tg.x,tg.y,8,'#8a5a32',4);shake=Math.max(shake,.1);if(n>=3){chopHits.delete(tg.k);for(const kk of[tg.k,tg.k+1])if(solid[kk]===8){solid[kk]=0;furn[kk]=0}fieldDirty=true;sfx('crack');burst(tg.x+.5,tg.y,22,'#a8743e',6);txt(tg.x+.5,tg.y-1,'SMASHED','#e8c890',15)}else{chopHits.set(tg.k,n);txt(tg.x,tg.y-.8,'×'.repeat(n),'#e8c890',12)}}
  else{burst(tg.x,tg.y,8,'#efe6d8',3);if(tg.k<0)return;if(n>=3){chopHits.delete(tg.k);const cx=tg.k%W,cy=tg.k/W|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const kk=cx+a+(cy+b)*W;if(kk>=0&&kk<N){webT[kk]=0;chopHits.delete(kk)}}if(P.webbed>0)P.webbed=0;burst(tg.x,tg.y,18,'#efe6d8',4);txt(tg.x,tg.y-.8,'CUT','#efe6d8',14)}else{chopHits.set(tg.k,n)}}}
/* one blow of the sword: an arc of half-width arc (radians) round angle A, reach SR, D the damage a big foe takes (nests, heads and the stunned take more) */
/* the held sword's two-handed swing (owner, Dec 11): SW_DUR s long; it is raised overhead for the first SW_UP of it, then cuts down and across the aim, and the blow lands as the cut passes SW_LAND */
const SW_DUR=.34,SW_UP=.38,SW_LAND=.4;
/* the swing's pose at p (0..1): the overhead angle, the cut's angle once it has begun (null while raising), and how far raised (1 overhead). Forehand and backhand by turns (P.swId) */
function swingPose(p){const A=P.swA,Wr=a=>((a+Math.PI)%6.283+6.283)%6.283-Math.PI,ca=Math.cos(A),side=Math.abs(ca)>.8;let s,aUp,dir,aEnd;
  let low=false,chop=false;if(side){s=Math.sign(ca);if(P.swId&1){low=true;aUp=A+s*(Math.PI-.6)/* side on, every other swing: drawn back low behind him, then a rising cut under and up through the aim (owner: the side swings must not all be the same) */;dir=-s;aEnd=A-s*.4}else{aUp=-Math.PI/2-s*.45/* or wound up over the shoulder, leaning back */;dir=Math.sign(Wr(A-aUp))||s;aEnd=A+dir*.4/* and chopped down through the aim, held near level so the blade shows its full reach */}}
  else if(!(P.swId&1)&&Math.sin(A)>0){/* facing us, every other swing: wound up high over his other (torch) shoulder and slashed down and across the other way, east to west on the way down (owner: the plain side to side sweep read wrong, and a chop on the sword side looked like the first swing) */s=-1;dir=1;aUp=-Math.PI/2+.7;aEnd=A+dir*.5;low=false;chop=true}
  else{dir=Math.abs(ca)>.3?Math.sign(ca):(P.swId&1)?-1:1/* toward or away from us: a wide sweep across his front (or across above him), forehand and backhand by turns; a diagonal starts on its own side */;s=Math.sin(A)>0?-dir:dir/* the side he twists toward in the wind-up (-s) */;aUp=A-dir*1.75/* drawn back out at his side, not overhead (owner: it must clear the whole arc in front, not stop half way) */;aEnd=A+dir*1.5}
  let d=Wr(aEnd-aUp);if(dir>0&&d<0)d+=6.283;if(dir<0&&d>0)d-=6.283;
  /* held pixel frames, not a smooth sweep (owner: smooth read as wooden): a half-lift, the wind-up held overhead, one fast smear frame mid-cut (the blow lands), then the follow-through held at the end */
  if(p<SW_UP)return{s,aUp,d,a:null,raise:p<.1&&(side||chop)&&!low?.5:1/* the half-lift only for the overhead chop: elsewhere it would drag the blade across his face */,cut:0,sweep:!side&&!chop,low,chop};const e=p<.52?.55:1;return{s,aUp,d,a:aUp+d*e,raise:1-e,cut:e,sweep:!side&&!chop,low,chop}}
/* start a two-handed swing: the blow itself waits for the cut (swordTick) */function swordSwing(A,SR,arc,D){tireAdd(TIRE.swing);P.swordT=SW_DUR;P.swDur=SW_DUR;P.swMode=SW_DUR+.3;jets.length=0;FJ.on=0;P.swA=A;P.aim=A;P.swId++;P.swPend={A,SR,arc,D}}
/* wide cut: the arc's half-width grows each level until at 5 it hits all round him */const swArc=()=>MOD('wide')>=MOD_MAX?3.3:1.15+(Math.PI-1.15)*MOD('wide')/MOD_MAX,
  /* back cut: every swing also cuts behind him, a little shorter and lighter, longer and harder each level */bcutR=SR=>SR*(.7+.06*MOD('bcut')),bcutD=D=>Math.round(D*(.4+.12*MOD('bcut')));
function swordTick(){const q=P.swPend;if(!q)return;if(!(P.swordT>0)||1-P.swordT/(P.swDur||SW_DUR)>=SW_LAND){P.swPend=null;sfx('slash');swordBlow(q.A,q.SR,q.arc,q.D);const bk=MOD('bcut')&&q.arc<Math.PI;
  if(bk)swordBlow(q.A+Math.PI,bcutR(q.SR),Math.min(1.15,Math.PI-q.arc),bcutD(q.D));if(MOD('wide')||MOD('blade')||bk)P.cutFx={A:q.A,hw:q.arc,R:q.SR,w:MOD('wide'),l:MOD('blade'),bk:bk?{hw:Math.min(1.15,Math.PI-q.arc),R:bcutR(q.SR)}:null,t:.2,T:.2}/* drawCutFx */}}
function swordHit(A,SR,arc,D){P.swordT=.24;P.swDur=.24;P.swMode=.75;P.swA=A;P.aim=A;P.swId++;sfx('slash');swordBlow(A,SR,arc,D)}
function swordBlow(A,SR,arc,D){jets.length=0;FJ.on=0;const inArc=(x,y,rad)=>Math.hypot(x-P.x,y-P.y)-rad<SR&&angDiff(Math.atan2(y-P.y,x-P.x),A)<arc;let hit=false;
  for(const m of mites)if(!m.dead&&!(m.climb>0)&&!m.dig&&inArc(m.x,m.y,m.r)){if(m.kind==='pill'&&curl(m,Math.cos(A),Math.sin(A)))continue;if(m.giant){m.hp-=D;hit=true;burst(m.x,m.y,4,'#5a6e98',2);if(m.hp<=0)killMite(m);continue}/* a forest centipede takes a dozen swings */killMite(m)}
  for(const b of beetles)if(!b.dead&&inArc(b.x,b.y,.55)){hurtBeetle(b,b.state==='stun'||b.state==='rest'?D*2:D);hit=true}
  for(const f of foes)if(!f.dead&&inArc(f.x,f.y,.35)){hurtFoe(f,D);hit=true}for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die'&&inArc(g.x,g.y,.35)){hurtGhoul(g,D);hit=true}for(const e of bogFoes())if(bogFoeLive(e)){const[x,y]=bogFoeAt(e);if(inArc(x,y,bogFoeR(e))){hurtBogFoe(e,D);hit=true}}for(const e of skulls){let wk=false;for(let q=0;q<=6&&!wk;q++){/* the sword's arc over the tongue and eyes first */const sg=skullTongueSeg(e),E=skullEyes(e),pts=[...(sg?[[sg[0]+(sg[2]-sg[0])*q/6,sg[1]+(sg[3]-sg[1])*q/6]]:[]),...(q<2?[E[q]]:[])];for(const[x,y]of pts)if(!wk&&inArc(x,y,.3))wk=skullWeakHit(e,x,y,.2,D)}if(wk){hit=true;continue}if(SK_FIGHT&&e.st!=='dead'&&inArc(e.x,e.y,1.5)){hurtSkull(e,D);hit=true}}
  if(gard&&gard.striders)for(const S of gard.striders)if(S.big&&!S.dead&&inArc(S.x,S.y,.45)){stridHurt(S,Math.round(D/4));hit=true}
  for(const n of nests)if(n.state==='active'&&inArc(n.fx,n.fy,.4)){hurtNest(n,D*1.2);hit=true}
  for(const c of cents)c.segs.forEach((sg,i)=>{if(sg.hidden||sg.sw===P.swId||!inArc(sg.x,sg.y,(SEGR*(c.sz||1))))return;sg.sw=P.swId;hit=true;
    if(i===0&&(!BC(c)||sg.flesh))hurtCent(c,D*1.2,sg);else if(sg.flesh){hurtCent(c,D*.9,sg);recoil(c)}else if(BC(c)){sfx('clang')}else{sg.armor--;burst(sg.x,sg.y,8,'#8a6a50',4);if(sg.armor<=0){sg.flesh=true;burst(sg.x,sg.y,14,'#e07a8a',5);txt(sg.x,sg.y-.7,'ARMOR OFF','#ffcf5a',16)}}});
  if(hit){sfx('clang');shake=Math.max(shake,.12);hitstop=Math.max(hitstop,.04);burst(P.x+Math.cos(A)*1,P.y+Math.sin(A)*1,10,'#fff6d8',5)}return hit}
/* Tab (or the phone's Sword/Flame button): one weapon in hand at a time; the flamethrower hangs on his back with its torch lit while the sword is out */
function swapWeapon(){if(state!=='play'||CANDLE()||P.cocoon)return;if(BOTH()){P.swReq=.25;return}/* both in hand: the button swings by hand */P.weapon=P.weapon==='sword'?'flame':'sword';jets.length=0;FJ.on=0;P.swordT=0;P.swordCd=Math.max(P.swordCd,.15);sfx(P.weapon==='sword'?'slash':'whoosh');updBtns()}
function grantWhip(){sfx('up');const first=!whipUnlocked;if(first){whipUnlocked=true;try{localStorage.setItem('wx_whip','1')}catch(e){}}
  P.whip=Math.min(10,P.whip+1);showBanner(first?'BOSS WEAPON: SEGMENT WHIP':'WHIP GROWS',`${P.whip+3} segments · reach ${whipR().toFixed(1)}`,'#ff8a6a');txt(P.x,P.y-1.6,first?'BOSS WEAPON UNLOCKED':P.whip>1?'WHIP GROWS':'SEGMENT WHIP','#ffcf5a',first?22:20);txt(P.x,P.y-.9,`segment whip · ${P.whip+3} segments`,'#ff8a6a',16);hitstop=.12;shake=.3}

