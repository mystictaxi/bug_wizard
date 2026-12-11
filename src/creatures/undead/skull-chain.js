// ---------- Skull chain (the flooded crypt's boss; owner's design, Dec 11) ----------
// A line of huge ghoul skulls with long scraggly black hair, each following the one ahead like a centipede. Every head turns round and round,
// snapping its jaw. Kill the lead head and the chain dies; kill a link behind it and the rest break loose, gliding over the floor at you.
// Mock-up stage: one head, in the studio only. Each skull is about 5 tiles across with its hair, big enough to swallow the player whole, and sits on the floor
// (its jaw on the ground; the cranium lifts off it to bite and slams down), dragging thin scraggly hair out behind it (owner, Dec 11).
// A flat 2D sprite in 8 facings (owner: "an animated 2d sprite with 8 rotational sprites"): five drawn views, S, SE, E, NE and N, the other three
// mirrored. Each view is laid out by hand in flat shapes (the cranium, its sockets, nose and teeth, the jaw, the scalp and the strands), in two
// tones a material as the ghoul is, and lit by the ghoul's rule (a step down on the side away from the light, a rim on the outline toward it),
// in the ghoul's bone and hair colours, kept by the palette pass (nesKeep). Animated: the bite (the cranium lifted 0, 5 or 14 px) and the hair's sway (2 frames).
piece('skull_chain',{kind:'creature',bug:'skull_chain',label:'Skull chain (crypt boss), one head',studio:['skull_chain'],drawnBy:'drawSkullHead via skullQueue (creatures/undead/skull-chain.js)'});
let skulls=[];/* {x,y,yaw,dir,lift,studio} */
/* the head as pixelled from the owner's reference (Dec 11: built from shapes it kept drifting from it), squared up to face front (the reference is turned), in a few tones a material as the rest of the
   game: flesh p f F, the dark of its holes K, teeth t T, a milky glint M, hair h H. Big milky eyes fill the sockets: clouded pupils, a dull glint, a heavy lid. */
const SKEYE=[23,55];SKEYE.y=38;
const SKREF=["...............................ppppppppppppppppp...............................", "...........................fffffffpppppppppppfffffff...........................", "........................FFFFFFFFFFpppppppppppFFFFFFFFFF........................", ".....................FFFFFFFFFFFFFFFfffpfffFFFFFFFFFFFFFFF.....................", "...................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...................", ".................FFFFFFFFFFFFFFFFfffFFFpFFFfffFFFFFFFFFFFFFFFF.................", "................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF................", "..............ffffffFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFffffff..............", ".............FFFFFFFFFFfppfFFFFFFFFFFFFFFFFFFFFFFFFFfppfFFFFFFFFFF.............", "............pppFFFFFFFFfffffFFFFFffFFFFFFFFFffFFFFFfffffFFFFFFFFppp............", "...........FFFFFFFFFffFFFFFFFFFFFfffffpppfffffFFFFFFFFFFFffFFFFFFFFF...........", "..........FFffFFFFFFffFFFffFFFFFffFffFfffFffFffFFFFFffFFFffFFFFFFffFF..........", ".........FFFfFFFfFFFfFFFFffFFFFFFFFffFFFFFffFFFFFFFFffFFFFfFFFfFFFfFFF.........", "........FFFFFFFFfFFppfFFFFFFFFFFFFFfFFFFFFFfFFFFFFFFFFFFFfppFFfFFFFFFFF........", ".......FFppFFFFFfppfFffffffFFFFfFFFffppfppffFFFfFFFFffffffFfppfFFFFFppFF.......", "......FFppFFFFFffffpppffFFFfFFFfFffffppfppffffFfFFFfFFFffpppffffFFFFFppFF......", "......fffppFFFppffFfFFffffFffFFFFFffFFFFFFFffFFFFFffFffffFFfFffppFFFppfff......", ".....ffffpfffpppffFFfFFfKKpfffFFFFfffFFFFFfffFFFFfffpKKfFFfFFffpppfffpffff.....", ".....fKKKpfffpppppFFfFFfpppffFFFFFFFFfffffFFFFFFFFffpppfFFfFFpppppfffpKKKf.....", "....fKKKKpfffFFFFFFFFFFFFFFFFFFppFFFFFFFFFFFFFppFFFFFFFFFFFFFFFFFFfffpKKKKf....", "....fKpKKpffppfFFpppFFFffFFFFFFFFFFFFFFFFFFFFFFFFFFFFFffFFFpppFFfppffpKKpKf....", "...fKKpKKpFFppfFpKKpFFffKpFFFFFFFFFFFFFFFFFFFFFFFFFFFpKffFFpKKpFfppFFpKKpKKf...", "...fKpKKKpffppffppKpFFfKKpffffffpFFFFFFFFFFFFFpffffffpKKfFFpKppffppffpKKKpKf...", "...pKppKKKppFFFFFFFFfffppppppffpppppfFfffFfpppppffppppppfffFFFFFFFFppKKKppKp...", "..pppKpppFFFFFFFFFFFFFFFFFFFFFFFFffffFFFFFffffFFFFFFFFFFFFFFFFFFFFFFFFpppKppp..", "..ppKKppFFFffffFFFFFFFFFFFFFFFFFFFFFppfFfppFFFFFFFFFFFFFFFFFFFFFffffFFFppKKpp..", "..ppKKKfFFFffppFFFFFFfffFFFFFFFfffFFFpfFfpFFFfffFFFFFFFfffFFFFFFppffFFFfKKKpp..", "..fpKKKfFFFFFFFFFFFFFFffFFFFFFffffFFFfpfpfFFFffffFFFFFFffFFFFFFFFFFFFFFfKKKpf..", "..pfpKKKFFFFFFFFFFFFfffFffffFFFFFFFfffpppfffFFFFFFFffffFfffFFFFFFFFFFFFKKKpfp..", "..ppKpfFFFFFFFFFFFffffffffffffffffffffpKpffffffffffffffffffffFFFFFFFFFFFfpKpp..", "..ppKpffFFFFffffffffffffpfffpppppfffFFpFpFFfffpppppfffpffffffffffffFFFFffpKpp..", ".pppKKpfffFffppffpfffffpppppppppppfFFFpFpFFFfpppppppppppfffffpffppffFfffpKKppp.", ".KpKKpfffffpppKKKKKKKKKKKKKKKKKKKKKKKppFppKKKKKKKKKKKKKKKKKKKKKKKpppfffffpKKpK.", ".pppppFFFpKKKKKKKKKKKKKKKKKKKKKKKKKKKppFppKKKKKKKKKKKKKKKKKKKKKKKKKKKpFFFppppp.", "KKppFFFFpKKKKKKKKKKKKKKKKKKKKKKKKKKKpppFpppKKKKKKKKKKKKKKKKKKKKKKKKKKKpFFFFppKK", "KKpFFFFFpKKKKKKKKKKKKKKKKKKKKKKKKKKKKffFffKKKKKKKKKKKKKKKKKKKKKKKKKKKKpFFFFFpKK", "KffFFFfpppKKKKKKKKKKKKKfMMfKKKKKKKKKKffFffKKKKKKKKKKfMMfKKKKKKKKKKKKKpppfFFFffK", "KffFffpffpKKKKKKKKKKKKKKKKKKKKKKKKKKKffFffKKKKKKKKKKKKKKKKKKKKKKKKKKKpffpffFffK", "KppfpppffpKKKKKKKKKKKKKKKKKKKKKKKKKKKfpppfKKKKKKKKKKKKKKKKKKKKKKKKKKKpffpppfppK", "KKppKpfppffpKKKKKKKKKKKKKKKKKKKKKKKKKfpFpfKKKKKKKKKKKKKKKKKKKKKKKKKpffppfpKppKK", "KKppKpfffffKKKKKKKKKKKKKKKKKKKKKKKKKKffFffKKKKKKKKKKKKKKKKKKKKKKKKKKfffffpKppKK", "KKppKffffFpKKKKKKKKKKKKKKKKKKKKppppKKpfffpKKppppKKKKKKKKKKKKKKKKKKKKpFffffKppKK", "KKpppfffFFpKKKKKKKKKKKKKKKKKpfffffpKKfffffKKpfffffpKKKKKKKKKKKKKKKKKpFFfffpppKK", "KKppfFFfpKKKKKKKKKKKKKKKKKppppffKKKKKfKKKfKKKKKffppppKKKKKKKKKKKKKKKKKpfFFfppKK", ".ppppffffpKKKKKKKKKKKKKKKKpfffffKKKKFfKKKfFKKKKfffffpKKKKKKKKKKKKKKKKpffffpppp.", ".pppffffFFFppppKKKKKKKKKKppfffffKKKFFKKKKKFFKKKfffffppKKKKKKKKKKppppFFFffffppp.", ".pppfpKfFFFFFFFFpppfffffffffpKKKKFFFKKKpKKKFFFKKKKpfffffffffpppFFFFFFFFfKpfppp.", ".ppppffFfttFFFttttffffffffffpKKKFFFKKKpppKKKFFFKKKpffffffffffttttFFFttfFffpppp.", ".pppfffFffFFFFFttttffffffppppKKpFFFKKKpppKKKFFFpKKppppffffffttttFFFFFffFfffppp.", ".KppffffffffFFFttttttfffppppKKKptfKKKKKKKKKKKftpKKKppppfffttttttFFFffffffffppK.", ".KppfppfffffffffFFFttfpffpKKKKpftfKKKKKKKKKKKftfpKKKKpffpfttFFFfffffffffppfppK.", ".KppppppffffpppppppppfppKKKKKKpfFFttfffffffttFFfpKKKKKKppfpppppppppffffppppppK.", "..ppKKKpffffffffffffffpKKppppppffttttttfttttttffppppppKKpffffffffffffffpKKKpp..", "..pKKKKKKKKKKppppppffppppfffpKKpppppppppppppppppKKpfffppppffppppppKKKKKKKKKKp..", "..ppffpppppffffpppKKpppppppKKKKpppppppppppppppppKKKKpppppppKKpppffffpppppffpp..", "..pffpppffpppfffKKpfFFFFffffFFffffffffpfpffffffffFFffffFFFFfpKKfffpppffpppffp..", "..ffpppppfffpfffFFFppFFFfKKKKKfFFfffffffffffffFFfKKKKKfFFFppFFFfffpfffpppppff..", "..ppppKKKKppfpfffffKppFFffKKKKppFFffpffKffpffFFppKKKKffFFppKfffffpfppKKKKpppp..", "..pffffKKKKKpppppfppKKpfffppppppFFFFppKKKppFFFFppppppfffpKKppfpppppKKKKKffffp..", "...pftttftTTTKtTTTKtTTKtttttKtTTTKtTTTTKtttttKtTTTKtTTTTKKKKKtTTTKtTTTftttfp...", "...KKKKKKtTTTKttttKtTTKKKKKKKtTTTKtTTTTKKKKKKKtTTTKtTTTTKKKKKtTTTKtTTTKKKKKK...", "...KKKKKKtTTTKKKKKKtTTKKKKKKKtTTTKtTTTTKKKKKKKtTTTKtTTTTKKKKKtTTTKtTTTKKKKKK...", "...pKKKKKttttKKKKKKtttKKKKKKKttttKtttttKKKKKKKttttKtttttKKKKKttttKttttKKKKKp...", "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...", "...FFpppTKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKTpppFF...", "...fpKKKTTtttttKKKKKKKttttKKKKKKKKKKttttKtttttKtttttKttttKtttKttttKttTTKKKpf...", "....pKKKTttTTTTKKKKKKKtTTTKKKKKKKKKKtTTTKtTTTTKtTTTTKtTTTKtTTKtTTTKtTtTKKKp....", "....pppffftTTTTKtttttKtTTTKKKKKttttKtTTTKtTTTTKtTTTTKtTTTKtTTKtTTTKtTfffppp....", "....ffKppptTTTTKtTTTTKtTTTKKKKKtTTTKtTTTKtTTTTKtTTTTKtTTTKtTTKtTTTKtTpppKff....", "....fffKKKKffppppKKKKKKKKpppppffppKKKKKpKKKKKppffpppppKKKKKKKKppppffKKKKfff....", "....ppffpfFffffKKKKKKKKKKKKKpffffpKKKKfffKKKKpffffpKKKKKKKKKKKKKffffFfpffpp....", "....KKpffppppfFFffKKffffFfKKKFFFfpppppfffpppppfFFFKKKfFffffKKffFFfppppffpKK....", ".....KppfFfpffffffffffffFFKKFFffffppfffffffppffffFFKKFFffffffffffffpfFfppK.....", ".....pppfffffFFfpppfFffffFfFFFFfffFFFFfffFFFFfffFFFFfFffffFfpppfFFfffffppp.....", ".....fffffffFFFffFFFFFfffffffFfpKFFFfffffffFFFKpfFfffffffFFFFFffFFFfffffff.....", ".....fFFFfffffFFfffFFFFfffFFfFfpKfffffffffffffKpfFfFFfffFFFFfffFFfffffFFFf.....", "......FFFffffffffffffFFFFFFFFFFFFfFfffffffffFfFFFFFFFFFFFFffffffffffffFFF......", "......FffffffffffffFFFFFFFFFFFFFFFFfFFFFFFFfFFFFFFFFFFFFFFFFffffffffffffF......", ".......KKKpppfffffffFFFFFFFFFFFFFFFFFFFfFFFFFFFFFFFFFFFFFFFfffffffpppKKK.......", "........ppppppppppppppfffffffFFFFFFfffffffffFFFFFFfffffffpppppppppppppp........", ".........pppppppppppppppppppppffffpppppppppppffffppppppppppppppppppppp........."],SKYM=64;
const SKH={W:200,H:170,cx:100,G:140/* the floor row under the jaw */,c:new Map(),
  ramp:{t:['#2c2a22','#6e6852','#b0a684','#b0a684'],h:GHOUL.ramp.h,f:['#1a0d0a','#3e2119','#6a3c2c','#86523c'],m:['#2e3440','#5a6474','#8a94a6','#a8b2c2'],q:['#262c3a','#4a5466','#6a7488','#6a7488'],r:GHOUL.ramp.r},
  key:{q:['q',1],p:['f',1],f:['f',2],F:['f',3],t:['t',1],T:['t',2],M:['m',2],m:['m',1],g:['m',3],h:['h',1],H:['h',2],r:['r',1],R:['r',2]}};
/* each row of the reference wrapped round an upright cylinder: its own left and right edge, the face at the front */
SKH.lr=SKREF.map(r=>{const a=r.search(/[^.]/);if(a<0)return null;let b=r.length-1;while(r[b]==='.')b--;return[a,b]});
/* the strands that hang off it and drag on the floor: each its own root, length and wave; seeded once */
SKH.str=(()=>{const o=[];let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<70;i++)o.push({a:(R()<.5?-1:1)*(1.55+R()*1.55)/* round the head, from the temples back */,y:.08+R()*.4/* how far down it grows */,ph:R()*6.28,L:8+R()*30,sp:R()-.5,lt:R()<.3,cut:R()<.2});return o})();
const skN=(x,y)=>{const h=(i,j)=>(((i*73856093)^(j*19349663))>>>0)%1000/1000,i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
  return h(i,j)*(1-sx)*(1-sy)+h(i+1,j)*sx*(1-sy)+h(i,j+1)*(1-sx)*sy+h(i+1,j+1)*sx*sy};
const skWrap=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
/* one facing as a grid of materials: v 0..4 (S, SE, E, NE, N: the face turned v*45 degrees to the right), lift (the gape, 0..14), sw (the hair's sway frame).
   The reference is wrapped round a cylinder and turned; what turns away round the back is hair. To gape, everything above the teeth rises (the
   skull tips back off the jaw) and the mouth opens black between them; the jaw stays on the floor. */
function skullGrid(v,lift,sw,gz=[0,0]){const{W:Wd,H:Hd,cx,G}=SKH,R=Math.round,g=Array.from({length:Hd},()=>Array(Wd).fill('.')),FH=SKREF.length,FW=SKREF[0].length,
  th=v*Math.PI/4,ga=Math.min(1,lift/14),oy=G+1-FH,ox=cx-R(FW/2),d=R(lift*.85),set=(x,y,c)=>{x=R(x);y=R(y);if(x>=0&&y>=0&&x<Wd&&y<Hd)g[y][x]=c},
  hair=(x,y)=>((x*7+y*3+((y*13)>>2))%5===0?'H':'h'),pts=[];
  /* the blood it leaves: a pool under the stump and a smear dragged out behind */
  {const bx=-Math.sin(th),by=-Math.cos(th);for(let k=-4;k<=4;k++){let x=cx+k*5*Math.cos(th),y=G-1+k*.6*Math.sin(th);const L=18+((k*37+90)%7)*3;
    for(let i=0;i<L;i++){x+=bx*.9+Math.sin(i*.3+k)*.2;y+=by*.35;set(x,y,i<L*.5||i%3?'r':'R')}}
    for(let y=G-3;y<=G+3;y++)for(let x=cx-36;x<=cx+36;x++)if(((x-cx)/36)**2+((y-G)/3.5)**2<=1)set(x,y,'r')}
  /* the strands: from their roots on the scalp, out and down to the floor, then dragged out behind; those round the back go under the head */
  const strand=(h,back)=>{const ry=R(h.y*FH),lr=SKH.lr[ry];if(!lr)return;const c0=(lr[0]+lr[1])/2,Rr=(lr[1]-lr[0])/2+1,ps=h.a+th,z=Math.cos(ps);
    if((z<-.15)!==back)return;const out=Math.sign(Math.sin(ps))||1;let x=ox+c0+Rr*Math.sin(ps),y=oy+ry-(ry<SKYM?d:0);const ch=h.lt?'H':'h',y0=y;
    for(let i=0;y<G-1;i++){const k=Math.max(0,1-(y-y0)/40);x+=out*(k*.55+.08)+Math.sin(i*.35+h.ph+sw*.8)*.3;y+=1;set(x,y,ch)}
    if(h.cut)return;/* some end short, snapped off */
    const tx=-Math.sin(th),tz=-Math.cos(th)*.45;let fx=x,fy=G-1;for(let i=0;i<h.L;i++){fx+=tx*.6+out*(.5+h.sp*.4)+Math.sin(i*.5+h.ph+sw*.6)*.25;fy+=tz*.6+h.sp*.15;set(fx,fy,(i>h.L*.7&&i%2)?'.':ch)}};
  SKH.str.forEach(h=>strand(h,true));
  /* the head itself: each row of the reference splatted round the head, nearest wins. Seen from above the head is a rounded box (a flat face, flat
     sides), not a ball. The face takes up the front of it, wider at the jaw so the teeth run back along the sides; behind it the same skin runs
     round the cheeks and temples, and only from behind the ears does the thin hair hang over it. The nose and brow jut, the sockets and every hole
     sink in, so side on the nose stands out in front of the eye. Hair strands are stripes fixed to the surface, so they turn with it */
  const head=Array.from({length:Hd},()=>Array(Wd).fill('.')),zb=Array.from({length:Hd},()=>new Float32Array(Wd).fill(-1e9)),hs=i=>((i*2654435761)>>>0)%97/97,
    SE=2.2,sr=f=>1/Math.pow(Math.abs(Math.cos(f))**SE+Math.abs(Math.sin(f))**SE,1/SE),x0=f=>sr(f)*Math.sin(f);
  for(let y=0;y<FH;y++){const lr=SKH.lr[y];if(!lr)continue;const dn=y/FH,c0=(lr[0]+lr[1])/2,Rr=((lr[1]-lr[0])/2+.5)*1.06,up=y<SKYM?SKYM-y:0,Y=up?oy+SKYM-d-R(up*(1-.14*ga)):oy+y/* the skull tips back off the jaw: it rises and foreshortens */,lean=up?-Math.sin(th)*up*ga*.22:0/* side on it swings back on the hinge */,N=R(Rr*10);if(Y<0||Y>=Hd)continue;
    const A=dn<.5?1.3:dn<.62?1.3+(dn-.5)/.12*.45:1.75/* how far round the face reaches: well round the cheekbones up top, back to the hinge at the jaw */;
    for(let i=0;i<N;i++){const ph=-Math.PI+(i+.5)/N*2*Math.PI,ap=Math.abs(ph);let c,bu=0;
      if(ap<=A){const sx=Math.max(lr[0],Math.min(lr[1],Math.floor(c0+(Rr/1.06)*(.55*ph/A+.45*Math.sin(ph/A*1.2)/Math.sin(1.2)))));c=SKREF[y][sx];if(c==='.')c='p';
        bu=c==='K'||c==='M'||c==='m'||c==='g'?-.04/* sunk: sockets, the nose's hole, the gaps in the teeth */:c==='t'||c==='T'?-.02:.02;
        if(dn>.46&&dn<.6&&ap<.3)bu+=.09*(1-ap/.3)*(c==='K'?.6:1)/* the nose juts */;
        if(dn>.3&&dn<.44)bu+=.06*Math.cos(ph)/* the brow */}
      else{/* round the sides and back: the same rotten skin; from behind the ears, wisps of thin black hair hang down over it */
        const ax=ph*Rr,st=Math.floor(ax+Math.sin(y*.13+ph*2)*1.6),hv=hs(st+999),n=skN(ax/4,y/3.5),pit=skN(ax/1.6+50,y/1.6+50),back=(ap-1.6)/.5;
        c=back>0&&hv<.3*Math.min(1,back)+.02&&dn>.04+hs(st+5)*.25?(hv<.05?'H':'h')/* a strand, from its root down */:pit<.16?'K':n<.35?'p':n>.66?'F':'f'}
      const r=Rr*sr(ph)*(1+bu),ps=ph+th,z=r*Math.cos(ps),X=ox+R(c0+r*Math.sin(ps)-.5+lean);
      if((c==='h'||c==='H')&&Math.cos(ps)<.3&&y>FH*.2&&hs(y*31+Math.floor(ph*9))<.5)c='Z'/* ragged where it curves away: see-through, but hides what is behind */;
      if(X>=0&&X<Wd&&z>zb[Y][X]){zb[Y][X]=z;head[Y][X]=c}}}
  /* the eyes: two big milky balls sunk in the sockets, drawn as spheres (lit from above and in front, a dull glint, the underside in shadow); the
     clouded pupil sits on the ball where it looks: the way the head faces, turned toward the player (gz: steps across, and down or up) */
  {const U=u=>{let lo=-3,hi=3;for(let i=0;i<30;i++){const m=(lo+hi)/2,A=1.3,v=.55*m/A+.45*Math.sin(m/A*1.2)/Math.sin(1.2);if(v<u)lo=m;else hi=m}return(lo+hi)/2},
    ER=8.6,gx=th+gz[0]*.3,gy=.22+gz[1]*.25,gl=[Math.sin(gx)*Math.cos(gy),Math.sin(gy),Math.cos(gx)*Math.cos(gy)];
    for(const ex of SKEYE){const y=SKEYE.y,lr=SKH.lr[y],c0=(lr[0]+lr[1])/2,Rh=(lr[1]-lr[0])/2+.5,ph=U((ex-c0)/Rh),Rr=Rh*1.06,rc=Rr*sr(ph)-ER*.6,ps=ph+th,
      up=SKYM-y,cx2=ox+c0+rc*Math.sin(ps)-Math.sin(th)*up*ga*.22,cz=rc*Math.cos(ps),cy2=oy+SKYM-d-up*(1-.14*ga);
      for(let dy=-Math.ceil(ER);dy<=Math.ceil(ER);dy++)for(let dx=-Math.ceil(ER);dx<=Math.ceil(ER);dx++){const q=dx*dx+dy*dy*1.05;if(q>ER*ER)continue;
        const X=R(cx2+dx),Y=R(cy2+dy);if(X<0||Y<0||X>=Wd||Y>=Hd)continue;const dz=Math.sqrt(ER*ER-q),zz=cz+dz;if(zz<=zb[Y][X]-1.5)continue;
        const n=[dx/ER,dy/ER,dz/ER],lt=-.35*n[0]-.55*n[1]+.75*n[2],pv=n[0]*gl[0]+n[1]*gl[1]+n[2]*gl[2];
        let c=lt>.78?'g':lt>.25?'M':'m';if(pv>.9)c='q';else if(pv>.83)c=(X+Y)&1?'q':c==='g'?'M':c/* the pupil's edge, clouded */;
        if(dy<-ER*.55)c='p'/* the lid over its top */;zb[Y][X]=zz;head[Y][X]=c}}}
  for(const rw of head)for(let x=0;x<Wd;x++)if(rw[x]==='Z')rw[x]='.';
  /* the open mouth: black between the risen teeth and the jaw's */
  if(d>0){const jy=oy+SKYM,sk=c=>c!=='.'&&c!=='h'&&c!=='H';for(let x=0;x<Wd;x++){const below=head[jy]&&head[jy][x],abv=head[jy-d-1]&&head[jy-d-1][x];
    for(let Y=jy-d;Y<jy;Y++)head[Y][x]=sk(below)&&sk(abv)&&'KtT'.includes(below)?(Y===jy-1?'r':'K')/* the open mouth, its gums red */:(abv&&abv!=='.'?abv:below||'.')/* the hair and the skin of the cheeks stretch across the gap */}}
  /* a one-pixel black outline round it */
  {const fl=c=>c!=='.'&&c!=='K'&&c!=='h'&&c!=='H';for(let y=1;y<Hd-1;y++)for(let x=1;x<Wd-1;x++)if(head[y][x]==='.'&&(fl(head[y][x+1])||fl(head[y][x-1])||fl(head[y+1][x])||fl(head[y-1][x])))g[y][x]='K'}
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++)if(head[y][x]!=='.')g[y][x]=head[y][x];
  SKH.str.forEach(h=>strand(h,false));
  return g.map(rw=>rw.join(''))}
/* which of the 8 facings: 0 S, 1 SE, 2 E, 3 NE, 4 N, and -1..-3 the mirrored SW, W, NW */
function skullDir(yaw){let k=Math.round(skWrap(yaw)/(Math.PI/4));if(k===-4)k=4;return k}
/* lit by the ghoul's rule: a rim on the outline toward the light; the dark steps the palette down. A mirrored facing is its grid turned round */
function skullArt(k,lift,sw,base,rx,ry,warm,gz=[0,0]){const key=k+'|'+lift+'|'+sw+'|'+base+'|'+rx+'|'+ry+'|'+warm+'|'+gz;let cv=SKH.c.get(key);if(cv)return cv;if(SKH.c.size>600)SKH.c.clear();
  let G=skullGrid(Math.abs(k),lift,sw,k<0?[-gz[0],gz[1]]:gz);if(k<0)G=G.map(r=>[...r].reverse().join(''));const Hd=G.length,Wd=G[0].length,at=(x,y)=>x<0||y<0||x>=Wd||y>=Hd?'.':G[y][x];
  cv=document.createElement('canvas');cv.width=Wd;cv.height=Hd;const g=cv.getContext('2d');
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){const ch=G[y][x];if(ch==='.')continue;let c;
    if(ch==='K'){c='#000000';if(base>-9&&(rx||ry)&&at(x+rx,y+ry)==='.'&&at(x-rx,y-ry)!=='.')c=warm?'#d06a50':'#806bb8'}
    else{const[m,st]=SKH.key[ch];const s=st+base;c=s<0?'#000000':SKH.ramp[m][Math.min(3,s)]}
    g.fillStyle=c;g.fillRect(x,y,1,1)}
  SKH.c.set(key,cv);return cv}
function drawSkullHead(e){if(!fhTint.in&&flameLit(e))return fhTint(e,()=>drawSkullHead(e),TS*1.6,3);if(NESA&&!drawSkullHead.k){drawSkullHead.k=1;try{nesKeep(()=>drawSkullHead(e))}finally{drawSkullHead.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*6-gy0)/u)*u;
  let L=worbLight(e.x,e.y,e);{/* the torch reaches it a good way out, as it does a ghoul */const dT=Math.hypot(LX-e.x,LY-e.y),tc=sightClr(P.x,P.y,e.x,e.y)?Math.max(0,1-dT/9.5)*.5:0,I=Math.max(e.wl?e.wl.I:0,tc),b=I>.22?0:I>.09?-1:I>.025?-2:-9;
    if(b!==L.base){const tw=tc>=(e.wl?e.wl.I:0);L={base:b,rx:b<=-9?0:tw?Math.sign(Math.round(LX-e.x)):L.rx,ry:b<=-9?0:tw?Math.sign(Math.round(LY-e.y)):L.ry,warm:tw?1:L.warm}}}
    /* the pupils follow the player: how far round from where the head faces, in steps, and down when he is close below */
  const da=skWrap(Math.atan2(P.x-e.x,P.y-e.y)-(e.dir|0)*Math.PI/4),gz=[Math.max(-2,Math.min(2,Math.round(da/.3))),P.y-e.y>1.5?1:P.y<e.y-.5?-1:0];
  const cv=skullArt(e.dir|0,e.lift|0,e.sw|0,L.base,L.rx,L.ry,L.warm,gz);
  ctx.save();ctx.imageSmoothingEnabled=false;
  /* its contact shadow, under the jaw */ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(px,fy-u*2,u*40,u*6,0,0,6.283);ctx.fill();
  ctx.drawImage(cv,px-SKH.cx*u,fy-(SKH.G+2)*u,cv.width*u,cv.height*u);ctx.restore()}
/* the player is drawn after the depth pass: a skull standing south of him, close enough to overlap, is drawn again over him (as ghoulFront) */
function skullFront(){if(P.grabbed||P.fly)return;for(const e of skulls)if(e.y>P.y&&e.y-P.y<6&&Math.abs(e.x-P.x)<4.5){ctx.save();ghoulCut(ctx,e);drawSkullHead(e);ctx.restore()}}
function skullQueue(vis){for(const e of skulls)if(vis(e.x,e.y))draw.dq.push([depthRow(e.x,e.y),()=>drawSkullHead(e),e.x,e.y])}
/* the head's own motion: it turns round and round, a facing at a time; the cranium lifts off the jaw and slams down; the hair sways */
function skullUpdate(dt){for(const e of skulls){const T=t+(e.ph??(e.ph=Math.random()*6));
  if(e.studio&&STUDIO&&STUDIO.pause)continue;
  if(!e.face)e.yaw=(e.yaw||0)+dt*2.2;else e.yaw=Math.atan2(P.x-e.x,P.y-e.y);e.dir=skullDir(e.yaw);
  /* the chomp: the skull tips back slowly, holds wide open (wide enough to take the player whole), then slams shut and rests */
  const c=(T*1.1)%1;e.lift=c<.1?3:c<.2?7:c<.3?11:c<.45?14:c<.49?6:0;e.sw=Math.floor(T*2.5)&1}}
