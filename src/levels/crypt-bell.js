/* the abbey's bell and the dead in the choir (the flooded monastery, #crypt).
   The dead stand packed in the choir, facing its north door, at prayer ('pray'): they stand there till you come within reach, or burn one.
   The bell rope hangs in the tower at the nave's south end. Pull it (Action) and the bell tolls: every one of them still at prayer turns
   and wades to it ('toll'), down the nave between the pews, and stands about the tower at prayer again. On the way, any that comes on you turns on you. */
const BELL={REACH:1.3,TOLL:1.3/* tiles/s, wading to the bell (quicker than other ghouls) */,WAKE:2.6/* how near you must come to one at prayer */,ROW:1.05,N:40,SPREAD:16,GAP:3.2/* tiles between the nave's dead at least, so they stand spread through the pews */,FAST:1.5,LONE:[['ab_dorm',1,2],['ab_kitchen',0,3],['ab_court',0,1],['ab_chapter',1,2]]/* [room, standing, risen out of the algae when you come near] */,LWAKE:4.2/* the lone ones see you further off */,LEASH:2/* steps past the ground they follow you over (church, night passage, dormitory; the maze once open) before they turn back */,LOSE:18/* tiles behind you: they lose interest and go back */,REFILL:2.5/* s between the church's dead rising again */,BACK:1.8/* s they wade on into the church before standing again */};
/* the dead in the choir, in rows between its stalls */
function cryptHorde(){L1.mzY=null;L1.altF=null;L1.pF=null;L1.bell=null;L1.church=null;L1.toll=null;L1.tense=0;L1.bells=[];cryptBellAt();const r=L1.regions.find(q=>q.id==='ab_choir');if(!r)return;const[x,y,w,h]=r.rects[0],out=[];
  /* crowded round the altar: thick at its steps, thinning out down the choir and round the stage's ends, loose, never in rows */const ax=L1.altar?L1.altar.x:x+w/2,ay=L1.altar?L1.altar.y+1.4:y+3;
  for(let tr=0;tr<6000&&out.length<BELL.N;tr++){const gx=x+1+Math.random()*(w-2),gy=y+.6+Math.random()*(h-1.6),dd=Math.hypot((gx-ax)/1.3,gy-ay);if(gy<ay-.6&&Math.abs(gx-ax)<4.2)continue/* not up on the stage */;if(gx>x+w-4.5)continue/* a lane kept clear down the east side, from the night passage south into the church */;
    if(Math.random()>Math.exp(-dd*dd/30)||!ghoulFree(gx,gy)||out.some(([a,b])=>Math.hypot(a-gx,b-gy)<.95))continue;out.push([gx,gy])}const all=out;
  /* and some spread all through the nave, one here and one there, standing at prayer between the pews and in the aisles */
  {const nv=L1.regions.find(q=>q.id==='ab_nave');if(nv){const[nx,ny,nw,nh]=nv.rects[0],near=[];for(let tr=0,n=0;n<BELL.SPREAD&&tr<2000;tr++){const gx=nx+1+Math.random()*(nw-2),gy=ny+2.5+Math.random()*(nh-5);
      if(!ghoulFree(gx,gy)||near.some(([a,b])=>Math.hypot(a-gx,b-gy)<BELL.GAP))continue;near.push([gx,gy]);all.push([gx,gy]);n++}}}
  for(const[gx,gy]of all){/* most turned toward the altar, some any way at all */const r=Math.random(),a=r<.55?Math.atan2(ay-1.4-gy,ax-gx)+rnd(-.7,.7):Math.random()*6.283;ghouls.push({x:gx,y:gy,st:'pray',horde:1,k:0,hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:Math.cos(a),fy:Math.sin(a),fr:0,gr:rnd(2,5),bt:rnd(1,4)})}
  /* and a few standing about the rest of the abbey where the brothers lived, alone or in twos, facing anywhere: they turn on you when you come near */
  for(const[id,n,nr]of BELL.LONE){const q=L1.regions.find(o=>o.id===id);if(!q)continue;const[rx,ry,rw,rh]=q.rects[0];
    for(let tr=0,k=0;k<n&&tr<400;tr++){const gx=rx+1+Math.random()*(rw-2),gy=ry+1+Math.random()*(rh-2),kk=Math.floor(gx)+Math.floor(gy)*W;if(!CRY.d[kk]||!ghoulFree(gx,gy)||Math.hypot(gx-SX,gy-SY)<8||ghouls.some(o=>Math.hypot(o.x-gx,o.y-gy)<1.6))continue;
      const a=Math.random()*6.283;ghouls.push({x:gx,y:gy,st:'pray',horde:1,lone:1,k:0,hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:Math.cos(a),fy:Math.sin(a),fr:0,gr:rnd(2,5),bt:rnd(1,4)});k++}
    /* and some lying under the scum, that come up round you together (the maze's ambush) */let A=null;for(let tr=0,k=0;k<nr&&tr<400;tr++){const gx=rx+1+Math.random()*(rw-2),gy=ry+1+Math.random()*(rh-2),kk=Math.floor(gx)+Math.floor(gy)*W;if(!CRY.d[kk]||!ghoulFree(gx,gy)||Math.hypot(gx-SX,gy-SY)<8||ghouls.some(o=>Math.hypot(o.x-gx,o.y-gy)<1.6)||A&&Math.hypot(A.x-gx,A.y-gy)>3)continue;
      A=A||{x:gx,y:gy,sprung:0};ghouls.push({x:gx,y:gy,amb:A,st:'sunk',k:0,hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:0,fy:1,fr:0,gr:rnd(2,5),bt:rnd(1,4)});k++}}}
/* the rope's place: the middle of the tower */
function cryptBellAt(){if(L1.bell)return L1.bell;const r=L1.regions.find(q=>q.id==='ab_tower');if(!r)return null;const[x,y,w,h]=r.rects[0];L1.bell={x:x+w/2,y:y+h/2-.5,rung:0,sw:-9};L1.bells=[L1.bell];return L1.bell}
function cryptBellNear(){if(!CRM)return null;const b=cryptBellAt();return b&&Math.hypot(P.x-b.x,(P.y-b.y)*1.3)<BELL.REACH?b:null}
function cryptRing(){const b=cryptBellAt();if(!b)return;b.rung++;b.sw=t;sfx('tollbell');shake=Math.max(shake,.25);{const sc=L1.secret;if(sc&&sc.st==='shut'){sc.st='wait';sc.k=0;if(!STUDIO&&deathT<=0)cryptWallCine(sc,b)/* the first time: the camera goes up the church to the wall as it rises, the bell tolling on */}}
  {const f=b.f||(b.f=new Int16Array(N));buildFieldH(f,Math.floor(b.x),Math.floor(b.y)+1)}/* the way to it, through the wreck, as things stand now */
  for(const g of ghouls)if(g.horde&&(g.st==='pray'||g.st==='stir'||g.st==='walk'))g.st='toll',g.k=-rnd(0,1.2)/* not all at once; even those after you go to it, unless you are right on them */}
/* step down a field of distances (the bell's) */
function cryptFieldStep(f,x,y){const tx=Math.floor(x),ty=Math.floor(y),d0=f[tx+ty*W];let best=d0,bx=-1,by=-1;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const nx=tx+a,ny=ty+b;if(isSolid(nx,ny))continue;if(a&&b&&(isSolid(tx+a,ty)||isSolid(tx,ty+b)))continue;const v=f[nx+ny*W]+(a&&b?.4:0);if(v<best){best=v;bx=nx;by=ny}}
  return bx<0?null:dirTo(x,y,bx+.5,by+.5)}
/* a ghoul of the horde, each frame (ghoulUpdate): true while it is still at prayer or on its way to the bell */
function cryptHordeStep(g,dt,d){if(g.st!=='pray'&&g.st!=='toll'&&g.st!=='stir')return false;
  const near=d<(g.lone?BELL.LWAKE:BELL.WAKE)&&sightClr(g.x,g.y,P.x,P.y)&&state==='play';
  if(!g.lone&&g.st==='pray'&&!(L1.church&&L1.church.woke)){/* the church's dead: nothing happens till the scene of their turning on you plays (it starts here if you come on them, or burn one, before stepping in) */if(near||g.hp<g.max)cryptChurchTick(1);g.k+=dt;return true}
  if(near||g.hp<g.max){/* it has you: it, and those round it, turn on you */for(const o of ghouls)if(o.horde&&(o===g||(o.st==='pray'||o.st==='toll'||o.st==='stir')&&Math.hypot(o.x-g.x,o.y-g.y)<3.2)){o.st='walk';o.k=0;o.cd=rnd(0,.6);o.gr=rnd(1,3)}return false}
  if(g.st==='stir'){cryptStir(g,dt);return true}
  if(g.st==='pray'&&!g.lone&&L1.church&&L1.church.woke&&!L1.toll&&cryptInChurch(P.x,P.y)&&state==='play'){/* you're in the church: the whole horde is after you (but not while the bell is calling them) */g.st='walk';g.k=0;g.cd=rnd(0,.8);return false}
  if(g.st==='pray'){g.k+=dt;return true}
  g.k+=dt;if(g.k<0)return true;const b=L1.bell;if(!b||!b.f){g.st='pray';return true}
  const v=b.f[Math.floor(g.x)+Math.floor(g.y)*W];if(v<4+((g.gr*3)|0)%4){/* there: stands about the tower at prayer, facing it */g.st='pray';g.fx=b.x-g.x;g.fy=b.y-g.y;return true}
  const s=cryptFieldStep(b.f,g.x,g.y);if(!s)return true;g.fx=s[0];g.fy=s[1];const m=BELL.TOLL*dt,nx=g.x+s[0]*m,ny=g.y+s[1]*m;let mv=0;
  if(ghoulFree(nx,g.y)&&!ghouls.some(o=>o!==g&&!o.gone&&o.st!=='die'&&Math.hypot(o.x-nx,o.y-g.y)<.7&&Math.hypot(o.x-g.x,o.y-g.y)>=.7&&((o.x-g.x)*s[0]+(o.y-g.y)*s[1])>0)){g.x=nx;mv=1}
  if(ghoulFree(g.x,ny)&&!ghouls.some(o=>o!==g&&!o.gone&&o.st!=='die'&&Math.hypot(o.x-g.x,o.y-ny)<.7&&Math.hypot(o.x-g.x,o.y-g.y)>=.7&&((o.x-g.x)*s[0]+(o.y-g.y)*s[1])>0)){g.y=ny;mv=1}
  if(mv){g.fr=(g.fr||0)+dt*2;g.mvT=t}return true}
/* the bell rope: a hemp rope down out of the dark of the tower, a woollen grip (the sally) at a man's reach, its tail coiled in the water.
   Rung, it jerks up and swings back and forth, dying away. Two tones of each stuff, a black outline */
function cryptBellQueue(vis){if(!CRM)return;const b=cryptBellAt();if(!b||!vis(b.x,b.y,6))return;draw.dq.push([depthRow(b.x,b.y+.1),()=>{cryptBellDraw(b);if(NESA&&FMK){/* the palette pass gives it the furniture's warm ramp, as the doors */const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{cryptBellDraw(b)}finally{ctx.restore();ctx=sv}FMK.any=1}},b.x,b.y])}
function cryptBellDraw(b){const u=Math.max(1,Math.round(TS/16)),fx=Math.round(X(b.x)/u)*u,fy=Math.round((Y(b.y)+TS*.6)/u)*u,ag=t-b.sw,K='#08070a',
    HP=['#5c4838','#4a3a30','#2a201a'],SA=['#6a3a30','#4a2a24'];/* the hemp in the castle's walnut ramp (as the doors), the grip a dull red */
  const sw=ag<5?Math.sin(ag*5.5)*Math.exp(-ag*.8)*5:0,lift=ag<.35?Math.round((1-ag/.35)*6):0;
  const R=(px,py,w,h,c)=>{ctx.fillStyle=MU(c);ctx.fillRect(fx+px*u,fy+py*u,w*u,h*u)};
  // its tail, coiled in the water at the foot
  R(-5,-2,10,3,K);R(-4,-2,8,1,HP[0]);R(-4,-1,8,1,HP[2]);R(-2,-2,1,1,HP[2]);R(1,-2,1,1,HP[2]);
  // the rope, up into the dark: two px of hemp in a black outline, swinging from far above (the top doesn't move)
  const top=-150,foot=-3-lift;for(let py=top;py<foot;py+=1){const f=(py-top)/(foot-top),ox=Math.round(sw*f);const tw=((py>>1)&1);R(ox-2,py,4,1,K);R(ox-1,py,1,1,tw?HP[0]:HP[1]);R(ox,py,1,1,tw?HP[1]:HP[2])}/* the lay of the strands: light and dark twisting down it */
  // the sally: a thick woollen grip in two stripes, at his shoulder
  {const ox=Math.round(sw*.9);for(let q=0;q<10;q++){const py=-24-lift+q;R(ox-3,py,6,1,K);R(ox-2,py,2,1,(q>>1)&1?SA[0]:HP[0]);R(ox,py,2,1,(q>>1)&1?SA[1]:HP[1])}}}
piece('bell_rope',{kind:'prop',label:'Bell rope (the abbey\'s tower: Action tolls the bell, the dead go to it)',studio:['bell_rope'],drawnBy:'cryptBellDraw (src/levels/crypt-bell.js)'});

/* the hidden way to the maze: the choir's north wall across the passage north is a false wall (the monks hid it). The bell sets it off:
   a moment after the toll it grinds up into the roof (BELL.LIFT seconds) and the passage behind stands open */
BELL.LIFT=3.6;BELL.LAG=1.2;
function cryptSecretSet(){L1.secret=null;const r=L1.regions.find(q=>q.id==='ab_north');if(!r)return;const[x,y,w,h]=r.rects[0],j=y+h-1,ks=[],H0=wallH[x-1+j*W]||wallH[x-1+(j+1)*W]||4;
  for(let a=0;a<w;a++){const k=x+a+j*W;solid[k]=1;wallH[k]=H0;ks.push(k)}L1.secret={ks,set:new Set(ks),h:H0,st:'shut',k:0,lift:0}}
function cryptSecretTick(dt){const sc=L1.secret;if(!sc||sc.st==='open'||sc.st==='shut')return;sc.k+=dt;
  if(sc.st==='wait'){if(sc.k>=BELL.LAG){sc.st='rise';sc.k=0;sfx('rumble');shake=Math.max(shake,.35)}return}
  sc.lift=Math.min(1,sc.k/BELL.LIFT)*(sc.h+1.2);if(Math.random()<dt*6)shake=Math.max(shake,.12);
  if(sc.k>=BELL.LIFT){sc.st='open';sfx('thud');for(const k of sc.ks){solid[k]=0;wallH[k]=0}}}
/* how far a wall tile is lifted, in tiles (the walls draw it raised, clipped at its own top) */
function cryptLiftAt(k){const sc=L1.secret;return sc&&sc.st==='rise'&&sc.set.has(k)?sc.lift:0}
/* stepping into the church: the camera goes over to the dead at prayer, one turns and screams, the rest turn after it in a wave
   spreading out from it, then they all come for you. The camera only the first time; after a death they still turn and come */
let chCine=null;const CHC={pan:1,hold:3.2,back:.8,AT:.3/* s into the hold when the first turns */,WAVE:.11/* s later a tile further from it */,FIRST:1/* s after the scream the others start turning */};
function cryptChurchTick(force){if(!CRM||state!=='play'||deathT>0||chCine||(L1.church&&L1.church.woke))return;
  const inR=id=>{const r=L1.regions.find(q=>q.id===id);return r&&r.rects.some(([x,y,w,h])=>P.x>x+.3&&P.x<x+w-.3&&P.y>y+.3&&P.y<y+h-.3)};
  if(!force&&!inR('ab_choir')&&!inR('ab_nave'))return;L1.church={woke:1};const hs=ghouls.filter(g=>g.horde&&!g.lone&&g.st==='pray');if(!hs.length)return;
  if(cryptChurchTick.seen){cryptChurchWake(hs);return}cryptChurchTick.seen=1;
  const cr=L1.regions.find(q=>q.id==='ab_choir'),[x,y,w,h]=cr?cr.rects[0]:[0,0,W,H],ins=hs.filter(g=>g.x>x&&g.x<x+w&&g.y>y&&g.y<y+h),c=ins.length?ins:hs;let cx=0,cy=0;for(const g of c){cx+=g.x;cy+=g.y}
  chCine={t:0,x0:camX,y0:camY,cx:cx/c.length,cy:cy/c.length+.4,hs};P.vx=P.vy=0}
/* the wave: the one nearest you that can see you first, the rest by how far they stand from it */
function cryptChurchWake(hs){let f=null,bd=1e9;for(const g of hs){const d=Math.hypot(g.x-P.x,g.y-P.y)+(sightClr(g.x,g.y,P.x,P.y)?0:6);if(d<bd){bd=d;f=g}}if(!f)return;
  for(const g of hs){const d=Math.hypot(g.x-f.x,g.y-f.y);g.st='stir';g.yell=g===f?1:0;g.yd=g.gd=0;g.k=g===f?0:-(CHC.FIRST+d*CHC.WAVE+rnd(0,.3));g.go=g===f?2.1:rnd(1,1.8)}cryptChurchWake.n=0;
  /* only the nearest few will follow you out of the church; the rest come after you as far as a few steps into the passage, then turn back */
  if(L1.church)L1.church.target=ghouls.filter(g=>g.horde&&!g.lone&&g.st!=='die').length}
// the leash: a horde ghoul that isn't one of the few followers walks after you until it is BELL.LEASH tiles out of the church, stops, turns,
// and wades back in toward the altar; a little way inside it stands again (st 'pray', the woken church's dead: it comes again if you come near)
const cryptInChurch=(x,y)=>/^ab_(choir|nave|tower)$/.test((L1.abR&&L1.abR(x,y))||'');
function cryptAltarField(){const op=!!(L1.secret&&L1.secret.st==='open');if(L1.altF&&L1.altFo===op)return L1.altF;L1.altFo=op;L1.altF=null;const a=L1.altar;if(!a)return null;const f=L1.altF=new Int16Array(N);let tx=Math.floor(a.x),ty=Math.floor(a.y)+2;while(ty<H-1&&isSolid(tx,ty))ty++;buildFieldH(f,tx,ty);return f}
function cryptWade(g,f,dt,sp){const s=cryptFieldStep(f,g.x,g.y);if(!s)return 0;g.fx=s[0];g.fy=s[1];const m=sp*dt,nx=g.x+s[0]*m,ny=g.y+s[1]*m;let mv=0;
  if(ghoulFree(nx,g.y)&&!ghouls.some(o=>o!==g&&!o.gone&&o.st!=='die'&&Math.hypot(o.x-nx,o.y-g.y)<.7&&Math.hypot(o.x-g.x,o.y-g.y)>=.7&&((o.x-g.x)*s[0]+(o.y-g.y)*s[1])>0)){g.x=nx;mv=1}
  if(ghoulFree(g.x,ny)&&!ghouls.some(o=>o!==g&&!o.gone&&o.st!=='die'&&Math.hypot(o.x-g.x,o.y-ny)<.7&&Math.hypot(o.x-g.x,o.y-g.y)>=.7&&((o.x-g.x)*s[0]+(o.y-g.y)*s[1])>0)){g.y=ny;mv=1}
  if(mv){g.fr=(g.fr||0)+dt*2;g.mvT=t}return mv}
function cryptLeash(g,dt){if(g.lone||!L1.church||!L1.church.woke)return false;
  if(g.st==='walk'){/* how far it has strayed out of the ground it will follow you over (church, night passage, dormitory; the maze once the wall is up) */
    const ox=g.lx==null?g.x:g.lx,oy=g.ly==null?g.y:g.ly;g.lx=g.x;g.ly=g.y;if(cryptHordeGround(g.x,g.y))g.out=0;else g.out=(g.out||0)+Math.hypot(g.x-ox,g.y-oy);
    /* too far behind you, it loses interest (never while you're in the church: there the whole horde is after you) */const d=Math.hypot(P.x-g.x,P.y-g.y);g.lost=d>BELL.LOSE&&!cryptInChurch(P.x,P.y)?(g.lost||0)+dt:0;
    if((g.out>=BELL.LEASH||g.lost>3+((g.gr*5)|0)%3*.5)&&cryptAltarField()){g.st='back';g.k=-rnd(.5,.9)/* stops, as if listening */;g.bk=0;g.lost=0;g.lx=g.ly=null;if(ghoulHolds(g))ghoulLetGo(g);return true}
    if(!sightClr(g.x,g.y,P.x,P.y)){/* out of sight of you it finds its way round after you (through the night passage, the dormitory, the maze) */
      const F=L1.pF||(L1.pF={f:new Int16Array(N),t:-9});if(t-F.t>.5){F.t=t;buildFieldH(F.f,Math.floor(P.x),Math.floor(P.y))}return cryptWade(g,F.f,dt,GH_SLOW*BELL.FAST)>0}
    return false}
  if(g.st!=='back')return false;g.k+=dt;if(g.k<0)return true;
  if(Math.hypot(P.x-g.x,P.y-g.y)<BELL.WAKE&&sightClr(g.x,g.y,P.x,P.y)){g.st='walk';g.k=0;g.cd=rnd(0,.5);return false}/* you walked right up to it */
  const f=cryptAltarField();if(!f||!cryptWade(g,f,dt,BELL.TOLL)){if(g.k>6){g.st='pray';g.out=0}}
  if(cryptInChurch(g.x,g.y)&&(g.bk=(g.bk||0)+dt)>BELL.BACK+((g.gr*7)|0)%3*.4){g.st='pray';g.k=0;g.out=0;const a=rnd(0,6.283);g.fx=Math.cos(a);g.fy=Math.sin(a)}
  return true}
/* the ground the church's dead follow you over: the church, the night passage and the dormitory; the maze too once the wall is up */
function cryptHordeGround(x,y){if(cryptInChurch(x,y))return true;const id=L1.abR&&L1.abR(x,y);const sc=L1.secret,op=!!(sc&&sc.st==='open');if(id)return/^ab_(night|dorm)$/.test(id)||op&&id==='ab_north'/* the long hall to the maze, once open */;return op}
/* the church refills: while the wall is shut, every so often one of its dead rises out of the water somewhere in the church you can't see,
   till the horde is as many as it was; once the bell has opened the wall, no more come */
function cryptHordeRefill(dt){const C=L1.church;if(!CRM||!C||!C.woke||state!=='play'||!C.target)return;const sc=L1.secret;if(!sc||sc.st!=='shut')return;
  if((C.rf=(C.rf||0)-dt)>0)return;C.rf=BELL.REFILL*rnd(.8,1.2);
  if(ghouls.filter(g=>g.horde&&!g.lone&&g.st!=='die'&&!g.gone).length>=C.target)return;
  const rs=L1.regions.filter(q=>/^ab_(choir|nave)$/.test(q.id));for(let tr=0;tr<60;tr++){const q=rs[Math.floor(Math.random()*rs.length)];if(!q)return;const[x,y,w,h]=q.rects[0],gx=x+1+Math.random()*(w-2),gy=y+1+Math.random()*(h-2);
    if(!ghoulFree(gx,gy)||Math.hypot(gx-P.x,gy-P.y)<7||(Math.hypot(gx-P.x,gy-P.y)<16&&sightClr(P.x,P.y,gx,gy))||ghouls.some(o=>Math.hypot(o.x-gx,o.y-gy)<1.2))continue;
    ghouls.push({x:gx,y:gy,st:'wait',horde:1,k:-rnd(0,.4),hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:0,fy:1,fr:0,gr:rnd(2,5),bt:rnd(1,4)});return}}
/* the maze lies empty until you find the head; once you have, the dead rise there, in twos and threes, out of the water out of your sight */
const MZR={T:[5,8]/* s between risings */,CAP:8/* live maze dead near you */,NEAR:16,MIN:6,MAX:13};
function cryptHeadFound(){return skulls.some(e=>e.seen||e.hunted)}
function cryptMazeRise(dt){if(!CRM||!CRY||state!=='play'||!L1.abR||L1.abR(P.x,P.y)||!cryptHeadFound())return;
  if((L1.mzRT=(L1.mzRT??2)-dt)>0)return;L1.mzRT=rnd(MZR.T[0],MZR.T[1]);
  if(ghouls.filter(g=>g.mz&&g.st!=='die'&&!g.gone&&Math.hypot(g.x-P.x,g.y-P.y)<MZR.NEAR).length>=MZR.CAP)return;
  let n=Math.random()<.5?2:3,cx=0,cy=0;for(let tr=0;tr<80;tr++){const a=Math.random()*6.283,r=rnd(MZR.MIN,MZR.MAX),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r,k=Math.floor(x)+Math.floor(y)*W;
    if(k<0||k>=N||!CRY.d[k]||solid[k]||L1.abR(x,y)||!ghoulFree(x,y)||(r<10&&sightClr(P.x,P.y,x,y))||ghouls.some(o=>o.st!=='die'&&Math.hypot(o.x-x,o.y-y)<1.4))continue;cx=x;cy=y;break}
  if(!cx)return;for(let i=0,q=0;i<n&&q<30;q++){const x=cx+rnd(-1.6,1.6),y=cy+rnd(-1.6,1.6),k=Math.floor(x)+Math.floor(y)*W;if(k<0||k>=N||!CRY.d[k]||solid[k]||!ghoulFree(x,y)||!sightClr(cx,cy,x,y)||ghouls.some(o=>o.st!=='die'&&Math.hypot(o.x-x,o.y-y)<1.3))continue;
    ghouls.push({x,y,st:'wait',mz:1,k:-i*rnd(.2,.4),hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:0,fy:1,fr:0,gr:rnd(2,5),bt:rnd(1,4)});i++}}
/* one of them turning: round through the side (not a snap from back to front), its jaw dropping; the first rears and screams */
function cryptStir(g,dt){g.k+=dt;const k=g.k;if(k<0)return;const dx=P.x-g.x,dy=P.y-g.y;if(k<.16){g.fx=dx<0?-1:1;g.fy=0}else{g.fx=dx;g.fy=dy}
  if(!g.gd){g.gd=1;ghoulRing(g)}
  if(g.yell&&!g.yd&&k>=.25){g.yd=1;sfx('gyell');shake=Math.max(shake,.2)}else if(!g.yell&&!g.yd&&k>=.2){g.yd=1;if(cryptChurchWake.n<5&&Math.random()<.25){cryptChurchWake.n++;sfx('groan')}}
  if(k>=g.go&&!chCine){g.st='walk';g.k=0;g.cd=rnd(0,.5);g.gr=rnd(1,3)}}
function chCineTick(dt){updMusic(dt);const C=chCine,es=x=>x<0?0:x>1?1:x*x*(3-2*x);C.t+=dt;const f=C.t<CHC.pan?es(C.t/CHC.pan):C.t<CHC.pan+CHC.hold?1:1-es((C.t-CHC.pan-CHC.hold)/CHC.back);
  camX=C.x0+(C.cx-C.x0)*f;camY=C.y0+(C.cy-C.y0)*f;const h=C.t-CHC.pan;
  if(h>=CHC.AT&&!C.w){C.w=1;cryptChurchWake(C.hs.filter(g=>g.st==='pray'))}
  for(const g of ghouls){g.flash-=dt;if(g.st==='stir')cryptStir(g,dt)}
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;p.life-=dt}parts=parts.filter(p=>p.life>0);shake=Math.max(0,shake-dt*.5);
  if(C.t>=CHC.pan+CHC.hold+CHC.back){camX=C.x0;camY=C.y0;chCine=null}}
/* the bell's first ring: the game holds, the camera goes up the church to the false wall north of the choir, the bell tolls three times
   in all while the wall grinds up into the roof, then back down to you */
let bwCine=null;const BWC={pan:1.2,back:1.2,TOLL:1.8/* s between tolls */};
function cryptWallCine(sc,b){const x0=sc.ks.reduce((a,k)=>a+k%W,0)/sc.ks.length+.5,y0=Math.floor(sc.ks[0]/W);L1.toll={k:BWC.TOLL*3,T:0};L1.tense=1;bwCine={t:0,x0:camX,y0:camY,cx:x0,cy:y0+1.2,b,n:1,end:BELL.LAG+BELL.LIFT+.6};P.vx=P.vy=0}
function bwCineTick(dt){updMusic(dt);const C=bwCine,es=x=>x<0?0:x>1?1:x*x*(3-2*x);C.t+=dt;const f=C.t<BWC.pan?es(C.t/BWC.pan):C.t<C.end?1:1-es((C.t-C.end)/BWC.back);
  camX=C.x0+(C.cx-C.x0)*f;camY=C.y0+(C.cy-C.y0)*f;
  /* while the camera is on the wall the scene is seen (and torchlit) from the choir floor in front of it, not from you out of sight in the tower */
  if(f>.97&&!C.eye){let ey=C.cy+1.8;while(ey<C.cy+6&&isSolid(Math.floor(C.cx),Math.floor(ey)))ey+=1;C.eye=[C.cx,ey]}else if(f<=.97)C.eye=null;
  if(C.t<C.end&&C.t>=C.n*BWC.TOLL){/* it tolls on all through the scene, and stops when the camera comes back to you */C.n++;C.b.sw=t;sfx('tollbell');shake=Math.max(shake,.2)}
  cryptSecretTick(dt);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;p.life-=dt}parts=parts.filter(p=>p.life>0);shake=Math.max(0,shake-dt*.5);
  if(C.t>=C.end+BWC.back){camX=C.x0;camY=C.y0;bwCine=null}}
function cineEye(){return typeof bwCine!=='undefined'&&bwCine&&bwCine.eye||null}
/* after that the bell is still (it rings only through the scene), but the dead keep going to it for a while, and the music holds tense until you are in the maze */
const BTOLL={FOR:90};
/* from inside the church the cloister's north wall and its great doors aren't drawn (you'd only see their far face): the way out shows as
   the passage, the door's arrow standing at its end; step down through into the cloister and the wall and doors fade in */
const CHW={FADE:2.2/* per second */};
function cryptSouthTick(dt){const d=L1.ironDoor;if(!d)return;const inCh=P.y<d.y+.6&&cryptInChurchOrDoor(P.x,P.y),g=inCh?0:1;if(L1.chA==null)L1.chA=g;L1.chA+=Math.sign(g-L1.chA)*Math.min(Math.abs(g-L1.chA),dt*CHW.FADE)}
function cryptInChurchOrDoor(x,y){return/^ab_(choir|nave|tower|iron)$/.test((L1.abR&&L1.abR(x,y))||'')}
/* and the cloister past it stays dark from the church as well (the player kept clear of it while it fades in round him) */
function cryptSouthVeil(){const d=L1.ironDoor;if(!d||L1.chA==null||L1.chA>=1)return;const y0=Y(d.y+1);
  ctx.save();ctx.beginPath();ctx.rect(-1e4,y0,3e4,3e4);ctx.rect(X(P.x)-TS*1.2,Y(P.y)-TS*2.6,TS*2.4,TS*3.1);ctx.clip('evenodd');ctx.globalAlpha=1-L1.chA;ctx.fillStyle='#000';ctx.fillRect(-1e4,y0,3e4,3e4);ctx.restore()}
/* how much of a wall tile (or a door / wall piece on it) shows: the cloister's north wall, from the church */
function cryptSouthA(i,j){const d=L1.ironDoor;if(!CRM||!d||L1.chA==null||L1.chA>=1||j!==d.y)return 1;const c=L1.cloR||(L1.cloR=(L1.regions.find(q=>q.id==='ab_cloister')||{rects:[[0,0,0,0]]}).rects[0]);return i>=c[0]-1&&i<=c[0]+c[2]?L1.chA:1}
function cryptTollTick(dt){if(!CRM||state!=='play')return;cryptSouthTick(dt);const T=L1.toll;if(L1.mzY==null){const c=L1.regions.find(q=>q.id==='ab_choir');L1.mzY=c?c.rects[0][1]:-1}const inMaze=P.y<L1.mzY-1.5/* past the false wall, north of the choir */;
  if(L1.tense&&inMaze)L1.tense=0;if(!T)return;T.T+=dt;if(T.T>BTOLL.FOR||(inMaze&&T.T>20)){L1.toll=null;return}
}
/* the high altar stands tall (its steps, the cross): drawn in the depth pass at its front row, so the north wall behind never covers it */
function cryptAltarQueue(vis){if(!(CRM||INM)||!L1.altar)return;if(INM){for(const cv of covers)if(cv.f===FT.HALTAR)cryptAltar1(cv,vis);return}const k=Math.floor(L1.altar.x)+Math.floor(L1.altar.y)*W;cryptAltar1(coverOf&&coverOf[k]>=0?covers[coverOf[k]]:null,vis)}
function cryptAltar1(cv,vis){if(!cv||cv.f!==FT.HALTAR||!vis(cv.x+cv.w/2,cv.y,8))return;
  const cx=cv.x+cv.w/2;draw.dq.push([depthRow(cx,cv.y+cv.h-.05),()=>drawCover(cv),cx,cv.y+cv.h])}
