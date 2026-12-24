// ---------- map ----------
let FLOORT=null,WALLT=null,doorMask=null;
function buildWallTex(){// big ashlar blocks (2 tiles wide, 1 tall), staggered, tileable 64x64 texels
  const S=64,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S),D=id.data,MK=new Uint8Array(S*S);let h=424242;const rn=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)/4294967296;
  const own=new Int16Array(S*S),tone=[];let n=0;for(let row=0;row<4;row++){const off=(row%2)*16;for(let b=0;b<2;b++){tone.push({t:(rn()-.5)*9,chip:rn()<.35,cx:Math.floor(rn()*28)+2,cy:Math.floor(rn()*12)+2});for(let yy=0;yy<16;yy++)for(let xx=0;xx<32;xx++)own[((off+b*32+xx)%S)+(row*16+yy)*S]=n;n++}}
  const at=(x,y)=>own[((x+S)%S)+((y+S)%S)*S];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=at(x,y),T=tone[o];let r=17+T.t,gg=21+T.t,b=60+T.t*1.6;
    const eR=at(x+1,y)!==o,eB=at(x,y+1)!==o,eL=at(x-1,y)!==o,eT=at(x,y-1)!==o;
    if(eB||eR){r=7;gg=8;b=24;MK[x+y*S]=1}else if(eT){r+=14;gg+=18;b+=46}else if(eL){r+=8;gg+=10;b+=26}else if(at(x,y+2)!==o||at(x+2,y)!==o){r-=5;gg-=6;b-=14}
    const lx=((x-(at(x,y)%2?0:0))%32+32)%32;if(T.chip&&Math.abs(x%32-T.cx)<2&&Math.abs((y%16)-T.cy)<2){r-=6;gg-=7;b-=18}
    const nz=rn();if(MK[x+y*S]){r=2;gg=2;b=8}/* nes: clean blocks, black joints */
    const q=(x+y*S)*4;D[q]=r;D[q+1]=gg;D[q+2]=b;D[q+3]=255}
  g.putImageData(id,0,0);WALLT=c}
function wallTexCol(i,wy0,wy1,x,yb,jb){// draw world-anchored wall texture for column i between world rows wy0..wy1 (tiles); yb = screen y of world row jb
  const KD=wallKind()/* the map's kind of wall (props/wall/board_wall.js) */,WT=KD.tex(),tw=WT.width,th=WT.height,oy=KD.foot?jb:0;let wy=wy0;while(wy<wy1-1e-6){const ty=Math.round((((wy-oy)*16)%th+th)%th*1e4)/1e4%th,take=Math.min(wy1-wy,(th-ty)/16);ctx.drawImage(WT,(i*16)%tw,ty,16,take*16,x,Math.round(yb-(jb-wy)*TS),TS,Math.ceil(take*TS));wy+=take}}
function buildFloor(){// tileable 4x4-tile castle flagstone texture (two tones: chambers / halls)
  FLOORT=[];for(const th of[0,1]){const S=64,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S),D=id.data,MK=new Uint8Array(S*S);let h=th?987654:123457;const rn=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)/4294967296;
    const base=[30,34,74],own=new Int16Array(S*S).fill(-1),stones=[];
    for(let row=0;row<4;row++){const y0=row*16;let x=(row%2)*8,left=S;const ws=[];while(left>0){ws.push(16);left-=16}
      for(const w of ws){const id2=stones.length,tone=(rn()-.5)*10;stones.push({tone,crack:rn()<.18});for(let yy=0;yy<16;yy++)for(let xx=0;xx<w;xx++){own[((x+xx)%S)+(y0+yy)*S]=id2}x+=w}}
    const at=(x,y)=>own[((x+S)%S)+((y+S)%S)*S];
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=at(x,y),st=stones[o];let r=base[0]+st.tone,gg=base[1]+st.tone,b=base[2]+st.tone*1.4;
      const edgeR=at(x+1,y)!==o,edgeB=at(x,y+1)!==o,edgeL=at(x-1,y)!==o,edgeT=at(x,y-1)!==o;
      if(edgeR||edgeB){r=10;gg=11;b=26;MK[x+y*S]=1}                       // mortar
      else if(edgeT||edgeL){r+=10;gg+=11;b+=22}               // worn top-left lip catches light
      else if(at(x+2,y)!==o||at(x,y+2)!==o){r-=5;gg-=5;b-=9}  // shadowed bottom-right
      const n=rn();if(MK[x+y*S]){r=2;gg=2;b=8}
      if(st.crack&&!edgeR&&!edgeB&&((x*7+y*3+o*11)%23===0||((x+y+o)%9===0&&(x*y+o)%5===0))){r=12;gg=13;b=30}
      const q=(x+y*S)*4;D[q]=r;D[q+1]=gg;D[q+2]=b;D[q+3]=255}
    g.putImageData(id,0,0);FLOORT.push(c)}for(const k of FLOORK)FLOORT.push(floorTex(k))}
let dripSpots=[],fallers=[],splashes=[];let ripples=[],drips=[],WATERF=null,wpools=[];let mapSeed=0,furn=null,fdir=null,fheat=null,fburn=null,fgen=null,fcaught=null,smoulder=[],igniteQ=[],water=null,burning=[],bones=[],loot=[],closets=[],altars=[],fountains=[];
const FT={TABLE:1,CHAIR:2,BARREL:3,CRATE:4,PEW:5,BED:6,RACK:9,DOOR:10,FOUNT:11,OVEN:17,CAULD:18,BLOCK:19,SACK:20,BIER:21,HEAP:22,CANDST:23,RUBBLE:25,CHEST:27,CHESTO:28,STATUE:29,DESK:30,HALTAR:31,BOOKCASE:32,BSTACK:33,NSTAND:34,BHEAP:35,STEPS:36};let covers=[],coverOf=null,runners=[],runAt=null;
function seedRng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function newSeed(){mapSeed=(Math.random()*4294967296)>>>0;try{localStorage.setItem('wx_seed',mapSeed);localStorage.setItem('wx_seedjob',job)}catch(e){}}
