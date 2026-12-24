// loot crate (supply drops, the centipede's whip): an iron-strapped chest standing on the floor, old grey wood (the whip's is stained red), footprint 24x7, 7 high.
// No glow and no light of its own: lit like the furniture (the floor's light layer, cold cast, a soft rimLight), a contact shadow, grime rising from the floor; only a dull glint off the hasp now and then
function drawLootCrate(c){const u=Math.max(1,Math.round(TS/16)),ax=Math.round(X(c.x)),ay=Math.round(Y(c.y)+4*u),wh=c.kind==='whip',
    C=wh?{TOP:'#4c3029',TOPL:'#5a3a32',FR:'#231614',FRP:'#2c1c19',FRD:'#130b0a',SEAM:'#190e0c'}:{TOP:'#54473a',TOPL:'#645646',FR:'#241c15',FRP:'#2e251c',FRD:'#130f0b',SEAM:'#1c160f'},
    IR='#20222c',IRL='#4a4e60',
    R=(a,b,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(ax+a*u,ay+b*u,w*u,h*u)},
    art=R=>{// lid: three boards running across, worn front edge, iron straps over it
      R(-12,-14,24,7,C.TOP);R(-11,-12,22,1,C.SEAM);R(-11,-10,22,1,C.SEAM);R(-12,-14,1,7,C.FRD);R(11,-14,1,7,C.FRD);R(-11,-8,22,1,C.TOPL);if((c.x*7|0)&1)R(3,-11,4,1,C.SEAM);
      // front: in shade, the lid's lip over the body, corner posts, grime from the floor
      R(-12,-7,24,7,C.FR);R(-12,-7,24,1,C.FRD);R(-11,-5,22,1,C.SEAM);R(-11,-3,22,1,C.SEAM);R(-12,-7,2,7,C.FRP);R(10,-7,2,7,C.FRP);R(-12,-7,1,7,C.FRD);R(11,-7,1,7,C.FRD);
      for(const bx of[-8,7]){R(bx,-14,1,7,IR);R(bx,-14,1,1,IRL);R(bx,-7,1,7,IR)}R(-1,-8,2,4,IR);R(-1,-8,2,1,IRL);R(-1,-5,1,1,'#0c0a08');
      R(-12,-3,24,3,'rgba(0,0,0,.28)');R(-12,-1,24,1,C.FRD)};
  ctx.save();ctx.imageSmoothingEnabled=false;R(-13,-1,26,2,'rgba(0,0,0,.42)');R(-12,1,24,1,'rgba(0,0,0,.22)');art(R);
  const seen=faceSeen(c.x,Math.floor(c.y));ctx.restore();// drawn with the floor, so the floor's light layer darkens and warms it like the furniture
  rimLight(c.x,c.y+.33,.3,ax-14*u,ay-16*u,28*u,18*u,()=>art((a,b,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(ax+a*u,ay+b*u,w*u,h*u)}),{seen,cold:.35,rk:.3});
  if(seen&&(c.age*.7+c.x)%3<.12&&lightLv(c.x,c.y)>.15)R(0,-8,1,1,'rgba(200,205,220,.5)')}
