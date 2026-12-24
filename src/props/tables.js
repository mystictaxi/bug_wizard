const WD='#140f18',WM='#2a2230',WT='#3b3045',BK=['#3a2440','#23344a','#3c3224','#26392f','#452626','#2e2a48'];
// THE TABLE'S TOP: one table (props/furniture/table.js), any size, and what stands on it. Three choices: bare, dining or kitchen, one for each table, held
// tile by tile in tabTop: 1 to 3 (TBL_TOPS; 0: by its room), and 4 when all its candles are out, 8 when all are lit (neither: some of each). Seven things in
// all, no food: a plate, a mug, a jug, a goblet, a candle, a pot and a pan, each told by its outline alone.
const TBL_TOPS=[[1,'Bare'],[2,'Dining'],[3,'Kitchen']];
/* the choice for the tile its art was made for (fseedOf), v what tabTop holds */
function tblTop(s,v){if(v&3)return v&3;const x=s%W,y=(s/W)|0,r=L1M?L1R.find(q=>q.rects.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)):null,id=r?r.id:'';return/^(kitchen|scullery|larder|pantry|ab_kitchen)$/.test(id)?3:id==='laundry'?1:2}
/* things on tables, chibi: small pixel sprites on the art grid, black outline, two muted tones a material (o: middle, p: the foot) */
const TSP_PAL={k:'#0e0c10',i:'#241c22',L:'#6e6c76',D:'#4c4a54',w:'#7a5c40',W:'#54402e',x:'#8a8270',X:'#625c4c',y:'#ffb428',o:'#ec6418',r:'#b02810',c:'#7c5c48',C:'#584034',n:'#4c4c54',N:'#343438',m:'#6e6e78',h:'#3e2c1e',e:'#8a7a4c',E:'#60542e'};
function tblSpr(R,o,p,rows){const h=rows.length,w=Math.max(...rows.map(r=>r.length)),x0=Math.round(o-w/2),y0=p-h;for(let j=0;j<h;j++){const s=rows[j];for(let i=0;i<s.length;i++){const c=s[i];if(c!=='.'&&c!==' ')R(x0+i,y0+j,1,1,TSP_PAL[c])}}}
const TSP={
 plate:['..kkkkkkkk..','.kLLLLLLLLk.','kLDDDDDDDDLk','kLDDDDDDDDLk','.kLLLLLLLLk.','..kkkkkkkk..'],
 mug:['.kkkkk..','kiiiiik.','kwwwWWkk','kwwWWWk.k','kwwWWWk.k','kwwWWWkk.','.kkkkk...'],
 jug:['..kkkk...','.kccCk...','..kcCk...','.kkcCkk..','kccccCCk.','kccccCCkk','kccccCCk.k','kccccCCk.k','kccccCCkk.','.kcccCk...','..kkkk....'],
 goblet:['kkkkkkk','kiiiiik','keeeeEk','.keeEk.','..keE..','..keE..','..keE..','.keeEk.','kkkkkkk'],
 candle:['...y...','..yoy..','...r...','.kkkkk.','.kxxXk.','.kxxXk.','.kxxXk.','.kxxXk.','kkkkkkk','keeeeEk','.kkkkk.'],
 cold:['...k...','.kkkkk.','.kxxXk.','.kxxXk.','.kxxXk.','.kxxXk.','kkkkkkk','keeeeEk','.kkkkk.'],/* the candle, unlit */
 pot:['.....kk.....','.kkkkmmkkkk.','.kmnnnnnnNk.','kkkkkkkkkkkk','knknnnnnNknk','kkknnnnnNkkk','..knnnnnNk..','..knnnnNNk..','..kNNNNNNk..','..kkkkkkkk..','..kk....kk..'],
 pan:['..........kk.','.........khk.','........khk..','.kkkkkkkhk...','kmnnnnnmk....','kmNNNNNmk....','kmNNNNNmk....','.kmmmmmk.....','..kkkkk......']};
/* set out in this order, so two alike are never side by side */
const TBLIT={2:['plate','mug','plate','candle','plate','goblet','plate','jug'],3:['pot','mug','pan','jug','pot','candle','pan','plate']};
/* everything on the furniture is old: colours are dulled, greyed toward dust and darkened a touch; candle and ember flames keep their colour */
/* bugs flush a subtle red when hurt (not white) */
function tblHash(s){let h=Math.imul(s*131+7,0x9e3779b1);h=Math.imul(h^(h>>>16),0x45d9f3b);return(h^(h>>>16))>>>0}
/* what stands on the tile s: its name in TSP, or null */
function tblItem(s,v){const list=TBLIT[tblTop(s,v)],h=tblHash(s);if(!list||h%20<4)return null;const it=list[(s%W+((s/W)|0)*3)%list.length];return it==='candle'&&!(v&8)&&(v&4||(h>>>5)&1)?'cold':it}
/* and where on it (shifted by shoves, null once knocked off) */
function tblSlot(k){if(furn[k]!==FT.TABLE||solid[k]===11)return null;const sh=ftopOf(k),s=fseedOf(k),it=sh&&tblItem(s,tabTop?tabTop[k]:0);if(!it)return null;
  const n=furn[k-W]===FT.TABLE,s2=furn[k+W]===FT.TABLE,h=tblHash(s);return{fn:(R,o,p)=>tblSpr(R,o,p,TSP[it]),ox:7+((h>>>9)%2)+sh[0],oy:(!n&&!s2?8:!n?11:s2?9:7)+((h>>>13)%2)+sh[1],h}}
/* the lit candles on the tables in view, on the grid or pushed loose: put(x, y) for each (drawLights0) */
function tblCandles(i0,i1,j0,j1,put){for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W;if(furn[k]===FT.TABLE&&solid[k]!==11&&!(fburn[k]>0)&&ftopOf(k)&&tblItem(fseedOf(k),tabTop?tabTop[k]:0)==='candle')put(i+.5,j+.5)}
  if(bodies.length&&bodyInit.f===furn)for(const b of bodies)if(!b.dead&&!b.burn&&b.ft===FT.TABLE){const B=bodyBox(b);for(const T of b.tiles)if(T.v.ox!==-128&&tblItem(T.v.seed-1,T.v.tabTop)==='candle')put(...boxWorld(B,T.dx+.5-b.w/2,T.dy+.5-b.h/2))}}
