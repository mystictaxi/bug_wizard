// PAINTED MAPS' OWN PIECES (the map editor's Pieces): rocks, trees, bushes, props and plants drawn from the map's own pictures (paint.assets.pieces),
// and lights placed by hand. A picture's piece: {id, kind 'tree'|'rock'|'bush'|'prop'|'plant', name, img (PNG data URL), foot [x,y] and box [x,y,w,h]
// in its own pixels (where it meets the ground; the part you bump into), light 'drawn' (its own colours) | 'game' (shaded like the game's own art),
// fill (the fill may use it with the built-in ones), rep ('t3' a built-in tree look, 'r2' a rock: this one stands in for it everywhere on the map)}.
// Drawn like the game's own props (gProp: torch-lit, warmed by flames, rim light); plants lean in the wind (swaySpr). Placed by hand as
// paint.edits.add {k:'c', id, x, y}; the fill's trees and rocks take one when it stands in for their look, or now and then when it's in the fill.
const PC_PLANT={amp:3}/* a plant's lean at the top in the strongest gust (art px) */;
function pcFind(G,id){const L=G.pm&&G.pm.assets&&G.pm.assets.pieces||[];return L.find(q=>q.id===id)||null}
const PC_C=new WeakMap()/* a piece's made pictures, kept off the piece itself (it is saved as JSON) */;
function pcCanvas(Q){const I=pmImg(Q.img);if(!I)return null;let C=PC_C.get(Q);if(C&&C.u===Q.img&&C.l===Q.light)return C.c;const c=document.createElement('canvas');c.width=I.naturalWidth;c.height=I.naturalHeight;c.getContext('2d').drawImage(I,0,0);
  C={u:Q.img,l:Q.light,sw:{},c:Q.light==='game'&&NESA?nesFlat(c,1)||c:c};PC_C.set(Q,C);return C.c}
// the tiles it blocks: its box, whole tiles more than half covered, around its foot standing at (fx,fy)
function pcCells(Q,fx,fy){const[ax,ay]=Q.foot,[bx,by,bw,bh]=Q.box||[0,0,0,0],out=[];if(!bw||!bh||Q.kind==='plant')return out;const x0=fx+(bx-ax)/16,y0=fy+(by-ay)/16,x1=x0+bw/16,y1=y0+bh/16;
  for(let y=Math.floor(y0);y<Math.ceil(y1);y++)for(let x=Math.floor(x0);x<Math.ceil(x1);x++){const ox=Math.min(x+1,x1)-Math.max(x,x0),oy=Math.min(y+1,y1)-Math.max(y,y0);if(ox*oy>=.35||bw<16&&ox*oy>=.15)out.push([x,y])}return out}
function pcPlace(G,Q,x,y,o){const p={x,y,q:Q,sd:(x*73856093^y*19349663)>>>0,...o};G.cust=G.cust||[];G.cust.push(p);for(const[cx,cy]of pcCells(Q,x+.5,y+.5)){if(cx<0||cy<0||cx>=W||cy>=H)continue;const k=cx+cy*W;solid[k]=11;G.grass[k]=0;if(G.weed)G.weed[k]=0}return p}
// draw one of its pictures with its foot at world (wx,wy)
function pcDrawAt(Q,wx,wy,sd){let c=pcCanvas(Q);if(!c)return;const u=Math.max(1,Math.round(TS/16)),w=c.width,h=c.height;
  if(Q.kind==='plant'){const b=Math.max(-1,Math.min(1,gBend(wx,wy)/4)),tip=Math.round(b*PC_PLANT.amp);const sw=PC_C.get(Q).sw;c=sw[tip]||(sw[tip]=swaySpr(c,tip/PC_PLANT.amp,{amp:PC_PLANT.amp,curve:1.6}))}
  else if(Q.kind==='bush'){const fr=leafFlutter(c,...leafBeat(windAt(wx,wy),sd||0));if(fr)c=fr}
  const dx=X(wx)-Q.foot[0]*u,dy=Y(wy)-Q.foot[1]*u;gProp(c,w,h,dx,dy,wx,wy-.05,h/16,false,.5)}
function pcDraw(p){pcDrawAt(p.q,p.x+.5,p.y+.5,p.sd)}
// the card a picture needs when tilted: half its width, its height over its foot, below it (tiles)
function pcBox(Q){const I=pmImg(Q.img),w=I?I.naturalWidth:32,h=I?I.naturalHeight:32;return[Math.max(.6,Math.max(Q.foot[0],w-Q.foot[0])/16+.5),Q.foot[1]/16+1,Math.max(.5,(h-Q.foot[1])/16+.5)]}
// wide enough that standing behind it he gets the see-through circle (thin things, trees and posts, may hide him)
function pcWide(Q){if(Q.kind==='landmark')return true;return Q.kind!=='plant'&&Q.kind!=='tree'&&Q.kind!=='rock'&&Q.kind!=='bush'/* never rocks or trees (Gage) */&&!!Q.box&&Q.box[2]/16>TFL.wide}
// the fill's trees and rocks: a picture that stands in for their look, or one in the fill now and then
function pcFillSwap(G){const L=G.pm&&G.pm.assets&&G.pm.assets.pieces||[];if(!L.length)return;const RK=PM_ROCKS(),h=(x,y,s)=>{let v=Math.imul(x*374761393+y*668265263+s,1274126177)>>>0;v^=v>>>15;return v};
  const pick=(kind,look,x,y,hand)=>{const rep=L.find(q=>q.kind===kind&&q.rep===look);if(rep||hand)return rep||null;const F=L.filter(q=>q.kind===kind&&q.fill);if(!F.length)return null;const nb=kind==='tree'?5:RK.length,r=h(x,y,77)%(nb+F.length);return r>=nb?F[r-nb]:null};
  for(const T of G.trees){const q=pick('tree','t'+pmTreeLook(G,T),T.x,T.y,T.pmAdd!=null);if(q)T.cust=q}
  for(const R of G.rocks){if(R.crag||R.stump||R.hut||R.ruin||R.seat)continue;const v=Math.max(0,RK.findIndex(r=>r[3]===R.sd)),q=pick('rock','r'+v,R.x,R.y,R.pmAdd!=null);if(q)R.cust=q}}
// ---- lights put down by hand: paint.items {k:'light', kind 'fire'|'glow'|'plain', x, y (its tile)}
const PC_LIGHT={fire:[5.2,.85,'255,140,50'],glow:[3.2,.5,'120,230,200'],plain:[3,.45,'255,190,120']};/* a campfire throws a warm pool about five tiles out, strong enough to read beside his torch */
function pcLights(add){const G=gard;if(!G||!G.pm)return;for(const it of G.pm.items||[]){if(it.k!=='light')continue;const L=PC_LIGHT[it.kind]||PC_LIGHT.plain,f=it.kind==='fire'?.9+.07*Math.sin(t*9+it.x)+.04*Math.sin(t*23+it.y)+Math.random()*.03:1;add(it.x+.5,it.y+.5-(it.kind==='fire'?.3:0),L[0]*(it.r||1)*f,L[1],L[2])}}
/* a campfire: a ring of black-and-blue stones, two crossed logs glowing at the ends, and three tongues of flame in the four fire colours, the middle one about half his height, licking and swaying */
function pcLightDraw(it){const u=Math.max(1,Math.round(TS/16)),x=Math.round(X(it.x+.5)),y=Math.round(Y(it.y+.6)),R=(px,py,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+px*u,y+py*u,w*u,h*u)};
  if(it.kind==='fire'){const S=['#0b0d18','#1c2438','#34405c'];
    for(let a=0;a<12;a++){const q=a/12*6.283,sx=Math.round(Math.cos(q)*9),sy=Math.round(Math.sin(q)*4);if(sy<0)R(sx-2,sy-2,5,4,S[0]),R(sx-1,sy-2,3,2,S[1+(a&1)])}/* the back of the ring first */
    R(-7,-4,14,5,'#140806');R(-5,-3,10,3,'#3a1408');/* the ash bed */
    const L=['#1c120a','#3a2614','#5a3c20'];for(let i=0;i<9;i++){R(-6+i,-6+Math.round(i*.5),2,2,L[1]);R(-6+i,-6+Math.round(i*.5),2,1,L[2]);R(4-i,-6+Math.round(i*.5),2,2,L[0]);R(4-i,-6+Math.round(i*.5),1,1,L[1])}R(-7,-7,2,2,FIRE4H[0]);R(5,-7,2,2,FIRE4H[0]);/* the crossed logs, their ends burning */
    const tg=(ox,w,h,ph)=>{for(let q=0;q<h;q++){const f=q/h,hw=Math.max(0,Math.round(w/2*Math.pow(1-f,.7))),sw=Math.round(Math.sin(t*8+ph+q*.6)*f*1.8);for(let dx=-hw;dx<=hw;dx++){const heat=(1-f)*(1-Math.abs(dx)/(hw+1)*.75),c=Math.max(0,Math.min(3,Math.round(heat*3.6)));if(c===0&&((q+dx+(t*16|0))&1))continue;R(ox+dx+sw,-4-q,1,1,FIRE4H[c])}}};
    const fl=Math.sin(t*11+it.x)*1.5+Math.sin(t*17+it.y);tg(-3,5,9+Math.round(fl*.6),1.7);tg(3,5,8-Math.round(fl*.6),3.1);tg(0,7,15+Math.round(fl),0);
    for(let a=0;a<12;a++){const q=a/12*6.283,sx=Math.round(Math.cos(q)*9),sy=Math.round(Math.sin(q)*4);if(sy>=0)R(sx-2,sy-2,5,4,S[0]),R(sx-1,sy-2,3,2,S[1+(a&1)])}/* the front of the ring over the fire's foot */
    const sp=(t*1.3+it.x*.37)%1;R(Math.round(Math.sin(t*3+it.x)*4),-18-Math.round(sp*10),1,1,FIRE4H[sp<.5?2:1])/* a spark going up */}
  else if(it.kind==='glow'){/* a clump of glowing caps on short stalks */const C=['#3ad0b0','#58e8c8'];for(let i=0;i<6;i++){const ox=((it.x*13+i*7)%11-5),oy=((it.y*7+i*5)%5-2),hh=2+((i*3+it.x)%3);R(ox,oy-hh,1,hh+1,'#0d2a26');R(ox-2,oy-hh-2,5,2,C[i&1]);R(ox-1,oy-hh-3,3,1,C[(i+1)&1])}}}
// ---- the map's plant brushes: layers pg grass, pr reeds, pf flowers and weeds, pm broad leaves. 0 = the fill decides, 1 = none (rubbed out),
// 2..5 = thin .. thick. Each brush's strength is softened over a few tiles, so a patch thins out to stray tufts at its edge. No dice from the map's roll.
const PC_PL={soft:2/* tiles the edge thins over */};
function pmPlants(G){const L=G.pL||{};if(!L.pg&&!L.pr&&!L.pf&&!L.pm)return;const h=(k,s)=>{let v=Math.imul(k*374761393+s*668265263,1274126177)>>>0;v^=v>>>15;return(v&65535)/65536},R=PC_PL.soft;
  const soft=A=>{const o=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,n=0;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const xx=x+a,yy=y+b;if(xx<0||yy<0||xx>=W||yy>=H||a*a+b*b>R*R+1)continue;const v=A[xx+yy*W];s+=v>1?(v-1)/4:0;n++}o[x+y*W]=n?s/n:0}return o};
  const WI=2+FLOORK.indexOf('water'),shore=k=>{const x=k%W;for(const o of[1,-1,W,-W]){const q=k+o;if(q<0||q>=N||(o===1&&x===W-1)||(o===-1&&x===0))continue;if(flOv[q]!==WI)return 1}return 0},ok=(k,rd)=>!solid[k]&&!G.path[k]&&!(G.wet&&G.wet[k]&&!L.pr)&&(flOv[k]!==WI||rd&&shore(k))/* never on open water (a pond under the plant brush stayed hidden under grass: Gage); reeds may stand at its shore */,FL=[...GPI('weed'),...GPI('fox'),...GPI('thistle'),...GPI('dock'),...GPI('umbel'),...GPI('bell'),...GPI('sprig'),...GPI('thrift'),...GPK.map((n,i)=>n.includes(':')?i:-1).filter(i=>i>=0)],
    RD=GPI('reed'),BL=[...GPI('burdock'),...GPI('butterbur')],cust=(G.pm.assets&&G.pm.assets.pieces||[]).filter(q=>q.kind==='plant'&&q.fill);
  if(L.pg){const S=soft(L.pg);for(let k=0;k<N;k++){const v=L.pg[k];if(!v)continue;if(v===1){G.grass[k]=0;continue}if(!ok(k))continue;const d=Math.max(S[k],(v-1)/4*.5),r=h(k,11);G.grass[k]=r<d*.8?2:r<d*1.5?1:0}}
  const put=(A,list,s,cap)=>{if(!A)return;const S=soft(A);for(let k=0;k<N;k++){const v=A[k];if(!v)continue;if(v===1){if(list.includes(G.weed[k]-1))G.weed[k]=0;continue}if(!ok(k,list===RD))continue;const d=Math.max(S[k],(v-1)/4*.5);if(h(k,s)<d*cap){
    if(cust.length&&list===FL&&h(k,s+5)<.25){pcPlace(G,cust[Math.floor(h(k,s+6)*cust.length)],k%W,(k/W)|0);continue}G.weed[k]=1+list[Math.floor(h(k,s+1)*list.length)];if(!G.grass[k])G.grass[k]=1}}};
  if(!G.weed)G.weed=new Uint8Array(N);put(L.pr,RD,23,.7);put(L.pf,FL,31,.55);put(L.pm,BL,41,.5)}
