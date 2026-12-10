// ---------- the cart (#cart): your supplies ride in a handcart you push. Bank loot, buy upgrades, build bombs, refill at it ----------
// Walk into its handles from behind to take hold; any action or a moment standing still lets go. Pushing is slower than walking.
// Upgrades are permanent (localStorage bw_up); banked loot and cleared zones survive a death but not a reload (no save system yet).
const NOCART=1,CHOKES_ON=0;/* the cart and the nest doors' rubble are off for now (design bible: Camp): you camp by the entrance, and death wakes you there */let SUPOFF=true;let CARTM=false,CART=null,UP={},cartMenuOn=false;
const CART_SPEED=.7,CARRY=30,CART_DH=1.05,CART_FOOT=.375,CART_REACH=.95,CART_STACK=5;
const CART_COST={armor:[[36,0],[75,5],[120,15]],flame:[[15,10],[30,20],[60,30]],cart:[30,15],bomb:3};let LOOTT={};const lt=(k,v)=>{LOOTT[k]=(LOOTT[k]||0)+v};
const CDIR=[[1,0],[0,1],[-1,0],[0,-1]],UP0={armor:0,reach:0,width:0,dmg:0,cart:0,mask:0};
function upLoad(){UP={...UP0};if(window.BOTWATCH)return;try{Object.assign(UP,JSON.parse(localStorage.getItem('bw_up')||'{}'))}catch(e){}if(/(^|[#&])wipe\b/.test(location.hash)||window.WIPEUP){UP={...UP0};upSave()}}
function upSave(){if(window.BOTWATCH)return;try{localStorage.setItem('bw_up',JSON.stringify(UP))}catch(e){}}
function upApply(){P.amax=4+2*UP.armor;P.fR=UP.reach?7:3;P.fW=UP.width?8:3;P.flame=UP.dmg?8:3}
const cartF=a=>((Math.round(a/(Math.PI/2))%4)+4)%4,cartD8=a=>((Math.round(a/(Math.PI/4))%8)+8)%8,cartFof=d=>d&1?4:d>>1,cartHv=d=>[Math.cos(d*Math.PI/4),Math.sin(d*Math.PI/4)],
  /* where you stand holding it: behind the handles, your feet (drawn CART_FOOT below you) on its line *//* pushing it away from us you stand right at its back, so its bed overlaps your legs */cartDH=d=>d===2?.8:d===1||d===3?.85:d===5||d===7?.95:CART_DH,
  /* the grips: where your hands are (6 px ahead of you), but never inside the bed */cartGD=d=>Math.max(cartDH(d)*16-6,10.5),
  cartHand=c=>{const d=c.d??c.f*2,[hx,hy]=cartHv(d),k=cartDH(d);return[c.x-hx*k,c.y-hy*k*(d&1?CART_SQ:1)-CART_FOOT]}/* turned, the cart's depth is drawn squashed (CART_SQ): you stand where its drawn handles are */,carryN=()=>P.carry?P.carry.c+P.carry.s:0;
function cartBox(x,y,f){if(f===4)return[x-.4,y-.4,x+.4,y+.4];/* turned: .8 square, so it isn't jammed edge to edge in a one-tile run */const ns=f&1,hl=ns?.56:.66,hw=ns?.4:.34;return ns?[x-hw,y-hl,x+hw,y+hl]:[x-hl,y-hw,x+hl,y+hw]}
function cartFits(x,y,f){const[x0,y0,x1,y1]=cartBox(x,y,f);for(let yy=Math.floor(y0);yy<=Math.floor(y1);yy++)for(let xx=Math.floor(x0);xx<=Math.floor(x1);xx++){if(xx<1||yy<1||xx>=W-1||yy>=H-1||isSolid(xx,yy))return false;const k=xx+yy*W;if(CHOKE&&CHOKE[k])return false;if((lvl&&lvl[k])||(stair&&stair[k])||(pit&&pit[k])||(water&&water[k]))return false}return true}
function cartDist(x,y){const c=CART;if(!c)return 1e9;const[x0,y0,x1,y1]=cartBox(c.x,c.y,c.f);return Math.hypot(Math.max(x0-x,0,x-x1),Math.max(y0-y,0,y-y1))}
const cartNear=()=>CARTM&&CART&&CART.state==='ok'&&cartDist(P.x,P.y)<CART_REACH&&state==='play';
// a spot for the cart: the nearest floor around (x,y) where it fits, facing f
function cartSpot(x,y,f){for(let r=0;r<10;r+=.5)for(let q=0;q<Math.max(1,r*8);q++){const a=q/Math.max(1,r*8)*6.283,cx=Math.floor(x+Math.cos(a)*r)+.5,cy=Math.floor(y+Math.sin(a)*r)+.5;if(cartFits(cx,cy,f))return[cx,cy]}return[x,y]}
