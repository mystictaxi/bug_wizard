// ---------- Skull chain (the flooded crypt's boss; owner's design, Dec 11) ----------
// A line of huge ghoul skulls with long scraggly black hair, each following the one ahead like a centipede. Every head turns round and round,
// snapping its jaw. Kill the lead head and the chain dies; kill a link behind it and the rest break loose, gliding over the floor at you.
// Mock-up stage: one head, in the studio only. Each skull is about 4 tiles across with its hair, twice the player's height, and sits on the floor
// (its jaw on the ground; the cranium lifts off it to bite and slams down), dragging thin scraggly hair out behind it (owner, Dec 11).
// A flat 2D sprite in 8 facings (owner: "an animated 2d sprite with 8 rotational sprites"): five drawn views, S, SE, E, NE and N, the other three
// mirrored. Each view is laid out by hand in flat shapes (the cranium, its sockets, nose and teeth, the jaw, the scalp and the strands), in two
// tones a material as the ghoul is, and lit by the ghoul's rule (a step down on the side away from the light, a rim on the outline toward it),
// in the ghoul's bone and hair colours, kept by the palette pass (nesKeep). Animated: the bite (the cranium lifted 0, 3 or 6 px) and the hair's sway (2 frames).
piece('skull_chain',{kind:'creature',bug:'skull_chain',label:'Skull chain (crypt boss), one head',studio:['skull_chain'],drawnBy:'drawSkullHead via skullQueue (creatures/undead/skull-chain.js)'});
let skulls=[];/* {x,y,yaw,dir,lift,studio} */
const SKH={W:120,H:110,cx:60,G:80/* the floor row under the jaw */,c:new Map(),
  ramp:{n:GHOUL.ramp.n,r:GHOUL.ramp.r,h:GHOUL.ramp.h},key:{n:['n',1],b:['n',2],r:['r',1],R:['r',2],h:['h',1],H:['h',2]},
  /* the five drawn views. f: the face's middle (px right of the cranium's), rx: the cranium's half width; sock: eye sockets [x,y,half w,half h];
     nose [x,half w]; teeth [from x, to x]; jaw [middle x, half width] or null; hair(dx,dy): scalp there; T: the way the hair trails over the floor
     (screen x,y: the floor's north is up the screen); roots: the hairline, as [from angle, to angle, layer] round the cranium (0 = top, + clockwise) */
  V:[{f:0,rx:21,sock:[[-9,-1,5.5,6.5],[9,-1,5.5,6.5]],nose:[0,2],teeth:[-13,13],jaw:[0,15],hair:(x,y)=>false,T:[0,-1],roots:[[-105,-40,0],[40,105,0]]},
     {f:7,rx:20,sock:[[-1,-1,5,6.5],[13,-1,3,6]],nose:[8,1.5],teeth:[-8,19],jaw:[6,13],hair:(x,y)=>x<-9+y*.25,T:[-.7,-.7],roots:[[-130,-20,1],[20,60,0]]},
     {f:13,rx:19,sock:[[12,-1,3.5,6]],nose:[18,1],teeth:[6,20],jaw:[10,9],hair:(x,y)=>x<(y>6?-5:1),T:[-1,0],roots:[[-160,-5,1],[5,35,0]]},
     {f:22,rx:20,sock:[],nose:null,teeth:null,jaw:[9,7],hair:(x,y)=>x<14-(y>4?4:0),T:[-.7,.7],roots:[[-170,110,1]]},
     {f:0,rx:21,sock:[],nose:null,teeth:null,jaw:null,hair:()=>true,T:[0,1],roots:[[-125,125,1]]}]};
/* the strands: each its own root, length and wave; seeded once */
SKH.str=(()=>{const o=[];let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<40;i++)o.push({a:R(),rr:.55+R()*.45,ph:R()*6.28,wf:.3+R()*.5,L:10+R()*26,sp:(R()-.5),lt:R()<.25,cut:R()<.3});return o})();
const skWrap=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
/* one view as a grid of materials: v 0..4 (S, SE, E, NE, N), lift (px the cranium is raised off the jaw), sw (the hair's sway frame) */
function skullGrid(v,lift,sw){const{W:Wd,H:Hd,cx,G}=SKH,V=SKH.V[v],g=Array.from({length:Hd},()=>Array(Wd).fill('.')),B=Array.from({length:Hd},()=>Array(Wd).fill('.'));let tg=g;
  const set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<Wd&&y<Hd)tg[y][x]=c},cy=G-27-lift,ry=18,rx=V.rx,inC=(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
  /* a strand: from its root on the hairline, out and down the cranium's side, straight down to the floor, then dragged out behind */
  const strand=(h,a0,a1,layer)=>{const A=(a0+(a1-a0)*h.a)*Math.PI/180,c=h.lt?'H':'h';let x=cx+Math.sin(A)*rx*h.rr,y=cy-Math.cos(A)*ry*h.rr;const out=Math.sign(Math.sin(A))||1;
    for(let i=0;y<G-2;i++){const k=Math.max(0,1-(y-cy+ry)/(ry*1.7));x+=out*k*.7+Math.sin(i*.4+h.ph+sw*.9)*.35;y+=1;if(layer||!inC(x,y))set(x,y,c)}
    if(h.cut&&v!==4)return;/* some end short of the floor */
    const[tx,tz]=V.T,px=-tz,pz=tx;let fx=x,fy=G-1;for(let i=0;i<h.L;i++){const w=Math.sin(i*h.wf+h.ph+sw*.6)*.5,f=h.sp*.45;fx+=tx+px*(f+w);fy+=tz+pz*(f+w);if(i%9===8&&h.sp>.3)continue/* frayed */;set(fx,fy,c)}};
  /* behind the cranium */
  tg=B;SKH.str.forEach((h,i)=>{const r=V.roots[i%V.roots.length];if(!r[2])strand(h,r[0],r[1],0)});tg=g;
  /* the jaw: on the floor, under the face; lower teeth along its top; the hair over its back */
  if(V.jaw){const[jx0,hw]=V.jaw,jx=cx+jx0,J0=G-11;
    if(lift>0)for(let y=cy+10;y<J0;y++)for(let x=jx-hw+2;x<=jx+hw-2;x++)set(x,y,'K')/* the dark of the open mouth */;
    for(let y=J0;y<=G;y++){const f=(y-J0)/(G-J0),w=hw*(1-f*.3)-(f>.7?((f-.7)/.3)**2*4:0);for(let x=Math.ceil(jx-w);x<=jx+w;x++){const d=x-cx;
      set(x,y,v===3||V.hair(d,10)&&d<V.f-12?'h':y<J0+3?((x-jx+30)%3===2?'K':'b'):y>G-2||Math.abs(x-(cx+V.f))>11?'n':'b')}}}
  /* the cranium: a bare dome, the scalp at its back */
  for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){if(!inC(x,y))continue;const dx=x-cx,dy=y-cy;let c=Math.abs(dx-V.f)>14&&v<3?'n':'b';
    if(V.hair(dx,dy))c=(dx*3+dy*2+40)%7===0?'H':'h';
    else{for(const[sx,sy,sw2,sh]of V.sock){const q=((dx-sx)/sw2)**2+((dy-sy)/sh)**2;if(q<=1)c=q<.12&&dy>sy?'R':'K';else if(q<1.6&&dy<sy-2)c='n'/* the brow */}
      if(V.nose&&dy>=5&&dy<=10&&Math.abs(dx-V.nose[0])<=V.nose[1]-(dy-5)*.3)c='K';
      if(V.teeth&&dy>=12&&dx>=V.teeth[0]&&dx<=V.teeth[1])c=dy>=15?'n':(dx+30)%3===2?'K':'b';
      if(v<2&&((dx===V.f-6+Math.round(dy*.4)&&dy>-17&&dy<-9)||(dx===V.f+7-Math.round(dy*.5)&&dy>-15&&dy<-10)))c='K'/* cracks in the dome */}
    set(x,y,c)}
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
  /* its contact shadow, under the jaw */ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(px,fy-u*2,u*17,u*3,0,0,6.283);ctx.fill();
  ctx.drawImage(cv,px-SKH.cx*u,fy-(SKH.G+2)*u,cv.width*u,cv.height*u);ctx.restore()}
function skullQueue(vis){for(const e of skulls)if(vis(e.x,e.y))draw.dq.push([depthRow(e.x,e.y),()=>drawSkullHead(e),e.x,e.y])}
/* the head's own motion: it turns round and round, a facing at a time; the cranium lifts off the jaw and slams down; the hair sways */
function skullUpdate(dt){for(const e of skulls){const T=t+(e.ph??(e.ph=Math.random()*6));
  if(e.studio&&STUDIO&&STUDIO.pause)continue;
  if(!e.face)e.yaw=(e.yaw||0)+dt*2.2;else e.yaw=Math.atan2(P.x-e.x,P.y-e.y);e.dir=skullDir(e.yaw);
  const c=(T*1.25)%1;e.lift=c<.1?3:c<.4?6:c<.46?3:0;e.sw=Math.floor(T*2.5)&1}}
