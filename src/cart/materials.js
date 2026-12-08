// ---- materials: chitin from kills, salvage from fixed spots and decoys. Walk over them; a short pull, no magnet. They stay put, but strays carry them off ----
const MATC={chitin:'c',salvage:'s'};
function matDrop(x,y,kind,v){if(!CARTM||v<=0||(NOCART&&(kind==='salvage'||kind==='chitin')))return;/* no salvage or chitin any more (owner, Dec 6) */for(const d of drops)if(d.mat&&d.kind===kind&&!d.pull&&Math.hypot(d.x-x,d.y-y)<.45&&d.v<CART_STACK*2){d.v+=v;return}
  const tx=Math.floor(x),ty=Math.floor(y);if(isSolid(tx,ty)){for(const[a,b]of[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1]])if(!isSolid(tx+a,ty+b)){x=tx+a+.5;y=ty+b+.5;break}}
  drops.push({x:x+rnd(-.15,.15),y:y+rnd(-.12,.12),kind,v,life:1e9,mat:1,ph:Math.random()*6.283})}
function matPick(d,dt){if(state!=='play'||deathT>0)return;const dd=Math.hypot(d.x-P.x,d.y-P.y);
  if(d.kind==='part'){if(dd<.7&&!P.part&&!(d.web>0)&&!(d.guard&&d.guard.some(g=>!g.dead))){P.part=d.part;d.life=0;sfx('thud');txt(P.x,P.y-.8,d.part==='frame'?'the cart frame':'a cart wheel','#c8b8a0',15)}return}
  if(d.kind==='key'){if(dd<.7){P.key=true;d.life=0;sfx('clang')}return}
  if(d.kind==='mask'){if(dd<.7){P.maskParts=(P.maskParts||0)+1;d.life=0;sfx('pickup')}return}
  if(dd<.95||d.pull){d.pull=1;const k=Math.min(1,dt*7/Math.max(.2,dd));d.x+=(P.x-d.x)*k;d.y+=(P.y-d.y)*k;
    if(Math.hypot(d.x-P.x,d.y-P.y)<.3){d.life=0;if(d.kind==='pack'){P.carry.c+=d.c||0;P.carry.s+=d.s||0;if(d.mods){for(const[k,n]of d.mods)modGive(k,n);txt(P.x,P.y-.9,'Got my kit back','#e8d070',16)}}else P.carry[MATC[d.kind]]+=d.v;sfx.v=.5;sfx('pickup');sfx.v=1}}}
// chitin off a kill: small bugs about 1 in 17 (finale waves 1 in 8), big bugs a handful
function cartOnKill(m){if(!CARTM||NOCART)return;if(m.thief&&m.thief.n>0)matDrop(m.x,m.y,m.thief.kind,m.thief.n);if(m.carry)drops.push({...m.carry,x:m.x,y:m.y,pull:0});
  if(m.thief||m.carryOnly)return;const fin=m.nest&&m.nest.script&&m.nest.bi>=m.nest.script.length;
  /* about 1 in 17 (1 in 8 in a finale) in the first zone; thinner as the swarms grow, so the wings pay about the same (1 in 10 paid ~1.6x the upgrades: see BACKLOG) */const thin=m.nest&&m.nest.wk?RAMP[0].k/m.nest.wk:1;
  if(Math.random()<(fin?.12:.06)*thin){matDrop(m.x,m.y,'chitin',1);lt('kill',1)}}
const bigDrop=(x,y)=>{if(CARTM){const v=3+Math.floor(Math.random()*3);matDrop(x,y,'chitin',v);lt('big',v)}};
// fixed salvage spots: a few in every room off the hub, tucked by walls and corners (seeded by the level)
function matSpots(){const rs=L1R.filter(r=>r.id!=='hub'&&r.id!=='great'&&r.kind==='room'),pick=[];
  for(const r of rs){const n=r.w*r.h>200?2:1;for(let q=0,tr=0;q<n&&tr<80;tr++){const[rx,ry,rw,rh]=r.rects[0],x=rx+1+Math.floor(Math.random()*(rw-2)),y=ry+1+Math.floor(Math.random()*(rh-2)),k=x+y*W;
    if(isSolid(x,y)||furn[k]||(lvl&&lvl[k])||(stair&&stair[k])||(water&&water[k]))continue;let wall=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(isSolid(x+a,y+b))wall++;if(!wall||pick.some(p=>Math.hypot(p[0]-x,p[1]-y)<6))continue;pick.push([x,y]);q++}}
  for(const[x,y]of pick){drops.push({x:x+.5,y:y+.5,kind:'salvage',v:3,life:1e9,mat:1,ph:Math.random()*6.283});lt('spotS',3)}}
