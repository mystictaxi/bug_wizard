// ---- the old tower in the mud (the bog's boss fight): a squat octagon of the bog's stacked stone, three floors high, standing alone out
// in the soft mud where the plank walk gives out. Its top is open to the sky inside a stone railing, broken in places; a crumbling hooded
// statue stands in the middle of the top floor, and the great dragonfly perches on it. Inside, ladders go up floor to floor (src/world/ladders.js).
// T: {x,y (its footprint's north-west tile), w (tiles across), d (tiles deep), fl (floors), sd, top (draw only the top floor, as you stand on it)}
piece('bog_tower',{kind:'prop',label:'Old tower (bog: the great dragonfly\'s perch)',nostudio:'previews only so far: no map places it yet',art:gTowerArt,drawnBy:'drawTower via bogFoeQueue (src/outdoors/bog-tower.js)'});
let bogTowers=[];
const TWR={FLH:44/* a floor's height on the face, art px: half again his height */,RAIL:11/* the railing's height */,RW:5/* its thickness */,CH:2.2/* the chamfered corners, tiles */};
function gTowerArt(T){if(T.art)return T.art;const rn=gRng(T.sd||7),fw=T.w*16,dp=T.d*16,c0=Math.round(TWR.CH*16),fh=T.top?0:TWR.FLH*((T.fl||3)-1)+8,P=TWR.RAIL,RW=TWR.RW,
    W0=fw+4,H0=P+dp+fh+8,y0=P+2,X0=2,cv=document.createElement('canvas');cv.width=W0;cv.height=H0;const g=cv.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,M=new Int16Array(W0*H0).fill(-1);
  const put=(x,y,k)=>{if(x>=0&&y>=0&&x<W0&&y<H0)M[x+y*W0]=k};
  const back=x=>Math.max(0,c0-x,x-(fw-1-c0)),front=x=>dp-1-back(x);/* the octagon: how far in from the north and south its edge sits at column x */
  const inside=(x,y)=>y>=back(x)&&y<=front(x)&&x>=0&&x<fw;
  const ring=(x,y)=>inside(x,y)&&!(inside(x-RW,y)&&inside(x+RW,y)&&inside(x,y-RW)&&inside(x,y+RW)&&inside(x-RW+1,y-RW+1)&&inside(x+RW-1,y-RW+1)&&inside(x-RW+1,y+RW-1)&&inside(x+RW-1,y+RW-1));
  /* gaps in the railing: whole stretches fallen away, more along the front */
  const gaps=[];for(let q=0;q<5;q++){const a=rn()*6.283;gaps.push([Math.cos(a),Math.sin(a),.12+rn()*.1])}
  const fallen=(x,y)=>{const dx=(x-fw/2)/(fw/2),dy=(y-dp/2)/(dp/2),l=Math.hypot(dx,dy)||1;for(const[gx,gy,w]of gaps)if(Math.hypot(dx/l-gx,dy/l-gy)<w)return 1;return 0};
  /* stacked stone: courses 5 px, blocks 7-9 px, a mortar line between; a few blocks crusted with the bog's orange lichen */
  const stone=(x,y,base)=>{const cr=Math.floor((base-y)/5),off=(cr%2)*4,bw=7+Math.floor(gVN(cr,Math.floor((x+off)/8),(T.sd||7)&63)*3),bx=(x+off)%bw,cy=(base-y)%5;let k=cy===4||bx===0?0:cy===3?1:2;if(k>=1&&gVN(x*.2,y*.25,((T.sd||7)&63)+3)>.74)k=10+(k>1?1:0);return k};
  /* the floor up top: big worn flags, cracked, with mud blown up onto them in drifts */
  const flag=(x,y)=>{const bx=x%14,by=y%10;if(bx===0||by===0)return 0;if(gVN(x*.15,y*.15,9)>.7)return 20;return gVN(Math.floor(x/14),Math.floor(y/10),5)>.5?2:1};
  for(let x=0;x<fw;x++){const b=back(x),f=front(x);
    for(let y=b;y<=f;y++){const yy=y0+y;if(ring(x,y)&&!fallen(x,y)){continue}put(X0+x,yy,T.top&&!inside(x,y)?-1:flag(x,y))}
    if(!T.top)for(let y=0;y<fh;y++){const yy=y0+f+1+y;put(X0+x,yy,stone(X0+x,yy,y0+f+fh))}/* the face, down to the mud */}
  /* the railing: a ring of stone RW thick standing P px; its top lit, its faces stacked stone; the near side's outer face runs on into the tower's face */
  for(let x=0;x<fw;x++)for(let y=0;y<dp;y++){if(!ring(x,y)||fallen(x,y))continue;const h=P-(gVN(x*.3,y*.3,4)>.78?3:0)/* chipped */,top=y0+y-h;
    for(let z=0;z<h;z++){const yy=y0+y-z;if(M[X0+x+yy*W0]>=30)continue;put(X0+x,yy,inside(x,y+1)&&!ring(x,y+1)?40+stone(X0+x,yy,y0+y)%10:stone(X0+x,yy,y0+y))}put(X0+x,top,30)}
  /* windows: a dark slit on each floor's face, and the doorway at the foot */
  if(!T.top){for(let fl=0;fl<(T.fl||3)-1;fl++)for(const fx of[.3,.7]){const x=Math.round(fw*fx),yb=y0+front(x)+1+fh-fl*TWR.FLH-14;for(let y=yb-12;y<=yb;y++)for(let q=-1;q<=1;q++)put(X0+x+q,y,y<yb-10&&q?-2:50)}
    const dx=Math.round(fw/2),yb=y0+front(dx)+fh;for(let y=yb-26;y<=yb;y++)for(let q=-7;q<=7;q++){const r=Math.hypot(q,Math.max(0,yb-19-y));if(r<=7)put(X0+dx+q,y,50)}}
  /* colours: the bog's stone (CRG_R), lichen (CRG_LCH), the flags a step lighter than the face, black in the slits */
  const C={0:CRG_R[0],1:CRG_R[1],2:CRG_R[2],10:CRG_LCH[0],11:CRG_LCH[1],20:[60,50,40]/* mud on the flags */,30:CRG_R[3],50:[0,0,0]};
  for(let q=0;q<W0*H0;q++){let v=M[q];if(v===-2)v=-1;if(v<0){const x=q%W0,y=(q/W0)|0;if((x>0&&M[q-1]>=0)||(x<W0-1&&M[q+1]>=0)||(y>0&&M[q-W0]>=0)||(y<H0-1&&M[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const col=v>=40&&v<50?CRG_R[Math.max(0,(v-40))]/* the railing's inner face: in shade */:C[v]||CRG_R[1],p=q*4;D[p]=col[0];D[p+1]=col[1];D[p+2]=col[2];D[p+3]=255}
  g.putImageData(id,0,0);return T.art={c:cv,W0,H0,ty:y0/* the top surface's north edge in the canvas */,fy:y0+dp-1}}
/* the statue on the top floor: the grounds' hooded figure, big, chipped (a bomb brings it down) */
function towerStatue(T){if(!T.st)T.st={w:2,h:2,huge:1,kind:'mourner',sd:(T.sd||7)*13};return T.st}
function drawTower(T){const A=gTowerArt(T),u=Math.max(1,Math.round(TS/16)),dx=X(T.x)-2*u,dy=Y(T.y)-A.ty*u;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(NESA?nesFlat(A.c):A.c,dx,dy,A.W0*u,A.H0*u);
  if(T.statue!==0){const S=towerStatue(T),B=gStatueArt(S),sx=X(T.x+T.w/2)-B.W0/2*u,sy=Y(T.y+T.d/2+1)-B.H0*u;ctx.drawImage(NESA?nesFlat(B.c):B.c,sx,sy,B.W0*u,B.H0*u)}ctx.restore()}
/* the tower's height where the statue's top is, for a creature perched on it (art px above the floor) */
function towerStatueTop(T){const B=gStatueArt(towerStatue(T));return B.H0-6}
