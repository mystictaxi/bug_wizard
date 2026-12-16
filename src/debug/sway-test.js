// Test bench for wind sway: a row of the forest's plants on a bare floor, either as drawn now (a sprite per bend, gB5's five poses;
// bushes three flutter frames) or as one upright sprite leant by swaySpr. Off unless SWAYTEST is set (capture recipe wind-sway.json).
//   SWAYTEST={mode:'drawn'|'sway', f:frame, x, y, cam:[x,y]} f drives the wind (15 a second) so two captures at the same f see the same gust
let SWAYTEST=null;
const SWT_PL=[['grass',0,0],['grass',9,1.6],['plant',0,3.4],['plant',5,5.3],['plant',10,7.1],['bush',0,8.6],
  ['plant',29,.6,1.9],['plant',16,2.6,1.9],['plant',22,5,1.9],['plant',26,7.6,1.9],['grass',3,9.8,1.9]];
function swtWind(ts,x,y){/* a scripted day's wind: breeze, a gust building at 1.5 s, holding, and dying away by 7 s */const g=ts<1.5?0:ts<3?(ts-1.5)/1.5*1.7:ts<5?1.7:ts<7.5?1.7*(1-(ts-5)/2.5):0;
  let ph=0;for(let s=0;s<ts;s+=1/15){const gs=s<1.5?0:s<3?(s-1.5)/1.5*1.7:s<5?1.7:s<7.5?1.7*(1-(s-5)/2.5):0;ph+=(1+gs*1.9+.5*.35)/15}
  const W0={...WIND};WIND.g=g;WIND.ph=ph;WIND.wob=.5;const w=windAt(x,y);Object.assign(WIND,W0);return w}
function swtTip(c){/* how far a pose's top sits from the upright one's, to size the sway to the drawn bend */const w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data;for(let y=0;y<h;y++){let s=0,n=0;for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>100){s+=x;n++}if(n)return s/n}return 0}
function swayTestDraw(){const S=SWAYTEST;if(!S||state!=='play')return;const ts=(S.f||0)/15,u=Math.max(1,Math.round(TS/16)),L=S.L??4,PL=S.pl||SWT_PL;/* pl: another row of plants ([kind, index, dx, dy]); L: the light level 0-5 */
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
  for(let n=0;n<PL.length;n++){const[kind,v,ox,oy]=PL[n],gx=S.x+ox,gy=S.y+(oy||0),sd=n*37+11;let sp,w,h,ax,ay,k=1,cur=null;
    if(kind==='bush'){const A=gBushArt(S.bu||(S.bu={x:0,y:0,w:2,sd:4242})),wb=swtWind(ts,gx,gy);w=A.W0;h=A.H0;ax=w/2;ay=h-1;
      if(S.mode==='sway'){const a=Math.abs(wb);sp=leafFlutter(nesBake(A.fr[0],L,false),Math.floor(ts*(3+4*a)+sd%8)&7,a<.25?0:a<1.1?1:2)}
      else{const fr=A.fr[Math.floor(ts*(2.5+3.5*Math.abs(wb))+sd%9)%3];sp=nesBake(fr,L,false);ctx.drawImage(sp,Math.round(X(gx)-ax*u+Math.round((wb-.36)*1.2)*u),Math.round(Y(gy)-ay*u),w*u,h*u);continue}
      ctx.drawImage(sp,Math.round(X(gx)-ax*u),Math.round(Y(gy)-ay*u),w*u,h*u);continue}
    if(kind==='grass'){const R=gGrassSpr()[v];cur=R;w=48;h=R[4].a.height;ax=24;ay=h-1}else{const pk=gPlantSpr()[v];cur=pk.row;w=pk.w;h=pk.h;ax=pk.ax;ay=pk.ay;k=pk.h>30?.9:.6}
    const wb=swtWind(ts,gx,gy),b=Math.max(-4,Math.min(4,Math.round(wb*1.05*2.4*k)));
    if(S.mode==='sway'){const up=nesBake(cur[4].a,L,false),T=cur._tip??(cur._tip=Math.round(swtTip(cur[8].a)-swtTip(cur[4].a))),fl=Math.sin(ts*(2.1+(sd%7)*.13)+sd)*(.1+Math.abs(wb)*.12);
      sp=nesBake(swayRow(cur,Math.max(-4,Math.min(4,wb*1.05*2.4*k))).a,L,false)}
    else sp=nesBake(cur[gB5(b)].a,L,false);
    ctx.drawImage(sp,Math.round(X(gx)-ax*u),Math.round(Y(gy)-ay*u),w*u,h*u);if(NESA)nesFlowerKeep(sp,Math.round(X(gx)-ax*u),Math.round(Y(gy)-ay*u),w*u,h*u)}
  ctx.restore()}
/* the bench holds still: camera pinned on it (cam:[x,y]), no bugs wandering in */
function swayTestPin(){const S=SWAYTEST;if(S.cam){camX=S.cam[0];camY=S.cam[1]}mites.length=0;beetles.length=0}
