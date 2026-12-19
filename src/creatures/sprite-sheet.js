// SPRITE SHEETS: a creature drawn by hand as a PNG instead of built from parts. The sheet is painted only in key colours, one for each material
// and tone (lit top, shadowed side), black for the outline, and the kept colours (the eyes); the loader reads it back into the same grid pmGrid
// makes ({M,S,W,H}), so pmLit lights it exactly as before: the light's step, the far side a step down, the warm rim on the outline toward a flame,
// the eyes kept bright (and haloed by the eye glow). Rows are the five drawn facings (S, SE, E, NE, N; SW, W and NW are those mirrored), columns
// the frames, every cell the same size. The key colours are the creature's own at full light, so the sheet looks like it; a pixel painted off
// the key goes to the nearest key colour. Anything below the last row (the swatch strip) is ignored.
/* the key: ramp[m][1] is m's shadowed side, ramp[m][2] its lit top (pmLit at full light), black the outline, keep[m] a colour drawn as it is */
function sprKey(ramp,keep){const K={'#000000':['K',0]};for(const m in ramp)for(const s of[1,2]){const c=ramp[m][s].toLowerCase();if(K[c])console.warn('sprite key: '+m+s+' shares '+c+' with '+K[c].join(''));K[c]=[m,s]}
  for(const m in keep||{})K[keep[m].toLowerCase()]=[m,1];return K}
function sprSheet(url,cw,ch,rows,cols,key,onload){const S={ready:0,cw,ch,rows,cols,G:[]};{const inv={};for(const h in key)inv[key[h].join('')]=h;S.dump=()=>S.G.map(G=>G.M.map((m,i)=>m?(m==='K'?'#000000':inv[m+G.S[i]]||inv[m+'1']):''))}/* the cells in key colours: tools/art/bake.js --check */if(typeof Image==='undefined')return S;
  const ks=Object.keys(key).map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),key[h]]),near=(r,g,b)=>{let bk=null,bd=1e9;for(const k of ks){const d=(k[0]-r)**2+(k[1]-g)**2+(k[2]-b)**2;if(d<bd){bd=d;bk=k[3]}}return bk};
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=cw*cols;c.height=ch*rows;const g=c.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,c.width,c.height).data;
    for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){const n=cw*ch,M=new Array(n).fill(''),St=new Uint8Array(n);
      for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const o=((r*ch+y)*c.width+q*cw+x)*4;if(D[o+3]<128)continue;const k=near(D[o],D[o+1],D[o+2]);M[x+y*cw]=k[0];St[x+y*cw]=k[1]}
      S.G[r*cols+q]={M,S:St,W:cw,H:ch}}
    S.ready=1;if(onload)onload(S)};im.src=url;return S}
