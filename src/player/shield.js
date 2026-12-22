// ---- the shield (the left hand's other gear, in place of the torch: src/player/gear.js): a small steel heater with a riveted rim, on his
// left arm at rest, held out in front of him while the magic button is down (right mouse, Q, the pad's Y, the phone's button). Held out, it
// stops any blow that comes from in front of him: hurtPlayer (src/combat/damage.js) asks guardStops, giving where the blow came from. He
// walks slower behind it and doesn't swing by himself; a swing by hand drops it for as long as the swing lasts. No torch: no light, no fire.
piece('wizard_shield',{kind:'char',label:'Wizard with the shield',studio:['wizard_shield'],asPlayer:1,play:'wizard',
  anims:[['idle','Idle'],['walk','Walk'],['block','Shield held out'],['blockwalk','Shield out, walking'],['swing','Sword swing']],drawnBy:'shieldLayer (src/player/shield.js) over wizPlayer'});
const SHD={arc:.2/* cos of how far off his front a blow can come (about 78 degrees each way) */,slow:.6/* his walk behind it */,gap:.22/* s between two clangs */,v:3.2/* the most a blocked blow pushes him, tiles/s */,shove:.22/* tiles a small attacker is pushed back */};
/* is it on his arm */const SHIELDON=()=>STUDIO?STUDIO.subj==='wizard_shield':BOTH()&&gearOn('shield');
/* is it held out */
function guardUp(){return burnHeld&&SHIELDON()&&state==='play'&&!(P.swordT>0)&&!P.swPend&&!P.plank&&!P.lad&&!P.grabbed&&!P.gheld&&!P.fly&&!P.eaten&&!P.cocoon&&!P.drop&&!(P.webbed>0)&&!(introT>0)&&!mountRider()}
/* does the shield stop a blow from src {x, y}: up, and between him and it. Then it clangs and the attacker, if it's small, is pushed off */
function guardStops(src){if(!src||!guardUp())return false;const dx=src.x-P.x,dy=src.y-P.y,l=Math.hypot(dx,dy);if(l>.02&&(dx*Math.cos(P.aim)+dy*Math.sin(P.aim))/l<SHD.arc)return false;
  if(!P.blk)P.blk={w:P.webbed||0};const a=l>.02?Math.atan2(dy,dx):P.aim;
  if(!(P.blkT>t)){P.blkT=t+SHD.gap;sfx('clang');burst(P.x+Math.cos(a)*.55,P.y-.5+Math.sin(a)*.45,5,'#bcbcbc',3);shake=Math.max(shake,.08);
    if(src.r<.45&&src.vx!=null&&!src.dead){const x=src.x+Math.cos(a)*SHD.shove,y=src.y+Math.sin(a)*SHD.shove;if(!isSolid(Math.floor(x),Math.floor(y))){src.x=x;src.y=y}}}
  return true}
/* once a tick, before he moves: whatever a blocked blow did to him besides the hurt (a throw, a stagger, a clamp) is cut down to a short push back */
function guardTick(){const B=P.blk;if(!B)return;P.blk=null;const v=Math.hypot(P.vx,P.vy);if(v>SHD.v){P.vx*=SHD.v/v;P.vy*=SHD.v/v}P.stagger=Math.min(P.stagger||0,.08);P.hop=0;P.webbed=Math.min(P.webbed||0,B.w)}
// ---- its picture: tones 0-3 of the steel ramp (WZ_RAMP.H), k outline, l/m the leather strap inside. Lit as he is (wizLit)
WZ_RAMP.H=['#26282f','#565a64','#8e929c','#bcbcbc'];
const SHD_ART={front:['kk....k....kk','k3kkkk3kkkk1k','k33333322211k','k31111111110k','k31222322110k','k31223322112k','k31223322110k','k31223322110k','k31223322110k','.k312232112k.','.k312232110k.','..k3122110k..','...k31210k...','....k310k....','.....k1k.....','......k......'],
  /* turned to the lower left of the screen: its far corner (the left) stands higher, the ridge and the point lean the way it faces; mirrored for the lower right */
  turn:['kk........','k3kkk.....','k33333kkkk','k33333333k','k31111333k','k31321111k','k31322110k','k31322112k','k31322110k','k31322110k','k31322110k','.k3221110k','.k322110k.','..k3210k..','..k310k...','...kk.....'],
  /* turned to the upper left, seen from inside: the far corner is the right one */
  away:['.......kk','...k.kk3k','.kk3k333k','k3333320k','k3111110k','k3132210k','k3132212k','k3132210k','k3132210k','k3132210k','k3132210k','.k31210k.','.k3120k..','..k310k..','...k1k...','....k....'],
  edge:['.kk..','k32k.','k312k','k312k','k312k','k312k','k312k','k312k','k312k','k312k','k31k.','k31k.','.k3k.','.k1k.','..k..']};
/* from inside: the rim, a dark hollow and the strap across it */
for(const k of['front','away'])SHD_ART[k+'In']=SHD_ART[k].map((r,j)=>r.replace(/[0-3]+/g,q=>q.length<3?q.replace(/./g,'1'):'1'+(j===6?'m':j===7?'l':'0').repeat(q.length-2)+'1'));
/* where it sits for each facing (P.d8): [picture, mirrored, x and y of its middle from his soles in art px, behind him]. At rest on his left arm; held out, before him */
const SHD_REST=[['turn',1,10,-9,1],['turn',1,10,-8,0],['front',0,9,-9,0],['turn',0,4,-9,0],['turn',0,-4,-8,0],['turn',0,-7,-9,0],['edge',1,-11,-10,0],['edge',1,-11,-11,1]],
  SHD_OUT=[['edge',0,11,-11,0],['turn',1,8,-11,0],['front',0,2,-10,0],['turn',0,-8,-11,0],['edge',1,-11,-11,0],['awayIn',0,-12,-14,1],['frontIn',0,-9,-16,1],['awayIn',1,13,-14,1]];
/* the picture alone in one of his cells, lit by the room; kept with his own */
function shieldCell(d8,out,L){const k='shield|'+d8+'|'+(out?1:0)+'|'+L.base+'|'+L.rx+'|'+L.ry+'|'+L.warm;let c=WZ.c.get(k);if(c)return c;const[id,mir,x,y]=(out?SHD_OUT:SHD_REST)[d8],A=SHD_ART[id],w=A[0].length,n=WZ_W*WZ_H,M=new Array(n).fill(''),S=new Uint8Array(n),x0=WZ_OX+x-(w>>1),y0=WZ_FOOT+y-(A.length>>1);
  A.forEach((r,j)=>{for(let i=0;i<w;i++){const q=r[mir?w-1-i:i],o=x0+i+(y0+j)*WZ_W;if(q==='.')continue;if(q==='k')M[o]='K';else if(q==='l'||q==='m'){M[o]='L';S[o]=q==='m'?2:1}else{M[o]='H';S[o]=+q}}});
  c=wizLit({M,S,W:WZ_W,H:WZ_H,ball:null},L,0);WZ.c.set(k,c);return c}
/* what wizPlayer draws: the lit cell, whether it goes behind him, and how far it's knocked back toward him by a blow just stopped (art px) */
function shieldLayer(d8,L){if(!SHIELDON())return null;const out=guardUp(),hit=out&&P.blkT>t+SHD.gap-.09?1:0,a=P.aim||0;return{c:shieldCell(d8,out,L),behind:(out?SHD_OUT:SHD_REST)[d8][4],kx:hit?-Math.round(Math.cos(a)*2):0,ky:hit?-Math.round(Math.sin(a)*2):0}}
