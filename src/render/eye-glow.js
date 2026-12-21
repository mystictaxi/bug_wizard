/* Glow pass: ember moths' wings and the magic candle's flame (MOTH_BLUE in the keep mask) give off a small blue glow in the NES look, and nothing else does
   (creature eyes, pickups, props and orbs never glow: an eye halo ran a bug's two eyes into one green blob).
   One small pass at art-pixel size finds those pixels and writes a two-step halo round each: the four pixels touching at half the colour, the next ring
   out at a quarter. The palette pass then shows the halo colour wherever it is brighter than what's there (never darkens), so the glow is flat pixels on
   the art grid, two hard steps, no blur. RETRO.eg=0 turns it off. EYE_RED still marks red eyes in the mask so the palette keeps their colour. */
const EYE_RED='#ff0830';const MOTH_BLUE='#3c8cff';const MOTH_GLOW=0,MOTH_WING=MOTH_GLOW?MOTH_BLUE:'#2c64b0';/* MOTH_GLOW 0: the moths give off no light and no halo (their wings drawn in a duller blue the glow pass doesn't pick up); the candle keeps its glow *//* ember moths' wings: kept in the mask in this blue, they glow like eyes (Dec 15: moths are the other thing that glows) *//* the red eyes (dragonflies, striders): the life bars' red with a hair less green, so the mask can tell them apart */
function eyeGlowInit(gl,sh){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D t;uniform sampler2D cmk;uniform float cmOn;uniform vec2 src;uniform vec2 off;uniform float apx;uniform sampler2D pm;uniform vec4 pr;
vec2 tc(vec2 g){vec2 q=floor((g+.5)*apx+off)+.5;return vec2(q.x,src.y-q.y)/src;}
float eye(vec2 g){vec4 m=cmOn>.5?texture2D(cmk,tc(g)):vec4(0.);/* creature eyes no longer glow (a halo ran a bug's two eyes into one blob): only the moths' blue */
  if(m.a>.5&&m.b>.97&&m.g>.52&&m.g<.58&&m.r>.21&&m.r<.26)return 3.;/* a moth's wings (MOTH_BLUE in the mask) */return 0.;}
void main(){vec2 g=floor(gl_FragCoord.xy)-1.;if(eye(g)>0.){gl_FragColor=vec4(0.);return;}
  float s=0.,k=0.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){float d2=float(i*i+j*j);if(d2<1.||d2>4.)continue;float e=eye(g+vec2(float(i),float(j)));if(e>0.){float w=d2<1.5?.5:.25;if(w>s){s=w;k=e;}}}
  vec3 col=k>2.5?vec3(.235,.549,1.):k>1.5?vec3(1.,.031,.188):vec3(.224,1.,.078);gl_FragColor=s>0.?vec4(col*s,1.):vec4(0.);}`));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
  const tx=gl.createTexture(),fb=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,tx);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);
  const U=n=>gl.getUniformLocation(p,n);return{p,tx,fb,w:0,h:0,a:gl.getAttribLocation(p,'a'),t:U('t'),cmk:U('cmk'),cmOn:U('cmOn'),pm:U('pm'),pr:U('pr'),src:U('src'),off:U('off'),apx:U('apx')}}
/* runs the small pass; the palette program and its framebuffer are bound again after. Returns the halo grid's size, or null */
function eyeGlowRun(gl,N,ap,ox,oy,cm,pr){const E=N.eg;if(!E||RETRO.eg===0)return null;const w=Math.ceil(N.w/ap)+2,h=Math.ceil(N.h/ap)+2;
  gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,E.tx);if(E.w!==w||E.h!==h){E.w=w;E.h=h;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,E.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,E.tx,0)}
  gl.bindTexture(gl.TEXTURE_2D,null);/* never sampled while drawn into */gl.activeTexture(gl.TEXTURE0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,E.fb);gl.viewport(0,0,w,h);gl.useProgram(E.p);if(E.a>=0){gl.enableVertexAttribArray(E.a);gl.vertexAttribPointer(E.a,2,gl.FLOAT,false,0,0)}gl.uniform1i(E.t,0);gl.uniform1i(E.cmk,2);gl.uniform1f(E.cmOn,cm?1:0);gl.uniform1i(E.pm,1);gl.uniform4f(E.pr,pr[0],pr[1],pr[2],pr[3]);gl.uniform2f(E.src,N.w,N.h);gl.uniform2f(E.off,ox,oy);gl.uniform1f(E.apx,ap);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.useProgram(N.p);gl.bindFramebuffer(gl.FRAMEBUFFER,N.fb);gl.viewport(0,0,N.w,N.h);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,E.tx);gl.activeTexture(gl.TEXTURE0);return[w,h]}
