/* Doors: one template for every door that opens. A door is a row of FT.DOOR tiles across a doorway, hung as one leaf or two
   (single on its hinge at one jamb, double meeting in the middle). Within reach a small arrow stands over it and Action opens it: the leaves
   swing away into the room in four hard steps (a leaf turned by a narrows by cos a and its free edge climbs or drops by half of sin a: drawn
   at half depth, so the open door takes less room), then lie flat to the wall and dither away in hard steps; the doorway is clear. A locked door carries a hasp and padlock: Action only rattles it;
   burn it down. Any wooden door burns (its tiles are furniture: fheat, fburn, ash), open or not, until it stands open.
   The wood takes its place's colours (WD_PAL): dark walnut in the castle (its furniture's wood), planks soaked algae-green in the
   monastery, the boardwalk's weathered pale wood and rusted iron in the bog. Two tones of wood, iron in two, a black outline. Sized to him: 40 art px tall (his hood is
   31), the ring at his waist (9 px up). Place one with wdPlace; FT.DOOR tiles no door owns (the studio) are taken in as one by wdAdopt. */
const WDR={H:40,ANG:[0,.5,.95,1.31,1.5708],FADE:4/* then flat to the wall it dithers away in this many steps */,DEPTH:.5/* a leaf's swing back is drawn at half depth, so an open door takes less room */,STEP:.075,REACH:1.6,RATTLE:.3};
/* the water's own scum greens (crypt-water.js CB/CS), drawn as they are (MU's muting greyed them toward teal), so the palette puts them on the scum's two steps */
const WD_ALG=new Set(['#0c260e','#103010','#1e4a1e']);
const WD_PAL={/* in the NES look the palette pass gives warm wood the furniture's walnut ramp and a dark green the algae's ramp; iron stays near black */
  castle:{b:'#4a3a30',l:'#5c4838',d:'#2a201a',i:'#22242c',il:'#383c48',rv:'#4a4e5c'},/* dark walnut, like the castle's tables and pews */
  monastery:{sty:'monk',b:'#103010',l:'#1e4a1e',d:'#0c260e',i:'#20262e',il:'#343c48',rv:'#444c58',alg:'#103010',alg2:'#1e4a1e'},/* soaked through: the algae's dark green, the water's line at the foot */
  iron:{b:'#262a30',l:'#343a44',d:'#14161a',i:'#0e1014',il:'#4a5260',rv:'#5c6470',iron:1,alg:'#103010',alg2:'#1e4a1e'},/* the abbey church's door: black oak under iron bands, it won't burn */
  abbey:{b:'#4a3a30',l:'#5c4838',d:'#2a201a',i:'#22242c',il:'#383c48',rv:'#4a4e5c',frame:1},/* the abbey's front doors, outside: the church doors' walnut framed in iron, dry */
  church:{b:'#4a3a30',l:'#5c4838',d:'#2a201a',i:'#22242c',il:'#383c48',rv:'#4a4e5c',frame:1,moss:1,alg:'#103010',alg2:'#103010',algL:'#1e4a1e'}/* the water's own scum colours */,/* the abbey church's great doors: the castle's walnut and straps, framed in iron, furred with algae from the flood up */
  bog:{sty:'bog',b:'#5a4c3e',l:'#6e5e4c',d:'#342a22',i:'#3a2a24',il:'#523a30',rv:'#5e463a',rp:'#7a6a4a',rpd:'#4a3e2a'}};/* weathered pale, like the boardwalk's planks; rusted iron */
let WDOORS=[],WD_AT=null;
function wdPal(){return CRM?'monastery':CGM?'bog':'castle'}
function wdIdx(){if(!WD_AT||WD_AT.length!==N||WD_AT.n>WDOORS.length/* the list was emptied (a new map, the studio) */){WD_AT=new Int16Array(N).fill(-1);WDOORS.forEach((d,q)=>{for(const k of d.ks)WD_AT[k]=q});WD_AT.n=WDOORS.length}return WD_AT}
/* a door across a horizontal doorway: x (west tile), y (its row), w tiles (over two wide it hangs as two leaves, else one); o: locked, hinge ('w'/'e' for one leaf),
   sw (-1 swings north, 1 south), solid (2 standing in a passage, 8 set in a wall), pal (WD_PAL key; else this map's) */
function wdPlace(x,y,w,o){o=o||{};const ks=[];for(let a=0;a<w;a++)ks.push(x+a+y*W);const sv=o.solid||2;for(const k of ks){solid[k]=sv;furn[k]=FT.DOOR;fdir[k]=0;fburn[k]=0;fheat[k]=0;if(typeof gard!=='undefined'&&gard){/* nothing grows in a doorway */if(gard.grass)gard.grass[k]=0;if(gard.weed)gard.weed[k]=0}}
  const hs=((x*73856093)^(y*19349663))>>>0,d={x,y,w,ks,leaves:w>2?2:1/* over two tiles wide, always two leaves */,hinge:o.hinge||(hs&1?'e':'w'),locked:!!o.locked,sw:o.sw||-1,pal:o.pal||wdPal(),sv,st:'shut',t0:0,rt:-9,hs,
    out:[x+w/2,o.sw>0?y-.45:y+1.45]/* a spot in front, on the side it opens away from */};
  WDOORS.push(d);const I=wdIdx();for(const k of ks)I[k]=WDOORS.length-1;I.n=WDOORS.length;return d}
function wdAdopt(k){if(furn[k]!==FT.DOOR)return null;let a=k;while(furn[a-1]===FT.DOOR&&(a-1)%W<k%W)a--;let b=k;while(furn[b+1]===FT.DOOR&&(b+1)%W>k%W)b++;
  const sv=solid[k]||2,d=wdPlace(a%W,(a/W)|0,b-a+1,{solid:sv,sw:-1});return d}
function wdOf(k){const I=wdIdx(),q=I[k];return q>=0?WDOORS[q]:null}
/* still standing: every tile still a door (a burnt one can't swing) */
function wdWhole(d){return d.st==='shut'&&d.ks.every(k=>furn[k]===FT.DOOR&&!(fburn[k]>0)&&!fcaught[k])}
/* the door the Action button would use: shut and whole, his feet within reach of its face, his body inside its width */
function wdNear(){if(!WDOORS.length)return null;let best=null,bd=1e9;for(const d of WDOORS){if(!wdWhole(d))continue;const fy=d.y+.5,dy=Math.abs(P.y-fy),dx=Math.max(0,d.x-.2-P.x,P.x-(d.x+d.w+.2));
    if(dy>WDR.REACH||dx>0)continue;if(dy+dx<bd){bd=dy;best=d}}return best}
/* a barred door (d.bar: -1 barred on its north side, 1 its south) opens only from the side its bar is on */
function wdBarred(d){return d.bar?(P.y<d.y+.5?-1:1)!==d.bar:false}
const WD_SAY={locked:'Locked.',barred:'Barred from the other side.',iron:"Bound in iron. It won't burn.",ironbar:'Barred from the other side. Bound in iron.'};
function wdOpen(d){if(d.to&&!d.locked&&!wdBarred(d)){dtrGo(d);return}/* a door to another map (src/world/door-travel.js) */if(d.locked||wdBarred(d)){d.rt=t;sfx('rattle');shake=Math.max(shake,.12);sayWhy(wdBarred(d)?d.iron?WD_SAY.ironbar:WD_SAY.barred:WD_SAY.locked);return}
  sancDoor(d);d.st='open';d.t0=t;for(const k of d.ks){solid[k]=0;furn[k]=0;fburn[k]=0;fheat[k]=0}fieldDirty=true;sfx('creak')}
/* the leaves' angle now: hard steps out until flat to the wall */
function wdAng(d){if(d.st!=='open')return 0;const f=Math.min(WDR.ANG.length-1,1+Math.floor((t-d.t0)/(d.step||WDR.STEP)));return WDR.ANG[f]}/* d.step: a slower swing (a door to another map: you watch it open) */
/* flat against the wall, the leaves dither out: 0 whole .. WDR.FADE gone */
function wdFade(d){if(d.st!=='open'||d.hold)return 0;/* held: a door to another map stays in sight while you go through */const f=1+Math.floor((t-d.t0)/WDR.STEP)-(WDR.ANG.length-1);return f<=0?0:Math.min(WDR.FADE,Math.ceil(f/2))}
const WD_B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
/* a leaf's face, column by column from the hinge (u) and row by row from the top outline (v 0..H): colour, or '' for none. Cached per door */
/* one leaf's art, column by column from its hinge edge (u 0) to its free edge: each place's own door, drawn chibi (few big shapes, a black outline,
   two tones of wood and two of iron in hard steps). castle: a framed door, two sunk panels, strap hinges ending in round lobes, studs on the rails;
   monastery: soaked planks under an iron cross, iron bands top and foot; bog: rough planks of odd widths and ragged tops on a Z-brace, lashed with rope;
   iron (the abbey church): black oak under four studded iron bands and a boss low in the middle */
function wdLeaf(d,Lw,q){const c=d.lc||(d.lc={}),key=Lw+'|'+q;if(c[key])return c[key];const P0=WD_PAL[d.pal]||WD_PAL.castle,H=d.h||WDR.H,Wpx=d.w*16,K='#08070a',cols=[];
  let h=(d.hs+q*977)>>>0;const rn=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)>>>8;
  const sty=P0.iron?'iron':P0.sty||'castle',crack=rn()%3?-1:2+rn()%(Lw-4),cv=4+rn()%(H-14),cl=6+rn()%8;
  /* bog planks: odd widths, each its own ragged top */
  const pl=[];if(sty==='bog'){let u=1;while(u<Lw-1){const w=3+rn()%3;pl.push({a:u,b:Math.min(Lw-2,u+w-1),top:rn()%4});u+=w}}
  const plOf=u=>pl.find(p=>u>=p.a&&u<=p.b);
  const o=d.rise!=null&&!d.arch?H-WDR.H:0/* a door fitted to a taller doorway: its ornament keeps to the lower 40 px, the head above follows the top */,mr=H-12/* castle mid rail: the ring pulls sit on it */,cu=Math.floor(Lw/2)/* the cross's upright */,ca=Math.max(3,Math.round(Lw*.3));
  for(let u=0;u<Lw;u++){const col=[];const P1=plOf(u);
    for(let v=0;v<=H;v++){let s;
      const gx=d.leaves===2?(q?Wpx-1-u:u):(d.hinge==='w'?u:Wpx-1-u);let vt=d.arch||d.rise?wdArchTop(d,gx):0;
      if(sty==='bog'){const tp=P1?P1.top:0;vt+=tp;if(u===0||u===Lw-1)vt=Math.max(vt,u===0?(pl[0]||{}).top||0:(pl[pl.length-1]||{}).top||0)}
      if(v<vt){col.push('');continue}
      if(v===vt||v===0||v===H||u===Lw-1||u===0){col.push(K);continue}/* the outline: top, foot, free edge and hinge edge */
      if(sty==='castle'){/* a frame (stiles 3 wide, rails top, middle, foot) round two sunk panels */
        const st=u<=3||u>=Lw-5,rl=v<=vt+3||(v>=mr-1&&v<=mr+2)||v>=H-4;
        if(st||rl){s=v===vt+1||(v===mr-1&&!st)?P0.l:u===4&&v>vt+3&&v<H-4&&!(v>=mr-1&&v<=mr+2)?P0.d:P0.l;if(u===Lw-5&&!rl)s=P0.d}
        else{const inTop=v<mr-1,ptop=inTop?vt+4:mr+3,pbot=inTop?mr-2:H-5;s=v===ptop||u===5?P0.d:v===pbot||u===Lw-6?P0.l:P0.b;/* the sunk panel: shadow under the rail above, lit on its lower lip */
          if(u===crack&&v>=cv&&v<cv+cl)s=P0.d}
        for(const by of[d.rise?d.rise+5:2,mr,H-3]){const reach=Math.round(Lw*(by===mr?.45:.62));/* strap hinges from the hinge edge, a spear point at the end */
          if(u<reach-2&&v>=by-1&&v<=by)s=v===by-1?P0.il:P0.i;else if(u>=reach-2&&u<=reach+1){/* a round lobe at the strap's end */const w=u-(reach-2);if(w>=1&&w<=2?v>=by-2&&v<=by+1:v>=by-1&&v<=by)s=v<=by-1&&w<3?P0.il:P0.i}
          if(u<reach-2&&(u%5===3)&&v===by+1&&v<H)s=P0.rv}
        if(!(u<=3||u>=Lw-5)&&(v===vt+2||v===H-2)&&u%4===2)s=P0.rv/* studs along the top and foot rails */}
      else if(sty==='monk'){const pu=(u-1)%4;s=pu===3?P0.d:pu===0?P0.l:P0.b;if(v===vt+1)s=P0.l;
        if(u===crack&&v>=cv&&v<cv+cl)s=P0.d;
        /* an iron cross: an upright four wide and an arm high up, lit on top and the hinge side, dark below and on the free side, riveted */
        const up=u>=cu-2&&u<=cu+1&&v>=o+6&&v<=H-12,arm=u>=cu-ca&&u<=cu+ca-1&&v>=o+12&&v<=o+15;
        if(up||arm){s=P0.il;const below=arm?v===o+15&&!(u>=cu-2&&u<=cu+1):v===H-12,side=up&&!arm?u===cu+1:u===cu+ca-1;if(below||side)s=P0.i;
          if((up&&!arm&&(v===o+8||v===H-14)&&u===cu-1)||(arm&&v===o+13&&(u===cu-ca+1||u===cu+ca-2)))s=P0.rv/* rivets at its ends */}
        else if((u===cu+2&&v>=o+7&&v<=H-11&&!(v>=o+12&&v<=o+15))||(v===o+16&&u>=cu-ca+1&&u<=cu+ca&&!(u>=cu-2&&u<=cu+1)))s=P0.d/* its shadow on the planks */
        for(const by of[vt+3,H-6])if(v===by)s=P0.il;else if(v===by+1)s=P0.i;else if(v===by+2&&u%5===2)s=P0.rv/* iron bands top and foot */}
      else if(sty==='bog'){s=P1&&u===P1.b?P0.d:P1&&u===P1.a?P0.l:P0.b;if(P1&&v===vt+1)s=P0.l;if(u===crack&&v>=cv&&v<cv+cl)s=P0.d;
        /* a Z-brace: two battens and a diagonal between, lashed to the planks with rope */
        const b1=o+8,b2=H-10;if(v>=b1&&v<=b1+2||v>=b2&&v<=b2+2)s=v===b1||v===b2?P0.l:v===b1+2||v===b2+2?P0.d:P0.b;
        else{const dv=b1+3+Math.round((u/(Lw-1))*(b2-b1-3));if(v>=dv-1&&v<=dv+1)s=v===dv-1?P0.l:v===dv+1?P0.d:P0.b}
        if((u===2||u===Lw-3)&&(v>=b1-1&&v<=b1+3||v>=b2-1&&v<=b2+3))s=(v&1)?P0.rp:P0.rpd/* rope lashing */}
      else{/* iron: black oak boards under bands, studs between, a boss in the middle */const pu=(u-1)%4;s=pu===3?P0.d:pu===0?P0.l:P0.b;if(v===vt+1)s=P0.l;
        for(const by of[o+4,o+12,o+20,H-12])if(v===by)s=P0.il;else if(v===by+1)s=u%4===2?P0.rv:P0.i;/* studs along each band */
        const bx=Math.floor(Lw/2),bv=H-7;if(Math.abs(u-bx)<=2&&Math.abs(v-bv)<=2)s=Math.abs(u-bx)===2||Math.abs(v-bv)===2?K:(u<bx||v<bv)?P0.rv:P0.il}
      if(P0.frame&&s!==K){/* framed in iron: a band 3 px round the leaf, a highlight on its inner lip, rivets every 6 px */const ed=Math.min(u,Lw-1-u,v-vt,H-v);if(ed<=3)s=ed===3?P0.d:((u===1||u===Lw-2)&&(v-vt)%6===3||(v===vt+1||v===H-1)&&u%6===3)?P0.rv:ed===1?P0.il:P0.i}
      if(P0.moss&&s!==K){/* algae: thick at the foot where the flood stood, thinning in ragged clumps up the boards */const f=Math.max(0,(v-vt)/Math.max(1,H-vt)),cx=u>>1,cy=v>>1;let n=((d.hs^Math.imul(cx+q*31,73856093)^Math.imul(cy,19349663))>>>0)%1000/1000;
        if(n<.06+.8*f*f*f)s=n<.04+.3*f*f*f?P0.alg:((u+v)&1)?P0.alg2:P0.algL}
      if(P0.alg&&v>=H-2-((d.hs>>>(u%13))&1))s=v===H-1?P0.alg:P0.alg2/* algae where the water laps it */
      col.push(s)}cols.push(col)}
  return c[key]=cols}
/* a doorway's opening, in tiles: how high (a low doorway is about half a tall one, still head room for him) and how far its arch rises (0 under a flat lintel) */
function dwOpenH(dw,h){return dw.st==='gate'?h*.62:dw.low?2.6:clamp(h*.78,3.2,5.2)}
function dwArch(dw){return dw.flat?0:dw.low?.85:1.35}
/* a door takes the shape of the doorway it hangs in (Gage, Dec 13): as tall as the opening, its top arched under an arch or flat under a lintel.
   The opening is the wall's own (draw.js: openH tiles high, an arch rising TS*1.35 at the middle); a door hung where no doorway is drawn keeps WDR.H, flat. */
function wdFit(d){if(d.fitted||d.arch)return;d.fitted=1;if(typeof doors==='undefined'||!doors||!wallH)return;
  const dw=doors.find(o=>o.horiz&&o.y===d.y&&o.x<=d.x&&o.x+(o.w||4)>=d.x+d.w);if(!dw)return;const h=wallH[(dw.x-1)+dw.y*W]||3;if(h<2)return/* a low doorway (drawLowDoor) */;
  d.h=Math.round(dwOpenH(dw,h)*16);d.rise=Math.round(dwArch(dw)*16);d.lc=null;d.dw=dw;dw.wdoor=d}
/* the doorway's dark opening (the same shape and shade draw.js gives an empty doorway), drawn behind the leaves so they fill the opening */
function wdDark(d){const dw=d.dw;if(!dw)return;const DW=dw.w||4,h=wallH[(dw.x-1)+dw.y*W]||3,x0=X(dw.x),x1=X(dw.x+DW),yb=Y(dw.y)+TS,top=yb-TS-h*TS,fy=top+TS,openH=dwOpenH(dw,h),
    lh=Math.max(TS*.9,yb-fy-TS*openH),hw=(x1-x0)/2,cxs=(x0+x1)/2,ah=TS*dwArch(dw);
  ctx.save();ctx.beginPath();ctx.moveTo(x0,fy+lh+ah+1);for(let q=0;q<=16;q++){const f=-1+q/8;ctx.lineTo(cxs+f*hw,fy+lh+ah*(1-Math.sqrt(Math.max(0,1-f*f))))}ctx.lineTo(x1,fy+lh+ah+1);ctx.closePath();
  {const ga=ctx.createLinearGradient(0,fy+lh,0,fy+lh+ah+1);ga.addColorStop(0,'rgba(2,3,12,.92)');ga.addColorStop(1,'rgba(2,3,12,.7)');ctx.fillStyle=ga;ctx.fill()}
  {const g2=ctx.createLinearGradient(0,fy+lh+ah,0,fy+lh+ah+TS*1.6);g2.addColorStop(0,'rgba(2,3,12,.7)');g2.addColorStop(1,'rgba(2,3,12,0)');ctx.fillStyle=g2;ctx.fillRect(x0,fy+lh+ah,x1-x0,TS*1.6)}ctx.restore()}
/* a great arched door (the abbey church's): how far down from the door's top the arch is at column gx (art px across the doorway) */
function wdArchTop(d,gx){const W2=d.w*8,rise=d.rise||Math.round((d.h||WDR.H)*.42),q=(gx+.5-W2)/W2;return Math.round(rise*(1-Math.sqrt(Math.max(0,1-q*q))))}
/* its stone: the spandrels above the arch filled with the wall's blocks, a ring of voussoirs round it, jambs down both sides */
function wdArchDraw(d,R){const H=d.h||WDR.H,Wpx=d.w*16,K='#08070a',S=['#3a4466','#2c3450','#1a1e30'];
  for(let gx=-4;gx<Wpx+4;gx++){const g=Math.max(0,Math.min(Wpx-1,gx)),vt=gx<0||gx>=Wpx?H:wdArchTop(d,g);
    if(gx<0||gx>=Wpx){/* the jambs */R(gx,-H-1,1,H+1,gx===-4||gx===Wpx+3?K:(((gx+4)%4===1)?S[0]:S[1]));continue}
    for(let v=0;v<vt-4;v++){const row=v>>2,br=((gx+(row&1)*4)%8===0)||(v&3)===3;R(gx,-H-1+v,1,1,br?S[2]:S[1])}/* the spandrel blocks */
    for(let v=Math.max(0,vt-4);v<vt;v++){const vs=((gx*7)>>4)%2;R(gx,-H-1+v,1,1,v===vt-4?K:vs?S[0]:S[1])}/* the voussoirs */}
  R(-4,-H-2,Wpx+8,1,K)}
/* a door hung across a passage (no doorway drawn round it): the wall is carried over its arch in courses of brick up to the wall's top (d.fill px) */
function wdFillDraw(d,R){const H=d.h||WDR.H,Wpx=d.w*16,S=['#3a4466','#2c3450','#1a1e30'],T=d.fill;
  for(let gx=0;gx<Wpx;gx++){const vt=wdArchTop(d,gx);for(let y=-T;y<-H-1+vt;y++){const yy=y+T,row=yy>>3,m=(yy&7)===7||((gx+(row&1)*8)&15)===15;R(gx,y,1,1,m?S[2]:(yy&7)===0?S[0]:S[1])}}}
/* draw a whole door at its foot line: shut, swinging, or open against its jambs */
/* a shut, whole, still door is painted once into its own canvas and stamped each frame (perf: a mossy leaf is thousands of little runs, and a door
   is drawn three times a frame: the world, the outline mask and the rim pass) */
function wdDraw(d){wdFit(d);const u=Math.max(1,Math.round(TS/16));
  if(wdAng(d)!==0||t-d.rt<WDR.RATTLE||d.ks.some(k=>furn[k]!==FT.DOOR||fburn[k]>0)){wdDraw0(d);return}
  const H=d.h||WDR.H,Wpx=d.w*16,PL=12,PT=H+48,PB=8,key=[u,H,d.locked?1:0,d.st,d.rise||0,d.fill?1:0].join('|'),slot='cc';
  if(!d[slot]||d[slot+'K']!==key){const c=d[slot]||document.createElement('canvas');c.width=(Wpx+PL*2)*u;c.height=(PT+PB)*u;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
    const sv=ctx,fx=X(d.x),fy=Y(d.y)+TS;ctx=g;g.save();g.setTransform(1,0,0,1,PL*u-Math.round(fx),PT*u-Math.round(fy));try{wdDraw0(d)}finally{g.restore();ctx=sv}d[slot]=c;d[slot+'K']=key}
  ctx.drawImage(d[slot],Math.round(X(d.x))-PL*u,Math.round(Y(d.y)+TS)-PT*u)}
function wdDraw0(d){wdFit(d);const u=Math.max(1,Math.round(TS/16)),fx=X(d.x),fy=Y(d.y)+TS,H=d.h||WDR.H,a=wdAng(d),Wpx=d.w*16,Lw=d.leaves===2?Wpx/2:Wpx,
    rat=d.st==='shut'&&t-d.rt<WDR.RATTLE?((Math.floor((t-d.rt)*30)&1)?u:-u):0;
  const R=(px,py,w,h,c)=>{if(!c)return;ctx.fillStyle=WD_ALG.has(c)?c:MU(c)/* the scum greens unmuted, as the water draws them */;ctx.fillRect(Math.round(fx+px*u+rat),Math.round(fy+py*u),Math.round(w*u),Math.round(h*u))};
  const leaf=(q,hx,dir)=>{/* q: which leaf; hx: its hinge, in art px from the door's west edge; dir: 1 opens to the east of the hinge, -1 west */
    const L=wdLeaf(d,Lw,q),ca=Math.cos(a),sa=Math.sin(a),s=d.sw,order=[];for(let k=0;k<Lw;k++)order.push(k);if(s<0)order.reverse();/* far end first when it swings away */
    if(a>1.5){/* flat to the wall: its thickness, a black line either side, dithering away (an ordered 4x4 pattern, in hard steps) */const x0=dir>0?hx:hx-3,Ld=Math.round(Lw*WDR.DEPTH),top=-H-1+(s<0?-Ld:0),hh=H+1+Ld,lv=wdFade(d)*16/WDR.FADE,b=(WD_PAL[d.pal]||WD_PAL.castle).b;
      if(!lv){R(x0,top,3,hh,'#08070a');R(x0+1,top+1,1,hh-2,b);return}for(let yy=0;yy<hh;yy++)for(let xx=0;xx<3;xx++){if(WD_B4[((x0+xx)&3)+((top+yy)&3)*4]<lv)continue;R(x0+xx,top+yy,1,1,xx===1&&yy>0&&yy<hh-1?b:'#08070a')}return}
    for(const k of order){const col=L[k],dx=Math.round(k*ca),dy=s*Math.round(k*sa*WDR.DEPTH),px=dir>0?hx+dx:hx-1-dx;let v0=0;
      /* the shut door's tiles burn one by one: a burnt-out tile leaves a gap, a burning one goes black */
      let ti=-1;if(a===0){ti=Math.floor(px/16);const kk=d.ks[ti];if(kk==null||furn[kk]!==FT.DOOR)continue}
      while(v0<=H){let v1=v0;while(v1+1<=H&&col[v1+1]===col[v0])v1++;R(px,-H-1+v0+dy,1,v1-v0+1,col[v0]);v0=v1+1}
      if(ti>=0){const kk=d.ks[ti],ch=fburn[kk]>0?1-fburn[kk]/3.2:0;if(ch>0)R(px,-H-1,1,H+1,`rgba(0,0,0,${(ch*.8).toFixed(2)})`)}}};
  if(d.leaves===2){leaf(0,0,1);leaf(1,Wpx,-1)}else if(d.hinge==='w')leaf(0,0,1);else leaf(0,Wpx,-1);
  if(d.arch)wdArchDraw(d,R);if(d.fill)wdFillDraw(d,(px,py,w,h,c)=>{if(!c)return;ctx.fillStyle=MU(c);ctx.fillRect(Math.round(fx+px*u),Math.round(fy+py*u),Math.round(w*u),Math.round(h*u))})/* the wall over the arch stands still while the door rattles */;
  if(a===0){const P0=WD_PAL[d.pal]||WD_PAL.castle,K='#08070a',hy=-10/* waist height: 9 px up */,mx=d.leaves===2?Wpx/2:d.hinge==='w'?Wpx-6:6;
    if(d.locked){/* a hasp across the meeting edge (or by the free edge) and a padlock hung from it */R(mx-4,hy-3,8,3,K);R(mx-3,hy-2,6,1,P0.il);R(mx-2,hy-1,4,1,K);R(mx-2,hy-3,1,3,K);R(mx+1,hy-3,1,3,K);
      R(mx-3,hy,7,6,K);R(mx-2,hy+1,5,4,P0.il);R(mx-2,hy+1,5,1,P0.rv);R(mx,hy+2,1,2,K)}
    else for(const rx of d.leaves===2?[mx-4,mx+2]:[mx-1])/* the ring pulls */{R(rx,hy-1,3,3,K);R(rx,hy-1,3,1,P0.il);R(rx+1,hy,1,1,K);R(rx,hy+1,1,1,P0.il);R(rx+2,hy+1,1,1,P0.il)}}}
/* a door standing in the flood (the abbey, in and out): cut off at the waterline like the flooded furniture, nothing of it below (no foot, no
   outline along its bottom: the water's surface is drawn there), and the water's scum on the leaves just above the line (wetAlgae) */
function wdWet(d){if(!CRY||!CRY.d||STUDIO)return false;return d.ks.some(k=>CRY.d[k]||CRY.d[k+W])}
function wdWetDraw(d,fn){const u=Math.max(1,Math.round(TS/16)),L=Math.round(Y(d.y)+TS-WET_CUT*u),k=d.x+d.y*W;
  ctx.save();ctx.beginPath();ctx.rect(-1e5,-1e5,2e5,L+1e5);ctx.clip();try{wetAlgae(k,L,fn,d.w+2,Math.ceil((d.h||WDR.H)/16)+3)}finally{ctx.restore()}
  /* nes: the palette pass outlines the door in black, and would rule a black line along the cut: the row under it is kept as scum instead (the keep mask) */
  if(CMK&&!(FMK&&ctx===FMK.g)&&ctx!==CMK.g){const g=CMK.g,T=ctx.getTransform();g.save();g.setTransform(T);g.globalAlpha=1;g.fillStyle='#1c4124';g.fillRect(Math.round(X(d.x))-u,L,(d.w*16+2)*u,u);g.restore();CMK.any=1}}
/* every door in view goes in the depth pass at its own row (a leaf swung south stands in front of the row it hangs on) */
function wdQueue(vis){if(!furn)return;{/* doors set down without wdPlace (the studio) */const I=wdIdx();for(let k=0;k<N;k++)if(furn[k]===FT.DOOR&&I[k]<0)wdAdopt(k)}
  for(const d of WDOORS){const cx=d.x+d.w/2;if(!vis(cx,d.y+.5,4)||wdFade(d)>=WDR.FADE)continue;if(d.st==='shut'&&!d.ks.some(k=>furn[k]===FT.DOOR))continue;wdFit(d);d.qt=t;
    const a=wdAng(d),row=d.row!=null?d.row:d.sw>0?d.y+(a>0?(d.leaves===2?d.w/2:d.w):0)+.45:d.y-.5/* swinging north it goes in behind the wall it hangs in: its row's walls and lintel cover the leaves */;
    const dA=CRM&&d===L1.ironDoor?cryptSouthA(Math.floor(cx),d.y):1;if(dA<.02)continue/* the church's great doors, from inside the church */;
    const wet=wdWet(d);draw.dq.push([row,()=>{const run0=()=>{const sa=ctx.globalAlpha;ctx.globalAlpha=sa*dA;try{wdDraw(d)}finally{ctx.globalAlpha=sa}},run=wet?()=>wdWetDraw(d,run0):run0;wdDark(d);run();if(FMK&&dA>.5){const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{run()}finally{ctx.restore();ctx=sv}FMK.any=1}
      rimLight(cx,d.y+.9,.5,X(d.x)-TS*.5,Y(d.y)-TS*(2+d.w),(d.w+1)*TS,(d.w*2+3.6)*TS,run,{seen:sightClr(P.x,P.y,cx,d.y+1.15)||sightClr(P.x,P.y,cx,d.y-.15),cold:.35})},cx,d.y+.5,null,DTR.on&&DTR.ph==='out'&&DTR.d===d?{keep:1}:null/* the door he goes through stays as the world fades out */])}}
