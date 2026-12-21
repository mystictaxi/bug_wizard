/* the death blink (Gage, Dec 21: every enemy flashes before it's gone, as the eyeball roller does): a killed bug is drawn on, blinking, for
   MDIE.T s where it fell (frozen), then it's gone */
const MDIE={T:.36,rate:16,L:[]};
function mDieVis(){const L=MDIE.L;for(let i=L.length-1;i>=0;i--)if(t-L[i].t0>MDIE.T||L[i].t0>t)L.splice(i,1);return L.filter(o=>Math.floor((t-o.t0)*MDIE.rate)%2===0).map(o=>o.m)}
function killMite(m){if(m.dead)return;m.dead=true;if(!m.studio&&m.kind!=='moth')MDIE.L.push({m,t0:t});killPop(m.x,m.y,m.r>.25||m.giant);cartOnKill(m);stkKill(m);if(m.kind!=='moth')splatter(m.x,m.y,m.r>.25||m.giant?1:m.kind==='flea'?.3:.6,null);sfx('splat');sfx('squeal');kills++;award(m.kind==='slick'&&m.r>.25?'big':m.giant?'gmilli':m.kind);bestNote(m.larva?'larva':m.wasp?'wasp':m.kind==='slick'&&m.r>.25?'big':m.giant?'gmilli':m.kind);if(m.giant)manaKillDrop(m.x,m.y);
  const col={moth:'#6ab8ff'}[m.kind]||'#5a6e98';burst(m.x,m.y,5,col,3);
  if(m.kind==='sticky'||m.kind==='slug')paint(sticky,m.x,m.y,.8,.3);else if(m.kind==='acid'){puff(m.x,m.y,false);0}else if(false)paint(acid,m.x,m.y,.6,.25);
  else if(m.kind==='moth'){const tx=Math.floor(m.x),ty=Math.floor(m.y);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(!isSolid(tx+a,ty+b))ignite((tx+a)+(ty+b)*W,true);burst(m.x,m.y,12,'#ffcf5a',5)}
  else if(m.kind==='flea'){}
  else if(m.r>.25)paint(slick,m.x,m.y,.95,.35);else paint(slick,m.x,m.y,.16,0);
  if(m.r>.25&&Math.random()<.025)drops.push({x:m.x,y:m.y,v:1,life:14});}
function curl(m,ax,ay){if(m.kind!=='pill'||m.ball>0||m.curlCd>0||(m.nest&&m.nest.cleanup))return false;const l=Math.hypot(ax,ay)||1;sfx('curl');m.ball=2.2;m.vx=ax/l*8.5;m.vy=ay/l*8.5;m.combo=0;return true}

