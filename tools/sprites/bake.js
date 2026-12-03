// node tools/sprites/bake.js edited.png [layout.json]
// writes every cell of the sheet that differs from the code art into index.html (the SPR_BAKED line), so the game keeps it for everyone.
// The sheet is the whole truth: a cell left as the code art drops any earlier baked version of it.
const L=require('../objects-sheet/lib');const fs=require('fs');const path=require('path');(async()=>{const [png,js]=process.argv.slice(2);if(!png){console.log('usage: node bake.js edited.png [layout.json]');process.exit(1)}
const {b,p}=await L.open();const url='data:image/png;base64,'+fs.readFileSync(png).toString('base64'),lay=js?fs.readFileSync(js,'utf8'):'null';
const out=JSON.parse(await p.evaluate(a=>EV(a),`(async()=>{SPR_BAKED={};SPR.map.clear();const got=sprApply(await sprImg(${JSON.stringify(url)}),${lay}),o={};for(const k of got)o[k]=SPR.map.get(k).toDataURL();return JSON.stringify(o)})()`));
await b.close();const f=path.join(__dirname,'../../index.html');let s=fs.readFileSync(f,'utf8');const re=/let SPR_BAKED=\{.*?\};\/\/ SPR_BAKED/;if(!re.test(s))throw 'SPR_BAKED line not found';
s=s.replace(re,()=>'let SPR_BAKED='+JSON.stringify(out)+';// SPR_BAKED');fs.writeFileSync(f,s);console.log('baked',Object.keys(out).length,'piece(s):',Object.keys(out).join(', ')||'(none, back to the code art)')})();
