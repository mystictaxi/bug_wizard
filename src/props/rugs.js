// ---------- rugs: cloth laid flat on the floor, any size (design bible: "Runner rule"): runAt[k] is the rug on tile k ----------
// A rug is a pattern repeated over the whole cloth: one of the castle's three (RUG_BI) or a picture loaded in the map editor (paint.assets.rugs:
// {id,name,img}, L1.rugs in play). The game does the rest: a bound edge, tassels at its two short ends in the pattern's own light colour, and wear
// (rugAge): faded and trampled down the middle, stained, torn, the more so the older its room (`age`).
// It never burns, hides nothing, and furniture stands on it. The castle's long runners (layRunners) are rugs too: one per grand room, from the threshold
// of its main door along the room's axis, centred on the door, a tile short of whatever stands in its way; such a room gets no small rugs.
// Painted once at 16 px a tile into a cached image and aged there; the floor's light layer lights it, plus a contact shadow ring.
const RUG_BI={madder:{name:'Madder and indigo',n:0},oxblood:{name:'Oxblood medallions',n:1},wine:{name:'Violet and wine',n:2}},RUG_F=6;/* the tassels' length, px */
const RUNNER_W=5;/* every runner is the great hall's width */const RUNNERS=[{room:'hub',door:d=>d.st==='front',w:RUNNER_W,pat:'madder'},{room:'great',door:d=>d.st==='barricade',w:RUNNER_W,pat:'oxblood'},{room:'nave',door:d=>!d.horiz,w:RUNNER_W,pat:'wine'}];
/* wear 0..1; dend: the end the door is at, or null for a rug laid loose */function addRunner(x,y,w,h,vert,pat,ro,dend,clr,wear=1){const id=runners.length;runners.push({x,y,w,h,vert,pat,room:ro,dend,wear,img:null});for(let b=0;b<h;b++)for(let a=0;a<w;a++){const k=x+a+(y+b)*W;runAt[k]=id;if(clr)clr[k]=1}return runners[id]}
/* a small rug: its tassels at its short ends */
const rugPut=(x,y,w,h,pat,ro,wear)=>addRunner(x,y,w,h,h>=w,pat,ro,null,null,wear);
function layRunners(clr,room){for(const S of RUNNERS){const R=L1R.find(r=>r.id===S.room);if(!R)continue;const ri=R.i,inR=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1&&room[x+y*W]===ri;
  for(const d of doors){if(!S.door(d))continue;const n=d.w||4,m=n>>1;let dx=0,dy=0;
    if(d.horiz)dy=inR(d.x+m,d.y-1)?-1:inR(d.x+m,d.y+1)?1:0;else dx=inR(d.x-1,d.y+m)?-1:inR(d.x+1,d.y+m)?1:0;if(!dx&&!dy)continue;
    const a0=Math.round((d.horiz?d.x:d.y)+(n-1)/2-(S.w-1)/2),
      ok=s=>{for(let q=0;q<S.w;q++){const x=d.horiz?a0+q:d.x+dx*s,y=d.horiz?d.y+dy*s:a0+q,k=x+y*W;if(!inR(x,y)||solid[k]||lvl[k]||stair[k]||(pit&&pit[k])||(water&&water[k])||coverOf[k]>=0||runAt[k]>=0)return false}return true};
    let s=1;while(ok(s))s++;const len=s-2;/* a tile short of whatever stops it */if(len<4)continue;
    if(d.horiz)addRunner(a0,dy>0?d.y+1:d.y-len,S.w,len,true,S.pat,ri,dy>0?'n':'s',clr);else addRunner(dx>0?d.x+1:d.x-len,a0,len,S.w,false,S.pat,ri,dx>0?'w':'e',clr);break}}}
// palettes (dark, desaturated, old): entrance hall faded madder with an indigo heraldic border; great hall oxblood with indigo-and-gold medallions; chapel dusk violet with wine border and crosses
const RUNPAL=[{edge:[23,18,26],field:[59,32,38],fieldD:[52,28,34],band:[33,31,56],bandL:[42,40,70],gold:[90,78,58],goldD:[70,60,46],red:[76,42,42]},
  {edge:[21,15,22],field:[55,26,31],fieldD:[47,22,27],fieldL:[64,33,40],band:[30,28,52],bandL:[41,39,74],gold:[92,79,56],goldD:[72,61,44]},
  {edge:[17,13,22],field:[33,27,52],fieldD:[28,23,45],fieldL:[41,34,62],band:[54,30,44],bandL:[64,38,53],gold:[84,74,58],grey:[70,64,70]}];
/* nes: the runners in the castle's cold colours (owner, Dec 7): their reds go to the stone's purple, their gold to a slate blue, same lightness, so they sink into the floor and keep their pattern */if(NESA){const cool=c=>{const[r,g,b]=c,L=Math.max(r,g,b);if(b>=r)return c;return(g>b*1.15&&g>r*.75?[L*.95,L*1.1,L*1.5]/* the gold: a pale steel, the pattern's bright lines */:[L*.5,L*.42,L*.95]/* the red field: a deep violet */).map(v=>Math.min(255,Math.round(v)))};for(const P of RUNPAL)for(const k in P)P[k]=cool(P[k])}
// one pixel of the woven pattern: u across (0..Wc-1), v along the body from the door end, du/dv distances to side/end, d the border ring, al the position along that ring
function runPix(pat,P,u,v,Wc,Lb,du,dv,d,al){const cx=(Wc-1)/2,dx=u-cx;
  if(pat===0){if(d===0)return P.edge;if(d<=2)return P.goldD;
    if(d<=12){const bl=d-3,q=((al%14)+14)%14,sh=Math.abs(q-6.5),hw=bl<=4?3.5:3.5-(bl-4)*.9;if(bl>=1&&bl<=8&&sh<=hw){const e=bl===1||bl===8||sh>hw-1;return e?P.goldD:Math.floor(al/14)%2?P.red:P.gold}return bl===0?P.bandL:P.band}
    if(d===13)return P.gold;if(d===14)return P.edge;
    return((u+v)%16===0||(u-v+1600)%16===0)?P.fieldD:P.field}
  if(pat===1){if(d===0)return P.edge;if(d===1)return P.gold;
    if(d<=7){const bl=d-2,q=((al%8)+8)%8,z=(q<4?q:7-q)+1;return bl===z?P.gold:bl===0?P.bandL:P.band}
    if(d===8)return P.gold;if(d===9)return P.edge;
    // medallions sized to the field (12 px in a 3-wide runner, 18 in a 5-wide), a gold lozenge between each pair, and small lozenges down both sides
    const Rm=Math.min(18,Math.max(12,Math.floor((Wc-20)/2)-12)),f=Rm/12,per=Math.round(Rm*2+16),m=((v-per/2)%per+per)%per-per/2,ax=Math.abs(dx),ay=Math.abs(m),oct=Math.max(ax,ay,(ax+ay)*.72);
    if(oct<=Rm){if(oct>Rm-1.4*f)return P.gold;if(oct>Rm-4.4*f)return(ax<f&&ay>Rm-4*f)||(ay<f&&ax>Rm-4*f)?P.gold:P.band;if(oct>Rm-5.4*f)return P.gold;const st=Math.min(Math.max(ax,ay),(ax+ay)*.72);if(ax<=f&&ay<=f)return P.band;if(st<=4.6*f)return P.gold;if(f>1.2&&Math.abs(st-4.6*f-2)<.6)return P.band;return P.fieldL}
    const m2=((v%per)+per)%per,b2=Math.min(m2,per-m2);if(ax+b2<=2.6*f)return ax+b2<=f?P.band:P.gold;
    if(Wc>=64){const sx=Math.abs(ax-(Wc/2-15)),sy=Math.abs(m);if(sx+sy*.8<=3)return sx+sy*.8<=1.2?P.red||P.band:P.gold}
    if(oct<=Rm+3)return P.fieldD;return P.field}
  if(d===0)return P.edge;if(d<=4){const bl=d-1,q=((al%4)+4)%4;return bl===1&&q===1?P.gold:P.band}if(d===5)return P.gold;if(d===6)return P.edge;
  {const f=Math.max(1,(Wc-14)/34),per=Math.round(48*f),m=((v-per/2)%per+per)%per-per/2,ax=Math.abs(dx),bw=f>1.3?1.5:1;// a latin cross every period, sized to the field, its head toward the altar (away from the door), in a faint lozenge
    if(ax<=bw&&m>=-Math.round(7*f)&&m<=Math.round(5*f))return P.gold;if(ax<=4.5*f&&m>=Math.round(2*f)&&m<=Math.round(2*f)+(f>1.3?2:1))return P.gold;if(Math.abs(ax+Math.abs(m-f)*.8-10*f)<.5)return P.fieldL;
    for(const c2 of[cx-(Wc/2-14),cx+(Wc/2-14)]){const a=Math.abs(u-c2),b=Math.abs(m);if((a<=.5&&b<=2)||(b===0&&a<=2.5))return P.grey}
    const m2=((v%per)+per)%per,b2=Math.min(m2,per-m2);if((ax<=1&&b2<=2)||(b2===0&&ax<=2.5))return P.grey;
    if(f>1.3)for(const c2 of[cx-(Wc/2-14),cx+(Wc/2-14)]){const a=Math.abs(u-c2);if((a<=.5&&b2<=2)||(b2===0&&a<=2.5))return P.grey}}
  return(u+v)%2&&(Math.floor(u/3)+Math.floor(v/3))%4===0?P.fieldD:P.field}
/* a pattern ready to draw from, {at(x,y) its pixel, light: the tassels' colour}; null while its picture is still loading */
const RUG_SRC=new Map();
function rugSrc(id){const Q=!RUG_BI[id]&&(L1&&L1.rugs||[]).find(q=>q.id===id);if(!Q)return{n:(RUG_BI[id]||RUG_BI.madder).n};let S=RUG_SRC.get(Q.img);if(S)return S;const I=pmImg(Q.img);if(!I)return null;
  const w=I.naturalWidth,h=I.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,w,h);g.drawImage(I,0,0);const d=g.getImageData(0,0,w,h).data,L=[];
  for(let q=0;q<w*h;q++){const N=[d[q*4],d[q*4+1],d[q*4+2]];L.push(Math.max(...N)<40?[0,0,0]:protoNear(...N).slice(1))}/* in the game's own colours */;const lum=C=>C[0]*.3+C[1]*.59+C[2]*.11,T=L.slice().sort((a,b)=>lum(b)-lum(a)).slice(0,Math.max(1,L.length>>3));
  S={w,h,L,light:[0,1,2].map(i=>T.reduce((a,C)=>a+C[i],0)/T.length)};RUG_SRC.set(Q.img,S);return S}
/* the cloth new: the pattern laid out from the middle, so both edges cut it alike, and always the way up it was drawn. at(u,v): where a cloth pixel lies in the room */
function rugCanon(Wc,Lc,S,sd,at,RW,RH){const c=document.createElement('canvas');c.width=Wc;c.height=Lc;const g=c.getContext('2d'),D=g.createImageData(Wc,Lc),px=D.data,P=S.L?null:RUNPAL[S.n],F=RUG_F,Lb=Lc-2*F,light=P?P.gold:S.light;
  const hsh=(a,b)=>((Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(sd%97+1,83492791))>>>0)%1000/1000,set=(i,C,k)=>{px[i]=Math.min(255,C[0]*k);px[i+1]=Math.min(255,C[1]*k);px[i+2]=Math.min(255,C[2]*k);px[i+3]=255};
  /* the repeat's corner: a whole one in the middle, or a seam, whichever fits more of them */
  const off=(n,m)=>Math.floor((n-Math.max(1,Math.round(n/m))*m)/2),ox=P?0:off(RW,S.w),oy=P?0:off(RH,S.h),md=(a,n)=>((a%n)+n)%n;
  for(let v=0;v<Lc;v++)for(let u=0;u<Wc;u++){const i=(v*Wc+u)*4;
    if(v<F||v>=Lc-F){/* tassels, four px apart: a knot, a tied neck, then three loose threads, each its own length; one is gone here and there */
      const e=v<F?0:1,dd=v<F?F-v:v-(Lc-F)+1,q=u>>2,m=u&3;if(m===3||hsh(q+e*999,977)<.07)continue;const len=F-Math.floor(hsh(u+e*999,311)*2);if(dd>len)continue;
      if(dd===1)set(i,light,m===1?1.1:.8);else if(dd===2){if(m===1)set(i,light,.6)}else set(i,light,m===1?1:.62);continue}
    const vb=v-F,du=Math.min(u,Wc-1-u),dv=Math.min(vb,Lb-1-vb),d=Math.min(du,dv),al=du<=dv?vb:u,n=(hsh(u,v)-.5)*.1+(v%2?.96:1);
    if(P){set(i,runPix(S.n,P,u,vb,Wc,Lb,du,dv,d,al),n);continue}
    const[x,y]=at(u,v),C=S.L[md(x-ox,S.w)+md(y-oy,S.h)*S.w];set(i,d===0?C.map(q=>q*.3):d===1?light:d===2?C.map(q=>q*.5):C,d===1?.75*n:n)}/* the bound edge */
  g.putImageData(D,0,0);return c}
// age it: faded dye, a trampled lane down the middle, dirt tracked in at the door, grime, stains with tide marks, damp, torn holes and bitten edges with frayed threads, a torn corner
// how: 0 as good as new, 1 a ruin's. door: dirt tracked in at that end
function rugAge(c,rnd,seed,how,door){const Wc=c.width,Lc=c.height,F=RUG_F,size=Wc*Lc/3600/* small rugs get few marks */,g=c.getContext('2d'),D=g.getImageData(0,0,Wc,Lc),p=D.data,cx=(Wc-1)/2;
  const vh=(x,y)=>((Math.imul(x,374761393)^Math.imul(y,668265263)^seed)>>>0)%10007/10007,
    vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),a=vh(xi,yi),b=vh(xi+1,yi),cc=vh(xi,yi+1),dd=vh(xi+1,yi+1);return a+(b-a)*sx+(cc-a)*sy+(a-b-cc+dd)*sx*sy},
    mix=(i,C,t)=>{t=Math.min(1,t*how);if(t<=0)return;p[i]+=(C[0]-p[i])*t;p[i+1]+=(C[1]-p[i+1])*t;p[i+2]+=(C[2]-p[i+2])*t};
  const stains=[];for(let q=0,n=Math.round((1+size)*how);q<n;q++)stains.push([rnd()*Wc,F+rnd()*(Lc-2*F),2.5+rnd()*5.5,rnd()<.35]);
  const holes=[];for(let q=0,n=Math.round(size*how*1.1);q<n;q++){const edge=rnd()<.4,hv=F+10+rnd()*(Lc-2*F-20);const big=q<2&&size>2;/* a couple of long rips where the most feet fell */holes.push(edge?[rnd()<.5?rnd()*1.5-.5:Wc-.5-rnd()*1.5,hv,3+rnd()*3,5+rnd()*7,0]:[cx+(rnd()-.5)*Wc*(big?.25:.5),hv,big?3+rnd()*2.5:2+rnd()*2.6,big?8+rnd()*7:3+rnd()*5.5,1])}
  if(rnd()<how*.9){const s2=rnd()<.5;holes.push([s2?-1:Wc,Lc-F+1,5+rnd()*3,7+rnd()*4,0])}/* a corner torn away at the far end */
  const TH=[86,78,66],DU=[62,57,60],GR=[22,17,17],BARE=[66,60,56];
  for(let v=0;v<Lc;v++)for(let u=0;u<Wc;u++){const i=(v*Wc+u)*4;if(!p[i+3])continue;const l=p[i]*.3+p[i+1]*.59+p[i+2]*.11;mix(i,[l,l,l],.22);
    const body=v>=F&&v<Lc-F,du=Math.min(u,Wc-1-u);
    if(body){const t=1-Math.abs(u-cx)/(Wc*.36);if(t>0){const s=t*t*(3-2*t);mix(i,DU,s*(.3+.7*vn(u/4,v/10))*.66)}// the trampled lane
      if(door)mix(i,GR,Math.max(0,1-(v-F)/56)*.42*(.5+.5*vn(u/5,v/5)));// dirt tracked in at the door
      const gn=vn(u/7+40,v/7);if(gn>.66)mix(i,[14,10,12],(gn-.66)*1.3);
      if(du<7){const mn=vn(u/4+90,v/6);if(mn>.7)mix(i,[40,47,42],(mn-.7)*1.6)}// damp creeping in from the walls
      if(du===0&&vh(u,v+500)<.13*how){p[i+3]=0;continue}}
    for(const[sx,sy,sr,ring]of stains){const d=Math.hypot(u-sx,(v-sy)*.8)/sr+(vn(u/2.5,v/2.5)-.5)*.5;if(d<1)mix(i,[18,12,11],.42*(1-d*.4));else if(ring&&d<1.18)mix(i,[70,62,56],.2)}
    for(const[hu,hv,rx,ry,inner]of holes){if(!inner)continue;const d=Math.hypot((u-hu)/(rx*2),(v-hv)/(ry*1.8))+(vn(u/3+20,v/3)-.5)*.4;if(d<1)mix(i,BARE,((u+v)%2?.72:.5)*(1-d*.55))}// worn to the warp round the holes
    if(vh(u+300,v)<.012)mix(i,[74,70,76],.6)}
  const mask=new Uint8ClampedArray(Wc*Lc);for(let q=0;q<Wc*Lc;q++)mask[q]=p[q*4+3];
  for(const[hu,hv,rx,ry,inner]of holes)for(let v=Math.floor(hv-ry-3);v<=hv+ry+3;v++)for(let u=Math.floor(hu-rx-3);u<=hu+rx+3;u++){if(u<0||v<0||u>=Wc||v>=Lc)continue;const i=(v*Wc+u)*4;if(!p[i+3])continue;
    const dx=(u-hu)/rx,dy=(v-hv)/ry,rr=dx*dx+dy*dy,jag=(vh(u+77,v)-.5)*.5+(vn(u/2,v/2)-.5)*.7;
    if(rr<1+jag){p[i+3]=0;if(!inner)mask[v*Wc+u]=0}else if(rr<1.7+jag){const h=vh(u,v+77);if(h<.5)mix(i,TH,.45);else if(h<.7)mix(i,[16,11,13],.5)}}
  for(const[hu,hv,rx,ry]of holes)for(let q=0,n=3+Math.floor(rnd()*3);q<n;q++){// loose threads hanging into the hole
    const a=rnd()*6.283,ca=Math.cos(a),sa=Math.sin(a);let r=0,u=0,v=0;for(;r<12;r+=.5){u=Math.round(hu+ca*r*rx/2);v=Math.round(hv+sa*r*ry/2);if(u<0||v<0||u>=Wc||v>=Lc)break;if(p[(v*Wc+u)*4+3])break}
    if(u<0||v<0||u>=Wc||v>=Lc)continue;for(let s=1,L=1+Math.floor(rnd()*3);s<=L;s++){const x=Math.round(u-ca*s),y=Math.round(v-sa*s);if(x<0||y<0||x>=Wc||y>=Lc)break;const i=(y*Wc+x)*4;if(p[i+3])continue;p[i]=TH[0]-10;p[i+1]=TH[1]-10;p[i+2]=TH[2]-10;p[i+3]=255}}
  g.putImageData(D,0,0);const mc=document.createElement('canvas');mc.width=Wc;mc.height=Lc;const mg=mc.getContext('2d'),MD=mg.createImageData(Wc,Lc);for(let q=0;q<Wc*Lc;q++){MD.data[q*4+3]=mask[q];MD.data[q*4]=MD.data[q*4+1]=MD.data[q*4+2]=128}mg.putImageData(MD,0,0);return mc}
function rugArt(R){const S=rugSrc(R.pat);if(!S)return false;const Wc=(R.vert?R.w:R.h)*16,Lc=(R.vert?R.h:R.w)*16,sd=(R.x*7919+R.y*104729+(S.n||0)*31)|0,
    at=R.vert?R.dend==='s'?(u,v)=>[u,Lc-1-v]:(u,v)=>[u,v]:R.dend==='e'?(u,v)=>[Lc-1-v,u]:(u,v)=>[v,u],can=rugCanon(Wc,Lc,S,sd,at,R.w*16,R.h*16),mc=rugAge(can,seedRng(sd),sd,R.wear,!!R.dend);
  const fw=R.w*16+2,fh=R.h*16+2,mk=()=>{const c=document.createElement('canvas');c.width=fw;c.height=fh;return c},cl=mk(),g=cl.getContext('2d');
  const orient=g=>{g.imageSmoothingEnabled=false;g.translate(1,1);if(R.vert){if(R.dend==='s'){g.translate(0,Lc);g.scale(1,-1)}}else if(R.dend==='e')g.transform(0,1,-1,0,Lc,0);else g.transform(0,1,1,0,0,0)};orient(g);g.drawImage(can,0,0);const rm=mk(),rg=rm.getContext('2d');orient(rg);rg.drawImage(mc,0,0);R.rim=rm;
  // contact shadow: a dark ring just outside the cloth (and round the holes), a little heavier on the south
  const im=mk(),h=im.getContext('2d');for(const[ox,oy]of[[1,0],[-1,0],[0,-1],[0,1],[1,1],[-1,1]])h.drawImage(cl,ox,oy);h.globalCompositeOperation='source-in';h.fillStyle='rgba(0,0,6,.5)';h.fillRect(0,0,fw,fh);h.globalCompositeOperation='source-over';h.drawImage(cl,0,0);
  R.dye=S.L?dyeOf(cl):null;return R.img=im}
// drawn flat on the floor, under everything; no flame marks or burns them
const RUNB={};function drawRunners(i0,i1,j0,j1){if(!runners.length)return;const u=TS/16;
  for(const R of runners){if(R.x>i1+1||R.x+R.w<i0-1||R.y>j1+1||R.y+R.h<j0-1)continue;if(!R.img&&!rugArt(R))continue;
    const a0=Math.max(R.x,i0-1),a1=Math.min(R.x+R.w,i1+2),b0=Math.max(R.y,j0-1),b1=Math.min(R.y+R.h,j1+2);if(a1<=a0||b1<=b0)continue;
    const sx=(a0-R.x)*16,sy=(b0-R.y)*16,sw=(a1-a0)*16+2,sh=(b1-b0)*16+2,aw=a1-a0,bh=b1-b0;
    if(!RUNB.c||RUNB.c.width<sw||RUNB.c.height<sh){RUNB.c=document.createElement('canvas');RUNB.c.width=Math.max(sw,RUNB.c?RUNB.c.width:0);RUNB.c.height=Math.max(sh,RUNB.c?RUNB.c.height:0);RUNB.x=RUNB.c.getContext('2d')}
    if(!RUNB.m||RUNB.m.width<aw||RUNB.m.height<bh){RUNB.m=document.createElement('canvas');RUNB.m.width=Math.max(aw,64);RUNB.m.height=Math.max(bh,64);RUNB.mx=RUNB.m.getContext('2d')}
    const b=RUNB.x;b.globalCompositeOperation='source-over';b.clearRect(0,0,sw,sh);b.imageSmoothingEnabled=false;b.drawImage(R.img,sx,sy,sw,sh,0,0,sw,sh);
    b.globalCompositeOperation='source-atop';
    // cloth's cold blue cast, per tile, smoothed: flame warmth burns it off
    if(!NESA){const D=RUNB.mx.createImageData(aw,bh);for(let j=0;j<bh;j++)for(let i=0;i<aw;i++){const w=wallLight(a0+i+.5,b0+j+.5,0)[1],o=(j*aw+i)*4;D.data[o]=60;D.data[o+1]=80;D.data[o+2]=190;D.data[o+3]=Math.round(255*.32*Math.max(0,1-w*4))}
      RUNB.mx.putImageData(D,0,0);b.imageSmoothingEnabled=true;b.drawImage(RUNB.m,0,0,aw,bh,1,1,aw*16,bh*16);b.imageSmoothingEnabled=false}
    b.globalCompositeOperation='source-over';ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(RUNB.c,0,0,sw,sh,Math.round(X(a0)-u),Math.round(Y(b0)-u),sw*u,sh*u);ctx.restore();if(R.dye)dyeKeep(R.dye,sx,sy,sw,sh,Math.round(X(a0)-u),Math.round(Y(b0)-u),sw*u,sh*u);
    // rim light on the cloth's edges facing the light (flat: no silhouette), lit in short lengths so each takes its own light
    const A0=R.vert?b0:a0,A1=R.vert?b1:a1,S0=R.vert?R.y:R.x,S1=R.vert?R.y+R.h:R.x+R.w;
    for(let t0=A0;t0<A1;t0+=3){const t1=Math.min(A1,t0+3),e0=Math.max(S0,t0-1),e1=Math.min(S1,t1+1),
        ax0=R.vert?R.x:e0,ax1=R.vert?R.x+R.w:e1,ay0=R.vert?e0:R.y,ay1=R.vert?e1:R.y+R.h,
        X0=X(ax0)-u,Y0=Y(ay0)-u,WW=((ax1-ax0)*16+2)*u,HH=((ay1-ay0)*16+2)*u,cx=R.vert?R.x+R.w/2:(t0+t1)/2,cy=R.vert?(t0+t1)/2:R.y+R.h/2;
      ctx.save();ctx.beginPath();if(R.vert)ctx.rect(X(R.x)-u,Y(t0)-(t0===S0?u:0),R.w*TS+2*u,(t1-t0)*TS+(t0===S0?u:0)+(t1===S1?u:0));else ctx.rect(X(t0)-(t0===S0?u:0),Y(R.y)-u,(t1-t0)*TS+(t0===S0?u:0)+(t1===S1?u:0),R.h*TS+2*u);ctx.clip();
      if(!NESA)rimLight(cx,cy,0,X0,Y0,WW,HH,()=>{ctx.imageSmoothingEnabled=false;ctx.drawImage(R.rim,(ax0-R.x)*16,(ay0-R.y)*16,(ax1-ax0)*16+2,(ay1-ay0)*16+2,X0,Y0,WW,HH)},{flat:true,rk:.5});ctx.restore()}}}
piece('rug',{kind:'prop',label:'Rug (any size; its own pattern, or one loaded in the map editor)',studio:['rug','rug_oxblood','rug_wine','rug_long'],drawnBy:'drawRunners (src/props/rugs.js); a map lists them in runners'});
