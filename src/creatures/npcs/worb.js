// ---------- Worb the wizard (owner's drawing, Dec 10) ----------
// An old hunched wizard: big bald dome (a mark and wrinkles on the brow), little pointed ears, heavy brows whose long wisps sweep up and out, squinting eyes, a long beard down to his knees, a purple robe with
// hanging sleeves, one hand on the beard, the other gripping a tall gnarled staff high by the chest, the wide sleeve falling from the wrist (the staff zigzags in sharp kinks like a lightning bolt; at its top a spike, a bar across and a diagonal down, the orb hanging under the bar), bare feet. Pixel grid at the player's scale
// (29 px from crown to feet, the staff 35), lit in hard palette steps by the lights at his feet (the same light model as the player):
// a step down on the side away from the light, a rim on the outline toward it, black when no light reaches him; the orb always glows faintly.
// Colours are the palette's own (cloak purple, beard the palest periwinkle: never white, staff walnut), kept by the palette pass (nesKeep).
piece('worb',{kind:'char',label:"Worb the wizard",studio:['worb'],drawnBy:'drawNpcs (creatures/npcs/worb.js)'});
let npcs=[];/* standing characters: {kind:'worb',x,y} */
const WORB={g:'..K.........................|.KBK........................|.KBbKKKK....................|..KBBbbbK...................|..KOOoKbnK..................|..KOooKBbK......KKKKK.......|..KoooBbK......KsSsssK......|...KKKBbK.....KsSSSsssK.....|.....KBbK....KsSSSSSsssK....|.....KBbKK..KsSSssSsssssK..K|.....KBbKvK.KsSSSSrSSsssK.Kv|.....KBbKKvKKsSsssSsssssKKvK|.....KBnK.KvKsssssssssssKvK.|.....KBbKKSKvWWWWsssWWWWvKSK|.....KBbK.KssssKKsrsKKssssK.|....KBbKpKKKrKssssrssssKrK..|...KSSSsqpppKKWwssssrwWKK...|...KrsssqpppKqWWwWWwWWwqK...|....KBbKpPpqpqWwwWwwWwwqpK..|....KBnKKPKqpqWwWwwWwWwqpK..|....KBbKKPKqpqvWwwWwWwvqppK.|....KBbKKPpqqqpqvWWwsSSsqppK|.....KBbKPpqqqqqvvWwvKsKqppK|.....KBBbPpqqppqvWwwvqppqppK|.....KBbKPqqpppqvWwwvqpppqpK|....KBbKKPqqpppqqvWwvqpppqpK|...KBbK.KqpppppqqvwwvqppppqK|..KBbbK.KqppppqpqvwvqpqpppqK|...KBbK.KqppppqppqvqppqpppqK|...KBbK.KqpppqpppqqqpppqppqK|...KBbK.KqpppqpppppppppqppqK|...KBnK.KqppqpppppppppppqpqK|...KBbK.KqppqpppqppppqppqpqK|...KBbK..KqKpKqpKpKqpKqKpKKK|...KBbK...K.KKsSKK.KSsK.K...'.split('|'),cx:18,
  ramp:{p:['#482559','#591a7b','#714cb5','#806bb8'],w:['#4d5596','#7880c9','#a2a8e8','#a2a8e8'],b:['#241814','#3f2b23','#51392d','#674b3b'],s:['#7c533e','#8b5625','#c48d44','#e7c478']},
  key:{q:['p',1],p:['p',2],P:['p',3],v:['w',1],w:['w',2],W:['w',3],n:['b',1],b:['b',2],B:['b',3],r:['s',1],s:['s',2],S:['s',3]},fix:{K:'#000000',o:'#186d88',O:'#a2a8e8'},c:new Map()};
function worbArt(base,rx,ry,warm){const k=base+'|'+rx+'|'+ry+'|'+warm;let cv=WORB.c.get(k);if(cv)return cv;const G=WORB.g,H=G.length,W2=G[0].length;cv=document.createElement('canvas');cv.width=W2;cv.height=H;const g=cv.getContext('2d'),at=(x,y)=>x<0||y<0||x>=W2||y>=H?'.':G[y][x];
  for(let y=0;y<H;y++)for(let x=0;x<W2;x++){const ch=G[y][x];if(ch==='.')continue;let c;
    if(WORB.fix[ch]){c=WORB.fix[ch];if(ch==='K'&&base>-9&&(rx||ry)&&at(x+rx,y+ry)==='.'&&(at(x-rx,y-ry)!=='.'))c=warm?'#d06a50':'#806bb8'/* the rim: the outline toward the light */}
    else{const[rp,st]=WORB.key[ch];let s=st+base;if((rx&&(x-WORB.cx)*rx<-3)||(ry<0&&y>H-9))s-=1;/* the side away from the light; his hem when it is behind him */c=s<0?'#000000':WORB.ramp[rp][Math.min(3,s)]}
    g.fillStyle=c;g.fillRect(x,y,1,1)}
  WORB.c.set(k,cv);return cv}
function drawWorb(o){if(NESA&&!drawWorb.k){drawWorb.k=1;try{nesKeep(()=>drawWorb(o))}finally{drawWorb.k=0}return}
  let vx=0,vy=0,I=0,wr=0;for(const l of lastLs){if(l[3]<=.05)continue;const cl=l[5];if(cl&&(o.x<cl.x0||o.x>cl.x1||o.y<cl.y0||o.y>cl.y1))continue;const d=Math.hypot(l[0]-o.x,l[1]-o.y)||1;if(d>=l[2])continue;const q=l[3]*(1-d/l[2]),pc=(l[4]||'255,200,140').split(',');vx+=(l[0]-o.x)/d*q;vy+=(l[1]-o.y)/d*q;I+=q;wr+=(pc[0]-pc[2])*q}
  if(UNLIT)I=1;const base=I>.45?0:I>.22?-1:I>.08?-2:-9,m=Math.hypot(vx,vy),coh=I?m/I:0,rx=coh>.3&&Math.abs(vx/m)>.38?Math.sign(vx):0,ry=coh>.3&&Math.abs(vy/m)>.38?Math.sign(vy):0,cv=worbArt(base,base>-9?rx:0,base>-9?ry:0,wr>40*I?1:0);
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(o.x)-gx0)/u)*u,fy=gy0+Math.round((Y(o.y)+u*6-gy0)/u)*u,H=WORB.g.length;
  ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(px,fy,u*10,u*2.2,0,0,6.283);ctx.fill();/* flat contact shadow under the robe's hem */
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(cv,px-WORB.cx*u,fy-H*u,cv.width*u,H*u);ctx.restore()}
function drawNpcs(vis){for(const o of npcs)if(vis(o.x,o.y)&&o.kind==='worb')drawWorb(o)}
