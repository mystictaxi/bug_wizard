// THE WIZARD: the new player as Gage drew him (Dec 20): blue hood and cloak, lavender beard, a pack on his back, the magic torch in his
// left hand; with the sword out the torch rides in a ring on the side of the pack, still lit. A hand-editable sheet (art/wiz.png, rules
// in art/README.md) painted only in flat key colours; nothing is shaded into it. The game lights it: the torch's ball (the sheet's
// orange pixels, wherever they are in a frame) is his own light, near pixels a step up, far ones stepping down in a world-fixed dither,
// a warm rim on the outline toward it; the room's lights add their step and rim as they do for every creature (pmLight).
// For review in the studio (subject wizard) beside the current player; he does not replace the player in the game yet.
piece('wizard',{kind:'char',label:'Wizard (the new player, for review)',studio:['wizard'],queue:vis=>wizQueue(vis),light:add=>wizLights(add),
  make:(x,y)=>{wizards.length=0;const e={kind:'wizard',x,y,d8:2,anim:'idle',ph:0};wizards.push(e);return e},
  pin:(e,ca,sa)=>wizPin(e,ca,sa),dd:2.2,
  anims:[['idle','Idle'],['walk','Walk'],['cast','Cast (torch)'],['sword','Sword out'],['swordwalk','Sword out, walking'],['swing','Sword swing']],
  drawnBy:'drawWizard via wizQueue (player/wizard.js)'});
let wizards=[];
/* ramps [deep, shadow, lit, lit+]: steps 1 and 2 are the sheet's key colours (tools/art/draft-wizard.py KEY) */
const WZ_RAMP={C:['#0b1820','#193441','#3a5e83','#5482ac']/* hood and cloak */,L:['#26160e','#4e3022','#7c533e','#a0705a']/* pack, hands, boots */,
  B:['#3c2f60','#806bb8','#c7acef','#dcc8f8']/* beard and nose */,E:['#1c1630','#382f56','#655496','#806bb8']/* eyes and brow */,
  S:['#383838','#787878','#bcbcbc','#d0d0dc']/* the sword's steel */},WZ_KEEP={O:'#d06a50'}/* the torch's ball: the flame sits on it */;
const WZ_W=64,WZ_H=56,WZ_OX=32,WZ_FOOT=51/* the cell's middle and the row under his boots */;
const WZ_COLS=['idle','walk0','walk1','walk2','walk3','walk4','walk5','walk6','walk7','cast0','cast1','sword','swalk0','swalk1','swalk2','swalk3','swalk4','swalk5','swalk6','swalk7','swing0','swing1','swing2','swing3','swing4'];
const WZ={c:new Map()},WZ_KEY=sprKey(WZ_RAMP,WZ_KEEP),WZ_SHEET=sprSheet(/*@PNG art/wiz.png@*/,WZ_W,WZ_H,8,WZ_COLS.length,WZ_KEY,()=>WZ.c.clear());
/* rows are the eight facings in the game's order (P.d8: E, SE, S, SW, W, NW, N, NE), none mirrored, so his sides stay his own */
function wizGrid(d8,col){if(!WZ_SHEET.ready)return null;const q=WZ_COLS.indexOf(col);return WZ_SHEET.G[d8*WZ_COLS.length+(q<0?0:q)]}
/* the torch's ball in a frame: the middle of its orange pixels (cell px), or null */
function wizBall(G){if(G.ball!==undefined)return G.ball;let n=0,x=0,y=0;for(let i=0;i<G.M.length;i++)if(G.M[i]==='O'){n++;x+=i%G.W;y+=i/G.W|0}return G.ball=n?[x/n+.5,y/n+.5]:null}
/* lit by the torch at the ball (a point light: steps by distance, dithered between them) and the room (L: pmLight) */
function wizLit(G,L){const c=document.createElement('canvas');c.width=G.W;c.height=G.H;const g=c.getContext('2d'),at=(x,y)=>x<0||y<0||x>=G.W||y>=G.H?'':G.M[x+y*G.W],b=wizBall(G);
  for(let y=0;y<G.H;y++)for(let x=0;x<G.W;x++){const m=G.M[x+y*G.W];if(!m)continue;let col;const dx=b?b[0]-x-.5:0,dy=b?b[1]-y-.5:0,d=b?Math.hypot(dx,dy):99;
    if(WZ_KEEP[m])col=WZ_KEEP[m];
    else if(m==='K'){col='#000000';/* black stays black; only a rim sits on the outline, on the side facing a light with open air beyond */
      const rx=d?(Math.abs(dx)>d*.38?Math.sign(dx):0):0,ry=d?(Math.abs(dy)>d*.38?Math.sign(dy):0):0;
      if(b&&d<16&&(rx||ry)&&!at(x+rx,y+ry)&&at(x-rx,y-ry))col='#d06a50';else if(L.base>-9&&(L.rx||L.ry)&&!at(x+L.rx,y+L.ry)&&at(x-L.rx,y-L.ry))col=L.warm?'#d06a50':'#806bb8'}
    else{const R=WZ_RAMP[m];if(!R)continue;const v=d+(PM_BAY[(x&3)+(y&3)*4]/16-.5)*4,tb=!b?-9:v<7?1:v<19?0:v<30?-1:-2;
      let rb=L.base;if(rb>-9&&L.rx&&(x-WZ_OX)*L.rx<-4)rb-=1;const s=G.S[x+y*G.W]+Math.max(tb,rb);col=s<0?R[0]:R[Math.min(3,s)]}
    g.fillStyle=col;g.fillRect(x,y,1,1)}
  return c}
function wizArt(d8,col,L){const k=d8+'|'+col+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=WZ.c.get(k);if(c)return c;const G=wizGrid(d8,col);if(!G)return null;if(WZ.c.size>400)WZ.c.clear();c=wizLit(G,L);WZ.c.set(k,c);return c}
/* which column he shows: his action and how far into it he is (e.ph, seconds) */
function wizCol(e){const p=e.ph||0,a=e.anim;
  if(a==='walk'||a==='swordwalk')return(a==='walk'?'walk':'swalk')+(Math.floor(p*10)%8);
  if(a==='cast'){const q=p%1;return q<.25?'cast0':q<.6?'cast1':'idle'}
  if(a==='swing'){const q=p%.85;return q<.35?'swing'+Math.min(4,Math.floor(q/.07)):'sword'}
  return a==='sword'?'sword':'idle'}
function drawWizard(e){if(NESA&&!drawWizard.k){drawWizard.k=1;try{nesKeep(()=>drawWizard(e))}finally{drawWizard.k=0}return}/* drawn as lit: the palette pass keeps it */
  const col=wizCol(e),G=wizGrid(e.d8,col);if(!G)return;const c=wizArt(e.d8,col,wizRoom(e));if(!c)return;
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*6-gy0)/u)*u,ox=px-WZ_OX*u,oy=fy-WZ_FOOT*u;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,ox,oy,WZ_W*u,WZ_H*u);ctx.restore();
  const b=wizBall(G);e._ball=b?[e.x+(b[0]-WZ_OX)/16,e.y]:null;if(b)torchFire(ox+b[0]*u,oy+(b[1]-1)*u,e.anim==='walk'||e.anim==='swordwalk'?-Math.sign(Math.cos(e.d8*Math.PI/4))||0:0)/* the flame on the ball */}
/* the room's light on him (pmLight), leaving out his own torch: that one is lit from the ball, pixel by pixel */
function wizRoom(e){const sv=lastLs,b=e._ball;if(b)lastLs=sv.filter(l=>Math.abs(l[0]-b[0])>.01||Math.abs(l[1]-b[1])>.01);try{return pmLight(e)}finally{lastLs=sv}}
function wizShown(e){return!e.studio||(STUDIO&&STUDIO.ent===e)}
function wizQueue(vis){for(const e of wizards)if(wizShown(e)&&vis(e.x,e.y))draw.dq.push([depthRow(e.x,e.y),()=>drawWizard(e),e.x,e.y])}
/* his torch lights what is round him, as the player's does */
function wizLights(add){for(const e of wizards)if(wizShown(e)&&e._ball)add(e._ball[0],e._ball[1],3.6,.7,'255,150,60')}
/* the studio: he stands on the spot facing the way picked (the player beside him that way), playing the action picked */
function wizPin(e,ca,sa){const S=STUDIO;e.studio=1;e.x=S.cx;e.y=S.cy;e.d8=((Math.round(Math.atan2(sa,ca)/(Math.PI/4))%8)+8)%8;if(e.anim!==(S.anim||'idle')){e.anim=S.anim||'idle';e.ph=0}if(!S.pause)e.ph+=S.dt||0}
