// ---- the talk overlay: its own crisp canvas over the game (and its CRT pass): letterbox, the portrait screen, the box, the cards
let TKC=null;
function pubCanvas(){if(TKC)return TKC;const c=document.createElement('canvas');c.id='talk';c.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:6;touch-action:none;display:none;image-rendering:pixelated';
  document.getElementById('stage').appendChild(c);c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();unlockAudio();if(!PUB)return;const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,S=PUB.skip,in_=(b,m)=>x>=b[0]-m&&x<=b[0]+b[2]+m&&y>=b[1]-m&&y<=b[1]+b[3]+m;
    if(S&&in_(S,0)){pubSkip();return}for(const b of PUB.btns||[])if(in_(b,6)){pubAct(b[4]);return}pubAct('any')});
  return TKC=c}
function pubSkip(){if(!PUB)return;PUB.hpOut=PUB.hpOut??P.hp;pubLeave()}
const pubPhone=()=>VW<700;
function pubTopH(){return 62}
function pubBoxH(){return pubPhone()?196:168}
function pubBoxOn(){return PUB&&(PUB.lines||PUB.st==='port')}
// the portrait screen: their portrait, waist up, lit by the candle in front of them and the hearth behind; his sword when he guards or strikes; the cards
function pDrawPort(g,w,h,dp){const U=PUB,P_=TALK_PAL,th=Math.round(pubTopH()*dp),bh=Math.round(pubBoxH()*dp),ah=h-th-bh;g.fillStyle='#000';g.fillRect(0,th,w,ah);
  const ln=pubLine(),talking=ln&&ln.who==='local'&&U.tp<ln.text.length&&U.ph==='talk';
  pBuild({pose:U.lp,k:U.lpk,mood:pMood(),talk:talking&&Math.floor(U.tp/3)%2?1:0,blink:U.blinkT<0&&U.local.alive,disarmed:U.disarmed,wounds:U.wounds,glint:U.ph==='wind'||U.ph==='swing'?1:0});
  const fl=1+.06*Math.sin(t*9.1)+.04*Math.sin(t*23.7+1),cv=pShade({ci:1.05*fl,hi:.85+.05*Math.sin(t*3.3),flash:U.pflash,t}),sg=cv.getContext('2d');
  if(U.ph==='jswing')pSword(sg,'swing',Math.min(1,U.pt/.22));else if(U.guardT>0||U.ph==='parry'||U.ph==='counter')pSword(sg,'guard',U.ph==='parry'?1:Math.min(1,(ENC.talk.early-U.guardT)*8+.3));
  const s=Math.max(1,Math.floor(Math.min(w*.94/PW,(ah-8*dp)/PH))),pw=PW*s,phh=PH*s;let px=Math.round((w-pw)/2),py=th+Math.round((ah-phh)/2);
  if(U.shake>0){px+=Math.round(rnd(-1,1)*U.shake*s*3);py+=Math.round(rnd(-1,1)*U.shake*s*3)}
  const fu=Math.max(1,Math.round(dp)),fc=U.ph==='wind'&&U.pt<.09?P_.r:P_.P;g.fillStyle=fc;g.fillRect(px-2*fu,py-2*fu,pw+4*fu,phh+4*fu);g.fillStyle='#000';g.fillRect(px-fu,py-fu,pw+2*fu,phh+2*fu);
  g.imageSmoothingEnabled=false;g.drawImage(cv,0,0,PW,PH,px,py,pw,phh);
  if(U.jflash>0){g.fillStyle=`rgba(160,40,72,${(U.jflash*.45).toFixed(3)})`;g.fillRect(px,py,pw,phh)}
  for(const q of U.sparks){g.fillStyle=q.c;g.fillRect(px+Math.round(q.x*PA)*s,py+Math.round(q.y*PA)*s,s,s)}
  if(U.cards){const C=U.cards,n=C.deck.length;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(px,py,pw,phh);const cu=clamp(Math.floor(pw*.86/((n+1)*13)),1,s);pDrawCards(g,C,px+pw/2,py+phh*.5,cu,P_,U.ph)}}
// Joryn, small in the box: his face by mood, the candle's flicker on it and the hearth's rim down one side; his health under it
function pDrawJoryn(g,x,y,PU,dp){const U=PUB,P_=TALK_PAL,m=P.hp<=P.max/2&&U.jMood!=='hard'?'hurt':U.jMood||'calm',J=jFace(m),pw=32*PU;
  g.fillStyle=U.jflash>0?P_.r:P_.P;g.fillRect(x-PU,y-PU,pw+2*PU,pw+2*PU);g.drawImage(J.c,0,0,32,32,x,y,pw,pw);
  const fl=.5+.5*Math.sin(t*9.1)*Math.sin(t*3.7);g.fillStyle=`rgba(0,0,0,${(.12+.1*fl).toFixed(3)})`;g.fillRect(x,y,pw,pw);
  g.fillStyle=`rgba(200,120,58,${(.45+.25*fl).toFixed(3)})`;for(const[a,b]of J.rim)g.fillRect(x+a*PU,y+b*PU,PU,PU);
  if(U.jflash>0){g.fillStyle=`rgba(208,80,122,${(U.jflash*.6).toFixed(3)})`;g.fillRect(x,y,pw,pw)}
  const pu=Math.max(2,PU*2),n=Math.ceil(P.max);for(let i=0;i<n;i++){g.fillStyle=i<P.hp?P_.r:P_.p;g.fillRect(x+i*(pu+PU),y+pw+3*PU,pu,pu)}}
function pDrawBox(g,w,h,dp,U_,PU,ph,pad){const U=PUB,P_=TALK_PAL,bh=Math.round(pubBoxH()*dp),y0=h-bh,ln=pubLine(),pw=32*PU,fx=pad+PU,fy=y0+pad+PU;
  pDrawJoryn(g,fx,fy,PU,dp);
  // the buttons: STRIKE and BLOCK, always there (X and Z on a keyboard)
  const hotS=U.ph==='counter',btn=(lab,kind,x,y,bw,bhh,hot)=>{g.fillStyle=P_.r;g.fillRect(x,y,bw,bhh);g.fillStyle=hot&&Math.floor(t*8)%2?P_.p:'#000';g.fillRect(x+U_,y+U_,bw-2*U_,bhh-2*U_);
    const lw=(lab.length*6-1)*U_;tText(g,lab,x+Math.round((bw-lw)/2),y+Math.round((bhh-7*U_)/2),U_,kind==='block'?P_.w:P_.r);U.btns.push([x/dp,y/dp,bw/dp,bhh/dp,kind])};
  let tr=w-pad;
  if(ph){const bw=Math.round(112*dp),bhh=Math.round(50*dp),by=h-pad-bhh;btn(TALK.ui.strike,'strike',w-pad-bw,by,bw,bhh,hotS);btn(TALK.ui.block,'block',w-pad*2-bw*2,by,bw,bhh,false)}
  else{const lab=TALK.ui.strikeKey,bw=Math.round(Math.max(150,(lab.length*6+6)*3)*dp),bhh=11*U_;btn(lab,'strike',w-pad-bw,y0+pad,bw,bhh,hotS);btn(TALK.ui.blockKey,'block',w-pad-bw,y0+pad+bhh+3*U_,bw,bhh,false);tr=w-pad*2-bw}
  const tx=fx+pw+PU+Math.round(pad*1.5),cols=Math.max(8,Math.floor((tr-tx)/(6*U_))),maxL=ph?3:4;
  if(U.ph==='choose'&&U.opts){tText(g,TALK.who.joryn.name,tx,y0+pad,U_,P_.T);U.opts.forEach(([k,lab],i)=>{const yy=y0+pad+12*U_*(i+1),on=i===U.sel,str=(on?'> ':'  ')+(ph?'':(i+1)+' ')+lab,lw=(str.length*6)*U_;
      tText(g,str,tx,yy,U_,on?P_.w:P_.P);U.btns.push([tx/dp,(yy-3*U_)/dp,Math.max(lw,60*U_)/dp,13*U_/dp,'c'+i])});return}
  if(ln){const sp=TALK.who[ln.who]||TALK.who.local;tText(g,sp.name,tx,y0+pad,U_,P_.T);tWrap(ln.text.slice(0,Math.floor(U.tp)),cols).slice(0,maxL).forEach((l,i)=>tText(g,l,tx,y0+pad+10*U_*(i+1)+2*U_,U_,P_.w));
    if(U.ph==='talk'&&U.tp>=ln.text.length&&(U.T%1.2)<.85){const pr=ph?TALK.ui.tap:TALK.ui.press,lw=(pr.length*6-1)*U_;tText(g,pr,ph?tx:tr-lw,ph?h-pad-7*U_-Math.round(58*dp):h-pad-7*U_,U_,P_.P)}}}
function pubDraw(){const c=TKC;if(!c)return;if(!PUBM||!PUB||state!=='play'){if(c.style.display!=='none')c.style.display='none';return}c.style.display='block';
  const dp=Math.max(1,devicePixelRatio||1),w=Math.round(VW*dp),h=Math.round(VH*dp);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
  const ph=pubPhone(),U=Math.max(1,Math.round((ph?2:3)*dp)),PU=Math.max(1,Math.round((ph?2:3)*dp)),pad=4*U,P_=TALK_PAL,port=PUB.view==='port'&&PUB.st==='port';PUB.btns=[];
  if(port)pDrawPort(g,w,h,dp);
  // letterbox top (hides the HUD while the scene plays) and the skip control
  const th=Math.round(pubTopH()*dp);g.fillStyle='#000';g.fillRect(0,0,w,th);g.fillStyle=P_.n;g.fillRect(0,th,w,1);
  {const lab=TALK.ui.skip+(ph?'':' ESC'),sw=(lab.length*6-1)*U,sx=w-pad-sw,sy=Math.round((th-7*U)/2);tText(g,lab,sx,sy,U,P_.P);PUB.skip=[(sx-pad)/dp,0,(sw+pad*2)/dp,th/dp]}
  if(PUBDBG){const od=Math.round(attackOdds(pubTemper())*100);tText(g,ph?`I${STATS.intim} R${STATS.ruth} C${STATS.comp} K${STATS.kills} O${od}${PUB.hot?' HOT':''}`:`INT ${STATS.intim}  RUTH ${STATS.ruth}  COMP ${STATS.comp}  KILLS ${STATS.kills}  ODDS ${od}  ${PUB.hot?'HOT':'R REPLAY H HOT'}`,pad,Math.round((th-7*U)/2),Math.max(1,Math.round(2*dp)),P_.T)}
  // the box
  if(pubBoxOn()){const bh=Math.round(pubBoxH()*dp),y0=h-bh;g.fillStyle='#000';g.fillRect(0,y0,w,bh);g.fillStyle=P_.B;g.fillRect(0,y0,w,Math.max(1,Math.round(dp)));
    if(port)pDrawBox(g,w,h,dp,U,PU,ph,pad);
    else{const ln=pubLine();if(ln){const sp=TALK.who[ln.who]||TALK.who.local,face=faceCan(sp.face),pw=32*PU,fx=pad+PU,fy=y0+pad+PU;g.fillStyle=P_.P;g.fillRect(fx-PU,fy-PU,pw+2*PU,pw+2*PU);g.drawImage(face,0,0,32,32,fx,fy,pw,pw);
      const tx=fx+pw+PU+Math.round(pad*1.5),cols=Math.max(8,Math.floor((w-tx-pad)/(6*U)));tText(g,sp.name,tx,y0+pad,U,P_.T);tWrap(ln.text.slice(0,Math.floor(PUB.tp)),cols).slice(0,ph?4:3).forEach((l,i)=>tText(g,l,tx,y0+pad+10*U*(i+1)+2*U,U,P_.w));
      if(PUB.tp>=ln.text.length&&(PUB.T%1.2)<.85){const pr=ph?TALK.ui.tap:TALK.ui.press,lw=(pr.length*6-1)*U;tText(g,pr,w-pad-lw,h-pad-7*U,U,P_.P)}}}}
  // fades (to black and back)
  if(PUB.fade>.003){g.fillStyle=`rgba(0,0,0,${Math.min(1,PUB.fade).toFixed(3)})`;g.fillRect(0,0,w,h)}}
// keys while the scene plays: X strikes, Z blocks, arrows/W/S and 1-3 pick, Esc skips, anything else advances (M and L still mute and switch the look)
const PUBKEY={x:'strike',z:'block',arrowup:'up',w:'up',arrowdown:'down',s:'down',enter:'enter',' ':'enter','1':'c0','2':'c1','3':'c2'};
addEventListener('keydown',e=>{if(!PUBM||!PUB||state!=='play')return;const k=e.key.toLowerCase();if(k==='m'||k==='l'||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;unlockAudio();
  if(k==='escape'){pubSkip();return}if(PUBDBG&&k==='r'){pubStart({hot:PUB.hot});return}if(PUBDBG&&k==='h'){PUB.hot=!PUB.hot;return}if(['shift','control','alt','meta','tab'].includes(k))return;pubAct(PUBKEY[k]||'any')},true);
window.PUBDBG={start:o=>pubStart(o),hot:v=>{window.PUBHOT=v===undefined?1:v;if(PUB)PUB.hot=!!window.PUBHOT},stats:()=>STATS||statsLoad(),card:k=>{window.PUBCARD=k},
  state:()=>PUB&&{st:PUB.st,view:PUB.view,ph:PUB.ph,pt:PUB.pt,line:PUB.line,lp:PUB.lp,sched:PUB.sched,opts:PUB.opts&&PUB.opts.map(o=>o[0]),res:PUB.res,local:{x:PUB.local.x,y:PUB.local.y,hp:PUB.local.hp,alive:PUB.local.alive,gone:PUB.local.gone},disarmed:PUB.disarmed,hp:P.hp,P:[P.x,P.y]},
  act:k=>pubAct(k||'any'),step:n=>{window.PUBFREEZE=1;pubTick.man=1;for(let i=0;i<n;i++){if(state!=='play')break;update(1/60);if(PUBM&&PUB)pubTick(1/60)}pubTick.man=0;return state}};

