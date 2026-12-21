const L=require('./lib');process.chdir(__dirname);require('fs').mkdirSync('cap',{recursive:true});const fs=require('fs');
// finder: JS returning [x,y,w,h] world-tile box (x,y top-left of footprint, h incl. height above) or null
const F=(pred,up=0,extra='')=>`(()=>{const R=[],dn=new Set();for(let k=0;k<N;k++){if(dn.has(k))continue;if(!(${pred}))continue;${extra}
  const f=furn[k];let a=k%W,b=(k/W)|0,c=a,d=b;const seen=new Set([k]),q=[k];while(q.length){const z=q.pop();const zx=z%W,zy=(z/W)|0;a=Math.min(a,zx);c=Math.max(c,zx);b=Math.min(b,zy);d=Math.max(d,zy);for(const o of[1,-1,W,-W]){const n=z+o;if(!seen.has(n)&&furn[n]===f&&Math.abs((n%W)-zx)<=1){seen.add(n);dn.add(n);q.push(n)}}}
  if(c-a>6||d-b>6)continue;R.push([a,b-${up},c-a+1,d-b+1+${up},k])}return R})()`;
const E=[
 ['Furniture','Kitchen table','l1',`F(k=>furn[k]===FT.TABLE&&tblTheme(k)==='kit')`],
 ['Furniture','Guardroom table','l1',`F(k=>furn[k]===FT.TABLE&&tblTheme(k)==='guard')`],
 ['Furniture','Laundry table','l1',`F(k=>furn[k]===FT.TABLE&&tblTheme(k)==='wash')`],
 ['Furniture',"Captain's table",'l1',`F(k=>furn[k]===FT.TABLE&&tblTheme(k)==='capt')`],
 ['Furniture','Dining table','l1',`F(k=>furn[k]===FT.TABLE&&tblTheme(k)==='dine'&&!(feast&&feast[k]))`],
 ['Furniture','Feast table','l1',`F(k=>furn[k]===FT.TABLE&&feast&&feast[k])`],
 ['Furniture','Great table','n',`C(FT.GTABLE)`],
 ['Furniture','Chair','l1',`SETD(F(k=>furn[k]===FT.CHAIR),0)`],
 ['Furniture','Chair (back)','l1',`SETD(F(k=>furn[k]===FT.CHAIR),2)`],
 ['Furniture','Chair (side)','l1',`SETD(F(k=>furn[k]===FT.CHAIR),1)`],
 ['Furniture','Knocked-over chair','l1',`SETD(F(k=>furn[k]===FT.CHAIR),5)`],
 ['Furniture','Pew','n',`F(k=>furn[k]===FT.PEW)`],
 ['Furniture','Bed','l1',`F(k=>furn[k]===FT.BED,1)`],
 ['Furniture','Great bed','n',`C(FT.BIGBED)`],
 ['Furniture','Bookshelf','n',`F(k=>furn[k]===FT.SHELF,1)`],
 ['Furniture','Weapon rack','n',`F(k=>furn[k]===FT.RACK,1)`],
 ['Furniture','Altar','n',`F(k=>furn[k]===FT.ALTAR,1)`],
 ['Furniture','Rug','n',`F(k=>furn[k]===FT.RUG)`],
 ['Furniture','Gargoyle fountain','n',`F(k=>furn[k]===FT.FOUNT,3)`],
 ['Storage','Barrel','l1',`F(k=>furn[k]===FT.BARREL)`],
 ['Storage','Crate','l1',`F(k=>furn[k]===FT.CRATE)`],
 ['Storage','Rubble pile','l1',`F(k=>furn[k]&&solid[k]===11&&furn[k]!==FT.TABLE)`],
 ['Storage','Supply station','n',`[[SX-1,SY-2,8,6]]`],
 ['Columns','Pillar','n',`S(7,3)`],
 ['Columns','Pier','l1',`COL('pier')`],
 ['Columns','Pilaster','l1',`COL('pilaster')`],
 ['Columns','Fluted column','l1',`COL('fluted')`],
 ['Columns','Clustered column','l1',`COL('clustered')`],
 ['Columns','Timber post','l1',`COL('timber')`],
 ['Columns','Masonry column','l1',`COL('masonry')`],
 ['Columns','Cobble column','l1',`COL('cobble')`],
 ['Structures','Fireplace','n',`HE(0)`],
 ['Structures','Lit fireplace','n',`HE(1)`],
 ['Structures','Chandelier','l1',`CH()`],
 ['Structures','Door','n',`DR(d=>d.st==null&&d.horiz)`],
 ['Structures','Front door','l1',`DR(d=>d.st==='front')`],
 ['Structures','Archway','l1',`DR(d=>d.st==='arch')`],
 ['Structures','Barred door','l1',`DR(d=>d.st==='barred')`],
 ['Structures','Sealed door','l1',`DR(d=>d.st==='sealed')`],
 ['Structures','Barricade','l1',`DR(d=>d.st==='barricade')`],
 ['Structures','Closet','n',`closets.map(c=>[c.a,c.y0,4,5])`],
 ['Structures','Spore well','l1',`sporeWells.map(w=>[w.x0,w.y0,w.x1-w.x0,5])`],
 ['Remains','Slumped skeleton','n',`BN('slump')`],
 ['Remains','Curled skeleton','n',`BN('curl')`],
 ['Remains','Prone skeleton','n',`BN('prone')`],
 ['Remains','Sprawled skeleton','n',`BN('sprawl')`],
 ['Remains','Half skeleton','n',`BN('half')`],
 ['Remains','Scattered bones','n',`BN('scatter')`],
 ['Remains','Skull','n',`BN('skull')`],
 ['Pickups','Mana bottle','n',`DP('mana')`],
 ['Pickups','Bombs','n',`DP('bombs')`],
 ['Pickups','Shield rune','n',`DP('shield')`],
 ['Pickups','Siphon','n',`DP('siphon')`],
];
const HELP=`const F=(pr,up=0)=>{const R=[],dn=new Set();for(let k=0;k<N;k++){if(dn.has(k)||!pr(k))continue;const f=furn[k];let a=k%W,b=(k/W)|0,c=a,d=b;const seen=new Set([k]),q=[k];while(q.length){const z=q.pop();const zx=z%W,zy=(z/W)|0;a=Math.min(a,zx);c=Math.max(c,zx);b=Math.min(b,zy);d=Math.max(d,zy);for(const o of[1,-1,W,-W]){const n=z+o;if(!seen.has(n)&&furn[n]===f&&Math.abs((n%W)-zx)<=1){seen.add(n);dn.add(n);q.push(n)}}}if(c-a>6||d-b>6)continue;R.push([a,b-up,c-a+1,d-b+1+up,k])}return R};
const S=(v,h)=>{const R=[];for(let k=0;k<N;k++)if(solid[k]===v&&solid[k-1]!==v&&solid[k+1]!==v&&solid[k+W]!==v)R.push([k%W,((k/W)|0)-h,1,h+1]);return R};
const C=f=>covers.filter(c=>c.f===f).map(c=>{let a=1e9,b=1e9,e=-1,d=-1;for(const k of c.tiles){a=Math.min(a,k%W);e=Math.max(e,k%W);b=Math.min(b,(k/W)|0);d=Math.max(d,(k/W)|0)}return[a,b-1,e-a+1,d-b+2]});
const COL=st=>L1C.filter(q=>q.st===st).map(s=>[s.x-.5,s.y-(s.h||3)-.5,s.s+1,s.s+(s.h||3)+.5]);
const HE=l=>hearths.filter(q=>q.side===0).map(h=>{if(l)h.lit=true;return[h.tx-1,h.ty-2,3,4]});
const DR=f=>doors.filter(f).map(d=>d.horiz?[d.x-1,d.y-2,(d.w||4)+2,4]:[d.x-1,d.y-2,3,(d.h||4)+3]);
const BN=p=>bones.filter(q=>q.p===p).map(o=>[o.x-1,o.y-1.2,2,2,-1,o]);
const CH=()=>chands.map(c=>[c.x-2,c.y-4.5,4,5]);
const DP=kd=>{let L=[];drops.length=0;{for(let k=0;k<N;k++){const x=k%W,y=(k/W)|0;if(!solid[k]&&!furn[k]&&!solid[k-W]&&!solid[k+W]&&Math.hypot(x-P.x,y-P.y)<5&&Math.hypot(x-P.x,y-P.y)>2.5){const d={x:x+.5,y:y+.5,kind:kd,v:1,life:1e9};drops.push(d);L=[d];break}}}return L.map(d=>[d.x-1,d.y-1.2,2,2])};
const SETD=(L,v)=>{for(const b of L)fdir[b[4]]=v;return L};
const ONE=b=>b?[b]:[];`;
const MODES={n:[0,0],l1:[1,0],boss:[1,1]};
(async()=>{const {b,p}=await L.open();const out=[];
for(const [sec,name,mode,fd] of E){let got=null;
 for(let seed=3;seed<40&&!got;seed++){
  const [l1,bo]=MODES[mode];
  const r=await p.evaluate(a=>EV(a),`window.MINSH=${seed<20?.3:0};window.L1FORCE=${l1};window.BOSSFORCE=${bo};MODE='flame';muted=true;mapSeed=${seed};start();state='paused';ov.classList.add('hide');
   ${HELP}; let L0=null;try{L0=${fd}}catch(e){L0='ERR '+e.message}
   let box=null;if(Array.isArray(L0)){mites.length=0;beetles.length=0;foes.length=0;cents.length=0;for(let i=folk.length-1;i>=0;i--)if(folk[i].state!=='webbed')folk.splice(i,1);
    const inCl=(x,y,w,h)=>closets.some(c=>x+w>c.a-1&&x<c.a+5&&y+h>c.y0-1&&y<c.y0+7);
    const LS=L0.slice(0,200).map(bb=>[bb,shadeAt(bb[0]+bb[2]/2,bb[1]+bb[3]-.5)]).sort((a,b)=>b[1]-a[1]);window.__sh=LS.map(q=>q[1].toFixed(2)).slice(0,5).join(',');
    for(const pass of[0,1]){if(box)break;for(const [bb,shv] of LS){if(!pass&&shv<window.MINSH)continue;const [x,y,w,h]=bb,cx=x+w/2,cy=y+h/2,fy=y+h;let best=null,bd=1e9;
     for(let j=pass?Math.floor(y)-3:Math.floor(fy)-1;j<fy+4;j++)for(let i=Math.floor(x)-2;i<x+w+2;i++){const k=i+j*W;if(i<1||j<1||i>=W-1||j>=H-1||solid[k]||furn[k]||(lvl&&lvl[k]&&!pass))continue;if(!pass&&!losClear(i+.5,j+.5,cx,fy+.25))continue;const dd=Math.abs(i+.5-cx)+Math.abs(j+.5-fy-1)*1.5;if(dd<bd){bd=dd;best=[i+.5,j+.5]}}
     if(${sec==='Remains'})best=[cx,fy-.15];if(!best||(!pass&&typeof closets!=='undefined'&&inCl(x,y,w,h)&&!/Closet/.test(${JSON.stringify(name)})))continue;P.x=best[0];P.y=best[1];P.inv=99;t=1.05;camX=cx;camY=cy;for(let i=0;i<3;i++)draw();if(bb[5]){const cvs=document.querySelector('canvas'),g=cvs.getContext('2d'),dp=cvs.width/VW,sx=Math.round(X(cx)*dp)-40,sy=Math.round(Y(cy)*dp)-40,A=g.getImageData(sx,sy,80,80).data;const ix=bones.indexOf(bb[5]);bones.splice(ix,1);draw();const B2=g.getImageData(sx,sy,80,80).data;bones.splice(ix,0,bb[5]);draw();let df=0;for(let q=0;q<A.length;q+=4)df+=Math.abs(A[q]-B2[q])+Math.abs(A[q+1]-B2[q+1]);if(df<20000)continue}
     box=[X(x),Y(y),w*TS,h*TS];break}}}else box=L0;
   JSON.stringify(box)`);
  let bx;try{bx=JSON.parse(r)}catch(e){bx=r}
  if(typeof bx==='string'){console.log(name,bx);break}
  if(!bx)continue;
  let [sx,sy,sw,sh]=bx;const side=Math.max(sw,sh,53*2.6)+53*1.0,cx=sx+sw/2,cy=sy+sh/2;
  const clip={x:Math.max(0,cx-side/2),y:Math.max(52,cy-side/2),width:side,height:side};
  const file=`cap/${out.length}.png`;await p.screenshot({path:file,clip});got={sec,name,file,seed,mode};out.push(got)}
 if(!got)console.log('MISSING',name)}
fs.writeFileSync('cap/index.json',JSON.stringify(out,null,1));await b.close()})();
