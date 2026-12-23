// THE LIGHTS SWITCH (button in the corner, or U): shows an interior in full light, so its pieces can be looked over, and back to the dark as it plays.
// There in an interior played from the map editor, and in one whose map says so (paint.inn.look: the test hall).
const looksOn=()=>state!=='title'&&!!INM&&(edPlaying()||!!(L1.inn&&L1.inn.look));
function looksBtn(){const b=document.getElementById('litBtn');if(!b)return;const s=(looksOn()?1:0)+(UNLIT?2:0);if(looksBtn.s===s)return;looksBtn.s=s;b.hidden=!looksOn();document.getElementById('litLbl').textContent=UNLIT?'all on':'dark'}
document.getElementById('litBtn').addEventListener('click',e=>{e.currentTarget.blur();if(looksOn())setUnlit(!UNLIT)});
addEventListener('keydown',e=>{if(INSPECT||e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!=='u'||state!=='play'||!looksOn())return;setUnlit(!UNLIT);e.preventDefault()});
