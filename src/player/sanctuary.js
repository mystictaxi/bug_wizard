// ---- sanctuaries: places where he puts his sword and staff away by himself and goes about with empty hands (a bar, a friend's house). Any room or area
// of any map can be one: "sanctuary":1 on its region in a level's JSON, or Sanctuary in the map editor's room panel (paint.inn's rooms).
// Going in through a door he does it as the door opens: the sword goes over his shoulder into his pack, then the staff. Going out, he takes them
// out again the same way, quicker. While they are away there is no attack of any kind: no swing, cast, shield, bomb or ring of fire. His gear stays in its slots
// (gearWorn); gearOn (src/player/gear.js) says what is in his hands.
//   P.put  how far it has got: 0 all in hand .. 1 all away. up, sw, st, end: where each set pose gives way to the next (the sword held up, the sword gone, the staff drawn in, the staff gone)
const SANC={T:.9/* s to put everything away */,back:.5/* s to take it out */,up:.18,sw:.4,st:.5,end:.8,reach:2.4/* tiles from a door just opened into one: further off, he takes them out again */,edge:1/* tiles past its floor before they come out: no flicker in the doorway */,of:null,L:[],K:null/* its tiles, for the ways creatures find */,hid:false/* he is in one: nothing hunts him or can hurt him there */};
const IN_SANC=[['','No'],['1','Yes: sword and staff put away']];
/* the sanctuaries' floors on this map, [x, y, w, h] */
function sancs(){if(!L1R)return[];if(SANC.of!==L1R){SANC.of=L1R;SANC.L=[];SANC.K=null;for(const r of L1R)if(r&&r.i>=0&&L1.regions[r.i]&&+L1.regions[r.i].sanctuary)SANC.L.push(...r.rects);if(SANC.L.length){const K=SANC.K=new Uint8Array(N);for(const[x,y,w,h]of SANC.L)for(let b=y;b<y+h;b++)K.fill(1,x+b*W,x+w+b*W)}}return SANC.L}
const sancK=()=>(sancs(),SANC.K);
const sancIn=(L,x,y,m=0)=>L.some(([a,b,w,h])=>x>=a-m&&x<=a+w+m&&y>=b-m&&y<=b+h+m),sancAt=(x,y,m)=>sancIn(sancs(),x,y,m);
/* does another map start him in one: a built map by its name (src/world/door-travel.js), or an editor map's own data */
function sancStart(J){if(!J)return false;const[x,y]=J.start,I=J.paint&&J.paint.inn;if(I){const r=I.rooms[inFloorAt(J)(Math.floor(x),Math.floor(y))-1];return!!(r&&+r.sanctuary)}return sancIn((J.regions||[]).filter(r=>+r.sanctuary).flatMap(r=>r.rects),x,y)}
const sancMap=to=>sancStart({crypt:L1CR,forest:L1FO,bog:L1CG,tower:L1TW}[to]);
/* a door has just been opened (wdOpen): if a sanctuary lies on its other side he starts now, as it swings */
function sancDoor(d){const x=d.x+d.w/2,f=P.y<d.y+.5?1:-1;if(sancAt(x,d.y+.5+f*1.2)&&!sancAt(P.x,P.y))P.putD=[x,d.y+.5]}
/* should they be away now */
function sancWant(){if(DTR.on&&DTR.ph==='out')return!!DTR.sanc;if(sancAt(P.x,P.y,P.put>0?SANC.edge:0)){P.putD=null;return true}
  if(P.putD&&Math.hypot(P.x-P.putD[0],P.y-P.putD[1])>SANC.reach)P.putD=null;return!!P.putD}
/* once a tick. A map that begins in one begins with them away */
function sancTick(dt){SANC.hid=!STUDIO&&sancAt(P.x,P.y,P.put>0?SANC.edge:0);if(STUDIO||!BOTH())return;const w=sancWant(),a=P.put;if(a==null){P.put=w?1:0;if(w)updBtns();return}if(a===(w?1:0))return;
  const b=P.put=clamp(a+(w?dt/SANC.T:-dt/SANC.back),0,1),past=q=>w?a<q&&b>=q:a>q&&b<=q;
  if(w&&a===0){/* whatever he was doing with them stops */jets.length=0;FJ.on=0;P.jetT=0;P.swordT=0;P.swPend=null;P.swReq=0}
  if(past(SANC.up)&&GEAR.worn[0])sfx('sheathe');if(past(SANC.end)&&GEAR.worn[1])sfx('stow');if(past(SANC.sw)||past(SANC.end)||b===0||b===1)updBtns()}
/* is what he wears in this hand (0 right, 1 left) away */
const handPut=i=>P.put>=(i?SANC.end:SANC.sw);
/* ---- the poses. The sword: held up, then point down over his shoulder into the pack, by facing (P.d8), as WZ_RS gives it (src/player/wizard.js): [hand x, y from his soles in art px,
   the blade's angle, behind him, hand and guard in front, only the hilt left showing]. His hand stays by his shoulder: short arms */
const SANC_UP=[[1,-16,-1.6,0],[-4,-16,-1.6,0],[-8,-16,-1.6,0],[-9,-16,-1.5,1,1],[-6,-16,-1.6,1],[-8,-16,-1.5,1],[9,-16,-1.5,1],[10,-16,-1.6,0]],
  SANC_IN=[[-7,-19,1.75,1,1],[-8,-19,1.6,1,1],[-8,-19,1.6,1,1],[-6,-19,1.5,1,1],[7,-19,1.4,1,1],[4,-19,1.5,0,0,1],[4,-19,1.6,0,0,1],[-2,-19,1.6,0,0,1]];
const sancBlade=d8=>P.put>0?(P.put<SANC.up?SANC_UP:SANC_IN)[d8]:null;
/* the staff: held in before him (his casting frame) for a beat, then gone */
const sancStaff=()=>P.put>=SANC.st&&P.put<SANC.end&&gearOn('torch');

/* ---- no enemy goes into one, of any kind, on any map. Their ways round (movement-fields.js, furniture-shove.js) leave it out; while he is inside they let him go and
   wander (terrLost, and SANC.hid in each kind that has no ground of its own); and sancKeep, after they have all moved, stops whatever comes to its door:
   nothing walks, lunges, flies or is thrown in. One put down inside, before it is ever seen, stands at the nearest floor outside instead */
function sancEach(f){for(const m of mites)if(!m.dead&&!(m.climb>0)&&!m.lad)f(m,mBody(m));for(const b of beetles)if(!b.dead)f(b,.5*(b.big||1));for(const e of foes)if(!e.dead)f(e,e.r||.3);for(const g of ghouls)if(!g.lad)f(g,.4);
  for(const c of cents)if(!c.dead)f(c.segs[0],SEGR*(c.sz||1),c);for(const b of skBugs)f(b,.2);for(const e of bogFoes())if(bogFoeLive(e))f(e,bogFoeR(e))}
function sancKeep(){if(STUDIO||!sancs().length)return;if(SANC.hid&&P.gheld)grabLetGoAll();
  sancEach((o,r,c)=>{if(o.studio||o.pin||(o.z||0)>40/* px up: over the roof */)return;const m=Math.max(SANC.edge,r),ok=(x,y)=>!sancAt(x,y,m)&&!isSolid(Math.floor(x),Math.floor(y)),x0=o.snX,y0=o.snY;
    if(!sancAt(o.x,o.y,m)){o.snX=o.x;o.snY=o.y;return}
    if(x0==null||sancAt(x0,y0,m)){const q=sancOut(o.x,o.y,m);if(q){o.x=o.snX=q[0];o.y=o.snY=q[1];if(o.tr)o.tr=[];if(c)c.trail=[{x:o.x,y:o.y}]}else{(c||o).dead=true;o.gone=1}return}
    const a=Math.atan2(y0-o.y,x0-o.x);if(ok(o.x,y0))o.y=y0;else if(ok(x0,o.y))o.x=x0;else{o.x=x0;o.y=y0}o.snX=o.x;o.snY=o.y;/* along its edge if it can */
    if(o.vx!=null){o.vx*=-.5;o.vy*=-.5}if(o.wa!=null)o.wa=a;if(o.pa!=null)o.pa=a;/* and it turns away */if(o.state==='charge'){o.state='rest';o.restT=o.mini?MINI_REST:REST_T;o.cv=0}});
  const out=s=>!sancAt(s.x,s.y);prShots=prShots.filter(out);webs=webs.filter(out);foeJets=foeJets.filter(out);globs=globs.filter(g=>!sancAt(g.x,g.y,SANC.edge))}
/* the nearest open floor outside, by the way out of its doors; null if there is none */
function sancOut(x,y,m){const s=Math.floor(x)+Math.floor(y)*W,seen=new Set([s]),Q=[s];for(let i=0;i<Q.length&&i<6000;i++){const k=Q[i],a=k%W,b=(k/W)|0;if(!solid[k]&&!sancAt(a+.5,b+.5,m))return[a+.5,b+.5];
    for(const[u,v]of DIRS){const p=a+u,q=b+v,j=p+q*W;if(p<1||q<1||p>=W-1||q>=H-1||seen.has(j)||solid[j]&&!furn[j])continue;seen.add(j);Q.push(j)}}return null}
/* one with no wandering of its own, while he is out of its reach in there: a step of the shared one (wander.js) at sp tiles a second. True if it moved */
function sancRoam(e,dt,sp){const v=wanStep(e,wanOf(e),dt),s=sp*v*dt,x=e.x+Math.cos(e.wa)*s,y=e.y+Math.sin(e.wa)*s;if(!v)return false;if(!isSolid(Math.floor(x),Math.floor(e.y)))e.x=x;if(!isSolid(Math.floor(e.x),Math.floor(y)))e.y=y;return true}
