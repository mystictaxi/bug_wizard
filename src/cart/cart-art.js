// ---- art: a two-wheeled handcart of old dark wood and iron, loaded with the same crates, mana and sacks as the supply camp ----
// Drawn through supDrawPiece (lit like a wall face, cold cast, rim light, contact shadow). Two pieces per facing: the far side (handle, wheel, leg) at the
// cart's north edge, always behind you; the rest at its south edge, drawn over you when you stand just north of it.
// the cart's art in 3D (1:1 oblique: ground x,y in art px, z straight up the screen), for the turned facings and the handles every facing shares
/* the turned facings squash their ground depth: drawn at true 1:1 a turned box reads as seen from straight above (deviation from the projection rule, owner's call) */const CART_SQ=.72;
const cartPoly=(R,pts,c)=>{let y0=1e9,y1=-1e9;for(const p of pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}for(let y=Math.floor(y0);y<Math.ceil(y1);y++){const yc=y+.5,xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=yc)!==(b[1]<=yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((p,q)=>p-q);for(let k=0;k+1<xs.length;k+=2){const xa=Math.round(xs[k]),xb=Math.round(xs[k+1]);if(xb>xa)R(xa,y,xb-xa,1,c)}}};
const cartLine=(R,a,b,c,w,h)=>{const n=Math.max(1,Math.round(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))));for(let i=0;i<=n;i++)R(Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n),w||1,h||1,c)};
// the two handles: from the back of the bed (Lb along, hw across, 9 up) back and up to the grips, which sit where your hands are (6 px ahead of you, 11 up)
// the lantern on its post at the cart's front: with the flamethrower put away while pushing, it is your light. (x,y): where the post meets the lid
/* the lantern in the world: just in from the front of the lid, about a tile up (lights lift their sources up the screen like the player's torch) */function cartSwing(c,dt){// the hanging lantern: a damped pendulum on both ground axes, pushed by the lamp's acceleration
  if(!(dt>0)||c.state!=='ok')return;const w=cartLampW(c),h=Math.min(dt,.05);if(!c.lp){c.lp=w;c.lv=[0,0];c.sw=0;c.sy=0;c.swv=0;c.syv=0}
  const v=[(w[0]-c.lp[0])/dt,(w[1]-c.lp[1])/dt],A=k=>Math.max(-30,Math.min(30,(v[k]-c.lv[k])/dt));const ax=A(0),ay=A(1);c.lp=w;c.lv=v;
  c.swv+=(-38*c.sw-2.6*c.swv-ax*2.2)*h;c.sw=Math.max(-.75,Math.min(.75,c.sw+c.swv*h));c.syv+=(-38*c.sy-2.6*c.syv-ay*2.2)*h;c.sy=Math.max(-.75,Math.min(.75,c.sy+c.syv*h))}
function cartLampW(c){const d=c.d??c.f*2,[hx,hy]=cartHv(d),k=.42;return[c.x+hx*k,c.y+hy*k*(d&1?CART_SQ:1)-1.06+(c.tilt??1)*.2]}
// set down it tips forward on its axle (a true rotation, so its upright edges lean): a point a along the heading, z up, turns about the axle (a 0, z 5); tipped all the way its front edge is on the floor
const CART_TH=.6;function cartRot(a,z,tl){const th=(tl||0)*CART_TH,c=Math.cos(th),s=Math.sin(th),uz=z-5;return[a*c+uz*s,5-a*s+uz*c]}
function cartLamp(R,x,y,d,sw,sy,th){// an iron hook post at the front of the lid; the lantern hangs from the hook on a short chain and swings
  const C=CARTC,[hx,hy]=cartHv(d||0),sq=(d||0)&1?CART_SQ:1;x=Math.round(x);y=Math.round(y);const lc=Math.cos(th||0),ls=Math.sin(th||0),px=Math.round(x+hx*9*ls),top=Math.round(y+hy*9*ls*sq-9*lc),tx=Math.round(px+hx*3*lc),ty=Math.round(top+hy*3*lc*sq+3*ls),a=sw||0,b=sy||0,lx=Math.round(tx+Math.sin(a)*3),ly=Math.round(ty+1+Math.cos(a)*Math.cos(b)*3+Math.sin(b)*2),toward=hy*sq>.3;
  const post=()=>{R(x-1,y-1,3,1,C.IRON);if(px===x){R(x,top,1,9,C.FR);R(x,top,1,4,C.BR)}else{cartLine(R,[x,y],[px,top],C.FR);cartLine(R,[x+(px-x)*.55,y+(top-y)*.55],[px,top],C.BR)}cartLine(R,[px,top],[tx,ty],C.BR);R(tx,ty,1,2,C.IRONL);R(px,top,1,1,C.IRONL)},
    lamp=()=>{cartLine(R,[tx,ty+1],[lx,ly-1],'#1c1d22');R(lx-1,ly-1,3,1,C.BR);R(lx-1,ly,3,4,'#1c1d22');R(lx,ly,1,3,'#e0a050');R(lx,ly+1,1,1,'#ffd890');R(lx-1,ly+4,3,1,C.IRON)};
  const bird=()=>{const c=CART;if(c&&c.state==='ok'&&c.bx==null)birdArt(R,px,top,{flip:c.bf,alarm:c.alarm,ph:c.aph||0,rouse:c.flut>0?1+Math.floor(c.flut/.09)%2:0})};
  if(toward){post();bird();lamp()}else{lamp();post();bird()}cartArt.lamp=[lx,ly+2]}
function cartHandles(R,d,ox,oy,which,Lb,hw,T){T=T||0;const C=CARTC,[hx,hy]=cartHv(d),sx=-hy,sy=hx,GD=cartGD(d),sq=d&1?CART_SQ:1;
  for(const sg of[-1,1]){const near=sg*sy>.01;if(which==='near'&&!near||which==='far'&&near)continue;const far=sg*sy<-.01,[ba,bz]=cartRot(-Lb,9,T*2),[ga,gz]=cartRot(-GD,11,T*2),b=[ox+hx*ba+sx*sg*hw,oy+(hy*ba+sy*sg*hw)*sq-bz],g=[ox+hx*ga+sx*sg*3.5,oy+(hy*ga+sy*sg*3.5)*sq-gz];
    cartLine(R,b,g,far?'#1d1e24':C.FR,1,2);cartLine(R,b,g,far?'#2e3038':C.TOPL,1,1);R(Math.round(g[0])-1,Math.round(g[1])-1,2,3,'#1e1f25')}}
function cartArt(R0,f,part,o){// o.tl: 0 held level .. 1 set down, its front edge on the floor, the handles up (it tips on its axle)
  let shear=null,hcl=true;const T=(o.tl||0)*.5,R=(a,b,w,h,c)=>{if(cartIsSh(c)){if(cartArt.shOnly)R0(a,b,w,h,c);return}if(cartArt.shOnly)return;if(shear&&T)shear(a,b,w,h,c);else R0(a,b,w,h,c)};const C=CARTC,u=1,wh=o.roll||0,arm=o.arm,bust=o.bust;
  const S=(dx,dy)=>(a,b,w,h,c)=>R(a+dx,b+dy,w,h,c);
  const grime=(a,b,w,h)=>{R(a,b+h-2,w,2,'rgba(8,6,4,.35)');R(a,b+h-1,w,1,'rgba(8,6,4,.3)');for(let q=a+2;q<a+w-1;q+=5)R(q,b+((q*7)%3),1,1,'rgba(0,0,0,.35)')};
  const wheel=(R2,cx,cy,r,side)=>{// a spoked wheel: iron tyre, wooden felloe, spokes turning with the distance pushed
    if(side){for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(Math.max(0,r*r-y*y)));R2(cx-w,cy+y,w*2+1,1,'#1c1d24')}for(let y=-r+1;y<=r-1;y++){const w=Math.round(Math.sqrt(Math.max(0,(r-1)*(r-1)-y*y)));R2(cx-w,cy+y,w*2+1,1,C.FRD)}
      for(let y=-r+2;y<=r-2;y++){const w=Math.round(Math.sqrt(Math.max(0,(r-2)*(r-2)-y*y)));R2(cx-w,cy+y,w*2+1,1,'#121318')}
      const sp=wh*3.2/r;for(let q=0;q<4;q++){const a=sp+q*Math.PI/4;for(let s=-(r-2);s<=r-2;s++)R2(cx+Math.round(Math.cos(a)*s),cy+Math.round(Math.sin(a)*s),1,1,C.FR)}
      R2(cx-1,cy-1,2,2,C.IRON);R2(cx-1,cy-1,1,1,C.IRONL);R2(cx-r+1,cy-1,1,2,'#30323e')}
    else{R2(cx,cy-r,2,r*2+1,'#1c1d24');R2(cx,cy-r+1,1,r*2-1,C.FRD);R2(cx,cy-1,2,2,C.IRON);R2(cx,cy-1,1,1,C.IRONL)}};
  const load=(R2,w,can)=>{// what's in the bed, all iron like the cart: a strongbox, the mana bottle, a small keg
    {const a=-Math.floor(w/2)+1,bw=8,h=5,d=4,tt=-h-d;R2(a,tt,bw,d,'#4a4e5c');R2(a,tt,bw,1,'#6a6f80');R2(a,tt+d,bw,h,'#33363f');R2(a,tt+d+h-1,bw,1,'#1c1d22');for(const q of[a+1,a+bw-2])R2(q,tt,1,d+h,'#24262d');R2(a+3,tt+d+1,2,2,'#9a8450');R2(a+3,tt+d+1,2,1,'#c0a868')}
    if(can){const x=Math.floor(w/2)-6;R2(x,-8,4,8,'#8a5636');R2(x,-8,1,8,'#5a3420');R2(x+3,-8,1,8,'#5a3420');R2(x+1,-7,1,6,'#a86a42');R2(x+1,-9,2,1,C.IRON);R2(x,-3,4,1,'#7a6438');R2(x,-1,4,1,'#3a2214')}
    {const a=can?-2:0;pxOval(R2,a,-6,6,6,'#3a3e4a');R2(a,-4,6,1,'#1c1d22');R2(a+1,-6,4,1,'#5a5f70');R2(a+2,-2,2,1,'#5a3a28')}};
  if(part==='diag'){// turned 45 degrees: the same bed (18 x 11, sides 5..11 up), one wheel each side at the middle, legs at the back, handles behind
    const d=f,[hx,hy]=cartHv(d),sx=-hy,sy=hx,L=9,Wd=5.5,z0=5,z1=11,zf=6,SQ=CART_SQ,G=(a,b,z)=>{const[ar,zr]=cartRot(a,z||0,o.tl);return[hx*ar+sx*b,(hy*ar+sy*b)*SQ-zr]},G0=(a,b)=>[hx*a+sx*b,(hy*a+sy*b)*SQ],box=z=>[G(L,Wd,z),G(L,-Wd,z),G(-L,-Wd,z),G(-L,Wd,z)],sN=sy>0?1:-1,hN=hy<0;
    const wheel3=b=>{const r=5,ring=(rr,c)=>{const pts=[];for(let q=0;q<20;q++){const th=q/20*6.283;pts.push([sx*b+hx*rr*Math.cos(th),(sy*b+hy*rr*Math.cos(th))*SQ-z0-rr*Math.sin(th)])}cartPoly(R,pts,c)};ring(r+.5,'#1c1d24');ring(r-.5,C.FRD);ring(r-1.5,'#121318');
      const cx=sx*b,cy=sy*b*SQ-z0,sp=wh*3.2/r;for(let q=0;q<4;q++){const th=sp+q*Math.PI/4,ex=hx*(r-1.5)*Math.cos(th),ey=hy*SQ*(r-1.5)*Math.cos(th)-(r-1.5)*Math.sin(th);cartLine(R,[cx-ex,cy-ey],[cx+ex,cy+ey],C.FR)}R(Math.round(cx)-1,Math.round(cy)-1,2,2,C.IRON);R(Math.round(cx)-1,Math.round(cy)-1,1,1,C.IRONL)};
    
    cartPoly(R,[G0(L+1,Wd+1),G0(L+1,-Wd-1),G0(-L-1,-Wd-1),G0(-L-1,Wd+1)],'rgba(0,0,1,.3)');// contact shadow
    if(!hN)cartHandles(R,d,0,0,'both',L,4,T);
    wheel3(-sN*(Wd+1.5));
    // the two near faces (their normals face us), then the rim along the far ones
    const faces=[[L,Wd,L,-Wd,hx,hy],[-L,-Wd,-L,Wd,-hx,-hy],[-L,Wd,L,Wd,sx,sy],[L,-Wd,-L,-Wd,-sx,-sy]];
    if(o.tl>0){const q=[G(-L,-Wd,z0),G(-L,Wd,z0),G(-L,Wd,z1),G(-L,-Wd,z1)];cartPoly(R,q,'#2c2f38');cartLine(R,q[0],q[1],C.FRD)}// tipped, its back end leans up into view
    cartPoly(R,box(z1),C.TOP);for(const a of[-3.5,3.5]){cartLine(R,G(a,Wd,z1),G(a,-Wd,z1),C.SEAM);cartLine(R,G(a+.8,Wd,z1),G(a+.8,-Wd,z1),C.TOPL);for(const b of[Wd-1,1-Wd]){const p=G(a,b,z1);R(Math.round(p[0]),Math.round(p[1]),1,1,C.RIV)}}// the lid, strapped
    for(const[a0,b0,a1,b1,nx,ny]of faces){if(ny<=0){cartLine(R,G(a0,b0,z1),G(a1,b1,z1),C.TOPL);continue}
      const col=nx>0?'#4a4e5e':'#2c2f38',q=(za,zb)=>[G(a0,b0,za),G(a1,b1,za),G(a1,b1,zb),G(a0,b0,zb)];cartPoly(R,q(z0,z1+.5),col);cartPoly(R,q(z0,z0+2),'rgba(8,6,4,.35)');cartLine(R,G(a0,b0,8),G(a1,b1,8),C.SEAM);
      for(const k of[.15,.5,.85]){const p=G(a0+(a1-a0)*k,b0+(b1-b0)*k,10);R(Math.round(p[0]),Math.round(p[1]),1,1,C.RIV)}{const p=G(a0+(a1-a0)*.62,b0+(b1-b0)*.62,8);R(Math.round(p[0]),Math.round(p[1]),1,2,C.RUST)}cartLine(R,G(a0,b0,z1),G(a1,b1,z1),C.BR);
      if(arm){cartPoly(R,q(6,10),'#33364a');cartLine(R,G(a0,b0,10),G(a1,b1,10),'#5a5e72');cartLine(R,G(a0,b0,6),G(a1,b1,6),'#20222e')}}
    {const vis=faces.filter(f=>f[5]>0),near=vis.length===2?[vis[0][2],vis[0][3]]:null;// the corner the two faces we see share: its edge catches the light
     for(const f of vis)for(const[a,b]of[[f[0],f[1]],[f[2],f[3]]]){const sh=vis.length===2&&vis.some(g=>g!==f&&((g[0]===a&&g[1]===b)||(g[2]===a&&g[3]===b)));cartLine(R,G(a,b,z0),G(a,b,z1+.5),sh?C.BR:C.FRD)}}
    wheel3(sN*(Wd+1.5));
    {const p=G(L-2.5,0,z1);cartLamp(R,p[0],p[1],d,o.sw,o.sy,(o.tl||0)*CART_TH)}
    if(hN)cartHandles(R,d,0,0,'both',L,4,T);return}
  if(bust){// wrecked: the bed on its side in the dirt, boards sprung, nothing left in it
    R(-11,-1,22,2,'rgba(0,0,1,.4)');R(-10,-7,20,6,C.FR);R(-10,-7,20,1,C.BR);for(let q=-8;q<10;q+=4)R(q,-6,1,5,C.SEAM);R(-11,-9,4,8,C.FRD);R(6,-10,3,3,C.FR);R(-3,-9,2,2,C.FR);R(2,-2,7,1,C.SEAM);grime(-10,-7,20,6);return}
  if(!(f&1)){// side on (pushed east; west is the mirror): bed 20 long, 10 deep, wheel in the middle, legs at the back, handles behind
    const m=f===2?-1:1,M=(a,b,w,h,c)=>R(m>0?a:-a-w,b,w,h,c),Mm=(dx,dy)=>(a,b,w,h,c)=>M(a+dx,b+dy,w,h,c),Mw=(dx,dy)=>(a,b,w,h,c)=>R0(m>0?a+dx:-a-dx-w,b+dy,w,h,c),
      P3=(x,d,z)=>{const[ar,zr]=cartRot((x-m)*m,z,o.tl);return[m+ar*m,-zr-d]};// the axle is at x=m; x on screen, d rows back, z up
    shear=(a,b,w,h,c)=>{for(let j=0;j<h*2;j++)for(let i=0;i<w*2;i++){const x=a+(i+.5)/2,y=b+(j+.5)/2,lid=y<-11,[X2,Y2]=P3(x,lid?-11-y:0,lid?11:-y);R0(Math.floor(X2),Math.floor(Y2),1,1,c)}};
    if(part==='back'){// far side, 10 px further north
      R(-11,-1,22,12,'rgba(0,0,1,.3)');R(-6,-1,13,2,'rgba(0,0,1,.4)');// floor shadow over its whole footprint (laid with the far side, so it stays under the far wheel), and where the far wheel touches down
      cartHandles(R0,f*2,0,5,'far',10,4.5,T);// far handle
      wheel(Mw(0,0),1,-5,5,true);return}
    // the bed: inside, then the load, then the near side over them
    if(T){const bx=-10*m+(m<0?-1:0)+.5;for(let d=0;d<=10;d+=.5)for(let z=6;z<=11;z+=.5){const[X2,Y2]=P3(bx,d,z);R0(Math.floor(X2),Math.floor(Y2),1,1,z>10.6?C.TOPL:'#2c2f38')}}// tipped, its back end leans up into view
    M(-10,-21,20,10,C.TOP);M(-10,-21,20,1,C.TOPL);for(const q of[-6,3]){M(q,-21,1,10,C.SEAM);M(q+1,-21,1,10,C.TOPL);M(q,-20,1,1,C.RIV);M(q,-13,1,1,C.RIV)}M(-4,-17,1,2,C.RUST);// the lid: a closed iron box, strapped
    M(-10,-11,20,6,C.FR);M(-10,-11,20,1,C.BR);M(-9,-8,18,1,C.SEAM);M(-10,-11,1,6,C.FRD);M(9,-11,1,6,C.FRD);M(-6,-11,1,6,C.SEAM);M(3,-11,1,6,C.SEAM);
    M(-10,-6,20,1,C.FRD);M(-10,-11,1,1,C.IRONL);M(9,-11,1,1,C.IRON);grime(-10,-11,20,6);for(const q of[-8,-4,1,5,8])M(q,-10,1,1,C.RIV);M(-2,-9,1,3,C.RUST);M(6,-8,1,1,C.RUST);
    if(arm){M(-9,-10,18,4,'#33364a');M(-9,-10,18,1,'#5a5e72');for(const q of[-8,-2,4,8])M(q,-9,1,1,'#7e84a0');M(-9,-7,18,1,'#20222e')}
    // near handle: from the back of the bed up and out behind, grip at the end
    {const[lx,ly]=P3(m*7,5,11);cartLamp(R0,lx,ly,f*2,o.sw,o.sy,(o.tl||0)*CART_TH)}
    cartHandles(R0,f*2,0,-5,'near',10,4.5,T);
        R(-6,-1,13,2,'rgba(0,0,1,.4)');// contact shadow under the wheel and bed
    wheel(Mw(0,0),1,-5,5,true);return}
  // end on: pushed south (handles north of the bed, toward you behind it) or north (handles south, toward you in front)
  const sN=f===3;// handles to the south
  {const hs=sN?-1:1,al=b=>hs*(hcl?Math.max(-8,Math.min(8,b+17)):b+17),dy=b=>Math.round(T*al(b));// rows: the lid's depth runs along the cart, so its rows tip; the end faces move as one
   shear=(a,b,w,h,c)=>{for(let j=0;j<h;j++){const y=b+j,d0=dy(y+.5),d1=dy(y+1.5);R0(a,y+d0,w,1+Math.max(0,d1-d0),c)}}}
  const Hn=(...a)=>{hcl=false;cartHandles(R,...a);hcl=true};
  // floor shadow over its whole footprint (as on the diagonals), darker where the wheels touch down and under the bed's near edge
  R(-8,-17,16,18,'rgba(0,0,1,.3)');R(-7,-1,14,1,'rgba(0,0,1,.25)');R(-9,-5,4,2,'rgba(0,0,1,.45)');R(5,-5,4,2,'rgba(0,0,1,.45)');
  wheel(R0,-8,-10,5,false);wheel(R0,6,-10,5,false);
  
  R(-6,-25,12,16,C.TOP);R(-6,-25,12,1,C.TOPL);for(const q of[-20,-14]){R(-6,q,12,1,C.SEAM);R(-6,q+1,12,1,C.TOPL);R(-5,q,1,1,C.RIV);R(4,q,1,1,C.RIV)}R(2,-18,2,1,C.RUST);// the lid, strapped
  if(!sN)Hn(f*2,0,-7,'both',9,4.5);// handles reach back north from the top of the bed
  R(-6,-9,12,6,C.FR);R(-6,-9,12,1,C.BR);R(-5,-6,10,1,C.SEAM);R(-6,-9,1,6,C.FRD);R(5,-9,1,6,C.FRD);R(-6,-4,12,1,C.FRD);grime(-6,-9,12,6);for(const q of[-5,-1,2,4])R(q,-8,1,1,C.RIV);R(-3,-7,1,2,C.RUST);if(sN)cartLamp(R0,0,-23+Math.round(T*-Math.max(-8,Math.min(8,-23+17+.5))),f*2,o.sw,o.sy);
  if(arm){R(-5,-8,10,4,'#33364a');R(-5,-8,10,1,'#5a5e72');R(-4,-7,1,1,'#7e84a0');R(3,-7,1,1,'#7e84a0')}
  if(!sN)cartLamp(R0,0,-12+Math.round(T*Math.max(-8,Math.min(8,-12+17+.5))),f*2,o.sw,o.sy);
  if(sN)Hn(f*2,0,-9,'both',9,4.5)}// handles come toward you, down to your hands
const CARTP={};function cartPiece(f,part,bust){const k=f+part+(bust?'b':'');if(CARTP[k])return CARTP[k];if(part==='diag')return CARTP[k]={tx:0,ty:0,noSh:1,prop:1,bx:[-20,-50,20,12],d:null,f,part};const ns=f&1,back=part==='back';
  const p={tx:0,ty:0,noSh:1,prop:1,bx:bust?[-15,-20,10,2]:ns?(back?[-11,-54,6,-14]:[-11,-54,8,4]):(back?[-23,-36,23,-9]:[-23,-48,23,2]),d:null,f,part,bust};return CARTP[k]=p}
// where each piece stands (its base point) for the cart at (x,y) facing f
function cartPieces(){const c=CART;if(!c)return[];const L=[];if(c.state==='ok'&&(c.d??0)&1){const p=cartPiece(c.d,'diag',false),o={roll:c.roll,arm:UP.cart||c.studioArm,sw:c.sw||0,sy:c.sy||0,tl:c.tilt??1};p.d=R=>{cartArt.lamp=null;cartArt(R,c.d,'diag',o);p.lampAt=cartArt.lamp};p.lamp=1;L.push([p,c.x,c.y])}
  else if(c.state==='ok'){const ns=c.f&1,o={roll:c.roll,arm:UP.cart||c.studioArm,sw:c.sw||0,sy:c.sy||0,tl:c.tilt??1};
    for(const part of ns?['front']:['back','front']){const p=cartPiece(c.f,part,false),by=ns?c.y+(part==='back'?-.56:c.f===1?.44:.56):c.y+(part==='back'?-.3:.32);p.d=R=>{cartArt.lamp=null;cartArt(R,c.f,part,o);p.lampAt=cartArt.lamp};p.lamp=part==='front';L.push([p,c.x,by])}}
  else if(c.wreck){const p=cartPiece(0,'front',true);p.d=R=>cartArt(R,0,'front',{bust:1});L.push([p,c.wreck.x,c.wreck.y+.3])}
  if(c.bx!=null){const p=BIRDP;p.d=R=>{const z=Math.round(c.bz||0),sh=Math.max(.12,.32-z*.012);const fly=c.bfly&&z>=1,o={ang:c.bang||0,ph:c.bph||0};if(cartArt.shOnly){if(fly)birdFlyArt(R,0,0,{...o,sh:`rgba(0,0,1,${sh.toFixed(2)})`});else{R(-1,-1,3,1,'rgba(0,0,1,.3)');R(-2,0,5,1,'rgba(0,0,1,.3)');R(-1,1,3,1,'rgba(0,0,1,.2)')}return}if(fly)birdFlyArt(R,0,-z,o);else birdArt(R,0,0,{flip:c.bfl,alarm:c.alarm,ph:c.aph||0})};L.push([p,c.bx,c.by])}
  return L}
const BIRDP={tx:0,ty:0,noSh:1,prop:1,bust:1,bx:[-10,-42,10,11],d:null,part:'bird'};
const cartIsSh=c=>typeof c==='string'&&c.startsWith('rgba(0,0,1,');// the cart's floor shadows: drawn on the floor, not lit with the cart
function cartShadow(p,x,y){const u=Math.max(1,Math.round(TS/16)),ax=Math.round(X(x+p.tx)),ay=Math.round(Y(y+p.ty)),lamp=cartArt.lamp,la=p.lampAt;cartArt.shOnly=1;try{p.d((a,b,w,h,c)=>{if(!cartIsSh(c))return;ctx.fillStyle=c;ctx.fillRect(ax+Math.round(a*u),ay+Math.round(b*u),Math.max(1,Math.round(w*u)),Math.max(1,Math.round(h*u)))})}finally{cartArt.shOnly=0;cartArt.lamp=lamp;p.lampAt=la}}
// a piece whose foot point falls inside a wall tile (the back half of a cart pushed up to a wall, the hawk circling over it) stands on that wall's south face,
// in front of it (design bible depth rule): it is drawn with the first open row south, after that wall, or the wall paints over its top
function cartRowOf(x,y,wide){let r=Math.floor(y);const i=Math.floor(x);for(let n=0;n<3&&r<H-1;n++){if(isSolid(i,r)||wide&&(isSolid(i-1,r)||isSolid(i+1,r)))r++;else break}return r}
function drawCartRow(j){if(!CARTM)return;for(const[p,x,y]of cartPieces())if(cartRowOf(x,y,p===BIRDP&&CART.bfly)===j){if(wallMain)ctx=wallMain;cartShadow(p,x,y-p.ty);supDrawPiece(p,x,y-p.ty)}}
function drawCartFront(){if(!CARTM)return;if(P.part){const sv=ctx.globalAlpha;drawMat({x:P.x,y:P.y-.55,kind:'part',part:P.part,ph:0});ctx.globalAlpha=sv}for(const[p,x,y]of cartPieces()){if(p.part==='back')continue;const ns=CART.f&1,hw=CART.f===4?1.3:ns?.9:1.6;/* held, its facing decides (headed north or turned north it is behind you; it trails a little as it swings round, which flipped a y test) */const fr=CART.held&&CART.state==='ok'?(CART.d??0)<=4:y>P.y&&y-P.y<2.8&&Math.abs(x-P.x)<hw;if(fr)supDrawPiece(p,x,y)}}
// chitin: broken pieces of black bug shell, angular and pointed (a sliver, a cracked plate, a chip): lit edge along the top,
// dark underside, a contact shadow. Bottom row sits at oy-1. With R null it only returns the glint point (the shard's tip)
const CHITS=[['LLLLH','DBBB.','.DB..','..D..'],['H.L..','LBBL.','DBBBL','.DDBD'],['.LLH','LBB.','BBD.','BD..','D...']],CHITC={H:'#4a5064',L:'#2a2d3a',B:'#14151c',D:'#07070b'};/* black shell: a cold sheen on the top edge, the body near-black */
function chitShard(R,ox,oy,q,d){const ph=d?Math.floor(d.ph*977):0,sh=CHITS[(ph+q*7)%CHITS.length],m=(ph>>3)+q&1?-1:1,h=sh.length,w=sh[0].length,X0=ox-(w>>1);let tip=null;
  for(let r=0;r<h;r++)for(let c=0;c<w;c++){const ch=sh[r][c];if(ch==='.')continue;const px=m>0?X0+c:X0+w-1-c,py=oy-h+r;if(ch==='H'&&!tip)tip=[px,py];
    if(R){if(r===h-1||sh[r+1][c]==='.')R(px+m,py+1,1,1,'rgba(0,0,0,.4)');R(px,py,1,1,CHITC[ch])}}return tip}
// loot on the floor: dark until a light reaches it, then it glints
function drawMat(d){const u=Math.max(1,Math.round(TS/16)),x=Math.round(X(d.x)),y=Math.round(Y(d.y)),R=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a*u,y+b*u,w*u,h*u)},lv=lightLv(d.x,d.y);
  if(d.kind==='part'){if(d.part==='frame'){R(-9,0,18,2,'rgba(0,0,0,.4)');R(-9,-2,18,2,SUPC.FR);R(-9,-2,18,1,SUPC.BR);R(-7,-5,2,4,SUPC.FRD);R(5,-5,2,4,SUPC.FRD);R(-3,-1,7,1,'#30323e')}
    else{R(-6,0,12,2,'rgba(0,0,0,.4)');R(-6,-3,12,4,'#1c1d24');R(-5,-2,10,2,SUPC.FRD);R(-4,-2,8,1,'#150e09');R(-1,-2,2,1,SUPC.IRON)}
    if(d.web>0){ctx.fillStyle=`rgba(225,220,205,${(.35+.4*d.web).toFixed(2)})`;for(let q=-7;q<=7;q+=2){ctx.fillRect(x+q*u,y-(5-Math.abs(q)*.4)*u,u,(6-Math.abs(q)*.3)*u)}ctx.fillRect(x-8*u,y-3*u,16*u,u);ctx.fillRect(x-7*u,y-1*u,14*u,u)}return}
  if(d.kind==='key'){R(-3,0,7,1,'rgba(0,0,0,.4)');R(-3,-3,3,3,'#4a4236');R(-2,-2,1,1,'#14100c');R(0,-2,4,1,'#4a4236');R(3,-2,1,2,'#4a4236');R(1,-1,1,1,'#4a4236')}
  else if(d.kind==='mask'){R(-3,0,6,1,'rgba(0,0,0,.4)');R(-3,-3,6,3,'#2c3430');R(-2,-3,4,1,'#4a5650');R(-1,-2,2,1,'#141a18')}
  else if(d.kind==='pack'){R(-4,0,9,1,'rgba(0,0,0,.4)');R(-4,-5,8,5,'#3a3024');R(-4,-5,8,1,'#4e4232');R(-3,-3,6,1,'#2a2218');R(-1,-6,2,1,'#2a2218')}
  else{const n=Math.min(3,1+Math.floor((d.v-1)/2)),ch=d.kind==='chitin';
    for(let q=0;q<n;q++){const ox=ch?[0,-4,4][q]:[0,-3,3][q],oy=[0,1,-1][q];
      if(ch)chitShard(R,ox,oy,q,d)
      else{R(ox-2,oy,5,1,'rgba(0,0,0,.35)');R(ox-2,oy-1,4,1,'#3a3c46');R(ox-1,oy-2,1,2,'#5a3a26');R(ox+1,oy-3,1,3,'#30323c')}}
    if(ch){/* chitin sparkles: each shard's point catches the light in turn, a little four-point star; faint in the dark, bright by a flame */
      ctx.save();ctx.globalCompositeOperation='lighter';for(let q=0;q<n;q++){const g=(t*1.3+d.ph+q*.53)%1.15;if(g>=.3)continue;const k=Math.sin(Math.PI*g/.3),a=Math.min(1,(.4+lv*.8)*k),[ox,oy]=chitShard(null,[0,-4,4][q],[0,1,-1][q],q,d);
        R(ox,oy,1,1,`rgba(225,236,255,${a.toFixed(2)})`);if(k>.4){const b=(a*.6).toFixed(2);R(ox-1,oy,1,1,`rgba(170,190,240,${b})`);R(ox+1,oy,1,1,`rgba(170,190,240,${b})`);R(ox,oy-1,1,1,`rgba(170,190,240,${b})`);R(ox,oy+1,1,1,`rgba(170,190,240,${b})`)}
        if(k>.8){const c=(a*.35).toFixed(2);R(ox,oy-2,1,1,`rgba(150,170,230,${c})`);R(ox-2,oy,1,1,`rgba(150,170,230,${c})`);R(ox+2,oy,1,1,`rgba(150,170,230,${c})`);R(ox,oy+2,1,1,`rgba(150,170,230,${c})`)}}ctx.restore()}
    else if(lv>.18){const g=(t*1.3+d.ph)%2.2;if(g<.18){ctx.save();ctx.globalCompositeOperation='lighter';R(1,-3,1,1,`rgba(255,240,215,${(.35+lv*.5).toFixed(2)})`);ctx.restore()}}}}
