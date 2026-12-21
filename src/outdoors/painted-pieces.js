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
function pcWide(Q){if(Q.kind==='landmark')return true;return Q.kind!=='plant'&&Q.kind!=='tree'&&!!Q.box&&Q.box[2]/16>TFL.wide}
// the fill's trees and rocks: a picture that stands in for their look, or one in the fill now and then
function pcFillSwap(G){const L=G.pm&&G.pm.assets&&G.pm.assets.pieces||[];if(!L.length)return;const RK=PM_ROCKS(),h=(x,y,s)=>{let v=Math.imul(x*374761393+y*668265263+s,1274126177)>>>0;v^=v>>>15;return v};
  const pick=(kind,look,x,y,hand)=>{const rep=L.find(q=>q.kind===kind&&q.rep===look);if(rep||hand)return rep||null;const F=L.filter(q=>q.kind===kind&&q.fill);if(!F.length)return null;const nb=kind==='tree'?5:RK.length,r=h(x,y,77)%(nb+F.length);return r>=nb?F[r-nb]:null};
  for(const T of G.trees){const q=pick('tree','t'+pmTreeLook(G,T),T.x,T.y,T.pmAdd!=null);if(q)T.cust=q}
  for(const R of G.rocks){if(R.crag||R.stump||R.hut||R.ruin)continue;const v=Math.max(0,RK.findIndex(r=>r[3]===R.sd)),q=pick('rock','r'+v,R.x,R.y,R.pmAdd!=null);if(q)R.cust=q}}
// ---- lights put down by hand: paint.items {k:'light', kind 'fire'|'glow'|'plain', x, y (its tile)}
const PC_LIGHT={fire:[3.2,.6,'255,140,50'],glow:[2.2,.35,'120,230,200'],plain:[3,.45,'255,190,120']};
function pcLights(add){const G=gard;if(!G||!G.pm)return;for(const it of G.pm.items||[]){if(it.k!=='light')continue;const L=PC_LIGHT[it.kind]||PC_LIGHT.plain,f=it.kind==='fire'?.92+.08*Math.sin(t*9+it.x)+Math.random()*.04:1;add(it.x+.5,it.y+.5,L[0]*(it.r||1)*f,L[1],L[2])}}
function pcLightDraw(it){const u=Math.max(1,Math.round(TS/16)),x=Math.round(X(it.x+.5)),y=Math.round(Y(it.y+.6));
  if(it.kind==='fire'){/* a ring of stones round a small fire */ctx.fillStyle='#0b0d18';for(let a=0;a<8;a++){const q=a/8*6.283;ctx.fillRect(x+Math.round(Math.cos(q)*6)*u-u,y+Math.round(Math.sin(q)*3)*u-u,u*3,u*2)}
    const fl=Math.floor(t*10+it.x)&3;ctx.fillStyle='#d04818';ctx.fillRect(x-3*u,y-4*u,6*u,4*u);ctx.fillStyle='#f08828';ctx.fillRect(x-2*u,y-(6+(fl&1))*u,4*u,5*u);ctx.fillStyle='#f8c840';ctx.fillRect(x-u,y-(7+(fl>>1))*u,2*u,4*u)}
  else if(it.kind==='glow'){/* a few glowing caps */const C=['#3ad0b0','#58e8c8'];for(let i=0;i<4;i++){const ox=((it.x*13+i*7)%9-4)*u,oy=((it.y*7+i*5)%5-2)*u;ctx.fillStyle='#0d2a26';ctx.fillRect(x+ox,y+oy-u*2,u,u*3);ctx.fillStyle=C[i&1];ctx.fillRect(x+ox-u,y+oy-u*3,u*3,u)}}}
// ---- the map's plant brushes: layers pg grass, pr reeds, pf flowers and weeds, pm broad leaves. 0 = the fill decides, 1 = none (rubbed out),
// 2..5 = thin .. thick. Each brush's strength is softened over a few tiles, so a patch thins out to stray tufts at its edge. No dice from the map's roll.
const PC_PL={soft:2/* tiles the edge thins over */};
function pmPlants(G){const L=G.pL||{};if(!L.pg&&!L.pr&&!L.pf&&!L.pm)return;const h=(k,s)=>{let v=Math.imul(k*374761393+s*668265263,1274126177)>>>0;v^=v>>>15;return(v&65535)/65536},R=PC_PL.soft;
  const soft=A=>{const o=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,n=0;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const xx=x+a,yy=y+b;if(xx<0||yy<0||xx>=W||yy>=H||a*a+b*b>R*R+1)continue;const v=A[xx+yy*W];s+=v>1?(v-1)/4:0;n++}o[x+y*W]=n?s/n:0}return o};
  const ok=k=>!solid[k]&&!G.path[k]&&!(G.wet&&G.wet[k]&&!L.pr),FL=[...GPI('weed'),...GPI('fox'),...GPI('thistle'),...GPI('dock'),...GPI('umbel'),...GPI('bell'),...GPI('sprig'),...GPI('thrift'),...GPK.map((n,i)=>n.includes(':')?i:-1).filter(i=>i>=0)],
    RD=GPI('reed'),BL=[...GPI('burdock'),...GPI('butterbur')],cust=(G.pm.assets&&G.pm.assets.pieces||[]).filter(q=>q.kind==='plant'&&q.fill);
  if(L.pg){const S=soft(L.pg);for(let k=0;k<N;k++){const v=L.pg[k];if(!v)continue;if(v===1){G.grass[k]=0;continue}if(!ok(k))continue;const d=Math.max(S[k],(v-1)/4*.5),r=h(k,11);G.grass[k]=r<d*.8?2:r<d*1.5?1:0}}
  const put=(A,list,s,cap)=>{if(!A)return;const S=soft(A);for(let k=0;k<N;k++){const v=A[k];if(!v)continue;if(v===1){if(list.includes(G.weed[k]-1))G.weed[k]=0;continue}if(!ok(k))continue;const d=Math.max(S[k],(v-1)/4*.5);if(h(k,s)<d*cap){
    if(cust.length&&list===FL&&h(k,s+5)<.25){pcPlace(G,cust[Math.floor(h(k,s+6)*cust.length)],k%W,(k/W)|0);continue}G.weed[k]=1+list[Math.floor(h(k,s+1)*list.length)];if(!G.grass[k])G.grass[k]=1}}};
  if(!G.weed)G.weed=new Uint8Array(N);put(L.pr,RD,23,.7);put(L.pf,FL,31,.55);put(L.pm,BL,41,.5)}
