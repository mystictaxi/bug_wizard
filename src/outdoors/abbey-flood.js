// THE ABBEY'S FLOOD, OUTSIDE (forest top): the abbey stands in its own water. The flood that fills it inside spills out of its doors across the
// old platform (sunk, only its balustrade standing out of the water) and round the front into the wood, so the building sits in a black pool
// scummed like the water inside. It is the monastery's water (CRY, drawn by cryptWaterDraw): ankle-to-waist deep, waded the same way, the same
// scum colours as the doors' algae. Only the shore is its own: a soft wandering line drawn pixel by pixel (CRY.pm), never a tile's edge.
//   rx, ry   the flood's reach: tiles either side of the doors' middle, and south from the wall's foot (an oval with a wobble)
//   wob      how far the shore wanders (share of the reach)       scum   how much of the water is scummed over (0..1; open black patches between)
//   per      tiles of water to each water strider (skBugs, as a pond's: rest, row off, bolt when you wade close)
const ABF={rx:16.5,ry:12.5,wob:.28,scum:.5,sd:4711,per:26};
function abFloodF(x,y){const A=gard&&gard.abbey;if(!A)return 9;const dx=(x-A.cx)/ABF.rx,dy=(y-A.y0-.5)/ABF.ry;
  return Math.hypot(dx,dy)+(gVN(x*.3,y*.3,ABF.sd)-.5)*ABF.wob+(gVN(x*.9,y*.9,ABF.sd+1)-.5)*.07}
/* tiles the flood covers: its oval, never a wall, up under its doors (the trunks and the balustrade stand in it) */
function abFloodTile(k){const x=k%W,y=(k/W)|0;return solid[k]!==1&&solid[k]!==12&&(y>=gard.abbey.y0+1||y===gard.abbey.y0&&x>gard.abbey.x0&&x<gard.abbey.x1)&&abFloodF(x+.5,y+.5)<1}
/* after the wood is planted (gardenProps): nothing grows in the water, a bank of short turf and reeds round it; then the water itself */
function abFloodLay(G,rn){CRY=null;if(!G||!G.abbey||!G.forest)return;const d=new Uint8Array(N),alg=new Uint8Array(N),fu=new Float32Array(N);let n=0;
  for(let k=0;k<N;k++)if(abFloodTile(k)){d[k]=1;n++}if(!n)return;
  for(let k=0;k<N;k++){if(!d[k])continue;G.grass[k]=0;if(G.weed)G.weed[k]=0;if(G.spr)G.spr[k]=0;if(G.path)G.path[k]=0}
  /* weeds standing up out of the water in front of the abbey: thick round the balustrade's posts and along the foot of the walls, the way to the doors left clear */
  {const A=G.abbey,dr=(WDOORS||[]).find(o=>o.to==='crypt')||{x:Math.floor(A.cx)-2,w:4},WR=[...GPI('reed'),...GPI('reed'),...GPI('reed'),...GPI('sprig'),...GPI('dock'),...GPI('weed')],rail=new Uint8Array(N);
    for(const[x,y,w,h]of L1.grand.banister||[])for(let b=-1;b<=h;b++)for(let a=-1;a<=w;a++){const k=x+a+(y+b)*W;if(k>=0&&k<N)rail[k]=1}
    for(let k=0;k<N;k++){if(!d[k]||solid[k]||!G.weed)continue;const x=k%W,y=(k/W)|0;if(y<=A.y0||x>=dr.x-1&&x<=dr.x+dr.w&&y<=A.y0+4)continue;/* clear in front of the doors */
      const wall=y<=A.y0+2&&x>A.x0&&x<A.x1,p=rail[k]?.6:wall?.55:0;if(p&&rn()<p)G.weed[k]=1+WR[Math.floor(rn()*WR.length)]}}
  /* the banks grown thick as a pond's: reeds and bulrushes all round the shore (thinner on the near side, so the water still shows over them), weeds and
     dock a tile back, and reeds standing out in the shallows along the edge */
  const RD=[...GPI('reed'),...GPI('reed'),...GPI('reed'),...GPI('sprig'),...GPI('dock')],BK=[...GPI('reed'),...GPI('sprig'),...GPI('dock'),...GPI('weed')];
  for(let k=W*2;k<N-W*2;k++){if(d[k]||solid[k])continue;let dm=9;for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++)if(d[k+c+b*W])dm=Math.min(dm,Math.max(Math.abs(b),Math.abs(c)));if(dm>2)continue;
    const near=d[k-W]||d[k-W-1]||d[k-W+1]||d[k-2*W];G.grass[k]=dm===1?1:2;if(G.weed)G.weed[k]=rn()<(dm===1?(near?.45:.75):.4)?1+(dm===1?RD:BK)[Math.floor(rn()*(dm===1?RD:BK).length)]:0}
  if(G.weed)for(let k=W*2;k<N-W*2;k++){if(!d[k]||solid[k])continue;const x=k%W,y=(k/W)|0;if(y<=G.abbey.y0+1)continue;const edge=[1,-1,W,-W,W+1,W-1,-W+1,-W-1].some(o=>!d[k+o]&&!solid[k+o]);if(edge&&rn()<.4)G.weed[k]=1+RD[Math.floor(rn()*RD.length)]}
  /* a muddy lip all round, bare right at the water, as round the wood's ponds */if(flOv){const mi=2+FLOORK.indexOf('mud');for(let k=0;k<N;k++){if(d[k]||solid[k])continue;const v=abFloodF(k%W+.5,((k/W)|0)+.5);if(v<1.16){flOv[k]=mi;if(v<1.08){G.grass[k]=0;if(G.weed)G.weed[k]=0}}}}
  /* the scum: broad drifts over most of it, open black water between, eased over the tiles round it as inside */
  for(let k=0;k<N;k++){if(!d[k])continue;const x=k%W,y=(k/W)|0,v=gVN(x*.22,y*.22,ABF.sd+7)*.8+gVN(x*.6,y*.6,ABF.sd+9)*.2;alg[k]=v<ABF.scum||y<=G.abbey.y0+3?2:1}/* thick against the walls and up round the doors */
  for(let k=0;k<N;k++){if(!d[k])continue;const x=k%W,y=(k/W)|0;let f=0,c=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const j=x+a+(y+b)*W;if(j<0||j>=N||!d[j])continue;c++;if(alg[j]===2)f++}fu[k]=c?f/c:0}
  /* the shore, pixel by pixel over the flood's box (16 art px a tile) */
  let x0=W,y0=H,x1=0,y1=0;for(let k=0;k<N;k++)if(d[k]){const x=k%W,y=(k/W)|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  x0-=1;y0-=1;x1+=2;y1+=2;const PW=(x1-x0)*16,PH=(y1-y0)*16,M=new Uint8Array(PW*PH);
  for(let py=0;py<PH;py++)for(let px=0;px<PW;px++){const tx=x0+(px>>4),ty=y0+(py>>4),k=tx+ty*W;if(k<0||k>=N||solid[k]===1||solid[k]===12||ty<G.abbey.y0||ty===G.abbey.y0&&!d[k])continue;
    if(abFloodF(x0+(px+.5)/16,y0+(py+.5)/16)<1)M[px+py*PW]=1}
  const pm=(gx,gy)=>{const px=gx-x0*16,py=gy-y0*16;return px<0||py<0||px>=PW||py>=PH?0:M[px+py*PW]};
  CRY={d,alg,fu,ch:null,dr:[],sw:null,pm,out:1}}
