/*DEVONLY*/
/* Speed reports (development only; the release build drops this file's code): while the game runs on its hosted page, every PR.every seconds of play
   it saves how it ran (fps, slowest frames, the game's own work and where it goes, as in the timing box) to the page's database (collection "perf"),
   so the speed work is measured on the owner's own machine. Off: PR.on 0, or #noperf in the address. */
const PR={on:1,every:10,sid:Date.now().toString(36)+(performance.now()*1e3%1e4|0).toString(36)/* no Math.random: the game's art draws from a seeded one */,n:0,acc:null,db:null,dbTried:0};
function prState(){const g=typeof gard!=='undefined'&&gard;return{map:g?(g.forest?'forest':g.crag?'crags':'outdoors'):(typeof CRM!=='undefined'&&CRM?'monastery':'castle'),
  tilt:typeof TILT!=='undefined'?+(TILT.k||0).toFixed(2):0,gpuA:typeof TGL!=='undefined'?TGL.gpuA:null,view:typeof cv!=='undefined'?cv.width+'x'+cv.height:'',
  hud:typeof hud!=='undefined'&&hud?hud.width+'x'+hud.height:'',screen:innerWidth+'x'+innerHeight+'@'+devicePixelRatio,crt:typeof RETRO!=='undefined'?RETRO.m+'/'+RETRO.nes:'',
  mites:typeof mites!=='undefined'?mites.length:0,lv:typeof PB!=='undefined'?+PB.lv.toFixed(2):1,gq:typeof GQ!=='undefined'?(GQ.e?1:GQ.e===false?0:-1):-1/* the card's timer: 1 there, 0 not offered */,x:typeof P!=='undefined'?Math.round(P.x):0,y:typeof P!=='undefined'?Math.round(P.y):0}}
/* one second from the fps meter: summed until the report is due */
function prSecond(fps,slow,work,parts,nf){if(!PR.on||document.hidden)return;const st=prState();let A=PR.acc;
  if(A&&(A.st.map!==st.map||(A.st.tilt>.99)!==(st.tilt>.99)))prSend()/* a new place or view: its own report */;A=PR.acc;
  if(!A)A=PR.acc={t0:Date.now(),secs:0,fps:[],slow:0,work:0,frames:0,parts:{},st};
  if(A.worst==null||fps<A.worst.fps){const w={fps,work:+work.toFixed(1),st:prState()};for(const k in parts)w[k.trim()]=+(parts[k]/nf).toFixed(2);A.worst=w}/* the slowest second's own split, so the dips show what caused them */
  if(PFM.wf&&(!A.wf||PFM.wf.ms>A.wf.ms))A.wf=PFM.wf;PFM.wf=null;
  A.secs++;A.fps.push(fps);A.slow=Math.max(A.slow,slow);A.work+=work;A.frames+=nf;for(const k in parts)A.parts[k.trim()]=(A.parts[k.trim()]||0)+parts[k];A.st=st;
  if(A.secs>=PR.every)prSend()}
async function prSend(){const A=PR.acc;PR.acc=null;if(!A||!A.secs)return;const db=await prDb();if(!db)return;
  const f=A.fps.slice().sort((a,b)=>a-b),parts={};for(const k in A.parts)parts[k]=+(A.parts[k]/A.frames).toFixed(2);
  const doc={build:'/*@BUILD@*/',session:PR.sid,at:new Date(A.t0).toISOString(),secs:A.secs,fps:f[f.length>>1],fpsLow:f[0],slowest:Math.round(A.slow),work:+(A.work/A.secs).toFixed(1),parts,worst:A.worst||null,worstFrame:A.wf||null,...A.st};
  try{await db.doc('perf/'+PR.sid+'-'+String(PR.n++).padStart(4,'0')).set(doc)}catch(e){PR.err=String(e)}}
async function prDb(){if(PR.db)return PR.db;try{const h=window['claude'];PR.db=h&&h.use?await h.use('db'):null}catch(e){PR.db=null}if(!PR.db&&++PR.dbTried>=6){PR.on=0;PFM.rec=0}/* not on the hosted page: stop timing */return PR.db}
if(PR.on&&!/(^|[#&])noperf\b/.test(location.hash)&&!navigator.webdriver)PFM.rec=1;else PR.on=0;
/*/DEVONLY*/
