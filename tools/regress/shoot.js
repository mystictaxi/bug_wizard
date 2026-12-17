// Renders a fixed set of views of the built game with fixed randomness and fixed time, so the same build
// always gives the same pixels. Used to prove a refactor changes nothing:
//   HTML='git show HEAD:index.html' node tools/regress/shoot.js before   (the committed build; HTML = a command printing the page)
//   node tools/regress/shoot.js after         (on the new build)
//   node tools/regress/compare.js before after
// Views: every studio subject at a few facings (studio, #nocrt) and a few Level 1 spots.
// Captures the game canvas itself (the art before the CRT/NES pass, which is switched off: it is most of a frame's cost headless). J=<n> pages at once (default 4).
// Output: tools/regress/out/<name>/*.png (scratch, git-ignored). Optional 2nd arg: a regex of subjects to shoot.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..'),name=process.argv[2]||'cur',only=process.argv[3]?new RegExp(process.argv[3]):null;
const out=path.join(__dirname,'out',name);fs.mkdirSync(out,{recursive:true});
let html=process.env.HTML?require('child_process').execSync(process.env.HTML,{cwd:root,maxBuffer:1<<28}).toString():fs.readFileSync(path.join(root,'index.html'),'utf8');
{const tail='resize();requestAnimationFrame(frame);',i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);'+html.slice(i)}
const subs=JSON.parse(html.match(/^const STUDIO_SUBJECTS=(\{.*?\});$/m)[1]);
// seeded random, frozen clocks, rAF driven by hand (window.__step(n) runs n frames of 1/60 s)
const INIT=`(()=>{window.AudioContext=window.webkitAudioContext=undefined;/* no sound: its clock is real time (the bog's rain draws random numbers by it) */const OI=window.Image;window.__pend=0;window.Image=function(...a){const i=new OI(...a);window.__pend++;const d=()=>window.__pend--;i.addEventListener('load',d);i.addEventListener('error',d);return i};/* images (sprite sheets) count down as they load: wait for none pending before the first frame, or a frame may draw a creature before its sheet is ready */
let s=12345;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
let T=1000;const pn=()=>T;performance.now=pn;Date.now=()=>1.7e12+T;
let q=[];window.requestAnimationFrame=f=>{q.push(f);return q.length};window.cancelAnimationFrame=()=>{};
window.setTimeout=((st)=>(f,ms,...a)=>{const due=T+(ms||0);const tick=()=>{if(T>=due)f(...a);else rq.push(tick)};rq.push(tick);return 0})(window.setTimeout);
window.setInterval=()=>0;const rq=[];
window.__step=n=>{for(let i=0;i<n;i++){T+=1000/60;const r=rq.splice(0);for(const f of r)f();const a=q;q=[];for(const f of a)f(T)}};
})();`;
(async()=>{
  const b=await chromium.launch();let n=0;
  // one page per job; after the first view, each further [file, code] runs code (EV, in the game's scope) and steps 20 frames
  const shot=async(file,hash,frames,more=[])=>{
    const p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
    p.on('pageerror',e=>console.log('ERR',file,e.message));
    await p.addInitScript(INIT);
    await p.route('http://game.local/**',r=>r.fulfill({contentType:'text/html',body:html}));
    await p.goto('http://game.local/'+hash);
    // no NES/CRT pass (a WebGL pass over the finished canvas, ten times the cost of the frame in a headless browser; the views are the canvas under it)
    await p.evaluate(()=>window.EV('RETRO.m=0;RETRO.nes=0'));await p.waitForFunction(()=>window.__pend===0);
    const cap=async f=>{const url=await p.evaluate(()=>document.getElementById('c').toDataURL('image/png'));
      fs.writeFileSync(path.join(out,f),Buffer.from(url.split(',')[1],'base64'));n++};
    await p.evaluate(f=>window.__step(f),frames);await cap(file);
    for(const [f,code] of more){await p.evaluate(c=>{window.EV(c);window.__step(20)},code);await cap(f)}
    await p.close();
  };
  const jobs=[],fails=[];
  for(const k of Object.keys(subs)){if(only&&!only.test(k))continue;
    jobs.push([`studio-${k}-90.png`,`#studio&subj=${k}&ang=90&nocrt`,40,[0,270].map(a=>[`studio-${k}-${a}.png`,`STUDIO.ang=${a}`])]);
  }
  if(!only||only.test('level'))for(const [i,h] of [['0','#l1&nocrt'],['1','#nocrt']])jobs.push([`level-${i}.png`,h,120]);
  // the outdoor levels, started by hand (their hashes open on the title): the courtyard and the approach
  if(!only||only.test('level'))for(const [n,f] of [['court','CYFORCE'],['approach','APFORCE'],['forest','FORESTFORCE']])jobs.push([`level-${n}.png`,'#nocrt',30,[[`level-${n}.png`,`window.${f}=1;MODE='flame';start();window.__step(240)`]]]);// 'level' as the regex: only these
  const W=+(process.env.J||4);await Promise.all([...Array(W)].map(async()=>{while(jobs.length){const j=jobs.shift();try{await shot(...j)}catch(e){fails.push(j[0]);console.log('FAIL',j[0],e.message.split('\n')[0])}}}));
  await b.close();console.log('shot',n,'views into',out+(fails.length?', '+fails.length+' failed':''));
})();
