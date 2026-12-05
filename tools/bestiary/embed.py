# Writes the baked bestiary portraits (tools/bestiary/portraits.json, from portraits.js) into index.html as the BEST_ART line.
import json,os,re
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p=os.path.join(root,'index.html');s=open(p).read()
art=json.load(open(os.path.join(root,'tools','bestiary','portraits.json')))
line='const BEST_ART='+json.dumps(art,separators=(',',':'))+';/* baked by tools/bestiary/portraits.js + embed.py: [png, w, h] at art scale */'
s,n=re.subn(r'^const BEST_ART=.*$',lambda m:line,s,flags=re.M)
assert n==1,n
open(p,'w').write(s);print('embedded',len(art),'portraits,',len(line),'bytes')
