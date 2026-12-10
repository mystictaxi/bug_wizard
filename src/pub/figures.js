// ---- the pub's figures: art drawn at one art px per pixel, then lit like every prop (gProp: propTone at foot and top, cold cast, rim light)
const PUBC={};function pubArt(key,w,h,flip,paint){const c=PUBC[key]||(PUBC[key]=document.createElement('canvas'));if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.clearRect(0,0,w,h);
  paint((x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(flip?w-x-ww:x,y,ww,hh)});return c}
function pubTint(src,col){const c=PUBC['tint'+src.width+'x'+src.height]||(PUBC['tint'+src.width+'x'+src.height]=document.createElement('canvas'));c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';return c}
// blit a figure with its feet (art row fr, column ax) on the floor point (wx,wy); o.outline: a 1-px outline in that colour (the pink tell); o.flash: a white hit flash
function pubBlit(src,wx,wy,ax,fr,o){o=o||{};const u=Math.max(1,Math.round(TS/16)),sw=src.width,sh=src.height,dx=Math.round(X(wx))-ax*u,dy=Math.round(Y(wy)+u*6)-(fr+1+(o.z||0))*u;
  if(o.outline){const tc=pubTint(src,o.outline);ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=o.oa??1;for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])ctx.drawImage(tc,0,0,sw,sh,dx+a*u,dy+b*u,sw*u,sh*u);ctx.restore()}
  gProp(src,sw,sh,dx,dy,wx,wy,(sh+(o.z||0))/16,o.cold??.12,.6);
  if(o.flash>0){const tc=pubTint(src,'#e8e4ec');ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=Math.min(1,o.flash);ctx.drawImage(tc,0,0,sw,sh,dx,dy,sw*u,sh*u);ctx.restore()}
  return[dx,dy,u]}
// like withFrontFurn, for any figure: furniture in the two rows south of it covers it (own: its own tile's piece too, e.g. a chair back in front of a sitter)
function withFrontAt(x,y,fn,own){const pj=Math.floor(y),pi=Math.floor(x),ks=[];for(let j=pj+(own?0:1);j<=pj+2&&j<H;j++)for(let i=pi-1;i<=pi+1;i++){if(i<0||i>=W||(j===pj&&i!==pi))continue;const k=i+j*W;if(furn[k]&&solid[k]===2)ks.push(k)}
  if(!ks.length){fn();return}const c0=ctx.canvas,w=c0.width,h=c0.height;let A=withFrontAt.A,B=withFrontAt.B;if(!A){A=withFrontAt.A=document.createElement('canvas');B=withFrontAt.B=document.createElement('canvas')}if(A.width!==w||A.height!==h){A.width=B.width=w;A.height=B.height=h}
  const m=ctx.getTransform(),a=A.getContext('2d'),b=B.getContext('2d'),sv=ctx;for(const g of[a,b]){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.setTransform(m);g.imageSmoothingEnabled=false}
  ctx=a;try{fn()}finally{ctx=b}try{for(const k of ks)drawFurn(X(k%W),Y((k/W)|0),k%W,(k/W)|0,k)}finally{ctx=sv}
  a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='destination-out';a.drawImage(B,0,0);a.globalCompositeOperation='source-over';ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(A,0,0);ctx.restore()}

// Joryn: the player's own cloak colours; unmasked his face is near-ghoul (a skull's sockets, sunken cheeks, thin hair). Seated, front view, 30x21, feet at row 20, column 15.
const JC={b:'#44524a',d:'#2a332e',l:'#58665c',sk:'#968a78',sm:'#6a5e52',sd:'#3a302c',ey:'#0a0808',hr:'#7a7468',pi:'#3a2618',bw:'#4e3422',em:'#a8481c',mk:'#2c3430',mkl:'#4a5650',fil:'#141a18',gl:'#05090f',bl:'#7a8088',bll:'#b0b4bc'};
function jorynSeatArt(pose,ember){return pubArt('jy',30,21,false,R=>{const c=15,r=(x,y,w,h,col)=>R(c+x,y,w,h,col);
  r(-4,15,3,6,JC.d);r(1,15,3,6,JC.d);// legs under the table
  r(-7,10,14,5,JC.b);r(-7,10,1,5,JC.d);r(6,10,1,5,JC.d);r(-1,10,1,5,JC.d);for(const[x,y]of[[-7,11],[6,13]])r(x,y,1,1,JC.d);// a very ragged cloak over the shoulders
  r(-6,8,12,2,JC.d);r(-5,8,10,1,JC.b);// the cowl: his hood pushed down round his neck
  const masked=pose==='masked';
  if(masked){r(-4,0,8,9,JC.b);r(-4,0,8,1,JC.l);r(-4,1,1,8,JC.d);r(3,1,1,8,JC.d);r(-3,3,6,6,JC.mk);r(-3,3,6,1,JC.mkl);r(-2,4,1,2,JC.gl);r(1,4,1,2,JC.gl);r(-1,7,2,2,JC.fil)}// hood up, the respirator on
  else{r(-6,3,2,6,JC.d);r(4,3,2,6,JC.d);// the hood's folds behind his head
    r(-2,1,4,1,JC.sm);r(-3,2,6,2,JC.sk);r(-3,4,1,2,JC.sm);r(-2,4,1,2,JC.ey);r(-1,4,2,1,JC.sk);r(-1,5,2,1,JC.sm);r(1,4,1,2,JC.ey);r(2,4,1,2,JC.sm);
    r(-3,6,1,1,JC.sd);r(-2,6,1,1,JC.sk);r(-1,6,2,1,JC.sd);r(1,6,1,1,JC.sk);r(2,6,1,1,JC.sd);r(-2,7,4,1,JC.sm);r(-1,7,1,1,JC.sd);r(1,7,1,1,JC.sd);r(-1,8,2,1,JC.sm);r(-1,9,2,1,JC.sd);
    for(const[x,y,h]of[[-2,1,2],[0,0,2],[2,1,2]])r(x,y,1,h,JC.hr);// thin hair over the skull
    if(pose==='mask1'){r(-3,9,6,3,JC.mk);r(-3,9,6,1,JC.mkl);r(-1,10,2,2,JC.fil);r(-4,10,1,2,JC.sk);r(3,10,1,2,JC.sk)}// lifting the respirator
    else if(pose!=='guard'){r(2,7,1,1,JC.pi);r(3,8,1,1,JC.pi);r(4,6,2,3,JC.bw);r(4,6,2,1,ember>0?JC.em:JC.sd)}}// the pipe, its bowl and ember
  if(pose==='guard'){for(let q=0;q<5;q++)r(-6+q,10-q*2,3,2,JC.b);r(-1,1,2,2,JC.sk)}// forearm up across the face
  if(pose==='strike'){r(-14,9,8,2,JC.b);r(-14,9,8,1,JC.l);r(-15,9,1,2,JC.sk);r(-15,8,1,1,JC.bl);r(-15,7,1,1,JC.bll)}})}// a short blade, thrust at the local (west)
// slumped against a wall after a beating, 22x14, feet at row 13, column 11
function jorynSlumpArt(masked){return pubArt('js',22,14,false,R=>{R(2,11,8,2,JC.d);R(12,11,8,2,JC.d);R(2,13,3,1,'#1a2620');R(17,13,3,1,'#1a2620');R(5,4,12,8,JC.b);R(5,4,12,1,JC.l);R(5,4,1,8,JC.d);R(16,4,1,8,JC.d);R(10,5,1,7,JC.d);
  if(masked){R(7,0,8,5,JC.b);R(8,1,6,4,JC.mk);R(8,1,6,1,JC.mkl);R(9,2,1,1,JC.gl);R(12,2,1,1,JC.gl);R(10,4,2,1,JC.fil)}else{R(6,2,2,4,JC.d);R(14,2,2,4,JC.d);R(8,1,6,1,JC.sm);R(8,2,6,3,JC.sk);R(9,3,1,1,JC.ey);R(12,3,1,1,JC.ey);R(10,4,2,1,JC.sd);R(9,0,1,1,JC.hr);R(12,0,1,1,JC.hr)}})}
// the tank and the torch-gun, leaning on the table while he drinks: 12x20, feet at row 19, column 5 (the player's tank colours)
function jorynKitArt(){return pubArt('jk',12,20,false,R=>{R(1,7,6,12,'#4a4e5c');R(1,7,1,12,'#272a33');R(2,7,1,12,'#7c8292');R(1,6,6,1,'#272a33');R(3,5,2,1,'#272a33');R(1,12,6,1,'#5a3a2a');R(1,17,6,1,'#272a33');
  for(let q=0;q<15;q++){R(10-Math.round(q*.45),3+q,1,1,'#5a3a2a')}R(9,1,2,3,'#5a4a34');R(9,1,2,1,'#2a2018')})}
// the respirator on the table (7x4) and a mug (3x3)
function maskArt(){return pubArt('ma',9,4,false,R=>{R(1,0,6,3,JC.mk);R(1,0,6,1,JC.mkl);R(3,1,2,2,JC.fil);R(0,1,1,1,'#1e2422');R(7,1,1,1,'#1e2422');R(1,3,6,1,'rgba(0,0,0,.35)')})}
function candleArt(){return pubArt('cd',3,7,false,R=>{const f=Math.random()<.5;R(0,6,3,1,'#3a3036');R(1,3,1,3,'#8a8070');R(1,3,1,1,'#a89880');R(1,1,1,2,'#ffb050');if(f)R(1,0,1,1,'#ffe0a0')})}/* a stub of candle on a dish: the flame stays bright (fire) */
function mugArt(){return pubArt('mg',4,4,false,R=>{R(0,0,3,3,'#4a3a2a');R(0,0,3,1,'#2a1e16');R(3,1,1,1,'#3a2c20')})}
// the local: a scavenger, mask off for the sanctuary: goggles pushed up, a scarf, a long patched coat, one dented scrap of plate on the shoulder.
// Side view facing east (flip for west), 24x27, feet at row 26, column 10.
const LC={hr:'#2a2230',sk:'#8e7a6c',sm:'#6a584e',gg:'#3a6e70',gd:'#16343c',sc:'#2e4e50',co:'#4a4038',cd:'#2e2822',cl:'#5e5246',be:'#22201a',pa:'#5a6070',pl:'#7a8290',lg:'#2e2a2a',bo:'#1a1614',bl:'#8a9098',bll:'#c0c4cc',ey:'#120c0c'};
function localArt(pose,f8,flip){return pubArt('lc'+(flip?1:0),24,27,flip,R=>{const c=10;let oy=4;const kneel=pose==='kneel',dead=pose==='dead';
  if(dead){R(c-11,24,5,2,LC.lg);R(c-12,24,2,2,LC.bo);R(c-6,23,10,3,LC.co);R(c-6,23,10,1,LC.cl);R(c-3,22,4,1,LC.pa);R(c+4,23,4,3,LC.sk);R(c+4,23,4,1,LC.hr);R(c+6,24,1,1,LC.ey);R(c+3,23,1,3,LC.sc);R(c-7,26,16,1,'rgba(40,10,18,.6)');return}
  if(kneel)oy+=5;
  const r=(x,y,w,h,col)=>R(c+x,y+oy,w,h,col);
  // legs
  if(kneel){r(-3,13,3,4,LC.lg);r(0,15,4,2,LC.lg);r(-3,17,3,1,LC.bo);r(3,16,2,1,LC.bo)}
  else{const st=[[0,0],[1,-1],[2,-2],[1,-1],[0,0],[-1,1],[-2,2],[-1,1]][f8||0];r(-2+st[1],13,2,5,LC.lg);r(0+st[0],13,2,5,LC.lg);r(-3+st[1],18,3,1,LC.bo);r(0+st[0],18,3,1,LC.bo);r(-2+st[1],17,2,1,LC.bo);r(0+st[0],17,2,1,LC.bo)}
  // coat
  r(-3,5,6,9,LC.co);r(-3,5,1,9,LC.cd);r(2,5,1,9,LC.cl);r(-3,10,6,1,LC.be);r(-4,12,1,2,LC.co);for(const x of[-3,0,2])r(x,14,1,1,LC.cd);r(-1,7,2,2,LC.cd);// patched
  // head: goggles pushed up on the brow, scarf
  r(-2,-3,4,1,LC.hr);r(-3,-2,5,2,LC.hr);r(-1,-1,3,1,LC.gd);r(1,-1,1,1,LC.gg);r(-2,0,4,4,LC.sk);r(-3,0,1,3,LC.hr);r(2,1,1,1,LC.sk);r(1,1,1,1,LC.ey);r(-2,3,4,1,LC.sm);r(-1,4,3,1,LC.sm);r(-3,4,5,1,LC.sc);r(-2,5,4,1,LC.sc);
  r(-3,5,4,2,LC.pa);r(-3,5,4,1,LC.pl);// the scrap pauldron
  // the near arm, and the knife when it comes out
  if(pose==='windup'){r(0,0,2,6,LC.co);r(0,-1,2,1,LC.sm);r(1,-5,1,4,LC.bl);r(1,-6,1,1,LC.bll)}
  else if(pose==='strike'){r(1,6,6,2,LC.co);r(7,6,1,2,LC.sm);r(8,6,4,1,LC.bl);r(12,6,1,1,LC.bll)}
  else if(pose==='kneel'){r(1,7,3,2,LC.co);r(4,8,1,1,LC.sm)}
  else{r(0,6,2,6,LC.cd);r(0,11,2,1,LC.sm)}})}
// the other drinkers: seated with their backs to the room, hunched over their cups; a hood, and a dented old helmet worn as scrap. 16x18, feet row 17, column 8
function drinkerArt(v){return pubArt('dr'+v,16,18,false,R=>{const hd=v?'#3a3440':'#2a2430',co=v?'#3e3a36':'#34303a';R(3,7,10,7,co);R(2,9,1,4,co);R(13,9,1,4,co);R(3,7,10,1,v?'#4e4a44':'#403a46');R(5,14,6,4,'#26222a');
  if(v){R(5,1,6,6,'#4a505a');R(5,1,6,1,'#6a707a');R(4,5,1,2,'#3a4048');R(11,5,1,2,'#3a4048');R(7,3,1,1,'#2a3038')}else{R(5,1,6,7,hd);R(6,0,4,1,hd);R(4,4,1,4,hd);R(11,4,1,4,hd)}})}

