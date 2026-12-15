// ---- a script error mid-frame used to stop the frame loop dead (the game froze on whatever was last drawn). The loop now carries on,
// and the error shows in a small box in the corner, so it can be read off a screenshot and fixed.
function errShow(e){try{console.error(e);const m=String(e&&e.message||e),s=String(e&&e.stack||'').split('\n').slice(1,4).map(l=>l.trim().replace(/^at /,'').replace(/\(.*?:(\d+):(\d+)\)/,'(line $1)')).join(' < ');
  if(errShow.last===m)return;errShow.last=m;let d=document.getElementById('errBox');if(!d){d=document.createElement('div');d.id='errBox';d.style.cssText='position:fixed;left:6px;bottom:6px;max-width:70vw;z-index:99;font:11px monospace;color:#e8c8a0;background:#2a0c0c;border:1px solid #6a2020;padding:4px 6px;pointer-events:none;white-space:pre-wrap';document.body.appendChild(d)}
  d.textContent='error: '+m+(s?'\n'+s:'')}catch(_){}}
{const f0=frame;frame=function(now){try{f0(now)}catch(e){errShow(e);requestAnimationFrame(frame)}}}
window.addEventListener('error',e=>errShow(e.error||e.message));
