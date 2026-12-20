# Builds the studio for the embedded web viewer as two files in tools/studio/build/
#   studio.html  a tiny page: which subject to open on, then <script src="engine.js">
#   engine.js    the whole game (index.html's markup, styles and script) in studio mode
# usage: python3 tools/studio/build.py [subject] [action] [facing]     e.g.  python3 tools/studio/build.py spider walk 90
#        python3 tools/studio/build.py --list                          list the subjects (from STUDIO_SUBJECTS in index.html)
#        python3 tools/studio/build.py --published                     after publishing engine.js: record its hash
# It prints whether engine.js differs from the last published one (tools/studio/engine.sha, committed).
import hashlib,json,os,re,sys
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
here=os.path.join(root,'tools','studio');out=os.path.join(here,'build');shaf=os.path.join(here,'engine.sha')
import subprocess;subprocess.run([sys.executable,os.path.join(root,'build.py')],check=True,stdout=subprocess.DEVNULL)
s=open(os.path.join(root,'index.html')).read()
subs=json.loads(re.search(r'^const STUDIO_SUBJECTS=(\{.*?\});$',s,re.M).group(1))
args=sys.argv[1:]
if args[:1]==['--list']:
    for k,v in subs.items():print(f'{k:14} {v[1]:7} {v[0]}')
    sys.exit()
if args[:1]==['--published']:
    h=hashlib.sha256(open(os.path.join(out,'engine.js'),'rb').read()).hexdigest()
    open(shaf,'w').write(h+'\n');print('recorded engine.sha',h[:12],'(commit it)');sys.exit()
subj,anim,ang=(args+['player','','90'][len(args):])[:3]
if subj not in subs:sys.exit(f'unknown subject {subj!r}; see --list')
head=s[s.index('<head>')+6:s.index('</head>')]
head=re.sub(r'<meta[^>]*>\s*|<title>.*?</title>\s*','',head)
body=s[s.index('<body>')+6:s.index('</body>')]
script=re.findall(r'<script>(.*?)</script>',body,re.S)[-1]
markup=re.sub(r'<script>.*?</script>','',body,flags=re.S)
engine=('// built by tools/studio/build.py from index.html; do not edit\n'
 f'document.head.insertAdjacentHTML("beforeend",{json.dumps(head)});document.body.insertAdjacentHTML("afterbegin",{json.dumps(markup)});\n'+script)
page=('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
 '<title>Bug Wizard Studio</title><style>html,body{margin:0;background:#0b0c12}</style></head><body>\n'
 f'<script>if(!/(^|[#&])play\\b/.test(location.hash))window.STUDIO_START={json.dumps({"subj":subj,"anim":anim,"ang":int(ang)})}</script>\n<script src="engine.js"></script>\n</body></html>\n')  # #play (the studio\'s Play as him) opens the game instead
os.makedirs(out,exist_ok=True)
open(os.path.join(out,'engine.js'),'w').write(engine);open(os.path.join(out,'studio.html'),'w').write(page)
h=hashlib.sha256(engine.encode()).hexdigest();old=open(shaf).read().strip() if os.path.exists(shaf) else ''
print('built studio.html on',subj,anim or '(default action)',ang)
print('engine.js UNCHANGED: publish studio.html only' if h==old else 'engine.js CHANGED: publish studio.html with files={"engine.js": "tools/studio/build/engine.js"}, then run build.py --published')
