# Release build: the shipped copy of the game, with every comment taken out.
# usage: python3 tools/release/build.py      -> release/index.html (not committed)
# Builds index.html first, then reprints its script through esbuild (comments dropped,
# whitespace squeezed, names and behaviour unchanged), then strips the comments left in
# shader source strings and in the CSS.
import os,re,subprocess,sys
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ESBUILD='esbuild@0.28.2'
subprocess.run([sys.executable,os.path.join(root,'build.py')],check=True,stdout=subprocess.DEVNULL)
s=open(os.path.join(root,'index.html'),encoding='utf-8').read()
m=re.search(r'<script>\n?(.*)</script>',s,re.S)
if not m or s.count('<script')!=1:sys.exit('release: expected exactly one <script> in index.html')
src=re.sub(r'/\*DEVONLY\*/.*?/\*/DEVONLY\*/','',m.group(1),flags=re.S)# development-only code (the speed reports) never ships
js=subprocess.run(['npx','--yes',ESBUILD,'--loader=js','--minify-whitespace','--legal-comments=none','--charset=utf8'],
  input=src,capture_output=True,text=True,encoding='utf-8')
if js.returncode:sys.exit('release: esbuild failed\n'+js.stderr)
js_out=re.sub(r'/\*[^*]*\*+(?:[^/*][^*]*\*+)*/','',js.stdout)  # comments left inside shader source strings
head=s[:m.start()];tail=s[m.end():]
head=re.sub(r'<style>(.*?)</style>',lambda k:'<style>'+re.sub(r'/\*.*?\*/','',k.group(1),flags=re.S)+'</style>',head,flags=re.S)
head=re.sub(r'<!--.*?-->','',head,flags=re.S);tail=re.sub(r'<!--.*?-->','',tail,flags=re.S)
out=head+'<script>'+js_out+'</script>'+tail
left=[w for w in ('/*','claude','anthropic') if w in out.lower()]
os.makedirs(os.path.join(root,'release'),exist_ok=True)
p=os.path.join(root,'release','index.html');open(p,'w',encoding='utf-8').write(out)
subprocess.run(['node','--check','-'],input=js_out,text=True,check=True)
print(f'release/index.html ({len(out)//1024} KB, from {len(s)//1024} KB)'+(f'  check by hand: {left}' if left else ''))
