# One command for the automatic checks every change must pass before it is shown or pushed.
#   python3 tools/check.py              build + node --check + pieces audit, sizes, draw order (clipping), short bot runs
#   python3 tools/check.py --fast       skip the draw-order check (about 4 of the 7 minutes); for changes that touch no map or terrain
#   python3 tools/check.py --same [re]  also prove the game looks the same as the last commit (HEAD's index.html), pixel for
#                                       pixel: for refactors, merge main and commit first, then change, then check;
#                                       re limits it to studio subjects/views whose name matches (e.g. 'ghoul|level')
#   python3 tools/check.py --only sizes,bot   run only these steps (build, sizes, clip, bot, same)
# Steps:
#   build  python3 build.py: rebuilds index.html, node --check, the pieces audit
#   sizes  tools/check/sizes.js: every character, creature and object measured in art px against tools/check/sizes.json
#          (a new or resized one must be reviewed beside the player, tools/capture/recipes/beside-player.json, then --accept)
#   tilt   tools/check/tilt.js: every map opened from the title in the tilted view, as it is played, and every element stone cast in it: no
#          script errors, no shader that won't build (the other steps run top-down)
#   clip   tools/check/clip.js: the player stood on every walkable tile near something solid on the outdoor maps; his head must
#          show unless something stands in front of him (known, reviewed spots in tools/check/clip-known.json)
#   bot    bot/run.py, 2 game minutes on the forest, the bog, the bog tower and the monastery: no script errors
#   same   tools/regress: studio subjects and level views shot on HEAD's build and this one, compared pixel for pixel
# Exit 1 if any step fails; the summary at the end says which.
import os,re,subprocess,sys,time,hashlib,concurrent.futures as cf
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(root)
A=sys.argv[1:];env=dict(os.environ,PLAYWRIGHT_BROWSERS_PATH=os.environ.get('PLAYWRIGHT_BROWSERS_PATH','/opt/pw-browsers'))
steps=A[A.index('--only')+1].split(',') if '--only' in A else ['build','sizes','tilt']+([] if '--fast' in A else ['clip'])+['bot']+(['same'] if '--same' in A else [])
rx=next((a for a in A[A.index('--same')+1:A.index('--same')+2] if not a.startswith('--')),None) if '--same' in A else None
res=[]
def run(name,cmd,ok=lambda r:r.returncode==0,show=lambda o:o):
    t=time.time();r=subprocess.run(cmd,capture_output=True,text=True,env=env);o=(r.stdout+r.stderr).strip();good=ok(r)
    print(f'== {name}: {"ok" if good else "FAILED"} ({round(time.time()-t)} s)');print(show(o));res.append((name,good));sys.stdout.flush();return good
# the branch should be on the latest main before anything is judged
subprocess.run(['git','fetch','-q','origin','main'],capture_output=True)
behind=subprocess.run(['git','rev-list','--count','HEAD..origin/main'],capture_output=True,text=True).stdout.strip()
if behind not in ('','0'):print(f'NOTE: {behind} commits on origin/main are not in this branch: merge main first (CLAUDE.md: pull before building)')
if 'build' in steps and not run('build',['python3','build.py']):print('build failed: nothing else checked');sys.exit(1)
if 'sizes' in steps:run('sizes',['node','tools/check/sizes.js'])
if 'clip' in steps:run('clip',['node','tools/check/clip.js'])
if 'tilt' in steps:run('tilt',['node','tools/check/tilt.js'])
if 'bot' in steps:
    try:import playwright  # noqa
    except ImportError:v=subprocess.run(['node','-e',"console.log(require('playwright/package.json').version)"],capture_output=True,text=True).stdout.strip();subprocess.run([sys.executable,'-m','pip','install','-q',f'playwright=={v}'])
    subprocess.run(['python3','bot/mkbot.py'],capture_output=True)
    maps={'forest':'{"forest":1}','bog':'{"crag":1}','tower':'{"tower":1}','monastery':'{"crypt":1}'}
    def bot(m):
        t=time.time();r=subprocess.run(['python3','bot/run.py','1','2',maps[m]],capture_output=True,text=True,env=env);o=r.stdout+r.stderr
        e=re.search(r"^errors (\[.*?\]) wall",o,re.M);errs=e.group(1) if e else 'no result (crashed)'
        tot=re.search(r'TIME BY PLACE \(total (\d+) s, (\d+) of (\d+) places searched',o)
        return m,errs=='[]',f'  {m}: errors {errs}'+(f', {tot.group(2)} of {tot.group(3)} places searched in {tot.group(1)} s' if tot else '')+f' [{round(time.time()-t)} s]'+('' if errs=='[]' else '\n'+o[-1500:])
    t=time.time()
    with cf.ThreadPoolExecutor(2) as ex:out=list(ex.map(bot,maps))
    good=all(g for _,g,_ in out);print(f'== bot: {"ok" if good else "FAILED"} ({round(time.time()-t)} s)');print('\n'.join(l for *_,l in out));res.append(('bot',good))
if 'same' in steps:
    head=subprocess.run(['git','show','HEAD:index.html'],capture_output=True).stdout;sha=hashlib.sha1(head+open('tools/regress/shoot.js','rb').read()).hexdigest()[:10]  # a new shoot.js shoots it again
    before=f'head-{sha}'+(f'-{hashlib.sha1(rx.encode()).hexdigest()[:6]}' if rx else '')
    if not os.path.isdir(f'tools/regress/out/{before}'):  # HEAD's shots are kept: the next check against the same commit skips them
        subprocess.run(['node','tools/regress/shoot.js',before]+([rx] if rx else []),env=dict(env,HTML='git show HEAD:index.html'),capture_output=True)
    subprocess.run(['rm','-rf','tools/regress/out/now'])
    subprocess.run(['node','tools/regress/shoot.js','now']+([rx] if rx else []),env=env,capture_output=True)
    run('same',['node','tools/regress/compare.js',before,'now'],show=lambda o:o+'\n  (where: node tools/regress/diffimg.js '+before+' now <file>)' if 'DIFF' in o else o)
bad=[n for n,g in res if not g]
print('\nALL CHECKS PASSED' if not bad else 'FAILED: '+', '.join(bad));sys.exit(1 if bad else 0)
