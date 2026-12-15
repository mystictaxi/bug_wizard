// Bakes the dragonfly's frames, as built from its parts (dflyParts/pmGrid), into its hand-editable sheet art/dfly.png.
//   python3 build.py && node tools/art/bake-dfly.js
// Rows S, SE, E, NE, N; columns wings level, up, down, bite wind-up, bite strike; 40x40 a cell.
// Painted in key colours only (DF_RAMP's shadow and lit tones, black outline, red eyes); a swatch strip of the key runs under the last row.
// Running it again overwrites any hand edits: once the sheet is edited by hand, the sheet is the dragonfly.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..'),out=process.argv[2]||path.join(root,'art','dfly.png');
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  let html=fs.readFileSync(path.join(root,'index.html'),'utf8');{const tail='resize();requestAnimationFrame(frame);',i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);'+html.slice(i)}/* the game's scope, as the capture tool reaches it */
  await p.route('http://game.local/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('http://game.local/#nocrt');await p.waitForFunction(()=>window.EV);
  const url=await p.evaluate(s=>window.EV(s),'('+(()=>{DF.code=1;DF.g.clear();const cw=40,ch=40,cols=5,key=sprKey(DF_RAMP,{E:DF_EYE}),inv={};for(const h in key)inv[key[h].join('')]=h;
    const frames=[[1,0],[0,0],[2,0],[0,1],[2,1]];const sw=Object.keys(key),c=document.createElement('canvas');c.width=cw*cols;c.height=ch*5+12;const g=c.getContext('2d');
    for(let v=0;v<5;v++)frames.forEach(([fr,bite],q)=>{if(DF_COLS[fr+'|'+bite]!==q)throw new Error('column order');const G=dflyGrid(v,fr,bite);
      for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const m=G.M[x+y*cw];if(!m)continue;const h=m==='K'?'#000000':m==='E'?DF_EYE:inv[m+G.S[x+y*cw]];if(!h)throw new Error('no key for '+m+G.S[x+y*cw]);g.fillStyle=h;g.fillRect(q*cw+x,v*ch+y,1,1)}});
    sw.forEach((h,i)=>{g.fillStyle=h;g.fillRect(2+i*10,ch*5+3,8,8)});/* the key, for painting with */
    DF.code=0;return c.toDataURL('image/png')})+')()');
  fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));console.log('wrote',path.relative(root,out));await b.close()})();
