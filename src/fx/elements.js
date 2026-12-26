// ELEMENTS: what a core stone makes of his magic. The staff holds one core, and the core names its element (GEAR_IT's el, src/player/gear.js); the fire core has none: plain fire
// (flame-stream.js). The staff's head never goes out, and the attack comes out of it: a glowing crystal ball in its colours, on fire for fire (staff-orb.js); from there each element has its own shot, its own burst where it lands and its own sound,
// never fire in another colour. Everything his magic throws carries its element (c on what is drawn, el on the jets that hit), so all of it is looked up here. A new element is one entry:
//   pal    its four flat colours, dark to light (src/render/crt-shader.js leaves them as drawn: they go in FJ_FP too)
//   hit    the colour a creature turns while it is held on it;  sheen: every so many art pixels a pale glint across it (0 = it flickers, as fire does)
//   snd    [pitch, loudness] of the stream's noise, the fire's being [760, 1]
//   (every element's shot flies dead level, straight out from the torch's flame: magic, it has no weight. Only fire lifts as it goes)
//   spray  how far it opens up and down on the way (tiles a second)
//   drift  how its loose cloud moves: fire's climbs at 1, 0 hangs where it is;  rest: how long the shot's end takes to thin out (s)
//   shard  how much of the shot is solid pieces, len: how long they are (art pixels)
//   thr    how thick its cloud must be for each colour step, heat(v,x,y,ns): the grain that cuts it (v: how much is there; x,y in screen pixels fixed to the ground)
//   splash where it strikes a big body
//   rim    [bright, dim] the torch's rim on him and on the creatures near it;  chip: which of the four a splinter or spark goes through as it dies
//   orb    the crystal ball: c its four colours, dark to light; bits(casting): what plays round it now, [x, y, which colour, behind it?] in art pixels off its middle
//   strike no stream but bolts (elStrike): every: seconds between two bursts, veins: thin bolts in each, fan: how far they spread (radians), grab: how far to either side of his aim it finds a creature by itself (radians), jumps: how many more one leaps to, leap: how far (tiles, edge to edge), hold: how long one stays drawn (s), each its own while either side of it
//   bomb   what his bombs do with this core in (core-bombs.js)
//   beat   how much of what plain fire does it does straight ahead (1 if not said)
/* the lightning ball's veins: crooked lines hugging the ball, one or two art pixels off its black outline and never further, so the ball stays round. Each stays alive while it creeps round the ball and
   its kinks crawl, so it reads as a vein and never as a spark. A loop of 24 frames, quicker while he casts */
const VEIN_N=24,VEINS=[];function orbVeins(on){const n=Math.floor(t*(on?20:12))%VEIN_N;if(VEINS[n])return VEINS[n];const o=[],at=new Set(),w=n/VEIN_N*6.283,R0=ORB_R+1.1,R1=ORB_R+2.75,
    put=(x,y,c,lo=R0)=>{const id=x+','+y,d=Math.hypot(x+.5,y+.5);if(d>lo&&d<R1+.35&&!at.has(id)){at.add(id);o.push([x,y,c,0])}},P2=(a,r)=>[Math.cos(a)*r-.5,Math.sin(a)*r-.5],
    line=(p,q,c,lo)=>{const k=Math.max(1,Math.ceil(Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]))));for(let e=0;e<=k;e++)put(Math.round(p[0]+(q[0]-p[0])*e/k),Math.round(p[1]+(q[1]-p[1])*e/k),c,lo)};
  const fr=n%12<5/* for part of each loop one vein runs over the ball's face, in front of it, not only round it */;
  for(let i=0;i<3;i++){const A=w/3+i*2.094/* a third of a turn a loop: each ends where the next began */,F=fr&&i===0;let q=null;for(let k=0;k<=5;k++){const p=P2(A+k*.27+.1*Math.sin(w*2+k*2.1),F&&k&1?.6:(k&1?R1:R0+.35)+.3*Math.sin(w*3+k*1.7));if(q)line(q,p,k===3?3:k===1||k===5?(k===5?4:1):2,F?0:R0);q=p}}
  return VEINS[n]=o}
const ELEM={
  /* frost: a blast of ice needles and cold powder shot straight out; what it strikes throws splinters */
  cold:{bomb:{k:.33,snd:'frostbomb',ring:'224,240,255',chill:3,dome:{R:2.5,T:4,slow:.35}},
    pal:[[20,80,160],[40,112,240],[80,164,255],[224,240,255]],hit:[88,160,255],sheen:9,rim:['#50a4ff','#26527f'],chip:[3,2,1],snd:[2700,.55],
    orb:{c:['#1450a0','#2870f0','#50a4ff','#e0f0ff'],bits(on){/* ice crystals going slowly round it, passing behind */const o=[];for(let i=0;i<4;i++){const a=t*(on?2.6:1.1)+i*1.571,x=Math.round(Math.cos(a)*4.5),y=Math.round(Math.sin(a)*2.2+(i%2?-1:1)),b=Math.sin(a)<0;
      o.push([x,y,3,b],[x,y-1,2,b],[x,y+1,2,b]);if(i%2)o.push([x-1,y,2,b],[x+1,y,2,b]);else o.push([x,y-2,2,b])}return o}},
    spray:.45,drift:0,rest:.12,shard:.3,len:[5,9],
    thr:[.1,.34,.52,.76,2,2],
    heat(v,x,y,ns){const c=Math.cos(P.aim),s=Math.sin(P.aim),u=x*c+y*s,w=y*c-x*s/* long streaks down the shot */;return v*(.2+1.15*(fjN(u*ns*.35-t*3,w*ns*1.7)*.65+fjN(x*ns*2.6,y*ns*2.6)*.35))},
    splash(s,f,cx,cy,R,u,box,C){/* a star of splinters flying apart, then dropping */
      if(f<.4){const a=(f<.2?4:2.5)*R;box(cx,cy,1.6*R,C[2]);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])for(let d=0;d<=a;d+=u)box(cx+i*d,cy+j*d,u/2,d>a*.6?C[1]:C[0])}
      for(let i=0;i<9;i++){const a=s.sd+i*.698+Math.sin(s.sd+i*5.1)*.25,ca=Math.cos(a),sa=Math.sin(a),d=(2+f*9)*R*(.65+.35*Math.abs(Math.sin(s.sd*3+i))),n=Math.max(1,Math.round((1-f)*4*R/u));
        for(let k=0;k<n;k++)box(cx+ca*(d+k*u),cy+sa*(d+k*u)*.8+f*f*6*R,u/2,k===n-1&&f<.7?C[0]:k?C[1]:C[2])}}},
  /* lightning: jagged bolts crack from the torch to the first thing in their way and leap on from it to whatever is near, violet sparks where they land */
  bolt:{bomb:{k:.5,snd:'boltbomb',ring:'132,72,224',stun:1.8,R:3.5,leap:4,jumps:8,hits:8/* bolts' worth of harm where it leaps */,every:.055,T:.5},
    pal:[[132,72,224],[232,180,32],[255,232,120],[255,252,232]],hit:[255,232,120],sheen:0,rim:['#e8c458','#7c6426'],chip:[3,0,0],snd:[3600,.3],
    orb:{c:['#a86410','#e8b420','#ffe878','#fffce8','#8448e0'/* some of its veins' tips */],bits:on=>orbVeins(on)},
    spray:0,drift:0,rest:0,shard:1,beat:.67,
    strike:{every:.07,veins:3,fan:.34,grab:.6,jumps:3,leap:4,hold:.085},
    splash(s,f,cx,cy,R,u,box,C){/* a knot of light, then short crooked arcs crawling off it */
      if(f<.45){box(cx,cy,(f<.2?2.6:1.6)*R,C[1]);box(cx,cy,(f<.2?1.4:.8)*R,C[0])}
      for(let i=0;i<5;i++){let a=s.sd+i*1.257,x=cx+Math.cos(a)*2*R,y=cy+Math.sin(a)*2*R;const n=Math.round((2+f*5)*R/u);
        for(let k=0;k<n;k++){a+=Math.sin(s.sd*7+i*3.3+k*2.1+Math.floor(f*4)*1.7)*.8;x+=Math.cos(a)*u;y+=Math.sin(a)*u;if(k>=n*(f-.35))box(x,y,u/2,f>.6?C[3]:k%3?C[1]:C[0])}}}}};
for(const k in ELEM)ELEM[k].hex=ELEM[k].pal.map(c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''));
/* the element of the core in his staff, or null: plain fire */
const elOn=()=>BOTH()&&gearOn('torch')&&GEAR_IT[GEAR.core[0]].el||null,coldOn=()=>elOn()==='cold';
const EL_KEYS=Object.keys(ELEM);
/* loose splinters knocked off at x,y,h (tiles), flying roughly along vx,vy; they drop and skip on the floor */
function elChips(c,x,y,h,vx,vy,n){for(let i=0;i<n;i++)FJ.sp.push({c,x,y,h,vx:vx+rnd(-1.6,1.6),vy:vy+rnd(-1,1),vh:rnd(.6,2.6),age:0,life:rnd(.25,.5),nb:1})}
/* every creature his magic can go for by itself now: [x, y, the creature, its radius, 1 if el does nothing to it], a long one at several places. Not the calm, the harmless or the hidden */
function elFoes(el){const o=[],put=(x,y,e,r,im)=>{if(!leftBe(e))o.push([x,y,e,r,im])};
  for(const m of mites)if(!m.dead&&!(m.climb>0)&&m.kind!=='moth')put(m.x,m.y,m,m.r);for(const b of beetles)if(!b.dead)put(b.x,b.y,b,.5);for(const f of foes)if(!f.dead)put(f.x,f.y,f,f.r||.4);
  for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die')put(g.x,g.y-.3,g,.4);
  for(const e of bogFoes())if(bogFoeLive(e)){const[ax,ay]=bogFoeAt(e),im=foeImm(e,el)?1:0;put(ax,ay,e,bogFoeR(e),im);const B=foeP(e).body;if(B)for(const[x,y,q]of B(e)||[])put(x,y,e,q,im)}
  if(gard&&gard.striders)for(const S of gard.striders)if(S.big&&!S.dead)put(S.x,S.y,S,.5);for(const c of cents)if(!c.dead)for(const s of c.segs)if(!s.hidden)put(s.x,s.y,c,SEGR*(c.sz||1));for(const e of skulls)if(e.st!=='dead'&&e.st!=='dying')put(e.x,e.y-.6,e,1.4);return o}
/* one crooked vein from a to b ([x, y, height], tiles): its corners, pulled off the straight by up to a fifth of a tile, less at both ends. o: w 1 = the bright one of a burst, 0 a hair;
   bow: how far its middle bellies out to one side (tiles); tip: it lands on nothing, so it thins and breaks up toward its end; own: rides along with him, as his stream does; back: thrown behind him; to: how far up the map the creature it is thrown at stands (boltUp) */
function elJag(a,b,c,o){const d=Math.hypot(b[0]-a[0],b[1]-a[1])||.01,n=Math.max(2,Math.ceil(d/.27)),px=-(b[1]-a[1])/d,py=(b[0]-a[0])/d,pts=[a],bow=o.bow||0;
  for(let i=1;i<n;i++){const u=i/n,q=rnd(-.2,.2)+bow*Math.sin(Math.PI*u);pts.push([a[0]+(b[0]-a[0])*u+px*q,a[1]+(b[1]-a[1])*u+py*q,a[2]+(b[2]-a[2])*u+rnd(-.12,.12)])}pts.push(b);
  FJ.blt.push({c,w:o.w||0,back:!!o.back,own:!!o.own,to:o.to||0,tip:!!o.tip,pts,t0:t,h:ELEM[c].strike.hold*rnd(.6,1.5),sd:Math.random()*97|0});return pts}
/* small veins splitting off one partway, forward and to a side, each fizzling out */
function elFork(pts,c,o,n){for(let k=0;k<n;k++){const i=1+Math.floor(Math.random()*(pts.length-2)),p=pts[i],q=pts[i+1],a=Math.atan2(q[1]-p[1],q[0]-p[0])+(Math.random()<.5?-1:1)*rnd(.35,.9),l=o.own?Math.min(rnd(.35,.85),fjGo(p[0],p[1],a)):rnd(.35,.85)/* never past his reach */;
  elJag(p,[p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l,p[2]+rnd(-.15,.15)],c,{...o,w:0,bow:0,tip:1})}}
/* the bolts of one moment: down each of his streams (dirs, off the aim) from a. Lightning finds its own way: each takes the creature nearest his aim within the element's grab, as far off as
   he starts casting at one (R, the reach of every core), then leaps on from it to whatever is near; with none there its veins fan out and fizzle, no two at the same length, or stop at the first wall. What his jets don't
   reach themselves takes a blow by the same rules as theirs (elHits, jetRun) */
let elHits=[];
function elStrike(el,a,dirs,R){const Z=ELEM[el].strike,F=elFoes(el),seen=new Set()/* one bolt to each, however many streams he has */;let far=null;
  const gap=(x,y,f)=>Math.max(0,Math.hypot(f[0]-x,f[1]-y)-f[3]),blow=(f,x,y)=>elHits.push({x:f[0],y:f[1],vx:(f[0]-x)*.01,vy:(f[1]-y)*.01,life:.001,d:1,el});
  for(const o of dirs){const an=P.aim+o+rnd(-.05,.05),ca=Math.cos(an),sa=Math.sin(an),back=Math.cos(o)<0;let x=a[0],y=a[1],hit=null,bs=1e9;
    for(const f of F){if(seen.has(f[2]))continue;const dx=f[0]-P.x,dy=f[1]-P.y,d=Math.hypot(dx,dy),g=gap(P.x,P.y,f);if(g>R)continue;
      const off=Math.max(0,Math.abs(angDiff(Math.atan2(dy,dx),P.aim+o))-Math.asin(Math.min(1,f[3]/Math.max(d,.01))))/* to its near side */;if(off>Z.grab&&g>.3)continue;const q=g+off*2+(f[4]?9:0)/* one it does nothing to only if nothing else is there */;if(q<bs&&losClear(P.x,P.y,f[0],f[1])){bs=q;hit=f}}
    if(hit){const dx=hit[0]-P.x,dy=hit[1]-P.y,u=dx*Math.cos(P.aim+o)+dy*Math.sin(P.aim+o),w=Math.abs(dy*Math.cos(P.aim+o)-dx*Math.sin(P.aim+o));if(!hit[4]&&(u<0||u-hit[3]>R-.1||w>hit[3]+.16))blow(hit,P.x,P.y)}
    for(let v=0;v<Z.veins;v++){const fan=v?((v&1)*2-1)*Z.fan*rnd(.35,1):rnd(-.08,.08),op={own:1,back,w:v?0:1};let e;
      if(hit){/* each lands somewhere else on its body */const q=v?hit[3]*.6:0;e=[hit[0]+rnd(-q,q),hit[1]+rnd(-q,q)*.5,rnd(.35,.75)];op.bow=v?Math.sign(fan)*rnd(.15,.45):0;op.to=Math.max(.01,P.y-hit[1])}
      else{const l=fjGo(a[0],a[1],an+fan)*(v?rnd(.6,1):rnd(.94,1)),c=Math.cos(an+fan),q=Math.sin(an+fan);x=a[0];y=a[1];op.tip=1;for(let d=.2;d<=l;d+=.15){const nx=a[0]+c*d,ny=a[1]+q*d;if(isSolid(Math.floor(nx),Math.floor(ny))){op.tip=0;break}x=nx;y=ny}e=[x,y,a[2]+(v?rnd(-.25,.25):0)]}
      const pts=elJag(a,e,el,op);if(v<2)elFork(pts,el,{own:1,back,to:op.to},Math.random()<.6?1:2);if(!v){if(hit||!op.tip||Math.random()<.4)elChips(el,e[0],e[1],e[2],0,0,1);if(!far||Math.hypot(e[0]-P.x,e[1]-P.y)>Math.hypot(far.x-P.x,far.y-P.y))far={x:e[0],y:e[1],h:e[2]}}}
    if(hit)seen.add(hit[2]);for(let n=0,at=hit;at&&n<Z.jumps;n++){let to=null,bd=Z.leap;for(const f of F){if(seen.has(f[2])||f[4])continue;const d=Math.max(0,gap(at[0],at[1],f)-at[3]);if(d<bd&&losClear(at[0],at[1],f[0],f[1])){bd=d;to=f}}if(!to)break;
      seen.add(to[2]);const A=[at[0],at[1],.5],B=[to[0],to[1],.5];elFork(elJag(A,B,el,{w:1}),el,{},1);elJag(A,B,el,{bow:rnd(.15,.4)*(Math.random()<.5?-1:1)});elChips(el,to[0],to[1],.5,0,0,1);blow(to,at[0],at[1]);at=to}}
  if(t-(elStrike.s||-9)>.13||t<elStrike.s){elStrike.s=t;sfx('zap')}return far}
