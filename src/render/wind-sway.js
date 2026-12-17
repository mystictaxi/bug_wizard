// Wind sway from one sprite: instead of a sprite drawn per bend, the code leans a single upright sprite each frame.
// Every row of pixels slides sideways, rows higher above the root further (a bend, not a slant), always by whole art pixels,
// so the foot stays put and the art stays crisp. It is the same maths a fragment shader would do: read the source at
// (x - swayOff(y), y). An optional mask (same size; its alpha 0..255) says how much each part gives: 0 never moves
// (a trunk, a post), 255 moves fully (leaves, seed heads). With curve 0 every row gets the full lean and the mask alone shapes it
// (things hanging from a bough: the mask grows down each strand).
//   swayOff(h, bend, amp, curve)  sideways shift in art px of a row h (0 root .. 1 top) at bend -1..1, amp art px at the top
//   swaySpr(c, bend, o)           the sprite c leant by bend; o: {amp, curve, root, mask}; cached per whole-pixel lean
//   swayBend(x, y, sd)            the bend at a spot: the wind there (windAt, gusts rolling across the map) plus the thing's own flutter
/* how hard the wind blows the plants: wind scales the breeze and gusts in the grass's bend (gBend), swing the waves rolling
   through it on top of the steady lean (so the grass whips back and forth, not just leans further), amp how far a full bend
   carries a tuft's top (times the old drawn pose's reach, and at least min art px so the short tufts move too), leaf how much sooner bushes and ivy flutter harder,
   mist how far the outdoor mist banks drift downwind in a gust (gDrawMist) */
const WIND_SWAY={wind:1.1,swing:1.6,amp:1.4,min:3,leaf:1.3,mist:1};
function swayOff(h,bend,amp,curve){return Math.round(bend*amp*Math.pow(Math.max(0,Math.min(1,h)),curve??1.6))}
function swaySpr(c,bend,o){o=o||{};const w=c.width,h=c.height;let D=c._swd;if(!D){D=c._swd=c.getContext('2d').getImageData(0,0,w,h).data;let t0=h,b0=0;for(let q=0;q<w*h;q++)if(D[q*4+3]>0){const y=(q/w)|0;if(y<t0)t0=y;if(y>b0)b0=y}c._swt=t0;c._swb=b0}
  const t0=c._swt,b0=o.root??c._swb,amp=o.amp??Math.max(1,Math.round((b0-t0)*.22)),cv=o.curve??1.6,tip=Math.round(bend*amp);
  /* one copy per whole pixel the top moves: a gust walks through a handful of poses, never a new one each frame */const C=c._sw||(c._sw={}),key=tip+(o.mask?'m':'');if(C[key])return C[key];
  const M=o.mask?(o.mask._swd||(o.mask._swd=o.mask.getContext('2d').getImageData(0,0,w,h).data)):null,b=tip/amp;
  const out=document.createElement('canvas');out.width=w;out.height=h;const g=out.getContext('2d'),im=g.createImageData(w,h),O=im.data;
  for(let y=0;y<h;y++){const dx=swayOff((b0-y)/Math.max(1,b0-t0),b,amp,cv);for(let x=0;x<w;x++){if(M){/* masked: each pixel carried by its own give (a shader reads the mask through the same offset) */const p=(y*w+x)*4;if(!D[p+3])continue;const tx=x+Math.round(dx*M[p+3]/255);if(tx<0||tx>=w)continue;const q=(y*w+tx)*4;O[q]=D[p];O[q+1]=D[p+1];O[q+2]=D[p+2];O[q+3]=D[p+3];continue}
    /* gather: the pixel that lands here, as a shader would */const sx=x-dx;if(sx<0||sx>=w)continue;const p=(y*w+sx)*4,q=(y*w+x)*4;O[q]=D[p];O[q+1]=D[p+1];O[q+2]=D[p+2];O[q+3]=D[p+3]}}
  g.putImageData(im,0,0);return C[key]=out}
/* the wind at a spot, -1..1 about its lean: the map's breeze and gusts (windAt), and a quicker flutter of the thing's own so two plants never move as one */
function swayBend(x,y,sd){const w=windAt(x,y)-.55,f=Math.sin(t*(2.1+(sd%7)*.13)+sd)*(.12+Math.abs(w)*.18);return Math.max(-1,Math.min(1,w*.75+f))}
/* how far a sprite's top sits sideways: the middle of its top quarter (to size a lean to a drawn pose's) */
function swayTip(c){const w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data;let t0=-1,b0=0;for(let q=0;q<w*h;q++)if(D[q*4+3]>100){const y=(q/w)|0;if(t0<0)t0=y;b0=y}if(t0<0)return 0;let s=0,n=0;const y1=t0+Math.max(1,(b0-t0)/4);for(let y=t0;y<=y1;y++)for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>100){s+=x;n++}return n?s/n:0}
/* a sprite set (its look a, and its tint layers c, k, w where it has them) leant together, cached per whole pixel */
function swaySet(sp,bend,amp,curve){const tip=Math.round(Math.max(-1,Math.min(1,bend))*amp),C=sp._sws||(sp._sws={});let o=C[tip];if(o)return o;o=C[tip]={};const op={amp,curve};for(const k of['a','c','k','w'])if(sp[k])o[k]=swaySpr(sp[k],tip/amp,op);return o}
/* grass and plants: one upright sprite (the middle of a 9-bend row) leant by b (-4..4), a full bend reaching as far as the old drawn pose did */
function swayRow(row,b){const up=row[4],a0=row._swa||(row._swa=Math.max(1,Math.abs(swayTip(row[8].a)-swayTip(up.a)))),amp=Math.max(WIND_SWAY.min,Math.round(a0*WIND_SWAY.amp));return swaySet(up,b/4,amp,1.6)}
// Leaf flutter, for things that should not lean as a whole (bushes, ivy): the body stays put and small clumps of leaves twitch a pixel
// back and forth, each clump on its own beat, more of them and further near the top and in a gust. Shader form: clump = floor(p / 4),
// offset = round(lvl * h * sin(step * PI/4 + hash(clump) * 2PI)), read the source at p - offset.
//   leafFlutter(c, step, lvl)  step 0..7 (the beat), lvl 0..2 (how hard it blows); leafSet does a sprite set the same way
function leafFlutter(c,step,lvl){const w=c.width,h=c.height;let D=c._swd;if(!D){D=c._swd=c.getContext('2d').getImageData(0,0,w,h).data;let t0=h,b0=0;for(let q=0;q<w*h;q++)if(D[q*4+3]>0){const y=(q/w)|0;if(y<t0)t0=y;if(y>b0)b0=y}c._swt=t0;c._swb=b0}
  const C=c._lf||(c._lf={}),key=(step&7)*3+lvl;if(C[key])return C[key];if(!lvl)return C[key]=c;const t0=c._swt,b0=c._swb,out=document.createElement('canvas');out.width=w;out.height=h;const g=out.getContext('2d'),im=g.createImageData(w,h),O=im.data;
  const hs=(a,b)=>{let x=(a*374761393+b*668265263)|0;x=Math.imul(x^(x>>>13),1274126177);return((x^(x>>>16))>>>0)/4294967296};
  for(let y=0;y<h;y++){const f=(b0-y)/Math.max(1,b0-t0);for(let x=0;x<w;x++){const cx=Math.floor((x+(Math.floor(y/4)%2)*2)/4),cy=Math.floor(y/4),r=hs(cx,cy),q=(y*w+x)*4;let dx=0,dy=0;
      if(f>.3&&r<.35+lvl*.25){const s=Math.sin(step*Math.PI/4+r*40);dx=Math.round(s*Math.min(lvl,1+(f>.7?lvl-1:0)));dy=lvl>1&&r<.2&&s>.6?-1:0}
      const sx=x-dx,sy=y-dy;if(sx<0||sy<0||sx>=w||sy>=h)continue;const p=(sy*w+sx)*4;if(!D[p+3]&&D[q+3]&&f<=.3)continue;O[q]=D[p];O[q+1]=D[p+1];O[q+2]=D[p+2];O[q+3]=D[p+3]}}
  g.putImageData(im,0,0);return C[key]=out}
function leafSet(sp,step,lvl){const C=sp._lfs||(sp._lfs={}),key=(step&7)*3+lvl;let o=C[key];if(o)return o;o=C[key]={};for(const k of['a','c','k','w'])if(sp[k])o[k]=leafFlutter(sp[k],step,lvl);return o}
/* the beat and strength of the flutter at a spot from the wind there (w: windAt), sd keeps neighbours off each other's beat */
function leafBeat(w,sd){const a=Math.abs(w)*WIND_SWAY.leaf;return[Math.floor(t*(3+4*a)+sd%8)&7,a<.25?0:a<1.1?1:2]}
