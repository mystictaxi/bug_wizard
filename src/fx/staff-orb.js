// THE STAFF'S HEAD. What he carries is a short staff that holds one core stone (GEAR.core, src/player/gear.js). A crystal ball sits on its end, glowing from inside in that core's
// colours, with the element's own bits round it (ELEM's orb.bits); with the fire core the ball is on fire (wizFlame, flame-stream.js). His shots leave from its middle.
const ORB_R=3/* art px; one more is its black outline */,ORB_IMG={},ORB_FIRE=['#8a1c08','#e04a10','#ffa028','#ffe89a'],orbCols=el=>el==='fire'?ORB_FIRE:ELEM[el].orb.c;
/* the ball in one of four beats of its glow: brightest in the middle, darker toward the rim, a glint up on its left */
function orbImg(el,k){const id=el+k;if(ORB_IMG[id])return ORB_IMG[id];const S=ORB_R*2+2,c=document.createElement('canvas'),g=c.getContext('2d'),q=orbCols(el),m=S/2;c.width=c.height=S;
  const put=(x,y,h)=>{g.fillStyle=h;g.fillRect(x,y,1,1)};for(let y=0;y<S;y++)for(let x=0;x<S;x++){const d=Math.hypot(x+.5-m,y+.5-m);if(d>ORB_R+1.05)continue;if(d>ORB_R+.05){if(el!=='fire')put(x,y,'#000000')/* on fire, the flames are its edge */;continue}
    const e=Math.hypot(x+.5-m-.3,y+.5-m-.5)-k*.25;put(x,y,q[e<.75?3:e<1.6?2:e<2.5?1:0])}
  put(m-2,m-2,q[3]);return ORB_IMG[id]=c}
/* the ball itself, its middle at x, y; u one art pixel */
function staffBall(el,x,y,u){const S=ORB_R*2+2,im=orbImg(el,FJ.on>0?3:Math.round(1+Math.sin(t*3.2)));nesKeep(()=>{ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(im,x-S/2*u,y-S/2*u,S*u,S*u);ctx.restore()})}
/* with its element's bits, on the staff's end: bx, by the top of its shaft (screen px) */
function staffOrb(el,bx,by,u){const E=ELEM[el].orb,x=Math.round(bx/u)*u,y=Math.round(by/u)*u-u,L=E.bits(FJ.on>0),R=b=>nesKeep(()=>{for(const q of L)if(!!q[3]===b){ctx.fillStyle=E.c[q[2]];ctx.fillRect(x+q[0]*u,y+q[1]*u,u,u)}});R(true);staffBall(el,x,y,u);R(false)}
