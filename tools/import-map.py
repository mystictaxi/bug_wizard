# Takes in a map made in the map editor and gives it its own title-screen button.
#   python3 tools/import-map.py <project folder | .zip of it | map .json>   [--name <folder name>] [--nocheck]
# The project folder is what the editor's "Project folder" saves: map.json, with its pictures as PNG files beside it (textures/,
# pieces/, rugs/, buildings/). A map .json saved from the browser (pictures inside it as data: URLs) works too; its pictures come out as files.
# It lands in levels/maps/<name>/ (an older copy of the same map is replaced), build.py puts it in the game with its button,
# tools/check/maps.js plays it and runs the editor's Check, then tools/check.py --fast. Nothing else to edit by hand.
import base64,json,os,re,shutil,subprocess,sys,tempfile,zipfile
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(root)
A=sys.argv[1:]
if not A or A[0].startswith('-'):sys.exit('usage: python3 tools/import-map.py <project folder | zip | map.json> [--name <folder name>] [--nocheck]')
src=os.path.abspath(A[0]);name=A[A.index('--name')+1] if '--name' in A else None
tmp=None
if zipfile.is_zipfile(src):
    tmp=tempfile.mkdtemp();zipfile.ZipFile(src).extractall(tmp)
    found=[os.path.join(d,'map.json') for d,_,fs in os.walk(tmp) if 'map.json' in fs]
    if not found:sys.exit('no map.json in the zip')
    src=os.path.dirname(found[0])
if os.path.isdir(src):base,mf=src,os.path.join(src,'map.json')
else:base,mf=os.path.dirname(src),src
doc=json.load(open(mf))
if not isinstance(doc,dict) or not doc.get('paint') or not doc.get('W'):sys.exit(mf+' is not an editor map')
slug=name or re.sub(r'[^a-z0-9]+','-',(doc.get('name') or os.path.basename(base) or 'map').lower()).strip('-') or 'map'
dest=os.path.join('levels','maps',slug)
new=tempfile.mkdtemp();files=[];n=[0]
def walk(v,hint):
    if isinstance(v,dict):
        if set(v)=={'file'}:
            p=v['file'].replace('\\','/')
            if '..' in p.split('/') or p.startswith('/'):sys.exit('bad picture path '+p)
            s=os.path.join(base,p)
            if not os.path.isfile(s):sys.exit('missing picture '+p+' (named in map.json)')
            if open(s,'rb').read(8)!=b'\x89PNG\r\n\x1a\n':sys.exit(p+' is not a PNG')
            os.makedirs(os.path.dirname(os.path.join(new,p)) or new,exist_ok=True);shutil.copy(s,os.path.join(new,p));files.append(p);return {'file':p}
        return {k:walk(x,k) for k,x in v.items() if k not in ('_id','_t')}
    if isinstance(v,list):return [walk(x,hint) for x in v]
    if isinstance(v,str) and v.startswith('data:image/png;base64,'):# a picture inside the json: out to its own file
        n[0]+=1;p=f'images/{hint}-{n[0]}.png';os.makedirs(os.path.join(new,'images'),exist_ok=True)
        open(os.path.join(new,p),'wb').write(base64.b64decode(v.split(',',1)[1]));files.append(p);return {'file':p}
    return v
out=walk(doc,'img')
json.dump(out,open(os.path.join(new,'map.json'),'w'),indent=1)
if os.path.isdir(dest):shutil.rmtree(dest);print('replacing the older',dest)
shutil.copytree(new,dest);shutil.rmtree(new)
if tmp:shutil.rmtree(tmp)
print(f'{dest}: map.json + {len(files)} pictures ({doc.get("W",0)-12}x{doc.get("H",0)-12} tiles, "{doc.get("name") or slug}")')
r=subprocess.run(['python3','build.py']);
if r.returncode:sys.exit('build failed')
r=subprocess.run(['node','tools/check/maps.js',slug]);ok=r.returncode==0
if '--nocheck' not in A:ok=subprocess.run(['python3','tools/check.py','--fast']).returncode==0 and ok
print('\nDONE: title button "'+(doc.get('name') or slug)+'"' if ok else '\nCHECK THE OUTPUT ABOVE: problems found');sys.exit(0 if ok else 1)
