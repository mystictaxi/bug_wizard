// BLACK SHADING, the way the bigger creatures (about the player's size and up) are shaded: the shadow, painted or on the side away from the light, is black, not a darker tone of its colour;
// its lit parts keep their steps. H in play, or the box in the monster arena's Fight tab, goes back to colour shading to compare; the choice is kept in
// this browser. Read by pmLit (pixel-model.js), ghoulArt and the monastery head with its tongue (skull-chain.js). Small bugs keep their colours (pmLit's col).
const SHB={on:1};try{SHB.on=localStorage.getItem('bw_colorshade')==='1'?0:1}catch(e){}
function shadeBlack(v){SHB.on=v?1:0;try{localStorage.setItem('bw_colorshade',SHB.on?'0':'1')}catch(e){}/* anything already lit is lit again */for(const S of[RL,SL,DF,EB,DFB,MT,GHOUL,SKH,DRG])S.c.clear();for(const sp of PR_G.values())sp.c.clear()}
addEventListener('keydown',e=>{if(state!=='play'||STUDIO||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!=='h'||e.target&&e.target.closest&&e.target.closest('input[type=text],textarea,select')||arenaHeld())return;shadeBlack(!SHB.on);showBanner(SHB.on?'BLACK SHADING':'COLOR SHADING','H to switch','#e8dcc0')});
