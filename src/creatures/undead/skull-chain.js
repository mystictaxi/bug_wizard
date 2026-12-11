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
const SKH={W:170,H:172,cx:85,G:115/* the floor row under the jaw */,S:1.35/* the views are laid out in units 1.35 px: 5 tiles across with the hair (owner, Dec 11: "5 tiles to get full detail... like it can eat the player whole") */,c:new Map(),
  ramp:{n:GHOUL.ramp.n,r:GHOUL.ramp.r,h:GHOUL.ramp.h,f:['#1a0d0a','#3e2119','#6a3c2c','#86523c']/* raw, rotting flesh (owner, Dec 11: "more fleshy... more gross") */,e:['#300a0a','#6e1812','#a82a1a','#c8503a']/* the bulging eyes */},
  key:{n:['n',1],b:['n',2],r:['r',1],R:['r',2],h:['h',1],H:['h',2],p:['f',0],f:['f',1],F:['f',2],L:['f',3],e:['e',1],E:['e',2],G:['e',3]},
  /* the five drawn views. f: the face's middle (px right of the cranium's), rx: the cranium's half width; sock: eye sockets [x,y,half w,half h];
     nose [x,half w]; teeth [from x, to x]; jaw [middle x, half width] or null; hair(dx,dy): scalp there; T: the way the hair trails over the floor
     (screen x,y: the floor's north is up the screen); roots: the hairline, as [from angle, to angle, layer] round the cranium (0 = top, + clockwise) */
  V:[{f:0,rx:21,sock:[[-9,-1,5.5,6.5],[9,-1,5.5,6.5]],eye:[[-9,0,-10,1,4.5],[9,0,10,1,4.5]],nose:[0,2],teeth:[-13,13],jaw:[0,15],hair:(x,y)=>false,T:[0,-1],roots:[[-105,-40,0],[40,105,0]]},
     {f:7,rx:20,sock:[[-1,-1,5,6.5],[13,-1,3,6]],eye:[[-1,0,1,1,4.5],[13,0,20,0,4]],nose:[8,1.5],teeth:[-8,19],jaw:[6,13],hair:(x,y)=>x<-9+y*.25,T:[-.7,-.7],roots:[[-130,-20,1],[20,60,0]]},
     {f:13,rx:19,sock:[[12,-1,3.5,6]],eye:[[13,0,24,0,4]],nose:[18,1],teeth:[6,20],jaw:[10,9],hair:(x,y)=>x<(y>6?-5:1),T:[-1,0],roots:[[-160,-5,1],[5,35,0]]},
     {f:22,rx:20,sock:[],eye:[[18,0,24,1,3.5]],nose:null,teeth:null,jaw:[9,7],hair:(x,y)=>x<14-(y>4?4:0),T:[-.7,.7],roots:[[-170,110,1]]},
     {f:0,rx:21,sock:[],nose:null,teeth:null,jaw:null,hair:()=>true,T:[0,1],roots:[[-125,125,1]]}]};
/* the strands: each its own root, length and wave; seeded once */
SKH.str=(()=>{const o=[];let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<40;i++)o.push({a:R(),rr:.55+R()*.45,ph:R()*6.28,wf:.3+R()*.5,L:10+R()*26,sp:(R()-.5),lt:R()<.25,cut:R()<.3});return o})();
/* the flesh's pits (as the reference: a surface of lumps and holes): a dark pit in some cells of a 4 px grid, a lit lump beside it */
const skPit=(x,y)=>{const i=Math.floor(x/5),j=Math.floor((y+(i&1)*2)/5),h=((i*73856093)^(j*19349663))>>>0;if(h%6>3)return'';const px=i*5+1+(h&1),py=j*5-(i&1)*2+1+(h>>1&1),dx=x-px,dy=y-py,big=h%3===0;
  return dx>=0&&dx<=1&&dy>=0&&dy<=(big?1:0)?'p':dx>=0&&dx<=1&&dy===(big?2:1)?'f':dx>=-1&&dx<=0&&dy===-1?'L':''}/* a pit 2 px wide, its lower lip in shadow, a lit lump above it */
/* broken teeth: each 3 px tooth its own length, some snapped off or gone */
const skTooth=(i,up)=>{const h=((i*2654435761)^(up?977:0))>>>0;return h%7===0?0:2+h%4};
const skWrap=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
/* one view as a grid of materials: v 0..4 (S, SE, E, NE, N), lift (px the cranium is raised off the jaw), sw (the hair's sway frame) */
function skullGrid(v,lift,sw){const{W:Wd,H:Hd,cx,G}=SKH,V=SKH.V[v],g=Array.from({length:Hd},()=>Array(Wd).fill('.')),B=Array.from({length:Hd},()=>Array(Wd).fill('.'));let tg=g;
  const S=SKH.S,set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<Wd&&y<Hd)tg[y][x]=c},cy=G-Math.round(27*S)-lift,ry=Math.round(18*S),rx=Math.round(V.rx*S),inC=(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
  /* a strand: from its root on the hairline, out and down the cranium's side, straight down to the floor, then dragged out behind */
  const strand=(h,a0,a1,layer)=>{const A=(a0+(a1-a0)*h.a)*Math.PI/180,c=h.lt?'H':'h';let x=cx+Math.sin(A)*rx*h.rr,y=cy-Math.cos(A)*ry*h.rr;const out=Math.sign(Math.sin(A))||1;
    for(let i=0;y<G-2;i++){const k=Math.max(0,1-(y-cy+ry)/(ry*1.7));x+=out*k*.7+Math.sin(i*.4+h.ph+sw*.9)*.35;y+=1;if(layer||!inC(x,y))set(x,y,c)}
    if(h.cut&&v!==4)return;/* some end short of the floor */
    const[tx,tz]=V.T,px=-tz,pz=tx;let fx=x,fy=G-1;for(let i=0;i<h.L*S;i++){const w=Math.sin(i*h.wf+h.ph+sw*.6)*.5,f=h.sp*.45;fx+=tx+px*(f+w);fy+=tz+pz*(f+w);if(i%9===8&&h.sp>.3)continue/* frayed */;set(fx,fy,c)}};
  /* behind the cranium */
  tg=B;SKH.str.forEach((h,i)=>{const r=V.roots[i%V.roots.length];if(!r[2])strand(h,r[0],r[1],0)});tg=g;
  /* the jaw: on the floor, under the face; lower teeth along its top; the hair over its back */
  if(V.jaw){const jx=cx+Math.round(V.jaw[0]*S),hw=V.jaw[1]*S,J0=G-Math.round(11*S),TB=Math.round(4*S);
    if(lift>0)for(let y=cy+Math.round(10*S);y<J0;y++)for(let x=jx-hw+2;x<=jx+hw-2;x++)set(x,y,'K')/* the dark of the open mouth */;
    for(let y=J0;y<=G;y++){const f=(y-J0)/(G-J0),w=hw*(1-f*.3)-(f>.7?((f-.7)/.3)**2*4*S:0);for(let x=Math.ceil(jx-w);x<=jx+w;x++){const d=x-cx;
      const ti=Math.floor((x-jx+60)/3),tl=Math.round(skTooth(ti,1)*S);set(x,y,v===3||V.hair(d/S,10)&&d/S<V.f-12?'h':y<J0+TB?((x-jx+60)%3===2||y<J0+TB-tl?'K':(y===J0+TB-tl?'b':'n')):skPit(x,y)||(y>G-2||Math.abs(x-cx-V.f*S)>11*S?'f':'F'))}}}
  /* the cranium: a bare dome, the scalp at its back */
  for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){if(!inC(x,y))continue;const dx=(x-cx)/S,dy=(y-cy)/S;/* in the view's own units */let c=skPit(x,y)||(Math.abs(dx-V.f)>14&&v<3?'f':'F');
    if(V.hair(dx,dy))c=((x-cx)*3+(y-cy)*2+400)%7===0?'H':'h';
    else{for(const[sx,sy,sw2,sh]of V.sock){const q=((dx-sx)/sw2)**2+((dy-sy)/sh)**2;if(q<=1)c='K';else if(q<1.6&&dy<sy-2)c='f'/* the brow */}
      if(V.nose&&dy>=5&&dy<=10&&Math.abs(dx-V.nose[0])<=V.nose[1]-(dy-5)*.3)c='K';
      if(V.teeth&&dy>=11&&dx>=V.teeth[0]&&dx<=V.teeth[1]){const tl=Math.round(skTooth(Math.floor((x-cx+60)/3),0)*S),k=y-cy-Math.round(11*S);c=(x-cx+60)%3===2||k>=tl?'K':k===tl-1?'n':'b'}/* broken teeth hanging from the gum */
      if(v<2&&((x-cx===Math.round((V.f-6+dy*.4)*S)&&dy>-17&&dy<-9)||(x-cx===Math.round((V.f+7-dy*.5)*S)&&dy>-15&&dy<-10)))c='K'/* cracks in the dome */}
    set(x,y,c)}
  /* the eyes, bulging out of the sockets on stalks of flesh (owner, Dec 11), glossy red balls */
  for(const[sx,sy,ox,oy,er]of(V.eye||[]).map(a=>a.map(q=>q*S))){const n=Math.ceil(Math.max(Math.abs(ox-sx),Math.abs(oy-sy)));for(let i=0;i<=n;i++){const q=n?i/n:0,x=cx+sx+(ox-sx)*q,y=cy+sy+(oy-sy)*q;set(x,y-1,'F');set(x,y,'F');set(x,y+1,'f');set(x,y+2,'p')}
    for(let y=-Math.ceil(er);y<=er;y++)for(let x=-Math.ceil(er);x<=er;x++){const d=Math.hypot(x,y);if(d>er+.2)continue;set(cx+ox+x,cy+oy+y,d>er-1.1?'K':x+y<-er*.6?(x+y<-er*.95&&d<er-1.4?'G':'E'):'e')}}
  /* a one-pixel black outline round the bone and the scalp; the loose strands go without, or they'd turn to a black mass */
  const o=g.map(rw=>rw.slice());for(let y=1;y<Hd-1;y++)for(let x=1;x<Wd-1;x++)if(g[y][x]==='.'&&(g[y][x+1]!=='.'||g[y][x-1]!=='.'||g[y+1][x]!=='.'||g[y-1][x]!=='.'))o[y][x]='K';
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++)if(o[y][x]==='.')o[y][x]=B[y][x];
  /* over the scalp */
  tg=o;SKH.str.forEach((h,i)=>{const r=V.roots[i%V.roots.length];if(r[2])strand(h,r[0],r[1],1)});
  return o.map(rw=>rw.join(''))}
/* which of the 8 facings: 0 S, 1 SE, 2 E, 3 NE, 4 N, and -1..-3 the mirrored SW, W, NW */
function skullDir(yaw){let k=Math.round(skWrap(yaw)/(Math.PI/4));if(k===-4)k=4;return k}
/* lit: the ghoul's rule (ghoulArt) on this grid; a mirrored view is drawn from its grid turned round */
function skullArt(k,lift,sw,base,rx,ry,warm){const key=k+'|'+lift+'|'+sw+'|'+base+'|'+rx+'|'+ry+'|'+warm;let cv=SKH.c.get(key);if(cv)return cv;if(SKH.c.size>600)SKH.c.clear();
  let G=skullGrid(Math.abs(k),lift,sw);if(k<0)G=G.map(r=>[...r].reverse().join(''));const Hd=G.length,Wd=G[0].length,at=(x,y)=>x<0||y<0||x>=Wd||y>=Hd?'.':G[y][x];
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
  const cv=skullArt(e.dir|0,e.lift|0,e.sw|0,L.base,L.rx,L.ry,L.warm);
  ctx.save();ctx.imageSmoothingEnabled=false;
  /* its contact shadow, under the jaw */ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(px,fy-u*2,u*23,u*4,0,0,6.283);ctx.fill();
  ctx.drawImage(cv,px-SKH.cx*u,fy-(SKH.G+2)*u,cv.width*u,cv.height*u);ctx.restore()}
function skullQueue(vis){for(const e of skulls)if(vis(e.x,e.y))draw.dq.push([depthRow(e.x,e.y),()=>drawSkullHead(e),e.x,e.y])}
/* the head's own motion: it turns round and round, a facing at a time; the cranium lifts off the jaw and slams down; the hair sways */
function skullUpdate(dt){for(const e of skulls){const T=t+(e.ph??(e.ph=Math.random()*6));
  if(e.studio&&STUDIO&&STUDIO.pause)continue;
  if(!e.face)e.yaw=(e.yaw||0)+dt*2.2;else e.yaw=Math.atan2(P.x-e.x,P.y-e.y);e.dir=skullDir(e.yaw);
  const c=(T*1.25)%1;e.lift=c<.08?5:c<.4?14:c<.46?5:0;/* a gape wide enough to take the player whole */e.sw=Math.floor(T*2.5)&1}}
