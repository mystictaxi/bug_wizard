let nestFR=0;/* counts the frames nests are drawn in */
// the nest: a heaped mound of chewed paper, wax and chitin about three tiles wide and taller than you, with spires, dark mouths with eyes in them and silk
// draped down its flanks. Drawn through supDrawPiece (wall light, cold cast, rim light) at its own row; flame chars it as its life goes, and it collapses to a husk.
const NEST_P={tx:0,ty:0,noSh:1,coldK:.3,bx:[-72,-76,72,8],d:null,skip:()=>NEST_P.n?[NEST_P.n.fx,NEST_P.n.fy]:null,form:(g,ax,ay,u,ox,oy)=>nestForm(g,ax,ay,u,ox,oy),hot:()=>{const n=NEST_P.n;if(!n||n.state==='dead')return 0;const k=1-(t-(n.searT??-9))/SEAR_HOT;return k>0?k*(.45+.15*Math.sin(t*37)):0},hotAt:()=>{const n=NEST_P.n;return[n.sx??n.fx,n.sy??n.fy]}},NEST_F={tx:0,ty:0,noSh:1,noRim:1,coldK:.3,bx:[-70,-46,70,16],d:null};
// lumpy sacs heaped on one another (x, ground depth: minus is back, half-width, half-depth, height), drawn back to front
const NEST_LOBES=[[-2,-21,11,7,22],[-15,-17,13,9,27],[11,-18,15,10,35],[-25,-9,11,8,17],[24,-10,11,8,21],[1,-11,16,11,31],[-11,-3,10,6,14],[13,-3,9,6,12],
  /* half-built lumps round the foot, the heap still spreading */[-34,-18,5,3,7],[28,-19,4,3,6],[-37,-5,6,4,7],[35,-3,5,3,6],[-29,3,3,2,4],[-3,5,4,2,4],[22,4,3,2,3],[41,-11,3,2,3]];
// guy lines of silk from its flanks down to the floor (start lobe, angle round the base, reach)
const NEST_GUYS=[[1,3.4,1],[2,2.4,1.1],[3,3.9,.9],[4,5.6,1],[5,.3,1.05],[2,1.4,.85],[1,4.7,.95],[4,6.1,.8],[0,2.9,1.1],[6,0,1],[7,5.2,.9]];
function nestArt(R,n,EY){const dead=n.state==='dead',f=dead?0:n.hp/n.max,act=n.state==='active',ch=dead?1:Math.round((1-f)*20)/20*.85,hk=dead?.32:1;
  const hsh=(x,y)=>((x*73856093^y*19349663^n.tx*83492791)>>>0)%1000/1000,silk=a=>`rgba(196,188,170,${a})`;
  const L=NEST_LOBES.map(([cx,cz,rx,rz,h],i)=>({cx,cz,rx,rz,h:h*hk,i})),top=(o,x)=>{const d=(x-o.cx)/o.rx;if(Math.abs(d)>=1)return null;const u=Math.sqrt(1-d*d);return Math.round(o.cz-o.rz*u-o.h*Math.pow(u,.5)-o.h*.05*Math.max(0,1-Math.abs(d)/.25)+(hsh(x,o.i)-.5)*1.6)},bot=(o,x)=>Math.round(o.cz+o.rz*Math.sqrt(Math.max(0,1-((x-o.cx)/o.rx)**2)));
  const anch=g=>{const o=L[g[0]],ax=Math.round(Math.cos(g[1])*58*g[2]),az=Math.round(-11+Math.sin(g[1])*30*g[2]),sx=o.cx+Math.round(Math.cos(g[1])*o.rx*.55),st=top(o,sx);return{ax,az,sx,sy:st==null?o.cz:Math.round(st+(o.cz-st)*.35)}};
  const line=(x0,y0,x1,y1,c,sag)=>{const m=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let k=0;k<=m;k++){const q=k/m;R(Math.round(x0+(x1-x0)*q),Math.round(y0+(y1-y0)*q+sag*4*q*(1-q)),1,1,c)}};
  // the lines behind it go first, so the sacs cover them
  if(!dead&&!act)for(const g of NEST_GUYS){const A=anch(g);if(A.az<-14)line(A.sx,A.sy,A.ax,A.az,silk(.32),3)}
  /* its flanks flare out into the floor: a skirt of muck and silk under the sacs, its slope curving down to nothing (behind the sacs, so only its spread shows) */
  {const UT=[],UB=[];for(let x=-48;x<=48;x++){let a=null,b=null;for(const o of L){if(o.h<12)continue;const y0=top(o,x);if(y0==null)continue;const y1=bot(o,x);if(a==null||y0<a)a=y0;if(b==null||y1>b)b=y1}UT[x+48]=a;UB[x+48]=b}
    for(let x=-70;x<=70;x++){const gb=Math.round(-11+14*Math.sqrt(Math.max(0,1-(x/70)**2)));let H=0;for(let x2=-48;x2<=48;x2++){const a=UT[x2+48];if(a==null)continue;const d=Math.abs(x-x2),hh=(UB[x2+48]-a)*Math.exp(-d/9)*(1-Math.min(1,d/34));if(hh>H)H=hh}
      const y0=Math.round(gb-H+(hsh(x,51)-.5)*2);if(gb-y0<1)continue;for(let y=y0;y<gb;y++){const h=hsh(x+3,y+77),up=gb-y,dn=y-y0;R(x,y,1,1,dn<1?'#3e3128':h<.12?'#0d090a':h>.94?'#5a4f44':h>.88?'#6e6656':up<2?'#120d0d':up<5?'#1c1514':'#262019')}}}
  /* the right flank ends in a steep sac: a short slope of muck curves down from it so that side, like the left, meets the floor in a curve */
  {let xr=-99;for(let x=-48;x<=48;x++)for(const o of L)if(o.h>=12&&top(o,x)!=null)xr=Math.max(xr,x);let Ht=0,ye=0;for(let k=0;k<6;k++){const x=xr-k;for(const o of L){if(o.h<12)continue;const a=top(o,x);if(a==null)continue;const hh=bot(o,x)-a;if(hh>Ht){Ht=hh;ye=bot(o,x)}}}Ht=Math.round(Ht*.8);const L0=Math.round(Ht*.7+4);
    for(let k=-4;k<=L0;k++){const x=xr+k,s0=Math.max(0,k)/L0,gb=ye+Math.round(s0*3),H=Math.round(Ht*Math.pow(1-s0,2.2)+(hsh(x,51)-.5)*2);if(H<1)continue;
      for(let y=gb-H;y<gb;y++){const h=hsh(x+3,y+77),up=gb-y,dn=y-(gb-H),fib=((x*2+y)%7+7)%7;R(x,y,1,1,dn<1?'#4a3e35':h<.08?'#0d090a':h>.95?'#6e6656':fib===0?'#41372f':up<2?'#120d0d':up<4?'#1c1514':'#2a221e')}}}
  for(const o of L.slice().sort((a,b)=>a.cz-b.cz)){/* a dark seam round each sac where it bulges over the one behind */for(let x=o.cx-o.rx;x<=o.cx+o.rx;x++){const y0=top(o,Math.max(o.cx-o.rx+1,Math.min(o.cx+o.rx-1,x)));if(y0!=null)R(x,y0-1,1,bot(o,x)-y0+1,'#0a0708')}
    for(let x=o.cx-o.rx+1;x<o.cx+o.rx;x++){const y0=top(o,x),y1=bot(o,x);if(y0==null)continue;const ex=Math.abs(x-o.cx)/o.rx;
      for(let y=y0;y<y1;y++){const dn=y-y0,up=y1-y,h=hsh(x+40,y+60),fib=((x*2+y+Math.round(3*Math.sin(y*.31+o.i*1.7)))%7+7)%7,fib2=((x-y*2+o.i*5)%11+11)%11;
        // dirty silk wound round chewed muck: pale fibres over a dull brown, grime gathering low
        let c=fib===0?'#4c4239':fib2===0?'#41372f':(y-o.cz)>-o.h*.25?'#211a19':'#2c2420';if(h>.93)c='#16100f';else if(h<.025)c='#5a4f44';
        if(dn<1)c='#5b4f45';else if(dn<2&&ex<.7)c='#463b33';if(up<3)c=up<2?'#0d090a':'#171112';if(ex>.88)c='#130e0e';
        if(h<ch)c=h<ch*.5?'#0b0708':'#17100f';R(x,y,1,1,c)}}
    // a burrow mouth in the bigger sacs, eyes in it
    if(!dead&&o.h>20){const hx=o.cx+Math.round((hsh(o.i,7)-.5)*o.rx*.6),hy=Math.round(o.cz-o.h*.45),tt=top(o,hx);if(tt!=null&&hy>tt+3){for(let b=-1;b<=1;b++)for(let a=-2;a<=2;a++)if(Math.abs(a)+Math.abs(b)*1.5<3)R(hx+a,hy+b,1,1,'#040205');R(hx-2,hy-2,5,1,'#5b4f45');EY.push([hx-1,hy,o.i],[hx+1,hy,o.i])}}}
  // where they come out: a ragged tunnel low at the front, between the two front sacs, red eyes deep in it
  if(!dead){const mx=1,my=-2,TH=12,TW=8;for(let b=0;b<=TH;b++){const w=Math.round(TW*Math.sqrt(1-(b/(TH+1))**2)+(hsh(b,5)-.5)*1.4);R(mx-w-1,my-b,1,1,'#130e0e');R(mx+w+1,my-b,1,1,'#130e0e');R(mx-w,my-b,w*2+1,1,b<3?'#080506':'#030204')}R(mx-TW+1,my-TH-1,TW*2-1,1,'#463b33');R(mx-TW+3,my-TH-2,TW*2-5,1,'#3e3128');R(mx-TW-2,my+1,TW*2+5,1,'#0d090a');
    const E=(x,y,ph)=>EY.push([x,y,ph]);E(mx-2,my-5,0);E(mx,my-5,0);E(mx+3,my-8,1.7);E(mx+4,my-8,1.7);E(mx-5,my-2,3.1);E(mx-4,my-2,3.1);E(mx+4,my-3,4.4);E(mx+5,my-3,4.4)}
  // muck heaped round its foot so it grows out of the floor, not sits on it: clods, chewed wood, bone, husks
  for(let x=-46;x<=46;x++){let yb=null;for(const o of L){const y1=bot(o,x);if(Math.abs(x-o.cx)<o.rx&&(yb==null||y1>yb))yb=y1}if(yb==null)continue;const k=Math.floor(hsh(x,11)*5+hsh(Math.floor(x/5),13)*4);
    for(let y=yb-1-k;y<yb+2+Math.floor(hsh(x,12)*3);y++){const h=hsh(x+7,y+3);R(x,y,1,1,h<.18?'#0d090a':h<.5?'#1c1514':h<.8?'#2a211d':h<.93?'#3e3128':'#6e6656')}}
  for(let q=0;q<26;q++){const x=Math.round((hsh(q,21)-.5)*70),o=L.find(o=>Math.abs(x-o.cx)<o.rx*.8);if(!o)continue;const y=bot(o,x)-1-Math.floor(hsh(q,22)*5),it=q%4;
    if(it===0){R(x,y,3,1,'#7a7262');R(x,y+1,1,1,'#4a443a')}else if(it===1){R(x,y,2,2,'#3a2a1e');R(x,y,1,1,'#5a4232')}else if(it===2){R(x,y,2,1,'#4a3a2a')}else R(x,y,1,1,'#6e6656')}
  // grubs' eggs stuck in the silk: pale beads in clutches on the sacs (they are what it guards)
  if(!dead)for(let q=0;q<7;q++){const o=L[(q*3)%L.length];if(o.h<16)continue;const ex=o.cx+Math.round((hsh(q,31)-.5)*o.rx*1.1),tt=top(o,ex);if(tt==null)continue;const ey=Math.round(tt+(bot(o,ex)-tt)*(.35+hsh(q,32)*.3));for(let e=0;e<3;e++){const x=ex+(e%2)*2-1,y=ey+Math.floor(e/2)*2;R(x,y,2,1,'#8a8270');R(x,y+1,2,1,'#5a5246')}}
  // silk wound over it and lines down to the floor in front, while it sleeps; once it wakes they are char
  if(!dead&&!act){for(const g of NEST_GUYS){const A=anch(g);if(A.az>=-14)line(A.sx,A.sy,A.ax,A.az,silk(.38),2.5)}
    for(let w=0;w<9;w++){const o=L[w%L.length],o2=L[(w*5+3)%L.length],x0=o.cx+Math.round((hsh(w,41)-.5)*o.rx),x1=o2.cx+Math.round((hsh(w,42)-.5)*o2.rx),y0=top(o,x0),y1=top(o2,x1);if(y0==null||y1==null)continue;line(x0,y0+2,x1,y1+2,silk(.22),3+hsh(w,43)*4)}}
  // embers in the cracks while flame is on it; a dead husk smoulders a while
  EY.L=L;EY.top=top;EY.bot=bot}
// the moving bits over the cached nest: eyes blinking in its mouths, embers while flame is on it
function nestLive(R,n,EY){const dead=n.state==='dead',act=n.state==='active',burn=!dead&&t-(n.hitT||-9)<.8;if(!dead){const ec=act?'#39ff14':'#2f8a2a';/* green, like the bugs' */for(const[x,y,ph]of EY)if(Math.sin(t*(act?3:1.2)+ph)<.93)R(x,y,1,1,ec)}
  const L=EY.L,top=EY.top,bot=EY.bot;if(burn||(dead&&t-(n.clearT||0)<6))for(let q=0;q<14;q++){const o=L[Math.floor(Math.random()*L.length)],x=Math.floor(o.cx+rnd(-o.rx*.7,o.rx*.7)),tt=top(o,x);if(tt==null)continue;R(x,Math.floor(rnd(tt+2,bot(o,x)-1)),1,1,Math.random()<.5?'#ff8a2a':'#ffc050')}}
// the nest and its floor are drawn once into small images (redrawn only when it changes state or its char moves on a step), then lit each frame
/* the nest takes light sac by sac, so it reads as a heap of round sacs, not a flat cut-out: each sac turns its lit side to the light that reaches it (lightVec at the sac, the nest's own glow left out), warm on that side and falling to shadow on the far one. Same lights as everything else; it only adds the turn of the form */
function nestForm(g,ax,ay,u,ox,oy){const n=NEST_P.n;if(!n)return;const hk=n.state==='dead'?.32:1,sk=[n.fx,n.fy];
  for(const[cx,cz,rx,rz,h0]of NEST_LOBES.slice().sort((a,b)=>a[1]-b[1])){const h=h0*hk;if(h<6)continue;const wx=ox+cx/16,wy=oy+cz/16,[lx,ly,I,col,coh]=lightVec(wx,wy,sk);if(I<.05)continue;
    const sx=ax+cx*u,sy=ay+(cz-h*.5)*u,RX=rx*u,RY=(rz+h*.5)*u,R0=Math.max(RX,RY),k=Math.min(1,I*1.1)*(.5+.5*coh),hx=sx+lx*RX*.55,hy=sy+(ly*.6-.25)*RY*.6;
    g.save();g.beginPath();g.ellipse(sx,sy,RX,RY,0,0,6.283);g.clip();
    g.globalCompositeOperation='source-atop';let gr=g.createRadialGradient(sx-lx*RX*.6,sy-(ly*.6-.25)*RY*.6,0,sx-lx*RX*.6,sy-(ly*.6-.25)*RY*.6,R0*1.3);gr.addColorStop(0,`rgba(0,1,6,${(.5*k).toFixed(3)})`);gr.addColorStop(1,'rgba(0,1,6,0)');g.fillStyle=gr;g.fillRect(sx-R0*2,sy-R0*2,R0*4,R0*4);
    g.globalCompositeOperation='lighter';gr=g.createRadialGradient(hx,hy,0,hx,hy,R0*1.05);gr.addColorStop(0,`rgba(${col},${(.28*k).toFixed(3)})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(sx-R0*2,sy-R0*2,R0*4,R0*4);g.restore()}
  g.globalCompositeOperation='source-atop'}
function nestCache(n,P0,F){const key=n.state+'|'+(n.state==='dead'?0:Math.round((1-n.hp/n.max)*20))+(F?'f':'');const C=F?(n._fl=n._fl||{}):(n._ar=n._ar||{});
  if(C.key!==key){C.key=key;const bx=P0.bx,w=bx[2]-bx[0]+3,h=bx[3]-bx[1]+3;if(!C.cv){C.cv=document.createElement('canvas');C.cv.width=w;C.cv.height=h;C.g=C.cv.getContext('2d')}const g=C.g;g.clearRect(0,0,w,h);
    const R=(a,b,ww,hh,c)=>{g.fillStyle=c;g.fillRect(a-bx[0]+1,b-bx[1]+1,ww,hh)};C.ey=[];if(F)nestFloor(R,n);else nestArt(R,n,C.ey)}
  P0.img=C.cv;P0.imgO=[P0.bx[0]-1,P0.bx[1]-1];P0.live=F?null:(R=>nestLive(R,n,C.ey))}
// the floor round a nest: matted silk and dirt in a ragged patch, the litter they dragged in, threads running out over the boards. Flat, so drawn early (row ty-3)
function nestFloor(R,n){const dead=n.state==='dead',hsh=(x,y)=>((x*73856093^y*19349663^n.tx*83492791)>>>0)%1000/1000;
  const rad=a=>1+.22*Math.sin(a*3+n.tx)+.13*Math.sin(a*7+n.ty*.7)+.08*Math.sin(a*13);
  for(let y=-44;y<=14;y++)for(let x=-68;x<=68;x++){const dx=x/56,dz=(y+12)/24,r=Math.hypot(dx,dz),a=Math.atan2(dz,dx),e=rad(a);if(r>e)continue;const h=hsh(x+90,y+50),edge=r>e-.12;
    if(edge&&h<.45)continue;const g=1-r/e;R(x,y,1,1,h<.07?'rgba(170,160,140,.45)':h<.12?'rgba(8,5,6,.55)':`rgba(14,9,9,${(.35+g*.45)*(dead?.7:1)})`)}
  // threads out over the floor, thinning to nothing
  if(!dead)for(let q=0;q<14;q++){const a=q*.449+hsh(q,1)*.3,L0=.55+hsh(q,2)*.3,L1=1.05+hsh(q,3)*.35;for(let k=0;k<40;k++){const u=L0+(L1-L0)*k/40;if(hsh(q*40+k,4)<.25)continue;R(Math.round(Math.cos(a)*56*u),Math.round(-12+Math.sin(a)*24*u),1,1,`rgba(196,188,170,${.3*(1-k/40)})`)}}
  // litter: bone, husks, chewed wood, clods, more of it near the heap
  for(let q=0;q<80;q++){const a=hsh(q,5)*6.283,u=.4+Math.pow(hsh(q,6),.8)*.75,x=Math.round(Math.cos(a)*56*u),y=Math.round(-12+Math.sin(a)*24*u),it=q%6;
    if(it===0){R(x,y,5,1,'#8e8674');R(x-1,y-1,2,1,'#8e8674');R(x+5,y+1,1,1,'#8e8674');R(x,y+1,5,1,'rgba(0,0,0,.4)')}
    else if(it===1){R(x,y,4,3,'#33251b');R(x,y,3,1,'#5e4634');R(x+1,y+3,4,1,'rgba(0,0,0,.4)')}
    else if(it===2){R(x,y,2,1,'#4a3a2a');R(x+2,y+1,2,1,'#3a2c20')}
    else if(it===3){R(x,y,3,2,'#2e241f');R(x,y,2,1,'#463a30');R(x,y+2,3,1,'rgba(0,0,0,.4)')}
    else if(it===4){R(x,y,1,1,'#6e6656')}
    else{R(x,y,3,1,'#3e3128');R(x+1,y-1,1,1,'#3e3128')}}}
// you behind a nest: it is drawn again over you, a little see-through so you can still find yourself
let nestOverP=0;const nestMk={c:null};/* NES: a nest is drawn see-through over the player this frame (his pixels skip the nest's brown) */function drawNestFront(){nestFR++;nestOverP=0;if(P.grabbed||P.fly)return;for(const n of nests){if(!NESTB(n))continue;const fy=n.ty+1;if(!(fy>P.y&&fy-P.y<4.6&&Math.abs(n.fx-P.x)<3.2))continue;nestOverP=1;ctx.save();ctx.globalAlpha=.5;nestCache(n,NEST_P);NEST_P.n=n;supDrawPiece(NEST_P,n.fx,fy);ctx.restore()}}
