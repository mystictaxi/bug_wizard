# usage: l1walk.py  — walk test for the authored Level 1 map (index.html#l1). Build bot/headless.html first (mkbot.py).
# Drives the player with a BFS path-follower: visits every wing, loops the rim both ways, enters the great hall both ways,
# then pushes into every blocker and checks it holds and says why. Set PWCHROME to use a specific Chromium binary.
from playwright.sync_api import sync_playwright
import os,json
JS=r"""
window.WK={
 path(gx,gy){const E=DBG.env(),W=E.W,H=E.H,S=E.solid,P=E.P,s=Math.floor(P.x)+Math.floor(P.y)*W,g=gx+gy*W,prev=new Int32Array(W*H).fill(-1);prev[s]=s;const q=[s];
   while(q.length){const k=q.shift();if(k===g)break;for(const d of[1,-1,W,-W]){const j=k+d;if(prev[j]>=0||S[j])continue;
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
 roomAt(){const E=DBG.env(),P=E.P,L=window.__L1();const r=L.rooms.find(r=>P.x>=r.x&&P.x<r.x+r.w&&P.y>=r.y&&P.y<r.y+r.h);return r?r.id:null}
};
"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'],**({'executable_path':os.environ['PWCHROME']} if os.environ.get('PWCHROME') else {}));pg=b.new_page(viewport={'width':420,'height':760})
    pg.route('http*://**',lambda r:r.abort());errs=[];pg.on('pageerror',lambda e:errs.append(str(e.stack)[:400]))
    pg.goto('file://'+os.path.abspath('bot/headless.html')+'#dbg',wait_until='commit');pg.wait_for_timeout(600)
    pg.evaluate("()=>{window.BOTRUN=1;window.L1FORCE=1;DBG.gen(5)}");pg.add_script_tag(content=JS)
    pg.evaluate("()=>{const P=DBG.env().P;P.hp=P.max=999}")
    L=pg.evaluate("()=>{const L=window.__L1();return {on:L.on,rooms:L.rooms.map(r=>[r.id,r.x,r.y,r.w,r.h])}}")
    assert L['on'],'L1 not active'
    R={r[0]:r for r in L['rooms']}
    def c(id):r=R[id];return pg.evaluate(f'()=>WK.free({r[1]+r[3]//2},{r[2]+r[4]//2})')
    ok=True
    def go(id,lab=None,xy=None):
        global ok
        x,y=xy or c(id);res=pg.evaluate(f"()=>{{const r=WK.go({x},{y},120);r.room=WK.roomAt();return r}}")
        good=res['ok'] and (xy or res['room']==id);ok&=bool(good);print(('PASS' if good else 'FAIL'),'walk ->',lab or id,json.dumps(res))
    print('-- every wing, then the rim loop (clockwise from the hub)')
    for id in ['hub','kitchen','scullery','larder','pantry','kitchen','servants','laundry','stores','corr','nave','sideN','sacristy','sideS','barracks','guardroom','armory','guardroom','hub']:go(id)
    print('-- rim loop the other way')
    for id in ['guardroom','barracks','nave','corr','stores','servants','kitchen','hub']:go(id)
    print('-- great hall via the kitchen service passage')
    for id in ['kitchen','passage','great']:go(id)
    print('-- back to the hub, then great hall via the back corridor')
    for id in ['passage','kitchen','hub','guardroom','barracks','nave','corr','great']:go(id)
    print('-- blockers: walk up, push into it, check you are stopped and told why')
    def block(lab,stand,d,limit,axis,cmp,bi_st):
        global ok
        go(None,lab+' (approach)',stand)
        pg.evaluate("()=>{for(const b of window.__L1().blockers)b.cd=0}")
        r=pg.evaluate(f"()=>WK.push({d[0]},{d[1]},2.5)")
        v=r[axis];stopped=(v>limit) if cmp=='>' else (v<limit)
        told=pg.evaluate(f"()=>window.__L1().blockers.some(b=>b.st==='{bi_st}'&&b.cd>0)")
        good=stopped and told;ok&=good;print(('PASS' if good else 'FAIL'),'blocked:',lab,json.dumps(r),'told' if told else 'NOT TOLD')
    block('great hall barricade, from the hub',[55,56],[0,-1],52.0,'y','>','barricade')
    block('great hall barricade, from inside',[55,44],[0,1],46.0,'y','<','barricade')
    block('west stairwell spores',[33,50],[0,-1],46.0,'y','>','spores')
    block('east stairwell spores',[77,50],[0,-1],46.0,'y','>','spores')
    block('front doors',[55,78],[0,1],81.0,'y','<','front')
    block('kitchen courtyard door (scullery)',[4,34],[0,-1],32.0,'y','>','barred')
    ajar=pg.evaluate("()=>window.__L1().doors[5].ajar");print('  scullery door ajar timer after bump:',round(ajar,2))
    block('household courtyard door (laundry)',[12,9],[0,-1],7.0,'y','>','barricade')
    block('crypt stair (north side chapel)',[102,8],[0,-1],5.0,'y','>','sealed')
    block('back corridor arches',[57,8],[0,-1],4.0,'y','>','arch')
    print('errors',errs[:3]);print('ALL PASS' if ok and not errs else 'SOME FAILED');b.close()
