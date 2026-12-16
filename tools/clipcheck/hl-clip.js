// Clipping check for the highlands walk test: stands the player on every walkable spot near a cap edge, step or bridge, at every
// height he can stand there, draws the frame with and without him, and counts how much of him shows. Flags:
//   hidden  - out in the open (nothing higher over him or just south of him) but less than 90% of him shows
//   north   - half a tile in behind a higher cap (as far as he can walk), yet nothing of him is covered
//   showing - a higher bridge is right over him but most of him still shows (should be covered)
// Usage: node tools/clipcheck/hl-clip.js <page.html> [outdir]   (page built with HLWALK=1 and window.EV=x=>eval(x) in its script, like the walk test's debug copy)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const page=process.argv[2],out=process.argv[3]||'/tmp/hlclip';fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(page));await p.waitForTimeout(4000);
const run=()=>{
  const M=HLM,R=[],h=k=>HLT.hs[k]?HLT.hs[k]/2:HLT.E0[k];
  const C=ctx.canvas,g=C.getContext('2d');
  const shoot=()=>{const T=ctx.getTransform?null:null;camX=P.x;camY=P.y;window.NOPW=0;draw();const x0=Math.round(X(P.x-1.2)),y0=Math.round(Y(P.y-2.6)),w=Math.round(2.4*TS),hh=Math.round(3.1*TS);
    const sx=C.width/(VW||C.width),a=g.getImageData(Math.max(0,x0*sx|0),Math.max(0,y0*sx|0),w*sx|0,hh*sx|0).data;window.NOPW=1;draw();const c=g.getImageData(Math.max(0,x0*sx|0),Math.max(0,y0*sx|0),w*sx|0,hh*sx|0).data;window.NOPW=0;
    let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-c[i])+Math.abs(a[i+1]-c[i+1])+Math.abs(a[i+2]-c[i+2])>24)n++;return n};
  const near=(x,y)=>{for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const k=x+a+(y+b)*W;if(HLT.F[k]||HLT.br[k]||HLT.hs[k]||HLT.E0[k]!==HLT.E0[x+y*W])return 1}return 0};
  const spots=[];for(let y=M.oy+3;y<M.oy+M.h-3;y++)for(let x=M.ox+3;x<M.ox+M.w-3;x++){/* the area's border: the camera stops there, off-centre */const k=x+y*W;if(!near(x,y))continue;
    if(!HLT.F[k]&&!solid[k]&&!hlChAt(x,y)){const e=HLT.E0[k];spots.push([x,y,e>=5?2:e>=3?1:0])}
    for(const lv of[1,2])if(HLT.br[k]&lv)spots.push([x,y,lv])}
  for(const[x,y,hi]of spots){P.x=x+.5;P.y=y+.5;P._hs=0;P.drop=null;P.hop=0;HLT.hi=hi;LDG.E=[HLT.E0,HLT.E1,HLT.E2][hi];LDG.F=hi===2?HLT.F2:HLT.F;
    const k=x+y*W,ph=hlPH();let over=0,north=0;for(const lv of[1,2])for(let d=0;d<=0;d++)if((HLT.br[k-d*W]&lv)&&lv>hi&&lv*2+1>ph+.5)over=1;/* under a higher bridge's deck */
    for(let d=1;d<=1;d++){const q=x+(y+d)*W;if(!HLT.F[q]&&h(q)>ph+.5)north=1}if(north){P.y=y+1;P._hs=.5}/* walk in half a tile behind the higher cap: its rim must cover him there */
    const onBr=HLT.hi&&(HLT.br[k]>>(HLT.hi-1)&1),side=[-1,1].some(a=>HLT.br[k+a]>>hi)/* right beside a higher bridge: its rail is over his shoulder */,nv=onBr||side/* on a bridge its front rope is meant to cross him */||gard.rocks.some(o=>(o.vent||o.bone)&&Math.abs(o.x+.5-P.x)<2&&o.y-P.y>-1&&o.y-P.y<3);/* behind a tall spire: hidden is right */R.push([x,y,hi,shoot(),over,north,nv?1:0])}
  return JSON.stringify(R)};
const res=JSON.parse(await p.evaluate(src=>EV(src),'('+run.toString()+')()'));
const pct=L=>{L=L.sort((a,b)=>a-b);return L[Math.floor(L.length*.75)]||1},free=res.filter(r=>!r[4]&&!r[5]),ref=pct(free.map(r=>r[3])),refH=[0,1,2].map(h=>{const L=free.filter(r=>r[2]===h).map(r=>r[3]);return L.length>20?pct(L):ref});/* per height: the ground and the tops differ in how much of him shows against them */
const bad=[];for(const[x,y,hi,n,over,north,nv]of res){const v=n/refH[hi];if(over&&v>.85)bad.push({x,y,hi,v:+v.toFixed(2),why:'showing under a higher bridge'});else if(!over&&!north&&!nv&&v<.75)bad.push({x,y,hi,v:+v.toFixed(2),why:'hidden in the open'});else if(north&&v>.97)bad.push({x,y,hi,v:+v.toFixed(2),why:'standing over a higher cap just south of him'})}
fs.writeFileSync(path.join(out,'clip.json'),JSON.stringify({ref,refH,tested:res.length,bad},null,0));
console.log('tested',res.length,'ref px',refH.join('/'),'flagged',bad.length);const by={};for(const B of bad)by[B.why]=(by[B.why]||0)+1;console.log(by);if(errs.length)console.log('errors',errs.slice(0,3));
// crops of the first few of each kind
let i=0;const seen={};for(const B of bad){if((seen[B.why]=(seen[B.why]||0)+1)>4)continue;await p.evaluate(src=>EV(src),`P.x=${B.x}+.5;P.y=${B.y}+.5;HLT.hi=${B.hi};camX=P.x;camY=P.y;draw()`);await p.screenshot({path:path.join(out,`bad${i++}.png`),clip:{x:440,y:200,width:400,height:400}})}
await b.close()})();
