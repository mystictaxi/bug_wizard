// FROZEN: what is frozen, a whole creature or one part of one, shows it on itself, the same on anything: lumps of ice grown on it, glints going over them, cold mist
// coming off and frost falling from it. No words. It goes with an icy colouring of the thing itself (the dragon's drgIced, his own when he is frozen).
//   frozenDraw(L, k): over the picture being drawn now. L: [[across, down (screen px), how high above the ground (art px)], ...], spots on it; k: s since it froze (the ice grows); left: s till it breaks
// S: each lump is a clump of ice shards, back to front: [middle, foot, height, half its width, lean]. A shard is pale on its lit side and deep blue on the other, so it stands out on ice as well
const FRZ={FPS:10,ROOT:.42/* of a shard's height, from its foot, that has no outline: it grows out of what is frozen, it is not stuck on */,GROW:.24,S:[[23,21,[[5,17,11,2,-3],[18,17,12,2,3],[11,17,17,3,0],[7,19,9,2,-2],[15,19,10,3,2]]],[17,15,[[4,12,8,2,-2],[12,12,8,2,2],[8,13,12,3,0]]],[9,9,[[2,7,4,1,0],[5,7,7,2,0]]]],
  K:'#0a0a14',a:'#2c55a0',b:'#6cb4ff',c:'#a4d0fc',cv:[]};
/* a lump of ice, as a canvas: 0 large to 2 small */
function frzLump(i){let c=FRZ.cv[i];if(c)return c;const[w,h,S]=FRZ.S[i];c=FRZ.cv[i]=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=(x,y,l,q)=>{g.fillStyle=q;g.fillRect(x,y,l,1)};
  /* where they come up out of the thing there is no outline and no edge: a low skirt of ice, ragged, thinning to nothing */{const x0=Math.min(...S.map(q=>q[0]-q[3])),x1=Math.max(...S.map(q=>q[0]+q[3])),f=Math.max(...S.map(q=>q[1])),m=(x0+x1)/2,W=(x1-x0)/2+2;
    for(let x=0;x<w;x++){const e=1-((x-m)/W)**2;if(e<=0)continue;const up=Math.round(e*3+(x*7%5)*.4),dn=Math.round(e*2-(x*5%3)*.5);for(let y=f-up;y<=f+dn;y++)if(e>.55&&y>f-up&&y<f+dn||(x+y&1)===0)d(x,y,1,FRZ.b)}}
  /* the outline only runs down the free part of each, and stops short of its root */
  for(const[m,f,H,W,L]of S)for(const o of[1,0])for(let k=0;k<=H;k++){const r=Math.min(W,Math.floor((H-k)*.6)),x=m+Math.round(L*k/H),y=f-k;if(o){if(k>H*FRZ.ROOT)d(x-r-1,y,r*2+3,FRZ.K);if(k===H)d(x,y-1,1,FRZ.K)}else{if(!k&&W<3)continue;d(x-r,y,r*2+1,FRZ.b);d(x-r,y,1,FRZ.c);if(r>1)d(x-r+1,y,1,FRZ.c);if(r)d(x+1,y,r,k>H*FRZ.ROOT*.6||(x+y&1)&&k>1?FRZ.a:FRZ.b)}}
  return c}
function frozenDraw(L,k=9,left=9){if(!frozenDraw.k){frozenDraw.k=1;try{nesKeep(()=>frozenDraw(L,k,left))}finally{frozenDraw.k=0}return}
  const u=Math.max(1,Math.round(TS/16)),n=Math.floor(t*FRZ.FPS),h=(i,q)=>{const v=Math.sin(i*12.9898+q*78.233)*43758.5453;return v-Math.floor(v)},px=(x,y,w,l,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w*u,l*u)};ctx.save();ctx.imageSmoothingEnabled=false;
  L.forEach(([x,y,z],i)=>{y-=z*u;
    /* the ice itself: it grows on, and trembles before it breaks */const s=Math.min(2,(i%3)+(k<FRZ.GROW*(.4+h(i,1)*.6)?2:0)),c=frzLump(s),j=left<.8?(n+i&1)*u:0;ctx.drawImage(c,Math.round(x-(c.width>>1)*u)+j,Math.round(y-(c.height-3)*u),c.width*u,c.height*u);
    /* a glint, now on this one, now on that: a point, a star, a point */const g=(n+i*7)%22;if(g<4){const q=g===0||g===3?1:g===1?3:2,X0=x+(h(i,2)*8-4)*u,Y0=y-(c.height-6)*u;for(let a=-q;a<=q;a++){px(X0+a*u,Y0,1,1,FRZ.c);px(X0,Y0+a*u,1,1,FRZ.c)}}
    /* cold mist, rolling up off it in puffs, blue underneath, and thinning out */for(let m=0;m<2;m++){const f=((n+Math.floor(h(i,3+m)*26))%26)/26,r=f<.15?2:f<.35?3:f<.7?4:3,X0=x+(h(i,5+m)*22-11+Math.round(Math.sin(f*5+i)*3))*u,Y0=y-(4+Math.round(f*22))*u;for(let b=-r;b<=r;b++)for(let a=-r-2;a<=r+2;a++){const d=a*a*.6+b*b;if(d<=r*r&&(f<.45?d<r*r*.5||(a+b&1)===0:f<.75?(a+b&1)===0:(a&1)===0&&(b&1)===0))px(X0+a*u,Y0+b*u,1,1,b>r*.3?FRZ.b:FRZ.c)}}
    /* and frost dropping */{const f=((n+Math.floor(h(i,8)*14))%14)/14;px(x+(h(i,9)*22-11)*u,y+(Math.round(f*9)-4)*u,f<.5?2:1,f<.5?2:1,FRZ.c)}});ctx.restore()}
/* Worb, frozen: ice up round his feet and one lump on his chest */
function frozenHim(lift){const u=Math.max(1,Math.round(TS/16)),x=X(P.x),y=Y(P.y)-lift+6*u;frozenDraw([[x+9*u,y-u,1],[x-8*u,y,0],[x+2*u,y+u,0]],9,P.webbed)}
