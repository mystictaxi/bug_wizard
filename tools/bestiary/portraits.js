// Bakes the bestiary portraits: each bug drawn by the studio (its real in-game art) on a clear stage, cropped to its pixels at art scale.
// usage: node tools/bestiary/portraits.js   then   python3 tools/bestiary/embed.py   (writes BEST_ART into src/data/bestiary-art.js and rebuilds)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../..');
const KEYS={dfly:'dfly',sala:'sala',slick:'slick',big:'big',sticky:'sticky',acid:'acid',moth:'moth',slug:'slug',milli:'milli',pill:'pill',ram:'ram',helm:'helm',flea:'flea',locust:'locust',wasp:'wasp',beetle:'beetle',centipede:'centipede',spider:'spider',bomber:'bomber',skull:'skull'};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:800}});p.on('pageerror',e=>console.log('ERR',e.message));
  let html=fs.readFileSync(path.join(root,'index.html'),'utf8');const tail='resize();requestAnimationFrame(frame);';const i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);'+html.slice(i);
  await p.route('http://game.local/**',r=>r.fulfill({contentType:'text/html',body:html}));const out={};
  for(const [key,subj] of Object.entries(KEYS)){
    await p.goto('http://game.local/#studio&subj='+subj+'&anim=idle&ang=135');await p.reload();await p.waitForTimeout(900);
    const r=await p.evaluate(a=>EV(a),`(()=>{const S=STUDIO;window.NOBAR=1;S.bg='clear';S.amb=.95;S.torch=false;S.key.on=true;S.key.i=.8;applyBg&&applyBg();return 1})()`).catch(e=>String(e));
    await p.waitForTimeout(700);
    const d=await p.evaluate(a=>EV(a),`(()=>{const g=cv.getContext('2d'),w=cv.width,h=cv.height,im=g.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(im[(y*w+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
      if(x1<0)return null;const s=1,pad=2;/* the canvas is drawn at art scale (one canvas px an art px) */x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(w-1,x1+pad);y1=Math.min(h-1,y1+pad);
      const c=document.createElement('canvas');c.width=Math.ceil((x1-x0+1)/s);c.height=Math.ceil((y1-y0+1)/s);const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(cv,x0,y0,x1-x0+1,y1-y0+1,0,0,c.width,c.height);
      return {u:c.toDataURL('image/png'),w:c.width,h:c.height,s,bb:[x0,y0,x1,y1],cw:w}})()`);
    if(!d){console.log(key,'EMPTY');continue}out[key]=[d.u,d.w,d.h];console.log(key,d.w+'x'+d.h,'scale',d.s,'bytes',d.u.length,JSON.stringify(d.bb),d.cw)}
  fs.writeFileSync(path.join(__dirname,'portraits.json'),JSON.stringify(out));await b.close()})();
