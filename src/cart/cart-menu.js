// the cart's menu: Bank, Buy, Build, Assemble. No fanfare: a clank, a few sparks at the cart, and the change shows on you or the flame
function cartAvail(){return{c:CART.bank.c+P.carry.c,s:CART.bank.s+P.carry.s}}
function cartPay(c,s){const a=cartAvail();if(a.c<c||a.s<s)return false;for(const[k,v]of[['c',c],['s',s]]){let r=v;const b=Math.min(CART.bank[k],r);CART.bank[k]-=b;r-=b;P.carry[k]-=r}return true}
function cartItems(){const it=[],a=cartAvail(),nf=UP.reach+UP.width+UP.dmg;
  it.push({id:'bank',label:'Bank what you carry',sub:`${P.carry.c} bug parts · ${P.carry.s} salvage`,ok:carryN()>0});
  if(UP.armor<3){const[c,s]=CART_COST.armor[UP.armor];it.push({id:'armor',label:'Armor '+['I','II','III'][UP.armor],c,s})}
  for(const[k,l]of[['reach','Flame reach'],['width','Flame width'],['dmg','Flame heat']])if(!UP[k]&&nf<3){const[c,s]=CART_COST.flame[nf];it.push({id:k,label:l,c,s})}
  if(!UP.cart){const[c,s]=CART_COST.cart;it.push({id:'cart',label:'Cart armor',c,s})}
  it.push({id:'bomb',label:'Build a bomb',sub:`${charges} of ${MAXB}`,c:0,s:CART_COST.bomb,ok:charges<MAXB});
  if(!UP.mask)it.push({id:'mask',label:'Mask filter',sub:`${P.maskParts||0} of 3 parts`,c:0,s:0,ok:(P.maskParts||0)>=3});
  for(const i of it)if(i.ok==null||i.ok)i.ok=(i.ok??true)&&a.c>=(i.c||0)&&a.s>=(i.s||0);return it}
function cartDo(id){if(!cartNear())return false;const it=cartItems().find(i=>i.id===id);if(!it||!it.ok)return false;
  if(id==='bank'){CART.bank.c+=P.carry.c;CART.bank.s+=P.carry.s;P.carry.c=P.carry.s=0;sfx('place')}
  else{if(!cartPay(it.c||0,it.s||0))return false;
    if(id==='armor'){UP.armor++;upApply();P.armor=P.amax}else if(id==='reach'||id==='width'||id==='dmg'){UP[id]=1;upApply()}else if(id==='cart')UP.cart=1;else if(id==='bomb'){charges++;updBtns()}else if(id==='mask'){UP.mask=1;P.maskParts=0}
    if(id!=='bomb')upSave();sfx('hammer');CART.work=.6;for(let q=0;q<7;q++)parts.push({x:CART.x+rnd(-.3,.3),y:CART.y-.2,vx:rnd(-1.5,1.5),vy:rnd(-2.2,-.6),life:rnd(.2,.45),c:Math.random()<.5?'#c8783a':'#e0a060',s:.05})}
  if(cartMenuOn)cmLaneRender();return true}
// ---- the cart menu (design bible: The cart): the exterminator opens the cart and we fade to black; three figures stand lit out of the dark by a rim
// light from behind (the exterminator, the cart, the flamethrower). Pick one to open its lane. Every tier shows on its figure as one chunky change.
// Buying: a short muted hammer strike and orange sparks over the figure. The world is paused while it is open; carried loot banks itself as the lid opens.
const CM={vis:false,t:0,out:0,sel:-1,row:0,fx:[],bump:[0,0,0],W:0,H:0,s:2,box:[],dpr:1};
const CM_FIG=['ext','cart','gun'],CM_NAME={ext:'The exterminator',cart:'The cart',gun:'Weapons'};
const FIG_W=40,FIG_H=56,FIG_I='#464b5c',FIG_IL='#6e7488',FIG_ID='#24272f';
// placeholder art, one entry per figure and per tier (swap an entry to restyle it). R(x,y,w,h,colour) in art px on a 40x56 box, feet on the bottom row; u = the
// upgrades to show ({armor,mask,cart,reach,width,dmg,bank,bombs}). Colours in FIG_EMIT give off their own light and stay bright in the dark.
const FIG_EMIT=new Set(['#e0a060','#ffd890','#fff0c0','#ffe14a','#e0a050']);
const FIG_SZ={ext:[56,56,16],cart:[56,58,26]};
const FIG_DK={cart:2.4};// the cart's grey iron is darker than his cloak: lifted so its wheel, plates and boards read as they do in play// [w,h,centre x] for a figure whose box isn't FIG_W x FIG_H
const FIG_ART={
  // the exterminator: his in-game front view (drawPlayer, facing us, at rest) drawn at two figure px per art px; the box is wider than the others for the gun,
  // FIG_SZ.ext[2] is where his centre line sits. Same colours, same upgrades as in play (I shoulder plates, II breastplate, III tassets, the mask's filter).
  ext:{base:(R0,u)=>{const OX=16,OY=54,R=(x,y,w,h,c)=>R0(OX+Math.round(x)*2,OY+Math.round(y)*2,w*2,h*2,c),
      C={b:'#56685c',d:'#323f38',l:'#8a9c90',band:'#94783e',rv:'#c8a868',tank:'#8a5636',tankD:'#5a3420',tankL:'#c07a4a',port:'#0c1210',glow:'#ffe14a',pipe:'#5a3a2a',pipeL:'#9a6a4a'},
      MK='#6c6c7a',MKL='#a4a4b2',DK='#06080a',I='#464b5c',IL='#6e7488',ID='#24272f',GL='#6a4a30',GLL='#9a7048',fy=0,by=-2,top=by-14,rows=10,hy=by-25,
      // a stroke in figure px (half an art px), butt ends, like the game's canvas lines
      line=(x0,y0,x1,y1,w,c)=>{const ax=OX+x0*2,ay=OY+y0*2,bx=OX+x1*2,by2=OY+y1*2,dx=bx-ax,dy=by2-ay,L=Math.hypot(dx,dy),hw=w;
        for(let y=Math.floor(Math.min(ay,by2)-hw);y<=Math.ceil(Math.max(ay,by2)+hw);y++)for(let x=Math.floor(Math.min(ax,bx)-hw);x<=Math.ceil(Math.max(ax,bx)+hw);x++){const px=x+.5-ax,py=y+.5-ay,t=(px*dx+py*dy)/L;if(t<0||t>L)continue;if(Math.abs(px*dy-py*dx)/L<=hw)R0(x,y,1,1,c)}};
    // the tank's top over his shoulders
    R(-4,by-18,8,3,C.tankD);R(-3,by-18,6,1,C.tankL);
    // legs and boots
    for(const[x,bx]of[[-4,-1],[1,0]]){const t0=by-5,bot=fy-1;R(x,t0,3,bot-t0,C.d);R(x,bot-3,3,3,'#1a2620');R(x,bot-3,3,1,'#2c3a32');R(x+bx,bot,4,1,'#2c3a32');R(x+bx,bot+1,4,1,'#1a2620');R(x,t0,3,1,C.band)}
    // the short green cloak, its open front, and the ragged hem curving toward us
    for(let r=0;r<rows;r++){const y=top+r,k=r/(rows-1),hw=5+Math.round(k*2);R(-hw,y,hw*2,1,C.b);R(-hw,y,1,1,C.d);R(hw-1,y,1,1,C.d)}
    R(-1,top+3,2,rows-3,C.d);R(-5,top,10,1,C.l);
    {const TAT=[2,0,3,1,0,2,4,1,0,3,1,2,0,1,3,0,2,1],y=top+rows;for(let q=-7;q<7;q++){const e=(q+.5)/7,D=Math.round(1.6*(1-e*e))+TAT[(q%18+36)%18];if(D>1)R(q,y,1,D-1,C.b);if(D)R(q,y+D-1,1,1,C.d)}}
    R(-5,top+6,10,1,C.band);R(-1,top+6,2,1,C.rv);// belt and buckle
    [[-1,-13],[-2,-12],[-3,-12],[-4,-12],[-5,-12]].forEach(([x,y],i)=>R(x,by+y,2,2,i%2?'#62626c':'#34343c'));// the breathing hose
    const HOLD=.45,c=Math.cos(HOLD),sn=Math.sin(HOLD)*.6;// the gun held out at a low ready, as he stands in play
    for(const sx of[-7,4]){R(sx,by-13,3,5,C.b);R(sx,by-13,3,1,C.l);R(sx<0?sx:sx+2,by-12,1,4,C.d)}
    const A=u.armor||0;if(A>=1)for(const sx of[-7,4]){R(sx,top,3,3,I);R(sx,top,3,1,IL);R(sx,top+2,3,1,ID)}
    if(A>=2){R(-3,top+2,6,4,I);R(-3,top+2,6,1,IL);R(-3,top+5,6,1,ID);R(1,top+3,1,1,ID)}
    if(A>=3)for(const sx of[-6,3]){R(sx,top+7,3,3,I);R(sx,top+7,3,1,IL);R(sx,top+9,3,1,ID)}
    // hood up, pointed, and the gas mask in the dark of it
    [1,1,2,3,4,4,5,5,5,5,5,5].forEach((w,r)=>{R(-w,hy+r,w*2,1,C.b);R(-w,hy+r,1,1,C.l);R(w-1,hy+r,1,1,C.d)});
    [6,8,8,8,8,6].forEach((w,q)=>R(-w/2,hy+5+q,w,1,DK));R(-3,hy+4,6,1,C.l);
    R(-3,hy+5,6,4,MK);R(-3,hy+5,6,1,MKL);R(-3,hy+8,6,1,'#4a4a56');for(const x of[-3,0]){R(x,hy+6,2,2,C.port);R(x,hy+6,1,1,C.glow)}
    R(-1,hy+8,2,2,MK);R(-2,hy+10,4,2,MK);R(-2,hy+10,4,1,MKL);R(-2,hy+11,1,1,'#2a2a32');R(0,hy+11,1,1,'#2a2a32');
    if(u.mask){R(-3,hy+12,6,3,'#4c5240');R(-3,hy+12,6,1,'#6a705a');R(-3,hy+14,6,1,'#2a2e22')}
    // gloves, then the gun: pipe, iron collar, the charred torch head, and its pilot flame
    for(const gx of[-5,2])R(gx+c*3,by-9+sn*2,3,2,GL),R(gx+c*3,by-9+sn*2,3,1,GLL);
    const hx=c*6,hy2=by-9+sn*3,P=(a)=>[hx+c*a,hy2+sn*a],seg=(a0,a1,w,col,oy)=>{const[x0,y0]=P(a0),[x1,y1]=P(a1);line(x0,y0+(oy||0),x1,y1+(oy||0),w,col)};
    seg(-3,9,2.2,C.pipe);seg(-3,9,1,C.pipeL,-.5);seg(-3,9,1,'#1e140e',.9);seg(7,8,2.8,C.band);
    seg(8.6,9.4,3,'#2a2a32');seg(9.4,12.2,3.6,'#5a4a34');seg(9.4,12.2,1,'#6a5a40');seg(10.2,10.7,3.8,'#2a2018');seg(11.3,11.8,3.8,'#2a2018');seg(11.9,12.4,3.2,'#3a1a10');
    R(hx-1.5,hy2-1.5,3,3,C.d);R(hx+c*4-1,hy2+sn*4-1,2,2,C.d);
    {const[fx,fy2]=P(12.4),x=OX+Math.round(fx*2),y=OY+Math.round(fy2*2);R0(x-1,y-6,3,5,'#e0a060');R0(x,y-8,1,3,'#e0a060');R0(x,y-5,1,3,'#ffd890');R0(x,y-4,1,1,'#fff0c0')}}},
  // the cart: its in-game art (cartArt), parked side-on as it stands in play (set down on its front edge, handles up), the lantern on its post and the hawk
  // perched on it, at two figure px per art px like the exterminator; armor plates when fitted. Floor shadows are left out (the menu draws its own).
  cart:{base:(R0,u)=>{const OX=18,OY=45,ml=cartArt.lamp;try{for(const[part,dy]of[['back',-4.8],['front',5.12]])cartArt((x,y,w,h,c)=>{if(cartIsSh(c))return;
      const x0=Math.round(OX+x*2),y0=Math.round(OY+(y+dy)*2),x1=Math.round(OX+(x+w)*2),y1=Math.round(OY+(y+dy+h)*2);if(x1>x0&&y1>y0)R0(x0,y0,x1-x0,y1-y0,c)},0,part,{arm:u.cart,tl:1,roll:0})}finally{cartArt.lamp=ml}}},
  gun:{
    base:R=>{for(const x of[16,24]){R(x,18,7,30,'#5a3424');R(x,18,1,30,'#7a4a30');R(x,16,7,3,'#2a2c34')}R(16,24,15,1,'#2a2c34');R(16,40,15,1,'#2a2c34');R(22,13,3,4,FIG_IL);R(14,48,19,3,'#2a2c34');R(15,20,1,22,'#4a3a2a');
      R(19,28,2,8,'#1c1d22');R(19,29,2,7,'#a0603a');R(12,50,11,2,'#1c1d22');R(10,45,2,6,'#1c1d22');
      R(8,20,3,27,'#3a3c44');R(8,20,1,27,'#55565e');R(7,34,5,5,'#2a2420');R(11,36,1,2,FIG_IL);R(8,16,3,4,FIG_IL)},
    reach:R=>{R(8,7,3,9,FIG_IL);R(8,7,1,9,'#8a90a6');R(8,11,3,1,FIG_ID)},// a longer barrel
    width:(R,u)=>{const y=u.reach?7:16;R(6,y-3,7,3,FIG_IL);R(7,y-4,5,1,'#8a90a6');R(6,y-1,7,1,FIG_ID)},// a flared bell
    dmg:(R,u)=>{const y=u.reach?7:16;for(let k=0;k<3;k++)R(7,y+1+k*2,5,1,'#b06030');R(11,y+1,2,6,'#2a2c34')},// a twin coil and a heat shield
    pilot:(R,u)=>{const y=(u.reach?7:16)-(u.width?5:1);if(u.dmg){R(8,y-2,3,3,'#e0a060');R(9,y-1,1,1,'#fff0c0')}else{R(9,y-1,1,2,'#e0a060')}},
    bombs:(R,n)=>{R(35,14,1,30,'#4a3a2a');for(let i=0;i<n;i++){const x=32+(i%2)*4,y=16+(i>>1)*7;R(x,y,4,4,'#2a2a30');R(x+1,y,2,1,'#55565e');R(x+2,y-1,1,1,'#a0603a')}}}};
function figDraw(f,R,u){const A=FIG_ART[f];A.base(R,u);
  if(f==='gun'){if(u.reach)A.reach(R,u);if(u.width)A.width(R,u);if(u.dmg)A.dmg(R,u);A.pilot(R,u);A.bombs(R,u.bombs)}}
// lit out of the dark: the body is near black with a trace of its colour; a warm rim where an edge faces the light behind and above it (back-left the stronger),
// a faint cold rim on the right; emissive pixels keep their own colour
const FIGC={};let FIGN=0;
function figSprite(f,u,lit){const key=f+JSON.stringify(u)+lit.toFixed(2);if(FIGC[key])return FIGC[key];if(++FIGN>60){for(const k in FIGC)delete FIGC[k];FIGN=0}
  const[FW,FH]=FIG_SZ[f]||[FIG_W,FIG_H],a=document.createElement('canvas');a.width=FW;a.height=FH;const g=a.getContext('2d'),hex={};
  figDraw(f,(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);if(FIG_EMIT.has(c))for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)hex[i+j*FW]=1},u);
  const im=g.getImageData(0,0,FW,FH),d=im.data,o=g.createImageData(FW,FH),q=o.data,A=(x,y)=>x<0||y<0||x>=FW||y>=FH?0:d[(x+y*FW)*4+3];
  for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const p=x+y*FW,i=p*4;if(!d[i+3])continue;const r=d[i],gg=d[i+1],b=d[i+2];q[i+3]=255;
    if(hex[p]){q[i]=r;q[i+1]=gg;q[i+2]=b;continue}
    const up=(x+(y-1)*FW)*4,ie=y>0&&d[up+3]&&(r+gg+b)-(d[up]+d[up+1]+d[up+2])>90?.3:0,top=!A(x,y-1)?1:!A(x,y-2)?.4:ie,lf=!A(x-1,y)?.75:!A(x-2,y)?.25:0,rt=!A(x+1,y)?.3:0,w=Math.max(top,lf)*lit,cl=rt*lit,dk=(FIG_DK[f]||1)*(.1+.18*lit);
    q[i]=r*dk+w*(r*.3+255*.75)+cl*45;q[i+1]=gg*dk+w*(gg*.3+140*.75)+cl*60;q[i+2]=b*dk+w*(b*.3+60*.75)+cl*95}
  g.putImageData(o,0,0);return FIGC[key]=a}
function cmU(){return{armor:UP.armor||0,mask:UP.mask||0,cart:UP.cart||0,reach:UP.reach||0,width:UP.width||0,dmg:UP.dmg||0,bank:CART?bankN():0,bombs:charges}}
// one lane per figure: every tier on its track, fitted ones marked, the next one buyable when the cart holds enough
const CM_CARTD='bugs take 3 s to pry out each load; twice as hard to break';
function cmLane(f){const it=cartItems(),by={};for(const i of it)by[i.id]=i;const L=[];
  if(f==='ext'){for(let k=0;k<3;k++){const[c,s]=CART_COST.armor[k];const ad=`+2 armor: ${8+2*k} in all`;L.push(UP.armor>k?{label:'Armor '+['I','II','III'][k],own:1,sub:ad}:{id:UP.armor===k?'armor':null,label:'Armor '+['I','II','III'][k],c,s,it:UP.armor===k?by.armor:null,sub:UP.armor===k?ad:ad+' · after Armor '+['I','II'][k-1]})}
    L.push(UP.mask?{label:'Mask filter',own:1,sub:'spore air does no harm'}:{id:'mask',label:'Mask filter',sub:`spore air does no harm · ${P.maskParts||0} of 3 parts found`,it:by.mask})}
  else if(f==='cart'){const[c,s]=CART_COST.cart;L.push(UP.cart?{label:'Cart armor',own:1,sub:CM_CARTD}:{id:'cart',label:'Cart armor',c,s,it:by.cart,sub:CM_CARTD})}
  else{for(const[k,l,sb]of[['reach','Reach','flame reaches half again as far'],['width','Width','flame a third wider'],['dmg','Heat','flame does half again the damage']]){const i=by[k];L.push(UP[k]?{label:l,own:1,sub:sb}:{id:k,label:l,sub:sb,c:i?i.c:0,s:i?i.s:0,it:i})}
    L.push({id:'bomb',label:'Build a bomb',sub:`+1 bomb: ${charges} of ${MAXB} carried`,c:0,s:CART_COST.bomb,it:by.bomb})}
  return L}
function cartMenu(on){on=!!on&&(!on||cartNear());if(on===cartMenuOn)return;cartMenuOn=on;const m=document.getElementById('cartMenu');if(!m)return;
  if(on){CM.vis=true;CM.t=0;CM.out=0;CM.sel=-1;CM.row=0;CM.fx.length=0;m.hidden=false;m.classList.remove('lane');burnHeld=false;cartLetGo();
    // he turns to the cart and lifts the lid: what he carries goes in, tanks and armor are topped up
    const a=Math.atan2(CART.y-P.y,CART.x-P.x);P.aim=a;P.face=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?(Math.cos(a)>0?0:2):(Math.sin(a)>0?1:3);
    if(carryN()>0)cartDo('bank');else sfx('place');P.fuel=100;P.armor=P.amax;CART.work=.6;cmLaneRender()}
  else{CM.out=.35;m.classList.remove('lane')}}
function cmPick(i){if(i<0||i>2)return;CM.sel=i;CM.row=Math.max(0,cmLane(CM_FIG[i]).findIndex(r=>r.it&&r.it.ok));cmLaneRender();sfx('place')}
function cmBuy(id){if(!cartMenuOn||!id)return;if(!cartDo(id)){sfx('thud');return}const i=CM.sel,b=CM.box[i];CM.bump[i]=.22;
  if(b)for(let q=0;q<14;q++)CM.fx.push({x:b[0]+b[2]*(.3+Math.random()*.4),y:b[1]+b[3]*(.2+Math.random()*.4),vx:rnd(-90,90),vy:rnd(-220,-60),life:rnd(.25,.6)});cmLaneRender()}
function cmLaneRender(){const m=document.getElementById('cartMenu');if(!m||!CART)return;const bk=document.getElementById('cmBank');if(bk)bk.textContent=`${CART.bank.c} bug parts · ${CART.bank.s} salvage in the cart`;
  const ln=document.getElementById('cmLane');if(!ln)return;if(CM.sel<0){ln.innerHTML='';m.classList.remove('lane');return}
  const f=CM_FIG[CM.sel],L=cmLane(f);CM.row=Math.min(CM.row,L.length-1);m.classList.add('lane');
  ln.innerHTML=`<div class="lh"><button class="bk" data-k="back">‹</button><span>${CM_NAME[f]}</span></div>`+L.map((r,n)=>{const ok=r.it&&r.it.ok,cost=r.own?'fitted':[r.c?r.c+' bug parts':'',r.s?r.s+' salvage':''].filter(Boolean).join(' · ');
    return`<button data-c="${r.id||''}" data-n="${n}" class="${r.own?'own':''}${n===CM.row?' at':''}"${ok?'':' disabled'}><span>${r.label}<small>${r.sub||''}</small></span><em>${cost}</em></button>`}).join('')}
function cmKey(k,e){e.preventDefault();if(k==='escape'){if(CM.sel>=0){CM.sel=-1;cmLaneRender()}else cartMenu(false);return}if(k==='e'){cartMenu(false);return}
  if(k==='arrowleft'||k==='a')return cmPick(CM.sel<0?0:(CM.sel+2)%3);if(k==='arrowright'||k==='d')return cmPick(CM.sel<0?0:(CM.sel+1)%3);
  if(CM.sel<0){if(k==='enter'||k===' ')cmPick(0);else if(k>='1'&&k<='3')cmPick(+k-1);return}
  const L=cmLane(CM_FIG[CM.sel]);if(k==='arrowup'||k==='w'){CM.row=(CM.row+L.length-1)%L.length;cmLaneRender();return}if(k==='arrowdown'||k==='s'){CM.row=(CM.row+1)%L.length;cmLaneRender();return}
  if(k==='enter'||k===' '){const r=L[CM.row];if(r)cmBuy(r.id);return}if(k>='1'&&k<='9'){const r=L[+k-1];if(r){CM.row=+k-1;cmBuy(r.id)}}}
// drawn every frame while it shows (real time: the world is paused under it)
function cmDraw(dt){const m=document.getElementById('cartMenu'),cv=document.getElementById('cmC');if(!m||!cv)return;
  if(!cartMenuOn){CM.out-=dt;if(CM.out<=0){CM.vis=false;m.hidden=true;return}}else CM.t+=dt;
  const r=m.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);if(r.width<1)return;
  if(cv.width!==Math.round(r.width*dpr)||cv.height!==Math.round(r.height*dpr)){cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr)}
  const g=cv.getContext('2d'),Wc=r.width,Hc=r.height;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,Wc,Hc);
  const blk=cartMenuOn?clamp((CM.t-.25)/.4,0,1):clamp(CM.out/.35,0,1);g.fillStyle=`rgba(4,5,13,${blk})`;g.fillRect(0,0,Wc,Hc);if(!cartMenuOn)return;
  // three figures across the top of the stage, the lane below them
  const laneH=Math.min(320,Hc*.42),top=56,area=Hc-laneH-top-34,s=Math.max(2,Math.floor(Math.min(Wc/3/(Math.max(FIG_W,...Object.values(FIG_SZ).map(z=>z[0]))+2),area/FIG_H))),u=cmU(),narrow=Wc<600,fy0=top+Math.round((area+FIG_H*s)/2);CM.s=s;
  g.imageSmoothingEnabled=false;CM.box=[];
  for(let i=0;i<3;i++){const fi=clamp((CM.t-.6-i*.15)/.45,0,1),sel=CM.sel===i,lit=fi*(CM.sel<0?.8:sel?1:.38),cx=Wc*(1+2*i)/6,fz=FIG_SZ[CM_FIG[i]],fw=(fz?fz[0]:FIG_W)*s,fh=(fz?fz[1]:FIG_H)*s,bu=CM.bump[i]>0?Math.sin(CM.bump[i]/.22*Math.PI)*s*1.5:0,
      x=Math.round(fz?cx-fz[2]*s:cx-fw/2),y=Math.round(fy0-fh-bu);CM.bump[i]=Math.max(0,CM.bump[i]-dt);CM.box[i]=[x,top,fw,area+30];if(fi<=0)continue;
    // a warm pool on the floor where the light from behind spills past it, and the contact shadow under it
    const fy=fy0,pg=g.createRadialGradient(cx,fy,2,cx,fy,fw*.7);pg.addColorStop(0,`rgba(150,90,45,${.22*lit})`);pg.addColorStop(1,'rgba(150,90,45,0)');
    g.save();g.translate(cx,fy);g.scale(1,.22);g.fillStyle=pg;g.beginPath();g.arc(0,0,fw*.7,0,6.283);g.fill();g.restore();
    g.fillStyle=`rgba(0,0,0,${.7*fi})`;g.beginPath();g.ellipse(cx,fy-s,fw*.36,s*2.2,0,0,6.283);g.fill();
    g.globalAlpha=fi;g.drawImage(figSprite(CM_FIG[i],u,lit),x,y,fw,fh);
    g.font=`600 ${s>=5?16:13}px Cinzel,serif`;g.textAlign='center';g.fillStyle=sel?'#c8b898':'#6e6454';g.fillText(narrow?['Exterminator','Cart','Weapons'][i]:CM_NAME[CM_FIG[i]],cx,fy+22);g.globalAlpha=1}
  for(const p of CM.fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=600*dt;p.life-=dt;g.fillStyle=p.life>.3?'#ffb060':'#c8783a';g.fillRect(p.x,p.y,Math.max(2,s*.6),Math.max(2,s*.6))}CM.fx=CM.fx.filter(p=>p.life>0);
  m.style.setProperty('--cmA',clamp((CM.t-.9)/.3,0,1).toFixed(2))}
