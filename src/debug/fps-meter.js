/* Speed readout (#fps, or the ` key in play): frames a second, the slowest frames, how long the game's own work takes each frame (the rest is the
   browser and graphics card), and where that time goes: pfm(part,start) adds to a part (update, the world's drawing, the tilted view's cards and
   uploads, the CRT pass). Off, it costs nothing but a flag check. */
const PFM={on:/(^|[#&])fps\b/.test(location.hash),a:{},d:null,FT:[],JT:[],last:0,shown:0};
function pfm(k,t0){if(PFM.on)PFM.a[k]=(PFM.a[k]||0)+performance.now()-t0}function pfmT(){return PFM.on?performance.now():0}
function pfmShow(on){PFM.on=on;PFM.a={};PFM.FT.length=0;PFM.JT.length=0;PFM.last=0;let d=PFM.d;
  if(on&&!d){d=PFM.d=document.createElement('pre');d.style.cssText='position:fixed;right:6px;top:6px;z-index:99;margin:0;padding:4px 7px;background:#0b0c18cc;color:#c4c0f0;font:12px/1.35 monospace;pointer-events:none';(document.body||document.documentElement).appendChild(d)}
  if(d)d.style.display=on?'block':'none'}
{const R0=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=cb=>R0(ts=>{if(!PFM.on)return cb(ts);if(PFM.last)PFM.FT.push(ts-PFM.last);PFM.last=ts;const t0=performance.now();cb(ts);PFM.JT.push(performance.now()-t0);
    const FT=PFM.FT,JT=PFM.JT;if(ts-PFM.shown>1000&&FT.length&&PFM.d){PFM.shown=ts;const s=a=>a.slice().sort((x,y)=>x-y),f=s(FT),j=s(JT),md=a=>a[a.length>>1],nf=JT.length;
      PFM.d.textContent=`${Math.round(1000/md(f))} fps  slowest ${f[Math.floor(f.length*.95)].toFixed(0)} ms\ngame work ${md(j).toFixed(1)} ms a frame`+Object.entries(PFM.a).map(([k,v])=>`\n  ${k} ${(v/nf).toFixed(1)}`).join('')+`\nview ${typeof cv!=='undefined'?cv.width+'x'+cv.height:''}  hud ${typeof hud!=='undefined'&&hud?hud.width+'x'+hud.height:''}`;
      PFM.a={};FT.length=0;JT.length=0}})}
if(PFM.on)addEventListener('load',()=>pfmShow(1));
addEventListener('keydown',e=>{if(e.code==='Backquote'&&!(e.target&&e.target.closest&&e.target.closest('input,select,textarea'))){pfmShow(!PFM.on);e.preventDefault()}});
