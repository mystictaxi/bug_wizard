const {chromium}=require('playwright');const fs=require('fs');
exports.open=async(vw=1280,vh=800)=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:vw,height:vh}});
p.on('pageerror',e=>console.log('ERR',e.message));
let html=fs.readFileSync(require('path').join(__dirname,'../../index.html'),'utf8');const tail='resize();requestAnimationFrame(frame);';
const i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);'+html.slice(i);
await p.route('http://game.local/',r=>r.fulfill({contentType:'text/html',body:html}));
await p.goto('http://game.local/');await p.waitForTimeout(300);return {b,p}};
