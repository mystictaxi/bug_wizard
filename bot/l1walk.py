# usage: l1walk.py  — walk test for the authored Level 1 map (index.html#l1). Build bot/headless.html first (mkbot.py).
# Drives the player with a BFS path-follower: visits every room, loops the rim both ways, enters the great hall both ways,
# then pushes into every blocker and checks it holds and says why. Set PWCHROME to use a specific Chromium binary.
from playwright.sync_api import sync_playwright
import os,json
JS=r"""
window.WK={
 path(gx,gy){const E=DBG.env(),W=E.W,H=E.H,S=E.solid,P=E.P,s=Math.floor(P.x)+Math.floor(P.y)*W,g=gx+gy*W,prev=new Int32Array(W*H).fill(-1);prev[s]=s;const L=window.__L1(),lv=L.lvl,st=L.stair,rg=L.railGap,cs=(a,b)=>a===b||st[a]||st[b]||lv[a]===lv[b]||(lv[b]<lv[a]&&(lv[a]!==2||rg[a]));const q=[s];
   while(q.length){const k=q.shift();if(k===g)break;for(const d of[1,-1,W,-W]){const j=k+d;if(prev[j]>=0||S[j]||!cs(k,j))continue;
     // stay a tile off walls so the round body fits
     prev[j]=k;q.push(j)}}
   if(prev[g]<0)return null;const out=[];for(let k=g;k!==s;k=prev[k])out.push(k);return out.reverse()},
 go(gx,gy,maxT){const E=DBG.env(),W=E.W,P=E.P;let p=this.path(gx,gy);if(!p)return{ok:false,why:'nopath'};let i=0,t=0,stuck=0,lx=P.x,ly=P.y;
   window.BOT=()=>{while(i<p.length-1){const k=p[i],cx=k%W+.5,cy=(k/W|0)+.5;if(Math.hypot(P.x-cx,P.y-cy)<.35)i++;else break}
     const k=p[i],cx=k%W+.5,cy=(k/W|0)+.5,dx=cx-P.x,dy=cy-P.y,l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]};
   while(t<maxT){DBG.step(15,1/60);t+=.25;if(Math.hypot(P.x-gx-.5,P.y-gy-.5)<.7){window.BOT=null;return{ok:true,t}}
     if(Math.hypot(P.x-lx,P.y-ly)<.05){if(++stuck>12){p=this.path(gx,gy);i=0;stuck=0;if(!p)break}}else stuck=0;lx=P.x;ly=P.y}
   window.BOT=null;return{ok:false,why:'timeout',x:P.x,y:P.y}},
 push(dx,dy,sec){const P=DBG.env().P;window.BOT=()=>[dx,dy];DBG.step(Math.round(sec*60),1/60);window.BOT=null;return{x:P.x,y:P.y}},
 free(x,y){const E=DBG.env(),W=E.W,S=E.solid;let best=null,bd=1e9;for(let b=-6;b<=6;b++)for(let a=-6;a<=6;a++){const k=x+a+(y+b)*W;if(S[k]||E.lvl[k])continue;let ok=true;for(const d of[1,-1,W,-W])if(S[k+d])ok=false;if(!ok)continue;const dd=a*a+b*b;if(dd<bd){bd=dd;best=[x+a,y+b]}}return best},
 freeIn(id){const E=DBG.env(),W=E.W,S=E.solid,r=window.__L1().rooms.find(r=>r.id===id),cx=r.x+r.w/2,cy=r.y+r.h/2;let best=null,bd=1e9;for(const[rx,ry,rw,rh]of r.rects)for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=x+y*W;if(S[k]||E.lvl[k])continue;let ok=true;for(const d of[1,-1,W,-W])if(S[k+d])ok=false;if(!ok)continue;const dd=(x+.5-cx)**2+(y+.5-cy)**2;if(dd<bd){bd=dd;best=[x,y]}}return best},
 roomAt(){const E=DBG.env(),P=E.P,L=window.__L1();const r=L.rooms.find(r=>(r.rects||[[r.x,r.y,r.w,r.h]]).some(([x,y,w,h])=>P.x>=x&&P.x<x+w&&P.y>=y&&P.y<y+h));return r?r.id:null}
};
"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'],**({'executable_path':os.environ['PWCHROME']} if os.environ.get('PWCHROME') else {}));pg=b.new_page(viewport={'width':420,'height':760})
    pg.route('http*://**',lambda r:r.abort());errs=[];pg.on('pageerror',lambda e:errs.append(str(e.stack)[:400]))
    pg.goto('file://'+os.path.abspath('bot/headless.html')+'#dbg',wait_until='commit');pg.wait_for_timeout(1200)
    pg.evaluate("()=>{window.BOTRUN=1;window.L1FORCE=1;DBG.gen(5)}");pg.add_script_tag(content=JS)
    pg.evaluate("()=>{const P=DBG.env().P;P.hp=P.max=999}")
    L=pg.evaluate("()=>{const L=window.__L1();return {on:L.on,rooms:L.rooms.map(r=>[r.id,r.x,r.y,r.w,r.h])}}")
    assert L['on'],'L1 not active'
    R={r[0]:r for r in L['rooms']}
    def c(id):return pg.evaluate(f"()=>WK.freeIn('{id}')")
    ok=True
    def go(id,lab=None,xy=None):
        global ok
        x,y=xy or c(id);res=pg.evaluate(f"()=>{{const r=WK.go({x},{y},120);r.room=WK.roomAt();return r}}")
        good=res['ok'] and (xy or res['room']==id);ok&=bool(good);print(('PASS' if good else 'FAIL'),'walk ->',lab or id,json.dumps(res))
    print('-- every room, the west route up to the corridor, and down the east route (the rim loop)')
    for id in ['hub','hallW','towerW','serv','kitchen','pantry','kitchen','larder','kitchen','scullery','kitchen','serv','passage','serv','sstair','hhall','laundry','hhall','stores','hhall','servants','hhall','galW','lobby','vest','lobby','galE','nave','lpass','balcony','lpass','post','ghall','armory','ghall','guard','barracks','guard','captain','guard','ghall','towerE','hallE','hub']:go(id)
    print('-- rim loop the other way')
    for id in ['hallE','towerE','ghall','post','lpass','nave','galE','lobby','galW','hhall','sstair','serv','towerW','hallW','hub']:go(id)
    print('-- climb both grand stairs: up the front flight to the landing, then partway up the turning flight')
    for lab,xy in [('west stair landing',[67,106]),('west upper flight',[62,105]),('back down to the hall',[60,130]),('east stair landing',[97,106]),('east upper flight',[102,105]),('back down to the hall',[100,130])]:go(None,lab,xy)
    print('-- blockers: walk up, push into it, check you are stopped and told why')
    def block(lab,stand,d,limit,axis,cmp,bi_st):
        global ok
        stand=pg.evaluate(f"()=>window.__L1().map({stand[0]},{stand[1]})")  # hand-placed spots follow the layout stretch
        go(None,lab+' (approach)',stand)
        pg.evaluate("()=>{for(const b of window.__L1().blockers)b.cd=0}")
        r=pg.evaluate(f"()=>WK.push({d[0]},{d[1]},2.5)")
        v=r[axis];stopped=(v>limit) if cmp=='>' else (v<limit)
        told=pg.evaluate(f"()=>window.__L1().blockers.some(b=>b.st==='{bi_st}'&&b.cd>0)")
        good=stopped and (told or bi_st=='none');ok&=good;print(('PASS' if good else 'FAIL'),'blocked:',lab,json.dumps(r),'told' if told else 'NOT TOLD')
    block('great hall barricade, from the hub',[82,127],[0,-1],123.0,'y','>','barricade')
    block('west grand stair spores (upper flight)',[62,105],[-1,0],60.5,'x','>','spores')
    block('east grand stair spores (upper flight)',[102,105],[1,0],104.5,'x','<','spores')
    block('banister: no stepping off the west upper flight',[62,107],[0,1],108.0,'y','<','none')
    block('railing: no jumping off the west landing',[66,109],[-1,0],65.0,'x','>','none')
    block('front doors',[82,138],[0,1],141.0,'y','<','front')
    block('kitchen courtyard door (west wall)',[12,101],[-1,0],11.0,'x','>','barred')
    block('household courtyard door (servants hall)',[14,61],[0,-1],58.5,'y','>','barricade')
    block('grand garden doors (garden lobby)',[82,47],[0,-1],45.0,'y','>','barred')
    block('servants stair (spores)',[36,95],[0,-1],92.0,'y','>','spores')
    block('crypt stair (chapel apse)',[177,58],[1,0],183.5,'x','<','sealed')
    block('west gallery arches',[50,58],[0,-1],55.5,'y','>','arch')
    block('east gallery arches',[115,58],[0,-1],55.5,'y','>','arch')
    print('errors',errs[:3]);print('ALL PASS' if ok and not errs else 'SOME FAILED');b.close()
