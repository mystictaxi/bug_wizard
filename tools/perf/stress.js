// bug-count stress test: node tools/perf/stress.js <pc|phone> [cpuThrottle] [kinds]
// The game caps live bugs at MAXM (760). Keeps N live bugs on screen around the player (respawning any that die or wander off), steps N up,
// GPU=1 uses the swiftshader GPU path; STEPS=0,100,... sets the counts. Prints median/p95 update+draw ms per frame for each N. Budget for 60 fps is 16.7 ms.
const {chromium,devices}=require('playwright');const fs=require('fs');
const mode=process.argv[2]||'pc',thr=+process.argv[3]||1,kinds=(process.argv[4]||'mite').split(',');
const STEPS=(process.env.STEPS||'0,25,50,100,150,200,300,400,550,750').split(',').map(Number);
(async()=>{const b=await chromium.launch({args:process.env.GPU?['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-gpu-rasterization']:[]});
const p=await b.newPage(mode==='phone'?{...devices['Pixel 7']}:{viewport:{width:1280,height:800}});p.on('pageerror',e=>console.log('ERR',e.message));
let html=fs.readFileSync(process.env.F||'/home/user/bug_wizard/index.html','utf8');const tail='resize();requestAnimationFrame(frame);';const i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);'+html.slice(i);
await p.route('http://game.local/',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('http://game.local/');await p.waitForTimeout(300);
const E=s=>p.evaluate(a=>EV(a),s);
await E(`window.L1FORCE=1;MODE='flame';muted=true;mapSeed=11;start();ov.classList.add('hide');state='play';introT=0;banner=null;
for(let i=0;i<20;i++){update(1/60);nestCine=null}window.NN=nests.find(q=>!q.bossOnly);NN.found=1;
P.x=NN.fx+.5;P.y=NN.fy+4.5;window.KS=${JSON.stringify(kinds)};window.TGT=0;
window.ok=(x,y)=>!isSolid(Math.floor(x),Math.floor(y));
window.fill=()=>{for(const m of mites)if(!m.dead&&Math.hypot(m.x-P.x,m.y-P.y)>9)m.dead=1;let n=mites.filter(m=>!m.dead).length,k=0;
 while(n<TGT&&k++<4000){const a=Math.random()*6.283,r=2+Math.random()*6,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r*.7;if(!ok(x,y))continue;
 spawnSmall(KS[n%KS.length],x,y,NN);n++}};
window.hold=()=>{P.inv=9;P.hp=P.max;P.armor=P.amax;P.fuel=100;burnHeld=false;nestCine=null;banner=null};1`);
if(thr>1){const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:thr})}
for(const n of STEPS){const r=await E(`TGT=${n};const U=[],D=[];let live=0;
 for(let f=0;f<150;f++){hold();if(f%10==0)fill();const a=performance.now();update(1/60);const c=performance.now();draw();const d=performance.now();if(f>=30){U.push(c-a);D.push(d-c)}}
 live=mites.filter(m=>!m.dead).length;const q=(A,p)=>{A=A.slice().sort((x,y)=>x-y);return A[Math.floor(A.length*p)]};
 const av=A=>A.reduce((x,y)=>x+y)/A.length;JSON.stringify({n:${n},live,upd:av(U).toFixed(1),draw:av(D).toFixed(1),med:(av(U)+av(D)).toFixed(1)})`);
 const o=JSON.parse(r);console.log(mode,'x'+thr,kinds.join('+'),`bugs ${String(o.live).padStart(4)}  update ${o.upd.padStart(5)}  draw ${o.draw.padStart(5)}  frame ${o.med.padStart(5)} ms  ~${(1000/o.med).toFixed(0)} fps`+(+o.med>16.7?'  <-- over 60fps budget':''))}
await b.close()})();
