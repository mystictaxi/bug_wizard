// ---- the spore gate on the great hall (soft: it chokes you without the mask), the garden doors and the end card ----
let GATE=null;
function gateInit(){const g=GATE={k:new Set(),hall:L1R?L1R.find(r=>r.id==='great'):null,gd:null,open:0,endT:0,coughT:0,sayT:0};if(!L1M||!BOSSL)return;
  if(BF){BF.open=true;BF.openT=0;bfDoors(true,true)}
  for(const d of doors){if(d.hall){for(let q=0;q<d.w;q++){const bx=d.horiz?d.x+q:d.x,by=d.horiz?d.y:d.y+q;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=bx+a,y=by+b,k=x+y*W;if(x<0||y<0||x>=W||y>=H||(solid[k]&&solid[k]!==11))continue;g.k.add(k)}}}
    else if(d.st==='barred'&&d.bi!=null&&/garden/i.test(blockers[d.bi].msg||''))g.gd=d}}
