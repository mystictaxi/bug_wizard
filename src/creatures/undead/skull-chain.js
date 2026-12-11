// ---------- Skull chain (the flooded crypt's boss; owner's design, Dec 11) ----------
// A line of huge ghoul skulls with long scraggly black hair, each following the one ahead like a centipede. Every head turns round and round,
// snapping its jaw. Kill the lead head and the chain dies; kill a link behind it and the rest break loose, gliding over the floor at you.
// Mock-up stage: one head, in the studio only. Each skull is about 4 tiles across (64 art px with its hair; the cranium 44), twice the player's
// height. Built from a sphere so it can turn to any facing: the face (sockets, nose, teeth) sits on the front of it, the hair on the back and
// sides, falling to the floor. Lit like the ghoul (worbLight steps, a step down on the side away from the light, a rim on the outline toward it),
// in the ghoul's bone and hair colours, kept by the palette pass (nesKeep).
piece('skull_chain',{kind:'creature',bug:'skull_chain',label:'Skull chain (crypt boss), one head',studio:['skull_chain'],drawnBy:'drawSkullHead via skullQueue (creatures/undead/skull-chain.js)'});
let skulls=[];/* {x,y,yaw,jo,studio} */
const SKH={W:80,H:66,cx:40,cy:24,r:22,G:62/* the floor row */,c:new Map(),
  ramp:{n:GHOUL.ramp.n,r:GHOUL.ramp.r,h:GHOUL.ramp.h},key:{n:['n',1],b:['n',2],r:['r',1],R:['r',2],h:['h',1],H:['h',2]}};
/* the hair: strands rooted round the back and sides of the scalp (head's own angles), seeded once */
SKH.hair=(()=>{const o=[];let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<70;i++){const lon=(55+R()*250)*Math.PI/180,lat=(8+R()*62)*Math.PI/180;o.push({lon,lat,ph:R()*6.28,sp:.6+R()*1.6,w:R()<.35?2:1,lt:R()<.3,end:R()<.45?44+Math.floor(R()*15):99})}
  for(let i=0;i<16;i++)o.push({lon:(-50+R()*100)*Math.PI/180,lat:(66+R()*16)*Math.PI/180,ph:R()*6.28,sp:.4+R()*.8,w:1,lt:R()<.3})/* the crown: falls back over the dome */
  return o})();
const skWrap=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
/* the head as a grid of materials at one facing (yaw 0 = toward us, + turning to its left/our right) and jaw drop jo (art px) */
function skullGrid(yaw,jo){const{W:Wd,H:Hd,cx,cy,r,G}=SKH,g=Array.from({length:Hd},()=>Array(Wd).fill('.')),set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<Wd&&y<Hd)g[y][x]=c},D=Math.PI/180;
  const strand=(h,front)=>{const cl=Math.cos(h.lat),lx=Math.sin(h.lon-yaw)*cl,lz=Math.cos(h.lon-yaw)*cl,ly=Math.sin(h.lat);if(front!==(lz>.15))return;
    let x=cx+lx*r,y=cy-ly*r;const out=Math.sign(lx)||(h.ph>3.14?1:-1),c=h.lt?'H':'h';
    /* out over the skull's curve, then down to the floor, wavering, splaying out where it lies */
    for(let q=0;y<Math.min(G,h.end||99);q++){const sp=Math.max(0,1-(y-cy)/(r*.9));x+=out*(sp*.55+.04*h.sp)+Math.sin(q*.35+h.ph)*.45;x=Math.max(cx-36,Math.min(cx+36,x));y+=1;
      if(front&&Math.cos(yaw)>-.4&&Math.abs(x-(cx+Math.sin(yaw)*r*.55))<r*(.3+.32*Math.abs(Math.cos(yaw)))&&y<cy+r*1.2)continue;/* never over the face */set(x,y,c);if(h.w>1)set(x+out,y,c)}
    if(!(h.end<G))for(let q=0;q<2+h.sp*2;q++)set(Math.max(2,Math.min(Wd-3,x+out*q)),G-(q%3===2?1:0),c)};
  for(const h of SKH.hair)strand(h,false);
  /* the jaw: a drum under the cranium, dropped by jo; its front bone with a row of teeth along the top, its back hair */
  const J0=40+jo,J1=53+jo,jx=cx+Math.sin(yaw)*6/* the jaw sits under the face, forward of the skull's middle */;
  for(let y=J0;y<=J1;y++){const f=(y-J0)/(J1-J0),rr=16-f*5-(f>.7?((f-.7)/.3)**2*5:0)/* tapering to the chin */;
    for(let x=Math.ceil(jx-rr);x<=jx+rr;x++){const ln=skWrap(Math.asin(Math.max(-1,Math.min(1,(x-jx)/rr)))-yaw);
      if(Math.abs(ln)<75*D){const tooth=y<J0+4&&Math.floor((ln/D+90)/8)%2===0;set(x,y,y<J0+4?(tooth?'b':'K'):y>J1-3||Math.abs(ln)>55*D?'n':'b')}/* its back is open: the hair behind shows */}}
  /* the dark of the open mouth, behind the teeth */
  if(jo>0)for(let y=36;y<J0;y++)for(let x=Math.ceil(jx-15);x<=jx+15;x++){const ln=skWrap(Math.asin(Math.max(-1,Math.min(1,(x-jx)/16)))-yaw);if(Math.abs(ln)<62*D)set(x,y,'K')}
  /* the cranium */
  for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){const nx=(x-cx)/r,ny=(y-cy)/r,d=nx*nx+ny*ny;if(d>1)continue;const nz=Math.sqrt(1-d),lon=skWrap(Math.atan2(nx,nz)-yaw),lat=Math.asin(-ny),L=lon/D,A=lat/D,aL=Math.abs(L);
    let c='b';
    if(aL>58||A>58&&aL>30||A>70)c=(Math.floor(L/7+A/23)%3===0)?'H':'h';/* hair over the back, sides and crown */
    else{const sock=Math.hypot(aL-23,(A-6)*1.1);
      if(sock<13){c='K';if(sock<4.5&&A<4)c=sock<2.5?'R':'r'/* a dull glint deep in the socket */}
      else if(sock<15.5&&A>6)c='n'/* the brow over the sockets */
      else if(A<-6&&A>-24&&aL<7-(A+6)*-.18&&aL<6)c='K'/* the nose hole */
      else if(A<-40){const tooth=Math.floor((L+90)/8)%2===0;c=A<-52?'n':tooth?'b':'K'}/* the upper teeth */
      else if(A<-28)c='n'/* the cheeks under the face, grimed */
      else if((Math.abs(L-36+A*.3)<1.2&&A>18&&A<48)||(Math.abs(L+12-(A-30)*.5)<1&&A>30&&A<52))c='K'/* cracks in the dome */
      else if(aL>48)c='n'}
    set(x,y,c)}
  for(const h of SKH.hair)strand(h,true);
  /* a one-pixel black outline round it all */
  const o=g.map(rw=>rw.slice());for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++)if(g[y][x]==='.'&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const v=g[y+b]&&g[y+b][x+a];return v&&v!=='.'}))o[y][x]='K';
  return o.map(rw=>rw.join(''))}
/* lit: the ghoul's rule (ghoulArt) on this grid */
function skullArt(yi,jo,base,rx,ry,warm){const k=yi+'|'+jo+'|'+base+'|'+rx+'|'+ry+'|'+warm;let cv=SKH.c.get(k);if(cv)return cv;if(SKH.c.size>600)SKH.c.clear();
  const G=skullGrid(yi*2*Math.PI/48,jo),Hd=G.length,Wd=G[0].length,at=(x,y)=>x<0||y<0||x>=Wd||y>=Hd?'.':G[y][x];cv=document.createElement('canvas');cv.width=Wd;cv.height=Hd;const g=cv.getContext('2d');
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){const ch=G[y][x];if(ch==='.')continue;let c;
    if(ch==='K'){c='#000000';if(base>-9&&(rx||ry)&&at(x+rx,y+ry)==='.'&&at(x-rx,y-ry)!=='.')c=warm?'#d06a50':'#806bb8'}
    else{const[m,st]=SKH.key[ch];let s=st+base;if(rx&&(x-SKH.cx)*rx<-6)s-=1;if(ry<0&&y>SKH.cy+SKH.r*.6)s-=1;c=s<0?'#000000':SKH.ramp[m][Math.min(3,s)]}
    g.fillStyle=c;g.fillRect(x,y,1,1)}
  SKH.c.set(k,cv);return cv}
function drawSkullHead(e){if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawSkullHead(e),TS*1.6,3);if(NESA&&!drawSkullHead.k){drawSkullHead.k=1;try{nesKeep(()=>drawSkullHead(e))}finally{drawSkullHead.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*6-gy0)/u)*u;
  let L=worbLight(e.x,e.y,e);{/* the torch reaches it a good way out, as it does a ghoul */const dT=Math.hypot(LX-e.x,LY-e.y),tc=sightClr(P.x,P.y,e.x,e.y)?Math.max(0,1-dT/9.5)*.5:0,I=Math.max(e.wl?e.wl.I:0,tc),b=I>.22?0:I>.09?-1:I>.025?-2:-9;
    if(b!==L.base){const tw=tc>=(e.wl?e.wl.I:0);L={base:b,rx:b<=-9?0:tw?Math.sign(Math.round(LX-e.x)):L.rx,ry:b<=-9?0:tw?Math.sign(Math.round(LY-e.y)):L.ry,warm:tw?1:L.warm}}}
  const yi=((Math.round(e.yaw/(2*Math.PI)*48)%48)+48)%48,cv=skullArt(yi,e.jo|0,L.base,L.rx,L.ry,L.warm),bob=e.bob|0;
  ctx.save();ctx.imageSmoothingEnabled=false;
  /* its contact shadow: round, as wide as the hair lies */ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(px,fy-u*3,u*30,u*4,0,0,6.283);ctx.fill();
  ctx.drawImage(cv,px-SKH.cx*u,fy-(SKH.G+2)*u+bob*u,cv.width*u,cv.height*u);ctx.restore()}
function skullQueue(vis){for(const e of skulls)if(vis(e.x,e.y))draw.dq.push([depthRow(e.x,e.y),()=>drawSkullHead(e),e.x,e.y])}
/* the head's own motion: it turns and turns, the jaw snapping open and shut (a quick drop, a hold, a hard snap) */
function skullUpdate(dt){for(const e of skulls){const T=t+(e.ph??(e.ph=Math.random()*6));
  if(e.studio&&STUDIO&&STUDIO.pause)continue;
  if(!e.face)e.yaw=(e.yaw||0)+dt*1.6;else{const want=Math.atan2(P.x-e.x,P.y-e.y);e.yaw+=skWrap(want-e.yaw)*Math.min(1,dt*6)}
  const c=(T*1.25)%1;e.jo=c<.18?Math.round(c/.18*8):c<.42?8:c<.48?Math.round((1-(c-.42)/.06)*8):0;
  e.bob=Math.sin(T*2.1)>.6?-1:0}}
