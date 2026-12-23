// ---------- centipede ----------
let barC=[],recruitT=0;const ZONE_HUSH=60,ZONE_WAVES=5,BREW=3.5,WAKE_R=3.4,key=(x,y)=>x+y*128,SEGR=.95,SPACE=1.5,CENT_START=12,ZONE_R=7;
function newSeg(x,y,born){return{x,y,tx:Math.floor(x),ty:Math.floor(y),a:0,armor:3,flesh:false,det:-1,born:born==null?-9:born,hidden:true}}
function onCent(x,y){for(const c of cents)if(c.tiles&&c.tiles.has(key(x,y)))return true;return false}
function pushCent(o,r,isP){for(const c of cents){const boss=isP&&BC(c);for(let i=boss?0:1;i<c.segs.length;i++){const s=c.segs[i];if(s.hidden)continue;if(boss&&(P.grabbed||P.fly||(i>0&&P.squeeze>0)))continue;const dx=o.x-s.x,dy=o.y-s.y,d=Math.hypot(dx,dy),m=(SEGR*(c.sz||1))*(boss?1.02:.92)+r;if(d<m&&d>1e-4){if(boss&&i>0&&((P.inx||0)*-dx+(P.iny||0)*-dy)/d>.45)P.pressing=true;const nx=s.x+dx/d*m,ny=s.y+dy/d*m;if(!isP){o.x=nx;o.y=ny}else{// slide out in small steps so a big push can never carry you through a wall
      const ex=nx-o.x,ey=ny-o.y,st=Math.max(1,Math.ceil(Math.hypot(ex,ey)/.1));for(let q=0;q<st;q++){const px=o.x+ex/st,py=o.y+ey/st;if(!isSolid(Math.floor(px),Math.floor(py))){o.x=px;o.y=py}else if(!isSolid(Math.floor(px),Math.floor(o.y)))o.x=px;else if(!isSolid(Math.floor(o.x),Math.floor(py)))o.y=py;else break}}
    if(boss&&!(c.stunT>0)&&!(P.squeeze>0)&&(P.knockCd||0)<=0){P.knockCd=.3;P.vx+=dx/d*8;P.vy+=dy/d*8;shake=Math.max(shake,.15);sfx('thud')}}}}}
function centTiles(c){const set=new Set();for(const s of c.segs){if(s.hidden)continue;const x0=Math.floor(s.x),y0=Math.floor(s.y);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=x0+a,y=y0+b;if(Math.hypot(x+.5-s.x,y+.5-s.y)<(SEGR*(c.sz||1))+.2)set.add(key(x,y))}}return set}
function region(c){const occ=c.tiles,px=tileX(P.x),py=tileY(P.y),s=key(px,py);if(occ.has(s))return null;const seen=new Set([s]),q=[[px,py]];let touch=false;
  for(let qi=0;qi<q.length;qi++){if(q.length>70)return null;const[x,y]=q[qi];for(const[a,b]of DIRS){const nx=x+a,ny=y+b,k=key(nx,ny);if(occ.has(k)){touch=true;continue}if(isSolid(nx,ny)||seen.has(k))continue;seen.add(k);q.push([nx,ny])}}
  return touch?q:null}
function layoutCent(c){const tr=c.trail,n=c.segs.length;let i=1,acc=0,need=SPACE*(c.sz||1)*(BC(c)?.74:1),k=tr.length-1;const h=c.segs[0];h.hidden=false;h.tx=Math.floor(h.x);h.ty=Math.floor(h.y);
  let px=h.x,py=h.y;
  while(i<n&&k>=0){const q=tr[k],d=Math.hypot(px-q.x,py-q.y);if(acc+d>=need){const f=(need-acc)/(d||1),x=px+(q.x-px)*f,y=py+(q.y-py)*f,s=c.segs[i];s.x=x;s.y=y;s.hidden=false;s.tx=Math.floor(x);s.ty=Math.floor(y);px=x;py=y;acc=0;i++;continue}acc+=d;px=q.x;py=q.y;k--}
  const o=tr[0];for(;i<n;i++){const s=c.segs[i];s.x=o.x;s.y=o.y;s.hidden=true;s.tx=Math.floor(o.x);s.ty=Math.floor(o.y)}
  for(let j=1;j<n;j++){const s=c.segs[j],f=c.segs[j-1];if(!s.hidden&&Math.hypot(f.x-s.x,f.y-s.y)>.01)s.a=Math.atan2(f.y-s.y,f.x-s.x)}
  if(!c.segs[n-1].hidden&&k>4)tr.splice(0,k-4)}
function steerCent(c,dt,slow){const isSolid=BC(c)?(x,y)=>{if(x<0||y<0||x>=W||y>=H)return true;const k=x+y*W;return solid[k]>0&&furn[k]!==FT.TABLE}:isSolidG;const h=c.segs[0];let tx,ty,spd=3.1;
  if(c.emerge>0||c.segs.some(q=>q.hidden)){tx=h.x+Math.cos(c.heading)*5;ty=h.y+Math.sin(c.heading)*5;spd=c.emerge>0?.6:(BC(c)?3.6:1.4)}
  else if(c.recoil>0&&!c.throes){tx=h.x+(h.x-P.x);ty=h.y+(h.y-P.y);spd=4}
  else if(c.bt){tx=c.bt.x;ty=c.bt.y;spd=c.bt.spd}
  else if(c.trapped){tx=P.x;ty=P.y;spd=4.4}
  else if(c.prey){tx=c.prey.x;ty=c.prey.y;spd=3.8}
  else{const T=target(),d=Math.hypot(h.x-T.x,h.y-T.y);
    if(d>4.5){const[fx,fy]=steer(h.x,h.y,bait?fieldB:fieldP,T.x,T.y);tx=h.x+fx*3;ty=h.y+fy*3;spd=BC(c)?5:3.5}
    else{const R=c.segs.length>=16?3.2:2.6,a=Math.atan2(h.y-T.y,h.x-T.x)+c.dir*.9;tx=T.x+Math.cos(a)*R;ty=T.y+Math.sin(a)*R;if(isSolid(Math.floor(tx),Math.floor(ty))){c.dir*=-1;tx=T.x;ty=T.y}}}
  let want=Math.atan2(ty-h.y,tx-h.x);if(c.unstick>0){c.unstick-=dt;want=c.heading}
  {let rx=0,ry=0;const x0=Math.floor(h.x),y0=Math.floor(h.y);for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){if(!isSolid(x0+a,y0+b))continue;const dx=h.x-(x0+a+.5),dy=h.y-(y0+b+.5),d=Math.hypot(dx,dy);if(d<2.2&&d>.01){const w=(2.2-d)/2.2;rx+=dx/d*w;ry+=dy/d*w}}
   // the boss won't fold back over itself: its own body pushes the head away like a wall
   if(BC(c)){const sz=c.sz||1,RB=2.6*sz;for(let i=4;i<c.segs.length;i++){const sg=c.segs[i];if(sg.hidden)continue;const dx=h.x-sg.x,dy=h.y-sg.y,d=Math.hypot(dx,dy);if(d<RB&&d>.01){const w=(RB-d)/RB*1.6;rx+=dx/d*w;ry+=dy/d*w}}}
   if(rx||ry)want=Math.atan2(Math.sin(want)+ry*1.3,Math.cos(want)+rx*1.3)}
  const probe=(a,d)=>isSolid(Math.floor(h.x+Math.cos(a)*d),Math.floor(h.y+Math.sin(a)*d));
  if(probe(c.heading,1.7)||probe(c.heading,1.1)){const l=probe(c.heading-.75,1.6),r=probe(c.heading+.75,1.6);want=c.heading+(l&&!r?1.5:!l&&r?-1.5:c.dir*1.5)}
  let d=want-c.heading;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;{const tr=BC(c)?(Math.abs(d)>1.4?2.2:1.5):2.6;c.heading+=clamp(d,-tr*dt,tr*dt);if(BC(c)&&Math.abs(d)>1.4)spd*=.75}
  if(slow)spd*=.35;c.wig+=dt*spd*1.5;const hd=c.heading+Math.sin(c.wig)*.38,ox=h.x,oy=h.y;h.x+=Math.cos(hd)*spd*dt;h.y+=Math.sin(hd)*spd*dt;pushSolid(h,.62);h.a=hd;
  const mv=Math.hypot(h.x-ox,h.y-oy);if(mv<spd*dt*.45){c.stuckT+=dt;if(c.stuckT>.3){let bestA=c.heading+Math.PI,bestD=-1;for(let k=0;k<12;k++){const a=k*.5236;let d=0;while(d<6&&!isSolid(Math.floor(h.x+Math.cos(a)*(d+1)),Math.floor(h.y+Math.sin(a)*(d+1))))d++;if(d>bestD){bestD=d;bestA=a}}c.heading=bestA;c.unstick=1.2;c.dir*=-1;c.stuckT=0}}else c.stuckT=0;
  if(mv>.01)c.trail.push({x:h.x,y:h.y});c.paintT-=dt;if(c.paintT<=0){c.paintT=.25;const k=fidx(h.x,h.y);if(k>=0&&!solid[k])slick[k]=Math.min(1.3,slick[k]+.12)}}
function centGrow(c){const h=c.segs[0];c.segs.splice(1,0,newSeg(h.x,h.y,t));c.segs[1].hidden=false}
// draw a sprite lit like the player: a near-black silhouette with a warm rim on the edge facing the light (ldx,ldy in device px)
// shade in three hard bands across a sprite, light side to far side (pixel-art style, not a smooth wash): alpha aN on the side facing the light, aF on the far side
function bandShade(g,w,h,x0,y0,x1,y1,aN,aF,col){const c=col||'3,4,10',gr=g.createLinearGradient(x0,y0,x1,y1),m=(aN+aF)/2;gr.addColorStop(0,`rgba(${c},${aN.toFixed(3)})`);gr.addColorStop(.36,`rgba(${c},${aN.toFixed(3)})`);gr.addColorStop(.37,`rgba(${c},${m.toFixed(3)})`);gr.addColorStop(.66,`rgba(${c},${m.toFixed(3)})`);gr.addColorStop(.67,`rgba(${c},${aF.toFixed(3)})`);gr.addColorStop(1,`rgba(${c},${aF.toFixed(3)})`);g.fillStyle=gr;g.fillRect(0,0,w,h)}
function litSprite(ox,oy,wc,hc,fn,ldx,ldy,rimA,dark,lv){if(!draw.sa){draw.sa=document.createElement('canvas');draw.sb=document.createElement('canvas');draw.sax=draw.sa.getContext('2d');draw.sbx=draw.sb.getContext('2d')}const pa=draw.sa,pb=draw.sb,a=draw.sax,b=draw.sbx,w=Math.ceil(wc*dpr),h=Math.ceil(hc*dpr);if(pa.width!==w||pa.height!==h){pa.width=pb.width=w;pa.height=pb.height=h}
  a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-over';a.globalAlpha=1;a.clearRect(0,0,w,h);a.setTransform(dpr,0,0,dpr,-ox*dpr,-oy*dpr);const sv=ctx;ctx=a;fn();ctx=sv;a.globalAlpha=1;a.setTransform(1,0,0,1,0,0);
  b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='source-over';b.clearRect(0,0,w,h);const rim=rimA>.02&&(ldx||ldy);if(rim){b.drawImage(pa,0,0);b.globalCompositeOperation='destination-out';b.drawImage(pa,-ldx,-ldy);b.globalCompositeOperation='source-in';b.fillStyle=`rgba(255,${180+Math.random()*30|0},100,${rimA.toFixed(2)})`;b.fillRect(0,0,w,h)}
  a.globalCompositeOperation='source-atop';if(lv&&lv[2]>.02){/* lit from one side (the player's torch): the near side lighter, the far side darker, in hard bands */const k=lv[2],cx=w/2,cy=h*.7,L=w*.14;bandShade(a,w,h,cx+lv[0]*L,cy+lv[1]*L*.5,cx-lv[0]*L,cy-lv[1]*L*.5,Math.max(0,dark-.3*k),Math.min(.95,dark+.1*k))}else{a.fillStyle=`rgba(3,4,10,${dark.toFixed(2)})`;a.fillRect(0,0,w,h)}a.globalCompositeOperation='source-over';
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(pa,ox,oy,wc,hc);if(rim)ctx.drawImage(pb,ox,oy,wc,hc);ctx.restore()}
/* the sword upgrades' cut, each in its orb's colour and its own shape, flashed as the blow lands and stepping down to dark (P.cutFx, set by
   swordTick): wide cut an orange fan over the whole arc it covers (a full ring at 5), back cut a red slash cross behind him, long blade a
   green rim at its longer reach */
const CUT_PAL={wide:['#ffe0b0','#ff8a10','#a04800'],bcut:['#ffc0b0','#ff2a2a','#901818'],blade:['#d0ffd8','#2cff6a','#14803c']};
function drawCutFx(){const F=P.cutFx;if(!F||!(F.t>0))return;const u=Math.max(1,Math.round(TS/16)),e=1-F.t/F.T,st=e<.34?0:e<.67?1:2,px=X(P.x),py=Y(P.y)-u*2,
    dot=(x,y,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x/u)*u,Math.round(y/u)*u,u,u)},hid=(ag,rr)=>Math.sin(ag)<0&&Math.abs(Math.cos(ag)*rr)<u*9/* behind his body */,
    col=(k,r)=>CUT_PAL[k][Math.min(2,st+r)];
  ctx.save();
  if(F.w){/* the fan: rings from the reach in toward him, solid at the rim and thinning to a checker inside */const Rp=F.R*TS,rings=Math.max(3,Math.round(Rp*.5/u));
    for(let r=0;r<rings;r++){const rr=Rp-r*u,n=Math.max(6,Math.ceil(F.hw*2*rr/u));for(let q=0;q<=n;q++){const ag=F.A-F.hw+2*F.hw*q/n;if(hid(ag,rr))continue;if(r>1&&((q+r)&1))continue;if(r>rings*.6&&(q+r)%4)continue;
      dot(px+Math.cos(ag)*rr,py+Math.sin(ag)*rr*.62,col('wide',r>1?1:0))}}}
  if(F.l){/* the long blade's rim */const Rp=F.R*TS,hw=F.hw,n=Math.max(6,Math.ceil(hw*2*Rp/u));for(let q=0;q<=n;q++){const ag=F.A-hw+2*hw*q/n,ed=Math.abs(q/n-.5)*2;for(let r=0;r<2;r++){const rr=Rp+u-r*u;if(hid(ag,rr)||ed>.85&&q%2)continue;dot(px+Math.cos(ag)*rr,py+Math.sin(ag)*rr*.62,col('blade',r+(ed>.7?1:0)))}}}
  if(F.bk){/* the cut behind: two crossed slashes, as long as its reach, centred behind him */const B=F.A+Math.PI,Rp=F.bk.R*TS,cx=px+Math.cos(B)*Rp*.75,cy=py+Math.sin(B)*Rp*(Math.sin(B)<0?1.15:.62)*.62-(Math.sin(B)<0?u*6:0)/* above his head when it's behind him up the screen */,L=Rp*.55;
    for(const s of[1,-1]){const a=B+s*.9,dx=Math.cos(a),dy=Math.sin(a)*.62,n=Math.ceil(L*2/u);for(let q=0;q<=n;q++){const f=q/n*2-1,tp=1-Math.abs(f);for(let w=-1;w<=1;w++){if(w&&tp<.4)continue;
      const x=cx+dx*f*L-dy*w*u,y=cy+dy*f*L+dx*w*u*.62;dot(x,y,col('bcut',w?1:0))}}}}
  ctx.restore()}
function drawSwordFx(){drawCutFx();if(!(P.swordT>0))return;if(SWD()){/* the held sword's swoosh: hard pixels on the art grid in a pale arc just past the blade's tip, round his hand height and foreshortened like the blade, the newest brightest; it sweeps the way the blade does */
    const p=1-P.swordT/(P.swDur||SW_DUR),Q=swingPose(p),u=Math.max(1,Math.round(TS/16)),LB=3*MOD('blade')/* long blade: drawn 3 px longer a level */;
    if(!(Q.cut>0))return;const px=X(P.x),py=Y(P.y)-u*(3+9*Q.raise),n=Math.max(2,Math.ceil(Math.abs(Q.d*Q.cut)*20));
    ctx.save();for(let q=0;q<=n;q++){const f=q/n,ag=Q.aUp+Q.d*Q.cut*f,st=f>.7?0:f>.4?1:2;if(st===2&&(WIZ()||q%2)||Q.cut>.92&&st>0)continue;/* solid palette steps, the tail thinned to every other pixel (no soft alpha: the NES pass would eat it) */
      const fs=Q.low?.3:.6+.4*Q.raise*(1-f);const RR=WIZ()?Math.round(swordR()*16):21+LB/* the wizard: at the blade's real reach */;for(const[rr,c]of WIZ()?[[RR,['#bcbcbc','#787878'][st]]]/* the wizard's smear: one ring, two greys */:[[RR,['#fcfcfc','#bcbcbc','#787878'][st]],[RR-2,['#bcbcbc','#787878','#484850'][st]]]){const x=Math.round((px+Math.cos(ag)*rr*u)/u)*u,y=Math.round((py+Math.sin(ag)*rr*u*fs)/u)*u;ctx.fillStyle=c;ctx.fillRect(x,y,u,u)}}ctx.restore();return}
  {const p=1-P.swordT/.24,a0=P.swA-(P.swSweep?3.14:1.15),a1=a0+(P.swSweep?6.28:2.3)*Math.min(1,p*1.6),R=TS*swordR(),px=X(P.x),py=Y(P.y);ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.strokeStyle=`rgba(255,250,235,${.75*(1-p)})`;ctx.lineWidth=TS*.22*(1-p*.5);ctx.lineCap='round';ctx.beginPath();ctx.arc(px,py,R*.85,a0,a1);ctx.stroke();
    ctx.strokeStyle=`rgba(200,220,255,${.4*(1-p)})`;ctx.lineWidth=TS*.08;ctx.beginPath();ctx.arc(px,py,R,a0,a1);ctx.stroke();ctx.restore();
    ctx.strokeStyle='#d8dde4';ctx.lineWidth=Math.max(2,TS*.07);ctx.beginPath();ctx.moveTo(px+Math.cos(a1)*TS*.35,py+Math.sin(a1)*TS*.35);ctx.lineTo(px+Math.cos(a1)*R,py+Math.sin(a1)*R);ctx.stroke()}}
function recoil(c){if(BC(c))return;if(c.recoil<=0)txt(c.segs[0].x,c.segs[0].y-1.2,'RECOILS','#ffffff',15);c.recoil=3.6;c.trapped=false;c.region=null}

function onBeat(){pulse=1}


/* a centipede appears with its whole body already laid out behind the head (clearest of 8 directions), not one segment at a time */
function centBody(c){const h=c.segs[0],step=.1,need=c.segs.length*SPACE*(c.sz||1)*(BC(c)?.74:1)+1,n=Math.ceil(need/step);let best=0,bd=-1;for(let a=0;a<8;a++){const d=a*Math.PI/4;let free=0;for(let q=1;q<=n;q++){if(isSolid(Math.floor(h.x-Math.cos(d)*q*step),Math.floor(h.y-Math.sin(d)*q*step)))break;free=q}if(free>bd){bd=free;best=d}}
c.trail=[];for(let q=bd;q>=1;q--)c.trail.push({x:h.x-Math.cos(best)*q*step,y:h.y-Math.sin(best)*q*step});c.trail.push({x:h.x,y:h.y});c.emerge=0;layoutCent(c)}
