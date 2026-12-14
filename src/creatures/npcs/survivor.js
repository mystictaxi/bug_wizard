// The survivor: a lay brother of the abbey in an undyed wool habit, hood down, rope belt, drawn chibi in the player's proportions, a little smaller
// than him (27 px crown to sole, 18 across with the outline; Gage, Dec 14: at the player's full 31 x 22 he looked huge), a black outline, two tones a material. Lit like Worb: worbLight's steps, a step down
// on the side away from the light, a rim on the outline toward it, black when nothing reaches him; kept by the palette pass (nesKeep).
// Views: front, back, side (mirrored for the left), and crouched hugging his knees, his eyes over them, while he hides.
const SURV={g:{"F":[".....KKKKKKKK.....","...KKhhhhhhhhKK...","..KhhhhhhhhhhhhK..",".KhhhhhhhhhhhhhhK.",".KhhhhhhhhhhhhhhK.",".KhhshhhhshhhshhK.",".KhsssshsssshsshK.",".KssssssssssssssK.",".KssKKssssssKKssK.",".KssKKssssssKKssK.",".KssssssssssssssK.",".KssssssKKssssssK.","..KssssssssssssK..","...KKssssssssKK...","..KrrKKKKKKKKrrK..",".KrrrrrrrrrrrrrrK.",".KrqrrrrrrrrrrqrK.","KrrqrrrrrrrrrrqrrK","KrrqrrrssssrrrqrrK","KrrqccccccccccqrrK","KrrqrrrrrrcrrrqrrK","KrrqrrrrrrcrrrqrrK","KrrqrrrrqrrrrrqrrK","KrrqrrrrqrrrrrqrrK","KKKKKKKKKKKKKKKKKK","...KbbbK..KbbbK...","...KKKKK..KKKKK..."],"B":[".....KKKKKKKK.....","...KKhhhhhhhhKK...","..KhhhhhhhhhhhhK..",".KhhhhhhhhhhhhhhK.",".KhhhhhhhhhhhhhhK.",".KhhhhhhhhhhhhhhK.",".KhhhhhhhhhhhhhhK.",".KhhhhhhhhhhhhhhK.",".KhhhhhhhhhhhhhhK.",".KhhhhhhhhhhhhhhK.",".KhhhhhhhhhhhhhhK.",".KshhhhhhhhhhhhsK.","..KhhhhhhhhhhhhK..","...KKssssssssKK...","..KrrqqqqqqqqrrK..",".KrrrqqqqqqqqrrrK.",".KrrrrqqqqqqrrrrK.","KrrqrrrqqqqrrrqrrK","KrrqrrrrrrrrrrqrrK","KrrqccccccccccqrrK","KrrqrrrrqrrrrrqrrK","KrrqrrrrqrrrrrqrrK","KrrqrrrrqrrrrrqrrK","KrrqrrrrqrrrrrqrrK","KKKKKKKKKKKKKKKKKK","...KbbbK..KbbbK...","...KKKKK..KKKKK..."],"S":["....KKKKKKKK......","..KKhhhhhhhhKK....",".KhhhhhhhhhhhhK...","KhhhhhhhhhhhhhhK..","KhhhhhhhhhhhhhhhK.","KhhhhhhhhhhshhshK.","KhhhhhhhhhsssssshK","KhhhhhhhhssssssssK","KhhhhhhhssssKKsssK","KhhhhhhsssssKKsssK","KhhhhhhhssssssssK.",".KhhhhhssssssKKsK.",".KhhhhhsssssssK...","..KKhhhKsssssKK...","...KrrrrKKKKKK....","...KrrrrrrrrrrK...","..KrrrrrrrrrrrK...","..KrrrrqrrrrssK...","..KrrrrqrrrrssK...","..KcccccccccccK...","..KrrrrqrrrcrrK...",".KrrrrrqrrrcrrrK..",".KrrrrrqrrrrrrrK..",".KrrrrrqrrrrrrrrK.",".KKKKKKKKKKKKKKKK.",".....KbbbbbK......",".....KKKKKKK......"],"C":[".....KKKKKKKK.....","...KKhhhhhhhhKK...","..KhhhhhhhhhhhhK..",".KhhhhhhhhhhhhhhK.",".KhhshhhhshhhshhK.",".KhsssshsssshsshK.",".KssKKssssssKKssK.",".KssKKssssssKKssK.","KrrrrrrrrrrrrrrrrK","KrrssrrrrrrrrssrrK","KrrrrrrrrrrrrrrrrK","KKrrrqrrrrrrqrrrKK",".KrrrqrrrrrrqrrrK.","KrrrrqrrrrrrqrrrrK","KKKKKKKKKKKKKKKKKK","..KbbbK....KbbbK..","..KKKKK....KKKKK.."]},cx:9,
  ramp:{h:['#201714','#201714','#48362d','#48362d'],s:['#6c5138','#6c5138','#9e8058','#9e8058'],r:['#2c261e','#2c261e','#54483a','#54483a'],c:['#4a3c22','#4a3c22','#7a6638','#7a6638']},
  key:{h:['h',2],s:['s',2],r:['r',2],q:['r',1],c:['c',2],b:['h',1]},c:new Map()};
function survArt(v,base,rx,ry,warm){const k=v+'|'+base+'|'+rx+'|'+ry+'|'+warm;let cv=SURV.c.get(k);if(cv)return cv;const G=SURV.g[v],H=G.length,W2=G[0].length,at=(x,y)=>x<0||y<0||x>=W2||y>=H?'.':G[y][x];
  cv=document.createElement('canvas');cv.width=W2;cv.height=H;const g=cv.getContext('2d');
  for(let y=0;y<H;y++)for(let x=0;x<W2;x++){const ch=G[y][x];if(ch==='.')continue;let c;
    if(ch==='K'){c='#000000';if(base>-9&&(rx||ry)&&y<H-3&&at(x+rx,y+ry)==='.'&&at(x-rx,y-ry)!=='.')c=warm?'#d06a50':'#806bb8'/* the rim toward the light */}
    else{const[rp,st]=SURV.key[ch];let s=st+base;if(rx&&(x-SURV.cx)*rx<-3)s-=1;/* the side away from the light */c=s<0?'#000000':SURV.ramp[rp][Math.min(3,s)]}
    g.fillStyle=c;g.fillRect(x,y,1,1)}
  SURV.c.set(k,cv);return cv}
function survDraw(f){if(NESA&&!survDraw.k){survDraw.k=1;try{nesKeep(()=>survDraw(f))}finally{survDraw.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),hid=f.state==='hiding'||f.hid,px=gx0+Math.round((X(f.x)-gx0)/u)*u+(hid?Math.round(Math.sin(t*40+(f.ph||0))*.6)*u:0),fy=gy0+Math.round((Y(f.y)+u*6-gy0)/u)*u,
    fa=f.face||0,side=!hid&&Math.abs(Math.cos(fa))>Math.abs(Math.sin(fa))*1.1,v=hid?'C':side?'S':Math.sin(fa)<0?'B':'F',mir=side&&Math.cos(fa)<0,G=SURV.g[v],H=G.length,W2=G[0].length;
  let L=worbLight(f.x,f.y,f);if(v==='B'&&L.base>-9)L={base:Math.min(L.base,-1),rx:L.rx,ry:-1,warm:L.warm}/* from behind: a step darker, rimmed along the top */;
  const cv=survArt(v,L.base,mir?-L.rx:L.rx,L.ry,L.warm),mv=!hid&&(f.mvT||0)>0,f8=mv?Math.floor((f.walk||0)*1.3)%8:0,bob=mv&&f8%4!==0?-1:0,x0=px-SURV.cx*u,y0=fy-H*u;
  ctx.save();ctx.imageSmoothingEnabled=false;if(f.inv>0&&Math.floor(t*20)%2)ctx.globalAlpha=.5;if(f.fade!=null&&f.fade<1)ctx.globalAlpha=f.fade;
  ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(px,fy,u*7,u*2,0,0,6.283);ctx.fill();/* contact shadow */
  if(mir){ctx.translate(px*2,0);ctx.scale(-1,1)}
  const seg=(sx,sy,w,h,dx,dy)=>{if(w>0&&h>0)ctx.drawImage(cv,sx,sy,w,h,x0+(sx+dx)*u,y0+(sy+dy)*u,w*u,h*u)},fr=hid?0:2/* the feet: his last two rows */;
  if(!fr)seg(0,0,W2,H,0,0);
  else{seg(0,0,W2,H-fr,0,bob);if(bob)seg(0,H-fr-1,W2,1,0,0)/* the hem stays down while he bobs */;
    if(v==='S'){const s=[0,1,2,1,0,-1,-2,-1][f8];seg(0,H-fr,W2,fr,s,0)}/* side on: the foot steps out ahead and back */
    else{const a=[0,1,1,0,0,0,0,0][f8],b=[0,0,0,0,0,1,1,0][f8];seg(0,H-fr,SURV.cx,fr,0,-a);seg(SURV.cx,H-fr,W2-SURV.cx,fr,0,-b)}/* each foot lifts in turn */}
  ctx.restore()}
