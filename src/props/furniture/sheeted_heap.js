// Dust-sheeted heap: furniture type FT.HEAP.
piece('sheeted_heap',{kind:'furn',ft:'HEAP',label:"Dust-sheeted heap",studio:['sheeted_heap'],
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){
  if(f===FT.HEAP){if(furn[k-1]===FT.HEAP||furn[k-W]===FT.HEAP)return;/* the heap's shape never changes: the first draw records every rect (in sheet units) and later frames replay them, with only the rim colour (it follows the light) taken fresh */const HC=drawFurnBase.hc||(drawFurnBase.hc=new Map()),hk=HC.get(k);if(hk&&hk.u===u&&hk.hs===hs&&hk.i===i&&hk.j===j){const o=hk.o,cs=hk.c;let last=null;for(let q=0;q<o.length;q+=5){const c=cs[o[q+4]],st=c===null?rim:c;if(st!==last){ctx.fillStyle=st;last=st}ctx.fillRect(Math.round(x+o[q]*u),Math.round(y+o[q+1]*u),Math.round(o[q+2]*u),Math.round(o[q+3]*u))}}else{const REC={u,hs,i,j,o:[],c:[],ci:new Map()};HC.set(k,REC);/* old things left under a dust sheet (3x3 tiles), drawn as a height field in the oblique projection (design bible: Projection): each ground point (x,row) at height h draws at (x,row-h), back rows first, so tops show at their real depth and round things are round. Four shapes, each mirrored by hash: 0 stacked stores with a barrel standing behind and a crate corner out front, 1 a long table under the sheet with things on it, 2 a tall cupboard with a low pile and a slumped sack, 3 a row of mounds with a barrel standing clear. The sheet spills onto the floor all round; moth holes, dust on the tops */
    /* the sheet takes the castle's blue (not dulled by MU): it has sat in the cold so long it's the colour of the stone */
    const SH='#1f2242',SHL='#282c52',SHT='#31365c',SHD='#151730',HOLE='#07080f',DU='#3a3d58',SHE='#0e1022',GR={'#1f2242':'#1b1a30','#282c52':'#222238','#31365c':'#2a2a40','#151730':'#121222'},ST={'#1f2242':'#191b34','#282c52':'#1f2240','#31365c':'#262a48','#151730':'#101126'},CL='#3a3142',CF='#1d1723',CS='#0f0c14',RAW=new Set([SH,SHL,SHT,SHD,HOLE,DU,SHE,CL,CF,CS,...Object.values(GR),...Object.values(ST),'#141325']),V=(((i+2*j)%4)+4)%4/* neighbours in a room never share a shape */,fl=(hs>>>3)&1,j1=(hs>>>5)%5,j2=(hs>>>9)%5,
      M=(a,b,w,h,c)=>{const ax=fl?48-a-w:a,cc=c===rim?null:RAW.has(c)?c:MU(c);let ix=REC.ci.get(cc);if(ix===undefined){ix=REC.c.length;REC.c.push(cc);REC.ci.set(cc,ix)}REC.o.push(ax,b,w,h,ix);ctx.fillStyle=cc===null?rim:cc;ctx.fillRect(Math.round(x+ax*u),Math.round(y+b*u),Math.round(w*u),Math.round(h*u))},
      /* what's under it: boxes [cx,row,half-width,half-depth,height,material]; s = under the sheet, b = barrel (bare), c = crate (bare), k = sack (bare). The sheet lies flat on each top, keeps its edges, and falls from them in pleats that flare out to the floor */
      SHP=[[[13,23,9,8,15,'s'],[11,21,5,4,22,'s'],[32,28,7,6,10,'s'],[38,13,5,5,11,'b'],[6,40,4,4,9,'c']],
           [[24,24,19,9,13,'s',1],[16+j1,22,3,3,17,'s'],[31-j2,25,2,2,16,'s']],
           [[12,20,8,5,27,'s'],[31,28,7,7,9,'s'],[39,40,5,4,6,'k']],
           [[10,27,5,6,11,'s'],[21,22,6,6,16,'s'],[32,28,5,6,9,'s'],[42,39,5,5,11,'b']]][V].slice(),
      /* stores (shapes 0 and 3) often have the sheet half dragged off: past the cut the crates under it are bare, and the cloth lies bunched on the floor beside them */
      pull=(V===0||V===3)&&(hs>>>13)%3!==0,cut=V===0?22+j1:17+j1,nz=(p,q)=>((p*73856093^q*19349663^hs)>>>0)%1000/1000,
      TR=[0,1,2,3,4,5,6].map(q=>[4+((hs>>>(q*3+2))%40),10+((hs>>>(q*4+1))%26),1.8+((hs>>>(q+7))%4)*.7]),SL=[0,1].map(q=>[6+((hs>>>(q*5+3))%34),12+((hs>>>(q*3+9))%18),((hs>>>(q+15))&1)?.5:-.5]),
      tear=(px,r)=>{for(const[tx,tz,tw]of TR){const e=Math.hypot((px-tx)/tw,(r-tz)/(tw*.7));if(e<1-nz(px,r)*.45)return true}for(const[sx,sz,sk]of SL){const q=r-sz;if(q>=0&&q<7&&Math.abs(px-(sx+q*sk))<.8+nz(px,r)*.4)return true}return false};
    if(pull)SHP.push([cut+8,41,6,2,4,'s',0,1]);
    const at=(px,r)=>{let h=0,m=null,e0=9,box=null;for(const q of SHP){const dx=px-q[0],dz=r-q[1];
          if(q[5]==='s'){/* a soft one (the table): its outline wanders, the cloth rolls over the edges, the top sags between what's under it and one end sits lower */const sf=q[6],rx=q[2]+(sf?1.3*Math.sin(dz*.16+j1):0),rz=q[3]+(sf?1*Math.sin(dx*.11+j2):0),ox=Math.abs(dx)-rx,oz=Math.abs(dz)-rz,di=-Math.max(ox,oz),d=Math.hypot(Math.max(0,ox),Math.max(0,oz)),th=Math.atan2(dz,dx),S=2.5+q[4]*.32+1.3*Math.sin(th*9+j1)+.8*Math.sin(th*4+j2)+(ox>0&&oz>0?1.5:0),
              v0=d<=0?q[4]-(sf?(di<4?(4-di)*(4-di)*.2:0)+.8+.9*Math.sin(dx*.14+j1)+dx*.05*(fl?-1:1):0):q[4]*Math.pow(Math.max(0,1-d/S),1.6)+/* draping folds: ridges hanging from the top edge, fanning out and deepening toward the floor */(d>0&&d<S?(2.4+q[4]*.08)*Math.min(1,d/1.5)*Math.pow(1-d/S,.5)*Math.sin((ox>oz?dz:dx)*1.05/(1+d*.12)+(ox>oz?j2*1.3:j1*1.3)):0),fd=pull&&!q[7]?Math.min(1,Math.max(0,1-(px-cut)/2.5)):1,v=v0*fd;if(fd>0)e0=Math.min(e0,d-S+(1-fd)*9);if(v>=h&&v>0){h=v;m='s';box=q}if(fd<1&&ox<=0&&oz<=0&&q[4]>h){h=q[4];m='c';box=q}}
          else{const e=q[5]==='c'?Math.max(Math.abs(dx)/q[2],Math.abs(dz)/q[3]):Math.hypot(dx/q[2],dz/q[3]);if(e<1){const v=q[5]==='k'?q[4]*Math.pow(1-e*e,.7):q[4];if(v>h){h=v;m=q[5];box=q}}}}
        if(h<.6&&e0<2.4+.9*Math.sin(px*.15+j2)+.6*Math.sin(r*.2+j1)-(nz(px>>1,r>>1)>.72?2.2:0)-(nz(px,99)>.8?1.6:0)){h=.6;m='p'}return[h,m,e0,box]};
    /* contact shadow on the floor round the spill */
    for(let r=2;r<48;r++)for(let px=-4;px<52;px++){const e=at(px,r)[2];if(e<3.6&&e>=1)M(px,r,1,1,'rgba(0,0,0,.28)')}
    for(let r=2;r<48;r++)for(let px=-4;px<52;px++){const[h,m,,bq]=at(px,r);if(!m)continue;
      const hx=at(px+1,r)[0]-at(px-1,r)[0],hz=at(px,r+1)[0]-at(px,r-1)[0],n=1/Math.sqrt(1+hx*hx/4+hz*hz/4),fr=Math.max(0,-hz/2)*n*0+Math.max(0,-hz)/Math.sqrt(4+hz*hz),lv=n*.9+fr*.55-hx*(m==='s'?.38:.22)*n,yy=Math.round(r-h),len=Math.max(1,Math.round(h)+1),hh=(px*73856093^r*19349663^hs)>>>0;
      if(m==='s'||m==='p'){let c=m==='p'?(at(px,r+1)[1]==='p'||at(px,r+1)[1]==='s'?SHL:SHD):lv>.86&&h>6?SHT:lv>.66?SHL:lv>.42?SH:SHD;
        const sv=Math.sin(px*.23+j1*1.7)+Math.sin(r*.31+px*.11+j2)+Math.sin((px+r)*.17+hs%7),gr=h<4.5||m==='p'||nz(px,r)<Math.max(0,.5-h*.06);
        if(sv>1.35)c=ST[c]||c;else if(gr)c=GR[c]||c;M(px,yy,1,len,c);if(sv>1.35&&sv<1.55)M(px,yy,1,1,'#141325');
        if(m==='s'&&lv>.9&&h>8&&hh%19===0)M(px,yy,1,1,DU);
        if(m==='s'&&h>2.5&&tear(px,r)){M(px,yy,1,Math.min(len,3),HOLE);if(!tear(px,r-1))M(px,yy,1,1,SHL);if(!tear(px,r+2)&&hh%3===0)M(px,yy+2,1,2,SH)}
        if(m==='s'&&h>.8&&(nz(px,99)>.8||nz(px>>1,97)>.9)&&h<1.5+nz(px,98)*5.5)M(px,yy,1,len,HOLE)}
      else if(m==='b'){const top=lv>.85;M(px,yy,1,len,top?WT:WM);if(top&&at(px,r-1)[1]!=='b')M(px,yy,1,1,rim);if(!top){for(const z of[3,8])if(h>z)M(px,r-z,1,1,WD)}else if(hh%11===0)M(px,yy,1,1,WM)}
      else if(m==='c'){/* an old crate: planked lid, boarded front, dark corners, nicks */const top=lv>.85,lx=bq?px-(bq[0]-bq[2]):0,ex=bq&&(lx<=0||lx>=bq[2]*2-1);M(px,yy,1,len,top?CL:CF);if(top){if(lx%4===0)M(px,yy,1,1,CF);if(at(px,r-1)[1]!=='c')M(px,yy,1,1,rim);if(hh%17===0)M(px,yy,1,1,CS)}else{const H=Math.round(h);for(const z of[Math.round(H/3),Math.round(2*H/3)])M(px,r-z,1,1,CS);if(ex)M(px,yy,1,len,CS);if(hh%13===0)M(px,yy+2+hh%4,1,1,CS);M(px,r,1,1,CS)}}
      else{M(px,yy,1,len,lv>.8?'#5a5042':lv>.5?'#4a4036':'#2e2820')}}
    /* edges catch the light: the rim on the top edge of each thing */
    for(let px=0;px<48;px+=1){let best=99;for(let r=2;r<48;r++){const[h,m]=at(px,r);if(m&&m!=='p')best=Math.min(best,Math.round(r-h))}if(best<99)M(px,best,1,1,rim)}}}
}});
