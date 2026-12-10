function drawWalls(i0,i1,j0,j1){const jE=Math.min(H-1,j1+7);draw.hjE=jE;{const pk=Math.floor(P.x)+Math.floor(P.y)*W,pr=L1M&&cellOf&&solid[pk]!==1?cellOf[pk]:-1;if(pr!==draw.pRoomT){draw.pRoomT=pr;draw.pRoomA=0}draw.pRoom=pr;draw.pRoomA=Math.min(1,(draw.pRoomA||0)+.06)}
  if(lvl){for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)drawRailTile(i,j,null)}
  if(pit){const e=Math.max(1,Math.round(TS/16));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;if(solid[k])continue;const n2=pit[k-W],s2=pit[k+W],w2=pit[k-1],e2=pit[k+1];if(!(n2||s2||w2||e2))continue;const B=shadeAt(i+.5,j+.5),al=Math.max(0,B-.22)*.9;if(al<.03)continue;const x=X(i),y=Y(j);ctx.fillStyle=`rgba(90,160,255,${al})`;if(n2)ctx.fillRect(x,y,TS,e);if(w2)ctx.fillRect(x,y,e,TS);if(e2)ctx.fillRect(x+TS-e,y,e,TS)}}
  {const e=Math.max(1,Math.round(TS/16));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W,lv=lvl[k];if(!lv||solid[k])continue;const x=X(i),y=Y(j),B=shadeAt(i+.5,j+.5),al=Math.max(0,B-.22)*.8;if(al<.02)continue;
    if(stair[k]){ctx.fillStyle=`rgba(95,108,150,${(al*.22).toFixed(3)})`;for(let q=0;q<2;q++)sdir&&sdir[k]?ctx.fillRect(x+q*TS/2+(sdir[k]===1?0:TS/2-e),y,e,TS):ctx.fillRect(x,y+q*TS/2+TS*.35-e,TS,e)}
    else if(lv===2){ctx.fillStyle=`rgba(90,160,255,${al})`;if(lvl[k-W]<2&&!stair[k-W])ctx.fillRect(x,y,TS,e);if(lvl[k-1]<2&&!stair[k-1])ctx.fillRect(x,y,e,TS);if(lvl[k+1]<2&&!stair[k+1])ctx.fillRect(x+TS-e,y,e,TS)}
    else{ctx.fillStyle=`rgba(120,190,255,${al})`;ctx.fillRect(x,y,TS,e);ctx.fillStyle=`rgba(60,120,240,${al*.6})`;ctx.fillRect(x,y+TS-e,TS,e)}}}
  depthDrawRows(-1e9,j0-1);for(let j=j0;j<=jE;j++){/* a fireplace is set into its wall: drawn right after that wall's row, so the cart, the hawk, bugs and the player in front of it cover it */{const sv=ctx;if(wallMain)ctx=wallMain;drawHearths(i0,i1,j0,j1,h=>h.ty===j-1);ctx=sv}depthDrawRows(j,j);drawSupplyRow(j);drawCocoonRow(j,i0,i1);drawNestRow(j);if(gard)drawGardenRow(j,i0,i1,j0);else if(L1M)imDrawRow(j,i0,i1);if(L1M&&j===Math.max(j0,L1FRONT)){const sv=ctx;if(wallMain)ctx=wallMain;drawL1Flights((x,y,m)=>x>i0-m&&x<i1+m);drawL1RaisedFire();ctx=sv}for(let i=i0;i<=i1;i++){const k=i+j*W,v=solid[k]||(halfAt(k)?7:0);if(v!==1&&v!==6&&v!==7&&v!==4)continue;if(v===7){if(wallMain)ctx=wallMain}else wTarget(i,j);const h=wallH[k]||1.5,x=X(i),yb=Y(j)+TS;
    if(v===7||v===4){drawColumnAt(i,j);if(gard&&wallLay&&draw.gLay&&draw.gLay.length){const gl=draw.gLay.filter(g=>g[4]<=j);if(gl.length){const sv2=ctx;ctx=wallLay;ctx.save();ctx.beginPath();for(const[gx,gy,gw,gh]of gl)ctx.rect(gx,gy,gw,gh);ctx.clip();drawColumnAt(i,j);ctx.restore();ctx=sv2}}continue}// grass behind a column but on the see-through layer: the column goes over it there too
    const gc=ghostCut(k);if(gc!==null){if((isWall(i,j+1)?yb-h*TS:yb)<=gc)continue;ctx.save();ctx.beginPath();ctx.rect(x,gc,TS,yb-gc+1);ctx.clip()}
    const hsS=isWall(i,j+1)?(wallH[k+W]||1.5):0,face=!isWall(i,j+1)||hsS<h-.05,top=yb-TS-h*TS,a=(face?behind(i+.5,j+1,h,.5):behind(i+.5,j+1+Math.min(h,3),h,.5))*1,B=shadeAt(i+.5,j+1.3);{const pr=draw.pRoom,thin=pr>=0&&h>.61&&h<50&&solid[k-W]!==1&&solid[k-W]!==12&&cellOf[k-W]===pr;ctx.globalAlpha=a*(thin?1-.6*(draw.pRoomA||0):1)}/* in the room north of it, the whole south wall thins */
    const nk=wallNicks(i,j,k,x,top,yb,face,h);if(nk){ctx.save();ctx.beginPath();ctx.rect(x-TS*3,top-TS*2,TS*7,yb-top+TS*4);for(const[a2,b2,c2,d2]of nk)ctx.rect(a2,b2,c2,d2);ctx.clip('evenodd')}
    if(face){const fy=top+TS,fh=yb-fy;ctx.imageSmoothingEnabled=false;wallTexCol(i,j+1-h,j+1-hsS,x,yb,j+1);
      if(!(pit&&pit[k+W])){const g=ctx.createLinearGradient(0,yb-TS*.8,0,yb);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,8,.55)');ctx.fillStyle=g;ctx.fillRect(x,yb-TS*.8,TS,TS*.8)}
      if(APM&&h>=4&&!(pit&&pit[k+W]))apFoot(i,j,k,x,yb);
      if(v===6){const hh=hearths.find(q=>q.tx===i&&q.ty===j);if(hh){const ow=TS*1.4,oh=Math.min(fh-TS*.2,TS*1.05),ox=x+TS-ow/2,oy=yb-oh;ctx.fillStyle='#3a4aa0';ctx.fillRect(ox-TS*.15,oy-TS*.2,ow+TS*.3,TS*.2);ctx.fillStyle='#04030a';ctx.fillRect(ox,oy,ow,oh)}}}
    {const e1=Math.max(1,Math.round(TS/16));ctx.fillStyle='#1b2050';ctx.fillRect(x,top,TS,TS);ctx.fillStyle='#262d68';if(!isWall(i,j-1))ctx.fillRect(x,top,TS,e1);if(face){ctx.fillStyle='#0b0e26';ctx.fillRect(x,top+TS-e1,TS,e1)}}
    if(CRM&&NESA&&CMK){/* the crypt: the wall tops take no light (owner, Dec 10): marked in the keep mask, which the palette pass leaves dark; a face drawn later clears its own part of it */const g2=CMK.g;g2.save();g2.setTransform(ctx.getTransform());g2.fillStyle='#0000ff';g2.fillRect(x,top,TS,TS);if(face)g2.clearRect(x,top+TS,TS,yb-top-TS);g2.restore();CMK.any=1}
    shadeWall(i,i+1,j+1,x,x+TS,top,yb);
    {const e=Math.max(1,Math.round(TS/16)),al=Math.max(0,B-.3)*.45;if(al>.02){ctx.fillStyle=`rgba(90,140,230,${al})`;if(!isWall(i,j-1))ctx.fillRect(x,top,TS,e);if(!isWall(i-1,j)&&!(doorMask&&doorMask[k-1]))ctx.fillRect(x,top,e,TS);if(!isWall(i+1,j)&&!(doorMask&&doorMask[k+1]))ctx.fillRect(x+TS-e,top,e,TS);if(face){ctx.fillStyle=`rgba(110,160,240,${al*.8})`;ctx.fillRect(x,top+TS-e,TS,e);if(!(pit&&pit[k+W])){ctx.fillStyle=`rgba(60,120,240,${al*.8})`;ctx.fillRect(x,yb-e,TS,e)}}}}
    if(face&&decoOf&&decoOf[k]>=0&&decoOf[k+1]!==decoOf[k])drawDeco(decor[decoOf[k]],i,x,top,yb);// at its last tile: the faces under it are all drawn
    if(v===6&&face){const hh=hearths.find(q=>q.tx===i&&q.ty===j);if(hh&&hh.lit){const bx=x+TS,by=yb-TS*.2;ctx.save();ctx.globalCompositeOperation='lighter';for(let q=0;q<6;q++){const aa=q/6*6.283+t*3,rr=TS*(.16+.1*Math.sin(t*9+q));ctx.fillStyle=`rgba(255,${120+q*18},40,.7)`;ctx.beginPath();ctx.arc(bx+Math.cos(aa)*TS*.35,by-Math.abs(Math.sin(aa))*TS*.3,rr,0,6.283);ctx.fill()}ctx.restore()}}
    ctx.globalAlpha=1;if(nk)ctx.restore();if(gc!==null)ctx.restore();if(balRail&&balRail[k]){const sv=ctx;if(wallMain)ctx=wallMain;drawBalRail(i,j);ctx=sv}}}depthDrawRows(jE+1,1e9)}
/* the castle's foot outside (approach): a plinth of big rough blocks stepping out from the wall, its top catching the sky; damp rising a tile up the stone
   with moss in the joints (the ivy on it is a garden prop: gDrawIvy). Drawn on the wall face before shadeWall, so it takes
   the walls' own light (veil, flame warmth); the weeds against it are the garden's (gardenProps) */
function apFoot(i,j,k,x,yb){const u=Math.max(1,Math.round(TS/16)),r=q=>((((i+1)*2654435761)^(q*40503+j*977))>>>0)%1000/1000,R=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x+a*u),Math.round(yb+b*u),Math.max(1,Math.round(w*u)),Math.max(1,Math.round(h*u)))};
  /* moss creeping up the mortar a little way above the plinth */for(let m=0;m<4;m++)if(r(m+1)<.55){const ax=Math.floor(r(m+5)*15),ay=-14-Math.floor(r(m+9)*10*r(m+13));R(ax,ay,1+Math.floor(r(m+17)*2),1,m%2?'#1f3a3c':'#1a3034')}
  /* the plinth: two courses of big blocks, the joints staggered and anchored to the world; it steps out 3px, so its top shows as a ledge */
  const T=-13,top=T+3;R(0,T,16,3,'#222a60');R(0,T,16,1,'#262d68');/* the ledge's top, its front edge lit */R(0,top,16,-top,'#1a1f4d');R(0,top,16,1,'#0b0e26');
  for(let c=0;c<2;c++){const y0=top+1+c*5,off=(c?11:0),bw=c?20:24;if(!c)R(0,y0+4,16,1,'#0b0e26');for(let gx=-((i*16+off)%bw);gx<16;gx+=bw)if(gx>=0)R(gx,y0,1,4,'#0b0e26')}
  /* the blocks' grain, like the walls' stone */for(let m=0;m<22;m++){const q=r(m+600);R(Math.floor(r(m+640)*16),top+1+Math.floor(r(m+680)*9),1,1,q<.5?'#171c45':q<.8?'#20265a':'#141842')}
  /* damp: the stone darkens toward the ground */{const g=ctx.createLinearGradient(0,yb-u*26,0,yb);g.addColorStop(0,'rgba(4,8,14,0)');g.addColorStop(1,'rgba(4,8,14,.4)');ctx.fillStyle=g;ctx.fillRect(x,yb-u*26,TS,u*26)}
  /* age: chipped arrises, nicks, a hairline crack, grime; moss along the ledge and in the joints */for(let m=0;m<3;m++)if(r(m+20)<.5)R(Math.floor(r(m+23)*14),top+1+Math.floor(r(m+26)*10),1+Math.floor(r(m+29)*2),1,'#141947');
  if(r(32)<.35){let cx=Math.floor(r(33)*16),cy=top+1;for(let m=0;m<6;m++){R(cx,cy,1,1,'#0d1130');if(r(34+m)<.6)cy++;else cx+=r(40+m)<.5?1:-1}}
  for(let m=0;m<6;m++)if(r(m+50)<.5){const ax=Math.floor(r(m+56)*15),w=1+Math.floor(r(m+62)*3);R(ax,T+(r(m+68)<.6?0:1),w,1,m%2?'#2a4a48':'#1f3a3c')}
  for(let m=0;m<3;m++)if(r(m+75)<.45)R(Math.floor(r(m+78)*15),top+5,2,1,'#1f3a3c');
  /* the ledge sits on the ground: a hard dark line where it meets it */R(0,-1,16,1,'rgba(2,3,8,.55)')}
/* the chapel's south windows. The south wall is cut low (you see over it), so the windows themselves never show: only the moon outside
   casting the glass's colours a few tiles in across the floor, faint, tells you they are there. */
const SWC=[[24,32,68],[22,40,40],[48,24,40],[38,28,60],[60,50,30]];
function drawSWinPools(i0,i1,j0,j1){if(!swins||!swins.length)return;const u=Math.max(1,Math.round(TS/16));
  for(const d of swins){if(d.x>i1+1||d.x+d.w<i0-1||d.y<j0-1||d.y-4>j1+1)continue;
    if(!d.pool||d.pu!==u){/* built once: the glass's colours, skewed a little by the moon's angle, fading inward, with the leads' shadows */const PW=d.w*16,c=document.createElement('canvas');c.width=PW*u;c.height=48*u;const g=c.getContext('2d');
      for(let b=0;b<48;b++)for(let a=0;a<64;a++){const f=1-b/48,ga=a-b*.25;if(ga<3||ga>=PW-3)continue;const da=ga+b*.75,db=ga-b*.75,P=10,ma=((da%P)+P)%P,mb=((db%P)+P)%P;if(ma<1.2||mb<1.2)continue;
        const q=SWC[(Math.floor(da/P)+Math.floor(db/P)+99)%SWC.length];g.fillStyle=`rgba(${q[0]*2|0},${q[1]*2|0},${q[2]*2|0},${(.45*f*f).toFixed(3)})`;g.fillRect(a*u,(47-b)*u,u,u)}
      d.pool=c;d.pu=u}
    const lf=daisLift?daisLift[Math.floor(d.x+2)+(d.y-1)*W]||0:0;ctx.save();ctx.globalCompositeOperation='lighter';ctx.drawImage(d.pool,Math.round(X(d.x)),Math.round(Y(d.y)-48*u-lf*TS));ctx.restore()}}
/* the balcony's stone railing: the grand stair's balustrade (one look for both) standing on a low curb along the balcony's edge; a newel at each corner and end */
function drawBalRail(i,j){const k=i+j*W,e0=wallH[k]||.25,n=balRail[k-W],s2=balRail[k+W],w=balRail[k-1],e=balRail[k+1],c=j+.5,m=i+.5;
  if(w||e)drawRail([[w?i:m,c,e0],[m,c,e0],[e?i+1:m,c,e0]],false,[w,e]);if(n||s2)drawRail([[m,n?j:c,e0],[m,c,e0],[m,s2?j+1:c,e0]],false,[n,s2]);
  const hz=w||e,vt=n||s2;if((hz&&vt)||(w+e+n+s2)<=1)drawRail([[m,c,e0]],true)}
const CRISP_L=12,BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],QT=(()=>{const T=[];for(let b=0;b<16;b++){const q=new Uint8ClampedArray(256),th=(BAY[b]+.5)/16-.5;for(let v=0;v<256;v++){let s=Math.sqrt(v/255)*CRISP_L+th*.6;s=Math.max(0,Math.min(CRISP_L,Math.round(s)));q[v]=Math.round((s/CRISP_L)**2*255)}T.push(q)}return T})();
