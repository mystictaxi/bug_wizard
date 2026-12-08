const SCT={T:3,H:6,W:[3,5,7,7,7,5,3]},SC_IRON={IRON:'#111116',FRD:'#0d0d11',SEAM:'#060609',FR:'#17181e',BR:'#22242c',IRONL:'#363945',RIV:'#2a2c35',RUST:'#2a1a14'};// wall torches: forged iron, almost black// a wall torch's layout in rows from its top: the top ring's back row, the cage's height, the ring's row widths (a circle 7 across)
function sconceZ(d){return d.zz||Math.min(37,Math.floor(d.h*16)-6)}// a wall torch's top (its back spike), px up the wall: its cage about 2 m up
/* lighting the castle (design bible: Lighting the castle): a cresset on each jamb of the north-wall doors. They start cold (bar the room you start in) and catch
   when your stream plays on them; once lit they burn for good, light the floor round the door, and no stray is born in their light or stays in it */
const SC_R=4.5,SC_HEAT=12,NEST_AIM_NEAR=1.6,NEST_AIM_CROWD=3,NEST_AIM_URG=7;
function scons(){if(scons.d!==doors){scons.d=doors;const L=scons.L=[];for(const d of doors){if(!d.horiz||d.st==='arch'||d.st==='front')continue;/* the great doors outside get a pair too, hung higher by their tall leaves */const DW=d.w||4,h=wallH[(d.x-1)+d.y*W]||3,cl=cellOf[d.x+(d.y+1)*W];
  d.jsc=[0,1].map(q=>{const gt=d.st==='gate'?1:0,x=q?d.x+DW+gt:d.x-1-gt;/* the great doors' pair stands a tile out from the jambs */return{kind:'sconce',zz:d.st==='gate'?54:0,x,y:d.y,w:1,h:wallH[x+d.y*W]||h,rot:0,cl:[0,0,0],wing:'',v:0,lit:false,fl:!!q,room:-1,heat:0,lx:x+.5,ly:d.y+1.5,cell:cl}}).filter(s=>solid[s.x+(s.y+1)*W]!==1);L.push(...d.jsc)}}return scons.L}/* no torch on a jamb whose wall runs on south: it has no face to hang on */
function scInit(){scons.d=null;const L=scons(),c0=cellOf[Math.floor(P.x)+Math.floor(P.y)*W];for(const s of L)s.lit=s.cell===c0&&!APM}/* the ones outside start cold: nobody has lit the outside in years */
function lightSconce(s){s.lit=true;for(const m of mites)if(!m.dead&&!m.fly&&!m.wasp&&!(m.climb>0)&&!(m.nest&&m.nest.state==='active')&&Math.hypot(m.x-s.lx,m.y-s.ly)<SC_R+1){m.fleeT=rnd(1.2,2);m.fleeX=s.lx;m.fleeY=s.ly;m.paused=false;m.ring=null}sfx('cresset');burst(s.lx,s.ly-.7,14,'#ffb040',4)}
function litSrc(){const L=[];for(const h of hearths)if(h.lit)L.push({x:h.x,y:h.y,r:6.5});for(const s of scons())if(s.lit)L.push({x:s.lx,y:s.ly,r:SC_R,sc:1});return L}
function litNear(x,y,pad){for(const h of hearths)if(h.lit&&Math.hypot(h.x-x,h.y-y)<6.5+pad)return true;for(const s of scons())if(s.lit&&Math.hypot(s.lx-x,s.ly-y)<SC_R+pad)return true;return false}// a sconce's backplate centre, px up the wall: lower on a low wall so its flame stays on the face
function decoArt(d,u,lx){const c=document.createElement('canvas');c.width=Math.ceil((d.w*16+8)*u);c.height=Math.ceil((d.h*16+2)*u);const ctx=c.getContext('2d'),x0=4*u,yb=c.height,
    sc=(col,m)=>{const k=(m||1);return`rgb(${Math.min(255,col[0]*k)|0},${Math.min(255,col[1]*k)|0},${Math.min(255,col[2]*k)|0})`},
    R=(a,z,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x0+a*u),Math.round(yb-(z+h)*u),Math.round(w*u),Math.round(h*u))},
    hs=n=>{let a=((Math.round(d.x*2)*73856093^d.y*19349663^n*83492791)>>>0);a^=a>>>13;a=Math.imul(a,1274126177)>>>0;return(a>>>8)/16777216},
    topZ=Math.floor(d.h*16)-6,IRON=[34,32,44],STONE2=[30,33,62],GILT=[96,74,40],rot=d.rot;
  if(!WALLT)buildWallTex();const wallPat=(()=>{const p=ctx.createPattern(WALLT,'repeat');try{p.setTransform(new DOMMatrix([u,0,0,u,x0-d.x*16*u,yb-(d.y+1)*16*u]))}catch(e){}return p})();// the wall's own masonry, lined up with the wall
  // cloth hangs from zt in columns; each column's hem is cut by the shape (swallowtail) plus ragged bites that deepen with the rot
  const cloth=(a,zt,w,len,cl,notch)=>{for(let q=0;q<w;q++){const cut=Math.max(0,notch-Math.abs(q-(w-1)/2)*notch/2.5|0)+Math.floor(hs(q+7)*(1+rot*1.4));R(a+q,zt-len+cut,1,len-cut,sc(cl,q%3===1?.72:q%3===2?1.08:1))}};
  if(d.kind==='window'){// a tall pointed recess cut deep into the wall (4 or 6 tiles across: the walls' ashlar is 2 tiles a block), seen square on.
    // At its back the window: two tall narrow lights with cusped heads, a heavy mullion between them, a quatrefoil above, a low transom; dark smoked
    // glass in leaded panes (glints from the flame are added live, see drawDeco; panes recorded in d.panes). The recess floor shows from above
    // inside, the sill stone projects below. All of it the wall's own stone.
    const Wd=d.w*16,C=Wd/2,big6=d.w>=6,zb0=16,S=5,zb=zb0+S,eW=C-3,eRise=eW*1.3,eTop=topZ-3,zsE=eTop-eRise,ec=(eRise*eRise-eW*eW)/(2*eW),
      emb=z=>{if(z<zb0)return -1;if(z<=zsE)return eW;const dz=z-zsE,x=-ec+Math.sqrt(Math.max(0,(eW+ec)**2-dz*dz));return x>0?x:-1},
      mw=6,lw=(2*eW-10-mw)/2,lc=mw/2+lw/2,lh=lw/2,zl=zsE,lr=lh*1.5,lcc=(lr*lr-lh*lh)/(2*lh),
      inLight=(x,z)=>{const dx=Math.abs(Math.abs(x)-lc);if(z<zb||dx>lh)return false;if(z<=zl)return true;const dz=z-zl;if(dx>-lcc+Math.sqrt(Math.max(0,(lh+lcc)**2-dz*dz)))return false;
        return !(Math.hypot(dx-lh,dz-lr*.42)<lh*.55)},// cusps nip the head into a trefoil
      qR=Math.min(11,eW*.34),qz=zl+lr+qR-3,inQuat=(x,z)=>{const pz=z+.5-qz;if(Math.hypot(x,pz)>qR)return false;return[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>Math.hypot(x-a*qR*.45,pz-b*qR*.45)<qR*.55)},
      trZ=zb+Math.round((zl-zb)*.3),glass=(x,z)=>(inLight(x+.5,z)&&z!==trZ&&z!==trZ+1)||inQuat(x+.5,z);
    /* stained glass (the chapel): small leaded pieces in dark, muted jewel colours; in each light a robed figure under a halo, a border of blue and green, a coloured quatrefoil; old and dim, only the flame and the moon bring it up */
    const SGC={b:[24,32,68],g:[22,40,40],w:[48,24,40],v:[38,28,60],o:[60,50,30],f:[50,44,42],k:[14,18,40]},stainedPx=(x,z)=>{const hz=(a,b)=>{const v=Math.sin(a*91.7+b*47.3+d.x*13.1)*43758.5;return v-Math.floor(v)};let c,lead=false;
      if(inQuat(x+.5,z)){/* the tracery light at the top: plain leaded quarries like the lights below, in the border's blue and green (no centre disc, so it doesn't read as a flower) */const P=7,pz=z+.5-qz,da=x+.5+pz*.75,db=x+.5-pz*.75,ma=((da%P)+P)%P,mb=((db%P)+P)%P;lead=ma<.9||mb<.9;c=(Math.floor(da/P)+Math.floor(db/P))%2?SGC.b:SGC.g}
      else{const lx2=Math.abs(x+.5)-mw/2,sw=lw/4,ci=Math.floor(lx2/sw),hz0=z-zb,ri=Math.floor(hz0/5),Hh=zl-zb,fc=Math.abs(lx2-lw/2)<lw*.27;const P=7,da=lx2+hz0*.75,db=lx2-hz0*.75,ma=((da%P)+P)%P,mb=((db%P)+P)%P;lead=ma<.9||mb<.9;/* diamond quarries: leads on both diagonals */const dq=Math.floor(da/P)+Math.floor(db/P);
        if(z>zl)c=fc&&z<zl+lh*.9?SGC.o:SGC.b;else if(!fc)c=dq%2?SGC.b:SGC.g;else if(hz0<Hh*.66)c=x<0?SGC.w:SGC.v;else if(hz0<Hh*.8)c=SGC.f;else c=SGC.o}
      if(lead)return'#040506';const ci2=Math.floor((Math.abs(x+.5)+(z-zb)*.75)/7),gl=Math.abs((x+.5)*.9+(z-zb)*.35-(z>zl?0:3))%11<1.4,/* the same diagonal glint as the clear glass */k=(.8+hz(ci2,Math.floor((Math.abs(x+.5)-(z-zb)*.75)/7))*.35)*(gl?1.45:1),top=1+Math.max(0,(z-zb)/(qz+qR-zb))*.25;return`rgb(${c[0]*k*top|0},${c[1]*k*top|0},${c[2]*k*top|0})`};
    const band=(z,x0u,x1u,dark)=>{if(x1u<=x0u)return;const X0=Math.round(x0+(C+x0u)*u),Y0=Math.round(yb-(z+1)*u),W2=Math.max(1,Math.round((x1u-x0u)*u));ctx.fillStyle=wallPat;ctx.fillRect(X0,Y0,W2,u);ctx.fillStyle=dark<0?`rgba(120,136,210,${(-dark).toFixed(3)})`:`rgba(0,1,8,${dark.toFixed(3)})`;ctx.fillRect(X0,Y0,W2,u)};// dark<0: a face turned up to the light
    const px=(x,z,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x0+(C+x)*u),Math.round(yb-(z+1)*u),u,u)};
    d.panes=[];const pw=Math.ceil(lw/3),ph=9;
    for(let z=zb0;z<=eTop+1;z++){const e=emb(z);if(e<0)continue;
      for(let q=Math.floor(-e);q<Math.ceil(e);q++){const x=q;
        if(z>=zb&&glass(x,z)){const f=(z-zb)/(qz+qR-zb),lx2=Math.abs(x+.5)-mw/2,pan=((Math.floor(lx2/pw)*7+Math.floor((z-zb)/ph)*13+(x<0?3:0))%5)/5,lead=(Math.floor(lx2)%pw===0)||((z-zb)%ph===0);
          if(d.stained){const sc2=stainedPx(x,z);ctx.fillStyle=sc2;ctx.fillRect(Math.round(x0+(C+x)*u),Math.round(yb-(z+1)*u),u,u)}else{
          const gl=d.clear&&Math.abs((x+.5)*.9+(z-zb)*.35-(z>zl?0:3)-pan*4)%11<1.4;/* clear glass: paler, the moonlit night through it, a diagonal glint across each light */ctx.fillStyle=lead?'#040506':d.clear?`rgb(${(gl?34:16)+pan*5+f*5|0},${(gl?43:22)+pan*5+f*8|0},${(gl?60:33)+pan*6+f*14|0})`:`rgb(${9+pan*4|0},${13+pan*4+f*4|0},${17+pan*5+f*10|0})`;ctx.fillRect(Math.round(x0+(C+x)*u),Math.round(yb-(z+1)*u),u,u)}}
        else{const edge=e-Math.abs(x+.5)<3;band(z,x,x+1,z<zb?-.1+Math.min(2,Math.floor((z-zb0)/S*3))*.12:edge?.55:.28)}}// the recess: its sides darkest, its back (the window's stone) a little lit
      if(z>=zb0){px(-e,z,'rgba(150,165,230,.3)');px(e-1,z,'rgba(150,165,230,.3)');if(z>zsE&&Math.floor(z)%5===0){px(-e+1,z,'rgba(0,0,6,.5)');px(e-2,z,'rgba(0,0,6,.5)')}}}// the arris of the recess and its voussoir joints
    // the mullion and the light openings: chamfered edges that catch a line of light, a dark arris inside each light
    for(let z=zb;z<qz+qR+1;z++)for(let x=-C;x<C;x++){const g=glass(x,z);if(!g)continue;if(!glass(x-1,z))px(x-1,z,'rgba(150,165,230,.32)');if(!glass(x+1,z))px(x+1,z,'rgba(0,0,6,.6)');if(!glass(x,z+1))px(x,z+1,'rgba(0,0,6,.5)')}
    for(let z=zb;z<zl+lr;z+=ph)for(const sd of[-1,1])for(let x=0;x<lw;x+=pw){const X=sd<0?-mw/2-lw+x:mw/2+x;let n=0;for(let b=0;b<ph;b++)for(let a=0;a<pw;a++)if(glass(X+a,z+b))n++;if(n>=pw*ph/2)d.panes.push([C+X,z,pw,ph])}
    for(let z=qz-qR;z<qz+qR;z+=6)for(let x=-qR;x<qR;x+=6){let n=0;for(let b=0;b<6;b++)for(let a=0;a<6;a++)if(inQuat(x+a+.5,z+b))n++;if(n>=18)d.panes.push([C+x,z,6,6])}
    // the moon behind: a faint cold sheen down the glass, brightest at the top
    for(const[x,z,w2,h2]of d.panes){const f=(z-zb)/(qz+qR-zb);ctx.fillStyle=`rgba(70,95,140,${((.05+f*.12)*(d.stained||d.clear?1.3:1)).toFixed(3)})`;ctx.fillRect(Math.round(x0+(x+1)*u),Math.round(yb-(z+h2)*u),Math.round((w2-1)*u),Math.round((h2-1)*u))}
    if(rot>=2&&!d.clear)for(let q=0;q<(d.stained?1:1+rot);q++){const p=d.panes[Math.floor(hs(q)*d.panes.length)];if(p)R(p[0]+1,p[1]+1,p[2]-1,p[3]-1,'#010102')}// broken panes
    // the sill stone projecting out below the recess: its top seen from above, its front face, its shadow on the wall; moss with the rot
    R(C-eW-2,zb0-3,eW*2+4,3,'rgba(150,165,230,.16)');for(let z=zb0-3;z<zb0;z++)band(z,-eW-2,eW+2,-.16);
    for(let z=zb0-6;z<zb0-3;z++)band(z,-eW-2,eW+2,.45);R(C-eW-2,zb0-8,eW*2+4,2,'rgba(0,0,8,.4)');
    if(rot>=1)for(let q=0;q<6+rot*5;q++)R(C-eW-1+Math.floor(hs(q+60)*(eW*2+2)),zb0-3+Math.floor(hs(q+70)*3),1+(q%2),1,`rgba(60,80,40,${(.35+rot*.1).toFixed(2)})`)}
  else if(d.kind==='niche'){// a niche cut deep into the wall under a plain pointed head: a shelf you look down onto, and on it an urn, a worn saint, or nothing
    const C=16,zb=22,zs=Math.round(wallPeak(d.h)-10*Math.sqrt(3)),/* the head's peak on the wall's ornament line, level with the gargoyles' frames */O=[10,7],pa=(h,z)=>z<=zs?h:4*h*h-(z-zs)**2>h*h?-h+Math.sqrt(4*h*h-(z-zs)**2):-1,ST=[40,46,96];
    const row=(z,x0u,x1u,col)=>{if(x1u>x0u){ctx.fillStyle=col;ctx.fillRect(Math.round(x0+(C+x0u)*u),Math.round(yb-(z+1)*u),Math.max(1,Math.round((x1u-x0u)*u)),u)}};
    for(let z=zb;z<zs+O[0]*1.74+1;z++){const a0=pa(O[0],z),a1=pa(O[1],z);if(a0<0)continue;const soff=z>zs;
      row(z,-a0,a0,sc(soff?[14,16,34]:lx?[44,50,100]:[16,18,40]));if(!soff)row(z,Math.max(0,a1),a0,sc(lx?[16,18,40]:[44,50,100]));
      if(a1>0)row(z,-a1,a1,sc([16,18,36],1+(z-zb)/60));row(z,-a0,-a0+1,sc([10,10,22]))}
    R(C-O[0],zb-6,O[0]*2,6,sc(ST,1.25));R(C-O[1],zb-2,O[1]*2,2,sc(ST,.9));R(C-O[0]-1,zb-8,O[0]*2+2,2,sc(ST,.55));R(C-O[0]-1,zb-10,O[0]*2+2,2,'rgba(0,0,8,.4)');// shelf
    if(d.v===1){R(C-3,zb-3,6,2,sc([30,28,32]));R(C-4,zb-1,8,6,sc([48,44,48]));R(C-4,zb+4,8,1,sc([66,60,62]));R(C-2,zb+5,4,3,sc([40,37,41]));R(C-3,zb+8,6,1,sc([56,51,54]))}// an urn: old, dull, dark earthenware
    else if(d.v===2){const SC=[70,74,104];R(C-3,zb-3,6,13,sc(SC));R(C-2,zb+10,4,4,sc(SC,1.1));R(C-3,zb-3,1,13,sc(SC,1.3));R(C+2,zb-3,1,13,sc(SC,.6));if(rot>=2)R(C-2,zb+10,4,4,sc([16,18,36]))}// a saint, headless with the rot
    else if(rot>=1){ctx.strokeStyle='rgba(200,200,210,.25)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0+(C-O[1])*u,yb-(zs+4)*u);ctx.lineTo(x0+(C+2)*u,yb-(zb+4)*u);ctx.moveTo(x0+(C+O[1])*u,yb-(zs+2)*u);ctx.lineTo(x0+(C-1)*u,yb-(zb+6)*u);ctx.stroke()}}// cobweb
  else if(d.kind==='gargoyle'){// a gargoyle crouched on a corbel, carved from the walls' own stone and seen square on (design bible: Gargoyles). Each face is a
    // relief height map (GARG) shaded by its slope toward the light (the side lx says), with the hollows of mouth and eyes deep in shadow; it throws
    // a shadow on the wall away from the light. Weathered like the walls (the ageing pass); one that drips has a wet stain running down from its mouth
    const sh2=document.createElement('canvas');sh2.width=c.width;sh2.height=c.height;c.sh=sh2;const sx2=sh2.getContext('2d'),RS=(a,z,w,h,col)=>{sx2.fillStyle=col;sx2.fillRect(Math.round(x0+a*u),Math.round(yb-(z+h)*u),Math.round(w*u),Math.round(h*u))};// shadows and the wet stain: on the wall, not the stone, so no rim
    const G=GARG[d.v%GARG.length],fl=d.v>=GARG.length?-1:1,gz=d.gz,cX=16,sx=lx?-1:1,GW=48,GH=64,ZO=12,K=G.k||1.05,Hm=new Float32Array(GW*GH),Km=new Uint8Array(GW*GH);
    const KZ=G.kz||K,ell=(x,z,rx,rz,f)=>{x*=fl*K;z=z*KZ+ZO+(G.dz||0);rx*=K;rz*=KZ;for(let gz2=Math.max(0,Math.floor(z-rz));gz2<=Math.min(GH-1,Math.ceil(z+rz));gz2++)for(let gx=Math.max(0,Math.floor(x-rx+24));gx<=Math.min(GW-1,Math.ceil(x+rx+24));gx++){
      const dx=(gx-24+.5-x)/rx,dz=(gz2+.5-z)/rz,r2=dx*dx+dz*dz;if(r2<1)f(gx+gz2*GW,Math.sqrt(1-r2))}};
    const add=(x,z,rx,rz,h,k)=>ell(x,z,rx,rz,(i,e)=>{const v=h*K*.8*e;if(k===3||v>Hm[i]){Hm[i]=Math.max(Hm[i],v);Km[i]=k||1}});
    for(const o of G.s){const[t,x,z,a,b,c,e,f]=o;if(t==='a')add(x,z,a,b,c);else if(t==='t')add(x,z,a,b,c,3);
      else if(t==='c')ell(x,z,a,b,(i,e2)=>{if(!Km[i])return;Hm[i]=Math.max(.4,Hm[i]-c*K*.8*e2);if(e2>.35)Km[i]=2});
      else if(t==='s')ell(x,z,a,b,(i,e2)=>{if(Km[i])Hm[i]=Math.max(.6,Hm[i]-c*K*.8*e2)});
      else if(t==='h'||t==='H'){const n=10;for(let q=0;q<=n;q++){const k=q/n;add(x+(a-x)*k,z+(b-z)*k,c*(1-.55*k),c*(1-.55*k),e*(1-.3*k),t==='H'?3:0)}}}// a tapering tube: horns, arms
    // the frame carved round it, in low relief (under the figure): a pointed arch on two shafts, a fillet inside it, leaf crockets up its back, a
    // trefoil finial, a sill, and a scroll curling out at each foot. Art px from the centre and the corbel's top; grid z is offset by ZO
    const addG=(x,z,r,h)=>{for(let gz2=Math.max(0,Math.floor(z+ZO-r));gz2<=Math.min(GH-1,Math.ceil(z+ZO+r));gz2++)for(let gx=Math.max(0,Math.floor(x+24-r));gx<=Math.min(GW-1,Math.ceil(x+24+r));gx++){
      const dx=(gx-24+.5-x)/r,dz=(gz2-ZO+.5-z)/r,r2=dx*dx+dz*dz;if(r2<1){const v=h*Math.sqrt(1-r2),i=gx+gz2*GW;if(v>Hm[i]&&Km[i]!==2&&Km[i]!==3){Hm[i]=v;Km[i]=1}}}};
    // a face's frame is an oval round it instead: a ring with a fillet inside, leaves all round its back, a trefoil at the top, a leafy keystone under it; the same size as the arch
    const OV=!!G.f,fz=12,RX=12.5,RZ=22;// the arch's outer size: its width, from its sill up to its peak
    if(OV){const ring=(off,r,h,crk)=>{let last=-9;for(let th=0;th<6.283;th+=.015){const x=(RX-off)*Math.cos(th),z=fz+(RZ-off)*Math.sin(th);addG(x,z,r,h);
          if(crk&&th-last>.34){last=th;const nx=Math.cos(th)/RX,nz=Math.sin(th)/RZ,nl=Math.hypot(nx,nz);addG(x+nx/nl*1.9,z+nz/nl*1.9,1.3,h*.95);addG(x+nx/nl*2.9,z+nz/nl*2.9,.75,h*.7)}}};
      ring(0,1.15,2.6,1);ring(2.4,.7,1.6,0);addG(0,fz+RZ+2.2,1.3,2.6);addG(-1.5,fz+RZ+.9,1.1,2.4);addG(1.5,fz+RZ+.9,1.1,2.4);/* a leafy keystone hung from the top of the ring */const kt=fz+RZ;addG(0,kt-2.6,2.3,6.4);addG(-2.8,kt-3.4,1.6,5.8);addG(2.8,kt-3.4,1.6,5.8);addG(-1.6,kt-5.6,1.3,5.6);addG(1.6,kt-5.6,1.3,5.6);addG(0,kt-6.6,1.2,5.6);addG(0,kt-8.2,.8,5)}
    const hw=12.5,zb=-10,ap=Math.min(34,GH-ZO-4),zs=ap-hw*1.48;if(!OV){
      const path=(off,r,h,crk)=>{for(const sd of[-1,1]){const w=hw-off;for(let z=zb;z<=zs;z+=.5)addG(sd*w,z,r,h);
          const R0=w*1.6,c0=-sd*w*.6;let last=-9;for(let th=0;;th+=.02){const x=c0+sd*R0*Math.cos(th),z=zs+R0*Math.sin(th);if(sd*x<=0)break;addG(x,z,r,h);
            if(crk&&th-last>.2&&z>zs+1&&sd*x>1.5){last=th;const nx=Math.cos(th),nz=Math.sin(th);addG(x+sd*nx*1.9,z+nz*1.9,1.3,h*.95);addG(x+sd*nx*2.9,z+nz*2.4,.8,h*.7)}}}};
      path(0,1.15,2.6,1);path(2.4,.7,1.6,0);addG(0,ap+2.2,1.3,2.6);addG(-1.5,ap+.9,1.1,2.4);addG(1.5,ap+.9,1.1,2.4);
      for(let x=-hw;x<=hw;x+=.5)addG(x,zb,1,2.2);
      for(const sd of[-1,1])for(let a=0;a<9;a+=.15){const r=3-a*.28;addG(sd*(hw+2.6+Math.cos(a+Math.PI)*r*-1),zb+2.6+Math.sin(a)*r,.75,2)}}
    for(let i=0;i<Hm.length;i++)if(Km[i]===1)Hm[i]+=(hs(i*7+11)-.5)*.18*K;// chisel marks: the carving's surface isn't smooth
    // the corbel it crouches on: its top seen from above, a front face, a cove under it
    // carved from the wall itself: no colour of its own, only light and shade laid over the wall's stone (its colour, joints and lighting show through)
    const O=m=>m<1?`rgba(0,0,8,${((1-m)*.95).toFixed(3)})`:`rgba(120,136,224,${Math.min(.6,(m-1)*.9).toFixed(3)})`;
    if(!OV){const c2=7,cw=c2*2;// the corbel a figure crouches on
    R(cX-c2,gz-2,cw,2,O(1.3));R(cX-c2,gz-1,cw,1,O(1.5));R(cX-c2,gz-6,cw,4,O(.85));R(cX-c2,gz-6,1,4,O(lx?.6:1.1));R(cX+c2-1,gz-6,1,4,O(lx?1.1:.6));
    R(cX-c2+2,gz-8,cw-4,2,O(.6));R(cX-c2+4,gz-9,cw-8,1,O(.45));R(cX-c2,gz-7,cw,1,O(.5));
    for(let q=0;q<cw;q++)RS(cX-c2-1+q+sx*2,gz-10-(q%3===0?1:0),1,1,'rgba(0,0,8,.4)')}// its shadow under the cove

    const H=(x,z)=>x<0||z<0||x>=GW||z>=GH?0:Hm[x+z*GW],L=[-sx*.5,.55,.67];
    // the field inside the frame is chiselled deep into the wall: how far a point sits inside the inner edge (art px; <0 outside)
    const wi=hw-3.4,inA=(x,z)=>{if(OV){const ax2=RX-3.4,az2=RZ-3.4;return(1-Math.hypot(x/ax2,(z-fz)/az2))*Math.min(ax2,az2)}if(z<zb+1)return-1;let d=wi-Math.abs(x);if(z>zs)for(const sd of[-1,1])d=Math.min(d,wi*1.6-Math.hypot(x+sd*wi*.6,z-zs));return Math.min(d,z-zb-1)},
      c2=OV?0:7;
    for(let z=0;z<GH;z++)for(let x=0;x<GW;x++){const i=x+z*GW,ax=x-24+cX,az=gz+z-ZO,rx=x-24+.5,rz=z-ZO+.5,dIn=inA(rx,rz);if(!Km[i]||(Km[i]===1&&dIn>=0&&Hm[i]<2.4*K)){// inside the frame the field is cut away to the figure's own depth
        if(dIn>=0&&!(c2&&Math.abs(rx)<c2&&rz>-9&&rz<0)){// the hollow: dark at the back, its reveal lit on the side facing the light and shaded on the
          // other, deepest under the head of the arch; the figure's shadow falls on its back
          const edge=Math.max(0,1-dIn/1.6),side=rx*sx>0?1:-1;let m=.07-.04*Math.max(0,OV?(rz-fz)/RZ:(rz-zs)/(ap-zs));if(edge>0)m=side<0&&(OV?rz<fz+RZ*.5:rz<zs)?.07+.6*edge:.07;
          for(let k=1;k<=4;k++)if(H(x-sx*k,z+k)>k*1.2)m*=.7;const f=Math.max(.5,m/.07);R(ax,az,1,1,m>.12?O(m):`rgb(${3*f|0},${4*f|0},${15*f|0})`);continue}// the back is solid dark: no joint of the wall shows through
        // the wall outside: the shadow cast on it, away from the light and down
        let sh=0;for(let k=1;k<=3;k++)if(H(x-sx*k,z+k)>k*1.6+1.4)sh=1;if(sh)RS(ax,az,1,1,'rgba(0,0,8,.26)');continue}
      const gx=(H(x+1,z)-H(x-1,z))/2,gzz=(H(x,z+1)-H(x,z-1))/2,nl=Math.hypot(gx,gzz,1),lit=Math.max(0,(-gx*L[0]-gzz*L[1]+L[2])/nl);
      let av=0;for(const[a,b]of[[2,0],[-2,0],[0,2],[0,-2]])av+=H(x+a,z+b);const ao=Math.max(.7,Math.min(1,1-(av/4-Hm[i])*.07));
      let m;if(Km[i]===2)m=.2+.15*lit;else{m=(.2+1.2*lit)*ao*(Km[i]===3?1.15:1)*(.93+.14*hs(i+3));let open=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!H(x+a,z+b))open++;if(open&&dIn<0)m+=(1-m)*(.25+.12*open);for(let k=1;k<=2;k++)if(H(x-sx*k,z+k)-Hm[i]>2.6*k){m*=.72;break}}// a higher part (a hand, a brow) shades the surface beside it// the edge melts into the wall
      R(ax,az,1,1,O(m))}
    // one that leaks: a wet patch on the chin and dribbles running from the mouth, over the stone and down the wall: a few trails of different
    // lengths, wandering a little, each ending in a bead; one runs on further. Irregular, never a single stream
    if(d.drip){const mx=cX+fl*G.m[0]*K,mz=gz+G.m[1]*KZ+(G.dz||0),WET=a=>`rgba(1,4,14,${Math.min(.9,a).toFixed(3)})`,GRN=a=>`rgba(4,14,12,${a.toFixed(3)})`;
      // a broad dark tide mark of old wet, widening and fading as it runs down below the mouth, mossy at its heart
      const LS=Math.round(mz*.7);for(let k=0;k<LS;k++){const z=Math.round(mz)-1-k;if(z<1)break;const hw2=1.5+k*.12+Math.sin(k*.7)*.6,a=.32*(1-k/LS);
        for(let q=-Math.ceil(hw2);q<=Math.ceil(hw2);q++){const e=1-Math.abs(q)/(hw2+.5);if(e>0)R(Math.round(mx+q),z,1,1,WET(a*e))}if(k%3===0)R(Math.round(mx+Math.sin(k)*1.2),z,1,1,GRN(a*.8))}
      for(let q=-3;q<=3;q++)R(Math.round(mx+q-.5),Math.round(mz-1-Math.abs(q)*.6),1,2,WET(.4));// the wet lip and chin
      // dribbles: a few trails of different lengths, wandering, each ending in a bead; one runs on much further
      const n=3+Math.floor(hs(91)*3);for(let q=0;q<n;q++){let x=Math.round(mx-1.5+hs(q*13+5)*3);const L=q===0?Math.round(mz*(.6+hs(77)*.3)):Math.round(5+hs(q*17+3)*Math.min(22,mz*.45));
        for(let k=0;k<L;k++){const z=Math.round(mz)-2-k;if(z<1)break;if(k>2&&hs(q*31+k*7)<.12)x+=hs(q+k*3)<.5?-1:1;R(x,z,1,1,WET(.78*(1-.35*k/L)))}
        const ze=Math.max(1,Math.round(mz)-2-L);R(x,ze-1,1,2,WET(.85));R(x-1,ze,1,1,WET(.45));R(x+1,ze,1,1,WET(.45))}}}
  else if(d.kind==='sconce'){// an iron wall torch (design bible: Lighting the castle; the owner's reference, a forged caged torch): a twisted shaft held on a diamond
    // plate riveted to the wall, topped by a round cage of bars that end in spikes. Projection (1:1 oblique, seen straight on): the cage is a cylinder 7 px across, so
    // its top ring is a circle 7 rows deep, its back bars and spikes stand higher than the front ones, and you look down into its mouth between them. Iron in the
    // near-black forged iron (SC_IRON). The front layer (front bars, spikes and rings) is also kept on c.fr, so drawDeco lays it over the fire when it's lit. Rows from the top
    const C=SC_IRON,TZ=sconceZ(d),T=SCT.T,H=SCT.H,W7=SCT.W,fr=document.createElement('canvas');fr.width=c.width;fr.height=c.height;c.fr=fr;const fg=fr.getContext('2d'),
      Q=(a,row,col,f,h=1)=>{R(a,TZ-row-h+1,1,h,col);if(f){fg.fillStyle=col;fg.fillRect(Math.round(x0+a*u),Math.round(yb-(TZ-row+1)*u),Math.round(u),Math.round(h*u))}},
      ringPx=(top,half)=>{const o=[];W7.forEach((w,k)=>{if(half==='back'?k>3:k<3)return;const L=8-(w>>1),Rr=8+(w>>1);if(k===0||k===6)for(let a=L;a<=Rr;a++)o.push([a,top+k]);else o.push([L,top+k],[Rr,top+k])});return o},
      FRONT=[[8,6],[6,5],[10,5],[5,3],[11,3]],BACK=[[8,0],[6,1],[10,1]],IN='#060508',GI='#0b090e';
    // the shaft and its plate, below the cage
    const S0=T+H+8,PZ=S0+3;for(let k=-3;k<=3;k++){const w=7-2*Math.abs(k),L=8-(w>>1);for(let a=L;a<L+w;a++)Q(a,PZ+k,a===L||a===L+w-1||Math.abs(k)===3?C.SEAM:C.IRON)}Q(5,PZ,C.RIV);Q(11,PZ,C.RIV);if(hs(5)<.6)Q(10,PZ+2,C.RUST,0,2);// the diamond plate, flat on the wall, a rivet at each point, rust under it
    for(let row=S0;row<S0+8;row++){Q(7,row,C.FRD);Q(8,row,C.IRON);Q(9,row,C.SEAM);Q(7+((row+1)%3),row,C.FR)}Q(8,S0+8,C.IRON);Q(8,S0+9,C.SEAM);Q(6,PZ-1,C.FR);Q(10,PZ-1,C.FR);Q(6,PZ,C.SEAM);Q(10,PZ,C.SEAM);// the twisted shaft in front of it, a collar where the arm holds it, a knob at its foot
    Q(7,S0-1,C.IRON);Q(8,S0-1,C.IRON);Q(9,S0-1,C.SEAM);Q(8,S0-2,C.IRON);// it opens into the cage's foot
    // inside: the mouth (the top ring's circle) and the body below it
    W7.forEach((w,k)=>{if(k===0||k===6)return;for(let a=8-(w>>1)+1;a<8+(w>>1);a++)Q(a,T+k,IN)});for(let row=T+3;row<=T+6+H;row++){const dz=row-(T+H);const w=dz<=3?7:W7[dz+3];for(let a=8-(w>>1);a<=8+(w>>1);a++)Q(a,row,GI)}
    Q(7,T+3,'#1c1618');Q(8,T+4,'#2e2a30');Q(9,T+2,'#1c1618');Q(9,T+4,'#2e2a30');// a charred rag's end in the mouth, ash
    for(const[a,k]of BACK){Q(a,T+k,C.FRD,0,H+1);Q(a,T+k-3,C.FRD,0,3);Q(a,T+k-3,C.SEAM)}// back bars and spikes, standing higher
    for(const[a,row]of ringPx(T,'back'))Q(a,row,C.BR);// the back of the top ring: its top face catches the light
    for(const[a,row]of ringPx(T+H,'front'))Q(a,row,C.IRON,1);for(const[a,row]of ringPx(T+(H>>1),'front'))Q(a,row,C.FR,1);// the bottom ring and a band, their fronts
    for(const[a,k]of FRONT){const side=a===5||a===11;Q(a,T+k,side?C.FRD:C.IRON,1,H+1);Q(a,T+k-3,C.IRON,1,3);Q(a,T+k-3,C.SEAM,1)}// front and side bars and their spikes
    for(const[a,row]of ringPx(T,'front'))Q(a,row,C.BR,1);Q(7,T+6,C.IRONL,1);Q(8,T+(H>>1)+6,C.RIV,1);Q(8,T+H+6,C.SEAM,1)}// the top ring's front, a glint, a rivet on the band
  else if(d.kind==='banner'){// a woven banner on an iron rod, in the rugs' weave and palette (RUNPAL): a dark edge, a gold line, a band with a gold zigzag,
    // a field with a faint lattice and a gold-ringed lozenge medallion round a small device; swallowtail hem. Old: faded toward grey, hanging folds,
    // grime toward the hem, moth holes and bitten edges, frayed threads at the hem (more with the rot)
    const P0=RUNPAL[d.v%2],/* the red-field weaves: a dark field is lost on the wall */P=Object.assign({fieldL:P0.field},P0,{field:P0.field.map(v=>v*.7),fieldD:(P0.fieldD||P0.field).map(v=>v*.5),band:P0.band.map(v=>v*.75),edge:P0.edge.map(v=>v*.6),gold:P0.gold.map(v=>v*1.4),goldD:(P0.goldD||P0.gold).map(v=>v*1.1)}),bw=Math.min(d.w*16-6,26),len=46,zt=Math.min(topZ,64),a=Math.round((d.w*16-bw)/2),cx=(bw-1)/2,cy=Math.round(len*.42),tail=9;
    R(a-3,zt,bw+6,2,sc(IRON));R(a-4,zt-1,2,4,sc([62,62,84]));R(a+bw+2,zt-1,2,4,sc([62,62,84]));R(a+Math.floor(bw/2)-1,zt+2,2,3,sc(IRON));// rod, finials, its hook
    const grey=C=>{const l=C[0]*.22+C[1]*.59+C[2]*.11;return[C[0]+(l-C[0])*.22,C[1]+(l-C[1])*.22,C[2]+(l-C[2])*.22]};
    for(let v=0;v<len;v++){const z=zt-1-v,hemCut=v>=len-tail?(v-(len-tail))*(bw/2)/tail:-1;
      for(let u2=0;u2<bw;u2++){const dx=Math.abs(u2-cx);if(hemCut>=0&&dx<hemCut)continue;// the swallowtail
        const eh=hs(u2*7+v*131+3)<(.02+rot*.012);if(eh)continue;// moth holes
        if((u2===0||u2===bw-1)&&hs(u2+v*17+9)<.18+rot*.05)continue;// bitten edges
        const du=Math.min(u2,bw-1-u2),dvT=v,d2=Math.min(du,dvT),al=du<=dvT?v:u2;let C;
        if(d2===0)C=P.edge;else if(d2===1)C=P.goldD;else if(d2<=4){const q=((al%6)+6)%6,zz=(q<3?q:5-q)+2;C=d2===zz?P.gold:P.band}else if(d2===5)C=P.gold;
        else{const my=Math.abs(v-cy),oct=Math.max(dx,my*.8,(dx+my*.8)*.72),Rm=Math.min(7,cx-6);
          if(oct<=Rm){if(oct>Rm-1.2)C=P.gold;else if(oct>Rm-2.4)C=P.band;else if(dx<1&&my<4||my<1&&dx<3)C=P.gold;else C=P.fieldL||P.field}
          else C=((u2+v)%8===0||(u2-v+800)%8===0)?P.fieldD:P.field}
        const n=(hs(u2*31+v*7+1)-.5)*8,fold=1-.13*Math.max(0,Math.sin((u2+1.5)*6.283/7)),top=1+Math.max(0,4-v)*.03,grime=1-.28*Math.max(0,(v-len*.55)/(len*.45))*(.6+.4*hs(u2+v*3)),k=fold*top*grime*(v%2?.96:1),G=grey(C);
        R(a+u2,z,1,1,`rgb(${Math.max(0,(G[0]+n)*k)|0},${Math.max(0,(G[1]+n)*k)|0},${Math.max(0,(G[2]+n)*k)|0})`)}}
    for(let u2=0;u2<bw;u2++){const dx=Math.abs(u2-cx),vb=len-tail+Math.ceil(dx*tail/(bw/2));if(u2%2||hs(u2+400)<.3)continue;const L=1+Math.floor(hs(u2+450)*(2+rot));R(a+u2,zt-1-Math.min(len,vb)-L,1,L,sc([74,68,60],.8))}}// frayed threads
  else if(d.kind==='tapestry'){// a wide tapestry: border, a dim scene of trees and figures, frayed hem; holes eaten through it with the rot
    const zt=Math.min(topZ,56),hh=24,a=3,w=26,cl=d.cl;R(a-1,zt,w+2,2,sc(IRON));cloth(a,zt,w,hh,cl.map(v=>v*.75),0);R(a+2,zt-hh+6,w-4,hh-8,sc([52,56,60]));
    R(a+2,zt-hh+6,w-4,4,sc([40,58,44]));for(let q=0;q<4;q++){const tx=a+4+q*6;R(tx,zt-hh+9,1,5,sc([46,36,28]));R(tx-2,zt-hh+13,5,4,sc([36,62,44]))}
    R(a+9+d.v,zt-hh+8,2,5,sc([120,100,80]));R(a+9+d.v,zt-hh+13,2,1,sc([150,120,90]));R(a+15-d.v,zt-hh+8,2,4,sc([90,40,40]));
    for(let q=0;q<rot*2;q++)R(a+3+Math.floor(hs(q+11)*(w-6)),zt-hh+7+Math.floor(hs(q+19)*(hh-11)),2+(q%2),2,'#06070e')}
  else if(d.kind==='painting'){// a dark old painting in a carved gilt frame (corner cartouches, a crest, beading), hung from a nail; huge in the great rooms;
    // some have slipped crooked. Dark images: a portrait, a storm over the castle, a group of figures; an icon in the chapel. Craquelure, yellowed
    // varnish, mould, and with the rot a slash, a sagging corner
    const big=!!d.big,fw=big?68:40,fh=big?50:30,T=big?7:5,a=(d.w*16-fw)/2,zb=Math.max(16,Math.min(big?24:22,topZ-fh-12)),ct=zb+fh,cw=fw-2*T,ch=fh-2*T,ca=a+T,cz=zb+T,chapel=d.wing==='chapel';
    const tilt=hs(99)<.4?(hs(98)-.5)*.14:0,nx=x0+(a+fw/2)*u,ny=yb-(ct+(big?10:8))*u;
    ctx.strokeStyle=sc([44,36,26]);ctx.lineWidth=u;ctx.beginPath();ctx.moveTo(nx,ny);ctx.lineTo(x0+(a+fw*.25)*u,yb-ct*u);ctx.moveTo(nx,ny);ctx.lineTo(x0+(a+fw*.75)*u,yb-ct*u);ctx.stroke();ctx.fillStyle=sc([70,70,84]);ctx.fillRect(Math.round(nx-u),Math.round(ny-u),2*u,2*u);
    ctx.save();ctx.translate(nx,ny);ctx.rotate(tilt);ctx.translate(-nx,-ny);
    R(a+2,zb-3,fw,3,'rgba(0,0,8,.5)');R(a+fw,zb-3,2,fh,'rgba(0,0,8,.5)');// cast shadow on the wall
    const G=(m)=>sc(GILT,m);R(a,zb,fw,fh,G(.8));R(a,ct-1,fw,1,G(1.35));R(a,zb,1,fh,G(1.2));R(a,zb,fw,1,G(.35));R(a+fw-1,zb,1,fh,G(.45));
    R(a+2,zb+2,fw-4,fh-4,G(.55));R(a+3,zb+3,fw-6,fh-6,G(.85));for(let q=a+4;q<a+fw-4;q+=3){R(q,ct-2,1,1,G(1.3));R(q,zb+2,1,1,G(.7))}for(let z=zb+4;z<ct-4;z+=3){R(a+1,z,1,1,G(1.2));R(a+fw-2,z,1,1,G(.6))}// beading
    R(ca-1,cz-1,cw+2,ch+2,sc([14,12,10]));
    for(const[px,pz]of[[a,zb],[a+fw,zb],[a,ct],[a+fw,ct]]){const r=T*.75+1;for(let z=-r;z<=r;z++)for(let q=-r;q<=r;q++){const dd=Math.hypot(q,z);if(dd>r)continue;R(px+q-.5,pz+z-.5,1,1,dd<r*.35?G(.4):(q+z<0?G(.7):G(1.25)))}}// corner cartouches
    {const r=big?6:4,cx=a+fw/2;for(let z=0;z<=r;z++)for(let q=-r;q<=r;q++){const dd=Math.hypot(q,z);if(dd>r)continue;const rib=Math.abs(Math.atan2(z,q)*5/Math.PI%1-.5)<.18;R(cx+q-.5,ct+z-1,1,1,rib?G(.45):G(1.1))}}// the crest: a carved shell
    if(chapel){R(ca,cz,cw,ch,sc([58,46,26]));const hr=Math.min(cw,ch)*.22,hx=ca+cw/2,hz=cz+ch*.66;for(let q=0;q<24;q++){const an=q/24*6.283;R(hx+Math.cos(an)*hr-.5,hz+Math.sin(an)*hr-.5,1,1,sc([110,88,40]))}
      R(hx-hr*.6,hz-hr*.7,hr*1.2,hr*1.3,sc([92,74,62]));R(ca+cw*.25,cz,cw*.5,ch*.45,sc(d.cl,.7));R(hx-.5,cz+1,1,ch*.42,sc(d.cl,1.1))}
    else if(d.v===1||!big&&d.v===3){for(let z=0;z<ch;z++)R(ca,cz+z,cw,1,sc([16+z*.5,20+z*.4,18+z*.3]));const hx=ca+cw/2;// a portrait out of the dark
      R(hx-cw*.32,cz,cw*.64,ch*.3,sc([30,16,20]));R(hx-cw*.2,cz+ch*.28,cw*.4,ch*.08,sc([44,22,26]));R(hx-cw*.04,cz+ch*.3,cw*.08,ch*.1,sc([70,56,48]));
      R(hx-cw*.13,cz+ch*.38,cw*.26,ch*.36,sc([84,66,56]));R(hx-cw*.13,cz+ch*.62,cw*.26,ch*.14,sc([18,14,12]));R(hx-cw*.13,cz+ch*.38,cw*.06,ch*.3,sc([18,14,12]));R(hx+cw*.05,cz+ch*.42,cw*.06,ch*.2,sc([62,48,42]));
      R(hx-cw*.07,cz+ch*.55,1,1,sc([10,8,8]));R(hx+cw*.04,cz+ch*.55,1,1,sc([10,8,8]))}
    else if(big&&d.v===2){for(let z=0;z<ch;z++)R(ca,cz+z,cw,1,sc([18+z*.3,18+z*.3,22+z*.4]));R(ca,cz,cw,ch*.25,sc([20,18,16]));// a gathering of figures in a dark hall
      for(let q=0;q<5;q++){const fx=ca+cw*(.12+q*.18),fh2=ch*(.42+((q*37)%5)*.04);R(fx,cz+ch*.12,cw*.1,fh2,sc([[34,18,20],[20,24,30],[30,26,16],[24,16,26],[18,22,18]][q]));R(fx+cw*.02,cz+ch*.12+fh2,cw*.06,ch*.1,sc([74,60,50]))}}
    else{for(let z=0;z<ch;z++)R(ca,cz+z,cw,1,z>ch*.42?sc([20+z*.4,26+z*.3,40+z*.4]):sc([16,20,18]));// a storm over the castle
      R(ca,cz+ch*.3,cw,ch*.14,sc([20,26,24]));R(ca+cw*.1,cz+ch*.32,cw*.3,ch*.16,sc([24,30,28]));R(ca+cw*.5,cz+ch*.34,cw*.35,ch*.2,sc([18,24,24]));
      const kx=ca+cw*.62;R(kx,cz+ch*.42,cw*.05,ch*.24,sc([10,10,18]));R(kx+cw*.12,cz+ch*.42,cw*.05,ch*.32,sc([10,10,18]));R(kx,cz+ch*.42,cw*.17,ch*.16,sc([10,10,18]));R(kx+cw*.14,cz+ch*.66,1,1,sc([150,120,70]));
      for(let q=0;q<3;q++)R(ca+cw*(.2+q*.25),cz+ch*(.75+q*.05),cw*.18,1,sc([40,48,66]))}
    for(let q=0;q<(big?60:24);q++)R(ca+Math.floor(hs(q+200)*cw),cz+Math.floor(hs(q+300)*ch),1,1,'rgba(0,0,0,.35)');// craquelure
    R(ca,cz,cw,ch,'rgba(70,48,12,.16)');// yellowed varnish
    if(rot>=1)for(let q=0;q<rot*4;q++)R(ca+Math.floor(hs(q+30)*cw),cz+Math.floor(hs(q+40)*ch),1+(q%2),1,sc([34,44,26]));
    if(rot>=2){const n=big?24:14;for(let q=0;q<n;q++){R(ca+cw*.15+q*cw*.6/n,cz+ch*.2+q*ch*.55/n,2,1,'#040305');R(ca+cw*.15+q*cw*.6/n,cz+ch*.2+q*ch*.55/n-1,1,1,sc([56,46,40]))}}
    if(rot>=3){for(let q=0;q<6;q++)R(ca+cw-6+q,cz,6-q,1+q*.6,sc([40,34,30]))}// a corner of canvas peeled down
    ctx.restore()}
  else if(d.kind==='shield'){// a heater shield hung on the wall, two spears crossed behind it. Domed: lit from the upper left, darker to the lower right;
    // an iron rim and a boss; painted per pale in the wing's colour and a dull cream, faded and flaking to the wood, scratched; a soft shadow on the wall below
    const sw=22,sh=26,a=Math.round((d.w*16-sw)/2),zb=18,cx=(sw-1)/2,cl=d.cl;
    const spear=(x1,z1,x2,z2)=>{const n=Math.ceil(Math.hypot(x2-x1,z2-z1));for(let q=0;q<=n;q++){const f=q/n;R(x1+(x2-x1)*f,z1+(z2-z1)*f,1,1,sc([58,44,32]))}const dx=(x2-x1)/n,dz=(z2-z1)/n;for(let q=0;q<5;q++){const w2=q<2?1:q<4?2:1;R(x2+dx*q-w2/2,z2+dz*q,w2+1,1,sc([96,98,116]))}};
    spear(a-5,zb-6,a+sw+2,zb+sh+4);spear(a+sw+4,zb-6,a-3,zb+sh+4);
    const hwAt=r=>r<11?sw/2:sw/2*Math.max(0,1-Math.pow((r-11)/(sh-11),1.5));
    for(let r=0;r<sh;r++){const hw=hwAt(r);for(let q=-Math.ceil(hw);q<Math.ceil(hw);q++){const x=q+.5;if(Math.abs(x)>hw)continue;R(a+cx+x+1.5,zb+sh-r-3,1,1,'rgba(0,0,8,.45)')}}// shadow on the wall
    for(let r=0;r<sh;r++){const hw=hwAt(r);for(let q=-Math.ceil(hw);q<Math.ceil(hw);q++){const x=q+.5;if(Math.abs(x)>hw)continue;
      const edge=Math.abs(x)>hw-1.6||r<1.5||(r>=sh-2),nx=x/(sw/2),ny=(r/sh-.42)*1.6,lit=1+.3*(-nx*.6-ny*.5)-.12*(nx*nx+ny*ny);let C;
      if(edge)C=[66,66,84].map(v=>v*(r<2||x<0?1.25:.8));
      else if(Math.hypot(x,(r-10)*1.05)<3.2)C=Math.hypot(x+.8,(r-10.8))<1.3?[120,120,140]:[58,58,74];// the boss
      else{const flake=hs(Math.round(x*3)+r*41+77)<.08+rot*.04;C=flake?[64,48,34]:x<0?cl.map(v=>v*.8+12):[112,102,82];if(!flake&&Math.abs(x+r*.55-9)<.6&&hs(r+33)<.6)C=C.map(v=>v*.7)}// flaked paint, a scratch
      const l=C[0]*.3+C[1]*.59+C[2]*.11;C=C.map(v=>v+(l-v)*.25);R(a+cx+x,zb+sh-1-r,1,1,`rgb(${Math.min(255,C[0]*lit)|0},${Math.min(255,C[1]*lit)|0},${Math.min(255,C[2]*lit)|0})`)}}
    R(a+cx-.5,zb+sh+1,1,2,sc(IRON))}// the nail it hangs from
  // age it: grime blotches, drip stains running down, dust caught on the tops, chips knocked out of the edges
  ctx.globalCompositeOperation='source-atop';const Wd=c.width/u,Hd=c.height/u;
  for(let q=0;q<10+rot*4;q++){const px=hs(q+500)*Wd,pz=hs(q+600)*Hd*.8,r=2+hs(q+700)*5;ctx.fillStyle=`rgba(6,6,14,${(.12+hs(q+800)*.16).toFixed(3)})`;ctx.beginPath();ctx.arc(px*u,yb-pz*u,r*u,0,6.283);ctx.fill()}
  for(let q=0;q<4+rot*2;q++){const px=Math.floor(hs(q+900)*Wd),pz=Hd*(.4+hs(q+950)*.5),len=6+hs(q+990)*18;ctx.fillStyle='rgba(4,4,10,.28)';ctx.fillRect(px*u,yb-pz*u,u,len*u)}
  for(let q=0;q<18;q++){const px=Math.floor(hs(q+1100)*Wd),pz=Math.floor(hs(q+1200)*Hd);ctx.fillStyle='rgba(150,160,190,.14)';ctx.fillRect(px*u,yb-pz*u,u,u)}
  ctx.globalCompositeOperation='destination-out';for(let q=0;q<3+rot*2;q++){const px=Math.floor(hs(q+1300)*Wd),pz=Math.floor(hs(q+1400)*Hd);ctx.fillRect(px*u,yb-pz*u,u*(1+(q%2)),u)}
  ctx.globalCompositeOperation='source-over';
  {const A=ctx.getImageData(0,0,c.width,c.height).data;let y0=-1,y1=-1;for(let y=0;y<c.height&&y0<0;y++)for(let x=0;x<c.width;x++)if(A[(y*c.width+x)*4+3]>128){y0=y;break}
   for(let y=c.height-1;y>=0&&y1<0;y--)for(let x=0;x<c.width;x++)if(A[(y*c.width+x)*4+3]>128){y1=y;break}d.zm=y0<0?2:(c.height-(y0+y1)/2)/(16*u)}// its mid height, for its light
  if(d.fl){const m=document.createElement('canvas');m.width=c.width;m.height=c.height;const g=m.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return m}// mirrored (the margins are even both sides, so it stays on its tile)
  return c}
