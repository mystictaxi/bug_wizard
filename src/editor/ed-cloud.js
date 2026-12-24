// EDITOR MAPS ON EVERY DEVICE: each saved editor map is also kept in the hosted page's database (the same one that keeps monster edits),
// so a map made on the PC shows on the phone (title screen buttons, the editor's map list). The newest save of a map wins.
//   'edmaps/<id>'      {id,name,W,H,_t,n,len} (or {id,_t,del:1} once deleted, so a device that still has it lets it go)
//   'edmapc/<id>_<i>'  {s} : the map's JSON cut into pieces (pictures ride inside as data URLs, so one map can be several MB)
// Played offline (the game file opened from disk) there is no database: maps stay in that browser only, as before.
const EDC={db:null,p:null,T:{},sent:{},busy:{},synced:0,CH:200000,wait:2500};
function edcDb(){return EDC.p||(EDC.p=(async()=>{try{const h=window['claude'];return EDC.db=(h&&h.use?await h.use('db'):null)}catch(e){return null}})())}
// a save: sent a moment after the last change (painting saves often), only the pieces that changed
function edcPut(doc){if(!doc||!doc._id)return;const id=doc._id;clearTimeout(EDC.T[id]);EDC.T[id]=setTimeout(()=>edcSend(id),EDC.wait)}
async function edcSend(id){if(EDC.busy[id]){EDC.T[id]=setTimeout(()=>edcSend(id),EDC.wait);return}const db=await edcDb();if(!db)return;
  let d;try{d=await edsGet('maps',id)}catch(e){return}if(!d)return;EDC.busy[id]=1;
  try{const s=JSON.stringify(d),P=[];for(let i=0;i<s.length;i+=EDC.CH)P.push(s.slice(i,i+EDC.CH));const old=EDC.sent[id]||[];
    for(let i=0;i<P.length;i++)if(old[i]!==P[i])await db.doc('edmapc/'+id+'_'+i).set({s:P[i]});
    await db.doc('edmaps/'+id).set({id,name:d.name||'Untitled',W:d.W,H:d.H,_t:d._t||Date.now(),n:P.length,len:s.length});
    for(let i=P.length;i<old.length;i++)await db.doc('edmapc/'+id+'_'+i).delete().catch(()=>{});EDC.sent[id]=P}
  catch(e){}EDC.busy[id]=0}
async function edcDel(id){clearTimeout(EDC.T[id]);const db=await edcDb();if(!db)return;try{const s=await db.doc('edmaps/'+id).get(),n=s.exists?(s.data().n||0):0;
    await db.doc('edmaps/'+id).set({id,_t:Date.now(),del:1});for(let i=0;i<n;i++)await db.doc('edmapc/'+id+'_'+i).delete().catch(()=>{});delete EDC.sent[id]}catch(e){}}
async function edcGet(db,M){const P=[];for(let i=0;i<M.n;i++){const s=await db.doc('edmapc/'+M.id+'_'+i).get();if(!s.exists)return null;P.push(s.data().s)}
  const t=P.join('');if(t.length!==M.len)return null/* caught mid-save: next time */;try{return{d:JSON.parse(t),P}}catch(e){return null}}
// bring this browser and the database level: newer maps come in, newer local ones go up, deleted ones go
async function edcSync(){const db=await edcDb();if(!db)return 0;let L,C;try{L=await edsAll();const q=await db.collection('edmaps').get();C=q.docs.map(s=>s.data()).filter(m=>m&&m.id)}catch(e){return 0}
  const loc=new Map(L.map(d=>[d._id,d]));let ch=0;
  for(const M of C){const d=loc.get(M.id);loc.delete(M.id);
    if(M.del){if(d&&(d._t||0)<=M._t){await edsDel('maps',M.id).catch(()=>{});ch++}continue}
    if(!d||(d._t||0)<M._t){const g=await edcGet(db,M).catch(()=>null);if(g){g.d._id=M.id;g.d._t=M._t;await edsPut('maps',M.id,g.d).catch(()=>{});EDC.sent[M.id]=g.P;ch++}}
    else if((d._t||0)>M._t)edcPut(d)}
  for(const d of loc.values())edcPut(d)/* never sent yet */;EDC.synced=1;
  if(ch){if(typeof ED!=='undefined'&&ED.on)edMapsRefresh();edcButtons()}return ch}
// the title screen: one button per saved editor map, so a map can be played where the editor is awkward (a phone)
function edcButtons(){const box=document.getElementById('modes');if(!box)return;box.querySelectorAll('[data-edmap]').forEach(b=>b.remove());
  edsAll().then(L=>{const at=box.querySelector('[data-editor]');let after=at;for(const d of L){if(!d||!d.paint)continue;const b=document.createElement('span');b.className='go mode level';b.dataset.edmap=d._id;
      b.textContent=d.name||'Untitled';const s=document.createElement('small');s.textContent=d.paint.inn?'editor room':'editor map';b.appendChild(s);if(after&&after.parentNode===box){after.after(b);after=b}else box.appendChild(b)}}).catch(()=>{})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-edmap]');if(!b||state!=='title')return;e.stopImmediatePropagation();
  edsGet('maps',b.dataset.edmap).then(d=>{if(d&&state==='title')playPainted(JSON.parse(JSON.stringify(d)))}).catch(()=>{})},true);
// at load: buttons from this browser at once, then the database's (the page's db answers later, and only on the hosted page)
setTimeout(()=>{edcButtons();edcSync()},0);
