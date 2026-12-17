# usage: run.py seed [minutes] [opts-json]  — headless full-level run in flamethrower mode; it ends with the time spent in each place of every map walked ({"old":1}: the old way of choosing, to compare)
#   opts: {"l1":1} plays Level 1; {"cart":1} plays Level 1 with the supply cart (upgrades wiped first); {"swarm":N} the swarm test against nest N (1-3); {"forest":1} starts in the forest; {"crag":1} in the bog; {"crag":1,"turt":1} starts short of the great dragonfly's tower; {"tower":1} inside the bog tower; add "sword":1 to start with the sword out
from playwright.sync_api import sync_playwright
import sys,json,time,os
seed=int(sys.argv[1]);mins=float(sys.argv[2]) if len(sys.argv)>2 else 20;opt=sys.argv[3] if len(sys.argv)>3 else '{}'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'],**({'executable_path':'/opt/pw-browsers/chromium'} if os.path.exists('/opt/pw-browsers/chromium') else {}))
    pg=b.new_page(viewport={'width':420,'height':760})
    pg.route('http*://**',lambda r:r.abort())
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath('bot/headless.html')+'#dbg',wait_until='commit');pg.wait_for_timeout(600)
    pg.evaluate("()=>{localStorage.setItem('wx_mode','flame')}");pg.reload(wait_until='commit');pg.wait_for_timeout(600)
    pg.evaluate("()=>{window.BOTRUN=1;window.DMG={};window.HZ={}}");o=json.loads(opt);fl=('window.L1FORCE=1;' if o.get('l1') or o.get('cart') else '')+('window.L1FORCE=1;window.EXPLOREFORCE=1;window.FORESTFORCE=1;' if o.get('forest') else '')+('window.L1FORCE=1;window.EXPLOREFORCE=1;window.CRAGFORCE=1;' if o.get('crag') else '')+('window.L1FORCE=1;window.EXPLOREFORCE=1;window.CRYPTFORCE=1;' if o.get('crypt') else '')+('window.L1FORCE=1;window.EXPLOREFORCE=1;window.TWRFORCE=1;' if o.get('tower') else '')+('window.CARTFORCE=1;window.WIPEUP=1;' if o.get('cart') or o.get('swarm') else '')+('window.L1FORCE=1;window.SWARMFORCE=1;window.SWARMZ=%d;'%(int(o.get('swarm'))-1) if o.get('swarm') else '')
    pg.evaluate(f"()=>{{window.BOTOPT={opt};{fl}DBG.gen({seed})}}")
    if o.get('turt'):pg.evaluate("()=>__ENV().ev('window.TURTFORCE=1;window.TWDBG="+('1' if os.environ.get('TWDBG') else '0')+";turtNear()')")  # {"crag":1,"turt":1}: set down where the walk gives out, short of the great dragonfly's tower
    if o.get('sword'):pg.evaluate("()=>{__ENV().P.weapon='sword'}")  # {"sword":1}: start with the sword in hand (Dec 11)
    pg.add_script_tag(path=os.path.abspath('bot/bot.js'))
    t0=time.time();last=-1;n=0
    while True:
        pg.evaluate("()=>DBG.step(900,1/60)");st=pg.evaluate("()=>BOTSTAT()");n+=1
        if n%4==0 or st['cl']!=last or st['st']!='play':print(json.dumps(st),flush=True);last=st['cl']
        if st['st']!='play' or n*15>mins*60:break  # game time over every map walked (each map's clock starts at 0)
    L=pg.evaluate("()=>BOTLOG");print('CART LOG:');print('\n'.join(l for l in L if any(w in l for w in ('cart','bought','built','bank','thie','bust','park','died','key','mask'))))
    print('UPGRADE LOG:');print('\n'.join(l for l in L if any(w in l for w in ('OFFER','taking the','zone woke','retreat'))))
    print('LOG:');print('\n'.join(L if os.environ.get('FULLLOG') else L[-40:]))
    runs=pg.evaluate("()=>(window.BOTRUNS||[]).map(r=>({map:r.map,R:r.rep(),log:r.log}))")
    for run in runs:  # the brain's time by place on each map walked (the monastery maze's cells, doorways and side rooms summed as one)
        R=run['R']
        if os.environ.get('FULLLOG'):print(f"{run['map'].upper()} LOG:");print('\n'.join(run['log']))
        if not R:continue
        mz=lambda i:i[:1] in 'cp' and i[1:2].isdigit() or i.startswith(('door','room','tomb'))
        print(f"{run['map'].upper()}: TIME BY PLACE (total {R['t']} s, {R['searched']} of {R['of']} places searched, {R['known']} seen; boosts seen {R.get('orbs',[0,0])[0]}, left lying {R.get('orbs',[0,0])[1]}):")
        if R.get('orbsLeft'):print('  boosts seen and left lying (x, y, steps off at the end, ground):',R['orbsLeft'])
        for i,n,t,f,d in R['places']:
            if not mz(i):print(f"  {n:<28}{t:>5} s  (first in at {f} s){'' if d else '  not searched'}")
        m=[q for q in R['places'] if mz(q[0])]
        if m:print(f"  {'Maze':<28}{sum(q[2] for q in m):>5} s  (first in at {min(q[3] for q in m)} s, {sum(q[4] for q in m)} of {len(m)} parts searched)")
    print("HM:",json.dumps(pg.evaluate("()=>BOTDBG.st.hm")));print("DMG:",json.dumps(pg.evaluate("()=>DMG")));print("HZ:",json.dumps(pg.evaluate("()=>HZ")));print("errors",errs[:3],'wall',round(time.time()-t0),'s');b.close()
