// The bog's rock and water (gard.crag): the ground's flat NES tones, how deep the pond is and its sting (crgToxic), the stones along the
// shores, and Worb's hut (gHutArt). The rest of the bog is in bog.js.
const CRG_WADE=3;/* tiles you can wade into the pond before it is too deep (owner, Dec 10: "a few tiles") */
// the flat NES tones: rock (the boulders' three steps in a warm grey), orange lichen; K the outline
const CRG_K=[14,13,12],CRG_R=[[45,43,41],[96,92,88],[150,144,136],[196,190,178]],CRG_LCH=[[150,80,14],[220,146,36]];
const CRG_LST=[[24,23,24],[36,34,34],[50,48,47],[66,63,61],[84,80,77],[104,99,95],[126,120,114]];/* the ledge faces' ramp before crgFlat */
// ---- the pond's depth: you stop where it gets too deep, the way a ledge's lip holds you (a smooth line CRG_WADE tiles in from the shore)
function crgDeep(o){const G=gard,Q=G&&G.lake;if(!Q||G.bw)return;/* the bog: bogDeep holds you, and lets you walk the boards */const ex=o.x-Q.x,ey=o.y-Q.y,D=gPondD(Q,o.x,o.y);if(D>=1||D<1e-4)return;
  const L=Math.hypot(ex,ey)/D/* the shore's distance along this ray: the outline scales with D */,lim=1-CRG_WADE/L;if(D<lim){const s=lim/D;o.x=Q.x+ex*s;o.y=Q.y+ey*s}}
// how deep the water is at tile k: over the boots at the shore, to the knee the last tile and a half before the hold line
function crgWetD(k){const G=gard,Q=G.lake;if(!G.wet[k])return 0;if(!Q)return 1;const x=k%W+.5,y=(k/W|0)+.5,D=gPondD(Q,x,y);if(D>=1.05)return 1;const L=Math.hypot(x-Q.x,y-Q.y)/Math.max(D,1e-3);return(1-D)*L>CRG_WADE-1.5?1.6:1}
// ---- the NES flattening for the crags' ledge faces: nesFlat's three steps and outline, in the crags' grey, the lichen kept orange
const CRG_MSF=[[30,58,26],[62,104,40],[110,156,64]];/* moss, flat */
function crgFlat(c){if(!c||c._cf)return c&&c._cf;const w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data,o=document.createElement('canvas');o.width=w;o.height=h;const og=o.getContext('2d'),oi=og.createImageData(w,h),O=oi.data;
  const L=new Float32Array(w*h).fill(-1),ls=[];for(let q=0;q<w*h;q++){if(D[q*4+3]<128)continue;L[q]=Math.max(D[q*4],D[q*4+1],D[q*4+2]);ls.push(L[q])}if(!ls.length)return c._cf=o;ls.sort((a,b)=>a-b);const t1=ls[Math.floor(ls.length*.3)],t2=ls[Math.floor(ls.length*.82)];
  for(let q=0;q<w*h;q++){if(L[q]<0)continue;const x=q%w,y=(q/w)|0,edge=x===0||y===0||x===w-1||y===h-1||L[q-1]<0||L[q+1]<0||L[q-w]<0||L[q+w]<0,r=D[q*4],g=D[q*4+1],b=D[q*4+2],lc=r>g*1.25&&r>b*2,ms=g>r*1.25&&g>b*1.2;
    const C=L[q]<=2?[4,4,5]/* the foot's shadow */:L[q]>=230?CRG_R[3]/* the lit crest */:edge?CRG_K:lc?CRG_LCH[L[q]>150?1:0]:ms?CRG_MSF[L[q]>120?2:L[q]>80?1:0]:CRG_R[L[q]<t1?0:L[q]<t2?1:2];O[q*4]=C[0];O[q*4+1]=C[1];O[q*4+2]=C[2];O[q*4+3]=255}og.putImageData(oi,0,0);return c._cf=o}
// stones sunk in the water along every shore: thickest right at the edge, thinning out a tile or two in; each a rounded top just breaking the
// surface (lit above, dark under), a dark wet ring round it at the waterline and a glint of the water's blue
function crgShoreStones(Pl){const W0=Pl.W0,H0=Pl.H0,F=Pl.F,at=(x,y)=>x<0||y<0||x>=W0||y>=H0?0:F[x+y*W0],c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data;
  const put=(x,y,C)=>{if(x<0||y<0||x>=W0||y>=H0)return;const o=(x+y*W0)*4;D[o]=C[0];D[o+1]=C[1];D[o+2]=C[2];D[o+3]=255},sd=(Pl.x0*131+Pl.y0*977)|0;
  const near=(x,y)=>{for(let d=1;d<=26;d+=2)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(at(x+a*d,y+b*d)<=.5)return d;return 99};
  for(let cy=0;cy<H0;cy+=6)for(let cx=0;cx<W0;cx+=6){const h=ghs(cx+sd,cy,81);const x=cx+Math.floor(ghs(cx,cy+sd,82)*6),y=cy+Math.floor(ghs(cx,cy+sd,83)*6);if(at(x,y)<=.5)continue;const d=near(x,y);if(d>30||h>(d<8?.75:d<16?.45:.18))continue;
    const r=2+ghs(cx,cy,84)*(d<10?3:1.8),ry=r*.7;
    for(let yy=Math.floor(y-ry-2);yy<=y+ry+2;yy++)for(let xx=Math.floor(x-r-2);xx<=x+r+2;xx++){if(at(xx,yy)<=.5)continue;const nx=(xx+.5-x)/r,ny=(yy+.5-y)/ry,q=nx*nx+ny*ny;
      if(q<=1)put(xx,yy,ny<-.35?[150,144,136]:ny<.25?[96,92,88]:[45,43,41]);else if(q<=1.7&&ny>0)put(xx,yy,ny>.6&&ghs(xx,yy,85)<.3?[66,74,152]:[3,3,8])}}
  g.putImageData(id,0,0);return c}
// what stands in gard.rocks and is not a boulder, by kind: the highlands' pieces, a stump to rest on, Worb's hut, the bog's ruins
function gCragArt(R){return R.hl?hlArt(R):R.stump?gSeatStump(R):R.hut?gHutArt(R):gRuinArt(R)}
function gDrawCrag(Rk){if(Rk.hl)return hlDrawCrag(Rk);const A=gCragArt(Rk),u=Math.max(1,Math.round(TS/16)),wx=Rk.x+Rk.w/2,wc=Rk.y+Rk.d/2,wy=Rk.y+Rk.d,dx=X(wx)-A.W0/2*u,dy=Y(wc)-A.ay*u;{const[s0,s1]=gArtSpan(A,wx);gTarget(s0,s1,wy-A.H0/16,wy,1)}
  gProp(A.c,A.W0,A.H0,dx,dy,wx,wy-.05,A.hz/16,false,.6,undefined,Rk.stump?undefined:.5);const M=gMoonRim(A.c,{top:1});if(!(Rk.hut||Rk.ruin))return gMoonDraw(M,dx,dy,u,wx-A.W0/32,wc-A.ay/16,wy-.3);
  /* a hut wears the buildings' rim (rimPut): it shows out of the torchlight too, broken like the plateau's stones */if(!A.rimB){A.rimB=[];const p=M._pts;for(let n=0;n<p.length;n+=2){const h=pmHash((p[n]>>2)+Rk.x*4,(p[n+1]>>2)+Rk.y*4);if(h>.2)A.rimB.push(p[n],p[n+1],h<.5?1:2,Math.floor(wx),Math.floor(wy-.3))}}rimPut(A.rimB,dx,dy,u)}
// ---- Worb's hut (owner, Dec 11: "worb's hut is on a little island" in the clearing at the centre). A squat round hut of stacked stone, crusted
// with lichen like the crags round it, under a shaggy mound of old reed thatch hanging over the eaves, moss growing in it; a low arched door
// to the south, a small window glowing a dim sick green. Built to scale, as a real hut beside a person: the door a little over his height,
// the wall a head above the door, the roof's top near four times his height, six tiles across. Solid over its footprint (6x3), drawn like the crags (gProp).
const CRG_TH=[[58,34,30],[100,64,46],[124,83,62],[160,104,72]],CRG_MS=[[38,62,26],[66,98,40]];
function gHutArt(R){if(R.hart)return R.hart;const fw=R.w*16,fd=R.d*16,W0=fw+24,H0=fd+130,cx=W0/2,yB=H0-5,yT=yB-40,eave=yT+3,hw=fw/2-4,rw=hw+6;
  const c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d'),id=g.createImageData(W0,H0),D=id.data,T=new Int16Array(W0*H0).fill(-1);
  const hs=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(R.sd%997)+s*3.1)*43758.5453;return v-Math.floor(v)},put=(x,y,k)=>{if(x>=0&&y>=0&&x<W0&&y<H0)T[x+y*W0]=k};
  // the wall: stacked stones in staggered courses, each with a lit top edge, dark joints between; the round wall's ends turn away (darker)
  for(let y=yT;y<=yB;y++){const cr=Math.floor((yB-y)/5),cy=(yB-y)%5,off=(cr%2)*4;for(let x=Math.round(cx-hw);x<=Math.round(cx+hw);x++){const ex=(x-cx)/hw,bw=7+Math.floor(hs(cr,Math.floor((x+off)/8),1)*3),bx=(x+off)%bw;
    let k=cy===4?0:bx===0?0:cy===3?3:2;if(Math.abs(ex)>.78&&k>1)k--;if(ex>.45&&k>1&&cy<3)k--;if(hs(x>>1,y>>1,2)<.06)k=Math.max(0,k-1);
    if(k>=2&&gVN(x*.2,y*.25,(R.sd&63)+3)>.68)k=10+(k>2?1:0);/* lichen */put(x,y,k)}}
  // the door: a low arch, a worn wooden frame, black inside; a flat stone at the sill
  const dx0=Math.round(cx-9),dx1=Math.round(cx+7),dy0=yB-35;for(let y=dy0;y<=yB;y++)for(let x=dx0;x<=dx1;x++){const ax=(x-(dx0+dx1)/2)/((dx1-dx0)/2+.5),ar=y<dy0+8?(y-dy0)/8:1;if(ax*ax>ar*1.1)continue;const edge=ax*ax>ar*.62||y===dy0;put(x,y,edge?21:20)}
  for(let x=dx0-2;x<=dx1+2;x++){put(x,yB,1);put(x,yB+1,0)}
  // the window: a small square, the dim green glow of Worb's work inside
  {const wx=Math.round(cx+hw*.55),wy=yT+9;for(let y=wy;y<wy+9;y++)for(let x=wx-4;x<=wx+4;x++)put(x,y,(y===wy||x===wx-4)?20:22)}
  // the roof: a shaggy mound of reed thatch, its eaves hanging ragged over the wall, the reeds in streaks, moss in patches, the ridge darker with age
  const top=x=>eave-Math.round(64*Math.sqrt(Math.max(0,1-Math.pow((x-cx)/(rw+1),2)))*(1+(gVN(x*.3,1,R.sd&31)-.5)*.08));
  for(let x=Math.round(cx-rw);x<=Math.round(cx+rw);x++){const t0=top(x),hang=2+Math.floor(hs(x,3,4)*4)+(Math.abs(x-cx)<rw-4?1:0);for(let y=t0;y<=eave+hang;y++){const st=Math.floor(hs(x,Math.floor((y-t0)/5),5)*4),ex=(x-cx)/rw;
      let k=y>eave+hang-2?0:st===0?1:st===3?3:2;if(ex>.35&&k>1)k--;if(ex<-.5&&k<3&&y<eave-6)k++;if(y<t0+2)k=Math.min(k,2);
      if(gVN(x*.14,y*.18,(R.sd&63)+11)>.7&&y<eave-2)k=30+(k>1?1:0);/* moss */put(x,y,k===0?100:k+100)}}
  // a crooked pipe out of the roof's east side
  {const px=Math.round(cx+rw*.45);for(let y=top(px)-14;y<=top(px)+2;y++){const sx=px+(y<top(px)-8?1:0);put(sx,y,1);put(sx+1,y,2);put(sx+2,y,0)}}
  for(let q=0;q<W0*H0;q++){const v=T[q];if(v<0){const x=q%W0,y=(q/W0)|0;if((x>0&&T[q-1]>=0)||(x<W0-1&&T[q+1]>=0)||(y>0&&T[q-W0]>=0)||(y<H0-1&&T[q+W0]>=0)){const p=q*4;D[p]=CRG_K[0];D[p+1]=CRG_K[1];D[p+2]=CRG_K[2];D[p+3]=255}continue}
    const C=v>=130?CRG_MS[v-130]:v>=100?CRG_TH[v-100]:v===22?[96,132,44]:v===21?[70,48,26]:v===20?[5,5,7]:v>=10?CRG_LCH[v-10]:CRG_R[v],p=q*4;D[p]=C[0];D[p+1]=C[1];D[p+2]=C[2];D[p+3]=255}
  g.putImageData(id,0,0);let ty=H0;for(let q=0;q<W0*H0;q++)if(D[q*4+3]){ty=(q/W0)|0;break}return R.hart={c,W0,H0,ay:yB-fd/2,hz:yB-ty}}
piece('worb_hut',{kind:'prop',label:"Worb's hut (bog: walk up to it for the wading boots)",studio:['worb_hut'],art:gHutArt,drawnBy:'gDrawCrag (src/outdoors/crags.js) with hut:1; placed on the clearing\'s island by crgRocks, gard.huts lists it'});
// ---- the toxic water: wade into it anywhere, but it eats at you (owner, Dec 11: "you have to walk through the toxic water and take damage"):
// a hit a moment after you step in, then one every CRG_TOX seconds you stay in, a sickly green fizz round your feet
const CRG_TOX=1.1;
function crgToxic(dt,a){const G=gard;if(!G||!G.crag||!G.wet||P.fly||P.drop)return;const k=Math.floor(P.x)+Math.floor(P.y)*W;if(!G.wet[k]||G.bw&&bogOnBoard(P.x,P.y)){P.toxT=Math.min(.35,(P.toxT??.35)+dt*.25);return}/* the grace comes back slowly on dry ground, so dipping in and out still burns */
  if(Math.random()<dt*14)parts.push({x:P.x+rnd(-.4,.4),y:P.y+rnd(-.05,.3),vx:rnd(-.2,.2),vy:rnd(-.9,-.4),life:rnd(.3,.6),c:Math.random()<.5?'#8ec03a':'#4e7a1e',s:rnd(.05,.1)});
  const mo=G.moat&&gPondD(G.moat,P.x,P.y)<1;/* the tower's moat: far worse */if(mo&&Math.random()<dt*20)parts.push({x:P.x+rnd(-.5,.5),y:P.y+rnd(-.1,.3),vx:rnd(-.3,.3),vy:rnd(-1.3,-.6),life:rnd(.3,.6),c:'#b4d03a',s:rnd(.06,.11)});
  P.toxT=Math.min(P.toxT??.35,mo?BOG_MOATTOX:9)-dt;if(P.toxT<=0){P.toxT=mo?BOG_MOATTOX:CRG_TOX;hurtPlayer(mo?2:1,0)}}
// ---- what else stands on the bog's ground: Worb's hut and the abandoned huts
function crgRocks(G,free,mark,solidify,rn){
  if(G.isle){const S=G.isle,x=S.x-3,y=S.y0+1;solidify(x,y,6,3);G.rocks.push({x,y,w:6,d:3,hut:1,sd:(rn()*1e9)>>>0})}/* Worb's hut on the island in the clearing */
  if(G.bw)bogRuinWalls(G,solidify);/* the bog's abandoned huts */
  /* no boulders on the paths: they didn't read and you got stuck on them */
}
