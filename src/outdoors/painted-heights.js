// PAINTED MAPS' HEIGHTS (the map editor's Height brush and Ramp tool): layer h, per tile level 0..5 (+10 where a ramp is painted). Built into the
// shared ledge grid (LDG, src/world/ledges.js) the forest's terraces use, so walking, hopping off a lip, bugs on a face, the tilted view's real
// heights and the bot all come with it. Where the ground drops going south (toward the camera) the drop's rock face stands on the lower ground,
// one row per level, drawn by the ledges' own art (stacked taller for a bigger drop, tapering at its ends); every other edge (the sides, the
// north lip) is a ragged crag line on the floor. A ramp is a way up a one-level step: painted over the face (or its lip), it opens that column.
const PMH={lip:2/* art px of the crag line on a side or north edge */};
const pmLv=(G,k)=>{const v=G.pL&&G.pL.h?G.pL.h[k]:0;return v%10},pmRampAt=(G,k)=>G.pL&&G.pL.h&&G.pL.h[k]>=10;
function pmHasH(G){const A=G.pL&&G.pL.h;if(!A)return false;for(let k=0;k<A.length;k++)if(A[k]%10)return true;return false}
function pmLedges(G,rx,ry,rw,rh,mark){const E=new Uint8Array(N),F=new Uint8Array(N),FH=new Uint8Array(N),RP=new Uint8Array(N),runs=[],ramps=[],cols=[];
  for(let k=0;k<N;k++)E[k]=pmLv(G,k);
  // each south drop, a column at a time: its lip row, the face's height (the drop, cut short where the lower ground changes level again), a ramp
  for(let x=rx;x<rx+rw;x++)for(let y=ry;y<ry+rh-1;y++){const a=E[x+y*W],b=E[x+(y+1)*W];if(a<=b)continue;let h=0;while(h<a-b&&y+1+h<ry+rh&&E[x+(y+1+h)*W]===b)h++;if(!h)continue;
    let rp=0;for(let r=0;r<=h;r++)if(pmRampAt(G,x+(y+r)*W))rp=1;if(rp&&a-b>1)rp=0/* a ramp climbs one level: chain them for more */;
    for(let r=1;r<=h;r++){const k=x+(y+r)*W;F[k]=r;FH[k]=h;if(rp)RP[k]=1}cols.push({x,l:y,h,rp})}
  // the faces: neighbouring columns of the same height whose lips step no more rows than the face is tall become one run (one piece of art)
  cols.sort((p,q)=>p.x-q.x||p.l-q.l);let prev=[],cur=[],cx=null;
  for(const C of cols){if(C.x!==cx){prev=cx===C.x-1?cur:[];cur=[];cx=C.x}const i=prev.findIndex(o=>o.h===C.h&&Math.abs(o.L[o.L.length-1]-C.l)<=C.h);let R;
    if(i>=0){R=prev[i];prev.splice(i,1)}else{R={x0:C.x,x1:C.x,L:[],rpA:[],h:C.h,sd:((C.x*7919+C.l*104729+C.h)>>>0)+1};runs.push(R)}R.x1=C.x;R.L.push(C.l);R.rpA.push(C.rp);cur.push(R)}
  for(const R of runs){R.rp=Uint8Array.from(R.rpA);delete R.rpA;const n=R.x1-R.x0+1;
    for(let c=0;c<n;)if(R.rp[c]){let e=c;while(e+1<n&&R.rp[e+1])e++;ramps.push({x0:R.x0+c,x1:R.x0+e,h:R.h,kind:1,y:R.L[c],sd:R.sd+c});c=e+1}else c++;
    // the art slopes the face down into a ramp's gap: where it shows less than half its height the way is open there too (as ldgGen)
    if(R.rp.some(v=>v)){const fh=R.h*16,TP=Math.round(12+fh*.4);for(let c=0;c<n;c++){if(R.rp[c])continue;let best=1e9,gw=0;for(let g=0;g<n;g++){if(!R.rp[g])continue;const d=g<c?(c*16+8)-(g*16+15):(g*16)-(c*16+8);if(d<best){best=d;let a0=g,a1=g;while(a0>0&&R.rp[a0-1])a0--;while(a1<n-1&&R.rp[a1+1])a1++;gw=(a1-a0+1)*16}}if(best>=1e9)continue;
      const TI=Math.max(0,Math.min(TP*1.6,(gw-48)/2)),TO=TP*1.5+(TP*1.6-TI)*.6,u=Math.max(0,Math.min(1,(best-1+TI)/(TI+TO))),hf=u*u*(3-2*u);if(hf<.5){const x=R.x0+c;for(let r=1;r<=R.h;r++)RP[x+(R.L[c]+r)*W]=3}}}
    // under the wood's creep the rock isn't drawn, so it doesn't stop you either
    if(G.creep)for(let c=0;c<n;c++){const x=R.x0+c,l=R.L[c];let cv=0;for(let y=l;y<=l+R.h+1;y++)if(G.creep[x+y*W])cv=1;if(cv)for(let r=1;r<=R.h;r++)RP[x+(l+r)*W]=RP[x+(l+r)*W]||3}
    // nothing straddles it: no tree, pond or stone on the lip, the face or its foot; no tall grass on the rock
    for(let c=0;c<n;c++){const x=R.x0+c,l=R.L[c];mark(x,l-1,1,R.h+3,0);for(let r=1;r<=R.h;r++)G.grass[x+(l+r)*W]=0}}
  // the other edges (the sides and the north lip): nothing stands across them either
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(F[k])continue;for(const d of[1,-1,-W])if(E[k+d]!==E[k]&&!F[k+d]){mark(x,y,1,1,0);break}}
  LDG={E,F,FH,RP,runs,ramps}}
// the crag line on the floor along every edge that isn't a south face: dark rock a couple of art px wide on the higher side, its top lit, ragged
function pmEdgeDraw(i0,i1,j0,j1){if(!LDG||!gard||!gard.pz||!LDG.runs)return;const E=LDG.E,F=LDG.F,u=Math.max(1,Math.round(TS/16)),C=LDG_GC;
  for(let j=Math.max(1,j0);j<=Math.min(H-2,j1);j++)for(let i=Math.max(1,i0);i<=Math.min(W-2,i1);i++){const k=i+j*W;if(F[k])continue;const e=E[k],x=X(i),y=Y(j);
    for(const[d,sx,sy]of[[-1,0,0],[1,15,0],[-W,0,0]]){const q=k+d;if(E[q]>=e||F[q])continue;/* the lower ground is across this edge: the line on this (higher) side */
      for(let t=0;t<16;t++){const r=Math.sin((i*16+t)*.9+j*3.1)*Math.sin((j*16+t)*.37+i)*1.2,wd=PMH.lip+(r>.5?1:0),px=d===-W?x+t*u:x+(d<0?0:(16-wd)*u),py=d===-W?y:y+t*u;
        ctx.fillStyle=C[0];if(d===-W)ctx.fillRect(px,py,u,wd*u);else ctx.fillRect(px,py,wd*u,u);ctx.fillStyle=C[3];if(d===-W)ctx.fillRect(px,py+wd*u,u,u);else ctx.fillRect(d<0?px+wd*u:px-u,py,u,u)}}}}
// his own cliff face (paint.assets.cliff, a PNG repeating across the face): laid over the ledge art's rock, keeping its outline and taper
function pmCliffSkin(R,c,y0){const G=gard,A=G&&G.pz&&G.pm&&G.pm.assets,I=A&&A.cliff&&pmImg(A.cliff);if(!I)return;const g=c.getContext('2d'),w=I.naturalWidth,h=I.naturalHeight,n=R.x1-R.x0+1;g.save();g.globalCompositeOperation='source-atop';g.imageSmoothingEnabled=false;
  for(let ci=0;ci<n;ci++){const top=(R.L[ci]+1)*16-y0,bot=top+R.h*16+2,wx=(R.x0+ci)*16;g.save();g.beginPath();g.rect(ci*16,top,16,bot-top);g.clip();for(let yy=top;yy<bot;yy+=h){const ox=-(wx%w);for(let xx=ci*16+ox;xx<ci*16+16;xx+=w)g.drawImage(I,xx,yy)}g.restore()}g.restore()}
