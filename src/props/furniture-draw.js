// furniture sprites: a furniture tile's art (fillRects only) is recorded once and replayed as two images, the body and its rim-light mask; the mask takes
// this frame's light as its alpha, so the lighting stays live. A tile whose record differs at two times (candles, flies, embers) is drawn live every frame;
// so is a chair being pushed or a door burning. Any change to the furniture, feast or lit hearths (furnG) rebuilds them.
let FRIM=null;const FSPR=new Map(),FREC={fillStyle:'',ops:null,fillRect(x,y,w,h){this.ops.push(x,y,w,h,TBLI&&this.fillStyle!=='rim'?'@'+this.fillStyle:this.fillStyle)}};/* '@': a thing on a table (kept apart for the NES furniture mask) */
function furnG(){if(furnG.fn===draw.fn&&furnG.f===furn)return furnG.g;let h=0;for(let k=0;k<N;k++)if(furn[k])h=(Math.imul(h,31)+k*7+furn[k])|0;
  if(feast)for(let k=0;k<N;k++)if(feast[k])h=(Math.imul(h,31)+k+feast[k]*131)|0;for(const q of hearths)h=(h*3+(q.lit?1:0))|0;furnG.fn=draw.fn;furnG.f=furn;return furnG.g=h}
function furnRec(i,j,k,dt){const sc=ctx,st=t;FREC.ops=[];FREC.fillStyle='';ctx=FREC;FRIM='rim';t+=dt;try{drawFurnBase0(0,0,i,j,k)}finally{ctx=sc;t=st;FRIM=null}return FREC.ops}
function drawFurnBase(x,y,i,j,k){if(FSH.f===furn&&FSH.px&&(FSH.px[k]||FSH.py[k])){const u=Math.max(1,Math.round(TS/16));x+=Math.round(FSH.px[k])*u;y+=Math.round(FSH.py[k])*u}/* nudged off its tile (furniture-shove.js) */if((chairMv.size&&chairMv.has(k))||(fburn&&fburn[k]>0))return drawFurnBase0(x,y,i,j,k);
  const key=TS+'|'+dpr+'|'+furnG()+'|'+solid[k]+(STUDIO?'|'+STUDIO.anim:'');let e=FSPR.get(k);
  if(!e||e.key!==key){e={key};FSPR.set(k,e);const A=furnRec(i,j,k,0),A2=furnRec(i,j,k,1.37);
    if(A.length!==A2.length||A.some((v,q)=>v!==A2[q]))e.anim=1;
    else{const S=1/dpr;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let q=0;q<A.length;q+=5){const a=A[q],b=A[q+1],w=A[q+2],h=A[q+3];if(!w||!h)continue;
        x0=Math.min(x0,a,a+w);x1=Math.max(x1,a,a+w);y0=Math.min(y0,b,b+h);y1=Math.max(y1,b,b+h)}
      if(x1<x0)e.empty=1;else{x0=Math.floor(x0/S)*S;y0=Math.floor(y0/S)*S;const cw=Math.ceil((x1-x0)*dpr),ch=Math.ceil((y1-y0)*dpr),
        mk=()=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,-x0*dpr,-y0*dpr);return [c,g]},[cb,gb]=mk(),[cr,gr]=mk(),[ck,gk]=NESA?mk():[null,null];let rim=0,gm=null,cm=null;
        for(let q=0;q<A.length;q+=5){const st=A[q+4];if(st==='rim'){rim=1;gr.globalCompositeOperation='source-over';gr.fillStyle='rgb(150,190,255)';gr.fillRect(A[q],A[q+1],A[q+2],A[q+3])}
          else{const it=st[0]==='@',s2=it?st.slice(1):st;if(it&&NESA){if(!gm)[cm,gm]=mk();gm.fillStyle='#f00';gm.fillRect(A[q],A[q+1],A[q+2],A[q+3])}else if(gm){gm.clearRect(A[q],A[q+1],A[q+2],A[q+3])}gb.fillStyle=s2;gb.fillRect(A[q],A[q+1],A[q+2],A[q+3]);if(gk&&s2!=='#000000'){gk.fillStyle=s2;gk.fillRect(A[q],A[q+1],A[q+2],A[q+3])}/* the furniture mask leaves the drawn black out: the palette pass outlines it once */if(rim){gr.globalCompositeOperation='destination-out';gr.fillStyle=s2;gr.fillRect(A[q],A[q+1],A[q+2],A[q+3])}}}
        Object.assign(e,{b:cb,k:ck,r:rim?cr:null,m:cm,x0,y0,w:cw/dpr,h:ch/dpr})}}}
  if(e.anim)return drawFurnBase0(x,y,i,j,k);if(e.empty)return;
  const xs=Math.round(Math.round(x)*dpr)/dpr,ys=Math.round(Math.round(y)*dpr)/dpr,sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(FMK&&ctx===FMK.g&&e.k?e.k:e.b,xs+e.x0,ys+e.y0,e.w,e.h);if(e.m&&FMK&&ctx===FMK.g)ctx.drawImage(e.m,xs+e.x0,ys+e.y0,e.w,e.h);
  if(e.r){const B=shadeAt(i+.5,j+.5),ga=ctx.globalAlpha;ctx.globalAlpha=ga*+(.07+.8*Math.max(0,B-.25)).toFixed(2);ctx.drawImage(e.r,xs+e.x0,ys+e.y0,e.w,e.h);ctx.globalAlpha=ga}ctx.imageSmoothingEnabled=sm}
// the flood: a prop standing in the monastery's water goes under it at the player's own waterline (8 art px up from where it meets the
// floor, the depth he wades at), the part below hidden in the murk, as his legs are. front: the screen y where its footprint's south edge meets the floor
const WET_CUT=8,WET_MURK=0;
/* algae on the flooded furniture: the water's scum (the same mat that climbs the walls, in the water's colours) laid over whatever the piece is,
   thick at the waterline and fraying upward, only on its own pixels: the piece is drawn into a scratch canvas, the mat painted over it source-atop,
   then the lot stamped. The mat is one long strip, world-locked, so it never swims */
const ALG_STRIP=new Map(),ALG_OC={c:null};
function algStrip(u,mk){const ky=u+(mk?'m':'');let c=ALG_STRIP.get(ky);if(c)return c;const Wd=512,Hh=40;c=document.createElement('canvas');c.width=Wd*u;c.height=Hh*u;const g=c.getContext('2d');
  cryAlgaeRun((a,b,w,h,col)=>{g.fillStyle=mk?'#f00'/* the palette's furniture mask: marked apart, keeps the algae's own colours */:col;g.fillRect(a*u,(Hh+b)*u,Math.max(1,w)*u,Math.max(1,h)*u)},0,Wd,5,73);ALG_STRIP.set(ky,c);return c}
function wetAlgae(k,L,fn,wt,ht){wt=wt||3;ht=ht||5;/* the box it's drawn in: wt tiles across from the tile west of k, ht tall (a wide cover, the altar, passes its own) */const mk=typeof FMK!=='undefined'&&FMK&&ctx===FMK.g,T=ctx.getTransform(),u=Math.max(1,Math.round(TS/16)),i=k%W,sx=X(i)-TS,sy=L-ht*TS,dx=Math.floor(T.a*sx+T.e),dy=Math.floor(T.d*sy+T.f),dw=Math.ceil(T.a*wt*TS)+2,dh=Math.ceil(T.d*(ht*TS+2*u))+2;
  const C=ALG_OC.c||(ALG_OC.c=document.createElement('canvas'));if(C.width<dw)C.width=dw;if(C.height<dh)C.height=dh;const g=C.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,dw,dh);
  g.setTransform(T.a,T.b,T.c,T.d,T.e-dx,T.f-dy);const sv=ctx;ctx=g;try{fn()}finally{ctx=sv}
  const S=algStrip(u,mk),SW=Math.min(512,wt*16),sxa=((((i-1)*16)%(512-SW+16))+(512-SW+16))%(512-SW+16);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.imageSmoothingEnabled=false;
  g.drawImage(S,sxa*u,0,SW*u,40*u,Math.round(T.a*(X(i)-TS)+T.e)-dx,Math.round(T.d*(L-40*u)+T.f)-dy,Math.round(T.a*SW*u),Math.round(T.d*40*u));g.globalCompositeOperation='source-over';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(C,0,0,dw,dh,dx,dy,dw,dh);ctx.restore()}
function wetDraw(k,front,fn,murk,bare,wt,ht){if(!((CRM||INM)&&CRY&&CRY.d[k])||STUDIO)return fn();const u=Math.max(1,Math.round(TS/16)),L=Math.round(front-WET_CUT*u),ga=ctx.globalAlpha;
  ctx.save();ctx.beginPath();ctx.rect(-1e5,-1e5,2e5,L+1e5);ctx.clip();try{if(bare)fn();else wetAlgae(k,L,fn,wt,ht)}finally{ctx.restore()}
  if(murk!==false&&WET_MURK>0){ctx.save();ctx.beginPath();ctx.rect(-1e5,L,2e5,1e5);ctx.clip();ctx.globalAlpha=ga*WET_MURK;try{fn()}finally{ctx.restore();ctx.globalAlpha=ga}}}
function drawFurn(x,y,i,j,k){let fr=y+TS;{const f0=furn[k];if(f0===FT.TABLE||f0===FT.BIER||f0===FT.PEW&&(fdir[k]&1)){/* a long table, a bier: one piece, the water cuts it at the front of its last row, not at each tile's */let n=1;while(n<12&&furn[k+n*W]===f0)n++;fr=y+TS*n}}wetDraw(k,fr,()=>drawFurnBase(x,y,i,j,k));if(NESA&&FMK&&furn[k]&&furn[k]!==FT.RUBBLE&&!(fburn&&fburn[k]>0)){const sv=ctx,T=ctx.getTransform();ctx=FMK.g;ctx.save();ctx.setTransform(T);ctx.globalAlpha=1;try{wetDraw(k,fr,()=>drawFurnBase(x,y,i,j,k),false)}finally{ctx.restore();ctx=sv}FMK.any=1}if(!fcaught||!fcaught[k]||!furn[k])return;const u=Math.max(1,Math.round(TS/16)),tb=furn[k]===FT.TABLE,oy=(daisLift&&daisLift[k]?-daisLift[k]*TS:0)-(tb?4*u:0),h=(k*2654435761)>>>0,
  P=(a,b,w,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x+a*u),Math.round(y+oy+b*u),Math.round(w*u),Math.round(hh*u))};
  for(let q=0;q<4;q++){const a=1+((h>>>(q*5))%11),b=2+((h>>>(q*5+3))%7),w=3+((h>>>(q*3+1))&3);P(a,b,w,2,'rgba(8,5,8,.55)');P(a+1,b-1,w-2,1,'rgba(8,5,8,.4)')}
  for(let q=0;q<5;q++){const a=2+((h>>>(q*4+2))%12),b=3+((h>>>(q*4+7))%6),pl=Math.sin(t*(2.5+q*.7)+q*1.9+(h%13));if(pl>-.2)P(a,b,1,1,pl>.55?'#ff9a40':pl>.15?'#d0602a':'#7a2e1c')}}
function drawFurnBase0(x,y,i,j,k){if(daisLift&&daisLift[k])y-=daisLift[k]*TS;if(chairMv.size&&chairMv.has(k)){const m=chairMv.get(k),q=Math.max(0,m.t)/(m.d||.14);x-=m.dx*TS*q;y-=m.dy*TS*q}const u=Math.max(1,Math.round(TS/16)),f=furn[k],R2=(a,b,w,h,c)=>{if((c==='#000000'||c==='#000')&&NESA&&FMK&&ctx===FMK.g)return;/* the palette pass outlines the furniture mask in black: a drawn outline left in the mask got a second one round it */ctx.fillStyle=MU(c);ctx.fillRect(Math.round(x+a*u),Math.round(y+b*u),Math.round(w*u),Math.round(h*u))},
  B0=f===FT.RUBBLE?drawRubble(x,y,i,j,k,u):0,B=shadeAt(i+.5,j+.5),rim=FRIM||`rgba(150,190,255,${(.07+.8*Math.max(0,B-.25)).toFixed(2)})`,same=d=>furn[k+d]===f,w=same(-1),e=same(1),xa=w?0:1,xb=e?16:15,hs=(fseedOf(k)*2654435761)>>>0,
    // projection (TOP_DEPTH): a footprint shows at its real depth, lifted by its height above the floor; a round one is a circle
    disc=(cx,cy,r,c)=>{for(let q=-r;q<r;q++){const hw=Math.round(Math.sqrt(Math.max(0,r*r-(q+.5)**2)));if(hw>0)R2(cx-hw,cy+q,hw*2,1,c)}},
    arcF=(cx,cy,r,c)=>{for(let q=-r;q<r;q++){const dy=Math.round(Math.sqrt(Math.max(0,r*r-(q+.5)**2)));R2(cx+q,cy+dy-1,1,1,c)}};
  // tables stand 10 art px (75 cm) high, against the player's 23 (design bible: Scale): drawn 4 px up from their old 6 px, legs carried down to the floor
  if(f===FT.TABLE||f===FT.STABLE){const TL=4,st=f===FT.STABLE,c=st?STD:WD;if(!same(W)){if(!w)R2(1,16-TL,st?3:2,TL,c);if(!e)R2(st?12:13,16-TL,st?3:2,TL,c)}y-=TL*u} /* kept here: R2 above must see the lifted y */
  // each furniture type's art is its piece's art (src/props/furniture/<id>.js, PIECES in src/pieces.js)
  const A=(FURN_ART||pieceArt())[f];if(A)return A(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF)}
function drawBurn(x,y,k){if(!fburn||fburn[k]<=0)return;const u=Math.max(1,Math.round(TS/16));ctx.fillStyle=`rgba(0,0,0,${Math.min(.7,(1-fburn[k]/6)*.8).toFixed(2)})`;ctx.fillRect(x,y,TS,TS)}
