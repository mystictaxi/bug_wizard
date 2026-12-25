// PAINTED MAP CHECK: what a painted map (src/outdoors/painted.js) gets wrong, read from the built map just after reset():
// places the start can't reach, the start or camp in something solid, hand-placed pieces in the wall or on top of each other,
// pictures it names but doesn't carry, and twins (the same rock look within 14 tiles, the same tree look side by side).
// Used by the editor's Check panel (src/editor/ed-check.js) and by tools/check/maps.js for maps handed in (levels/maps/).
// Each finding: {lv:'err'|'warn', t:text, x, y} (x, y: the tile, or none).
function pmCheck(doc){if(doc.paint.inn)return inCheck(doc);/* an interior (src/world/interior.js) */const G=gard,P=doc.paint,out=[],add=(lv,t,x,y)=>out.push({lv,t,x,y});if(!G||!G.pz)return[{lv:'err',t:'The map did not build'}];
  const ok=(a,b)=>!LDG||ldgOk(a,b),open=k=>!solid[k];
  // reach: every open tile the start can walk to (cliffs one way only, ramps both)
  for(const[x,y]of G.noStair||[])add('warn','No room for these stairs: they need clear level ground for the whole flight and at their foot, so they were left out',x+.5,y+.5);
  const s=Math.floor(doc.start[0])+Math.floor(doc.start[1])*W,seen=new Uint8Array(N);
  if(!open(s))add('err','The start is inside something solid',doc.start[0],doc.start[1]);
  else{const Q=[s];seen[s]=1;while(Q.length){const a=Q.pop(),x=a%W;for(const b of[x>0?a-1:-1,x<W-1?a+1:-1,a-W,a+W]){if(b<0||b>=N||seen[b]||!open(b)||!ok(a,b))continue;seen[b]=1;Q.push(b)}}
    const c=Math.floor(doc.supply[0])+Math.floor(doc.supply[1])*W;if(!open(c))add('warn','The camp is inside something solid',doc.supply[0],doc.supply[1]);else if(!seen[c])add('warn','The camp can\'t be reached from the start',doc.supply[0],doc.supply[1]);
    // the cut-off pockets: open painted tiles not reached, in groups (small ones between rocks don't count)
    const done=new Uint8Array(N);for(let k=0;k<N;k++){if(seen[k]||done[k]||!open(k)||!G.pz[k])continue;const Q2=[k],cs=[];done[k]=1;
      while(Q2.length){const a=Q2.pop(),x=a%W;cs.push(a);for(const b of[x>0?a-1:-1,x<W-1?a+1:-1,a-W,a+W])if(b>=0&&b<N&&!done[b]&&!seen[b]&&open(b)&&G.pz[b]){done[b]=1;Q2.push(b)}}
      if(cs.length>=6){const m=cs[cs.length>>1];add('warn',cs.length+' tiles can\'t be reached from the start (cut off by cliffs, water or walls)',m%W+.5,Math.floor(m/W)+.5)}}}
  // hand-placed pieces standing in the wall, or on top of each other
  const hand=[...G.rocks.filter(R=>R.pmAdd!=null).map(R=>({x:R.x,y:R.y,w:R.w||1,d:R.d||1,n:'rock'})),...(G.cust||[]).filter(p=>p.pmAdd!=null&&p.q.kind!=='plant').map(p=>{const C=pcCells(p.q,p.x+.5,p.y+.5);if(!C.length)return null;const xs=C.map(k=>k%W),ys=C.map(k=>Math.floor(k/W));return{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs)+1,d:Math.max(...ys)-Math.min(...ys)+1,n:p.q.name||'prop'}}).filter(Boolean)];
  for(const A of(P.edits&&P.edits.add)||[]){const k=A.x+A.y*W;if(A.x>=0&&A.y>=0&&A.x<W&&A.y<H&&!G.pz[k]&&A.k!=='t')add('warn','A hand-placed prop stands in the wall (unpainted ground)',A.x+.5,A.y+.5)}
  for(let i=0;i<hand.length;i++)for(let j=i+1;j<hand.length;j++){const a=hand[i],b=hand[j];if(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.d&&b.y<a.y+a.d)add('warn','Two props overlap ('+a.n+', '+b.n+')',b.x+.5,b.y+.5)}
  const BM=G.pL&&G.pL.bd;if(BM)for(const a of hand)for(let y=a.y;y<a.y+a.d;y++)for(let x=a.x;x<a.x+a.w;x++)if(BM[x+y*W]){add('warn','A '+a.n+' stands inside a building',x+.5,y+.5);y=1e9;break}
  swarmCheck(doc,add);bossCheck(doc,add);
  // pictures named but not carried
  const A=P.assets||{},ids=new Set((A.pieces||[]).filter(q=>q.img).map(q=>q.id));
  for(const T of A.tex||[])if(!(T.img||[]).length)add('err','Texture "'+(T.name||'?')+'" has no picture');
  for(const Q of A.pieces||[])if(!Q.img)add('err','Prop "'+(Q.name||'?')+'" has no picture');
  for(const E of(P.edits&&P.edits.add)||[])if(E.k==='c'&&!ids.has(E.id))add('err','A placed prop\'s picture is missing (deleted from Props?)',E.x+.5,E.y+.5);
  for(const B of P.blds||[])for(const D of B.dec||[])if(String(D.k).startsWith('c:')&&!ids.has(D.k.slice(2)))add('err','Building "'+B.name+'": a decoration\'s picture is missing',D.x+.5,null);
  // twins
  const tw=(L,r,key,name)=>{for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.pmAdd==null&&b.pmAdd==null)continue;if(key(a)===key(b)&&Math.hypot(a.x-b.x,a.y-b.y)<r)add('warn','Twin '+name+'s: the same look '+Math.round(Math.hypot(a.x-b.x,a.y-b.y))+' tiles apart',b.x+.5,b.y+.5)}};
  tw(G.rocks,14,R=>R.cust?'c'+R.cust.id:R.sd,'rock');tw(G.trees,3.5,t=>t.cust?'c'+t.cust.id:pmTreeLook(G,t),'tree');
  return out}
