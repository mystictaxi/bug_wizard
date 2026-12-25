// THE STAFF'S HEAD. What he carries is a short staff that holds one core stone (GEAR.core, src/player/gear.js). With the fire core it is a torch: the flame on its end (wizFlame,
// flame-stream.js). With any other core a crystal ball sits there, glowing from inside in that core's colours, with the element's own bits round it (ELEM's orb.bits). His shots leave
// from its middle, as they leave the flame.
const ORB_R=4/* art px; one more is its black outline */,ORB_IMG={};
/* the ball in one of four beats of its glow: brightest in the middle, darker toward the rim, a glint up on its left */
function orbImg(el,k){const id=el+k;if(ORB_IMG[id])return ORB_IMG[id];const S=ORB_R*2+2,c=document.createElement('canvas'),g=c.getContext('2d'),q=ELEM[el].orb.c,m=S/2;c.width=c.height=S;
  const put=(x,y,h)=>{g.fillStyle=h;g.fillRect(x,y,1,1)};for(let y=0;y<S;y++)for(let x=0;x<S;x++){const d=Math.hypot(x+.5-m,y+.5-m);if(d>ORB_R+1.05)continue;if(d>ORB_R+.05){put(x,y,'#000000');continue}
    const e=Math.hypot(x+.5-m-.3,y+.5-m-.5)-k*.35;put(x,y,q[e<1.1?3:e<2.3?2:e<3.4?1:0])}
  put(m-3,m-2,q[3]);put(m-2,m-3,q[3]);return ORB_IMG[id]=c}
/* on the staff's end: bx, by the top of its shaft (screen px), u one art pixel */
function staffOrb(el,bx,by,u){const E=ELEM[el].orb,on=FJ.on>0,k=on?3:Math.round(1+Math.sin(t*3.2)),S=ORB_R*2+2,x=Math.round(bx/u)*u,y=Math.round(by/u)*u-u,L=E.bits(on),R=L=>{for(const[a,b,c]of L){ctx.fillStyle=E.c[c];ctx.fillRect(x+a*u,y+b*u,u,u)}};
  nesKeep(()=>{ctx.save();ctx.imageSmoothingEnabled=false;R(L.filter(q=>q[3]));ctx.drawImage(orbImg(el,k),x-S/2*u,y-S/2*u,S*u,S*u);R(L.filter(q=>!q[3]));ctx.restore()})}
