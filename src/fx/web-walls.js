function webCross(i,j){// tiles of the narrow crossing (≤3 wide, walls at both ends, open on both sides) through tile i,j, or null
  if(isSolid(i,j))return null;for(const[dx,dy]of[[1,0],[0,1]]){let a=0,b=0;while(a<3&&!isSolid(i-dx*(a+1),j-dy*(a+1)))a++;while(b<3&&!isSolid(i+dx*(b+1),j+dy*(b+1)))b++;
    const wl=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&solid[x+y*W]===1;if(a+b+1>3||!wl(i-dx*(a+1),j-dy*(a+1))||!wl(i+dx*(b+1),j+dy*(b+1)))continue;const t=[];let ok=true;for(let q=-a;q<=b;q++){const x=i+dx*q,y=j+dy*q;if(isSolid(x+dy,y+dx)||isSolid(x-dy,y-dx)||(water&&water[x+y*W]))ok=false;t.push(x+y*W)}if(ok)return t}return null}
function makeWebWall(t){// a wall of web across a hallway: blocks the player and survivors until burnt or cut
  let sx=0,sy=0;for(const k of t){webWall[k]=1;webT[k]=1;webB[k]=0;sx+=k%W+.5;sy+=((k/W)|0)+.5}const cx=sx/t.length,cy=sy/t.length;
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=Math.floor(cx)+a,y=Math.floor(cy)+b,d=Math.hypot(x+.5-cx,y+.5-cy);if(d>2.2||isSolid(x,y))continue;const k=x+y*W;webT[k]=Math.max(webT[k],Math.min(1,1.3-d/2.2))}
  WEB.walls.push({x:cx,y:cy,k:Math.floor(cx)+Math.floor(cy)*W,t:t.slice()});WEB.had=null}
function webWallAt(x,y){if(!webWall)return;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const t=webCross(Math.floor(x)+a,Math.floor(y)+b);if(t&&!t.some(k=>webWall[k])&&!WEB.walls.some(w=>Math.hypot(w.x-x,w.y-y)<4)){makeWebWall(t);return}}}
function pushWebWall(o,r){if(!webWall)return;const tx=Math.floor(o.x),ty=Math.floor(o.y);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=tx+a,y=ty+b;if(x<0||y<0||x>=W||y>=H)continue;const k=x+y*W;if(webWall[k]&&webT[k]>.05)pushRect(o,r,x,y)}}
// SNARE: web is sticky everywhere. Any part of him touching web (WEB_STICK or thicker, not already burning) holds him fast:
// no walking out, no wearing off. Only the web itself going frees him: burn it (firing while caught heats the strands that hold him) or cut it (the sword hacks the web he's in first).
const WEB_STICK=.2,SNARE_R=.33;
function webHeld(x,y,r=SNARE_R){const o=[];if(!webT)return o;for(let j=Math.floor(y-r);j<=Math.floor(y+r);j++)for(let i=Math.floor(x-r);i<=Math.floor(x+r);i++){if(i<0||j<0||i>=W||j>=H)continue;const k=i+j*W;if(webT[k]<=WEB_STICK||webB[k]>0||solid[k])continue;if(Math.hypot(x-clamp(x,i,i+1),y-clamp(y,j,j+1))<r)o.push(k)}return o}
function snareTick(dt,il,firing){// call after he moves: catch, hold, free
  if(state!=='play'||P.cocoon||P.fly||P.grabbed){P.snare=0;return}
  const h=webHeld(P.x,P.y);
  if(!P.snare){if(h.length){P.snare=1;P.snT=0;P.vx=P.vy=0;txt(P.x,P.y-1,'STUCK IN THE WEB','#efe6d8',18);sfx('stuck');burst(P.x,P.y,10,'#efe6d8',2)}return}
  if(!h.length){P.snare=0;txt(P.x,P.y-1,'free!','#f1eadf',14);sfx('free');return}
  P.snT+=dt;P.vx=P.vy=0;if(il>.3&&Math.random()<dt*6)burst(P.x,P.y-.3,1,'#efe6d8',2);/* struggling only shakes the strands */
  if(firing)for(const k of h){const x=k%W+.5,y=((k/W)|0)+.5;if(!firing.manual&&folk.some(f=>f.state==='webbed'&&Math.hypot(f.x-x,f.y-y)<2.5))continue;webH[k]+=dt*1.5;if(webH[k]>=1)burnWeb(k)}}

// a web wall's strands: an orb hung upright across the gap, in the plane of the span (s along it, z up from the floor), so it reads as a
// web in the 3/4 view rather than a line on the floor. Tied at uneven heights to the stone at each end and to the floor in a place or two;
// open at the top (no thread across it), so none reads as a box. A span running north-south is seen edge-on, skewed a little.
function webSpan(w,push){const t=w.t,n=t.length,R=(q)=>((webHash(t[0],q+91)>>>3)&1023)/1023,hz=t.every(k=>((k/W)|0)===((t[0]/W)|0)),x0=t[0]%W,y0=(t[0]/W)|0,sd=R(0)<.5?-1:1;
  const M=(s,z)=>hz?[x0+s,y0+.55-z]:[x0+.5+z*.65*sd,y0+s-z*.5],key=s=>t[Math.max(0,Math.min(n-1,Math.floor(s)))],hub=t[Math.floor(n/2)],L=n,Hm=2.2+R(1)*.9;
  const A=[];for(const end of[0,L]){const m=3+Math.floor(R(end+2)*2);for(let q=0;q<m;q++)A.push([end,.15+(q+.2+R(end*7+q+3)*.6)/m*Hm])}
  const nf=1+Math.floor(R(4)*2);for(let q=0;q<nf;q++)A.push([L*(.2+(q+R(q+5))/nf*.6),0]);
  const hs=L/2+(R(6)-.5)*L*.3,hzz=Hm*(.38+R(7)*.18),ang=a=>Math.atan2(a[1]-hzz,a[0]-hs);A.sort((a,b)=>ang(a)-ang(b));
  const sp=A.map(a=>({a:ang(a),L:Math.hypot(a[0]-hs,a[1]-hzz),p:a})),ns=sp.length,P=(s,z)=>M(s,z);for(let q=0;q<sp.length;q++){const o=sp[q],o2=sp[(q+1)%sp.length];o.top=o.p[1]>0&&o2.p[1]>0&&o.p[0]!==o2.p[0]}/* the sector over the hub, wall to wall */
  for(let q=0;q<ns;q++){const o=sp[q],[ax,ay]=P(hs,hzz),[bx,by]=P(o.p[0],o.p[1]);push(hub,{lz:(hzz+o.p[1])/2*(hz?1:.5),ax,ay,bx,by,sg:.01,ka:key(hs),kb:key(o.p[0]),km:key((hs+o.p[0])/2),hub,th:.05,ph:R(q+10)*6.283});
    const o2=sp[(q+1)%ns],[cx,cy]=P(o2.p[0],o2.p[1]);if(o.top)continue;/* no thread across the top: it hangs open between the walls */
    push(hub,{lz:(o.p[1]+o2.p[1])/2*(hz?1:.5),ax:bx,ay:by,bx:cx,by:cy,sg:.02+R(q+20)*.05,ka:key(o.p[0]),kb:key(o2.p[0]),hub,th:.08,ph:R(q+30)*6.283})}
  const rs=.3+R(8)*.1;for(let r=0;r<10;r++)for(let q=0;q<ns;q++){const o=sp[q],o2=sp[(q+1)%ns],r1=.2+(r+q/ns)*rs,r2=.2+(r+(q+1)/ns)*rs;if(o.top||r1>o.L*.84||r2>o2.L*.84)continue;
    const s1=hs+Math.cos(o.a)*r1,z1=hzz+Math.sin(o.a)*r1,s2=hs+Math.cos(o2.a)*r2,z2=hzz+Math.sin(o2.a)*r2,[ax,ay]=P(s1,z1),[bx,by]=P(s2,z2);
    push(hub,{lz:(z1+z2)/2*(hz?1:.5),ax,ay,bx,by,sg:.02,ka:key(s1),kb:key(s2),hub,th:.05+r*.012,ph:R(r+q+40)*6.283,ring:1})}}
