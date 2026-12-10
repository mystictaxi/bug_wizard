// Painting: a wall piece (placeDecor), painted once into its cached image by decoArt, which ages and lights it.
piece('painting',{kind:'wall',decor:"painting",label:"Painting",studio:['painting'],
art(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth){
  if(d.kind==='painting'){// a dark old painting in a carved gilt frame (corner cartouches, a crest, beading), hung from a nail; huge in the great rooms;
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
}});
