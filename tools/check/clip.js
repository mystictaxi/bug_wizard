// Draw-order check for the outdoor maps: stands the player on every walkable tile near something solid (trees, rocks, walls,
// ledges), draws the frame with and without him (full light, so his own light doesn't count), and counts how much of him shows.
//   hidden in the open: nothing solid just south of him (nothing that could stand in front), yet under 60% of his head and
//                       shoulders show, i.e. something behind him or beside him is drawn over him (grass round his legs doesn't count).
// Spots already looked at and passed are listed in tools/check/clip-known.json; only new ones fail the check.
// Usage: node tools/check/clip.js [--accept] [map ...]   (default: forest crags approach courtyard tower)
//   --accept  write the flagged spots as known (only after looking at each crop and finding it right)
// Writes tools/check/out/clip-<map>.json and a crop of each new flagged spot (up to 6 a map); exit 1 if any new spot is flagged.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..'),out=path.join(__dirname,'out');fs.mkdirSync(out,{recursive:true});
const args=process.argv.slice(2),accept=args.includes('--accept'),pick=args.filter(a=>!a.startsWith('--')),maps=pick.length?pick:['forest','crags','approach','courtyard','tower'];
const kf=path.join(__dirname,'clip-known.json'),known=fs.existsSync(kf)?JSON.parse(fs.readFileSync(kf,'utf8')):{};
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');{const tail='resize();requestAnimationFrame(frame);',i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);'+html.slice(i)}
const INIT=fs.readFileSync(path.join(__dirname,'sizes.js'),'utf8').match(/const INIT=`([\s\S]*?)`;/)[1];
const BTN={forest:'[data-forest]',crags:'[data-crag]'},OUT={tower:'window.L1FORCE=1;window.EXPLOREFORCE=1;window.TWRFORCE=1;',approach:'window.L1FORCE=1;window.APFORCE=1;',courtyard:'window.L1FORCE=1;window.CYFORCE=1;'};
// in the page: every spot, two draws, count the pixels that differ in a box round him
const RUN=(part,parts)=>`(()=>{const C=ctx.canvas,g=C.getContext('2d'),sx=C.width/VW,R=[];UNLIT=1;
  const shoot=()=>{camX=P.x;camY=P.y;window.NOPW=0;draw();const x0=Math.max(0,Math.round(X(P.x-1)*sx)),y0=Math.max(0,Math.round(Y(P.y-2.4)*sx)),w=Math.round(2*TS*sx),h=Math.round(1.4*TS*sx);/* his upper body and head: grass in front may hide his legs, nothing should hide his head from behind */
    const a=g.getImageData(x0,y0,w,h).data;window.NOPW=1;draw();const c=g.getImageData(x0,y0,w,h).data;window.NOPW=0;let n=0;
    for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-c[i])+Math.abs(a[i+1]-c[i+1])+Math.abs(a[i+2]-c[i+2])>24)n++;return n};
  const S=k=>!!solid[k],F=k=>!!(typeof LDG!=='undefined'&&LDG&&LDG.F&&LDG.F[k]),walk=(x,y)=>x>2&&y>2&&x<W-3&&y<H-3&&!S(x+y*W)&&!F(x+y*W)&&!(water&&water[x+y*W]);
  const near=(x,y)=>{for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const k=x+a+(y+b)*W;if(S(k)||F(k))return 1}return 0};
  const front=(x,y)=>{for(let b=0;b<=5;b++)for(let a=-2;a<=2;a++)if(S(x+a+(y+b)*W))return 1;return 0};/* anything solid on his row or up to 5 rows south (a tall trunk) could stand in front of him */
  const sp=P.x,sq=P.y;for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++){if((x+y)&1||y%${parts}!==${part}||!walk(x,y)||!near(x,y))continue;P.x=x+.5;P.y=y+.5;R.push([x,y,shoot(),front(x,y)])}
  P.x=sp;P.y=sq;UNLIT=0;return JSON.stringify(R)})()`;
(async()=>{
  const b=await chromium.launch();let flagged=0;
  // a map's rows are shared out over several pages (the forest alone is over 3000 spots)
  const PARTS={forest:3,approach:2,crags:2},jobs=maps.flatMap(m=>[...Array(PARTS[m]||1).keys()].map(i=>[m,i,PARTS[m]||1])),got={},errs={};
  const one=async([m,part,parts])=>{const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>(errs[m]=errs[m]||[]).push(e.message));
    await p.addInitScript(INIT);await p.route('http://game.local/**',r=>r.fulfill({contentType:'text/html',body:html}));
    const ev=s=>p.evaluate(s=>window.EV(s),s),step=n=>p.evaluate(n=>window.__step(n),n);
    await p.goto('http://game.local/#nocrt');await p.waitForFunction(()=>window.__pend===0);await ev('RETRO.m=0;RETRO.nes=0');await step(30);
    if(OUT[m]){await ev(OUT[m]+"mapSeed=7919;MODE='flame';start();introT=0");await step(60)}else{await p.evaluate(()=>document.querySelectorAll('details.more').forEach(d=>d.open=true));/* the title's folded groups */await p.click(BTN[m]);await step(60)}
    await ev('introT=0;banner=null;mites.length=0;beetles.length=0;if(typeof LDG==="undefined")window.LDG=null');
    (got[m]=got[m]||[]).push(...JSON.parse(await ev(RUN(part,parts))));await p.close()};
  const t0=Date.now(),q=[...jobs];await Promise.all([...Array(+(process.env.J||4))].map(async()=>{while(q.length)await one(q.shift())}));
  for(const m of maps){const res=got[m]||[],er=errs[m]||[];
    const L=res.filter(r=>!r[3]).map(r=>r[2]).sort((a,b)=>a-b),ref=L[Math.floor(L.length*.75)]||1,bad=[];
    for(const[x,y,n,fr]of res)if(!fr&&n/ref<.6)bad.push({x,y,shows:+(n/ref).toFixed(2)});
    const kn=new Set(known[m]||[]),nu=bad.filter(q=>!kn.has(q.x+','+q.y));if(accept)known[m]=bad.map(q=>q.x+','+q.y);else flagged+=nu.length+er.length;
    fs.writeFileSync(path.join(out,`clip-${m}.json`),JSON.stringify({map:m,tested:res.length,ref,bad,new:nu}));
    console.log(`clip ${m}: ${res.length} spots, ${bad.length} hidden in the open, ${nu.length} new${nu.length?' ('+nu.slice(0,6).map(q=>`${q.x},${q.y} ${Math.round(q.shows*100)}%`).join('; ')+'; crops in tools/check/out/)':''}${er.length?' ERRORS '+er.slice(0,2).join(' | '):''}`);
    if(nu.length&&!accept){/* a crop of each new spot, as the game shows it */const p=await b.newPage({viewport:{width:1280,height:800}});await p.addInitScript(INIT);await p.route('http://game.local/**',r=>r.fulfill({contentType:'text/html',body:html}));
      const ev=s=>p.evaluate(s=>window.EV(s),s),step=n=>p.evaluate(n=>window.__step(n),n);await p.goto('http://game.local/#nocrt');await step(30);
      if(OUT[m]){await ev(OUT[m]+"mapSeed=7919;MODE='flame';start();introT=0");await step(60)}else{await p.evaluate(()=>document.querySelectorAll('details.more').forEach(d=>d.open=true));/* the title's folded groups */await p.click(BTN[m]);await step(60)}
      await ev('introT=0;banner=null;mites.length=0;beetles.length=0');
      for(const[i,B]of nu.slice(0,6).entries()){await ev(`P.x=${B.x}+.5;P.y=${B.y}+.5;camX=P.x;camY=P.y;draw()`);await p.screenshot({path:path.join(out,`clip-${m}-${i}.png`),clip:{x:440,y:200,width:400,height:400}})}await p.close()}}
  console.log(`clip: ${Math.round((Date.now()-t0)/1000)} s`);
  await b.close();
  if(accept){fs.writeFileSync(kf,JSON.stringify(known,null,0).replace(/\],"/g,'],\n"')+'\n');console.log('clip: wrote known spots')}
  process.exit(flagged?1:0)})();
