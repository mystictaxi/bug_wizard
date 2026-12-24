// GRASS AND CREATURES: one rule for every creature on every map. Whatever walks in the grass parts it and shoulders it aside, all along its body:
// the spot it stands on, and its spine if it has one (a snake's e.sn, a crawler's e.segs, a long bug's trail). Nothing in the air does.
// Any creature in mites, beetles, cents, foes, ghouls, mounts, the deer or a piece's own foe list (creature-hooks.js) gets it with no line of its own.
// Laid out once a frame into a list per tile, so a clump only looks at what is over it.
const GP={fn:-1,head:new Int32Array(0),used:[],next:[],pt:[],n:0};
/* r: half-width of the parted patch, up/dn: how far it reaches north and south (the clumps in front of a body hide it), br/bk: how near it leans the grass, and how hard */
function gpPoint(x,y,r,up,dn,br,bk){if(x<GP.x0||x>GP.x1||y<GP.y0||y>GP.y1)return;const q=GP.pt[GP.n]||(GP.pt[GP.n]={}),id=GP.n++;q.x=x;q.y=y;q.r=r;q.up=up;q.dn=dn;q.br=br;q.bk=bk;
  const rx=Math.max(r,br),i0=Math.max(0,Math.floor(x-rx)),i1=Math.min(W-1,Math.floor(x+rx)),j0=Math.max(0,Math.floor(y-Math.max(up,br))),j1=Math.min(H-1,Math.floor(y+Math.max(dn,br)));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W,l=GP.next.length;if(!GP.head[k])GP.used.push(k);GP.next.push(GP.head[k],id);GP.head[k]=l+1}}
/* along a line of points, one every half tile or so */
function gpSpine(S,r,dn,br,bk){let lx=1e9,ly=1e9;for(let i=0;i<S.length;i++){const s=S[i];if(s.hidden)continue;const x=s.x??s[0],y=s.y??s[1];if(Math.abs(x-lx)+Math.abs(y-ly)<.6&&i<S.length-1)continue;lx=x;ly=y;gpPoint(x,y,r,.7,dn,br,bk)}}
function gpBody(e,r){if(e.dead||e.fly||(e.z||0)>4/* art px: in the air */||e.st==='die'||e.st==='sunk')return;const w=clamp(r*2+.6,1.15,2.2);gpPoint(e.x,e.y,w,.6,1.9,w*.9,4.2);
  const S=e.sn||e.segs;if(S)gpSpine(S,clamp(r+.7,1.1,1.9),1.8,1.05,4.2)}
function gpBuild(){if(GP.head.length!==N)GP.head=new Int32Array(N);else for(const k of GP.used)GP.head[k]=0;GP.used.length=0;GP.next.length=0;GP.n=0;
  const mx=VW/TS/2+6,my=VH/TS+8/* only what can show: the view and a margin (tilt sees further up the map) */;GP.x0=camX-mx;GP.x1=camX+mx;GP.y0=camY-my;GP.y1=camY+my;
  for(const B of beetles)if(!B.dead)gpPoint(B.x,B.y,1.35*(B.big||1),.7,2.6,1.5,5);/* a beetle shoulders the grass aside like you do */
  for(const m of mites){if(m.dead||m.fly||m.kind==='moth')continue;const big=m.kind==='big'||m.kind==='milli'||m.kind==='slug'||m.kind==='gmilli';
    if(m.tr&&m.tr.length>2&&(m.giant||m.kind==='gmilli'||m.kind==='milli')){const g=m.giant||m.kind==='gmilli',r=g?1.9:1.3,dn=g?2.2:1.8;gpSpine(m.tr,r,dn,big?1.25:1.05,4.2);gpPoint(m.x,m.y,r,.7,dn,big?1.25:1.05,4.2);continue}
    gpPoint(m.x,m.y,big?1.4:1.15,.6,1.9,big?1.25:1.05,4.2)}
  for(const c of cents)if(!c.dead&&c.segs)gpSpine(c.segs,1.3,1.8,1.25,4.2);
  for(const f of foes)gpBody(f,f.r||.35);for(const g of ghouls)gpBody(g,.4);for(const m of mounts)gpBody(m,.7);for(const e of bogFoes())gpBody(e,bogFoeR(e));
  for(const D of gard.deer||[])gpPoint(D.x,D.y,1.3,.6,1.9,1,3.6)}
function gpFirst(x,y){if(GP.fn!==draw.fn||GP.head.length!==N){GP.fn=draw.fn;gpBuild()}const i=Math.floor(x),j=Math.floor(y);return i<0||j<0||i>=W||j>=H?0:GP.head[i+j*W]}
/* how far the clump at (x, y) lies down (0..1) and which way it goes (-1..1) */
function gPart(x,y){let p=0,sg=1;for(let l=gpFirst(x,y);l;l=GP.next[l-1]){const b=GP.pt[GP.next[l]],dx=x-b.x,dy=y-b.y;if(Math.abs(dx)>b.r||dy<-b.up||dy>b.dn)continue;const q=(1-Math.abs(dx)/b.r)*(dy<0?1+dy/b.up:1-dy/b.dn);if(q>p){p=q;sg=dx/(Math.abs(dx)+.25)}}return[p,sg]}
/* the lean the nearest of them gives it: the strongest push alone, so a long body doesn't add up along its length */
function gpPush(x,y){let p=0;for(let l=gpFirst(x,y);l;l=GP.next[l-1]){const b=GP.pt[GP.next[l]],ex=x-b.x;if(Math.abs(ex)>b.br)continue;const d=Math.hypot(ex,(y-b.y)*1.35);if(d<b.br){const v=ex/(Math.abs(ex)+.25)*(b.br-d)*b.bk;if(Math.abs(v)>Math.abs(p))p=v}}return p}
