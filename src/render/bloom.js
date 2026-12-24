/* CRT bloom: what is bright in the frame (flames, the torch, lit pixels) spills softly round itself. Made small (half an art pixel grid) in three
   little passes (keep the bright parts, blur across, blur down) and laid into the CRT pass as one texture read. Off (the menu's 'bloom'), the CRT pass
   shows its older tight glow instead, so the two can be compared. Texture unit 8 is its own: the tilt's passes keep theirs bound between frames */
function bloomInit(gl,sh){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0,1);}'));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D t;uniform vec2 d;uniform float cut;varying vec2 uv;
vec3 br(vec2 q){vec3 c=texture2D(t,q).rgb;return c*smoothstep(.55,.9,max(c.r,max(c.g,c.b)));}
void main(){vec3 c;if(cut>.5)c=(br(uv-d)+br(uv+d)+br(uv+vec2(d.x,-d.y))+br(uv+vec2(-d.x,d.y)))*.25;
else c=texture2D(t,uv).rgb*.227+(texture2D(t,uv+d*1.385).rgb+texture2D(t,uv-d*1.385).rgb)*.316+(texture2D(t,uv+d*3.231).rgb+texture2D(t,uv-d*3.231).rgb)*.0705;
gl_FragColor=vec4(c,1.);}`));
  gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
  gl.activeTexture(gl.TEXTURE8);const to=[0,1].map(()=>{const tx=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,tx);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return{tx,fb}});gl.activeTexture(gl.TEXTURE0);
  const U=n=>gl.getUniformLocation(p,n);return{p,to,w:0,h:0,t:U('t'),d:U('d'),cut:U('cut')}}
/* the frame to show is bound on unit 0; ap: its pixels to an art pixel. Leaves the bloom on unit 8, the screen as the target and `back` in use */
function bloomRun(gl,B,W,H,ap,back){const w=Math.max(1,Math.ceil(W/(2*ap))),h=Math.max(1,Math.ceil(H/(2*ap))),[A,C]=B.to;gl.activeTexture(gl.TEXTURE8);
  if(B.w!==w||B.h!==h){B.w=w;B.h=h;for(const q of B.to){gl.bindTexture(gl.TEXTURE_2D,q.tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,q.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,q.tx,0)}}
  gl.useProgram(B.p);gl.viewport(0,0,w,h);const pass=(to,unit,from,dx,dy,cut)=>{gl.bindTexture(gl.TEXTURE_2D,from);/* never the one drawn into */gl.bindFramebuffer(gl.FRAMEBUFFER,to.fb);gl.uniform1i(B.t,unit);gl.uniform2f(B.d,dx,dy);gl.uniform1f(B.cut,cut);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  pass(A,0,null,.25/w,.25/h,1);pass(C,8,A.tx,1/w,0,0);pass(A,8,C.tx,0,1/h,0);
  gl.bindTexture(gl.TEXTURE_2D,A.tx);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(back)}
