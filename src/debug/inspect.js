// INSPECT (I) and LABELS (K): debug tools for naming what's on screen by its piece id, so it can be pointed at in words.
//   I  inspect: the game pauses and the mouse only points. Hover outlines a thing and names it; click pins a card (id, file,
//      tile, room, studio link). U (while inspecting) turns unlit on/off: no darkness or light effects. I or Esc again resumes.
//   K  labels (or #labels in the link): every piece on screen gets its id written over it; the game keeps running.
// Drawn as page elements over the canvas (crisp, outside the CRT pass). Off, they change nothing.
let INSPECT=0,LABELS=/(^|[#&])labels\b/.test(location.hash),INSPM=null,INSPIN=null;
// INSP_SRC: every list of world objects a map fills, and how inspect names it. The build's pieces audit (tools/audit/pieces.js)
// fails when a map fills a list that is in neither INSP_SRC nor INSP_FX, so a new kind of object can't go unnamed.
//   src  the list, as code can reach it ('gard.rocks', 'LDG.runs', or a top-level name)
//   id   its piece; box(o,u) its outline in canvas px [x0,y0,x1,y1] and foot row (depth): [x0,y0,x1,y1,depth,i,j]
//   (no box: named by inspItems' own code above, as the castle's lists are)
const inspArtBox=(A,wx,wy,ax,ay,u)=>[X(wx)-ax*u,Y(wy)-ay*u,X(wx)-ax*u+A.W0*u,Y(wy)-ay*u+A.H0*u];
const inspTree=(T,u)=>{if(T._vb){const b=T._vb;return[X(b[0]),Y(b[1]),X(b[2]),Y(b[3]),T.y+1,T.x,T.y]}const A=T.simple?gTreeSimple(T):gTreeArt(T),b=A.vb||[0,0,A.W0,A.H0],wx=T.x+.5,wy=T.y+.5;return[X(wx)+(b[0]-A.ax)*u,Y(wy)+(b[1]-A.ay)*u,X(wx)+(b[2]-A.ax)*u,Y(wy)+(b[3]-A.ay)*u,T.y+1,T.x,T.y]};
const INSP_SRC=[...['decor','L1C','hearths','doors','mites','foes','beetles','cents','folk','npcs','drops','bodies'].map(src=>({src})),
  {src:'gard.trees',id:'forest_tree',box:inspTree},
  {src:'gard.founts',id:'old_fountain',box:F=>[X(F.cx-FTN.R),Y(F.cy-FTN.R-1),X(F.cx+FTN.R),Y(F.cy+FTN.R),F.cy+FTN.R,F.cx,F.cy]},
  {src:'CNDL',id:'magic_candle',box:d=>[X(d.x-.4),Y(d.y-1.6),X(d.x+.4),Y(d.y+.3),d.y,d.x,d.y]},
  {src:'gard.edgeT',id:'treeline',box:(T,u)=>T.lx!=null?[X(T.lx)-1.2*TS,Y(T.ly)-5*TS,X(T.lx)+1.2*TS,Y(T.ly)+.6*TS,T.ly+.6,T.lx,T.ly]:inspTree(T,u)},
  ...[['sitStumps','rest_stump'],['sitRocks','rest_rock']].map(([l,id])=>({src:'gard.'+l,id,box:(R,u)=>{const A=(R.stump?gCragArt:gRockArt)(R),b=inspArtBox(A,R.x+R.w/2,R.y+R.d/2,A.W0/2,A.ay,u);return[...b,R.y+R.d,R.x,R.y]}})),
  {src:'gard.crags',id:'crag',box:(R,u)=>{const A=gCragArt(R),b=inspArtBox(A,R.x+R.w/2,R.y+R.d/2,A.W0/2,A.ay,u);return[...b,R.y+R.d,R.x,R.y]}},
  {src:'gard.bush',id:'thorn_bush',box:C=>[X(C.x-C.r*1.2),Y(C.y-C.r*1.6),X(C.x+C.r*1.2),Y(C.y+C.r*.6),C.y+C.r*.6,C.x,C.y]},
  {src:'gard.stumps',id:'gnarled_tree',box:(R,u)=>{const A=gCragArt(R),b=inspArtBox(A,R.x+R.w/2,R.y+R.d/2,A.W0/2,A.ay,u);return[...b,R.y+R.d,R.x,R.y]}},
  {src:'gard.bw',id:'boardwalk',hit:(i,j)=>!!(gard.bwT&&gard.bwT[i+j*W]),box:s=>{const x0=Math.min(s[0],s[2])-.7,x1=Math.max(s[0],s[2])+.7,y0=Math.min(s[1],s[3])-.7,y1=Math.max(s[1],s[3])+.7;return[X(x0),Y(y0),X(x1),Y(y1),y0+.1,(s[0]+s[2])/2,(s[1]+s[3])/2]}},
  {src:'gard.arena.stones',id:'ring_stone',box:q=>[X(q[0]-.8),Y(q[1]-.9),X(q[0]+.8),Y(q[1]+.6),q[1]+.3,q[0],q[1]]},
  {src:'L1.flot',id:'flotsam',box:o=>[X(o.x-.5),Y(o.y-.9),X(o.x+.5),Y(o.y-.1),o.y,o.x,o.y]},
  {src:'CRUMS',id:'crumble',box:c=>c.gone?null:c.kind==='wall'?[X(c.x),Y(c.y+1)-(wallH[c.ks[0]]||3)*TS,X(c.x+c.w),Y(c.y+1.3),c.y+1,c.x+c.w/2,c.y]:[X(c.x),Y(c.y)-TS*1.6,X(c.x+c.w),Y(c.y+c.h),c.y+c.h,c.x+c.w/2,c.y]},
  {src:'LADS',id:'ladder',box:L=>[X(L.x),Y(L.y-3),X(L.x+1),Y(L.y+.5),L.y+.3,L.x+.5,L.y]},
  {src:'L1.bells',id:'bell_rope',box:b=>[X(b.x-.6),Y(b.y-8),X(b.x+.6),Y(b.y+.8),b.y+.5,b.x,b.y]},
  {src:'WDOORS',id:'door_wood',box:d=>{const u=Math.max(1,Math.round(TS/16)),fy=Y(d.y)+TS;return[X(d.x),fy-((d.h||WDR.H)+1+(d.st==='open'&&d.sw<0?d.w*8*WDR.DEPTH:0))*u,X(d.x+d.w),fy+(d.st==='open'&&d.sw>0?d.w*8*WDR.DEPTH*u:0),d.y+.9,d.x+d.w/2,d.y]}},
  {src:'gard.lp',id:'loose_plank',box:L=>[X(L.x-L.len/2),Y(L.y-.6),X(L.x+L.len/2),Y(L.y+.6),L.y+.3,L.x,L.y]},
  {src:'gard.ruins',id:'ruined_hut',box:R=>[X(R.x),Y(R.y-2.4),X(R.x+R.w),Y(R.y+R.d),R.y+R.d,R.x,R.y]},
  {src:'gard.huts',id:'worb_hut',box:(R,u)=>{const A=gCragArt(R),b=inspArtBox(A,R.x+R.w/2,R.y+R.d/2,A.W0/2,A.ay,u);return[...b,R.y+R.d,R.x,R.y]}},
  {src:'gard.rocks',id:'boulder',box:(R,u)=>{if(R.crag||R.stump||R.hut||R.ruin||R.seat)return null;const A=gRockArt(R),b=inspArtBox(A,R.x+R.w/2,R.y+R.d/2,A.W0/2,A.ay,u);return[...b,R.y+R.d,R.x,R.y]}},
  {src:'gard.bushes',id:'bush',box:(B,u)=>{const A=gBushArt(B),wy=B.y+.95;return[...inspArtBox(A,B.x+B.w/2,wy,A.W0/2,A.H0-1,u),wy,B.x,B.y]}},
  {src:'gard.statues',id:'statue',box:(S,u)=>{const A=gStatueArt(S),wy=S.y+S.h;return[...inspArtBox(A,S.x+S.w/2,wy,A.W0/2,A.H0,u),wy,S.x,S.y]}},
  {src:'gard.ivy',id:'ivy',box:(I,u)=>{const A=gIvyArt(I);return[...inspArtBox(A,I.x+.5,I.y,A.W0/2,A.H0-2,u),I.y,I.x,I.y]}},
  {src:'gard.logs',id:'fallen_log',box:L=>[X(L.x),Y(L.y)-.6*TS,X(L.x+L.w),Y(L.y+1),L.y+1,L.x,L.y]},
  {src:'gard.bones',id:'flotsam',box:o=>[X(o.x)-.5*TS,Y(o.y)-.7*TS,X(o.x)+.5*TS,Y(o.y)+.2*TS,o.y,o.x,o.y]},
  {src:'gard.skel',id:'skeleton',box:S=>[X(S.x)-1.1*TS,Y(S.y)-.8*TS,X(S.x)+1.1*TS,Y(S.y)+.5*TS,S.y+.4,S.x,S.y]},
  {src:'gard.toxic',id:'toxic_water',hit:(i,j)=>gard.crag&&gard.wet&&gard.wet[i+j*W],box:Q=>[X(Q.x-1),Y(Q.y-1),X(Q.x+1),Y(Q.y+1),Q.y,Q.x,Q.y]},
  {src:'gard.streams',id:'stream',hit:(i,j)=>gard.strmId&&gard.strmId[i+j*W],box:S=>[X(S.x-3),Y(S.y-3),X(S.x+3),Y(S.y+3),S.y,S.x,S.y]},
  {src:'gard.pools',id:'pool',hit:(i,j)=>gard.wet&&gard.wet[i+j*W],box:Q=>{const rx=Q.Rx||Q.r*(Q.sx||1),ry=Q.Ry||Q.r;return[X(Q.x-rx),Y(Q.y-ry),X(Q.x+rx),Y(Q.y+ry),Q.y-ry,Q.x,Q.y]}},
  {src:'ghouls',id:'ghoul',cre:1,box:g=>{const u=Math.max(1,Math.round(TS/16)),fy=Y(g.y)+u*6;return[X(g.x)-11*u,fy-31*u,X(g.x)+12*u,fy,g.y,g.x,g.y]}},
  {src:'dflies',id:'dragonfly',cre:1,box:e=>{const u=Math.max(1,Math.round(TS/16)),fy=Y(e.y)+u*4-e.z*u;return[X(e.x)-14*u,fy-14*u,X(e.x)+14*u,fy+6*u,e.y,e.x,e.y]}},
  {src:'dfbs',id:'dragonfly_boss',cre:1,box:e=>{const u=Math.max(1,Math.round(TS/16)),fy=Y(e.y)+u*4-(e.z||0)*u;return[X(e.x)-60*u,fy-60*u,X(e.x)+60*u,fy+30*u,e.y,e.x,e.y]}},
  {src:'bogTowers',id:'bog_tower',box:T=>{const A=gTowerArt(T),u=Math.max(1,Math.round(TS/16)),x0=X(T.x),y0=Y(T.y)-(A.ty+A.lift)*u;return[x0,y0,x0+A.W0*u,y0+A.H0*u,T.y+T.d,T.x+T.w/2,T.y+T.d/2]}},
  {src:'mounts',id:'beetle-mount',cre:1,box:e=>{const u=Math.max(1,Math.round(TS/16)),fy=Y(e.y)+u*4;return[X(e.x)-20*u,fy-22*u,X(e.x)+20*u,fy+8*u,e.y,e.x,e.y]}},
  {src:'rollers',id:'eyeball_roller',cre:1,box:e=>{const u=Math.max(1,Math.round(TS/16)),fy=Y(e.y)+u*4;return[X(e.x)-13*u,fy-26*u,X(e.x)+13*u,fy+4*u,e.y,e.x,e.y]}},
  {src:'protos',id:'prototype',cre:1,box:e=>{const u=Math.max(1,Math.round(TS/16)),fy=Y(e.y)+u*4,w=e.r*16*u;return[X(e.x)-w,fy-(protoTall(e.def)+(e.z||0))*u,X(e.x)+w,fy,e.y,e.x,e.y]}},
  {src:'salas',id:'salamander',cre:1,box:e=>{const u=Math.max(1,Math.round(TS/16)),fy=Y(e.y)+u*4;return[X(e.x)-26*u,fy-22*u,X(e.x)+26*u,fy+8*u,e.y,e.x,e.y]}},
  {src:'skulls',id:'skull_chain',cre:1,box:e=>{const u=Math.max(1,Math.round(TS/16)),fy=Y(e.y)+u*6;return[X(e.x)-30*u,fy-90*u,X(e.x)+30*u,fy,e.y,e.x,e.y]}},
  {src:'skBugs',id:'water_strider',cre:1,box:S=>{const r=.5;return[X(S.x-r),Y(S.y-r),X(S.x+r),Y(S.y+r*.7),S.y,S.x,S.y]}},
  {src:'gard.striders',id:'water_strider',cre:1,box:S=>{const r=S.big?.9:.5;return[X(S.x-r),Y(S.y-r),X(S.x+r),Y(S.y+r*.7),1e6+S.y,S.x,S.y]}},
  {src:'gard.bldA',id:'building',box:B=>[X(B.x0),Y(B.y0-B.wh),X(B.x1+1),Y(B.y1+1),B.y1+.5,(B.x0+B.x1+1)/2,B.y1]},
  {src:'LDG.runs',id:'ledge',box:R=>{const a=Math.min(...R.L),b=Math.max(...R.L)+R.h+1;return[X(R.x0),Y(a)-.5*TS,X(R.x1+1),Y(b),a+.5,(R.x0+R.x1)/2,a]}},
  {src:'LDG.ramps',id:'ledge',box:R=>[X(R.x0),Y(R.y),X(R.x1+1),Y(R.y+R.h+1),R.y+.6,R.x0,R.y]},
  {src:'SUPP',id:'supply_camp',box:(p,u)=>{const bx=X(SX+p.tx),by=Y(SY+p.ty);return[bx+p.bx[0]*u,by+p.bx[1]*u,bx+p.bx[2]*u,by+p.bx[3]*u,SY+p.ty,SX+p.tx,SY+p.ty]}}];
// effects and markers: lists a map fills that are not things you'd point at
const INSP_FX={prShots:'a prototype creature\'s spit',skGas:'the monastery head\'s poison cloud (its burp)',WTORCH:'the monastery\'s wall torches again (each is named through decor)',tblFall:'something knocked off a table, falling',tblBits:'broken bits of something knocked off a table',dripSpots:'ceiling drips (water falling from the vault)','gard.mist':'ground mist','gard.leaves':'falling leaves','gard.air':'motes in the air','gard.wr':'rings on the water (rain, wading)',
  'gard.trail':'your trail through the grass','gard.btr':'bugs\' trails through the grass','gard.edgeCs':'the forest edge\'s rounded corners (layout)','gard.pl':'pool bakes (drawing cache)',
  'gard.beds':'moss beds (ground)','gard.rect':'the grounds\' bounds','gard.deer':'deer (off)'};
const INSP_PICK={mana:'mana_bottle',mod:'boost_orb',bombs:'bomb_pickup',kit:'cure_kit',shield:'shield_pickup'};
const inspList=n=>{try{return n.split('.').reduce((v,k)=>v&&v[k],{gard:typeof gard!=='undefined'?gard:null,LDG:typeof LDG!=='undefined'?LDG:null,SUPP:typeof SUPP!=='undefined'&&CARTM&&!SUPOFF?SUPP:null})}catch(e){return null}};
const INSP={root:null,box:null,card:null,tags:[],idx:null};
// piece lookups by the game's own keys (built on first use: FT is declared later than pieces.js)
function inspIdx(){if(INSP.idx)return INSP.idx;const I={ft:{},decor:{},door:{},style:{},bug:{},char:{}};
  for(const p of Object.values(PIECES)){if(p.ft)I.ft[FT[p.ft]]=p;if(p.decor)I.decor[p.decor]=p;if(p.door)for(const s of p.door)I.door[s]=p;
    if(p.style)I.style[p.style]=p;if(p.bug&&!I.bug[p.bug])I.bug[p.bug]=p/* first wins: the larva shares the millipede's kind */;if(p.kind==='char')I.char[p.id]=p}
  return INSP.idx=I}
function inspRoom(i,j){if(typeof L1R!=='undefined'&&L1R.length){const r=L1R.find(r=>r&&r.has&&r.has(i,j));if(r)return r.id+(r.name?' ('+r.name+')':'')}return ''}
// everything nameable on screen: {p (piece or null), id, box [x0,y0,x1,y1] in canvas px, depth (front-most wins), at [i,j]}
function inspItems(){const I=inspIdx(),out=[],T=TS;
  const add=(p,id,x0,y0,x1,y1,depth,i,j,cre)=>{if(x1<0||y1<0||x0>VW||y0>VH)return;out.push({p,id:p?p.id:id,box:[x0,y0,x1,y1],depth,at:[Math.floor(i),Math.floor(j)],cre})};
  const i0=Math.max(0,Math.floor(camX-VW/2/T)-2),i1=Math.min(W-1,Math.ceil(camX+VW/2/T)+2),j0=Math.max(0,Math.floor(camY-VH/2/T)-2),j1=Math.min(H-1,Math.ceil(camY+VH/2/T)+4);
  // furniture and covers: one entry per connected run of the same type
  const seen=new Set();
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W,f=furn&&furn[k];if(!f||seen.has(k))continue;
    let a=i,b=i,c=j,d=j;const st=[k];seen.add(k);while(st.length){const q=st.pop(),qi=q%W,qj=(q/W)|0;a=Math.min(a,qi);b=Math.max(b,qi);c=Math.min(c,qj);d=Math.max(d,qj);
      for(const n of[q-1,q+1,q-W,q+W])if(n>=0&&n<N&&!seen.has(n)&&furn[n]===f&&Math.abs((n%W)-qi)<=1&&(b-a<8&&d-c<8)){seen.add(n);st.push(n)}}
    const p=I.ft[f];add(p,'furniture '+f,X(a),Y(c)-T,X(b+1),Y(d+1),d+1,a,c)}
  if(typeof decor!=='undefined')for(const q of decor){const p=I.decor[q.kind];add(p,q.kind,X(q.x),Y(q.y+1)-q.h*T,X(q.x+q.w),Y(q.y+1),q.y+.5,q.x,q.y)}
  if(typeof L1C!=='undefined')for(const C of L1C){const p=I.style[C.st];add(p,'column '+C.st,X(C.x),Y(C.y+C.s)-(C.h||5)*T,X(C.x+C.s),Y(C.y+C.s),C.y+C.s,C.x,C.y)}
  for(const h of hearths||[]){const p=PIECES[h.kitchen?'hearth_kitchen':'hearth'];add(p,'hearth',X(h.tx),Y(h.ty+1)-2.5*T,X(h.tx+(h.wide||2)),Y(h.ty+1),h.ty+.5,h.tx,h.ty)}
  for(const d of doors||[])if(d.st&&d.horiz){const p=I.door[d.st];add(p,'door '+d.st,X(d.x),Y(d.y+1)-3*T,X(d.x+(d.w||4)),Y(d.y+1),d.y+.6,d.x,d.y)}
  // the forest and grounds, ledges, the supply camp (INSP_SRC)
  {const u=Math.max(1,Math.round(TS/16));for(const S of INSP_SRC)if(S.box)for(const o of inspList(S.src)||[]){let b;try{b=S.box(o,u)}catch(e){continue}if(!b||b[2]<0||b[0]>VW||b[3]<0||b[1]>VH)continue;const n0=out.length;add(PIECES[S.id],S.id,b[0],b[1],b[2],b[3],b[4],b[5],b[6],S.cre);if(S.hit&&out.length>n0)out[n0].hit=S.hit}}
  // pickups lying out (not hidden in furniture, not yet picked up)
  for(const b of bodies||[]){if(b.dead)continue;const id=Object.keys(PIECES).find(q=>PIECES[q].ft===Object.keys(FT).find(n=>FT[n]===b.ft));if(!id)continue;const r=Math.hypot(b.w,b.h)/2;add(PIECES[id],id,X(b.cx-r),Y(b.cy-r-1),X(b.cx+r),Y(b.cy+r),b.cy+r,b.cx,b.cy)}/* loose (pushed) furniture */
  for(const d of drops||[]){if(d.hid||d.mat||!(d.life>0))continue;const id=INSP_PICK[d.kind];if(!id)continue;add(PIECES[id],id,X(d.x)-.4*T,Y(d.y)-.6*T,X(d.x)+.4*T,Y(d.y)+.3*T,d.y+.3,d.x,d.y)}
  // the bog's soft mud: the ground itself, named wherever nothing else is
  if(typeof gard!=='undefined'&&gard&&gard.crag&&gard.bw){const n0=out.length;add(PIECES.bog_mud,'bog_mud',0,0,VW,VH,-1e6,camX,camY);if(out.length>n0)out[n0].hit=(i,j)=>bogSoft(i+j*W)}
  // creatures: on top of everything else
  const cre=(p,id,x,y,r,h)=>add(p,id,X(x)-r*T,Y(y)-r*T-(h||0)*T,X(x)+r*T,Y(y)+r*T,1e6+y,x,y,1);
  for(const m of mites||[])if(!m.dead)cre(m.larva?PIECES.larva:m.giant?PIECES.forest_centipede:I.bug[m.kind],m.larva?'larva':m.giant?'forest_centipede':m.kind,m.x,m.y,Math.max(.35,m.r*1.6));
  for(const f of foes||[])cre(I.bug[f.kind],f.kind,f.x,f.y,.9,.4);
  for(const b of beetles||[])cre(I.bug.beetle,'beetle',b.x,b.y,1.2);
  for(const c of cents||[])if(c.segs&&c.segs[0])cre(I.bug.centipede,'centipede',c.segs[0].x,c.segs[0].y,1);else if(c.x!==undefined)cre(I.bug.centipede,'centipede',c.x,c.y,1);
  for(const f of folk||[])if(f.state!=='saved')cre(PIECES.survivor,'survivor',f.x,f.y,.45,.8);
  for(const o of npcs||[])cre(PIECES[o.kind],o.kind,o.x,o.y,.6,.9);
  if(P)cre(PIECES.player,'player',P.x,P.y,.45,.8);
  return out}
// the front-most thing under (x,y): creatures first, then the one whose foot is nearest the viewer, then the smallest
function inspPick(x,y){const b0=inspPick0(x,y);if(b0&&!(b0.p&&b0.p.kind==='terrain'))return b0;/* plants stand on the pools and ledges: they win over the ground they grow on */if(typeof gard!=='undefined'&&gard&&gard.weed){const i=Math.floor(camX+(x-VW/2)/TS),j=Math.floor(camY+(y-VH/2)/TS+.3);if(i>=0&&j>=0&&i<W&&j<H&&gard.weed[i+j*W])return{p:PIECES.weeds,id:'weeds',box:[X(i),Y(j)-TS,X(i+1),Y(j+1)],depth:j+1,at:[i,j]}}if(typeof CRY!=='undefined'&&CRY&&!b0){const i=Math.floor(camX+(x-VW/2)/TS),j=Math.floor(camY+(y-VH/2)/TS);if(i>=0&&j>=0&&i<W&&j<H&&CRY.d[i+j*W])return{p:PIECES.crypt_water,id:'crypt_water'+(CRY.d[i+j*W]===2?' (knee deep)':' (ankle)')+(CRY.alg[i+j*W]===2?' scum':' fringe'),box:[X(i),Y(j),X(i+1),Y(j+1)],depth:j+1,at:[i,j]}}return b0}
function inspPick0(x,y){let best=null;for(const it of inspItems()){const[a,b,c,d]=it.box;if(x<a||x>c||y<b||y>d)continue;
  if(it.hit&&!it.hit(Math.floor(camX+(x-VW/2)/TS),Math.floor(camY+(y-VH/2)/TS)))continue;const area=(c-a)*(d-b);if(!best||it.depth>best.depth+1e-6||(Math.abs(it.depth-best.depth)<1e-6&&area<best.area))best=Object.assign(it,{area})}return best}
function inspEl(){if(INSP.root)return INSP.root;const r=INSP.root=document.createElement('div');r.id='insp';
  r.style.cssText='position:fixed;left:0;top:0;width:0;height:0;z-index:60;pointer-events:none;font:12px/1.35 ui-monospace,Menlo,Consolas,monospace';
  const st=document.createElement('style');st.textContent='#insp .ib{position:absolute;border:1px solid #ffd24a;box-shadow:0 0 0 1px #000}#insp .il{position:absolute;transform:translate(-50%,-100%);background:rgba(8,8,14,.82);color:#ffd24a;padding:0 4px;border-radius:3px;white-space:nowrap}#insp .il.n{color:#9aa}#insp .ic{position:absolute;white-space:nowrap;background:rgba(10,11,18,.95);color:#e8e2d4;border:1px solid #ffd24a;border-radius:6px;padding:8px 10px;pointer-events:auto;user-select:text;min-width:220px}#insp .ic b{color:#ffd24a}#insp .ic a{color:#8ac4ff}#insp .ic .k{color:#8a8f9e}#insp .hint{position:absolute;white-space:nowrap;background:rgba(10,11,18,.9);color:#ffd24a;padding:3px 8px;border-radius:4px}';
  document.head.appendChild(st);document.body.appendChild(r);return r}
function inspCard(it){if(!it)return '';const p=it.p,f=p&&PIECE_FILES[p.id],room=inspRoom(it.at[0],it.at[1]),sub=p&&p.studio&&p.studio[0];
  const line=`${it.id} @ ${it.at[0]},${it.at[1]}${room?' in '+room.split(' ')[0]:''}`;
  return `<div><b>${it.id}</b> ${p?p.label:'(not a piece yet)'}</div>`+
    (p?`<div><span class=k>kind</span> ${p.kind}${p.bug?' ('+p.bug+')':''}</div>`:'')+
    (f?`<div><span class=k>file</span> src/${f}</div>`:'')+(p&&p.drawnBy?`<div><span class=k>drawn by</span> ${p.drawnBy}</div>`:'')+
    `<div><span class=k>tile</span> ${it.at[0]},${it.at[1]}${room?' · '+room:''}</div>`+
    (sub?`<div><a href="#studio&subj=${sub}" target="_blank">open in studio</a></div>`:'')+
    `<div class=k style="margin-top:4px">${line}</div>`}
// once a frame, after draw()
function inspFrame(){const on=(INSPECT||LABELS)&&state==='play'&&!SCHEM&&!STUDIO;if(!on){if(INSP.root&&INSP.root.childNodes.length)INSP.root.innerHTML='';return}
  const r=inspEl(),cr=cv.getBoundingClientRect();r.style.left=cr.left+'px';r.style.top=cr.top+'px';let h='';
  if(LABELS){const its=inspItems().filter(q=>(!q.cre||q.id!=='player')&&q.id!=='bog_mud'/* the ground under everything: named on hover only */).slice(0,160);for(const q of its){const[a,b,c]=q.box;h+=`<div class="il${q.p?'':' n'}" style="left:${Math.max(40,Math.min(VW-40,(a+c)/2))}px;top:${Math.max(62,Math.min(VH-40,b))}px">${q.id}</div>`/* kept on screen, below the HUD */}}
  if(INSPECT){const it=INSPIN||(INSPM&&inspPick(INSPM.x,INSPM.y));
    if(it){const[a,b,c,d]=it.box;h+=`<div class=ib style="left:${a}px;top:${b}px;width:${c-a}px;height:${d-b}px"></div>`;
      if(INSPIN){const cx=Math.min(Math.max(8,c+8),VW-260),cy=Math.max(8,Math.min(b,VH-140));h+=`<div class=ic style="left:${cx}px;top:${cy}px">${inspCard(it)}</div>`}
      else h+=`<div class=il style="left:${(a+c)/2}px;top:${b}px">${it.id}</div>`}
    h+=`<div class=hint style="left:8px;top:${VH-30}px">INSPECT · hover to name · click to pin · U unlit ${UNLIT?'ON':'off'} · I or Esc to resume</div>`}
  if(h!==INSP.h){INSP.h=h;r.innerHTML=h}}
function setUnlit(on){if(!!UNLIT===!!on)return;UNLIT=on?1:0;FSPR.clear();FLC.c=null;if(shadeWall.fc)shadeWall.fc.clear();looksBtn()}// lit sprites and floor are cached: drop them
function setInspect(on){INSPECT=on?1:0;INSPIN=null;INSPM=null;if(!on){mouse=null;setUnlit(0)}}
addEventListener('keydown',e=>{if(state!=='play'||STUDIO||(e.target&&e.target.closest&&e.target.closest('input,select,textarea')))return;const k=e.key.toLowerCase();
  if(k==='i'){setInspect(!INSPECT);e.stopImmediatePropagation();e.preventDefault()}
  else if(k==='k'){LABELS=!LABELS;e.stopImmediatePropagation();e.preventDefault()}
  else if(INSPECT&&k==='u'){setUnlit(!UNLIT);e.stopImmediatePropagation();e.preventDefault()}
  else if(INSPECT&&k==='escape'){setInspect(0);e.stopImmediatePropagation();e.preventDefault()}},true);
// while inspecting, the mouse belongs to the tool: the game never sees it (cards keep their links)
for(const ev of['pointerdown','pointermove','pointerup','click','contextmenu'])addEventListener(ev,e=>{if(!INSPECT)return;if(e.target&&e.target.closest&&e.target.closest('#insp .ic'))return;
  const cr=cv.getBoundingClientRect(),[x,y]=zoomPt(e.clientX-cr.left,e.clientY-cr.top);
  if(ev==='pointermove')INSPM={x,y};else if(ev==='pointerdown'&&e.button===0){INSPM={x,y};INSPIN=inspPick(x,y)}
  e.stopImmediatePropagation();if(ev!=='pointermove')e.preventDefault()},true);
