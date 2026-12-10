// ===== swarm view (V, or #schem): the game seen from above with nothing on top, to work on the swarm alone. Walls are lines, things in the
// rooms are grey blocks, bugs are dots coloured by what they're doing (grey: free swarm; colours: a formation; hollow: holding still before it moves)
let SCHEM=/(^|[#&])schem\b/.test(location.hash),SCHZ=.5;
const SCH_COL={ring:'#ff5050',pulse:'#ffc83c',ray:'#ff8c28',sweep:'#50c8ff',orbit:'#a0ff78',lunge:'#ff50ff'};
// debug (O in the swarm view): empty the woken zone's room of everything standing in it (furniture, columns), to try the swarm in an open room
function schOpen(){const n=nests.find(q=>q.state==='active')||nests.filter(q=>q.state!=='dead'&&!q.bossOnly).sort((a,b)=>Math.hypot(a.fx-P.x,a.fy-P.y)-Math.hypot(b.fx-P.x,b.fy-P.y))[0];if(!n||!n.cells)return;let c=0;
  for(let k=0;k<N;k++){if(!n.cells.includes(cellOf[k]))continue;const v=solid[k];if(v===1||v===6||v===12||v===9||v===11)continue;if(v||furn[k]){solid[k]=0;furn[k]=0;c++}}fieldDirty=true;txt(P.x,P.y-1,'room emptied ('+c+' tiles)','#9fe6e0',16)}
function drawSchem(){const Z=TS*SCHZ,X=v=>VW/2+(v-P.x)*Z,Y=v=>VH/2+30+(v-P.y)*Z;ctx.fillStyle='#0a0a14';ctx.fillRect(0,0,VW,VH);
  const i0=Math.max(0,Math.floor(P.x-VW/2/Z)-1),i1=Math.min(W-1,Math.ceil(P.x+VW/2/Z)+1),j0=Math.max(0,Math.floor(P.y-VH/2/Z)-1),j1=Math.min(H-1,Math.ceil(P.y+VH/2/Z)+1);
  const az=nests.find(n=>n.state==='active'),wallT=v=>v===1||v===6||v===12||v===9;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W,v=solid[k],x=X(i),y=Y(j);if(wallT(v))continue;
    ctx.fillStyle=az&&az.cells&&az.cells.includes(cellOf[k])?'#2c2a40':'#20202e';ctx.fillRect(x,y,Z+.5,Z+.5);
    if(v&&v!==5&&v!==11){ctx.fillStyle='#4a4a58';ctx.fillRect(x+1,y+1,Z-2,Z-2)}
    if(fire&&fire[k]>0){ctx.fillStyle='rgba(255,120,30,.55)';ctx.fillRect(x+Z*.2,y+Z*.2,Z*.6,Z*.6)}
    if(webT&&webT[k]>.3&&!(webB[k]>0)){ctx.strokeStyle='rgba(220,220,230,.25)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Z,y+Z);ctx.moveTo(x+Z,y);ctx.lineTo(x,y+Z);ctx.stroke()}}
  ctx.strokeStyle='#8890b8';ctx.lineWidth=2;ctx.beginPath();for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;if(wallT(solid[k]))continue;const x=X(i),y=Y(j);
    if(j>0&&wallT(solid[k-W])){ctx.moveTo(x,y);ctx.lineTo(x+Z,y)}if(j<H-1&&wallT(solid[k+W])){ctx.moveTo(x,y+Z);ctx.lineTo(x+Z,y+Z)}if(i>0&&wallT(solid[k-1])){ctx.moveTo(x,y);ctx.lineTo(x,y+Z)}if(i<W-1&&wallT(solid[k+1])){ctx.moveTo(x+Z,y);ctx.lineTo(x+Z,y+Z)}}ctx.stroke();
  for(const n of nests){const x=X(n.fx),y=Y(n.fy),hw=NESTB(n)?1.45:.4;ctx.lineWidth=2;ctx.strokeStyle=n.state==='dead'?'#555':'#ff2a2a';if(n.state==='active'){ctx.fillStyle='rgba(255,40,40,.35)';ctx.fillRect(x-Z*hw,y-Z*.4,Z*hw*2,Z*.8)}ctx.strokeRect(x-Z*hw,y-Z*.4,Z*hw*2,Z*.8);
    if(NESTB(n)&&n.state==='active'){const f=n.hp/n.max;ctx.fillStyle='#000';ctx.fillRect(x-Z*1.5,y-Z*1.1,Z*3,5);ctx.fillStyle='#ff4a7a';ctx.fillRect(x-Z*1.5,y-Z*1.1,Z*3*f,5)}}
  if(CART){ctx.fillStyle='#b89a6a';ctx.fillRect(X(CART.x)-Z*.5,Y(CART.y)-Z*.35,Z,Z*.7)}
  for(const c of cents)for(const sg of c.segs){if(sg.hidden)continue;ctx.fillStyle='#a0603a';ctx.beginPath();ctx.arc(X(sg.x),Y(sg.y),Z*.35*(c.sz||1),0,6.283);ctx.fill()}
  for(const f of foes){if(f.dead)continue;ctx.strokeStyle='#c080ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(f.x),Y(f.y),Z*.35,0,6.283);ctx.stroke()}
  for(const b of beetles){if(b.dead)continue;const x=X(b.x),y=Y(b.y),r=Z*.45*(b.big||1);if(b.state==='aim'){ctx.fillStyle='rgba(255,60,60,.25)';for(const[a,c]of lane(b,b.dx,b.dy))ctx.fillRect(X(a),Y(c),Z,Z)}
    ctx.strokeStyle=b.state==='charge'?'#ff5050':'#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(b.face)*r*1.4,y+Math.sin(b.face)*r*1.4);ctx.stroke();
    ctx.fillStyle='#ff5a4a';ctx.fillRect(x-r,y-r-6,2*r*Math.max(0,b.hp/b.max),3)}
  for(const m of mites){if(m.dead)continue;const x=X(m.x),y=Y(m.y),r=Math.max(2.5,m.r*Z*.75),F=m.form,c=F?SCH_COL[F.type]||'#ddd':m.fly?'#9fd0ff':m.thief?'#ffffff':m.ring?'#ff5050':m.loc?'#ffe080':m.scout?'#666':'#9a9a9a',hold=F&&t-m.born<F.hold;
    ctx.beginPath();ctx.arc(x,y,r,0,6.283);if(hold){ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}}
  for(const w of wallBugs){ctx.fillStyle='#6a6a8a';ctx.fillRect(X(w.x)-2,Y(w.j+1)-2,4,4)}
  {const x=X(P.x),y=Y(P.y);ctx.fillStyle=P.inv>0&&Math.floor(t*12)%2?'#0a6':'#00ffc8';ctx.fillRect(x-Z*.28,y-Z*.28,Z*.56,Z*.56);
    if(burnHeld||(mouse&&mouse.held)){const a=P.aim||0,R=flameR()*Z;ctx.fillStyle='rgba(255,140,40,.25)';ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,R,a-.3,a+.3);ctx.closePath();ctx.fill()}}
  // readout
  const svC=ctx;if(typeof hctx!=='undefined'&&hctx){hctx.setTransform(hdpr,0,0,hdpr,0,0);hctx.clearRect(0,0,VW,VH);ctx=hctx}ctx.fillStyle='rgba(0,0,0,.6)';ctx.save();ctx.translate(0,8);ctx.fillRect(8,8,360,az?74:40);ctx.fillStyle='#fff';ctx.font='600 13px Inter,monospace';
  ctx.fillText(`SWARM VIEW${VW>700?' (V · zoom -/= · O empty room)':''}  hp ${P.hp.toFixed(1)}/${P.max}  fuel ${Math.round(P.fuel)}  bugs ${mites.filter(m=>!m.dead).length}`,16,28);
  if(az&&az.arc){const A=az.arc;ctx.fillText(`zone ${az.key||''}  t ${Math.round(az.zt||0)}s  ${NESTB(az)?'nest '+Math.round(az.hp)+'/'+az.max:'beat '+A.beat+'/'+A.end}  ${['chaos','forming','patterns','finale','mop-up'][A.ph]}`,16,48);
    const bp=Math.max(0,1-(t-(A.bt||0))/A.per);ctx.fillStyle=`rgba(255,90,74,${bp})`;ctx.fillRect(16,58,14,14);ctx.fillStyle='#aaa';ctx.fillText(`in room: ${az.cells&&az.cells.includes(cellOf[Math.floor(P.x)+Math.floor(P.y)*W])?'yes':'NO (zone paused)'}`,38,70)}
  else{ctx.fillStyle='#aaa';ctx.fillText(az?'zone active':'no zone active',16,48)}ctx.restore();ctx=svC}
