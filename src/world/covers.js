/* a piece drawn whole from its north-west corner (a bed, the high altar): put down if every tile of it is free. It hides nothing until something is put in it */
function coverPut(x,y,w,h,f,free){if(free)for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(!free(x+a,y+b))return null;
  const c={id:covers.length,x,y,w,h,f,nest:null,tiles:[],left:0,loot:null,lair:false,emitT:-99,gone:false};for(let b=0;b<h;b++)for(let a=0;a<w;a++){const k=x+a+(y+b)*W;solid[k]=2;furn[k]=f;coverOf[k]=c.id;c.tiles.push(k)}c.left=c.tiles.length;covers.push(c);return c}
/* a rug lies flat: it is drawn with the pieces above, but it covers no tile, so nothing hides under it and no flame takes it */
function rugPut(x,y,w,h){for(let b=0;b<h;b++)for(let a=0;a<w;a++)furn[x+a+(y+b)*W]=FT.RUG;const c={id:covers.length,x,y,w,h,f:FT.RUG,nest:null,tiles:[],left:0,loot:null,lair:false,emitT:-99,gone:false};covers.push(c);return c}
// a crack found under a burnt piece: its ash and smoke are swept off (the bugs boil out through it) so the crack reads clearly
function clearCrackAsh(n){const cv=n.cover!=null?covers[n.cover]:null,K=new Set();if(cv)for(const k of cv.tiles){const x=k%W,y=(k/W)|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)K.add(x+a+(y+b)*W)}
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)K.add(Math.floor(n.fx)+a+(Math.floor(n.fy)+b)*W);const inK=(x,y)=>K.has(Math.floor(x)+Math.floor(y)*W);
  bones=bones.filter(b=>!(b.p==='ash'&&inK(b.x,b.y)));fog=fog.filter(f=>!(f.smoke&&inK(f.x,f.y)));scorch=scorch.filter(s=>!inK(s.x,s.y));for(const k of K)if(k>=0&&k<N&&fire[k]>0&&!solid[k])fire[k]=0}
function revealCover(cv){if(cv.gone)return;cv.gone=true;const cx=cv.x+cv.w/2,cy=cv.y+cv.h/2;
  if(cv.nest){const n=cv.nest;n.covered=false;n.pendingReveal=true;return}
  if(CARTM){if(cv.loot){matDrop(cx,cy,'salvage',4);lt('decoyS',4);if(cv.loot==='mana'||cv.loot==='kit')drops.push({x:cx+.7,y:cy,kind:cv.loot,v:cv.loot==='mana'?35:2,life:1e9});else if(cv.loot==='shield'&&Math.random()<.4)drops.push({x:cx+.7,y:cy,kind:'shield',life:1e9})}}else if(cv.loot){drops.push({x:cx,y:cy,kind:cv.loot,v:cv.loot==='mana'?35:2,life:90});sfx('pickup')}else txt(cx,cy-.8,'nothing here','#8a94c8',13)}
function coverEdge(cv){for(let tr=0;tr<12;tr++){const s2=Math.floor(Math.random()*4),x=s2===0?cv.x-1:s2===1?cv.x+cv.w:cv.x+Math.floor(Math.random()*cv.w),y=s2===2?cv.y-1:s2===3?cv.y+cv.h:cv.y+Math.floor(Math.random()*cv.h);if(!isSolid(x,y))return[x+.5,y+.5]}return[cv.x+cv.w/2,cv.y+cv.h+.5]}
/* a table with no crack under it can be pushed like any other: the first push takes it off the list of covers, and what was hidden under it goes along with it, there when it burns */
function coverLoose(k){const cv=covers[coverOf[k]];return furn[k]===FT.TABLE&&!cv.nest&&cv.left===cv.tiles.length}
function coverLift(k){if(!coverOf||!(coverOf[k]>=0)||!coverLoose(k))return;const cv=covers[coverOf[k]];cv.gone=true;for(const q of cv.tiles)coverOf[q]=-1;
  if(cv.loot&&(!CARTM||cv.loot==='kit'||cv.loot==='shield'&&Math.random()<.4))drops.push({x:cv.x+cv.w/2,y:cv.y+cv.h/2+.2,kind:cv.loot,v:2,life:1e9,hid:cv.tiles.slice()})}
