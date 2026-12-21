// THE STAG BEETLE MOUNT (key item, design bible: Gates and backtracking). A giant stag beetle you ride across the overworld: a long glossy
// black-brown back split down the middle, a broad shield behind the head, and two great curved pincers with rust-orange blades, each with a
// tooth on its inner edge. Moving, it shoves what's in its way aside; stopped, it grabs the one in front and crushes it. It won't go into mud
// or water. Built from parts like the salamander (pixel-model.js) and lit in palette steps like Worb; dull eyes (it isn't a bug that hunts you).
// For now one stands near the forest's start to try out: Action gets on and off.
piece('beetle-mount',{kind:'creature',label:'Stag beetle (mount)',studio:['beetle_mount'],drawnBy:'drawMount via mountQueue (creatures/beetle-mount.js)'});
let mounts=[];
const MT={SPD:1.6/* ridden, as fast as this times his walk */,REACH:1.25/* how far in front of its head it shoves and grabs, in tiles */,GRAB:.28/* the pincers open this long before they snap shut */,CRUSH:6/* the crush's damage: small things die, big ones are hurt but never killed */,SC:1/* art px as drawn: about as long as he is tall, pincers and all */,SEAT:.5/* how high he sits on its back, in tiles */,CUT:0/* art px of him below the saddle line hidden in its back (none: his legs straddle it) */,g:new Map(),c:new Map()};
const MT_RAMP={s:['#040303','#120c0a','#261a14','#382820']/* the shell: glossy black-brown */,j:['#040303','#120c0a','#22170f','#302218']/* the pincers' roots */,
  o:['#140604','#56200c','#8e3a14','#ae5220']/* the pincer blades: rust orange */,g:['#030303','#0c0a08','#1a130e','#221a12']/* the legs */,
  e:['#0a0806','#2a2010','#44361a','#44361a']/* the eyes: dull, it doesn't hunt you */,
  h:['#1a1410','#4e4338','#76685a','#8c7e6c']/* the gloss on the shell: a hard streak, no gradient */};
const MT_WALK=[0,1,0,3];/* as the salamander: still, a step, still, the other step */
/* the beetle in its own space (x forward, y to its right, z up, art px). pose: '' walking/still (fr the step), 'open' pincers wide (the grab's wind-up), 'grab' snapped shut */
function mtParts(pose,fr){const P=[],st=fr===1?1:fr===3?-1:0;
  /* the back: a long oval shell, a black seam down the middle */
  P.push({x:-3.6,y:0,z:4.2,a:7.4,b:8.2,c:4.8,m:'s',g:'b'});P.push({x:-4,y:0,z:4.3,a:6.7,b:.5,c:4.85,m:'K'});for(const s of[-1,1]){P.push({x:-1.6,y:s*3.6,z:8.3,a:3.4,b:.75,c:.5,m:'h'});P.push({x:-5.4,y:s*4.4,z:7.9,a:.9,b:.6,c:.5,m:'h'})}/* the gloss: a hard streak of light down each wing case */
  /* the shield behind the head: a little wider than the back, square-shouldered */
  P.push({x:5.4,y:0,z:4.4,a:3.2,b:8.8,c:3.6,m:'s',g:'p'});for(const s of[-1,1])P.push({x:5.8,y:s*8,z:4.4,a:2.2,b:1.6,c:2.8,m:'s',g:'p'});for(const s of[-1,1])P.push({x:5.6,y:s*3.4,z:7.7,a:1.1,b:1.8,c:.4,m:'h'});
  /* the head: wide and flat, eyes on its corners */
  P.push({x:10.2,y:0,z:4.2,a:3,b:7.2,c:3,m:'s',g:'h'});for(const s of[-1,1])P.push({x:10.8,y:s*7,z:5.2,a:1.3,b:1.3,c:1.3,m:'e'});
  /* the pincers: long antlers from the head's front corners, out and forward, curving in at the tips, a branch on the inner edge; black at the root and tip, rust orange along the blade */
  const op=pose==='open'?1:pose==='grab'?-1:0;
  for(const s of[-1,1]){let x=12.4,y=4.6,d=.7+op*.4;const n=14,L=11.5;for(let i=0;i<=n;i++){const q=i/n,w=1.6-q*.7;P.push({x,y:s*y,z:4.8+Math.sin(q*Math.PI)*1.6,a:1.2,b:w,c:w,m:q>.18&&q<.82?'o':'j',g:'m'+s});
      if(i===Math.round(n*.45)){/* the branch: a short tine pointing in and forward */let bx=x,by=y;for(let k=1;k<=4;k++){bx+=.95*Math.cos(-1.05);by+=.95*Math.sin(-1.05);P.push({x:bx,y:s*by,z:5.6,a:.8,b:.75,c:.7,m:'o',g:'m'+s})}}
      x+=Math.cos(d)*L/n;y+=Math.sin(d)*L/n;d-=(2-op*.15)/n}}
  /* six jointed legs, after the stag beetle's: a flat thigh out from under the body to a raised knee, a spiny shin down to the ground, a thin clawed
     foot; the front pair reach forward, the middle and hind pairs sweep back. Tripod steps */
  for(const[ax,ay,kx,ky,fx,fy,tx,ty,s0]of[[6,5.5,8.4,10,12,12,14.2,13.2,1],[0,6.4,1.4,10.8,-2.4,13.2,-4.4,14.2,-1],[-3,6,-4,10.2,-8.6,12.2,-11,12.8,1]])for(const s of[-1,1]){
    const ph=s*s0>0?st:-st,dx=ph*2.4,up=ph<0?1.2:0,kx2=kx+ph*1.1;
    const seg=(x0,y0,z0,x1,y1,z1,r,n,m)=>{for(let i=0;i<=n;i++){const q=i/n;P.push({x:x0+(x1-x0)*q,y:s*(y0+(y1-y0)*q),z:z0+(z1-z0)*q,a:r,b:r,c:r*.8,m:m||'g'})}};
    seg(ax,ay,3.2,kx2,ky,4.6,.95,4);/* the thigh */seg(kx2,ky,4.6,fx+dx,fy,.9+up,.7,4);/* the shin */seg(fx+dx,fy,.9+up,tx+dx,ty,.5+up,.45,3);/* the foot */
    for(const q of[.35,.7])P.push({x:kx2+(fx+dx-kx2)*q,y:s*(ky+(fy-ky)*q+.8),z:4.6+(.9+up-4.6)*q,a:.45,b:.45,c:.45,m:'g'})/* spines on the shin */}
  /* two short elbowed feelers */
  for(const s of[-1,1]){for(let i=0;i<3;i++)P.push({x:12+i*.9,y:s*(6.2+i*1.3),z:5.2+i*.3,a:.5,b:.5,c:.5,m:'g'});for(let i=1;i<3;i++)P.push({x:13.8+i*.9,y:s*(8.8-i*.2),z:5.8,a:.55,b:.55,c:.55,m:'g'})}
  const K=MT.SC;if(K!==1)for(const q of P){q.x*=K;q.y*=K;q.z*=K;q.a*=K;q.b*=K;q.c*=K}return P}
/* the sheet (art/mount.png, tools/art/bake.js): columns still, step, other step, pincers open, snapped shut; MT.code draws from the parts. The pincers' roots share the shell's shadow colour, so the sheet's key gives them a near twin */
const MT_COLS=[['',0],['',1],['',3],['open',0],['grab',0]],MT_KEY=sprKey({...MT_RAMP,j:[MT_RAMP.j[0],'#130c0a',MT_RAMP.j[2],MT_RAMP.j[3]]}),MT_SHEET=sprSheet(/*@PNG art/mount.png@*/,80,84,5,5,MT_KEY,()=>MT.c.clear());
function mtGrid(v,pose,fr){if(MT_SHEET.ready&&!MT.code){const q=MT_COLS.findIndex(c=>c[0]===pose&&c[1]===(fr|0));if(q>=0)return MT_SHEET.G[v*5+q]}const k=v+'|'+pose+'|'+fr;let G=MT.g.get(k);if(!G){G=pmGrid(mtParts(pose,fr),PM_ANG[v],80,84,40,44,{step:2});MT.g.set(k,G)}return G}
function mtArt(v,mir,pose,fr,L){const k=v+'|'+mir+'|'+pose+'|'+fr+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm+(MT.code?'|c':'');let c=MT.c.get(k);if(c)return c;if(MT.c.size>400)MT.c.clear();
  c=pmLit(mtGrid(v,pose,fr),MT_RAMP,L.base,mir?-L.rx:L.rx,L.ry,L.warm,{c:40,band:6},null,null,mir);MT.c.set(k,c);return c}
/* its place: ridden, it stands under him, its middle a little ahead of where he sits */
function mountAt(e){if(e.rider){const h=(P.d8??2)*Math.PI/4;e.h=h;e.x=P.x+Math.cos(h)*.15;e.y=P.y+Math.sin(h)*.15}return[e.x,e.y]}
/* where it's drawn: ridden on a tilted card, its middle is ahead of him the way the camera sees it (the card turns with free look: pmYaw) */
function mountSpot(e){if(!e.rider)return[e.x,e.y];const h=e.h-pmYaw();return[P.x+Math.cos(h)*.15,P.y+Math.sin(h)*.15]}
function drawMount(e){mountAt(e);if(NESA&&!drawMount.k){drawMount.k=1;try{nesKeep(()=>drawMount(e))}finally{drawMount.k=0}return}
  const[ex,ey]=mountSpot(e),u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(ex)-gx0)/u)*u,fy=gy0+Math.round((Y(ey)+u*4-gy0)/u)*u,f=pmFacing(e.h),v=Math.abs(f),mir=f<0;
  const pose=e.st==='open'||e.st==='grab'?e.st:'',fr=pose?0:MT_WALK[Math.floor(e.fr||0)&3],c=mtArt(v,mir,pose,fr,pmLight(e));
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,px-40*u,fy-44*u,c.width*u,c.height*u);ctx.restore()}
function mountQueue(vis){for(const e of mounts){if(e.rider)continue/* drawn with him: mountUnder */;if(vis(e.x,e.y,3))draw.dq.push([depthRow(e.x,e.y),()=>drawMount(e),e.x,e.y])}}
function mountUnder(){const e=mountRider();if(e){ctx.save();drawMount(e);if(mountBack())mountReins(e)/* from behind: his body hides his hands and the reins' ends */;ctx.restore()}}
/* seen from behind (as the camera sees him: tilted, his facing turns with free look) */
function mountBack(){const d=P.d8??2,k=((d-Math.round(pmYaw()/(Math.PI/4)))%8+8)%8;return[3,0,0,0,2,1,1,1][k]===1}
/* tilted, he and the beetle share one card: it, the reins from behind, him (drawHim), the reins in front, his own colours back */
function mountWith(drawHim){if(!mountRider())return drawHim();mountUnder();drawHim();mountOver()}
/* the reins: two thin leather straps from his mitts to the corners of its head, pixel by pixel on the art grid */
function mountReins(e){const u=Math.max(1,Math.round(TS/16)),lift=l1Lift(P.x,P.y)*TS,gx0=X(0),gy0=Y(0),sn=v=>Math.round(v/u)*u;
  let hx,hy;if(P._rein&&!mountBack()){hx=P._rein[0];hy=P._rein[1]-lift}else{hx=X(P.x);hy=Y(P.y)+u*6-lift-u*11}
  const h=e.h-pmYaw(),c=Math.cos(h),s=Math.sin(h),[ex,ey]=mountSpot(e);ctx.save();ctx.imageSmoothingEnabled=false;
  for(const sd of[-1,1]){const bx=ex+(c*10.4-s*sd*4.2)/16,by=ey+(s*10.4+c*sd*4.2)/16,tx=X(bx),ty=Y(by)+u*4-u*6.5,n=Math.max(2,Math.round(Math.hypot(tx-hx,ty-hy)/u));
    for(let i=0;i<=n;i++){const q=i/n,sag=Math.sin(q*Math.PI)*u*1.5,x=gx0+sn(hx+(tx-hx)*q-gx0),y=gy0+sn(hy+(ty-hy)*q+sag-gy0);ctx.fillStyle=i%3?'#7a4e2e':'#9a663a';ctx.fillRect(x,y,u,u)}}
  ctx.restore()}
/* in the saddle: his legs are hidden in its back, and he rides at its height */
function mountRider(){return mounts.find(e=>e.rider)||null}
/* the beetle's colours are kept from the palette pass (nesKeep): where he sits over it, his own pixels go back to the pass like the rest of him */
function mountOver(){const e=mountRider();if(e&&!mountBack()){ctx.save();nesKeep(()=>mountReins(e));ctx.restore()}if(!NESA||!CMK||!e||!draw.pRect||!draw.pa)return;const g=CMK.g,[x,y,w,h]=draw.pRect;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';g.drawImage(draw.pa,x,y,w,h);g.restore()}

/* ---- riding it ---- */
/* where it won't go: water (the forest's ponds, the crypt's flood) and the bog's soft mud; you get off and wade */
function mountNoGo(k){if(k<0||k>=N)return true;if(solid[k])return true;if(gard&&gard.wet&&gard.wet[k])return true;if(CRY&&CRY.d&&CRY.d[k])return true;return typeof bogSoft==='function'&&bogSoft(k)}
function mountTileAt(x,y){return Math.floor(x)+Math.floor(y+.2)*W}
/* after he moves: on its back, a step into water or mud is undone (sliding along the edge where it can) */
function mountKeepDry(ox,oy){if(!mountRider())return;if(mountHop(ox,oy))return;if(!mountNoGo(mountTileAt(P.x,P.y)))return;
  if(!mountNoGo(mountTileAt(P.x,oy))){P.y=oy;P.vy=0;return}if(!mountNoGo(mountTileAt(ox,P.y))){P.x=ox;P.vx=0;return}P.x=ox;P.y=oy;P.vx=P.vy=0}
/* it hops up a ledge's face a tile or two high (he can only walk up by the slopes and root steps): driving north into the face, it jumps to the top */
const MT_HOP=2;
function mountHop(ox,oy){if(!LDG||P.drop||P.vy>=-.5)return false;const a=Math.floor(ox)+Math.floor(oy)*W,b=Math.floor(P.x)+Math.floor(P.y)*W;if(a===b||ldgOk(a,b)>0)return false;
  const F=LDG.F,RP=LDG.RP;if(!F[b]||RP[b]||LDG.FH[b]>MT_HOP||b>a-W+1)return false;let k=b;while(k>=W&&F[k]&&!RP[k])k-=W;if(mountNoGo(k)||mountNoGo(k-W))return false;
  const h=LDG.FH[b],T=.22+.1*h;P.x=ox;P.y=oy;P.drop={x0:ox,y0:oy,dx:clamp(P.vx*.1,-.4,.4),y1:Math.floor(k/W)+.5,t:0,T,h:0};P.hop=P.hopT=T;P.vx=P.vy=0;sfx('whoosh');return true}
/* one stands near the forest's start, on dry ground, facing east */
function mountPlace(){const s=L1.start;if(!s)return;let best=null,bd=1e9;
  for(let dy=-6;dy<=6;dy++)for(let dx=-8;dx<=8;dx++){const x=Math.floor(s[0])+dx,y=Math.floor(s[1])+dy,d=Math.hypot(dx-3.5,dy);if(d>=bd||Math.hypot(dx,dy)<2.5)continue;
    let ok=true;for(let b=-1;b<=1&&ok;b++)for(let a=-2;a<=2&&ok;a++)if(mountNoGo(x+a+(y+b)*W))ok=false;if(ok){bd=d;best=[x+.5,y+.5]}}
  if(best)mounts.push({x:best[0],y:best[1],h:0,st:'',fr:0,k:0,cd:0})}
/* the action button: next to it, climb on; on it, get off */
function mountAct(on){const r=mountRider();if(on)return r?{k:'dismount',go:mountOff}:null;if(r)return null;
  let e=null,bd=1.5;for(const m of mounts){const d=Math.hypot(m.x-P.x,m.y-P.y);if(d<bd){bd=d;e=m}}return e?{k:'ride',go:()=>mountOn(e),x:e.x,y:e.y-.5}:null}
function mountOn(e){if(P.plank)return;e.rider=1;e.st='';e.k=0;P.x=e.x;P.y=e.y;P.vx=P.vy=0;P.d8=((Math.round(e.h/(Math.PI/4))%8)+8)%8;P.swordT=0;jets.length=0;sfx('thud')}
/* off to one side of it (whichever is clear and dry), it stays where it stood */
function mountOff(){const e=mountRider();if(!e)return;const h=e.h,sx=-Math.sin(h),sy=Math.cos(h),cx=Math.cos(h),cy=Math.sin(h);
  for(const[a,b]of[[1,0],[-1,0],[1,-.6],[-1,-.6],[0,-1.3]]){const x=e.x+sx*a*1.1+cx*b,y=e.y+sy*a*1.1+cy*b;if(!mountNoGo(mountTileAt(x,y))){e.rider=0;e.st='';e.fr=0;P.x=x;P.y=y;P.vx=P.vy=0;return}}}
/* the things it can shove or grab: [x, y, radius, kind of list, the thing] */
function mountFoes(){const L=[];for(const m of mites)if(!m.dead&&!(m.climb>0)&&!m.dig&&!m.fly)L.push([m.x,m.y,m.r||.2,'m',m]);
  for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die')L.push([g.x,g.y,.35,'g',g]);for(const f of foes)if(!f.dead)L.push([f.x,f.y,.35,'f',f]);
  for(const e of bogFoes())if(bogFoeLive(e)&&e.kind!=='dfly'&&e.kind!=='dfb'){const[x,y]=bogFoeAt(e);L.push([x,y,bogFoeR(e),'b',e])}return L}
/* each frame: moving, the pincers shove what's in its path aside; stopped, it opens them, then snaps shut on the one in front and crushes it */
function mountTick(dt){const e=mountRider();for(const m of mounts){if(m!==e){m.st='';m.fr=0}}if(!e)return;
  if(deathT>0||P.grabbed||P.fly){e.rider=0;e.st='';return}
  const sp=Math.hypot(P.vx,P.vy),c=Math.cos(e.h),s=Math.sin(e.h),hx=e.x+c*.8,hy=e.y+s*.8;e.cd=Math.max(0,(e.cd||0)-dt);
  e.fr=sp>.6?(P.walkPh||0)*4:0;
  if(sp>1.2){e.st='';e.k=0;for(const[x,y,r,kd,o]of mountFoes()){const dx=x-hx,dy=y-hy,al=dx*c+dy*s,pe=-dx*s+dy*c;if(al<-.9||al>MT.REACH||Math.abs(pe)>.9+r)continue;
      /* shoved to the side it's already on, out of the way */const sd=pe>=0?1:-1,push=Math.min(.9+r-Math.abs(pe),dt*sp*1.4)*sd,nx=o.x-s*push,ny=o.y+c*push;if(!solid[Math.floor(nx)+Math.floor(ny)*W]){o.x=nx;o.y=ny}if(kd==='m'&&o.vx!=null){o.vx-=s*sd*3;o.vy+=c*sd*3}}
    return}
  /* stopped */
  if(e.st==='grab'){e.k+=dt;if(e.k>.35){e.st='';e.k=0}return}
  let tgt=null,bd=1e9;for(const f of mountFoes()){const[x,y,r]=f,dx=x-hx,dy=y-hy,al=dx*c+dy*s,pe=Math.abs(-dx*s+dy*c);if(al<-.6||al>MT.REACH+r||pe>.7+r)continue;const d=Math.hypot(dx,dy);if(d<bd){bd=d;tgt=f}}
  if(e.st==='open'){e.k+=dt;if(e.k>=MT.GRAB){e.st='grab';e.k=0;e.cd=.5;sfx('hchomp');if(tgt)mountCrush(tgt);shake=Math.max(shake,.12)}return}
  if(tgt&&e.cd<=0){e.st='open';e.k=0}else e.st=''}
/* the crush: a small thing dies; a big one is hurt but never killed by it */
function mountCrush([x,y,r,kd,o]){const D=MT.CRUSH,keep=hp=>Math.max(0,Math.min(D,(hp||0)-1));
  if(kd==='m'){killMite(o);return}if(kd==='g')hurtGhoul(o,keep(o.hp));else if(kd==='f')hurtFoe(o,keep(o.hp));else if(kd==='b')hurtBogFoe(o,keep(o.hp));burst(x,y,8,'#8e3a14',3)}
