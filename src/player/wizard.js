// THE WIZARD: the new player as Gage drew him (Dec 20): blue hood and cloak, lavender beard, a pack on his back, the magic torch in his
// left hand; with the sword out the torch rides in a ring on the side of the pack, still lit. His body is a hand-editable sheet
// (art/wiz.png, rules in art/README.md) painted only in flat key colours; the game lights it: the torch's ball (the sheet's orange
// pixels, wherever they are in a frame) is his own light, near pixels a step up, far ones stepping down in a world-fixed dither, a warm
// rim on the outline toward it (never along his feet); the room's lights add their step and rim as they do for every character.
// From behind he is a black silhouette, the torch rimming it, as the player always was. The sword is the exterminator's own blade and
// swing (drawPlayer's blade and swing pose), drawn over or under him. On trial: #wizard (or the studio's wizard subject); not the player yet.
piece('wizard',{kind:'char',label:'Wizard (the player)',studio:['wizard','wizard_bare'],asPlayer:1/* the studio drives him as the player */,play:'wizard'/* the studio's Play as him: the game with #wizard */,
  drawnBy:'wizPlayer from drawPlayerLit (player/wizard.js), with #wizard or the studio subject'});
/* ramps [deep, shadow, lit, lit+]: steps 1 and 2 are the sheet's key colours (tools/art/draft-wizard.py KEY) */
const WZ_RAMP={C:['#08121a','#142b36','#2f4d6c','#41678e']/* hood and cloak */,L:['#1e120b','#3f271b','#654332','#835a44']/* pack, hands, boots */,
  B:['#2c2348','#6b5a9c','#a890d0','#c2acea']/* beard and nose */,E:['#161226','#2e2747','#544680','#6b5a9c']/* eyes and brow */,
  W:['#121214','#3a3a40','#5e5e66','#7c7c84']/* the torch's handle: stone, grey against his brown hand */},WZ_KEEP={O:'#d06a50'}/* the torch's ball: the flame stands on it */;
const WZ_W=64,WZ_H=56,WZ_OX=32,WZ_FOOT=51/* the cell's middle and the row under his boots */;
const WZ_COLS=['idle','walk0','walk1','walk2','walk3','walk4','walk5','walk6','walk7','cast0','cast1','sword','swalk0','swalk1','swalk2','swalk3','swalk4','swalk5','swalk6','swalk7','cwalk0','cwalk1','cwalk2','cwalk3','cwalk4','cwalk5','cwalk6','cwalk7'/* casting on the move: torch held out, legs walking */];
const WZ={c:new Map()},WZ_KEY=sprKey(WZ_RAMP,WZ_KEEP),WZ_SHEET=sprSheet(/*@PNG art/wiz.png@*/,WZ_W,WZ_H,8,WZ_COLS.length,WZ_KEY,()=>WZ.c.clear());
/* rows are the eight facings in the game's order (P.d8: E, SE, S, SW, W, NW, N, NE), none mirrored, so the torch stays in his left hand; 5-7 are his back */
/* nothing equipped (no torch, no sword in their gear slots): his hands in his sleeves, standing or walking (art/wiz-bare.png). The studio's subject wizard_bare, #bare in the game, or the torch out of its gear slot; with the sword out of its slot no blade is drawn */
const WZ_BCOLS=WZ_COLS.slice(0,9),WZ_BARE=sprSheet(/*@PNG art/wiz-bare.png@*/,WZ_W,WZ_H,8,WZ_BCOLS.length,WZ_KEY,()=>WZ.c.clear()),WZ_BAREH=/(^|[#&])bare\b/.test(location.hash),WZNONE=()=>STUDIO?STUDIO.subj==='wizard_bare':WZ_BAREH,WZG=k=>typeof gearOn==='undefined'||gearOn(k)/* the gear slots (player/gear.js): is it equipped */,WZ_NOTORCH=()=>WZNONE()||SHIELDON()||!WZG('torch'),WZ_NOSWORD=()=>WZNONE()||!WZG('sword');
function wizGrid(d8,col){if(WZ_NOTORCH()){if(!WZ_BARE.ready)return null;const m=/walk(\d)/.exec(col),q=m?1+ +m[1]:0;return WZ_BARE.G[d8*WZ_BCOLS.length+q]}if(!WZ_SHEET.ready)return null;const q=WZ_COLS.indexOf(col);return WZ_SHEET.G[d8*WZ_COLS.length+(q<0?0:q)]}
/* the torch's ball in a frame: the middle of its orange pixels and its top row (cell px), or null */
function wizBall(G){if(G.ball!==undefined)return G.ball;let n=0,x=0,y=0,t=1e9;for(let i=0;i<G.M.length;i++)if(G.M[i]==='O'){n++;x+=i%G.W;y+=i/G.W|0;t=Math.min(t,i/G.W|0)}return G.ball=n?[x/n+.5,y/n+.5,t]:null}
/* lit by the torch at the ball (a point light: steps by distance, dithered between them) and the room (L, as worbLight gives it) */
function wizLit(G,L,back){const c=document.createElement('canvas');c.width=G.W;c.height=G.H;const g=c.getContext('2d'),at=(x,y)=>x<0||y<0||x>=G.W||y>=G.H?'':G.M[x+y*G.W],b=wizBall(G),feet=WZ_FOOT-2/* the boots: never rimmed; the hem's tatters above them are */;
  for(let y=0;y<G.H;y++)for(let x=0;x<G.W;x++){const m=G.M[x+y*G.W];if(!m)continue;let col;const dx=b?b[0]-x-.5:0,dy=b?b[1]-y-.5:0,d=b?Math.hypot(dx,dy):99;
    if(WZ_KEEP[m])col=WZ_KEEP[m];
    else if(m==='K'){col='#000000';/* black stays black; only a rim sits on the outline, toward a light with open air beyond, and never along his feet */
      const rx=d?(Math.abs(dx)>d*.38?Math.sign(dx):0):0,ry=d?(Math.abs(dy)>d*.38?Math.sign(dy):0):0;
      if(y<feet){if(back&&b&&(!at(x-1,y)||!at(x+1,y)||!at(x,y-1)))col='#d06a50'/* from behind: his torch rims the whole silhouette */;
        else if(b&&d<16&&(rx||ry)&&!at(x+rx,y+ry)&&at(x-rx,y-ry))col='#d06a50';else if(L.base>-9&&(L.rx||L.ry)&&ry>=0&&!at(x+L.rx,y+L.ry)&&at(x-L.rx,y-L.ry))col=L.warm?'#d06a50':'#806bb8'}
      if(back&&col==='#000000'&&y>=WZ_FOOT-WZ_HEMB&&(!at(x-1,y)||!at(x+1,y)||!at(x,y+1)||!at(x,y-1)))col='#121a50'/* from behind, under the torch's rim: the cloak's foot and his boots outlined in the forest centipede's dark blue */}
    else{const R=WZ_RAMP[m];if(!R)continue;const v=d+(PM_BAY[(x&3)+(y&3)*4]/16-.5)*4,tb=!b?-9:v<7?1:v<19?0:v<30?-1:-2;
      let rb=L.base;if(rb>-9&&L.rx&&(x-WZ_OX)*L.rx<-4)rb-=1;const s=G.S[x+y*G.W]+Math.max(tb,rb);col=back&&!wizNear(x,y,back)?wizPackRim(m,x,y,at,b,dx,d)/* from behind he is a black silhouette */:s<0?R[0]:R[Math.min(3,s)]}
    g.fillStyle=col;g.fillRect(x,y,1,1)}
  return c}
/* back: 0 facing us, 1 straight from behind (all silhouette), -1/2 the back diagonals NW/NE: the side he's turned toward keeps its colour, fading into the silhouette across his back (dithered) */
function wizNear(x,y,back){if(back===1||!back)return false;const s=back===2?1:-1,v=(x-WZ_OX)*s+(PM_BAY[(x&3)+(y&3)*4]/16-.5)*6;return v>3}
/* from behind: the torch beside him catches the pack's near edge and its top lip a little, fading with distance (as the old tank did) */
function wizPackRim(m,x,y,at,b,dx,d){if(m!=='L'||!b)return'#000000';const near=dx&&at(x+Math.sign(dx),y)!=='L',top=at(x,y-1)!=='L';if(!near&&!top)return'#000000';const k=(near?1:.6)*(1-d/24);return k>.55?'#d06a50':k>.25?'#7a3426':'#000000'}
function wizArt(d8,col,L){const k=(WZ_NOTORCH()?'b|':'')+d8+'|'+col+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=WZ.c.get(k);if(c)return c;const G=wizGrid(d8,col);if(!G)return null;if(WZ.c.size>400)WZ.c.clear();c=wizLit(G,L,d8===6?1:d8===5?-1:d8===7?2:0);WZ.c.set(k,c);return c}
/* hurt: every pixel to a red of its own brightness, black kept, as the player flashes */
function wizRed(c){const r=document.createElement('canvas');r.width=c.width;r.height=c.height;const g=r.getContext('2d');g.drawImage(c,0,0);const id=g.getImageData(0,0,r.width,r.height),D=id.data,RS=[[136,20,0],[216,40,0],[248,120,88]];
  for(let i=0;i<D.length;i+=4){if(!D[i+3])continue;const l=D[i]*.3+D[i+1]*.59+D[i+2]*.11;if(l<28)continue;const q=RS[l<70?0:l<140?1:2];D[i]=q[0];D[i+1]=q[1];D[i+2]=q[2]}g.putImageData(id,0,0);return r}
/* the wizard is the player; #exterminator (or another trial hero's flag) brings back the old one */
const WIZP=!/(^|[#&])(exterminator|worb|grape|knight|oldman|oldhero|masked)\b/.test(location.hash),WIZ=()=>STUDIO?STUDIO.subj==='wizard'||STUDIO.subj==='wizard_bare'||STUDIO.subj==='wizard_shield'||STUDIO.subj==='player':WIZP;
/* the frame for what the player is doing: walking (P.walkPh, as the exterminator's legs), casting, the sword out */
/* torch and sword in hand together (Gage, Dec 20): no switching; the auto fight picks by distance (blade reach: the sword; farther, in the fire's range: the torch); Q/mouse casts by hand, Tab/middle mouse/the pad's X swings by hand, the pad's Y casts */
const BOTH=()=>WIZ(),FLM=()=>BOTH()?gearOn('torch'):!SWD()/* the fire in hand */,NOFL=g=>!FLM()||BOTH()&&SWD()&&!!g&&!g.manual&&Math.hypot(g.x-P.x,g.y-P.y)<swordR()-.2/* the auto fight leaves what's in blade reach to the sword */;
/* the wind on him: the hood leans with it (rows above his shoulders, the point most: the plants' lean, wind-sway.js), the hem's foot slides with it; boots and body stay put. One copy per whole-pixel pose */
function wizWind(c,b,up){if(!c)return c;const hd=Math.round(b*WZ_WH),hm=Math.round(b*WZ_WM);if(!hd&&!hm&&!up)return c;const C=c._wz||(c._wz={}),k=hd+','+hm+','+(up?1:0);if(C[k])return C[k];
  const h0=swaySpr(c,hd/WZ_WH,{root:WZ_FOOT-19,amp:WZ_WH,curve:1.4}),o=document.createElement('canvas');o.width=c.width;o.height=c.height;const g=o.getContext('2d'),y0=WZ_FOOT-8,y1=WZ_FOOT-2;
  g.drawImage(h0,0,0,c.width,y0,0,0,c.width,y0);g.drawImage(h0,0,y1,c.width,c.height-y1,0,y1,c.width,c.height-y1);for(let y=y0;y<y1;y++){const dx=Math.round(hm*(y-y0+1)/(y1-y0));g.drawImage(h0,0,y,c.width,1,dx,y,c.width,1)}
  if(up){/* talking: the hood above his face hops a pixel with the words */const r=WZ_FOOT-22;g.drawImage(o,0,0,c.width,r,0,-1,c.width,r)}return C[k]=o}
/* is he speaking a line now (the cart ride's 'you' lines, while they type out) */
function wizTalk(){const L=typeof RIDE!=='undefined'&&RIDE&&rideLine();return!!(L&&L.who==='you'&&RIDE.tp<L.text.length)}
/* his sword at rest, in his right hand, in every facing: [hand x, y from his soles in art px, the blade's angle, behind him]. Up and leaned back like the exterminator's; from behind it shows past his right shoulder */
const WZ_RS={0:[2,-10,-2.0,0],1:[-3,-10,-2.05,0],2:[-7,-9,-2.1,0],3:[-11,-12,-1.1,1,1]/* turned toward us on his left: his sword hand at his side, the blade leaning back behind him (only hand and guard show) */,4:[-7,-13,-1.75,1]/* facing left: behind him, upright, its tip over the front of his hood */,5:null/* turned away on his left: his sword hand is the far one, hidden by him */,6:[9,-13,-1.25,1],7:[11,-9,-1.75,0]/* turned away on his right: the near hand, out at his side past his outline, the blade nearly upright */}/* the diagonals half way between their neighbours: the sword moves round him as he turns */,WZ_HAND={1:-3,2:-6,3:-3,5:3,6:6,7:3}/* the swing's hands, art px off his middle: his right hand, not the exterminator's two-handed grip */,WZ_BOB=[0,1,1,1,0,1,1,1]/* the walk's bob (the sheet's BOB) */,WZ_PACK=[-1,1,0,0,-1,1,0,0]/* what he carries lags it (the sheet's PACK): pack, torch hand, sword hand */;
/* the resting blade, in the exterminator's colours: pommel, a leather grip, a crossguard, the blade 2 px wide narrowing to a point, a 1 px black outline */
/* the blade is drawn as it is (kept from the palette pass), so it must dim itself: lit by the torch in his hand, else only by other flames near him */
function wizBladeTone(c){let q=gearOn('torch')?1:0;if(!q)for(const l of lastLs||[]){if(l[2]<1.5||l[3]<.2)continue;const d=Math.hypot(P.x-l[0],P.y-l[1]);if(d<l[2])q=Math.max(q,l[3]*(1-d/l[2])*1.4)}const s=q>.45?0:q>.15?1:2;return s?({'#bcbcbc':['','#787878','#444444'],'#787878':['','#4c4c4c','#2c2c2c'],'#7c7c7c':['','#4c4c4c','#2c2c2c']}[c]||[c,c,c])[s]:c}
function wizRestSword(hx,hy,a,u,hilt){const c=Math.cos(a),sn=Math.sin(a),BL=15+3*MOD('blade'),pt=k=>[hx+Math.round(c*k)*u,hy+Math.round(sn*k)*u],nx=-sn,ny=c,PX=[],up=Math.abs(sn)>=Math.abs(c)*.6,ox=up?u:0,oy=up?0:u;
  for(let k=-7;k<=(hilt?1:BL);k+=.5){const[x,y]=pt(k);if(k<1){PX.push([x,y,k<-6.5?'#bcbcbc':'#787878']);continue}if(k>=BL-1.5){PX.push([x,y,'#7c7c7c']);continue}PX.push([x,y,'#bcbcbc'],[x+ox,y+oy,k<BL-4?'#787878':'#bcbcbc'])}
  for(const q of[-3,-2,-1,0,1,2,3]){PX.push([hx+Math.round(c*.5+nx*q)*u,hy+Math.round(sn*.5+ny*q)*u,Math.abs(q)<2?'#bcbcbc':'#787878'])/* the guard: bright metal, so the torch catches it */}
  {const[gx,gy]=pt(-2.5)/* right under the guard: the guard sits on his hand */;for(const[a,b2,c3]of WZ_GLOVE)PX.push([gx+a*u,gy+b2*u,c3])}/* his hand round the grip: a brown ball */
  nesKeep(()=>{for(const[x,y]of PX){ctx.fillStyle='#000000';ctx.fillRect(x-u,y-u,u*3,u*3)}for(const[x,y,c2]of PX){ctx.fillStyle=wizBladeTone(c2);ctx.fillRect(x,y,u,u)}})}
/* a hand: a 4 px brown ball, darker underneath (its black outline comes with the sword's) */
const WZ_GLOVE=[[-1,-2,'#7d5a44'],[0,-2,'#7d5a44'],[-2,-1,'#7d5a44'],[-1,-1,'#7d5a44'],[0,-1,'#7d5a44'],[1,-1,'#654332'],[-2,0,'#7d5a44'],[-1,0,'#654332'],[0,0,'#654332'],[1,0,'#654332'],[-1,1,'#3f271b'],[0,1,'#3f271b']];
const WZ_WH=3/* art px the hood's point moves in a full gust */,WZ_WM=2/* and the hem's foot */,WZ_HEMB=8/* art px up from his soles that the back view outlines in dark blue */;
function wizPlayerCol(moving){const fire=P.pose==='fire'||jets.length>0||FJ.on>0,sw=SWD();
  const f8=Math.floor((P.walkPh||0)*8)%8;
  if(fire&&(!sw||BOTH())){if(P._wzF==null)P._wzF=t;return moving?'cwalk'+f8/* walking while he casts: the legs keep going */:t-P._wzF<.12?'cast0':'cast1'}P._wzF=null;return moving?(sw?'swalk':'walk')+f8:sw?'sword':'idle'}
/* the exterminator's sword, as he swings it: drawPlayer is run onto a scrap canvas for its blade (P._swd) and the lean of the swing */
function wizSword(){const sv=ctx,sc=wizSword.c||(wizSword.c=document.createElement('canvas').getContext('2d'));ctx=sc;try{drawPlayerK()}finally{ctx=sv}return P._swd}
function wizPlayer(){if(window.NOPW||draw.eyeIn||P.cocoon||P.eaten||(PUBM&&PUB&&PUB.hideP))return;
  const sw=SWD()&&!WZ_NOSWORD()?wizSword():null,moving=Math.hypot(P.vx,P.vy)>.6&&!P.glue&&!(P.webbed>0)&&!P.snare;plFacing(moving,jets.length>0||P.swordT>0||guardUp());
  const d8=P.d8??2,col=wizPlayerCol(moving),u=Math.max(1,Math.round(TS/16)),lift=l1Lift(P.x,P.y)*TS,red=P.hurtT>t&&Math.floor(t*20)%2,hop=P.hop>0?Math.round(Math.sin(P.hop/(P.hopT||.3)*Math.PI)*5):0/* the exterminator's hop (stepping stones, ledges): up to 5 art px */;
  let lx=0,ly=0;if(sw&&P.swordT>0){/* the exterminator's lean through a swing: back into the wind-up, down and into the cut */const K=swingPose(1-P.swordT/(P.swDur||SW_DUR)),F=P.face??0,SL=(K.cut>.9?1:K.cut>0?2:K.raise>=1?-1:0)*(F>=2?1.5:1);lx=Math.round(Math.cos(P.swA)*SL);ly=(F<2?Math.round(Math.sin(P.swA)*SL*.5):0)+(K.cut>0?1:K.raise>=1?-1:0)}
  if(!(P.wd>.5)&&!mountRider()){/* a dark contact shadow under his boots */ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(X(P.x),Y(P.y)+u*6-lift,u*5,u*1.5,0,0,6.283);ctx.fill()}
  const blade=()=>{ctx.save();ctx.translate((WZ_HAND[d8]||0)*u,-lift);nesKeep(sw.fn);ctx.restore()},smear=()=>{ctx.save();ctx.translate((WZ_HAND[d8]||0)*u,-lift);nesKeep(drawSwordFx);ctx.restore()}/* the swing's speed lines go with the blade: behind him when it is */,rest=!(P.swordT>0)/* at rest: his own pose in every facing (wizRestSword), in his right hand */,rs=rest&&sw?WZ_RS[d8]:null,restBlade=hilt=>{const gx=X(0),gy=Y(0),mx=gx+Math.round((X(P.x)-gx)/u)*u,my=gy+Math.round((Y(P.y)+u*6-lift-gy)/u)*u-hop*u;const wm=/walk(\d)/.exec(col),f=wm?+wm[1]:-1,wb2=f<0?0:WZ_BOB[f]-WZ_PACK[f]/* up with his body as he steps, and the same little lag as his pack and torch hand */;wizRestSword(mx+rs[0]*u,my+(rs[1]-wb2)*u,rs[2],u,hilt)},bk=sw&&!rest&&(d8===4||d8!==0&&(sw.back||d8>=5))/* side on: facing left his sword hand is the far one (always behind him), facing right the near one (always in front) *//* from behind the sword is on his far side all through the swing: it shows past his outline, never across his back */;if(rs&&rs[3])restBlade();if(bk){if(P.swordT>0)smear();blade()}
  const wb=gard?swayBend(P.x,P.y,7)*WIND_SWAY.wind:0/* outdoors the wind takes his hood, his hem and the torch's flame */,G=wizGrid(d8,col),RL=wizRoom(),SH=G&&shieldLayer(d8,RL)/* the shield on his left arm, or held out (player/shield.js) */,c0=G&&wizWind(wizArt(d8,col,RL),wb,wizTalk()&&Math.floor(t*9)%2),c1=c0&&red?wizRed(c0):c0,wd=plWade();P._pilot=P._wizL=P._wizB=null;
  if(c1){const gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(P.x)-gx0)/u)*u+lx*u,fy=gy0+Math.round((Y(P.y)+u*6-lift-gy0)/u)*u+(ly-hop)*u,ox=px-WZ_OX*u,oy=fy-WZ_FOOT*u,cell=(c,dx,dy)=>{const oy2=oy+dy*u;if(wd>.08){/* wading: cut off at the waterline, the way the player always was (wadeCut) */const w2=wizRed.w||(wizRed.w=document.createElement('canvas'));w2.width=c.width;w2.height=c.height;const g2=w2.getContext('2d');g2.drawImage(c,0,0);wadeCut([g2],Math.round((pWaterY(wd)-lift-oy2)/u),w2.width,w2.height,ox,1);c=w2}
      nesKeep(()=>{ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,ox+dx*u,oy2,WZ_W*u,WZ_H*u);ctx.restore()})/* drawn as lit: the palette pass keeps him */},
      sf=/walk(\d)/.exec(col),sb=sf?WZ_BOB[+sf[1]]-WZ_PACK[+sf[1]]:0,shield=()=>cell(red?wizRed(SH.c):SH.c,SH.kx,SH.ky-sb)/* it bobs with his step like his sword */;
    const b=wizBall(G),fire=()=>{if(b&&!(FJ.on>0))torchFire(ox+b[0]*u,oy+b[2]*u,Math.max(-1.6,Math.min(1.6,(moving?-Math.sign(P.vx||0):0)+wb*1.2)))}/* the flame stands on the ball */,far=d8===0&&!/cast|cwalk/.test(col)/* facing right the torch is in his far hand, behind him: so is its flame */;if(far)fire();if(SH&&SH.behind)shield();cell(c1,0,0);if(SH&&!SH.behind)shield();
    if(b){const bx=ox+b[0]*u,by=oy+b[2]*u;P._pilot=[bx,by];P._wizL=[P.x+(b[0]-WZ_OX+lx)/16,P.y-(WZ_FOOT-b[1])/16];P._wizB={x:P.x+(b[0]-WZ_OX+lx)/16,h:(WZ_FOOT-b[1]+hop)/16/* from the ball's middle, where the torch's flame sits on it: the stream rises as it goes, so leaving from the flame's top read too high */,front:d8>=1&&d8<=3}/* the ball's top, in tiles: where the fire leaves */;if(!far)fire()}}
  if(sw&&!bk&&!rest)blade();if(rs&&!rs[3])restBlade();if(rs&&rs[4])restBlade(1)/* the blade behind him, his hand and the guard in front */;if(sw&&P.swordT>0&&!bk)smear()/* the swing's smear */
  if(FJ_OVER())fjDraw(FJ_ME)/* his torch held out in front of him: the fire leaving it, in his own row, goes on over him, not behind */
  if(P.dieA!=null&&P.dieA>.3)drawDeathPile(X(P.x),Y(P.y)+u*6-lift,P.dieA-.3)}
/* the room's light on him, leaving out his own torch (LX, LY): that one is lit from the ball, pixel by pixel */
function wizRoom(){const sv=lastLs;lastLs=sv.filter(l=>Math.abs(l[0]-LX)>.05||Math.abs(l[1]-LY)>.05);try{return worbLight(P.x,P.y,P)}finally{lastLs=sv}}
