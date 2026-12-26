/* Crowd spacing: every walking creature (crawlers, beetles, spiders and the other foes, the template creatures) keeps its body apart from every other, whatever the kinds, so none stand on top of another. A heavier body gives way less. Flyers, the dug-in and the rolled-up are left out; so are the dead and the ghoul packs (they space themselves). The crawlers with a step of their own (helm, ram, flea) skip the spacing in updMites, so this pass is what keeps those apart. Run once a step after the creatures have moved. */
const CROWD={CELL:1.4,GAP:1.05,BEETLE:[.5,5],BEETLE_BIG:[.75,8],GIVE:30,SOLID:.36,PUSH:16/* tiles/s a huge one moves him out of its way */};
function crowdBodies(big){const B=[];/* big: all but the crawlers underfoot */
  if(!big)for(const m of mites){if(m.dead||m.fly||m.air||m.dig||m.drop||m.pin||m.ball>0||m.climb>0||m.ring||m.form)continue;{const r=mBody(m);B.push({o:m,r,w:r*r*10,m:1})}}
  for(const b of beetles){if(b.dead)continue;const k=b.big?CROWD.BEETLE_BIG:CROWD.BEETLE;B.push({o:b,r:k[0],w:k[1],m:0})}
  for(const f of foes){if(f.dead)continue;B.push({o:f,r:f.r||.3,w:(f.r||.3)*(f.r||.3)*10,m:0})}
  for(const p of crOrd()){const F=p.foe;if(!F||F.air)continue;for(const e of F.list()){if(e.fly||e.air||e.dead||!F.live(e)||(e.z||0)>.5||(e.def&&e.def.fly))continue;B.push({o:e,r:F.r(e)*.8,w:F.r(e)*F.r(e)*10,m:0})}}
  return B}
/* the solid lengths of the long ones with a body hook (a snake's): [its owner, [x, y, r], 1 if it is a body left lying] */
function crowdLong(){const L=[];for(const p of crOrd()){const F=p.foe;if(!F||!F.body)continue;for(const e of F.list()){const C=F.corpse&&!e.pin&&!e.studio&&F.corpse(e);if(C){for(const q of C)L.push([e,q,1]);continue}if(e.fly||e.air||e.dead||!F.live(e)||(e.z||0)>.5)continue;for(const q of F.body(e))L.push([e,q])}}return L}
function crowdApart(dt){if(STUDIO)return;const B=crowdBodies();if(B.length<2)return;const C=CROWD.CELL,G=new Map(),k=Math.min(1,dt*CROWD.GIVE);
  for(let i=0;i<B.length;i++){const o=B[i].o;const key=Math.floor(o.x/C)*65536+Math.floor(o.y/C);let A=G.get(key);if(!A)G.set(key,A=[]);A.push(i)}
  const open=(x,y)=>!isSolid(Math.floor(x),Math.floor(y))&&!(gard&&gard.wet&&wetTile(x,y));
  for(let i=0;i<B.length;i++){const a=B[i],ao=a.o,gx=Math.floor(ao.x/C),gy=Math.floor(ao.y/C);
    for(let y=gy-1;y<=gy+1;y++)for(let x=gx-1;x<=gx+1;x++){const A=G.get(x*65536+y);if(!A)continue;for(const j of A){if(j<=i)continue;const b=B[j],bo=b.o;const ex=ao.x-bo.x,ey=ao.y-bo.y,d0=(a.r+b.r)*CROWD.GAP,e2=ex*ex+ey*ey;if(e2>=d0*d0)continue;let e=Math.sqrt(e2),ux,uy;if(e<1e-3){const q=Math.random()*6.283;ux=Math.cos(q);uy=Math.sin(q);e=0}else{ux=ex/e;uy=ey/e}
      const f=(d0-e)*k,wa=b.w/(a.w+b.w),wb=1-wa,ax=ao.x+ux*f*wa,ay=ao.y+uy*f*wa,bx=bo.x-ux*f*wb,by=bo.y-uy*f*wb;
      if(open(ax,ay)){ao.x=ax;ao.y=ay}if(open(bx,by)){bo.x=bx;bo.y=by}}}}
  /* nor on a long body: every segment of a millipede or a forest centipede is solid to the rest (Gage, Dec 23: they walked all over each other); its own head follows its own trail */
  const S=[];for(const m of mites){if(m.dead||m.kind!=='milli'||!m.tr||m.fly||m.dig)continue;const r=m.giant?GMIL.BODY:mBody(m);for(const q of gmilliSegs(m))S.push(q[0],q[1],r,m)}
  for(const[o,q]of crowdLong())S.push(q[0],q[1],q[2],o);/* and along a snake's */
  if(S.length)for(const b of B){const o=b.o;for(let s=0;s<S.length;s+=4){if(S[s+3]===o)continue;const ex=o.x-S[s],ey=o.y-S[s+1],d0=b.r+S[s+2];if(ex>d0||ex<-d0||ey>d0||ey<-d0)continue;const e2=ex*ex+ey*ey;if(e2>=d0*d0)continue;const e=Math.sqrt(e2)||1e-3,f=(d0-e)*k,nx=o.x+ex/e*f,ny=o.y+ey/e*f;if(open(nx,ny)){o.x=nx;o.y=ny}}}
  /* and none stands inside him (Gage, Dec 22: their bodies clipped into his): each keeps its body's edge at his (PBODY); he doesn't give way */
  if(P.hp>0)for(const b of B){const o=b.o,ex=o.x-P.x,ey=o.y-P.y,d0=b.r+PBODY,e2=ex*ex+ey*ey;if(e2>=d0*d0)continue;const e=Math.sqrt(e2)||1e-3,f=(d0-e)*k,nx=o.x+ex/e*f,ny=o.y+ey/e*f;if(open(nx,ny)){o.x=nx;o.y=ny}}}
/* a creature holds its ground: walking into one stops him at its edge (he slides round it), he never shoves it along. Only his own step toward it is taken back, so one that
   comes at him can't drag or trap him. A huge one (its foe.shove) does push him aside, or its head would swing right through him. The crawlers and anything else under CROWD.SOLID across still scatter from his feet, or a swarm would wall him in. ox, oy: where he stood before his step */
function crowdHold(ox,oy,dt){if(STUDIO||P.hp<=0)return;const hold=(x0,y0,r,big)=>{const ex=P.x-x0,ey=P.y-y0,d0=r+PBODY,e=Math.hypot(ex,ey);if(e>=d0)return;
    const c=Math.max(Math.min(d0-e,Math.hypot(ox-x0,oy-y0)-e),big?Math.min(d0-e,dt*CROWD.PUSH):0);if(c<=0)return;const [ux,uy]=e>1e-3?[ex/e,ey/e]:[Math.sign(ox-x0)||1,0],x=P.x+ux*c,y=P.y+uy*c;if(!isSolid(Math.floor(x),Math.floor(y))){P.x=x;P.y=y}},off=o=>o.st==='hold'||o.st==='die'||o.rider/* one coiled round him holds him its own way */;
  for(const b of crowdBodies(1)){const o=b.o;if(b.r<CROWD.SOLID&&!(o.def&&o.def.snake)||off(o))continue;hold(o.x,o.y,b.r)}
  for(const[o,q,dead]of crowdLong())if(dead||!off(o))hold(q[0],q[1],q[2],dead||foeP(o).shove)}
