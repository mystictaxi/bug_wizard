// ---- portraits: 32x32, a handful of colours from TALK_PAL; one draw function per face (placeholder art, swap freely)
const FACES={
  joryn:R=>{R(0,0,32,32,'n');for(const[x,y]of[[26,12],[27,11],[27,10],[26,9],[25,8],[26,7],[27,6]])R(x,y,1,1,'b');R(26,11,1,1,'B');R(26,8,1,1,'B');
    R(10,3,12,2,'t');R(9,5,14,17,'t');R(8,8,2,14,'t');R(22,8,2,13,'t');R(9,5,1,10,'T');R(10,4,2,1,'T');for(const x of[8,11,21,23])R(x,22,1,1,'n');// the cloak's hood, down round his shoulders
    R(13,6,6,1,'S');R(12,7,8,1,'S');R(11,8,10,9,'S');R(12,17,8,2,'S');R(13,19,6,1,'S');R(14,20,4,1,'S');R(12,8,7,1,'s');R(11,9,3,1,'s');R(17,9,3,1,'s');R(11,13,2,2,'s');R(19,13,1,2,'s');
    R(12,10,3,3,'k');R(17,10,3,3,'k');R(13,11,1,1,'T');R(18,11,1,1,'T');R(15,13,2,2,'k');R(11,15,1,2,'p');R(20,15,1,2,'p');R(12,15,1,1,'p');R(13,17,6,1,'k');for(const x of[13,15,17])R(x,17,1,1,'S');R(14,18,4,1,'p');
    for(const[x,y,h]of[[12,6,3],[14,5,2],[17,5,3],[19,6,2]])R(x,y,1,h,'P');R(18,17,3,1,'p');R(21,17,1,1,'p');R(22,15,3,3,'p');R(22,15,3,1,'S');R(23,14,1,1,'o');R(22,14,1,1,'o');
    R(14,21,4,2,'S');R(3,23,26,9,'t');R(2,26,2,6,'t');R(28,25,2,7,'t');R(5,23,5,1,'T');R(22,23,5,1,'T');R(7,24,1,8,'b');R(24,24,1,8,'b');for(const[x,y]of[[4,24],[9,27],[26,28],[3,30],[20,30],[29,26]])R(x,y,1,2,'n');
    R(12,22,1,3,'k');R(19,22,1,3,'k');R(12,25,8,5,'b');R(13,25,6,1,'B');R(14,27,4,2,'k');R(11,26,1,2,'B');R(20,26,1,2,'B')},// the respirator hangs at his chest
  local:R=>{R(0,0,32,32,'n');R(10,4,12,4,'p');R(9,6,14,6,'p');R(11,7,10,12,'s');R(12,19,8,2,'s');R(10,10,1,6,'S');R(21,10,1,6,'S');R(11,6,10,3,'t');R(12,6,3,2,'T');R(17,6,3,2,'T');R(15,6,2,1,'k');
    R(12,11,3,1,'S');R(17,11,3,1,'S');R(13,12,1,1,'k');R(18,12,1,1,'k');R(15,13,2,3,'S');R(13,17,6,1,'S');R(12,18,8,3,'S');R(14,17,4,1,'p');R(9,21,14,3,'t');R(10,21,12,1,'T');
    R(3,24,26,8,'P');R(4,24,24,1,'p');R(14,24,1,8,'p');R(2,22,8,5,'B');R(3,22,6,1,'w');R(2,27,8,1,'b');R(5,24,1,1,'b');R(20,27,4,3,'p');R(21,28,2,1,'g')}};
const FACEC={};function faceCan(k){if(FACEC[k])return FACEC[k];const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');(FACES[k]||FACES.local)((x,y,w,h,p)=>{g.fillStyle=TALK_PAL[p];g.fillRect(x,y,w,h)});return FACEC[k]=c}

// ---- the full-screen portrait: waist up, 80x60 art px. Each art pixel gets a material and a normal, then is lit every frame by the scene's
// lights (the candles in front and to the left, the hearth behind to the right for the rim, a cold fill), dithered onto the material's ramp.
const PA=1.5,PW=120,PH=90,PMAT=new Uint8Array(PW*PH),PNX=new Float32Array(PW*PH),PNY=new Float32Array(PW*PH),PNZ=new Float32Array(PW*PH);
// one small fixed palette for every portrait (NES night: black, navy, dull purples, teal, warm browns, one skin, steel, blood); three tones a material, darkest first
const PPAL={K:'#000000',n:'#0b0e26',v:'#2a1e3e',V:'#5a4a72',l:'#8a7aa8',t:'#16343c',T:'#3a6e70',e:'#5a9a90',u:'#2e160c',U:'#5e3a22',o:'#8a5a34',
  s:'#3e2624',S:'#7e5848',z:'#b08a70',g:'#3a4258',G:'#8a92a8',w:'#d8dce8',r:'#4a1424',R:'#a02848',p:'#d0507a',f:'#f0c070',y:'#fff0e0'};
const PRAMP=[null,'nvV','sSz','Knv','uUo','ngG','tTe','KnU','gGw','KuU','rrR','KKK','gGG','uUo'].map(r=>r&&[...r].map(c=>PPAL[c]));
// 1 wall, 2 skin, 3 hair, 4 coat, 5 shirt, 6 scarf/goggles, 7 leather, 8 steel, 9 wood, 10 blood, 11 dark (eyes, mouth), 12 whites/teeth, 13 clay/wax
const PEMIT={14:PPAL.f,15:PPAL.p,16:PPAL.y};// lit from within: 14 flame, 15 the pink glint, 16 its hot core
const pHexRGB=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const PRGB=PRAMP.map(r=>r&&r.map(pHexRGB)),PERGB={};for(const k in PEMIT)PERGB[k]=pHexRGB(PEMIT[k]);
const PBAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
let PT={s:1,ox:0,oy:0};const ptx=x=>(40+(x-40)*PT.s+PT.ox)*PA,pty=y=>(60+(y-60)*PT.s+PT.oy)*PA;
function pSet(i,m,nx,ny,nz){PMAT[i]=m;PNX[i]=nx;PNY[i]=ny;PNZ[i]=nz}
// an ellipsoid (head, body, hand): normals over its dome; f<1 flattens it
function pEll(cx,cy,rx,ry,m,f){f=f||1;cx=ptx(cx);cy=pty(cy);rx*=PT.s*PA;ry*=PT.s*PA;const x0=Math.max(0,Math.floor(cx-rx)),x1=Math.min(PW-1,Math.ceil(cx+rx)),y0=Math.max(0,Math.floor(cy-ry)),y1=Math.min(PH-1,Math.ceil(cy+ry));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q>1)continue;const nx=u*f,ny=v*f,nz=Math.sqrt(1-q),l=Math.hypot(nx,ny,nz);pSet(x+y*PW,m,nx/l,ny/l,nz/l)}}
// a limb: a capsule from a to b (radius r to r2), normals round its axis
function pLimb(ax,ay,bx,by,r,r2,m){r2=(r2??r)*PT.s*PA;r*=PT.s*PA;ax=ptx(ax);ay=pty(ay);bx=ptx(bx);by=pty(by);const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1,R=Math.max(r,r2);
  const x0=Math.max(0,Math.floor(Math.min(ax,bx)-R)),x1=Math.min(PW-1,Math.ceil(Math.max(ax,bx)+R)),y0=Math.max(0,Math.floor(Math.min(ay,by)-R)),y1=Math.min(PH-1,Math.ceil(Math.max(ay,by)+R));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=x+.5,py=y+.5;let k=((px-ax)*dx+(py-ay)*dy)/L2;k=k<0?0:k>1?1:k;const ox=px-(ax+dx*k),oy=py-(ay+dy*k),d=Math.hypot(ox,oy),rr=r+(r2-r)*k;if(d>rr)continue;
    const u=d/rr;pSet(x+y*PW,m,d?ox/d*u:0,d?oy/d*u:0,Math.sqrt(Math.max(0,1-u*u)))}}
// a flat mark over what's there (keeps its normal): features, blood, seams
function pDot(x,y,m,w,h){w=w||1;h=h||1;const X0=Math.round(ptx(x)),Y0=Math.round(pty(y)),W2=Math.max(1,Math.round(w*PT.s*PA)),H2=Math.max(1,Math.round(h*PT.s*PA));
  for(let b=0;b<H2;b++)for(let a=0;a<W2;a++){const X=X0+a,Y=Y0+b;if(X<0||Y<0||X>=PW||Y>=PH)continue;const i=X+Y*PW;if(PMAT[i]<=1){PNX[i]=0;PNY[i]=0;PNZ[i]=1}PMAT[i]=m}}
function pNrm(x,y,nx,ny,nz){const X=Math.round(ptx(x)),Y=Math.round(pty(y));if(X<0||Y<0||X>=PW||Y>=PH)return;const i=X+Y*PW;PNX[i]=nx;PNY[i]=ny;PNZ[i]=nz}
// a blade from (x0,y0) along (dx,dy): steel, glinting pink at the point when g
function pBlade(x0,y0,dx,dy,len,w,g){let X=0,Y=0;for(let i=0;i<=len;i+=.33){const x=x0+dx*i,y=y0+dy*i;for(let q=0;q<w;q+=.66){X=Math.round(ptx(x-dy*q*.7));Y=Math.round(pty(y+dx*q*.7));if(X<0||Y<0||X>=PW||Y>=PH)continue;pSet(X+Y*PW,8,-dy*.35,dx*.35-.35,.87)}}
  pLimb(x0,y0,x0-dx*3,y0-dy*3,1.1,1,9);if(g){X=Math.round(ptx(x0+dx*len));Y=Math.round(pty(y0+dy*len));for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const xx=X+a,yy=Y+b;if(xx>=0&&yy>=0&&xx<PW&&yy<PH)PMAT[xx+yy*PW]=a||b?15:16}}}
// the face, by mood, drawn pixel by pixel at full size round the face's centre (bold shapes that read: brows, eyes, nose, mouth)
function fpx(x,y,m,w,h){w=w||1;h=h||1;const X0=Math.round(ptx(40))+x,Y0=Math.round(pty(21.5))+y;for(let b=0;b<h;b++)for(let a=0;a<w;a++){const X=X0+a,Y=Y0+b;if(X<0||Y<0||X>=PW||Y>=PH)continue;const i=X+Y*PW;if(PMAT[i]<=1){PNX[i]=0;PNY[i]=0;PNZ[i]=1}PMAT[i]=m}}
function pFace(mood,open,blink){const M=mood||'calm',H=3,D=11,Wt=12,line=(x0,y0,x1,y1,m)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let q=0;q<=n;q++)fpx(Math.round(x0+(x1-x0)*q/n),Math.round(y0+(y1-y0)*q/n),m)};
  // brows: [inner y, outer y] for each side (left eye is screen-left)
  const BR={calm:[-6,-6],wary:[-5,-6],angry:[-4,-7],afraid:[-8,-7],pain:[-8,-6],plead:[-9,-7],sly:[-6,-6],dead:[-5,-5]}[M]||[-6,-6];
  line(-3,BR[0],-8,BR[1],H);line(-3,BR[0]+1,-7,BR[1]+1,H);line(3,BR[0],8,BR[1],H);line(3,BR[0]+1,7,BR[1]+1,H);if(M==='sly'){line(3,-8,8,-7,H);line(3,-7,7,-6,H)}
  // eyes: sockets in shade, then the eye itself
  const eye=(cx,side)=>{if(blink&&M!=='dead'){fpx(cx-2,-2,D,5,1);return}
    if(M==='wary'||M==='angry'||M==='sly'){fpx(cx-2,-2,D,5,1);fpx(cx-2,-1,D,5,1);fpx(cx-side,-2,Wt)}
    else if(M==='afraid'||M==='plead'){fpx(cx-2,-3,Wt,5,3);fpx(cx-1,M==='plead'?-3:-2,D,2,2)}
    else if(M==='pain'){line(cx-2,-3,cx+2,-1,D);line(cx-2,-1,cx+2,-1,D)}
    else if(M==='dead'){fpx(cx-2,-1,D,5,1)}
    else{fpx(cx-2,-2,D,5,2);fpx(cx-side,-2,Wt)}};
  eye(-5,1);eye(5,-1);
  // the nose: its shaded side and nostrils
  for(let y=1;y<7;y++)fpx(1,y,2);fpx(-2,7,D);fpx(1,7,D);fpx(-1,8,D,3,1);
  // the mouth
  const mo=open&&M!=='afraid'&&M!=='plead'&&M!=='dead'?'talk':{calm:'line',wary:'short',angry:'teeth',afraid:'o',pain:'grim',plead:'o',sly:'smirk',dead:'slack'}[M]||'line';
  if(mo==='line'){fpx(-4,11,D,9,1);fpx(-3,12,2,7,1)}else if(mo==='short'){fpx(-3,11,D,7,1)}
  else if(mo==='teeth'){fpx(-5,10,D,11,3);fpx(-4,11,Wt,9,1)}else if(mo==='grim'){fpx(-6,10,D,13,3);fpx(-5,11,Wt,11,1);fpx(-6,9,D);fpx(6,9,D)}
  else if(mo==='o'){fpx(-2,10,D,5,4);fpx(-1,9,D,3,1)}else if(mo==='smirk'){fpx(-4,11,D,7,1);fpx(3,10,D,3,1)}else if(mo==='slack'){fpx(-3,10,D,7,3)}
  else if(mo==='talk'){fpx(-4,10,D,9,3);fpx(-3,10,Wt,7,1)}
  // the scar down the left cheek, stubble on the jaw
  line(-9,1,-7,6,10);for(const[x,y]of[[-9,10],[-7,13],[-3,15],[2,15],[6,13],[8,10],[-5,14],[4,14],[0,16]])fpx(x,y,H)}
// one frame of the local, standing, waist up. S: {pose, k (0..1 through the pose), mood, talk, blink, disarmed, wounds, glint}
function pBuild(S){for(let i=0;i<PW*PH;i++){PMAT[i]=1;PNX[i]=0;PNY[i]=0;PNZ[i]=1}PT={s:1,ox:0,oy:0};
  const ps=S.pose,k=S.k||0;
  PT={s:1,ox:0,oy:-2};if(ps==='dead')PT={s:1,ox:k*5,oy:-2+k*k*50};else if(ps==='flee')PT={s:1-.2*k,ox:k*62,oy:-2+k*5};else if(ps==='back')PT={s:1-.4*k,ox:-k*3,oy:-2-k*9};
  const hx=ps==='recoil'?2.5:ps==='hit'?-2:ps==='guard'?-1:0,hy=ps==='hit'?-1:ps==='dead'?k*4:0;
  // the body: a narrow trunk under sloping shoulders, a ragged coat over a grey shirt
  pEll(40,58,16.5,22,4,.85);pLimb(23,42,40,37,6.5,6,4);pLimb(40,37,57,42,6,6.5,4);
  pEll(40,49,4.2,13,5,.6);for(let y=40;y<56;y+=4)pDot(40,y,11);
  for(let q=0;q<9;q++){pDot(35+q*.6,38+q*2,11);pDot(45-q*.6,38+q*2,11)}// the lapels
  for(const[x,y,h]of[[30,45,8],[50,44,9],[27,49,5]])pDot(x,y,11,1,h);// folds
  pDot(46,45,6,4,4);for(const[x,y]of[[46,45],[49,45],[46,48],[49,48]])pDot(x,y,12);// a patch, stitched on
  // a scrap of armour on the left shoulder, strapped on
  pEll(24,40,6.8,5,8,.9);pDot(19,41,11,11,1);for(const x of[21,24,27])pDot(x,38,11);pLimb(28,43,34,48,.8,.8,7);
  // the belt, and the knife's hilt at the right hip while it's sheathed
  pDot(26,56,7,28,2);pDot(39,56,8,2,2);pDot(26,58,7,28,2);for(let x=30;x<50;x+=6)pDot(x,58,11,1,2);const inHand=/^(grip|wind|swing|recoil|guard)$/.test(ps)&&!S.disarmed;
  if(!inHand&&!S.disarmed){pLimb(56,51,56,57,1.3,1.3,9);pDot(54.6,53,8,3,1);pEll(56,50.3,1.5,1.3,8)}
  // the scarf, the neck, the head (pushed by a hit or the recoil): bony, sunken cheeks, a scar, messy hair, goggles pushed up
  pLimb(44,36,46,44,1.8,1.4,6);pEll(40,35,9.5,3.4,6);
  PT.ox+=hx;PT.oy+=hy;pLimb(40,28,40,33,4.2,4.6,2);
  pEll(40,13,10.4,6.6,3);for(const[a,b,c,d]of[[32,13,30,18],[48,13,50,18],[36,8,33,6],[43,7.5,46,5.5],[39,7,38.5,4.6]])pLimb(a,b,c,d,1.6,.7,3);
  pEll(30.2,21,1.8,2.8,2);pEll(49.8,21,1.8,2.8,2);pEll(40,21.5,9,10.8,2);pEll(40,30.6,5.4,2.6,2,.7);
  for(let y=24;y<28;y+=.6){pNrm(34.5,y,-.35,.6,.72);pNrm(35.3,y,-.2,.55,.8);pNrm(45.5,y,.35,.6,.72);pNrm(44.7,y,.2,.55,.8)}// hollow cheeks
  for(let x=33;x<36.5;x+=.6)pNrm(x,20.5,-.6,-.45,.66);// a cheekbone the candle catches
    pDot(31,12.2,7,18,1.5);pEll(35.6,12,2.5,2,6);pEll(44.4,12,2.5,2,6);pDot(35.6,11.5,12);pDot(44.4,11.5,12);
  pFace(S.mood,S.talk,S.blink);
  for(const w of S.wounds||[])if(w.f){pEll(w.x,w.y,w.s,w.s*.8,10,.7);for(let q=0;q<w.s;q++)pDot(w.x-1+q*1.5,w.y+w.s*.6,10,1,1+((q*7+w.x)%3))}
  PT.ox-=hx;PT.oy-=hy;
  for(const w of S.wounds||[])if(!w.f){pEll(w.x,w.y,w.s,w.s*.8,10,.7);for(let q=0;q<w.s;q++)pDot(w.x-1+q*1.5,w.y+w.s*.6,10,1,2+((q*5+w.y)%4))}
  // the upper arms: standing, arms hanging at the sides, the right hand never far from the knife
  const shL=[24,42],shR=[56,42];let eL=[20,53],hL=[21,62],eR=[60,53],hR=[60,62],kn=null,open=false;
  if(ps==='drift'){const q=Math.min(1,k);hR=[60-3*q,62-9.5*q];eR=[60+2*q,53]}
  else if(ps==='grip'){hR=[57,52.5];eR=[62,54]}
  else if(ps==='wind'){const q=Math.min(1,k);eR=[62+5*q,54-22*q];hR=[57+7*q,52-36*q];kn={dx:-.45,dy:-.9,len:9,w:1.5,g:1}}
  else if(ps==='swing'){const q=Math.min(1,k);eR=[67-4*q,32+4*q];hR=[64-22*q,16+20*q];kn={dx:-.72,dy:.7,len:9+15*q,w:1.5+1.5*q,g:1,big:q}}
  else if(ps==='recoil'){eR=[70,38];hR=[76,27];kn={dx:.4,dy:-.9,len:9,w:1.5}}
  else if(ps==='guard'){eR=[65,44];hR=[58,29];kn={dx:-.97,dy:-.2,len:22,w:1.5}}
  else if(ps==='hurt'){eR=[60,54];hR=[50,49]}
  else if(ps==='beg'){eL=[22,52];hL=[31,36];eR=[58,52];hR=[49,36];open=true}
  const big=kn&&kn.big?kn.big:0;
  pLimb(shL[0],shL[1],eL[0],eL[1],4.2,3.6,4);pLimb(shR[0],shR[1],eR[0],eR[1],4.2,3.6,4);
  // forearms and hands, the knife when it's out
  pLimb(eL[0],eL[1],hL[0],hL[1],3.4,2.8,4);pLimb(eR[0],eR[1],hR[0],hR[1],3.4+big*3.5,2.8+big*3.5,4);
  if(kn&&!S.disarmed)pBlade(hR[0],hR[1],kn.dx,kn.dy,kn.len,kn.w,kn.g&&S.glint);
  for(const h of[hL,hR]){const b=h===hR?big:0;if(open){pEll(h[0],h[1],2.8,3.2,2,.6);for(let q=0;q<4;q++)pDot(h[0]-2+q*1.3,h[1]-4.6,2,1,2)}else{pEll(h[0],h[1],2.8+b*4,2.4+b*4,2);pDot(h[0]-1.6-b*2,h[1]-.4,11,.6,1);pDot(h[0]-.4,h[1]-.4,11,.6,1)}}}
// light it: L = {ci candle, hi hearth, flash}; returns the 80x60 canvas
const PCAN=document.createElement('canvas');PCAN.width=PW;PCAN.height=PH;const PCX=PCAN.getContext('2d'),PIMG=PCX.createImageData(PW,PH);
// the wall behind them: the room's own nearest wall (PWALL, set by pWallFor when the talk starts): its stone texture, and a window or fireplace on that stretch
// (x, w in portrait px; null when there is none). Without a room (the studio) the plain blocks below stand in.
let PWALL=null;
function pWallPix(x,y,L,f,chk,out){const W_=PWALL,s=1.5;let c=null,e=0;
  if(W_.hearth){const h=W_.hearth,dx=x-h.x;if(Math.abs(dx)<h.w/2&&y>PH*.38){const inn=Math.abs(dx)<h.w/2-5&&y>PH*.44;if(inn){const fz=(y-PH*.44)/(PH*.56),fl=(Math.sin(x*.7+L.t*9)+Math.sin(x*.31-L.t*5))*.5;
      const k=fz*1.4+fl*.25*fz;c=k>1.05?PERGB[16]:k>.75?PERGB[14]:k>.5?PRGB[10][2]:k>.3?PRGB[10][0]:[0,0,0];if(k>.3&&k<.5&&chk)c=PRGB[10][1];out[0]=c[0];out[1]=c[1];out[2]=c[2];return}
    e=.35}}
  if(W_.win){const w=W_.win,dx=x-w.x;if(Math.abs(dx)<w.w/2&&y>w.y0&&y<w.y1){const lx=(dx+w.w/2)%9,ly=(y-w.y0)%11,lead=lx<1||ly<1||Math.abs(dx)>w.w/2-2;const g=lead?[6,8,16]:w.cl;const k=lead?1:.55+.25*((x+y)%5===0?1:0)*(chk?1:0);out[0]=g[0]*k;out[1]=g[1]*k;out[2]=g[2]*k;return}}
  const tx=(((x/s+W_.ox)|0)%64+64)%64,ty=((y/s)|0)%64,o=(tx+ty*64)*4,T=W_.tex;let r=T[o],g=T[o+1],b=T[o+2];
  // lit like the game's walls: warm by the flame, cold in the dark; then stepped to three levels with a checker between (the portraits' dither)
  const lv=Math.min(2.2,.55+f*.9+e*1.5),st=Math.floor(lv*2+(chk?.5:0))/2;out[0]=Math.min(255,r*st*(1+.35*Math.min(1,f+e)));out[1]=Math.min(255,g*st*(1+.1*Math.min(1,f+e)));out[2]=Math.min(255,b*st*(1-.15*Math.min(1,f+e)))}
const PWO=[0,0,0];
function pShade(L){const d=PIMG.data,hl=[.72,-.3,-.62],fl=[-.55,-.45,.7],fn=Math.hypot(fl[0],fl[1],fl[2]),cx=13*PA,cy=44*PA,cz=15*PA,dd=900*PA*PA,lv=pShade.lv||(pShade.lv=new Uint8Array(PW*PH));
  for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const i=x+y*PW,m=PMAT[i],o=i*4;d[o+3]=255;
    if(m>=14){const c=PERGB[m];d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];continue}
    const nx=PNX[i],ny=PNY[i],nz=PNZ[i];let lx=cx-x,ly=cy-y,lz=cz;const ld=Math.hypot(lx,ly,lz);lx/=ld;ly/=ld;lz/=ld;
    const att=L.ci/(1+ld*ld/dd);let key=Math.max(0,nx*lx+ny*ly+nz*lz)*att,rim=Math.max(0,nx*hl[0]+ny*hl[1]+nz*hl[2])*L.hi;const cold=(m===1?.05:.16)+.14*Math.max(0,(nx*fl[0]+ny*fl[1]+nz*fl[2])/fn);
    let mortar=false;if(m===1){// the wall: blocks of stone, lit by the candle by distance and the hearth's glow from the right; dark joints
      key=att*.5;rim=L.hi*.36*Math.pow(Math.max(0,(x/PW-.55)/.45),1.4);const row=(y/9)|0,jx=(x+(row%2)*11)%22;mortar=y%9===8||jx===0;if(y%9===0||jx===1){key*=1.25}}
    const v=key*1.1+rim*.8+cold,f=Math.max(0,Math.min(2,v*2.3-.15)),b=Math.floor(f),fr=f-b,chk=(x+y)&1;
    let q=fr>.6?b+1:fr>.4?b+chk:b;q=q>2?2:q;if(mortar)q=0;lv[i]=q;
    if(m===1&&PWALL&&PWALL.tex){pWallPix(x,y,L,f,chk,PWO);d[o]=PWO[0];d[o+1]=PWO[1];d[o+2]=PWO[2];continue}
    const c=m>1&&f<.1?PRGB[11][0]:PRGB[m][q];d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];
    if(m!==1&&rim>.42&&nz<.62&&L.hi>.6){d[o]=PERGB[14][0]*.82;d[o+1]=PERGB[14][1]*.62;d[o+2]=PERGB[14][2]*.4}// the hearth's rim on the edges that face it
    if(L.flash>0&&m!==1){const w=PPAL.w;d[o]+=(232-d[o])*L.flash;d[o+1]+=(228-d[o+1])*L.flash;d[o+2]+=(236-d[o+2])*L.flash}}
  // outlines: black round the figure against the wall, the darkest tone where two parts meet (not round the features)
  const soft=(a,b)=>a===b||a>=10&&a<=12&&b===2||b>=10&&b<=12&&a===2||a>=14||b>=14;
  for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const i=x+y*PW,m=PMAT[i];if(m<=1||m>=14)continue;const o=i*4;
    const nb=[x>0?PMAT[i-1]:1,x<PW-1?PMAT[i+1]:1,y>0?PMAT[i-PW]:1,y<PH-1?PMAT[i+PW]:1];
    if(nb.some(q=>q===1)){d[o]=d[o+1]=d[o+2]=0;continue}
    const r2=nb[1],dn=nb[3];if((r2>1&&!soft(m,r2)&&m>r2)||(dn>1&&!soft(m,dn)&&m>dn)){const c=PRGB[m][0];d[o]=c[0]*.6;d[o+1]=c[1]*.6;d[o+2]=c[2]*.6}}
  PCX.putImageData(PIMG,0,0);return PCAN}
// his sword, first person, over the portrait: raised to block, or a blow swept across at them (k 0..1)
function pSword(g,mode,k,ci){const seg=(x0,y0,x1,y1,w,cols)=>{x0*=PA;y0*=PA;x1*=PA;y1*=PA;w=Math.round(w*PA);const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2),dx=(x1-x0)/n,dy=(y1-y0)/n,l=Math.hypot(dx,dy),px=-dy/l,py=dx/l;
    for(let i=0;i<=n;i++)for(let q=0;q<w;q++){g.fillStyle=cols[Math.min(cols.length-1,q)];g.fillRect(Math.round(x0+dx*i+px*(q-w/2)),Math.round(y0+dy*i+py*(q-w/2)),1,1)}};
  const steel=[PPAL.w,PPAL.G,PPAL.G,PPAL.g,PPAL.K];
  if(mode==='guard'){const r=Math.min(1,k);seg(82,62-r*4,18,46-r*6,3,steel);seg(78,58-r*4,80,66,4,[PPAL.U,PPAL.u,PPAL.K]);seg(76,55-r*4,84,62-r*4,2,[PPAL.o,PPAL.u])}
  else{const a=-2.1-1.5*k,hx=86-48*k,hy=72-6*k,len=58,tx=hx+Math.cos(a)*len,ty=hy+Math.sin(a)*len;
    g.fillStyle=PPAL.l;for(let q=1;q<6;q++){const b=a+q*.12,L2=len-q;g.fillRect(Math.round((hx+Math.cos(b)*L2)*PA),Math.round((hy+Math.sin(b)*L2)*PA),2,2)}
    seg(hx,hy,tx,ty,3,steel);seg(hx,hy,hx-Math.cos(a)*6,hy-Math.sin(a)*6,3,[PPAL.U,PPAL.u,PPAL.K])}}

