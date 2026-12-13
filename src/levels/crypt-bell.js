/* the abbey's bell and the dead in the choir (the flooded monastery, #crypt).
   The dead stand packed in the choir, facing its north door, at prayer ('pray'): they stand there till you come within reach, or burn one.
   The bell rope hangs in the tower at the nave's south end. Pull it (Action) and the bell tolls: every one of them still at prayer turns
   and wades to it ('toll'), down the wrecked nave, and stands about the tower at prayer again. On the way, any that comes on you turns on you. */
const BELL={REACH:1.3,TOLL:1.3/* tiles/s, wading to the bell (quicker than other ghouls) */,WAKE:2.6/* how near you must come to one at prayer */,ROW:1.05,N:60,SPREAD:14,FAST:1.5};
/* the dead in the choir, in rows between its stalls */
function cryptHorde(){L1.bell=null;L1.bells=[];cryptBellAt();const r=L1.regions.find(q=>q.id==='ab_choir');if(!r)return;const[x,y,w,h]=r.rects[0],out=[];
  /* packed in the choir's north half, in front of the false wall: no way past them but through them */for(let yy=y+1.3;yy<y+8.6;yy+=BELL.ROW)for(let xx=x+3;xx<x+w-3;xx+=1.05){const gx=xx+rnd(-.25,.25),gy=yy+rnd(-.2,.2);if(!ghoulFree(gx,gy))continue;out.push([gx,gy])}
  shuffle(out);const all=out.slice(0,BELL.N);
  /* and some spread through the rest of the church, alone or in twos, standing at prayer among the pews and the fallen roof */
  {const nv=L1.regions.find(q=>q.id==='ab_nave');if(nv){const[nx,ny,nw,nh]=nv.rects[0];for(let tr=0,n=0;n<BELL.SPREAD&&tr<600;tr++){const gx=nx+1.5+Math.random()*(nw-3),gy=ny+2+Math.random()*(nh-4);
      if(!ghoulFree(gx,gy)||all.some(([a,b])=>Math.hypot(a-gx,b-gy)<(n&1?1.2:3.5)))continue;all.push([gx,gy]);n++}}}
  for(const[gx,gy]of all)ghouls.push({x:gx,y:gy,st:'pray',horde:1,k:0,hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:0,fy:-1,fr:0,gr:rnd(2,5),bt:rnd(1,4)})}
/* the rope's place: the middle of the tower */
function cryptBellAt(){if(L1.bell)return L1.bell;const r=L1.regions.find(q=>q.id==='ab_tower');if(!r)return null;const[x,y,w,h]=r.rects[0];L1.bell={x:x+w/2,y:y+h/2-.5,rung:0,sw:-9};L1.bells=[L1.bell];return L1.bell}
function cryptBellNear(){if(!CRM)return null;const b=cryptBellAt();return b&&Math.hypot(P.x-b.x,(P.y-b.y)*1.3)<BELL.REACH?b:null}
function cryptRing(){const b=cryptBellAt();if(!b)return;b.rung++;b.sw=t;sfx('tollbell');shake=Math.max(shake,.25);{const sc=L1.secret;if(sc&&sc.st==='shut'){sc.st='wait';sc.k=0}}
  {const f=b.f||(b.f=new Int16Array(N));buildFieldH(f,Math.floor(b.x),Math.floor(b.y)+1)}/* the way to it, through the wreck, as things stand now */
  for(const g of ghouls)if(g.horde&&(g.st==='pray'))g.st='toll',g.k=-rnd(0,1.2)/* not all at once */}
/* step down a field of distances (the bell's) */
function cryptFieldStep(f,x,y){const tx=Math.floor(x),ty=Math.floor(y),d0=f[tx+ty*W];let best=d0,bx=-1,by=-1;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const nx=tx+a,ny=ty+b;if(isSolid(nx,ny))continue;if(a&&b&&(isSolid(tx+a,ty)||isSolid(tx,ty+b)))continue;const v=f[nx+ny*W]+(a&&b?.4:0);if(v<best){best=v;bx=nx;by=ny}}
  return bx<0?null:dirTo(x,y,bx+.5,by+.5)}
/* a ghoul of the horde, each frame (ghoulUpdate): true while it is still at prayer or on its way to the bell */
function cryptHordeStep(g,dt,d){if(g.st!=='pray'&&g.st!=='toll')return false;
  const near=d<BELL.WAKE&&sightClr(g.x,g.y,P.x,P.y)&&state==='play';
  if(near||g.hp<g.max){/* it has you: it, and those round it, turn on you */for(const o of ghouls)if(o.horde&&(o===g||(o.st==='pray'||o.st==='toll')&&Math.hypot(o.x-g.x,o.y-g.y)<3.2)){o.st='walk';o.k=0;o.cd=rnd(0,.6);o.gr=rnd(1,3)}return false}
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
BELL.LIFT=3.2;BELL.LAG=1.4;
function cryptSecretSet(){L1.secret=null;const r=L1.regions.find(q=>q.id==='ab_north');if(!r)return;const[x,y,w,h]=r.rects[0],j=y+h-1,ks=[],H0=wallH[x-1+j*W]||wallH[x-1+(j+1)*W]||4;
  for(let a=0;a<w;a++){const k=x+a+j*W;solid[k]=1;wallH[k]=H0;ks.push(k)}L1.secret={ks,set:new Set(ks),h:H0,st:'shut',k:0,lift:0}}
function cryptSecretTick(dt){const sc=L1.secret;if(!sc||sc.st==='open'||sc.st==='shut')return;sc.k+=dt;
  if(sc.st==='wait'){if(sc.k>=BELL.LAG){sc.st='rise';sc.k=0;sfx('rumble');shake=Math.max(shake,.35)}return}
  sc.lift=Math.min(1,sc.k/BELL.LIFT)*(sc.h+1.2);if(Math.random()<dt*6)shake=Math.max(shake,.12);
  if(sc.k>=BELL.LIFT){sc.st='open';sfx('thud');for(const k of sc.ks){solid[k]=0;wallH[k]=0}}}
/* how far a wall tile is lifted, in tiles (the walls draw it raised, clipped at its own top) */
function cryptLiftAt(k){const sc=L1.secret;return sc&&sc.st==='rise'&&sc.set.has(k)?sc.lift:0}
