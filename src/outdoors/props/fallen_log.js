// FALLEN LOG (forest): an old trunk lying east-west, gone soft. Same bark as the standing trees (GBARK, the moon high in the north-west lights its top
// and north-west), drawn per pixel with a depth buffer like the boulders: the cylinder at real depth (Projection: round things round: its cross-section
// is a circle, so it shows a top as deep as it is high), bark ridges running along it, the west end broken off ragged, the east end split into splinters,
// a snapped bough stub, beetle bore holes, moss thick on top (gMoss). East and west faces only as edges. About 0.9-1.1 m through (Scale: 12-14 art px).
// Solid (an invisible blocker over its footprint), in the depth pass at its row, contact shadow and moon shadow (gardenProps), rim and light via gProp.
function gLogArt(Lg){if(Lg.art)return Lg.art;const rn=gRng(Lg.sd),L=Lg.w*16-3,R=6+rn()*1.2,fd=16,W0=L+18,H0=Math.ceil(fd+R*2+18),x0=9,cy=H0-6-fd/2,N=W0*H0;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const Z=new Float32Array(N).fill(-1e9),V=new Float32Array(N),K=new Uint8Array(N),F=new Float32Array(N);
  const Lx=-.66,Ly=-.36,Lz=.66,put=(x,y,dep,v,k,f)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;if(dep<=Z[q])return;Z[q]=dep;V[q]=v;K[q]=k;F[q]=f||0};
  const ph=rn()*6,nf=7+Math.floor(rn()*3),tap=.12+rn()*.1,sag=(rn()-.5)*1.5;
  const brkW=a=>Math.max(0,(gVN(a*2.6+3,ph,Lg.sd)-.25)*9+Math.max(0,Math.cos(a))*2),brkE=a=>{const s=Math.pow(Math.max(0,Math.sin(a*4+ph)),4);return 9-s*9+gVN(a*3,ph,Lg.sd+3)*3}// the west end broken ragged, the east end in splinters
  for(let x=0;x<=L;x+=.5){const t=x/L,rx=R*(1-tap*t)*(1+.05*Math.sin(t*9+ph));// thinner toward the crown end (east)
    for(let a=-Math.PI;a<Math.PI;a+=.6/R){if(x<brkW(a)||x>L-brkE(a))continue;const fur=Math.pow(Math.abs(Math.sin(a*nf+gVN(x*.05,0,Lg.sd)*.9)),6)/* ridges run the log's length, wandering only a little */,r=rx*(1-.08*fur),y=Math.sin(a)*r,z=rx+Math.cos(a)*r+sag*Math.sin(t*Math.PI);
      const ny=Math.sin(a),nz=Math.cos(a),v=Math.max(0,Ly*ny+Lz*nz)*.95+.22+Lx*0;put(x0+x,cy+y-z,y,v,1,fur)}}
  // the snapped bough: a short thick stub rising up and back from the top, ending in a ragged break
  {const bx=L*(.35+rn()*.3),br=2.2+rn()*.6,ln=6+rn()*4;for(let s=0;s<=ln;s+=.4){const r=br*(1-s/ln*.35),px=bx+s*.25,py=-s*.45,pz=R*1.9+s*.8;for(let a=0;a<6.283;a+=.4/r)for(let rr=0;rr<=r;rr+=.7){const xx=px+Math.cos(a)*rr,yy=py+Math.sin(a)*rr*.6;const v=Math.max(0,Lx*Math.cos(a)*.6+Ly*Math.sin(a)*.6+Lz*.7)*.9+.25;put(x0+xx,cy+yy-pz,yy+.3,v,2,0)}}}
  // colour: the trees' bark, darker in the furrows; bore holes (black) and pale lichen flecks; then moss on top, the ends worn darker (rot)
  for(let q=0;q<N;q++){if(!K[q])continue;const x=q%W0,y=(q/W0)|0,hs=Math.sin(x*12.9898+y*78.233+Lg.sd)*43758.5453,hn=hs-Math.floor(hs);let s=(V[q]-.22)*1.35+.05-F[q]*.45+(hn-.5)*.08;if(F[q]>.8&&K[q]===1)s=-1;/* the deepest furrows black: they carry the round shape in the NES palette */
    const ex=Math.min(x-x0,x0+L-x);if(ex<5)s-=.12*(1-ex/5);if(gVN(x*.2,y*.25,Lg.sd+9)>.72)s-=.1;const C=GBARK[Math.max(0,Math.min(5,Math.round(s*5-.5)))];const o=q*4;D[o]=C[0];D[o+1]=C[1];D[o+2]=C[2];D[o+3]=255;
    if(hn>.985&&K[q]===1){D[o]=8;D[o+1]=8;D[o+2]=16}}/* bore holes */
  // edges: a lit lip along the top against the dark, dark where it meets the ground
  for(let y=1;y<H0-1;y++)for(let x=0;x<W0;x++){const k=x+y*W0;if(!K[k])continue;const o=k*4;if(!K[k-W0]){D[o]=Math.min(255,D[o]+12);D[o+1]=Math.min(255,D[o+1]+12);D[o+2]=Math.min(255,D[o+2]+18)}if(!K[k+W0]){D[o]=Math.round(D[o]*.5);D[o+1]=Math.round(D[o+1]*.5);D[o+2]=Math.round(D[o+2]*.55)}}
  g.putImageData(id,0,0);gMoss(g,W0,H0,1,Lg.sd,.22);
  const msk=document.createElement('canvas');msk.width=W0;msk.height=H0;msk.getContext('2d').drawImage(c,0,0);g.globalCompositeOperation='destination-in';g.drawImage(msk,0,0);g.globalCompositeOperation='source-over';
  return Lg.art={c,W0,H0,ay:cy,ax:x0,hz:R*2+2}}
function gDrawLog(Lg){const A=gLogArt(Lg),u=Math.max(1,Math.round(TS/16)),wx=Lg.x+Lg.w/2,wy=Lg.y+1,dx=X(Lg.x)+1.5*u-A.ax*u,dy=Y(Lg.y+.5)-A.ay*u;gTarget(Lg.x,Lg.x+Lg.w,wy-A.hz/16,wy,0);/* lower than you: no see-through */
  gProp(A.c,A.W0,A.H0,dx,dy,wx,wy-.05,A.hz/16,true,.6)}/* wood: the cold cast the flame burns off; like the standing trees, never flattened (nesFlat is for stone) */
piece('fallen_log',{kind:'prop',label:'Fallen log',studio:[],nostudio:'no map places fallen logs right now (owner, Dec 9: too short to read)',art:gLogArt,drawnBy:'gDrawLog (src/outdoors/props/fallen_log.js), placed by the forest recipe (gardenProps)'});
