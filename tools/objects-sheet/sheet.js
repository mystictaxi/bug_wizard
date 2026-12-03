const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
process.chdir(__dirname);(async()=>{const idx=JSON.parse(fs.readFileSync('cap/index.json'));const secs=[...new Set(idx.map(e=>e.sec))];
const cell=e=>`<div class=c><div class=im><img src="data:image/png;base64,${fs.readFileSync(e.file).toString('base64')}"></div><div class=n>${e.name}</div></div>`;
const html=`<html><body style="margin:0;background:#d2d3d8;font:700 17px DejaVu Sans,sans-serif;width:1000px">
<style>.g{display:grid;grid-template-columns:repeat(5,200px);gap:0}.c{border-right:2px solid #14131a;border-bottom:2px solid #14131a;box-sizing:border-box}.im{height:200px;display:flex;align-items:center;justify-content:center;background:#04050d;overflow:hidden}.im img{width:200px;height:200px;image-rendering:pixelated;object-fit:cover}.n{background:#14131a;color:#e8e6ea;text-align:center;padding:8px 0;font-size:16px}h2{margin:0;padding:10px 14px;background:#2a2838;color:#ffcf5a;font-size:18px;letter-spacing:.5px}</style>
${secs.map(s=>`<h2>${s}</h2><div class=g>${idx.filter(e=>e.sec===s).map(cell).join('')}</div>`).join('')}</body></html>`;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:800}});await p.setContent(html);await p.waitForTimeout(300);
await p.screenshot({path:process.argv[2]||'../../docs/objects-sheet.png',fullPage:true});await b.close()})();
