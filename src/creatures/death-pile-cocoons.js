// death: bugs swarm up over the kneeling exterminator, one after another, until he is a heap of them (dark shells, legs working, a cold sheen)
function drawDeathPile(sx,fy,e){const u=Math.max(1,Math.round(TS/16)),M=30,n=Math.min(M,Math.floor(e/1.3*M)),fr=q=>{const v=Math.sin(q*12.9898+78.233)*43758.5453;return v-Math.floor(v)};
  for(let i=0;i<n;i++){const a=Math.min(1,(e-i/M*1.3)/.3),h1=fr(i),h2=fr(i+31),h3=fr(i+67),side=h1<.5?-1:1,tx=(h1-.5)*u*11*(1-h2*.4),ty=-u*(1.5+h2*15),gx=side*u*(7+h3*5),x=sx+gx+(tx-gx)*a+Math.sin(t*9+i)*u*.5,y=fy+(ty)*a-u*.5*(1-a),ang=(a<1?Math.atan2(ty,tx-gx):Math.sin(t*3+i*1.7)*1.2)+(h3-.5),s=u*(1.6+h3*.9);
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(ang);const w2=Math.sin(t*22+i)*s*.35;ctx.strokeStyle='#05040a';ctx.lineWidth=Math.max(1,u*.6);ctx.beginPath();for(const k of[-1,0,1]){ctx.moveTo(k*s*.45,0);ctx.lineTo(k*s*.6+w2*k,-s*1.05);ctx.moveTo(k*s*.45,0);ctx.lineTo(k*s*.6-w2*k,s*1.05)}ctx.stroke();
    ctx.fillStyle='#0c0a14';ctx.beginPath();ctx.ellipse(0,0,s*1.15,s*.72,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(120,140,220,.22)';ctx.beginPath();ctx.ellipse(-s*.25,-s*.25,s*.5,s*.22,0,0,6.283);ctx.fill();ctx.restore()}}
function drawCocoon(cx,cy,u,fx,alive,ph){const P2=(a,c,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(cx+(fx>0?a:-a-w)*u,cy+c*u,w*u,h*u)};ctx.fillStyle='rgba(0,0,10,.35)';ctx.beginPath();ctx.ellipse(cx,cy+u,u*6,u*2,0,0,6.283);ctx.fill();
  if(alive){const s=Math.sin(t*3+ph),j=s>.6?Math.round(Math.sin(t*28+ph)):0;cx+=j*u}
  for(const[r,a,w]of COC_ROWS){P2(a-3,r,w,1,'#8e8a84');P2(a-3,r,1,1,'#aaa59c');P2(a-4+w,r,1,1,'#5c5966')}
  for(const[r,a,w]of COC_ROWS)if((r+20)%4===0)P2(a-3,r,w,1,'#6e6a6c');else if((r+20)%4===1)P2(a-2,r,Math.max(1,w-3),1,'#7c7876');
  if(alive===2){/* the exterminator inside: the hood and the mask's plate showing through the silk, its glass eyes */P2(-2,-23,5,1,'#141626');P2(-2,-22,5,3,'#2a2e40');P2(-2,-22,1,3,'#1c1f2e');P2(-1,-21,1,1,'#5a86b0');P2(1,-21,1,1,'#5a86b0');P2(-1,-19,3,1,'#1a1c28');P2(-3,-21,1,3,'#8e8a84');P2(3,-21,1,3,'#8e8a84')}
  else if(alive){P2(-2,-23,5,1,'#4a3020');P2(-2,-22,5,3,'#d8a888');P2(-2,-22,1,3,'#b88868');P2(-1,-21,1,1,'#241812');P2(1,-21,1,1,'#241812');P2(-1,-19,3,1,'#9a6a58');P2(-3,-21,1,3,'#8e8a84');P2(3,-21,1,3,'#8e8a84')}
  else{P2(-1,-21,2,1,'#3a3846');P2(1,-21,1,1,'#3a3846');P2(-1,-20,3,1,'#4a4652');P2(0,-19,1,1,'#3a3846')}}
// the cocoon rooms' dead stand against the walls: drawn in the wall pass at their own row (depth rule), so the wall behind goes under them; you too, while wrapped
// the cocoon rooms' heaps: [dx, dy, z, kind, facing, lean or slope], dx/dy art px from the heap's centre at its row's top edge, z px up the heap
const COC_HEAP=[[-15,4,0,'up',1,.18],[14,3,0,'up',-1,-.14],[-9,8,0,'lie',1,.05],[9,9,0,'lie',-1,-.04],[0,13,0,'lie',-1,.03],[-17,14,0,'lie',1,.1],[-3,7,7,'lie',1,-.06],[8,8,6,'lie',-1,.1],[2,8,12,'lie',-1,0],[18,14,0,'up',-1,.32]],
  COC_HEAP2=[[-7,6,0,'lie',1,.04],[7,8,0,'lie',-1,-.05],[0,6,6,'lie',-1,.02],[-14,10,0,'up',1,.25],[2,12,0,'lie',1,-.03]];
// the wrapped dead in art px through R (lit by supDrawPiece like any prop): standing (lean shifts the rows sideways going up; face 2 = you, the mask showing
// through the silk) or lying on its side, head toward f (the standing rows become columns, a little flattened by the view). Burnt: charred, bones showing.
function cocUpArt(R,cx,cy,f,lean,face,burnt){const P2=(a,c,w,h,col)=>R(cx+(f>0?a:-a-w)-Math.round(c*(lean||0)),cy+c,w,h,col);
  if(burnt){for(const[r,a,w]of COC_ROWS)if(r>-17)P2(a-3,r,w,1,r%3?'#221c26':'#2a2430');P2(-1,-16,4,3,'#767b93');P2(-1,-16,4,1,'#a2a7bf');P2(0,-15,1,1,'#2c2f42');P2(2,-15,1,1,'#2c2f42');P2(-3,-6,2,1,'#767b93');P2(2,-9,1,5,'#767b93');P2(-1,-11,3,1,'#767b93');return}
  for(const[r,a,w]of COC_ROWS){P2(a-3,r,w,1,'#8e8a84');P2(a-3,r,1,1,'#aaa59c');P2(a-4+w,r,1,1,'#5c5966')}
  for(const[r,a,w]of COC_ROWS)if((r+20)%4===0)P2(a-3,r,w,1,'#6e6a6c');else if((r+20)%4===1)P2(a-2,r,Math.max(1,w-3),1,'#7c7876');
  if(face===2){P2(-2,-23,5,1,'#141626');P2(-2,-22,5,3,'#2a2e40');P2(-2,-22,1,3,'#1c1f2e');P2(-1,-21,1,1,'#5a86b0');P2(1,-21,1,1,'#5a86b0');P2(-1,-19,3,1,'#1a1c28');P2(-3,-21,1,3,'#8e8a84');P2(3,-21,1,3,'#8e8a84')}
  else{P2(-1,-21,2,1,'#3a3846');P2(1,-21,1,1,'#3a3846');P2(-1,-20,3,1,'#4a4652');P2(0,-19,1,1,'#3a3846')}}
function cocLieArt(R,cx,cy,f,sl,burnt){const P2=(a,c,w,h,col)=>R(cx+(f>0?a:-a-w),cy+c,w,h,col);
  for(const[r,a,w]of COC_ROWS){const x=r+13,h=Math.max(2,Math.round(w*.72)),y=-h+Math.round(x*(sl||0));
    if(burnt){P2(x,y+Math.ceil(h/2),1,Math.floor(h/2),r%3?'#221c26':'#2a2430');continue}
    P2(x,y,1,h,'#8e8a84');P2(x,y,1,1,'#aaa59c');P2(x,y+h-1,1,1,'#5c5966');if((r+20)%4===0)P2(x,y+1,1,h-2,'#6e6a6c');else if((r+20)%4===1)P2(x,y+1,1,Math.max(1,h-3),'#7c7876')}
  const y0=Math.round(-8*(sl||0));if(burnt){P2(-12,y0-3,4,3,'#767b93');P2(-12,y0-3,4,1,'#a2a7bf');P2(-11,y0-2,1,1,'#2c2f42');P2(-6,y0-1,10,1,'#767b93');P2(-3,y0-2,1,1,'#767b93')}
  else{P2(-9,y0-5,1,1,'#3a3846');P2(-8,y0-4,1,1,'#4a4652');P2(-9,y0-3,1,1,'#3a3846')}}
const COC_PILE_P={tx:0,ty:0,noSh:1,bx:[-38,-44,38,20],d:null},COC_UP_P={tx:0,ty:0,noSh:1,bx:[-10,-28,10,2],d:null};
const cocShadow=(x,y,rx2,ry2,a)=>{const u=Math.max(1,Math.round(TS/16));ctx.fillStyle=`rgba(0,0,10,${a})`;ctx.beginPath();ctx.ellipse(Math.round(X(x)),Math.round(Y(y)),u*rx2,u*ry2,0,0,6.283);ctx.fill()};
// a heap: one contact shadow, then back to front (lower and nearer first, the ones on top last), and a few strands of silk tying it down. A body whose silk
// has burned away is charred.
function drawCocoonPile(pl){cocShadow(pl.x,pl.y+.7,27,6,.4);const L=pl.items.slice().sort((a,b)=>(a[1]+a[2]*1.5)-(b[1]+b[2]*1.5)),k0=Math.floor(pl.x)+pl.y*W;
  COC_PILE_P.d=R=>{for(const[dx,dy,z,k,f,l]of L){const burnt=webT[Math.floor(pl.x+dx/16)+pl.y*W]<=.05;if(k==='lie')cocLieArt(R,dx,dy-z,f,l,burnt);else cocUpArt(R,dx,dy-z,f,l,0,burnt)}
    if(webT[k0]>.05)for(const[a,b,c2]of[[-20,-10,9],[-2,-13,14],[14,-8,8]])for(let q=0;q<c2;q++)R(a+Math.floor(q*.6),b+q,1,1,'rgba(200,196,186,.35)')};
  supDrawPiece(COC_PILE_P,pl.x,pl.y)}
function drawCocoonUp(x,y,f,lean,face,jit){cocShadow(x,y+.06,6,2,.35);const burnt=!face&&webT[Math.floor(x)+Math.floor(y-.05)*W]<=.05;COC_UP_P.d=R=>cocUpArt(R,jit||0,0,f,lean,face,burnt);supDrawPiece(COC_UP_P,x,y)}
