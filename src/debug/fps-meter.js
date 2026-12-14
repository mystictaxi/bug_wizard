// #fps: a small readout in the corner: frames a second, the slowest frames, and how long the game's own work takes each frame (the rest is the browser and graphics card)
if(/(^|[#&])fps\b/.test(location.hash)){const R0=window.requestAnimationFrame.bind(window),FT=[],JT=[];let last=0,shown=0;const d=document.createElement('pre');
  d.style.cssText='position:fixed;right:6px;top:6px;z-index:99;margin:0;padding:4px 7px;background:#0b0c18cc;color:#c4c0f0;font:12px/1.35 monospace;pointer-events:none';
  addEventListener('load',()=>document.body.appendChild(d));
  window.requestAnimationFrame=cb=>R0(ts=>{if(last)FT.push(ts-last);last=ts;const t0=performance.now();cb(ts);JT.push(performance.now()-t0);
    if(ts-shown>1000&&FT.length){shown=ts;const s=a=>a.slice().sort((x,y)=>x-y),f=s(FT),j=s(JT),md=a=>a[a.length>>1];d.textContent=`${Math.round(1000/md(f))} fps  slowest ${f[Math.floor(f.length*.95)].toFixed(0)} ms\ngame work ${md(j).toFixed(1)} ms a frame`;FT.length=0;JT.length=0}})}
