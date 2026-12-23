// ---- ladders: a wooden ladder stands against a north wall and climbs to the floor above. The floor above is its own part of the
// same map (walled off, reached only by the ladder), so everything up there keeps going while you are below and nothing is lost.
// Action at the foot: he climbs, the dark takes him near the top, and he comes up out of a hatch in the floor above, facing north.
// Action beside the hatch takes him back down. Small things chasing him follow a moment later (bugs, the dead); big ones can't.
// A wooden ladder burns (flame on it from below, or down the hatch from above): charred stubs, no one climbs it, him included;
// from above he can still drop through the hatch, so he is never stuck up there.
// Level JSON: "ladders": [{"at": [x, y], "to": [x, y]}]: at = the foot's tile (the wall is the row north of it), to = the hatch's tile.
// A ladder with "out" instead of "to" climbs out of this map: at the top the dark has him and the map it names comes in (ladOut).
const LAD={CLIMB:1.05/* s up the ladder (the fade is in its last FADE) */,OUT:.75/* s out of the hatch */,FADE:.4,RISE:2.3/* tiles he climbs before the dark has him */,
  DROP:.5/* s falling through the hatch of a burnt ladder */,HEAT:24/* flame hits to catch from below (about a second of flame on it) */,HEAT_UP:40/* down the hatch from above (the stream crosses it fighting what comes up: it takes longer) */,BURN:5/* s it burns */,FOLLOW:7/* tiles: small things this close and after him follow */,
  W:14/* art px across the rails */,RUNG:5/* art px between rungs */};
let LADS=[];
function ladReset(){LADS=[];P.lad=null;ladFade(0);if(!L1M||!L1.ladders||STUDIO&&!studioIsScene())return;
  for(const o of L1.ladders){const[x,y]=o.at,[hx,hy]=o.to||[-9,-9],L={x,y,cx:x+.5+(o.dx||0)/* dx: set half a tile over, to stand centred on an even wall */,hx,hy,out:o.out||null,heat:0,burn:0,burnt:0,ph:Math.random()*6};LADS.push(L);if(!L.out)for(const k of[hx+hy*W,hx+1+hy*W]){solid[k]=9;if(pit)pit[k]=1}}
  if(LADS.length)fieldDirty=true}
function ladFade(v){const f=document.getElementById('cartFade');if(f)f.style.opacity=v>0?v.toFixed(3):'0'}
function ladFoot(){for(const L of LADS)if(Math.abs(P.x-(L.cx))<.75&&P.y>L.y&&P.y<L.y+1.35)return L;return null}
function ladHatch(){for(const L of LADS){if(L.out)continue;const cx=L.hx+1,cy=L.hy+.5;if(Math.abs(P.x-cx)<1.8&&Math.abs(P.y-cy)<1.4)return L}return null}
const LAD_SAY={burning:"It's burning.",burnt:'Burnt through.'};
/* the Action button's target: the ladder at his feet, or the hatch beside him */
function ladTarget(){if(!LADS.length||P.lad)return null;
  {const L=ladFoot();if(L)return{k:L.burn>0||L.burnt?'burnt':'climb',go:()=>ladGo(L,1),x:L.cx,y:L.y-1.3}}
  {const L=ladHatch();if(L)return{k:L.burn>0||L.burnt?'drop':'down',go:()=>ladGo(L,-1),x:L.hx+1,y:L.hy+.2}}
  return null}
function ladGo(L,dir){if(dir>0&&(L.burn>0||L.burnt)){sayWhy(L.burn>0?LAD_SAY.burning:LAD_SAY.burnt);sfx('rattle');return}
  P.lad={L,dir,ph:dir>0?'up':L.burn>0||L.burnt?'drop':'in',t:0,z:0};P.vx=P.vy=0;burnHeld=false;sfx('step');
  /* what's after him and near comes after him: small bugs and the walking dead, each when it gets there */
  const fx=dir>0?L.cx:L.hx+1,fy=dir>0?L.y+.5:L.hy+.5,go=o=>{const d=Math.hypot(o.x-fx,o.y-fy);o.lad={L,dir,at:t+LAD.CLIMB+LAD.OUT*.5+.6+d*.3+Math.random()*.8}};
  if(P.lad.ph!=='drop'){for(const m of mites)if(!m.dead&&!(m.climb>0)&&m.kind!=='moth'&&Math.hypot(m.x-fx,m.y-fy)<LAD.FOLLOW)go(m);
    for(const g of ghouls)if((g.st==='walk'||g.st==='wind'||g.st==='rec')&&Math.hypot(g.x-fx,g.y-fy)<LAD.FOLLOW)go(g)}}
/* each frame while he's on it: where he is, how high, the fade; called after his move so it pins him */
function ladPin(dt){const S=P.lad;if(!S)return;if(S.tw)return towerPin(dt);if(S.st)return stairPin(dt);const L=S.L;S.t+=dt;P.inv=Math.max(P.inv,.25);P.d8=6;const e=v=>v*v*(3-2*v);
  if(S.ph==='up'||S.ph==='down'){const CL=L.out?LAD.CLIMB*.65:LAD.CLIMB/* out of the map: the other side is kept ready, so a quicker climb */,FD=L.out?LAD.FADE*.7:LAD.FADE,f=Math.min(1,S.t/CL),k=S.ph==='up'?f:1-f;P.x=L.cx;P.y=L.y+.35;S.z=LAD.RISE*k;P.vx=0;P.vy=-.75/* his stride runs as he climbs */;
    ladFade(S.ph==='up'?clamp((S.t-(CL-FD))/FD,0,1):clamp(1-S.t/FD,0,1));
    if(S.t>=CL){if(S.ph==='up'&&L.out){P.lad=null;ladOut(L);return}if(S.ph==='up'){S.ph='out';S.t=0;P.x=L.hx+1;P.y=L.hy+.5;camX=P.x;camY=P.y-1;sfx('step')}else ladDone(L.cx,L.y+.6)}}
  else if(S.ph==='out'||S.ph==='in'){const f=Math.min(1,S.t/LAD.OUT),k=S.ph==='out'?f:1-f;P.x=L.hx+1;P.y=L.hy+.5-e(k);S.z=-1.7*(1-e(Math.min(1,k*1.25)));P.vx=0;P.vy=-.75;
    ladFade(S.ph==='out'?clamp(1-S.t/LAD.FADE,0,1):clamp((S.t-(LAD.OUT-LAD.FADE))/LAD.FADE,0,1));
    if(S.t>=LAD.OUT){if(S.ph==='out')ladDone(L.hx+1,L.hy-.5);else{S.ph='down';S.t=0;P.x=L.cx;P.y=L.y+.35;camX=P.x;camY=P.y-1;sfx('step')}}}
  else if(S.ph==='drop'){/* the ladder's gone: down through the hatch, and land hard at its foot */const f=Math.min(1,S.t/LAD.DROP);
    if(!S.fell){P.x=L.hx+1;P.y=L.hy+.5-.2*(1-f);S.z=-1.7*f*f;ladFade(clamp(f*1.6-.5,0,1));P.vx=P.vy=0;if(f>=1){S.fell=1;S.t=0;P.x=L.cx;P.y=L.y+.6;camX=P.x;camY=P.y-1;sfx('whoosh')}}
    else{const g=Math.min(1,S.t/(LAD.DROP*.7));P.x=L.cx;P.y=L.y+.6;S.z=LAD.RISE*(1-g*g);ladFade(clamp(1-S.t/LAD.FADE,0,1));P.vx=P.vy=0;
      if(g>=1){sfx('thud');shake=Math.max(shake,.25);burst(P.x,P.y+.3,8,'#5a6aa0',2);ladDone(P.x,P.y);P.stagger=.35}}}}
function ladDone(x,y){P.lad=null;P.x=x;P.y=y;P.vx=P.vy=0;ladFade(0);fieldDirty=true}
/* the flame on a ladder: from below, on its rails against the wall; from above, down the hatch */
function ladJet(j){for(const L of LADS){if(L.burnt||L.burn>0)continue;
    const lo=j.x>L.x+.1&&j.x<L.x+.9&&j.y>L.y-1.05&&j.y<L.y+.6,hi=j.x>L.hx&&j.x<L.hx+2&&j.y>L.hy&&j.y<L.hy+1;if(!lo&&!hi)continue;
    if(!j.lad){j.lad=1;L.heat+=lo?1:LAD.HEAT/LAD.HEAT_UP;if(Math.random()<.4)parts.push({x:j.x,y:j.y,vx:rnd(-.5,.5),vy:-.8,life:.3,c:'#ffd090',s:.05})}if(L.heat>=LAD.HEAT){L.burn=LAD.BURN;sfx('crack');sfx('whoosh')}}}
function ladTick(dt){stairTick();if(L1M&&L1.inFl&&L1.inFl.length){for(const m of mites)stairArrive(m);for(const g of ghouls)stairArrive(g)}if(!LADS.length)return;
  for(const L of LADS){if(L.burn>0){L.burn-=dt;if(Math.random()<dt*8){const z=Math.random()*LAD.RISE*1.4;parts.push({x:L.cx+rnd(-.35,.35),y:L.y+.2-z,vx:rnd(-.3,.3),vy:-1.2,life:.6,c:Math.random()<.5?'#ffb040':'#ff7020',s:.06})}
      if(Math.random()<dt*2)sfx('crack');if(L.burn<=0){L.burn=0;L.burnt=1;burst(L.cx,L.y+.3,10,'#2a201a',2)}}else L.heat=Math.max(0,L.heat-dt*.6)}
  /* those following him come out at the other end, if the ladder's still there and he's still on that floor */
  const arrive=o=>{const S=o.lad;if(!S||S.st||t<S.at)return;o.lad=null;const L=S.L;if(L.burn>0||L.burnt)return;const up=S.dir>0,x=up?L.hx+1:L.cx,y=up?L.hy-.5:L.y+.7;
    if(Math.hypot(P.x-x,P.y-y)>18)return;o.x=x+rnd(-.2,.2);o.y=y;o.vx=o.vy=0;burst(x,y,5,'#4a4a5a',1.5);skitter(.05,0)};
  for(const m of mites)arrive(m);for(const g of ghouls)arrive(g)}
function ladLights(add){for(const L of LADS)if(L.burn>0)add(L.cx,L.y-.3,5.5,.75+.15*Math.sin(t*13+L.ph),'255,170,90')}
/* art: two rails and rungs in the place's wood (the doors' colours), up the wall's face and into a dark hole in the floor above
   (the wall's top is that floor seen from below), lit like a prop in bands up its height */
function ladPal(){return WD_PAL[wdPal()]||WD_PAL.castle}
function ladArt(fx,fy,u,top,L){const C=ladPal(),K='#08070a',R=(x,y,w,h,c)=>{ctx.fillStyle=MU(c);ctx.fillRect(fx+x*u,fy+y*u,w*u,h*u)},hw=LAD.W/2;
  if(L.burnt){/* charred stubs: the rails' feet, black and split, one rung left low, soot up the wall */
    for(const[x,h]of[[-hw,9],[hw-3,6]]){R(x,-h,3,h,K);R(x+1,-h+1,1,h-1,'#2a201a');R(x+1,-h,1,1,'#3a2a20')}R(-hw+2,-5,LAD.W-4,2,K);R(-hw+3,-5,3,1,'#2a201a');return}
  const n=Math.floor(-top/LAD.RUNG);
  for(let q=1;q<=n;q++){const y=-q*LAD.RUNG;R(-hw+1,y-1,LAD.W-2,3,K);R(-hw+2,y,LAD.W-4,1,(q&1)?C.l:C.b)}/* rungs, behind the rails' outline */
  for(const x of[-hw,hw-3]){R(x,top,3,-top,K);R(x+1,top,1,-top,C.b);R(x+(x<0?1:1),top,1,-top,x<0?C.l:C.b)}
  /* worn feet and a nick or two, the wood grey with age at the floor */R(-hw+1,-3,1,3,C.d);R(hw-2,-3,1,3,C.d);R(-hw+1,-17,1,2,C.d);R(hw-2,-28,1,2,C.d)}
function ladDraw(L){const u=Math.max(1,Math.round(TS/16)),fx=Math.round(X(L.cx)/u)*u,fy=Math.round((Y(L.y)+TS*.3)/u)*u,wk=L.x+(L.y-1)*W,wh=(wallH&&wallH[wk])||3,
    face=Math.round(wh*16),top=-(face+5)/* the rails go on a little way into the hole */,hw=LAD.W/2;
  /* the hole in the floor above: a dark slot in the wall's top, just over the face */{const y0=fy-(face+4+12)*u;ctx.fillStyle='#010103';ctx.fillRect(fx-(hw+2)*u,y0,(LAD.W+4)*u,12*u);ctx.fillStyle=MU(ladPal().d);ctx.fillRect(fx-(hw+2)*u,y0+12*u-u,(LAD.W+4)*u,u)}
  if(L.burnt){/* soot up the wall where it burnt: a dither, thick low and thinning up into a tongue */ctx.fillStyle='#010103';for(let r=0;r<30;r++){const half=Math.round((hw+1)*(1-r/40)),st=r<8?3:r<18?5:7;for(let x=-half;x<half;x++)if(((x+r)%st+st)%st===0)ctx.fillRect(fx+x*u,fy-(4+r)*u,u,u)}}
  /* contact shadow at its feet */ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(fx-(hw+1)*u,fy-u,(LAD.W+2)*u,2*u);
  ladLit(L.cx,L.y+.3,fx-(hw+2)*u,fy+top*u-u,(LAD.W+4)*u,(-top+3)*u,face,()=>ladArt(fx,fy,u,top,L));
}
/* burning: flames up its height, the same flames as everything else that burns, thickest low down */
function ladFlames(L){if(!(L.burn>0))return;const u=Math.max(1,Math.round(TS/16)),fx=Math.round(X(L.cx)/u)*u,fy=Math.round((Y(L.y)+TS*.3)/u)*u,hw=LAD.W/2,f=Math.min(1,(LAD.BURN-L.burn)/1.2,L.burn/1.5+.3);
  for(let q=0;q<6;q++){const z=(q+.2)/6*52*f,lean=Math.sin(t*3+q*1.7)*.5;torchFire(fx+((q&1)?-hw+2:hw-2)*u,fy-z*u,lean,{s:(2.1-q*.2)*Math.max(.5,f),k:q*.7+L.ph})}}
/* lit like the walls, band by band up its height (a prop's tone at its foot, its middle and its top), the top fading into the dark hole */
const LADP={};
function ladLit(wx,wy,x,y,w,h,face,fn,flat){if(UNLIT)return fn();const M=ctx.getTransform(),W0=ctx.canvas.width,H0=ctx.canvas.height;if(!LADP.c)LADP.g=(LADP.c=document.createElement('canvas')).getContext('2d');const c=LADP.c;if(c.width!==W0||c.height!==H0){c.width=W0;c.height=H0}
  const x0=Math.max(0,Math.floor(M.a*x+M.e)),y0=Math.max(0,Math.floor(M.d*y+M.f)),x1=Math.min(W0,Math.ceil(M.a*(x+w)+M.e)),y1=Math.min(H0,Math.ceil(M.d*(y+h)+M.f));if(x1<=x0||y1<=y0)return;
  const g=LADP.g,sv=ctx;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(x0,y0,x1-x0,y1-y0);g.imageSmoothingEnabled=false;ctx=g;g.save();g.setTransform(M);try{fn()}finally{g.restore();ctx=sv}
  g.save();g.globalCompositeOperation='source-atop';const B=4,bh=(y1-y0)/B;for(let b=0;b<B;b++){const z=(B-1-b+.5)/B*(face/16)*1.1,T=propTone(wx,wy,z,true);for(const st of T)if(st){g.fillStyle=st;g.fillRect(x0,Math.floor(y0+b*bh),x1-x0,Math.ceil(bh)+1)}}
  if(!flat){/* the top runs into the dark: dithered off in hard steps */const u=M.a*Math.max(1,Math.round(TS/16));g.fillStyle='#010103';for(let r=0;r<6;r++)for(let cx=x0;cx<x1;cx+=u)if(((cx/u|0)+r)%(r<2?1:r<4?2:4)===0)g.fillRect(cx,y0+r*u,u,u)}g.restore();
  sv.save();sv.setTransform(1,0,0,1,0,0);sv.imageSmoothingEnabled=false;sv.drawImage(c,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);sv.restore()}
/* the hatch in the floor above: a square hole with a plank frame, the ladder's tops coming up at its north edge; its lid lies open
   flat on the floor to the east */
function ladHatchArt(fx,fy,u,L){const C=ladPal(),K='#08070a',R=(x,y,w,h,c)=>{ctx.fillStyle=MU(c);ctx.fillRect(fx+x*u,fy+y*u,w*u,h*u)};
  /* the frame round the hole (fx,fy its north-west corner), and the hole's far side going down: the boards' ends, then the dark */
  R(-1,-1,34,18,K);R(0,0,32,2,C.l);R(0,14,32,2,C.b);R(0,0,2,16,C.b);R(30,0,2,16,C.b);R(2,2,28,3,C.d);R(2,5,28,1,K);for(const x of[9,17,24])R(x,2,1,3,K);
  if(!L.burnt&&!(L.burn>0)){/* the rails' tops, a hand's height over the floor, and the top rung at the lip */const hw=LAD.W/2-2;for(const x of[16-hw,16+hw-3]){R(x,-5,3,9,K);R(x+1,-4,1,8,C.l)}R(16-hw+1,1,LAD.W-6,3,K);R(16-hw+2,2,LAD.W-8,1,C.b)}
  else{R(2,2,28,4,'#1a1410');R(12,0,6,1,'#2a201a')}/* scorched */
  /* the lid, open: three planks, a ring */const lx=33;R(lx,-1,30,18,K);for(let q=0;q<3;q++){R(lx+1,q*5,28,4,q&1?C.b:C.l);R(lx+1,q*5+4,28,1,C.d)}for(const x of[6,22])R(lx+x,1,2,14,K);R(lx+13,6,4,4,K);R(lx+14,7,2,2,'#383c48')}
function ladHatchDraw(L){const u=Math.max(1,Math.round(TS/16)),fx=Math.round(X(L.hx)/u)*u,fy=Math.round(Y(L.hy)/u)*u;ladLit(L.hx+1,L.hy+.5,fx-2*u,fy-7*u,66*u,26*u,0,()=>ladHatchArt(fx,fy,u,L),1)}
/* the hole itself: black, drawn after the frame and kept out of the wood's palette */
function ladHole(L){const u=Math.max(1,Math.round(TS/16)),fx=Math.round(X(L.hx)/u)*u,fy=Math.round(Y(L.hy)/u)*u;ctx.fillStyle='#010103';ctx.fillRect(fx+2*u,fy+6*u,28*u,8*u)}
function ladQueue(vis){for(const L of LADS){if(vis(L.cx,L.y-1,6))draw.dq.push([depthRow(L.cx,L.y+.1),()=>{ladNes(()=>ladDraw(L));ladFlames(L)},L.cx,L.y]);
    if(vis(L.hx+1,L.hy+.5,4))draw.dq.push([L.hy-.5,()=>{ladNes(()=>ladHatchDraw(L));ladHole(L)},L.hx+1,L.hy])}}
function ladNes(f){f();if(NESA&&FMK){/* the palette pass gives it the furniture's warm ramp, as the doors */const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{f()}finally{ctx.restore();ctx=sv}FMK.any=1}}
piece('ladder',{kind:'prop',label:'Ladder (Action climbs to the floor above; wood burns)',studio:['ladder'],drawnBy:'ladDraw, ladHatchDraw (src/world/ladders.js)'});
