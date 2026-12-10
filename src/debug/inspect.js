// INSPECT (I) and LABELS (K): debug tools for naming what's on screen by its piece id, so it can be pointed at in words.
//   I  inspect: the game pauses and the mouse only points. Hover outlines a thing and names it; click pins a card (id, file,
//      tile, room, studio link). U (while inspecting) turns unlit on/off: no darkness or light effects. I or Esc again resumes.
//   K  labels (or #labels in the link): every piece on screen gets its id written over it; the game keeps running.
// Drawn as page elements over the canvas (crisp, outside the CRT pass). Off, they change nothing.
let INSPECT=0,LABELS=/(^|[#&])labels\b/.test(location.hash),INSPM=null,INSPIN=null;
const INSP={root:null,box:null,card:null,tags:[],idx:null};
// piece lookups by the game's own keys (built on first use: FT is declared later than pieces.js)
function inspIdx(){if(INSP.idx)return INSP.idx;const I={ft:{},decor:{},door:{},style:{},bug:{},char:{}};
  for(const p of Object.values(PIECES)){if(p.ft)I.ft[FT[p.ft]]=p;if(p.decor)I.decor[p.decor]=p;if(p.door)for(const s of p.door)I.door[s]=p;
    if(p.style)I.style[p.style]=p;if(p.bug)I.bug[p.bug]=p;if(p.kind==='char')I.char[p.id]=p}
  return INSP.idx=I}
function inspRoom(i,j){if(typeof L1R!=='undefined'&&L1R.length){const r=L1R.find(r=>r&&r.has&&r.has(i,j));if(r)return r.id+(r.name?' ('+r.name+')':'')}return ''}
// everything nameable on screen: {p (piece or null), id, box [x0,y0,x1,y1] in canvas px, depth (front-most wins), at [i,j]}
function inspItems(){const I=inspIdx(),out=[],T=TS;
  const add=(p,id,x0,y0,x1,y1,depth,i,j,cre)=>{if(x1<0||y1<0||x0>VW||y0>VH)return;out.push({p,id:p?p.id:id,box:[x0,y0,x1,y1],depth,at:[Math.floor(i),Math.floor(j)],cre})};
  const i0=Math.max(0,Math.floor(camX-VW/2/T)-2),i1=Math.min(W-1,Math.ceil(camX+VW/2/T)+2),j0=Math.max(0,Math.floor(camY-VH/2/T)-2),j1=Math.min(H-1,Math.ceil(camY+VH/2/T)+4);
  // furniture and covers: one entry per connected run of the same type
  const seen=new Set();
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i+j*W,f=furn&&furn[k];if(!f||seen.has(k))continue;
    let a=i,b=i,c=j,d=j;const st=[k];seen.add(k);while(st.length){const q=st.pop(),qi=q%W,qj=(q/W)|0;a=Math.min(a,qi);b=Math.max(b,qi);c=Math.min(c,qj);d=Math.max(d,qj);
      for(const n of[q-1,q+1,q-W,q+W])if(n>=0&&n<N&&!seen.has(n)&&furn[n]===f&&Math.abs((n%W)-qi)<=1&&(b-a<8&&d-c<8)){seen.add(n);st.push(n)}}
    const p=I.ft[f];add(p,'furniture '+f,X(a),Y(c)-T,X(b+1),Y(d+1),d+1,a,c)}
  if(typeof decor!=='undefined')for(const q of decor){const p=I.decor[q.kind];add(p,q.kind,X(q.x),Y(q.y+1)-q.h*T,X(q.x+q.w),Y(q.y+1),q.y+.5,q.x,q.y)}
  if(typeof L1C!=='undefined')for(const C of L1C){const p=I.style[C.st];add(p,'column '+C.st,X(C.x),Y(C.y+C.s)-(C.h||5)*T,X(C.x+C.s),Y(C.y+C.s),C.y+C.s,C.x,C.y)}
  for(const h of hearths||[]){const p=PIECES[h.kitchen?'hearth_kitchen':'hearth'];add(p,'hearth',X(h.tx),Y(h.ty+1)-2.5*T,X(h.tx+(h.wide||2)),Y(h.ty+1),h.ty+.5,h.tx,h.ty)}
  for(const d of doors||[])if(d.st&&d.horiz){const p=I.door[d.st];add(p,'door '+d.st,X(d.x),Y(d.y+1)-3*T,X(d.x+(d.w||4)),Y(d.y+1),d.y+.6,d.x,d.y)}
  // creatures: on top of everything else
  const cre=(p,id,x,y,r,h)=>add(p,id,X(x)-r*T,Y(y)-r*T-(h||0)*T,X(x)+r*T,Y(y)+r*T,1e6+y,x,y,1);
  for(const m of mites||[])if(!m.dead)cre(I.bug[m.kind],m.kind,m.x,m.y,Math.max(.35,m.r*1.6));
  for(const f of foes||[])cre(I.bug[f.kind],f.kind,f.x,f.y,.9,.4);
  for(const b of beetles||[])cre(I.bug.beetle,'beetle',b.x,b.y,1.2);
  for(const c of cents||[])if(c.segs&&c.segs[0])cre(I.bug.centipede,'centipede',c.segs[0].x,c.segs[0].y,1);else if(c.x!==undefined)cre(I.bug.centipede,'centipede',c.x,c.y,1);
  for(const f of folk||[])if(f.state!=='saved')cre(PIECES.survivor,'survivor',f.x,f.y,.45,.8);
  for(const o of npcs||[])cre(PIECES[o.kind],o.kind,o.x,o.y,.6,.9);
  if(P)cre(PIECES.player,'player',P.x,P.y,.45,.8);
  return out}
// the front-most thing under (x,y): creatures first, then the one whose foot is nearest the viewer, then the smallest
function inspPick(x,y){let best=null;for(const it of inspItems()){const[a,b,c,d]=it.box;if(x<a||x>c||y<b||y>d)continue;
  const area=(c-a)*(d-b);if(!best||it.depth>best.depth+1e-6||(Math.abs(it.depth-best.depth)<1e-6&&area<best.area))best=Object.assign(it,{area})}return best}
function inspEl(){if(INSP.root)return INSP.root;const r=INSP.root=document.createElement('div');r.id='insp';
  r.style.cssText='position:fixed;left:0;top:0;width:0;height:0;z-index:60;pointer-events:none;font:12px/1.35 ui-monospace,Menlo,Consolas,monospace';
  const st=document.createElement('style');st.textContent='#insp .ib{position:absolute;border:1px solid #ffd24a;box-shadow:0 0 0 1px #000}#insp .il{position:absolute;transform:translate(-50%,-100%);background:rgba(8,8,14,.82);color:#ffd24a;padding:0 4px;border-radius:3px;white-space:nowrap}#insp .il.n{color:#9aa}#insp .ic{position:absolute;white-space:nowrap;background:rgba(10,11,18,.95);color:#e8e2d4;border:1px solid #ffd24a;border-radius:6px;padding:8px 10px;pointer-events:auto;user-select:text;min-width:220px}#insp .ic b{color:#ffd24a}#insp .ic a{color:#8ac4ff}#insp .ic .k{color:#8a8f9e}#insp .hint{position:absolute;white-space:nowrap;background:rgba(10,11,18,.9);color:#ffd24a;padding:3px 8px;border-radius:4px}';
  document.head.appendChild(st);document.body.appendChild(r);return r}
function inspCard(it){if(!it)return '';const p=it.p,f=p&&PIECE_FILES[p.id],room=inspRoom(it.at[0],it.at[1]),sub=p&&p.studio&&p.studio[0];
  const line=`${it.id} @ ${it.at[0]},${it.at[1]}${room?' in '+room.split(' ')[0]:''}`;
  return `<div><b>${it.id}</b> ${p?p.label:'(not a piece yet)'}</div>`+
    (p?`<div><span class=k>kind</span> ${p.kind}${p.bug?' ('+p.bug+')':''}</div>`:'')+
    (f?`<div><span class=k>file</span> src/${f}</div>`:'')+(p&&p.drawnBy?`<div><span class=k>drawn by</span> ${p.drawnBy}</div>`:'')+
    `<div><span class=k>tile</span> ${it.at[0]},${it.at[1]}${room?' · '+room:''}</div>`+
    (sub?`<div><a href="#studio&subj=${sub}" target="_blank">open in studio</a></div>`:'')+
    `<div class=k style="margin-top:4px">${line}</div>`}
// once a frame, after draw()
function inspFrame(){const on=(INSPECT||LABELS)&&state==='play'&&!SCHEM&&!STUDIO;if(!on){if(INSP.root&&INSP.root.childNodes.length)INSP.root.innerHTML='';return}
  const r=inspEl(),cr=cv.getBoundingClientRect();r.style.left=cr.left+'px';r.style.top=cr.top+'px';let h='';
  if(LABELS){const its=inspItems().filter(q=>!q.cre||q.id!=='player').slice(0,160);for(const q of its){const[a,b,c]=q.box;h+=`<div class="il${q.p?'':' n'}" style="left:${(a+c)/2}px;top:${b}px">${q.id}</div>`}}
  if(INSPECT){const it=INSPIN||(INSPM&&inspPick(INSPM.x,INSPM.y));
    if(it){const[a,b,c,d]=it.box;h+=`<div class=ib style="left:${a}px;top:${b}px;width:${c-a}px;height:${d-b}px"></div>`;
      if(INSPIN){const cx=Math.min(Math.max(8,c+8),VW-260),cy=Math.max(8,Math.min(b,VH-140));h+=`<div class=ic style="left:${cx}px;top:${cy}px">${inspCard(it)}</div>`}
      else h+=`<div class=il style="left:${(a+c)/2}px;top:${b}px">${it.id}</div>`}
    h+=`<div class=hint style="left:8px;top:${VH-30}px">INSPECT · hover to name · click to pin · U unlit ${UNLIT?'ON':'off'} · I or Esc to resume</div>`}
  if(h!==INSP.h){INSP.h=h;r.innerHTML=h}}
function setUnlit(on){if(!!UNLIT===!!on)return;UNLIT=on?1:0;FSPR.clear();FLC.c=null;if(shadeWall.fc)shadeWall.fc.clear()}// lit sprites and floor are cached: drop them
function setInspect(on){INSPECT=on?1:0;INSPIN=null;INSPM=null;if(!on){mouse=null;setUnlit(0)}}
addEventListener('keydown',e=>{if(state!=='play'||STUDIO||(e.target&&e.target.closest&&e.target.closest('input,select,textarea')))return;const k=e.key.toLowerCase();
  if(k==='i'){setInspect(!INSPECT);e.stopImmediatePropagation();e.preventDefault()}
  else if(k==='k'){LABELS=!LABELS;e.stopImmediatePropagation();e.preventDefault()}
  else if(INSPECT&&k==='u'){setUnlit(!UNLIT);e.stopImmediatePropagation();e.preventDefault()}
  else if(INSPECT&&k==='escape'){setInspect(0);e.stopImmediatePropagation();e.preventDefault()}},true);
// while inspecting, the mouse belongs to the tool: the game never sees it (cards keep their links)
for(const ev of['pointerdown','pointermove','pointerup','click','contextmenu'])addEventListener(ev,e=>{if(!INSPECT)return;if(e.target&&e.target.closest&&e.target.closest('#insp .ic'))return;
  const cr=cv.getBoundingClientRect(),x=e.clientX-cr.left,y=e.clientY-cr.top;
  if(ev==='pointermove')INSPM={x,y};else if(ev==='pointerdown'&&e.button===0){INSPM={x,y};INSPIN=inspPick(x,y)}
  e.stopImmediatePropagation();if(ev!=='pointermove')e.preventDefault()},true);
