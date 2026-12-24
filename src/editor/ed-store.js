// MAP EDITOR STORAGE: every map kept in this browser's database (IndexedDB: room for images), a list of maps, and a project folder on disk.
//   the database  'bw_editor': 'maps' {id -> map}, 'meta' {'cur' -> the open map's id}. The old single map in localStorage (bw_editor_map) moves in once.
//   a project folder (Chrome/Edge with the game file opened from disk): the map as map.json and every image it carries as its own PNG under
//   textures/, pieces/ and rugs/ (map.json names them: "file":"textures/moss.png"); a PNG saved there by a paint program is read back in within two seconds.
const EDS={db:null,ready:null,dir:null,stamp:{},watchT:0};
function edsOpen(){if(EDS.ready)return EDS.ready;EDS.ready=new Promise(res=>{let rq;try{rq=indexedDB.open('bw_editor',1)}catch(e){return res(null)}
    rq.onupgradeneeded=()=>{const d=rq.result;if(!d.objectStoreNames.contains('maps'))d.createObjectStore('maps');if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta')};
    rq.onsuccess=()=>{EDS.db=rq.result;res(EDS.db)};rq.onerror=()=>res(null)});return EDS.ready}
function edsTx(st,mode,fn){return edsOpen().then(d=>new Promise((res,rej)=>{if(!d)return rej(new Error('no database'));const t=d.transaction(st,mode),s=t.objectStore(st),r=fn(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)}))}
const edsGet=(st,k)=>edsTx(st,'readonly',s=>s.get(k)),edsPut=(st,k,v)=>edsTx(st,'readwrite',s=>s.put(v,k)),edsDel=(st,k)=>edsTx(st,'readwrite',s=>s.delete(k));
function edsAll(){return edsTx('maps','readonly',s=>s.getAll()).then(a=>(a||[]).sort((p,q)=>(q._t||0)-(p._t||0)))}
function edsId(){return'm'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)}
// the map open last (or the old localStorage one, moved in)
async function edsLoadCur(){try{const id=await edsGet('meta','cur');if(id){const d=await edsGet('maps',id);if(d)return d}
    const old=JSON.parse(localStorage.getItem(ED_KEY)||'null');if(old&&old.paint){old._id=old._id||edsId();await edsPut('maps',old._id,old);await edsPut('meta','cur',old._id);return old}}catch(e){}
  try{return JSON.parse(localStorage.getItem(ED_KEY)||'null')}catch(e){return null}}
function edsSave(doc){doc._id=doc._id||edsId();doc._t=Date.now();doc._dev=edDevice();edsPut('maps',doc._id,doc).then(()=>{if(typeof edcPut==='function')edcPut(doc);return edsPut('meta','cur',doc._id)}).catch(()=>{try{localStorage.setItem(ED_KEY,JSON.stringify(doc))}catch(e){edMsg('Could not save: the browser refused')}});if(EDS.dir)edsDirSave(doc)}
// ---- the project folder
function edsCanDir(){return!!window.showDirectoryPicker&&window.top===window}
async function edsDirPick(){if(!edsCanDir()){edMsg('Folders work in Chrome or Edge with the game file opened from your computer (not inside the hosted page)');return}
  try{const dir=await showDirectoryPicker({mode:'readwrite'});EDS.dir=dir;let doc=null;try{doc=await edsDirLoad(dir)}catch(e){}
    if(doc){edLoad(doc);edMsg('Opened the map in folder "'+dir.name+'"')}else{await edsDirSave(ED.doc);edMsg('Saving this map into folder "'+dir.name+'"')}edsWatch()}catch(e){if(e.name!=='AbortError')edMsg('Folder: '+e.message)}}
async function edsFile(dir,path,create){const ps=path.split('/');let d=dir;for(const p of ps.slice(0,-1))d=await d.getDirectoryHandle(p,{create});return d.getFileHandle(ps[ps.length-1],{create})}
const edsB64=u=>{const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
const edsUrl=f=>new Promise(r=>{const q=new FileReader();q.onload=()=>r(q.result);q.readAsDataURL(f)});
// every image in the map: [holder object, key, folder path]
function edsImgs(doc){const A=doc.paint&&doc.paint.assets||{},L=[];const nm=s=>(s||'x').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'x';
  for(const T of A.tex||[])(T.img||[]).forEach((u,i)=>L.push([T.img,i,'textures/'+nm(T.name)+(i?'-'+(i+1):'')+'.png']));
  for(const Q of A.pieces||[]){L.push([Q,'img','pieces/'+nm(Q.name)+'.png']);if(Q.can)L.push([Q,'can','pieces/'+nm(Q.name)+'-canopy.png'])}
  for(const R of A.rugs||[])L.push([R,'img','rugs/'+nm(R.name)+'.png']);
  if(A.cliff)L.push([A,'cliff','textures/cliff-face.png']);for(const B of doc.paint&&doc.paint.blds||[]){if(B.wimg)L.push([B,'wimg','buildings/'+nm(B.name)+'-wall.png']);if(B.rimg)L.push([B,'rimg','buildings/'+nm(B.name)+'-roof.png'])}return L}
async function edsDirSave(doc){const dir=EDS.dir;if(!dir)return;try{const out=JSON.parse(JSON.stringify(doc));const I=edsImgs(out);
    for(const[o,k,p]of I){const u=o[k];if(typeof u!=='string'||!u.startsWith('data:'))continue;if(EDS.stamp[p]!==u.length+':'+u.slice(-24)){const w=await(await edsFile(dir,p,true)).createWritable();await w.write(edsB64(u));await w.close();
        const f=await(await edsFile(dir,p)).getFile();EDS.stamp[p]=u.length+':'+u.slice(-24);EDS.mt=EDS.mt||{};EDS.mt[p]=f.lastModified}o[k]={file:p}}
    const w=await(await edsFile(dir,'map.json',true)).createWritable();await w.write(JSON.stringify(out,null,1));await w.close()}catch(e){edMsg('Folder save failed: '+e.message)}}
async function edsDirLoad(dir){const f=await(await dir.getFileHandle('map.json')).getFile(),doc=JSON.parse(await f.text());EDS.mt={};
  for(const[o,k]of edsImgs(doc)){const v=o[k];if(v&&v.file){const fh=await(await edsFile(dir,v.file)).getFile();o[k]=await edsUrl(fh);EDS.mt[v.file]=fh.lastModified;EDS.stamp[v.file]=o[k].length+':'+o[k].slice(-24)}}return doc}
// a PNG changed on disk (saved from a paint program): read it back in and redraw
function edsWatch(){clearInterval(EDS.watchT);EDS.watchT=setInterval(async()=>{if(!EDS.dir||!ED.doc||!ED.on)return;let ch=0;
  for(const[o,k,p]of edsImgs(ED.doc)){try{const f=await(await edsFile(EDS.dir,p)).getFile();if(EDS.mt[p]&&f.lastModified>EDS.mt[p]){EDS.mt[p]=f.lastModified;o[k]=await edsUrl(f);EDS.stamp[p]=o[k].length+':'+o[k].slice(-24);ch++}}catch(e){}}
  if(ch){edAssetsChanged();edMsg(ch+' picture'+(ch>1?'s':'')+' updated from the folder')}},2000)}
