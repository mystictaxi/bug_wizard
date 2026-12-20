/* Frame counter: frames a second, always at the top middle, over the black above the view (phone too). The ` key (or #fps) opens the full box: the slowest frames, how long
   the game's own work takes each frame (the rest is the browser and graphics card), and where that time goes: pfm(part,start) adds to a part
   (update, the world's drawing, the tilted view's cards and uploads, the CRT pass). Closed, the parts cost nothing but a flag check. */
const PFM={on:/(^|[#&])fps\b/.test(location.hash),a:{},d:null,FT:[],JT:[],last:0,shown:0};
function pfm(k,t0){if(PFM.on)PFM.a[k]=(PFM.a[k]||0)+performance.now()-t0}function pfmT(){return PFM.on?performance.now():0}
function pfmBox(){let d=PFM.d;if(!d&&document.body){d=PFM.d=document.createElement('pre');d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:4px;z-index:99;margin:0;padding:3px 6px;background:#0b0c18cc;color:#c4c0f0;font:12px/1.35 monospace;pointer-events:none';document.body.appendChild(d)}return d}
function pfmShow(on){PFM.on=on;PFM.a={};PFM.JT.length=0;PFM.shown=0}
{const R0=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=cb=>R0(ts=>{const FT=PFM.FT,JT=PFM.JT;if(PFM.last&&ts-PFM.last<1000)FT.push(ts-PFM.last);PFM.last=ts;const t0=PFM.on?performance.now():0;cb(ts);if(PFM.on)JT.push(performance.now()-t0);
    if(ts-PFM.shown>1000&&FT.length){PFM.shown=ts;const d=pfmBox();if(!d)return;const s=a=>a.slice().sort((x,y)=>x-y),f=s(FT),md=a=>a[a.length>>1];let t=`${Math.round(1000/md(f))} fps`;
      if(PFM.on&&JT.length){const j=s(JT),nf=JT.length;t+=`  slowest ${f[Math.floor(f.length*.95)].toFixed(0)} ms\ngame work ${md(j).toFixed(1)} ms a frame`+Object.entries(PFM.a).map(([k,v])=>`\n  ${k} ${(v/nf).toFixed(1)}`).join('')+`\nview ${typeof cv!=='undefined'?cv.width+'x'+cv.height:''}  hud ${typeof hud!=='undefined'&&hud?hud.width+'x'+hud.height:''}`}
      d.textContent=t;PFM.a={};FT.length=0;JT.length=0}})}
addEventListener('keydown',e=>{if(e.code==='Backquote'&&!(e.target&&e.target.closest&&e.target.closest('input,select,textarea'))){pfmShow(!PFM.on);e.preventDefault()}});
