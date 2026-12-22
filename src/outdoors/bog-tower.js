// ---- the old tower in the mud (the bog's boss fight): a squat octagon of the bog's stacked stone, three floors high, standing alone out
// in the soft mud where the plank walk gives out. Its top is open to the sky inside a stone railing, broken in places; a crumbling hooded
// statue stands in the middle of the top floor, and the great dragonfly perches on it. Inside, ladders go up floor to floor (src/world/ladders.js).
// T: {x,y (its footprint's north-west tile), w (tiles across), d (tiles deep), fl (floors), sd, top (draw only the top floor, as you stand on it)}
piece('bog_tower',{kind:'prop',ord:2.5,qord:3,place:{bog:()=>towerPlace()},queue:v=>towerQueue(v),
  label:'Old tower (bog: the great dragonfly\'s perch)',nostudio:'checked in tools/capture (dragonfly-fight.json): too big for the studio stage',art:gTowerArt,drawnBy:'drawTower via bogFoeQueue (src/outdoors/bog-tower.js)'});
let bogTowers=[];const TWR_CUT=0;/* 1: the old cutaway (front broken open, floors seen inside); 0: shut, a door at its foot and the floors as rooms inside (src/outdoors/tower-inside.js) */
const TWR={FLH:59/* a floor's height on the face, art px: about twice his height, room over his head */,F2:64/* the second floor's height, art px */,
  BX0:44,BX1:148/* the front broken away between these columns (art px from its west side), ragged */,RC:88/* the top floor caved in from here forward (art px from its north side) */,FC:112/* the second floor broken off from here forward */,
  STY:3.2/* the statue's foot, tiles from its north side */,HX:9.2,HY:3.3/* the hatch in its roof */,DOORH:46/* the doorway's height, art px */,L1X:4.4,L2X:7.8/* the two ladders' columns, tiles */,CHX:6,CHY:4.4/* the chest on the second floor */,WALK:[[5.6,9.4],[4,6.85]]/* how far in and out you walk on the ground floor and the second (tiles from its north side) */,RAIL:14/* the railing's height */,RW:6/* its thickness */,CH:2.2/* the chamfered corners, tiles */};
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
  /* the front broken away (ragged, a little wider here and narrower there up its height), the top floor caved in over it and the second
     floor broken off short: through it you see in, the floors one over the other, a ladder up each broken edge */
  const BR=TWR_CUT&&!T.top,IY=new Int16Array(W0*H0).fill(-1),IZ=new Int16Array(W0*H0).fill(-1),
    inBr=(x,z)=>BR&&x>=TWR.BX0+Math.round((gVN(z*.09,1.3,sd)-.5)*12)&&x<=TWR.BX1+Math.round((gVN(z*.09,2.7,sd)-.5)*12),
    rc=x=>TWR.RC+Math.round((gVN(x*.13,3,sd)-.5)*10),fc=x=>TWR.FC+Math.round((gVN(x*.13,4,sd)-.5)*8),
    pin=(x,r,k,wy,wz)=>{const zf=Math.min(fh,fh-(r-yT-front(x)));if(zf<0||!inBr(x,zf))return;put(X0+x,r,k);if(r>=0&&r<H0){IY[X0+x+r*W0]=wy;IZ[X0+x+r*W0]=wz}};
  const rubble=(y,z0,s)=>{/* a row of fallen blocks across a floor, chunky, outlined: the back of the floor is buried under them */const rs=gRng(s),B=[];for(let x=TWR.BX0-6;x<=TWR.BX1+6;x+=7+Math.floor(rs()*5))B.push([x+rs()*3,y+(rs()-.5)*5,4+rs()*3]);
      B.sort((a,b)=>a[1]-b[1]);for(const[bx,by,rr]of B){const cr=yT+by+fh-z0-rr*.8;for(let dy=-Math.ceil(rr+1);dy<=rr+1;dy++)for(let dx=-Math.ceil(rr+1);dx<=rr+1;dx++){const d=Math.hypot(dx,dy*1.15);if(d>rr+1)continue;const x=Math.round(bx+dx);
        pin(x,Math.round(cr+dy),d>rr?50:dx+dy<-rr*.35?2:dx+dy>rr*.6?0:1,Math.round(by),Math.round(z0+rr))}}};
  const board=x=>Math.floor((x+2)/6),bend=x=>TWR.FC+Math.round((gVN(board(x)*.71,4,sd)-.5)*18);/* the second floor is timber: boards running back to front, each broken off at its own length */
  const ladder=(cx,y,z0,z1)=>{/* two rails and rungs, leant up a broken edge */for(let z=z0;z<=z1;z++){const r=yT+y+fh-z;for(const o of[-7,-6,5,6])pin(cx+o,r,o===-7||o===6?50:z%9<5?21:20,y,z);if((z-z0)%6===3)for(let o=-5;o<=4;o++)pin(cx+o,r,(z-z0)%12===3?21:20,y,z);else if((z-z0)%6===2||(z-z0)%6===4)for(let o=-5;o<=4;o++)pin(cx+o,r,50,y,z)}};
  if(BR){for(let x=TWR.BX0-10;x<=TWR.BX1+10;x++){if(x<0||x>=fw)continue;const yb=back(x)+8;
      for(let z=0;z<=fh;z++){const r=yT+yb+fh-z,k=stone(X0+x,r,yT+yb+fh);const sh=(z>TWR.F2-28&&z<TWR.F2)||z>fh-28/* under a floor: deep shadow */;pin(x,r,k===0||(sh?(x+r)%4!==0||(r&1):(x+r)&1)?50:k>=10?10:1,yb,z)}/* the inside of the back wall, in shadow: dithered dark, black joints, darkest under each floor */
      for(let y=yb;y<=front(x);y++)pin(x,yT+y+fh,(x+y)%2===0&&y<TWR.FC+20?50:flag(x,y),y,0);/* the ground floor, in the second floor's shadow */
      const f2=bend(x),sm=(x+2)%6===0;for(let y=yb;y<=f2;y++)pin(x,yT+y+fh-TWR.F2,sm?50:y===f2?21:(y+board(x)*7)%23===0?50:(x+2)%6===1?21:20,y,TWR.F2);for(let z=TWR.F2-7;z<TWR.F2;z++)pin(x,yT+f2+fh-z,z===TWR.F2-7||sm?50:20,f2,z)}/* the second floor and its broken ends */
    for(let x=TWR.BX0-10;x<=TWR.BX1+10;x++){}
    rubble(84,0,sd+21);rubble(56,TWR.F2,sd+33);
    /* the chest on the second floor: iron-bound wood, its lid thrown back once opened */
    {const cx=Math.round(TWR.CHX*16),cy=Math.round(TWR.CHY*16),z0=TWR.F2,op=T.chest===2;for(let x=cx-10;x<=cx+10;x++){const ed=x===cx-10||x===cx+10,band=Math.abs(x-cx+5)<1||Math.abs(x-cx-5)<1;
        if(op)for(let z=z0+12;z<=z0+24;z++)pin(x,yT+cy-6+fh-z,ed||z===z0+24?50:band?1:z%4?21:20,cy-6,z);/* the lid, standing open */
        for(let y=cy-6;y<=cy+2;y++)pin(x,yT+y+fh-z0-12,ed||y===cy-6||y===cy+2?50:op?50:band?1:21,y,z0+12);/* the top (dark inside, open) */
        for(let z=z0;z<z0+12;z++)pin(x,yT+cy+2+fh-z,ed||z===z0?50:band?1:z===z0+11?21:z===z0+5?(Math.abs(x-cx)<2?30:20):20,cy+2,z)}}}
  /* the floor up top (a few drifts of mud blown up onto the flags) */
  for(let x=0;x<fw;x++)for(let y=back(x);y<=front(x);y++){if(inBr(x,fh)&&y>=rc(x))continue;put(X0+x,yT+y,flag(x,y))}
  /* the railing, painted back to front so the near stretches cover what is behind them: each cell a column P high, its top lit */
  for(let y=0;y<dp;y++)for(let x=0;x<fw;x++){if(!ring(x,y)||fallen(x,y)||inBr(x,fh)&&y>=rc(x)-1)continue;const h=P-(gVN(x*.25,y*.25,4)>.8?4:0)/* chipped */;
    for(let z=1;z<=h;z++)put(X0+x,yT+y-z,stone(X0+x,yT+y-z,yT+y));put(X0+x,yT+y-h,30);if(!ring(x,y-1)||fallen(x,y-1))put(X0+x,yT+y-h-1,30)}
  /* the top floor's broken edge, and the ladders up the broken edges in front of everything inside */
  if(BR){for(let x=0;x<fw;x++){if(!inBr(x,fh))continue;const r0=rc(x);put(X0+x,yT+r0-1,30);for(let z=fh-9;z<fh;z++)put(X0+x,yT+r0+fh-z,z<=fh-8?50:stone(X0+x,yT+r0+fh-z,yT+r0+8))}
    ladder(Math.round(TWR.L2X*16),TWR.RC+8,TWR.F2,fh+5);ladder(Math.round(TWR.L1X*16),TWR.FC+8,0,TWR.F2+6)}
  /* the walls below the floor: the near sides of the octagon, stacked stone down to the mud; lichen creeping up from the foot */
  if(!T.top)for(let x=0;x<fw;x++){const f=front(x);for(let y=1;y<=fh;y++){if(inBr(x,fh-y))continue;const yy=yT+f+y;if(inBr(x-1,fh-y)||inBr(x+1,fh-y)||inBr(x-2,fh-y)||inBr(x+2,fh-y)){put(X0+x,yy,inBr(x-1,fh-y)||inBr(x+1,fh-y)?50:30);continue}/* the broken edge: black, a lit lip of the wall's cut stone */let k=stone(X0+x,yy,yT+f+fh);if(k===2&&gVN(x*.15,yy*.2,sd+7)>.58+.4*(1-y/fh))k=11;put(X0+x,yy,k)}
      if(!ring(x,f)||fallen(x,f)){}/* a gap in the railing: the face's top edge shows */}
  /* windows: a dark slit on each upper floor, and the doorway at the foot */
  if(!T.top){const fl=(T.fl||3);for(let q=1;q<fl;q++)for(const fx of[.12,.88]){const x=Math.round(fw*fx),yb=yT+front(x)+fh-q*TWR.FLH+6;for(let y=yb-14;y<=yb;y++)for(let o=-1;o<=1;o++)if(!(y<yb-12&&o))put(X0+x+o,y,50)}
    if(!TWR_CUT){/* the doorway: an arch as wide as its door (two tiles), dark behind the leaf, a ring of stones round it */const dx=Math.round(fw/2),yb=yT+front(dx)+fh,hw=16,H=TWR.DOORH,ri=hw*.62;
      for(let y=yb-H-6;y<=yb;y++)for(let o=-hw-3;o<hw+3;o++){const ay=Math.max(0,yb-(H-ri)-y),e=Math.hypot((o+.5)/hw,ay/ri);if(e<=1)put(X0+dx+o,y,50);else if(Math.hypot((o+.5)/(hw+3),ay/(ri+3))<=1&&y<yb)put(X0+dx+o,y,((o+40)>>2)%2?1:2)}}}
  if(!TWR_CUT){/* the hatch in the roof, where the ladder from inside comes up: a dark square in a timber frame */const hx=Math.round(TWR.HX*16),hy=Math.round(TWR.HY*16);
    for(let y=hy-9;y<=hy+9;y++)for(let x=hx-11;x<=hx+11;x++){const e=Math.abs(x-hx)>=10||Math.abs(y-hy)>=8;put(X0+x,yT+y,Math.abs(x-hx)===11||Math.abs(y-hy)===9?50:e?((x+y)%5?21:20):50)}}
  for(let q=0;q<W0*H0;q++){const v=M[q];if(v<0){const x=q%W0,y=(q/W0)|0;if((x>0&&M[q-1]>=0)||(x<W0-1&&M[q+1]>=0)||(y>0&&M[q-W0]>=0)||(y<H0-1&&M[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const col=twrCol(v,3),p=q*4;D[p]=col[0];D[p+1]=col[1];D[p+2]=col[2];D[p+3]=255}
  g.putImageData(id,0,0);return T.art={c:cv,M,W0,H0,ty:yT,fy:yT+dp-1,lift:fh,X0,IY,IZ,fr:Array.from({length:fw},(_,x)=>front(x))}}
/* the statue on the top floor: the grounds' hooded figure, big, chipped (a bomb brings it down) */
function towerStatue(T){if(!T.st)T.st={w:2,h:2,kind:'mourner',sd:(T.sd||7)*13};return T.st}
function drawTower(T){const A=gTowerArt(T),u=Math.max(1,Math.round(TS/16)),dx=X(T.x)-2*u,dy=Y(T.y)-(A.ty+A.lift)*u/* its foot on its own footprint's south edge, the top lifted by its height */;ctx.save();ctx.imageSmoothingEnabled=false;const src=NESA?nesFlat(A.c):A.c;if(UNLIT)ctx.drawImage(src,dx,dy,A.W0*u,A.H0*u);else towerLit(T,A,src,dx,dy);
  if(T.statue!==0&&!T.play)drawTowerStatue(T);ctx.restore()}
/* lit like every prop (propTone), a tile's square of it at a time: the top floor and its railing at the floor's height where each square
   lies on it, the walls below by how high up the face each square is over its foot, so the torch lights the stone near it, as on the walls */
/* the stone's colours: each art index a tone on its ramp (the wall bricks' blues, the moss's greens, the mud's browns), stepped down toward
   black as the light falls off (s 3 full .. 0 black), hard NES steps, so firelit stone stays blue */
const TWR_RAMP={b:[[0,0,0],[24,49,101],[58,94,131]],g:[[0,0,0],[28,65,36],[51,107,55]],m:[[0,0,0],[63,38,63],[124,83,62]]},TWR_TONE={0:['b',1],1:['b',1],2:['b',2],3:['b',2],10:['b',1],11:['g',2],20:['m',1],21:['m',2],30:['b',2]};
function twrCol(v,s){if(v===50)return[0,0,0];const[r,t]=TWR_TONE[v]||TWR_TONE[1];return TWR_RAMP[r][Math.max(0,t-(3-s))]}
const TWR_BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function towerLit(T,A,src,dx,dy){const u=Math.max(1,Math.round(TS/16)),C=4/* art px a cell */,lf=A.lift/16,up=towerOnTop(T),fw=A.fr.length,W0=A.W0,H0=A.H0;let b=towerLit.b;if(!b){b=towerLit.b=document.createElement('canvas')}if(b.width!==W0||b.height!==H0){b.width=W0;b.height=H0;towerLit.id=null}
  const g=b.getContext('2d');if(!towerLit.id)towerLit.id=g.createImageData(W0,H0);const id=towerLit.id,D=id.data,M=A.M,cw=Math.ceil(W0/C),L=new Float32Array(cw*Math.ceil(H0/C));
  for(let cx=0;cx<cw;cx++){const ax=cx*C,lx=Math.max(0,Math.min(fw-1,ax+C/2-A.X0)),f=A.fr[Math.round(lx)],wx=T.x+lx/16,foot=T.y+f/16+.6,seen=faceSeen(wx,Math.floor(foot));
    for(let cy=0;cy*C<H0;cy++){const my=cy*C+C/2,iq=Math.min(W0-1,ax+2)+Math.min(H0-1,my)*W0;let v;
      if(A.IZ&&A.IZ[iq]>=0)v=wallLight(wx,T.y+A.IY[iq]/16+.5-A.IZ[iq]/16,1)[0];/* inside: lit where it shows (the lights are lifted with you, lights.js) */
      else if(my<=A.ty+f+2){/* the top floor and its railing: open to the sky; stood up there the light is lifted with you (lights.js), so it's measured where it's drawn */const wy=T.y+Math.max(0,Math.min(f,my-A.ty))/16+.5;v=up?wallLight(wx,wy-lf,1)[0]:wallLight(wx,wy,lf)[0]}
      else v=seen?wallLight(wx,foot,Math.max(0,(A.ty+f+A.lift-my)/16))[0]:0;L[cx+cy*cw]=v}}
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0,v=M[q],p=q*4;if(v<0){D[p+3]=0;continue}const k=(x>>2)+(y>>2)*cw/* (C 4) */,s=Math.max(0,Math.min(3,Math.floor(L[k]*3.6+TWR_BAY[(x&3)+(y&3)*4]/16)));
    const c=twrCol(v,s);D[p]=c[0];D[p+1]=c[1];D[p+2]=c[2];D[p+3]=255}
  g.putImageData(id,0,0);g.globalCompositeOperation='destination-over';g.drawImage(src,0,0)/* the black outline round it */;g.globalCompositeOperation='source-over';
  ctx.imageSmoothingEnabled=false;ctx.drawImage(b,Math.round(dx),Math.round(dy),W0*u,H0*u)}
/* the statue up top: drawn on its own row once the tower is in play (so you walk round in front of it and behind it); cracked once it's been hit */
function drawTowerStatue(T){const A=gTowerArt(T),u=Math.max(1,Math.round(TS/16)),S=towerStatue(T),B=gStatueArt(S),sx=X(T.x+T.w/2)-B.W0/2*u,sy=Y(T.y+TWR.STY)-(B.H0+A.lift)*u;ctx.save();ctx.imageSmoothingEnabled=false;{const src=NESA?nesFlat(B.c):B.c,lf=A.lift/16;if(UNLIT)ctx.drawImage(src,sx,sy,B.W0*u,B.H0*u);else{const up=towerOnTop(T);gBlit(src,B.W0,B.H0,sx,sy,T.x+T.w/2,T.y+TWR.STY-(up?lf:0),up?1:lf,(up?1:lf)+B.H0/16-1,false,false,undefined,true)}}
  if(T.sh)crumTell(Math.round(X(T.x+T.w/2)/u)*u,sy+Math.round(B.H0*.45)*u,u,6+T.sh*3,(T.sd||7)*31,0,Math.round(B.H0*.5));ctx.restore()}
/* the tower's height where the statue's top is, for a creature perched on it (art px above the floor) */
function towerStatueTop(T){const B=gStatueArt(towerStatue(T));return B.H0-6+gTowerArt(T).lift}

// ---- the tower in play: where it stands, its footprint, the gaps in its railing, standing on its top
const TWR_R=6.5/* its middle to where its walls stand, about, tiles */,TWR_S=19/* solid code of its footprint (it draws itself, not drawSolid) */,TWR_STAT=3/* bombs that bring the statue down */,TWR_IN=.8/* how close to the railing you can stand */;
/* the tower on the bog's flat: 12 by 9 tiles, centred on it */
function towerOf(A){return{x:Math.round(A.x-6),y:Math.round(A.y-4.5),w:12,d:9,fl:3,sd:7,roof:1,play:1}}
function towerC(T){return[T.x+T.w/2,T.y+T.d/2]}
/* the four stretches of railing fallen away: which way from the middle (squashed to the octagon), and how wide (the art draws the same) */
function towerGaps(T){if(T.gaps)return T.gaps;const rn=gRng(T.sd||7),g=[];for(let q=0;q<4;q++){const a=Math.PI*(.12+rn()*.76)/* the front half only: off a gap you land in front of the tower, never behind it where its walls hide you */;g.push([Math.cos(a),Math.sin(a)*.8+.2,.13+rn()*.08])}return T.gaps=g}
function towerGapAt(T,x,y){const[cx,cy]=towerC(T),dx=(x-cx)/(T.w/2),dy=(y-cy)/(T.d/2),l=Math.hypot(dx,dy)||1;for(const[gx,gy,w]of towerGaps(T))if(Math.hypot(dx/l-gx,dy/l-gy)<w-.02)return 1;return 0}
/* inside the octagon, kept i tiles in from its edge (i<0: a ring round it) */
function towerIn(T,x,y,i){const lx=x-T.x,ly=y-T.y,C=TWR.CH;if(lx<i||lx>T.w-i)return false;const b=Math.max(0,C-lx+i*.41,lx-(T.w-C)+i*.41);return ly>=b+i&&ly<=T.d-b-i}
function towerSolid(T,on){for(let y=T.y;y<T.y+T.d;y++)for(let x=T.x;x<T.x+T.w;x++){const k=x+y*W;if(k<0||k>=N||!towerIn(T,x+.5,y+.5,-.2))continue;if(on){if(!solid[k])solid[k]=TWR_S}else if(solid[k]===TWR_S)solid[k]=0}fieldDirty=true}
/* how high you stand on it, tiles: the floor you're on (0 the ground floor, 1 the second, 2 the top), or up the ladder you're on */
function towerLvZ(T,lv){return lv===0?0:lv===1?TWR.F2/16:gTowerArt(T).lift/16}
function towerLift(T){if(P.lad&&P.lad.tw)return P.lad.z;return towerLvZ(T,T.lv??2)}
function towerTop(T){return gTowerArt(T).lift/16}
function towerOnTop(T){return P.onShell===T&&(T.lv??2)===2&&!(P.lad&&P.lad.tw)}
function towerInside(T){return P.onShell===T}
/* where the statue stands up top */
function towerHatch(T){return[T.x+TWR.HX,T.y+TWR.HY]}
function towerStat(T){return[T.x+T.w/2,T.y+TWR.STY-.5]}
/* the top floor caved in over the broken front: stepping there you drop to the second floor */
function towerHole(T,x,y){if(!TWR_CUT)return false;const lx=x-T.x,ly=y-T.y;return lx>TWR.BX0/16+.2&&lx<TWR.BX1/16-.2&&ly>TWR.RC/16-.25}
/* the way in at the foot, through the broken front: lx across it, the ground floor's walk depth */
function towerBand(T,lx){return lx>TWR.BX0/16+.45&&lx<TWR.BX1/16-.45}
function towerSolid(T,on){for(let y=T.y;y<T.y+T.d;y++)for(let x=T.x;x<T.x+T.w;x++){const k=x+y*W;if(k<0||k>=N||!towerIn(T,x+.5,y+.5,-.2))continue;
  if(on&&!(TWR_CUT&&towerBand(T,x+.5-T.x)&&y+.5-T.y>TWR.WALK[0][0]-.1)){if(!solid[k])solid[k]=TWR_S}else if(solid[k]===TWR_S)solid[k]=0}fieldDirty=true}
function towerPlace(){for(const T of bogTowers)towerSolid(T,0);bogTowers=[];const G=gard;if(!G||!G.arena||!G.arena.tower)return;const T=towerOf(G.arena);T.sh=0;T.statue=1;T.chest=BOOTS?2:1;bogTowers.push(T);towerSolid(T,1);if(!TWR_CUT){/* its door: the door template, into the tower (door-travel) */const d=wdPlace(T.x+T.w/2-1,T.y+T.d-1,2,{to:'tower',sw:-1,pal:'bog',solid:TWR_S});d.to='tower';d.h=TWR.DOORH-2;d.row=T.y+T.d-.4/* over the tower's own face */}for(let y=T.y-1;y<=T.y+T.d;y++)for(let x=T.x-1;x<=T.x+T.w;x++){const k=x+y*W;if(k<0||k>=N||!towerIn(T,x+.5,y+.5,-.6))continue;if(G.grass)G.grass[k]=0;if(G.weed)G.weed[k]=0;if(G.thick)G.thick[k]=0}/* nothing grows under it */
  salas=salas.filter(s=>!towerIn(T,s.x,s.y,-4));dflies=dflies.filter(s=>!towerIn(T,s.x,s.y,-3))}
/* onto a floor: the ground floor keeps its walls solid; up above, you're held in by the edges (towerTick) */
function towerLv(T,lv){T.lv=lv;P.onShell=T;towerSolid(T,lv===0?1:0)}
/* dropping down a floor: through the caved-in top, or off the second floor's broken edge */
function towerDrop(T,lv){towerLv(T,lv);hurtPlayer(1,0);sfx('thud');shake=Math.max(shake,.3);burst(P.x,P.y+.2,8,'#3c4170',2);if(lv===0)P.y=Math.max(P.y,T.y+TWR.WALK[0][0]+.05)}
function towerTick(dt){const T=bogTowers[0];if(!T)return;const[cx,cy]=towerC(T);if(P.lad&&P.lad.tw)return;
  if(P.onShell===T){if(P.fly||P.hp<=0){towerOff(T);return}const lv=T.lv??2,lx=P.x-T.x,ly=P.y-T.y;
    if(lv===0){if(!towerIn(T,P.x,P.y,0))towerOff(T);return}/* out through the broken front */
    if(lv===1){/* the second floor: walls either side and the fallen stone behind; off its broken edge you drop */const b0=TWR.BX0/16+.45,b1=TWR.BX1/16-.45;P.x=Math.max(T.x+b0,Math.min(T.x+b1,P.x));if(ly<TWR.WALK[1][0])P.y=T.y+TWR.WALK[1][0];
      if(ly>TWR.WALK[1][1])towerDrop(T,0);return}
    if(towerHole(T,P.x,P.y)){towerDrop(T,1);return}
    if(!towerIn(T,P.x,P.y,TWR_IN)){/* at the railing: held by it, or over the edge where it's fallen away */
      if(towerGapAt(T,P.x,P.y)){if(!towerIn(T,P.x,P.y,.15)){towerFall(T,Math.atan2(P.y-cy,P.x-cx),1);return}/* over the edge */}
      else{let a=0,b=1;const x0=P.x,y0=P.y;for(let q=0;q<10;q++){const m=(a+b)/2;if(towerIn(T,cx+(x0-cx)*m,cy+(y0-cy)*m,TWR_IN))a=m;else b=m}P.x=cx+(x0-cx)*a;P.y=cy+(y0-cy)*a}}
    return}
  /* walking in at the foot, through the broken front */
  if(TWR_CUT&&!P.fly&&!P.drop&&P.hp>0&&towerIn(T,P.x,P.y,0))towerLv(T,0)}
function towerOff(T){if(P.onShell===T)P.onShell=null;T.lv=undefined;towerSolid(T,1)}
/* the ladders: 1 from the ground floor up to the second, 2 from the second up to the top. Action at the foot climbs, at the top climbs down */
const TWR_CL=1.15;/* s up a ladder */
function towerLad(T,n){const x=T.x+(n===1?TWR.L1X:TWR.L2X),fy=T.y+(n===1?TWR.FC:TWR.RC)/16+.85,ty=T.y+(n===1?TWR.FC:TWR.RC)/16-.75;return{x,fy,ty,z0:towerLvZ(T,n-1),z1:towerLvZ(T,n)}}
function towerAct(){const T=bogTowers[0];if(!T||P.onShell!==T||P.lad||P.plank)return null;if(!TWR_CUT){/* up top: down through the hatch, back inside */const[hx,hy]=towerHatch(T);if(Math.abs(P.x-hx)<1.5&&Math.abs(P.y-hy)<1.2)return{k:"down",go:towerInFromTop,x:hx+1.1,y:hy-.6-towerLift(T)};return null}const lv=T.lv??2,lf=towerLift(T),near=(x,y,r)=>Math.abs(P.x-x)<.8&&Math.abs(P.y-y)<(r||.8);
  for(const n of[1,2]){const L=towerLad(T,n);if(lv===n-1&&near(L.x,L.fy))return{k:'climb',go:()=>towerClimb(T,n,1),x:L.x,y:L.fy-1.3-lf};if(lv===n&&near(L.x,L.ty,1))return{k:'down',go:()=>towerClimb(T,n,-1),x:L.x,y:L.ty-.4-lf}}
  if(lv===1&&T.chest!==2&&Math.hypot(P.x-(T.x+TWR.CHX),P.y-(T.y+TWR.CHY+.6))<1.4)return{k:'chest',go:()=>towerChest(T),x:T.x+TWR.CHX,y:T.y+TWR.CHY-.6-lf};
  return null}
function towerClimb(T,n,dir){const L=towerLad(T,n);towerLv(T,n-1);towerSolid(T,0);P.lad={tw:1,T,n,dir,t:0,z:dir>0?L.z0:L.z1,L:{hy:0}};P.x=L.x;P.y=dir>0?L.fy:L.ty;P.vx=P.vy=0;burnHeld=false;sfx('step')}
/* each frame on a ladder (ladPin hands over): up or down it hand over hand, then off at the other floor */
function towerPin(dt){const S=P.lad,T=S.T,L=towerLad(T,S.n);S.t+=dt;P.d8=6;P.inv=Math.max(P.inv,.2);P.vx=0;P.vy=-.75;const f=Math.min(1,S.t/TWR_CL),k=S.dir>0?f:1-f;
  P.x=L.x;P.y=L.fy-.35+(k>.85?-(k-.85)/.15*(L.fy-L.ty-.35):0);S.z=L.z0+(L.z1-L.z0)*Math.min(1,k/.85);
  if(f>=1){P.lad=null;if(S.dir>0){P.y=L.ty;towerLv(T,S.n)}else{P.y=L.fy;towerLv(T,S.n-1)}P.vy=0;sfx('step')}}
/* the chest on the second floor: the wading boots */
function towerChest(T){T.chest=2;T.art=null;BOOTS=1;P.sink=0;sfx('thud');burst(T.x+TWR.CHX,T.y+TWR.CHY,10,'#5a4030',2);showBanner('WADING BOOTS','the mud no longer takes you')}
/* off the top: thrown or stepped over where the railing's gone; down into the mud below (dmg: the fall) */
function towerFall(T,a,dmg){T.lv=undefined;a=Math.atan2(Math.max(.4,Math.sin(a)),Math.cos(a))/* out the front, where you can see where you land */;const[cx,cy]=towerC(T),z=towerLift(T);let r=3,x=cx,y=cy;for(;r<14;r+=.25){x=cx+Math.cos(a)*r;y=cy+Math.sin(a)*r;if(!towerIn(T,x,y,-(BOG_ISLE+2.5)))break}/* thrown clear out into the moat, past its island: never onto the walls or the stone at its foot */
  P.onShell=null;towerSolid(T,1);if(P.gheld&&typeof ghoulLetGoAll==='function')ghoulLetGoAll();P.fly={x0:P.x,y0:P.y,x1:x,y1:y,t:0,T:.55+r*.02,h:.6,z0:z,dmg:dmg||1};P.inv=0;sfx('whoosh');shake=Math.max(shake,.3)}
/* a bomb on the top floor: the statue cracks, and at TWR_STAT it comes down */
function towerBomb(tx,ty){const T=bogTowers[0];if(!T||!T.statue||!towerOnTop(T))return;const[cx,cy]=towerStat(T);if(!inArea(cx,cy,tx,ty))return;T.sh++;sfx('thud');shake=Math.max(shake,.3);
  if(T.sh>=TWR_STAT){T.statue=0;burst(cx,cy,30,'#3c4170',6);burst(cx,cy,14,'#20223e',4);sfx('rumble');shake=Math.max(shake,.7);for(const e of dfbs)if(e.home2!=='rail'&&dfbPerched(e))dfbTakeOff(e)}}

/* up on the tower top, his flame and his bombs go off up there: drawn after the depth pass, lifted to the roof, or the tower's own body hides them */
function towerFxLift(x,y){const T=P.onShell;return T&&T.roof&&towerIn(T,x,y,-.2)?towerLift(T):0}
function towerFxFront(){const T=P.onShell;if(!T||!T.roof)return;if(!FJ.empty&&FJ.lift)fjDraw(-1);
  const up=booms.filter(b=>b.lf),ur=rings.filter(w=>w.lf);if(!up.length&&!ur.length)return;
  for(const b of up){ctx.save();ctx.translate(0,-b.lf*TS);draw.boom(b);ctx.restore()}
  if(ur.length&&draw.rings){const g={};for(const w of ur)(g[w.lf]||(g[w.lf]=[])).push(w);for(const k in g){ctx.save();ctx.translate(0,-k*TS);draw.rings(g[k]);ctx.restore()}}}
/* the Tower button (TURTFORCE, #turtle): set down where the walk gives out, short of the old tower, the planks beside you, facing it */
function turtNear(){if(!(window.TURTFORCE||/(^|[#&])turtle\b/.test(location.hash)))return;if(bogTowers[0]&&gard.arena&&gard.arena.end){const[x,y]=gard.arena.end,[cx,cy]=towerC(bogTowers[0]);P.x=x;P.y=y;P.vx=P.vy=0;P.aim=Math.atan2(cy-y,cx-x);camX=P.x;camY=P.y}}
function towerQueue(vis){for(const T of bogTowers){const up=P.onShell===T,tr=up?T.y-.5/* stood on it: under everything up there (you, the statue, the dragonfly) */:T.y+T.d-.5,[cx,cy]=towerC(T);T.row=tr;draw.dq.push([tr,()=>drawTower(T),T.x,T.y]);
  if(T.statue&&T.play){const[sx,sy]=towerStat(T);draw.dq.push([towerOnTop(T)?depthRow(sx,sy+.5):tr+.005,()=>drawTowerStatue(T),sx,sy])}}}
