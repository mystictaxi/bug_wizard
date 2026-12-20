// CRYPT WALL: the flooded crypt's own wall set (owner, Dec 10). Older than the castle's ashlar above it: small rubble-coursed blocks in
// courses of uneven height, worn round at the corners, chipped, cracked, stained by the vault weeping down them; algae climbs the face
// from the waterline, thick at the water and thinning upward in a ragged edge, with the odd tendril up a joint. Used for every wall face
// and the wall-end piers in the crypt (wallTexCol and the pier's pattern take CRYWT; cryptFoot is drawn on each face before shadeWall,
// so it takes the walls' own light and veil, as the approach's plinth does). Matches the castle's palette: muted navy stone, black joints.
let CRYWT=null;
function buildCryptWallTex(){const S=64,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S),D=id.data,MK=new Uint8Array(S*S);
  let h=8675309;const rn=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)/4294967296;
  const own=new Int16Array(S*S).fill(-1),B=[],CH=[9,7,10,6,8,8,9,7];let y0=0;
  for(const ch of CH){let x=Math.floor(rn()*16),left=S;while(left>0){let w=Math.min(left,10+Math.floor(rn()*12));if(left-w<8)w=left;const o=B.length;
      B.push({t:(rn()-.5)*7,g:rn()<.3?3:0,chip:rn()<.45,cx:Math.floor(rn()*Math.max(1,w-4))+2,cy:Math.floor(rn()*Math.max(1,ch-3))+1,crack:rn()<.22,st:rn()<.3?Math.floor(rn()*w):-1,round:rn()<.7});
      for(let yy=0;yy<ch;yy++)for(let xx=0;xx<w;xx++)own[((x+xx)%S)+(y0+yy)*S]=o;x+=w;left-=w}y0+=ch}
  const at=(x,y)=>own[((x+S)%S)+((y+S)%S)*S];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=at(x,y),T=B[o];let r=17+T.t,gg=21+T.t+T.g,b=60+T.t*1.5;/* the castle's own stone tone: old by its shape and wear, not by being darker */
    const eR=at(x+1,y)!==o,eB=at(x,y+1)!==o,eL=at(x-1,y)!==o,eT=at(x,y-1)!==o;
    if(eB||eR){r=4;gg=5;b=16;MK[x+y*S]=1}
    else if(T.round&&((eT||at(x,y-1)!==o)&&(eL||at(x-1,y)!==o))){r=4;gg=5;b=16;MK[x+y*S]=1}/* worn round at the corner */
    else if(eT){r+=12;gg+=15;b+=38}else if(eL){r+=6;gg+=8;b+=20}
    const q=(x+y*S)*4;D[q]=r;D[q+1]=gg;D[q+2]=b;D[q+3]=255}
  // age: chips knocked out of the edges, hairline cracks, dark streaks where the vault has wept down the stone
  for(let o=0;o<B.length;o++){const T=B[o];let x0=-1,y0b=-1;for(let q=0;q<S*S;q++)if(own[q]===o){x0=q%S;y0b=(q/S)|0;break}if(x0<0)continue;
    const px=(x,y,v,m)=>{const xx=((x%S)+S)%S,yy=((y%S)+S)%S;if(own[xx+yy*S]!==o)return;const q=(xx+yy*S)*4;D[q]=v[0];D[q+1]=v[1];D[q+2]=v[2];if(m)MK[xx+yy*S]=1};
    if(T.chip){for(let a=0;a<3;a++)for(let b2=0;b2<2;b2++)px(x0+T.cx+a,y0b+b2,a===0||b2===1?[4,5,16]:[12,15,42],a===0||b2===1)}
    if(T.crack){let cx=x0+T.cx,cy=y0b;for(let m=0;m<9;m++){px(cx,cy,[3,4,12],1);if(rn()<.65)cy++;else cx+=rn()<.5?1:-1}}
    if(T.st>=0){const len=4+Math.floor(rn()*10);for(let m=0;m<len;m++)px(x0+T.st,y0b+1+m,[12,15,42],0)}}
  if(!NESA)chipTex(D,S,MK,8675);g.putImageData(id,0,0);CRYWT=c}
function cryWallTex(){if(!CRYWT)buildCryptWallTex();return CRYWT}
// algae up the face from the waterline: a ragged band, densest at the water, thinning upward through a dither; now and then a tendril up a joint.
// R(a,b,w,h,col) draws in art px from the face's foot (b negative = up). Anchored to the world column (gx), so it never swims as you walk.
const CRY_ALG=['#0e260c','#103010','#1e4a1e','#2a5a28'];
function cryAlgaeRun(R,gx0,w,maxUp,sd){const hh=(a,q)=>((((a+7)*2654435761)^((q+sd)*40503))>>>0)%1000/1000,H2=(a,b,q)=>hh(a*131+b*977,q);
  /* messy (owner): a ragged mat whose edge jumps column to column, torn gaps in it, mixed shades, blotches and runs climbing the stone above it */
  for(let a=0;a<w;a++){const gx=gx0+a,n=Math.sin(gx*.29+sd)*.55+Math.sin(gx*.11+sd*1.7)*.45,blob=Math.max(0,Math.sin(gx*.07+sd*.6))**3*6;
    let up=Math.round(11+(n+1)*4+blob*1.6+(hh(gx,8)-.5)*7);if(hh(gx,9)<.08)up=Math.round(up*.45)/* a torn gap */;up=Math.min(maxUp,Math.max(2,up));
    for(let b=1;b<=up;b++){const f=b/up,r=H2(gx,b,10);if(f>.5&&r<(f-.5)*1.3)continue;/* the mat frays out upward, unevenly */if(b>2&&r>.96)continue/* a hole */;
      const c=b<=1?0:r<.18?0:f<.45?(r<.6?1:2):f<.8?(r<.35?1:r<.85?2:3):(r<.5?2:3);R(a,-b,1,1,CRY_ALG[c])}
    if(hh(gx,5)<.12){/* a run up a joint, 1 or 2 px wide, frayed */const l=4+Math.floor(hh(gx,6)*10),b0=up,ww=hh(gx,7)<.5?2:1;for(let b=1;b<=l&&b0+b<=maxUp;b++)if(H2(gx,b,11)>.15)R(a,-(b0+b),ww,1,b>l-2?CRY_ALG[3]:H2(gx,b,12)<.5?CRY_ALG[1]:CRY_ALG[2])}}
  /* blotches on the stone above the mat, thinning with height: small rough clumps, here and there a drip trailing down from one */
  for(let q=0;q<5;q++){const qa=hh(gx0+q*7,20+q);if(qa>.55)continue;const ax=Math.floor(hh(gx0,30+q)*(w-2)),ay=14+Math.floor(hh(gx0,40+q)**1.5*Math.max(1,maxUp-16));if(ay>=maxUp-1)continue;
    const bw=2+Math.floor(hh(gx0,50+q)*3),bh=1+Math.floor(hh(gx0,60+q)*2);for(let yy=0;yy<bh;yy++)for(let xx=0;xx<bw;xx++)if(H2(gx0+ax+xx,yy,70+q)>.25)R(ax+xx,-(ay+yy),1,1,H2(gx0+ax+xx,yy,80+q)<.4?CRY_ALG[1]:CRY_ALG[2]);
    if(hh(gx0,90+q)<.5){const dl=2+Math.floor(hh(gx0,95+q)*4);for(let d=1;d<=dl;d++)R(ax+Math.floor(bw/2),-(ay-d),1,1,CRY_ALG[1])}}}
/* the abbey's front, outside (top of the forest): the same algae up its walls as on its doors and inside */
const AB_ALG=new Map();/* painted once a column, then stamped */
function abbeyAlgae(i,x,yb,fh){const u=Math.max(1,Math.round(TS/16)),up=Math.max(2,Math.floor(fh/u)-2),key=i+'|'+up+'|'+u;let c=AB_ALG.get(key);
  if(!c){c=document.createElement('canvas');c.width=24*u;c.height=(up+4)*u;const g=c.getContext('2d'),R=(a,b,w,h,col)=>{g.fillStyle=col;g.fillRect(a*u,(up+2+b)*u,Math.max(1,w)*u,Math.max(1,h)*u)};cryAlgaeRun(R,i*16,16,up,47);if(AB_ALG.size>400)AB_ALG.clear();AB_ALG.set(key,c)}
  ctx.drawImage(c,Math.round(x),Math.round(yb)-(up+2)*u)}
/* a wall face's pixel work (algae, grime) painted once per column and height, then stamped: painted a pixel at a time every frame it was the abbey's
   biggest cost after the water. The stamp lands where the pixels did (whole-pixel steps from the rounded corner) */
const CRY_STAMP=new Map();
function cryStamp(kind,i,up,u,paint,x,yb){const key=kind+'|'+i+'|'+up+'|'+u;let c=CRY_STAMP.get(key);
  if(!c){c=document.createElement('canvas');c.width=20*u;c.height=(up+4)*u;const g=c.getContext('2d');paint((a,b,w,h,col)=>{g.fillStyle=col;g.fillRect(a*u,(up+2+b)*u,Math.max(1,Math.round(w*u)),Math.max(1,Math.round(h*u)))});if(CRY_STAMP.size>600)CRY_STAMP.clear();CRY_STAMP.set(key,c)}
  ctx.drawImage(c,Math.round(x),Math.round(yb)-(up+2)*u)}
function cryptFoot(i,j,k,x,yb,fh){const u=Math.max(1,Math.round(TS/16));
  /* damp: the stone darkens two tiles up from the water */{const g=ctx.createLinearGradient(0,yb-u*32,0,yb);g.addColorStop(0,'rgba(2,6,10,0)');g.addColorStop(1,'rgba(2,6,10,.35)');ctx.fillStyle=g;ctx.fillRect(x,Math.max(yb-u*32,yb-fh),TS,Math.min(u*32,fh))}
  {const up=Math.max(2,Math.floor(fh/u)-2);cryStamp('f',i,up,u,R=>cryAlgaeRun(R,i*16,16,up,31),x,yb)}}
// the head's maze, past the false wall: older, fouler than the abbey: the stone darkened and filmed with slime, black runs weeping down from the
// vault in streaks, fungus and mould in rough blotches, the algae climbing twice as high and greener-black. Drawn on each maze face after cryptFoot.
const CRY_GRIME=['#07080a','#0c0f0c','#141a10','#1a2414','#22301a'];
function cryptMazeWall(i,j){if(L1.mzY==null){const c=(L1.regions||[]).find(q=>q.id==='ab_choir');L1.mzY=c?c.rects[0][1]:-1}if(j+1>=L1.mzY)return false;/* north of the choir: the maze */const k=i+(j+1)*W;return!(L1.abMask&&L1.abMask[k]>=0)}
function cryptGrime(i,j,k,x,yb,fh){const u=Math.max(1,Math.round(TS/16)),up=Math.max(2,Math.floor(fh/u)-1);
  /* the whole face filmed and dingy */ctx.fillStyle='rgba(6,10,4,.38)';ctx.fillRect(x,yb-fh,TS,fh);cryStamp('g',i,up,u,R=>cryGrimeArt(R,i,up),x,yb)}
function cryGrimeArt(R,i,up){const hh=(a,q)=>((((a+13)*2654435761)^((q+77)*40503))>>>0)%1000/1000,gx0=i*16;
  /* black runs weeping down from the vault: some long, some short, a few two wide, beaded where they pool on a course */
  for(let a=0;a<16;a++){const gx=gx0+a,r=hh(gx,1);if(r>.32)continue;const len=Math.floor((.25+hh(gx,2)*.75)*up),w2=hh(gx,3)<.25?2:1;
    for(let b=0;b<len;b++){if(hh(gx*7+b,4)<.08)continue;R(a,-up+b,w2,1,b>len-3?CRY_GRIME[2]:hh(gx+b,5)<.5?CRY_GRIME[0]:CRY_GRIME[1])}if(len>4)R(a-(w2>1?0:0),-up+len,w2+1,1,CRY_GRIME[1])}
  /* mould and fungus in rough clumps on the stone, darker at their middle */
  for(let q=0;q<4;q++){if(hh(gx0+q*11,20+q)>.6)continue;const bw=3+Math.floor(hh(gx0,30+q)*4),bh=2+Math.floor(hh(gx0,40+q)*3),ax=Math.floor(hh(gx0,50+q)*(16-bw)),ay=6+Math.floor(hh(gx0,60+q)*Math.max(1,up-10));
    for(let yy=0;yy<bh;yy++)for(let xx=0;xx<bw;xx++){const e=(xx===0||xx===bw-1)+(yy===0||yy===bh-1);if(e===2||hh(gx0+ax+xx,yy+70+q)<.2)continue;R(ax+xx,-(ay+yy),1,1,e?CRY_GRIME[3]:hh(gx0+xx,yy+80)<.5?CRY_GRIME[4]:CRY_GRIME[2])}}
  /* and the algae twice as high as in the abbey, mat-dark */cryAlgaeRun(R,gx0,16,Math.min(up,40),57)}
piece('crypt_wall',{kind:'terrain',label:'Monastery wall (aged; algae up from the water)',studio:['crypt_wall'],drawnBy:'drawWalls (src/render/walls.js) with the crypt texture and cryptFoot (src/props/wall/crypt_wall.js); the wall-end piers in drawSupport0'});
