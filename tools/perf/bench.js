// steady draw/update benchmark: node tools/perf/bench.js [file.html] [pc|phone]  -> median ms over 3 runs of 100 frames, quiet room vs swarm fight (+120 bugs)
const {chromium,devices}=require('playwright');const fs=require('fs');
const FILE=process.argv[2]||__dirname+'/../../index.html',mode=process.argv[3]||'pc';
(async()=>{const b=await chromium.launch();const p=await b.newPage(mode==='phone'?{...devices['Pixel 7']}:{viewport:{width:1280,height:800}});p.on('pageerror',e=>console.log('ERR',e.message));
let html=fs.readFileSync(FILE,'utf8');const tail='resize();requestAnimationFrame(frame);';const i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);'+html.slice(i).replace('requestAnimationFrame(frame);','');
await p.route('http://game.local/',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('http://game.local/');await p.waitForTimeout(300);
const E=s=>p.evaluate(a=>EV(a),s);
await E(`window.L1FORCE=1;MODE='flame';muted=true;mapSeed=11;start();ov.classList.add('hide');state='play';introT=0;banner=null;Math.random=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
for(let i=0;i<20;i++){update(1/60);nestCine=null}window.NN=nests.find(q=>!q.bossOnly);NN.found=1;
window.tick=()=>{P.inv=9;P.hp=P.max;P.armor=P.amax;P.fuel=100;burnHeld=true;nestCine=null;banner=null;window.BOTAIM=-1.57;update(1/60)};
window.bench=()=>{const r=[];for(let k=0;k<3;k++){let U=0,D=0;const n=100;for(let i=0;i<n;i++){let a=performance.now();tick();U+=performance.now()-a;a=performance.now();draw();D+=performance.now()-a}r.push([U/n,D/n])}r.sort((a,b)=>a[1]-b[1]);return r[1]};1`);
const q=await E(`P.x=NN.fx+.5;P.y=NN.fy+5.5;const t0=tick;window.tick=()=>{t0();mites.length=0;foes.length=0;burnHeld=false};for(let i=0;i<30;i++)tick();const r=bench();window.tick=t0;JSON.stringify(r)`);
const s=await E(`wake(NN);P.x=NN.fx+.5;P.y=NN.fy+4.5;for(let i=0;i<60*20;i++)tick();for(let i=0;i<120;i++)spawnSmall('mite',NN.fx+Math.random()*10-5,NN.fy+2+Math.random()*5,NN);const r=bench();JSON.stringify([...r,mites.filter(m=>!m.dead).length])`);
const [qu,qd]=JSON.parse(q),[su,sd,n]=JSON.parse(s);console.log(`${mode} quiet: update ${qu.toFixed(1)} draw ${qd.toFixed(1)} | swarm(${n}): update ${su.toFixed(1)} draw ${sd.toFixed(1)} ms`);await b.close()})();
