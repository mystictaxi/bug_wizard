// swarm fps test: node tools/perf/swarm.js <pc|phone> [cpuThrottle] [gpu]   (F=other.html LQ=1 optional). Prints fps, p95 frame ms, update ms, draw ms in a nest swarm fight.
const {chromium,devices}=require('playwright');const fs=require('fs');
const mode=process.argv[2]||'pc',thr=+process.argv[3]||1,gpu=process.argv[4]==='gpu';
(async()=>{const b=await chromium.launch({args:gpu?['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-gpu-rasterization']:[]});
const p=await b.newPage(mode==='phone'?{...devices['Pixel 7']}:{viewport:{width:1280,height:800}});p.on('pageerror',e=>console.log('ERR',e.message));
let html=fs.readFileSync(process.env.F||'/home/user/bug_wizard/index.html','utf8');const tail='resize();requestAnimationFrame(frame);';const i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);'+html.slice(i);
await p.route('http://game.local/',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('http://game.local/');await p.waitForTimeout(300);
const E=s=>p.evaluate(a=>EV(a),s);
await E(`window.L1FORCE=1;MODE='flame';muted=true;mapSeed=11;start();ov.classList.add('hide');state='play';introT=0;banner=null;
for(let i=0;i<20;i++){update(1/60);nestCine=null}window.NN=nests.find(q=>!q.bossOnly);NN.found=1;
const U0=update;window.hold=()=>{P.inv=9;P.hp=P.max;P.armor=P.amax;P.fuel=100;burnHeld=true;nestCine=null;banner=null;window.BOTAIM=-1.57};
window.LQ=!!+'${process.env.LQ||0}';window.UT=0;window.DT=0;update=function(d){hold();const a=performance.now();U0(d);UT+=performance.now()-a};const D0=draw;draw=function(){const a=performance.now();D0();DT+=performance.now()-a};
wake(NN);P.x=NN.fx+.5;P.y=NN.fy+4.5;for(let i=0;i<60*25;i++){update(1/60)}1`);
if(thr>1){const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:thr})}
const run=async nm=>{await E(`window.FPSP=new Promise(res=>{const ts=[];UT=0;DT=0;const f=now=>{ts.push(now);if(ts.length<90)requestAnimationFrame(f);else{const d=[];for(let i=1;i<ts.length;i++)d.push(ts[i]-ts[i-1]);d.sort((a,b)=>a-b);const avg=d.reduce((a,b)=>a+b)/d.length;res({fps:(1000/avg).toFixed(1),p95:d[Math.floor(d.length*.95)].toFixed(1),upd:(UT/d.length).toFixed(1),draw:(DT/d.length).toFixed(1),m:mites.filter(m=>!m.dead).length,cv:cv.width+'x'+cv.height})}};requestAnimationFrame(f)});1`);const r=await p.evaluate(()=>window.FPSP);console.log(mode,'x'+thr,gpu?'gpu':'cpu',nm,JSON.stringify(r))};
await run('swarm');
await E(`for(let i=0;i<120;i++)spawnSmall('mite',NN.fx+Math.random()*10-5,NN.fy+2+Math.random()*5,NN);1`);await run('swarm+120');
await b.close()})();
