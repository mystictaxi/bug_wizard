// THE WIZARD: the new player as Gage drew him (Dec 20): blue hood and cloak, lavender beard, a pack on his back, the magic torch in his
// left hand; with the sword out the torch rides in a ring on the side of the pack, still lit. His body is a hand-editable sheet
// (art/wiz.png, rules in art/README.md) painted only in flat key colours; the game lights it: the torch's ball (the sheet's orange
// pixels, wherever they are in a frame) is his own light, near pixels a step up, far ones stepping down in a world-fixed dither, a warm
// rim on the outline toward it (never along his feet); the room's lights add their step and rim as they do for every character.
// From behind he is a black silhouette, the torch rimming it, as the player always was. The sword is the exterminator's own blade and
// swing (drawPlayer's blade and swing pose), drawn over or under him. On trial: #wizard (or the studio's wizard subject); not the player yet.
piece('wizard',{kind:'char',label:'Wizard (the player)',studio:['wizard'],asPlayer:1/* the studio drives him as the player */,play:'wizard'/* the studio's Play as him: the game with #wizard */,
  drawnBy:'wizPlayer from drawPlayerLit (player/wizard.js), with #wizard or the studio subject'});
/* ramps [deep, shadow, lit, lit+]: steps 1 and 2 are the sheet's key colours (tools/art/draft-wizard.py KEY) */
const WZ_RAMP={C:['#08121a','#142b36','#2f4d6c','#41678e']/* hood and cloak */,L:['#1e120b','#3f271b','#654332','#835a44']/* pack, hands, boots */,
  B:['#2c2348','#6b5a9c','#a890d0','#c2acea']/* beard and nose */,E:['#161226','#2e2747','#544680','#6b5a9c']/* eyes and brow */,
  W:['#140d08','#3e2a1c','#6b4a30','#8a6440']/* the torch's handle */},WZ_KEEP={O:'#d06a50'}/* the torch's ball: the flame stands on it */;
const WZ_W=64,WZ_H=56,WZ_OX=32,WZ_FOOT=51/* the cell's middle and the row under his boots */;
const WZ_COLS=['idle','walk0','walk1','walk2','walk3','walk4','walk5','walk6','walk7','cast0','cast1','sword','swalk0','swalk1','swalk2','swalk3','swalk4','swalk5','swalk6','swalk7'];
const WZ={c:new Map()},WZ_KEY=sprKey(WZ_RAMP,WZ_KEEP),WZ_SHEET=sprSheet(/*@PNG art/wiz.png@*/,WZ_W,WZ_H,8,WZ_COLS.length,WZ_KEY,()=>WZ.c.clear());
/* rows are the eight facings in the game's order (P.d8: E, SE, S, SW, W, NW, N, NE), none mirrored, so the torch stays in his left hand; 5-7 are his back */
function wizGrid(d8,col){if(!WZ_SHEET.ready)return null;const q=WZ_COLS.indexOf(col);return WZ_SHEET.G[d8*WZ_COLS.length+(q<0?0:q)]}
/* the torch's ball in a frame: the middle of its orange pixels and its top row (cell px), or null */
function wizBall(G){if(G.ball!==undefined)return G.ball;let n=0,x=0,y=0,t=1e9;for(let i=0;i<G.M.length;i++)if(G.M[i]==='O'){n++;x+=i%G.W;y+=i/G.W|0;t=Math.min(t,i/G.W|0)}return G.ball=n?[x/n+.5,y/n+.5,t]:null}
/* lit by the torch at the ball (a point light: steps by distance, dithered between them) and the room (L, as worbLight gives it) */
function wizLit(G,L,back){const c=document.createElement('canvas');c.width=G.W;c.height=G.H;const g=c.getContext('2d'),at=(x,y)=>x<0||y<0||x>=G.W||y>=G.H?'':G.M[x+y*G.W],b=wizBall(G),feet=WZ_FOOT-2/* the boots: never rimmed; the hem's tatters above them are */;
  for(let y=0;y<G.H;y++)for(let x=0;x<G.W;x++){const m=G.M[x+y*G.W];if(!m)continue;let col;const dx=b?b[0]-x-.5:0,dy=b?b[1]-y-.5:0,d=b?Math.hypot(dx,dy):99;
    if(WZ_KEEP[m])col=WZ_KEEP[m];
    else if(m==='K'){col='#000000';/* black stays black; only a rim sits on the outline, toward a light with open air beyond, and never along his feet */
      const rx=d?(Math.abs(dx)>d*.38?Math.sign(dx):0):0,ry=d?(Math.abs(dy)>d*.38?Math.sign(dy):0):0;
      if(y<feet){if(back&&b&&(!at(x-1,y)||!at(x+1,y)||!at(x,y-1)))col='#d06a50'/* from behind: his torch rims the whole silhouette */;
        else if(b&&d<16&&(rx||ry)&&!at(x+rx,y+ry)&&at(x-rx,y-ry))col='#d06a50';else if(L.base>-9&&(L.rx||L.ry)&&ry>=0&&!at(x+L.rx,y+L.ry)&&at(x-L.rx,y-L.ry))col=L.warm?'#d06a50':'#806bb8'}}
    else{const R=WZ_RAMP[m];if(!R)continue;const v=d+(PM_BAY[(x&3)+(y&3)*4]/16-.5)*4,tb=!b?-9:v<7?1:v<19?0:v<30?-1:-2;
      let rb=L.base;if(rb>-9&&L.rx&&(x-WZ_OX)*L.rx<-4)rb-=1;const s=G.S[x+y*G.W]+Math.max(tb,rb);col=back?wizPackRim(m,x,y,at,b,dx,d)/* from behind he is a black silhouette */:s<0?R[0]:R[Math.min(3,s)]}
    g.fillStyle=col;g.fillRect(x,y,1,1)}
  return c}
/* from behind: the torch beside him catches the pack's near edge and its top lip a little, fading with distance (as the old tank did) */
function wizPackRim(m,x,y,at,b,dx,d){if(m!=='L'||!b)return'#000000';const near=dx&&at(x+Math.sign(dx),y)!=='L',top=at(x,y-1)!=='L';if(!near&&!top)return'#000000';const k=(near?1:.6)*(1-d/24);return k>.55?'#d06a50':k>.25?'#7a3426':'#000000'}
function wizArt(d8,col,L){const k=d8+'|'+col+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=WZ.c.get(k);if(c)return c;const G=wizGrid(d8,col);if(!G)return null;if(WZ.c.size>400)WZ.c.clear();c=wizLit(G,L,d8>=5);WZ.c.set(k,c);return c}
/* hurt: every pixel to a red of its own brightness, black kept, as the player flashes */
function wizRed(c){const r=document.createElement('canvas');r.width=c.width;r.height=c.height;const g=r.getContext('2d');g.drawImage(c,0,0);const id=g.getImageData(0,0,r.width,r.height),D=id.data,RS=[[136,20,0],[216,40,0],[248,120,88]];
  for(let i=0;i<D.length;i+=4){if(!D[i+3])continue;const l=D[i]*.3+D[i+1]*.59+D[i+2]*.11;if(l<28)continue;const q=RS[l<70?0:l<140?1:2];D[i]=q[0];D[i+1]=q[1];D[i+2]=q[2]}g.putImageData(id,0,0);return r}
/* the wizard is the player; #exterminator (or another trial hero's flag) brings back the old one */
const WIZP=!/(^|[#&])(exterminator|worb|grape|knight|oldman|oldhero|masked)\b/.test(location.hash),WIZ=()=>STUDIO?STUDIO.subj==='wizard'||STUDIO.subj==='player':WIZP;
/* the frame for what the player is doing: walking (P.walkPh, as the exterminator's legs), casting, the sword out */
function wizPlayerCol(moving){const fire=P.pose==='fire'||jets.length>0||FJ.on>0,sw=SWD();
  if(fire&&!sw){if(P._wzF==null)P._wzF=t;return t-P._wzF<.12?'cast0':'cast1'}P._wzF=null;
  const f8=Math.floor((P.walkPh||0)*8)%8;return moving?(sw?'swalk':'walk')+f8:sw?'sword':'idle'}
/* the exterminator's sword, as he swings it: drawPlayer is run onto a scrap canvas for its blade (P._swd) and the lean of the swing */
function wizSword(){const sv=ctx,sc=wizSword.c||(wizSword.c=document.createElement('canvas').getContext('2d'));ctx=sc;try{drawPlayerK()}finally{ctx=sv}return P._swd}
function wizPlayer(){if(window.NOPW||draw.eyeIn||P.cocoon||P.eaten||(PUBM&&PUB&&PUB.hideP))return;
  const sw=SWD()?wizSword():null,moving=Math.hypot(P.vx,P.vy)>.6&&!P.glue&&!(P.webbed>0)&&!P.snare;plFacing(moving,jets.length>0||P.swordT>0);
  const d8=P.d8??2,col=wizPlayerCol(moving),u=Math.max(1,Math.round(TS/16)),lift=l1Lift(P.x,P.y)*TS,red=P.hurtT>t&&Math.floor(t*20)%2;
  let lx=0,ly=0;if(sw&&P.swordT>0){/* the exterminator's lean through a swing: back into the wind-up, down and into the cut */const K=swingPose(1-P.swordT/(P.swDur||SW_DUR)),F=P.face??0,SL=(K.cut>.9?1:K.cut>0?2:K.raise>=1?-1:0)*(F>=2?1.5:1);lx=Math.round(Math.cos(P.swA)*SL);ly=(F<2?Math.round(Math.sin(P.swA)*SL*.5):0)+(K.cut>0?1:K.raise>=1?-1:0)}
  if(!(P.wd>.5)&&!mountRider()){/* a dark contact shadow under his boots */ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(X(P.x),Y(P.y)+u*6-lift,u*5,u*1.5,0,0,6.283);ctx.fill()}
  const blade=()=>{ctx.save();ctx.translate(0,-lift);nesKeep(sw.fn);ctx.restore()},bk=sw&&(sw.back||d8>=5)/* from behind the sword is on his far side all through the swing: it shows past his outline, never across his back */;if(bk)blade();
  const G=wizGrid(d8,col),c0=G&&wizArt(d8,col,wizRoom()),c1=c0&&red?wizRed(c0):c0,wd=plWade();let c=c1;P._pilot=P._wizL=P._wizB=null;
  if(c){const gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(P.x)-gx0)/u)*u+lx*u,fy=gy0+Math.round((Y(P.y)+u*6-lift-gy0)/u)*u+ly*u,ox=px-WZ_OX*u,oy=fy-WZ_FOOT*u;if(wd>.08){/* wading: cut off at the waterline, the way the player always was (wadeCut) */const w2=wizRed.w||(wizRed.w=document.createElement('canvas'));w2.width=c1.width;w2.height=c1.height;const g2=w2.getContext('2d');g2.drawImage(c1,0,0);wadeCut([g2],Math.round((pWaterY(wd)-lift-oy)/u),w2.width,w2.height,ox,1);c=w2}
    nesKeep(()=>{ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,ox,oy,WZ_W*u,WZ_H*u);ctx.restore()})/* drawn as lit: the palette pass keeps him */;
    const b=wizBall(G);if(b){const bx=ox+b[0]*u,by=oy+b[2]*u;P._pilot=[bx,by];P._wizL=[P.x+(b[0]-WZ_OX+lx)/16,P.y-(WZ_FOOT-b[1])/16];P._wizB={x:P.x+(b[0]-WZ_OX+lx)/16,h:(WZ_FOOT-b[2])/16,front:d8>=1&&d8<=3}/* the ball's top, in tiles: where the fire leaves */;if(!(FJ.on>0))torchFire(bx,by,moving?-Math.sign(P.vx||0):0)/* the flame stands on the ball */}}
  if(sw&&!bk)blade();if(sw&&P.swordT>0){ctx.save();ctx.translate(0,-lift);nesKeep(drawSwordFx);ctx.restore()}/* the swing's smear */
  if(FJ_OVER())fjDraw(FJ_ME)/* his torch held out in front of him: the fire leaving it, in his own row, goes on over him, not behind */
  if(P.dieA!=null&&P.dieA>.3)drawDeathPile(X(P.x),Y(P.y)+u*6-lift,P.dieA-.3)}
/* the room's light on him, leaving out his own torch (LX, LY): that one is lit from the ball, pixel by pixel */
function wizRoom(){const sv=lastLs;lastLs=sv.filter(l=>Math.abs(l[0]-LX)>.05||Math.abs(l[1]-LY)>.05);try{return worbLight(P.x,P.y,P)}finally{lastLs=sv}}
