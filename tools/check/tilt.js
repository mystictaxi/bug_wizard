// Every map in the view the game is played in (tilted, drawn by the graphics card): opened from the title, walked and cast in with plain fire and with every other core stone.
//   node tools/check/tilt.js [name ...]
// The other checks run under a driven browser, which opens top-down (render/tilt-cam.js), so nothing they do goes through the tilted renderer. A script error, a shader that
// won't build or a view that never tilts fails it. Two pages at a time.
const {chromium}=require('playwright'),path=require('path');
const url='file://'+path.join(__dirname,'..','..','index.html');
const MAPS={castle:'[data-level]',explore:'[data-explore]',forest:'[data-forest]',abbey:'[data-crypt="1"]',maze:'[data-crypt="maze"]',bog:'[data-crag]',tower:'[data-twr]',turtle:'[data-turt]',upgrades:'[data-upg="1"]',arena:'[data-upg="arena"]',swarm:'[data-swarm="play"]',boss:'[data-boss="play"]',pub:'[data-intro]',ride:'[data-ride]',studio:null};
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const maps={...MAPS};{const p=await b.newPage();await p.goto(url);for(const m of await p.$$eval('[data-pmap]',L=>L.map(e=>e.dataset.pmap)))maps['map '+m]=`[data-pmap="${m}"]`;await p.close()}
  const want=process.argv.slice(2),L=Object.keys(maps).filter(m=>!want.length||want.includes(m));let bad=0;
  const one=async m=>{const c=await b.newContext({viewport:{width:640,height:480}}),p=await c.newPage(),er=new Set();p.on('pageerror',e=>er.add(e.message));p.on('console',q=>{if(q.type()==='error'&&!/ERR_|Failed to load/.test(q.text()))er.add(q.text().slice(0,300))});let r=null;
    try{await p.goto(url+(maps[m]?'#tilt':'#studio&subj=wizard&tilt'));await p.waitForFunction(()=>!!window.__ENV);const ev=s=>p.evaluate(s=>window.__ENV().ev(s),s);
      if(maps[m]){await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.click(maps[m],{timeout:30000});await p.waitForFunction(()=>window.__ENV().ev('state!=="title"&&!!P'),null,{timeout:40000});await p.waitForTimeout(800)}else await p.waitForTimeout(1500);
      r=await ev(`(()=>{const out=[];for(const st of [null,...Object.keys(GEAR_IT).filter(s=>GEAR_IT[s].el)]){try{if(P){GEAR.core[0]=st||'fire';P.mana=MANA.max;P.hp=P.max;P.manaDry=0;introT=0;if(STUDIO)STUDIO.anim=st?'fire '+st:'fire'}for(let n=0;n<24;n++){burnHeld=true;if(P)update(1/60);if(n%8===7)draw()}}catch(e){out.push((st||'fire')+': '+e.message+' '+(e.stack||'').split('\\n')[1])}}burnHeld=false;const g=document.getElementById('err');return{out,state,tilt:!!(TILT.act&&TILT.k>0),gl:!!(RETRO.gl&&!RETRO.bad&&TGL.gl&&!TGL.bad)}})()`);
      for(const e of r.out)er.add(e);if(!r.gl)er.add('the graphics card is not drawing it (WebGL, or a shader that did not build)');if(!r.tilt&&!/^(pub|ride|studio)$/.test(m))er.add('never tilted')}catch(e){er.add('stopped: '+e.message.split('\n')[0])}
    await c.close();if(er.size)bad++;console.log(`  ${m}: ${er.size?[...er].slice(0,4).join(' | '):'ok'}${r?` (${r.state}${r.tilt?', tilted':''})`:''}`)};
  const q=[...L];await Promise.all([0,1].map(async()=>{while(q.length)await one(q.shift())}));await b.close();console.log(bad?`${bad} of ${L.length} maps FAILED`:`${L.length} maps ok`);process.exit(bad?1:0)})();
