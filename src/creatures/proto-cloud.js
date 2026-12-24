// MY MONSTERS ON EVERY DEVICE: each of his own uploaded monsters (proto.js, PRL) is also kept in the hosted page's database, so one made on the PC shows on the phone.
//   'protom/<id>'      {id,name,_t,n,len} (or {id,_t,del:1} once deleted, so a device that still has it lets it go)
//   'protoc/<id>_<i>'  {s} : the monster's JSON cut into pieces (its pictures ride inside as data URLs)
// The newest save of a monster wins. Played offline there is no database: monsters stay in that browser only.
const PCL={sent:{},T:{},CH:200000,wait:2500,busy:0};
const pclDb=()=>monDb();
function pclPut(d){if(!d||!d.id)return;d._t=Date.now();clearTimeout(PCL.T[d.id]);PCL.T[d.id]=setTimeout(()=>pclSend(d.id),PCL.wait)}
async function pclSend(id){if(PCL.busy){PCL.T[id]=setTimeout(()=>pclSend(id),PCL.wait);return}const db=await pclDb(),d=(PRL||[]).find(q=>q.id===id);if(!db||!d)return;PCL.busy=1;
  try{const s=JSON.stringify(d),P=[];for(let i=0;i<s.length;i+=PCL.CH)P.push(s.slice(i,i+PCL.CH));const old=PCL.sent[id]||[];
    for(let i=0;i<P.length;i++)if(old[i]!==P[i])await db.doc('protoc/'+id+'_'+i).set({s:P[i]});
    await db.doc('protom/'+id).set({id,name:d.name||'',_t:d._t||Date.now(),n:P.length,len:s.length});
    for(let i=P.length;i<old.length;i++)await db.doc('protoc/'+id+'_'+i).delete().catch(()=>{});PCL.sent[id]=P}catch(e){}PCL.busy=0}
async function pclDel(id){clearTimeout(PCL.T[id]);const db=await pclDb();if(!db)return;try{const s=await db.doc('protom/'+id).get(),n=s.exists?(s.data().n||0):0;
    await db.doc('protom/'+id).set({id,_t:Date.now(),del:1});for(let i=0;i<n;i++)await db.doc('protoc/'+id+'_'+i).delete().catch(()=>{});delete PCL.sent[id]}catch(e){}}
async function pclGet(db,M){const P=[];for(let i=0;i<M.n;i++){const s=await db.doc('protoc/'+M.id+'_'+i).get();if(!s.exists)return null;P.push(s.data().s)}
  const t=P.join('');if(t.length!==M.len)return null;try{return{d:JSON.parse(t),P}}catch(e){return null}}
// bring this browser and the database level: newer monsters come in, newer or unsent local ones go up, deleted ones go
async function pclSync(){const db=await pclDb();if(!db)return 0;const L=await protoAll();if(PRB_FAIL)return 0;let C;try{C=(await db.collection('protom').get()).docs.map(s=>s.data()).filter(m=>m&&m.id)}catch(e){return 0}
  const loc=new Map(L.map(d=>[d.id,d]));let ch=0;
  for(const M of C){const d=loc.get(M.id);loc.delete(M.id);
    if(M.del){if(d&&(d._t||0)<=M._t){const i=L.indexOf(d);L.splice(i,1);ch++}continue}
    if(!d||(d._t||0)<M._t){const g=await pclGet(db,M).catch(()=>null);if(g){g.d._t=M._t;const i=L.findIndex(q=>q.id===M.id);i<0?L.push(g.d):L[i]=g.d;PCL.sent[M.id]=g.P;ch++}}
    else if((d._t||0)>M._t)pclSend(d.id)}
  for(const d of loc.values())pclPut(d);
  if(ch){protoNames(L);await protoKeep();if(typeof ARN!=='undefined'&&ARN.on)arenaDraw()}return ch}
