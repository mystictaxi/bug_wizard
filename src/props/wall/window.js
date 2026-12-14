// Window: a wall piece (placeDecor), painted once into its cached image by decoArt, which ages and lights it.
piece('window',{kind:'wall',decor:"window",label:"Window",studio:['win_clear','win_stained'],
art(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth){
if(d.kind==='window'){// a tall pointed recess cut deep into the wall (4 or 6 tiles across: the walls' ashlar is 2 tiles a block), seen square on.
    // At its back the window: two tall narrow lights with cusped heads, a heavy mullion between them, a quatrefoil above, a low transom; dark smoked
    // glass in leaded panes (glints from the flame are added live, see drawDeco; panes recorded in d.panes). The recess floor shows from above
    // inside, the sill stone projects below. All of it the wall's own stone.
    const Wd=d.w*16,C=Wd/2,big6=d.w>=6,zb0=16,S=5,zb=zb0+S,eW=C-3,eRise=eW*1.3,eTop=Math.min(topZ,109)-3/* one height everywhere: the tall window on a 7.2-tile wall; a taller wall doesn't stretch it */,zsE=eTop-eRise,ec=(eRise*eRise-eW*eW)/(2*eW),
      emb=z=>{if(z<zb0)return -1;if(z<=zsE)return eW;const dz=z-zsE,x=-ec+Math.sqrt(Math.max(0,(eW+ec)**2-dz*dz));return x>0?x:-1},
      mw=6,lw=(2*eW-10-mw)/2,lc=mw/2+lw/2,lh=lw/2,zl=zsE,lr=lh*1.5,lcc=(lr*lr-lh*lh)/(2*lh),
      inLight=(x,z)=>{const dx=Math.abs(Math.abs(x)-lc);if(z<zb||dx>lh)return false;if(z<=zl)return true;const dz=z-zl;if(dx>-lcc+Math.sqrt(Math.max(0,(lh+lcc)**2-dz*dz)))return false;
        return !(Math.hypot(dx-lh,dz-lr*.42)<lh*.55)},// cusps nip the head into a trefoil
      qR=Math.min(11,eW*.34),qz=zl+lr+qR-3,inQuat=(x,z)=>{const pz=z+.5-qz;if(Math.hypot(x,pz)>qR)return false;return[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>Math.hypot(x-a*qR*.45,pz-b*qR*.45)<qR*.55)},
      trZ=zb+Math.round((zl-zb)*.3),glass=(x,z)=>(inLight(x+.5,z)&&z!==trZ&&z!==trZ+1)||inQuat(x+.5,z);
    /* stained glass (the chapel, the abbey): big flat pieces in clear jewel colours held in thick black leads, so it reads at a glance: in each light a
       robed saint under an amber halo, both lights the same (crimson robe, green head of the light) on a steel-and-indigo quarried field, a crimson-and-green
       border; the tracery light above is an amber quatrefoil round a crimson heart. Some windows are broken: ragged holes punched through, dark behind, a few shards still hanging at the edges */
    /* each colour sits in the middle of one step of a palette family (crt-shader fam/stp), so it lands flat on that step: no dither, no drift. Red
       has next to no blue or green, or the stone rule reads it as blue stone in firelight; no purple for the same reason */
    const SGC={b:[58,94,131]/* steel blue */,b2:[54,46,100]/* indigo */,r:[64,6,2]/* crimson */,y:[124,89,29]/* amber */,p:[26,128,118]/* teal */,g:[40,108,56]/* green: the palette's own green ramp */,f:[92,62,46]/* a face: brown */},
      holes=[];if(d.stained&&d.broke){const n=Math.min(4,1+Math.floor(d.broke/3));for(let q=0;q<n;q++){const sd=hs(q+90)<.5?-1:1,hx=sd*(mw/2+2+hs(q+91)*(lw-4)),hz=zb+3+hs(q+92)*(qz-zb),hr=3+hs(q+93)*4;holes.push([hx,hz,hr,q])}}
      stainedPx=(x,z)=>{const xc=x+.5;for(const[hx,hz,hr,q]of holes){const a=Math.atan2(z-hz,xc-hx),rr=hr*(.75+.35*Math.sin(a*5+q*2.1)+.2*Math.sin(a*11+q));const dd=Math.hypot(xc-hx,z-hz);if(dd<rr)return dd>rr-1.2&&Math.sin(a*7+q*3)>.55?'#08090c'/* a shard's lead */:'#030305'/* broken out: the dark behind */}
      let c,lead=false;
      if(inQuat(xc,z)){/* the tracery light: four gold petals round a red heart, leaded between */const pz=z+.5-qz,r0=Math.hypot(xc,pz);if(r0<qR*.3){c=SGC.r;lead=r0>qR*.3-1}else{c=SGC.y;lead=Math.abs(Math.abs(xc)-Math.abs(pz))<.7}}
      else{const lx2=Math.abs(xc)-mw/2,hz0=z-zb,Hh=zl-zb,cx=lw/2,L=x<0;
        if(z>zl){/* the light's pointed head: green */c=SGC.g;lead=Math.abs(lx2-cx)<.6}
        else if(lx2<2.2||lx2>lw-2.2){/* the border: red and blue pieces */const pc=Math.floor(hz0/5);c=pc%2?SGC.r:SGC.g;lead=hz0%5<1||Math.abs(lx2-2.2)<.8||Math.abs(lx2-(lw-2.2))<.8}
        else{const hy=Hh*.8,hR=Math.min(4.2,lw*.32),dh=Math.hypot(lx2-cx,hz0-hy),rt=Hh*.68,rb=Hh*.06,f=(rt-hz0)/(rt-rb),rw=lw*(.1+.2*Math.max(0,f));
          if(dh<hR+.9){/* the halo, a head in it */c=dh<hR*.48?SGC.f:SGC.y;lead=dh>hR||Math.abs(dh-hR*.48)<.6}
          else if(hz0>=rb&&hz0<=rt&&Math.abs(lx2-cx)<rw+.9){/* the robe, a lead down its fold */c=SGC.r;lead=Math.abs(lx2-cx)>rw||hz0<rb+.9||Math.abs(lx2-cx)<.5&&hz0<rt-3}
          else{/* the field: blue quarries */const P=8,da=lx2+hz0*.8,db=lx2-hz0*.8,ma=((da%P)+P)%P,mb=((db%P)+P)%P;lead=ma<1.1||mb<1.1;c=(Math.floor(da/P)+Math.floor(db/P))%2?SGC.b:SGC.b2}}}
      if(lead)return'#040506';return`rgb(${c[0]},${c[1]},${c[2]})`};/* flat: one colour a piece */
    const band=(z,x0u,x1u,dark)=>{if(x1u<=x0u)return;const X0=Math.round(x0+(C+x0u)*u),Y0=Math.round(yb-(z+1)*u),W2=Math.max(1,Math.round((x1u-x0u)*u));ctx.fillStyle=wallPat;ctx.fillRect(X0,Y0,W2,u);ctx.fillStyle=dark<0?`rgba(120,136,210,${(-dark).toFixed(3)})`:`rgba(0,1,8,${dark.toFixed(3)})`;ctx.fillRect(X0,Y0,W2,u)};// dark<0: a face turned up to the light
    const px=(x,z,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x0+(C+x)*u),Math.round(yb-(z+1)*u),u,u)};
    /* stained glass goes on a layer of its own (c.gl): lit from behind, it takes the dark but not the flame's warmth (drawDeco), so every piece stays on its colour */
    let GX=ctx;if(d.stained){const g=document.createElement('canvas');g.width=c.width;g.height=c.height;c.gl=g;GX=g.getContext('2d')}
    d.panes=[];const pw=Math.ceil(lw/3),ph=9;
    for(let z=zb0;z<=eTop+1;z++){const e=emb(z);if(e<0)continue;
      for(let q=Math.floor(-e);q<Math.ceil(e);q++){const x=q;
        if(z>=zb&&glass(x,z)){const f=(z-zb)/(qz+qR-zb),lx2=Math.abs(x+.5)-mw/2,pan=((Math.floor(lx2/pw)*7+Math.floor((z-zb)/ph)*13+(x<0?3:0))%5)/5,lead=(Math.floor(lx2)%pw===0)||((z-zb)%ph===0);
          if(d.stained){const sc2=stainedPx(x,z);GX.fillStyle=sc2;GX.fillRect(Math.round(x0+(C+x)*u),Math.round(yb-(z+1)*u),u,u)}else{
          const gl=d.clear&&Math.abs((x+.5)*.9+(z-zb)*.35-(z>zl?0:3)-pan*4)%11<1.4;/* clear glass: paler, the moonlit night through it, a diagonal glint across each light */ctx.fillStyle=lead?'#040506':d.clear?`rgb(${(gl?34:16)+pan*5+f*5|0},${(gl?43:22)+pan*5+f*8|0},${(gl?60:33)+pan*6+f*14|0})`:`rgb(${9+pan*4|0},${13+pan*4+f*4|0},${17+pan*5+f*10|0})`;ctx.fillRect(Math.round(x0+(C+x)*u),Math.round(yb-(z+1)*u),u,u)}}
        else{const edge=e-Math.abs(x+.5)<3;band(z,x,x+1,z<zb?-.1+Math.min(2,Math.floor((z-zb0)/S*3))*.12:edge?.55:.28)}}// the recess: its sides darkest, its back (the window's stone) a little lit
      if(z>=zb0){px(-e,z,'rgba(150,165,230,.3)');px(e-1,z,'rgba(150,165,230,.3)');if(z>zsE&&Math.floor(z)%5===0){px(-e+1,z,'rgba(0,0,6,.5)');px(e-2,z,'rgba(0,0,6,.5)')}}}// the arris of the recess and its voussoir joints
    // the mullion and the light openings: chamfered edges that catch a line of light, a dark arris inside each light
    for(let z=zb;z<qz+qR+1;z++)for(let x=-C;x<C;x++){const g=glass(x,z);if(!g)continue;if(!glass(x-1,z))px(x-1,z,'rgba(150,165,230,.32)');if(!glass(x+1,z))px(x+1,z,'rgba(0,0,6,.6)');if(!glass(x,z+1))px(x,z+1,'rgba(0,0,6,.5)')}
    for(let z=zb;z<zl+lr;z+=ph)for(const sd of[-1,1])for(let x=0;x<lw;x+=pw){const X=sd<0?-mw/2-lw+x:mw/2+x;let n=0;for(let b=0;b<ph;b++)for(let a=0;a<pw;a++)if(glass(X+a,z+b))n++;if(n>=pw*ph/2)d.panes.push([C+X,z,pw,ph])}
    for(let z=qz-qR;z<qz+qR;z+=6)for(let x=-qR;x<qR;x+=6){let n=0;for(let b=0;b<6;b++)for(let a=0;a<6;a++)if(inQuat(x+a+.5,z+b))n++;if(n>=18)d.panes.push([C+x,z,6,6])}
    // the moon behind: a faint cold sheen down the glass, brightest at the top
    for(const[x,z,w2,h2]of d.stained?[]:d.panes){/* not on stained glass: it would push its colours off their steps */const f=(z-zb)/(qz+qR-zb);ctx.fillStyle=`rgba(70,95,140,${((.05+f*.12)*(d.stained||d.clear?1.3:1)).toFixed(3)})`;ctx.fillRect(Math.round(x0+(x+1)*u),Math.round(yb-(z+h2)*u),Math.round((w2-1)*u),Math.round((h2-1)*u))}
    if(!d.stained&&(d.broke||rot>=2&&!d.clear))for(let q=0;q<(d.broke||(d.stained?1:1+rot));q++){const p=d.panes[Math.floor(hs(q+(d.broke?7:0))*d.panes.length)];if(p)R(p[0]+1,p[1]+1,p[2]-1,p[3]-1,'#010102')}// broken panes
    // the sill stone projecting out below the recess: its top seen from above, its front face, its shadow on the wall; moss with the rot
    R(C-eW-2,zb0-3,eW*2+4,3,'rgba(150,165,230,.16)');for(let z=zb0-3;z<zb0;z++)band(z,-eW-2,eW+2,-.16);
    for(let z=zb0-6;z<zb0-3;z++)band(z,-eW-2,eW+2,.45);R(C-eW-2,zb0-8,eW*2+4,2,'rgba(0,0,8,.4)');
    if(rot>=1)for(let q=0;q<6+rot*5;q++)R(C-eW-1+Math.floor(hs(q+60)*(eW*2+2)),zb0-3+Math.floor(hs(q+70)*3),1+(q%2),1,`rgba(60,80,40,${(.35+rot*.1).toFixed(2)})`)}
}});
