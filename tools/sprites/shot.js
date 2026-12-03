// node shot.js out.png [edited.png]  : screenshot of index.html#sprites (optionally after loading an edited sheet)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>console.log('ERR',e.message));
const html=fs.readFileSync(path.join(__dirname,'../../index.html'),'utf8');await p.route('http://game.local/**',r=>r.fulfill({contentType:'text/html',body:html}));
await p.goto('http://game.local/#sprites');await p.waitForTimeout(800);if(process.argv[3]){await p.setInputFiles('#sprf',process.argv[3]);await p.waitForTimeout(1200)}
console.log(await p.textContent('#sprmsg'));await p.screenshot({path:process.argv[2],fullPage:false});
const dl=await Promise.all([p.waitForEvent('download'),p.click('#spr1')]);await dl[0].saveAs(path.join(__dirname,'cap_sheet.png'));const g=await Promise.all([p.waitForEvent('download'),p.click('#spr2')]);await g[0].saveAs(path.join(__dirname,'cap_guide.png'));await b.close()})();
