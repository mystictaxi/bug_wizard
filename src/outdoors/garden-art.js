// ---- baked art (art px: 16 a tile; drawn at u px each like every prop)
const GTREE_BARK=[[52,46,54],[34,29,38],[70,63,72],[24,20,28]],GLEAF=['#0f2630','#163440','#1d4250','#28566a','#0a1a22'];
// foliage: real leaves, not discs. A clump is a few overlapping spheres; leaves are scattered over them (a few poke out past the edge),
// each a 3-4 px stamp at its own slant, shaded by the sphere's normal against the moon (high, to the north-west) and darker deep inside.
// Baked in three frames: in each, a third of the leaves flip to another slant or shift a pixel (the flutter); frames cycle faster in a gust.
const GLEAF_F=['#08121a','#0c1a24','#11232f','#172d3b','#1e3a4a','#274759','#315468'];
// smooth value noise (for moss, beds, dapple)
// the courtyard's fake relief: low hills and hollows (height in tiles), shown only by light, grass and mist, never by moving anything
const gHgt=(x,y)=>(gVN(x*.085,y*.085,771)-.5)*1.6+(gVN(x*.2,y*.2,772)-.5)*.6;
const gVN=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=ghs(xi,yi,s),b=ghs(xi+1,yi,s),c=ghs(xi,yi+1,s),d=ghs(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const GMOSS=[[12,26,34],[17,36,47],[23,48,61],[30,62,76]];
// moss over a baked sprite (any material): thick on what faces up (tops, ledges, shoulders), rising from the foot, and in clumps elsewhere.
// Works on the art-px grid (px canvas px per art px). A clump's top edge catches the light, its underside is a dark lip.
function gMoss(g,W0,H0,px,sd,amt){const id=g.getImageData(0,0,W0,H0),D=id.data,cw=Math.floor(W0/px),ch=Math.floor(H0/px),A=(x,y)=>x>=0&&y>=0&&x<cw&&y<ch&&D[((y*px)*W0+x*px)*4+3]>40,M=new Uint8Array(cw*ch),bot=new Int16Array(cw).fill(-1);
  for(let x=0;x<cw;x++)for(let y=ch-1;y>=0;y--)if(A(x,y)){bot[x]=y;break}
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){if(!A(x,y))continue;const q=((y*px)*W0+x*px)*4,lum=(D[q]+D[q+1]*1.2+D[q+2]*.6)/280;let top=0;for(let e=1;e<=3;e++)if(!A(x,y-e)){top=1-(e-1)/3;break}
    const n=gVN(x/5,y/4,sd)*.6+gVN(x/2,y/2,sd+1)*.4,b=bot[x]>=0?Math.max(0,1-(bot[x]-y)/8):0;if(n+amt+top*.4+b*.38+lum*.3>1.08)M[x+y*cw]=1}
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const i=x+y*cw;if(!M[i])continue;const up=y>0&&M[i-cw],dn=y<ch-1&&M[i+cw],C=GMOSS[!up?3:!dn?0:ghs(x,y,sd+5)<.5?1:2];
    for(let b=0;b<px;b++)for(let a=0;a<px;a++){const q=((y*px+b)*W0+x*px+a)*4;if(D[q+3]<40)continue;D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2]}}
  g.putImageData(id,0,0)}
// boulders: tall weathered crags of two or three leaning lumps, single standing slabs, or low heaps; each lump a faceted column (5-7 sides)
// that draws in toward a slanted broken top. True oblique: every pixel shows the highest rock above the ground spot it covers, so tops sit at
// their real depth. Lit by the moon (high, north-west): tops and west faces lit, the south faces toward you darker. Strata, cracks, moss.
function gFoliage(W0,H0,sp,sd,pal,dens,frames){const rn=gRng(sd),Lx=-.38,Ly=-.62,Lz=.68,Tf=[];let area=0;for(const s of sp)area+=s[2]*s[2]*3.1;
  // tufts: small scalloped clumps of leaves (lit along the top-left, a dark line under each), laid over the spheres back to front
  const n=Math.round(area*dens/11);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[sx,sy,sr]of sp){x0=Math.min(x0,sx-sr);x1=Math.max(x1,sx+sr);y0=Math.min(y0,sy-sr);y1=Math.max(y1,sy+sr)}
  for(let q=0;q<n*5&&Tf.length<n;q++){const x=x0+rn()*(x1-x0),y=y0+rn()*(y1-y0);let best=-1,nx=0,ny=0,nz=0,ins=0;
    for(const[sx,sy,sr,sz]of sp){const dx=(x-sx)/sr,dy=(y-sy)/sr,d2=dx*dx+dy*dy;if(d2>1)continue;const zz=Math.sqrt(1-d2),z=zz*sr+(sz||0);if(z>best){best=z;nx=dx;ny=dy;nz=zz;ins=d2}}
    if(best<0)continue;Tf.push({x,y,z:best,nx,ny,nz,ins,r:2.2+rn()*1.6,h:rn(),f:rn(),a:Math.atan2(ny,nx)+(rn()-.5)*.9,k:rn()})}
  Tf.sort((a,b)=>a.z-b.z);let zmax=1;for(const L of Tf)zmax=Math.max(zmax,L.z);const top=pal.length-1;
  const out=[];for(let f=0;f<frames;f++){const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),P=(x,y,i)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;g.fillStyle=pal[Math.max(0,Math.min(top,i))];g.fillRect(x,y,1,1)};
    for(const L of Tf){const fl=L.f<.3&&f>0,jx=fl?(f===1?1:-1)*(L.nx>0?1:-1):0,jy=fl&&f===2?1:0,cx=L.x+jx,cy=L.y+jy;
      const lum=Math.max(0,Lx*L.nx+Ly*L.ny+Lz*L.nz),occ=.4+.6*Math.pow(L.z/zmax,.9);let v=(.1+.9*lum)*occ+(L.h-.5)*.16;const b=Math.max(1,Math.min(top-1,Math.round(v*top))),R=L.r,Ri=Math.ceil(R);
      for(let dy=-Ri;dy<=Ri;dy++)for(let dx=-Ri;dx<=Ri;dx++){const d=Math.hypot(dx,dy)/R;if(d>1||(d>.75&&ghs(dx+9,dy+9,(L.k*997)|0)<.35))continue;const sh=-(dx*.6+dy*.8)/R;
        P(cx+dx,cy+dy,dy>=Ri-1&&d>.6?b-2:sh>.38?b+1:sh<-.5?b-1:b)}
      // pointed leaves where the tuft sits on the crown's edge: they stick out and flick over in the wind
      if(L.ins>.55){const m=1+Math.floor(L.k*3);for(let q=0;q<m;q++){const a=L.a+(q-(m-1)/2)*.7+(fl?.5:0),ca=Math.cos(a),sa=Math.sin(a),l=2+((L.k*7+q)%2);for(let e=0;e<=l;e++)P(cx+ca*(R-.5+e),cy+sa*(R-.5+e),e===l?b+1:b-(e===0?1:0))}}}
    out.push(c)}
  return out}
// ---- the ancient trees: huge gnarled trunks rising out of sight (they fade out at the top like the columns), buttress roots snaking out over
// the ground, bark in deep twisting furrows, burls and a hollow, moss everywhere. Their crowns are far overhead: you see only the big dappled
// shadow they throw, the drips and the leaves that come down out of them.
// Drawn per pixel with a depth buffer (ground y: larger = nearer you): the trunk a leaning, twisting cylinder flaring at its foot; each root a
// chain of spheres lying on the ground, arching up here and there. Lit by the moon (high, north-west).
const GBARK=[[22,22,40],[32,32,55],[44,44,72],[57,57,90],[72,72,108],[90,88,128]];
// trees sharing a look (T.ck: the forest's trees come from a few seeds) bake it once
const GTREE_C=new Map();function gTreeArt(T){if(T.art)return T.art;if(T.simple)return gTreeSimple(T);if(T.ck){const c=GTREE_C.get(T.ck);if(c)return T.art=c;const a=gTreeArt0(T);GTREE_C.set(T.ck,a);return a}return gTreeArt0(T)}
function gTreeArt0(T){const rn=gRng(T.sd),R=T.R*.78,sd=T.sd,W0=16*17,tH=16*16,rD=16*4,H0=tH+rD,cx=W0/2,ay=tH,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,N=W0*H0;
  // an old, wind-twisted tree: a trunk wrung like rope (strands spiralling up it, dark cracks between), flaring into gnarled buttress roots,
  // a knot hole, crooked limbs that split again and again down to bare twigs. Bits of moss on what faces up, tufts of grass at the foot and
  // in the crotches. Depth buffer, then coloured.
  const Z=new Float32Array(N).fill(-1e9),V=new Float32Array(N),U=new Float32Array(N),HZ=new Float32Array(N),K=new Uint8Array(N),PH=new Float32Array(N).fill(-99),NXb=new Float32Array(N),NYb=new Float32Array(N);let NXc=0,NYc=0;
  const Lx=-.38,Ly=-.58,Lz=.72,ph=rn()*6,tw=(rn()<.5?-1:1)*(.9+rn()*.5),sw=(rn()<.5?-1:1)*R*(.35+rn()*.3);
  const put=(x,y,dep,v,up,z,k,p)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;if(dep<=Z[q])return;Z[q]=dep;V[q]=v;U[q]=up;HZ[q]=z;K[q]=k;PH[q]=p??-99;NXb[q]=NXc;NYb[q]=NYc};
  const ball=(X0,Y0,Zc,r,k,vb)=>{const ri=Math.ceil(r);for(let sy=-ri*2;sy<=ri;sy++)for(let sx=-ri;sx<=ri;sx++){const nx=sx/r,v2=-sy/r,m2=1-nx*nx;if(m2<=0)continue;const disc=2*m2-v2*v2;if(disc<0)continue;const so=(-v2+Math.sqrt(disc))/2,up=so+v2;if(up<-.35||Zc+up*r<-.5)continue;
      const v=Math.max(0,Lx*nx+Ly*so+Lz*up)*.95+.18+(vb||0);NXc=nx;NYc=so;put(cx+X0+sx,ay+Y0-Zc+sy,Y0+so*r,v,up,Zc+up*r,k)}};
  const ang=d=>Math.atan2(Math.sin(d),Math.cos(d));
  // roots: their angles set the buttress flutes
  const RT=[],nr=5+Math.floor(rn()*3);for(let q=0;q<nr;q++)RT.push({a:-.5+q/(nr-1)*(Math.PI+1)+(rn()-.5)*.4,w:.3+rn()*.35,len:R*(1.6+rn()*1.4),wph:rn()*6});
  RT.push({a:-Math.PI/2+(rn()-.5)*.8,w:.45,len:0},{a:-Math.PI/2+(rn()<.5?-1:1)*(.9+rn()*.3),w:.4,len:0});
  const fork=R*(5+rn()*1.2),top=fork+R*.3;
  const base=z=>R*(1+.65*Math.exp(-z/9)+.2*Math.exp(-z/35)+.28*Math.exp(-(((z-fork+R*.3)/(R*.8))**2)))*(z>fork?Math.max(.6,1-(z-fork)/R*.5):1);
  const hol=[{a:Math.PI/2+(rn()<.5?-1:1)*(.2+rn()*.5),z:R*(1.4+rn()*1.2),wa:.2+rn()*.06,hz:R*(.3+rn()*.12)}];
  const FT=new Float32Array(1600);for(let i=0;i<1600;i++){const th=-1+i*.00375;let f=0;for(const o of RT){const d=ang(th-o.a);f+=o.w*Math.exp(-d*d*9)}FT[i]=f}
  const sph=(th,z)=>th*6+z*tw/R*2.2+ph;// strand phase: the grain spirals up the trunk
  const rr=(th,z)=>{const fl=Math.exp(-z/(R*1.3)),tz=th-z*tw*.012*fl,f=FT[Math.max(0,Math.min(1599,Math.round((tz+1)/.00375)))];const b0=base(z);
    let r=b0*(1+f*.7*fl)+R*.08*Math.sin(sph(th,z))*(1-fl*.6)+(gVN(th*2.5,z*.05,sd)-.5)*R*.12;
    for(const h of hol){const d=Math.hypot(ang(th-h.a)/h.wa,(z-h.z)/h.hz);if(d<1)r-=R*.3*(1-d*d);else if(d<1.6)r+=R*.14*Math.sin((d-1)/.6*Math.PI)}return r};
  const inHole=(th,z)=>{for(const h of hol)if(Math.hypot(ang(th-h.a)/h.wa,(z-h.z)/h.hz)<.85)return 1;return 0};
  const ctr=z=>cx+sw*Math.sin(z/(fork*1.5)*Math.PI*1.4+ph*.3)*Math.min(1,z/(R*1.2))-sw*.15;
  const ctrD=z=>(ctr(z+1)-ctr(z-1))/2;
  // trunk
  for(let z=0;z<top;z+=.35){const c0=ctr(z),rm=base(z)*1.9,dth=.6/rm,sl=ctrD(z);for(let th=-.35;th<=Math.PI+.35;th+=dth){const r=rr(th,z),e=.02,dr=(rr(th+e,z)-rr(th-e,z))/(2*e),dz=(rr(th,z+.6)-rr(th,z-.6))/1.2;
      const ct=Math.cos(th),st=Math.sin(th);let nx=r*ct+dr*st,ny=r*st-dr*ct;const nh=Math.hypot(nx,ny);nx/=nh;ny/=nh;let nz=-dz-sl*nx;const nl=Math.hypot(1,nz);nx/=nl;ny/=nl;nz/=nl;
      const wy=st*r;if(wy<-R*.4)continue;const p=sph(th,z),sn=Math.sin(p);let v=Math.max(0,Lx*nx+Ly*ny+Lz*nz)*1.0+.2;NXc=nx;NYc=ny;
      if(sn<-.6)v-=.3+(sn<-.85?.1:0);else if(sn>.5)v+=.09;// dark cracks between the strands
      v+=(gVN(p*2.2,z*.09,sd+2)-.5)*.16+(Math.sin(p*3.1+gVN(p,z*.1,sd+3)*4)>.8?-.1:0);if(z<5)v-=(5-z)*.03;
      put(c0+ct*r,ay+wy-z,wy,v,nz,z,inHole(th,z)?2:1,p)}}
  // limbs: crooked, kinking every few pixels, each splitting into two or three thinner ones until they are twigs
  const br=(x,y,z,p,e,r,len,dep)=>{let kink=4+rn()*6;const r1=r*(dep>2?.78:.7);for(let s=0;s<len;s++){const f=s/len,rc=r+(r1-r)*f;if(Math.abs(x)>W0/2-rc-2||z>tH-rc-2)return;
      if(--kink<0){kink=3+rn()*(dep>2?4:8);p+=(rn()-.5)*(.35+dep*.12);e+=(rn()-.5)*.35}e+=(.45-e)*.008;e=Math.max(-.25,Math.min(1.45,e));
      const ce=Math.cos(e);x+=Math.cos(p)*ce;y+=Math.sin(p)*ce*.9;z+=Math.sin(e);if(rc<2.2){const ri=Math.max(0,Math.round(rc-.6)),X1=cx+x,Y1=ay+y-z;for(let sy=-ri;sy<=ri;sy++)for(let sx=-ri;sx<=ri;sx++)if(sx*sx+sy*sy<=ri*ri+.5)put(X1+sx,Y1+sy,y+1,(sy<0||ri===0&&Math.cos(p)*ce<0?.5:.36)-dep*.02,.2,z,3)}else ball(x,y,z,rc,rc<4.5?4:1,-.03-dep*.03)}
    if(r1<.95||dep>=6)return;const n=rn()<(dep<3?.5:.35)?3:2;for(let i=0;i<n;i++){const sg=i===0?-1:i===1?1:(rn()<.5?-1:1),cp=p+sg*(.45+rn()*.6),ce=e+(rn()-.4)*.7,cr=r1*(i===0?.82:.66)*(.9+rn()*.15);
      br(x,y,z,cp,ce,cr,len*(.6+rn()*.2)+(dep>2?3:0),dep+1)}};
  const nl=rn()<.5?3:2;for(let i=0;i<nl;i++){const p=nl===3?[Math.PI-.35,.35,-Math.PI/2][i]+(rn()-.5)*.5:[Math.PI-.4,.4][i]+(rn()-.5)*.5,x0=ctr(fork)-cx+Math.cos(p)*R*.3,y0=Math.sin(p)*R*.3;
    br(x0,y0,fork-R*.5,p,i===2?.95:.75+rn()*.25,R*(i===2?.6:.58+rn()*.1),R*(2+rn()*.6),0)}
  // two low boughs reaching out to the sides, drooping a little, hung with long beards of moss (the strands are drawn each frame, in the wind)
  // low boughs taper evenly from the trunk to their tips; every fork starts at the thickness its parent has there, so thick runs smoothly to thin
  const HM=[],LV=[],low=(x,y,z,p,e,r0,len,dep)=>{const r1=Math.max(1,r0*.32);for(let s=0;s<len;s++){const f=s/len,r=r0+(r1-r0)*f;if(Math.abs(x)>W0/2-r-3)return;if(s%6===0)p+=(rn()-.5)*.28;e+=(-.2-e)*.02;const ce=Math.cos(e);x+=Math.cos(p)*ce;y+=Math.sin(p)*ce*.9;z+=Math.sin(e);
      if(r<1.6){NXc=0;NYc=.5;put(cx+x,ay+y-z,y+1,.4,.2,z,3)}else ball(x,y,z,r,r<4.5?4:1,-.02);
      if(f>.3&&s%4===0&&rn()<.8)LV.push({x:cx+x+(rn()-.5)*6,y:ay+y-z-r-1-rn()*3,r:2.5+rn()*2.5+(dep<1?1:0),k:.4+f*.8+dep*.3,ph:rn()*6,sd:(rn()*1e9)>>>0});
      if(dep<1&&s>R*.4&&s%3===0&&rn()<.8){const n=1+Math.floor(rn()*3);for(let i=0;i<n;i++)HM.push({x:Math.round(cx+x+(rn()-.5)*(r+2)),y:Math.round(ay+y-z+r*.5),L:Math.round((8+rn()*26)*(1-f*.35)*(i?.7:1)),ph:rn()*6,w:rn()<.35?2:1,c:rn()})}
      if(dep<2&&(Math.abs(s-len*.38)<.5||Math.abs(s-len*.68)<.5)&&rn()<.85)low(x,y,z,p+(rn()<.5?-1:1)*(.45+rn()*.35),e+.15+rn()*.2,r*.68,(len-s)*(.6+rn()*.2),dep+1)}
    // the tip: fork once or twice more at the tip's own thickness, then twigs
    if(dep<3&&r1>1.3){for(let i=0;i<2;i++)low(x,y,z,p+(i?1:-1)*(.3+rn()*.35),e+.1+rn()*.2,r1*.85,len*(.4+rn()*.15),dep+1)}
    else{for(let i=0;i<2;i++)br(x,y,z,p+(rn()-.5)*1.2,.15+rn()*.35,Math.max(.9,r1*.9),R*(.25+rn()*.25),5);LV.push({x:cx+x+(rn()-.5)*4,y:ay+y-z-2-rn()*3,r:3+rn()*2,k:1.4,ph:rn()*6,sd:(rn()*1e9)>>>0})}};
  for(const sg of[-1,1]){const p=(sg<0?Math.PI:0)-sg*(.12+rn()*.3),z0=R*(sg<0?1.3+rn()*.4:1.6+rn()*.4);low(ctr(z0)-cx+Math.cos(p)*R*.7,Math.sin(p)*R*.7,z0,p,.18,R*.32,R*(2.6+rn()*.8),0)}
  // roots: thick gnarled buttresses out of the flutes, short, sinking into the ground
  const root=(gx,gy,a,r0,len,z0,wph,dep)=>{for(let s=0;s<len;s+=1){const f=s/len,r=(r0*Math.pow(1-f,.6)+1.4)*(1+(gVN(s*.15,wph*3,sd+4)-.5)*.35),arch=(Math.sin(s*.09+wph)*.5+.05)*r*(1-f*.4);a+=Math.sin(s*.07+wph)*.04;gx+=Math.cos(a);gy+=Math.sin(a)*.95;
      const z=(r*.25+arch*.7)*(1-f*.5)-f*f*f*r*2.4+z0*Math.pow(Math.max(0,1-s/(len*.45)),1.4);ball(gx,gy,z,r,1,0);if(dep<1&&Math.abs(s-len*(.4+wph%.2))<.5&&rn()<.6){const sa=a+(rn()<.5?-1:1)*(.5+rn()*.4);root(gx,gy,sa,r*.55,(len-s)*.8,0,wph+1.3,1)}}};
  for(const o of RT){if(!o.len)continue;root(Math.cos(o.a)*R*.95,Math.sin(o.a)*R*.95,o.a,R*(.22+o.w*.35),o.len,R*.9,o.wph,0)}
  // colour: grey-violet bark (the courtyard's stone family, a touch warmer), pale lichen along the strands, patches of moss on what faces up
  const BK=[[18,17,28],[27,25,40],[38,35,54],[50,47,68],[64,60,84],[80,76,100],[98,94,118]],MS=[[8,18,24],[12,27,36],[17,37,48],[23,49,62],[30,62,76],[39,76,90],[50,92,104]];
  const M=new Uint8Array(N);
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(!K[q]||K[q]>1)continue;const z=HZ[q],low=Math.max(0,1-z/(R*2.2)),n1=gVN(x*.09,y*.07,sd+7),n2=gVN(x*.3,y*.3,sd+8);
    const m=Math.max(-.3,U[q])*1.0+low*.25+(n1-.5)*1.3+(n2-.5)*.35;if(m>1.05)M[q]=1}
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(!K[q])continue;const o=q*4,v=V[q],hs=Math.sin(x*12.9898+y*78.233+sd)*43758.5453,hn=hs-Math.floor(hs);let C;
    if(K[q]===2){const t=Math.max(0,Math.min(1,v-.15));C=[5+t*8,4+t*7,10+t*12]}
    else if(M[q]){const top=y>0&&!M[q-W0]?.14:0,lump=(gVN(x*.35,y*.35,sd+13)-.5)*.3;C=MS[Math.max(0,Math.min(6,Math.round((v*1.1+top+lump)*6-1)))]}
    else{let s=v+(hn-.5)*.07;if(y>1&&(M[q-W0]||M[q-2*W0]))s-=.2;
      C=BK[Math.max(0,Math.min(6,Math.round(s*6-.6)))];
      if(PH[q]>-90){const sn=Math.sin(PH[q]),li=gVN(PH[q]*1.6,HZ[q]*.07,sd+11);if(sn>.35&&li>.66&&HZ[q]>R*.6){const t=Math.min(1,(li-.66)*5)*.42;C=[C[0]+(104-C[0])*t,C[1]+(116-C[1])*t,C[2]+(116-C[2])*t]}}}
    D[o]=C[0];D[o+1]=C[1];D[o+2]=C[2];D[o+3]=255}
  g.putImageData(id,0,0);
  // light masks: how much each pixel faces west, east and toward you, so a flame lights the side that faces it (the form shows, not a flat tint)
  const LM=[[-1,0],[1,0],[0,1]].map(([dx,dy])=>{const m=document.createElement('canvas');m.width=W0;m.height=H0;const mi=new ImageData(W0,H0),md=mi.data;for(let q=0;q<N;q++){if(!K[q]||K[q]===2)continue;const a=Math.max(0,NXb[q]*dx+NYb[q]*dy);if(a<.05)continue;const o=q*4;md[o]=235;md[o+1]=150;md[o+2]=88;md[o+3]=Math.round(Math.min(1,a*1.15)*(M[q]?200:255))}m.getContext('2d').putImageData(mi,0,0);return m});
  // the rim light rides the trunk, limbs and roots only: on bare twigs it would outline every one
  const rc=document.createElement('canvas');rc.width=W0;rc.height=H0;{const r2=new ImageData(new Uint8ClampedArray(D),W0,H0);for(let q=0;q<N;q++)if(K[q]>=3||(K[q]&&HZ[q]<R*1.6))r2.data[q*4+3]=0;/* nor on the roots and the trunk's foot, down in the grass */rc.getContext('2d').putImageData(r2,0,0)}
  // tufts of grass where something faces up with open air above it: round the foot, on the roots, in the crotches of the limbs
  {const GC=['#11231f','#152b26','#203e36','#28483c'];let made=0;for(let t=0;t<9000&&made<34;t++){const x=2+Math.floor(rn()*(W0-4)),y=8+Math.floor(rn()*(H0-10)),q=x+y*W0;if(!K[q]||K[q]>1||U[q]<.35)continue;
      const z=HZ[q],ok=z<R*1.1||(M[q]&&rn()<.35);if(!ok)continue;let open=1;for(let k=1;k<=4;k++)if(K[q-k*W0]&&Z[q-k*W0]>Z[q]-3){open=0;break}if(!open)continue;
      made++;const nb=3+Math.floor(rn()*4);for(let b=0;b<nb;b++){let bx=x+Math.round((rn()-.5)*5),by=y+1;const h=3+Math.floor(rn()*(z<R*.5?6:4)),l=(rn()-.5)*.9;for(let s=0;s<h;s++){const f=s/h;g.fillStyle=s<1?'#08130f':f>.7?GC[2+(b&1)]:GC[b&1];g.fillRect(Math.round(bx),by,1,1);bx+=Math.sin(l*f*1.6);by-=1}}}}
  // the crown thins out into the dark at the very top, like every column's head
  // the trunk is lost in the dark before its limbs begin: fully gone below the split, fading from just over the low boughs
  const fy=ay-R*2.7,f0=Math.max(.05,Math.min(.9,(ay-fork+R*1.1)/fy));for(const gg of [g,rc.getContext('2d'),...LM.map(m=>m.getContext('2d'))]){gg.globalCompositeOperation='destination-out';const gr=gg.createLinearGradient(0,0,0,fy);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(f0,'rgba(0,0,0,1)');gr.addColorStop(f0+(1-f0)*.45,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');gg.fillStyle=gr;gg.fillRect(0,0,W0,fy);gg.globalCompositeOperation='source-over'}
  // leaf clusters on the low boughs, each its own little sprite so it can sway: a ragged clump, lit on top
  for(const L of LV){const r=Math.ceil(L.r),d=r*2+3,lc=document.createElement('canvas');lc.width=d;lc.height=d;const lg=lc.getContext('2d'),lr=gRng(L.sd);for(let j=0;j<d;j++)for(let i=0;i<d;i++){const ex=(i-r-1)/L.r,ey=(j-r-1)/(L.r*.8),dd=ex*ex+ey*ey+(lr()-.5)*.5;if(dd>1)continue;const ci=Math.max(0,Math.min(6,Math.round(4-ey*2.2+(lr()-.5)*1.6-(dd>.75?1.2:0))));lg.fillStyle=GLEAF_F[ci];lg.fillRect(i,j,1,1)}
    L.c=lc;L.d=d;L.x=Math.round(L.x-r-1);L.y=Math.round(L.y-r-1)}
  // depth slices: every pixel belongs to the ground row under it (roots run out south over several rows), so each row's grass can stand
  // in front of the roots behind it and behind the roots in front of it. Row 0..1 (the trunk's own) stay in the main sprite.
  const ROW=new Int8Array(N);for(let x=0;x<W0;x++){let last=0;for(let y=H0-1;y>=0;y--){const q=x+y*W0;if(K[q]){last=Math.max(0,Math.min(6,Math.floor(.5+Z[q]/16)))}ROW[q]=last}}
  const rcF=document.createElement('canvas');rcF.width=W0;rcF.height=H0;{const f=new ImageData(W0,H0);for(let q=0;q<N;q++)if(K[q])f.data[q*4+3]=255;rcF.getContext('2d').putImageData(f,0,0)}rcF.getContext('2d').globalCompositeOperation='source-in';rcF.getContext('2d').drawImage(c,0,0);// the whole outline, so the rim never traces a slice's cut
  const SL=[];{const srcs=[c,rc,...LM],dat=srcs.map(s=>s.getContext('2d').getImageData(0,0,W0,H0));for(let r=2;r<=6;r++){let any=false;for(let q=0;q<N;q++)if(ROW[q]===r&&dat[0].data[q*4+3]){any=true;break}if(!any)continue;
      const out=dat.map(d=>{const cv=document.createElement('canvas');cv.width=W0;cv.height=H0;const im=new ImageData(W0,H0);for(let q=0;q<N;q++)if(ROW[q]===r){const o=q*4;im.data[o]=d.data[o];im.data[o+1]=d.data[o+1];im.data[o+2]=d.data[o+2];im.data[o+3]=d.data[o+3]}cv.getContext('2d').putImageData(im,0,0);return cv});
      SL.push({r,c:out[0],rc:out[1],lm:out.slice(2)})}
    dat.forEach((d,i)=>{for(let q=0;q<N;q++)if(ROW[q]>=2)d.data[q*4+3]=0;srcs[i].getContext('2d').putImageData(d,0,0)})}
  return T.art={c,rc,rcF,W0,H0,ax:cx,ay,tH,hm:HM,lv:LV,lm:LM,sl:SL}}
function gStatueArt(S){if(S.art)return S.art;const big=S.big,pw=S.w*16,top=S.h*16,ph=S.huge?22:big?18:15,fig=S.huge?86:big?62:46,k=fig/26,W0=pw+12,H0=top+ph+fig+6,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),rn=gRng(S.sd);
  const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))},yB=H0,x0=6;
  // plinth: a stepped block (a wide footing, the die, a projecting cap), its top at real depth, the figure standing in its middle
  const Tp='#3c4180',TpL='#4e54a0',B='#30346e',Lt='#41479a',Dk='#1c1f4c';
  R(x0,yB-ph-top,pw,top,Tp);R(x0,yB-ph-top,pw,1,TpL);R(x0+3,yB-ph-top+3,pw-6,top-6,'#363b78');R(x0+3,yB-ph-top+3,pw-6,1,'#2a2e62');
  R(x0,yB-ph,pw,3,Lt);R(x0,yB-ph+3,pw,1,Dk);R(x0+2,yB-ph+4,pw-4,ph-9,B);R(x0+2,yB-ph+4,1,ph-9,Lt);R(x0+pw-3,yB-ph+4,1,ph-9,Dk);R(x0,yB-5,pw,1,Lt);R(x0,yB-4,pw,4,'#2c3066');R(x0,yB-1,pw,1,Dk);
  {const ix=x0+7,iy=yB-ph+7,iw=pw-14,ih=ph-14;if(ih>=2){R(ix,iy,iw,ih,'#262a5a');R(ix,iy,iw,1,Dk);for(let q=0;q<iw-2;q+=2)if(rn()<.6)R(ix+1+q,iy+1+Math.floor(rn()*Math.max(1,ih-2)),1,1,Dk)}}// a worn inscription
  // the figure on its own layer (so it gets an outline): hooded, robed to the ground, head bowed. Its front faces you and sits darker than the
  // plinth top behind it; the tops of the hood, shoulders and sleeves catch the sky
  const fc=document.createElement('canvas');fc.width=W0;fc.height=H0;const fg=fc.getContext('2d'),F=(x,y,w,h,col)=>{fg.fillStyle=col;fg.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
  const Fr='#2a2e62',FL='#4a50a0',FT='#3c4180',FD='#181b40',Dp='#0a0c24',fx=x0+pw/2,fy=yB-ph-Math.round(top/2),rb=Math.min(Math.round(top/2)-3,Math.round(6.6*k)),hd=fy+Math.round(rb*.5)-fig;
  // a soft contact shadow on the plinth top round the hem
  {g.fillStyle='rgba(8,10,30,.55)';for(let y=-rb-2;y<=rb+2;y++){const hw2=Math.sqrt(Math.max(0,(rb+2)**2-y*y));g.fillRect(Math.round(fx-hw2+1),fy+y+1,Math.round(hw2*2),1)}}
  for(let y=Math.round(hd+8*k);y<=fy;y++){const f=(y-hd-8*k)/(fy-hd-8*k),hw=Math.round(4.6*k+(rb-4.6*k)*Math.pow(f,1.3));F(fx-hw,y,hw*2,1,Fr);F(fx-hw,y,1,1,FL);F(fx+hw-1,y,1,1,FD)}
  for(let y=1;y<=rb;y++){const hw=Math.round(Math.sqrt(rb*rb-y*y));if(hw<1)break;F(fx-hw,fy+y,hw*2,1,y>rb-2||y===Math.round(Math.sqrt(rb*rb-(hw-1)**2))?FD:Fr);F(fx-hw,fy+y,1,1,FD);F(fx+hw-1,fy+y,1,1,FD)}// the hem: the front of a round footprint
  F(fx-Math.round(4.6*k),hd+8*k,Math.round(9.2*k),Math.max(1,Math.round(k)),FT);// shoulders
  {const n=Math.round(3+k);for(let q=0;q<n;q++){const x=Math.round(fx-3.6*k+q*7.2*k/(n-1)),y0=Math.round(fy-fig*(.42+((q*37)%5)/30)),yE=fy+Math.round(Math.sqrt(Math.max(0,rb*rb-(x-fx)**2)))-1;for(let y=y0;y<=yE;y++){F(x,y,1,1,FD);if(y>y0+2)F(x+1,y,1,1,'#363b78')}}}// folds
  for(let y=hd;y<hd+10*k;y++){const f=(y-hd)/(10*k),hw=Math.round((1.4+Math.sin(Math.min(1,f*1.3)*1.57)*3.7)*k);F(fx-hw,y,hw*2,1,Fr);F(fx-hw,y,1,1,FL);F(fx+hw-1,y,1,1,FD);if(f<.45)F(fx-hw+1,y,hw*2-2,1,FT)}// hood, its crown lit
  F(fx-2*k,hd+4*k,4*k,4.4*k,Dp);F(fx-1.2*k,hd+3.2*k,2.4*k,1*k,Dp);F(fx-3*k,hd+8*k,6*k,k,FD);// the face lost in shadow
  if(S.kind==='mourner'){// wide sleeves, hands hidden in them, clasped at the breast
    F(fx-6*k,hd+11*k,12*k,5*k,Fr);F(fx-6*k,hd+11*k,12*k,k,FT);F(fx-6*k,hd+16*k,12*k,k,FD);F(fx-.6*k,hd+11.5*k,1.2*k,4.5*k,FD);F(fx-6.5*k,hd+10*k,1.4*k,8*k,FL);F(fx+5.2*k,hd+10*k,1.4*k,8*k,FD)}
  else{// holding a shallow bowl out before it
    F(fx-5*k,hd+13*k,10*k,3*k,Fr);F(fx-5*k,hd+13*k,10*k,k,FT);F(fx-6*k,hd+11*k,12*k,2*k,FT);F(fx-6*k,hd+11*k,12*k,Math.max(1,.6*k),'#5a60a8');F(fx-6.5*k,hd+13*k,13*k,k,FD);F(fx-3.5*k,hd+11.2*k,7*k,.8*k,'#262a5a')}
  if(rn()<.7)fg.clearRect(fx+2*k,hd+k,2*k,2*k);fg.clearRect(fx-rb*.7+Math.floor(rn()*rb*1.2),fy+Math.round(rb*.7),2*k,2);// chipped hood and hem
  if(S.brk){// broken: everything above a jagged line is gone; the break shows its rough top at real depth, lit from the sky, pitted
    const yB=Math.round(S.brk===1?hd+8.6*k:hd+17*k),sl=S.brk===1?0:.55,bw=Math.round(S.brk===1?4.8*k:6.4*k);let lo=yB;/* 1: the head gone at the neck; 2: snapped slantwise through the chest, one sleeve left */
    for(let x=0;x<W0;x++){const j=Math.round((rn()-.3)*2.4*k*Math.max(0,1-Math.abs(x-fx)/(bw+2))+(x-fx)*sl);const yy=yB+j;lo=Math.max(lo,yy);fg.clearRect(x,0,1,Math.max(0,yy))}
    const ch=Math.max(2,Math.round(bw*(S.brk===1?.55:.35)));for(let dy=1;dy<=ch;dy++){const wq=Math.round(bw*Math.sqrt(1-Math.pow((dy-1)/ch,2)));if(wq<1)break;F(fx-wq,yB+ch-dy-ch+1,wq*2,1,dy===ch?FL:FT);for(let q=0;q<wq;q++)if(rn()<.18)F(fx-wq+Math.floor(rn()*wq*2),yB+1-dy,1,1,'#262a5a')}
    }
  {const id=fg.getImageData(0,0,W0,H0),D=id.data,A=q=>q>=0&&q<W0*H0&&D[q*4+3]>0,O=[];for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(A(q))continue;if((x>0&&A(q-1))||(x<W0-1&&A(q+1))||A(q-W0)||A(q+W0))O.push(q)}
   for(const q of O){D[q*4]=10;D[q*4+1]=12;D[q*4+2]=34;D[q*4+3]=255}fg.putImageData(id,0,0)}
  g.drawImage(fc,0,0);
  ageStone(g,W0,H0,1,S.sd,fx,8*k,false);
  gMoss(g,W0,H0,1,S.sd,.22);
  if(S.flip){const m=document.createElement('canvas');m.width=W0;m.height=H0;const mg=m.getContext('2d');mg.translate(W0,0);mg.scale(-1,1);mg.drawImage(c,0,0);return S.art={c:m,W0,H0}}
  return S.art={c,W0,H0}}
// the only stones (owner's picks, Dec 6): [type, w, d, seed]; every stone in the grounds is one of these
const ROCK_KEEP=[['tall',3,2,99],['low',3,2,3668340086],['stout',2,1,387277016],['flat',2,1,4055617003],['stout',2,1,774553933],['low',2,1,3428989694],['stout',2,1,147926624],['flat',2,1,3816266611]];
const ROCK_OFF_FOREST=[147926624,774553933,3428989694,3816266611,4055617003];/* boulders the forest never uses (the pointed stouts' jagged tops, the small low and flat ones) */
const ROCK_TWIN=14;/* no boulder within this many tiles of another just like it */
piece('boulder',{kind:'prop',label:'Boulder',studio:['boulder'],art:gRockArt,drawnBy:'gDrawRock (src/render/nes-flat-art.js); placed by the forest/grounds recipe (gardenProps), gard.rocks'});
piece('bush',{kind:'prop',label:'Bush',studio:[],nostudio:'no map places bushes right now',art:gBushArt,drawnBy:'gDrawBush (src/outdoors/garden-draw.js), gard.bushes'});
piece('statue',{kind:'prop',label:'Statue (grounds)',studio:['statue'],art:gStatueArt,drawnBy:'gDrawStatue (src/render/nes-flat-art.js), gard.statues'});
function gRockArt(Rk){if(Rk.art)return Rk.art;const g=Rk._ag||(Rk._ag=gRockGen(Rk));while(!g.next().done);Rk._ag=null;return Rk.art}
/* a stone's art, worked out a slice at a time (gRockArt runs it to the end; tfWarm runs a slice a frame before it is needed) */
function* gRockGen(Rk){const rn=gRng(Rk.sd),fw=Rk.w*16,fd=Rk.d*16,type=Rk.type||'tall';
  // a standing stone: a thick slab with flat-ish faces and worn round edges, tapering a little, its top rounded or slanting, some leaning;
  // blue-grey stone spotted with round lichen rosettes, a few small stones at its foot
  let h=type==='flat'?9+rn()*6:type==='low'?16+rn()*10:type==='stout'?36+rn()*16:type==='lean'?50+rn()*20:56+rn()*26,rx0=fw*(type==='flat'||type==='low'?.46:type==='stout'?.44:.36)+rn()*3,ry0=Math.max(5,fd*(type==='flat'||type==='low'?.42:.32+rn()*.12)),ex=2.4+rn()*1.6,
    lx=(rn()-.5)*.14+(type==='lean'?(rn()<.5?-1:1)*(.22+rn()*.14):0),ly=(rn()-.5)*.08,tp=.08+rn()*.22,ts=(rn()-.5)*.7,rot=(rn()-.5)*.5,ph=rn()*6,swell=rn()*.18;
  let fm=-1;if(type==='tall'||type==='lean'){fm=rn()<.5?0:3;/* only the broad slab and the squat block: no skinny pillars or wedges */const F=[[.46,.26,.08,.4,.85],[.27,.3,.04,.12,1.1],[.38,.3,.28,1.2,.9],[.46,.4,.2,.12,.62]][fm];// tall stones come in forms: a thin broad slab, a narrow pillar, a wedge with a steep sheared top, a squat block
    rx0=fw*F[0]*(.88+rn()*.24)+rn()*3;ry0=Math.max(5,fd*F[1]*(.85+rn()*.3)+2);tp=F[2]+(rn()-.5)*.08;ts=(rn()<.5?-1:1)*F[3]*(.7+rn()*.5);h*=F[4]*(.85+rn()*.3)}
  if(Rk.w>2&&!(type==='tall'||type==='lean'))h*=1+(Rk.w-2)*.32;h=Math.min(h,rx0*2.6);/* never taller than about 1.3x its width: no skinny stones *//* bigger footprint, bigger stone */
  const W0=Math.ceil(fw+Math.abs(lx)*h+44),H0=Math.ceil(fd+h*1.1+20),cx=W0/2-lx*h*.5,cy=H0-8-fd/2,N=W0*H0,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const Z=new Float32Array(N).fill(-1e9),V=new Float32Array(N),U=new Float32Array(N),HZ=new Float32Array(N),K=new Uint8Array(N);
  const Lx=-.66,Ly=-.36,Lz=.66,put=(x,y,dep,v,up,z,k)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;if(dep<=Z[q])return;Z[q]=dep;V[q]=v;U[q]=up;HZ[q]=z;K[q]=k};
  // jag: 0 a water-worn round boulder, 1 a broken angular block with flat faces and sharp arrises (owner, Dec 6: a mix of both); a split face on some
  const jag=rn()<.55?.9+rn()*.1:rn()*.3,nv=5+Math.floor(rn()*3),PV=[];for(let q=0;q<nv;q++){const a=(q+(rn()-.5)*.6)/nv*6.283,rv=.72+rn()*.4;PV.push([Math.cos(a)*rx0*rv,Math.sin(a)*ry0*rv,a])}
  const polyR=a=>{a=((a%6.283)+6.283)%6.283;for(let q=0;q<nv;q++){const A=PV[q],B=PV[(q+1)%nv];let a0=((A[2]%6.283)+6.283)%6.283,a1=((B[2]%6.283)+6.283)%6.283;if(a1<a0)a1+=6.283;let aa=a;if(aa<a0)aa+=6.283;if(aa>=a0&&aa<=a1){const ex2=B[0]-A[0],ey2=B[1]-A[1],dx=Math.cos(a),dy=Math.sin(a),den=dx*ey2-dy*ex2;return den?Math.max(1,(A[0]*ey2-A[1]*ex2)/den):rx0}}return rx0};
  rn();rn();rn();rn();const cut=null;// (the sheared-off flank made odd shapes: off, owner Dec 6; draws kept so the other stones keep their looks)
  const zt=th=>h*(1+ts*Math.cos(th)*.3);
  const rr=(th,z)=>{const a=th-rot,ca=Math.abs(Math.cos(a)),sa=Math.abs(Math.sin(a)),rs=1/Math.pow(Math.pow(ca/rx0,ex)+Math.pow(sa/ry0,ex),1/ex),rp=polyR(a);
    let r=(rs*(1-jag)+rp*jag)*(1-Math.max(.2,tp)*z/h)*(1+.22*Math.pow(Math.max(0,1-z/(h*.3)),2))/* always wider at the base: a taper up and a flare where it meets the ground */*(1+swell*(1-jag)*Math.sin(z/h*Math.PI))*(1+(gVN(th*2.2+ph,z*.06,Rk.sd)-.5)*(.2-jag*.17));
    if(cut){const c=Math.cos(a-cut.a);if(c>0){const lim=Math.max(rx0,ry0)*cut.d/Math.max(.2,c)+z*cut.s*.15;if(r>lim)r=lim}}
    const t0=zt(th),z0=t0*(.72-jag*.12);if(z>z0){const k=(z-z0)/(t0-z0);r*=(1-jag)*Math.sqrt(Math.max(0,1-k*k))+jag*Math.max(0,1-k*.25)}return Math.max(0,r)};
  const zmax=h*(1+Math.abs(ts)*.35)+1;
  let zn=0;for(let z=0;z<zmax;z+=.4){if(!(++zn%3))yield;const ox=lx*z,oy=ly*z;for(let th=0;th<6.283;th+=.5/Math.max(6,rx0)){const r=rr(th,z);if(r<.3)continue;const e=.03,dr=(rr(th+e,z)-rr(th-e,z))/(2*e),dz=(rr(th,z+.5)-rr(th,z-.5));
      const ct=Math.cos(th),st=Math.sin(th);let nx=r*ct+dr*st,ny=r*st-dr*ct;const nh=Math.hypot(nx,ny)||1;nx/=nh;ny/=nh;let nz=-dz-lx*nx-ly*ny;const nl=Math.hypot(1,nz);nx/=nl;ny/=nl;nz/=nl;
      let v=Math.max(0,Lx*nx+Ly*ny+Lz*nz)*.95+.22;const wy=oy+st*r;put(cx+ox+ct*r,cy+wy-z,wy,v,nz,z,1)}}
  // small stones round the foot
  const ball=(X0,Y0,Zc,r)=>{const ri=Math.ceil(r);for(let sy=-ri*2;sy<=ri;sy++)for(let sx=-ri;sx<=ri;sx++){const nx=sx/r,v2=-sy/r,m2=1-nx*nx;if(m2<=0)continue;const disc=2*m2-v2*v2;if(disc<0)continue;const so=(-v2+Math.sqrt(disc))/2,up=so+v2;if(up<-.35||Zc+up*r<-.5)continue;
      put(cx+X0+sx,cy+Y0-Zc+sy,Y0+so*r,Math.max(0,Lx*nx+Ly*so+Lz*up)*1.0+.16,up,Zc+up*r,3)}};
  const nb=2+Math.floor(rn()*4);for(let i=0;i<nb;i++){const a=-.4+rn()*(Math.PI+.8),r=2.5+rn()*4.5,d=rr(a,0)+r*.6+rn()*3;ball(Math.cos(a)*d,Math.sin(a)*d,r*.2,r)}
  // colour: the walls' blue-grey stone spotted all over with crustose lichen (owner, Dec 6, from a photo): round pale grey-green rosettes of every size, scattered thick,
  // their lobed rims paler than their middles; a few bigger ones a muted yellow-green. Lighter than the stone they sit on, never bright
  const ST=[[16,19,42],[24,28,58],[33,38,76],[43,49,94],[55,61,110],[68,74,124],[82,88,138]]/* the walls' and steps' blue-grey stone as it looks lit (the light model darkens it to their navy in the dark) */,LG=[[24,30,40],[34,42,52],[46,56,64],[60,70,78],[74,86,90],[90,100,104],[104,114,116]],LY=[[30,32,32],[42,44,40],[56,58,50],[70,72,60],[84,86,70],[98,98,78],[110,108,86]];
  yield;const M=new Uint8Array(N),F=new Float32Array(N);let area=0;for(let q=0;q<N;q++)if(K[q])area++;
  const nR=Math.round(area/34);for(let n=0,tr=0;n<nR&&tr<nR*8;tr++){const q0=Math.floor(rn()*N);if(!K[q0])continue;n++;const x0=q0%W0,y0=(q0/W0)|0,big=rn()<.08,r=big?2.6+rn()*2.4:.7+Math.pow(rn(),1.8)*2.6,lob=4+Math.floor(rn()*4),lp=rn()*6.3,lv=.12+rn()*.14,typ=big&&rn()<.55?2:1,ri=Math.ceil(r*1.3);
    for(let dy=-ri;dy<=ri;dy++)for(let dx=-ri;dx<=ri;dx++){const x=x0+dx,y=y0+dy;if(x<0||y<0||x>=W0||y>=H0)continue;const q=x+y*W0;if(!K[q])continue;const d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),re=r*(1+lv*Math.sin(a*lob+lp));if(d>re)continue;const f=d/Math.max(.5,re);if(!M[q]||f<F[q]){M[q]=typ;F[q]=f}}}
  yield;for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const q=x+y*W0;if(!K[q])continue;const o=q*4,v=V[q],hs=Math.sin(x*12.9898+y*78.233+Rk.sd)*43758.5453,hn=hs-Math.floor(hs);let C;
    if(M[q]){const R=M[q]===2?LY:LG,f=F[q];let s=v+.1+(hn-.5)*.14+(f>.62?.12:f<.3&&M[q]===2?-.06:0);if(hn>.93)s-=.14;// a paler lobed rim, a speckled middle
      C=R[Math.max(0,Math.min(6,Math.round(s*6-.3)))]}
    else{let s=v+(hn-.5)*.08;const l2=gVN(x*.22,y*.2,Rk.sd+14);
      if(l2>.74)s-=.12;// weathered darker patches
      C=ST[Math.max(0,Math.min(6,Math.round(s*6-.4)))]}
    D[o]=C[0];D[o+1]=C[1];D[o+2]=C[2];D[o+3]=255}
  // arrises: where two faces meet at an edge, the lit side catches a thin bright line, the dark side a dark one (what makes it read as cut stone)
  for(let y=1;y<H0-1;y++)for(let x=1;x<W0-1;x++){const k=x+y*W0;if(K[k]!==1||M[k])continue;const dv=Math.max(V[k]-V[k-1],V[k]-V[k-W0],V[k]-V[k+1]);if(dv>.16&&K[k-1]&&K[k-W0]){const q=k*4;D[q]=Math.min(255,D[q]+12);D[q+1]=Math.min(255,D[q+1]+13);D[q+2]=Math.min(255,D[q+2]+18)}else if(V[k-1]-V[k]>.2&&K[k-1]){const q=k*4;D[q]=Math.round(D[q]*.7);D[q+1]=Math.round(D[q+1]*.7);D[q+2]=Math.round(D[q+2]*.72)}}
  // edges: a lit lip against the sky, a dark line where a near stone stands before the slab, dark at the ground
  for(let y=1;y<H0-1;y++)for(let x=0;x<W0;x++){const k=x+y*W0;if(!K[k])continue;const q=k*4;if(!K[k-W0]){D[q]=Math.min(255,D[q]+16);D[q+1]=Math.min(255,D[q+1]+18);D[q+2]=Math.min(255,D[q+2]+26)}else if(K[k-W0]!==K[k]&&Z[k]-Z[k-W0]>2){D[q]=14;D[q+1]=16;D[q+2]=30}if(!K[k+W0]||HZ[k]<.8){D[q]=Math.round(D[q]*.55);D[q+1]=Math.round(D[q+1]*.55);D[q+2]=Math.round(D[q+2]*.6)}}
  for(let n=0;n<1+(rn()<.6?1:0);n++){let x=Math.round(cx+(rn()-.5)*rx0),y=Math.round(cy-h*(.35+rn()*.4));for(let q=0;q<h*.45;q++){const k=x+y*W0;if(k>=0&&k<N&&K[k]===1&&!M[k]){D[k*4]=16;D[k*4+1]=18;D[k*4+2]=34}y++;if(rn()<.35)x+=rn()<.5?-1:1}}// cracks
  g.putImageData(id,0,0);const msk=document.createElement('canvas');msk.width=W0;msk.height=H0;msk.getContext('2d').drawImage(c,0,0);ageStone(g,W0,H0,1,Rk.sd,cx,W0/2,true);g.globalCompositeOperation='destination-in';g.drawImage(msk,0,0);g.globalCompositeOperation='source-over';/* aging stays on the stone (no hairlines out in the air) */return Rk.art={c,W0,H0,ay:cy,hz:h}}
// bushes: a low dense mass of small leaves on a few woody stems, baked in three rustle frames
function gBushArt(Bu){if(Bu.art)return Bu.art;const rn=gRng(Bu.sd),W0=Bu.w*16+10,hb=Math.round(12+rn()*5+(Bu.w-1)*3),H0=hb+16+4;
  // a low dome a tile deep: its top shows at real depth above its height (round, never squashed), leafy tufts over a few woody stems
  const sp=[],n=1+Bu.w*2;for(let q=0;q<n;q++){const f=n===1?.5:q/(n-1),r=(Bu.w===1?6.5:7.5)+rn()*2.5;sp.push([5+r*.6+f*(W0-10-r*1.2)+(rn()-.5)*3,H0-3-r-rn()*(hb-r)*.6,r,rn()*3])}
  sp.push([W0/2,H0-3-hb*.55,Math.min(W0/2-4,7+Bu.w*3),2]);
  const leaves=gFoliage(W0,H0,sp,Bu.sd,GLEAF_F,.9,3),fr=[];
  for(const L of leaves){const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d');g.fillStyle='#1a1418';for(let q=0;q<3;q++){const x=W0/2+(q-1)*4;g.fillRect(Math.round(x),H0-6,1,5)}g.drawImage(L,0,0);fr.push(c)}
  return Bu.art={fr,W0,H0}}
// tall weeds: a few long stalks standing out of the grass, seed heads and ragged leaves; one sprite per bend, like the grass
let GWS=null;
/* each plant's heights, entry by entry (the same shape grown shorter or taller) */const GPH=[1,.55,1.45,.75,1.25];
const gKindSeed=k=>[...k].reduce((h,c)=>(h*31+c.charCodeAt(0))%9973,7);
function gWeedSpr(){if(GWS)return GWS;const tint=(c,col)=>{const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const x=d.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,d.width,d.height);return d};
  GWS=[];for(let v=0;v<5;v++){const rn=gRng(31)/* one plant, one shape (Gage, Dec 22): the five differ only in height */,hs=GPH[v%GPH.length],n=3+Math.floor(rn()*3),st=[];for(let q=0;q<n;q++){const sx=Math.round((rn()-.5)*10);st.push({x:sx,dy:Math.round(rn()*4*(1-Math.abs(sx)/6)),h:(15+rn()*10)*.62*hs,l:(rn()-.5)*.4,c:rn(),head:rn()<.7?1:2,lf:1+Math.floor(rn()*3)})}
    const row=[];for(let b=-4;b<=4;b++){const a=b/4*.9,c=document.createElement('canvas');c.width=40;c.height=30;const g=c.getContext('2d'),P=(x,y,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),1,1)};
      for(const S of st){let x=20+S.x,y=29-S.dy;const L=Math.round(S.h);for(let s=0;s<L;s++){const f=s/L,ang=S.l*f+a*Math.pow(f,1.6)*(.8+S.c*.4);P(x,y,s<3?'#0a1410':f>.85?'#2a4434':'#1a2c26');
          if(s>3&&s<L-4&&s%Math.round(L/(S.lf+1))===0){const sd=(s>>2)%2?1:-1;P(x+sd,y,'#1e3a2e');P(x+sd*2,y+1,'#1e3a2e');P(x+sd*3,y+2,'#163026')}// a ragged leaf
          x+=Math.sin(ang);y-=Math.cos(ang)}
        if(S.head===1){for(let q=0;q<4;q++){P(x+(q%2?1:0),y+q,'#3a4a3e');P(x-1+(q%2?0:1),y+q,'#2a3a30')}}// a seed spike
        else if(S.head===2){for(const[dx,dy]of[[0,0],[-1,1],[1,1],[0,1],[-2,2],[2,2],[0,2]])P(x+dx,y+dy-1,dx||dy%2?'#444c40':'#56604e')}}// an umbel of seeds
      row.push({a:c,k:tint(c,'rgb(0,1,6)'),w:tint(c,'rgb(255,150,70)'),c:tint(c,'rgb(60,80,190)')})}GWS.push(row)}return GWS}
// ---- plants of every height among the grass: the old weeds, ferns, reeds by the puddles, foxglove spikes, thistles, broad docks, little sprigs.
// Each baked per bend (like the grass) with the silhouettes the light model lays over it. GPK lists them: kind, w, h, anchor
let GPS=null;const GPK=['weed','weed','weed','weed','weed','fern','fern','reed','reed','fox','fox','thistle','dock','dock','sprig','sprig','umbel','umbel','bell','bell','clover','clover','burdock','burdock','burdock','butterbur','butterbur','reed','reed','reed','reed','thrift','thrift','bane','bane',
  'umbel:bruise','umbel:sky','umbel:rot','umbel:bile','bell:bruise','bell:sky','bell:flesh','fox:flesh','fox:bruise','fox:rot','thrift:sky','thrift:rot','thrift:bile','thrift:bruise','thistle:bruise','thistle:sky','sprig:rot','sprig:sky','sprig:bruise','sprig:bile','sprig:flesh','umbel:sky','bell:rot','fox:sky'];/* the forest's wild flowers: the same plants with their flowers in one of five colours (GFLW), laid by gFlowers (garden-setup.js) */
// the wild flowers' five sick colours: dark, mid, light petals, then the clashing spots on them and the sap that hangs off them (Gage, Dec 16: poisonous,
// not pretty); drawn at alpha 254 like the crags' flowers so the NES look keeps them (black out of the light). Chartreuse is the forest mist's colour
const GFLW={flesh:['#8c2c58','#c4507c','#e07c9c','#a8c030','#a8c030'],blood:['#7c1c24','#b42c34','#d85450','#000000','#a8c030'],rot:['#8c4418','#c8702c','#e49c50','#3c1c48','#a8c030'],
  bile:['#5c7018','#90a828','#b8cc48','#5c2c88','#5c2c88'],bruise:['#3c2c88','#5c4cbc','#8474dc','#a8c030','#a8c030'],sky:['#24587c','#4ca0cc','#80c4e0','#5c2c88','#a8c030']};
function gPlantSpr(){if(GPS)return GPS;const tint=(c,col)=>{const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const x=d.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,d.width,d.height);return d};
  const W5=gWeedSpr();GPS=[];
  const ST='#132620',SB='#1a2e27',LF='#1c3a30',LT='#28503e',DK='#0b1814';
  for(let v=0;v<GPK.length;v++){const[kind,fcn]=GPK[v].split(':'),FL=fcn&&GFLW[fcn];if(kind==='weed'){GPS.push({row:W5[v],w:40,h:30,ax:20,ay:29});continue}
    const rn=gRng(gKindSeed(kind)*104729+17)/* one plant, one shape (Gage, Dec 22): every entry of a kind grows the same, its colour and height apart */,hs=kind==='reed'?1:GPH[GPK.slice(0,v).filter(k=>k.split(':')[0]===kind).length%GPH.length],dim={fern:[40,20],reed:[30,48],fox:[26,42],thistle:[26,28],dock:[34,22],sprig:[16,10],umbel:[34,54],bell:[30,36],clover:[26,10],burdock:[56,34],butterbur:[56,40],thrift:[20,18],bane:[22,24]}[kind],rsc=kind==='reed'&&v>=27?[.72,.48,1.32,.6][GPK.slice(27,v).filter(k=>k==='reed').length]||1:1/* reeds: young shoots to tall old stands (owner, Dec 9: more heights) */,w=dim[0],h=Math.round(dim[1]*Math.max(1,rsc,hs)),ax=w>>1,ay=h-1-({burdock:12,dock:8,fox:3,umbel:3,bell:2,butterbur:3}[kind]||0);// room below the root for what lies toward you
    // the plant's parts, fixed per variant; the bend only leans them
    const parts=[];if(kind==='fern')for(let q=0;q<6+Math.floor(rn()*3);q++)parts.push({a:-1.35+q/(5.5)*2.7+(rn()-.5)*.2,l:9+rn()*6,dr:.5+rn()*.4});
    else if(kind==='reed')for(let q=0;q<7+Math.floor(rn()*4);q++)parts.push(v<27?{x:Math.round((rn()-.5)*12),l:(26+rn()*20)*.6,lean:(rn()-.5)*.25,head:q<2&&rn()<.8}:{x:Math.round((rn()-.5)*12),l:(26+rn()*20)*.6*rsc*(.7+rn()*.3),lean:(rn()-.5)*.25,head:q<2&&rn()<(rsc<.6?.2:.8)});
    else if(kind==='fox')for(let q=0;q<1+Math.floor(rn()*2);q++)parts.push({x:Math.round((rn()-.5)*8),l:(26+rn()*12)*.65,lean:(rn()-.5)*.15});
    else if(kind==='thistle')parts.push({x:0,l:16+rn()*7,lean:(rn()-.5)*.2});
    else if(kind==='dock')for(let q=0;q<5+Math.floor(rn()*2);q++)parts.push({a:q/5.5*6.283+rn()*.6,l:8+rn()*5,w:2.5+rn()*1});
    else if(kind==='umbel')for(let q=0;q<1+Math.floor(rn()*2);q++)parts.push({x:Math.round((rn()-.5)*8),l:(30+rn()*16)*.6,lean:(rn()-.5)*.2,r:4+rn()*3});// cow parsley: a tall hollow stalk, a flat head of tiny pale flowers
    else if(kind==='bell')for(let q=0;q<2+Math.floor(rn()*2);q++)parts.push({x:Math.round((rn()-.5)*10),l:18+rn()*10,lean:(q%2?1:-1)*(.5+rn()*.4)});// harebell: thin stalks arching over, bells hanging off them
    else if(kind==='burdock')for(let q=0;q<6+Math.floor(rn()*3);q++)parts.push({a:q/6.5*6.283+rn()*.5,l:13+rn()*7,w:5+rn()*2.5});// burdock: big heart-shaped leaves fanning from the root
    else if(kind==='butterbur')for(let q=0;q<2+Math.floor(rn()*2);q++)parts.push({x:Math.round((q-.8)*14+(rn()-.5)*6),l:6+q*5+rn()*5,r:6+rn()*2.5,lean:(rn()-.5)*.4,tx:(rn()-.5)*.9,ty:-.2+rn()*.7,nt:rn()*6.283});// butterbur: round umbrella leaves on short stalks
    else if(kind==='thrift')for(let q=0;q<3+Math.floor(rn()*3);q++)parts.push({x:Math.round((rn()-.5)*10),l:6+rn()*7,lean:(rn()-.5)*.5});// thrift: a tight cushion of grassy leaves, wiry stalks each with a round pink head
    else if(kind==='bane')for(let q=0;q<1+Math.floor(rn()*2);q++)parts.push({x:Math.round((rn()-.5)*8),l:12+rn()*7,lean:(q%2?1:-1)*(.2+rn()*.3)});// bane: a stiff stalk hung with sickly yellow-green bells, purple-spotted
    else if(kind==='clover')for(let q=0;q<5+Math.floor(rn()*3);q++)parts.push({x:Math.round((rn()-.5)*18),y:Math.floor(rn()*4),f:rn()<.3});// clover: low trefoils, a few round heads
    else for(let q=0;q<3+Math.floor(rn()*2);q++)parts.push({x:Math.round((rn()-.5)*8),l:4+rn()*4,lean:(rn()-.5)*.6});
    if(hs!==1)for(const p of parts)if(p.l)p.l*=hs;/* its height */
    for(const p of parts)if(p.x!==undefined&&p.dy===undefined)p.dy=Math.round(rn()*5*Math.max(0,1-Math.abs(p.x)/(w*.4)));// stems rise from a patch of ground, not a line
    const row=[];for(let b=-4;b<=4;b++){const A=b/4*(kind==='reed'?.9:.7),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),P=(x,y,col)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=w||y>=h)return;g.fillStyle=col;g.fillRect(x,y,1,1)};
      const FC=(x,y,col)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=w||y>=h)return;g.clearRect(x,y,1,1)/* over a drawn pixel it would blend to opaque and lose its flower mark */;g.fillStyle=col.startsWith('#')?'rgba('+parseInt(col.substr(1,2),16)+','+parseInt(col.substr(3,2),16)+','+parseInt(col.substr(5,2),16)+',.996)':col.replace('rgb(','rgba(').replace(')',',.996)');g.fillRect(x,y,1,1)},
        F=(x,y,col,t)=>FL?FC(x,y,t&&((Math.round(x)*7+Math.round(y)*13)%5===0)?FL[3]:FL[t]):P(x,y,col),/* spotted: a petal pixel in five takes the clashing colour */
        SAP=(x,y,n)=>{if(FL)for(let q=0;q<n;q++)FC(x,y+q,FL[4])};/* a drip of sap hanging under a flower head *//* a flower pixel: its plant's own colour, or tone t (0 dark, 1 mid, 2 light) of the variant's colour */
      const ros=(n,len,ph)=>{const L=[];for(let q=0;q<n;q++)L.push(q/n*6.283+ph);L.sort((a,b)=>Math.sin(a)-Math.sin(b));for(const th of L)for(let e=1;e<=len;e++){const f=e/len;P(ax+Math.cos(th)*e*1.15,ay-1+Math.sin(th)*e*.6-Math.sin(f*3)*1.2,f>.7?LT:Math.sin(th)<0?ST:LF)}};// low leaves in a ring on the ground, the far ones behind
      const stalk=(x,y,l,lean,cb)=>{for(let s=0;s<l;s++){const f=s/l,an=lean*f+A*Math.pow(f,1.5);cb&&cb(x,y,s,f,an);x+=Math.sin(an);y-=Math.cos(an)}return[x,y]};
      if(kind==='fern'){for(const F of parts){let x=ax,y=ay,an=F.a;for(let s=0;s<F.l;s++){const f=s/F.l;an=F.a*(1-f*.2)+F.dr*f*f*Math.sign(F.a)+A*f*.9;P(x,y,s<2?DK:ST);if(s>1&&s%2===0){const ll=Math.max(1,Math.round((1-f)*3.5)),px=Math.cos(an),py=Math.sin(an);for(let e=1;e<=ll;e++){P(x+px*e,y+py*e-(e>1?0:0),e===ll?LT:LF);P(x-px*e,y-py*e,e===ll?LT:LF)}}x+=Math.sin(an);y-=Math.cos(an)*.75}}}
      else if(kind==='reed'){for(const S of parts){const[ex,ey]=stalk(ax+S.x,ay-S.dy,Math.round(S.l),S.lean,(x,y,s,f)=>P(x,y,s<3?DK:f>.8?LT:f>.4?SB:ST));if(S.head){for(let q=0;q<5;q++){P(ex,ey+q+1,'#2a2026');P(ex+1,ey+q+1,'#1c1418')}P(ex,ey,'#3a3036')}}}
      else if(kind==='fox'){ros(6,4,.4);
        for(const S of parts){stalk(ax+S.x,ay-S.dy,Math.round(S.l),S.lean,(x,y,s,f)=>{P(x,y,f>.92?LT:ST);if(f>.42&&f<.92&&s%2===0){const sd=s%4?1:-1;F(x+sd,y,'#3c3458',1);F(x+sd*2,y,'#4a4068',2);F(x+sd,y+1,'#221c34',0);F(x+sd*2,y+1,'#2c2440',0)}})}}
      else if(kind==='thistle'){const S=parts[0];const[ex,ey]=stalk(ax,ay,Math.round(S.l),S.lean,(x,y,s,f)=>{P(x,y,s<2?DK:ST);if(s>2&&s%4===1&&f<.8){for(const sd of[-1,1]){P(x+sd,y,LF);P(x+sd*2,y-1,LF);P(x+sd*3,y,LT);P(x+sd*2,y+1,DK)}}});
        for(const[dx,dy,c,t]of[[-1,0,'#2e2838',0],[0,0,'#3a3248',1],[1,0,'#2e2838',0],[-1,1,'#241e2c',0],[0,1,'#2e2838',0],[1,1,'#241e2c',0],[0,-1,'#5a4a70',2],[-1,-1,'#4a3e60',1],[1,-1,'#4a3e60',1]])F(ex+dx,ey+dy,c,t);SAP(ex+1,ey+2,2)}
      else if(kind==='umbel'){ros(5,5,1.1);
        for(const S of parts){const[ex,ey]=stalk(ax+S.x,ay-S.dy,Math.round(S.l),S.lean,(x,y,s,f)=>{P(x,y,s<3?DK:f>.85?SB:ST);if(s>8&&s%9===0&&f<.7){const sd=s%18?1:-1;P(x+sd,y,LF);P(x+sd*2,y-1,LF);P(x+sd*3,y-1,LT)}});
          for(let sp=-S.r;sp<=S.r;sp++){const hx=ex+sp,hy=ey-1+Math.round(sp*sp/(S.r*S.r)*1.5);P(ex+Math.round(sp*.5),ey,ST);F(hx,hy,Math.abs(sp)%2?'#4a5660':'#5a6670',Math.abs(sp)%2?1:2);F(hx,hy-1,'#3c4650',FL?1:0);if(Math.abs(sp)%3===1)F(hx,hy+1,'#2a3238',0)}SAP(ex+Math.round(S.r*.5),ey+2+Math.round(S.r*.3),2)}}
      else if(kind==='bell'){ros(5,3,.2);
        for(const S of parts){stalk(ax+S.x,ay-S.dy,Math.round(S.l),S.lean,(x,y,s,f)=>{P(x,y,s<2?DK:ST);if(f>.55&&s%4===2){const sd=Math.sign(S.lean)||1;F(x+sd,y+1,'#3a3458',1);F(x+sd,y+2,'#4a4068',1);F(x+sd*2,y+2,'#2c2644',0);F(x+sd,y+3,'#5a4e7a',2)}})/* a swollen seed pod at the tip */;if(FL){const L=Math.round(S.l);let x=ax+S.x,y=ay-S.dy;for(let s2=0;s2<L;s2++){const an=S.lean*s2/L+A*Math.pow(s2/L,1.5);x+=Math.sin(an);y-=Math.cos(an)}for(const[dx,dy,t]of[[0,0,1],[1,0,0],[0,-1,2],[1,-1,1],[0,1,0]])FC(x+dx,y+dy,FL[t]);FC(x,y+2,FL[4])}}}
      else if(kind==='burdock'||kind==='butterbur'||kind==='dock'){const BL=['#0f2019','#163028','#1c3a30','#24483a','#2e5646','#386454'];
        // a broad leaf lying out from the root over the ground (th: its heading on the ground, seen foreshortened), arching up then drooping;
        // lit on the side toward the moon, chevron veins, a toothed edge one shade darker (no outline)
        const leaf=(th,len,wd,back)=>{const c=Math.cos(th),sn=Math.sin(th);for(let t=0;t<=len;t+=.5){const f=t/len,hw=wd*Math.pow(Math.sin(Math.PI*Math.min(1,f*1.05+.04)),.7)*(1-.1*(Math.sin(t*2.3)>.55)),lift=len*.3*Math.sin(f*Math.PI*.85)+A*0;
            for(let e=-hw;e<=hw;e+=.5){const gx=c*t-sn*e,gy=sn*t+c*e,px=ax+gx+A*f*f*len*.35,py=ay-1+gy*.6-lift,edge=Math.abs(e)>hw-.9,up=(e*c)<0;
              let k=up?4:3;if(Math.abs(e)<.5)k=5;else if(((t-Math.abs(e)*.8)%3.2+3.2)%3.2<.55)k-=1;if(edge)k-=1;if(back)k-=1;P(px,py,BL[Math.max(0,k)])}}};
        if(kind!=='butterbur'){for(const F of [...parts].sort((a,b)=>Math.sin(a.a)-Math.sin(b.a)))leaf(F.a,F.l,F.w,Math.sin(F.a)<-.3)}
        else for(const S of [...parts].sort((a,b)=>b.dy-a.dy)){const[ex,ey]=stalk(ax+S.x*.5,ay-S.dy,Math.round(S.l),S.lean,(x,y,s)=>P(x,y,s<1?DK:ST)),r=S.r;
          // the leaf: round with a deep notch where the stalk meets it, a wavy rim, held tilted (tx,ty); shaded by how it faces the moon, veins from the centre
          const nz=1/Math.hypot(S.tx,S.ty,1),nl=(-.38*-S.tx+-.58*-S.ty+.72)*nz;
          for(let v=-r;v<=r;v+=.5)for(let uu=-r;uu<=r;uu+=.5){const ph=Math.atan2(v,uu*.8),rr=Math.hypot(uu*.8,v),rim=r*(1+.09*Math.sin(ph*11+S.nt)),dn=Math.atan2(Math.sin(ph-S.nt),Math.cos(ph-S.nt));if(rr>rim)continue;if(Math.abs(dn)<.32&&rr>r*.15)continue;
            const z=-S.tx*uu-S.ty*v,px=ex+uu,py=ey-2+v*.58-z*.6;let k=Math.round(nl*5)-1+(rr<r*.5?0:0);if(rr>rim-1.2)k=v>0?0:k-1;/* the near rim curls under: a dark lip that parts one leaf from the next */const vn=((ph-S.nt)/0.7)%1;if(Math.abs(vn-Math.round(vn))<.08&&rr>1)k-=1;if(uu+v<-r*.4)k+=1;P(px,py,BL[Math.max(0,Math.min(5,k))])}}}
      else if(kind==='thrift'||kind==='bane'){/* flower colours drawn at alpha 254: the NES look keeps them as drawn (nesBake), the rest of the plant goes to the grass's ramp */
        if(kind==='thrift'){ros(7,3,.3);for(const S of parts){const[ex,ey]=stalk(ax+S.x,ay-S.dy,Math.round(S.l),S.lean,(x,y,s)=>P(x,y,s<2?DK:ST));for(const[dx,dy,c,t]of[[-1,-1,'rgb(160,40,110)',0],[0,-2,'rgb(240,110,176)',1],[1,-1,'rgb(240,110,176)',1],[-1,0,'rgb(160,40,110)',0],[0,-1,'rgb(255,168,216)',2],[0,0,'rgb(240,110,176)',1],[1,0,'rgb(160,40,110)',0]])FL?FC(ex+dx,ey+dy,FL[t]):FC(ex+dx,ey+dy,c)}}
        else{ros(4,4,.9);for(const S of parts){const sd=Math.sign(S.lean)||1;stalk(ax+S.x,ay-S.dy,Math.round(S.l),S.lean,(x,y,s,f)=>{P(x,y,s<2?DK:ST);if(f>.4&&s%3===1){const d=(s%6===1?sd:-sd);FC(x+d,y+1,'rgb(150,184,32)');FC(x+d,y+2,'rgb(200,228,72)');FC(x+d*2,y+2,'rgb(150,184,32)');FC(x+d,y+3,'rgb(120,40,150)')}})}}}
      else if(kind==='clover'){for(const S of parts){const x=ax+S.x,y=ay-S.y;P(x,y,ST);P(x,y-1,ST);for(const[dx,dy]of[[-1,-2],[1,-2],[0,-3]]){P(x+dx,y+dy,LF);P(x+dx*2,y+dy,dx?LT:LF)}P(x,y-2,LT);if(S.f){P(x,y-4,'#4a4258');P(x+1,y-4,'#3a3448');P(x,y-5,'#5a5068')}}}
      else{for(const S of parts){const[ex,ey]=stalk(ax+S.x,ay-S.dy,Math.round(S.l),S.lean,(x,y,s)=>P(x,y,s<1?DK:ST));if(FL){/* a coloured sprig: a little budding head */for(const[dx,dy,t2]of[[-1,0,0],[1,0,1],[0,-1,2],[0,0,1]])FC(ex+dx,ey+dy,FL[t2])}else{P(ex-1,ey,LF);P(ex+1,ey,LT);P(ex,ey-1,LT)}}}
      row.push({a:c,k:tint(c,'rgb(0,1,6)'),w:tint(c,'rgb(255,150,70)'),c:tint(c,'rgb(60,80,190)')})}
    GPS.push({row,w,h,ax,ay,big:kind==='burdock'||kind==='butterbur'||kind==='dock'})}
  return GPS}
const GPI=k=>{const r=[];GPK.forEach((n,i)=>{if(n===k)r.push(i)});return r};
// ---- moss beds: where the grass thins out, cushions of moss heap up in clumps round still puddles. Baked once per bed at art resolution
// (16 px a tile); drawn on the floor under the moon's shadows, so the canopy shade and the light model darken them like the ground
function gBedArt(B){if(B.art)return B.art;const S=16,x0=Math.floor(B.x-B.r-1),y0=Math.floor(B.y-B.r-1),tw=Math.ceil(B.r*2+2),W0=tw*S,H0=tw*S,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,sd=B.sd;
  const bedD=(wx,wy)=>Math.hypot(wx-B.x,wy-B.y)/B.r+(gVN(wx*.6,wy*.6,sd)-.5)*.55+(gVN(wx*2.2,wy*2.2,sd+1)-.5)*.18;
  const pud=(wx,wy)=>{let m=9;for(const p of B.pud){const d=Math.hypot(wx-p.x,wy-p.y)/p.r+(gVN(wx*1.4,wy*1.4,sd+2)-.5)*.3;if(d<m)m=d}return m};
  // cushions: jittered points on a 5 px grid; each pixel belongs to its nearest point and is shaded as a little dome (lit top-left)
  const cell=6,pt=(i,j)=>[i*cell+ghs(i,j,sd)*cell,j*cell+ghs(j,i,sd+7)*cell,3.2+ghs(i,j,sd+3)*2.6],BM=[[14,30,38],[22,44,54],[32,62,72],[46,82,90],[64,104,108]];
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const wx=x0+(x+.5)/S,wy=y0+(y+.5)/S,bd=bedD(wx,wy);if(bd>1)continue;const pd=pud(wx,wy),q=(x+y*W0)*4;let C;
    if(pd<1){C=pd>.88?[40,52,78]:pd>.76?[14,20,38]:[20,28,52];const rx=(wx-B.pud[0].x)/B.pud[0].r,ry=(wy-B.pud[0].y)/B.pud[0].r;if(pd<.76){if(ry<-.15)C=[30,40,70];const gl=Math.hypot((rx+.25)*.8,(ry+.3)*2);if(gl<.14)C=[120,136,180];else if(gl<.3)C=[64,78,118]}}// still water: the sky in it, a smear of moonlight, a pale lip
    else{const ci=Math.floor(x/cell),cj=Math.floor(y/cell);let best=1e9,bp=null;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const p=pt(ci+a,cj+b),d=Math.hypot(x-p[0],y-p[1])/p[2];if(d<best){best=d;bp=p}}
      if(best>1.05||(bd>.82&&ghs(x,y,sd+9)<.5)){if(bd>.9)continue;C=[10,20,26]}else{const dx=(x-bp[0])/bp[2],dy=(y-bp[1])/bp[2],l=-(dx*.6+dy*.8);C=BM[best>.84?0:l>.55?4:l>.15?3:l>-.3?2:1];if(pd<1.2&&l<.2)C=[16,32,42]}}
    D[q]=C[0];D[q+1]=C[1];D[q+2]=C[2];D[q+3]=255}
  g.putImageData(id,0,0);return B.art={c,x0,y0,tw}}
function gDrawBeds(i0,i1,j0,j1){const G=gard;if(!G.beds||NESA)return;/* nes: no moss beds, their puddles ignore the light */const u=Math.max(1,Math.round(TS/16));ctx.save();ctx.imageSmoothingEnabled=false;
  for(const B of G.beds){if(B.x+B.r<i0-1||B.x-B.r>i1+1||B.y+B.r<j0-1||B.y-B.r>j1+1)continue;const A=gBedArt(B);ctx.drawImage(A.c,Math.round(X(A.x0)),Math.round(Y(A.y0)),A.tw*16*u,A.tw*16*u);
    // the wind riffles the puddles: faint bright lines sliding across them, quicker in a gust
    for(const p of B.pud){const w=windAt(p.x,p.y);ctx.save();ctx.beginPath();ctx.arc(X(p.x),Y(p.y),p.r*TS*.78,0,6.283);ctx.clip();ctx.fillStyle=`rgba(120,140,210,${(.05+.06*Math.min(1.5,Math.abs(w))).toFixed(3)})`;
      for(let q=0;q<4;q++){const y=Y(p.y-p.r+(q+.5)/4*p.r*2),x=X(p.x-p.r)+(((t*(10+w*26)+q*37+p.x*9)%(p.r*2*TS+40))-20);ctx.fillRect(Math.round(x),Math.round(y),Math.round(TS*.5),u)}ctx.restore()}}
  ctx.restore()}
