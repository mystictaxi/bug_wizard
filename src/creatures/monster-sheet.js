// A MONSTER'S SPRITE SHEET: one made in the arena's monster maker saved out as a PNG to draw over, and a painted one read back in as its art
// (the panel: src/modes/arena.js). Laid out like the sheets in art/ (art/README.md): five rows, S SE E NE N (the west three are those mirrored),
// a column for each pose, every cell the same size at the game's own scale, see-through round it. Under the last row are the colours to paint with:
// each one's lit tone and its shadow below it. The game lights it as it does every sheet, so no light or shade of its own goes in.
//   a cell: cw wide, its middle the creature's; ch high, the last eighth of it below the ground it stands on
//   def.sheet = {u  the picture, one pixel an art pixel     n  how many columns     R  the colours used in it: material -> [black, shadow, lit, lit]}
const MSH={cols:[[0,''],[1,''],[-1,''],[0,'wind'],[0,'strike'],[0,'hold']],nm:['standing','step','other step','wind-up','strike','holding on'],strip:24,sw:8,max:480};
const mshCol=(step,arm,air,n)=>arm==='wind'?3:arm==='strike'?4:arm==='hold'?5:air&&n>6?step<0?7:6:step>0?1:step<0?2:0;
/* the columns a creature's sheet has: one that always flies has its wing beats for steps, one that does both has two more for them. Their names with them */
function mshCols(d){const w=protoWay(d);return w==='fly'?MSH.cols.map(([s,a])=>[s,a,1]):w==='both'?[...MSH.cols,[1,'',1],[-1,'',1]]:MSH.cols}
const mshNames=d=>{const w=protoWay(d),L=MSH.nm.slice();if(w==='fly'){L[1]='wings up';L[2]='wings down'}return w==='both'?[...L,'flying, wings up','flying, wings down']:L};
/* every colour a sheet is read by, "#rrggbb" -> [material, tone]: the creature's own first, then the game's palette. R their ramps */
function mshKey(ramps){const K={'#000000':['K',0]},R={},add=(m,r)=>{let on=0;for(const s of[2,1])if(!K[r[s]]){K[r[s]]=[m,s];on=1}if(on)R[m]=r};let i=0;for(const q of ramps)for(const m in q)add('m'+i++,pmRamp(q)[m]);
  for(const[p]of PR_PAL)add('p'+p.slice(1),['#0a0a14',pmDim(p),p,p]);return{K,R}}
/* its drawings for a facing: with limbs, a grid a pose; without any it only has the one */
const mshGrid=(sp,v,[step,arm,air])=>sp.limbs.length||sp.sheet?limbGrid(sp,v,step,arm,air):sp.G[v];
function mshCanvas(d){const sp=protoSprite(d);if(!sp)return null;const sw=monSwap(d.col),cols=mshCols(d),G=PR_ROWS.map((_,v)=>cols.map(c=>mshGrid(sp,v,c))),all=G.flat(),{K,R}=mshKey([...new Set(all.map(g=>g.ramp))].map(r=>monRamp(r,sw))),
    [hw,up,dn]=all.reduce(([a,b,c],g)=>{for(let k=0;k<g.M.length;k++)if(g.M[k]){const x=k%g.W-(g.W>>1),y=(k/g.W|0)-(g.H-sp.foot);a=Math.max(a,x+1,-x);b=Math.max(b,-y);c=Math.max(c,y+1)}return[a,b,c]},[23,0,0])/* how far it reaches to a side, above the ground and below it */,cw=2*(hw+1),ch=8*Math.ceil(Math.max((up+1)/7,dn+1,6)),foot=ch/8,c=document.createElement('canvas');c.width=cw*cols.length;c.height=ch*5+MSH.strip;const g=c.getContext('2d');
  G.forEach((L,v)=>L.forEach((q,i)=>{const ramp=pmRamp(monRamp(q.ramp,sw)),ox=i*cw+cw/2-(q.W>>1),oy=(v+1)*ch-foot-(q.H-sp.foot);for(let y=0;y<q.H;y++)for(let x=0;x<q.W;x++){const m=q.M[x+y*q.W];if(!m)continue;g.fillStyle=m==='K'?'#000000':ramp[m][Math.max(1,Math.min(2,q.S[x+y*q.W]))];g.fillRect(ox+x,oy+y,1,1)}}));
  /* the colours */let x=0;for(const m of['K',...Object.keys(R)]){if(x+MSH.sw>c.width)break;for(const s of[2,1]){g.fillStyle=m==='K'?'#000000':R[m][s];g.fillRect(x,ch*5+MSH.strip-MSH.sw*(s===2?2:1),MSH.sw,MSH.sw)}x+=MSH.sw}
  return c}
/* a painted sheet, from its pixels -> {R, ...} ready to keep, or null if it isn't laid out as one. One saved bigger by whole steps is brought back down */
function mshShrink(I,n){for(let k=8;k>1;k--){const{w,h,D}=I;if(w%k||h%k||!mshFits(w/k,h/k,n))continue;const P=new Uint32Array(D.buffer,D.byteOffset,w*h);let ok=1;for(let y=0;y<h&&ok;y++)for(let x=0;x<w;x++)if(P[x+y*w]!==P[x-x%k+(y-y%k)*w]){ok=0;break}
    if(ok){const W0=w/k,H0=h/k,o=new Uint32Array(W0*H0);for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)o[x+y*W0]=P[x*k+y*k*w];return{w:W0,h:H0,D:new Uint8ClampedArray(o.buffer)}}}
  return mshFits(I.w,I.h,n)?I:null}
const mshFits=(w,h,n)=>w%n===0&&w/n>=8&&w<=MSH.max*n&&(h-MSH.strip)%40===0&&h>MSH.strip+80&&h<=MSH.max*5+MSH.strip;
function mshHex(D,o){return'#'+(1<<24|D[o]<<16|D[o+1]<<8|D[o+2]).toString(16).slice(1)}
function mshNear(K,h){if(K[h])return K[h];const c=pmRgb(h);let b=null,bd=1e9;for(const q in K){const p=pmRgb(q),d=(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2;if(d<bd){bd=d;b=K[q]}}return K[h]=b}
function mshRead(I,d){const cols=mshCols(d);I=mshShrink(I,cols.length);if(!I)return null;const sp=protoSprite(d),{K,R}=mshKey(sp?[...new Set((sp.sheet||[]).concat(sp.sheet?[]:PR_ROWS.flatMap((_,v)=>cols.map(c=>mshGrid(sp,v,c)))).map(g=>g.ramp))].map(r=>monRamp(r,monSwap(d.col))):[]),used={};let n=0;
  const end=I.w*(I.h-MSH.strip)*4;for(let o=0;o<end;o+=4)if(I.D[o+3]>=128){n++;const m=mshNear(K,mshHex(I.D,o))[0];if(m!=='K')used[m]=R[m]}if(!n)return null;
  const c=document.createElement('canvas');c.width=I.w;c.height=I.h;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(I.D),I.w,I.h),0,0);return{u:c.toDataURL('image/png'),R:used,n:cols.length}}
/* one kept in a file or a map, read back in */
function mshTake(o){if(!o||typeof o!=='object'||typeof o.u!=='string'||o.u.length>3e6||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(o.u))return null;const R={};for(const m in o.R||{})if(/^[mp][0-9a-f]{1,6}$/.test(m)&&Array.isArray(o.R[m])&&o.R[m].length===4&&o.R[m].every(h=>/^#[0-9a-f]{6}$/.test(h)))R[m]=o.R[m].slice();return{u:o.u,R,n:o.n===8?8:6}}
/* a picture's pixels, full size */
function mshPix(u){return new Promise(res=>{const im=new Image();im.onload=()=>{const w=im.naturalWidth,h=im.naturalHeight;if(!w||w>8*MSH.max*8||h>8*MSH.max*6)return res(null);const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(im,0,0);res({w,h,D:g.getImageData(0,0,w,h).data})};im.onerror=()=>res(null);im.src=u})}
/* the grids of a def's sheet, facing by facing, a grid a pose; null while it loads */
const MSH_G=new Map();
function mshGrids(s){if(MSH_G.has(s.u))return MSH_G.get(s.u);MSH_G.set(s.u,null);const N=s.n||6;mshPix(s.u).then(I=>{if(!I||!mshFits(I.w,I.h,N)){MSH_G.set(s.u,[]);return}const K={'#000000':['K',0]},cw=I.w/N,ch=(I.h-MSH.strip)/5,L=[];for(const m in s.R)for(const q of[2,1])if(!K[s.R[m][q]])K[s.R[m][q]]=[m,q];
    for(let v=0;v<5;v++)for(let i=0;i<N;i++){const M=new Array(cw*ch).fill(''),S=new Uint8Array(cw*ch);for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const o=((v*ch+y)*I.w+i*cw+x)*4;if(I.D[o+3]<128)continue;const q=mshNear(K,mshHex(I.D,o));M[x+y*cw]=q[0];S[x+y*cw]=q[1]}L.push({M,S,W:cw,H:ch,ramp:s.R})}
    MSH_G.set(s.u,L)});return null}
/* the creature standing, cut out of its cell above the ground: the body of a monster that is only a sheet */
function mshBody(g){const foot=g.H/8;let x0=g.W,x1=-1,y0=g.H;for(let y=0;y<g.H-foot;y++)for(let x=0;x<g.W;x++)if(g.M[x+y*g.W]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y)}if(x1<0)return{...g,M:['K'],S:new Uint8Array(1),W:1,H:1};
  const W0=x1-x0+1,H0=g.H-foot-y0,M=[],S=new Uint8Array(W0*H0);for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const o=x+x0+(y+y0)*g.W;M.push(g.M[o]);S[x+y*W0]=g.S[o]}return{M,S,W:W0,H:H0,ramp:g.ramp}}
