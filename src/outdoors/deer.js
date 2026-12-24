// ---- deer: a few does grazing in the long grass. Harmless: they lift their heads when you come near and bound off if you come closer.
// Frames baked once (34x30 art px, facing east; west is the mirror), lit like a prop (cold cast: fur, not stone)
let GDA=null;
function gDeerArt(){if(GDA)return GDA;const Wd=34,Hd=30,C={b:'#3a3440',t:'#4e4854',s:'#2a2530',d:'#16131c',w:'#8a8a96',e:'#060408',h:'#1e1a24'};
  const mk=(F)=>{const c=document.createElement('canvas');c.width=Wd;c.height=Hd;const g=c.getContext('2d'),M=new Uint8Array(Wd*Hd),P=(x,y,k)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=Wd||y>=Hd)return;M[x+y*Wd]=k};
    const ell=(cx,cy,rx,ry,k)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)P(x,y,k)};
    const line=(x0,y0,x1,y1,w,k)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2)+1;for(let q=0;q<=n;q++){const x=x0+(x1-x0)*q/n,y=y0+(y1-y0)*q/n;for(let a=0;a<w;a++)P(x+a-(w>>1),y,k)}};
    const by=17+(F.dy||0);
    // legs behind the body first (the far pair darker), then body, neck, head, near legs
    const leg=(hx,fx,fy,near,hind)=>{const kx=(hx+fx)/2+(hind?-1:1)*(F.bend||0),ky=(by+3+fy)/2;line(hx,by+2,kx,ky,hind?2:1,near?3:4);line(kx,ky,fx,fy,1,near?3:4);P(fx,fy,4)};
    const L=F.legs;leg(L[1][0],L[1][1],L[1][2],false,true);leg(L[3][0],L[3][1],L[3][2],false,false);
    ell(15,by,8.5,3.8,1);ell(10,by-.3,4.4,4.2,1);ell(20.5,by,3.8,3.6,1);
    if(F.head==='up'){line(20,by-2,24,by-8,3,1);ell(25.5,by-9.5,2.6,2,1);line(27,by-9,29,by-8.5,2,1);P(23,by-12,1);P(24,by-13,1);P(25,by-12,1);P(22,by-11,1)}
    else{line(21,by,25.5,by+6,3,1);ell(26.5,by+8,2.4,2,1);line(27.5,by+9,28.5,by+10,2,1);P(24,by+5,1);P(23,by+4,1)}
    leg(L[0][0],L[0][1],L[0][2],true,true);leg(L[2][0],L[2][1],L[2][2],true,false);
    const id=g.createImageData(Wd,Hd),D=id.data,col=k=>k===3?C.s:k===4?C.d:C.b;
    for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){const k=M[x+y*Wd];if(!k)continue;let c=col(k);if(k===1){const up=y>0&&!M[x+(y-1)*Wd],dn=y<Hd-1&&M[x+(y+1)*Wd]!==1;if(up)c=C.t;else if(dn)c=C.s}
      const n=parseInt(c.slice(1),16),q=(x+y*Wd)*4;D[q]=n>>16;D[q+1]=n>>8&255;D[q+2]=n&255;D[q+3]=255}
    g.putImageData(id,0,0);
    // the white of the rump and tail (flashed up when she runs), the eye, a dark muzzle
    g.fillStyle=C.w;if(F.flag){g.fillRect(5,by-5,2,3);g.fillRect(6,by-6,1,1)}else g.fillRect(6,by-2,1,2);g.fillStyle=C.e;if(F.head==='up'){g.fillRect(26,by-10,1,1);g.fillRect(29,by-9,1,1)}else{g.fillRect(27,by+7,1,1);g.fillRect(28,by+10,1,1)}
    const m=document.createElement('canvas');m.width=Wd;m.height=Hd;const mg=m.getContext('2d');mg.translate(Wd,0);mg.scale(-1,1);mg.drawImage(c,0,0);return{R:c,L:m}};
  const st=[[9,9,28],[11,11,28],[20,20,28],[22,22,28]];
  const walk=k=>{const s=[2,0,-2,0][k],l=[1,0,1,0][k];return[[9,9+s,28-(s>0?l:0)],[11,11-s,28-(s<0?l:0)],[20,20-s,28-(s<0?l:0)],[22,22+s,28-(s>0?l:0)]]};
  GDA={graze:[mk({legs:st,head:'down'}),mk({legs:[[9,9,28],[11,11,28],[20,21,28],[22,22,28]],head:'down'})],stand:mk({legs:st,head:'up'}),walk:[0,1,2,3].map(k=>mk({legs:walk(k),head:'up'})),
    hop:[mk({legs:[[8,11,28],[10,12,28],[21,19,28],[22,20,28]],head:'up',dy:2,bend:2,flag:1}),mk({legs:[[8,3,24],[10,4,25],[21,28,22],[22,27,24]],head:'up',flag:1}),mk({legs:[[9,12,23],[11,13,23],[20,17,23],[22,18,23]],head:'up',bend:2,flag:1})]};
  return GDA}
function gDeerFree(x,y){if(x<1||y<1||x>=W-1||y>=H-1)return false;for(const ox of[-.5,0,.5]){const k=Math.floor(x+ox)+Math.floor(y)*W;if(solid[k])return false}return true}
function gDeerTick(dt){const G=gard;if(!G.deer)return;for(const D of G.deer){D.t-=dt;D.ph+=dt;const dx=D.x-P.x,dy=D.y-P.y,dp=Math.hypot(dx,dy),away=Math.atan2(dy,dx);
    if(D.st!=='flee'&&dp<4.2){D.st='flee';D.t=1.8+Math.random()*1.4;D.a=away+(Math.random()-.5)*.6;D.hop=0}
    D.alert=dp<7.5&&D.st!=='flee'?Math.min(1,D.alert+dt*3):Math.max(0,D.alert-dt*.6);
    let sp=0;if(D.st==='flee'){sp=4.8;D.hop+=dt*2.4;let da=Math.atan2(Math.sin(away-D.a),Math.cos(away-D.a));if(dp<6)D.a+=da*Math.min(1,dt*2);if(D.t<=0&&dp>6){D.st='walk';D.t=.8+Math.random()*1.5}else if(D.t<=0)D.t=.5}
    else if(D.st==='walk'){sp=.8;if(D.t<=0||D.alert>.6){D.st='graze';D.t=3+Math.random()*6}}
    else if(D.t<=0&&D.alert<.3){D.st='walk';D.t=1+Math.random()*2.5;D.a=Math.random()*6.283}
    if(sp){const nx=D.x+Math.cos(D.a)*sp*dt,ny=D.y+Math.sin(D.a)*sp*dt;if(gDeerFree(nx,ny)){D.x=nx;D.y=ny}else{const s2=D.side||(D.side=Math.random()<.5?1:-1);D.a+=s2*(1.4+Math.random())}}
    if(Math.abs(Math.cos(D.a))>.15&&sp)D.f=Math.cos(D.a)<0?-1:1;else if(D.alert>.5&&!sp)D.f=P.x<D.x?-1:1}}
function gDrawDeer(D){const A=gDeerArt(),u=Math.max(1,Math.round(TS/16));let fr,z=0;
  if(D.st==='flee'){const k=D.hop%1;fr=A.hop[k<.2?0:k<.7?1:2];z=k<.2?0:Math.sin((k-.2)/.8*Math.PI)*.55}else if(D.st==='walk')fr=A.walk[Math.floor(D.ph*5)%4];else fr=D.alert>.5?A.stand:A.graze[Math.floor(D.ph*.9+D.sd)%2];
  const cv=D.f<0?fr.L:fr.R,dx=Math.round(X(D.x)-17*u),dy=Math.round(Y(D.y)-28*u-z*TS);
  ctx.save();ctx.fillStyle=`rgba(0,0,10,${(.45*(1-z)).toFixed(3)})`;ctx.beginPath();ctx.ellipse(X(D.x),Y(D.y),TS*.55*(1-z*.4),TS*.18,0,0,6.283);ctx.fill();ctx.restore();
  gTarget(D.x-1.1,D.x+1.1,D.y-2,D.y);gProp(cv,34,30,dx,dy,D.x,D.y,1.5,true,.8)}
/* the forest's fungus breathes spores (owner, Dec 9): the castle's spore map (spore[], the drifting motes of updDust) is held up round every trunk
   that carries shelf fungus, thickest at the trunk and gone by 3.5 tiles; kept under the cough line */
function gSporeHold(G){if(!G.forest)return;if(!G.spK){G.spK=[];for(const T of G.trees){if(!gShroomy(T))continue;const cx=T.x+.5,cy=T.y+.5;for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const x=Math.floor(cx)+a,y=Math.floor(cy)+b,d=Math.hypot(x+.5-cx,y+.5-cy);if(d>3.5||x<0||y<0||x>=W||y>=H)continue;const k=x+y*W;if(solid[k]===1)continue;G.spK.push(k,.26*(1-d/3.5)+.04)}}}
  const L=G.spK;for(let i=0;i<L.length;i+=2)if(spore[L[i]]<L[i+1])spore[L[i]]=L[i+1]}
function gardenTick(dt,still){const G=gard;if(!G)return;windTick(dt);gSporeHold(G);if(!still)gDeerTick(dt);/* still: a talk box is open, the animals hold */G.trT-=dt;if(G.trT<=0&&(Math.abs(P.vx)+Math.abs(P.vy)>.3)){G.trT=.08;G.trail.push({x:P.x,y:P.y,a:0})}for(const q of G.trail)q.a+=dt;while(G.trail.length&&G.trail[0].a>1.6)G.trail.shift();
  // the bugs' wakes through the grass
  if(!G.btr)G.btr=[];G.btT=(G.btT||0)-dt;if(G.btT<=0){G.btT=.12;for(const m of mites){if(m.dead||m.fly||Math.abs(m.x-P.x)>18||Math.abs(m.y-P.y)>13)continue;const lx=m.lx??m.x,ly=m.ly??m.y;if(Math.hypot(m.x-lx,m.y-ly)>.05)G.btr.push({x:m.x,y:m.y,a:0});m.lx=m.x;m.ly=m.y}}for(const q of G.btr)q.a+=dt;while(G.btr.length&&(G.btr[0].a>1||G.btr.length>160))G.btr.shift();
  // leaves come down out of the unseen crowns at random: now one, now none for a while, a flurry when a gust shakes the branches
  for(const T of G.trees){if(Math.abs(T.x-P.x)>30||Math.abs(T.y-P.y)>24)continue;T.lt=(T.lt??Math.random()*2)-dt;if(T.lt>0)continue;const n=WIND.g>.6&&Math.random()<.5?(NESA?2:2+Math.floor(Math.random()*4)):1;
    for(let q=0;q<n;q++){const a=Math.random()*6.283,d=Math.sqrt(Math.random());G.leaves.push({x:T.x+.5+Math.cos(a)*d*7,y:T.y+1.8+Math.sin(a)*d*6,z:4+Math.random()*5,ph:Math.random()*6,sp:Math.random(),life:9})}T.lt=(.2+Math.random()*Math.random()*3)/(1+WIND.g*1.8)*(NESA?22:1)}/* nes: only now and then (owner, Dec 9: too many leaves) */
  {/* things on the air: leaves and pale spores come in on the wind from the west and cross the view, racing when a gust hits */
    const hw=VW/TS/2+2,hh=VH/TS/2+3,gx0=camX-hw,gx1=camX+hw,R0=G.rect,inG=(x,y)=>x>R0[0]&&x<R0[0]+R0[2]&&y>R0[1]&&y<R0[1]+R0[3],gu=WIND.g;
    G.air=G.air||[];const pick=()=>({x:gx0-Math.random()*2,y:camY-hh+Math.random()*hh*2});
    G.dlt=(G.dlt||0)-dt*(1+gu*3.5);if(G.dlt<=0){G.dlt=(.55+Math.random()*.6)*(NESA?9:1);const p=pick();if(inG(p.x+3,p.y))G.leaves.push({x:p.x,y:p.y,z:1.5+Math.random()*4,ph:Math.random()*6,sp:Math.random(),life:9,dr:1})}
    while(G.air.length<(G.crag?110:35)){const p=Math.random()<.85&&G.air.length?pick():{x:gx0+Math.random()*hw*2,y:camY-hh+Math.random()*hh*2};G.air.push({x:p.x,y:p.y,z:1+Math.random()*3.2,ph:Math.random()*6.283,sp:.6+Math.random()*.8,s:Math.random()})}
    for(let q=G.air.length-1;q>=0;q--){const A=G.air[q],w=windAt(A.x,A.y);A.x+=(w*1.25*(1+gu*1.5)*A.sp+Math.sin(t*.9+A.ph)*.2)*dt;A.y+=(Math.sin(t*.7+A.ph*1.7)*.22+Math.sin(t*2.3+A.ph)*.08)*dt;A.z=Math.max(.2,A.z+(Math.sin(t*1.1+A.ph)*.25+gu*.12-.08)*dt);if(A.z>4.5)A.z=4.5;
      if(A.x>gx1||A.x<gx0-4||Math.abs(A.y-camY)>hh+1||!inG(A.x,A.y))G.air.splice(q,1)}}
  for(let q=G.leaves.length-1;q>=0;q--){const L=G.leaves[q];if(L.z<=0&&WIND.g>.7&&L.life>1&&Math.random()<dt*.5*(WIND.g-.6)){L.z=.2+Math.random()*.6;L.life=Math.max(L.life,6)}/* a gust picks the fallen leaves up again */
    if(L.z>0){const w=windAt(L.x,L.y),sw=Math.sin(t*(1.3+L.sp)+L.ph);L.x+=(w*1.3*(1+WIND.g*1.3)+sw*.8)*dt;L.y+=Math.sin(t*1.1+L.ph*2)*.25*dt;L.z-=(L.dr&&!NESA?(.05+Math.sin(t*.8+L.ph)*.18):(.32+(1-Math.abs(sw))*.35)*(NESA?1.8:1))*(1-Math.min(.75,WIND.g*.45))*dt;/* nes: they come down within view and land (owner, Dec 9) */if(L.dr&&L.x>camX+VW/TS/2+3){G.leaves.splice(q,1);continue}if(L.z<=0){L.z=0;if(NESA)L.life=Math.min(L.life,4)}/* nes: a landed leaf lies a few seconds, then fades */const k=Math.floor(L.x)+Math.floor(L.y)*W;if(k<0||k>=N||solid[k]===1){G.leaves.splice(q,1);continue}}else{L.life-=dt;if(L.life<=0)G.leaves.splice(q,1)}}
  if(G.leaves.length>200)G.leaves.splice(0,G.leaves.length-200)
  for(const M of G.mist||[]){const w=windAt(M.x,M.y);if(M.dr){const Z=G.mdz;M.x+=(.12+w*.32)*dt;M.y+=Math.sin(t*.11+M.ph)*.05*dt;if(M.x>Z[1]){M.x=Z[0];M.y=Z[2]+Math.random()*Math.random()*(Z[3]-Z[2])}continue}/* the door's banks drift with the wind like the rest, but round and round the doorway, fading in and out at its ends */if(fmOn(G))continue/* the forest's shaped banks stay where they lie (each is fitted to its ground: kept off rock faces and other heights, laid once on the graphics card); their thickness drifts inside them instead */;M.x+=(.12+w*.32)*dt;M.y+=Math.sin(t*.11+M.ph)*.05*dt;if(M.x-M.w>G.rect[0]+G.rect[2]){M.x=G.rect[0]-M.w;M.y=G.rect[1]+3+Math.random()*(G.rect[3]-5)}}}
