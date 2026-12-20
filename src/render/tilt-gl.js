/* Free look with real heights (test), outdoors: the tilted view drawn in 3D with a depth buffer, like the old first-person shooters.
   The ground is the frame as drawn top-down (ground, water, the ledges' rock faces, the light layer). Each tile of it is laid at its true height:
   a terrace tile drawn at screen row y with elevation e is the world cell y+e, up e tiles (the 3/4 view draws height as a shift up the screen).
   Where two cells differ in height a wall stands between them; a south-facing one shows the rock face as drawn, the others take the rock
   of the face below them. Standing things (tilt-free.js cards) are quads square to the camera's view (upright as it tips fully down to his level), rooted at their cell's height; each takes the
   depth of its foot (a little toward the camera), so what lies in front of its foot on the ground never cuts it.
   Every point's texture spot is its 3/4 screen spot: (x, y - height). At the start of the tip the heights are folded back into the screen
   (sheared), so the move from top-down is seamless. Needs WebGL2; without it the flat-card view (tfEnd) is used. */
const TGL={gpuA:(()=>{try{return localStorage.getItem('bw_gpuA')!=='0'}catch(e){return true}})()?1:0,on:1,snap:1/* his pixels whole */,up:.25/* how far past the nearest smaller whole size the lens goes: 1 the next whole size (closer), .5 half way (not pixel-perfect); 0: the nearest */,bias:.6/* tiles a card's depth is pulled toward the camera */,RG:16/* tiles of ground round him */,AW:1024/* card atlas width */,lo:1/* the whole tilted view drawn at his art-pixel size and blown up, so every pixel is the same size (0: drawn at full size) */,cut:0/* indoors: a wall between him and the camera (a thin one between two rooms, seen from the far room) lies flat */,wallI:4.4/* indoors every wall stands this tall (tiles; GRADE.chamber), or as tall as it's drawn if taller */,seeF:.6,seeD:0/* tall cards this far nearer the camera than him, across his line, drawn every other pixel (off: 0) */,canZ:10/* the side canopy: each row's face this tall (tiles), tall enough to hide the margin's trunks as top-down does */,canW:24/* over this many margin columns (all of it in view) */,canN:2/* a face every this many rows (1 each row: the leaves of rows behind fill the gaps of the nearer, so the band reads thicker than top-down) */,canR:2/* and this many open cells in from the edge, where the limbs reach over */,ln:1.1/* how far a plant behind him leans aside at its top (tiles) */,lnR:.95,lnB:1.5,lnF:.5/* who leans: this far to either side of his feet, behind and in front */,gl:null,bad:0,eP:null};
function tglOk(){if(!TGL.on||TGL.bad)return false;if(TGL.gl)return true;try{tglInit()}catch(e){TGL.bad=1;if(window.TGLDBG)console.log('tgl init',e.message);return false}return!!TGL.gl}
/* it draws in the CRT pass's own GL context, into textures that pass reads straight away: the tilted frame never comes back off the graphics card
   (that round trip, every frame, was what made it slow). With the look switched to plain, the frame is read back the slow way (tglBack). */
function tglInit(){if(typeof RETRO==='undefined')return;if(!RETRO.gl&&!RETRO.bad){retroInit();if(RETRO.cvs&&!(RETRO.m||RETRO.nes))RETRO.cvs.style.display='none'}const gl=RETRO.gl;if(!gl)return;
  const fd=gl.getExtension('EXT_frag_depth'),va=gl.getExtension('OES_vertex_array_object');if(!fd||!va){TGL.bad=1;return}
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o},prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p};
  const pr=prog(`attribute vec3 aP;attribute vec2 aT;attribute float aD;uniform mat4 uM;uniform vec4 uF;uniform vec3 uG;varying vec2 vT;varying float vD;varying float vG;varying vec3 vW;
void main(){gl_Position=uM*vec4(aP,1.);vT=aT;vD=aD;vW=aP;float dx=aP.x-uF.x,dy=aP.y-uF.y,fw=dx*uF.w-dy*uF.z;vG=clamp((fw-uG.x)/uG.y,0.,1.)*uG.z;}`,
`#extension GL_EXT_frag_depth : enable
precision highp float;varying vec2 vT;varying float vD;varying float vG;varying vec3 vW;uniform sampler2D uS;uniform sampler2D uK;uniform float uC;uniform float uMk;uniform float uVF;uniform vec4 uF;uniform vec4 uU;uniform vec3 uE;uniform vec4 uV;uniform vec3 uG;uniform vec3 uH;uniform float uWT;uniform sampler2D uSh;uniform vec4 uShR;uniform float uShOn;
/* a wall face in the torch's shadow (tglShadow: where it can't see, on a map of the floor round him): read at the floor just in front of the face, so a column's shadow runs on up the wall where it meets it */
float shd(vec3 w,float nf){if(uShOn<.5||nf<.5)return 1.;vec2 n=nf<1.5?vec2(0.,1.):nf<2.5?vec2(1.,0.):vec2(-1.,0.);vec2 q=(w.xy+n*.06-uShR.xy)*uShR.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;return texture2D(uSh,q).r>.5?1.:.12;}
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
void main(){/* a card standing between the camera and him comes with its depth negated: drawn every other pixel, so he shows through it */if(uC>.5&&vD<0.&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.)discard;float fd=uC>.5?abs(vD):gl_FragCoord.z;vec2 t=vT;/* the world spot before heights were leaned along the camera's up (SH in tglEnd) */float z0=uH.z>.001?vW.z/uH.z:0.;vec3 w0=vec3(vW.x-uH.x*z0,vW.y-uH.y*z0,z0);

if(uWT>.5){/* an indoor wall's own stone (repeats), lit per corner (vD), faded like the rest; no keep marks */vec2 fu=vec2(uU.x*w0.x+uU.y,uU.z*(w0.y-w0.z)+uU.w);float ed=min(min(fu.x-uV.x,uV.z-fu.x)*uE.x,min(fu.y-uV.y,uV.w-fu.y)*uE.y);float fk=1.-max(vG,clamp(1.-ed/uE.z,0.,1.)*uG.z);float nf=floor(vD/2.);gl_FragColor=uMk>.5?vec4(0.):vec4(texture2D(uS,t).rgb*(vD-2.*nf)*fk*shd(w0,nf),1.);gl_FragDepthEXT=fd;return;}
if(t.x<0.||t.y<0.||t.x>1.||t.y>1.){if(uC>.5||vD>3.5)discard;/* a canopy wall's art past the frame: nothing, never a black bar */gl_FragColor=uMk>.5?vec4(0.):vec4(0.,0.,0.,1.);gl_FragDepthEXT=fd;return;}
vec4 c=texture2D(uS,t);if(c.a<.5)discard;if(uC<.5&&vD>4.5)c.rgb*=shd(w0,vD-4.);/* far ahead it all fades smoothly to black, and toward the sides of the top-down frame the ground comes from (looking along its short side the view is wider than it) */vec2 fu=vec2(uU.x*w0.x+uU.y,uU.z*(w0.y-w0.z)+uU.w);float ed=min(min(fu.x-uV.x,uV.z-fu.x)*uE.x,min(fu.y-uV.y,uV.w-fu.y)*uE.y);float fk=1.-max(vG,clamp(1.-ed/uE.z,0.,1.)*uG.z);
bool rim=distance(c.rgb,vec3(.965,.745,.702))<.01||distance(c.rgb,vec3(.816,.416,.314))<.01;/* the warm rim light's own two colours: the palette pass knows them only exactly, so the fade takes them whole or not at all (dimmed, they turned into brown bark) */vec4 kc=texture2D(uK,t);bool code=kc.a>.5&&(distance(kc.rgb,vec3(.2,.4,.8))<.03||abs(kc.r-.431)<.012&&kc.g>.76);/* marks that are codes for the palette pass (open water, mist) are kept whole under the fades: dimmed, they stopped matching and the water fell back to the checkered light steps */gl_FragColor=uMk>.5?(code?(fk>.01?kc:vec4(0.)):kc*vec4(fk,fk,fk,1.)):vec4(rim?(fk>.5?c.rgb:vec3(0.)):c.rgb*fk,1.);if(uVF>.5&&uMk>.5)gl_FragColor=vec4(0.);/* the fountain and the canopy come from their own texture: the ground's keep marks (sampled at the same spot) aren't theirs */gl_FragDepthEXT=fd;}`);
  /* the frame drawn after the tilt (black edges, flashes) laid over it */const lay=prog(`attribute vec2 a;varying vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,`precision mediump float;varying vec2 uv;uniform sampler2D t;uniform vec4 r;void main(){gl_FragColor=texture2D(t,uv*r.xy+r.zw);}`);
  const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
  gl.activeTexture(gl.TEXTURE6);
  const vao=va.createVertexArrayOES();va.bindVertexArrayOES(vao);const buf=gl.createBuffer(),qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);va.bindVertexArrayOES(null);
  Object.assign(TGL,{gl,va,vao,pr,lay,layA:gl.getAttribLocation(lay,'a'),layT:gl.getUniformLocation(lay,'t'),layR:gl.getUniformLocation(lay,'r'),tu:tex(),tum:tex(),fbU:gl.createFramebuffer(),fbUM:gl.createFramebuffer(),ow:0,oh:0,zx:1,ts:tex(),tf:tex(),ta:tex(),tk:tex(),tak:tex(),tc:tex(),tm:tex(),fbC:gl.createFramebuffer(),fbK:gl.createFramebuffer(),db:gl.createRenderbuffer(),buf,qb,fw:0,fh:0,
    L:{P:gl.getAttribLocation(pr,'aP'),T:gl.getAttribLocation(pr,'aT'),D:gl.getAttribLocation(pr,'aD')},
    U:{WT:gl.getUniformLocation(pr,'uWT'),Sh:gl.getUniformLocation(pr,'uSh'),ShR:gl.getUniformLocation(pr,'uShR'),ShOn:gl.getUniformLocation(pr,'uShOn'),M:gl.getUniformLocation(pr,'uM'),F:gl.getUniformLocation(pr,'uF'),G:gl.getUniformLocation(pr,'uG'),S:gl.getUniformLocation(pr,'uS'),C:gl.getUniformLocation(pr,'uC'),K:gl.getUniformLocation(pr,'uK'),Mk:gl.getUniformLocation(pr,'uMk'),VF:gl.getUniformLocation(pr,'uVF'),H:gl.getUniformLocation(pr,'uH'),E:gl.getUniformLocation(pr,'uE'),V:gl.getUniformLocation(pr,'uV'),U:gl.getUniformLocation(pr,'uU')}});
  gl.activeTexture(gl.TEXTURE0)}
/* the frame targets: colour and keep mask, the size of the game canvas, sharing one depth buffer */
/* the cards' sheet and its keep-mask twin. On the graphics card (TGL.gpuA, the default) they're drawn there and copied to the 3D view without
   leaving it; on the processor (G toggles, remembered) every frame's sheet was copied up, several MB. Nothing reads them back. */
function tglAtlasMake(){const G=TGL,o={willReadFrequently:!G.gpuA},mk=()=>{const c=document.createElement('canvas');c.width=G.AW;c.height=512;return c};const at=mk(),am=mk();G.at=at;G.atx=at.getContext('2d',o);G.am=am;am.g=am.getContext('2d',o);for(const t of[G.ta,G.tak])if(t)t.w=t.h=0}
function tglTargets(w,h){const G=TGL,gl=G.gl;if(G.fw===w&&G.fh===h)return;G.fw=w;G.fh=h;gl.activeTexture(gl.TEXTURE6);
  for(const[fb,t]of[[G.fbC,G.tc],[G.fbK,G.tm]]){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)}
  gl.bindRenderbuffer(gl.RENDERBUFFER,G.db);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
  for(const[fb,t]of[[G.fbC,G.tc],[G.fbK,G.tm]]){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,G.db);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)G.bad=1}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0)}
/* the small screen blown up (TGL.lo): colour and mask at the canvas's size, each small pixel a whole number of canvas pixels */
function tglOut(w,h){const G=TGL,gl=G.gl;if(G.ow===w&&G.oh===h)return;G.ow=w;G.oh=h;gl.activeTexture(gl.TEXTURE6);
  for(const[fb,t]of[[G.fbU,G.tu],[G.fbUM,G.tum]]){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)G.bad=1}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0)}
/* one full-target quad: texture src into framebuffer fb (w x h), uv scaled and moved by r, blended or not */
function tglQuad(fb,w,h,src,r,blend){const G=TGL,gl=G.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);G.va.bindVertexArrayOES(G.vao);gl.useProgram(G.lay);gl.bindBuffer(gl.ARRAY_BUFFER,G.qb);gl.enableVertexAttribArray(G.layA);gl.vertexAttribPointer(G.layA,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src);gl.uniform1i(G.layT,0);gl.uniform4f(G.layR,r[0],r[1],r[2],r[3]);if(blend){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)}else gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);
  G.va.bindVertexArrayOES(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
/* the CRT pass, with the game canvas just uploaded to src (unit 0): lay that canvas (everything drawn after the tilt) over the tilted frame; the pass then reads the frame */
function tglLay(gl,src){const G=TGL;if(!G.live)return;tglQuad(G.outF,G.ow0,G.oh0,src,[1,1,0,0],1)}
/* the world's heights: cell (x,Y) is the terrace (or ground) a top-down tile (x,Y-e) shows; cached per map */
function tglHeights(){const L=LDG;if(TGL.hm&&TGL.hm.L===L&&TGL.hm.W===W&&TGL.hm.S===solid)return TGL.hm;
  const h=new Float32Array(W*H).fill(-1),wl=new Uint8Array(W*H),wb=new Float32Array(W*H)/* a wall's foot: the ground it stands on */;
  const ME=tglMarginE();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W;if(L&&L.F[k])continue;const e=L?ME[k]:0,Y=y+e;if(Y<H&&e>h[x+Y*W])h[x+Y*W]=e}
  for(let y=1;y<H;y++)for(let x=0;x<W;x++)if(h[x+y*W]<0)h[x+y*W]=Math.max(0,h[x+(y-1)*W]);for(let x=0;x<W;x++)if(h[x]<0)h[x]=0;
  /* a way up (trail ramp, root steps, a face tapering out): its lip cell becomes a slope from the top down to the foot, the drawn ramp laid on it */
  const sl=new Float32Array(W*H).fill(-1);if(L)for(let y=1;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W;if(L.F[k]!==1||!L.RP[k])continue;const hh=L.FH[k]||1,b0=L.E[k],Y=y-1+hh+b0;if(Y<H&&Y>=0){sl[x+Y*W]=b0+hh;h[x+Y*W]=b0}}
  /* walls, piers and columns (level 1, the castle front, the abbey): each a block as tall as it's drawn (wallH), on its ground */
  /* indoors a wall stands its full height (TGL.wallI) all round, however low the 3/4 view draws it (there only a room's north wall stands tall, so
     it never hides you): wd keeps the drawn height, whose face comes from the frame; above it, and on its sides, the wall's own stone (tglWallTex).
     Rock (the void between rooms, wallH 50+) is a black block as tall */
  const wd=new Float32Array(W*H).fill(-2)/* -2 not an indoor wall, -1 rock */;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=x+y*W,v=solid[k];if(!(v===1||v===4||v===6||v===7||v===12))continue;if(v===12&&gard)continue/* outdoors the solid margin is the wood's wall (its trunks are cards), not a black block */;if((v===4||v===7)&&!gard)continue/* indoors a column stands on a card of its own (tfQueueL1): as a block its faces took the floor round its narrow art */;const e=L?L.E[k]:0,Y=y+e;if(Y>=H)continue;const q=x+Y*W,hd=wallH[k]||1.5,full=!gard&&(v===1||v===6||v===12);if(full&&!tglFace(x,y)){h[q]=Math.max(h[q],e+.01);wl[q]=1;wb[q]=e;wd[q]=-1;continue}
    h[q]=Math.max(h[q],e+(full?Math.max(hd<50?hd:0,TGL.wallI):hd));wl[q]=v===4||v===7?2:1/* 2: a column */;wb[q]=e;if(full)wd[q]=hd<50&&v!==12?e+hd:-1}
  return TGL.hm={L,W,S:solid,h,sl,wl,wb,wd,ME}}
/* indoors only a wall you look at the face of stands up: open floor just south of it, or of the cell south of it (its thickness). Every other
   wall (a room's south wall seen from inside, a hall's side walls, the rock between) lies flat and black at its foot, always, wherever he
   stands, so nothing in front of him pops up or down as he walks */
function tglFace(x,y){const op=(i,j)=>j<H&&!solid[i+j*W];return op(x,y+1)||y+2<H&&solid[x+(y+1)*W]&&op(x,y+2)}
/* the stone of the walls, for the parts of a face the 3/4 view doesn't draw: the map's own tiling wall texture (64 px, repeats) */
function tglWallTex(){const G=TGL,gl=G.gl,src=CRM?cryWallTex():(WALLT||(buildWallTex(),WALLT));if(G.twS===src)return;G.twS=src;if(!G.tw)G.tw=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,G.tw);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.activeTexture(gl.TEXTURE0)}
/* outdoors the solid margin (the wood's wall) takes the height of the ground beside it, row by row (or the nearest row with open ground), so a raised terrace doesn't end in a black cliff down to it */
function tglMarginE(){const L=LDG,E=L?Float32Array.from(L.E):new Float32Array(W*H);if(!gard||!L)return E;const m=E.m=new Uint8Array(W*H);const op=k=>!solid[k]/* open ground: the first and last in the row */;let last=-1;const rows=[];
  for(let y=0;y<H;y++){let a=-1,b=-1;for(let x=0;x<W;x++)if(op(x+y*W)){if(a<0)a=x;b=x}rows.push(a<0?null:[a,b]);if(a<0)continue;for(let x=0;x<a;x++){E[x+y*W]=E[a+y*W];m[x+y*W]=1}for(let x=b+1;x<W;x++){E[x+y*W]=E[b+y*W];m[x+y*W]=1}}
  for(let y=0;y<H;y++){if(rows[y])continue;let q=-1;for(let d=1;d<H&&q<0;d++){if(y-d>=0&&rows[y-d])q=y-d;else if(y+d<H&&rows[y+d])q=y+d}if(q<0)continue;for(let x=0;x<W;x++){E[x+y*W]=E[x+q*W];m[x+y*W]=1}}
  return E}
/* where a spot stands in the world: [y, height]; on a way up it rides the slope (its 3/4 screen spot stays where it was drawn) */
function tglPos(x,y){const L=LDG;if(!L)return[y,0];const fx=Math.floor(x),fy=Math.floor(y),k=fx+fy*W;if(k<0||k>=W*H)return[y,0];
  let l=null;if(L.F[k]&&L.RP[k])l=fy-L.F[k];else if(k+W<W*H&&L.F[k+W]===1&&L.RP[k+W])l=fy;
  if(l!=null){const q=fx+(l+1)*W,hh=L.FH[q]||1,b0=L.E[q],t=Math.max(0,Math.min(1,(y-l)/(hh+1))),z=b0+hh*(1-t);return[y+z,z]}
  const e=tglElev(x,y);return[y+e,e]}
/* a top-down spot's height: its tile's elevation (a face tile is the ground behind the face) */
function tglElev(x,y){const L=LDG;if(!L)return 0;const k=Math.floor(x)+Math.floor(y)*W;if(k<0||k>=W*H)return 0;{const ME=tglHeights().ME;if(ME.m&&ME.m[k])return ME[k]}/* the wood's wall stands level with the ground it edges */;if(L.F[k]){/* on a face row (a ramp or the taper at a ledge's end, or mid-hop): part way down, so he never drops inside the rock */const h=L.FH[k]||1,r=L.F[k]+((y%1)+1)%1;return Math.max(0,h*(1-r/(h+1)))+L.E[k]}return L.E[k]}
function tglEnd(){if(!TGL.at)tglAtlasMake();const T=TILT,p=T.p,m=T.main,w=p.w,h=p.h,H0=h-2*(T.pd||0)/* the screen's height: the frame may be taller (tiltPad) */,tsd=TS*dpr,G=TGL,gl=G.gl,k=T.k;ctx=m;if(!T.bbQ){T.bbQ=1;tfQueue()}
  if(G.bad)return tfEnd();
  /* the keep mask so far (flowers on the ground...): the floor's, laid like the floor (cards mark the atlas's own mask, so it stays as it is till the mask pass) */const KM=typeof CMK!=='undefined'&&CMK&&NESA?CMK:null;
  const M=p.M,ax=M.a*(X(1)-X(0)),bx=M.a*X(0)+M.e,ay=M.d*(Y(1)-Y(0)),by=M.d*Y(0)+M.f,uv=(x,y)=>[(ax*x+bx)/w,(ay*y+by)/h];
  /* him: the camera's target, his height eased so a hop down a ledge doesn't jolt it */const eT=tglPos(P.x,P.y+.5)[1];if(G.eP==null||Math.abs(G.eP-eT)>6)G.eP=eT;G.eP+=(eT-G.eP)*.2;
  const th=k*T.ang*Math.PI/180,s=Math.sin(th),c=Math.cos(th),cs=p.cs,sn=p.sn,UX=sn*c,UY=-cs*c,UZ=s,SH=(x,y,z)=>[x+UX*z,y+UY*z,UZ*z]/* heights stand along the camera's up, the way the cards lean: walls and ledges lean back with the sprites, never toward the camera */,tz0=G.eP,tx=P.x+UX*tz0,ty=P.y+tz0+UY*tz0,tz=UZ*tz0,dist=p.D/tsd,f=p.Z*tsd*dist,sh=1-k;
  /* world (x,y,z) -> clip: shear (heights folded into the screen at the start), turn, tip, perspective */
  const row=(a,b,cc,d)=>[a,b,cc,d],x1=row(1,0,0,-tx),y1=row(0,1,-sh,-ty+sh*tz),z1=row(0,0,k,-k*tz),add=(...q)=>[0,1,2,3].map(i=>q.reduce((t,[v,a])=>t+v*a[i],0));
  const xr=add([cs,x1],[sn,y1]),dd=add([-sn,x1],[cs,y1]),xc=xr,yc=add([-c,dd],[s,z1]),zc=add([s,dd],[c,z1]),wc=add([-1,zc],[1,[0,0,0,dist]]);
  /* him pixel-perfect: his card lies square to the view, so it scales evenly; the lens is eased so one of his art pixels is a whole number of
     screen pixels, and the view nudged so his foot lands on a whole pixel (the rest of the world takes whatever scale it gets) */
  const dot=(r,v)=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]+r[3],fv=SH(P.x,P.y+.5+eT,eT),wv=dot(wc,fv);let fz=f,ox=p.ox,oy=p.oy-(T.pd||0);
  let lw=w,lh=H0,Wp=w,Hp=H0;const gpu=typeof RETRO!=='undefined'&&RETRO.gl===gl&&RETRO.nes&&RETRO.np&&!RETRO.bad;G.zx=1;if(wv>.1&&TGL.snap){const sa=f/(16*wv),nn=Math.max(1,TGL.up?Math.floor(sa+1e-4)+TGL.up:Math.round(sa));fz=f*(1+(nn/sa-1)*k);
    if(TGL.lo&&gpu&&k>.99){/* pixel perfect at any zoom: drawn at the whole size below (one of his art pixels = n0 canvas pixels, the view on a small screen of those), blown up evenly to the canvas, then the CRT pass's own zoom takes it the rest of the way, the same as the top-down view's 3x drawn shown at 3.5x */
      const n0=Math.max(1,Math.floor(sa+1e-4));fz=f*n0/sa;G.zx=nn/n0;lw=Math.ceil(w/n0);lh=Math.ceil(H0/n0);Wp=lw*n0;Hp=lh*n0;const fx=ox+fz*dot(xc,fv)/wv,fy=oy-fz*dot(yc,fv)/wv;ox+=Math.round(fx/n0)*n0-fx;oy+=Math.round(fy/n0)*n0-fy}
    else{const fx=ox+fz*dot(xc,fv)/wv,fy=oy-fz*dot(yc,fv)/wv;ox+=(Math.round(fx)-fx)*k;oy+=(Math.round(fy)-fy)*k}}
  tglTargets(lw,lh);if(G.bad)return tfEnd();
  const n=.15,FF=dist*4+80,A=(FF+n)/(FF-n),B=2*FF*n/(FF-n),xcl=add([2*ox/Wp-1,wc],[2*fz/Wp,xc]),ycl=add([1-2*oy/Hp,wc],[2*fz/Hp,yc]),zcl=add([A,wc],[-B,[0,0,0,1]]);
  const Mx=new Float32Array(16);for(let i=0;i<4;i++){Mx[i*4]=xcl[i];Mx[i*4+1]=ycl[i];Mx[i*4+2]=zcl[i];Mx[i*4+3]=wc[i]}
  const clip=(x,y,z)=>{const v=[x,y,z,1],q=r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]+r[3];return[q(zcl),q(wc)]};
  /* the ground and its walls */let V=[];const VF=[],q4=(a,b,cc,d,fl,L)=>{/* a,b,cc,d: [x,y,z,u,v] round the quad; fl 2 = open water; L: the floor's own list (level 1) */for(const t of[a,b,cc,a,cc,d])(L||V).push(t[0],t[1],t[2],t[3],t[4],fl||0)};
  const HM=tglHeights().h,R=G.RG,X0=Math.max(0,Math.floor(tx-R)),X1=Math.min(W-1,Math.ceil(tx+R)),Y0=Math.max(0,Math.floor(ty-R)),Y1=Math.min(H-1,Math.ceil(ty+R)),hg0=(x,y)=>x<0||y<0||x>=W||y>=H?-1:HM[x+y*W],WL=tglHeights().wl,WB=tglHeights().wb,cut=TGL.cut,fy=P.y+tz0/* his feet's world row (the shear of heights left out) */,hg=(x,y)=>{const e=hg0(x,y);if(WL[x+y*W]&&e>WB[x+y*W]+cut&&-(x+.5-P.x)*sn+(y+.5-fy)*cs>.4&&WL[x+y*W]!==2)return WB[x+y*W]+cut/* a wall between him and the camera (never a column: it stands whole and he goes out of sight behind it): cut down to a little over its foot, so it never hides him (measured from his feet and its own foot, so raised ground works too) */;return e};
  const P5=(x,y,z,ux,uy)=>{const[u,v]=uv(ux,uy);return[x,y,z,u,v]},foot=(x,y,a)=>{for(let q=y+1;q<Math.min(H,y+24);q++)if(hg(x,q)<a)return q;return null};
  const SL=tglHeights().sl,slp=(x,y)=>x<0||y<0||x>=W||y>=H?-1:SL[x+y*W];
  /* indoor walls (tglHeights wd): the face as drawn up to its drawn height, the wall's own stone above that (west and east faces black), lit like the walls (wallLight) */
  const WD=tglHeights().wd,VW=[],wq=(E0,E1,z0,z1,ax,nf)=>{const pt=(E,z)=>{const a=E[ax],L=wallLight(E[0],E[1],z)[0];return[E[0],E[1],z,a/4,(E[1]-z)/4,nf*2+Math.min(.999,L)]/* the face's facing (tglShadow) and its light, in one number */},A=pt(E0,z1),B=pt(E1,z1),C=pt(E1,z0),D=pt(E0,z0);for(const t of[A,B,C,A,C,D])VW.push(...t)},blk=[-1,-1];
  for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const e=hg(x,y),et=slp(x,y),dw=WD[x+y*W];if(et>=0)q4(P5(x,y,et,x,y-et),P5(x+1,y,et,x+1,y-et),P5(x+1,y+1,e,x+1,y+1-e),P5(x,y+1,e,x,y+1-e));
    else if(dw>-2){/* an indoor wall's top: its cap as drawn (rock: black) */const tp=(xx,yy)=>dw<0?[xx,yy,e,-1,-1]:P5(xx,yy,e,xx,yy-dw);q4(tp(x,y),tp(x+1,y),tp(x+1,y+1),tp(x,y+1))}
    else{const wt=strmOf(x+Math.floor(y-e)*W)?3/* a stream: all of it blended */:wetTile(x,y-e)?2:0;q4(P5(x,y,e,x,y-e),P5(x+1,y,e,x+1,y-e),P5(x+1,y+1,e,x+1,y+1-e),P5(x,y+1,e,x,y+1-e),wt,T.flo&&e<=0?VF:null)}
    /* walls: on each side where the neighbour is lower, facing it (none down onto a slope's top edge) */for(const[nx,ny]of[[0,1],[1,0],[-1,0],[0,-1]]){const b=hg(x+nx,y+ny);if(b<0||b>=e)continue;if(ny===1&&slp(x,y+1)>=e)continue;
      if(WL[(x+nx)+(y+ny)*W]&&hg0(x+nx,y+ny)>=e-.01){/* the neighbour is as tall but cut down (between him and the camera): this side is the inside of the stone, black, never a face of brick */const r=(E,z)=>[E[0],E[1],z,-1,-1],E0=ny===1?[x,y+1]:nx===1?[x+1,y+1]:nx===-1?[x,y]:[x+1,y],E1=ny===1?[x+1,y+1]:nx===1?[x+1,y]:nx===-1?[x,y+1]:[x,y];q4(r(E0,e),r(E1,e),r(E1,b),r(E0,b));continue}
      const E0=ny===1?[x,y+1]:nx===1?[x+1,y+1]:nx===-1?[x,y]:[x+1,y],E1=ny===1?[x+1,y+1]:nx===1?[x+1,y]:nx===-1?[x,y+1]:[x,y];
      if(dw>-2){if(dw<0||nx){/* rock, and every indoor wall's west and east faces: plain black (seen edge-on, textured stone only shimmers), a clean straight edge on the floor */const r=(E,z)=>[E[0],E[1],z,-1,-1];q4(r(E0,e),r(E1,e),r(E1,b),r(E0,b));continue}
        const zt=ny===1?Math.min(e,dw):b;if(zt>b)q4(P5(x,y+1,zt,x,y+1-zt),P5(x+1,y+1,zt,x+1,y+1-zt),P5(x+1,y+1,b,x+1,y+1-b),P5(x,y+1,b,x,y+1-b),5);if(e>zt)wq(E0,E1,zt,e,ny?0:1,ny===1?1:nx===1?2:nx===-1?3:0);continue}
      if(ny===1){/* south: the face as drawn */q4(P5(x,y+1,e,x,y+1-e),P5(x+1,y+1,e,x+1,y+1-e),P5(x+1,y+1,b,x+1,y+1-b),P5(x,y+1,b,x,y+1-b),gard?0:5);continue}
      const Yf=foot(x,y,e);const U=(t,z)=>Yf==null?[-1,-1]:[x+t,Yf-z];/* the rock of this cell's own south face, wrapped round the side */
      const mk=(pt,t,z)=>{const[uu,vv]=U(t,z),[u,v]=Yf==null?[-1,-1]:uv(uu,vv);return[pt[0],pt[1],z,u,v]};
      q4(mk(E0,0,e),mk(E1,1,e),mk(E1,1,b),mk(E0,0,b),gard?0:nx===1?6:nx===-1?7:0)}}
  const FT=tglFount(VF,P5,q4,tx,ty);
  const nF=VF.length/6;if(nF)V=VF.concat(V);const nG=V.length/6;for(let i=0;i<V.length;i+=6){const z=V[i+2];V[i]+=UX*z;V[i+1]+=UY*z;V[i+2]=UZ*z}for(let i=0;i<VW.length;i+=6){const z=VW[i+2];VW[i]+=UX*z;VW[i+1]+=UY*z;VW[i+2]=UZ*z}
  /* a card off the screen (behind the camera, out to the side) isn't drawn at all */const ndc=(x,y,z)=>{const v=[x,y,z,1],q=r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]+r[3];const W4=q(wc);return W4<.05?null:[q(xcl)/W4,q(ycl)/W4]},
    inView=(x,y,z,ht,hw)=>{const a=ndc(x,y,z),b=ndc(x,y,z+ht);if(!a&&!b)return true/* too near to judge: keep it */;let x0=9,x1=-9,y0=9,y1=-9;for(const q of[a,b])if(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}const mx=.25+hw*.5;return x1>-1-mx&&x0<1+mx&&y1>-1.2&&y0<1.2+ht*.3};
  /* the cards: drawn into the atlas, then laid as upright quads */const at=G.at,g=G.atx,as=Math.min(1,16/tsd),tA=tsd*as,L=[];
  for(const b of T.bb){if(b.wall)continue;const[wy,e]=b.ey!=null?(q=>[b.y+q[1],q[1]])(tglPos(b.ex,b.ey))/* a card may take its height from another spot than its foot (ex, ey) */:tglPos(b.x,b.y),[sx,sy,sz]=SH(b.x,wy,e);const dx=sx-tx,dy=sy-ty;if(dx*dx+dy*dy>TFL.R*TFL.R*1.6||!inView(sx,sy,sz,b.ht,b.hw))continue;b.sx=sx;b.sy=sy;b.sz=sz;b.e=e;b.wy=wy;b.d=-dx*sn+dy*cs;L.push(b)}
  L.sort((a,b)=>b.d-a.d)/* nearest first, so a full atlas drops the far ones */;{const N=L.length;L.forEach((b,i)=>b.ri=i);L.sort((a,b)=>Math.ceil((b.ht+b.hb)*tA)-Math.ceil((a.ht+a.hb)*tA)||a.ri-b.ri)/* then tallest first: the shelves pack tight */}let sx=0,sy=0,rowH=0;const AW=G.AW,pk=[];
  for(const b of L){const rw=Math.ceil(2*b.hw*tA)+2,rh=Math.ceil((b.ht+b.hb)*tA)+2;if(rw>AW)continue;if(sx+rw>AW){sx=0;sy+=rowH;rowH=0}if(sy+rh>4096)break;b.ax=sx;b.ay=sy;b.aw=rw;b.ah=rh;sx+=rw;rowH=Math.max(rowH,rh);pk.push(b)}
  const need=Math.max(256,Math.ceil((sy+rowH)/128)*128),uh=Math.ceil((sy+rowH)/32)*32+32/* grows at once, shrinks back after two seconds at under half use (the whole atlas goes up every frame); just the rows in use are cleared */;const ct0=pfmT();G.atS=at.height>=need*2?(G.atS||0)+1:0;if(at.width!==AW||at.height<need||G.atS>120){at.width=AW;at.height=need;G.atS=0}const am=G.am;if(am.width!==AW||am.height!==at.height){am.width=AW;am.height=at.height;am.g=am.getContext('2d')}else am.g.clearRect(0,0,AW,uh);am.any=0;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,AW,uh);g.imageSmoothingEnabled=false;pfm('  tilt atlas clear',ct0);
  const pt0=pfmT();G.prc=null;const meA=pk.find(b=>b.me);const svK=KM;if(KM)CMK=am/* each card's keep marks go to the atlas's own mask, laid on with it */;
  for(const b of pk){g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.rect(b.ax,b.ay,b.aw,b.ah);g.clip();g.setTransform(M.a*as,0,0,M.d*as,Math.round(b.ax+1+b.hw*tA-M.a*as*X(b.x)),Math.round(b.ay+1+b.ht*tA-M.d*as*Y(b.y)));
    g.imageSmoothingEnabled=false;const sv=ctx,ck=pfmT();ctx=g;try{b.fn();if(b.grass&&meA){/* further tufts a step or two darker, so the rows read as layers */const dd=meA.d-b.d,F=TFL.fd,a=dd>F[1]?F[3]:dd>F[0]?F[2]:0;if(a){g.globalCompositeOperation='source-atop';g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(0,0,0,${a})`;g.fillRect(b.ax,b.ay,b.aw,b.ah);g.globalCompositeOperation='source-over'}}}catch(e){if(window.TGLDBG)console.log("card err",e.message)}finally{ctx=sv;g.restore();pfm('   cards: '+(b.k||'other'),ck)}}
  if(KM)CMK=svK;pfm(' tilt cards',pt0);
  const pR=draw.pRect;
  pk.sort((a,b)=>a.d-b.d)/* far to near: equal depths go to the nearer */;const upx=sn*c,upy=-cs*c,upz=s/* the camera's up, in the world */;const AH=at.height;
  /* grass and weeds round his feet lean aside, out from behind him and off his front, so they bend round him and never vanish behind his body */const me=pk.find(b=>b.me),lean=b=>{if(!me||!b.grass)return 0;const dx=b.x-me.x,dy=b.wy-me.wy,l=dx*cs+dy*sn,dd=-dx*sn+dy*cs,R=TGL.lnR;if(Math.abs(l)>R||dd<-TGL.lnB||dd>TGL.lnF)return 0;return(l<0?-1:1)*(1-Math.abs(l)/R)*(dd<0?1+dd/TGL.lnB:1-dd/TGL.lnF)*TGL.ln};
  for(const b of pk){const lo=lean(b);const fz=b.sz,r0=[b.sx-cs*b.hw,b.sy-sn*b.hw],r1=[b.sx+cs*b.hw,b.sy+sn*b.hw],u0=(b.ax+1)/AW,u1=(b.ax+1+2*b.hw*tA)/AW,v0=(b.ay+1)/AH,v1=(b.ay+1+(b.ht+b.hb)*tA)/AH;
    const[zq,wq]=clip(b.sx-sn*(TGL.bias+(b.pb||0)),b.sy+cs*(TGL.bias+(b.pb||0)),fz),dz0=b.top?0:Math.min(1,Math.max(0,(zq/Math.max(1e-3,wq))*.5+.5-1e-5))/* top: in front of everything (moths) */,dz=me&&!b.me&&!b.grass&&b.ht>=2&&b.d>me.d+TGL.seeF&&b.d<me.d+TGL.seeD&&Math.abs((b.x-me.x)*cs+(b.wy-me.wy)*sn)<b.hw*.7+.5?-Math.max(1e-6,dz0):dz0;
    /* the card leans back square to the camera's view, so it shows at full height, never squashed by looking down on it */const vt=(pt,a,u,v)=>{const o=a>0?lo*a/b.ht:0;a-=b.sk||0/* sunk (wading): the card goes down so its waterline sits on the water *//* the top leans, the root stays */;V.push(pt[0]+upx*a+cs*o,pt[1]+upy*a+sn*o,fz+upz*a,u,v,dz)};if(b.flat){/* lying on the ground (a strider on its pond): the card's art laid flat, the way it's drawn from above */const z=b.e+.02,fl=(x,y,u,v)=>{const[a1,b1,c1]=SH(x,y,z);V.push(a1,b1,c1,u,v,dz)};fl(b.x-b.hw,b.wy-b.ht,u0,v0);fl(b.x+b.hw,b.wy-b.ht,u1,v0);fl(b.x+b.hw,b.wy+b.hb,u1,v1);fl(b.x-b.hw,b.wy-b.ht,u0,v0);fl(b.x+b.hw,b.wy+b.hb,u1,v1);fl(b.x-b.hw,b.wy+b.hb,u0,v1)}else{vt(r0,b.ht,u0,v0);vt(r1,b.ht,u1,v0);vt(r1,-b.hb,u1,v1);vt(r0,b.ht,u0,v0);vt(r1,-b.hb,u1,v1);vt(r0,-b.hb,u0,v1)}
    if(b.me&&draw.pRect){/* his own pixels (the palette pass leaves his colours alone): his layer's rect, carried from the atlas to where his card lands */
      const scr=(pt,a)=>{a-=b.sk||0;const v=[pt[0]+upx*a,pt[1]+upy*a,fz+upz*a,1],q=r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]+r[3]*v[3],W4=q(wc);return[(q(xcl)/W4+1)/2*Wp,(1-q(ycl)/W4)/2*Hp]};
      const A0=scr(r0,b.ht),A1=scr(r1,-b.hb),R=draw.pRect,cw=2*b.hw*tA,chh=(b.ht+b.hb)*tA,SW=A1[0]-A0[0],SH=A1[1]-A0[1];
      G.prc=[A0[0]+(R[0]-b.ax-1)/cw*SW,A0[1]+(R[1]-b.ay-1)/chh*SH,R[2]/cw*SW,R[3]/chh*SH]}}
  /* draw: into the frame targets, the right way up for the CRT pass (it reads its canvas flipped: row 0 at the bottom) */
  G.va.bindVertexArrayOES(G.vao);gl.clearDepth(1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.colorMask(true,true,true,true);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  const nW0=V.length/6,nW=VW.length/6;if(nW){for(const v of VW)V.push(v);tglWallTex()}
  gl.useProgram(G.pr);gl.bindBuffer(gl.ARRAY_BUFFER,G.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STREAM_DRAW);
  const st=24;gl.enableVertexAttribArray(G.L.P);gl.vertexAttribPointer(G.L.P,3,gl.FLOAT,false,st,0);gl.enableVertexAttribArray(G.L.T);gl.vertexAttribPointer(G.L.T,2,gl.FLOAT,false,st,12);if(G.L.D>=0){gl.enableVertexAttribArray(G.L.D);gl.vertexAttribPointer(G.L.D,1,gl.FLOAT,false,st,20)}
  gl.uniformMatrix4fv(G.U.M,false,Mx);gl.uniform1f(G.U.Mk,0);gl.uniform4f(G.U.F,tx,ty,cs,sn);gl.uniform4f(G.U.U,ax/w,bx/w,ay/h,by/h);{const fe=T.ahead?Math.max(4,T.ahead-.8):TFL.f0+TFL.f1;gl.uniform3f(G.U.G,fe-TFL.f1,TFL.f1,k)}/* the haze ends just short of the frame's far edge */gl.uniform1i(G.U.S,6);gl.uniform1i(G.U.K,7);tglShadow(X0,Y0,X1,Y1);gl.uniform3f(G.U.H,UX,UY,UZ);gl.uniform3f(G.U.E,Math.abs(w/ax),Math.abs(h/ay),TFL.fe);gl.uniform4f(G.U.V,0,0,1,1)/* the whole canvas holds the world (the panels go over it) */
  /* textures keep their size (no reallocating every frame) */const up=(t,src)=>{gl.bindTexture(gl.TEXTURE_2D,t);if(t.w!==src.width||t.h!==src.height){t.w=src.width;t.h=src.height;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,t.w,t.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)}gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src)};
      const pt1=pfmT();gl.activeTexture(gl.TEXTURE6);up(G.ts,cv);if(nF)up(G.tf,FT||T.fl);if(pk.length)up(G.ta,at);
  pfm(' tilt uploads',pt1);const pt2=pfmT();const gnd=()=>{gl.activeTexture(gl.TEXTURE6);gl.uniform1f(G.U.C,0);if(nF){gl.bindTexture(gl.TEXTURE_2D,G.tf);gl.uniform1f(G.U.VF,1);gl.drawArrays(gl.TRIANGLES,0,nF);gl.uniform1f(G.U.VF,0)}gl.bindTexture(gl.TEXTURE_2D,G.ts);gl.drawArrays(gl.TRIANGLES,nF,nG-nF)}/* level 1: the floor from before the walls, the walls from after */;
  const wtx=()=>{if(!nW)return;gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,G.tw);gl.uniform1f(G.U.C,0);gl.uniform1f(G.U.WT,1);gl.drawArrays(gl.TRIANGLES,nW0,nW);gl.uniform1f(G.U.WT,0)}/* indoor walls' own stone */;
  const geo=()=>{gnd();wtx();if(pk.length){gl.bindTexture(gl.TEXTURE_2D,G.ta);gl.uniform1f(G.U.C,1);gl.drawArrays(gl.TRIANGLES,nG,pk.length*6)}};
  /* the keep mask, tilted the same way: what shows keeps its own colours (pink spike balls, red eyes, flowers) through the palette pass */
  const MS=KM&&fmTiltOn()/* the mist's layers over the ground, worked out on the card (src/fx/forest-mist.js) */,two=!!(KM&&(KM.any||am.any||MS));gl.viewport(0,0,G.fw,G.fh);
  if(two){gl.bindFramebuffer(gl.FRAMEBUFFER,G.fbK);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(G.U.Mk,1);gl.activeTexture(gl.TEXTURE7);up(G.tk,KM);gnd();wtx();
    if(pk.length){gl.activeTexture(gl.TEXTURE7);if(am.any)up(G.tak,am);else{/* no card marked anything: a clear texel, nothing sent */if(!G.tz){G.tz=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,G.tz);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}gl.bindTexture(gl.TEXTURE_2D,G.tz)}gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,G.ta);gl.uniform1f(G.U.C,1);gl.drawArrays(gl.TRIANGLES,nG,pk.length*6)}if(MS)fmTiltDraw(gl,Mx,-sn*TGL.bias,cs*TGL.bias,UX,UY,UZ)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,G.fbC);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(G.U.Mk,0);geo();
  /* leave the CRT pass's state as it was */gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);G.va.bindVertexArrayOES(null);gl.activeTexture(gl.TEXTURE0);
  if(lw!==w||lh!==H0){tglOut(w,H0);const r=[w/Wp,H0/Hp,0,1-H0/Hp];tglQuad(G.fbU,w,H0,G.tc,r,0);if(two)tglQuad(G.fbUM,w,H0,G.tm,r,0);G.outF=G.fbU;G.outFM=G.fbUM;G.outC=G.tu;G.outM=G.tum}else{G.outF=G.fbC;G.outFM=G.fbK;G.outC=G.tc;G.outM=G.tm}G.ow0=w;G.oh0=H0;gl.activeTexture(gl.TEXTURE0);
  pfm(' tilt gl passes',pt2);G.mk=0;G.k2=two;G.live=gpu;
  if(gpu){/* the CRT pass takes the frame (tglLay) and the mask from here: nothing comes back to the canvas. KM keeps its any flag so the next frame clears it (left set to 0 its marks were never wiped and trailed behind everything) */G.mk=1}
  else tglBack(m,KM,w,h,two);
  draw.pRect=G.prc;T.kpG=gpu?'clear':null;return m}
/* the slow way, with the look on plain (no CRT pass to hand the frame to): read the frame and the mask back off the graphics card into the canvas */
function tglBack(m,KM,w,h,two){const G=TGL,gl=G.gl;let B=G.rb;if(!B||B.width!==w||B.height!==h){B=G.rb=new ImageData(w,h)}const u8=new Uint8Array(B.data.buffer);
  const t8=G.rt&&G.rt.length===u8.length?G.rt:(G.rt=new Uint8Array(u8.length)),rs=w*4,rd=(fb,c)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,t8);for(let y=0;y<h;y++)u8.set(t8.subarray((h-1-y)*rs,(h-y)*rs),y*rs)/* bottom row first off the card */;c.putImageData(B,0,0)};
  m.save();m.setTransform(1,0,0,1,0,0);rd(G.outF,m);m.restore();if(KM){if(two){rd(G.outFM,KM.g);KM.any=1}else KM.any=0;G.mk=1}gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  TILT.kpx.setTransform(1,0,0,1,0,0);TILT.kpx.clearRect(0,0,w,h);TILT.kpx.drawImage(cv,0,0)}

/* the old fountain's rim, round from every side: a ring of stone (top, outer and inner face) as tall as it's drawn, textured from its own art
   drawn on a canvas of its own (the rim isn't in the ground image). A face that doesn't show top-down borrows the one that does at the same
   x (outside: the south arc's, inside: the north arc's). The break in the rim stays open; the figure in the middle stays a card (its statue) */
/* the canopy as top-down draws it, its margin's black included: tilted it stands as faces of that same picture, so past the edge it's black
   as it is top-down (the margin's trunks and plants hidden), with the limbs and leaves reaching in over the edge, gaps open between them */
function tglCanopy(G,tx,ty){const S=16,PD=FCAN_PAD*S,R=TGL.RG+1;fCanopyDraw(G,Math.floor(tx-R)*S,Math.floor(ty-R-TGL.canZ)*S+PD,Math.ceil(tx+R+1)*S,Math.ceil(ty+R+TGL.canW+1)*S+PD)}
function tglFount(VF,P5,q4,tx,ty){const G=gard,T=TILT;if(!G)return null;const L=(G.founts||[]).filter(F=>Math.hypot(F.cx-tx,F.cy-ty)<TGL.RG+FTN.R+2),R0=G.rect,CN=G.forest&&R0&&(ty>R0[1]+R0[3]-TGL.RG-4||tx<R0[0]+TGL.RG+4||tx>R0[0]+R0[2]-TGL.RG-4);if(!L.length&&!CN)return null;
  const g=T.flx,c=T.fl;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(T.p.M);const sv=ctx;ctx=g;try{for(const F of L){const A=ftnArt(F);for(const j of A.byRow.keys())ftnDrawRow(F,j,-1e9,1e9)}if(CN)tglCanopy(G,tx,ty)}finally{ctx=sv}
  if(CN){/* the forest's canopy (south, west and east edges). Top-down it is one picture laid over everything there: black past the edge, limbs and
       leaves reaching in. Tilted, every margin row stands a face toward the camera (TGL.canZ tall) whose art is that picture as drawn above the
       row (the same spot a 3/4 picture puts it), so the faces stack back into the same band: black hides the margin's trunks as top-down,
       the open art lets what's behind show between the limbs */
    const KZ=TGL.canZ,CW=TGL.canW,CR=TGL.canR,X0=Math.max(0,Math.floor(tx-TGL.RG)),X1=Math.min(W-1,Math.ceil(tx+TGL.RG)),Y0=Math.max(0,Math.floor(ty-TGL.RG)),Y1=Math.min(H-1,Math.ceil(ty+TGL.RG)),
      face=(x,y,ec,ey)=>{const e=tglElev(ec+.5,ey+.5),yb=y+1,pt=(xx,z)=>P5(xx,yb+e,e+z,xx,yb-z);q4(pt(x,KZ),pt(x+1,KZ),pt(x+1,0),pt(x,0),4,VF)};
    /* south: each column's rows past its last open cell (columns with none take the nearest edge's, so the corners close) */
    const ysOf=x=>{for(let y=H-1;y>=0;y--)if(!solid[x+y*W])return y;return -1};let yG=-1;for(let x=X0;x<=X1;x++)yG=Math.max(yG,ysOf(x));
    if(yG>=0)for(let x=X0;x<=X1;x++){let ys=ysOf(x);if(ys<0)ys=yG;if(ys<G.rect[1]+G.rect[3]-8)continue;for(let y=Math.max(0,ys+1-CR);y<=Math.min(H-1,ys+CW);y++)if(y<=Y1+KZ&&!(y%TGL.canN))face(x,y,x,ys)}
    /* the sides: each row's cells past its first and last open cell */
    for(let y=Y0;y<=Y1;y++){if((y%TGL.canN+TGL.canN)%TGL.canN)continue;let a=-1,b=-1;for(let x=0;x<W;x++)if(!solid[x+y*W]){if(a<0)a=x;b=x}if(a<0)continue;
      for(const[x0,x1,ec]of[[a-CW,a+CR,a],[b+1-CR,b+1+CW,b]])for(let x=Math.max(X0,x0);x<Math.min(X1+1,x1);x++)face(x,y,ec,y)}}
  const R=FTN.R,RI=FTN.RI,h=FTN.H/16,N=72;
  for(const F of L){const e=tglElev(F.cx,F.cy),Pt=(r,a)=>[F.cx+Math.cos(a)*r,F.cy+Math.sin(a)*r],top=(r,a)=>{const[x,y]=Pt(r,a);return P5(x,y+e,e+h,x,y-h)}/* its drawn spot: y as drawn (the ground's world row is y+e), up by its own height */,wall=(r,a,z,sg)=>{const[x,y]=Pt(r,a),ym=F.cy+sg*Math.abs(y-F.cy);return P5(x,y+e,z,x,ym-(z-e))};
    for(let i=0;i<N;i++){const a0=i/N*2*Math.PI,a1=(i+1)/N*2*Math.PI;if(ftnGap((a0+a1)/2)<FTN.GW)continue;
      q4(top(RI,a0),top(R,a0),top(R,a1),top(RI,a1),0,VF);q4(wall(R,a0,e,1),wall(R,a1,e,1),wall(R,a1,e+h,1),wall(R,a0,e+h,1),0,VF);q4(wall(RI,a0,e,-1),wall(RI,a1,e,-1),wall(RI,a1,e+h,-1),wall(RI,a0,e+h,-1),0,VF)}}
  return c}
/* the torch's shadows for the walls, indoors: the floor round him as a little map (8 px a tile), lit where the torch sees (the same shape the
   dark layer cuts out: lastPoly, lights.js), black where a column or a wall stands in the way. Read on unit 3, before the CRT pass needs it */
function tglShadow(X0,Y0,X1,Y1){const G=TGL,gl=G.gl,on=!gard&&!UNLIT&&!!lastPoly;gl.uniform1f(G.U.ShOn,on?1:0);if(!on)return;const S=8,w=(X1-X0+1)*S,h=(Y1-Y0+1)*S;
  let c=G.shC;if(!c){c=G.shC=document.createElement('canvas');c.g=c.getContext('2d')}if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.g;g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,w,h);
  g.fillStyle='#fff';g.beginPath();lastPoly.forEach(([x,y],k)=>{const px=(x-X0)*S,py=(y-Y0)*S;k?g.lineTo(px,py):g.moveTo(px,py)});g.closePath();g.fill();
  if(!G.tsh){G.tsh=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,G.tsh);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,G.tsh);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.activeTexture(gl.TEXTURE6);gl.uniform1i(G.U.Sh,3);gl.uniform4f(G.U.ShR,X0,Y0,1/(X1-X0+1),1/(Y1-Y0+1))}
