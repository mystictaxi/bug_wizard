// Bakes a creature's frames, as built in code, into its hand-editable sheet in art/ (rules in art/README.md).
//   python3 build.py && node tools/art/bake.js <roll|mount|ghop> [out.png]
//   node tools/art/bake.js <name> --check   reads the committed sheet back and compares it with the code, cell for cell
// Rows S, SE, E, NE, N; columns as SHEETS below. Painted in key colours only; a swatch strip of the key runs under the last row.
// Running it again overwrites any hand edits: once a sheet is edited by hand, the sheet is the creature.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..'),name=process.argv[2],check=process.argv.includes('--check');
const SHEETS={
  roll:{file:'roll.png',page:()=>{RL.code=1;RL.g.clear();return{cw:RL_W,ch:RL_H,key:RL_KEY,cols:RL_COLS.map(([p,f])=>v=>rolGrid(v,p,f))}},
    sheet:()=>RL_SHEET,cols:5},
  mount:{file:'mount.png',page:()=>{MT.code=1;MT.g.clear();return{cw:80,ch:84,key:MT_KEY,cols:MT_COLS.map(([p,f])=>v=>mtGrid(v,p,f))}},
    sheet:()=>MT_SHEET,cols:5},
  ghop:{file:'ghop.png',page:()=>{GHOP.code=1;GHSPR.clear();return{cw:GH_W,ch:GH_H,img:1,key:GH_KEYS,cols:GH_COLS.map(([fr,sm])=>v=>ghopSprite(GH_ROWS[v],fr,sm))}},
    sheet:()=>GH_SHEET,cols:10}};
const S=SHEETS[name];if(!S){console.log('usage: node tools/art/bake.js <'+Object.keys(SHEETS).join('|')+'> [--check]');process.exit(1)}
const out=process.argv[3]&&!process.argv[3].startsWith('--')?process.argv[3]:path.join(root,'art',S.file);
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  let html=fs.readFileSync(path.join(root,'index.html'),'utf8');{const tail='resize();requestAnimationFrame(frame);',i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);'+html.slice(i)}
  await p.route('http://game.local/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('http://game.local/#nocrt');await p.waitForFunction(()=>window.EV);
  /* the cells as {M,S} grids (pmGrid) or as pixels in key colours (a canvas) */
  const job='('+(()=>{const J=(PAGE)();const{cw,ch,cols}=J,rows=5,out=[];
    const hex=c=>'#'+[0,1,2].map(i=>c[i].toString(16).padStart(2,'0')).join('');
    for(let v=0;v<rows;v++)cols.forEach((f,q)=>{const G=f(v);let px;
      if(J.img){const d=G.getContext('2d').getImageData(0,0,cw,ch).data;px=[];for(let i=0;i<cw*ch;i++)px.push(d[i*4+3]?hex(d.slice(i*4,i*4+3)):'')}
      else{const inv={};for(const h in J.key)inv[J.key[h].join('')]=h;px=G.M.map((m,i)=>{if(!m)return'';const h=m==='K'?'#000000':inv[m+G.S[i]]||inv[m+'1'];if(!h)throw new Error('no key for '+m+G.S[i]);return h})}
      out.push({v,q,px})});return{cw,ch,cols:cols.length,key:Object.keys(J.key),cells:out}})+')()';
  const R=await p.evaluate(s=>window.EV(s),job.replace('(PAGE)',S.page.toString().replace(/^\(\)=>/,'(()=>')+')'));
  if(check){/* the sheet as the game reads it against the code's own grids */
    const r=await p.evaluate(s=>window.EV(s),'(async()=>{const T=('+S.sheet.toString()+')();for(let i=0;i<200&&!T.ready;i++)await new Promise(r=>setTimeout(r,20));return T.ready?T.dump():null})()');
    if(!r){console.log('sheet not loaded');process.exit(1)}let bad=0;
    for(const c of R.cells){const g=r[c.v*S.cols+c.q];for(let i=0;i<c.px.length;i++)if((c.px[i]||'')!==(g[i]||'')){bad++;if(bad<5)console.log('differs: row',c.v,'col',c.q,'px',i%R.cw,(i/R.cw)|0,c.px[i],g[i]);}}
    console.log(bad?bad+' pixels differ':name+': sheet matches the code in all '+R.cells.length+' cells');await b.close();process.exit(bad?1:0)}
  const url=await p.evaluate(R=>{const c=document.createElement('canvas');c.width=R.cw*R.cols;c.height=R.ch*5+12;const g=c.getContext('2d');
    for(const k of R.cells)k.px.forEach((h,i)=>{if(!h)return;g.fillStyle=h;g.fillRect(k.q*R.cw+i%R.cw,k.v*R.ch+((i/R.cw)|0),1,1)});
    R.key.forEach((h,i)=>{g.fillStyle=h;g.fillRect(2+i*10,R.ch*5+3,8,8)});return c.toDataURL('image/png')},R);
  fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));console.log('wrote',path.relative(root,out));await b.close()})();
