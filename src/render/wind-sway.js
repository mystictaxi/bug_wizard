// Wind sway from one sprite: instead of a sprite drawn per bend, the code leans a single upright sprite each frame.
// Every row of pixels slides sideways, rows higher above the root further (a bend, not a slant), always by whole art pixels,
// so the foot stays put and the art stays crisp. It is the same maths a fragment shader would do: read the source at
// (x - swayOff(y), y). An optional mask (same size; its alpha 0..255) says how much each part gives: 0 never moves
// (a trunk, a post), 255 moves fully (leaves, seed heads).
//   swayOff(h, bend, amp, curve)  sideways shift in art px of a row h (0 root .. 1 top) at bend -1..1, amp art px at the top
//   swaySpr(c, bend, o)           the sprite c leant by bend; o: {amp, curve, root, mask}; cached per whole-pixel lean
//   swayBend(x, y, sd)            the bend at a spot: the wind there (windAt, gusts rolling across the map) plus the thing's own flutter
function swayOff(h,bend,amp,curve){return Math.round(bend*amp*Math.pow(Math.max(0,Math.min(1,h)),curve||1.6))}
function swaySpr(c,bend,o){o=o||{};const w=c.width,h=c.height;let D=c._swd;if(!D){D=c._swd=c.getContext('2d').getImageData(0,0,w,h).data;let t0=h,b0=0;for(let q=0;q<w*h;q++)if(D[q*4+3]>0){const y=(q/w)|0;if(y<t0)t0=y;if(y>b0)b0=y}c._swt=t0;c._swb=b0}
  const t0=c._swt,b0=o.root??c._swb,amp=o.amp??Math.max(1,Math.round((b0-t0)*.22)),cv=o.curve||1.6,tip=Math.round(bend*amp);
  /* one copy per whole pixel the top moves: a gust walks through a handful of poses, never a new one each frame */const C=c._sw||(c._sw={}),key=tip+(o.mask?'m':'');if(C[key])return C[key];
  const M=o.mask?(o.mask._swd||(o.mask._swd=o.mask.getContext('2d').getImageData(0,0,w,h).data)):null,b=tip/amp;
  const out=document.createElement('canvas');out.width=w;out.height=h;const g=out.getContext('2d'),im=g.createImageData(w,h),O=im.data;
  for(let y=0;y<h;y++){const dx=swayOff((b0-y)/Math.max(1,b0-t0),b,amp,cv);for(let x=0;x<w;x++){/* gather: the pixel that lands here, as a shader would */let s=dx;if(M){const m=M[(y*w+x)*4+3]/255;s=Math.round(dx*m)}const sx=x-s;if(sx<0||sx>=w)continue;const p=(y*w+sx)*4,q=(y*w+x)*4;O[q]=D[p];O[q+1]=D[p+1];O[q+2]=D[p+2];O[q+3]=D[p+3]}}
  g.putImageData(im,0,0);return C[key]=out}
/* the wind at a spot, -1..1 about its lean: the map's breeze and gusts (windAt), and a quicker flutter of the thing's own so two plants never move as one */
function swayBend(x,y,sd){const w=windAt(x,y)-.55,f=Math.sin(t*(2.1+(sd%7)*.13)+sd)*(.12+Math.abs(w)*.18);return Math.max(-1,Math.min(1,w*.75+f))}
