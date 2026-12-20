// the forest's mist, without dither: inside a bank the art shifts a step toward a cold grey-blue (calm) or a sickly yellow-green
// (poisoned: hollows, ponds, the stream), with slow wavy bands creeping low through the poisoned ones. The bank's soft puffs
// (gDrawMist) are cut at two hard levels, thin and core, and marked in the keep mask; the palette pass (crt-shader.js, mistT)
// tints whatever its own light step is there, so the pixels stay flat and clean. Without the palette pass (the plain looks)
// the same shapes go on as flat see-through colour
const FMIST={thin:.15/* how thick a bank must be for its thin edge */,core:.4/* and for its core */,band:7/* art rows between the bands */,bandW:.11/* their wave along x */,bandS:.35/* how fast the waves creep */,wet:3/* a bank this near water (tiles) is poisoned */,
  fall:{calm:[[120,136,170,64],[120,136,170,100]],pz:[[150,170,50,70],[150,170,50,110],[170,190,60,150]]}/* the plain looks: flat colour, alpha */};
function fmOn(G){return NESA&&G.forest&&!G.crag&&!G.road}
/* which banks lie on poisoned ground, and a few more on the water itself (ponds, the stream); set up once with the map */
function gMistPoison(G){const wetAt=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);return i>=0&&j>=0&&i<W&&j<H&&G.wet&&G.wet[i+j*W]};
  for(const M of G.mist){if(M.pz||M.dr)continue;for(let b=-FMIST.wet;b<=FMIST.wet&&!M.pz;b++)for(let a=-Math.ceil(M.w*.5)-FMIST.wet;a<=Math.ceil(M.w*.5)+FMIST.wet;a++)if(wetAt(M.x+a,M.y+b)){M.pz=1;break}}
  if(!G.wet)return;const mr=gRng(7717+G.mist.length*13),[rx,ry,rw,rh]=G.rect;let n=0;
  for(let y=ry+3;y<ry+rh-3;y+=5)for(let x=rx+2;x<rx+rw-2;x+=6){if(n>=40)return;const k=x+y*W;if(!G.wet[k]||solid[k])continue;if(G.mist.some(M=>M.pz&&Math.hypot(M.x-x,M.y-y)<6))continue;
    G.mist.push({x:x+.5,y:y+.5,w:3.5+mr()*3,d:1.6+mr()*1.2,ph:mr()*9,a:.9+mr()*.5,sd:mr()<.5?1:-1,pz:1});n++}}
/* one bank: its summed puffs (dx, cw x ch screen px from ix,iy) cut at two levels, bands through a poisoned one, into the keep mask */
function fmTint(G,M,dx,D,T,sk,ix,iy,cw,ch){const im=dx.getImageData(0,0,cw,ch),d=im.data,inn=gMistIn(),X0=X(0),Y0=Y(0),tz=LX>-100&&state==='play',tx=sk*X(LX)+T.e-ix,ty=sk*Y(LY)+T.f-iy,tR=TS*NTR*.84*sk,
    pz=!!M.pz,nes=RETRO.nes&&typeof CMK!=='undefined'&&CMK,F=pz?FMIST.fall.pz:FMIST.fall.calm,A=TS*sk/16/* screen px an art px */,lo=M.y-M.d*.45/* the bands keep low, in the bank's near half */;
  for(let y=0;y<ch;y++){const wy=((y+iy-T.f)/sk-Y0)/TS,my=Math.floor(wy*4),ay=Math.floor(wy*16);
    for(let x=0,p=y*cw*4;x<cw;x++,p+=4){const v=d[p+3];if(!v)continue;const wx=((x+ix-T.e)/sk-X0)/TS,mx=Math.floor(wx*4);if(mx<0||my<0||mx>=W*4||my>=H*4||!inn(mx,my)){d[p+3]=0;continue}/* never past the wood's edge or the walls */
      let k=1;if(tz){const qx=x-tx,qy=(y-ty)*1.1,e=(Math.sqrt(qx*qx+qy*qy)/tR-.5)*2;if(e>.25){const u=Math.min(1,(e-.25)/.47);k=1-u*u*(3-2*u)}}/* thins toward the torch's rim: the core shrinks first, then the edge, each a hard line */
      const th=v*k/255/.26*.38*(.72+.56*gVN(wx*2.2+t*.05*M.sd,wy*3.4,4711+(M.ph*97|0)));/* lumpy, wandering edges (world-locked, drifting slowly), never a clean oval */let lv=th>FMIST.core?2:th>FMIST.thin?1:0;
      if(pz&&lv&&wy>lo){const ax=Math.floor(wx*16),r=((ay+Math.round(1.4*Math.sin(ax*FMIST.bandW-t*FMIST.bandS+M.ph)))%FMIST.band+FMIST.band)%FMIST.band;if(r===0||(lv===2&&r===1))lv=3}/* a band: one art row (two in the core), wavering slowly along the ground */
      if(!lv){d[p+3]=0;continue}if(nes){d[p]=110;d[p+1]=140;d[p+2]=(lv+(pz?3:0))*32;d[p+3]=255}else{const c=F[Math.min(lv,F.length)-1];d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2];d[p+3]=c[3]}}}
  dx.putImageData(im,0,0);const g=nes?CMK.g:ctx;g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(D,0,0,cw,ch,ix,iy,cw,ch);g.restore();if(nes)CMK.any=1}
