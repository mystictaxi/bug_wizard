// PAINTED MAP PLAY (the editor's Play tools, src/editor/ed-play.js): paint.play = {nests, picks, ev, npcs, face, wild} and the danger layer dz.
//   nests  {x,y,k,n,r,tm,re,rt}  n creatures (re: hatch again forever, rt seconds after one is gone) of kind k round x,y, each with a territory r tiles (src/creatures/territory.js) and a temper:
//          hostile (as they are), calm (leaves him be till it's hurt: m.calm), harmless (never hurts him: e.harmless, read by hurtPlayer)
//   picks  {x,y,k,in}      a thing lying to take: oil (mana), bombs, tonic (drops[]), any gear (GEAR_IT id, into the bag: gearGive), or a chest
//                          (the abbey's stone chest, furniture CHEST) holding one of those; walk into it and it opens
//   ev     {k:'entry'}     a named arrival spot (and his facing there)   {k:'door'}  walk onto it: to another map (to), at its arrival spot (at); lock
//          {k:'exit',w,h}  a box he walks into: to another map             {k:'trig',w,h,act}  a box that, entered, does one thing from a fixed list:
//                          text (a line, as a banner), pan (the view looks at a spot a moment), wave (n of a kind come in from its edges), lock / unlock a door
//   npcs   {x,y,name,look,lines}  someone standing; come close and they say their lines in turn, a bubble over them
//   swarm  {x,y,z}       a bug nest that sends formations down at him, its back to a north wall, tree line or cliff (src/outdoors/painted-nest.js)
//   boss   {x,y,w,h,k,m}  tiles that bring on a boss (src/bosses/boss-intro.js)
//   dz     poison mist: still puffs of the head's gas cloud (skull-burp.js) over it; it stings and tires him unless he wears the veil ring
const PMP={talkR:2.4,talkT:3.4,pan:[.7,1.6]/* s: the view's swing out, its hold */,gasGap:1.3/* tiles between mist puffs */,chunk:6/* tiles: the mist is drawn in pieces this size (each its own cloud) */};
// the nest kinds: the creatures in the game, made the way the monster arena makes them (ARN_KINDS, arenaPut: src/modes/arena.js), and the
// creatures Gage made from a picture (src/creatures/proto.js), each nest carrying its whole def (they live in his browser): [kind, label]
function pmNestKinds(){const L=ARN_KINDS[0][1].map(k=>[k[0],k[1]]);for(const d of(typeof PRL!=='undefined'&&PRL)||[])L.push(['@'+d.id,d.name||'my creature']);for(const v of MON.vars)L.push(['~'+v.id,v.name]);return L}
/* everything that fights, to tell the new ones from the old */const pmFoesNow=()=>[...mites,...ghouls,...bogFoes()];
/* one of his own placed on a map is a copy: how it wanders is taken from the saved one, where this browser has it */
function pmWan(q,k){const o=q.def||q.mon,L=(k[0]==='@'?PRL:MON.vars)||[],s=o&&L.find(d=>d.id===k.slice(1));if(!s)return;if(s.wan)o.wan={...s.wan};else delete o.wan}
function pmMake(q,k,x,y){pmWan(q,k);const was=new Set(pmFoesNow());if(k[0]==='@'&&q.def)protoSpawn(q.def,x,y);else if(k[0]==='~'){const v=monReadVar(q.mon)||MON.vars.find(v=>v.id===k.slice(1));if(v)arenaPut(v.base,[x,y]);return pmFoesNow().filter(e=>!was.has(e)&&(monDress(e,v),1))}else arenaPut(k,[x,y]);return pmFoesNow().filter(e=>!was.has(e)&&(monDress(e),1))}
/* the map's own data: a painted wood's, or an interior's */const pmDoc=()=>gard&&gard.pm||INM&&L1.paint||null,pmPlay=()=>{const D=pmDoc();return D&&D.play||null};
const pmWild=()=>{const P=pmPlay();return!P||(P.wild??(P.nests&&P.nests.length?0:1))};
// free ground near a spot, for a creature or a thing (not in a wall, a rock or a pond)
function pmFreeNear(x,y,r){for(let i=0;i<24;i++){const a=Math.random()*6.283,d=i?Math.random()*r:0,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d,k=Math.floor(px)+Math.floor(py)*W;if(px>1&&py>1&&px<W-1&&py<H-1&&!solid[k]&&!wetTile(px,py)&&(INM?!inStep[k]:!gard.edgeF||pmF(px,py)>.8))return[px,py]}return[x,y]}
function pmTemper(e,tm,r,x,y){e.terr={x,y,r};const bug=mites.includes(e);if(bug)e.scout=true;
  if(tm==='calm'){if(bug)e.calm=e.hp||1/* any hurt wakes it (creatures-update.js) */;e.harmless=2/* no calm of its own: harmless till hurt (hurtBogFoe) */}
  if(tm==='harmless'){e.harmless=1;if(bug)e.calm=-1/* never woken */}}
function pmNestsPlace(){const P=pmPlay();PMN.length=0;if(!P)return;for(const q of P.nests||[]){const N={q,t:0};PMN.push(N);for(let i=0;i<(q.n||1);i++)pmNestOne(N)}}
function pmNestOne(N){const q=N.q;if(sancAt(q.x,q.y))return;/* none in a sanctuary */const [x,y]=pmFreeNear(q.x,q.y,Math.min(2.5,q.r*.4));for(const e of pmMake(q,q.k,x,y)){pmTemper(e,q.tm,q.r||6,q.x,q.y);e.pmn=N}}
/* a nest set to come back forever: once one of its creatures is gone, another hatches q.rt seconds later, while he is not standing on the nest */
const PMN=[];
function pmNestTick(dt){if(!PMN.some(N=>N.q.re))return;pmNestTick.c=(pmNestTick.c||0)+dt;if(pmNestTick.c<.5)return;const st=pmNestTick.c;pmNestTick.c=0;const F=pmFoesNow();
  for(const N of PMN){if(!N.q.re)continue;/* its own that still live, found by their mark: a death puts copies back (death-reset.js) */if(F.filter(e=>e.pmn===N&&!(e.hp<=0)&&!e.dead).length>=(N.q.n||1)){N.t=0;continue}N.t+=st;if(N.t>=(N.q.rt??20)&&Math.hypot(P.x-N.q.x,P.y-N.q.y)>4){N.t=0;pmNestOne(N)}}}
// pickups: oil, bombs and kits are drops; gear lies as its own icon (d.gear); a chest is the stone chest, its thing hidden in it
const PMP_DROP={mana:{kind:'mana',v:40},bombs:{kind:'bombs',v:2},kit:{kind:'kit'}};
function pmDropOf(k,x,y){if(PMP_DROP[k])return{...PMP_DROP[k],x,y,life:1e9};if(GEAR_IT[k])return{kind:'gear',gear:k,x,y,life:1e9};return null}
function pmPicksPlace(){const P=pmPlay();if(!P)return;G_CH.length=0;for(const q of P.picks||[]){if(q.k==='chest'){const x=Math.floor(q.x-.5),y=Math.floor(q.y),ks=[x+y*W,x+1+y*W];if(ks.some(k=>solid[k]))continue;for(const k of ks){furn[k]=FT.CHEST;solid[k]=2}const d=pmDropOf(q.in||'mana',x+1,y+.5);if(d){d.hid=ks.slice();drops.push(d)}G_CH.push({x,y,ks,t:0});continue}
  const d=pmDropOf(q.k,q.x,q.y);if(d)drops.push(d)}}
const G_CH=[];/* the chests on a painted map, like the abbey's (L1.chests) */
function pmChestTick(dt){for(const c of G_CH){if(furn[c.ks[0]]!==FT.CHEST)continue;const dx=Math.max(c.x-P.x,0,P.x-(c.x+2)),dy=Math.max(c.y-P.y,0,P.y-(c.y+1));
  if(Math.hypot(dx,dy)<.62&&Math.hypot(P.inx||0,P.iny||0)>.3){c.t+=dt;if(c.t>.35){for(const k of c.ks)furn[k]=FT.CHESTO;sfx('crack');shake=Math.max(shake,.12);for(const d of drops)if(d.hid&&d.hid.some(k=>c.ks.includes(k))){d.hid=null;d.rise=0;const cx=c.x+1,cy=c.y+.5,ax=P.x-cx,ay=P.y-cy,l=Math.hypot(ax,ay)||1;d.x=cx+ax/l*1.1;d.y=cy+ay/l*1.1}}}else c.t=Math.max(0,c.t-dt*2)}}
// a gear pickup: taken into the bag (or straight on, in a free slot) with its name
function pmGearTake(d){if(Math.hypot(d.x-P.x,d.y-P.y)>.7)return;d.life=0;if(!gearHas(d.gear))gearGive(d.gear);sfx('pickup');burst(d.x,d.y-.5,10,'#c9a14a',3);const g=GEAR_IT[d.gear];showBanner(g.nm.toUpperCase(),g.d,'#e8c870')}
function pmGearDraw(d){litPick(d.x,d.y,()=>{const u=Math.max(1,Math.round(TS/16)),x=Math.round(X(d.x)),y=Math.round(Y(d.y)+Math.sin(t*4+d.x)*2);gearIcon(ctx,d.gear,x-6*u,y-8*u,u)},0)}
// characters: the editor's people stand where they were put (npcs[]), turned to you as you come; their lines in turn while you're near
function pmNpcsPlace(){const P=pmPlay();if(!P)return;for(const q of P.npcs||[])npcs.push({kind:'worb',x:q.x,y:q.y,pm:q,li:0,sayT:0,say:''})}
/* Gage: a character speaks only when he presses Action beside it (act.js shows a talk icon over its head), in a box under him, classic RPG style:
   the line types out, Action shows it whole, then the next line, and after the last the box closes; while it is open the world holds still and he stays put */
/* o: who he is talking to, {pm: {name, lines}}. A line is what they say, or [1, what Worb says himself]. A boss that speaks in its own scene (a dragon) also has tick(dt): it goes on moving meanwhile, snd: its voice, and face(c, x, y, S): its portrait */
const PMT={o:null,pic:[],li:0,r:0,cps:40/* letters a second */,h:0/* how much of the view's height the box takes, at its tallest in this talk */};
function pmNpcTick(dt){const o=PMT.o;if(!o)return;PMT.r+=dt*PMT.cps;if(o.tick)o.tick(dt);else if(!npcs.includes(o))PMT.o=null}
const pmLine=o=>{const q=o.pm.lines[PMT.li];return Array.isArray(q)?[q[0],String(q[1])]:[0,String(q||'')]}/* [is it Worb, the words] */,pmVoice=o=>sfx(!pmLine(o)[0]&&o.snd||'voice');
function pmNpcNear(){let b=null,bd=PMP.talkR;for(const o of npcs){if(!o.pm||!(o.pm.lines||[]).length)continue;const d=Math.hypot(P.x-o.x,P.y-o.y);if(d<bd&&talkFacing(o.x,o.y)){bd=d;b=o}}return b}
function pmNpcTalk(o){const L=o.pm.lines;if(PMT.o!==o){PMT.o=o;PMT.pic=[];PMT.h=0;PMT.li=0;PMT.r=0;pmVoice(o);return}
  if(PMT.r<pmLine(o)[1].length){PMT.r=1e9;return}if(++PMT.li>=L.length){PMT.o=null;return}PMT.r=0;pmVoice(o)}
/* the box (Gage): big, a portrait framed on the left with the name under it, the words to its right. No portraits drawn yet: the character's own figure, lit, stands in */
function pmNpcSays(){const o=PMT.o;if(!o)return;const[him,line]=pmLine(o),U=PHN()?2:4/* big NES letters, half that on a phone's small view */,UN=PHN()?1.5:3/* the name a size smaller */,zs=(!STUDIO&&ZOOM.s)||1,vx0=VIEW.on?VW/2+(VIEW.x-VW/2)/zs:0,vw=VIEW.on?VIEW.w/zs:VW,vy0=VIEW.on?VIEW.y:0,vh=VIEW.on?VIEW.h:VH,
    pw=9*U/* breathing room inside the frame (Gage) */,PF=36*U/* the portrait's frame */,GAP=4*U/* between the portrait and the name */,nm=him?'Worb':o.pm.name||'',nc=Math.max(Math.ceil(PF*1.15/(7*UN)),...nm.split(' ').map(q=>q.length)),NL=nm?tWrap(nm,nc):[]/* a long name goes on two lines, or it would squeeze the words out of the box */,cw=Math.max(PF,...NL.map(q=>tBigW(q,UN))),w=Math.round(vw)/* edge to edge of the play view (Gage) */,tx=pw+cw+pw,cols=Math.max(8,Math.floor((w-tx-pw)/(7*U))),L=tWrap(line,cols),
    h=Math.max(PF+(nm?GAP+(NL.length*10-3)*UN:0),Math.max(3,L.length)*10*U-3*U)+2*pw,bx=Math.round(vx0),by=Math.round(vy0+vh-h),c=ctx,WH='#fcfcfc'/* name and text white (Gage) */,BL='#1b2050'/* the HUD boxes' blue edge */;
  PMT.h=Math.max(PMT.h,h/vh);c.save();/* black, with the blue edge the other HUD boxes have (inv-panel) */c.fillStyle=BL;c.fillRect(bx,by,w,h);c.fillStyle='#000';c.fillRect(bx+U,by+U,w-2*U,h-2*U);
  const fx=bx+pw+Math.round((cw-PF)/2),fy=by+pw;c.fillStyle=BL;c.fillRect(fx-U,fy-U,PF+2*U,PF+2*U);c.fillStyle='#000';c.fillRect(fx,fy,PF,PF);pmPortrait(him?{him:1}:o,fx,fy,PF);
  NL.forEach((q,i)=>tBigA(c,q,bx+pw+cw/2,fy+PF+GAP+i*10*UN,UN,WH,null,'center'));
  let y=by+pw,n=Math.floor(PMT.r);for(const l of L){if(n<=0)break;tBigA(c,l.slice(0,n),bx+tx,y,U,WH,null,'left');n-=l.length+1;y+=10*U}
  if(PMT.r>=line.length&&(Math.floor(t*2)&1)){/* done: a small blinking arrow, Action for more */const ax=bx+w-pw-5*U,ay=by+h-pw-3*U;c.fillStyle=WH;for(let k=0;k<3;k++)c.fillRect(ax+k*U,ay+k*U,(5-2*k)*U,U)}
  c.restore()}
// events
function pmIn(q,x,y){return x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h}
let PMCAM=null;/* the view looking at a spot: {x,y,t} */
function pmEvTick(dt){const P_=pmPlay();if(!P_||state!=='play'||deathT>0)return;for(const q of P_.ev||[]){const S=q._s||(q._s={});
  if(q.k==='door'){if(S.lock==null)S.lock=!!q.lock;const on=Math.hypot(P.x-q.x,P.y-q.y)<.55;if(on&&!S.on&&!S.lock&&q.to)return pmGoMap(q.to,q.at);if(on&&!S.on&&S.lock)txt(q.x,q.y-1,'locked','#c9a0a0',14);S.on=on;continue}
  if(q.k==='exit'){if(pmIn(q,P.x,P.y)&&q.to)return pmGoMap(q.to,q.at);continue}
  if(q.k!=='trig')continue;const inn=pmIn(q,P.x,P.y);if(inn&&!S.in&&!(q.once&&S.done)){S.done=1;pmAct(q)}S.in=inn}}
function pmAct(q){const L=pmPlay().ev;if(q.act==='text'&&q.txt)showBanner(q.txt,'','#e8dcc0');
  else if(q.act==='pan')PMCAM={x:q.px??q.x+q.w/2,y:q.py??q.y+q.h/2,t:0};
  else if(q.act==='wave'){for(let i=0;i<(q.n||6);i++){const s=i%4,f=Math.random(),x=s<2?q.x+f*q.w:s===2?q.x:q.x+q.w,y=s<2?(s?q.y+q.h:q.y):q.y+f*q.h,[px,py]=pmFreeNear(x,y,1.5);for(const e of pmMake(q,q.kind||'milli',px,py)){e.scout=false;e.calm=0}}}
  else if(q.act==='lock'||q.act==='unlock'){const D=L.find(v=>v.k==='door'&&v.name===q.door);if(D){(D._s||(D._s={})).lock=q.act==='lock';txt(D.x,D.y-1,q.act==='lock'?'a door shuts':'a door opens','#e8dcc0',14);sfx('crack')}}}
// the view's pan: out to the spot, a hold, back (update.js after the camera follows him)
function pmCamTick(dt,hudT){const C=PMCAM;if(!C)return;C.t+=dt;const[a,b]=PMP.pan,q=C.t,ss=v=>{v=clamp(v,0,1);return v*v*(3-2*v)},w=q<a?ss(q/a):q<a+b?1:1-ss((q-a-b)/a);camX+=(C.x-camX)*w;camY+=(C.y-hudT-camY)*w;if(q>2*a+b)PMCAM=null}
// danger: still puffs over the painted mist; one cloud per patch so its puffs merge
function pmDangerGas(){const A=INM?pmUnrle(L1.paint.L&&L1.paint.L.dz||'',N):gard&&gard.pL&&gard.pL.dz;if(!A)return;skGas=skGas.filter(g=>!g.zone);const seen=new Uint8Array(N);let c=0;const g=PMP.gasGap;
  for(let k0=0;k0<N;k0++){if(!A[k0]||seen[k0])continue;const cl={};c++;const st=[k0];seen[k0]=1;while(st.length){const k=st.pop();for(const d of[1,-1,W,-W]){const q=k+d;if(q>=0&&q<N&&A[q]&&!seen[q]){seen[q]=1;st.push(q)}}
      const x=k%W,y=(k/W)|0;if(((x*7+y*13)%3)&&!(x%2===0&&y%2===0))continue;const px=x+.5+rnd(-.25,.25),py=y+.5+rnd(-.25,.25),ck=((x/PMP.chunk)|0)+','+((y/PMP.chunk)|0),c=cl[ck]||(cl[ck]={});skGas.push({x:px,y:py,x0:px,y0:py,x1:px,y1:py,r:rnd(.9,1.2)*g/1.3,t:SK_BURP.fly,T:Infinity,hd:0,ph:rnd(0,9),c,zone:1})}}}
const pmVeil=()=>GEAR.worn.includes('veil');
// going through: the next map, by its name (a handed-in map, or one in the editor's store), at its arrival spot; he keeps his life, oil, bombs and gear
function pmFindMap(name){const m=(typeof PLAYMAPS!=='undefined'?PLAYMAPS:[]).find(d=>d.name===name);if(m)return Promise.resolve(JSON.parse(JSON.stringify(m)));if(typeof edsAll!=='function')return Promise.resolve(null);return edsAll().then(L=>{const d=L.find(d=>d.name===name);return d?JSON.parse(JSON.stringify(d)):null}).catch(()=>null)}
function pmGoMap(name,at){if(pmGoMap.busy||DTR.on)return;pmGoMap.busy=1;const carry=()=>({hp:P.hp,mana:P.mana,charges,kits:P.kits,tired:P.tired,G:JSON.parse(JSON.stringify({worn:GEAR.worn,core:GEAR.core,stones:GEAR.stones,bag:GEAR.bag,sock:GEAR.sock}))});sfx('whoosh');
  pmFindMap(name).then(d=>{pmGoMap.busy=0;if(!d){showBanner('NO MAP CALLED',name,'#c9a0a0');return}const E=d.paint&&d.paint.play&&(d.paint.play.ev||[]).find(v=>v.k==='entry'&&v.name===at);if(E){d.start=[E.x,E.y];d.paint.play.face=E.face??2}
    dtrPainted(name,sancStart(d),()=>{const keep=carry();playPainted(d);P.hp=keep.hp;P.mana=keep.mana;charges=keep.charges;P.kits=keep.kits;P.tired=keep.tired;Object.assign(GEAR,keep.G);updBtns&&updBtns()})})}
// at the map's build (reset) and again after a death (death-reset): his facing, the nests, the things, the people, the mist
function pmPlayReset(){if(!pmDoc()||STUDIO)return;PMCAM=null;BSM.clear();const P_=pmPlay();if(P_&&P_.face!=null)P.d8=P_.face;for(const q of(P_&&P_.ev)||[])q._s=null;swarmNestsPlace();pmNestsPlace();pmPicksPlace();pmNpcsPlace();pmDangerGas()}
function pmPlayTick(dt){if(!pmDoc())return;looksBtn();pmChestTick(dt);pmNpcTick(dt);pmNestTick(dt);pmEvTick(dt);pmBossTick()}

/* a portrait in its frame: until portraits are drawn, the character's head and shoulders, lit, from its own figure. A still picture, never animated: taken once as it first speaks and kept for that talk (PMT.pic: him, them) */
function pmPortrait(o,x,y,S){const i=o.him?0:1;let p=PMT.pic[i];if(!p||p.width!==S){p=PMT.pic[i]=document.createElement('canvas');p.width=p.height=S;pmPortraitArt(p.getContext('2d'),o,0,0,S)}ctx.drawImage(p,x,y)}
function pmPortraitArt(c,o,x,y,S){c.imageSmoothingEnabled=false;
  if(o.him)gearWorb(c,x+S/2,y+Math.round(S*.94),Math.max(1,Math.floor(S/36)));else if(o.face)o.face(c,x,y,S);
  if(o.kind==='worb'&&typeof worbArt==='function'){const V=WORB.v[0],a=worbArt(0,0,0,0,0,-1),k=Math.max(1,Math.floor(S/24))/* 24 art px fill the frame */;c.drawImage(a,Math.round(x+S/2-V.cx*k),y+2*k,a.width*k,a.height*k)}}
