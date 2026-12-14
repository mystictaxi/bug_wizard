// ---- the old tower in the mud (the bog's boss fight): a squat octagon of the bog's stacked stone, three floors high, standing alone out
// in the soft mud where the plank walk gives out. Its top is open to the sky inside a stone railing, broken in places; a crumbling hooded
// statue stands in the middle of the top floor, and the great dragonfly perches on it. Inside, ladders go up floor to floor (src/world/ladders.js).
// T: {x,y (its footprint's north-west tile), w (tiles across), d (tiles deep), fl (floors), sd, top (draw only the top floor, as you stand on it)}
piece('bog_tower',{kind:'prop',label:'Old tower (bog: the great dragonfly\'s perch)',nostudio:'previews only so far: no map places it yet',art:gTowerArt,drawnBy:'drawTower via bogFoeQueue (src/outdoors/bog-tower.js)'});
let bogTowers=[];
const TWR={FLH:48/* a floor's height on the face, art px: half again his height */,RAIL:14/* the railing's height */,RW:6/* its thickness */,CH:2.2/* the chamfered corners, tiles */};
function gTowerArt(T){if(T.art)return T.art;const rn=gRng(T.sd||7),sd=(T.sd||7)&63,fw=T.w*16,dp=T.d*16,c0=Math.round(TWR.CH*16),fh=T.top?0:TWR.FLH*((T.fl||3)-1)+10,P=TWR.RAIL,RW=TWR.RW,
    W0=fw+4,H0=P+dp+fh+8,yT=P+3,X0=2,cv=document.createElement('canvas');cv.width=W0;cv.height=H0;const g=cv.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,M=new Int16Array(W0*H0).fill(-1);
  const put=(x,y,k)=>{if(x>=0&&y>=0&&x<W0&&y<H0)M[x+y*W0]=k};
  const back=x=>Math.max(0,c0-x,x-(fw-1-c0)),front=x=>dp-1-back(x);/* the octagon: how far in from the north and south its edge sits at column x */
  const inside=(x,y)=>x>=0&&x<fw&&y>=back(x)&&y<=front(x);
  const ring=(x,y)=>{if(!inside(x,y))return 0;for(const[a,b]of[[RW,0],[-RW,0],[0,RW],[0,-RW],[RW-1,RW-1],[1-RW,RW-1],[RW-1,1-RW],[1-RW,1-RW]])if(!inside(x+a,y+b))return 1;return 0};
  /* stretches of railing fallen away (more toward the front), and posts standing up out of it every so often */
  const gaps=[];for(let q=0;q<4;q++){const a=rn()*6.283;gaps.push([Math.cos(a),Math.sin(a)*.8+.2,.13+rn()*.08])}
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
  const C={0:[28,31,76],1:[48,52,110],2:[60,65,128],3:[65,71,154],10:[48,52,110],11:[52,74,48]/* moss */,20:[44,38,34]/* mud on the flags */,30:[78,84,160],50:[0,0,0]};/* the old castle's blue-grey stone (the statue's), not the bog's: it stands out from the mud */
  for(let q=0;q<W0*H0;q++){const v=M[q];if(v<0){const x=q%W0,y=(q/W0)|0;if((x>0&&M[q-1]>=0)||(x<W0-1&&M[q+1]>=0)||(y>0&&M[q-W0]>=0)||(y<H0-1&&M[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const col=C[v]||C[1],p=q*4;D[p]=col[0];D[p+1]=col[1];D[p+2]=col[2];D[p+3]=255}
  g.putImageData(id,0,0);return T.art={c:cv,W0,H0,ty:yT,fy:yT+dp-1,lift:fh}}
/* the statue on the top floor: the grounds' hooded figure, big, chipped (a bomb brings it down) */
function towerStatue(T){if(!T.st)T.st={w:2,h:2,huge:1,kind:'mourner',sd:(T.sd||7)*13};return T.st}
function drawTower(T){const A=gTowerArt(T),u=Math.max(1,Math.round(TS/16)),dx=X(T.x)-2*u,dy=Y(T.y)-(A.ty+A.lift)*u/* its foot on its own footprint's south edge, the top lifted by its height */;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(NESA?nesFlat(A.c):A.c,dx,dy,A.W0*u,A.H0*u);
  if(T.statue!==0){const S=towerStatue(T),B=gStatueArt(S),sx=X(T.x+T.w/2)-B.W0/2*u,sy=Y(T.y+T.d/2+1)-(B.H0+A.lift)*u;ctx.drawImage(NESA?nesFlat(B.c):B.c,sx,sy,B.W0*u,B.H0*u)}ctx.restore()}
/* the tower's height where the statue's top is, for a creature perched on it (art px above the floor) */
function towerStatueTop(T){const B=gStatueArt(towerStatue(T));return B.H0-6+gTowerArt(T).lift}
