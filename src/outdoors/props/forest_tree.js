// FOREST TREE (simple, Dec 8): the forest's trees as one baked sprite each, drawn in a single lit pass (gProp: propTone + rimLight) so a wood of
// forty trees stays fast. The courtyard keeps its big wrung trees (gTreeArt0: swaying leaf clumps, moss beards, root slices, flame-lit bark).
// Same bark (GBARK) and leaves (GLEAF_F) as those, lit by the moon high in the north-west. An old trunk about 2.4 m through (2 tiles, 32 art px),
// round (its foot a circle at real depth), bark furrows running up it with a slow twist, buttress roots flaring out over the footprint the
// forest marks solid (5 tiles), two broken low boughs with a few ragged leaf clumps, moss on what faces the sky, grime rising from the ground.
// The trunk fades out upward like the big trees (their crowns are above the view). No sway, no beards, no flame pass.
const GTREE_S=new Map();
function gTreeSimple(T){const key='s'+(T.ck||T.sd);if(GTREE_S.has(key))return T.art=GTREE_S.get(key);
  const rn=gRng(T.sd^0x5bd1),W0=16*8,tH=16*10,rD=16*2+4,H0=tH+rD,cx=W0/2,ay=tH,N=W0*H0,c=document.createElement('canvas');c.width=W0;c.height=H0;
  const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,Z=new Float32Array(N).fill(-1e9),V=new Float32Array(N),K=new Uint8Array(N),MS=new Uint8Array(N);
  const put=(x,y,dep,v,k,ms)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W0||y>=H0)return;const q=x+y*W0;if(dep<=Z[q])return;Z[q]=dep;V[q]=v;K[q]=k;MS[q]=ms?1:0};
  const Lx=-.38,Lz=.72,r0=15+(T.sd%3),tw=(rn()<.5?-1:1)*(.6+rn()*.4),ph=rn()*6,lob=5+Math.floor(rn()*2),lph=rn()*6;
  // the trunk: a cylinder, a touch wider toward the foot; each row a circle at real depth, so the front of its foot curves down toward you
  for(let sx=-Math.ceil(r0*1.6);sx<=Math.ceil(r0*1.6);sx++)for(let y=0;y<=ay+r0*1.6;y++){
    let hgt=ay-y,r=r0*(1+.08*Math.sin(hgt*.05+ph))+Math.exp(-Math.max(0,hgt)/10)*r0*.55,nx=sx/r;if(Math.abs(nx)>1)continue;const nz=Math.sqrt(1-nx*nx),fy=ay+nz*r;/* the front of its foot, on the ground */
    if(y>fy)continue;hgt=fy-y;const fl=Math.exp(-hgt/10),u=Math.asin(nx),
      fur=((u*lob*1.6+hgt*.045*tw+Math.sin(hgt*.11+u*3+ph)*.35)%1+1)%1,v=Math.max(0,Lx*nx+Lz*nz*.9)*.95+.12-(fur<.2?.42:fur<.32?.16:0)-fl*.12;
    put(cx+sx,y,fy,v,1,nz>.35&&nx<.1&&Math.sin(hgt*.21+u*4+ph)>.82&&hgt>12)}
  // buttress roots: tapering ridges running out over the ground, the front ones toward you, each lit on its top and the moon's side
  for(let q=0;q<lob;q++){const a=-.4+q/(lob-1)*(Math.PI+.8)+(rn()-.5)*.35,L=r0*(.9+rn()*.8),ca=Math.cos(a),sa=Math.sin(a);
    for(let s=0;s<L;s+=.5){const f=s/L,rr=r0*.95+s,px=cx+ca*rr,py=ay+sa*rr,h=(1-f)*(1-f)*r0*.75+1,w=(1-f)*5+1.5;
      for(let o=-w;o<=w;o+=.5){const ox=-sa*o,oy=ca*o,nn=o/w;for(let z=0;z<=h;z+=1){const up=z/h,v=Math.max(0,Lx*(-sa*nn)+Lz*(1-Math.abs(nn))*.7+up*.3)*.85+.1;put(px+ox,py+oy-z,py+oy+z*.01,v,1,up>.7&&rn()<.25)}}}}
  // two broken low boughs, a few leaf clumps hung on them (ragged, lit on top: the same leaves as the big trees, but still)
  const LVS=[];for(const sd of[-1,1]){const by=ay-24-rn()*14,L=18+rn()*14,lift=8+rn()*10;let ex=cx,ey=by;
    for(let s=0;s<L;s++){const f=s/L;ex=cx+sd*(r0*.7+s);ey=by-lift*f*f;const rr=Math.max(1.5,4*(1-f));for(let o=-rr;o<=rr;o+=.5){const nn=o/rr;put(ex,ey+o,ay+r0*2+s*.1,Math.max(0,.6-nn*.7)*.9+.1,1,nn<-.5&&rn()<.3)}}
    const n=2+Math.floor(rn()*2);for(let k=0;k<n;k++)LVS.push([ex+sd*(rn()*6-2),ey+(k?-4-rn()*8:2)+rn()*3,5+rn()*3])}
  for(const[lx,ly,lr]of LVS){const R=Math.ceil(lr)+1;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const ex=i/lr,ey=j/(lr*.8),dd=ex*ex+ey*ey+(rn()-.5)*.55;if(dd>1)continue;
      const ci=Math.max(0,Math.min(6,Math.round(4-ey*2.2+(rn()-.5)*1.6-(dd>.75?1.2:0))));put(lx+i,ly+j,ay+r0*3,ci,2)}}
  // colour: bark by light (stepped, a few specks of wear), moss in the green family, leaves straight from their ramp; grime near the ground
  for(let q=0;q<N;q++){if(!K[q])continue;const y=(q/W0)|0,o=q*4;let col;
    if(K[q]===2)col=GLEAF_F[V[q]|0].match(/\w\w/g).map(h=>parseInt(h,16));
    else{let v=V[q];if(y>ay-14)v-=(y-(ay-14))/14*.18;const n=((q*2654435761)>>>0)%97/97;v+=(n-.5)*.08;
      if(MS[q]&&v>.25)col=GHM[Math.max(0,Math.min(4,Math.round(1+v*3)))].match(/\w\w/g).map(h=>parseInt(h,16));
      else{const i=v<.1?-1:Math.max(0,Math.min(5,Math.floor(v*6)));col=i<0?[8,8,16]:GBARK[i]}}
    D[o]=col[0];D[o+1]=col[1];D[o+2]=col[2];D[o+3]=255}
  g.putImageData(id,0,0);
  // up the trunk it fades into the dark, like the big trees whose crowns are out of sight
  {const fy=ay-44;/* the big trees' fade: solid to 2.75 tiles up, half gone by 3.75, nearly gone by 4.75, so you're seen standing behind one */g.globalCompositeOperation='destination-out';const gr=g.createLinearGradient(0,0,0,fy);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.65,'rgba(0,0,0,1)');gr.addColorStop(.72,'rgba(0,0,0,.9)');gr.addColorStop(.86,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W0,fy);g.globalCompositeOperation='source-over'}
  // where the rim may go: the solid trunk below the fade (a rim found in the fade's soft alpha filled it as a block)
  const rc=document.createElement('canvas');rc.width=W0;rc.height=H0;{const m=new ImageData(W0,H0);for(let q=0;q<N;q++)if(K[q]&&((q/W0)|0)>=ay-40)m.data[q*4+3]=255;rc.getContext('2d').putImageData(m,0,0)}
  const A={c,rc,rcF:c,W0,H0,ax:cx,ay,tH,hm:[],lv:[],lm:null,sl:[],simple:1};GTREE_S.set(key,A);return T.art=A}
piece('forest_tree',{kind:'prop',label:'Forest tree',studio:['forest_tree'],art:gTreeSimple,drawnBy:'gDrawTree (src/outdoors/grass.js): one lit pass; placed by the forest recipe (gardenProps)'})
