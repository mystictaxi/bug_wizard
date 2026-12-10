// a crack found under a burnt piece: its ash and smoke are swept off (the bugs boil out through it) so the crack reads clearly
function clearCrackAsh(n){const cv=n.cover!=null?covers[n.cover]:null,K=new Set();if(cv)for(const k of cv.tiles){const x=k%W,y=(k/W)|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)K.add(x+a+(y+b)*W)}
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)K.add(Math.floor(n.fx)+a+(Math.floor(n.fy)+b)*W);const inK=(x,y)=>K.has(Math.floor(x)+Math.floor(y)*W);
  bones=bones.filter(b=>!(b.p==='ash'&&inK(b.x,b.y)));fog=fog.filter(f=>!(f.smoke&&inK(f.x,f.y)));scorch=scorch.filter(s=>!inK(s.x,s.y));for(const k of K)if(k>=0&&k<N&&fire[k]>0&&!solid[k])fire[k]=0}
function revealCover(cv){if(cv.gone)return;cv.gone=true;const cx=cv.x+cv.w/2,cy=cv.y+cv.h/2;
  if(cv.nest){const n=cv.nest;n.covered=false;n.pendingReveal=true;return}
  if(CARTM){if(cv.loot){matDrop(cx,cy,'salvage',4);lt('decoyS',4);if(cv.loot==='fuel'||cv.loot==='armor')drops.push({x:cx+.7,y:cy,kind:cv.loot,v:cv.loot==='fuel'?35:2,life:1e9});else if(cv.loot==='shield'&&Math.random()<.4)drops.push({x:cx+.7,y:cy,kind:'shield',life:1e9})}}else if(cv.loot){drops.push({x:cx,y:cy,kind:cv.loot,v:cv.loot==='fuel'?35:2,life:90});sfx('pickup')}else txt(cx,cy-.8,'nothing here','#8a94c8',13)}
function coverEdge(cv){for(let tr=0;tr<12;tr++){const s2=Math.floor(Math.random()*4),x=s2===0?cv.x-1:s2===1?cv.x+cv.w:cv.x+Math.floor(Math.random()*cv.w),y=s2===2?cv.y-1:s2===3?cv.y+cv.h:cv.y+Math.floor(Math.random()*cv.h);if(!isSolid(x,y))return[x+.5,y+.5]}return[cv.x+cv.w/2,cv.y+cv.h+.5]}
