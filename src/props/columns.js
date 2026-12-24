function drawRailTile(i,j,only){const e=Math.max(1,Math.round(TS/16)),k=i+j*W;if(lvl[k]!==2||stair[k]||solid[k])return;const S=lvl[k+W]<2&&!stair[k+W],Nn=lvl[k-W]<2&&!stair[k-W],Wn=lvl[k-1]<2&&!stair[k-1],En=lvl[k+1]<2&&!stair[k+1];if(!(S||Nn||Wn||En))return;if(railGap&&railGap[k]){const B=shadeAt(i+.5,j+.5),x=X(i),y=Y(j);ctx.fillStyle=`rgba(${Math.round(60*B+10)},${Math.round(70*B+12)},${Math.round(140*B+24)},1)`;for(let q=0;q<3;q++)ctx.fillRect(Math.round(x+TS*(.2+q*.25)),Math.round(y+(Wn||En?TS*(.2+q*.25):(Nn?e:TS-e*3))),e*2,e*2);return}
     const x=X(i),y=Y(j),B=shadeAt(i+.5,j+.5),dk=(1-B)*.8,rh=TS*.55,col=`rgb(${Math.round(70*(1-dk)+8)},${Math.round(86*(1-dk)+10)},${Math.round(170*(1-dk)+22)})`,top=`rgba(150,190,255,${.25+.7*Math.max(0,B-.2)})`;
     const rail=(x0,y0,x1,y1)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(L/(TS*.34)));ctx.fillStyle=col;for(let q=0;q<=n;q++){const px=x0+(x1-x0)*q/n,py=y0+(y1-y0)*q/n;ctx.fillRect(Math.round(px-e),Math.round(py-rh),e*2,Math.round(rh))}ctx.fillRect(Math.min(x0,x1)-e,Math.min(y0,y1)-rh-e,Math.abs(x1-x0)+e*2,Math.abs(y1-y0)+e*2);ctx.fillStyle=top;ctx.fillRect(Math.min(x0,x1)-e,Math.min(y0,y1)-rh-e,Math.abs(x1-x0)+e*2,e)};
     if(!only&&S)rail(x,y+TS-e,x+TS,y+TS-e);if(Nn)rail(x,y+e,x+TS,y+e);if(Wn)rail(x+e,y,x+e,y+TS);if(En)rail(x+TS-e,y,x+TS-e,y+TS)}
// ---------- columns & floor supports (authored levels): one per L1C entry, drawn once at its south-west tile. Styled per room,
// shaded per light (each strip faces its own way, so the side toward a flame or the torch is bright and the far side falls dark), top fades out.
const COL_FADE=1.4;const SUPW={fluted:.62,pilaster:.8,pier:.74};
function supportBehind(S){const dx=Math.abs(P.x-(S.x+S.s/2));if(P.y>S.y-.1&&dx>supSpan(S)/2+.15)return false;/* standing beside it (feet level with its footprint): he's in front, not clipped by its side */return P.y<S.y+.2&&P.y>=supFront(S)-(S.hv||S.h)-1.2&&dx<supSpan(S)/2+.9}
// hall pilasters stand half a tile out from their wall (design bible: columns): half 'n', engaged with the north wall.
// Their tile stays floor once the level is built (halfCols); the player and bugs are pushed off the half the pilaster fills, flames stop at it.
const HALF_D=.5;function supFront(S){return S.y+(S.half==='n'?HALF_D+.12:S.s)}
// against a wall: solid up to that wall's top edge on screen, then fading out over WALLCOL_FADE tiles above it (the wall never shows through it) (its own wall's height)
const WALLCOL_FADE=1;function supTopH(S){return(wallH[S.x+(S.y-1)*W]||S.h)+supFront(S)-.12-S.y}
function supSpan(S){return S.ww||S.s}// how many tiles wide it's drawn (an engaged half-column is wider than its footprint)
function halfBox(S){const w=S.ww||(S.s>1?S.s*.6:SUPW.pilaster),hw=w/2,c=S.ew<0?S.x+hw:S.ew>0?S.x+S.s-hw:S.x+S.s/2;return[c-hw,S.y,c+hw,S.y+HALF_D]}
function halfAt(k){if(!colAt||k<0||k>=N)return null;const n=colAt[k];if(n<0)return null;const S=L1C[n];return S&&S.half&&!solid[k]?S:null}
function halfIn(x,y){const S=halfAt(Math.floor(x)+Math.floor(y)*W);if(!S)return false;if(S.eng){const a=S.ww*.65,dx=(x-(S.x+S.s/2))/a,dy=(y-S.y)/HALF_D;return y>=S.y&&dx*dx+dy*dy<=1}const b=halfBox(S);return x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]}
function halfCols(){if(!colAt)return;for(const S of L1C)if(S.half)for(let b=0;b<(S.dep||S.s);b++)for(let a=S.eng?-1:0;a<S.s+(S.eng?1:0);a++){const k=S.x+a+(S.y+b)*W;if(colAt[k]>=0&&solid[k]===7)solid[k]=0}}
// stone columns wear the wall's palette and its age: colours pulled onto the wall stone, texel speckle like the walls and floors, chipped
// patches, damp grime rising from the floor, stains, hairline cracks and nicked edges. Works on the baked canvas in device pixels (t = one texel).
function ageStone(g,W0,H0,t,sd,cx0,hw0,keepPal){const id=g.getImageData(0,0,W0,H0),D=id.data;let h=(sd^0x9e3779b9)>>>0;const rn=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)/4294967296;
  const cols=Math.ceil(W0/t),rows=Math.ceil(H0/t),M=new Float32Array(cols*rows).fill(1),A=new Uint8Array(cols*rows),X0=new Float32Array(cols*rows);
  // grime: each texel column has its own damp streak, strongest near the floor; a few stains and chipped patches
  const gcol=[];let gv=rn();for(let c=0;c<cols;c++){gv=Math.max(0,Math.min(1,gv+(rn()-.5)*.35));gcol.push(gv)}
  const blots=[];for(let q=0;q<Math.ceil(cols*rows/220);q++)blots.push([rn()*cols,rn()*rows,1.5+rn()*3.5,.12+rn()*.18]);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const fy=r/rows;let m=1-.22*gcol[c]*Math.pow(fy,2.2)-.05*gcol[c];
    for(const[bx,by,br,bs]of blots){const d=Math.hypot(c-bx,(r-by)*.8);if(d<br)m-=bs*.7*(1-d/br)}
    const nz=rn();if(nz<.09)m-=.1;else if(nz>.955)X0[c+r*cols]=1;M[c+r*cols]=Math.max(.6,m)}
  // hairline cracks wander down from a start, with a lit lip on one side
  for(let q=0;q<Math.max(1,Math.round(cols*rows/900));q++){let c=Math.round(cx0/t+(rn()-.5)*hw0*1.6/t),r=Math.floor(rn()*rows*.85);const n=6+Math.floor(rn()*16);
    for(let s2=0;s2<n&&r<rows;s2++){A[c+r*cols]=1;if(c+1<cols&&!A[c+1+r*cols])A[c+1+r*cols]=2;r++;if(rn()<.45)c+=rn()<.5?-1:1;c=Math.max(0,Math.min(cols-2,c))}}
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const q0=(c*t+r*t*W0)*4;const a=D[q0+3];if(!a)continue;
    // nicked edges: the odd texel off the silhouette
    const edge=(c>0&&!D[q0-t*4+3])||(c<cols-1&&!D[q0+t*4+3]);const cut=edge&&rn()<.12;
    let R=D[q0],G=D[q0+1],B=D[q0+2];if(!keepPal){R*=.62;G*=.62;B*=.62}const m=M[c+r*cols];R*=m;G*=m;B*=m;if(X0[c+r*cols]){R+=6;G+=7;B+=16}
    if(A[c+r*cols]===1){R=7;G=8;B=24}else if(A[c+r*cols]===2){R+=8;G+=10;B+=24}
    for(let y=0;y<t;y++)for(let x=0;x<t;x++){const px=c*t+x,py=r*t+y;if(px>=W0||py>=H0)continue;const q=(px+py*W0)*4;if(!D[q+3])continue;if(cut){D[q+3]=0;continue}D[q]=R;D[q+1]=G;D[q+2]=B}}
  g.putImageData(id,0,0)}
function drawSupport(S){if(drawSupport.in)return drawSupport0(S);if(S.half){drawSupport0(S);if(TLM){drawSupport.in=1;nesTall(()=>drawSupport0(S),Y(supFront(S)));drawSupport.in=0}return}/* nes: half and short columns lit as at their foot too *//* a wall column (pilaster, engaged half-column) is part of its wall, like the openings and gargoyles: no rim, no backlit silhouette (its edges are where it meets the wall); its faces still take each light */drawSupport0(S);drawSupport.in=1;const fy=supFront(S),sw=supSpan(S);if(TLM)nesTall(()=>drawSupport0(S),Y(fy));rimLight(S.x+S.s/2,fy-.1,(S.h||3)/2,X(S.x+S.s/2-sw/2)-TS*.6,Y(fy)-((S.hv||S.h||3)+S.s+1.2)*TS,(sw+1.2)*TS,((S.hv||S.h||3)+S.s+1.6)*TS,()=>drawSupport0(S),{noMoon:1,rk:APM?1.5:1,lvp:[[S.x-.5,fy-S.s/2],[S.x+S.s+.5,fy-S.s/2],[S.x+S.s/2,S.y-.5],[S.x+S.s/2,fy+.5]],/* rimmed by the flames, as indoors: the moon's grey would wash the warm edge out */seen:supSeen(S,fy),rimMask:()=>{ctx.fillStyle='#000';const t=S.fadeY||-1e5;if(!(S.footY&&S.st==='fluted')){ctx.fillRect(-1e5,t,2e5,2e5);return}const u=Math.max(1,Math.round(TS/16)),F=Math.round(TS*1.5/u)*u,b0=S.footY-F;ctx.fillRect(-1e5,t,2e5,S.footY-t);ctx.globalCompositeOperation='destination-out';if(!rimDith.p)rimDith.p=[.25,.5,.75].map(d=>{const c=document.createElement('canvas');c.width=c.height=4;const q2=c.getContext('2d');q2.fillStyle='#000';for(let q=0;q<16;q++)if(BAY[q]<d*16)q2.fillRect(q%4,q>>2,1,1);return c});for(let q=0;q<3;q++){const p=ctx.createPattern(rimDith.p[q],'repeat');try{p.setTransform(new DOMMatrix([u,0,0,u,0,0]))}catch(e){}ctx.fillStyle=p;ctx.fillRect(-1e5,b0+q*F/3,2e5,F/3)}ctx.globalCompositeOperation='destination-in'}/* no rim up a faded top; toward the base it dithers out over a tile and a half *//* no rim up a faded top, nor round the base: only the shaft's edges */});drawSupport.in=0}
// per-cell column light (drawSupport0): kept in a small function of its own so the engine can optimise it; lights come flat, 13 numbers each
const SUP_LF=[0,.18,.38,.6,.8,1],SUP_LV=[1,.95,.6,.25,.08,0];
function supLift(f){if(f>=1)return 0;for(let q=1;q<6;q++)if(f<=SUP_LF[q]){const t2=(f-SUP_LF[q-1])/(SUP_LF[q]-SUP_LF[q-1]);return SUP_LV[q-1]+(SUP_LV[q]-SUP_LV[q-1])*t2}return 0}
function supFace(nx,ny,dx,dy,dz){const e=dy+1;return .3+.7*Math.max(0,(nx*dx+ny*e)/(Math.sqrt(dx*dx+e*e+dz*dz)||1))}
// a round shaft: light by the real curved surface (little front bias), so the side toward a light is lit to its edge and the far side turns into shadow
function supFaceR(nx,ny,dx,dy,dz){const e=dy+.3,d=(nx*dx+ny*e)/(Math.sqrt(dx*dx+e*e+dz*dz)||1);return .08+.92*Math.pow(Math.max(0,(d+.12)/1.12),1.25)}
function supCells(ch,rs,cw,cs,yB,ox,hw,pw,round,u,sx0,Sy,s,tr,LA,nL,VU,WU,BW){const OUT=outAt(sx0,Sy),RL=roomLitV(sx0,Sy);/* outdoors: this column's own spot */
  for(let yc=0,cy=0;yc<ch;yc+=rs,cy++){const z=Math.max(0,(yB-(yc+rs/2))/TS);
    for(let xc=0,cx2=0;xc<cw;xc+=cs,cx2++){const lx=xc+cs/2-ox,inShaft=Math.abs(lx)<=hw,sxn=Math.max(-1,Math.min(1,lx/(inShaft?hw:pw/2)));let nx,ny;
      if(round){nx=sxn;ny=Math.sqrt(Math.max(0,1-sxn*sxn))}else if(Math.abs(lx)>(inShaft?hw:pw/2)-u*1.5){nx=Math.sign(lx)*.7;ny=.7}else{nx=0;ny=1}
      const px=sx0+lx/TS,py=round?Sy+s/2+ny*(inShaft?hw:pw/2)/TS:Sy+s,rnd2=round&&inShaft,limb=rnd2?.45+.55*Math.pow(ny,.6):1;
      let keep=1,ar=0,ag=0,ab=0,sp=0;
      {const dx=LX-px,dy=LY-py,dz=.9-z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);let fc=round?supFaceR(nx,ny,dx,dy,dz):supFace(nx,ny,dx,dy,dz);if(OUT&&round)fc=Math.round(Math.min(1,fc*1.15)*4)/4;/* outdoors: crisp stepped bands like the props round it */keep*=1-supLift(d/tr)*fc;if(d<1.6)keep*=1-.8*(1-d/1.6)*fc;const wa=Math.max(0,1-d/(tr*.8))*(OUT&&round?.17:.1)*fc;ar+=255*wa;ag+=170*wa;ab+=90*wa;
        if(rnd2){const e=dy+1,l=Math.sqrt(dx*dx+e*e)||1,hx=dx/l,hy=e/l+1,hl=Math.sqrt(hx*hx+hy*hy)||1;sp+=Math.max(0,1-d/tr)*Math.pow(Math.max(0,(nx*hx+ny*hy)/hl),14)}}
      for(let q=0,b=0;q<nL;q++,b+=13){if(LA[b+8]&&(px<LA[b+9]||px>LA[b+10]||py<LA[b+11]||py>LA[b+12]))continue;const dx=LA[b]-px,dy=LA[b+1]-py,dz=.5-z,r=LA[b+2],d2=dx*dx+dy*dy+dz*dz;if(d2>=r*r)continue;const d=Math.sqrt(d2),fc=round?supFaceR(nx,ny,dx,dy,dz):supFace(nx,ny,dx,dy,dz),f=1-d/r,i=LA[b+3];
        keep*=1-i*f*fc;const wa=i*LA[b+7]*f*fc;ar+=LA[b+4]*wa;ag+=LA[b+5]*wa;ab+=LA[b+6]*wa}
      const o=cy*BW+cx2;if(RL){keep*=1-RL;ar+=255*ROOML.g}let va=(CYM?.88*(1-MOON_B):.72)*Math.max(0,keep);if(rnd2)va+=(1-va)*.08*(1-limb)/.55;VU[o]=Math.round(Math.round(va*1000)/1000*255)<<24|0x0e0302;
      if(sp>.02){ar+=255*sp*.22;ag+=190*sp*.22;ab+=150*sp*.22}
      ar=ag=ab=Math.max(ar,ag,ab)*FLAME_G/255;/* flame light: in proportion (flameOp), no colour of its own */WU[o]=ar+ag+ab>3?(0xff000000|Math.min(255,ab|0)<<16|Math.min(255,ag|0)<<8|Math.min(255,ar|0)):0}}}
/* nes outdoors: things laid on the ground after its light (slime, its shine) show only inside the torch's reach, a hard edge like the rest */function nesClip(){ctx.beginPath();ctx.ellipse(X(LX),Y(LY),TS*NTR*.84,TS*NTR*.78,0,0,6.283);ctx.clip()}
function drawSupport0(S){const s=S.s,u=Math.max(1,Math.round(TS/16)),st=S.st,round=st==='fluted',
    w=Math.max(u*4,Math.round(s*TS*(S.ww?S.ww/s:s>1?(st==='pilaster'?.6:round?.88:.9):round?Math.min(.62,SUPW[st]):SUPW[st]||.7)/u)*u),pw=round?(S.ww?Math.round(w*1.3/u)*u:Math.min(s>1?Math.round(s*TS*1.12):TS-u*2,Math.round(w*1.3/u)*u)):s>1?Math.min(s*TS-u*2,w+u*4):Math.min(TS-u*2,Math.round(w*1.3/u)*u),
    H2=Math.round(S.half&&!S.hv?(supTopH(S)+WALLCOL_FADE)*TS:(S.hv||S.h)*TS),cx=Math.round(S.ew<0?X(S.x)+w/2:S.ew>0?X(S.x+s)-w/2:X(S.x+s/2)),base=Math.round(Y(supFront(S))-TS*.12),cw=pw+u*2,ch=H2+u*2,x0=cx-cw/2,y0=base+u-ch,ox=cw/2,yB=ch-u;
  if(x0>VW+TS||x0+cw<-TS||y0>VH+TS||base<-TS)return;
  const k=ctx.getTransform().a||1;if(!draw.supC)draw.supC=document.createElement('canvas');const oc=APM?(S.lit||(S.lit=document.createElement('canvas'))):draw.supC,/* outdoors each column keeps its own lit image (relit every 3rd frame, staggered): the avenue was a sixth of a phone frame */cwp=Math.ceil(cw*k),chp=Math.ceil(ch*k);if(oc.width<cwp||oc.height<chp){oc.width=Math.max(oc.width,cwp);oc.height=Math.max(oc.height,chp)}
  const SCOL=['#30346e','#4a4f90','#15173c'];
  // drawSupport paints a column twice a frame (the second time only for its rim's shape): if this column was the last one built this frame, oc still holds it
  const okey=cwp+'x'+chp,reuse=APM?(S.litK===okey&&draw.fn-S.litFn<3&&!(supSpan(S)>1&&supportBehind(S)&&P.y<S.y&&Math.abs(P.x-(S.x+(cx-X(S.x))/TS))<w/2/TS-.5)):draw.supLast===S&&draw.supLastFn===draw.fn&&draw.supLastK===okey;if(APM&&!reuse){S.litFn=S.litK?draw.fn:draw.fn-((S.sd>>>0)%3);S.litK=okey}draw.supLast=S;draw.supLastFn=draw.fn;draw.supLastK=okey;
  if(!reuse){let g=oc.getContext('2d');
g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,oc.width,oc.height);g.setTransform(k,0,0,k,0,0);g.imageSmoothingEnabled=false;
  const Rc=(x,y,ww,hh,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(ww),Math.round(hh))},hs=n=>{let a=(S.sd+n*2654435761)>>>0;a^=a>>>15;a=Math.imul(a,2246822519)>>>0;return(a>>>0)/4294967296};
  const L=ox-w/2,ph=round?Math.round(pw*.38/u)*u:Math.round(TS*.3/u)*u,top=0;
  // the look (shape, stone, age) is baked once per column and size; only light, fade and the see-through hole are per frame
  const akey=cwp+'x'+chp+(S.hv?'b':'')+(S.cap?'c':'');if(!S.ac||S.acK!==akey){const ac=S.ac=document.createElement('canvas');ac.width=cwp;ac.height=chp;S.acK=akey;const g0=g;g=ac.getContext('2d');g.setTransform(k,0,0,k,0,0);g.imageSmoothingEnabled=false;
  // ---- albedo (as if fully lit; light and dark come after)
  if(round){// drums: an Attic base stepped out wide (plinth, big torus, scotia, small torus, fillet), each a short round tier with an oval top,
    // the shaft's foot following the curve, flutes ending in rounded tips. Old stone: cracks, chipped ring edges, stains.
    const R0=pw/2,ER=S.eng?Math.min(TOP_DEPTH,HALF_D*TS/R0):TOP_DEPTH,/* engaged: only the front half stands out of the wall, half a tile at the plinth */TOPA=S.eng?Math.PI:6.283,cyl=(yb,h,r,side,topc,hi,lo)=>{const e=r*(cyl.er||ER);g.fillStyle=side;g.beginPath();g.rect(ox-r,yb-h,r*2,h);g.ellipse(ox,yb,r,e,0,0,6.283);g.fill();
        if(lo){g.strokeStyle=lo;g.lineWidth=u;g.beginPath();g.ellipse(ox,yb-u/2,r-u/2,e,0,0,Math.PI);g.stroke()}
        if(hi){g.strokeStyle=hi;g.lineWidth=u;g.beginPath();g.ellipse(ox,yb-h*.55,r,e,0,0,Math.PI);g.stroke()}
        g.fillStyle=topc;g.beginPath();g.ellipse(ox,yb-h,r,e,0,0,TOPA);g.fill();g.strokeStyle=side;g.lineWidth=u;g.beginPath();g.ellipse(ox,yb-h,r-u/2,e-u/2,0,0,Math.PI);g.stroke()},// the tier's flat top, seen at its real depth: a lit ledge ring once the next tier stands on it
      PC=['#2c3070','#5a60b0','#181b44','#3f4596'],
      tiers=[[.26,1],[.27,.9],[.12,.78],[.17,.84],[.08,.76]];
    let yb=yB-Math.round(R0*ER),rTop=R0,q0=0;const tops=[];for(const[fh,fr]of tiers){const h=Math.max(u,Math.round(ph*fh/u)*u),r=Math.round(R0*fr/u)*u,scot=fr<.8&&tiers.length>2&&fh>.1;
      cyl(yb,h,r,scot?PC[2]:PC[0],PC[1],scot||h<u*3?null:PC[3],q0===0?PC[2]:null);q0++;tops.push([yb,h,r]);yb-=h;rTop=r}
    for(let q=1;q<tops.length;q++){const[yy,,r]=tops[q];g.strokeStyle=PC[2];g.lineWidth=u;g.beginPath();g.ellipse(ox,yy-u/2,r-u/2,r*ER-u/2,0,0,Math.PI);g.stroke()}// the joint where each ring sits on the one below: a cut line (kept dark under light)
    // chips knocked out of the ring edges
    for(let q=0;q<tops.length;q++){const[yy,h,r]=tops[q];if(hs(q*41+3)<.55){const a=(hs(q*7+9)-.5)*2.6,x=ox+Math.sin(a)*r*.92,y=yy+Math.cos(a)*r*ER-h*.4,cw2=Math.round((1+hs(q))*u*1.5);Rc(x-cw2/2,y,cw2,Math.max(u,Math.round(h*.45)),'#121434');Rc(x-cw2/2,y,cw2,u,'#2a2e62')}}
    S.footOff=yB-Math.round(R0*ER)-u;const yPt=yb,/* the rim runs down the base's tiers too, stopping where its bottom curve begins */eS=Math.max(u,Math.round(w/2*ER/u)*u),cur=x=>eS*Math.sqrt(Math.max(0,1-((x-ox)/(w/2))**2));
    g.save();g.beginPath();g.rect(L,top,w,yPt-top);g.ellipse(ox,yPt,w/2,eS,0,0,6.283);g.clip();const yb2=yPt+eS,arc=(y,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.ellipse(ox,y,w/2+u,eS,0,0,Math.PI);g.stroke()};
    {Rc(L,top,w,yb2-top,'#30346e');const fw=Math.max(u*3,Math.round(w/(s>1?9:5)/u)*u),fe=yPt-u*2;for(let x=L+Math.round(fw/2);x<L+w-u*2;x+=fw){const ye=fe+Math.round(cur(x+u)/u)*u;/* flutes run right down to the base, ending on the foot's curve */
        Rc(x,top,u*2,ye-top,'#1c1f4c');Rc(x+u*2,top,u,ye-top,'#454ba0');g.fillStyle='#1c1f4c';g.beginPath();g.ellipse(x+u,ye,u,u*1.5,0,0,Math.PI);g.fill()}}
    // age: blotches of grime, then cracks that wander down the shaft and split, dark with a lit lip
    for(let q=0;q<(s>1?7:3);q++){const bx=L+hs(q*11+1)*w,by=top+hs(q*13+2)*(yb2-top),br=Math.round((1+hs(q*5)*2.5)*u*1.5);g.fillStyle='rgba(8,10,24,.28)';g.beginPath();g.ellipse(bx,by,br,br*1.6,0,0,6.283);g.fill()}
    {const nC=s>1?4:2,crack=(x,y,len,d)=>{let px=x,py=y;for(let q=0;q<len;q++){const nx2=px+Math.round((hs(d*97+q*13)-.5)*2.4)*u,ny2=py+u*(1+Math.round(hs(d*31+q*7)*2));Rc(Math.min(px,nx2),py,Math.abs(nx2-px)+u,ny2-py,'#0c0d24');Rc(Math.min(px,nx2)+u,py,u,Math.max(u,ny2-py-u),'#3a3f80');px=nx2;py=ny2;if(py>yb2)break;if(q===Math.floor(len/2)&&d<50&&hs(d*3)<.6)crack(px,py,Math.floor(len*.5),d+50)}};
      for(let c=0;c<nC;c++)crack(Math.round((L+u*2+hs(c*17+5)*(w-u*4))/u)*u,Math.round((top+(.1+hs(c*23+6)*.7)*(yb2-top))/u)*u,6+Math.floor(hs(c*29)*10),c+1)}
    g.restore();
    // a capital (whole outdoor columns, owner Dec 6): necking ring, a round echinus flaring out, a square abacus whose top shows at its real depth; worn, chipped and cracked like the shaft
    let capB=top+u*8;if(S.cap){const rS=w/2,T=[[u*2,rS+u],[u*3,rS+u*2],[u*3,rS+u*3],[u*3,rS+u*4],[u*7,rS+u*6]].map(([h,r])=>[h,Math.round(r/u)*u]),rA=T[4][1],nT=T.length;const CE=.5;cyl.er=CE;let yb=top+Math.round(rA*CE/u)*u+T.reduce((a,t)=>a+t[0],0);const y0c=yb;g.clearRect(0,top,cw,yb-top);
      for(let q=0;q<nT;q++){const[h,r]=T[q];cyl(yb,h,r,PC[0],PC[1],PC[3],PC[2]);yb-=h}/* necking, an echinus flaring out in three rings, then the abacus: the same round tiers as the base, upside down, its top at real depth */
      const yA=yb;/* abacus top's front edge level */for(let q=0;q<2;q++){const a=hs(q*5+61)*6.283,rr=hs(q*7+62)*rA*.7,br=Math.round((1+hs(q*3+63)*2)*u*1.5);g.fillStyle='rgba(8,10,24,.3)';g.beginPath();g.ellipse(ox+Math.cos(a)*rr,yA+Math.sin(a)*rr*CE,br*1.4,br,0,0,6.283);g.fill()}// grime pooled on the top
      {let px=Math.round((ox+(hs(64)-.5)*rA)/u)*u,py=yA+Math.round(rA*CE/u)*u+u;for(let q=0;q<60&&py<y0c;q++){const nx2=px+Math.round((hs(65+q)-.5)*2.6)*u;Rc(Math.min(px,nx2),py,Math.abs(nx2-px)+u,u,'#0c0d24');px=nx2;py+=u}}// a crack across the top and down through the rings
      for(const sd2 of[-1,1]){if(hs(sd2+70)<.75){const cw3=Math.round((2+hs(sd2+71)*2)*u),ch3=Math.round((2+hs(sd2+72)*2)*u),xx=sd2<0?ox-rA:ox+rA-cw3,yy=yA+Math.round(hs(sd2+73)*u*2);g.clearRect(xx,yy,cw3,ch3);Rc(sd2<0?xx+cw3:xx-u,yy,u,ch3,'#121434');Rc(xx,yy+ch3,cw3,u,'#2a2e62')}}// knocked-off edges of the abacus
      if(hs(73)<.6){const cw3=Math.round((3+hs(74)*4)*u),xx=Math.round((ox-rA*.6+hs(75)*(rA*1.2-cw3))/u)*u;g.clearRect(xx,top,cw3,u*2);Rc(xx,top+u*2,cw3,u,'#2a2e62')}// a bite out of the back rim
      cyl.er=0;S.capG=[ox,yA,rA,rA*CE,u];capB=y0c+u*4}else S.capG=null;
    // chips knocked out of the shaft's edges (every outdoor column: cracked and chipped)
    if(CYM&&gard&&S.r===gard.r&&s>1){const yS=capB;for(let q=0;q<4;q++){const sd2=hs(q*11+81)<.5?-1:1,d=hs(q*11+82)<.75?u:u*2,hh=Math.round((2+hs(q*11+83)*2)*u),/* small nicks off the edge, not bites */y=Math.round((yS+hs(q*11+84)*(yPt-yS-hh))/u)*u;if(y<yS)continue;const xx=sd2<0?L:L+w-d;g.clearRect(xx,y,d,hh);Rc(sd2<0?L+d:L+w-d-u,y,u,hh,'#121434');Rc(xx,y+hh,d,u,'#2a2e62')}}
    // a crack runs on into the base
    if(hs(77)<.7){let px=Math.round((ox+(hs(78)-.5)*w*.6)/u)*u,py=yPt+u;for(let q=0;q<6&&py<yB-u*2;q++){const nx2=px+Math.round((hs(80+q)-.5)*2)*u;Rc(Math.min(px,nx2),py,Math.abs(nx2-px)+u,u*2,'#0c0d24');px=nx2;py+=u*2}}}
  else{// pier / pilaster: built of the very blocks the walls are (the wall texture, same block size, lined up with the world), plinth and chamfers in the wall's colours
    if(!WALLT)buildWallTex();const pat=g.createPattern(S.crypt?cryWallTex():WALLT,'repeat'),sc=TS/16,per=64*sc,tx=(((X(0)-x0)%per)+per)%per,ty=((yB-ph)%TS+TS)%TS;try{pat.setTransform(new DOMMatrix([sc,0,0,sc,tx,ty]))}catch(e){}
    g.fillStyle=pat;g.fillRect(L,top,w,yB-ph);Rc(L,top,u,yB-ph,'#1f2768');Rc(L+w-u,top,u,yB-ph,'#07081a');
    Rc(ox-pw/2,yB-ph,pw,ph,'#151a48');Rc(ox-pw/2,yB-ph,pw,u,'#2a3488');Rc(ox-pw/2,yB-u,pw,u,'#07081a');Rc(ox-pw/2+u,yB-ph+u*2,pw-u*2,u,'#0c0f2c');if(S.crypt)cryAlgaeRun((a,b,w2,h2,c)=>Rc(L+a*u,yB+b*u,w2*u,h2*u,c),S.x*16,Math.round(w/u),Math.max(2,Math.round((yB-top)/u)-2),31)/* algae up from the water, as on the walls */}
  if(round){const id=g.getImageData(0,0,cwp,chp),d=id.data,m=document.createElement('canvas');m.width=cwp;m.height=chp;const mx=m.getContext('2d'),od=mx.createImageData(cwp,chp),o=od.data;for(let p=0;p<d.length;p+=4){if(d[p+3]<128)continue;if(d[p]<33&&d[p+2]<92){o[p]=5;o[p+1]=6;o[p+2]=18;o[p+3]=255}}mx.putImageData(od,0,0);S.gm=m}else S.gm=null;/* the flutes, ring lines and cracks, picked out before the stone is aged: cut in, so no light reaches them */
  ageStone(g,cwp,chp,Math.max(1,Math.round(u*k)),S.sd,ox*k,(w/2)*k,!round);if(CYM&&gard&&S.r===gard.r)gMoss(g,cwp,chp,Math.max(1,Math.round(u*k)),S.sd,.16);g=g0}
  g.setTransform(1,0,0,1,0,0);g.drawImage(S.ac,0,0);g.setTransform(k,0,0,k,0,0);
  // ---- snapped: carve a jagged break across the shaft and show the broken face on top (no fade: the break is meant to be seen)
  if(S.hv){const sw2=u*2,amp=2.4,eS2=Math.round(w/2*TOP_DEPTH),d0=round?(APM?Math.round(eS2/u)*u:eS2*2):Math.round(w*.4/u)*u;/* outdoors a break face is the same half-depth oval as the capital's top */let jy=0,jb=0;const stp=S.hv<S.h,/* a stump: worn down, broken gently, no spike */tilt=APM?(hs(91)<.5?-1:1)*(.7+hs(93)*.3):(hs(91)-.5)*2;/* outdoors the snap runs clearly down one way */
    for(let x=Math.floor(L/sw2)*sw2;x<L+w;x+=sw2){jy=Math.max(-amp,Math.min(amp,jy+(hs(x*3+7)-.5)*2.2));const fxs=(x+sw2/2-ox)/(w/2),shc=-.45*Math.sign(tilt),shd=Math.abs(fxs-shc),J=Math.round(d0+u*4+(APM?u*(stp?3:7):0)+tilt*(x-ox)/w*u*(APM?(stp?5:9):6)+jy*u*(APM&&!stp?1.3:1)-(APM&&!stp&&shd<.45?Math.round(Math.sin((1-shd/.45)*1.571)*u*6/u)*u:0))/* a low rounded rise on the high side, not a spike *//* outdoors a shard of the shaft still stands on the high side */,xx=Math.max(L,x),ww=Math.min(L+w,x+sw2)-xx;if(ww<=0)continue;
      g.globalCompositeOperation='destination-out';g.fillStyle='#000';{const F=v=>Math.floor(v*k)/k,C=v=>Math.ceil(v*k)/k,a0=xx<=L?F(L-u*3):F(xx),a1=xx+ww>=L+w?C(L+w+u*3):C(xx+ww);g.fillRect(a0,0,a1-a0,Math.ceil(J))}/* whole device pixels: the shaft's edge sits on a half pixel, and a half-cleared edge pixel stands up past the break as a faint line *//* and the faint edge pixels just outside the shaft, or they stand up past the break as thin lines */g.globalCompositeOperation='source-over';if(S.gm){const mc=S.gm.getContext('2d');mc.setTransform(k,0,0,k,0,0);mc.clearRect(xx,0,ww,J+u)}/* no groove cut across the break */
      const fx=(xx+ww/2-ox)/(w/2),dd0=Math.max(u,Math.round((round?d0*Math.sqrt(Math.max(0,1-fx*fx)):d0)*.9/u)*u);jb=stp?Math.max(-1,Math.min(1,jb+(hs(Math.floor(x/sw2/3)*7+11)-.5)*1.2)):Math.max(-4,Math.min(3,jb+(hs(Math.floor(x/sw2/2)*7+11)-.5)*(APM?2.4:5)));/* a snapped top is ragged all round, its back rim too, never a smooth dome */const dd=Math.max(u,Math.min(dd0+u*3,dd0+Math.round(jb)*u)-(!stp&&hs(Math.floor(x/sw2/3)*11+5)<.15?u*3:0));Rc(xx,J-dd,ww,dd,APM?SCOL[0]:SCOL[1]);/* outdoors the break is no paler than the shaft: it catches the same light, not more */Rc(xx,J-dd,ww,u,'#5c62a8');if(hs(x*5+3)<.35)Rc(xx,J-dd+Math.round(hs(x)*dd/u)*u,ww,u,SCOL[2]);if(round)for(let yy=J-dd+u;yy<J-u;yy+=u){const r2=hs(x*13+yy*7);if(r2<(APM?.1:.32))Rc(xx,yy,ww,u,r2<.04||!APM&&r2<.12?SCOL[2]:SCOL[0]);else if(r2>(APM?.97:.93))Rc(xx,yy,ww,u,'#5c62a8')}/* the break is rough: pits and chips across its face */Rc(xx,J-u,ww,u,SCOL[2])}
    g.clearRect(0,0,cw,u)}
  // ---- light, the same way the floor and walls get it (drawLights): a dark veil the torch and each light lift by distance (same falloff),
  // then their warm colour added on top (lighter) — but per strip and by facing, so the side toward a light is lit and the far side falls dark
  if(!UNLIT){const lights=[],bx0=S.x+(cx-X(S.x))/TS-cw/2/TS-.5,bx1=bx0+cw/TS+1,by0=S.y-1,by1=S.y+s+1;for(const[lx,ly,r,i,c,cl]of lastLs){{const ddx=lx<bx0?bx0-lx:lx>bx1?lx-bx1:0,ddy=ly<by0?by0-ly:ly>by1?ly-by1:0;if(ddx*ddx+ddy*ddy>=r*r)continue}// can't reach the column (exact: those lights add nothing anyway)
    const p=(c||'0,0,0').split(',');lights.push([lx,ly,r,i,[+p[0],+p[1],+p[2]],cl,c&&c[0]==='2'&&c[4]==='1'?.34:.22])}
   const tr=lastTr||12.5,LF=[0,.18,.38,.6,.8,1],LV=[1,.95,.6,.25,.08,0],lift=f=>{if(f>=1)return 0;for(let q=1;q<6;q++)if(f<=LF[q]){const t2=(f-LF[q-1])/(LF[q]-LF[q-1]);return LV[q-1]+(LV[q]-LV[q-1])*t2}return 0};
   const sx0=S.x+(cx-X(S.x))/TS,hw=w/2,cs=u*2,rs=u*2;if(!draw.supL)draw.supL=document.createElement('canvas');const lt=draw.supL;if(lt.width<oc.width||lt.height<oc.height){lt.width=oc.width;lt.height=oc.height}
   const lg=lt.getContext('2d');lg.setTransform(1,0,0,1,0,0);lg.globalCompositeOperation='source-over';lg.clearRect(0,0,lt.width,lt.height);lg.setTransform(k,0,0,k,0,0);g.globalCompositeOperation='source-atop';
   // cells go into two tiny buffers (one pixel per cell) drawn scaled up with no smoothing: the same fills as one fillRect per cell, a fraction of the cost
   const NX=Math.ceil(cw/cs),NY=Math.ceil(ch/rs);let SB=draw.supB;if(!SB||SB.v.width<NX||SB.v.height<NY){const mk=()=>{const c=document.createElement('canvas');c.width=Math.max(NX,SB?SB.v.width:0,16);c.height=Math.max(NY,SB?SB.v.height:0,32);const x=c.getContext('2d'),id=x.createImageData(c.width,c.height);return{c,x,id,u:new Uint32Array(id.data.buffer)}};const v=mk(),w2=mk();SB=draw.supB={v:v.c,V:v,W:w2}}
   const VU=SB.V.u,WU=SB.W.u,BW=SB.v.width;
   // drawSupport runs this twice per column per frame (the second time only for the rim's shape): same column, same frame, same cells, so reuse them
   if(!(SB.S===S&&SB.fn===draw.fn&&SB.nx===NX&&SB.ny===NY)){SB.S=S;SB.fn=draw.fn;SB.nx=NX;SB.ny=NY;
   {const nL=lights.length;let LA=supCells.la;if(!LA||LA.length<nL*13)LA=supCells.la=new Float64Array(Math.max(64,nL*26));for(let q=0;q<nL;q++){const[lx2,ly2,r,i,rgb,cl,kk]=lights[q],b=q*13;LA[b]=lx2;LA[b+1]=ly2;LA[b+2]=r;LA[b+3]=i;LA[b+4]=rgb[0];LA[b+5]=rgb[1];LA[b+6]=rgb[2];LA[b+7]=kk;LA[b+8]=cl?1:0;if(cl){LA[b+9]=cl.x0;LA[b+10]=cl.x1;LA[b+11]=cl.y0;LA[b+12]=cl.y1}}supCells(ch,rs,cw,cs,yB,ox,hw,pw,round,u,sx0,S.eng?S.y-s/2:supFront(S)-s,s,tr,LA,nL,VU,WU,BW)}
   SB.V.x.putImageData(SB.V.id,0,0,0,0,NX,NY);SB.W.x.putImageData(SB.W.id,0,0,0,0,NX,NY);}g.imageSmoothingEnabled=false;lg.imageSmoothingEnabled=false;
   g.drawImage(SB.V.c,0,0,NX,NY,0,0,NX*cs,NY*rs);lg.drawImage(SB.W.c,0,0,NX,NY,0,0,NX*cs,NY*rs);
   // the added light only where there's stone
   lg.setTransform(1,0,0,1,0,0);lg.globalCompositeOperation='destination-in';lg.drawImage(oc,0,0,cwp,chp,0,0,cwp,chp);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation=flameOp();g.drawImage(lt,0,0,cwp,chp,0,0,cwp,chp);g.setTransform(k,0,0,k,0,0);g.globalCompositeOperation='source-over'}
  if(round&&S.gm){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.drawImage(S.gm,0,0);g.globalCompositeOperation='source-over';g.setTransform(k,0,0,k,0,0)}// grooves stay black under any light: it's what makes the shaft read round
  
  // ---- the top fades out (stepped, like the rest of the pixel light), so the cap is never seen
  S.footY=S.footOff!=null?y0+S.footOff:null;/* screen y of the shaft's foot, this frame (the art is cached; the camera moves) */S.fadeY=S.hv||S.cap?null:y0+(S.fz?S.fz*TS:S.half?WALLCOL_FADE*TS:H2*.45);/* screen y where the fade ends: no rim light above it */if(!S.hv&&!S.cap){g.globalCompositeOperation='destination-out';const fz=S.fz?S.fz*TS:S.half?WALLCOL_FADE*TS:H2*.45;/* against a wall: fades out above the wall's top */for(let y=0;y<fz;y+=u*2){g.fillStyle=`rgba(0,0,0,${Math.min(1,1-(y+u)/fz).toFixed(3)})`;g.fillRect(0,y,cw,u*2)}}
  // ---- standing behind it: the stone thins out round you in the same dither as the walls
  
  g.globalCompositeOperation='source-over'}
  // contact shadow hugs the foot (an oval just round a drum's curved plinth, a thin strip along a square base), never a pool out in front
  ctx.save();ctx.fillStyle='rgba(0,0,10,.5)';ctx.beginPath();if(round){const eP=Math.round(S.eng?HALF_D*TS:pw/2*TOP_DEPTH);ctx.ellipse(cx,base-eP+u,pw/2+u*2,eP+u,0,0,S.eng?Math.PI:6.283)}else ctx.rect(cx-pw/2-u,base-u*2,pw+u*2,u*3);ctx.fill();ctx.imageSmoothingEnabled=false;const rub=front=>{if(S.fall&&S.fall.y+S.fall.h>S.y+s===front)drawFallen(S,SCOL,round,u);if(!S.rub)return;for(const q of S.rub){if((q.y>=S.y+s)!==front)continue;const B=shadeAt(q.x,q.y),px=X(q.x),py=Y(q.y),L2=q.l*TS,r2=q.r*TS;ctx.save();ctx.translate(Math.round(px),Math.round(py));ctx.rotate(q.a);
      ctx.fillStyle='rgba(0,0,10,.45)';ctx.fillRect(-L2/2,-r2*.2,L2,r2*1.3);ctx.fillStyle=SCOL[0];ctx.fillRect(-L2/2,-r2,L2,r2*2);ctx.fillStyle=SCOL[1];ctx.fillRect(-L2/2,-r2,L2,Math.max(u,r2*.5));
      if(round){ctx.fillStyle=SCOL[1];ctx.beginPath();ctx.ellipse(L2/2,0,r2*.45,r2,0,0,6.283);ctx.fill();ctx.fillStyle=SCOL[2];ctx.fillRect(L2/2-u,-u,u,u*2)}else{ctx.fillStyle=SCOL[2];ctx.fillRect(L2/2-u,-r2,u,r2*2)}
      ctx.fillStyle=`rgba(0,1,6,${((1-B)).toFixed(3)})`;ctx.fillRect(-L2/2,-r2,L2+r2*.45,r2*2);ctx.restore()}};
  rub(false);ctx.drawImage(oc,0,0,cwp,chp,x0,y0,cwp/k,chp/k);rub(true);ctx.restore()}
// a fallen section of a snapped column: a lying drum (round) or block, the same diameter, broken end showing, lit like the stump
function drawFallen(S,SCOL,round,u){const F=S.fall,D=F.D*TS,L2=F.len*TS,B=shadeAt(F.x+F.w/2,F.y+F.h/2),dk=`rgba(0,1,6,${((1-B)).toFixed(3)})`;ctx.save();
  if(F.horiz){const x0=Math.round(X(F.x+F.w/2)-L2/2),yb=Math.round(Y(F.y+F.h)-TS*.1),hgt=Math.round(D*.9),r=hgt/2,ex=round?Math.round(r*.45):0;
    ctx.fillStyle='rgba(0,0,10,.5)';ctx.fillRect(x0-u,yb-u*2,L2+ex+u*2,u*3);
    ctx.fillStyle=SCOL[0];ctx.fillRect(x0,yb-hgt,L2,hgt);if(round){ctx.beginPath();ctx.ellipse(x0,yb-r,ex,r,0,0,6.283);ctx.fill()}
    for(let q=1;q<6;q++){const yy=Math.round(yb-hgt+hgt*q/6);ctx.fillStyle=q%2?'#1c1f4c':'#41479a';if(round||q===3)ctx.fillRect(x0,yy,L2,u)}
    ctx.fillStyle=SCOL[1];ctx.fillRect(x0,yb-hgt,L2,Math.max(u,Math.round(hgt*.18)));
    ctx.fillStyle=SCOL[1];if(round){ctx.beginPath();ctx.ellipse(x0+L2,yb-r,ex||u,r,0,0,6.283);ctx.fill()}else ctx.fillRect(x0+L2-u*2,yb-hgt,u*3,hgt);
    for(let q=0;q<5;q++){ctx.fillStyle=SCOL[2];ctx.fillRect(x0+L2-u+Math.round((((S.sd>>q)&3)-1.5)*u),Math.round(yb-hgt+hgt*(q+.5)/5),u*2,u)}
    ctx.fillStyle=dk;ctx.fillRect(x0-ex,yb-hgt,L2+ex*2+u,hgt)}
  else{const cx=Math.round(X(F.x+F.w/2)),yb=Math.round(Y(F.y+F.h)-TS*.1),wd=Math.round(D*.9),ln=Math.round(L2*.75),ey=round?Math.round(wd/2*.34):0;
    ctx.fillStyle='rgba(0,0,10,.5)';ctx.fillRect(cx-wd/2-u,yb-u*2,wd+u*2,u*3);
    ctx.fillStyle=SCOL[0];ctx.fillRect(cx-wd/2,yb-ln-wd*.5,wd,ln+wd*.5);
    for(let q=1;q<7;q++){const xx=Math.round(cx-wd/2+wd*q/7);ctx.fillStyle=q%2?'#1c1f4c':'#41479a';if(round)ctx.fillRect(xx,yb-ln-wd*.5,u,ln+wd*.5)}
    ctx.fillStyle=SCOL[1];if(round){ctx.beginPath();ctx.ellipse(cx,yb-ln-wd*.5,wd/2,Math.max(u,ey*1.6),0,0,6.283);ctx.fill()}else ctx.fillRect(cx-wd/2,yb-ln-wd*.5-u*2,wd,u*3);
    ctx.fillStyle=SCOL[2];for(let q=0;q<5;q++)ctx.fillRect(Math.round(cx-wd/3+wd*.66*q/4),yb-ln-wd*.5+Math.round((((S.sd>>q)&3)-1.5)*u),u*2,u);
    ctx.fillStyle=dk;ctx.fillRect(cx-wd/2,yb-ln-wd*.5-ey*2,wd,ln+wd*.5+ey*2)}
  ctx.restore()}
function drawColumnAt(i,j){const k=i+j*W,v=solid[k]||(halfAt(k)?7:0);if(!drawColumnAt.in&&(v===7||v===4)&&!(v===7&&colAt&&colAt[k]>=0)&&!(v===4&&(solid[k-1]===4||solid[k-W]===4))){drawColumnAt.in=1;drawColumnAt(i,j);if(TLM)nesTall(()=>drawColumnAt(i,j),big?Y(j+2):Y(j+1));const h=wallH[k]||1.5,big=v===4;rimLight(big?i+1:i+.5,big?j+1.9:j+.9,h/2,X(i)-TS*.5,Y(j+1)-(h+1.5)*TS,(big?3:2)*TS,(h+(big?3:2.2))*TS,()=>drawColumnAt(i,j),{seen:faceSeen(big?i+1:i+.5,big?j+1:j)});drawColumnAt.in=0;return}if(v===7&&colAt&&colAt[k]>=0){const S=L1C[colAt[k]];if(i===S.x&&j===S.y+(S.dep||S.s)-1)drawSupport(S);return}if(v!==7&&v!==4)return;const h=wallH[k]||1.5,x=X(i),yb=Y(j)+TS;if(v===4&&(solid[k-1]===4||solid[k-W]===4))return;const big=v===4,cx=big?X(i+1):X(i+.5),base=big?Y(j+2)-TS*.15:yb-TS*.12,w=TS*(big?1.3:.62),H2=h*TS,a=behind(big?i+1:i+.5,big?j+2:j+1,h,big?1:.5),B=shadeAt(big?i+1:i+.5,big?j+2.2:j+1.2);
      ctx.globalAlpha=a;ctx.fillStyle='rgba(0,0,10,.45)';ctx.beginPath();ctx.ellipse(cx,base,w*.75,w*.25,0,0,6.283);ctx.fill();
      const g=ctx.createLinearGradient(cx-w/2,0,cx+w/2,0);g.addColorStop(0,'#121230');g.addColorStop(.35,'#30336e');g.addColorStop(.6,'#24275a');g.addColorStop(1,'#0c0c24');ctx.fillStyle=g;ctx.fillRect(cx-w/2,base-H2,w,H2);
      ctx.strokeStyle='rgba(10,12,40,.6)';ctx.lineWidth=1;ctx.beginPath();for(const f of[-.25,0,.25]){ctx.moveTo(cx+w*f,base-H2+TS*.3);ctx.lineTo(cx+w*f,base-TS*.3)}ctx.stroke();
      ctx.fillStyle='#282b66';ctx.fillRect(cx-w*.72,base-TS*.3,w*1.44,TS*.3);ctx.fillRect(cx-w*.72,base-H2,w*1.44,TS*.32);ctx.fillStyle='#6a70c0';ctx.fillRect(cx-w*.72,base-H2,w*1.44,Math.max(1,TS*.06));ctx.fillRect(cx-w*.72,base-TS*.3,w*1.44,Math.max(1,TS*.05));
      const shape=()=>{ctx.fillRect(cx-w/2,base-H2,w,H2);ctx.fillRect(cx-w*.72,base-TS*.3,w*1.44,TS*.3);ctx.fillRect(cx-w*.72,base-H2,w*1.44,TS*.32)};ctx.fillStyle=`rgba(0,1,6,${(1-B)})`;shape();ctx.fillStyle=`rgba(130,140,230,${Math.max(0,B-.22)*.55})`;ctx.fillRect(cx-w/2,base-H2+TS*.3,Math.max(1,TS*.05),H2-TS*.6);ctx.fillRect(cx+w/2-Math.max(1,TS*.05),base-H2+TS*.3,Math.max(1,TS*.05),H2-TS*.6);ctx.fillRect(cx-w*.72,base-H2,w*1.44,Math.max(1,TS*.06));{const px=big?i+1:i+.5,py=big?j+2.2:j+1.2,wL=warmAt(px-.4,py),wR=warmAt(px+.4,py),wm=Math.max(wL,wR);if(wm>.02){ctx.save();ctx.globalCompositeOperation=flameOp();const gx=ctx.createLinearGradient(cx-w*.75,0,cx+w*.75,0);gx.addColorStop(0,flameInk(Math.min(.32,wL*.2)));gx.addColorStop(1,flameInk(Math.min(.32,wR*.2)));ctx.fillStyle=gx;shape();ctx.restore();ctx.save();ctx.globalCompositeOperation=flameOp();ctx.fillStyle=flameInk(Math.min(.18,wm*.1));ctx.fillRect(cx-w*.72,base-TS*.3,w*1.44,TS*.3);ctx.restore()}}ctx.globalAlpha=1;}
// chipped wall edges, the same as the columns' nicked silhouettes: the odd texel knocked off a wall's open sides (wall ends, side-wall runs, doorway jambs).
// World-anchored per texel so they hold still; returned as holes for an even-odd clip, so nothing behind is erased.
function wallNicks(i,j,k,x,top,yb,face,h){const u=Math.max(1,Math.round(TS/16)),hs=n=>{let a=(n*2654435761)>>>0;a^=a>>>15;a=Math.imul(a,2246822519)>>>0;a^=a>>>13;return a/4294967296};let out=null;
  for(const s of[-1,1]){if(isWall(i+s,j))continue;const nb=k+s;let y0=top;
    if(doorMask&&doorMask[nb]){if(!face)continue;const cl=closets.find(c=>c.y0+3===j&&(nb===c.a+1+j*W||nb===c.a+2+j*W));
      if(cl)y0=yb-2.5*TS;else{const fy=top+TS,lh=Math.max(TS*.9,yb-fy-TS*clamp(h*.78,3.2,5.2));y0=fy+lh+TS*1.35}}
    const y1=face?yb:top+TS,n0=Math.ceil((yb-y1)/u),n1=Math.floor((yb-y0)/u)-1,ex=s<0?x:x+TS-u;
    for(let n=n0+1;n<n1;n++){const r=hs(i*7919+j*104729+n*31+(s>0?17:0)+(face?0:5003));if(r<.12){const t2=r<.04;(out||(out=[])).push([ex,yb-(n+(t2?2:1))*u,u,t2?u*2:u]);n+=t2?2:1}}}
  return out}
// the column pieces: one per style, all drawn by drawSupport0 above (placed by placeSupports)
piece('column_fluted',{kind:'column',style:'fluted',label:"Column (fluted)",studio:['column_fluted','col_gallery'],drawnBy:'drawSupport0'});
piece('column_pier',{kind:'column',style:'pier',label:"Column (pier)",studio:['column_pier'],drawnBy:'drawSupport0'});
piece('column_pilaster',{kind:'column',style:'pilaster',label:"Column (pilaster)",studio:['column_pilaster','col_wall','col_side'],drawnBy:'drawSupport0'});
