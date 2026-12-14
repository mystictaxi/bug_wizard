// Gargoyle: a wall piece (placeDecor), painted once into its cached image by decoArt, which ages and lights it.
piece('gargoyle',{kind:'wall',decor:"gargoyle",label:"Gargoyle",studio:['gargoyle'],
art(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth){
// cobweb
  if(d.kind==='gargoyle'){// a gargoyle crouched on a corbel, carved from the walls' own stone and seen square on (design bible: Gargoyles). Each face is a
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
        /* drawn chibi (Dec 14): the carving in the walls' own stone steps, flat (navy and steel: two steps of the palette's blue), black where
       it falls into shadow, and a black outline round the figure against its hollow and round the frame (decoArt) */
    const O=m=>m<.3?'#000':m<.8?'rgb(20,40,64)':'rgb(58,94,131)';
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
      {let rim=false;for(const[a2,b2]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+a2,zz=z+b2,j=xx+zz*GW;if(xx<0||zz<0||xx>=GW||zz>=GH)continue;if(!Km[j]&&inA(xx-24+.5,zz-ZO+.5)>=0){rim=true;break}}if(rim){R(ax,az,1,1,'#000');continue}}// the figure's outline against its hollow
      const gx=(H(x+1,z)-H(x-1,z))/2,gzz=(H(x,z+1)-H(x,z-1))/2,nl=Math.hypot(gx,gzz,1),lit=Math.max(0,(-gx*L[0]-gzz*L[1]+L[2])/nl);
      let av=0;for(const[a,b]of[[2,0],[-2,0],[0,2],[0,-2]])av+=H(x+a,z+b);const ao=Math.max(.7,Math.min(1,1-(av/4-Hm[i])*.07));
      let m;if(Km[i]===2)m=0;/* eyes and mouth: black */else{m=(.2+1.2*lit)*ao*(Km[i]===3?1.15:1)*(.93+.14*hs(i+3));let open=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!H(x+a,z+b))open++;if(open&&dIn<0)m+=(1-m)*(.25+.12*open);m=Math.max(.35,m)/* no stray black: only the hollows are black */}// a higher part (a hand, a brow) shades the surface beside it// the edge melts into the wall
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
}});
