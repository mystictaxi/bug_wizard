// MONSTER EDITS: a finished creature with its life, damage, speed or colours changed, without touching its code. Made in the monster arena (its Edit
// buttons, src/modes/arena.js) and kept in this browser; on the hosted page also in the page's database (collection "monsters"), so they
// follow the owner from one computer to another and can be read back into data/creatures.json when they are to be the game's own.
//   MON.edits[id]  what a creature of the game (ARN_KINDS id) is now, on every map     MON.vars  variants: the same with an id, a name and a base
//   MONK[id].knobs  a creature with numbers of its own to set (a boss's stages, each attack's harm): they are its stats' own names, read from e.D, and an edit's k holds those
//   that were changed. Such a creature has no single damage.
//   an edit: {hp, dmg, sp (1 its own speed), col:{drawn colour: worn colour}, wan (creatures/wander.js), k:{stat: number}}; the homunculus's is a whole prototype def without its picture
// A creature is dressed once, as it comes into the map (monDress): e.mon. Its speed is taken from how far it moved that frame (monPre, monPost), so
// everything it does is quicker or slower, whatever its own code; its damage in hurtPlayer (monDmg); its colours as it is lit (monRamp, by L.sw).
const MON={edits:{},vars:[],at:0},MON_SP=[.5,1.8];
/* what can be edited: its own life and damage (0: it never hurts him), and for those drawn from a colour ramp the ramp and a picture for the panel:
   pic(v 0-4, mirrored, step 0-3, L) -> [canvas, its middle's column, its ground row] */
/* what can be set on a dragon: [its stat, what it is called, least, most, step, how it is written], under headings */
const monOf=v=>v?v+' of '+P.max:'none',MON_DRAGON=[
  ['When it lands',[['FLEE','Hits before it first flies',1,40,1,v=>v+' hits'],['WINDOW','Wings stay down',1,20,.5,v=>v+' s'],['CHILL','Frost to freeze a wing',1,60,1,v=>v+' hits'],['ICE','A wing stays frozen',1,20,.5,v=>v+' s'],['HOWL','Roars when a wing freezes',0,6,.1,v=>v+' s'],['CRACKS','Hits before it shakes free',1,40,1,v=>v+' hits']]],
  ['Breaking the wings',[['WING','Hits to break a wing, in all',2,150,1,v=>v+' hits'],['WLIFE','Life a broken wing costs it',0,.5,.05,v=>Math.round(v*100)+'%'],['THAW','Before frost starts to melt',0,20,.5,v=>v+' s'],['MELT','Frost melts off',0,5,.1,v=>v+' a second']]],
  ['In the air',[['LEGS','Attacks each flight',1,6,1,v=>v],['BEATS_L','Landing: wing beats',1,6,1,v=>v],['BEATS_I','More of them in its entrance',0,4,1,v=>v],['BALL_V','Fireball speed',2,18,.5,v=>v+' tiles/s'],['LOAD','Warning before each',.1,2,.1,v=>v+' s'],['FANS','Fan: how many',1,12,1,v=>v],['FAN_H','Fan: how far off',11,24,.5,v=>v+' tiles'],['FAN_N','Fan: balls',3,15,1,v=>v],['FAN_V','Fan: speed',2,18,.5,v=>v+' tiles/s'],['FAN_T','Fan: time between',.2,2,.05,v=>v+' s'],['RINGS','Ring: how many',1,8,1,v=>v],['RING_T','Ring: time between',.3,3,.05,v=>v+' s'],['RING_G','Ring: how far apart',0,14,.5,v=>v+' tiles'],['RING_N','Ring: balls',8,40,1,v=>v],['RING_V','Ring: speed',1,14,.2,v=>v+' tiles/s'],['RING_W','Ring: warning',.4,3,.05,v=>v+' s']]],
  ['Its head',[['STUN','Frozen, it lies stunned',1,20,.5,v=>v+' s'],['CHILL_F','Frost to freeze its head',1,120,1,v=>v+' hits']]],
  ['Your damage to it',[['FACE','Hits to the head',1,6,.5,v=>v+'\u00d7'],['HIDE','Hits anywhere else',0,1,.01,v=>Math.round(v*100)+'%']]],
  ['Its damage to you',[['BITE','Bite'],['LUNGE','Lunge'],['SLASH','Claws'],['WHIPD','Tail whip'],['WDMG','Wings'],['SHOT','A fireball'],['BURN','Arc of fire'],['SKY','Fire from the sky'],['CRUSH','Landing on you']].map(k=>[...k,0,12,.5,monOf])]];
const MONK={
  slick:{hp:()=>CR.mites.mite.hp,dmg:1},big:{hp:()=>CR.mites.big.hp,dmg:1},milli:{hp:()=>CR.mites.milli.hp,dmg:1},gmilli:{hp:()=>GMIL.HP,dmg:2},helm:{hp:()=>CR.mites.helm.hp,dmg:1},pill:{hp:()=>4,dmg:1},
  slug:{hp:()=>CR.mites.slug.hp,dmg:1},moth:{hp:()=>CR.mites.moth.hp,dmg:1},ghop:{hp:()=>GHOP.KID>=1?1:GHOP.HP,dmg:0},sticky:{hp:()=>CR.mites.sticky.hp,dmg:1},acid:{hp:()=>CR.mites.acid.hp,dmg:1},ram:{hp:()=>CR.mites.ram.hp,dmg:1},
  ghoul:{hp:()=>GH_HP,dmg:1,ramp:()=>GHOUL.ramp,pic:(v,mir,q,L)=>{const vi=v===2||v===1||v===3?2:v===4?1:0,c=ghoulArt(vi,L.base,0,0,0,0,L.sw);return[c,GHOUL.cx,GHOUL.H,vi===2&&mir]}},
  dfly:{hp:()=>DF.HP,dmg:1,ramp:()=>DF_RAMP,pic:(v,mir,q,L)=>[dflyArt(v,mir,DF_BEAT[q],0,L),20,36]},
  ebat:{hp:()=>EB.HP,dmg:1,ramp:()=>EB_RAMP,pic:(v,mir,q,L)=>[ebatArt(v,mir,q%3,0,0,L),40,46]},
  sala:{hp:()=>SL.HP,dmg:1,ramp:()=>SL_RAMP,pic:(v,mir,q,L)=>[salArt(v,mir,'',q,1,L),34,50]},
  dragon:{hp:()=>CR.dragon.HP,dmg:0,knobs:MON_DRAGON,stats:()=>CR.dragon,ramp:()=>DRAGONS.dragon.ramp,u:.5,pic:(v,mir,q,L)=>{const[c,x,y]=drgWhole(DRAGONS.dragon,v,mir,{ft:drgTread(q)},L);return[c,x,y+20]}},
  roll:{hp:()=>RL.HP,dmg:1,ramp:()=>RL_RAMP,pic:(v,mir,q,L)=>[rolArt(v,mir,'open',0,L),RL_OX,RL_OY]}};
/* its numbers as [heading, [knob, ...]], and one of them by its name */
const monKnobs=id=>MONK[id]&&MONK[id].knobs||[],monKnob=(id,k)=>monKnobs(id).flatMap(g=>g[1]).find(q=>q[0]===k);
function monKRead(o,id){const k={};if(o&&typeof o==='object')for(const[n,,a,b]of monKnobs(id).flatMap(g=>g[1]))if(Object.hasOwn(o,n)&&isFinite(+o[n])&&+o[n]!==MONK[id].stats()[n])k[n]=clamp(+o[n],a,b);return k}
const monOwn=id=>({hp:MONK[id].hp(),dmg:MONK[id].dmg,sp:1,col:{},wan:null/* its kind's own way */,k:{}});
/* which of them a creature in the map is */
function monId(e){return e.mid||(e.kind==='dfly'?(e.bat?'ebat':'dfly'):e.kind==='sala'||e.kind==='roll'||DRAGONS[e.kind]?e.kind:!e.kind&&ghouls.includes(e)?'ghoul':null)}
/* put an edit on one (v: a variant's, else what its kind is now): once only */
function monDress(e,v){if(e.mon!==undefined||e.def)return;const id=v?v.base:monId(e),ed=v||id&&MON.edits[id];if(!ed||!MONK[id]){e.mon=null;return}
  const B=monOwn(id),k=ed.hp/B.hp;e.hp*=k;if(e.max)e.max*=k;e.mon={kd:B.dmg?ed.dmg/B.dmg:1,ks:ed.sp,sw:monSwap(ed.col),wan:ed.wan,kh:k,va:v?1:0};if(MONK[id].knobs)e.D={...(e.D0||(e.D0=e.D)),...ed.k}}
/* its kind was changed or put back while some of them are about: they are that now, as hurt as they were */
function monRedress(id){monAll(e=>{if(e.def||e.mon===undefined||e.mon&&e.mon.va||monId(e)!==id)return;const k=e.mon?e.mon.kh:1;e.hp/=k;if(e.max)e.max/=k;if(e.D0)e.D=e.D0;delete e.mon;monDress(e)})}
function monAll(f){for(const m of mites)f(m);for(const g of ghouls)f(g);for(const e of bogFoes())f(e)}
function monPre(){monAll(e=>{if(e.mon===undefined)monDress(e);if(e.mon&&e.mon.ks!==1){e._mx=e.x;e._my=e.y}})}
function monPost(){monAll(e=>{if(!e.mon||e.mon.ks===1||e._mx==null||e.st==='hold')return;const k=e.mon.ks,x=e._mx+(e.x-e._mx)*k,y=e._my+(e.y-e._my)*k;e._mx=null;if(k<1||!isSolid(Math.floor(x),Math.floor(y))){e.x=x;e.y=y}})}
const monDmg=(e,d)=>e&&e.mon?d*e.mon.kd:d;
// ---- colours: a drawn colour (a ramp's lit step) worn as another, with its own shadow; black lines and eyes stay
const MON_BLACK='#000000',MON_PAL=[MON_BLACK,...PR_PAL.map(p=>p[0])]/* what it can be changed to: solid black as the bugs are, or the game's own */,MON_SW=new Map();
function monSwap(col){const k=Object.keys(col||{}).sort().map(a=>a+col[a]).join();if(!k)return null;let s=MON_SW.get(k);if(!s){s={k,m:{},c:new WeakMap()};for(const a in col){const h=col[a],r=q=>parseInt(h.slice(q,q+2),16)*.55,d=protoNear(r(1),r(3),r(5),h);s.m[a]=h===MON_BLACK?[h,h,h,h]:['#0a0a14',d[0],h,h]}MON_SW.set(k,s)}return s}
function monRamp(R,sw){if(!sw)return R;let q=sw.c.get(R);if(!q){q={};for(const m in R)q[m]=sw.m[R[m][2]]||R[m];sw.c.set(R,q)}return q}
const monSw=e=>e.mon?e.mon.sw:e.def?monSwap(e.def.col):null;
const monCols=L=>[...new Set(L.flatMap(R=>Object.values(R).map(r=>r[2])))];
// ---- read back in: only what an edit has, each in its range
const MON_HP=[.5,5000],MON_DMG=[0,8];
function monCol(o){const c={};if(o&&typeof o==='object')for(const a in o)if(/^#[0-9a-f]{6}$/.test(a)&&MON_PAL.includes(o[a]))c[a]=o[a];return c}
function monRead(o,id){const B=monOwn(id),n=(v,[a,b],f)=>v!=null&&isFinite(+v)?clamp(+v,a,b):f;return{hp:n(o.hp,MON_HP,B.hp),dmg:n(o.dmg,MON_DMG,B.dmg),sp:n(o.sp,MON_SP,1),col:monCol(o.col),wan:wanRead(o.wan),k:monKRead(o.k,id)}}
function monReadVar(o){return o&&Object.hasOwn(MONK,o.base)&&/^[a-z0-9]+$/.test(o.id)?{...monRead(o,o.base),id:o.id,base:o.base,name:String(o.name||'Variant').slice(0,40)}:null}
/* the homunculus as it was made, and what of it an edit may change */
const HOMUN0=JSON.parse(JSON.stringify(HOMUN)),HOMUN_ED=['hp','dmg','sp','tall','beh','pack','limbs','balls','spit','big','sheet','col','snake','way','atk','wan'];
function monHomun(o){const q=o&&arenaRead({...HOMUN0,...o,img:HOMUN0.img}),d=q||HOMUN0;for(const k of HOMUN_ED)HOMUN[k]=d[k]}
function monTake(o){if(!o||typeof o!=='object')return;MON.at=+o.at||0;MON.edits={};for(const id in o.edits||{})if(id==='homun')MON.edits.homun=o.edits.homun;else if(Object.hasOwn(MONK,id))MON.edits[id]=monRead(o.edits[id],id);
  MON.vars=(Array.isArray(o.vars)?o.vars:[]).map(monReadVar).filter(Boolean);monHomun(MON.edits.homun)}
// ---- kept: in this browser, and with the hosted page; whichever is newer is the one used
let monDbP=null;
function monDb(){return monDbP||(monDbP=(async()=>{try{const h=window['claude'];return h&&h.use?await h.use('db'):null}catch(e){return null}})())}
const monPlain=()=>JSON.parse(JSON.stringify({at:MON.at,edits:MON.edits,vars:MON.vars,gone:MON.gone}));
/* what was deleted on purpose, so a merge with another device's copy does not bring it back */
MON.gone=[];MON.ready=null;
const monGone=k=>{if(!MON.gone.includes(k))MON.gone.push(k)};
/* the other copies (this browser, the hosted page) folded in: nothing saved there is lost to a copy that was older or hadn't loaded */
function monMerge(o){if(!o||typeof o!=='object')return;const gone=new Set([...MON.gone,...(Array.isArray(o.gone)?o.gone:[])]);MON.gone=[...gone];
  for(const id in o.edits||{})if(!gone.has('e:'+id)&&!(id in MON.edits)){if(id==='homun')MON.edits.homun=o.edits.homun;else if(Object.hasOwn(MONK,id))MON.edits[id]=monRead(o.edits[id],id)}
  const have=new Set(MON.vars.map(v=>v.id));for(const v of Array.isArray(o.vars)?o.vars:[]){if(!v||have.has(v.id)||gone.has('v:'+v.id))continue;const r=monReadVar(v);if(r)MON.vars.push(r)}}
async function monSave(){if(!MON.done){const mine=monPlain();await monLoad();/* changes made while it was still loading win */for(const id in mine.edits)MON.edits[id]=id==='homun'?mine.edits[id]:monRead(mine.edits[id],id);for(const v of mine.vars){const r=monReadVar(v),i=MON.vars.findIndex(x=>x.id===v.id);if(r)i<0?MON.vars.push(r):MON.vars[i]=r}}MON.at=Date.now();const o=monPlain();let ok=await edsPut('meta','monsters',o).then(()=>1).catch(()=>0);const page=monDb().then(db=>db?db.doc('monsters/saved').set(o).then(()=>1):0).catch(()=>0);return!!(ok||await page)}
/* once: reads both copies, takes the newer as the base, and folds the other in */
function monLoad(){return MON.ready||(MON.ready=(async()=>{let L=null,C=null;try{L=await edsGet('meta','monsters')}catch(e){}
  try{const db=await monDb();if(db){const s=await db.doc('monsters/saved').get();C=s.exists&&s.data()}}catch(e){}
  const L0=L&&typeof L==='object'?L:null,C0=C&&typeof C==='object'?C:null,top=L0&&C0?((+C0.at||0)>(+L0.at||0)?C0:L0):L0||C0,rest=top===L0?C0:L0;
  if(top){monTake(top);monMerge(rest);MON.gone=[...new Set([...(Array.isArray(top.gone)?top.gone:[]),...MON.gone])]}
  if(top&&rest&&(MON.vars.length||Object.keys(MON.edits).length))edsPut('meta','monsters',monPlain()).catch(()=>{});MON.done=1})())}
