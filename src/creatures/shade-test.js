// BLACK SHADING, a test (off unless switched on): every creature's shadow, painted or on the side away from the light, is black instead of a darker
// tone of its colour; its lit parts keep their steps. H in play, or the box in the monster arena's Fight tab; the choice is kept in this browser.
// Read by pmLit (pixel-model.js), ghoulArt and ghopTone, so every creature lit by them follows it.
const SHB={on:0};try{SHB.on=localStorage.getItem('bw_blackshade')==='1'?1:0}catch(e){}
function shadeBlack(v){SHB.on=v?1:0;try{localStorage.setItem('bw_blackshade',SHB.on?'1':'0')}catch(e){}/* anything already lit is lit again */for(const S of[RL,SL,DF,EB,DFB,MT,GHOUL])S.c.clear();for(const sp of PR_G.values())sp.c.clear()}
addEventListener('keydown',e=>{if(state!=='play'||STUDIO||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!=='h'||e.target&&e.target.closest&&e.target.closest('input[type=text],textarea,select')||arenaHeld())return;shadeBlack(!SHB.on);showBanner(SHB.on?'BLACK SHADING':'COLOR SHADING','H to switch','#e8dcc0')});
