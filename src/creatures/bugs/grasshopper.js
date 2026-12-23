// Grasshopper: a forest stray that never bites. It sits in the grass, picks its way about now and then, and hops off a few tiles when you
// come near or hurt it. Drawn on the art grid in five facings (S, SE, E, NE, N; the west three mirrored), side-on in the 3/4 view.
// Frames: idle, step, idle, other step (walk); crouch (wind-up) and leap (in the air) for the hop.
piece('grasshopper',{kind:'bug',bug:'ghop',label:"Grasshopper",studio:['ghop'],drawnBy:'drawMite',
  /* the creature hooks (src/creatures/creature-hooks.js) */
  spawn(m){m.sp=GHOP.WALK;m.hp=GHOP.HP;m.r=GHOP.R;m.hz=0;m.calm=1;if(Math.random()<GHOP.KID){m.small=1;m.hp=1;m.r=GHOP.R*.65}},step:(m,dt)=>ghopStep(m,dt),
  tint:[1.6,2.2],own:1,flat:1,anims:[['idle','Idle'],['walk','Walk'],['hop','Hop (crouch, leap)']],
  bestiary:{after:'milli',name:'Grasshopper',blurb:'Shin-high, all hind legs and head. Never bites.',notes:['Hops off a few tiles when you come near','Burn or cut it while it sits']},
  
art(m){ghopDraw(m);return}});
const GHOP={...CR.grasshopper};
/* a tile it can land on: open, dry, off the streams, no ledge face, the same height as where it is */
function ghopOk(m,x,y){const tx=Math.floor(x),ty=Math.floor(y);if(tx<2||ty<2||tx>=W-2||ty>=H-2)return false;const k=tx+ty*W;
  if(solid[k]||wetTile(tx,ty)||(lvl&&lvl[k])||(stair&&stair[k]))return false;const G=gard;if(G&&((G.strm&&G.strm[k])||(G.creep&&G.creep[k])))return false;
  if(typeof apIn==='function'&&!apIn(x,y))return false;
  if(LDG){const k0=Math.floor(m.x)+Math.floor(m.y)*W;if((LDG.F[k]&&!LDG.RP[k])||LDG.E[k]!==LDG.E[k0])return false}return true}
/* a way through the air: no trunk or wall on the line */
function ghopClear(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/.3);for(let i=1;i<=n;i++){const u=i/n;if(isSolid(Math.floor(x0+(x1-x0)*u),Math.floor(y0+(y1-y0)*u)))return false}return true}
/* pick a hop near angle a; crouches for it and returns true, or false if there's nowhere to go */
function ghopAim(m,a,dist,T,Hh){for(const da of[0,.45,-.45,.9,-.9,1.4,-1.4]){for(const f of[1,.75,.5]){const x1=m.x+Math.cos(a+da)*dist*f,y1=m.y+Math.sin(a+da)*dist*f;
  if(!ghopOk(m,x1,y1)||!ghopClear(m.x,m.y,x1,y1))continue;m.gst='crouch';m.gk=0;m.h=a+da;m.gn={x0:m.x,y0:m.y,x1,y1,T:T*Math.max(.7,f),Hh:Hh*Math.max(.7,f)};m.spd=0;return true}}return false}
function ghopStep(m,dt){if(m.hp<=0){killMite(m);return}m.calm=m.calm||1;/* never comes for you */
  if(STUDIO){m.gst=STUDIO.anim==='hop'?(Math.floor(t*1.5)%2?'air':'crouch'):null;m.hz=m.gst==='air'?.5:0;if(STUDIO.anim==='walk'){m.step+=dt*7;m.spd=1}else m.spd=0;return}
  if(m.lhp==null)m.lhp=m.hp;if(m.hp<m.lhp){m.hurtT=GHOP.SCARE;m.lhp=m.hp}m.hurtT=Math.max(0,(m.hurtT||0)-dt);
  if(!(m.hz>0)){const fi=fidx(m.x,m.y);if(fi>=0&&fire[fi]>0){m.hp-=6*dt;m.hurtT=GHOP.SCARE;if(m.hp<=0){killMite(m);return}}}
  if(m.gst==='air'){const g=m.gn;m.gk+=dt;const u=Math.min(1,m.gk/g.T);m.x=g.x0+(g.x1-g.x0)*u;m.y=g.y0+(g.y1-g.y0)*u;m.hz=4*g.Hh*u*(1-u);m.spd=0;
    if(u>=1){m.gst=null;m.hz=0;m.gw=rnd(.05,.18)/* lands, a beat before it can go again */;m.gT=rnd(GHOP.REST[0],GHOP.REST[1])}return}
  if(m.gst==='crouch'){m.gk+=dt;if(m.gk>=GHOP.CROUCH){m.gst='air';m.gk=0;if(Math.random()<.5)sfx('skit')}return}
  m.gw=Math.max(0,(m.gw||0)-dt);const d=Math.hypot(P.x-m.x,P.y-m.y);
  if((d<SCURRY_R&&P.hp>0||m.hurtT>0)&&!(m.gw>0)){m.gwk=0;if(ghopAim(m,Math.atan2(m.y-P.y,m.x-P.x),rnd(GHOP.LEAP[0],GHOP.LEAP[1]),GHOP.AIR,GHOP.HIGH))return}/* too close: off it goes, hop after hop */
  m.gT=(m.gT??rnd(0,GHOP.REST[1]))-dt;
  if(m.gT<=0){m.gT=rnd(GHOP.REST[0],GHOP.REST[1]);if(Math.random()<.45){if(ghopAim(m,Math.random()*6.283,rnd(GHOP.SMALL[0],GHOP.SMALL[1]),GHOP.SAIR,GHOP.SHIGH))return}else{m.gwk=rnd(.5,1.3);m.wa=Math.random()*6.283}}
  if(m.gwk>0){m.gwk-=dt;const nx=m.x+Math.cos(m.wa)*GHOP.WALK*dt,ny=m.y+Math.sin(m.wa)*GHOP.WALK*dt;if(ghopOk(m,nx,ny)){m.x=nx;m.y=ny;m.h=m.wa;m.step+=dt*7;m.spd=GHOP.WALK}else{m.wa+=rnd(1.5,3);m.spd=0}}else m.spd=0}
/* its look: a little 3/4 model (body, thorax, a big chibi head, drumstick hind thighs) filled on the art grid in two tones, black outline,
   one-pixel legs and feelers, a two-pixel eye. Drawn once per facing and frame, then copied. fr: 0 idle, 1 step, 2 other step, 3 crouch, 4 leap */
const GHSPR=new Map(),GH_W=48,GH_H=40,GH_OX=24,GH_OY=31,GH_KEY={K:'#04050a',B:'#121726',R:'#283350',LG:'#30402a',AN:'#3a5030',EYE:'#39ff14'}/* key colours: ghopTone paints them */;
/* the sheet (art/ghop.png, tools/art/bake.js): rows S, SE, E, NE, N; columns idle, step, other step, crouch, leap, then the same for the small one.
   Painted in the key colours above; a pixel off the key is read as the nearest one. GHOP.code draws from the model (the bake, a before/after) */
const GH_ROWS=[2,1,0,7,6],GH_COLS=[0,1,2,3,4].map(f=>[f,0]).concat([0,1,2,3,4].map(f=>[f,1])),GH_KEYS=Object.fromEntries(Object.values(GH_KEY).map(h=>[h,1])),GH_SHEET=(()=>{const S={ready:0,c:null};if(typeof Image==='undefined')return S;
  const ks=Object.values(GH_KEY).map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]),im=new Image();
  im.onload=()=>{const c=document.createElement('canvas');c.width=GH_W*GH_COLS.length;c.height=GH_H*5;const g=c.getContext('2d');g.drawImage(im,0,0);const id=g.getImageData(0,0,c.width,c.height),D=id.data;
    for(let q=0;q<D.length;q+=4){if(D[q+3]<128){D[q]=D[q+1]=D[q+2]=D[q+3]=0;continue}let bk=ks[0],bd=1e9;for(const k of ks){const d=(k[0]-D[q])**2+(k[1]-D[q+1])**2+(k[2]-D[q+2])**2;if(d<bd){bd=d;bk=k}}D[q]=bk[0];D[q+1]=bk[1];D[q+2]=bk[2];D[q+3]=255}
    g.putImageData(id,0,0);S.c=c;S.ready=1;GHSPR.clear()};
  S.dump=()=>{const d=S.c.getContext('2d').getImageData(0,0,S.c.width,S.c.height).data,hx=i=>'#'+[0,1,2].map(k=>d[i+k].toString(16).padStart(2,'0')).join(''),out=[];
    for(let r=0;r<5;r++)for(let q=0;q<GH_COLS.length;q++){const px=[];for(let y=0;y<GH_H;y++)for(let x=0;x<GH_W;x++){const i=((r*GH_H+y)*S.c.width+q*GH_W+x)*4;px.push(d[i+3]?hx(i):'')}out.push(px)}return out};
  im.src=/*@PNG art/ghop.png@*/;return S})();
function ghopSprite(f8,fr,sm){const key=f8*8+fr+(sm?64:0);let c=GHSPR.get(key);if(c)return c;
  const mir=f8===3||f8===4||f8===5,src=mir?ghopSprite([0,0,0,1,0,7][f8],fr,sm):null;/* SW, W, NW: the SE, E, NE drawings flipped */
  c=document.createElement('canvas');c.width=GH_W;c.height=GH_H;const g=c.getContext('2d');
  if(mir){g.translate(GH_W,0);g.scale(-1,1);g.drawImage(src,0,0);GHSPR.set(key,c);return c}
  if(GH_SHEET.ready&&!GHOP.code){const r=GH_ROWS.indexOf(f8),q=GH_COLS.findIndex(k=>k[0]===fr&&k[1]===(sm?1:0));if(r>=0&&q>=0){g.drawImage(GH_SHEET.c,q*GH_W,r*GH_H,GH_W,GH_H,0,0,GH_W,GH_H);GHSPR.set(key,c);return c}}
  const th=[0,Math.PI/4,Math.PI/2,0,0,0,-Math.PI/2,-Math.PI/4][f8],ct=Math.cos(th),st=Math.sin(th);
  const{K,B,R,LG,AN,EYE}=GH_KEY;
  const D=new Float32Array(GH_W*GH_H).fill(-1e9),C=new Array(GH_W*GH_H).fill(null);
  /* body-local (u ahead, v to its right, z up) to the screen: 1:1 oblique, height straight up; nearness = how far south and how high */
  const Z=sm?GHOP.SMALL_SC:1,pj=(u,v,z)=>{u*=Z;v*=Z;z*=Z;const dx=u*ct-v*st,dy=u*st+v*ct;return[GH_OX+dx,GH_OY+dy-z,dy+z]};/* the small one: the same model shrunk, still drawn pixel for pixel on the art grid */
  const put=(sx,sy,dep,col)=>{const x=Math.floor(sx),y=Math.floor(sy);if(x<0||y<0||x>=GH_W||y>=GH_H)return;const i=x+y*GH_W;if(dep>D[i]){D[i]=dep;C[i]=col}};
  const crouch=fr===3,leap=fr===4,lo=crouch?-1.4:leap?.6:0;
  /* the solid parts: ellipsoids [u,v,z,ru,rv,rz] */
  /* abdomen, thorax, the big head (a tall face), and the folded wings: a pale ridge down its back past the tail */
  const ell=[[-5.2,0,5+lo,6,1.8,1.9],[.6,0,5.6+lo,2.2,2.1,2.4],[4.4,0,6.8+lo,2.8,2.5,3.6],[-5,0,6.4+lo,6.4,1.2,.9,1]];
  for(const[cu,cv,cz,ru,rv,rz,wg]of ell){for(let a=-ru;a<=ru;a+=.33)for(let b=-rv;b<=rv;b+=.33)for(let q=-rz;q<=rz;q+=.33){const e=(a*a)/(ru*ru)+(b*b)/(rv*rv)+(q*q)/(rz*rz);if(e>1)continue;
    const nz=(q/(rz*rz))/Math.hypot(a/(ru*ru),b/(rv*rv),q/(rz*rz)||1e-6);const[sx,sy,dp]=pj(cu+a,cv+b,cz+q);put(sx,sy,dp,wg||nz>.5?R:B)}}
  /* the hind thighs: thick at the hip, thin at the knee, the knee up past its back */
  const knee=leap?[-8,0,6]:crouch?[-6.4,0,9.8]:[-7.6,0,8.6],hip=[-1.2,0,4.6+lo];
  for(const sd of[-1,1]){const h0=[hip[0],sd*2.2,hip[2]],k0=[knee[0],sd*2.6,knee[2]];for(let s=0;s<=1;s+=.05){const r=1.5*(1-s)+.5*s,cu=h0[0]+(k0[0]-h0[0])*s,cv=h0[1]+(k0[1]-h0[1])*s,cz=h0[2]+(k0[2]-h0[2])*s;
    for(let a=-r;a<=r;a+=.33)for(let b=-r;b<=r;b+=.33)for(let q=-r;q<=r;q+=.33){if(a*a+b*b+q*q>r*r)continue;const[sx,sy,dp]=pj(cu+a,cv+b,cz+q);put(sx,sy,dp+.2,q>r*.3?R:B)}}}
  /* black outline round the silhouette, and where one part stands well in front of another */
  const O=C.slice();for(let y=0;y<GH_H;y++)for(let x=0;x<GH_W;x++){const i=x+y*GH_W;if(C[i]){for(const[ox,oy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(x+ox)+(y+oy)*GH_W;if(x+ox<0||y+oy<0||x+ox>=GH_W||y+oy>=GH_H)continue;if(C[j]&&D[j]>D[i]+1.6){O[i]=K;break}}continue}
    for(const[ox,oy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+ox,yy=y+oy;if(xx>=0&&yy>=0&&xx<GH_W&&yy<GH_H&&C[xx+yy*GH_W]){O[i]=K;D[i]=D[xx+yy*GH_W]-.5;break}}}
  for(let i=0;i<O.length;i++)C[i]=O[i];
  /* one-pixel lines (Bresenham), hidden behind the body where they pass behind it */
  const line=(pts,col)=>{for(let n=1;n<pts.length;n++){const[a0,b0,d0]=pj(...pts[n-1]),[a1,b1,d1]=pj(...pts[n]);let x0=Math.floor(a0),y0=Math.floor(b0);const x1=Math.floor(a1),y1=Math.floor(b1),dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,L=Math.max(1,dx-dy);let e=dx+dy,k=0;
    for(;;){const dp=d0+(d1-d0)*(k++/L);if(x0>=0&&y0>=0&&x0<GH_W&&y0<GH_H){const i=x0+y0*GH_W;if(!C[i]||dp>D[i]-1){C[i]=col;D[i]=Math.max(D[i],dp)}}if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}};
  /* the walk swings the four short legs, a front and a middle one opposite; the hind feet stay planted */
  const sw=fr===1?1.3:fr===2?-1.3:0;
  for(const sd of[-1,1]){const s=sd*sw,kz=knee[2],ku=knee[0],kv=sd*2.8;
    if(leap)line([[ku,kv,kz],[-12.6,sd*3,3],[-14.4,sd*3,2.2]],LG);/* kicked straight out behind */
    else line([[ku,kv,kz],[ku-2,sd*3,.6],[ku-2.2,sd*3,0],[ku-4.2,sd*3.2,0]],LG);/* the shin folded down under the thigh, a long foot back */
    const fl=leap?[[2.2,sd*1.6,4.2+lo],[5,sd*3,4+lo],[6.8,sd*3.2,3.2+lo]]:[[2,sd*1.6,4.2+lo],[3.4+s,sd*3.4,4.8+lo*.5],[4.4+s,sd*3.8,0]];
    const ml=leap?[[0,sd*1.8,4+lo],[-1.8,sd*3.6,3.4+lo],[-3.4,sd*3.8,2.6+lo]]:[[0,sd*1.8,4+lo],[-.6-s,sd*3.6,4.4+lo*.5],[-1.6-s,sd*4,0]];
    line(fl,LG);line(ml,LG);
    /* feelers: long and thin, swept back in the air */
    const up=pts=>pts.map(([u,v,z])=>[u,v,z+Math.max(0,v*ct)*1.6]);/* the near feeler lifted clear of the body so both show from the side */
    line(up(leap?[[5.6,sd*.8,9.2+lo],[3.4,sd*2.4,11.4+lo],[-.4,sd*4,12.4+lo],[-4,sd*5.6,12.6+lo]]:[[5.6,sd*.8,9.2+lo],[3.6,sd*2.4,11.8+lo],[.2,sd*4,13+lo],[-3.2,sd*5.4,13+lo]]),AN)}/* swept back and out in a V over its back, in their own bright green */
  /* the eyes: two pixels square, one each side of the big head, shown where that side faces you */
  for(const sd of[-1,1]){if(!(sd*ct>-.3&&(sd*ct>.3||st>.9)))continue;/* the near eye, both from the front */const[ex,ey]=pj(5.4,sd*2,7.6+lo),x=Math.floor(ex)-(st>.3&&Math.abs(ct)<.3?(sd<0?1:0):0),y=Math.floor(ey);if(x<0||y<0||x+1>=GH_W||y+1>=GH_H)continue;
    for(const[ox,oy]of[[0,0],[1,0],[0,1],[1,1]]){const j=(x+ox)+(y+oy)*GH_W;if(C[j])C[j]=EYE}}
  for(let y=0;y<GH_H;y++)for(let x=0;x<GH_W;x++){const col=C[x+y*GH_W];if(col){g.fillStyle=col;g.fillRect(x,y,1,1)}}
  GHSPR.set(key,c);return c}
/* green, legs and feelers too, red eyes (Gage, Dec 17; was orange, before that black), in light steps like the striders: [shadow, lit, legs] per step,
   full light first; black in the dark, outline kept. Drawn by itself (not through the black-bug pass) and marked in the palette's keep mask */
const GH_KEEP=1,GH_TONE=[['#3c6a26','#6a9c3a','#5a8c32','#8cc04c'],['#2a4a1a','#46702a','#3c6424','#64923a'],['#1a2c10','#2a4418','#24401a','#3e6026'],null];/* [shadow, lit, legs, feelers] */
function ghopTone(spr,lv){spr._t=spr._t||[];const tk=lv+(SHB.on?4:0);let c=spr._t[tk];if(c)return c;c=document.createElement('canvas');c.width=spr.width;c.height=spr.height;const g=c.getContext('2d');g.drawImage(spr,0,0);
  const id=g.getImageData(0,0,c.width,c.height),D=id.data,T=GH_TONE[lv],hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],sh=T?SHB.on?[0,0,0]:hex(T[0]):[4,5,10],li=T?hex(T[1]):[4,5,10],lg=T?hex(T[2]):[4,5,10],an=T?hex(T[3]):[4,5,10],ey=[255,8,48];
  for(let q=0;q<D.length;q+=4){if(!D[q+3])continue;const r=D[q],gg=D[q+1],b=D[q+2];let o=null;if(gg>200&&r<100)o=ey;else if(r===0x12&&gg===0x17)o=sh;else if(r===0x28&&gg===0x33)o=li;else if(r===0x30&&gg===0x40)o=lg;else if(r===0x3a&&gg===0x50)o=an;if(o){D[q]=o[0];D[q+1]=o[1];D[q+2]=o[2]}}
  g.putImageData(id,0,0);spr._t[tk]=c;return c}
/* drawn on the art grid where it stands, lifted by its hop */
function ghopDraw(m){const f8=((Math.round(m.h/(Math.PI/4))%8)+8)%8,fr=m.gst==='crouch'?3:m.gst==='air'?4:m.spd>.05?[0,1,0,2][((Math.floor(m.step)%4)+4)%4]:0,u=TS/16;let spr=ghopSprite(f8,fr,m.small);
  if(NESA){const L=UNLIT?1:lightLv(m.x,m.y),fl=m._nf!=null&&t-m._nf<.07;if(m._hp!=null&&m.hp<m._hp)m._nf=t;m._hp=m.hp;spr=ghopTone(spr,fl?0:L>.5?0:L>.22?1:L>.08?2:3)}
  const x0=Math.round((X(m.x)-GH_OX*u)/u)*u,y0=Math.round((Y(m.y)-(m.hz||0)*TS-GH_OY*u)/u)*u,sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(spr,x0,y0,GH_W*u,GH_H*u);ctx.imageSmoothingEnabled=sm;
  if(NESA&&GH_KEEP&&typeof CMK!=="undefined"&&CMK){const g=CMK.g;g.save();g.setTransform(ctx.getTransform());g.imageSmoothingEnabled=false;g.globalAlpha=.62/* part alpha: the shader's own-colour creature mark */;g.drawImage(spr,x0,y0,GH_W*u,GH_H*u);g.restore();CMK.any=1}}
