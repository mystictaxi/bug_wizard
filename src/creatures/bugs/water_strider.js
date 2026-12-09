// WATER STRIDER (Dec 9, owner: "water bugs that stride across the top" of the swamp). A pond skater grown big in the poisoned water: a black
// body about 50 cm long (6 art px), short forelegs, two long oar legs and two long trailing hind legs, each standing in a dimple of the scum.
// It rests, then rows: the oar legs sweep back, it shoots off and glides to a stop, a small ring spreading from each oar. It keeps off the shore
// and the trunks, and when you wade close it darts away from you. Harmless; it lives on the water's skin (gard.striders, set by gardenProps).
// Drawn into the pond's own canvas (gDrawPools) at 16 art px a tile, so it lies flat on the water under you and the trees.
// Bug rules (design bible, Look & sound): solid black body, bright green eye pixels, a little torch rim on the edge facing the flame.
piece('water_strider',{kind:'bug',bug:'strider',label:'Water strider',studio:['strider'],drawnBy:'striders (src/creatures/bugs/water_strider.js), from gDrawPools'});
function striders(Pl,g){const G=gard,S0=Pl.W0,F=Pl.F,ok=(x,y)=>{const px=Math.round((x-Pl.x0)*16),py=Math.round((y-Pl.y0)*16);if(px<0||py<0||px>=S0||py>=Pl.H0||F[px+py*S0]<=.66)return false;return!solid[Math.floor(x)+Math.floor(y)*W]};
  if(G.stF!==draw.fn){G.stF=draw.fn;const dt=Math.min(.05,Math.max(0,t-(G.stT??t)));G.stT=t;const wd=state==='play'&&G.wet&&G.wet[Math.floor(P.x)+Math.floor(P.y)*W];
    for(const S of G.striders){const dp=Math.hypot(S.x-P.x,S.y-P.y);S.T-=dt;S.ph+=dt;if(wd&&dp<2.6&&S.T>.12&&S.ph>.35)S.T=0;/* you wade close: it bolts */
      if(S.T<=0){const away=wd&&dp<4.5,want=away?Math.atan2(S.y-P.y,S.x-P.x):S.h,room=h=>{let d=0;while(d<3&&ok(S.x+Math.cos(h)*(d+.25),S.y+Math.sin(h)*(d+.25)))d+=.25;return d};
        /* it looks round for open water: of a ring of headings, the one with room ahead that best keeps it away from you (or roughly on its way); a shore in the way sends it along the bank, not into it (owner, Dec 9) */
        let h=want,bs=-1e9;for(let i=0;i<16;i++){const hh=want+i/16*6.283+(Math.random()-.5)*.3,rm=room(hh),c=Math.cos(hh-want),sc=Math.min(rm,2.5)*1.6+c*(away?1.4:.6)+Math.random()*.5-(rm<.8?6:0);if(sc>bs){bs=sc;h=hh}}const v=away?4+Math.random()*2:2+Math.random()*2.2;
        S.h=h;S.vx=Math.cos(h)*v;S.vy=Math.sin(h)*v;S.T=away?.35+Math.random()*.5:.8+Math.random()*2.4;S.ph=0;S.rg=S.rg||[];for(const sg of[-1,1])S.rg.push({x:S.x+Math.cos(h)*.06-Math.sin(h)*sg*.3,y:S.y+Math.sin(h)*.06+Math.cos(h)*sg*.3,b:t})}
      const nx=S.x+S.vx*dt,ny=S.y+S.vy*dt;if(ok(nx,ny)){S.x=nx;S.y=ny}else{/* the shore or a trunk ahead: it stops and soon looks for another way */S.vx=S.vy=0;S.T=Math.min(S.T,.12+Math.random()*.15)}
      if(Pl.alg&&Math.hypot(S.vx,S.vy)>1.2){/* at rest it sits on the scum (black on green reads); darting, it parts it and drags a short wake (the bits drift back: gDrawPools) */const AB=algB(Pl),AC=Pl.act||(Pl.act=[]);
        const sx=(S.x-Pl.x0)*16,sy=(S.y-Pl.y0)*16,sv=Math.hypot(S.vx,S.vy),R=4;for(let cy=(sy-R)>>3;cy<=(sy+R)>>3;cy++)for(let cx=(sx-R)>>3;cx<=(sx+R)>>3;cx++){const L=AB.get(cx+cy*4096);if(L)for(const a of L){const ex=a.x+a.dx-sx,ey=(a.y+a.dy-sy)*1.25,d=Math.hypot(ex,ey)+.01;if(d>=R)continue;const f=(R-d)/R;a.vx+=ex/d*f*.25+S.vx*16/60*f*.12;a.vy+=ey/d*f*.2+S.vy*16/60*f*.12;a.s=Math.max(a.s,f*(.15+Math.min(.2,sv*.05)));if(!a.on){a.on=1;AC.push(a)}}}}
      const k=Math.exp(-2.6*dt);S.vx*=k;S.vy*=k;if(S.rg)for(let q=S.rg.length-1;q>=0;q--)if(t-S.rg[q].b>1)S.rg.splice(q,1)}}
  const px=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=S0||y>=Pl.H0)return;g.fillStyle=c;g.fillRect(x,y,1,1)},
    line=(x0,y0,x1,y1,c)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)px(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c)};
  for(const S of G.striders){const cx=(S.x-Pl.x0)*16,cy=(S.y-Pl.y0)*16;if(cx<-8||cy<-8||cx>S0+8||cy>Pl.H0+8)continue;
    // its rings: small, flat, fading as they spread from where the oars bit
    for(const R of S.rg||[]){const e=t-R.b,r=1+e*5,fd=1-e,x=(R.x-Pl.x0)*16,y=(R.y-Pl.y0)*16;for(let a=0;a<6.283;a+=.9/r)px(x+Math.cos(a)*r,y+Math.sin(a)*r*.45,fd>.55?'#424c98':'#2c3678')}
    const ch=Math.cos(S.h),sh=Math.sin(S.h),Z=1.6,L=(u,v)=>[cx+(ch*u-sh*v)*Z,cy+(sh*u+ch*v)*.8*Z]/* body space to the water: forward u, sideways v (the water plane a touch foreshortened) */;
    const e=S.ph,sw=e<.16?1.6-e/.16*3.8:Math.min(1.6,-2.2+(e-.16)/.35*3.8)/* the oars: swept back as it rows, then reaching forward again */,K='#000000';
    for(const sg of[-1,1]){const[ax,ay]=L(.8,sg*.6),[bx,by]=L(2.6,sg*1.6);line(ax,ay,bx,by,K);/* forelegs */
      const[mx,my]=L(.2,sg*.8),[mk,mky]=L(.6+sw*.3,sg*3),[mt,mty]=L(sw,sg*5.4);line(mx,my,mk,mky,K);line(mk,mky,mt,mty,K);/* the long oar legs, kneed */
      const[hx,hy]=L(-.6,sg*.7),[hk,hky]=L(-2.4,sg*2.6),[ht,hty]=L(-5.2,sg*3.6);line(hx,hy,hk,hky,K);line(hk,hky,ht,hty,K);/* hind legs, trailing */
      for(const[tx,ty]of[[mt,mty],[ht,hty]]){px(tx-1,ty,'#2c3678');px(tx+1,ty,'#2c3678')}/* each foot in its dimple */}
    for(let u=-2.2;u<=1.5;u+=.25){const hw=u>-1.3&&u<.7?.65:u>-1.9?.35:0;for(let v=-hw;v<=hw+.01;v+=.3){const[x,y]=L(u,v);px(x,y,K)}}/* the body: a black spindle, thick through the middle */
    for(const u of[1.7,2.1]){const[hx,hy]=L(u,0);px(hx,hy,K)}for(const sg of[-1,1]){const[x,y]=L(1.9,sg*.75);px(x,y,'#40ff50')}/* the head, its two eyes bulging either side */
    // a little torch rim on the side facing your flame, close in
    if(LX>-100){const d=Math.hypot(LX-S.x,LY-S.y);if(d<5.5&&lightLv(S.x,S.y)>.05){const a=Math.atan2(LY-S.y,LX-S.x)-S.h,v=Math.sin(a)>0?1:-1,c=d<3?'#f0a050':'#d06a30';for(const u of[-1.6,-.8,0]){const[x,y]=L(u,v*(u>-1.2?.7:.3));px(x,y,c)}/* on the body's own edge pixels */}}}}
