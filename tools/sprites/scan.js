// lists every still-furniture spec found in generated levels (both modes, several seeds), with animation flag and art bounds
const L=require('../objects-sheet/lib');(async()=>{const {b,p}=await L.open();const all={};
for(const l1 of[1,0])for(let seed=1;seed<=12;seed++){const r=await p.evaluate(a=>EV(a),`window.L1FORCE=${l1};window.BOSSFORCE=0;MODE='flame';muted=true;mapSeed=${seed};start();state='paused';
 (()=>{const o={};for(let k=0;k<N;k++){if(!furn[k])continue;const s=sprSpec(k);if(!s||s.a||s.b)continue;o[s.key]=s}return JSON.stringify(o)})()`);
 Object.assign(all,JSON.parse(r))}
const res=await p.evaluate(a=>EV(a),`(()=>{const A=${JSON.stringify(all)},out=[];for(const k in A){const s=A[k],c1=sprRender(s,.3),c2=sprRender(s,1.93),d1=c1.getContext('2d').getImageData(0,0,c1.width,c1.height).data,d2=c2.getContext('2d').getImageData(0,0,c1.width,c1.height).data;let an=0,x0=1e9,y0=1e9,x1=-1,y1=-1;for(let q=0;q<d1.length;q+=4){if(d1[q]!==d2[q]||d1[q+3]!==d2[q+3])an++;if(d1[q+3]){const x=(q/4)%c1.width,y=(q/4/c1.width)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}out.push([k,an,[x0,y0,x1,y1],c1.width,c1.height])}return JSON.stringify(out)})()`);
for(const r of JSON.parse(res))console.log(JSON.stringify(r));console.log(JSON.stringify(all));await b.close()})();
