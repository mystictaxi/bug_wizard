// ---------- Skull chain (the flooded crypt's boss; owner's design, Dec 11) ----------
// A line of huge ghoul skulls with long scraggly black hair, each following the one ahead like a centipede. Every head turns round and round,
// snapping its jaw. Kill the lead head and the chain dies; kill a link behind it and the rest break loose, gliding over the floor at you.
// Mock-up stage: one head, in the studio only. Each skull is about 5 tiles across with its hair, big enough to swallow the player whole, and sits on the floor
// (its jaw on the ground; the cranium lifts off it to bite and slams down), dragging thin scraggly hair out behind it (owner, Dec 11).
// A flat 2D sprite in 8 facings (owner: "an animated 2d sprite with 8 rotational sprites"): five drawn views, S, SE, E, NE and N, the other three
// mirrored. Each view is laid out by hand in flat shapes (the cranium, its sockets, nose and teeth, the jaw, the scalp and the strands), in two
// tones a material as the ghoul is, and lit by the ghoul's rule (a step down on the side away from the light, a rim on the outline toward it),
// in the ghoul's bone and hair colours, kept by the palette pass (nesKeep). Animated: the bite (the cranium lifted 0, 5 or 14 px) and the hair's sway (2 frames).
piece('skull_chain',{kind:'creature',bug:'skull_chain',label:'Skull chain (monastery boss), one head',studio:['skull_chain'],drawnBy:'drawSkullHead via skullQueue (creatures/undead/skull-chain.js)'});
let skulls=[];/* {x,y,yaw,dir,lift,studio} */
/* the head as pixelled from the owner's reference (Dec 11: built from shapes it kept drifting from it), squared up to face front (the reference is turned), in a few tones a material as the rest of the
   game: flesh p f F, the dark of its holes K, teeth t T, a milky glint M, hair h H. Big milky eyes fill the sockets: clouded pupils, a dull glint, a heavy lid. */
const SKEYE=[23,55];SKEYE.y=38;
const SKREF=["...............................ppppppppppppppppp...............................", "...........................fffffffpppppppppppfffffff...........................", "........................FFFFFFFFFFpppppppppppFFFFFFFFFF........................", ".....................FFFFFFFFFFFFFFFfffpfffFFFFFFFFFFFFFFF.....................", "...................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...................", ".................FFFFFFFFFFFFFFFFfffFFFpFFFfffFFFFFFFFFFFFFFFF.................", "................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF................", "..............ffffffFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFffffff..............", ".............FFFFFFFFFFfppfFFFFFFFFFFFFFFFFFFFFFFFFFfppfFFFFFFFFFF.............", "............pppFFFFFFFFfffffFFFFFffFFFFFFFFFffFFFFFfffffFFFFFFFFppp............", "...........FFFFFFFFFffFFFFFFFFFFFfffffpppfffffFFFFFFFFFFFffFFFFFFFFF...........", "..........FFffFFFFFFffFFFffFFFFFffFffFfffFffFffFFFFFffFFFffFFFFFFffFF..........", ".........FFFfFFFfFFFfFFFFffFFFFFFFFffFFFFFffFFFFFFFFffFFFFfFFFfFFFfFFF.........", "........FFFFFFFFfFFppfFFFFFFFFFFFFFfFFFFFFFfFFFFFFFFFFFFFfppFFfFFFFFFFF........", ".......FFppFFFFFfppfFffffffFFFFfFFFffppfppffFFFfFFFFffffffFfppfFFFFFppFF.......", "......FFppFFFFFffffpppffFFFfFFFfFffffppfppffffFfFFFfFFFffpppffffFFFFFppFF......", "......fffppFFFppffFfFFffffFffFFFFFffFFFFFFFffFFFFFffFffffFFfFffppFFFppfff......", ".....ffffpfffpppffFFfFFfKKpfffFFFFfffFFFFFfffFFFFfffpKKfFFfFFffpppfffpffff.....", ".....fKKKpfffpppppFFfFFfpppffFFFFFFFFfffffFFFFFFFFffpppfFFfFFpppppfffpKKKf.....", "....fKKKKpfffFFFFFFFFFFFFFFFFFFppFFFFFFFFFFFFFppFFFFFFFFFFFFFFFFFFfffpKKKKf....", "....fKpKKpffppfFFpppFFFffFFFFFFFFFFFFFFFFFFFFFFFFFFFFFffFFFpppFFfppffpKKpKf....", "...fKKpKKpFFppfFpKKpFFffKpFFFFFFFFFFFFFFFFFFFFFFFFFFFpKffFFpKKpFfppFFpKKpKKf...", "...fKpKKKpffppffppKpFFfKKpffffffpFFFFFFFFFFFFFpffffffpKKfFFpKppffppffpKKKpKf...", "...pKppKKKppFFFFFFFFfffppppppffpppppfFfffFfpppppffppppppfffFFFFFFFFppKKKppKp...", "..pppKpppFFFFFFFFFFFFFFFFFFFFFFFFffffFFFFFffffFFFFFFFFFFFFFFFFFFFFFFFFpppKppp..", "..ppKKppFFFffffFFFFFFFFFFFFFFFFFFFFFppfFfppFFFFFFFFFFFFFFFFFFFFFffffFFFppKKpp..", "..ppKKKfFFFffppFFFFFFfffFFFFFFFfffFFFpfFfpFFFfffFFFFFFFfffFFFFFFppffFFFfKKKpp..", "..fpKKKfFFFFFFFFFFFFFFffFFFFFFffffFFFfpfpfFFFffffFFFFFFffFFFFFFFFFFFFFFfKKKpf..", "..pfpKKKFFFFFFFFFFFFfffFffffFFFFFFFfffpppfffFFFFFFFffffFfffFFFFFFFFFFFFKKKpfp..", "..ppKpfFFFFFFFFFFFffffffffffffffffffffpKpffffffffffffffffffffFFFFFFFFFFFfpKpp..", "..ppKpffFFFFffffffffffffpfffpppppfffFFpFpFFfffpppppfffpffffffffffffFFFFffpKpp..", ".pppKKpfffFffppffpfffffpppppppppppfFFFpFpFFFfpppppppppppfffffpffppffFfffpKKppp.", ".KpKKpfffffpppKKKKKKKKKKKKKKKKKKKKKKKppFppKKKKKKKKKKKKKKKKKKKKKKKpppfffffpKKpK.", ".pppppFFFpKKKKKKKKKKKKKKKKKKKKKKKKKKKppFppKKKKKKKKKKKKKKKKKKKKKKKKKKKpFFFppppp.", "KKppFFFFpKKKKKKKKKKKKKKKKKKKKKKKKKKKpppFpppKKKKKKKKKKKKKKKKKKKKKKKKKKKpFFFFppKK", "KKpFFFFFpKKKKKKKKKKKKKKKKKKKKKKKKKKKKffFffKKKKKKKKKKKKKKKKKKKKKKKKKKKKpFFFFFpKK", "KffFFFfpppKKKKKKKKKKKKKfMMfKKKKKKKKKKffFffKKKKKKKKKKfMMfKKKKKKKKKKKKKpppfFFFffK", "KffFffpffpKKKKKKKKKKKKKKKKKKKKKKKKKKKffFffKKKKKKKKKKKKKKKKKKKKKKKKKKKpffpffFffK", "KppfpppffpKKKKKKKKKKKKKKKKKKKKKKKKKKKfpppfKKKKKKKKKKKKKKKKKKKKKKKKKKKpffpppfppK", "KKppKpfppffpKKKKKKKKKKKKKKKKKKKKKKKKKfpFpfKKKKKKKKKKKKKKKKKKKKKKKKKpffppfpKppKK", "KKppKpfffffKKKKKKKKKKKKKKKKKKKKKKKKKKffFffKKKKKKKKKKKKKKKKKKKKKKKKKKfffffpKppKK", "KKppKffffFpKKKKKKKKKKKKKKKKKKKKppppKKpfffpKKppppKKKKKKKKKKKKKKKKKKKKpFffffKppKK", "KKpppfffFFpKKKKKKKKKKKKKKKKKpfffffpKKfffffKKpfffffpKKKKKKKKKKKKKKKKKpFFfffpppKK", "KKppfFFfpKKKKKKKKKKKKKKKKKppppffKKKKKfKKKfKKKKKffppppKKKKKKKKKKKKKKKKKpfFFfppKK", ".ppppffffpKKKKKKKKKKKKKKKKpfffffKKKKFfKKKfFKKKKfffffpKKKKKKKKKKKKKKKKpffffpppp.", ".pppffffFFFppppKKKKKKKKKKppfffffKKKFFKKKKKFFKKKfffffppKKKKKKKKKKppppFFFffffppp.", ".pppfpKfFFFFFFFFpppfffffffffpKKKKFFFKKKpKKKFFFKKKKpfffffffffpppFFFFFFFFfKpfppp.", ".ppppffFfttFFFttttffffffffffpKKKFFFKKKpppKKKFFFKKKpffffffffffttttFFFttfFffpppp.", ".pppfffFffFFFFFttttffffffppppKKpFFFKKKpppKKKFFFpKKppppffffffttttFFFFFffFfffppp.", ".KppffffffffFFFttttttfffppppKKKptfKKKKKKKKKKKftpKKKppppfffttttttFFFffffffffppK.", ".KppfppfffffffffFFFttfpffpKKKKpftfKKKKKKKKKKKftfpKKKKpffpfttFFFfffffffffppfppK.", ".KppppppffffpppppppppfppKKKKKKpfFFttfffffffttFFfpKKKKKKppfpppppppppffffppppppK.", "..ppKKKpffffffffffffffpKKppppppffttttttfttttttffppppppKKpffffffffffffffpKKKpp..", "..pKKKKKKKKKKppppppffppppfffpKKpppppppppppppppppKKpfffppppffppppppKKKKKKKKKKp..", "..ppffpppppffffpppKKpppppppKKKKpppppppppppppppppKKKKpppppppKKpppffffpppppffpp..", "..pffpppffpppfffKKpfFFFFffffFFffffffffpfpffffffffFFffffFFFFfpKKfffpppffpppffp..", "..ffpppppfffpfffFFFppFFFfKKKKKfFFfffffffffffffFFfKKKKKfFFFppFFFfffpfffpppppff..", "..ppppKKKKppfpfffffKppFFffKKKKppFFffpffKffpffFFppKKKKffFFppKfffffpfppKKKKpppp..", "..pffffKKKKKpppppfppKKpfffppppppFFFFppKKKppFFFFppppppfffpKKppfpppppKKKKKffffp..", "...pftttftTTTKtTTTKtTTKtttttKtTTTKtTTTTKtttttKtTTTKtTTTTKKKKKtTTTKtTTTftttfp...", "...KKKKKKtTTTKttttKtTTKKKKKKKtTTTKtTTTTKKKKKKKtTTTKtTTTTKKKKKtTTTKtTTTKKKKKK...", "...KKKKKKtTTTKKKKKKtTTKKKKKKKtTTTKtTTTTKKKKKKKtTTTKtTTTTKKKKKtTTTKtTTTKKKKKK...", "...pKKKKKttttKKKKKKtttKKKKKKKttttKtttttKKKKKKKttttKtttttKKKKKttttKttttKKKKKp...", "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...", "...FFpppTKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKTpppFF...", "...fpKKKTTtttttKKKKKKKttttKKKKKKKKKKttttKtttttKtttttKttttKtttKttttKttTTKKKpf...", "....pKKKTttTTTTKKKKKKKtTTTKKKKKKKKKKtTTTKtTTTTKtTTTTKtTTTKtTTKtTTTKtTtTKKKp....", "....pppffftTTTTKtttttKtTTTKKKKKttttKtTTTKtTTTTKtTTTTKtTTTKtTTKtTTTKtTfffppp....", "....ffKppptTTTTKtTTTTKtTTTKKKKKtTTTKtTTTKtTTTTKtTTTTKtTTTKtTTKtTTTKtTpppKff....", "....fffKKKKffppppKKKKKKKKpppppffppKKKKKpKKKKKppffpppppKKKKKKKKppppffKKKKfff....", "....ppffpfFffffKKKKKKKKKKKKKpffffpKKKKfffKKKKpffffpKKKKKKKKKKKKKffffFfpffpp....", "....KKpffppppfFFffKKffffFfKKKFFFfpppppfffpppppfFFFKKKfFffffKKffFFfppppffpKK....", ".....KppfFfpffffffffffffFFKKFFffffppfffffffppffffFFKKFFffffffffffffpfFfppK.....", ".....pppfffffFFfpppfFffffFfFFFFfffFFFFfffFFFFfffFFFFfFffffFfpppfFFfffffppp.....", ".....fffffffFFFffFFFFFfffffffFfpKFFFfffffffFFFKpfFfffffffFFFFFffFFFfffffff.....", ".....fFFFfffffFFfffFFFFfffFFfFfpKfffffffffffffKpfFfFFfffFFFFfffFFfffffFFFf.....", "......FFFffffffffffffFFFFFFFFFFFFfFfffffffffFfFFFFFFFFFFFFffffffffffffFFF......", "......FffffffffffffFFFFFFFFFFFFFFFFfFFFFFFFfFFFFFFFFFFFFFFFFffffffffffffF......", ".......KKKpppfffffffFFFFFFFFFFFFFFFFFFFfFFFFFFFFFFFFFFFFFFFfffffffpppKKK.......", "........ppppppppppppppfffffffFFFFFFfffffffffFFFFFFfffffffpppppppppppppp........", ".........pppppppppppppppppppppffffpppppppppppffffppppppppppppppppppppp........."],SKYM=64;
const SKH={W:200,H:170,cx:100,G:140/* the floor row under the jaw */,c:new Map(),
  ramp:{t:['#2c2a22','#6e6852','#b0a684','#b0a684'],h:GHOUL.ramp.h,f:['#1a1622','#3a3248','#6a6082','#8e84a8']/* the ghouls' pale lavender */,m:['#2e3440','#5a6474','#8a94a6','#a8b2c2'],q:['#262c3a','#4a5466','#6a7488','#6a7488'],r:GHOUL.ramp.r,u:['#0a0c14','#141c30','#22304e','#22304e']/* its mouth: gums and palate blue, like the tongue */,a:['#081808','#103010','#22501f','#2e6a2a']/* the crypt's algae */},
  key:{q:['q',1],p:['f',1],f:['f',2],F:['f',3],t:['t',1],T:['t',2],M:['m',2],m:['m',1],g:['m',3],h:['h',1],H:['h',2],r:['r',1],R:['r',2],u:['u',1],U:['u',2],a:['a',1],A:['a',2]}};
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
function skullGrid(v,lift,sw,gz=[0,0],bl=0){const{W:Wd,H:Hd,cx,G}=SKH,R=Math.round,g=Array.from({length:Hd},()=>Array(Wd).fill('.')),FH=SKREF.length,FW=SKREF[0].length,
  th=v*Math.PI/4,ga=Math.min(1,lift/14),rot=(f,h,Rr)=>{const a=ga*.52,fh=-.55*Rr,c=Math.cos(a),s=Math.sin(a);return[fh+(f-fh)*c-h*s,(f-fh)*s+h*c]}/* the skull tipped back on the jaw's hinge (low, behind): f forward, h up from the teeth */,oy=G+1-FH,ox=cx-R(FW/2),d=R(lift*2.1)/* wide open it gapes ~30 px: room for the player */,set=(x,y,c)=>{x=R(x);y=R(y);if(x>=0&&y>=0&&x<Wd&&y<Hd)g[y][x]=c},
  hair=(x,y)=>((x*7+y*3+((y*13)>>2))%5===0?'H':'h'),pts=[];
  /* the blood it leaves: a pool under the stump and a smear dragged out behind */
  {const bx=-Math.sin(th),by=-Math.cos(th);for(let k=-4;k<=4;k++){let x=cx+k*5*Math.cos(th),y=G-1+k*.6*Math.sin(th);const L=18+((k*37+90)%7)*3;
    for(let i=0;i<L;i++){x+=bx*.9+Math.sin(i*.3+k)*.2;y+=by*.35;set(x,y,i<L*.5||i%3?'r':'R')}}
    for(let y=G-3;y<=G+3;y++)for(let x=cx-36;x<=cx+36;x++)if(((x-cx)/36)**2+((y-G)/3.5)**2<=1)set(x,y,'r')}
  /* the strands: from their roots on the scalp, out and down to the floor, then dragged out behind; those round the back go under the head */
  const strand=(h,back)=>{const ry=R(h.y*FH),lr=SKH.lr[ry];if(!lr)return;const c0=(lr[0]+lr[1])/2,Rr=(lr[1]-lr[0])/2+1,ps=h.a+th,z=Math.cos(ps);
    if((z<-.15)!==back)return;const out=Math.sign(Math.sin(ps))||1;const[f2,h2]=ry<SKYM?rot(Rr*Math.cos(h.a),SKYM-ry,Rr):[0,SKYM-ry];let x=ox+c0+Rr*Math.sin(h.a)*Math.cos(th)+(ry<SKYM?f2:Rr*Math.cos(h.a))*Math.sin(th),y=oy+SKYM-h2;const ch=h.lt?'H':'h',y0=y;
    for(let i=0;y<G-1;i++){const k=Math.max(0,1-(y-y0)/40);x+=out*(k*.55+.08)+Math.sin(i*.35+h.ph+sw*.8)*.3;y+=1;set(x,y,ch)}
    if(h.cut)return;/* some end short, snapped off */
    const tx=-Math.sin(th),tz=-Math.cos(th)*.45;let fx=x,fy=G-1;for(let i=0;i<h.L;i++){fx+=tx*.6+out*(.5+h.sp*.4)+Math.sin(i*.5+h.ph+sw*.6)*.25;fy+=tz*.6+h.sp*.15;set(fx,fy,(i>h.L*.7&&i%2)?'.':ch)}};
  SKH.str.forEach(h=>strand(h,true));
  /* the head itself: each row of the reference splatted round the head, nearest wins. Seen from above the head is a rounded box (a flat face, flat
     sides), not a ball. The face takes up the front of it, wider at the jaw so the teeth run back along the sides; behind it the same skin runs
     round the cheeks and temples, and only from behind the ears does the thin hair hang over it. The nose and brow jut, the sockets and every hole
     sink in, so side on the nose stands out in front of the eye. Hair strands are stripes fixed to the surface, so they turn with it */
  const um=new Uint8Array(Wd*Hd),sm=new Uint8Array(Wd*Hd)/* which socket a pixel shows, so an eye only shows in its own */,lip=new Int16Array(Wd).fill(-1)/* where the upper teeth end, per column */,head=Array.from({length:Hd},()=>Array(Wd).fill('.')),zb=Array.from({length:Hd},()=>new Float32Array(Wd).fill(-1e9)),hs=i=>((i*2654435761)>>>0)%97/97,
    SE=2.2,sr=f=>1/Math.pow(Math.abs(Math.cos(f))**SE+Math.abs(Math.sin(f))**SE,1/SE),x0=f=>sr(f)*Math.sin(f);
  const mb=[],mp=[],thS=[0,0,0]/* the open mouth's black, to find the throat at the back of it */;
  for(let y=0;y<FH;y++){const lr=SKH.lr[y];if(!lr)continue;const dn=y/FH,c0=(lr[0]+lr[1])/2,Rr=((lr[1]-lr[0])/2+.5)*1.06,up=y<SKYM?SKYM-y:0,N=R(Rr*10);
    const A=dn<.5?1.3:dn<.62?1.3+(dn-.5)/.12*.45:1.75/* how far round the face reaches: well round the cheekbones up top, back to the hinge at the jaw */;
    for(let i=0;i<N;i++){const ph=-Math.PI+(i+.5)/N*2*Math.PI,ap=Math.abs(ph);let c,bu=0,so=0;
      if(ap<=A){const sx=Math.max(lr[0],Math.min(lr[1],Math.floor(c0+(Rr/1.06)*(.55*ph/A+.45*Math.sin(ph/A*1.2)/Math.sin(1.2)))));c=SKREF[y][sx];if(c==='.')c='p';so=y>=31&&y<=45?(sx>=10&&sx<=36?1:sx>=42&&sx<=68?2:0):0;
        bu=c==='K'||c==='M'||c==='m'||c==='g'?-.04/* sunk: sockets, the nose's hole, the gaps in the teeth */:c==='t'||c==='T'?-.02:.02;
        if(dn>.46&&dn<.6&&ap<.3)bu+=.09*(1-ap/.3)*(c==='K'?.6:1)/* the nose juts */;
        if(dn>.3&&dn<.44)bu+=.06*Math.cos(ph)/* the brow */}
      else{/* round the sides and back: the same rotten skin; from behind the ears, wisps of thin black hair hang down over it */
        const ax=ph*Rr,st=Math.floor(ax+Math.sin(y*.13+ph*2)*1.6),hv=hs(st+999),n=skN(ax/4,y/3.5),pit=skN(ax/1.6+50,y/1.6+50),back=(ap-1.6)/.5;
        c=back>0&&hv<.3*Math.min(1,back)+.02&&dn>.04+hs(st+5)*.25?(hv<.05?'H':'h')/* a strand, from its root down */:pit<.16?'K':n<.35?'p':n>.66?'F':'f'}
      const ob=dn<.45?.8+.35*Math.sin(dn/.45*Math.PI/2):dn<.72?1.15-(dn-.45)/.27*.3:.85-(dn-.72)*.9/* the back of the skull, side on: a rounded bulge, tucking in to the neck */,
        r=Rr*sr(ph)*(1+bu)*(Math.cos(ph)<0?1+(ob-1)*-Math.cos(ph):1),ps=ph+th,l=r*Math.sin(ph),[f2,h2]=up?rot(r*Math.cos(ph),up,Rr):[r*Math.cos(ph),0],z=f2*Math.cos(th)-l*Math.sin(th),X=ox+R(c0+l*Math.cos(th)+f2*Math.sin(th)-.5),Y=up?oy+SKYM-R(h2):oy+y;if((y===SKYM-1||y===SKYM)&&Math.abs(ph)<(mb[y-SKYM+1]??9)){mb[y-SKYM+1]=Math.abs(ph);mp[y-SKYM+1]=[X,Y]}/* the middle of the lips, for the tongue's root */if(Y<0||Y>=Hd)continue;if(up&&up<=4&&Math.cos(ps)>0&&X>=0&&X<Wd&&Y>lip[X])lip[X]=Y/* the upper teeth's edge, facing us */;
      if((c==='h'||c==='H')&&Math.cos(ps)<.3&&y>FH*.2&&hs(y*31+Math.floor(ph*9))<.5)c='Z'/* ragged where it curves away: see-through, but hides what is behind */;
      if(X>=0&&X<Wd&&z>zb[Y][X]){zb[Y][X]=z;head[Y][X]=c;um[Y*Wd+X]=up?1:0;sm[Y*Wd+X]=so;if(up&&Y+1<Hd&&head[Y+1][X]==='.'&&zb[Y+1][X]<-1e8){head[Y+1][X]=c;um[(Y+1)*Wd+X]=1}/* fill the seams the tilt opens */}}}
  /* the eyes: two big milky balls sunk in the sockets, drawn as spheres (lit from above and in front, a dull glint, the underside in shadow); the
     clouded pupil sits on the ball where it looks: the way the head faces, turned toward the player (gz: steps across, and down or up) */
  {const U=u=>{let lo=-3,hi=3;for(let i=0;i<30;i++){const m=(lo+hi)/2,A=1.3,v=.55*m/A+.45*Math.sin(m/A*1.2)/Math.sin(1.2);if(v<u)lo=m;else hi=m}return(lo+hi)/2},
    ER0=8.6,gx=th+gz[0]*.3,gy=.22+gz[1]*.25,gl=[Math.sin(gx)*Math.cos(gy),Math.sin(gy),Math.cos(gx)*Math.cos(gy)];
    for(const[ei,ex]of SKEYE.entries()){const bg=ei===0&&bl&4/* dead: this eye bulges out of its socket */,ER=bg?ER0*1.7:ER0,y=SKEYE.y,lr=SKH.lr[y],c0=(lr[0]+lr[1])/2,Rh=(lr[1]-lr[0])/2+.5,ph=U((ex-c0)/Rh),Rr=Rh*1.06,rc=Rr*sr(ph)-ER*.6,ps=ph+th,
      up=SKYM-y,[ef,eh]=rot(rc*Math.cos(ph),up,Rr),el=rc*Math.sin(ph),cx2=ox+c0+el*Math.cos(th)+ef*Math.sin(th),cz=ef*Math.cos(th)-el*Math.sin(th)+(bg?ER0*1.2:0),cy2=oy+SKYM-eh+(bg?4:0);
      for(let dy=-Math.ceil(ER);dy<=Math.ceil(ER);dy++)for(let dx=-Math.ceil(ER);dx<=Math.ceil(ER);dx++){const q=dx*dx+dy*dy*1.05;if(q>ER*ER)continue;
        const X=R(cx2+dx),Y=R(cy2+dy);if(X<0||Y<0||X>=Wd||Y>=Hd)continue;const dz=Math.sqrt(ER*ER-q),zz=cz+dz;if(!bg&&(sm[Y*Wd+X]!==ei+1||zz<=zb[Y][X]-3))continue;
        const n=[dx/ER,dy/ER,dz/ER],lt=-.35*n[0]-.55*n[1]+.75*n[2],pv=n[0]*gl[0]+n[1]*gl[1]+n[2]*gl[2];
        let c=lt>.78?'g':lt>.25?'M':'m';if(pv>.955)c='q';if(bl>>ei&1)c=lt>.7&&(X*7+Y*3)%5===0?'R':lt>.45&&(X+Y)%3===0?'r':'K'/* burnt out: a charred hole */;
        if(bg){/* bulging: no lid over it, the pupil shrunk to a speck staring off, red veins over the white */c=lt>.78?'g':lt>.25?'M':'m';const pq=n[0]*.45+n[1]*.3+n[2]*.84;if(q>ER*ER*.86)c='K'/* its rim, out of the socket */;else if(pq>.992)c='K';else if(pq>.975)c='q';else if(lt>.15&&(Math.abs(Math.sin(dx*1.3+dy*.5))<.16||Math.abs(Math.sin(dy*1.5-dx*.4))<.13)&&q>ER*ER*.2)c='R'/* veins */}else if(dy<-ER*.55)c='p'/* the lid over its top */;zb[Y][X]=zz;head[Y][X]=c}}}
  for(const rw of head)for(let x=0;x<Wd;x++)if(rw[x]==='Z')rw[x]='.';
  /* the open mouth: from the front, black between the risen teeth and the jaw's, the tongue slumped on its floor; side on it is open, see-through */
  if(d>0&&v<=1){const jy=oy+SKYM;for(let x=0;x<Wd;x++){const below=head[jy]&&head[jy][x];if(!below||!'KtT'.includes(below))continue;
    const Y=lip[x];if(Y<0||Y>=jy-1)continue;
    for(let y2=Y+1;y2<jy;y2++)if(y2<jy-3){thS[0]+=x;thS[1]+=y2;thS[2]++}for(let y2=Y+1;y2<jy;y2++)head[y2][x]=y2>=jy-3&&Math.abs(x-ox-FW/2)<FW*.28-(jy-1-y2)*3?(y2===jy-1?'U':'u'):'K'}}
  /* a one-pixel black outline round it */
  {const fl=c=>c!=='.'&&c!=='K'&&c!=='h'&&c!=='H';for(let y=1;y<Hd-1;y++)for(let x=1;x<Wd-1;x++)if(head[y][x]==='.'&&(fl(head[y][x+1])||fl(head[y][x-1])||fl(head[y+1][x])||fl(head[y-1][x])))g[y][x]='K'}
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++)if(head[y][x]!=='.')g[y][x]=head[y][x];
  SKH.str.forEach(h=>strand(h,false));
  if(mp[0]&&mp[1]){const lp=[mp[0][0]*.4+mp[1][0]*.6,mp[0][1]*.4+mp[1][1]*.6];(SKH.mo||(SKH.mo=new Map())).set(v+'|'+lift,lp);
    /* the back of its throat: from the front, the middle of the open mouth's black; turned, back from the lips toward the middle of the head */
    (SKH.th||(SKH.th=new Map())).set(v+'|'+lift,v>=1?[lp[0]+(ox+FW/2-lp[0])*1.5,mp[1][1]-2]/* turned: deep in the back of the mouth, down on its floor */:thS[2]>4?[thS[0]/thS[2],thS[1]/thS[2]+3]:[lp[0],lp[1]+1.5])}
  return g.map(rw=>rw.join(''))}
/* which of the 8 facings: 0 S, 1 SE, 2 E, 3 NE, 4 N, and -1..-3 the mirrored SW, W, NW */
function skullDir(yaw){let k=Math.round(skWrap(yaw)/(Math.PI/4));if(k===-4)k=4;return k}
/* lit by the ghoul's rule: a rim on the outline toward the light; the dark steps the palette down. A mirrored facing is its grid turned round */
/* light across its face, pixel by pixel: lt is the lights round it ([x, y relative to its base in tiles, reach, strength]); each pixel sums
   what reaches it (taken at its height off the water) and steps down the ramp with a dither between steps, so the side towards a flame is
   lit and the far side falls off into the dark, rather than the whole head flipping between lit and black */
const SK_LT=[.4,.2,.08,.02],SK_BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function skullShade(lt,x,y){const dx=(x-SKH.cx)/16,h=(SKH.G+2-6-y)/16;let I=0;for(const[lx,ly,R,q]of lt){const d=Math.hypot(lx-dx,ly,(1-h)*.6);if(d<R)I+=q*(1-d/R)}
  if(UNLIT)return 0;const T=SK_LT;let i=0;while(i<4&&I<T[i])i++;if(i===0)return 0;if(i===4)return -9;
  const f=(I-T[i])/(T[i-1]-T[i])/* 0 at the step below, 1 at the step above */;return(f>.5?-(i-1):-i)||0/* hard steps, no dither: flat bands of tone */}
/* green algae slime oozing out of its mouth (owner, Dec 11): it pools along the top of the lower teeth and runs in strings down over the teeth
   and the jaw, the longest all the way to the water */
function skullOoze(G,sw){const Hd=G.length,Wd=G[0].length,g=G.map(r=>[...r]),hs=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)},tooth=c=>c==='t'||c==='T';
  for(let x=0;x<Wd;x++){let y0=-1;for(let y=1;y<Hd;y++)if(g[y-1][x]==='K'&&tooth(g[y][x])){/* the lower teeth's top edge: black mouth above, tooth below */let up=0;for(let q=y-2;q>=0&&q>y-6;q--)if(tooth(g[q][x]))up=1;if(!up||y>Hd*.55){y0=y;}}
    if(y0<0)continue;let yb=y0;while(yb+1<Hd&&g[yb+1][x]!=='.')yb++;/* the bottom of the head in this column: the water */
    g[y0][x]=hs(x*.7)<.6?'A':'a';g[y0-1][x]='a';/* the pool along the teeth */
    const cl=Math.floor(x/3),h=hs(cl+.5);if(h>.5)continue;const run=h<.18?yb-y0:Math.round(3+hs(cl*3.1)*10+sw);/* some strings reach the water, others hang part way */
    for(let y=y0+1;y<=Math.min(yb,y0+run);y++)if(g[y][x]!=='.')g[y][x]=(y+x)%4===0?'A':'a';if(run<yb-y0&&y0+run+1<Hd)g[y0+run+1][x]=g[y0+run+1][x]==='.'?'a':g[y0+run+1][x]/* a bead at its end */}
  return g.map(r=>r.join(''))}
/* the skin's speckle gathered into flat patches: each skin pixel takes the tone most of its neighbours have, so the face reads in a few
   clean shapes of tone rather than a grain */
function skullFlat(G){const Hd=G.length,Wd=G[0].length,o=G.map(r=>[...r]),sk=c=>c==='p'||c==='f'||c==='F';
  for(let y=1;y<Hd-1;y++)for(let x=1;x<Wd-1;x++){const c=G[y][x];if(!sk(c))continue;const n={p:0,f:0,F:0};n[c]+=2;
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(a||b){const q=G[y+b][x+a];if(sk(q))n[q]++}
    let m=c;for(const k in n)if(n[k]>n[m])m=k;o[y][x]=m}
  return o.map(r=>r.join(''))}
function skullArt(k,lift,sw,base,rx,ry,warm,gz=[0,0],lt=null,bl=0){const key=k+'|'+lift+'|'+sw+'|'+base+'|'+rx+'|'+ry+'|'+warm+'|'+gz+'|'+(lt?lt.join(';'):'')+'|'+bl+SHB.on;let cv=SKH.c.get(key);if(cv)return cv;if(SKH.c.size>600)SKH.c.clear();
  let G=skullGrid(Math.abs(k),lift,sw,k<0?[-gz[0],gz[1]]:gz,k<0?((bl&1)<<1|(bl>>1&1)|(bl&4)):bl/* mirrored, its eyes swap sides */);if(k<0)G=G.map(r=>[...r].reverse().join(''));G=skullFlat(skullOoze(G,sw));const Hd=G.length,Wd=G[0].length,at=(x,y)=>x<0||y<0||x>=Wd||y>=Hd?'.':G[y][x];
  cv=document.createElement('canvas');cv.width=Wd;cv.height=Hd;const g=cv.getContext('2d');
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){const ch=G[y][x];if(ch==='.')continue;let c;
    if(ch==='K'){c='#000000'/* no rim: bone, not black (Gage, Dec 23) */}
    else{const[m,st]=SKH.key[ch];const bp=lt?skullShade(lt,x,y):base,s=st+bp;c=s<0||bp<=-9||SHB.on&&st<2/* shading.js */?'#000000':SKH.ramp[m][Math.min(3,s)]}
    g.fillStyle=c;g.fillRect(x,y,1,1)}
  SKH.c.set(key,cv);return cv}
function drawSkullHead(e){/* no flame-hit tint on it: its hurt shows on the life bar */if(e.st==='under')return;if(NESA&&!drawSkullHead.k){drawSkullHead.k=1;try{nesKeep(()=>drawSkullHead(e))}finally{drawSkullHead.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*6-gy0)/u)*u;
  let L=worbLight(e.x,e.y,e);{/* the torch reaches it a good way out, as it does a ghoul */const dT=Math.hypot(LX-e.x,LY-e.y),tc=sightClr(P.x,P.y,e.x,e.y)?Math.max(0,1-dT/9.5)*.5:0,I=Math.max(e.wl?e.wl.I:0,tc),b=I>.22?0:I>.09?-1:I>.025?-2:-9;
    if(b!==L.base){const tw=tc>=(e.wl?e.wl.I:0);L={base:b,rx:b<=-9?0:tw?Math.sign(Math.round(LX-e.x)):L.rx,ry:b<=-9?0:tw?Math.sign(Math.round(LY-e.y)):L.ry,warm:tw?1:L.warm}}}
    /* the pupils follow the player: how far round from where the head faces, in steps, and down when he is close below */
  const da=skWrap(Math.atan2(P.x-e.x,P.y-e.y)-(e.dir|0)*Math.PI/4),gz=[Math.max(-2,Math.min(2,Math.round(da/.3))),P.y-e.y>1.5?1:P.y<e.y-.5?-1:0];
  if(e.st==='stun')gz[0]=0,gz[1]=-4/* stunned, its eyes roll up under the lids: only a sliver of the pupils shows */;
  /* the lights that reach it, rounded so the art is redrawn only when they move a little */const lt=[],qz=v=>Math.round(v*2)/2;
  if(!STUDIO)for(const l of lastLs){if(l[3]<=.05)continue;const cl=l[5];if(cl&&(e.x<cl.x0||e.x>cl.x1||e.y<cl.y0||e.y>cl.y1))continue;if(Math.hypot(l[0]-e.x,l[1]-e.y)<l[2]+3)lt.push([qz(l[0]-e.x),qz(l[1]-e.y),Math.round(l[2]),Math.round(l[3]*20)/20])}
  if(!STUDIO&&sightClr(P.x,P.y,e.x,e.y))lt.push([qz(LX-e.x),qz(LY-e.y),9.5,.5]);
  if(e.st==='dead'||e.st==='dying')gz[0]=0,gz[1]=e.st==='dead'?-4:0/* dead: its other eye rolled up */;const cv=skullArt(e.dir|0,e.lift|0,e.sw|0,L.base,L.rx,L.ry,L.warm,gz,STUDIO?null:lt,(e.blind|0)|(e.bulge?4:0));
  ctx.save();ctx.imageSmoothingEnabled=false;
  const sk=e.sk||0;if(sk>0){/* sinking or rising: cut at the waterline, the rest under */ctx.beginPath();ctx.rect(-1e4,-1e4,3e4,fy-u*3+1e4);ctx.clip()}
  const ox=px-SKH.cx*u,oy=fy-(SKH.G+2)*u+Math.round(sk*110)*u-Math.round((e.rear||0)*7)*u/* rearing up */;if(!e.lean)ctx.drawImage(cv,ox,oy,cv.width*u,cv.height*u);
  else{/* leaning: each row slid over by its height above the waterline (and the top sunk a little), so the pixels stay square */const H=cv.height,b=SKH.G+2,dropTop=Math.abs(e.lean)*10;
    for(let y=0;y<H;y++){const hgt=b-y,sx=Math.round(hgt*e.lean),sy=Math.round(Math.max(0,hgt)/b*dropTop);ctx.drawImage(cv,0,y,cv.width,1,ox+sx*u,oy+(y+sy)*u,cv.width*u,u)}}
  ctx.restore()}
/* the player is drawn after the depth pass: its tongue goes over him, and a skull standing south of him, close enough to overlap, is drawn again over him (as ghoulFront) */
/* the tongue runs behind the head: it faces away, or the tongue reaches up the screen (away from us) */
function skullTongueBack(e){return Math.cos(e.yaw)<-.15||e.tl>0&&Math.sin(e.la)<-.35}
function skullFront(){if(TILT.bbOn)return/* tilted, the tongue stands in the 3D view (skullQueue) and the head's own card covers him by depth */;for(const e of skulls){skullTongueDraw(e);/* the tongue behind it: the head goes back over it */if(e.tl>0&&skullTongueBack(e))drawSkullHead(e)}if(P.grabbed||P.fly)return;for(const e of skulls)if(e.y>P.y&&e.y-P.y<6&&Math.abs(e.x-P.x)<4.5){ctx.save();ghoulCut(ctx,e);drawSkullHead(e);ctx.restore();if(!skullTongueBack(e))skullTongueDraw(e)/* behind it, the tongue stays behind it */
    /* the ghouls standing in front of it go back over it */for(const g of ghouls)if(g.st!=='sunk'&&g.st!=='wait'&&!g.eaten&&g.y>e.y&&g.y-e.y<5&&Math.abs(g.x-e.x)<4){ctx.save();ghoulCut(ctx,g);drawGhoul(g);ctx.restore()}}}
/* the flame that reaches it is drawn again over it, cut to its shape (as ghoulFlameOver does for a ghoul), so the jet splashes on its face
   instead of going under it */
function skullFlameOver(){if(FJ.empty||!skulls.length)return;fjRender();if(!FJ.bb)return;const u=Math.max(1,Math.round(TS/16)),[x0,y0,bw,bh]=FJ.bb,cv=ctx.canvas,T=ctx.getTransform();
  let M=skullFlameOver.m;if(!M){M=skullFlameOver.m=document.createElement('canvas');M.g=M.getContext('2d')}if(M.width!==cv.width||M.height!==cv.height){M.width=cv.width;M.height=cv.height}const g2=M.g;
  for(const e of skulls){if(e.studio)continue;const r=depthRow(e.x,e.y),rows=FJ.rows.filter(o=>o.r>=0&&o.r<r&&o.r>=r-1)/* only the splash on its near side */;if(!rows.length)continue;
    const px=X(e.x),fy=Y(e.y)+u*6,bx=px-u*60,by=fy-u*96,bW=u*120,bH=u*104;if(bx+bW<x0/dpr||bx>(x0+bw)/dpr||by+bH<y0/dpr||by>(y0+bh)/dpr)continue;
    g2.setTransform(1,0,0,1,0,0);g2.globalCompositeOperation='source-over';g2.clearRect(0,0,M.width,M.height);g2.setTransform(T);g2.imageSmoothingEnabled=false;
    const sv=ctx,cm=typeof CMK!=='undefined'?CMK:null;ctx=g2;drawSkullHead.k=1;if(cm)CMK=null;try{drawSkullHead(e)}finally{drawSkullHead.k=0;ctx=sv;if(cm)CMK=cm}
    g2.globalCompositeOperation='source-in';g2.globalAlpha=1;for(const o of rows)g2.drawImage(o.cv,x0/dpr,y0/dpr,bw/dpr,bh/dpr);g2.globalCompositeOperation='source-over';
    ctx.save();ghoulCut(ctx,e);ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;const dx=Math.floor(T.a*bx+T.e),dy=Math.floor(T.d*by+T.f),dw=Math.ceil(T.a*bW),dh=Math.ceil(T.d*bH);ctx.drawImage(M,dx,dy,dw,dh,dx,dy,dw,dh);ctx.restore()}}
/* the depth row a strip of flame is drawn at: where it splashes on the great head's near half (you in front of it or beside it), it goes
   after the head, so the flame shows on it instead of behind it */
function skullFlameRow(r,c){for(const e of skulls){if(e.studio||e.st==='dead'||skullGone(e)||P.y<e.y-.5)continue;const hr=depthRow(e.x,e.y);if(r<hr&&r>=hr-3&&Math.abs(c+.5-e.x)<SK_BODY+1.5)return hr+.01}return r}
/* a flame particle at p reaching its body */
/* under the water (sinking, gone, rising): nothing reaches it */
function skullGone(e){return e.st==='under'||(e.sk||0)>.5}
function skullFlameHit(p){for(const e of skulls)if(!e.studio&&e.st!=='dead'&&!skullGone(e)&&Math.hypot(p.x-e.x,(p.y-e.y)*1.1)<SK_BODY*.85)return true;return false}
function skullQueue(vis){for(const e of skulls)if(vis(e.x,e.y)&&e.st!=='under'){const r=depthRow(e.x,e.y);draw.dq.push([r,()=>drawSkullHead(e),e.x,e.y]);
    /* tilted, the tongue goes in the 3D view as a strip of cards along it (top-down draws it after the depth pass, skullFront) */if(tiltCards()&&skullTongueOut(e)){const[mx,my,mz]=skullMouth(e),[tx,ty,tz]=skullTongueTip(e);draw.dq.push(...tiltStrip([mx,my,mz],[tx,ty,tz],()=>skullTongueDraw(e)))}
    /* larvae still in the air come out of its mouth, so they are drawn over the head until they land */for(const m of mites)if(m.larva&&m.spr&&!m.dead&&m.spr.e===e&&vis(m.x,m.y))draw.dq.push([Math.max(r+.2,depthRow(m.x,m.y)),()=>drawLarva(m),m.x,m.y])}}
/* ---- the fight ----
   It glides after you on its stump, turning to face you, chomping. Now and then it opens wide and its tongue lashes out at you (SK_REACH tiles).
   If the tip reaches you it wraps round you and reels you in: shake the stick to tear free (as from a ghoul) before you reach its mouth.
   Fail, and it has you in its mouth: it chomps down on you a few times, then spits you out across the room. Very rarely it does the same to a
   ghoul, swallowing it to win back some health. Hurt by the flame and the sword like anything else; the head is the only target. */
/* the fight (tongue, bites, damage); off, it only follows you once it has seen you */
const SK_FIGHT=true;
const SK_HP=320,SK_REACH=7.5,SK_LASH=30/* tiles/s out */,SK_SLAP=1.25,SK_SLAPL=4.6/* the slap's reach */,SK_REEL=1.7/* tiles/s in, with you on it */,SK_SHAKE=8,SK_CHOMPS=3,SK_BITE=1.25,SK_SPIT=1,SK_GLIDE=3,SK_R=2.3/* its body, for pushing you out */;
const SK_START_D=30/* it never lies nearer the start than this (tiles) */;
function skullPlace(){skulls.length=0;if(!CRY)return;const st=L1.start||[P.x,P.y],ok=[];
  /* where it lies: in the middle of its chamber in the maze (open on every side, room all round it), else out in a crossroads, never
     tucked in a corner, a passage or a dead end (skullSpots); anywhere it fits, well away from the start, only if the maze has no such place */
  const sp=skullSpots();if(sp.length){const best=sp[Math.floor(Math.random()*sp.length)];skulls.push({x:best[0],y:best[1],yaw:0,hp:SK_HP,max:SK_HP,st:'stalk',k:0,cd:1.5,tl:0,flash:0,room:null});return}
  for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++){const k=x+y*W;if(!CRY.d[k]||solid[k]||Math.hypot(x+.5-st[0],y+.5-st[1])<SK_START_D||!skullFree(x+.5,y+.5))continue;let fit=true;for(let b=-3;b<=3&&fit;b++)for(let a=-3;a<=3;a++)if(a*a+b*b<=9&&isSolid(x+a,y+b)){fit=false;break}if(fit)ok.push([x+.5,y+.5])}
  const best=ok[Math.floor(Math.random()*ok.length)];
  if(best)skulls.push({x:best[0],y:best[1],yaw:0,hp:SK_HP,max:SK_HP,st:'stalk',k:0,cd:1.5,tl:0,flash:0,room:null})}
/* the maze's crossroads it may lie in: the middle of a junction (regions c<i>_<j>) that three or four passages meet, off the bottom row
   (where you come in) and two junctions or more from the way in; the middle three columns first, so it lies on the way north, not off to a side */
const SK_SPOT={DEG:3,FROM:2/* junctions from the way in, at least */,MID:1/* columns either side of the middle */};
function skullSpots(){const R=L1.regions||[],js=[];{const lr=R.find(r=>r.id==='lair');if(lr){const[x,y,w,h]=lr.rects[0];return[[x+w/2,y+h/2]]}}/* the chamber in the maze's middle rows: always there when the maze has one */let nx=0,ny=0;for(const r of R){const m=/^c(\d+)_(\d+)$/.exec(r.id);if(m){js.push([+m[1],+m[2],r]);nx=Math.max(nx,+m[1]+1);ny=Math.max(ny,+m[2]+1)}}if(!js.length)return[];
  const has=id=>R.some(r=>r.id===id),deg=(i,j)=>(has(`p${i}_${j}e`)|0)+(has(`p${i-1}_${j}e`)|0)+(has(`p${i}_${j}s`)|0)+(has(`p${i}_${j-1}s`)|0),i0=nx>>1;
  const pick=mid=>js.filter(([i,j])=>j<ny-1&&Math.abs(i-i0)+(ny-1-j)>=SK_SPOT.FROM&&deg(i,j)>=SK_SPOT.DEG&&(!mid||Math.abs(i-i0)<=SK_SPOT.MID)).map(([i,j,r])=>{const[x,y,w,h]=r.rects[0];return[x+w/2,y+h/2]}).filter(([x,y])=>skullFree(x,y));
  const a=pick(1);return a.length?a:pick(0)}
/* its body is a circle SK_BODY across its middle: free if no wall cell comes within it */
const SK_BODY=2.3;
const SK_CONE=.5/* the tongue only leaves its mouth this far (radians) either side of where it faces */,SK_TURN=1.7,SK_CHG=12/* tiles/s, charging */,SK_RAM=1.25,SK_PUKE=70/* larvae it sprays each time, more each time */;
/* is (x, y) in front of its face, within a radians? */
function skullInCone(e,x,y,a=SK_CONE){return Math.abs(skWrap(Math.atan2(x-e.x,y-e.y)-e.yaw))<a}
/* the tongue's angle (atan2(dy, dx)) held inside the cone in front of its face */
function skullConeLa(e,la){const fa=Math.atan2(Math.cos(e.yaw),Math.sin(e.yaw));return fa+Math.max(-SK_CONE,Math.min(SK_CONE,skWrap(la-fa)))}
/* flung away from it along (dx, dy), as far as there is room (up to L) */
function skullFling(dirs,Lmax,dmg){const room=(x,y)=>{const l=Math.hypot(x,y)||1;x/=l;y/=l;let L=0;for(let s=.25;s<=Lmax;s+=.25){if(isSolid(Math.floor(P.x+x*s),Math.floor(P.y+y*s)))break;L=s}return[x,y,L]};let fx=0,fy=1,L=-1;for(const[cx,cy]of dirs){const r=room(cx,cy);if(r[2]>L+.5)[fx,fy,L]=r;if(L>=3)break}
  if(P.gheld)grabLetGoAll();L=Math.max(.3,L-.4);P.fly={x0:P.x,y0:P.y,x1:P.x+fx*L,y1:P.y+fy*L,t:0,T:.25+L*.04,h:.8+L*.08,z0:.2,dmg}}
/* the millipedes it brought up: alive ones */
function skullBrood(){return mites.filter(m=>m.brood&&!m.dead)}
/* you walk into its room: the game holds, the camera goes down to it, it rears open and roars, then back to you and the fight is on */
let skCine=null;const SKC={pan:.9,hold:1.9,back:.8};
function skCineTick(dt){updMusic(dt);const C=skCine,e=C.e,es=x=>x<0?0:x>1?1:x*x*(3-2*x);C.t+=dt;const f=C.t<SKC.pan?es(C.t/SKC.pan):C.t<SKC.pan+SKC.hold?1:1-es((C.t-SKC.pan-SKC.hold)/SKC.back);
  camX=C.x0+(e.x-C.x0)*f;camY=C.y0+(e.y-2.2-C.y0)*f;const h=C.t-SKC.pan;
  /* it keeps facing the way it lay until the camera is back with you; only then does it turn */
  if(h>=0&&!C.r){C.r=1;sfx('roar');sfx('hwake');shake=Math.max(shake,.8)}
  e.lift=h<0?0:h<.25?Math.round(h/.25*14):h<SKC.hold-.3?14-(Math.floor(t*18)&1):Math.max(0,Math.round((SKC.hold-h)/.3*14));e.sw=Math.floor(t*6)&1;
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;p.life-=dt}parts=parts.filter(p=>p.life>0);shake=Math.max(0,shake-dt*.5);
  if(C.t>=SKC.pan+SKC.hold+SKC.back){camX=C.x0;camY=C.y0;skCine=null;e.seen=1;e.cd=.4;e.lift=0;e.first=1/* its first move: a charge */}}
/* it lies still in the passages until your torch finds it */
function skullWakes(e,d){return d<7.5&&sightClr(e.x,e.y,P.x,P.y)/* close enough that your torch lights it */}
function skullFree(x,y){const r=SK_BODY,rm=L1&&L1.rmMask;for(let b=Math.floor(y-r);b<=Math.floor(y+r);b++)for(let a=Math.floor(x-r);a<=Math.floor(x+r);a++)if((isSolid(a,b)||rm&&rm[a+b*W]/* the side rooms and their doorways: it never goes in */)&&Math.hypot(x-clamp(x,a,a+1),y-clamp(y,b,b+1))<r)return false;return true}
/* a ghoul in its way: nothing walks through anything else, so a ghoul standing where it would move blocks it */
function skullBlocker(e,x,y){for(const g of ghouls)if(!g.eaten&&g.st!=='sunk'&&g.st!=='wait'&&g.st!=='die'&&g.st!=='hold'&&Math.hypot(g.x-x,g.y-y)<SK_BODY+.4&&Math.hypot(g.x-x,g.y-y)<Math.hypot(g.x-e.x,g.y-e.y))return g;return null}
/* one step toward (gx,gy): straight if it can see there, else along the flow field; when a wall is in the way it slides round it */
function skullStep(e,gx,gy,s){let[dx,dy]=sightClr(e.x,e.y,gx,gy)?dirTo(e.x,e.y,gx,gy):steerH(e.x,e.y,gx,gy);const ox=e.x,oy=e.y;
  for(const da of[0,.5,-.5,1,-1,1.5,-1.5]){const c=Math.cos(da),n=Math.sin(da),vx=dx*c-dy*n,vy=dx*n+dy*c,nx=e.x+vx*s,ny=e.y+vy*s;if(skullFree(nx,ny)&&!skullBlocker(e,nx,ny)){e.x=nx;e.y=ny;break}}
  return Math.hypot(e.x-ox,e.y-oy)}
/* where the tongue's root is on screen: the middle of its lips in the sprite as drawn (facing, jaw open), so the tongue always leaves its mouth */
function skullMouthScr(e){const k=e.dir|0,v=Math.abs(k),lf=e.lift|0,key=v+'|'+lf;if(!SKH.mo||!SKH.mo.has(key))skullGrid(v,lf,0);const a=SKH.mo&&SKH.mo.get(key);if(!a)return null;
  const u=Math.max(1,Math.round(TS/16)),gx0=X(0),gy0=Y(0),px=gx0+Math.round((X(e.x)-gx0)/u)*u,fy=gy0+Math.round((Y(e.y)+u*6-gy0)/u)*u-Math.round((e.rear||0)*7)*u,W2=SKH.W,ax=k<0?W2-1-a[0]:a[0];
  const lw=b=>{if(!e.lean)return[0,0];const hg=SKH.G+2-b[1];return[Math.round(hg*e.lean)*u,Math.round(Math.max(0,hg)/(SKH.G+2)*Math.abs(e.lean)*10)*u]}/* leaning, as drawSkullHead slides its rows */,sp=b=>{const l=lw(b);return[px+((k<0?W2-1-b[0]:b[0])+.5-SKH.cx)*u+l[0],fy+(b[1]+.5-SKH.G-2)*u+l[1]]},o=sp(a),th=SKH.th&&SKH.th.get(key);if(o)o.th=th?sp(th):null;return o}
/* where its mouth is, in the world (x, y on the floor; z, tiles up) */
function skullMouth(e){const fx=Math.sin(e.yaw),fy=Math.cos(e.yaw);return[e.x+fx*1.9,e.y+fy*.55,.8+(e.lift||0)*.07]}
/* its weak points (owner, Dec 11): the tongue (hit it while it's out and the head takes extra and recoils, letting go of whatever it holds), and
   the eyes (burn or cut one out and it is blind on that side: it turns slowly toward you there and its tongue goes wide) */
const SK_EYES=false,SK_STUN=12/* tongue damage that stuns it */,SK_STUNT=4.5,SK_EYEHP=12,SK_TONGUEX=2.5,SK_TOUGH=.35/* its hide: what of a hit gets through (the flame lands many times a second) */;
function skullEyes(e){const fx=Math.sin(e.yaw),fy=Math.cos(e.yaw),lx=-fy,ly=fx;return[0,1].map(i=>{const s=i?1:-1;return[e.x+fx*1.5+lx*.95*s*-1,e.y+fy*.45+ly*.95*s*-1]})}
function skullTongueSeg(e){if(!(e.tl>0)||!/^(lash|retract|slap|reel|stun)$/.test(e.st))return null;const[mx,my]=skullMouth(e);return[mx,my,mx+Math.cos(e.la)*e.tl,my+Math.sin(e.la)*e.tl]}
/* a hit at (x, y), reach r: lands on the tongue or an eye first, if it can; true when it did */
function skullWeakHit(e,x,y,r,d){if(!SK_FIGHT||e.studio||e.st==='dead'||e.st==='dying'||e.st==='eat'||skullGone(e))return false;const sg=skullTongueSeg(e);
  if(sg&&e.st!=='reel'||sg&&P.tongued!==e){const[ax,ay,bx,by]=sg,vx=bx-ax,vy=by-ay,L2=vx*vx+vy*vy||1,q=clamp(((x-ax)*vx+(y-ay)*vy)/L2,.15,1);if(Math.hypot(x-(ax+vx*q),y-(ay+vy*q))<.55+r){hurtSkull(e,d*SK_TONGUEX);if(skullTongueHurt(e,d))return true;if(!e.tRec){e.tRec=1;sfx('hgroan');burst(ax+vx*q,ay+vy*q-.4,8,'#8a3a3e',3);if(e.meal){e.meal.eaten=null;e.meal.st='rec';e.meal=null}e.st='retract';e.k=0;e.cd=1.8}return true}}
  if(P.tongued===e&&sg){const[ax,ay,bx,by]=sg,vx=bx-ax,vy=by-ay,L2=vx*vx+vy*vy||1,q=clamp(((x-ax)*vx+(y-ay)*vy)/L2,.1,.85);if(Math.hypot(x-(ax+vx*q),y-(ay+vy*q))<.55+r){hurtSkull(e,d*SK_TONGUEX);if(skullTongueHurt(e,d))return true;e.hurtR=(e.hurtR||0)+d*4/* cut at the tongue holding you, it lets go sooner */;return true}}
  const tp=Math.atan2(x-e.x,y-e.y);if(Math.cos(skWrap(tp-e.yaw))<.2)return false;/* the eyes are on its face: only from in front */
  if(!SK_EYES)return false;/* its eyes can't be burnt out (dropped): only the tongue is a weak point */
  e.eyeHp=e.eyeHp||[SK_EYEHP,SK_EYEHP];const E=skullEyes(e);for(let i=0;i<2;i++){if(e.blind>>i&1)continue;if(Math.hypot(x-E[i][0],y-E[i][1])<.7+r){e.eyeHp[i]-=d*SK_TOUGH;hurtSkull(e,d);if(e.eyeHp[i]<=0){e.blind=(e.blind|0)|1<<i;sfx('hgroan');sfx('sizzle');shake=Math.max(shake,.35);burst(E[i][0],E[i][1]-2,14,'#b8c0cc',4)}return true}}
  return false}
/* hurt its tongue enough and it is stunned: it lets go of everything, slumps with the tongue lolling out on the water, and takes double for a while */
function skullTongueHurt(e,d){e.tgD=(e.tgD||0)+d*SK_TOUGH*SK_TONGUEX;if(e.tgD<SK_STUN||e.st==='stun')return false;e.tgD=0;if(P.tongued===e){P.tongued=null;P.grabbed=false;P.eaten=null;P.z=0;P.inv=Math.max(P.inv,.8)}if(e.meal){e.meal.eaten=null;e.meal.st='rec';e.meal=null}
  const[mx,my]=skullMouth(e);e.st='stun';e.k=0;e.tl=2.4;e.la=Math.atan2(Math.cos(e.yaw),Math.sin(e.yaw));sfx('hgroan');sfx('thud');shake=Math.max(shake,.5);burst(mx,my-.4,16,'#8a3a3e',4);return true}
/* blind on the side you're on: is the eye on that side gone? */
function skullBlindTo(e,x,y){if(!e.blind)return false;const fx=Math.sin(e.yaw),fy=Math.cos(e.yaw),s=(x-e.x)*-fy+(y-e.y)*fx/* + toward eye 0's side */;return s>.4?!!(e.blind&1):s<-.4?!!(e.blind&2):e.blind===3}
/* the tell before any tongue attack: it rears up out of the water, shuddering, slime churning round it */
function skullTellFx(e,dt){e.rear=Math.min(1,(e.rear||0)+dt*3);e.lean=Math.sin(e.k*55)*.03;if(CRY&&CRY.dr&&Math.random()<dt*14){const a=Math.random()*6.283;CRY.dr.push({x:e.x+Math.cos(a)*2.4,y:e.y+Math.sin(a)*.9+.3,b:t})}if(Math.random()<dt*10)burst(e.x+rnd(-2,2),e.y+rnd(0,.5),3,'#5a8a8a',3)}
const SK_STELL=.55/* the slap's wind-up */,SK_TELL=.9/* how long it winds up before the tongue lashes out */,SK_PUKE_AT=[.75,.5,.25]/* the last at a quarter, and it no longer dives after it */;
/* in its last quarter the dead come up out of the water round you, one after another, while it's above water */
function skullGhouls(e,dt){if(e.hp>e.max*.25||skullGone(e)||e.st==='lurk'||state!=='play'||!CRY)return;e.gT=(e.gT??1.5)-dt;if(e.gT>0)return;e.gT=rnd(3.5,5.5);
  if(ghouls.filter(g=>g.st!=='die'&&g.st!=='sunk'&&!g.eaten&&Math.hypot(g.x-P.x,g.y-P.y)<14).length>=6)return;
  for(let q=0;q<40;q++){const a=Math.random()*6.283,r=rnd(3.5,7),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r,k=Math.floor(x)+Math.floor(y)*W;if(k<0||k>=N||!CRY.d[k]||solid[k]||Math.hypot(x-e.x,y-e.y)<SK_BODY+1.5||!sightClr(P.x,P.y,x,y))continue;
    ghouls.push({x,y,st:'wait',k:0,hp:GH_HP,max:GH_HP,flash:0,cd:0,fx:0,fy:1,fr:0,gr:rnd(2,5),bt:rnd(1,4)});return}}
function hurtSkull(e,d){if(!SK_FIGHT||e.studio||e.st==='dead'||e.st==='dying'||skullGone(e))return;d*=SK_TOUGH*(e.st==='stun'?2:1);e.hp-=d;if(Math.random()<.08)sfx('hgroan');e.flash=.12;e.lagT=.45;e.hurtR=(e.hurtR||0)+d;
  if((e.puked|0)<SK_PUKE_AT.length&&e.hp>0&&e.hp<=e.max*SK_PUKE_AT[e.puked|0])e.puke=1/* at every quarter it lost */;
  if(e.hp<=0){e.hp=0;e.st='dying';e.k=0;e.tl=0;e.sk=0;skullLetGo(e);e.st='dying';bigKills++;bestNote('skull_chain');sfx('hgroan')}}
/* its death: it turns to face us, lets out one last roar, then dies with its jaw slack, its tongue hanging out over its lip, one eye bulging
   out of its socket and the whole head slumped over to one side. The corpse stays where it died. */
/* its body: round in front; behind it, a block up to a tile short of the top of the head, so you can never walk in under the back of it and be lost
   behind it (you stay in sight) */
const SK_BACK=4.5/* tiles north of its base you can't go past behind it: a tile short of the top of the head (about 5 up) */,SK_HW=3/* its half-width there */;
/* the way out of it with the most open floor (for spitting you out), the nearer of two equal ways to where it faces */
function skullOpenYaw(e){let best=e.yaw,bs=-1e9;for(let i=0;i<16;i++){const a=i/16*6.283,fx=Math.sin(a),fy=Math.cos(a);let L=0;for(let s=2;s<=11;s+=.5){const x=e.x+fx*s,y=e.y+fy*s*.6+fy*.4;if(isSolid(Math.floor(x),Math.floor(y)))break;L=s}
    let w=0;for(const sd of[-.35,.35]){for(let s=2;s<=8;s+=.5){if(isSolid(Math.floor(e.x+Math.sin(a+sd)*s),Math.floor(e.y+Math.cos(a+sd)*s)))break;w+=.5}}/* and wide, not a slot */
    const sc=L+w*.5-Math.abs(skWrap(a-e.yaw))*.6;if(sc>bs){bs=sc;best=a}}return best}
function skullShove(e){const cx=e.x-Math.sin(e.yaw||0)*1.6/* side on, the back of the skull reaches out behind it */,dx=P.x-cx,dy=P.y-e.y,d=Math.hypot(P.x-e.x,dy);
  if(dy<0&&dy>-SK_BACK&&Math.abs(dx)<SK_HW){const up=SK_BACK+dy,sd=SK_HW-Math.abs(dx),ny=e.y-SK_BACK,nx=cx+Math.sign(dx||1)*SK_HW;
    const ox=cx-Math.sign(dx||1)*SK_HW,fr=(x,y)=>!isSolid(Math.floor(x),Math.floor(y));/* never into the rock: past its back, to the near side, the far side, else left where you are */
    if(up<=sd&&fr(P.x,ny))P.y=ny;else if(fr(nx,P.y))P.x=nx;else if(fr(P.x,ny))P.y=ny;else if(fr(ox,P.y))P.x=ox;return}
  if(d<SK_R+.3&&d>0){const p=SK_R+.3-d,nx=P.x+(P.x-e.x)/d*p,ny=P.y+dy/d*p;if(!isSolid(Math.floor(nx),Math.floor(P.y)))P.x=nx;if(!isSolid(Math.floor(P.x),Math.floor(ny)))P.y=ny}}
function skullDeath(e,dt){const d=Math.hypot(P.x-e.x,P.y-e.y);
  skullShove(e);/* still a great lump in the way */
  if(e.st==='dying'){const da=skWrap(-e.yaw);e.yaw+=Math.sign(da)*Math.min(Math.abs(da),dt*3.2);e.dir=skullDir(e.yaw);
    if(e.k<.9){e.lift=Math.max(0,(e.lift|0)-1);return}
    if(!e.roared){e.roared=1;sfx('roar');sfx('hwake');shake=Math.max(shake,.9)}/* the last roar: jaw wide, the head shuddering */
    e.lift=14;e.lean=Math.sin(e.k*40)*.03;shake=Math.max(shake,.35);if(Math.random()<dt*20)burst(e.x+rnd(-1.6,1.6),e.y+rnd(-.2,.5),3,'#5a8a8a',3);
    if(e.k>=2.8){e.st='dead';e.k=0;e.bulge=1;sfx('gdie');sfx('squish');sfx('thud');shake=Math.max(shake,.6);showBanner('THE HEAD IS DEAD','','#e8dcc4');setTimeout(cryptWon,4500)/* for now the crypt ends with it */;burst(e.x,e.y-1,40,'#6a6082',6);burst(e.x,e.y-1,20,'#b0a684',5)}return}
  /* dead: the jaw sags, the tongue slides out and hangs, the head keels over */
  const f=Math.min(1,e.k/1.2),ez=1-(1-f)*(1-f);e.dir=0;e.yaw=0;e.lift=Math.round(14-ez*5);e.lean=-.2*ez;e.tl=1.5*ez;e.la=Math.PI/2+.25;e.sw=0}
function skullLetGo(e){if(P.tongued===e){P.tongued=null;P.grabbed=false;P.eaten=null;P.z=0;P.inv=Math.max(P.inv,.8)}if(e.meal){e.meal.eaten=null;e.meal=null}if(e.st!=='dead'){e.st='retract';e.k=0;e.cd=3}}
function skullUpdate(dt){skullRubbleTick();for(const e of skulls){const T=t+(e.ph??(e.ph=Math.random()*6));
  if(e.studio){if(STUDIO&&STUDIO.pause)continue;skullStudio(e,dt,T);continue}
  e.flash-=dt;e.k+=dt;if(e.lag==null||e.lag<e.hp)e.lag=e.hp;else if(e.lag>e.hp){e.lagT=(e.lagT||0)-dt;if(e.lagT<=0)e.lag=Math.max(e.hp,e.lag-e.max*.3*dt)}/* the bar's drained chunk, behind its health */e.sw=Math.floor(T*2.5)&1;if(e.st==='dying'||e.st==='dead'){skullDeath(e,dt);continue}if(e.st!=='wind'&&e.st!=='swind'&&e.st!=='bwind'){e.lean=0;e.rear=Math.max(0,(e.rear||0)-dt*5)}skullGhouls(e,dt);
  const d=Math.hypot(P.x-e.x,P.y-e.y),face=a=>{let da=skWrap(a-e.yaw);e.yaw+=Math.sign(da)*Math.min(Math.abs(da),dt*(skullBlindTo(e,P.x,P.y)?.9:SK_TURN))},chomp=()=>{const c=(T*1.1)%1,was=e.lift;e.lift=c<.1?3:c<.2?7:c<.3?11:c<.45?14:c<.49?6:0;if(was>0&&!e.lift&&d<14)sfx('hchomp')};
  e.dir=skullDir(e.yaw);if(CRY&&CRY.dr&&state==='play'&&Math.random()<dt*3){const fx=Math.sin(e.yaw),fy=Math.cos(e.yaw);CRY.dr.push({x:e.x+fx*1.6+rnd(-.9,.9),y:e.y+fy*.5+.3,b:t})}/* its slime dripping into the water */
  /* never inside it: it shoves you out of its way */if(!P.tongued&&!skullGone(e))skullShove(e);
  for(const g of ghouls){if(g.eaten||g.st==='sunk'||g.st==='wait'||g.st==='die'||g.st==='hold')continue;const gd=Math.hypot(g.x-e.x,g.y-e.y),r=SK_BODY+.35;if(gd<r&&gd>0){const nx=e.x+(g.x-e.x)/gd*r,ny=e.y+(g.y-e.y)/gd*r;if(!isSolid(Math.floor(nx),Math.floor(ny))){g.x=nx;g.y=ny}}}
  if(skullHunt(e,dt,d))continue;
  if(!e.seen&&state==='play'&&!skCine&&deathT<=0&&skullWakes(e,d)){skCine={e,t:0,x0:camX,y0:camY};P.vx=P.vy=0;continue}
  if(!e.seen){e.lift=0;e.mv=0;e.yaw=0;e.dir=0;continue}/* asleep, it faces down the screen */
  if(e.st==='lurk'){/* come up far off, it waits there until your torch finds it again; then it roars and comes for you, charging first */e.mv=0;e.lift=0;if(state==='play'&&skullWakes(e,d)){e.st='roar';e.k=0;e.first=1;sfx('roar');sfx('hwake');shake=Math.max(shake,.6)}continue}
  if(!SK_FIGHT){face(Math.atan2(P.x-e.x,P.y-e.y));chomp();e.mv=0;
    if(d>3.6&&state==='play')e.mv=skullStep(e,P.x,P.y,SK_GLIDE*dt)/Math.max(dt,1e-3);continue}
  if(e.st==='stalk'){/* you in a side room: it can't follow; it reaches in after you a while, then dives */if(skRoomP()&&state==='play'){e.roomT=(e.roomT||0)+dt;if(e.roomT>SK_ROOMT&&!P.tongued&&e.hp>e.max*.25/* in its last quarter it waits at the door */){e.roomT=0;e.st='flee';e.k=SK_FLEE.scream;e.scr=0;sfx('hgroan');continue}}else e.roomT=0;
    face(Math.atan2(P.x-e.x,P.y-e.y));chomp();e.cd-=dt;
    e.mv=0;if(d>4.5&&state==='play')e.mv=skullStep(e,P.x,P.y,SK_GLIDE*(d>7?1.8:1)*dt/* far off, it surges after you: no outrunning it */)/Math.max(dt,1e-3);if(e.mv>.5)sfx('hglide');
    /* rarely, hurt, it feeds on one of its own */
    /* a ghoul in its way, or between it and you, it eats (and heals on it) */
    let meal=null;if(e.cd<=1.5)for(const g of ghouls){if(!/^(walk|wind|lunge|rec)$/.test(g.st)||g.eaten||g.gone)continue;const gd=Math.hypot(g.x-e.x,g.y-e.y);if(gd>SK_REACH||!sightClr(e.x,e.y,g.x,g.y))continue;
      const blk=gd<SK_BODY+1.4&&(P.x-e.x)*(g.x-e.x)+(P.y-e.y)*(g.y-e.y)>0,ux=(P.x-e.x)/(d||1),uy=(P.y-e.y)/(d||1),along=(g.x-e.x)*ux+(g.y-e.y)*uy,off=Math.abs((g.x-e.x)*uy-(g.y-e.y)*ux);
      if(blk||along>0&&along<d&&off<1.1){meal=g;break}}
    /* and, rarely, when hurt, it goes after one of its own anyway */
    if(!meal&&e.hp<e.max*.85&&Math.random()<dt*.025)for(const g of ghouls)if(g.st==='walk'&&!g.eaten&&Math.hypot(g.x-e.x,g.y-e.y)<SK_REACH&&sightClr(e.x,e.y,g.x,g.y)){meal=g;break}
    /* it lost you for a while and has you in sight again: it roars */const sees=sightClr(e.x,e.y,P.x,P.y);let back=false;if(!sees)e.lostT=(e.lostT||0)+dt;else{back=(e.lostT||0)>3;e.lostT=0}
    if(!meal&&(back||e.cd>.4&&Math.random()<dt*.08)){/* now and then it rears back and roars */e.st='roar';e.k=0;sfx('roar');sfx('hgroan');shake=Math.max(shake,.4)}
    else if(e.puke&&!P.tongued){e.puke=0;e.puked=(e.puked|0)+1;e.st='puke';e.k=0;e.pn=0;e.pN=SK_PUKE+Math.min(2,e.puked-1)*15;sfx('hgroan')}
    else if(meal){e.st='wind';e.k=0;e.tgt=meal;e.told=0}
    else if(e.first&&e.cd<=0&&sees&&state==='play'&&!P.fly){e.first=0;e.st='cwind';e.k=0;sfx('hgroan')}
    else if(e.cd<=0&&d>SK_BURP.min&&d<SK_BURP.max&&sees&&!P.tongued&&!P.fly&&state==='play'&&t-(e.burpT??=t-SK_BURP.cd+6)>SK_BURP.cd&&skullInCone(e,P.x,P.y,.45)&&t-(e.bTry||0)>1.5&&(e.bTry=t,Math.random()<.45)){/* a few tiles off, it may burp poison at you (skull-burp.js) */e.st='bwind';e.k=0;sfx('hgurgle')}
    else if(e.cd<=0&&d>3.5&&d<12&&sees&&!P.tongued&&!P.fly&&state==='play'&&skullInCone(e,P.x,P.y,.3)&&Math.random()<dt*(d>SK_REACH?2.6:1.1)){/* it charges you down */e.st='cwind';e.k=0;sfx('hgroan')}
    else if(e.cd<=0&&d<SK_REACH&&skullInCone(e,P.x,P.y)&&!P.tongued&&!P.gheld&&!P.fly&&state==='play'&&sightClr(e.x,e.y,P.x,P.y)){
      /* up close it mostly slaps you away with the tongue; further off it lashes to grab */if(d<SK_SLAPL+.6&&Math.random()<.65){e.st='swind';e.k=0;e.told=0;e.side=Math.random()<.5?1:-1}else{e.st='wind';e.k=0;e.tgt=null;e.told=0}}}
  else if(e.st==='swind'){face(Math.atan2(P.x-e.x,P.y-e.y));e.lift=Math.min(14,Math.round(e.k/.25*14));
    /* the tell: the tongue swung out to the side it will sweep from, quivering, the head rearing */if(!e.told){e.told=1;sfx('htell')}{const[mx,my]=skullMouth(e);e.la=Math.atan2(P.y-my,P.x-mx)-e.side*1.4+Math.sin(e.k*40)*.08}e.tl=Math.min(1.4,e.k*3);skullTellFx(e,dt);
    if(e.k>=SK_STELL&&!skullInCone(e,P.x,P.y)){if(e.k>1.6){e.st='stalk';e.k=0;e.lift=0;e.tl=0;e.told=0}}/* not in front of it yet: it holds the swing while it turns */
    else if(e.k>=SK_STELL){e.told=0;const[mx,my]=skullMouth(e);e.a0=Math.atan2(P.y-my,P.x-mx)-e.side*1.4;e.la=e.a0;e.tl=SK_SLAPL*.5;e.st='slap';e.tRec=0;e.k=0;e.hitP=0;sfx('hlash')}}
  else if(e.st==='slap'){/* the tongue swung flat across the water through where you stand */e.lift=14;const f=Math.min(1,e.k/.32);e.la=e.a0+e.side*2.8*f;e.tl=Math.min(SK_SLAPL,SK_SLAPL*(.5+f*1.5));const[mx,my]=skullMouth(e);
    if(!e.hitP&&state==='play'&&P.inv<=0&&!P.fly&&!P.tongued){const ex=Math.cos(e.la),ey=Math.sin(e.la),q=clamp((P.x-mx)*ex+(P.y-my)*ey,0,e.tl),cx=mx+ex*q,cy=my+ey*q;
      if(Math.hypot(P.x-cx,P.y-cy)<.8){e.hitP=1;/* flung the way the tongue swings, and away from it */const room=(x,y)=>{const l=Math.hypot(x,y)||1;x/=l;y/=l;let L=0;for(let s=.25;s<=4.5;s+=.25){if(isSolid(Math.floor(P.x+x*s),Math.floor(P.y+y*s)))break;L=s}return[x,y,L]},ax=(P.x-e.x)/(d||1),ay=(P.y-e.y)/(d||1);let fx,fy,L=-1;for(const[cx2,cy2]of[[-ey*e.side+ax*.6,ex*e.side+ay*.6],[-ey*e.side+ax*1.5,ex*e.side+ay*1.5],[ax,ay],[-ey*e.side,ex*e.side]]){const r=room(cx2,cy2);if(r[2]>L+.5){[fx,fy,L]=r}if(L>=3)break}
        if(P.gheld)grabLetGoAll();P.fly={x0:P.x,y0:P.y,x1:P.x+fx*Math.max(.3,L-.4),y1:P.y+fy*Math.max(.3,L-.4),t:0,T:.25+L*.04,h:.8+L*.08,z0:.2,dmg:SK_SLAP};sfx('hslap');shake=Math.max(shake,.4);hitstop=.05;burst(P.x,P.y-.4,8,'#8a3a3e',3)}}
    if(e.k>=.34){e.st='retract';e.k=0;e.cd=rnd(.6,1.2)}}
  else if(e.st==='wind'){const tg=e.tgt||P;face(Math.atan2(tg.x-e.x,tg.y-e.y));e.lift=Math.min(14,Math.round(e.k/.28*14));
    /* the tell: jaw wide, the head shuddering, the tongue tip writhing out over its lip toward you, a wet rattling hiss */if(!e.told){e.told=1;sfx('htell')}{const[mx,my]=skullMouth(e);e.la=skullConeLa(e,Math.atan2(tg.y-my,tg.x-mx))}e.tl=e.k<.2?0:Math.min(1.6,(e.k-.2)*4)*(.75+.25*Math.sin(e.k*30));e.la+=Math.sin(e.k*9)*.45/* swaying, tasting the air */;skullTellFx(e,dt);
    if(e.k>=SK_TELL&&!skullInCone(e,tg.x,tg.y)){if(e.k>1.6||e.tgt&&(e.tgt.gone||e.tgt.st==='die')){e.st='stalk';e.k=0;e.lift=0;e.tgt=null;e.tl=0;e.told=0;e.lean=0}}/* not in front of it yet: it holds the lash while it turns */
    else if(e.k>=SK_TELL){e.st='lash';e.k=0;e.tl=0;e.told=0;e.lean=0;const[mx,my]=skullMouth(e);e.la=skullConeLa(e,Math.atan2(tg.y-my,tg.x-mx)+(skullBlindTo(e,tg.x,tg.y)?(Math.random()<.5?-1:1)*rnd(.35,.7):0))/* blind that side, it lashes wide; never out of its face's way */;e.tRec=0;sfx('hlash')}}
  else if(e.st==='lash'){e.lift=14;if(!window.SK_LASH_HOLD)e.tl+=SK_LASH*dt;const[mx,my]=skullMouth(e),tx=mx+Math.cos(e.la)*e.tl,ty=my+Math.sin(e.la)*e.tl;
    if(e.tgt){const g=e.tgt;if(g.st==='die'||g.gone){e.st='retract';e.k=0}else if(Math.hypot(g.x-tx,g.y-ty)<.9){if(grabHolds(g))grabLetGo(g);g.eaten=e;e.meal=g;e.st='reel';e.k=0;sfx('squish')}}
    else if(Math.hypot(P.x-tx,P.y-ty)<.7&&P.inv<=0&&!P.fly&&!P.gheld&&state==='play'&&guardStops({x:mx,y:my})){/* the tongue slaps his shield and goes back */e.st='retract';e.k=0}
    else if(Math.hypot(P.x-tx,P.y-ty)<.7&&P.inv<=0&&!P.fly&&!P.gheld&&state==='play'){P.tongued=e;P.grabbed=true;P.vx=P.vy=0;P.ghN=0;P.ghA=null;e.st='reel';e.k=0;e.hurtR=0;sfx('squish');shake=Math.max(shake,.35);
      if(!skullUpdate.told){skullUpdate.told=1;showBanner('TONGUED','shake the stick to tear free','#c8d0a0')}}
    if(e.st==='lash'&&(e.tl>=SK_REACH||isSolid(Math.floor(tx),Math.floor(ty)))){e.st='retract';e.k=0;e.cd=rnd(.8,1.5)}}
  else if(e.st==='retract'){e.tl=Math.max(0,e.tl-SK_LASH*1.3*dt);e.lift=e.tl>0?14:0;if(e.tl<=0){e.st='stalk';e.k=0;e.cd=Math.max(e.cd||0,rnd(.8,1.5))}}
  else if(e.st==='reel'){e.lift=14;const[mx,my]=skullMouth(e);e.tl=Math.max(0,e.tl-SK_REEL*dt);const tx=mx+Math.cos(e.la)*e.tl,ty=my+Math.sin(e.la)*e.tl;
    if(e.meal){const g=e.meal;g.x=tx;g.y=ty;g.st='hold';if(e.tl<=.4){g.gone=1;g.eaten=null;e.meal=null;e.hp=Math.min(e.max,e.hp+e.max*.05);e.st='eat';e.k=0;e.food='ghoul';sfx('gulp');sfx('hchomp');showBanner('THE HEAD FEEDS','it heals on its own dead','#a8c890')}}
    else if(P.tongued===e){P.x=tx;P.y=ty;P.vx=P.vy=0;P.z=Math.min(.6,e.k*1.5);
      /* shake the stick to tear free, as from a ghoul's grab */const ix=P.inx||0,iy=P.iny||0,l=Math.hypot(ix,iy);if(l>.5){const a=Math.atan2(iy,ix);if(P.ghA==null)P.ghA=a;else{let dd=Math.abs(a-P.ghA);if(dd>Math.PI)dd=6.283-dd;if(dd>2){P.ghA=a;P.ghN=(P.ghN||0)+1;shake=Math.max(shake,.12);burst(P.x,P.y-.3,3,'#8a3a3e',2)}else if(dd>1.2)P.ghA=a}}
      if((P.ghN||0)>=SK_SHAKE||e.hurtR>=4/* burnt or cut hard enough, it lets go */){skullLetGo(e);sfx('free');burst(tx,ty-.4,10,'#8a3a3e',3)}
      else if(e.tl<=.4){P.eaten=e;e.st='eat';e.k=0;e.food='you';e.spitYaw=skullOpenYaw(e);sfx('gulp');shake=Math.max(shake,.4)}}
    else{e.st='retract';e.k=0}}
  else if(e.st==='eat'){/* shut on its mouthful: SK_CHOMPS chomps, then it spits you out */const n=Math.floor(e.k/.6),c=(e.k%.6)/.6;e.lift=c<.5?Math.round(c*2*9):Math.round((1-c)*2*9);
    if(e.food==='you'&&P.eaten!==e){e.st='rec';e.k=0;e.cd=4}/* it killed you */
    else if(e.food==='you'){if(e.spitYaw!=null){/* chewing, it turns to face the most open water, to spit you out into it */const da=skWrap(e.spitYaw-e.yaw);e.yaw+=Math.sign(da)*Math.min(Math.abs(da),dt*2.6);e.dir=skullDir(e.yaw)}const[mx,my]=skullMouth(e);P.x=mx;P.y=my;P.vx=P.vy=0;P.z=0;
      if(c<.08&&n!==e.lastBite&&n>0&&n<=SK_CHOMPS){e.lastBite=n;P.inv=0;P.shield=0;hurtPlayer(SK_BITE,0);sfx('hchomp');sfx('crack');shake=Math.max(shake,.45);hitstop=.06;burst(mx,my-.6,8,'#6a1a1e',3)}
      if(e.k>=SK_CHOMPS*.6+.3){/* spat out across the room, the way it faces, as far as there is floor */const fx=Math.sin(e.yaw),fy=Math.cos(e.yaw);let L=0;for(let s=1;s<=9;s+=.5){if(isSolid(Math.floor(mx+fx*s),Math.floor(my+fy*s)))break;L=s}
        const to=[mx+fx*Math.max(1,L-.6),my+fy*Math.max(1,L-.6)],dd=Math.hypot(to[0]-mx,to[1]-my);P.eaten=null;P.tongued=null;P.grabbed=false;P.fly={x0:mx,y0:my,x1:to[0],y1:to[1],t:0,T:.3+dd*.035,h:1.2+dd*.06,z0:1,dmg:SK_SPIT};P.inv=0;
        e.st='rec';e.k=0;e.lastBite=null;e.cd=2;e.tl=0;sfx('hspit');sfx('whoosh');shake=Math.max(shake,.3);burst(mx,my-.8,14,'#8a3a3e',4)}}
    else if(e.k>=SK_CHOMPS*.6){e.st='rec';e.k=0;e.cd=1}}
  else if(e.st==='bwind'){/* the burp's tell: jaw clamped, rearing and shuddering, a wet gurgle, poison bubbling at its lips */face(Math.atan2(P.x-e.x,P.y-e.y));e.lift=0;skullBurpTell(e,dt);if(e.k>=SK_BURP.tell){skullBurp(e);e.burpT=t;e.st='burp';e.k=0;e.lean=0}}
  else if(e.st==='burp'){/* jaw flung open on the belch, then shut */e.lift=e.k<.1?Math.round(e.k/.1*14):e.k<.5?14:Math.max(0,14-Math.round((e.k-.5)/.3*14));if(e.k>=.8){e.st='stalk';e.k=0;e.cd=rnd(.8,1.3)}}
  else if(e.st==='cwind'){/* rears back, jaw low, then comes */face(Math.atan2(P.x-e.x,P.y-e.y));e.lift=e.k<.5?3:0;if(e.k>=.55&&(skullInCone(e,P.x,P.y,.25)||e.k>2)){e.st='charge';e.k=0;e.cdx=Math.sin(e.yaw);e.cdy=Math.cos(e.yaw);e.hitP=0;sfx('roar');sfx('whoosh')}}
  else if(e.st==='charge'){e.lift=14-(Math.floor(e.k*16)&1)*2;let moved=0;const st=SK_CHG*dt,n=Math.ceil(st/.25);for(let i=0;i<n;i++){const nx=e.x+e.cdx*st/n,ny=e.y+e.cdy*st/n;skullSmash(nx,ny);if(!skullFree(nx,ny))break;e.x=nx;e.y=ny;moved+=st/n}
    e.mv=moved/Math.max(dt,1e-3);sfx('hglide');
    if(!e.hitP&&state==='play'&&P.inv<=0&&!P.fly&&!P.tongued&&Math.hypot(P.x-e.x,P.y-e.y)<SK_BODY+.6){e.hitP=1;const sx=-e.cdy,sy=e.cdx,sd=(P.x-e.x)*sx+(P.y-e.y)*sy>=0?1:-1;
      skullFling([[e.cdx+sx*sd*.5,e.cdy+sy*sd*.5],[e.cdx,e.cdy],[sx*sd,sy*sd],[e.cdx-sx*sd*.5,e.cdy-sy*sd*.5],[-sx*sd,-sy*sd]],5,SK_RAM);sfx('thud');sfx('hslap');shake=Math.max(shake,.6);hitstop=.07;burst(P.x,P.y-.4,10,'#8a3a3e',3)}
    if(moved<st*.5){/* into a wall: it reels, the crypt shakes and rubble drops from the vault into the water (for show: it hurts nothing) */sfx('thud');sfx('crack');sfx('rumble');shake=Math.max(shake,1);skullRubble(e);burst(e.x+e.cdx*SK_BODY,e.y+e.cdy*SK_BODY-.5,16,'#6a6082',4);e.st='rec';e.k=-.6;e.cd=rnd(1,1.6)}
    else if(e.k>=1.1){e.st='rec';e.k=0;e.cd=rnd(.8,1.3)}}
  else if(e.st==='puke'){/* at half health it heaves up a swarm of millipedes that spill out over the water */face(Math.atan2(P.x-e.x,P.y-e.y));e.lift=e.k<.5?Math.round(e.k/.5*14):14-(Math.floor(e.k*14)&1)*3;shake=Math.max(shake,.15);
    if(e.k>=.5&&e.pn<e.pN&&e.k>.5+e.pn*.012){const[mx,my,mz]=skullMouth(e);/* sprayed out all round it in a huge spray, several at a time */for(let q=0;q<6;q++){const a=Math.random()*6.283,r=rnd(2.5,8.5);let x1=mx+Math.cos(a)*r,y1=my+Math.sin(a)*r;for(let k=0;k<12&&isSolid(Math.floor(x1),Math.floor(y1));k++){x1=mx+(x1-mx)*.8;y1=my+(y1-my)*.8}skullSpawnLarva(mx,my,x1,y1,mz,e);e.pn++}sfx('hpuke');if(e.pn%6<2)sfx('hspit');burst(mx,my-.6,6,'#9a90b4',3)}
    if(e.k>=.5+e.pN*.012+.6){/* then it sinks under the water, to come up somewhere else; in its last quarter it stays up and fights */if(e.hp<=e.max*.25){e.st='stalk';e.k=0;e.cd=.8}else{e.st='flee';e.k=0;e.scr=1;sfx('roar');shake=Math.max(shake,.5)}}}
  else if(e.st==='flee')skullFlee(e,dt,face);
  else if(e.st==='sink'){e.lift=Math.max(0,e.lift-1);e.sk=Math.min(1,e.k/1.1);if(Math.random()<dt*14)burst(e.x+rnd(-2,2),e.y+rnd(-.3,.6),3,'#5a8a8a',3);if(e.k>=1.1){e.st='under';e.k=0;e.sk=1;e.tl=0;skullLetGo(e);e.st='under';e.to=skullSurfaceSpot(e);if(e.to){e.x=e.to[0];e.y=e.to[1]}/* gone: it comes up somewhere else in the crypt */}}
  else if(e.st==='under'){/* it glides under the water to where it will come up: only its wake shows */const to=e.to;if(to){const dx=to[0]-e.x,dy=to[1]-e.y,l=Math.hypot(dx,dy),st=Math.min(l,SK_GLIDE*2.2*dt);if(l>.05){e.x+=dx/l*st;e.y+=dy/l*st;e.mv=st/Math.max(dt,1e-3)}}if(e.k>=2.2){if(to){e.x=to[0];e.y=to[1]}e.st='rise';e.k=0;e.yaw=0;e.dir=0;if(d<14){sfx('roar');shake=Math.max(shake,.5)}}}
  else if(e.st==='rise'){e.sk=Math.max(0,1-e.k/.8);e.lift=e.k<.8?0:Math.min(14,Math.round((e.k-.8)/.2*14));if(Math.random()<dt*20)burst(e.x+rnd(-2,2),e.y+rnd(-.3,.6),3,'#5a8a8a',4);if(e.k>=1.3){e.st='lurk';e.k=0;e.sk=0;e.cd=.6;e.lift=0}}
  else if(e.st==='stun'){/* slumped, jaw hanging, tongue out on the water; a groggy sway */e.lift=6+(Math.floor(e.k*2)&1);e.tl=2.4+Math.sin(e.k*3)*.15;e.la=Math.atan2(Math.cos(e.yaw),Math.sin(e.yaw))+Math.sin(e.k*1.3)*.2;if(Math.random()<dt*.6)sfx('hgroan');if(e.k>=SK_STUNT){e.st='retract';e.k=0;e.cd=1;sfx('roar')}}
  else if(e.st==='roar'){face(Math.atan2(P.x-e.x,P.y-e.y));e.lift=e.k<.2?Math.round(e.k/.2*14):e.k<1.1?14-(Math.floor(t*18)&1):Math.max(0,Math.round((1.4-e.k)/.3*14));if(e.k>=1.4){e.st='stalk';e.k=0}}
  else if(e.st==='rec'){chomp();if(e.k>=.6){e.st='stalk';e.k=0}}}
  skulls=skulls.filter(e=>!e.gone)}
/* the studio's head: pinned, the chosen action looped (turning round and snapping, or facing you and snapping, or lashing its tongue at you) */
function skullStudio(e,dt,T){const S=STUDIO,a=S.anim||'idle';e.sw=Math.floor(T*2.5)&1;
  if(a==='tongue'){e.yaw=Math.atan2(P.x-e.x,P.y-e.y);e.dir=skullDir(e.yaw);e.k=(e.k||0)+dt;const c=e.k%2.6;const[mx,my]=skullMouth(e);e.la=Math.atan2(P.y-my,P.x-mx);const D=Math.hypot(P.x-mx,P.y-my);
    if(c<.5){e.st='wind';e.lift=Math.round(c/.5*14);e.tl=0}else if(c<.5+D/SK_LASH){e.st='lash';e.lift=14;e.tl=(c-.5)*SK_LASH}else if(c<1.9){e.st='reel';e.lift=14;e.tl=D;e.studioWrap=1}else{e.st='retract';e.studioWrap=0;e.lift=14;e.tl=Math.max(0,D-(c-1.9)*SK_LASH*1.3)}return}
  e.st='stalk';e.tl=0;if(!e.face)e.yaw=(e.yaw||0)+dt*2.2;else e.yaw=Math.atan2(P.x-e.x,P.y-e.y);e.dir=skullDir(e.yaw);
  const c=(T*1.1)%1;e.lift=c<.1?3:c<.2?7:c<.3?11:c<.45?14:c<.49?6:0}
/* the tongue: a thick wet rope of raw flesh from its mouth to the tip, rippling as it goes; holding someone, it is wound twice round them */
const SKT_ROT=['#8a8a3a','#5a6a2a']/* the rot blotches on its tongue */;
/* is its tongue out, and where its tip is (x, y, height) */
function skullTongueOut(e){return e.tl>0&&(e.st==='lash'||e.st==='reel'||e.st==='retract'||e.st==='slap'||e.st==='stun'||e.st==='dead'||e.st==='wind'||e.st==='swind')}
function skullTongueTip(e){const[mx,my]=skullMouth(e),held=e.st==='reel'&&(P.tongued===e||e.studioWrap);return[mx+Math.cos(e.la)*e.tl,my+Math.sin(e.la)*e.tl,held?.45+(P.z||0):e.st==='stun'||e.st==='dead'?.02:.35]}
function skullTongueDraw(e){if(!skullTongueOut(e))return;const limp=e.st==='dead';if(NESA&&!skullTongueDraw.k&&!skullTongueBack(e)/* facing away the head is drawn back over it, so it can't sit in the keep mask (that shows on top of everything) */){skullTongueDraw.k=1;try{nesKeep(()=>skullTongueDraw(e))}finally{skullTongueDraw.k=0}return}const u=Math.max(1,Math.round(TS/16)),[mx,my,mz]=skullMouth(e),[tx,ty,tz]=skullTongueTip(e),
    held=e.st==='reel'&&(P.tongued===e||e.studioWrap),S=v=>Math.round(v/u)*u,n=Math.max(4,Math.ceil(e.tl*TS/(u*2))),A0=skullMouthScr(e)||[X(mx),Y(my)-mz*TS],bx=X(tx),by=Y(ty)-tz*TS,px=-(by-A0[1]),py=bx-A0[0],pl=Math.hypot(px,py)||1;
  /* it starts back inside the mouth, darkening into the black of the throat, so it runs into the mouth rather than ending */
  const T0=A0.th||A0,n0=Math.max(2,Math.ceil(Math.hypot(T0[0]-A0[0],T0[1]-A0[1])/(u*2)))/* it comes up out of the back of the throat, over the floor of the mouth to the lips */,pts=[];for(let i=-n0;i<=n;i++){const f=i/n,fc=Math.max(0,f),g=i<0?-i/n0:0,w=Math.sin(fc*Math.PI)*(held?1.5:limp?1:3)*u*Math.sin(f*9-(limp?0:t*14)),x=A0[0]+(T0[0]-A0[0])*g+(bx-A0[0])*fc+px/pl*w,y=A0[1]+(T0[1]-A0[1])*g-Math.sin(g*Math.PI)*4*u/* arching up out of the throat and over the teeth */+(by-A0[1])*fc-Math.sin(fc*Math.PI)*.25*TS+py/pl*w;pts.push([x,y,(7-fc*3)*u*(1-g*.6),i,i<0?-g*.2:f])}
  /* lit like the head: by your torch (in sight) and the flames near it, darker a whole step at a time; past the light it is black, never glowing */
  const TR=['#000000','#06080e','#0a0e18','#141c30','#1e2a48','#2c3c66','#40568a','#6a7eaa','#8a9cc4'],TRi={};TR.forEach((c,i)=>TRi[c]=i);for(const[c,i]of[[SKT_ROT[0],5],[SKT_ROT[1],4]])TRi[c]=i;const sees=sightClr(P.x,P.y,e.x,e.y),wl=typeof worbLight==='function'?worbLight(e.x,e.y,e):null,wb=wl&&wl.base>-9?wl.base:-9;
  const lvAt=f=>{if(UNLIT)return 0;const x=mx+(tx-mx)*Math.max(0,f),y=my+(ty-my)*Math.max(0,f),I=sees?Math.max(0,1-Math.hypot(LX-x,LY-y)/9.5)*.5:0;return Math.max(wb,I>.22?0:I>.09?-1:I>.025?-2:-9)},LV=[];for(let q=0;q<=8;q++)LV.push(lvAt(q/8));
  const lc=(c,f)=>{const b=LV[Math.max(0,Math.min(8,Math.round(Math.max(0,f)*8)))];if(b<=-9)return'#000000';const i=TRi[c];return i==null?c:TR[Math.max(0,i+b*2)]};
  /* drawn as one smooth body, pixel by pixel: the centreline is a spline through the points, sampled finely; every pixel takes the
     nearest point of it and is shaded by where it sits across the tongue (lit along the top, a groove down the middle, dark along the
     underside), with a one-pixel black outline. It tapers from a fat root at the lips to a rounded tip. */
  /* the rim: from your flame (where it reaches) */const RIM=(()=>{if(UNLIT||!sees)return null;const cx=(mx+tx)/2,cy=(my+ty)/2,I=Math.max(0,1-Math.hypot(LX-cx,LY-cy)/7.5);return I>.08?[X(LX),Y(LY)-.6*TS,I]:null})();
  ctx.save();const CR=(p0,p1,p2,p3,q)=>.5*((2*p1)+(-p0+p2)*q+(2*p0-5*p1+4*p2-p3)*q*q+(-p0+3*p1-3*p2+p3)*q*q*q),C=[],N=pts.length;
  for(let i=0;i<N-1;i++){const P0=pts[Math.max(0,i-1)],P1=pts[i],P2=pts[i+1],P3=pts[Math.min(N-1,i+2)],L=Math.hypot(P2[0]-P1[0],P2[1]-P1[1]),m=Math.max(1,Math.ceil(L/(u*.5)));
    for(let k=0;k<m;k++){const q=k/m;C.push([CR(P0[0],P1[0],P2[0],P3[0],q),CR(P0[1],P1[1],P2[1],P3[1],q),P1[4]+(P2[4]-P1[4])*q])}}
  {const Z=pts[N-1];C.push([Z[0],Z[1],Z[4]])}
  const rad=f=>f<0?u*(9-(-f/.2)*3.5):u*Math.max(2.5,9-3.2*Math.pow(f,1.1)-(f>.9?Math.pow((f-.9)/.1,2)*3.3:0))/* fat at the lips, tapering, rounded off at the tip */;
  const G=new Map();for(let i=0;i<C.length;i++){const[cx,cy,f]=C[i],A=C[Math.max(0,i-1)],B=C[Math.min(C.length-1,i+1)];let tx2=B[0]-A[0],ty2=B[1]-A[1];const tl2=Math.hypot(tx2,ty2)||1;tx2/=tl2;ty2/=tl2;
    let nx=-ty2,ny=tx2;if(ny>0||(ny===0&&nx>0)){nx=-nx;ny=-ny}/* the normal that points up the screen: the lit side */const r=rad(f),R2=r+u,ix0=Math.floor((cx-R2)/u),ix1=Math.ceil((cx+R2)/u),iy0=Math.floor((cy-R2)/u),iy1=Math.ceil((cy+R2)/u);
    for(let iy=iy0;iy<=iy1;iy++)for(let ix=ix0;ix<=ix1;ix++){const qx=(ix+.5)*u-cx,qy=(iy+.5)*u-cy,d=Math.hypot(qx,qy);if(d>R2)continue;const k=ix+','+iy,o=G.get(k),dr=d/r;if(o&&o.dr<=dr)continue;G.set(k,{ix,iy,dr,o:(qx*nx+qy*ny)/r,f,i,qx,qy})}}
  for(const g of G.values()){let c;if(g.dr>1)c='#000000';else{const o=g.o,f=g.f;
      c=o>.62?'#40568a':o>.18?'#2c3c66':o>-.12?(f>.08&&f<.9?'#141c30':'#1e2a48')/* the groove down its middle */:o>-.6?'#1e2a48':'#141c30';
      if(f>.06&&g.dr<.92){/* speckled and foul: pale bumps, dark pits and sickly yellow-green blotches all over it, fixed to its skin */const a=Math.floor(g.i/3),b=Math.round(o*3),h=((a*73856093)^(b*19349663)^(a*b*83492791))>>>0,hv=(h%1000)/1000;
        if(hv<.16)c=o>-.2?'#6a7eaa':'#40568a';else if(hv<.27)c='#06080e';else if(hv<.36&&o>-.6)c=SKT_ROT[(h>>10)&1]}
      if(o>.45&&o<.75&&f>.1&&((g.i+Math.floor(t*20))%23===0))c='#8a9cc4'/* a wet glint sliding along it */;
      if(f<.12){const i2=TRi[c],dk=f<0?Math.round(2+(-f/.2)*4):1;c=TR[Math.max(0,i2-dk)]}/* back in the mouth: into the dark of the throat */c=SHB.on&&c==='#141c30'/* its underside and groove: shading.js */?'#000000':lc(c,f)}
    if(RIM&&g.dr<=1&&g.dr>.74&&g.f>.04&&c!=='#000000'){/* the warm rim: the edge that faces your flame catches it, like the head's own rim */const ql=Math.hypot(g.qx,g.qy)||1,lx=RIM[0]-g.ix*u,ly=RIM[1]-g.iy*u,ll=Math.hypot(lx,ly)||1,dt2=(g.qx*lx+g.qy*ly)/(ql*ll);
      if(dt2>.45)c=RIM[2]>.3&&dt2>.75?'#d08a52':'#8a4e30'}
    ctx.fillStyle=c;ctx.fillRect(g.ix*u,g.iy*u,u,u)}
  /* strings of slime hanging from its underside */
  for(const[x,y,r,i,f]of pts)if(f>.15&&f<.9&&i%5===2){const L=Math.round((2+((i*37+Math.floor(t*3))%5))*u),hx=S(x+((i*13)%3-1)*u),hy=S(y+rad(f));ctx.fillStyle=lc('#1e2a48',f);ctx.fillRect(hx,hy,u,L);ctx.fillStyle=lc('#2c3c66',f);ctx.fillRect(hx,hy+L,u,u)}
  /* slime dripping off it into the water */if(CRY&&CRY.dr&&state==='play'&&Math.random()<.25){const f=.2+Math.random()*.8;CRY.dr.push({x:mx+(tx-mx)*f,y:my+(ty-my)*f+.2,b:t})}
  if(held){/* wound round him: two coils across his body, and the tip tucked in */const cx=X(tx),cy=Y(ty)-(P.z||0)*TS;for(const[h,ww]of[[8,9],[15,8]]){const yy=cy-h*u;ctx.fillStyle='#140c0e';ctx.fillRect(S(cx-ww*u-u),S(yy-2*u),S(2*ww*u+2*u),S(5*u));ctx.fillStyle='#46202a';ctx.fillRect(S(cx-ww*u),S(yy-u),S(2*ww*u),S(3*u));ctx.fillStyle='#6a2a30';ctx.fillRect(S(cx-ww*u+u),S(yy-2*u),S(2*ww*u-2*u),u)}}
  ctx.restore()}

/* the crypt's little water striders (owner, Dec 11): harmless, just a little life on the water. The forest's small ones (stridDraw), scattered
   over the scum: they rest, row off in bursts and glide to a stop, and bolt away when you wade close */
let skBugs=[];
function skBugPlace(per){skBugs=[];if(!CRY)return;const n=Math.round(CRY.d.reduce((a,v)=>a+(v?1:0),0)/(per||150))/* per: tiles of water to a strider (the abbey's flood outside is a pond: thick with them) */;for(let q=0,tr=0;q<n&&tr<n*40;tr++){const x=4+Math.random()*(W-8),y=4+Math.random()*(H-8);
    if(!CRY.d[Math.floor(x)+Math.floor(y)*W]||isSolid(Math.floor(x),Math.floor(y))||Math.hypot(x-P.x,y-P.y)<6||skBugs.some(b=>Math.hypot(b.x-x,b.y-y)<2.5))continue;skBugs.push({x,y,h:Math.random()*6.283,vx:0,vy:0,T:Math.random()*3,ph:9,rg:[]});q++}}
function skBugUpdate(dt){if(!skBugs.length||state!=='play')return;const ok=(x,y)=>!isSolid(Math.floor(x),Math.floor(y))&&CRY&&CRY.d[Math.floor(x)+Math.floor(y)*W];
  for(const S of skBugs){S.T-=dt;S.ph+=dt;const dp=Math.hypot(S.x-P.x,S.y-P.y),away=dp<2.6;if(away&&S.T>.12&&S.ph>.35)S.T=0;
    if(S.T<=0){const want=away?Math.atan2(S.y-P.y,S.x-P.x):S.h+(Math.random()-.5)*2.5,room=h=>{let d=0;while(d<3&&ok(S.x+Math.cos(h)*(d+.25),S.y+Math.sin(h)*(d+.25)))d+=.25;return d};let h=want,bs=-1e9;
      for(let i=0;i<12;i++){const hh=want+i/12*6.283+(Math.random()-.5)*.3,rm=room(hh),sc=Math.min(rm,2.5)*1.6+Math.cos(hh-want)*(away?1.4:.6)+Math.random()*.5-(rm<.8?6:0);if(sc>bs){bs=sc;h=hh}}
      const v=away?4+Math.random()*2:2+Math.random()*2.2;S.h=h;S.vx=Math.cos(h)*v;S.vy=Math.sin(h)*v;S.T=away?.35+Math.random()*.5:.8+Math.random()*2.4;S.ph=0;for(const sg of[-1,1])S.rg.push({x:S.x-Math.sin(h)*sg*.3,y:S.y+Math.cos(h)*sg*.3,b:t})}
    const nx=S.x+S.vx*dt,ny=S.y+S.vy*dt;if(ok(nx,ny)&&!skulls.some(e=>Math.hypot(e.x-nx,e.y-ny)<SK_BODY)){S.x=nx;S.y=ny}else{S.vx=S.vy=0;S.T=Math.min(S.T,.12+Math.random()*.15)}const k=Math.exp(-2.6*dt);S.vx*=k;S.vy*=k;for(let q=S.rg.length-1;q>=0;q--)if(t-S.rg[q].b>1)S.rg.splice(q,1)}}
function skBugQueue(vis){for(const S of skBugs)if(vis(S.x,S.y))draw.dq.push([depthRow(S.x,S.y)-.3,()=>skBugDraw(S),S.x,S.y])}
function skBugDraw(S){const u=Math.max(1,Math.round(TS/16)),gx=X(0),gy=Y(0),dT=Math.hypot(LX-S.x,LY-S.y),tc=sightClr(P.x,P.y,S.x,S.y)?Math.max(0,1-dT/9.5)*.5:0,lw=(typeof worbLight==='function'?worbLight(S.x,S.y,S):null),I=Math.max(tc,lw&&lw.base>-9?.1:0),
    b=UNLIT?0:I>.22?0:I>.09?-1:I>.025?-2:-9/* lit like the larvae: dark grey in your light, black past it (nothing glows) */;if(b<=-9)return;
  const dim=c=>{if(!b)return c;const v=parseInt(c.slice(1),16),f=b===-1?.65:.38;return'#'+[16,8,0].map(sh=>Math.round(((v>>sh)&255)*f).toString(16).padStart(2,'0')).join('')},
    px=(x,y,c)=>{ctx.fillStyle=dim(c==='#000000'?STRID_BODY:c)/* the striders' blue, not black: they have to show on the black water */;ctx.fillRect(gx+Math.round(x)*u,gy+Math.round(y)*u,u,u)},
    line=(x0,y0,x1,y1,c)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)px(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c)};
  const go=()=>{ctx.save();ctx.imageSmoothingEnabled=false;stridDraw(S,S.x*16,S.y*16,px,line,null);ctx.restore()};if(NESA)nesKeep(go);else go()/* nes: kept as drawn, so the grey stays grey */}

/* where it comes up: open water a few passages away, out of your sight if it can be, so it bursts out of a side passage */
/* where it comes up after a dive: somewhere you have not been yet (dark on the map), well away from you; if you have seen it all, the middle of the crypt */
function skullSurfaceSpot(e){let best=null,bs=-1e9,mid=null,md=1e9;const cx=W/2,cy=H/2;for(let q=0;q<1200;q++){const x=Math.floor(rnd(4,W-4))+.5,y=Math.floor(rnd(4,H-4))+.5,k=Math.floor(x)+Math.floor(y)*W,d=Math.hypot(x-P.x,y-P.y);if(!CRY.d[k]||!skullFree(x,y))continue;
  const dm=Math.hypot(x-cx,y-cy);if(dm<md){md=dm;mid=[x,y]}if(seenMap&&seenMap[k]||d<12)continue;const sc=d+Math.random()*6;if(sc>bs){bs=sc;best=[x,y]}}return best||mid}
/* left alone too long, it comes for you: SK_HUNT seconds in the crypt without finding it (SK_HUNT2 once it has dived or come once), then a far roar,
   the vault shudders, and it swims after you under the water, only its wake showing, a rumble every few seconds that grows as it nears; it comes up
   a few tiles off, where your torch reaches it */
const SK_HUNT=180,SK_HUNT2=90,SK_HUNTV=4.2/* tiles/s under the water */,SK_ROOMT=12/* you in a side room: how long it reaches in after you before it dives */;
/* the side room you are in, if any (its region), and where to wait for you: the junction outside its door */
function skRoomP(){const m=L1&&L1.rmMask,k=Math.floor(P.x)+Math.floor(P.y)*W;if(!m||!(m[k]>1))return null;return L1.regions.filter(r=>/^room/.test(r.id))[m[k]-2]||null}
function skullHuntSpot(e){const rr=skRoomP();if(rr){const o=rr.dout;return o&&skullFree(o[0],o[1])&&(Math.hypot(o[0]-e.x,o[1]-e.y)<9||e.k>30)?[o[0],o[1]]:null}/* you hid in a room: it comes up outside its door */let best=null,bd=1e9;for(let b=-8;b<=8;b++)for(let a=-8;a<=8;a++){const x=Math.floor(P.x)+a+.5,y=Math.floor(P.y)+b+.5,d=Math.hypot(x-P.x,y-P.y),k=Math.floor(x)+Math.floor(y)*W;
  if(d<4.5||d>7.2||k<0||k>=N||!CRY.d[k]||!skullFree(x,y)||!sightClr(x,y,P.x,P.y))continue;const v=Math.hypot(x-e.x,y-e.y);if(v<bd){bd=v;best=[x,y]}}return best}
function skullHunt(e,dt,d){if(!CRY)return false;
  if(!e.hunt){const idle=!e.seen&&e.st==='stalk'||e.st==='lurk';if(!idle||state!=='play'||skCine||deathT>0){if(!idle)e.huntT=0;return false}
    if(L1.abR&&L1.abR(P.x,P.y))return false;/* you're still in the abbey: it waits in its maze */e.huntT=(e.huntT||0)+dt;if(e.huntT<(e.seen||e.hunted?SK_HUNT2:SK_HUNT))return false;
    e.hunt=1;e.hunted=1;e.huntT=0;e.st='sink';e.k=0;e.rmb=2.5;sfxAt('roar',.35);sfx('rumble');shake=Math.max(shake,.5);skullRubble({x:P.x,y:P.y})/* grit off the vault round you */}
  if(state!=='play')return true;
  if(e.st==='sink'){e.lift=Math.max(0,(e.lift|0)-1);e.sk=Math.min(1,e.k/1.1);if(Math.random()<dt*14)burst(e.x+rnd(-2,2),e.y+rnd(-.3,.6),3,'#5a8a8a',3);if(e.k>=1.1){skullLetGo(e);e.st='under';e.k=0;e.sk=1;e.tl=0}}
  else if(e.st==='under'){e.mv=0;const rr=skRoomP(),gx=rr&&rr.dout?rr.dout[0]:P.x,gy=rr&&rr.dout?rr.dout[1]:P.y,rm=L1.rmMask;d=Math.hypot(gx-e.x,gy-e.y);if(d>(rr?.5:5.5)){const[dx,dy]=rr&&d<4?dirTo(e.x,e.y,gx,gy):steerH(e.x,e.y,P.x,P.y)/* along your trail (in a room, it leads to the door) */,s=Math.min(d,SK_HUNTV*dt);for(const[vx,vy]of[[dx,dy],[dx,0],[0,dy]]){const nx=e.x+vx*s,ny=e.y+vy*s,nk=Math.floor(nx)+Math.floor(ny)*W;if(!isSolid(Math.floor(nx),Math.floor(ny))&&!(rm&&rm[nk])){e.x=nx;e.y=ny;e.mv=SK_HUNTV;break}}}
    /* its wake: rings off the water over it */const k=Math.floor(e.x)+Math.floor(e.y)*W;e.wk=(e.wk||0)+dt;if(e.wk>.2&&CRY.d[k]){e.wk=0;(CRY.wr||(CRY.wr=[])).push({x:e.x+rnd(-.6,.6),y:e.y+.1,b:t,r0:20,v:12,L:40})}
    e.rmb-=dt;if(e.rmb<=0){const v=clamp(1-d/40,.15,1);e.rmb=rnd(2.5,4)*(d<15?.6:1);sfxAt('rumble',v);if(d<20)sfxAt('hglide',v);shake=Math.max(shake,.06+.3*v*v)}
    if((d<9||e.k>30)&&e.k>1){e.sp=(e.sp||0)-dt;if(e.sp<=0){e.sp=.4;const to=skullHuntSpot(e);if(to){e.x=to[0];e.y=to[1];e.yaw=Math.atan2(P.x-e.x,P.y-e.y);e.dir=skullDir(e.yaw);e.st='rise';e.k=0;sfx('roar');shake=Math.max(shake,.5)}}}}
  else if(e.st==='rise'){e.sk=Math.max(0,1-e.k/.8);e.lift=e.k<.8?0:Math.min(14,Math.round((e.k-.8)/.2*14));if(Math.random()<dt*20)burst(e.x+rnd(-2,2),e.y+rnd(-.3,.6),3,'#5a8a8a',4);
    if(e.k>=1.3){e.sk=0;e.lift=0;e.hunt=0;e.huntT=0;e.k=0;if(e.seen){e.st='roar';e.first=1;e.cd=.6;sfx('hwake')}else{e.st='stalk';if(!skCine&&deathT<=0)skCine={e,t:0,x0:camX,y0:camY}/* it has found you: the first sight of it plays, near or not */}}}
  else{e.hunt=0;return false}
  return true}
/* its dive (after it has heaved up its brood, or given up on you in a side room): it screams at you, turns its back on you and swims off,
   sinking slowly as it goes until only its wake shows; then it glides on under the water to come up somewhere else (skullSurfaceSpot) */
const SK_FLEE={scream:.7/* s, jaw wide */,turn:2.4/* rad/s */,swim:2.2/* tiles/s */,sink:2.6/* s from first moving off to gone */};
function skullFlee(e,dt,face){const F=SK_FLEE,away=Math.atan2(e.x-P.x,e.y-P.y);
  if(e.k<F.scream){/* the scream */face(Math.atan2(P.x-e.x,P.y-e.y));e.lift=14-(Math.floor(e.k*16)&1)*3;shake=Math.max(shake,.2);return}
  if(e.lift>0)e.lift=Math.max(0,e.lift-1);
  if(e.fy==null){/* which way it makes off: the longest open run of water with its back to you */let bs=-1e9;e.fy=away;for(let q=0;q<16;q++){const a=q*Math.PI/8,c=Math.cos(skWrap(a-away));if(c<.2)continue;let L=0;for(let r=.5;r<=12;r+=.5){if(!skullFree(e.x+Math.sin(a)*r,e.y+Math.cos(a)*r))break;L=r}const sc=L+4*c;if(sc>bs){bs=sc;e.fy=a}}}
  if(e.fk==null){/* turning its back on you */const da=skWrap(e.fy-e.yaw);e.yaw+=Math.sign(da)*Math.min(Math.abs(da),dt*F.turn);if(Math.abs(da)<.35||e.k>F.scream+2.2){e.fk=0;sfx('hgroan');sfx('hglide')}return}
  e.fk+=dt;const da=skWrap(e.fy-e.yaw);e.yaw+=Math.sign(da)*Math.min(Math.abs(da),dt*F.turn*.5);
  /* swims off the way it faces, sliding along a wall it meets */const st=F.swim*dt;let mv=0;for(const o of[0,.5,-.5,1,-1,1.5,-1.5]){const vx=Math.sin(e.yaw+o),vy=Math.cos(e.yaw+o),nx=e.x+vx*st,ny=e.y+vy*st;if(skullFree(nx,ny)){e.x=nx;e.y=ny;mv=F.swim;if(o)e.yaw+=Math.sign(o)*dt*F.turn*.5;break}}e.mv=mv;
  e.sk=Math.min(1,e.fk/F.sink);if(Math.random()<dt*10)burst(e.x+rnd(-2,2),e.y+rnd(-.3,.6),3,'#5a8a8a',3);
  const k=Math.floor(e.x)+Math.floor(e.y)*W;e.wk=(e.wk||0)+dt;if(e.wk>.4&&CRY&&CRY.d[k]){e.wk=0;(CRY.wr||(CRY.wr=[])).push({x:e.x+rnd(-.8,.8),y:e.y+.1,b:t,r0:20,v:12,L:40})}
  if(e.sk>=1){e.fk=e.fy=null;e.k=0;e.sk=1;e.tl=0;skullLetGo(e);e.st='under';e.to=skullSurfaceSpot(e)/* gone: it glides on under the water to come up somewhere else */}}
/* charging, it smashes any free-standing column in its way: the pier is gone, a burst of stone and a crack, the water open where it stood */
function skullSmash(x,y){const r=SK_BODY+.1;for(let b=Math.floor(y-r);b<=Math.floor(y+r);b++)for(let a=Math.floor(x-r);a<=Math.floor(x+r);a++){const k=a+b*W;if(k<0||k>=N||solid[k]!==7||!colAt||colAt[k]<0)continue;const S=L1C[colAt[k]];if(!S||!S.hall)continue;
  if(Math.hypot(x-clamp(x,a,a+1),y-clamp(y,b,b+1))>=r)continue;const cx=S.x+S.s/2,cy=S.y+S.s/2;for(let q=0;q<S.s*S.s;q++){const j=S.x+q%S.s+(S.y+((q/S.s)|0))*W;solid[j]=0;wallH[j]=0;colAt[j]=-1}S.x=-99;S.y=-99;
  sfx('crack');sfx('thud');shake=Math.max(shake,.7);hitstop=Math.max(hitstop,.05);burst(cx,cy-1,30,'#6a6082',6);burst(cx,cy-.4,18,'#3a3448',5);
  for(let q=0;q<14;q++){const an=Math.random()*6.283,sp=rnd(3,8);debris.push({x:cx,y:cy,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,z:rnd(.5,3),vz:rnd(4,9),life:rnd(.8,1.4),s:rnd(.1,.25),c:Math.random()<.5?'#4a4458':'#2a2634',spin:rnd(0,6)})}}}
let skRubQ=[];
function skullRubble(e){for(let q=0;q<16;q++){const x=e.x+rnd(-6,6),y=e.y+rnd(-4,5);if(isSolid(Math.floor(x),Math.floor(y)))continue;const z=rnd(9,16),T=Math.sqrt(2*z/20),dl=rnd(0,.7);
  skRubQ.push({at:t+dl,x,y,z,T});}}
function skullRubbleTick(){if(!skRubQ.length)return;for(const r of skRubQ){if(!r.go&&t>=r.at){r.go=1;debris.push({x:r.x,y:r.y,vx:0,vy:0,z:r.z,vz:0,life:r.T+.05,s:rnd(.12,.3),c:Math.random()<.5?'#4a4458':'#2a2634',spin:rnd(0,6)})}
  if(r.go&&!r.done&&t>=r.at+r.T){r.done=1;if(CRY&&CRY.dr)CRY.dr.push({x:r.x,y:r.y,b:t});burst(r.x,r.y,5,'#5a8a8a',2.5);if(Math.random()<.4)sfx('squish')}}skRubQ=skRubQ.filter(r=>!r.done)}
/* its larvae: fat white grubs, sprayed out of its mouth in a fan; they land in the water, swim at you in a swarm and bite.
   They live in the bug list (as a millipede's stats and hunting, so the flame, the sword and the bot treat them as any bug) and are drawn by drawLarva */
piece('larva',{kind:'bug',bug:'milli',label:'Larva (the monastery head\'s)',studio:[],nostudio:'only the monastery head brings them up, mid-fight',drawnBy:'drawLarva (src/creatures/undead/skull-chain.js)'});
function skullSpawnLarva(x0,y0,x1,y1,z0=0,e=null){spawnSmall.wetOk=1;const b=mites.length;spawnSmall('milli',x0,y0,null);spawnSmall.wetOk=0;const m=mites[b];if(!m)return;m.brood=1;m.larva=1;m.scout=false;m.sp*=1.6;m.hp=3;m.r=.16;
  m.x=x0;m.y=y0;m.h=Math.atan2(y1-y0,x1-x0);const L=Math.hypot(x1-x0,y1-y0);m.spr={x0,y0,x1,y1,z0,e,t:0,T:.35+L*.05,H:.8+L*.12}}
/* the flight out of its mouth, over the ordinary bug movement */
function skullLarvaTick(dt){for(const m of mites){if(!m.larva||m.dead||!m.spr)continue;const S=m.spr;S.t+=dt;const f=Math.min(1,S.t/S.T);m.x=S.x0+(S.x1-S.x0)*f;m.y=S.y0+(S.y1-S.y0)*f;m.z=(S.z0||0)*(1-f)+Math.sin(f*Math.PI)*S.H/* from the height of its mouth, up and out, down into the water */;m.vx=m.vy=0;
  if(f>=1){m.spr=null;m.z=0;if(CRY&&CRY.dr)CRY.dr.push({x:m.x,y:m.y,b:t});if(Math.random()<.3)sfx('squish')}}}
/* a larva: a segmented grub, its head end fattest, wriggling as it swims; lit like the ghouls (dark past your torch) */
function drawLarva(m){if(NESA&&!drawLarva.k){drawLarva.k=1;try{nesKeep(()=>drawLarva(m))}finally{drawLarva.k=0}return}/* nes: kept as drawn, the ghouls' lavender, like the head */const u=Math.max(1,Math.round(TS/16)),S=v=>Math.round(v/u)*u,dT=Math.hypot(LX-m.x,LY-m.y),tc=sightClr(P.x,P.y,m.x,m.y)?Math.max(0,1-dT/9.5)*.5:0,lw=(typeof worbLight==='function'?worbLight(m.x,m.y,m):null),I=Math.max(tc,lw&&lw.base>-9?.1:0),
    b=UNLIT?0:I>.22?0:I>.09?-1:I>.025?-2:-9,RP=['#4a4a52','#b4b4bc','#f4f4f8','#ffffff']/* white grubs: they read against the dark water */,col=st=>{const s=st+b;return s<0||b<=-9?'#000000':RP[Math.min(3,s)]},a=m.h||0,ca=Math.cos(a),sa=Math.sin(a),z=(m.z||0)*TS,ph=t*14+(m.ph||0),x0=X(m.x),y0=Y(m.y)-z;
  if(!m.spr){/* a ring on the water where it swims */ctx.fillStyle='rgba(150,170,190,.18)';ctx.fillRect(S(x0-5*u),S(y0+2*u),S(10*u),u)}
  const seg=[[0,3.4],[3.4,3.1],[6.4,2.6],[8.9,2],[10.7,1.3]];/* about half his width, a third of his height long *//* along the body from the head (px back), radius */
  /* each segment a round bump: rows of pixels, an outline, the top lit, the underside dark, a crease between bumps */
  const blob=(px,py,R,c,inset)=>{const n=Math.max(1,Math.round(R/u));for(let k=-n;k<=n;k++){const hw=Math.sqrt(Math.max(0,n*n-k*k))*u-inset;if(hw<=0)continue;ctx.fillStyle=typeof c==='function'?c(k/n):c;ctx.fillRect(S(px-hw),S(py+k*u*.8),S(2*hw)||u,Math.max(u,Math.ceil(u*.8)))}};
  const P2=seg.map(([d,r],i)=>{const w=Math.sin(ph-i*1.1)*1.2*(i/4);return[x0-ca*d*u-sa*w*u,y0-sa*d*u*.7+ca*w*u*.7,r*u]});
  for(let i=P2.length-1;i>=0;i--){const[px,py,R]=P2[i];blob(px,py,R+u,'#000000',0)}
  for(let i=P2.length-1;i>=0;i--){const[px,py,R]=P2[i];blob(px,py,R,b<=-9?'#000000':f=>f<-.45?col(2):f>.4?col(0):col(1),0);if(b>-9&&i<P2.length-1){/* the crease to the next */ctx.fillStyle=col(0);const[qx,qy]=P2[i+1],mx2=(px+qx)/2,my2=(py+qy)/2;ctx.fillRect(S(mx2),S(my2-R*.5),u,S(R))}}
  if(b>-9){/* its head end: a darker cap and two pinching mouthparts */const[hx,hy,HR]=P2[0];ctx.fillStyle=col(0);ctx.fillRect(S(hx+ca*HR*.55-u),S(hy-u),S(2*u),S(2*u));ctx.fillStyle='#000000';ctx.fillRect(S(hx+ca*(HR+u)),S(hy-u*1.5),u,u);ctx.fillRect(S(hx+ca*(HR+u)),S(hy+u*.5),u,u)}}
