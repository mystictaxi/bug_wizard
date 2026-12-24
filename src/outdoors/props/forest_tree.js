// FOREST TREE (simple, Dec 8): the forest's trees as one baked sprite each, drawn in a single lit pass (gProp: propTone + rimLight) so a wood of
// forty trees stays fast. The courtyard keeps its big wrung trees (gTreeArt0: swaying leaf clumps, moss beards, root slices, flame-lit bark).
// Same bark (GBARK) and leaves (GLEAF_F) as those, lit by the moon high in the north-west. An old trunk about 2.4 m through (2 tiles, 32 art px),
// round (its foot a circle at real depth), bark furrows running up it with a slow twist, buttress roots flaring out over the footprint the
// forest marks solid (5 tiles), no boughs (they got in the way: owner, Dec 8), moss on what faces the sky, grime rising from the ground.
// The trunk rises as tall as the tallest columns and fades out at the top (owner, Dec 8). No sway, no beards, no flame pass.
const GTREE_S=new Map();
const GFUNG=[[30,20,16],[78,52,36],[139,88,50],[188,118,60]];/* shelf fungus: the nests' umber-to-orange steps */
/* the shelf fungus sprite, growing out to the right from the bark (column 0-1 sit on the trunk's edge): 1 gill shadow, 2 front edge, 3 top, 4 lit lip */
const GSHROOM=[
'..34444....',
'.3333344...',
'333333334..',
'3333333334.',
'22222222222',
'.222222222.',
'..1111111..',
'...........',
'...34443...',
'..3333344..',
'.333333334.',
'2222222222.',
'.22222222..',
'..111111...',
'...........',
'..3443.....',
'.333334....',
'2222222....',
'.11111.....'],GSHV={'1':.05,'2':.34,'3':.62,'4':.86};
/* which of the wood's trunks carry fungus: about a quarter of the interior ones (owner, Dec 9: not on every tree) (not the edge wall's, not the south stumps), the same in the art and the spores */
const gShroomy=T=>!T.lo&&T.lx==null&&((Math.imul((T.x*73856093)^(T.y*19349663),0x5bd1e995)>>>20)%100)<25;/* by its place: the wood shares 16 seeds */
// Dec 9 (owner: "so they don't just feel like columns"): no two alike. Sixteen trunks in the wood (T.v), every one leaning a little and bending
// as it rises, thinning upward, its sides wobbling with burls; knots (dark holes with a lit lower lip) and a long bark scar showing the paler wood.
// Sizes mixed, young (about 1 tile through) to old (2.5); two in each eight are odd: a dead snag broken off 3-5 tiles up (splintered, its top a
// ring-marked disc at real depth round a rotten hollow, a stub or two of limb) and a trunk forking in two. Bare limbs only from 3.5 tiles up,
// well above the wizard, forking once and fading out with the trunk.
function gTreeSimple(T){if(T.pine)return bogPine(T);const key='s'+(T.ck||T.sd)+(T.cut?'c'+T.cut:'')+(T.lo?'l'+T.lo:'')+(T.dt?'d':'')+(gShroomy(T)?'m'+T.x+','+T.y:'');if(GTREE_S.has(key))return T.art=GTREE_S.get(key);
  const rn=gRng(T.sd^0x5bd1),W0=16*8,tH=16*9,rD=16*2+4,H0=tH+rD,cx=W0/2,ay=tH,N=W0*H0,c=document.createElement('canvas');c.width=W0;c.height=H0;
  const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,Z=new Float32Array(N).fill(-1e9),V=new Float32Array(N),K=new Uint8Array(N),MS=new Uint8Array(N);
  const RT=new Uint8Array(N);let inRoot=0;/* which pixels are root: no torch rim on them (owner, Dec 9) */const put=(x,y,dep,v,k,ms)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;if(dep<=Z[q])return;Z[q]=dep;V[q]=v;K[q]=k;MS[q]=ms?1:0;RT[q]=inRoot};
  const vi=(T.v!=null?T.v:Math.floor(rn()*16))&15,kind=T.cut?'cut'/* a stump to sit on (src/outdoors/seats.js): the trunk sawn off T.cut px up */:T.lo?'snag':T.dt?(((T.sd>>>3)&1)?'snag':'dtop'):vi%8===3?'snag':vi%8===6?'fork':'tree',dead=kind==='snag',dq=T.cut?.5:1/* how deep its rounds are drawn against their width: a stump's sawn top is seen, so it is the outdoors' half-depth oval (as a snapped column's), never a circle from straight overhead */;
  /* T.dt (owner, Dec 9: "dead trees at the top with a few branches, can look broken at the top"; the fade didn't read in the dark): the wood's own trees
     end deliberately, half broken off high up (a tall snag, splintered), half tapering to a dead point with a few bare limbs, some snapped short; no fade */
  const Lx=-.38,Lz=.72,r0=[18,10,14,13,20,8,15,12][vi%8]+rn()*2,tw=(rn()<.5?-1:1)*(.6+rn()*.4),ph=rn()*6,lob=5+Math.floor(rn()*2);
  const ln=(rn()<.5?-1:1)*(3+rn()*(r0<12?10:7)),bend=(rn()-.5)*7,pL=rn()*6,pR=rn()*6;
  const burls=[];for(let i=0,n=1+Math.floor(rn()*3);i<n;i++)burls.push({h:12+rn()*70,s:rn()<.5?-1:1,a:2+rn()*(r0>12?4:2)});
  const wob=(h,p)=>.07*Math.sin(h*.08+p)+.045*Math.sin(h*.21+p*2.3);
  const burl=(h,s)=>{let b=0;for(const B of burls)if(B.s===s)b+=B.a*Math.exp(-(((h-B.h)/(B.a*1.6+2))**2));return b};
  const mainR=h=>(kind==='dtop'?Math.max(.12,1-Math.pow(Math.max(0,h)/Ht,2.2)):1)*r0*(1-.3*Math.min(1,h/ay))*(1+.06*Math.sin(h*.05+ph))+Math.exp(-Math.max(0,h)/10)*r0*.55;
  const mainC=h=>ln*Math.pow(Math.max(0,h)/ay,1.4)+bend*Math.sin(Math.min(1,Math.max(0,h)/ay)*Math.PI);
  const marks=()=>{const kn=[],sc=[];for(let i=0,n=2+Math.floor(rn()*3);i<n;i++)kn.push({u:(rn()-.5)*2.4,h:14+rn()*80,s:1.4+rn()*1.4});
    if(rn()<.6||dead)sc.push({u:(rn()-.5)*1.6,h1:6+rn()*20,h2:34+rn()*40,w:.18+rn()*.12});return{kn,sc}};
  const stems=[],Hs=T.lo?T.lo+rn()*6:T.dt?74+rn()*36:52+rn()*28,Ht=88+rn()*30/* dtop: where the dead point ends */,/* T.lo: a stump broken off low, the forest's south wall (owner, Dec 9) */hf=26+rn()*16;
  stems.push({h0:0,top:kind==='snag'?(u=>Hs+Math.pow(Math.max(0,Math.sin(u*2.6+ph)),3)*14+Math.max(0,Math.sin(u*7+pL))*4):kind==='fork'?()=>hf+8:kind==='dtop'?(u=>Ht-Math.abs(u)*2):kind==='cut'?()=>T.cut:()=>1e9,
    c:mainC,rl:h=>mainR(h)*(1+wob(h,pL))+burl(h,-1),rr:h=>mainR(h)*(1+wob(h,pR))+burl(h,1),zd:0,...marks()});
  if(kind==='fork'){const c0=mainC(hf),rf=mainR(hf)*.7;for(const d of[-1,1]){const sp=13+rn()*7,ld=ln*.5+(rn()-.5)*4;
    stems.push({h0:hf-4,top:()=>1e9,c:h=>c0+d*sp*(1-Math.exp(-Math.max(0,h-hf)/22))+ld*Math.max(0,h-hf)/ay,rl:h=>rf*(1-.25*Math.max(0,h-hf)/ay)*(1+wob(h,pL+d)),rr:h=>rf*(1-.25*Math.max(0,h-hf)/ay)*(1+wob(h,pR+d)),zd:d*3,d,kn:[],sc:[]})}}
  // the trunk(s): each row a circle at real depth round a centre that leans and bends with height, so the front of the foot curves down toward you
  for(const S of stems){const r0m=Math.max(S.rl(0),S.rr(0),S.rl(ay*.5),S.rr(ay*.5))+2;
    for(let y=0;y<H0;y++){const hp=Math.max(0,ay-y);if(hp<S.h0-r0m)continue;const cc=cx+S.c(hp),rl=S.rl(hp),rr=S.rr(hp);
      for(let px=Math.floor(cc-rl)-1;px<=Math.ceil(cc+rr)+1;px++){const dx=px-cc,rE=dx<0?rl:rr,nx=dx/rE;if(Math.abs(nx)>1)continue;
        const nz=Math.sqrt(1-nx*nx),fy=ay+nz*rE*dq,hgt=fy-y,u=Math.asin(nx);if(hgt<S.h0||hgt>S.top(u))continue;
        const fl=S.h0?0:Math.exp(-hgt/10),fur=((u*lob*1.6+hgt*.045*tw+Math.sin(hgt*.11+u*3+ph)*.35)%1+1)%1;
        let v=Math.max(0,Lx*nx+Lz*nz*.9)*.95+.12-(fur<.2?.42:fur<.32?.16:0)-fl*.12+(dead?.06:0),k=1;
        for(const B of burls)if((B.s<0?dx<0:dx>0)&&Math.abs(hgt-B.h)<B.a*2)v-=.08*Math.cos((hgt-B.h)/(B.a*2)*Math.PI/2);/* a burl's swelling, shadowed under */
        for(const Sc of S.sc){const du=(u-Sc.u)/Sc.w,t=(hgt-Sc.h1)/(Sc.h2-Sc.h1);if(t<0||t>1)continue;const e=Math.abs(du)/Math.sin(t*Math.PI);
          if(e<.8){k=3;v=Math.max(0,Lx*nx+Lz*nz*.9)*.6+.3-(((u*rE*.9)%2+2)%2<.6?.15:0)}else if(e<1.15)v=-1}/* bark torn away: pale grained wood inside a dark rolled lip */
        for(const Kn of S.kn){const d=Math.hypot((u-Kn.u)*rE,(hgt-Kn.h)*1.2)/Kn.s;if(d<.7)v=-1;else if(d<1.25)v+=hgt<Kn.h?.22:-.2}
        if(kind==='snag'&&!T.lo){const tp=S.top(u);if(hgt>tp-4){k=3;v=Math.max(v,.35)+(hgt>tp-1.5?.1:0)}/* splintered: pale torn wood at the break */
          const cu=Math.sin(hgt*.23+ph)*.12+(hgt%7<3.5?.05:-.05);if(hgt>Hs-34&&hgt<tp-1&&Math.abs(u-.15-cu)<.07)v=Math.min(v,.02)/* a crack down from the break, zigzagging */}
        put(px,y,fy+S.zd,v,k,!dead&&k===1&&nz>.35&&nx<.1&&Math.sin(hgt*.21+u*4+ph)>.82&&hgt>12)}}}
  // a snag's broken top: NO cut disc, NO hollow (owner, Dec 9: "I don't want holes in the tops of trees"): the jagged splintered silhouette alone,
  // pale torn wood along it, and a crack running down the trunk from the break (in the trunk loop above)
  if(kind==='cut'){/* the sawn top: the pale wood's flat round, rings round its heart, the bark standing as a dark rim */const S=stems[0],h=T.cut,rl=S.rl(h),rr=S.rr(h),ccx=cx+S.c(h);for(let dy=-rr-rl;dy<=rr+rl;dy+=.5)for(let dx=-rl;dx<=rr;dx+=.5){const l=Math.hypot(dx,dy)||1,d=l/((rl+rr)/2+(rr-rl)/2*dx/l);if(d>1)continue;
    const w=d+.05*Math.sin(Math.atan2(dy,dx)*3+ph);put(ccx+dx,ay-h+dy*dq,ay+dy*dq+.6,d>.87?.22:.62-(((w*3.6)%1)<.3?.24:0)-(d<.12?.2:0)+(dx+dy<0?.06:0),d>.87?1:3,0)}}
  if(0){const rs=mainR(Hs),ccx=cx+mainC(Hs),cy=ay-Hs;for(let dy=-rs;dy<=rs;dy+=.5)for(let dx=-rs;dx<=rs;dx+=.5){const d=Math.hypot(dx,dy)/rs;if(d>1)continue;
    const v=d<.42?-1:.58-((d*4.5)%1<.28?.2:0)-(1-d)*.08+(dx<0&&dy<0?.06:0);put(ccx+dx,cy+dy,ay+dy,v,3,0)}}
  // limbs: bare, from the top third only (snags: a stub or two, lower), reaching up and out, tapering, forking once
  const limb=(x,h,zd,a,len,w0,fk)=>{const steps=Math.ceil(len*2),fi=fk?Math.floor(steps*(.4+rn()*.25)):-1,fa=a+(rn()<.5?-1:1)*(.45+rn()*.35);
    for(let i=0;i<=steps;i++){const t=i/steps,w=w0*(1-t*.75)+.35;
      for(let oy=-w;oy<=w;oy+=.5)for(let ox=-w;ox<=w;ox+=.5){const d2=(ox*ox+oy*oy)/(w*w);if(d2>1)continue;const nz=Math.sqrt(1-d2),v=Math.max(0,Lx*ox/w+Lz*nz*.9-.35*oy/w)*.9+.08+(dead?.06:0);put(cx+x+ox,ay-h+oy,ay+zd+nz*w,v,1,0)}
      if(i===fi)limb(x,h,zd,fa,len*(1-t)*.75,w*.8,false);x+=Math.sin(a)*.5;h+=Math.cos(a)*.5;a*=.993}};
  if(kind==='dtop'){/* a few bare limbs high up, reaching out and up; one or two snapped short */const n=3+Math.floor(rn()*2);let s=rn()<.5?-1:1;for(let i=0;i<n;i++,s=-s){const h=Ht*(.5+.4*(i+rn()*.5)/n),sn=rn()<.35;limb(mainC(h)+s*mainR(h)*.4,h,(rn()-.5)*r0,s*(.45+rn()*.5),sn?4+rn()*4:16+rn()*14,Math.min(3.5,1.2+mainR(h)*.3),!sn)}}
  else if(dead){for(let i=0,n=T.dt?2:1+Math.floor(rn()*2);i<n;i++){const h=T.dt?Hs*(.55+.3*i)-rn()*8:26+rn()*(Hs-36),s=i%2?-1:1,lg=T.dt&&i===0;limb(mainC(h)+s*mainR(h)*.5,h,(rn()-.5)*r0,s*(lg?.6+rn()*.4:.9+rn()*.4),lg?12+rn()*8:4+rn()*5,2.2+rn()*1.2,lg)}}/* broken dead trees (T.dt): one real limb, forking, and a snapped stub */
  else if(kind!=='cut')for(const S of stems.slice(kind==='fork'?1:0)){const n=kind==='fork'?2:r0<11?2:3+Math.floor(rn()*2);let s=S.d||(rn()<.5?-1:1);
    for(let i=0;i<n;i++,s=-s){const h=Math.max(S.h0+16,ay*(.42+.36*(i+rn()*.6)/n)),rw=s<0?S.rl(h):S.rr(h);limb(S.c(h)+s*rw*.3,h,(rn()-.5)*rw*1.4,s*(.5+rn()*.45),22+rn()*18,Math.min(4.5,1.5+rw*.3),true)}}
  // buttress roots: tapering ridges running out over the ground, the front ones toward you, each lit on its top and the moon's side
  inRoot=1;for(let q=0;q<lob;q++){const a=-.4+q/(lob-1)*(Math.PI+.8)+(rn()-.5)*.35,L=r0*(.9+rn()*.8),ca=Math.cos(a),sa=Math.sin(a);
    for(let s=0;s<L;s+=.5){const f=s/L,rr=r0*.95+s,px=cx+ca*rr,py=ay+sa*rr*dq,h=(1-f)*(1-f)*r0*.75+1,w=(1-f)*5+1.5;
      for(let o=-w;o<=w;o+=.5){const ox=-sa*o,oy=ca*o*dq,nn=o/w;for(let z=0;z<=h;z+=1){const up=z/h,v=Math.max(0,Lx*(-sa*nn)+Lz*(1-Math.abs(nn))*.7+up*.3)*.85+.1+(dead?.06:0);put(px+ox,py+oy-z,py+oy+z*.01,v,1,!dead&&up>.7&&rn()<.25)}}}}inRoot=0;
  // shelf fungus (owner, Dec 9: "orange mushrooms growing on the sides of tree trunks", the wood is toxic): on about a quarter of the wood's own trunks, one
  // sprite (GSHROOM: three brackets stacked, each a shelf out of the bark, its top at real depth with a paler lip, a dark gill line under it), on one
  // side only, mirrored for the left. In the nests' muted umber-to-orange ramp, never fire bright; lit and rimmed with the trunk (gProp)
  if(gShroomy(T)&&kind!=='dtop'&&kind!=='cut'){const fr=gRng((T.x*7919+T.y*104729)^0x3f1a7),sd=fr()<.5?-1:1,h=8+fr()*20,S=stems[0];
    if(h+GSHROOM.length<S.top(sd*1.4)-2){const y0=ay-h-GSHROOM.length;/* one cluster, one side only (owner, Dec 9) */
      GSHROOM.forEach((row,r)=>{const hr=h+GSHROOM.length-1-r,yy=Math.round(y0+r),c0=Math.round(cx+S.c(hr));let vx=c0;for(let x=c0;x>=0&&x<W0;x+=sd){const q=x+yy*W0;if(K[q]&&V[q]>=.12)vx=x;else if(!K[q])break}const ex=vx-sd*(sd>0?5:2);/* each row set against the bark you can see (sunk deeper on the shadowed east side) at its own height (the side away from the moon is black, so the true edge would leave it floating) */for(let c=0;c<row.length;c++){const v=GSHV[row[c]];if(v!=null)put(ex+sd*c,y0+r,ay+60,v,4,0)}})}}
  // colour: bark by light (stepped, a few specks of wear), exposed wood a step paler, moss in the green family; grime near the ground
  for(let q=0;q<N;q++){if(!K[q])continue;const y=(q/W0)|0,o=q*4;let col;
    let v=V[q];if(y>ay-14)v-=(y-(ay-14))/14*.18;const n=((q*2654435761)>>>0)%97/97;v+=(n-.5)*.08;
    if(K[q]===4)col=GFUNG[v<.12?0:v<.4?1:v<.7?2:3];
    else if(MS[q]&&v>.25)col=GHM[Math.max(0,Math.min(4,Math.round(1+v*3)))].match(/\w\w/g).map(h=>parseInt(h,16));
    else{const i=v<.1?-1:Math.max(0,Math.min(5,Math.floor(v*6)+(K[q]===3?1:0)));col=i<0?[8,8,16]:GBARK[i]}
    D[o]=col[0];D[o+1]=col[1];D[o+2]=col[2];D[o+3]=255}
  g.putImageData(id,0,0);
  // up the trunk it fades into the dark, like the big trees whose crowns are out of sight
  if(!T.dt){const fy=ay-88;/* as tall as the tallest columns (8.6 tiles): solid to 5.5 tiles up, then fading out by 8.6, like a column's faded top; no see-through circle (owner, Dec 9) */g.globalCompositeOperation='destination-out';const gr=g.createLinearGradient(0,0,0,fy);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.1,'rgba(0,0,0,1)');gr.addColorStop(.5,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W0,fy);g.globalCompositeOperation='source-over'}
  // where the rim may go: the solid trunk below the fade (a rim found in the fade's soft alpha filled it as a block)
  const rc=document.createElement('canvas');rc.width=W0;rc.height=H0;{const m=new ImageData(W0,H0);for(let q=0;q<N;q++)if(K[q]&&!RT[q]&&((q/W0)|0)>=ay-(T.dt?(kind==='dtop'?Ht*.62:Hs-6):86))m.data[q*4+3]=255;/* dead tops: no torch rim on the thin point and limbs (a pixel or two wide, the rim turned them pink) */rc.getContext('2d').putImageData(m,0,0)}
  // what you can see of it (the fade's last wisps left out), for the forest to keep trees from overlapping (garden-setup)
  let vb=[W0,H0,0,0];{const d=g.getImageData(0,0,W0,H0).data;for(let q=0;q<N;q++)if(d[q*4+3]>60){const x=q%W0,y=(q/W0)|0;vb=[Math.min(vb[0],x),Math.min(vb[1],y),Math.max(vb[2],x+1),Math.max(vb[3],y+1)]}}
  const A={c,rc,rcF:c,W0,H0,ax:cx,ay,tH,hm:[],lv:[],lm:null,sl:[],simple:1,vb,dt:!!T.dt};GTREE_S.set(key,A);return T.art=A}
piece('forest_tree',{kind:'prop',label:'Forest tree',studio:['forest_tree'],art:gTreeSimple,drawnBy:'gDrawTree (src/outdoors/grass.js): one lit pass; placed by the forest recipe (gardenProps)'})
piece('treeline',{kind:'edge',edge:'treeline',label:'Treeline (forest edge)',studio:['treeline'],art:gTreeSimple,drawnBy:'gDrawTree (src/outdoors/grass.js), the forest_tree look; trunks of the forest wall, gard.edgeT'});
