// Pieces audit (run by build.py): every thing the maps place must be findable.
//  1. every piece has a studio subject (studio:[...] naming real STUDIO_SUBJECTS keys) or says why not (nostudio:'reason')
//  2. every list of world objects a map fills (any top-level array of {x,y} objects, every array in gard, LDG's) is either
//     named by inspect (INSP_SRC in src/debug/inspect.js) or listed there as an effect (INSP_FX: particles, mist ...)
//  3. with --studio (slow, a page load per subject): every scene subject finds its example in its map (STUDIO_AT)
// A new kind of object fails the build until it has a line in inspect. Usage: node tools/audit/pieces.js [--studio] [index.html]
const fs=require('fs'),path=require('path'),os=require('os');const {chromium}=require('playwright');
const ARG=process.argv.slice(2),STU=ARG.includes('--studio'),src=ARG.filter(a=>!a.startsWith('--'))[0]||path.join(__dirname,'../../index.html');let html=fs.readFileSync(src,'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/g).pop();
const names=[...new Set([...js.matchAll(/^(?:const|let|var)\s+([\w$,\s=]+?)(?:=|;)/gm)].flatMap(m=>m[1].split(',').map(s=>s.split('=')[0].trim()).filter(s=>/^[A-Za-z_$][\w$]*$/.test(s))))];
html=html.replace('resize();requestAnimationFrame(frame);','window.EV=s=>eval(s);resize();requestAnimationFrame(frame);');
const tmp=path.join(os.tmpdir(),'audit-'+process.pid+'.html');fs.writeFileSync(tmp,html);
const MAPS={tower:'window.L1FORCE=1;window.EXPLOREFORCE=1;window.TWRFORCE=1;',l1:'window.L1FORCE=1;window.APFORCE=0;',approach:'window.L1FORCE=1;window.APFORCE=1;',courtyard:'window.L1FORCE=1;window.CYFORCE=1;',forest:'window.L1FORCE=1;window.EXPLOREFORCE=1;window.FORESTFORCE=1;',road:'window.L1FORCE=1;window.EXPLOREFORCE=1;window.ROADFORCE=1;',crags:'window.L1FORCE=1;window.EXPLOREFORCE=1;window.CRAGFORCE=1;',crypt:'window.L1FORCE=1;window.EXPLOREFORCE=1;window.CRYPTFORCE=1;'};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+tmp+'#nocrt');await p.waitForFunction(()=>window.EV);const bad=[];
  const pc=await p.evaluate(()=>EV(`Object.values(PIECES).filter(p=>!(p.studio&&p.studio.length)&&!p.nostudio).map(p=>p.id).concat(Object.values(PIECES).flatMap(p=>(p.studio||[]).filter(s=>!STUDIO_SUBJECTS[s]).map(s=>p.id+' -> unknown studio subject '+s)))`));
  for(const id of pc)bad.push('piece '+id+(id.includes('->')?'':': no studio subject (add one, or nostudio:\'why\')'));
  for(const[m,fl]of Object.entries(MAPS)){await p.evaluate(s=>EV("window.TWRFORCE=window.L1FORCE=window.APFORCE=window.CYFORCE=window.FORESTFORCE=window.EXPLOREFORCE=window.BOSSFORCE=window.CARTFORCE=window.SWARMFORCE=window.CRYPTFORCE=window.CRAGFORCE=window.ROADFORCE=0;"+s+"mapSeed=7919;MODE='flame';start();introT=0"),fl);await p.waitForTimeout(400);
    const r=await p.evaluate(ns=>EV(`(()=>{const ok=new Set([...INSP_SRC.map(s=>s.src),...Object.keys(INSP_FX)]),out=[];
      const obj=v=>Array.isArray(v)&&v.length&&v.length<1e5&&v.some(o=>o&&typeof o==='object'&&['x','tx','fx','x0','cx','i'].some(a=>typeof o[a]==='number')&&['y','ty','fy','y0','cy','j'].some(a=>typeof o[a]==='number'));
      for(const n of ${JSON.stringify(ns)}){let v;try{v=eval(n)}catch(e){continue}if(obj(v)&&!ok.has(n))out.push(n+' ('+v.length+')')}
      if(typeof gard!=='undefined'&&gard)for(const[k,v]of Object.entries(gard))if(obj(v)&&!ok.has('gard.'+k))out.push('gard.'+k+' ('+v.length+')');
      if(typeof LDG!=='undefined'&&LDG)for(const[k,v]of Object.entries(LDG))if(Array.isArray(v)&&v.length&&!ok.has('LDG.'+k))out.push('LDG.'+k+' ('+v.length+')');
      const its=inspItems().length;return{out,its}})()`),names);
    for(const n of r.out)bad.push(m+': '+n+' is placed but inspect can\'t name it (add it to INSP_SRC, or INSP_FX if it is an effect)')}
  if(STU){const subs=await p.evaluate(()=>EV("Object.entries(STUDIO_SUBJECTS).filter(([,v])=>v[1]==='scene'&&!(v[2]||{}).off).map(([k])=>k)"));
    for(const k of subs){const q=await b.newPage({viewport:{width:1280,height:800}});await q.goto('file://'+tmp+'#studio&subj='+k+'&nocrt');
      const at=await q.waitForFunction(()=>window.STUDIO_AT!==undefined,null,{timeout:40000}).then(()=>q.evaluate(()=>window.STUDIO_AT)).catch(()=>undefined);
      if(!at)bad.push('studio '+k+': finds nothing to show in its map');await q.close()}}
  await b.close();fs.unlinkSync(tmp);if(errs.length)bad.push(...errs.map(e=>'page error: '+e));
  if(bad.length){console.log('pieces audit FAILED:\n  '+bad.join('\n  '));process.exit(1)}console.log('pieces audit ok ('+Object.keys(MAPS).join(', ')+(STU?', studio':'')+')')})();
