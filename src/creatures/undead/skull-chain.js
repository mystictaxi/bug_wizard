// ---------- Skull chain (the flooded crypt's boss; owner's design, Dec 11) ----------
// A line of huge ghoul skulls with long scraggly black hair, each following the one ahead like a centipede. Every head turns round and round,
// snapping its jaw. Kill the lead head and the chain dies; kill a link behind it and the rest break loose, gliding over the floor at you.
// Mock-up stage: one head, in the studio only. Each skull is about 5 tiles across with its hair, big enough to swallow the player whole, and sits on the floor
// (its jaw on the ground; the cranium lifts off it to bite and slams down), dragging thin scraggly hair out behind it (owner, Dec 11).
// A flat 2D sprite in 8 facings (owner: "an animated 2d sprite with 8 rotational sprites"): five drawn views, S, SE, E, NE and N, the other three
// mirrored. Each view is laid out by hand in flat shapes (the cranium, its sockets, nose and teeth, the jaw, the scalp and the strands), in two
// tones a material as the ghoul is, and lit by the ghoul's rule (a step down on the side away from the light, a rim on the outline toward it),
// in the ghoul's bone and hair colours, kept by the palette pass (nesKeep). Animated: the bite (the cranium lifted 0, 5 or 14 px) and the hair's sway (2 frames).
piece('skull_chain',{kind:'creature',bug:'skull_chain',label:'Skull chain (crypt boss), one head',studio:['skull_chain'],drawnBy:'drawSkullHead via skullQueue (creatures/undead/skull-chain.js)'});
let skulls=[];/* {x,y,yaw,dir,lift,studio} */
/* outline helpers: an ellipse's half width; the front's half width by row; the face's profile side on */
const skE=q=>Math.sqrt(Math.max(0,1-q*q)),
  skW=dy=>dy<-6?21*skE((dy+6)/11):dy<2?21:dy<8?21.5:dy<11?21.5-(dy-8)*.6:19.5-(dy-11)*.15,
  skF=dy=>dy<-6?19*skE((dy+6)/11):dy<-2?20:dy<2?18:dy<9?19.5+(dy-2)*.2:dy<11?19:20.5;
const SKH={W:170,H:180,cx:85,G:125/* the floor row under the jaw */,S:1.35/* the views are laid out in units 1.35 px: 5 tiles across with the hair (owner, Dec 11: "5 tiles to get full detail... like it can eat the player whole") */,c:new Map(),
  ramp:{n:GHOUL.ramp.n,r:GHOUL.ramp.r,h:GHOUL.ramp.h,f:['#1a0d0a','#3e2119','#6a3c2c','#86523c']/* raw, rotting flesh (owner, Dec 11: "more fleshy... more gross") */,m:['#2e3440','#5a6474','#8a94a6','#a8b2c2']/* milky eyes, never white */,q:['#14171e','#262c3a','#3a4458','#4a5670']/* their clouded pupils */},
  key:{n:['n',1],b:['n',2],r:['r',1],R:['r',2],h:['h',1],H:['h',2],p:['f',0],f:['f',1],F:['f',2],L:['f',3],M:['m',1],m:['m',2],g:['m',3],q:['q',1],Q:['q',2]},
  /* the five drawn views. f: the face's middle (px right of the cranium's), rx: the cranium's half width; sock: eye sockets [x,y,half w,half h];
     nose [x,half w]; teeth [from x, to x]; jaw [middle x, half width] or null; hair(dx,dy): scalp there; T: the way the hair trails over the floor
     (screen x,y: the floor's north is up the screen); roots: the hairline, as [from angle, to angle, layer] round the cranium (0 = top, + clockwise) */
  /* the skull's outline, not a ball (owner, Dec 11): a dome, the temples drawn in, the cheekbones out, the upper jaw narrowing to the teeth;
     side on, a round back, the brow jutting, the socket's notch, the nasal bone out, the upper jaw forward. sil(dy) gives [left, right] at a row, in view units */
  V:[{sil:dy=>{const w=skW(dy);return[-w,w]},f:0,rx:21,sock:[[-9.5,-1.5,6.5,5.5],[9.5,-1.5,6.5,5.5]],nose:[0,6.5],teeth:[-16,16],jaw:[0,17.5,0,0],tilt:[0,0,.12,11],neck:[0,15],hair:(x,y)=>false,T:[0,-1],roots:[[-105,-40,0],[40,105,0]]},
     {sil:dy=>[-(dy<-4?20*skE((dy+4)/14.5):dy<8?20:20-(dy-8)*.9),skW(dy)*.55+skF(dy)*.45],f:7,rx:20,sock:[[-1,-1.5,6,5.5],[13.5,-1.5,3.5,5]],nose:[8,5],teeth:[-10,20.5],jaw:[5,16,0,1.5],tilt:[-6,.55,.1,5],neck:[-2,14],hair:(x,y)=>x<-9+y*.25,T:[-.7,-.7],roots:[[-130,-20,1],[20,60,0]]},
     {sil:dy=>[dy>10?-4:-19*skE((dy+1)/16),skF(dy)],f:13,rx:19,sock:[[12.5,-1.5,4,5.5]],nose:[18.5,2.2],teeth:[6,21],jaw:[7.5,13,1],tilt:[-5,1,0,2],neck:[-6,11],hair:(x,y)=>x<(y>6?-5:1),T:[-1,0],roots:[[-160,-5,1],[5,35,0]]},
     {sil:dy=>[-20*skE((dy+2)/16.5),dy>10?12:20*skE((dy+3)/15.5)],f:22,rx:20,sock:[],nose:null,teeth:null,jaw:[4,12,1],tilt:[4,.6,0,3],neck:[0,13],hair:(x,y)=>x<14-(y>4?4:0),T:[-.7,.7],roots:[[-170,110,1]]},
     {sil:dy=>{const w=dy>8?Math.max(0,21-(dy-8)*1.2):21*skE((dy+1)/17.5);return[-w,w]},f:0,rx:21,sock:[],nose:null,teeth:null,jaw:[0,16,0,0],tilt:[0,0,0,6],neck:[0,15],hair:()=>true,T:[0,1],roots:[[-125,125,1]]}]};
/* the strands: each its own root, length and wave; seeded once */
SKH.str=(()=>{const o=[];let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<40;i++)o.push({a:R(),rr:.55+R()*.45,ph:R()*6.28,wf:.3+R()*.5,L:10+R()*26,sp:(R()-.5),lt:R()<.25,cut:R()<.3});return o})();
/* the flesh (owner, Dec 11: not cheese): mottled in soft patches, lumps catching the light, wrinkles as thin dark creases along the lines of a slow noise */
const skN=(x,y)=>{const h=(i,j)=>(((i*73856093)^(j*19349663))>>>0)%1000/1000,i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
  return h(i,j)*(1-sx)*(1-sy)+h(i+1,j)*sx*(1-sy)+h(i,j+1)*(1-sx)*sy+h(i+1,j+1)*sx*sy};
const skPit=(x,y)=>{const n=skN(x/6,y/5),w=skN(x/9+40,y/3.5+40);if(Math.abs(w-.5)<.035)return'p'/* a crease */;return n<.32?'f':n>.74?'L':''};
/* broken teeth: each 3 px tooth its own length, some snapped off or gone */
const skTooth=(i,up)=>{const h=((i*2654435761)^(up?977:0))>>>0;return h%9===0?0:h%5===1?3.5:5.5+h%2};/* big chunky teeth (as the reference), a few chipped short, one or two gone */
const skWrap=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
/* one view as a grid of materials: v 0..4 (S, SE, E, NE, N), lift (the gape, 0..14), sw (the hair's sway frame), po (where the pupils look)
   (owner, Dec 11) a severed head gliding on the stump of its neck: the neck's raw cut on the floor in a smear of blood, the jaw and chin on the neck,
   the skull above. To gape, the skull tilts back on the jaw's hinge (side on it turns; face on it rises and shortens); the jaw stays. */
function skullGrid(v,lift,sw,po=[0,0]){const{W:Wd,H:Hd,cx,G}=SKH,V=SKH.V[v],S=SKH.S,mk=()=>Array.from({length:Hd},()=>Array(Wd).fill('.')),g=mk(),B=mk(),C=mk();let tg=g;
  const set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<Wd&&y<Hd)tg[y][x]=c},a=Math.min(1,lift/14),R=Math.round;
  const J1=G-R(4*S)/* the chin's foot, on the neck */,J0=J1-R(13*S)/* the top of the lower teeth */,cy=J0-R(17*S),ry=R(18*S),rx=R(V.rx*S),
    inC=(x,y)=>{const dy=(y-cy)/S;if(dy<-18||dy>18)return false;const[l,r]=V.sil(dy),dx=(x-cx)/S;return dx>=l&&dx<=r};
  /* the tilt: about the jaw's hinge (under the ear) */
  const T=V.tilt,hx=cx+R(T[0]*S),hy=J0-R(2*S),ph=-a*.5*T[1],cs=Math.cos(ph),sn=Math.sin(ph),sq=1-T[2]*a,up=a*T[3]*S,
    fwd=(x,y)=>{const dx=x-hx,dy=y-hy;return[hx+dx*cs-dy*sn,hy+(dx*sn+dy*cs)*sq-up]},inv=(x,y)=>{const X=x-hx,Y=(y-hy+up)/sq;return[hx+X*cs+Y*sn,hy-X*sn+Y*cs]},
    inCT=(x,y)=>{const[u,w]=inv(x,y);return inC(R(u),R(w))};
  /* a strand: from its root on the hairline (tilted with the skull), out and down the side, straight down to the floor, then dragged out behind */
  const strand=(h,a0,a1,layer)=>{const A=(a0+(a1-a0)*h.a)*Math.PI/180,c=h.lt?'H':'h';let[x,y]=fwd(cx+Math.sin(A)*rx*h.rr,cy-Math.cos(A)*ry*h.rr);const out=Math.sign(Math.sin(A))||1,y0=y;
    for(let i=0;y<G-2;i++){const k=Math.max(0,1-(y-y0)/(ry*1.4));x+=out*k*.7+Math.sin(i*.4+h.ph+sw*.9)*.35;y+=1;if(layer||!inCT(x,y))set(x,y,c)}
    if(h.cut&&v!==4)return;/* some end short of the floor */
    const[tx,tz]=V.T,px=-tz,pz=tx;let fx=x,fy=G-1;for(let i=0;i<h.L*S;i++){const w=Math.sin(i*h.wf+h.ph+sw*.6)*.5,f=h.sp*.45;fx+=tx+px*(f+w);fy+=tz+pz*(f+w);if(i%9===8&&h.sp>.3)continue/* frayed */;set(fx,fy,c)}};
  /* on the floor, under everything: a smear of blood dragged out behind the stump */
  tg=B;{const[nx0,nw]=V.neck,nx=cx+R(nx0*S),[tx,tz]=V.T;for(let k=-3;k<=3;k++){let x=nx+k*nw*S/4,y=G;const L=(14+((k*37+9)%7)*2)*S;for(let i=0;i<L;i++){x+=tx+Math.sin(i*.3+k)*.25;y+=tz;if(i%7!==6)set(x,y,i<L*.4?'R':'r')}}
    for(let y=G-1;y<=G+2;y++)for(let x=nx-R((nw+5)*S);x<=nx+R((nw+5)*S);x++)if(((x-nx)/((nw+5)*S))**2+((y-G)/3)**2<=1)set(x,y,'r')/* the pool it sits in */}
  /* the neck: a thick stump of raw flesh the head sits on, mostly hidden by the hair (drawn under it), its cut a ragged red rim on the floor */
  {const[nx0,nw]=V.neck,nx=cx+R(nx0*S);for(let y=J0+R(3*S);y<=G;y++){const f=(y-J0)/(G-J0),w=nw*S*(.9+.15*f);for(let x=Math.ceil(nx-w);x<=nx+w;x++){const h=((x*2654435761)>>>0)%5,rim=G-1-h*.6*S/2;
    set(x,y,y>=rim?(y>=G-1?'r':'R')/* the cut */:Math.abs(x-nx)>w-2?'p':(x-nx+40)%R(5*S)===0&&skN(x/3,y/6)>.4?'p'/* a cord */:skPit(x,y)||(x<nx-w*.3?'f':'F'))}}}
  SKH.str.forEach((h,i)=>{const r=V.roots[i%V.roots.length];if(!r[2])strand(h,r[0],r[1],0)});tg=g;
  /* the chin's shadow on the neck under it */
  if(v<4)for(let y=J1+1;y<=J1+R(2*S);y++)for(let x=Math.ceil(cx+V.jaw[0]*S-V.jaw[1]*S*.7);x<=cx+V.jaw[0]*S+V.jaw[1]*S*(V.jaw[2]?1:.7);x++)if(g[y]&&g[y][x]!=='.')set(x,y,'p');
  /* the dark of the open mouth: the wedge between the lower teeth and the tilted upper ones */
  const jw=V.jaw,jx=cx+R(jw[0]*S),hw=jw[1]*S,TB=R(6*S),side=jw[2];
  if(a>0&&v<4)for(let x=Math.ceil(jx-hw+1);x<=jx+hw-1;x++){const tp=fwd(x,cy+R(11*S))[1];for(let y=Math.floor(tp);y<=J0+1;y++)set(x,y,'K')}
  /* the jaw and its chin (owner, Dec 11: "the chin doesn't look like a chin"): face on, a U narrowing to a square chin under the lower lip;
     side on, the jawline sloping down from the hinge to the chin jutting at the front; broken lower teeth along its top */
  if(v<4){const xb=Math.ceil(jx-hw),xf=Math.floor(jx+hw);
    for(let x=xb;x<=xf;x++){const t=(x-xb)/Math.max(1,xf-xb);
      for(let y=J0;y<=J1;y++){const f=(y-J0)/(J1-J0);let inJ,edge=false,chin=false;
        if(!side){const c=jx+f*jw[3]*S,w=hw*(1-.06*f)-(f>.7?((f-.7)/.3)**2*3*S:0);inJ=Math.abs(x-c)<=w;edge=Math.abs(x-c)>w-1.5;chin=f>.72&&Math.abs(x-c)<w*.55}
        else{const bot=J1-(1-t)*2*S+(t>.9?1:0);inJ=y<=bot&&(t>.12||y<J0+(J1-J0)*.7);edge=y>bot-1.5;chin=t>.7&&y>bot-5*S}
        if(!inJ)continue;const ti=Math.floor((x-jx+60)/6),tl=R(skTooth(ti,1)*S*.95),front=!side||t>.3;
        set(x,y,v===3?(skPit(x,y)||'f'):(side?y>J0+(J1-J0)*(.4+.6*t)-1:f>.9)?'p'/* the jaw's underside */:front&&y<J0+TB?((x-jx+60)%6===5||y<J0+TB-tl?'K':(y===J0+TB-tl||(x-jx+60)%6===0?'n':'b')):front&&y===J0+TB?'p'/* the lower lip */:edge?'f':chin&&skN(x/4,y/3)>.6?'L':skPit(x,y)||(side&&t<.3?'f':'F'))}}}
  /* the hinges: bands of flesh from the back of the jaw up into the skull's side, pulled into tendons as it gapes */
  if(v<3)for(const sd of side?[-1]:v===0?[-1,1]:[-1]){const x0=side?jx-hw+2*S:jx+sd*(hw-2*S),y0=J0+R(4*S),[x1,y1]=fwd(cx+sd*R((V.rx-4)*S)+(side?R(-2*S):0),cy+R(8*S)),n=Math.ceil(Math.hypot(x1-x0,y1-y0)),w=R(3*S);
    for(let i=0;i<=n;i++){const q=i/n,x=x0+(x1-x0)*q,y=y0+(y1-y0)*q;for(let k=0;k<w;k++)set(x-sd*k,y,k===0&&a>.3?'p':k===w-1?'f':'F')}}
  /* the skull, drawn upright, then tilted into place */
  tg=C;for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-R(23*S);x<=cx+R(23*S);x++){if(!inC(x,y))continue;const dx=(x-cx)/S,dy=(y-cy)/S;let c=skPit(x,y)||(Math.abs(dx-V.f)>14&&v<3||v<2&&Math.abs(dx-V.f)>12&&(dy>-7&&dy<1||dy>7&&dy<11)?'f':'F');/* the temples and under the cheekbones sunk in shadow */
    if(V.hair(dx,dy))c=((x-cx)*3+(y-cy)*2+400)%7===0?'H':'h';
    else{for(const[sx,sy,sw2,sh]of V.sock){const q=((dx-sx)/sw2)**2+((dy-sy)/sh)**2;
        if(q<=1){/* deep in the dark socket, a dead milky eye half under a heavy lid; its pupil a paler cloud that drifts toward you (owner, Dec 11: not googly) */
          const ew=sw2*.66,eh=sh*.5,ex=dx-sx,ey=dy-sy-sh*.22,e=(ex/ew)**2+(ey/eh)**2;c='K';
          if(e<=1){const pd=Math.hypot(ex-po[0]*ew*.4,(ey-po[1]*eh*.25)*1.2);c=ey<-eh*.25?'f'/* the lid */:ey<-eh*.05?'p'/* its rim */:pd<1.8*S/1.35?'M':ey>eh*.55?'M':'m'}}
        else if(q<1.55&&dy<sy-1)c=q<1.25?'f':'L'/* the heavy brow, its ridge catching the light */;else if(q<4.5){/* etched round the socket (owner, Dec 11): a groove ring and short lines cut out from it */const an=Math.atan2(dy-sy,(dx-sx)*sh/sw2),fr=(an/(Math.PI/7)+40)%1;if(q>1.85&&q<2.15||q>2.4&&q<3.9&&fr<.13&&(dy<sy+2))c='p'}}
      if(V.nose){const nd=Math.abs(dx-V.nose[0]),nw=V.nose[1];if(dy>=-1&&dy<=10.5&&nd<=nw*Math.min(1,(dy+1)/7.5)-(dy>8.5?(dy-8.5)**2*.7:0)&&!(dy>9&&nd<.7))c='K';else if(dy>=-1&&dy<=11&&nd<=nw*Math.min(1,(dy+1)/7.5)+1.2&&nd>nw*.4)c='f'/* its rim */}/* the nasal hole, pear-shaped, a nub of septum at its foot */
      if(V.teeth&&dy>=11&&dx>=V.teeth[0]&&dx<=V.teeth[1]){const tl=R(skTooth(Math.floor((x-cx+60)/6),0)*S),k=y-cy-R(11*S);c=(x-cx+60)%6===5||k>=tl?'K':k===tl-1||(x-cx+60)%6===0?'n':'b'}/* broken teeth hanging from the gum */
      if(v<2&&((x-cx===R((V.f-6+dy*.4)*S)&&dy>-17&&dy<-9)||(x-cx===R((V.f+7-dy*.5)*S)&&dy>-15&&dy<-10)))c='K'/* cracks in the dome */}
    set(x,y,c)}
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){const[u,w]=inv(x,y),su=R(u),sv=R(w);if(sv>=0&&sv<Hd&&su>=0&&su<Wd&&C[sv][su]!=='.')g[y][x]=C[sv][su]}
  /* a one-pixel black outline round the flesh and the scalp; the loose strands and the blood on the floor go without */
  const o=g.map(rw=>rw.slice());for(let y=1;y<Hd-1;y++)for(let x=1;x<Wd-1;x++)if(g[y][x]==='.'&&(g[y][x+1]!=='.'||g[y][x-1]!=='.'||g[y+1][x]!=='.'||g[y-1][x]!=='.'))o[y][x]='K';
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++)if(o[y][x]==='.'||(B[y][x]==='r'||B[y][x]==='R')&&o[y][x]==='K'&&y>=G-1&&g[y][x]==='.')o[y][x]=B[y][x];
  /* over the scalp */
  tg=o;SKH.str.forEach((h,i)=>{const r=V.roots[i%V.roots.length];if(r[2])strand(h,r[0],r[1],1)});
  return o.map(rw=>rw.join(''))}
/* which of the 8 facings: 0 S, 1 SE, 2 E, 3 NE, 4 N, and -1..-3 the mirrored SW, W, NW */
function skullDir(yaw){let k=Math.round(skWrap(yaw)/(Math.PI/4));if(k===-4)k=4;return k}
/* lit: the ghoul's rule (ghoulArt) on this grid; a mirrored view is drawn from its grid turned round */
function skullArt(k,lift,sw,base,rx,ry,warm,po=[0,0]){const key=k+'|'+lift+'|'+sw+'|'+base+'|'+rx+'|'+ry+'|'+warm+'|'+po;let cv=SKH.c.get(key);if(cv)return cv;if(SKH.c.size>600)SKH.c.clear();
  let G=skullGrid(Math.abs(k),lift,sw,k<0?[-po[0],po[1]]:po);if(k<0)G=G.map(r=>[...r].reverse().join(''));const Hd=G.length,Wd=G[0].length,at=(x,y)=>x<0||y<0||x>=Wd||y>=Hd?'.':G[y][x];
  cv=document.createElement('canvas');cv.width=Wd;cv.height=Hd;const g=cv.getContext('2d');
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){const ch=G[y][x];if(ch==='.')continue;let c;
    if(ch==='K'){c='#000000';if(base>-9&&(rx||ry)&&at(x+rx,y+ry)==='.'&&at(x-rx,y-ry)!=='.')c=warm?'#d06a50':'#806bb8'}
    else{const[m,st]=SKH.key[ch];let s=st+base;if(rx&&(x-SKH.cx)*rx<-6)s-=1;c=s<0?'#000000':SKH.ramp[m][Math.min(3,s)]}
    g.fillStyle=c;g.fillRect(x,y,1,1)}
  SKH.c.set(key,cv);return cv}
function drawSkullHead(e){if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawSkullHead(e),TS*1.6,3);if(NESA&&!drawSkullHead.k){drawSkullHead.k=1;try{nesKeep(()=>drawSkullHead(e))}finally{drawSkullHead.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*6-gy0)/u)*u;
  let L=worbLight(e.x,e.y,e);{/* the torch reaches it a good way out, as it does a ghoul */const dT=Math.hypot(LX-e.x,LY-e.y),tc=sightClr(P.x,P.y,e.x,e.y)?Math.max(0,1-dT/9.5)*.5:0,I=Math.max(e.wl?e.wl.I:0,tc),b=I>.22?0:I>.09?-1:I>.025?-2:-9;
    if(b!==L.base){const tw=tc>=(e.wl?e.wl.I:0);L={base:b,rx:b<=-9?0:tw?Math.sign(Math.round(LX-e.x)):L.rx,ry:b<=-9?0:tw?Math.sign(Math.round(LY-e.y)):L.ry,warm:tw?1:L.warm}}}
  /* the pupils follow the player: a step toward him across the socket and up or down (a mirrored view's grid is drawn the other way round) */
  const ddx=P.x-e.x,ddy=P.y-e.y,dl=Math.hypot(ddx,ddy)||1,po=[Math.abs(ddx/dl)>.38?Math.sign(ddx):0,ddy/dl>.5?1:ddy/dl<-.5?-1:0];
  const cv=skullArt(e.dir|0,e.lift|0,e.sw|0,L.base,L.rx,L.ry,L.warm,po);
  ctx.save();ctx.imageSmoothingEnabled=false;
  /* its contact shadow, under the jaw */ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(px,fy-u*2,u*19,u*4,0,0,6.283);ctx.fill();
  ctx.drawImage(cv,px-SKH.cx*u,fy-(SKH.G+2)*u,cv.width*u,cv.height*u);ctx.restore()}
/* the player is drawn after the depth pass: a skull standing south of him, close enough to overlap, is drawn again over him (as ghoulFront) */
function skullFront(){if(P.grabbed||P.fly)return;for(const e of skulls)if(e.y>P.y&&e.y-P.y<6&&Math.abs(e.x-P.x)<4.5){ctx.save();ghoulCut(ctx,e);drawSkullHead(e);ctx.restore()}}
function skullQueue(vis){for(const e of skulls)if(vis(e.x,e.y))draw.dq.push([depthRow(e.x,e.y),()=>drawSkullHead(e),e.x,e.y])}
/* the head's own motion: it turns round and round, a facing at a time; the cranium lifts off the jaw and slams down; the hair sways */
function skullUpdate(dt){for(const e of skulls){const T=t+(e.ph??(e.ph=Math.random()*6));
  if(e.studio&&STUDIO&&STUDIO.pause)continue;
  if(!e.face)e.yaw=(e.yaw||0)+dt*2.2;else e.yaw=Math.atan2(P.x-e.x,P.y-e.y);e.dir=skullDir(e.yaw);
  const c=(T*1.25)%1;e.lift=c<.08?5:c<.4?14:c<.46?5:0;/* a gape wide enough to take the player whole */e.sw=Math.floor(T*2.5)&1}}
