// FLAME HIT FLASH (owner, Dec 11: "make all enemies flash orange when they're being hit with the flame so there's some image recognition of
// damage"). The jet stamps what it touches (e._fh = t, update.js); while it holds, the enemy is drawn as usual and then again, cut to its own
// solid pixels (no shadow, no faint edge), washed in the flame's orange, strong and weak by turns so it flickers like the fire on it.
// An element's flash is in that element's own colour (ELEM's hit), and goes into the keep mask as well: the palette has no yellow, and a pale one
// under the blue of the dark came out slate blue, the same as frost's.
const FH_HOLD=.14,FH_C=[255,128,40];
function flameLit(e){return!!e&&e._fh!=null&&t-e._fh<FH_HOLD&&t>=e._fh}
/* the flash's colour now, for art that paints its own (lo: the weaker beat of the flicker) */
function fhInk(lo){const E=ELEM[elOn()],C=E?E.hit:FH_C;return'#'+C.map(v=>Math.round(v*(lo?.78:1)).toString(16).padStart(2,'0')).join('')}
/* fn draws an element's flash again into the keep mask, at the part alpha that marks a creature in its own colours (render/crt-shader.js); plain fire goes through the palette */
function fhKeep(fn){if(!CMK||ctx===CMK.g||!elOn())return;const sv=ctx,T=ctx.getTransform();ctx=CMK.g;ctx.save();ctx.setTransform(T);ctx.imageSmoothingEnabled=false;
  try{ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=1;fn();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.62;fn()}finally{ctx.restore();ctx=sv}CMK.any=1}
/* draw fn (which draws e), then its orange wash over it; rad: the box's half-width in px round its feet, up: how many rads it reaches up */
function fhTint(e,fn,rad,up=1.6){if(fhTint.in||!flameLit(e))return fn();fhTint.in=1;try{fn()}finally{fhTint.in=0}
  const T=ctx.getTransform(),cv=ctx.canvas,cx=X(e.x)*T.a+T.e,cy=Y(e.y)*T.d+T.f,R=Math.ceil(rad*T.a)+2,x0=Math.max(0,Math.floor(cx-R)),y0=Math.max(0,Math.floor(cy-R*up)),x1=Math.min(cv.width,Math.ceil(cx+R)),y1=Math.min(cv.height,Math.ceil(cy+R*.6));
  if(x1<=x0||y1<=y0)return;let M=fhTint.m;if(!M){M=fhTint.m=document.createElement('canvas');M.g=M.getContext('2d',{willReadFrequently:true})}const w=x1-x0,h=y1-y0;if(M.width<w||M.height<h){M.width=Math.max(M.width,w);M.height=Math.max(M.height,h)}/* only the enemy's own patch: a canvas-sized scratch was copied whole on every hit */
  const g=M.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(T.a,T.b,T.c,T.d,T.e-x0,T.f-y0);g.imageSmoothingEnabled=false;
  const sv=ctx;ctx=g;fhTint.in=1;const cm=typeof CMK!=='undefined'?CMK:null;try{if(cm)CMK=null;/* the mask pass leaves the palette's keep-mask alone */fn()}finally{ctx=sv;fhTint.in=0;if(cm)CMK=cm}
  const el=elOn(),E=el&&ELEM[el],C=E?E.hit:FH_C,sh=E&&E.sheen,ap=Math.max(1,Math.round(T.a*TS/16)),im=g.getImageData(0,0,w,h),D=im.data,k=sh?.8/* iced over: it holds still */:Math.floor(t*16)%2?.95:E?.85/* kept as drawn, a weaker wash looks muddy */:.7;
  for(let q=0;q<D.length;q+=4){if(D[q+3]<160){D[q+3]=0;continue}const l=(D[q]*.3+D[q+1]*.59+D[q+2]*.11)/255,s=.9+l*.3;D[q]=Math.min(255,D[q]+(C[0]*s-D[q])*k);D[q+1]=Math.min(255,D[q+1]+(C[1]*s-D[q+1])*k);D[q+2]=Math.min(255,D[q+2]+(C[2]*s-D[q+2])*k);D[q+3]=255;if(sh&&l>.16){const i=q>>2,g=((i%w/ap|0)+(i/w/ap|0))%sh;if(g<2){const c=E.pal[g?2:3];D[q]=c[0];D[q+1]=c[1];D[q+2]=c[2]}}}
  g.putImageData(im,0,0);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;const put=()=>ctx.drawImage(M,0,0,w,h,x0,y0,w,h);put();fhKeep(put);ctx.restore()}
