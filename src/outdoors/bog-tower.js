// ---- the old tower in the mud (the bog's boss fight): a squat octagon of the bog's stacked stone, three floors high, standing alone out
// in the soft mud where the plank walk gives out. Its top is open to the sky inside a stone railing, broken in places; a crumbling hooded
// statue stands in the middle of the top floor, and the great dragonfly perches on it. Inside, ladders go up floor to floor (src/world/ladders.js).
// T: {x,y (its footprint's north-west tile), w (tiles across), d (tiles deep), fl (floors), sd, top (draw only the top floor, as you stand on it)}
piece('bog_tower',{kind:'prop',label:'Old tower (bog: the great dragonfly\'s perch)',nostudio:'checked in tools/capture (dragonfly-fight.json): too big for the studio stage',art:gTowerArt,drawnBy:'drawTower via bogFoeQueue (src/outdoors/bog-tower.js)'});
let bogTowers=[];
const TWR={FLH:48/* a floor's height on the face, art px: half again his height */,RAIL:14/* the railing's height */,RW:6/* its thickness */,CH:2.2/* the chamfered corners, tiles */};
function gTowerArt(T){if(T.art)return T.art;const rn=gRng(T.sd||7),sd=(T.sd||7)&63,fw=T.w*16,dp=T.d*16,c0=Math.round(TWR.CH*16),fh=T.top?0:TWR.FLH*((T.fl||3)-1)+10,P=TWR.RAIL,RW=TWR.RW,
    W0=fw+4,H0=P+dp+fh+8,yT=P+3,X0=2,cv=document.createElement('canvas');cv.width=W0;cv.height=H0;const g=cv.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,M=new Int16Array(W0*H0).fill(-1);
  const put=(x,y,k)=>{if(x>=0&&y>=0&&x<W0&&y<H0)M[x+y*W0]=k};
  const back=x=>Math.max(0,c0-x,x-(fw-1-c0)),front=x=>dp-1-back(x);/* the octagon: how far in from the north and south its edge sits at column x */
  const inside=(x,y)=>x>=0&&x<fw&&y>=back(x)&&y<=front(x);
  const ring=(x,y)=>{if(!inside(x,y))return 0;for(const[a,b]of[[RW,0],[-RW,0],[0,RW],[0,-RW],[RW-1,RW-1],[1-RW,RW-1],[RW-1,1-RW],[1-RW,1-RW]])if(!inside(x+a,y+b))return 1;return 0};
  /* stretches of railing fallen away (more toward the front), and posts standing up out of it every so often */
  const gaps=towerGaps(T);
  const ang=(x,y)=>{const dx=(x-fw/2)/(fw/2),dy=(y-dp/2)/(dp/2),l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]};
  const fallen=(x,y)=>{const[ax,ay]=ang(x,y);for(const[gx,gy,w]of gaps)if(Math.hypot(ax-gx,ay-gy)<w)return 1;return 0};
  const stone=(x,y,base)=>{const cr=Math.floor((base-y)/5),off=(cr%2)*4,bw=7+Math.floor(gVN(cr,Math.floor((x+off)/8),sd)*3),bx=(x+off)%bw,cy=(base-y)%5;let k=cy===4||bx===0?0:cy===3?1:2;if(k>=1&&gVN(x*.2,y*.25,sd+3)>.8)k=10+(k>1?1:0);return k};
  const flag=(x,y)=>{const o=(Math.floor(y/12)%2)*9,bx=(x+o)%18,by=y%12;if(bx===0||by===0)return 1;if(gVN(x*.12,y*.12,9)>.84)return 20;return gVN(Math.floor((x+o)/18),Math.floor(y/12),5)>.55?3:2};
  /* the floor up top (a few drifts of mud blown up onto the flags) */
  for(let x=0;x<fw;x++)for(let y=back(x);y<=front(x);y++)put(X0+x,yT+y,flag(x,y));
  /* the railing, painted back to front so the near stretches cover what is behind them: each cell a column P high, its top lit */
  for(let y=0;y<dp;y++)for(let x=0;x<fw;x++){if(!ring(x,y)||fallen(x,y))continue;const h=P-(gVN(x*.25,y*.25,4)>.8?4:0)/* chipped */;
    for(let z=1;z<=h;z++)put(X0+x,yT+y-z,stone(X0+x,yT+y-z,yT+y));put(X0+x,yT+y-h,30);if(!ring(x,y-1)||fallen(x,y-1))put(X0+x,yT+y-h-1,30)}
  /* the walls below the floor: the near sides of the octagon, stacked stone down to the mud; lichen creeping up from the foot */
  if(!T.top)for(let x=0;x<fw;x++){const f=front(x);for(let y=1;y<=fh;y++){const yy=yT+f+y;let k=stone(X0+x,yy,yT+f+fh);if(k===2&&gVN(x*.15,yy*.2,sd+7)>.58+.4*(1-y/fh))k=11;put(X0+x,yy,k)}
      if(!ring(x,f)||fallen(x,f)){}/* a gap in the railing: the face's top edge shows */}
  /* windows: a dark slit on each upper floor, and the doorway at the foot */
  if(!T.top){const fl=(T.fl||3);for(let q=1;q<fl;q++)for(const fx of[.32,.68]){const x=Math.round(fw*fx),yb=yT+front(x)+fh-q*TWR.FLH+6;for(let y=yb-14;y<=yb;y++)for(let o=-1;o<=1;o++)if(!(y<yb-12&&o))put(X0+x+o,y,50)}
    const dx=Math.round(fw/2),yb=yT+front(dx)+fh;for(let y=yb-30;y<=yb;y++)for(let o=-8;o<=8;o++){if(Math.hypot(o,Math.max(0,yb-22-y))<=8)put(X0+dx+o,y,50)}}
  for(let q=0;q<W0*H0;q++){const v=M[q];if(v<0){const x=q%W0,y=(q/W0)|0;if((x>0&&M[q-1]>=0)||(x<W0-1&&M[q+1]>=0)||(y>0&&M[q-W0]>=0)||(y<H0-1&&M[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const col=twrCol(v,3),p=q*4;D[p]=col[0];D[p+1]=col[1];D[p+2]=col[2];D[p+3]=255}
  g.putImageData(id,0,0);return T.art={c:cv,M,W0,H0,ty:yT,fy:yT+dp-1,lift:fh,X0,fr:Array.from({length:fw},(_,x)=>front(x))}}
/* the statue on the top floor: the grounds' hooded figure, big, chipped (a bomb brings it down) */
function towerStatue(T){if(!T.st)T.st={w:2,h:2,kind:'mourner',sd:(T.sd||7)*13};return T.st}
function drawTower(T){const A=gTowerArt(T),u=Math.max(1,Math.round(TS/16)),dx=X(T.x)-2*u,dy=Y(T.y)-(A.ty+A.lift)*u/* its foot on its own footprint's south edge, the top lifted by its height */;ctx.save();ctx.imageSmoothingEnabled=false;const src=NESA?nesFlat(A.c):A.c;if(UNLIT)ctx.drawImage(src,dx,dy,A.W0*u,A.H0*u);else towerLit(T,A,src,dx,dy);
  if(T.statue!==0&&!T.play)drawTowerStatue(T);ctx.restore()}
/* lit like every prop (propTone), a tile's square of it at a time: the top floor and its railing at the floor's height where each square
   lies on it, the walls below by how high up the face each square is over its foot, so the torch lights the stone near it, as on the walls */
/* the stone's colours: each art index a tone on its ramp (the wall bricks' blues, the moss's greens, the mud's browns), stepped down toward
   black as the light falls off (s 3 full .. 0 black), hard NES steps, so firelit stone stays blue */
const TWR_RAMP={b:[[0,0,0],[24,49,101],[58,94,131]],g:[[0,0,0],[28,65,36],[51,107,55]],m:[[0,0,0],[63,38,63],[124,83,62]]},TWR_TONE={0:['b',1],1:['b',1],2:['b',2],3:['b',2],10:['b',1],11:['g',2],20:['m',1],30:['b',2]};
function twrCol(v,s){if(v===50)return[0,0,0];const[r,t]=TWR_TONE[v]||TWR_TONE[1];return TWR_RAMP[r][Math.max(0,t-(3-s))]}
const TWR_BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function towerLit(T,A,src,dx,dy){const u=Math.max(1,Math.round(TS/16)),C=4/* art px a cell */,lf=A.lift/16,up=P.onShell===T,fw=A.fr.length,W0=A.W0,H0=A.H0;let b=towerLit.b;if(!b){b=towerLit.b=document.createElement('canvas')}if(b.width!==W0||b.height!==H0){b.width=W0;b.height=H0;towerLit.id=null}
  const g=b.getContext('2d');if(!towerLit.id)towerLit.id=g.createImageData(W0,H0);const id=towerLit.id,D=id.data,M=A.M,cw=Math.ceil(W0/C),L=new Float32Array(cw*Math.ceil(H0/C));
  for(let cx=0;cx<cw;cx++){const ax=cx*C,lx=Math.max(0,Math.min(fw-1,ax+C/2-A.X0)),f=A.fr[Math.round(lx)],wx=T.x+lx/16,foot=T.y+f/16+.6,seen=faceSeen(wx,Math.floor(foot));
    for(let cy=0;cy*C<H0;cy++){const my=cy*C+C/2;let v;
      if(my<=A.ty+f+2){/* the top floor and its railing: open to the sky; stood up there the light is lifted with you (lights.js), so it's measured where it's drawn */const wy=T.y+Math.max(0,Math.min(f,my-A.ty))/16+.5;v=up?wallLight(wx,wy-lf,1)[0]:wallLight(wx,wy,lf)[0]}
      else v=seen?wallLight(wx,foot,Math.max(0,(A.ty+f+A.lift-my)/16))[0]:0;L[cx+cy*cw]=v}}
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0,v=M[q],p=q*4;if(v<0){D[p+3]=0;continue}const k=(x>>2)+(y>>2)*cw/* (C 4) */,s=Math.max(0,Math.min(3,Math.floor(L[k]*3.6+TWR_BAY[(x&3)+(y&3)*4]/16)));
    const c=twrCol(v,s);D[p]=c[0];D[p+1]=c[1];D[p+2]=c[2];D[p+3]=255}
  g.putImageData(id,0,0);g.globalCompositeOperation='destination-over';g.drawImage(src,0,0)/* the black outline round it */;g.globalCompositeOperation='source-over';
  ctx.imageSmoothingEnabled=false;ctx.drawImage(b,Math.round(dx),Math.round(dy),W0*u,H0*u)}
/* the statue up top: drawn on its own row once the tower is in play (so you walk round in front of it and behind it); cracked once it's been hit */
function drawTowerStatue(T){const A=gTowerArt(T),u=Math.max(1,Math.round(TS/16)),S=towerStatue(T),B=gStatueArt(S),sx=X(T.x+T.w/2)-B.W0/2*u,sy=Y(T.y+T.d/2+1)-(B.H0+A.lift)*u;ctx.save();ctx.imageSmoothingEnabled=false;{const src=NESA?nesFlat(B.c):B.c,lf=A.lift/16;if(UNLIT)ctx.drawImage(src,sx,sy,B.W0*u,B.H0*u);else{const up=P.onShell===T;gBlit(src,B.W0,B.H0,sx,sy,T.x+T.w/2,T.y+T.d/2+1-(up?lf:0),up?1:lf,(up?1:lf)+B.H0/16-1,false,false,undefined,true)}}
  if(T.sh)crumTell(Math.round(X(T.x+T.w/2)/u)*u,sy+Math.round(B.H0*.45)*u,u,6+T.sh*3,(T.sd||7)*31,0,Math.round(B.H0*.5));ctx.restore()}
/* the tower's height where the statue's top is, for a creature perched on it (art px above the floor) */
function towerStatueTop(T){const B=gStatueArt(towerStatue(T));return B.H0-6+gTowerArt(T).lift}

// ---- the tower in play: where it stands, its footprint, the gaps in its railing, standing on its top
const TWR_R=6.5/* its middle to where its walls stand, about, tiles */,TWR_S=19/* solid code of its footprint (it draws itself, not drawSolid) */,TWR_STAT=3/* bombs that bring the statue down */,TWR_IN=.8/* how close to the railing you can stand */;
/* the tower on the bog's flat: 12 by 9 tiles, centred on it */
function towerOf(A){return{x:Math.round(A.x-6),y:Math.round(A.y-4.5),w:12,d:9,fl:3,sd:7,roof:1,play:1}}
function towerC(T){return[T.x+T.w/2,T.y+T.d/2]}
/* the four stretches of railing fallen away: which way from the middle (squashed to the octagon), and how wide (the art draws the same) */
function towerGaps(T){if(T.gaps)return T.gaps;const rn=gRng(T.sd||7),g=[];for(let q=0;q<4;q++){const a=rn()*6.283;g.push([Math.cos(a),Math.sin(a)*.8+.2,.13+rn()*.08])}return T.gaps=g}
function towerGapAt(T,x,y){const[cx,cy]=towerC(T),dx=(x-cx)/(T.w/2),dy=(y-cy)/(T.d/2),l=Math.hypot(dx,dy)||1;for(const[gx,gy,w]of towerGaps(T))if(Math.hypot(dx/l-gx,dy/l-gy)<w-.02)return 1;return 0}
/* inside the octagon, kept i tiles in from its edge (i<0: a ring round it) */
function towerIn(T,x,y,i){const lx=x-T.x,ly=y-T.y,C=TWR.CH;if(lx<i||lx>T.w-i)return false;const b=Math.max(0,C-lx+i*.41,lx-(T.w-C)+i*.41);return ly>=b+i&&ly<=T.d-b-i}
function towerSolid(T,on){for(let y=T.y;y<T.y+T.d;y++)for(let x=T.x;x<T.x+T.w;x++){const k=x+y*W;if(k<0||k>=N||!towerIn(T,x+.5,y+.5,-.2))continue;if(on){if(!solid[k])solid[k]=TWR_S}else if(solid[k]===TWR_S)solid[k]=0}fieldDirty=true}
function towerPlace(){for(const T of bogTowers)towerSolid(T,0);bogTowers=[];const G=gard;if(!G||!G.arena||!G.arena.tower)return;const T=towerOf(G.arena);T.sh=0;T.statue=1;bogTowers.push(T);towerSolid(T,1);for(let y=T.y-1;y<=T.y+T.d;y++)for(let x=T.x-1;x<=T.x+T.w;x++){const k=x+y*W;if(k<0||k>=N||!towerIn(T,x+.5,y+.5,-.6))continue;if(G.grass)G.grass[k]=0;if(G.weed)G.weed[k]=0;if(G.thick)G.thick[k]=0}/* nothing grows under it */
  salas=salas.filter(s=>!towerIn(T,s.x,s.y,-4));dflies=dflies.filter(s=>!towerIn(T,s.x,s.y,-3))}
/* how high its top floor is, tiles (the turtle's shell hook: P.onShell is the tower while you're up there) */
function towerLift(T){return gTowerArt(T).lift/16}
/* getting up: until the ladders inside are in, you scramble up its foot where you push against it a moment */
const TWR_UP=.45;
function towerTick(dt){const T=bogTowers[0];if(!T)return;const[cx,cy]=towerC(T);
  if(P.onShell===T){if(P.fly||P.hp<=0){towerOff(T);return}
    if(!towerIn(T,P.x,P.y,TWR_IN)){/* at the railing: held by it, or over the edge where it's fallen away */
      if(towerGapAt(T,P.x,P.y)){if(!towerIn(T,P.x,P.y,.15)){towerFall(T,Math.atan2(P.y-cy,P.x-cx),1);return}/* over the edge */}
      else{let a=0,b=1;const x0=P.x,y0=P.y;for(let q=0;q<10;q++){const m=(a+b)/2;if(towerIn(T,cx+(x0-cx)*m,cy+(y0-cy)*m,TWR_IN))a=m;else b=m}P.x=cx+(x0-cx)*a;P.y=cy+(y0-cy)*a}}
    return}
  if(P.fly||P.grabbed||P.hp<=0||state!=='play'){T.upT=0;return}
  /* on the ground against its foot, pushing in */
  const ix=P.inx||0,iy=P.iny||0,near=towerIn(T,P.x,P.y,-.7),into=(cx-P.x)*ix+(cy-P.y)*iy>.3*Math.hypot(cx-P.x,cy-P.y);
  if(near&&into&&Math.hypot(ix,iy)>.4&&!P.plank&&!(P.sink>.3)){T.upT=(T.upT||0)+dt;if(Math.random()<dt*10)parts.push({x:P.x+rnd(-.2,.2),y:P.y-rnd(.2,.8),vx:0,vy:rnd(.4,1),life:.3,c:'#3c4170',s:.05});
    if(T.upT>=TWR_UP){T.upT=0;towerSolid(T,0);P.onShell=T;P.sink=0;let a=0,b=1;const x0=P.x,y0=P.y;for(let q=0;q<10;q++){const m=(a+b)/2;if(towerIn(T,cx+(x0-cx)*m,cy+(y0-cy)*m,TWR_IN+.1))a=m;else b=m}P.x=cx+(x0-cx)*a;P.y=cy+(y0-cy)*a;P.vx=P.vy=0;sfx('step')}}
  else T.upT=Math.max(0,(T.upT||0)-dt*2)}
function towerOff(T){if(P.onShell===T)P.onShell=null;towerSolid(T,1)}
/* off the top: thrown or stepped over where the railing's gone; down into the mud below (dmg: the fall) */
function towerFall(T,a,dmg){const[cx,cy]=towerC(T),z=towerLift(T);let r=3,x=cx,y=cy;for(;r<14;r+=.25){x=cx+Math.cos(a)*r;y=cy+Math.sin(a)*r;if(!towerIn(T,x,y,-.8))break}/* onto the fallen stone round its foot (the mud beyond is too deep: until the boots, a fall there would be the end) */
  P.onShell=null;towerSolid(T,1);if(P.gheld&&typeof ghoulLetGoAll==='function')ghoulLetGoAll();P.fly={x0:P.x,y0:P.y,x1:x,y1:y,t:0,T:.55+r*.02,h:.6,z0:z,dmg:dmg||1};P.inv=0;sfx('whoosh');shake=Math.max(shake,.3)}
/* a bomb on the top floor: the statue cracks, and at TWR_STAT it comes down */
function towerBomb(tx,ty){const T=bogTowers[0];if(!T||!T.statue||P.onShell!==T)return;const[cx,cy]=towerC(T);if(!inArea(cx,cy+.5,tx,ty))return;T.sh++;sfx('thud');shake=Math.max(shake,.3);
  if(T.sh>=TWR_STAT){T.statue=0;burst(cx,cy,30,'#3c4170',6);burst(cx,cy,14,'#20223e',4);sfx('rumble');shake=Math.max(shake,.7);for(const e of dfbs)if(e.home2!=='rail'&&dfbPerched(e))dfbTakeOff(e)}}
