// ---- places to sit outdoors: a tree cut off short (the forest's own trunk, its bark and roots, sawn at sitting height: gTreeSimple with cut) and a
// low flat-topped rock (the boulders' own stone: gRockGen, type 'seat'). Each is one of gard.rocks (seat:1, a stump also stump:1), so it is solid, lit,
// shadowed, sorted and tilted as they are; gard.sitStumps and gard.sitRocks list them. Beside one he can rest (src/player/pipe.js).
// The forest lays its own along the trail (seatsLay, its own random stream: nothing else moves); the bog's huts and tower have a chair instead; on a painted map they are put down by hand
// (the editor's Objects: Stump, Low rock; paint.edits.add {k:'s', x, y, v}).
//   v     the looks: [stump or not, seed]    cut  a stump's height, art px     gap  tiles between two     path  how near the trail one stands (tiles)
//   start the first is within this far of where he comes in      per  floor tiles for each one
const SEATS={v:[[1,5],[1,12],[0,77],[0,23]],cut:12,gap:20,path:[2,5],start:26,per:900};
function seatOf(x,y,v,o){const[st,sd]=SEATS.v[v%SEATS.v.length];return Object.assign({x,y,w:st?2:3,d:2,seat:1,sv:v%SEATS.v.length,sd},st?{stump:1}:{type:'seat'},o)}
function seatPut(G,R){for(let b=-1;b<=R.d+1;b++)for(let a=-1;a<=R.w;a++){const k=R.x+a+(R.y+b)*W;if(k<0||k>=N)continue;const on=a>=0&&a<R.w&&b>=0&&b<R.d;if(on)solid[k]=11;if(G.grass[k])G.grass[k]=on?0:1;if(G.weed)G.weed[k]=0}/* short turf round it, or the tall grass buries it */G.rocks.push(R);return R}
function seatLists(G){const L=G.rocks.filter(R=>R.seat);G.sitStumps=L.filter(R=>R.stump);G.sitRocks=L.filter(R=>!R.stump)}
function seatsLay(G){if(!G.forest||G.crag||G.road||!G.rect)return;const[rx,ry,rw,rh]=G.rect,rn=gRng(rx*17+rw*613+rh*29+5),L=[],n=Math.max(3,Math.round(rw*rh/SEATS.per)),[p0,p1]=SEATS.path,
    bad=k=>solid[k]||G.path[k]||G.wet&&G.wet[k]||lvl[k]||stair[k]||furn[k]||CRY&&CRY.d[k]||LDG&&LDG.F[k],
    trail=(x,y)=>{for(let b=-p1;b<=p1;b++)for(let a=-p1;a<=p1;a++){const X2=x+a,Y2=y+b;if(X2>=0&&Y2>=0&&X2<W&&Y2<H&&G.path[X2+Y2*W]&&Math.hypot(a,b)<=p1)return true}return false},
    ok=(x,y)=>{for(let b=-1;b<=3;b++)for(let a=-1;a<=3;a++)if(bad(x+a+(y+b)*W))return false;const cx=x+1,cy=y+1;
      return!L.some(s=>Math.hypot(s.x-x,s.y-y)<SEATS.gap)&&!G.rocks.some(R=>!R.hl&&cx>R.x-3&&cx<R.x+R.w+3&&cy>R.y-3&&cy<R.y+R.d+3)&&!G.trees.some(t=>{const v=t._vb||[t.x-1.5,t.y-6,t.x+2.5,t.y+1.5];return x-1<v[2]&&v[0]<x+3&&y-1<v[3]&&v[1]<y+3})
        &&!(G.bones||[]).some(q=>Math.hypot(q.x-cx,q.y-cy)<2.5)&&trail(cx,cy)};
  for(let tr=0;L.length<n&&tr<n*400;tr++){const first=!L.length&&tr<n*200,x=first?Math.floor(L1.start[0]+(rn()-.5)*2*SEATS.start):rx+3+Math.floor(rn()*(rw-7)),y=first?Math.floor(L1.start[1]+(rn()-.5)*2*SEATS.start):ry+5+Math.floor(rn()*(rh-10));
    if(x<rx+3||y<ry+5||x>rx+rw-5||y>ry+rh-6||Math.hypot(x+1-L1.start[0],y+1-L1.start[1])<5||!ok(x,y))continue;L.push(seatPut(G,seatOf(x,y,[0,2,1,3][L.length%4])))}}
// the stump's art: the tree's, cut down to what is left of it
function gSeatStump(R){if(R.sart)return R.sart;const T=gTreeSimple({x:0,y:0,sd:R.sd*7919+101,v:3,ck:'seat'+R.sd,simple:1,lx:0,cut:SEATS.cut}),up=SEATS.cut+24,c=document.createElement('canvas'),y0=T.ay-up;c.width=T.W0;c.height=T.H0-y0;c.getContext('2d').drawImage(T.c,0,-y0);
  return R.sart={c,W0:c.width,H0:c.height,ay:up,hz:SEATS.cut+4}}
piece('rest_stump',{kind:'prop',label:'Stump to sit on',studio:['rest_stump'],art:gSeatStump,drawnBy:'gDrawCrag (src/outdoors/crags.js), the forest tree cut short (gTreeSimple); laid by seatsLay, gard.sitStumps'});
piece('rest_rock',{kind:'prop',label:'Low rock to sit on',studio:['rest_rock'],art:gRockArt,drawnBy:'gDrawRock (src/render/nes-flat-art.js), a boulder of type seat; laid by seatsLay, gard.sitRocks'});
