# Builds the game from src/ into index.html (and its copy nes.html), and writes MAP.md.
#   python3 build.py            build, then node --check the script
#   python3 build.py --verify   only check that index.html matches src/ (exit 1 if not)
# src/page.html is the page (markup + styles) with /*@SCRIPTS@*/ where the script goes.
# src/files.txt lists the script's files in order; they are joined as they are (one script, shared scope).
# /*@INCLUDE path@*/ inside a file pulls in another file (bot/bot.js, with DBG.env() -> window.__ENV()).
# Never edit index.html by hand: edit src/ and build.
import os,re,subprocess,sys,tempfile
root=os.path.dirname(os.path.abspath(__file__));os.chdir(root)
files=[l.strip() for l in open('src/files.txt') if l.strip() and not l.startswith('#')]
def inc(m):
    p=m.group(1);t=open(p).read()
    return t.replace('DBG.env()','window.__ENV()') if p=='bot/bot.js' else t
parts=[re.sub(r'/\*@INCLUDE (\S+)@\*/',inc,open('src/'+f).read()) for f in files]
page=open('src/page.html').read();assert page.count('/*@SCRIPTS@*/')==1
out=page.replace('/*@SCRIPTS@*/',''.join(parts))
old=open('index.html').read() if os.path.exists('index.html') else ''
if '--verify' in sys.argv:
    ok=old==out;print('index.html matches src/' if ok else 'index.html DIFFERS from src/ (edited by hand, or not rebuilt)');sys.exit(0 if ok else 1)
for p in ('index.html','nes.html'):open(p,'w').write(out)
# MAP.md: every file, its size and what it declares at the top level
rows=['# Code map (written by build.py; do not edit)\n','Where things live in `src/`. Search a name here, then open the file.\n',
      '| file | lines | declares |','|---|---|---|']
for f,t in zip(files,parts):
    names=re.findall(r'^(?:async\s+)?(?:function\s+(\w+)|(?:const|let|var)\s+(\w+))',t,re.M)
    names=[a or b for a,b in names]
    rows.append(f'| `{f}` | {t.count(chr(10))} | {", ".join(names) or "—"} |')
# pieces (src/pieces.js): id, kind, label, file, studio subjects
prow=[]
for f,t in zip(files,parts):
    for m in re.finditer(r"^piece\('(\w+)',\{(.*)$",t,re.M):
        o=m.group(2);g=lambda k,d='':(re.search(k+r":('[^']*'|\"[^\"]*\"|\[[^\]]*\])",o) or [0,d])[1]
        kind=g('kind').strip("'");key=g('ft') or g('decor') or g('door') or g('style') or g('bug')
        st=', '.join(f'`{x.strip()[1:-1]}`' for x in g('studio','[]')[1:-1].split(',') if x.strip())
        prow.append(f'| `{m.group(1)}` | {kind}{" "+key.replace(chr(39),"").replace(chr(34),"") if key else ""} | {g("label")[1:-1]} | `{f}` | {st or "—"} |')
if prow:rows[2:2]=['## Pieces\n','Every placeable thing, by id (`PIECES` in `src/pieces.js`). Studio: `index.html#studio&subj=<subject>`.\n',
    '| id | kind | label | file | studio |','|---|---|---|---|---|',*prow,'','## Files\n']
open('MAP.md','w').write('\n'.join(rows)+'\n')
js=re.findall(r'<script>(.*?)</script>',out,re.S)[-1]
with tempfile.NamedTemporaryFile('w',suffix='.js',delete=False) as tf:tf.write(js)
r=subprocess.run(['node','--check',tf.name],capture_output=True,text=True);os.unlink(tf.name)
print(('unchanged' if old==out else 'rebuilt')+f' index.html ({len(files)} files, {len(out)//1024} KB)')
if r.returncode:print('node --check FAILED:\n'+r.stderr);sys.exit(1)
print('node --check ok')
