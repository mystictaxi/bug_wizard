// furniture sprites: a furniture tile's art (fillRects only) is recorded once and replayed as two images, the body and its rim-light mask; the mask takes
// this frame's light as its alpha, so the lighting stays live. A tile whose record differs at two times (candles, flies, embers) is drawn live every frame;
// so is a chair being pushed or a door burning. Any change to the furniture, feast or lit hearths (furnG) rebuilds them.
let FRIM=null;const FSPR=new Map(),FREC={fillStyle:'',ops:null,fillRect(x,y,w,h){this.ops.push(x,y,w,h,TBLI&&this.fillStyle!=='rim'?'@'+this.fillStyle:this.fillStyle)}};/* '@': a thing on a table (kept apart for the NES furniture mask) */
function furnG(){if(furnG.fn===draw.fn&&furnG.f===furn)return furnG.g;let h=0;for(let k=0;k<N;k++)if(furn[k])h=(Math.imul(h,31)+k*7+furn[k])|0;
  if(feast)for(let k=0;k<N;k++)if(feast[k])h=(Math.imul(h,31)+k+feast[k]*131)|0;for(const q of hearths)h=(h*3+(q.lit?1:0))|0;furnG.fn=draw.fn;furnG.f=furn;return furnG.g=h}
function furnRec(i,j,k,dt){const sc=ctx,st=t;FREC.ops=[];FREC.fillStyle='';ctx=FREC;FRIM='rim';t+=dt;try{drawFurnBase0(0,0,i,j,k)}finally{ctx=sc;t=st;FRIM=null}return FREC.ops}
function drawFurnBase(x,y,i,j,k){if((chairMv.size&&chairMv.has(k))||(fburn&&fburn[k]>0))return drawFurnBase0(x,y,i,j,k);
  const key=TS+'|'+dpr+'|'+furnG()+'|'+solid[k];let e=FSPR.get(k);
  if(!e||e.key!==key){e={key};FSPR.set(k,e);const A=furnRec(i,j,k,0),A2=furnRec(i,j,k,1.37);
    if(A.length!==A2.length||A.some((v,q)=>v!==A2[q]))e.anim=1;
    else{const S=1/dpr;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let q=0;q<A.length;q+=5){const a=A[q],b=A[q+1],w=A[q+2],h=A[q+3];if(!w||!h)continue;
        x0=Math.min(x0,a,a+w);x1=Math.max(x1,a,a+w);y0=Math.min(y0,b,b+h);y1=Math.max(y1,b,b+h)}
      if(x1<x0)e.empty=1;else{x0=Math.floor(x0/S)*S;y0=Math.floor(y0/S)*S;const cw=Math.ceil((x1-x0)*dpr),ch=Math.ceil((y1-y0)*dpr),
        mk=()=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,-x0*dpr,-y0*dpr);return [c,g]},[cb,gb]=mk(),[cr,gr]=mk();let rim=0,gm=null,cm=null;
        for(let q=0;q<A.length;q+=5){const st=A[q+4];if(st==='rim'){rim=1;gr.globalCompositeOperation='source-over';gr.fillStyle='rgb(150,190,255)';gr.fillRect(A[q],A[q+1],A[q+2],A[q+3])}
          else{const it=st[0]==='@',s2=it?st.slice(1):st;if(it&&NESA){if(!gm)[cm,gm]=mk();gm.fillStyle='#f00';gm.fillRect(A[q],A[q+1],A[q+2],A[q+3])}else if(gm){gm.clearRect(A[q],A[q+1],A[q+2],A[q+3])}gb.fillStyle=s2;gb.fillRect(A[q],A[q+1],A[q+2],A[q+3]);if(rim){gr.globalCompositeOperation='destination-out';gr.fillStyle=s2;gr.fillRect(A[q],A[q+1],A[q+2],A[q+3])}}}
        Object.assign(e,{b:cb,r:rim?cr:null,m:cm,x0,y0,w:cw/dpr,h:ch/dpr})}}}
  if(e.anim)return drawFurnBase0(x,y,i,j,k);if(e.empty)return;
  const xs=Math.round(Math.round(x)*dpr)/dpr,ys=Math.round(Math.round(y)*dpr)/dpr,sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(e.b,xs+e.x0,ys+e.y0,e.w,e.h);if(e.m&&FMK&&ctx===FMK.g)ctx.drawImage(e.m,xs+e.x0,ys+e.y0,e.w,e.h);
  if(e.r){const B=shadeAt(i+.5,j+.5),ga=ctx.globalAlpha;ctx.globalAlpha=ga*+(.07+.8*Math.max(0,B-.25)).toFixed(2);ctx.drawImage(e.r,xs+e.x0,ys+e.y0,e.w,e.h);ctx.globalAlpha=ga}ctx.imageSmoothingEnabled=sm}
function drawFurn(x,y,i,j,k){drawFurnBase(x,y,i,j,k);if(NESA&&FMK&&furn[k]&&furn[k]!==FT.RUBBLE&&!(fburn&&fburn[k]>0)){const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{drawFurnBase(x,y,i,j,k)}finally{ctx.restore();ctx=sv}FMK.any=1}if(!fcaught||!fcaught[k]||!furn[k])return;const u=Math.max(1,Math.round(TS/16)),tb=furn[k]===FT.TABLE,oy=(daisLift&&daisLift[k]?-daisLift[k]*TS:0)-(tb?4*u:0),h=(k*2654435761)>>>0,
  P=(a,b,w,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x+a*u),Math.round(y+oy+b*u),Math.round(w*u),Math.round(hh*u))};
  for(let q=0;q<4;q++){const a=1+((h>>>(q*5))%11),b=2+((h>>>(q*5+3))%7),w=3+((h>>>(q*3+1))&3);P(a,b,w,2,'rgba(8,5,8,.55)');P(a+1,b-1,w-2,1,'rgba(8,5,8,.4)')}
  for(let q=0;q<5;q++){const a=2+((h>>>(q*4+2))%12),b=3+((h>>>(q*4+7))%6),pl=Math.sin(t*(2.5+q*.7)+q*1.9+(h%13));if(pl>-.2)P(a,b,1,1,pl>.55?'#ff9a40':pl>.15?'#d0602a':'#7a2e1c')}}
function drawFurnBase0(x,y,i,j,k){if(daisLift&&daisLift[k])y-=daisLift[k]*TS;if(chairMv.size&&chairMv.has(k)){const m=chairMv.get(k),q=m.t/.14;x-=m.dx*TS*q;y-=m.dy*TS*q}const u=Math.max(1,Math.round(TS/16)),f=furn[k],R2=(a,b,w,h,c)=>{ctx.fillStyle=MU(c);ctx.fillRect(Math.round(x+a*u),Math.round(y+b*u),Math.round(w*u),Math.round(h*u))},
  B0=f===FT.RUBBLE?drawRubble(x,y,i,j,k,u):0,B=shadeAt(i+.5,j+.5),rim=FRIM||`rgba(150,190,255,${(.07+.8*Math.max(0,B-.25)).toFixed(2)})`,same=d=>furn[k+d]===f,w=same(-1),e=same(1),xa=w?0:1,xb=e?16:15,hs=(k*2654435761)>>>0,
    // projection (TOP_DEPTH): a footprint shows at its real depth, lifted by its height above the floor; a round one is a circle
    disc=(cx,cy,r,c)=>{for(let q=-r;q<r;q++){const hw=Math.round(Math.sqrt(Math.max(0,r*r-(q+.5)**2)));if(hw>0)R2(cx-hw,cy+q,hw*2,1,c)}},
    arcF=(cx,cy,r,c)=>{for(let q=-r;q<r;q++){const dy=Math.round(Math.sqrt(Math.max(0,r*r-(q+.5)**2)));R2(cx+q,cy+dy-1,1,1,c)}};
  // tables stand 10 art px (75 cm) high, against the player's 23 (design bible: Scale): drawn 4 px up from their old 6 px, legs carried down to the floor
  if(f===FT.TABLE||f===FT.STABLE){const TL=4,st=f===FT.STABLE,c=st?STD:WD;if(!same(W)){if(!w)R2(1,16-TL,st?3:2,TL,c);if(!e)R2(st?12:13,16-TL,st?3:2,TL,c)}y-=TL*u}
  // stone banquet tables (the great hall): grey slabs with jointed tops and squat stone feet; they don't burn
  if(f===FT.STABLE){const n=same(-W),s2=same(W),ya=n?0:2;R2(xa,ya,xb-xa,(s2?16:10)-ya,STT);ctx.fillStyle='rgba(0,0,0,.28)';if(((j%3)+3)%3===0)ctx.fillRect(x+xa*u,y+ya*u,(xb-xa)*u,u);ctx.fillStyle='rgba(255,255,255,.04)';ctx.fillRect(x+(xa+2)*u,y+(ya+2)*u,3*u,u);
    if(!s2){R2(xa,10,xb-xa,3,STM);R2(xa,13,xb-xa,1,STD);if(!w)R2(1,13,3,3,STD);if(!e)R2(12,13,3,3,STD)}else if(j%4===0){if(!w)R2(1,12,3,4,STD);if(!e)R2(12,12,3,4,STD)}if(!n)R2(xa,ya,xb-xa,1,rim)}
  else if(f===FT.TABLE&&feast&&feast[k]){const R2=(a,b,w,h,c)=>{const q=TS/16,x0=Math.round(x+a*q),y0=Math.round(y+b*q);ctx.fillStyle=TBLI&&FMK&&ctx===FMK.g?'#f00':MU(c);ctx.fillRect(x0,y0,Math.round(x+(a+w)*q)-x0,Math.round(y+(b+h)*q)-y0)};const n=same(-W),s2=same(W),ya=n?0:3,yb=s2?16:10,TOP='#4a3626',TOPL='#5a4430',SEAM='#2e2018',RUN='#4a1e28',RUNE='#8a6a34';
    // one long planked top across both tiles: dark rim on the outside edges, planks running the length, a cloth runner down the middle
    R2(0,ya,16,yb-ya,TOP);if(!w)R2(0,ya,1,yb-ya,SEAM);if(!e)R2(15,ya,1,yb-ya,SEAM);
    for(const px of(w?[4,9]:[5,10]))R2(px,ya,1,yb-ya,SEAM);if(((hs>>3)%5)===0)R2(w?1:2,ya+((hs>>6)%Math.max(1,yb-ya-1)),w?3:3,1,SEAM);
    R2(w?0:13,ya,3,yb-ya,RUN);R2(w?2:13,ya,1,yb-ya,RUNE);
    if(!n){R2(0,ya,16,1,TOPL);if(!w)R2(0,ya,1,1,SEAM);if(!e)R2(15,ya,1,1,SEAM);R2(0,ya-1,16,1,rim)}
    if(!s2){R2(0,10,16,3,'#2a1c14');R2(0,10,16,1,SEAM);R2(w?0:13,10,3,2,'#3a141c');if(!w)R2(1,13,2,3,WD);if(!e)R2(13,13,2,3,WD)}
    TBLI=1;try{if(w&&feast[k]>1){const kd=feast[k]-2,C2=(a,b,ww,hh,c)=>R2(a*1.5,b*1.5-5,ww*1.5,hh*1.5,c);
      if(kd===0){pxOval(C2,-7,7,14,5,'#5e5e68');pxOval(C2,-6,7.5,12,3,'#44444c');C2(-4,3,7,6,'#5a3a26');C2(-3,4,5,4,'#4a2e1e');C2(-4,3,7,1,'#6a4630');C2(3,5,3,1,'#c8c0a0');C2(5,4,1,3,'#d8d0b0');C2(-3,4,1,1,'#7a8a4a');C2(0,6,2,1,'#6a7a3a');C2(-1,8,1,1,'#8a9a5a');C2(-5,10,3,1,'#2e2618')}
      else if(kd===1){pxOval(C2,-6,6,12,6,'#4e3e30');pxOval(C2,-5,6,10,2,'#6e5e48');C2(-4,4,3,3,'#4a3a4a');C2(-1,3,3,3,'#5a4a34');C2(2,4,3,3,'#3e4a2e');C2(-2,6,3,2,'#3a2e3a');C2(-3,4,1,1,'#9aa880');C2(3,4,1,1,'#a8b090');C2(0,3,1,1,'#8a9870');C2(-1,6,1,1,'#9aa880')}
      else{pxOval(C2,-7,7,14,5,'#5e5e68');pxOval(C2,-6,7.5,12,3,'#44444c');C2(-4,5,8,4,'#6a4a2a');C2(-4,5,8,1,'#8a6a3a');C2(-1,6,3,2,'#24160c');C2(-3,6,2,1,'#7a8a4a');C2(2,7,1,1,'#7a8a4a');C2(-4,8,1,1,'#8a9a5a')}
      for(let f=0;f<3;f++){const an=t*(4+f*1.7)+(hs%9)+f*2.1;C2(Math.round(Math.cos(an)*4.5)-.5,Math.round(1.5+Math.sin(an*1.3)*2),1,1,'#08080c')}}
    else if(!(e&&feast[k+1]>1)){const it=hs%7,ox=w?5:3;if(it<3){pxOval(R2,ox,ya+3,7,4,'#8a8a96');pxOval(R2,ox+1,ya+3,5,2,'#c8c8d4');if(it===1)pxOval(R2,ox+2,ya+4,3,2,'#6a3a24')}else if(it===3){R2(ox+2,ya+1,2,5,'#8a6a2a');R2(ox+1,ya,4,1,'#d8b060')}else if(it===4){R2(ox+2,ya-3,2,7,'#5a5048');R2(ox+2,ya-5,2,2,'#e8e0c0');R2(ox+2,ya-7,2,2,'#ffb040')}else if(it===5){pxOval(R2,ox,ya+3,7,4,'#7a5030');pxOval(R2,ox+1,ya+3,5,2,'#a87848')}else{R2(ox+1,ya+2,3,3,'#6a6070');pxOval(R2,ox+4,ya+4,5,3,'#c8c8d4')}}}finally{TBLI=0}}
  else if(f===FT.TABLE&&solid[k]!==11){const R3=(a,b,w,h,c)=>{const q=TS/16,x0=Math.round(x+a*q),y0=Math.round(y+b*q);ctx.fillStyle=TBLI&&FMK&&ctx===FMK.g?'#f00':MU(c);ctx.fillRect(x0,y0,Math.round(x+(a+w)*q)-x0,Math.round(y+(b+h)*q)-y0)};const n=same(-W),s2=same(W),ya=n?0:3,yb=s2?16:10,TOP='#4a3626',TOPL='#5a4430',SEAM='#2e2018';
    // the great hall's look: one planked top across the whole table, planks running its length, a dark rim at the ends, an apron and legs at the front
    R3(0,ya,16,yb-ya,TOP);if(!w)R3(0,ya,1,yb-ya,SEAM);if(!e)R3(15,ya,1,yb-ya,SEAM);
    for(const py of(n?[2,7]:[8,13]))if(py>ya&&py<yb)R3(w?0:1,py,(e?16:15)-(w?0:1),1,SEAM);
    if(((hs>>3)%3)===0){const band=n?((hs>>5)&1?[0,2]:[3,4]):((hs>>5)&1?[4,4]:[9,4]);if(band[0]>=ya&&band[0]+band[1]<=yb)R3(3+((hs>>7)%10),band[0],1,band[1],SEAM)}
    if(!n){R3(0,ya,16,1,TOPL);if(!w)R3(0,ya,1,1,SEAM);if(!e)R3(15,ya,1,1,SEAM);R3(0,ya-1,16,1,rim)}
    if(!s2){R3(0,10,16,3,'#2a1c14');R3(0,10,16,1,SEAM);if(!w)R3(1,13,2,3,WD);if(!e)R3(13,13,2,3,WD)}
    // what's left on it suits the room
    let qx=0;while(qx<14&&furn[k-qx-1]===FT.TABLE)qx++;let L=qx+1;while(L<16&&furn[k-qx+L]===FT.TABLE)L++;
    const one=!n&&!s2,row=n?1:0,base=k-qx-(n?W:0),th=tblTheme(k),cq=Math.max(1,L>>1),mx=v=>{v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return(v^(v>>>16))>>>0},h=mx(base*131+qx*17+row*7+1);
    const SC=(o,p,S)=>(a,b,ww,hh,c)=>R3(o+(a-o)*S,p+(b-p)*S,ww*S,hh*S,c);
    if(row===0&&L>=2&&qx===cq){const p=one?9:13;TBLI=1;try{TBLCP[th](SC(0,p,1.5),p,h)}finally{TBLI=0}}
    else if(!(row===0&&L>=2&&qx===cq-1)&&h%20>=3){const list=TBLIT[th],it=list[(h>>>4)%list.length],ox=6+((h>>>9)%5),oy=one?7+((h>>>13)%2):row?5+((h>>>13)%3):9+((h>>>13)%3);TBLI=1;try{it(SC(ox,oy,1.4),ox,oy,h)}finally{TBLI=0}}}
  else if(f===FT.TABLE){const n=same(-W),s2=same(W),ya=n?0:2;R2(xa,ya,xb-xa,(s2?16:10)-ya,WT);ctx.fillStyle='rgba(0,0,0,.2)';for(let q=ya+3;q<(s2?16:10);q+=4)ctx.fillRect(x+xa*u,y+q*u,(xb-xa)*u,u);
    if(!s2){R2(xa,10,xb-xa,2,WM);if(!w)R2(1,12,2,4,WD);if(!e)R2(13,12,2,4,WD)}if(!n)R2(xa,ya,xb-xa,1,rim);
    const it=hs%11;if(it<2){R2(5,ya+3,5,3,'#3e4256');R2(6,ya+3,3,1,'#7e84a0')}else if(it===2){R2(9,ya+1,2,5,'#4a5068');R2(9,ya,2,1,'#9aa0ba')}else if(it===3){R2(4,ya+4,6,1,'#2a2e40')}}
  else if(f===FT.TIPPED){const n=same(-W),s2=same(W),ea=fdir[k]===1,bx=ea?9:1,H2=13;R2(bx,-H2+(n?0:1),6,16-(n?0:1),STT);R2(bx,-H2+(n?0:1),6,1,rim);ctx.fillStyle='rgba(0,0,0,.22)';for(let q=-H2+4;q<3;q+=5)ctx.fillRect(x+bx*u,y+q*u,6*u,u);
    if(!s2){R2(bx,16-H2,6,H2,STM);R2(bx,16-H2,6,1,'rgba(0,0,0,.35)');R2(bx,15,6,1,STD)}if(!n||!s2){const lx=ea?bx+6:bx-5,ly=n?-H2+10:-H2+3;R2(lx,ly,5,2,STD);R2(lx,ly+5,5,2,STD)}}
  else if(f===FT.CHAIR&&fdir[k]&4){const d=fdir[k]&3,R0=R2;(R2=>{R2(2,12,12,3,'rgba(0,0,0,.28)');// the upright chair's size
    // knocked over onto its side: 1 fell east, 3 west (0/2 kept as a fallback)
    if(d===1||d===3){const M=(a,b,w,h,c)=>R2(d===3?a:16-a-w,b,w,h,c);M(1,9,8,4,WT);M(1,9,8,1,rim);M(3,9,1,4,WM);M(6,9,1,4,WM);M(1,13,8,1,WD);M(8,4,3,9,WT);M(8,4,3,1,rim);M(10,5,1,8,WM);M(8,12,3,1,WD);M(11,5,4,1,WM);M(11,7,4,1,WD);M(14,5,1,3,WD);M(11,11,4,1,WD);M(11,13,4,1,WD)}
    else if(d===0){R2(4,1,1,5,WD);R2(11,1,1,5,WD);R2(4,5,8,5,WM);R2(4,5,8,1,rim);R2(5,7,6,1,WD);R2(4,10,8,4,WT);R2(6,10,1,4,WM);R2(9,10,1,4,WM);R2(4,14,8,1,WD)}
    else{R2(4,3,8,3,WT);R2(4,3,8,1,rim);R2(6,3,1,3,WM);R2(9,3,1,3,WM);R2(4,6,8,6,WT);R2(4,6,8,1,rim);R2(4,11,8,1,WM);R2(4,12,1,3,WD);R2(11,12,1,3,WD);R2(5,9,1,4,WD);R2(10,9,1,4,WD)}})((a,b,w,h,c)=>R0(8+(a-8)*1.3,14+(b-14)*1.3,w*1.3,h*1.3,c))}
  else if(f===FT.CHAIR){const d=fdir[k],GR='rgba(0,0,0,.28)';// a high-backed hall chair, drawn bigger than life so it reads beside the player (design bible: Scale): seat footprint x3..13, rows 5..13, 7 high (its top rows -2..6); the back rises 10 above the seat on the side it faces away from
    R2(2,12,12,2,'rgba(0,0,0,.32)');// contact shadow under the legs
    if(d===2){R2(3,-12,10,11,WM);R2(3,-12,10,1,WT);R2(3,-12,10,1,rim);R2(3,-11,10,1,WD);R2(3,-12,2,11,WT);R2(11,-12,2,11,WT);R2(6,-10,1,8,WD);R2(9,-10,1,8,WD);R2(3,-4,10,2,GR)}// back to the north: behind the seat, two stiles and a top rail
    R2(3,-2,10,8,WT);R2(3,-2,10,1,rim);R2(3,1,10,1,GR);R2(3,4,10,1,GR);if(hs&8)R2(5+(hs>>5)%6,0,2,1,WM);// seat planks, a nick
    R2(3,6,10,2,WM);R2(3,7,10,1,WD);R2(3,8,2,6,WD);R2(11,8,2,6,WD);R2(4,8,1,5,WM);R2(12,8,1,5,'#1c1622');R2(5,11,6,1,WD);// apron, legs, stretcher
    if(d===1||d===3){const bx=d===1?3:11;R2(bx,-12,2,8,WT);R2(bx,-12,2,1,rim);R2(bx,-4,2,10,WM);R2(bx,-4,2,1,WD);R2(bx+(d===1?1:0),-3,1,9,WD)}// a side back: its top edge runs the seat's depth, its south end shows as a stile
    if(d===0){R2(3,-4,10,2,WT);R2(3,-4,10,1,rim);R2(3,-2,10,10,WM);R2(3,-2,2,16,WM);R2(11,-2,2,16,WM);R2(3,-2,2,1,WT);R2(11,-2,2,1,WT);R2(6,0,1,7,WD);R2(9,0,1,7,WD);R2(3,6,10,2,WD);R2(5,-2,6,1,WD);R2(3,12,2,2,WD);R2(11,12,2,2,WD)}}
  else if(f===FT.BARREL){// standing on a round footprint (r 5, centre row 9), 11 high: its head is a full circle; hoops follow the front of the round
    const cy=9,H=11;disc(8,cy,5,WM);R2(3,cy-H,10,H,WM);R2(11,cy-H,2,H,'rgba(0,0,0,.3)');R2(4,cy-H,1,H,'rgba(150,190,255,.08)');
    for(const z of[2,6,9])arcF(8,cy-z,5,WD);disc(8,cy-H,5,WT);disc(8,cy-H,4,WM);disc(8,cy-H,3,WT);arcF(8,cy-H,5,WD);R2(5,cy-H-5,6,1,rim)}
  else if(f===FT.CRATE){// footprint 12x11 at rows 3..14, 9 high: its lid shows its full depth, its front its height
    R2(2,-6,12,11,WT);R2(2,-6,12,1,rim);for(const py of[-2,2])R2(2,py,12,1,WD);R2(2,-6,1,11,WD);R2(13,-6,1,11,WD);
    R2(2,5,12,9,WM);R2(2,5,12,1,WD);R2(2,13,12,1,WD);R2(2,5,1,9,WD);R2(13,5,1,9,WD);for(let q=0;q<6;q++)R2(3+q*1.8,12-q*1.2,2,1,WD)}
  else if(f===FT.BIER){if(furn[k-1]===FT.BIER||furn[k-W]===FT.BIER)return;// a bier (3x3 tiles): trestles under a board 75 cm up, a shrouded body on it under a dark pall that hangs over the sides; a guttered candle at its head and foot
    const PL='#2a1626',PLD='#1a0c18',PLT='#5a4630',SH='#383846',SHL='#464656',SHD='#22222e';R2(1,44,46,4,'rgba(0,0,0,.34)');
    for(const lx of[3,41]){R2(lx,32,3,14,WD);R2(lx,32,1,14,WM)}R2(3,36,41,2,WD);// trestles
    R2(1,4,46,34,PL);R2(1,4,46,1,rim);R2(1,30,46,8,PLD);for(let q=4;q<46;q+=7)R2(q,31,1,7,'#120810');R2(1,30,46,1,PLT);R2(1,37,46,1,PLT);// the pall, its fringe hanging down the south side
    R2(9,6,30,18,SH);R2(9,6,30,2,SHL);R2(8,9,1,12,SHD);R2(39,9,1,12,SHD);R2(11,7,8,7,SHL);R2(12,8,6,5,SH);R2(20,14,16,1,SHD);R2(22,10,1,12,SHD);R2(31,11,1,10,SHD);R2(36,17,3,4,SHD);// the shrouded body, head to the west
    for(const cx2 of[4,43]){R2(cx2,-2,1,6,'#8a8aa0');const fl=Math.sin(t*11+k+cx2)>.2?1:0;R2(cx2,-3-fl,1,1+fl,'#ffb060')}if(hs&4)R2(26,26,3,1,'#120810')}
  else if(f===FT.HEAP){if(furn[k-1]===FT.HEAP||furn[k-W]===FT.HEAP)return;/* the heap's shape never changes: the first draw records every rect (in sheet units) and later frames replay them, with only the rim colour (it follows the light) taken fresh */const HC=drawFurnBase.hc||(drawFurnBase.hc=new Map()),hk=HC.get(k);if(hk&&hk.u===u&&hk.hs===hs&&hk.i===i&&hk.j===j){const o=hk.o,cs=hk.c;let last=null;for(let q=0;q<o.length;q+=5){const c=cs[o[q+4]],st=c===null?rim:c;if(st!==last){ctx.fillStyle=st;last=st}ctx.fillRect(Math.round(x+o[q]*u),Math.round(y+o[q+1]*u),Math.round(o[q+2]*u),Math.round(o[q+3]*u))}}else{const REC={u,hs,i,j,o:[],c:[],ci:new Map()};HC.set(k,REC);/* old things left under a dust sheet (3x3 tiles), drawn as a height field in the oblique projection (design bible: Projection): each ground point (x,row) at height h draws at (x,row-h), back rows first, so tops show at their real depth and round things are round. Four shapes, each mirrored by hash: 0 stacked stores with a barrel standing behind and a crate corner out front, 1 a long table under the sheet with things on it, 2 a tall cupboard with a low pile and a slumped sack, 3 a row of mounds with a barrel standing clear. The sheet spills onto the floor all round; moth holes, dust on the tops */
    /* the sheet takes the castle's blue (not dulled by MU): it has sat in the cold so long it's the colour of the stone */
    const SH='#1f2242',SHL='#282c52',SHT='#31365c',SHD='#151730',HOLE='#07080f',DU='#3a3d58',SHE='#0e1022',GR={'#1f2242':'#1b1a30','#282c52':'#222238','#31365c':'#2a2a40','#151730':'#121222'},ST={'#1f2242':'#191b34','#282c52':'#1f2240','#31365c':'#262a48','#151730':'#101126'},CL='#3a3142',CF='#1d1723',CS='#0f0c14',RAW=new Set([SH,SHL,SHT,SHD,HOLE,DU,SHE,CL,CF,CS,...Object.values(GR),...Object.values(ST),'#141325']),V=(((i+2*j)%4)+4)%4/* neighbours in a room never share a shape */,fl=(hs>>>3)&1,j1=(hs>>>5)%5,j2=(hs>>>9)%5,
      M=(a,b,w,h,c)=>{const ax=fl?48-a-w:a,cc=c===rim?null:RAW.has(c)?c:MU(c);let ix=REC.ci.get(cc);if(ix===undefined){ix=REC.c.length;REC.c.push(cc);REC.ci.set(cc,ix)}REC.o.push(ax,b,w,h,ix);ctx.fillStyle=cc===null?rim:cc;ctx.fillRect(Math.round(x+ax*u),Math.round(y+b*u),Math.round(w*u),Math.round(h*u))},
      /* what's under it: boxes [cx,row,half-width,half-depth,height,material]; s = under the sheet, b = barrel (bare), c = crate (bare), k = sack (bare). The sheet lies flat on each top, keeps its edges, and falls from them in pleats that flare out to the floor */
      SHP=[[[13,23,9,8,15,'s'],[11,21,5,4,22,'s'],[32,28,7,6,10,'s'],[38,13,5,5,11,'b'],[6,40,4,4,9,'c']],
           [[24,24,19,9,13,'s',1],[16+j1,22,3,3,17,'s'],[31-j2,25,2,2,16,'s']],
           [[12,20,8,5,27,'s'],[31,28,7,7,9,'s'],[39,40,5,4,6,'k']],
           [[10,27,5,6,11,'s'],[21,22,6,6,16,'s'],[32,28,5,6,9,'s'],[42,39,5,5,11,'b']]][V].slice(),
      /* stores (shapes 0 and 3) often have the sheet half dragged off: past the cut the crates under it are bare, and the cloth lies bunched on the floor beside them */
      pull=(V===0||V===3)&&(hs>>>13)%3!==0,cut=V===0?22+j1:17+j1,nz=(p,q)=>((p*73856093^q*19349663^hs)>>>0)%1000/1000,
      TR=[0,1,2,3,4,5,6].map(q=>[4+((hs>>>(q*3+2))%40),10+((hs>>>(q*4+1))%26),1.8+((hs>>>(q+7))%4)*.7]),SL=[0,1].map(q=>[6+((hs>>>(q*5+3))%34),12+((hs>>>(q*3+9))%18),((hs>>>(q+15))&1)?.5:-.5]),
      tear=(px,r)=>{for(const[tx,tz,tw]of TR){const e=Math.hypot((px-tx)/tw,(r-tz)/(tw*.7));if(e<1-nz(px,r)*.45)return true}for(const[sx,sz,sk]of SL){const q=r-sz;if(q>=0&&q<7&&Math.abs(px-(sx+q*sk))<.8+nz(px,r)*.4)return true}return false};
    if(pull)SHP.push([cut+8,41,6,2,4,'s',0,1]);
    const at=(px,r)=>{let h=0,m=null,e0=9,box=null;for(const q of SHP){const dx=px-q[0],dz=r-q[1];
          if(q[5]==='s'){/* a soft one (the table): its outline wanders, the cloth rolls over the edges, the top sags between what's under it and one end sits lower */const sf=q[6],rx=q[2]+(sf?1.3*Math.sin(dz*.16+j1):0),rz=q[3]+(sf?1*Math.sin(dx*.11+j2):0),ox=Math.abs(dx)-rx,oz=Math.abs(dz)-rz,di=-Math.max(ox,oz),d=Math.hypot(Math.max(0,ox),Math.max(0,oz)),th=Math.atan2(dz,dx),S=2.5+q[4]*.32+1.3*Math.sin(th*9+j1)+.8*Math.sin(th*4+j2)+(ox>0&&oz>0?1.5:0),
              v0=d<=0?q[4]-(sf?(di<4?(4-di)*(4-di)*.2:0)+.8+.9*Math.sin(dx*.14+j1)+dx*.05*(fl?-1:1):0):q[4]*Math.pow(Math.max(0,1-d/S),1.6)+/* draping folds: ridges hanging from the top edge, fanning out and deepening toward the floor */(d>0&&d<S?(2.4+q[4]*.08)*Math.min(1,d/1.5)*Math.pow(1-d/S,.5)*Math.sin((ox>oz?dz:dx)*1.05/(1+d*.12)+(ox>oz?j2*1.3:j1*1.3)):0),fd=pull&&!q[7]?Math.min(1,Math.max(0,1-(px-cut)/2.5)):1,v=v0*fd;if(fd>0)e0=Math.min(e0,d-S+(1-fd)*9);if(v>=h&&v>0){h=v;m='s';box=q}if(fd<1&&ox<=0&&oz<=0&&q[4]>h){h=q[4];m='c';box=q}}
          else{const e=q[5]==='c'?Math.max(Math.abs(dx)/q[2],Math.abs(dz)/q[3]):Math.hypot(dx/q[2],dz/q[3]);if(e<1){const v=q[5]==='k'?q[4]*Math.pow(1-e*e,.7):q[4];if(v>h){h=v;m=q[5];box=q}}}}
        if(h<.6&&e0<2.4+.9*Math.sin(px*.15+j2)+.6*Math.sin(r*.2+j1)-(nz(px>>1,r>>1)>.72?2.2:0)-(nz(px,99)>.8?1.6:0)){h=.6;m='p'}return[h,m,e0,box]};
    /* contact shadow on the floor round the spill */
    for(let r=2;r<48;r++)for(let px=-4;px<52;px++){const e=at(px,r)[2];if(e<3.6&&e>=1)M(px,r,1,1,'rgba(0,0,0,.28)')}
    for(let r=2;r<48;r++)for(let px=-4;px<52;px++){const[h,m,,bq]=at(px,r);if(!m)continue;
      const hx=at(px+1,r)[0]-at(px-1,r)[0],hz=at(px,r+1)[0]-at(px,r-1)[0],n=1/Math.sqrt(1+hx*hx/4+hz*hz/4),fr=Math.max(0,-hz/2)*n*0+Math.max(0,-hz)/Math.sqrt(4+hz*hz),lv=n*.9+fr*.55-hx*(m==='s'?.38:.22)*n,yy=Math.round(r-h),len=Math.max(1,Math.round(h)+1),hh=(px*73856093^r*19349663^hs)>>>0;
      if(m==='s'||m==='p'){let c=m==='p'?(at(px,r+1)[1]==='p'||at(px,r+1)[1]==='s'?SHL:SHD):lv>.86&&h>6?SHT:lv>.66?SHL:lv>.42?SH:SHD;
        const sv=Math.sin(px*.23+j1*1.7)+Math.sin(r*.31+px*.11+j2)+Math.sin((px+r)*.17+hs%7),gr=h<4.5||m==='p'||nz(px,r)<Math.max(0,.5-h*.06);
        if(sv>1.35)c=ST[c]||c;else if(gr)c=GR[c]||c;M(px,yy,1,len,c);if(sv>1.35&&sv<1.55)M(px,yy,1,1,'#141325');
        if(m==='s'&&lv>.9&&h>8&&hh%19===0)M(px,yy,1,1,DU);
        if(m==='s'&&h>2.5&&tear(px,r)){M(px,yy,1,Math.min(len,3),HOLE);if(!tear(px,r-1))M(px,yy,1,1,SHL);if(!tear(px,r+2)&&hh%3===0)M(px,yy+2,1,2,SH)}
        if(m==='s'&&h>.8&&(nz(px,99)>.8||nz(px>>1,97)>.9)&&h<1.5+nz(px,98)*5.5)M(px,yy,1,len,HOLE)}
      else if(m==='b'){const top=lv>.85;M(px,yy,1,len,top?WT:WM);if(top&&at(px,r-1)[1]!=='b')M(px,yy,1,1,rim);if(!top){for(const z of[3,8])if(h>z)M(px,r-z,1,1,WD)}else if(hh%11===0)M(px,yy,1,1,WM)}
      else if(m==='c'){/* an old crate: planked lid, boarded front, dark corners, nicks */const top=lv>.85,lx=bq?px-(bq[0]-bq[2]):0,ex=bq&&(lx<=0||lx>=bq[2]*2-1);M(px,yy,1,len,top?CL:CF);if(top){if(lx%4===0)M(px,yy,1,1,CF);if(at(px,r-1)[1]!=='c')M(px,yy,1,1,rim);if(hh%17===0)M(px,yy,1,1,CS)}else{const H=Math.round(h);for(const z of[Math.round(H/3),Math.round(2*H/3)])M(px,r-z,1,1,CS);if(ex)M(px,yy,1,len,CS);if(hh%13===0)M(px,yy+2+hh%4,1,1,CS);M(px,r,1,1,CS)}}
      else{M(px,yy,1,len,lv>.8?'#5a5042':lv>.5?'#4a4036':'#2e2820')}}
    /* edges catch the light: the rim on the top edge of each thing */
    for(let px=0;px<48;px+=1){let best=99;for(let r=2;r<48;r++){const[h,m]=at(px,r);if(m&&m!=='p')best=Math.min(best,Math.round(r-h))}if(best<99)M(px,best,1,1,rim)}}}
  else if(f===FT.OVEN){if(furn[k-1]===FT.OVEN)return;// a domed bread oven built against the wall (2 tiles, 1.5 m, 20 px): stone and brick, soot over its arched mouth, embers inside
    const BR='#1f2250',BRL='#2a3066',BRD='#10122e',SOOT='#0e0e1c';R2(0,13,32,3,'rgba(0,0,0,.34)');
    for(let r=-20;r<14;r++){const k2=(r+20)/34,hw=r<-6?Math.round(15*Math.sqrt(Math.max(0,1-((r+6)/14)**2))):15;if(hw>0)R2(16-hw,r,hw*2,1,r<-6?BRL:BR)}
    for(let r=-4;r<13;r+=4)R2(1,r,30,1,BRD);for(let r=-2;r<13;r+=4)for(let c=4+((r/2)&1)*4;c<30;c+=8)R2(c,r,1,2,BRD);R2(14,-21,4,2,BRD);R2(15,-23,2,2,BRD);// courses, a flue
    R2(1,-6,1,19,BRL);R2(30,-6,1,19,BRD);for(let q=0;q<5;q++)R2(9+q*3,-10+(q%2),2,6-(q%2)*2,SOOT);// soot licks above the mouth
    R2(10,3,12,10,'#050308');R2(11,1,10,2,'#050308');R2(13,0,6,1,'#050308');R2(9,13,14,2,BRD);R2(9,12,14,1,'#3a3e78');
    const ash=hearths.some(q=>q.kitchen&&q.lit);for(let q=0;q<4;q++){const on=Math.sin(t*1.7+q*2.3+k)>.3;R2(12+q*2.5,11,1,1,ash&&on?'#d05020':'#3a2a2a')}if(hs&2)R2(6,6,2,1,BRD)}
  else if(f===FT.CAULD){// an iron cauldron on three short legs (1 tile, 60 cm): its rim a full circle, black broth in it, a ladle hooked over the edge
    R2(2,12,12,3,'rgba(0,0,0,.34)');R2(3,4,10,8,'#1a1a22');R2(3,4,1,8,'#2a2a34');R2(12,4,1,8,'#0c0c12');R2(4,12,1,2,'#1a1a22');R2(11,12,1,2,'#1a1a22');R2(7,12,2,2,'#1a1a22');
    disc(8,4,5,'#2e2e3a');disc(8,4,4,'#0a0a10');disc(8,5,3,'#1c2418');R2(6,4,2,1,'#2a3424');R2(11,-1,1,6,'#4a3e30');R2(10,-2,3,1,'#5a4a38');R2(3,0,10,1,rim)}
  else if(f===FT.BLOCK){// a butcher's chopping block: a hacked stump (70 cm), a cleaver bitten into its top, old stains
    R2(2,12,12,3,'rgba(0,0,0,.32)');R2(3,3,10,9,WM);R2(3,3,1,9,WT);R2(12,3,1,9,WD);for(const py of[5,8])R2(4,py,8,1,WD);
    disc(8,3,5,'#4a3828');disc(8,3,3,'#3e2e20');R2(7,2,2,1,'#2e2018');R2(5,1,3,1,'#2e1418');R2(9,4,2,1,'#2e1418');R2(9,-2,4,3,'#5a5e6a');R2(9,-2,4,1,'#7a7e8a');R2(12,-5,1,4,WD);R2(3,-2,10,1,rim)}
  else if(f===FT.SACK){// flour sacks slumped against each other, one split, its flour spilt on the floor
    R2(1,12,14,3,'rgba(0,0,0,.3)');R2(1,3,7,10,'#3e3628');R2(2,1,5,2,'#3e3628');R2(3,0,3,1,'#2a2418');R2(1,3,1,10,'#4a4230');R2(8,5,7,8,'#463e2e');R2(9,3,5,2,'#463e2e');R2(10,2,3,1,'#2a2418');R2(14,5,1,8,'#2e2820');
    R2(4,6,1,4,'#2a2418');R2(10,8,3,1,'#2e2820');R2(11,13,4,1,'#5a5648');R2(13,14,2,1,'#4e4a3e');R2(2,0,6,1,rim)}
  else if(f===FT.STALL){// a choir stall facing south, across the chancel: its high back (95 cm, 12 px) along the north edge with a carved panel, the seat's top in front of it, the seat front; carved ends
    const WL='#3e3446';R2(xa,13,xb-xa,2,'rgba(0,0,0,.32)');R2(xa,-10,xb-xa,2,WT);R2(xa,-10,xb-xa,1,rim);R2(xa,-8,xb-xa,7,WM);for(let sx=xa+3;sx<xb-1;sx+=4)R2(sx,-7,1,5,WD);R2(xa,-2,xb-xa,1,'rgba(0,0,0,.3)');
    R2(xa,-1,xb-xa,8,WT);R2(xa,-1,xb-xa,1,WL);for(const py of[2,5])R2(xa,py,xb-xa,1,'rgba(0,0,0,.18)');R2(xa,7,xb-xa,6,WM);R2(xa,7,xb-xa,1,'rgba(0,0,0,.32)');R2(xa,12,xb-xa,1,WD);
    if(!w){R2(1,-12,2,25,WD);R2(1,-12,2,1,rim);R2(1,-13,2,1,WL)}if(!e){R2(13,-12,2,25,WD);R2(13,-12,2,1,rim);R2(13,-13,2,1,WL)}if(hs&8)R2(4+(hs>>5)%8,1+((hs>>7)%4),2,1,WD);if((hs>>9)%4===0)R2(5+((hs>>11)%6),-6,1,3,'#0c0a10')}
  else if(f===FT.CANDST){// a tall wrought-iron candle stand (1.6 m to its pan): three splayed feet, a slender shaft with knops, a round drip pan seen from above, two tall candles burning and one guttered out; dark old iron
    const IR='#2a2c38',IL='#4a4e64',ID='#14151c',WX='#8a8aa0',WXL='#a8a8bc';R2(3,13,10,2,'rgba(0,0,0,.34)');R2(3,12,3,1,ID);R2(10,12,3,1,ID);R2(4,11,2,1,IR);R2(10,11,2,1,IR);R2(7,11,2,2,IR);R2(6,10,4,1,IR);
    R2(7,-11,2,21,IR);R2(7,-11,1,21,IL);R2(6,-3,4,2,IR);R2(6,-3,4,1,IL);R2(6,5,4,1,IR);R2(6,5,4,1,IL);disc(8,-13,4,IR);R2(4,-15,8,1,IL);R2(5,-12,6,1,ID);R2(4,-13,1,1,rim);
    for(const[cx,hh,lit]of[[5,6,1],[8,8,1],[10,3,0]]){R2(cx,-14-hh,2,hh,WX);R2(cx,-14-hh,1,hh,WXL);R2(cx,-12,1,1,WXL);if(lit){const fl=Math.sin(t*13+k*3+cx)>0?1:0;R2(cx,-15-hh-fl,2,1+fl,'#ffc070');R2(cx,-15-hh-fl,1,1,'#fff0c0')}else R2(cx,-15-hh,1,1,'#0c0a10')}
    if(hs&4)R2(7,-6+((hs>>6)%8),1,1,ID)}
  else if(f===FT.PEW&&(fdir[k]&1)){// faces east, toward the altar in the apse: a bench running north-south. The back (95 cm, 12 px) stands along its west edge, the seat (45 cm, 6 px up, 8 px deep) east of it; you see their tops, and the carved bench end at the south
    const n=same(-W),s2=same(W),WL='#3e3446';
    R2(13,-4,2,16,'rgba(0,0,0,.26)');// the seat's shadow on the floor beside it
    R2(5,-6,8,16,WT);R2(12,-6,1,16,WL);R2(5,-6,1,16,WD);for(const py of[-2,2,6])R2(6,py,6,1,WM);if(!n)R2(5,-7,8,1,rim);// the seat: planks across, its east edge catching the light, in shadow under the back
    R2(3,-12,2,16,WM);R2(3,-12,1,16,WL);if(!n){R2(2,-15,4,3,WM);R2(2,-15,4,1,rim);R2(3,-16,2,1,WL)}// the back, a finial on its north end
    if(hs&8)R2(7+(hs>>5)%4,-5+((hs>>7)%12),2,1,WD);if((hs>>9)%5===0)R2(3,-9+((hs>>11)%8),1,2,'#0c0a10');// worn: a nick in the seat, a split in the back
    if(!s2){R2(2,15,13,2,'rgba(0,0,0,.34)');R2(2,1,4,15,WM);R2(2,1,4,1,WL);R2(2,-2,4,3,WM);R2(2,-2,4,1,rim);R2(5,10,8,6,WM);R2(5,10,8,1,WL);R2(3,5,2,8,WD);R2(7,12,4,3,WD);R2(8,12,2,1,WM);R2(2,15,11,1,WD)}}// the bench end: a finial, a carved arch
  else if(f===FT.PEW){// faces the altar (north): the seat (rows 4..12, 5 high) shows only as a strip above the backrest along its south edge, 12 high to the floor
    R2(xa,-1,xb-xa,2,WT);R2(xa,-1,xb-xa,1,rim);R2(xa,1,xb-xa,12,WM);R2(xa,1,xb-xa,1,rim);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x+xa*u,y+6*u,(xb-xa)*u,u);ctx.fillRect(x+xa*u,y+12*u,(xb-xa)*u,u);if(!w)R2(1,-2,2,15,WD);if(!e)R2(13,-2,2,15,WD)}
  else if(f===FT.BED){const n=same(-W),s2=same(W);if(!n){R2(2,-3,12,5,WD);R2(2,-3,12,1,rim);R2(2,2,1,14,WM);R2(13,2,1,14,WM);R2(4,3,8,3,'#555b7a');R2(4,3,8,1,'#7a80a0');R2(3,7,10,9,'#1d2440');R2(3,7,10,1,'#2c3558')}
    else{R2(2,0,1,10,WM);R2(13,0,1,10,WM);R2(3,0,10,9,'#1d2440');R2(3,6,10,1,'#151a30');if(!s2){R2(2,9,12,4,WM);R2(2,9,12,1,rim);R2(2,13,2,2,WD);R2(12,13,2,2,WD)}}}
  else if(f===FT.SHELF){R2(xa,-10,xb-xa,24,WD);R2(xa,-11,xb-xa,2,WT);R2(xa,-11,xb-xa,1,rim);for(const sy of[-9,-3,3]){R2(xa,sy+5,xb-xa,1,WM);let bx=xa+1,h=hs;while(bx<xb-1){h=(Math.imul(h,1103515245)+12345)>>>0;const bw=1+((h>>>8)&1),bh=3+((h>>>12)%3);if((h>>>20)%6)R2(bx,sy+5-bh,bw,bh,BK[(h>>>16)%BK.length]);bx+=bw}}R2(xa,13,xb-xa,2,WM)}
  else if(f===FT.RACK){R2(xa,-6,xb-xa,1,WM);R2(xa,7,xb-xa,2,WM);if(!w)R2(1,-8,2,22,WM);if(!e)R2(13,-8,2,22,WM);for(const sx of[4,8,11]){if((hs>>>sx)%4===0)continue;R2(sx,-9,1,21,'#3e445a');R2(sx-.5,-11,2,2,'#8a90aa');R2(sx-.5,-11,2,1,rim)}R2(xa,13,xb-xa,2,WD)}
  else if(f===FT.ALTAR&&(fdir[k]&1)){// the chapel altar, laid lengthwise before the apse (2 tiles, 2.4 m): a stone block 1 m (13 px) high, its slab top at full depth under a worn cloth, a cross and candles on it; its carved south end faces you
    const n=same(-W),s2=same(W),ST='#2a3068',SL='#3a4290',SD='#0b0e26',SF='#1b2050',CL='#4a2234',CLD='#2e1420',TR='#7a6438';
    R2(1,-13,14,16,ST);R2(1,-13,1,16,SL);R2(14,-13,1,16,SD);R2(3,-13,10,16,CL);R2(3,-13,1,16,TR);R2(12,-13,1,16,TR);R2(4,-13,8,16,'rgba(0,0,0,.12)');
    if(!n){R2(1,-14,14,1,rim);R2(1,-13,14,1,SL);R2(6,-21,2,9,'#6a5a3a');R2(4,-18,6,2,'#6a5a3a');R2(6,-21,2,1,'#9a8858');R2(4,-18,1,1,'#9a8858')}// the cross stands at its north end
    else{for(const cx of[3,11]){R2(cx,-17,2,1,'#5a4a30');R2(cx,-21,2,4,'#8a8aa0');R2(cx,-21,1,4,'#a8a8bc');const fl=Math.sin(t*13+k+cx)>0?1:0;R2(cx,-22-fl,2,1+fl,'#ffc070')}}// candles at the south end
    if(hs&4)R2(2,-10+((hs>>6)%10),1,1,SD);if((hs>>8)%3===0)R2(6+((hs>>10)%4),-8+((hs>>12)%8),1,2,CLD);// chips, a moth-eaten hole in the cloth
    if(!s2){R2(0,15,16,2,'rgba(0,0,0,.34)');R2(1,3,14,13,SF);R2(1,3,14,1,SL);R2(1,15,14,1,SD);R2(4,6,8,9,SD);R2(5,7,6,8,'#121640');R2(7,6,2,1,SF);R2(3,3,10,4,CL);R2(3,6,10,1,TR);R2(5,7,1,2,CL);R2(9,7,1,3,CL);R2(2,11,1,1,SD);R2(13,9,1,2,SD)}}
  else if(f===FT.ALTAR){// a stone block, footprint rows 4..13, 13 high (1 m): its slab top at full depth, a cloth over it, candles standing on it
    R2(xa,-9,xb-xa,9,'#3e4260');R2(xa,-9,xb-xa,1,rim);R2(xa,0,xb-xa,13,'#262940');R2(xa,0,xb-xa,1,'#1a1c2c');R2(xa,4,xb-xa,1,'#1a1c2c');R2(xa,12,xb-xa,1,'#1a1c2c');
    if(w&&e){R2(4,-8,8,8,'#2c2440');R2(4,0,8,4,'#241c36');R2(7,-10,2,5,'#9a9ab0');const fl=Math.sin(t*13+k)>0?1:0;R2(7,-11-fl,2,1+fl,'#ffc070')}else{R2(w?3:10,-9,2,4,'#8a8aa0');R2(w?3:10,-10,2,1,'#ffb060')}}
  else if(f===FT.DOOR){const ch=fburn[k]>0?1-fburn[k]/3.2:0;R2(xa,-24,xb-xa,40,'#2a2030');for(let q=xa+2;q<xb;q+=4)R2(q,-23,1,38,WD);R2(xa,-24,xb-xa,1,rim);R2(xa,-18,xb-xa,2,'#3a3e52');R2(xa,-2,xb-xa,2,'#3a3e52');R2(xa,10,xb-xa,2,'#3a3e52');if(!e)R2(14,-24,2,40,WD);if(!w)R2(0,-24,2,40,WD);if(e)R2(13,-4,2,2,'#7a80a0');if(ch)R2(0,-24,16,40,`rgba(0,0,0,${(ch*.8).toFixed(2)})`)}
  else if(f===FT.FOUNT){if(furn[k-1]===FT.FOUNT||furn[k-W]===FT.FOUNT)return;const S=(a,b,w2,h2,c)=>{ctx.fillStyle=MU(c);ctx.fillRect(Math.round(x+a*u),Math.round(y+b*u),Math.max(1,Math.round(w2*u)),Math.max(1,Math.round(h2*u)))},
      lerp=(a,b,q)=>a+(b-a)*q,span=(y0,y1,a0,a1,b0,b1,c)=>{for(let yy=y0;yy<y1;yy++){const q=(yy-y0)/Math.max(1,y1-y0-1),A=Math.round(lerp(a0,a1,q)),B=Math.round(lerp(b0,b1,q));if(B>A)S(A,yy,B-A,1,c)}},
      D='#272b45',M='#3f4670',L='#5a6398',H='#7c86bd',K='#0b0c16';
    // pedestal
    S(6,40,52,6,L);S(6,40,52,1,rim);S(6,46,52,14,M);S(6,46,52,1,D);for(let q=10;q<58;q+=8)S(q,48,1,11,D);S(4,60,56,4,D);S(4,60,56,1,M);
    // wings, spread up behind (membrane + finger bones)
    span(-34,4,2,6,6,22,D);span(4,24,6,12,22,18,D);span(-34,4,58,42,62,58,D);span(4,24,42,46,58,52,D);
    span(-34,4,3,14,5,16,M);span(-34,4,8,17,10,19,M);span(-34,4,59,47,61,49,M);span(-34,4,54,45,56,47,M);S(2,-35,4,2,rim);S(58,-35,4,2,rim);
    for(const[a,b]of[[4,22],[9,20],[60,42],[55,44]])span(4,24,a+2,b-2,a+3,b-1,'#1a1d30');
    // crouched legs: knees high, claws gripping the ledge
    span(16,40,16,14,27,26,M);span(16,40,37,38,48,50,M);S(15,14,12,5,L);S(37,14,12,5,L);S(15,14,12,1,rim);S(37,14,12,1,rim);
    for(const cx of[13,17,21,25,38,42,46,50])S(cx,40,2,4,H);
    // hunched torso
    span(4,36,22,24,42,40,M);S(27,10,10,18,L);for(let q=12;q<28;q+=4)S(26,q,12,1,D);S(22,4,20,1,rim);
    // arms from shoulders down onto the knees
    span(4,18,18,14,24,20,L);span(4,18,40,44,46,50,L);S(13,16,8,3,H);S(43,16,8,3,H);
    // head jutting forward, horns, ears, brow, eyes, open maw
    S(24,-10,16,16,L);S(24,-10,16,1,rim);span(-22,-9,20,24,23,27,H);span(-22,-9,41,37,44,40,H);S(19,-23,3,2,rim);S(42,-23,3,2,rim);
    span(-8,-2,20,22,24,24,M);span(-8,-2,40,40,44,42,M);S(24,-5,16,2,D);S(27,-3,3,2,K);S(34,-3,3,2,K);S(28,-3,1,1,'rgba(255,90,170,.8)');S(35,-3,1,1,'rgba(255,90,170,.8)');
    S(27,1,10,5,K);S(28,1,1,2,H);S(31,1,1,2,H);S(33,1,1,2,H);S(36,1,1,2,H);S(29,5,1,1,H);S(34,5,1,1,H);
    for(let q=0;q<10;q++){const hx=(k*7+q*13)%44+10,hy=(k*3+q*11)%44+-4;S(hx,hy,1,1,'rgba(30,60,45,.55)')}
    return}}
function drawBurn(x,y,k){if(!fburn||fburn[k]<=0)return;const u=Math.max(1,Math.round(TS/16));ctx.fillStyle=`rgba(0,0,0,${Math.min(.7,(1-fburn[k]/6)*.8).toFixed(2)})`;ctx.fillRect(x,y,TS,TS)}
