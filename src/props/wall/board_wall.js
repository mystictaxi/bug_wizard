// BOARD WALL: the inside of an old wooden house (the abandoned house): wide upright boards, no two the same width, black gaps between them, on a
// heavy skirting board. Old and neglected: split ends, long cracks, knots, a board broken off low down with the dark showing behind it, a short
// one nailed across a split, damp climbing from the floor. In the furniture's own walnut (WOODK: the palette pass gives it the same four browns).
// A map asks for it with "walls": "boards" (levels/README.md); WALL_KIND holds what each kind of wall is:
//   tex()  its picture, repeating (sizes: powers of two)   foot  1: the picture's bottom row stands on the floor (else it runs on with the map's rows)
//   cap    its top, seen from above: [body, far edge, near edge]   wood  1: marked as wood for the palette pass, no warm cast   bare  1: no stone dressing (niches, gargoyles) on it
piece('board_wall',{kind:'edge',label:'Board wall (the abandoned house, inside)',studio:['board_wall'],drawnBy:'drawWalls (src/render/walls.js), WALL_KIND'});
const WALL_KIND={stone:{tex:()=>WALLT||(buildWallTex(),WALLT),cap:['#1b2050','#262d68','#0b0e26']},crypt:{tex:()=>cryWallTex(),cap:['#1b2050','#262d68','#0b0e26']},
  boards:{tex:()=>boardWallTex(),foot:1,cap:['#38281b','#4e3625','#0a0604'],wood:1,bare:1}};
/* the map's own kind of wall */
const wallKind=()=>CRM?WALL_KIND.crypt:L1M&&L1&&WALL_KIND[L1.walls]||WALL_KIND.stone;
/* wood in a wall, told to the palette pass (keep mask, one flat code: crt-shader.js wd): it takes the furniture's browns, never the stone's blue or a flame's orange */
const WOODK='#993366';
function woodKeep(x,y,w,h){if(!NESA||!CMK||ctx===CMK.g)return;const g=CMK.g;g.save();g.setTransform(ctx.getTransform());g.globalAlpha=1;g.fillStyle=WOODK;const u=PIXS()/* whole art pixels: a half-covered edge pixel would blend the code */,x0=Math.round(x/u)*u,y0=Math.round(y/u)*u;g.fillRect(x0,y0,Math.round((x+w)/u)*u-x0,Math.round((y+h)/u)*u-y0);g.restore();CMK.any=1}
let BOARDT=null;
function boardWallTex(){if(BOARDT)return BOARDT;const S=128,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),rn=seedRng(7741),ri=n=>Math.floor(rn()*n),R=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y,w,h)};
  const K='#0a0604',SH='#2a1c12',LO='#38281b',MD='#4e3625',HI='#62442e',SK=7/* the skirting's height */,F=S-SK/* the boards' foot */;
  const WD=[11,9,12,10,12,8,11,10,12,9,13,11],DK=[0,1,0,0,1,0,1,0,0,1,0,0]/* the darker boards */,XS=[];R(0,0,S,S,K);let x=0;
  WD.forEach((w,i)=>{XS.push(x);const b=DK[i]?LO:MD,l=DK[i]?MD:HI,d=DK[i]?SH:LO,iw=w-1;R(x,0,iw,F,b);R(x,0,1,F,l);R(x+iw-1,0,1,F,d);
    /* the grain: a few long runs a shade down, two wide so they read, never across a gap */for(let q=0;q<3;q++){const h=8+ri(16),a=x+2+ri(Math.max(1,iw-5));R(a,ri(F-h),2,h,d)}
    /* a butt joint: the board is two lengths, their ends not quite meeting */if(i%3===1){const y=30+ri(50);R(x,y,iw,1,K);R(x,y+1,iw,1,l);for(const yy of[y-4,y+4]){R(x+2,yy,1,1,K);R(x+iw-3,yy,1,1,K)}}
    /* a knot */if(rn()<.5){const kx=x+3+ri(Math.max(1,iw-6)),ky=12+ri(F-40);R(kx-1,ky,4,4,d);R(kx,ky+1,2,2,K)}x+=w});
  /* nails, two to a board, where the beams behind run */for(const y of[F-14,F-50,F-86])XS.forEach((a,i)=>{R(a+2,y,1,1,K);R(a+WD[i]-4,y,1,1,K)});
  /* long splits, jogging a pixel as they climb */for(const[i,y0,n]of[[2,F-46,26],[7,F-84,30],[10,F-30,22]]){let a=XS[i]+(WD[i]>>1);for(let q=0;q<n;q++){R(a,y0+q,1,1,K);if(q%6===5)a+=rn()<.5?1:-1}}
  /* one board broken off low down: a jagged end over the dark, a stub left at the foot */{const i=4,a=XS[i],w=WD[i]-1,t=F-25;R(a,t,w,17,K);for(let q=0;q<w;q++){const j=[3,5,2,6,4,7,3,1,4,2,5][q%11];R(a+q,t,1,j,LO);const s=[2,4,1,3,5,2,4,3,1,2,3][q%11];R(a+q,F-8-s,1,s,LO)}}
  /* a short board nailed across the split one */{const a=XS[7]-3,w=WD[7]+5,y=F-70;R(a-1,y-1,w+2,9,K);R(a,y,w,7,MD);R(a,y,w,1,HI);R(a,y+6,w,1,LO);for(const q of[2,w-3]){R(a+q,y+2,1,1,K);R(a+q,y+4,1,1,K)}}
  /* the skirting: one heavy board along the floor, scuffed, in two lengths */R(0,F-1,S,1,K);R(0,F,S,SK,LO);R(0,F,S,1,MD);R(0,S-1,S,1,K);for(const a of[40,104]){R(a,F,1,SK,K)}for(let q=0;q<9;q++)R(ri(S-5),F+2+ri(3),2+ri(4),2,SH);
  /* damp climbing from the floor: the boards' feet a shade down, ragged board to board */XS.forEach((a,i)=>{for(let q=0;q<WD[i]-1;q++){const h=3+((i*5+q*3)%4)+(i%4===2?5:0),I=g.getImageData(a+q,F-1-h,1,h),D=I.data;for(let p=0;p<D.length;p+=4)if(D[p]>20){D[p]=D[p]*.76|0;D[p+1]=D[p+1]*.76|0;D[p+2]=D[p+2]*.76|0}g.putImageData(I,a+q,F-1-h)}});
  return BOARDT=c}
