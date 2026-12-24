/* The frame budget (Gage, Dec 23: "a smart automated system to balance the performance budget", steady 60, never noticeable).
   Every frame the game's own work is timed (fps-meter.js calls pbFrame). Twice a second the dial PB.lv (1 = everything, PB.min = the least)
   is turned: down when the frames run over PB.bud ms or many frames are missed, back up slowly once there's room again. What the dial thins
   is only what is there for the mood (calm forest bugs that leave you be, the far grass), and it goes out by fading at the edge of the dark,
   furthest first, the dearest kinds first: what can hurt you is never thinned. Same on every map, editor maps too; nothing tuned per map. */
const PB={on:1,lv:1,min:.12,bud:13/* ms of the game's own work a frame that leaves room for slow jobs (tfWarm's spare time) */,
  step:.5/* s between turns of the dial */,dn:.12/* the most it drops in one turn */,up:.04/* how much it comes back in a turn with room */,wait:2/* s of room before it comes back */,miss0:.12/* more than this share of frames late (over 21 ms): turn it down */,miss1:.03/* fewer than this: room to bring it back */,
  fade:.45/* s a thinned thing takes to fade out or back in */,near:6.5/* tiles: a calm bug in the torch's light is never thinned (Gage: they faded too soon) */,bugMin:.5/* the share of the calm bugs' cost always kept, even with the dial all the way down */,bugMs:1.5/* ms of calm bugs a frame that are never thinned at all: cheap ones stay */,
  J:[],F:[],t:0,ok:0,kc:{}/* ms each bug kind takes to draw (all its cards), learned while playing */,ka:{},kn:{}/* this frame's: ms and bugs drawn, per kind */};
function pbFrame(ts,jt,dt){if(!PB.on)return;if(typeof state!=='undefined'&&state!=='play'){PB.J.length=0;PB.F.length=0;PB.t=ts;return}
  if(jt<120)PB.J.push(jt)/* a load's stall is not the steady cost */;if(dt>0&&dt<200)PB.F.push(dt);if(ts-PB.t<PB.step*1000)return;PB.t=ts;
  const J=PB.J.sort((a,b)=>a-b),n=J.length;if(n<8){PB.J.length=0;PB.F.length=0;return}const w=J[Math.floor(n*.75)]/* most frames, not the odd slow one */,miss=PB.F.filter(d=>d>21).length/Math.max(1,PB.F.length);PB.J.length=0;PB.F.length=0;PB.w=w;PB.miss=miss;
  /* turned by the frames actually missed, not the work's ms (on his PC a frame ran 60 with 19 ms of it: some of it waits on the graphics card alongside) */
  if(miss>PB.miss0){PB.lv=Math.max(PB.min,PB.lv-Math.min(PB.dn,.02+miss*.25));PB.ok=0}
  else if(miss<PB.miss1){PB.ok+=PB.step;if(PB.ok>=PB.wait)PB.lv=Math.min(1,PB.lv+PB.up)}else PB.ok=0}
/* a calm bug that's only there for the mood: a forest stray that leaves you be till hurt (dust-scouts.js), or one the editor set calm or harmless */
const pbAmb=m=>m.scout&&m.calm&&!m.giant&&!m.nest;
/* which calm bugs in reach are shown this frame: nearest first, each kind counting what its card costs, until the dial's share of their cost is spent.
   A bug past the line fades out (m.pbA) and one back inside it fades in, so nothing pops; a little slack round the line so none flicker at it */
function pbBugs(L){for(const k in PB.kn){if(PB.ka[k]!=null){const v=PB.ka[k]/PB.kn[k],o=PB.kc[k];PB.kc[k]=o==null?v:o*.95+v*.05/* a slow average: one odd frame doesn't swing it */}}PB.ka={};PB.kn={};const A=[];let tot=0;for(const m of L){if(!pbAmb(m)){m.pbT=1;continue}const c=PB.kc[m.kind]||.1;m._pd=Math.hypot(m.x-P.x,m.y-P.y);m._pc=c;tot+=c;A.push(m)}
  if(PB.lv>=1){for(const m of A)m.pbT=1}else{A.sort((a,b)=>a._pd-b._pd);const C=Math.max(PB.bugMs,tot*Math.max(PB.bugMin,PB.lv));let s=0;for(const m of A){s+=m._pc;if(m._pd<PB.near||s<=C)m.pbT=1;else if(s>C*1.15+.05)m.pbT=0}}
  const st=(1/60)/PB.fade;for(const m of L){const a=m.pbA??1,t=m.pbT??1;m.pbA=t>a?Math.min(t,a+st):Math.max(t,a-st)}}
/* a bug card's draw time, added to its kind's for this frame */
function pbCost(k,ms){PB.ka[k]=(PB.ka[k]||0)+ms}
