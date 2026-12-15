function lightLv(x,y){if(UNLIT)return 1;// how much of the darkness overlay is lifted at (x,y): torch (line of sight) + every light source, same falloff as drawLights
  let keep=1;const d=Math.hypot(LX-x,LY-y),q=d/lastTr;if(q<1){const a=q<.18?1-q/.18*.05:q<.38?.95-(q-.18)/.2*.35:q<.6?.6-(q-.38)/.22*.35:q<.8?.25-(q-.6)/.2*.17:.08-(q-.8)/.2*.08;if(losClear(LX,LY,x,y))keep*=1-a}
  if(d<1.6)keep*=1-.8*(1-d/1.6);
  for(const l of lastLs){const cl=l[5];if(cl&&(x<cl.x0||x>cl.x1||y<cl.y0+1||y>cl.y1))continue;const dd=Math.hypot(l[0]-x,l[1]-y);if(dd<l[2])keep*=1-l[3]*(1-dd/l[2])}
  return 1-keep}
function sightClr(x0,y0,x1,y1){if(UNLIT)return true;if(CEYE&&x0===P.x&&y0===P.y&&(CEYE.open||sightClr0(CEYE.x,CEYE.y,x1,y1)))return true;/* a scene's camera torch: seen from there too */return sightClr0(x0,y0,x1,y1)}
function sightClr0(x0,y0,x1,y1){// same blockers as the light polygons (visPoly)
  const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/.25);for(let q=1;q<n;q++){const v=solid[Math.floor(x0+(x1-x0)*q/n)+Math.floor(y0+(y1-y0)*q/n)*W];if(v===1||v===6||v===4||v===7)return false}return true}
function faceSeen(x,wy){if(UNLIT)return true;// a wall face is seen only from its own side: the floor at its foot (row wy) must be in the player's line of sight
  return sightClr(P.x,P.y,x,wy+.05)}
function pushRoundCols(e,r){// outdoors: the round plinth is drawn wider than its square of solid tiles: keep the player's cloak off it at the sides (a box round the drawn base, out along the shortest way)
  for(const S of L1C){if(S.st!=='fluted'||S.s<3)continue;const ov=S.s*.06+.45,x0=S.x-ov,x1=S.x+S.s+ov,y0=S.y-.3,y1=S.y+S.s+.28;if(e.x<=x0||e.x>=x1||e.y<=y0||e.y>=y1)continue;const dl=e.x-x0,dr=x1-e.x,du=e.y-y0,dd=y1-e.y,m=Math.min(dl,dr,du,dd);if(m===dl)e.x=x0;else if(m===dr)e.x=x1;else if(m===du)e.y=y0;else e.y=y1}}
function rimDith(){}
function supSeen(S,fy){// a column is seen if any floor point round its foot is in sight (one ray to its middle passes through the column itself when you stand beside it)
  const s=S.s,my=fy-s/2;for(const[x,y]of[[S.x+s/2,fy+.5],[S.x+.3,fy+.5],[S.x+s-.3,fy+.5],[S.x-.5,my],[S.x+s+.5,my],[S.x-.5,fy+.3],[S.x+s+.5,fy+.3]])if(sightClr(P.x,P.y,x,y))return true;return false}
const DARK_RIM=.85;
function SEEN(x,y,o){// particles are drawn only where the player has line of sight and there is some light; creatures and drops wherever there is line of sight (the darkness overlay dims them like the floor round them, so beyond the light they are dark shapes under their red eyes, never eyes alone)
  if(UNLIT)return true;if(o&&o._sf===draw.fid)return o._sv;const v=sightClr(P.x,P.y,x,y)&&(!!o||lightLv(x,y)>.03);if(o){o._sf=draw.fid;o._sv=v}return v}
function losClear(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/.3);for(let q=1;q<n;q++){const x=x0+(x1-x0)*q/n,y=y0+(y1-y0)*q/n,v=solid[Math.floor(x)+Math.floor(y)*W];if(v===1||v===6||v===7||v===8||v===10)return false}return true}
const onScreen=(x,y)=>{const sx=X(x),sy=Y(y);return sx>TS*.5&&sx<VW-TS*.5&&sy>TS*1.5&&sy<VH-TS*.5};
