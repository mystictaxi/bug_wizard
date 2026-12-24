// ---- the upgrade test room (#upgrades, the title's Upgrade room button): one plain castle hall (levels/upgrades.json) with every
// piece of gear, ring and stone in the bag to try (pause: src/player/gear.js), and with boosts on (BOOSTS) every upgrade orb in a row along its north wall. An orb you take comes back a second later, so you can stack it to 5; a full one stays put
// (taken with the sword in hand, an orb gives its sword version). Bugs keep coming in from the walls. No nests, webs, caches or mana drain
const UPG_BUGS=14,UPG_KINDS=['mite','mite','milli','milli','slick'];
function upgRect(){return L1.regions[0].rects[0]}
function upgSpots(){if(!BOOSTS)return[];const r=upgRect(),ks=Object.keys(MODS),gap=2.4,x0=r[0]+r[2]/2-gap*(ks.length-1)/2;return ks.map((k,i)=>[k,x0+i*gap,r[1]+3.5])}
function upgOrb(k,x,y,rise){drops.push({x,y,kind:'mod',mod:k,grp:'u'+k,upg:k,cache:1,life:1e9,ph:Math.random()*6.283,rise})}
function upgStart(){if(!UPGM||UPGM.room)return;if(UPGM.arena)return arenaStart();UPGM.t={};UPGM.sp=2;for(const[k,x,y]of upgSpots())upgOrb(k,x,y,1)}
function upgTick(dt){if(!UPGM||UPGM.room||state!=='play')return;if(UPGM.arena)return arenaTick(dt);const T=UPGM.t||(UPGM.t={});
  for(const[k,x,y]of upgSpots()){if(drops.some(d=>d.upg===k&&d.life>0)){T[k]=0;continue}if((T[k]=(T[k]||0)+dt)>1)upgOrb(k,x,y,0)}
  /* bugs: a steady supply, coming in at the room's edges away from you */if((UPGM.sp-=dt)>0)return;UPGM.sp=.45;if(mites.filter(m=>!m.dead).length>=UPG_BUGS)return;
  const[x,y,w,h]=upgRect();for(let tr=0;tr<30;tr++){const e=Math.floor(Math.random()*4),u=Math.random(),bx=e<2?x+1.5+u*(w-3):e===2?x+1.5:x+w-1.5,by=e<2?(e?y+h-1.5:y+5.5):y+5.5+u*(h-7);
    if(Math.hypot(bx-P.x,by-P.y)<6||isSolid(Math.floor(bx),Math.floor(by)))continue;spawnSmall(UPG_KINDS[Math.floor(Math.random()*UPG_KINDS.length)],bx,by,null);break}}
/* lit all over so every orb and bug shows: a grid of steady pale lights 5 tiles apart */
function upgLights(add){if(!UPGM||UPGM.room||UPGM.arena&&ARN.dark)return;const[x,y,w,h]=upgRect();for(let j=y+2;j<y+h;j+=5)for(let i=x+2;i<x+w;i+=5)add(i+.5,j+.5,7,.5,'200,210,230',null,NESA)/* lifts the dark only: the floor by him is lit by his torch, as anywhere */}
