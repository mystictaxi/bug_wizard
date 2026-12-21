// The maps handed in from the editor (levels/maps/, title buttons): each started from its button, played a few seconds with no
// script errors, then the editor's own Check (pmCheck) read out. Exit 1 on a script error or a problem ('err'); warnings are listed.
//   node tools/check/maps.js [name ...]   (default: every map in levels/maps)
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let bad=0;
  const pg=await b.newPage({viewport:{width:1280,height:800}});await pg.goto('file://'+path.resolve(__dirname,'../../index.html'));await pg.waitForTimeout(1500);
  const names=process.argv.slice(2).length?process.argv.slice(2):await pg.evaluate(()=>window.__ENV().ev('PLAYMAPS.map(m=>m._dir)'));
  for(const n of names){const p=await b.newPage({viewport:{width:1280,height:800}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+path.resolve(__dirname,'../../index.html'));await p.waitForTimeout(1500);
    const ok=await p.evaluate(n=>{document.querySelectorAll('details.more').forEach(d=>d.open=true);const el=document.querySelector(`[data-pmap="${n}"]`);if(!el)return 0;el.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1},n);
    if(!ok){console.log(n+': no title button');bad=1;await p.close();continue}
    await p.waitForTimeout(5000);const L=await p.evaluate(n=>window.__ENV().ev(`pmCheck(PLAYMAPS.find(m=>m._dir===${JSON.stringify(n)}))`),n).catch(e=>[{lv:'err',t:'check failed: '+e.message}]);
    const E=(L||[]).filter(f=>f.lv==='err');console.log(`${n}: ${errs.length} script errors, ${E.length} problems, ${(L||[]).length-E.length} warnings`);
    for(const e of errs.slice(0,5))console.log('  ERROR '+e);for(const f of L||[])console.log(`  ${f.lv==='err'?'PROBLEM':'warning'} ${f.t}${f.x!=null?` (tile ${Math.floor(f.x)-6}, ${f.y==null?'-':Math.floor(f.y)-6})`:''}`);
    if(errs.length||E.length)bad=1;await p.close()}
  await b.close();process.exit(bad)})();
