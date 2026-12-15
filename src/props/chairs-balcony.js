// ---------- authored layouts: Level 1 ground floor (index.html#l1) ----------
// Rooms are floor rectangles (x,y,w,h in tiles); everything else is wall, or void outside the castle.
// Doors sit in a wall row (horizontal) or column (vertical, always 4 tall). States: open, barricade (furniture + beams),
// barred (braced from beyond; opens a crack), sealed (stone and iron), front (shut behind you),
// spores (the doorway is open but the stairwell behind it can't be climbed), arch (parapet over a drop).
let chairMv=new Map();
function chairOpen(k,from){const x=k%W,y=(k/W)|0;if(x<1||y<1||x>=W-1||y>=H-1||solid[k]||(lvl&&lvl[k]!==lvl[from])||(stair&&stair[k])||(coverOf&&coverOf[k]>=0))return false;
  for(const d of doors)for(let q=0;q<d.w;q++){const dx=d.horiz?d.x+q:d.x,dy=d.horiz?d.y:d.y+q;if(Math.abs(dx-x)<=1&&Math.abs(dy-y)<=1)return false}
  for(const n of nests)if(Math.hypot(n.fx-x-.5,n.fy-y-.5)<1.6)return false;if(typeof bfHoleIn==='function'&&bfHoleIn(x+.5,y+.5,.6))return false;return true}
/* running into a chair: a standing chair tips over into the space ahead (stays put if that space is blocked); a chair already on its side just gets nudged along */
function bumpChair(k,dx,dy,hard,o){const j=k+dx+dy*W,up=!(fdir[k]&4),dirOf=dx>0?1:dx<0?3:Math.random()<.5?1:3;if(!chairOpen(j,k)||shoveOcc(j,o||P))return;
  fshInit();FSH.seed[j]=FSH.seed[k]||k+1;FSH.seed[k]=0;for(const q of drops)if(q.hid&&q.hid.includes(k)){q.hid=q.hid.map(v=>v===k?j:v);q.x+=dx;q.y+=dy}solid[j]=solid[k];furn[j]=FT.CHAIR;fdir[j]=fdir[k];fheat[j]=fheat[k];solid[k]=0;furn[k]=0;fdir[k]=0;fheat[k]=0;chairMv.delete(k);chairMv.set(j,{dx,dy,t:.14,d:.14});
  if(up){fdir[j]=4|dirOf;sfx('thud');shake=Math.max(shake,.08);burst(j%W+.5,((j/W)|0)+.7,5,'#5a4a5a',2)}fieldDirty=true}
/* furniture a row or two south of the player stands in front of him (a chair's back, a table edge): draw him into a scratch canvas, cut out those pieces' shapes, then lay him down, so the lit furniture already on screen shows over his legs */
/* THE BALCONY (level 1) is outside: open to the night over the courtyard. Its floor is weathered (moss along the parapet, dead leaves, a rain puddle), leaves blow across it,
   the moon lights it, and past the parapet the courtyard lies far below: garden paths, treetops catching the moon, mist drifting over them (it slides slower than the castle, so it reads deep) */
function balcR(){if(!L1M||!L1R)return null;const r=L1R.find(r=>r&&r.id==='balcony');return r?r.rects[0]:null}
function drawBalcFloor(i0,i1,j0,j1,live){const B=balcR();if(!B)return;const[bx,by,bw,bh]=B;if(bx>i1+1||bx+bw<i0-1||by>j1+1||by+bh<j0-1)return;const u=Math.max(1,Math.round(TS/16)),hs=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},
    P1=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
  if(!live)for(let j=by;j<by+bh;j++)for(let i=bx;i<bx+bw;i++){const k=i+j*W;if(solid[k])continue;const x=X(i),y=Y(j),eN=solid[k-W]===1,eS=solid[k+W]===1,eE=solid[k+1]===1,eW2=solid[k-1]===1;
    /* moss and grime creeping out from the parapet's foot */const mo=(a,b,w,h)=>{for(let q=0;q<6;q++){const r=hs(i*3+q,j*5+a);if(r<.55)P1(x+(a+hs(i+q,j)*w)*u,y+(b+hs(j+q,i)*h)*u,u*(1+(r*3|0)),u,`rgba(${36+r*20|0},${58+r*24|0},${44},${(.3+r*.3).toFixed(2)})`)}};
    if(eN)mo(0,0,16,3);if(eS)mo(0,12,16,3);if(eE)mo(12,0,3,16);if(eW2)mo(0,0,3,16);
    if(hs(i,j)<.35)P1(x+hs(j,i)*12*u,y+hs(i+7,j)*14*u,u*hs(i+3,j+9)*5+u,u,'rgba(0,0,6,.35)');/* cracks */
    for(let q=0;q<3;q++){const r=hs(i*7+q,j*11);if(r>.6)continue;const lx=x+hs(q,i+j)*14*u,ly=y+hs(i+q,j+2)*14*u;P1(lx,ly,u*2,u,r<.2?'#3a2c22':r<.4?'#2e2a26':'#463424');P1(lx+u,ly+u,u,u,'#241c16')}/* dead leaves */
  }
  if(!live)return;/* (the rest moves: drawn live over the cached floor) */
  /* one rain puddle, catching the moon */{const px=bx+Math.floor(bw*.62),py=by+Math.floor(bh*.55);if(!solid[px+py*W]){const x=X(px),y=Y(py);P1(x+2*u,y+5*u,12*u,5*u,'rgba(6,10,26,.55)');P1(x+4*u,y+4*u,8*u,7*u,'rgba(6,10,26,.55)');P1(x+5*u,y+6*u,5*u,1*u,`rgba(120,150,220,${(.18+.05*Math.sin(t*1.3)).toFixed(3)})`)}}
  /* leaves blowing across in gusts, low over the floor, off over the parapet */
  const g=Math.max(0,Math.sin(t*.45))**2;for(let q=0;q<9;q++){const sp=2.5+hs(q,1)*2.5,ph=(t*sp*(.4+g)+hs(q,2)*40)%(bw+10),lx=bx-4+ph,ly=by+.6+hs(q,3)*(bh-1.2)+Math.sin(t*2+q)*.35,z=(.15+.25*Math.abs(Math.sin(t*3+q*1.7)))*TS;if(lx<i0-1||lx>i1+1)continue;
    const x=X(lx),y=Y(ly);P1(x,y+u,u*2,u*.6,'rgba(0,0,6,.3)');const fl=Math.sin(t*9+q*2)>0;P1(x,y-z,u*(fl?2:1),u,q%3?'#4a3828':'#3a3024')}}
function drawBalcView(){const B=balcR();if(!B)return;const[bx,by,bw,bh]=B,R0=7;
  const vi0=Math.floor(camX-VW/2/TS)-1,vi1=Math.ceil(camX+VW/2/TS)+1,vj0=Math.floor(camY-VH/2/TS)-1,vj1=Math.ceil(camY+VH/2/TS)+1;if(bx-R0>vi1||bx+bw+R0<vi0||by-R0>vj1||by+bh+R0<vj0)return;
  /* the open night: void reached from outside the balcony's parapet without crossing the castle, within R0 tiles (found once a level) */
  if(!drawBalcView.m||drawBalcView.seed!==mapSeed+':'+N){const m=new Uint8Array(N),st=[];for(let j=by-1;j<=by+bh;j++)for(let i=bx-1;i<=bx+bw;i++){const k=i+j*W;if(solid[k]!==1||wallH[k]>1)continue;for(const d of[1,-1,W,-W]){const q=k+d;if(solid[q]===12&&!m[q]){m[q]=1;st.push(q)}}}
    while(st.length){const k=st.pop(),x=k%W,y=(k/W)|0;for(const d of[1,-1,W,-W]){const q=k+d,qx=q%W,qy=(q/W)|0;if(q<0||q>=N||m[q]||solid[q]!==12)continue;if(qx<bx-R0||qx>=bx+bw+R0||qy<by-R0||qy>=by+bh+R0)continue;m[q]=1;st.push(q)}}drawBalcView.m=m;drawBalcView.seed=mapSeed+':'+N}
  const m=drawBalcView.m,u=Math.max(1,Math.round(TS/16)),hs=q=>{const v=Math.sin(q*127.1)*43758.5453;return v-Math.floor(v)},cx=bx+bw/2,cy=by+bh/2;
  ctx.save();ctx.beginPath();let n=0;for(let j=Math.max(by-R0,vj0);j<Math.min(by+bh+R0,vj1);j++)for(let i=Math.max(bx-R0,vi0);i<Math.min(bx+bw+R0,vi1);i++){const k=i+j*W;if(!m[k])continue;
      const kb=k+W,ov=balRail&&(balRail[kb])?1:balRail&&balRail[kb+W]?.4:solid[kb]===1?Math.min(1,wallH[kb]||0):0;/* and the balcony railing standing up into it *//* leave the parapet's top, which rises into this tile from the wall below */let hv=TS*(1-ov)+(ov?0:1);/* and any taller wall further south whose face rises over this tile (a high room wall stands in front of the open night) */for(let jj=j+1;jj<j+14&&jj<H;jj++){const kk=i+jj*W,v=solid[kk];if(v===1||v===6)hv=Math.min(hv,Y(jj)-(wallH[kk]||1.5)*TS-Y(j))}if(hv<=0)continue;ctx.rect(X(i),Y(j),TS+1,hv);n++}
  if(!n){ctx.restore();return}ctx.clip();const Q=v=>Math.round(v/u)*u,P1=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Q(x),Q(y),Math.max(u,Q(w)),Math.max(u,Q(h)))};
  const x0=X(bx-R0),y0=Y(by-R0),ww=(bw+R0*2)*TS,hh=(bh+R0*2)*TS;ctx.fillStyle='#070c20';ctx.fillRect(x0,y0,ww,hh);
  /* far below (it slides slower than the castle): treetops in the courtyard, dark round canopies with a cold highlight where the moon catches them; mist drifting over them */
  const par=.35,ox=X(cx)+(camX-cx)*TS*par,oy=Y(cy)+(camY-cy)*TS*par,disc=(xc,yc,r,c)=>{for(let q=-r;q<r;q+=u){const hw=Math.sqrt(Math.max(0,r*r-(q+u/2)**2));if(hw>0)P1(xc-hw,yc+q,hw*2,u,c)}};
  for(let q=0;q<60;q++){const a=(hs(q+300)-.5)*(bw+R0*2),b=(hs(q+330)-.5)*(bh+R0*2);P1(ox+a*TS,oy+b*TS,TS*(.3+hs(q+360)*.8),u,hs(q+390)<.5?'#0b1430':'#060a1a')}/* grass and gravel, barely seen */
  for(let q=0;q<18;q++){const a=(hs(q)-.5)*(bw+R0*2),b=(hs(q+30)-.5)*(bh+R0*2);const r=TS*(.35+hs(q+60)*.35),xc=ox+a*TS,yc=oy+b*TS,lobes=[[0,0,1],[.55,.2,.75],[-.5,.25,.7],[.1,-.45,.65],[.35,.5,.6]].slice(0,3+(q%3));
    for(const[dx,dy,f]of lobes)disc(xc+dx*r+r*.15,yc+dy*r+r*.2,r*f,'rgba(0,0,6,.4)');for(const[dx,dy,f]of lobes)disc(xc+dx*r,yc+dy*r,r*f,'#0c1a26');for(const[dx,dy,f]of lobes)disc(xc+dx*r-r*f*.2,yc+dy*r-r*f*.22,r*f*.62,'#152c44');
    for(const[dx,dy,f]of lobes)if(dy<.3)disc(xc+dx*r-r*f*.34,yc+dy*r-r*f*.38,r*f*.24,'rgba(120,160,220,.26)')}/* lumpy crowns, a cold highlight on their moonward lobes */
  for(let q=0;q<6;q++){const a=((t*.15*(1+q*.25)+hs(q+90)*40)%(bw+R0*2+12))-(bw/2+R0+6),b=(hs(q+95)-.5)*(bh+R0*2);P1(ox+a*TS-3*TS,oy+b*TS,6*TS,TS*(.5+hs(q+99)*.8),`rgba(90,110,165,${(.05+hs(q+97)*.05).toFixed(3)})`)}
  /* the castle's own outer wall dropping away under the south parapet into the dark: ashlar courses, fading down */
  {const yt=Y(by+bh+1),xa=X(bx-1),xb=X(bx+bw+1),D=3.2*TS;for(let yy=0;yy<D;yy+=u){const f=yy/D;ctx.fillStyle=`rgba(${27-f*20|0},${32-f*24|0},${80-f*58|0},1)`;ctx.fillRect(xa,Q(yt+yy),xb-xa,u)}
    for(let c=0;c<4;c++){const yy=yt+c*TS*.8;ctx.fillStyle=`rgba(4,5,16,${(.7).toFixed(2)})`;ctx.fillRect(xa,Q(yy),xb-xa,u);for(let xx=xa+((c%2)?TS:0);xx<xb;xx+=TS*2)ctx.fillRect(Q(xx),Q(yy),u,Q(TS*.8))}
    ctx.fillStyle='rgba(150,165,230,.18)';ctx.fillRect(xa,Q(yt),xb-xa,u);/* the arris under the parapet catches the moon */
    for(let q=0;q<10;q++){const xx=xa+hs(q+140)*(xb-xa),L=TS*(.4+hs(q+150)*1.4);ctx.fillStyle='rgba(30,50,36,.5)';ctx.fillRect(Q(xx),Q(yt),u,Q(L))}/* creeper hanging down it */}
  /* sunk in the dark: a cold veil, darkest away from the balcony, so it fades into the night */
  const g=ctx.createRadialGradient(X(cx),Y(cy),TS*Math.max(bw,bh)*.4,X(cx),Y(cy),TS*(Math.max(bw,bh)/2+R0));g.addColorStop(0,'rgba(2,3,10,0)');g.addColorStop(.6,'rgba(3,4,12,.25)');g.addColorStop(1,'rgba(4,5,13,1)');ctx.fillStyle=g;ctx.fillRect(x0,y0,ww,hh);
  ctx.restore()}
function withFrontFurn(fn){const pj=Math.floor(P.y),pi=Math.floor(P.x),ks=[];if(furn&&!(P.grabbed||P.fly))for(let j=pj+1;j<=pj+2&&j<H;j++)for(let i=pi-1;i<=pi+1;i++){if(i<0||i>=W)continue;const k=i+j*W;if(furn[k]&&solid[k]===2&&!(coverOf&&coverOf[k]>=0))ks.push(k)}
  /* the high altar is tall (its block and the cross stand up off the stage): it hides him when he walks behind it */const tall=[];if(coverOf&&!(P.grabbed||P.fly))for(const cv of covers)if(cv.f===FT.HALTAR&&!cv.gone&&P.x>cv.x-.6&&P.x<cv.x+cv.w+.6&&pj<cv.y&&pj>=cv.y-5)tall.push(cv)
  if(!ks.length&&!tall.length){fn();return}const c0=ctx.canvas,w=c0.width,h=c0.height;let A=withFrontFurn.A,B=withFrontFurn.B;if(!A){A=withFrontFurn.A=document.createElement('canvas');B=withFrontFurn.B=document.createElement('canvas')}if(A.width!==w||A.height!==h){A.width=B.width=w;A.height=B.height=h}
  const m=ctx.getTransform(),a=A.getContext('2d'),b=B.getContext('2d'),sv=ctx;for(const g of[a,b]){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.setTransform(m);g.imageSmoothingEnabled=false}
  ctx=a;try{fn()}finally{ctx=b}try{for(const k of ks)drawFurn(X(k%W),Y((k/W)|0),k%W,(k/W)|0,k);for(const cv of tall)drawCover(cv)}finally{ctx=sv}
  a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='destination-out';a.drawImage(B,0,0);a.globalCompositeOperation='source-over';ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(A,0,0);ctx.restore()}
function chairTick(dt){for(const[k,m]of chairMv){m.t-=dt;if(m.t<=0)chairMv.delete(k)}
  const ix=P.inx||0,iy=P.iny||0;if(Math.hypot(ix,iy)<.3||P.webbed>0||P.snare||P.glue||P.grabbed||P.fly){P.chairT=0;return}const ax=Math.abs(ix)>=Math.abs(iy),dx=ax?Math.sign(ix):0,dy=ax?0:Math.sign(iy);
  {const l=Math.hypot(ix,iy),nx=ix/l,ny=iy/l;if(leanOn(P.x+nx*.4,P.y+ny*.4,nx,ny,P,2,dt,P.x,P.y)){P.chairT=0;return}}const tx=Math.floor(P.x+dx*.45),ty=Math.floor(P.y+dy*.45),k=tx+ty*W;
  if(tx===Math.floor(P.x)&&ty===Math.floor(P.y)||furn[k]!==FT.CHAIR||solid[k]!==2||fburn[k]>0||chairMv.has(k)){P.chairT=0;return}
  if(P.chairK!==k){P.chairK=k;P.chairT=0}P.chairT+=dt;if(P.chairT>.1){P.chairT=-.15;bumpChair(k,dx,dy,Math.hypot(P.vx,P.vy)>3.5)}}
