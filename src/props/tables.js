const WD='#140f18',WM='#2a2230',WT='#3b3045',STT='#444a66',STM='#2c3149',STD='#161a2b',BK=['#3a2440','#23344a','#3c3224','#26392f','#452626','#2e2a48'];
// tables outside the great hall: what's left on top depends on the room
function tblTheme(k){const x=k%W,y=(k/W)|0,r=L1M?L1R.find(q=>q.rects.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)):null,id=r?r.id:'';return /^(kitchen|scullery|larder|pantry)$/.test(id)?'kit':id==='laundry'?'wash':/^(guard|post|barracks|armory)$/.test(id)?'guard':id==='captain'?'capt':id==='pub'?'pub':'dine'}
function tblFlies(R,o,p,h){for(let q=0;q<3;q++){const an=t*(4+q*1.7)+(h%9)+q*2.1;R(o+Math.round(Math.cos(an)*4)-.5,p+Math.round(Math.sin(an*1.3)*1.5),1,1,'#08080c')}}
/* things on tables, chibi: small pixel sprites on the art grid, black outline, two muted tones a material (o: middle, p: the foot) */
const TSP_PAL={k:'#0e0c10',i:'#241c22',L:'#6e6c76',D:'#4c4a54',w:'#7a5c40',W:'#54402e',b:'#86704a',B:'#5e4a32',s:'#4a3622',f:'#6e4a32',F:'#4e3424',g:'#5c6638',G:'#424a2a',x:'#8a8270',X:'#625c4c',y:'#ffb428',o:'#ec6418',r:'#b02810',c:'#7c5c48',C:'#584034',n:'#4c4c54',N:'#343438',m:'#6e6e78',h:'#3e2c1e',t:'#7a7062',T:'#564e44',p:'#6a4a5e',e:'#8a7a4c',E:'#60542e',q:'#5e5c58',Q:'#3e3c3a',u:'#7e6a48',U:'#5a4a32'};
function tblSpr(R,o,p,rows){const h=rows.length,w=Math.max(...rows.map(r=>r.length)),x0=Math.round(o-w/2),y0=p-h;for(let j=0;j<h;j++){const s=rows[j];for(let i=0;i<s.length;i++){const c=s[i];if(c!=='.'&&c!==' ')R(x0+i,y0+j,1,1,TSP_PAL[c])}}}
const TSP={
 plate:['..kkkkkkkk..','.kLLLLLLLLk.','kLDDDDDDDDLk','kLDDDDDDDDLk','.kLLLLLLLLk.','..kkkkkkkk..'],
 meal:['..kkkkkkkk..','.kLLkkkkLLk.','kLDkffFkgDLk','kLDkfFFkgGLk','.kLLkkkkLLk.','..kkkkkkkk..'],
 bowl:['.kkkkkkkk.','kWffffffWk','kwFfFFfFwk','.kwwwwwWk.','..kwwwWk..','...kkkk...'],
 mug:['.kkkkk..','kiiiiik.','kwwwWWkk','kwwWWWk.k','kwwWWWk.k','kwwWWWkk.','.kkkkk...'],
 loaf:['...kkkkkk...','.kkbbbbbbkk.','kbbBbbBbbBbk','kbbbbbbbbbBk','kBbbbbbbbBBk','.kBBBBBBBBk.','..kkkkkkkk..'],
 candle:['...y...','..yoy..','...r...','.kkkkk.','.kxxXk.','.kxxXk.','.kxxXk.','.kxxXk.','kkkkkkk','keeeeEk','.kkkkk.'],
 jug:['..kkkk...','.kccCk...','..kcCk...','.kkcCkk..','kccccCCk.','kccccCCkk','kccccCCk.k','kccccCCk.k','kccccCCkk.','.kcccCk...','..kkkk....'],
 goblet:['kkkkkkk','kiiiiik','keeeeEk','.keeEk.','..keE..','..keE..','..keE..','.keeEk.','kkkkkkk'],
 board:['.kkkkkkkkkkkk.','kwwwwwwwwwwwWk','kwmmmmmmkhhkWk','kwkkkkkkkhhkWk','kwwwwwwwwwwwWk','kWWWWWWWWWWWWk','.kkkkkkkkkkkk.'],
 knife:['kkkkkkkkkk...','kmmmmmmmkhhhk','.kkkkkkkkhhhk','........kkkk.'],
 pot:['.kkkkkkkkk.','kGgggggggGk','kkkkkkkkkkk','knnnnnNNNNk','knnnnNNNNNk','.knnnNNNNk.','..kkkkkkk..'],
 veg:['.g.g...g.g..','..g.....g...','.kkk...kkk..','kttpk.kttpk.','kTppk.kTppk.','.kkk...kkk..'],
 mortar:['......kk','.....kmk','....kmk.','kkkkkkkk','kqiiiiQk','kqqqqQQk','.kqqqQk.','..kkkk..'],
 sack:['...kkk...','..ktttk..','...kTk...','.kktttkk.','kttttttTk','kttttttTk','kttttttTk','ktttttTTk','.kkkkkkk.']};
/* the big dishes down a refectory table's middle */
const TSP_CP={
 roast:['....kkkkkkkk....','..kkFFfffffFkk..','.kFffffffffffFk.','kLkFfffffffffkLk','kLLkFFFFFFFFkLLk','kDLLkkkkkkkkLLDk','.kDDDDDDDDDDDDk.','..kkkkkkkkkkkk..'],
 fruit:['...kkk.kkk.kkk...','..kgggkpppkbbbk..','.kkgGgkpPpkbBbkk.','kwwkkkwkkkwkkkWWk','kwwwwwwwwwwwwwWWk','.kwwwwwwwwwwwWWk.','..kkkkkkkkkkkkk..'],
 pie:['...kkkkkkkkkk...','.kkbbBbbbbBbbkk.','kbbbbbbBbbbbbbBk','kbBbbbbbbbbBbbBk','kLbbbbbbbbbbbbDk','kLLBBBBBBBBBBDDk','.kLLLLLLLLLLLDk.','..kkkkkkkkkkkk..']};
/* what stands on a table is drawn chibi: big enough to read at a glance (a plate about as wide as his head) */
const TBL_S={feast:1,item:1,cp:1};/* the sprites are drawn at their own size on the art grid */
const TI={
 plate:(R,o,p)=>{pxOval(R,o-3.5,p-3,7,3,'#8a8a96');pxOval(R,o-2.5,p-3,5,2,'#c8c8d4');R(o-1,p-2.5,2,1,'#5a3a24')},
 bowl:(R,o,p)=>{pxOval(R,o-3,p-3,6,3,'#6a4428');R(o-2,p-1,4,1,'#4a2e1a');pxOval(R,o-2.5,p-3.5,5,2,'#8a6040');pxOval(R,o-1.5,p-3.5,3,1,'#4a3c26');R(o+1,p-4,3,.8,'#8a8a96');R(o+3.5,p-4.2,1,1,'#a8a8b4')},
 mug:(R,o,p)=>{R(o-1.5,p-5,3,5,'#6a4428');R(o-1.5,p-5,3,1,'#2a1c12');R(o-1.5,p-4,3,1,'#3a3a44');R(o-1.5,p-1.5,3,1,'#3a3a44');R(o+1.5,p-4,1,2.5,'#4a2e1a')},
 tank:(R,o,p)=>{R(o-1.5,p-5,3,5,'#6a6878');R(o-1.5,p-5,3,1,'#a8a6b4');R(o-1.5,p-1,3,1,'#4a4856');R(o+1.5,p-4,1,2.5,'#4a4856');R(o-1.5,p-4,1,3,'#7e7c8c')},
 candle:(R,o,p)=>{pxOval(R,o-2.5,p-2,5,2,'#6a6878');R(o-1,p-4,2,3,'#c8bfa0');R(o-1,p-4,2,1,'#e0d8b8');R(o-.5,p-5,1,1,'#2a2020');R(o+1,p-2.5,1,1,'#d8cfb0')},
 bread:(R,o,p)=>{pxOval(R,o-3,p-3,6,3,'#6a4a2a');pxOval(R,o-2.5,p-3,5,1,'#8a6a3a');R(o-1,p-2,1,1,'#7a8a4a');R(o+1,p-3,1,1,'#8a9a5a')},
 jug:(R,o,p)=>{R(o-2,p-5,4,5,'#7a5a40');R(o-1.5,p-6,3,1,'#7a5a40');R(o-1,p-8,2,2,'#6a4a34');R(o-1,p-8,2,1,'#9a7a58');R(o+2,p-5,1,3,'#5a4030');R(o-2,p-5,1,4,'#8a6a4c');R(o-2,p-1,4,1,'#4a3424')},
 spill:(R,o,p)=>{pxOval(R,o-1,p-2,6,2,'#2e1a14');R(o-3,p-3,4,2,'#6a6878');R(o-3,p-3,4,.7,'#8a8898');pxOval(R,o+.5,p-3.5,1.5,3,'#a8a6b4');R(o+.5,p-2.5,1,1,'#2a2830')},
 board:(R,o,p)=>{R(o-4,p-4,8,4,'#6a4e30');R(o-4,p-4,8,1,'#7e6040');R(o-4,p,8,1,'#3e2c1c');R(o-3,p-2,2,1,'#4e3820');R(o-1,p-3.5,3,2.5,'#8a8a96');R(o-1,p-1.5,3,.7,'#c8c8d4');R(o+2,p-3,3,1,'#3a2414');R(o-3.5,p-1,2,1,'#4a1e1e')},
 knife:(R,o,p)=>{R(o-3,p-1.5,4,1,'#9a9aa6');R(o-3,p-1.5,4,.5,'#c8c8d4');R(o+1,p-1.5,3,1,'#3a2414');R(o-2,p-.5,2,.5,'#4a1e1e')},
 pot:(R,o,p,h)=>{pxOval(R,o-3.5,p-5,7,5,'#2a2a30');R(o-4.5,p-5,1,1.5,'#3a3a44');R(o+3.5,p-5,1,1.5,'#3a3a44');pxOval(R,o-3.5,p-6.5,7,3,'#4a4a54');pxOval(R,o-2.5,p-6,5,2,'#3a4424');R(o-1,p-6,1,1,'#5a6a34');tblFlies(R,o,p-9,h)},
 veg:(R,o,p)=>{for(const[a,b]of[[-3,0],[0,-.5],[2,.5]]){pxOval(R,o+a-1.5,p+b-3,3,3,'#b8a890');R(o+a-.5,p+b-3,1,1,'#6a3a5a');R(o+a-.5,p+b-4.5,1,1.5,'#5a5a30')}R(o-3.5,p-1.5,1,1,'#5a4a30')},
 mortar:(R,o,p)=>{pxOval(R,o-2.5,p-3,5,3,'#6a6a70');pxOval(R,o-2,p-3.5,4,1.5,'#2e2e34');R(o+.5,p-6.5,1,3.5,'#8a8a90');R(o+.5,p-6.5,1,1,'#a8a8b0')},
 sack:(R,o,p)=>{pxOval(R,o-1.5,p-1.5,6,2,'#9a968a');pxOval(R,o-3,p-6,6,6,'#6a5a40');R(o-1,p-7,2,1.5,'#4a3e2c');R(o-1.5,p-7.5,3,1,'#8a7350');R(o-3,p-2,6,1,'#4a3e2c')},
 linen:(R,o,p)=>{R(o-4,p-5,8,5,'#8e8a80');R(o-4,p-5,8,1,'#b0ac9e');R(o-4,p-3,8,1,'#6e6a62');R(o-4,p-1,8,1,'#5e5a52');R(o+2,p-4,1,1,'#6a5a40')},
 basin:(R,o,p)=>{pxOval(R,o-4,p-4,8,4,'#5a5e68');pxOval(R,o-3.5,p-4.5,7,2.5,'#7a7e88');pxOval(R,o-2.5,p-4,5,1.5,'#2e3640');R(o-1,p-4,1,.7,'#4a5a50')},
 iron:(R,o,p)=>{R(o-2.5,p-2,5,2,'#2e2e36');R(o-3,p-1,1,1,'#2e2e36');R(o-2.5,p-2,5,.7,'#4a4a56');R(o-1.5,p-4,1,2,'#2e2e36');R(o+1.5,p-4,1,2,'#2e2e36');R(o-1.5,p-4.5,4,1,'#3a2414')},
 soap:(R,o,p)=>{R(o-1.5,p-2,3,2,'#a8a07a');R(o-1.5,p-2,3,.7,'#c8c09a');R(o+2,p-1.5,3,1,'#6a4a2a');R(o+2,p-.5,3,.5,'#3a2a1a')},
 rag:(R,o,p)=>{pxOval(R,o-3.5,p-3,7,3,'#7e7a70');R(o-2,p-3,2,1,'#9a968a');R(o,p-2,3,1,'#5e5a52');R(o+3,p-1.5,1.5,1,'#7e7a70')},
 basket:(R,o,p)=>{pxOval(R,o-4,p-5,8,5,'#6a5034');for(const a of[-2.5,-.5,1.5])R(o+a,p-4,1,3.5,'#4a3824');pxOval(R,o-3.5,p-6,7,2,'#8e8a80');R(o-1,p-6.5,3,1,'#a8a498')},
 helm:(R,o,p)=>{pxOval(R,o-4,p-2,8,2,'#3a3e48');pxOval(R,o-3,p-6,6,5,'#4e525e');pxOval(R,o-2,p-6,3,1.5,'#7a7e8a');R(o-3,p-2.5,6,.7,'#2a2e36');R(o+1,p-3.5,1,1,'#8a8e9a')},
 dice:(R,o,p)=>{R(o-2.5,p-2,2,2,'#d8d0b8');R(o-2.5,p-.6,2,.6,'#a8a088');R(o-1.8,p-1.6,.7,.7,'#1a1a20');R(o+1,p-1.5,2,2,'#c8c0a8');R(o+1.6,p-1.1,.7,.7,'#6a1a1a')},
 cards:(R,o,p)=>{R(o-4,p-3,3,2,'#b8b098');R(o-1,p-2.5,3,2,'#c8c0a8');R(o+2,p-3.5,3,2,'#a8a088');R(o-3,p-2.5,1,1,'#8a2a2a');R(o,p-2,1,1,'#1a1a20');R(o+3,p-3,1,1,'#8a2a2a')},
 whet:(R,o,p)=>{R(o-3,p-2,5,2,'#5e5e62');R(o-3,p-2,5,.7,'#7e7e84');R(o+2.5,p-1.5,2,1,'#3a3a3e')},
 dagger:(R,o,p)=>{R(o-4,p-1.5,5,1,'#9a9aa6');R(o-4,p-1.5,5,.5,'#c8c8d4');R(o+1,p-2.5,1,3,'#6a5a3a');R(o+2,p-1.5,2.5,1,'#3a2414')},
 coins:(R,o,p)=>{for(const[a,b]of[[-2,0],[0,-1],[1,.5],[-.5,1]]){pxOval(R,o+a-1,p+b-2,2,1.5,'#9a7a30');R(o+a-.5,p+b-2,1,.6,'#d8b060')}},
 ink:(R,o,p)=>{R(o-1.5,p-3,3,3,'#1a1a24');R(o-1.5,p-3,3,1,'#3a3a48');R(o-1,p-1,2,.6,'#2a2a36');R(o+.5,p-7,.8,4,'#d8d0c0');R(o+1,p-8.5,1,2,'#c8c0b0')},
 letter:(R,o,p)=>{R(o-3,p-3,6,3,'#a8966c');R(o-3,p-3,6,.7,'#c0ae84');R(o-2,p-1.5,4,.5,'#7a6a4c');R(o-.5,p-2.5,1.5,1.5,'#8a2a2a')},
 goblet:(R,o,p)=>{R(o-1.5,p-1,3,1,'#8a6a2a');R(o-.5,p-3,1,2,'#8a6a2a');R(o-1.5,p-5,3,2,'#8a6a2a');R(o-1.5,p-5,3,.7,'#d8b060')}};
const TBLIT={pub:[TI.mug,TI.spill,TI.dice,TI.mug,TI.coins,TI.jug,TI.mug,TI.cards],kit:[(R,o,p)=>tblSpr(R,o,p,TSP.board),(R,o,p)=>tblSpr(R,o,p,TSP.knife),(R,o,p)=>tblSpr(R,o,p,TSP.pot),(R,o,p)=>tblSpr(R,o,p,TSP.veg),(R,o,p)=>tblSpr(R,o,p,TSP.mortar),(R,o,p)=>tblSpr(R,o,p,TSP.sack),(R,o,p)=>tblSpr(R,o,p,TSP.bowl),(R,o,p)=>tblSpr(R,o,p,TSP.loaf)],dine:[(R,o,p)=>tblSpr(R,o,p,TSP.bowl),(R,o,p)=>tblSpr(R,o,p,TSP.mug),(R,o,p)=>tblSpr(R,o,p,TSP.loaf),(R,o,p)=>tblSpr(R,o,p,TSP.candle),(R,o,p)=>tblSpr(R,o,p,TSP.jug),(R,o,p)=>tblSpr(R,o,p,TSP.goblet),(R,o,p)=>tblSpr(R,o,p,TSP.meal),(R,o,p)=>tblSpr(R,o,p,TSP.plate)],
 wash:[TI.linen,TI.basin,TI.iron,TI.soap,TI.rag,TI.basket,TI.linen],guard:[TI.tank,TI.dice,TI.cards,TI.helm,TI.whet,TI.dagger,TI.candle,TI.coins,TI.tank],capt:[TI.ink,TI.letter,TI.goblet,TI.candle,TI.letter]};
// centrepieces straddle two tiles: drawn from the eastern one, reaching back over the western one (already drawn)
const TBLCP={
 pub:(R,p,h)=>{TI.jug(R,-3,p);TI.mug(R,2,p);TI.spill(R,4,p+1,h)},
 kit:(R,p,h)=>{tblSpr(R,-3,p,TSP.board);tblSpr(R,4,p-1,TSP.veg);tblFlies(R,0,p-10,h)},
 dine:(R,p,h)=>{tblSpr(R,0,p,TSP_CP.roast);tblFlies(R,0,p-11,h)},
 wash:(R,p,h)=>{pxOval(R,-6,p-6,12,6,'#5a4030');for(const a of[-3.5,0,3])R(a,p-4,1,3.5,'#3a2a1a');R(-5.5,p-3,11,.8,'#3a3a40');pxOval(R,-6,p-7.5,12,3,'#6a5040');pxOval(R,-5,p-7,10,2,'#2a3640');R(-2,p-7,3,.7,'#4a5a4a');R(2,p-6.5,2,.6,'#3e4c52')},
 guard:(R,p,h)=>{TI.cards(R,-3,p);TI.coins(R,3,p-1);TI.dice(R,-1,p+1.5);R(-7,p-2,2,1.5,'#b8b098');R(5,p-3,2.5,1.5,'#a8a088');R(5.5,p-2.5,1,.8,'#1a1a20')},
 capt:(R,p,h)=>{R(-7,p-6,14,6,'#8a7a58');R(-7,p-6,14,1,'#a8966c');R(-7.5,p-6.5,1.5,7,'#9a8a64');R(6,p-6.5,1.5,7,'#9a8a64');R(-7.5,p-.5,1.5,.7,'#6a5a40');R(6,p-.5,1.5,.7,'#6a5a40');
   R(-5,p-4,3,.7,'#5a4a34');R(-2,p-3.5,2,.7,'#5a4a34');R(0,p-4,1,2,'#5a4a34');R(1,p-2.5,3,.7,'#5a4a34');R(-4,p-2,2,.7,'#5a4a34');R(2.5,p-4.5,1,1,'#8a2a2a');R(-3,p-5,.7,.7,'#5a4a34');R(4,p-1.8,1.5,1.2,'#5e5e62')}};
/* everything on the furniture is old: colours are dulled, greyed toward dust and darkened a touch; candle and ember flames keep their colour */
/* bugs flush a subtle red when hurt (not white) */
/* what stands on one table tile, and where (shifted by shoves, null once knocked off): {cp} the centrepiece (drawn from the eastern of its two tiles), else one item fn */
function feastIt(R,ox,ya,it){tblSpr(R,ox,ya,TSP[['plate','meal','loaf','goblet','candle','bowl','mug'][it]])}/* (ox: the place's middle, ya: its foot) */
function tblSlot(k){if(furn[k]!==FT.TABLE)return null;const sh=ftopOf(k);if(!sh)return null;const[sx,sy]=sh,n=furn[k-W]===FT.TABLE,s2=furn[k+W]===FT.TABLE;
  if(feast&&feast[k]){if(feast[k]>1||furn[k+1]===FT.TABLE&&feast[k+1]>1)return null;const w=furn[k-1]===FT.TABLE,it=((fseedOf(k)*2654435761)>>>0)%7,ya=n?0:3;return{fn:(R,o,p)=>feastIt(R,o,p,it),ox:8+sx,oy:ya+10+sy,h:it,s:TBL_S.feast,feast:1}}
  if(solid[k]===11)return null;let qx=0;while(qx<14&&furn[k-qx-1]===FT.TABLE)qx++;let L=qx+1;while(L<16&&furn[k-qx+L]===FT.TABLE)L++;
  const one=!n&&!s2,row=n?1:0,base=k-qx-(n?W:0),th=tblTheme(fseedOf(k)),cq=Math.max(1,L>>1),mx=v=>{v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return(v^(v>>>16))>>>0},h=mx(fseedOf(base)*131+qx*17+row*7+1);
  if(row===0&&L>=2&&qx===cq)return{cp:1,th,p:one?9:13,h,sx,sy};if(row===0&&L>=2&&qx===cq-1||h%20<3)return null;
  const list=TBLIT[th],it=list[(h>>>4)%list.length];return{fn:it,ox:7+((h>>>9)%2)+sx,oy:(one?7+((h>>>13)%2):row?5+((h>>>13)%3):9+((h>>>13)%3))+sy,h,s:TBL_S.item}}
