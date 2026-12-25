// FLAME SPLASH: where the flamethrower meets a big enemy, a burst of fire is drawn on top of it (after everything in the world), so the
// stream never seems to run on under or behind the body. A few frames: a bright core blooms and breaks into licks and sparks thrown outward.
let FLS=[];
/* e: the enemy (throttles one splash per few frames each); x,y: where on the floor the jet met it; h: how high up its body, in tiles */
function flSplash(e,x,y,h,sz=1){if(!e||t-(e._fs??-9)<.05)return;e._fs=t;if(FLS.length>40)FLS.shift();
  FLS.push({c:elOn(),x:x+rnd(-.15,.15),y,h:h+rnd(-.15,.15),sz:sz*rnd(.85,1.15),t0:t,life:rnd(.2,.26),sd:Math.random()*1000,
    bk:P.y<(e.y??y)-.3?depthRow(e.x??x,e.y??y)-.01:null/* you behind it: the splash is on its far side, drawn before it so its body covers it */})}
/* the far-side splashes go in the depth queue, just ahead of the body they splash on */
function flSplashQueue(){const tc=tiltCards();for(const s of FLS)if(t-s.t0<s.life){if(s.bk!=null)draw.dq.push([s.bk,()=>flSplashOne(s),s.x,s.y]);
  /* tilted, the near-side ones too: a card at the splash, pulled a tile toward the camera so it shows on the body's near side (top-down draws them after everything, drawFlSplash) */else if(tc)draw.dq.push([depthRow(s.x,s.y)+1,()=>flSplashOne(s),s.x,s.y,[1.5*s.sz,s.h+1.5*s.sz,.8,1]])}}
function drawFlSplash(){if(!FLS.length)return;FLS=FLS.filter(s=>t-s.t0<s.life);if(TILT.bbOn)return/* tilted, all of them are cards (flSplashQueue) */;for(const s of FLS)if(s.bk==null)flSplashOne(s)}
function flSplashOne(s){const u=Math.max(1,Math.round(TS/16)),S=v=>Math.round(v/u)*u,H=s.c?ELEM[s.c].hex:FIRE4H,C=[H[3],H[2],H[1],H[0]];
  ctx.save();ctx.imageSmoothingEnabled=false;
  {const f=(t-s.t0)/s.life,cx=X(s.x),cy=Y(s.y)-s.h*TS,R=s.sz*u,box=(x,y,r,c)=>{ctx.fillStyle=c;const w=Math.max(u,S(2*r));ctx.fillRect(S(x-r),S(y-r),w,w)};
    if(s.c){ELEM[s.c].splash(s,f,cx,cy,R,u,box,C);ctx.restore();return}
    /* the core: swells then gutters, whiter at the heart */const cr=(f<.35?2+f/.35*3.5:5.5-(f-.35)/.65*4.5)*R;box(cx,cy,cr+u,C[3]);box(cx,cy,cr,C[2]);if(f<.7)box(cx,cy-u,cr*.65,C[1]);if(f<.4)box(cx,cy-u,cr*.35,C[0]);
    /* licks thrown out and up, reddening as they go */for(let i=0;i<7;i++){const a=-Math.PI/2+((i/6)-.5)*3.4+Math.sin(s.sd+i*7.3)*.35,d=(3+f*9)*R*(.7+.3*Math.abs(Math.sin(s.sd+i))),lx=cx+Math.cos(a)*d,ly=cy+Math.sin(a)*d*.8+f*f*4*R,lr=Math.max(.5,(1.8-f*1.6))*R;
      box(lx,ly,lr,f<.3?C[1]:f<.65?C[2]:C[3])}}
  ctx.restore()}
