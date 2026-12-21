// Systematic captures: one recipe (JSON) -> one labelled contact sheet, the same pixels every run.
//   node tools/capture/capture.js tools/capture/recipes/sword-upgrades.json [out.png]
// The game runs with seeded randomness, a frozen clock and hand-stepped frames (as tools/regress/shoot.js), so a capture never
// catches a half-drawn frame or a camera still gliding. Each cell of the sheet: reset the scene (clean), run the row's code, then the
// column's, step `settle` frames, and crop a fixed window of tiles round the anchor at a whole-number scale. Labels go round the grid.
// Recipe keys (all optional but map):
//   title     heading over the sheet
//   map       upgrades | crypt | maze | crags | turt | twr | forest | l1 | approach | courtyard | studio:<subject>   (the title-screen buttons, the outdoor maps, or the studio)
//   look      nes (default) | nes+crt | crt | plain   (the look button's four looks)
//   view      [tiles wide, tiles high] of the window (default [7,5]), or "full" for the whole game view, HUD included;  anchor: "player" (default), [x,y] in tiles, or code giving [x,y] (run after each cell's set-up, e.g. "[D.x+D.w/2,D.y]")
//   region    [x, y, w, h] in game-view px instead of a window round the anchor (negative x/y count from the right/bottom), e.g. a HUD corner
//   scale     device pixel ratio of the capture (default 2);  zoom  size on the sheet, 1 = as big as in the game (default 1)
//   clean     true (default): every cell starts with no bugs, effects, floating text or shake, full health, camera on the anchor
//   setup     code run once after the map opens;  each     code run at the start of every cell (after the clean)
//   rows/cols [{label, js}]  the grid (either may be left out);  settle  frames stepped before the capture (default 10)
//   note      a line under the title
//   window    [w, h] of the browser window in CSS px (default [1280, 800]), e.g. [1920, 1080] for a TV
//   frames    {n, every, js, fps}: an animated sheet (GIF): each cell is caught n times, `every` frames apart, after running js (with f = 0..n-1)
// Code runs in the game's scope (P, KS, MOD, mites, drops, swordSwing ...). Output: PNG (default tools/capture/out/<recipe>.png).
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..'),rp=process.argv[2];if(!rp){console.log('usage: node tools/capture/capture.js <recipe.json> [out.png]');process.exit(1)}
const R=JSON.parse(fs.readFileSync(rp,'utf8')),FR=R.frames,out=process.argv[3]||path.join(__dirname,'out',path.basename(rp,'.json')+(FR?'.gif':'.png'));fs.mkdirSync(path.dirname(out),{recursive:true});
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');{const tail='resize();requestAnimationFrame(frame);',i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);'+html.slice(i)}
const INIT=`(()=>{window.AudioContext=window.webkitAudioContext=undefined;/* no sound: its clock is real time (the bog's rain draws random numbers by it) */const OI=window.Image;window.__pend=0;window.Image=function(...a){const i=new OI(...a);window.__pend++;const d=()=>window.__pend--;i.addEventListener('load',d);i.addEventListener('error',d);return i};/* images (sprite sheets) count down as they load: wait for none pending before the first frame, or a frame may draw a creature before its sheet is ready */
let s=12345;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
let T=1000;performance.now=()=>T;Date.now=()=>1.7e12+T;let q=[];window.requestAnimationFrame=f=>{q.push(f);return q.length};window.cancelAnimationFrame=()=>{};
const rq=[];window.setTimeout=(f,ms,...a)=>{const due=T+(ms||0);const tick=()=>{if(T>=due)f(...a);else rq.push(tick)};rq.push(tick);return 0};window.setInterval=()=>0;
window.__step=n=>{for(let i=0;i<n;i++){T+=1000/60;const r=rq.splice(0);for(const f of r)f();const a=q;q=[];for(const f of a)f(T)}}})();`;
const BTN={upgrades:'[data-upg]',crypt:'[data-crypt]',crags:'[data-crag]',forest:'[data-forest]',l1:'[data-level]',maze:'[data-crypt="maze"]',turt:'[data-turt]',twr:'[data-twr]'};
const LOOK={nes:[0,1],'nes+crt':[1,1],crt:[1,0],plain:[0,0]};
const CLEAN=`mites.length=0;beetles.length=0;parts.length=0;debris.length=0;feed.length=0;shake=0;hitstop=0;P.hp=P.max;P.swordT=0;P.swPend=null;P.cutFx=null;P.swordCd=99;burnHeld=false;jets.length=0;`;
(async()=>{
  const b=await chromium.launch(),sc=R.scale||2,[vw,vh]=Array.isArray(R.view)?R.view:[7,5],settle=R.settle??10;
  const p=await b.newPage({viewport:{width:(R.window||[1280])[0],height:(R.window||[0,800])[1]},deviceScaleFactor:sc});p.on('pageerror',e=>console.log('ERR',e.message));
  await p.addInitScript(INIT);await p.route('http://game.local/**',r=>r.fulfill({contentType:'text/html',body:html}));
  const ev=s=>p.evaluate(s=>window.EV(s),s),step=n=>p.evaluate(n=>window.__step(n),n);
  const st=/^studio:(.+)/.exec(R.map||'');await p.goto('http://game.local/'+(st?`#studio&subj=${st[1]}&nocrt`:'#nocrt'));await p.waitForFunction(()=>window.__pend===0);await step(30);
  const OUT={tower:'window.L1FORCE=1;window.EXPLOREFORCE=1;window.TWRFORCE=1;',approach:'window.L1FORCE=1;window.APFORCE=1;',courtyard:'window.L1FORCE=1;window.CYFORCE=1;'};
  if(!st&&OUT[R.map]){await ev("window.L1FORCE=window.APFORCE=window.CYFORCE=window.FORESTFORCE=window.EXPLOREFORCE=window.BOSSFORCE=window.CARTFORCE=window.SWARMFORCE=window.CRYPTFORCE=window.CRAGFORCE=window.ROADFORCE=0;"+OUT[R.map]+"mapSeed=7919;MODE='flame';start();introT=0");await step(60);await ev('introT=0;banner=null')}
  else if(!st){const sel=BTN[R.map];if(!sel)throw new Error('unknown map '+R.map);await p.evaluate(()=>document.querySelectorAll('details.more').forEach(d=>d.open=true));/* the title's folded groups */await p.click(sel);await step(60);await ev('introT=0;banner=null')}
  const[lm,ln]=LOOK[R.look||'nes'];await ev(`RETRO.m=${lm};RETRO.nes=${ln}`);
  if(R.setup)await ev(R.setup);await step(5);
  const rows=R.rows&&R.rows.length?R.rows:[{label:'',js:''}],cols=R.cols&&R.cols.length?R.cols:[{label:'',js:''}],cells=[];
  for(const r of rows){const line=[];for(const c of cols){
    await ev(`${R.clean===false?'':CLEAN}${R.each||''};${r.js||''};${c.js||''}`);
    await ev(`{const A=${JSON.stringify(R.anchor||'player')};const[ax,ay]=A==='player'?[P.x,P.y]:typeof A==='string'?eval(A):A;camX=ax;camY=ay}`);await step(settle);
    const box=await ev(`(()=>{const A=${JSON.stringify(R.anchor||'player')};const[ax,ay]=A==='player'?[P.x,P.y]:typeof A==='string'?eval(A):A,r=cv.getBoundingClientRect(),k=r.width/VW;return{x:r.x+X(ax)*k,y:r.y+Y(ay)*k,ts:TS*k}})()`);
    const full=R.view==='full'||!!R.region,cr=full?await ev(`(()=>{const r=cv.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()`):null;
    const w=full?Math.round(cr.w):Math.round(vw*box.ts),h=full?Math.round(cr.h):Math.round(vh*box.ts),clip=R.region?(([rx,ry,rw,rh])=>({x:Math.round(cr.x+(rx<0?cr.w+rx:rx)),y:Math.round(cr.y+(ry<0?cr.h+ry:ry)),width:rw,height:rh}))(R.region):full?{x:Math.round(cr.x),y:Math.round(cr.y),width:w,height:h}:{x:Math.round(box.x-w/2),y:Math.round(box.y-h*.62),width:w,height:h};
    if(!FR){line.push([(await p.screenshot({clip})).toString('base64'),Math.round(clip.width*(R.zoom||1))]);continue}
    const fs2=[];for(let f=0;f<FR.n;f++){await ev(`var f=${f};${FR.js||''}`);await step(FR.every||4);fs2.push((await p.screenshot({clip})).toString('base64'))}line.push([fs2,Math.round(clip.width*(R.zoom||1))])}cells.push(line)}
  // the sheet: a plain dark page, labels in one type, cells at their own pixels (no smoothing)
  const esc=s=>String(s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]),hasR=rows.some(r=>r.label),hasC=cols.some(c=>c.label);
  const page=k=>`<html><body style="margin:0;background:#141218;color:#e8e2d8;font:600 14px Inter,Arial,sans-serif"><div id=s style="display:inline-block;padding:16px">
    ${R.title?`<div style="font-size:20px;margin-bottom:4px">${esc(R.title)}</div>`:''}${R.note?`<div style="color:#a89f94;margin-bottom:10px">${esc(R.note)}</div>`:''}
    <table style="border-spacing:6px">${hasC?`<tr>${hasR?'<td></td>':''}${cols.map(c=>`<td style="text-align:center;padding-bottom:2px">${esc(c.label)}</td>`).join('')}</tr>`:''}
    ${cells.map((l,i)=>`<tr>${hasR?`<td style="text-align:right;padding-right:6px;white-space:nowrap">${esc(rows[i].label)}</td>`:''}${l.map(([d,cw])=>`<td><img style="display:block;image-rendering:pixelated;width:${cw}px" src="data:image/png;base64,${k<0?d:d[k]}"></td>`).join('')}</tr>`).join('')}</table></div></body></html>`;
  const q=await b.newPage({deviceScaleFactor:1,viewport:{width:400,height:300}});
  if(!FR){await q.setContent(page(-1));await q.waitForTimeout(100);await (await q.$('#s')).screenshot({path:out})}
  else{/* one sheet per frame, then ffmpeg makes the GIF (one palette for the lot, no dithering: the pixels stay the game's) */const dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'cap-'));
    for(let k=0;k<FR.n;k++){await q.setContent(page(k));await q.waitForTimeout(30);await (await q.$('#s')).screenshot({path:path.join(dir,`f${String(k).padStart(4,'0')}.png`)})}
    require('child_process').execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FR.fps||15),'-i',path.join(dir,'f%04d.png'),'-vf','split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=none','-loop','0',out]);fs.rmSync(dir,{recursive:true})}await b.close();console.log('wrote',out,`(${rows.length}x${cols.length})`)})();
