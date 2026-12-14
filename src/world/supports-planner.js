// ---------- columns & floor supports: the room-aware planner every builder uses (Level 1 now, the general builder later) ----------
// rooms: [{i,id,kind:'room'|'hall',g:grade,wing,rects,H}], room: Int16Array tile->room index, keep: [[x,y]] spots to leave clear (start, supply).
// Needs solid/wallH/lvl/stair/doors/hearths built and the fixed furniture placed. Fills L1C/colAt and marks the tiles solid 7.
  // ---- columns and floor supports, laid out to suit each room. Footprints are square (1x1 posts .. 4x4 supports); big supports only in the big halls,
  // free-standing posts in mid-sized rooms, engaged pilasters along hall walls (off the route). Nothing ever overlaps another in the 3/4 view:
  // either a clear tile between them side by side, or the lower one's full drawn height (+1) between them. They never hide a doorway, hearth or stair.
// Projection (design bible): the camera faces due north, square on, and the ground and heights both draw 1:1 (a tile of depth = a tile on
// screen, a tile of height = a tile up). So a horizontal surface shows at its real depth: a round top or foot is a circle, not a flat oval.
const TOP_DEPTH=1;
const BROKEN_COLS=0;// share of columns that have snapped (stump + fallen section); off for now, was .2
function placeSupports(rooms,room,keep){L1C=[];colAt=new Int16Array(N).fill(-1);
const dc=new Uint8Array(N),dm=new Uint8Array(N),dhH=new Float32Array(N),setc=(x,y)=>{if(x>=0&&y>=0&&x<W&&y<H)dc[x+y*W]=1};
    for(const d of doors)for(let q=0;q<d.w;q++){const x=d.horiz?d.x+q:d.x,y=d.horiz?d.y:d.y+q;dm[x+y*W]=1;if(d.horiz)dhH[x+y*W]=wallH[(d.x-1)+d.y*W]||4;for(let p=-2;p<=2;p++)d.horiz?setc(x,y+p):setc(x+p,y)}
    for(const hh of hearths)for(let b=1;b<=2;b++)for(let a=0;a<(hh.wide||2);a++)setc(hh.tx+a,hh.ty+b);
    for(const[px,py]of keep)for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)setc(Math.floor(px)+a,Math.floor(py)+b);
    for(const q of(CARTM?NEST_KEEP:[])){const R=q.R+1.5;for(let b=-Math.ceil(R);b<=R;b++)for(let a=-Math.ceil(R);a<=R;a++)if(a*a+b*b<=R*R)setc(q.x+a,q.y+b)}
    const STY=r=>r.id==='yard'?'cobble':r.wing==='guard'?'masonry':r.kind==='hall'?'pilaster':r.id==='great'?'fluted':r.id==='hub'?'pier':r.wing==='chapel'?'clustered':r.wing==='kitchen'||r.wing==='household'?'timber':'pier';
    const fits=(x,y,s,h,ri)=>{for(let b=-1;b<=s;b++)for(let a=-1;a<=s;a++){const xx=x+a,yy=y+b;if(xx<1||yy<1||xx>=W-1||yy>=H-1)return false;const k=xx+yy*W,v=solid[k];
        if(a>=0&&b>=0&&a<s&&b<s){if(v||room[k]!==ri||lvl[k]||stair[k]||dc[k])return false}else if(!(v===1||v===12||(!v&&!lvl[k]&&!stair[k])))return false}
      for(const o of L1C){if(Math.max(o.x-(x+s),x-(o.x+o.s))>=1)continue;if(Math.max(o.y-(y+s),y-(o.y+o.s))<1)return false;const lo=o.y>y?o:{y,s,h},hi=o.y>y?{y,s}:o;if(lo.y+lo.s-(hi.y+hi.s)<lo.h+1)return false}
      // not standing in the lee of a tall wall to the south (it would be drawn over), not covering a doorway, hearth or stair to the north
      for(let a=0;a<s;a++){for(let b=1;b<=9;b++){const k=x+a+(y+s-1+b)*W;if(k>=N)break;const v=solid[k],hh=dhH[k]||((v===1||v===6||v===8||v===10)?wallH[k]||4:0);if(hh&&hh+.6>=b)return false}
        for(let yy=y+s-Math.ceil(h)-1;yy<y;yy++){if(yy<0)continue;const k=x+a+yy*W;if(dm[k]||solid[k]===6||stair[k])return false}}
      return true};
    const add=(x,y,s,h,st,ri)=>{const n=L1C.length,side=d=>{for(let b=0;b<s;b++)if(solid[(d<0?x-1:x+s)+(y+b)*W]!==1)return false;return true};L1C.push({x,y,s,h,st,r:ri,ew:side(-1)?-1:side(1)?1:0,sd:(x*73856093^y*19349663)>>>0});for(let b=0;b<s;b++)for(let a=0;a<s;a++){const k=x+a+(y+b)*W;solid[k]=7;wallH[k]=h;colAt[k]=n}};
    const undo=n0=>{while(L1C.length>n0){const S=L1C.pop();for(let b=0;b<S.s;b++)for(let a=0;a<S.s;a++){const k=S.x+a+(S.y+b)*W;solid[k]=0;wallH[k]=0;colAt[k]=-1}}};
    const tryAll=(ps,h,st,ri)=>{const n0=L1C.length;for(const[x,y,s]of ps){if(!fits(x,y,s,h,ri)){undo(n0);return false}add(x,y,s,h,st,ri)}return true};
    // evenly spread positions inside each run of usable spots, at least `step` apart
    // a run of usable spots is the gap between two openings (doors, arches, ends): its columns sit dead centre of their share of it.
    // Try fewer columns / the other size until the centres land on whole tiles; only if nothing fits exactly, take the nearest.
    const centred=(ok,a0,a1,step,sizes)=>{const out=[];let s0=-1;for(let p=a0;p<=a1+1;p++){const g=p<=a1&&ok(p);if(g&&s0<0)s0=p;if(!g&&s0>=0){const L=p-s0;let pick=null;
        for(let n=Math.max(1,Math.floor(L/step));n>=1&&!pick;n--)for(const sz of sizes){if(sz>L)continue;const ps=[];let ex=true;for(let i=0;i<n;i++){const st=s0+L*(i+.5)/n-sz/2;if(Math.abs(st-Math.round(st))>1e-6)ex=false;ps.push([Math.round(st),sz])}if(ex){pick=ps;break}}
        if(!pick){const n=Math.max(1,Math.floor(L/step));pick=[];for(let i=0;i<n;i++)pick.push([Math.floor(s0+L*(i+.5)/n-.5),1])}out.push(...pick);s0=-1}}return out};
    const spread=(ok,a0,a1,step)=>{const out=[];let s0=-1;for(let p=a0;p<=a1+1;p++){const g=p<=a1&&ok(p);if(g&&s0<0)s0=p;if(!g&&s0>=0){const L=p-s0,n=Math.floor((L-1)/step)+1,sp=n>1?Math.floor((L-1)/(n-1)):0,o=s0+Math.floor((L-1-(n-1)*sp)/2);for(let q=0;q<n;q++)out.push(o+q*sp);s0=-1}}return out};
    const big=rooms.filter(r=>r.kind==='room'&&r.g==='arena'&&!(BOSSL&&r.id==='great')),mid=rooms.filter(r=>r.kind==='room'&&r.g!=='arena'&&r.wing!=='court'&&r.wing!=='crypt'/* the crypt lays its own (cryptCols) */),halls=rooms.filter(r=>r.kind==='hall'&&!CRM)/* the monastery's passages stay bare: no pilasters in its halls */;
    for(const r of[...big,...mid]){const[rx,ry,rw,rh]=r.rects.reduce((a,b)=>a[2]*a[3]>=b[2]*b[3]?a:b),area=rw*rh,h=r.H,st=STY(r),stepY=Math.ceil(h+1);
      // the room's axis: the fireplace's centre when it has one near the middle (a 2-wide hearth can't always sit dead centre), else the floor's centre
      const hh=hearths.find(q=>q.ty===ry-1&&q.tx>=rx&&q.tx<rx+rw),ax2=hh&&Math.abs(hh.x-(rx+rw/2))<=1?2*hh.x:2*rx+rw,mir=(x,s)=>ax2-s-x,mirW=(x,s)=>rx+rw-s-(x-rx);
      if(r.g==='arena'){const s=area>=1600?4:area>=900?3:2;
        if(rh>=rw*1.3){// long hall: two lines of piers splitting the nave from the aisles (or against the walls if the floor is taken)
          const m0=Math.max(0,Math.round(rw/4-s/2));let best=null;
          for(const m of[m0,m0-1,m0+1,m0-2,0]){if(m<0)continue;const xL=rx+m,xR=mirW(xL,s);if(xR-(xL+s)<3)continue;const ys=spread(y=>fits(xL,y,s,h,r.i)&&fits(xR,y,s,h,r.i),ry,ry+rh-s,stepY);if(!best||ys.length>best.ys.length)best={xL,xR,ys}}
          if(best)for(const y of best.ys)tryAll([[best.xL,y,s],[best.xR,y,s]],h,st,r.i)}
        else if(r.wing==='chapel'&&rw>=rh*1.3){// a nave running east-west: two lines of piers along it, between the pews and the side aisles, the centre aisle left clear
          /* evenly spaced: the same gap between every pair of piers along the floor (up to the chancel step), half a bay at either end; the most piers that fit */
          let best=null;for(const m of[2,1,3,0]){const yT=ry+m,yB=ry+rh-s-m;if(yB-(yT+s)<3)continue;const ok=x=>fits(x,yT,s,h,r.i)&&fits(x,yB,s,h,r.i);let fx1=rx;while(fx1<rx+rw&&!lvl[fx1+yT*W])fx1++;const len=fx1-rx;
            for(let n=Math.floor(len/(s+4));n>=2&&!(best&&best.xs.length>=n);n--){let pick=null;for(let g=s+2;g<=len;g++){const e=len-n*s-(n-1)*g;if(e<2)break;const e0=Math.floor(e/2),xs=[...Array(n).keys()].map(i=>rx+e0+i*(s+g));if(xs.every(ok)){const sc=Math.abs(e0-g/2);if(!pick||sc<pick.sc)pick={sc,xs}}}if(pick){best={yT,yB,xs:pick.xs};break}}
            if(!best){const xs=spread(ok,rx+2,rx+rw-s-2,s+4);if(xs.length)best={yT,yB,xs}}}
          if(best)for(const x of best.xs)tryAll([[x,best.yT,s],[x,best.yB,s]],h,st,r.i)}
        else if(rw>=rh*1.3){// wide hall: one line of piers across, symmetric, clear of the middle axis
          const pref=ry+Math.floor(rh*.4),ys=[...Array(rh-s+1).keys()].map(q=>ry+q).sort((a,b)=>Math.abs(a-pref)-Math.abs(b-pref));let done=false;
          for(let n=Math.floor((rw+6)/(s+9));n>=1&&!done;n--){const half=[];for(let i=0;i<Math.ceil(n/2);i++){const x=rx+Math.round(rw*(i+1)/(n+1)-s/2),xm=mir(x,s);half.push(x);if(xm!==x)half.push(xm)}
            for(const y of ys)if(tryAll(half.map(x=>[x,y,s]),h,st,r.i)){done=true;break}}}
        else{// squarish: four piers on the quarter lines
          const xL=rx+Math.round(rw/4-s/2),xR=mir(xL,s);for(let y=ry+1;y+stepY+s<=ry+rh;y++)if(tryAll([[xL,y,s],[xR,y,s],[xL,y+stepY,s],[xR,y+stepY,s]],h,st,r.i))break}}
      else if(Math.min(rw,rh)>=12&&area>=250){// mid-sized room: posts on the third lines, two rows if they fit, else one
        const xL=rx+Math.round((rw-1)/3),xR=mir(xL,1),c=ry+rh*.42,rows=[...Array(rh).keys()].map(q=>ry+q);let done=false;
        for(const y of rows.slice().sort((a,b)=>Math.abs(a+stepY/2-c)-Math.abs(b+stepY/2-c)))if(tryAll([[xL,y,1],[xR,y,1],[xL,y+stepY,1],[xR,y+stepY,1]],h,st,r.i)){done=true;break}
        if(!done)for(const y of rows.slice().sort((a,b)=>Math.abs(a-c)-Math.abs(b-c)))if(tryAll([[xL,y,1],[xR,y,1]],h,st,r.i))break}}
    // halls: pilasters engaged with the side walls (pairs, facing each other) on north-south runs, against the north wall on east-west runs
    for(const r of halls){const st=STY(r);for(const[rx,ry,rw,rh]of r.rects){
      if(rw<=rh){if(rh<8||rw<4)continue;const xa=rx,xb=rx+rw-1,hA=y=>Math.max(wallH[xa-1+y*W],wallH[xb+1+y*W])||r.H,okR=y=>solid[xa-1+y*W]===1&&solid[xb+1+y*W]===1&&wallH[xa-1+y*W]>=2&&wallH[xb+1+y*W]>=2/* a low stretch of wall breaks the run like an opening */&&fits(xa,y,1,hA(y),r.i)&&fits(xb,y,1,hA(y),r.i);
        for(const[y]of centred(okR,ry,ry+rh-1,Math.ceil(r.H+1)+1,[1]))if(tryAll([[xa,y,1],[xb,y,1]],hA(y),st,r.i)){L1C[L1C.length-2].half='w';L1C[L1C.length-1].half='e'}}
      else{if(rw<8)continue;const y=ry,hN=x=>wallH[x+(y-1)*W]||r.H,okC=x=>solid[x+(y-1)*W]===1;/* wall rhythm: centred on the run of wall itself (between doorways and corners); a spot that doesn't fit is left out, never shifted */
        const gal=r.id==='galW'||r.id==='galE';for(const[x,sz]of centred(okC,rx,rx+rw-1,8,gal?[1]:rh>=5?[1,2]:[1])){const h=Math.max(hN(x),hN(x+sz-1));
          /* the galleries: an engaged half-column (fluted, round, half sunk in the wall), wider than its tile: the tiles either side are kept for it */
          if(gal&&![x-1,x+1].every(xx=>{const k=xx+y*W;return!solid[k]&&room[k]===r.i&&!dc[k]&&solid[k-W]===1}))continue;
          if(tryAll([[x,y,sz]],h,gal?'fluted':st,r.i)){const S=L1C[L1C.length-1];S.half='n';S.dep=1;if(gal){S.eng=1;S.ww=1.6;for(const xx of[x-1,x+1]){const k=xx+y*W;solid[k]=7;wallH[k]=h;colAt[k]=L1C.length-1}}for(let b=1;b<sz;b++)for(let a=0;a<sz;a++){const k=x+a+(y+b)*W;solid[k]=0;wallH[k]=0;colAt[k]=-1}}}}}}
  // outdoors: what's left of a ring of columns round the plaza, snapped at different heights, chips in the grass at their feet (mirrored about the axis)
  for(const r of rooms){if(r.wing!=='court'||!gard)continue;const G=gard,R=G.pr+8,n0=L1C.length;
    if(APM){const[,ry0]=G.rect,S3=3,H8=7,xl=Math.round(G.cx-2.5)-1-S3,xr=Math.round(2*G.cx)-S3-xl;for(let y=ry0+25,np=0;y<G.ave&&np<2;){if(tryAll([[xl,y,S3],[xr,y,S3]],H8,'fluted',r.i)){y+=S3+H8+8;np++;continue}/* the original two pairs, where they stood *//* a clear break of wall-height between pairs, so in 3/4 each reads as its own column, never one long line */else y++}}
    else for(const dy of[-1,1]){const y=Math.floor(G.cy+dy*(R+7.5)),xl=Math.floor(G.cx-4.5),xr=Math.round(2*G.cx)-2-xl;tryAll([[xl,y,2],[xr,y,2]],6.5,'fluted',r.i)}// an avenue: a pair either side of the north and south paths
    if(!APM)for(const a of[157.5,112.5,202.5,247.5]){const ar=a*Math.PI/180,x=Math.floor(G.cx+Math.cos(ar)*R),y=Math.floor(G.cy+Math.sin(ar)*R),xm=Math.round(2*G.cx)-2-x;tryAll(xm===x?[[x,y,2]]:[[x,y,2],[xm,y,2]],6.5,'fluted',r.i)}
    for(let n=n0;n<L1C.length;n++){const S=L1C[n],hs=ghs(S.y,Math.round(Math.abs(S.x+S.s/2-G.cx)),5);S.rub=[];if(APM){const t=[0,2,1,0,2,1][(n-n0)%6];/* every avenue column is one of three (owner, Dec 6), never the same twice in a pair: */if(t===0){S.cap=1;S.h+=5;continue}/* whole: its capital shown, not faded; h takes in the abacus's top seen at real depth */if(t===1){S.hv=S.h+4.2;continue}/* nearly the whole column's height: snapped just under where its capital was *//* snapped just under where the capital was */}/* else broken low: a stump with its chips round it */if(APM?0:(n-n0<4||hs<.88))continue;/* whole: fades out at the top like every column */S.hv=APM?6+hs*.8:2.8+hs*2.6;for(let q=0;q<7+Math.floor(hs*6);q++){const a=Math.random()*6.283,rr=1.2+Math.random()*.7,x=S.x+1+Math.cos(a)*rr,y=S.y+1+Math.sin(a)*rr*.85,k=Math.floor(x)+Math.floor(y)*W;if(solid[k])continue;S.rub.push({x,y,l:.07+Math.random()*.12,r:.05+Math.random()*.06,a:Math.random()*3.14,chip:1})}}}
  // ruin: now and then a column has snapped, leaving a stump with a jagged break and its drums lying beside it
  // the fallen part is a section of that same column (its own diameter), lying beside the stump on real floor with a clear tile round it; it's solid.
  // No room for it: the stump gets a scatter of chips instead (never a little column piece beside a big one)
  const SUPWD={fluted:.62,clustered:.72,cobble:.72,pilaster:.8,timber:.46,masonry:.74,pier:.74};
  for(let n=0;n<L1C.length;n++){const S=L1C[n];if(!S.fallMe&&Math.random()>BROKEN_COLS)continue;if(!S.fallMe)S.hv=Math.min(S.h-1,Math.max(S.s+.7,S.h*(.2+Math.random()*.3)));S.rub=[];
    const D=S.s>1?S.s*(S.st==='timber'?.8:S.st==='pilaster'?.6:.88):SUPWD[S.st]||.7,len=Math.min(S.h-S.hv,D*(.7+Math.random()*.6)),horiz=Math.random()<.6,
      fw=Math.max(1,Math.ceil(horiz?len:D)),fh=Math.max(1,Math.ceil(horiz?D*.8:len)),ri=room[S.x+S.y*W];
    const ok=(x,y)=>{for(let b=-1;b<=fh;b++)for(let a=-1;a<=fw;a++){const xx=x+a,yy=y+b;if(xx<1||yy<1||xx>=W-1||yy>=H-1)return false;const k=xx+yy*W,v=solid[k];
        if(a>=0&&b>=0&&a<fw&&b<fh){if(v||room[k]!==ri||lvl[k]||stair[k]||dc[k])return false}else if(!(v===1||v===12||(!v&&!lvl[k]&&!stair[k])))return false}for(let a=0;a<fw;a++)for(let b=1;b<=9;b++){const k=x+a+(y+fh-1+b)*W;if(k>=N)break;const v=solid[k],hh=dhH[k]||((v===1||v===6||v===8||v===10)?wallH[k]||4:0);if(hh&&hh+.6>=b)return false}return true};
    const cand=[];for(let y=S.y-fh-1;y<=S.y+S.s+1;y++)for(let x=S.x-fw-1;x<=S.x+S.s+1;x++){const gx=Math.max(S.x-(x+fw),x-(S.x+S.s)),gy=Math.max(S.y-(y+fh),y-(S.y+S.s));if(Math.max(gx,gy)===1&&Math.min(gx,gy)<=0)cand.push([x,y])}
    for(let q=cand.length-1;q>0;q--){const j=Math.floor(Math.random()*(q+1));[cand[q],cand[j]]=[cand[j],cand[q]]}
    const spot=cand.find(([x,y])=>ok(x,y));
    if(spot){const[x,y]=spot;S.fall={x,y,w:fw,h:fh,D,len,horiz};for(let b=0;b<fh;b++)for(let a=0;a<fw;a++){const k=x+a+(y+b)*W;solid[k]=7;wallH[k]=D*.8;colAt[k]=n}}
    else for(let q=0;q<6+Math.floor(Math.random()*6);q++){const a=Math.random()*6.283,rr=S.s/2+.25+Math.random()*.6,x=S.x+S.s/2+Math.cos(a)*rr,y=S.y+S.s/2+Math.sin(a)*rr*.85,k=Math.floor(x)+Math.floor(y)*W;if(solid[k]||lvl[k]||stair[k])continue;S.rub.push({x,y,l:.07+Math.random()*.12,r:.05+Math.random()*.06,a:Math.random()*3.14,chip:1})}}}
