// Measures every character, creature and object in the studio, in art pixels (16 a tile; the player is 31 tall), and compares
// them with the last approved sizes in tools/check/sizes.json.
//   node tools/check/sizes.js            report: new subjects and any whose size changed (exit 1 if any)
//   node tools/check/sizes.js --accept   write the current sizes as approved (after the owner has seen the beside-player sheet)
//   node tools/check/sizes.js --all      print every subject's size
// How: each subject is drawn twice, paused, on two different plain backgrounds; the pixels that stay the same are the subject
// (shadows and anything see-through drop out). The player the studio stands beside a creature is left out. Facing 90 (towards the viewer), first frame of its default action.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..'),base=path.join(__dirname,'sizes.json'),arg=process.argv.slice(2);
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');{const tail='resize();requestAnimationFrame(frame);',i=html.lastIndexOf(tail);html=html.slice(0,i)+'window.EV=s=>eval(s);{const o=studioSubject;studioSubject=function(...a){__seed();return o.apply(this,a)}}/* the same random numbers for a subject whatever stage was built before it */'+html.slice(i)}
const subs=JSON.parse(html.match(/^const STUDIO_SUBJECTS=(\{.*?\});$/m)[1]);
const KINDS=new Set(['char','small','big','furn','col','bones','crate','cart']);
const INIT=`(()=>{window.AudioContext=window.webkitAudioContext=undefined;/* no sound: its clock is real time (the bog's rain draws random numbers by it) */const OI=window.Image;window.__pend=0;window.Image=function(...a){const i=new OI(...a);window.__pend++;const d=()=>window.__pend--;i.addEventListener('load',d);i.addEventListener('error',d);return i};/* images (sprite sheets) count down as they load: wait for none pending before the first frame, or a frame may draw a creature before its sheet is ready */
let s=12345;window.__seed=()=>{s=12345};Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
let T=1000;performance.now=()=>T;Date.now=()=>1.7e12+T;let q=[];window.requestAnimationFrame=f=>{q.push(f);return q.length};window.cancelAnimationFrame=()=>{};
const rq=[];window.setTimeout=(f,ms,...a)=>{const due=T+(ms||0);const tick=()=>{if(T>=due)f(...a);else rq.push(tick)};rq.push(tick);return 0};window.setInterval=()=>0;
window.__step=n=>{for(let i=0;i<n;i++){T+=1000/60;const r=rq.splice(0);for(const f of r)f();const a=q;q=[];for(const f of a)f(T)}}})();`;
// in the page: draw with background A, then B, and box the pixels that match
const MEASURE=`(()=>{const me=STUDIO.subj==='player'||STUDIO.subj==='pigplayer';const c=document.getElementById('c'),g=c.getContext('2d'),shot=col=>{STUDIO.bgCol=col;window.__step(1);return g.getImageData(0,0,c.width,c.height).data};
  STUDIO.pause=true;const a=shot('#ff00ff'),b=shot('#00ff00'),w=c.width,h=c.height,k=w/VW,u=TS/16*k,qx=X(P.x)*k,qy=Y(P.y)*k;let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!me&&Math.abs(x-qx)<20*u&&y>qy-36*u&&y<qy+10*u)continue;/* the player, whom the studio stands beside the subject */if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  const px=TS/16*c.width/VW;return x1<0?null:{w:Math.round((x1-x0+1)/px),h:Math.round((y1-y0+1)/px)}})()`;
(async()=>{
  const b=await chromium.launch(),keys=Object.keys(subs).filter(k=>KINDS.has(subs[k][1])),got={},J=+(process.env.J||4);
  const one=async k=>{const p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
    await p.addInitScript(INIT);await p.route('http://game.local/**',r=>r.fulfill({contentType:'text/html',body:html}));
    try{await p.goto(`http://game.local/#studio&subj=${k}&ang=90&nocrt${k==="player"?"":"&exterminator"}`);await p.waitForFunction(()=>window.__pend===0);await p.evaluate(()=>{window.EV('RETRO.m=0;RETRO.nes=0');window.__step(30)});got[k]=await p.evaluate(s=>window.EV(s),MEASURE)}
    catch(e){got[k]={err:e.message.split('\n')[0]}}await p.close()};
  const q=[...keys];await Promise.all([...Array(J)].map(async()=>{while(q.length)await one(q.shift())}));await b.close();
  const cur=Object.fromEntries(keys.map(k=>[k,got[k]]));
  if(arg.includes('--accept')){fs.writeFileSync(base,JSON.stringify(cur,null,0).replace(/\},"/g,'},\n"')+'\n');console.log('sizes: wrote',keys.length,'approved sizes');return}
  const old=fs.existsSync(base)?JSON.parse(fs.readFileSync(base,'utf8')):{},pl=cur.player,bad=[];
  const fmt=(k,s)=>s&&s.h?`${k} ${s.w}x${s.h} art px (${(s.h/(pl&&pl.h||31)).toFixed(2)} x the player's height)`:`${k} ${JSON.stringify(s)}`;
  for(const k of keys){const s=cur[k],o=old[k],had=k in old;if(arg.includes('--all'))console.log('  '+fmt(k,s));
    if(!had)bad.push('NEW      '+fmt(k,s)+': show it beside the player (tools/capture/recipes/beside-player.json), then --accept');
    else if(JSON.stringify(s)!==JSON.stringify(o))bad.push(`CHANGED  ${fmt(k,s)}, was ${o&&o.w}x${o&&o.h}`)}
  for(const k of Object.keys(old))if(!(k in cur))bad.push('GONE     '+k);
  console.log(bad.length?bad.join('\n'):`sizes ok (${keys.length} subjects as approved)`);process.exit(bad.length?1:0)})();
