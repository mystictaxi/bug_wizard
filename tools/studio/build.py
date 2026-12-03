# builds the studio as a page for Claude's Artifact viewer: tools/studio/build/studio.html
# usage: python3 tools/studio/build.py [subject] [action] [facing]   e.g.  python3 tools/studio/build.py spider walk 90
# subjects: player survivor slick big sticky acid moth slug milli pill spider beetle centipede chair chairdown lootcrate whipcrate pew altar bier heap oven cauldron block sack candlestand stall col_fluted col_clustered col_pier col_pilaster col_masonry col_timber runhub rungreat runnave
import os,re,sys
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s=open(os.path.join(root,'index.html')).read()
subj,anim,ang=(sys.argv[1:]+['player','idle','90'])[:3] if len(sys.argv)>1 else ('player','idle','90')
if len(sys.argv)==2:anim='walk' if not subj.startswith('col_') and subj not in('player','survivor','chair','chairdown','lootcrate','whipcrate','pew','altar','bier','heap','oven','cauldron','block','sack','candlestand','stall','runhub','rungreat','runnave') else 'idle';ang='90'
def R(a,b):
    global s
    assert s.count(a)==1,a[:60];s=s.replace(a,b)
R("const STUDIO=/(^|[#&])studio\\b/.test(location.hash)?{subj:'player',ang:90,anim:'idle'",f"const STUDIO=true?{{subj:'{subj}',ang:{int(ang)},anim:'{anim}'")
head=s[s.index('<head>')+6:s.index('</head>')]
head=re.sub(r'<meta charset[^>]*>\s*|<meta name="viewport"[^>]*>\s*','',head)
head=re.sub(r'<title>.*?</title>','<title>Bug Wizard Studio</title>',head)
body=s[s.index('<body>')+6:s.index('</body>')]
out=os.path.join(root,'tools','studio','build');os.makedirs(out,exist_ok=True)
open(os.path.join(out,'studio.html'),'w').write(head+body)
print('built tools/studio/build/studio.html',subj,anim,ang)
