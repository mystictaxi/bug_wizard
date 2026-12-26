// ---- the shield (src/player/gear.js): a small steel heater with a riveted rim, on his left arm in place of the torch, or on his right in place
// of the sword. At rest on the arm; held out in front of him while that hand's button is down (left hand: the magic button; right hand: the
// sword button). Held out, it meets any blow that comes from in front of him: hurtPlayer (src/combat/damage.js) asks guardStops, giving where
// the blow came from. A small one is stopped; a brute's gets through and shoves him back, and a very big one knocks the shield down for a
// moment; a beam or spit (src.beam) goes straight through; a grab is stopped whatever its size. Behind it he walks slower and can't attack.
piece('wizard_shield',{kind:'char',label:'Wizard with the shield',studio:['wizard_shield'],asPlayer:1,play:'wizard',
  anims:[['idle','Idle'],['walk','Walk'],['block','Shield held out'],['blockwalk','Shield out, walking'],['swing','Sword swing'],['right','In the sword hand'],['rightblock','In the sword hand, held out']],drawnBy:'shieldLayer (src/player/shield.js) over wizPlayer'});
const SHD={arc:.2/* cos of how far off his front a blow can come (about 78 degrees each way) */,slow:.6/* his walk behind it */,gap:.22/* s between two clangs */,v:3.2/* the most a blocked blow pushes him, tiles/s */,shove:.22/* tiles a small attacker is pushed back */,brute:.5,giant:.9/* attackers this broad (radius, tiles) are brutes, and the very big ones */,shine:.55/* steel catches his torch from further off than cloth: how much of the distance counts */,down:.9/* s the shield stays down once it's knocked down */};
/* the hand it's in, as the gear slots count them: 0 right, 1 left, -1 none */const SHDH=()=>STUDIO?STUDIO.subj==='wizard_shield'?/^right/.test(STUDIO.anim)?0:1:-1:BOTH()&&gearOn('shield')?GEAR.worn.indexOf('shield'):-1,SHIELDON=()=>SHDH()>=0;
/* the sword button (Tab, the pad's X, the phone's): is it down (the left mouse is mouse.l) */let swHeld=false;
/* is the button of the hand it's in down */function guardHeld(){const h=SHDH();return h>=0&&!!(h||STUDIO?burnHeld:swHeld||mouse&&mouse.l)}
/* is it held out */
function guardUp(){return guardHeld()&&!(P.put>0)&&!(P.blkDn>t)&&!P.snare&&!P.smoke&&state==='play'&&!(P.swordT>0)&&!P.swPend&&!P.plank&&!P.lad&&!P.grabbed&&!P.gheld&&!P.fly&&!P.eaten&&!P.drop&&!(P.webbed>0)&&!(introT>0)&&!mountRider()}
/* how heavy a blow of d life from src is: 0 small, 1 a brute's, 2 a very big one's */
function guardWeight(src,d){const r=src.giant?SHD.giant:(src.r||(bogFoes().includes(src)?bogFoeR(src):.3))*(src.big||1);return d>=3||r>=SHD.giant?2:d>=2||r>=SHD.brute?1:0}
/* does the shield stop a blow of d life from src {x, y} (no d: a grab): up, and between him and it. Then it clangs and the attacker, if it's small, is pushed off */
function guardStops(src,d){if(!src||src.beam||!guardUp())return false;const dx=src.x-P.x,dy=src.y-P.y,l=Math.hypot(dx,dy);if(l>.02&&(dx*Math.cos(P.aim)+dy*Math.sin(P.aim))/l<SHD.arc)return false;
  const W=d?guardWeight(src,d):0;if(W){/* too heavy: hurtPlayer goes on, and shoves him away from it */sfx('block');tireAdd(TIRE.block[W]);P.blkHv=src;if(W>1)P.blkDn=t+SHD.down;return false}
  if(!P.blk)P.blk={w:P.webbed||0};const a=l>.02?Math.atan2(dy,dx):P.aim;
  if(!(P.blkT>t)){P.blkT=t+SHD.gap;sfx('block');tireAdd(TIRE.block[0]);burst(P.x+Math.cos(a)*.55,P.y-.5+Math.sin(a)*.45,5,'#bcbcbc',3);shake=Math.max(shake,.08);
    if(src.r<.45&&src.vx!=null&&!src.dead){const x=src.x+Math.cos(a)*SHD.shove,y=src.y+Math.sin(a)*SHD.shove;if(!isSolid(Math.floor(x),Math.floor(y))){src.x=x;src.y=y}}}
  return true}
/* once a tick, before he moves: whatever a blocked blow did to him besides the hurt (a throw, a stagger, a clamp) is cut down to a short push back */
function guardTick(){const B=P.blk;if(!B)return;P.blk=null;const v=Math.hypot(P.vx,P.vy);if(v>SHD.v){P.vx*=SHD.v/v;P.vy*=SHD.v/v}P.stagger=Math.min(P.stagger||0,.08);P.hop=0;P.webbed=Math.min(P.webbed||0,B.w)}
// ---- its picture: tones 0-3 of the steel ramp (WZ_RAMP.H), k outline, l/m the leather strap inside. Lit as he is (wizLit)
WZ_RAMP.H=['#26282f','#565a64','#8e929c','#bcbcbc'];
const SHD_ART={front:['kk....k....kk','k3kkkk3kkkk1k','k33333322211k','k31111111110k','k31222322110k','k31223322112k','k31223322110k','k31223322110k','k31223322110k','.k312232112k.','.k312232110k.','..k3122110k..','...k31210k...','....k310k....','.....k1k.....','......k......'],
  turn:['kk...k..kk','k3kkk3kk1k','k33333221k','k31111110k','k31223210k','k31223212k','k31223210k','k31223210k','k31223210k','.k312212k.','.k312210k.','..k3110k..','...k31k...','....kk....'],
  /* facing west: its far corner (the left) stands higher, the ridge and the point lean the way he faces */west:['kk........','k3kkk.....','k33333kkkk','k33333333k','k31111333k','k31321111k','k31322110k','k31322112k','k31322110k','k31322110k','k31322110k','.k3221110k','.k322110k.','..k3210k..','..k310k...','...kk.....'],
  edge:['.kk..','k32k.','k312k','k312k','k312k','k312k','k312k','k312k','k312k','k312k','k31k.','k31k.','.k3k.','.k1k.','..k..']};
/* from inside: the rim, a dark hollow and the strap across it */
for(const k of['front','turn'])SHD_ART[k+'In']=SHD_ART[k].map((r,j)=>r.replace(/[0-3]+/g,q=>q.length<3?q.replace(/./g,'1'):'1'+(j===6?'m':j===7?'l':'0').repeat(q.length-2)+'1'));
/* where it sits for each facing (P.d8): [picture, mirrored, x and y of its middle from his soles in art px, behind him]. At rest on his left arm; held out, before him. For the right arm: shieldAt */
const SHD_REST=[['turn',0,10,-9,1],['turn',0,10,-8,0],['front',0,9,-9,0],['turn',1,4,-9,0],['west',0,-4,-8,0],['edge',1,-11,-9,1],['edge',1,-11,-10,0],['edge',1,-11,-11,1]],
  SHD_OUT=[['edge',0,11,-11,0],['front',0,8,-11,0],['front',0,2,-10,0],['turn',1,-9,-11,0],['edge',1,-11,-11,0],['turnIn',1,-12,-14,1],['frontIn',0,-9,-16,1],['turnIn',0,13,-14,1]];
/* on his right arm it sits as the left one does with him facing the other way, mirrored (the square-on pictures aren't: their light stays put) */
function shieldAt(d8,out,h){const T=out?SHD_OUT:SHD_REST;if(h)return T[d8];const[id,mir,x,y,b]=T[(4-d8)&7];return[id,/^front/.test(id)?mir:1-mir,-x,y,b]}
/* the picture alone in one of his cells, lit by the room; kept with his own */
function shieldCell(d8,out,L,b){const h=SHDH(),k='shield|'+(b?b.map(Math.round):'')+'|'+h+'|'+d8+'|'+(out?1:0)+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=WZ.c.get(k);if(c)return c;const[id,mir,x,y]=shieldAt(d8,out,h),A=SHD_ART[id],w=A[0].length,n=WZ_W*WZ_H,M=new Array(n).fill(''),S=new Uint8Array(n),x0=WZ_OX+x-(w>>1),y0=WZ_FOOT+y-(A.length>>1);
  A.forEach((r,j)=>{for(let i=0;i<w;i++){const q=r[mir?w-1-i:i],o=x0+i+(y0+j)*WZ_W;if(q==='.')continue;if(q==='k')M[o]='K';else if(q==='l'||q==='m'){M[o]='L';S[o]=q==='m'?2:1}else{M[o]='H';S[o]=+q}}});
  c=wizLit({M,S,W:WZ_W,H:WZ_H,ball:b||null/* the torch in his other hand lights it as it lights him */,shine:d8<5?SHD.shine:1},L,0);WZ.c.set(k,c);return c}
/* what wizPlayer draws: the lit cell, whether it goes behind him, and how far it's knocked back toward him by a blow just stopped (art px) */
function shieldLayer(d8,L,b){if(!SHIELDON())return null;const out=guardUp(),hit=out&&P.blkT>t+SHD.gap-.09?1:0,a=P.aim||0;return{c:shieldCell(d8,out,L,b),behind:shieldAt(d8,out,SHDH())[4],kx:hit?-Math.round(Math.cos(a)*2):0,ky:hit?-Math.round(Math.sin(a)*2):0}}
