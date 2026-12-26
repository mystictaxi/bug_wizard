// ---- the bitmap font: 5x7 capitals in a 6x8 cell, baked once per colour into a strip, drawn at whole device pixels
const TFONT={A:'01110100011000111111100011000110001',B:'11110100011000111110100011000111110',C:'01110100011000010000100001000101110',D:'11110100011000110001100011000111110',
E:'11111100001000011110100001000011111',F:'11111100001000011110100001000010000',G:'01111100001000010011100011000101111',H:'10001100011000111111100011000110001',
I:'01110001000010000100001000010001110',J:'00111000100001000010000101001001100',K:'10001100101010011000101001001010001',L:'10000100001000010000100001000011111',
M:'10001110111010110101100011000110001',N:'10001100011100110101100111000110001',O:'01110100011000110001100011000101110',P:'11110100011000111110100001000010000',
Q:'01110100011000110001101011001001101',R:'11110100011000111110101001001010001',S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100',
U:'10001100011000110001100011000101110',V:'10001100011000110001100010101000100',W:'10001100011000110101101011010101010',X:'10001100010101000100010101000110001',
Y:'10001100011000101010001000010000100',Z:'11111000010001000100010001000011111','0':'01110100011001110101110011000101110','1':'00100011000010000100001000010001110',
'2':'01110100010000100010001000100011111','3':'11111000100010000010000011000101110','4':'00010001100101010010111110001000010','5':'11111100001111000001000011000101110',
'6':'00110010001000011110100011000101110','7':'11111000010001000100010000100001000','8':'01110100011000101110100011000101110','9':'01110100011000101111000010001001100',
'.':'00000000000000000000000000110001100',',':'00000000000000000000011000010001000',"'":'01100001000100000000000000000000000','?':'01110100010000100010001000000000100',
'!':'00100001000010000100001000000000100','-':'00000000000000011111000000000000000',':':'00000011000110000000011000110000000','[':'01110010000100001000010000100001110',
']':'01110000100001000010000100001001110','>':'01000001000001000001000100010001000','<':'00010001000100010000010000010000010','/':'00001000100001000100010001000010000',
'(':'00010001000100001000010000010000010',')':'01000001000001000010000100010001000','"':'01010010100000000000000000000000000','=':'00000000001111100000111110000000000',' ':'00000000000000000000000000000000000'};
const TCH=Object.keys(TFONT),TFC={};
function tFontStrip(col){if(TFC[col])return TFC[col];const c=document.createElement('canvas');c.width=TCH.length*5;c.height=7;const g=c.getContext('2d');g.fillStyle=col;TCH.forEach((ch,i)=>{const s=TFONT[ch];for(let q=0;q<35;q++)if(s[q]==='1')g.fillRect(i*5+q%5,(q/5)|0,1,1)});return TFC[col]=c}
function tText(g,str,x,y,U,col){const st=tFontStrip(col);g.imageSmoothingEnabled=false;for(const ch0 of str){const ch=ch0.toUpperCase(),i=TCH.indexOf(ch in TFONT?ch:'?');g.drawImage(st,i*5,0,5,7,x,y,5*U,7*U);x+=6*U}return x}
function tWrap(str,cols){const out=[];let line='';for(const w of str.split(' ')){if(!line)line=w;else if(line.length+1+w.length<=cols)line+=' '+w;else{out.push(line);line=w}while(line.length>cols){out.push(line.slice(0,cols));line=line.slice(cols)}}if(line)out.push(line);return out}

/* the chunky face: the same capitals two pixels thick (each one doubled a pixel to the right, NES style), in a 7x8 cell, with a
   one-pixel outline baked round it so it reads over the world. M, N, W, K, Q, R and X are drawn by hand (doubling fills them in). */
const TBOLD={M:['##..##','######','######','##..##','##..##','##..##','##..##'],N:['##..##','###.##','######','######','##.###','##..##','##..##'],
 W:['##..##','##..##','##..##','##..##','######','######','##..##'],K:['##..##','##.##.','####..','###...','####..','##.##.','##..##'],
 Q:['.####.','##..##','##..##','##..##','##.###','##.##.','.##.##'],R:['#####.','##..##','##..##','#####.','####..','##.##.','##..##'],
 X:['##..##','##..##','.####.','..##..','.####.','##..##','##..##'],'×':['......','##..##','.####.','..##..','.####.','##..##','......'],
 '+':['......','..##..','..##..','######','..##..','..##..','......']};
function tBoldBits(ch){if(TBOLD[ch])return TBOLD[ch].join('').replace(/#/g,'1').replace(/\./g,'0');const s=TFONT[ch]||TFONT['?'];let o='';
  for(let y=0;y<7;y++)for(let x=0;x<6;x++)o+=(x<5&&s[y*5+x]==='1')||(x>0&&s[y*5+x-1]==='1')?'1':'0';return o}
/* the dragons' own letters: claw marks, thirteen of them for our twenty-six, so nobody can work them out. dragonRunes: a line written in them */
[['##..##','.##.##','..###.','...##.','..##..','.##...','##....'],['....##','##.##.','.###..','..##..','..###.','.##.##','##....'],['######','....##','...##.','######','.##...','##....','######'],
 ['##....','####..','##.##.','##..##','....##','...##.','..##..'],['..##..','.####.','##..##','..##..','##..##','.####.','..##..'],['##..##','##..##','.####.','....##','##..##','.##.##','..##..'],
 ['..####','.##...','##.##.','..##..','.##.##','...##.','####..'],['##....','.##...','..####','.##...','##....','.##...','..####'],['....##','...##.','######','..##..','######','.##...','##....'],
 ['##.##.','##.##.','.##.##','.##.##','##.##.','##.##.','.##.##'],['..##..','..##..','##..##','##..##','.####.','..##..','##..##'],['#####.','....##','..###.','.##...','..###.','....##','#####.'],
 ['.##...','##.##.','...###','..##..','###...','.##.##','...##.']].forEach((r,i)=>TBOLD[String.fromCharCode(0xE000+i)]=r);
const dragonRunes=s=>String(s).toUpperCase().replace(/[^A-Z ]/g,'').replace(/[A-Z]/g,c=>String.fromCharCode(0xE000+(c.charCodeAt(0)-65)*5%13));
const TBCH=TCH.concat(Object.keys(TBOLD).filter(k=>!(k in TFONT))),TBC={};
/* a strip of 8x9 cells, the glyph at (1,1); ol: the outline round it instead of the glyph */
function tBoldStrip(col,ol){const key=col+(ol?'|o':'');if(TBC[key])return TBC[key];const c=document.createElement('canvas');c.width=TBCH.length*8;c.height=9;const g=c.getContext('2d');g.fillStyle=col;
  TBCH.forEach((ch,i)=>{const b=tBoldBits(ch),on=(x,y)=>x>=0&&y>=0&&x<6&&y<7&&b[y*6+x]==='1';for(let y=-1;y<8;y++)for(let x=-1;x<7;x++){let v=on(x,y);if(ol&&!v)for(let dy=-1;dy<=1&&!v;dy++)for(let dx=-1;dx<=1;dx++)if(on(x+dx,y+dy)){v=true;break}if(v)g.fillRect(i*8+1+x,1+y,1,1)}});return TBC[key]=c}
/* chunky text at (x,y) (top left of the letters), U screen px a font pixel; oc: the outline's colour (none if left out). Returns the x after it */
function tBig(g,str,x,y,U,col,oc){str=String(str).replace(/…/g,'...').toUpperCase();const idx=[...str].map(ch=>{const i=TBCH.indexOf(ch);return i<0?TBCH.indexOf('?'):i});g.imageSmoothingEnabled=false;
  if(oc){const o=tBoldStrip(oc,1);idx.forEach((i,k)=>g.drawImage(o,i*8,0,8,9,x+(k*7-1)*U,y-U,8*U,9*U))}
  const st=tBoldStrip(col);idx.forEach((i,k)=>g.drawImage(st,i*8+1,1,6,7,x+k*7*U,y,6*U,7*U));return x+idx.length*7*U}
function tBigW(str,U){return Math.max(0,[...String(str).replace(/…/g,'...')].length*7-1)*U}
/* the phone's layout (the view a square across the width, the HUD in strips above and below): words and icons a size smaller */
function PHN(){return typeof VIEW!=='undefined'&&VIEW.on&&!VIEW.side}
/* aligned: al 'left' | 'center' | 'right' about x */
function tBigA(g,str,x,y,U,col,oc,al){const w=tBigW(str,U);return tBig(g,str,al==='right'?x-w:al==='center'?Math.round(x-w/2):x,y,U,col,oc)}
/* what someone says, over their head: chunky capitals in a dark box with a black rim and a stepped tail, wrapped to fit the view;
   kept off the player (above, else below, else to the side). fx, fy: the speaker's feet on screen */
function npcSay(s,fx,fy){const c=ctx,P_=TALK_PAL,ph=VW<700,U=PHN()?2:3,zs=(!STUDIO&&ZOOM.s)||1,vx0=VIEW.on?VW/2+(VIEW.x-VW/2)/zs:0,vw=VIEW.on?VIEW.w/zs:VW,/* drawn under the zoom (draw.js): the view's edges as they sit before it */str=String(s).replace(/…/g,'...'),c0=Math.max(8,Math.min(20,Math.floor((vw-16-8*U)/(7*U)))),L0=tWrap(str,c0),L=tWrap(str,Math.min(c0,Math.ceil(str.length/L0.length)+3))/* even lines */,
  pw=3*U,w=Math.max(...L.map(l=>tBigW(l,U)))+2*pw,h=L.length*10*U-3*U+2*pw+U,px=X(P.x),py=Y(P.y),pl=px-TS*.7,pr=px+TS*.7,pt=py-TS*1.2,pb=py+TS*.6,
  hit=(bx,by)=>bx-w/2<pr&&bx+w/2>pl&&by-h<pb&&by+2*U>pt;
  const vy0=VIEW.on?VIEW.y:0,vh=(VIEW.on?VIEW.h:VH)-(PHN()&&EVTD&&EVTD.m&&EVTD.a>0?34:0)/* a phone: clear of the line at the bottom (sayWhy, big events) */,inV=yy=>yy-h-3*U>=vy0+4&&yy+3*U<=vy0+vh-4;
  let x=fx,y=Math.round(fy-TS*1.05)-(PHN()?8:0)/* the phone's smaller box: clear of the Action arrow */,up=true;if(hit(x,y)||!inV(y)){const yb=Math.round(fy+TS*.55)+h+3*U;if(!hit(x,yb)&&inV(yb)){y=yb;up=false}else x=fx<px?pl-w/2-4:pr+w/2+4}
  y=Math.max(vy0+h+3*U+4,Math.min(vy0+vh-3*U-4,y));
  x=Math.round(Math.max(vx0+w/2+4,Math.min(vx0+vw-w/2-4,x)));const bx=x-w/2,by=y-h,tx=Math.round(Math.max(bx+3*U,Math.min(bx+w-4*U,fx-U)));
  c.fillStyle=P_.k;c.fillRect(bx-U,by-U,w+2*U,h+2*U);c.fillStyle=P_.B;c.fillRect(bx,by,w,h);c.fillStyle=P_.n;c.fillRect(bx+U,by+U,w-2*U,h-2*U);
  /* the tail: three steps narrowing toward the speaker */for(let k=0;k<3;k++){const ww=(3-k)*2*U,yy=up?y+k*U:by-(k+1)*U;c.fillStyle=P_.k;c.fillRect(tx-ww/2-U,yy,ww+2*U,U);c.fillStyle=P_.B;c.fillRect(tx-ww/2,yy,ww,U)}
  L.forEach((l,i)=>tBigA(c,l,x,by+pw+i*10*U,U,P_.w,null,'center'))}
